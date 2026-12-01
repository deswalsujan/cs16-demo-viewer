"""Menus and pop-ups, and the header's copy icon (0.28.8; Sujan, 1 Dec 2026).

1. While a menu or pop-up is open (View settings, the speeds, Help, a team name being renamed, a select's list: the Wallbangs
   tab's filter, and Interface size inside View settings), a click or right-click anywhere outside it only closes it: on the 3D view
   it doesn't go to the next or previous player, on the 2D view it doesn't let go of the followed player, on the side panel
   it doesn't seek. Escape closes it too. The click after that works as usual (on the 2D view a right-click does nothing since
   0.28.9). The load card, whose backdrop covers the view,
   closes on a click there and the view doesn't get it.
2. The copy icon right after the file name: a real click copies the name with .dem (read back from the clipboard), the icon is
   a tick for about 1.5 s and then the copy icon again; the name is plain text, never replaced, its hover text names the
   folder; at 1440, 1100, 900 and 800 px the score, the 2D/3D switch and the buttons stand where they stand without the icon.

Screenshots of the top bar (normal, hover, after the click) go to the folder given as the second argument.

Usage: HALF_LIFE_DIR=... DEMO_DIRS=... python3 popup_click_check.py [page] [shots dir]   (SK vs Na`Vi, Train, DreamHack
Winter 2011, with its map; about a minute). Exit code 1 on a failure.
"""
import os, sys, threading, http.server, functools
from playwright.sync_api import sync_playwright
import demo_dirs

