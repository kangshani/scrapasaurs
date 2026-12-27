/* The loophole hunter. It invents cheap habits (press these buttons in this order, for ever, without ever
   watching the enemy), keeps the ones that win, mixes and changes them, and prints the best one it found
   for each fight of the Adventure, with the items a player would have by then.
   node versions/hunter.js [level] [seconds per fight] [first fight] [last fight] [most different buttons, 1-5] [weapon] */
const L = require('./levels.js'), A = require('./adventure/rules.js');
const KEYS = ['light', 'heavy', 'block', 'dodge', 'ranged'], MOVES = ['toward', 'away', 'still', 'swing', 'corner', 'through'], LIMIT = { rookie: 40, fighter: 25, champion: 25 };
function rng(a) { a >>>= 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* Fight number i of the Adventure, with the items a player would typically have by then; weapon = try it with this one. */
function levelFor(lv, i, weapon) { const J = require('./journey.js'), q = A.steps[i], w = q.cloud ? J.walk(lv, 7)[7][2] : J.walk(lv, 7)[q.row][q.boss ? 1 : 0]; if (weapon) w.weapon.t = weapon; return A.gear(L[lv], w, i, lv); }
const coreOf = i => require(`./${A.steps[i].game}/core.js`);

/* A habit: how he moves, and a loop of presses. wait = frames until the next press, hold = frames the button is down. */
const target = f => { if (f.r) { const q = f.r.parts && f.r.order.map(k => f.r.parts[k]).find(a => a.open > 0 && !a.gone); return q ? f.r.x + f.r.dir * q.now * f.r.d.z : f.r.x; } let b = null, d = 1e9; for (const e of f.foes) if (!e.gone && Math.abs(e.x - f.p.x) < d) { d = Math.abs(e.x - f.p.x); b = e; } return b ? b.x : f.p.x; };
function play(C, stage, level, h, seed) {
  const rnd = rng(seed * 7919 + 13), f = C.create(stage, level, seed * 77 + 5); let i = 0, n = -1, next = 0, up = 0, k = null;
  while (!f.over) {
    const o = {}, p = f.p, x = target(f), d = x - p.x, near = f.r ? (f.r.parts && f.r.order.some(q => f.r.parts[q].open > 0) ? 170 : f.r.d.half * (f.r.d.z || 1) + 160) : 170, go = v => { o[v > 0 ? 'right' : 'left'] = true; };
    if (h.move === 'toward') { if (Math.abs(d) > near) go(d); } else if (h.move === 'through') go(Math.abs(d) < 60 ? p.dir : d); else if (h.move === 'away') go(-d); else if (h.move === 'swing') go(Math.floor(i / 55) % 2 ? 1 : -1); else if (h.move === 'corner') { if (p.x > 260) go(-1); else if (i % 20 === 0) go(d); }
    if (p.cans && p.hp < p.max * 0.45) { if (i % 9 < 3) o.heal = true; }
    else { if (i >= next) { n = (n + 1) % h.loop.length; k = h.loop[n]; next = i + Math.max(4, Math.round(k.wait + (rnd() * 2 - 1) * (3 + k.wait * 0.12))); /* no thumb is exact */ up = i + k.hold; } if (k.k && i < up) o[k.k] = true; }
    C.step(f, o); f.events.length = 0; i++;
  }
  return f;
}
const done = f => f.over === 'win' ? 1 : f.r ? (f.r.parts ? f.stats.ripped / 4 + 0.05 : 1 - (f.r.lives - 1 + f.r.core / f.r.max) / f.r.d.lives) : f.killed / f.total;
function score(C, st, lv, h, seeds) { let w = 0, g = 0; for (const s of seeds) { const f = play(C, st, lv, h, s); if (f.over === 'win') w++; g += Math.min(1, done(f)); } return { w: w / seeds.length, s: w / seeds.length + 0.25 * g / seeds.length }; }

const kinds = h => new Set(h.loop.map(q => q.k).filter(Boolean)).size;
function hunt(i, lv, secs, seed, most, weapon) { most = most || 5;
  const C = coreOf(i), st = A.steps[i].stage, level = levelFor(lv, i, weapon), rnd = rng(seed || 1000 + i), one = a => a[Math.floor(rnd() * a.length)];
  const key = () => ({ k: rnd() < 0.12 ? null : one(KEYS), wait: Math.round(7 + rnd() * rnd() * 60), hold: rnd() < 0.8 ? 3 : Math.round(4 + rnd() * 26) }), fresh = () => ({ move: rnd() < 0.5 ? 'toward' : one(MOVES), loop: Array.from({ length: 1 + Math.floor(rnd() * 6) }, key) });
  const L3 = (...a) => a.map(k => ({ k, wait: 13, hold: 3 })), known = [L3('light'), L3('heavy', null), L3('light', 'light', 'heavy', null, null), L3('dodge', 'light'), L3('dodge', 'light', 'light', 'heavy'), L3('block', 'light'), L3('dodge', 'heavy', null), L3('light', 'light', 'heavy', 'dodge'), L3('light', 'light', 'heavy', 'block')].map(loop => ({ move: 'toward', loop }));
  const change = h => { const c = { move: rnd() < 0.12 ? one(MOVES) : h.move, loop: h.loop.map(q => Object.assign({}, q)) }, n = 1 + Math.floor(rnd() * 2); for (let j = 0; j < n; j++) { const q = Math.floor(rnd() * c.loop.length), r = rnd(); if (r < 0.4) c.loop[q].wait = Math.max(6, Math.min(80, Math.round(c.loop[q].wait * (0.6 + rnd() * 0.9)))); else if (r < 0.6) c.loop[q] = key(); else if (r < 0.75 && c.loop.length < 7) c.loop.splice(q, 0, key()); else if (r < 0.9 && c.loop.length > 1) c.loop.splice(q, 1); else c.loop[q].hold = rnd() < 0.5 ? 3 : Math.round(4 + rnd() * 26); } return c; };
  const mix = (a, b) => ({ move: rnd() < 0.5 ? a.move : b.move, loop: a.loop.slice(0, Math.ceil(a.loop.length / 2)).concat(b.loop.slice(Math.floor(b.loop.length / 2))).slice(0, 7) });
  const end = Date.now() + secs * 1000; let pool = [], tried = 0, round = 0; const add = h => { if (kinds(h) > most) return; h.r = score(C, st, level, h, [round * 3 + 1, round * 3 + 2, round * 3 + 3]); tried++; pool.push(h); };
  known.forEach(add); while (pool.length < 40 && Date.now() < end) add(fresh());
  while (Date.now() < end) {
    pool.sort((a, b) => b.r.s - a.r.s); pool = pool.slice(0, 12); round++;
    if (round % 3 === 0) for (const h of pool) { const q = score(C, st, level, h, [900 + round * 4, 901 + round * 4, 902 + round * 4, 903 + round * 4]); h.r = { w: (h.r.w + q.w) / 2, s: (h.r.s + q.s) / 2 }; } // a lucky habit does not stay on top
    for (let j = 0; j < 20 && Date.now() < end; j++) add(rnd() < 0.12 ? fresh() : rnd() < 0.25 ? change(mix(one(pool), one(pool))) : change(one(pool)));
  }
  pool.sort((a, b) => b.r.s - a.r.s); const S = Array.from({ length: 40 }, (_, j) => 5000 + j); let best = null; for (const h of pool.slice(0, 5)) { const q = score(C, st, level, h, S); if (!best || q.s > best.final.s) { best = h; best.final = q; } }
  for (let j = best.loop.length - 1; j >= 0 && best.loop.length > 1; j--) { const c = { move: best.move, loop: best.loop.filter((_, q) => q !== j) }; c.final = score(C, st, level, c, S); if (c.final.w >= best.final.w - 0.03) best = c; } // the simplest form of it
  return { best, tried };
}
const say = h => `${h.move}: ` + h.loop.map(q => `${q.k ? q.k[0].toUpperCase() + q.k.slice(1) : 'wait'}${q.hold > 8 ? '(hold)' : ''} ${(q.wait / 60).toFixed(2)}s`).join(', ');
module.exports = { play, score, hunt, levelFor, coreOf, say, LIMIT };
if (require.main === module) {
  const lv = process.argv[2] || 'fighter', secs = +process.argv[3] || 20, a = +process.argv[4] || 1, b = +process.argv[5] || A.steps.length, most = +process.argv[6] || 5;
  for (let i = a - 1; i < b; i++) { const { best, tried } = hunt(i, lv, secs, 0, most, process.argv[7]), w = Math.round(best.final.w * 100); console.log(`${lv.padEnd(8)} ${String(i + 1).padStart(2)} ${A.steps[i].name.padEnd(17)} ${String(w).padStart(3)}% ${w > (LIMIT[lv] || 101) ? 'LOOPHOLE' : 'ok      '} ${say(best)}   (${tried} habits tried) ${JSON.stringify({ move: best.move, loop: best.loop.map(q => [q.k, q.wait, q.hold]) })}`); }
}
