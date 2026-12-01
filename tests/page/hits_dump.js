// Every health drop in a live round and where the hit finder put it (PR C, Sujan, 1 Dec 2026; items 6 and 7 of
// tests/logs/feedback-2026-12-01.md): the shooter, a grenade, a fall or none, through cover or not, the gun, the distance,
// and how the shooter was picked (pk: the offset used, the estimate's, whether it was to the server's mark, the next
// candidate). For tests/wallbang_diff.py with HITS=1 (the HITS section) and item 7's sample of hits through cover: those
// also carry the victim's health reading before, the shooter's fire events since (with bparam1, the M4A1's silencer) and
// every hit sound on the victim in between. Run after regress_summary.js, which waits for the map and the picture check.
(() => {
  if (!M.drops) return { hits: null };
  const nm = (e, t) => { const p = M.personAt(+e, t); return M.pl[p] ? M.pl[p].name : '?'; };
  const roundAt = (t) => { const r = M.rounds.find((x) => t >= x.start && (x.end == null || t <= x.end + 0.5)); return r && r.live ? r.ln : null; };
  const evName = (i) => String((D.events && D.events[i]) || '').toLowerCase().replace(/^.*\//, '').replace(/\.sc$/, '');
  const sname = (i) => String((D.sounds && D.sounds[i]) || '').toLowerCase().replace(/^.*\//, '').replace(/\.wav$/, '');
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const ctx = (d, th) => {
    // his reading before, in this round (100 at its start when there's none), and a window of at most 1 s before the hit
    const r = M.rounds.find((x) => d.t >= x.start && (x.end == null || d.t <= x.end + 0.5));
    let prev = r ? [r3(r.start), 100] : null;
    for (let i = 0; i < D.hp.length; i += 3) { if (D.hp[i] >= d.t - 1e-4) break; if (D.hp[i + 1] === d.e && (!r || D.hp[i] >= r.start)) prev = [r3(D.hp[i]), D.hp[i + 2]]; }
    const from = Math.max(prev ? prev[0] : -1e9, th - 1);
    const fires = [], snds = [];
    for (let i = 0; i < D.shots.length; i += 4) if (D.shots[i + 1] === d.hit.s && D.shots[i] >= from - 0.25 && D.shots[i] <= th + 0.001) fires.push([r3(D.shots[i]), evName(D.shots[i + 2]), D.shots[i + 3]]);
    for (let i = 0; i < D.snds.length; i += 10) if (D.snds[i + 2] === d.e && D.snds[i] > from - 0.4 && D.snds[i] <= d.t + 0.02 && /bhit|headshot/.test(sname(D.snds[i + 1]))) snds.push([r3(D.snds[i]), sname(D.snds[i + 1])]);
    return { prev, fires, snds, firesKept: !!M.firesKept };
  };
  return {
    hits: M.drops.map((d) => {
      const th = d.hit ? d.hit.t : d.snd ? d.snd[0][0] : d.t;
      const o = { t: r3(th), tHp: r3(d.t), round: roundAt(d.t), timer: killClock(th), victim: nm(d.e, d.t), dmg: d.dmg, snd: d.snd ? d.snd.map((h) => h[2]) : null,
        from: typeof d.from === 'number' ? nm(d.from, th) : d.from || null };
      if (d.hit) {
        const pk = d.hit.pk || {};
        Object.assign(o, { wall: d.hit.wall, gun: d.hit.gun, dist: Math.round(d.hit.dist), pk: { off: +(pk.off || 0).toFixed(1), est: pk.est != null ? +pk.est.toFixed(1) : null, mark: !!pk.mark, shot: pk.shot, dying: !!pk.dying, n: pk.n, next: pk.next ? [nm(pk.next[0], th), +pk.next[1].toFixed(1), !!pk.next[2]] : null } });
        if (d.hit.wall) o.ctx = ctx(d, th);
      }
      if (d.unk) o.unk = d.unk.map(([e, off, mk]) => [nm(e, th), +off.toFixed(1), mk]);
      return o;
    }),
  };
})()
