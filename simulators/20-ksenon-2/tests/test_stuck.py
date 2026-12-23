import json
from harness import *
res = []
def check(name, cond, extra=''):
    res.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name, extra)
def vis(pg): return pg.evaluate("(()=>{const b=document.getElementById('coachRestart'); return !!b && !b.hidden && b.getClientRects().length>0})()")
def note(pg): return pg.evaluate("document.getElementById('coachNote').textContent")
def start(p, mi):
    run = new_run(p); pg = run.pg
    pg.click('#pickMission'); pg.click(f'.mission-pick-btn[data-mi="{mi}"]'); pg.wait_for_selector('#tgo'); pg.click('#tgo')
    return run, pg
with sync_playwright() as p:
    # 1. элемент пропал с экрана
    run, pg = start(p, 2)       # М3, шаг 1: #description
    pg.wait_for_selector('#description'); pg.wait_for_timeout(1200)
    check('нет ложной тревоги, пока элемент на экране', not vis(pg))
    pg.click('[data-newchild="Черновики ИК"]')
    pg.wait_for_timeout(1500)
    check('через 1,5 с кнопка ещё не показана (порог ~3 с)', not vis(pg))
    pg.wait_for_timeout(2600)
    check('кнопка «Начать миссию заново» появилась', vis(pg))
    check('объяснение причины показано', 'нет на экране' in note(pg), '| ' + note(pg)[:60])
    pg.click('#coachRestart'); pg.wait_for_selector('#description', timeout=3000)
    st = pg.evaluate("({SN:TR.SN, SI:TR.SI, G:TR.G, r:TR.restarts, cur:current})")
    check('миссия начата заново: шаг 1, раздел «Все»', st['SN']==2 and st['SI']==0 and st['cur']=='Все' and st['r']==1, str(st))
    check('после перезапуска кнопка скрыта, сообщение очищено', not vis(pg) and note(pg)=='')
    run.pg.context.browser.close()

    # 2. элемент закрыт чужим окном
    run, pg = start(p, 2); pg.wait_for_selector('#description')
    pg.click('[data-action="settings"]'); pg.wait_for_selector('#sessionCancel')
    pg.wait_for_timeout(4200)
    check('окно поверх цели: кнопка показана', vis(pg))
    check('объяснение про открытое окно', 'окном' in note(pg), '| ' + note(pg)[:60])
    pg.click('#sessionCancel'); pg.wait_for_timeout(900)
    check('окно закрыто: тревога снята сама', not vis(pg) and note(pg)=='')
    run.pg.context.browser.close()

    # 3. откат внутри связки М5–М9 к началу М5 + пересчёт счётчика шагов
    run, pg = start(p, 4)
    MIS = load_missions(pg)
    for k in (4, 5):
        if k == 5:
            pg.wait_for_selector('#tgo'); pg.click('#tgo')
            for sj, st in enumerate(MIS[5]['steps'][:2]): do_step(run, 5, sj, st)
        else:
            for sj, st in enumerate(MIS[4]['steps']): do_step(run, 4, sj, st)
    pg.click('[data-newchild="Черновики ИК"]'); pg.wait_for_timeout(4200)
    pos = pg.evaluate("[TR.SN, TR.SI]")
    check('застряли в М6 — кнопка показана', vis(pg), str(pos))
    pg.click('#coachRestart'); pg.wait_for_selector('#rows tr[data-index]', timeout=3000)
    st = pg.evaluate("({SN:TR.SN, SI:TR.SI, G:TR.G})")
    expectG = sum(len(m['steps']) for m in MIS[:4])
    check('откат к началу М5 (связка), счётчик шагов пересчитан', st['SN']==4 and st['SI']==0 and st['G']==expectG, f"{st}, ожидали G={expectG}")
    run.pg.context.browser.close()

    # 4. отчёт и итоговый диалог содержат число перезапусков
    run, pg = start(p, 2); pg.wait_for_selector('#description')
    pg.click('[data-newchild="Черновики ИК"]'); pg.wait_for_timeout(4200); pg.click('#coachRestart'); pg.wait_for_selector('#description')
    pg.click('#coachStop'); pg.click('#stopYes'); pg.wait_for_selector('#reportDl')
    txt = pg.inner_text('#modalBody')
    check('в итоговом диалоге указан перезапуск', 'Перезапусков миссий: 1' in txt)
    run.pg.context.browser.close()
bad=[n for n,ok in res if not ok]
print('\nИТОГО:', len(res)-len(bad), 'из', len(res), 'проверок успешно', ('— ПРОВАЛ: '+str(bad)) if bad else '')
