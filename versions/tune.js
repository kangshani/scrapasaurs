/* Sets how tough every fight is on every level and writes adventure/tuning.js.
   Pretend players fight each enemy wearing what they would typically have by then (journey.js). The program changes how hard the enemy hits
   until they win as often as we want: regular enemies about 2 in 3, a boss about 1 in 3 the first time he opens; more on the two easiest levels.
   Then it measures how much more health the fight costs a pretend child with plain items, and how much less with very good ones: the skull on the card.
   node versions/tune.js [levels] [players per try] [file to write instead, or -] [only this kind of fight: rampage, showdown or titan] */
const fs = require('fs'), path = require('path'), LVL = require('./levels.js'), Loot = require('./loot.js'), J = require('./journey.js'), Kid = require('./kid.js'), FILE = path.join(__dirname, 'adventure/tuning.js');
const levels = (process.argv[2] || J.LV.join(',')).split(','), N = +process.argv[3] || 60, med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const WANT = { kid: [0.85, 0.6], easy: [0.75, 0.45], rookie: [0.68, 0.36], fighter: [0.66, 0.34], champion: [0.5, 0.22] };
let X = { tough: {}, more: {}, foe: {}, need: {}, d: {}, e: {} }; try { X = Object.assign(X, JSON.parse(JSON.stringify(require(FILE)))); } catch (e) {}
globalThis.SSTuning = X; const A = require('./adventure/rules.js');
const dealt = e => e.dmg * (1 + e.crit) * e.haste, plain = dealt(Loot.effects(Loot.plain()));
/* One fight. Up to Rookie the pretend child plays, above it the casual bot. */
const kidLike = lv => ['kid', 'easy', 'rookie'].includes(lv);
function fight(i, lv, worn, foe, k) {
  const q = A.steps[i], C = require(`./${q.game}/core.js`), f = C.create(q.stage, A.gear(LVL[lv], worn, i, lv, foe), k * 131 + i * 7 + 17); let b;
  if (kidLike(lv)) { const c = Kid.child(k * 5 + i, 0.5); c.met = new Proxy({}, { get: (o, m) => o[m] === undefined ? 6 : o[m] }); b = Kid.mind(C, c); } else b = C.bot('casual', k * 31 + 9);
  while (!f.over) { C.step(f, b(f)); f.events.length = 0; } return f;
}
const rate = (i, lv, W, foe, n) => { let w = 0; for (let k = 0; k < n; k++) if (fight(i, lv, W[k % W.length], foe, k).over === 'win') w++; return w / n; };
/* How much of all his health the fight takes from the pretend child; he cannot lose here. */
function danger(i, lv, W, n) {
  const q = A.steps[i], C = require(`./${q.game}/core.js`); let sum = 0;
  for (let k = 0; k < n; k++) {
    const c = Kid.child(k * 5 + i, 0.5); c.met = new Proxy({}, { get: (o, m) => o[m] === undefined ? 6 : o[m] }); const f = C.create(q.stage, A.gear(LVL[lv], W[k % W.length], i, lv), k * 131 + 17), b = Kid.mind(C, c), p = f.p; let lost = 0;
    while (!f.over) { const h0 = p.hp; C.step(f, b(f)); if (p.hp < h0) lost += h0 - p.hp; if (f.over === 'lose' && f.t < 200) { f.over = null; p.state = 'hurt'; p.t = 0; } for (const e of f.events) if (e.type === 'hurt' && p.hp <= 0) lost += Math.max(0, e.dmg - h0); if (p.hp < p.max * 0.5) p.hp = p.max * 0.5; f.events.length = 0; }
    const extra = q.game === 'showdown' ? C.P.heal * (C.RIVALS[q.stage].lives - 1) : q.game === 'titan' ? C.P.heal * 3 : C.P.growHeal * 3; sum += lost / (p.max * 1.6 + extra);
  }
  return +Math.max(0.02, sum / n).toFixed(2);
}
/* The biggest single blow of a fight, as a share of plain full health, before foe. */
function biggest(i, lv) { const q = A.steps[i], C = require(`./${q.game}/core.js`), l = LVL[lv]; if (q.game === 'showdown') { const d = C.RIVALS[q.stage]; return Math.max(...d.strings.flatMap(a => a.s.map(b => b.d))) * d.hard * l.dmg / C.P.hp; } if (q.game === 'titan') { const d = C.TITANS[q.stage]; return Math.max(...d.moves.map(m => m.d)) * (d.hurt || 1) * d.hard * l.dmg / C.P.hp; } const d = C.STAGES[q.stage]; return Math.max(...d.waves.flatMap(w => Object.keys(w).filter(k => C.KIND[k]).map(k => C.KIND[k].dmg))) * d.hurt * l.dmg / C.P.hp; }
const packs = lv => Array.from({ length: N }, (_, k) => J.walk(lv, k + 1));
module.exports = { fight, rate, danger, packs, biggest, WANT, X, A };
if (require.main === module) {
  for (const lv of levels) {
    const all = packs(lv), g = { kid: 0.85 }[lv] || 0.95; X.tough[lv] = Array.from({ length: 8 }, (_, r) => +Math.pow(med(all.map(a => dealt(Loot.effects(a[r][0])))) / plain, g).toFixed(3)); for (const k of ['foe', 'more', 'need', 'd', 'e']) X[k][lv] = (X[k] && X[k][lv]) || []; const only = process.argv[5];
    A.steps.forEach((q, i) => {
      if (only && q.game !== only) return; X.more[lv][i] = q.boss ? 1.15 : 1;
      const W = all.map(a => q.row || q.boss ? a[q.row][q.boss ? 1 : 0] : Loot.plain()) /* the first row is where he starts */, want = WANT[lv][q.boss ? 1 : 0]; const find = (lo, hi, n, up) => { for (let k = 0; k < n; k++) { const m = Math.sqrt(lo * hi); up(m) > want ? lo = m : hi = m; } return Math.sqrt(lo * hi); };
      /* No single blow may take more than two fifths of his health: rather a longer fight than an unfair one. */
      const cap = 0.4 * med(W.map(w => Loot.effects(w).hp)) / biggest(i, lv); let foe = cap; if (rate(i, lv, W, cap, N) < want) foe = find(0.3, cap, 8, m => rate(i, lv, W, m, N)); else X.more[lv][i] = +find(X.more[lv][i], 2, 5, m => { X.more[lv][i] = m; return rate(i, lv, W, foe, N); }).toFixed(2);
      X.foe[lv][i] = +foe.toFixed(2);
      X.need[lv][i] = q.row || q.boss ? Math.round(med(all.map(a => Loot.might(a[q.row][q.boss ? 2 : 0]))) / 5) * 5 : Math.floor(Loot.might(Loot.plain()) / 5) * 5; const P = [Loot.plain()], best = all.map(a => a[Math.min(7, q.row + 2)][2]);
      X.e[lv][i] = [P, W, best].map(w => +med(w.map(x => Loot.strength(Loot.effects(x)))).toFixed(2)); const m = [P, W, best].map(w => danger(i, lv, w, 16)), d1 = Math.log(Math.max(0.15, Math.min(0.95, (want + rate(i, lv, W, foe, N)) / 2))) / Math.log(0.5); /* won half the time = 1 */ X.d[lv][i] = [Math.pow(Math.max(1, m[0] / m[1]), 3.3), 1, Math.pow(Math.min(1, m[2] / m[1]), 2)].map(v => +(d1 * v).toFixed(2)); /* the chance to win falls much faster than the health lost rises */
      const ts = []; for (let k = 0; k < 20; k++) ts.push(fight(i, lv, W[k], foe, 500 + k).t); if (med(ts) > 120) { X.more[lv][i] = +Math.max(1, X.more[lv][i] * 108 / med(ts)).toFixed(2); X.foe[lv][i] = +(foe = find(foe, foe * 1.35, 6, m => rate(i, lv, W, m, N))).toFixed(2); } /* a fight lasts one to two minutes */ console.log(lv.padEnd(8), String(i + 1).padStart(2), q.name.padEnd(17), 'hits x' + foe.toFixed(2), 'takes x' + X.more[lv][i].toFixed(2), ` typical ${Math.round(rate(i, lv, W, foe, N) * 100)}%  after the row ${Math.round(rate(i, lv, all.map(a => a[q.row][2]), foe, N) * 100)}%  plain ${Math.round(rate(i, lv, P, foe, N) * 100)}%  ${Math.round(med(ts))}s  Power ${X.need[lv][i]}  danger ${X.d[lv][i].join('/')}`);
    });
  }
  const out = process.argv[4] && process.argv[4] !== '-' ? process.argv[4] : FILE; fs.writeFileSync(out, `/* Written by tune.js. For each level: how much more an enemy of each row takes (tough), and for each fight how much more on top (more), how hard he hits (foe), the Power he should have (need),\n   and how much health it costs a pretend child (d) with items of three strengths (e). */\n(function (root) { const T = ${JSON.stringify(X)}; root.SSTuning = T; if (typeof module !== 'undefined') module.exports = T; })(typeof window !== 'undefined' ? window : globalThis);\n`);
}
