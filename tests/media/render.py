"""Renders the launch video's frames, one segment at a time (docs/launch-video-storyboard.md).

Usage: python3 render.py SEGMENT OUTDIR
  SEGMENT: main (shots 1a to 3), wallbang (shots 4 and 5), end (shots 6a and 6b), or trial: shots 1a to 2 played
           without saving a frame, then the first 3 s of shot 3 (the Eyes click) saved, to check the clock, the
           cursor, the ripple and the zooms before the full render
  OUTDIR:  gets f00000.jpg, f00001.jpg, ... (2880x1620) and log.json, which compose.py reads: each frame's demo time,
           the zooms, captions, key badges, frozen frames and crossfades, in the segment's frame numbers, and the
           check of every click
Settings: HALF_LIFE_DIR, DEMO_DIRS, CHROME as for tests/harness.py (stage.py). KILL=R14 puts shots 4 and 5 on R14 0:36,
Zeus on KUBEN, in place of R21 1:11, Zeus on 742 (Sujan, 21 Dec 2026: if his game says R21 is wrong); shot 5's
camera was framed on R21 and would need framing again.

Nothing is recorded live: the page's clock moves 1/30 s per frame (overlay.js), so the frames don't depend on how
fast the software 3D draws. The cursor and its click ripple are drawn by overlay.js in the test copy only; each click
is also a real mouse click at the same spot, so the page reacts as it would to a person. Where a click moves the
button it lands on (the spectator bars push the camera buttons down), the cursor and the ripple move with it, and
the render stops if a click's ripple ends off its button (Sujan, 21 Dec 2026).
"""
import json, math, os, sys, time
import stage
from playwright.sync_api import sync_playwright

FPS = 30
v = stage.v
ZEUS = "(() => { for (const e in D.slots) if (/Zeus/.test(nameAt(+e, T))) return +e; })()"
KILLS = {'R21': '742', 'R14': 'KUBEN'}
KILL = os.environ.get('KILL', 'R21')
K = f"D.kills.find((k) => k.wb && !k.wb.loose && /Zeus/.test(nameAt(k.killer, k.t)) && /^{KILLS[KILL]}/.test(nameAt(k.victim, k.t)))"
EYES, FREE, BEHIND = '#cam3 [data-c="eyes"]', '#cam3 [data-c="free"]', '#cam3 [data-c="chase"]'
# shot 5's camera, from the shooter's eye: behind him, to his left, up, and the point it looks at as a part of the way
# to the victim (Sujan chose it from stills, 21 Dec 2026); where that frame puts the middle of the line, in page pixels
SHOT5_CAM, SHOT5_LINE = (250, 150, 160, 0.28), (562, 397)


class Done(Exception):
    """the trial's frames are all taken"""


