/* SVG-иконки в классическом стиле АИПС. Каждая — функция, возвращающая строку SVG. */
(function(){
  const W = (inner, vb='0 0 16 16') =>
    `<svg class="ic" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" fill="none">${inner}</svg>`;

  const I = {};

  // Дискета (сохранить)
  I.save = W(`<rect x="1.5" y="1.5" width="13" height="13" rx="1" fill="#4a7fb5" stroke="#2a5a8a"/>
    <rect x="4" y="1.5" width="8" height="5" fill="#dce8f2" stroke="#2a5a8a" stroke-width=".8"/>
    <rect x="8.5" y="2.2" width="2" height="3.4" fill="#2a5a8a"/>
    <rect x="3.5" y="8.5" width="9" height="5" fill="#eef4fa" stroke="#2a5a8a" stroke-width=".8"/>
    <line x1="5" y1="10.3" x2="11" y2="10.3" stroke="#8aa5c0" stroke-width=".8"/>
    <line x1="5" y1="11.8" x2="11" y2="11.8" stroke="#8aa5c0" stroke-width=".8"/>`);

  // Отмена (зелёная стрелка-возврат)
  I.cancel = W(`<path d="M6 3 L2 7 L6 11" stroke="#2e8b3d" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M2.5 7 H9 a4 4 0 0 1 4 4 v1" stroke="#2e8b3d" stroke-width="1.8" fill="none" stroke-linecap="round"/>`);

  // Удалить (красный круг с крестом)
  I.del = W(`<circle cx="8" cy="8" r="6.5" fill="#d94040" stroke="#a02020"/>
    <path d="M5.5 5.5 L10.5 10.5 M10.5 5.5 L5.5 10.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`);

  // Назад (синие двойные стрелки)
  I.back = W(`<path d="M7 3 L3 8 L7 13" stroke="#2f74b5" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 3 L8 8 L12 13" stroke="#2f74b5" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);

  // В архив (коробка)
  I.archive = W(`<rect x="1.5" y="4" width="13" height="3" fill="#c9a24a" stroke="#8a6a20"/>
    <rect x="2.5" y="7" width="11" height="7" fill="#e8cf8a" stroke="#8a6a20"/>
    <rect x="6" y="8.5" width="4" height="2" fill="#8a6a20"/>`);

  // Печать (принтер)
  I.print = W(`<rect x="3" y="1.5" width="10" height="4" fill="#eef2f7" stroke="#5a6b7d"/>
    <rect x="1.5" y="5.5" width="13" height="6" rx="1" fill="#9fb0c0" stroke="#5a6b7d"/>
    <rect x="3.5" y="9" width="9" height="5.5" fill="#fff" stroke="#5a6b7d"/>
    <line x1="5" y1="11" x2="11" y2="11" stroke="#8aa5c0" stroke-width=".8"/>
    <line x1="5" y1="12.5" x2="11" y2="12.5" stroke="#8aa5c0" stroke-width=".8"/>
    <circle cx="12" cy="7.5" r=".9" fill="#2e8b3d"/>`);

  // Календарь
  I.cal = W(`<rect x="1.5" y="2.5" width="13" height="12" rx="1" fill="#fff" stroke="#5a6b7d"/>
    <rect x="1.5" y="2.5" width="13" height="3.5" fill="#d94040" stroke="#a02020"/>
    <line x1="4.5" y1="1" x2="4.5" y2="4" stroke="#5a6b7d" stroke-width="1.4"/>
    <line x1="11.5" y1="1" x2="11.5" y2="4" stroke="#5a6b7d" stroke-width="1.4"/>
    <rect x="3.5" y="7.5" width="2" height="2" fill="#2f74b5"/><rect x="7" y="7.5" width="2" height="2" fill="#9fb0c0"/>
    <rect x="10.5" y="7.5" width="2" height="2" fill="#9fb0c0"/><rect x="3.5" y="10.5" width="2" height="2" fill="#9fb0c0"/>
    <rect x="7" y="10.5" width="2" height="2" fill="#9fb0c0"/>`);

  // Лупа (поиск / выбор значения)
  I.search = W(`<circle cx="6.5" cy="6.5" r="4.5" fill="#cfe4f5" stroke="#2f74b5" stroke-width="1.5"/>
    <line x1="9.8" y1="9.8" x2="14" y2="14" stroke="#8a6a20" stroke-width="2.2" stroke-linecap="round"/>`);

  // Метёлка (очистить адрес)
  I.broom = W(`<line x1="11.5" y1="1.5" x2="6.5" y2="8" stroke="#8a6a20" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M6.5 8 L2.5 13.5 L8 13 L9.5 9.5 Z" fill="#e8c84a" stroke="#8a6a20"/>
    <line x1="4" y1="12.5" x2="6" y2="9.5" stroke="#b8912a" stroke-width=".8"/>
    <line x1="5.5" y1="13" x2="7.5" y2="9.8" stroke="#b8912a" stroke-width=".8"/>`);

  // Воронка (фильтр)
  I.filter = W(`<path d="M1.5 2.5 H14.5 L9.5 8.5 V13 L6.5 14 V8.5 Z" fill="#7fc98a" stroke="#2e7d3a" stroke-linejoin="round"/>`);

  // Создать (зелёный плюс)
  I.create = W(`<circle cx="8" cy="8" r="6.5" fill="#5cb85c" stroke="#2e7d3a"/>
    <path d="M8 4.5 V11.5 M4.5 8 H11.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`);

  // Редактировать (карандаш)
  I.edit = W(`<path d="M2 14 L2.7 11 L11 2.7 L13.3 5 L5 13.3 Z" fill="#f0c040" stroke="#8a6a20" stroke-linejoin="round"/>
    <path d="M11 2.7 L13.3 5 L14.2 4.1 A1.6 1.6 0 0 0 11.9 1.8 Z" fill="#d94040" stroke="#a02020"/>
    <path d="M2 14 L2.7 11 L5 13.3 Z" fill="#5a4a20"/>`);

  // Отсоединить (окно со стрелкой)
  I.detach = W(`<rect x="1.5" y="3" width="10" height="9" rx="1" fill="#dce8f2" stroke="#2f74b5"/>
    <rect x="1.5" y="3" width="10" height="2.5" fill="#2f74b5"/>
    <path d="M9 10.5 H14.5 M12 8 L14.5 10.5 L12 13" stroke="#2e8b3d" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);

  // Свидетельство (документ с печатью)
  I.cert = W(`<rect x="2.5" y="1.5" width="11" height="13" rx="1" fill="#fff" stroke="#5a6b7d"/>
    <line x1="4.5" y1="4.5" x2="11.5" y2="4.5" stroke="#8aa5c0" stroke-width=".9"/>
    <line x1="4.5" y1="6.5" x2="11.5" y2="6.5" stroke="#8aa5c0" stroke-width=".9"/>
    <line x1="4.5" y1="8.5" x2="9.5" y2="8.5" stroke="#8aa5c0" stroke-width=".9"/>
    <circle cx="10.5" cy="11.5" r="2.2" fill="#d9b040" stroke="#8a6a20"/>`);

  // Документ
  I.doc = W(`<path d="M3 1.5 H10 L13 4.5 V14.5 H3 Z" fill="#fff" stroke="#5a6b7d"/>
    <path d="M10 1.5 V4.5 H13" fill="#dce8f2" stroke="#5a6b7d"/>
    <line x1="5" y1="7" x2="11" y2="7" stroke="#8aa5c0" stroke-width=".9"/>
    <line x1="5" y1="9" x2="11" y2="9" stroke="#8aa5c0" stroke-width=".9"/>
    <line x1="5" y1="11" x2="9" y2="11" stroke="#8aa5c0" stroke-width=".9"/>`);

  // Оружие (пистолет, схематично)
  I.gun = W(`<path d="M1.5 5 H13 V8 H8.5 L7.5 11.5 H4.5 L5.2 8 H1.5 Z" fill="#7a8a9a" stroke="#3a4a5a" stroke-linejoin="round"/>
    <rect x="11" y="5.7" width="3.5" height="1.6" fill="#3a4a5a"/>`);

  // Проверки (галочка в круге)
  I.check = W(`<circle cx="8" cy="8" r="6.5" fill="#eef4fa" stroke="#2f74b5"/>
    <path d="M4.8 8.2 L7 10.5 L11.3 5.6" stroke="#2e8b3d" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);

  // Информация
  I.info = W(`<circle cx="8" cy="8" r="6.5" fill="#2f74b5" stroke="#1a5a8a"/>
    <rect x="7.2" y="6.8" width="1.6" height="4.5" fill="#fff"/><circle cx="8" cy="4.6" r="1" fill="#fff"/>`);

  // Предупреждение
  I.warn = W(`<path d="M8 1.5 L15 14 H1 Z" fill="#f0c040" stroke="#8a6a20" stroke-linejoin="round"/>
    <rect x="7.3" y="5.5" width="1.4" height="4.5" fill="#5a4a20"/><circle cx="8" cy="12" r=".9" fill="#5a4a20"/>`);

  // Шеврон вниз/вверх
  I.chevD = W(`<path d="M3 5.5 L8 10.5 L13 5.5" stroke="#33475c" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  I.chevU = W(`<path d="M3 10.5 L8 5.5 L13 10.5" stroke="#33475c" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);

  // Раздел в разработке (шестерёнка)
  I.gear = W(`<circle cx="8" cy="8" r="3" fill="#9fb0c0" stroke="#5a6b7d"/>
    <path d="M8 1 V3.5 M8 12.5 V15 M1 8 H3.5 M12.5 8 H15 M3 3 L4.8 4.8 M11.2 11.2 L13 13 M13 3 L11.2 4.8 M4.8 11.2 L3 13" stroke="#5a6b7d" stroke-width="1.6" stroke-linecap="round"/>`);

  // Фото
  I.photo = W(`<rect x="1.5" y="3" width="13" height="10.5" rx="1" fill="#dce8f2" stroke="#5a6b7d"/>
    <circle cx="8" cy="7.5" r="2.5" fill="#9fb0c0" stroke="#5a6b7d"/>
    <path d="M3 12.5 L6 9.5 L8.5 11.5 L10.5 9.5 L13 12.5 Z" fill="#7fc98a" stroke="#2e7d3a"/>`);

  // Силуэт человека (плейсхолдер фото)
  I.personSil = W(`<circle cx="8" cy="5" r="3" fill="#b9c6d3"/>
    <path d="M2.5 14.5 a5.5 5.5 0 0 1 11 0 Z" fill="#b9c6d3"/>`);

  // Быстрый ввод (карандаш + молния)
  I.quick = W(`<path d="M2 14 L2.6 11.2 L9.5 4.3 L11.7 6.5 L4.8 13.4 Z" fill="#f0c040" stroke="#8a6a20" stroke-linejoin="round"/>
    <path d="M12.5 1 L10.5 4.5 H12.5 L10.8 8 L14.5 3.8 H12.3 L14 1 Z" fill="#4a90d0" stroke="#2a5a8a" stroke-width=".5"/>`);

  // Монеты (начисления и платежи)
  I.money = W(`<ellipse cx="6" cy="11.5" rx="4.5" ry="2" fill="#e8c84a" stroke="#8a6a20"/>
    <ellipse cx="6" cy="10" rx="4.5" ry="2" fill="#f0d860" stroke="#8a6a20"/>
    <ellipse cx="10.5" cy="6.5" rx="4" ry="1.8" fill="#e8c84a" stroke="#8a6a20"/>
    <ellipse cx="10.5" cy="5" rx="4" ry="1.8" fill="#f0d860" stroke="#8a6a20"/>
    <path d="M6.5 5 v3.5 M10.5 3 v2" stroke="#8a6a20" stroke-width=".7"/>`);

  // Внешние БД (зелёный глобус со стрелками)
  I.extdb = W(`<circle cx="8" cy="8" r="6" fill="#cfe8cf" stroke="#2e7d3a"/>
    <path d="M2 8 h12 M8 2 a9 6 0 0 1 0 12 a9 6 0 0 1 0 -12" stroke="#2e7d3a" stroke-width=".9" fill="none"/>
    <path d="M11 3.5 A6 6 0 0 1 14 8" stroke="#2e7d3a" stroke-width="1.4" fill="none"/>
    <path d="M14 5.5 V8 H11.5" stroke="#2e7d3a" stroke-width="1.2" fill="none"/>`);

  // Вопрос (сформировать запрос)
  I.question = W(`<circle cx="8" cy="8" r="6.5" fill="#2f74b5" stroke="#1a5a8a"/>
    <path d="M6 6 a2 2 0 1 1 3 1.7 c-.7 .5-1 .8-1 1.6" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <circle cx="8" cy="11.6" r=".9" fill="#fff"/>`);

  // Бланк (лист с уголком)
  I.blank = W(`<path d="M3 1.5 H10 L13 4.5 V14.5 H3 Z" fill="#eef4fa" stroke="#2f74b5"/>
    <path d="M10 1.5 V4.5 H13" fill="#cfe4f5" stroke="#2f74b5"/>
    <rect x="5" y="7" width="6" height="1.2" fill="#2f74b5"/><rect x="5" y="9.5" width="6" height="1.2" fill="#9fb0c0"/>`);

  // Единица оружия в списке (золотистое ружьё)
  I.weapon = W(`<path d="M1 9.5 L9.5 3.2 L11 4.6 L4.2 10.8 Z" fill="#d9b040" stroke="#8a6a20" stroke-width=".7" stroke-linejoin="round"/>
    <path d="M9.5 3.2 L13.8 1.6 L14.6 2.6 L11 4.6 Z" fill="#b98c2a" stroke="#8a6a20" stroke-width=".6"/>
    <path d="M4.2 10.8 L3.2 13.4 L5.4 12.6 L6 10.2 Z" fill="#a5772a" stroke="#8a6a20" stroke-width=".6"/>
    <rect x="6.4" y="6.2" width="2.6" height="1.5" rx=".4" transform="rotate(-37 7.7 7)" fill="#8a6a20"/>`);

  // Изменить статус оружия (оранжевый лист с карандашом)
  I.weaponStatus = W(`<rect x="1.5" y="1.5" width="10" height="12" rx="1" fill="#f5a623" stroke="#b06a10"/>
    <rect x="3" y="3.2" width="7" height="1.3" fill="#fff"/>
    <rect x="3" y="5.6" width="7" height="1.3" fill="#ffe2b0"/>
    <rect x="3" y="8" width="5" height="1.3" fill="#ffe2b0"/>
    <path d="M6 14.5 L6.6 11.8 L12.6 5.8 L14.8 8 L8.8 14 Z" fill="#8bc34a" stroke="#4a7a20" stroke-width=".7" stroke-linejoin="round"/>
    <path d="M12.6 5.8 L14.8 8 L15.4 7.2 A1.4 1.4 0 0 0 13.4 5.2 Z" fill="#d94040" stroke="#a02020" stroke-width=".5"/>`);

  // Из архива (золотые стрелки из коробки)
  I.restore = W(`<rect x="4" y="9" width="8" height="5.5" fill="#e8cf8a" stroke="#8a6a20" stroke-width=".8"/>
    <rect x="3.4" y="7.6" width="9.2" height="2" fill="#c9a24a" stroke="#8a6a20" stroke-width=".7"/>
    <path d="M6 6.5 L2.5 3 M2.5 3 h3 M2.5 3 v3" stroke="#c9932a" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10 6.5 L13.5 3 M13.5 3 h-3 M13.5 3 v3" stroke="#c9932a" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);

  // Восстановить (зелёная круговая стрелка)
  I.refresh = W(`<path d="M13 8 a5 5 0 1 1 -1.8 -3.8" stroke="#2e8b3d" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M13.5 1.5 V5 H10" stroke="#2e8b3d" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);

  // Замок (запись заблокирована)
  I.lock = W(`<rect x="3.5" y="7" width="9" height="7" rx="1" fill="#c9a24a" stroke="#8a6a20" stroke-width="1"/>
    <path d="M5.5 7 V5 a2.5 2.5 0 0 1 5 0 V7" stroke="#8a6a20" stroke-width="1.3" fill="none"/>
    <circle cx="8" cy="10.3" r="1.1" fill="#8a6a20"/>`);

  // Просмотр (бинокль)
  I.view = W(`<circle cx="4.5" cy="10.5" r="3" fill="#bcd6ee" stroke="#2a5a8a" stroke-width="1.1"/>
    <circle cx="11.5" cy="10.5" r="3" fill="#bcd6ee" stroke="#2a5a8a" stroke-width="1.1"/>
    <path d="M6.5 9.5 L7.5 4 h1 L9.5 9.5" stroke="#2a5a8a" stroke-width="1.1" fill="none"/>
    <rect x="6.7" y="8.7" width="2.6" height="2" fill="#2a5a8a"/>`);

  // Операции по бланку (список операций)
  I.ops = W(`<rect x="2" y="2" width="12" height="12" rx="1" fill="#eef4fa" stroke="#2a5a8a" stroke-width="1"/>
    <line x1="4" y1="5" x2="12" y2="5" stroke="#4a7fb5" stroke-width="1.2"/>
    <line x1="4" y1="8" x2="12" y2="8" stroke="#4a7fb5" stroke-width="1.2"/>
    <line x1="4" y1="11" x2="10" y2="11" stroke="#4a7fb5" stroke-width="1.2"/>`);

  window.Icons = I;

  // инкр. 23
  I.excel = W(`<rect x="1.5" y="2.5" width="13" height="11" rx="1" fill="#e7f5e7" stroke="#2e7d3a"/>
    <path d="M3 4.5h10M3 8h10M3 11.5h10M6 4.5v7M10 4.5v7" stroke="#2e7d3a" stroke-width=".8"/>`);
  I.plus  = W(`<path d="M8 3v10M3 8h10" stroke="#2e7d3a" stroke-width="2.4" stroke-linecap="round"/>`);
  I.pencil= W(`<path d="M2.5 12.5l1-3L11 2l2 2-7.5 7.5-3 1z" fill="#c8912f" stroke="#8a6216"/>`);
  I.trash = W(`<path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.8 9h5.4l.8-9" fill="#dfe8f0" stroke="#5a6b7d"/>
    <path d="M6.5 7v4M9.5 7v4" stroke="#5a6b7d"/>`);
  I.gunsArt = `<svg class="arm-guns-svg" width="300" height="150" viewBox="0 0 300 150">
    <g fill="#5a5a5a" stroke="#2b2b2b">
      <rect x="120" y="12" width="70" height="12" rx="2"/><rect x="188" y="14" width="34" height="8" rx="3"/>
      <rect x="150" y="24" width="16" height="20" rx="3"/>
    </g>
    <g fill="#8a5a2b" stroke="#5a3a1a">
      <path d="M112 22h26v10c0 8-8 12-16 12-6 0-10-4-10-10z"/>
    </g>
    <g fill="#3a3a3a" stroke="#1f1f1f">
      <path d="M30 62l10-6 120 22-2 8-118-14z" /><rect x="24" y="58" width="14" height="16" rx="3"/>
      <rect x="146" y="76" width="30" height="9" rx="2"/><rect x="120" y="78" width="30" height="12" rx="3"/>
    </g>
    <g fill="#262626" stroke="#111">
      <path d="M14 112h58v14H26l-8 10H8v-12z"/><rect x="70" y="110" width="10" height="18" rx="2"/>
      <path d="M78 118h34v8H78z"/>
    </g>
    <g fill="#2b2b2b" stroke="#111">
      <path d="M186 96h44v10h-44z"/><path d="M226 92h60v9h-60z"/><rect x="240" y="82" width="26" height="8" rx="2"/>
      <path d="M196 106h18v22h-18z"/>
    </g>
  </svg>`;
})();
