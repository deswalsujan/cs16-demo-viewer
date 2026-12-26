"""Set-up shared by the launch video and README GIF scripts (docs/launch-video-storyboard.md), as tests/harness.py does
it: the same settings (HALF_LIFE_DIR, DEMO_DIRS, CHROME), the same Chromium flags and the same hook (window.__v) in a
test copy of the page, plus tests/media/overlay.js (virtual clock, cursor, hidden help hint). The shipped page is
never changed.

The folder the page gets (Sujan, 21 Dec 2026): a clone of the Half-Life folder with every .dem in it moved aside, out
of the clone, and only the 8 pro demos of PRO put in its cstrike, so the demo list shows none of his own demos. The
clone is an APFS clone on macOS (a hard-link copy elsewhere, as demo_dirs.stage), made in a temporary folder and
deleted at the end; demos are moved inside that temporary folder only, never in HALF_LIFE_DIR. demo_dirs.collect() runs first, so the hold-out
guard stops this as it stops every test.
"""
import atexit, functools, http.server, os, shutil, subprocess, sys, tempfile, threading

here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(here))
import demo_dirs  # noqa: E402

REPO = os.path.abspath(os.path.join(here, '..', '..'))
DEMO = 'navi-vs-fx-sec2011-final-1110091531-de_dust2.dem'  # Na`Vi vs FX, Dust2, SEC 2011 final
# shots 4 and 5: RobbaN on ari, R7 1:26 (Sujan's pick, 21 Dec 2026), a cut from DEMO
WB_DEMO = 'SK_vs_e-STRO_WCG2008-0811082043-de_nuke.dem'  # SK vs eSTRO, Nuke, WCG 2008 semi-final
PRO = [  # the demo list in the video (Sujan, 21 Dec 2026), each with its event (tests/DEMOS.md)
    DEMO,
    'navi-vs-fx-sec2011-final-1110091449-de_train.dem',      # Na`Vi vs FX, Train, SEC 2011 final
    'sk-vs-navi-dhwinter2011-1111261019-de_train.dem',       # SK vs Na`Vi, Train, DreamHack Winter 2011
    'navi-vs-m5-dhwinter2011-1111250937-de_inferno.dem',     # Na`Vi vs Moscow 5, Inferno, DreamHack Winter 2011
    WB_DEMO,                                                 # SK vs eSTRO, Nuke, WCG 2008 (in fnatic vs Na`Vi's place)
    'FX-vs-sk-iem5-inf.dem',                                 # FX vs SK, Inferno, IEM5
    'mtw-vs-navi-eswc2010semi-real-1007031710-de_train.dem', # mTw vs Na`Vi, Train, ESWC 2010 semi-final
    'fx-vs-lions-dhw2010-bronze-1011272059-de_nuke.dem',     # FX vs Lions, Nuke, DreamHack Winter 2010
]
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
VIEWPORT = {'width': 1440, 'height': 810}  # a laptop's page, so its text reads in a video


def tidy_folder():
    """the clone described above; returns its Half-Life folder"""
    hl, inside, outside = demo_dirs.collect()  # the hold-out guard runs here
    by_name = {}
    for p in inside + outside:
        by_name.setdefault(os.path.basename(p).lower(), p)
    missing = [n for n in PRO if n.lower() not in by_name]
    if missing:
        sys.exit('stage: demos not found in HALF_LIFE_DIR or DEMO_DIRS: ' + ', '.join(missing))
    tmp = tempfile.mkdtemp(prefix='media_')
    atexit.register(shutil.rmtree, tmp, True)
    dst = os.path.join(tmp, 'Half-Life')
    if not (sys.platform == 'darwin' and subprocess.run(['cp', '-cpR', hl, dst], capture_output=True).returncode == 0):
        shutil.rmtree(dst, ignore_errors=True)
        shutil.copytree(hl, dst, copy_function=os.link)
    # every demo already in the clone (his own, in cstrike or anywhere else in it) is moved aside, out of the clone
    aside = os.path.join(tmp, 'aside')
    os.makedirs(aside)
    gone = 0
    for root, _, names in os.walk(dst):
        for n in names:
            if n.lower().endswith('.dem'):
                p = os.path.join(root, n)
                assert os.path.realpath(p).startswith(os.path.realpath(dst) + os.sep), p  # the clone only
                os.replace(p, os.path.join(aside, f'{gone:03d}_{n}'))
                gone += 1
    for n in PRO:
        src, to = by_name[n.lower()], os.path.join(dst, 'cstrike', n)
        if not (sys.platform == 'darwin' and subprocess.run(['cp', '-cp', src, to], capture_output=True).returncode == 0):
            shutil.copy2(src, to)
    left = [n for n in demo_dirs.dems(dst)]
    assert sorted(os.path.basename(p) for p in left) == sorted(PRO), left
    print(f'stage: {len(PRO)} demos in the clone ({gone} moved aside, out of the clone)', file=sys.stderr)
    return dst


def page_copy():
    """a temporary folder served over http with the test copy of index.html; returns (url, folder)"""
    html = open(os.path.join(REPO, 'index.html'), encoding='utf-8').read()
    i = html.rindex('})();')
    html = html[:i] + 'window.__v = (c) => eval(c);\n' + html[i:]
    # Kill lines for some kills only, where the render sets window.__klOnly (shot 5: the wallbang's alone; Sujan,
    # 21 Dec 2026, since markeloff's orange line on PASHA crossed the frame)
    kl = 'if (opts.lines && k.kpos && k.kpos.every(Number.isFinite)'
    assert html.count(kl) == 1, 'stage: the kill lines loop has changed'
    html = html.replace(kl, 'if (opts.lines && (!window.__klOnly || window.__klOnly(k)) && k.kpos && k.kpos.every(Number.isFinite)')
    d = tempfile.mkdtemp(prefix='media_page_')
    atexit.register(shutil.rmtree, d, True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(html)
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=d)
    h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{srv.server_port}/index.html', d


def open_page(p, url, scale=2):
    """a fresh browser (a first visit) with overlay.js in the page; returns (browser, page, errors)"""
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=ARGS)
    ctx = b.new_context(viewport=VIEWPORT, device_scale_factor=scale)
    ctx.add_init_script(path=os.path.join(here, 'overlay.js'))
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text) if m.type == 'error' else None)
    pg.goto(url)
    return b, pg, errs


def v(pg, code):
    """runs code in the page (the __v hook) and returns its value"""
    return pg.evaluate('(c) => __v(c)', code)


def no_private_paths(pg):
    """True when nothing on screen holds a path with the Mac's user name or a home folder"""
    user = os.path.basename(os.path.expanduser('~'))
    txt = pg.evaluate('document.body.innerText')
    return not any(s in txt for s in ('/Users/', '/home/', 'C:\\Users', user))
