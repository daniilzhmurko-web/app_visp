"""Ситуации, о которых сообщили пользователи: человек делает НЕ то, что ожидает сценарий
(неверный файл, пустое имя, поиск без родственников, часть полей, отмена подтверждения).
Сценарий не должен засчитывать такой шаг, а панель должна объяснить, что исправить."""
import subprocess, time, os, tempfile, json
from harness import *

PORT = 8765
HTTP = f'http://127.0.0.1:{PORT}/index.html'
res = []
def check(name, cond, extra=''):
    res.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name, extra)

def state(pg): return pg.evaluate("[TR.SN, TR.SI, TR.G]")
def note(pg): return pg.evaluate("document.getElementById('coachNote').textContent")
def start(p, mi, url=HTTP):
    run = new_run(p, url=url); pg = run.pg
    MIS = load_missions(pg)
    pg.click('#pickMission'); pg.click(f'.mission-pick-btn[data-mi="{mi}"]'); pg.wait_for_selector('#tgo'); pg.click('#tgo')
    return run, pg, MIS
def steps_before(run, mi, MIS, upto):
    for sj in range(upto):
        run.cur = f'M{mi+1} шаг {sj+1}'
        assert do_step(run, mi, sj, MIS[mi]['steps'][sj]), run.findings[-1:]
def wait_note(pg, text, ms=7000):
    t0=time.time()
    while time.time()-t0 < ms/1000:
        if text in note(pg): return True
        pg.wait_for_timeout(150)
    return False

tmp = tempfile.mkdtemp()
bad_xlsx = os.path.join(tmp, 'ВМ_ТФП32.xlsx'); open(bad_xlsx, 'w').write('это не таблица')
bad_json = os.path.join(tmp, 'другой.json'); open(bad_json, 'w').write('{"a": 1}')

srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '--directory', BUILD], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
  with sync_playwright() as p:
    # 1. Миссия 13: сохранить шаблон с пустым именем
    run, pg, MIS = start(p, 12)
    steps_before(run, 12, MIS, 3)                         # tplIKL, имя, зона
    pg.fill('#templateName', '')                           # человек стёр имя
    G0 = state(pg)[2]; pg.click('#saveTemplate'); pg.wait_for_timeout(600)
    check('М13: «Сохранить» с пустым именем НЕ засчитано', state(pg)[2] == G0, str(state(pg)))
    check('М13: объяснение «не принято» со ссылкой на сообщение приложения', 'не приняло' in note(pg) and 'имя шаблона' in note(pg), note(pg)[:90])
    pg.fill('#templateName', 'Мой шаблон'); pg.click('#saveTemplate'); pg.wait_for_timeout(600)
    check('М13: после исправления шаг засчитан', state(pg)[2] == G0 + 1)
    pg.context.browser.close()

    # 2. Миссия 14: посторонний XLSX → помощь → учебный пример
    run, pg, MIS = start(p, 13)
    steps_before(run, 13, MIS, 2)                          # «Загрузить», ссылка на пример
    G0 = state(pg)[2]
    pg.set_input_files('#workbookFile', bad_xlsx)
    check('М14: посторонний XLSX виден как ошибка импорта', pg.wait_for_selector('#workbookPreview .form-hint', timeout=3000) is not None)
    check('М14: посторонний файл НЕ засчитан', wait_note(pg, 'Файл не подошёл') and state(pg)[2] == G0, note(pg)[:70])
    check('М14: кнопка «Подставить файл» показана', pg.evaluate("!document.getElementById('coachFile').hidden"))
    pg.click('#coachFile'); pg.wait_for_timeout(1500)
    check('М14: после подстановки примера шаг засчитан, «Создать черновик» активна',
          state(pg)[2] == G0 + 1 and pg.evaluate("!document.getElementById('workbookSave').disabled"), str(state(pg)))
    pg.context.browser.close()

    # 3. Миссия 15: подстановка TXT
    run, pg, MIS = start(p, 14)
    steps_before(run, 14, MIS, 2)                          # ссылка, «Добавить запись»
    G0 = state(pg)[2]; pg.click('#coachFile'); pg.wait_for_timeout(1500)
    check('М15: подстановка TXT засчитана, профили найдены', state(pg)[2] == G0 + 1 and pg.evaluate("gt.profiles.size > 0"), str(state(pg)))
    pg.context.browser.close()

    # 4. Миссия 18: поиск без родственников
    run, pg, MIS = start(p, 17)
    steps_before(run, 17, MIS, 4)                          # мин., мать, ×, отец
    pg.fill('#father', '')                                 # человек стёр «Отца»
    G0 = state(pg)[2]; pg.click('#kinSearch'); pg.wait_for_timeout(600)
    check('М18: «Искать» без родственников НЕ засчитано', state(pg)[2] == G0 and pg.locator('#backKin').count() == 0, str(state(pg)))
    check('М18: объяснение со ссылкой на сообщение приложения', 'не приняло' in note(pg) and 'родственник' in note(pg), note(pg)[:90])
    pg.fill('#father', '123'); pg.click('#kinSearch'); pg.wait_for_selector('#backKin', timeout=3000)
    pg.wait_for_selector('#quizOverlay .qopt', timeout=3000)          # у шага есть контрольная ловушка
    answer_quiz(pg); pg.wait_for_timeout(300)
    check('М18: после исправления поиск запущен, вопрос задан, шаг засчитан', state(pg)[2] == G0 + 1, str(state(pg)))
    pg.context.browser.close()

    # 5. Миссия 23: заполнено 2 из 4 индексов — подсветка и список «осталось»
    run, pg, MIS = start(p, 22)
    steps_before(run, 22, MIS, 9)
    pg.fill('[data-center-field="indexIK2"]', '34'); pg.fill('[data-center-field="indexDNA"]', '436'); pg.wait_for_timeout(900)
    lit = pg.evaluate("[...document.querySelectorAll('.coach-target')].map(e => e.dataset.centerField)")
    check('М23: подсвечены только НЕзаполненные поля (ИКЛ и код ИК)', sorted(lit) == ['codeIndex', 'indexIKL'], str(lit))
    check('М23: в панели названы оставшиеся поля', 'Индекс Номера ИКЛ' in note(pg) and 'Индекс кода ИК' in note(pg) and 'Осталось' in note(pg), note(pg)[:120])
    pg.click('#coachHint'); pg.wait_for_timeout(200)
    check('М23: «Подсказка» перечисляет оставшиеся поля', 'Нужно заполнить ещё' in note(pg) and 'ИКЛ' in note(pg), note(pg)[:100])
    G0 = state(pg)[2]
    pg.fill('[data-center-field="indexIKL"]', '7'); pg.fill('[data-center-field="codeIndex"]', '9'); pg.wait_for_timeout(600)
    check('М23: когда заполнены все четыре — шаг засчитан', state(pg)[2] == G0 + 1)
    pg.context.browser.close()

    # 6. Миссия 30: не тот JSON → помощь → только что созданная копия
    run, pg, MIS = start(p, 29)
    steps_before(run, 29, MIS, 3)                          # вкладка, «Создать копию», «Выбрать копию»
    G0 = state(pg)[2]
    pg.set_input_files('#restoreScenarioFile', bad_json)
    check('М30: чужой JSON НЕ засчитан, объяснение показано', wait_note(pg, 'не распознан') and state(pg)[2] == G0, note(pg)[:70])
    pg.click('#coachFile'); pg.wait_for_timeout(1500)
    check('М30: подстановка созданной копии засчитана, кнопка восстановления появилась',
          state(pg)[2] == G0 + 1 and pg.locator('#confirmScenarioRestore').count() == 1, str(state(pg)))
    pg.context.browser.close()

    # 7. Миссия 31: подстановка экспорта
    run, pg, MIS = start(p, 30)
    steps_before(run, 30, MIS, 3)                          # сохранить, скачать JSON, «Восстановить из JSON»
    G0 = state(pg)[2]; pg.click('#coachFile'); pg.wait_for_timeout(1500)
    check('М31: подстановка экспорта и восстановление засчитаны', state(pg)[2] == G0 + 1, str(state(pg)))
    pg.context.browser.close()

    # 8. Отмена подтверждения (М4: перенос в архив)
    run, pg, MIS = start(p, 3)
    steps_before(run, 3, MIS, 4)
    run.dismiss = True
    G0 = state(pg)[2]; pg.click('#archive'); pg.wait_for_timeout(600)
    check('М4: отмена подтверждения НЕ засчитана', state(pg)[2] == G0 and 'отменили' in note(pg), note(pg)[:80])
    run.dismiss = False
    pg.click('#archive'); pg.wait_for_timeout(600)
    check('М4: после подтверждения шаг засчитан', state(pg)[2] == G0 + 1)
    pg.context.browser.close()

    # 9. Приложение открыто как файл с диска: подстановка недоступна → понятное сообщение
    run, pg, MIS = start(p, 13, url=URL)
    steps_before(run, 13, MIS, 2)
    pg.click('#coachFile'); pg.wait_for_timeout(800)
    check('file://: подстановка недоступна — сообщение с инструкцией «выберите вручную»', 'вручную' in note(pg), note(pg)[:90])
    pg.context.browser.close()
finally:
    srv.terminate()
bad = [n for n, ok in res if not ok]
print('\nИТОГО:', len(res) - len(bad), 'из', len(res), 'проверок успешно', ('— ПРОВАЛ: ' + str(bad)) if bad else '')
