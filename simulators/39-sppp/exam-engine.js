// ===== Движок режима «Экзамен» для тренажёра «Ксенон-2» =====
// Принципиально отличается от режима «Обучение»: нет подсветки элементов,
// нет наводящих вопросов, порядок заданий свободный. Проверка — не по
// клику на конкретный элемент, а по изменению состояния данных
// тренажёра относительно «снимка», снятого в начале экзамена (см.
// exam-tasks.js). Это позволяет засчитывать задание независимо от того,
// каким путём экзаменуемый его выполнил.
let EX = null; // состояние текущего экзамена

function examActive() { return !!EX && !EX.done; }

function pickRandom(arr, n) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, Math.min(n, a.length));
}

function examBegin() {
  if (TR && !TR.done) return; // не запускать экзамен поверх активного обучения
  const baseline = examSnapshot();
  const picked = pickRandom(EXAM_TASKS, 12);
  EX = {
    baseline,
    tasks: picked.map(t => ({ ...t, done: false })),
    startedAt: Date.now(),
    done: false
  };
  renderExamPanel();
}

function examCheckAll() {
  if (!examActive()) return;
  const s = examSnapshot();
  let changed = false;
  EX.tasks.forEach(t => {
    if (!t.done && t.check(EX.baseline, s)) { t.done = true; changed = true; }
  });
  if (changed) renderExamPanel();
  if (EX.tasks.every(t => t.done)) finishExam('completed');
}
setInterval(examCheckAll, 1000);

function ensureExamPanel() {
  let p = document.getElementById('examPanel');
  if (!p) {
    p = document.createElement('div');
    p.id = 'examPanel';
    p.className = 'exam-panel';
    document.body.appendChild(p);
  }
  return p;
}

function examElapsed() {
  const sec = Math.floor((Date.now() - EX.startedAt) / 1000);
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return m + ':' + s;
}

function renderExamPanel() {
  const p = ensureExamPanel();
  const doneCount = EX.tasks.filter(t => t.done).length;
  p.innerHTML = `<header><span>Экзамен · ${doneCount}/${EX.tasks.length} · ${examElapsed()}</span>
    <button id="examMin" class="coach-min" type="button" title="Свернуть/развернуть">—</button></header>
    <div class="exam-body">
      <p class="coach-hint">Выполните задания в любом порядке, любым способом. Подсказок и подсветки нет.</p>
      <ul class="exam-list">
        ${EX.tasks.map((t, i) => `<li class="${t.done ? 'exam-done' : ''}"><span class="exam-mark">${t.done ? '✅' : (i + 1) + '.'}</span> ${esc(t.text)}</li>`).join('')}
      </ul>
      <div class="coach-actions"><button class="legacy" id="examFinish" type="button">Завершить экзамен</button></div>
    </div>`;
  document.getElementById('examFinish').onclick = confirmFinishExam;
  document.getElementById('examMin').onclick = () => p.classList.toggle('min');
}

function confirmFinishExam() {
  dialog('Завершить экзамен?',
    `<p>Будет сформирован итоговый отчёт. Невыполненные задания будут засчитаны как невыполненные.</p>
     ${btn('examStopYes', 'Да, завершить')} ${btn('examStopNo', 'Продолжить экзамен')}`);
  document.getElementById('examStopYes').onclick = () => { show('#modal', false); finishExam('manual'); };
  document.getElementById('examStopNo').onclick = () => show('#modal', false);
}

function finishExam(code) {
  EX.done = true;
  const p = document.getElementById('examPanel');
  if (p) p.remove();
  const doneCount = EX.tasks.filter(t => t.done).length;
  const score = Math.round(100 * doneCount / EX.tasks.length);
  const grade = score >= 90 ? 'Отлично' : score >= 75 ? 'Хорошо' : score >= 60 ? 'Удовлетворительно' : 'Неудовлетворительно';
  const elapsed = examElapsed();
  if (typeof logAttempt === 'function') {
    logAttempt({
      mode: 'exam', result: code, score, grade,
      tasksDone: doneCount, tasksTotal: EX.tasks.length, elapsedTime: elapsed,
      person: currentPersonName()
    });
  }
  const report = {
    format: 'ksenon-exam-report', version: 1,
    finishedAt: new Date().toISOString(),
    person: currentPersonName(),
    result: code, score, grade, elapsedTime: elapsed,
    tasksTotal: EX.tasks.length, tasksDone: doneCount,
    tasks: EX.tasks.map(t => ({ id: t.id, text: t.text, done: t.done }))
  };
  dialog('Экзамен завершён',
    `<p>Выполнено заданий: <b>${doneCount}</b> из ${EX.tasks.length}. Время: ${elapsed}.</p>
     <p>Оценка: <b>${score} из 100</b> — ${grade}</p>
     ${doneCount < EX.tasks.length ? '<p>Невыполненные задания:</p><ul>' + EX.tasks.filter(t => !t.done).map(t => `<li>${esc(t.text)}</li>`).join('') + '</ul>' : ''}
     <div class="fin-actions">
       ${btn('examCert', score >= CERT_PASS_SCORE ? '🎓 Сертификат (PDF)' : '📄 Протокол экзамена (PDF)')}
       ${btn('examAgain', 'Пройти ещё раз')}
       ${btn('examHistory', 'История попыток')}
       ${btn('examReportDl', 'Отчёт (JSON)')}
       ${btn('examReportClose', 'Закрыть')}
     </div>`);
  document.getElementById('examCert').classList.add('primary');
  document.getElementById('examReportClose').classList.add('quiet');
  document.getElementById('examCert').onclick = () => showCertificate(report);
  document.getElementById('examAgain').onclick = () => { show('#modal', false); examBegin(); };
  document.getElementById('examHistory').onclick = () => renderAttemptsHistory();
  document.getElementById('examReportDl').onclick = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ksenon-exam-report.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  document.getElementById('examReportClose').onclick = () => show('#modal', false);
}

// ---------- предупреждение о закрытии вкладки ----------
// Экзамен, в отличие от обучения, не восстанавливается после перезагрузки
// (см. examSnapshot — проверка опирается на живое состояние данных, а не
// на сохранённые шаги), поэтому случайное закрытие вкладки стоит дороже.
window.addEventListener('beforeunload', (e) => {
  if (!examActive()) return;
  e.preventDefault();
  e.returnValue = ''; // текст игнорируется браузером, но свойство обязательно для показа предупреждения
  return '';
});

// ---------- точка входа: кнопка на экране входа ----------
function initExamEntry() {
  const b = document.getElementById('startExam');
  if (!b) return;
  b.onclick = () => {
    const loginScreen = document.getElementById('login');
    if (loginScreen && !loginScreen.classList.contains('hidden')) {
      show('#certLogin', false);
      show('#passwordLogin');
      document.getElementById('username').value = 'Экзаменуемый';
      const pw = document.querySelector('#passwordLogin input[type="password"]');
      if (pw) pw.value = 'training';
      const form = document.getElementById('passwordLogin');
      if (form.requestSubmit) form.requestSubmit();
      else form.dispatchEvent(new Event('submit', { cancelable: true }));
    }
    examBegin();
  };
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initExamEntry);
} else {
  initExamEntry();
}
