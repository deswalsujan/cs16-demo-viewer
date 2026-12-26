import os, sys
from playwright.sync_api import sync_playwright
import threading, http.server, functools
import demo_dirs  # on Windows its import makes what's printed here UTF-8, as on a Mac and on GitHub
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); h.log_message = lambda *a: None
WIN = sys.platform == 'win32'
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); srv.handle_error = lambda *a: None  # the video closed halfway
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 900})
    # the network blocked: three.js is in the page (0.26.2) and the fonts are the player's own (0.26.9), so nothing may
    # be asked for from another site (Sujan, 2 Nov 2026: the viewer collects no user data)
    outside, own = [], []
    def net(r):
        u = r.request.url
        if u.startswith('http://127.0.0.1:'): own.append(u.split('/', 3)[3]); r.continue_()
        else: outside.append(u); r.abort()
    pg.route('**/*', net)
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); pg.wait_for_timeout(800)
    three = pg.evaluate("typeof THREE === 'object' ? THREE.REVISION : null")
    print('three.js in the page:', three, '| outside requests:', outside or 'none'); tj = three == '128' and not outside
    # the tab icon is in the page (0.28.14): one link, its picture in the link itself, and it draws
    ic = pg.evaluate("""() => { const l = [...document.querySelectorAll('link[rel~=icon]')]; if (l.length !== 1 || !l[0].href.startsWith('data:image/svg+xml,')) return l.map((x) => x.href);
      const i = new Image(); i.src = l[0].href; return i.decode().then(() => i.naturalWidth > 0, () => 'does not draw'); }""")
    print('The tab icon, built into the page:', ic); tj = tj and ic is True
    # only the start steps (UI review, item 1, 17 Nov 2026): no view switch, Full screen, side panel or bottom bar until a
    # demo is open; no Theatre button anywhere since item 7 (T still works)
    gone = pg.evaluate("['viewSeg', 'bFull', 'side'].map((id) => document.getElementById(id)).concat([document.querySelector('.transport')]).map((e) => !e.offsetParent && !e.getClientRects().length)")
    d = gone
    gone.append(pg.evaluate("!document.getElementById('bTheatre')"))
    print('Hidden on the start screen (view switch, Full screen, side panel, bottom bar; no Theatre button):', gone)
    pg.keyboard.press('t'); pg.keyboard.press('f'); pg.wait_for_timeout(500)
    t = pg.evaluate("!document.querySelector('.app').classList.contains('theatre') && !document.fullscreenElement")
    print('T and F do nothing on the start screen:', t)
    # Help from the start screen (UI review, item 9; Sujan, 17 Nov 2026): a link in the footer, since item 1 hid the bottom bar
    pg.click('#bHelpStart'); pg.wait_for_timeout(200); hs = pg.evaluate("!document.getElementById('keys').hidden && document.getElementById('helpTitle').textContent")
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); hs = hs == 'Help' and pg.evaluate("document.getElementById('keys').hidden")
    print('Help from the start screen\'s link, closed with Esc:', hs); t = t and hs
    # the start screen's words (UI review, item 12, 17 Nov 2026): the tagline says HLTV and POV, the drop line is about .dem
    # files only, a copy button with each path (an icon in the path's box since 20 Nov 2026), and the button that deletes the saved files says it forgets the folder too;
    # the headline "Play CS 1.6 demos in your browser", and step 2's protocol line shown under its sentence, with no More
    # (Sujan, 19 Nov 2026; behind More since item 12)
    w = pg.evaluate("""() => { const $ = (id) => document.getElementById(id), step = () => $('stepDemo').querySelector('.tx small').innerText.trim();
      return { meta: $('meta').textContent, h1: document.querySelector('.load h1').textContent, step: step(), more: !!$('bStepMore'), drop: document.querySelector('.drophint').textContent,
        copies: document.querySelectorAll('#hlPaths .cpy').length, clear: $('bClear').textContent }; }""")
    words = (w['meta'] == 'CS 1.6 HLTV and POV demos, played in your browser' and w['h1'] == 'Play CS 1.6 demos in your browser'
             and w['step'] == 'Pick a demo below, or open a .dem file from anywhere.\nHLTV or POV demos both play (Protocol 47 & 48 supported).' and not w['more']
             and w['drop'] == 'Or drop a .dem file anywhere on this page' and w['copies'] == 1 and w['clear'] == 'Delete saved files')
    print('The start screen\'s words:', 'as item 12 and its fixup say' if words else w); t = t and words
    # step 2's bracket, "(Protocol 47 & 48 supported).", never breaks across lines, moving whole to the next line when it doesn't
    # fit beside the button; step 1's text as wide as step 2's description, lined up on the right, the path in a box like a
    # code block in the fixed-width font, its copy icon at the top right, broken only after a slash (Sujan, 20 Nov 2026): at
    # the five window sizes, at Auto and at Interface size 200%
    br, al = [], []
    for w0, h0 in [(1512, 982), (1440, 900), (1920, 1080), (1536, 864), (1707, 960)]:
        pg.set_viewport_size({'width': w0, 'height': h0})
        for s0 in ('auto', '200'):
            br.append(pg.evaluate("""(s) => { localStorage.setItem('uiSize', JSON.stringify(s)); applyUiSize(); dispatchEvent(new Event('uisize'));
              const nw = document.querySelector('#stepDemo .proto .nw'), tx = document.querySelector('#stepDemo .tx').getBoundingClientRect(), r = nw ? nw.getClientRects() : [];
              return { size: innerWidth + 'x' + innerHeight + ' ' + s, rects: r.length, inside: r.length > 0 && r[0].right <= tx.right + 1 }; }""", s0))
            al.append(pg.evaluate("""(s) => { localStorage.setItem('uiSize', JSON.stringify(s)); applyUiSize(); dispatchEvent(new Event('uisize'));
              const vis = (e) => e && e.getClientRects().length > 0, R = (e) => e.getBoundingClientRect(), r2 = R(document.querySelector('#stepDemo .tx')).right;
              const off = [...document.querySelectorAll('#stepFolder .tx, #hlStatus, #stepFolder .pbox, #hlNote, #stepFolder .hlup')].filter(vis).map((e) => Math.round(R(e).right - r2));
              const boxes = [...document.querySelectorAll('#stepFolder .pbox')].filter(vis).map((b) => { const c = b.querySelector('.cpy'), br = R(b), cr = R(c), code = b.querySelector('.p');
                return { mono: /monospace/.test(getComputedStyle(code).fontFamily), icon: !!c.querySelector('svg') && cr.right <= br.right && cr.right > br.right - 12 * UI && cr.top >= br.top && cr.top < br.top + 12 * UI,
                  whole: [...code.querySelectorAll('.pseg')].every((x) => x.getClientRects().length === 1), fits: b.scrollWidth <= b.clientWidth + 1 }; });
              return { size: innerWidth + 'x' + innerHeight + ' ' + s, off, boxes }; }""", s0))
    pg.evaluate("() => { localStorage.removeItem('uiSize'); applyUiSize(); dispatchEvent(new Event('uisize')); }"); pg.set_viewport_size({'width': 1440, 'height': 900})
    bok = all(x['rects'] == 1 and x['inside'] for x in br)
    print("Step 2's bracket in one piece at the five window sizes, at Auto and at 200%:", bok if bok else br); t = t and bok
    # made for Windows (Sujan, 26 Dec 2026, 0.28.14): the folder's path in its box on Windows alone, the short note in its
    # place on a Mac and Linux, so three lines everywhere (the help, the path or the note, the upload line)
    aok = all(len(x['off']) == 3 and all(abs(o) <= 1 for o in x['off']) and len(x['boxes']) == (1 if WIN else 0) and all(all(b.values()) for b in x['boxes']) for x in al)
    print(f"Step 1's text lined up with step 2's, {'the path in its box with the copy icon' if WIN else 'no path'}, at the five window sizes, at Auto and at 200%:", aok if aok else al); t = t and aok
    s1 = pg.evaluate("() => { const n = document.getElementById('hlNote'); return { note: n.getClientRects().length ? n.textContent : null, step: document.getElementById('stepFolder').innerText, off: document.getElementById('btnFolder').disabled }; }")
    sok = (s1['note'] is None if WIN else s1['note'] == 'Made for Windows, with CS 1.6 installed from Steam.') and ('Program Files (x86)' in s1['step']) == WIN \
        and 'Library/' not in s1['step'] and 'Cmd' not in s1['step'] and not s1['off']
    print(f"Step 1 on {'Windows: its path, no note' if WIN else 'a Mac or Linux: the note, no path, no Mac path or tip'}; Choose folder on:", sok if sok else s1); t = t and sok
    # the demo video (0.28.14; Sujan, 26 Dec 2026): its row above step 1 and no link yet; nothing of the video asked for until
    # the click, then from the viewer's own site; closed by Close, Escape and a click outside, and gone from the page
    V = "() => { const o = document.getElementById('vidOv'), v = o.querySelector('video, p'); return { open: !o.hidden, in: !!v, inert: document.getElementById('app').inert }; }"
    row = pg.evaluate("""() => { const R = (s) => document.querySelector(s).getBoundingClientRect(), r = R('#vidRow'), p = [...document.querySelectorAll('.load-card > p')].pop().getBoundingClientRect();
      return { text: document.querySelector('.vidtx').innerText, thumb: Math.round(R('.vidth').width / UI), drawn: document.getElementById('vidThumb').naturalWidth > 0,
        above: p.bottom <= r.top && r.bottom <= R('#stepFolder').top, link: document.getElementById('bVideo').getClientRects().length }; }""")
    asked = [u for u in own if '.mp4' in u]
    vok = row == {'text': "Don't have CS 1.6?\nSee what it does · 1:15", 'thumb': 240, 'drawn': True, 'above': True, 'link': 0} and not asked
    print("The demo video's row, between the intro and step 1, nothing of the video loaded:", vok if vok else (row, asked)); t = t and vok
    shut = {'Close': lambda: pg.click('#bVideoX'), 'Escape': lambda: pg.keyboard.press('Escape'), 'a click outside': lambda: pg.mouse.click(8, 450)}
    for how, act in shut.items():
        own.clear(); pg.click('#vidRow'); pg.wait_for_timeout(400); o = pg.evaluate(V); got = [u for u in own if '.mp4' in u]
        act(); pg.wait_for_timeout(200); c = pg.evaluate(V)
        vok = o == {'open': True, 'in': True, 'inert': True} and got and set(got) == {'docs/media/launch.mp4'} and c == {'open': False, 'in': False, 'inert': False} and not outside
        print(f'The demo video over the page on a click, loaded then, closed by {how}:', vok if vok else (o, got, c, outside)); t = t and bool(vok)
    # at phone size (0.28.14; the start screen alone, phones still aren't a target): the headline, the row with a full-width
    # thumbnail, the intro and the steps, nothing cut off or wider than the screen
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(200)
    ph = pg.evaluate("""() => { const R = (s) => document.querySelector(s).getBoundingClientRect(), l = document.getElementById('load'), y = ['.load-card h1', '#vidRow', '.load-card > p', '#stepFolder', '#stepDemo', '.loadfoot'].map((s) => R(s).top);
      return { order: y.every((v, i) => !i || v > y[i - 1]), thumb: Math.round(R('#vidRow').width - R('.vidth').width), cut: l.scrollHeight - l.clientHeight, wide: document.documentElement.scrollWidth - innerWidth }; }""")
    pok = ph['order'] and 0 < ph['thumb'] <= 20 and ph['cut'] <= 0 and ph['wide'] <= 0
    print('At phone size: headline, video row, intro, steps, nothing cut off:', pok if pok else ph); t = t and pok
    pg.set_viewport_size({'width': 1440, 'height': 900}); pg.wait_for_timeout(200)
    pg.screenshot(path='start_disabled.png', clip={'x': 1000, 'y': 0, 'width': 440, 'height': 60})
    # the footer's Source on GitHub link (0.25.1): the repo, in a new tab
    g = pg.eval_on_selector('.loadfoot a', "a => a.href + ' ' + a.target + ' ' + a.rel + ' ' + a.textContent")
    print('Footer link:', g); gl = g == 'https://github.com/deswalsujan/cs16-demo-viewer _blank noopener Source on GitHub'
    # Interface size (0.26.13, Sujan, 3 Nov 2026): Auto keeps a laptop's page exactly as 0.26.12 (text 14 px, the start
    # card 560 px; the side panel's 340 px until the start screen hid it, UI review item 1) and grows on a big window; it
    # follows a resize and a move to a screen of another density with no reload; a picked size is saved, and lowered
    # when the window is too small for it
    ui = lambda: pg.evaluate("""() => ({ ui: getComputedStyle(document.documentElement).getPropertyValue('--ui').trim(),
      font: getComputedStyle(document.body).fontSize, side: Math.round(document.querySelector('.load-card').getBoundingClientRect().width),
      mark: window.__mark === 1, dpr: devicePixelRatio, cv: document.getElementById('cv').width, cvCss: document.getElementById('cv').getBoundingClientRect().width })""")
    def size(w, h, want, label, dpr=None, cdp=None):
        if cdp: cdp.send('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': dpr, 'mobile': False})
        else: pg.set_viewport_size({'width': w, 'height': h})
        pg.wait_for_timeout(300); u = ui()
        ok = u['ui'] == want[0] and u['font'] == want[1] and u['side'] == want[2] and u['mark']
        if dpr: ok = ok and u['dpr'] == dpr and u['cv'] == round(u['cvCss'] * dpr)
        print(f"Interface size, {label}: --ui {u['ui']}, text {u['font']}, start card {u['side']} px" + (f", canvas at {u['dpr']}x {u['cv']} for {u['cvCss']:.0f}" if dpr else '') + ('' if u['mark'] else ', PAGE RELOADED') + ('' if ok else f'  << expected {want}'))
        return ok
    pg.evaluate('window.__mark = 1')
    sz = [size(1366, 768, ('1', '14px', 560), 'Auto at 1366x768'), size(1920, 1080, ('1', '14px', 560), 'Auto at 1920x1080'),
          size(2560, 1440, ('1.3', '18.2px', 728), 'Auto at 2560x1440 (resized, no reload)'), size(1366, 768, ('1', '14px', 560), 'Auto back at 1366x768')]
    cdp = pg.context.new_cdp_session(pg)
    sz += [size(2560, 1440, ('1.3', '18.2px', 728), 'Auto on a 2560x1440 screen at 1x', 1, cdp), size(1512, 982, ('1', '14px', 560), 'moved to a 1512x982 Retina screen', 2, cdp),
           size(2560, 1440, ('1.3', '18.2px', 728), 'moved to a 2560x1440 screen at 2x', 2, cdp)]
    cdp.send('Emulation.clearDeviceMetricsOverride'); cdp.detach()
    pg.set_viewport_size({'width': 2560, 'height': 1440}); pg.wait_for_timeout(200)
    pg.evaluate("() => { const s = document.getElementById('ui3'); s.value = '150'; s.dispatchEvent(new Event('change')); }")
    sz.append(size(2560, 1440, ('1.5', '21px', 840), '150% picked'))
    pg.reload(); pg.wait_for_timeout(800); pg.evaluate('window.__mark = 1')
    kept = pg.eval_on_selector('#ui3', 'e => e.value') == '150'
    sz.append(size(2560, 1440, ('1.5', '21px', 840), '150% after a reload' + ('' if kept else ' (the list lost it)')) and kept)
    pg.evaluate("() => { const s = document.getElementById('ui3'); s.value = '200'; s.dispatchEvent(new Event('change')); }")
    sz.append(size(1366, 768, ('1.05', '14.7px', 588), '200% at 1366x768, lowered to fit'))
    b.close()
sys.exit(0 if all(d) and t and gl and tj and all(sz) else 1)
