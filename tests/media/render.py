"""Renders the launch video's frames, one segment at a time (docs/launch-video-storyboard.md).

Usage: python3 render.py SEGMENT OUTDIR
  SEGMENT: trial (3 s of shot 3, to check the clock, the cursor and the zooms), main (shots 1a to 3), wallbang (shots 4
           and 5, on R21 1:11 or, with KILL='R14 0:36', on R14), end (shots 6a and 6b)
  OUTDIR:  gets f00000.jpg, f00001.jpg, ... (2880x1620) and log.json, which compose.py reads: each frame's demo time,
           the clicks, keys, zooms, captions and frozen frames, in the video's frame numbers
Settings: HALF_LIFE_DIR, DEMO_DIRS, CHROME as for tests/harness.py (stage.py). KILL picks shot 4 and 5's wallbang.

Nothing is recorded live: the page's clock moves 1/30 s per frame (overlay.js), so the frames don't depend on how
fast the software 3D draws. The cursor and its click ripple are drawn by overlay.js in the test copy only; each click
is also a real mouse click at the same spot, so the page reacts as it would to a person.
"""
import json, math, os, sys, time
import stage
from playwright.sync_api import sync_playwright

FPS = 30
v = stage.v


class Rec:
    """the frames of one segment, and the log compose.py needs"""

    def __init__(self, pg, out):
        self.pg, self.out, self.n = pg, out, 0
        self.cx, self.cy = 1100.0, 700.0
        self.log = {'fps': FPS, 'scale': 2, 'frames': [], 'clicks': [], 'keys': [], 'zooms': [], 'captions': [], 'freezes': []}
        os.makedirs(out, exist_ok=True)

    def frame(self, ms=1000 / FPS):
        v(self.pg, f'__vclock.step({ms})')
        self.pg.screenshot(path=os.path.join(self.out, f'f{self.n:05d}.jpg'), type='jpeg', quality=92)
        self.log['frames'].append(round(v(self.pg, 'D ? T : -1'), 4))
        if self.n % FPS == 0 and not stage.no_private_paths(self.pg):
            raise SystemExit(f'render: a path with the user name is on screen at frame {self.n}')
        self.n += 1

    def hold(self, sec, ms=1000 / FPS):
        for _ in range(max(1, round(sec * FPS))):
            self.frame(ms)

    def box(self, sel):
        b = self.pg.locator(sel).first.bounding_box()
        if not b:
            raise SystemExit(f'render: {sel} is not on screen')
        return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2

    def move(self, x, y, sec=None, during=None):
        """the cursor glides to (x, y) in page pixels, eased in and out; the real mouse follows it"""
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

    def click(self, chooser=None):
        """a real click where the cursor is, and the ripple; chooser: files for a file chooser it opens"""
        v(self.pg, '__cursor.click(); 0')
        self.log['clicks'].append({'frame': self.n, 'x': self.cx, 'y': self.cy})
        if chooser:
            with self.pg.expect_file_chooser() as fc:
                self.pg.mouse.click(self.cx, self.cy)
            fc.value.set_files(chooser)
        else:
            self.pg.mouse.click(self.cx, self.cy)

    def key(self, k, label=None, hold=None):
        """a key press, with its badge; hold: seconds it stays down (Tab)"""
        self.log['keys'].append({'frame': self.n, 'label': label or k, 'frames': round((hold or 0.6) * FPS)})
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

    def drag_toward(self, who_js, frac=1.0, sec=0.9, record=True):
        """a real drag on the 3D view from the cursor that turns the free camera frac of the way toward a player's
        chest where he will be when the drag ends (who_js: JS giving his slot), as a person looks around; record=False:
        the frames aren't kept"""
        dx, dy = v(self.pg, f"""(() => {{ const e = {who_js}, s = playerState(e, T + (playing ? {sec} * speed : 0));
          const d = [s.x - cam3.pos[0], s.y - cam3.pos[1], s.z + 16 - cam3.pos[2]];
          const yaw = Math.atan2(d[1], d[0]) * 180 / Math.PI, pitch = -Math.atan2(d[2], Math.hypot(d[0], d[1])) * 180 / Math.PI;
          const dyaw = ((yaw - cam3.yaw + 540) % 360) - 180;
          return [-dyaw / 0.25 * {frac}, (pitch - cam3.pitch) / 0.25 * {frac}]; }})()""")
        x0, y0 = self.cx, self.cy
        self.pg.mouse.move(x0, y0); self.pg.mouse.down()
        n = max(2, round(sec * FPS))
        for i in range(1, n + 1):
            a = i / n
            e = a * a * (3 - 2 * a)
            self.cx, self.cy = x0 + dx * e, y0 + dy * e
            self.pg.mouse.move(self.cx, self.cy)
            v(self.pg, f'__cursor.move({self.cx:.2f}, {self.cy:.2f}); 0')
            if record:
                self.frame()
            else:
                v(self.pg, f'__vclock.step({1000 / FPS})')
        self.pg.mouse.up()

    def zoom(self, z, x=None, y=None, sec=0.6):
        """from this frame the crop eases (over sec) to zoom z centred on (x, y) in page pixels (default: the cursor)"""
        self.log['zooms'].append({'frame': self.n, 'z': z, 'x': (x if x is not None else self.cx) * 2, 'y': (y if y is not None else self.cy) * 2, 'frames': round(sec * FPS)})

    def caption(self, text, sec, over='#gl'):
        """a caption from this frame, centred on an element (default the 3D view) and just above its bottom: over the
        3D scene, clear of the game's bottom line, the view's buttons and the timeline; over=None: the page's middle"""
        x, bottom = 720.0, 690.0
        if over and self.pg.locator(over).first.is_visible():
            b = self.pg.locator(over).first.bounding_box()
            x, bottom = b['x'] + b['width'] / 2, b['y'] + b['height'] - 98
        self.log['captions'].append({'frame': self.n, 'text': text, 'frames': round(sec * FPS), 'cx': round(x * 4 / 3), 'bottom': round(bottom * 4 / 3)})

    def freeze(self, sec):
        """the last frame is shown for sec more (compose.py repeats it)"""
        self.log['freezes'].append({'frame': self.n - 1, 'frames': round(sec * FPS)})

    def save(self):
        json.dump(self.log, open(os.path.join(self.out, 'log.json'), 'w'), indent=1)


