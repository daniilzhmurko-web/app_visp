/* Тренажёр СЦУО: слой поверх симулятора. Токен · ФИО · взвод · Обучение/Экзамен · плашка шагов · отчёт JSON */
(function(){
'use strict';
const Q=s=>document.querySelector(s), nt=s=>(s||'').replace(/\s+/g,' ').trim();
/* ---- токен: base64(JSON{fio,grp,task,exp}).подпись (как в СЭД) ---- */
const K='identity_token_v1';
function parseTok(s){try{const p=String(s).trim().split('.');if(p.length<2)return null;
 const j=JSON.parse(decodeURIComponent(escape(atob(p[0]))));return{raw:String(s).trim(),p:j}}catch(e){return null}}
function seal(str){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);
 h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
 return((h2>>>0).toString(16)+(h1>>>0).toString(16)).padStart(16,'0')}
/* ---- поиск цели шага: селектор + (необязательно) текст ---- */
const CL='[data-action],button,.btn,a,.tab,.side-item,.tbtn,label,th';
function find(sel,txt){let l=[...document.querySelectorAll(sel||CL)].filter(e=>e.offsetParent);
 if(txt){const x=txt.toLowerCase();let ex=l.filter(e=>nt(e.textContent).toLowerCase()===x);
  l=ex.length?ex:l.filter(e=>nt(e.textContent).toLowerCase().includes(x));
  l.sort((a,b)=>a.textContent.length-b.textContent.length)}
 return l[0]||null}
const tab=t=>['[data-tab="'+t+'"]'],sec=t=>['[data-section="'+t+'"]'];
const B=t=>[null,t];
/* шаг: [цель, инструкция, {k:'in'|'click', q:вопрос, tr:ловушка, pen}] ; q: 'текст|верный|неверный|неверный|неверный' */
const SC=[
['1. Вход и ориентирование в системе','login',[
 [['#loginUser'],'Введите имя пользователя (любое, например lrr).',{k:'in'}],
 [['#loginPass'],'Введите пароль.',{k:'in'}],
 [['[data-action="login"]'],'Нажмите «Вход».',{q:'Что такое АИПС «Оружие-МВД»?|Подсистема ведомственного сегмента СЦУО|Бухгалтерская программа|Почтовый клиент|Система видеонаблюдения'}],
 [tab('input'),'Откройте вкладку «Ввод данных».',{i:'Здесь вводятся данные о владельцах оружия, ЮЛ, бланках.'}],
 [['[data-action="close-search"]'],'Закройте диалог поиска (✕) — он открывается автоматически и закрывает экран.',{opt:1}],
 [tab('search'),'Откройте вкладку «Поиск».',{q:'Где искать просроченные разрешения?|Вкладка «Поиск»|Вкладка «Справка»|Вкладка «Главная»|Подвал страницы'}],
 [tab('help'),'Откройте «Справка».'],
 [tab('home'),'Вернитесь на «Главную».',{q:'Что делать, уходя с рабочего места?|Завершить сеанс кнопкой «Выход»|Оставить сеанс открытым|Сказать пароль коллеге|Свернуть окно',tr:'Оставленный без присмотра сеанс — нарушение режима доступа к АИПС.'}]]],
['2. Физлица: поиск и просмотр списка','lrr',[
 [tab('input'),'Откройте «Ввод данных».'],
 [sec('persons'),'Выберите «Физические лица».'],
 [B('Поиск'),'Нажмите «Поиск» на панели инструментов.',{q:'Чем «Содержит» отличается от «Равно»?|Ищет по части значения|Ищет без учёта регистра|Ищет только по дате|Ничем'}],
 [B('Сброс'),'В диалоге нажмите «Сброс».'],
 [B('Простой'),'Переключите режим на «Простой».',{i:'«Простой» оставляет основные критерии.'}]]],
['3. Юрлица: поиск ЧОП','lrr',[
 [tab('input'),'Откройте «Ввод данных».'],
 [sec('legal'),'Выберите «Юридические лица».'],
 [B('Поиск'),'Нажмите «Поиск» и найдите ЧОП ЛАЗУРИТ.']]],
['4. Бланки и частные охранники','lrr',[
 [sec('forms'),'Откройте раздел «Бланки».'],
 [sec('guards'),'Откройте «Частные охранники».',{q:'Что подтверждает статус охранника?|Удостоверение частного охранника|Паспорт|Читательский билет|Военный билет'}]]],
['5. Администрирование: аудит и АРМ СЦУО','admin',[
 [tab('admin'),'Откройте «Администрирование» — журнал аудита СЦУО.',{q:'Зачем нужен аудит работы пользователей?|Контроль действий в системе|Резервное копирование|Печать бланков|Вход в систему'}],
 [B('Действия'),'Откройте вкладку «Действия».'],
 [B('Сессии'),'Откройте вкладку «Сессии».'],
 [B('АРМ СЦУО'),'Откройте «АРМ СЦУО».',{tr:'Административный вход выполняется только под учётной записью администратора СЦУО.'}]]]];
/* ---- проверка форм: need=[{s:селектор,l:название,f:'date'|'num'|undefined}] ---- */
function problems(need){const r=[];need.forEach(n=>{const e=document.querySelector(n.s);
 if(!e||!e.offsetParent){r.push({el:null,msg:'Форма не открыта: нет поля «'+n.l+'».'});return}
 const v=(e.value||'').trim();
 if(!v)r.push({el:e,msg:'Заполните поле «'+n.l+'».',v:n.v});
 else if(n.f=='date'&&!/^(0[1-9]|[12]\d|3[01])\.(0[1-9]|1[0-2])\.(19|20)\d{2}$/.test(v))r.push({el:e,msg:'Поле «'+n.l+'»: дата в формате дд.мм.гггг.',v:n.v});
 else if(n.f=='num'&&!/^\d+$/.test(v))r.push({el:e,msg:'Поле «'+n.l+'»: только цифры.',v:n.v});
 else if(n.v!==undefined&&v!==String(n.v))r.push({el:e,msg:'Поле «'+n.l+'»: укажите '+n.v+'.',v:n.v})});return r}
/* ---- состояние ---- */
let U=null,mode=null,level='basic',activeRng=Math.random,SN=0,SI=0,cur=null,PEN=0,ER=[],ST=[],LOG=[],T0=0,QN=0,QOK=0,SK=0,XT=[],XI=0,tmr=0,taskHints=0,missionSnapshot=null,missionMetrics=null,resumeProgress=null;
const GR=s=>s>=90?'A':s>=75?'B':s>=60?'C':'D';
const TRAIN_PROGRESS_KEY='scuo_trainer_progress_v1',MISSION_SNAPSHOT_KEY='active-mission-snapshot';
const el=(h,c)=>{const d=document.createElement('div');d.className=c||'';d.innerHTML=h;document.body.appendChild(d);return d};
const box=h=>{unbox();return el('<div class="tr-c">'+h+'</div>','tr-m')},unbox=()=>{const b=Q('.tr-m');b&&b.remove()};
const err=(t,d,p)=>{PEN+=p;ER.push({ts:new Date().toISOString(),type:t,detail:d,penalty:p,mission:mode=='t'?SC[SN][0]:null,step:mode=='t'?SI+1:null,task:(mode=='x'||mode=='p')?XI+1:null});persistTrainingProgress();say(d,true);const pe=Q('#tr-e');if(pe)pe.textContent='Штраф: '+PEN};
function say(t,bad){const n=Q('#tr-n');if(n){n.textContent=t;n.className=bad?'bad':''}}
const MODEL_FIELD_ATTRS=['field','pfield','dfield','afield','rfield','cfield','fdk','appfield','lfield','udfield','wfield','bmfield','trfield','opfield','lefield','ltfield','lsfield','lcfield','tfield','efield','gfield','gdocfield','licfield','pvfield','arfield','aoafield','aobfield','aocfield','lafield','ldfield','lgfield','lofield','lrfield','mgrfield','objfield','qfield','repfield','subjfield','userfield','fdfield','ffield'];
function normalizeModelValue(v){if(v===null||v===undefined)return '';if(typeof v==='boolean')return v?'true':'false';return String(v).trim()}
function collectModelFields(){const out=[],seen=new Set();document.querySelectorAll('input,textarea,select').forEach(el=>{if(el.type==='password'||el.readOnly||el.disabled)return;for(const attr of MODEL_FIELD_ATTRS){const key=el.getAttribute('data-'+attr);if(!key)continue;const value=el.type==='checkbox'?normalizeModelValue(!!el.checked):normalizeModelValue(el.value);if(!value)continue;const id=key+'\u0000'+value;if(!seen.has(id)){seen.add(id);out.push({key,value})}}});return out}
function countModelField(state,key,value){let count=0;const visited=new Set();function walk(x){if(!x||typeof x!=='object'||visited.has(x))return;visited.add(x);if(Array.isArray(x)){x.forEach(walk);return}if(Object.prototype.hasOwnProperty.call(x,key)&&normalizeModelValue(x[key])===value)count++;Object.keys(x).forEach(k=>walk(x[k]))}walk(state);return count}
function countTrueField(state,key){let count=0;const visited=new Set();function walk(x){if(!x||typeof x!=='object'||visited.has(x))return;visited.add(x);if(Array.isArray(x)){x.forEach(walk);return}if(x[key]===true)count++;Object.keys(x).forEach(k=>walk(x[k]))}walk(state);return count}
function isModelPostcondition(rule){return rule==='model-change'||rule==='model-fields-written'||rule==='locked-transition'}
function capturePostcondition(rule,expectedPairs){try{const state=window.SimStorage&&window.SimStorage.captureState?window.SimStorage.captureState().state:null;if(!state)return null;const pairs=rule==='model-fields-written'?(expectedPairs||collectModelFields()):[];return{fingerprint:JSON.stringify(state),pairs,counts:pairs.map(p=>countModelField(state,p.key,p.value)),lockedCount:rule==='locked-transition'?countTrueField(state,'locked'):undefined}}catch(e){return null}}
function postconditionPassed(rule,before,after){if(!rule)return true;if(rule==='active-target')return true;if(!before||!after||typeof before.fingerprint!=='string'||typeof after.fingerprint!=='string'||before.fingerprint===after.fingerprint)return false;if(rule==='model-change')return true;if(rule==='locked-transition')return Number.isFinite(before.lockedCount)&&Number.isFinite(after.lockedCount)&&after.lockedCount>before.lockedCount;if(rule==='model-fields-written'){if(!before.pairs||!before.pairs.length||!after.counts)return false;let written=0;before.pairs.forEach((p,i)=>{if(after.counts[i]>(before.counts[i]||0))written++});return written>=Math.min(2,before.pairs.length)}return false}
function validatePostcondition(rule,before){if(!rule||rule==='active-target')return true;const after=capturePostcondition(rule,before&&before.pairs);if(rule==='model-fields-written'&&before&&after){const acknowledgements=[...document.querySelectorAll('.info-dlg .info-msg,.toast')].map(x=>x.textContent).join(' ');const present=before.pairs&&before.pairs.length&&before.pairs.every((p,i)=>(after.counts[i]||0)>0);if(/сохран|внесен|зарегистрир/i.test(acknowledgements)&&present)return true}return postconditionPassed(rule,before,after)}
function activeTargetConfirmed(){if(cur&&cur.t&&String(cur.t[0]).includes('[data-section="award"]')){try{return !!window.SimStorage.captureState().state.awardMode}catch(e){return false}}const target=cur&&find(cur.t[0],cur.t[1]);return !!target&&target.classList.contains('active')}
function setCurrentSubstep(cfg,flag,errorType){if(cur)cur.pending=false;const target=find(cfg.selector,cfg.label||'');if(!target){err(errorType,'Ожидаемое действие продолжения не найдено.',3);return true}cur[flag]=true;cur.o.q='';cur.t=[cfg.selector,cfg.label||''];cur.x=cfg.prompt||'Завершите действие и продолжайте.';cur.t0=Date.now();const text=Q('#tr-i');if(text)text.textContent='Шаг '+(SI+1)+'/'+SC[SN][2].length+'. '+cur.x;say('Завершите действие и продолжайте.',false);return true}
function beginCloseDialogSubstep(){if(!cur||!cur.o.closeDialog||cur.closingDialog)return false;const cfg=typeof cur.o.closeDialog==='object'?cur.o.closeDialog:{selector:'[data-action="formdlg-cancel"]',label:'Отмена',prompt:'Закройте окно быстрого ввода кнопкой «Отмена».'};return setCurrentSubstep(cfg,'closingDialog','close_dialog_missing')}
function beginFollowActionSubstep(){if(!cur||!cur.o.followAction||cur.followingAction)return false;return setCurrentSubstep(cur.o.followAction,'followingAction','follow_action_missing')}
/* ---- вход тренажёра ---- */
function login(){let T=null;try{T=parseTok(new URLSearchParams(location.search).get('token')||sessionStorage.getItem(K))}catch(e){}
 const b=box('<h2>Учебный тренажёр СЦУО</h2><p>Локальный учебный вход; он не проверяет личность и не является защитой доступа. История попыток хранится только в этом браузере.</p><label>Токен/метка задания (не является проверкой доступа)</label><textarea id="tk" rows="2"></textarea><div id="te" style="color:#a94442;display:none">Формат метки не распознан.</div><label>ФИО обучающегося</label><input id="fi" autocomplete="off"><label>Номер группы</label><input id="vz" autocomplete="off"><label>Режим</label><label class="r"><input type="radio" name="md" value="t" checked>Обучение — миссии по порядку</label><label class="r"><input type="radio" name="md" value="p">Практика — задания с ограниченными подсказками</label><label class="r"><input type="radio" name="md" value="x">Экзамен — вариант без подсказок и с таймером</label><label>Уровень сложности</label><select id="lv" style="width:100%;padding:5px"><option value="basic">Базовый</option><option value="advanced">Повышенный</option><option value="professional">Профессиональный</option></select><label>Seed варианта (необязательно)</label><input id="seed" placeholder="Пусто — рассчитывается по ФИО, группе и уровню"><div id="er" style="color:#a94442"></div><button id="go">Начать →</button> <button id="history">Результаты / панель преподавателя</button><p style="font-size:11px;color:#666">Одинаковые сценарий, seed и уровень дают одинаковый вариант. Не вводите реальные персональные данные в учебные сценарии.</p>');
 if(T){Q('#tk').value=T.raw;Q('#fi').value=T.p.fio||'';Q('#vz').value=T.p.grp||'';if(T.p.seed)Q('#seed').value=T.p.seed}
 Q('#history').onclick=showHistory;
 Q('#go').onclick=async()=>{const raw=Q('#tk').value.trim();let t=null;if(raw){t=parseTok(raw);if(!t){Q('#te').style.display='block';return}
   if(t.p.exp&&Date.now()>t.p.exp){Q('#er').textContent='Срок действия метки истёк.';return}try{sessionStorage.setItem(K,raw)}catch(e){}}
  const f=Q('#fi').value.trim(),v=Q('#vz').value.trim();if(!f||!v){Q('#er').textContent='Укажите ФИО и группу.';return}
  level=Q('#lv').value;const seedInput=Q('#seed').value.trim();const seed=seedInput||stableSeed([f,v,level].join('|'));
  U={f,v,tok:t,level,seed};mode=Q('input[name=md]:checked').value;T0=Date.now();PEN=0;ER=[];ST=[];LOG=[];WARN.length=0;QN=0;QOK=0;SK=0;unbox();
  if(window.SimStorage&&window.SimStorage.ready)try{await window.SimStorage.ready}catch(e){}
  if(mode==='t'){const old=readTrainingProgress();if(old&&old.f===f&&old.v===v&&old.seed===seed&&confirm('Найдена незавершённая миссия '+(old.missionNo||'')+'. Продолжить с сохранённого шага?'))resumeProgress=old;else{resumeProgress=null;clearTrainingProgress()}}
  mode==='t'?startT():startX()}}
function panel(){let p=Q('#tr-p');if(!p)p=el('<div class="tr-h"><b id="tr-t"></b><span><span id="tr-reset">сбросить миссию</span> <span id="tr-hint">подсказка (3)</span> <span id="tr-sk">пропустить</span></span></div><div id="tr-i"></div><div id="tr-n"></div><button id="tr-continue" type="button" style="display:none">Поля заполнены — продолжить</button><div class="tr-f"><span id="tr-s"></span><span id="tr-e"></span></div>','tr-p');p.id='tr-p';
 const hint=Q('#tr-hint');if(hint){hint.style.display=mode==='p'?'':'none';hint.onclick=xhint}const reset=Q('#tr-reset');if(reset){reset.style.display=mode==='t'?'':'none';reset.onclick=restoreMissionSnapshot}
 const cont=Q('#tr-continue');if(cont)cont.onclick=()=>{if(mode==='t'&&cur&&cur.o.k==='form'&&!problems(cur.o.need).length)adv()};
 Q('#tr-sk').onclick=()=>{if(mode==='x'||mode==='p'){xskip();return}const f=find(cur.t[0],cur.t[1]);const pn=f?1:0;SK++;PEN+=pn;ER.push({ts:new Date().toISOString(),type:f?'skipped':'target_not_found',detail:cur.x,penalty:pn,mission:SC[SN][0],step:SI+1});persistTrainingProgress();adv(true)}}
const tot=()=>SC.reduce((a,s)=>a+s[2].length,0);
function show(){if(mode==='t'&&SN===0&&SI<3&&window.__SIM_S&&window.__SIM_S.loggedIn){while(SN===0&&SI<3){const old=SC[0][2][SI];ST.push({mission:SC[0][0],step:SI+1,text:old[1],result:'done',ms:0,auto:'already-authenticated'});SI++}}const s=SC[SN],st=s[2][SI];cur={t:st[0],x:st[1],o:st[2]||{},t0:Date.now()};
 if(cur.o.opt){const x0=cur.x;setTimeout(()=>{if(cur&&cur.x===x0&&!find(cur.t[0],cur.t[1])){ST.push({mission:s[0],step:SI+1,text:x0,result:'auto-skipped',ms:0});adv(true,1)}},1700)}
 const cont=Q('#tr-continue');if(cont)cont.style.display='none';Q('#tr-t').textContent=s[0];Q('#tr-i').textContent='Шаг '+(SI+1)+'/'+s[2].length+'. '+st[1];say(cur.o.i||'');
 Q('#tr-s').textContent='Шаг '+(SC.slice(0,SN).reduce((a,x)=>a+x[2].length,0)+SI+1)+' из '+tot();Q('#tr-e').textContent='Штраф: '+PEN;persistTrainingProgress()}
function readTrainingProgress(){try{const p=JSON.parse(sessionStorage.getItem(TRAIN_PROGRESS_KEY)||'null');return p&&p.version===1&&Number.isInteger(p.missionIndex)&&p.missionIndex>=0&&p.missionIndex<SC.length&&Number.isInteger(p.stepIndex)&&p.stepIndex>=0&&p.stepIndex<SC[p.missionIndex][2].length&&typeof p.f==='string'&&typeof p.v==='string'&&typeof p.seed==='string'&&Array.isArray(p.errors)&&Array.isArray(p.steps)?p:null}catch(e){return null}}
function clearTrainingProgress(){try{sessionStorage.removeItem(TRAIN_PROGRESS_KEY)}catch(e){}}
function persistTrainingProgress(){if(mode!=='t'||!U||!SC[SN])return;try{sessionStorage.setItem(TRAIN_PROGRESS_KEY,JSON.stringify({version:1,f:U.f,v:U.v,seed:U.seed,level:U.level,missionIndex:SN,stepIndex:SI,missionNo:SC[SN].meta&&SC[SN].meta.id,penalty:PEN,errors:ER,steps:ST,actions:LOG.slice(-5000),warnings:WARN,questions:QN,correct:QOK,skipped:SK,startedAt:T0}))}catch(e){console.warn('Не удалось сохранить позицию тренажёра в sessionStorage',e)}}
function snapshotUserKey(){return U?stableSeed([U.f,U.v,U.seed].join('|')):''}
function snapshotMeta(){return{schema:'scuo.mission.snapshot',version:1,userKey:snapshotUserKey(),missionId:SC[SN].meta&&SC[SN].meta.id||'M'+(SN+1),missionTitle:SC[SN][0],capturedAt:new Date().toISOString(),state:window.SimStorage?window.SimStorage.captureState():null,metrics:{penalty:PEN,errors:ER.length,steps:ST.length,actions:LOG.length,warnings:WARN.length,questions:QN,correct:QOK,skipped:SK}}}
function beginMissionSnapshot(){missionSnapshot=snapshotMeta();missionMetrics=missionSnapshot.metrics;if(window.SimStorage){window.SimStorage.saveNamed(MISSION_SNAPSHOT_KEY,missionSnapshot).catch(e=>{console.warn('Не удалось сохранить снимок миссии',e);say('Снимок миссии не сохранён на диск; сброс будет доступен только до закрытия страницы.',true)})}}
function validMissionSnapshot(x){return !!x&&x.schema==='scuo.mission.snapshot'&&x.version===1&&x.userKey===snapshotUserKey()&&x.missionId===(SC[SN].meta&&SC[SN].meta.id||'M'+(SN+1))&&x.state&&x.state.schema==='scuo.simulator.state'&&x.state.version===1}
async function restoreMissionSnapshot(){if(mode!=='t'||!U)return;let snap=missionSnapshot;if(!snap&&window.SimStorage){try{snap=await window.SimStorage.loadNamed(MISSION_SNAPSHOT_KEY)}catch(e){}}
 if(!validMissionSnapshot(snap)){say('Для этой миссии нет подходящего снимка. Начните миссию заново, чтобы создать его.',true);return}
 if(!confirm('Вернуть данные к состоянию на начало миссии «'+SC[SN][0]+'»? Все изменения, сделанные в текущей миссии после снимка, будут отменены.'))return;
 try{window.SimStorage.restoreState(snap.state);missionSnapshot=snap;missionMetrics=snap.metrics||{penalty:0,errors:0,steps:0,warnings:0,questions:0,correct:0,skipped:0};ST=ST.slice(0,missionMetrics.steps);ER=ER.slice(0,missionMetrics.errors);WARN.splice(missionMetrics.warnings);LOG=LOG.slice(0,missionMetrics.actions||0);PEN=missionMetrics.penalty;QN=missionMetrics.questions;QOK=missionMetrics.correct;SK=missionMetrics.skipped;SI=0;persistTrainingProgress();show();say('Миссия сброшена к снимку исходного состояния.',false)}catch(e){say('Сброс не выполнен: '+e.message,true)}}
async function startT(){activeRng=rng(U.seed+'|training');panel();SN=0;SI=0;
 if(resumeProgress&&resumeProgress.f===U.f&&resumeProgress.v===U.v&&resumeProgress.seed===U.seed){SN=Math.min(SC.length-1,resumeProgress.missionIndex);SI=Math.min(SC[SN][2].length-1,resumeProgress.stepIndex);PEN=+resumeProgress.penalty||0;ER=Array.isArray(resumeProgress.errors)?resumeProgress.errors:[];ST=Array.isArray(resumeProgress.steps)?resumeProgress.steps:[];LOG=Array.isArray(resumeProgress.actions)?resumeProgress.actions:[];WARN.splice(0,WARN.length,...(Array.isArray(resumeProgress.warnings)?resumeProgress.warnings:[]));QN=+resumeProgress.questions||0;QOK=+resumeProgress.correct||0;SK=+resumeProgress.skipped||0;T0=+resumeProgress.startedAt||Date.now();try{const old=await window.SimStorage.loadNamed(MISSION_SNAPSHOT_KEY);missionSnapshot=validMissionSnapshot(old)?old:null;missionMetrics=missionSnapshot&&missionSnapshot.metrics||null}catch(e){missionSnapshot=null}resumeProgress=null}
 else{try{const m=+new URLSearchParams(location.search).get('mission');if(m>0&&m<=SC.length){SN=m-1;const k=+new URLSearchParams(location.search).get('step');if(k>1&&k<=SC[SN][2].length)SI=k-1}}catch(e){}beginMissionSnapshot()}
 show()}
function adv(skip,quiet){if(!quiet)ST.push({mission:SC[SN][0],step:SI+1,text:cur.x,result:skip?'skipped':'done',ms:Date.now()-cur.t0});
 if(++SI>=SC[SN][2].length){SI=0;SN++}
 if(SN>=SC.length){return fin('completed')}
 if(SI==0){say('Миссия пройдена. Следующая: '+SC[SN][0]);beginMissionSnapshot()}
 show()}
/* ---- предупреждение с нормой (без штрафа) ---- */
const WARN=[];
function note(t,cb){box('<h2>Важно</h2><p>'+t+'</p><button id="tr-ok">Понятно</button>');Q('#tr-ok').onclick=()=>{unbox();cb()}}
/* ---- вопросы ---- */
function ask(q,cb){const a=q.split('|'),o=a.slice(1).map((t,i)=>({t,ok:i==0}));for(let i=o.length-1;i>0;i--){const j=Math.floor(activeRng()*(i+1));[o[i],o[j]]=[o[j],o[i]]}
 const b=box('<h2>Контрольный вопрос</h2><p>'+a[0]+'</p>'+o.map((x,i)=>'<button class="tr-o" data-i="'+i+'">'+x.t+'</button>').join(''));
 b.querySelectorAll('.tr-o').forEach(x=>x.onclick=()=>{if(b.dataset.answered)return;b.dataset.answered='1';QN++;const ok=o[+x.dataset.i].ok,answer=o.find(y=>y.ok)?.t||'';if(ok)QOK++;else err('wrong_answer',a[0],3);b.querySelectorAll('.tr-o').forEach(y=>{y.disabled=true;y.classList.toggle('tr-o-correct',o[+y.dataset.i].ok);y.classList.toggle('tr-o-wrong',y===x&&!ok)});const f=document.createElement('p');f.className='tr-answer-feedback '+(ok?'correct':'incorrect');f.textContent=ok?'Верно. Правильный ответ: '+answer+'.':'Ответ неверный. Правильный ответ: '+answer+'.';const next=document.createElement('button');next.id='tr-answer-continue';next.textContent='Продолжить';b.append(f,next);next.onclick=()=>{unbox();cb()}})}
/* ---- события ---- */
window.addEventListener('click',e=>{if(!U||!cur||e.target.closest('#tr-p,.tr-m'))return;if(mode==='t'&&cur.pending)return;
 const w=find(cur.t[0],cur.t[1]);
 LOG.push({ts:new Date().toLocaleTimeString('ru-RU'),text:nt(e.target.textContent).slice(0,40)});if(LOG.length>5000)LOG.shift();
 if(mode!='t'){if(mode=='x'||mode=='p')xclick(e);return}
 if(cur.o.k=='in'||cur.o.k=='dbl'||cur.o.k=='form')return;
 const hit=cur.t[0]&&e.target.closest(cur.t[0]),tx=(cur.t[1]||'').toLowerCase(),ok=(w&&w.contains(e.target))||(hit&&(!tx||nt(hit.textContent).toLowerCase().includes(tx)));
 if(ok&&cur.o.need){const pr=problems(cur.o.need);if(pr.length){e.stopPropagation();e.stopImmediatePropagation();e.preventDefault();err('form_incomplete',pr[0].msg+' Сохранение не выполнено.',3);return}}
 if(ok){if(cur.pending)return;cur.pending=true;const ec=cur.o.echo,ev=ec?((document.querySelector(ec)||{}).value||'').trim():'';const checkModel=isModelPostcondition(cur.o.validator)&&!cur.closingDialog,beforeModel=checkModel?capturePostcondition(cur.o.validator):null;
  setTimeout(()=>{if(cur&&checkModel&&!validatePostcondition(cur.o.validator,beforeModel)){cur.pending=false;err('postcondition_failed','Постусловие не выполнено: модель не изменилась или значения формы не найдены в сохранённых данных. Проверьте поля и повторите действие.',5);return}if(cur&&cur.o.post==='active'&&!activeTargetConfirmed()){cur.pending=false;err('state_not_confirmed','Переход не подтверждён: ожидаемый раздел или вкладка не стал активным.',3);return}const go=()=>{const continueStep=()=>{if(!beginFollowActionSubstep()&&!beginCloseDialogSubstep())adv()};if(cur.o.q)ask(cur.o.q,continueStep);else continueStep()};if(cur.o.tr){ WARN.push({mission:mode==='t'?SC[SN][0]:null,step:cur.x,norm:cur.o.tr});persistTrainingProgress();note(cur.o.tr,go)}else go();
   if(ev)setTimeout(()=>{const bodyHas=document.body.innerText.includes(ev),stateHas=!!(window.SimStorage&&JSON.stringify(window.SimStorage.captureState().state).includes(ev));if(!bodyHas&&!stateHas)err('save_failed','После сохранения значение «'+ev+'» не найдено ни на экране, ни в сохранённой модели — проверьте форму.',5)},900)},200)}
 else if(e.target.closest('[data-tab],[data-section],.btn,button'))err('wrong_action','Это не тот элемент. Следуйте инструкции.',2)},true);
document.addEventListener('dblclick',e=>{if(!U||mode!='t'||!cur||cur.o.k!='dbl'||e.target.closest('#tr-p,.tr-m'))return;const r=e.target.closest(cur.t[0]);if(r)setTimeout(()=>adv(),250)},true);
document.addEventListener('input',e=>{if(!U||mode!='t'||!cur||cur.o.k!='in')return;const w=find(cur.t[0]);if(w&&w===e.target&&e.target.value)setTimeout(()=>adv(),400)},true);
/* подсветка */
setInterval(()=>{document.querySelectorAll('.tr-hl').forEach(x=>x.classList.remove('tr-hl'));
 if(mode=='t'&&cur&&cur.o.k=='form'){const pr=problems(cur.o.need),cont=Q('#tr-continue');if(!pr.length){if(cont)cont.style.display='block';say('Поля заполнены. Нажмите «Поля заполнены — продолжить», чтобы подтвердить и перейти дальше.',false)}
  else{if(cont)cont.style.display='none';const q=pr.find(x=>x.el);q&&q.el.classList.add('tr-hl');say(pr[0].msg,false)}}
 else if(mode=='t'&&cur){const w=find(cur.t[0],cur.t[1]);w&&w.classList.add('tr-hl')}},300);
function rng(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h=h||1;return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return(h>>>0)%1e5/1e5}}
/* ---- экзамен: 10 заданий из пула, проверка по состоянию данных, без подсказок ---- */
const SS=()=>window.__SIM_S;
const hasAct=p=>{const S=SS(),A=['ВЫДАНО','ПРОДЛЕНО','ГОТОВО К ВЫДАЧЕ','НА ОФОРМЛЕНИИ'];return S.applications.some(a=>a.personId===p.id&&(a.docs||[]).some(d=>A.includes(d.state)))||!!(p.licenses&&p.licenses.length)};
const fioP=p=>[p.lastName,p.firstName,p.middleName].filter(Boolean).join(' ');
const STR=['Ленина','Гагарина','Садовая','Мира','Пушкина','Парковая'],NOU=['ЩИТ','БАСТИОН','ЛИДЕР-ПРОФИ','ЗАСЛОН'],FAM=['СОКОЛОВ','ВОЛКОВ','МОРОЗОВ','ЛЕБЕДЕВ'];
const pad2=n=>String(n).padStart(2,'0');
const L0=a=>(a||[]).length;
const gm=()=>{const S=SS();let n=S.applications.length;S.persons.forEach(p=>{n+=L0(p.addresses)+L0(p.rovdRecords)+L0(p.checks)});S.legals.forEach(l=>{n+=L0(l.rovdRecords)+L0(l.employees)});S.guards.forEach(g=>{n+=L0(g.trainings)+L0(g.exams)+L0(g.certificates)});S.foreigners.forEach(f=>{n+=L0(f.applications)});return n};
const dsum=a=>(a||[]).reduce((n,x)=>n+JSON.stringify(x.docs||'').length,0);
const gd=()=>{const S=SS();let n=dsum(S.applications);S.legals.forEach(l=>{n+=dsum(l.applications)});S.foreigners.forEach(f=>{n+=dsum(f.applications)});S.guards.forEach(g=>{n+=dsum(g.applications)});return n};
const pfp=p=>JSON.stringify([p.addresses||'',(p.weapons||[]).map(w=>w.state),p.archived?1:0]);
const pmap=()=>{const m=new Map();SS().persons.forEach(p=>m.set(p.id,pfp(p)));return m};
const pm=p=>L0(p.addresses)+L0(p.rovdRecords)+L0(p.checks)+SS().applications.filter(a=>a.personId===p.id).length;
const lm=l=>L0(l.rovdRecords)+L0(l.employees),gmz=g=>L0(g.trainings)+L0(g.exams)+L0(g.certificates);
const hasT=(o,t)=>JSON.stringify(o||'').toUpperCase().includes(String(t).toUpperCase());
/* шаблоны заданий; каждый возвращает {k,tgt,text,cnt,mt,ok(b)} */
function XTK(r){const S=SS(),pk=a=>a[Math.floor(r()*a.length)],
 P=S.persons.slice(0,56).filter(p=>!p.archived),PW=S.persons.slice(0,200).filter(p=>!p.archived&&L0(p.weapons)),PA=P.filter(p=>!hasAct(p)),
 L=S.legals.slice(0,56).filter(l=>!l.archived),G=S.guards.slice(0,56).filter(g=>!g.archived),F=S.foreigners.slice(0,56).filter(f=>!f.archived);
 const pt=p=>fioP(p)+' (рег. № '+p.regNo+')';
 return[
 ()=>{const p=pk(P);return{k:'find',e:p,tgt:fioP(p),text:'Откройте карточку физлица '+pt(p)+'.',cnt:()=>0,mt:()=>0,ok:()=>SS().screen==='person'&&SS().selectedId===p.id}},
 ()=>{const p=pk(P),st=pk(STR),h=String(2+Math.floor(r()*40));return{k:'address',e:p,tgt:fioP(p),text:'Физлицу '+pt(p)+': в адресе укажите улицу «'+st+'» и дом '+h+'. Сохраните карточку.',cnt:()=>0,mt:()=>pm(p),ok:()=>L0(p.addresses)&&p.addresses.some(a=>hasT(a.street,st)&&String(a.house)===h)}},
 ()=>{const p=pk(P);return{k:'rovd',e:p,tgt:fioP(p),text:'Добавьте физлицу '+pt(p)+' новую запись РОВД.',cnt:()=>L0(p.rovdRecords),mt:()=>pm(p),ok:b=>L0(p.rovdRecords)>b&&p.rovdRecords.slice(b).some(x=>String(x.caseNo||'').trim())}},
 ()=>{const p=pk(P),d=pad2(1+Math.floor(r()*28))+'.'+pad2(1+Math.floor(r()*12))+'.2026';return{k:'check',e:p,tgt:fioP(p),text:'Оформите физлицу '+pt(p)+' проверку с датой '+d+'.',cnt:()=>L0(p.checks),mt:()=>pm(p),ok:b=>L0(p.checks)>b&&p.checks.some(c=>hasT(c,d))}},
 ()=>{const p=pk(PW),w=pk(p.weapons),ns=w.state==='Утеряно'?'Продано':'Утеряно';return{k:'weapon',e:p,tgt:fioP(p),text:'У физлица '+pt(p)+' переведите оружие '+w.model+' № '+w.number+' в состояние «'+ns+'».',cnt:()=>0,mt:()=>pm(p),ok:()=>p.weapons.some(x=>x.model===w.model&&String(x.number)===String(w.number)&&x.state===ns)}},
 ()=>{const p=pk(PA);return{k:'archive',e:p,tgt:fioP(p),text:'Переведите в архив физлицо '+pt(p)+' (действующих документов нет).',cnt:()=>0,mt:()=>0,ok:()=>p.archived===true}},
 ()=>{const l=pk(L);return{k:'lrovd',e:l,tgt:l.name,text:'Добавьте юрлицу «'+l.name+'» (рег. № '+l.regNo+') новую запись РОВД.',cnt:()=>L0(l.rovdRecords),mt:()=>lm(l),ok:b=>L0(l.rovdRecords)>b&&l.rovdRecords.slice(b).some(x=>String(x.caseNo||'').trim())}},
 ()=>{const l=pk(L),f=pk(FAM);return{k:'lemp',e:l,tgt:l.name,text:'В юрлицо «'+l.name+'» (рег. № '+l.regNo+') добавьте сотрудника с фамилией '+f+'.',cnt:()=>L0(l.employees),mt:()=>lm(l),ok:b=>L0(l.employees)>b&&l.employees.some(e=>hasT(e.fio,f))}},
 ()=>{const g=pk(G),n=pk(NOU);return{k:'gtrain',e:g,tgt:fioP(g),text:'Охраннику '+pt(g)+' добавьте обучение в НОУ «'+n+'».',cnt:()=>L0(g.trainings),mt:()=>gmz(g),ok:b=>L0(g.trainings)>b&&g.trainings.some(t=>hasT(t.nou,n))}},
 ()=>{const g=pk(G),n=pk(NOU);return{k:'gexam',e:g,tgt:fioP(g),text:'Охраннику '+pt(g)+' добавьте экзамен в НОУ «'+n+'».',cnt:()=>L0(g.exams),mt:()=>gmz(g),ok:b=>L0(g.exams)>b&&g.exams.some(t=>hasT(t.nou,n))}},
 ()=>{const g=pk(G),num=String(1000+Math.floor(r()*9000));return{k:'gcert',e:g,tgt:fioP(g),text:'Охраннику '+pt(g)+' добавьте свидетельство с номером '+num+'.',cnt:()=>L0(g.certificates),mt:()=>gmz(g),ok:b=>L0(g.certificates)>b&&g.certificates.some(c=>String(c.number)===num)}},
 ()=>{const f=pk(F),n=()=>L0(f.applications);return{k:'fpet',td:()=>dsum(f.applications),e:f,tgt:fioP(f),text:'Оформите иностранному гражданину '+fioP(f)+' (рег. № '+f.regNo+') новое ходатайство.',cnt:n,mt:n,ok:b=>n()>b&&f.applications.slice(b).some(a=>String(a.docNo||'').trim())}},
 ()=>{const f=pk(F);let num;for(let i=0;i<30;i++){num=String(10000+Math.floor(r()*90000));if(!hasT(f.applications,num))break}return{k:'flic',td:()=>dsum(f.applications),e:f,tgt:fioP(f),text:'Иностранному гражданину '+fioP(f)+' (рег. № '+f.regNo+') оформите лицензию с № бланка '+num+'.',cnt:()=>0,mt:()=>L0(f.applications),ok:()=>hasT(f.applications,num)}},
 ()=>{const l=pk(L);let num;for(let i=0;i<30;i++){num=String(10000+Math.floor(r()*90000));if(!hasT(l.applications,num))break}return{k:'llic',td:()=>dsum(l.applications),e:l,tgt:l.name,text:'Юрлицу «'+l.name+'» (рег. № '+l.regNo+') оформите лицензию с № бланка '+num+'.',cnt:()=>0,mt:()=>lm(l),ok:()=>hasT(l.applications,num)}},
 ()=>{const ser=pk(['ЛПР','РОХ','ЛКО','РСЛ']),a=String(2000000+Math.floor(r()*900000)),b=String(+a+9);return{k:'breg',tgt:ser+' '+a+'–'+b,text:'Поставьте на учёт 10 бланков серии '+ser+' с № '+a+' по № '+b+'.',cnt:()=>L0(SS().blankRegister),mt:()=>0,ok:()=>(SS().blankRegister||[]).some(x=>x.locked&&(x.ops||[]).some(o=>String(o.series).toUpperCase()===ser&&String(o.numFrom)===a&&String(o.numTo)===b))}},
 ()=>{const ser=pk(['ЛПР','РОХ','РСЛ','ЛПЗ']),a=String(1000000+Math.floor(r()*900000)),b=String(+a+49);return{k:'btrans',tgt:ser+' '+a+'–'+b,text:'Выдайте в нижестоящую организацию 50 бланков серии '+ser+' с № '+a+' по № '+b+'.',cnt:()=>0,mt:()=>0,ok:()=>(SS().blankTransfer||[]).some(x=>x.locked&&(x.ops||[]).some(o=>String(o.series).toUpperCase()===ser&&String(o.numFrom)===a&&String(o.numTo)===b))}},
 ()=>{const ser=pk(['ЛПР','РОХ','РСЛ','ЛПЗ']),a=String(3000000+Math.floor(r()*900000)),b=String(+a+49);return{k:'bwo',tgt:ser+' '+a+'–'+b,text:'Спишите 50 бланков серии '+ser+' с № '+a+' по № '+b+' (доверенное лицо обязательно).',cnt:()=>0,mt:()=>0,ok:()=>(SS().blankWriteoff||[]).some(x=>x.locked&&String(x.trustee||'').trim()&&(x.ops||[]).some(o=>String(o.series).toUpperCase()===ser&&String(o.numFrom)===a&&String(o.numTo)===b))}},
 ()=>{const ser=pk(['ЛПР','РОХ','РСЛ','ЛПА']),a=String(5000000+Math.floor(r()*900000)),b=String(+a+49);return{k:'bacc',tgt:ser+' '+a+'–'+b,text:'Примите от нижестоящей организации 50 бланков серии '+ser+' с № '+a+' по № '+b+' (сдающее лицо обязательно).',cnt:()=>0,mt:()=>0,ok:()=>(SS().blankAccept||[]).some(x=>x.locked&&String(x.trustee||'').trim()&&(x.ops||[]).some(o=>String(o.series).toUpperCase()===ser&&String(o.numFrom)===a&&String(o.numTo)===b))}},
 ()=>{const ser=pk(['ЛПР','РОХ','РСЛ','ЛПА']),a=String(7000000+Math.floor(r()*900000)),b=String(+a+49);return{k:'bder',tgt:ser+' '+a+'–'+b,text:'Снимите с учёта 50 бланков серии '+ser+' с № '+a+' по № '+b+' (ответственное лицо обязательно).',cnt:()=>0,mt:()=>0,ok:()=>(SS().blankDeregister||[]).some(x=>x.locked&&String(x.trustee||'').trim()&&(x.ops||[]).some(o=>String(o.series).toUpperCase()===ser&&String(o.numFrom)===a&&String(o.numTo)===b))}},
 ()=>{const ser=pk(['ЛПР','РОХ','РСЛ','ЛПА']),a=String(9000000+Math.floor(r()*900000)),b=String(+a+49);return{k:'bdes',tgt:ser+' '+a+'–'+b,text:'Уничтожьте 50 бланков серии '+ser+' с № '+a+' по № '+b+' (комиссия обязательна).',cnt:()=>0,mt:()=>0,ok:()=>(SS().blankDestroy||[]).some(x=>x.locked&&String(x.trustee||'').trim()&&(x.ops||[]).some(o=>String(o.series).toUpperCase()===ser&&String(o.numFrom)===a&&String(o.numTo)===b))}},
 ()=>{const PA=P.filter(q=>SS().applications.some(a=>a.personId===q.id)),p=pk(PA.length?PA:P);let num;const ap=()=>SS().applications.filter(a=>a.personId===p.id);for(let i=0;i<30;i++){num=String(10000+Math.floor(r()*90000));if(!hasT(ap(),num))break}const dn=(ap()[0]||{}).docNo||'';return{k:'pperm',td:()=>dsum(ap()),e:p,tgt:fioP(p),text:'Физлицу '+pt(p)+' по заявлению № '+dn+' (откройте его в списке заявлений) оформите разрешение с № бланка '+num+'.',cnt:()=>0,mt:()=>pm(p),ok:()=>hasT(ap(),num)}},
 ()=>{const g=pk(G);let num;for(let i=0;i<30;i++){num=String(10000+Math.floor(r()*90000));if(!hasT(g,num))break}return{k:'gud',td:()=>dsum(g.applications),e:g,tgt:fioP(g),text:'Охраннику '+pt(g)+' оформите удостоверение с № бланка '+num+'.',cnt:()=>0,mt:()=>gmz(g),ok:()=>hasT(g,num)}}
 ]}