class Rec:
    """the frames of one segment, and the log compose.py needs"""

    def __init__(self, pg, out, keep=True):
        self.pg, self.out, self.n, self.keep, self.limit, self.trial = pg, out, 0, keep, None, False
        self.cx, self.cy = 1100.0, 700.0
        self.follows, self.checks = [], []
        self.log = {'fps': FPS, 'scale': 2, 'frames': [], 'keys': [], 'zooms': [], 'captions': [], 'freezes': [], 'fades': []}
        os.makedirs(out, exist_ok=True)

    # frames

    def frame(self, ms=1000 / FPS):
        if self.keep and self.limit is not None and self.n >= self.limit:
            raise Done()
        v(self.pg, f'__vclock.step({ms})')
        self._follow()
        if not self.keep:
            return
        self.pg.screenshot(path=os.path.join(self.out, f'f{self.n:05d}.jpg'), type='jpeg', quality=92)
        self.log['frames'].append(round(v(self.pg, 'D ? T : -1'), 4))
        if self.n % FPS == 0 and not stage.no_private_paths(self.pg):
            raise SystemExit(f'render: a path with the user name is on screen at frame {self.n}')
        self.n += 1

    def hold(self, sec, ms=1000 / FPS):
        for _ in range(max(1, round(sec * FPS))):
            self.frame(ms)

    def hold_until(self, js, max_sec=60, ms=1000 / FPS):
        n = 0
        while not v(self.pg, js):
            self.frame(ms)
            n += 1
            if n > max_sec * FPS:
                raise SystemExit(f'render: waited {max_sec} s for {js}')

    # where things are

    def bbox(self, sel):
        loc = self.pg.locator(sel)
        if loc.count() == 0 or not loc.first.is_visible():
            return None
        return loc.first.bounding_box()

    def box(self, sel):
        b = self.bbox(sel)
        if not b:
            raise SystemExit(f'render: {sel} is not on screen')
        return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2

    def on(self, b):
        return b['x'] - 1 <= self.cx <= b['x'] + b['width'] + 1 and b['y'] - 1 <= self.cy <= b['y'] + b['height'] + 1

    # the cursor

    def move(self, x, y, sec=None, during=None):
        """the cursor glides to (x, y) in page pixels, eased in and out; the real mouse follows it"""
        self.settle_all()
        x0, y0 = self.cx, self.cy
        d = math.hypot(x - x0, y - y0)
        sec = sec if sec is not None else min(1.0, 0.35 + d / 1600)
        n = max(1, round(sec * FPS))
        for i in range(1, n + 1):
            a = i / n
            e = a * a * (3 - 2 * a)
            # a slight arc, as a hand moves
            ox, oy = -(y - y0) * 0.06 * math.sin(math.pi * a), (x - x0) * 0.06 * math.sin(math.pi * a)
            self.cx, self.cy = x0 + (x - x0) * e + ox, y0 + (y - y0) * e + oy
            self.pg.mouse.move(self.cx, self.cy)
            v(self.pg, f'__cursor.move({self.cx:.2f}, {self.cy:.2f}); 0')
            if during:
                during(a)
            self.frame()

    def to(self, sel, sec=None, dx=0, dy=0):
        x, y = self.box(sel)
        self.move(x + dx, y + dy, sec)
        return x + dx, y + dy

    def click(self, sel, chooser=None, real=True):
        """a click where the cursor is, on sel: the ripple, and a real click (real=False: the ripple only, for an item
        of the select list overlay.js draws); chooser: files for a file chooser it opens. For the ripple's 0.4 s the
        cursor and the ripple move with sel if the click moves it, and the render stops if they end off it."""
        b = self.bbox(sel) if sel else None
        if sel and (not b or not self.on(b)):
            raise SystemExit(f'render: the cursor at {self.cx:.0f},{self.cy:.0f} is not on {sel} ({b})')
        v(self.pg, '__cursor.click(); 0')
        entry = {'frame': self.n if self.keep else None, 'sel': sel or 'the drawn select list', 'x': round(self.cx, 1), 'y': round(self.cy, 1), 'moved': [0, 0], 'after': None}
        self.checks.append(entry)
        if not real:
            entry['after'] = 'no real click'
            return
        if chooser:
            with self.pg.expect_file_chooser() as fc:
                self.pg.mouse.click(self.cx, self.cy)
            fc.value.set_files(chooser)
        else:
            self.pg.mouse.click(self.cx, self.cy)
        self.follows.append({'sel': sel, 'x': b['x'] + b['width'] / 2, 'y': b['y'] + b['height'] / 2, 'left': round(0.4 * FPS), 'entry': entry})

    def _follow(self):
        for f in list(self.follows):
            b = self.bbox(f['sel'])
            if b is None:
                f['entry']['after'] = 'gone (the click closed or left it)'
                self.follows.remove(f)
                continue
            x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
            dx, dy = x - f['x'], y - f['y']
            if abs(dx) >= 1 or abs(dy) >= 1:
                self.cx += dx; self.cy += dy
                v(self.pg, f'__cursor.shift({dx:.2f}, {dy:.2f}); 0')
                self.pg.mouse.move(self.cx, self.cy)
                f['x'], f['y'] = x, y
                f['entry']['moved'] = [round(f['entry']['moved'][0] + dx), round(f['entry']['moved'][1] + dy)]
            f['left'] -= 1
            if f['left'] <= 0:
                self._settle(f)

    def _settle(self, f):
        if f in self.follows:
            self.follows.remove(f)
        e = f['entry']
        b = self.bbox(f['sel'])
        if b is None:
            e['after'] = 'gone (the click closed or left it)'
        elif self.on(b):
            e['after'] = 'on it' + (f' (moved {e["moved"][0]},{e["moved"][1]})' if e['moved'] != [0, 0] else '')
        else:
            raise SystemExit(f'render: the click on {f["sel"]} ended off it: {e}, now {b}')

    def settle_all(self):
        for f in list(self.follows):
            self._settle(f)

    def drag_toward(self, who_js, at_t=None, sec=0.9):
        """a real drag on the 3D view from the cursor that turns the free camera to a player's chest where he is at demo
        time at_t (default: when the drag ends), as a person looks around"""
        when = at_t if at_t is not None else f'T + (playing ? {sec} * speed : 0)'
        dx, dy = v(self.pg, f"""(() => {{ const e = {who_js}, s = playerState(e, {when});
          const d = [s.x - cam3.pos[0], s.y - cam3.pos[1], s.z + 16 - cam3.pos[2]];
          const yaw = Math.atan2(d[1], d[0]) * 180 / Math.PI, pitch = -Math.atan2(d[2], Math.hypot(d[0], d[1])) * 180 / Math.PI;
          const dyaw = ((yaw - cam3.yaw + 540) % 360) - 180;
          return [-dyaw / 0.25, (pitch - cam3.pitch) / 0.25]; }})()""")
        self.settle_all()
        x0, y0 = self.cx, self.cy
        self.pg.mouse.move(x0, y0)
        self.pg.mouse.down()
        n = max(2, round(sec * FPS))
        for i in range(1, n + 1):
            a = i / n
            e = a * a * (3 - 2 * a)
            self.cx, self.cy = x0 + dx * e, y0 + dy * e
            self.pg.mouse.move(self.cx, self.cy)
            v(self.pg, f'__cursor.move({self.cx:.2f}, {self.cy:.2f}); 0')
            self.frame()
        self.pg.mouse.up()

    def wheel(self, steps, gap=0.3):
        for _ in range(steps):
            self.pg.mouse.wheel(0, -120)
            self.hold(gap)

    def glide(self, target_js, sec, during=None):
        """the free camera moves to [x, y, z, yaw, pitch] in sec, eased (shot 5, as a drag and the wheel would by hand)"""
        s = v(self.pg, '[...cam3.pos, cam3.yaw, cam3.pitch]')
        t = v(self.pg, target_js)
        dyaw = ((t[3] - s[3] + 540) % 360) - 180
        n = max(1, round(sec * FPS))
        for i in range(1, n + 1):
            a = i / n
            e = a * a * (3 - 2 * a)
            p = [s[j] + (t[j] - s[j]) * e for j in range(3)]
            v(self.pg, f'cam3.pos = {json.dumps(p)}; cam3.yaw = {s[3] + dyaw * e}; cam3.pitch = {s[4] + (t[4] - s[4]) * e}; 0')
            if during:
                during(a)
            self.frame()

    # what compose.py adds

    def key(self, k, label=None, hold=None):
        """a key press, with its badge; hold: seconds it stays down"""
        if self.keep:
            self.log['keys'].append({'frame': self.n, 'label': label or k, 'frames': round((hold or 0.7) * FPS)})
        if hold:
            self.pg.keyboard.down(k)
            self.hold(hold)
            self.pg.keyboard.up(k)
        else:
            self.pg.keyboard.press(k)

    def type(self, text, cps=8):
        for ch in text:
            self.pg.keyboard.type(ch)
            self.hold(1 / cps)

    def zoom(self, z, x=None, y=None, sec=0.6):
        """from this frame the crop eases (over sec) to zoom z centred on (x, y) in page pixels (default: the cursor)"""
        if self.keep:
            self.log['zooms'].append({'frame': self.n, 'z': z, 'x': (x if x is not None else self.cx) * 2, 'y': (y if y is not None else self.cy) * 2, 'frames': round(sec * FPS)})

    def caption(self, text, sec, over='#gl'):
        """a caption from this frame, centred on an element (default the 3D view) and just above its bottom: over the
        3D scene, clear of the game's bottom line, the view's buttons and the timeline; over=None: the page's middle"""
        if not self.keep:
            return
        x, bottom = 720.0, 690.0
        if over and self.bbox(over):
            b = self.bbox(over)
            x, bottom = b['x'] + b['width'] / 2, b['y'] + b['height'] - 98
        self.log['captions'].append({'frame': self.n, 'text': text, 'frames': round(sec * FPS), 'cx': round(x * 4 / 3), 'bottom': round(bottom * 4 / 3)})

    def freeze(self, sec):
        """the last frame is shown for sec more (compose.py repeats it)"""
        if self.keep:
            self.log['freezes'].append({'frame': self.n - 1, 'frames': round(sec * FPS)})

    def fade(self, sec=0.3):
        """the frames from here blend in from the last one over sec (compose.py), for a change the page makes at once"""
        if self.keep:
            self.log['fades'].append({'frame': self.n, 'frames': round(sec * FPS)})

    def save(self):
        self.log['click_checks'] = self.checks
        json.dump(self.log, open(os.path.join(self.out, 'log.json'), 'w'), indent=1)


