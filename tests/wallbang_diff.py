"""Every demo in DEMO_DIRS opened in two builds: each kill's tag in the Wallbangs list and the Wall damage rows, read as
ground_truth_check.py reads them (page/regress_summary.js, page/ground_truth_kills.js), then every one that differs, by demo,
round and timer (Sujan, 1 Dec 2026: "List every wallbang that changes, with demo, round and timer"; first run for 0.28.5's
crouch, tests/logs/0.28.5.md, 8: 92 demos, 184 runs, 330 s). Kills are matched by round, killer, victim and gun since 0.28.6.
Usage: python3 wallbang_diff.py <old page.html> <new page.html> <out dir>; HALF_LIFE_DIR and DEMO_DIRS as for the other
tests; JOBS (default 6) runs at a time. The old page is a built index.html, e.g. git show origin/main:index.html > old.html.
Writes <out dir>/raw.json and <out dir>/diff.txt. Takes several minutes: warn Sujan first (AGENTS.md).
HITS=1 also runs page/hits_dump.js and lists every health drop whose shooter or cover changes (PR C, 1 Dec 2026).
OLD_RAW=<raw.json>[:old|new] takes the old build's results from an earlier run's raw.json instead of opening the old page
(half the runs), and NEW_RAW the same for the new build; with both, nothing is opened (the page arguments are then ignored)."""
import os, sys, json, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
TESTS = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, TESTS)
import demo_dirs
old, new, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
hl, inside, outside = demo_dirs.collect()
folder = demo_dirs.stage(outside)
demos = sorted({os.path.basename(p) for p in inside + outside if p.lower().endswith('.dem')})
HITS = os.environ.get('HITS') == '1'
scripts = ','.join(os.path.join(TESTS, 'page', s) for s in ['regress_summary.js', 'ground_truth_kills.js'] + (['hits_dump.js'] if HITS else []))
work = tempfile.mkdtemp(prefix='wallbang_diff_pages_')
def run(job):
    n, (build, page, demo) = job
    copy = os.path.join(work, f'c_{n}.html'); shutil.copy(page, copy)
    env = dict(os.environ, DEMO=demo.lower(), MAP_NEEDED='0', HALF_LIFE_DIR=folder, DEMO_DIRS='')
    try:
        p = subprocess.run([sys.executable, os.path.join(TESTS, 'harness.py'), copy, scripts], env=env, capture_output=True, encoding='utf-8', timeout=600)
        o = p.stdout
    except subprocess.TimeoutExpired:
        o = ''
    res, hits = None, None
    for line in o.splitlines():
        try:
            d = json.loads(line)
        except ValueError:
            continue
        if isinstance(d, dict) and 'kills' in d: res = d
        if isinstance(d, dict) and 'hits' in d: hits = d['hits']
    if res is not None and hits is not None: res['hits'] = hits
    return build, demo, res, ('PAGE ERRORS:' in o)
saved = {}
for b in ('old', 'new'):
    spec = os.environ.get(b.upper() + '_RAW')
    if spec:
        path, _, key = spec.partition(':')
        saved[b] = {d: v.get(key or b) for d, v in json.load(open(path, encoding='utf-8')).items()}
jobs = [(b, p, d) for d in demos for b, p in (('old', old), ('new', new)) if b not in saved]
print(f'{len(demos)} demos, {len(jobs)} runs', flush=True)
try:
    with ThreadPoolExecutor(int(os.environ.get('JOBS', 6))) as ex:
        results = list(ex.map(run, enumerate(jobs)))
finally:
    shutil.rmtree(work, ignore_errors=True)
by = {}
for b, d, r, e in results: by.setdefault(d, {})[b] = (r, e)
for b, x in saved.items():
    for d in demos: by.setdefault(d, {})[b] = (x.get(d), False)