const FATAL=['delete-person-db','delete-legal-db','delete-legal-cur-db','delete-guard-cur-db','delete-foreigner-db','delete-foreigner-cur-db','adm-dups-merge'];
const FNORM={'adm-dups-merge':'Объединение дублей без сверки ведёт к потере данных и нарушает требование достоверности сведений (закон № 152-ФЗ).'};
const FDEF='Необратимое удаление записи из БД нарушает порядок учёта оружия и его владельцев (закон «Об оружии» № 150-ФЗ) и требования к обработке персональных данных (№ 152-ФЗ).';
const XLIM=45*60e3;let XEND=0;
function startX(){const r=rng(U.seed+'|'+level+'|scenario-v1');activeRng=r;
 if(!SS()){err('system','Нет доступа к состоянию приложения',0);return}
 const tk=XTK(r);let pool=tk.map(f=>f());
 const basic=[0,1,2,4,8,9,14,17];
 if(level==='basic')pool=basic.map(i=>tk[i]()).filter(Boolean);
 else {for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}}
 const count=level==='basic'?8:level==='professional'?12:10;XT=pool.slice(0,count);XI=0;
 const minutes=level==='basic'?60:level==='professional'?35:45;XEND=Date.now()+minutes*60e3;panel();
 const sk=Q('#tr-sk');sk.textContent=mode==='p'?'пропустить':'пропустить (−5)';sk.onclick=xskip;
 const fn=document.createElement('span');fn.id='tr-fin';fn.textContent='завершить';fn.style.cssText='font-size:11px;cursor:pointer;text-decoration:underline;margin-left:8px';sk.after(fn);
 fn.onclick=()=>{if(!fn.dataset.s){fn.dataset.s=1;fn.textContent='точно?';setTimeout(()=>{delete fn.dataset.s;fn.textContent='завершить'},3000)}else fin('finished_by_user')};
 tmr=setInterval(xpoll,600);xshow()}
