"""Сквозной тест тренажёра: проходит шаги миссий настоящими кликами в Chromium.
Для каждого шага: ждёт, пока нужный элемент появится на экране, выполняет действие
(клик / двойной клик / ввод / выбор), ждёт, что движок засчитал шаг, и фиксирует расхождения."""
import json, time, os, re
from playwright.sync_api import sync_playwright, TimeoutError as PWTimeout

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.dirname(HERE)   # папка приложения (на уровень выше tests/)
URL = 'file://' + BUILD + '/index.html'
XLSX = BUILD + '/Учебная_ИКЛ_пример.xlsx'
TXT = BUILD + '/Genotypes_Table_synthetic.txt'
import tempfile
DL = tempfile.mkdtemp(prefix='ksenon_dl_')

PICK_JS = """([sel, evt]) => {
  const els = [...document.querySelectorAll(sel)];
  const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden'; };
  const ok = e => {
    const t = e.tagName.toLowerCase(), ty = (e.type || '').toLowerCase();
    if (t === 'input' && ty === 'file') return true;           // скрытые input[type=file] — штатный случай
    if (!vis(e)) return false;
    if (evt === 'input') return (t === 'input' && !['checkbox','radio','file','hidden','button','submit'].includes(ty)) || t === 'textarea';
    if (evt === 'change') return t === 'select' || t === 'textarea' || (t === 'input' && !['hidden','button','submit'].includes(ty));
    return true;
  };
  return els.findIndex(ok);
}"""

class Run:
    def __init__(self, pg):
        self.pg = pg
        self.findings = []      # найденные проблемы
        self.alerts = []        # (шаг, тип, текст) — нативные alert/confirm
        self.cur = '—'
        self.dl = {}            # файлы, скачанные по шагам (для последующей загрузки)
        self.first_true = {}    # задание экзамена -> (миссия, шаг), когда впервые засчитано

    def bug(self, kind, **kw):
        self.findings.append(dict(kind=kind, at=self.cur, **kw))

def modal_visible(pg):
    return pg.evaluate("!document.getElementById('modal').classList.contains('hidden')")

def answer_quiz(pg):
    pg.locator('#quizOverlay .qopt').first.click()
    pg.click('#quizOverlay #qnext')

def await_advance(run, G0, timeout=3.5):
    pg = run.pg; t0 = time.time(); run.quiz_seen = False
    while time.time() - t0 < timeout:
        st = pg.evaluate("""() => { const mv = !document.getElementById('modal').classList.contains('hidden');
            return {G: TR.G, done: TR.done, q: !!document.querySelector('#quizOverlay .qopt:not([disabled])'),
                    intro: mv && !!document.getElementById('tgo'), fin: mv && !!document.getElementById('reportDl')}; }""")
        if st['q']:
            run.quiz_seen = True; answer_quiz(pg); continue
        if st['G'] != G0 or st['done'] or st['intro'] or st['fin']:
            return True
        pg.wait_for_timeout(60)
    return False

def pick_value_candidates(ty):
    if ty == 'number': return ['5', '8080', '']
    if ty == 'date': return ['1990-05-15', '']
    if ty == 'datetime-local': return ['2026-12-20T10:00', '']
    if ty == 'time': return ['10:00', '']
    return ['Тест1', '8080', '']

