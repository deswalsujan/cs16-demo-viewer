"""Checks the Half-Life folder row on the start screen (0.12.0; one way to choose the folder since 0.26.11). No
Half-Life folder needed; under a minute.

Since 0.26.11 the folder is chosen with the browser's ordinary folder pick, in every browser, on every visit, and
nothing about it is kept between visits (Sujan, 2 Nov 2026, docs/folder-one-pick-mock.png). Part A checks the row
before picking on each system, from what a stand-in browser says about it (Windows, Mac, Linux, and a Mac browser
without navigator.userAgentData, like Firefox and Safari). Part B picks a real temporary folder through the ordinary
pick: the row after picking, wrong folders, no demos, demos deleted or changed after the pick (found when one is
clicked and when the player comes back to the page), Clear saved files, the next visit. Part C loads the page inside
a frame from another site, like the claude.ai artifact. Part D clicks a demo cut off before any player moved, a file of
544 bytes made here (only a demo's header), in the list: up to 0.28.14 the page froze drawing the 2D grid; it must say
that the demo can't be played, go on drawing, and go back to the start screen (0.28.15; Sujan, 29 Dec 2026).

    python3 folder_row_test.py [page]      (default ../index.html; screenshots go to tests/folder_*.png)
"""
import os, re, sys, shutil, struct, tempfile, threading, functools, http.server
from playwright.sync_api import sync_playwright
import demo_dirs  # on Windows its import makes what's printed here UTF-8, as on a Mac and on GitHub

HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'index.html'))
THREE = os.environ.get('THREE_JS', os.path.join(HERE, '..', 'src', 'vendor', 'three.min.js'))

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve(directory):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=directory))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

# what the browser says about the system: navigator.userAgentData.platform (Chrome and Edge) and navigator.platform
def system(ua, plat):
    return (f"Object.defineProperty(Navigator.prototype, 'userAgentData', {{ get: () => ({ua!r} ? {{ platform: {ua!r}, brands: [], mobile: false }} : undefined) }});"
            f"Object.defineProperty(Navigator.prototype, 'platform', {{ get: () => {plat!r} }});")
WINDOWS = system('Windows', 'Win32')
# Chrome and Edge's folder access, counting its calls: the page must never use it (0.26.11)
NO_FOLDER_ACCESS = "window.showDirectoryPicker = async () => { window.__picked = (window.__picked || 0) + 1; throw new DOMException('aborted', 'AbortError'); };"

BASE = {'cstrike/maps/de_dust2.bsp': [4000, 1000], 'cstrike/overviews/de_dust2.bmp': [300, 1000],
        'cstrike/overviews/de_dust2.txt': [40, 1000], 'cstrike/models/player/leet/leet.mdl': [900, 1000],
        'cstrike/sound/weapons/ak47-1.wav': [200, 1000], 'cstrike/navi-vs-fx.dem': [3000, 1000],
        'cstrike/old-2006.dem': [2000, 1000], 'cstrike/readme.txt': [10, 1000], 'valve/halflife.wad': [500, 1000],
        'cstrike/config.cfg': [300, 1000], 'cstrike/sprites/weapon_ak47.txt': [200, 1000]}
WIN_PATH, MAC_PATH = 'Program Files (x86)', 'Library/Application Support/Steam'
NOTE = 'Made for Windows, with CS 1.6 installed from Steam.' # in the path's place on a Mac or Linux (0.28.14)
UPLOAD = 'Your browser may call it an upload, but nothing leaves your computer.'
HELP = 'The Half-Life folder from your Steam install, the one with cstrike and valve inside.'
TOOLTIP = 'New demos show up when you choose the folder again.'
CUT_OFF = 'The file stops before any player moved, so there is nothing to show. It was probably cut off by an interrupted recording, download or copy. Try another copy of the demo.'

results = []
def check(name, ok, detail=''):
    ok = bool(ok); results.append(ok); print(('PASS ' if ok else 'FAIL ') + name + (f'  ({detail})' if detail and not ok else ''))

