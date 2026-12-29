"""Fails if switching between a POV demo and an HLTV demo while one plays logs an error or stops the 3D view (0.26.28;
POV demo, HLTV demo, POV demo since 0.26.30).

Guards the fix of Sujan's two crashes of 3 Nov 2026: with a POV demo playing in POV mode, opening another demo (or, up
to 0.26.29, turning the POV mode setting off or on, which opened the demo again) left POV mode's state from the old demo
while the new one loaded, so povView threw on a demo with no view of his; on 0.26.16 that stopped the frame loop for
good (the 3D view froze while the side panel filled), and from 0.26.18 it logged the error and showed the error toast.
The setting went at the sign-off (Sujan, 11 Nov 2026), so the steps are now (Sujan, 11 Nov 2026): Match 1 T (public
server, de_barcelona, 27 Mar 2025), which opens in POV mode, playing in 3D; then mTw vs mousesports, Inferno, IEM4
World Championship, part 1 (an HLTV demo); then Match 1 T again, in POV mode with no setting. The overview's load is
held 0.3 s, so frames run in that gap every time. After each, the page must have logged no error, and the 3D view must
keep drawing (its frame count goes up) with playback moving.

Then the same page in a browser with WebGL off (0.28.15; Sujan, 29 Dec 2026), with 3D + radar saved from before: Match 1 T,
the mTw demo and Na`Vi vs FX, Dust2, SEC 2011 final each open and play in 2D, with no error; the load card says that 3D
isn't available and why; the 3D button is dimmed, and a click on it says why; nothing opens 3D (the button, 3D + radar,
Radar in View settings, the camera and player keys), and the saved 3D + radar is kept.

Usage:  HALF_LIFE_DIR=~/code/cs16-data/Half-Life DEMO_DIRS=~/code/cs16-data/test-demos python3 pov_reopen_check.py [page.html]
Needs the three demos in the Half-Life folder or DEMO_DIRS (demo_dirs.py) and de_barcelona, de_inferno and de_dust2 in
the folder. Exit code 0 = pass. Fails on 0.26.27, on 0.26.29 (the third step: with the setting off by default, Match 1 T
opens as an HLTV demo would), and on 0.28.14 (WebGL off).
"""
import functools, http.server, json, os, sys, threading, time
from playwright.sync_api import sync_playwright
import demo_dirs

here = os.path.dirname(os.path.abspath(__file__))
page = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, '..', 'index.html'))
hl, inside, outside = demo_dirs.collect()
POVD = demo_dirs.find('match-1_de_barcelona-ts', inside, outside).lower()
HLTV = demo_dirs.find('mouz.mtw.em4finals-1003021349', inside, outside).lower()
FXD = demo_dirs.find('navi-vs-fx-sec2011-final-1110091531', inside, outside).lower()
HL = demo_dirs.stage(outside)
html = open(page, encoding='utf-8').read()
i = html.rindex('})();')
html = html[:i] + 'window.__v = (c) => eval(c);\n' + html[i:]
test_page = os.path.join(os.path.dirname(page), '_test_pov_' + os.path.basename(page))
open(test_page, 'w', encoding='utf-8').write(html)
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.dirname(test_page))
h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/{os.path.basename(test_page)}'
# ready: onDemo() finished for the new demo (counted by the wrapper below) and its 3D map built
READY = '!!(D && M && MAP && R3 && view3.map === MAP.name && window.__opened > window.__before)'
STATE = r'''(() => ({ file: D && D.fileName, T: T, renders: R3 && R3.renderer ? R3.renderer.info.render.frame : -1,
  povOn: !!(D && D.povOn), POVon: POV.on, errors: (typeof ERRLOG !== 'undefined' ? ERRLOG : []).map((e) => e.msg || String(e)) }))()'''
# WebGL off: the texts Sujan approved (29 Dec 2026)
NO3D = "3D isn't available in this browser"
WHY = 'It needs WebGL, which is turned off or not supported here, so this demo plays in 2D.%s Turning on graphics acceleration in the browser\'s settings and restarting the browser may bring 3D back.'
WHY_POV = WHY % ' It shows only the players the recording has, so some may be missing.'
WHY = WHY % ''
CARD = r"""(() => { const c = $('sumCard'), tx = (q) => { const e = c.querySelector(q); return e && e.textContent.trim(); };
  return { hidden: c.hidden, line: tx('.slt'), kind: tx('#sumKind'), keep: SUM.r.rows.filter((r) => r.keep).map((r) => r.t), row: (SUM.r.rows.find((r) => r.t.startsWith('3D isn')) || {}).n || null }; })()"""
