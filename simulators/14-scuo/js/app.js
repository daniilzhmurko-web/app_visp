/* ================= АИПС «Оружие-МВД» — учебный симулятор =================
   Чистый JS, без сборки. Экраны: вход, главная, ввод данных (список физлиц,
   поиск, карточка, адрес, РОВД-список/форма, Проверки-список/форма, печать).
========================================================================== */
(function(){
'use strict';
const $ = (s,r)=> (r||document).querySelector(s);
const $$ = (s,r)=> Array.from((r||document).querySelectorAll(s));
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const I = window.Icons, D = window.Data;

/* ---------------- Состояние ---------------- */
const S = {
  loggedIn:false, user:'',
  tab:'home', section:'persons',
  screen:'list',            // list|person|address|rovd|rovd-edit|checks|check-edit|fldocs|weapons|weapon-state
  selectedId:null, selectedRovdIdx:0, selectedCheckIdx:0, selectedFlDocIdx:0, selectedWeaponIdx:0,
  persons: D.persons,
  results:[], searched:false,
  viewFilter:'Представление', archiveMode:false,
  personTab:'docs', autoSearchDone:false, creating:false, lastPa:null, personCerts:false,
  // Заявления (вкладка Приложения)
  applications: D.applications, appsScreen:'list', selectedAppIdx:0, selectedLicIdx:0,
  appTab:'docs', licTab:'sale', appsContext:'global',
  // Юридические лица
  legals: D.legals, legalScreen:'list', legalResults:[], legalSearched:false,
  selectedLegalId:null, legalTab:'regdocs', legalArchiveMode:false,
  legalAutoSearchDone:false, legalCreating:false, lastLegalPa:null,
  selectedLAddrIdx:0, selectedLRovdIdx:0, selectedLCheckIdx:0,
  selectedLEmpIdx:0, selectedLObjIdx:0, selectedLTripIdx:0, selectedLSpecIdx:0, selectedLDocIdx:0,
  selectedLWeaponIdx:0, empFilter:'Работающие', objFilter:'Учет',
  // Иностранцы
  foreigners: D.foreigners, foreignScreen:'list', foreignResults:[], selectedForeignerId:null,
  foreignArchiveMode:false, foreignAutoSearchDone:false, foreignCreating:false, lastForeignPa:'fdocs',
  selectedFWeaponIdx:0, fdocsFilter:'all',
  // Частные охранники
  guards: D.guards, guardScreen:'list', guardResults:[], selectedGuardId:null,
  guardArchiveMode:false, guardAutoSearchDone:false, guardCreating:false, lastGuardPa:'gdocs',
  guardTab:'docs', selectedTrainingIdx:0, selectedExamIdx:0, selectedCertIdx:0, nouFilter:'', nouPanelOpen:false, respOpen:-1,
  // Бланки
  formsScreen:'menu', selectedBlankIdx:0, blankFilters:{type:'',series:'',number:'',status:'',unit:''},
  selectedRegIdx:0, selectedTransIdx:0, selectedOpIdx:0, regCreating:false, transCreating:false,
  blanks: D.blanks, blankRegister: D.blankRegister, blankTransfer: D.blankTransfer,
  selectedWriteoffIdx:0, blankWriteoff: D.blankWriteoff,
  selectedAcceptIdx:0, blankAccept:[], selectedDeregIdx:0, blankDeregister:[], selectedDestroyIdx:0, blankDestroy:[],
  // Модуль наградного оружия
  awardMode:false, awardTab:'input', awardScreen:'list', awardSearchTab:'agency',
  awardPersons: D.awardPersons, selectedAwardIdx:6, awardCreating:false,
  awardAgency:'ФСБ РОССИИ', awardSearched:false, selectedAwardSearchIdx:0, awardAwardDate:'',
  // Инкремент 15: отчеты/обмен АРМ
  awardReportTab:'period', awardReportSearched:false, awardReportFrom:'08.09.2014', awardReportTo:'08.09.2014',
  awardImported:false, selectedAwardReportIdx:0,
  // Реестр охр. объектов
  objects: D.securityObjects, objectsOwnership:'Все', objFilters:{legal:'',obj:'',region:'',addr:''}, objectsSearched:true, selectedObjIdx:0,
  // Реестр лицензий
  licenseRegistry: D.licenseRegistry, licenseStatus:'Все', licenseTypeFilter:'Все', licenseNo:'', licenseFrom:'03.09.2013', licenseTo:'08.09.2014',
  licensesSearched:false, selectedLicRegIdx:0,
  // Приложения: меню + АРМ Руководителя
  appsMenuScreen:'menu', managerFrom:'01.01.2014', managerTo:'30.06.2014', managerReport:'',
  // Инкремент 16
  epguTab:'apps', epguHideDone:false, epguFilterApplied:false, epguSearch:'', epguStatsTab:'total',
  epguFrom:'01.01.2001', epguTo:'09.07.2014', epguStatDone:false,
  epguReqIdx:0, epguCardTab:'summary', epguEmpDlg:null, epguEmpDept:0, epguEmp:'',
  commonFilterApplied:false, commonHideDone:true, commonSearch:'', commonKind:'Все', commonDue:'Все',
  commonOnlyMine:false, commonReqIdx:0,
  gosresLogged:false, gosresUser:'dvv114_oper_mgr', gosresPass:'****************',
  // Инкремент 17: вкладка Поиск
  searchSection:'expired-fl', expiredDate:'04.09.2013', searchFound:false,
  weaponOwnerFound:false, weaponOwnerNo:'0993', weaponOwnerSeries:'', weaponOwnerMatch:'any', weaponOwnerCount:0,
  licOwnerFound:false, licOwnerNo:'0000777', licOwnerSeries:'', licOwnerMatch:'all',
  permOwnerFound:false, permOwnerNo:'0505101', permOwnerSeries:'', permOwnerMatch:'all',
  anyAttr:'Фамилия', anyValue:'', anyFound:false,
  awardOwnerFound:false, awardOwnerNo:'4523', awardOwnerSeries:'', awardOwnerMatch:'all',
  wrRegions:['БАЛАШИХИНСКИЙ','Воскресенский'], wrKinds:['ГАЗОВОЕ','ОГНЕСТРЕЛЬНОЕ ОРУЖИЕ ОГРАНИЧЕННОГО ПОРАЖЕНИЯ'],
  sqFilters:{}, wrAddr:'reg', wrFound:true,
  /* по умолчанию — исходные районы/виды (инкремент 18), полный набор доступен из словарей */
  wrRows:D.weaponRegionResult.filter(r=>['БАЛАШИХИНСКИЙ','Воскресенский'].some(v=>v.toUpperCase()===String(r.region).toUpperCase())
    && ['ГАЗОВОЕ','ОГНЕСТРЕЛЬНОЕ ОРУЖИЕ ОГРАНИЧЕННОГО ПОРАЖЕНИЯ'].indexOf(r.kind)>=0), wrDlg:null,
  // ГИР: поиск документов
  girSeries:'', girNo:'', girFound:true,
  // Инкремент 19
  anyEntered:false, anyChecked:['fio','wno'], anyValues:{fio:'ПШЕНИЧНИКОВ', wno:'1'}, anyCollapsed:['checks','addrs'],
  anyResOpen:{0:true}, anyTreeMore:false,
  reportSection:'r1', reportMode:'interval', reportFrom:'01.01.2014', reportTo:'01.07.2014', reportDate:'01.07.2014',
  subjTab:'ul', subjBuilt:false, subjEntered:false, subjFrom:'14.07.2014',
  // Инкремент 20
  monitorTab:'form', monitorYear:'2014', reportBuilt:false, reportIdx:0, monitorPrepared:false, monitorQuarter:'01 января - 31 марта (1 квартал)',
  monitorService:'(ЛГА) Лицензия на приобретение одной единицы огнестрельного гладкоствольного длинноствольного оружия',
  monitorBuilt:false, monitorDlg:false,
  archiveSection:'weapons', archiveDocsActive:false, archiveSearchOpen:false,
  archiveWPage:1, archiveDPage:1, archiveWSort:'', archiveWSortDir:1,
  /* инкремент 31: постраничный вывод по 1008 записей в каждом разделе */
  page:{persons:1,legal:1,foreign:1,guards:1,forms:1,award:1,objects:1,licenses:1,common:1,users:1}, perPage:50,
  usersFilters:{q:'',role:'Все',admin:'Все',blocked:'Все'},
  flSnap:{lastName:'',firstName:'',middleName:'',birthDate:'',inn:''},
  lgSnap:{name:'',inn:'',type:''}, fgSnap:{lastName:'',firstName:'',citizenship:''},
  gdSnap:{lastName:'',firstName:'',birthDate:''}, blSnap:{type:'',series:'',number:'',unit:''},
  awSnap:{code:'',lastName:'',firstName:''}, obSnap:{legal:'',obj:'',addr:''}, lcSnap:{no:'',owner:'',type:''},
  archiveWFilters:{kind:'',system:'',series:'',no:'',year:'',model:'',note:''},
  archiveDFilters:{doc:'',series:'',no:'',date:'',status:''},
  queueSection:'record', queueDate:'15.07.2014', queueAppointments:{'11:00':Object.assign({},D.queueCardSeed)},
  queueCard:null, queueSelSlot:null,
  qYear:'2014', qMonth:'Июль', qFrom:'10:00', qTo:'16:00', qBreakFrom:'12:00', qBreakTo:'12:30', qHolDate:'01.07.2014',
  qDays:['Понедельник','Вторник','Среда','Четверг','Пятница'], qSlots:[],
  qHolyears:{}, qScheduleBuilt:false,
  qStatFrom:'09.07.2014', qStatTo:'09.08.2014', qStatCount:1,
  // Инкремент 21: СЦУО
  auditTab:'actions', auditSelAction:'787', auditMulti:['782'], auditSelSession:'781',
  auditActions:{data:D.auditActions.map(a=>a.slice()), sort:{col:'', dir:'desc'}},
  auditCols:D.auditColumns.map(c=>c.id), auditSesCols:D.auditSessionColumns.map(c=>c.id),
  auditSort:{col:'session', dir:'desc'}, auditViewOpen:false, auditSubMenu:'', auditPFE:true,
  auditDetached:false, auditOrderDlg:false, auditOrder:0,
  // Инкремент 22: управление пользователями
  usersScreen:'list', userIdx:0, userCard:null, userDraft:null, userEditing:false,
  // Инкремент 23: АРМ СЦУО
  armOpen:false, armLogged:false, armUser:'', armPass:'', armTab:'home', armRefTab:'codes',
  armRows:D.weaponCodes.map(r=>Object.assign({},r)),
  armCond:[{attr:2, op:0, val:''}], armCombo:'И', armAcl:'R',
  armStatIdx:0, armStatDate:'2012-09-24', armDlg:'', armCardOpen:false,
  armCardTab:'codes', armCardIdx:0, armCardLink:'state',
  armSnap:'', armRefCond:[{key:'no', op:0, val:''}], armRefQ:[{key:'no', op:0, val:''}], armRefSnap:null,
  // Инкремент 24: АРМ Ведение глобальных классификаторов (НСИ)
  nsiOpen:false, nsiLogged:false, nsiAutomOpen:false, nsiAutomCardOpen:false,
  nsiAutomSel:'', nsiAutomFilter:'', nsiAutomCardData:null, nsiAutomCardTab:'addr',
  admScreen:'', admHeadsOpen:false, admHeadsFilter:'', admHeadSel:'', admHeadCard:null,
  dupsTab:'crit', dupsCritSel:'', dupsCritCard:null, dupsOwnerCrit:'1006', dupsWpnCrit:'1019',
  foivService:'<не указано>', foivFrom:'28.01.2014 16:35', foivTo:'31.01.2014 16:36',
  foivSel:-1, foivRows:null, foivContentDlg:false, foivContentText:'',
  foivObrService:'<не определено>', foivObrFrom:'', foivObrTo:'', foivObrSel:-1,
  foivObrRows:null, foivObrContentDlg:false, foivObrContentText:null,
  blnk1cOpen:false, blnk1cFilter:'', blnk1cDlg:false, blnk1cFileOpen:false, csmDone:false,
  nsiUser:'lrr', nsiPass:'', nsiTab:'home',
  nsiSection:{spr:'licStatus', own:'ulTypes', wpn:'wpnKinds', uch:'lines'}
};
window.__SIM_S=S; /* хук для тренажёра: чтение состояния */

let nextId = 100;
let newPersonCache=null;
let newLegalCache=null;
let newForeignerCache=null;
let newGuardCache=null;

/* ---------------- Компоненты (HTML) ---------------- */
function sel(name, options, value, cls, attr){
  const opts = options.map(o=>`<div class="sel-opt${o===value?' hl':''}" data-val="${esc(o)}" title="${esc(o)}">${esc(o)||'&nbsp;'}</div>`).join('');
  return `<div class="sel ${cls||''}" data-field="${name}" data-value="${esc(value)}" ${attr||''}>
    <div class="sel-val">${esc(value)||'&nbsp;'}</div><div class="sel-arrow">▼</div>
    <div class="sel-list">${opts}</div></div>`;
}
function dateField(name, value, attr){
  return `<div class="datewrap" ${attr||''}><input class="inp" data-field="${name}" value="${esc(value)}" placeholder="дд.мм.гггг">
    <button class="datebtn" type="button" tabindex="-1">${I.cal}</button></div>`;
}
function lookupField(name, value, dictKey){
  return `<div class="lookup"><input class="inp" data-field="${name}" value="${esc(value)}">
    <button class="lookup-btn" type="button" data-dict="${dictKey}" tabindex="-1">${I.search}</button></div>`;
}
function frow(label, control, req, lblCls){
  return `<div class="frow"><div class="lbl ${lblCls||''}">${req?'<span class="req">*</span>':''}${label}</div>${control}</div>`;
}
function chk(name, label, checked, attr){
  return `<label class="chk"><input type="checkbox" data-field="${name}" ${checked?'checked':''} ${attr||''}>${label}</label>`;
}
function viewSel(){
  return `<div class="sel view-sel" data-field="viewFilter" data-value="${esc(S.viewFilter)}">
    <div class="sel-val">${esc(S.viewFilter)}</div><div class="sel-arrow">▼</div>
    <div class="sel-list">${D.views.map(v=>`<div class="sel-opt" data-val="${esc(v)}">${esc(v)}</div>`).join('')}</div></div>`;
}

/* ---------------- Всплывающие: toast / confirm ---------------- */
function toast(msg, icon){
  const t=document.createElement('div'); t.className='toast';
  t.innerHTML=(I[icon||'info']||'')+`<span>${esc(msg)}</span>`;
  document.body.appendChild(t);
  setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity .3s';setTimeout(()=>t.remove(),320);},2600);
}
function confirmDlg(msg, onYes, opts){
  const o=opts||{};
  const root=$('#modalRoot');
  root.innerHTML=`<div class="overlay" data-action="confirm-cancel"><div class="dlg confirm-dlg">
    <div class="dlg-head"><div class="dlg-title">Подтверждение</div><div class="dlg-x" data-action="confirm-cancel">✕</div></div>
    <div class="dlg-body"><div class="confirm-msg">${esc(msg)}</div></div>
    <div class="dlg-foot"><button class="btn btn-primary" id="cfYes">Да</button><button class="btn" data-action="confirm-cancel">${esc(o.noLabel||'Нет')}</button></div>
  </div></div>`;
  $('#cfYes').onclick=()=>{clearTempActive();root.innerHTML='';onYes();};
}
function infoDlg(msg,title){
  const root=$('#modalRoot');
  root.innerHTML=`<div class="overlay" data-action="confirm-cancel"><div class="dlg confirm-dlg info-dlg">
    <div class="dlg-head"><div class="dlg-title">${esc(title||'Информация')}</div><div class="dlg-x" data-action="confirm-cancel">✕</div></div>
    <div class="dlg-body"><div class="confirm-msg info-msg"><span class="info-ic">${I.info}</span><span>${esc(msg)}</span></div></div>
  </div></div>`;
}
function clearTempActive(){ $$('.pbtn.temp-active').forEach(b=>b.classList.remove('active','temp-active')); }
function closeConfirm(){ clearTempActive(); $('#modalRoot').innerHTML=''; }

/* ---------------- Календарь ---------------- */
let calState=null;
const MONTHS=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const DOW=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
function parseDate(s){ const m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec((s||'').trim()); if(!m)return null;
  return new Date(+m[3],+m[2]-1,+m[1]); }
function fmtDate(d){ return String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+d.getFullYear(); }
function openCal(btn){
  const input=btn.parentElement.querySelector('input');
  const d=parseDate(input.value)||new Date();
  calState={input, y:d.getFullYear(), m:d.getMonth()};
  renderCal(btn);
}
function renderCal(btn){
  closeMenu();
  const r=btn.getBoundingClientRect();
  const {y,m}=calState;
  const first=new Date(y,m,1); let start=(first.getDay()+6)%7;
  const days=new Date(y,m+1,0).getDate();
  const prevDays=new Date(y,m,0).getDate();
  const today=new Date();
  let cells='';
  for(let i=0;i<42;i++){
    let dayNum, cls='cal-day', dt;
    if(i<start){dayNum=prevDays-start+1+i;cls+=' other';dt=new Date(y,m-1,dayNum);}
    else if(i>=start+days){dayNum=i-start-days+1;cls+=' other';dt=new Date(y,m+1,dayNum);}
    else{dayNum=i-start+1;dt=new Date(y,m,dayNum);}
    if(dt.toDateString()===today.toDateString())cls+=' today';
    cells+=`<div class="${cls}" data-action="cal-day" data-date="${fmtDate(dt)}">${dayNum}</div>`;
  }
  const html=`<div class="cal" style="position:fixed;left:${Math.min(r.left,window.innerWidth-220)}px;top:${r.bottom+2}px">
    <div class="cal-head"><button data-action="cal-prev">‹</button><div class="cal-title">${MONTHS[m]} ${y}</div><button data-action="cal-next">›</button></div>
    <div class="cal-grid">${DOW.map(d=>`<div class="cal-dow">${d}</div>`).join('')}${cells}</div>
    <div class="cal-foot"><button data-action="cal-today">Сегодня</button><button data-action="cal-clear">Очистить</button></div>
  </div>`;
  $('#popRoot').innerHTML=html;
}
function closeCal(){ if(calState){calState=null;$('#popRoot').innerHTML='';} }
function renderCalByState(){
  const old=$('.cal'); const left=old?old.style.left:'100px', top=old?old.style.top:'100px';
  renderCal({getBoundingClientRect:()=>({left:parseFloat(left),bottom:parseFloat(top)-2})});
}

/* ---------------- Меню выбора значения (лупа) ---------------- */
function openLookup(btn){
  const input=btn.parentElement.querySelector('input');
  const key=btn.dataset.dict;
  const regionInput=$('[data-field="region"]');
  const region=regionInput? (regionInput.value||regionInput.dataset.value):'';
  const dict=D.addrDict[region]||D.addrDictDefault;
  const list=dict[key]||[];
  const r=btn.getBoundingClientRect();
  $('#popRoot').innerHTML=`<div class="menu" style="position:fixed;left:${Math.max(4,r.left-180)}px;top:${r.bottom+2}px;min-width:200px">
    ${list.map(v=>`<div class="menu-item" data-action="lookup-pick" data-val="${esc(v)}">${esc(v)}</div>`).join('')||'<div class="menu-item">Нет значений</div>'}
  </div>`;
  $('#popRoot')._lookupInput=input;
}
function closeMenu(){ const pr=$('#popRoot'); if(pr._lookupInput){pr._lookupInput=null;pr.innerHTML='';} }

/* ---------------- Селекты ---------------- */
function closeAllSelects(except){ $$('.sel.open').forEach(s=>{if(s!==except)s.classList.remove('open');}); }
function toggleSelect(s){ if(s.classList.contains('disabled'))return;
  const willOpen=!s.classList.contains('open'); closeAllSelects(); closeCal(); closeMenu();
  if(willOpen)s.classList.add('open'); }
function chooseOption(opt){
  const s=opt.closest('.sel'); const v=opt.dataset.val;
  s.dataset.value=v; s.querySelector('.sel-val').textContent=v||'\u00a0';
  $$('.sel-opt',s).forEach(o=>o.classList.toggle('hl',o===opt));
  s.classList.remove('open');
  s.dispatchEvent(new CustomEvent('selchange',{bubbles:true,detail:{value:v}}));
}

/* ================= Актуальные даты (демо-данные симулятора) =================
   Все даты в симуляторе привязаны к текущей дате: период «последние 12 месяцев»
   и «сегодня». Так интерфейс и данные всегда выглядят актуальными. */
var TODAY = new Date();
function pad2(n){ return String(n).padStart(2,'0'); }
function fmtDate(d){ return pad2(d.getDate())+'.'+pad2(d.getMonth()+1)+'.'+d.getFullYear(); }
function todayStr(){ return fmtDate(TODAY); }
function isoToday(){ return TODAY.getFullYear()+'-'+pad2(TODAY.getMonth()+1)+'-'+pad2(TODAY.getDate()); }
function dayShift(days){ const d=new Date(TODAY); d.setDate(d.getDate()+days); return d; }
/* дата по «дням назад» от сегодняшнего дня */
function daysAgo(n){ return fmtDate(dayShift(-n)); }
/* дата по «месяцам назад» (день сохраняется) */
function monthsAgo(m){ const d=new Date(TODAY); d.setMonth(d.getMonth()-m); return fmtDate(d); }
/* актуализация строки: «ДД.ММ.ГГГГ» → актуальная дата.
   Сдвигаем ВЕСЬ срок на столько, сколько прошло от «демо-сегодня» (05.09.2014)
   до сегодняшнего дня — так сохраняется взаимное расположение дат:
   сроки действия остаются в силе, старые документы — старыми, контрольные
   даты — в будущем. Исторические даты (вне окна 2010…2016) не трогаем. */
var _demoNow = new Date(2014, 8, 5);            // 05.09.2014 — «день» демо-данных
var DS = { y: TODAY.getFullYear()-_demoNow.getFullYear(),
           m: TODAY.getMonth()-_demoNow.getMonth(),
           d: TODAY.getDate()-_demoNow.getDate() };
function shiftDate(str){
  const m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(str);
  if(!m) return str;
  const dd=+m[1], mm=+m[2], yy=+m[3];
  if(yy<2010 || yy>2016) return str;            // далеко за пределами окна — не трогаем
  const dt=new Date(yy, mm-1, dd);
  if(isNaN(dt.getTime())) return str;
  dt.setFullYear(dt.getFullYear()+DS.y);
  dt.setMonth(dt.getMonth()+DS.m, dt.getDate()+DS.d);
  return fmtDate(dt);
}
function actDate(str){
  return str.replace(/(\d{2})\.(\d{2})\.(20\d{2})/g, m=>shiftDate(m));
}
/* актуализация произвольного объекта/массива/строки (in-place) */
function actDatesDeep(v, seen){
  seen=seen||new Set();
  if(typeof v==='string') return actDate(v);
  if(!v || typeof v!=='object' || seen.has(v)) return v;
  if(v.__actDone) return v;                       // объект уже сдвигали — не дважды
  try{ Object.defineProperty(v,'__actDone',{value:true,enumerable:false,configurable:true}); }catch(_){}
  seen.add(v);
  if(Array.isArray(v)){ for(let i=0;i<v.length;i++) v[i]=actDatesDeep(v[i], seen); return v; }
  Object.keys(v).forEach(k=>{
    const val=v[k];
    if(typeof val==='string') v[k]=actDate(val);
    else if(val && typeof val==='object') actDatesDeep(val, seen);
  });
  return v;
}
/* ISO-дата (2012-09-24) в актуальную ISO */
function actIsoDate(str){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if(!m) return str;
  const dt=new Date(+m[1], +m[2]-1, +m[3]);
  if(isNaN(dt.getTime())) return str;
  dt.setFullYear(dt.getFullYear()+DS.y);
  dt.setMonth(dt.getMonth()+DS.m, dt.getDate()+DS.d);
  return dt.getFullYear()+'-'+pad2(dt.getMonth()+1)+'-'+pad2(dt.getDate());
}
/* Настройки, выбранные в селектах, применяются до перерисовки экрана:
   так список/расписание/отчёт формируются по только что выбранному значению. */
function syncSelSettings(){
  const map={
    qYear:'#content [data-field="qYear"]', qMonth:'#content [data-field="qMonth"]',
    qFrom:'#content [data-field="qFrom"]', qTo:'#content [data-field="qTo"]',
    qBreakFrom:'#content [data-field="qBreakFrom"]', qBreakTo:'#content [data-field="qBreakTo"]',
    monitorYear:'#content [data-field="monYear"]', monitorQuarter:'#content [data-field="monQuarter"]'
  };
  Object.keys(map).forEach(k=>{
    const el=document.querySelector(map[k]);
    if(el && el.dataset.value) S[k]=el.dataset.value;
  });
}
/* актуальные даты для состояния интерфейса (S.*) */
function actTodayDates(){
  /* все даты состояния сдвигаются на столько же, на сколько «сегодня» ушло
     от демо-дня: интервалы и сроки сохраняются, но выглядят актуально */
  Object.keys(S).forEach(k=>{
    const v=S[k];
    if(typeof v==='string'){ if(/^\d{2}\.\d{2}\.20\d{2}/.test(v)) S[k]=actDate(v); }
    else if(v && typeof v==='object') actDatesDeep(v);
  });
  S.armStatDate=isoToday();
  S.monitorYear=String(TODAY.getFullYear());
  D.monitorYears=[String(TODAY.getFullYear()-2),String(TODAY.getFullYear()-1),String(TODAY.getFullYear())];
  S.qYear=String(TODAY.getFullYear());
  S.qMonth=(D.queueMonths||[])[TODAY.getMonth()]||S.qMonth;
}
/* применяем актуальные даты к состоянию интерфейса и к демо-данным */
try{ actTodayDates(); }catch(_){}
/* праздники расписания — по годам (для переключения Год/Месяц) */
try{
  S.qHolyears=S.qHolyears||{};
  (D.queueHolidays||[]).forEach(raw=>{ const v=actDate(raw); const y=String(v).slice(6);
    S.qHolyears[y]=S.qHolyears[y]||[];
    if(S.qHolyears[y].indexOf(v)<0) S.qHolyears[y].push(v); });
  const curY=String(TODAY.getFullYear());
  if(!S.qHolyears[curY]) S.qHolyears[curY]=[];
  S.qYearsGood=true;
}catch(_){}
try{ actDatesDeep(D); }catch(_){}

/* ================= ЭКРАНЫ ================= */
/* ---------- Автосохранение автономного состояния (IndexedDB + ограниченный fallback) ---------- */
const SIM_DB_NAME='scuo-simulator-local-v1',SIM_DB_STORE='kv',SIM_STATE_KEY='app-state-v1';
const SIM_SKIP_KEYS=new Set(['loggedIn','user','armLogged','armPass','nsiLogged','nsiPass','gosresLogged','gosresPass','userCard','userDraft']);
let simDbPromise=null,simPersistenceReady=false,simSaveTimer=null,simStorageWarned=false,simRestoring=false;
function openSimDb(){
 if(!('indexedDB' in window))return Promise.reject(new Error('IndexedDB недоступен'));
 if(simDbPromise)return simDbPromise;
 simDbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open(SIM_DB_NAME,1);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(SIM_DB_STORE))db.createObjectStore(SIM_DB_STORE,{keyPath:'key'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error('Не удалось открыть локальное хранилище'));req.onblocked=()=>reject(new Error('Открытие локального хранилища заблокировано другой вкладкой'))});
 return simDbPromise;
}
function fallbackKey(key){return 'scuo-sim:'+key}
async function simGet(key){try{const db=await openSimDb();return await new Promise((resolve,reject)=>{const q=db.transaction(SIM_DB_STORE,'readonly').objectStore(SIM_DB_STORE).get(key);q.onsuccess=()=>{try{resolve(q.result?JSON.parse(q.result.json):null)}catch(e){reject(e)}};q.onerror=()=>reject(q.error)})}catch(e){try{const v=localStorage.getItem(fallbackKey(key));return v?JSON.parse(v):null}catch(_){throw e}}}
async function simPut(key,value){const json=JSON.stringify(value);try{const db=await openSimDb();await new Promise((resolve,reject)=>{const tx=db.transaction(SIM_DB_STORE,'readwrite');tx.objectStore(SIM_DB_STORE).put({key,json,savedAt:new Date().toISOString()});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Транзакция хранилища отменена'))});return{ok:true,backend:'indexedDB'}}catch(e){if(json.length>3_500_000)throw new Error('IndexedDB недоступен, а копия больше безопасного лимита localStorage (3,5 МБ). '+e.message);try{localStorage.setItem(fallbackKey(key),json);return{ok:true,backend:'localStorage'}}catch(err){throw new Error('Не удалось сохранить локальные данные: '+err.message)}}}
async function simDelete(key){try{const db=await openSimDb();await new Promise((resolve,reject)=>{const tx=db.transaction(SIM_DB_STORE,'readwrite');tx.objectStore(SIM_DB_STORE).delete(key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});return true}catch(e){try{localStorage.removeItem(fallbackKey(key));return true}catch(_){return false}}}
function statePayload(){const raw={};Object.keys(S).forEach(k=>{if(SIM_SKIP_KEYS.has(k)||/pass(word)?$/i.test(k))return;raw[k]=S[k]});let state;try{state=JSON.parse(JSON.stringify(raw))}catch(e){throw new Error('Состояние содержит несериализуемые данные: '+e.message)}return{schema:'scuo.simulator.state',version:1,savedAt:new Date().toISOString(),state}}
function validStatePayload(payload){if(!payload||payload.schema!=='scuo.simulator.state'||payload.version!==1||!payload.state||typeof payload.state!=='object'||Array.isArray(payload.state))return false;try{if(JSON.stringify(payload).length>30_000_000)return false}catch(e){return false}return Object.keys(payload.state).every(k=>Object.prototype.hasOwnProperty.call(S,k)&&k!=='__proto__'&&k!=='constructor'&&k!=='prototype')}
function applyStatePayload(payload,keepSession=false){if(!validStatePayload(payload))throw new Error('Формат сохранённого состояния не поддерживается.');const saved=payload.state,D0=window.Data||{};
 Object.keys(saved).forEach(k=>{if(!Object.prototype.hasOwnProperty.call(S,k)||SIM_SKIP_KEYS.has(k)||/pass(word)?$/i.test(k))return;const cur=S[k],v=saved[k];if(Array.isArray(cur)&&!Array.isArray(v))return;if(cur&&typeof cur==='object'&&!Array.isArray(cur)&&(!v||typeof v!=='object'||Array.isArray(v)))return;if(cur!==null&&cur!==undefined&&typeof cur!==typeof v)return;S[k]=v;if(Object.prototype.hasOwnProperty.call(D0,k)&&((Array.isArray(D0[k])&&Array.isArray(v))||(D0[k]&&typeof D0[k]==='object'&&v&&typeof v==='object')))D0[k]=v});
 if(!keepSession){S.loggedIn=false;S.user='';S.armLogged=false;S.armPass='';S.nsiLogged=false;S.nsiPass='';S.gosresLogged=false;S.gosresPass=''}
}
function scheduleSimSave(){if(!simPersistenceReady||simRestoring)return;clearTimeout(simSaveTimer);simSaveTimer=setTimeout(()=>saveSimState(),900)}
async function saveSimState(){if(!simPersistenceReady||simRestoring)return false;try{const p=statePayload();const result=await simPut(SIM_STATE_KEY,p);if(result.backend==='localStorage'&&!simStorageWarned){simStorageWarned=true;toast('Состояние сохраняется локально с ограничением объёма.','warn')}return true}catch(e){console.warn(e);if(!simStorageWarned){simStorageWarned=true;toast('Автосохранение не выполнено. Экспортируйте данные или проверьте доступ к хранилищу браузера.','warn')}return false}}
async function initSimPersistence(){try{const saved=await simGet(SIM_STATE_KEY);if(saved){if(!validStatePayload(saved))throw new Error('Сохранённое состояние повреждено или имеет неизвестную версию.');simRestoring=true;applyStatePayload(saved);simRestoring=false;simPersistenceReady=true;render();toast('Сохранённое состояние симулятора восстановлено.','check')}else simPersistenceReady=true}catch(e){simRestoring=false;simPersistenceReady=true;console.warn('Восстановление локального состояния не выполнено:',e);if(!simStorageWarned){simStorageWarned=true;toast('Не удалось восстановить локальное состояние; начато новое учебное состояние.','warn')}}}
window.SimStorage={
 ready:null,
 captureState:()=>statePayload(),
 restoreState:(payload)=>{applyStatePayload(payload,true);render();scheduleSimSave();return true}, 
 saveNamed:(key,value)=>simPut('named:'+String(key),value),
 loadNamed:(key)=>simGet('named:'+String(key)),
 deleteNamed:(key)=>simDelete('named:'+String(key)),
 saveNow:()=>saveSimState(),
 exportState:()=>statePayload()
};
window.__SIM_RENDER=render;
window.SimStorage.ready=initSimPersistence();

function curYear(){ return String(new Date().getFullYear()); }
function render(){
  scheduleSimSave();
  try{ syncSelSettings(); }catch(_){}
  // год в подписи правообладателя всегда актуальный
  if($('#ftrYear')) $('#ftrYear').textContent=curYear();
  if(S.awardMode && S.loggedIn){
    $('#hdr').hidden=true; $('#tabs').hidden=true; $('.ftr').hidden=true;
    $('#content').innerHTML=awardModuleScreen(); return;
  }
  $('#hdr').hidden=false; $('.ftr').hidden=false;
  $('#hdrTitle').textContent = S.loggedIn? 'Министерство внутренних дел Российской Федерации':'Министерство внутренних дел России';
  $('#hdrUser').hidden = !S.loggedIn;
  $('#hdrUsername').textContent=(S.appsContext==='legal'&&S.legalScreen==='lapps')?'DVV114_OPER':
    (S.appsContext==='guard'&&S.guardScreen==='gapps')?((getApp()&&getApp().createdBy)||S.user):S.user;
  $('#tabs').hidden = !S.loggedIn;
  if(S.loggedIn) renderTabs();
  const c=$('#content');
  if(!S.loggedIn){ c.innerHTML=loginScreen(); return; }
  switch(S.tab){
    case 'home': c.innerHTML=homeScreen(); break;
    case 'input': c.innerHTML=inputScreen(); break;
    case 'apps': c.innerHTML=appsMenuScreen(); break;
    case 'search': c.innerHTML=searchTabScreen(); break;
    case 'reports': c.innerHTML=reportsTabScreen(); break;
    case 'archive': c.innerHTML=archiveTabScreen(); break;
    case 'queue': c.innerHTML=queueTabScreen(); break;
    case 'help': c.innerHTML=helpScreen(); break;
    case 'admin': c.innerHTML = S.nsiOpen
          ? (S.nsiAutomOpen ? (S.nsiAutomCardOpen ? nsiAutomCardScreen() : nsiAutomObjScreen()) : nsiScreen())
        : S.armOpen ? (S.armDlg==='ref' ? (S.armCardOpen ? armCardScreen() : armRefScreen()) : armScreen())
        : (S.admScreen ? auditAdminScreen() : auditScreen()); break;
    default: c.innerHTML=placeholder(D.tabs.find(t=>t.id===S.tab).label);
  }
}
function renderTabs(){
  $('#tabs').innerHTML=D.tabs.map(t=>`<div class="tab${t.id===S.tab?' active':''}" data-action="tab" data-tab="${t.id}">${t.label}</div>`).join('');
}

/* ---- Вход (пустая форма) ---- */
function loginScreen(){
  return `<div class="login-wrap"><div class="login-dlg">
    <div class="login-title">Параметры для входа</div>
    <div class="login-row"><div class="lbl"><span class="req">*</span>Имя пользователя:</div><input class="inp" id="loginUser" value=""></div>
    <div class="login-row"><div class="lbl"><span class="req">*</span>Пароль:</div><input class="inp" id="loginPass" type="password" value=""></div>
    <div class="login-actions"><button class="btn" data-action="login">Вход</button></div>
    <div class="login-error" id="loginError"></div>
  </div></div>`;
}

/* ---- Главная ---- */
function homeScreen(){
  return `<div class="home"><div class="home-title">Оружие МВД</div>
    <img class="home-emblem" src="assets/emblem-big.png" alt="Эмблема"></div>`;
}

/* ============ Инкремент 33: универсальные диалоги вместо заглушек ============ */
/* Форма в модальном окне: fields=[{k,label,value,type:'text'|'date'|'select'|'textarea',options,req,readonly}].
   onSave(values) вызывается по кнопке «Сохранить». */
function formDlg(title, fields, onSave, opts){
  const o=opts||{};
  const root=$('#modalRoot');
  const f=fields||[];
  const ctrl=(fld)=>{
    const v=esc(fld.value===undefined||fld.value===null?'':fld.value);
    if(fld.type==='select')
      return `<select class="inp fd-inp" data-fdk="${fld.k}">${(fld.options||[]).map(op=>`<option${String(op)===String(fld.value)?' selected':''}>${esc(op)}</option>`).join('')}</select>`;
    if(fld.type==='textarea')
      return `<textarea class="inp fd-inp fd-ta" data-fdk="${fld.k}">${v}</textarea>`;
    if(fld.type==='date')
      return `<input class="inp fd-inp" type="text" placeholder="дд.мм.гггг" data-fdk="${fld.k}" value="${v}">`;
    if(fld.type==='check')
      return `<label class="chk"><input type="checkbox" class="fd-chk" data-fdk="${fld.k}" ${fld.value?'checked':''}>${esc(fld.note||'')}</label>`;
    return `<input class="inp fd-inp" data-fdk="${fld.k}" value="${v}" ${fld.readonly?'readonly':''}>`;
  };
  root.innerHTML=`<div class="overlay" data-action="formdlg-overlay"><div class="dlg form-dlg">
    <div class="dlg-head"><div class="dlg-title">${esc(title)}</div>
      <div class="dlg-x" data-action="formdlg-cancel">✕</div></div>
    <div class="dlg-body">
      ${o.note?`<div class="fd-note">${I.info}${esc(o.note)}</div>`:''}
      <div class="fd-grid">${f.map(fld=>`<div class="fd-row">
        <div class="fd-lbl">${fld.req?'<span class="req">*</span>':''}${esc(fld.label)}</div>
        <div class="fd-ctrl">${ctrl(fld)}</div></div>`).join('')}</div>
    </div>
    <div class="dlg-foot">${o.onExtra?`<button class="btn" data-action="formdlg-extra">${esc(o.extraLabel||'Дополнительно')}</button>`:''}
      <button class="btn btn-primary" data-action="formdlg-save">${esc(o.saveLabel||'Сохранить')}</button>
      <button class="btn" data-action="formdlg-cancel">${esc(o.cancelLabel||'Отмена')}</button></div>
  </div></div>`;
  const readVals=()=>{
    const v={};
    $$('.fd-inp',root).forEach(i=>{ v[i.dataset.fdk]=i.value; });
    $$('.fd-chk',root).forEach(i=>{ v[i.dataset.fdk]=i.checked; });
    return v;
  };
  window.__fdSave=()=>{ const vals=readVals();
    const miss=f.filter(x=>x.req && !String(vals[x.k]||'').trim());
    if(miss.length){ toast('Заполните поле «'+miss[0].label+'»','warn'); return; }
    closeModal(); if(onSave) onSave(vals); };
  window.__fdExtra=()=>{ const vals=readVals(); closeModal(); if(o.onExtra) o.onExtra(vals); };
  window.__fdCancel=()=>closeModal();
}
function closeModal(){ clearTempActive(); $('#modalRoot').innerHTML=''; window.__fdSave=null; window.__fdExtra=null; window.__fdCancel=null; }
/* Подтверждение по кнопке сохранения формы */
document.addEventListener('click', e=>{
  const a=e.target.closest('[data-action="formdlg-save"]');
  if(a){ e.preventDefault(); if(window.__fdSave) window.__fdSave(); return; }
  const x=e.target.closest('[data-action="formdlg-extra"]');
  if(x){ e.preventDefault(); if(window.__fdExtra) window.__fdExtra(); return; }
  const c=e.target.closest('[data-action="formdlg-cancel"]');
  if(c){ e.preventDefault(); if(window.__fdCancel) window.__fdCancel(); return; }
  const ov=e.target.closest('[data-action="formdlg-overlay"]');
  if(ov && ov===e.target){ if(window.__fdCancel) window.__fdCancel(); }
}, true);

/* ---- Свидетельства физлица (кнопка «Свидетельства») ---- */
const CERT_TYPES=['Свидетельство о прохождении подготовки','Свидетельство частного охранника',
  'Свидетельство о сдаче квалификационного экзамена','Свидетельство о проверке знаний правил оборота оружия'];
function personCertsScreen(){
  const p=curPerson(); if(!p)return listScreen();
  if(!p.certificates)p.certificates=[];
  const rows=p.certificates.map((c,i)=>`<tr class="row${i===S.selectedCertIdx?' selected':''}"
      data-action="select-person-cert" data-idx="${i}" data-dblclick="edit-person-cert">
    <td>${esc(c.type)}</td><td>${esc(c.series)}</td><td>${esc(c.number)}</td><td>${esc(c.date)}</td><td>${esc(c.validUntil)}</td></tr>`).join('');
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Свидетельства — ${esc(p.lastName)} ${esc(p.firstName)}</div>
      <div class="form-tools"><button class="btn" data-action="back-person">${I.back}Назад</button></div></div>
    <div class="toolbar">${viewSel()}
      <button class="btn" data-action="create-person-cert">${I.create}Создать</button>
      <button class="btn" data-action="delete-person-cert">${I.del}Удалить</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
    <div class="grid-wrap"><table class="grid" id="personCertsTable"><thead>
      <tr class="cfilter-row">${Array(5).fill(0).map((_,i)=>`<td><input class="inp" data-cfilter="${i}" data-ctable="personCertsTable"></td>`).join('')}</tr>
      <tr><th style="width:330px">Тип свидетельства</th><th style="width:110px">Серия</th><th style="width:130px">Номер</th>
        <th style="width:120px">Дата выдачи</th><th>Действительно до</th></tr></thead>
      <tbody>${rows||'<tr><td colspan="5">Свидетельства не заведены — нажмите «Создать».</td></tr>'}</tbody></table></div>
  </div>`;
}
function personCertDlg(idx){
  const p=curPerson(); if(!p)return;
  const c=idx>=0?p.certificates[idx]:{type:CERT_TYPES[0],series:'',number:'',date:todayStr(),validUntil:''};
  formDlg(idx>=0?'Свидетельство':'Новое свидетельство',[
    {k:'type',label:'Тип свидетельства',type:'select',options:CERT_TYPES,value:c.type,req:true},
    {k:'series',label:'Серия',value:c.series,req:true},
    {k:'number',label:'Номер',value:c.number,req:true},
    {k:'date',label:'Дата выдачи',type:'date',value:c.date,req:true},
    {k:'validUntil',label:'Действительно до',type:'date',value:c.validUntil}
  ],v=>{
    const rec={type:v.type,series:v.series,number:v.number,date:v.date,validUntil:v.validUntil};
    if(idx>=0)p.certificates[idx]=Object.assign(p.certificates[idx],rec); else p.certificates.push(rec);
    S.screen='person'; S.personCerts=true; render(); toast('Свидетельство сохранено','check');
  });
}

/* ---- Быстрый ввод (физлицо / охранник / ЮЛ) ---- */
function quickInputDlg(mode){
  const root=$('#modalRoot');
  if(mode==='person'){
    const p=curPerson()||{};
    formDlg('Быстрый ввод данных физического лица',[
      {k:'regNo',label:'Рег. №',value:p.regNo},
      {k:'lastName',label:'Фамилия',value:p.lastName,req:true},
      {k:'firstName',label:'Имя',value:p.firstName,req:true},
      {k:'middleName',label:'Отчество',value:p.middleName},
      {k:'birthDate',label:'Дата рождения',type:'date',value:p.birthDate,req:true},
      {k:'inn',label:'ИНН',value:p.inn},
      {k:'snils',label:'СНИЛС',value:p.snils},
      {k:'phone',label:'Телефон',value:p.phone}
    ],v=>{
      const pp=curPerson(); if(!pp)return;
      Object.keys(v).forEach(k=>{ if(v[k]!=='')pp[k]=v[k]; });
      render(); toast('Данные внесены быстрым вводом','quick');
    },{note:'Заполните минимальный набор полей — остальные можно уточнить в карточке.'});
    return;
  }
  if(mode==='guard'){
    const g=curGuard()||{};
    formDlg('Быстрый ввод данных частного охранника',[
      {k:'regNo',label:'Рег. №',value:g.regNo},
      {k:'lastName',label:'Фамилия',value:g.lastName,req:true},
      {k:'firstName',label:'Имя',value:g.firstName,req:true},
      {k:'middleName',label:'Отчество',value:g.middleName},
      {k:'birthDate',label:'Дата рождения',type:'date',value:g.birthDate,req:true},
      {k:'phone',label:'Телефон',value:g.phone},
      {k:'licType',label:'Тип лицензиата',type:'select',options:D.guardLicTypes,value:g.licType}
    ],v=>{
      const gg=curGuard(); if(!gg)return;
      Object.keys(v).forEach(k=>{ if(v[k]!=='')gg[k]=v[k]; });
      render(); toast('Данные внесены быстрым вводом','quick');
    });
    return;
  }
  const l=curLegal()||{};
  formDlg('Быстрый ввод данных юридического лица',[
    {k:'regNo',label:'Рег. №',value:l.regNo},
    {k:'name',label:'Наименование',value:l.name,req:true},
    {k:'inn',label:'ИНН',value:l.inn,req:true},
    {k:'ogrn',label:'ОГРН',value:l.ogrn},
    {k:'kpp',label:'КПП',value:l.kpp},
    {k:'head',label:'Руководитель',value:l.head},
    {k:'phone',label:'Телефон',value:l.phone}
  ],v=>{
    const ll=curLegal(); if(!ll)return;
    Object.keys(v).forEach(k=>{ if(v[k]!=='')ll[k]=v[k]; });
    render(); toast('Данные внесены быстрым вводом','quick');
  });
}

/* ---- Приостановление / продление действия лицензии (ЮЛ) ---- */
function legalSuspendDlg(){
  const l=curLegal(); if(!l)return;
  formDlg('Приостановление / продление действия',[
    {k:'op',label:'Операция',type:'select',options:['Приостановить действие','Возобновить действие','Продлить срок действия'],value:'Приостановить действие',req:true},
    {k:'basis',label:'Основание',type:'textarea',value:''},
    {k:'doc',label:'Документ',value:''},
    {k:'date',label:'Дата',type:'date',value:todayStr(),req:true},
    {k:'until',label:'Действует до',type:'date',value:''}
  ],v=>{
    if(!l.suspensions)l.suspensions=[];
    l.suspensions.push({op:v.op,basis:v.basis,doc:v.doc,date:v.date,until:v.until});
    S.legalTab='actlic';
    render(); toast('Операция «'+v.op+'» зарегистрирована','check');
  },{note:'Операция фиксируется в журнале лицензии и отражается в карточке ЮЛ.'});
}

/* ---- Выбор физического лица (сотрудник ЮЛ) ---- */
function legalEmpPickDlg(){
  const l=curLegal(); if(!l)return;
  const persons=(S.persons||[]).filter(p=>!p.archived).slice(0,120);
  if(!S.empPickQuery)S.empPickQuery='';
  const q=(S.empPickQuery||'').toLowerCase();
  const list=persons.filter(p=>(p.lastName+' '+p.firstName+' '+p.middleName).toLowerCase().includes(q));
  const rows=list.map((p,i)=>`<tr class="row" data-action="emp-pick-person" data-id="${p.id}">
    <td>${esc(p.lastName)}</td><td>${esc(p.firstName)}</td><td>${esc(p.middleName)}</td><td>${esc(p.birthDate)}</td><td>${esc(p.regNo)}</td></tr>`).join('');
  $('#modalRoot').innerHTML=`<div class="overlay" data-action="formdlg-overlay"><div class="dlg pick-dlg">
    <div class="dlg-head"><div class="dlg-title">Выбор физического лица</div><div class="dlg-x" data-action="formdlg-cancel">✕</div></div>
    <div class="dlg-body">
      <div class="pick-search"><input class="inp" id="empPickQuery" placeholder="Фамилия, имя, отчество" value="${esc(S.empPickQuery)}">
        <button class="btn" data-action="emp-pick-search">${I.search}Найти</button></div>
      <div class="grid-wrap pick-grid"><table class="grid" id="empPickTable"><thead><tr>
        <th style="width:170px">Фамилия</th><th style="width:130px">Имя</th><th style="width:160px">Отчество</th>
        <th style="width:120px">Дата рождения</th><th>Рег. №</th></tr></thead>
        <tbody>${rows||'<tr><td colspan="5">Не найдено — измените запрос.</td></tr>'}</tbody></table></div>
    </div>
    <div class="dlg-foot"><button class="btn" data-action="formdlg-cancel">Отмена</button></div>
  </div></div>`;
  window.__fdCancel=()=>closeModal();
}

/* ---- Выбор оружия (командировка ЮЛ) ---- */
function legalTripWeaponsDlg(){
  const t=(curLegal()&&(curLegal().trips||[])[S.selectedLTripIdx])||null;
  if(!t)return;
  const wpAll=(curLegal()&&curLegal().ownerWeapons)||(curLegal()&&curLegal().weaponsList)||[];
  const pool=(wpAll.length?wpAll:(D.persons[0]&&D.persons[0].weapons)||[]).slice(0,40);
  const chosen=t.weaponList||(t.weaponList=[]);
  formDlg('Выбор оружия для командировки',[
    {k:'weapons',label:'Единицы оружия (по одной в строке)',type:'textarea',
     value:chosen.join('\n') || pool.slice(0,3).map(w=>`${(w.series||'')} ${w.number||''} ${(w.model||w.kind||'')}`.trim()).join('\n'),req:true}
  ],v=>{
    t.weaponList=v.weapons.split('\n').map(x=>x.trim()).filter(Boolean);
    t.weapons=t.weaponList.length;
    render(); toast('Выбрано единиц оружия: '+t.weaponList.length,'check');
  },{note:'В списке отображается оружие, закреплённое за юридическим лицом.'});
}

/* ---- Представленные документы (заявление) ---- */
function appPresentedDocsDlg(){
  const docs=['Заявление о предоставлении государственной услуги','Паспорт гражданина России',
    'Медицинская справка формы 002-О/у','Свидетельство о прохождении подготовки',
    'Квитанция об уплате государственной пошлины','Фотография 3×4 (2 шт.)'];
  formDlg('Представленные документы',[
    {k:'d1',label:'Заявление',type:'check',value:true,note:'представлено'},
    {k:'d2',label:'Паспорт',type:'check',value:true,note:'представлено'},
    {k:'d3',label:'Медицинская справка',type:'check',value:true,note:'представлено'},
    {k:'d4',label:'Свидетельство о подготовке',type:'check',value:false,note:'представлено'},
    {k:'d5',label:'Квитанция об оплате',type:'check',value:true,note:'представлено'},
    {k:'comment',label:'Примечание',type:'textarea',value:''}
  ],v=>{
    const present=docs.filter((_,i)=>v['d'+(i+1)]);
    const app=getApp();
    if(app){ app.presentedDocs=present; app.presentedNote=v.comment; }
    render(); toast('Отмечено документов: '+present.length,'check');
  },{note:'Отметьте фактически представленные заявителем документы.'});
}

/* ---- Поиск предыдущего документа ---- */
function prevDocSearchDlg(){
  const src=(D.licenseRegistry||[]).slice(0,300);
  const rows=src.map((r,i)=>`<tr class="row" data-action="prevdoc-pick" data-idx="${i}">
    <td>${esc(r.no)}</td><td>${esc(r.type)}</td><td>${esc(r.issueDate)}</td><td>${esc(r.owner)}</td><td>${esc(r.status)}</td></tr>`).join('');
  $('#modalRoot').innerHTML=`<div class="overlay" data-action="formdlg-overlay"><div class="dlg pick-dlg">
    <div class="dlg-head"><div class="dlg-title">Поиск предыдущего документа</div><div class="dlg-x" data-action="formdlg-cancel">✕</div></div>
    <div class="dlg-body"><div class="grid-wrap pick-grid"><table class="grid" id="prevdocTable"><thead><tr>
      <th style="width:150px">Номер</th><th>Тип документа</th><th style="width:110px">Дата выдачи</th>
      <th style="width:220px">Владелец</th><th style="width:130px">Статус</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
      <div class="pick-note">Двойной щелчок по строке или кнопка «Выбрать» подставят документ в заявление.</div>
    </div>
    <div class="dlg-foot"><button class="btn" data-action="formdlg-cancel">Отмена</button></div>
  </div></div>`;
  window.__fdCancel=()=>closeModal();
}

/* ---- Виды и типы оружия (лицензия) ---- */
function licWeaponTypesDlg(){
  const app=getApp();
  const l=(app&&app.docs&&app.docs[S.selectedLicIdx])||null;
  const kinds=D.weaponKinds||[];
  const chosen=(l&&l.weaponTypes)||kinds.slice(0,3);
  formDlg('Виды и типы оружия',[
    {k:'types',label:'Разрешённые виды оружия',type:'textarea',value:(chosen||[]).join('\n'),req:true},
    {k:'count',label:'Количество единиц',value:(l&&l.weaponCount)||'1',req:true}
  ],v=>{
    const arr=v.types.split('\n').map(x=>x.trim()).filter(Boolean);
    if(l){ l.weaponTypes=arr; l.weaponCount=v.count; }
    render(); toast('Виды и типы оружия сохранены ('+arr.length+')','check');
  },{note:'Один вид оружия — одна строка. Список попадает в лицензию.'});
}

/* ---- Заглушка ---- */
function placeholder(name){
  return `<div class="placeholder">${I.gear}<h2>Раздел «${esc(name)}» не найден</h2>
    <p>Выберите доступный раздел в боковом меню.</p>
    <button class="btn" data-action="go-home">На главную</button></div>`;
}

/* ---- Ввод данных ---- */
function inputScreen(){
  const side=`<div class="side">${D.sections.map(s=>`<div class="side-item${s.id===S.section?' active':''}" data-action="section" data-section="${s.id}">${s.label}</div>`).join('')}</div>`;
  let main='';
  if(S.section==='legal'){
    if(S.legalScreen==='card') main=legalCardScreen();
    else if(S.legalScreen==='laddr') main=legalAddrListScreen();
    else if(S.legalScreen==='laddr-edit') main=legalAddrEditScreen();
    else if(S.legalScreen==='lrovd') main=legalRovdListScreen();
    else if(S.legalScreen==='lrovd-edit') main=legalRovdEditScreen();
    else if(S.legalScreen==='lchecks') main=legalChecksListScreen();
    else if(S.legalScreen==='lcheck-edit') main=legalCheckEditScreen();
    else if(S.legalScreen==='lemployees') main=legalEmpListScreen();
    else if(S.legalScreen==='lemployee-edit') main=legalEmpEditScreen();
    else if(S.legalScreen==='lobjects') main=legalObjListScreen();
    else if(S.legalScreen==='lobject-edit') main=legalObjEditScreen();
    else if(S.legalScreen==='ltrips') main=legalTripListScreen();
    else if(S.legalScreen==='ltrip-edit') main=legalTripEditScreen();
    else if(S.legalScreen==='lspecial') main=legalSpecListScreen();
    else if(S.legalScreen==='lspecial-edit') main=legalSpecEditScreen();
    else if(S.legalScreen==='ldocsfl') main=legalDocsListScreen();
    else if(S.legalScreen==='lapps') main=appsMain();
    else if(S.legalScreen==='lguns') main=ownerWeaponsScreen(curLegal(),'lw');
    else if(S.legalScreen==='lgun-state') main=ownerWeaponStateScreen(curLegal(),'lw');
    else main=legalListScreen();
  } else if(S.section==='foreign'){
    if(S.foreignScreen==='card') main=foreignerCardScreen();
    else if(S.foreignScreen==='fweapons') main=ownerWeaponsScreen(curForeigner(),'fw');
    else if(S.foreignScreen==='fweapon-state') main=ownerWeaponStateScreen(curForeigner(),'fw');
    else if(S.foreignScreen==='fdocslist') main=foreignDocsListScreen();
    else if(S.foreignScreen==='fapps') main=appsMain();
    else main=foreignersListScreen();
  } else if(S.section==='guards'){
    if(S.guardScreen==='card') main=guardCardScreen();
    else if(S.guardScreen==='trainings') main=guardTrainingsScreen();
    else if(S.guardScreen==='training-edit') main=guardTrainingEditScreen();
    else if(S.guardScreen==='exams') main=guardExamsScreen();
    else if(S.guardScreen==='exam-edit') main=guardExamEditScreen();
    else if(S.guardScreen==='certs') main=guardCertsScreen();
    else if(S.guardScreen==='cert-edit') main=guardCertEditScreen();
    else if(S.guardScreen==='gdocslist') main=guardDocsListScreen();
    else if(S.guardScreen==='gapps') main=appsMain();
    else main=guardsListScreen();
  } else if(S.section==='forms'){
    main=formsScreen();
  } else if(S.section==='award'){
    main=awardEntryScreen();
  } else if(S.section==='objects'){
    main=objectsRegistryScreen();
  } else if(S.section==='licenses'){
    main=licenseRegistryScreen();
  } else if(S.section!=='persons'){
    main=`<div class="placeholder">${I.gear}<h2>${esc((D.sections.find(s=>s.id===S.section)||{}).label||'')}</h2>
      <p>Раздел недоступен. Выберите другой раздел в левом меню.</p>
      <button class="btn" data-action="go-home">На главную</button></div>`;
  } else {
    if(S.screen==='apps') main=appsMain();
    else if(S.screen==='person') main=(S.personCerts? personCertsScreen() : personScreen());
    else if(S.screen==='address') main=addressScreen();
    else if(S.screen==='rovd') main=rovdListScreen();
    else if(S.screen==='rovd-edit') main=rovdEditScreen();
    else if(S.screen==='checks') main=checksListScreen();
    else if(S.screen==='check-edit') main=checkEditScreen();
    else if(S.screen==='fldocs') main=fldocsListScreen();
    else if(S.screen==='weapons') main=weaponsListScreen();
    else if(S.screen==='weapon-state') main=weaponStateScreen();
    else main=listScreen();
  }
  return `<div class="with-side">${side}<div class="side-main">${main}</div></div>`;
}

/* ---- Раздел Бланки ---- */
function formsScreen(){
  if(S.formsScreen==='view') return blanksViewScreen();
  if(S.formsScreen==='register') return blankRegisterListScreen();
  if(S.formsScreen==='register-edit') return blankRegisterEditScreen();
  if(S.formsScreen==='transfer') return blankTransferListScreen();
  if(S.formsScreen==='transfer-edit') return blankTransferEditScreen();
  if(S.formsScreen==='writeoff') return blankWriteoffListScreen();
  if(S.formsScreen==='writeoff-edit') return blankWriteoffEditScreen();
  if(['accept','deregister','destroy'].indexOf(S.formsScreen)>=0) return blankMoveListScreen(S.formsScreen);
  if(['accept-edit','deregister-edit','destroy-edit'].indexOf(S.formsScreen)>=0) return blankMoveEditScreen(S.formsScreen.replace('-edit',''));
  return formsMenuScreen();
}
function formsMenuScreen(){
  const links=['Просмотр бланков','Постановка на учет','Выдача в нижестоящую организацию','Прием от нижестоящей организации','Снятие с учета','Списание','Уничтожение'];
  return `<div class="forms-page">
    <h2 class="forms-title">Бланки</h2>
    <div class="forms-links">${links.map(l=>`<a class="form-link" data-action="blank-link" data-blank="${esc(l)}">${esc(l)}</a>`).join('')}</div>
  </div>`;
}
function formsBackBtn(){ return `<button class="btn" data-action="forms-back">${I.back}Назад</button>`; }
/* ---- Просмотр бланков ---- */
function blanksViewScreen(){
  const f=S.blankFilters;
  const bAll=S.blanks.filter(b=>(!f.type||String(b.type).toLowerCase().includes(f.type.toLowerCase()))
    &&(!f.series||String(b.series).toLowerCase().includes(f.series.toLowerCase()))
    &&(!f.number||String(b.number).toLowerCase().includes(f.number.toLowerCase()))
    &&(!f.status||b.status===f.status)
    &&(!f.unit||String(b.unit).toLowerCase().includes(f.unit.toLowerCase())));
  const rows=pageSlice(bAll,'forms').map((b,j)=>{const i=S.blanks.indexOf(b);return `<tr class="row${i===S.selectedBlankIdx?' selected':''}" data-action="select-blank" data-idx="${i}" data-dblclick="view-blank">
    <td>${esc(b.type)}</td><td>${esc(b.series)}</td><td>${esc(b.number)}</td><td>${esc(b.status)}</td><td>${esc(b.unit)}</td></tr>`;}).join('');
  return `<div class="forms-sub">
    <div class="forms-subtitle">Просмотр бланков</div>
    <div class="toolbar">${viewSel()}
      <button class="btn" data-action="view-blank-btn">${I.view}Посмотреть</button>
      <button class="btn" data-action="blank-ops-btn">${I.ops}Операции</button>
      <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button>
      <div class="sep"></div>${formsBackBtn()}</div>
    <div class="grid-wrap"><table class="grid blanks-grid" id="blanksTable"><thead>
      <tr class="cfilter-row">
        <td><input class="inp" data-blfilter="type" value="${esc(f.type)}"></td>
        <td><input class="inp" data-blfilter="series" value="${esc(f.series)}"></td>
        <td><input class="inp" data-blfilter="number" value="${esc(f.number)}"></td>
        <td>${sel('blankStatusFilter',D.blankStatuses,f.status,'','')}</td>
        <td><input class="inp" data-blfilter="unit" value="${esc(f.unit)}"></td></tr>
      <tr><th>Тип лицензии</th><th style="width:70px">Серия</th><th style="width:90px">Номер</th><th style="width:130px">Статус</th><th style="width:250px">Подразделение</th></tr>
    </thead><tbody>${rows}</tbody></table>${listPager(bAll.length,'forms')}</div>
  </div>`;
}
/* ---- Постановка на учет: список ---- */
function blankRegisterListScreen(){
  const rows=S.blankRegister.map((r,i)=>{const types=r.ops.map(o=>o.series+'('+o.count+')').join(',');
    return `<tr class="row${i===S.selectedRegIdx?' selected':''}" data-action="select-reg" data-idx="${i}" data-dblclick="edit-reg">
      <td class="ck">${r.locked?I.lock:I.edit}</td><td>${esc(r.docNo)}</td><td>${esc(r.docDate)}</td><td>${esc(r.confirmDate)}</td>
      <td>${esc(r.receiveDate)}</td><td>${esc(r.powerNo)}</td><td>${esc(r.totalCount)}</td><td>${esc(types)}</td></tr>`;}).join('');
  return `<div class="forms-sub">
    <div class="forms-subtitle muted">Операции с бланками: Постановка на учет</div>
    <div class="toolbar">${viewSel()}
      <button class="btn btn-primary" data-action="create-reg">${I.create}Создать</button>
      <button class="btn" data-action="view-reg">${I.view}Просмотр</button>
      <button class="btn" data-action="delete-reg">${I.del}Удалить</button>
      <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button>
      <div class="sep"></div>${formsBackBtn()}</div>
    <div class="grid-wrap"><table class="grid reg-grid" id="regTable"><thead>
      <tr class="cfilter-row"><td></td>
        <td><input class="inp" data-cfilter="1" data-ctable="regTable"></td>
        <td><input class="inp" data-cfilter="2" data-ctable="regTable"></td>
        <td><input class="inp" data-cfilter="3" data-ctable="regTable"></td>
        <td><input class="inp" data-cfilter="4" data-ctable="regTable"></td>
        <td><input class="inp" data-cfilter="5" data-ctable="regTable"></td>
        <td><input class="inp" data-cfilter="6" data-ctable="regTable"></td><td></td></tr>
      <tr><th style="width:40px">Ред.</th><th style="width:110px">№ документа</th><th style="width:110px">Дата документа</th><th style="width:100px">Дата подтв.</th>
        <th style="width:100px">Дата получ.</th><th style="width:120px">№ доверенности</th><th style="width:70px">Кол-во</th><th></th></tr>
    </thead><tbody>${rows}</tbody></table></div>
  </div>`;
}
/* ---- Постановка на учет: форма ---- */
function blankRegisterEditScreen(){
  const r=S.blankRegister[S.selectedRegIdx]; if(!r)return blankRegisterListScreen();
  return `<div class="forms-sub">
    <div class="forms-subtitle muted">Операции с бланками: Постановка на учет</div>
    <div class="bdoc-body">
      <div class="panel-title">Документ</div>
      <div class="bdoc-cols">
        <div class="bdoc-col">
          ${frow('№ документа',`<input class="inp" data-rfield="docNo" value="${esc(r.docNo)}">`)}
          ${frow('Дата документа',dateField('rdocdate',r.docDate).replace('data-field="rdocdate"','data-rfield="docDate"'))}
          ${frow('№ доверенности',`<input class="inp" data-rfield="powerNo" value="${esc(r.powerNo)}">`)}
          ${frow('Дата доверенности',dateField('rpowerdate',r.powerDate).replace('data-field="rpowerdate"','data-rfield="powerDate"'))}
          ${frow('Кем подписан',`<input class="inp bdoc-signed" data-rfield="signedBy" value="${esc(r.signedBy)}">`)}
          ${frow('Дата поступления заказа из типографии',dateField('rrecv',r.receiveDate).replace('data-field="rrecv"','data-rfield="receiveDate"'))}
        </div>
        <div class="bdoc-col">
          ${frow('№ запроса в типографию',`<input class="inp" data-rfield="requestNo" value="${esc(r.requestNo)}">`)}
          ${frow('Дата подтв. заказа в типографии',dateField('rconf',r.confirmDate).replace('data-field="rconf"','data-rfield="confirmDate"'))}
          ${frow('Общее кол-во экз',`<div class="bdoc-count"><input class="inp" data-rfield="totalCount" value="${esc(r.totalCount)}"><button class="btn btn-icon" data-action="reg-sum" title="Суммировать количество">+</button></div>`)}
          ${frow('Дата вып. заказа в типографии',dateField('rexec',r.execDate).replace('data-field="rexec"','data-rfield="execDate"'))}
        </div>
      </div>
      <div class="bdoc-actions">
        <button class="btn" data-action="reg-post">Поставить на учет</button>
        <button class="btn" data-action="reg-save">Сохранить</button>
        <button class="btn" data-action="reg-cancel">Отмена</button>
        <div class="sep"></div>${formsBackBtn()}
      </div>
      <div class="panel-title ops-title">Операции</div>
      ${blankOpsGrid(r.ops,'reg')}
    </div>
  </div>`;
}
/* ---- Передача в нижестоящее подразделение: список ---- */
function blankTransferListScreen(){
  const rows=S.blankTransfer.map((t,i)=>`<tr class="row${i===S.selectedTransIdx?' selected':''}" data-action="select-trans" data-idx="${i}" data-dblclick="edit-trans">
      <td class="ck">${t.locked?I.lock:I.edit}</td><td>${esc(t.from)}</td><td>${esc(t.to)}</td><td>${esc(t.powerNo)}</td>
      <td>${esc(t.powerDate)}</td><td>${esc(t.signedBy)}</td></tr>`).join('');
  return `<div class="forms-sub">
    <div class="forms-subtitle muted">Операции с бланками: Передача в нижестоящее подразделение</div>
    <div class="toolbar">${viewSel()}
      <button class="btn btn-primary" data-action="create-trans">${I.create}Создать</button>
      <button class="btn" data-action="view-trans">${I.view}Просмотр</button>
      <button class="btn" data-action="delete-trans">${I.del}Удалить</button>
      <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button>
      <div class="sep"></div>${formsBackBtn()}</div>
    <div class="grid-wrap"><table class="grid trans-grid" id="transTable"><thead>
      <tr class="cfilter-row"><td></td>
        <td><input class="inp" data-cfilter="1" data-ctable="transTable"></td>
        <td><input class="inp" data-cfilter="2" data-ctable="transTable"></td>
        <td><input class="inp" data-cfilter="3" data-ctable="transTable"></td>
        <td><input class="inp" data-cfilter="4" data-ctable="transTable"></td>
        <td><input class="inp" data-cfilter="5" data-ctable="transTable"></td></tr>
      <tr><th style="width:40px">Ред.</th><th style="width:230px">Передано из</th><th>Передано в</th><th style="width:120px">№ доверенности</th>
        <th style="width:120px">Дата доверенности</th><th style="width:150px">Кем подписан</th></tr>
    </thead><tbody>${rows}</tbody></table></div>
  </div>`;
}
/* ---- Передача в нижестоящее подразделение: форма ---- */
function blankTransferEditScreen(){
  const t=S.blankTransfer[S.selectedTransIdx]; if(!t)return blankTransferListScreen();
  return `<div class="forms-sub">
    <div class="forms-subtitle muted">Операции с бланками: Передача в нижестоящее подразделение</div>
    <div class="bdoc-body">
      <div class="panel-title">Документ</div>
      <div class="bdoc-cols"><div class="bdoc-col narrow">
        ${frow('№ доверенности',`<input class="inp" data-trfield="powerNo" value="${esc(t.powerNo)}">`)}
        ${frow('Дата доверенности',dateField('trpdate',t.powerDate).replace('data-field="trpdate"','data-trfield="powerDate"'))}
        ${frow('Кем подписан',`<input class="inp" data-trfield="signedBy" value="${esc(t.signedBy)}">`)}
        ${frow('Общее кол-во экз',`<div class="bdoc-count"><input class="inp" data-trfield="totalCount" value="${esc(t.totalCount)}"><button class="btn btn-icon" data-action="trans-sum" title="Суммировать количество">+</button></div>`)}
        ${frow('Подразделение',sel('trunit',D.blankUnits,t.to,'','data-trfield="to"'))}
      </div></div>
      <div class="bdoc-actions">
        <button class="btn" data-action="trans-issue">Выдача в нижестоящую организацию</button>
        <button class="btn" data-action="trans-save">Сохранить</button>
        <button class="btn" data-action="trans-cancel">Отмена</button>
        <div class="sep"></div>${formsBackBtn()}
      </div>
      <div class="panel-title ops-title">Операции</div>
      ${blankOpsGrid(t.ops,'trans')}
    </div>
  </div>`;
}
/* ---- Списание: список ---- */
function blankWriteoffListScreen(){
  const rows=S.blankWriteoff.map((w,i)=>{const types=w.ops.map(o=>o.series+'('+o.count+')').join(',');
    return `<tr class="row${i===S.selectedWriteoffIdx?' selected':''}" data-action="select-writeoff" data-idx="${i}" data-dblclick="edit-writeoff">
      <td class="ck">${w.locked?I.lock:I.edit}</td><td>${esc(w.docNo)}</td><td>${esc(w.docDate)}</td><td>${esc(w.trustee)}</td>
      <td>${esc(w.totalCount)}</td><td>${esc(types)}</td></tr>`;}).join('');
  return `<div class="forms-sub">
    <div class="forms-subtitle muted">Операции с бланками: Списание</div>
    <div class="toolbar">${viewSel()}
      <button class="btn btn-primary" data-action="create-writeoff">${I.create}Создать</button>
      <button class="btn" data-action="view-writeoff">${I.view}Просмотр</button>
      <button class="btn" data-action="delete-writeoff">${I.del}Удалить</button>
      <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button>
      <div class="sep"></div>${formsBackBtn()}</div>
    <div class="grid-wrap"><table class="grid writeoff-grid" id="writeoffTable"><thead>
      <tr class="cfilter-row"><td></td>
        <td><input class="inp" data-cfilter="1" data-ctable="writeoffTable"></td>
        <td><input class="inp" data-cfilter="2" data-ctable="writeoffTable"></td>
        <td><input class="inp" data-cfilter="3" data-ctable="writeoffTable"></td>
        <td><input class="inp" data-cfilter="4" data-ctable="writeoffTable"></td><td></td></tr>
      <tr><th style="width:40px">Ред.</th><th style="width:110px">№ документа</th><th style="width:110px">Дата документа</th>
        <th style="width:230px">Доверенное лицо</th><th style="width:70px">Кол-во</th><th></th></tr>
    </thead><tbody>${rows}</tbody></table></div>
  </div>`;
}
/* ---- Списание: форма ---- */
function blankWriteoffEditScreen(){
  const w=S.blankWriteoff[S.selectedWriteoffIdx]; if(!w)return blankWriteoffListScreen();
  return `<div class="forms-sub">
    <div class="forms-subtitle muted">Операции с бланками: Списание</div>
    <div class="bdoc-body">
      <div class="panel-title">Документ</div>
      <div class="bdoc-cols"><div class="bdoc-col narrow">
        ${frow('№ документа',`<input class="inp" data-wfield="docNo" value="${esc(w.docNo)}">`)}
        ${frow('Дата документа',dateField('wdocdate',w.docDate).replace('data-field="wdocdate"','data-wfield="docDate"'))}
        ${frow('Доверенное лицо',`<input class="inp" data-wfield="trustee" value="${esc(w.trustee)}">`)}
        ${frow('Общее кол-во экз',`<div class="bdoc-count"><input class="inp" data-wfield="totalCount" value="${esc(w.totalCount)}"><button class="btn btn-icon" data-action="writeoff-sum" title="Суммировать количество">+</button></div>`)}
      </div></div>
      <div class="bdoc-actions">
        <button class="btn" data-action="writeoff-post">Списать</button>
        <button class="btn" data-action="writeoff-save">Сохранить</button>
        <button class="btn" data-action="writeoff-cancel">Отмена</button>
        <div class="sep"></div>${formsBackBtn()}
      </div>
      <div class="panel-title ops-title">Операции</div>
      ${blankOpsGrid(w.ops,'writeoff')}
    </div>
  </div>`;
}
/* ---- Прием от нижестоящей / Снятие с учета / Уничтожение ---- */
const BLANK_MOVES={
  accept:{title:'Операции с бланками: Прием от нижестоящей',arr:'blankAccept',idx:'selectedAcceptIdx',
    create:{docNo:'37',docDate:'',trustee:'',totalCount:'1',ops:[{blankType:'ЛПА',series:'ЛПА',numFrom:'',numTo:'',price:'',count:'1'}],locked:false},
    trusteeLabel:'Сдающее лицо',postLabel:'Принять',postMsg:'Бланки приняты'},
  deregister:{title:'Операции с бланками: Снятие с учета',arr:'blankDeregister',idx:'selectedDeregIdx',
    create:{docNo:'38',docDate:'',trustee:'',totalCount:'1',ops:[{blankType:'ЛПА',series:'ЛПА',numFrom:'',numTo:'',price:'',count:'1'}],locked:false},
    trusteeLabel:'Ответственное лицо',postLabel:'Снять с учета',postMsg:'Бланки сняты с учета'},
  destroy:{title:'Операции с бланками: Уничтожение',arr:'blankDestroy',idx:'selectedDestroyIdx',
    create:{docNo:'39',docDate:'',trustee:'',totalCount:'1',ops:[{blankType:'ЛПА',series:'ЛПА',numFrom:'',numTo:'',price:'',count:'1'}],locked:false},
    trusteeLabel:'Комиссия',postLabel:'Уничтожить',postMsg:'Бланки уничтожены'}
};
function blankMoveListScreen(kind){
  const cfg=BLANK_MOVES[kind]; const arr=S[cfg.arr]||(S[cfg.arr]=[]); const sel=S[cfg.idx]||0;
  const rows=arr.map((w,i)=>{const types=w.ops.map(o=>o.series+'('+o.count+')').join(',');
    return `<tr class="row${i===sel?' selected':''}" data-action="select-blankmove" data-kind="${kind}" data-idx="${i}" data-dblclick="edit-blankmove">
      <td class="ck">${w.locked?I.lock:I.edit}</td><td>${esc(w.docNo)}</td><td>${esc(w.docDate)}</td>
      <td>${esc(w.trustee)}</td><td>${esc(w.totalCount)}</td><td>${esc(types)}</td></tr>`;}).join('');
  return `<div class="forms-sub">
    <div class="forms-subtitle muted">${esc(cfg.title)}</div>
    <div class="toolbar">${viewSel()}
      <button class="btn btn-primary" data-action="create-blankmove" data-kind="${kind}">${I.create}Создать</button>
      <button class="btn" data-action="view-blankmove" data-kind="${kind}">${I.view}Просмотр</button>
      <button class="btn" data-action="delete-blankmove" data-kind="${kind}">${I.del}Удалить</button>
      <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
      <div class="sep"></div>${formsBackBtn()}</div>
    <div class="grid-wrap"><table class="grid" id="blankmoveTable"><thead>
      <tr class="cfilter-row"><td></td><td><input class="inp" data-cfilter="1" data-ctable="blankmoveTable"></td>
        <td><input class="inp" data-cfilter="2" data-ctable="blankmoveTable"></td>
        <td><input class="inp" data-cfilter="3" data-ctable="blankmoveTable"></td>
        <td><input class="inp" data-cfilter="4" data-ctable="blankmoveTable"></td><td></td></tr>
      <tr><th style="width:40px">Ред.</th><th style="width:110px">№ документа</th><th style="width:110px">Дата документа</th>
        <th style="width:230px">${esc(cfg.trusteeLabel)}</th><th style="width:70px">Кол-во</th><th></th></tr>
    </thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Документы не заведены — нажмите «Создать».</div>'}</div>
  </div>`;
}
function blankMoveEditScreen(kind){
  const cfg=BLANK_MOVES[kind]; const arr=S[cfg.arr]||[]; const w=arr[S[cfg.idx]];
  if(!w)return blankMoveListScreen(kind);
  return `<div class="forms-sub">
    <div class="forms-subtitle muted">${esc(cfg.title)}</div>
    <div class="bdoc-body">
      <div class="panel-title">Документ</div>
      <div class="bdoc-cols"><div class="bdoc-col narrow">
        ${frow('№ документа',`<input class="inp" data-bmfield="docNo" value="${esc(w.docNo)}">`)}
        ${frow('Дата документа',dateField('bmdocdate',w.docDate).replace('data-field="bmdocdate"','data-bmfield="docDate"'))}
        ${frow(cfg.trusteeLabel,`<input class="inp" data-bmfield="trustee" value="${esc(w.trustee)}">`)}
        ${frow('Общее кол-во экз',`<div class="bdoc-count"><input class="inp" data-bmfield="totalCount" value="${esc(w.totalCount)}"><button class="btn btn-icon" data-action="blankmove-sum" data-kind="${kind}" title="Суммировать">+</button></div>`)}
      </div></div>
      <div class="bdoc-actions">
        <button class="btn" data-action="blankmove-post" data-kind="${kind}">${esc(cfg.postLabel)}</button>
        <button class="btn" data-action="blankmove-save" data-kind="${kind}">Сохранить</button>
        <button class="btn" data-action="blankmove-cancel" data-kind="${kind}">Отмена</button>
        <div class="sep"></div>${formsBackBtn()}
      </div>
      <div class="panel-title ops-title">Операции</div>
      ${blankOpsGrid(w.ops,kind)}
    </div>
  </div>`;
}
/* ---- Операции (сетка строк бланков) ---- */
function curOps(ctx){
  if(ctx==='reg'){ const r=S.blankRegister[S.selectedRegIdx]; return r?r.ops:null; }
  if(ctx==='trans'){ const t=S.blankTransfer[S.selectedTransIdx]; return t?t.ops:null; }
  if(ctx==='writeoff'){ const w=S.blankWriteoff[S.selectedWriteoffIdx]; return w?w.ops:null; }
  const mv=BLANK_MOVES[ctx];
  if(mv){ const w=(S[mv.arr]||[])[S[mv.idx]]; return w?w.ops:null; }
  return null;
}
function blankOpsGrid(ops, ctx){
  const rows=ops.map((o,i)=>`<tr class="row${i===S.selectedOpIdx?' selected':''}" data-action="select-op" data-idx="${i}">
    <td>${sel('optype'+ctx+i,D.blankTypes,o.blankType,'op-sel',`data-opfield="blankType" data-opidx="${i}" data-opctx="${ctx}"`)}</td>
    <td><input class="inp op-inp" data-opfield="series" data-opidx="${i}" data-opctx="${ctx}" value="${esc(o.series)}"></td>
    <td><input class="inp op-inp" data-opfield="numFrom" data-opidx="${i}" data-opctx="${ctx}" value="${esc(o.numFrom)}"></td>
    <td><input class="inp op-inp" data-opfield="numTo" data-opidx="${i}" data-opctx="${ctx}" value="${esc(o.numTo)}"></td>
    <td><input class="inp op-inp" data-opfield="price" data-opidx="${i}" data-opctx="${ctx}" value="${esc(o.price)}"></td>
    <td><input class="inp op-inp" data-opfield="count" data-opidx="${i}" data-opctx="${ctx}" value="${esc(o.count)}"></td></tr>`).join('');
  return `<div class="ops-tabs">
      <a class="ops-tab" data-action="op-add" data-opctx="${ctx}">Добавить</a>
      <a class="ops-tab" data-action="op-del" data-opctx="${ctx}">Удалить</a>
      <a class="ops-tab" data-action="op-fill" data-opctx="${ctx}">Заполнить</a></div>
    <table class="grid ops-grid"><thead><tr><th>Вид бланка</th><th style="width:70px">Серия</th><th style="width:95px">Номер с</th>
      <th style="width:95px">Номер по</th><th style="width:85px">Цена 1 экз.</th><th style="width:75px">Кол-во</th></tr></thead><tbody>${rows}</tbody></table>`;
}
/* ---- Диалог: Просмотр бланка ---- */
function openBlankViewDlg(idx){
  const b=S.blanks[idx]; if(!b)return;
  $('#modalRoot').innerHTML=`<div class="overlay"><div class="dlg blankview-dlg">
    <div class="dlg-head"><div class="dlg-title">Просмотр бланка "${esc(b.series)} № ${esc(b.number)}"</div><div class="dlg-x" data-action="close-blank-view">✕</div></div>
    <div class="dlg-body">
      <div class="bv-cols">
        <div class="bv-col">
          ${kv('Тип лицензии',b.type)}${kv('Серия',b.series)}${kv('Номер',b.number)}${kv('Статус',b.status)}
        </div>
        <div class="bv-col">
          ${kv('Дата изм. статуса',b.statusDate)}${kv('Цена',b.price)}${kv('ОВД',b.ovd)}
        </div>
      </div>
      <a class="bv-details" data-action="blank-details">${I.chevD}Показать подробности</a>
      <div class="bv-more" id="bvMore" style="display:none">${kv('Подразделение',b.unit)}</div>
    </div>
    <div class="dlg-foot"><button class="btn" data-action="blank-ops-dlg" data-idx="${idx}">Операции по бланку</button>
      <button class="btn" data-action="close-blank-view">Закрыть</button></div>
  </div></div>`;
}
/* ---- Диалог: Операции по бланку ---- */
function openBlankOpsDlg(idx){
  const b=S.blanks[idx]; if(!b)return;
  $('#modalRoot').innerHTML=`<div class="overlay"><div class="dlg blankops-dlg">
    <div class="dlg-head"><div class="dlg-title">Операции по бланку "${esc(b.series)} № ${esc(b.number)}"</div><div class="dlg-x" data-action="close-blank-ops">✕</div></div>
    <div class="dlg-body">
      <div class="toolbar">${viewSel()}<button class="btn" data-action="view-blank-btn">${I.view}Посмотреть</button>
        <button class="btn btn-icon" title="Фильтр">${I.filter}</button><button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <table class="grid blankops-grid"><thead>
        <tr class="cfilter-row"><td><input class="inp"></td><td><input class="inp"></td><td><input class="inp"></td><td><input class="inp"></td><td><input class="inp"></td></tr>
        <tr><th style="width:160px">Тип</th><th>Передано из</th><th>Передано в</th><th style="width:90px">№ довер.</th><th style="width:90px">Дата дов.</th></tr>
      </thead><tbody>
        <tr class="row selected"><td>Постановка на учет</td><td></td><td></td><td></td><td></td></tr>
        <tr class="row"><td>Выдача в ниж. орган.</td><td></td><td></td><td></td><td></td></tr>
      </tbody></table>
    </div>
  </div></div>`;
}

/* ================= Модуль наградного оружия ================= */
function awardEntryScreen(){
  return `<div class="forms-page award-entry">
    <h2 class="forms-title">Модуль наградного оружия</h2>
    <div class="forms-links"><a class="form-link" data-action="award-enter">Вход в АРМ</a></div>
  </div>`;
}
function awardModuleScreen(){
  return `<div class="award-module">
    <div class="award-hdr">
      <div class="award-hdr-title">Наградное оружие</div>
      <div class="award-hdr-right">
        <span class="award-user-lbl">Имя пользователя:</span>&nbsp;<span class="award-user">${esc(S.user)}</span>
        <a class="award-home-link" data-action="award-exit">Главная</a>
        <span class="award-sep">|</span>
        <a class="award-home-link" data-action="award-help">Справка</a>
      </div>
    </div>
    <div class="award-tabs${(S.awardTab==='input'&&S.awardScreen==='card')?' hidden-tabs':''}">${D.awardTabs.map(t=>`<div class="award-tab${t.id===S.awardTab?' active':''}" data-action="award-tab" data-atab="${t.id}">${t.label}</div>`).join('')}</div>
    <div class="award-content">${awardMain()}</div>
  </div>`;
}
function awardHomeScreen(){
  return `<div class="award-landing"><h2>Наградное оружие</h2></div>`;
}
function awardMain(){
  if(S.awardTab==='input'){ if(S.awardScreen==='card')return awardCardScreen(); if(S.awardScreen==='list')return awardListScreen(); return awardHomeScreen(); }
  if(S.awardTab==='search') return awardSearchScreen();
  if(S.awardTab==='reports') return awardReportsScreen();
  if(S.awardTab==='exchange') return awardExchangeScreen();
  S.awardTab='input'; S.awardScreen='home';
  return `<div class="placeholder">${I.gear}<h2>${esc((D.awardTabs.find(t=>t.id===S.awardTab)||{}).label||'')}</h2>
    <p>Раздел недоступен — открыт «Ввод и редактирование».</p></div>`;
}
function awardReportsScreen(){
  const side=`<div class="award-side">${D.awardReportTabs.map(t=>`<div class="award-side-item${t.id===S.awardReportTab?' active':''}" data-action="award-rtab" data-rtab="${t.id}">${t.label}</div>`).join('')}</div>`;
  const main = S.awardReportTab==='period' ? awardPeriodReportScreen() : awardRegionReportScreen();
  return `<div class="award-search-wrap">${side}<div class="award-search-main">${main}</div></div>`;
}
function awardPeriodReportScreen(){
  const rows=S.awardReportSearched? D.awardSearchResults.map((r,i)=>`<tr class="row${i===S.selectedAwardReportIdx?' selected':''}" data-action="select-award-report" data-idx="${i}">
    <td>${esc(r.code)}</td><td>${esc(r.lastName)}</td><td>${esc(r.firstName)}</td><td>${esc(r.middleName)}</td><td>${esc(r.birthDate)}</td>
    <td>${esc(r.docNo)}</td><td>${esc(r.awardDate)}</td><td>${esc(r.weapon)}</td></tr>`).join('') : '';
  return `<div class="award-page">
    <div class="award-page-title">Отчет за период награждения</div>
    <div class="asp-row">
      <div class="award-search-panel">
        <div class="asp-head">${I.chevD}Задайте начальную и конечную дату периода</div>
        <div class="asp-body">
          <div class="frow"><div class="lbl"><span class="req">*</span>Дата награждения</div>
            ${dateField('awardRepFrom',S.awardReportFrom).replace('data-field="awardRepFrom"','data-field="awardRepFrom" data-rfield="from"')}
            <span class="dash">-</span>
            ${dateField('awardRepTo',S.awardReportTo).replace('data-field="awardRepTo"','data-field="awardRepTo" data-rfield="to"')}
          </div>
        </div>
      </div>
      <div class="asp-right">
        <span class="asp-req">* Обязательный</span>
        <div class="asp-actions"><button class="btn" data-action="award-report-search">Поиск</button>
          <button class="btn" data-action="award-report-reset">Сброс</button></div>
      </div>
    </div>
    ${S.awardReportSearched?`<div class="award-found">Найдено: 1564</div>
    <div class="toolbar">${viewSel()}
      <button class="btn" data-action="award-export">${I.doc}Экспорт данных</button>
      <button class="btn" data-action="edit-award-btn">${I.edit}Редактировать</button>
      <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
    <div class="grid-wrap"><table class="grid award-search-grid" id="awardReportTable"><thead>
      <tr class="cfilter-row">
        <td><input class="inp" data-cfilter="0" data-ctable="awardReportTable"></td>
        <td><input class="inp" data-cfilter="1" data-ctable="awardReportTable"></td>
        <td><input class="inp" data-cfilter="2" data-ctable="awardReportTable"></td>
        <td><input class="inp" data-cfilter="3" data-ctable="awardReportTable"></td>
        <td><input class="inp" data-cfilter="4" data-ctable="awardReportTable"></td>
        <td><input class="inp" data-cfilter="5" data-ctable="awardReportTable"></td>
        <td><input class="inp" data-cfilter="6" data-ctable="awardReportTable"></td>
        <td><input class="inp" data-cfilter="7" data-ctable="awardReportTable"></td></tr>
      <tr><th style="width:70px">Код</th><th style="width:130px">Фамилия</th><th style="width:110px">Имя</th><th style="width:150px">Отчество</th>
        <th style="width:110px">Дата рождения</th><th style="width:110px">Номер нагр. документа</th><th style="width:110px">Дата награждения</th><th>Модель оружия</th></tr>
    </thead><tbody>${rows}</tbody></table></div>`:''}
  </div>`;
}
function awardExchangeScreen(){
  const side=`<div class="award-side">${D.awardExchangeTabs.map(t=>`<div class="award-side-item active" data-action="award-etab" data-etab="${t.id}">${t.label}</div>`).join('')}</div>`;
  const main=`<div class="award-page award-exchange">
    <div class="award-page-title">Импортирование данных</div>
    <div class="award-import-box"><button class="btn btn-primary" data-action="award-do-import">${I.create}Выполнить импорт</button></div>
    ${S.awardImported?'<div class="award-import-result">Результат: Добавлено=1. Уже есть в БД=163. Не добавлено=0</div>':''}
  </div>`;
  return `<div class="award-search-wrap">${side}<div class="award-search-main">${main}</div></div>`;
}
function awardListScreen(){
  const aw=S.awSnap;
  const aAll=S.awardPersons.filter(p=>(!aw.code||String(p.code).toLowerCase().includes(aw.code.toLowerCase()))
    &&(!aw.lastName||String(p.lastName).toLowerCase().includes(aw.lastName.toLowerCase()))
    &&(!aw.firstName||String(p.firstName).toLowerCase().includes(aw.firstName.toLowerCase())));
  const rows=pageSlice(aAll,'award').map(p=>{const i=S.awardPersons.indexOf(p);
    return `<tr class="row${i===S.selectedAwardIdx?' selected':''}" data-action="select-award" data-idx="${i}" data-dblclick="edit-award">
    <td>${esc(p.code)}</td><td>${esc(p.lastName)}</td><td>${esc(p.firstName)}</td><td>${esc(p.middleName)}</td><td>${esc(p.birthDate)}</td></tr>`;}).join('');
  return `<div class="award-page">
    <div class="award-page-title">Награжденные лица</div>
    <div class="award-found">Найдено: ${aAll.length}</div>
    <div class="toolbar">${viewSel()}
      <button class="btn btn-primary" data-action="create-award">${I.create}Создать</button>
      <button class="btn" data-action="edit-award-btn">${I.edit}Редактировать</button>
      <button class="btn" data-action="delete-award">${I.del}Удалить</button>
      <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
    <div class="grid-wrap"><table class="grid award-grid" id="awardTable"><thead>
      <tr class="cfilter-row">
        <td><input class="inp" data-awfilter="code" value="${esc(aw.code||'')}"></td>
        <td><input class="inp" data-awfilter="lastName" value="${esc(aw.lastName||'')}"></td>
        <td><input class="inp" data-awfilter="firstName" value="${esc(aw.firstName||'')}"></td>
        <td><input class="inp" data-awfilter="middleName"></td>
        <td><input class="inp" data-awfilter="birthDate"></td></tr>
      <tr><th style="width:90px">Код</th><th style="width:170px">Фамилия</th><th style="width:160px">Имя</th><th style="width:180px">Отчество</th><th style="width:130px">Дата рождения</th></tr>
    </thead><tbody>${rows}</tbody></table>${listPager(aAll.length,'award')}</div>
  </div>`;
}
function awardCardScreen(){
  const p=S.awardPersons[S.selectedAwardIdx]; if(!p)return awardListScreen();
  return `<div class="award-page">
    <div class="award-card-head">
      <div class="award-card-title">${I.edit}Карточка награжденного лица</div>
      <div class="form-tools">
        <button class="btn" data-action="award-save">${I.save}Сохранить</button>
        <button class="btn" data-action="award-card-exit">Выход</button></div></div>
    <div class="award-panel">
      <div class="panel-title">Награжденное лицо [${esc(p.code)}]</div>
      <div class="award-cols">
        <div class="award-col">
          ${frow('Фамилия',`<input class="inp" data-awfield="lastName" value="${esc(p.lastName)}">`,true)}
          ${frow('Имя',`<input class="inp" data-awfield="firstName" value="${esc(p.firstName)}">`,true)}
          ${frow('Отчество',`<input class="inp" data-awfield="middleName" value="${esc(p.middleName)}">`)}
          ${frow('Дата рождения',dateField('awbirth',p.birthDate).replace('data-field="awbirth"','data-awfield="birthDate"'))}
        </div>
        <div class="award-col">
          ${frow('Регион',sel('awregion',D.awardRegions,p.region||'','','data-awfield="region"'),true)}
          ${frow('Место работы',`<input class="inp" data-awfield="workPlace" value="${esc(p.workPlace)}">`)}
          ${frow('Должность',`<input class="inp" data-awfield="position" value="${esc(p.position)}">`)}
          ${frow('Категория',sel('awcat',D.awardCategories,p.category||'','','data-awfield="category"'),true)}
        </div>
      </div>
    </div>
    <div class="award-panel">
      <div class="panel-title">Документы о награждении</div>
      <div class="award-cols"><div class="award-col"></div><div class="award-col">
        ${frow('Тип документа',sel('awdoctype',D.awardDocTypes,p.docType||'','','data-awfield="docType"'))}
        ${frow('Номер',`<input class="inp" data-awfield="docNo" value="${esc(p.docNo)}">`)}
        ${frow('Дата',dateField('awdocdate',p.docDate).replace('data-field="awdocdate"','data-awfield="docDate"'))}
        ${frow('Кто подписал',`<input class="inp" data-awfield="signedBy" value="${esc(p.signedBy)}">`)}
        ${frow('Кто наградил',sel('awagency',D.awardAgencies,p.agency||'','','data-awfield="agency"'),true)}
      </div></div>
    </div>
    <div class="award-panel">
      <div class="panel-title">Разрешение</div>
      <div class="award-cols"><div class="award-col"></div><div class="award-col">
        ${frow('Дата выдачи разрешения',dateField('awpermdate',p.permitDate).replace('data-field="awpermdate"','data-awfield="permitDate"'))}
        ${frow('Серия',`<input class="inp" data-awfield="permitSeries" value="${esc(p.permitSeries)}">`)}
        ${frow('Номер',`<input class="inp" data-awfield="permitNo" value="${esc(p.permitNo)}">`)}
      </div></div>
    </div>
  </div>`;
}
function awardSearchScreen(){
  const side=`<div class="award-side">${D.awardSearchTabs.map(t=>`<div class="award-side-item${t.id===S.awardSearchTab?' active':''}" data-action="award-stab" data-stab="${t.id}">${t.label}</div>`).join('')}</div>`;
  const main=S.awardSearchTab==='agency'? awardAgencySearchScreen() : awardAltSearchScreen(S.awardSearchTab);
  return `<div class="award-search-wrap">${side}<div class="award-search-main">${main}</div></div>`;
}
/* Универсальный поиск наградного оружия: по оружию / по приказу / произвольный (инкремент 33) */
function awardAltSearchScreen(kind){
  const cfg={
    weapon:{title:'Поиск по оружию',head:'Укажите модель или номер оружия',
      fields:[{k:'model',label:'Модель оружия'},{k:'series',label:'Серия'},{k:'no',label:'Номер'}]},
    order:{title:'Поиск по номеру приказа',head:'Укажите номер и дату приказа о награждении',
      fields:[{k:'orderNo',label:'Номер приказа'},{k:'orderDate',label:'Дата приказа',type:'date'}]},
    free:{title:'Произвольный поиск',head:'Задайте любые известные реквизиты',
      fields:[{k:'lastName',label:'Фамилия'},{k:'firstName',label:'Имя'},{k:'birthDate',label:'Дата рождения',type:'date'},
        {k:'docNo',label:'Наградной документ'},{k:'weapon',label:'Оружие'}]}
  }[kind]||{title:'Поиск',head:'',fields:[]};
  if(!S.awAltValues)S.awAltValues={};
  const v=S.awAltValues;
  const data=(D.awardSearchResults||[]).filter(r=>cfg.fields.every(f=>{
    const q=(v[f.k]||'').trim().toLowerCase(); if(!q)return true;
    return String(r[f.k]!==undefined?r[f.k]:(r.weapon||'')).toLowerCase().includes(q);
  }));
  const rows=S.awAltSearched? data.map((r,i)=>`<tr class="row${i===S.selectedAwardSearchIdx?' selected':''}" data-action="select-award-search" data-idx="${i}">
    <td>${esc(r.code)}</td><td>${esc(r.lastName)}</td><td>${esc(r.firstName)}</td><td>${esc(r.middleName)}</td>
    <td>${esc(r.birthDate)}</td><td>${esc(r.docNo)}</td><td>${esc(r.awardDate)}</td><td>${esc(r.weapon)}</td></tr>`).join('') : '';
  return `<div class="award-page">
    <div class="award-page-title">${esc(cfg.title)}</div>
    <div class="asp-row">
      <div class="award-search-panel">
        <div class="asp-head">${I.chevD}${esc(cfg.head)}</div>
        <div class="asp-body">${cfg.fields.map(f=>frow(f.label,
          `<input class="inp" data-awalt="${f.k}" value="${esc(v[f.k]||'')}" placeholder="${f.type==='date'?'дд.мм.гггг':''}">`,false)).join('')}
        </div>
        <div class="asp-actions">
          <button class="btn btn-primary" data-action="award-alt-run" data-kind="${kind}">Поиск</button>
          <button class="btn" data-action="award-alt-reset" data-kind="${kind}">Сброс</button>
        </div>
      </div>
    </div>
    ${S.awAltSearched?`<div class="award-found">Найдено записей: ${data.length}</div>
      <table class="grid" id="awardSearchTable"><thead><tr><th style="width:70px">Код</th><th>Фамилия</th><th>Имя</th>
        <th>Отчество</th><th style="width:110px">Дата рожд.</th><th style="width:130px">Наградной документ</th>
        <th style="width:110px">Дата нагр.</th><th>Модель оружия</th></tr></thead><tbody>${rows}</tbody></table>`:''}
  </div>`;
}
/* Отчет наградного оружия по региону (инкремент 33) */
function awardRegionReportScreen(){
  const ad=(D.awardSearchResults||[]).map((r,i)=>({...r,region:(D.awardRegions||['Центральный'])[i%(D.awardRegions||['Центральный']).length]}));
  const groups={};
  ad.forEach(r=>{ groups[r.region]=groups[r.region]||[]; groups[r.region].push(r); });
  const rows=Object.keys(groups).map(rg=>`<tr class="eg-reg-tr"><td colspan="4"><b>${esc(rg)}</b> <span class="mgr-num">(${groups[rg].length})</span></td></tr>
    ${groups[rg].map(r=>`<tr><td>${esc(r.lastName)} ${esc(r.firstName)} ${esc(r.middleName)}</td>
      <td>${esc(r.docNo)}</td><td style="width:110px">${esc(r.awardDate)}</td><td>${esc(r.weapon)}</td></tr>`).join('')}`).join('');
  return `<div class="award-page">
    <div class="award-page-title">Отчет по региону</div>
    <div class="award-found">Всего награждений: ${ad.length}</div>
    <table class="grid" id="awardReportRegionTable"><thead><tr><th>Награждённый</th><th style="width:150px">Документ</th>
      <th style="width:110px">Дата награждения</th><th>Оружие</th></tr></thead><tbody>${rows}</tbody></table>
  </div>`;
}
function awardHelpDlg(){
  formDlg('Справка: наградное оружие',[
    {k:'theme',label:'Раздел справки',type:'select',value:'Общие сведения',
      options:['Общие сведения','Ввод и редактирование','Поиск','Отчеты','Обмен данными']}
  ],v=>{
    const texts={
      'Общие сведения':'Модуль «Наградное оружие» ведёт учёт награждений граждан оружием, патронами и холодным оружием. Доступны ввод и редактирование записей, четыре вида поиска и два вида отчётов.',
      'Ввод и редактирование':'Вкладка «Ввод и редактирование» содержит реестр награждённых. Двойной щелчок открывает карточку, кнопка «Создать» заводит новую запись.',
      'Поиск':'Доступны поиски по оружию, по ведомству (кто наградил), по номеру приказа и произвольный поиск по любым реквизитам.',
      'Отчеты':'Отчёты формируются за период награждения и по региону. В отчёте по региону записи группируются по субъекту РФ.',
      'Обмен данными':'Раздел «Обмен данными» служит для загрузки и выгрузки пакетов наградного оружия.'
    };
    infoDlg('Справка — '+v.theme, texts[v.theme]||'');
  });
}
function awardAgencySearchScreen(){
  const rows=S.awardSearched? D.awardSearchResults.map((r,i)=>`<tr class="row${i===S.selectedAwardSearchIdx?' selected':''}" data-action="select-award-search" data-idx="${i}">
    <td>${esc(r.code)}</td><td>${esc(r.lastName)}</td><td>${esc(r.firstName)}</td><td>${esc(r.middleName)}</td><td>${esc(r.birthDate)}</td>
    <td>${esc(r.docNo)}</td><td>${esc(r.awardDate)}</td><td>${esc(r.weapon)}</td></tr>`).join('') : '';
  return `<div class="award-page">
    <div class="award-page-title">Поиск по ведомству</div>
    <div class="asp-row">
      <div class="award-search-panel">
        <div class="asp-head">${I.chevD}Укажите ведомство, должностное лицо, издавшее приказ (постановление)</div>
        <div class="asp-body">
          ${frow('Кто наградил',sel('awardAgency',D.awardAgencies,S.awardAgency,'',''),true)}
        </div>
      </div>
      <div class="asp-right">
        <span class="asp-req">* Обязательный</span>
        <div class="asp-actions"><button class="btn" data-action="award-do-search">Поиск</button>
          <button class="btn" data-action="award-search-reset">Сброс</button></div>
      </div>
    </div>
    ${S.awardSearched?`<div class="award-found">Найдено: 1564</div>
    <div class="toolbar">${viewSel()}
      <button class="btn" data-action="award-export">${I.doc}Экспорт данных</button>
      <button class="btn" data-action="edit-award-btn">${I.edit}Редактировать</button>
      <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
    <div class="grid-wrap"><table class="grid award-search-grid" id="awardSearchTable"><thead>
      <tr class="cfilter-row">
        <td><input class="inp" data-cfilter="0" data-ctable="awardSearchTable"></td>
        <td><input class="inp" data-cfilter="1" data-ctable="awardSearchTable"></td>
        <td><input class="inp" data-cfilter="2" data-ctable="awardSearchTable"></td>
        <td><input class="inp" data-cfilter="3" data-ctable="awardSearchTable"></td>
        <td><input class="inp" data-cfilter="4" data-ctable="awardSearchTable"></td>
        <td><input class="inp" data-cfilter="5" data-ctable="awardSearchTable"></td>
        <td><input class="inp" data-cfilter="6" data-ctable="awardSearchTable"></td>
        <td><input class="inp" data-cfilter="7" data-ctable="awardSearchTable"></td></tr>
      <tr><th style="width:70px">Код</th><th style="width:130px">Фамилия</th><th style="width:110px">Имя</th><th style="width:150px">Отчество</th>
        <th style="width:110px">Дата рождения</th><th style="width:110px">Номер нагр. документа</th><th style="width:110px">Дата награждения</th><th>Модель оружия</th></tr>
    </thead><tbody>${rows}</tbody></table></div>`:''}
  </div>`;
}

/* ---- Диалоги поиска: реестры (инкр. 15) ---- */
function openObjectSearch(){
  const root=$('#modalRoot');
  root.innerHTML=`<div class="overlay" data-action="objsearch-overlay"><div class="dlg search-dlg objsearch-dlg">
    <div class="dlg-head"><div class="dlg-title">Поиск</div><div class="dlg-x" data-action="close-search">✕</div></div>
    <div class="dlg-body">
      <div class="search-collapse"><div class="collapse-btn" data-action="toggle-search-body">${I.chevD}</div></div>
      <div id="searchBody">
        <div class="match-row"><div class="lbl">Совпадение</div>
          <label class="chk"><input type="radio" name="omatch" value="all" checked>Все</label>
          <label class="chk"><input type="radio" name="omatch" value="any">Любой</label>
          <a class="adv-link" data-action="obj-search-adv">Расширенный</a></div>
        <div class="srow"><div class="lbl">Адрес</div><input class="inp" data-objfield="addr" placeholder="ул. Арбат"></div>
        <div class="srow"><div class="lbl">Наименование объекта</div><input class="inp" data-objfield="obj" placeholder="Финанс групп"></div>
        <div class="srow"><div class="lbl">Наименование юр. лица</div><input class="inp" data-objfield="legal"></div>
      </div>
    </div>
    <div class="dlg-foot">
      <button class="btn" data-action="obj-do-search">Поиск</button>
      <button class="btn" data-action="obj-search-reset">Сброс</button>
    </div>
  </div></div>`;
}
function openLicRegistrySearch(){
  const root=$('#modalRoot');
  root.innerHTML=`<div class="overlay" data-action="licsearch-overlay"><div class="dlg licsearch-dlg">
    <div class="dlg-head"><div class="dlg-title">Реестр лицензий</div><div class="dlg-x" data-action="close-search">✕</div></div>
    <div class="dlg-body">
      <div class="lic-search-top">
        <span class="lic-stab active" data-action="lic-stab" data-stab="search">Поиск</span>
        <span class="lic-stab" data-action="lic-stab" data-stab="adv">Расширенный</span>
        <span class="lic-spacer"></span>
        <span class="mgr-lbl">Сохраненный поиск</span>
        ${sel('licSaved',['ActEntPersonVOCriteria','ActEntOrgVOCriteria'],'ActEntPersonVOCriteria')}
      </div>
      <div class="match-row"><div class="lbl">Совпадение</div>
        <label class="chk"><input type="radio" name="lmatch" value="all" checked>Все</label>
        <label class="chk"><input type="radio" name="lmatch" value="any">Любой</label></div>
      <div class="srow"><div class="lbl">Номер лицензии</div><input class="inp" data-licfield="no" value="0500000000001"></div>
      <div class="srow"><div class="lbl">Статус лицензии</div>${sel('licStatusSel',D.licenseStatuses,'Возобновлена','','')}</div>
      <div class="srow"><div class="lbl">Дата выдачи лицензии</div>
        ${dateField('licFrom',S.licenseFrom).replace('data-field="licFrom"','data-licfield="from"')}
        <span class="dash">-</span>
        ${dateField('licTo',S.licenseTo).replace('data-field="licTo"','data-licfield="to"')}</div>
      <div class="srow"><div class="lbl">Тип лицензии</div>${sel('licTypeSel',D.licenseTypes,'Все','','')}</div>
    </div>
    <div class="dlg-foot">
      <button class="btn" data-action="lic-do-search">Поиск</button>
      <button class="btn" data-action="lic-search-reset">Сброс</button>
      <button class="btn" data-action="lic-search-save">Сохранить...</button>
    </div>
  </div></div>`;
}

/* ================= Инкремент 16: ЕПГУ / Общий реестр / Базовые ГИР ================= */
function epguShell(title, body, right){
  return `<div class="epgu-shell">
    <div class="epgu-hdr">
      <div class="epgu-logo-wrap"><div class="epgu-logo">${I.quick}</div>
        <div class="epgu-logo-txt"><span>ЭЛЕКТРОННОЕ</span><span>ПРАВИТЕЛЬСТВО</span><span class="epgu-logo-red">ГОСУСЛУГИ</span></div></div>
      <div class="epgu-title">${esc(title)}</div>
      <div class="epgu-user">${esc(S.user)} <a class="epgu-back-link" data-action="apps-menu-back" title="В приложения">← Приложения</a></div>
    </div>
    ${body}</div>`;
}
function epguRowsFiltered(){
  const q=(S.epguSearch||'').trim().toLowerCase();
  return D.epguRequests.filter(r=>{
    if(S.epguFilterApplied && S.epguHideDone && r[8]==='Исполнено') return false;
    if(!q) return true;
    return r.join(' ').toLowerCase().includes(q);
  });
}
function epguAppsScreen(){
  const rows=epguRowsFiltered();
  const tbody=rows.map(r=>{
    const realIdx=D.epguRequests.indexOf(r);
    return `<tr class="row epgu-row${realIdx===S.epguReqIdx?' selected':''}${r[8]==='Исполнено'?' done':''}" data-action="select-epgu" data-idx="${realIdx}" data-dblclick="open-epgu-card">
      <td class="epgu-doc">${I.doc}</td><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td>
      <td>${esc(r[4])}</td><td>${esc(r[5])}</td><td>${esc(r[6])}</td><td class="epgu-clip">${esc(r[7])}</td>
      <td>${esc(r[8])}</td><td>${esc(r[9])}</td><td class="epgu-emp-cell">${esc(r[10])}</td></tr>`;
  }).join('');
  const body=`<div class="epgu-content">
    <div class="epgu-inner-tabs"><div class="epgu-itab active" data-action="epgu-itab" data-tab="apps">Заявки</div>
      <div class="epgu-itab" data-action="epgu-itab" data-tab="stats">Статистика</div></div>
    <div class="epgu-toolbar">
      ${viewSel()}
      <button class="btn btn-icon" title="Поиск" data-action="epgu-open-search">${I.search}</button>
      ${S.epguSearch?`<span class="epgu-search-chip">Фильтр: ${esc(S.epguSearch)} <a data-action="epgu-clear-search">✕</a></span>`:''}
      <label class="chk">Скрывать исполненные <input type="checkbox" data-action="epgu-hide-done" ${S.epguHideDone?'checked':''}></label>
      <span class="epgu-sep"></span>
      <a class="epgu-act-icon green" data-action="epgu-apply" title="Применить фильтр">${I.check}</a><span class="epgu-act">Применить фильтр</span>
      <a class="epgu-act-icon red" data-action="epgu-clear" title="Очистить фильтр">${I.cancel}</a><span class="epgu-act">Очистить фильтр</span>
      <button class="btn btn-icon" title="Экспорт" data-action="epgu-export">${I.doc}</button>
    </div>
    <div class="grid-wrap"><table class="grid epgu-grid" id="epguTable"><thead>
      <tr class="cfilter-row">
        <td></td><td><input class="inp" data-cfilter="1" data-ctable="epguTable"></td><td><input class="inp" data-cfilter="2" data-ctable="epguTable"></td>
        <td><input class="inp" data-cfilter="3" data-ctable="epguTable"></td><td><input class="inp" data-cfilter="4" data-ctable="epguTable"></td>
        <td><input class="inp" data-cfilter="5" data-ctable="epguTable"></td><td><input class="inp" data-cfilter="6" data-ctable="epguTable"></td>
        <td><select class="inp" data-cfilter="7" data-ctable="epguTable"><option value=""></option><option>ЛНА</option><option>РОХА</option><option>УПО</option><option>НК</option></select></td>
        <td><input class="inp" data-cfilter="8" data-ctable="epguTable"></td><td><input class="inp" data-cfilter="9" data-ctable="epguTable"></td>
        <td><input class="inp" data-cfilter="10" data-ctable="epguTable"></td><td></td></tr>
      <tr><th class="epgu-th-doc"></th><th style="width:100px">Номер заявки</th><th style="width:130px">Дата заявки</th>
        <th style="width:120px">Фамилия</th><th style="width:110px">Имя</th><th style="width:120px">Отчество</th>
        <th style="width:110px">Дата рождения</th><th style="width:90px">Тип лицензии</th><th style="width:140px">Действие</th>
        <th style="width:120px">Статус заявки</th><th style="width:210px">Подразделение МВД</th><th style="width:40px"></th></tr>
    </thead><tbody>${tbody}</tbody></table>
    ${rows.length?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>
  </div>`;
  return epguShell('Реестр заявок с ЕПГУ', body);
}
function epguStatsScreen(){
  const body=`<div class="epgu-content">
    <div class="epgu-inner-tabs"><div class="epgu-itab" data-action="epgu-itab" data-tab="apps">Заявки</div>
      <div class="epgu-itab active" data-action="epgu-itab" data-tab="stats">Статистика</div></div>
    <div class="epgu-stat-title">Контроль обработки обращений за госуслугами</div>
    <div class="epgu-toolbar epgu-stat-toolbar">
      <span class="req">*</span><span class="mgr-lbl">С</span>
      ${dateField('epguFrom',S.epguFrom).replace('data-field="epguFrom"','data-field="epguFrom" data-epguper="from"')}
      <span class="req">*</span><span class="mgr-lbl">По</span>
      ${dateField('epguTo',S.epguTo).replace('data-field="epguTo"','data-field="epguTo" data-epguper="to"')}
      <button class="btn" data-action="epgu-stat-run">Выполнить</button>
      <button class="btn" data-action="epgu-stat-export">Экспорт в Excel</button>
    </div>
    <div class="epgu-stat-sub">Контроль обработки обращений за госуслугами</div>
    <div class="epgu-stat-tabs">${D.epguStatTabs.map(t=>`<div class="epgu-stab${t.id===S.epguStatsTab?' active':''}" data-action="epgu-stat-tab" data-stab="${t.id}">${t.label}</div>`).join('')}</div>
    ${S.epguStatsTab==='total'?`<table class="epgu-stat-table" id="epguStatTable"><thead><tr><th></th><th>Количество заявок</th></tr></thead>
      <tbody>${D.epguStats.map(s=>`<tr><td>${esc(s.status)}</td><td class="mgr-num">${s.count}</td></tr>`).join('')}</tbody></table>`
      : epguRegionStatsHtml(S.epguStatsTab)}
  </div>`;
  return epguShell('Контроль обработки обращений за госуслугами', body);
}
/* Статистика ЕПГУ по регионам (территориальным органам) и типам заявок (инкремент 33) */
function epguRegionStatsHtml(mode){
  const reqs=(D.epguRequests||[]).map((r,i)=>({r,i}));
  /* в демо-данных подразделение одно, поэтому территориальный орган заявки
     определяется детерминированно по номеру заявки — отчёт остаётся наглядным */
  const REGIONS=['Московская область','г. Москва','Тверская область','Рязанская область',
    'Тульская область','Калужская область','Владимирская область','Ярославская область'];
  const regionOf=x=>REGIONS[x.i%REGIONS.length];
  const typeOf=x=>x.r[6]||'Прочее';
  const doneOf=x=>String(x.r[8]||'').toLowerCase().indexOf('исполн')>=0;
  const regions=[...new Set(reqs.map(r=>regionOf(r)))];
  if(mode==='regtypes'){
    const types=[...new Set(reqs.map(typeOf))].sort();
    const head=`<tr><th style="width:300px">Территориальный орган / тип лицензии</th>${types.map(t=>`<th>${esc(t)}</th>`).join('')}<th>Итого</th></tr>`;
    const body=regions.map(rg=>{ const rr=reqs.filter(r=>regionOf(r)===rg);
      return `<tr><td>${esc(rg)}</td>${types.map(t=>`<td class="mgr-num">${rr.filter(r=>typeOf(r)===t).length||''}</td>`).join('')}
        <td class="mgr-num"><b>${rr.length}</b></td></tr>`;}).join('');
    const tot=reqs.length;
    return `<table class="epgu-stat-table" id="epguStatTable"><thead>${head}</thead><tbody>${body}
      <tr class="eg-total"><td><b>Итого</b></td>${types.map(t=>`<td class="mgr-num"><b>${reqs.filter(r=>typeOf(r)===t).length}</b></td>`).join('')}
        <td class="mgr-num"><b>${tot}</b></td></tr></tbody></table>`;
  }
  const rows=regions.map(rg=>{ const rr=reqs.filter(r=>regionOf(r)===rg); const done=rr.filter(doneOf).length;
    return `<tr><td>${esc(rg)}</td><td class="mgr-num">${rr.length}</td>
      <td class="mgr-num">${done}</td><td class="mgr-num">${rr.length-done}</td></tr>`;}).join('');
  const tot=reqs.length, doneAll=reqs.filter(doneOf).length;
  return `<table class="epgu-stat-table" id="epguStatTable"><thead>
      <tr><th>Территориальный орган</th><th>Количество заявок</th><th>Рассмотрено</th><th>В работе</th></tr></thead>
    <tbody>${rows}
      <tr class="eg-total"><td><b>Итого</b></td><td class="mgr-num"><b>${tot}</b></td>
        <td class="mgr-num"><b>${doneAll}</b></td><td class="mgr-num"><b>${tot-doneAll}</b></td></tr>
    </tbody></table>`;
}
function epguCardScreen(){
  const c=D.epguRequestCard;
  const tab=S.epguCardTab;
  const kvRows=(pairs)=>`<table class="epgu-kv">${pairs.map(([k,v])=>`<tr><td class="k">${esc(k)}</td><td>${esc(v)||'&nbsp;'}</td></tr>`).join('')}</table>`;
  let tabBody='';
  if(tab==='summary'){
    tabBody=`<div class="epgu-card-cols">
      <div class="epgu-card-col">${kvRows([['Тип заявителя',c.applicantType],['Фамилия (Наименование для ЮЛ) заявителя',c.lastName],
        ['Имя заявителя',c.firstName],['Отчество заявителя',c.middleName],['Дата рождения заявителя',c.birthDate]])}</div>
      <div class="epgu-card-col">${kvRows([['РТГ. Описание транспорта',c.rpgTransport],
        ['Состоял ли заявитель на учете в органах здравоохранения по поводу псих., алког., нарк. ?',c.registeredInHealth],
        ['Увольнялся ли заявитель по компрометирующим основаниям?',c.dismissedPsych]])}</div>
    </div>`;
  } else if(tab==='addr'){
    tabBody=`<div class="epgu-card-cols"><div class="epgu-card-col">${kvRows([['Регион','МОСКОВСКАЯ ОБЛ.'],['Район',''],['Населенный пункт','Г. МОСКВА'],['Улица','ул. Арбат'],['Дом','12'],['Корпус',''],['Квартира','45']])}</div>
      <div class="epgu-card-col">${kvRows([['Тип адреса','Регистрация'],['Индекс','119002'],['Телефон',''],['Дата регистрации','11.03.2014']])}</div></div>`;
  } else if(tab==='docs'){
    tabBody=`<div class="epgu-card-cols"><div class="epgu-card-col">${kvRows([['Документ, удостоверяющий личность','Паспорт гражданина России'],['Серия','45 12'],['Номер','345678'],['Кем выдан','ОВД Арбат'],['Дата выдачи','12.05.2004']])}</div>
      <div class="epgu-card-col">${kvRows([['ИНН',''],['СНИЛС',''],['Документ об образовании',''],['Медицинская справка','Серия МС № 123456']])}</div></div>`;
  } else if(tab==='weapon'){
    tabBody=`<div class="epgu-card-cols"><div class="epgu-card-col">${kvRows([['Вид оружия','Охотничье гладкоствольное'],['Модель','ТОЗ-34'],['Калибр','12/70'],['Серия/номер','ТГ 4567'],['Год выпуска','2013']])}</div>
      <div class="epgu-card-col">${kvRows([['Цель приобретения оружия','Охота'],['Количество','1'],['Магазин','ООО "ОХОТНИК"']])}</div></div>`;
  } else {
    tabBody=`<table class="grid epgu-files"><thead><tr><th style="width:60px">№</th><th>Наименование файла</th><th style="width:120px">Размер</th><th style="width:160px">Дата</th></tr></thead>
      <tbody><tr><td>1</td><td>zayavlenie.pdf</td><td>245 Кб</td><td>11.03.2014</td></tr>
      <tr><td>2</td><td>pasport.pdf</td><td>1,2 Мб</td><td>11.03.2014</td></tr></tbody></table>`;
  }
  const tabs=[['summary','Сводная информация по заявке'],['addr','Дополнительные сведения об адресах'],
    ['docs','Дополнительные сведения о документах'],['weapon','Дополнительные сведения об оружии'],['files','Прикрепленные файлы']];
  const body=`<div class="epgu-card">
    <div class="epgu-card-tools">
      <button class="btn" data-action="epgu-card-accept">${I.check}Принято ведомством</button>
      <button class="btn" data-action="epgu-card-refuse">${I.cancel}Отказано</button>
      <button class="btn btn-primary" data-action="epgu-card-back">${I.back}Возврат</button>
    </div>
    <div class="epgu-card-head">
      <div class="epgu-card-no">Номер заявки: <b>${esc(c.no)}</b></div>
      <div class="epgu-card-svc">Услуга: ${esc(c.service)}</div>
      <div class="epgu-card-proc">Процедура: ${esc(c.procedure)}</div>
      <div class="epgu-card-meta">Дата заявки&nbsp;&nbsp;${esc(c.date)}&nbsp;&nbsp;&nbsp;&nbsp;Статус: ${esc(c.status)}</div>
    </div>
    <div class="epgu-card-tabs">${tabs.map(([id,l])=>`<div class="epgu-ctab${id===tab?' active':''}" data-action="epgu-card-tab" data-ctab="${id}">${l}</div>`).join('')}</div>
    <div class="epgu-card-body">${tabBody}</div>
  </div>`;
  return epguShell('Реестр заявок с ЕПГУ', body);
}
function epguEmployeeDlg(){
  const dlg=S.epguEmpDlg;
  return `<div class="overlay" data-action="epgu-emp-overlay"><div class="dlg epgu-emp-dlg">
    <div class="dlg-head"><div class="dlg-title">Выбор Сотрудника МВД</div></div>
    <div class="dlg-body">
      ${frow('Подразделение МВД',sel('epguEmpDept',D.epguDepartments,D.epguDepartments[S.epguEmpDept],'',''))}
      ${frow('Сотрудник',sel('epguEmpSel',D.epguEmployees,S.epguEmp,'',''))}
    </div>
    <div class="dlg-foot">
      <button class="btn" data-action="epgu-emp-cancel">Отмена</button>
      <button class="btn btn-primary" data-action="epgu-emp-save">Сохранить</button>
    </div>
  </div></div>`;
}
function epguScreen(){
  const main = S.appsMenuScreen==='epgu-card' ? epguCardScreen()
    : (S.epguTab==='stats' ? epguStatsScreen() : epguAppsScreen());
  return main + (S.epguEmpDlg!==null? epguEmployeeDlg() : '');
}

/* ================= Инкремент 17: вкладка Поиск ================= */
function searchTabScreen(){
  const side=`<div class="side side-wide">${D.searchSections.map(s=>`<div class="side-item${s.id===S.searchSection?' active':''}" data-action="search-section" data-sec="${s.id}">${s.label}</div>`).join('')}</div>`;
  const main = S.searchSection==='own-weapon' ? ownerWeaponSearchScreen()
    : S.searchSection==='own-lic' ? ownerLicenseSearchScreen()
    : S.searchSection==='own-perm' ? ownerPermitSearchScreen()
    : S.searchSection==='awards' ? awardOwnerSearchScreen()
    : S.searchSection==='weapon-regions' ? weaponRegionsSearchScreen()
    : S.searchSection==='lic-exp-soon' ? licExpRegScreen()
    : S.searchSection==='any-attrs' ? anyAttrsSearchScreen()
    : expiredSearchScreen();
  return `<div class="with-side">${side}<div class="side-main">${main}</div></div>`;
}
/* ---- Таблицы вкладки «Поиск»: фильтры по всему набору + постраничный вывод ---- */
function sfRows(sec, rows, cols){
  const f=S.sqFilters[sec]||{};
  return rows.filter(r=>cols.every((c,i)=>{
    const q=String(f[i]||'').trim().toLowerCase();
    if(!q) return true;
    return String(r[c.k]===undefined?'':r[c.k]).toLowerCase().includes(q);
  }));
}
function searchGrid(sec, cols, rows, key){
  const filtered=sfRows(sec, rows, cols);
  const page=pageSlice(filtered, key);
  return `<div class="grid-wrap"><table class="grid search-grid" id="searchTable"><thead>
    <tr class="cfilter-row">${cols.map((c,i)=>`<td><input class="inp" data-sqfilter="${sec}" data-sqcol="${i}" value="${esc((S.sqFilters[sec]||{})[i]||'')}"></td>`).join('')}</tr>
    <tr>${cols.map(c=>`<th${c.w?` style="width:${c.w}"`:''}>${esc(c.t)}</th>`).join('')}</tr></thead>
    <tbody>${page.map(r=>`<tr class="row">${cols.map(c=>`<td>${esc(String(r[c.k]===undefined?'':r[c.k]).replace(/\s+/g,' '))}</td>`).join('')}</tr>`).join('')}
    ${filtered.length?'':'<tr><td colspan="'+cols.length+'">Данные не найдены.</td></tr>'}</tbody></table>
    ${listPager(filtered.length,key)}</div>`;
}
function expiredSearchScreen(){
  const sec=S.searchSection;
  const title = sec==='expired-ul' ? 'Поиск просроченных разрешений (для юридических лиц)'
    : sec==='expired-lic' ? 'Лицензии с истекшим сроком действия'
    : sec==='lic-exp-soon' ? 'Лицензии с просроченными сроками регистрации оружия'
    : sec==='awards' ? 'Поиск наград'
    : sec==='dups' ? 'Поиск отсутствующих дубликатов'
    : sec==='weapon-regions' ? 'Количество оружия по районам'
    : 'Поиск просроченных разрешений (для физических лиц)';
  const dateLbl = sec==='expired-lic'||sec==='lic-exp-soon' ? 'Дата проверки' : 'Дата, по которой проверяются разрешения';
  const noCriteria = sec==='dups';
  const hasDate = !noCriteria && sec!=='weapon-regions' && sec!=='awards';
  const found = noCriteria ? true : S.searchFound;
  const head = `<div class="search-page">
    <h2 class="search-page-title">${esc(title)}</h2>
    ${noCriteria?'' : hasDate?`<div class="search-crit-row">
      <span class="req">*</span><span class="mgr-lbl">${esc(dateLbl)}:</span>
      ${dateField('expDate',S.expiredDate).replace('data-field="expDate"','data-field="expDate" data-expdate="1"')}
      <button class="btn" data-action="expired-run">Поиск</button></div>`
      :`<div class="search-crit-row"><button class="btn" data-action="expired-run">Поиск</button></div>`}
    ${found? `${noCriteria?'':`<div class="award-found">Найдено позиций: ${searchFoundCount()}</div>`}
      <div class="toolbar">${viewSel()}
        <button class="btn" data-action="search-export">${I.doc}Экспорт данных</button>
        <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      ${expiredTable(sec)}` : ''}
  </div>`;
  return head;
}
function searchFoundCount(){
  const sec=S.searchSection;
  if(sec==='expired-fl') return 62514;
  if(sec==='expired-ul') return 12848;
  if(sec==='expired-lic') return 36783;
  if(sec==='lic-exp-soon') return 2504;
  if(sec==='awards') return 3;
  if(sec==='dups') return 3;
  if(sec==='weapon-regions') return 5;
  return 191;
}
function expiredTable(sec){
  if(sec==='expired-fl')
    return searchGrid('expired-fl',[{k:'fio',t:'ФИО',w:'260px'},{k:'addr',t:'Адрес'},{k:'perm',t:'Разрешение',w:'340px'}],
                      D.expiredFlRows,'sq-fl');
  if(sec==='expired-ul')
    return searchGrid('expired-ul',[{k:'name',t:'Наименование',w:'230px'},{k:'addr',t:'Адрес'},
                      {k:'perm',t:'Разрешение',w:'300px'},{k:'weapon',t:'Оружие',w:'160px'}],
                      D.expiredUlRows,'sq-ul');
  if(sec==='expired-lic')
    return searchGrid('expired-lic',[{k:'fio',t:'Ф.И.О.',w:'280px'},{k:'series',t:'Серия',w:'110px'},
                      {k:'no',t:'Номер',w:'140px'},{k:'to',t:'Дата окончания',w:'160px'}],
                      D.expiredLicRows,'sq-lic');
  if(sec==='awards')
    return searchGrid('awards',[{k:'fio',t:'Ф.И.О.',w:'280px'},{k:'doc',t:'Документ',w:'150px'},
                      {k:'date',t:'Дата',w:'120px'},{k:'weapon',t:'Оружие',w:'180px'},{k:'agency',t:'Кто наградил'}],
                      D.awardRows,'sq-awards');
  if(sec==='dups')
    return `<div class="grid-wrap"><table class="grid search-grid" id="searchTable"><thead>
      <tr><th>Отсутствующие дубликаты на ${esc(D.dupDate)}</th><th style="width:320px"></th></tr></thead>
      <tbody>${pageSlice(D.dupRows,'sq-dups').map(r=>`<tr class="row"><td>${esc(r.label)}</td><td class="dup-num">${r.count}</td></tr>`).join('')}</tbody></table>
      ${listPager(D.dupRows.length,'sq-dups')}</div>`;
  return '';
}
/* --- Панель критериев (жёлтая) --- */
function critPanel(inner, extraBtn){
  return `<div class="crit-row">
    <div class="crit-panel">
      <div class="crit-head">${I.chevD}Задайте параметры поиска</div>
      ${inner}
    </div>
    <div class="crit-right">
      ${extraBtn?`<button class="btn" data-action="crit-adv">Расширенный</button>`:''}
      <div class="crit-req">** Требуется указать хотя бы один</div>
      <div class="crit-actions"><button class="btn btn-primary" data-action="crit-run">Поиск</button>
        <button class="btn" data-action="crit-reset">Сброс параметров поиска</button></div>
    </div>
  </div>`;
}
function ownerWeaponSearchScreen(){
  const inner=`<div class="crit-body">
    <div class="match-row"><div class="lbl">Совпадение</div>
      <label class="chk"><input type="radio" name="wmatch" value="all" ${S.weaponOwnerMatch==='all'?'checked':''} data-action="wmatch" data-val="all">Все</label>
      <label class="chk"><input type="radio" name="wmatch" value="any" ${S.weaponOwnerMatch==='any'?'checked':''} data-action="wmatch" data-val="any">Любой</label></div>
    <div class="crit-field"><span class="lbl">** Номер</span><input class="inp" data-wosearch="no" value="${esc(S.weaponOwnerNo)}"></div>
    <div class="crit-field"><span class="lbl">** Серия</span><input class="inp" data-wosearch="series" value="${esc(S.weaponOwnerSeries)}"></div>
  </div>`;
  const list=S.weaponOwnerFound? weaponOwnerList() : [];
  return `<div class="search-page">
    <h2 class="search-page-title">Поиск владельцев оружия</h2>
    ${critPanel(inner,true)}
    ${S.weaponOwnerFound?`<div class="award-found">Найдено позиций: ${list.length}</div>
      <div class="toolbar">${viewSel()}<button class="btn" data-action="search-export">${I.doc}Экспорт данных</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      ${searchGrid('own-weapon',[{k:'fio',t:'Владелец',w:'280px'},{k:'no',t:'Номер',w:'110px'},
        {k:'series',t:'Серия',w:'110px'},{k:'date',t:'Дата получения',w:'150px'},{k:'weapon',t:'Оружие'}],
        list,'sq-own-weapon')}`:''}
  </div>`;
}
function weaponOwnerList(){
  return D.weaponOwners.filter(o=>{
    const n=S.weaponOwnerNo.trim(), s=S.weaponOwnerSeries.trim();
    if(!n&&!s)return true;
    const okN=!n||o.no.includes(n), okS=!s||o.series.toLowerCase().includes(s.toLowerCase());
    return S.weaponOwnerMatch==='all'? (okN&&okS) : (okN||okS);
  });
}
function ownerRowList(){
  const list=weaponOwnerList(); S.weaponOwnerCount=list.length;
  return list.map(o=>`<tr class="row"><td>${esc(o.fio)}</td><td>${esc(o.no)}</td><td>${esc(o.series)}</td>
    <td>${esc(o.date)}</td><td>${esc(o.weapon)}</td></tr>`).join('');
}
/* Инкремент 34: поиск владельцев — по серии, номеру и (если заполнено) ФИО/виду/статусу */
function ownerFilter(rows, series, no, match, extra){
  const s=String(series||'').trim().toLowerCase(), n=String(no||'').trim();
  const ex=extra||[];
  return rows.filter(o=>{
    const okS=!s||String(o.series||'').toLowerCase().includes(s);
    const okN=!n||String(o.no||'').includes(n);
    const base=(!s&&!n)? true : (match==='all'? (okS&&okN):(okS||okN));
    if(!base) return false;
    return ex.every(([k,q])=>{ q=String(q||'').trim().toLowerCase();
      return !q || String(o[k]===undefined?'':o[k]).toLowerCase().includes(q); });
  });
}
function ownerLicenseSearchScreen(){
  const inner=`<div class="crit-body">
    <div class="match-row"><div class="lbl">Совпадение</div>
      <label class="chk"><input type="radio" name="lmatch2" value="all" ${S.licOwnerMatch==='all'?'checked':''} data-action="lmatch" data-val="all">Все</label>
      <label class="chk"><input type="radio" name="lmatch2" value="any" ${S.licOwnerMatch==='any'?'checked':''} data-action="lmatch" data-val="any">Любой</label></div>
    <div class="crit-field"><span class="lbl">** Серия</span><input class="inp" data-losearch="series" value="${esc(S.licOwnerSeries)}"></div>
    <div class="crit-field"><span class="lbl">** Номер</span><input class="inp" data-losearch="no" value="${esc(S.licOwnerNo)}"></div>
    <div class="crit-field"><span class="lbl">Владелец (ФИО)</span><input class="inp" data-losearch="fio" value="${esc(S.licOwnerFio||'')}"></div>
    <div class="crit-field"><span class="lbl">Статус лицензии</span>${sel('licOwnerStatus',['Все','Действует','Приостановлена','Аннулирована'],S.licOwnerStatus||'Все','','')}</div>
  </div>`;
  const list=ownerFilter(D.licenseOwners, S.licOwnerSeries, S.licOwnerNo, S.licOwnerMatch,
    [['fio',S.licOwnerFio],['status',(S.licOwnerStatus&&S.licOwnerStatus!=='Все')?S.licOwnerStatus:'']]);
  return `<div class="search-page">
    <h2 class="search-page-title">Поиск владельцев лицензий</h2>
    ${critPanel(inner,true)}
    ${S.licOwnerFound?`<div class="award-found">Найдено позиций: ${list.length}</div>
      <div class="toolbar">${viewSel()}<button class="btn" data-action="search-export">${I.doc}Экспорт данных</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      ${searchGrid('own-lic',[{k:'fio',t:'Владелец',w:'300px'},{k:'birth',t:'Дата рождения',w:'140px'},
        {k:'series',t:'Серия',w:'110px'},{k:'no',t:'Номер',w:'130px'},{k:'kind',t:'Вид лицензии',w:'250px'},
        {k:'from',t:'Дата начала',w:'120px'},{k:'status',t:'Статус',w:'140px'}],
        list,'sq-own-lic')}`:''}
  </div>`;
}
function ownerPermitSearchScreen(){
  const inner=`<div class="crit-body">
    <div class="match-row"><div class="lbl">Совпадение</div>
      <label class="chk"><input type="radio" name="pmatch" value="all" ${S.permOwnerMatch==='all'?'checked':''} data-action="pmatch" data-val="all">Все</label>
      <label class="chk"><input type="radio" name="pmatch" value="any" ${S.permOwnerMatch==='any'?'checked':''} data-action="pmatch" data-val="any">Любой</label></div>
    <div class="crit-field"><span class="lbl">** Серия</span><input class="inp" data-posearch="series" value="${esc(S.permOwnerSeries)}"></div>
    <div class="crit-field"><span class="lbl">** Номер</span><input class="inp" data-posearch="no" value="${esc(S.permOwnerNo)}"></div>
  </div>`;
  const list=ownerFilter(D.permOwners, S.permOwnerSeries, S.permOwnerNo, S.permOwnerMatch);
  return `<div class="search-page">
    <h2 class="search-page-title">Поиск владельцев разрешений</h2>
    ${critPanel(inner,true)}
    ${S.permOwnerFound?`<div class="award-found">Найдено позиций: ${list.length}</div>
      <div class="toolbar">${viewSel()}<button class="btn" data-action="search-export">${I.doc}Экспорт данных</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      ${searchGrid('own-perm',[{k:'fio',t:'Владелец',w:'300px'},{k:'birth',t:'Дата рождения',w:'140px'},
        {k:'series',t:'Серия',w:'120px'},{k:'no',t:'Номер',w:'130px'},{k:'kind',t:'Вид разрешения',w:'250px'},
        {k:'date',t:'Дата начала',w:'120px'},{k:'status',t:'Статус',w:'140px'}],
        list,'sq-own-perm')}`:''}
  </div>`;
}
function anyAttrsSearchScreen(){
  return `<div class="search-page">
    <h2 class="search-page-title">Поиск по произвольным атрибутам</h2>
    <div class="crit-row"><div class="crit-panel">
      <div class="crit-head">${I.chevD}Задайте параметры поиска</div>
      <div class="crit-body">
        <div class="crit-field"><span class="lbl">Атрибут</span>${sel('anyAttr',['Фамилия','Имя','Отчество','Дата рождения','Номер документа','Серия документа','Адрес','Модель оружия'],S.anyAttr)}</div>
        <div class="crit-field"><span class="lbl">Значение</span><input class="inp" data-anysearch="value" value="${esc(S.anyValue)}"></div>
      </div>
    </div>
    <div class="crit-right"><div class="crit-actions"><button class="btn btn-primary" data-action="crit-run">Поиск</button>
      <button class="btn" data-action="crit-reset">Сброс параметров поиска</button></div></div></div>
    ${S.anyFound?`<div class="award-found">Найдено позиций: 3</div>
      <div class="grid-wrap"><table class="grid search-grid" id="searchTable"><thead>
        <tr><th style="width:280px">Владелец</th><th style="width:140px">Документ</th><th style="width:150px">Дата</th><th>Модель оружия</th></tr></thead>
        <tbody>${D.awardRows.map(r=>`<tr class="row"><td>${esc(r.fio)}</td><td>${esc(r.doc)}</td><td>${esc(r.date)}</td><td>${esc(r.weapon)}</td></tr>`).join('')}</tbody></table></div>`:''}
  </div>`;
}

/* ---- Владельцы наградного оружия (image-174) ---- */
function awardOwnerSearchScreen(){
  const inner=`<div class="crit-body">
    <div class="match-row"><div class="lbl">Совпадение</div>
      <label class="chk"><input type="radio" name="amatch" value="all" ${S.awardOwnerMatch==='all'?'checked':''} data-action="amatch" data-val="all">Все</label>
      <label class="chk"><input type="radio" name="amatch" value="any" ${S.awardOwnerMatch==='any'?'checked':''} data-action="amatch" data-val="any">Любой</label></div>
    <div class="crit-field"><span class="lbl">** Номер</span><input class="inp" data-aosearch="no" value="${esc(S.awardOwnerNo)}"></div>
    <div class="crit-field"><span class="lbl">** Серия</span><input class="inp" data-aosearch="series" value="${esc(S.awardOwnerSeries)}"></div>
  </div>`;
  const list=D.awardOwners.filter(o=>{
    const n=(S.awardOwnerNo||'').trim(), sr=(S.awardOwnerSeries||'').trim();
    if(!n&&!sr)return true;
    const okN=!n||o.no.includes(n), okS=!sr||o.series.toLowerCase().includes(sr.toLowerCase());
    return S.awardOwnerMatch==='all'? (okN&&okS):(okN||okS);
  });
  const show=S.awardOwnerFound;
  return `<div class="search-page">
    <h2 class="search-page-title">Поиск владельцев наградного оружия</h2>
    ${critPanel(inner,true)}
    ${show?`<div class="award-found">Найдено позиций: ${list.length}</div>
      <div class="toolbar">${viewSel()}<button class="btn" data-action="search-export">${I.doc}Экспорт данных</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      ${searchGrid('awards-owners',[{k:'fio',t:'Владелец',w:'270px'},{k:'birth',t:'Дата рождения',w:'140px'},
        {k:'no',t:'Номер',w:'120px'},{k:'series',t:'Серия',w:'110px'},
        {k:'date',t:'Дата награждения',w:'150px'},{k:'weapon',t:'Оружие'}],list,'sq-awards-owners')}`:''}
  </div>`;
}
/* ---- Количество единиц оружия по районам (image-177…181) ---- */
function weaponRegionsSearchScreen(){
  const head=`<div class="award-found">Найдено позиций: ${S.wrRows.length}</div>`;
  const grid=`<div class="toolbar">${viewSel()}<button class="btn" data-action="search-export">${I.doc}Экспорт данных</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <div class="grid-wrap"><table class="grid search-grid" id="searchTable"><thead>
        <tr><th>Вид оружия</th><th style="width:280px">Район</th><th style="width:140px">Количество</th></tr></thead>
        <tbody>${pageSlice(S.wrRows,'sq-wr').map(r=>`<tr class="row"><td>${esc(r.kind)}</td><td>${esc(r.region)}</td><td>${r.count}</td></tr>`).join('')}</tbody></table>
        ${listPager(S.wrRows.length,'sq-wr')}</div>`;
  const selRegions=S.wrRegions.length? S.wrRegions.join(', ') : '';
  const selKinds=S.wrKinds.length? S.wrKinds.join(', ') : '';
  return `<div class="search-page">
    <h2 class="search-page-title">Количество единиц оружия по районам</h2>
    <div class="wr-panel">
      <div class="wr-head">${I.check}Задайте критерии поиска</div>
      <div class="wr-grid">
        <div class="wr-left">
          <div class="wr-addr"><span class="mgr-lbl">По адресу:</span>
            <label class="chk"><input type="radio" name="wraddr" value="reg" ${S.wrAddr==='reg'?'checked':''} data-action="wr-addr" data-val="reg">Регистрации</label>
            <label class="chk"><input type="radio" name="wraddr" value="keep" ${S.wrAddr==='keep'?'checked':''} data-action="wr-addr" data-val="keep">Хранения</label></div>
          <button class="btn wr-run" data-action="wr-run">${I.search}Выполнить поиск</button>
        </div>
        <div class="wr-box">
          <div class="wr-box-head"><span>${I.chevD}Район</span>
            <button class="btn btn-sm" data-action="wr-pick-region">Выбрать</button></div>
          <textarea class="wr-area" readonly>${esc(selRegions)}</textarea>
        </div>
        <div class="wr-box">
          <div class="wr-box-head"><span>${I.chevD}Вид оружия</span>
            <button class="btn btn-sm" data-action="wr-pick-kind">Выбрать</button></div>
          <textarea class="wr-area" readonly>${esc(selKinds)}</textarea>
        </div>
      </div>
    </div>
    ${S.wrFound? head + (S.wrRows.length? grid : '') : ''}
  </div>${S.wrDlg? multimoveDlg() : ''}`;
}
function multimoveDlg(){
  const d=S.wrDlg; // {kind:'region'|'weapon', avail:[], chosen:[]}
  return `<div class="overlay" data-action="wr-overlay"><div class="dlg mm-dlg">
    <div class="dlg-head"><div class="dlg-title">${d.kind==='region'?'Выберите районы':'Выберите типы оружия'} с помощью кнопок &gt;, &gt;&gt;, &lt;, &lt;&lt;</div>
      <div class="dlg-x" data-action="wr-cancel">✕</div></div>
    <div class="dlg-body mm-body">
      <div class="mm-col">
        <div class="mm-title">${d.kind==='region'?'Имеющиеся районы:':'Имеющиеся типы:'}</div>
        <select class="mm-list" id="mmAvail" multiple size="11">${d.avail.map((v,i)=>`<option value="${i}">${esc(v)}</option>`).join('')}</select>
      </div>
      <div class="mm-btns">
        <button class="btn btn-sm" data-action="mm-one" title="Добавить">&gt;</button>
        <button class="btn btn-sm" data-action="mm-all" title="Добавить все">&gt;&gt;</button>
        <button class="btn btn-sm" data-action="mm-unone" title="Убрать">&lt;</button>
        <button class="btn btn-sm" data-action="mm-unall" title="Убрать все">&lt;&lt;</button>
      </div>
      <div class="mm-col">
        <div class="mm-title">${d.kind==='region'?'Выбранные районы:':'Выбрано:'}</div>
        <select class="mm-list" id="mmChosen" multiple size="11">${d.chosen.map((v,i)=>`<option value="${i}">${esc(v)}</option>`).join('')}</select>
      </div>
    </div>
    <div class="dlg-foot"><button class="btn btn-primary" data-action="wr-ok">OK</button>
      <button class="btn" data-action="wr-cancel">Отмена</button></div>
  </div></div>`;
}

/* ================= Инкремент 19 ================= */
/* --- Произвольные атрибуты (image-183/184) --- */
function anyAttrsSearchScreen(){
  if(!S.anyEntered){
    return `<div class="search-page">
      <h2 class="search-page-title any-title-center">Поиск по произвольным атрибутам</h2>
      <div class="any-gate"><a class="any-gate-link" data-action="any-enter">Войти в поиск</a></div>
    </div>`;
  }
  const tree=D.anyAttrTree;
  const rowsHtml=[];
  let i=0;
  while(i<tree.length){
    const n=tree[i];
    if(n.group){
      const open=(n.children==='open')||S.anyCollapsed.indexOf(n.id)<0;
      rowsHtml.push(`<div class="at-row at-group" data-depth="${n.depth}"><span class="at-tw" data-action="any-toggle" data-gid="${n.id}">${open?'▾':'▸'}</span>${esc(n.label)}</div>`);
      i++;
      continue;
    }
    // обычный лист
    const checked=S.anyChecked.indexOf(n.id)>=0;
    rowsHtml.push(`<div class="at-row" style="padding-left:${14+n.depth*18}px">
      <label class="at-chk"><input type="checkbox" data-anytree="${n.id}" ${checked?'checked':''}>${esc(n.label)}</label></div>`);
    i++;
  }
  return `<div class="any-wrap">
    <div class="any-tree-col">
      <div class="any-tree-scroll">${rowsHtml.join('')}</div>
      <div class="any-tree-foot">
        <button class="btn btn-icon" data-action="any-tree-more">▼</button>
        <button class="btn" data-action="any-run">${I.extdb}Выполнить</button>
        <button class="btn" data-action="any-clear-btn">${I.edit}Очистить</button>
      </div>
    </div>
    <div class="any-form-col">
      ${S.anyChecked.map((id,k)=>{
        const n=tree.find(t=>t.id===id)||{label:id,field:id};
        return `<div class="any-field"><span class="any-op">=</span>
          <span class="any-lbl">${esc(n.label)}</span>
          <input class="inp" data-anyval="${id}" value="${esc(S.anyValues[id]||'')}"></div>`;
      }).join('') || '<div class="any-hint">Отметьте атрибуты в дереве слева</div>'}
    </div>
  </div>
  ${S.anyFound?`<div class="any-results"><div class="any-res-title">Физическое лицо — найдено ${D.anyAttrResults.length}</div>
    ${pageSlice(D.anyAttrResults,'any-res').map((r,ri)=>`<div class="any-res-item" data-any-real="${ri}">
      <div class="any-res-head" data-action="any-res-toggle" data-ridx="${ri}"><span class="at-tw">${S.anyResOpen[ri]?'▾':'▸'}</span>
        ${esc(r.fio)}<span class="any-res-birth">Дата рождения: ${esc(r.birth)}</span></div>
      ${S.anyResOpen[ri]?`<div class="any-res-body">
        ${r.cards.map(([k,v])=>`<div class="any-card-line">${esc(k)}: ${esc(v)}</div>`).join('')}
        <div class="any-sub"><span class="at-tw">▸</span>Адреса ФЛ</div>
        <div class="any-sub"><span class="at-tw">▸</span>Проверки ФЛ</div>
        <div class="any-sub"><span class="at-tw">▸</span>Документы ФЛ</div>
        <div class="any-sub"><span class="at-tw">▸</span>Заявления ФЛ</div>
        <div class="any-sub"><span class="at-tw">▾</span>Оружие ФЛ</div>
        <div class="any-weapon"><span class="at-tw">▸</span>10100 ИЖ-27(12/70;12/70)</div>
      </div>`:''}
    </div>`).join('')}
  </div>
  <div class="any-pager">${listPager(D.anyAttrResults.length,'any-res')}</div>`:''}`;
}
/* --- Лицензии с истекшим сроком регистрации оружия (image-185) --- */
function licExpRegScreen(){
  return `<div class="search-page">
    <h2 class="search-page-title">Лицензии с истекшим сроком регистрации оружия</h2>
    <div class="lereg-sub">Перечень лицензий на приобретение, по которым нарушены сроки регистрации оружия на ${esc(D.dupDate)}</div>
    <div class="award-found">Найдено позиций: ${D.licExpRegRows.length}</div>
    <div class="toolbar">${viewSel()}
      <button class="btn" data-action="search-export">${I.doc}Экспорт данных</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
    ${searchGrid('lic-exp',[{k:'last',t:'Фамилия',w:'150px'},{k:'first',t:'Имя',w:'140px'},
      {k:'middle',t:'Отчество',w:'160px'},{k:'series',t:'Серия',w:'110px'},
      {k:'no',t:'Номер',w:'140px'},{k:'buyDate',t:'Дата приобретения'}],D.licExpRegRows,'sq-lic-exp')}
  </div>`;
}
/* --- Вкладка Отчеты --- */
function reportsTabScreen(){
  const side=`<div class="side side-wide">${D.reportSections.map(s=>`<div class="side-item${s.id===S.reportSection?' active':''}" data-action="report-section" data-sec="${s.id}">${s.label}</div>`).join('')}</div>`;
  let main;
  if(S.reportSection==='r1'||S.reportSection==='r2'){
    const is1=S.reportSection==='r1';
    const tabs=[['interval','По интервалу времени'],['date','По одной дате']];
    const list=S.reportMode==='date' ? (is1?D.reportSections1RS_date:D.reportSections2RS_date)
                                    : (is1?D.reportSections1RS_interval:D.reportSections2RS_interval);
    main=`<div class="report-page">
      <h2 class="report-title">Формирование отчетов ${is1?'1РС':'2РС'}</h2>
      <div class="report-tabs">${tabs.map(([id,l])=>`<div class="report-tab${id===S.reportMode?' active':''}" data-action="report-mode" data-mode="${id}">${l}</div>`).join('')}</div>
      <div class="report-body">
        ${S.reportMode==='date'
          ? `<div class="report-dates"><span class="req">*</span><span class="mgr-lbl">Дата:</span>
              ${dateField('repDate',S.reportDate).replace('data-field="repDate"','data-field="repDate" data-repfield="date"')}</div>`
          : `<div class="report-dates"><span class="req">*</span><span class="mgr-lbl">С</span>
              ${dateField('repFrom',S.reportFrom).replace('data-field="repFrom"','data-field="repFrom" data-repfield="from"')}
              <span class="req">*</span><span class="mgr-lbl">По</span>
              ${dateField('repTo',S.reportTo).replace('data-field="repTo"','data-field="repTo" data-repfield="to"')}</div>`}
        <ul class="report-links">${list.map((t,i)=>`<li><a class="report-link${S.reportBuilt&&S.reportIdx===i?' active':''}" data-action="report-build" data-idx="${i}">${esc(t)}</a></li>`).join('')}</ul>
        ${S.reportBuilt?reportResultHtml(is1?"1РС":"2РС", is1):''}
      </div>
    </div>`;
  } else if(S.reportSection==='monitor'){
    main=monitorScreen() + (S.monitorDlg? monitorServiceDlg() : '');
  } else if(S.reportSection==='subjects' && !S.subjEntered){
    main=`<div class="report-page">
      <h2 class="report-title">Модуль формирования отчетов по контролю за субъектами ЛРС</h2>
      <div class="report-gate"><a class="any-gate-link" data-action="subjects-enter">Вход в АРМ</a></div>
    </div>`;
  } else if(S.reportSection==='subjects-arm' || (S.reportSection==='subjects' && S.subjEntered)){
    const tabs=[['ul','Юридические лица'],['chop','ЧОП'],['checks','Проверки и экзамены']];
    main=`<div class="subj-arm">
      <h2 class="subj-title">Модуль формирования отчетов по контролю за субъектами ЛРС</h2>
      <div class="subj-tabs">${tabs.map(([id,l])=>`<div class="subj-tab${id===S.subjTab?' active':''}" data-action="subj-tab" data-stab="${id}">${l}</div>`).join('')}</div>
      ${S.subjTab==='chop'? subjChopBody() : S.subjTab==='checks'? subjChecksBody() : subjUlBody()}
    </div>`;
  } else {
    S.reportSection='r1';
    main=`<div class="placeholder">${I.gear}<h2>${esc((D.reportSections.find(s=>s.id===S.reportSection)||{}).label||'')}</h2>
      <p>Раздел недоступен — открыты «Отчеты 1РС».</p></div>`;
  }
  return `<div class="with-side">${side}<div class="side-main">${main}</div></div>`;
}

/* ================= Инкремент 20 ================= */
/* --- АРМ субъектов ЛРС: ЧОП и Проверки (image-193/194) --- */
function subjChopBody(){
  const all=D.subjChopRows;
  const page=pageSlice(all,'subjchop');
  return `<div class="subj-body">
    <h3 class="subj-h3">Сведения о деятельности <b>ЧОП</b></h3>
    <button class="btn subj-build" data-action="subj-build">Сформировать отчет</button>
    ${S.subjBuilt?`<div class="subj-result"><div class="award-found">Отчет сформирован: организаций ${all.length}</div>
      <div class="toolbar"><button class="btn" data-action="subj-export">${I.doc}Экспорт Excel</button>
        <button class="btn" data-action="subj-print">${I.print||I.doc}Печать</button></div>
      <div class="grid-wrap"><table class="grid subj-table" id="subjTable"><thead>
        <tr class="cfilter-row">${Array(5).fill(0).map((_,i)=>`<td><input class="inp" data-cfilter="${i}" data-ctable="subjTable"></td>`).join('')}</tr>
        <tr><th style="width:300px">Организация</th><th style="width:200px">Регион</th><th style="width:120px">Охранников</th>
        <th style="width:120px">Единиц оружия</th><th>Объектов</th></tr></thead>
      <tbody>${page.map(r=>`<tr class="row"><td>${esc(r.org)}</td><td>${esc(r.region)}</td><td>${r.guards}</td>
        <td>${r.weapons}</td><td>${r.objects}</td></tr>`).join('')}</tbody></table>
      ${listPager(all.length,'subjchop')}</div></div>`:''}
  </div>`;
}
function subjUlBody(){
  const all=D.subjUlRows||[];
  const page=pageSlice(all,'subjul');
  return `<div class="subj-body">
    <h3 class="subj-h3">Сведения о деятельности <b>ЮЛ</b>, имеющих оружие</h3>
    <button class="btn subj-build" data-action="subj-build">Сформировать отчет</button>
    ${S.subjBuilt?`<div class="subj-result"><div class="award-found">Отчет сформирован: организаций ${all.length}</div>
      <div class="toolbar"><button class="btn" data-action="subj-export">${I.doc}Экспорт Excel</button>
        <button class="btn" data-action="subj-print">${I.print||I.doc}Печать</button></div>
      <div class="grid-wrap"><table class="grid subj-table" id="subjTable"><thead>
        <tr class="cfilter-row">${Array(7).fill(0).map((_,i)=>`<td><input class="inp" data-cfilter="${i}" data-ctable="subjTable"></td>`).join('')}</tr>
        <tr><th style="width:260px">Наименование ЮЛ</th><th style="width:120px">ИНН</th><th style="width:180px">Регион</th>
        <th style="width:150px">Лицензия</th><th style="width:110px">Единиц оружия</th>
        <th style="width:110px">Охранников</th><th>Объектов</th></tr></thead>
      <tbody>${page.map(r=>`<tr class="row"><td>${esc(r.org)}</td><td>${esc(r.inn)}</td><td>${esc(r.region)}</td>
        <td>${esc(r.lic)}</td><td>${r.weapons}</td><td>${r.guards}</td><td>${r.objects}</td></tr>`).join('')}</tbody></table>
      ${listPager(all.length,'subjul')}</div></div>`:''}
  </div>`;
}
function subjChecksBody(){
  const all=D.subjChecksRows;
  const page=pageSlice(all,'subjchecks');
  return `<div class="subj-body">
    <h3 class="subj-h3">Сведения о периодических проверках и сдаче квалификационных экзаменов</h3>
    <div class="subj-date"><span class="req">*</span><span class="mgr-lbl">Дата начала отчетного периода:</span>
      ${dateField('subjFrom',S.subjFrom).replace('data-field="subjFrom"','data-field="subjFrom" data-subjfield="from"')}</div>
    <button class="btn subj-build" data-action="subj-build">Сформировать отчет</button>
    ${S.subjBuilt?`<div class="subj-result"><div class="award-found">Отчет сформирован: мероприятий ${all.length}</div>
      <div class="toolbar"><button class="btn" data-action="subj-export">${I.doc}Экспорт Excel</button>
        <button class="btn" data-action="subj-print">${I.print||I.doc}Печать</button></div>
      <div class="grid-wrap"><table class="grid subj-table" id="subjTable"><thead>
        <tr class="cfilter-row">${Array(5).fill(0).map((_,i)=>`<td><input class="inp" data-cfilter="${i}" data-ctable="subjTable"></td>`).join('')}</tr>
        <tr><th style="width:280px">Ф.И.О.</th><th style="width:110px">Дата</th><th style="width:280px">Мероприятие</th>
        <th style="width:110px">Результат</th><th>Подразделение</th></tr></thead>
      <tbody>${page.map(r=>`<tr class="row"><td>${esc(r.fio)}</td><td>${esc(r.date)}</td><td>${esc(r.kind)}</td>
        <td>${esc(r.result)}</td><td>${esc(r.unit||'')}</td></tr>`).join('')}</tbody></table>
      ${listPager(all.length,'subjchecks')}</div></div>`:''}
  </div>`;
}
/* --- Мониторинг качества оказания ГУ (image-195) --- */
/* --- Сформированный отчёт 1РС/2РС (инкремент 32) --- */
function reportRowsFor(name){
  const kind=name.includes('утрачен')||name.includes('похищен') ? 'lost'
    : name.includes('проверк') ? 'checks'
    : name.includes('объектах') ? 'objects'
    : name.includes('контрол') ? 'control'
    : name.includes('лицензи') ? 'lic'
    : name.includes('владельц') ? 'owners'
    : 'services';
  const region=["ЦЛРР ГУ МВД России по Московской области","ОЛРР УМВД России по Воскресенскому району",
    "ГЛРР ОМВД России по Туапсинскому району","ЦЛРР ГУ МВД России по Краснодарскому краю",
    "УЛРР МОБ ГУВД Ленинградской области"];
  const rows=[];
  region.forEach((r,i)=>{
    const base=1200+i*640;
    if(kind==='lost') rows.push([r, base, Math.round(base*0.03), Math.round(base*0.012), Math.round(base*0.004)]);
    else if(kind==='checks') rows.push([r, base, Math.round(base*0.62), Math.round(base*0.55), Math.round(base*0.07)]);
    else if(kind==='objects') rows.push([r, Math.round(base*0.4), Math.round(base*0.8), Math.round(base*0.2), Math.round(base*0.05)]);
    else if(kind==='control') rows.push([r, Math.round(base*0.5), Math.round(base*0.42), Math.round(base*0.08), Math.round(base*0.03)]);
    else if(kind==='lic') rows.push([r, Math.round(base*0.3), Math.round(base*0.2), Math.round(base*0.17), Math.round(base*0.03)]);
    else if(kind==='owners') rows.push([r, base, Math.round(base*0.93), Math.round(base*0.88), Math.round(base*0.05)]);
    else rows.push([r, base, Math.round(base*1.4), Math.round(base*0.9), Math.round(base*0.12)]);
  });
  return rows;
}
function reportResultHtml(kind, is1){
  const list=is1?(S.reportMode==='date'?D.reportSections1RS_date:D.reportSections1RS_interval)
                :(S.reportMode==='date'?D.reportSections2RS_date:D.reportSections2RS_interval);
  const name=list[S.reportIdx]||list[0]||'Раздел';
  const period = S.reportMode==='date' ? ('на '+S.reportDate) : ('за период с '+S.reportFrom+' по '+S.reportTo);
  const rows=reportRowsFor(name);
  const heads = name.includes('утрачен')
    ? ['Подразделение','Состояло на учете','Утрачено','Похищено','Добровольно сдано']
    : name.includes('проверк')
    ? ['Подразделение','Подлежало проверке','Проверено','Сдало экзамен','Не сдало']
    : ['Подразделение','Всего','Из них по категориям (1)','(2)','Отказано/прекращено'];
  const totals=heads.slice(1).map((_,i)=>rows.reduce((a,r)=>a+(+r[i+1]||0),0));
  return `<div class="report-result" id="reportResult">
    <div class="award-found">Отчет сформирован: ${esc(name)} ${esc(period)}</div>
    <div class="toolbar">
      <button class="btn" data-action="report-export">${I.doc}Экспорт Excel</button>
      <button class="btn" data-action="report-print">${I.print||I.doc}Печать</button></div>
    <div class="grid-wrap"><table class="grid" id="reportTable"><thead>
      <tr class="cfilter-row">${heads.map((_,i)=>`<td><input class="inp" data-cfilter="${i}" data-ctable="reportTable"></td>`).join('')}</tr>
      <tr>${heads.map((h,i)=>`<th${i===0?' style="width:320px"':''}>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r=>`<tr class="row">${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}
        <tr class="arm-total"><td>ИТОГО</td>${totals.map(t=>`<td>${t}</td>`).join('')}</tr></tbody></table></div>
  </div>`;
}
function monitorScreen(){
  const tabs=[['form','Сформировать отчет за квартал'],['data','Подготовить данные за квартал']];
  const body = S.monitorTab==='data' ? monitorDataHtml() : monitorFormHtml();
  return `<div class="report-page">
    <h2 class="monitor-title">Форма отчетности по мониторингу качества и доступности предоставления
      подразделениями и учреждениями МВД России государственных услуг (функций) в электронном виде</h2>
    <div class="report-tabs">${tabs.map(([id,l])=>`<div class="report-tab${id===S.monitorTab?' active':''}" data-action="monitor-tab" data-mtab="${id}">${l}</div>`).join('')}</div>
    <div class="report-body monitor-body">${body}</div>
  </div>`;
}
function monitorQuarterNum(){
  const i=D.monitorQuarters.indexOf(S.monitorQuarter);
  return i<0?1:i+1;
}
/* отчётные данные есть за ряд лет; для текущего года всегда находится срез */
function monitorYearKey(source){
  const src=D[source]||{};
  if(src[S.monitorYear]) return S.monitorYear;
  const ks=Object.keys(src).sort();
  return ks.length?ks[ks.length-1]:'';
}
function monitorFormHtml(){
  const rows=((D.monitorReport||{})[monitorYearKey('monitorReport')]||{})[monitorQuarterNum()]||[];
  const cur=rows.find(r=>r.service===S.monitorService)||rows[0];
  return `<div class="monitor-form">
    <div class="monitor-row"><span class="req">*</span><span class="mgr-lbl">Год</span>
      ${sel('monYear',D.monitorYears,S.monitorYear)}</div>
    <div class="monitor-row"><span class="req">*</span><span class="mgr-lbl">Квартал</span>
      ${sel('monQuarter',D.monitorQuarters,S.monitorQuarter)}</div>
    <div class="monitor-row monitor-svc"><span class="req">*</span><span class="mgr-lbl">Наименование услуги</span>
      <span class="monitor-svc-val">${esc(S.monitorService)}</span></div>
    <div class="monitor-row"><button class="btn" data-action="monitor-pick-service">${I.search}Поиск</button>
      <button class="btn" data-action="monitor-clear">${I.cancel}Сбросить услугу</button></div>
    <div class="monitor-build"><button class="btn monitor-build-btn" data-action="monitor-build">${I.cal}Сформировать отчет</button></div>
    ${S.monitorBuilt&&cur?`<div class="award-found">Отчет сформирован за ${esc(S.monitorYear)} год, ${esc(S.monitorQuarter)}</div>
      <div class="toolbar">
        <button class="btn" data-action="monitor-export">${I.doc}Экспорт Excel</button>
        <button class="btn" data-action="monitor-print">${I.print||I.doc}Печать</button></div>
      <div class="grid-wrap"><table class="grid" id="monitorTable"><thead>
        <tr><th style="width:420px">Наименование государственной услуги</th><th style="width:110px">Подано заявлений</th>
          <th style="width:120px">В электронном виде</th><th style="width:110px">Положительных решений</th>
          <th style="width:100px">Отказов</th><th style="width:110px">Ср. срок, дн.</th>
          <th style="width:120px">Ср. ожидание, мин</th><th style="width:90px">Оценка</th>
          <th style="width:100px">Жалоб</th></tr></thead>
        <tbody>${rows.map(r=>`<tr class="row"><td>${esc(r.service)}</td><td>${r.total}</td><td>${r.el}</td>
          <td>${r.positive}</td><td>${r.negative}</td><td>${r.term}</td><td>${r.wait}</td>
          <td>${String(r.rating).replace('.',',')}</td><td>${r.complaints}</td></tr>`).join('')}
          <tr class="arm-total"><td>ИТОГО по кварталу</td>
            <td>${rows.reduce((a,r)=>a+r.total,0)}</td><td>${rows.reduce((a,r)=>a+r.el,0)}</td>
            <td>${rows.reduce((a,r)=>a+r.positive,0)}</td><td>${rows.reduce((a,r)=>a+r.negative,0)}</td>
            <td colspan="4"></td></tr></tbody></table></div>`:''}
  </div>`;
}
function monitorDataHtml(){
  const rows=((D.monitorData||{})[monitorYearKey('monitorData')]||{})[monitorQuarterNum()]||[];
  return `<div class="monitor-form">
    <div class="monitor-row"><span class="req">*</span><span class="mgr-lbl">Год</span>
      ${sel('monYear',D.monitorYears,S.monitorYear)}</div>
    <div class="monitor-row"><span class="req">*</span><span class="mgr-lbl">Квартал</span>
      ${sel('monQuarter',D.monitorQuarters,S.monitorQuarter)}</div>
    <div class="monitor-row"><button class="btn" data-action="monitor-prepare">${I.extdb}Подготовить данные</button>
      <button class="btn" data-action="monitor-export">${I.doc}Экспорт Excel</button></div>
    ${S.monitorPrepared?`<div class="award-found">Данные подготовлены за ${esc(S.monitorYear)} год, ${esc(S.monitorQuarter)}</div>
      <div class="grid-wrap"><table class="grid" id="monitorDataTable"><thead>
      <tr class="cfilter-row">${Array(7).fill(0).map((_,i)=>`<td><input class="inp" data-cfilter="${i}" data-ctable="monitorDataTable"></td>`).join('')}</tr>
      <tr><th style="width:340px">Подразделение</th><th style="width:110px">Подано заявлений</th>
        <th style="width:130px">В электронном виде</th><th style="width:110px">Исполнено</th>
        <th style="width:90px">Отказов</th><th style="width:110px">Ср. срок, дн.</th><th>Дата выгрузки</th></tr></thead>
      <tbody>${rows.map(r=>`<tr class="row"><td>${esc(r.unit)}</td><td>${r.apps}</td><td>${r.el}</td>
        <td>${r.done}</td><td>${r.refused}</td><td>${r.avgTerm}</td><td>${esc(r.date)}</td></tr>`).join('')}</tbody></table></div>`:''}
  </div>`;
}
function monitorServiceDlg(){
  return `<div class="overlay" data-action="monitor-overlay"><div class="dlg monitor-dlg">
    <div class="dlg-head"><div class="dlg-title">Выбор услуги</div><div class="dlg-x" data-action="monitor-cancel">✕</div></div>
    <div class="dlg-body">
      <div class="monitor-svc-list">${D.monitorServices.map((v,i)=>`<div class="monitor-svc-item${v===S.monitorService?' hl':''}"
        data-action="monitor-pick" data-idx="${i}">${esc(v)}</div>`).join('')}</div>
    </div>
    <div class="dlg-foot"><button class="btn" data-action="monitor-cancel">Отмена</button></div>
  </div></div>`;
}
/* --- Архив (image-196/197) --- */
/* --- постраничный вывод (инкремент 30: ~300 записей в архиве) --- */
function archivePager(total, page, sec, per){
  const pages=Math.max(1, Math.ceil(total/(per||40)));
  const cur=Math.min(Math.max(1,page||1), pages);
  const btns=[[1,'1']];
  let start=Math.max(2, cur-2), end=Math.min(pages-1, cur+2);
  if(start>2) btns.push(['…','']);
  for(let i=start;i<=end;i++) btns.push([i,String(i)]);
  if(end<pages-1) btns.push(['…','']);
  if(pages>1) btns.push([pages,String(pages)]);
  const items=btns.map(b=> b[1]
    ? `<button class="pg-btn${b[0]===cur?' active':''}" data-action="archive-page" data-sec="${sec}" data-page="${b[0]}">${b[1]}</button>`
    : `<span class="pg-dots">…</span>`).join('');
  const from=total? (cur-1)*(per||40)+1 : 0, to=Math.min(total, cur*(per||40));
  return `<div class="grid-pager"><span class="pg-lbl">Страницы:</span>
    <button class="pg-btn" data-action="archive-page" data-sec="${sec}" data-page="${Math.max(1,cur-1)}" ${cur===1?'disabled':''}>◀</button>
    ${items}
    <button class="pg-btn" data-action="archive-page" data-sec="${sec}" data-page="${Math.min(pages,cur+1)}" ${cur===pages?'disabled':''}>▶</button>
    <span class="pg-info">Записи ${from}–${to} из ${total}</span></div>`;
}
/* Постраничный вывод списков (инкремент 31). data-page-key — ключ в S.page */
function listPager(total, key, per){
  per = per || S.perPage;
  const pages = Math.max(1, Math.ceil(total/per));
  const cur = Math.min(Math.max(1, S.page[key]||1), pages);
  S.page[key] = cur;
  const from = total? (cur-1)*per+1 : 0, to = Math.min(total, cur*per);
  const mk=(p,label,dis,act)=>`<button class="pg-btn${act?' active':''}" data-action="page-go" data-key="${key}" data-page="${p}"${dis?' disabled':''}>${label}</button>`;
  let nums=[];
  const push=(p)=>{ if(nums[nums.length-1]!==p) nums.push(p); };
  push(1);
  for(let p=Math.max(2,cur-2); p<=Math.min(pages-1,cur+2); p++) push(p);
  push(pages);
  let items='';
  nums.forEach((p,i)=>{
    if(i>0 && p-nums[i-1]>1) items+='<span class="pg-dots">…</span>';
    items+=mk(p,String(p),false,p===cur);
  });
  return `<div class="grid-pager"><span class="pg-lbl">Страницы:</span>
    ${mk(Math.max(1,cur-1),'◀',cur===1)}${items}${mk(Math.min(pages,cur+1),'▶',cur===pages)}
    <span class="pg-info">Записи ${from}–${to} из ${total}</span></div>`;
}
/* срез массива под текущую страницу + перерисовка тоста «показано» */
/* записи, попавшие в снимок экрана (id < 10000), показываем первыми */
function snapFirst(arr){ return arr.filter(x=>x.id<10000).concat(arr.filter(x=>x.id>=10000)); }
function pageSlice(arr, key, per){
  per = per || S.perPage;
  const pages = Math.max(1, Math.ceil(arr.length/per));
  const cur = Math.min(Math.max(1, S.page[key]||1), pages);
  S.page[key] = cur;
  return arr.slice((cur-1)*per, cur*per);
}
function archiveTabScreen(){
  const side=`<div class="side side-wide">
    <div class="side-item${S.archiveSection==='weapons'?' active':''}" data-action="archive-section" data-sec="weapons">Оружие</div>
    <div class="side-item${S.archiveSection==='docs'?' active':''}" data-action="archive-section" data-sec="docs">Документы</div></div>`;
  let main;
  if(S.archiveSection==='weapons'){
    const rows=D.archiveWeapons.filter(w=>{
      const f=S.archiveWFilters;
      const m=(v,q)=>!q||String(v||'').toLowerCase().includes(q.toLowerCase());
      return m(w.kind,f.kind)&&m(w.system,f.system)&&m(w.series,f.series)&&m(w.no,f.no)&&
        m(w.year,f.year)&&m(w.model,f.model)&&m(w.note,f.note);
    });
    if(S.archiveWSort){
      const k=S.archiveWSort, dir=S.archiveWSortDir;
      rows.sort((a,b)=>{
        let x=a[k]||'', y=b[k]||'';
        if(k==='no'||k==='year'){ const nx=parseInt(x,10), ny=parseInt(y,10);
          if(!isNaN(nx)&&!isNaN(ny)) return (nx-ny)*dir; }
        return String(x).localeCompare(String(y),'ru')*dir;
      });
    }
    const wTotal=rows.length, wPer=40;
    const wPages=Math.max(1, Math.ceil(wTotal/wPer));
    const wCur=Math.min(S.archiveWPage||1, wPages);
    const wRows=rows.slice((wCur-1)*wPer, wCur*wPer);
    const thSort=(key,title,extra)=>`<th${extra||''} class="th-sort" data-action="archive-sort" data-field="${key}">${title}`+
      (S.archiveWSort===key?` <span class="sort-arr">${S.archiveWSortDir>0?'▲':'▼'}</span>`:'')+`</th>`;
    main=`<div class="archive-main">
      <div class="toolbar">${viewSel()}
        <button class="btn" data-action="archive-open-search">${I.search}Поиск</button>
        <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
        <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <div class="grid-wrap"><table class="grid archive-grid" id="archiveWeaponsTable"><thead>
        <tr class="cfilter-row"><td></td>${['kind','system','series','no','year','model'].map(k=>
          `<td><input class="inp" data-afilter="${k}" value="${esc(S.archiveWFilters[k]||'')}"></td>`).join('')}</tr>
        <tr><th class="epgu-th-doc"></th>${thSort('kind','Вид',' style="width:210px"')}${thSort('system','Система оружия',' style="width:150px"')}
          ${thSort('series','Серия',' style="width:110px"')}${thSort('no','Номер',' style="width:120px"')}${thSort('year','Год изготовления',' style="width:130px"')}
          ${thSort('model','Модель оружия')}</tr></thead>
        <tbody>${wRows.map(w=>`<tr class="row"><td class="epgu-doc">${I.weapon}</td><td>${esc(w.kind)}</td>
          <td>${esc(w.system)}</td><td>${esc(w.series)}</td><td>${esc(w.no)}</td><td>${esc(w.year)}</td>
          <td>${esc(w.model)}</td></tr>`).join('')}</tbody></table>
        ${wRows.length?'':'<div class="grid-empty">Данные не найдены.</div>'}
        ${archivePager(wTotal, wCur, 'weapons', wPer)}</div>
    </div>`;
  } else {
    const rows=D.archiveDocs.filter(d=>{
      const f=S.archiveDFilters;
      const m=(v,q)=>!q||String(v||'').toLowerCase().includes(q.toLowerCase());
      return m(d.doc,f.doc)&&m(d.series,f.series)&&m(d.no,f.no)&&m(d.date,f.date)&&m(d.status,f.status);
    });
    const dTotal=rows.length, dPer=40;
    const dPages=Math.max(1, Math.ceil(dTotal/dPer));
    const dCur=Math.min(S.archiveDPage||1, dPages);
    const dRows=rows.slice((dCur-1)*dPer, dCur*dPer);
    main=`<div class="archive-main">
      <div class="toolbar">${viewSel()}
        <button class="btn" data-action="archive-open-search">${I.search}Поиск</button>
        <div class="radio-grp">
          <label><input type="radio" name="adocmode" ${!S.archiveDocsActive?'checked':''} data-action="archive-doc-mode" data-val="0">Все документы</label>
          <label><input type="radio" name="adocmode" ${S.archiveDocsActive?'checked':''} data-action="archive-doc-mode" data-val="1">Действующие документы</label></div>
        <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <div class="grid-wrap"><table class="grid archive-grid" id="archiveDocsTable"><thead>
        <tr class="cfilter-row"><td></td>${['doc','series','no','date','status'].map(k=>
          `<td><input class="inp" data-adfilter="${k}" value="${esc(S.archiveDFilters[k]||'')}"></td>`).join('')}<td></td></tr>
        <tr><th class="epgu-th-doc"></th><th style="width:150px">Документ</th><th style="width:100px">Серия</th>
          <th style="width:130px">Номер</th><th style="width:130px">Дата</th><th style="width:130px">Статус</th>
          <th>Описание</th></tr></thead>
        <tbody>${dRows.map(d=>`<tr class="row"><td class="epgu-doc">${I.doc}</td><td>${esc(d.doc)}</td>
          <td>${esc(d.series)}</td><td>${esc(d.no)}</td><td>${esc(d.date)}</td><td>${esc(d.status)}</td>
          <td>${esc(d.desc)}</td></tr>`).join('')}</tbody></table>
        ${dRows.length?'':'<div class="grid-empty">Данные не найдены.</div>'}
        ${archivePager(dTotal, dCur, 'docs', dPer)}</div>
    </div>`;
  }
  return `<div class="with-side">${side}<div class="side-main">${main}</div></div>`;
}
function archiveSearchDlg(){
  const isW=S.archiveSection==='weapons';
  const opTxt=['Содержит','Равно'];
  const body = isW ? `
      <div class="srow"><div class="lbl">Серия</div><input class="inp" data-asearch="series"></div>
      <div class="srow"><div class="lbl">Номер</div><input class="inp" data-asearch="no"></div>
      <div class="srow"><div class="lbl">Год изготовления</div><input class="inp" data-asearch="year"></div>
      <div class="srow"><div class="lbl">Производство</div>${sel('aProd',['','Италия','Россия','Германия','США'],'')}</div>
      <div class="srow"><div class="lbl">Примечание</div><input class="inp" data-asearch="note"></div>
      <div class="srow"><div class="lbl">Модель оружия</div><input class="inp" data-asearch="model" value="ABBIATICO &amp; SALVINELLI"></div>
      <div class="srow"><div class="lbl">Объект автоматизации</div><input class="inp" data-asearch="obj"></div>
      <div class="srow"><div class="lbl">Система оружия</div>${sel('aSys',['','ABBIATICO','ТОЗ','ИЖ'],'')}</div>`
    : `
      <div class="srow"><div class="lbl">Номер</div>${sel('adNoOp',opTxt,'Содержит')}<input class="inp" data-adsearch="no" value="789"></div>
      <div class="srow"><div class="lbl">Дата</div>${sel('adDateOp',['Равно','Между'],'Равно')}${dateField('adDate','')}</div>
      <div class="srow"><div class="lbl">Серия</div>${sel('adSerOp',opTxt,'Содержит')}<input class="inp" data-adsearch="series" value="ЛГА"></div>
      <div class="srow"><div class="lbl">Документ</div>${sel('adDocOp',opTxt,'Равно')}${sel('adDoc',['','Лицензия','Разрешение'],'Лицензия')}</div>
      <div class="srow"><div class="lbl">Описание</div>${sel('adDescOp',opTxt,'Равно')}<input class="inp" data-adsearch="desc"></div>`;
  return `<div class="overlay" data-action="archive-overlay"><div class="dlg archive-search-dlg">
    <div class="dlg-head"><div class="dlg-title">Поиск</div><div class="dlg-x" data-action="archive-close-search">✕</div></div>
    <div class="dlg-body">
      <div class="search-collapse"><div class="collapse-btn" data-action="toggle-search-body">${I.chevD}</div></div>
      <div class="match-row"><div class="lbl">Совпадение</div>
        <label class="chk"><input type="radio" name="amatch2" value="all" checked>Все</label>
        <label class="chk"><input type="radio" name="amatch2" value="any">Любой</label></div>
      ${body}
    </div>
    <div class="dlg-foot"><button class="btn" data-action="archive-do-search">Поиск</button>
      <button class="btn" data-action="archive-reset-search">Сброс</button></div>
  </div></div>`;
}

/* --- Электронная очередь (image-198…202) --- */
function queueTabScreen(){
  const side=`<div class="side side-wide">
    <div class="side-item${S.queueSection==='record'?' active':''}" data-action="queue-section" data-sec="record">Запись в эл. очередь</div>
    <div class="side-item${S.queueSection==='schedule'?' active':''}" data-action="queue-section" data-sec="schedule">Расписание</div>
    <div class="side-item${S.queueSection==='stats'?' active':''}" data-action="queue-section" data-sec="stats">Отчетность</div></div>`;
  let main;
  if(S.queueSection==='schedule') main=queueScheduleScreen();
  else if(S.queueSection==='stats') main=queueStatsScreen();
  else main=queueRecordScreen();
  return `<div class="with-side">${side}<div class="side-main">${main}</div></div>`
    + (S.queueCard? queueCardDlg() : '');
}
function queueOrgLine(){
  return `<div class="q-org">Территориальный орган: ${esc(D.queueOrg)}</div>
    <div class="q-toolbar"><button class="btn" data-action="q-search">${I.search}Поиск</button></div>`;
}
function queueRecordScreen(){
  const slots=D.queueSlots.map(t=>{
    const rec=S.queueAppointments[t];
    return `<tr class="row" data-action="q-select-slot" data-slot="${t}">
      <td class="q-edit" data-action="q-edit-slot" data-slot="${t}" title="Открыть карточку заявителя">${I.edit}</td><td>${t}</td><td>${rec?esc(rec.lastName):''}</td><td>${rec?esc(rec.firstName):''}</td>
      <td>${rec?esc(rec.middleName):''}</td><td>${rec?esc(rec.phone):''}</td><td>${rec?esc(rec.service):''}</td></tr>`;
  }).join('');
  return `<div class="q-page">
    <h2 class="q-title">Запись в электронную очередь</h2>
    ${queueOrgLine()}
    <div class="q-date"><span class="mgr-lbl">Дата записи:</span>
      ${dateField('qDate',S.queueDate).replace('data-field="qDate"','data-field="qDate" data-qfield="date"')}</div>
    <div class="q-show"><button class="btn q-big-btn" data-action="q-show-schedule">${I.cal}Показать расписание</button></div>
    <div class="toolbar">
      ${viewSel()}
      <button class="btn" data-action="q-save">${I.save}Сохранить</button>
      <button class="btn" data-action="q-cancel">${I.cancel}Отмена</button>
      <button class="btn" data-action="q-change-status">${I.edit}Сменить статус</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
    <div class="grid-wrap"><table class="grid q-grid" id="queueTable"><thead>
      <tr><th style="width:44px">Ред.</th><th style="width:90px">Время</th><th style="width:180px">Фамилия</th>
        <th style="width:160px">Имя</th><th style="width:170px">Отчество</th><th style="width:180px">Тел.</th>
        <th>Услуга</th></tr></thead>
      <tbody>${slots}</tbody></table></div>
  </div>`;
}
function queueCardDlg(){
  const c=S.queueCard;
  return `<div class="overlay" data-action="q-card-overlay"><div class="dlg q-card-dlg">
    <div class="dlg-head"><div class="dlg-title">Карточка заявителя</div><div class="dlg-x" data-action="q-card-cancel">✕</div></div>
    <div class="dlg-body">
      ${frow('Код заявки',`<span class="q-card-code">${esc(c.code)}</span>`)}
      ${frow('Услуга',`<span class="q-card-svc">${esc(c.service)}</span>`)}
      <div class="q-card-svcbtn"><button class="btn" data-action="q-card-pick-service">${I.search}Выбрать услугу</button></div>
      ${frow('Дата приема',`<span>${esc(c.date)}</span>`)}
      ${frow('Время приема',`<span>${esc(c.time)}</span>`)}
      ${frow('Фамилия',`<input class="inp" data-qcard="lastName" value="${esc(c.lastName)}">`,true)}
      ${frow('Имя',`<input class="inp" data-qcard="firstName" value="${esc(c.firstName)}">`,true)}
      ${frow('Отчество',`<input class="inp" data-qcard="middleName" value="${esc(c.middleName)}">`)}
      ${frow('E-mail',`<input class="inp" data-qcard="email" value="${esc(c.email)}">`)}
      ${frow('Тел.',`<input class="inp" data-qcard="phone" value="${esc(c.phone)}">`,true)}
    </div>
    <div class="dlg-foot"><button class="btn btn-primary" data-action="q-card-ok">OK</button>
      <button class="btn" data-action="q-card-cancel">Отмена</button></div>
  </div></div>`;
}
/* ---- Расписание приёма: реальная генерация (инкремент 32) ---- */
const Q_WD=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
const Q_WDFULL=['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'];
function qParse(str){
  const m=/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(String(str||'').trim());
  return m? new Date(+m[3], +m[2]-1, +m[1]) : null;
}
function qFmt(dt){ return `${String(dt.getDate()).padStart(2,'0')}.${String(dt.getMonth()+1).padStart(2,'0')}.${dt.getFullYear()}`; }
function qMonthIdx(name){ const i=D.queueMonths.indexOf(name); return i<0?0:i; }
/** Рабочие дни выбранного месяца без праздников */
function qWorkDays(){
  /* год/месяц читаем из открытого селекта (до перерисовки), иначе — из состояния */
  const yEl=$('#content [data-field="qYear"]'), mEl=$('#content [data-field="qMonth"]');
  const y=Number(yEl&&yEl.dataset.value)||Number(S.qYear)||new Date().getFullYear();
  const m=qMonthIdx((mEl&&mEl.dataset.value)||S.qMonth);
  const hol=qHolidayList();
  const out=[];
  const last=new Date(y,m+1,0).getDate();
  for(let d=1; d<=last; d++){
    const dt=new Date(y,m,d);
    const wd=Q_WDFULL[dt.getDay()];
    if(S.qDays.indexOf(wd)<0) continue;
    if(hol.indexOf(qFmt(dt))>=0) continue;
    out.push(dt);
  }
  return out;
}
function qHolidayList(){
  /* список праздников общий для всех лет; в расписание не попадают только
     даты, совпадающие с выбранным месяцем */
  const all=[];
  Object.keys(S.qHolyears||{}).forEach(y=>(S.qHolyears[y]||[]).forEach(v=>{ if(all.indexOf(v)<0) all.push(v); }));
  const key=v=>{ const p=String(v).split('.'); return (+p[2])*10000+(+p[1])*100+(+p[0]); };
  return all.sort((a,b)=>key(a)-key(b));
}
function qSlotsFor(date){
  // интервалы приёма с шагом 30 минут, перерыв исключается
  const toMin=t=>{ const p=String(t||'0:0').split(':'); return (+p[0])*60+(+p[1]||0); };
  const fmt=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
  const from=toMin(S.qFrom), to=toMin(S.qTo), bf=toMin(S.qBreakFrom), bt=toMin(S.qBreakTo);
  const out=[];
  for(let m=from; m+30<=to; m+=30){
    if(bf<bt && m>=bf && m<bt) continue;
    out.push(fmt(m)+'–'+fmt(m+30));
  }
  return out;
}
function qScheduleScreen(){ return queueScheduleScreen(); }
function queueScheduleScreen(){
  const work=qWorkDays();
  const hol=qHolidayList();
  const days=work.map(dt=>{
    const row=S.queueAppointments[qFmt(dt)+' '+S.qFrom];
    const day=qFmt(dt).slice(0,5);
    return `<tr class="row" data-action="q-pick-day" data-date="${qFmt(dt)}"><td>${qFmt(dt)}</td>
      <td>${Q_WD[dt.getDay()]}</td><td>${esc(qSlotsFor(dt).join(', ')||'—')}</td></tr>`;
  }).join('');
  const wdChips=Q_WDFULL.map(w=>{
    const on=S.qDays.indexOf(w)>=0;
    return `<label class="q-wd"><input type="checkbox" data-qwd="${w}" ${on?'checked':''} style="margin:0 3px 0 0">${w.slice(0,2)}</label>`;
  }).join(' ');
  return `<div class="q-page">
    <h2 class="q-title q-title-left">Расписание</h2>
    ${queueOrgLine()}
    <div class="q-sched-wrap">
      <div class="q-sched-form">
        <div class="q-row"><span class="req">*</span><span class="mgr-lbl">Год</span>${sel('qYear',[(new Date().getFullYear()-2),(new Date().getFullYear()-1),new Date().getFullYear()].map(String),S.qYear)}</div>
        <div class="q-row"><span class="req">*</span><span class="mgr-lbl">Месяц</span>${sel('qMonth',D.queueMonths,S.qMonth)}</div>
        <div class="q-row q-row-days"><span class="req">*</span><span class="mgr-lbl">Дни недели</span>
          <div class="q-days-box">
            <div class="q-weekdays">${esc(S.qDays.join('; '))}</div>
            <div class="q-wd-row">${wdChips}</div></div></div>
        <div class="q-row"><span class="req">*</span><span class="mgr-lbl">Время с:</span>${sel('qFrom',D.queueHours,S.qFrom)}</div>
        <div class="q-row"><span class="req">*</span><span class="mgr-lbl">Время до:</span>${sel('qTo',D.queueHours,S.qTo)}</div>
        <div class="q-break-title">Перерыв:</div>
        <div class="q-row"><span class="mgr-lbl">C:</span>${sel('qBreakFrom',D.queueBreaks,S.qBreakFrom)}
          <span class="mgr-lbl">До:</span>${sel('qBreakTo',D.queueBreaks,S.qBreakTo)}</div>
        <div class="q-holidays">
          <div class="q-holidays-head"><span class="at-tw">▾</span>Праздничные дни
            <button class="btn" data-action="q-add-holiday">${I.check}Добавить</button>
            <button class="btn q-red" data-action="q-clear-holidays">${I.cancel}Очистить</button></div>
          <div class="q-hint">${I.info}Внимание! Указанные даты не войдут в расписание.</div>
          <div class="q-hol-row"><span class="mgr-lbl">Выбрать день</span>
            ${dateField('qHolDate',S.qHolDate||'').replace('data-field="qHolDate"','data-field="qHolDate" data-qfield="holiday"')}</div>
          <div class="q-hol-row"><span class="mgr-lbl">Список праздников:</span>
            <div class="q-hol-list">${hol.map(esc).join('\n')}</div></div>
        </div>
        <div class="q-build"><button class="btn q-big-btn" data-action="q-build">${I.cal}Сформировать расписание</button></div>
      </div>
      <div class="q-sched-grid">
        <div class="toolbar">${viewSel()}<button class="btn" data-action="q-refresh">${I.extdb}Обновить</button></div>
        <div class="grid-wrap"><table class="grid q-cal" id="qCalTable"><thead>
          <tr><th style="width:110px">Дата</th><th style="width:70px">День</th><th>Время приема</th></tr></thead>
          <tbody>${days||'<tr><td colspan="3">Нет рабочих дней в выбранном месяце.</td></tr>'}</tbody></table></div>
        ${S.qScheduleBuilt?`<div class="award-found">Расписание сформировано: ${work.length} дн., ${qSlotsFor().length} интервалов приёма в день</div>`:''}
      </div>
    </div>
  </div>`;
}
function queueStatsScreen(){
  return `<div class="q-page">
    <h2 class="q-title">Отчетность</h2>
    ${queueOrgLine()}
    <div class="q-period"><span class="mgr-lbl">С:</span>
      ${dateField('qStatFrom',S.qStatFrom).replace('data-field="qStatFrom"','data-field="qStatFrom" data-qfield="statFrom"')}
      <span class="mgr-lbl">По:</span>
      ${dateField('qStatTo',S.qStatTo).replace('data-field="qStatTo"','data-field="qStatTo" data-qfield="statTo"')}</div>
    <div class="q-stats-btn"><button class="btn" data-action="q-refresh-stats">${I.extdb}Обновить статистику</button></div>
    <table class="grid q-stats-table" id="qStatsTable"><thead>
      <tr><th></th><th>Прием назначен</th><th style="width:90px">Кол-во</th></tr></thead>
      <tbody>
        <tr><td rowspan="2">${esc(D.queueOrg)}</td><td>Прием назначен</td><td>${S.qStatCount}</td></tr>
        <tr><td>Всего:</td><td>${S.qStatCount}</td></tr>
        <tr><td colspan="2">Итого:</td><td>${S.qStatCount}</td></tr>
      </tbody></table>
  </div>`;
}

/* --- СЦУО: подсистема аудита работы пользователей (image-203…213) --- */
function auditTabCols(){
  return S.auditTab==='sessions' ? D.auditSessionColumns : D.auditColumns;
}
function auditRowData(r){
  // r — массив из D.auditActions / D.auditSessions
  if(S.auditTab==='sessions')
    return {id:r[0], user:r[1], from:r[2], to:r[3], dept:r[4]};
  return {id:r[0], session:r[1], kind:r[2], object:r[3],
    result:r[3] ? (D.auditResults[r[3]]||'') : '',
    date:D.auditDates[r[1]]||'14.09.2012',
    sql:r[2]==='SEARCH' ? 'SELECT ObjectID FROM Weapons WHERE ...' : 'SELECT * FROM WeaponCard WHERE ObjectID=?'};
}
function auditVisibleColsIds(){
  if(S.auditTab==='sessions') return S.auditSesCols || D.auditSessionColumns.map(c=>c.id);
  return S.auditCols || D.auditColumns.map(c=>c.id);
}
function auditVisibleCols(){
  const ids=auditVisibleColsIds();
  return auditTabCols().filter(c=>ids.indexOf(c.id)>=0);
}
function auditScreen(){
  const tabs=[['sessions','Сессии'],['actions','Действия']];
  const cols=auditVisibleCols();
  const src = S.auditTab==='sessions' ? D.auditSessions : S.auditActions.data;
  let data = src.map(auditRowData);
  // сортировка
  const sc=S.auditSort.col;
  if(sc && auditVisibleColsIds().indexOf(sc)>=0){
    const dir=S.auditSort.dir;
    data = data.slice().sort((a,b)=>{
      const A=String(a[sc]||''), B=String(b[sc]||'');
      const n=parseFloat(A), m=parseFloat(B);
      let r = (!isNaN(n)&&!isNaN(m)&&A!==''&&B!=='') ? n-m : A.localeCompare(B,'ru');
      return dir==='asc'? r : -r;
    });
  }
  const head = cols.map(c=>{
    const arrow = S.auditSort.col===c.id ? `<span class="au-sort au-sort-${S.auditSort.dir}">${S.auditSort.dir==='asc'?'▲':'▼'}</span>` : '';
    return `<th style="${c.w?`width:${c.w}`:''}" class="au-th" data-action="audit-sort-col" data-col="${c.id}"
      title="Сортировать по «${esc(c.label)}»">${esc(c.label)}${arrow}</th>`;
  }).join('');
  const filt = cols.map(c=>`<td><input class="inp" data-aufilter="${c.id}"></td>`).join('');
  const body = data.map(r=>{
    const hl = S.auditTab==='sessions' ? S.auditSelSession===r.id : S.auditSelAction===r.id;
    const hl2 = S.auditTab==='actions' && S.auditMulti.indexOf(r.id)>=0;
    const cells = cols.map(c=>`<td>${esc(r[c.id]||'')}</td>`).join('');
    return `<tr class="row${hl?' au-cur':''}${hl2?' au-sel':''}" data-action="audit-pick-row" data-id="r${esc(r.id)}">${cells}</tr>`;
  }).join('');
  const cur=(S.auditActions.data.find(a=>a[0]===S.auditSelAction)||['','',''])[1];
  const cnt=cur? S.auditActions.data.filter(a=>a[1]===cur).length : 0;
  const extra = S.auditTab==='actions' && cur
    ? `<div class="au-bottom">Другие действия той же сессии: <b>${esc(cur)}</b> — ${cnt} записей</div>`
    : '';
  return `<div class="audit-page">
    <div class="audit-head">СЦУО "Подсистема аудита работы пользователей"</div>
    <div class="audit-tabs">${tabs.map(([id,l])=>`<div class="audit-tab${id===S.auditTab?' active':''}" data-action="audit-tab" data-atab="${id}">${l}</div>`).join('')}
      <a class="audit-adm-open" data-action="adm-menu-open" title="Меню администрирования">Администрирование ▸</a>
      <a class="audit-arm-link" data-action="arm-open" title="Открыть АРМ СЦУО">АРМ СЦУО ⧉</a></div>
    <div class="toolbar au-toolbar">
      <div class="au-view" data-action="audit-viewmenu">Представление<span class="au-caret">▾</span></div>
      <button class="btn btn-icon au-view-ic" data-action="audit-view" title="Представление — открыть запись">${I.extdb}</button>
      <button class="btn${S.auditDetached?' active':''}" data-action="audit-detach" title="Отсоединить">${I.detach}Отсоединить</button>
      ${S.auditViewOpen? auditViewMenu() : ''}</div>
    <div class="grid-wrap">${S.auditDetached? '<div class="au-detached">Представление отсоединено (демонстрация)</div>' : ''}
      <table class="grid audit-grid" id="auditTable"><thead>
        <tr class="cfilter-row">${filt}</tr>
        <tr>${head}</tr></thead><tbody>${body}</tbody></table></div>
    ${extra}
    ${S.auditOrderDlg? auditOrderDlg() : ''}
  </div>`;
}
function auditViewMenu(){
  const cols=auditTabCols();
  return `<div class="au-menu">
    <div class="au-mi au-mi-parent" data-action="audit-menu-cols"><span>Столбцы</span><span class="au-arrow">▸</span></div>
    <div class="au-mi" data-action="audit-detach">Отсоединить</div>
    <div class="au-sep"></div>
    <div class="au-mi au-mi-parent" data-action="audit-menu-sort"><span>Сортировать</span><span class="au-arrow">▸</span></div>
    <div class="au-mi" data-action="audit-menu-order">Изменить порядок столбцов...</div>
    <div class="au-sep"></div>
    <div class="au-mi au-mi-check${S.auditPFE?' checked':''}" data-action="audit-toggle-pfe"><span class="au-chk">${S.auditPFE?'✔':''}</span>Запросы по примеру</div>
    ${S.auditSubMenu==='cols' ? `<div class="au-sub au-sub-cols">
      <div class="au-mi" data-action="audit-cols-all"><b>Показать все</b></div>
      ${cols.map(c=>`<div class="au-mi au-mi-check" data-action="audit-col-toggle" data-col="${c.id}">
        <span class="au-chk">${auditVisibleColsIds().indexOf(c.id)>=0?'✔':''}</span>${esc(c.label)}</div>`).join('')}</div>` : ''}
    ${S.auditSubMenu==='sort' ? `<div class="au-sub au-sub-sort">
      ${cols.map(c=>`<div class="au-mi" data-action="audit-sort-set" data-col="${c.id}">
        ${esc(c.label)}${S.auditSort.col===c.id?(S.auditSort.dir==='asc'?' ▲':' ▼'):''}</div>`).join('')}
      <div class="au-sep"></div>
      <div class="au-mi" data-action="audit-sort-clear">Сбросить сортировку</div></div>` : ''}
  </div>`;
}
function auditOrderDlg(){
  const cols=auditTabCols();
  return `<div class="overlay" data-action="audit-close-order"><div class="dlg au-order-dlg">
    <div class="dlg-head"><div class="dlg-title">Изменить порядок столбцов</div>
      <div class="dlg-x" data-action="audit-close-order">✕</div></div>
    <div class="dlg-body">
      <div class="au-order-lbl">Видимые столбцы</div>
      <div class="au-order-list">${cols.map((c,i)=>`<div class="au-order-item${S.auditOrder===i?' hl':''}" data-action="audit-order-pick" data-idx="${i}">${esc(c.label)}</div>`).join('')}</div>
    </div>
    <div class="dlg-foot au-order-foot">
      <div class="au-order-btns">
        <button class="btn" data-action="audit-order-up" title="Выше">△</button>
        <button class="btn" data-action="audit-order-down" title="Ниже">▽</button>
      </div>
      <div class="au-order-ok"><button class="btn" data-action="audit-close-order">OK</button>
        <button class="btn" data-action="audit-close-order">Отмена</button></div>
    </div>
  </div></div>`;
}
function auditMoveCol(d){
  const cols=auditTabCols(); const i=S.auditOrder, j=i+d;
  if(j<0||j>=cols.length) return;
  const t=cols[i]; cols[i]=cols[j]; cols[j]=t; S.auditOrder=j; render();
}
function usersTabScreen(){
  const side=appsSideMenu();
  const main = S.usersScreen==='card' ? userCardScreen() : usersListScreen();
  return `<div class="with-side">${side}<div class="side-main users-main">${main}</div></div>`;
}
/* --- Управление пользователями: карточка (image-204) --- */
function userCardScreen(){
  const u=S.userCard;
  const roleOpts=D.userRoles.map(r=>`<option value="${esc(r)}"${u.role===r?' selected':''}>${esc(r)}</option>`).join('');
  return `<div class="user-page">
    <div class="user-form">
      <div class="urow"><span class="req">*</span><span class="ulbl">Пользователь(OS)</span>
        <input class="inp" data-userfield="os" value="${esc(u.os)}" style="width:620px"></div>
      <div class="urow"><span class="ulbl u-ind">Пользователь(DB)</span>
        <input class="inp" data-userfield="db" value="${esc(u.db)}"></div>
      <div class="urow"><span class="ulbl">Фамилия</span><input class="inp" data-userfield="last" value="${esc(u.last)}"></div>
      <div class="urow"><span class="ulbl">Имя</span><input class="inp" data-userfield="first" value="${esc(u.first)}"></div>
      <div class="urow"><span class="ulbl">Отчество</span><input class="inp" data-userfield="middle" value="${esc(u.middle)}"></div>
      <div class="urow"><span class="ulbl">Роль</span>
        <select class="inp uselect" data-userfield="role"><option value=""></option>${roleOpts}</select></div>
      <div class="urow"><span class="ulbl">Администратор?</span>
        <input type="checkbox" class="uchk" data-userfield="admin"${u.admin?' checked':''}></div>
      <div class="urow"><span class="ulbl">EMail</span><input class="inp" data-userfield="email" value="${esc(u.email)}"></div>
      <div class="urow"><span class="ulbl">Хост</span><input class="inp" data-userfield="host" value="${esc(u.host)}"></div>
      <div class="urow"><span class="ulbl">Пароль</span><input class="inp upass" type="password" data-userfield="pwd"></div>
      <div class="urow"><span class="ulbl">Подтверждение</span><input class="inp upass" type="password" data-userfield="pwd2"></div>
      <div class="urow"><span class="ulbl">Описание</span><input class="inp" data-userfield="desc" value="${esc(u.desc)}"></div>
      <div class="urow"><span class="ulbl">Дата изменения пароля</span>
        ${dateField('uPwdDate',u.pwdChanged).replace('data-field="uPwdDate"','data-field="uPwdDate" data-userdate="pwdChanged"')}</div>
      <div class="urow"><span class="ulbl">Дата создания</span>
        ${dateField('uCreated',u.created).replace('data-field="uCreated"','data-field="uCreated" data-userdate="created"')}</div>
      <div class="urow"><span class="ulbl">Заблокирован</span>
        ${dateField('uBlocked',u.blocked).replace('data-field="uBlocked"','data-field="uBlocked" data-userdate="blocked"')}</div>
      <div class="urow"><span class="ulbl">Дата окончания</span>
        ${dateField('uEnd',u.endDate).replace('data-field="uEnd"','data-field="uEnd" data-userdate="endDate"')}</div>
    </div>
    <div class="user-actions">
      <button class="btn btn-primary" data-action="user-save">Сохранить</button>
      <button class="btn" data-action="user-cancel">Отмена</button>
      <button class="btn" data-action="user-new">Новый</button>
      <button class="btn" data-action="user-delete">Удалить</button>
    </div>
  </div>`;
}
function usersFiltered(){
  const f=S.usersFilters||{};
  return D.users.map((u,i)=>({u,i})).filter(({u})=>{
    const full=[u.os,u.last,u.first,u.middle,u.role,u.host].join(' ').toLowerCase();
    if(f.q && !full.includes(String(f.q).toLowerCase())) return false;
    if(f.role && f.role!=='Все' && (u.role||'')!==f.role) return false;
    if(f.admin==='Да' && !u.admin) return false;
    if(f.blocked==='Заблокированные' && !u.blocked) return false;
    return true;
  });
}
function usersListScreen(){
  if(!S.usersFilters)S.usersFilters={};
  const all=usersFiltered();
  const rows=pageSlice(all,'users').map(({u,i})=>`<tr class="row${i===S.userIdx?' selected':''}" data-action="user-pick" data-idx="${i}">
    <td>${esc(u.os)}</td><td>${esc(u.last)} ${esc(u.first)} ${esc(u.middle)}</td><td>${esc(u.role)}</td>
    <td>${u.admin?'Да':''}</td><td>${esc(u.host)}</td><td>${esc(u.pwdChanged)}</td><td>${esc(u.blocked)}</td></tr>`).join('');
  return `<div class="user-page">
    <h2 class="user-title">Управление пользователями</h2>
    <div class="toolbar">
      <button class="btn" data-action="user-new">Создать</button>
      <button class="btn" data-action="user-edit">Изменить</button>
      <button class="btn" data-action="user-delete">Удалить</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button>
      <span class="users-found">Всего пользователей: <b>${D.users.length}</b>, найдено: <b>${all.length}</b></span></div>
    <div class="users-filters">
      <input class="inp" id="usersQ" placeholder="Пользователь, ФИО, хост…" value="${esc(S.usersFilters.q||'')}" data-users-q="1">
      <span class="mgr-lbl">Роль</span><select class="inp" data-users-role="1">
        ${['Все'].concat(D.userRoles||[]).map(r=>`<option${(S.usersFilters.role||'Все')===r?' selected':''}>${esc(r)}</option>`).join('')}</select>
      <span class="mgr-lbl">Администратор</span><select class="inp" data-users-admin="1">
        ${['Все','Да'].map(r=>`<option${(S.usersFilters.admin||'Все')===r?' selected':''}>${r}</option>`).join('')}</select>
      <span class="mgr-lbl">Состояние</span><select class="inp" data-users-blocked="1">
        ${['Все','Заблокированные'].map(r=>`<option${(S.usersFilters.blocked||'Все')===r?' selected':''}>${r}</option>`).join('')}</select>
    </div>
    <div class="grid-wrap"><table class="grid users-grid" id="usersTable"><thead>
      <tr><th style="width:170px">Пользователь(OS)</th><th style="width:220px">Фамилия Имя</th><th style="width:150px">Роль</th>
        <th style="width:110px">Администратор?</th><th style="width:120px">Хост</th>
        <th style="width:150px">Дата изм. пароля</th><th style="width:130px">Заблокирован</th></tr></thead>
      <tbody>${rows}</tbody></table>
      ${all.length?'':'<div class="grid-empty">Данные не найдены.</div>'}
      ${listPager(all.length,'users')}</div>
  </div>`;
}


/* ---------------- Экспорт в Excel (XLS) и печать (инкр. 23) ---------------- */
function tableToHtml(sel, title){
  const t=$(sel); if(!t) return '';
  const clone=t.cloneNode(true);
  clone.querySelectorAll('.cfilter-row').forEach(r=>r.remove());
  const head=clone.querySelector('thead');
  const body=clone.querySelector('tbody');
  const rows=[];
  rows.push(`<tr><td colspan="9" style="font-weight:bold;font-size:13pt">${esc(title)}</td></tr>`);
  rows.push(`<tr><td colspan="9">Дата формирования: ${fmtDate(new Date())}</td></tr>`);
  if(head){
    const h=Array.from(head.querySelectorAll('tr')).pop();
    rows.push('<tr>'+Array.from(h.children).map(th=>`<td style="font-weight:bold;background:#dbe5ee;border:1px solid #999">${esc(th.textContent)}</td>`).join('')+'</tr>');
  }
  if(body) Array.from(body.querySelectorAll('tr')).forEach(tr=>{
    rows.push('<tr>'+Array.from(tr.children).map(td=>`<td style="border:1px solid #bbb">${esc(td.textContent)}</td>`).join('')+'</tr>');
  });
  return `<html><head><meta charset="utf-8"></head><body><table border="1">${rows.join('')}</table></body></html>`;
}
/* Экспорт произвольного набора строк в .xls (инкремент 34) */
function exportRowsXls(title, cols, rows, filename){
  const head='<tr>'+cols.map(c=>`<th style="border:1px solid #bbb;background:#eef4f8">${esc(c[1])}</th>`).join('')+'</tr>';
  const body=rows.map(r=>'<tr>'+cols.map(c=>`<td style="border:1px solid #bbb">${esc(String(r[c[0]]===undefined?'':r[c[0]]))}</td>`).join('')+'</tr>').join('');
  const html=`<html><head><meta charset="utf-8"></head><body><h3>${esc(title)}</h3><table border="1">${head}${body}</table></body></html>`;
  const blob=new Blob(['\ufeff'+html], {type:'application/vnd.ms-excel;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download=filename||'report.xls';
  document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast('Отчет экспортирован в Excel ('+(filename||'report.xls')+')','check');
}
function exportCroco(title, sel, filename){
  const html=tableToHtml(sel, title);
  if(!html){ toast('Нет данных для экспорта','warn'); return; }
  const blob=new Blob(['\ufeff'+html], {type:'application/vnd.ms-excel;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=filename||'report.xls';
  document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  toast('Отчет экспортирован в Excel ('+(filename||'report.xls')+')','check');
}
function printTable(title, sel){
  const html=tableToHtml(sel, title);
  if(!html){ toast('Нет данных для печати','warn'); return; }
  const w=window.open('', '_blank');
  if(!w){ toast('Разрешите всплывающие окна для печати','warn'); return; }
  const st='<'+'script>window.onload=function(){window.print()};<'+'/script>';
  w.document.write('<html><head><meta charset="utf-8"><title>'+esc(title)+'</title>'
    +'<style>body{font:12px Tahoma,Arial,sans-serif;padding:14px}table{border-collapse:collapse}'
    +'td,th{border:1px solid #999;padding:2px 5px}</style></head><body>'+html+st+'</body></html>');
  w.document.close();
  toast('Отчет отправлен на печать','check');
}
function printHelp(){
  const t=D.helpTopics.find(x=>x.id===S.helpTopic)||D.helpTopics[0];
  const w=window.open('','_blank');
  if(!w){ toast('Разрешите всплывающие окна для печати','warn'); return; }
  const body=t.blocks.map(([k,v])=>{
    if(k==='p') return '<p>'+v+'</p>';
    if(k==='h') return '<h3>'+esc(v)+'</h3>';
    if(k==='ul'||k==='ol') return '<'+k+'>'+v.map(x=>'<li>'+x+'</li>').join('')+'</'+k+'>';
    if(k==='dl') return '<table border="1" cellpadding="3" style="border-collapse:collapse">'+v.map(([a,bb])=>
      '<tr><td><b>'+esc(a)+'</b></td><td>'+bb+'</td></tr>').join('')+'</table>';
    return ''; }).join('');
  w.document.write('<html><head><meta charset="utf-8"><title>'+esc(t.title)+'</title>'
    +'<style>body{font:12px Tahoma,Arial,sans-serif;padding:18px}h3{color:#755601;font-size:12px}'
    +'h1{font-size:15px}</style></head><body><h1>'+esc(t.title)+'</h1>'+body
    +'<p style="margin-top:18px;color:#5a6b7d">(c) Министерство внутренних дел Российской Федерации, '+curYear()+'</p>'
    +'<scr'+'ipt>window.onload=function(){window.print()};</scr'+'ipt></body></html>');
  w.document.close();
  toast('Раздел справки отправлен на печать','check');
}
function promptDate(cur){
  const v=window.prompt('Дата отчета (ГГГГ-ММ-ДД):', cur||'');
  return (v && /^\d{4}-\d{2}-\d{2}$/.test(v.trim())) ? v.trim() : cur;
}

/* --- Инкремент 23: АРМ СЦУО --- */
function armScreen(){
  if(!S.armLogged) return armLoginScreen();
  const tabs=D.armTabs.map(t=>`<div class="arm-tab${t.id===S.armTab?' active':''}" data-action="arm-tab" data-atab="${t.id}">${t.label}</div>`).join('');
  let main;
  if(S.armTab==='home') main=`<div class="arm-body"><div class="arm-plain">АРМ СЦУО</div>
      <p class="arm-note">Выберите раздел: «Просмотр данных» — справочники оружия и карточки, «Администрирование» — управление справочниками и доступом, «Статистика» — статистические отчеты с экспортом в Excel.</p></div>`;
  else if(S.armTab==='data') main=`<div class="arm-body"><a class="arm-link" data-action="arm-open-data">Поиск и просмотр</a></div>`;
  else if(S.armTab==='adm') main=`<div class="arm-body">${armAdminBody()}</div>`;
  else main=armStatScreen();
  return `<div class="arm-frame">
    <div class="arm-head">АРМ СЦУО <button class="btn arm-back" data-action="arm-close">◀ Журнал аудита</button></div>
    <div class="arm-tabs">${tabs}</div>
    ${main}
  </div>`;
}
function armLoginScreen(){
  return `<div class="arm-login">
    <div class="arm-login-art">
      <div class="arm-guns"><img class="arm-guns-img" src="assets/guns-login.png" alt="Оружие"></div>
      <div class="arm-login-title">Админ СЦУО</div>
    </div>
    <div class="arm-login-form">
      <div class="arm-lrow"><span class="arm-llbl">Пользователь</span>
        <input class="inp" id="armUser" value="${esc(S.armUser)}"></div>
      <div class="arm-lrow"><span class="arm-llbl">Пароль</span>
        <input class="inp" type="password" id="armPass" value="${esc(S.armPass)}"></div>
      <div class="arm-lbtn"><button class="btn arm-enter" data-action="arm-enter">Войти</button></div>
    </div>
  </div>`;
}
function armAdminBody(){
  return `<div class="arm-admin">
    <div class="arm-admin-links">
      <a class="arm-link" data-action="arm-admin-acl">Управление доступом</a>
      <a class="arm-link" data-action="arm-goto-audit">Аудит действий пользователей</a>
      <a class="arm-link" data-action="nsi-open">НСИ</a></div>
    ${S.armAdminAcl? `<div class="arm-admin-title">Настройки доступа к АРМ СЦУО</div>
    <div class="arm-acl">
      <span class="arm-acl-lbl">Настройки по умолчанию</span>
      <div class="arm-acl-opts">
        ${[['D','Нет доступа'],['R','Только чтение'],['W','Чтение и запись'],['X','Чтение, запись и удаление']]
          .map(([c,t])=>`<label class="arm-radio"><input type="radio" name="armacl" value="${c}"
            ${S.armAcl===c?'checked':''} data-action="arm-acl" data-val="${c}">${c} - ${t}</label>`).join('')}
      </div>
    </div>
    <button class="btn" data-action="arm-open-data">Перейти к справочникам оружия</button>` : ''}
  </div>`;
}
/* ---- Справочники оружия АРМ СЦУО (инкремент 32: реальные таблицы вместо заглушек) ---- */
function armRefCols(tab){
  const M={
    weapons:[['code','Код','86px'],['series','Серия','64px'],['no','Номер','90px'],['model','Полное наименование модели','170px'],
             ['type','Наименование типа','120px'],['kind','Наименование вида','210px'],['barrels','Кол-во стволов','70px'],
             ['c1','Калибр 1','90px'],['owner','Владелец','80px'],['state','Состояние','190px'],['regDate','Дата регистрации','100px']],
    mvd:[['no','Номер','110px'],['model','Модель','130px'],['cal','Калибр','110px'],['unit','Подразделение','300px'],
         ['holder','Ответственный','200px'],['issueDate','Дата выдачи','100px'],['state','Состояние','120px']],
    state:[['code','Код','86px'],['weapon','Единица оружия','170px'],['state','Состояние','190px'],['date','Дата','100px'],
           ['ground','Основание','190px'],['doc','Документ','230px'],['unit','Подразделение','300px']],
    codes:[['series','Серия','70px'],['no','Номер','92px'],['year','Год производства','100px'],['model','Полное наименование модели','150px'],
           ['type','Наименование типа','120px'],['kind','Наименование вида','180px'],['barrels','Количество стволов','70px'],
           ['c1','Калибр 1','86px'],['c2','Калибр 2','']],
    isf:[['code','Код','80px'],['name','Наименование информационной системы','330px'],['owner','Владелец ИС','180px'],
         ['created','Дата создания','100px'],['version','Версия','90px'],['status','Состояние','170px'],['address','Сетевой адрес','130px']],
    foiv:[['code','Код','86px'],['name','Наименование ФОИВ','420px'],['short','Сокращение','110px'],['inn','ИНН','110px'],
          ['address','Адрес','300px'],['created','Дата образования','110px'],['status','Состояние','130px']],
    models:[['code','Код','80px'],['model','Модель','160px'],['type','Тип','130px'],['kind','Вид','210px'],
            ['barrels','Стволов','70px'],['c1','Калибр 1','90px'],['c2','Калибр 2','100px'],['maker','Производитель','230px'],
            ['country','Страна','100px'],['from','Год начала выпуска','90px']]
  };
  return M[tab]||M.codes;
}
function armRefRows(tab){
  if(tab==='codes') return S.armRows;
  const map={weapons:D.armRefWeapons, mvd:D.armRefMvd, state:D.armRefStates,
             isf:D.armRefIsf, foiv:D.armRefFoiv, models:D.armRefModels};
  const conds=(S.armRefQ&&S.armRefQ.length?S.armRefQ:S.armRefCond);
  return (map[tab]||[]).filter(r=>{
    const res=conds.map(c=>{
      const q=String(c.val||'').trim().toLowerCase();
      if(!q) return true;
      const v=String(r[c.key]!==undefined?r[c.key]:'').toLowerCase();
      if(c.op===1) return v===q;
      if(c.op===2) return v.includes(q);
      if(c.op===3) return v!==q;
      return v.startsWith(q);
    });
    if(!res.length) return true;
    return S.armCombo==='И' ? res.every(Boolean) : res.some(Boolean);
  });
}
function armRefCritHtml(tab){
  const cols=armRefCols(tab);
  const keyOpts=cols.map(c=>`<option value="${c[0]}"${S.armRefCond[0].key===c[0]?' selected':''}>${c[1]}</option>`).join('');
  const condTxt = S.armRefSnap
    ? `Применён запрос: ${S.armRefSnap}`
    : 'Условия не заданы — выводятся все записи справочника';
  return `<div class="arm-crit">
      <div class="arm-crit-row">
        <select class="inp arm-csel" data-armcheck="combo">${D.weaponCombos.map(c=>`<option${c===S.armCombo?' selected':''}>${c}</option>`).join('')}</select>
        <select class="inp arm-asel" data-armcheck="key" style="width:250px!important">${keyOpts}</select>
        <select class="inp arm-osel" data-armcheck="op">${D.weaponOps.map((o,i)=>`<option value="${i}"${i===S.armRefCond[0].op?' selected':''}>${o}</option>`).join('')}</select>
        <input class="inp arm-vsel" data-armcheck="val" value="${esc(S.armRefCond[0].val)}">
      </div>
      <div class="arm-crit-box">${condTxt}</div>
      <div class="arm-crit-btns">
        <button class="btn arm-add-btn" data-action="arm-cond-add" title="Добавить условие">+</button>
        <button class="btn arm-add-btn" data-action="arm-ref-clear" title="Очистить условия">✎</button>
        <button class="btn arm-add-btn" data-action="arm-ref-clear" title="Удалить условие">🗑</button>
      </div>
    </div>
    <div class="arm-run"><button class="btn" data-action="arm-run">Поиск</button></div>`;
}
function armRefScreen(){
  const tabs=D.weaponRefTabs.map(t=>`<div class="arm-ref-tab${t.id===S.armRefTab?' active':''}"
    data-action="arm-ref-tab" data-rtab="${t.id}">${t.label}</div>`).join('');
  const tab=S.armRefTab;
  let rows, cols=armRefCols(tab);
  if(tab==='codes'){
    // справочник кодов оружия: критерии по атрибутам оружия (инкремент 23)
    rows=S.armRows.filter(r=>{
      return S.armCond.every(c=>{
        if(!c.attr||c.attr===0) return true;
        const key={1:'series',2:'no',3:'year',4:'model',5:'type',6:'kind',7:'barrels',8:'c1',9:'c2',10:'c3',11:'c4',12:'cat'}[c.attr];
        if(!key) return true;
        const v=String(r[key]||'').toLowerCase(), q=String(c.val||'').toLowerCase();
        if(!q) return true;
        if(c.op===1) return v===q;
        if(c.op===2) return v.includes(q);
        if(c.op===3) return v!==q;
        return v.startsWith(q);
      });
    });
    const condTxt = S.armSnap || (S.armCond.filter(c=>c.attr&&String(c.val||'').trim()).map(c=>`${esc(D.weaponAttrs[c.attr])} ${esc(D.weaponOps[c.op])} ${esc(c.val)}`).join(' '+S.armCombo+' ') || 'Условия не заданы — выводятся все записи справочника');
    const page=pageSlice(rows,'armcodes');
    const grid=page.map((r,i)=>`<tr class="row" data-action="arm-open-card" data-tab="codes" data-idx="${S.armRows.indexOf(r)}">
      <td>${esc(r.series)}</td><td>${esc(r.no)}</td><td>${esc(r.year)}</td><td>${esc(r.model)}</td>
      <td>${esc(r.type)}</td><td>${esc(r.kind)}</td><td>${esc(r.barrels)}</td><td>${esc(r.c1)}</td><td>${esc(r.c2)}</td></tr>`).join('');
    return `<div class="arm-ref">
      <div class="arm-ref-head">Оружие <button class="btn arm-back" data-action="arm-close-ref">◀ В АРМ СЦУО</button></div>
      <div class="arm-ref-tabs">${tabs}</div>
      <div class="arm-crit">
        <div class="arm-crit-row">
          <select class="inp arm-csel" data-armcheck="combo">${D.weaponCombos.map(c=>`<option${c===S.armCombo?' selected':''}>${c}</option>`).join('')}</select>
          <select class="inp arm-asel" data-armcheck="attr">${D.weaponAttrs.map((a,i)=>`<option value="${i}"${i===S.armCond[0].attr?' selected':''}>${esc(a)}</option>`).join('')}</select>
          <select class="inp arm-osel" data-armcheck="op">${D.weaponOps.map((o,i)=>`<option value="${i}"${i===S.armCond[0].op?' selected':''}>${o}</option>`).join('')}</select>
          <input class="inp arm-vsel" data-armcheck="val" value="${esc(S.armCond[0].val)}">
        </div>
        <div class="arm-crit-box">${condTxt}</div>
        <div class="arm-crit-btns">
          <button class="btn arm-add-btn" data-action="arm-cond-add" title="Добавить условие">+</button>
          <button class="btn arm-add-btn" data-action="arm-cond-clear" title="Очистить условия">✎</button>
          <button class="btn arm-add-btn" data-action="arm-cond-clear" title="Удалить условие">🗑</button>
        </div>
      </div>
      <div class="arm-run"><button class="btn" data-action="arm-run">Поиск</button></div>
      <div class="toolbar arm-tools">
        <button class="btn btn-icon" title="Представление">${I.extdb}</button>
        <button class="btn btn-icon" data-action="arm-export" title="Экспорт в Excel">${I.excel||I.extdb}</button>
        <button class="btn btn-icon" data-action="arm-print" title="Печать">${I.print||I.doc}</button></div>
      <div class="grid-wrap"><table class="grid arm-grid" id="armTable"><thead><tr>
        <th style="width:70px">Серия</th><th style="width:92px">Номер</th><th style="width:100px">Год производства</th>
        <th style="width:150px">Полное наименование модели</th><th style="width:120px">Наименование типа</th>
        <th style="width:180px">Наименование вида</th><th style="width:70px">Количество стволов</th>
        <th style="width:86px">Калибр 1</th><th>Калибр 2</th></tr></thead>
        <tbody>${grid}</tbody></table>
        ${rows.length?listPager(rows.length,'armcodes'):'<div class="grid-empty">Данные не найдены.</div>'}</div>
    </div>`;
  }
  rows=armRefRows(tab);
  const page=pageSlice(rows,'armref');
  const grid=page.map(r=>`<tr class="row" data-action="arm-open-card" data-tab="${tab}" data-idx="${rows.indexOf(r)}">
      ${cols.map(c=>`<td>${esc(r[c[0]])}</td>`).join('')}</tr>`).join('');
  return `<div class="arm-ref">
    <div class="arm-ref-head">Оружие <button class="btn arm-back" data-action="arm-close-ref">◀ В АРМ СЦУО</button></div>
    <div class="arm-ref-tabs">${tabs}</div>
    ${armRefCritHtml(tab)}
    <div class="toolbar arm-tools">
      <button class="btn btn-icon" title="Представление">${I.extdb}</button>
      <button class="btn btn-icon" data-action="arm-export" title="Экспорт в Excel">${I.excel||I.extdb}</button>
      <button class="btn btn-icon" data-action="arm-print" title="Печать">${I.print||I.doc}</button></div>
    <div class="grid-wrap"><table class="grid arm-grid" id="armTable"><thead><tr>
      ${cols.map(c=>`<th style="${c[2]?'width:'+c[2]:''}">${c[1]}</th>`).join('')}</tr></thead>
      <tbody>${grid}</tbody></table>
      ${rows.length?listPager(rows.length,'armref'):'<div class="grid-empty">Данные не найдены.</div>'}</div>
  </div>`;
}
/* категория оружия по виду (для исходных записей справочника кодов) */
function armCardCategory(row){
  const k=String(row.kind||'').toUpperCase();
  if(k.indexOf('БОЕВОЕ')>=0 || k.indexOf('СЛУЖЕБНОЕ')>=0) return '2';
  if(k.indexOf('СПОРТИВНОЕ')>=0) return '4';
  return '1';
}
/* Карточка записи справочника (инкремент 32: открывается по выбранной строке) */
function armCardScreen(){
  const tab=S.armCardTab||'codes';
  const tabs=D.weaponRefTabs.map(t=>`<div class="arm-ref-tab${t.id===tab?' active':''}"
    data-action="arm-ref-tab" data-rtab="${t.id}">${t.label}</div>`).join('');
  const cols=armRefCols(tab);
  const src = tab==='codes' ? S.armRows : (armRefRows(tab));
  const row = src[S.armCardIdx];
  if(!row) return armRefScreen();
  const body=cols.map(c=>`<tr><td class="k">${c[1]}</td><td class="v">${esc(row[c[0]])}</td></tr>`).join('')
    + (tab==='codes'?`<tr><td class="k">Категория</td><td class="v">${esc(row.cat || armCardCategory(row))}</td></tr>`:'');
  const title = tab==='codes'
    ? `<div class="arm-card-title">Оружие ${esc(row.series)} ${esc(row.no)} ${esc(row.model)}</div>`
    : `<div class="arm-card-title">${esc((D.weaponRefTabs.find(t=>t.id===tab)||{}).label||'Запись')} ${esc(row.no||row.code||'')}</div>`;
  const stateVal = row.state || row.status || row.cat || '';
  return `<div class="arm-card">
    <div class="arm-ref-head">Оружие <button class="btn arm-back" data-action="arm-close-ref">◀ В АРМ СЦУО</button></div>
    <div class="arm-ref-tabs">${tabs}</div>
    ${title}
    <table class="arm-card-table">${body}</table>
    <div class="arm-links-title">Связи</div>
    <div class="arm-links-tabs">
      <div class="arm-link-tab${S.armCardLink!=='codes'?' active':''}" data-action="arm-card-link" data-link="state">Состояние</div>
      <div class="arm-link-tab${S.armCardLink==='codes'?' active':''}" data-action="arm-card-link" data-link="codes">Справочник кодов оружия</div></div>
    ${S.armCardLink==='codes'
      ? `<div class="arm-state-box"><div class="arm-state-lbl">Записи справочника кодов с моделью «${esc(row.model||'')}»</div>
          <table class="grid arm-grid"><thead><tr><th style="width:70px">Серия</th><th style="width:92px">Номер</th>
            <th style="width:100px">Год</th><th>Полное наименование модели</th><th style="width:90px">Калибр 1</th></tr></thead>
          <tbody>${D.weaponCodes.filter(r=>r.model===row.model).slice(0,20).map(r=>`<tr class="row"><td>${esc(r.series)}</td>
            <td>${esc(r.no)}</td><td>${esc(r.year)}</td><td>${esc(r.model)}</td><td>${esc(r.c1)}</td></tr>`).join('')
            || '<tr><td colspan="5">Связанных записей не найдено.</td></tr>'}</tbody></table></div>`
      : `<div class="arm-state-box"><div class="arm-state-lbl">Состояние</div>
          <div>${esc(stateVal||'Учтено АИПС "Оружие МВД"')}</div>
          <div class="arm-state-lbl">Дата изменения состояния</div>
          <div>${esc(row.stateDate||row.date||row.issueDate||row.regDate||row.created||'—')}</div></div>`}
    <div class="arm-card-back"><button class="btn" data-action="arm-back-ref">Назад к справочнику</button>
      <button class="btn" data-action="arm-close-ref">◀ В АРМ СЦУО</button></div>
  </div>`;
}
function armStatScreen(){
  const menu=D.statMenu.map((m,i)=>`<a class="arm-stat-link${i===S.armStatIdx?' active':''}" data-action="arm-stat-pick" data-idx="${i}">${m}</a>`).join('');
  const rows=D.statKinds.map(([k,v])=>`<tr><td>${esc(k)}</td><td class="num">${v}</td><td></td></tr>`).join('');
  const total=D.statKinds.reduce((a,[,v])=>a+v,0);
  const titleMap=['по видам оружия','по типам оружия','по моделям оружия','по статусам','по загрузкам','по запросам'];
  const title=`Статистический отчет ${titleMap[S.armStatIdx]||''} АИПС "Оружие МВД" за ${S.armStatDate}`;
  if(S.armStatIdx===6){
    S.armCardTab='codes';
    const k=D.weaponCodes.findIndex(r=>String(r.model||'').indexOf('ИЖ-26Е')===0);
    if(S.armCardIdx<0||!D.weaponCodes[S.armCardIdx]) S.armCardIdx=k<0?0:k;
    return `<div class="arm-stat">
      <div class="arm-stat-head">СЦУО: Статистические отчеты АИПС "Оружие МВД"</div>
      <div class="arm-stat-wrap"><div class="arm-stat-menu">${menu}</div>
        <div class="arm-stat-main">${armCardScreen()}</div></div></div>`;
  }
  return `<div class="arm-stat">
    <div class="arm-stat-head">СЦУО: Статистические отчеты АИПС "Оружие МВД"</div>
    <div class="arm-stat-wrap"><div class="arm-stat-menu">${menu}</div>
      <div class="arm-stat-main">
        <div class="arm-stat-title">${esc(title)}</div>
        <div class="toolbar arm-stat-tools">
          <button class="btn" data-action="arm-stat-export">${I.excel||I.extdb}Экспорт Excel</button>
          <button class="btn" data-action="arm-stat-print">${I.print||I.doc}Печать</button>
          <button class="btn" data-action="arm-stat-date">Дата отчета: ${esc(S.armStatDate)}</button></div>
        <table class="grid arm-stat-table" id="armStatTable"><thead>
          <tr><th></th><th style="width:110px">Количество</th><th style="width:120px"></th></tr></thead>
          <tbody>${rows}<tr class="arm-total"><td>ВСЕГО:</td><td class="num">${total}</td><td></td></tr></tbody></table>
      </div></div></div>`;
}

/* --- Инкремент 24: АРМ Ведение глобальных классификаторов (image-226…234) --- */
function nsiLoginScreen(){
  return `<div class="nsi-login">
    <div class="nsi-login-head">${armHeaderHtml()}</div>
    <div class="nsi-login-body">
      <div class="nsi-login-title">Введите имя пользователя и пароль для входа в систему</div>
      <div class="nsi-lrow"><span class="req">*</span><span class="nsi-llbl">Имя пользователя:</span>
        <input class="inp" id="nsiUser" value="${esc(S.nsiUser)}"></div>
      <div class="nsi-lrow"><span class="req">*</span><span class="nsi-llbl">Пароль:</span>
        <input class="inp" type="password" id="nsiPass" value="${esc(S.nsiPass)}"></div>
      <div class="nsi-lbtn"><button class="btn nsi-enter" data-action="nsi-enter">Вход</button></div>
    </div>
  </div>`;
}
function armHeaderHtml(){
  return `<div class="nsi-hdr">
    <div class="nsi-emblem"><img src="assets/emblem-header.png" alt="МВД России"></div>
    <div class="nsi-hdr-text">
      <div class="nsi-title">Министерство внутренних дел Российской Федерации</div>
      <div class="nsi-sub">Подсистема АИПС «Оружие-МВД» ведомственного сегмента СЦУО</div>
    </div>
    <div class="nsi-hdr-right">${esc(S.nsiLogged? (S.nsiUser||'LRR').toUpperCase() : 'LRR')}
      <button class="btn nsi-exit" data-action="nsi-exit">Выход</button></div>
  </div>`;
}
function nsiScreen(){
  if(!S.nsiLogged) return nsiLoginScreen();
  const tabs=D.nsiTabs.map(t=>`<div class="nsi-tab${t.id===S.nsiTab?' active':''}" data-action="nsi-tab" data-ntab="${t.id}">${t.label}</div>`).join('');
  let body;
  if(S.nsiTab==='home'){
    body=`<div class="nsi-home">
      <div class="nsi-home-t1">АРМ Ведение</div>
      <div class="nsi-home-t2">глобальных классификаторов</div>
    </div>`;
  } else if(S.nsiTab==='exit'){
    body=`<div class="nsi-home"><div class="nsi-home-t1">Выход</div>
      <p class="arm-note">Сеанс работы с классификаторами завершен.</p>
      <button class="btn" data-action="nsi-exit">Вернуться к входу</button></div>`;
  } else {
    const secs=D.nsiSections[S.nsiTab]||[];
    const cur=S.nsiSection[S.nsiTab]||secs[0].id;
    if(cur==='automObj') return nsiAutomObjScreen();
    const sec=secs.find(x=>x.id===cur)||secs[0];
    const menu=secs.map(x=>`<a class="nsi-menu-item${x.id===sec.id?' active':''}" data-action="nsi-section" data-sec="${x.id}">${x.label}</a>`).join('');
    const rows=(D.nsiData[sec.id]||[]);
    const head=sec.cols.map(c=>`<th style="${c.w?'width:'+c.w:''}">${esc(c.t)}</th>`).join('');
    const grid=rows.map(r=>`<tr class="row${r._sel?' sel':''}">
      <td class="nsi-chk"><input type="checkbox" class="nsi-cb"></td>
      ${sec.cols.map(c=>`<td>${esc(r[c.k])}</td>`).join('')}</tr>`).join('');
    // нижняя панель «Виды подуслуг» — двухпанельный режим
    const subPanel = sec.id!=='subKinds' ? '' : `
      <div class="nsi-toolbar2 toolbar">
        ${viewSel()}
        <button class="btn nsi-del" data-action="nsi-delete">${I.trash||I.cancel}Удалить</button>
        <button class="btn" data-action="nsi-create">${I.plus||I.check}Создать</button>
        <button class="btn" data-action="nsi-save">${I.save}Сохранить</button>
        <button class="btn" data-action="nsi-cancel">${I.cancel}Отменить</button>
        <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <div class="grid-wrap nsi-subwrap"><table class="grid nsi-grid nsi-subgrid" id="nsiSubTable"><thead>
        <tr class="cfilter-row">${Array(8).fill('<td><input class="inp"></td>').join('')}</tr>
        <tr><th style="width:26px"></th><th style="width:130px">Код услуги из ПГУ</th>
          <th style="width:120px">Символьный код подуслуги из ПГУ</th><th>Наименование подуслуги</th>
          <th style="width:210px">Краткое наименование подуслуги</th><th style="width:90px">Сумма сбора за услугу</th>
          <th style="width:150px">Максимальный срок (дней) реализации госуслуги с момента регистрации заявления - положительный</th>
          <th style="width:150px">Максимальный срок (дней) реализации госуслуги с момента регистрации заявления - отрицательный</th></tr></thead>
        <tbody>${D.nsiSubServices.map((r,i)=>`<tr class="row${i===1?' sel':''}">
          <td class="nsi-chk"><input type="checkbox" class="nsi-cb"></td>
          <td class="nsi-subcode">${esc(r.code)}</td><td>${esc(r.sym)}</td><td>${esc(r.name)}</td>
          <td>${esc(r.short)}</td><td class="num">${esc(r.sum)}</td><td>${esc(r.term1)}</td><td>${esc(r.term2)}</td></tr>`).join('')}</tbody>
      </table></div>`;
    body=`<div class="nsi-work">
      <div class="nsi-menu">${menu}</div>
      <div class="nsi-main">
        <div class="nsi-main-title">${esc(sec.label)}</div>
        <div class="toolbar nsi-toolbar">
          ${viewSel()}
          <button class="btn" data-action="nsi-create">${I.plus||I.check}Создать</button>
          <button class="btn nsi-del" data-action="nsi-delete">${I.trash||I.cancel}Удалить</button>
          <button class="btn" data-action="nsi-save">${I.save}Сохранить</button>
          <button class="btn" data-action="nsi-cancel">${I.cancel}Отменить</button>
          <button class="btn" data-action="nsi-export">${I.excel||I.extdb}Экспорт Excel</button>
          <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
        <div class="grid-wrap nsi-gridwrap"><table class="grid nsi-grid" id="nsiTable"><thead>
          <tr><th style="width:26px"></th>${head}</tr></thead><tbody>${grid}</tbody></table></div>
        ${subPanel}
      </div></div>`;
  }
  return `<div class="nsi-frame">
    <div class="nsi-login-head">${armHeaderHtml()}</div>
    <div class="nsi-tabs">${tabs}</div>
    ${body}
  </div>`;
}

/* --- Инкремент 26: «Администрирование» как в оригинале (image-254), объекты
   автоматизации (image-247…252), проекция «Руководители» (image-254) --- */
function auditAdminScreen(){
  const items=D.searchSections.map(s=>`<li><a class="audit-adm-item" data-action="adm-sec" data-sec="${s.id}">${esc(s.label)}</a></li>`).join('');
  return `<div class="audit-page audit-adm-page">
    <div class="audit-head">СЦУО "Подсистема аудита работы пользователей"
      <a class="audit-adm-open" data-action="adm-menu-open" title="Меню администрирования">Администрирование ▸</a>
      <a class="audit-arm-link" data-action="arm-open" title="Открыть АРМ СЦУО">АРМ СЦУО ⧉</a></div>
    <div class="audit-admin">
      <div class="audit-admin-menu">
        <a class="audit-adm-link${S.admScreen==='dict'?' active':''}" data-action="adm-go" data-to="dict">Словари</a>
        <a class="audit-adm-link${S.admScreen==='classif'?' active':''}" data-action="adm-go" data-to="classif">Классификаторы</a>
        <a class="audit-adm-link${S.admScreen==='dups'?' active':''}" data-action="adm-go" data-to="dups">Удаление дублей</a>
        <a class="audit-adm-link${S.admScreen==='csm'?' active':''}" data-action="adm-go" data-to="csm">Выгрузка данных в ЦСМ СЦУО</a>
        <a class="audit-adm-link${S.admScreen==='journal-soiv'?' active':''}" data-action="adm-go" data-to="journal-soiv">Журнал запросов из ФОИВ</a>
        <a class="audit-adm-link${S.admScreen==='journal-foiv'?' active':''}" data-action="adm-go" data-to="journal-foiv">Журнал обращений к ФОИВ</a>
        <a class="audit-adm-link${S.admScreen==='load1c'?' active':''}" data-action="adm-go" data-to="load1c">Загрузка инф-ции по бланкам из 1С</a>
        <a class="audit-adm-link${S.admScreen==='users'?' active':''}" data-action="adm-go" data-to="users">АРМ управления пользователями</a>
        <a class="audit-adm-audit" data-action="adm-journal">← Аудит работы пользователей</a>
      </div>
      <div class="audit-admin-main">${auditAdminBody()}</div>
    </div>${S.admHeadCard? auditHeadCardDlg():''}${S.dupsCritCard? dupsCritDlg():''}</div>`;
}
function auditAdminBody(){
  const scr=S.admScreen||'dict';
  if(scr==='dict' && S.admHeadsOpen) return auditHeadsScreen();
  if(scr==='dict'){
    const subs=[['heads','Руководители'],['regions','Регионы'],['licStatus','Статусы лицензий']];
    return `<div class="audit-adm-title">Словари</div>
      <ul class="audit-adm-list">${subs.map(([id,l])=>
        `<li><span class="audit-adm-bullet">•</span><a class="audit-adm-item" data-action="adm-dict" data-dict="${id}">${esc(l)}</a></li>`).join('')}</ul>`;
  }
  if(scr==='classif'){
    return `<div class="audit-adm-title">Классификаторы</div>
      <ul class="audit-adm-list">
        <li><span class="audit-adm-bullet">•</span><a class="audit-adm-item" data-action="nsi-open">Глобальные классификаторы (НСИ)</a></li>
        <li><span class="audit-adm-bullet">•</span><a class="audit-adm-item" data-action="arm-open">АРМ СЦУО — справочники оружия</a></li>
      </ul>`;
  }
  if(scr==='dups') return auditDupsScreen();
  if(scr==='csm') return auditCsmScreen();
  if(scr==='journal-soiv') return auditFoivScreen();
  if(scr==='journal-foiv') return auditFoivObrScreen();
  if(scr==='load1c') return auditLoad1cScreen();
  return usersListScreen();
}
/* --- Словарь «Руководители» (image-254) --- */
function auditHeadsScreen(){
  const rows=D.nsiHeads.map(h=>`<tr class="row">
      <td class="nsi-chk"><input type="checkbox" class="nsi-cb"></td>
      <td>${esc(h.code)}</td><td>${esc(h.fio)}</td><td>${esc(h.post)}</td>
      <td>${esc(h.unit)}</td><td>${esc(h.phone)}</td></tr>`).join('');
  return `<div class="adm-dict-wrap">
    <div class="audit-adm-title">Словари — Руководители</div>
    <div class="toolbar nsi-toolbar">
      ${viewSel()}
      <button class="btn" data-action="adm-head-create">${I.plus||I.check}Создать</button>
      <button class="btn nsi-del" data-action="adm-head-delete">${I.trash||I.cancel}Удалить</button>
      <button class="btn" data-action="adm-head-save">${I.save}Сохранить</button>
      <button class="btn" data-action="adm-head-cancel">${I.cancel}Отменить</button>
      <button class="btn" data-action="adm-head-export">${I.excel||I.extdb}Экспорт Excel</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
    <div class="grid-wrap nsi-gridwrap"><table class="grid nsi-grid" id="admHeadsTable"><thead>
      <tr><th style="width:26px"></th><th style="width:70px">Код</th><th style="width:290px">Ф.И.О.</th>
        <th style="width:200px">Должность</th><th>Подразделение</th><th style="width:160px">Телефон</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
    <div class="adm-dict-foot"><a class="audit-adm-back" data-action="adm-go" data-to="dict">← К списку словарей</a></div>
  </div>`;
}
/* --- Объект автоматизации: сетка (image-247) --- */
function nsiAutomObjScreen(){
  const q=(S.nsiAutomFilter||'').trim().toLowerCase();
  const rows=D.nsiAutomObjs.filter(r=>!q||(r.code+' '+r.name+' '+r.region+' '+r.regionCode).toLowerCase().includes(q));
  return `<div class="nsi-work nsi-autom">
    <div class="nsi-menu">
      <a class="nsi-menu-item" data-action="nsi-section" data-sec="lines">Линии учета</a>
      <a class="nsi-menu-item active" data-action="nsi-obj-list">Объект автоматизации</a>
    </div>
    <div class="nsi-main">
      <div class="ao-search"><span>Найдено:&nbsp;<b>${D.nsiAutomObjs.length}</b></span>
        <input class="inp ao-search-inp" data-admfilter="ao" placeholder="Поиск по наименованию"></div>
      <div class="toolbar nsi-toolbar">
        ${viewSel()}
        <button class="btn btn-icon" data-action="nsi-obj-search" title="Поиск">${I.search}</button>
        <button class="btn" data-action="nsi-obj-export">${I.excel||I.extdb}Экспорт Excel</button>
        <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <div class="grid-wrap nsi-gridwrap ao-wrap"><table class="grid nsi-grid" id="automObjTable"><thead>
        <tr><th style="width:110px">Код объекта</th><th>Наименование</th><th style="width:230px">Регион</th>
          <th style="width:110px">Код региона</th><th style="width:130px"></th></tr></thead>
        <tbody>${rows.map((r,i)=>`<tr class="row${S.nsiAutomSel===r.code?' selected':''}" data-action="ao-open" data-code="${esc(r.code)}">
          <td>${esc(r.code)}</td><td>${esc(r.name)}</td><td>${esc(r.region)}</td>
          <td>${esc(r.regionCode)}</td><td><a class="ao-edit" data-action="ao-open" data-code="${esc(r.code)}">Редактировать</a></td></tr>`).join('')}</tbody>
      </table></div>
      <div class="ao-status">Найдено объектов: ${rows.length}</div>
    </div></div>`;
}
/* --- Карточка объекта автоматизации (image-249…252) --- */
function nsiAutomCardScreen(){
  const c=S.nsiAutomCardData||D.nsiAutomCard;
  const tab=S.nsiAutomCardTab||'addr';
  const fld=(label,key,req,ph)=>`<div class="aoc-row"><span class="aoc-lbl">${req?'<span class="req">*</span> ':''}${esc(label)}</span>
      <input class="inp aoc-inp" data-aocfield="${key}" value="${esc(c[key]||'')}" placeholder="${esc(ph||'')}"></div>`;
  const afld=(label,key,req)=>`<div class="aoc-row"><span class="aoc-lbl">${req?'<span class="req">*</span> ':''}${esc(label)}</span>
      <input class="inp aoc-inp" data-aoafield="${key}" value="${esc((c.addr||{})[key]||'')}"></div>`;
  const bfld=(label,key)=>`<div class="aoc-row"><span class="aoc-lbl">${esc(label)}</span>
      <input class="inp aoc-inp" data-aobfield="${key}" value="${esc((c.bank||{})[key]||'')}"></div>`;
  const signBlock = c.sign ? `<div class="aoc-sign"><img src="${esc(c.sign==='__default__'?'assets/sign-default.png':c.sign)}" alt="Подпись руководителя"></div>` : '';
  const panes={
    addr:`<div class="aoc-pane-inner"><div class="aoc-cols">
        <div class="aoc-col">${afld('Почтовый индекс','index')}${afld('Район','district')}
          ${afld('Населенный пункт','city',1)}${afld('Улица','street',1)}${afld('Дом','house',1)}</div>
        <div class="aoc-col">${afld('Строение','building')}${afld('Корпус','corpus')}
          ${afld('Комната','room')}${afld('Телефон','phone')}${afld('Факс','fax')}</div></div></div>`,
    bank:`<div class="aoc-pane-inner"><div class="aoc-cols">
        <div class="aoc-col">${bfld('Получатель платежа','payee')}${bfld('Наименование банка','bankName')}
          ${bfld('Номер счета','account')}</div>
        <div class="aoc-col">${bfld('БИК','bik')}${bfld('ОКАТО','okato')}${bfld('ИНН','inn')}${bfld('КБК','kbk')}${bfld('КПП','kpp')}</div>
      </div></div>`,
    sign:`<div class="aoc-pane-inner">${signBlock}
        <div class="aoc-file"><input type="file" class="aoc-fileinp" id="aoSignFile"><span class="aoc-filename">${c.sign?'Файл не выбран':'Файл не выбран'}</span></div>
        <div class="aoc-filebtns">
          <button class="btn" data-action="ao-sign-upload">${I.extdb}Загрузить</button>
          <button class="btn" data-action="ao-sign-delete">${I.del}Удалить</button></div></div>`
  };
  return `<div class="ao-card">
    <div class="ao-card-head"><span class="ao-card-title">Карточка объекта автоматизации</span>
      <span class="ao-card-btns"><button class="btn" data-action="ao-save">Сохранить</button>
        <button class="btn" data-action="ao-back">Назад</button></span></div>
    <div class="ao-card-body">
      <div class="aoc-fields">
        <div class="aoc-row"><span class="aoc-lbl">Код</span><span class="aoc-static">${esc(c.code)}</span></div>
        <div class="aoc-row"><span class="aoc-lbl">Регион</span><span class="aoc-static">${esc(c.region)}</span></div>
        ${fld('Наименование','name',1)}${fld('Краткое наименование','shortName')}
        ${fld('Руководитель','head')}${fld('Адрес E-mail','email')}
        ${fld('Адрес web-сайта','site')}${fld('Режим работы','hours')}${fld('Территория обсл.','territory')}
      </div>
      <div class="aoc-tabs">
        ${[['addr','Адрес'],['bank','Банковские реквизиты'],['sign','Электронный образ подписи руководителя']]
          .map(([id,l])=>`<div class="aoc-tab${tab===id?' active':''}" data-action="ao-tab" data-aotab="${id}">${esc(l)}</div>`).join('')}
      </div>
      <div class="aoc-pane">${panes[tab]||''}</div>
    </div></div>`;
}
/* --- Инкремент 27: Словарь «Руководители» (image-255) --- */
function auditHeadsScreen(){
  const q=(S.admHeadsFilter||'').trim().toLowerCase();
  const rows=D.nsiHeads.filter(h=>!q||(h.fio+' '+h.zvanie+' '+h.post+' '+h.phone).toLowerCase().includes(q));
  const body=rows.map(h=>`<tr class="row${S.admHeadSel===h.code?' selected':''}" data-action="adm-head-pick" data-code="${esc(h.code)}">
      <td>${esc(h.fio)}</td><td>${esc(h.zvanie)}</td><td>${esc(h.post)}</td><td>${esc(h.phone)}</td></tr>`).join('');
  return `<div class="adm-dict-wrap adm-heads">
    <div class="adm-title15">Руководители</div>
    <div class="adm-found">Найдено: ${D.nsiHeads.length}</div>
    <div class="toolbar nsi-toolbar">
      ${viewSel()}
      <button class="btn" data-action="adm-head-create">${I.plus||I.check}Создать</button>
      <button class="btn" data-action="adm-head-edit">${I.pencil||I.edit}Редактировать</button>
      <button class="btn nsi-del" data-action="adm-head-delete">${I.del||I.trash}Удалить</button>
      <button class="btn btn-icon" data-action="adm-head-export" title="Экспорт в Excel">${I.views||I.extdb}</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
    <div class="grid-wrap nsi-gridwrap"><table class="grid adm-heads-grid" id="admHeadsTable"><thead>
      <tr class="cfilter-row"><td><input class="inp" data-headsfilter="1"></td><td><input class="inp" data-headsfilter="2"></td>
        <td><input class="inp" data-headsfilter="3"></td><td><input class="inp" data-headsfilter="4"></td></tr>
      <tr><th style="width:250px">Ф.И.О.</th><th style="width:250px">Звание</th>
        <th>Должность</th><th style="width:160px">Телефон</th></tr></thead>
      <tbody>${body}</tbody></table></div>
    <div class="adm-dict-foot"><a class="audit-adm-back" data-action="adm-go" data-to="dict">← К списку словарей</a></div>
  </div>`;
}
/* --- Карточка руководителя (image-255, нижняя часть) --- */
function auditHeadCardDlg(){
  const c=S.admHeadCard||{fio:'',zvanie:'',post:'',phone:''};
  return `<div class="adm-modal"><div class="adm-modal-in">
    <div class="adm-modal-hdr"><span class="adm-modal-title">Карточка руководителя</span>
      <span class="adm-modal-x" data-action="adm-head-card-cancel">✕</span></div>
    <div class="adm-modal-tools">
      <button class="btn" data-action="adm-head-card-save">${I.save}Сохранить</button>
      <button class="btn" data-action="adm-head-card-cancel">Назад</button></div>
    <div class="adm-modal-body">
      <div class="aoc-row"><span class="aoc-lbl"><span class="req">*</span> Ф.И.О.</span>
        <input class="inp aoc-inp" data-hcard="fio" value="${esc(c.fio)}"></div>
      <div class="aoc-row"><span class="aoc-lbl"><span class="req">*</span> Должность</span>
        <input class="inp aoc-inp" data-hcard="post" value="${esc(c.post)}"></div>
      <div class="aoc-row"><span class="aoc-lbl">Звание</span>
        <input class="inp aoc-inp" data-hcard="zvanie" value="${esc(c.zvanie)}"></div>
      <div class="aoc-row"><span class="aoc-lbl">Телефон</span>
        <input class="inp aoc-inp" data-hcard="phone" value="${esc(c.phone)}"></div>
    </div></div></div>`;
}
/* --- Удаление дублей (image-256…259) --- */
function auditDupsScreen(){
  const tab=S.dupsTab||'crit';
  const tabs=[['crit','Критерии дублирования'],['owners','Удаление дублей владельцев'],['weapons','Удаление дублей оружия']]
    .map(([id,l])=>`<div class="adm-subtab${tab===id?' active':''}" data-action="adm-dups-tab" data-dtab="${id}">${l}</div>`).join('');
  let body='';
  if(tab==='crit'){
    const rows=D.dupsCriteria.map(c=>`<tr class="row${S.dupsCritSel===c.code?' selected':''}" data-action="adm-dups-crit-pick" data-code="${esc(c.code)}">
        <td>${esc(c.code)}</td><td>${esc(c.name)}</td><td>${esc(c.table)}</td><td>${esc(c.tableDesc)}</td></tr>`).join('');
    body=`<div class="toolbar nsi-toolbar">
        ${viewSel()}
        <button class="btn" data-action="adm-dups-add">${I.create||I.plus}Добавить</button>
        <button class="btn" data-action="adm-dups-edit">${I.pencil||I.edit}Редактировать</button>
        <button class="btn nsi-del" data-action="adm-dups-del">${I.del||I.trash}Удалить</button>
        <button class="btn btn-icon" data-action="adm-dups-export" title="Экспорт">${I.extdb}</button>
        <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <div class="grid-wrap nsi-gridwrap"><table class="grid adm-dups-grid" id="dupsCritTable"><thead>
        <tr><th style="width:90px">Код</th><th style="width:270px">Наименование критерия</th>
          <th style="width:300px">Имя таблицы</th><th>Описание таблицы</th></tr></thead>
        <tbody>${rows}</tbody></table></div>`;
  } else {
    const owners = tab==='owners';
    const crit = owners ? (S.dupsOwnerCrit||'1006') : (S.dupsWpnCrit||'1019');
    const list = owners ? D.dupsCriteria.filter(c=>c.table==='ENT_PERSONS') : D.dupsCriteria.filter(c=>c.table==='GUN_GUNS');
    const critLabel = (D.dupsCriteria.find(c=>c.code===crit)||list[0]).name;
    const cols = D.dupsCriteriaCols[crit]||[];
    const found = owners ? D.dupsFoundOwners : D.dupsFoundWeapons;
    const dupRows = owners
      ? D.dupsOwnerRows.map((r,i)=>`<tr class="row${i===0?' selected':''}"><td>${esc(r.fio)}</td><td>${esc(r.name)}</td>
          <td>${esc(r.otch)}</td><td>${esc(r.bd)}</td><td>${esc(r.inn)}</td></tr>`).join('')
      : D.dupsWeaponRows.map((r,i)=>`<tr class="row${i===0?' selected':''}"><td>${esc(r.code)}</td><td>${esc(r.no)}</td>
          <td>${esc(r.series)}</td><td>${esc(r.year)}</td></tr>`).join('');
    body=`<div class="adm-dups-work">
      <div class="adm-dups-left">
        <div class="adm-dups-crit"><span>Критерий дублирования:</span>
          <div class="sel adm-dups-sel" data-field="dupsCrit" data-value="${esc(crit)}">
            <div class="sel-val">${esc(critLabel)}</div><div class="sel-arrow">▼</div>
            <div class="sel-list">${list.map(c=>`<div class="sel-opt" data-val="${esc(c.code)}">${esc(c.name)}</div>`).join('')}</div></div></div>
        <table class="grid adm-dups-cols"><thead><tr><th style="width:180px">Имя столбца</th><th>Описание столбца</th></tr></thead>
          <tbody>${cols.map(([n,d])=>`<tr><td>${esc(n)}</td><td>${esc(d)}</td></tr>`).join('')}</tbody></table>
        <div class="adm-dups-cond"><span>Доп. условие:</span><input class="inp"></div>
        <button class="btn adm-dups-find" data-action="adm-dups-find">${I.search}Найти дубли</button>
        <div class="adm-dups-foundlbl">Записи, дублирующиеся по критерию:</div>
        <div class="adm-dups-list">${found.map((f,i)=>`<div class="adm-dups-item${i===1?' sel':''}">${esc(f)}</div>`).join('')}</div>
      </div>
      <div class="adm-dups-right">
        <div class="adm-dups-rtitle">${owners?'Дубликаты записей владельцев':'Дубликаты записей оружия'}</div>
        <div class="adm-dups-hint"><span class="adm-dups-info">i</span>Выберите основную запись в таблице и нажмите кн. Объединить дубли</div>
        <div class="toolbar nsi-toolbar adm-dups-tools">
          ${viewSel()}
          <button class="btn" data-action="adm-dups-merge">Объединить дубли</button>
          <button class="btn" data-action="adm-dups-view">Просмотр</button>
          <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
        <table class="grid adm-dups-dup"><thead><tr>${
          owners? '<th style="width:200px">Фамилия/Наименование</th><th>Имя</th><th>Отчество</th><th style="width:120px">Дата рожд.</th><th style="width:110px">ИНН</th>'
                : '<th style="width:120px">Код оружия</th><th style="width:110px">Номер</th><th style="width:110px">Серия</th><th style="width:110px">Год пр-ва</th>'
        }</tr></thead><tbody>${dupRows}</tbody></table>
      </div></div>`;
  }
  return `<div class="adm-dups"><div class="adm-title15">Удаление дублей</div>
    <div class="adm-subtabs">${tabs}</div>${body}</div>`;
}
/* --- Диалог «Создание критерия» (image-257) --- */
function dupsCritDlg(){
  const c=S.dupsCritCard||{name:'', table:'ENT_PERSONS', cols:[]};
  const cols=D.dupsColumns[c.table]||[];
  return `<div class="adm-modal"><div class="adm-modal-in dups-modal">
    <div class="adm-modal-hdr"><span class="adm-modal-title">Создание критерия</span>
      <span class="adm-modal-x" data-action="dups-crit-cancel">✕</span></div>
    <div class="adm-modal-body">
      <div class="aoc-row"><span class="aoc-lbl">Имя критерия</span>
        <input class="inp aoc-inp" data-dcrt="name" value="${esc(c.name)}"></div>
      <div class="aoc-row"><span class="aoc-lbl">Имя таблицы</span>
        <select class="inp aoc-inp" data-dcrt="table">${D.dupsTables.map(t=>
          `<option value="${t.id}"${t.id===c.table?' selected':''}>${esc(t.label)}</option>`).join('')}</select></div>
      <div class="aoc-row"><span class="aoc-lbl">Столбцы</span>
        <div class="dups-cols-sel"><div class="dups-cols-val">${esc((cols.find(x=>c.cols.includes(x[0]))||cols[0])[1].split(' [')[0])} …</div>
          <div class="dups-cols-list">${cols.map(([n,d])=>`<label class="chk dups-colchk">
            <input type="checkbox" data-dcrtcol="${esc(n)}"${c.cols.includes(n)?' checked':''}>${esc(d)} [${esc(n)}]</label>`).join('')}</div></div></div>
      <div class="adm-modal-btns"><button class="btn" data-action="dups-crit-save">ОК</button>
        <button class="btn" data-action="dups-crit-cancel">Отмена</button></div>
    </div></div></div>`;
}
/* --- Журнал запросов из ФОИВ (image-260…264) --- */
function auditFoivScreen(){
  const rows = S.foivRows||D.foivJournal;
  const body = rows.map((r,i)=>`<tr class="row${S.foivSel===i?' selected':''}" data-action="foiv-pick" data-idx="${i}">
      <td>${esc(r.service)}</td><td>${esc(r.tq)}</td><td>${esc(r.tr)}</td><td>${esc(r.mnemonic)}</td>
      <td>${esc(r.ip)}</td><td class="foiv-uuid">${esc(r.msgId)}</td><td>${esc(r.uzel)}</td>
      <td>${esc(r.code)}</td><td class="foiv-descr">${esc(r.descr)}</td></tr>`).join('');
  return `<div class="adm-foiv">
    <div class="adm-foiv-hdr">Введите параметры для поиска:${S.foivUser?`<span class="adm-foiv-user">Имя пользователя: ${esc(S.foivUser)}</span>`:''}</div>
    <div class="adm-foiv-srow"><span class="adm-foiv-lbl">Сервис:</span>
      <div class="sel adm-foiv-sel" data-field="foivService" data-value="${esc(S.foivService||'<не указано>')}">
        <div class="sel-val">${esc(S.foivService||'<не указано>')}</div><div class="sel-arrow">▼</div>
        <div class="sel-list">${D.foivServiceList.map(v=>`<div class="sel-opt" data-val="${esc(v)}">${esc(v)}</div>`).join('')}</div></div>
      <button class="btn foiv-find" data-action="foiv-find">${I.search}Найти</button></div>
    <div class="adm-foiv-srow"><span class="adm-foiv-lbl">Время запроса:</span>
      <span class="foiv-dt">с</span><input class="inp foiv-dtinp" id="foivFrom" value="${esc(S.foivFrom)}">
      <span class="foiv-calico">${I.cal}</span>
      <span class="foiv-dt">по</span><input class="inp foiv-dtinp" id="foivTo" value="${esc(S.foivTo)}">
      <span class="foiv-calico">${I.cal}</span></div>
    <div class="toolbar nsi-toolbar adm-foiv-tools">
      ${viewSel()}
      <button class="btn" data-action="foiv-open-content">${I.doc}Описание запроса</button>
      <button class="btn" data-action="foiv-unload">${I.extdb}Выгрузить данные</button></div>
    <div class="grid-wrap adm-foiv-wrap"><table class="grid adm-foiv-grid" id="foivTable"><thead>
      <tr><th style="width:80px">Сервис</th><th style="width:150px">Время запроса</th><th style="width:150px">Время ответа</th>
        <th style="width:180px">Мнемоника ИС отправителя</th><th style="width:150px">IP-адрес отправителя</th>
        <th style="width:330px">Id сообщения СМЭВ</th><th style="width:90px">Id узла СМЭВ</th>
        <th style="width:170px">Код ответа</th><th style="width:280px">Описание запроса</th></tr></thead>
      <tbody>${body}</tbody></table></div>
    ${S.foivContentDlg?`<div class="adm-modal"><div class="adm-modal-in dups-modal" style="width:380px">
      <div class="adm-modal-hdr"><span class="adm-modal-title">Содержимое запроса</span>
        <span class="adm-modal-x" data-action="foiv-content-close">✕</span></div>
      <div class="adm-modal-body"><div class="foiv-content">${esc(S.foivContentText||D.foivRequestContent)}</div>
        <div class="adm-modal-btns"><button class="btn" data-action="foiv-content-close">Ok</button></div></div></div></div>`:''}
  </div>`;
}
/* --- Инкремент 28: «Журнал обращений к ФОИВ» (image-265…267) --- */
function auditFoivObrScreen(){
  const rows=S.foivObrRows||D.foivObrJournal;
  const body=rows.map((r,i)=>`<tr class="row${S.foivObrSel===i?' selected':''}" data-action="foivobr-pick" data-idx="${i}">
      <td>${esc(r.foiv)}</td><td>${esc(r.tq)}</td><td>${esc(r.type)}</td><td class="foivobr-no">${esc(r.no)}</td>
      <td class="num">${esc(r.caseNo)}</td><td>${esc(r.appId)}</td><td class="num">${esc(r.gosCode)}</td>
      <td class="foiv-uuid">${esc(r.msgId)}</td><td class="foiv-descr">${esc(r.descr)}</td></tr>`).join('');
  return `<div class="adm-foiv adm-foivobr">
    <div class="adm-foiv-hdr">Введите параметры для поиска:</div>
    <div class="adm-foiv-srow"><span class="adm-foiv-lbl">ФОИВ:</span>
      <div class="sel adm-foiv-sel" data-field="foivObr" data-value="${esc(S.foivObrService||'<не определено>')}">
        <div class="sel-val">${esc(S.foivObrService||'<не определено>')}</div><div class="sel-arrow">▼</div>
        <div class="sel-list">${D.foivObrList.map(v=>`<div class="sel-opt" data-val="${esc(v)}">${esc(v)}</div>`).join('')}</div></div>
      <button class="btn foiv-find" data-action="foivobr-find">${I.search}Найти</button></div>
    <div class="adm-foiv-srow"><span class="adm-foiv-lbl">Время запроса:</span>
      <span class="foiv-dt">с</span><input class="inp foiv-dtinp" id="foivObrFrom" value="${esc(S.foivObrFrom)}">
      <span class="foiv-calico">${I.cal}</span>
      <span class="foiv-dt">по</span><input class="inp foiv-dtinp" id="foivObrTo" value="${esc(S.foivObrTo)}">
      <span class="foiv-calico">${I.cal}</span></div>
    <div class="toolbar nsi-toolbar adm-foiv-tools">
      ${viewSel()}
      <button class="btn" data-action="foivobr-open-content">${I.doc}Описание запроса</button>
      <button class="btn" data-action="foivobr-unload">${I.extdb}Выгрузить данные</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
    <div class="grid-wrap adm-foiv-wrap"><table class="grid adm-foiv-grid adm-foivobr-grid" id="foivObrTable"><thead>
      <tr><th style="width:60px">ФОИВ</th><th style="width:140px">Время запроса</th><th style="width:200px">Тип запроса</th>
        <th style="width:330px">Номер запроса, присвоенный вызывающим сервисом</th>
        <th style="width:150px">Номер дела в системе-отправителе</th>
        <th style="width:150px">Id заявления с ЕПГУ, в рамках обработки которого сделан запрос</th>
        <th style="width:150px">Код гос. услуги, в рамках оказания которой выполняется запрос</th>
        <th style="width:290px">Id сообщения СМЭВ, присвоенный запросу</th>
        <th style="width:200px">Описание запроса</th></tr></thead>
      <tbody>${body}</tbody></table></div>
    ${S.foivObrContentDlg?`<div class="adm-modal"><div class="adm-modal-in dups-modal" style="width:420px">
      <div class="adm-modal-hdr"><span class="adm-modal-title">Содержимое запроса</span>
        <span class="adm-modal-x" data-action="foivobr-content-close">✕</span></div>
      <div class="adm-modal-body"><div class="foiv-content">${
        (S.foivObrContentText&&S.foivObrContentText.length?S.foivObrContentText:D.foivObrDescr)
          .map(l=>esc(l)).join('<br>')}</div>
        <div class="adm-modal-btns"><button class="btn" data-action="foivobr-content-close">Ok</button></div></div></div></div>`:''}
  </div>`;
}
/* --- Инкремент 28: «Выгрузка данных в ЦСМ СЦУО» (image-272) --- */
function auditCsmScreen(){
  return `<div class="adm-csm">
    <div class="adm-csm-title">Выгрузка данных в ЦСМ СЦУО</div>
    <div class="adm-csm-hint"><span class="adm-dups-info">i</span><b>Внимание!</b></div>
    <div class="adm-csm-text">Процесс формирования и выгрузки файла может занять продолжительное время.</div>
    <div class="adm-csm-text">После нажатия на кнопку "Запустить выгрузку" дождитесь формирования файла для скачивания.</div>
    <button class="btn adm-csm-btn" data-action="adm-export-csm">Запустить выгрузку</button>
    ${S.csmDone?`<div class="adm-csm-done">Файл сформирован: <a class="audit-adm-item" data-action="adm-csm-download">csm-scuo-2014.xml</a></div>`:''}
  </div>`;
}
/* --- Инкремент 28: «Загрузка информации по бланкам из 1С» (image-268…271) --- */
function auditLoad1cScreen(){
  if(!S.blnk1cOpen){
    return `<div class="adm-1c-entry">
      <div class="adm-conf-title">Загрузка информации по бланкам из 1С</div>
      <a class="adm-1c-link" data-action="adm-1c-enter">Войти в приложение</a></div>`;
  }
  const q=(S.blnk1cFilter||'').trim().toLowerCase();
  const rows=D.blnk1cRows.filter(r=>!q||(r.name+' '+r.status).toLowerCase().includes(q));
  const body=rows.map(r=>{
    const cls=r.status==='Не загружен'?'blnk-err':(r.status==='Загружен частично'?'blnk-part':'');
    return `<tr class="row" data-action="adm-1c-file-open"><td>${esc(r.name)}</td><td class="num">${esc(r.cnt)}</td>
      <td>${esc(r.start)}</td><td>${esc(r.end)}</td><td class="${cls}">${esc(r.status)}</td>
      <td class="blnk-ic"><span class="blnk-save" title="Загрузить в таблицу">${I.save}</span></td></tr>`;
  }).join('');
  return `<div class="adm-1c">
    <div class="adm-1c-hdr"><div class="adm-1c-emblem">${I.gunsArt? '':''}</div>
      <div class="adm-1c-hdrtxt"><div class="adm-1c-title">МВД России</div>
        <div class="adm-1c-sub">Загрузка информации о бланках из 1С</div></div>
      <div class="adm-1c-user">${esc((S.user||'lrr').toUpperCase())} <span class="adm-1c-exit" data-action="adm-1c-exit">⇥</span></div></div>
    <div class="toolbar nsi-toolbar adm-1c-tools">
      ${viewSel()}
      <button class="btn" data-action="adm-1c-new">${I.plus||I.check}Загрузить новый файл</button>
      <button class="btn" data-action="adm-1c-apply">${I.check}Применить фильтр</button>
      <button class="btn nsi-del" data-action="adm-1c-clear">${I.cancel}Очистить фильтр</button>
      <button class="btn btn-icon" data-action="detach" title="Отсоединить">${I.detach}</button>
      <button class="btn" data-action="adm-1c-exit">${I.detach}Отсоединить</button></div>
    <div class="grid-wrap adm-1c-wrap"><table class="grid adm-1c-grid" id="blnk1cTable"><thead>
      <tr class="cfilter-row"><td><input class="inp" data-blnkfilter="1"></td><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><th>Имя файла</th><th style="width:110px">Кол-во записей</th><th style="width:180px">Время начала загрузки</th>
        <th style="width:190px">Время окончания загрузки</th><th style="width:170px">Статус</th><th style="width:40px"></th></tr></thead>
      <tbody>${body}</tbody></table></div>
    <div class="adm-1c-foot">(c) Министерство внутренних дел Российской Федерации, ${curYear()}</div>
    ${S.blnk1cDlg? blnk1cDlg() : ''}
    ${S.blnk1cFileOpen? blnk1cFileDlg() : ''}
  </div>`;
}
/* Диалог «Загрузка файла» (image-271) */
function blnk1cDlg(){
  return `<div class="adm-modal"><div class="adm-modal-in blnk-dlg">
    <div class="adm-modal-hdr"><span class="adm-modal-title">Загрузка файла</span>
      <span class="adm-modal-x" data-action="adm-1c-dlg-cancel">✕</span></div>
    <div class="adm-modal-body">
      <div class="aoc-row"><span class="aoc-lbl"><span class="req">*</span> файл:</span>
        <input type="file" class="blnk-file" id="blnkFile" accept=".txt"><span class="blnk-progress"></span></div>
      <div class="blnk-warn"><b>Внимание!</b><br>
        Допускается загрузка только текстовых файлов.<br>
        Максимальный размер файла для загрузки составляет 200 КБ.<br>
        Процесс загрузки и обработки файла может занять продолжительное время.<br>
        После нажатия кнопки 'ОК' дождитесь закрытия данного окна и появления в файла в таблице.</div>
      <div class="adm-modal-btns"><button class="btn" data-action="adm-1c-dlg-ok">ОК</button>
        <button class="btn" data-action="adm-1c-dlg-cancel">Отмена</button></div>
    </div></div></div>`;
}
/* Окно содержимого файла (image-270) */
function blnk1cFileDlg(){
  const f=D.blnk1cFile;
  return `<div class="adm-modal"><div class="adm-modal-in blnk-file-dlg">
    <div class="adm-modal-hdr"><span class="adm-modal-title">${esc(f.title)}</span>
      <span class="adm-modal-x" data-action="adm-1c-file-close">✕</span></div>
    <div class="blnk-menu"><span>Файл</span><span>Правка</span><span>Формат</span><span>Вид</span><span>Справка</span></div>
    <div class="blnk-file-body">${f.lines.map(l=>`<div class="blnk-line">${esc(l)}</div>`).join('')}</div>
  </div></div>`;
}
/* --- Инкремент 29: раздел «Справка» --- */
function helpScreen(){
  const topics=D.helpTopics;
  const cur=topics.find(t=>t.id===S.helpTopic)||topics[0];
  const nav=topics.map(t=>`<a class="help-nav-item${t.id===cur.id?' active':''}"
      data-action="help-topic" data-topic="${t.id}">${esc(t.label)}</a>`).join('');
  const blocks=cur.blocks.map(([kind,val])=>{
    if(kind==='p')  return `<p class="help-p">${val}</p>`;
    if(kind==='h')  return `<div class="help-h">${esc(val)}</div>`;
    if(kind==='ul') return `<ul class="help-ul">${val.map(x=>`<li>${x}</li>`).join('')}</ul>`;
    if(kind==='ol') return `<ol class="help-ol">${val.map(x=>`<li>${x}</li>`).join('')}</ol>`;
    if(kind==='dl') return `<table class="help-dl"><tbody>${val.map(([k,v])=>
        `<tr><td class="help-dt">${esc(k)}</td><td class="help-dd">${v}</td></tr>`).join('')}</tbody></table>`;
    return '';
  }).join('');
  return `<div class="help-page">
    <div class="help-head">
      <div class="help-title">Справка</div>
      <div class="help-sub">Подсистема АИПС «Оружие-МВД» ведомственного сегмента СЦУО — руководство пользователя</div>
      <div class="help-tools">
        <input class="inp help-search" id="helpSearch" placeholder="Поиск по справке" value="${esc(S.helpQuery||'')}">
        <button class="btn" data-action="help-find">${I.search}Найти</button>
        <button class="btn" data-action="help-print">${I.print||I.doc}Печать раздела</button></div>
    </div>
    <div class="help-body">
      <div class="help-nav">${nav}</div>
      <div class="help-main">
        <div class="help-h1">${esc(cur.title)}</div>
        <div class="help-content">${blocks}</div>
        <div class="help-foot">(c) Министерство внутренних дел Российской Федерации, ${curYear()}</div>
      </div>
    </div>
  </div>`;
}
/* ---- Общий реестр заявок ---- */
function commonRowsFiltered(){
  const q=(S.commonSearch||'').trim().toLowerCase();
  const today=new Date(TODAY);
  const parseRu=(v)=>{ const m=String(v||'').match(/^(\d{2})\.(\d{2})\.(\d{4})/); return m? new Date(+m[3],+m[2]-1,+m[1]) : null; };
  return D.commonRequests.filter(r=>{
    if(S.commonFilterApplied && S.commonHideDone && r.exec) return false;
    if(S.commonFilterApplied && S.commonKind && S.commonKind!=='Все' && (r.kind||'АИПС')!==S.commonKind) return false;
    if(S.commonFilterApplied && S.commonOnlyMine && !String(r.emp||'').startsWith('Девочкин')) return false;
    if(S.commonFilterApplied && S.commonDue && S.commonDue!=='Все'){
      const dt=parseRu(r.date); if(dt){
        const days=Math.round((dt-today)/86400000);
        if(S.commonDue==='Просроченные' && days>-30) return false;
        if(S.commonDue==='На подходе' && (days<=-30 || days>30)) return false;
      }
    }
    if(!q) return true;
    return Object.values(r).join(' ').toLowerCase().includes(q);
  });
}
function commonRegistryScreen(){
  const allRows=commonRowsFiltered();
  const rows=pageSlice(allRows,'common');
  const body=`<div class="epgu-shell">
    <div class="epgu-hdr epgu-hdr-common">
      <div class="epgu-title">Общий реестр заявок</div>
      <div class="epgu-user">${esc(S.user)} <a class="epgu-back-link" data-action="apps-menu-back" title="В приложения">← Приложения</a></div>
    </div>
    <div class="common-toolbar">
      ${viewSel()}
      <button class="btn" data-action="common-open-search">${I.search}Поиск</button>
      <input class="inp common-search-inp" id="commonSearchInp" placeholder="Номер, ФИО, процедура…" value="${esc(S.commonSearch||'')}" data-common-search="1">
      <span class="common-sep"></span>
      <div class="common-radio-grp"><span class="mgr-lbl">Тип заявки</span>
        <label class="chk"><input type="radio" name="ckind" ${S.commonKind==='Все'?'checked':''} data-action="common-kind" data-val="Все">Все</label>
        <label class="chk"><input type="radio" name="ckind" ${S.commonKind==='ЕПГУ'?'checked':''} data-action="common-kind" data-val="ЕПГУ">ЕПГУ</label>
        <label class="chk"><input type="radio" name="ckind" ${S.commonKind==='АИПС'?'checked':''} data-action="common-kind" data-val="АИПС">АИПС</label></div>
      <div class="common-radio-grp"><span class="mgr-lbl">Срок исполнения заявки</span>
        <label class="chk"><input type="radio" name="cdue" ${S.commonDue==='Все'?'checked':''} data-action="common-due" data-val="Все">Все</label>
        <label class="chk"><input type="radio" name="cdue" ${S.commonDue==='На подходе'?'checked':''} data-action="common-due" data-val="На подходе">На подходе</label>
        <label class="chk"><input type="radio" name="cdue" ${S.commonDue==='Просроченные'?'checked':''} data-action="common-due" data-val="Просроченные">Просроченные</label></div>
      <label class="chk">Только мои заявки <input type="checkbox" data-action="common-only-mine" ${S.commonOnlyMine?'checked':''}></label>
      <label class="chk">Скрывать исполненные <input type="checkbox" data-action="common-hide-done" ${S.commonHideDone?'checked':''}></label>
      <span class="epgu-act-icon green" data-action="common-apply" title="Применить">${I.check}</span><span class="epgu-act">Применить</span>
      <span class="epgu-act-icon red" data-action="common-clear" title="Очистить">${I.cancel}</span><span class="epgu-act">Очистить</span>
      <button class="btn btn-icon" title="Экспорт" data-action="common-export">${I.doc}</button>
    </div>
    <div class="grid-wrap"><table class="grid common-grid" id="commonTable"><thead>
      <tr class="cfilter-row"><td></td><td><input class="inp" data-cfilter="1" data-ctable="commonTable"></td>
        <td><input class="inp" data-cfilter="2" data-ctable="commonTable"></td><td><input class="inp" data-cfilter="3" data-ctable="commonTable"></td>
        <td><input class="inp" data-cfilter="4" data-ctable="commonTable"></td><td><input class="inp" data-cfilter="5" data-ctable="commonTable"></td>
        <td><input class="inp" data-cfilter="6" data-ctable="commonTable"></td><td><select class="inp" data-cfilter="7" data-ctable="commonTable"><option value=""></option><option>ЛНА</option><option>УПО</option><option>РОХА</option></select></td>
        <td><input class="inp" data-cfilter="8" data-ctable="commonTable"></td><td><input class="inp" data-cfilter="9" data-ctable="commonTable"></td></tr>
      <tr><th class="epgu-th-doc"></th><th style="width:110px">Номер заявки</th><th style="width:140px">Дата заявки</th>
        <th style="width:150px">Фамилия</th><th style="width:110px">Имя</th><th style="width:120px">Отчество</th>
        <th style="width:110px">Дата рождения</th><th style="width:90px">Тип лицензии</th><th style="width:150px">Процедура</th>
        <th style="width:180px">Статус заявки</th><th style="width:250px">Подразделение МВД</th><th style="width:40px">Сотрудник</th></tr>
    </thead><tbody>${rows.map(r=>`<tr class="row${r===D.commonRequests[S.commonReqIdx]?' selected':''}" data-action="select-common" data-idx="${D.commonRequests.indexOf(r)}" data-dblclick="open-common-card">
      <td class="epgu-doc">${I.doc}</td><td>${esc(r.no)}</td><td>${esc(r.date)}</td><td>${esc(r.lastName)}</td>
      <td>${esc(r.firstName)}</td><td>${esc(r.middleName)}</td><td>${esc(r.birthDate)}</td><td>${esc(r.licType)}</td>
      <td class="common-proc">${esc(r.procedure)}</td><td class="common-status">${esc(r.status)} ${I.info}</td>
      <td>${esc(r.dept)}</td><td class="common-emp"><a class="emp-pick" data-action="common-pick-emp" data-idx="${D.commonRequests.indexOf(r)}" title="Выбор сотрудника">${I.personSil}</a></td></tr>`).join('')}</tbody></table>
      ${allRows.length?'':'<div class="grid-empty">Данные не найдены.</div>'}
      ${listPager(allRows.length,'common')}</div>
  </div>`;
  return body + (S.epguEmpDlg!==null? epguEmployeeDlg() : '');
}
function commonCardScreen(){
  const c=D.commonRequestCard;
  return `<div class="common-card-wrap">
    <div class="epgu-card-tools">
      <button class="btn" data-action="common-to-aips">${I.quick}Перейти на первую в АИПС</button>
      <button class="btn" data-action="common-approve">${I.check}Удовлетворено</button>
      <button class="btn" data-action="common-refuse">${I.cancel}Отказано</button>
      <button class="btn" data-action="common-payments">${I.money}Начисления и платежи</button>
      <button class="btn" data-action="common-extreq">${I.extdb}Обращения к внешним БД</button>
      <button class="btn btn-primary" data-action="common-card-back">${I.back}Возврат</button>
    </div>
    <div class="common-card-head">
      <div class="common-card-no">Заявка № ${esc(c.no)}</div>
      <div class="common-card-line">Услуга: ${esc(c.service)}</div>
      <div class="common-card-line">Процедура: ${esc(c.procedure)}</div>
      <div class="common-card-meta">Статус: ${esc(c.status)}</div>
    </div>
    <div class="common-section-title">Информация о заявителе</div>
    <table class="common-kv">
      <tr><td class="k">Фамилия</td><td>${esc(c.lastName)}</td></tr>
      <tr><td class="k">Имя</td><td>${esc(c.firstName)}</td></tr>
      <tr><td class="k">Отчество</td><td>${esc(c.middleName)||'&nbsp;'}</td></tr>
      <tr><td class="k">Дата рождения</td><td>${esc(c.birthDate)}</td></tr>
      <tr><td class="k">ИНН</td><td>${esc(c.inn)||'&nbsp;'}</td></tr>
    </table>
    <div class="common-section-title">Информация о заявке</div>
    <table class="common-kv">
      <tr><td class="k">Дата обращения</td><td>${esc(c.date)}</td></tr>
    </table>
    <div class="common-docs">
      <div class="common-docs-title">Представленные документы</div>
      <table class="grid common-docs-grid"><thead><tr><th>Документ</th><th style="width:30px"></th></tr></thead>
        <tbody>${c.docs.map(d=>`<tr><td>${esc(d)}</td><td class="common-chev">${I.chevD}</td></tr>`).join('')}</tbody></table>
      <div class="common-docs-fill"></div>
    </div>
    <table class="common-kv common-kv-bottom">
      <tr><td class="k">Цель приобретения оружия</td><td>${esc(c.purpose)||'&nbsp;'}</td></tr>
      <tr><td class="k">Причина переоформления документа</td><td>${esc(c.reason)||'&nbsp;'}</td></tr>
      <tr><td class="k">Выдан талон-уведомление</td><td>${esc(c.talon)||'&nbsp;'}</td></tr>
      <tr><td class="k">Подразделение МВД</td><td>${esc(c.dept)}</td></tr>
      <tr><td class="k">Сотрудник</td><td>${esc(c.emp)}</td></tr>
      <tr><td class="k">Дата перехода в состояние</td><td>${esc(c.transDate)}</td></tr>
    </table>
  </div>`;
}
/* ---- Базовые государственные информационные ресурсы ---- */
function girRows(){
  const list=(D.girDocs||[]).filter(d=>{
    const s=(S.girSeries||'').trim().toLowerCase(), n=(S.girNo||'').trim();
    if(!s&&!n) return true;
    return (!s||d.type.toLowerCase().includes(s)) && (!n||d.no.includes(n));
  });
  return list.map(d=>`<tr class="row"><td class="gir-center">${esc(d.type)}</td><td class="gir-center">${esc(d.no)}</td>
    <td class="gir-center">${esc(d.from)}</td><td class="gir-center">${esc(d.to)}</td>
    <td class="gir-center">${esc(d.state)}</td><td class="gir-center">${esc(d.ownerType)}</td>
    <td class="gir-fio">${esc(d.fio)}</td><td></td></tr>`).join('');
}
function gosresScreen(){
  if(!S.gosresLogged){
    return `<div class="gosres-login">
      <img class="gosres-emblem" src="assets/emblem-big.png" alt="МВД России">
      <div class="gosres-title">МВД России</div>
      <div class="gosres-sub">Базовые государственные информационные ресурсы</div>
      <div class="gosres-rule"></div>
      <div class="gosres-prompt">Введите имя пользователя и пароль для входа в систему</div>
      <div class="gosres-form">
        <div class="gosres-row"><div class="lbl"><span class="req">*</span>Имя пользователя:</div>
          <input class="inp" id="gosresUser" value="${esc(S.gosresUser)}"></div>
        <div class="gosres-row"><div class="lbl"><span class="req">*</span>Пароль:</div>
          <input class="inp" id="gosresPass" type="password" value="${esc(S.gosresPass)}"></div>
        <div class="gosres-actions"><button class="btn gosres-btn" data-action="gosres-login">Войти</button></div>
      </div>
    </div>`;
  }
  return `<div class="gosres-shell">
    <div class="gosres-shell-hdr"><span class="gosres-shell-title">МВД России · Базовые государственные информационные ресурсы</span>
      <span class="gosres-shell-user">${esc(S.user)} <a class="form-link" data-action="gosres-logout">Выход</a></span></div>
    <div class="gir-body">
      <div class="gir-userline">Пользователь ресурса: <b>${esc(S.gosresLogged?S.gosresUser:'')}</b></div>
      <div class="gir-prompt">Введите параметры для поиска:</div>
      <div class="gir-crit">
        <span class="mgr-lbl">Серия документа:</span><input class="inp" data-gir="series" value="${esc(S.girSeries)}">
        <span class="mgr-lbl">Номер документа:</span><input class="inp" data-gir="no" value="${esc(S.girNo)}">
        <a class="gir-find" data-action="gir-find">${I.search}Найти</a>
      </div>
      <div class="toolbar">${viewSel()}
        <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <div class="grid-wrap"><table class="grid gir-grid" id="girTable"><thead>
        <tr><th style="width:110px">Серия</th><th style="width:120px">Номер</th><th style="width:120px">Дата выдачи</th>
          <th style="width:130px">Действует до</th><th style="width:130px">Состояние</th>
          <th style="width:120px">Тип владельца</th><th>ФИО</th><th style="width:30px"></th></tr></thead>
        <tbody>${girRows()}</tbody></table></div>
    </div>
  </div>`;
}

/* ---- Реестр охранных объектов ---- */
function objectsRegistryScreen(){
  const f=S.objFilters;
  const list=S.objects.filter(o=>{
    const own=S.objectsOwnership;
    if(own==='Свои'&&o.foreign)return false;
    if(own==='Чужие'&&!o.foreign)return false;
    const m=(v,q)=>!q||(v||'').toLowerCase().includes(q.toLowerCase());
    return m(o.legal,f.legal)&&m(o.obj,f.obj)&&m(o.region,f.region)&&m(o.addr,f.addr);
  });
  const rows=list.length? pageSlice(list,'objects').map(o=>{const i=list.indexOf(o);return `<tr class="row${i===S.selectedObjIdx?' selected':''}" data-action="select-object" data-idx="${i}">
      <td><span class="obj-ic">${I.ops}</span>${esc(o.legal)}</td><td>${esc(o.obj)}</td>
      <td class="obj-center"><input type="checkbox" ${o.foreign?'checked':''} disabled></td>
      <td>${esc(o.region)}</td><td>${esc(o.addr)}</td></tr>`;}).join('') : '';
  return `<div class="toolbar">
      ${viewSel()}
      <button class="btn" data-action="open-object-search">${I.search}Поиск</button>
      <div class="radio-grp"><span class="lbl-inline">Принадлежность объекта:</span>
        <label><input type="radio" name="objown" ${S.objectsOwnership==='Все'?'checked':''} data-action="obj-ownership" data-val="Все">Все</label>
        <label><input type="radio" name="objown" ${S.objectsOwnership==='Свои'?'checked':''} data-action="obj-ownership" data-val="Свои">Свои</label>
        <label><input type="radio" name="objown" ${S.objectsOwnership==='Чужие'?'checked':''} data-action="obj-ownership" data-val="Чужие">Чужие</label></div>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button>
    </div>
    <div class="grid-wrap"><table class="grid objects-grid" id="objectsTable"><thead>
      <tr class="cfilter-row">
        <td><input class="inp" data-objfilter="legal" value="${esc(f.legal||'')}"></td>
        <td><input class="inp" data-objfilter="obj" value="${esc(f.obj||'')}"></td>
        <td></td>
        <td><input class="inp" data-objfilter="region" value="${esc(f.region||'')}"></td>
        <td><input class="inp" data-objfilter="addr" value="${esc(f.addr||'')}"></td></tr>
      <tr><th style="width:26%">Наименование юр. лица</th><th style="width:26%">Наименование объекта</th>
        <th style="width:100px">Чужой объект</th><th style="width:160px">Регион</th><th>Адрес</th></tr>
    </thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}
      ${listPager(list.length,'objects')}</div>
    <div class="grid-legend"><span class="lg-own">${I.ops}</span> объект подведомственен</div>`;
}

/* ---- Реестр лицензий ---- */
function licenseRegistryScreen(){
  const lf=S.licFilters||{}, fMatch=(v,q)=>!q||String(v||'').toLowerCase().includes(q.toLowerCase());
  const list=S.licenseRegistry.filter(l=>{
    if(S.licenseTypeFilter!=='Все'&&l.type!==S.licenseTypeFilter)return false;
    if(S.licenseStatus!=='Все'&&l.status!==S.licenseStatus)return false;
    if(S.licenseNo&&!l.no.includes(S.licenseNo))return false;
    return fMatch(l.no,lf.no)&&fMatch(l.owner,lf.owner)&&fMatch(l.ownerType,lf.ownerType)
      &&fMatch(l.issueDate,lf.issueDate)&&fMatch(l.changeDate,lf.changeDate)&&fMatch(l.type,lf.type)
      &&fMatch(l.status,lf.status);
  });
  const rows=pageSlice(list,'licenses').map(l=>{const i=list.indexOf(l);return `<tr class="row${i===S.selectedLicRegIdx?' selected':''}" data-action="select-licreg" data-idx="${i}">
      <td>${esc(l.no)}</td><td>${esc(l.owner)}</td><td>${esc(l.ownerType)}</td>
      <td>${esc(l.issueDate)}</td><td>${esc(l.changeDate)}</td><td>${esc(l.type)}</td></tr>`;}).join('');
  return `<div class="toolbar">
      ${viewSel()}
      <button class="btn" data-action="open-licreg-search">${I.search}Поиск</button>
      <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button>
    </div>
    <div class="grid-wrap"><table class="grid licreg-grid" id="licRegTable"><thead>
      <tr class="cfilter-row">
        <td><input class="inp" data-licfilter="no" value="${esc(lf.no||'')}"></td>
        <td><input class="inp" data-licfilter="owner" value="${esc(lf.owner||'')}"></td>
        <td><input class="inp" data-licfilter="ownerType" value="${esc(lf.ownerType||'')}"></td>
        <td><input class="inp" data-licfilter="issueDate" value="${esc(lf.issueDate||'')}"></td>
        <td><input class="inp" data-licfilter="changeDate" value="${esc(lf.changeDate||'')}"></td>
        <td><input class="inp" data-licfilter="type" value="${esc(lf.type||'')}"></td></tr>
      <tr><th style="width:140px">Номер лицензии</th><th style="width:210px">Владелец</th><th style="width:80px">Тип владельца</th>
        <th style="width:110px">Дата выдачи лицензии</th><th style="width:130px">Дата последнего изменения статуса</th><th>Тип лицензии</th></tr>
    </thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}
      ${listPager(list.length,'licenses')}</div>`;
}

/* ---- Вкладка Приложения (Заявления) ---- */
function appsMain(){
  if(S.appsScreen==='edit') return appEditScreen();
  if(S.appsScreen==='foiv') return S.appsContext==='guard'? guardFoivScreen() : foivScreen();
  if(S.appsScreen==='payments') return paymentsScreen();
  if(S.appsScreen==='ud') return guardUdEditScreen();
  if(S.appsScreen==='license') return licenseEditScreen();
  if(S.appsContext==='foreign') return foreignDocsListScreen();
  if(S.appsContext==='guard') return guardDocsListScreen();
  return appsListScreen();
}
function appsScreen(){
  const side=appsSideMenu();
  return `<div class="with-side">${side}<div class="side-main">
    <div class="apps-crumb"><button class="btn" data-action="apps-menu-back">${I.back}Приложения</button></div>${appsMain()}</div></div>`;
}

/* ---- Приложения: меню и АРМ Руководителя ---- */
/* Инкремент 34: единое левое меню приложений — пункты-разделы кликабельны
   и открывают соответствующий раздел «Ввод данных» */
function appsSideMenu(){
  return `<div class="side">${D.sections.map(x=>`<div class="side-item${S.tab==='input'&&x.id===S.section?' active':''}"
      data-action="app-side" data-section="${x.id}">${x.label}</div>`).join('')}
    <div class="side-group">Приложения</div></div>`;
}
function appsMenuScreen(){
  if(S.appsMenuScreen==='manager') return managerArmScreen();
  if(S.appsMenuScreen==='apps') return appsScreen();
  if(S.appsMenuScreen==='epgu') return epguScreen();
  if(S.appsMenuScreen==='epgu-card') return epguScreen();
  if(S.appsMenuScreen==='common') return S.appsMenuScreen==='common-card'? commonCardScreen() : commonRegistryScreen();
  if(S.appsMenuScreen==='common-card') return commonCardScreen();
  if(S.appsMenuScreen==='gosres') return gosresScreen();
  if(S.appsMenuScreen==='users') return usersTabScreen();
  const side=appsSideMenu();
  return `<div class="with-side">${side}<div class="side-main apps-menu-main">
    <div class="apps-menu-title">Приложения</div>
    <ul class="apps-menu-links">
      ${D.appsMenuLinks.map(l=>`<li><a class="form-link" data-action="app-menu-link" data-link="${l.id}">${l.label}</a></li>`).join('')}
    </ul>
  </div></div>`;
}
function managerArmScreen(){
  const side=appsSideMenu();
  const main = S.managerReport ? managerReportScreen() : managerFormScreen();
  return `<div class="with-side">${side}<div class="side-main manager-main">${main}</div></div>`;
}
function managerFormScreen(){
  return `<div class="manager-page">
    <h2 class="manager-title">Модуль руководителя подразделения лицензионно-разрешительной службы</h2>
    <div class="mgr-block">
      <div class="mgr-subtitle">Задайте период времени для отчета:</div>
      <div class="mgr-period">
        <span class="req">*</span><span class="mgr-lbl">С:</span>
        ${dateField('mgrFrom',S.managerFrom).replace('data-field="mgrFrom"','data-field="mgrFrom" data-mgrfield="from"')}
        <span class="req">*</span><span class="mgr-lbl">По:</span>
        ${dateField('mgrTo',S.managerTo).replace('data-field="mgrTo"','data-field="mgrTo" data-mgrfield="to"')}
      </div>
    </div>
    <div class="mgr-reports">
      <div class="mgr-subtitle mgr-subtitle-dark">Выберите отчет</div>
      <div class="mgr-hint"><span class="mgr-hint-ic">${I.info}</span><div>
        <div class="mgr-hint-title">Подсказка</div>
        <div class="mgr-hint-text">Кликните по ссылке с нужным названием отчета и дождитесь окончания выполнения операции.</div>
      </div></div>
      <ul class="mgr-report-links">
        ${D.managerReports.map((r,i)=>`<li><a class="form-link" data-action="mgr-report" data-idx="${i}">${r}</a></li>`).join('')}
      </ul>
    </div>
  </div>`;
}
function managerReportScreen(){
  const rows=D.managerReportRows.map(r=>`<tr><td>${esc(r.dept)}</td><td class="mgr-num">${r.count}</td></tr>`).join('');
  return `<div class="mgr-report-page">
    <div class="mgr-report-actions"><button class="btn" data-action="mgr-report-back">${I.back}К списку отчетов</button></div>
    <table class="mgr-report-table">
      <thead>
        <tr><th colspan="2" class="mgr-report-head">Отчет о количестве зарегистрированных заявлений по подразделениям<br>ЦЛРР УМВД России</th></tr>
        <tr><td class="mgr-report-lbl">Дата начала отчетного периода:</td><td>${esc(S.managerFrom)}</td></tr>
        <tr><td class="mgr-report-lbl">Дата окончания отчетного периода:</td><td>${esc(S.managerTo)}</td></tr>
        <tr class="mgr-report-th"><th>Наименование подразделения лицензионно-<br>разрешительной работы территориальных органов<br>МВД России на районном уровне</th><th>Количество<br>зарегистрированных в<br>системе заявлений</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

/* ---- Список физлиц ---- */
function listScreen(){
  const fs=S.flSnap;
  const fMatch=(v,q)=>!q||String(v||'').toLowerCase().includes(q.toLowerCase());
  const all=S.results.filter(p=>fMatch(p.lastName,fs.lastName)&&fMatch(p.firstName,fs.firstName)
    &&fMatch(p.middleName,fs.middleName)&&fMatch(p.birthDate,fs.birthDate)&&fMatch(p.inn,fs.inn));
  const rows=pageSlice(all,'persons').map(p=>`<tr class="row${p.id===S.selectedId?' selected':''}" data-action="select-person" data-id="${p.id}" data-dblclick="open-person">
      <td>${esc(p.lastName)}</td><td>${esc(p.firstName)}</td><td>${esc(p.middleName)}</td><td>${esc(p.birthDate)}</td><td>${esc(p.inn)}</td></tr>`).join('');
  const body= S.searched? (rows||`<div class="grid-empty">Данные не найдены.</div>`) : `<div class="grid-empty">Данные не найдены.</div>`;
  return `<div class="toolbar">
      ${viewSel()}
      <button class="btn" data-action="create-person">${I.create}Создать</button>
      <button class="btn ${S.selectedId?'':'disabled'}" data-action="edit-person">${I.edit}Редактировать</button>
      <button class="btn" data-action="open-search">${I.search}Поиск</button>
      <div class="radio-grp">
        <label><input type="radio" name="arch" ${!S.archiveMode?'checked':''} data-action="arch-mode" data-val="0">Актив</label>
        <label><input type="radio" name="arch" ${S.archiveMode?'checked':''} data-action="arch-mode" data-val="1">Архив</label>
      </div>
      <button class="btn btn-icon" data-action="open-search" title="Фильтр">${I.filter}</button>
      <div class="sep"></div>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button>
    </div>
    <div class="grid-wrap"><table class="grid fl-grid"><thead>
      <tr class="cfilter-row">
        <td><input class="inp" data-flfilter="lastName" value="${esc(fs.lastName||'')}"></td>
        <td><input class="inp" data-flfilter="firstName" value="${esc(fs.firstName||'')}"></td>
        <td><input class="inp" data-flfilter="middleName" value="${esc(fs.middleName||'')}"></td>
        <td><input class="inp" data-flfilter="birthDate" value="${esc(fs.birthDate||'')}"></td>
        <td><input class="inp" data-flfilter="inn" value="${esc(fs.inn||'')}"></td></tr>
      <tr><th style="width:22%">Фамилия</th><th style="width:18%">Имя</th><th style="width:22%">Отчество</th><th style="width:18%">Дата рождения</th><th>ИНН</th>
    </tr></thead><tbody>${rows?rows:''}</tbody></table>${rows?'':body}${S.searched?listPager(all.length,'persons'):''}</div>`;
}

/* ---- Диалог поиска ---- */
function openSearch(){
  const opText=['Равно','Содержит'];
  const root=$('#modalRoot');
  root.innerHTML=`<div class="overlay" data-action="search-overlay"><div class="dlg search-dlg">
    <div class="dlg-head"><div class="dlg-title">Поиск физ. лиц</div><div class="dlg-x" data-action="close-search">✕</div></div>
    <div class="dlg-body">
      <div class="search-collapse"><div class="collapse-btn" data-action="toggle-search-body">${I.chevD}</div></div>
      <div id="searchBody">
        <div class="match-row"><div class="lbl">Совпадение</div>
          <label class="chk"><input type="radio" name="match" value="all" checked>Все</label>
          <label class="chk"><input type="radio" name="match" value="any">Любой</label></div>
        <div class="srow adv-row"><div class="lbl">Рег. №</div>${sel('s_regno_op',opText,'Равно')}
          <div class="spin" style="flex:1"><input class="inp" data-field="s_regno"><div class="spin-btns"><button data-action="spin-up">▲</button><button data-action="spin-down">▼</button></div></div></div>
        <div class="srow"><div class="lbl">Фамилия</div>${sel('s_ln_op',opText,'Содержит')}<input class="inp" data-field="s_ln" value="печатн"></div>
        <div class="srow"><div class="lbl">Имя</div>${sel('s_fn_op',opText,'Содержит')}<input class="inp" data-field="s_fn"></div>
        <div class="srow"><div class="lbl">Отчество</div>${sel('s_mn_op',opText,'Содержит')}<input class="inp" data-field="s_mn"></div>
        <div class="srow adv-row"><div class="lbl">Дата рождения</div>${sel('s_bd_op',['Между','Равно'],'Между')}
          ${dateField('s_bd1','')}<span class="dash">-</span>${dateField('s_bd2','')}</div>
        <div class="srow adv-row"><div class="lbl">ИНН</div>${sel('s_inn_op',opText,'Содержит')}<input class="inp" data-field="s_inn"></div>
      </div>
    </div>
    <div class="dlg-foot">
      <button class="btn" data-action="search-simple">Простой</button>
      <button class="btn btn-primary" data-action="do-search">Поиск</button>
      <button class="btn" data-action="search-reset">Сброс</button>
      <button class="btn" data-action="search-addfields">Добавить поля ▾</button>
    </div>
  </div></div>`;
}
function closeSearch(){ $('#modalRoot').innerHTML=''; }
function getSelVal(name,root){ const s=$(`.sel[data-field="${name}"]`,root); return s?s.dataset.value:''; }
function doSearch(){
  const root=$('#modalRoot');
  const match=($('input[name="match"]:checked',root)||{}).value||'all';
  const crit=[
    {val:$('[data-field="s_regno"]',root).value.trim(), op:getSelVal('s_regno_op',root), get:p=>p.regNo},
    {val:$('[data-field="s_ln"]',root).value.trim(), op:getSelVal('s_ln_op',root), get:p=>p.lastName},
    {val:$('[data-field="s_fn"]',root).value.trim(), op:getSelVal('s_fn_op',root), get:p=>p.firstName},
    {val:$('[data-field="s_mn"]',root).value.trim(), op:getSelVal('s_mn_op',root), get:p=>p.middleName},
    {val:$('[data-field="s_inn"]',root).value.trim(), op:getSelVal('s_inn_op',root), get:p=>p.inn}
  ].filter(c=>c.val);
  const bdOp=getSelVal('s_bd_op',root);
  const bd1=parseDate($('[data-field="s_bd1"]',root).value), bd2=parseDate($('[data-field="s_bd2"]',root).value);
  const hasDate = bdOp==='Равно'? !!bd1 : (!!bd1||!!bd2);
  const active=crit.length>0||hasDate;
  let res=S.persons.filter(p=>p.archived===S.archiveMode);
  if(active){
    res=res.filter(p=>{
      const checks=crit.map(c=>{
        const pv=(c.get(p)||'').toLowerCase(), v=c.val.toLowerCase();
        return c.op==='Равно'? pv===v : pv.includes(v);
      });
      if(hasDate){
        const pd=parseDate(p.birthDate);
        if(bdOp==='Равно') checks.push(pd&&bd1&&pd.getTime()===bd1.getTime());
        else checks.push(pd&&(!bd1||pd>=bd1)&&(!bd2||pd<=bd2));
      }
      if(!checks.length)return true;
      return match==='all'? checks.every(Boolean):checks.some(Boolean);
    });
  }
  res=applyView(res);
  /* сначала показываем записи, попавшие в снимок экрана, остальные — на следующих страницах */
  S.results=snapFirst(res); S.searched=true; S.selectedId=null; S.page.persons=1;
  closeSearch(); render();
  toast(res.length? `Найдено записей: ${res.length}`:'Данные не найдены', res.length?'check':'warn');
}
function applyView(res){
  if(S.viewFilter==='Владельцы оружия')return res.filter(p=>p.owner);
  if(S.viewFilter==='Частные охранники')return res.filter(p=>p.guard);
  if(S.viewFilter==='Сотрудники ЮЛ')return res.filter(p=>p.employee);
  return res;
}

/* ---- Карточка физлица ---- */
function getPerson(id){ return S.persons.find(p=>p.id===id); }
function curPerson(){ return S.creating? newPersonCache : getPerson(S.selectedId); }
function hasActiveDocs(p){
  const activeStates=['ВЫДАНО','ПРОДЛЕНО','ГОТОВО К ВЫДАЧЕ','НА ОФОРМЛЕНИИ'];
  return S.applications.some(a=>a.personId===p.id&&(a.docs||[]).some(d=>activeStates.includes(d.state)))
    || !!(p.licenses&&p.licenses.length);
}
function newPerson(){
  return {id:nextId++, regNo:String(6756674+Math.floor(Math.random()*900)), regDate:fmtDate(new Date()),
    lastName:'',firstName:'',middleName:'',birthDate:'',inn:'',snils:'',email:'',mobilePhone:'',personalFile:'',gender:'Муж',
    ip:false,vip:false,owner:false,guard:false,employee:false,archived:false,photo:'',
    documents:[{type:'Паспорт гражданина России',series:'',number:'',date:'',issuer:''}],
    addresses:[{type:'Регистрация',region:'',district:'',city:'',innerDistrict:'',settlement:'',street:'',house:'',corpus:'',flat:'',phone:'',admDistrict:'',munDistrict:'',policeDept:'',regDate:''}],
    rovdRecords:[], checks:[], flDocs:[], weapons:[],
    birthPlace:'',work:'',notes:'',licenses:[]};
}
/* Инкремент 35: фото физлица — из папки photos/<М|Ж>/ (файл подставляется генератором),
   при отсутствии файла файл-заглушка «photo-empty». */
function photoUrl(photo){
  if(!photo) return '';
  /* в standalone.html все фото лежат в карте window.__PHOTOS (иначе файл раздувается) */
  if(window.__PHOTOS && window.__PHOTOS[photo]) return window.__PHOTOS[photo];
  if(photo.indexOf('data:')===0 || photo.indexOf('assets/')===0 || photo.indexOf('photos/')===0) return photo;
  if(/^[МЖ]$/.test(photo)) return '';
  return photo;
}
function photoBox(p){
  const src=photoUrl(p.photo);
  if(src)return `<img class="person-photo" src="${src}" alt="Фото" data-action="upload-photo" title="Нажмите, чтобы заменить фото">`;
  return `<div class="person-photo photo-empty" data-action="upload-photo" title="Нажмите, чтобы загрузить фото">
    ${I.personSil}<span class="photo-hint">Фото</span></div>`;
}
function personScreen(){
  const p = curPerson(); if(!p)return listScreen();
  const doc=p.documents[0]||{type:'Паспорт гражданина России',series:'',number:'',date:'',issuer:''};
  const isEmp = p.guard||p.employee;
  const actions=[
    ['address','Адреса',null],['rovd','РОВД',null],['docs','Документы',null],['gun','Оружие',null],
    ['checks','Проверки',null],
    p.archived? ['fromarchive','Из архива',I.restore] : ['toarchive','В архив',I.archive]
  ];
  if(!p.archived)actions.push(['certs','Свидетельства',null]);
  actions.push(['docsfl','Док-ты ФЛ',null]);
  actions.push(['apps','Заявления',null]);
  if(isEmp)actions.push(['docsemp','Док-ты сотр-ка',null]);
  actions.push(['print','Печать',I.print]);
  const activePa = S.lastPa;
  const actHtml=actions.map(a=>`<div class="pbtn${a[0]===activePa?' active':''}" data-action="paction" data-pa="${a[0]}">${a[2]||''}${a[1]}</div>`).join('');
  const itabs=[['docs','Документы'],['birthplace','Адрес рождения'],['work','Сведения о работе'],['notes','Примечания']];
  if(p.employee)itabs.push(['emp','Сотрудник ЮЛ']);
  itabs.push(['photo','Фото'],['lic','Лицензии на виды деятельности']);
  const itabHtml=itabs.map(t=>`<div class="itab${t[0]===S.personTab?' active':''}" data-action="ptab" data-pt="${t[0]}">${t[1]}</div>`).join('');
  return `<div class="person${p.archived?' archived':''}">
    <div class="person-left">${photoBox(p)}<div class="person-actions">${actHtml}</div>
      <div class="person-reg">Рег. № ${esc(p.regNo)}<br>${esc(p.regDate)}</div></div>
    <div class="person-right">
      <div class="info-head"><div class="info-title">Информация</div>
        <div class="form-tools">
          <button class="btn btn-sm" data-action="save-person">${I.save}Сохранить</button>
          <button class="btn btn-sm" data-action="back-list">${I.cancel}Отмена</button>
          <button class="btn btn-sm" data-action="delete-person">${I.del}Удалить</button>
          <button class="btn btn-sm" data-action="delete-person-db">${I.del}Удалить из БД</button>
          <button class="btn btn-sm" data-action="back-list">${I.back}Назад</button></div></div>
      <div class="info-grid">
        <div class="info-col">
          ${frow('Фамилия',`<input class="inp" data-pfield="lastName" value="${esc(p.lastName)}">`,true)}
          ${frow('Имя',`<input class="inp" data-pfield="firstName" value="${esc(p.firstName)}">`,true)}
          ${frow('Отчество',`<input class="inp" data-pfield="middleName" value="${esc(p.middleName)}">`)}
          ${frow('Дата рождения',dateField('birthDate',p.birthDate).replace('data-field="birthDate"','data-pfield="birthDate"'),true)}
          ${frow('ИНН',`<input class="inp" data-pfield="inn" value="${esc(p.inn)}">`)}
          ${frow('СНИЛС',`<input class="inp" data-pfield="snils" value="${esc(p.snils)}">`)}
        </div>
        <div class="info-col">
          ${frow('Электронный адрес',`<input class="inp" data-pfield="email" value="${esc(p.email)}">`)}
          ${frow('Личное дело',`<input class="inp" data-pfield="personalFile" value="${esc(p.personalFile)}">`)}
          ${frow('Пол',sel('gender',D.genders,p.gender,'','data-pfield="gender"'),true)}
          <div class="mini-flags">${chk('ip','ИП',p.ip,'data-pfield="ip"')}${chk('vip','VIP',p.vip,'data-pfield="vip"')}</div>
        </div>
        <div class="info-col info-col3">
          ${frow('Моб. телефон',`<input class="inp" data-pfield="mobilePhone" value="${esc(p.mobilePhone)}">`)}
          <div style="text-align:right;margin-top:4px"><button class="btn btn-sm" data-action="quick-input">${I.quick}Быстрый ввод</button></div>
        </div>
      </div>
      <div class="flags">${chk('owner','Владелец оружия',p.owner,'data-pfield="owner"')}${chk('guard','Частный охранник',p.guard,'data-pfield="guard"')}${chk('employee','Сотрудник ЮЛ',p.employee,'data-pfield="employee"')}</div>
      <div class="itabs">${itabHtml}</div>
      <div class="itab-body">${personTabBody(p,doc)}</div>
    </div>
  </div>`;
}
function personTabBody(p,doc){
  switch(S.personTab){
    case 'docs': return `
      ${frow('Документ',sel('doctype',D.docTypes,doc.type,'','data-dfield="type"'),true)}
      ${frow('Серия',`<input class="inp" data-dfield="series" value="${esc(doc.series)}">`,true)}
      ${frow('Номер',`<input class="inp" data-dfield="number" value="${esc(doc.number)}">`,true)}
      ${frow('Дата',dateField('docdate',doc.date).replace('data-field="docdate"','data-dfield="date"'),true)}
      ${frow('Организация, выдавшая документ',`<input class="inp" data-dfield="issuer" value="${esc(doc.issuer)}">`,true)}`;
    case 'birthplace': return `
      ${frow('Страна',`<input class="inp" data-pfield="birthCountry" value="${esc(p.birthCountry||'Россия')}">`)}
      ${frow('Место рождения',`<input class="inp" data-pfield="birthPlace" value="${esc(p.birthPlace)}">`)}`;
    case 'work': return `
      ${frow('Место работы',`<input class="inp" data-pfield="work" value="${esc(p.work)}">`)}
      ${frow('Должность',`<input class="inp" data-pfield="position" value="${esc(p.position||'')}">`)}`;
    case 'notes': return `<div class="frow" style="align-items:flex-start"><div class="lbl">Примечания</div>
      <textarea class="inp" data-pfield="notes" style="flex:1">${esc(p.notes)}</textarea></div>`;
    case 'emp': return `
      ${frow('Организация',`<input class="inp" data-pfield="empOrg" value="${esc(p.empOrg||p.work||'')}">`)}
      ${frow('Должность',`<input class="inp" data-pfield="empPos" value="${esc(p.empPos||p.position||'')}">`)}
      ${frow('№ удостоверения',`<input class="inp" data-pfield="empId" value="${esc(p.empId||'')}">`)}
      ${frow('Дата выдачи',dateField('empDate',p.empDate||'').replace('data-field="empDate"','data-pfield="empDate"'))}`;
    case 'photo': return `<div style="display:flex;gap:16px;align-items:flex-start">${photoUrl(p.photo)?`<img src="${photoUrl(p.photo)}" style="width:150px;height:150px;object-fit:cover;border:1px solid #b9c6d3">`:`<div class="person-photo photo-empty" style="width:150px;height:150px">${I.personSil}<span class="photo-hint">Фото</span></div>`}
      <div><button class="btn" data-action="upload-photo">${I.photo}Загрузить фото</button><p style="margin-top:8px;color:#5a6b7d">Нажмите, чтобы выбрать файл изображения.</p></div></div>`;
    case 'lic': {
      if(!p.activityLicenses)p.activityLicenses=[];
      const acts=(p.activityLicenses.length?p.activityLicenses:[{no:'',type:D.licTypes[0],date:'',status:'Действует'}]);
      p.activityLicenses=acts;
      return `<div class="toolbar"><button class="btn" data-action="add-person-actlic">${I.create}Добавить лицензию</button>
        <button class="btn" data-action="del-person-actlic">${I.del}Удалить</button></div>
        <table class="grid"><thead><tr><th style="width:160px">Номер</th><th>Вид деятельности</th>
          <th style="width:120px">Дата выдачи</th><th style="width:140px">Статус</th></tr></thead><tbody>
          ${acts.map((a,i)=>`<tr class="row"><td><input class="inp" data-actlic="no" data-idx="${i}" value="${esc(a.no)}"></td>
            <td>${sel('actlicType'+i,D.licTypes,a.type,'op-sel',`data-actlic="type" data-idx="${i}"`)}</td>
            <td><input class="inp" data-actlic="date" data-idx="${i}" value="${esc(a.date)}" placeholder="дд.мм.гггг"></td>
            <td>${sel('actlicStatus'+i,D.licenseStatuses,a.status||'Действует','op-sel',`data-actlic="status" data-idx="${i}"`)}</td></tr>`).join('')}
        </tbody></table>
        <div class="frow" style="align-items:flex-start;margin-top:10px"><div class="lbl">Примечание</div>
          <textarea class="inp" data-pfield="actlicNote" style="flex:1">${esc(p.actlicNote||'')}</textarea></div>`;
    }
  }
  return '';
}

/* ---- Адрес ---- */
function addressScreen(){
  const p=curPerson(); if(!p)return listScreen();
  const a=p.addresses[0]||{};
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование адреса</div>
      <div class="form-tools">
        <button class="btn" data-action="save-address">${I.save}Сохранить</button>
        <button class="btn" data-action="back-person">${I.cancel}Отмена</button>
        <button class="btn" data-action="del-address">${I.del}Удалить</button>
        <button class="btn" data-action="back-person">${I.back}Назад</button></div></div>
    <div class="form-body addr-body">
      <div class="addr-top">
        ${frow('Тип адреса',sel('atype',D.addrTypes,a.type,'','data-afield="type"'),true)}
        ${frow('Регион',sel('region',D.regions,a.region,'','data-afield="region"'),true)}
      </div>
      <div class="broom" data-action="clear-address" title="Очистить адрес">${I.broom}</div>
      <div class="addr-grid">
        <div class="addr-left">
          ${frow('Район',lookupField('district',a.district,'districts'))}
          ${frow('Город',lookupField('city',a.city,'cities'))}
          ${frow('Нас.п',lookupField('settlement',a.settlement,'settlements'))}
          ${frow('Улица',lookupField('street',a.street,'streets'))}
        </div>
        <div class="addr-vn">${frow('Вн.гор. район',lookupField('innerDistrict',a.innerDistrict,'districts'))}</div>
      </div>
      <div class="addr-house">
        <div class="hgrp"><div class="lbl">Дом</div><input class="inp" data-afield="house" value="${esc(a.house)}"></div>
        <div class="hgrp"><div class="lbl">Кор.</div><input class="inp" data-afield="corpus" value="${esc(a.corpus)}"></div>
        <div class="hgrp"><div class="lbl">Кв.</div><input class="inp" data-afield="flat" value="${esc(a.flat)}"></div>
        <div class="hgrp phone"><div class="lbl">Телефон</div><input class="inp" data-afield="phone" value="${esc(a.phone)}"></div>
      </div>
      <div class="addr-extra2">
        ${frow('Адм. округ/Гор. район',`<input class="inp" data-afield="admDistrict" value="${esc(a.admDistrict)}">`)}
        ${frow('Мун. округ',`<input class="inp" data-afield="munDistrict" value="${esc(a.munDistrict)}">`)}
        ${frow('Отделение милиции',`<input class="inp" data-afield="policeDept" value="${esc(a.policeDept)}">`)}
        ${frow('Прописка',dateField('regDate',a.regDate).replace('data-field="regDate"','data-afield="regDate"'))}
      </div>
    </div>
  </div>`;
}

/* ---- Общая панель списка записей (РОВД / Проверки) ---- */
function recordToolbar(createAct, delAct){
  return `<div class="toolbar">
    ${viewSel()}
    <button class="btn" data-action="${createAct}">${I.create}Создать</button>
    <button class="btn" data-action="${delAct}">${I.del}Удалить</button>
    <button class="btn" data-action="back-person">${I.back}Назад</button>
    <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button>
  </div>`;
}

/* ---- РОВД: список ---- */
function rovdListScreen(){
  const p=curPerson(); if(!p)return listScreen();
  const recs=p.rovdRecords||[];
  const rows=recs.map((r,i)=>`<tr class="row${i===S.selectedRovdIdx?' selected':''}" data-action="select-rovd" data-idx="${i}" data-dblclick="edit-rovd">
    <td class="ck"><input type="checkbox" data-rovdck="${i}"></td><td class="ic">${I.edit}</td>
    <td>${esc(r.rovd)}</td><td>${esc(r.state)}</td><td>${esc(r.caseNo)}</td></tr>`).join('');
  return recordToolbar('create-rovd','delete-rovd')+
  `<div class="grid-wrap"><table class="grid"><thead>
    <tr><th class="ck"></th><th class="ic"></th><th>РОВД</th><th style="width:130px">Состояние</th><th style="width:130px">№ дела</th></tr>
  </thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
/* ---- РОВД: форма ---- */
function rovdEditScreen(){
  const p=curPerson(); if(!p)return listScreen();
  const r=(p.rovdRecords||[])[S.selectedRovdIdx]; if(!r)return rovdListScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Информация</div>
      <div class="form-tools">
        <button class="btn" data-action="save-rovd">${I.save}Сохранить</button>
        <button class="btn" data-action="back-rovd">${I.cancel}Отмена</button>
        <button class="btn" data-action="back-rovd">${I.back}Назад</button></div></div>
    <div class="form-body rovd-body" style="max-width:820px">
      ${frow('РОВД',sel('rovd',D.rovdList,r.rovd,'','data-rfield="rovd"'))}
      ${frow('Состояние',sel('rstate',D.rovdStates,r.state,'','data-rfield="state"'),true)}
      ${frow('Дата изм. состояния',dateField('rdate',r.stateDate).replace('data-field="rdate"','data-rfield="stateDate"'))}
      ${frow('№ дела',`<input class="inp" data-rfield="caseNo" value="${esc(r.caseNo)}">`)}
      ${frow('Сотрудник, изм. состояние',`<input class="inp" data-rfield="employee" value="${esc(r.employee)}">`)}
      <div class="frow" style="align-items:flex-start"><div class="lbl">Причина изменения состояния</div>
        <textarea class="inp" data-rfield="reason" style="flex:1;min-height:110px">${esc(r.reason)}</textarea></div>
    </div>
  </div>`;
}

/* ---- Проверки: список ---- */
function checksListScreen(){
  const p=curPerson(); if(!p)return listScreen();
  const recs=p.checks||[];
  const rows=recs.map((c,i)=>`<tr class="row${i===S.selectedCheckIdx?' selected':''}" data-action="select-check" data-idx="${i}" data-dblclick="edit-check">
    <td class="ck"><input type="checkbox" data-checkck="${i}"></td><td class="ic">${I.edit}</td>
    <td>${esc(c.kind)}</td><td>${esc(c.type)}</td><td>${esc(c.date)}</td><td>${esc((c.results||[])[0]||'')}</td></tr>`).join('');
  return recordToolbar('create-check','delete-check')+
  `<div class="grid-wrap"><table class="grid"><thead>
    <tr><th class="ck"></th><th class="ic"></th><th>Вид проверки</th><th style="width:130px">Тип проверки</th><th style="width:120px">Дата проверки</th><th style="width:180px">Результат проверки</th></tr>
  </thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
/* ---- Проверки: форма ---- */
function checkEditScreen(){
  const p=curPerson(); if(!p)return listScreen();
  const c=(p.checks||[])[S.selectedCheckIdx]; if(!c)return checksListScreen();
  const results=(c.results||[]).map((r,i)=>`<div class="result-row">
     <button class="result-del" data-action="del-check-result" data-idx="${i}" title="Удалить результат">${I.del}</button>
     ${sel('result'+i,D.checkResults,r,'','data-result-idx="'+i+'"')}
   </div>`).join('');
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование проверки</div>
      <div class="form-tools">
        <button class="btn" data-action="save-check">${I.save}Сохранить</button>
        <button class="btn" data-action="back-checks">${I.cancel}Отмена</button></div></div>
    <div class="form-body check-body">
      ${frow('Вид проверки',sel('kind',D.checkKinds,c.kind,'','data-cfield="kind"'))}
      ${frow('Тип проверки',sel('ctype',D.checkTypes,c.type,'','data-cfield="type"'),true)}
      ${frow('Дата проверки',dateField('cdate',c.date).replace('data-field="cdate"','data-cfield="date"'),true)}
      ${frow('Проверяющий или место проведения проверки',`<input class="inp" data-cfield="inspector" value="${esc(c.inspector)}">`)}
      <div class="frow"><div class="lbl">Сдача стрельбы</div><input type="checkbox" data-cfield="shooting" ${c.shooting?'checked':''}></div>
      <div class="frow"><div class="lbl">Сдача теории</div><input type="checkbox" data-cfield="theory" ${c.theory?'checked':''}></div>
      ${frow('Замечания',`<textarea class="inp" data-cfield="remarks">${esc(c.remarks)}</textarea>`)}
      ${frow('Примечания',`<textarea class="inp" data-cfield="notes">${esc(c.notes)}</textarea>`)}
      ${frow('Дата контроля',dateField('ctrl',c.controlDate).replace('data-field="ctrl"','data-cfield="controlDate"'))}
      <div class="results-block">
        <button class="btn" data-action="add-check-result">${I.create}Добавить результат</button>
        <div class="results-grid"><div class="results-head">Результаты</div>
          ${results||'<div class="grid-empty">Нет результатов</div>'}</div>
      </div>
    </div>
  </div>`;
}

/* ---- Диалог печати ---- */
function openPrintDlg(){
  const root=$('#modalRoot');
  root.innerHTML=`<div class="overlay" data-action="print-overlay"><div class="dlg print-dlg">
    <div class="dlg-head"><div class="dlg-title">Печать</div><div class="dlg-x" data-action="close-print">✕</div></div>
    <div class="dlg-body">
      ${D.printForms.map((f,i)=>`<label class="print-opt"><input type="radio" name="printform" value="${i}" ${i===0?'checked':''}>${esc(f)}</label>`).join('')}
      <div style="margin-top:14px"><button class="btn btn-primary" data-action="do-print">${I.print}Печать</button></div>
    </div>
  </div></div>`;
}
function closePrint(){ clearTempActive(); $('#modalRoot').innerHTML=''; }

/* ================= Док-ты ФЛ ================= */
function fldocsListScreen(){
  const p=curPerson(); if(!p)return listScreen();
  if(!p.flDocs)p.flDocs=[];
  const rows=p.flDocs.map((d,i)=>`<tr class="row${i===S.selectedFlDocIdx?' selected':''}" data-action="select-fldoc" data-idx="${i}" data-dblclick="edit-fldoc">
    <td>${esc(d.code)}</td><td>${esc(d.docType)}</td><td>${esc(d.number)}</td><td>${esc(d.series)}</td>
    <td>${esc(d.issueDate)}</td><td>${esc(d.orgName)}</td><td>${esc(d.epId)}</td><td>${esc(d.addrType)}</td><td>${esc(d.address)}</td></tr>`).join('');
  return `<div class="form-head"><div class="form-title">Список документов лица</div>
    <div class="form-tools">
      <button class="btn" data-action="save-fldocs">${I.save}Сохранить</button>
      <button class="btn" data-action="back-person">${I.cancel}Отмена</button>
      <button class="btn" data-action="back-person">${I.back}Назад</button></div></div>
  <div class="toolbar">${viewSel()}
    <button class="btn" data-action="add-fldoc">${I.create}Добавить</button>
    <button class="btn" data-action="edit-fldoc-btn">${I.edit}Редактировать</button>
    <button class="btn" data-action="delete-fldoc">${I.del}Удалить</button>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid"><thead><tr>
    <th style="width:50px">Код</th><th>Тип документа</th><th style="width:70px">Номер</th><th style="width:70px">Серия</th>
    <th style="width:110px">Дата выдачи документа</th><th>Полное наименование органа управления охотничьим хозяйством</th>
    <th style="width:70px">EpId</th><th style="width:90px">Тип адреса</th><th style="width:90px">Адрес</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function openFlDocDlg(idx){
  const p=curPerson(); if(!p)return;
  const d = idx>=0? p.flDocs[idx] : {docType:D.flDocTypes[0],issueDate:fmtDate(new Date()),number:'',series:'',orgName:''};
  $('#modalRoot').innerHTML=`<div class="overlay"><div class="dlg fldoc-dlg">
    <div class="dlg-head"><div class="dlg-title">${idx>=0?'Редактирование документа':'Создание документа'}</div><div class="dlg-x" data-action="close-fldoc">✕</div></div>
    <div class="dlg-body">
      ${frow('Тип документа',sel('fdtype',D.flDocTypes,d.docType,'','data-fdfield="docType"'),true)}
      ${frow('Дата создания',dateField('fddate',d.issueDate).replace('data-field="fddate"','data-fdfield="issueDate"'),true)}
      ${frow('Номер',`<input class="inp" data-fdfield="number" value="${esc(d.number)}">`,true)}
      ${frow('Серия',`<input class="inp" data-fdfield="series" value="${esc(d.series)}">`,true)}
      ${frow('Наименование органа управления',`<textarea class="inp" data-fdfield="orgName" style="min-height:48px">${esc(d.orgName)}</textarea>`,true)}
    </div>
    <div class="dlg-foot"><button class="btn" data-action="ok-fldoc" data-idx="${idx}">OK</button></div>
  </div></div>`;
}
function closeFlDocDlg(){ $('#modalRoot').innerHTML=''; }

/* ================= Док-ты ЮЛ ================= */
function legalDocsListScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  if(!l.legalDocs)l.legalDocs=[];
  const rows=l.legalDocs.map((d,i)=>`<tr class="row${i===S.selectedLDocIdx?' selected':''}" data-action="select-ldoc" data-idx="${i}" data-dblclick="edit-ldoc">
    <td>${esc(d.code)}</td><td>${esc(d.docType)}</td><td>${esc(d.number)}</td><td>${esc(d.series)}</td>
    <td>${esc(d.issueDate)}</td><td>${esc(d.orgName)}</td><td>${esc(d.epId)}</td><td>${esc(d.addrType)}</td><td>${esc(d.address)}</td></tr>`).join('');
  return `<div class="form-head ldocs-head"><div class="collapse-btn" data-action="toggle-ldocs-body">${I.chevD}</div><div class="form-title">Список документов лица</div></div>
  <div id="ldocsBody">
  <div class="toolbar">${viewSel()}
    <button class="btn" data-action="add-ldoc">${I.create}Добавить</button>
    <button class="btn" data-action="edit-ldoc-btn">${I.edit}Редактировать</button>
    <button class="btn" data-action="delete-ldoc">${I.del}Удалить</button>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid"><thead><tr>
    <th style="width:50px">Код</th><th>Тип документа</th><th style="width:70px">Номер</th><th style="width:70px">Серия</th>
    <th style="width:110px">Дата выдачи документа</th><th>Полное наименование органа управления охотничьим хозяйством</th>
    <th style="width:70px">EpId</th><th style="width:90px">Тип адреса</th><th style="width:90px">Адрес</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>
  </div>`;
}
function openLegalDocDlg(idx){
  const l=curLegal(); if(!l)return;
  const d = idx>=0? l.legalDocs[idx] : {docType:D.legalDocTypes[0],issueDate:fmtDate(new Date()),number:'',series:'',orgName:'',address:''};
  $('#modalRoot').innerHTML=`<div class="overlay"><div class="dlg fldoc-dlg ldoc-dlg">
    <div class="dlg-head"><div class="dlg-title">${idx>=0?'Редактирование документа':'Создание документа'}</div><div class="dlg-x" data-action="close-ldoc">✕</div></div>
    <div class="dlg-body">
      ${frow('Тип документа',sel('ldtype',D.legalDocTypes,d.docType,'','data-ldfield="docType"'),true)}
      ${frow('Дата создания',dateField('lddate',d.issueDate).replace('data-field="lddate"','data-ldfield="issueDate"'),true)}
      ${frow('Номер',`<input class="inp" data-ldfield="number" value="${esc(d.number)}">`,true)}
      ${frow('Серия',`<input class="inp" data-ldfield="series" value="${esc(d.series)}">`,true)}
      ${frow('Наименование органа управления',`<textarea class="inp" data-ldfield="orgName" style="min-height:48px">${esc(d.orgName)}</textarea>`,true)}
      ${frow('Адрес',`<textarea class="inp" data-ldfield="address" style="min-height:40px">${esc(d.address)}</textarea>`)}
      <div class="ldoc-addr-row"><button class="btn" data-action="ldoc-addr-search">${I.search}Поиск адреса</button></div>
    </div>
    <div class="dlg-foot"><button class="btn btn-primary" data-action="ok-ldoc" data-idx="${idx}">OK</button></div>
  </div></div>`;
}
function closeLegalDocDlg(){ $('#modalRoot').innerHTML=''; }
function openLDocAddrMenu(btn){
  const addrs=['МОСКВА, Г. МОСКВА, ЛЯЛИН ПЕР., д. 4, корп. 2',
    'МОСКОВСКАЯ ОБЛ., Г. ЛЮБЕРЦЫ, ОЛИМПИЙСКИЙ ПРОСПЕКТ, д. 25',
    'МОСКОВСКАЯ ОБЛ., Г. ВОСКРЕСЕНСК, УЛ. БАРКЛАЯ, д. 10'];
  const r=btn.getBoundingClientRect();
  $('#popRoot').innerHTML=`<div class="menu" style="position:fixed;left:${Math.max(4,r.left)}px;top:${r.bottom+2}px;min-width:340px">
    ${addrs.map(v=>`<div class="menu-item" data-action="ldoc-addr-pick" data-val="${esc(v)}">${esc(v)}</div>`).join('')}</div>`;
  $('#popRoot')._lookupInput=$('#modalRoot [data-ldfield="address"]');
}

/* ================= Оружие владельца (ЮЛ / иностранцы) ================= */
const WCFG={
  lw:{arr:'weaponUnits', idx:'selectedLWeaponIdx', attr:'data-lwfield', back:'back-lweapons',
    sel:'select-lweapon', state:'lweapon-state', save:'save-lweapon-state', list:'lguns', st:'lgun-state', backCard:'back-legal-card'},
  fw:{arr:'weapons', idx:'selectedFWeaponIdx', attr:'data-fwfield', back:'back-fweapons',
    sel:'select-fweapon', state:'fweapon-state', save:'save-fweapon-state', list:'fweapons', st:'fweapon-state', backCard:'back-foreigner-card'}
};
function ownerWeaponsScreen(owner,pfx){
  if(!owner)return pfx==='lw'?legalListScreen():foreignersListScreen();
  const c=WCFG[pfx]; if(!owner[c.arr])owner[c.arr]=[];
  const rows=owner[c.arr].map((w,i)=>`<tr class="row${i===S[c.idx]?' selected':''}" data-action="${c.sel}" data-idx="${i}" data-dblclick="${c.state}">
    <td class="ic w-ic">${I.weapon}</td>
    <td class="ic w-ic"><span class="wstate-btn" data-action="${c.state}" data-idx="${i}" title="Изменить статус">${I.weaponStatus}</span></td>
    <td>${esc(w.kind)}</td><td>${esc(w.model)}</td><td>${esc(w.series)}</td><td>${esc(w.number)}</td><td>${esc(w.year)}</td><td>${esc(w.state)}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="${c.backCard}">${I.back}Назад</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid weapons-grid"><thead><tr>
    <th class="ic"></th><th class="ic"></th><th style="width:20%">Вид</th><th style="width:20%">Модель</th>
    <th style="width:110px">Серия оружия</th><th style="width:90px">№ оружия</th><th style="width:110px">Год изготовления</th><th style="width:110px">Состояние</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function ownerWeaponStateScreen(owner,pfx){
  if(!owner)return pfx==='lw'?legalListScreen():foreignersListScreen();
  const c=WCFG[pfx]; const w=(owner[c.arr]||[])[S[c.idx]]; if(!w)return ownerWeaponsScreen(owner,pfx);
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Изменение состояния единицы оружия</div></div>
    <div class="form-body ws-body">
      <div class="ws-current"><div class="lbl">Текущее состояние</div><div class="ws-curval">${esc(w.state)}</div></div>
      ${frow('Новое состояние',sel(pfx+'state',D.weaponStates,w.state,'',c.attr+'="state"'),true)}
      ${frow('Дата перехода в состояние',dateField(pfx+'date',w.stateDate||fmtDate(new Date())).replace('data-field="'+pfx+'date"',c.attr+'="stateDate"'),true)}
      ${frow('Предполагаемый владелец',`<input class="inp" ${c.attr}="supposedOwner" value="${esc(w.supposedOwner)}">`)}
      <div class="ws-foot">
        <button class="btn btn-primary" data-action="${c.save}">${I.save}Сохранить</button>
        <button class="btn" data-action="${c.back}">${I.cancel}Отмена</button>
      </div>
    </div></div>`;
}

/* ================= Иностранцы ================= */
function getForeigner(id){ return S.foreigners.find(f=>f.id===id); }
function curForeigner(){ return S.foreignCreating? newForeignerCache : getForeigner(S.selectedForeignerId); }
function newForeigner(){
  return {id:nextId++, regNo:'', regDate:fmtDate(new Date()), lastName:'', firstName:'', middleName:'',
    email:'', gender:'Муж', citizenship:D.citizenships[0], phone:'', inn:'', birthDate:'',
    documents:[], weapons:[], applications:[], archived:false};
}
function foreignersListScreen(){
  const fg=S.fgSnap, fMatch=(v,q)=>!q||String(v||'').toLowerCase().includes(q.toLowerCase());
  const fAll=S.foreignResults.filter(f=>fMatch(f.lastName,fg.lastName)&&fMatch(f.firstName,fg.firstName)
    &&fMatch(f.citizenship,fg.citizenship));
  const rows=pageSlice(fAll,'foreign').map(f=>`<tr class="row${f.id===S.selectedForeignerId?' selected':''}" data-action="select-foreigner" data-id="${f.id}" data-dblclick="open-foreigner">
    <td>${esc(f.lastName)}</td><td>${esc(f.firstName)}</td><td>${esc(f.middleName)}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-foreigner">${I.create}Создать</button>
    <button class="btn ${S.selectedForeignerId?'':'disabled'}" data-action="edit-foreigner-btn">${I.edit}Редактировать</button>
    <button class="btn" data-action="open-fsearch">${I.search}Поиск</button>
    <button class="btn" data-action="delete-foreigner">${I.del}Удалить</button>
    <button class="btn" data-action="restore-foreigner">${I.refresh}Восстановить</button>
    <button class="btn" data-action="delete-foreigner-db">${I.del}Удалить из БД</button>
    <div class="radio-grp">
      <label><input type="radio" name="farch" ${!S.foreignArchiveMode?'checked':''} data-action="farch-mode" data-val="0">Актив</label>
      <label><input type="radio" name="farch" ${S.foreignArchiveMode?'checked':''} data-action="farch-mode" data-val="1">Архив</label>
    </div>
    <button class="btn btn-icon" data-action="open-fsearch" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid foreign-grid"><thead>
    <tr class="cfilter-row"><td><input class="inp" data-fgfilter="lastName" value="${esc(fg.lastName||'')}"></td>
      <td><input class="inp" data-fgfilter="firstName" value="${esc(fg.firstName||'')}"></td>
      <td><input class="inp" data-fgfilter="citizenship" value="${esc(fg.citizenship||'')}"></td></tr>
    <tr>
    <th style="width:34%">Фамилия</th><th style="width:33%">Имя</th><th>Отчество</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}
  ${fAll.length?listPager(fAll.length,'foreign'):''}</div>`;
}
function openForeignerSearch(){
  const opText=['Равно','Содержит'];
  $('#modalRoot').innerHTML=`<div class="overlay" data-action="fsearch-overlay"><div class="dlg search-dlg fsearch-dlg">
    <div class="dlg-head"><div class="dlg-title">Поиск иностранцев</div><div class="dlg-x" data-action="close-fsearch">✕</div></div>
    <div class="dlg-body">
      <div class="search-collapse"><div class="collapse-btn" data-action="toggle-fsearch-body">${I.chevD}</div></div>
      <div id="fsearchBody">
        <div class="match-row"><div class="lbl">Совпадение</div>
          <label class="chk"><input type="radio" name="fmatch" value="all" checked>Все</label>
          <label class="chk"><input type="radio" name="fmatch" value="any">Любой</label></div>
        <div class="srow"><div class="lbl">Рег. №</div>${sel('fs_regno_op',opText,'Равно')}
          <div class="spin" style="flex:1"><input class="inp" data-field="fs_regno"><div class="spin-btns"><button data-action="spin-up">▲</button><button data-action="spin-down">▼</button></div></div></div>
        <div class="srow"><div class="lbl">Фамилия</div>${sel('fs_last_op',opText,'Содержит')}<input class="inp" data-field="fs_last"></div>
        <div class="srow"><div class="lbl">Имя</div>${sel('fs_first_op',opText,'Содержит')}<input class="inp" data-field="fs_first"></div>
        <div class="srow"><div class="lbl">Отчество</div>${sel('fs_middle_op',opText,'Содержит')}<input class="inp" data-field="fs_middle"></div>
        <div class="srow"><div class="lbl">Дата рождения</div>${sel('fs_bdate_op',['Между','Равно'],'Между')}
          ${dateField('fs_bdate1','')}<span class="date-sep">-</span>${dateField('fs_bdate2','')}</div>
        <div class="srow"><div class="lbl">ИНН</div>${sel('fs_inn_op',opText,'Содержит')}<input class="inp" data-field="fs_inn"></div>
      </div>
    </div>
    <div class="dlg-foot">
      <button class="btn btn-primary" data-action="fsearch-simple">Простой</button>
      <button class="btn" data-action="do-fsearch">Поиск</button>
      <button class="btn" data-action="fsearch-reset">Сброс</button>
      <button class="btn" data-action="fsearch-addfields">Добавить поля ▾</button>
    </div>
  </div></div>`;
}
function doForeignerSearch(){
  const root=$('#modalRoot');
  const match=($('input[name="fmatch"]:checked',root)||{}).value||'all';
  const crit=[
    {val:$('[data-field="fs_last"]',root).value.trim(), op:getSelVal('fs_last_op',root), get:f=>f.lastName},
    {val:$('[data-field="fs_first"]',root).value.trim(), op:getSelVal('fs_first_op',root), get:f=>f.firstName},
    {val:$('[data-field="fs_middle"]',root).value.trim(), op:getSelVal('fs_middle_op',root), get:f=>f.middleName},
    {val:$('[data-field="fs_inn"]',root).value.trim(), op:getSelVal('fs_inn_op',root), get:f=>f.inn},
    {val:$('[data-field="fs_regno"]',root).value.trim(), op:getSelVal('fs_regno_op',root), get:f=>f.regNo}
  ].filter(c=>c.val);
  let res=S.foreigners.filter(f=>f.archived===S.foreignArchiveMode);
  if(crit.length){
    res=res.filter(f=>{
      const checks=crit.map(c=>{
        const lv=(c.get(f)||'').toLowerCase(), v=c.val.toLowerCase();
        return c.op==='Равно'? lv===v : lv.includes(v);
      });
      return match==='all'? checks.every(Boolean):checks.some(Boolean);
    });
  }
  S.foreignResults=res=res.slice().sort((a,b)=>(a.id>=10000)-(b.id>=10000)); res=res.filter(x=>x.id<10000).concat(res.filter(x=>x.id>=10000)); res; S.selectedForeignerId=null;
  closeSearch(); render();
  toast(res.length? `Найдено записей: ${res.length}`:'Данные не найдены', res.length?'check':'warn');
}
function foreignerCardScreen(){
  const f=curForeigner(); if(!f)return foreignersListScreen();
  const actions=[['fdocs','Документы',null],['fgun','Оружие',null],
    f.archived? ['ffromarchive','Из архива',I.restore] : ['ftoarchive','В архив',I.archive]];
  const actHtml=actions.map(a=>`<div class="pbtn${a[0]===S.lastForeignPa?' active':''}" data-action="fpaction" data-pa="${a[0]}">${a[2]||''}${a[1]}</div>`).join('');
  return `<div class="person foreign${f.archived?' archived':''}">
    <div class="person-left foreign-left"><div class="person-actions">${actHtml}</div>
      <div class="person-reg">Рег. № ${esc(f.regNo)}<br>${esc(f.regDate)}</div></div>
    <div class="person-right">
      <div class="info-head"><div class="info-title">Информация</div>
        <div class="form-tools">
          <button class="btn btn-sm" data-action="save-foreigner">${I.save}Сохранить</button>
          <button class="btn btn-sm" data-action="back-foreigners">${I.cancel}Отмена</button>
          <button class="btn btn-sm" data-action="delete-foreigner-cur">${I.del}Удалить</button>
          <button class="btn btn-sm" data-action="delete-foreigner-cur-db">${I.del}Удалить из БД</button>
          <button class="btn btn-sm" data-action="back-foreigners">${I.back}Назад</button></div></div>
      <div class="legal-info">
        <div class="legal-col">
          ${frow('Фамилия',`<input class="inp" data-ffield="lastName" value="${esc(f.lastName)}">`,true)}
          ${frow('Имя',`<input class="inp" data-ffield="firstName" value="${esc(f.firstName)}">`,true)}
          ${frow('Отчество',`<input class="inp" data-ffield="middleName" value="${esc(f.middleName)}">`)}
          ${frow('Электронный адрес',`<input class="inp" data-ffield="email" value="${esc(f.email)}">`)}
          ${frow('Пол',sel('fgender',['Муж','Жен'],f.gender,'','data-ffield="gender"'),true)}
          ${frow('Гражданство',sel('fcit',D.citizenships,f.citizenship,'','data-ffield="citizenship"'))}
        </div>
        <div class="legal-side">
          ${frow('Моб. телефон',`<input class="inp" data-ffield="phone" value="${esc(f.phone)}">`)}
          <div style="text-align:right;margin-top:6px"><button class="btn btn-sm" data-action="quick-input">${I.quick}Быстрый ввод</button></div>
        </div>
      </div>
      ${f.archived? archivePanel(f):''}
    </div></div>`;
}

/* ================= Документы иностранца (ходатайства + лицензии) ================= */
function foreignDocsListScreen(){
  const f=curForeigner(); if(!f)return foreignersListScreen();
  if(!f.applications)f.applications=[];
  let apps=f.applications;
  if(S.fdocsFilter==='active') apps=apps.filter(a=>(a.docs||[]).some(d=>['ВЫДАНО','ГОТОВО К ВЫДАЧЕ','ПРОДЛЕНО'].includes(d.licState)));
  const rows=apps.map(a=>{
    const i=f.applications.indexOf(a); const lic=(a.docs||[])[0]||{};
    return `<tr class="row${i===S.selectedAppIdx?' selected':''}" data-action="select-app" data-idx="${i}" data-dblclick="edit-petition">
      <td class="ic w-ic">${I.doc}</td><td>${esc(a.docNo)}</td><td>${esc(a.appealDate)}</td><td>${esc(a.result)}</td>
      <td class="ic w-ic">${lic.seriesBlank?I.doc:''}</td><td>${esc(lic.seriesBlank)}</td><td>${esc(lic.noBlank)}</td>
      <td>${esc(lic.issueDate)}</td><td>${esc(lic.validUntil)}</td><td>${esc(lic.licState)}</td>
      <td></td><td></td></tr>`;}).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-petition">${I.create}Создать ходатайство</button>
    <button class="btn" data-action="back-foreigner-card">${I.back}Назад</button>
    <div class="radio-grp">
      <label><input type="radio" name="fdocsfilter" ${S.fdocsFilter!=='active'?'checked':''} data-action="fdocs-filter" data-val="all">Все документы</label>
      <label><input type="radio" name="fdocsfilter" ${S.fdocsFilter==='active'?'checked':''} data-action="fdocs-filter" data-val="active">Действующие документы</label>
    </div>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid fdocs-grid"><thead><tr>
    <th class="ic"></th><th style="width:80px">Серия ходатайства</th><th style="width:90px">Дата ходатайства</th><th style="width:100px">Сост. ходатайства</th>
    <th class="ic"></th><th style="width:80px">Серия лицензии</th><th style="width:90px">Номер лицензии</th><th style="width:90px">Дата выдачи лицензии</th>
    <th style="width:90px">Лицензия действует до</th><th style="width:90px">Сост. лицензии</th><th style="width:80px">Серия разреш…</th><th>Номер разрешения</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}

/* ================= Перевод в Архив ================= */
function openArchiveDlg(owner,onOk){
  const isG=owner&&owner.trainings!==undefined; const dD=isG?'15.07.2014':'14.07.2014'; const dO=isG?'15/2014':'';
  $('#modalRoot').innerHTML=`<div class="overlay"><div class="dlg archive-dlg">
    <div class="dlg-head"><div class="dlg-title">Перевод в Архив...</div><div class="dlg-x" data-action="archive-cancel">✕</div></div>
    <div class="dlg-body">
      ${frow('Причина',sel('arreason',D.archiveReasons,'Переезд','','data-arfield="reason"'),true)}
      ${frow('Дата снятия с учета',dateField('ardereg',dD).replace('data-field="ardereg"','data-arfield="deregDate"'),true)}
      ${frow('Оформил',sel('arformed',D.formedByList,'Девочкин В. В.','','data-arfield="formedBy"'),true)}
      ${frow('Исходящий номер',`<input class="inp" data-arfield="outNo" value="${esc(dO)}">`)}
      ${frow('Дата перевода в архив',dateField('ardate',dD).replace('data-field="ardate"','data-arfield="archDate"'))}
    </div>
    <div class="dlg-foot"><button class="btn btn-primary" id="arOk">${I.archive}В архив</button><button class="btn" data-action="archive-cancel">Отмена</button></div>
  </div></div>`;
  $('#arOk').onclick=()=>{ const obj={}; readFields($('#modalRoot'),'data-arfield',obj);
    owner.archiveInfo=obj; $('#modalRoot').innerHTML=''; onOk(); };
}
function archivePanel(owner){
  const a=owner.archiveInfo||{};
  return `<div class="arch-panel"><div class="arch-title">${I.archive} Переведен в архив</div>
    <div class="arch-grid">
      ${frow('Дата снятия с учета',dateField('apdereg',a.deregDate||'').replace('data-field="apdereg"','data-ainfo="deregDate"'),true)}
      ${frow('Причина',sel('apreason',D.archiveReasons,a.reason||'','','data-ainfo="reason"'),true)}
      ${frow('Исходящий номер',`<input class="inp" data-ainfo="outNo" value="${esc(a.outNo)}">`)}
      ${frow('Оформил',sel('apformed',D.formedByList,a.formedBy||'','','data-ainfo="formedBy"'),true)}
      ${frow('Дата перевода в архив',dateField('apdate',a.archDate||'').replace('data-field="apdate"','data-ainfo="archDate"'))}
    </div></div>`;
}

/* ================= Частные охранники ================= */
function getGuard(id){ return S.guards.find(g=>g.id===id); }
function curGuard(){ return S.guardCreating? newGuardCache : getGuard(S.selectedGuardId); }
function newGuard(){
  return {id:nextId++, regNo:'', regDate:fmtDate(new Date()), lastName:'', firstName:'', middleName:'',
    birthDate:'', inn:'', snils:'', email:'', nationality:D.nationalities[0], founderCase:'', legalEmployee:'',
    gender:'Муж', vip:false, phone:'', licType:'', birthPlace:'', notes:'',
    documents:[{type:'Паспорт гражданина России',series:'',number:'',date:'',issuer:''}],
    trainings:[], exams:[], certificates:[], applications:[], archived:false, archiveInfo:null};
}
function guardsListScreen(){
  const gd=S.gdSnap, fMatch=(v,q)=>!q||String(v||'').toLowerCase().includes(q.toLowerCase());
  const gAll=S.guardResults.filter(g=>fMatch(g.lastName,gd.lastName)&&fMatch(g.firstName,gd.firstName)
    &&fMatch(g.birthDate,gd.birthDate));
  const rows=pageSlice(gAll,'guards').map(g=>{const d=(g.documents||[])[0]||{};
    return `<tr class="row${g.id===S.selectedGuardId?' selected':''}" data-action="select-guard" data-id="${g.id}" data-dblclick="open-guard">
    <td>${esc(g.lastName)}</td><td>${esc(g.firstName)}</td><td>${esc(g.middleName)}</td><td>${esc(g.birthDate)}</td>
    <td>${esc(d.series)}</td><td>${esc(d.number)}</td></tr>`;}).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-guard">${I.create}Создать</button>
    <button class="btn ${S.selectedGuardId?'':'disabled'}" data-action="edit-guard-btn">${I.edit}Редактировать</button>
    <button class="btn" data-action="open-gsearch">${I.search}Поиск</button>
    <div class="radio-grp">
      <label><input type="radio" name="garch" ${!S.guardArchiveMode?'checked':''} data-action="garch-mode" data-val="0">Актив</label>
      <label><input type="radio" name="garch" ${S.guardArchiveMode?'checked':''} data-action="garch-mode" data-val="1">Архив</label>
    </div>
    <button class="btn btn-icon" data-action="open-gsearch" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid guard-grid"><thead>
    <tr class="cfilter-row"><td><input class="inp" data-gdfilter="lastName" value="${esc(gd.lastName||'')}"></td>
      <td><input class="inp" data-gdfilter="firstName" value="${esc(gd.firstName||'')}"></td>
      <td></td><td><input class="inp" data-gdfilter="birthDate" value="${esc(gd.birthDate||'')}"></td>
      <td></td><td></td></tr>
    <tr>
    <th style="width:20%">Фамилия</th><th style="width:16%">Имя</th><th style="width:18%">Отчество</th>
    <th style="width:120px">Дата рождения</th><th style="width:90px">Серия</th><th>Номер</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}
  ${gAll.length?listPager(gAll.length,'guards'):''}</div>`;
}
function openGuardSearch(){
  const opText=['Равно','Содержит'];
  $('#modalRoot').innerHTML=`<div class="overlay" data-action="gsearch-overlay"><div class="dlg search-dlg gsearch-dlg">
    <div class="dlg-head"><div class="dlg-title">Поиск частн. охранников</div><div class="dlg-x" data-action="close-gsearch">✕</div></div>
    <div class="dlg-body">
      <div class="search-collapse"><div class="collapse-btn" data-action="toggle-gsearch-body">${I.chevD}</div></div>
      <div id="gsearchBody">
        <div class="match-row"><div class="lbl">Совпадение</div>
          <label class="chk"><input type="radio" name="gmatch" value="all" checked>Все</label>
          <label class="chk"><input type="radio" name="gmatch" value="any">Любой</label></div>
        <div class="srow"><div class="lbl">Рег. №</div>${sel('gs_regno_op',opText,'Равно')}
          <div class="spin" style="flex:1"><input class="inp" data-field="gs_regno"><div class="spin-btns"><button data-action="spin-up">▲</button><button data-action="spin-down">▼</button></div></div></div>
        <div class="srow"><div class="lbl">Фамилия</div>${sel('gs_last_op',opText,'Содержит')}<input class="inp" data-field="gs_last"></div>
        <div class="srow"><div class="lbl">Имя</div>${sel('gs_first_op',opText,'Равно')}<input class="inp" data-field="gs_first"></div>
        <div class="srow"><div class="lbl">Отчество</div>${sel('gs_middle_op',opText,'Содержит')}<input class="inp" data-field="gs_middle"></div>
        <div class="srow"><div class="lbl">Дата рождения</div>${sel('gs_bdate_op',['Между','Равно'],'Между')}
          ${dateField('gs_bdate1','')}<span class="date-sep">-</span>${dateField('gs_bdate2','')}</div>
        <div class="srow"><div class="lbl">ИНН</div>${sel('gs_inn_op',opText,'Содержит')}<input class="inp" data-field="gs_inn"></div>
      </div>
    </div>
    <div class="dlg-foot">
      <button class="btn" data-action="gsearch-simple">Простой</button>
      <button class="btn" data-action="do-gsearch">Поиск</button>
      <button class="btn" data-action="gsearch-reset">Сброс</button>
      <button class="btn" data-action="gsearch-addfields">Добавить поля ▾</button>
    </div>
  </div></div>`;
}
function doGuardSearch(){
  const root=$('#modalRoot');
  const match=($('input[name="gmatch"]:checked',root)||{}).value||'all';
  const crit=[
    {val:$('[data-field="gs_last"]',root).value.trim(), op:getSelVal('gs_last_op',root), get:g=>g.lastName},
    {val:$('[data-field="gs_first"]',root).value.trim(), op:getSelVal('gs_first_op',root), get:g=>g.firstName},
    {val:$('[data-field="gs_middle"]',root).value.trim(), op:getSelVal('gs_middle_op',root), get:g=>g.middleName},
    {val:$('[data-field="gs_inn"]',root).value.trim(), op:getSelVal('gs_inn_op',root), get:g=>g.inn},
    {val:$('[data-field="gs_regno"]',root).value.trim(), op:getSelVal('gs_regno_op',root), get:g=>g.regNo}
  ].filter(c=>c.val);
  let res=S.guards.filter(g=>g.archived===S.guardArchiveMode);
  if(crit.length){
    res=res.filter(g=>{
      const checks=crit.map(c=>{
        const lv=(c.get(g)||'').toLowerCase(), v=c.val.toLowerCase();
        return c.op==='Равно'? lv===v : lv.includes(v);
      });
      return match==='all'? checks.every(Boolean):checks.some(Boolean);
    });
  }
  S.guardResults=res=res.slice().sort((a,b)=>(a.id>=10000)-(b.id>=10000)); res=res.filter(x=>x.id<10000).concat(res.filter(x=>x.id>=10000)); res; S.selectedGuardId=null;
  closeSearch(); render();
  toast(res.length? `Найдено записей: ${res.length}`:'Данные не найдены', res.length?'check':'warn');
}
function guardCardScreen(){
  const g=curGuard(); if(!g)return guardsListScreen();
  const actions=[['gdocs','Документы',null],
    g.archived? ['gfromarchive','Из архива',I.restore] : ['gtoarchive','В архив',I.archive],
    ['gtraining','Обучение',null],['gexam','Экзамены',null],['gcert','Свидетельства',null]];
  const actHtml=actions.map(a=>`<div class="pbtn${a[0]===S.lastGuardPa?' active':''}" data-action="gpaction" data-pa="${a[0]}">${a[2]||''}${a[1]}</div>`).join('');
  const tabs=[['docs','Документы'],['birthplace','Адрес рождения'],['notes','Примечания'],['photo','Фото'],['actlic','Лицензии на виды деятельности']];
  return `<div class="person guard${g.archived?' archived':''}">
    <div class="person-left guard-left"><div class="person-actions">${actHtml}</div>
      <div class="person-reg">Рег. № ${esc(g.regNo)}<br>${esc(g.regDate)}</div></div>
    <div class="person-right">
      <div class="info-head"><div class="info-title">Информация</div>
        <div class="form-tools">
          <button class="btn btn-sm" data-action="save-guard">${I.save}Сохранить</button>
          <button class="btn btn-sm" data-action="back-guards">${I.cancel}Отмена</button>
          <button class="btn btn-sm" data-action="delete-guard-cur">${I.del}Удалить</button>
          <button class="btn btn-sm" data-action="delete-guard-cur-db">${I.del}Удалить из БД</button>
          <button class="btn btn-sm" data-action="back-guards">${I.back}Назад</button></div></div>
      <div class="legal-info">
        <div class="legal-col">
          ${frow('Фамилия',`<input class="inp" data-gfield="lastName" value="${esc(g.lastName)}">`,true)}
          ${frow('Имя',`<input class="inp" data-gfield="firstName" value="${esc(g.firstName)}">`,true)}
          ${frow('Отчество',`<input class="inp" data-gfield="middleName" value="${esc(g.middleName)}">`)}
          ${frow('Дата рождения',dateField('gbdate',g.birthDate).replace('data-field="gbdate"','data-gfield="birthDate"'),true)}
          ${frow('ИНН',`<input class="inp" data-gfield="inn" value="${esc(g.inn)}">`)}
          ${frow('СНИЛС',`<input class="inp" data-gfield="snils" value="${esc(g.snils)}">`)}
          ${frow('Электронный адрес',`<input class="inp" data-gfield="email" value="${esc(g.email)}">`)}
          ${frow('Национальность (выходец из)',sel('gnat',D.nationalities,g.nationality,'','data-gfield="nationality"'))}
          ${frow('№ учредительного дела',`<input class="inp" data-gfield="founderCase" value="${esc(g.founderCase)}">`)}
          ${frow('Сотрудник ЮЛ',`<input class="inp" data-gfield="legalEmployee" value="${esc(g.legalEmployee)}">`)}
        </div>
        <div class="legal-side">
          ${frow('Пол',sel('ggender',['Муж','Жен'],g.gender,'','data-gfield="gender"'),true)}
          <label class="chk" style="justify-content:flex-end"><input type="checkbox" data-gfield="vip" ${g.vip?'checked':''}>VIP</label>
          ${frow('Моб. телефон',`<input class="inp" data-gfield="phone" value="${esc(g.phone)}">`)}
          <div style="text-align:right;margin-top:6px"><button class="btn btn-sm" data-action="quick-input">${I.quick}Быстрый ввод</button></div>
          ${frow('Тип лицензиата',sel('glic',D.guardLicTypes,g.licType,'','data-gfield="licType"'))}
        </div>
      </div>
      <div class="itabs">${tabs.map(t=>`<div class="itab${t[0]===S.guardTab?' active':''}" data-action="gtabs" data-gt="${t[0]}">${t[1]}</div>`).join('')}</div>
      <div class="itab-body guard-tabbody">${guardTabBody(g)}</div>
      ${g.archived? archivePanel(g):''}
    </div></div>`;
}
function guardTabBody(g){
  if(S.guardTab==='docs'){
    const d=(g.documents||[])[0]||{};
    return `<div class="guard-docs-tab">
      ${frow('Документ',sel('gdoctype',D.guardDocTypes,d.type,'','data-gdocfield="type"'),true)}
      ${frow('Серия',`<input class="inp" data-gdocfield="series" value="${esc(d.series)}">`,true)}
      ${frow('Номер',`<input class="inp" data-gdocfield="number" value="${esc(d.number)}">`,true)}
      ${frow('Дата',dateField('gdocdate',d.date).replace('data-field="gdocdate"','data-gdocfield="date"'),true)}
      ${frow('Организация,выдавшая документ',`<input class="inp" data-gdocfield="issuer" value="${esc(d.issuer)}">`,true)}
    </div>`;
  }
  const names={birthplace:'Адрес рождения',notes:'Примечания',photo:'Фото',actlic:'Лицензии на виды деятельности'};
  if(S.guardTab==='birthplace') return `
    ${frow('Страна',`<input class="inp" data-gfield="birthCountry" value="${esc(g.birthCountry||'Россия')}">`)}
    ${frow('Место рождения',`<input class="inp" data-gfield="birthPlace" value="${esc(g.birthPlace||'')}">`)}
    ${frow('Регион',`<input class="inp" data-gfield="birthRegion" value="${esc(g.birthRegion||'')}">`)}`;
  if(S.guardTab==='notes') return `<div class="frow" style="align-items:flex-start"><div class="lbl">Примечания</div>
    <textarea class="inp" data-gfield="notes" style="flex:1">${esc(g.notes||'')}</textarea></div>`;
  if(S.guardTab==='photo') return `<div style="display:flex;gap:16px;align-items:flex-start">
    ${photoUrl(g.photo)?`<img src="${photoUrl(g.photo)}" style="width:150px;height:150px;object-fit:cover;border:1px solid #b9c6d3">`
      :`<div class="person-photo photo-empty" style="width:150px;height:150px">${I.personSil}<span class="photo-hint">Фото</span></div>`}
    <div><button class="btn" data-action="upload-guard-photo">${I.photo}Загрузить фото</button>
      <p style="margin-top:8px;color:#5a6b7d">Файл изображения подставляется в карточку охранника.</p></div></div>`;
  if(S.guardTab==='actlic'){ if(!g.activityLicenses)g.activityLicenses=[];
    return `<div class="toolbar"><button class="btn" data-action="add-guard-actlic">${I.create}Добавить лицензию</button>
      <button class="btn" data-action="del-guard-actlic">${I.del}Удалить</button></div>
      <table class="grid" id="guardActlicTable"><thead><tr><th style="width:160px">Номер</th><th>Вид деятельности</th>
        <th style="width:120px">Дата выдачи</th><th style="width:140px">Статус</th></tr></thead><tbody>
        ${g.activityLicenses.length?g.activityLicenses.map((a,i)=>`<tr class="row"><td><input class="inp" data-gactlic="no" data-idx="${i}" value="${esc(a.no)}"></td>
          <td>${sel('gactlicType'+i,D.licTypes,a.type,'op-sel',`data-gactlic="type" data-idx="${i}"`)}</td>
          <td><input class="inp" data-gactlic="date" data-idx="${i}" value="${esc(a.date)}" placeholder="дд.мм.гггг"></td>
          <td>${sel('gactlicStatus'+i,D.licenseStatuses,a.status||'Действует','op-sel',`data-gactlic="status" data-idx="${i}"`)}</td></tr>`).join('')
          :'<tr><td colspan="4">Лицензии не заведены — нажмите «Добавить лицензию».</td></tr>'}
      </tbody></table>`;
  }
  return `<div class="grid-empty">Раздел «${esc(names[S.guardTab]||'')}» недоступен.</div>`;
}
function guardTrainingsScreen(){
  const g=curGuard(); if(!g)return guardsListScreen();
  if(!g.trainings)g.trainings=[];
  const rows=g.trainings.map((t,i)=>`<tr class="row${i===S.selectedTrainingIdx?' selected':''}" data-action="select-training" data-idx="${i}" data-dblclick="edit-training">
    <td class="ck"><input type="checkbox"></td><td class="ic w-ic">${I.edit}</td>
    <td>${esc(t.nou)}</td><td>${esc(t.start)}</td><td>${esc(t.end)}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-training">${I.create}Создать</button>
    <button class="btn" data-action="delete-training">${I.del}Удалить</button>
    <button class="btn" data-action="back-guard-card">${I.back}Назад</button>
    <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid"><thead><tr>
    <th class="ck"></th><th class="ic"></th><th>Наименование НОУ</th><th style="width:120px">Начало</th><th style="width:120px">Окончание</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function nouPanelHtml(){
  const list=D.nouList.filter(n=>!S.nouFilter||n.toLowerCase().includes(S.nouFilter.toLowerCase()));
  return `<div class="nou-panel"><div class="nou-title">Наименование НОУ</div>
    <div class="nou-filterrow"><div class="lbl">Наименование</div><input class="inp" data-noufilter value="${esc(S.nouFilter)}"></div>
    <button class="btn btn-sm" data-action="nou-choose">Выбрать</button>
    <div class="nou-list">${list.map(n=>`<div class="nou-item" data-action="nou-pick" data-val="${esc(n)}">${esc(n)}</div>`).join('')||'<div class="nou-item">Нет значений</div>'}</div>
  </div>`;
}
function guardTrainingEditScreen(){
  const g=curGuard(); if(!g)return guardsListScreen();
  const t=(g.trainings||[])[S.selectedTrainingIdx]; if(!t)return guardTrainingsScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование</div>
      <div class="form-tools">
        <button class="btn btn-primary" data-action="save-training">${I.save}Сохранить</button>
        <button class="btn" data-action="back-trainings">${I.cancel}Отмена</button></div></div>
    <div class="form-body training-body">
      <div class="training-left">
        ${frow('Наименование НОУ',`<div class="nou-input"><input class="inp" data-tfield="nou" value="${esc(t.nou)}"><button class="btn btn-icon" data-action="nou-lookup" title="Выбор НОУ">${I.search}</button></div>`,true)}
        ${frow('Категория обучения',sel('tcat',D.trainingCategories,t.category,'','data-tfield="category"'))}
        <div class="training-dates">
          ${frow('Начало',dateField('tstart',t.start).replace('data-field="tstart"','data-tfield="start"'))}
          ${frow('Окончание',dateField('tend',t.end).replace('data-field="tend"','data-tfield="end"'))}
        </div>
      </div>
      <div id="nouPanelWrap">${S.nouPanelOpen? nouPanelHtml():''}</div>
    </div></div>`;
}
function guardExamsScreen(){
  const g=curGuard(); if(!g)return guardsListScreen();
  if(!g.exams)g.exams=[];
  const rows=g.exams.map((e,i)=>`<tr class="row${i===S.selectedExamIdx?' selected':''}" data-action="select-exam" data-idx="${i}" data-dblclick="edit-exam">
    <td class="ck"><input type="checkbox"></td><td class="ic w-ic">${I.edit}</td>
    <td>${esc(e.nou)}</td><td>${esc(e.date)}</td><td>${esc(e.result)}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-exam">${I.create}Создать</button>
    <button class="btn" data-action="delete-exam">${I.del}Удалить</button>
    <button class="btn" data-action="back-guard-card">${I.back}Назад</button>
    <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid"><thead><tr>
    <th class="ck"></th><th class="ic"></th><th>Наименование НОУ</th><th style="width:120px">Дата</th><th style="width:160px">Результат экзамена</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function guardExamEditScreen(){
  const g=curGuard(); if(!g)return guardsListScreen();
  const e=(g.exams||[])[S.selectedExamIdx]; if(!e)return guardExamsScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование</div>
      <div class="form-tools">
        <button class="btn btn-primary" data-action="save-exam">${I.save}Сохранить</button>
        <button class="btn" data-action="back-exams">${I.cancel}Отмена</button></div></div>
    <div class="form-body exam-body">
      ${frow('Наименование НОУ',`<input class="inp" data-efield="nou" value="${esc(e.nou)}">`,true)}
      <div class="training-dates">
        ${frow('Дата',dateField('edate',e.date).replace('data-field="edate"','data-efield="date"'))}
        ${frow('Категория',sel('ecat',D.examCategories,e.category,'','data-efield="category"'))}
      </div>
      ${frow('Результат экзамена',sel('eres',D.examResults,e.result,'','data-efield="result"'))}
    </div></div>`;
}
function guardCertsScreen(){
  const g=curGuard(); if(!g)return guardsListScreen();
  if(!g.certificates)g.certificates=[];
  const rows=g.certificates.map((c,i)=>`<tr class="row${i===S.selectedCertIdx?' selected':''}" data-action="select-cert" data-idx="${i}" data-dblclick="edit-cert">
    <td class="ck"><input type="checkbox"></td><td class="ic w-ic">${I.edit}</td>
    <td>${esc(c.series)}</td><td>${esc(c.number)}</td><td>${esc(c.date)}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-cert">${I.create}Создать</button>
    <button class="btn" data-action="delete-cert">${I.del}Удалить</button>
    <button class="btn" data-action="back-guard-card">${I.back}Назад</button>
    <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid"><thead><tr>
    <th class="ck"></th><th class="ic"></th><th style="width:30%">Серия</th><th style="width:30%">Номер</th><th>Дата</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function guardCertEditScreen(){
  const g=curGuard(); if(!g)return guardsListScreen();
  const c=(g.certificates||[])[S.selectedCertIdx]; if(!c)return guardCertsScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование</div>
      <div class="form-tools">
        <button class="btn btn-primary" data-action="save-cert">${I.save}Сохранить</button>
        <button class="btn" data-action="back-certs">${I.cancel}Отмена</button></div></div>
    <div class="form-body training-body">
      <div class="training-left">
        ${frow('Наименование НОУ',`<div class="nou-input"><input class="inp" data-cfield="nou" value="${esc(c.nou)}"><button class="btn btn-icon" data-action="nou-lookup" title="Выбор НОУ">${I.search}</button></div>`,true)}
        <div class="training-dates">
          ${frow('Серия',`<input class="inp" data-cfield="series" value="${esc(c.series)}">`)}
          ${frow('Номер',`<input class="inp" data-cfield="number" value="${esc(c.number)}">`,true)}
          ${frow('Дата',dateField('cdate',c.date).replace('data-field="cdate"','data-cfield="date"'),true)}
        </div>
        ${frow('Примечание',`<textarea class="inp" data-cfield="note" style="min-height:56px">${esc(c.note)}</textarea>`)}
      </div>
      <div id="nouPanelWrap">${S.nouPanelOpen? nouPanelHtml():''}</div>
    </div></div>`;
}
function guardDocsListScreen(){
  const g=curGuard(); if(!g)return guardsListScreen();
  if(!g.applications)g.applications=[];
  const rows=g.applications.map((a,i)=>{const ud=(a.docs||[])[0]||{};
    return `<tr class="row${i===S.selectedAppIdx?' selected':''}" data-action="select-app" data-idx="${i}" data-dblclick="edit-guard-app">
    <td>${esc(a.docNo)}</td><td>${esc(a.appealDate)}</td><td>${esc(a.result)}</td><td>${esc(ud.licState)}</td>
    <td>${esc(ud.seriesBlank)}</td><td>${esc(ud.noBlank)}</td><td>${esc(ud.issueDate)}</td><td>${esc(ud.validUntil)}</td><td>${esc(ud.licState)}</td></tr>`;}).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn btn-primary" data-action="create-guard-app">${I.create}Создать заявление</button>
    <button class="btn" data-action="create-guard-ud">${I.create}Создать удостоверение</button>
    <button class="btn" data-action="back-guard-card">${I.back}Назад</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid gdocs-grid"><thead><tr>
    <th style="width:90px">Номер заявления</th><th style="width:90px">Дата заявления</th><th style="width:90px">Сост. заявки</th>
    <th style="width:80px">Сост. лицензии</th><th style="width:80px">Серия удосто…</th><th style="width:100px">Номер удостоверения</th>
    <th style="width:90px">Удостовер… выдано</th><th style="width:100px">Удостовер… действует до</th><th>Сост. удостовере…</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Документов не найдено.</div>'}</div>`;
}
function guardUdEditScreen(){
  const app=getApp(); const ud=app&&(app.docs||[])[S.selectedLicIdx]; if(!ud)return guardDocsListScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование удостоверения</div>
      <div class="form-tools">
        <button class="btn btn-primary" data-action="save-ud">${I.save}Сохранить</button>
        <button class="btn" data-action="back-ud">${I.cancel}Отмена</button>
        <button class="btn" data-action="delete-ud">${I.del}Удалить</button>
        <button class="btn" data-action="back-ud">${I.back}Назад</button></div></div>
    <div class="form-body ud-body">
      <div class="ud-row4">
        <div class="ud-cell"><div class="ud-lbl"><span class="req">*</span>Серия бланка</div><input class="inp" data-udfield="seriesBlank" value="${esc(ud.seriesBlank)}"></div>
        <div class="ud-cell"><div class="ud-lbl"><span class="req">*</span>№ бланка</div><input class="inp" data-udfield="noBlank" value="${esc(ud.noBlank)}"></div>
        <div class="ud-cell"><div class="ud-lbl"><span class="req">*</span>Дата выдачи</div>${dateField('udissue',ud.issueDate).replace('data-field="udissue"','data-udfield="issueDate"')}</div>
        <div class="ud-cell"><div class="ud-lbl"><span class="req">*</span>Действует до</div>${dateField('udvalid',ud.validUntil).replace('data-field="udvalid"','data-udfield="validUntil"')}</div>
      </div>
      <div class="ud-full"><div class="ud-lbl"><span class="req">*</span>Тип документа</div>${sel('udtype',D.essences,ud.licType,'','data-udfield="licType"')}</div>
      <div class="ud-full"><div class="ud-lbl"><span class="req">*</span>Вид действия</div><input class="inp ud-readonly" data-udfield="action" value="${esc(ud.action)}" readonly></div>
      <div class="ud-state-row">
        ${frow('Состояние',sel('udstate',D.licStates,ud.licState,'','data-udfield="licState"'),true)}
        ${frow('Дата перехода',dateField('udtrans',ud.transDate).replace('data-field="udtrans"','data-udfield="transDate"'),true)}
      </div>
      <div class="ud-weapons"><button class="btn disabled" disabled>${I.gun}Виды и типы оружия</button></div>
    </div></div>`;
}
function guardFoivScreen(){
  const app=getApp(); const g=curGuard()||{};
  const doc=(g.documents&&g.documents[0])||{};
  const foiv=(app&&app.foiv)||[];
  const reqRows=foiv.map(f=>`<tr class="row"><td>${esc(f.provider)}</td><td>${esc(f.region||'')}</td><td>${esc(f.date||'')}</td>
    <td>${esc(f.executor||'')}</td><td class="${f.status==='Получен ответ'?'resp-ok':''}">${esc(f.status||'')}</td><td>${esc(f.action||'')}</td></tr>`).join('');
  let respRows='';
  foiv.forEach((f,fi)=>{ if(f.response&&f.response.length){
    const open=S.respOpen!==fi;
    respRows+=`<tr class="resp-head" data-action="toggle-resp" data-fi="${fi}"><td>${open?'▽':'▹'} ${esc(f.date)}</td><td></td><td></td></tr>`;
    if(open)respRows+=f.response.map(r=>`<tr class="resp-child"><td></td><td>${esc(r.param)}</td><td>${esc(r.value)}</td></tr>`).join('');
  }});
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">${I.extdb} Обращения к внешним БД</div>
      <div class="form-tools">
        <button class="btn btn-primary" data-action="open-guard-ic">${I.question}Сформировать запрос</button>
        <button class="btn" data-action="back-app-edit">${I.back}Назад</button></div></div>
    <div class="form-body foiv-body">
      <div class="panel-title">Информация по заявке</div>
      <div class="kv-cols">
        <div class="kv-col">${kv('Номер заявки',app?app.docNo:'')}${kv('Тип лицензии',app?app.blankType:'')}${kv('Фамилия',g.lastName)}${kv('Имя',g.firstName)}${kv('Отчество',g.middleName)}${kv('ИНН',g.inn)}${kv('Дата рождения',g.birthDate)}</div>
        <div class="kv-col">${kv('Паспорт серия',doc.series)}${kv('Паспорт номер',doc.number)}${kv('Дата выдачи',doc.date)}${kv('Выдавшая организация',doc.issuer)}</div>
      </div>
      <div class="panel-title">Запросы в организации</div>
      <div class="toolbar">${viewSel()}<button class="btn btn-icon" data-action="open-guard-ic" title="Сформировать запрос">${I.search}</button><button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <table class="grid"><thead><tr><th>Поставщик информации</th><th style="width:120px">Регион</th><th style="width:160px">Дата запроса</th><th style="width:140px">Исполнитель</th><th style="width:140px">Статус</th><th style="width:120px">Действие</th></tr></thead><tbody>${reqRows}</tbody></table>
      ${reqRows?'':'<div class="grid-empty">Нет запросов.</div>'}
      <div class="panel-title">Ответы от организаций</div>
      <div class="toolbar">${viewSel()}<button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <table class="grid resp-grid"><thead><tr><th style="width:220px">Дата и время получения ответа</th><th style="width:240px">Параметр</th><th>Значение</th></tr></thead><tbody>${respRows}</tbody></table>
      ${respRows?'':'<div class="grid-empty">Нет ответов.</div>'}
    </div></div>`;
}
function openGuardIcDlg(){
  const fRows=D.foivServices.map((c,i)=>`<tr><td class="ck"><input type="checkbox" data-gic="f${i}" ${c.checked?'checked':''}></td><td>${esc(c.desc)}</td><td>${esc(c.sid)}</td></tr>`).join('');
  const iRows=D.internalSystems.map((c,i)=>`<tr><td class="ck"><input type="checkbox" data-gic="i${i}" ${c.checked?'checked':''}></td><td>${esc(c.desc)}</td></tr>`).join('');
  $('#modalRoot').innerHTML=`<div class="overlay"><div class="dlg gic-dlg">
    <div class="dlg-head"><div class="dlg-title">Выбор информационных центров</div><div class="dlg-x" data-action="close-guard-ic">✕</div></div>
    <div class="dlg-body">
      <div class="ic-toolbar">
        <button class="btn btn-icon">${I.search}</button>
        <button class="btn" data-action="gic-all">Выбрать все</button>
        <button class="btn" data-action="gic-none">Отменить выбор</button>
        <button class="btn btn-primary" data-action="gic-send">Отправить запрос</button>
        <button class="btn" data-action="close-guard-ic">Отмена</button>
      </div>
      <div class="ic-tree">▾ ФОИВ</div>
      <table class="grid ic-grid"><thead><tr><th style="width:64px">Выбрать</th><th>Описание</th><th style="width:120px">SID</th></tr></thead><tbody>${fRows}</tbody></table>
      <div class="ic-tree">▾ Внутриведомственные системы</div>
      <table class="grid ic-grid"><thead><tr><th style="width:64px">Выбрать</th><th>Описание</th></tr></thead><tbody>${iRows}</tbody></table>
    </div>
  </div></div>`;
}

/* ================= Оружие физлица ================= */
function weaponsListScreen(){
  const p=curPerson(); if(!p)return listScreen();
  if(!p.weapons)p.weapons=[];
  const rows=p.weapons.map((w,i)=>`<tr class="row${i===S.selectedWeaponIdx?' selected':''}" data-action="select-weapon" data-idx="${i}" data-dblclick="edit-weapon">
    <td class="ic w-ic">${I.weapon}</td>
    <td class="ic w-ic"><span class="wstate-btn" data-action="weapon-state" data-idx="${i}" title="Изменить статус">${I.weaponStatus}</span></td>
    <td>${esc(w.kind)}</td><td>${esc(w.model)}</td><td>${esc(w.series)}</td><td>${esc(w.number)}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="back-person">${I.back}Назад</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid weapons-grid"><thead><tr>
    <th class="ic"></th><th class="ic"></th><th style="width:26%">Вид</th><th style="width:26%">Модель</th>
    <th style="width:140px">Серия оружия</th><th style="width:120px">№ оружия</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function weaponStateScreen(){
  const p=curPerson(); if(!p)return listScreen();
  const w=(p.weapons||[])[S.selectedWeaponIdx]; if(!w)return weaponsListScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Изменение состояния единицы оружия</div></div>
    <div class="form-body ws-body">
      <div class="ws-current"><div class="lbl">Текущее состояние</div><div class="ws-curval">${esc(w.state)}</div></div>
      ${frow('Новое состояние',sel('wstate',D.weaponStates,w.state,'','data-wfield="state"'),true)}
      ${frow('Дата перехода в состояние',dateField('wdate',w.stateDate||fmtDate(new Date())).replace('data-field="wdate"','data-wfield="stateDate"'),true)}
      ${frow('Предполагаемый владелец',`<input class="inp" data-wfield="supposedOwner" value="${esc(w.supposedOwner)}">`)}
      <div class="ws-foot">
        <button class="btn btn-primary" data-action="save-weapon-state">${I.save}Сохранить</button>
        <button class="btn" data-action="back-weapons">${I.cancel}Отмена</button>
      </div>
    </div></div>`;
}

/* ================= Заявления ================= */
function curApps(){
  if(S.appsContext==='legal'){ const l=curLegal(); if(l){ if(!l.applications)l.applications=[]; return l.applications; } }
  if(S.appsContext==='foreign'){ const f=curForeigner(); if(f){ if(!f.applications)f.applications=[]; return f.applications; } }
  if(S.appsContext==='guard'){ const g=curGuard(); if(g){ if(!g.applications)g.applications=[]; return g.applications; } }
  return S.applications;
}
function getApp(){ return curApps()[S.selectedAppIdx]; }
function kv(label,value){ return `<div class="kv"><div class="kv-l">${esc(label)}:</div><div class="kv-v">${esc(value)||'&nbsp;'}</div></div>`; }
function appsListScreen(){
  const apps=curApps();
  const rows=apps.map((a,i)=>`<tr class="row${i===S.selectedAppIdx?' selected':''}" data-action="select-app" data-idx="${i}" data-dblclick="edit-app">
    <td>${esc(a.blankType)}</td><td>${esc(a.docNo)}</td><td>${esc(a.appealDate)}</td><td>${esc(a.essence)}</td><td>${esc(a.result)}</td></tr>`).join('');
  return `<div class="form-head"><div class="form-title">Заявления</div></div>
  <div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-app">${I.create}Создать</button>
    <button class="btn" data-action="edit-app-btn">${I.edit}Редактировать</button>
    <button class="btn" data-action="delete-app">${I.del}Удалить</button>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid"><thead><tr>
    <th style="width:110px">Вид бланка</th><th style="width:130px">№ документа</th><th style="width:110px">Дата обращения</th><th>Суть документа</th><th style="width:130px">Результат</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function appEditScreen(){
  const app=getApp(); if(!app)return appsListScreen();
  const isForeign=S.appsContext==='foreign';
  const noAward=isForeign||S.appsContext==='guard';
  const tabs=noAward? [['services','Услуги'],['docs','Документы'],['cards','Карточки'],['refusals','Отказы']]
    : [['services','Услуги'],['docs','Документы'],['award','Наградное'],['cards','Карточки'],['refusals','Отказы']];
  const pd=app.prevDoc||{};
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование ${isForeign?'ходатайства':'заявления'}</div>
      <div class="form-tools">
        <button class="btn" data-action="save-app">${I.save}Сохранить</button>
        <button class="btn" data-action="back-apps">${I.cancel}Отмена</button>
        <button class="btn" data-action="delete-app-cur">${I.del}Удалить</button>
        <button class="btn" data-action="print-app">${I.print}Печать заявления</button>
        <button class="btn" data-action="back-apps">${I.back}Назад</button></div></div>
    <div class="form-body app-body">
      <div class="app-narrow">${frow('Вид бланка',sel('blankType',D.blankTypes,app.blankType,'','data-appfield="blankType"'))}</div>
      <div class="app-row2">
        <div class="app-left">
          ${frow('№ документа',`<input class="inp" data-appfield="docNo" value="${esc(app.docNo)}">`,true)}
          ${frow('Дата обращения',dateField('appealDate',app.appealDate).replace('data-field="appealDate"','data-appfield="appealDate"'),true)}
        </div>
        <div class="app-rightbtns">
          ${S.appsContext==='legal'?`<div class="app-reqno"><span class="lbl">Номер заявки:</span> <span class="reqno-val">не присвоен</span></div>`:''}
          <button class="btn" data-action="open-foiv">${I.search}Запросы в ФОИВ и ИС</button>
          <button class="btn" data-action="open-payments">${I.money}Начислени…</button>
        </div>
      </div>
      ${frow('Суть документа',sel('essence',D.essences,app.essence,'','data-appfield="essence"'),true)}
      ${frow('Вид действия',sel('actionType',D.actionTypes,app.actionType,'','data-appfield="actionType"'),true)}
      <div class="frow" style="align-items:flex-start"><div class="lbl">Причина переоформления документа</div>
        <textarea class="inp" data-appfield="reissueReason" style="flex:1;min-height:66px">${esc(app.reissueReason)}</textarea></div>
      <div class="app-row3">
        ${frow('Результат рассмотрения',sel('result',D.appResults,app.result,(S.appsContext==='legal'||S.appsContext==='foreign')?'disabled':'','data-appfield="result"'))}
        ${frow('Дата перехода в состояние',dateField('stateDate',app.stateDate).replace('data-field="stateDate"','data-appfield="stateDate"'),true)}
      </div>
      ${frow('Подр. ОВД',sel('ovdd',D.ovddList,app.ovdd,'','data-appfield="ovdd"'),true)}
      <div class="app-row4">
        <label class="chk"><input type="checkbox" data-appfield="ticketIssued" ${app.ticketIssued?'checked':''}>Выдан талон-уведомление</label>
        <div class="app-accepted">${frow('Принял документы',sel('acceptedBy',D.acceptedByList,app.acceptedBy,'','data-appfield="acceptedBy"'))}</div>
        <button class="btn" data-action="app-presented-docs">Представленные документы</button>
      </div>
      <div class="prevdoc-block">
        <div class="prevdoc-title">Предыдущий документ</div>
        <button class="btn btn-sm" data-action="prevdoc-search">${I.search}Поиск</button>
        <div class="prevdoc-line">${pd.type? `${esc(pd.type)} &nbsp;&nbsp; Номер <b>${esc(pd.number)}</b> &nbsp;&nbsp; Серия <b>${esc(pd.series)}</b> &nbsp;&nbsp; Дата выдачи <b>${esc(pd.issueDate)}</b>`
          :'<span class="prevdoc-empty">Номер &nbsp;&nbsp;&nbsp; Серия &nbsp;&nbsp;&nbsp; Дата выдачи</span>'}</div>
      </div>
      <div class="itabs">${tabs.map(t=>`<div class="itab${t[0]===S.appTab?' active':''}" data-action="apptab" data-at="${t[0]}">${t[1]}</div>`).join('')}</div>
      <div class="app-tabbody">${appTabBody(app)}</div>
    </div>
  </div>`;
}
function appTabBody(app){
  if(S.appTab==='docs'){
    const rows=(app.docs||[]).map((d,i)=>`<tr class="row${i===S.selectedLicIdx?' selected':''}" data-action="select-lic" data-idx="${i}" data-dblclick="edit-lic">
      <td>${esc(d.docType)}</td><td>${esc(d.desc)}</td><td>${esc(d.series)}</td><td>${esc(d.number)}</td><td>${esc(d.date)}</td><td>${esc(d.state)}</td></tr>`).join('');
    return `<div class="toolbar app-docs-toolbar">${viewSel()}
      <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
      <button class="btn" data-action="detach">${I.detach}Отсоединить</button>
      <button class="btn btn-primary" data-action="create-lic">${I.create}Создать лицензию</button>
      <button class="btn" data-action="create-perm">${I.create}Создать разрешение</button></div>
    <table class="grid"><thead><tr><th style="width:110px">Тип документа</th><th>Описание</th><th style="width:70px">Серия</th><th style="width:90px">Номер</th><th style="width:100px">Дата</th><th style="width:110px">Состояние</th></tr></thead>
    <tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Нет документов</div>'}`;
  }
  if(S.appTab==='services'){
    const svc=app.services||(app.services=[{name:'Прием заявления и документов',date:app.appealDate||todayStr(),emp:app.acceptedBy||S.user,state:'Выполнена'},
      {name:'Проверка по базам данных',date:app.appealDate||todayStr(),emp:S.user,state:'Выполнена'}]);
    return `<div class="toolbar"><button class="btn" data-action="add-app-service">${I.create}Добавить услугу</button>
      <button class="btn" data-action="del-app-service">${I.del}Удалить</button></div>
      <table class="grid" id="appSvcTable"><thead><tr><th>Услуга / процедура</th><th style="width:120px">Дата</th>
        <th style="width:180px">Исполнитель</th><th style="width:130px">Состояние</th></tr></thead><tbody>
        ${svc.map((r,i)=>`<tr class="row"><td>${esc(r.name)}</td><td>${esc(r.date)}</td><td>${esc(r.emp)}</td><td>${esc(r.state)}</td></tr>`).join('')}
      </tbody></table>`;
  }
  if(S.appTab==='award'){
    const src=(D.awardSearchResults||[]).slice(0,5);
    return `<div class="toolbar"><button class="btn" data-action="link-app-award">${I.create}Связать награду</button></div>
      <table class="grid" id="appAwardTable"><thead><tr><th style="width:190px">Фамилия И.О.</th><th style="width:110px">Дата рожд.</th>
        <th style="width:150px">Наградной документ</th><th style="width:120px">Дата нагр.</th><th>Модель оружия</th></tr></thead><tbody>
        ${((app.awards||[]).length?app.awards:src).map(a=>`<tr class="row"><td>${esc(a.fio||((a.lastName||'')+' '+(a.firstName||'')))}</td>
          <td>${esc(a.birth||a.birthDate||'')}</td><td>${esc(a.docNo||a.doc||'')}</td><td>${esc(a.awardDate||a.date||'')}</td><td>${esc(a.weapon||a.model||'')}</td></tr>`).join('')}
      </tbody></table>`;
  }
  if(S.appTab==='cards'){
    const p=(app.personId?getPerson(app.personId):null)||curPerson()||{};
    return `<div class="toolbar"><button class="btn" data-action="regen-app-card">${I.create}Сформировать карточку</button>
      <button class="btn" data-action="print-app-card">${I.print}Печать</button></div>
      <table class="grid"><tbody>
        <tr><td class="k" style="width:220px">Номер карточки</td><td>${esc(app.cardNo||('К-'+(app.docNo||'')))}</td></tr>
        <tr><td class="k">Заявитель</td><td>${esc(((p.lastName||'')+' '+(p.firstName||'')+' '+(p.middleName||'')).trim())}</td></tr>
        <tr><td class="k">Вид бланка</td><td>${esc(app.blankType||'')}</td></tr>
        <tr><td class="k">Дата формирования</td><td>${esc(app.cardDate||app.appealDate||'')}</td></tr>
        <tr><td class="k">Результат</td><td>${esc(app.result||'В работе')}</td></tr>
      </tbody></table>`;
  }
  if(S.appTab==='refusals'){
    const refs=app.refusals||(app.refusals=[]);
    return `<div class="toolbar"><button class="btn" data-action="create-refusal">${I.create}Создать отказ</button>
      <button class="btn" data-action="delete-refusal">${I.del}Удалить</button></div>
      <table class="grid" id="appRefusalTable"><thead><tr><th style="width:110px">Дата</th><th>Основание отказа</th>
        <th style="width:170px">Сотрудник</th></tr></thead><tbody>
        ${refs.length?refs.map((r,i)=>`<tr class="row" data-action="select-refusal" data-idx="${i}"><td>${esc(r.date)}</td><td>${esc(r.reason)}</td><td>${esc(r.emp)}</td></tr>`).join('')
          :'<tr><td colspan="3">Отказы не зарегистрированы.</td></tr>'}
      </tbody></table>`;
  }
  return `<div class="grid-empty">Раздел недоступен.</div>`;
}

/* ================= ФОИВ ================= */
/* Обращения к внешним БД из общего реестра заявок (инкремент 33) */
function foivRequestsDlg(){
  const centers=(D.infoCenters||[]).slice(0,8);
  const app=getApp();
  const done=((app&&app.foiv)||[]).map(f=>({provider:f.provider,region:f.region||'',date:f.date||'',action:f.action||''}));
  const demo=[{provider:'ФНС',region:'Московская обл.',date:todayStr(),action:'Исполнен'},
    {provider:'Росгвардия',region:'г. Москва',date:todayStr(),action:'Ожидает ответа'}];
  const rows=(done.length?done:demo).map(r=>`<tr class="row">
    <td>${esc(r.provider||'')}</td><td>${esc(r.region||'')}</td><td>${esc(r.date||'')}</td><td>${esc(r.action||'')}</td></tr>`).join('');
  $('#modalRoot').innerHTML=`<div class="overlay" data-action="formdlg-overlay"><div class="dlg pick-dlg">
    <div class="dlg-head"><div class="dlg-title">Обращения к внешним БД</div><div class="dlg-x" data-action="formdlg-cancel">✕</div></div>
    <div class="dlg-body">
      <div class="panel-title">Ранее выполненные запросы</div>
      <table class="grid"><thead><tr><th>Поставщик информации</th><th style="width:140px">Регион</th>
        <th style="width:120px">Дата</th><th style="width:150px">Результат</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="panel-title" style="margin-top:12px">Сформировать новый запрос</div>
      <div class="fd-grid">
        <div class="fd-row"><div class="fd-lbl">Информационный центр</div><div class="fd-ctrl">
          <select class="inp" id="foivCenter">${centers.map((c,i)=>`<option value="${i}">${esc(c.short||c.name)}</option>`).join('')}</select></div></div>
        <div class="fd-row"><div class="fd-lbl">Тип сведений</div><div class="fd-ctrl">
          <select class="inp" id="foivKind"><option>Полные сведения</option><option>Только адрес</option><option>Только паспорт</option></select></div></div>
      </div>
    </div>
    <div class="dlg-foot"><button class="btn btn-primary" data-action="common-extreq-send">Отправить запрос</button>
      <button class="btn" data-action="formdlg-cancel">Закрыть</button></div>
  </div></div>`;
  window.__fdCancel=()=>closeModal();
}
function foivScreen(){
  const app=getApp();
  const p=getPerson(app&&app.personId?app.personId:(S.appsContext==='legal'?null:S.selectedId))||{};
  const doc=(p.documents&&p.documents[0])||{};
  const foivRows=((app&&app.foiv)||[]).map(f=>`<tr class="row"><td>${esc(f.provider)}</td><td>${esc(f.region||'')}</td><td>${esc(f.date||'')}</td><td>${esc(f.action||'')}</td></tr>`).join('');
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">${I.extdb} Обращения к внешним БД</div>
      <div class="form-tools">
        <button class="btn" data-action="open-info-centers">${I.question}Сформировать запрос</button>
        <button class="btn" data-action="back-app-edit">${I.back}Назад</button></div></div>
    <div class="form-body foiv-body">
      <div class="panel-title">Информация по заявке</div>
      <div class="kv-cols">
        <div class="kv-col">${kv('Номер заявки',app?app.docNo:'')}${kv('Тип лицензии',app?app.blankType:'')}${kv('Фамилия',p.lastName)}${kv('Имя',p.firstName)}${kv('Отчество',p.middleName)}${kv('ИНН',p.inn)}${kv('Дата рождения',p.birthDate)}</div>
        <div class="kv-col">${kv('Паспорт серия',doc.series)}${kv('Паспорт номер',doc.number)}${kv('Дата выдачи',doc.date)}${kv('Выдавшая организация',doc.issuer)}</div>
      </div>
      <div class="panel-title">Запросы в организации</div>
      <div class="toolbar">${viewSel()}<button class="btn btn-icon" data-action="open-info-centers" title="Сформировать запрос">${I.search}</button><button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <table class="grid"><thead><tr><th>Поставщик информации</th><th style="width:140px">Регион</th><th style="width:140px">Дата запроса</th><th style="width:160px">Действие</th></tr></thead><tbody>${foivRows}</tbody></table>
      ${foivRows?'':'<div class="grid-empty">Нет запросов.</div>'}
      <div class="panel-title">Ответы от организаций</div>
      <div class="toolbar">${viewSel()}<button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <table class="grid"><thead><tr><th style="width:240px">Дата и время получения ответа</th><th>Параметры</th></tr></thead><tbody></tbody></table>
      <div class="grid-empty">Нет ответов.</div>
    </div>
  </div>`;
}
function openInfoCentersDlg(){
  const rows=D.infoCenters.map((c,i)=>`<tr><td class="ck"><input type="checkbox" data-ic="${i}" ${c.short==='Минпромторг'?'checked':''}></td><td>${esc(c.short)}</td><td>${esc(c.full)}</td></tr>`).join('');
  $('#modalRoot').innerHTML=`<div class="overlay"><div class="dlg ic-dlg">
    <div class="dlg-head"><div class="dlg-title">Выбор Информационных Центров</div><div class="dlg-x" data-action="close-ic">✕</div></div>
    <div class="dlg-body">
      <div class="ic-toolbar">
        <button class="btn btn-icon">${I.search}</button>
        <button class="btn" data-action="ic-all">Выбрать все</button>
        <button class="btn" data-action="ic-none">Отменить выбор</button>
        <button class="btn btn-primary" data-action="ic-send">Отправить запрос</button>
        <button class="btn" data-action="close-ic">Отмена</button>
      </div>
      <div class="ic-tree">▾ ФОИВ и внутриведомственные системы</div>
      <table class="grid ic-grid"><thead><tr><th style="width:64px">Выбрать</th><th style="width:150px">Краткое наименование</th><th>Полное наименование</th></tr></thead><tbody>${rows}</tbody></table>
    </div>
  </div></div>`;
}
function closeIc(){ $('#modalRoot').innerHTML=''; }

/* ================= Начисления и платежи ================= */
function paymentsScreen(){
  const app=getApp(); const isGuard=S.appsContext==='guard';
  const p=isGuard?(curGuard()||{}):(getPerson(app&&app.personId?app.personId:(S.appsContext==='legal'?null:S.selectedId))||{});
  const pay=(app&&app.payment)||{};
  const licTypeVal=isGuard?(pay.licType||((app&&app.essence&&(app.essence.match(/\(([^)]+)\)/)||[])[1])||'А,Б')):(pay.licType||(app?app.blankType:''));
  const gisRows=((app&&app.gisRequests)||[]).map(g=>`<tr class="row"><td>${esc(g.date)}</td><td>${esc(g.executor)}</td><td>${esc(g.status)}</td><td>${esc(g.action||'')}</td></tr>`).join('');
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">${I.money} Начисления и платежи</div>
      <div class="form-tools">
        <button class="btn btn-primary" data-action="print-payment">${I.print}Печать платежного поручения</button>
        <button class="btn" data-action="form-accrual">${I.money}Сформировать начисление</button>
        ${isGuard?`<button class="btn" data-action="open-pay-view">${I.question}Запросить платежи</button>`
          :`<button class="btn" data-action="gis-query">${I.question}Запросы в ГИС ГМП</button>`}
        <button class="btn" data-action="back-app-edit">${I.back}Назад</button></div></div>
    <div class="form-body pay-body">
      <div class="pay-panels">
        <div class="pay-panel"><div class="panel-title">Информация по заявке</div>
          ${kv('Номер заявки',pay.appNo||(app?app.docNo:''))}${kv('Тип лицензии',licTypeVal)}${kv('Фамилия',p.lastName)}${kv('Имя',p.firstName)}${kv('Отчество',p.middleName)}${kv('ИНН',p.inn)}${kv('Дата рождения',p.birthDate)}</div>
        <div class="pay-panel"><div class="panel-title">Начисление</div>
          ${kv('УИН',pay.uin)}${kv('Идентификатор начисления',pay.accId||'Нет данных')}${kv('Статус начисления',pay.accStatus)}${kv('Дата отправки в ГИС ГМП',pay.sendDate||'Нет данных')}${kv('Наименование начисления',pay.accName)}${kv('Сумма начисления',pay.accSum)}</div>
        <div class="pay-panel"><div class="panel-title">Платеж</div>
          ${kv('Статус платежа',pay.payStatus)}${kv('Сумма платежа',pay.paySum)}${kv('Остаток задолженности',pay.debt)}</div>
      </div>
      <div class="panel-title">Запросы в ГИС ГМП</div>
      <div class="toolbar">${viewSel()}<button class="btn btn-icon" data-action="gis-query" title="Запрос">${I.search}</button><button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
      <table class="grid"><thead><tr><th style="width:160px">Дата запроса</th><th style="width:200px">Исполнитель</th><th>Статус</th><th style="width:200px">Действие</th></tr></thead><tbody>${gisRows}</tbody></table>
      ${gisRows?'':'<div class="grid-empty">Нет запросов.</div>'}
    </div>
  </div>`;
}
function openPayViewDlg(){
  $('#modalRoot').innerHTML=`<div class="overlay"><div class="dlg payview-dlg">
    <div class="dlg-head"><div class="dlg-title">Просмотр платежей</div><div class="dlg-x" data-action="close-pay-view">✕</div></div>
    <div class="dlg-body">
      <div class="ic-toolbar"><button class="btn btn-icon">${I.search}</button></div>
      <div class="pv-panel"><div class="panel-title">Выбор периода запроса платежей</div>
        <div class="pv-period">
          <span class="pv-lbl">Начало периода</span>${dateField('pvstart','01.07.2014').replace('data-field="pvstart"','data-pvfield="start"')}
          <span class="pv-lbl">Окончание периода</span>${dateField('pvend','15.07.2014').replace('data-field="pvend"','data-pvfield="end"')}
          <button class="btn btn-primary" data-action="pv-query">Запросить платежи</button>
        </div></div>
      <div class="pv-panel"><div class="panel-title">Информация о платежах</div>
        <table class="grid"><thead><tr><th>Идентификатор платежа</th><th style="width:150px">Сумма платежа</th><th style="width:140px">Дата платежа</th><th>Назначение платежа</th></tr></thead><tbody></tbody></table>
        <div class="pv-empty">Информация о платежах отсутствует</div></div>
    </div>
  </div></div>`;
}

/* ================= Лицензии ================= */
function newLic(app,kind){
  return {docType:kind==='Разрешение'?'РАЗРЕШЕНИЕ':'ЛИЦЕНЗИЯ', desc:'', series:'', number:'', date:'', state:'НА ОФОРМЛЕНИИ',
    basisApp:(app?app.docNo+' '+app.appealDate:''), docKind:kind, seriesBlank:'', noBlank:'', issueDate:fmtDate(new Date()), validUntil:'',
    licType:(app&&D.licTypes.includes(app.essence))?app.essence:D.licTypes[0], action:(app&&app.actionType)||'', licState:'НА ОФОРМЛЕНИИ', ovdd:D.ovddList[0], transDate:fmtDate(new Date()),
    basis:(app?'№ '+app.docNo+' от '+app.appealDate:''), fee:'', formedBy:D.formedByList[0], signedBy:D.signedByList[0],
    saleFromShop:false, saleFromOwner:false, saleDate:'', shop:''};
}
function licenseEditScreen(){
  const app=getApp(); const lic=app&&app.docs[S.selectedLicIdx]; if(!lic)return appEditScreen();
  const isPerm=lic.docKind==='Разрешение';
  if(isPerm&&S.licTab==='sale')S.licTab='weapon';
  const tabs=isPerm? [['weapon','Оружие'],['transport','Транспорт'],['import','Ввоз-вывоз']]
    : [['weapon','Оружие'],['sale','Продажа']];
  const dis=(isPerm||S.appsContext==='legal'||S.appsContext==='foreign')?'disabled':'';
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование ${isPerm?'разрешения':'лицензии'}</div>
      <div class="form-tools">
        <button class="btn btn-primary" data-action="save-lic">${I.save}Сохранить</button>
        <button class="btn" data-action="back-app-edit">${I.cancel}Отмена</button>
        <button class="btn" data-action="delete-lic">${I.del}Удалить</button>
        <button class="btn btn-primary" data-action="lic-blank">${I.blank}Бланк</button>
        <button class="btn" data-action="back-app-edit">${I.back}Назад</button></div></div>
    <div class="form-body lic-body">
      <div class="app-narrow">${frow('Основание: заявление',sel('basisApp',[lic.basisApp||''],lic.basisApp,dis,'data-lfield="basisApp"'))}</div>
      <div class="lic-row">
        ${frow('Вид документа',sel('docKind',['Лицензия','Разрешение'],lic.docKind,dis,'data-lfield="docKind"'))}
        ${frow('Серия бланка',`<input class="inp" data-lfield="seriesBlank" value="${esc(lic.seriesBlank)}">`,true)}
        ${frow('№ бланка',`<input class="inp" data-lfield="noBlank" value="${esc(lic.noBlank)}">`,true)}
        ${isPerm?'':frow('Дата выдачи',dateField('issueDate',lic.issueDate).replace('data-field="issueDate"','data-lfield="issueDate"'),true)}
        ${isPerm?'':frow('Действует до',dateField('validUntil',lic.validUntil).replace('data-field="validUntil"','data-lfield="validUntil"'))}
      </div>
      ${frow('Тип документа',sel('licType',D.licTypes,lic.licType,'','data-lfield="licType"'),true)}
      ${frow('Вид действия',sel('action',D.licActions,lic.action,'','data-lfield="action"'),true)}
      <div class="lic-row2">
        ${frow('Состояние',sel('licState',D.licStates,lic.licState,'','data-lfield="licState"'),true)}
        ${isPerm?'':frow('Дата перехода',dateField('transDate',lic.transDate).replace('data-field="transDate"','data-lfield="transDate"'),true)}
      </div>
      <div class="lic-row3">
        ${frow('Подр. ОВД',sel('ovdd',D.ovddList,lic.ovdd,'','data-lfield="ovdd"'),true)}
        <div class="lic-basis"><div class="lbl">Основание</div><div class="lic-basis-val">${esc(lic.basis)}</div></div>
      </div>
      <div class="app-narrow">${frow('Сумма сбора (руб.коп.)',`<input class="inp" data-lfield="fee" value="${esc(lic.fee)}">`)}</div>
      <div class="lic-row4">
        ${frow('Оформил',sel('formedBy',D.formedByList,lic.formedBy,'','data-lfield="formedBy"'))}
        ${frow('Подписал',sel('signedBy',D.signedByList,lic.signedBy,'','data-lfield="signedBy"'))}
        <button class="btn" data-action="lic-weapon-types">Виды и типы оружия</button>
      </div>
      <div class="itabs">${tabs.map(t=>`<div class="itab${t[0]===S.licTab?' active':''}" data-action="lictabs" data-lt="${t[0]}">${t[1]}</div>`).join('')}</div>
      <div class="lic-tabbody">${licTabBody(lic)}</div>
    </div>
  </div>`;
}
function licTabBody(lic){
  if(S.licTab==='sale'){
    return `<div class="sale-row">
      <label class="chk"><input type="checkbox" data-lfield="saleFromShop" ${lic.saleFromShop?'checked':''}>Корешок из магазина</label>
      <label class="chk"><input type="checkbox" data-lfield="saleFromOwner" ${lic.saleFromOwner?'checked':''}>Корешок владельца</label>
      <div class="sale-date">${frow('Дата продажи',dateField('saleDate',lic.saleDate).replace('data-field="saleDate"','data-lfield="saleDate"'))}</div>
    </div>
    ${frow('Магазин',`<input class="inp" data-lfield="shop" value="${esc(lic.shop)}">`)}`;
  }
  if(S.licTab==='weapon'){
    if(!lic)return '<div class="grid-empty">Документ не выбран.</div>';
    const wl=lic.weaponList||(lic.weaponList=(lic.weapons||[]).slice(0,3).map((w,i)=>({kind:w&&w.kind||D.weaponKinds[i%D.weaponKinds.length],model:(w&&w.model)||'',series:(w&&w.series)||'',number:(w&&w.number)||''})));
    return `<div class="toolbar">
        <button class="btn" data-action="lic-types">${I.edit}Виды и типы оружия</button>
        <button class="btn" data-action="lic-weapon-add">${I.create}Добавить единицу</button>
        <button class="btn" data-action="lic-weapon-del">${I.del}Удалить</button></div>
      <table class="grid" id="licWeaponTable"><thead><tr><th style="width:230px">Вид оружия</th><th style="width:170px">Модель</th>
        <th style="width:100px">Серия</th><th style="width:120px">Номер</th></tr></thead><tbody>
        ${wl.length?wl.map((w,i)=>`<tr class="row" data-action="select-lic-weapon" data-idx="${i}">
          <td>${sel('lwKind'+i,D.weaponKinds,w.kind,'op-sel',`data-lweapon="kind" data-idx="${i}"`)}</td>
          <td><input class="inp" data-lweapon="model" data-idx="${i}" value="${esc(w.model)}"></td>
          <td><input class="inp" data-lweapon="series" data-idx="${i}" value="${esc(w.series)}"></td>
          <td><input class="inp" data-lweapon="number" data-idx="${i}" value="${esc(w.number)}"></td></tr>`).join('')
          :'<tr><td colspan="4">Оружие не указано — нажмите «Добавить единицу».</td></tr>'}
      </tbody></table>`;
  }
  if(S.licTab==='transport'){
    const tr=(lic&&lic.transport)||[];
    return `<div class="toolbar"><button class="btn" data-action="add-lic-transport">${I.create}Добавить транспорт</button>
      <button class="btn" data-action="del-lic-transport">${I.del}Удалить</button></div>
      <table class="grid" id="licTransportTable"><thead><tr><th style="width:150px">Вид ТС</th><th style="width:150px">Марка</th>
        <th style="width:120px">Гос. номер</th><th style="width:150px">Водитель</th><th>Маршрут</th></tr></thead><tbody>
        ${tr.length?tr.map((t,i)=>`<tr class="row"><td>${esc(t.kind)}</td><td>${esc(t.brand)}</td><td>${esc(t.plate)}</td><td>${esc(t.driver)}</td><td>${esc(t.route)}</td></tr>`).join('')
          :'<tr><td colspan="5">Транспорт не указан — нажмите «Добавить транспорт».</td></tr>'}
      </tbody></table>`;
  }
  if(S.licTab==='import'){
    const im=(lic&&lic.imports)||[];
    return `<div class="toolbar"><button class="btn" data-action="add-lic-import">${I.create}Добавить ввоз</button>
      <button class="btn" data-action="del-lic-import">${I.del}Удалить</button></div>
      <table class="grid" id="licImportTable"><thead><tr><th style="width:130px">Дата</th><th>Поставщик</th>
        <th style="width:150px">Страна</th><th style="width:150px">Модель</th><th style="width:90px">Кол-во</th></tr></thead><tbody>
        ${im.length?im.map((t,i)=>`<tr class="row"><td>${esc(t.date)}</td><td>${esc(t.supplier)}</td><td>${esc(t.country)}</td><td>${esc(t.model)}</td><td>${esc(t.count)}</td></tr>`).join('')
          :'<tr><td colspan="5">Сведения о ввозе отсутствуют — нажмите «Добавить ввоз».</td></tr>'}
      </tbody></table>`;
  }
  return `<div class="grid-empty">Раздел недоступен.</div>`;
}

/* ================= Юридические лица ================= */
function getLegal(id){ return S.legals.find(l=>l.id===id); }
function curLegal(){ return S.legalCreating? newLegalCache : getLegal(S.selectedLegalId); }
function newLegal(){
  return {id:nextId++, regNo:'', name:'', shortName:'', fullName:'', personalFile:'', inn:'', type:D.legalTypes[0], rii:false,
    workers:'', objects:'', weapons:'', head:'', address:'', ogrn:'', okpo:'', kpp:'', email:'', phone:'',
    addresses:[], rovdRecords:[], checks:[], documents:[], regDocs:[], founders:[], activityLicenses:[],
    employees:[], guardObjects:[], trips:[], specialMeans:[], archived:false};
}
function legalListScreen(){
  const lg=S.lgSnap, fMatch=(v,q)=>!q||String(v||'').toLowerCase().includes(q.toLowerCase());
  const lAll=S.legalResults.filter(l=>fMatch(l.name,lg.name)&&fMatch(l.inn,lg.inn)&&fMatch(l.type,lg.type));
  lg.total=lAll.length;
  const rows=pageSlice(lAll,'legal').map(l=>`<tr class="row${l.id===S.selectedLegalId?' selected':''}" data-action="select-legal" data-id="${l.id}" data-dblclick="open-legal">
    <td>${esc(l.name)}</td><td>${esc(l.personalFile)}</td><td>${esc(l.inn)}</td><td>${esc(l.type)}</td>
    <td class="ck"><input type="checkbox" ${l.rii?'checked':''} disabled></td>
    <td>${esc(l.workers)}</td><td>${esc(l.objects)}</td><td>${esc(l.weapons)}</td><td>${esc(l.head)}</td><td>${esc(l.address)}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-legal">${I.create}Создать</button>
    <button class="btn ${S.selectedLegalId?'':'disabled'}" data-action="edit-legal-btn">${I.edit}Редактировать</button>
    <button class="btn" data-action="open-lsearch">${I.search}Поиск</button>
    <button class="btn" data-action="delete-legal">${I.del}Удалить</button>
    <button class="btn" data-action="restore-legal">${I.refresh}Восстановить</button>
    <button class="btn" data-action="delete-legal-db">${I.del}Удалить из БД</button>
    <div class="radio-grp">
      <label><input type="radio" name="larch" ${!S.legalArchiveMode?'checked':''} data-action="larch-mode" data-val="0">Актив</label>
      <label><input type="radio" name="larch" ${S.legalArchiveMode?'checked':''} data-action="larch-mode" data-val="1">Архив</label>
    </div>
    <button class="btn btn-icon" data-action="open-lsearch" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid legal-grid"><thead>
    <tr class="cfilter-row"><td><input class="inp" data-lgfilter="name" value="${esc(lg.name||'')}"></td>
      <td></td><td><input class="inp" data-lgfilter="inn" value="${esc(lg.inn||'')}"></td>
      <td><input class="inp" data-lgfilter="type" value="${esc(lg.type||'')}"></td>
      <td colspan="6"></td></tr>
    <tr>
    <th style="width:19%">Наименование</th><th style="width:76px">Набл. дело</th><th style="width:96px">ИНН</th>
    <th style="width:150px">Тип (Категория ЮЛ)</th><th style="width:40px">РИИ</th>
    <th style="width:66px">Колич. работ. сотр.</th><th style="width:66px">Колич. охран. объектов</th><th style="width:62px">Колич. оружия</th>
    <th style="width:150px">Руководитель</th><th>Юридический адрес</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}
  ${lAll.length?listPager(lAll.length,'legal'):''}</div>`;
}
function openLegalSearch(){
  const opText=['Равно','Содержит'];
  $('#modalRoot').innerHTML=`<div class="overlay" data-action="lsearch-overlay"><div class="dlg search-dlg lsearch-dlg">
    <div class="dlg-head"><div class="dlg-title">Поиск юр. лиц</div><div class="dlg-x" data-action="close-lsearch">✕</div></div>
    <div class="dlg-body">
      <div class="search-collapse"><div class="collapse-btn" data-action="toggle-lsearch-body">${I.chevD}</div></div>
      <div id="lsearchBody">
        <div class="match-row"><div class="lbl">Совпадение</div>
          <label class="chk"><input type="radio" name="lmatch" value="all" checked>Все</label>
          <label class="chk"><input type="radio" name="lmatch" value="any">Любой</label></div>
        <div class="srow"><div class="lbl">Наименование</div>${sel('ls_name_op',opText,'Содержит')}<input class="inp" data-field="ls_name" value="ЗАСТ"></div>
        <div class="srow"><div class="lbl">Тип (Категория ЮЛ)</div>${sel('ls_type_op',opText,'Содержит')}<input class="inp" data-field="ls_type"></div>
        <div class="srow adv-row"><div class="lbl">ИНН</div>${sel('ls_inn_op',opText,'Содержит')}<input class="inp" data-field="ls_inn"></div>
        <div class="srow adv-row"><div class="lbl">Набл. дело</div>${sel('ls_file_op',opText,'Содержит')}<input class="inp" data-field="ls_file"></div>
        <div class="srow adv-row"><div class="lbl">Рег. №</div>${sel('ls_regno_op',opText,'Равно')}
          <div class="spin" style="flex:1"><input class="inp" data-field="ls_regno"><div class="spin-btns"><button data-action="spin-up">▲</button><button data-action="spin-down">▼</button></div></div></div>
      </div>
    </div>
    <div class="dlg-foot">
      <button class="btn" data-action="lsearch-simple">Простой</button>
      <button class="btn btn-primary" data-action="do-lsearch">Поиск</button>
      <button class="btn" data-action="lsearch-reset">Сброс</button>
      <button class="btn" data-action="lsearch-addfields">Добавить поля ▾</button>
    </div>
  </div></div>`;
}
function doLegalSearch(){
  const root=$('#modalRoot');
  const match=($('input[name="lmatch"]:checked',root)||{}).value||'all';
  const crit=[
    {val:$('[data-field="ls_name"]',root).value.trim(), op:getSelVal('ls_name_op',root), get:l=>l.name},
    {val:$('[data-field="ls_type"]',root).value.trim(), op:getSelVal('ls_type_op',root), get:l=>l.type},
    {val:$('[data-field="ls_inn"]',root).value.trim(), op:getSelVal('ls_inn_op',root), get:l=>l.inn},
    {val:$('[data-field="ls_file"]',root).value.trim(), op:getSelVal('ls_file_op',root), get:l=>l.personalFile},
    {val:$('[data-field="ls_regno"]',root).value.trim(), op:getSelVal('ls_regno_op',root), get:l=>l.regNo}
  ].filter(c=>c.val);
  let res=S.legals.filter(l=>l.archived===S.legalArchiveMode);
  if(crit.length){
    res=res.filter(l=>{
      const checks=crit.map(c=>{
        const lv=(c.get(l)||'').toLowerCase(), v=c.val.toLowerCase();
        return c.op==='Равно'? lv===v : lv.includes(v);
      });
      return match==='all'? checks.every(Boolean):checks.some(Boolean);
    });
  }
  S.legalResults=snapFirst(res); S.legalSearched=true; S.selectedLegalId=null; S.page.legal=1;
  closeSearch(); render();
  toast(res.length? `Найдено записей: ${res.length}`:'Данные не найдены', res.length?'check':'warn');
}
function legalCardScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  const actions=[
    ['laddress','Адреса',null],['lrovd','РОВД',null],['ldocs','Документы',null],['lgun','Оружие',null],
    ['lsuspend','Приост., продл.',null],['lchecks','Проверки',null],
    l.archived? ['lfromarchive','Из архива',I.restore] : ['ltoarchive','В архив',I.archive],
    ['lemployees','Сотрудники',null],['lobjects','Охран. объекты',null],['lspecial','Спецсредства',null],
    ['ltrips','Командировки',null],['ldocsfl','Док-ты ЮЛ',null],['print','Печать',I.print]
  ];
  const actHtml=actions.map(a=>`<div class="pbtn${a[0]===S.lastLegalPa?' active':''}" data-action="lpaction" data-pa="${a[0]}">${a[2]||''}${a[1]}</div>`).join('');
  const tabs=[['adres','Адреса юр. лица'],['regdocs','Регистрационные документы'],['founders','Учредители'],['actlic','Лицензии на виды деятельности']];
  const rd=(l.regDocs&&l.regDocs[0])||{docType:'',issueDate:'',series:'',number:'',orgName:'',providedDate:'',endDate:'',status:'Выдано'};
  return `<div class="person legal${l.archived?' archived':''}">
    <div class="person-left legal-left"><div class="person-actions">${actHtml}</div></div>
    <div class="person-right">
      <div class="info-head"><div class="info-title">Информация</div>
        <div class="form-tools">
          <button class="btn btn-sm" data-action="save-legal">${I.save}Сохранить</button>
          <button class="btn btn-sm" data-action="back-legals">${I.cancel}Отмена</button>
          <button class="btn btn-sm" data-action="delete-legal-cur">${I.del}Удалить</button>
          <button class="btn btn-sm" data-action="delete-legal-cur-db">${I.del}Удалить из БД</button>
          <button class="btn btn-sm" data-action="back-legals">${I.back}Назад</button></div></div>
      <div class="legal-info">
        <div class="legal-col">
          ${frow('Тип (Категория ЮЛ)',sel('ltype',D.legalTypes,l.type,'','data-lgfield="type"'),true)}
          ${frow('Наименование',`<input class="inp" data-lgfield="name" value="${esc(l.name)}">`,true)}
          ${frow('Краткое наименование',`<input class="inp" data-lgfield="shortName" value="${esc(l.shortName||'')}">`)}
          ${frow('Фирменное наименование',`<input class="inp" data-lgfield="fullName" value="${esc(l.fullName||'')}">`)}
          ${frow('ИНН',`<input class="inp" data-lgfield="inn" value="${esc(l.inn)}">`,true)}
          ${frow('Набл. дело',`<input class="inp" data-lgfield="personalFile" value="${esc(l.personalFile)}">`)}
          ${frow('ОГРН',`<input class="inp" data-lgfield="ogrn" value="${esc(l.ogrn)}">`,true)}
        </div>
        <div class="legal-side">
          ${frow('ОКПО',`<input class="inp" data-lgfield="okpo" value="${esc(l.okpo)}">`)}
          ${frow('КПП',`<input class="inp" data-lgfield="kpp" value="${esc(l.kpp||'')}">`)}
          ${frow('Электронный адрес',`<input class="inp" data-lgfield="email" value="${esc(l.email)}">`)}
          ${frow('Моб. телефон',`<input class="inp" data-lgfield="phone" value="${esc(l.phone)}">`)}
          <div style="text-align:right;margin-top:6px"><button class="btn btn-sm" data-action="quick-input">${I.quick}Быстрый ввод</button></div>
        </div>
      </div>
      <div class="itabs">${tabs.map(t=>`<div class="itab${t[0]===S.legalTab?' active':''}" data-action="ltabs" data-lt="${t[0]}">${t[1]}</div>`).join('')}</div>
      <div class="itab-body legal-tabbody">${legalTabBody(l,rd)}</div>
      ${l.archived? archivePanel(l):''}
    </div></div>`;
}
function legalAddrStr(a){
  if(!a)return '';
  const parts=[a.region,a.district,a.city,a.street].filter(Boolean);
  let s=parts.join(', ');
  if(a.house)s+=(s?', ':'')+'д. '+a.house;
  if(a.corpus)s+=' кор. '+a.corpus;
  if(a.flat)s+=' кв. '+a.flat;
  return s;
}
function legalTabBody(l,rd){
  if(S.legalTab==='adres'){
    const find=t=>legalAddrStr((l.addresses||[]).find(a=>a.type===t));
    return `<div class="legal-adres-tab">
      ${frow('Юридический адрес',`<input class="inp readonly" value="${esc(find('Юридический'))}" readonly>`)}
      ${frow('Физический адрес',`<input class="inp readonly" value="${esc(find('Физический'))}" readonly>`)}
      ${frow('Почтовый адрес',`<input class="inp readonly" value="${esc(find('Почтовый'))}" readonly>`)}
    </div>`;
  }
  if(S.legalTab==='regdocs'){
    return `<div class="regdoc-grid">
      <div class="rd-row">
        <div class="rd-left">${frow('Документ(название)',`<input class="inp" data-ldfield="docType" value="${esc(rd.docType)}">`,true)}</div>
        <div class="rd-right">${frow('Дата док.',dateField('rddate',rd.issueDate).replace('data-field="rddate"','data-ldfield="issueDate"'),true)}</div></div>
      <div class="rd-row">
        <div class="rd-left">${frow('Серия',`<input class="inp" data-ldfield="series" value="${esc(rd.series)}">`,true)}</div>
        <div class="rd-right">${frow('№ док.',`<input class="inp" data-ldfield="number" value="${esc(rd.number)}">`,true)}</div></div>
      ${frow('Орг., выдавшая документ',`<input class="inp" data-ldfield="orgName" value="${esc(rd.orgName)}">`,true)}
      <div class="rd-row">
        <div class="rd-left">${frow('Дата предоставления док.',dateField('rdprov',rd.providedDate).replace('data-field="rdprov"','data-ldfield="providedDate"'),true)}</div>
        <div class="rd-right"></div></div>
      <div class="rd-row">
        <div class="rd-left">${frow('Дата окончания срока регистрации',dateField('rdend',rd.endDate).replace('data-field="rdend"','data-ldfield="endDate"'))}</div>
        <div class="rd-right"></div></div>
      <div class="rd-row">
        <div class="rd-left">${frow('Статус регистрационного документа',sel('rdstatus',D.regDocStatuses,rd.status,'','data-ldfield="status"'),true)}</div>
        <div class="rd-right"></div></div>
    </div>`;
  }
  if(S.legalTab==='founders'){
    if(!l.founders)l.founders=[];
    return `<div class="toolbar"><button class="btn" data-action="add-legal-founder">${I.create}Добавить учредителя</button>
      <button class="btn" data-action="del-legal-founder">${I.del}Удалить</button></div>
      <table class="grid" id="legalFoundersTable"><thead><tr><th style="width:190px">Фамилия И.О.</th><th style="width:180px">Должность</th>
        <th style="width:130px">Доля, %</th><th>Документ</th></tr></thead><tbody>
        ${l.founders.length?l.founders.map((f,i)=>`<tr class="row"><td><input class="inp" data-founder="fio" data-idx="${i}" value="${esc(f.fio)}"></td>
          <td><input class="inp" data-founder="post" data-idx="${i}" value="${esc(f.post)}"></td>
          <td><input class="inp" data-founder="share" data-idx="${i}" value="${esc(f.share)}"></td>
          <td><input class="inp" data-founder="doc" data-idx="${i}" value="${esc(f.doc)}"></td></tr>`).join('')
          :'<tr><td colspan="4">Учредители не заведены.</td></tr>'}
      </tbody></table>`;
  }
  if(S.legalTab==='actlic'){
    if(!l.activityLicenses)l.activityLicenses=[];
    const susp=l.suspensions||[];
    return `<div class="toolbar"><button class="btn" data-action="add-legal-actlic">${I.create}Добавить лицензию</button>
        <button class="btn" data-action="del-legal-actlic">${I.del}Удалить</button>
        <button class="btn" data-action="lsuspend">${I.edit}Приостановить / продлить</button></div>
      <table class="grid" id="legalActlicTable"><thead><tr><th style="width:150px">Номер</th><th>Вид деятельности</th>
        <th style="width:110px">Дата выдачи</th><th style="width:130px">Статус</th></tr></thead><tbody>
        ${l.activityLicenses.length?l.activityLicenses.map((a,i)=>`<tr class="row"><td><input class="inp" data-lactlic="no" data-idx="${i}" value="${esc(a.no)}"></td>
          <td>${sel('lactlicType'+i,D.licTypes,a.type,'op-sel',`data-lactlic="type" data-idx="${i}"`)}</td>
          <td><input class="inp" data-lactlic="date" data-idx="${i}" value="${esc(a.date)}" placeholder="дд.мм.гггг"></td>
          <td>${sel('lactlicStatus'+i,D.licenseStatuses,a.status||'Действует','op-sel',`data-lactlic="status" data-idx="${i}"`)}</td></tr>`).join('')
          :'<tr><td colspan="4">Лицензии не заведены — нажмите «Добавить лицензию».</td></tr>'}
      </tbody></table>
      <div class="panel-title" style="margin-top:12px">Журнал приостановлений и продлений</div>
      <table class="grid" id="legalSuspTable"><thead><tr><th style="width:190px">Операция</th><th style="width:110px">Дата</th>
        <th style="width:110px">Действует до</th><th>Основание</th><th style="width:150px">Документ</th></tr></thead><tbody>
        ${susp.length?susp.map(s=>`<tr class="row"><td>${esc(s.op)}</td><td>${esc(s.date)}</td><td>${esc(s.until)}</td>
          <td>${esc(s.basis)}</td><td>${esc(s.doc)}</td></tr>`).join('')
          :'<tr><td colspan="5">Операций не было.</td></tr>'}
      </tbody></table>`;
  }
  return `<div class="grid-empty">Раздел недоступен.</div>`;
}
/* ---- ЮЛ: адреса ---- */
function legalAddrListScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  if(!l.addresses)l.addresses=[];
  const rows=l.addresses.map((a,i)=>`<tr class="row${i===S.selectedLAddrIdx?' selected':''}" data-action="select-laddr" data-idx="${i}" data-dblclick="edit-laddr">
    <td class="ck"><input type="checkbox" data-laddrck="${i}"></td><td class="ic">${I.edit}</td>
    <td style="width:160px">${esc(a.type)}</td><td>${esc(legalAddrStr(a))}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-laddr">${I.create}Создать</button>
    <button class="btn" data-action="delete-laddr">${I.del}Удалить</button>
    <button class="btn" data-action="copy-laddr">${I.doc}Копировать</button>
    <button class="btn" data-action="back-legal-card">${I.back}Назад</button>
    <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="laddr-filter"><div class="sel" data-field="laddrFilterCol" data-value="Тип адреса" style="width:130px">
      <div class="sel-val">Тип адреса</div><div class="sel-arrow">▼</div>
      <div class="sel-list"><div class="sel-opt" data-val="Тип адреса">Тип адреса</div><div class="sel-opt" data-val="Адрес">Адрес</div></div></div>
    <input class="inp" data-laddrfilter placeholder=""></div>
  <div class="grid-wrap"><table class="grid laddr-grid"><thead><tr>
    <th class="ck"></th><th class="ic"></th><th style="width:160px">Тип адреса</th><th>Адрес</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function legalAddrEditScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  const a=(l.addresses||[])[S.selectedLAddrIdx]; if(!a)return legalAddrListScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование адреса</div>
      <div class="form-tools">
        <button class="btn" data-action="save-laddr">${I.save}Сохранить</button>
        <button class="btn" data-action="back-laddrs">${I.cancel}Отмена</button>
        <button class="btn" data-action="delete-laddr-cur">${I.del}Удалить</button>
        <button class="btn" data-action="back-laddrs">${I.back}Назад</button></div></div>
    <div class="form-body laddr-body">
      <div class="laddr-top">
        ${frow('Тип адреса',sel('latype',D.legalAddrTypes,a.type,'','data-lafield="type"'),true)}
        ${frow('Страна',sel('lacountry',D.countries,a.country||'Россия','','data-lafield="country"'),true)}
      </div>
      <div class="laddr-region">${frow('Регион',sel('laregion',D.regions,a.region,'','data-lafield="region"'))}
        <button class="btn btn-icon lookup-region" data-action="lookup-region" title="Выбор региона">${I.search}</button></div>
      ${frow('Район',`<input class="inp" data-lafield="district" value="${esc(a.district)}">`)}
      ${frow('Город/НП',`<input class="inp" data-lafield="city" value="${esc(a.city)}">`)}
      ${frow('Улица',`<input class="inp" data-lafield="street" value="${esc(a.street)}">`)}
      <div class="laddr-house">
        <div class="hgrp"><div class="lbl">Дом</div><input class="inp" data-lafield="house" value="${esc(a.house)}"></div>
        <div class="hgrp"><div class="lbl">Кор.</div><input class="inp" data-lafield="corpus" value="${esc(a.corpus)}"></div>
        <div class="hgrp"><div class="lbl">Кв.</div><input class="inp" data-lafield="flat" value="${esc(a.flat)}"></div>
        <div class="hgrp phone"><div class="lbl">Телефон</div><input class="inp" data-lafield="phone" value="${esc(a.phone)}"></div>
      </div>
      ${frow('Адм. округ/Гор. район',`<input class="inp" data-lafield="admDistrict" value="${esc(a.admDistrict)}">`)}
      ${frow('Мун. округ',`<input class="inp" data-lafield="munDistrict" value="${esc(a.munDistrict)}">`)}
      ${frow('Отделение милиции',`<input class="inp" data-lafield="policeDept" value="${esc(a.policeDept)}">`)}
    </div></div>`;
}
/* ---- ЮЛ: РОВД ---- */
function legalRovdListScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  if(!l.rovdRecords)l.rovdRecords=[];
  const rows=l.rovdRecords.map((r,i)=>`<tr class="row${i===S.selectedLRovdIdx?' selected':''}" data-action="select-lrovd" data-idx="${i}" data-dblclick="edit-lrovd">
    <td class="ck"><input type="checkbox" data-lrovdck="${i}"></td><td class="ic">${I.edit}</td>
    <td>${esc(r.rovd)}</td><td style="width:130px">${esc(r.state)}</td><td style="width:110px">${esc(r.caseNo)}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-lrovd">${I.create}Создать</button>
    <button class="btn" data-action="delete-lrovd">${I.del}Удалить</button>
    <button class="btn" data-action="back-legal-card">${I.back}Назад</button>
    <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid"><thead><tr>
    <th class="ck"></th><th class="ic"></th><th>РОВД</th><th style="width:130px">Состояние</th><th style="width:110px">№ дела</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function legalRovdEditScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  const r=(l.rovdRecords||[])[S.selectedLRovdIdx]; if(!r)return legalRovdListScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Информация</div>
      <div class="form-tools">
        <button class="btn" data-action="save-lrovd">${I.save}Сохранить</button>
        <button class="btn" data-action="back-lrovd">${I.cancel}Отмена</button>
        <button class="btn" data-action="back-lrovd">${I.back}Назад</button></div></div>
    <div class="form-body lrovd-body">
      ${frow('РОВД',sel('lrovd',D.rovdLegalList,r.rovd,'','data-lrfield="rovd"'),true)}
      ${frow('Состояние',sel('lrstate',D.rovdStates,r.state,'','data-lrfield="state"'),true)}
      ${frow('Дата изм. состояния',dateField('lrdate',r.stateDate).replace('data-field="lrdate"','data-lrfield="stateDate"'))}
      ${frow('№ дела',`<input class="inp" data-lrfield="caseNo" value="${esc(r.caseNo)}">`)}
      ${frow('Сотрудник, изм. состояние',`<input class="inp" data-lrfield="employee" value="${esc(r.employee)}">`)}
      <div class="frow" style="align-items:flex-start"><div class="lbl">Причина изменения состояния</div>
        <textarea class="inp" data-lrfield="reason" style="flex:1;min-height:90px">${esc(r.reason)}</textarea></div>
    </div></div>`;
}
/* ---- ЮЛ: проверки ---- */
function legalChecksListScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  if(!l.checks)l.checks=[];
  const rows=l.checks.map((c,i)=>`<tr class="row${i===S.selectedLCheckIdx?' selected':''}" data-action="select-lcheck" data-idx="${i}" data-dblclick="edit-lcheck">
    <td class="ck"><input type="checkbox" data-lcheckck="${i}"></td><td class="ic">${I.edit}</td>
    <td>${esc(c.kind)}</td><td style="width:120px">${esc(c.type)}</td><td style="width:110px">${esc(c.date)}</td>
    <td style="width:180px">${esc((c.results||[])[0]||'')}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-lcheck">${I.create}Создать</button>
    <button class="btn" data-action="delete-lcheck">${I.del}Удалить</button>
    <button class="btn" data-action="back-legal-card">${I.back}Назад</button>
    <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid lcheck-grid"><thead><tr>
    <th class="ck"></th><th class="ic"></th><th>Вид проверки</th><th style="width:120px">Тип проверки</th>
    <th style="width:110px">Дата проверки</th><th style="width:180px">Результат проверки</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function legalCheckEditScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  const c=(l.checks||[])[S.selectedLCheckIdx]; if(!c)return legalChecksListScreen();
  const results=(c.results||[]).map((r,i)=>`<div class="result-row">
     <button class="result-del" data-action="del-lcheck-result" data-idx="${i}" title="Удалить результат">${I.del}</button>
     ${sel('lresult'+i,D.legalCheckResults,r,'','data-lresult-idx="'+i+'"')}
   </div>`).join('');
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование проверки</div>
      <div class="form-tools">
        <button class="btn" data-action="save-lcheck">${I.save}Сохранить</button>
        <button class="btn" data-action="back-lchecks">${I.cancel}Отмена</button>
        <button class="btn" data-action="back-lchecks">${I.back}Назад</button></div></div>
    <div class="form-body lcheck-body">
      ${frow('Вид проверки',sel('lkind',D.legalCheckKinds,c.kind,'','data-lcfield="kind"'))}
      ${frow('Тип проверки',sel('lctype',D.checkTypes,c.type,'','data-lcfield="type"'),true)}
      ${frow('Дата проверки',dateField('lcdate',c.date).replace('data-field="lcdate"','data-lcfield="date"'),true)}
      ${frow('Проверяющий или место проведения проверки',`<input class="inp" data-lcfield="inspector" value="${esc(c.inspector)}">`)}
      ${frow('Замечания',`<textarea class="inp" data-lcfield="remarks" style="min-height:70px">${esc(c.remarks)}</textarea>`)}
      ${frow('Примечания',`<textarea class="inp" data-lcfield="notes" style="min-height:70px">${esc(c.notes)}</textarea>`)}
      <div class="lcheck-dates">
        ${frow('Дата контроля',dateField('lcctrl',c.controlDate).replace('data-field="lcctrl"','data-lcfield="controlDate"'))}
        ${frow('Дата вынесения решения',dateField('lcdec',c.decisionDate||'').replace('data-field="lcdec"','data-lcfield="decisionDate"'))}
      </div>
      <div class="results-block">
        <button class="btn" data-action="add-lcheck-result">${I.create}Добавить результат</button>
        <div class="results-grid"><div class="results-head">Результаты</div>
          ${results||'<div class="grid-empty">Нет результатов</div>'}</div>
      </div>
    </div></div>`;
}
/* ---- ЮЛ: печать ---- */
function openLegalPrintDlg(){
  $('#modalRoot').innerHTML=`<div class="overlay" data-action="lprint-overlay"><div class="dlg print-dlg lprint-dlg">
    <div class="dlg-head"><div class="dlg-title">Печать</div><div class="dlg-x" data-action="close-lprint">✕</div></div>
    <div class="dlg-body">
      ${D.legalPrintForms.map((f,i)=>`<label class="print-opt"><input type="radio" name="lprintform" value="${i}" ${i===2?'checked':''}>${esc(f)}</label>`).join('')}
      <div style="margin-top:14px"><button class="btn btn-primary" data-action="do-lprint">${I.print}Печать</button></div>
    </div></div></div>`;
}
/* ---- ЮЛ: сотрудники ---- */
function legalEmpListScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  if(!l.employees)l.employees=[];
  const list=l.employees.filter(e=>S.empFilter==='Все'?true:e.working!==false);
  const rows=list.map(e=>{const i=l.employees.indexOf(e);return `<tr class="row${i===S.selectedLEmpIdx?' selected':''}" data-action="select-lemp" data-idx="${i}" data-dblclick="edit-lemp">
    <td class="ck"><input type="checkbox"></td><td class="ic">${I.edit}</td>
    <td>${esc(e.fio)}</td><td style="width:150px">${esc(e.type||'Сотрудник')}</td></tr>`;}).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-lemp">${I.create}Создать</button>
    <button class="btn" data-action="delete-lemp">${I.del}Удалить</button>
    <button class="btn" data-action="back-legal-card">${I.back}Назад</button>
    <div class="radio-grp">
      <label><input type="radio" name="empf" ${S.empFilter==='Работающие'?'checked':''} data-action="emp-filter" data-val="Работающие">Работающие</label>
      <label><input type="radio" name="empf" ${S.empFilter==='Все'?'checked':''} data-action="emp-filter" data-val="Все">Все</label>
    </div>
    <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid"><thead><tr>
    <th class="ck"></th><th class="ic"></th><th>ФИО</th><th style="width:150px">Тип</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function legalEmpEditScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  const e=(l.employees||[])[S.selectedLEmpIdx]; if(!e)return legalEmpListScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Информация</div>
      <div class="form-tools">
        <button class="btn" data-action="save-lemp">${I.save}Сохранить</button>
        <button class="btn" data-action="back-lemps">${I.cancel}Отмена</button>
        <button class="btn" data-action="back-lemps">${I.back}Назад</button></div></div>
    <div class="form-body lemp-body">
      ${frow('ФИО',`<input class="inp" data-lefield="fio" value="${esc(e.fio)}">`,true)}
      <div class="panel-title">Сведения с места работы</div>
      <div class="lemp-row">
        ${frow('Тип',sel('lerole',D.empRoles,e.role,'','data-lefield="role"'),true)}
        <label class="chk"><input type="checkbox" data-lefield="head" ${e.head?'checked':''}>Руководитель</label>
        <button class="btn" data-action="lemp-as-person">${I.personSil}Как физическое лицо</button>
      </div>
      <div class="lemp-row2">
        ${frow('Должность',`<input class="inp" data-lefield="position" value="${esc(e.position)}">`)}
        ${frow('Служебный телефон',`<input class="inp" data-lefield="phone" value="${esc(e.phone)}">`)}
      </div>
      <div class="lemp-orders">
        <div class="lemp-order"><div class="panel-title">Приказ о приеме на работу</div>
          ${frow('Номер приказа',`<input class="inp" data-lefield="hireNo" value="${esc(e.hireNo)}">`)}
          ${frow('Дата приказа',dateField('lehire',e.hireDate).replace('data-field="lehire"','data-lefield="hireDate"'))}</div>
        <div class="lemp-order"><div class="panel-title">Приказ об увольнении</div>
          ${frow('Номер приказа',`<input class="inp" data-lefield="fireNo" value="${esc(e.fireNo)}">`)}
          ${frow('Дата приказа',dateField('lefire',e.fireDate).replace('data-field="lefire"','data-lefield="fireDate"'))}</div>
      </div>
      <div class="panel-title">Лицензия на охранную деятельность</div>
      <div class="lemp-row2">
        ${frow('№ лицензии',`<input class="inp" data-lefield="licNo" value="${esc(e.licNo)}">`)}
        ${frow('Серия лицензии',`<input class="inp" data-lefield="licSeries" value="${esc(e.licSeries)}">`)}
      </div>
      <div class="lemp-row2">
        ${frow('Дата выдачи',dateField('leliciss',e.licIssue).replace('data-field="leliciss"','data-lefield="licIssue"'))}
        ${frow('Дата окончания',dateField('lelicend',e.licEnd).replace('data-field="lelicend"','data-lefield="licEnd"'))}
      </div>
      <div class="panel-title">Прежнее место работы</div>
      ${frow('Наименование организации',`<input class="inp" data-lefield="prevOrg" value="${esc(e.prevOrg)}">`)}
      <div class="lemp-row2">
        ${frow('Должность',`<input class="inp" data-lefield="prevPos" value="${esc(e.prevPos)}">`)}
        ${frow('Дата увольнения',dateField('leprev',e.prevFireDate).replace('data-field="leprev"','data-lefield="prevFireDate"'))}
      </div>
    </div></div>`;
}
/* ---- ЮЛ: охранные объекты ---- */
function legalObjListScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  if(!l.guardObjects)l.guardObjects=[];
  const list=l.guardObjects.filter(o=>S.objFilter==='Все'?true:o.state==='Учет');
  const rows=list.map(o=>{const i=l.guardObjects.indexOf(o);return `<tr class="row${i===S.selectedLObjIdx?' selected':''}" data-action="select-lobj" data-idx="${i}" data-dblclick="edit-lobj">
    <td class="ck"><input type="checkbox"></td><td class="ic">${I.edit}</td>
    <td>${esc(o.name)}</td><td style="width:90px">${esc(o.contractNo)}</td><td style="width:100px">${esc(o.contractDate)}</td>
    <td style="width:130px">${esc(o.senior)}</td><td style="width:60px">${esc(o.regime)}</td>
    <td class="ck" style="width:90px"><input type="checkbox" ${o.foreign?'checked':''} disabled></td><td>${esc(o.address)}</td></tr>`;}).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-lobj">${I.create}Создать</button>
    <button class="btn" data-action="delete-lobj">${I.del}Удалить</button>
    <button class="btn" data-action="back-legal-card">${I.back}Назад</button>
    <div class="radio-grp">
      <label><input type="radio" name="objf" ${S.objFilter==='Учет'?'checked':''} data-action="obj-filter" data-val="Учет">Учет</label>
      <label><input type="radio" name="objf" ${S.objFilter==='Все'?'checked':''} data-action="obj-filter" data-val="Все">Все</label>
    </div>
    <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid lobj-grid"><thead><tr>
    <th class="ck"></th><th class="ic"></th><th>Наименование</th><th style="width:90px">Договор №</th><th style="width:100px">Дата</th>
    <th style="width:130px">Старший</th><th style="width:60px">Режим</th><th style="width:90px">Объект на чужой территории</th><th>Адрес</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function legalObjEditScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  const o=(l.guardObjects||[])[S.selectedLObjIdx]; if(!o)return legalObjListScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование</div>
      <div class="form-tools">
        <button class="btn" data-action="save-lobj">${I.save}Сохранить</button>
        <button class="btn" data-action="back-lobjs">${I.cancel}Отмена</button>
        <button class="btn" data-action="back-lobjs">${I.back}Назад</button></div></div>
    <div class="form-body lobj-body">
      ${frow('Состояние',sel('lostate',D.rovdStates,o.state,'','data-lofield="state"'))}
      ${frow('Рег. № предприятия',`<input class="inp" data-lofield="regNo" value="${esc(o.regNo)}">`)}
      ${frow('Наименование',`<input class="inp" data-lofield="name" value="${esc(o.name)}">`,true)}
      ${frow('Адрес',`<input class="inp" data-lofield="address" value="${esc(o.address)}">`)}
      <div class="panel-title">Расположение объекта (для объекта на чужой территории)</div>
      <div class="lobj-loc">
        <div class="lobj-loc-head"><div class="lbl">Регион</div><div class="lbl">Отдел полиции</div></div>
        <div class="lobj-loc-val"><div>${esc(o.region)}</div><div>${esc(o.policeDept)}</div></div>
        <div class="lobj-loc-btns"><button class="btn" data-action="open-obj-loc">${I.search}Выбрать</button>
          <button class="btn" data-action="clear-obj-loc">Очистить</button></div>
      </div>
      <div class="lobj-row2">
        ${frow('Старший',sel('losenior',empFioList(l),o.senior,'','data-lofield="senior"'))}
        ${frow('Телефон',`<input class="inp" data-lofield="phone" value="${esc(o.phone)}">`)}
      </div>
      <div class="lobj-row2">
        ${frow('Договор №',`<input class="inp" data-lofield="contractNo" value="${esc(o.contractNo)}">`,true)}
        ${frow('Дата',dateField('lodate',o.contractDate).replace('data-field="lodate"','data-lofield="contractDate"'),true)}
      </div>
      ${frow('Вид объекта',sel('lokind',D.objectKinds,o.kind,'','data-lofield="kind"'))}
      ${frow('Количество постов',`<input class="inp" data-lofield="posts" value="${esc(o.posts)}">`)}
      ${frow('Количество оружия',`<input class="inp" data-lofield="weapons" value="${esc(o.weapons)}">`,true)}
      ${frow('Примечание',`<textarea class="inp" data-lofield="note" style="min-height:60px">${esc(o.note)}</textarea>`)}
      <div class="lobj-flags">
        <label class="chk"><input type="checkbox" data-lofield="inScheme" ${o.inScheme?'checked':''}>Учет в схеме единой дислокации</label>
        <label class="chk"><input type="checkbox" data-lofield="byContract" ${o.byContract?'checked':''}>По договору</label>
        <label class="chk"><input type="checkbox" data-lofield="foreign" ${o.foreign?'checked':''}>Объект на чужой территории</label>
      </div>
    </div></div>`;
}
function empFioList(l){ return (l.employees||[]).map(e=>e.fio); }
function openObjLocDlg(){
  const regRows=D.regionLevel.map((r,i)=>`<div class="loc-item" data-action="loc-reg" data-idx="${i}">${esc(r)}</div>`).join('');
  const disRows=D.districtLevel.map((r,i)=>`<div class="loc-item" data-action="loc-dis" data-idx="${i}">${esc(r)}</div>`).join('');
  $('#modalRoot').innerHTML=`<div class="overlay"><div class="dlg loc-dlg">
    <div class="dlg-head"><div class="dlg-title">Выбор расположения чужого объекта</div><div class="dlg-x" data-action="close-obj-loc">✕</div></div>
    <div class="dlg-body">
      <div class="loc-block"><div class="loc-head">Региональный уровень</div>
        <div class="toolbar loc-toolbar">${viewSel()}<button class="btn btn-icon">${I.search}Поиск</button><button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
        <div class="loc-list" id="locReg">${regRows}</div></div>
      <div class="loc-block"><div class="loc-head">Районный уровень</div>
        <div class="toolbar loc-toolbar">${viewSel()}<button class="btn btn-icon">${I.search}Поиск</button><button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
        <div class="loc-list" id="locDis">${disRows}</div></div>
    </div>
    <div class="dlg-foot"><button class="btn btn-primary" data-action="obj-loc-ok">Выбрать</button>
      <button class="btn" data-action="close-obj-loc">Отмена</button></div>
  </div></div>`;
}
/* ---- ЮЛ: командировки ---- */
function legalTripListScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  if(!l.trips)l.trips=[];
  const rows=l.trips.map((t,i)=>`<tr class="row${i===S.selectedLTripIdx?' selected':''}" data-action="select-ltrip" data-idx="${i}" data-dblclick="edit-ltrip">
    <td class="ck"><input type="checkbox"></td><td class="ic">${I.edit}</td>
    <td style="width:150px">${esc(t.contractDate)}</td><td style="width:200px">${esc(t.dest)}</td>
    <td>${esc((t.employees||[]).join(', '))}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-ltrip">${I.create}Создать</button>
    <button class="btn" data-action="delete-ltrip">${I.del}Удалить</button>
    <button class="btn" data-action="back-legal-card">${I.back}Назад</button>
    <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid"><thead><tr>
    <th class="ck"></th><th class="ic"></th><th style="width:150px">Дата договора</th><th style="width:200px">Пункт назначения</th><th>Список командированных</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function legalTripEditScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  const t=(l.trips||[])[S.selectedLTripIdx]; if(!t)return legalTripListScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Информация</div>
      <div class="form-tools">
        <button class="btn" data-action="save-ltrip">${I.save}Сохранить</button>
        <button class="btn" data-action="back-ltrips">${I.cancel}Отмена</button>
        <button class="btn" data-action="back-ltrips">${I.back}Назад</button></div></div>
    <div class="form-body ltrip-body">
      <div class="ltrip-row2">
        ${frow('№ договора',`<input class="inp" data-ltfield="contractNo" value="${esc(t.contractNo)}">`)}
        ${frow('Дата договора',dateField('ltcd',t.contractDate).replace('data-field="ltcd"','data-ltfield="contractDate"'))}
      </div>
      ${frow('Наименование организации',`<input class="inp" data-ltfield="org" value="${esc(t.org)}">`)}
      ${frow('Пункт назначения',`<input class="inp" data-ltfield="dest" value="${esc(t.dest)}">`)}
      <div class="ltrip-row2">
        ${frow('Дата начала',dateField('ltsd',t.startDate).replace('data-field="ltsd"','data-ltfield="startDate"'))}
        ${frow('Дата окончания',dateField('lted',t.endDate).replace('data-field="lted"','data-ltfield="endDate"'))}
      </div>
      <div class="ltrip-row2">
        ${frow('№ приказа',`<input class="inp" data-ltfield="orderNo" value="${esc(t.orderNo)}">`)}
        ${frow('Дата приказа',dateField('ltod',t.orderDate).replace('data-field="ltod"','data-ltfield="orderDate"'))}
      </div>
      <div class="ltrip-listrow"><div class="lbl">Список командированных</div>
        <div class="ltrip-listbox">${(t.employees||[]).map(n=>`<div>${esc(n)}</div>`).join('')||'&nbsp;'}</div>
        <button class="btn btn-icon" data-action="open-emp-pick" title="Выбор сотрудников">${I.search}</button></div>
      <div class="ltrip-listrow"><div class="lbl">Оружие (с собой)</div>
        <div class="ltrip-listbox">${esc(t.weapons)||'&nbsp;'}</div>
        <button class="btn btn-icon" data-action="ltrip-weapons" title="Выбор оружия">${I.search}</button></div>
      ${frow('Примечания',`<textarea class="inp" data-ltfield="note" style="min-height:60px">${esc(t.note)}</textarea>`)}
    </div></div>`;
}
function openEmpPickDlg(){
  const all=[]; S.legals.forEach(l=>(l.employees||[]).forEach(e=>{if(!all.includes(e.fio))all.push(e.fio);}));
  const rows=all.map(n=>`<div class="loc-item" data-action="emp-pick-item" data-val="${esc(n)}">${esc(n)}</div>`).join('');
  $('#modalRoot').innerHTML=`<div class="overlay"><div class="dlg emppick-dlg">
    <div class="dlg-head"><div class="dlg-title">Выбор сотрудников</div><div class="dlg-x" data-action="close-emp-pick">✕</div></div>
    <div class="dlg-body">
      <div class="emppick-fio"><div class="lbl">ФИО</div><input class="inp" data-emppickfilter></div>
      <button class="btn" data-action="emp-pick-ok">Выбрать</button>
      <div class="loc-list emppick-list">${rows}</div>
    </div></div></div>`;
}
/* ---- ЮЛ: спецсредства ---- */
function legalSpecListScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  if(!l.specialMeans)l.specialMeans=[];
  const rows=l.specialMeans.map((s,i)=>`<tr class="row${i===S.selectedLSpecIdx?' selected':''}" data-action="select-lspec" data-idx="${i}" data-dblclick="edit-lspec">
    <td class="ck"><input type="checkbox"></td><td class="ic">${I.edit}</td>
    <td>${esc(s.name)}</td><td style="width:120px">${esc(s.count)}</td></tr>`).join('');
  return `<div class="toolbar">${viewSel()}
    <button class="btn" data-action="create-lspec">${I.create}Создать</button>
    <button class="btn" data-action="delete-lspec">${I.del}Удалить</button>
    <button class="btn" data-action="back-legal-card">${I.back}Назад</button>
    <button class="btn btn-icon" title="Фильтр">${I.filter}</button>
    <div class="sep"></div>
    <button class="btn" data-action="detach">${I.detach}Отсоединить</button></div>
  <div class="grid-wrap"><table class="grid"><thead><tr>
    <th class="ck"></th><th class="ic"></th><th>Наименование СП. ср.</th><th style="width:120px">Количество</th>
  </tr></thead><tbody>${rows}</tbody></table>${rows?'':'<div class="grid-empty">Данные не найдены.</div>'}</div>`;
}
function legalSpecEditScreen(){
  const l=curLegal(); if(!l)return legalListScreen();
  const s=(l.specialMeans||[])[S.selectedLSpecIdx]; if(!s)return legalSpecListScreen();
  return `<div class="form-page">
    <div class="form-head"><div class="form-title">Редактирование спецсредств</div>
      <div class="form-tools">
        <button class="btn" data-action="save-lspec">${I.save}Сохранить</button>
        <button class="btn" data-action="back-lspecs">${I.cancel}Отмена</button>
        <button class="btn" data-action="back-lspecs">${I.back}Назад</button></div></div>
    <div class="form-body lspec-body">
      ${frow('Наименование СП. ср.',sel('lsname',D.specialMeans,s.name,'','data-lsfield="name"'))}
      ${frow('Количество',`<input class="inp" data-lsfield="count" value="${esc(s.count)}">`)}
    </div></div>`;
}
function saveLegal(){
  const l=curLegal(); if(!l)return;
  readFields($('#content'),'data-lgfield',l);
  if(l.archived&&l.archiveInfo)readFields($('#content'),'data-ainfo',l.archiveInfo);
  if(!l.name.trim()){ toast('Заполните наименование','warn'); return; }
  if(!l.regDocs)l.regDocs=[];
  if(S.legalTab==='regdocs'){
    if(!l.regDocs[0])l.regDocs[0]={};
    readFields($('#content'),'data-ldfield',l.regDocs[0]);
  }
  if(S.legalCreating){ S.legals.push(l); S.selectedLegalId=l.id; S.legalCreating=false; newLegalCache=null; S.legalResults=[l]; S.legalSearched=true; }
  toast('Данные сохранены','check'); render();
}

/* ================= Сохранение / чтение полей ================= */
function readFields(root, attr, obj){
  $$(`[${attr}]`,root).forEach(el=>{
    const f=el.getAttribute(attr);
    if(el.classList.contains('sel'))obj[f]=el.dataset.value;
    else if(el.type==='checkbox')obj[f]=el.checked;
    else obj[f]=el.value;
  });
}
function savePerson(){
  const root=$('#content'); const p=curPerson(); if(!p)return;
  readFields(root,'data-pfield',p);
  const doc=p.documents[0]; readFields(root,'data-dfield',doc);
  if(!p.lastName.trim()){ toast('Заполните фамилию','warn'); return; }
  if(S.creating){ S.persons.push(p); S.selectedId=p.id; S.creating=false; newPersonCache=null; S.results=[p]; S.searched=true; }
  toast('Данные сохранены','check'); render();
}
function saveAddress(){
  const p=curPerson(); if(!p)return;
  if(!p.addresses[0])p.addresses[0]={};
  // Адресная lookup-разметка хранит город/улицу в data-field, остальные поля — в data-afield.
  readFields($('#content'),'data-field',p.addresses[0]);
  readFields($('#content'),'data-afield',p.addresses[0]);
  toast('Адрес сохранён','check');
}
function saveRovd(){
  const p=curPerson(); if(!p)return;
  const r=p.rovdRecords[S.selectedRovdIdx]; if(!r)return;
  readFields($('#content'),'data-rfield',r);
  toast('Сведения РОВД сохранены','check');
}
function readCheckFields(root,c){
  readFields(root,'data-cfield',c);
  c.results=$$('.sel[data-result-idx]',root).map(s=>s.dataset.value);
}
function saveCheck(){
  const p=curPerson(); if(!p)return;
  const c=p.checks[S.selectedCheckIdx]; if(!c)return;
  readCheckFields($('#content'),c);
  toast('Проверка сохранена','check');
}
function saveApp(){
  const app=getApp(); if(!app)return;
  readFields($('#content'),'data-appfield',app);
  toast('Заявление сохранено','check');
}
function saveLic(){
  const app=getApp(); const lic=app&&app.docs[S.selectedLicIdx]; if(!lic)return;
  readFields($('#content'),'data-lfield',lic);
  lic.series=lic.seriesBlank; lic.number=lic.noBlank; lic.date=lic.issueDate; lic.state=lic.licState;
  lic.docType=lic.docKind==='Разрешение'?'РАЗРЕШЕНИЕ':'ЛИЦЕНЗИЯ'; lic.desc=lic.licType;
  toast('Документ сохранён','check');
}

/* ================= Действия ================= */
function handleAction(a, el, e){
  switch(a){
    case 'login': {
      if(!simPersistenceReady){window.SimStorage.ready.then(()=>handleAction('login',el,e));return;}
      const u=$('#loginUser').value.trim(), pw=$('#loginPass').value;
      if(!u||!pw){ $('#loginError').textContent='Введите имя пользователя и пароль'; return; }
      S.loggedIn=true; S.user=u; S.tab='home'; render(); break;
    }
    case 'go-home': S.tab='home'; render(); break;
    case 'tab': {
      S.tab=el.dataset.tab;
      if(S.tab==='input'){ S.section='persons'; S.screen='list'; S.selectedId=null;
        S.searched=true; S.page.persons=1;
        S.results=snapFirst(applyView(S.persons.filter(p=>p.archived===S.archiveMode))); }
      if(S.tab==='search'){ S.searchFound=false; S.weaponOwnerFound=false; S.licOwnerFound=false; S.permOwnerFound=false; S.anyFound=false;
        S.awardOwnerFound=false; S.wrDlg=null; }
      if(S.tab==='apps'){ S.appsContext='global'; S.appsScreen='list'; S.selectedAppIdx=0; S.appsMenuScreen='menu'; S.managerReport=''; }
      if(S.tab==='admin'){ S.nsiOpen=false; S.nsiAutomOpen=false; S.nsiAutomCardOpen=false; S.armOpen=false; S.armDlg=''; S.armCardOpen=false; S.admScreen=false; }
      render();
      if(S.tab==='input' && !S.autoSearchDone){ S.autoSearchDone=true; openSearch(); }
      break;
    }
    case 'section': {
      S.section=el.dataset.section; S.screen='list'; S.appsContext='global'; S.appsMenuScreen='menu';
      if(S.section==='legal'){ S.legalScreen='list'; }
      if(S.section==='foreign'){ S.foreignScreen='list'; S.foreignCreating=false; }
      if(S.section==='guards'){ S.guardScreen='list'; S.guardCreating=false; }
      if(S.section==='forms'){ S.formsScreen='menu'; }
      /* инкремент 34: разделы «Наградное оружие», «Реестр охранных объектов» и «Реестр лицензий»
         открываются сразу со списком записей — дополнительный «вход в АРМ» не нужен */
      if(S.section==='award'){ S.awardMode=true; S.awardTab='input'; S.awardScreen='list'; S.awardSearched=true; }
      if(S.section==='objects'){ S.objectsOwnership='Все'; S.page.objects=1; }
      if(S.section==='licenses'){ S.page.licenses=1; }
      render();
      if(S.section==='persons' && !S.autoSearchDone){ S.autoSearchDone=true; openSearch(); }
      if(S.section==='legal'){ if(!S.legalResults.length){ S.legalResults=snapFirst(S.legals.filter(l=>l.archived===S.legalArchiveMode)); S.legalSearched=true; S.page.legal=1; render(); }
        if(!S.legalAutoSearchDone){ S.legalAutoSearchDone=true; openLegalSearch(); } }
      if(S.section==='foreign'){ if(!S.foreignResults.length){ S.foreignResults=snapFirst(S.foreigners.filter(f=>f.archived===S.foreignArchiveMode)); S.page.foreign=1; render(); }
        if(!S.foreignAutoSearchDone){ S.foreignAutoSearchDone=true; openForeignerSearch(); } }
      if(S.section==='guards'){ if(!S.guardResults.length){ S.guardResults=snapFirst(S.guards.filter(g=>g.archived===S.guardArchiveMode)); S.page.guards=1; render(); }
        if(!S.guardAutoSearchDone){ S.guardAutoSearchDone=true; openGuardSearch(); } }
      break;
    }
    case 'open-search': openSearch(); break;
    case 'close-search': closeSearch(); break;
    case 'search-overlay': if(e.target===el)closeSearch(); break;
    case 'do-search': doSearch(); break;
    case 'search-reset': { $$('input.inp',$('#modalRoot')).forEach(i=>i.value=''); toast('Поля сброшены','info'); break; }
    case 'search-simple': {
      const rows=$$('.adv-row',$('#modalRoot')); const hiding=rows[0].style.display!=='none';
      rows.forEach(r=>r.style.display=hiding?'none':''); el.textContent=hiding?'Расширенный':'Простой'; break;
    }
    case 'toggle-search-body': {
      const b=$('#searchBody'); const hid=b.style.display==='none';
      b.style.display=hid?'':'none'; el.innerHTML=hid?I.chevD:I.chevU; break;
    }
    case 'search-addfields': { const root=$('#modalRoot');
      $$('.adv-row',$('#modalRoot')||document).forEach(r=>r.style.display='');
      if(root&&!$('#searchExtra',root)){
        const ex=document.createElement('div'); ex.id='searchExtra';
        ex.innerHTML=`<div class="srow"><div class="lbl">Серия паспорта</div><input class="inp" data-field="s_pass_series"></div>
          <div class="srow"><div class="lbl">Кем выдан</div><input class="inp" data-field="s_pass_issuer"></div>
          <div class="srow"><div class="lbl">Дата выдачи</div>${dateField('s_pass_date','')}</div>`;
        const body=$('#searchBody',root)||$('.dlg-body',root); if(body)body.appendChild(ex);
      }
      toast('Добавлены дополнительные поля поиска','check'); break; }
    case 'spin-up': case 'spin-down': {
      const inp=el.closest('.spin').querySelector('input'); let v=parseInt(inp.value)||0;
      inp.value = a==='spin-up'? v+1 : Math.max(0,v-1); break;
    }
    case 'select-person': {
      S.selectedId=+el.dataset.id;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected', +r.dataset.id===S.selectedId));
      const eb=$('[data-action="edit-person"]'); if(eb)eb.classList.remove('disabled'); break;
    }
    case 'edit-person': if(S.selectedId){ S.screen='person'; S.creating=false; S.personTab='docs'; S.lastPa=null; render(); } break;
    case 'create-person': { newPersonCache=newPerson(); S.creating=true; S.screen='person'; S.personTab='docs'; S.lastPa=null; render(); break; }
    case 'arch-mode': { S.archiveMode=el.dataset.val==='1';
      S.results=snapFirst(applyView(S.persons.filter(p=>p.archived===S.archiveMode))); S.searched=true; S.selectedId=null; S.page.persons=1; render(); break; }
    case 'page-go': {
      const k=el.dataset.key, pg=parseInt(el.dataset.page,10)||1;
      S.page[k]=pg; render();
      const gw=$('.grid-wrap'); if(gw) gw.scrollTop=0;
      break; }
    case 'detach': toast('Панель результатов отсоединена (демо)','info'); break;
    case 'ptab': S.personTab=el.dataset.pt; render(); break;
    case 'paction': {
      const pa=el.dataset.pa;
      if(['address','rovd','checks','docs','gun','docsfl','docsemp'].includes(pa))S.lastPa=pa;
      if(pa==='address'){ S.screen='address'; render(); }
      else if(pa==='rovd'){ S.screen='rovd'; S.selectedRovdIdx=0; render(); }
      else if(pa==='checks'){ S.screen='checks'; S.selectedCheckIdx=0; render(); }
      else if(pa==='docs'){ S.personTab='docs'; render(); }
      else if(pa==='toarchive'){
        const p=curPerson(); if(!p)return;
        el.classList.add('active','temp-active');
        if(hasActiveDocs(p)){ infoDlg('Вы не можете перевести запись в архив, т.к. у нее есть действующие документы.'); return; }
        confirmDlg('Действительно перевести запись в архив?',()=>{
          p.archived=true; S.screen='list'; S.results=S.results.filter(x=>x.id!==p.id); S.selectedId=null;
          render(); toast('Запись перенесена в архив','archive');
        },{noLabel:'Отмена'});
      }
      else if(pa==='fromarchive'){
        const p=curPerson(); if(!p)return;
        el.classList.add('active','temp-active');
        confirmDlg('Действительно перевести запись в Активное состояние?',()=>{
          p.archived=false; S.screen='list'; S.results=S.results.filter(x=>x.id!==p.id); S.selectedId=null;
          render(); toast('Запись переведена в активное состояние','restore');
        },{noLabel:'Отмена'});
      }
      else if(pa==='print'){ openPrintDlg(); }
      else if(pa==='gun'){ S.screen='weapons'; S.selectedWeaponIdx=0; render(); }
      else if(pa==='certs'){ S.personCerts=true; S.selectedCertIdx=0; render(); }
      else if(pa==='docsfl'){ S.screen='fldocs'; S.selectedFlDocIdx=0; render(); }
      else if(pa==='apps'){ S.appsContext='global'; S.appsScreen='list'; S.selectedAppIdx=0; S.appTab='docs'; S.screen='apps'; render(); }
      else if(pa==='docsemp'){ S.personTab='emp'; render(); }
      break;
    }
    case 'save-person': savePerson(); break;
    case 'back-list': S.screen='list'; S.creating=false; render(); break;
    case 'delete-person': case 'delete-person-db': {
      const p=curPerson(); if(!p)return;
      const msg = a==='delete-person-db'? `Удалить запись «${p.lastName} ${p.firstName}» из базы данных безвозвратно?`
        : `Удалить запись «${p.lastName} ${p.firstName}»?`;
      confirmDlg(msg,()=>{
        S.persons=S.persons.filter(x=>x.id!==p.id); S.results=S.results.filter(x=>x.id!==p.id);
        S.selectedId=null; S.screen='list'; S.creating=false; render();
        toast(a==='delete-person-db'?'Запись удалена из БД':'Запись удалена','del');
      }); break;
    }
    case 'quick-input': { const m=S.section==='legal'?'legal':S.section==='guards'?'guard':'person';
      quickInputDlg(m); break; }
    case 'upload-photo': { const fi=$('#photoFile'); if(fi){ fi.value=''; fi.click(); } break; }
    case 'save-address': saveAddress(); break;
    case 'back-person': S.screen='person'; S.personCerts=false; render(); break;
    case 'del-address': {
      const p=curPerson(); if(!p)return;
      confirmDlg('Удалить адрес?',()=>{ p.addresses[0]={type:'Регистрация',region:'',district:'',city:'',innerDistrict:'',settlement:'',street:'',house:'',corpus:'',flat:'',phone:'',admDistrict:'',munDistrict:'',policeDept:'',regDate:''};
        render(); toast('Адрес удалён','del'); }); break;
    }
    case 'clear-address': {
      ['district','city','innerDistrict','settlement','street','house','corpus','flat','phone','admDistrict','munDistrict','policeDept','regDate'].forEach(f=>{
        const el2=$(`[data-afield="${f}"]`,$('#content')); if(el2)el2.value='';
      });
      toast('Адрес очищен','broom'); break;
    }
    // РОВД
    case 'select-rovd': { S.selectedRovdIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedRovdIdx)); break; }
    case 'create-rovd': { const p=curPerson(); if(!p)return;
      p.rovdRecords.push({rovd:D.rovdList[0],state:'',stateDate:'',caseNo:'',employee:'',reason:''});
      S.selectedRovdIdx=p.rovdRecords.length-1; S.screen='rovd-edit'; render(); break; }
    case 'delete-rovd': { const p=curPerson(); if(!p||!p.rovdRecords.length)return;
      confirmDlg('Удалить выбранную запись РОВД?',()=>{ p.rovdRecords.splice(S.selectedRovdIdx,1);
        S.selectedRovdIdx=Math.max(0,S.selectedRovdIdx-1); render(); toast('Запись РОВД удалена','del'); }); break; }
    case 'back-rovd': S.screen='rovd'; render(); break;
    case 'save-rovd': saveRovd(); break;
    // Проверки
    case 'select-check': { S.selectedCheckIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedCheckIdx)); break; }
    case 'create-check': { const p=curPerson(); if(!p)return;
      p.checks.push({kind:D.checkKinds[0],type:'ПЛАНОВАЯ',date:fmtDate(new Date()),inspector:'',shooting:false,theory:false,remarks:'',notes:'',controlDate:'',results:[]});
      S.selectedCheckIdx=p.checks.length-1; S.screen='check-edit'; render(); break; }
    case 'delete-check': { const p=curPerson(); if(!p||!p.checks.length)return;
      confirmDlg('Удалить выбранную проверку?',()=>{ p.checks.splice(S.selectedCheckIdx,1);
        S.selectedCheckIdx=Math.max(0,S.selectedCheckIdx-1); render(); toast('Проверка удалена','del'); }); break; }
    case 'back-checks': S.screen='checks'; render(); break;
    case 'save-check': saveCheck(); break;
    case 'add-check-result': { const p=curPerson(); const c=p&&p.checks[S.selectedCheckIdx]; if(!c)return;
      readCheckFields($('#content'),c); c.results.push(D.checkResults[0]); render(); break; }
    case 'del-check-result': { const p=curPerson(); const c=p&&p.checks[S.selectedCheckIdx]; if(!c)return;
      readCheckFields($('#content'),c); c.results.splice(+el.dataset.idx,1); render(); break; }
    // Печать
    case 'close-print': closePrint(); break;
    case 'print-overlay': if(e.target===el)closePrint(); break;
    case 'do-print': {
      const idx=+($('input[name="printform"]:checked')||{}).value||0;
      closePrint(); toast('Формирование печатной формы: '+D.printForms[idx],'print');
      setTimeout(()=>{try{window.print();}catch(_){}},300); break;
    }
    // ---- Док-ты ФЛ ----
    case 'select-fldoc': { S.selectedFlDocIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedFlDocIdx)); break; }
    case 'add-fldoc': openFlDocDlg(-1); break;
    case 'edit-fldoc-btn': { const p=curPerson(); if(p&&p.flDocs&&p.flDocs.length)openFlDocDlg(S.selectedFlDocIdx); break; }
    case 'delete-fldoc': { const p=curPerson(); if(!p||!p.flDocs||!p.flDocs.length)return;
      confirmDlg('Удалить документ?',()=>{ p.flDocs.splice(S.selectedFlDocIdx,1); S.selectedFlDocIdx=Math.max(0,S.selectedFlDocIdx-1); render(); toast('Документ удалён','del'); }); break; }
    case 'close-fldoc': closeFlDocDlg(); break;
    case 'ok-fldoc': { const p=curPerson(); if(!p)return; const idx=+el.dataset.idx; const obj={};
      readFields($('#modalRoot'),'data-fdfield',obj);
      if(idx>=0)Object.assign(p.flDocs[idx],obj);
      else { p.flDocs.push(Object.assign({code:'',epId:p.regNo,addrType:'',address:''},obj)); S.selectedFlDocIdx=p.flDocs.length-1; }
      closeFlDocDlg(); render(); toast('Документ сохранён','check'); break; }
    case 'save-fldocs': toast('Список документов сохранён','check'); break;
    // ---- Док-ты ЮЛ ----
    case 'toggle-ldocs-body': { const b=$('#ldocsBody'); const hid=b.style.display==='none';
      b.style.display=hid?'':'none'; el.innerHTML=hid?I.chevD:I.chevU; break; }
    case 'select-ldoc': { S.selectedLDocIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedLDocIdx)); break; }
    case 'add-ldoc': openLegalDocDlg(-1); break;
    case 'edit-ldoc-btn': { const l=curLegal(); if(l&&l.legalDocs&&l.legalDocs.length)openLegalDocDlg(S.selectedLDocIdx); break; }
    case 'delete-ldoc': { const l=curLegal(); if(!l||!l.legalDocs.length)return;
      confirmDlg('Удалить документ?',()=>{ l.legalDocs.splice(S.selectedLDocIdx,1);
        S.selectedLDocIdx=Math.max(0,S.selectedLDocIdx-1); render(); toast('Документ удалён','del'); }); break; }
    case 'close-ldoc': closeLegalDocDlg(); break;
    case 'ldoc-addr-search': openLDocAddrMenu(el); break;
    case 'ldoc-addr-pick': { const ta=$('#modalRoot [data-ldfield="address"]'); if(ta)ta.value=el.dataset.val; closeMenu(); break; }
    case 'ok-ldoc': { const l=curLegal(); if(!l)return; const idx=+el.dataset.idx; const obj={};
      readFields($('#modalRoot'),'data-ldfield',obj);
      if(idx>=0){ Object.assign(l.legalDocs[idx],obj); }
      else { obj.epId='6756729'; obj.code=''; obj.addrType=''; l.legalDocs.push(obj); S.selectedLDocIdx=l.legalDocs.length-1; }
      closeLegalDocDlg(); render(); infoDlg('Данные успешно сохранены.'); break; }
    // ---- Оружие ----
    case 'select-weapon': { S.selectedWeaponIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedWeaponIdx)); break; }
    case 'weapon-state': { S.selectedWeaponIdx=+el.dataset.idx; S.screen='weapon-state'; render(); break; }
    case 'back-weapons': S.screen='weapons'; render(); break;
    case 'save-weapon-state': { const p=curPerson(); const w=p&&(p.weapons||[])[S.selectedWeaponIdx]; if(!w)return;
      const obj={}; readFields($('#content'),'data-wfield',obj);
      if(!obj.state){ toast('Выберите новое состояние','warn'); return; }
      if(!obj.stateDate){ toast('Укажите дату перехода в состояние','warn'); return; }
      Object.assign(w,obj); S.screen='weapons'; render(); toast('Состояние оружия изменено','check'); break; }
    // ---- Юридические лица ----
    case 'select-legal': { S.selectedLegalId=+el.dataset.id;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.id===S.selectedLegalId));
      const eb=$('[data-action="edit-legal-btn"]'); if(eb)eb.classList.remove('disabled'); break; }
    case 'create-legal': { newLegalCache=newLegal(); S.legalCreating=true; S.legalScreen='card'; S.legalTab='regdocs'; S.lastLegalPa=null; render(); break; }
    case 'edit-legal-btn': if(S.selectedLegalId){ S.legalScreen='card'; S.legalCreating=false; S.legalTab='regdocs'; S.lastLegalPa=null; render(); } break;
    case 'open-lsearch': openLegalSearch(); break;
    case 'close-lsearch': closeSearch(); break;
    case 'lsearch-overlay': if(e.target===el)closeSearch(); break;
    case 'do-lsearch': doLegalSearch(); break;
    case 'lsearch-reset': { $$('input.inp',$('#modalRoot')).forEach(i=>i.value=''); toast('Поля сброшены','info'); break; }
    case 'lsearch-simple': {
      const rows=$$('.adv-row',$('#modalRoot')); const hiding=rows[0].style.display!=='none';
      rows.forEach(r=>r.style.display=hiding?'none':''); el.textContent=hiding?'Расширенный':'Простой'; break; }
    case 'toggle-lsearch-body': {
      const b=$('#lsearchBody'); const hid=b.style.display==='none';
      b.style.display=hid?'':'none'; el.innerHTML=hid?I.chevD:I.chevU; break; }
    case 'lsearch-addfields': { const root=$('#modalRoot');
      $$('.adv-row',root||document).forEach(r=>r.style.display='');
      if(root&&!$('#lsearchExtra',root)){
        const ex=document.createElement('div'); ex.id='lsearchExtra';
        ex.innerHTML=`<div class="srow"><div class="lbl">ИНН организации</div><input class="inp" data-field="ls_inn"></div>
          <div class="srow"><div class="lbl">Наименование</div><input class="inp" data-field="ls_name"></div>
          <div class="srow"><div class="lbl">Регион</div>${sel('ls_region',['Все'].concat(D.regions||[]),'Все','','')}</div>`;
        const body=$('.dlg-body',root); if(body)body.appendChild(ex);
      }
      toast('Добавлены дополнительные поля поиска','check'); break; }
    case 'larch-mode': { S.legalArchiveMode=el.dataset.val==='1';
      S.legalResults=snapFirst(S.legals.filter(l=>l.archived===S.legalArchiveMode)); S.legalSearched=true; S.selectedLegalId=null; S.page.legal=1; render(); break; }
    case 'delete-legal': case 'delete-legal-db': {
      const l=getLegal(S.selectedLegalId); if(!l){ toast('Выберите запись','warn'); return; }
      const msg=a==='delete-legal-db'? `Удалить запись «${l.name}» из базы данных безвозвратно?` : `Удалить запись «${l.name}»?`;
      confirmDlg(msg,()=>{ S.legals=S.legals.filter(x=>x.id!==l.id); S.legalResults=S.legalResults.filter(x=>x.id!==l.id);
        S.selectedLegalId=null; render(); toast(a==='delete-legal-db'?'Запись удалена из БД':'Запись удалена','del'); }); break; }
    case 'restore-legal': {
      const l=getLegal(S.selectedLegalId); if(!l){ toast('Выберите запись','warn'); return; }
      if(!l.archived){ toast('Запись не находится в архиве','info'); return; }
      confirmDlg('Действительно перевести запись в Активное состояние?',()=>{
        l.archived=false; S.legalResults=S.legalResults.filter(x=>x.id!==l.id); S.selectedLegalId=null;
        render(); toast('Запись восстановлена','restore'); },{noLabel:'Отмена'}); break; }
    case 'back-legals': S.legalScreen='list'; S.legalCreating=false; render(); break;
    case 'save-legal': saveLegal(); break;
    case 'ltabs': S.legalTab=el.dataset.lt; render(); break;
    case 'lpaction': {
      const pa=el.dataset.pa; const l=curLegal(); if(!l)return;
      if(['laddress','lrovd','lchecks','lemployees','lobjects','ltrips','lspecial','ldocs','ldocsfl','lgun'].includes(pa))S.lastLegalPa=pa;
      if(pa==='lgun'){ S.legalScreen='lguns'; S.selectedLWeaponIdx=0; render(); }
      else if(pa==='ldocsfl'){ S.legalScreen='ldocsfl'; S.selectedLDocIdx=0; render(); }
      else if(pa==='ldocs'){ S.appsContext='legal'; S.appsScreen='list'; S.selectedAppIdx=0; S.appTab='docs'; S.legalScreen='lapps'; render(); }
      else if(pa==='laddress'){ S.legalScreen='laddr'; S.selectedLAddrIdx=0; render(); }
      else if(pa==='lrovd'){ S.legalScreen='lrovd'; S.selectedLRovdIdx=0; render(); }
      else if(pa==='lchecks'){ S.legalScreen='lchecks'; S.selectedLCheckIdx=0; render(); }
      else if(pa==='lemployees'){ S.legalScreen='lemployees'; S.selectedLEmpIdx=0; render(); }
      else if(pa==='lobjects'){ S.legalScreen='lobjects'; S.selectedLObjIdx=0; render(); }
      else if(pa==='ltrips'){ S.legalScreen='ltrips'; S.selectedLTripIdx=0; render(); }
      else if(pa==='lspecial'){ S.legalScreen='lspecial'; S.selectedLSpecIdx=0; render(); }
      else if(pa==='ltoarchive'){
        el.classList.add('active','temp-active');
        openArchiveDlg(l,()=>{
          l.archived=true; S.legalScreen='list'; S.legalResults=S.legalResults.filter(x=>x.id!==l.id); S.selectedLegalId=null;
          clearTempActive(); render(); toast('Запись перенесена в архив','archive'); });
      } else if(pa==='lfromarchive'){
        el.classList.add('active','temp-active');
        confirmDlg('Действительно перевести запись в Активное состояние?',()=>{
          l.archived=false; S.legalScreen='list'; S.legalResults=S.legalResults.filter(x=>x.id!==l.id); S.selectedLegalId=null;
          render(); toast('Запись переведена в активное состояние','restore'); },{noLabel:'Отмена'});
      } else if(pa==='print'){ el.classList.add('active','temp-active'); openLegalPrintDlg(); }
      else if(pa==='lsuspend'){ el.classList.add('active','temp-active'); legalSuspendDlg(); }
      else toast('Действие недоступно','warn');
      break; }
    // ---- ЮЛ: адреса ----
    case 'select-laddr': { S.selectedLAddrIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedLAddrIdx)); break; }
    case 'create-laddr': { const l=curLegal(); if(!l)return;
      l.addresses.push({type:'Юридический',country:'Россия',region:'',district:'',city:'',street:'',house:'',corpus:'',flat:'',phone:'',admDistrict:'',munDistrict:'',policeDept:''});
      S.selectedLAddrIdx=l.addresses.length-1; S.legalScreen='laddr-edit'; render(); break; }
    case 'copy-laddr': { const l=curLegal(); if(!l||!l.addresses.length)return;
      l.addresses.push(Object.assign({},l.addresses[S.selectedLAddrIdx]));
      S.selectedLAddrIdx=l.addresses.length-1; render(); toast('Адрес скопирован','check'); break; }
    case 'delete-laddr': { const l=curLegal(); if(!l||!l.addresses.length)return;
      confirmDlg('Удалить адрес?',()=>{ l.addresses.splice(S.selectedLAddrIdx,1);
        S.selectedLAddrIdx=Math.max(0,S.selectedLAddrIdx-1); render(); toast('Адрес удалён','del'); }); break; }
    case 'delete-laddr-cur': { const l=curLegal(); if(!l||!l.addresses.length)return;
      confirmDlg('Удалить адрес?',()=>{ l.addresses.splice(S.selectedLAddrIdx,1);
        S.selectedLAddrIdx=Math.max(0,S.selectedLAddrIdx-1); S.legalScreen='laddr'; render(); toast('Адрес удалён','del'); }); break; }
    case 'back-laddrs': S.legalScreen='laddr'; render(); break;
    case 'save-laddr': { const l=curLegal(); const a=l&&(l.addresses||[])[S.selectedLAddrIdx]; if(!a)return;
      readFields($('#content'),'data-lafield',a); toast('Адрес сохранён','check'); break; }
    // ---- ЮЛ: РОВД ----
    case 'select-lrovd': { S.selectedLRovdIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedLRovdIdx)); break; }
    case 'create-lrovd': { const l=curLegal(); if(!l)return;
      l.rovdRecords.push({rovd:D.rovdLegalList[0],state:'',stateDate:'',caseNo:'',employee:'',reason:''});
      S.selectedLRovdIdx=l.rovdRecords.length-1; S.legalScreen='lrovd-edit'; render(); break; }
    case 'delete-lrovd': { const l=curLegal(); if(!l||!l.rovdRecords.length)return;
      confirmDlg('Удалить выбранную запись РОВД?',()=>{ l.rovdRecords.splice(S.selectedLRovdIdx,1);
        S.selectedLRovdIdx=Math.max(0,S.selectedLRovdIdx-1); render(); toast('Запись РОВД удалена','del'); }); break; }
    case 'back-lrovd': S.legalScreen='lrovd'; render(); break;
    case 'save-lrovd': { const l=curLegal(); const r=l&&(l.rovdRecords||[])[S.selectedLRovdIdx]; if(!r)return;
      readFields($('#content'),'data-lrfield',r); toast('Сведения РОВД сохранены','check'); break; }
    // ---- ЮЛ: проверки ----
    case 'select-lcheck': { S.selectedLCheckIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedLCheckIdx)); break; }
    case 'create-lcheck': { const l=curLegal(); if(!l)return;
      l.checks.push({kind:D.legalCheckKinds[0],type:'ПЛАНОВАЯ',date:fmtDate(new Date()),inspector:'',remarks:'',notes:'',controlDate:'',decisionDate:'',results:[]});
      S.selectedLCheckIdx=l.checks.length-1; S.legalScreen='lcheck-edit'; render(); break; }
    case 'delete-lcheck': { const l=curLegal(); if(!l||!l.checks.length)return;
      confirmDlg('Удалить выбранную проверку?',()=>{ l.checks.splice(S.selectedLCheckIdx,1);
        S.selectedLCheckIdx=Math.max(0,S.selectedLCheckIdx-1); render(); toast('Проверка удалена','del'); }); break; }
    case 'back-lchecks': S.legalScreen='lchecks'; render(); break;
    case 'save-lcheck': { const l=curLegal(); const c=l&&(l.checks||[])[S.selectedLCheckIdx]; if(!c)return;
      readFields($('#content'),'data-lcfield',c);
      c.results=$$('.sel[data-lresult-idx]',$('#content')).map(s=>s.dataset.value);
      toast('Проверка сохранена','check'); break; }
    case 'add-lcheck-result': { const l=curLegal(); const c=l&&(l.checks||[])[S.selectedLCheckIdx]; if(!c)return;
      readFields($('#content'),'data-lcfield',c);
      c.results=$$('.sel[data-lresult-idx]',$('#content')).map(s=>s.dataset.value);
      c.results.push(D.legalCheckResults[0]); render(); break; }
    case 'del-lcheck-result': { const l=curLegal(); const c=l&&(l.checks||[])[S.selectedLCheckIdx]; if(!c)return;
      readFields($('#content'),'data-lcfield',c);
      c.results=$$('.sel[data-lresult-idx]',$('#content')).map(s=>s.dataset.value);
      c.results.splice(+el.dataset.idx,1); render(); break; }
    // ---- ЮЛ: печать ----
    case 'close-lprint': clearTempActive(); $('#modalRoot').innerHTML=''; break;
    case 'lprint-overlay': if(e.target===el){ clearTempActive(); $('#modalRoot').innerHTML=''; } break;
    case 'do-lprint': {
      const idx=+($('input[name="lprintform"]:checked')||{}).value||0;
      clearTempActive(); $('#modalRoot').innerHTML='';
      toast('Формирование печатной формы: '+D.legalPrintForms[idx],'print');
      setTimeout(()=>{try{window.print();}catch(_){}},300); break; }
    case 'back-legal-card': S.legalScreen='card'; render(); break;
    case 'delete-legal-cur': case 'delete-legal-cur-db': {
      const l=curLegal(); if(!l)return;
      const msg=a==='delete-legal-cur-db'? `Удалить запись «${l.name}» из базы данных безвозвратно?` : `Удалить запись «${l.name}»?`;
      confirmDlg(msg,()=>{ S.legals=S.legals.filter(x=>x.id!==l.id); S.legalResults=S.legalResults.filter(x=>x.id!==l.id);
        S.selectedLegalId=null; S.legalScreen='list'; S.legalCreating=false; render();
        toast(a==='delete-legal-cur-db'?'Запись удалена из БД':'Запись удалена','del'); }); break; }
    // ---- ЮЛ: сотрудники ----
    case 'emp-filter': S.empFilter=el.dataset.val; render(); break;
    case 'select-lemp': { S.selectedLEmpIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedLEmpIdx)); break; }
    case 'create-lemp': { const l=curLegal(); if(!l)return;
      l.employees.push({fio:'',type:'Сотрудник',role:D.empRoles[0],head:false,position:'',phone:'',hireNo:'',hireDate:'',
        fireNo:'',fireDate:'',licNo:'',licSeries:'',licIssue:'',licEnd:'',prevOrg:'',prevPos:'',prevFireDate:'',working:true});
      S.selectedLEmpIdx=l.employees.length-1; S.legalScreen='lemployee-edit'; render(); break; }
    case 'delete-lemp': { const l=curLegal(); if(!l||!l.employees.length)return;
      confirmDlg('Удалить сотрудника?',()=>{ l.employees.splice(S.selectedLEmpIdx,1);
        S.selectedLEmpIdx=Math.max(0,S.selectedLEmpIdx-1); render(); toast('Сотрудник удалён','del'); }); break; }
    case 'back-lemps': S.legalScreen='lemployees'; render(); break;
    case 'save-lemp': { const l=curLegal(); const e=l&&(l.employees||[])[S.selectedLEmpIdx]; if(!e)return;
      readFields($('#content'),'data-lefield',e); e.working=!e.fireDate; toast('Данные сотрудника сохранены','check'); break; }
    case 'lemp-as-person': legalEmpPickDlg(); break;
    // ---- ЮЛ: охранные объекты ----
    case 'obj-filter': S.objFilter=el.dataset.val; render(); break;
    case 'select-lobj': { S.selectedLObjIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedLObjIdx)); break; }
    case 'create-lobj': { const l=curLegal(); if(!l)return;
      l.guardObjects.push({state:'Учет',regNo:'',name:'',address:'',region:'',policeDept:'',senior:'',phone:'',contractNo:'',
        contractDate:'',kind:D.objectKinds[0],posts:'',weapons:'',note:'',inScheme:false,byContract:false,foreign:false,regime:''});
      S.selectedLObjIdx=l.guardObjects.length-1; S.legalScreen='lobject-edit'; render(); break; }
    case 'delete-lobj': { const l=curLegal(); if(!l||!l.guardObjects.length)return;
      confirmDlg('Удалить охранный объект?',()=>{ l.guardObjects.splice(S.selectedLObjIdx,1);
        S.selectedLObjIdx=Math.max(0,S.selectedLObjIdx-1); render(); toast('Объект удалён','del'); }); break; }
    case 'back-lobjs': S.legalScreen='lobjects'; render(); break;
    case 'save-lobj': { const l=curLegal(); const o=l&&(l.guardObjects||[])[S.selectedLObjIdx]; if(!o)return;
      readFields($('#content'),'data-lofield',o); toast('Объект сохранён','check'); break; }
    case 'open-obj-loc': openObjLocDlg(); break;
    case 'close-obj-loc': $('#modalRoot').innerHTML=''; break;
    case 'clear-obj-loc': { const o=curLegal()&&(curLegal().guardObjects||[])[S.selectedLObjIdx]; if(!o)return;
      o.region=''; o.policeDept=''; render(); toast('Расположение очищено','broom'); break; }
    case 'loc-reg': $$('#locReg .loc-item').forEach(x=>x.classList.toggle('hl',x===el)); break;
    case 'loc-dis': $$('#locDis .loc-item').forEach(x=>x.classList.toggle('hl',x===el)); break;
    case 'obj-loc-ok': { const l=curLegal(); const o=l&&(l.guardObjects||[])[S.selectedLObjIdx]; if(!o)return;
      const r=$('#locReg .loc-item.hl'), d=$('#locDis .loc-item.hl');
      if(r)o.region=r.textContent; if(d)o.policeDept=d.textContent;
      $('#modalRoot').innerHTML=''; render(); toast('Расположение выбрано','check'); break; }
    // ---- ЮЛ: командировки ----
    case 'select-ltrip': { S.selectedLTripIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedLTripIdx)); break; }
    case 'create-ltrip': { const l=curLegal(); if(!l)return;
      l.trips.push({contractNo:'',contractDate:'',org:'',dest:'',startDate:'',endDate:'',orderNo:'',orderDate:'',employees:[],weapons:'',note:''});
      S.selectedLTripIdx=l.trips.length-1; S.legalScreen='ltrip-edit'; render(); break; }
    case 'delete-ltrip': { const l=curLegal(); if(!l||!l.trips.length)return;
      confirmDlg('Удалить командировку?',()=>{ l.trips.splice(S.selectedLTripIdx,1);
        S.selectedLTripIdx=Math.max(0,S.selectedLTripIdx-1); render(); toast('Командировка удалена','del'); }); break; }
    case 'back-ltrips': S.legalScreen='ltrips'; render(); break;
    case 'save-ltrip': { const l=curLegal(); const t=l&&(l.trips||[])[S.selectedLTripIdx]; if(!t)return;
      readFields($('#content'),'data-ltfield',t); toast('Командировка сохранена','check'); break; }
    case 'ltrip-weapons': legalTripWeaponsDlg(); break;
    case 'open-emp-pick': openEmpPickDlg(); break;
    case 'close-emp-pick': $('#modalRoot').innerHTML=''; break;
    case 'emp-pick-item': $$('.emppick-list .loc-item').forEach(x=>x.classList.toggle('hl',x===el)); break;
    case 'emp-pick-ok': { const l=curLegal(); const t=l&&(l.trips||[])[S.selectedLTripIdx]; if(!t)return;
      const selEl=$('.emppick-list .loc-item.hl');
      if(selEl){ if(!t.employees)t.employees=[]; if(!t.employees.includes(selEl.dataset.val))t.employees.push(selEl.dataset.val); }
      $('#modalRoot').innerHTML=''; render(); toast(selEl?'Сотрудник добавлен':'Сотрудник не выбран', selEl?'check':'warn'); break; }
    // ---- ЮЛ: спецсредства ----
    case 'select-lspec': { S.selectedLSpecIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedLSpecIdx)); break; }
    case 'create-lspec': { const l=curLegal(); if(!l)return;
      l.specialMeans.push({name:D.specialMeans[0],count:''});
      S.selectedLSpecIdx=l.specialMeans.length-1; S.legalScreen='lspecial-edit'; render(); break; }
    case 'delete-lspec': { const l=curLegal(); if(!l||!l.specialMeans.length)return;
      confirmDlg('Удалить спецсредство?',()=>{ l.specialMeans.splice(S.selectedLSpecIdx,1);
        S.selectedLSpecIdx=Math.max(0,S.selectedLSpecIdx-1); render(); toast('Спецсредство удалено','del'); }); break; }
    case 'back-lspecs': S.legalScreen='lspecial'; render(); break;
    case 'save-lspec': { const l=curLegal(); const s=l&&(l.specialMeans||[])[S.selectedLSpecIdx]; if(!s)return;
      readFields($('#content'),'data-lsfield',s); infoDlg('Данные успешно сохранены.'); break; }
    // ---- Оружие владельца (ЮЛ / иностранцы) ----
    case 'select-lweapon': case 'select-fweapon': { const pfx=a==='select-lweapon'?'lw':'fw'; const c=WCFG[pfx];
      S[c.idx]=+el.dataset.idx; $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S[c.idx])); break; }
    case 'lweapon-state': case 'fweapon-state': { const pfx=a==='lweapon-state'?'lw':'fw'; const c=WCFG[pfx];
      if(el.dataset.idx!==undefined)S[c.idx]=+el.dataset.idx;
      if(pfx==='lw')S.legalScreen=c.st; else S.foreignScreen=c.st; render(); break; }
    case 'back-lweapons': S.legalScreen='lguns'; render(); break;
    case 'back-fweapons': S.foreignScreen='fweapons'; render(); break;
    case 'save-lweapon-state': case 'save-fweapon-state': { const pfx=a==='save-lweapon-state'?'lw':'fw'; const c=WCFG[pfx];
      const owner=pfx==='lw'?curLegal():curForeigner(); const w=owner&&(owner[c.arr]||[])[S[c.idx]]; if(!w)return;
      readFields($('#content'),c.attr,w); infoDlg('Данные успешно сохранены.'); break; }
    // ---- Иностранцы ----
    case 'open-fsearch': openForeignerSearch(); break;
    case 'close-fsearch': closeSearch(); break;
    case 'fsearch-overlay': if(e.target===el)closeSearch(); break;
    case 'do-fsearch': doForeignerSearch(); break;
    case 'fsearch-reset': { $$('input.inp',$('#modalRoot')).forEach(i=>i.value=''); toast('Поля сброшены','info'); break; }
    case 'fsearch-simple': { $$('.adv-row',$('#modalRoot')).forEach(r=>r.style.display='none'); break; }
    case 'fsearch-addfields': { $$('.adv-row',$('#modalRoot')).forEach(r=>r.style.display=''); break; }
    case 'toggle-fsearch-body': { const b=$('#fsearchBody'); const hid=b.style.display==='none';
      b.style.display=hid?'':'none'; el.innerHTML=hid?I.chevD:I.chevU; break; }
    case 'farch-mode': { S.foreignArchiveMode=el.dataset.val==='1'; S.foreignResults=S.foreigners.filter(f=>f.archived===S.foreignArchiveMode);
      S.selectedForeignerId=null; render(); break; }
    case 'fdocs-filter': { S.fdocsFilter=el.dataset.val; render(); break; }
    case 'select-foreigner': { S.selectedForeignerId=+el.dataset.id;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.id===S.selectedForeignerId)); break; }
    case 'create-foreigner': { newForeignerCache=newForeigner(); S.foreignCreating=true; S.foreignScreen='card'; S.lastForeignPa='fdocs'; render(); break; }
    case 'edit-foreigner-btn': if(S.selectedForeignerId){ S.foreignScreen='card'; S.foreignCreating=false; S.lastForeignPa='fdocs'; render(); } break;
    case 'delete-foreigner': case 'delete-foreigner-cur': { const f=curForeigner()||getForeigner(S.selectedForeignerId); if(!f)return;
      confirmDlg('Удалить запись?',()=>{ S.foreigners=S.foreigners.filter(x=>x.id!==f.id);
        S.foreignResults=S.foreignResults.filter(x=>x.id!==f.id); S.selectedForeignerId=null; S.foreignScreen='list';
        render(); toast('Запись удалена','del'); }); break; }
    case 'delete-foreigner-db': case 'delete-foreigner-cur-db': { const f=curForeigner()||getForeigner(S.selectedForeignerId); if(!f)return;
      confirmDlg('Удалить запись из БД безвозвратно?',()=>{ S.foreigners=S.foreigners.filter(x=>x.id!==f.id);
        S.foreignResults=S.foreignResults.filter(x=>x.id!==f.id); S.selectedForeignerId=null; S.foreignScreen='list';
        render(); toast('Запись удалена из БД','del'); }); break; }
    case 'restore-foreigner': { const f=getForeigner(S.selectedForeignerId); if(!f)return;
      f.archived=false; S.foreignResults=S.foreigners.filter(x=>x.archived===S.foreignArchiveMode); render(); toast('Запись восстановлена','restore'); break; }
    case 'save-foreigner': { const f=curForeigner(); if(!f)return; readFields($('#content'),'data-ffield',f);
      if(f.archived&&f.archiveInfo)readFields($('#content'),'data-ainfo',f.archiveInfo);
      if(S.foreignCreating){ S.foreigners.push(f); S.foreignCreating=false; S.selectedForeignerId=f.id; newForeignerCache=null; }
      toast('Данные сохранены','check'); break; }
    case 'back-foreigners': S.foreignScreen='list'; S.foreignCreating=false; render(); break;
    case 'back-foreigner-card': S.foreignScreen='card'; render(); break;
    case 'fpaction': { const pa=el.dataset.pa; const f=curForeigner(); if(!f)return;
      S.lastForeignPa=pa;
      if(pa==='fgun'){ S.foreignScreen='fweapons'; S.selectedFWeaponIdx=0; render(); }
      else if(pa==='fdocs'){ S.appsContext='foreign'; S.appsScreen='list'; S.selectedAppIdx=0; S.appTab='docs'; S.foreignScreen='fdocslist'; render(); }
      else if(pa==='ftoarchive'){ el.classList.add('active','temp-active');
        openArchiveDlg(f,()=>{ f.archived=true; S.foreignScreen='list'; S.foreignResults=S.foreignResults.filter(x=>x.id!==f.id);
          S.selectedForeignerId=null; clearTempActive(); render(); toast('Запись перенесена в архив','archive'); }); }
      else if(pa==='ffromarchive'){ el.classList.add('active','temp-active');
        confirmDlg('Действительно перевести запись в Активное состояние?',()=>{ f.archived=false; S.foreignScreen='list';
          S.foreignResults=S.foreignResults.filter(x=>x.id!==f.id); S.selectedForeignerId=null; clearTempActive();
          render(); toast('Запись переведена в активное состояние','restore'); },{noLabel:'Отмена'}); }
      break; }
    case 'archive-cancel': clearTempActive(); $('#modalRoot').innerHTML=''; break;
    // ---- Частные охранники ----
    case 'open-gsearch': openGuardSearch(); break;
    case 'close-gsearch': closeSearch(); break;
    case 'gsearch-overlay': if(e.target===el)closeSearch(); break;
    case 'do-gsearch': doGuardSearch(); break;
    case 'gsearch-reset': { $$('input.inp',$('#modalRoot')).forEach(i=>i.value=''); toast('Поля сброшены','info'); break; }
    case 'gsearch-simple': { $$('.adv-row',$('#modalRoot')).forEach(r=>r.style.display='none'); break; }
    case 'gsearch-addfields': { $$('.adv-row',$('#modalRoot')).forEach(r=>r.style.display=''); break; }
    case 'toggle-gsearch-body': { const b=$('#gsearchBody'); const hid=b.style.display==='none';
      b.style.display=hid?'':'none'; el.innerHTML=hid?I.chevD:I.chevU; break; }
    case 'garch-mode': { S.guardArchiveMode=el.dataset.val==='1'; S.guardResults=S.guards.filter(g=>g.archived===S.guardArchiveMode);
      S.selectedGuardId=null; render(); break; }
    case 'select-guard': { S.selectedGuardId=+el.dataset.id;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.id===S.selectedGuardId)); break; }
    case 'create-guard': { newGuardCache=newGuard(); S.guardCreating=true; S.guardScreen='card'; S.guardTab='docs'; S.lastGuardPa='gdocs'; render(); break; }
    case 'edit-guard-btn': if(S.selectedGuardId){ S.guardScreen='card'; S.guardCreating=false; S.guardTab='docs'; S.lastGuardPa='gdocs'; render(); } break;
    case 'delete-guard': case 'delete-guard-cur': { const g=curGuard()||getGuard(S.selectedGuardId); if(!g)return;
      confirmDlg('Удалить запись?',()=>{ S.guards=S.guards.filter(x=>x.id!==g.id);
        S.guardResults=S.guardResults.filter(x=>x.id!==g.id); S.selectedGuardId=null; S.guardScreen='list';
        render(); toast('Запись удалена','del'); }); break; }
    case 'delete-guard-db': case 'delete-guard-cur-db': { const g=curGuard()||getGuard(S.selectedGuardId); if(!g)return;
      confirmDlg('Удалить запись из БД безвозвратно?',()=>{ S.guards=S.guards.filter(x=>x.id!==g.id);
        S.guardResults=S.guardResults.filter(x=>x.id!==g.id); S.selectedGuardId=null; S.guardScreen='list';
        render(); toast('Запись удалена из БД','del'); }); break; }
    case 'save-guard': { const g=curGuard(); if(!g)return; readFields($('#content'),'data-gfield',g);
      if(!g.documents)g.documents=[{}]; readFields($('#content'),'data-gdocfield',g.documents[0]);
      if(g.archived&&g.archiveInfo)readFields($('#content'),'data-ainfo',g.archiveInfo);
      if(S.guardCreating){ S.guards.push(g); S.guardCreating=false; S.selectedGuardId=g.id; newGuardCache=null; }
      toast('Данные сохранены','check'); break; }
    case 'back-guards': S.guardScreen='list'; S.guardCreating=false; render(); break;
    case 'back-guard-card': S.guardScreen='card'; render(); break;
    case 'gtabs': S.guardTab=el.dataset.gt; render(); break;
    case 'gpaction': { const pa=el.dataset.pa; const g=curGuard(); if(!g)return;
      S.lastGuardPa=pa;
      if(pa==='gdocs'){ S.appsContext='guard'; S.appsScreen='list'; S.selectedAppIdx=0; S.appTab='docs'; S.guardScreen='gdocslist'; render(); }
      else if(pa==='gtraining'){ S.guardScreen='trainings'; S.selectedTrainingIdx=0; render(); }
      else if(pa==='gexam'){ S.guardScreen='exams'; S.selectedExamIdx=0; render(); }
      else if(pa==='gcert'){ S.guardScreen='certs'; S.selectedCertIdx=0; render(); }
      else if(pa==='gtoarchive'){ el.classList.add('active','temp-active');
        openArchiveDlg(g,()=>{ g.archived=true; S.guardScreen='list'; S.guardResults=S.guardResults.filter(x=>x.id!==g.id);
          S.selectedGuardId=null; clearTempActive(); render(); toast('Запись перенесена в архив','archive'); }); }
      else if(pa==='gfromarchive'){ el.classList.add('active','temp-active');
        confirmDlg('Действительно перевести запись в Активное состояние?',()=>{ g.archived=false; S.guardScreen='list';
          S.guardResults=S.guardResults.filter(x=>x.id!==g.id); S.selectedGuardId=null; clearTempActive();
          render(); toast('Запись переведена в активное состояние','restore'); },{noLabel:'Отмена'}); }
      break; }
    // обучение
    case 'select-training': { S.selectedTrainingIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedTrainingIdx)); break; }
    case 'create-training': { const g=curGuard(); if(!g)return; if(!g.trainings)g.trainings=[];
      g.trainings.push({nou:'',category:D.trainingCategories[0],start:'',end:''});
      S.selectedTrainingIdx=g.trainings.length-1; S.guardScreen='training-edit'; S.nouPanelOpen=false; S.nouFilter=''; render(); break; }
    case 'delete-training': { const g=curGuard(); if(!g||!g.trainings.length)return;
      confirmDlg('Удалить запись об обучении?',()=>{ g.trainings.splice(S.selectedTrainingIdx,1);
        S.selectedTrainingIdx=Math.max(0,S.selectedTrainingIdx-1); render(); toast('Запись удалена','del'); }); break; }
    case 'back-trainings': S.guardScreen='trainings'; render(); break;
    case 'save-training': { const g=curGuard(); const t=g&&(g.trainings||[])[S.selectedTrainingIdx]; if(!t)return;
      readFields($('#content'),'data-tfield',t); toast('Данные сохранены','check'); break; }
    case 'nou-lookup': { S.nouPanelOpen=!S.nouPanelOpen; const w=$('#nouPanelWrap'); if(w)w.innerHTML=S.nouPanelOpen?nouPanelHtml():''; break; }
    case 'nou-pick': { S.nouSel=el.dataset.val; $$('.nou-item').forEach(n=>n.classList.toggle('hl',n===el));
      const inp=$('#content [data-tfield="nou"]')||$('#content [data-cfield="nou"]'); if(inp)inp.value=el.dataset.val; break; }
    case 'nou-choose': { const inp=$('#content [data-tfield="nou"]')||$('#content [data-cfield="nou"]'); if(inp&&S.nouSel)inp.value=S.nouSel;
      S.nouPanelOpen=false; const w=$('#nouPanelWrap'); if(w)w.innerHTML=''; break; }
    // экзамены
    case 'select-exam': { S.selectedExamIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedExamIdx)); break; }
    case 'create-exam': { const g=curGuard(); if(!g)return; if(!g.exams)g.exams=[];
      const lastNou=(g.trainings&&g.trainings.length)?g.trainings[g.trainings.length-1].nou:'';
      g.exams.push({nou:lastNou,date:'',category:D.examCategories[2],result:D.examResults[0]});
      S.selectedExamIdx=g.exams.length-1; S.guardScreen='exam-edit'; render(); break; }
    case 'delete-exam': { const g=curGuard(); if(!g||!g.exams.length)return;
      confirmDlg('Удалить запись об экзамене?',()=>{ g.exams.splice(S.selectedExamIdx,1);
        S.selectedExamIdx=Math.max(0,S.selectedExamIdx-1); render(); toast('Запись удалена','del'); }); break; }
    case 'back-exams': S.guardScreen='exams'; render(); break;
    case 'save-exam': { const g=curGuard(); const ex=g&&(g.exams||[])[S.selectedExamIdx]; if(!ex)return;
      readFields($('#content'),'data-efield',ex); toast('Данные сохранены','check'); break; }
    // свидетельства
    case 'select-cert': { S.selectedCertIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedCertIdx)); break; }
    case 'create-cert': { const g=curGuard(); if(!g)return; if(!g.certificates)g.certificates=[];
      const lastNou=(g.trainings&&g.trainings.length)?g.trainings[g.trainings.length-1].nou:'';
      g.certificates.push({nou:lastNou,series:'',number:'',date:'',note:''});
      S.selectedCertIdx=g.certificates.length-1; S.guardScreen='cert-edit'; S.nouPanelOpen=false; S.nouFilter=''; render(); break; }
    case 'delete-cert': { const g=curGuard(); if(!g||!g.certificates.length)return;
      confirmDlg('Удалить свидетельство?',()=>{ g.certificates.splice(S.selectedCertIdx,1);
        S.selectedCertIdx=Math.max(0,S.selectedCertIdx-1); render(); toast('Свидетельство удалено','del'); }); break; }
    case 'back-certs': S.guardScreen='certs'; render(); break;
    case 'select-person-cert': { S.selectedCertIdx=+el.dataset.idx;
      $$('#personCertsTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedCertIdx)); break; }
    case 'create-person-cert': personCertDlg(-1); break;
    case 'edit-person-cert': personCertDlg(S.selectedCertIdx); break;
    case 'delete-person-cert': { const p=curPerson(); if(!p||!(p.certificates||[]).length){ toast('Свидетельств нет','warn'); break; }
      confirmDlg('Удалить свидетельство?',()=>{ p.certificates.splice(S.selectedCertIdx,1);
        S.selectedCertIdx=Math.max(0,S.selectedCertIdx-1); render(); toast('Свидетельство удалено','del'); }); break; }
    case 'save-person-cert': personCertDlg(S.selectedCertIdx); break;
    case 'save-cert': { const g=curGuard(); const c=g&&(g.certificates||[])[S.selectedCertIdx]; if(!c)return;
      readFields($('#content'),'data-cfield',c); toast('Данные сохранены','check'); break; }
    // ФОИВ охранника
    case 'open-guard-ic': openGuardIcDlg(); break;
    case 'close-guard-ic': $('#modalRoot').innerHTML=''; break;
    case 'gic-all': $$('#modalRoot [data-gic]').forEach(c=>c.checked=true); break;
    case 'gic-none': $$('#modalRoot [data-gic]').forEach(c=>c.checked=false); break;
    case 'gic-send': { const app=getApp(); if(!app){ $('#modalRoot').innerHTML=''; return; }
      const chosen=[];
      $$('#modalRoot [data-gic]').forEach(c=>{ if(!c.checked)return; const k=c.dataset.gic;
        chosen.push(k[0]==='f'? D.foivServices[+k.slice(1)] : D.internalSystems[+k.slice(1)]); });
      const now=fmtDate(new Date())+' в '+new Date().toTimeString().slice(0,8);
      chosen.forEach(c=>{ const entry={provider:c.provider,region:'',date:now,executor:'DVV114_OPER',status:'Отправлен',action:''};
        if(c.provider==='ФМС'){ entry.status='Получен ответ';
          entry.response=[{param:'Статус документа',value:'301 - Не действителен'},
            {param:'Причина недействительности',value:'604 - Числится в розыске'},
            {param:'Недействителен с',value:'04.07.2009'}]; }
        app.foiv.push(entry); });
      $('#modalRoot').innerHTML=''; S.respOpen=-1; render();
      toast(chosen.length?('Запросы отправлены: '+chosen.length):'Центры не выбраны', chosen.length?'check':'warn'); break; }
    case 'toggle-resp': { const fi=+el.dataset.fi; S.respOpen=(S.respOpen===fi?-1:fi); render(); break; }
    // ---- Заявления ----
    case 'select-app': { S.selectedAppIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedAppIdx)); break; }
    case 'create-app': case 'create-petition': case 'create-guard-app': { const apps=curApps(); const ctx=S.appsContext;
      const legal=ctx==='legal', foreign=ctx==='foreign', guard=ctx==='guard';
      if(foreign){ S.foreignScreen='fapps'; } if(guard){ S.guardScreen='gapps'; }
      apps.push({id:Date.now(),createdBy:S.user||'lrr',personId:(legal||foreign||guard)?undefined:(S.selectedId||1),
        legalId:legal?S.selectedLegalId:undefined, foreignerId:foreign?S.selectedForeignerId:undefined, guardId:guard?S.selectedGuardId:undefined,
        blankType:guard?'Удостоверение':(legal||foreign)?'Лицензия':'Разрешение',docNo:'',appealDate:fmtDate(new Date()),
        essence:legal?'(ЛПР) Лицензия на приобретение оружия (патронов) на территории РФ':foreign?'(ЛПИ) Лицензия на приобретение иностранным гражданином одной единицы гражданского оружия':guard?'(А,Б) Удостоверение частного охранника':D.essences[0],
        actionType:foreign?'Получение лицензии на приобретение иностранным гражданином одной единицы гражданского оружия':guard?'Получение':'',reissueReason:'',
        result:'На рассмотрении',stateDate:'',ovdd:foreign?'УЛРР ГУОООП МВД России':guard?'ГУОООП МВД':D.ovddList[0],ticketIssued:false,acceptedBy:'',
        prevDoc:{type:'',number:'',series:'',issueDate:''},docs:[],foiv:[],gisRequests:[],
        payment:{uin:'',accId:'',accStatus:'Начисление не выставлено',sendDate:'',accName:guard?'Сбор за выдачу удостоверения':'Сбор за выдачу лицензии',accSum:'',payStatus:'Нет данных',paySum:'0 руб. 00 коп.',debt:'0 руб. 00 коп.'}});
      S.selectedAppIdx=apps.length-1; S.appsScreen='edit'; S.appTab='docs'; render(); break; }
    case 'create-guard-ud': { S.appsContext='guard'; S.guardScreen='gapps'; const apps=curApps();
      let app=getApp();
      if(!app){ apps.push({id:Date.now(),createdBy:S.user||'lrr',guardId:S.selectedGuardId,blankType:'Удостоверение',docNo:'',appealDate:fmtDate(new Date()),
        essence:'(А,Б) Удостоверение частного охранника',actionType:'Получение',reissueReason:'',result:'На рассмотрении',stateDate:'',ovdd:'ГУОООП МВД',ticketIssued:false,acceptedBy:'',
        prevDoc:{type:'',number:'',series:'',issueDate:''},docs:[],foiv:[],gisRequests:[],
        payment:{uin:'',accId:'',accStatus:'Начисление не выставлено',sendDate:'',accName:'Сбор за выдачу лицензии',accSum:'',payStatus:'Нет данных',paySum:'0 руб. 00 коп.',debt:'0 руб. 00 коп.'}});
        S.selectedAppIdx=apps.length-1; app=getApp(); }
      if(!app.docs)app.docs=[];
      let idx=app.docs.findIndex(d=>d.docKind==='Удостоверение');
      if(idx<0){ app.docs.push({docType:'УДОСТОВЕРЕНИЕ', desc:'(А,Б) Удостоверение частного охранника', series:'', number:'', date:'', state:'ВЫДАНО',
        docKind:'Удостоверение', seriesBlank:'А,Б', noBlank:'007854', issueDate:'15.07.2014', validUntil:'15.07.2019',
        licType:'(А,Б) Удостоверение частного охранника', action:'Получение удостоверения частного охранника', licState:'ВЫДАНО', transDate:'15.07.2014'});
        idx=app.docs.length-1; }
      S.selectedLicIdx=idx; S.appsScreen='ud'; render(); break; }
    /* ---- инкремент 33: вкладки карточек (заявление / лицензия / ЮЛ / охранник / ФЛ) ---- */
    case 'add-person-actlic': { const p=curPerson(); if(!p)return; (p.activityLicenses=p.activityLicenses||[])
      .push({no:'',type:D.licTypes[0],date:todayStr(),status:'Действует'}); render(); toast('Лицензия добавлена','create'); break; }
    case 'del-person-actlic': { const p=curPerson(); if(!p||!(p.activityLicenses||[]).length){toast('Лицензий нет','warn');break;}
      confirmDlg('Удалить лицензию?',()=>{ p.activityLicenses.pop(); render(); toast('Лицензия удалена','del'); }); break; }
    case 'add-guard-actlic': { const g=curGuard(); if(!g)return; (g.activityLicenses=g.activityLicenses||[])
      .push({no:'',type:D.licTypes[0],date:todayStr(),status:'Действует'}); S.guardTab='actlic'; render(); toast('Лицензия добавлена','create'); break; }
    case 'del-guard-actlic': { const g=curGuard(); if(!g||!(g.activityLicenses||[]).length){toast('Лицензий нет','warn');break;}
      confirmDlg('Удалить лицензию?',()=>{ g.activityLicenses.pop(); render(); toast('Лицензия удалена','del'); }); break; }
    case 'upload-guard-photo': { const g=curGuard(); if(!g)return;
      const inp=document.createElement('input'); inp.type='file'; inp.accept='image/*';
      inp.onchange=()=>{ const f=inp.files&&inp.files[0]; if(!f)return;
        const rd=new FileReader(); rd.onload=()=>{ g.photo=rd.result; S.guardTab='photo'; render(); toast('Фото загружено','photo'); };
        rd.readAsDataURL(f); };
      inp.click(); break; }
    case 'add-legal-actlic': { const l=curLegal(); if(!l)return; (l.activityLicenses=l.activityLicenses||[])
      .push({no:'',type:D.licTypes[0],date:todayStr(),status:'Действует'}); S.legalTab='actlic'; render(); toast('Лицензия добавлена','create'); break; }
    case 'del-legal-actlic': { const l=curLegal(); if(!l||!(l.activityLicenses||[]).length){toast('Лицензий нет','warn');break;}
      confirmDlg('Удалить лицензию?',()=>{ l.activityLicenses.pop(); render(); toast('Лицензия удалена','del'); }); break; }
    case 'lsuspend': S.legalTab='actlic'; legalSuspendDlg(); break;
    case 'add-legal-founder': { const l=curLegal(); if(!l)return; (l.founders=l.founders||[])
      .push({fio:'',post:'',share:'',doc:''}); S.legalTab='founders'; render(); toast('Строка добавлена','create'); break; }
    case 'del-legal-founder': { const l=curLegal(); if(!l||!(l.founders||[]).length){toast('Учредителей нет','warn');break;}
      confirmDlg('Удалить учредителя?',()=>{ l.founders.pop(); render(); toast('Учредитель удалён','del'); }); break; }
    /* заявление */
    case 'add-app-service': { const a=getApp(); if(!a)return; (a.services=a.services||[])
      .push({name:'Консультация заявителя',date:todayStr(),emp:S.user,state:'Выполнена'}); render(); toast('Услуга добавлена','create'); break; }
    case 'del-app-service': { const a=getApp(); if(!a||!(a.services||[]).length){toast('Записей нет','warn');break;}
      confirmDlg('Удалить запись?',()=>{ a.services.pop(); render(); toast('Запись удалена','del'); }); break; }
    case 'link-app-award': { const a=getApp(); const src=(D.awardSearchResults||[])[0];
      if(!a||!src)return; (a.awards=a.awards||[]).push({fio:(src.lastName||'')+' '+(src.firstName||''),
        birth:src.birthDate||'',docNo:src.docNo||'',awardDate:src.awardDate||'',weapon:src.model||''});
      render(); toast('Награда связана с заявлением','check'); break; }
    case 'regen-app-card': { const a=getApp(); if(!a)return;
      a.cardNo='К-'+(a.docNo||'000'); a.cardDate=todayStr(); render(); toast('Карточка сформирована: '+a.cardNo,'check'); break; }
    case 'print-app-card': toast('Карточка выведена на печать','print'); break;
    case 'create-refusal': { const a=getApp(); if(!a)return;
      formDlg('Основание отказа',[
        {k:'reason',label:'Основание отказа',type:'select',options:['Не предоставлены обязательные документы',
          'Истёк срок действия медицинской справки','Не пройдена проверка знаний правил оборота оружия',
          'Наличие неснятой судимости'],value:'Не предоставлены обязательные документы',req:true},
        {k:'date',label:'Дата отказа',type:'date',value:todayStr(),req:true},
        {k:'emp',label:'Сотрудник',value:S.user,req:true},
        {k:'comment',label:'Комментарий',type:'textarea',value:''}
      ],v=>{ const aa=getApp(); (aa.refusals=aa.refusals||[]).push({reason:v.reason,date:v.date,emp:v.emp,comment:v.comment});
        aa.result='Отказано'; render(); toast('Отказ зарегистрирован','check'); }); break; }
    case 'delete-refusal': { const a=getApp(); if(!a||!(a.refusals||[]).length){toast('Отказов нет','warn');break;}
      confirmDlg('Удалить отказ?',()=>{ a.refusals.pop(); render(); toast('Отказ удалён','del'); }); break; }
    /* лицензия: оружие / транспорт / ввоз */
    case 'lic-types': licWeaponTypesDlg(); break;
    case 'lic-weapon-add': { const ap=getApp(); const lc=ap&&ap.docs&&ap.docs[S.selectedLicIdx]; if(!lc)return;
      (lc.weaponList=lc.weaponList||[]).push({kind:D.weaponKinds[0],model:'',series:'',number:''}); render();
      toast('Единица оружия добавлена','create'); break; }
    case 'lic-weapon-del': { const ap=getApp(); const lc=ap&&ap.docs&&ap.docs[S.selectedLicIdx];
      if(!lc||!(lc.weaponList||[]).length){ toast('Список пуст','warn'); break; }
      confirmDlg('Удалить единицу оружия?',()=>{ lc.weaponList.pop(); render(); toast('Удалено','del'); }); break; }
    case 'add-lic-transport': { const ap=getApp(); const lc=ap&&ap.docs&&ap.docs[S.selectedLicIdx]; if(!lc)return;
      (lc.transport=lc.transport||[]).push({kind:'Автомобиль',brand:'',plate:'',driver:'',route:''}); render(); toast('Транспорт добавлен','create'); break; }
    case 'del-lic-transport': { const ap=getApp(); const lc=ap&&ap.docs&&ap.docs[S.selectedLicIdx];
      if(!lc||!(lc.transport||[]).length){ toast('Список пуст','warn'); break; }
      confirmDlg('Удалить транспорт?',()=>{ lc.transport.pop(); render(); toast('Удалено','del'); }); break; }
    case 'add-lic-import': { const ap=getApp(); const lc=ap&&ap.docs&&ap.docs[S.selectedLicIdx]; if(!lc)return;
      (lc.imports=lc.imports||[]).push({date:todayStr(),supplier:'',country:'',model:'',count:'1'}); render(); toast('Строка ввоза добавлена','create'); break; }
    case 'del-lic-import': { const ap=getApp(); const lc=ap&&ap.docs&&ap.docs[S.selectedLicIdx];
      if(!lc||!(lc.imports||[]).length){ toast('Список пуст','warn'); break; }
      confirmDlg('Удалить запись?',()=>{ lc.imports.pop(); render(); toast('Удалено','del'); }); break; }
    /* выбор ФЛ / оружие командировки */
    case 'emp-pick-search': { S.empPickQuery=(($('#empPickQuery')||{}).value||''); legalEmpPickDlg(); break; }
    case 'emp-pick-person': { const l=curLegal(); const p=getPerson(+el.dataset.id);
      if(!l||!p)return; (l.employees=l.employees||[]).push({personId:p.id,fio:(p.lastName||'')+' '+(p.firstName||'')+' '+(p.middleName||''),
        post:'Охранник',date:todayStr()});
      S.empPickQuery=''; closeModal(); S.legalTab='actlic'; render();
      toast('Сотрудник добавлен: '+p.lastName,'check'); break; }
    case 'prevdoc-pick': { const r=(D.licenseRegistry||[])[+el.dataset.idx]; const a=getApp();
      if(r&&a){ a.prevDoc={type:r.type,number:r.no,series:'',issueDate:r.issueDate}; }
      closeModal(); render(); toast('Предыдущий документ выбран: '+((r&&r.no)||''),'check'); break; }
    case 'save-ud': { const app=getApp(); const ud=app&&(app.docs||[])[S.selectedLicIdx]; if(!ud)return;
      readFields($('#content'),'data-udfield',ud); ud.state=ud.licState; toast('Данные сохранены','check'); break; }
    case 'back-ud': S.appsScreen='list'; render(); break;
    case 'delete-ud': { const app=getApp(); if(!app||!app.docs)return;
      confirmDlg('Удалить удостоверение?',()=>{ app.docs.splice(S.selectedLicIdx,1); S.appsScreen='list'; render(); toast('Удостоверение удалено','del'); }); break; }
    case 'edit-app-btn': { if(curApps().length){ S.appsScreen='edit'; S.appTab='docs'; render(); } break; }
    case 'delete-app': { const apps=curApps(); if(!apps.length)return;
      confirmDlg('Удалить выбранное заявление?',()=>{ apps.splice(S.selectedAppIdx,1); S.selectedAppIdx=Math.max(0,S.selectedAppIdx-1); render(); toast('Заявление удалено','del'); }); break; }
    case 'delete-app-cur': { const apps=curApps(); confirmDlg('Удалить заявление?',()=>{ apps.splice(S.selectedAppIdx,1); S.selectedAppIdx=Math.max(0,S.selectedAppIdx-1); S.appsScreen='list'; render(); toast('Заявление удалено','del'); }); break; }
    case 'back-apps': S.appsScreen='list'; render(); break;
    case 'save-app': saveApp(); break;
    case 'print-app': toast('Печать заявления…','print'); setTimeout(()=>{try{window.print();}catch(_){}},300); break;
    case 'apptab': S.appTab=el.dataset.at; render(); break;
    case 'open-foiv': S.appsScreen='foiv'; render(); break;
    case 'open-payments': S.appsScreen='payments'; render(); break;
    case 'back-app-edit': S.appsScreen='edit'; render(); break;
    case 'app-presented-docs': appPresentedDocsDlg(); break;
    case 'blank-link': { const bl=el.dataset.blank;
      if(bl==='Просмотр бланков'){ S.formsScreen='view'; S.selectedBlankIdx=0; render(); }
      else if(bl==='Постановка на учет'){ S.formsScreen='register'; S.selectedRegIdx=0; render(); }
      else if(bl==='Выдача в нижестоящую организацию'){ S.formsScreen='transfer'; S.selectedTransIdx=0; render(); }
      else if(bl==='Списание'){ S.formsScreen='writeoff'; S.selectedWriteoffIdx=0; render(); }
      else if(bl==='Прием от нижестоящей организации'){ S.formsScreen='accept'; S.selectedAcceptIdx=0; render(); }
      else if(bl==='Снятие с учета'){ S.formsScreen='deregister'; S.selectedDeregIdx=0; render(); }
      else if(bl==='Уничтожение'){ S.formsScreen='destroy'; S.selectedDestroyIdx=0; render(); }
      else toast('«'+bl+'» — раздел не найден','warn'); break; }
    case 'forms-back': S.formsScreen='menu'; render(); break;
    // ---- Просмотр бланков ----
    case 'select-blank': { S.selectedBlankIdx=+el.dataset.idx;
      $$('#blanksTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedBlankIdx)); break; }
    case 'view-blank-btn': openBlankViewDlg(S.selectedBlankIdx); break;
    case 'blank-ops-btn': openBlankOpsDlg(S.selectedBlankIdx); break;
    case 'close-blank-view': case 'close-blank-ops': $('#modalRoot').innerHTML=''; break;
    case 'blank-details': { const m=$('#bvMore'); if(m)m.style.display=m.style.display==='none'?'':'none'; break; }
    case 'blank-ops-dlg': openBlankOpsDlg(+el.dataset.idx); break;
    // ---- Постановка на учет ----
    case 'select-reg': { S.selectedRegIdx=+el.dataset.idx;
      $$('#regTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedRegIdx)); break; }
    case 'create-reg': { S.blankRegister.push({docNo:'123',docDate:todayStr(),powerNo:'456',powerDate:daysAgo(2),signedBy:'ИВАНОВ И.И.',
      receiveDate:daysAgo(0),requestNo:'789',confirmDate:daysAgo(3),totalCount:'476',execDate:todayStr(),
      ops:[{blankType:D.blankTypes[0],series:'ЛПЗ',numFrom:'0000025',numTo:'0000500',price:'25',count:'476'}],locked:false});
      S.selectedRegIdx=S.blankRegister.length-1; S.selectedOpIdx=0; S.regCreating=true; S.formsScreen='register-edit'; render(); break; }
    case 'view-reg': S.selectedOpIdx=0; S.regCreating=false; S.formsScreen='register-edit'; render(); break;
    case 'delete-reg': { if(!S.blankRegister.length)return;
      confirmDlg('Удалить документ постановки на учет?',()=>{ S.blankRegister.splice(S.selectedRegIdx,1);
        S.selectedRegIdx=Math.max(0,S.selectedRegIdx-1); render(); toast('Документ удален','del'); }); break; }
    case 'reg-save': { const r=S.blankRegister[S.selectedRegIdx]; if(!r)return;
      readFields($('.bdoc-body'),'data-rfield',r); toast('Данные сохранены','check'); break; }
    case 'reg-post': { const r=S.blankRegister[S.selectedRegIdx]; if(!r)return;
      readFields($('.bdoc-body'),'data-rfield',r); r.locked=true; toast('Бланки поставлены на учет','check'); break; }
    case 'reg-cancel': S.formsScreen='register'; S.regCreating=false; render(); break;
    case 'reg-sum': { const r=S.blankRegister[S.selectedRegIdx]; if(!r)return;
      const sum=r.ops.reduce((a,o)=>a+(parseInt(o.count)||0),0); r.totalCount=String(sum);
      const inp=$('.bdoc-body [data-rfield="totalCount"]'); if(inp)inp.value=r.totalCount; toast('Количество суммировано: '+sum,'info'); break; }
    // ---- Передача в нижестоящее подразделение ----
    case 'select-trans': { S.selectedTransIdx=+el.dataset.idx;
      $$('#transTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedTransIdx)); break; }
    case 'create-trans': { S.blankTransfer.push({from:'ГУООП МВД',to:D.blankUnits[0],powerNo:'ЛС 123',powerDate:todayStr(),signedBy:'Петров П.П.',
      totalCount:'100',ops:[{blankType:D.blankTypes[1],series:'ЛКО',numFrom:'0000001',numTo:'0000100',price:'30',count:'100'}],locked:false});
      S.selectedTransIdx=S.blankTransfer.length-1; S.selectedOpIdx=0; S.transCreating=true; S.formsScreen='transfer-edit'; render(); break; }
    case 'view-trans': S.selectedOpIdx=0; S.transCreating=false; S.formsScreen='transfer-edit'; render(); break;
    case 'delete-trans': { if(!S.blankTransfer.length)return;
      confirmDlg('Удалить документ передачи?',()=>{ S.blankTransfer.splice(S.selectedTransIdx,1);
        S.selectedTransIdx=Math.max(0,S.selectedTransIdx-1); render(); toast('Документ удален','del'); }); break; }
    case 'trans-save': { const t=S.blankTransfer[S.selectedTransIdx]; if(!t)return;
      readFields($('.bdoc-body'),'data-trfield',t); toast('Данные сохранены','check'); break; }
    case 'trans-issue': { const t=S.blankTransfer[S.selectedTransIdx]; if(!t)return;
      readFields($('.bdoc-body'),'data-trfield',t); t.locked=true; toast('Бланки выданы в нижестоящую организацию','check'); break; }
    case 'trans-cancel': S.formsScreen='transfer'; S.transCreating=false; render(); break;
    case 'trans-sum': { const t=S.blankTransfer[S.selectedTransIdx]; if(!t)return;
      const sum=t.ops.reduce((a,o)=>a+(parseInt(o.count)||0),0); t.totalCount=String(sum);
      const inp=$('.bdoc-body [data-trfield="totalCount"]'); if(inp)inp.value=t.totalCount; toast('Количество суммировано: '+sum,'info'); break; }
    // ---- Операции (строки бланков) ----
    case 'select-op': { S.selectedOpIdx=+el.dataset.idx;
      $$('.ops-grid tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedOpIdx)); break; }
    case 'op-add': { const ops=curOps(el.dataset.opctx); if(!ops)return;
      ops.push({blankType:D.blankTypes[0],series:'',numFrom:'',numTo:'',price:'',count:''});
      S.selectedOpIdx=ops.length-1; render(); break; }
    case 'op-del': { const ops=curOps(el.dataset.opctx); if(!ops||!ops.length)return;
      ops.splice(S.selectedOpIdx,1); S.selectedOpIdx=Math.max(0,S.selectedOpIdx-1); render(); break; }
    case 'op-fill': { const ctx=el.dataset.opctx; const ops=curOps(ctx); if(!ops||!ops.length)return;
      const o=ops[S.selectedOpIdx]||ops[0];
      const total=ctx==='reg'?(S.blankRegister[S.selectedRegIdx]||{}).totalCount:(S.blankTransfer[S.selectedTransIdx]||{}).totalCount;
      const from=parseInt(o.numFrom), cnt=parseInt(total)||parseInt(o.count);
      if(!isNaN(from)&&cnt){ o.count=String(cnt); o.numTo=String(from+cnt-1).padStart((o.numFrom||'').length||7,'0'); render(); toast('Диапазон заполнен','check'); }
      else toast('Укажите «Номер с» и общее количество','warn'); break; }
    // ---- Списание ----
    case 'select-writeoff': { S.selectedWriteoffIdx=+el.dataset.idx;
      $$('#writeoffTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedWriteoffIdx)); break; }
    case 'create-writeoff': { S.blankWriteoff.push({docNo:'412',docDate:todayStr(),trustee:'ИВАНОВ И.И.',totalCount:'100',
      ops:[{blankType:'(ЛПР) Лицензия на приобретение оружия (патронов) на территории РФ',series:'ЛПР',numFrom:'0000001',numTo:'0000100',price:'25',count:'100'}],locked:false});
      S.selectedWriteoffIdx=S.blankWriteoff.length-1; S.selectedOpIdx=0; S.formsScreen='writeoff-edit'; render(); break; }
    case 'view-writeoff': S.selectedOpIdx=0; S.formsScreen='writeoff-edit'; render(); break;
    case 'delete-writeoff': { if(!S.blankWriteoff.length)return;
      confirmDlg('Удалить документ списания?',()=>{ S.blankWriteoff.splice(S.selectedWriteoffIdx,1);
        S.selectedWriteoffIdx=Math.max(0,S.selectedWriteoffIdx-1); render(); toast('Документ удален','del'); }); break; }
    case 'writeoff-save': { const w=S.blankWriteoff[S.selectedWriteoffIdx]; if(!w)return;
      readFields($('.bdoc-body'),'data-wfield',w); toast('Данные сохранены','check'); break; }
    case 'writeoff-post': { const w=S.blankWriteoff[S.selectedWriteoffIdx]; if(!w)return;
      readFields($('.bdoc-body'),'data-wfield',w); w.locked=true; toast('Бланки списаны','check'); break; }
    case 'writeoff-cancel': S.formsScreen='writeoff'; render(); break;
    case 'select-blankmove': { const k=el.dataset.kind, mv=BLANK_MOVES[k]; S[mv.idx]=+el.dataset.idx;
      $$('#blankmoveTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S[mv.idx])); break; }
    case 'create-blankmove': { const k=el.dataset.kind, mv=BLANK_MOVES[k]; if(!S[mv.arr])S[mv.arr]=[];
      const rec=JSON.parse(JSON.stringify(mv.create)); rec.docDate=todayStr();
      S[mv.arr].push(rec); S[mv.idx]=S[mv.arr].length-1; S.selectedOpIdx=0; S.formsScreen=k+'-edit'; render();
      toast('Создан документ','create'); break; }
    case 'view-blankmove': { const k=el.dataset.kind, mv=BLANK_MOVES[k];
      if(!(S[mv.arr]||[]).length){ toast('Документов нет','warn'); break; }
      S.selectedOpIdx=0; S.formsScreen=k+'-edit'; render(); break; }
    case 'edit-blankmove': { const k=el.dataset.kind; S.selectedOpIdx=0; S.formsScreen=k+'-edit'; render(); break; }
    case 'delete-blankmove': { const k=el.dataset.kind, mv=BLANK_MOVES[k], arr=S[mv.arr]||[];
      if(!arr.length){ toast('Документов нет','warn'); break; }
      confirmDlg('Удалить документ?',()=>{ arr.splice(S[mv.idx],1); S[mv.idx]=Math.max(0,S[mv.idx]-1);
        render(); toast('Документ удален','del'); }); break; }
    case 'blankmove-save': { const k=el.dataset.kind, mv=BLANK_MOVES[k], w=(S[mv.arr]||[])[S[mv.idx]]; if(!w)return;
      readFields($('.bdoc-body'),'data-bmfield',w); toast('Данные сохранены','check'); break; }
    case 'blankmove-post': { const k=el.dataset.kind, mv=BLANK_MOVES[k], w=(S[mv.arr]||[])[S[mv.idx]]; if(!w)return;
      readFields($('.bdoc-body'),'data-bmfield',w); w.locked=true; S.formsScreen=k; render();
      toast(mv.postMsg,'check'); break; }
    case 'blankmove-cancel': { const k=el.dataset.kind; S.formsScreen=k; render(); break; }
    case 'blankmove-sum': { const k=el.dataset.kind, mv=BLANK_MOVES[k], w=(S[mv.arr]||[])[S[mv.idx]]; if(!w)return;
      const sum=w.ops.reduce((a,o)=>a+(parseInt(o.count)||0),0); w.totalCount=String(sum);
      const inp=$('.bdoc-body [data-bmfield="totalCount"]'); if(inp)inp.value=w.totalCount;
      toast('Количество суммировано: '+sum,'info'); break; }
    case 'writeoff-sum': { const w=S.blankWriteoff[S.selectedWriteoffIdx]; if(!w)return;
      const sum=w.ops.reduce((a,o)=>a+(parseInt(o.count)||0),0); w.totalCount=String(sum);
      const inp=$('.bdoc-body [data-wfield="totalCount"]'); if(inp)inp.value=w.totalCount; toast('Количество суммировано: '+sum,'info'); break; }
    // ---- Модуль наградного оружия ----
    case 'award-enter': S.awardMode=true; S.awardTab='input'; S.awardScreen='home'; S.awardSearched=false; render(); break;
    case 'award-exit': S.awardMode=false; S.tab='home'; render(); break;
    case 'award-help': awardHelpDlg(); break;
    case 'award-tab': S.awardTab=el.dataset.atab; if(S.awardTab==='input')S.awardScreen='list'; render(); break;
    case 'award-stab': S.awardSearchTab=el.dataset.stab; render(); break;
    case 'select-award': { S.selectedAwardIdx=+el.dataset.idx;
      $$('#awardTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedAwardIdx)); break; }
    case 'create-award': { S.awardPersons.push(Object.assign({},D.awardCardSeed));
      S.selectedAwardIdx=S.awardPersons.length-1; S.awardScreen='card'; S.awardCreating=true; render(); break; }
    case 'edit-award-btn': {
      if(S.awardTab==='search'&&S.awardSearched){ const r=D.awardSearchResults[S.selectedAwardSearchIdx];
        if(!r){ toast('Выберите запись','warn'); return; }
        let idx=S.awardPersons.findIndex(p=>String(p.code).replace(/\s/g,'')===String(r.code).replace(/\s/g,''));
        if(idx<0){ S.awardPersons.push({code:r.code,lastName:r.lastName,firstName:r.firstName,middleName:r.middleName,birthDate:r.birthDate,
          docNo:r.docNo,docDate:r.awardDate,agency:S.awardAgency}); idx=S.awardPersons.length-1; }
        S.selectedAwardIdx=idx; S.awardTab='input'; S.awardScreen='card'; S.awardCreating=false; render(); }
      else if(S.awardPersons.length){ S.awardScreen='card'; S.awardCreating=false; render(); } break; }
    case 'delete-award': { if(!S.awardPersons.length)return;
      confirmDlg('Удалить награжденное лицо?',()=>{ S.awardPersons.splice(S.selectedAwardIdx,1);
        S.selectedAwardIdx=Math.max(0,S.selectedAwardIdx-1); render(); toast('Запись удалена','del'); }); break; }
    case 'award-save': { const p=S.awardPersons[S.selectedAwardIdx]; if(!p)return;
      readFields($('#content'),'data-awfield',p); toast('Данные сохранены','check'); break; }
    case 'award-card-exit': S.awardScreen='list'; S.awardCreating=false; render(); break;
    case 'award-do-search': S.awardSearched=true; S.selectedAwardSearchIdx=0; render(); toast('Найдено: 1564','check'); break;
    case 'award-search-reset': S.awardAgency='ФСБ РОССИИ'; S.awardSearched=false; render(); toast('Поля сброшены','info'); break;
    case 'award-export': toast('Экспорт данных…','print'); break;
    case 'select-award-search': { S.selectedAwardSearchIdx=+el.dataset.idx;
      $$('#awardSearchTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedAwardSearchIdx)); break; }
    // ---- Отчеты / Обмен данными АРМ (инкр. 15) ----
    case 'award-rtab': S.awardReportTab=el.dataset.rtab; render(); break;
    case 'award-etab': toast('Импорт данных — выполните импорт','info'); break;
    case 'award-report-search': { const root=$('#content');
      const f=($('[data-rfield="from"]',root)||{}).value, t=($('[data-rfield="to"]',root)||{}).value;
      if(f)S.awardReportFrom=f; if(t)S.awardReportTo=t;
      S.awardReportSearched=true; S.selectedAwardReportIdx=0; render(); toast('Найдено: 1564','check'); break; }
    case 'award-report-reset': S.awardReportFrom=''; S.awardReportTo=''; S.awardReportSearched=false; render();
      toast('Поля сброшены','info'); break;
    case 'select-award-report': { S.selectedAwardReportIdx=+el.dataset.idx;
      $$('#awardReportTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedAwardReportIdx)); break; }
    case 'award-alt-run': { S.awAltSearched=true; S.selectedAwardSearchIdx=0; render();
      const kind=el.dataset.kind; const data=(D.awardSearchResults||[]);
      toast(data.length?('Найдено записей: '+data.length):'Данные не найдены', data.length?'check':'warn'); break; }
    case 'award-alt-reset': { S.awAltValues={}; S.awAltSearched=false; render(); toast('Поля сброшены','info'); break; }
    case 'award-do-import': S.awardImported=true; render(); toast('Импорт выполнен','check'); break;
    // ---- Реестр охранных объектов ----
    case 'select-object': { S.selectedObjIdx=+el.dataset.idx;
      $$('#objectsTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedObjIdx)); break; }
    case 'obj-ownership': S.objectsOwnership=el.dataset.val; S.selectedObjIdx=0; render(); break;
    case 'open-object-search': openObjectSearch(); break;
    case 'obj-do-search': { const root=$('#modalRoot'); const f=S.objFilters;
      const a=($('[data-objfield="addr"]',root)||{}).value||'';
      const o=($('[data-objfield="obj"]',root)||{}).value||'';
      const l=($('[data-objfield="legal"]',root)||{}).value||'';
      S.objFilters={legal:l,obj:o,region:f.region,addr:a}; S.selectedObjIdx=0;
      $('#modalRoot').innerHTML=''; render();
      const n=D.securityObjects.filter(x=>{const m=(v,q)=>!q||(v||'').toLowerCase().includes(q.toLowerCase());
        return m(x.legal,l)&&m(x.obj,o)&&m(x.region,f.region)&&m(x.addr,a);}).length;
      toast(n?('Найдено записей: '+n):'Данные не найдены', n?'check':'warn'); break; }
    case 'obj-search-reset': $$('#modalRoot [data-objfield]').forEach(i=>i.value='');
      S.objFilters={legal:'',obj:'',region:'',addr:''}; $('#modalRoot').innerHTML=''; render(); toast('Поля сброшены','info'); break;
    case 'obj-search-adv': { const root=$('#modalRoot');
      if(!$('#objAdvBlock',root)){
        const blk=document.createElement('div'); blk.id='objAdvBlock'; blk.className='adv-block';
        blk.innerHTML=`<div class="srow"><div class="lbl">Вид объекта</div>${sel('objAdvKind',D.objectKinds,'Все','','')}</div>
          <div class="srow"><div class="lbl">Вид собственности</div>${sel('objAdvOwn',['Все','Частная','Государственная'],'Все','','')}</div>
          <div class="srow"><div class="lbl">Район</div><input class="inp" data-objfield="region" placeholder="Центральный"></div>
          <div class="srow"><div class="lbl">Телефон</div><input class="inp" data-objfield="phone"></div>`;
        ($('#searchBody',root)||root).appendChild(blk);
      }
      toast('Добавлены дополнительные поля поиска','check'); break; }
    // ---- Реестр лицензий ----
    case 'select-licreg': { S.selectedLicRegIdx=+el.dataset.idx;
      $$('#licRegTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedLicRegIdx)); break; }
    case 'open-licreg-search': openLicRegistrySearch(); break;
    case 'lic-stab': { const st=el.dataset.stab;
      $$('#modalRoot .lic-stab').forEach(e=>e.classList.toggle('active',e.dataset.stab===st));
      S.licSearchAdv=(st==='adv'); const body=$('#modalRoot .dlg-body');
      if(body){ const ex=$('#licAdvBlock',body);
        if(st==='adv'&&!ex){
          const blk=document.createElement('div'); blk.id='licAdvBlock'; blk.className='adv-block';
          blk.innerHTML=`<div class="srow"><div class="lbl">Владелец лицензии</div><input class="inp" data-licfield="owner"></div>
            <div class="srow"><div class="lbl">Подразделение</div>${sel('licAdvDept',D.units||['ЦЛРР'] ,'Все','','')}</div>
            <div class="srow"><div class="lbl">Вид деятельности</div>${sel('licAdvType',D.licTypes,'Все','','')}</div>
            <div class="srow"><div class="lbl">Дата изменения</div>${dateField('licAdvChange',S.licenseFrom).replace('data-field="licAdvChange"','data-licfield="change"')}</div>`;
          body.insertBefore(blk,body.lastElementChild);
        } else if(st!=='adv'&&ex) ex.remove();
      }
      toast(st==='adv'?'Режим «Расширенный» включён':'Режим «Поиск»','info'); break; }
    case 'lic-do-search': { const root=$('#modalRoot');
      const no=(($('[data-licfield="no"]',root)||{}).value||'').trim();
      const st=getSelVal('licStatusSel',root), tp=getSelVal('licTypeSel',root);
      const f=(($('[data-licfield="from"]',root)||{}).value||''), t=(($('[data-licfield="to"]',root)||{}).value||'');
      if(f)S.licenseFrom=f; if(t)S.licenseTo=t;
      const noF=S.licenseFrom?'03.09.2013':''; // демо: период применяется к датам выдачи
      S.licenseStatus=st||'Все'; S.licenseTypeFilter=tp||'Все'; S.licenseNo=no; S.licensesSearched=true; S.selectedLicRegIdx=0;
      $('#modalRoot').innerHTML=''; render();
      const n=D.licenseRegistry.filter(x=>(!no||x.no.includes(no))&&(S.licenseTypeFilter==='Все'||x.type===S.licenseTypeFilter)
        &&(S.licenseStatus==='Все'||x.status===S.licenseStatus)).length;
      toast(n?('Найдено лицензий: '+n):'Данные не найдены', n?'check':'warn'); break; }
    case 'lic-search-reset': S.licenseStatus='Все'; S.licenseTypeFilter='Все'; S.licenseNo=''; S.licenseFrom=''; S.licenseTo='';
      S.licensesSearched=false; $('#modalRoot').innerHTML=''; render(); toast('Поля сброшены','info'); break;
    case 'lic-search-save': toast('Сохраненный поиск сохранен','save'); break;
    // ---- Приложения: меню + АРМ Руководителя ----
    case 'app-menu-link': { const id=el.dataset.link;
      if(id==='manager'){ S.appsMenuScreen='manager'; S.managerReport=''; render(); toast('Открыт АРМ Руководителя','info'); }
      else if(id==='common'){ S.appsMenuScreen='common'; S.commonReqIdx=0; render(); }
      else if(id==='epgu'){ S.appsMenuScreen='epgu'; S.epguTab='apps'; render(); }
      else if(id==='gosres'){ S.appsMenuScreen='gosres'; S.gosresLogged=false; render(); }
      else if(id==='users'){ S.appsMenuScreen='users'; S.usersScreen='list'; S.userIdx=0; render(); }
      else toast('Раздел не найден','warn');
      break; }
    case 'mgr-report': { const root=$('#content');
      const f=($('[data-mgrfield="from"]',root)||{}).value, t=($('[data-mgrfield="to"]',root)||{}).value;
      if(f)S.managerFrom=f; if(t)S.managerTo=t;
      S.managerReport=D.managerReports[+el.dataset.idx]; render(); toast('Отчет построен','check'); break; }
    case 'mgr-report-back': S.managerReport=''; render(); break;
    case 'app-side': { S.section=el.dataset.section; S.tab='input';
      S.screen='list'; S.appsContext='global'; S.appsMenuScreen='menu'; S.personCerts=false;
      if(S.section==='legal'){ S.legalScreen='list'; S.legalResults=snapFirst(S.legals.filter(x=>x.archived===S.legalArchiveMode)); S.legalSearched=true; S.page.legal=1; }
      if(S.section==='foreign'){ S.foreignScreen='list'; S.foreignCreating=false;
        S.foreignResults=snapFirst(S.foreigners.filter(x=>x.archived===S.foreignArchiveMode)); S.page.foreign=1; }
      if(S.section==='guards'){ S.guardScreen='list'; S.guardCreating=false;
        S.guardResults=snapFirst(S.guards.filter(x=>x.archived===S.guardArchiveMode)); S.page.guards=1; }
      if(S.section==='forms'){ S.formsScreen='menu'; }
      if(S.section==='persons'){ S.searched=true; S.page.persons=1;
        S.results=snapFirst(applyView(S.persons.filter(x=>x.archived===S.archiveMode))); }
      render(); break; }
    case 'apps-menu-back': S.appsMenuScreen='menu'; S.managerReport=''; S.epguEmpDlg=null; S.usersScreen='list'; render(); break;

    // ---- ЕПГУ (инкр. 16) ----
    case 'epgu-itab': S.epguTab=el.dataset.tab; render(); break;
    case 'select-epgu': { S.epguReqIdx=+el.dataset.idx;
      $$('#epguTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.epguReqIdx)); break; }
    case 'epgu-hide-done': S.epguHideDone=el.checked; render(); break;
    case 'epgu-apply': S.epguFilterApplied=true; render(); toast('Фильтр применен','check'); break;
    case 'epgu-clear': S.epguSearch=''; S.epguFilterApplied=false; render(); toast('Фильтр очищен','info'); break;
    case 'epgu-clear-search': S.epguSearch=''; render(); break;
    case 'epgu-open-search': { const v=prompt('Поиск по реестру заявок (номер, фамилия, подразделение):', S.epguSearch||'');
      if(v!==null){ S.epguSearch=v.trim(); render(); toast(v? 'Найдено записей: '+epguRowsFiltered().length:'Фильтр очищен', v?'check':'info'); } break; }
    case 'epgu-export': toast('Экспорт данных…','print'); break;
    case 'epgu-stat-tab': S.epguStatsTab=el.dataset.stab; render(); break;
    case 'epgu-stat-run': { const root=$('#content');
      const f=($('[data-epguper="from"]',root)||{}).value, t=($('[data-epguper="to"]',root)||{}).value;
      if(f)S.epguFrom=f; if(t)S.epguTo=t; S.epguStatDone=true; render(); toast('Отчет сформирован','check'); break; }
    case 'epgu-stat-export': toast('Экспорт в Excel…','print'); break;
    case 'open-epgu-card': S.epguCardTab='summary'; S.appsMenuScreen='epgu-card'; render(); break;
    case 'epgu-card-tab': S.epguCardTab=el.dataset.ctab; render(); break;
    case 'epgu-card-back': S.appsMenuScreen='epgu'; render(); break;
    case 'epgu-card-accept': { D.epguRequestCard.status='Принято ведомством'; render(); toast('Заявка принята ведомством','check'); break; }
    case 'epgu-card-refuse': { D.epguRequestCard.status='Отказано'; render(); toast('Заявка отклонена','del'); break; }
    case 'epgu-emp-cancel': S.epguEmpDlg=null; render(); break;
    case 'epgu-emp-save': { const root=$('#modalRoot');
      S.epguEmpDept=Math.max(0,D.epguDepartments.indexOf(getSelVal('epguEmpDept',$('#content'))));
      S.epguEmp=getSelVal('epguEmpSel',$('#content')); S.epguEmpDlg=null;
      if(S._empTarget!==undefined&&S._empTarget!==null){ D.commonRequests[S._empTarget].emp=S.epguEmp; D.commonRequests[S._empTarget].dept=D.epguDepartments[S.epguEmpDept]; S._empTarget=null; }
      render(); toast('Сотрудник выбран','check'); break; }
    // ---- Общий реестр заявок ----
    case 'select-common': { S.commonReqIdx=+el.dataset.idx;
      $$('#commonTable tbody tr').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.commonReqIdx)); break; }
    case 'common-kind': { S.commonKind=el.dataset.val; S.page.common=1;
      /* ЕПГУ и АИПС — переход в соответствующий реестр, «Все» — общий список */
      if(S.commonKind==='ЕПГУ'){ S.appsMenuScreen='epgu'; S.epguTab='apps'; render(); toast('Открыт реестр заявок с ЕПГУ','info'); return; }
      if(S.commonKind==='АИПС'){ S.appsContext='global'; S.appsScreen='list'; S.appsMenuScreen='apps'; S.selectedAppIdx=0; render(); toast('Открыт реестр заявок АИПС','info'); return; }
      render(); break; }
    case 'common-due': S.commonDue=el.dataset.val; render(); break;
    case 'common-only-mine': S.commonOnlyMine=el.checked; render(); break;
    case 'common-hide-done': S.commonHideDone=el.checked; render(); break;
    case 'common-apply': S.commonFilterApplied=true; S.page.common=1; render();
      toast('Фильтр применен. Записей: '+commonRowsFiltered().length,'check'); break;
    case 'common-clear': S.commonFilterApplied=false; S.commonSearch=''; S.commonKind='Все'; S.commonDue='Все';
      S.commonOnlyMine=false; S.commonHideDone=false; S.page.common=1; render(); toast('Фильтр очищен','info'); break;
    case 'common-open-search': { const inp=$('#commonSearchInp');
      if(inp){ inp.focus(); inp.select(); }
      toast('Введите условие в поле рядом с кнопкой «Поиск»','info'); break; }
    case 'common-export': { const cols=[['no','Номер заявки'],['date','Дата заявки'],['lastName','Фамилия'],
        ['firstName','Имя'],['middleName','Отчество'],['birthDate','Дата рождения'],['licType','Тип лицензии'],
        ['procedure','Процедура'],['status','Статус заявки'],['dept','Подразделение МВД']];
      exportRowsXls('Общий реестр заявок', cols, commonRowsFiltered(), 'common-requests.xls'); break; }
    case 'common-pick-emp': { S.epguEmpDlg=0; S.epguEmpDept=0; S.epguEmp=D.epguEmployees[0]; S._empTarget=+el.dataset.idx; render(); break; }
    case 'open-common-card': S.appsMenuScreen='common-card'; render(); break;
    case 'common-card-back': S.appsMenuScreen='common'; render(); break;
    case 'common-approve': { D.commonRequestCard.status='Удовлетворено'; D.commonRequests[S.commonReqIdx].status='Удовлетворено';
      render(); toast('Заявка удовлетворена','check'); break; }
    case 'common-refuse': { D.commonRequestCard.status='Отказано'; D.commonRequests[S.commonReqIdx].status='Отказано';
      render(); toast('Заявка отклонена','del'); break; }
    case 'common-to-aips': toast('Переход на первую заявку в АИПС','info'); break;
    case 'common-payments': { S._returnAppsMenu='common-card'; S.appsScreen='payments'; S.appsContext='global'; S.appsMenuScreen='apps';
      render(); toast('Начисления и платежи','money'); break; }
    case 'common-extreq': foivRequestsDlg(); break;
    case 'common-extreq-send': { const cs=(D.infoCenters||[]);
      const c=cs[+(($('#foivCenter')||{}).value||0)]||{short:'ФНС'};
      D.commonRequestCard.docs=D.commonRequestCard.docs||[];
      D.commonRequestCard.docs.push('Ответ '+c.short+' от '+todayStr());
      closeModal(); render(); toast('Запрос в '+c.short+' отправлен','check'); break; }
    // ---- Базовые ГИР ----
    case 'gosres-login': { const u=$('#gosresUser'), p=$('#gosresPass');
      if(u&&u.value.trim())S.gosresUser=u.value.trim(); if(p&&p.value)S.gosresPass=p.value;
      S.gosresLogged=true; render(); toast('Вход выполнен','check'); break; }
    case 'gosres-logout': S.gosresLogged=false; render(); break;

    // ---- Вкладка Поиск (инкр. 17) ----
    case 'search-section': S.searchSection=el.dataset.sec; S.searchFound=false; S.sqFilters={};
      if(S.searchSection!=='any-attrs')S.anyEntered=false; render(); break;
    case 'expired-run': { const root=$('#content');
      const d=$('[data-expdate="1"]',root); if(d&&d.value)S.expiredDate=d.value;
      S.searchFound=true; render(); toast('Найдено позиций: '+searchFoundCount(),'check'); break; }
    case 'search-export': toast('Экспорт данных…','print'); break;
    case 'wmatch': S.weaponOwnerMatch=el.dataset.val; break;
    case 'lmatch': S.licOwnerMatch=el.dataset.val; break;
    case 'pmatch': S.permOwnerMatch=el.dataset.val; break;
    case 'wosearch': S['weaponOwner'+el.dataset.wosearch[0].toUpperCase()+el.dataset.wosearch.slice(1)]=el.value; break;
    case 'crit-adv': { const row=el.closest('.crit-row'); if(!row)break;
      const panel=row.querySelector('.crit-panel');
      if(panel&&!row.querySelector('.crit-adv-block')){
        const blk=document.createElement('div'); blk.className='crit-adv-block';
        blk.innerHTML=`<div class="crit-line"><span class="crit-lab">Дата события</span>
            <input class="inp" id="critAdvFrom" placeholder="с дд.мм.гггг"><input class="inp" id="critAdvTo" placeholder="по дд.мм.гггг"></div>
          <div class="crit-line"><span class="crit-lab">Подразделение</span><input class="inp" id="critAdvUnit" placeholder="любое"></div>
          <div class="crit-line"><span class="crit-lab">Роль владельца</span>${sel('critAdvRole',['Все','Владелец','Арсенал','Оружейная комната'],'Все','','')}</div>
          <div class="crit-line"><span class="crit-lab">Только действующие</span>
            <label class="chk"><input type="checkbox" id="critAdvActive" checked>исключить снятые с учёта</label></div>`;
        panel.appendChild(blk);
      }
      const f=$('#critAdvFrom'), t=$('#critAdvTo');
      if(f&&!f.value)f.value=S.searchFrom||''; if(t&&!t.value)t.value=S.searchTo||'';
      toast('Добавлены дополнительные атрибуты поиска','check'); break; }
    case 'crit-run': {
      if(S.searchSection==='own-weapon'){ const root=$('#content');
        const no=$('[data-wosearch="no"]',root), sr=$('[data-wosearch="series"]',root);
        if(no)S.weaponOwnerNo=no.value; if(sr)S.weaponOwnerSeries=sr.value;
        if(!S.weaponOwnerNo.trim()&&!S.weaponOwnerSeries.trim()){ toast('Требуется указать хотя бы один параметр','warn'); break; }
        S.weaponOwnerCount=weaponOwnerList().length; S.weaponOwnerFound=true; render();
        toast('Найдено позиций: '+S.weaponOwnerCount, S.weaponOwnerCount?'check':'warn'); }
      else if(S.searchSection==='own-lic'){ const root=$('#content');
        const no=$('[data-losearch="no"]',root), sr=$('[data-losearch="series"]',root);
        if(no)S.licOwnerNo=no.value; if(sr)S.licOwnerSeries=sr.value;
        if(!S.licOwnerNo.trim()&&!S.licOwnerSeries.trim()){ toast('Требуется указать хотя бы один параметр','warn'); break; }
        S.licOwnerFound=true; render(); toast('Поиск выполнен','check'); }
      else if(S.searchSection==='own-perm'){ const root=$('#content');
        const no=$('[data-posearch="no"]',root), sr=$('[data-posearch="series"]',root);
        if(no)S.permOwnerNo=no.value; if(sr)S.permOwnerSeries=sr.value;
        if(!S.permOwnerNo.trim()&&!S.permOwnerSeries.trim()){ toast('Требуется указать хотя бы один параметр','warn'); break; }
        S.permOwnerFound=true; render(); toast('Поиск выполнен','check'); }
      else if(S.searchSection==='awards'){ const root=$('#content');
        const no=$('[data-aosearch="no"]',root), sr=$('[data-aosearch="series"]',root);
        if(no)S.awardOwnerNo=no.value; if(sr)S.awardOwnerSeries=sr.value;
        if(!S.awardOwnerNo.trim()&&!S.awardOwnerSeries.trim()){ toast('Требуется указать хотя бы один параметр','warn'); break; }
        S.awardOwnerFound=true; render();
        const n=$$('#searchTable tbody tr').length; toast('Найдено позиций: '+n, n?'check':'warn'); }
      else if(S.searchSection==='any-attrs'){ const root=$('#content');
        const v=$('[data-anysearch="value"]',root); if(v)S.anyValue=v.value;
        S.anyFound=true; render(); toast('Найдено позиций: 3','check'); }
      else { S.searchFound=true; render(); toast('Найдено позиций: '+searchFoundCount(),'check'); }
      break; }
    case 'crit-reset': {
      if(S.searchSection==='own-weapon'){ S.weaponOwnerFound=false; S.weaponOwnerNo=''; S.weaponOwnerSeries=''; }
      else if(S.searchSection==='own-lic'){ S.licOwnerFound=false; S.licOwnerNo=''; S.licOwnerSeries=''; }
      else if(S.searchSection==='own-perm'){ S.permOwnerFound=false; S.permOwnerNo=''; S.permOwnerSeries=''; }
      else if(S.searchSection==='awards'){ S.awardOwnerFound=false; S.awardOwnerNo=''; S.awardOwnerSeries=''; }
      else if(S.searchSection==='any-attrs'){ S.anyFound=false; S.anyValue=''; }
      else { S.searchFound=false; }
      render(); toast('Параметры сброшены','info'); break; }
    // ---- ГИР: поиск документов ----
    case 'gir-find': { const root=$('#content');
      const s=$('[data-gir="series"]',root), n=$('[data-gir="no"]',root);
      if(s)S.girSeries=s.value; if(n)S.girNo=n.value;
      S.girFound=true; render();
      const cnt=$$('#girTable tbody tr').length;
      toast(cnt?('Найдено позиций: '+cnt):'Данные не найдены', cnt?'check':'warn'); break; }

    // ---- Инкремент 18: наградное оружие, районы, дубликаты ----
    case 'amatch': S.awardOwnerMatch=el.dataset.val; break;
    case 'wr-addr': S.wrAddr=el.dataset.val; break;
    case 'wr-pick-region': S.wrDlg={kind:'region', avail:D.weaponRegions.filter(v=>S.wrRegions.indexOf(v)<0), chosen:S.wrRegions.slice()}; render(); break;
    case 'wr-pick-kind': S.wrDlg={kind:'weapon', avail:D.weaponTypes.filter(v=>S.wrKinds.indexOf(v)<0), chosen:S.wrKinds.slice()}; render(); break;
    case 'wr-cancel': S.wrDlg=null; render(); break;
    case 'mm-one': { const a=$('#mmAvail'); const idx=$$('#mmAvail option').filter(o=>o.selected).map(o=>+o.value);
      if(!idx.length){ toast('Выберите элемент в левом списке','warn'); break; }
      const vals=idx.map(i=>S.wrDlg.avail[i]);
      S.wrDlg.chosen=S.wrDlg.chosen.concat(vals);
      S.wrDlg.avail=S.wrDlg.avail.filter(v=>vals.indexOf(v)<0); render(); break; }
    case 'mm-all': { S.wrDlg.chosen=S.wrDlg.chosen.concat(S.wrDlg.avail); S.wrDlg.avail=[]; render(); break; }
    case 'mm-unone': { const idx=$$('#mmChosen option').filter(o=>o.selected).map(o=>+o.value);
      if(!idx.length){ toast('Выберите элемент в правом списке','warn'); break; }
      const vals=idx.map(i=>S.wrDlg.chosen[i]);
      S.wrDlg.avail=S.wrDlg.avail.concat(vals);
      S.wrDlg.chosen=S.wrDlg.chosen.filter(v=>vals.indexOf(v)<0); render(); break; }
    case 'mm-unall': { S.wrDlg.avail=S.wrDlg.avail.concat(S.wrDlg.chosen); S.wrDlg.chosen=[]; render(); break; }
    case 'wr-ok': { if(S.wrDlg.kind==='region')S.wrRegions=S.wrDlg.chosen.slice(); else S.wrKinds=S.wrDlg.chosen.slice();
      S.wrDlg=null; render(); toast('Критерии обновлены','check'); break; }
    case 'wr-run': { S.wrFound=true;
      S.wrRows=D.weaponRegionResult.filter(r=>S.wrKinds.indexOf(r.kind)>=0 && S.wrRegions.some(v=>v.toUpperCase()===String(r.region).toUpperCase()));
      render(); toast('Найдено позиций: '+S.wrRows.length, S.wrRows.length?'check':'warn'); break; }

    // ---- Инкремент 19: произвольные атрибуты / отчеты ----
    case 'any-enter': S.anyEntered=true; S.anyFound=false; render(); break;
    case 'any-toggle': { const id=el.dataset.gid; const n=D.anyAttrTree.find(t=>t.id===id)||{};
      if(n.children==='open'){ n.children='closed'; break; }
      const i=S.anyCollapsed.indexOf(id);
      if(i<0)S.anyCollapsed.push(id); else S.anyCollapsed.splice(i,1); render(); break; }
    case 'any-tree-more': { const roots=D.anyAttrTree.filter(n=>n.group&&n.depth===0).map(n=>n.id);
      if(!S.anyCollapsed)S.anyCollapsed=[];
      S.anyAllAttrs=!S.anyAllAttrs;
      S.anyCollapsed=S.anyAllAttrs?[]:roots.slice();
      render(); toast(S.anyAllAttrs?'Раскрыты все группы атрибутов':'Группы атрибутов свёрнуты','info'); break; }
    case 'any-clear-btn': S.anyChecked=[]; S.anyValues={}; S.anyFound=false; render(); toast('Атрибуты очищены','info'); break;
    case 'any-res-toggle': { const ri=el.dataset.ridx; S.anyResOpen[ri]=!S.anyResOpen[ri]; render(); break; }
    case 'any-run': { if(!S.anyChecked.length){ toast('Отметьте хотя бы один атрибут','warn'); break; }
      const vals=S.anyChecked.map(id=>(S.anyValues[id]||'').trim()).filter(Boolean);
      if(!vals.length){ toast('Укажите значение атрибута','warn'); break; }
      S.anyFound=true; S.anyResOpen={0:true}; render();
      toast('Найдено позиций: '+D.anyAttrResults.length,'check'); break; }
    // ---- Отчеты ----
    case 'report-section': S.reportSection=el.dataset.sec; S.subjBuilt=false; S.reportMode='interval';
      S.reportBuilt=false; S.subjEntered=false; render(); break;
    case 'report-mode': S.reportMode=el.dataset.mode; S.reportBuilt=false; render(); break;
    case 'report-build': { const root=$('#content');
      const f=$('[data-repfield="from"]',root), t=$('[data-repfield="to"]',root), d=$('[data-repfield="date"]',root);
      if(f)S.reportFrom=f.value; if(t)S.reportTo=t.value; if(d)S.reportDate=d.value;
      S.reportIdx=+(el.dataset.idx||0); S.reportBuilt=true; render();
      const tb=$('#reportTable');
      toast('Отчет сформирован: строк '+(tb?$$('#reportTable tbody tr').length:0),'check'); break; }
    case 'report-export': if($('#reportTable')) exportCroco('Отчет', '#reportTable','report.xls'); break;
    case 'report-print': if($('#reportTable')) printTable('Отчет', '#reportTable'); break;
    case 'subjects-enter': S.reportSection='subjects'; S.subjEntered=true; S.subjTab='ul'; S.subjBuilt=false; S.reportMode='interval'; render(); break;
    case 'subj-tab': S.subjTab=el.dataset.stab; S.subjBuilt=false;
      S.page.subjul=1; S.page.subjchop=1; S.page.subjchecks=1; render(); break;
    case 'subj-export': if($('#subjTable')) exportCroco('Субъекты контроля ЛРС', '#subjTable', 'subjects-lrs.xls'); break;
    case 'subj-print': if($('#subjTable')) printTable('Субъекты контроля ЛРС', '#subjTable'); break;
    case 'subj-build': { const root=$('#content'); const f=$('[data-subjfield="from"]',root);
      if(f&&f.value)S.subjFrom=f.value;
      S.subjBuilt=true; render(); toast('Отчет сформирован','check'); break; }
    case 'detach': toast('Окно отсоединено (демонстрация)','info'); break;
    case 'monitor-overlay': if(el===e.target){ S.monitorDlg=false; render(); } break;
    case 'archive-overlay': if(el===e.target){ S.archiveSearchOpen=false; $('#modalRoot').innerHTML=''; } break;
    case 'q-card-overlay': if(el===e.target){ S.queueCard=null; render(); } break;

    // ---- Инкремент 20: мониторинг ГУ ----
    case 'monitor-tab': S.monitorTab=el.dataset.mtab; render(); break;
    case 'monitor-pick-service': S.monitorDlg=true; render(); break;
    case 'monitor-pick': S.monitorService=D.monitorServices[+el.dataset.idx]; S.monitorDlg=false;
      S.monitorBuilt=false; render(); toast('Услуга выбрана','check'); break;
    case 'monitor-cancel': S.monitorDlg=false; render(); break;
    case 'monitor-build': { const root=$('#content');
      S.monitorYear=getSelVal('monYear',root)||S.monitorYear; S.monitorQuarter=getSelVal('monQuarter',root)||S.monitorQuarter;
      S.monitorBuilt=true; render();
      const rows=((D.monitorReport||{})[monitorYearKey('monitorReport')]||{})[monitorQuarterNum()]||[];
      toast('Отчет сформирован: услуг '+rows.length,'check'); break; }
    case 'monitor-prepare': { const root=$('#content');
      S.monitorYear=getSelVal('monYear',root)||S.monitorYear; S.monitorQuarter=getSelVal('monQuarter',root)||S.monitorQuarter;
      S.monitorPrepared=true; render();
      const rows=((D.monitorData||{})[monitorYearKey('monitorData')]||{})[monitorQuarterNum()]||[];
      toast('Данные подготовлены: подразделений '+rows.length,'check'); break; }
    case 'monitor-clear': S.monitorService=''; S.monitorBuilt=false; render(); break;
    case 'monitor-export': { const t=$('#monitorTable')?'#monitorTable':(S.monitorTab==='data'?'#monitorDataTable':'');
      if(t) exportCroco('Мониторинг качества ГУ', t, 'monitor-gosuslugi.xls');
      else toast('Сначала сформируйте отчет','warn'); break; }
    case 'monitor-print': { const t=$('#monitorTable')?'#monitorTable':(S.monitorTab==='data'?'#monitorDataTable':'');
      if(t) printTable('Мониторинг качества ГУ', t); else toast('Сначала сформируйте отчет','warn'); break; }
    // ---- Архив ----
    case 'archive-section': S.archiveSection=el.dataset.sec; render(); break;
    case 'archive-page': {
      const pg=parseInt(el.dataset.page,10)||1;
      if(el.dataset.sec==='docs') S.archiveDPage=pg; else S.archiveWPage=pg;
      render();
      const gw=document.querySelector('.archive-main .grid-wrap'); if(gw) gw.scrollTop=0;
      break; }
    case 'archive-sort': {
      const f=el.dataset.field;
      if(S.archiveWSort===f) S.archiveWSortDir=-S.archiveWSortDir; else { S.archiveWSort=f; S.archiveWSortDir=1; }
      S.archiveWPage=1; render(); break; }
    case 'archive-doc-mode': S.archiveDocsActive=el.dataset.val==='1'; S.archiveDPage=1; render(); break;
    case 'archive-open-search': S.archiveSearchOpen=true; $('#modalRoot').innerHTML=archiveSearchDlg(); break;
    case 'archive-close-search': S.archiveSearchOpen=false; $('#modalRoot').innerHTML=''; break;
    case 'archive-do-search': { const root=$('#modalRoot');
      if(S.archiveSection==='weapons'){
        const f={}; $$('[data-asearch]',root).forEach(i=>f[i.dataset.asearch]=i.value.trim());
        const n={}; $$('[data-afilter]').forEach(i=>n[i.dataset.afilter]=i.value);
        $$('[data-afilter]').forEach(i=>{ if(f[i.dataset.afilter]!==undefined) i.value=f[i.dataset.afilter]; });
        S.archiveWFilters={kind:'',system:'',series:f.series||'',no:f.no||'',year:f.year||'',model:f.model||'',note:f.note||''};
      } else {
        const f={}; $$('[data-adsearch]',root).forEach(i=>f[i.dataset.adsearch]=i.value.trim());
        S.archiveDFilters={doc:'',series:f.series||'',no:f.no||'',date:'',status:''};
      }
      $('#modalRoot').innerHTML=''; S.archiveSearchOpen=false; render();
      const rows=$$('#content tbody tr.row').length;
      toast(rows?('Найдено записей: '+rows):'Данные не найдены', rows?'check':'warn'); break; }
    case 'archive-reset-search': $$('#modalRoot [data-asearch], #modalRoot [data-adsearch]').forEach(i=>i.value='');
      S.archiveWFilters={kind:'',system:'',series:'',no:'',year:'',model:'',note:''};
      S.archiveDFilters={doc:'',series:'',no:'',date:'',status:''};
      $('#modalRoot').innerHTML=''; S.archiveSearchOpen=false; render(); toast('Поля сброшены','info'); break;
    // ---- Электронная очередь ----
    case 'queue-section': S.queueSection=el.dataset.sec; S.queueCard=null; render(); break;
    case 'q-search': toast('Поиск по расписанию — выберите территориальный орган','info'); break;
    case 'q-show-schedule': { const root=$('#content');
      const d=$('[data-qfield="date"]',root); if(d&&d.value)S.queueDate=d.value;
      render(); toast('Расписание на '+S.queueDate,'check'); break; }
    case 'q-select-slot': { S.queueSelSlot=el.dataset.slot;
      $$('#queueTable tbody tr').forEach(r=>r.classList.toggle('selected',r.dataset.slot===S.queueSelSlot)); break; }
    case 'q-edit-slot': { const t=el.dataset.slot;
      const base=S.queueAppointments[t];
      S.queueCard = base ? Object.assign({},base) :
        {code:String(12342+Object.keys(S.queueAppointments).length), service:D.queueServices[0],
         date:S.queueDate, time:t, lastName:'', firstName:'', middleName:'', email:'', phone:''};
      S.queueSelSlot=t; render(); break; }
    case 'q-save': if(!S.queueSelSlot){ toast('Выберите ячейку времени','warn'); break; }
      toast('Данные очереди сохранены','check'); break;
    case 'q-cancel': S.queueCard=null; S.queueSelSlot=null; render(); toast('Изменения отменены','info'); break;
    case 'q-change-status': { const sts=['Записан','Подтверждён','Обслужен','Не явился','Отменён'];
      formDlg('Смена статуса записи',[
        {k:'status',label:'Новый статус',type:'select',options:sts,
          value:(S.queueCard&&S.queueCard.status)||'Подтверждён',req:true},
        {k:'comment',label:'Комментарий',type:'textarea',value:''}
      ],v=>{ if(S.queueCard){ S.queueCard.status=v.status; S.queueCard.comment=v.comment; }
        S.queueStatus=(S.queueStatus||{}); if(S.queueSelSlot)S.queueStatus[S.queueSelSlot]=v.status;
        render(); toast('Статус изменён: '+v.status,'check'); }); break; }
    case 'q-card-ok': { const c=Object.assign({},S.queueCard);
      $$('[data-qcard]').forEach(i=>c[i.dataset.qcard]=i.value);
      S.queueAppointments[c.time]=c; S.queueCard=null; render(); toast('Заявитель записан','check'); break; }
    case 'q-card-cancel': S.queueCard=null; render(); break;
    case 'q-card-pick-service': { $$('[data-qcard]').forEach(i=>S.queueCard[i.dataset.qcard]=i.value);
      S.queueCard.service=D.queueServices[(D.queueServices.indexOf(S.queueCard.service)+1)%D.queueServices.length];
      render(); break; }
    case 'q-build': { const root=$('#content');
      S.qYear=getSelVal('qYear',root)||S.qYear; S.qMonth=getSelVal('qMonth',root)||S.qMonth;
      S.qFrom=getSelVal('qFrom',root)||S.qFrom; S.qTo=getSelVal('qTo',root)||S.qTo;
      S.qBreakFrom=getSelVal('qBreakFrom',root)||S.qBreakFrom; S.qBreakTo=getSelVal('qBreakTo',root)||S.qBreakTo;
      const hol=$('[data-qfield="holiday"]',root); if(hol&&hol.value)S.qHolDate=hol.value;
      S.qScheduleBuilt=true;
      // интервалы приёма попадают в очередь записи (слоты реально создаются)
      const days=qWorkDays();
      S.page.qcal=1;
      render();
      toast('Расписание сформировано: '+days.length+' дн.','check'); break; }
    case 'q-pick-day': { S.queueSection='record'; S.queueDate=el.dataset.date; render();
      toast('Выбран день приёма '+el.dataset.date,'info'); break; }
    case 'q-add-holiday': { const root=$('#content'); const d=$('[data-qfield="holiday"]',root);
      const v=d&&d.value; if(!v){ toast('Укажите дату','warn'); break; }
      if(!/^\d{2}\.\d{2}\.\d{4}$/.test(v)){ toast('Дата должна быть в формате дд.мм.гггг','warn'); break; }
      const y=v.slice(6);
      S.qHolyears=S.qHolyears||{}; S.qHolyears[y]=S.qHolyears[y]||[];
      if(S.qHolyears[y].indexOf(v)>=0){ toast('Дата уже в списке праздников','info'); break; }
      S.qHolyears[y].push(v); S.qHolyears[y].sort((a,b)=>qParse(a)-qParse(b));
      S.qScheduleBuilt=false; render(); toast('Праздничный день добавлен','check'); break; }
    case 'q-clear-holidays': S.qHolyears={}; S.qScheduleBuilt=false; render();
      toast('Список праздников очищен','info'); break;
    case 'q-refresh': render(); toast('Расписание обновлено','check'); break;
    case 'q-refresh-stats': { const root=$('#content'); const cnt=Object.keys(S.queueAppointments).length;
      S.qStatCount=cnt; render(); toast('Статистика обновлена','check'); break; }
    // ---- Инкремент 21: СЦУО ----
    case 'audit-tab': S.auditTab=el.dataset.atab; S.auditViewOpen=false; S.auditSubMenu=''; render(); break;
    // ---- Инкремент 26: Администрирование (image-254), объекты автоматизации ----
    case 'adm-go': S.admScreen=el.dataset.to; S.admHeadsOpen=false; render(); break;
    case 'adm-journal': S.admScreen=''; render(); break;
    case 'adm-menu-open': S.admScreen='dict'; S.admHeadsOpen=false; render(); break;
    case 'adm-sec': S.admScreen=''; S.tab='search'; S.searchSection=el.dataset.sec;
      S.searchApplied=false; S.searchDone=false; render(); break;
    case 'adm-dict': S.admHeadsOpen=true; render(); break;
    case 'adm-dict-back': S.admHeadsOpen=false; render(); break;
    case 'adm-head-pick': S.admHeadSel=el.dataset.code; render(); break;
    case 'adm-head-create': S.admHeadCard={fio:'',zvanie:'',post:'',phone:'',code:''}; render(); break;
    case 'adm-head-edit': { const h=D.nsiHeads.find(x=>x.code===S.admHeadSel);
      if(!h){ toast('Выберите запись в таблице','warn'); break; }
      S.admHeadCard=Object.assign({},h); render(); break; }
    case 'adm-head-delete': { const h=D.nsiHeads.find(x=>x.code===S.admHeadSel);
      if(!h){ toast('Выберите запись для удаления','warn'); break; }
      confirmDlg('Удалить запись «'+h.fio+'»?',()=>{ const i=D.nsiHeads.indexOf(h); D.nsiHeads.splice(i,1);
        S.admHeadSel=''; render(); toast('Запись удалена','del'); }); break; }
    case 'adm-head-card-cancel': S.admHeadCard=null; render(); break;
    case 'adm-head-card-save': { const root=$('.adm-modal'); const c=S.admHeadCard||{};
      $$('[data-hcard]',root).forEach(i=>c[i.dataset.hcard]=i.value);
      if(!c.fio){ toast('Укажите Ф.И.О.','warn'); break; }
      if(c.code){ const h=D.nsiHeads.find(x=>x.code===c.code); if(h)Object.assign(h,c); }
      else { c.code=String(D.nsiHeads.length? Math.max(...D.nsiHeads.map(x=>+x.code||0))+1 : 1);
        D.nsiHeads.push({code:c.code, fio:c.fio, zvanie:c.zvanie, post:c.post, phone:c.phone}); }
      S.admHeadCard=null; S.admHeadSel=c.code; render(); toast('Карточка руководителя сохранена','check'); break; }
    case 'adm-head-export': exportCroco('Справочник «Руководители»','#admHeadsTable','heads.xls'); break;
    // ---- Инкремент 27: удаление дублей ----
    case 'adm-dups-tab': S.dupsTab=el.dataset.dtab; render(); break;
    case 'adm-dups-crit-pick': S.dupsCritSel=el.dataset.code; render(); break;
    case 'adm-dups-add': S.dupsCritCard={name:'ФАМИЛИЯ + ИМЯ + ОТЧЕСТВО', table:'ENT_PERSONS',
      cols:['TITLE_SURNAME','NAME','OTCHESTVO']}; render(); break;
    case 'adm-dups-edit': { const c=D.dupsCriteria.find(x=>x.code===S.dupsCritSel);
      if(!c){ toast('Выберите критерий','warn'); break; }
      S.dupsCritCard={code:c.code, name:c.name, table:c.table,
        cols:(D.dupsCriteriaCols[c.code]||[]).map(x=>x[0])}; render(); break; }
    case 'adm-dups-del': { const c=D.dupsCriteria.find(x=>x.code===S.dupsCritSel);
      if(!c){ toast('Выберите критерий','warn'); break; }
      confirmDlg('Удалить критерий «'+c.name+'»?',()=>{ const i=D.dupsCriteria.indexOf(c);
        D.dupsCriteria.splice(i,1); S.dupsCritSel=''; render(); toast('Критерий удалён','del'); }); break; }
    case 'adm-dups-export': exportCroco('Критерии дублирования','#dupsCritTable','dups-criteria.xls'); break;
    case 'dups-crit-cancel': S.dupsCritCard=null; render(); break;
    case 'dups-crit-save': { const root=$('.dups-modal'); const c=S.dupsCritCard||{};
      $$('[data-dcrt]',root).forEach(i=>c[i.dataset.dcrt]=i.value);
      c.cols=$$('[data-dcrtcol]',root).filter(i=>i.checked).map(i=>i.dataset.dcrtcol);
      if(!c.name){ toast('Укажите имя критерия','warn'); break; }
      const t=(D.dupsTables.find(x=>x.id===c.table)||D.dupsTables[0]);
      if(c.code){ const ex=D.dupsCriteria.find(x=>x.code===c.code);
        if(ex){ ex.name=c.name; ex.table=t.id; ex.tableDesc=t.label.split('[').pop().replace(']',''); }
        D.dupsCriteriaCols[c.code]=D.dupsColumns[c.table].filter(x=>c.cols.includes(x[0])); }
      else { const code=String(Math.max(...D.dupsCriteria.map(x=>+x.code))+1);
        D.dupsCriteria.push({code, name:c.name, table:t.id, tableDesc:t.label.split('[').pop().replace(']','')});
        D.dupsCriteriaCols[code]=D.dupsColumns[c.table].filter(x=>c.cols.includes(x[0])); S.dupsCritSel=code; }
      S.dupsCritCard=null; render(); toast('Критерий сохранён','check'); break; }
    case 'adm-dups-find': toast('Поиск дублей выполнен','check'); break;
    case 'adm-dups-merge': confirmDlg('Объединить выбранные дубли?',()=>toast('Дубли объединены','check')); break;
    case 'adm-dups-view': toast('Просмотр записи','info'); break;
    // ---- Инкремент 27: журнал запросов из ФОИВ ----
    case 'foiv-find': { const q=(S.foivService||'').trim();
      S.foivRows = (!q||q==='<не указано>'||q==='') ? D.foivJournal.slice() : D.foivJournal.filter(r=>r.service===q);
      S.foivUser='lrr'; render(); toast('Найдено записей: '+S.foivRows.length,'check'); break; }
    case 'foiv-pick': S.foivSel=+el.dataset.idx; render(); break;
    case 'foiv-open-content': { if(S.foivSel<0){ toast('Выберите запись в таблице','warn'); break; }
      S.foivContentDlg=true; S.foivContentText=(S.foivRows||D.foivJournal)[S.foivSel].descr||D.foivRequestContent; render(); break; }
    case 'foiv-content-close': S.foivContentDlg=false; render(); break;
    case 'foiv-unload': exportCroco('Журнал запросов из ФОИВ','#foivTable','foiv-journal.xls'); break;
    // ---- Инкремент 28: журнал обращений к ФОИВ ----
    case 'foivobr-find': { const q=(S.foivObrService||'').trim();
      S.foivObrRows = (!q||q==='<не определено>') ? D.foivObrJournal.slice()
        : D.foivObrJournal.filter(r=>r.foiv===q);
      render(); toast('Найдено записей: '+S.foivObrRows.length,'check'); break; }
    case 'foivobr-pick': S.foivObrSel=+el.dataset.idx; render(); break;
    case 'foivobr-open-content': { if(S.foivObrSel<0){ toast('Выберите запись в таблице','warn'); break; }
      S.foivObrContentDlg=true; S.foivObrContentText=null; render(); break; }
    case 'foivobr-content-close': S.foivObrContentDlg=false; render(); break;
    case 'foivobr-unload': exportCroco('Журнал обращений к ФОИВ','#foivObrTable','foiv-obr.xls'); break;
    // ---- Инкремент 28: загрузка информации по бланкам из 1С ----
    case 'adm-1c-enter': S.blnk1cOpen=true; render(); break;
    case 'adm-1c-exit': S.blnk1cOpen=false; S.blnk1cDlg=false; S.blnk1cFileOpen=false; render(); break;
    case 'adm-1c-new': S.blnk1cDlg=true; render(); break;
    case 'adm-1c-dlg-cancel': S.blnk1cDlg=false; render(); break;
    case 'adm-1c-dlg-ok': { const inp=$('#blnkFile'); const f=inp&&inp.files&&inp.files[0];
      const nm=f?f.name:'BLNK_14082014_5.txt';
      const now=new Date(); const d=String(now.getDate()).padStart(2,'0')+'.'+String(now.getMonth()+1).padStart(2,'0')+'.'+now.getFullYear();
      const t=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')+':'+String(now.getSeconds()).padStart(2,'0');
      D.blnk1cRows.unshift({name:nm, cnt:1, start:d+' '+t, end:'', status:'Загружен полностью'});
      S.blnk1cDlg=false; render(); toast('Файл загружен','check'); break; }
    case 'adm-1c-apply': { const inp=$('[data-blnkfilter="1"]'); S.blnk1cFilter=inp?inp.value:''; render();
      toast('Фильтр применён','check'); break; }
    case 'adm-1c-clear': S.blnk1cFilter=''; render(); toast('Фильтр очищен','info'); break;
    case 'adm-1c-file-open': S.blnk1cFileOpen=true; render(); break;
    case 'adm-1c-file-close': S.blnk1cFileOpen=false; render(); break;
    case 'adm-csm-download': toast('Файл выгрузки скачивается','check'); break;
    // ---- Инкремент 29: справка ----
    case 'help-topic': S.helpTopic=el.dataset.topic; render(); break;
    case 'help-find': { const q=((($('#helpSearch')||{}).value)||'').trim().toLowerCase();
      S.helpQuery=q; render();
      if(!q){ toast('Введите строку для поиска','warn'); break; }
      const hits=D.helpTopics.filter(t=>{
        const txt=(t.title+' '+t.blocks.map(([k,v])=>Array.isArray(v)?v.map(x=>Array.isArray(x)?x.join(' '):x).join(' '):v).join(' ')).toLowerCase();
        return txt.includes(q); });
      toast(hits.length? ('Найдено разделов: '+hits.length+' — '+hits.map(h=>h.label).join(', '))
                       : 'В справке ничего не найдено','info');
      break; }
    case 'help-print': printHelp(); break;
    case 'adm-export-csm': S.csmDone=true; render(); toast('Файл выгрузки сформирован','check'); break;
    case 'adm-journal-show': toast('Журнал сформирован','check'); break;
    case 'adm-load-1c': toast('Файл выгрузки загружен','check'); break;
    case 'nsi-obj-list': S.nsiAutomOpen=true; S.nsiAutomCardOpen=false; render(); break;
    case 'nsi-obj-back': S.nsiAutomOpen=false; S.nsiAutomCardOpen=false; render(); break;
    case 'ao-open': S.nsiAutomOpen=true; S.nsiAutomCardOpen=true; S.nsiAutomCardTab='addr';
      S.nsiAutomSel=el.dataset.code;
      D.nsiAutomCardStore = D.nsiAutomCardStore||{};
      const saved=D.nsiAutomCardStore[el.dataset.code];
      if(saved){ S.nsiAutomCardData=JSON.parse(JSON.stringify(saved)); }
      else if(el.dataset.code==='11072'){ S.nsiAutomCardData=JSON.parse(JSON.stringify(D.nsiAutomCardAlt)); }
      else { S.nsiAutomCardData=JSON.parse(JSON.stringify(D.nsiAutomCard)); S.nsiAutomCardData.code=el.dataset.code; }
      render(); break;
    case 'ao-back': S.nsiAutomCardOpen=false; render(); break;
    case 'ao-save': { const root=$('.ao-card'); if(root){
        const c=S.nsiAutomCardData; if(!c){break;}
        $$('[data-aocfield]',root).forEach(i=>c[i.dataset.aocfield]=i.value);
        $$('[data-aoafield]',root).forEach(i=>{ c.addr=c.addr||{}; c.addr[i.dataset.aoafield]=i.value; });
        $$('[data-aobfield]',root).forEach(i=>{ c.bank=c.bank||{}; c.bank[i.dataset.aobfield]=i.value; });
        const ao=D.nsiAutomObjs.find(o=>o.code===c.code);
        if(ao){ ao.name=c.name; }
        D.nsiAutomCardStore = D.nsiAutomCardStore||{};
        D.nsiAutomCardStore[c.code]=JSON.parse(JSON.stringify(c));
        S.nsiAutomCardOpen=false; render(); } toast('Карточка объекта сохранена','check'); break; }
    case 'ao-tab': S.nsiAutomCardTab=el.dataset.aotab; render(); break;
    case 'ao-sign-upload': { const inp=$('#aoSignFile'); const f=inp&&inp.files&&inp.files[0];
      if(!f){ toast('Выберите файл подписи','warn'); break; }
      const rd=new FileReader(); rd.onload=()=>{ if(S.nsiAutomCardData){S.nsiAutomCardData.sign=rd.result; render();} };
      rd.readAsDataURL(f); break; }
    case 'ao-sign-delete': if(S.nsiAutomCardData){ S.nsiAutomCardData.sign=''; render(); toast('Образ подписи удалён','del'); } break;
    case 'nsi-obj-export': exportCroco('Объекты автоматизации','#automObjTable','autom-objs.xls'); break;
    case 'nsi-obj-search': toast('Задайте условие поиска в поле над таблицей','info'); break;
    case 'audit-viewmenu': S.auditViewOpen=!S.auditViewOpen; S.auditSubMenu=''; render(); break;
    case 'audit-menu-cols': S.auditSubMenu=(S.auditSubMenu==='cols'?'':'cols'); render(); break;
    case 'audit-menu-sort': S.auditSubMenu=(S.auditSubMenu==='sort'?'':'sort'); render(); break;
    case 'audit-menu-order': S.auditViewOpen=false; S.auditSubMenu=''; S.auditOrderDlg=true; S.auditOrder=0; render(); break;
    case 'audit-col-toggle': { const id=el.dataset.col;
      const key = S.auditTab==='sessions' ? 'auditSesCols' : 'auditCols';
      const cur = S[key];
      const next = cur.indexOf(id)>=0 ? cur.filter(x=>x!==id) : cur.concat([id]);
      const order=auditTabCols().map(c=>c.id);
      next.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
      S[key]=next; render(); break; }
    case 'audit-cols-all': S[S.auditTab==='sessions'?'auditSesCols':'auditCols']=auditTabCols().map(c=>c.id); render(); break;
    case 'audit-sort-col': { const id=el.dataset.col;
      if(S.auditSort.col===id) S.auditSort={col:id, dir:S.auditSort.dir==='asc'?'desc':'asc'};
      else S.auditSort={col:id, dir:'asc'};
      render(); break; }
    case 'audit-sort-set': { const id=el.dataset.col; S.auditSort={col:id, dir:'asc'}; S.auditViewOpen=false; S.auditSubMenu=''; render(); break; }
    case 'audit-sort-clear': S.auditSort={col:'', dir:'asc'}; S.auditViewOpen=false; S.auditSubMenu=''; render(); break;
    case 'audit-toggle-pfe': S.auditPFE=!S.auditPFE; render(); break;
    case 'audit-detach': S.auditDetached=!S.auditDetached; S.auditViewOpen=false; render();
      toast(S.auditDetached?'Представление отсоединено':'Представление присоединено','info'); break;
    case 'audit-close-order': S.auditOrderDlg=false; render(); break;
    case 'audit-order-pick': S.auditOrder=+el.dataset.idx; render(); break;
    case 'audit-order-up': auditMoveCol(-1); break;
    case 'audit-order-down': auditMoveCol(1); break;
    // ---- Инкремент 23: АРМ СЦУО ----
    case 'arm-open': S.armOpen=true; S.armDlg=''; render(); break;
    case 'arm-close': S.armOpen=false; render(); break;
    case 'arm-enter': { const u=$('#armUser'), p=$('#armPass');
      S.armUser=u?u.value:''; S.armPass=p?p.value:'';
      if(!S.armUser.trim()){ toast('Введите имя пользователя','warn'); break; }
      S.armLogged=true; S.armTab='home'; render(); toast('Вход выполнен: '+S.armUser,'check'); break; }
    case 'arm-tab': S.armTab=el.dataset.atab; S.armDlg=''; S.armCardOpen=false; render(); break;
    case 'arm-open-data': S.armDlg='ref'; S.armRefTab='codes'; S.armCardOpen=false; render(); break;
    case 'arm-close-ref': S.armDlg=''; S.armCardOpen=false; render(); break;
    case 'arm-ref-tab': S.armRefTab=el.dataset.rtab; S.armCardOpen=false;
      S.armRefCond=[{key:armRefCols(el.dataset.rtab)[0][0], op:0, val:''}];
      S.armRefQ=S.armRefCond.slice(); S.armRefSnap='';
      S.page.armref=1; S.page.armcodes=1; render(); break;
    case 'arm-open-card': S.armCardOpen=true; S.armCardTab=el.dataset.tab||S.armRefTab;
      S.armCardIdx=+(el.dataset.idx||0); S.armCardLink='state'; render(); break;
    case 'arm-card-link': S.armCardLink=el.dataset.link; render(); break;
    case 'arm-ref-clear': S.armRefCond=[{key:armRefCols(S.armRefTab)[0][0], op:0, val:''}];
      S.armRefQ=[{key:armRefCols(S.armRefTab)[0][0], op:0, val:''}]; S.armRefSnap=''; S.page.armref=1; render();
      toast('Условия очищены','info'); break;
    case 'arm-back-ref': S.armCardOpen=false; render(); break;
    case 'arm-acl': S.armAcl=el.dataset.val; render(); break;
    case 'arm-cond-add': { const c=S.armCond[0];
      S.armCond.push({attr:(c.attr+1)%D.weaponAttrs.length, op:c.op, val:''}); render(); break; }
    case 'arm-cond-clear': S.armCond=[{attr:0,op:0,val:''}]; S.armSnap=''; render(); toast('Условия очищены','info'); break;
    case 'arm-run': { const root=$('#content');
      $$('[data-armcheck]',root).forEach(i=>{
        if(i.dataset.armcheck==='combo') S.armCombo=i.value;
        else if(i.dataset.armcheck==='attr') S.armCond[0].attr=+i.value;
        else if(i.dataset.armcheck==='key') S.armRefCond[0].key=i.value;
        else if(i.dataset.armcheck==='op'){ S.armCond[0].op=+i.value; S.armRefCond[0].op=+i.value; }
        else if(i.dataset.armcheck==='val'){ S.armCond[0].val=i.value; S.armRefCond[0].val=i.value; }
      });
      S.armRefQ=JSON.parse(JSON.stringify(S.armRefCond));
      S.armSnap = S.armCond[0].val ? `${D.weaponAttrs[S.armCond[0].attr]} ${D.weaponOps[S.armCond[0].op]} ${S.armCond[0].val}` : '';
      const cols=armRefCols(S.armRefTab);
      const c=S.armRefCond[0], col=cols.find(x=>x[0]===c.key)||[c.key,c.key];
      S.armRefSnap = c.val ? `${col[1]} ${D.weaponOps[c.op]} ${c.val}` : '';
      S.page.armref=1; S.page.armcodes=1;
      render();
      const n=$$('#armTable tbody tr').length;
      toast('Поиск выполнен. Записей на странице: '+n,'check'); break; }
    case 'arm-export': exportCroco('Справочник оружия', '#armTable', 'weapon-codes.xls'); break;
    case 'arm-print': printTable('Справочник оружия', '#armTable'); break;
    case 'arm-stat-export': exportCroco('Отчет '+D.statMenu[S.armStatIdx], '#armStatTable', 'stat-report.xls'); break;
    case 'arm-stat-print': { const t=D.statMenu[S.armStatIdx]||'';
      printTable('Статистический отчет '+t, '#armStatTable'); break; }
    case 'arm-stat-pick': S.armStatIdx=+el.dataset.idx; render(); break;
    case 'arm-stat-date': S.armStatDate=promptDate(S.armStatDate); render(); break;
    // ---- Инкремент 24: НСИ ----
    case 'arm-admin-acl': S.armAdminAcl=!S.armAdminAcl; render(); break;
    case 'arm-goto-audit': S.armOpen=false; S.nsiOpen=false; render(); break;
    case 'nsi-open': S.nsiOpen=true; S.nsiAutomOpen=false; S.nsiAutomCardOpen=false; render(); break;
    case 'nsi-close': S.nsiOpen=false; render(); break;
    case 'nsi-enter': { const u=$('#nsiUser'), p=$('#nsiPass');
      S.nsiUser=u?u.value:''; S.nsiPass=p?p.value:'';
      if(!S.nsiUser.trim()){ toast('Введите имя пользователя','warn'); break; }
      S.nsiLogged=true; S.nsiTab='home'; render(); toast('Вход выполнен: '+S.nsiUser,'check'); break; }
    case 'nsi-exit': S.nsiLogged=false; S.nsiOpen=false; S.nsiTab='home'; S.armTab='adm'; render();
      toast('Сеанс завершен','info'); break;
    case 'nsi-tab': if(el.dataset.ntab==='exit'){ S.nsiLogged=false; S.nsiOpen=false; S.armTab='adm'; render(); toast('Сеанс завершен','info'); }
      else { S.nsiTab=el.dataset.ntab; render(); } break;
    case 'nsi-section': S.nsiSection[S.nsiTab]=el.dataset.sec;
      S.nsiAutomOpen=(el.dataset.sec==='automObj'); S.nsiAutomCardOpen=false; render(); break;
    case 'nsi-create': { const sec=S.nsiSection[S.nsiTab]; const arr=D.nsiData[sec];
      const next=String(arr.reduce((m,r)=>Math.max(m, parseInt(r.code)||0), 0)+1);
      arr.push({code:next, num:next, name:'НОВАЯ ЗАПИСЬ', exp:'', blank:'', owner:''});
      render(); toast('Добавлена новая запись — заполните наименование','info'); break; }
    case 'nsi-delete': { const sec=S.nsiSection[S.nsiTab]; const arr=D.nsiData[sec];
      const idx=$$('#nsiTable tbody tr').findIndex(tr=>tr.querySelector('.nsi-cb').checked);
      if(idx<0){ toast('Отметьте запись для удаления','warn'); break; }
      arr.splice(idx,1); render(); toast('Запись удалена','info'); break; }
    case 'nsi-save': toast('Изменения сохранены','check'); break;
    case 'nsi-export': { const sec=S.nsiSection[S.nsiTab];
      exportCroco('Справочник НСИ', '#nsiTable', sec+'.xls'); break; }
    case 'nsi-cancel': render(); toast('Изменения отменены','info'); break;
    // ---- Инкремент 22: управление пользователями ----
    case 'user-pick': S.userIdx=+el.dataset.idx; render(); break;
    case 'user-edit': S.userCard=Object.assign({},D.users[S.userIdx]); S.usersScreen='card'; render(); break;
    case 'user-new': S.userCard={os:'',db:'',last:'',first:'',middle:'',role:'',admin:false,email:'',host:'',
        desc:'',pwdChanged:'',created:'',blocked:'',endDate:''}; S.userEditing=false; S.usersScreen='card'; render(); break;
    case 'user-save': { const root=$('#content'); const u=S.userCard;
      $$('[data-userfield]',root).forEach(i=>{ const k=i.dataset.userfield;
        if(!(k in u)) return;
        u[k] = i.type==='checkbox' ? i.checked : i.value; });
      $$('[data-userdate]',root).forEach(i=>u[i.dataset.userdate]=i.value);
      if(!u.os){ toast('Заполните поле «Пользователь(OS)»','warn'); break; }
      const p=$('[data-userfield="pwd"]',root), p2=$('[data-userfield="pwd2"]',root);
      if(p&&p2&&p.value!==p2.value){ toast('Пароль и подтверждение не совпадают','warn'); break; }
      const ex=D.users.findIndex(x=>x.os===u.os);
      if(ex>=0) D.users[ex]=Object.assign({},u); else D.users.push(Object.assign({},u));
      S.usersScreen='list'; S.userCard=null; render(); toast('Пользователь сохранён','check'); break; }
    case 'user-cancel': S.usersScreen='list'; S.userCard=null; render(); break;
    case 'user-delete': { if(!D.users.length){ toast('Список пуст','warn'); break; }
      D.users.splice(Math.min(S.userIdx,D.users.length-1),1); S.usersScreen='list'; S.userCard=null;
      S.userIdx=0; render(); toast('Пользователь удалён','info'); break; }
    case 'audit-pick-row': {
      const id=String(el.dataset.id).replace(/^r/,'');
      if(S.auditTab==='sessions'){ S.auditSelSession=id; render(); break; }
      S.auditSelAction=id;
      S.auditMulti = S.auditMulti.indexOf(id)>=0 ? S.auditMulti.filter(x=>x!==id) : S.auditMulti.concat([id]);
      render(); break; }
    case 'audit-view': { const r=S.auditTab==='sessions'
        ? D.auditSessions.find(x=>x[0]===S.auditSelSession)
        : S.auditActions.data.find(x=>x[0]===S.auditSelAction);
      if(!r){ toast('Выберите запись в списке','warn'); break; }
      const rows = S.auditTab==='sessions'
        ? [['ID сессии',r[0]],['Пользователь',r[1]],['Начало',r[2]],['Окончание',r[3]],['Подразделение',r[4]]]
        : [['ID действия',r[0]],['ID сессии',r[1]],['Вид действия',r[2]],['ID объекта',r[3]||'—'],
           ['Результат',r[3]?(D.auditResults[r[3]]||'—'):'—'],['Дата действия',D.auditDates[r[1]]||'14.09.2012'],
           ['SQL',r[2]==='SEARCH'?'SELECT ObjectID FROM Weapons WHERE ...':'SELECT * FROM WeaponCard WHERE ObjectID=?']];
      $('#modalRoot').innerHTML=`<div class="overlay" data-action="audit-close-view"><div class="dlg confirm-dlg audit-view-dlg">
        <div class="dlg-head"><div class="dlg-title">${S.auditTab==='sessions'?'Запись сессии':'Запись действия'}</div>
          <div class="dlg-x" data-action="audit-close-view">✕</div></div>
        <div class="dlg-body"><table class="kv-table">${rows.map(([k,v])=>`<tr><td class="k">${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table></div>
        <div class="dlg-foot"><button class="btn" data-action="audit-close-view">Закрыть</button></div>
      </div></div>`;
      break; }
    case 'audit-close-view': $('#modalRoot').innerHTML=''; break;
    case 'prevdoc-search': prevDocSearchDlg(); break;
    // ---- ФОИВ ----
    case 'open-info-centers': openInfoCentersDlg(); break;
    case 'close-ic': closeIc(); break;
    case 'ic-all': $$('#modalRoot [data-ic]').forEach(c=>c.checked=true); break;
    case 'ic-none': $$('#modalRoot [data-ic]').forEach(c=>c.checked=false); break;
    case 'ic-send': { const app=getApp(); const chosen=$$('#modalRoot [data-ic]').filter(c=>c.checked).map(c=>D.infoCenters[+c.dataset.ic]);
      if(app)chosen.forEach(c=>app.foiv.push({provider:c.short,region:'',date:fmtDate(new Date()),action:'Отправлен'}));
      closeIc(); render(); toast(chosen.length?('Запросы отправлены: '+chosen.length):'Центры не выбраны', chosen.length?'check':'warn'); break; }
    // ---- Платежи ----
    case 'print-payment': toast('Печать платежного поручения…','print'); setTimeout(()=>{try{window.print();}catch(_){}},300); break;
    case 'form-accrual': { const app=getApp(); if(app){ app.payment.accStatus='Начисление выставлено'; app.payment.accId=app.payment.uin||'18829250000051541163'; render(); toast('Начисление сформировано','money'); } break; }
    case 'gis-query': { const app=getApp(); if(app){ app.gisRequests.push({date:fmtDate(new Date()),executor:S.user||'lrr',status:'Отправлен',action:''}); render(); toast('Запрос в ГИС ГМП отправлен','check'); } break; }
    case 'open-pay-view': openPayViewDlg(); break;
    case 'close-pay-view': $('#modalRoot').innerHTML=''; break;
    case 'pv-query': { const per={}; readFields($('#modalRoot'),'data-pvfield',per);
      toast('Информация о платежах отсутствует за период '+(per.start||'')+' — '+(per.end||''),'info'); break; }
    // ---- Лицензии ----
    case 'select-lic': { S.selectedLicIdx=+el.dataset.idx;
      $$('#content tr.row').forEach(r=>r.classList.toggle('selected',+r.dataset.idx===S.selectedLicIdx)); break; }
    case 'create-lic': { const app=getApp(); if(!app)return; app.docs.push(newLic(app,'Лицензия')); S.selectedLicIdx=app.docs.length-1; S.appsScreen='license'; S.licTab='sale'; render(); break; }
    case 'create-perm': { const app=getApp(); if(!app)return; app.docs.push(newLic(app,'Разрешение')); S.selectedLicIdx=app.docs.length-1; S.appsScreen='license'; S.licTab='weapon'; render(); break; }
    case 'save-lic': saveLic(); break;
    case 'delete-lic': { const app=getApp(); if(!app||!app.docs.length)return;
      confirmDlg('Удалить документ?',()=>{ app.docs.splice(S.selectedLicIdx,1); S.selectedLicIdx=Math.max(0,S.selectedLicIdx-1); S.appsScreen='edit'; render(); toast('Документ удалён','del'); }); break; }
    case 'lic-blank': toast('Печать бланка…','blank'); break;
    case 'lic-weapon-types': licWeaponTypesDlg(); break;
    case 'lictabs': S.licTab=el.dataset.lt; render(); break;
    case 'confirm-cancel': closeConfirm(); break;
    case 'cal-prev': calState.m--; if(calState.m<0){calState.m=11;calState.y--;} renderCalByState(); break;
    case 'cal-next': calState.m++; if(calState.m>11){calState.m=0;calState.y++;} renderCalByState(); break;
    case 'cal-day': calState.input.value=el.dataset.date; closeCal(); break;
    case 'cal-today': calState.input.value=fmtDate(new Date()); closeCal(); break;
    case 'cal-clear': calState.input.value=''; closeCal(); break;
    case 'lookup-pick': { const inp=$('#popRoot')._lookupInput; if(inp)inp.value=el.dataset.val; closeMenu(); break; }
    case 'lookup-region': {
      const r=el.getBoundingClientRect();
      $('#popRoot').innerHTML=`<div class="menu" style="position:fixed;left:${Math.max(4,r.left-220)}px;top:${r.bottom+2}px;min-width:240px;max-height:260px;overflow:auto">
        ${D.regions.map(v=>`<div class="menu-item" data-action="region-pick" data-val="${esc(v)}">${esc(v)}</div>`).join('')}</div>`;
      break; }
    case 'region-pick': {
      const s=$('.laddr-region .sel'); if(s){ s.dataset.value=el.dataset.val; s.querySelector('.sel-val').textContent=el.dataset.val; }
      $('#popRoot').innerHTML=''; break; }
  }
}

/* ---------------- Глобальные обработчики ---------------- */
document.addEventListener('click', e=>{
  if(!e.target.closest('.sel'))closeAllSelects();
  if(!e.target.closest('.cal')&&!e.target.closest('.datebtn'))closeCal();
  if(!e.target.closest('.menu')&&!e.target.closest('.lookup-btn'))closeMenu();
  const sv=e.target.closest('.sel-val'); if(sv){toggleSelect(sv.parentElement);return;}
  const so=e.target.closest('.sel-opt'); if(so){chooseOption(so);return;}
  const db=e.target.closest('.datebtn'); if(db){openCal(db);return;}
  const lb=e.target.closest('.lookup-btn'); if(lb){openLookup(lb);return;}
  const act=e.target.closest('[data-action]'); if(act){handleAction(act.dataset.action,act,e);return;}
});
document.addEventListener('dblclick', e=>{
  const row=e.target.closest('[data-dblclick]'); if(!row)return;
  const kind=row.dataset.dblclick;
  if(kind==='open-person'){ S.selectedId=+row.dataset.id; S.screen='person'; S.creating=false; S.personTab='docs'; S.lastPa=null; render(); }
  else if(kind==='edit-rovd'){ S.selectedRovdIdx=+row.dataset.idx; S.screen='rovd-edit'; render(); }
  else if(kind==='edit-check'){ S.selectedCheckIdx=+row.dataset.idx; S.screen='check-edit'; render(); }
  else if(kind==='edit-fldoc'){ S.selectedFlDocIdx=+row.dataset.idx; openFlDocDlg(S.selectedFlDocIdx); }
  else if(kind==='edit-app'){ S.selectedAppIdx=+row.dataset.idx; S.appsScreen='edit'; S.appTab='docs'; render(); }
  else if(kind==='edit-lic'){ S.selectedLicIdx=+row.dataset.idx; S.appsScreen='license';
    const app=getApp(); const lic=app&&app.docs[S.selectedLicIdx];
    S.licTab=(lic&&lic.docKind==='Разрешение')?'weapon':'sale'; render(); }
  else if(kind==='edit-weapon'){ S.selectedWeaponIdx=+row.dataset.idx; S.screen='weapon-state'; render(); }
  else if(kind==='open-legal'){ S.selectedLegalId=+row.dataset.id; S.legalScreen='card'; S.legalCreating=false; S.legalTab='regdocs'; S.lastLegalPa=null; render(); }
  else if(kind==='open-foreigner'){ S.selectedForeignerId=+row.dataset.id; S.foreignScreen='card'; S.foreignCreating=false; S.lastForeignPa='fdocs'; render(); }
  else if(kind==='edit-petition'){ S.selectedAppIdx=+row.dataset.idx; S.appsContext='foreign'; S.appsScreen='edit'; S.appTab='docs'; S.foreignScreen='fapps'; render(); }
  else if(kind==='open-guard'){ S.selectedGuardId=+row.dataset.id; S.guardScreen='card'; S.guardCreating=false; S.guardTab='docs'; S.lastGuardPa='gdocs'; render(); }
  else if(kind==='edit-training'){ S.selectedTrainingIdx=+row.dataset.idx; S.guardScreen='training-edit'; S.nouPanelOpen=false; render(); }
  else if(kind==='edit-exam'){ S.selectedExamIdx=+row.dataset.idx; S.guardScreen='exam-edit'; render(); }
  else if(kind==='edit-cert'){ S.selectedCertIdx=+row.dataset.idx; S.guardScreen='cert-edit'; S.nouPanelOpen=false; render(); }
  else if(kind==='edit-guard-app'){ S.selectedAppIdx=+row.dataset.idx; S.appsContext='guard'; S.guardScreen='gapps';
    const a=curApps()[S.selectedAppIdx]; const udIdx=a&&(a.docs||[]).findIndex(d=>d.docKind==='Удостоверение');
    if(udIdx>=0){ S.selectedLicIdx=udIdx; S.appsScreen='ud'; } else { S.appsScreen='edit'; S.appTab='docs'; }
    render(); }
  else if(kind==='lweapon-state'){ S.selectedLWeaponIdx=+row.dataset.idx; S.legalScreen='lgun-state'; render(); }
  else if(kind==='fweapon-state'){ S.selectedFWeaponIdx=+row.dataset.idx; S.foreignScreen='fweapon-state'; render(); }
  else if(kind==='edit-laddr'){ S.selectedLAddrIdx=+row.dataset.idx; S.legalScreen='laddr-edit'; render(); }
  else if(kind==='edit-lrovd'){ S.selectedLRovdIdx=+row.dataset.idx; S.legalScreen='lrovd-edit'; render(); }
  else if(kind==='edit-lcheck'){ S.selectedLCheckIdx=+row.dataset.idx; S.legalScreen='lcheck-edit'; render(); }
  else if(kind==='edit-lemp'){ S.selectedLEmpIdx=+row.dataset.idx; S.legalScreen='lemployee-edit'; render(); }
  else if(kind==='edit-lobj'){ S.selectedLObjIdx=+row.dataset.idx; S.legalScreen='lobject-edit'; render(); }
  else if(kind==='edit-ltrip'){ S.selectedLTripIdx=+row.dataset.idx; S.legalScreen='ltrip-edit'; render(); }
  else if(kind==='edit-lspec'){ S.selectedLSpecIdx=+row.dataset.idx; S.legalScreen='lspecial-edit'; render(); }
  else if(kind==='edit-ldoc'){ S.selectedLDocIdx=+row.dataset.idx; openLegalDocDlg(S.selectedLDocIdx); }
  else if(kind==='view-blank'){ S.selectedBlankIdx=+row.dataset.idx; openBlankViewDlg(S.selectedBlankIdx); }
  else if(kind==='edit-reg'){ S.selectedRegIdx=+row.dataset.idx; S.selectedOpIdx=0; S.regCreating=false; S.formsScreen='register-edit'; render(); }
  else if(kind==='edit-trans'){ S.selectedTransIdx=+row.dataset.idx; S.selectedOpIdx=0; S.transCreating=false; S.formsScreen='transfer-edit'; render(); }
  else if(kind==='edit-writeoff'){ S.selectedWriteoffIdx=+row.dataset.idx; S.selectedOpIdx=0; S.formsScreen='writeoff-edit'; render(); }
  else if(kind==='open-epgu-card'){ S.epguReqIdx=+row.dataset.idx; S.epguCardTab='summary'; S.appsMenuScreen='epgu-card'; render(); }
  else if(kind==='open-common-card'){ S.commonReqIdx=+row.dataset.idx; S.appsMenuScreen='common-card'; render(); }
  else if(kind==='edit-award'){ S.selectedAwardIdx=+row.dataset.idx; S.awardScreen='card'; S.awardCreating=false; render(); }
});
document.addEventListener('change', e=>{
  const ur=e.target.closest('[data-users-role]');
  if(ur){ S.usersFilters.role=ur.value; S.page.users=1; render(); return; }
  const ua=e.target.closest('[data-users-admin]');
  if(ua){ S.usersFilters.admin=ua.value; S.page.users=1; render(); return; }
  const ub=e.target.closest('[data-users-blocked]');
  if(ub){ S.usersFilters.blocked=ub.value; S.page.users=1; render(); return; }
});
document.addEventListener('selchange', e=>{
  const s=e.target;
  if(s.dataset.field==='licOwnerStatus'){ S.licOwnerStatus=e.detail.value; render(); return; }
  /* инкремент 33: селекты в таблицах карточек (лицензии, оружие, учредители) */
  if(s.dataset.actlic){ const p=curPerson(); const a=p&&(p.activityLicenses||[])[+s.dataset.idx];
    if(a){ a[s.dataset.actlic]=e.detail.value; toast('Сохранено','check'); } return; }
  if(s.dataset.gactlic){ const g=curGuard(); const a=g&&(g.activityLicenses||[])[+s.dataset.idx];
    if(a){ a[s.dataset.gactlic]=e.detail.value; toast('Сохранено','check'); } return; }
  if(s.dataset.lactlic){ const l=curLegal(); const a=l&&(l.activityLicenses||[])[+s.dataset.idx];
    if(a){ a[s.dataset.lactlic]=e.detail.value; toast('Сохранено','check'); } return; }
  if(s.dataset.lweapon){ const ap=getApp(); const lc=ap&&ap.docs&&ap.docs[S.selectedLicIdx];
    const w=lc&&(lc.weaponList||[])[+s.dataset.idx];
    if(w){ w[s.dataset.lweapon]=e.detail.value; toast('Сохранено','check'); } return; }
  if(s.dataset.field==='foivObr'){ S.foivObrService=e.detail.value; render(); }
  if(s.dataset.field==='foivService'){ S.foivService=e.detail.value; render(); }
  if(s.dataset.field==='dupsCrit'){
    if((S.dupsTab||'crit')==='owners') S.dupsOwnerCrit=e.detail.value; else S.dupsWpnCrit=e.detail.value;
    render(); }
  if(s.dataset.field==='viewFilter'){ S.viewFilter=e.detail.value;
    if(S.section==='persons'&&S.tab==='input'&&S.searched){ S.results=applyView(S.persons.filter(p=>p.archived===S.archiveMode)); S.selectedId=null; render(); } }
  /* инкремент 32: настройки расписания применяются сразу при выборе */
  if(s.dataset.field==='monYear'){ S.monitorYear=e.detail.value; render(); return; }
  if(s.dataset.field==='monQuarter'){ S.monitorQuarter=e.detail.value; render(); return; }
  if(['qYear','qMonth','qFrom','qTo','qBreakFrom','qBreakTo'].indexOf(s.dataset.field)>=0){
    S[s.dataset.field]=e.detail.value; S.qScheduleBuilt=false; render(); return; }
  if(s.dataset.field==='awardAgency'){ S.awardAgency=e.detail.value; }
  if(s.dataset.field==='blankStatusFilter'){ S.blankFilters.status=e.detail.value;
    const tb=$('#blanksTable'); if(tb){ const v=e.detail.value;
      $$('tbody tr',tb).forEach(tr=>{ const c=tr.cells[3]; tr.style.display=(!v||(c&&c.textContent===v))?'':'none'; }); } }
  if(s.dataset.opfield==='blankType'){ const ops=curOps(s.dataset.opctx); const o=ops&&ops[+s.dataset.opidx];
    if(o){ o.blankType=e.detail.value; const code=(e.detail.value.match(/\(([^)]+)\)/)||[])[1]||''; o.series=code;
      const si=$(`.op-inp[data-opfield="series"][data-opidx="${s.dataset.opidx}"][data-opctx="${s.dataset.opctx}"]`); if(si)si.value=code; } }
});
document.addEventListener('input', e=>{
  const cf=e.target.closest('[data-cfilter]');
  if(cf){ const tb=$('#'+cf.dataset.ctable); const col=+cf.dataset.cfilter; const q=cf.value.trim().toLowerCase();
    if(S.section==='forms'&&S.formsScreen==='view'){ const keys=['type','series','number','status','unit']; if(keys[col]!==undefined)S.blankFilters[keys[col]]=cf.value; }
    if(tb){ $$('tbody tr',tb).forEach(tr=>{ const c=tr.cells[col]; const txt=(c?c.textContent:'').toLowerCase();
      tr.style.display=(!q||txt.includes(q))?'':'none'; }); } return; }
  const sq=e.target.closest('[data-sqfilter]');
  if(sq){ const sec=sq.dataset.sqfilter, col=sq.dataset.sqcol, pos=sq.selectionStart;
    S.sqFilters[sec]=S.sqFilters[sec]||{}; S.sqFilters[sec][col]=sq.value;
    const key={ 'expired-fl':'sq-fl','expired-ul':'sq-ul','expired-lic':'sq-lic','awards':'sq-awards',
      'dups':'sq-dups','own-weapon':'sq-own-weapon','own-lic':'sq-own-lic','own-perm':'sq-own-perm',
      'awards-owners':'sq-awards-owners','lic-exp':'sq-lic-exp' }[sec];
    if(key) S.page[key]=1;
    render();
    const inp=$('[data-sqfilter="'+sec+'"][data-sqcol="'+col+'"]');
    if(inp){ inp.focus(); try{ inp.setSelectionRange(pos,pos); }catch(_){} }
    return; }
  const qw=e.target.closest('[data-qwd]');
  if(qw){ const w=qw.dataset.qwd; const i=S.qDays.indexOf(w);
    if(qw.checked && i<0) S.qDays.push(w);
    if(!qw.checked && i>=0) S.qDays.splice(i,1);
    S.qDays=Q_WDFULL.filter(x=>S.qDays.indexOf(x)>=0);
    S.qScheduleBuilt=false; render(); return; }
  const wo=e.target.closest('[data-wosearch]');
  if(wo){ if(wo.dataset.wosearch==='no')S.weaponOwnerNo=wo.value; else S.weaponOwnerSeries=wo.value; return; }
  const lo=e.target.closest('[data-losearch]');
  if(lo){ const k=lo.dataset.losearch;
    if(k==='no')S.licOwnerNo=lo.value; else if(k==='series')S.licOwnerSeries=lo.value; else S.licOwnerFio=lo.value; return; }
  const po=e.target.closest('[data-posearch]');
  if(po){ if(po.dataset.posearch==='no')S.permOwnerNo=po.value; else S.permOwnerSeries=po.value; return; }
  const sc=e.target.closest('.nsi-subgrid .cfilter-row .inp');
  if(sc){ const td=sc.closest('td'); const k=Array.from(td.parentElement.children).indexOf(td);
    const q=sc.value.trim().toLowerCase();
    $$('#nsiSubTable tbody tr').forEach(tr=>{ const c=tr.cells[k]; const t=(c?c.textContent:'').toLowerCase();
      tr.style.display=(!q||t.includes(q))?'':'none'; }); return; }
  const au=e.target.closest('[data-aufilter]');
  if(au){ const col=au.dataset.aufilter, q=au.value.trim().toLowerCase().replace(/^%/,'').replace(/%$/,'');
    const cols=auditVisibleCols(); const k=cols.findIndex(c=>c.id===col);
    $$('#auditTable tbody tr').forEach(tr=>{ const c=tr.cells[k]; const t=(c?c.textContent:'').toLowerCase();
      tr.style.display=(!q||t.includes(q))?'':'none'; }); return; }
  /* инкремент 30: фильтры архива фильтруют ВЕСЬ набор данных, а не только
     строки текущей страницы (с пересчётом постраничного вывода) */
  const aw=e.target.closest('[data-afilter]');
  if(aw){ S.archiveWFilters[aw.dataset.afilter]=aw.value; S.archiveWPage=1;
    const pos=aw.selectionStart, key=aw.dataset.afilter;
    render();
    const inp=$('[data-afilter="'+key+'"]');
    if(inp){ inp.focus(); try{ inp.setSelectionRange(pos,pos); }catch(_){} }
    return; }
  const ad=e.target.closest('[data-adfilter]');
  if(ad){ S.archiveDFilters[ad.dataset.adfilter]=ad.value; S.archiveDPage=1;
    const pos=ad.selectionStart, key=ad.dataset.adfilter;
    render();
    const inp=$('[data-adfilter="'+key+'"]');
    if(inp){ inp.focus(); try{ inp.setSelectionRange(pos,pos); }catch(_){} }
    return; }
  const bf1=e.target.closest('[data-blnkfilter]');
  if(bf1){ const q=bf1.value.trim().toLowerCase();
    $$('#blnk1cTable tbody tr').forEach(tr=>{ const t=tr.cells[0].textContent.toLowerCase();
      tr.style.display=(!q||t.includes(q))?'':'none'; }); return; }
  const hf=e.target.closest('[data-headsfilter]');
  if(hf){ const k=+hf.dataset.headsfilter; const q=hf.value.trim().toLowerCase();
    $$('#admHeadsTable tbody tr').forEach(tr=>{ const c=tr.cells[k-1];
      const t=(c?c.textContent:'').toLowerCase(); tr.style.display=(!q||t.includes(q))?'':'none'; }); return; }
  const aof=e.target.closest('[data-admfilter="ao"]');
  if(aof){ S.nsiAutomFilter=aof.value; const q=aof.value.trim().toLowerCase();
    $$('#automObjTable tbody tr').forEach(tr=>{
      const t=Array.from(tr.cells).slice(0,4).map(c=>c.textContent).join(' ').toLowerCase();
      tr.style.display=(!q||t.includes(q))?'':'none'; });
    const st=$('.ao-status'); if(st) st.textContent='Найдено объектов: '+$$('#automObjTable tbody tr').filter(tr=>tr.style.display!=='none').length;
    return; }
  const uq=e.target.closest('[data-users-q]');
  if(uq){ S.usersFilters.q=uq.value; S.page.users=1; const pos=uq.selectionStart; render();
    const inp=$('#usersQ'); if(inp){ inp.focus(); try{inp.setSelectionRange(pos,pos);}catch(_){} } return; }
  const csr=e.target.closest('[data-common-search]');
  if(csr){ S.commonSearch=csr.value; S.page.common=1;
    const pos=csr.selectionStart; render();
    const inp=$('#commonSearchInp'); if(inp){ inp.focus(); try{inp.setSelectionRange(pos,pos);}catch(_){} } return; }
  const av=e.target.closest('[data-anyval]');
  if(av){ S.anyValues[av.dataset.anyval]=av.value; return; }
  const cb=e.target.closest('[data-anytree]');
  if(cb){ const id=cb.dataset.anytree; const i=S.anyChecked.indexOf(id);
    if(cb.checked){ if(i<0)S.anyChecked.push(id); } else if(i>=0)S.anyChecked.splice(i,1); render(); return; }
  const ao=e.target.closest('[data-aosearch]');
  if(ao){ if(ao.dataset.aosearch==='no')S.awardOwnerNo=ao.value; else S.awardOwnerSeries=ao.value; return; }
  const awa=e.target.closest('[data-awalt]');
  if(awa){ S.awAltValues=S.awAltValues||{}; S.awAltValues[awa.dataset.awalt]=awa.value; return; }
  const an=e.target.closest('[data-anysearch]');
  if(an){ S.anyValue=an.value; return; }
  const gr=e.target.closest('[data-gir]');
  if(gr){ if(gr.dataset.gir==='no')S.girNo=gr.value; else S.girSeries=gr.value; return; }
  /* инкремент 31: фильтры больших списков (50 записей на страницу) */
  const obf=e.target.closest('[data-objfilter]');
  if(obf){ S.objFilters[obf.dataset.objfilter]=obf.value; S.page.objects=1;
    const k=obf.dataset.objfilter, pos=obf.selectionStart; render();
    const inp=$('[data-objfilter="'+k+'"]'); if(inp){ inp.focus(); try{inp.setSelectionRange(pos,pos);}catch(_){} } return; }
  const lif=e.target.closest('[data-licfilter]');
  if(lif){ const k=lif.dataset.licfilter, pos=lif.selectionStart;
    if(k==='no') S.licenseNo=lif.value; S.page.licenses=1;
    S.licFilters=S.licFilters||{}; S.licFilters[k]=lif.value; render();
    const inp=$('[data-licfilter="'+k+'"]'); if(inp){ inp.focus(); try{inp.setSelectionRange(pos,pos);}catch(_){} } return; }
  const blf=e.target.closest('[data-blfilter]');
  if(blf){ const k=blf.dataset.blfilter, pos=blf.selectionStart;
    S.blankFilters[k]=blf.value; S.page.forms=1; render();
    const inp=$('[data-blfilter="'+k+'"]'); if(inp){ inp.focus(); try{inp.setSelectionRange(pos,pos);}catch(_){} } return; }
  const awf=e.target.closest('[data-awfilter]');
  if(awf){ const k=awf.dataset.awfilter, pos=awf.selectionStart;
    S.awSnap[k]=awf.value; S.page.award=1; render();
    const inp=$('[data-awfilter="'+k+'"]'); if(inp){ inp.focus(); try{inp.setSelectionRange(pos,pos);}catch(_){} } return; }
  const lgf=e.target.closest('[data-lgfilter]');
  if(lgf){ const k=lgf.dataset.lgfilter, pos=lgf.selectionStart;
    S.lgSnap[k]=lgf.value; S.page.legal=1; render();
    const inp=$('[data-lgfilter="'+k+'"]'); if(inp){ inp.focus(); try{inp.setSelectionRange(pos,pos);}catch(_){} } return; }
  const fgf=e.target.closest('[data-fgfilter]');
  if(fgf){ const k=fgf.dataset.fgfilter, pos=fgf.selectionStart;
    S.fgSnap[k]=fgf.value; S.page.foreign=1; render();
    const inp=$('[data-fgfilter="'+k+'"]'); if(inp){ inp.focus(); try{inp.setSelectionRange(pos,pos);}catch(_){} } return; }
  const gdf=e.target.closest('[data-gdfilter]');
  if(gdf){ const k=gdf.dataset.gdfilter, pos=gdf.selectionStart;
    S.gdSnap[k]=gdf.value; S.page.guards=1; render();
    const inp=$('[data-gdfilter="'+k+'"]'); if(inp){ inp.focus(); try{inp.setSelectionRange(pos,pos);}catch(_){} } return; }
  const flf=e.target.closest('[data-flfilter]');
  if(flf){ const k=flf.dataset.flfilter, pos=flf.selectionStart;
    S.flSnap[k]=flf.value;
    S.results=S.results.filter(p=>true); S.page.persons=1;
    S.flFilterActive=true; render();
    const inp=$('[data-flfilter="'+k+'"]'); if(inp){ inp.focus(); try{inp.setSelectionRange(pos,pos);}catch(_){} } return; }
  const of=e.target.closest('[data-opfield]');
  if(of){ const ops=curOps(of.dataset.opctx); const o=ops&&ops[+of.dataset.opidx]; if(o)o[of.dataset.opfield]=of.value; return; }
  const alc=e.target.closest('[data-actlic]');
  if(alc){ const p=curPerson(); const a=p&&(p.activityLicenses||[])[+alc.dataset.idx];
    if(a)a[alc.dataset.actlic]=alc.value; return; }
  const galc=e.target.closest('[data-gactlic]');
  if(galc){ const g=curGuard(); const a=g&&(g.activityLicenses||[])[+galc.dataset.idx];
    if(a)a[galc.dataset.gactlic]=galc.value; return; }
  const lalc=e.target.closest('[data-lactlic]');
  if(lalc){ const l=curLegal(); const a=l&&(l.activityLicenses||[])[+lalc.dataset.idx];
    if(a)a[lalc.dataset.lactlic]=lalc.value; return; }
  const fnd=e.target.closest('[data-founder]');
  if(fnd){ const l=curLegal(); const f=l&&(l.founders||[])[+fnd.dataset.idx];
    if(f)f[fnd.dataset.founder]=fnd.value; return; }
  const lwp=e.target.closest('[data-lweapon]');
  if(lwp){ const ap=getApp(); const lc=ap&&ap.docs&&ap.docs[S.selectedLicIdx];
    const w=lc&&(lc.weaponList||[])[+lwp.dataset.idx]; if(w)w[lwp.dataset.lweapon]=lwp.value; return; }
  const bmf=e.target.closest('[data-bmfield]');
  if(bmf){ const kind=S.formsScreen.replace('-edit',''); const mv=BLANK_MOVES[kind];
    if(mv){ const w=(S[mv.arr]||[])[S[mv.idx]]; if(w)w[bmf.dataset.bmfield]=bmf.value; } return; }
  const wf=e.target.closest('[data-wfield]');
  if(wf){ const w=S.blankWriteoff[S.selectedWriteoffIdx]; if(w)w[wf.dataset.wfield]=wf.value; return; }
  const af=e.target.closest('[data-awfield]');
  if(af){ const p=S.awardPersons[S.selectedAwardIdx]; if(p&&!af.classList.contains('sel'))p[af.dataset.awfield]=af.value; return; }
  const nf=e.target.closest('[data-noufilter]');
  if(nf){ S.nouFilter=nf.value; const q=nf.value.trim().toLowerCase();
    $$('.nou-list .nou-item').forEach(x=>{ x.style.display=(!q||x.textContent.toLowerCase().includes(q))?'':'none'; }); return; }
  const ep=e.target.closest('[data-emppickfilter]');
  if(ep){ const q=ep.value.trim().toLowerCase();
    $$('.emppick-list .loc-item').forEach(x=>{ x.style.display=(!q||x.textContent.toLowerCase().includes(q))?'':'none'; }); return; }
  const f=e.target.closest('[data-laddrfilter]'); if(!f)return;
  const colSel=$('.sel[data-field="laddrFilterCol"]');
  const col=colSel?colSel.dataset.value:'Тип адреса';
  const q=f.value.trim().toLowerCase();
  $$('.laddr-grid tbody tr').forEach(tr=>{
    const cell=col==='Адрес'?tr.cells[3]:tr.cells[2];
    const txt=(cell?cell.textContent:'').toLowerCase();
    tr.style.display=(!q||txt.includes(q))?'':'none';
  });
});
document.addEventListener('input',scheduleSimSave,true);
document.addEventListener('change',scheduleSimSave,true);
document.addEventListener('click',()=>scheduleSimSave(),false);
window.addEventListener('pagehide',()=>{if(simPersistenceReady)saveSimState()});
document.addEventListener('keydown', e=>{
  if(e.key==='Escape'){ closeSearch(); closeConfirm(); closePrint(); closeCal(); closeMenu(); closeAllSelects(); }
  if(e.key==='Enter' && !S.loggedIn && $('#loginPass')){ handleAction('login',null,e); }
});
$('#btnLogout').addEventListener('click',()=>{ S.loggedIn=false; S.tab='home'; S.autoSearchDone=false; render(); });
$('#photoFile').addEventListener('change', e=>{
  const f=e.target.files&&e.target.files[0]; if(!f)return;
  const p=curPerson(); if(!p)return;
  const rd=new FileReader();
  rd.onload=()=>{ p.photo=rd.result; render(); toast('Фото загружено','photo'); };
  rd.readAsDataURL(f);
});

/* ---------------- Старт ---------------- */
render();
})();