def open_demo(pg, HL, kill_lines=True):
    """the folder picked and the demo open in 3D, as a script would leave it before a segment that starts mid-video"""
    pg.set_input_files('#fFolder', HL)
    pg.wait_for_function('__v("files.demos.length > 0")', timeout=30000)
    v(pg, f'loadDemoFile(files.demos.find((f) => f.name === {json.dumps(stage.DEMO)}))')
    pg.wait_for_function('__v("!!(D && M && MAP && R3 && view3.map === MAP.name)")', timeout=240000)
    v(pg, 'closeSummary(); 0')
    setup_3d(pg, kill_lines)


def setup_3d(pg, kill_lines=True):
    """Quality high; the 3D canvas at 4/3 of a page pixel, so a 1-pixel line (kill lines) is one pixel of the
    1920x1080 video, while the page around it is drawn at 2x for sharp text in the zooms"""
    v(pg, f'$("q3").value = "high"; applyQuality(true); if (R3) {{ R3.renderer.setPixelRatio(4/3); resize3(); }} if (!!opts.lines !== {str(kill_lines).lower()}) $("tgLines").click(); 0')


def round_start(pg, n):
    """the demo time round n (live numbering) leaves freeze time"""
    return v(pg, f"(() => {{ const r = M.rounds.find((r) => r.live && r.ln === {n}); let t = r.start; while (t < r.end && /freeze/.test(clockText(t))) t += 0.1; return t; }})()")


def seg_trial(rec, pg, HL):
    """3 s of shot 3: round 21 in the free camera, the cursor to Eyes, the click, the zoom in and out"""
    open_demo(pg, HL, kill_lines=False)
    v(pg, '__vclock.start(); setView("3d"); 0')
    for _ in range(3): v(pg, '__vclock.step(33.3)')
    setup_3d(pg, kill_lines=False)
    t = round_start(pg, 21) + 6
    v(pg, f'seek({t}); playing = true; setPlayIcon(); $("tgFit").click(); 0')
    for _ in range(2):  # the two wheel steps of shot 2
        pg.mouse.move(560, 380); pg.mouse.wheel(0, -120)
        v(pg, '__vclock.step(33.3)')
    rec.cx, rec.cy = 560, 380
    rec.drag_toward(ZEUS, record=False)  # shot 2's look toward Zeus, so Player's eyes follows him (storyboard, shot 3)
    if v(pg, f'nearestToView() !== {ZEUS}'):
        raise SystemExit('render: Zeus is not the player nearest the middle of the view')
    v(pg, f'__cursor.move({rec.cx}, {rec.cy}); 0')
    rec.hold(0.3)
    ex, ey = rec.box('#cam3 [data-c="eyes"]')
    rec.zoom(1.6, ex + 120, ey + 60, 0.6)
    rec.move(ex, ey, 0.75)
    rec.caption("Player's eyes", 2.1)
    rec.click()
    rec.hold(0.25)
    rec.zoom(1.0, 720, 405, 0.6)
    rec.move(560, 470, 0.6)  # off the buttons, which the spectator bars push down
    rec.hold(1.0)


ZEUS = "(() => { for (const e in D.slots) if (/Zeus/.test(nameAt(+e, T))) return +e; })()"
SEGMENTS = {'trial': seg_trial}


def main():
    seg, out = sys.argv[1], sys.argv[2]
    HL = stage.tidy_folder()
    url, _ = stage.page_copy()
    t0 = time.time()
    with sync_playwright() as p:
        b, pg, errs = stage.open_page(p, url, scale=2)
        rec = Rec(pg, out)
        SEGMENTS[seg](rec, pg, HL)
        if not stage.no_private_paths(pg):
            raise SystemExit('render: a path with the user name is on screen')
        rec.save()
        b.close()
    print(json.dumps({'segment': seg, 'frames': rec.n, 'seconds': round(time.time() - t0, 1), 'per_frame': round((time.time() - t0) / max(1, rec.n), 3), 'errors': errs[:10]}))


if __name__ == '__main__':
    main()
