/* The two numbers on every card, measured in the game as it is played (with EASE from gear.js); writes them into adventure/tuning.js.
   d = how hard the fight is with plain, typical and very good items (strengths e). Per fight the bigger of two things counts: the share of all his health that
   the fight costs him, and how rarely he wins (won half the time = 1). need = the Power with which he wins most of the time: the first point of the journey where
   the pretend player wins as often as in GOOD. Run it after tune.js and polish.js, and after any change to EASE or the levels.
   Careful: this changes the cards.
   node versions/skull.js [levels] [file to write instead, or -] [cloud: only the fights of the Cloud] */
const fs = require('fs'), path = require('path'), FILE = path.join(__dirname, 'adventure/tuning.js'), U = require('./tune.js'), J = require('./journey.js'), Loot = require('./loot.js'), Kid = require('./kid.js'), LVL = require('./levels.js'), { X, A } = U;
const GOOD = { kid: [0.95, 0.9], easy: [0.88, 0.78], rookie: [0.74, 0.57], fighter: [0.51, 0.36], champion: [0.32, 0.18] } /* a little under what balance.js wants */, N = 60, med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
function danger(i, lv, W, n) {
  const q = A.steps[i], C = require(`./${q.game}/core.js`); let sum = 0;
  for (let k = 0; k < n; k++) {
    const f = C.create(q.stage, A.gear(LVL[lv], W[k % W.length], i, lv), k * 131 + 17), p = f.p; const b = Kid.mind(C, Kid.ready(lv, k * 5 + i)); let lost = 0;
    while (!f.over) { const h0 = p.hp; C.step(f, b(f)); if (p.hp < h0) lost += h0 - p.hp; if (f.over === 'lose' && f.t < 240) { f.over = null; p.state = 'hurt'; p.t = 0; } if (p.hp < p.max * 0.75) p.hp = p.max * 0.75; f.events.length = 0; } // he cannot lose here
    const extra = q.game === 'showdown' ? C.P.heal * (C.RIVALS[q.stage].lives - 1) : q.game === 'titan' ? C.P.heal * 3 : C.P.growHeal * 3; sum += lost / (p.max * 1.6 + extra);
  }
  return sum / n;
}
const wins = (i, lv, W, n) => { let w = 0; for (let k = 0; k < n; k++) if (U.fight(i, lv, W[k % W.length], undefined, 7000 + k, true).over === 'win') w++; return w / n; };
module.exports = { danger, wins };
if (require.main === module) {
  for (const lv of (process.argv[2] || J.LV.join(',')).split(',')) {
    const all = Array.from({ length: N }, (_, k) => J.walk(lv, 60000 + k)), way = [[Loot.plain()]]; for (let r = 0; r < 8; r++) for (let k = 0; k < 3; k++) way.push(all.map(a => a[r][k])); const sky = Array.from({ length: N }, (_, k) => require("./balance.js").later(lv, k)); const kingly = Array.from({ length: N }, (_, k) => require('./balance.js').crown(lv, k)), cloud = process.argv[4] === 'cloud'; if (cloud) way.push(sky); if (!cloud) for (const k of ['need', 'd', 'e']) X[k][lv] = [];
    A.steps.forEach((q, i) => {
      if (cloud && !q.cloud) return;
      const here = q.stage === 'fixer' ? way.length - (cloud ? 2 : 1) : q.cloud ? way.length - 1 : q.row || q.boss ? 1 + q.row * 3 + (q.boss ? 1 : 0) : 0, best = Math.min(way.length - 1, 1 + (q.row + 2) * 3 + 2), good = GOOD[lv][q.boss ? 1 : 0], P = [way[0], q.last ? kingly : way[here], q.last ? sky : way[best]], w = P.map(W => wins(i, lv, W, N));
      const d = P.map((W, k) => Math.max(danger(i, lv, W, 14), -Math.log2(Math.max(0.03, w[k])))); d[0] = Math.max(d[0], d[1]); d[2] = Math.min(d[2], d[1]); X.d[lv][i] = d.map(v => +Math.max(0.02, v).toFixed(2)); X.e[lv][i] = (P.map(W => +med(W.map(x => Loot.strength(Loot.effects(x)))).toFixed(2)));
      const path = q.last ? way.slice(0, 25).concat([kingly]) : way; let lo = 0, hi = q.last ? 25 : q.boss ? 1 + q.row * 3 + 2 : here; /* a regular fight never wants more than he usually has when he gets there: he could not win it anywhere else */ while (lo < hi) { const m = (lo + hi) >> 1; wins(i, lv, path[m], N) >= good ? hi = m : lo = m + 1; } const need = lo ? Math.round(med(path[lo].map(Loot.might)) / 5) * 5 : 35; X.need[lv][i] = need;
      console.log(lv.padEnd(8), String(i + 1).padStart(2), q.name.padEnd(17), 'plain/typical/best', w.map(v => Math.round(v * 100) + '%').join(' ').padEnd(15), 'd', d.map(v => v.toFixed(2)).join('/'), ' wants Power', need, 'of', Math.round(med(P[1].map(Loot.might))));
    });
    for (let r = 0; r < 8; r++) X.need[lv][r * 4 + 3] = Math.max(...X.need[lv].slice(r * 4, r * 4 + 4)); // a boss never wants less than the rest of his row
  }
  const out = process.argv[3] && process.argv[3] !== '-' ? process.argv[3] : FILE, t = fs.readFileSync(FILE, 'utf8'), a = t.indexOf('const T = ') + 10, b = t.indexOf('; root.SSTuning'); fs.writeFileSync(out, t.slice(0, a) + JSON.stringify(X) + t.slice(b));
}
