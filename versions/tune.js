/* Sets how tough every fight is on every level and writes adventure/tuning.js.
   Pretend players fight each enemy wearing what they would typically have by then (journey.js). The program changes how hard the enemy hits
   until they win as often as we want: regular enemies about 2 in 3, a boss about 1 in 3 the first time he opens; more on the two easiest levels.
   Careful: this changes the game. The numbers in tuning.js were made with an earlier, much stronger pretend player; made again with the child of today
   the enemies would hit a lot less.
   The game itself is easier than this on purpose: see EASE in gear.js. Afterwards run skull.js, which sets the numbers on the cards.
   node versions/tune.js [levels] [players per try] [file to write instead, or -] [only this kind of fight: rampage, showdown or titan] */
const fs = require('fs'), path = require('path'), LVL = require('./levels.js'), Loot = require('./loot.js'), J = require('./journey.js'), Kid = require('./kid.js'), FILE = path.join(__dirname, 'adventure/tuning.js');
const levels = (process.argv[2] || J.LV.join(',')).split(','), N = +process.argv[3] || 60, med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const WANT = { kid: [0.85, 0.6], easy: [0.75, 0.45], rookie: [0.68, 0.36], fighter: [0.66, 0.34], champion: [0.5, 0.22] };
let X = { tough: {}, more: {}, foe: {}, need: {}, d: {}, e: {} }; try { X = Object.assign(X, JSON.parse(JSON.stringify(require(FILE)))); } catch (e) {}
globalThis.SSTuning = X; const A = require('./adventure/rules.js');
const dealt = e => e.dmg * (1 + e.crit) * e.haste, plain = dealt(Loot.effects(Loot.plain()));
/* One fight, played by the pretend child of kid.js, who has met the moves more often on the higher levels. */
function fight(i, lv, worn, foe, k, eased) {
  const q = A.steps[i], C = require(`./${q.game}/core.js`), f = C.create(q.stage, A.gear(eased ? LVL[lv] : Object.assign({ raw: true }, LVL[lv]), worn, i, lv, foe), k * 131 + i * 7 + 17); const b = Kid.mind(C, Kid.ready(lv, k * 5 + i));
  while (!f.over) { C.step(f, b(f)); f.events.length = 0; } return f;
}
const rate = (i, lv, W, foe, n) => { let w = 0; for (let k = 0; k < n; k++) if (fight(i, lv, W[k % W.length], foe, k).over === 'win') w++; return w / n; };
/* The biggest single blow of a fight, as a share of plain full health, before foe. */
function biggest(i, lv) { const q = A.steps[i], C = require(`./${q.game}/core.js`), l = LVL[lv]; if (q.game === 'showdown') { const d = C.RIVALS[q.stage]; return Math.max(...d.strings.flatMap(a => a.s.map(b => b.d))) * d.hard * l.dmg / C.P.hp; } if (q.game === 'titan') { const d = C.TITANS[q.stage]; return Math.max(...d.moves.map(m => m.d)) * (d.hurt || 1) * d.hard * l.dmg / C.P.hp; } const d = C.STAGES[q.stage]; return Math.max(...d.waves.flatMap(w => Object.keys(w).filter(k => C.KIND[k]).map(k => C.KIND[k].dmg))) * d.hurt * l.dmg / C.P.hp; }
const packs = lv => Array.from({ length: N }, (_, k) => J.walk(lv, k + 1));
module.exports = { fight, rate, packs, biggest, WANT, X, A };
if (require.main === module) {
  for (const lv of levels) {
    const all = packs(lv), g = { kid: 0.85 }[lv] || 0.95; X.tough[lv] = Array.from({ length: 8 }, (_, r) => +Math.pow(med(all.map(a => dealt(Loot.effects(a[r][0])))) / plain, g).toFixed(3)); for (const k of ['foe', 'more']) X[k][lv] = (X[k] && X[k][lv]) || []; const only = process.argv[5];
    A.steps.forEach((q, i) => {
      if (q.cloud || only && q.game !== only) return; // the Cloud has a program of its own: twice.js X.more[lv][i] = q.boss ? 1.15 : 1;
      const W = all.map(a => q.row || q.boss ? a[q.row][q.boss ? 1 : 0] : Loot.plain()) /* the first row is where he starts */, want = WANT[lv][q.boss ? 1 : 0]; const find = (lo, hi, n, up) => { for (let k = 0; k < n; k++) { const m = Math.sqrt(lo * hi); up(m) > want ? lo = m : hi = m; } return Math.sqrt(lo * hi); };
      /* No single blow may take more than two fifths of his health: rather a longer fight than an unfair one. */
      const cap = 0.4 * med(W.map(w => Loot.effects(w).hp)) / biggest(i, lv); let foe = cap; if (rate(i, lv, W, cap, N) < want) foe = find(0.3, cap, 8, m => rate(i, lv, W, m, N)); else X.more[lv][i] = +find(X.more[lv][i], 2, 5, m => { X.more[lv][i] = m; return rate(i, lv, W, foe, N); }).toFixed(2);
      X.foe[lv][i] = +foe.toFixed(2);
      const ts = []; for (let k = 0; k < 20; k++) ts.push(fight(i, lv, W[k], foe, 500 + k).t); if (med(ts) > 120) { X.more[lv][i] = +Math.max(1, X.more[lv][i] * 108 / med(ts)).toFixed(2); X.foe[lv][i] = +(foe = find(foe, foe * 1.35, 6, m => rate(i, lv, W, m, N))).toFixed(2); } /* a fight lasts one to two minutes */ console.log(lv.padEnd(8), String(i + 1).padStart(2), q.name.padEnd(17), 'hits x' + foe.toFixed(2), 'takes x' + X.more[lv][i].toFixed(2), ` typical ${Math.round(rate(i, lv, W, foe, N) * 100)}%  after the row ${Math.round(rate(i, lv, all.map(a => a[q.row][2]), foe, N) * 100)}%  plain ${Math.round(rate(i, lv, [Loot.plain()], foe, N) * 100)}%  ${Math.round(med(ts))}s`);
    });
  }
  const out = process.argv[4] && process.argv[4] !== '-' ? process.argv[4] : FILE; fs.writeFileSync(out, `/* Written by tune.js. For each level: how much more an enemy of each row takes (tough), and for each fight how much more on top (more), how hard he hits (foe), the Power he should have (need),\n   and from skull.js how hard it is (d) with items of three strengths (e). */\n(function (root) { const T = ${JSON.stringify(X)}; root.SSTuning = T; if (typeof module !== 'undefined') module.exports = T; })(typeof window !== 'undefined' ? window : globalThis);\n`);
}
