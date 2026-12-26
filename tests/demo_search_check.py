"""Checks the search box over the demo list on the start screen (0.15.2), and the start screen's message line when
it comes back after a demo (0.26.12).

Usage: HALF_LIFE_DIR=/path/to/Half-Life DEMO_DIRS=... python3 demo_search_check.py [page.html] [screenshot.png]
Needs the Half-Life folder and DEMO_DIRS (for the demos, demo_dirs.py), not maps or sounds. Opens SK vs Na`Vi, Train,
DreamHack Winter 2011 from a filtered row, then again from a temporary Half-Life folder holding only that demo (a
clone or hard link, never moved) and a stand-in demo, so its map has no overview: up to 0.26.11 the message line still
said "Reading name…" when the start screen came back (Sujan, 3 Nov 2026). In 2D, the map ends above the controls along
the bottom of the view where it opens and after Reset view, at three window sizes (0.26.14). In 3D, Player's eyes keeps
the game's 4:3 view top to bottom at three window sizes, unzoomed and through the AWP's scope (0.26.15); this part needs
de_train's map and models in the Half-Life folder. Kill details, Damage numbers, the red skull and Vanilla on that demo, and
kill details and View settings in POV mode on Match 1 CT (de_barcelona's map needed) (0.26.16). Damage numbers on Both and
Direct hits through three kills with no death spot, on EG vs eXecutors, Train, EM4 finals: no page error, and playback keeps
moving (0.26.17). On that demo, drawHitNumbers and then updateCentre made to throw every frame: playback keeps
moving, the toast shows once and each error is listed once; a fade left by an error is gone the next frame; a 3D build that
throws partway runs once, says the map couldn't be drawn, and is built again after resetForNewDemo (0.26.18). WeMadeFox vs
Ravens, Nuke, EM4 finals, in 2 files: the Join card in the suggested order and with part 2 put first, the joined score and
the Rounds tab's replayed rounds; the order the card suggests for Na`Vi vs SK, Inferno, ESWC 2011 (0.26.19). The keys on SK vs
Na`Vi: ↑ and ↓ for the next and previous player, Z and X for rounds, in 2D, 3D and split, a focused side panel left where it
was, the shortcuts list and tooltips; the Join card's line when the folder holds no other demo (0.26.20). The match rules: the rounds before both teams were
full on compLexity vs WeMadeFox, Nuke, IEM4; the rounds after 16 counted by themselves on SK vs Na`Vi, Dust2, IEM4, Stop at
16 kept, Count them; the team names on Burning vs FairFrag, Inferno, ESWC 2010 (0.26.21; the players' tags since 0.27.4). The wallbang finder on SK vs Na`Vi,
Dust2, IEM4: Edward-FoCuS on Gux LOOSE, RobbaN's AWP leg hit on Zeus no damage row, a teamkill out of the Wallbangs list
with the TK tag (0.26.22). The dialogs: the can't-play card's buttons, the shortcuts list's ×, the Join card's footer,
View settings at the largest Interface size (0.26.23). dsn's AWP leg hit on Edward-FoCuS under the train car, Na`Vi vs fnatic,
Train, IEM4 final: no damage row, the hit in the open (0.26.24). SK vs AGAiN, Train, Arbalet Cup Europe 2009: the header's AGAiN,
the skip into R4's freeze time with its note and face's kill on taz out of the wallbangs, its kill details from before the skip,
the kill feed wiped at R5's start and back when seeking before it (0.26.25). SK vs EYESports, Inferno, Arbalet Cup Europe 2009:
ED1KASDDSA's AWP kill on face, with no shot recorded, out of the wallbangs by the one-bullet rule; walle on XEK and RobbaN on
ED1KASDDSA still STRICT WB; the blood points and helmet sparks read (0.26.26). The shot feedback on SK vs Na`Vi: the gun flash from
behind at the p_ model's muzzle (AK-47, AWP) or, with none there, at the player model's hand (silenced M4A1), for one frame,
with Vanilla too; in Player's eyes at the v_ model's attachment (the silenced M4A1's small one), none on a scoped AWP shot;
shells in Player's eyes only, thrown left; a blood puff at every blood point of a round (0.26.27). On wip/ui-simpler (the UI review): the
speed button's "Speed 1×" (item 8); the Wallbangs tab's one dropdown with the counts, Copy list on its row copying the rows
shown, and the picture check's line under it (item 3). The Join batch (0.27.3): up to 5 demos picked at once in Open .dem from
elsewhere and in the Join card, 6 refused with one line, a stray demo among them refused, and the warning for a part that
starts from 0:0 on a cut-short copy of Na`Vi vs SK, Inferno, ESWC 2011's first part, made in a temporary folder, and none on
three maps where a new half or overtime restarted from 0:0. The demo list's dates (0.27.4): each row's date from its name or the
file's date in grey with its tooltip, the heading's order, the search by date ("2011", "oct 2011", "23 oct 2011"), checked against
a Python reading of the names and the files' dates; Team Belgium vs France, Tuscan, ClanBase NationsCup XII, R21 0:39: kill
details' Jump to this kill on the shot itself in 3D, and the name bar's FLEX0R (88). About two and a half minutes (7 under heavy
load, 17 Nov 2026), plus about a minute for the Join batch and one for 0.27.4's checks.
"""
import os, re, sys, http.server, functools, threading, tempfile, shutil, subprocess, atexit
from playwright.sync_api import sync_playwright
import demo_dirs