def setup_3d(pg, kill_lines=None):
    """Quality high; the 3D canvas at 4/3 of a page pixel, so a 1-pixel line (kill lines) is one pixel of the
    1920x1080 video, while the page around it is drawn at 2x for sharp text in the zooms; Kill lines on or off"""
    v(pg, '$("q3").value = "high"; applyQuality(true); if (R3) { R3.renderer.setPixelRatio(4/3); resize3(); } 0')
    if kill_lines is not None:
        v(pg, f'if (!!opts.lines !== {str(kill_lines).lower()}) $("tgLines").click(); 0')


def open_demo(pg, HL):
    """the folder picked and the demo open in 3D, as a segment that starts mid-video needs it, nothing recorded"""
    pg.set_input_files('#fFolder', HL)
    pg.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
    v(pg, f'loadDemoFile(files.demos.find((f) => f.name === {json.dumps(stage.DEMO)}))')
    pg.wait_for_function('__v("!!(D && M)")', timeout=240000)
    v(pg, '__vclock.start(); closeSummary(); setView("3d"); 0')
    for _ in range(300):
        v(pg, '__vclock.step(33.3)')
        if v(pg, '!!(R3 && MAP && view3.map === MAP.name)'):
            break
        time.sleep(0.05)
    setup_3d(pg, kill_lines=False)


