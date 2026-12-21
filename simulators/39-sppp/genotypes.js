// Учебный импорт таблицы генотипов; все данные остаются в памяти страницы.
groups['Шаблоны'].push('Заполнение карт по TXT');
const priorGenotypeOpen = openSection;
openSection = function(c) {
  if (c !== 'Заполнение карт по TXT') return priorGenotypeOpen(c);
  current=c; openNavGroups.add('Шаблоны'); renderNav(); show('#welcome',false); show('#workspace',false); show('#extra'); renderGenotypes();
};
const gt = {type:'ИКЛ', rows:[], profiles:new Map(), file:'', encoding:'', messages:[], logs:[], sequence:0};
function gtLog(message){gt.logs.unshift({time:new Date().toLocaleString('ru-RU'), message});}
function gtTable(headers, rows) {return `<div class="table-wrap"><table class="extra-table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;}
function parseTSV(text){
 let rows=[],row=[],cell='',quoted=false,closed=false;
 for(let i=0;i<text.length;i++){let c=text[i]; if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++}else if(c==='"'){quoted=false;closed=true}else cell+=c;continue}
  if(c==='"'&&cell===''){quoted=true;continue} if(closed&&c!=='\t'&&c!=='\n'&&c!=='\r')throw Error('Некорректные кавычки в TXT.');
  if(c==='\t'){row.push(cell);cell='';closed=false}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell='';closed=false}else cell+=c;
 }
 if(quoted)throw Error('Незакрытая кавычка в TXT.'); if(cell||row.length){row.push(cell);rows.push(row)} return rows.filter(r=>r.some(v=>v.trim()));
}
async function gtLoad(file){
 if(!file)return; gt.profiles=new Map();gt.file='';gt.messages=[];
 try {if(file.size>2*1024*1024)throw Error('Размер файла больше 2 МБ.');let bytes=await file.arrayBuffer(),text;
 try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);gt.encoding='UTF-8'}catch(_){text=new TextDecoder('windows-1251').decode(bytes);gt.encoding='Windows-1251'}
 let rows=parseTSV(text.replace(/^\uFEFF/,'')); if(!rows.length)throw Error('Файл пуст.');
 let h=rows.shift().map(x=>x.trim().toUpperCase());let required=['SAMPLE NAME','MARKER','ALLELE 1','ALLELE 2'];if(gt.type!=='ИК-2')required.push('PANEL');
 let duplicates=h.filter((x,i)=>x&&h.indexOf(x)!==i);if(duplicates.length)throw Error('Повторяющиеся заголовки: '+[...new Set(duplicates)].join(', '));let missing=required.filter(x=>!h.includes(x));if(missing.length)throw Error('Не найдены обязательные заголовки: '+missing.join(', ')+'; проверьте разделитель (табуляция).');
 let get=(row,key)=>h.indexOf(key)<0?'':(row[h.indexOf(key)]||'').trim(), profiles=new Map(), bad=0;
 for(let row of rows){let sample=get(row,'SAMPLE NAME'),locus=get(row,'MARKER');if(!sample||!locus){bad++;continue}let item={locus,alleles:Array.from({length:6},(_,i)=>get(row,'ALLELE '+(i+1))),panel:get(row,'PANEL')};if(!profiles.has(sample))profiles.set(sample,[]);profiles.get(sample).push(item)}
 if(!profiles.size)throw Error('Нет строк с заполненными Sample Name и Marker.');gt.profiles=profiles;gt.file=file.name;gt.messages=[`Заголовки проверены. Кодировка: ${gt.encoding}. Профилей: ${profiles.size}, строк: ${rows.length-bad}.`,...(bad?[`Пропущено строк без имени образца или маркера: ${bad}.`]:[])];gtLog('Загружен TXT: '+file.name+'; профилей: '+profiles.size);
 }catch(e){gt.messages=['Ошибка: '+e.message];gtLog('Ошибка проверки TXT: '+e.message)}renderGenotypes();
}
function gtAdd(){let id=++gt.sequence;gt.rows.push({id,type:gt.type,number:'УЧ-'+String(id).padStart(3,'0'),name:'Учебный образец '+id,barcode:'',sample:'',note:'',card:null});renderGenotypes()}
function gtCreate(r,sample){let profile=gt.profiles.get(sample);if(!profile)return 'Профиль не выбран';if(r.note.trim())return 'Пропущено: отметка об исполнении не пуста';if(r.card)return 'Пропущено: карта уже создана';
 let card={code:'УЧ'+Date.now()+r.id,card:r.number,description:r.name||sample,zone:r.type==='2-ДНК'?'Лица Осужденных':'Специальная',case:'',exam:'',type:r.type,status:'Черновик',panelName:[...new Set(profile.map(p=>p.panel).filter(Boolean))].join(', '),dnaProfile:profile.map(p=>({locus:p.locus,alleles:[...p.alleles]})),trainingSample:sample};
 drafts.unshift(card);r.card=card;r.note=new Date().toLocaleDateString('ru-RU');gtLog('Создан черновик '+r.type+' № '+r.number+'; образец '+sample+'; маркеров: '+profile.length);return 'Создана карта '+r.number;
}
function renderGenotypes(){
 extraCrumb('Шаблоны  >  Заполнение карт по TXT');let x=$('#extra'),list=gt.rows.filter(r=>r.type===gt.type),profiles=[...gt.profiles.keys()];
 x.innerHTML=`<div class="extra-tabs">${['ИКЛ','2-ДНК','ИК-2'].map(t=>`<button data-gt-type="${t}" class="${t===gt.type?'active':''}">${t}</button>`).join('')}</div><div class="form-hint">Учебный режим: только синтетические данные. Нет подключения к ИСОД, генетический анализ и реальная подпись не выполняются. Для сохранения используйте «Настройки → Сохранение учебных данных».</div>
 <div class="section-title">1. ${gt.type==='ИК-2'?'Выбор профиля':'Учебный журнал'}</div>${gt.type==='ИК-2'?'<p>Выберите TXT и профиль, затем создайте учебный черновик ИК-2.</p>':`<div class="extra-actions">${btn('gtAdd','Добавить запись')} ${btn('gtDemo','Добавить учебные записи')}</div>`+gtTable(['№ карты','Описание','Штрихкод (учебный)','Образец из TXT','Отметка об исполнении','Карта',''],list.map(r=>`<tr><td><input data-gt="number" data-id="${r.id}" value="${escapeHtml(r.number)}"></td><td><input data-gt="name" data-id="${r.id}" value="${escapeHtml(r.name)}"></td><td><input data-gt="barcode" data-id="${r.id}" value="${escapeHtml(r.barcode)}"></td><td><select data-gt="sample" data-id="${r.id}"><option value="">Не выбран</option>${profiles.map(p=>`<option value="${escapeHtml(p)}" ${r.sample===p?'selected':''}>${escapeHtml(p)}</option>`).join('')}</select></td><td><input data-gt="note" data-id="${r.id}" value="${escapeHtml(r.note)}"></td><td>${r.card?`<button class="legacy" data-gt-open="${r.id}">Открыть</button>`:'—'}</td><td><button class="legacy" data-gt-remove="${r.id}">Удалить</button></td></tr>`))}
 <div class="section-title">2. Выбор и проверка таблицы генотипов</div><div class="extra-panel"><div class="extra-row"><span>TXT-файл</span><span><input type="file" id="gtFile" accept=".txt,text/plain"> <a href="Genotypes_Table_synthetic.txt" download target="_blank" rel="noopener">Скачать учебный пример</a></span></div><div class="extra-row"><span>Загружен</span><span>${escapeHtml(gt.file||'Не выбран')}</span></div></div><div class="form-hint">Табуляция; UTF-8 или Windows-1251. Обязательные столбцы: Sample Name, Marker, Allele 1, Allele 2${gt.type==='ИК-2'?'':', Panel'}. Файл обрабатывается локально.</div><div class="gt-message">${gt.messages.map(m=>`<div>${escapeHtml(m)}</div>`).join('')}</div>
 <div class="section-title">3. Сопоставление и заполнение карты</div>${gt.type==='ИК-2'?`<div class="extra-panel"><div class="extra-row"><span>Профиль</span><select id="gtProfile"><option value="">Выберите профиль</option>${profiles.map(p=>`<option value="${escapeHtml(p)}">${escapeHtml(p)} (${gt.profiles.get(p).length} маркеров)</option>`).join('')}</select></div><div class="extra-row"><span>Номер карты</span><input id="gtIK2Number" value="УЧ-ИК2-${String(gt.sequence+1).padStart(3,'0')}"></div></div><div class="extra-actions">${btn('gtCreateIK2','Создать черновик ИК-2')}</div>`:`<div class="extra-actions">${btn('gtMatch','Сопоставить по номеру карты или штрихкоду')} ${btn('gtCreateAll','Заполнить карты')}</div><div class="form-hint">Выберите образец вручную или сопоставьте по точному совпадению. Записи с непустой отметкой пропускаются; существующие карты не перезаписываются.</div>`}
 <div class="section-title">4. Журнал результатов</div>${gtTable(['Время','Результат'],gt.logs.map(l=>`<tr><td>${escapeHtml(l.time)}</td><td>${escapeHtml(l.message)}</td></tr>`))}<div class="extra-actions">${btn('gtDrafts','Перейти к черновикам')} ${btn('gtClearLog','Очистить журнал результатов')}</div>`;
 $$('[data-gt-type]').forEach(b=>b.onclick=()=>{gt.type=b.dataset.gtType;gt.profiles=new Map();gt.file='';gt.messages=[];renderGenotypes()});
 $('#gtFile').onchange=e=>gtLoad(e.target.files[0]);$('#gtDrafts').onclick=()=>openSection('Черновики ИК');$('#gtClearLog').onclick=()=>{gt.logs=[];renderGenotypes()};
 if(gt.type==='ИК-2'){$('#gtCreateIK2').onclick=()=>{let sample=$('#gtProfile').value,number=$('#gtIK2Number').value.trim();if(!sample||!number)return alert('Выберите профиль и укажите номер карты.');let r={id:++gt.sequence,type:'ИК-2',number,name:'Учебный профиль '+sample,note:'',card:null};let result=gtCreate(r,sample);gt.rows.push(r);alert(result);renderGenotypes()};return}
 $('#gtAdd').onclick=gtAdd;$('#gtDemo').onclick=()=>{for(let sample of ['SYNTH-001','SYNTH-002']){let id=++gt.sequence;gt.rows.push({id,type:gt.type,number:sample,name:'Учебный образец '+sample,barcode:sample,sample:gt.profiles.has(sample)?sample:'',note:'',card:null})}renderGenotypes()};
 $$('[data-gt]').forEach(el=>el.onchange=()=>{let r=gt.rows.find(r=>r.id===+el.dataset.id);r[el.dataset.gt]=el.value});
 $$('[data-gt-remove]').forEach(el=>el.onclick=()=>{let r=gt.rows.find(r=>r.id===+el.dataset.gtRemove);if(confirm('Удалить запись журнала? Созданный черновик не будет удалён.')){gt.rows.splice(gt.rows.indexOf(r),1);renderGenotypes()}});
 $$('[data-gt-open]').forEach(el=>el.onclick=()=>{activeCard=gt.rows.find(r=>r.id===+el.dataset.gtOpen).card;activeTab='Общие';renderCard()});
 $('#gtMatch').onclick=()=>{if(!profiles.length)return alert('Сначала загрузите TXT.');let n=0;list.forEach(r=>{let found=profiles.find(p=>p.toLowerCase()===(r.barcode||r.number).trim().toLowerCase());if(found){r.sample=found;n++}});gtLog('Автосопоставлено записей: '+n);renderGenotypes()};
 $('#gtCreateAll').onclick=()=>{if(!profiles.length)return alert('Сначала загрузите TXT.');if(!list.length)return alert('Добавьте записи журнала.');let created=0;for(let r of list){let result;if(!r.number.trim())result='Пропущено: не указан номер карты';else result=gtCreate(r,r.sample);if(result.startsWith('Создана'))created++;else gtLog(r.number+': '+result)}gt.messages=[`Создано карт: ${created}. Подробности — в журнале результатов.`];renderGenotypes()};
}

// Начальные демонстрационные данные: никогда не претендуют на реальную историю действий.
(function seedTrainingHistory(){
 const names=['Генератор отчётов','Отчёт по объектам учёта','Карточки за период','ИКЛ за период','ИК-2 за период','Карточки ИК-2 за период'];
 const counts=[14,11,9,8,7,6]; let base=new Date();base.setHours(15,30,0,0);let k=0;
 names.forEach((name,i)=>{for(let j=0;j<counts[i];j++) {let d=new Date(base.getTime()-(k++*9+30)*3600000);let iso=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');reportRuns.push({name,date:iso,center:'Учебный экспертный центр № '+(j%4+1)});}});
 const events=['Добавлена учебная карточка ИКЛ','Добавлена учебная карточка ИК-2','Добавлена учебная карточка 2-ДНК','Изменён учебный черновик','Подготовлена учебная карточка','Просмотрена учебная карточка','Выполнен учебный поиск по установочным данным','Изменены параметры учебного отчёта','Обновлён учебный справочник локусов','Создана учебная запись журнала','Просмотрен учебный профиль ДНК','Выполнен учебный отчёт'];
 for(let i=0;i<108;i++){let d=new Date(base.getTime()-i*5*3600000),iso=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');actionsLog.push({event:events[i%events.length]+(i%events.length===11?': '+names[i%names.length]:' № УЧ-'+String(1001+i)),center:'Учебный экспертный центр № '+(i%4+1),person:'Учебный пользователь № '+(i%6+1),login:'training'+(i%6+1),date:d.toLocaleString('ru-RU'),isoDate:iso,cardCode:''});}
 const now=new Date();const future=(days,hour)=>{let d=new Date(now);d.setDate(d.getDate()+days);d.setHours(hour,0,0,0);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')+'T'+String(hour).padStart(2,'0')+':00'};
 trainingTasks.push({id:1,event:'Формирование отчёта',next:future(1,8),interval:86400,params:'Учебный ежедневный отчёт',enabled:true},{id:2,event:'Пакетный поиск',next:future(2,10),interval:604800,params:'Учебный поиск; автоматического запуска нет',enabled:true},{id:3,event:'Обновлена карточка',next:future(3,9),interval:604800,params:'Учебная проверка карточек',enabled:false});
})();
// Доступные реквизиты справочника не следует выдавать за устройство реальной системы.
const priorAlleleDetails=renderLocusDetail;
renderLocusDetail=function(tab){priorAlleleDetails(tab);if(tab==='Аллели')$('#locusBody').insertAdjacentHTML('beforeend','<div class="form-hint">В этом учебном справочнике у аллеля хранится только обозначение в рамках выбранного локуса. Дополнительные свойства и частоты не моделируются.</div>');};