function xhint(){if(mode!=='p'||taskHints>=3)return;taskHints++;const t=XT[XI];const h={find:'Проверьте, что открыт раздел с нужным типом записи, затем найдите карточку по регистрационному номеру.',address:'В карточке выбранного физлица перейдите к адресам; заполните все требуемые поля и сохраните.',rovd:'Откройте карточку указанного владельца, вкладку РОВД и создайте новую запись.',check:'Перейдите к проверкам выбранного лица; валидатор сверит добавленную запись и дату.',weapon:'Откройте оружие в карточке владельца и используйте изменение состояния именно выбранной единицы.',archive:'Перед архивированием проверьте, что у выбранной записи нет действующих документов.',lrovd:'Откройте карточку выбранного юрлица и вкладку РОВД; создайте новую запись.',lemp:'В карточке юрлица откройте сотрудников и добавьте запись с указанной фамилией.',gtrain:'В карточке охранника найдите вкладку обучения; после заполнения сохраните запись.',gexam:'В карточке охранника откройте экзамены; добавьте запись и проверьте результат.',gcert:'Откройте свидетельства выбранного охранника и сохраните запись с указанным номером.',fpet:'Для иностранца откройте документы и создайте ходатайство; не подменяйте его лицензией.',flic:'Откройте заявление/ходатайство выбранного иностранца и создайте связанную лицензию.',llic:'В заявлении юрлица создайте лицензию; проверьте серию и номер бланка до сохранения.',breg:'В «Бланках» выберите постановку на учёт; сверяйте диапазон номеров и итоговое количество.',btrans:'Выберите выдачу в нижестоящее подразделение и внесите доверенность и диапазон бланков.',bwo:'В списании укажите доверенное лицо; проверьте серию и границы диапазона.',bacc:'В приёме укажите сдающее лицо и проверьте диапазон перед фиксацией операции.',bder:'При снятии с учёта внесите ответственное лицо; сверяйте диапазон.',bdes:'Для уничтожения укажите комиссию и проверьте документ до фиксации необратимой операции.',pperm:'Откройте заявление именно указанного физлица и создайте связанное разрешение.',gud:'В документах охранника создайте удостоверение с указанным номером.'};
 say('Подсказка '+taskHints+'/3: '+(h[t.k]||'Сначала найдите указанную запись, затем выполните операцию и проверьте её сохранение.'),false);const elh=Q('#tr-hint');if(elh)elh.textContent='подсказка ('+(3-taskHints)+')'}
