"""Lists and screens of the quality-of-life review, pull request B (0.28.10; Sujan, 2 Dec 2026, tests/logs/qol-review-2026-12-01.md).

2. A click on a row of the Kills list (and the Wallbangs list) keeps that row under the mouse while the details of the kill
   picked before close above it; a double-click on a row doesn't land on a hit line.
6. The Rounds list stays where it was scrolled by hand while the mouse is over it and for 10 s after, across a new round and a
   jump; after that it follows the round playing again.
7. Open another demo: the search has the focus with its words selected, so typing replaces them; Escape clears it, a second
   Escape goes back to the demo, where the viewer's keys work.
8. Enter in the search opens the first demo listed; ↓ and ↑ mark a row, Enter opens it; the viewer's keys work after.
10. A team name: a click puts the caret after it (a key adds a letter, the name isn't replaced); a click outside keeps the old
   name, as Escape does; Enter and Tab save.
12. Space at the end of a demo plays from the first round in the Rounds list.
13. Theatre mode's note goes when Theatre mode ends.
15. The Join card lists the parts in their recording-time order from the start (Na`Vi vs SK, Inferno, ESWC 2011: 1609, 1724,
   1740, while they're read and after).
The joined-demo top bar (decided 1 Dec 2026): no "N files" chip; "and N more files" after the first file's name lists every
   name on hover and opens the Rounds tab at its top on a click; the copy icon after it copies every name with .dem, one per
   line, in join order, a tick for 1.5 s; the first name's hover keeps its folder; a single file's line as in 0.28.8.

Screenshots for the pull request go to the folder given as the second argument: the top bar with a single file, joined, the
pointer on "and 2 more files", after the copy, both at 1100 px; the demo list with a row marked from the search; Open another
demo with the search's words selected.

Usage: HALF_LIFE_DIR=... DEMO_DIRS=... python3 qol_lists_check.py [page] [shots dir]   (SK vs Na`Vi, Train, DreamHack Winter
2011, and Na`Vi vs SK, Inferno, ESWC 2011, its three files, with their maps; about 2 minutes). Exit code 1 on a failure.
"""
import os, sys, threading, http.server, functools
from playwright.sync_api import sync_playwright
import demo_dirs

here = os.path.dirname(os.path.abspath(__file__))
page = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, '..', 'index.html'))
shots = sys.argv[2] if len(sys.argv) > 2 else None
_hl, _inside, _outside = demo_dirs.collect()
SK = demo_dirs.find('sk-vs-navi-dhwinter2011-1111261019-de_train', _inside, _outside)
INF = [demo_dirs.find(f'2011-10-24_16h08_NaVi_SK-{t}-de_inferno', _inside, _outside) for t in ('1110241609', '1110241724', '1110241740')]
HL = demo_dirs.stage(_outside)
html = open(page, encoding='utf-8').read()
i = html.rindex('})();')
html = html[:i] + 'window.__v = (c) => eval(c);\n' + html[i:]
tmp = os.path.join(os.path.dirname(page), '_test_qollists.html')
open(tmp, 'w', encoding='utf-8').write(html)
THREE = os.path.join(here, '..', 'src', 'vendor', 'three.min.js')
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.dirname(tmp)); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = 0
def check(label, ok, detail=''):
    global fails
    print(('PASS ' if ok else 'FAIL ') + label + (('  ' + str(detail)) if detail and not ok else ''))
    if not ok: fails += 1