def row(pg):
    return pg.evaluate("""() => { const $ = (id) => document.getElementById(id), vis = (id) => $(id) && !$(id).hidden && !$(id).closest('[hidden]');
      return { title: $('hlTitle').textContent, status: $('hlStatus').textContent, dot: !!$('hlStatus').querySelector('.hlst'),
        pick: $('btnFolder').textContent, tip: $('btnFolder').title, demos: document.querySelectorAll('#demoList button').length,
        done: $('stepFolder').classList.contains('done'), demo_off: $('btnDemo').disabled,
        paths: $('hlPaths').hidden ? null : $('hlPaths').innerText, win: vis('hlWin'), note: vis('hlNote') ? $('hlNote').textContent : null, video: vis('vidRow'), vlink: vis('bVideo'),
        old: ['hlAlt', 'btnHlInput', 'btnHlRefresh'].filter((id) => $(id)), msg: $('msg').textContent }; }""")

def wait_status(pg, text, ms=10000):
    pg.wait_for_function("t => document.getElementById('hlStatus').textContent.includes(t)", arg=text, timeout=ms)

def setup(pg):
    pg.route('**/three.min.js', lambda r: r.fulfill(path=THREE, content_type='application/javascript'))

def shot(pg, name):
    pg.locator('#stepFolder').screenshot(path=os.path.join(HERE, f'folder_{name}.png'))