def freeze_end(pg, n):
    """the demo time round n (live numbering) leaves freeze time"""
    return v(pg, f"(() => {{ const r = M.rounds.find((r) => r.live && r.ln === {n}); let t = r.start; while (t < r.end && /freeze/.test(clockText(t))) t += 0.1; return t; }})()")


# Main: shots 1a to 3 (0:00 to 0:37)

def shot1a(rec, pg, HL):
    rec.cx, rec.cy = 1480.0, 880.0  # off the page, bottom right
    v(pg, f'__cursor.move({rec.cx}, {rec.cy}); 0')
    rec.caption('Pick your Half-Life folder. Nothing is uploaded.', 4.0, over=None)
    rec.hold(1.0)
    sx, sy = rec.box('#stepFolder')
    rec.zoom(1.6, sx, sy, 0.6)
    rec.hold(0.3)
    rec.to('#btnFolder', 1.4)
    rec.hold(0.25)
    rec.click('#btnFolder', chooser=HL)
    rec.hold_until('files.demos.length > 0', 20)
    rec.fade(0.3)  # the browser's own folder dialog isn't in a headless browser
    rec.hold(0.3)


def shot1b(rec, pg):
    rec.caption('Search your demos', 6.0, over=None)
    sx, sy = rec.box('#stepDemo')
    rec.zoom(1.5, sx, sy, 0.6)
    rec.to('#demoQ', 0.7)
    rec.click('#demoQ')
    rec.hold(0.3)
    rec.type('navi fx dust2')
    rec.hold(0.5)
    row = '#demoList button:has-text("1110091531")'
    if v(pg, "$('demoList').querySelectorAll('button').length") != 1:
        raise SystemExit('render: the search left more than one demo')
    rec.to(row, 0.7)
    rec.hold(0.2)
    rec.click(row)
    rec.zoom(1.0, 720, 405, 0.6)
    rec.hold_until('!!(D && M)', 60)
    v(pg, 'if (opts.lines) $("tgLines").click(); 0')  # Kill lines off until shot 5 (Sujan, 21 Dec 2026)
    rec.hold(0.8)