try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        origin = f'http://127.0.0.1:{srv.server_port}'
        ctx = b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=2 if shots else 1)
        ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin=origin)
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/three.min.js', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        pg.goto(f'{origin}/_test_qollists.html')
        pg.set_input_files('#fFolder', HL)
        pg.wait_for_function('__v("files.demos.length > 0")', timeout=60000)
        V = lambda c: pg.evaluate('(c) => __v(c)', c)
        if shots: os.makedirs(shots, exist_ok=True)
        header = pg.locator('header.head')
        def ready(name):
            pg.wait_for_function("""(n) => __v("!!(D && M && MAP && R3 && view3.map === MAP.name && $('prog').hidden)") && __v("D.fileName") === n""", arg=name, timeout=240000)

        # ---- 8. Enter and the arrows in the search ----
        pg.click('#demoQ'); pg.keyboard.type('sk-vs-navi-dhwinter2011'); pg.wait_for_timeout(250)
        pg.keyboard.press('Enter')
        ready(SK)
        V("closeSummary(); $('hint3').hidden = true; setSound(false); 0")
        check('Enter in the search opens the one demo listed', V('D.fileName') == SK)
        f0 = V("document.activeElement === document.body || !$('load').contains(document.activeElement)")
        p0 = V('playing'); pg.keyboard.press('Space'); pg.wait_for_timeout(150); p1 = V('playing'); pg.keyboard.press('Space')
        check('after it the viewer has the keys (Space plays), not the hidden search', f0 and p1 != p0, [f0, p0, p1])
        pg.click('#btnOpen'); pg.wait_for_timeout(300)
        st = V("({ focus: document.activeElement.id, sel: getSelection().toString() || ($('demoQ').selectionEnd - $('demoQ').selectionStart), q: $('demoQ').value })")
        check('Open another demo: the search has the focus, its words selected', st['focus'] == 'demoQ' and st['q'] == 'sk-vs-navi-dhwinter2011' and st['sel'] in (st['q'], len(st['q'])), st)
        if shots: pg.screenshot(path=os.path.join(shots, 'b8-open-another-search-selected.png'), clip={'x': 420, 'y': 340, 'width': 600, 'height': 300})
        pg.keyboard.type('inferno'); pg.wait_for_timeout(250)
        q = V("$('demoQ').value")
        check('typing replaces the old words', q == 'inferno', q)
        rows = V("[...$('demoList').querySelectorAll(':scope > button')].map((b) => b.title.split(' · ')[0])")
        pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowUp'); pg.wait_for_timeout(150)
        mk = V("[...$('demoList').querySelectorAll(':scope > button')].findIndex((b) => b.classList.contains('kmark'))")
        check('↓ ↓ ↓ ↑ marks the second row, the focus still in the search', mk == 1 and V("document.activeElement.id") == 'demoQ', mk)
        if shots: pg.screenshot(path=os.path.join(shots, 'b7-demo-list-row-marked.png'), clip={'x': 420, 'y': 340, 'width': 600, 'height': 360})
        pg.keyboard.press('Space'); pg.wait_for_timeout(100)
        check('Space types a space into the search', V("$('demoQ').value") == 'inferno ', V("$('demoQ').value"))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
        e1 = V("({ q: $('demoQ').value, load: !$('load').hidden })")
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        e2 = V("({ load: !$('load').hidden, file: D.fileName, focusOut: !$('load').contains(document.activeElement) })")
        check('Escape clears the search; a second Escape goes back to the demo, with the keys', e1 == {'q': '', 'load': True} and e2 == {'load': False, 'file': SK, 'focusOut': True}, [e1, e2])
        pg.click('#btnOpen'); pg.wait_for_timeout(300)
        pg.keyboard.type('dhwinter2011'); pg.wait_for_timeout(250)
        want = V("[...$('demoList').querySelectorAll(':scope > button')][1].title.split(' · ')[0]")
        pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('Enter')
        ready(want)
        check('Enter opens the row marked with ↓', V('D.fileName') == want, want)

        # ---- the top bar, a single file ----
        pg.click('#btnOpen'); pg.wait_for_timeout(300); pg.keyboard.type('sk-vs-navi-dhwinter2011'); pg.keyboard.press('Enter'); ready(SK)
        V("closeSummary(); playing = false; setPlayIcon(); 0"); pg.mouse.move(5, 600)
        one = V("""(() => { const m = $('meta'); return { kids: [...m.children].map((e) => e.className), more: !!$('fmore'), chip: !!document.getElementById('partsChip'),
          tip: $('fcopy').title, nameTip: $('fname').title }; })()""")
        check('single file: the name, then the copy icon, as in 0.28.8; no chip', one['kids'] == ['mtx', 'fcopy'] and not one['more'] and not one['chip'] and one['tip'] == 'Copy the file name' and '\nIn ' in one['nameTip'], one)
        if shots: header.screenshot(path=os.path.join(shots, 'b1-topbar-single-file.png'))

        # ---- 12. Space at the end ----
        V("seek(D.end); playing = false; setPlayIcon(); 0")
        pg.mouse.click(5, 600); pg.keyboard.press('Space'); pg.wait_for_timeout(150)
        en = V("({ at: +(T - visibleRounds()[0].start).toFixed(2), playing })")
        V("playing = false; setPlayIcon(); 0")
        check('Space at the end plays from the first round in the Rounds list', 0 <= en['at'] < 1 and en['playing'], en)

        # ---- 13. Theatre mode's note ----
        V("TH.hint = false; 0"); pg.keyboard.press('t'); pg.wait_for_timeout(200)
        n1 = V("$('toast') && !$('toast').hidden ? $('toast').textContent : ''")
        pg.keyboard.press('t'); pg.wait_for_timeout(200)
        n2 = V("$('toast') && !$('toast').hidden ? $('toast').textContent : ''")
        check("Theatre mode's note goes when Theatre mode ends", n1.startswith('Theatre mode.') and n2 == '', [n1, n2])

        # ---- 10. a team name ----
        old = V("M.tnames[1]")
        pg.click('#tnB'); pg.wait_for_timeout(100); pg.keyboard.press('x'); pg.wait_for_timeout(100)
        typed = V("$('tnB').textContent")
        pg.mouse.click(5, 600); pg.wait_for_timeout(150)
        check('a click puts the caret after the name (X adds a letter); a click outside keeps the old name', typed == old + 'x' and V("M.tnames[1]") == old and V("$('tnB').textContent") == old, [typed, V("M.tnames[1]")])
        pg.click('#tnB'); pg.keyboard.press('Meta+A'); pg.keyboard.type('Na`Vi'); pg.keyboard.press('Enter'); pg.wait_for_timeout(100); e = V("M.tnames[1]")
        pg.click('#tnB'); pg.keyboard.type('!'); pg.keyboard.press('Tab'); pg.wait_for_timeout(100); t = V("M.tnames[1]")
        pg.click('#tnB'); pg.keyboard.type('?'); pg.keyboard.press('Escape'); pg.wait_for_timeout(100); x = V("M.tnames[1]")
        check('Enter and Tab save, Escape keeps the name', e == 'Na`Vi' and t == 'Na`Vi!' and x == 'Na`Vi!', [e, t, x])
        pg.click('#tnB'); pg.keyboard.press('Meta+A'); pg.keyboard.type(old); pg.keyboard.press('Enter'); pg.wait_for_timeout(100)

        # ---- 2. the Kills list keeps a clicked row under the mouse ----
        V("setView('3d'); 0"); pg.wait_for_timeout(300)
        pg.click('.tabs button[data-tab="kills"]'); pg.wait_for_timeout(200)
        # in the middle of the list, where it can scroll: row 10 below an open kill keeps its place
        V("pickedKill = null; renderPane(); $('pane').scrollTop = 1500; playing = false; setPlayIcon(); 0"); pg.wait_for_timeout(150)
        vis = lambda: V("[...$('pane').querySelectorAll('.krow')].map((r, i) => [i, r.getBoundingClientRect().top]).filter(([i, t]) => t > $('pane').getBoundingClientRect().top + 10).map(([i]) => i)")
        first = vis()[0]
        pg.locator('#pane .krow').nth(first).click(); pg.wait_for_timeout(250); V("playing = false; setPlayIcon(); 0")
        r6 = pg.locator('#pane .krow').nth(first + 3); bb = r6.bounding_box(); x6, y6 = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
        ki6 = r6.get_attribute('data-ki')
        pg.mouse.click(x6, y6); pg.wait_for_timeout(250)
        after = V(f"(() => {{ const r = $('pane').querySelector('[data-kill][data-ki=\"{ki6}\"]'); const e = document.elementFromPoint({x6}, {y6}); return {{ top: r.getBoundingClientRect().top, picked: pickedKill === D.kills[{ki6}], under: e.closest('[data-kill]') === r }}; }})()")
        check("Kills list: the clicked row stays under the mouse while the earlier kill's details close above it", abs(after['top'] - bb['y']) < 1.5 and after['picked'] and after['under'], [bb['y'], after])
        # at the list's top, where it can't: a double-click on a row below an open kill watches it, not a hit line that pauses
        V("playing = false; setPlayIcon(); pickedKill = null; renderPane(); $('pane').scrollTop = 0; 0"); pg.wait_for_timeout(150)
        pg.locator('#pane .krow').nth(2).click(); pg.wait_for_timeout(250); V("playing = false; setPlayIcon(); 0")
        r8 = pg.locator('#pane .krow').nth(5); bb = r8.bounding_box(); ki8 = r8.get_attribute('data-ki')
        pg.mouse.dblclick(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); pg.wait_for_timeout(250)
        dbl = V(f"({{ picked: pickedKill === D.kills[{ki8}], playing, before: +(D.kills[{ki8}].t - T).toFixed(1) }})")
        check('at the top of the list, a double-click on a kill row below an open one watches it (playing, before the kill), not a hit line that pauses', dbl['picked'] and dbl['playing'] and dbl['before'] > 2, dbl)
        V("playing = false; setPlayIcon(); 0")
        pg.wait_for_function('__v("M.wbs && M.wbs.length > 2 && !!M.bursts")', timeout=120000)
        pg.click('.tabs button[data-tab="wb"]'); pg.wait_for_timeout(200)
        V("pickedKill = null; pickedBurst = null; renderPane(); $('pane').scrollTop = 0; 0")
        wrows = pg.locator('#pane [data-wb], #pane [data-hb]')
        wrows.nth(0).click(); pg.wait_for_timeout(250); V("playing = false; setPlayIcon(); 0")
        w3 = wrows.nth(3); bb = w3.bounding_box(); sel3 = '[data-wb="%s"]' % w3.get_attribute('data-wb') if w3.get_attribute('data-wb') else '[data-hb="%s"]' % w3.get_attribute('data-hb')
        pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); pg.wait_for_timeout(250)
        wt = V(f"$('pane').querySelector('{sel3}').getBoundingClientRect().top")
        check('Wallbangs list: the clicked row stays under the mouse too', abs(wt - bb['y']) < 1.5, [bb['y'], wt])
        V("playing = false; setPlayIcon(); 0")

        # ---- 6. the Rounds list scrolled by hand ----
        pg.click('.tabs button[data-tab="rounds"]'); pg.wait_for_timeout(200)
        V("seek(visibleRounds()[3].start + 5); playing = false; setPlayIcon(); 0"); pg.wait_for_timeout(200)
        pb = pg.locator('#pane').bounding_box()
        pg.mouse.move(pb['x'] + 120, pb['y'] + 300); pg.mouse.wheel(0, 900)
        s0 = -1
        for _ in range(20):  # the wheel scrolls smoothly: wait until it has stopped
            pg.wait_for_timeout(150); s_ = V("$('pane').scrollTop")
            if s_ == s0: break
            s0 = s_
        pg.keyboard.press('x'); pg.wait_for_timeout(200); s1 = V("$('pane').scrollTop")
        pg.mouse.move(500, 400); pg.keyboard.press('x'); pg.wait_for_timeout(200); s2 = V("$('pane').scrollTop")
        V("seek(T + 200); 0"); pg.wait_for_timeout(200); s3 = V("$('pane').scrollTop")
        check('Rounds list scrolled by hand: kept with the mouse over it, then away within 10 s, across new rounds and a jump', s0 > 0 and s0 == s1 == s2 == s3, [s0, s1, s2, s3])
        V("PANE_HAND.at = performance.now() - 10500; 0"); pg.keyboard.press('x'); pg.wait_for_timeout(200)
        cur = V("(() => { const c = $('pane').querySelector('.row.cur').getBoundingClientRect(), P = $('pane').getBoundingClientRect(); return c.top >= P.top - 1 && c.bottom <= P.bottom + 1; })()")
        check('after 10 s, with the mouse away, it follows the round playing again', cur and V("$('pane').scrollTop") != s0)

        # ---- 15 and the top bar, joined: Na`Vi vs SK, Inferno, ESWC 2011 ----
        pg.click('#btnOpen'); pg.wait_for_timeout(300); pg.keyboard.type('navi_sk-1110241609'); pg.keyboard.press('Enter'); ready(INF[0])
        pg.wait_for_function("__v(\"!!$('sumJoin') && !$('sumCard').hidden\")", timeout=60000)
        pg.click('#sumJoin'); pg.wait_for_timeout(200)
        order = lambda: V("JOIN.list.map((f) => f.name)")
        o1 = order(); reading = V("!!JOIN.reading")
        pg.wait_for_function('__v("!JOIN.reading && !JOIN.checking && JOIN.F.size === 3")', timeout=120000); pg.wait_for_timeout(200)
        o2 = order()
        check('the Join card lists the parts in recording order while it reads them and after', o1 == INF and o2 == INF and reading, [reading, o1, o2])
        pg.click('#jGo')
        pg.wait_for_function('__v("!!(D && D.parts && D.parts.length === 3 && M && MAP && R3 && view3.map === MAP.name && $(\'prog\').hidden)")', timeout=240000)
        V("closeSummary(); playing = false; setPlayIcon(); 0"); pg.mouse.move(5, 600); pg.wait_for_timeout(200)
        jn = V("""(() => { const m = $('meta'); return { kids: [...m.children].map((e) => e.className), more: $('fmore').textContent, moreTip: $('fmore').title, copyTip: $('fcopy').title,
          nameTip: $('fname').title, chip: !!document.getElementById('partsChip') }; })()""")
        check('joined: the first name, "and 2 more files", then the copy icon; no chip',
              jn['kids'] == ['mtx', 'mmore', 'fcopy'] and jn['more'] == 'and 2 more files' and not jn['chip'] and jn['copyTip'] == 'Copy the file names', jn)
        check('"and 2 more files" lists every name on hover, in join order; the first name keeps its folder',
              jn['moreTip'].split('\n')[:3] == INF and jn['nameTip'].startswith(INF[0] + '\nIn '), [jn['moreTip'], jn['nameTip']])
        if shots: header.screenshot(path=os.path.join(shots, 'b2-topbar-joined.png'))
        mb = pg.locator('#fmore').bounding_box(); pg.mouse.move(mb['x'] + mb['width'] / 2, mb['y'] + mb['height'] / 2); pg.wait_for_timeout(200)
        if shots: header.screenshot(path=os.path.join(shots, 'b3-topbar-joined-hover-more.png'))
        pg.click('.tabs button[data-tab="kills"]'); pg.wait_for_timeout(150)
        pg.click('#fmore'); pg.wait_for_timeout(250)
        mo = V("({ tab, top: $('pane').scrollTop, split: !!$('bSplit') && $('bSplit').getBoundingClientRect().top < $('pane').getBoundingClientRect().bottom })")
        check('a click on "and 2 more files" opens the Rounds tab at its top, Split them in view', mo == {'tab': 'rounds', 'top': 0, 'split': True}, mo)
        pg.evaluate("navigator.clipboard.writeText('nothing yet')")
        cb = pg.locator('#fcopy').bounding_box(); pg.mouse.click(cb['x'] + cb['width'] / 2, cb['y'] + cb['height'] / 2); pg.wait_for_timeout(150)
        clip = pg.evaluate('navigator.clipboard.readText()'); tick = V("$('fcopy').classList.contains('ok') && !$('fcopy').querySelector('rect')")
        check('the copy icon copies every name with .dem, one per line, in join order, and is a tick', clip == '\n'.join(INF) and tick, repr(clip))
        if shots:
            V("clearTimeout($('fcopy')._t); 0"); pg.mouse.move(5, 600); pg.wait_for_timeout(50)
            header.screenshot(path=os.path.join(shots, 'b4-topbar-joined-after-copy.png'))
            pg.mouse.click(cb['x'] + cb['width'] / 2, cb['y'] + cb['height'] / 2); pg.wait_for_timeout(150)
        pg.wait_for_timeout(1500)
        check('about 1.5 s later the copy icon again', V("!$('fcopy').classList.contains('ok') && !!$('fcopy').querySelector('rect') && $('fcopy').title === 'Copy the file names'"))
        pg.set_viewport_size({'width': 1100, 'height': 900}); pg.mouse.move(5, 600); pg.wait_for_timeout(400)
        nw = V("""(() => { const m = $('meta').getBoundingClientRect(), r = (id) => $(id).getBoundingClientRect(); const c = r('fcopy'), o = r('fmore');
          return { inMeta: c.right <= m.right + 0.5 && o.left >= m.left - 0.5, order: o.right <= c.left + 0.5, shown: c.width > 0 && o.width > 0 }; })()""")
        check('1100 px, joined: "and 2 more files" and the icon in view, in that order, inside the line', nw == {'inMeta': True, 'order': True, 'shown': True}, nw)
        if shots: header.screenshot(path=os.path.join(shots, 'b5-topbar-joined-1100px.png'))
        pg.set_viewport_size({'width': 1440, 'height': 900}); pg.wait_for_timeout(300)
        if shots:
            pg.click('#btnOpen'); pg.wait_for_timeout(300); pg.keyboard.type('sk-vs-navi-dhwinter2011'); pg.keyboard.press('Enter'); ready(SK)
            V("closeSummary(); 0"); pg.set_viewport_size({'width': 1100, 'height': 900}); pg.mouse.move(5, 600); pg.wait_for_timeout(400)
            header.screenshot(path=os.path.join(shots, 'b6-topbar-single-file-1100px.png'))
        check('no page error', not errs, '; '.join(errs[:3]))
        b.close()
finally:
    srv.shutdown()
    os.remove(tmp)
print('qol_lists_check:', 'PASS' if not fails else f'{fails} FAILED')
sys.exit(1 if fails else 0)