srv = serve(os.path.dirname(PAGE)); url = f'http://127.0.0.1:{srv.server_port}/{os.path.basename(PAGE)}'
with sync_playwright() as p:
    b = p.chromium.launch()

    # ---- A: before picking, on each system ----
    for key, init, want in [('windows', WINDOWS, 'win'), ('mac', system('macOS', 'MacIntel'), 'note'),
                            ('linux', system('Linux', 'Linux x86_64'), 'note'), ('mac_no_ua_data', system('', 'MacIntel'), 'note')]:
        ctx = b.new_context(viewport={'width': 1280, 'height': 800}); ctx.add_init_script(init); ctx.add_init_script(NO_FOLDER_ACCESS)
        pg = ctx.new_page(); setup(pg); errors = []; pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(url); pg.wait_for_timeout(500)
        r = row(pg)
        paths_ok = {'win': r['win'] and r['note'] is None and WIN_PATH in r['paths'],
                    'note': not r['win'] and r['note'] == NOTE and WIN_PATH not in r['paths']}[want] and MAC_PATH not in r['paths'] and 'Cmd' not in r['paths']
        check(f'A1 {key}: first visit asks for the folder, the help in one sentence, {"its path" if want == "win" else "the note that it is made for Windows, no path"}, the upload line, the demo video\'s row, Open .dem greyed out',
              r['title'] == 'Choose your Half-Life folder' and r['status'] == HELP and r['pick'] == 'Choose folder' and not r['tip'] and paths_ok
              and UPLOAD in r['paths'] and r['demo_off'] and not r['done'] and not r['old'] and r['video'] and not r['vlink'], r)
        shot(pg, f'a1_{key}')
        # step 1's text as wide as step 2's description, lined up on the right; the path in a box like a code block in the
        # fixed-width font, its copy icon at the top right, broken only after a slash; at the five window sizes, at Auto and at
        # 200%; the icon copies the path and shows "Copied" for a moment (Sujan, 20 Nov 2026; a Copy link after the path before)
        if key in ('windows', 'mac'):
            al = []
            for w0, h0 in [(1512, 982), (1440, 900), (1920, 1080), (1536, 864), (1707, 960)]:
                pg.set_viewport_size({'width': w0, 'height': h0})
                for s0 in ('auto', '200'): al.append(pg.evaluate("""(s) => { localStorage.setItem('uiSize', JSON.stringify(s)); applyUiSize(); dispatchEvent(new Event('uisize'));
              const vis = (e) => e && e.getClientRects().length > 0, R = (e) => e.getBoundingClientRect(), r2 = R(document.querySelector('#stepDemo .tx')).right;
              const off = [...document.querySelectorAll('#stepFolder .tx, #hlStatus, #stepFolder .pbox, #hlNote, #stepFolder .hlup')].filter(vis).map((e) => Math.round(R(e).right - r2));
              const boxes = [...document.querySelectorAll('#stepFolder .pbox')].filter(vis).map((b) => { const c = b.querySelector('.cpy'), br = R(b), cr = R(c), code = b.querySelector('.p');
                return { mono: /monospace/.test(getComputedStyle(code).fontFamily), icon: !!c.querySelector('svg') && cr.right <= br.right && cr.right > br.right - 12 * UI && cr.top >= br.top && cr.top < br.top + 12 * UI,
                  whole: [...code.querySelectorAll('.pseg')].every((x) => x.getClientRects().length === 1), fits: b.scrollWidth <= b.clientWidth + 1 }; });
              return { size: innerWidth + 'x' + innerHeight + ' ' + s, off, boxes }; }""", s0))
            pg.evaluate("() => { localStorage.removeItem('uiSize'); applyUiSize(); dispatchEvent(new Event('uisize')); }"); pg.set_viewport_size({'width': 1280, 'height': 800})
            check(f'A4 {key}: step 1\'s text as wide as step 2\'s description, {"its path in a box in the fixed-width font with the copy icon at its top right, broken only after a slash" if want == "win" else "no box"}, at the five window sizes, at Auto and at 200%',
                  all(len(x['off']) == 3 and all(abs(o) <= 1 for o in x['off']) and len(x['boxes']) == (1 if want == 'win' else 0) and all(all(b.values()) for b in x['boxes']) for x in al), al)
        if key == 'windows':
            ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
            pid = 'hlPathWin'
            pg.click(f'button[data-copy="{pid}"]'); pg.wait_for_timeout(200)
            cp = pg.evaluate("(id) => navigator.clipboard.readText().then((t) => { const c = document.querySelector(`button[data-copy='${id}'] .cpyt`); return { clip: t, shown: c.hidden ? null : c.textContent }; })", pid)
            pg.wait_for_timeout(1700); gone = pg.evaluate("(id) => document.querySelector(`button[data-copy='${id}'] .cpyt`).hidden", pid)
            path = 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Half-Life'
            check(f'A5 {key}: the copy icon copies the path, word for word, and shows "Copied" for a moment', cp == {'clip': path, 'shown': 'Copied'} and gone, f'{cp}, gone after 1.9 s: {gone}')
        if key == 'windows':
            with pg.expect_file_chooser() as fc: pg.click('#btnFolder')
            check('A2 Choose folder opens the ordinary folder pick, never Chrome and Edge\'s folder access', fc.value.element.get_attribute('id') == 'fFolder' and not pg.evaluate('window.__picked || 0'))
        check(f'A3 {key}: no page errors', not errors, errors)
        ctx.close()

    # ---- B: the ordinary folder pick of a real folder ----
    tmp = tempfile.mkdtemp(); hl = os.path.join(tmp, 'Half-Life')
    def write_tree(files):
        if os.path.exists(hl): shutil.rmtree(hl)
        for k, (sz, mt) in files.items():
            fp = os.path.join(hl, k); os.makedirs(os.path.dirname(fp), exist_ok=True)
            open(fp, 'wb').write(b'\0' * sz); os.utime(fp, (mt, mt))
    ctx = b.new_context(viewport={'width': 1280, 'height': 800}); ctx.add_init_script(WINDOWS); ctx.add_init_script(NO_FOLDER_ACCESS)
    pg = ctx.new_page(); setup(pg); errors = []; pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(500)
    # the headline's size (Sujan, 20 Nov 2026): it shrinks only when there's a demo list to make room for
    H1 = "(() => { const h = getComputedStyle(document.querySelector('.load h1')); return h.fontSize + ' ' + h.whiteSpace; })()"
    full = pg.evaluate(H1)
    write_tree(BASE); pg.set_input_files('#fFolder', hl); wait_status(pg, '2 demos found.')
    small = pg.evaluate(H1)
    check('B1 the headline shrinks to one line with the demo list (full size before the pick)', small.endswith(' nowrap') and float(small.split('px')[0]) < float(full.split('px')[0]), f'{full} -> {small}')
    r = row(pg)
    check('B1 picked: "Folder selected: Half-Life", "2 demos found." with no dot, Choose again with its tooltip, no paths, the demo video in the footer and not in its row, Open .dem on',
          r['title'] == 'Folder selected: Half-Life' and r['status'] == '2 demos found.' and not r['dot'] and r['pick'] == 'Choose again'
          and r['tip'] == TOOLTIP and r['paths'] is None and r['demos'] == 2 and r['done'] and not r['demo_off'] and r['vlink'] and not r['video'], r); shot(pg, 'b1_picked')
    # each demo row: its name and the file's date, the size on hover (UI review, item 12, 17 Nov 2026; the size in the row before)
    dr = pg.evaluate("[...document.querySelectorAll('#demoList button')].map((b) => [b.querySelector('span').textContent, b.title])")
    check("B1 the demo rows: the file's date beside each name, the size on hover", len(dr) == 2 and all(re.match(r'^\d{1,2} \w{3,4} \d{4}$', d) and t.endswith(' MB') for d, t in dr), dr)
    fs2 = dict(BASE); fs2.pop('cstrike/old-2006.dem')
    for n in ('a', 'b', 'c'): fs2[f'cstrike/new-{n}.dem'] = [1000, 2000]
    write_tree(fs2); pg.set_input_files('#fFolder', hl); wait_status(pg, '4 demos found.')
    r = row(pg); check('B2 chosen again after changes: 4 demos, the deleted one gone', r['demos'] == 4 and 'old-2006' not in pg.inner_text('#demoList'), r)
    other = os.path.join(tmp, 'Downloads'); os.makedirs(os.path.join(other, 'misc')); open(os.path.join(other, 'misc', 'a.txt'), 'w').write('x')
    pg.set_input_files('#fFolder', other); wait_status(pg, 'Not the Half-Life folder')
    r = row(pg); check('B3 a folder without cstrike: "Not the Half-Life folder", its own path and the upload line again, nothing loaded',
                       'Downloads' in r['title'] and 'no cstrike folder inside' in r['status'] and r['win'] and r['note'] is None and UPLOAD in (r['paths'] or '') and r['video'] and not r['vlink']
                       and r['pick'] == 'Choose again' and not r['tip'] and r['demos'] == 0 and r['demo_off'] and not r['done'], r); shot(pg, 'b3_wrong_folder')
    pg.set_input_files('#fFolder', os.path.join(hl, 'cstrike')); wait_status(pg, 'one level up')
    r = row(pg); check('B4 the cstrike folder itself: asks for the folder one level up', 'one level up' in r['status'] and r['demo_off'], r)
    write_tree({k: v for k, v in BASE.items() if not k.endswith('.dem')}); pg.set_input_files('#fFolder', hl); wait_status(pg, 'No demos found')
    nod = pg.evaluate(H1)
    check('B5 the headline full size with no demos, no list to make room for (Sujan, 20 Nov 2026)', nod == full, f'{full} before the pick, {nod} with no demos')
    # its last words point at the button below it (Sujan, 19 Nov 2026; "with Open .dem" up to then)
    r = row(pg); check('B5 Half-Life folder with no demos: "No demos found" warning ending "with the option below.", Open .dem still on', r['dot'] and not r['demo_off'] and r['demos'] == 0 and r['status'].endswith('open one from anywhere with the option below.'), r); shot(pg, 'b5_no_demos')

    # demos deleted or changed after the pick: the page finds out only when it reads them
    fs3 = dict(BASE); fs3['cstrike/third.dem'] = [1500, 1000]; fs3['cstrike/fourth.dem'] = [1500, 1000]
    write_tree(fs3); pg.set_input_files('#fFolder', hl); wait_status(pg, '4 demos found.'); pg.evaluate("document.getElementById('msg').textContent = ''")
    os.remove(os.path.join(hl, 'cstrike', 'old-2006.dem'))
    pg.wait_for_timeout(300); r = row(pg)
    check('B6 a demo deleted on disk stays listed until the page reads it (no event tells the page)', r['demos'] == 4 and not r['msg'], r)
    pg.click('#demoList button:has-text("old-2006.dem")'); pg.wait_for_function("document.getElementById('msg').textContent.includes(\"couldn't be read\")", timeout=5000)
    r = row(pg)
    check('B7 clicking it: "couldn\'t be read … choose the folder again", taken off the list, the count says 3', 'old-2006.dem couldn\'t be read' in r['msg']
          and 'choose the folder again' in r['msg'] and r['demos'] == 3 and r['status'] == '3 demos found.', r)
    pg.evaluate("document.getElementById('msg').textContent = ''")
    os.remove(os.path.join(hl, 'cstrike', 'third.dem'))
    pg.evaluate("window.dispatchEvent(new Event('focus'))"); pg.wait_for_function("document.getElementById('msg').textContent.includes('taken off the list')", timeout=5000)
    r = row(pg)
    check('B8 coming back to the page (window focus) on the start screen: the deleted demo taken off with a note, the count says 2',
          'third.dem is no longer in your folder' in r['msg'] and r['demos'] == 2 and r['status'] == '2 demos found.', r); shot(pg, 'b8_deleted_demo')
    pg.evaluate("document.getElementById('msg').textContent = ''")
    with open(os.path.join(hl, 'cstrike', 'fourth.dem'), 'ab') as f: f.write(b'\1' * 500)
    pg.click('#demoList button:has-text("fourth.dem")'); pg.wait_for_function("document.getElementById('msg').textContent.includes(\"couldn't be read\")", timeout=5000)
    r = row(pg); check('B9 a demo changed after the pick (still being recorded): clicking it says it couldn\'t be read, taken off the list',
                       'fourth.dem couldn\'t be read' in r['msg'] and 'still recording' in r['msg'] and r['demos'] == 1, r)

    write_tree(BASE); pg.set_input_files('#fFolder', hl); wait_status(pg, '2 demos found.')
    # what 0.26.10 and earlier kept in the browser: deleted on the next visit
    pg.evaluate("""() => new Promise((res) => { const o = indexedDB.open('wallbang-viewer', 1); o.onsuccess = () => { const t = o.result.transaction('overviews', 'readwrite'), s = t.objectStore('overviews');
      s.put({ name: 'Half-Life', files: { 'cstrike/a.dem': [1, 1] } }, 'hl:snap'); s.put(true, 'hl:input'); s.put('handle', 'hl:handle'); t.oncomplete = res; }; })""")
    # the second click after 0.6 s: one within about 0.5 s is a double-click and deletes nothing (0.28.9, Sujan, 2 Dec 2026)
    pg.click('#bClear'); pg.wait_for_timeout(600); pg.click('#bClear'); pg.wait_for_timeout(700)
    r = row(pg)
    check('B10 Clear saved files: back to the first visit at once, without a reload; no Remove access note', r['title'] == 'Choose your Half-Life folder' and r['demos'] == 0
          and r['demo_off'] and not r['done'] and 'saved files are deleted' in r['msg'] and 'Remove access' not in r['msg'], r); shot(pg, 'b10_cleared')
    pg.set_input_files('#fFolder', hl); wait_status(pg, '2 demos found.')
    pg.evaluate("""() => new Promise((res) => { const o = indexedDB.open('wallbang-viewer', 1); o.onsuccess = () => { const t = o.result.transaction('overviews', 'readwrite'), s = t.objectStore('overviews');
      s.put({ name: 'Half-Life', files: { 'cstrike/a.dem': [1, 1] } }, 'hl:snap'); s.put(true, 'hl:input'); s.put('handle', 'hl:handle'); t.oncomplete = res; }; })""")
    pg.reload(); pg.wait_for_timeout(800)
    r = row(pg)
    kept = pg.evaluate("""() => new Promise((res) => { const o = indexedDB.open('wallbang-viewer', 1); o.onsuccess = () => { const s = o.result.transaction('overviews').objectStore('overviews'), out = [];
      let n = 0; for (const k of ['hl:snap', 'hl:input', 'hl:handle']) { const q = s.get(k); q.onsuccess = () => { if (q.result !== undefined) out.push(k); if (++n === 3) res(out); }; } }; })""")
    check('B11 next visit: starts like the first, no folder name kept; what 0.26.10 kept (hl:snap, hl:input, hl:handle) deleted',
          r['title'] == 'Choose your Half-Life folder' and r['status'] == HELP and r['pick'] == 'Choose folder' and r['demo_off'] and not kept, (r, kept))
    pg.evaluate("""() => { const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array(10)], 'x.dem')); document.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })); }""")
    pg.wait_for_timeout(300); m = pg.inner_text('#msg')
    check('B12 dropping a demo with no folder chosen asks for the folder first', 'Choose your Half-Life folder first' in m, m)
    check('B13 no page errors, and the folder access never used', not errors and not pg.evaluate('window.__picked || 0'), errors)
    # B14, at 375 px wide no sideways scrolling, dropped 3 Nov 2026: phone width isn't checked (Sujan: no phone has a Half-Life folder)
    ctx.close(); shutil.rmtree(tmp)

    # ---- C: inside a frame from another site (like the claude.ai artifact) ----
    outer = tempfile.mkdtemp(); open(os.path.join(outer, 'frame.html'), 'w').write(f'<iframe src="{url}" style="width:1200px;height:760px;border:0"></iframe>')
    so = serve(outer); ctx = b.new_context(viewport={'width': 1280, 'height': 800}); pg = ctx.new_page(); setup(pg)
    pg.goto(f'http://localhost:{so.server_port}/frame.html'); pg.wait_for_timeout(1200)
    fr = pg.frames[1]; st = fr.evaluate("[document.getElementById('hlStatus').textContent, document.getElementById('hlPaths').hidden ? '' : document.getElementById('hlPaths').innerText]")
    check('C1 in a frame from another site: the same row, with the upload line', st[0] == HELP and UPLOAD in st[1], st)
    ctx.close(); shutil.rmtree(outer)

    # ---- D: a demo cut off before any player moved ----
    # A frozen page answers nothing, not even a wait's own timeout, so the page reports the card itself, once it has been up
    # for 30 frames, and the wait for that report ends by itself.
    tmp = tempfile.mkdtemp(); hl = os.path.join(tmp, 'Half-Life'); write_tree(BASE)
    open(os.path.join(hl, 'cstrike', 'cut-off.dem'), 'wb').write(b'HLDEMO\0\0' + struct.pack('<ii', 5, 48) + b'de_none'.ljust(260, b'\0') + b'cstrike'.ljust(260, b'\0') + struct.pack('<ii', 0, 0))
    ctx = b.new_context(viewport={'width': 1280, 'height': 800}); pg = ctx.new_page(); setup(pg); errors = []; pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(url); pg.set_input_files('#fFolder', hl); wait_status(pg, '3 demos found.')
    pg.evaluate("""() => { let n = 0; const f = () => { requestAnimationFrame(f); const c = document.getElementById('sumCard');
      if (c && !c.hidden && c.querySelector('.sum-top.fail') && ++n === 30) console.log('CARD ' + c.querySelector('h2').textContent + ' | ' + c.querySelector('p').textContent); }; f(); }""")
    try:
        with pg.expect_console_message(lambda m: m.text.startswith('CARD '), timeout=8000) as c: pg.click('#demoList button:has-text("cut-off")', no_wait_after=True)
        card = c.value.text
    except Exception: card = None
    check('D1 a demo with no player positions: the card says why it can\'t be played, and the page goes on drawing', card == "CARD This demo can't be played | " + CUT_OFF, card or 'no card in 8 s: the page froze')
    if card:
        pg.click('#sumAnother'); pg.wait_for_timeout(300)
        r = pg.evaluate("() => [!document.getElementById('load').hidden, document.getElementById('sumCard').hidden, document.getElementById('meta').textContent]")
        check('D2 Open another demo goes back to the start screen, no page errors', r == [True, True, 'CS 1.6 HLTV and POV demos, played in your browser'] and not errors, (r, errors))
        ctx.close()
    shutil.rmtree(tmp)
    b.close()

print(f'\n{sum(results)} of {len(results)} passed')
sys.exit(0 if all(results) else 1)
