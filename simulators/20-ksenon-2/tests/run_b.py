"""Каждая «самостоятельная» миссия запускается отдельно через «Выбрать миссию» на чистой странице —
проверяем, что она не зависит от состояния, оставшегося от предыдущих миссий."""
import json, sys, time
from harness import *
t0=time.time()
results={}
with sync_playwright() as p:
    probe = new_run(p); MIS = load_missions(probe.pg)
    n = len(MIS)
    probe.pg.context.browser.close()
    groups = {4: [4,5,6,7,8]}                      # миссии 5–9 проходятся одной связкой
    skip = {5,6,7,8}
    targets = [i for i in range(1, n) if i not in skip]
    for mi in targets:
        run = new_run(p); pg = run.pg
        pg.click('#pickMission')
        try:
            pg.click(f'.mission-pick-btn[data-mi="{mi}"]')
            for k in groups.get(mi, [mi]):
                run.cur = f'M{k+1} вступление'
                run_mission(run, k, MIS)
        except Exception as e:
            run.bug('ИСКЛЮЧЕНИЕ_В_МИССИИ', mission=mi+1, err=str(e)[:200])
        results[mi+1] = run.findings
        print(f'M{mi+1:>2} {MIS[mi]["title"][:46]:46s}', 'OK' if not run.findings else f'{len(run.findings)} находок')
        for f in run.findings[:3]:
            print('     -', f['kind'], '|', f['at'], '|', f.get('sel','')[:60], '|', (f.get('err') or '')[:70])
        pg.context.browser.close()
print('время, с:', round(time.time()-t0))
json.dump(results, open('result_b.json','w'), ensure_ascii=False, indent=1)
