// ===== Движок режима «Обучение» для тренажёра «Ксенон-2» =====
// Работает поверх существующего приложения, не изменяя его бизнес-логику.
// Архитектура (по аналогии с СЭД), адаптированная под Ксенон-2:
//  - в Ксенон-2 нет hash-роутинга, поэтому шаги завязаны не на URL,
//    а на пару «действие пользователя (клик/ввод) + CSS-селектор»;
//  - переход между разделами инициируется через go(), которая вызывает
//    существующую openSection(...) один раз — в начале миссии;
//  - коуч-панель (#coachPanel) всегда поверх интерфейса и переживает
//    перерисовку #extra/#workspace, так как добавлена напрямую в <body>;
//  - подсветка нужного элемента — через периодический опрос (полинг),
//    устойчивый к тому, что экраны Ксенон-2 полностью перестраиваются
//    через innerHTML при каждом действии;
//  - вопросы/ловушки переиспользуют существующий модальный диалог
//    dialog()/#modal, но НИКОГДА не привязываются к шагам, которые сами
//    открывают или закрывают #modal (во избежание гонки состояний).
const esc = typeof escapeHtml === 'function' ? escapeHtml : (s => String(s || ''));

let TR = null; // состояние текущей сессии обучения

function trainingActive() { return !!TR && !TR.done; }

// ---------- сохранение и восстановление прогресса ----------
// Прогресс сохраняется не "посекундно по шагам", а по границам миссий,
// потому что большинство шагов опираются на конкретное состояние
// интерфейса (открытая карточка, выбранная вкладка), которое не
// переживает перезагрузку страницы. Миссии 6–9 продолжают работу с
// карточкой, открытой в Миссии 5, и поэтому не являются самостоятельной
// точкой возврата — при возобновлении внутри этой группы тренажёр
// откатится к началу Миссии 5, а не продолжит с середины.
const PROGRESS_KEY = 'ksenon_training_progress_v1';
const CONTINUATION_GROUPS = [[4, 5, 6, 7, 8]]; // индексы миссий 5–9 (0-based)
function nearestCheckpoint(idx) {
  for (const group of CONTINUATION_GROUPS) if (group.includes(idx)) return group[0];
  return idx;
}

function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({
      version: 1,
      SN: nearestCheckpoint(TR.SN),
      score: TR.score, errors: TR.errors, skipped: TR.skipped,
      qTotal: TR.qTotal, qOk: TR.qOk, hintsUsed: TR.hintsUsed,
      savedAt: new Date().toISOString()
    }));
  } catch (e) { /* localStorage недоступен — просто не сохраняем */ }
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (!p || p.version !== 1 || !(p.SN > 0) || p.SN >= MISSIONS.length) return null;
    return p;
  } catch (e) { return null; }
}

function clearProgress() {
  try { localStorage.removeItem(PROGRESS_KEY); } catch (e) { /* ignore */ }
}

// ---------- перехват отказов приложения и скачиваемых файлов ----------
// Приложение отвергает неверные действия окнами alert(), отменённым confirm() или окном
// «Ошибка проверки». Раньше шаг засчитывался по самому клику, даже если приложение
// ничего не сделало, и дальше человек упирался в экран, которого нет. Теперь мы
// запоминаем такие отказы и не засчитываем шаг, если отказ случился при этом клике.
const REJECTS = [];
function pushReject(r) { REJECTS.push(r); if (REJECTS.length > 50) REJECTS.shift(); }
(function hookRejections() {
  const nativeAlert = window.alert;
  window.alert = function (m) {
    pushReject({ t: performance.now(), kind: 'alert', msg: String(m) });
    return nativeAlert.apply(window, arguments);
  };
  const nativeConfirm = window.confirm;
  window.confirm = function (m) {
    const r = nativeConfirm.apply(window, arguments);
    if (!r) pushReject({ t: performance.now(), kind: 'confirm', msg: String(m) });
    return r;
  };
  if (typeof validationDialog === 'function') {
    const nativeValidation = validationDialog;
    validationDialog = function (errors) {
      pushReject({ t: performance.now(), kind: 'validation', msg: (errors || []).join('; ') });
      return nativeValidation.apply(this, arguments);
    };
  }
})();