def shot2(rec, pg):
    rec.caption('A 2011 pro match. In 3D, in your browser.', 9.0)
    hx, hy = rec.box('#viewSeg [data-v="3d"]')
    rec.zoom(1.5, hx - 200, hy + 150, 0.6)
    rec.to('#viewSeg [data-v="3d"]', 0.8)
    rec.click('#viewSeg [data-v="3d"]')
    rec.hold_until('!!(R3 && MAP && view3.map === MAP.name)', 60)
    setup_3d(pg)
    rec.hold(0.4)
    rec.zoom(1.0, 720, 405, 0.6)
    rec.hold(0.8)
    # round 21's freeze end on the timeline, then Play, then 4x from the speed menu, so the run-out goes by fast
    # (Sujan, 21 Dec 2026: Player's eyes starts when Zeus has his rifle out and heads for the fight)
    t0 = freeze_end(pg, 21)
    rec.t_eyes = t0 + 13.0  # 1:31, his M4A1 out and running to the corner
    tx, ty = v(pg, f"(() => {{ const r = tlc.getBoundingClientRect(), [a, b] = tlRange(); return [r.left + ({t0} - a) / (b - a) * r.width, r.top + r.height * 0.7]; }})()")
    px, py = rec.box('#bPlay')
    rec.zoom(1.4, (tx + px) / 2, py - 60, 0.6)
    rec.move(tx, ty, 0.9)
    rec.click('#tlc')
    v(pg, f'seek({t0}); 0')  # a timeline pixel is 2.5 s of the match: the round's own start, as the click meant
    rec.hold(0.4)
    rec.to('#bPlay', 0.6)
    rec.click('#bPlay')
    rec.hold(0.35)
    rec.to('#bSpeed', 0.45)
    rec.click('#bSpeed')
    rec.hold(0.3)
    rec.to('#speeds button:nth-child(5)', 0.35)
    rec.click('#speeds button:nth-child(5)')
    if v(pg, 'speed') != 4:
        raise SystemExit('render: the speed is not 4x')
    rec.hold(0.2)
    rec.zoom(1.0, 720, 405, 0.6)
    # a look toward Zeus while they run (to where he is at the Eyes click, so Player's eyes follows him), and the wheel
    # flies the camera in on him
    rec.move(560, 380, 0.5)
    rec.drag_toward(ZEUS, at_t=rec.t_eyes, sec=0.8)
    rec.wheel(2)
    rec.hold_until(f'T >= {rec.t_eyes - 1.1 - 4 * 1.15}')  # the two clicks back to 1x take about 1.15 s at 4x
    rec.to('#bSpeed', 0.5)
    rec.click('#bSpeed')
    rec.hold(0.25)
    rec.to('#speeds button:nth-child(3)', 0.35)
    rec.click('#speeds button:nth-child(3)')
    if v(pg, 'speed') != 1:
        raise SystemExit('render: the speed is not 1x')
    rec.hold_until(f'T >= {rec.t_eyes - 1.1}')


def shot3(rec, pg):
    if rec.trial:
        rec.keep, rec.limit = True, 90
    ex, ey = rec.box(EYES)
    rec.zoom(1.6, ex + 120, ey + 60, 0.6)
    rec.hold(0.3)
    rec.move(ex, ey, 0.75)
    who, zeus = v(pg, 'nearestToView()'), v(pg, ZEUS)
    if who != zeus:
        raise SystemExit(f'render: the player nearest the middle of the view is {who}, not Zeus ({zeus})')
    rec.caption("Player's eyes", 6.6)
    rec.click(EYES)
    rec.hold(0.3)
    rec.zoom(1.0, 720, 405, 0.6)
    rec.move(560, 470, 0.6)
    rec.hold(5.4)
    bx, by = rec.box(BEHIND)
    rec.zoom(1.6, bx + 60, by + 60, 0.6)
    rec.hold(0.2)
    rec.move(bx, by, 0.7)
    rec.caption('Behind player', 6.0)
    rec.click(BEHIND)
    rec.hold(0.3)
    rec.zoom(1.0, 720, 405, 0.6)
    rec.move(560, 470, 0.6)
    rec.hold(4.8)