page_path = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'index.html'))
# a copy of the page with the test hook (window.__v), for the field of view checks in 3D; the shipped page is never changed
_html = open(page_path, encoding='utf-8').read(); _i = _html.rindex('})();')
hooked = os.path.join(os.path.dirname(page_path), '_test_demosearch.html')
open(hooked, 'w', encoding='utf-8').write(_html[:_i] + 'window.__v = (c) => eval(c);\n' + _html[_i:])
atexit.register(lambda: os.path.exists(hooked) and os.remove(hooked))
shot = sys.argv[2] if len(sys.argv) > 2 else None
_hl, _inside, _outside = demo_dirs.collect()
HL = demo_dirs.stage(_outside)
here = os.path.dirname(os.path.abspath(__file__))
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.dirname(page_path)); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
# every demo the viewer lists: the whole folder it's given, subfolders included
names = sorted(os.path.basename(p) for p in demo_dirs.dems(HL))
fails = []
def check(label, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + label + (f'  ({extra})' if extra else ''))
    if not ok: fails.append(label)

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 880, 'height': 1300})
    pg.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    pg.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
    check('no search box before a folder is chosen', pg.locator('#demoFind').is_hidden())
    pg.set_input_files('#fFolder', HL)
    pg.wait_for_selector('#demoList button')
    rows = lambda: pg.eval_on_selector_all('#demoList button em', 'els => els.map((e) => e.textContent)')
    count = lambda: pg.inner_text('#demoN')
    check('search box shown with the full list and its count', pg.locator('#demoFind').is_visible() and len(rows()) == len(names) and count() == str(len(names)), count())
    for q in ['tu', 'TU', 'sk train', 'eswc2010 tuscan', 'dhwinter']:
        pg.fill('#demoQ', q)
        words = q.lower().split()
        want = [n for n in names if all(w in n.lower() for w in words)]
        got = rows()
        check(f'"{q}": exactly the demos whose names contain every word', sorted(got) == sorted(want), f'{len(got)} of {len(names)}')
        check(f'"{q}": count reads "{len(want)} of {len(names)}"', count().replace('\n', ' ').strip().lower() == f'{len(want)} of {len(names)}', count())
        marked = pg.eval_on_selector_all('#demoList button em', 'els => els.map((e) => [...e.querySelectorAll("mark")].map((m) => m.textContent.toLowerCase()).join("|"))')
        check(f'"{q}": every typed word highlighted in every row', all(all(any(w in m for m in mk.split('|')) for w in words) for mk in marked))
    pg.fill('#demoQ', 'sk train')
    if shot: pg.locator('.load-card').screenshot(path=shot)
    pg.fill('#demoQ', 'zzzz')
    check('no match: the list says so', 'No demo names or dates contain "zzzz"' in pg.inner_text('#demoList'))
    pg.press('#demoQ', 'Escape')
    check('Esc clears the search and brings back the full list', pg.input_value('#demoQ') == '' and len(rows()) == len(names))
    check('Esc in the box does not open the shortcuts list', pg.locator('#keys').is_hidden())
    pg.fill('#demoQ', 'tu'); pg.click('#demoQx')
    check('Clear empties the box and brings back the full list', pg.input_value('#demoQ') == '' and len(rows()) == len(names) and pg.locator('#demoQx').is_hidden())
    # The dates (0.27.4; Sujan, 20 Nov 2026): each row shows the date from its name, or the file's date in grey with a
    # tooltip; the heading says the order; the search matches the date. The expected rows come from a Python reading of the
    # names (the formats fileTime reads, src/ui/join.js) and the files' own dates, not from the page's code.
    import datetime
    MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
    MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
    def name_date(n):
        ok = lambda y, mo, d, h, mi: (y, mo, d) if 1 <= mo <= 12 and 1 <= d <= 31 and h < 24 and mi < 60 else None
        for m in re.finditer(r'(?:^|\D)(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(?=\D|$)', n):
            r = ok(2000 + int(m[1]), int(m[2]), int(m[3]), int(m[4]), int(m[5]))
            if r: return r
        for rx, order in [(r'(\d{4})-(\d\d)-(\d\d)_(\d\d)h(\d\d)', (1, 2, 3, 4, 5)), (r'(?:^|\D)(\d\d)-(\d\d)-(\d{4})_(\d\d)\.(\d\d)', (3, 2, 1, 4, 5)),
                          (r'(?:^|\D)(\d\d)-(\d\d)-\d\d_(\d\d)-(\d\d)-(\d{4})(?=\D|$)', (5, 4, 3, 1, 2)), (r'D-\[(\d\d)_(\d\d)_(\d{4})\]_T-\[(\d\d)_(\d\d)\]', (3, 1, 2, 4, 5))]:
            m = re.search(rx, n)
            if m: return ok(*(int(m[i]) for i in order))
        return None
    paths = {os.path.basename(p): p for p in demo_dirs.dems(HL)}
    def row_date(n):
        nd = name_date(n)
        if nd: return nd + (True,)
        t = datetime.datetime.fromtimestamp(os.stat(paths[n]).st_mtime)
        return (t.year, t.month, t.day, False)
    def date_hit(w, dd):
        if re.fullmatch(r'\d{1,2}', w): return int(w) == dd[2]
        if re.fullmatch(r'\d{4}', w): return int(w) == dd[0]
        return len(w) >= 3 and MONTHS[dd[1] - 1].startswith(w)
    pg.fill('#demoQ', '')
    check('the heading reads "YOUR DEMOS · newest added first"', pg.inner_text('#demoFind .dhead span').replace('\n', ' ').strip() == 'YOUR DEMOS · newest added first', pg.inner_text('#demoFind .dhead span'))
    shown = pg.eval_on_selector_all('#demoList button', 'els => els.map((b) => { const s = b.querySelector("span"); return [b.querySelector("em").textContent, s.className, s.textContent, s.title]; })')
    bad = [r for r in shown if (lambda dd: r[1] != ('ndate' if dd[3] else 'fdate') or r[2] != f"{dd[2]} {MON[dd[1] - 1].title()} {dd[0]}"
                                 or r[3] != ('' if dd[3] else "The file's date: its name has no recording time"))(row_date(r[0]))]
    check(f'every row shows the date from its name, or the file\'s date in grey with the tooltip ({sum(1 for r in shown if r[1] == "ndate")} from names, {sum(1 for r in shown if r[1] == "fdate")} files\' dates)', not bad and len(shown) == len(names), '; '.join(' '.join(x for x in r[:3]) for r in bad[:4]))
    want_named = {'1110231221--auto_de_train.dem_navi-vs-winfast.dem': '23 Oct 2011', 'match-3_css_cache_00-23-35_28-07-2022.dem': '28 Jul 2022',
                  'match-4-[PuB]_M-[de_nuke32]_D-[08_24_2021]_T-[00_44].dem': '24 Aug 2021', 'match-1_de_barcelona-Cts_27-03-2025_15.10.23.dem': '27 Mar 2025'}
    got_named = {r[0]: r[2] for r in shown if r[1] == 'ndate'}
    check('names read: 23 Oct 2011 (HLTV), 28 Jul 2022, 24 Aug 2021 and 27 Mar 2025 (POV demos, read since 0.27.4)', all(got_named.get(n) == d for n, d in want_named.items() if n in names), str({n: got_named.get(n) for n in want_named}))
    check('FX vs SK, Inferno, IEM5 (no time in its name): the file\'s date, grey', any(r[0] == 'FX-vs-sk-iem5-inf.dem' and r[1] == 'fdate' for r in shown) or 'FX-vs-sk-iem5-inf.dem' not in names)
    order = pg.eval_on_selector_all('#demoList button em', 'els => els.map((e) => e.textContent)')
    mt = [os.stat(paths[n]).st_mtime for n in order]
    check('the list keeps its order, newest added first (by the file\'s date, whatever date a row shows)', len(order) == len(names) and all(mt[i] >= mt[i + 1] - 1 for i in range(len(mt) - 1)))
    for q in ['2011', 'oct 2011', '23 oct 2011', 'october', 'navi 2010', 'jul 2022']:
        pg.fill('#demoQ', q)
        words = q.lower().split()
        want = [n for n in names if all(w in n.lower() or date_hit(w, row_date(n)) for w in words)]
        got = rows()
        check(f'"{q}": the demos whose name or date has every word', sorted(got) == sorted(want) and len(want) > 0, f'{len(got)} shown, {len(want)} expected')
        if q == '23 oct 2011':
            check('"23 oct 2011": both ESWC 2011 demos of 23 Oct 2011 (fnatic vs mousesports, Tuscan; Na`Vi vs WinFakt, Train)',
                  {'1110231216--auto_de_tuscan.dem_Fnatic-vs-mousesports.dem', '1110231221--auto_de_train.dem_navi-vs-winfast.dem'} <= set(got), ', '.join(got))
            mk = dict(pg.eval_on_selector_all('#demoList button', 'els => els.map((b) => [b.querySelector("em").textContent, [...b.querySelector("span").querySelectorAll("mark")].map((m) => m.textContent)])'))
            check('"23 oct 2011": the day, month and year highlighted in those rows\' dates', mk.get('1110231221--auto_de_train.dem_navi-vs-winfast.dem') == ['23', 'Oct', '2011'], str(mk.get('1110231221--auto_de_train.dem_navi-vs-winfast.dem')))
    pg.fill('#demoQ', '')
    # one row only: "sk train" also matches SK vs eSTRO's 13-second warmup files (WCG 2008) since the test demos joined
    pg.fill('#demoQ', 'sk navi train')
    check('"sk navi train": one row, SK vs Na`Vi, Train, DreamHack Winter 2011', rows() == ['sk-vs-navi-dhwinter2011-1111261019-de_train.dem'], ', '.join(rows()))
    pg.click('#demoList button')
    pg.wait_for_function('() => document.getElementById("load").hidden', timeout=120000)
    check('a filtered row opens its demo', True)

    # the 2D map ends above the controls along the bottom of the view (0.26.14, Sujan, 3 Nov 2026): where the map sits
    # when it opens or resets, at R1 freeze 0:12 (the moment the demo opens). The radar canvas is see-through outside
    # the map's image, so nothing drawn from the controls' top down means the map and its labels end above them
    under = """() => { const cv = document.getElementById('cv'), r = cv.getBoundingClientRect(), k = cv.width / r.width;
      const top = Math.min(...['legend', 'heatbar'].map((id) => document.getElementById(id).getBoundingClientRect().top)) - r.top;
      const y = Math.max(0, Math.floor(top * k)), g = cv.getContext('2d'), n = (y0, y1) => { let c = 0; const d = g.getImageData(0, y0, cv.width, Math.max(1, y1 - y0)).data; for (let i = 3; i < d.length; i += 4) if (d[i]) c++; return c; };
      return { below: n(y, cv.height), above: n(0, y), top: Math.round(top), clock: document.getElementById('rclock').textContent }; }"""
    pg.keyboard.press('Escape')  # the load summary, which would take the click on Reset view below
    pg.click('#viewSeg button[data-v="2d"]')
    pg.wait_for_function("() => { const c = document.getElementById('cv'); return c.width > 0 && c.getContext('2d').getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3] > 0; }", timeout=30000)
    for w, h, label in [(1366, 768, '1366x768'), (2560, 1440, '2560x1440 (Interface size Auto, 130%)'), (880, 1300, 'the test\'s own 880x1300')]:
        pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(600)
        u = pg.evaluate(under)
        check(f'2D map at {label}: it ends above the Heatmap, Both sides and Whole match controls and the buttons beside them', u['below'] == 0 and u['above'] > 0,
              f"{u['below']} pixels drawn under the controls' top ({u['top']} px down), {u['above']} above it; {u['clock'].split('·', 1)[-1].strip()}")
    pg.set_viewport_size({'width': 1366, 'height': 768}); pg.wait_for_timeout(400)
    box = pg.locator('#cv').bounding_box(); pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    for _ in range(4): pg.mouse.wheel(0, -300); pg.wait_for_timeout(80)
    pg.wait_for_timeout(300); zoomed = pg.evaluate(under)
    pg.click('#tgFit'); pg.wait_for_timeout(500); reset = pg.evaluate(under)
    check('2D map zoomed in goes under the controls, Reset view brings it back above them (1366x768)', zoomed['below'] > 0 and reset['below'] == 0 and reset['above'] > 0,
          f"zoomed: {zoomed['below']} pixels under; after Reset view: {reset['below']}")
    # the bottom of the 2D view at 1512x982 with Heatmap on (UI review, items 4 and 8, 17 Nov 2026): the strip at the bottom
    # left (with View settings since item 4) and the Heatmap control (its side and range show only while it's on since item
    # 8) side by side, apart, and the map still ending above them (0.26.14)
    pg.set_viewport_size({'width': 1512, 'height': 982}); pg.wait_for_timeout(500)
    off = pg.evaluate("() => [document.getElementById('hmSide').hidden, document.getElementById('hmScope').hidden]")
    pg.select_option('#hmMode', 'deaths'); pg.wait_for_timeout(600)
    hm = pg.evaluate("""() => { const L = document.getElementById('legend').getBoundingClientRect(), H = document.getElementById('heatbar').getBoundingClientRect();
      return { gap: Math.round(H.left - L.right), rows: [Math.round(L.height), Math.round(H.height)], shown: [!document.getElementById('hmSide').hidden, !document.getElementById('hmScope').hidden] }; }""")
    u = pg.evaluate(under)
    check('2D at 1512x982 with Heatmap on: side and range shown only while it is on, the strip and the Heatmap control apart on one row each, the map above them',
          off == [True, True] and hm['shown'] == [True, True] and hm['gap'] >= 8 and max(hm['rows']) < 40 and u['below'] == 0 and u['above'] > 0, f"{hm}; hidden while off: {off}; {u['below']} pixels under the controls")
    pg.select_option('#hmMode', 'off'); pg.wait_for_timeout(300)
    # one speed button (UI review, item 8): it shows the speed and opens the six; [ and ] still step it
    sp = pg.evaluate("""async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)), b = document.getElementById('bSpeed'), pop = document.getElementById('speeds');
      const was = b.textContent; b.click(); await w(100); const open = !pop.hidden, n = pop.querySelectorAll('button').length; pop.querySelectorAll('button')[4].click(); await w(100);
      const picked = [b.textContent, pop.hidden]; document.dispatchEvent(new KeyboardEvent('keydown', { key: ']' })); await w(50); const up = b.textContent;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '[' })); document.dispatchEvent(new KeyboardEvent('keydown', { key: '[' })); document.dispatchEvent(new KeyboardEvent('keydown', { key: '[' })); await w(50);
      return { was, open, n, picked, up, back: b.textContent }; }""")
    check('one speed button: Speed 1× opens the six, 4× picked closes them and shows Speed 4×, ] makes it Speed 8×, [ three times Speed 1×',
          sp == {'was': 'Speed 1×', 'open': True, 'n': 6, 'picked': ['Speed 4×', True], 'up': 'Speed 8×', 'back': 'Speed 1×'}, str(sp))
    pg.set_viewport_size({'width': 880, 'height': 1300})

    # Player's eyes keeps the game's 4:3 view top to bottom (0.26.15, Sujan, 3 Nov 2026): the game's 90 degrees, or a
    # zoom level, is the width of a 4:3 picture, so on any view wider than 4:3 three.js's fov (top to bottom) is 73.74
    # unzoomed and 30.54 at the AWP's first zoom (40); a view narrower than 4:3 keeps the fov across its width. Up to
    # 0.26.14 every view kept 90 across, so at 2560x1440 it read 61.08 and guns and players looked 27% too big.
    # markeloff with the AWP at R23 1:22, 0.35 s before his kill on GeT_RiGhT, then at that kill (the pull request's moment)
    pg.click('#viewSeg button[data-v="3d"]')
    pg.wait_for_function('__v("!!(MAP && R3 && view3.map === MAP.name)")', timeout=120000)
    pg.evaluate('(c) => __v(c)', """(() => { const me = D.kills.find((k) => M.pl[k.kp] && /markeloff/.test(M.pl[k.kp].name)).killer;
      const k = D.kills.find((x) => x.killer === me && x.weapon === 'awp' && Math.abs(x.t - D.start - 2663.65) < 0.05);
      window.__fov = { me, eyes: D.start + 2663.3, scope: k.t - 0.05 }; selected = me; setCam('eyes', true); playing = false; })()""")
    at = lambda key: pg.evaluate('(c) => __v(c)', f"(async () => {{ T = __fov.{key}; await new Promise((r) => setTimeout(r, 400)); return {{ fov: R3.camera.fov, aspect: R3.camera.aspect, zoom: zoomLevel(__fov.me, T), clock: (clockAt(T) || {{}}).text }}; }})()")
    import math
    want = lambda game, aspect: 2 * math.degrees(math.atan(math.tan(math.radians(game / 2)) * max(0.75, 1 / aspect)))
    for w, h, label in [(1512, 982, 'a MacBook window, 1512x982'), (2560, 1440, '2560x1440'), (880, 1300, 'the test\'s own 880x1300, narrower than 4:3')]:
        pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(600)
        e, z = at('eyes'), at('scope')
        shape = (e['aspect'] > 4 / 3) == (w > 880)
        check(f"Player's eyes at {label}: 90 degrees across a 4:3 picture, and the AWP's first zoom by the same rule",
              shape and e['zoom'] == 0 and z['zoom'] == 1 and abs(e['fov'] - want(90, e['aspect'])) < 0.01 and abs(z['fov'] - want(40, z['aspect'])) < 0.01,
              f"view {e['aspect']:.3f} wide; fov top to bottom {e['fov']:.2f} unzoomed (want {want(90, e['aspect']):.2f}), {z['fov']:.2f} zoomed (want {want(40, z['aspect']):.2f}); R23 {e['clock']}")

    # Kill details, Damage numbers, the red skull and Vanilla (0.26.16; Sujan, 3 Nov 2026, docs/kill-details-damage-vanilla-mock.jpg):
    # R24 0:35, ceh9 kills Delpan with an M4A1 headshot through a wall (strict); before it one hit in the open (-30) and three
    # through the wall (-17), the first two in one frame, -30 first by the demo's health readings; the headshot takes the 12
    # HP he had left, and an HE grenade had taken 7 at 0:45. At a MacBook window, Player's eyes on ceh9, paused 0.03 s after.
    pg.set_viewport_size({'width': 1512, 'height': 982}); pg.wait_for_timeout(400)
    JS = lambda c: pg.evaluate('(c) => __v(c)', c)
    try:
        kd = JS(r"""(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms));
          const k = window.__kd = D.kills.find((x) => Math.abs(x.t - D.start - 2790.34) < 0.05);
          selected = k.killer; setCam('eyes', true); playing = false; T = k.t + 0.03; pickedKill = k; tab = 'kills'; renderPane(); await w(300);
          // since the UI review (item 11): "Earlier:" folded into "N HP lost before this fight", its list read with the line shut;
          // "before ceh9 32-33y's first hit" since 0.28.5 (Sujan, 1 Dec 2026)
          const read = () => { const b = document.querySelector('.kdet'); if (!b) return null; const p = b.querySelector('.kpre');
            return [b.querySelector('.ksum').innerText.trim(), p ? `${p.querySelector('summary').innerText.trim()} [${p.open ? 'open' : 'shut'}] ${p.querySelector('.kpl').textContent.trim()}` : ''].concat([...b.querySelectorAll('.kb')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()))
              .concat([[...b.querySelectorAll('.est')].map((e) => e.title).join(), b.querySelector('.knote').innerText.trim()]); };
          const kills = read(); tab = 'wb'; renderPane(); await w(300); const wb = read(); tab = 'kills'; renderPane(); await w(200);
          document.querySelectorAll('.kdet .kb')[1].click(); await w(300);
          const jump = { t: +(T - D.start).toFixed(2), paused: !playing, eyes: cam3.mode === 'eyes' && selected === k.killer };
          return { kills, wb, jump }; })()""")
        want = ['5 hits · 4 through a wall · 93 HP in 0.30 s', '7 HP lost before ceh9 32-33y\'s first hit [shut] Earlier: −7 from a grenade at 0:45.', '1 −30 chest or arm* · in the open 0.30 s before',
                '2 −17 body · through a wall 0.30 s before', '3 −17 body · through a wall 0.21 s before', '4 −17 body · through a wall 0.11 s before', '5 −12HS head · through a wall kill',
                'Estimated from the damage: the demo says only head or body', '−12 HS: the health the victim had left.']
        check('kill details: the picked kill in the Kills list opens to one line per bullet, the "Earlier:" line and the order of the demo', kd['kills'] == want, ' | '.join(kd['kills'] or ['no box']))
        check('kill details: the same in the Wallbangs list', kd['wb'] == want, ' | '.join(kd['wb'] or ['no box']))
        # in 3D the jump lands the 3D view's 0.1 s later than the bullet plus 0.03 s, so the paused picture is the bullet's own
        # moment (0.27.4; Sujan, 20 Nov 2026): 2790.07 up to 0.27.3
        check("kill details: a bullet's line jumps playback to it, paused, through the killer's eyes, the 3D picture on the bullet itself", kd['jump'] == {'t': 2790.17, 'paused': True, 'eyes': True}, str(kd['jump']))
        # a crossfire (Sujan, 3 Nov 2026, before merging #47): R23 1:18, edzie kills face with the FAMAS; face had lost 33 HP to
        # three grenades, and after edzie's −19 starix hit him for −21 and a −21 came the hit finder can't pin on anyone, before
        # edzie's last bullet took the 6 he had left. "Earlier:" counts every drop of his in the round that isn't one of edzie's
        # listed bullets; as first built it counted only those before edzie's first and read "−42, source unknown".
        cf = JS(r"""(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms));
          const k = D.kills.find((x) => Math.abs(x.t - D.start - 2667.38) < 0.05); T = k.t + 0.03; pickedKill = k; renderPane(); await w(300);
          const p = document.querySelector('.kdet .kpre'), out = p ? p.querySelector('summary').textContent.trim() + ' | ' + p.querySelector('.kpl').textContent.trim() : null;
          pickedKill = __kd; T = __kd.t + 0.03; renderPane(); await w(200); return out; })()""")
        # since 0.28.5 the line says apart what others took after the killer's first bullet (Sujan, 1 Dec 2026)
        check('kill details: "Earlier:" names a crossfire hit between the killer\'s bullets (starix on face, R23 1:18), "source unknown" only with its time; the line splits before and after edzie\'s first hit',
              cf == '33 HP lost before edzie\'s first hit, 42 HP to others after it | Earlier: −12 from a grenade at 1:25, −8 from a grenade at 1:23, −13 from a grenade at 1:23, −21 from starix at 1:19, −21 at 1:19, source unknown.', repr(cf))
        # the floating numbers, read from the label canvas: white for a hit in the open, orange through a wall, the red skull.
        # late: 0.03 s after the kill as the 3D view draws it (the kill + 0.03 s + LAG3), where the killing bullet's skull is,
        # since the numbers come when the 3D view draws the kill (0.28.12; Sujan, 22 Dec 2026). Otherwise the kill + 0.03 s,
        # as up to 0.28.11, where the 3D view still draws Delpan alive, with the earlier hits' numbers on him
        px = r"""(async (mode, van, late) => { const w = (ms) => new Promise((r) => setTimeout(r, ms));
          if (mode) $('dn3').value = mode; if (van != null) setVanilla(van); // Vanilla after: it turns the numbers off
          T = __kd.t + 0.03 + (late ? LAG3 : 0); await w(500); const c = $('lbl'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let red = 0, white = 0, orange = 0, pink = 0;
          for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; if (d[i + 3] < 120) continue; // numbers fade after 0.15 s
            if (r > 245 && g < 80 && b < 70) red++; else if (r > 170 && g > 165 && b > 155 && r - b < 30) white++; else if (r > 245 && g > 165 && g < 190 && b < 90) orange++; else if (r > 245 && g < 100 && b > 200) pink++; }
          return { red, white, orange, pink, names: opts.names, pill: $('rclock').innerText }; })"""
        JS("$('glow3').checked = false")  # its pink glow would read as the ✕ of 0.26.15
        n = {m: JS(f"({px})('{m}', null)") for m in ['wb', 'both', 'direct', 'off']}
        late = {m: JS(f"({px})('{m}', null, true)") for m in ['wb', 'both', 'direct']}
        check('Damage numbers: Wallbangs as before, orange through a wall, the killing bullet a red skull in place of the pink ✕',
              late['wb']['orange'] > 40 and late['wb']['red'] > 20 and late['wb']['white'] < 5 and late['wb']['pink'] < 5, str(late['wb']))
        check('Damage numbers: Both adds the hit in the open in white', late['both']['white'] > 20 and late['both']['orange'] > 40 and late['both']['red'] > 20, str(late['both']))
        # Direct hits: the hit in the open while the 3D view draws Delpan alive, and no skull where Wallbangs and Both have it
        check('Damage numbers: Direct hits shows only the hit in the open (the kill is a wallbang), Off none', n['direct']['white'] > 20 and n['direct']['orange'] < 5 and late['direct']['red'] < 5
              and n['off']['white'] < 5 and n['off']['orange'] < 5 and n['off']['red'] < 5, f"direct {n['direct']}, direct at the skull {late['direct']}, off {n['off']}")
        v = JS(f"({px})('both', true)")
        check('Vanilla: no damage numbers, no names, with Damage numbers on Both before it', v['white'] < 5 and v['orange'] < 5 and v['red'] < 5 and not v['names'], str(v))
        # the C4 countdown: the clock says "C4" alone after the plant with Vanilla on: on the round pill, or since 0.28.0 in
        # the spectator bars while they're up (following a player in 3D), where the pill shows the round alone
        c4 = JS(r"""(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)); let t = null;
          for (const r of M.liveR) for (let x = r.start; x < r.end; x += 1) if (t == null && (clockAt(x, true) || {}).phase === 'bomb') t = x + 3;
          const clock = () => (typeof HUDB !== 'undefined' && HUDB.on ? HUDB.clock : $('rclock').innerText);
          T = t; updateHud(true); await w(200); const on = clock(); setVanilla(false); updateHud(true); await w(200); return { on, off: clock() }; })()""")
        check('Vanilla: the clock says "C4" without the countdown after the plant (the round pill, or the spectator bars while they are up), and counts down again with Vanilla off',
              (c4['on'] == 'C4' or c4['on'].endswith('· C4')) and re.search(r'C4 \d:\d\d$', c4['off']) is not None, f"{c4['on']!r}, then {c4['off']!r}")
    except Exception as e:
        check('kill details, Damage numbers, the red skull and Vanilla', False, str(e).split('\n')[0])
    JS("pickedKill = null; if ($('dn3')) $('dn3').value = 'wb'; $('glow3').checked = true")
    pg.click('#viewSeg button[data-v="2d"]')

    # The keys (Sujan, 8 Nov 2026): ↑ and ↓ pick the next and previous player, as a click and a right-click on the view do;
    # Z and X move a round, one per press when held; 1 to 0 as before. Real key presses, so a key's default (scrolling the
    # side panel, a slider's value) would happen if it weren't stopped; the Rounds tab, the one long enough to scroll at a
    # MacBook window. Up to 0.26.19 ↑ and ↓ moved a round and Z and X a player.
    try:
        JS("(() => { window.__dp = []; window.addEventListener('keydown', (e) => __dp.push(e.key + ':' + e.defaultPrevented)); })()")
        state = lambda: JS(r"""(() => { const r = roundAt(T); return { sel: selected, ln: r && r.live ? r.ln : null, t: +(T - D.start).toFixed(2), mode: cam3.mode, view: viewMode,
          held: Object.keys(cam3.keys).filter((k) => cam3.keys[k]), scroll: $('pane').scrollTop }; })()""")
        def setup(view, cam):
            return JS(r"""(async (view, cam) => { const w = (ms) => new Promise((r) => setTimeout(r, ms)); playing = false; setPlayIcon(); setView(view); await w(300);
              const r = M.liveR[10]; seek(r.start + 12); const al = alivePlayers(); selected = al[2]; if (view !== '2d') setCam(cam, true); tab = 'rounds'; renderPane(); await w(200);
              const p = $('pane'); p.tabIndex = -1; p.scrollTop = Math.min(120, p.scrollHeight - p.clientHeight); p.focus(); __dp.length = 0;
              return { al, scroll: p.scrollTop }; })""" + f"('{view}', '{cam}')")
        for view, cam, label in [('3d', 'eyes', "3D, Player's eyes"), ('2d', 'free', '2D'), ('split', 'chase', 'split, Behind player')]:
            st = setup(view, cam); al = st['al']; a = state()
            pg.keyboard.press('ArrowUp'); up = state(); pg.keyboard.press('ArrowDown'); down = state()
            check(f'{label}: ↑ picks the next player and ↓ the previous one, the round and the time unchanged',
                  up['sel'] == al[3] and down['sel'] == al[2] and up['ln'] == down['ln'] == a['ln'] and up['t'] == down['t'] == a['t'], f"{a['sel']} -> {up['sel']} -> {down['sel']} (want {al[3]}, {al[2]}); R{a['ln']} -> R{up['ln']} -> R{down['ln']}")
            dp = JS('__dp.slice()')
            check(f'{label}: ↑ and ↓ leave the focused side panel where it was scrolled, their default stopped',
                  up['scroll'] == down['scroll'] == a['scroll'] and a['scroll'] > 0 and dp == ['ArrowUp:true', 'ArrowDown:true'], f"scroll {a['scroll']} -> {up['scroll']} -> {down['scroll']}; {dp}")
            pg.keyboard.press('x'); x = state(); pg.keyboard.press('z'); z = state()
            check(f'{label}: X goes to the next round and Z back, the player kept', x['ln'] == a['ln'] + 1 and z['ln'] == a['ln'] and x['sel'] == z['sel'] == al[2], f"R{a['ln']} -> R{x['ln']} -> R{z['ln']}, player {x['sel']}, {z['sel']}")
        pg.keyboard.down('x'); pg.keyboard.down('x'); pg.keyboard.down('x'); pg.keyboard.up('x'); held = state()
        check('X held down (two repeats): one round, not three', held['ln'] == a['ln'] + 1, f"R{a['ln']} -> R{held['ln']}")
        st = setup('3d', 'free'); al = st['al']
        pg.keyboard.press('ArrowUp'); f = state()
        check("3D Free view: ↑ holds no camera key (the free camera doesn't move) and goes to the next player's eyes, as X did up to 0.26.19",
              f['held'] == [] and f['mode'] == 'eyes' and f['sel'] == al[3], f"keys held {f['held']}, camera {f['mode']}, player {f['sel']} (want {al[3]})")
        # with the volume slider or the Quality list focused: the key works and the control keeps its value
        st = setup('3d', 'eyes'); al = st['al']; a = state()
        v0 = JS("(() => { const el = $('sndVol'); el.focus(); return el.value; })()"); pg.keyboard.press('ArrowUp'); v1 = JS("$('sndVol').value"); up = state()
        q0 = JS("(() => { vsetOpen(true); const el = $('q3'); el.focus(); return el.value; })()"); pg.keyboard.press('x'); q1 = JS("(() => { const v = $('q3').value; $('q3').blur(); vsetOpen(false); return v; })()"); x = state()
        check('↑ with the volume slider focused, X with the Quality list focused: player and round move, the controls keep their values',
              up['sel'] == al[3] and v1 == v0 and x['ln'] == a['ln'] + 1 and q1 == q0, f"player {a['sel']} -> {up['sel']}, volume {v0} -> {v1}; R{a['ln']} -> R{x['ln']}, Quality {q0} -> {q1}")
        k1 = JS("M.slotOf(playerOrder()[0], T)"); pg.keyboard.press('1')
        check('1 still jumps to the first player in scoreboard order', state()['sel'] == k1, f"{state()['sel']} (want {k1})")
        keys = pg.evaluate("[...document.querySelectorAll('#keys dt')].map((dt) => dt.innerText.replace(/\\s+/g, ' ').trim() + ' = ' + dt.nextElementSibling.innerText.trim())")
        check('shortcuts list: Z X for rounds, ↑ and ↓ for players',
              'Z X = Previous or next round' in keys and '↑ or click = Next player (while following one)' in keys and '↓ or right-click = Previous player' in keys and not any(k.startswith('↑ ↓') for k in keys),
              ' | '.join(k for k in keys if 'round' in k or 'player' in k.lower()))
        tips = pg.evaluate("['bPrevR', 'bNextR', 'bPrevP', 'bNextP'].map((id) => document.getElementById(id).title)")
        check('tooltips name the new keys', tips == ['Previous round (Z)', 'Next round (X)', 'Previous player (↓ or right-click)', 'Next player (↑ or click)'], ' | '.join(tips))
    except Exception as e:
        check('the keys: ↑ and ↓ for players, Z and X for rounds', False, str(e).split('\n')[0])
    JS("$('pane').removeAttribute('tabindex'); setView('2d'); setCam('free', true)")

    # the message line when the start screen comes back (0.26.12): empty, whether or not an overview loaded
    msg = lambda pg: pg.evaluate("document.getElementById('msg').textContent")
    def back_to_start(pg):
        pg.click('#btnOpen'); pg.wait_for_function('() => !document.getElementById("load").hidden', timeout=5000); pg.wait_for_timeout(500)
    back_to_start(pg)
    check('back to the start screen after a demo whose overview loaded: the message line is empty', msg(pg) == '', msg(pg))
    SK = 'sk-vs-navi-dhwinter2011-1111261019-de_train.dem'
    tmp = tempfile.mkdtemp(prefix='reading_msg_'); atexit.register(shutil.rmtree, tmp, True)
    hl2 = os.path.join(tmp, 'Half-Life'); os.makedirs(os.path.join(hl2, 'cstrike'))
    src = next(q for q in demo_dirs.dems(HL) if os.path.basename(q) == SK); dst = os.path.join(hl2, 'cstrike', SK)
    if not (sys.platform == 'darwin' and subprocess.run(['cp', '-c', src, dst], capture_output=True).returncode == 0):
        try: os.link(src, dst)
        except OSError: shutil.copy2(src, dst)
    stand_in = os.path.join(hl2, 'cstrike', 'deleted-later.dem'); open(stand_in, 'wb').write(b'\0' * 2000)
    # a new browser profile: the overviews the first pick saved in the browser would stand in for the missing one
    ctx2 = b.new_context(viewport={'width': 880, 'height': 1300}); pg2 = ctx2.new_page()
    pg2.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    pg2.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
    pg2.set_input_files('#fFolder', hl2)
    pg2.wait_for_function("() => document.getElementById('hlStatus').textContent.includes('2 demos found.')", timeout=10000)
    pg2.click(f'#demoList button:has-text("{SK}")')
    pg2.wait_for_function('() => document.getElementById("load").hidden', timeout=120000)
    behind = msg(pg2)
    back_to_start(pg2)
    check('back to the start screen after a demo with no overview in the folder: the message line is empty (it said "Reading …" up to 0.26.11)',
          behind.startswith(f'Reading {SK}') and msg(pg2) == '', f'behind the view: {behind!r}; on the start screen: {msg(pg2)!r}')
    pg2.click('#btnOpen'); pg2.wait_for_function('() => document.getElementById("load").hidden', timeout=5000)
    os.remove(stand_in)
    pg2.click('#btnOpen')
    try: pg2.wait_for_function("() => document.getElementById('msg').textContent.includes('taken off the list')", timeout=5000)
    except Exception: pass
    check('a demo deleted while a demo was open: back on the start screen, its note still shows and the count says 1',
          msg(pg2).startswith('deleted-later.dem is no longer in your folder') and pg2.inner_text('#hlStatus') == '1 demo found.', f'{msg(pg2)!r}, {pg2.inner_text("#hlStatus")!r}')
    # the Join card with no other demo in the folder (Sujan, 8 Nov 2026): one line beside "Demos from elsewhere…" ("A file from
    # elsewhere…" up to 0.27.2), no empty
    # list. Up to 0.26.19 the card showed a list holding only "Pick a demo…"
    try:
        pg2.click(f'#demoList button:has-text("{SK}")')
        pg2.wait_for_function('() => document.getElementById("load").hidden', timeout=120000)
        pg2.evaluate("__v(\"closeSummary(); tab = 'rounds'; renderPane(); $('bJoinWith').click()\")")
        pg2.wait_for_function("() => !!document.querySelector('#joinCard .jpick')", timeout=30000)
        jp = pg2.evaluate(r"""(() => { const p = document.querySelector('#joinCard .jpick'); return { text: p.innerText.replace(/\s+/g, ' ').trim(), sel: !!p.querySelector('select'), file: !!p.querySelector('#jFile'), tip: document.getElementById('jAdd').title }; })()""")
        check('Join card, no other demo in the folder: one line beside "Demos from elsewhere…", no list',
              jp['text'] == 'There are no other demos in your Half-Life folder. Demos from elsewhere…' and not jp['sel'] and jp['file'] and jp['tip'] == 'Pick demos from elsewhere above', str(jp))
    except Exception as e:
        check('Join card, no other demo in the folder', False, str(e).split('\n')[0])
    ctx2.close()

    # POV mode (0.26.16; Sujan, 3 Nov 2026): kill details have nothing to list, since the recorder's demo has only his
    # teammates' health, and View settings hides Damage numbers, as it hides Glow on hits and Crosshair. Match 1 CT (public
    # server, de_barcelona, 27 Mar 2025): his M4A1 kill on H@rDRoCk at R1 0:49, and his first death in a round that counts
    # (up to 0.26.28 Nnewys' kill on his teammate nsnd at 0:46: since 0.26.29 a POV demo's Kills tab lists only his own kills
    # and deaths, Sujan, 9 Nov 2026, so a teammate's death by someone else isn't in it)
    POVD = next((n for n in names if n.lower().startswith('match-1_de_barcelona-cts')), None)
    ctx3 = b.new_context(viewport={'width': 1512, 'height': 982}); pg3 = ctx3.new_page()
    pg3.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    try:
        pg3.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg3.evaluate("__v(\"if ($('pov3')) $('pov3').checked = true; 0\")")  # builds up to 0.26.29 had the setting
        pg3.set_input_files('#fFolder', HL)
        pg3.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        pg3.evaluate('(n) => __v(`loadDemoFile(files.demos.find((f) => f.name === ${JSON.stringify(n)}))`)', POVD)
        pg3.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name)")', timeout=120000)
        pv = pg3.evaluate('(c) => __v(c)', r"""(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)); closeSummary(); setView('3d'); await w(500);
          const rec = POV.v.rec, near = (t) => D.kills.find((x) => Math.abs(x.t - D.start - t) < 0.3);
          const box = async (k) => { T = k.t + 0.03; playing = false; pickedKill = k; tab = 'kills'; renderPane(); await w(200); const b = document.querySelector('.kdet'); return b ? b.innerText.trim() : null; };
          const his = near(71.99), mate = D.kills.find((x) => x.victim === rec && x.kp && x.killer !== x.victim && M.liveR.some((r) => r.n === x.round));
          return { his: his && his.killer === rec ? await box(his) : 'not his kill', mate: mate ? await box(mate) : 'no teammate death', mateName: mate && M.pl[mate.vp].name,
            dnHidden: $('dn3').closest('.vrow').hidden, glowHidden: $('glow3').closest('.vrow').hidden, vanShown: !$('van3').closest('.vrow').hidden }; })()""")
        # since 0.26.30 POV mode has no kill details: every kill opened the same "No hit details." box, so a click on a row
        # only jumps to the kill (Sujan, 11 Nov 2026)
        check("POV mode: no kill details on his kill on H@rDRoCk", pv['his'] is None, repr(pv['his']))
        check('POV mode: no kill details on his own death', pv['mate'] is None, f"{pv['mateName']}: {pv['mate']!r}")
        check('POV mode: View settings hides Damage numbers, as it hides Glow on hits; Vanilla stays', pv['dnHidden'] and pv['glowHidden'] and pv['vanShown'], str(pv))
    except Exception as e:
        check('POV mode: kill details and View settings', False, (POVD or 'Match 1 CT not found') + ': ' + str(e).split('\n')[0])
    ctx3.close()

    # A kill with no death spot (0.26.17; Sujan, 7 Nov 2026): EG vs eXecutors, Train, EM4 finals, R21 1:30, demo 36:18. The
    # recording skips there, and three kills in that snapshot (Loord on Storm[A]_, n0thing on neo, gfn on Loord) have no
    # vpos, since the victim was never in a snapshot before he died. In 0.26.16, Damage numbers on Direct hits or Both read
    # the missing spot for the killing bullet's number ("Cannot read properties of null (reading '0') at drawHitNumbers"),
    # and the error stopped the frame loop for good: the viewer froze. Played from 36:17 to 36:20 at 1x, in Player's eyes
    # on gfn and in Free view; no page error, and playback time keeps moving.
    EMD = 'fx.eg.em4finals-1003021929-de_train.dem'
    ctx4 = b.new_context(viewport={'width': 1512, 'height': 982}); pg4 = ctx4.new_page()
    pg4.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    errs = []; pg4.on('pageerror', lambda e: errs.append(str(e).split('\n')[0]))
    try:
        if EMD not in names: raise Exception(f'{EMD} not found in HALF_LIFE_DIR or DEMO_DIRS')
        pg4.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg4.set_input_files('#fFolder', HL)
        pg4.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        pg4.evaluate('(n) => __v(`loadDemoFile(files.demos.find((f) => f.name === ${JSON.stringify(n)}))`)', EMD)
        pg4.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name)")', timeout=120000)
        JS4 = lambda c: pg4.evaluate('(c) => __v(c)', c)
        nv = JS4(r"""(() => { closeSummary(); setView('3d'); playing = false; setSpeed(1);
          const nm = (i) => (M.pl[i] || {}).name || '?';
          return D.kills.filter((k) => !k.vpos && k.kp && Math.abs(k.t - D.start - 2178) < 2).map((k) => ({ killer: k.killer, k: nm(k.kp), v: nm(k.vp), t: +(k.t - D.start).toFixed(2) })); })()""")
        trio = [(x['k'], x['v']) for x in nv]
        found = all(any(re.search(a, k) and re.search(v, w) for k, w in trio) for a, v in [('Loord', 'Storm'), ('n0thing', 'neo'), ('gfn', 'Loord')])
        check('EG vs eXecutors, Train, EM4 finals, R21 1:30: Loord on Storm[A]_, n0thing on neo and gfn on Loord have no death spot (the case this checks)',
              found, '; '.join(f"{k} on {v} at {t}" for (k, v), t in zip(trio, [x['t'] for x in nv])) or 'none without a death spot')
        gfn = next((x['killer'] for x in nv if re.search('gfn', x['k'])), None)
        for mode, label in [('both', 'Both'), ('direct', 'Direct hits')]:
            for cam in ['eyes', 'free']:
                before = len(errs)
                JS4(f"""(() => {{ $('dn3').value = '{mode}'; playing = false; T = D.start + 2177; prevT = null;
                  {'selected = ' + str(gfn) + "; setCam('eyes', true);" if cam == 'eyes' else "setCam('free');"} playing = true; }})()""")
                try: pg4.wait_for_function('__v("T - D.start >= 2180")', timeout=30000); moved = True
                except Exception: moved = False
                st = JS4("({ t: +(T - D.start).toFixed(2), playing, cam: cam3.mode })"); JS4('playing = false')
                where = "Player's eyes on gfn" if cam == 'eyes' else 'Free view'
                check(f'Damage numbers on {label}, {where}: playing 36:17 to 36:20 through the kills with no death spot, no page error and playback keeps moving',
                      moved and len(errs) == before, f"demo {int(st['t'] // 60)}:{st['t'] % 60:05.2f}, {st['cam']}" + (f"; {errs[before]}" if len(errs) > before else '') + ('' if moved else '; playback stopped'))

        # One error can't stop the frame loop (0.26.18; Sujan, 7 Nov 2026, docs/frame-error-toast-mock.png): drawHitNumbers
        # made to throw every frame, 3 s of playback at 1x in Free view from demo 10:00; then updateCentre (the round
        # announcements) throwing another error for 1 s more. Playback keeps moving, the toast shows once with the
        # approved words, and each error is in Copy debug info's list exactly once. Up to 0.26.17 the first error stopped
        # the loop for good.
        TOAST = 'Something went wrong drawing this moment, so part of the view may be missing. Press ? and click Copy debug info to report it.'
        fe = JS4(r"""(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms));
          const hits = drawHitNumbers, centre = updateCentre, tst = toast, shown = [];
          toast = (t, ms) => { shown.push(t); return tst(t, ms); };
          drawHitNumbers = () => { throw new Error('test: drawHitNumbers throws'); };
          try {
            setCam('free'); playing = false; T = D.start + 600; prevT = null; playing = true; const t0 = T; await w(3000); const t1 = T;
            updateCentre = () => { throw new Error('test: updateCentre throws'); }; await w(1000); const t2 = T; playing = false;
            const n = (m) => ERRLOG.filter((e) => e.includes(m)).length, el = $('toast');
            return { moved: +(t1 - t0).toFixed(2), moved2: +(t2 - t1).toFixed(2), shown, toast: el && !el.hidden ? el.textContent : null,
              hits: n('test: drawHitNumbers throws'), centre: n('test: updateCentre throws'), line: ERRLOG.find((e) => e.includes('test: drawHitNumbers throws')) || null };
          } finally { drawHitNumbers = hits; updateCentre = centre; toast = tst; playing = false; } })()""")
        check('an error thrown every frame (drawHitNumbers): playback keeps moving through 3 s of playing', fe['moved'] >= 1 and fe['moved2'] > 0.3,
              f"{fe['moved']} s of demo in the first 3 s, {fe['moved2']} s in the next 1 s")
        check('an error thrown every frame: the toast shows once, with the approved words, also after a second, different error',
              fe['shown'] == [TOAST] and fe['toast'] == TOAST, f"{len(fe['shown'])} toasts: {fe['shown']}")
        check("each different error in Copy debug info's list exactly once, marked as caught in the frame loop",
              fe['hits'] == 1 and fe['centre'] == 1 and 'caught in the frame loop' in (fe['line'] or ''), f"drawHitNumbers {fe['hits']}, updateCentre {fe['centre']}; {fe['line']!r}")

        # No fade left behind (0.26.18; Sujan, 7 Nov 2026): drawHitNumbers made to set a number's fade (globalAlpha 0.2,
        # textAlign left) and throw, every frame for 1 s. Each next frame still starts the label layer at full opacity,
        # centred, so the names and the crosshair aren't drawn faded; as first built, 0.26.18 left them at 0.2.
        fa = JS4(r"""(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)); const hits = drawHitNumbers, seen = [];
          drawHitNumbers = (lx) => { seen.push([lx.globalAlpha, lx.textAlign]); lx.globalAlpha = 0.2; lx.textAlign = 'left'; throw new Error('test: drawHitNumbers leaves a fade'); };
          try { await w(1000); return seen; } finally { drawHitNumbers = hits; } })()""")
        later = fa[1:]
        check('an error partway through the label layer: each next frame starts it at full opacity, centred',
              len(later) >= 10 and all(a == 1 and al == 'center' for a, al in later),
              f"{len(fa)} frames; the first after the error {later[:1]}; {sum(1 for a, al in later if a != 1 or al != 'center')} started faded or not centred")

        # A 3D build that throws partway (0.26.18; Sujan, 7 Nov 2026): buildMesh made to throw, and the map's 3D build
        # started from the frame loop (clear3d, so view3.map no longer names the map). Over 2 s, build3d runs once, not
        # every frame; nothing half-built stays, and the 3D view says the map couldn't be drawn. After resetForNewDemo, as
        # opening a demo does, the map is built once more, and the note goes.
        bf = JS4(r"""(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms));
          const bm = buildMesh, b3 = build3d; let meshes = 0, builds = 0;
          buildMesh = () => { meshes++; throw new Error('test: the 3D build throws partway'); };
          build3d = () => { builds++; return b3(); };
          try {
            clear3d(); await w(2000);
            const st = $('status3'), out = { builds, meshes, note: st.hidden ? null : st.innerText.trim(), left: R3.world.children.length,
              log: ERRLOG.filter((e) => e.includes('test: the 3D build throws partway')).length };
            buildMesh = bm; resetForNewDemo();
            for (let i = 0; i < 100 && view3.map !== MAP.name; i++) await w(100);
            return Object.assign(out, { again: builds, drawn: view3.map === MAP.name && R3.world.children.length > 0, noteGone: $('status3').hidden });
          } finally { buildMesh = bm; build3d = b3; } })()""")
        check('a 3D build that throws partway runs once in 2 s, not every frame, leaves nothing half-built and is listed once',
              bf['builds'] == 1 and bf['meshes'] == 1 and bf['left'] == 0 and bf['log'] == 1,
              f"build3d called {bf['builds']} times, the build reached {bf['meshes']} times, {bf['left']} meshes left, listed {bf['log']} times")
        check("a 3D build that throws partway: the 3D view says the map couldn't be drawn",
              bf['note'] == "de_train couldn't be drawn in 3D. The 2D view still works. Press ? and click Copy debug info to report it.", repr(bf['note']))
        check('a 3D build that failed: after resetForNewDemo (as opening a demo does), built once more and drawn, the note gone',
              bf['again'] == 2 and bf['drawn'] and bf['noteGone'], f"build3d called {bf['again']} times in all; drawn {bf['drawn']}; note gone {bf['noteGone']}")
    except Exception as e:
        check('a kill with no death spot, EG vs eXecutors, Train, EM4 finals', False, str(e).split('\n')[0])
    ctx4.close()

    # A half replayed from 0:0 and a half carried on into the next file (0.26.19; Sujan, 7 Nov 2026, docs/join-replay-carry-mock.png):
    # WeMadeFox vs Ravens, Nuke, EM4 finals, in 2 files. Part 1's 12 rounds to 6:6 were replayed from 0:0 after a player
    # rebooted, WeMadeFox won 4 on CT and part 1 ends retrying HLTV's connection; part 2 carries the half on from 0:0 (the
    # admin's crash rule, "4-0 score stays"; the same spawn count, so the map wasn't loaded again: tests/DEMOS.md). The
    # Join card in the suggested order, with part 2 put first (checks A and B, the recording times), the joined map's score
    # and the Rounds tab; then the order the card suggests for Na`Vi vs SK, Inferno, ESWC 2011, whose three names all start
    # "2011-10-24_16h08". Up to 0.26.18 the joined map read Ravens 16-9, the wrong order passed with a green tick, and the
    # Na`Vi vs SK files came 1609, 1740, 1724. No map needed.
    W1, W2 = 'ravens.wmf.em4finals-1003030951-de_nuke.dem', 'ravens.wmf.em4finals-1003031026-de_nuke.dem'
    NS = ['2011-10-24_16h08_NaVi_SK-1110241609-de_inferno.dem', '2011-10-24_16h08_NaVi_SK-1110241740-de_inferno.dem', '2011-10-24_16h08_NaVi_SK-1110241724-de_inferno.dem']
    ctx5 = b.new_context(viewport={'width': 1512, 'height': 982}); pg5 = ctx5.new_page()
    pg5.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    errs5 = []; pg5.on('pageerror', lambda e: errs5.append(str(e).split('\n')[0]))
    try:
        for n in [W1, W2] + NS:
            if n not in names: raise Exception(f'{n} not found in HALF_LIFE_DIR or DEMO_DIRS')
        pg5.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg5.set_input_files('#fFolder', HL)
        pg5.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        JS5 = lambda c: pg5.evaluate('(c) => __v(c)', c)
        pg5.evaluate('(n) => __v(`loadDemoFile(files.demos.find((f) => f.name === ${JSON.stringify(n)}))`)', W1)
        pg5.wait_for_function('__v("!!(D && M)")', timeout=120000)
        # the checks that pass and the notes fold behind the verdict line (Sujan, 19 Nov 2026; "N checks pass" since the UI
        # review's item 10): opened before reading them all
        card = lambda: JS5(r"""(() => { JOIN.okOpen = true; renderJoinCard(); const el = $('joinCard'); const t = (s) => [...el.querySelectorAll(s)].map((x) => x.innerText.replace(/\s+/g, ' ').trim());
          return { parts: t('.jparts li .jf small'), names: t('.jparts li .jname'), order: t('.jv .jvt')[0] || '', checks: [...el.querySelectorAll('.sum-list li:not(.jv)')].map((li) => ({ s: li.querySelector('.sum-ic').className.replace('sum-ic ', ''), t: li.innerText.replace(/\s+/g, ' ').trim().replace(/^[✓!i✕] /, '') })),
            wrong: t('.jwrong p')[0] || null, go: !$('jGo').disabled }; })()""")
        # part 1 alone ends before anyone won: the load card says so with Join parts…, naming part 2 and staying open when it's in
        # the folder; with no other part found, the one-line card, the note and its Join parts… under Details, opening the Join
        # card's picker (Sujan, 19 Nov 2026; up to then the note showed only when another part was in the folder); with none, the
        # words say it may have been a draw or a recording that stopped early (Sujan, 20 Nov 2026)
        pg5.wait_for_function('__v("SUM.r && SUM.r.state !== \'busy\'")', timeout=60000)
        lc = JS5(r"""(async () => { const txt = () => $('sumCard').innerText.replace(/\s+/g, ' ').trim(), a = { text: txt(), btn: $('sumJoin') ? $('sumJoin').textContent : null, list: (SUM.joinList || []).map((f) => f.name) };
          const keep = files.demos; files.demos = keep.filter((f) => !/^ravens\.wmf/.test(f.name)); SUM.closedFor = null;
          try { await loadSummary(Promise.resolve()); } finally { files.demos = keep; }
          const b = { line: $('sumCard').classList.contains('line'), lineText: txt(), lineBtn: !!$('sumJoin') }; $('sumDetails').click();
          Object.assign(b, { text: txt(), btn: $('sumJoin') ? $('sumJoin').textContent : null, list: SUM.joinList });
          // the picker opens once the demo has been read again: wait for it, 30 s at most (a fixed 1.5 s up to 0.28.12)
          const open = () => JOIN.picking && !$('joinCard').hidden && !!$('joinCard').querySelector('.jpick'), t0 = performance.now();
          $('sumJoin').click(); while (!open() && performance.now() - t0 < 30000) await new Promise((r) => setTimeout(r, 50)); b.picking = open(); closeJoinCard();
          return { a, b }; })()""")
        check('the load card of a part that ends before anyone won: Join parts… naming part 2 in the folder, the card open; with no part found, the one-line card, the neutral note under Details, Join parts… opening the picker',
              'This recording ends at 4:0, before anyone won' in lc['a']['text'] and W2 in lc['a']['text'] and lc['a']['btn'] == 'Join parts…' and lc['a']['list'] == [W1, W2]
              and lc['b']['line'] and not lc['b']['lineBtn'] and 'no winner' not in lc['b']['lineText'] and 'before anyone won' not in lc['b']['text']
              and 'This recording ends at 4:0 with no winner. It may have been a draw, or the recording may have stopped early. If the rest of the map is in another file, Join parts… adds it, from your Half-Life folder or from anywhere.' in lc['b']['text']
              and lc['b']['btn'] == 'Join parts…' and lc['b']['list'] is None and lc['b']['picking'], str(lc))
        # the other two cases with no other part found (Sujan, 20 Nov 2026), on Na`Vi vs SK's third file alone, which starts
        # partway into a round and ends with no winner, then as if it had a winner; then part 1 of WeMadeFox vs Ravens again
        JS5("window.__demos = files.demos; files.demos = files.demos.filter((x) => !/NaVi_SK|^ravens\\.wmf/.test(x.name)); SUM.r = null; loadDemoFile(__demos.find((x) => x.name === %r)); 0" % NS[2])
        pg5.wait_for_function('__v("!!(D && D.fileName === %r && SUM.r && SUM.r.state !== \'busy\')")' % NS[2], timeout=120000)
        lc2 = JS5(r"""(async () => { const rows = () => SUM.r.rows.filter((r) => r.btn && r.btn.id === 'sumJoin').map((r) => r.t + ' ' + r.n.replace(/\*\*/g, '')); const out = { both: rows() };
          M.wonAt = { winTeam: 0 }; SUM.closedFor = null; await loadSummary(Promise.resolve()); out.late = rows(); files.demos = __demos; closeSummary(); return out; })()""")
        check('the split-map note with no other part found: starting partway through the map; starting late and ending with no winner, both, with no score',
              lc2 == {'late': ['This recording starts partway through the map. The recording starts partway into a round. If the start of the map is in another file, Join parts… adds it, from your Half-Life folder or from anywhere.'],
                      'both': ['This recording starts partway through the map and ends with no winner. The recording starts partway into a round. It may have been a draw, or the recording may have stopped early. If the start or the rest of the map is in another file, Join parts… adds it, from your Half-Life folder or from anywhere.']}, str(lc2))
        JS5("SUM.r = null; loadDemoFile(files.demos.find((x) => x.name === %r)); 0" % W1)
        pg5.wait_for_function('__v("!!(D && D.fileName === %r && M && SUM.r && SUM.r.state !== \'busy\')")' % W1, timeout=120000)
        # part 1 alone ends before anyone won: the Rounds tab asks, with Join parts… (UI review, item 10)
        jq = JS5("(() => { closeSummary(); tab = 'rounds'; renderPane(); const b = $('bJoinWith'), q = $('pane').querySelector('.joinrow span'); return { text: b.textContent, question: q ? q.textContent : null }; })()")
        check('the Rounds tab of a part that ends before anyone won: the question, with Join parts…', jq == {'text': 'Join parts…', 'question': 'Is this map split over two or more demo files?'}, str(jq))
        JS5(f"closeSummary(); openJoinCard([{W1!r}, {W2!r}].map((n) => files.demos.find((f) => f.name === n)))")
        pg5.wait_for_function('__v("!JOIN.reading && JOIN.F.size === 2 && !!$(\'jGo\')")', timeout=120000)
        # the link at the verdict's right, "Show N checks" / "Hide checks", styled like the load card's Details (Sujan, 20 Nov 2026)
        f0 = JS5(r"""(() => { const el = $('joinCard'), read = () => { const v = el.querySelector('.jv .jvt'), l = $('jVerdict'), vr = v.getBoundingClientRect(), lr = l.getBoundingClientRect(), li = v.closest('li').getBoundingClientRect();
              return { verdict: v.textContent, open: l.getAttribute('aria-expanded'), link: l.textContent, lnk: l.classList.contains('lnk'), right: lr.left >= vr.right && li.right - lr.right <= 1,
                rows: [...el.querySelectorAll('.sum-list li:not(.jv)')].map((li) => li.querySelector('.sum-ic').className.replace('sum-ic ', '')), count: /\d+ checks? pass/.test(el.innerText) }; };
          const closed = read(); $('jVerdict').click(); const open = read(); $('jVerdict').click(); return { closed, open, go: $('jGo').textContent }; })()""")
        V = 'In the order they were recorded: 09:51, 10:26. The rounds agree.'
        check('Join card: one verdict line, no "N checks pass" count; the 2 checks that pass and the note on the half behind it, opening with "Show 3 checks" at its right, closing with "Hide checks"; the button reads Join parts',
              f0 == {'closed': {'verdict': V, 'open': 'false', 'link': 'Show 3 checks', 'lnk': True, 'right': True, 'rows': [], 'count': False},
                     'open': {'verdict': V, 'open': 'true', 'link': 'Hide checks', 'lnk': True, 'right': True, 'rows': ['ok', 'ok', 'info'], 'count': False}, 'go': 'Join parts'}, str(f0))
        c = card()
        check('Join card, WeMadeFox vs Ravens in the suggested order: part 1 first, Join parts on, no "doesn\'t add up"',
              c['names'] == [W1, W2] and c['go'] and c['wrong'] is None, f"{c['names']}, Join parts {'on' if c['go'] else 'off'}, {c['wrong']!r}")
        check("Join card: part 1's line, its 4 rounds and the 13 replayed before them (the approved words)",
              c['parts'][:1] == ['4 rounds count, ending at WeMadeFox 4 : 0 Ravens, no winner. 13 earlier rounds were replayed: restarted from 0:0 on the same sides.'], repr(c['parts'][:1]))
        check("Join card: part 2's line says where the map stands, not its own 0:0",
              c['parts'][1:] == ['Carries on at WeMadeFox 4 : 0 Ravens, 26 rounds, no winner.'], repr(c['parts'][1:]))
        check("Join card: Part 2 carries on part 1's half, with the half's numbers",
              {'s': 'info', 't': "Part 2 carries on part 1's half Same sides: part 1's 4 rounds count, and part 2's 11 complete the half of 15. 3 rounds at its start were replayed."} in c['checks'],
              '; '.join(f"[{x['s']}] {x['t']}" for x in c['checks']))
        check('Join card: the same 10 players by Steam ID (SIA, bail and BERRY were one person up to 0.26.18), the order from the recording times',
              {'s': 'ok', 't': 'Same 10 players, by Steam ID'} in c['checks'] and c['order'] == 'In the order they were recorded: 09:51, 10:26. The rounds agree.', c['order'])
        JS5("JOIN.picking = true; renderJoinCard()")
        jp = JS5("(() => { const p = document.querySelector('#joinCard .jpick'); return { sel: p.querySelectorAll('#jSel option').length, none: !!p.querySelector('.jnone') }; })()")
        check('Join card with other demos in the folder: the list of them, no "no other demos" line', jp['sel'] > 2 and not jp['none'], str(jp))
        JS5("JOIN.picking = false; renderJoinCard()")
        JS5('joinMove(1, -1)')
        c = card()
        check("Join card, part 2 put first: check A says the order doesn't add up, and Join parts is off",
              c['names'] == [W2, W1] and c['wrong'] == "Part 1's teams change sides after 11 rounds, so its first half began in an earlier recording." and not c['go'], f"{c['wrong']!r}, Join parts {'on' if c['go'] else 'off'}")
        # an order that differs from the recording times: a warning (Sujan, 19 Nov 2026; grey words in the order line up to then);
        # with the "doesn't add up" box, Use the recorded order is that box's gold button beside Keep my order and the warning keeps
        # only its text (Sujan, 20 Nov 2026), and no second button for the same order
        sg = JS5("(() => ({ sugg: !!$('jSugg'), btns: [...document.querySelectorAll('#joinCard .jwrong .jbtns .btn')].map((b) => b.id + (b.classList.contains('primary') ? ' gold' : '')) }))()")
        check('Join card, part 2 put first: "In your order.", the warning that it isn\'t the recorded order, its Use the recorded order the gold button in the "doesn\'t add up" box beside Keep my order, and no green tick for the teams swapping sides',
              c['order'] == 'In your order.' and sg == {'sugg': False, 'btns': ['jKeep', 'jRec gold']}
              and {'s': 'warn', 't': 'Not in the order they were recorded The recording times in the file names put them the other way round: 09:51, 10:26.'} in c['checks']
              and {'s': 'warn', 't': 'Teams swapped sides between the parts'} in c['checks'], f"{c['order']!r}; Use the suggested order {sg}; " + '; '.join(f"[{x['s']}] {x['t']}" for x in c['checks']))
        B = JS5("orderProblem([JOIN.F.get(JOIN.list[0].name), Object.assign({}, JOIN.F.get(JOIN.list[1].name))].map((f, i) => i ? f : Object.assign({}, f, { swapAt: null })))")
        check('check B on the same order (check A left out): other sides after 26 rounds, partway through a half',
              B == 'The map is 26 rounds in when part 1 ends, partway through a half, but the teams are on other sides in part 2.', repr(B))
        JS5('useSuggested()')
        JS5("window.__oldSum = SUM.r; $('jGo').click()")
        pg5.wait_for_function('__v("!!(D && D.parts && D.parts.length === 2 && M && M.liveR.length > 20)")', timeout=120000)
        # the joined map's note under Details: each part on its own line (Sujan, 20 Nov 2026). Its own load card comes a few
        # seconds after the map is joined, and the previous demo's stays until then (tests/logs/0.28.13.md), so wait for a new one
        pg5.wait_for_function('__v("!!(SUM.r && SUM.r !== window.__oldSum && SUM.r.state !== \'busy\')")', timeout=60000)
        jn = JS5(r"""(() => { SUM.closedFor = null; renderSummary(Object.assign({}, SUM.r, { details: true })); const li = [...$('sumCard').querySelectorAll('.sum-list li')].find((x) => /One map, joined from 2 files/.test(x.innerText));
          return li ? li.querySelector('small').innerText.split('\n') : null; })()""")
        check('the joined map on the load card: each part on its own line, then Split them in the Rounds tab',
              jn == [f'Part 1: {W1}', f'Part 2: {W2}', 'Split them in the Rounds tab.'], str(jn))
        j = JS5(r"""(() => { closeSummary(); const L = M.liveR, last = L[L.length - 1], st = statsFor('all');
          showAll = true; tab = 'rounds'; renderPane();
          const subs = [...$('pane').querySelectorAll('.row .sub')].map((x) => x.textContent.replace(/\s+/g, ' ').trim());
          const out = { score: `${M.tnames[0]} ${last.scoreAfter.join(':')} ${M.tnames[1]}`, live: L.length, ht: L[14].scoreAfter.join(':'),
            replayed: subs.filter((s) => s.startsWith('replayed from 0:0 · ')).length, first: subs.find((s) => s.startsWith('replayed')) || null,
            people: Object.keys(st).map((e) => M.pl[e].name).sort() };
          setCount30(true); const l2 = M.liveR[M.liveR.length - 1]; out.c30 = `${l2.scoreAfter.join(':')} in ${M.liveR.length}`; setCount30(false); showAll = false; renderPane();
          return out; })()""")
        check('joined: WeMadeFox 9:6 at half time, 16:13 after 29 rounds, 17:13 in 30 with Count them (Ravens 16-9 up to 0.26.18)',
              j['score'] == 'WeMadeFox 16:13 Ravens' and j['live'] == 29 and j['ht'] == '9:6' and j['c30'] == '17:13 in 30', f"{j['score']} in {j['live']}, {j['ht']} at half time, Count them {j['c30']}")
        check('joined: 10 players in the stats, BERRY and bail among them', len(j['people']) == 10 and any('BERRY' in p for p in j['people']) and any('bail' in p for p in j['people']), ', '.join(j['people']))
        check('Rounds tab with Show warmup, restarts and idle rounds: the 16 replayed rounds read "replayed from 0:0" before their result',
              j['replayed'] == 16 and j['first'] == 'replayed from 0:0 · elimination · 6 kills', f"{j['replayed']} rows; the first {j['first']!r}")
        # a remembered join keeps each part's size (Sujan, 20 Nov 2026): opening part 1 opens the joined map; with part 2's size
        # changed (another file under the same name), part 1 opens on its own, the join is forgotten, and the load card says why
        rj = JS5(f"(() => {{ const v = ls.get('join:' + {W1!r}), f = (n) => files.demos.find((x) => x.name === n); return {{ set: v.set, sizes: v.sizes, real: [f({W1!r}).size, f({W2!r}).size] }}; }})()")
        JS5(f"closeSummary(); D.__old = true; loadDemoFile(files.demos.find((x) => x.name === {W1!r})); 0")
        pg5.wait_for_function('__v("!!(D && !D.__old && D.parts && D.parts.length === 2 && M)")', timeout=120000)
        JS5(f"(() => {{ closeSummary(); for (const n of [{W1!r}, {W2!r}]) {{ const v = ls.get('join:' + n); v.sizes[1] += 1; ls.set('join:' + n, v); }} SUM.r = null; loadDemoFile(files.demos.find((x) => x.name === {W1!r})); }})()")
        pg5.wait_for_function('__v("!!(D && !D.parts && D.fileName === %s && SUM.r && SUM.r.state !== \'busy\')")' % repr(W1), timeout=120000)
        rd = JS5(f"(() => ({{ forgot: !joinedSetOf({W1!r}) && !joinedSetOf({W2!r}), open: !$('sumCard').classList.contains('line') && !$('sumCard').hidden, rows: SUM.r.rows.filter((r) => r.t.startsWith('This file was joined')).map((r) => r.t) }}))()")
        check('a remembered join: each part\'s size kept; part 1 opens the joined map, and with part 2\'s size changed opens on its own, the join forgotten, the load card open saying why',
              rj['set'] == [W1, W2] and rj['sizes'] == rj['real'] and rd == {'forgot': True, 'open': True, 'rows': [f'This file was joined with {W2} before. {W2} has changed, so it opened on its own.']}, f'{rj}; {rd}')
        JS5('closeSummary()')
        # Na`Vi vs SK, Inferno, ESWC 2011: the order the Join card suggests, from the times later in the names
        JS5("closeJoinCard(); openJoinCard(%s.map((n) => files.demos.find((f) => f.name === n)))" % repr(NS))
        pg5.wait_for_function('__v("!JOIN.reading && JOIN.F.size >= 3 && !!$(\'jGo\')")', timeout=180000)
        c = card()
        check('Join card, Na`Vi vs SK, Inferno, ESWC 2011: suggests 1609, 1724, 1740 from the times later in the names (1609, 1740, 1724 up to 0.26.18)',
              [re.search(r'-(\d{10})-', n).group(1)[-4:] for n in c['names']] == ['1609', '1724', '1740']
              and c['order'] == 'In the order they were recorded: 16:09, 17:24, 17:40. The rounds agree.', f"{c['names']}; {c['order']!r}")
        # the order that misled Sujan with "3 checks pass" (19 Nov 2026): 16:09, 17:40, 17:24 is a warning, and Use the recorded
        # order puts them back
        JS5('joinMove(1, 1)')
        c = card()
        w = [x['t'] for x in c['checks'] if x['s'] == 'warn' and x['t'].startswith('Not in the order they were recorded')]
        gold = JS5("(() => ({ gold: $('jRec').classList.contains('primary'), inBox: !!$('jRec').closest('.jwrong'), box: !!document.querySelector('#joinCard .jwrong') }))()")
        check('Join card, Na`Vi vs SK in the order 16:09, 17:40, 17:24, an order the rounds allow: no "doesn\'t add up" box, the warning\'s Use the recorded order the gold button',
              gold == {'gold': True, 'inBox': False, 'box': False}, str(gold))
        JS5("$('jRec').click()")
        c2 = card()
        check('Join card, Na`Vi vs SK in the order 16:09, 17:40, 17:24: the warning with Use the recorded order, which puts them back to 16:09, 17:24, 17:40',
              [re.search(r'-(\d{10})-', n).group(1)[-4:] for n in c['names']] == ['1609', '1740', '1724'] and w == ['Not in the order they were recorded The recording times in the file names put them in another order: 16:09, 17:24, 17:40. Use the recorded order']
              and [re.search(r'-(\d{10})-', n).group(1)[-4:] for n in c2['names']] == ['1609', '1724', '1740'] and c2['order'] == 'In the order they were recorded: 16:09, 17:24, 17:40. The rounds agree.'
              and not any(x['s'] == 'warn' for x in c2['checks']), f"{c['names']}; {w}; then {c2['names']}; {c2['order']!r}")
        # the same recording twice under two names (Sujan, 20 Nov 2026): part 1 of WeMadeFox vs Ravens and a copy of it made in
        # the page under another name: a warning, Join parts off, and Remove part 2 takes it out
        JS5(f"(async () => {{ const f = files.demos.find((x) => x.name === {W1!r}); const c = new File([await f.arrayBuffer()], 'wmf-part1-copy.dem', {{ lastModified: f.lastModified }}); closeJoinCard(); openJoinCard([f, c]); }})()")
        pg5.wait_for_function('__v("!JOIN.reading && !JOIN.checking && JOIN.list.length === 2 && JOIN.F.has(\'wmf-part1-copy.dem\') && !!$(\'jGo\')")', timeout=120000)
        dp = JS5(r"""(() => ({ warns: [...$('joinCard').querySelectorAll('.sum-list li:not(.jv)')].filter((li) => li.querySelector('.sum-ic.warn')).map((li) => li.innerText.replace(/\s+/g, ' ').trim().replace(/^! /, '')), go: !$('jGo').disabled }))()""")
        JS5("$('jDrop').click()")
        pg5.wait_for_function('__v("!JOIN.reading && !JOIN.checking && JOIN.list.length === 1")', timeout=60000)
        dp['after'] = JS5("JOIN.list.map((f) => f.name)")
        check('Join card, the same file twice under two names: "Part 2 is the same recording as part 1, under another name" with Remove part 2, Join parts off; Remove part 2 takes the copy out',
              dp == {'warns': ['Part 2 is the same recording as part 1, under another name Remove part 2'], 'go': False, 'after': [W1]}, str(dp))
        JS5('closeJoinCard()')
        check('no page error on the joined map and the Join cards', not errs5, '; '.join(errs5[:3]))
    except Exception as e:
        check('a half replayed and a half carried on, WeMadeFox vs Ravens, Nuke, EM4 finals', False, str(e).split('\n')[0])
    ctx5.close()

    # The Join batch (0.27.3; Sujan, 19 and 20 Nov 2026), no map needed, in a context of its own so no join is remembered: up to
    # 5 demos picked at once in Open .dem from elsewhere and in the Join card's Demos from elsewhere… (A file from elsewhere… up to 0.27.2). WeMadeFox vs Ravens' two
    # parts picked part 2 first open the Join card in recording-time order, with no 0:0 warning (part 2 carries on part 1's
    # half); 6 picked open nothing, with one line, on the start screen and in the card; a stray demo picked with them (Virtus.pro
    # vs aTTaX, Inferno, Extreme Masters II, recorded before both) is the one refused. A part that starts from 0:0 after earlier
    # parts played rounds that count: a cut-short copy of Na`Vi vs SK, Inferno, ESWC 2011's first part, made in a temporary
    # folder of its own (outside test-demos, DEMO_DIRS and cstrike), with the parts' own counts in the warning; in the order
    # 16:09, copy, 17:24, 17:40 the joined map counts 47 rounds at 22:25 (41 at 19:22 without the copy: tests/logs/0.27.0.md).
    # No warning on a part that starts a new half or overtime from 0:0 (the narrower rule, Sujan, 20 Nov 2026): FX vs mTw, Nuke,
    # Xperia Play 2011, fnatic vs mousesports, Forge, IEM6 Guangzhou, and mTw vs Na`Vi, Tuscan, ESWC 2010 in their right order
    # (as first built on the branch, all three warned). Up to 0.27.2 the pick took one file and the card had no such warning.
    STRAY = 'virtus.attax.EMII-0803071948-de_inferno.dem'
    RIGHT = [('FX vs mTw, Nuke, Xperia Play 2011 (a second half from 0:0 after 15 rounds)', ['fx-vs-mtw-xperia2011-1104240212-de_nuke.dem', 'fx-vs-mtw-xperia2011-1104240242-de_nuke.dem']),
             ('fnatic vs mousesports, Forge, IEM6 Guangzhou (a second half from 0:0 after 15 rounds)', ['auto_ifng-1110042145-de_forge.dem', 'auto_ifng-1110042211-de_forge.dem']),
             ('mTw vs Na`Vi, Tuscan, ESWC 2010 (overtimes from 0:0 after 30 and 42 rounds)', [f'mtw-vs-navi-eswc2010semi-real-{t}-de_tuscan.dem' for t in ('1007031530', '1007031625', '1007031645', '1007031655')])]
    N1609, N1724, N1740 = NS[0], NS[2], NS[1]
    cutdir = tempfile.mkdtemp(prefix='join_cut_'); atexit.register(shutil.rmtree, cutdir, True)
    CUT = 'navi-sk-inferno-part1-cut.dem'
    ctx13 = b.new_context(viewport={'width': 1512, 'height': 982}); pg13 = ctx13.new_page()
    pg13.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    errs13 = []; pg13.on('pageerror', lambda e: errs13.append(str(e).split('\n')[0]))
    try:
        for n in [W1, W2, STRAY] + NS + [x for _, S in RIGHT for x in S]:
            if n not in names: raise Exception(f'{n} not found in HALF_LIFE_DIR or DEMO_DIRS')
        at = {os.path.basename(q): q for q in demo_dirs.dems(HL)}
        # the first part without its last 4 KB (its index and its last few frames, about 0.3 s; without its last 1% it loses its
        # 30th round): all 30 rounds, but not the same size, so the byte-for-byte check doesn't catch it
        src = open(at[N1609], 'rb').read(); open(os.path.join(cutdir, CUT), 'wb').write(src[:len(src) - 4096]); at[CUT] = os.path.join(cutdir, CUT); del src
        pg13.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg13.set_input_files('#fFolder', HL)
        pg13.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        JS13 = lambda c: pg13.evaluate('(c) => __v(c)', c)
        def card13():
            return JS13(r"""(() => { const el = $('joinCard'); if (el.hidden) return null; const t = (s) => [...el.querySelectorAll(s)].map((x) => x.innerText.replace(/\s+/g, ' ').trim());
              return { title: t('h2')[0] || '', names: t('.jparts li .jname'), parts: t('.jparts li .jf small'), order: t('.jv .jvt')[0] || '', vs: (el.querySelector('.jv .sum-ic') || {}).className || '',
                warns: [...el.querySelectorAll('.sum-list li:not(.jv)')].filter((li) => li.querySelector('.sum-ic.warn')).map((li) => li.innerText.replace(/\s+/g, ' ').trim().replace(/^! /, '')),
                wrong: t('.jwrong p')[0] || null, go: !!$('jGo') && !$('jGo').disabled, jmsg: t('.jmsg')[0] || null, err: t('.sum-top.fail p')[0] || null }; })()""")
        settled = lambda k: pg13.wait_for_function('(k) => __v(`!JOIN.reading && !JOIN.checking && JOIN.list.length === ${k} && JOIN.list.every((f) => JOIN.F.has(f.name)) && !!$("jGo")`)', arg=k, timeout=300000)
        # two parts picked at once, part 2 first
        pg13.set_input_files('#fDemo', [at[W2], at[W1]])
        settled(2); c = card13()
        check('Open .dem from elsewhere, WeMadeFox vs Ravens\' 2 parts picked at once, part 2 first: the Join card with them in recording-time order, Join parts on, no 0:0 warning (part 2 carries on part 1\'s half)',
              c and c['names'] == [W1, W2] and c['order'] == 'In the order they were recorded: 09:51, 10:26. The rounds agree.' and c['go'] and c['warns'] == [] and 'ok' in c['vs'], str(c))
        # the three maps where a new half or overtime restarted from 0:0, picked in the wrong order: the card in their right order,
        # no warning
        for label, S in RIGHT:
            JS13('closeJoinCard()'); pg13.set_input_files('#fDemo', [at[n] for n in reversed(S)]); settled(len(S)); c = card13()
            check(f'{label}, picked at once: the Join card in the right order, "The rounds agree.", no 0:0 warning',
                  c and c['names'] == S and c['order'].startswith('In the order they were recorded: ') and c['order'].endswith('The rounds agree.') and c['warns'] == [] and 'ok' in c['vs'] and c['go'], str(c))
        # 6 picked: nothing opens, one line on the start screen
        JS13('closeJoinCard()')
        pg13.set_input_files('#fDemo', [at[n] for n in [W1, W2, STRAY] + NS])
        pg13.wait_for_timeout(500)
        six = JS13("({ msg: $('msg').textContent, err: $('msg').classList.contains('err'), card: !$('joinCard').hidden, demo: !!D, reading: !!JOIN.reading })")
        check('Open .dem from elsewhere, 6 demos picked: nothing opens, and the start screen says "Pick up to 5 demos at once. You picked 6."',
              six == {'msg': 'Pick up to 5 demos at once. You picked 6.', 'err': True, 'card': False, 'demo': False, 'reading': False}, str(six))
        # a stray demo among them, recorded before both parts: it's the one refused, and OK goes on to the two parts
        pg13.set_input_files('#fDemo', [at[W1], at[STRAY], at[W2]])
        pg13.wait_for_function('__v("!JOIN.reading && !JOIN.checking && JOIN.errs.length > 0")', timeout=300000)
        s1 = card13(); JS13("$('jOk').click()"); s2 = card13()
        check('3 picked at once, one from another map recorded before both parts (Virtus.pro vs aTTaX, Inferno): that one refused, "This demo is from another map", then OK shows the Join card with WeMadeFox vs Ravens\' 2 parts',
              s1 and s1['title'] == 'This demo is from another map' and (s1['err'] or '').startswith(f'{STRAY} is on de_inferno. The parts so far are on de_nuke.') and s2 and s2['names'] == [W1, W2] and s2['go'], f'{s1}; then {s2}')
        # 6 picked in the card's Demos from elsewhere…: nothing added, the line under the picker
        JS13('JOIN.picking = true; renderJoinCard()')
        pg13.set_input_files('#jFileIn', [at[n] for n in [W1, W2, STRAY] + NS])
        pg13.wait_for_timeout(300); c = card13()
        check('the Join card\'s Demos from elsewhere…, 6 picked: nothing added, and the line under it "Pick up to 5 demos at once. You picked 6."',
              c and c['jmsg'] == 'Pick up to 5 demos at once. You picked 6.' and c['names'] == [W1, W2], str(c))
        # the cut-short copy picked with the first part: the warning, Join parts on
        JS13('closeJoinCard()')
        pg13.set_input_files('#fDemo', [at[CUT], at[N1609]])
        settled(2); c = card13()
        check('Na`Vi vs SK\'s first part and a cut-short copy of it picked at once: "Part 2 starts from 0:0, but part 1 already played 30 rounds.", no green tick, Join parts on (only a warning)',
              c and c['names'] == [N1609, CUT] and c['parts'][1] == 'Starts from 0:0, 30 rounds, no winner' and c['warns'] == ['Part 2 starts from 0:0, but part 1 already played 30 rounds.'] and 'warn' in c['vs'] and c['go'] and not c['wrong'], str(c))
        # the other two parts from elsewhere, picked at once in the wrong order: added in recording-time order
        JS13('JOIN.picking = true; renderJoinCard()')
        pg13.set_input_files('#jFileIn', [at[N1740], at[N1724]])
        settled(4); c = card13()
        added = [n for n in c['names'] if n in (N1724, N1740)] if c else None
        check('the Join card\'s Demos from elsewhere…, the parts at 17:40 and 17:24 picked at once: both added, 17:24 before 17:40', added == [N1724, N1740], str(c))
        put = lambda order: JS13("(() => { const by = (n) => JOIN.list.find((f) => f.name === n); JOIN.list = %s.map(by); JOIN.moved = true; JOIN.keep = false; renderJoinCard(); })()" % repr(order))
        put([N1609, N1724, CUT, N1740]); c3 = card13()
        check('in the order 16:09, 17:24, copy, 17:40: "Part 3 starts from 0:0, but parts 1 and 2 already played 36 rounds." (30 and 6, as their lines count)',
              c3 and 'Part 3 starts from 0:0, but parts 1 and 2 already played 36 rounds.' in c3['warns'], str(c3))
        put([N1609, CUT, N1724, N1740]); c4 = card13()
        check('in the order 16:09, copy, 17:24, 17:40, "In your order. The rounds agree.": the warning for part 2, and Join parts on',
              c4 and c4['order'] == 'In your order. The rounds agree.' and c4['warns'] == ['Part 2 starts from 0:0, but part 1 already played 30 rounds.'] and c4['go'], str(c4))
        JS13("$('jGo').click()")
        pg13.wait_for_function('__v("!!(D && D.parts && D.parts.length === 4 && M)")', timeout=300000)
        j = JS13("(() => { const L = M.liveR, last = L[L.length - 1]; return { live: L.length, score: last.scoreAfter.join(':') }; })()")
        check('what the warning is for: joined in that order, the map counts 47 rounds at 22:25 (41 at 19:22 without the copy)', j == {'live': 47, 'score': '22:25'}, str(j))
        check('no page error on several demos picked at once and the 0:0 warning', not errs13, '; '.join(errs13[:3]))
    except Exception as e:
        check('the Join batch: several demos picked at once, the 0:0 warning', False, str(e).split('\n')[0])
    ctx13.close()

    # The match rules (0.26.21; Sujan, 8 Nov 2026), no map needed. compLexity vs WeMadeFox, Nuke, IEM4: the rounds before both
    # teams were first full read "teams not full yet" with Show warmup, restarts and idle rounds; SK vs Na`Vi, Dust2,
    # IEM4: the 6 rounds after SK reached 16 count by themselves (the teams played on to round 30), the Rounds tab and the
    # load summary say so, Stop at 16 holds after the demo is opened again, and Count them brings them back; Burning vs
    # FairFrag, Inferno, ESWC 2010: the team names, the players' shared tags FAiRFRAG and BURNING since 0.27.4 (Sujan's rule of
    # 20 Nov 2026, the tag first; up to 0.27.3 the admin's "1st Warmup - FAIRFRAG(CT) vs Burning!(T)", read before the tags).
    # Scores are in tests/expected/ (ground_truth_check.py).
    CW, SN, BF = 'auto-1003030847-de_nuke.dem', 'auto-1003031508-de_dust2.dem', '2010-07-01_15h58_-1007021005-de_inferno Burning vs FairFrag.dem'
    ctx6 = b.new_context(viewport={'width': 1512, 'height': 982}); pg6 = ctx6.new_page()
    pg6.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    errs6 = []; pg6.on('pageerror', lambda e: errs6.append(str(e).split('\n')[0]))
    try:
        for n in [CW, SN, BF]:
            if n not in names: raise Exception(f'{n} not found in HALF_LIFE_DIR or DEMO_DIRS')
        pg6.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg6.set_input_files('#fFolder', HL)
        pg6.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        JS6 = lambda c: pg6.evaluate('(c) => __v(c)', c)
        def open6(n):
            JS6(f"(() => {{ window.__prevD = D; loadDemoFile(files.demos.find((f) => f.name === {n!r})); }})()")
            pg6.wait_for_function('__v("!!(D && M && D !== window.__prevD && D.fileName === %s)")' % repr(n), timeout=120000)
            JS6('closeSummary()')
        open6(CW)
        r = JS6(r"""(() => { showAll = true; tab = 'rounds'; renderPane();
          const subs = [...$('pane').querySelectorAll('.row .sub')].map((x) => x.textContent.replace(/\s+/g, ' ').trim());
          const out = { notFull: M.rounds.filter((x) => x.notFull).length, first: subs.find((s) => s.startsWith('teams not full yet')) || null, live: M.liveR.length, score: M.liveR[M.liveR.length - 1].scoreAfter.join(':') };
          showAll = false; renderPane(); return out; })()""")
        check('compLexity vs WeMadeFox, IEM4: the 5 rounds before both teams were full say so in the Rounds tab, and the match is the 30 rounds after the knife round',
              r['notFull'] == 5 and r['first'] == 'teams not full yet · elimination · 1 kills' and r['live'] == 30 and r['score'] == '15:15', str(r))
        open6(SN)
        st = lambda: JS6(r"""(() => { tab = 'rounds'; renderPane(); const n = $('pane').querySelector('.note16'); return { live: M.liveR.length, score: M.liveR[M.liveR.length - 1].scoreAfter.join(':'), auto: !!M.auto30, count: !!M.count30, note: n ? n.innerText.replace(/\s+/g, ' ').trim() : null, saved: ls.get('count30:' + demoKey()) }; })()""")
        a = st()
        check('SK vs Na`Vi, IEM4: the 6 rounds after 16 count by themselves, and the Rounds tab says the teams played on to round 30',
              a['live'] == 30 and a['score'] == '12:18' and a['auto'] and a['saved'] is None and a['note'] == 'Counting the 6 rounds played after Team 2 reached 16: the teams played on to round 30. Stop at 16', str(a))
        JS6('setCount30(false)'); b1 = st()
        open6(BF); open6(SN); b2 = st()
        check('Stop at 16 stops at 16, is kept as false for the demo, and still holds when the demo is opened again',
              b1['live'] == 24 and b1['saved'] is False and b2['live'] == 24 and b2['score'] == '8:16' and not b2['auto'], f"{b1}; again: {b2}")
        JS6('setCount30(true)'); c = st()
        check('Count them brings the 6 rounds back, as chosen for this demo', c['live'] == 30 and c['saved'] is True and not c['auto'] and c['note'].startswith('Counting the 6 rounds played after Team 2 reached 16. '), str(c))
        JS6("ls.set('count30:' + demoKey(), null)")
        open6(BF)
        t = JS6('M.tnames.slice()')
        check('Burning vs FairFrag, ESWC 2010: the team names from the players\' tags, FAiRFRAG and BURNING, in their own capitals (the admin\'s FAIRFRAG and Burning up to 0.27.3)', t == ['FAiRFRAG', 'BURNING'], str(t))
        check('no page error on the match rules checks', not errs6, '; '.join(errs6[:3]))
    except Exception as e:
        check('the match rules: rounds before both teams were full, rounds after 16, the admin\'s team names', False, str(e).split('\n')[0])
    ctx6.close()

    # The wallbang finder (0.26.22; Sujan, 8 Nov 2026), SK vs Na`Vi, Dust2, IEM4, with its map: Edward-FoCuS on Gux, R11 0:52,
    # reads LOOSE (the bullet 0.04 s before the kill did 21, the full damage of a hit in the open), with the reason in its
    # tooltip; RobbaN's AWP hit on Zeus, R30 1:30, 83, exactly a leg in the open, is no damage row; a teamkill through a wall
    # (a listed wallbang with its teams set the same, since no test demo has one in a live round) leaves the Wallbangs list
    # and its count and gets the TK tag in the Kills list. Up to 0.26.21 Gux read STRICT WB and the 83 was a DAMAGE row.
    ctx7 = b.new_context(viewport={'width': 1512, 'height': 982}); pg7 = ctx7.new_page()
    pg7.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    errs7 = []; pg7.on('pageerror', lambda e: errs7.append(str(e).split('\n')[0]))
    try:
        if SN not in names: raise Exception(f'{SN} not found in HALF_LIFE_DIR or DEMO_DIRS')
        pg7.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg7.set_input_files('#fFolder', HL)
        pg7.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        JS7 = lambda c: pg7.evaluate('(c) => __v(c)', c)
        JS7(f"loadDemoFile(files.demos.find((f) => f.name === {SN!r}))")
        pg7.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name && M.bursts)")', timeout=120000)
        pg7.wait_for_function('__v("!M.seenPending && !D.kills.concat(M.twins || []).some((k) => (typeof seenCand === \'function\' ? seenCand(k) : k.wb) && k.seenPx == null)")', timeout=120000); pg7.wait_for_timeout(500)
        w = JS7(r"""(() => { closeSummary(); const lnOf = (t) => { const r = roundAt(t); return r && r.live ? r.ln : null; };
          const k = D.kills.find((x) => lnOf(x.t) === 11 && nameAt(x.killer, x.t) === 'Edward-FoCuS' && nameAt(x.victim, x.t) === 'Gux');
          tab = 'wb'; renderPane();
          const row = [...$('pane').querySelectorAll('.wbrow')].find((r) => +r.dataset.ki === D.kills.indexOf(k));
          const tag = row && row.querySelector('.wbtag.loose');
          const dmg = (M.bursts || []).filter((b) => !b.kill).map((b) => `R${lnOf(b.start)} ${killClock(b.start)} ${nameAt(b.main, b.start)} > ${nameAt(b.v, b.start)} ${b.total}`);
          const zeus = (M.hits || []).find((h) => lnOf(h.t) === 30 && nameAt(h.s, h.t) === 'RobbaN' && nameAt(h.v, h.t) === 'Zeus' && h.dmg === 83);
          const dt = $('pane').querySelector('.wbtag.dmg');
          return { loose: k && k.wb && k.wb.loose, tag: tag ? tag.textContent : null, tip: tag ? tag.title : null, dmgTip: dt ? dt.title : null, zeusRow: dmg.some((s) => s.startsWith('R30 1:30 RobbaN > Zeus')), zeusWall: zeus ? zeus.wall : 'no hit' }; })()""")
        check('Edward-FoCuS on Gux, SK vs Na`Vi, IEM4, R11 0:52: PARTIAL WALLBANG in the Wallbangs list (LOOSE WB up to the UI review, item 3), the tooltip saying why (STRICT WB up to 0.26.21)',
              w['loose'] == 'open' and w['tag'] == 'PARTIAL WALLBANG' and (w['tip'] or '').startswith("Partial wallbang: the killer's bullet on the victim 0.04 s before the kill did 21 HP, what the killer's gun does in the open"), str(w))
        check('the WALL DAMAGE tag\'s tooltip: "Wall damage: hits through cover that didn\'t kill" (Sujan, 20 Nov 2026)', w['dmgTip'] == "Wall damage: hits through cover that didn't kill", str(w['dmgTip']))
        check('RobbaN\'s AWP on Zeus, R30 1:30, 83 (a leg in the open): no damage row, the hit judged in the open (a DAMAGE row up to 0.26.21)', not w['zeusRow'] and w['zeusWall'] is False, str(w))
        t = JS7(r"""(() => { const k = M.wbs.find((x) => !x.wb.loose), was = k.vteam, n0 = M.wbs.length;
          k.vteam = k.kteam; M.wbs = listedWbs(); tab = 'wb'; renderPane();
          const inWb = !!$('pane').querySelector(`.wbrow[data-ki="${D.kills.indexOf(k)}"]`), chip = $('pane').querySelector('#wbSel option[value="all"]').textContent;
          tab = 'kills'; seek(k.t - 1); renderPane(); const row = $('pane').querySelector(`[data-ki="${D.kills.indexOf(k)}"]`);
          const out = { n0, n1: M.wbs.length, inWb, chip, tk: row && row.querySelector('.wbtag.tk') ? row.querySelector('.wbtag.tk').textContent : null, wbTag: row && row.querySelector('.wbtag:not(.tk)') ? row.querySelector('.wbtag:not(.tk)').textContent : null };
          k.vteam = was; M.wbs = listedWbs(); renderPane(); return out; })()""")
        check('a teamkill through a wall: out of the Wallbangs list and its count, WALLBANG and TK in the Kills list',
              t['n1'] == t['n0'] - 1 and not t['inWb'] and t['tk'] == 'TK' and t['wbTag'] == 'WALLBANG', str(t))
        # The Wallbangs tab's filter (item 3's fixup of wip/ui-simpler, Sujan, 17 Nov 2026): one dropdown with each count
        # in it, Copy list on the same row; Copy list copies the file name, then the rows the filter shows; "Checking N
        # from the shooter's eye…" on a line under that row while the picture check runs (set by hand here, as it's over)
        f = JS7(r"""(() => { tab = 'wb'; const out = {}, P = $('pane');
          const read = () => { const sel = $('wbSel'), cp = $('bCopyWb'), s = sel.getBoundingClientRect(), c = cp.getBoundingClientRect();
            return { opts: [...sel.options].map((o) => o.textContent + (o.disabled ? ' [off]' : '')), sameRow: Math.abs((s.top + s.bottom) / 2 - (c.top + c.bottom) / 2) < 4 && c.left > s.right,
              rows: P.querySelectorAll('.wbrow').length, copy: wbCopyText().split('\n') }; };
          for (const v of ['all', 'strict', 'loose', 'damage']) { wbFilter = v; renderPane(); out[v] = read(); }
          wbFilter = 'all'; M.seenPending = 3; renderPane();
          const bar = P.querySelector('.wbbar').getBoundingClientRect(), busy = P.querySelector('.wbbusy');
          out.busy = busy ? { text: busy.textContent, under: busy.getBoundingClientRect().top >= bar.bottom - 1 } : null;
          M.seenPending = 0; renderPane(); out.busyAfter = !!P.querySelector('.wbbusy');
          out.n = { strict: M.wbs.filter((k) => !k.wb.loose).length, loose: M.wbs.filter((k) => k.wb.loose).length, damage: (M.bursts || []).filter((b) => !b.kill).length };
          out.chips = P.querySelectorAll('.wbchips, [data-wf]').length; out.file = D.fileName; return out; })()""")
        n = f['n']; want = [f"All ({n['strict'] + n['loose'] + n['damage']})", f"Wallbang ({n['strict']})", f"Partial ({n['loose']})" + ('' if n['loose'] else ' [off]'), f"Wall damage ({n['damage']})" + ('' if n['damage'] else ' [off]')]
        copies = all(f[v]['copy'][0] == f['file'] and len(f[v]['copy']) == f[v]['rows'] + 1 for v in ['all', 'strict', 'loose', 'damage'])
        kinds = all('WALL DAMAGE' not in s and 'PARTIAL' not in s for s in f['strict']['copy'][1:]) and all('PARTIAL WALLBANG' in s for s in f['loose']['copy'][1:]) and all('WALL DAMAGE' in s for s in f['damage']['copy'][1:])
        check('Wallbangs tab: one dropdown with the counts ("Wallbang (N)"), Copy list on its row, Copy list copying the file name then the rows shown, "Checking N from the shooter\'s eye…" on a line under the row while it runs',
              f['all']['opts'] == want and f['all']['sameRow'] and f['chips'] == 0 and n['strict'] and n['loose'] and n['damage'] and copies and kinds
              and f['strict']['rows'] == n['strict'] and f['loose']['rows'] == n['loose'] and f['damage']['rows'] == n['damage']
              and f['busy'] and f['busy']['text'] == "Checking 3 from the shooter's eye…" and f['busy']['under'] and not f['busyAfter'],
              str({k: (v if k not in ('all', 'strict', 'loose', 'damage') else {**v, 'copy': v['copy'][:2] + ['…%d lines' % len(v['copy'])]}) for k, v in f.items()}) + f'; want {want}')
        check('no page error on the wallbang finder checks', not errs7, '; '.join(errs7[:3]))
    except Exception as e:
        check('the wallbang finder: Edward-FoCuS on Gux, RobbaN\'s AWP on Zeus, a teamkill', False, str(e).split('\n')[0])
    ctx7.close()

    # The dialogs (0.26.23; docs/dialogs-mock.jpg, approved by Sujan 8 Nov 2026 with two changes), at a 1512x982 window:
    # the can't-play card ends in Close (plain) and Open another demo (the main button), which goes back to the demo list;
    # the shortcuts list closes with its ×; the Join card's footer has Add another part… on its left and Cancel and Join
    # them on its right, its "doesn't add up" box inside the card's 24 px; View settings in three groups fits the window
    # at the largest Interface size. SK vs Na`Vi, Train, DreamHack Winter 2011, then the can't-play card for a broken file.
    hl8 = demo_dirs.stage([next(q for q in demo_dirs.dems(HL) if os.path.basename(q) == SK)])
    ctx8 = b.new_context(viewport={'width': 1512, 'height': 982}); pg8 = ctx8.new_page()
    pg8.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    errs8 = []; pg8.on('pageerror', lambda e: errs8.append(str(e).split('\n')[0]))
    try:
        pg8.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg8.set_input_files('#fFolder', hl8)
        pg8.wait_for_function('__v("files.demos.length >= 1")', timeout=30000)
        JS8 = lambda c: pg8.evaluate('(c) => __v(c)', c)
        pg8.click(f'#demoList button:has-text("{SK}")'); pg8.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name)")', timeout=120000)
        # the card the reader's failure path shows (showFailCard), called directly: some damaged files leave the page stuck
        # before it (older than 0.26.23; IDEAS.md, **A damaged demo can leave the page stuck**)
        JS8("closeSummary(); window.__prevD = D; showFailCard('broken-recording.dem', 'Not a Half-Life demo')")
        pg8.wait_for_function("() => { const c = document.getElementById('sumCard'); return c && !c.hidden && /can't be played/.test(c.innerText); }", timeout=10000)
        f = JS8(r"""(() => { const c = $('sumCard'), ft = c.querySelector('.sum-foot'); return { buttons: [...ft.querySelectorAll('button')].map((b) => b.textContent + (b.classList.contains('primary') ? ' (main)' : '')), text: c.querySelector('.sum-top p').textContent }; })()""")
        # one button since the UI review (item 2, 17 Nov 2026): closing the card goes back to the start screen anyway; plain
        # words, the reader's own message only in Copy debug info
        check("the can't-play card: Open another demo, its one button; plain words", f['buttons'] == ['Open another demo (main)'] and 'Not a Half-Life demo' not in f['text'] and "isn't a Half-Life demo file" in f['text'], str(f))
        pg8.click('#sumAnother'); pg8.wait_for_timeout(300)
        check("Open another demo closes the card and shows the demo list", pg8.locator('#sumCard').is_hidden() and pg8.locator('#load').is_visible(), '')
        # the load card's shapes (UI review, item 2; Sujan, 17 Nov 2026): a note that needs nothing done (custom models)
        # stays on the one-line card as a tail, its row under Details; a row with a button, a warning or the map switch
        # keeps the full card, with only those rows until Details
        c = JS8(r"""(() => { const ok = { s: 'ok', t: 'Map and textures', n: '' }, shape = (rows) => { SUM.closedFor = null; renderSummary({ state: 'ok', title: 'Ready: 27 rounds', text: '', rows }); const el = $('sumCard');
            const o = { line: el.classList.contains('line'), text: (el.querySelector('.sline .slt') || {}).textContent || null, rows: el.querySelectorAll('.sum-list li').length, details: !!$('sumDetails') }; closeSummary(); return o; };
          return { quiet: shape([ok, { s: 'info', tail: 'custom models', t: 'Custom models: leet.mdl', n: '' }]), button: shape([ok, { s: 'info', t: '3 rounds were played after SK reached 16', n: '', btn: { id: 'sumCount30', label: 'Count them' } }]),
            maps: shape([ok, { s: 'info', keep: true, t: 'The recording switched maps.', n: '' }]) }; })()""")
        check('the load card: a quiet note on the one line ("Ready: 27 rounds · custom models"), a button or the map switch keeps the full card with that row alone until Details',
              c['quiet']['line'] and c['quiet']['text'] == 'Ready: 27 rounds · custom models' and c['quiet']['details']
              and not c['button']['line'] and c['button']['rows'] == 1 and c['button']['details'] and not c['maps']['line'] and c['maps']['rows'] == 1, str(c))
        # every demo opens on the Rounds tab (Sujan, 19 Nov 2026; up to then the last tab used carried over)
        JS8("tab = 'kills'; document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x.dataset.tab === 'kills'))")
        pg8.click(f'#demoList button:has-text("{SK}")'); pg8.wait_for_function('() => document.getElementById("load").hidden', timeout=120000)
        rt = JS8("({ tab, on: document.querySelector('.tabs button.on').dataset.tab, rows: $('pane').querySelectorAll('.row[data-t]').length > 0 })")
        check('a demo opened after the Kills tab was last used opens on the Rounds tab', rt == {'tab': 'rounds', 'on': 'rounds', 'rows': True}, str(rt))
        # the card's first line, the demo type, and the map switch (Sujan, 19 Nov 2026): "Ready: HLTV demo, 48 rounds (2D and 3D)" on
        # the one-line card, "You are viewing an HLTV demo (2D and 3D available)" first on the full one; a switch whose other map
        # played under a minute only under Details, from a minute a note that keeps the card open (it always did up to then)
        pg8.wait_for_function('__v("SUM.r && SUM.r.state !== \'busy\' && SUM.r.state !== \'fail\'")', timeout=60000)
        m = JS8(r"""(async () => { const keep = D.maps, read = () => { const el = $('sumCard'); return { line: el.classList.contains('line'), title: $('sumTitle').textContent, kind: $('sumKind') ? $('sumKind').textContent : null, rows: [...el.querySelectorAll('.sum-list li')].map((l) => l.innerText.replace(/\s+/g, ' ').trim()) }; };
            const run = async (maps) => { D.maps = maps; SUM.closedFor = null; await loadSummary(Promise.resolve()); const o = read(); if ($('sumDetails')) { $('sumDetails').click(); o.details = read(); } closeSummary(); return o; };
            try { return { none: await run(keep), short: await run([{ map: 'de_dust2', dur: 59 }, { map: D.mapName, dur: 6000 }]), long: await run([{ map: 'de_dust2', dur: 60 }, { map: D.mapName, dur: 6000 }]),
              three: await run([{ map: 'de_dust2', dur: 30 }, { map: D.mapName, dur: 6000 }, { map: 'de_nuke', dur: 35 }]) }; } finally { D.maps = keep; } })()""")
        sw = lambda o: [r for r in o['rows'] if r.startswith('i The recording switched maps')]
        # with three or more maps, the other maps' stretch is every map but the one shown, added up (Sujan, 19 Nov 2026): 30 s and 35 s
        check('the load card: "Ready: HLTV demo, 48 rounds (2D and 3D)", the demo type first under Details; a map switch under a minute only under Details, from a minute on the card, three maps added up',
              m['none']['line'] and m['none']['title'] == 'Ready: HLTV demo, 48 rounds (2D and 3D)' and m['none']['details']['kind'] == 'You are viewing an HLTV demo (2D and 3D available)' and m['none']['details']['title'] == 'Ready: 48 rounds'
              and m['short']['line'] and len(sw(m['short']['details'])) == 1 and not m['three']['line'] and len(sw(m['three'])) == 1 and not m['long']['line'] and m['long']['kind'] == 'You are viewing an HLTV demo (2D and 3D available)' and len(sw(m['long'])) == 1, str(m))
        # the Kills tab at demo 4:00, in a round that doesn't count (UI review, item 6; Sujan, 17 Nov 2026): its band, "Not
        # counted", highlighted above Round 1 with Show warmup, restarts and idle rounds off; with it on, the rounds that
        # don't count on bands of their own, as in the Rounds tab (visibleRounds)
        kt = JS8(r"""(() => { closeSummary(); seek(D.start + 240); updateHud(true); const tabOf = () => document.querySelector('.tabs button[data-tab=kills]').click();
          const read = () => { tabOf(); const hs = [...$('pane').querySelectorAll('.sechead.rhead')]; return { bands: hs.length, nc: hs.filter((h) => /^Not counted/.test(h.textContent)).length, cur: (hs.find((h) => h.classList.contains('cur')) || {}).textContent || null, second: hs[1] ? hs[1].textContent : null }; };
          const off = read(); showAll = true; const on = read(); showAll = false; tab = 'rounds'; renderPane(); return { off, on, live: M.liveR.length, shown: M.rounds.filter((r) => r.dur > 0.5 || r.missing).length }; })()""")
        check('the Kills tab at demo 4:00 (a round that doesn\'t count): its "Not counted" band highlighted above Round 1; with Show warmup, restarts and idle rounds, every round the Rounds tab shows',
              kt['off']['bands'] == kt['live'] + 1 and kt['off']['nc'] == 1 and (kt['off']['cur'] or '').startswith('Not counted') and (kt['off']['second'] or '').startswith('Round 1')
              and kt['on']['bands'] == kt['shown'] and kt['on']['nc'] == kt['shown'] - kt['live'] and (kt['on']['cur'] or '').startswith('Not counted'), str(kt))
        # a thinner header (UI review, item 14): the map and the length first, the file name last and in full on hover, not cut
        # at 1512 px; no spectator count (the Tab scoreboard's footer has it); the demo type before them all (Sujan, 19 Nov 2026);
        # since 0.28.8 the line's text is cut in a box of its own (.mtx) with the copy icon after it, so that box is measured
        hd = JS8("(() => { const m = $('meta'); return { text: m.textContent, kind: (m.querySelector('.dkind') || {}).textContent || null, title: m.title, cut: ((t) => t.scrollWidth > t.clientWidth)(m.querySelector('.mtx') || m), viewers: !!$('viewers') }; })()")
        check('the header at 1512x982: "HLTV demo · de_train · 103:25 · " then the file name, not cut, in full on hover; no spectator count',
              hd == {'text': f'HLTV demo · de_train · 103:25 · {SK}', 'kind': 'HLTV demo', 'title': SK, 'cut': False, 'viewers': False}, str(hd))
        # a kill with no player killer follows the victim (Sujan, 19 Nov 2026; such a click followed no one up to then): Delpan's
        # fall at R48, killed by the world
        fa = JS8(r"""(() => { closeSummary(); const r = M.liveR.find((x) => x.ln === 48), k = r.kills.find((x) => !x.kp && /Delpan/.test(M.pl[x.vp].name)); selected = null;
          document.querySelector('.tabs button[data-tab=kills]').click(); $('pane').querySelector(`[data-ki="${D.kills.indexOf(k)}"]`).click();
          const out = { weapon: k.weapon, followed: selected === k.victim, picked: pickedKill === k, playing }; playing = false; setPlayIcon(); document.querySelector('.tabs button[data-tab=rounds]').click(); return out; })()""")
        check("a click on Delpan's fall at R48 in the Kills tab follows Delpan, the victim, since no player killed him", fa == {'weapon': 'worldspawn', 'followed': True, 'picked': True, 'playing': True}, str(fa))
        # a click on a kill mark in the timeline (Sujan, 19 Nov 2026): what a click on that kill in the Kills tab does, and the side
        # panel on the Kills tab with that kill's row and its details in view; a click on empty space and a drag that starts on a
        # kill mark only move the playhead, as before
        tp = JS8(r"""(() => { closeSummary(); playing = false; setPlayIcon(); selected = null; pickedKill = null; setScope('match'); drawTimeline();
          const rr = tlc.getBoundingClientRect(), [a, b] = tlRange(), X = (t) => rr.left + (t - a) / (b - a) * rr.width, y = rr.top + rr.height - 4, live = new Set(visibleRounds().map((x) => x.n));
          const k = M.liveR[4].kills[0], k2 = M.liveR[10].kills[0]; window.__tk = [k, k2];
          let ex = null; for (let x = rr.left + 40; x < rr.right; x += 3) if (!D.kills.some((q) => live.has(q.round) && Math.abs(X(q.t) - x) < 8 * UI)) { ex = x; break; }
          return { k: [X(k.t), y], k2: [X(k2.t), y], ex: [ex, y], et: a + (ex - rr.left) / rr.width * (b - a), d1: a + (X(k2.t) + 60 - rr.left) / rr.width * (b - a) }; })()""")
        pg8.mouse.click(*tp['k']); pg8.wait_for_timeout(200)
        t1 = JS8(r"""(() => { const k = __tk[0], P = $('pane'), row = P.querySelector('.krow.pick'), det = row && row.nextElementSibling, pr = P.getBoundingClientRect(), rr = row ? row.getBoundingClientRect() : null;
          const o = { picked: pickedKill === k, followed: selected === k.killer, playing, before: +(k.t - T).toFixed(1), tab, row: !!row && D.kills[+row.dataset.ki] === k, details: !!det && det.classList.contains('kdet'), inView: !!rr && rr.top >= pr.top - 1 && rr.bottom <= pr.bottom + 1 };
          playing = false; setPlayIcon(); return o; })()""")
        pg8.mouse.click(*tp['ex']); pg8.wait_for_timeout(200)
        t2 = JS8(f"({{ picked: pickedKill === __tk[0], playing, at: Math.abs(T - {tp['et']}) < 0.5 }})")
        pg8.mouse.move(*tp['k2']); pg8.mouse.down(); pg8.mouse.move(tp['k2'][0] + 60, tp['k2'][1], steps=4); pg8.mouse.up(); pg8.wait_for_timeout(200)
        t3 = JS8(f"({{ picked: pickedKill === __tk[1], other: pickedKill === __tk[0], playing, at: Math.abs(T - {tp['d1']}) < 0.5 }})")
        pg8.mouse.move(10, 10)
        check('a click on a kill mark in the timeline watches that kill (the killer followed, playing, marked, a few seconds before) and opens it in the Kills tab with its details, in view; a click on empty space and a drag from a kill mark only move the playhead',
              t1['picked'] and t1['followed'] and t1['playing'] and 3 <= t1['before'] <= 4.1 and t1['tab'] == 'kills' and t1['row'] and t1['details'] and t1['inView'] and t2 == {'picked': True, 'playing': False, 'at': True} and t3 == {'picked': False, 'other': True, 'playing': False, 'at': True}, str([t1, t2, t3]))
        # no Tab scoreboard over the start screen (Sujan, 19 Nov 2026): held by hand while Open another demo is clicked, gone with
        # the start screen, and not there when the demo comes back without Tab
        pg8.keyboard.down('Tab'); pg8.wait_for_timeout(300); s0 = JS8("!$('sb').hidden")
        pg8.click('#btnOpen'); pg8.wait_for_timeout(500); s1 = JS8("({ sb: !$('sb').hidden, load: !$('load').hidden })")
        pg8.keyboard.up('Tab'); pg8.click('#btnOpen'); pg8.wait_for_timeout(500); s2 = JS8("({ sb: !$('sb').hidden, load: !$('load').hidden })")
        check('the Tab scoreboard held by hand goes when Open another demo shows the start screen', s0 and s1 == {'sb': False, 'load': True} and s2 == {'sb': False, 'load': False}, str([s0, s1, s2]))
        JS8("closeSummary()"); pg8.keyboard.press('?'); pg8.wait_for_timeout(300)
        # Help (UI review, item 9, 17 Nov 2026; the shortcuts list up to then): Keys, Colours and marks, About; the version,
        # its links and Copy debug info under About; Close alone in the footer; F and T each said on their own
        k = JS8(r"""(() => { const K = $('keys'), dd = (key) => { const dt = [...K.querySelectorAll('dt')].find((d) => d.textContent.trim() === key); return dt ? dt.nextElementSibling.textContent : ''; };
          return { title: $('helpTitle').textContent, parts: [...K.querySelectorAll('h2.hpart')].map((h) => h.textContent), foot: [...K.querySelectorAll('.keys-foot button')].map((b) => b.textContent),
            about: [...K.querySelectorAll('.habout a')].map((a) => a.textContent).concat(K.querySelector('.habout #bDebug') ? ['Copy debug info'] : []), ver: /version \d/.test(K.querySelector('.habout').textContent),
            timeline: K.querySelectorAll('.tllist dt').length, f: dd('F'), t: dd('T'), btn: $('bKeys').textContent.trim() }; })()""")
        pg8.click('#bKeysX'); pg8.wait_for_timeout(200)
        check('Help: its × closes it; Keys, Colours and marks (the timeline\'s marks too), About with the version, What\'s new, Source, Report a bug and Copy debug info; Close in its footer; F and T not explained through each other',
              pg8.locator('#keys').is_hidden() and k['title'] == 'Help' and k['parts'] == ['Keys', 'Colours and marks', 'About'] and k['foot'] == ['Close'] and k['ver']
              and k['about'] == ["What's new", 'Source on GitHub', 'Report a bug', 'Copy debug info'] and k['timeline'] == 7 and k['btn'] == 'Help ?'
              and 'Theatre' not in k['f'] and 'full screen' not in k['t'].lower(), str(k))
        # quieter Join (UI review, item 10): SK vs Na`Vi has a winner and no offer to join, so a small link ends the Rounds tab
        jl = JS8("(() => { closeSummary(); tab = 'rounds'; renderPane(); const b = $('bJoinWith'); return { link: b.classList.contains('lnk'), text: b.textContent, question: !!$('pane').querySelector('.joinrow') }; })()")
        check('the Rounds tab of a finished map: a small "Join parts…" link at the end (one name for the action, Sujan, 17 Nov 2026), no question', jl == {'link': True, 'text': 'Join parts…', 'question': False}, str(jl))
        # the Players and Rounds tabs (UI review, item 13): the Rounds tab's heading row, and its switch at the top, "Show N
        # uncounted rounds" (Sujan, 19 Nov 2026; after the last round since item 13), with what they are under it, the tooltip and
        # Help saying the same (Sujan, 20 Nov 2026); the Players tab's Key column, a dead player's skull beside the name, the note on
        # one line
        pr = JS8(r"""(() => { const P = $('pane'), sw = $('optAll').closest('label'), on = () => { showAll = false; sw.querySelector('input').click(); const n = P.querySelectorAll('.row[data-t]').length; $('optAll').click(); return n; };
          const out = { head: P.querySelector('.row.rhd') ? P.querySelector('.row.rhd').innerText.replace(/\s+/g, ' ').trim() : null, switchFirst: P.firstElementChild === sw, label: sw.querySelector('.optx').firstChild.textContent.trim(),
            sub: sw.querySelector('.optx small').textContent, tip: sw.title, help: [...document.querySelectorAll('.hmnote')].map((x) => x.textContent).find((x) => x.includes('uncounted')),
            n: uncountedRounds().length, rowsOff: P.querySelectorAll('.row[data-t]').length };
          out.rowsOn = on(); out.rowsBack = P.querySelectorAll('.row[data-t]').length;
          const k = M.liveR[22].kills[2]; T = k.t + 1; tab = 'players'; renderPane();
          Object.assign(out, { key: [...P.querySelectorAll('.stathead .pkey')].map((e) => e.textContent), skullInKey: !!P.querySelector('.pnum.skull, .pnum svg'), skulls: P.querySelectorAll('.prow .nm + .skull').length, note: P.querySelector('.opt').textContent });
          tab = 'rounds'; renderPane(); return out; })()""")
        check('the Rounds tab: "Show N uncounted rounds" first, "(warmup, restarts and idle rounds, like time-outs)" under it, the same words in its tooltip and Help, adding N rows, then a heading row (Round, Won by, Score Length); the Players tab: Key over the digits, a dead player\'s skull beside the name, the one-line note',
              (pr['head'] or '').upper() == 'ROUND WON BY SCORE LENGTH' and pr['switchFirst'] and pr['n'] > 0 and pr['label'] == f"Show {pr['n']} uncounted rounds"
              and pr['sub'] == '(warmup, restarts and idle rounds, like time-outs)' and pr['tip'].startswith('Warmup, restarts and idle rounds, like time-outs: ') and (pr['help'] or '').endswith("the rounds that don't count: warmup, restarts and idle rounds, like time-outs.")
              and pr['rowsOn'] == pr['rowsOff'] + pr['n'] and pr['rowsBack'] == pr['rowsOff'] and pr['key'] == ['Key', 'Key'] and not pr['skullInKey'] and pr['skulls'] >= 1 and pr['note'] == 'Kills and deaths from the kill feed, live rounds only.', str(pr))
        JS8("closeSummary(); tab = 'rounds'; renderPane(); $('bJoinWith').click()")
        pg8.wait_for_function("() => !!document.querySelector('#joinCard .jpick')", timeout=30000)
        j = JS8(r"""(() => { const card = $('joinCard').querySelector('.sum'), cr = card.getBoundingClientRect(), pk = card.querySelector('.jpick').getBoundingClientRect();
          return { foot: [...card.querySelectorAll('.sum-foot > *')].map((e) => e.id || e.className), inset: Math.round(pk.left - cr.left) }; })()""")
        check("the Join card: Add another part… on the footer's left, Cancel and Join parts on its right; the folder row inside the card's 24 px",
              j['foot'] == ['jAdd', 'sp', 'jCancel', 'jGo'] and j['inset'] >= 24, str(j))
        JS8('closeJoinCard()')
        v = JS8(r"""(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)); setView('3d'); await w(300); const s = $('ui3'); s.value = '200'; s.dispatchEvent(new Event('change')); await w(400); vsetOpen(true); await w(200);
          const p = $('vsetPanel'), b = p.getBoundingClientRect(), out = { heads: [...p.querySelectorAll('.vhead')].map((h) => h.textContent), first: p.querySelector('.vrow input, .vrow select, .vrow button').id, top: Math.round(b.top), bottom: Math.round(b.bottom), right: Math.round(b.right), above: Math.round($('bVset').getBoundingClientRect().top - b.bottom), ui: UI };
          vsetOpen(false); s.value = 'auto'; s.dispatchEvent(new Event('change')); return out; })()""")
        # in the strip at the bottom left, opening upward, since the UI review (item 4, 17 Nov 2026)
        check('View settings at the largest Interface size: three groups, Hide all overlays first, the panel above its button and inside the 1512x982 window',
              v['heads'] == ['On the view', 'Picture', 'Demos recorded by a player'] and v['first'] == 'van3' and v['top'] >= 0 and v['bottom'] <= 982 and v['right'] <= 1512 and v['above'] >= 0, str(v))
        check('no page error on the dialogs checks', not errs8, '; '.join(errs8[:3]))
    except Exception as e:
        check('the dialogs: the can\'t-play card, the shortcuts list, the Join card, View settings', False, str(e).split('\n')[0])
    ctx8.close()

    # A leg hit judged on five heights from his feet to his hips (0.26.24; Sujan, 8 Nov 2026), Na`Vi vs fnatic, Train, IEM4
    # final, with its map: dsn's AWP hit on Edward-FoCuS, R14 1:31, 82, exactly a leg in the open at 1782 units, with him
    # mid-jump and only his feet and shins under the train car. Up to 0.26.23 the one line at his knee ran 2 units inside the
    # car's underside, and the hit was a DAMAGE row.
    NF = 'auto-1003061629-de_train.dem'
    ctx9 = b.new_context(viewport={'width': 1512, 'height': 982}); pg9 = ctx9.new_page()
    pg9.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    errs9 = []; pg9.on('pageerror', lambda e: errs9.append(str(e).split('\n')[0]))
    try:
        if NF not in names: raise Exception(f'{NF} not found in HALF_LIFE_DIR or DEMO_DIRS')
        pg9.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg9.set_input_files('#fFolder', HL)
        pg9.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        JS9 = lambda c: pg9.evaluate('(c) => __v(c)', c)
        JS9(f"loadDemoFile(files.demos.find((f) => f.name === {NF!r}))")
        pg9.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name && M.bursts)")', timeout=120000)
        pg9.wait_for_function('__v("!M.seenPending && !D.kills.concat(M.twins || []).some((k) => (typeof seenCand === \'function\' ? seenCand(k) : k.wb) && k.seenPx == null)")', timeout=120000); pg9.wait_for_timeout(500)
        w = JS9(r"""(() => { closeSummary(); const lnOf = (t) => { const r = roundAt(t); return r && r.live ? r.ln : null; };
          const h = (M.hits || []).find((x) => lnOf(x.t) === 14 && nameAt(x.s, x.t) === 'dsn' && nameAt(x.v, x.t) === 'Edward-FoCuS' && x.dmg === 82);
          tab = 'wb'; renderPane();
          const rows = (M.bursts || []).filter((b) => !b.kill).map((b) => `R${lnOf(b.start)} ${killClock(b.start)} ${nameAt(b.main, b.start)} > ${nameAt(b.v, b.start)} ${b.total}`);
          return { row: rows.find((x) => x.startsWith('R14 1:31 dsn > Edward-FoCuS')) || null, wall: h ? h.wall : 'no hit', part: h ? bodyPart(h) : null, rows: rows.length }; })()""")
        check("dsn's AWP on Edward-FoCuS, Na`Vi vs fnatic, Train, IEM4 final, R14 1:31, 82 (a leg in the open, his feet under the train car): no damage row, the hit in the open, leg* (a DAMAGE row up to 0.26.23)",
              w['row'] is None and w['wall'] is False and w['part'] == 'leg*', str(w))
        check('no page error on the leg hit check', not errs9, '; '.join(errs9[:3]))
    except Exception as e:
        check("the leg hit: dsn's AWP on Edward-FoCuS under the train car", False, str(e).split('\n')[0])
    ctx9.close()

    # SK vs AGAiN, Train, Arbalet Cup Europe 2009 (0.26.25; Sujan, 8 Nov 2026), with its map: the header reads AGAiN (the
    # file name's "AGAiN_ArbaletEU" cut to the tag its players share) and SK Gaming; the recording's jump from R3 0:14 into R4's
    # freeze time at demo 14:10 is a skip across a restart, with its note, and face's kill on taz there is no wallbang, reads
    # R3 0:14, and its kill details count taz's health from before the skip; Jimmy's kill on kubenB (R4 1:15) is gone from the
    # kill feed at R5 freeze 0:09 and back half a second before R5's start. Up to 0.26.24: "AGAiN ArbaletEU", no skip, face
    # on taz STRICT WB at "R3 freeze 0:10" with "−95 at freeze 0:10, source unknown", and Jimmy's kill still in the feed.
    SA = 'SK_vs_AGAiN_ArbaletEU-0912051316-de_train.dem'
    ctx10 = b.new_context(viewport={'width': 1512, 'height': 982}); pg10 = ctx10.new_page()
    pg10.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    errs10 = []; pg10.on('pageerror', lambda e: errs10.append(str(e).split('\n')[0]))
    try:
        if SA not in names: raise Exception(f'{SA} not found in HALF_LIFE_DIR or DEMO_DIRS')
        pg10.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg10.set_input_files('#fFolder', HL)
        pg10.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        JS10 = lambda c: pg10.evaluate('(c) => __v(c)', c)
        JS10(f"loadDemoFile(files.demos.find((f) => f.name === {SA!r}))")
        pg10.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name && M.bursts)")', timeout=120000)
        pg10.wait_for_function('__v("!M.seenPending && !D.kills.concat(M.twins || []).some((k) => (typeof seenCand === \'function\' ? seenCand(k) : k.wb) && k.seenPx == null)")', timeout=120000); pg10.wait_for_timeout(500)
        JS10("closeSummary()")
        n = JS10('M.tnames.slice()')
        check('SK vs AGAiN, Arbalet Cup Europe 2009: the header reads AGAiN and SK Gaming ("AGAiN ArbaletEU" up to 0.26.24)', sorted(n) == ['AGAiN', 'SK Gaming'], str(n))
        k = JS10(r"""(() => { const k = D.kills.find((x) => /face/.test(nameAt(x.killer, x.t)) && /taz/.test(nameAt(x.victim, x.t)) && Math.abs(x.t - D.start - 850.64) < 0.2);
          const r = M.rounds.find((x) => x.n === k.round), div = document.createElement('div'); div.innerHTML = killDetailsHtml(k);
          return { t: k.t, restart: (M.skipRestart || []).some((s) => Math.abs(s - k.t) < 0.06), skip: M.skipT.some((s) => Math.abs(s - k.t) <= 0.3), row: `R${r.ln} ${killClock(k.t)}`, wb: !!k.wb, listed: M.wbs.includes(k), details: div.textContent.replace(/\s+/g, ' ').trim() }; })()""")
        check('the jump from R3 0:14 into R4\'s freeze time at demo 14:10: a skip across a restart; face\'s kill on taz no wallbang, out of the Wallbangs list, reading R3 0:14 (up to 0.26.24 no skip, STRICT WB at R3 freeze 0:10)',
              k['restart'] and k['skip'] and not k['wb'] and not k['listed'] and k['row'] == 'R3 0:14', str({x: k[x] for x in k if x != 'details'}))
        check('its kill details: "−27 at 0:14, source unknown" and the killing bullet "the recording skips here" (up to 0.26.24 "−95 at freeze 0:10" and through a wall)',
              '−27 at 0:14, source unknown' in k['details'] and 'the recording skips here' in k['details'] and '−95' not in k['details'], k['details'])
        JS10(f"seek({k['t']} - 0.5)"); pg10.wait_for_timeout(400)
        check('"Recording skips here" shows half a second before it', JS10("!$('skipnote').hidden"), '')
        f = JS10(r"""(() => { const r5 = M.rounds.find((x) => x.live && x.ln === 5), at = (t) => { seek(t); lastFeedKey = 'none'; updateFeed(); return [...$('feed').children].map((d) => d.textContent.replace(/\s+/g, ' ').trim()); };
          const out = { inR5: at(r5.start + 1), before: at(r5.start - 0.5) }; out.again = at(r5.start + 1); return out; })()""")
        jim = lambda xs: any('Jimmy' in x and 'kubenB' in x for x in xs)
        check("the kill feed: Jimmy's kill on kubenB (R4 1:15) gone at R5 freeze 0:09, there half a second before R5's start, gone again after (still there at R5 freeze 0:09 up to 0.26.24)",
              not jim(f['inR5']) and jim(f['before']) and not jim(f['again']), str(f))
        check('no page error on the SK vs AGAiN checks', not errs10, '; '.join(errs10[:3]))
    except Exception as e:
        check('SK vs AGAiN: team names, the skip into R4, kill details on it, the kill feed', False, str(e).split('\n')[0])
    ctx10.close()

    # SK vs EYESports, Inferno, Arbalet Cup Europe 2009 (0.26.26; Sujan, 9 Nov 2026), with its map: ED1KASDDSA's AWP kill on
    # face at R24 1:22 has no fire event (he switched to the flashbang in the same snapshot), and face had 100 HP, where one
    # AWP body hit through the concrete does 71: the one-bullet rule takes it out of the wallbangs. walle on XEK (R26 1:33)
    # and RobbaN on ED1KASDDSA (R28 1:04), AK-47 sprays through one wall, stay STRICT WB (Sujan, 9 Nov 2026). Up to 0.26.25
    # the kill on face read STRICT WB, and the reader kept no blood points.
    SE = 'SK_vs_EYESports_ArbaletEU-0912051420-de_inferno.dem'
    ctx11 = b.new_context(viewport={'width': 1512, 'height': 982}); pg11 = ctx11.new_page()
    pg11.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    errs11 = []; pg11.on('pageerror', lambda e: errs11.append(str(e).split('\n')[0]))
    try:
        if SE not in names: raise Exception(f'{SE} not found in HALF_LIFE_DIR or DEMO_DIRS')
        pg11.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg11.set_input_files('#fFolder', HL)
        pg11.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        JS11 = lambda c: pg11.evaluate('(c) => __v(c)', c)
        JS11(f"loadDemoFile(files.demos.find((f) => f.name === {SE!r}))")
        pg11.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name && M.bursts)")', timeout=120000)
        pg11.wait_for_function('__v("!M.seenPending && !D.kills.concat(M.twins || []).some((k) => (typeof seenCand === \'function\' ? seenCand(k) : k.wb) && k.seenPx == null)")', timeout=120000); pg11.wait_for_timeout(500)
        w = JS11(r"""(() => { closeSummary(); const lnOf = (k) => { const r = M.rounds.find((x) => x.n === k.round); return r ? r.ln : null; };
          const find = (kn, vn, w, ln) => D.kills.find((k) => k.weapon === w && lnOf(k) === ln && new RegExp(kn).test(nameAt(k.killer, k.t)) && new RegExp(vn).test(nameAt(k.victim, k.t)));
          const st = (k) => k ? { at: `R${lnOf(k)} ${killClock(k.t)}`, wb: k.wb ? (k.wb.loose ? 'loose' : 'strict') : null, listed: M.wbs.includes(k) } : null;
          const face = find('ED1KAS', 'face', 'awp', 24), sh = D.shots || [];
          let shots = 0; for (let i = 0; i < sh.length; i += 4) if (sh[i + 1] === face.killer && Math.abs(sh[i] - face.t) < 1) shots++;
          return { face: Object.assign(st(face), { shotsNear: shots, tooMuch: tooMuchDamage(face) }), xek: st(find('walle', 'XEK', 'ak47', 26)), ed1k: st(find('RobbaN', 'ED1KAS', 'ak47', 28)), hitPoints: (D.hitPoints || []).length / 5 }; })()""")
        check("SK vs EYESports, Arbalet Cup Europe 2009: ED1KASDDSA's AWP on face, R24 1:22, no shot recorded, 100 HP: one bullet can't do it through a wall, so no wallbang and out of the Wallbangs list (STRICT WB up to 0.26.25)",
              w['face']['at'] == 'R24 1:22' and w['face']['shotsNear'] == 0 and w['face']['tooMuch'] and w['face']['wb'] is None and not w['face']['listed'], str(w['face']))
        check('walle on XEK (R26 1:33) and RobbaN on ED1KASDDSA (R28 1:04), AK-47 through one wall: still STRICT WB and listed',
              all(x and x['wb'] == 'strict' and x['listed'] for x in (w['xek'], w['ed1k'])), str({'xek': w['xek'], 'ed1k': w['ed1k']}))
        check('the blood points and helmet sparks read: 400 in the file (none kept up to 0.26.25)', w['hitPoints'] == 400, str(w['hitPoints']))
        check('no page error on the SK vs EYESports checks', not errs11, '; '.join(errs11[:3]))
    except Exception as e:
        check("SK vs EYESports: ED1KASDDSA's AWP on face, the one-bullet rule", False, str(e).split('\n')[0])
    ctx11.close()

    # The shot feedback (0.26.27; Sujan, 8 and 9 Nov 2026), SK vs Na`Vi, Train, DreamHack Winter 2011, with its map and the
    # sprites from the Half-Life folder (cstrike/sprites/muzzleflash1-3.spr, valve/sprites/blood*.spr): each moment is set
    # paused 0.004 s after a fire event (the 3D view's own time), and read from what the frame drew. Up to 0.26.26 none of
    # it exists (no FX).
    SN = 'sk-vs-navi-dhwinter2011-1111261019-de_train.dem'
    ctx12 = b.new_context(viewport={'width': 1512, 'height': 982}); pg12 = ctx12.new_page()
    pg12.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    errs12 = []; pg12.on('pageerror', lambda e: errs12.append(str(e).split('\n')[0]))
    try:
        if SN not in names: raise Exception(f'{SN} not found in HALF_LIFE_DIR or DEMO_DIRS')
        pg12.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg12.set_input_files('#fFolder', HL)
        pg12.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        JS12 = lambda c: pg12.evaluate('(c) => __v(c)', c)
        JS12(f"loadDemoFile(files.demos.find((f) => f.name === {SN!r}))")
        pg12.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name && M.bursts)")', timeout=120000)
        JS12("closeSummary(); playing = false; opts.lines = false; setView('3d')")
        pg12.wait_for_function('__v("typeof FX !== \'undefined\' && FX.ready")', timeout=30000)
        # a moment: who, which camera, the fire event's time; then what fx drew for that player (and the shells)
        def at(e, mode, t, dt=0.004, extra=''):
            return JS12(f"""(async () => {{ selected = {e}; setCam({mode!r}, true); {extra} T = {t} + {dt} + LAG3;
              await new Promise((r) => setTimeout(r, 450)); const s0 = Date.now();
              while (Math.abs((FX.last.t3 ?? -1) - (T - LAG3)) > 1e-6 && Date.now() - s0 < 3000) await new Promise((r) => setTimeout(r, 15));
              const out = {{ flash: [], view: [], shells: 0, puffs: [] }};
              R3.dyn.traverse((o) => {{ const f = o.userData && o.userData.fx; if (!f || !o.visible || (o.parent && !o.parent.visible)) return;
                if (f.kind === 'flash' && f.e === {e}) out.flash.push({{ sprite: f.sprite, scale: +f.scale.toFixed(2), from: f.from, p: [o.position.x, o.position.y, o.position.z] }});
                if (f.kind === 'shell') out.shells++; if (f.kind === 'puff') out.puffs.push(f.i); }});
              if (VM && VM.scene) VM.scene.traverse((o) => {{ const f = o.userData && o.userData.fx; if (f && o.visible && f.kind === 'flash') out.view.push({{ sprite: f.sprite, scale: +f.scale.toFixed(2), p: [o.position.x, o.position.y, o.position.z] }}); }});
              // where the gun's own attachment is now: the p_ model's first, else the player model's
              const r = R3.rigs['p' + {e}], w = R3.rigs['w' + {e}];
              if (r && r.g.visible) {{ const wa = w && w.g.visible ? mdlAtts(w.M.mdl) : []; const q = wa.length ? attWorld(w, wa[0]) : attWorld(r, mdlAtts(r.M.mdl)[0]); out.att = [q.x, q.y, q.z]; out.pAtts = wa.length; }}
              if (VM && VM.rig && cam3.mode === 'eyes') {{ const q = attWorld(VM.rig, mdlAtts(VM.rig.M.mdl)[0]); out.vatt = [q.x, q.y, q.z]; }}
              return out; }})()""")
        near = lambda a, b, d=1.5: a is not None and b is not None and sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5 <= d
        z = at(11, 'chase', 933.024)
        check("the gun flash from behind: Zeus's AK-47, R5 C4 0:17, at the p_ model's muzzle (attachment 0), muzzleflash1 at 0.4 (the player model's \"40\")",
              len(z['flash']) == 1 and z['flash'][0]['sprite'] == 'muzzleflash1' and z['flash'][0]['scale'] == 0.4 and z['flash'][0]['from'] == 'p_ model' and near(z['flash'][0]['p'], z.get('att')), str(z['flash']) + ' att ' + str(z.get('att')))
        z2 = at(11, 'chase', 933.024, 0.05)
        check('one frame only: none 0.05 s after the shot, paused', not z2['flash'], str(z2['flash']))
        z3 = at(11, 'chase', 933.024, extra="setVanilla(true);")
        JS12("setVanilla(false)")
        check('Vanilla keeps the gun flash', len(z3['flash']) == 1, str(z3['flash']))
        a = at(13, 'chase', 2663.65)
        check("markeloff's AWP from behind, R23 1:22: at the end of the barrel (p_awp.mdl's attachment 0)",
              len(a['flash']) == 1 and a['flash'][0]['from'] == 'p_ model' and near(a['flash'][0]['p'], a.get('att')), str(a['flash']))
        m = at(3, 'chase', 936.443)
        check("RobbaN's silenced M4A1 from behind, R5 C4 0:21: p_m4a1.mdl has no attachments, so it's the player model's at his right hand, mid-gun (Sujan, in the game)",
              m.get('pAtts') == 0 and len(m['flash']) == 1 and m['flash'][0]['from'] == 'player model' and near(m['flash'][0]['p'], m.get('att')), str(m['flash']) + ' ' + str(m.get('pAtts')))
        v = at(3, 'eyes', 936.443)
        check("RobbaN's silenced M4A1 in Player's eyes: the v_ model's small gun flash at the silencer, muzzleflash2 at 0.1 (its event's \"11\")",
              len(v['view']) == 1 and v['view'][0]['sprite'] == 'muzzleflash2' and v['view'][0]['scale'] == 0.1 and near(v['view'][0]['p'], v.get('vatt')), str(v['view']))
        s = at(13, 'eyes', 1457.974, 0.104)
        check("markeloff's AWP from the scope, R10 1:16, in Player's eyes 0.1 s after (the scope down, the gun back): no gun flash", not s['view'], str(s['view']))
        sh = at(8, 'eyes', 758.541)
        side = JS12("""(() => { const E = { e: 8, own: false, now: 758.545 }; return fxShellsOf(E, 758.545 - 2.5, 758.545).map((x) => { const st = playerState(8, x.t), y = st.yaw * Math.PI / 180; return +(x.v[0] * Math.sin(y) - x.v[1] * Math.cos(y)).toFixed(1); }); })()""")
        shb = at(8, 'chase', 758.541)
        check("starix's AK-47 spray, R3 1:12: shells in Player's eyes, each thrown to his left; none from behind",
              sh['shells'] >= 3 and side and all(x < 0 for x in side) and shb['shells'] == 0, f"eyes {sh['shells']}, sideways speed {side[:6]}, behind {shb['shells']}")
        bl = JS12("""(async () => { const r = M.liveR.find((x) => x.ln === 8), H = D.hitPoints, want = [];
          for (let i = 0; i < H.length / 5; i++) if (H[i * 5] >= r.start && H[i * 5] <= r.end && H[i * 5 + 4] >= 0) want.push(i);
          setCam('free', true, true); let shown = 0;
          // each point: until the frame for that moment is drawn (FX.last.t3, the 3D view's time of the last frame), as a
          // frame in headless software rendering can take longer than any fixed wait
          const drawn = async (t) => { const s0 = Date.now(); await new Promise((res) => setTimeout(res, 20)); while (Math.abs((FX.last.t3 ?? -1) - t) > 1e-6 && Date.now() - s0 < 3000) await new Promise((res) => setTimeout(res, 15)); };
          for (const i of want) { T = H[i * 5] + 0.01 + LAG3; await drawn(T - LAG3); let ok = false; R3.dyn.traverse((o) => { if (o.visible && o.userData.fx && o.userData.fx.kind === 'puff' && o.userData.fx.i === i) ok = true; }); if (ok) shown++; }
          let all = 0; for (let i = 0; i < H.length / 5; i++) if (H[i * 5 + 4] >= 0) all++;
          return { want: want.length, shown, all }; })()""")
        check('a blood puff at every blood point the server sent in R8 (TE_BLOODSPRITE), 552 in the file', bl['want'] > 0 and bl['shown'] == bl['want'] and bl['all'] == 552, str(bl))
        fe = JS12("ERRLOG.filter((x) => /frame loop/.test(x))")
        check('no page error on the shot feedback checks, none caught in the frame loop', not errs12 and not fe, '; '.join(errs12[:3]) + ' ' + str(fe[:3]))
    except Exception as e:
        check("the shot feedback: the gun flash, shells and blood puffs", False, str(e).split('\n')[0])
    ctx12.close()

    # Team Belgium vs France, Tuscan, ClanBase NationsCup XII, R21 0:39, FLEX0R's AWP on R!Go- (0.27.4; Sujan, 20 Nov 2026), with
    # its map: kill details' Jump to this kill pauses on the shot itself in 3D (the kill plus the 0.03 s, plus LAG3), where R!Go-
    # is behind the crate (up to 0.27.3 0.03 s after the kill only, the 3D view 0.07 s before the shot, R!Go- in the open);
    # in 2D the 0.03 s alone; the name bar reads FLEX0R (88), his health at the moment itself (100 up to 0.27.3, the 3D
    # view's time). R!Go-'s AK-47 hit him through the crate in the kill's own snapshot.
    BF = '37.49.1056874-0902051946-de_tuscan.dem'
    ctx14 = b.new_context(viewport={'width': 1512, 'height': 982}); pg14 = ctx14.new_page()
    pg14.route('**/three.min.js', lambda r: r.fulfill(path=os.environ.get('THREE_JS', os.path.join(here, '..', 'src', 'vendor', 'three.min.js')), content_type='application/javascript'))
    errs14 = []; pg14.on('pageerror', lambda e: errs14.append(str(e).split('\n')[0]))
    try:
        if BF not in names: raise Exception(f'{BF} not found in HALF_LIFE_DIR or DEMO_DIRS')
        pg14.goto(f'http://127.0.0.1:{srv.server_port}/{os.path.basename(hooked)}')
        pg14.set_input_files('#fFolder', HL)
        pg14.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
        JS14 = lambda c: pg14.evaluate('(c) => __v(c)', c)
        JS14(f"loadDemoFile(files.demos.find((f) => f.name === {BF!r}))")
        pg14.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name && M.bursts)")', timeout=120000)
        pg14.wait_for_function('__v("!M.seenPending && !D.kills.concat(M.twins || []).some((k) => (typeof seenCand === \'function\' ? seenCand(k) : k.wb) && k.seenPx == null)")', timeout=120000); pg14.wait_for_timeout(500)
        jump = lambda view: JS14(r"""(async () => { closeSummary(); setView('%s', false); const w = (ms) => new Promise((r) => setTimeout(r, ms));
          const k = D.kills.find((x) => { const r = M.rounds.find((y) => y.n === x.round); return r && r.ln === 21 && killClock(x.t) === '0:39' && /FLEX0R/.test(nameAt(x.killer, x.t)); });
          T = k.t - 2; playing = false; pickedKill = k; tab = 'kills'; renderPane(); await w(300);
          const bs = [...document.querySelectorAll('.kdet .kb')], kb = bs[bs.length - 1]; kb.click(); await w(700);
          // the name bar, or since 0.28.0 the spectator bars' bottom line while they're up (following a player in 3D)
          const bar = !$('pov').hidden ? $('pov').innerText.replace(/\s+/g, ' ').trim() : typeof HUDB !== 'undefined' && HUDB.on ? HUDB.bottom : null;
          return { title: kb.title, dt: +(T - k.t).toFixed(3), lag: LAG3, bar, wb: k.wb ? (k.wb.loose ? 'loose' : 'strict') : null }; })()""" % view)
        j3 = jump('3d')
        check('Team Belgium vs France, Tuscan, R21 0:39: FLEX0R on R!Go- reads Wallbang, as Sujan saw it', j3['wb'] == 'strict', str(j3))
        check("Jump to this kill in 3D: paused 0.03 s plus the 3D view's 0.1 s after the kill, so the 3D picture is the shot itself (0.03 s after only, up to 0.27.3)",
              j3['title'] == 'Jump to this kill' and abs(j3['dt'] - 0.03 - j3['lag']) < 0.002, str(j3))
        check('the name bar (the spectator bars since 0.28.0) reads FLEX0R (88), his health at the moment itself (100 up to 0.27.3)', j3['bar'] is not None and 'FLEX0R (88)' in j3['bar'], str(j3['bar']))
        j2 = jump('2d')
        check('Jump to this kill in 2D: 0.03 s after the kill, the 2D map drawing the moment itself', abs(j2['dt'] - 0.03) < 0.002, str(j2))
        check('no page error on the Team Belgium vs France checks', not errs14, '; '.join(errs14[:3]))
    except Exception as e:
        check('Team Belgium vs France: Jump to this kill and the name bar', False, str(e).split('\n')[0])
    ctx14.close()
    b.close()
print(f'{len(fails)} failed' if fails else 'all passed')
sys.exit(1 if fails else 0)