here = os.path.dirname(os.path.abspath(__file__))
page = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, '..', 'index.html'))
shots = sys.argv[2] if len(sys.argv) > 2 else None
_hl, _inside, _outside = demo_dirs.collect()
SK = demo_dirs.find('sk-vs-navi-dhwinter2011-1111261019-de_train', _inside, _outside)
HL = demo_dirs.stage(_outside)
html = open(page, encoding='utf-8').read()
i = html.rindex('})();')
html = html[:i] + 'window.__v = (c) => eval(c);\n' + html[i:]
tmp = os.path.join(os.path.dirname(page), '_test_popupclick.html')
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
        pg.goto(f'{origin}/_test_popupclick.html')
        pg.set_input_files('#fFolder', HL)
        pg.wait_for_function('__v("files.demos.length > 0")', timeout=60000)
        pg.evaluate('(n) => __v(`loadDemoFile(files.demos.find((f) => f.name === ${JSON.stringify(n)}))`)', SK)
        pg.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name)")', timeout=240000)
        V = lambda c: pg.evaluate('(c) => __v(c)', c)
        names = V("M.tnames.slice()")
        V("closeSummary(); playing = false; setPlayIcon(); $('hint3').hidden = true; seek(M.liveR[3].start + 20); 0")
        pg.wait_for_timeout(300)

        # ---- 1. outside clicks ----
        def view_point(mode):
            V(f"setView('{mode}'); 0"); pg.wait_for_timeout(400)
            # a spot on the view that is the view itself (nothing laid over it) and, in 2D, no player within 40 px
            return V(f"""(() => {{ const c = $('{'gl' if mode == '3d' else 'cv'}'), r = c.getBoundingClientRect();
              for (let y = r.top + r.height * 0.55; y < r.bottom - 60; y += 23) for (let x = r.left + r.width * 0.3; x < r.right - 60; x += 31) {{
                if (document.elementFromPoint(x, y) !== c) continue;
                if ('{mode}' === '2d' && lastPlayers.some((p) => Math.hypot(p.sx + r.left - x, p.sy + r.top - y) < 40 * UI)) continue;
                return [x, y]; }} return null; }})()""")
        def follow():
            V("selected = alivePlayers()[2]; if (viewMode !== '2d') setCam('eyes', true); renderPane(); 0"); pg.wait_for_timeout(150)
            return V("selected")
        def opener(name):
            # opens the pop-up the way a person does: a real click on its button, or on the select
            if name == 'View settings': pg.click('#bVset')
            elif name == 'speeds': pg.click('#bSpeed')
            elif name == 'Help': pg.click('#bKeys')
            elif name == 'team rename': pg.click('#tnA'); pg.keyboard.type('Renamed')
            elif name == 'Wallbangs filter list':
                pg.click('.tabs button[data-tab="wb"]'); pg.wait_for_timeout(150); pg.click('#wbSel')
            elif name == 'Interface size list in View settings': pg.click('#bVset'); pg.wait_for_timeout(100); pg.click('#ui3')
            pg.wait_for_timeout(200)
        OPEN = {
            'View settings': "!$('vsetPanel').hidden", 'speeds': "!$('speeds').hidden", 'Help': "!$('keys').hidden",
            'team rename': "$('tnA').isContentEditable", 'Wallbangs filter list': "$('wbSel').matches(':open')",
            'Interface size list in View settings': "$('ui3').matches(':open')",
        }
        for mode in ('3d', '2d'):
            pt = view_point(mode)
            check(f'{mode}: a spot on the view with nothing over it', pt is not None)
            if not pt: continue
            for name, is_open in OPEN.items():
                for button in ('left', 'right'):
                    sel = follow(); t0 = V('T'); spd = V('speed')
                    opener(name)
                    if not V(is_open): check(f'{mode}, {name}: opens', False); V("vsetOpen(false); 0"); continue
                    # Help's card covers most of the view: its click lands on the view beside the card
                    at = pt if name != 'Help' else V("""(() => { const r = $('radar').getBoundingClientRect();
                      for (let x = r.left + 4; x < r.right; x += 6) for (let y = r.top + r.height * 0.5; y < r.bottom - 4; y += 40) if (document.elementFromPoint(x, y) === $('keys')) return [x, y]; return null; })()""")
                    pg.mouse.click(*at, button=button); pg.wait_for_timeout(200)
                    closed = not V(is_open)
                    # a list inside View settings: the first click closes the list only, the second View settings
                    extra = ''
                    if name == 'Interface size list in View settings':
                        extra = f", View settings still open: {V(OPEN['View settings'])}"
                        ok1 = closed and V(OPEN['View settings']) and V('selected') == sel
                        pg.mouse.click(*pt, button=button); pg.wait_for_timeout(200)
                        closed = ok1 and not V(OPEN['View settings'])
                    same = V('selected') == sel and abs(V('T') - t0) < 1e-6 and V('speed') == spd
                    check(f'{mode}, {name} open, {button} click on the view: only closes it (player, time and speed kept)', closed and same,
                          f"closed {closed}, selected {V('selected')} vs {sel}{extra}")
                    # the next click is an ordinary one; on the 2D map only the left button acts, a right-click does nothing
                    # (Sujan, 2 Dec 2026, the quality-of-life review's item 5)
                    pg.mouse.click(*pt, button=button); pg.wait_for_timeout(200)
                    after = V('selected')
                    want = (after is not None and after != sel) if mode == '3d' else (after is None if button == 'left' else after == sel)
                    what = 'next or previous player' if mode == '3d' else 'lets go of the player' if button == 'left' else 'does nothing, the player kept'
                    check(f'{mode}, {name}: the {button} click after it works ({what})', want, f'selected {after} vs {sel}')
            V("tab = 'rounds'; document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x.dataset.tab === 'rounds')); renderPane(); 0")
        # Escape closes each one; a rename is undone
        V("setView('3d'); 0"); pg.wait_for_timeout(300)
        for name, is_open in OPEN.items():
            before = V("M.tnames[0]")
            opener(name)
            pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
            ok = not V(is_open)
            if name == 'team rename': ok = ok and V("$('tnA').textContent") == before and V("M.tnames[0]") == before
            if name == 'Interface size list in View settings': pg.keyboard.press('Escape'); pg.wait_for_timeout(100); ok = ok and not V(OPEN['View settings'])
            check(f'Escape closes {name}' + (' and keeps the old name' if name == 'team rename' else ''), ok)
            V("document.activeElement && document.activeElement.blur(); vsetOpen(false); speedOpen(false); toggleKeys(false); 0"); pg.wait_for_timeout(100)
        # a click on the side panel while Help is open: Help closes, the round isn't picked; the next click picks it
        pg.click('.tabs button[data-tab="rounds"]'); pg.wait_for_timeout(150)
        t0 = V('T'); opener('Help')
        row = pg.locator('#pane .row[data-t]').nth(8)
        row.click(); pg.wait_for_timeout(200)
        check('Help open, a click on a round in the side panel: Help closes and the time stays', not V(OPEN['Help']) and abs(V('T') - t0) < 1e-6)
        row.click(); pg.wait_for_timeout(200)
        check('the click after it picks the round', abs(V('T') - t0) > 1)
        # the load card: its backdrop covers the view, so a click there closes it and the view doesn't get it
        V("setView('3d'); 0"); pg.wait_for_timeout(300); pt = view_point('3d'); sel = follow()
        V("SUM.closedFor = null; renderSummary({ state: 'ok', title: 'Test card', text: 'x', rows: [{ s: 'warn', t: 'A warning' }] }); 0"); pg.wait_for_timeout(150)
        bd = V("""(() => { const r = $('radar').getBoundingClientRect();
          for (let x = r.left + 4; x < r.right; x += 6) for (let y = r.top + r.height * 0.5; y < r.bottom - 4; y += 40) if (document.elementFromPoint(x, y) === $('sumCard')) return [x, y]; return null; })()""")
        pg.mouse.click(*bd); pg.wait_for_timeout(200)
        check('the load card: a click on its backdrop closes it, the player kept', V("$('sumCard').hidden") and V('selected') == sel)

        # ---- 2. the copy icon ----
        # the team name as it was before the rename checks, for the screenshots
        V(f"M.tnames = {names!r}; $('tnA').textContent = M.tnames[0]; $('tnB').textContent = M.tnames[1]; 0".replace("'", '"'))
        hd = V("""(() => { const m = $('meta'), n = $('fname'), c = $('fcopy');
          return { name: n.textContent, title: n.title, after: n.parentNode.nextElementSibling === c, nameClick: typeof n.onclick === 'function' || n.getAttribute('role') === 'button' || n.tabIndex >= 0,
            cursor: getComputedStyle(n).cursor, text: m.textContent }; })()""")
        check('the name is plain text (no click, no pointer, not reachable with Tab), the icon right after it',
              hd['after'] and not hd['nameClick'] and hd['cursor'] != 'pointer', hd)
        check('the name keeps its hover text with the folder', hd['title'].startswith(SK) and '\nIn ' in hd['title'], hd['title'])
        header = pg.locator('header.head')
        pg.mouse.move(5, 600)
        if shots: os.makedirs(shots, exist_ok=True); header.screenshot(path=os.path.join(shots, 'topbar-1-normal.png'))
        box = pg.locator('#fcopy').bounding_box()
        pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); pg.wait_for_timeout(200)
        if shots: header.screenshot(path=os.path.join(shots, 'topbar-2-hover.png'))
        pg.evaluate("navigator.clipboard.writeText('nothing yet')")
        pg.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); pg.wait_for_timeout(150)
        clip = pg.evaluate('navigator.clipboard.readText()')
        st = V("({ ok: $('fcopy').classList.contains('ok'), tick: !$('fcopy').querySelector('rect'), name: $('fname').textContent })")
        check('a click on the icon copies the name with .dem', clip == SK, clip)
        check('the icon is a tick, the name unchanged', st['ok'] and st['tick'] and st['name'] == hd['name'], st)
        if shots:
            # a 2x screenshot of the page can take longer than the tick's 1.5 s, so the tick is held for it
            V("clearTimeout($('fcopy')._t); 0"); pg.mouse.move(5, 600); pg.wait_for_timeout(50)
            header.screenshot(path=os.path.join(shots, 'topbar-3-copied.png'))
            pg.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); pg.wait_for_timeout(150)
        pg.wait_for_timeout(1500)
        st = V("({ ok: $('fcopy').classList.contains('ok'), copy: !!$('fcopy').querySelector('rect'), name: $('fname').textContent })")
        check('about 1.5 s later the copy icon again', not st['ok'] and st['copy'] and st['name'] == hd['name'], st)
        for w in (1440, 1100, 900, 800):
            pg.set_viewport_size({'width': w, 'height': 900}); pg.wait_for_timeout(250)
            m = V("""(() => { const R = (s) => { const e = document.querySelector(s); if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10); };
              const get = () => ({ score: R('#score'), seg: R('#viewSeg'), btns: R('.hbtns'), head: R('header.head'), meta: R('#meta') });
              const a = get(), c = $('fcopy').getBoundingClientRect(), mr = $('meta').getBoundingClientRect(), t = document.querySelector('#meta .mtx').getBoundingClientRect();
              const icon = { w: c.width, tight: mr.width < 2 * parseFloat(getComputedStyle($('meta')).fontSize), inMeta: c.left >= mr.left - 0.5 && c.right <= mr.right + 0.5, afterText: Math.abs(c.left - t.right) < 4 * UI, cut: document.querySelector('#meta .mtx').scrollWidth > document.querySelector('#meta .mtx').clientWidth };
              $('fcopy').style.display = 'none'; const b = get(); $('fcopy').style.display = '';
              return { same: JSON.stringify({ ...a, meta: null }) === JSON.stringify({ ...b, meta: null }), icon, a, b }; })()""")
            check(f'{w} px: ' + ('the line is thinner than the icon, which shows no part of itself' if m['icon']['tight'] else 'the icon in view right after the text' + (' (cut with …)' if m['icon']['cut'] else '')) + ', and nothing else in the top bar moves for it',
                  m['same'] and ((m['icon']['w'] > 0 and m['icon']['inMeta'] and m['icon']['afterText']) if not m['icon']['tight'] else m['icon']['w'] == 0), m)
            if shots and w in (1100, 900): header.screenshot(path=os.path.join(shots, f'topbar-{4 if w == 1100 else 5}-{w}px.png'))
        check('no page error', not errs, '; '.join(errs[:3]))
        b.close()
finally:
    srv.shutdown()
    os.remove(tmp)
print('popup_click_check:', 'PASS' if not fails else f'{fails} FAILED')
sys.exit(1 if fails else 0)