// Файлы, которые приложение само отдало на скачивание (резервная копия, JSON-экспорт).
// Нужны, чтобы при проблемах с окном выбора файла подставить только что созданный файл автоматически.
const RECENT_DOWNLOADS = [];
(function hookDownloads() {
  const blobs = new Map();
  const nativeCreate = URL.createObjectURL.bind(URL);
  URL.createObjectURL = function (obj) {
    const u = nativeCreate(obj);
    if (obj instanceof Blob) blobs.set(u, obj);
    return u;
  };
  const nativeClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    try {
      if (this.download && blobs.has(this.href)) {
        RECENT_DOWNLOADS.unshift({ name: this.download, blob: blobs.get(this.href) });
        RECENT_DOWNLOADS.length = Math.min(RECENT_DOWNLOADS.length, 10);
      }
    } catch (e) { /* не мешаем скачиванию */ }
    return nativeClick.apply(this, arguments);
  };
})();

// ---------- запуск и переход по миссиям ----------
function trainBegin() {
  if (typeof EX !== 'undefined' && EX && !EX.done) return; // не запускать поверх активного экзамена
  const saved = loadProgress();
  if (saved) return offerResume(saved);
  trainBeginFresh();
}

function trainBeginFresh(resumeTo) {
  TR = {
    SN: 0, SI: 0, G: 0,
    TOT: MISSIONS.reduce((a, m) => a + m.steps.length, 0),
    score: 100, errors: 0, skipped: 0,
    qTotal: 0, qOk: 0, hintsUsed: 0, curHintUsed: false,
    resumeTarget: resumeTo || null,
    log: [], curStep: null, curSatisfied: false, done: false
  };
  missionIntro();
}

function offerResume(saved) {
  const m = MISSIONS[saved.SN];
  dialog('Найден сохранённый прогресс',
    `<p>Последний раз вы остановились перед миссией «${esc(m.title)}» (№${saved.SN + 1} из ${MISSIONS.length}),
     ${new Date(saved.savedAt).toLocaleString('ru-RU')}.</p>
     <p>Баллы на тот момент: ${saved.score}.</p>
     <p class="coach-hint">Вход (Миссия 1) всё равно нужно будет пройти заново — учебные данные
     приложения при обновлении страницы не сохраняются сами по себе.</p>
     ${btn('resumeYes', 'Продолжить с этого места')} ${btn('resumeNo', 'Начать заново')}`);
  document.getElementById('resumeYes').onclick = () => {
    show('#modal', false);
    TR = {
      SN: 0, SI: 0, G: 0,
      TOT: MISSIONS.reduce((a, m2) => a + m2.steps.length, 0),
      score: saved.score, errors: saved.errors, skipped: saved.skipped,
      qTotal: saved.qTotal, qOk: saved.qOk, hintsUsed: saved.hintsUsed || 0, curHintUsed: false,
      resumeTarget: saved.SN,
      log: [], curStep: null, curSatisfied: false, done: false
    };
    missionIntro();
  };
  document.getElementById('resumeNo').onclick = () => { show('#modal', false); clearProgress(); trainBeginFresh(); };
}

function missionIntro() {
  const m = MISSIONS[TR.SN];
  TR.curStep = null; // пока открыто вступление, подсвечивать и «ловить» нечего
  saveProgress();
  dialog(
    `Миссия ${TR.SN + 1} из ${MISSIONS.length}: ${esc(m.title)}`,
    `<p>${esc(m.intro)}</p>
     <p>Шагов в миссии: ${m.steps.length}. Пройдено всего: ${TR.G} из ${TR.TOT}.</p>
     <p class="coach-hint">Нажимайте подсвеченный элемент интерфейса. Коуч-панель появится в правом нижнем углу.</p>
     ${btn('tgo', 'Продолжить')}`
  );
  document.getElementById('tgo').onclick = () => {
    show('#modal', false);
    if (m.go) m.go();
    TR.SI = 0;
    showStep();
  };
}

function currentSteps() { return MISSIONS[TR.SN].steps; }

// Шаг, который просит нажать пункт бокового меню, не должен зависеть от того, какие
// группы меню раскрыли предыдущие миссии (особенно при запуске через «Выбрать миссию»).
function ensureNavVisible(st) {
  const m = /^\[data-newchild="([^"]+)"\]$/.exec(st.sel);
  if (!m || typeof groups === 'undefined' || typeof openNavGroups === 'undefined') return;
  for (const g of Object.keys(groups)) {
    if (groups[g].includes(m[1])) {
      if (!openNavGroups.has(g)) { openNavGroups.add(g); renderNav(); }
      return;
    }
  }
}

