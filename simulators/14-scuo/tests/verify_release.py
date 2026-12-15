#!/usr/bin/env python3
"""Offline smoke checks for the trainer release. Requires Python 3 and Node.js; no network."""
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
JS = ROOT / "js"

for file in sorted(JS.glob("*.js")):
    subprocess.run(["node", "--check", str(file)], check=True, capture_output=True, text=True)

standalone = ROOT / "standalone.html"
html = standalone.read_text(encoding="utf-8")
blocks = re.findall(r"<script[^>]*>(.*?)</script>", html, re.S | re.I)
if not blocks:
    raise SystemExit("FAIL: standalone HTML has no embedded JavaScript")
with tempfile.TemporaryDirectory() as tmp:
    for i, block in enumerate(blocks):
        script = Path(tmp) / f"inline-{i}.js"
        script.write_text(block, encoding="utf-8")
        subprocess.run(["node", "--check", str(script)], check=True, capture_output=True, text=True)

harness = r'''const fs=require('fs'),vm=require('vm');
const document={querySelector(){return null},querySelectorAll(){return []},addEventListener(){},createElement(){return {}},body:{appendChild(){}}};
const c={console,window:{addEventListener(){},__SIM_S:{}},document,URLSearchParams,sessionStorage:{getItem(){return null},setItem(){}},setInterval(){},clearInterval(){},setTimeout(){},localStorage:{getItem(){return '[]'},setItem(){}},crypto:{randomUUID(){return 'test-id'}},Date,Math,Map,Set,JSON,Array,String,Number,RegExp,Error,decodeURIComponent,escape,atob:()=>''};
vm.createContext(c);for(const f of ['trainer.js','missions2.js'])vm.runInContext(fs.readFileSync(process.argv[1]+'/js/'+f,'utf8'),c);
const t=c.window.Trainer;if(t.missions.length!==40)throw Error('mission count must be 40');if(t.total()!==498)throw Error('step count must be 498');if(t.missions.slice(20).reduce((n,m)=>n+m[2].length,0)!==196)throw Error('new mission group must contain 196 steps');if(t.seed('repeat')!==t.seed('repeat')||t.seed('repeat')===t.seed('different'))throw Error('seed is not deterministic');if(!['basic','advanced','professional'].every(x=>t.levels.includes(x)))throw Error('difficulty levels missing');const ids=new Set(t.missions.map(m=>m.meta&&m.meta.id));if(ids.size!==40||t.missions.some(m=>!m.meta||!m.meta.competencies.length||m[2].some(s=>!s[2].id||!s[2].validator)))throw Error('mission passports or step metadata missing');const actionSteps=t.missions.flatMap(m=>m[2]).filter(s=>s[0]&&typeof s[0][0]==='string'&&s[0][0].startsWith('[data-action='));const saveAction=actionSteps.find(s=>s[0][0]==='[data-action=\"save-address\"]'),blankAction=actionSteps.find(s=>s[0][0]==='[data-action=\"blank-link\"]');if(!actionSteps.length||!saveAction||saveAction[0][1]!=='Сохранить'||!blankAction||!blankAction[0][1]||actionSteps.some(s=>/^(Нажмите|Откройте|Перейдите)\b/i.test(s[0][1])))throw Error('action target text must be extracted as a UI label, not copied from instructions');const app=fs.readFileSync(process.argv[1]+'/js/app.js','utf8')+fs.readFileSync(process.argv[1]+'/js/data.js','utf8');const missing=t.missions.flatMap(m=>m[2].map(s=>s[0]&&s[0][1]).filter(x=>x&&x.length>3&&!app.includes(x)));if(missing.length)throw Error('mission target label missing in app source: '+missing[0]);const before={fingerprint:'before',pairs:[{key:'caseNo',value:'123'}],counts:[0]},after={fingerprint:'after',pairs:before.pairs,counts:[1]};if(!t.postconditionPassed('model-fields-written',before,after)||t.postconditionPassed('model-fields-written',before,{...after,fingerprint:'before',counts:[0]}))throw Error('model-fields-written postcondition is not discriminating');if(!t.postconditionPassed('locked-transition',{fingerprint:'a',lockedCount:0},{fingerprint:'b',lockedCount:1})||t.postconditionPassed('locked-transition',{fingerprint:'a',lockedCount:1},{fingerprint:'b',lockedCount:1}))throw Error('locked-transition postcondition is not discriminating');const fixture={people:[{address:{city:'DemoCity'}},{locked:true}]};if(t.countModelField(fixture,'city','DemoCity')!==1||t.countTrueField(fixture,'locked')!==1)throw Error('recursive model-field counters failed');const validating=t.missions.flatMap(m=>m[2]).filter(s=>s[2].validator==='model-fields-written');const locked=t.missions.flatMap(m=>m[2]).filter(s=>s[2].validator==='locked-transition');if(validating.length<24||locked.length<4)throw Error('save/status postconditions missing from key operations');
const state=fs.readFileSync(process.argv[1]+'/js/app.js','utf8');for(const marker of ['scuo.simulator.state','indexedDB.open','applyStatePayload','scheduleSimSave','restoreState:'])if(!state.includes(marker))throw Error('state persistence marker missing: '+marker);const tr=fs.readFileSync(process.argv[1]+'/js/trainer.js','utf8');for(const marker of ['scuo_trainer_progress_v1','scuo.mission.snapshot','restoreMissionSnapshot','postcondition_failed'])if(!tr.includes(marker))throw Error('trainer persistence/postcondition marker missing: '+marker);
console.log('trainer registry, postconditions and persistence: PASS ('+t.missions.length+' missions, '+t.total()+' steps; 196 new steps; target labels found; '+validating.length+' field-persistence and '+locked.length+' status-transition checks)');'''
subprocess.run(["node", "-e", harness, str(ROOT)], check=True, text=True)
subprocess.run(["node", str(ROOT / "tests" / "state_logic_test.js"), str(JS / "app.js")], check=True, text=True)
external = len(re.findall(r"<(?:script|link)[^>]+(?:src|href)=[\"']https?://", html, re.I))
if external:
    raise SystemExit(f"FAIL: found {external} external script/style dependencies")
print(f"PASS: JS syntax, standalone inline script, deterministic seed, 3 levels, no external dependencies ({standalone.stat().st_size} bytes)")