function xshow(){const t=XT[XI];taskHints=0;const hi=Q('#tr-hint');if(hi)hi.textContent='подсказка (3)';t.b=t.cnt();t.g=gm();t.m0=t.mt();t.d0=gd();t.td0=t.td?t.td():0;t.flag=0;t.pm0=pmap();t.pid=SS().persons.indexOf(t.e)>=0?t.e.id:null;cur={t:['x'],x:t.text,o:{},t0:Date.now()};
 Q('#tr-t').textContent='Экзамен';Q('#tr-i').textContent=(mode==='x'?'Экзамен':'Практика')+' — задание '+(XI+1)+'/'+XT.length+'. '+t.text;say(SS().loggedIn?'':'Сначала войдите в систему.');Q('#tr-e').textContent='Штраф: '+PEN}
function xnext(){if(++XI>=XT.length)return fin('completed');xshow()}
function xskip(){const t=XT[XI],pen=mode==='p'?1:5;ST.push({task:XI+1,type:t.k,target:t.tgt,text:t.text,result:'skipped',ms:Date.now()-cur.t0});PEN+=pen;ER.push({ts:new Date().toISOString(),type:'skipped',detail:t.text,penalty:pen,task:XI+1});xnext()}
function colcheck(t){if(t.flag)return;let pb=false;const cm=pmap();cm.forEach((v,id)=>{if(v!==t.pm0.get(id)&&id!==t.pid)pb=true});const bad=pb||(gm()-t.g)!==(t.mt()-t.m0)||(gd()-t.d0)!==((t.td?t.td():0)-t.td0);if(bad){t.flag=1;err('wrong_object','Задание '+(XI+1)+': изменены данные не того объекта — правки должны касаться только «'+t.tgt+'».',5)}}
function xpoll(){if((mode!=='x'&&mode!=='p')||!cur)return;const left=XEND-Date.now();
 if(mode==='x'&&left<=0)return fin('timeout');
 Q('#tr-s').textContent=mode==='x'?'Осталось '+pad2(Math.floor(left/6e4))+':'+pad2(Math.floor(left/1e3)%60):'Прошло '+pad2(Math.floor((Date.now()-T0)/6e4))+':'+pad2(Math.floor((Date.now()-T0)/1e3)%60);
 const S=SS();if(!S.loggedIn)return;const nn=Q('#tr-n');if(nn&&nn.textContent==='Сначала войдите в систему.')say('');const t=XT[XI];let ok=false;try{ok=!!t.ok(t.b)}catch(e){}
 if(!ok){try{colcheck(t)}catch(e){}return}
 if(!ok)return;
 colcheck(t);
 ST.push({task:XI+1,type:t.k,target:t.tgt,text:t.text,result:'done',ms:Date.now()-cur.t0});xnext()}