function showStep() {
  const steps = currentSteps();
  const st = steps[TR.SI];
  if (st.skip && st.skip()) { return advanceStep(true); }
  TR.curStep = st;
  TR.curSatisfied = false;
  TR.curHintUsed = false;
  TR.miss = 0; TR.stuckNote = false;
  if (TR.untilTimer) { clearInterval(TR.untilTimer); TR.untilTimer = null; }
  if (st.go) st.go();
  ensureNavVisible(st);
  renderCoachPanel();
}

function advanceStep() {
  TR.G++;
  TR.SI++;
  const steps = currentSteps();
  if (TR.SI >= steps.length) {
    if (TR.SN === 0 && TR.resumeTarget) {
      // Миссия 1 (вход) всегда проходится заново; дальше — сразу к точке возврата.
      TR.SN = TR.resumeTarget;
      TR.resumeTarget = null;
      TR.G = MISSIONS.slice(0, TR.SN).reduce((a, m) => a + m.steps.length, 0);
    } else {
      TR.SN++;
    }
    if (TR.SN >= MISSIONS.length) return finishTraining('completed');
    return missionIntro();
  }
  showStep();
}

// ---------- обработка действий пользователя ----------
// Элемент считается «на экране», если он отрисован; исключение — скрытый input[type=file],
// который по замыслу вызывается через видимую кнопку-«обёртку».
function isShown(e) {
  return (e.tagName === 'INPUT' && e.type === 'file') || e.getClientRects().length > 0;
}

function resolveStepEl() {
  const st = TR && TR.curStep;
  if (!st) return null;
  let list;
  try { list = [...document.querySelectorAll(st.sel)]; } catch (e) { return null; }
  return list.find(isShown) || null;
}

function completeStep(t0) {
  if (!TR || TR.curSatisfied) return;
  TR.curSatisfied = true;
  const st = TR.curStep;
  // Наш обработчик срабатывает в фазе перехвата, то есть РАНЬШЕ штатного обработчика
  // самого приложения. Если показать вопрос или вступление следующей миссии сразу,
  // штатный обработчик того же клика (например, show('#modal', false) у кнопки
  // «Применить») тут же закроет только что открытое окно. Поэтому всё, что открывает
  // диалоги или меняет экран, откладываем до конца обработки текущего события.
  setTimeout(() => {
    if (!trainingActive() || TR.curStep !== st) return;
    if (t0 != null && !st.allowReject) {
      const rej = REJECTS.filter(r => r.t >= t0);
      if (rej.length) {
        TR.curSatisfied = false; // приложение действие не приняло — шаг не засчитываем
        const r = rej[rej.length - 1];
        showCoachNote(r.kind === 'confirm'
          ? '⚠ Вы отменили подтверждение. Нажмите кнопку ещё раз и подтвердите действие.'
          : '⚠ Приложение не приняло действие: «' + r.msg + '». Исправьте это и повторите.');
        return;
      }
    }
    if (st.q) return askQuestion(QUESTIONS[st.q], false, () => advanceStep());
    if (st.trap) return askQuestion(TRAPS[st.trap], true, () => advanceStep());
    advanceStep();
  }, 0);
}

// Шаг с условием «until»: событие (например, выбор файла) только запускает проверку, а засчитывается
// шаг, когда результат действительно получен (например, импорт принял файл и кнопка стала активной).
function waitUntil(st) {
  if (TR.untilTimer) clearInterval(TR.untilTimer);
  let tries = 0;
  const check = () => {
    if (!trainingActive() || TR.curStep !== st) { clearInterval(TR.untilTimer); TR.untilTimer = null; return true; }
    let ok = false;
    try { ok = !!st.until(); } catch (e) { ok = false; }
    if (ok) { clearInterval(TR.untilTimer); TR.untilTimer = null; completeStep(); return true; }
    return false;
  };
  if (check()) return;
  TR.untilTimer = setInterval(() => {
    if (check()) return;
    if (++tries >= 20) { // ≈ 5 секунд
      clearInterval(TR.untilTimer); TR.untilTimer = null;
      showCoachNote(st.untilNote || '⚠ Действие не дало ожидаемого результата. Повторите его.');
    }
  }, 250);
}