def seg_main(rec, pg, HL):
    v(pg, '__vclock.start(); 0')
    rec.hold(0.2)
    shot1a(rec, pg, HL)
    shot1b(rec, pg)
    shot2(rec, pg)
    shot3(rec, pg)


def seg_trial(rec, pg, HL):
    rec.keep, rec.trial = False, True
    try:
        seg_main(rec, pg, HL)
    except Done:
        pass


# Wallbang: shots 4 and 5 (0:37 to 1:07), on their own so they can be redone on R14

def start_at(rec, pg, HL, t_js, cam):
    """a segment that starts mid-video: the demo open in 3D, the Wallbangs check finished, Zeus followed at demo time
    t_js (JS, since the kill's time is known only once the demo is open)"""
    open_demo(pg, HL)
    for _ in range(20000):
        if v(pg, 'M.seenPending === 0'):  # undefined until the check starts
            break
        v(pg, '__vclock.step(33.3)')
    else:
        raise SystemExit('render: the Wallbangs check did not finish')
    v(pg, f'selected = {ZEUS}; seek({t_js}); playing = true; setPlayIcon(); setCam("{cam}", true); renderPane(); 0')
    for _ in range(3):
        v(pg, '__vclock.step(33.3)')
    rec.cx, rec.cy = 560.0, 470.0
    v(pg, f'__cursor.move({rec.cx}, {rec.cy}); 0')


def prev_end(out, seg, default):
    """the demo time the segment before ended on, from its log beside this one"""
    p = os.path.join(os.path.dirname(os.path.abspath(out)), seg, 'log.json')
    if os.path.exists(p):
        return json.load(open(p))['frames'][-1]
    return default


def shot4(rec, pg, kt, row):
    rec.caption('Wallbangs: kills through walls, found automatically', 13.0)
    rec.zoom(1.5, 1440, 330, 0.6)
    rec.to('[data-tab="wb"]', 0.9)
    rec.click('[data-tab="wb"]')
    rec.hold(0.6)
    # the filter: its list is drawn by overlay.js where the browser draws its own, with the select's real options
    rec.to('#wbSel', 0.5)
    rec.click('#wbSel', real=False)
    items = v(pg, "[...$('wbSel').options].map((o) => o.text)")
    vals = v(pg, "[...$('wbSel').options].map((o) => o.value)")
    cur, font = v(pg, "$('wbSel').selectedIndex"), v(pg, "getComputedStyle($('wbSel')).font")
    b = rec.bbox('#wbSel')
    menu = lambda hi: v(pg, f"__cursor.menu({b['x']}, {b['y'] + b['height'] + 2}, {b['width']}, {json.dumps(items)}, {hi}, {json.dumps(font)})")
    pos = menu(cur)
    rec.hold(0.4)
    si = vals.index('strict')
    rec.move(pos[si][0], pos[si][1], 0.45, during=lambda a: menu(si) if a > 0.6 else None)
    rec.hold(0.15)
    rec.click(None, real=False)
    v(pg, "__cursor.menuHide(); $('wbSel').value = 'strict'; $('wbSel').dispatchEvent(new Event('change')); 0")
    rec.hold(0.6)
    # the row, scrolled into view with the wheel over the list if it's below it
    pane = rec.bbox('#pane')
    rb = rec.bbox(row)
    if not rb or rb['y'] + rb['height'] > pane['y'] + pane['height'] - 8:
        rec.move(pane['x'] + pane['width'] / 2, pane['y'] + pane['height'] * 0.6, 0.5)
        for _ in range(12):
            rb = rec.bbox(row)
            if rb and rb['y'] + rb['height'] <= pane['y'] + pane['height'] - 8:
                break
            rec.pg.mouse.wheel(0, 100)
            rec.hold(0.2)
    rec.to(row, 0.7)
    rec.hold(0.15)
    rec.click(row)  # three seconds before the kill in Zeus's eyes
    rec.hold(0.4)
    gx, gy = rec.box('#gl')
    rec.zoom(1.8, gx, gy, 0.8)
    rec.hold_until(f'T >= {kt} - 1.5')
    # half speed into the kill, drawn at 60 frames a second, then the frame with the WALLBANG · HS marker held 1.5 s
    rec.hold_until(f'T >= {kt} + 0.15', ms=1000 / 60)
    rec.freeze(1.5)
    rec.hold_until(f'T >= {kt} + 0.6', ms=1000 / 60)
    rec.hold(1.2)
    rec.zoom(1.0, 720, 405, 0.6)
    rec.hold(1.0)


