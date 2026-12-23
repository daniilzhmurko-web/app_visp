// ===== Банк заданий режима «Экзамен» =====
// В отличие от режима «Обучение», экзамен не подсвечивает элементы и не
// задаёт наводящих вопросов: экзаменуемый сам решает, как выполнить
// задание. Каждое задание проверяется не по клику на конкретный элемент,
// а по изменению реального состояния данных тренажёра относительно
// «снимка», снятого в момент начала экзамена — это делает проверку
// устойчивой к любому способу выполнения (вручную, через шаблон, импорт).

// Снимок всех счётчиков, по которым проверяются задания.
function examSnapshot() {
  const profilesFilled = c => c.dnaProfile && c.dnaProfile.length > 0;
  const linksFilled = c => c.links && c.links.length > 0;
  const notesFilled = j => j.notes && j.notes.trim();
  const countEvent = text => actionsLog.filter(a => a.event === text).length;
  let savedAt = null;
  try { savedAt = JSON.parse(localStorage.getItem('ksenon_training_state_v1') || 'null')?.savedAt || null; } catch (e) { /* ignore */ }
  return {
    draftsIKL: drafts.filter(d => d.type === 'ИКЛ').length,
    drafts2DNK: drafts.filter(d => d.type === '2-ДНК').length,
    draftsIK2: drafts.filter(d => d.type === 'ИК-2').length,
    profiles: [...drafts, ...prepared, ...records].filter(profilesFilled).length,
    links: [...drafts, ...prepared, ...records, ...archivedRecords].filter(linksFilled).length,
    prepared: prepared.length,
    journal: journal.length,
    journalNotes: journal.filter(notesFilled).length,
    archived: archivedRecords.length,
    signatures: simulatedSignatures.length,
    templates: cardTemplates.length,
    gtRows: gt.rows.length,
    loci: loci.length,
    alleles: loci.reduce((a, l) => a + (l.values ? l.values.length : 0), 0),
    zones: zones.length,
    centers: centers.length,
    groups: accessGroups.length,
    privileges: privileges.length,
    eventTypes: eventTypes.length,
    reqCategories: requisitionCategories.length,
    dnaTemplates: dnaTemplates.length,
    trainingTasks: trainingTasks.length,
    searchResults: searchResults.length,
    personalJSON: JSON.stringify(personalSettings),
    installJSON: JSON.stringify(installation),
    connectionLog: virtualService.connectionLog.length,
    syncLog: virtualService.syncLog.length,
    backupLog: virtualService.backupLog.length,
    reportSigned: countEvent('Имитировано подписание учебного отчёта по объектам учёта'),
    savedAt
  };
}

// Полный банк заданий. Экзамен случайно выбирает 12 из них.
const EXAM_TASKS = [
  { id: 'draft_ikl', text: 'Создайте черновик карточки ИКЛ с заполненным номером карты.', check: (b, s) => s.draftsIKL > b.draftsIKL },
  { id: 'draft_2dnk', text: 'Создайте черновик карточки 2-ДНК с заполненным номером карты.', check: (b, s) => s.drafts2DNK > b.drafts2DNK },
  { id: 'draft_ik2', text: 'Создайте карточку ИК-2 с заполненным номером карты.', check: (b, s) => s.draftsIK2 > b.draftsIK2 },
  { id: 'profile', text: 'Заполните хотя бы один локус в профиле ДНК любой карточки.', check: (b, s) => s.profiles > b.profiles },
  { id: 'prepare', text: 'Подготовьте любую карточку — переведите её в «Подготовленные ИК».', check: (b, s) => s.prepared > b.prepared },
  { id: 'publish', text: 'Опубликуйте карточку — создайте запись в журнале регистрации.', check: (b, s) => s.journal > b.journal },
  { id: 'archive', text: 'Перенесите любую карточку в архив.', check: (b, s) => s.archived > b.archived },
  { id: 'sign', text: 'Подпишите документ — выполните учебную имитацию электронной подписи.', check: (b, s) => s.signatures > b.signatures },
  { id: 'template', text: 'Создайте шаблон карточки (раздел «Шаблоны → Карточки»).', check: (b, s) => s.templates > b.templates },
  { id: 'txt', text: 'На экране «Заполнение карт по TXT» добавьте хотя бы одну запись в учебный журнал.', check: (b, s) => s.gtRows > b.gtRows },
  { id: 'locus', text: 'Добавьте новый локус в справочник «Локусы».', check: (b, s) => s.loci > b.loci },
  { id: 'allele', text: 'Добавьте аллель к любому локусу.', check: (b, s) => s.alleles > b.alleles },
  { id: 'zone', text: 'Создайте новую зону данных.', check: (b, s) => s.zones > b.zones },
  { id: 'center', text: 'Добавьте экспертный центр.', check: (b, s) => s.centers > b.centers },
  { id: 'group', text: 'Создайте группу доступа.', check: (b, s) => s.groups > b.groups },
  { id: 'privilege', text: 'Добавьте привилегию для любой группы.', check: (b, s) => s.privileges > b.privileges },
  { id: 'eventtype', text: 'Добавьте тип события.', check: (b, s) => s.eventTypes > b.eventTypes },
  { id: 'reqcat', text: 'Добавьте категорию реквизитов ИК.', check: (b, s) => s.reqCategories > b.reqCategories },
  { id: 'dnatpl', text: 'Создайте ДНК-шаблон.', check: (b, s) => s.dnaTemplates > b.dnaTemplates },
  { id: 'task', text: 'Добавьте запланированную задачу.', check: (b, s) => s.trainingTasks > b.trainingTasks },
  { id: 'search', text: 'Выполните поиск по карточке и получите запись на вкладке «Результаты поиска».', check: (b, s) => s.searchResults > b.searchResults },
  { id: 'save', text: 'Сохраните учебные данные в браузере (раздел «Сохранение учебных данных»).', check: (b, s) => s.savedAt && s.savedAt !== b.savedAt },
  { id: 'links', text: 'Добавьте связь между двумя карточками (вкладка «Связанные карточки»).', check: (b, s) => s.links > b.links },
  { id: 'journal_notes', text: 'Откройте запись в журнале регистрации, заполните «Служебные Отметки» и сохраните.', check: (b, s) => s.journalNotes > b.journalNotes },
  { id: 'personal', text: 'Измените и сохраните личные настройки (раздел «Личные настройки»).', check: (b, s) => s.personalJSON !== b.personalJSON },
  { id: 'install', text: 'Измените и сохраните настройки инсталляции.', check: (b, s) => s.installJSON !== b.installJSON },
  { id: 'connection', text: 'Проверьте учебное подключение (раздел «Учебные сервисы → Подключение»).', check: (b, s) => s.connectionLog > b.connectionLog },
  { id: 'sync', text: 'Выполните учебную синхронизацию хотя бы одной карточки.', check: (b, s) => s.syncLog > b.syncLog },
  { id: 'backup', text: 'Создайте и скачайте резервную копию учебных данных.', check: (b, s) => s.backupLog > b.backupLog },
  { id: 'report_sign', text: 'Сформируйте отчёт по объектам учёта и подпишите его.', check: (b, s) => s.reportSigned > b.reportSigned }
];
