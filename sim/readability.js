#!/usr/bin/env node
/* How easy is each wind-up to read from the movement alone (no eye colours or icons)?
     size      how far the body moves, as a share of the rival's height
     apart     how different it looks from his most similar other move
     clear at  when it first looks clearly different from every other move
     time left how long that leaves before the hit */
global.window = global; global.Path2D = class { arc() {} };
global.SSData = require('../src/data.js'); global.SSCore = require('../src/core.js'); require('../src/art.js');
const D = SSData, A = SSArt, DT = 1 / 60, CLEAR = 0.11;

/* Where a few points on every part end up for the current pose. */
function points(g) {
  const out = [];
  for (const q of g.parts) {
    if (!q.box) { // rough centre and far end of the part, read from its path text
      const n = []; for (const s of g.src[q.n]) if (typeof s === 'string') { const m = s.match(/-?\d+(\.\d+)?/g).map(Number); n.push([m[0], m[1]]); } else n.push([s[0], s[1]]);
      const far = n.reduce((b, p) => Math.hypot(p[0] - q.v[0], p[1] - q.v[1]) > Math.hypot(b[0] - q.v[0], b[1] - q.v[1]) ? p : b, n[0]);
      q.box = [far, n.reduce((a, p) => [a[0] + p[0] / n.length, a[1] + p[1] / n.length], [0, 0])];
    }
    for (const b of q.box) { const p = A.where(g, q.n, b[0], b[1]); out.push(p[0] / g.h, p[1] / g.h); }
  }
  return out;
}
const dist = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 2) s += Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1]); return s / (a.length / 2); };
function film(rival, move) { // the wind-up, frame by frame, starting from a calm stance
  const f = SSCore.createFight({ rival }), r = f.r, g = A.make(r.d.art); f.rand = () => 0; r.gap = 99;
  const frames = []; let t = 0; const show = () => { const [q, k] = A.poseFor(g, 'r', f, t); A.animate(g, q, k, DT); t += DT; };
  for (let i = 0; i < 60; i++) show();
  const calm = points(g); SSCore.force(f, move);
  while (r.state === 'wind') { r.t += DT; show(); frames.push(points(g)); if (r.t >= r.dur) break; }
  return { calm, frames, dur: r.dur };
}
module.exports = { film, dist, points };
if (require.main === module) {
  let slow = 0;
  for (const rival of D.CUP.rivals) {
    console.log('\n' + D.RIVALS[rival].name + '\nmove              size  apart  most like         clear at  time left');
    const M = D.RIVALS[rival].moves.map(m => Object.assign({ m }, film(rival, m.id)));
    for (const a of M) {
      const size = Math.max(...a.frames.map(p => dist(p, a.calm)));
      // Compare over time: a player sees motion, so use the best view of the last half second.
      const gap = (b, i) => { let best = 0; for (let j = Math.max(0, i - 30); j <= i; j++) best = Math.max(best, dist(a.frames[j], b.frames[Math.min(j, b.frames.length - 1)])); return best; };
      const end = a.frames.length - 1, others = M.filter(b => b !== a).map(b => [gap(b, end), b.m.name]).sort((x, y) => x[0] - y[0]);
      let at = a.frames.findIndex((p, i) => M.every(b => b === a || gap(b, i) > CLEAR) && dist(p, a.calm) > CLEAR); const left = at < 0 ? 0 : a.dur - at * DT; if (left < 0.35) slow++;
      console.log(a.m.name.padEnd(16), (100 * size).toFixed(0).padStart(4) + '%', (100 * others[0][0]).toFixed(0).padStart(5) + '%', ' ' + others[0][1].padEnd(16), at < 0 ? ' never' : (at * DT).toFixed(2).padStart(5) + 's', at < 0 ? '' : left.toFixed(2).padStart(9) + 's');
    }
  }
  console.log(`\n${slow} of ${D.CUP.rivals.reduce((n, r) => n + D.RIVALS[r].moves.length, 0)} moves leave less than 0.35 s to react.`);
}