function coachStepHandler(e) {
  if (!trainingActive() || !TR.curStep) return;
  const st = TR.curStep;
  const t0 = performance.now();
  const evt = st.evt || 'click';
  // Двойной щелчок по строке таблицы приложение обрабатывает так: первый клик перерисовывает
  // строки, поэтому событие dblclick уходит на уже удалённую из документа строку и до нашего
  // перехватчика не доходит (при этом карточка открывается). Второй click при этом приходит
  // нормально и несёт detail >= 2 — по нему и засчитываем двойной щелчок.
  const matches = evt === 'dblclick'
    ? (e.type === 'dblclick' || (e.type === 'click' && e.detail >= 2))
    : e.type === evt;
  if (!matches) return;
  let el;
  try { el = e.target.closest(st.sel); } catch (err) { el = null; }
  if (!el) return;
  if (st.all) {
    // шаг считается выполненным, когда заполнены ВСЕ поля, подходящие под селектор
    const els = [...document.querySelectorAll(st.sel)].filter(isShown);
    const empty = els.filter(x => !String(x.value || '').trim());
    if (!empty.length) completeStep(t0);
    else showCoachNote(`Заполнено полей: ${els.length - empty.length} из ${els.length}. Осталось: ${empty.map(fieldLabel).join(', ')}.`);
    return;
  }
  if (st.fill) {
    const res = st.fill(el.value, el);
    if (res !== true) { showCoachNote(typeof res === 'string' ? res : 'Проверьте введённое значение.'); return; }
  }
  if (st.until) return waitUntil(st);
  completeStep(t0);
}
['click', 'dblclick', 'input', 'change'].forEach(t => document.addEventListener(t, coachStepHandler, true));

// ---------- подсветка нужного элемента и «застрявший» шаг ----------
// Если нужного элемента нет на экране несколько секунд подряд (закрыли окно, ушли в другой
// раздел) или он закрыт чужим окном, показываем причину и кнопку «Начать миссию заново».
const STUCK_AFTER = 8; // опросов подряд (≈ 3,2 с), чтобы не пугать при медленной перерисовке

function stepBlockedReason(el) {
  if (!el) return 'missing';
  const modal = document.getElementById('modal');
  if (modal && !modal.classList.contains('hidden') && !modal.contains(el)) return 'covered';
  return null;
}

function updateStuckUI(why) {
  const btnEl = document.getElementById('coachRestart');
  const note = document.getElementById('coachNote');
  if (!btnEl) return;
  if (why) {
    btnEl.hidden = false;
    if (note && (TR.stuckNote || !note.textContent)) {
      note.textContent = why === 'covered'
        ? '⚠ Нужный элемент закрыт открытым окном. Закройте это окно или начните миссию заново.'
        : '⚠ Нужного элемента сейчас нет на экране — возможно, закрыто окно, открыт другой раздел или предыдущее действие приложение не приняло. Вернитесь назад или начните миссию заново.';
      TR.stuckNote = true;
    }
  } else {
    btnEl.hidden = true;
    if (TR.stuckNote && note) note.textContent = '';
    TR.stuckNote = false;
  }
}

function restartMission() {
  closeQuiz();
  show('#modal', false);
  const cp = nearestCheckpoint(TR.SN); // миссии 6–9 продолжают карточку из 5-й — откатываемся к её началу
  TR.SN = cp; TR.SI = 0;
  TR.G = MISSIONS.slice(0, cp).reduce((a, m) => a + m.steps.length, 0);
  TR.restarts = (TR.restarts || 0) + 1;
  const m = MISSIONS[cp];
  if (m.go) m.go();
  showStep();
}

setInterval(() => {
  document.querySelectorAll('.coach-target,.coach-target-strong').forEach(e => e.classList.remove('coach-target', 'coach-target-strong'));
  if (!trainingActive()) return;
  if (!TR.curStep || TR.curSatisfied) {
    TR.miss = 0; updateStuckUI(null);
    const fb = document.getElementById('coachFile'); if (fb) fb.hidden = true;
    return;
  }
  const el = resolveStepEl();
  const why = stepBlockedReason(el);
  const fileBtn = document.getElementById('coachFile');
  if (fileBtn) fileBtn.hidden = !(el && el.tagName === 'INPUT' && el.type === 'file');
  if (!why) {
    TR.miss = 0;
    updateStuckUI(null);
    const cls = TR.curHintUsed ? 'coach-target-strong' : 'coach-target';
    if (TR.curStep.all) {
      // подсвечиваем все ещё не заполненные поля, а не только первое
      [...document.querySelectorAll(TR.curStep.sel)].filter(x => isShown(x) && !String(x.value || '').trim()).forEach(x => x.classList.add(cls));
    } else {
      el.classList.add(cls);
    }
    return;
  }
  TR.miss = (TR.miss || 0) + 1;
  if (TR.miss >= STUCK_AFTER) updateStuckUI(why);
}, 400);