def shot5(rec, pg, kt, row):
    """the kill again from the side: only its own kill line (Sujan, 21 Dec 2026, the test copy only), Names off"""
    v(pg, f'window.__klOnly = (k) => k === {K}; 0')
    nx, ny = rec.box('#tgNames')
    xx, _ = rec.box('#tgXray')
    rec.zoom(1.5, (nx + xx) / 2 + 100, ny - 120, 0.6)
    rec.caption('See through walls', 3.4)
    for sel in ('#tgNames', '#tgLines', '#tgXray'):
        rec.to(sel, 0.6 if sel == '#tgNames' else 0.35)
        rec.click(sel)
        rec.hold(0.3)
    if v(pg, '[!!opts.names, !!opts.lines, !!opts.xray]') != [False, True, True]:
        raise SystemExit('render: Names, Kill lines and See through walls are not off, on, on')
    rec.hold(0.3)
    rec.zoom(1.5, 1440, 330, 0.6)
    rec.to(row, 0.8)
    rec.click(row)  # back to three seconds before the kill, in Zeus's eyes
    rec.hold(0.2)
    rec.zoom(1.0, 720, 405, 0.6)
    rec.caption('Replay it from any angle', 8.0)
    rec.to(FREE, 0.5)
    rec.click(FREE)
    rec.hold(0.1)
    back, side, up, f = SHOT5_CAM
    target = f"""(() => {{ const k = {K}, e = k.wb.eye, d = [k.vpos[0] - e[0], k.vpos[1] - e[1]], L = Math.hypot(d[0], d[1]);
      const u = [d[0] / L, d[1] / L], n = [-u[1], u[0]];
      const p = [e[0] - u[0] * {back} + n[0] * {side}, e[1] - u[1] * {back} + n[1] * {side}, e[2] + {up}];
      const g = [e[0] + d[0] * {f}, e[1] + d[1] * {f}, e[2] + 4], q = [g[0] - p[0], g[1] - p[1], g[2] - p[2]];
      return [...p, Math.atan2(q[1], q[0]) * 180 / Math.PI, -Math.atan2(q[2], Math.hypot(q[0], q[1])) * 180 / Math.PI]; }})()"""
    x0, y0 = rec.cx, rec.cy
    def off(a):  # the cursor leaves the view while the camera moves
        e = a * a * (3 - 2 * a)
        rec.cx, rec.cy = x0 + (1250 - x0) * e, y0 + (620 - y0) * e
        rec.pg.mouse.move(rec.cx, rec.cy)
        v(pg, f'__cursor.move({rec.cx:.2f}, {rec.cy:.2f}); 0')
    rec.settle_all()
    rec.glide(target, 1.2, during=off)
    if v(pg, f'T >= {kt} - 0.5'):
        raise SystemExit('render: the camera reached the angle too late for the kill')
    rec.hold_until(f'T >= {kt} - 0.4')
    rec.zoom(1.3, *SHOT5_LINE, 0.8)
    rec.hold_until(f'T >= {kt} + 1.6')
    rec.zoom(1.0, 720, 405, 0.6)
    rec.hold(1.5)


