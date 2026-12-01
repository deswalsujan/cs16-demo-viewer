"""Every demo in DEMO_DIRS opened in two builds: each kill's tag in the Wallbangs list and the Wall damage rows, read as
ground_truth_check.py reads them (page/regress_summary.js, page/ground_truth_kills.js), then every one that differs, by demo,
round and timer (Sujan, 1 Dec 2026: "List every wallbang that changes, with demo, round and timer"; first run for 0.28.5's
crouch, tests/logs/0.28.5.md, 8: 92 demos, 184 runs, 330 s).
Usage: python3 wallbang_diff.py <old page.html> <new page.html> <out dir>; HALF_LIFE_DIR and DEMO_DIRS as for the other
tests; JOBS (default 6) runs at a time. The old page is a built index.html, e.g. git show origin/main:index.html > old.html.
Writes <out dir>/raw.json and <out dir>/diff.txt. Takes several minutes: warn Sujan first (AGENTS.md)."""
import os, sys, json, shutil, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
TESTS = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, TESTS)
import demo_dirs
old, new, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
hl, inside, outside = demo_dirs.collect()
folder = demo_dirs.stage(outside)
demos = sorted({os.path.basename(p) for p in inside + outside if p.lower().endswith('.dem')})
scripts = ','.join(os.path.join(TESTS, 'page', s) for s in ['regress_summary.js', 'ground_truth_kills.js'])
work = tempfile.mkdtemp(prefix='wallbang_diff_pages_')
def run(job):
    n, (build, page, demo) = job
    copy = os.path.join(work, f'c_{n}.html'); shutil.copy(page, copy)
    env = dict(os.environ, DEMO=demo.lower(), MAP_NEEDED='0', HALF_LIFE_DIR=folder, DEMO_DIRS='')
    try:
        p = subprocess.run([sys.executable, os.path.join(TESTS, 'harness.py'), copy, scripts], env=env, capture_output=True, text=True, timeout=600)
        o = p.stdout
    except subprocess.TimeoutExpired:
        o = ''
    res = None
    for line in o.splitlines():
        try:
            d = json.loads(line)
        except ValueError:
            continue
        if isinstance(d, dict) and 'kills' in d: res = d
    return build, demo, res, ('PAGE ERRORS:' in o)
jobs = [(b, p, d) for d in demos for b, p in (('old', old), ('new', new))]
print(f'{len(demos)} demos, {len(jobs)} runs', flush=True)
try:
    with ThreadPoolExecutor(int(os.environ.get('JOBS', 6))) as ex:
        results = list(ex.map(run, enumerate(jobs)))
finally:
    shutil.rmtree(work, ignore_errors=True)
by = {}
for b, d, r, e in results: by.setdefault(d, {})[b] = (r, e)
json.dump({d: {b: v[0] for b, v in x.items()} for d, x in by.items()}, open(os.path.join(out, 'raw.json'), 'w'))
lines, rows, skipped, errs = [], [], [], []
for d in demos:
    o, n = (by[d].get('old') or (None, 0)), (by[d].get('new') or (None, 0))
    if o[1] or n[1]: errs.append(f"{d}: page errors ({'old' if o[1] else ''} {'new' if n[1] else ''})")
    o, n = o[0], n[0]
    if not o or not n: skipped.append(f'{d}: no result'); continue
    if all(k['tag'] is None for k in o['kills']): skipped.append(f'{d}: no map'); continue
    key = lambda k: (k['round'], k['timer'], k['killer'], k['victim'], k['gun'])
    om = {}; [om.setdefault(key(k), []).append(k['tag']) for k in o['kills']]
    nm = {}; [nm.setdefault(key(k), []).append(k['tag']) for k in n['kills']]
    for k in sorted(set(om) | set(nm), key=lambda x: (x[0] or 0, x[1])):
        a, b = om.get(k, []), nm.get(k, [])
        if a != b: lines.append(f"{d} | R{k[0]} {k[1]} | {k[2]} on {k[3]}, {k[4]} | {'/'.join(map(str, a)) or 'missing'} -> {'/'.join(map(str, b)) or 'missing'}")
    rk = lambda r: (r['round'], r['timer'], r['victim'])
    orr = {rk(r): r for r in o.get('rows', [])}; nrr = {rk(r): r for r in n.get('rows', [])}
    for k in sorted(set(orr) | set(nrr), key=lambda x: (x[0] or 0, x[1])):
        a, b = orr.get(k), nrr.get(k)
        fa = f"{a['total']} HP by {a['shooter']}" if a else 'none'; fb = f"{b['total']} HP by {b['shooter']}" if b else 'none'
        if fa != fb: rows.append(f"{d} | R{k[0]} {k[1]} | Wall damage on {k[2]} | {fa} -> {fb}")
open(os.path.join(out, 'diff.txt'), 'w').write('\n'.join(['KILLS'] + lines + ['', 'WALL DAMAGE ROWS'] + rows + ['', 'SKIPPED'] + skipped + ['', 'PAGE ERRORS'] + errs) + '\n')
print(f'{len(lines)} kills and {len(rows)} Wall damage rows differ; {len(skipped)} demos skipped; {len(errs)} with page errors')