function xclick(e){const a=e.target.closest('[data-action]');if(!a)return;const ac=a.dataset.action,S=SS();
 if(FATAL.includes(ac)){err('fatal','ФАТАЛЬНАЯ ОШИБКА: необратимое действие. '+(FNORM[ac]||FDEF),30);return}
 if(ac==='blankmove-post'&&a.dataset.kind==='accept'){const w=document.querySelector('[data-bmfield="trustee"]');if(w&&!String(w.value||'').trim()){err('trap','Приём бланков без указания сдающего лица нарушает порядок учёта бланков строгой отчётности.',10)}}
 if(ac==='blankmove-post'&&(a.dataset.kind==='destroy'||a.dataset.kind==='deregister')){const w=document.querySelector('[data-bmfield="trustee"]');if(w&&!String(w.value||'').trim()){if(a.dataset.kind==='destroy')err('fatal','ФАТАЛЬНАЯ ОШИБКА: уничтожение бланков без комиссии — грубое нарушение порядка учёта бланков строгой отчётности, операция необратима.',30);else err('trap','Снятие бланков с учёта без указания ответственного лица нарушает порядок учёта бланков строгой отчётности.',10);return}}
 if(ac==='writeoff-post'){const w=document.querySelector('[data-wfield="trustee"]');if(w&&!String(w.value||'').trim()){err('fatal','ФАТАЛЬНАЯ ОШИБКА: списание бланков без доверенного лица — грубое нарушение порядка учёта бланков строгой отчётности.',30);return}}
 if(ac==='paction'&&a.dataset.pa==='toarchive'){const p=S.persons.find(x=>x.id===S.selectedId);if(p&&hasAct(p))err('trap','Попытка архивации записи с действующими документами: сначала документы должны быть погашены или аннулированы.',10)}}