// Человекочитаемое название поля: текст его <label> без звёздочки обязательности.
function fieldLabel(el) {
  const label = el.closest('label') || (el.parentElement && el.parentElement.closest('.extra-row'));
  const text = label ? label.textContent.replace(/\*/g, '').replace(/\s+/g, ' ').trim() : '';
  return '«' + (text || el.getAttribute('data-center-field') || el.id || 'поле') + '»';
}

// Подсказка не хранится заранее в данных миссий: она читает сам
// найденный элемент на странице и описывает его простыми словами —
// так сразу работает на все 191 шаг, без ручного описания каждого.
function describeElement(el) {
  if (TR && TR.curStep && TR.curStep.all) {
    const empty = [...document.querySelectorAll(TR.curStep.sel)].filter(x => isShown(x) && !String(x.value || '').trim());
    return empty.length ? 'Нужно заполнить ещё: ' + empty.map(fieldLabel).join(', ') + '.' : 'Все поля уже заполнены.';
  }
  if (!el) return 'Нужный элемент сейчас не найден на экране — возможно, его больше не видно (например, закрылось окно) или открыт не тот раздел.';
  const tag = el.tagName.toLowerCase();
  if (tag === 'tr') return 'Нужно выбрать одну из подсвеченных строк таблицы (одним или двойным щелчком).';
  if (tag === 'input' && el.type === 'checkbox') {
    const label = el.closest('label');
    const labelText = label ? label.textContent.trim().split(/\s{2,}|\n/)[0].trim() : '';
    return `Нужно отметить флажок${labelText ? ' «' + labelText + '»' : ''}.`;
  }
  if (tag === 'input' && el.type === 'file') return 'Нужно выбрать файл в этом поле. Если окно выбора не открывается — нажмите «📎 Подставить файл» в панели.';
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    const label = el.closest('label');
    const labelText = label ? label.textContent.trim().split(/\s{2,}|\n/)[0].trim() : (el.placeholder || el.getAttribute('aria-label') || '');
    const kind = tag === 'select' ? 'выпадающий список' : tag === 'textarea' ? 'многострочное поле' : 'поле ввода';
    return `Нужно заполнить ${kind}${labelText ? ' «' + labelText + '»' : ''}.`;
  }
  const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 70);
  return text ? `Нужно нажать на элемент с подписью: «${text}».` : `Нужный элемент — <${tag}>, он подсвечен на экране.`;
}

// ---------- подстановка файла вместо окна выбора ----------
// В части окружений окно выбора файла не открывается или не показывает скачанные файлы.
// Для шагов с выбором файла в панели есть кнопка «Подставить файл»: она берёт нужный файл
// сама — учебный пример с сервера приложения или файл, который приложение только что
// отдало на скачивание, — и передаёт его в то же поле, как будто его выбрал человек.
async function fetchSample(name, type) {
  const r = await fetch(encodeURI(name));
  if (!r.ok) throw Error('HTTP ' + r.status);
  return new File([await r.blob()], name, { type });
}

