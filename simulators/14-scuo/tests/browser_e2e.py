#!/usr/bin/env python3
"""Playwright smoke/integration run for all 40 learning missions (offline/local HTTP)."""
from __future__ import annotations
import json, re, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeout

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/standalone.html'
START_MISSION = max(1, int(sys.argv[2])) if len(sys.argv) > 2 else 1
CHECK_RESTART = len(sys.argv) > 3 and sys.argv[3] == '--check-restart'
OUT = Path(__file__).resolve().parent / 'browser_e2e_report.json'


def norm(s): return re.sub(r'\s+', ' ', s or '').strip()
def global_step(page):
    txt = page.locator('#tr-s').inner_text() if page.locator('#tr-s').count() else ''
    m = re.search(r'(\d+)\s+из\s+(\d+)', txt)
    return (int(m.group(1)), int(m.group(2))) if m else (None, None)
def fill_declared(page, need, serial):
    for field in need or []:
        loc = page.locator(field['s']).first
        if not loc.count() or not loc.is_visible():
            raise RuntimeError(f"form target missing: {field.get('l')} [{field.get('s')}]")
        if loc.get_attribute('readonly') is not None or loc.is_disabled():
            if norm(loc.input_value()): continue
            raise RuntimeError(f"readonly/disabled required field is empty: {field.get('l')} [{field.get('s')}]")
        if field.get('v') is not None:
            value = str(field['v'])
        elif field.get('f') == 'date':
            value = f'{serial % 28 + 1:02d}.{(serial // 28) % 12 + 1:02d}.{2026 + serial // 336}'
        elif field.get('f') == 'num':
            value = str(8100000 + serial)
        else:
            value = f'DemoEntry{serial}'
        loc.fill(value)

def visible_candidates(page, selector, label):
    sel = selector or '[data-action],button,.btn,a,.tab,.side-item,.tbtn,label,th'
    all_locs = page.locator(sel)
    candidates=[]
    for i in range(min(all_locs.count(), 2000)):
        x=all_locs.nth(i)
        try:
            if not x.is_visible(): continue
            text=norm(x.inner_text(timeout=250))
            candidates.append((x,text))
        except Exception:
            continue
    if label:
        q=norm(label).lower()
        exact=[x for x,t in candidates if t.lower()==q]
        matches=exact or [x for x,t in candidates if q in t.lower()]
        if matches: candidates=[(x,norm(x.inner_text())) for x in matches]
        elif len(candidates)!=1: return None
    if not candidates: return None
    candidates.sort(key=lambda x:len(x[1]))
    return candidates[0][0]

def answer_question(page, q):
    if not page.locator('.tr-o').count(): return False
    pieces=(q or '').split('|')
    if len(pieces)<2: raise RuntimeError('question has no answer key')
    answer=pieces[1].strip()
    options=page.locator('.tr-o')
    target=None
    for i in range(options.count()):
        btn=options.nth(i)
        if norm(btn.inner_text())==norm(answer): target=btn; break
    if target is None: raise RuntimeError(f'correct answer option not found: {answer!r}')
    target.click(timeout=3000)
    page.locator('.tr-answer-feedback.correct').wait_for(timeout=3000)
    return True

def drain_interstitials(page, q):
    for _ in range(5):
        if page.locator('#tr-ok').count():
            page.locator('#tr-ok').click(timeout=3000)
            page.wait_for_timeout(100)
            continue
        if answer_question(page,q):
            page.locator('#tr-answer-continue').wait_for(timeout=3000)
            page.locator('#tr-answer-continue').click(timeout=3000)
            page.wait_for_timeout(100)
            continue
        break