/* ---- итог ---- */
function fin(why){clearInterval(tmr);const ex=mode==='x',prac=mode==='p',solved=ST.filter(x=>x.result==='done').length,
 rawScore=(ex||prac)?Math.round(solved/Math.max(1,XT.length)*100):Math.round(ST.filter(x=>x.result==='done').length/Math.max(1,tot())*100),
 sc=Math.max(0,Math.min(100,rawScore-PEN)),
 sm={mode:ex?'exam':prac?'practice':'training',level:U.level,score:sc,grade:GR(sc),steps:ex||prac?solved:ST.length,skipped:SK+(ex||prac?ST.filter(x=>x.result==='skipped').length:0),errors:ER.length,fatal:ER.filter(e=>e.type==='fatal').length,penalty:PEN,questions:QN,correct:QOK,durationSec:Math.round((Date.now()-T0)/1e3)};
 if(ex||prac){sm.tasks=XT.length;sm.solved=solved}
 const rep={schemaVersion:1,attemptId:makeId(),scenarioId:ex||prac?'assessment-core-v1':'mission-sequence-v1',seed:U.seed,meta:{fio:U.f,group:U.v,tokenPresent:!!U.tok,tokenTask:U.tok&&U.tok.p.task||null,finished:new Date().toISOString(),reason:why},summary:sm,steps:ST,errors:ER,warnings:WARN,actions:LOG};
 if(ex||prac)rep.tasks=XT.map((t,i)=>({n:i+1,type:t.k,target:t.tgt,text:t.text,result:(ST.find(x=>x.task===i+1)||{}).result||'not_attempted',ms:(ST.find(x=>x.task===i+1)||{}).ms||null}));
 if(U.tok)rep.localTag=seal(U.tok.raw+'::'+JSON.stringify(sm));
 if(!ex&&!prac){clearTrainingProgress();if(window.SimStorage)window.SimStorage.deleteNamed(MISSION_SNAPSHOT_KEY)}
 const saved=saveAttempt(rep);
 const p=Q('#tr-p');p&&p.remove();cur=null;
 const body=ex||prac?'<p>Решено заданий: '+solved+' из '+XT.length+'; штрафы: −'+PEN+'; фатальных ошибок: '+sm.fatal+'.</p>'+XT.map((t,i)=>{const r=(ST.find(x=>x.task===i+1)||{}).result;return '<p>'+(r==='done'?'✅':r==='skipped'?'⏭':'⬜')+' '+(i+1)+'. '+escapeHtml(t.text)+'</p>'}).join(''):'<p>Шагов: '+sm.steps+', пропущено: '+sm.skipped+', ошибок: '+ER.length+', вопросов верно: '+QOK+'/'+QN+'.</p>';
 box('<h2>Итог: оценка '+sm.grade+' ('+sc+'/100)</h2><p>Режим: '+(ex?'Экзамен':prac?'Практика':'Обучение')+'; уровень: '+escapeHtml(U.level)+'; seed: '+escapeHtml(U.seed)+'</p>'+body+ER.slice(0,6).map(e=>'<p>❌ '+escapeHtml(e.detail)+' (−'+e.penalty+')</p>').join('')+'<p>'+(saved?'Попытка сохранена локально в этом браузере.':'Не удалось сохранить попытку локально; скачайте отчёт и сохраните его отдельно.')+'</p><button id="dl">Скачать JSON-отчёт</button> <button id="rs">Начать заново</button> <button id="th">Панель преподавателя</button>');
 Q('#dl').onclick=()=>downloadJson(rep,'report_'+U.f.trim().replace(/[^\p{L}\p{N}_-]+/gu,'_').slice(0,80)+'.json');
 Q('#rs').onclick=()=>location.reload();Q('#th').onclick=showHistory}
