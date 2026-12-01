"""Input fixes of the quality-of-life review, pull request A (0.28.9; Sujan, 2 Dec 2026, tests/logs/qol-review-2026-12-01.md).

1. The wheel over the 3D view does nothing in Player's eyes and Behind player (a notch, and a sideways swipe with no up or
   down); in the free camera it still flies.
4. Keys held with Cmd or Ctrl (Alt too, off a Mac) are the browser's: Cmd/Ctrl+1, F, Z, T, M, H, N, W and Cmd+arrow change
   nothing in the viewer; the plain keys, Shift+arrow and ? still work.
5. The timeline and the 2D map act on the left button only: a right-click (or a middle click) there does nothing, and the
   browser's own menu is kept away.
   Kill marks: in Match a click watches a kill only on the mark itself, a click 3 px beside it moves the playhead; in Round
   3 px beside still watches it; the tooltip names the kill 3 px beside in both.
9. A double-click on a demo row opens it once.
11. Enter after a mouse click on a button doesn't press it again (Next round, Names); a button focused from the keyboard
   still takes Enter; Space still plays or pauses.
   Delete saved files: a double-click arms it and deletes nothing; a second click after 0.5 s deletes.

Screenshots for the pull request go to the folder given as the second argument.

Usage: HALF_LIFE_DIR=... DEMO_DIRS=... python3 qol_input_check.py [page] [shots dir]   (SK vs Na`Vi, Train, DreamHack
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
tmp = os.path.join(os.path.dirname(page), '_test_qolinput.html')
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
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/three.min.js', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))
        pg.goto(f'{origin}/_test_qolinput.html')
        pg.set_input_files('#fFolder', HL)
        pg.wait_for_function('__v("files.demos.length > 0")', timeout=60000)
        V = lambda c: pg.evaluate('(c) => __v(c)', c)
        if shots: os.makedirs(shots, exist_ok=True)

        # ---- 9. a double-click on a demo row opens it once ----
        V("window.__ld = 0; const _ld = loadDemoFile; loadDemoFile = function () { window.__ld++; return _ld.apply(this, arguments); }; 0")
        pg.click('#demoQ'); pg.keyboard.type('sk-vs-navi-dhwinter2011'); pg.wait_for_timeout(300)
        pg.locator('#demoList > button').first.dblclick()
        pg.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name)")', timeout=240000)
        pg.wait_for_timeout(500)
        check('a double-click on a demo row opens it once', V('window.__ld') == 1 and V('D.fileName') == SK, f"{V('window.__ld')} opens")
        V("closeSummary(); playing = false; setPlayIcon(); $('hint3').hidden = true; seek(M.liveR[3].start + 20); setSound(false); 0")

        # ---- 1. the wheel over the 3D view ----
        V("setView('3d'); 0"); pg.wait_for_timeout(400)
        g = pg.locator('#gl').bounding_box(); gx, gy = g['x'] + g['width'] * 0.45, g['y'] + g['height'] * 0.6
        for cam in ('eyes', 'chase'):
            V(f"selected = alivePlayers()[1]; setCam('{cam}', true); 0"); pg.wait_for_timeout(200)
            sel = V('selected'); pg.mouse.move(gx, gy)
            pg.mouse.wheel(0, 40); pg.wait_for_timeout(150); a = V("({ cam: cam3.mode, sel: selected })")
            pg.mouse.wheel(30, 0); pg.wait_for_timeout(150); s2 = V("({ cam: cam3.mode, sel: selected })")
            check(f'{cam}: a wheel notch and a sideways swipe over the 3D view change nothing', a == {'cam': cam, 'sel': sel} and s2 == a, [a, s2])
        V("setCam('free', true); 0"); pg.wait_for_timeout(200)
        p0 = V("cam3.pos.slice()"); pg.mouse.wheel(0, -120); pg.wait_for_timeout(150); p1 = V("cam3.pos.slice()")
        check('free camera: the wheel still flies it', V("cam3.mode") == 'free' and sum((x - y) ** 2 for x, y in zip(p0, p1)) > 100, [p0, p1])

        # ---- 4. Cmd and Ctrl ----
        V("window.__fs = 0; Element.prototype.requestFullscreen = function () { window.__fs++; return Promise.reject(new Error('test')); }; 0")
        V("selected = alivePlayers()[1]; setCam('eyes', true); renderPane(); 0"); pg.mouse.click(4, 300); pg.wait_for_timeout(150)
        state = lambda: V("({ fs: window.__fs, th: TH.on, names: opts.names, xray: opts.xray, snd: SND.on, sel: selected, cam: cam3.mode, T: +T.toFixed(2), keys: !$('keys').hidden })")
        for combo in ['Meta+1', 'Control+1', 'Meta+f', 'Control+f', 'Meta+z', 'Control+z', 'Meta+t', 'Control+t', 'Meta+m', 'Meta+h', 'Control+h', 'Meta+n', 'Meta+w', 'Meta+ArrowLeft', 'Control+ArrowRight', 'Control+Space']:
            s0 = state(); pg.keyboard.press(combo); pg.wait_for_timeout(120); s1 = state()
            check(f'{combo} changes nothing in the viewer', s0 == s1, {k: (s0[k], s1[k]) for k in s0 if s0[k] != s1[k]})
        s0 = state(); pg.keyboard.press('Shift+ArrowLeft'); pg.wait_for_timeout(120); s1 = state()
        pg.keyboard.press('2'); pg.wait_for_timeout(120); s2 = state(); pg.keyboard.press('f'); pg.wait_for_timeout(120); s3 = state()
        pg.keyboard.press('?'); pg.wait_for_timeout(150); s4 = state(); pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        check('plain keys still work: Shift+← back 1 s, 2 another player, F full screen, ? Help',
              abs(s0['T'] - s1['T'] - 1) < 0.05 and s2['sel'] != s1['sel'] and s3['fs'] == s2['fs'] + 1 and s4['keys'], [s0, s1, s2, s3, s4])

        # ---- 5. right and middle clicks on the timeline and the 2D map ----
        V("window.__cm = []; window.addEventListener('contextmenu', (e) => window.__cm.push({ t: e.target.id, prevented: e.defaultPrevented })); setScope('match'); drawTimeline(); 0")
        tl = V("""(() => { const r = tlc.getBoundingClientRect(), [a, b] = tlRange(), live = new Set(visibleRounds().map((x) => x.n));
          const X = (t) => r.left + (t - a) / (b - a) * r.width, ks = D.kills.filter((k) => live.has(k.round));
          // a kill whose mark has no other mark within 12 px, and a spot 3 px to its left with no other mark within 8 px
          const k = ks.find((k) => ks.every((q) => q === k || Math.abs(X(q.t) - X(k.t)) > 12 * UI) && !(M.wbs || []).includes(k));
          window.__qk = k; return { x: X(k.t), y: r.bottom - 4, top: r.top, left: r.left, right: r.right }; })()""")
        sm = lambda: V("({ T: +T.toFixed(2), playing, picked: pickedKill === window.__qk, tab, sel: selected, cam: cam3.mode })")
        for btn in ('right', 'middle'):
            s0 = sm(); pg.mouse.click(tl['x'], tl['y'], button=btn); pg.wait_for_timeout(200); s1 = sm()
            off = tl['left'] + (tl['right'] - tl['left']) * 0.5; pg.mouse.click(off, tl['y'], button=btn); pg.wait_for_timeout(200); s2 = sm()
            cm = V("window.__cm.splice(0)")
            check(f'timeline: a {btn} click on a kill mark and on the strip does nothing' + (', the browser menu kept away' if btn == 'right' else ''),
                  s0 == s1 == s2 and (btn != 'right' or (len(cm) == 2 and all(c['prevented'] for c in cm))), [s0, s1, s2, cm])
        V("setView('2d'); selected = null; renderPane(); 0"); pg.wait_for_timeout(400)
        dot = V("(() => { const r = cv.getBoundingClientRect(); const p = lastPlayers.find((p) => p.sx > 40 && p.sy > 80 && p.sx < r.width - 40 && p.sy < r.height - 120); return p ? [p.sx + r.left, p.sy + r.top] : null; })()")
        pg.mouse.click(*dot, button='right'); pg.wait_for_timeout(200); r1 = V('selected'); cm = V("window.__cm.splice(0)")
        pg.mouse.click(*dot, button='middle'); pg.wait_for_timeout(200); r2 = V('selected')
        pg.mouse.click(*dot); pg.wait_for_timeout(200); r3 = V('selected')
        check('2D: a right-click and a middle click on a dot do nothing (browser menu kept away); a left click follows', r1 is None and r2 is None and r3 is not None and len(cm) == 1 and cm[0]['prevented'], [r1, r2, r3, cm])
        V("selected = null; setView('3d'); setCam('free', true); renderPane(); 0"); pg.wait_for_timeout(300)

        # ---- kill marks: Match on the mark itself, Round 6 px, the tooltip 6 px ----
        def press(x, y):
            V("playing = false; setPlayIcon(); pickedKill = null; selected = null; setCam('free', true); tab = 'rounds'; document.querySelector('.tabs button[data-tab=rounds]').click(); 0")
            pg.mouse.move(x, y); pg.wait_for_timeout(100); tip = V("$('tip').hidden ? '' : $('tip').textContent")
            pg.mouse.click(x, y); pg.wait_for_timeout(200); o = sm(); o['tip'] = tip; o['t'] = V("+(T - __qk.t).toFixed(2)"); return o
        V("seek(__qk.t + 30); 0")
        bx = tl['x'] - 3 * V('UI')
        want = V(f"(() => {{ const r = tlc.getBoundingClientRect(), [a, b] = tlRange(); return a + ({bx} - r.left) / r.width * (b - a) - __qk.t; }})()")
        beside = press(bx, tl['y'])
        check('Match: a click 3 px beside a kill mark moves the playhead there (no kill watched, camera and tab kept), the tooltip names the kill',
              not beside['picked'] and not beside['playing'] and beside['tab'] == 'rounds' and beside['cam'] == 'free' and abs(beside['t'] - want) < 0.5 and '·' in beside['tip'], [beside, round(want, 2)])
        if shots: V("$('toast') && ($('toast').hidden = true); setMsg(''); 0"); pg.mouse.move(tl['x'] - 3 * V('UI'), tl['y']); pg.wait_for_timeout(150); pg.screenshot(path=os.path.join(shots, 'a1-match-3px-beside-a-mark.png'), clip={'x': 0, 'y': tl['top'] - 140, 'width': 1440, 'height': 900 - tl['top'] + 140})
        on = press(tl['x'], tl['y'])
        check('Match: a click on the mark itself watches the kill (picked, Kills tab, playing a few seconds before)', on['picked'] and on['playing'] and on['tab'] == 'kills' and -4.1 <= on['t'] <= -3, on)
        top = press(tl['x'], tl['top'] + 6)
        check('Match: a click above the mark, on the strip, moves the playhead', not top['picked'] and top['tab'] == 'rounds', top)
        V("setScope('round'); seek(__qk.t - 1); drawTimeline(); 0")
        tr = V("(() => { const r = tlc.getBoundingClientRect(), [a, b] = tlRange(); return { x: r.left + (__qk.t - a) / (b - a) * r.width, y: r.bottom - 4 }; })()")
        rb = press(tr['x'] - 3 * V('UI'), tr['y'])
        check('Round: a click 3 px beside a kill mark still watches it (6 px)', rb['picked'] and rb['playing'] and rb['tab'] == 'kills', rb)
        V("playing = false; setPlayIcon(); setScope('match'); drawTimeline(); 0")

        # ---- 11. Enter after a mouse click on a button; Space still plays ----
        pg.mouse.move(10, 300)
        V("seek(M.liveR[5].start + 10); 0")
        rnd = lambda: V("(roundAt(T) || {}).n")
        pg.click('#bNextR'); pg.wait_for_timeout(150); r0 = rnd(); pg.keyboard.press('Enter'); pg.wait_for_timeout(150); r1 = rnd()
        check('Enter after a click on Next round goes no further', r0 == r1 and V("document.activeElement.id") != 'bNextR', [r0, r1])
        n0 = V('opts.names'); pg.click('#tgNames'); pg.wait_for_timeout(100); n1 = V('opts.names'); pg.keyboard.press('Enter'); pg.wait_for_timeout(100); n2 = V('opts.names')
        check('Enter after a click on Names leaves the names as the click set them', n1 != n0 and n2 == n1, [n0, n1, n2])
        pg.click('#tgNames'); pg.wait_for_timeout(100)
        pg.click('#bSpeed'); pg.wait_for_timeout(150); sp = V("!$('speeds').hidden"); pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        pg.click('#bSpeed'); pg.wait_for_timeout(150); pg.keyboard.press('Escape'); pg.wait_for_timeout(100); pg.keyboard.press('Enter'); pg.wait_for_timeout(150)
        check('Speed opens on a click and Escape closes it (focus back on the button, as before); Enter then opens it again from the keyboard', sp and V("!$('speeds').hidden"))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100); V("document.activeElement.blur(); 0")
        V("$('bNextR').focus(); 0"); r0 = rnd(); pg.keyboard.press('Enter'); pg.wait_for_timeout(150)
        check('a button focused from the keyboard still takes Enter', rnd() != r0)
        pg.click('#bPrevR'); pg.wait_for_timeout(100); p0 = V('playing'); pg.keyboard.press('Space'); pg.wait_for_timeout(150); p1 = V('playing'); pg.keyboard.press('Space')
        check('Space after a click on a button plays or pauses', p1 != p0)

        # ---- Delete saved files: a double-click deletes nothing ----
        if shots:
            V("toggleKeys(true); 0"); pg.wait_for_timeout(200)
            card = pg.locator('.keys-card'); pg.evaluate("__v(\"[...document.querySelectorAll('.keys-card dt')].find((d) => d.textContent === 'Mouse wheel').scrollIntoView({ block: 'center' })\")")
            pg.wait_for_timeout(150); card.screenshot(path=os.path.join(shots, 'a2-help-mouse-wheel.png')); V("toggleKeys(false); 0")
        V("playing = false; setPlayIcon(); 0")
        pg.click('#btnOpen'); pg.wait_for_timeout(400)
        pg.locator('#bClear').dblclick(); pg.wait_for_timeout(600)
        d1 = V("({ text: $('bClear').textContent, demos: !!(files && files.demos && files.demos.length), D: !!D })")
        if shots: pg.locator('.loadfoot').screenshot(path=os.path.join(shots, 'a3-delete-after-double-click.png'))
        check('Delete saved files: a double-click arms it and deletes nothing', d1['demos'] and d1['D'] and d1['text'].startswith('Click again'), d1)
        pg.click('#bClear'); pg.wait_for_timeout(800)
        d2 = V("({ text: $('bClear').textContent, demos: !!(window.files && files.demos && files.demos.length), D: !!D })")
        check('a second click after 0.5 s deletes (back to a first visit)', not d2['demos'] and not d2['D'], d2)
        check('no page error', not errs, '; '.join(errs[:3]))
        b.close()
finally:
    srv.shutdown()
    os.remove(tmp)
print('qol_input_check:', 'PASS' if not fails else f'{fails} FAILED')
sys.exit(1 if fails else 0)