def main():
    result={'url':BASE,'startedAt':time.strftime('%Y-%m-%dT%H:%M:%S'),'missions':[],'errors':[],'consoleErrors':[],'completed':False}
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True)
        context=browser.new_context(viewport={'width':1440,'height':1000})
        page=context.new_page()
        page.set_default_timeout(3500)
        page.on('pageerror',lambda e:result['consoleErrors'].append(str(e)))
        page.goto(BASE+f'?mission={START_MISSION}',wait_until='domcontentloaded',timeout=60000)
        page.locator('#fi').wait_for(timeout=20000)
        # Synthetic classroom identity only.
        page.locator('#fi').fill('Demo Learner')
        page.locator('#vz').fill('Demo Group 01')
        if START_MISSION > 1 and page.locator('#loginUser').count():
            page.locator('#loginUser').fill('demo')
            page.locator('#loginPass').fill('demo')
            page.locator('[data-action="login"]').evaluate('(e)=>e.click()')
            page.evaluate('window.__SIM_S.autoSearchDone=true')
        page.locator('#go').click()
        page.locator('#tr-i').wait_for(timeout=10000)
        page.wait_for_timeout(250)
        missions=page.evaluate('window.Trainer.missions.map(m=>({title:m[0],steps:m[2].map(s=>({target:s[0],instruction:s[1],options:s[2]||{}}))}))')
        step_serial=0; expected_global=global_step(page)[0] or 1
        for mi,mission in enumerate(missions[START_MISSION-1:],start=START_MISSION-1):
            record={'id':mi+1,'title':mission['title'],'expected':len(mission['steps']),'advanced':0,'autoSkipped':0,'errors':[]}
            result['missions'].append(record)
            for si,step in enumerate(mission['steps']):
                step_serial+=1
                target=step.get('target') or [None,None]
                opt=step.get('options') or {}
                # Let the simulator's explicit optional-target timer handle absent optional UI.
                now,_=global_step(page)
                if now is None: raise RuntimeError('trainer step counter disappeared')
                if now>expected_global:
                    record['autoSkipped']+=now-expected_global
                    expected_global=now
                if now!=expected_global:
                    raise RuntimeError(f"unexpected progress before mission {mi+1} step {si+1}: got {now}, expected {expected_global}")
                shown=norm(page.locator('#tr-i').inner_text())
                if step['instruction'] and norm(step['instruction']) not in shown:
                    raise RuntimeError(f"wrong current instruction at M{mi+1}-S{si+1}: {shown!r}; expected {step['instruction']!r}")
                if page.locator('#tr-t').count() and norm(page.locator('#tr-t').inner_text())!=norm(mission['title']):
                    raise RuntimeError(f"mission title mismatch at M{mi+1}-S{si+1}")
                did_action=False
                if opt.get('k')=='form':
                    fill_declared(page,opt.get('need'),step_serial)
                    page.locator('#tr-continue').wait_for(state='visible',timeout=5000)
                    page.wait_for_timeout(400)
                    if global_step(page)[0]!=expected_global:
                        raise RuntimeError(f'form step auto-advanced without confirmation at M{mi+1}-S{si+1}')
                    page.locator('#tr-continue').click(timeout=3000)
                    did_action=True
                elif opt.get('k')=='in':
                    selector=(target[0] or (target[1][0] if target and target[1] else ''))
                    field=page.locator(selector).first
                    if not field.count() or not field.is_visible():
                        if opt.get('opt'): page.wait_for_timeout(1900)
                        else: raise RuntimeError(f'input target missing {selector}')
                    else:
                        field.fill(str(opt.get('v') or f'Demo{step_serial}'))
                        did_action=True
                else:
                    if opt.get('need'): fill_declared(page,opt['need'],step_serial)
                    if opt.get('k')=='dbl':
                        loc=visible_candidates(page,target[0] if target else None,target[1] if len(target)>1 else '')
                        if loc is None and opt.get('opt'): page.wait_for_timeout(1900)
                        elif loc is None: raise RuntimeError('double-click target not found')
                        else: loc.dblclick(timeout=3000); did_action=True
                    else:
                        loc=visible_candidates(page,target[0] if target else None,target[1] if len(target)>1 else '')
                        if loc is None:
                            if opt.get('opt'): page.wait_for_timeout(1900)
                            else: raise RuntimeError(f"click target missing: {target!r}; current={norm(page.locator('#tr-i').inner_text())!r}; modal={norm(page.locator('#modalRoot').inner_text())[:800]!r}")
                        else:
                            try: loc.click(timeout=3000)
                            except PlaywrightTimeout as exc: raise RuntimeError(f"target is obscured M{mi+1}-S{si+1} {step['instruction']!r}; modal={norm(page.locator('#modalRoot').inner_text())[:600]!r}; targetText={norm(loc.inner_text())!r}") from exc
                            did_action=True
                # Questions and notices can be triggered by a valid action.
                page.wait_for_timeout(220)
                drain_interstitials(page,opt.get('q',''))
                close_cfg=opt.get('closeDialog')
                follow_cfg=opt.get('followAction')
                for _ in range(4 if close_cfg or follow_cfg else 0):
                    if not page.locator('#tr-i').count(): break
                    instruction=norm(page.locator('#tr-i').inner_text())
                    if close_cfg and close_cfg.get('prompt','') in instruction:
                        sub=visible_candidates(page,close_cfg.get('selector'),close_cfg.get('label',''))
                        if sub is None: raise RuntimeError(f"dialog close substep target missing: {close_cfg}; instruction={instruction!r}; modal={norm(page.locator('#modalRoot').inner_text())[:800]!r}; content={norm(page.locator('#content').inner_text())[:500]!r}")
                        sub.click(timeout=3000)
                    elif follow_cfg and follow_cfg.get('prompt','') in instruction:
                        sub=visible_candidates(page,follow_cfg.get('selector'),follow_cfg.get('label',''))
                        if sub is None: raise RuntimeError(f"follow-up action target missing: {follow_cfg}; instruction={instruction!r}; state={page.evaluate('({tab:window.__SIM_S.tab,screen:window.__SIM_S.screen,auditViewOpen:window.__SIM_S.auditViewOpen})')}; body={norm(page.locator('#content').inner_text())[:800]!r}")
                        sub.click(timeout=3000)
                    else: break
                    page.wait_for_timeout(320)
                # Form and input steps advance asynchronously after their validators run.
                deadline=time.time()+5.0
                finished=False
                while time.time()<deadline:
                    page.wait_for_timeout(120)
                    drain_interstitials(page,opt.get('q',''))
                    now,_=global_step(page)
                    if now is not None and now>expected_global: break
                    if mi==len(missions)-1 and si==len(mission['steps'])-1 and page.locator('.tr-m').count() and norm(page.locator('.tr-m').inner_text()).startswith('Итог'): 
                        finished=True; break
                now,_=global_step(page)
                if finished and mi==len(missions)-1 and si==len(mission['steps'])-1:
                    record['advanced']+=1; expected_global+=1
                elif now is None or now<=expected_global:
                    msg=page.locator('#tr-n').inner_text() if page.locator('#tr-n').count() else ''
                    diag=page.evaluate("""()=>{const s=window.SimStorage.captureState().state,p=(s.persons||[]).find(x=>x.id===s.selectedId);return {selectedId:s.selectedId,screen:s.screen,person:p&&{id:p.id,addresses:p.addresses},fields:[...document.querySelectorAll('input,textarea,select')].map(e=>({key:e.getAttribute('data-afield'),value:e.value,visible:!!e.offsetParent})).filter(x=>x.key),post:window.__postDebug}}""");raise RuntimeError(f"step did not advance M{mi+1}-S{si+1} (action={did_action}, note={msg!r}, current={norm(page.locator('#tr-i').inner_text()) if page.locator('#tr-i').count() else 'missing'!r}, question={norm(page.locator('.tr-m').inner_text()) if page.locator('.tr-m').count() else ''!r}, diag={diag})")
                else:
                    record['advanced']+=1
                    record['autoSkipped']+=max(0,now-expected_global-1)
                    expected_global=now
            result['missions'][-1]=record
            print(f"M{mi+1:02d} PASS {record['advanced']}/{record['expected']} (auto-skip {record['autoSkipped']})")
        # The final report screen replaces the step panel after all missions.
        result['completed']=norm(page.locator('.tr-m').inner_text()).startswith('Итог') if page.locator('.tr-m').count() else False
        result['finalGlobalStep']=global_step(page)[0]
        result['trainingErrors']=page.evaluate('window.Trainer.er().map(x=>({type:x.type,mission:x.mission,step:x.step,detail:x.detail}))')
        result['finishedAt']=time.strftime('%Y-%m-%dT%H:%M:%S')
        if CHECK_RESTART:
            if not result['completed']: raise RuntimeError('restart check requires a completed training attempt')
            page.locator('#rs').click(timeout=3000)
            page.locator('#fi').wait_for(timeout=15000)
            if page.locator('#tr-i').count(): raise RuntimeError('restart left the completed training panel active')
            result['restartVerified']=True
        context.close();browser.close()
    OUT.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
    if not result['completed'] or result['consoleErrors'] or result['trainingErrors']:
        raise SystemExit(f"FAIL: completed={result['completed']}, pageErrors={len(result['consoleErrors'])}, trainerErrors={len(result['trainingErrors'])}; report={OUT}")
    print(f'PASS: all missions complete, report: {OUT}')

if __name__=='__main__':
    try: main()
    except Exception as e:
        print('E2E FAIL:',e)
        raise
