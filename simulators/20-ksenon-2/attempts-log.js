// ===== Журнал попыток (история прохождений «Обучения» и «Экзамена») =====
// Отдельное, независимое хранилище: не путать с «Сохранением учебных
// данных» (это данные приложения — карточки, справочники) и с
// «Прогрессом обучения» (это текущее незавершённое прохождение).
// Здесь — просто история результатов прошлых попыток, чтобы было видно
// прогресс за несколько сессий, а не только последний итог.
const ATTEMPTS_KEY = 'ksenon_attempts_log_v1';
const ATTEMPTS_LIMIT = 50; // чтобы localStorage не разрастался бесконечно

function getAttempts() {
  try { return JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || '[]'); }
  catch (e) { return []; }
}

function logAttempt(data) {
  try {
    const list = getAttempts();
    list.unshift({ ...data, at: new Date().toISOString() });
    if (list.length > ATTEMPTS_LIMIT) list.length = ATTEMPTS_LIMIT;
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list));
  } catch (e) { /* localStorage недоступен — просто не записываем */ }
}

function clearAttempts() {
  try { localStorage.removeItem(ATTEMPTS_KEY); } catch (e) { /* ignore */ }
}

function currentPersonName() {
  const el = document.getElementById('username');
  return (el && el.value && el.value.trim()) || '';
}

// ---------- статистика ----------
// В статистику идут все попытки экзамена и только ПОЛНОСТЬЮ пройденные
// попытки обучения: балл обучения стартует со 100 и снижается только за
// ошибки, поэтому у прерванной на второй миссии попытки он «красивый»,
// но ничего не говорит об освоении материала.
function countedAttempts(list) {
  return list.filter(a => a.mode === 'exam' || a.result === 'completed');
}

function modeStats(list, mode) {
  const a = countedAttempts(list).filter(x => x.mode === mode); // список хранится «новые сверху»
  if (!a.length) return null;
  const sc = a.map(x => x.score);
  return {
    n: a.length,
    avg: Math.round(sc.reduce((s, v) => s + v, 0) / a.length),
    best: Math.max(...sc),
    last: a[0].score,
    delta: a.length > 1 ? a[0].score - a[1].score : null // изменение последнего результата к предыдущему
  };
}

function formatDelta(d) {
  if (d === null) return '';
  if (d > 0) return ` <span class="stat-up">▲ +${d}</span>`;
  if (d < 0) return ` <span class="stat-down">▼ ${d}</span>`;
  return ' <span class="stat-same">= без изменений</span>';
}

function statCardHtml(title, st, color) {
  if (!st) return `<div class="stat-card" style="border-top-color:${color}"><b>${title}</b><span class="stat-empty">пока нет зачётных попыток</span></div>`;
  return `<div class="stat-card" style="border-top-color:${color}"><b>${title}</b>
    <span>попыток: <strong>${st.n}</strong></span>
    <span>средний балл: <strong>${st.avg}</strong></span>
    <span>лучший: <strong>${st.best}</strong></span>
    <span>последний: <strong>${st.last}</strong>${formatDelta(st.delta)}</span></div>`;
}

const CHART_COLORS = { training: '#2781ba', exam: '#5a2d8c' };