json.dump({d: {b: v[0] for b, v in x.items()} for d, x in by.items()}, open(os.path.join(out, 'raw.json'), 'w', encoding='utf-8'))
lines, rows, skipped, errs, timers, hitl = [], [], [], [], [], []
for d in demos:
    o, n = (by[d].get('old') or (None, 0)), (by[d].get('new') or (None, 0))
    if o[1] or n[1]: errs.append(f"{d}: page errors ({'old' if o[1] else ''} {'new' if n[1] else ''})")
    o, n = o[0], n[0]
    if not o or not n: skipped.append(f'{d}: no result'); continue
    if all(k['tag'] is None for k in o['kills']): skipped.append(f'{d}: no map'); continue
    # a kill by round, killer, victim and gun, as ground_truth_check.py finds it (a player dies once a round), so a kill whose
    # timer moved (0.28.6: kills placed at the death) is one kill; a timer that moved shows as "0:57 -> 0:58", and a listed
    # wallbang whose tag stayed but whose timer moved is listed under TIMERS
    key = lambda k: (k['round'], k['killer'], k['victim'], k['gun'])
    om = {}; [om.setdefault(key(k), []).append(k) for k in o['kills']]
    nm = {}; [nm.setdefault(key(k), []).append(k) for k in n['kills']]
    first = lambda x: (x[0] or 0, (om.get(x) or nm.get(x))[0]['timer'] or '')
    for k in sorted(set(om) | set(nm), key=first):
        a, b = om.get(k, []), nm.get(k, [])
        ta, tb = [x['tag'] for x in a], [x['tag'] for x in b]
        ma, mb = '/'.join(x['timer'] for x in a), '/'.join(x['timer'] for x in b)
        at = ma if ma == mb or not mb else mb if not ma else f'{ma} -> {mb}'
        if ta != tb: lines.append(f"{d} | R{k[0]} {at} | {k[1]} on {k[2]}, {k[3]} | {'/'.join(map(str, ta)) or 'missing'} -> {'/'.join(map(str, tb)) or 'missing'}")
        elif ma != mb and any(t not in (None, 'none') for t in ta): timers.append(f"{d} | R{k[0]} {at} | {k[1]} on {k[2]}, {k[3]} | {'/'.join(map(str, ta))}")
    rk = lambda r: (r['round'], r['timer'], r['victim'])
    orr = {rk(r): r for r in o.get('rows', [])}; nrr = {rk(r): r for r in n.get('rows', [])}
    for k in sorted(set(orr) | set(nrr), key=lambda x: (x[0] or 0, x[1])):
        a, b = orr.get(k), nrr.get(k)
        fa = f"{a['total']} HP by {a['shooter']}" if a else 'none'; fb = f"{b['total']} HP by {b['shooter']}" if b else 'none'
        if fa != fb: rows.append(f"{d} | R{k[0]} {k[1]} | Wall damage on {k[2]} | {fa} -> {fb}")
    if HITS and o.get('hits') is not None and n.get('hits') is not None:
        # a health drop is the same drop in both builds (the readings don't change), found by victim and reading time
        hk = lambda h: (h['victim'], h['tHp'], h['dmg'])
        oh = {hk(h): h for h in o['hits']}; nh = {hk(h): h for h in n['hits']}
        say = lambda h: 'none' if not h else (f"{h['from']}{' (wall)' if h.get('wall') else ''}" if h.get('gun') else str(h['from'] or 'none'))
        for k in sorted(set(oh) | set(nh), key=lambda x: x[1]):
            a, b = oh.get(k), nh.get(k)
            if say(a) != say(b):
                h = b or a
                hitl.append(f"{d} | R{h['round']} {h['timer']} | -{h['dmg']} on {h['victim']} ({'/'.join(h['snd'] or [])}) | {say(a)} -> {say(b)}")
open(os.path.join(out, 'diff.txt'), 'w', encoding='utf-8').write('\n'.join(['KILLS'] + lines + ['', 'WALL DAMAGE ROWS'] + rows + ['', 'TIMERS (listed wallbangs, same tag, timer moved)'] + timers + ['', 'SKIPPED'] + skipped + ['', 'PAGE ERRORS'] + errs + (['', 'HITS (health drops whose shooter or cover changes)'] + hitl if HITS else [])) + '\n')
print(f'{len(lines)} kills and {len(rows)} Wall damage rows differ, {len(timers)} listed wallbangs moved timer; {len(skipped)} demos skipped; {len(errs)} with page errors' + (f'; {len(hitl)} health drops change shooter or cover' if HITS else ''))
