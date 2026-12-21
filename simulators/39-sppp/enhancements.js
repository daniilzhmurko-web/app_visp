// Синтетические карточки уже находятся в учебном архиве.
(function(){
 const samples=[['АРХ-ИКЛ-001','Учебная карточка лица','ИКЛ','Специальная'],['АРХ-ДНК-002','Учебная карточка осуждённого','2-ДНК','Лица Осужденных'],['АРХ-ИК2-003','Учебная карточка следа','ИК-2','Общая']];
 const d=new Date(); d.setDate(d.getDate()-30); const dt=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 samples.forEach(([card,description,type,zone],i)=>archivedRecords.push({code:'АРХ'+(1001+i),card,description,type,zone,case:'УЧ-'+(200+i),exam:dt,published:dt,crime:'Учебный пример',check:'Не выполнялась',center:'Учебный экспертный центр',expert:'Учебный эксперт',status:'Архив'}));
})();

// Навигация по промежуточным элементам пути, включая вложенные папки отчётов.
const crumbEl=document.querySelector('#crumb');
function crumbAction(label,parts,index){
 if(label==='Ксенон')return ()=>{current='';renderNav();renderDashboard()};
 const alias={'Информационные Карты':'Все','Информационные карты':'Все','Шаблоны':'Карточки','Шаблоны карточек':'Карточки','Поиск':'По установочным данным','Справочники':'Локусы','Настройки':'Личные настройки','Журналы':'Журнал действий','Отчёты':'Запросы','Статистика по использованию отчётов':'Статистика по отчётам'};
 if(parts.includes('Запросы') && folderPath.length){let folderIndex=folderPath.findIndex(x=>x.name===label);if(folderIndex>=0)return ()=>{folderPath=folderPath.slice(0,folderIndex+1);reportSelected=0;renderReportFolder()};}
 let target=alias[label]||label; if(Object.values(groups).some(list=>list.includes(target)))return ()=>openSection(target);
 if(label.startsWith('Локус ')&&typeof locusCurrent!=='undefined'&&locusCurrent)return ()=>renderLocusDetail('Общие');
 return null;
}
function makeCrumbs(){let text=crumbEl.textContent,parts=text.split('>').map(x=>x.trim()).filter(Boolean);if(!parts.length)return;crumbObserver.disconnect();crumbEl.replaceChildren();parts.forEach((part,i)=>{if(i)crumbEl.append(document.createTextNode('  >  '));let action=i<parts.length-1?crumbAction(part,parts,i):null;if(action){let a=document.createElement('a');a.href='#';a.className='crumb-link';a.textContent=part;a.onclick=e=>{e.preventDefault();action()};crumbEl.append(a)}else crumbEl.append(document.createTextNode(part))});crumbObserver.observe(crumbEl,{childList:true,subtree:true,characterData:true});}
const crumbObserver=new MutationObserver(makeCrumbs);crumbObserver.observe(crumbEl,{childList:true,subtree:true,characterData:true});makeCrumbs();

// Справочная вкладка вместо короткого диалога.
document.querySelector('[data-action="help"]').onclick=e=>{e.preventDefault();renderTrainingHelp('Обзор')};
function renderTrainingHelp(tab){
 current='Справка';renderNav();show('#welcome',false);show('#workspace',false);show('#extra');extraCrumb('Справка  >  '+tab);
 let tabs=['Обзор','Карточки','TXT и генотипы','Поиск и отчёты','Ограничения'];
 let sections={
 'Обзор':`<h3>Добро пожаловать в учебный тренажёр</h3><p>Используйте левое меню для перехода между карточками, поиском, шаблонами, справочниками и журналами. Нажмите на элемент пути над рабочей областью, чтобы вернуться на предыдущий уровень.</p><p><b>Важно:</b> тренажёр не подключён к ИСОД МВД России. Вводите только вымышленные данные.</p><div class="extra-actions">${btn('helpCards','Открыть черновики')} ${btn('helpGenotypes','Заполнение карт по TXT')} ${btn('helpReports','Статистика отчётов')}</div>`,
 'Карточки':`<h3>Работа с карточками</h3><ol><li>Откройте «Черновики ИК» и создайте карточку нужного типа.</li><li>Заполните учебные поля и профиль; сохраните изменения.</li><li>Подготовьте карточку и используйте учебное подтверждение.</li><li>В списке карточек можно переместить запись в архив и восстановить её.</li></ol><p>Подписание имитируется и юридической силы не имеет.</p>`,
 'TXT и генотипы':`<h3>Заполнение по учебному TXT</h3><ol><li>Перейдите в «Шаблоны → Заполнение карт по TXT» и выберите тип карты.</li><li>Скачайте учебный пример или выберите собственный синтетический TXT. Поддерживаются табуляция, UTF-8 и Windows-1251.</li><li>Для ИКЛ и 2-ДНК добавьте записи журнала, сопоставьте их с образцами и нажмите «Заполнить карты». ИК-2 создаётся по выбранному профилю.</li><li>Откройте созданный черновик и вкладку «Профиль ДНК».</li></ol><p>Строки с непустой отметкой об исполнении пропускаются. Данные TXT не отправляются на сервер.</p><div class="extra-actions">${btn('helpGenotypes','Открыть заполнение карт')}</div>`,
 'Поиск и отчёты':`<h3>Поиск и отчёты</h3><p>Поиск по установочным данным фильтрует учебные записи; поиск по родству демонстрирует сценарий без вычисления генетических совпадений. Раздел «Отчёты» позволяет формировать учебные выборки и просматривать статистику запусков.</p><p>Экспорт таблицы создаёт CSV-файл средствами браузера. Настройки места сохранения зависят от браузера.</p><div class="extra-actions">${btn('helpSearch','Поиск по установочным данным')} ${btn('helpReports','Статистика отчётов')}</div>`,
 'Ограничения':`<h3>Что не выполняется</h3><ul><li>Нет доступа к реальной системе, базам данных и сертификатам.</li><li>Генетическое сравнение, вероятности и родство не вычисляются.</li><li>VBA и Excel не запускаются; импорт Excel читает только известные поля учебных шаблонов 2026 года.</li><li>Задачи не запускаются автоматически; подключение и синхронизация — учебная имитация. Резервные копии содержат только учебные данные.</li><li>Учебные данные сбрасываются после обновления, если их предварительно не сохранить вручную через «Настройки → Сохранение учебных данных».</li></ul>`};
 $('#extra').innerHTML=`<div class="extra-tabs">${tabs.map(t=>`<button data-help-tab="${t}" class="${t===tab?'active':''}">${t}</button>`).join('')}</div><div class="extra-panel help-panel">${sections[tab]}</div>`;
 $$('[data-help-tab]').forEach(b=>b.onclick=()=>renderTrainingHelp(b.dataset.helpTab));let map={helpCards:'Черновики ИК',helpGenotypes:'Заполнение карт по TXT',helpReports:'Статистика по отчётам',helpSearch:'По установочным данным'};Object.entries(map).forEach(([id,section])=>{let el=document.getElementById(id);if(el)el.onclick=()=>openSection(section)});
}
