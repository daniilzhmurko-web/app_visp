#!/usr/bin/env python3
"""Browser checks for training progress recovery and per-mission snapshot reset."""
import json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/standalone.html'
OUT = Path(__file__).resolve().parent / 'browser_lifecycle_report.json'


def prepare_classroom(page):
    page.locator('#fi').fill('Lifecycle Test Learner')
    page.locator('#vz').fill('Lifecycle Group')


def main():
    report={'url':BASE,'startedAt':time.strftime('%Y-%m-%dT%H:%M:%S'),'checks':{}}
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True)
        context=browser.new_context(viewport={'width':1440,'height':1000})
        page=context.new_page(); page.set_default_timeout(5000)

        # Recovery: advance one step, reload, and resume the saved mission position.
        page.goto(BASE+'?mission=1',wait_until='domcontentloaded',timeout=60000)
        page.locator('#fi').wait_for(timeout=20000); prepare_classroom(page); page.locator('#go').click()
        page.locator('#tr-i').wait_for(timeout=10000)
        page.locator('#loginUser').fill('recovery-check')
        page.wait_for_function("document.querySelector('#tr-i')?.innerText.includes('Введите пароль')",timeout=10000)
        saved_instruction=page.locator('#tr-i').inner_text()
        page.on('dialog',lambda d:d.accept())
        page.reload(wait_until='domcontentloaded',timeout=60000)
        page.locator('#fi').wait_for(timeout=20000); prepare_classroom(page); page.locator('#go').click()
        page.wait_for_function("document.querySelector('#tr-i')?.innerText.includes('Введите пароль')",timeout=15000)
        if 'Введите пароль' not in page.locator('#tr-i').inner_text(): raise RuntimeError('training recovery did not resume at the saved step')
        report['checks']['recovery']={'passed':True,'beforeReload':saved_instruction,'afterReload':page.locator('#tr-i').inner_text()}

        # Entry with an already authenticated simulator must not penalize non-applicable login steps.
        entry=context.new_page(); entry.set_default_timeout(5000)
        entry.goto(BASE+'?mission=1',wait_until='domcontentloaded',timeout=60000)
        entry.locator('#loginUser').wait_for(timeout=20000)
        entry.locator('#loginUser').fill('demo'); entry.locator('#loginPass').fill('demo')
        entry.locator('[data-action="login"]').evaluate('(e)=>e.click()')
        entry.evaluate('window.__SIM_S.autoSearchDone=true')
        entry.locator('#fi').wait_for(timeout=20000); prepare_classroom(entry); entry.locator('#go').click()
        entry.wait_for_function("document.querySelector('#tr-i')?.innerText.includes('Ввод данных')",timeout=15000)
        done=entry.evaluate("window.Trainer.st().slice(0,3).every(x=>x.result==='done'&&x.auto==='already-authenticated')")
        if not done: raise RuntimeError('already-authenticated entry did not bypass non-applicable login steps')
        entry.locator('[data-action="tab"][data-tab="input"]').click(click_count=2,delay=0)
        entry.wait_for_function("!document.querySelector('#tr-i')?.innerText.includes('Ввод данных')",timeout=10000)
        no_entry_penalty=entry.locator('#tr-e').inner_text().strip().endswith('0')
        if not no_entry_penalty: raise RuntimeError('repeated valid tab click added an unexpected penalty')
        report['checks']['alreadyAuthenticatedEntry']={'passed':True,'penalty':entry.locator('#tr-e').inner_text(),'instruction':entry.locator('#tr-i').inner_text(),'duplicateClickPenalty':False}

        # Quick-entry dialog must keep its note icon small and its cancel action reachable on a short viewport.
        dialog_page=context.new_page(); dialog_page.set_viewport_size({'width':1024,'height':700}); dialog_page.set_default_timeout(5000)
        dialog_page.goto(BASE,wait_until='domcontentloaded',timeout=60000)
        dialog_page.locator('#loginUser').wait_for(timeout=20000)
        dialog_page.locator('#loginUser').fill('demo'); dialog_page.locator('#loginPass').fill('demo')
        dialog_page.locator('[data-action="login"]').evaluate('(e)=>e.click()')
        dialog_page.evaluate('window.__SIM_S.autoSearchDone=true')
        dialog_page.locator('#fi').wait_for(timeout=10000); prepare_classroom(dialog_page)
        dialog_page.locator('input[name="md"][value="p"]').check(); dialog_page.locator('#go').click()
        dialog_page.locator('[data-action="tab"][data-tab="input"]').click()
        dialog_page.locator('[data-action="section"][data-section="persons"]').click()
        dialog_page.locator('[data-action="open-search"]').first.click()
        dialog_page.locator('#modalRoot [data-action="do-search"]').click()
        dialog_page.locator('#content tr.row').first.dblclick()
        dialog_page.locator('[data-action="quick-input"]').click()
        cancel=dialog_page.locator('#modalRoot [data-action="formdlg-cancel"]').last
        cancel.wait_for(state='visible',timeout=5000)
        dlg_metrics=dialog_page.locator('#modalRoot .form-dlg').evaluate("e=>({height:e.getBoundingClientRect().height,bottom:e.getBoundingClientRect().bottom,iconWidth:e.querySelector('.fd-note svg')?.getBoundingClientRect().width})")
        if dlg_metrics['bottom']>700 or not dlg_metrics['iconWidth'] or dlg_metrics['iconWidth']>20:
            raise RuntimeError(f'quick-entry modal layout is broken: {dlg_metrics}')
        report['checks']['quickInputModalLayout']={'passed':True,**dlg_metrics,'cancelVisible':True}

        # Mission reset: mutate a model field after the snapshot, then restore it via the UI.
        reset_page=context.new_page(); reset_page.set_default_timeout(5000)
        reset_page.on('dialog',lambda d:d.accept())
        reset_page.goto(BASE+'?mission=21',wait_until='domcontentloaded',timeout=60000)
        reset_page.locator('#fi').wait_for(timeout=20000)
        reset_page.locator('#loginUser').fill('demo'); reset_page.locator('#loginPass').fill('demo')
        reset_page.locator('[data-action="login"]').evaluate('(e)=>e.click()')
        reset_page.evaluate('window.__SIM_S.autoSearchDone=true')
        prepare_classroom(reset_page); reset_page.locator('#go').click()
        reset_page.locator('#tr-i').wait_for(timeout=10000)
        original=reset_page.evaluate('window.__SIM_S.persons[0].lastName')
        reset_page.evaluate("window.__SIM_S.persons[0].lastName='__RESET_TEST__'")
        reset_page.locator('#tr-reset').click()
        reset_page.wait_for_function("document.querySelector('#tr-n')?.innerText.includes('Миссия сброшена к снимку исходного состояния')",timeout=15000)
        restored=reset_page.evaluate('window.__SIM_S.persons[0].lastName')
        if restored!=original: raise RuntimeError(f'mission reset did not restore model data: expected {original!r}, got {restored!r}')
        if 'Шаг 1/' not in reset_page.locator('#tr-i').inner_text(): raise RuntimeError('mission reset did not return to the first step')
        report['checks']['missionReset']={'passed':True,'modelRestored':restored==original,'step':reset_page.locator('#tr-i').inner_text()}

        # Practice task 6 is a guard exam. Ensure NOU can be edited, saved, and observed by the task validator.
        exam=context.new_page(); exam.set_default_timeout(5000)
        exam.goto(BASE,wait_until='domcontentloaded',timeout=60000)
        exam.locator('#loginUser').wait_for(timeout=20000)
        exam.locator('#loginUser').fill('demo'); exam.locator('#loginPass').fill('demo')
        exam.locator('[data-action="login"]').evaluate('(e)=>e.click()')
        exam.evaluate('window.__SIM_S.autoSearchDone=true')
        exam.locator('#fi').wait_for(timeout=20000); prepare_classroom(exam)
        exam.locator('input[name="md"][value="p"]').check()
        exam.locator('#go').click(); exam.locator('#tr-i').wait_for(timeout=10000)
        for _ in range(5):
            exam.locator('#tr-sk').click(); exam.wait_for_timeout(120)
        task=exam.evaluate('window.Trainer.xt()[5] && ({kind:window.Trainer.xt()[5].k, text:window.Trainer.xt()[5].text, guardId:window.Trainer.xt()[5].e.id, name:[window.Trainer.xt()[5].e.lastName,window.Trainer.xt()[5].e.firstName,window.Trainer.xt()[5].e.middleName].filter(Boolean).join(" ")})')
        if not task or task['kind']!='gexam': raise RuntimeError(f'expected practice task 6 to be guard exam, got {task}')
        expected_nou=task['text'].split('НОУ «',1)[1].split('»',1)[0]
        exam.locator('[data-action="tab"][data-tab="input"]').click()
        exam.locator('[data-action="section"][data-section="guards"]').click()
        exam.locator('#modalRoot [data-field="gs_last"]').fill(task['name'].split()[0])
        exam.locator('#modalRoot [data-action="do-gsearch"]').click()
        row=exam.locator(f'#content tr.row[data-id="{task["guardId"]}"]')
        row.wait_for(timeout=10000); row.dblclick()
        exam.locator('[data-action="gpaction"][data-pa="gexam"]').click()
        exam.locator('[data-action="create-exam"]').click()
        nou=exam.locator('#content [data-efield="nou"]')
        if nou.get_attribute('readonly') is not None: raise RuntimeError('exam NOU input is still readonly')
        nou.fill(expected_nou); exam.locator('[data-action="save-exam"]').click()
        exam.wait_for_function("document.querySelector('#tr-i')?.innerText.includes('задание 7/8')",timeout=10000)
        saved_nou=exam.evaluate('id=>window.__SIM_S.guards.find(g=>g.id===id).exams.at(-1).nou',task['guardId'])
        if saved_nou!=expected_nou: raise RuntimeError(f'exam NOU was not saved: {saved_nou!r}, expected {expected_nou!r}')
        report['checks']['guardExamNOU']={'passed':True,'nOU':saved_nou,'nextTaskShown':True}

        report['finishedAt']=time.strftime('%Y-%m-%dT%H:%M:%S')
        context.close(); browser.close()
    OUT.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(f"PASS: recovery and mission reset verified; report: {OUT}")

if __name__=='__main__':
    main()