# every way into 3D in turn; what comes back is the ones that left 2D
WAYS = r"""(() => { const out = [], $c = $('radar3'), key = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  const ways = { '3D button': () => document.querySelector('#viewSeg button[data-v="3d"]').click(), 'setView 3d': () => setView('3d'), 'setView 3d, not saved': () => setView('3d', false),
    '3D + radar': () => setView('split'), 'Radar in View settings': () => { $c.checked = !$c.checked; $c.dispatchEvent(new Event('change')); $c.checked = !$c.checked; $c.dispatchEvent(new Event('change')); } };
  for (const k of ['v', 'V', 'w', 'a', 's', 'd', 'q', 'e', '1', '0', 'ArrowUp', 'ArrowDown', 'h', 'h', 'n', 'n']) ways['key ' + k + ' ' + Object.keys(ways).length] = () => key(k);
  for (const n in ways) { ways[n](); if (viewMode !== '2d' || !$('radar').classList.contains('m2d') || $('radar').classList.contains('m3d') || $('radar').classList.contains('msplit')) out.push(n); }
  return out; })()"""
checks, t0 = [], time.time()
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = b.new_page(viewport={'width': 1440, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(url)
        # the overview load is held 0.3 s, so frames always run between the new demo taking over and onDemo() setting
        # POV mode up for it, where the crashes were (without it, a cached overview can leave no frame in between)
        pg.evaluate('__v("{ const f = tryLoadOverview; tryLoadOverview = async (n) => { await new Promise((r) => setTimeout(r, 300)); return f(n); }; } 0")')
        pg.evaluate('__v("{ const g = onDemo; window.__opened = 0; onDemo = async () => { await g(); window.__opened++; }; } 0")')
        pg.set_input_files('#fFolder', HL)
        pg.wait_for_function('__v("files.demos.length > 0")', timeout=30000)

        def start():
            pg.evaluate('__v("window.__before = window.__opened")')

        def wait_ready():
            pg.wait_for_function(f'__v("{READY}")', timeout=240000)
            pg.evaluate('__v("closeSummary(); playing = true; setPlayIcon()")')

        def check(name, want_pov):
            pg.wait_for_timeout(600)
            a = pg.evaluate('(c) => __v(c)', STATE)
            pg.wait_for_timeout(1500)
            z = pg.evaluate('(c) => __v(c)', STATE)
            ok = not z['errors'] and not errs and z['renders'] > a['renders'] and z['T'] > a['T'] and z['POVon'] == want_pov
            checks.append((ok, name, {'file': z['file'], 'POV mode': z['POVon'], 'frames drawn': z['renders'] - a['renders'],
                                      'playback moved': round(z['T'] - a['T'], 2), 'errors': (z['errors'] + errs)[:3]}))

        def open_demo(n):
            start()
            pg.evaluate('(n) => __v(`loadDemoFile(files.demos.find((f) => f.name.toLowerCase() === ${JSON.stringify(n)}))`)', n)
            wait_ready()

        # an older build with the setting needs it ticked for the first step; the last step opens the POV demo with the
        # setting as a first visit leaves it, so a build that still has it, off by default, fails there
        pg.evaluate("__v(\"if ($('pov3')) $('pov3').checked = true; 0\")")
        open_demo(POVD)
        pg.evaluate("__v(\"T = D.start + 120; setView('3d')\")")
        check('POV demo in POV mode, playing in 3D', True)
        pg.evaluate("__v(\"if ($('pov3')) $('pov3').checked = false; 0\")")
        open_demo(HLTV)
        check('after opening an HLTV demo', False)
        open_demo(POVD)
        pg.evaluate("__v(\"T = D.start + 120; setView('3d')\")")
        check('the POV demo again, in POV mode with no setting', True)
        b.close()

        # ---- WebGL off ----
        b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--disable-3d-apis'])
        pg = b.new_page(viewport={'width': 1440, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(url)
        pg.evaluate("localStorage.setItem('prefs', JSON.stringify({ view: '3d', radar: true, names: true, nades: true, lines: true, xray: false, scope: 'match' }))"); pg.reload()
        pg.evaluate('__v("{ const g = onDemo; window.__opened = 0; onDemo = async () => { await g(); window.__opened++; }; } 0")')
        pg.set_input_files('#fFolder', HL)
        pg.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        for name, file, why, line, kind in [
                ('POV demo', POVD, WHY_POV, None, f'You are viewing a POV demo in 2D. {NO3D}.'),
                ('HLTV demo', HLTV, WHY, None, f'You are viewing an HLTV demo in 2D. {NO3D}.'),
                ('HLTV demo with nothing to note', FXD, WHY, f'Ready: HLTV demo, 27 rounds · 2D only, {NO3D}', None)]:
            pg.evaluate('__v("window.__before = window.__opened; SUM.r = null; 0")')
            pg.evaluate('(n) => __v(`loadDemoFile(files.demos.find((f) => f.name.toLowerCase() === ${JSON.stringify(n)}))`)', file)
            pg.wait_for_function('__v("!!(D && M && window.__opened > window.__before && SUM.r && SUM.r.state !== \'busy\')")', timeout=60000)
            card = pg.evaluate('(c) => __v(c)', CARD)
            wrong = [k for k, ok in {'card open': not card['hidden'], 'one line': card['line'] == line, 'first line': card['kind'] == kind, 'Details': card['row'] == why,
                                     'no line about See through walls': not any('See through walls' in t for t in card['keep'])}.items() if not ok]
            pg.evaluate('__v("closeSummary(); 0")')
            btn = pg.evaluate("""() => { const b = document.querySelector('#viewSeg button[data-v="3d"]'); return [!!b.offsetParent, getComputedStyle(b).opacity, b.getAttribute('aria-disabled'), b.title]; }""")
            if btn != [True, '0.4', 'true', NO3D]: wrong.append(f'the 3D button {btn}')
            if btn[0]: pg.click('#viewSeg button[data-v="3d"]', force=True) # Playwright takes aria-disabled for a button that can't be clicked
            toast = pg.evaluate("() => { const e = document.getElementById('toast'); return e && !e.hidden ? e.textContent : null; }")
            if toast != f'{NO3D}. {why}': wrong.append(f'the click says {toast!r}')
            rows = pg.evaluate("() => { document.getElementById('bVset').click(); const r = [...document.querySelectorAll('#vsetPanel .vrow')].filter((e) => e.offsetParent).map((e) => e.querySelector('span').firstChild.textContent); document.getElementById('bVset').click(); return r; }")
            if rows != ['Hide all overlays', 'Interface size']: wrong.append(f'View settings has {rows}')
            into = pg.evaluate('(c) => __v(c)', WAYS)
            if into: wrong.append('3D opened by ' + ', '.join(into))
            saved = pg.evaluate("() => { const p = JSON.parse(localStorage.getItem('prefs')); return [p.view, p.radar]; }")
            if saved != ['3d', True]: wrong.append(f'saved view {saved}')
            pg.evaluate('__v("T = M.liveR[0].start + 20; playing = true; setPlayIcon(); 0")'); pg.wait_for_timeout(200)
            a = pg.evaluate('__v("T")'); pg.wait_for_timeout(800)
            z = pg.evaluate("__v(\"({ T, view: viewMode, errors: ERRLOG.slice(0, 3), players: lastPlayers.length })\")")
            if not (z['T'] > a and z['view'] == '2d' and z['players']): wrong.append(f'not playing in 2D: {z}')
            if z['errors'] or errs: wrong.append(f"errors {(z['errors'] + errs)[:3]}")
            checks.append((not wrong, f'WebGL off, {name}: plays in 2D, says why, no way into 3D', {'file': file, 'wrong': wrong}))
        b.close()
finally:
    srv.shutdown()
    os.remove(test_page)
for ok, name, got in checks:
    print(('ok   ' if ok else 'FAIL ') + name + '  ' + json.dumps(got))
passed = len(checks) == 6 and all(c[0] for c in checks)
print(f'{"PASS" if passed else "FAIL"} ({time.time() - t0:.0f} s)')
sys.exit(0 if passed else 1)