function stableSeed(value){let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0).toString(16).padStart(8,'0')}
function makeId(){try{return crypto.randomUUID()}catch(e){return Date.now().toString(36)+'-'+Math.floor(Math.random()*1e9).toString(36)}}
function escapeHtml(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const ATTEMPT_KEY='scuo_training_attempts_v1';
function readAttempts(){try{const a=JSON.parse(localStorage.getItem(ATTEMPT_KEY)||'[]');return Array.isArray(a)?a.filter(validAttempt):[]}catch(e){return[]}}
function validAttempt(x){return !!x&&typeof x==='object'&&x.schemaVersion===1&&typeof x.attemptId==='string'&&x.attemptId.length<=100&&x.meta&&typeof x.meta.fio==='string'&&x.meta.fio.length<=160&&typeof x.meta.group==='string'&&x.meta.group.length<=80&&x.summary&&Number.isFinite(+x.summary.score)&&+x.summary.score>=0&&+x.summary.score<=100&&['training','practice','exam'].includes(x.summary.mode)&&Array.isArray(x.steps)&&x.steps.length<=2000&&Array.isArray(x.errors)&&x.errors.length<=5000&&typeof (x.seed||'')==='string'&&String(x.seed||'').length<=128}
function saveAttempt(rep){try{const a=readAttempts();a.push(rep);localStorage.setItem(ATTEMPT_KEY,JSON.stringify(a.slice(-1000)));return true}catch(e){console.warn('Не удалось сохранить историю попыток локально',e);return false}}
function downloadJson(data,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function csvCell(v){let s=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function exportHistoryCsv(){const a=readAttempts(),rows=[['ФИО','Группа','Режим','Уровень','Оценка','Баллы','Время, сек','Seed','Завершено'],...a.map(x=>[x.meta.fio,x.meta.group,x.summary.mode,x.summary.level,x.summary.grade,x.summary.score,x.summary.durationSec,x.seed,x.meta.finished])];const csv='\ufeff'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const el=document.createElement('a');el.href=url;el.download='scuo-training-results.csv';el.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function showHistory(message=''){const a=readAttempts();const rows=a.slice().reverse().map(x=>'<tr><td>'+escapeHtml(x.meta.finished||'')+'</td><td>'+escapeHtml(x.meta.fio)+'</td><td>'+escapeHtml(x.meta.group)+'</td><td>'+escapeHtml(x.summary.mode)+'</td><td>'+escapeHtml(x.summary.level||'')+'</td><td>'+escapeHtml(x.summary.grade)+' ('+escapeHtml(x.summary.score)+'/100)</td><td>'+escapeHtml(x.seed||'')+'</td></tr>').join('');
 box('<h2>Панель преподавателя — локальная история</h2><p>Записей: '+a.length+'. История хранится только в текущем браузере. Экспортируйте резервную копию для переноса; импорт не выполняет код из файла.</p>'+(message?'<p style="color:#a00">'+escapeHtml(message)+'</p>':'')+'<div style="max-height:42vh;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:11px"><thead><tr><th>Время</th><th>Обучающийся</th><th>Группа</th><th>Режим</th><th>Уровень</th><th>Результат</th><th>Seed</th></tr></thead><tbody>'+(rows||'<tr><td colspan="7">Попыток пока нет.</td></tr>')+'</tbody></table></div><input type="file" id="tr-import" accept="application/json" style="display:none"><button id="tr-export">Экспорт JSON</button> <button id="tr-csv">Экспорт CSV</button> <button id="tr-import-btn">Импорт JSON</button> <button id="tr-back">Назад</button>');
 Q('#tr-export').onclick=()=>downloadJson({schema:'scuo.training.results',version:1,exportedAt:new Date().toISOString(),attempts:readAttempts()},'scuo-training-results.json');Q('#tr-csv').onclick=exportHistoryCsv;
 Q('#tr-back').onclick=login;Q('#tr-import-btn').onclick=()=>Q('#tr-import').click();Q('#tr-import').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>10*1024*1024){showHistory('Импорт отклонён: размер файла превышает 10 МБ.');return}const rd=new FileReader();rd.onload=()=>{try{const obj=JSON.parse(rd.result);if(!obj||obj.schema!=='scuo.training.results'||obj.version!==1||!Array.isArray(obj.attempts)||obj.attempts.length>1000||!obj.attempts.every(validAttempt))throw new Error('Формат или версия файла не поддерживается.');const all=readAttempts(),ids=new Set(all.map(x=>x.attemptId));let n=0;obj.attempts.forEach(x=>{if(!ids.has(x.attemptId)){all.push(x);ids.add(x.attemptId);n++}});localStorage.setItem(ATTEMPT_KEY,JSON.stringify(all.slice(-1000)));showHistory('Импорт завершён. Добавлено записей: '+n+'.')}catch(err){showHistory('Импорт отклонён: '+err.message)}};rd.readAsText(f,'utf-8')}
}
window.addEventListener('load',()=>setTimeout(login,200));
window.Trainer={missions:SC,total:tot,levels:['basic','advanced','professional'],seed:stableSeed,attempts:readAttempts,problems:()=>cur&&cur.o&&cur.o.need?problems(cur.o.need):[],postconditionPassed,countModelField,countTrueField,xt:()=>XT,pen:()=>PEN,er:()=>ER,st:()=>ST};
})();