// Простой SVG-график: по горизонтали — зачётные попытки по порядку (старые → новые),
// по вертикали — балл 0…100. Масштаб по времени не используется: попытки могут
// идти пачками в один день, и равномерный порядок читается лучше.
function progressChartSvg(list) {
  const pts = countedAttempts(list).slice(0, 30).reverse();
  if (pts.length < 2) return '';
  const W = 560, H = 180, L = 34, R = 14, T = 14, B = 30;
  const iw = W - L - R, ih = H - T - B;
  const x = i => L + iw * i / (pts.length - 1);
  const y = v => T + ih * (1 - Math.max(0, Math.min(100, v)) / 100);
  const fmt = iso => new Date(iso).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
  let svg = `<svg class="progress-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="График баллов по попыткам">`;
  [0, 50, 100].forEach(v => {
    svg += `<line x1="${L}" y1="${y(v)}" x2="${W - R}" y2="${y(v)}" stroke="#d5dde3" stroke-width="1"/>
            <text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="#7a8a96">${v}</text>`;
  });
  svg += `<line x1="${L}" y1="${y(60)}" x2="${W - R}" y2="${y(60)}" stroke="#c46d76" stroke-width="1" stroke-dasharray="4 3"/>
          <text x="${W - R}" y="${y(60) - 3}" text-anchor="end" font-size="9" fill="#c46d76">60 — порог зачёта экзамена</text>`;
  ['training', 'exam'].forEach(mode => {
    const own = pts.map((p, i) => ({ p, i })).filter(o => o.p.mode === mode);
    if (own.length > 1) svg += `<polyline fill="none" stroke="${CHART_COLORS[mode]}" stroke-width="2" points="${own.map(o => `${x(o.i).toFixed(1)},${y(o.p.score).toFixed(1)}`).join(' ')}"/>`;
    own.forEach(o => {
      svg += `<circle cx="${x(o.i).toFixed(1)}" cy="${y(o.p.score).toFixed(1)}" r="4" fill="${CHART_COLORS[mode]}" stroke="#fff" stroke-width="1.5">
        <title>${escapeHtml(new Date(o.p.at).toLocaleString('ru-RU'))} — ${mode === 'exam' ? 'экзамен' : 'обучение'}: ${o.p.score}</title></circle>`;
    });
  });
  svg += `<text x="${L}" y="${H - 8}" font-size="10" fill="#7a8a96">${fmt(pts[0].at)}</text>
          <text x="${W - R}" y="${H - 8}" text-anchor="end" font-size="10" fill="#7a8a96">${fmt(pts[pts.length - 1].at)}</text></svg>`;
  return `<div class="chart-box">${svg}
    <div class="chart-legend"><span style="color:${CHART_COLORS.training}">● обучение</span>
    <span style="color:${CHART_COLORS.exam}">● экзамен</span>
    <span class="coach-hint">последние ${pts.length} зачётных попыток, слева старые, справа новые</span></div></div>`;
}

// ---------- окно «История попыток» ----------
// Диалог шире стандартного (там таблица и график). Класс 'wide' снимается при
// открытии любого следующего диалога — см. обёртку над dialog() ниже.
const _dialogBase = dialog;
dialog = function (title, content) {
  const d = document.querySelector('#modal .dialog');
  if (d) d.classList.remove('wide');
  _dialogBase(title, content);
};

function renderAttemptsHistory() {
  const list = getAttempts();
  if (!list.length) {
    dialog('История попыток', '<p>Пока нет ни одной завершённой попытки обучения или экзамена.</p>' + btn('histClose', 'Закрыть'));
    document.getElementById('histClose').onclick = () => show('#modal', false);
    return;
  }
  const rows = list.map(a => {
    const date = new Date(a.at).toLocaleString('ru-RU');
    const modeLabel = a.mode === 'training' ? 'Обучение' : 'Экзамен';
    const resultLabel = a.result === 'completed' ? 'завершено' : (a.result === 'manual' ? 'завершено досрочно' : 'прервано');
    const detail = a.mode === 'training'
      ? `миссий ${a.missionsReached}/${a.totalMissions} · шагов ${a.completedSteps}/${a.totalSteps} · подсказок ${a.hintsUsed}`
      : `заданий ${a.tasksDone}/${a.tasksTotal} · время ${a.elapsedTime}`;
    return `<tr><td>${escapeHtml(date)}</td><td>${modeLabel}</td><td>${escapeHtml(a.person || '—')}</td>
      <td>${a.score}</td><td>${resultLabel}</td><td>${escapeHtml(detail)}</td></tr>`;
  }).join('');
  dialog(`История попыток (${list.length})`,
    `<div class="stat-cards">${statCardHtml('Экзамен', modeStats(list, 'exam'), CHART_COLORS.exam)}
       ${statCardHtml('Обучение', modeStats(list, 'training'), CHART_COLORS.training)}</div>
     <p class="coach-hint">В статистику входят все попытки экзамена и только полностью пройденные попытки обучения
     (у прерванной попытки балл ничего не говорит об освоении материала).</p>
     ${progressChartSvg(list)}
     <div class="attempts-wrap"><table class="attempts-table">
       <thead><tr><th>Дата</th><th>Режим</th><th>Кто</th><th>Балл</th><th>Статус</th><th>Детали</th></tr></thead>
       <tbody>${rows}</tbody>
     </table></div>
     ${btn('histClear', 'Очистить историю')} ${btn('histClose', 'Закрыть')}`);
  document.querySelector('#modal .dialog').classList.add('wide');
  document.getElementById('histClose').onclick = () => show('#modal', false);
  document.getElementById('histClear').onclick = () => {
    if (confirm('Удалить всю историю попыток без возможности восстановления?')) { clearAttempts(); show('#modal', false); }
  };
}

function initAttemptsEntry() {
  const b = document.getElementById('showAttemptsHistory');
  if (b) b.onclick = renderAttemptsHistory;
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAttemptsEntry);
} else {
  initAttemptsEntry();
}
