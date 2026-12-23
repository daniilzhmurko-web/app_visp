import json, sys, time
from harness import *
t0=time.time()
with sync_playwright() as p:
    run = new_run(p)
    pg = run.pg
    MIS = load_missions(pg)
    pg.click('#startTraining')
    for mi in range(len(MIS)):
        run.cur = f'M{mi+1} вступление'
        try:
            run_mission(run, mi, MIS)
        except Exception as e:
            run.bug('ИСКЛЮЧЕНИЕ_В_МИССИИ', mission=mi+1, err=str(e)[:300]); break
    try: final = pg.evaluate("typeof TR!=='undefined' && TR ? {SN:TR.SN, G:TR.G, TOT:TR.TOT, score:TR.score, done:TR.done} : null")
    except Exception as e: final = 'ошибка: ' + str(e)[:80]
    try: all_tasks = pg.evaluate("EXAM_TASKS.map(t=>t.id)")
    except Exception: all_tasks = []
    out = dict(findings=run.findings, alerts=run.alerts, first_true=run.first_true, never=[t for t in all_tasks if t not in run.first_true], final=final, seconds=round(time.time()-t0))
    json.dump(out, open('result_a.json','w'), ensure_ascii=False, indent=1)
    print('финал:', final, '| время, с:', out['seconds'])
    print('НАХОДОК:', len(run.findings))
    for f in run.findings: print(' -', f['kind'], '|', f['at'], '|', f.get('sel',''), '|', (f.get('err') or '')[:90])
    print('ЗАДАНИЯ ЭКЗАМЕНА, не засчитанные ни одной миссией:', out['never'])
    print('нативных alert/confirm за прогон:', len(run.alerts))
    pg.context.browser.close()
