/* Демо-данные для тренажёра: заявления юрлиц на получение лицензии (без выданной лицензии) */
(function(){
const S=window.__SIM_S;if(!S||!S.legals)return;
const tpl=(S.legals.find(l=>(l.applications||[]).length)||{}).applications;
const base=tpl&&tpl[0]?JSON.parse(JSON.stringify(tpl[0])):{blankType:'Лицензия',essence:'(ЛПР) Лицензия на приобретение оружия (патронов) на территории РФ',actionType:'Получение лицензии на приобретение оружия и патронов',reissueReason:'',ovdd:'ЦЛРР ГУ МВД России по Московской области',ticketIssued:false,acceptedBy:'Лагутин А. С.',prevDoc:{type:'',number:'',series:'',issueDate:''}};
let k=0;
S.legals.slice(0,56).forEach(l=>{
 if(l.archived||(l.applications&&l.applications.length))return;
 const a=JSON.parse(JSON.stringify(base));
 k++;a.id=9000+k;a.legalId=l.id;delete a.personId;a.docNo=String(300+k);a.appealDate='01.12.2026';a.result='';a.stateDate='';a.docs=[];
 l.applications=[a];
});
})();

/* Заявления физлиц на разрешение (без выданного разрешения) */
(function(){
const S=window.__SIM_S;if(!S||!S.persons||!S.applications)return;
const t=S.applications.find(a=>a.personId);
const base=t?JSON.parse(JSON.stringify(t)):{blankType:'Разрешение',essence:'(РОХА) Разрешение на хранение и ношение охотничьего пневматического, огнестрельного оружия',actionType:'Получение разрешения на хранение и ношение охотничьего оружия и патронов к нему',reissueReason:'',ovdd:'ЦЛРР ГУ МВД России по Московской области',ticketIssued:false,acceptedBy:'Девочкин В. В.'};
base.prevDoc={type:'',number:'',series:'',issueDate:''};
let k=0;
S.persons.slice(0,56).forEach(p=>{
 if(p.archived||S.applications.some(a=>a.personId===p.id))return;
 const a=JSON.parse(JSON.stringify(base));
 k++;a.id=8000+k;a.personId=p.id;delete a.legalId;delete a.foreignerId;a.docNo=String(100+k)+'-06-26-РОХА';a.appealDate='02.12.2026';a.reissueReason='';a.result='';a.stateDate='';a.docs=[];
 S.applications.push(a);
});
})();
