// ===== Сертификат / протокол экзамена (печать → «Сохранить как PDF») =====
// Внешних библиотек для PDF у тренажёра нет (он работает офлайн, без CDN), а
// PDF с кириллицей «вручную» потребовал бы встраивать шрифт. Поэтому
// сертификат — это оформленная страница A4 (альбомная), которая выводится
// на печать штатным механизмом браузера: в окне печати выбирается
// «Сохранить как PDF». Получается полноценный PDF с любым шрифтом системы.
//
// Документ учебный: он не имеет юридической силы, и это написано на нём самом.
const CERT_PASS_SCORE = 60; // совпадает с порогом «Удовлетворительно» в exam-engine.js

function certNumber(report) {
  const ymd = new Date(report.finishedAt).toISOString().slice(0, 10).replace(/-/g, '');
  const src = report.finishedAt + '|' + report.score + '|' + report.tasks.map(t => t.id + (t.done ? 1 : 0)).join('');
  let h = 0;
  for (let i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) >>> 0;
  return 'КСН2-' + ymd + '-' + h.toString(36).toUpperCase().padStart(6, '0').slice(-6);
}

function buildCertificateHtml(report, name) {
  const passed = report.score >= CERT_PASS_SCORE;
  const date = new Date(report.finishedAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  const title = passed ? 'СЕРТИФИКАТ' : 'ПРОТОКОЛ ЭКЗАМЕНА';
  const lead = passed ? 'подтверждает, что' : 'зафиксированы результаты экзамена, который проходил(а)';
  const body = passed
    ? 'успешно сдал(а) итоговый экзамен по работе в учебном тренажёре «Ксенон-2» и получил(а) оценку'
    : 'по работе в учебном тренажёре «Ксенон-2». Итоговая оценка';
  const tasks = report.tasks.map(t =>
    `<li class="${t.done ? 'ok' : 'fail'}"><span>${t.done ? '✔' : '✘'}</span> ${escapeHtml(t.text)}</li>`).join('');
  return `
  <div class="cert-toolbar no-print">
    <span>Проверьте ФИО (его можно исправить прямо в документе), затем нажмите «Печать» и в окне печати выберите
    <b>«Сохранить как PDF»</b>.</span>
    <button id="certPrint" type="button" class="legacy">🖨 Печать / сохранить как PDF</button>
    <button id="certClose" type="button" class="legacy">Закрыть</button>
  </div>
  <div class="cert-page">
    <div class="cert-band"><img src="emblem-gold.png" alt=""><div><b>МВД России</b><br><span>УЧЕБНЫЙ ТРЕНАЖЁР «КСЕНОН-2»</span></div></div>
    <div class="cert-frame">
      <h1 class="${passed ? '' : 'cert-fail'}">${title}</h1>
      <p class="cert-lead">${lead}</p>
      <input id="certName" class="cert-name" value="${escapeHtml(name)}" placeholder="Фамилия Имя Отчество" aria-label="ФИО">
      <p class="cert-body">${body}</p>
      <div class="cert-grade ${passed ? '' : 'cert-fail'}">${escapeHtml(report.grade)}</div>
      <p class="cert-score">Результат: <b>${report.score} из 100</b> · выполнено заданий: <b>${report.tasksDone} из ${report.tasksTotal}</b> · затрачено времени: <b>${escapeHtml(report.elapsedTime)}</b></p>
      <div class="cert-tasks-title">Задания экзамена</div>
      <ul class="cert-tasks">${tasks}</ul>
      <div class="cert-foot"><span>Дата: <b>${escapeHtml(date)}</b></span><span>№ <b>${certNumber(report)}</b></span></div>
      <p class="cert-disclaimer">Документ сформирован учебным тренажёром, не подключённым к ИСОД МВД России, и не имеет юридической силы.</p>
    </div>
  </div>`;
}

// Длинное ФИО не должно обрезаться: уменьшаем шрифт, пока текст не поместится в строку.
function fitCertName() {
  const el = document.getElementById('certName');
  if (!el) return;
  el.style.fontSize = '';
  let mm = 9; // исходный размер из CSS
  while (el.scrollWidth > el.clientWidth && mm > 4.5) { mm -= 0.5; el.style.fontSize = mm + 'mm'; }
}

function closeCertificate() {
  const o = document.getElementById('certOverlay');
  if (o) o.remove();
  const st = document.getElementById('certPageStyle');
  if (st) st.remove();
}

function showCertificate(report) {
  closeCertificate();
  const o = document.createElement('div');
  o.id = 'certOverlay';
  o.className = 'cert-overlay';
  o.innerHTML = buildCertificateHtml(report, report.person || '');
  document.body.appendChild(o);
  // Альбомная A4 нужна только пока открыт сертификат — иначе правило @page
  // повлияло бы и на обычную печать списков и отчётов приложения.
  const st = document.createElement('style');
  st.id = 'certPageStyle';
  st.textContent = '@page{size:A4 landscape;margin:10mm}';
  document.head.appendChild(st);
  document.getElementById('certClose').onclick = closeCertificate;
  document.getElementById('certPrint').onclick = () => {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); // без курсора в поле ФИО
    const prevTitle = document.title;
    // имя файла по умолчанию в окне «Сохранить как PDF» берётся из заголовка страницы
    document.title = 'Сертификат ' + certNumber(report);
    window.print();
    document.title = prevTitle;
  };
  const nameEl = document.getElementById('certName');
  nameEl.addEventListener('input', fitCertName);
  fitCertName();
  nameEl.focus();
}