def do_step(run, mi, sj, st):
    pg = run.pg; sel = st['sel']; evt = st['evt']
    # 1) ждём появления нужного элемента
    idx = -1; t0 = time.time()
    while time.time() - t0 < 3.5:
        idx = pg.evaluate(PICK_JS, [sel, evt])
        if idx >= 0: break
        pg.wait_for_timeout(100)
    if idx < 0:
        ctx = pg.evaluate("({cur: typeof current!=='undefined'?current:null, tab: typeof activeTab!=='undefined'?activeTab:null, card: typeof activeCard!=='undefined'&&!!activeCard, modal: !document.getElementById('modal').classList.contains('hidden'), modalTitle: document.getElementById('modalTitle').textContent})")
        run.bug('ЭЛЕМЕНТ_НЕ_НАЙДЕН', sel=sel, text=st['text'], ctx=ctx)
        return False
    if pg.evaluate("(()=>{const b=document.getElementById('coachRestart'); return !!b && !b.hidden && b.getClientRects().length>0})()"):
        run.bug('ЛОЖНОЕ_СРАБАТЫВАНИЕ_ЗАСТРЕВАНИЯ', sel=sel, text=st['text'])
    loc = pg.locator(sel).nth(idx)
    tag, ty, multiple = loc.evaluate("e => [e.tagName.toLowerCase(), (e.type||'').toLowerCase(), e.multiple === true]")
    G0 = pg.evaluate("TR.G")
    try:
        if evt == 'click':
            if sel in ('#createScenarioBackup', '#exportTraining'):
                try:
                    with pg.expect_download(timeout=4000) as d:
                        loc.click(timeout=3000)
                    path = DL + '/' + str(int(time.time()*1000)) + '_' + d.value.suggested_filename
                    d.value.save_as(path)
                    run.dl['restoreScenarioFile' if sel == '#createScenarioBackup' else 'importTraining'] = path
                except PWTimeout:
                    run.bug('СКАЧИВАНИЕ_НЕ_ПРОИЗОШЛО', sel=sel, text=st['text'])
            else:
                try: loc.click(timeout=3000)
                except PWTimeout:
                    run.bug('ЭЛЕМЕНТ_ПЕРЕКРЫТ', sel=sel, text=st['text']); loc.click(force=True)
        elif evt == 'dblclick':
            try: loc.dblclick(timeout=3000)
            except PWTimeout:
                run.bug('ЭЛЕМЕНТ_ПЕРЕКРЫТ', sel=sel, text=st['text']); loc.dblclick(force=True)
        else:
            if st.get('all'):
                n = pg.locator(sel).count()
                for k in range(n):
                    e = pg.locator(sel).nth(k)
                    if e.is_visible(): e.fill('1')
            elif tag == 'select':
                n, cur = loc.evaluate("e => [e.options.length, e.selectedIndex]")
                pick = 1 if (cur != 1 and n > 1) else (2 if n > 2 else 0)
                loc.select_option(index=pick)
            elif ty in ('checkbox', 'radio'):
                try: loc.click(timeout=3000)
                except PWTimeout: run.bug('ЭЛЕМЕНТ_ПЕРЕКРЫТ', sel=sel, text=st['text']); loc.click(force=True)
            elif ty == 'file':
                path = XLSX if 'workbookFile' in sel else TXT if 'gtFile' in sel else None
                for k in ('restoreScenarioFile', 'importTraining'):
                    if k in sel: path = run.dl.get(k)
                if not path: run.bug('НЕТ_ФАЙЛА_ДЛЯ_ЗАГРУЗКИ', sel=sel, text=st['text']); return False
                loc.set_input_files(path)
            else:
                ok = False
                for v in pick_value_candidates(ty):
                    good = True
                    if st['hasFill']:
                        good = pg.evaluate("([i,j,v]) => { const f = MISSIONS[i].steps[j].fill; return f(v, null); }", [mi, sj, v]) is True
                    if good:
                        loc.fill(v); ok = True; break
                if not ok:
                    run.bug('НЕТ_ПОДХОДЯЩЕГО_ЗНАЧЕНИЯ', sel=sel, text=st['text']); return False
    except Exception as e:
        run.bug('ИСКЛЮЧЕНИЕ_ПРИ_ДЕЙСТВИИ', sel=sel, text=st['text'], err=str(e)[:200]); return False
    ok_adv = await_advance(run, G0)
    if ok_adv and (st['q'] or st['trap']) and not run.quiz_seen:
        run.bug('ВОПРОС_НЕ_ПОКАЗАН', sel=sel, text=st['text'])
    if not ok_adv:
        # вдруг шаг уже сменился, а G не изменился (мисси́я закончилась и показалось вступление) — await_advance это учитывает
        run.bug('ШАГ_НЕ_ЗАСЧИТАН', sel=sel, evt=evt, text=st['text'])
        return False
    return True

def run_mission(run, mi, MIS, stop_after=None):
    """Проходит все шаги миссии mi. Предполагается, что показано вступление (#tgo)."""
    pg = run.pg
    pg.wait_for_selector('#tgo', timeout=4000)
    title = pg.evaluate("document.getElementById('modalTitle').textContent")
    if f'Миссия {mi+1} из' not in title:
        run.bug('НЕОЖИДАННОЕ_ВСТУПЛЕНИЕ', expected=mi+1, got=title); 
    pg.click('#tgo')
    for sj, st in enumerate(MIS[mi]['steps']):
        run.cur = f'M{mi+1} шаг {sj+1}'
        pos = pg.evaluate("[TR.SN, TR.SI]")
        if pos != [mi, sj]:
            run.bug('СБОЙ_ПОЗИЦИИ', expected=[mi, sj], got=pos); 
        ok = do_step(run, mi, sj, st)
        if not ok:
            # продолжаем прогон: пропускаем шаг кнопкой, чтобы увидеть остальные проблемы
            try:
                if pg.evaluate("!!document.querySelector('#quizOverlay .qopt:not([disabled])')"):
                    answer_quiz(pg)
                elif modal_visible(pg):
                    pg.evaluate("show('#modal', false)")
                pg.evaluate("TR.curStep && document.getElementById('coachSkip') && document.getElementById('coachSkip').click()")
            except Exception as e:
                run.bug('НЕ_УДАЛОСЬ_ПРОПУСТИТЬ', err=str(e)[:150])
        # какие задания экзамена к этому моменту уже засчитываются
        try:
            done = pg.evaluate("EXAM_TASKS.filter(t => t.check(window.__bl, examSnapshot())).map(t => t.id)")
            for t in done: run.first_true.setdefault(t, f'M{mi+1} шаг {sj+1}')
        except Exception as e:
            pass

def new_run(p, fresh_storage=True, url=None):
    ctx = p.chromium.launch().new_context(viewport={'width': 1400, 'height': 900}, accept_downloads=True)
    pg = ctx.new_page()
    run = Run(pg)
    pg.on('pageerror', lambda e: run.bug('JS_ОШИБКА', err=str(e)[:300]))
    pg.on('filechooser', lambda fc: None)
    def on_dialog(d):
        run.alerts.append((run.cur, d.type, d.message[:120]))
        d.dismiss() if getattr(run, 'dismiss', False) else d.accept()
    pg.on('dialog', on_dialog)
    run.loaded = False
    pg.on('framenavigated', lambda f: run.bug('СТРАНИЦА_ПЕРЕЗАГРУЖЕНА', url=f.url[-60:]) if (f == pg.main_frame and run.loaded) else None)
    pg.goto(url or URL)
    run.loaded = True
    pg.evaluate("window.__bl = examSnapshot()")
    return run

def load_missions(pg):
    return pg.evaluate("MISSIONS.map(m => ({title: m.title, steps: m.steps.map(s => ({sel: s.sel, evt: s.evt || 'click', hasFill: !!s.fill, q: !!s.q, trap: !!s.trap, all: !!s.all, text: s.text}))}))")