def seg_wallbang(rec, pg, HL):
    t = prev_end(rec.out, 'main', None)
    start_at(rec, pg, HL, t if t else f'({K}).t - 5.5', 'chase')
    kt = v(pg, f'({K}).t')
    ki = v(pg, f'D.kills.indexOf({K})')
    row = f'[data-wb][data-ki="{ki}"]'
    shot4(rec, pg, kt, row)
    shot5(rec, pg, kt, row)


# End: shots 6a and 6b (1:07 to 1:22)

def seg_end(rec, pg, HL):
    t = prev_end(rec.out, 'wallbang', None)
    start_at(rec, pg, HL, t if t else f'({K}).t + 3.4', 'free')
    back, side, up, f = SHOT5_CAM
    v(pg, f"""(() => {{ if (opts.names) $('tgNames').click(); if (!opts.lines) $('tgLines').click(); if (!opts.xray) $('tgXray').click();
      const k = {K}, e = k.wb.eye, d = [k.vpos[0] - e[0], k.vpos[1] - e[1]], L = Math.hypot(d[0], d[1]);
      const u = [d[0] / L, d[1] / L], n = [-u[1], u[0]];
      const p = [e[0] - u[0] * {back} + n[0] * {side}, e[1] - u[1] * {back} + n[1] * {side}, e[2] + {up}];
      const g = [e[0] + d[0] * {f}, e[1] + d[1] * {f}, e[2] + 4], q = [g[0] - p[0], g[1] - p[1], g[2] - p[2]];
      cam3.pos = p; cam3.yaw = Math.atan2(q[1], q[0]) * 180 / Math.PI; cam3.pitch = -Math.atan2(q[2], Math.hypot(q[0], q[1])) * 180 / Math.PI; }})()""")
    for _ in range(2):
        v(pg, '__vclock.step(33.3)')
    # 6a: the scoreboard, Tab held
    rec.caption('Hold Tab for the scoreboard', 5.0)
    rec.hold(0.5)
    rec.log['keys'].append({'frame': rec.n, 'label': 'Tab', 'frames': round(3.6 * FPS)})
    pg.keyboard.down('Tab')
    rec.hold(0.1)
    sx, sy = rec.box('#sb')
    rec.zoom(1.2, sx, sy, 0.5)
    rec.hold(3.0)
    rec.zoom(1.0, 720, 405, 0.5)
    rec.hold(0.4)
    pg.keyboard.up('Tab')
    rec.hold(0.6)
    # 6b: the overview with the radar, then Theatre mode
    fx, fy = rec.box('#tgFit')
    rec.zoom(1.5, fx + 80, fy - 150, 0.6)
    rec.to('#tgFit', 0.9)
    rec.click('#tgFit')
    rec.hold(0.8)
    rec.to('#bVset', 0.45)
    rec.click('#bVset')
    rec.hold(0.5)
    rec.to('label:has(#radar3)', 0.5)
    rec.click('label:has(#radar3)')
    rec.hold(0.6)
    gx, gy = rec.box('#gl')
    rec.move(gx + 120, gy - 60, 0.6)
    rec.click('#gl')  # outside the menu: it only closes it
    rec.hold(0.3)
    rec.zoom(1.0, 720, 405, 0.7)
    rec.hold(0.7)
    rec.move(1250, 620, 0.5)
    rec.key('t', label='T')
    rec.hold(3.6)


SEGMENTS = {'main': seg_main, 'wallbang': seg_wallbang, 'end': seg_end, 'trial': seg_trial}


def main():
    seg, out = sys.argv[1], sys.argv[2]
    HL = stage.tidy_folder()
    url, _ = stage.page_copy()
    t0 = time.time()
    with sync_playwright() as p:
        b, pg, errs = stage.open_page(p, url, scale=2)
        rec = Rec(pg, out)
        SEGMENTS[seg](rec, pg, HL)
        rec.settle_all()
        if not stage.no_private_paths(pg):
            raise SystemExit('render: a path with the user name is on screen')
        rec.save()
        b.close()
    for c in rec.checks:
        print(f"click {c['sel']}: {c['after']}", file=sys.stderr)
    print(json.dumps({'segment': seg, 'frames': rec.n, 'seconds': round(time.time() - t0, 1), 'clicks': len(rec.checks), 'errors': errs[:10]}))


if __name__ == '__main__':
    main()