async function supplyFileForStep() {
  const el = resolveStepEl();
  if (!el || el.type !== 'file') return;
  let file = null;
  try {
    if (el.id === 'workbookFile') file = await fetchSample('Учебная_ИКЛ_пример.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    else if (el.id === 'gtFile') file = await fetchSample('Genotypes_Table_synthetic.txt', 'text/plain');
    else {
      const want = el.id === 'restoreScenarioFile' ? 'ksenon-uchebnaya-kopiya.json' : 'ksenon-training-backup.json';
      const d = RECENT_DOWNLOADS.find(x => x.name === want);
      if (!d) return showCoachNote('⚠ Сначала выполните предыдущий шаг (скачайте файл) — тогда его можно будет подставить автоматически.');
      file = new File([d.blob], d.name, { type: 'application/json' });
    }
  } catch (err) {
    return showCoachNote('⚠ Не удалось подставить файл автоматически (приложение открыто как файл с диска). Выберите нужный файл вручную из папки «Загрузки».');
  }
  const dt = new DataTransfer();
  dt.items.add(file);
  el.files = dt.files;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

// ---------- вопросы и ловушки ----------
// Вопрос показывается в СОБСТВЕННОМ слое поверх интерфейса, а не через общий dialog():
// иначе вопрос, заданный на поле внутри открытого диалога (фильтр, «Добавить аллель»,
// «Добавить центр», «Настройки сессии»), заменил бы этот диалог — и следующий шаг
// остался бы без своей кнопки.
function shuffledIndices(n) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function closeQuiz() {
  const o = document.getElementById('quizOverlay');
  if (o) o.remove();
}

function askQuestion(qd, isTrap, cb) {
  if (!qd) return cb();
  closeQuiz();
  const letters = 'АБВГДЕ';
  // Варианты показываются в случайном порядке; data-qi хранит ИСХОДНЫЙ индекс
  // (как в банке вопросов), поэтому сверка с qd.a работает без изменений.
  const order = shuffledIndices(qd.o.length);
  const ov = document.createElement('div');
  ov.id = 'quizOverlay';
  ov.className = 'overlay quiz-overlay';
  ov.innerHTML = `<div class="dialog" role="dialog" aria-modal="true">
    <div class="dialog-title"><span>${isTrap ? 'Контрольная ситуация' : 'Контрольный вопрос'}</span></div>
    <div class="quiz-body"><p>${esc(qd.q)}</p>` +
    order.map((origIndex, pos) => `<button class="legacy qopt" data-qi="${origIndex}">${letters[pos]}. ${esc(qd.o[origIndex])}</button>`).join('') +
    `<div id="qfb"></div></div></div>`;
  document.body.appendChild(ov);
  ov.querySelectorAll('.qopt').forEach(b => b.onclick = () => {
    const i = +b.dataset.qi, ok = i === qd.a;
    ov.querySelectorAll('.qopt').forEach(x => x.disabled = true);
    TR.qTotal++;
    if (ok) { TR.qOk++; TR.score = Math.min(100, TR.score + (isTrap ? 2 : 1)); }
    else { TR.errors++; TR.score = Math.max(0, TR.score - (isTrap ? 8 : 3)); }
    document.getElementById('qfb').innerHTML =
      `<p><b>${ok ? 'Верно.' : 'Неверно. Правильный ответ: ' + esc(qd.o[qd.a])}</b></p>` +
      (qd.note ? `<p><i>${esc(qd.note)}</i></p>` : '') + btn('qnext', 'Далее');
    document.getElementById('qnext').onclick = () => { closeQuiz(); cb(); };
  });
}

// ---------- коуч-панель ----------
function ensureCoachPanel() {
  let p = document.getElementById('coachPanel');
  if (!p) {
    p = document.createElement('div');
    p.id = 'coachPanel';
    p.className = 'coach-panel';
    document.body.appendChild(p);
  }
  return p;
}

function showCoachNote(text) {
  const n = document.getElementById('coachNote');
  if (n) { n.textContent = text; if (TR) TR.stuckNote = false; }
}

function renderCoachPanel() {
  const p = ensureCoachPanel();
  const steps = currentSteps();
  const st = TR.curStep;
  p.innerHTML = `<header><span>Миссия ${TR.SN + 1}/${MISSIONS.length} · ${TR.score} б.</span>
    <button id="coachMin" class="coach-min" type="button" title="Свернуть/развернуть">—</button></header>
    <div class="coach-body">
      <div class="coach-progress"><i style="width:${Math.round(100 * TR.G / TR.TOT)}%"></i></div>
      <b>Шаг ${TR.G + 1} из ${TR.TOT}</b> <span class="coach-sub">(в миссии ${TR.SI + 1}/${steps.length})</span>
      <p>${esc(st.text)}</p>
      ${st.hint ? `<p class="coach-hint">ℹ ${esc(st.hint)}</p>` : ''}
      <p class="coach-note" id="coachNote"></p>
      <div class="coach-actions">
        <button class="legacy" id="coachFile" type="button" hidden>📎 Подставить файл</button>
        <button class="legacy" id="coachRestart" type="button" hidden>↩ Начать миссию заново</button>
        <button class="legacy" id="coachHint" type="button">${TR.curHintUsed ? 'Показать ещё раз' : 'Подсказка (−2)'}</button>
        <button class="legacy" id="coachSkip" type="button">Пропустить</button>
        <button class="legacy" id="coachStop" type="button">Завершить</button>
      </div>
    </div>`;
  document.getElementById('coachHint').onclick = () => {
    const wasUsed = TR.curHintUsed;
    if (!wasUsed) { TR.hintsUsed++; TR.score = Math.max(0, TR.score - 2); TR.curHintUsed = true; renderCoachPanel(); }
    showCoachNote('Подсказка: ' + describeElement(resolveStepEl()));
  };
  document.getElementById('coachRestart').onclick = restartMission;
  document.getElementById('coachFile').onclick = supplyFileForStep;
  document.getElementById('coachSkip').onclick = () => {
    TR.skipped++; TR.errors++; TR.score = Math.max(0, TR.score - 1);
    advanceStep();
  };
  document.getElementById('coachStop').onclick = confirmStopTraining;
  document.getElementById('coachMin').onclick = () => p.classList.toggle('min');
}

function confirmStopTraining() {
  dialog('Завершить обучение?',
    `<p>Будет сформирован отчёт по пройденным шагам. Прогресс до последней пройденной миссии
     сохранён — при следующем запуске можно будет продолжить с этого места.</p>
     ${btn('stopYes', 'Да, завершить')} ${btn('stopNo', 'Продолжить обучение')}`);
  document.getElementById('stopYes').onclick = () => { show('#modal', false); finishTraining('aborted'); };
  document.getElementById('stopNo').onclick = () => show('#modal', false);
}

function finishTraining(code) {
  TR.done = true;
  if (code === 'completed') clearProgress(); // больше нечего продолжать
  if (typeof logAttempt === 'function') {
    logAttempt({
      mode: 'training', result: code, score: TR.score,
      completedSteps: TR.G, totalSteps: TR.TOT,
      missionsReached: Math.min(TR.SN + 1, MISSIONS.length), totalMissions: MISSIONS.length,
      hintsUsed: TR.hintsUsed, skipped: TR.skipped, errors: TR.errors,
      person: currentPersonName()
    });
  }
  document.querySelectorAll('.coach-target').forEach(e => e.classList.remove('coach-target'));
  const p = document.getElementById('coachPanel');
  if (p) p.remove();
  const report = {
    format: 'ksenon-training-report', version: 1,
    finishedAt: new Date().toISOString(),
    result: code,
    score: TR.score,
    totalSteps: TR.TOT, completedSteps: TR.G, skipped: TR.skipped, errors: TR.errors, hintsUsed: TR.hintsUsed, restarts: TR.restarts || 0,
    questions: { total: TR.qTotal, correct: TR.qOk }
  };
  dialog('Обучение ' + (code === 'aborted' ? 'прервано' : 'завершено'),
    (code === 'aborted'
      ? `<p>Прервано на миссии «${esc(MISSIONS[Math.min(TR.SN, MISSIONS.length - 1)].title)}»
          (№${TR.SN + 1} из ${MISSIONS.length}). Прогресс сохранён — при следующем запуске
          тренажёр предложит продолжить с ближайшей самостоятельной точки.</p>`
      : `<p>Пройдены все ${MISSIONS.length} миссий тренажёра «Ксенон-2»: вход и навигация, информационные
          карты, создание и пополнение карточек, поиск и результаты, журналы и справочники,
          администрирование, учебные сервисы и сохранение данных.</p>`) +
    `<p>Баллы: <b>${TR.score}</b> из 100</p>
     <p>Пройдено шагов: ${TR.G} из ${TR.TOT}. Подсказок: ${TR.hintsUsed}.${TR.restarts ? ' Перезапусков миссий: ' + TR.restarts + '.' : ''} Пропущено: ${TR.skipped}. Ошибок: ${TR.errors}.</p>
     <p>Контрольные вопросы: верно ${TR.qOk} из ${TR.qTotal}.</p>
     <div class="fin-actions">
       ${code === 'aborted' ? btn('finContinue', 'Продолжить с места остановки') : btn('finExam', '📝 Сдать экзамен')}
       ${btn('finPick', 'Выбрать миссию')}
       ${btn('finHistory', 'История попыток')}
       ${btn('reportDl', 'Отчёт (JSON)')}
       ${btn('reportClose', 'Закрыть')}
     </div>`);
  const prevTR = TR;
  const primaryBtn = document.getElementById(code === 'aborted' ? 'finContinue' : 'finExam');
  primaryBtn.classList.add('primary');
  document.getElementById('reportClose').classList.add('quiet');
  primaryBtn.onclick = () => { show('#modal', false); code === 'aborted' ? continueTraining(prevTR) : examBegin(); };
  document.getElementById('finPick').onclick = () => renderMissionPicker();
  document.getElementById('finHistory').onclick = () => renderAttemptsHistory();
  document.getElementById('reportDl').onclick = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ksenon-training-report.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  document.getElementById('reportClose').onclick = () => show('#modal', false);
}

// Продолжение после ручного завершения: счёт и статистика переносятся, вход не нужен.
function continueTraining(prev) {
  const cp = nearestCheckpoint(Math.min(prev.SN, MISSIONS.length - 1));
  TR = {
    SN: cp, SI: 0,
    G: MISSIONS.slice(0, cp).reduce((a, m) => a + m.steps.length, 0),
    TOT: prev.TOT,
    score: prev.score, errors: prev.errors, skipped: prev.skipped,
    qTotal: prev.qTotal, qOk: prev.qOk, hintsUsed: prev.hintsUsed, curHintUsed: false,
    resumeTarget: null,
    log: [], curStep: null, curSatisfied: false, done: false
  };
  missionIntro();
}

// ---------- прямой выбор миссии ----------
function pluralSteps(n) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'шаг';
  if ([2, 3, 4].includes(m10) && ![12, 13, 14].includes(m100)) return 'шага';
  return 'шагов';
}

function renderMissionPicker() {
  if (typeof EX !== 'undefined' && EX && !EX.done) return; // не открывать поверх активного экзамена
  // Миссия 1 учит входу в систему и работает только с экрана входа.
  const loginHidden = document.getElementById('login').classList.contains('hidden');
  const rows = MISSIONS.map((m, i) => {
    if (i === 0 && loginHidden) {
      return `<li class="mission-pick-sub">1. ${escapeHtml(m.title)}
        <span class="coach-hint">— доступна только с экрана входа</span></li>`;
    }
    const group = CONTINUATION_GROUPS.find(g => g.includes(i));
    if (group && group[0] !== i) {
      return `<li class="mission-pick-sub">${i + 1}. ${escapeHtml(m.title)}
        <span class="coach-hint">— часть Миссии ${group[0] + 1}, отдельно не выбирается</span></li>`;
    }
    return `<li><button class="legacy mission-pick-btn" data-mi="${i}">${i + 1}. ${escapeHtml(m.title)}</button>
      <span class="coach-hint">(${m.steps.length} ${pluralSteps(m.steps.length)})</span></li>`;
  }).join('');
  dialog('Выбрать миссию',
    `<p class="coach-hint">Начать можно с любой самостоятельной миссии — она сама создаёт нужные данные.
     Миссия 1 (вход) потребуется только при выборе её самой; для остальных вход будет выполнен автоматически.</p>
     <ul class="mission-pick-list">${rows}</ul>
     ${btn('pickCancel', 'Отмена')}`);
  document.querySelectorAll('.mission-pick-btn').forEach(b => b.onclick = () => {
    const idx = +b.dataset.mi;
    show('#modal', false);
    if (idx === 0) trainBeginFresh(); else startMissionDirect(idx);
  });
  document.getElementById('pickCancel').onclick = () => show('#modal', false);
}

function startMissionDirect(idx) {
  if (typeof EX !== 'undefined' && EX && !EX.done) return;
  const loginScreen = document.getElementById('login');
  if (loginScreen && !loginScreen.classList.contains('hidden')) {
    // Выбранная миссия не про вход — проходим его тихо, как в режиме «Экзамен».
    show('#certLogin', false);
    show('#passwordLogin');
    const u = document.getElementById('username');
    if (u) u.value = u.value || 'Обучаемый';
    const pw = document.querySelector('#passwordLogin input[type="password"]');
    if (pw) pw.value = pw.value || 'training';
    const form = document.getElementById('passwordLogin');
    if (form.requestSubmit) form.requestSubmit();
    else form.dispatchEvent(new Event('submit', { cancelable: true }));
  }
  TR = {
    SN: idx, SI: 0,
    G: MISSIONS.slice(0, idx).reduce((a, m) => a + m.steps.length, 0),
    TOT: MISSIONS.reduce((a, m) => a + m.steps.length, 0),
    score: 100, errors: 0, skipped: 0, qTotal: 0, qOk: 0, hintsUsed: 0, curHintUsed: false,
    resumeTarget: null,
    log: [], curStep: null, curSatisfied: false, done: false
  };
  missionIntro();
}

// ---------- точки входа: кнопки на экране входа ----------
function initTrainingEntry() {
  const b = document.getElementById('startTraining');
  if (b) b.onclick = () => trainBegin();
  const p = document.getElementById('pickMission');
  if (p) p.onclick = () => renderMissionPicker();
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTrainingEntry);
} else {
  initTrainingEntry();
}
