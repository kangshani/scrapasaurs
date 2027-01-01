/* Balances every fight with the pretend players of kid.js (half strikers, half blockers, both fitted to real play logs) and writes adventure/tuning.js.
   For every level and fight it sets two numbers: how much the enemy takes (more), so that a won fight lasts about SECS, and how hard he hits (foe), so that the
   players win as often as WANT says, wearing what they usually have when they get there (journey.js). A boss lasts longer and is won less often than the rest of his row.
   The Cloud has win rates of its own (CLOUD), in the items players really have by then. Run skull.js afterwards for the numbers on the cards.
   node versions/balance.js [levels] [players per try] [file to write instead, or -] [only these: 0-31, or rampage, showdown, titan] */
const fs = require('fs'), path = require('path'), FILE = path.join(__dirname, 'adventure/tuning.js'), U = require('./tune.js'), LVL = require('./levels.js'), J = require('./journey.js'), Loot = require('./loot.js'), { X, A } = U;
const WANT = { kid: { one: 0.99, boss: 0.95, }, easy: { one: 0.93, boss: 0.84 }, rookie: { one: 0.8, boss: 0.63 }, fighter: { one: 0.58, boss: 0.42 }, champion: { one: 0.42, boss: 0.26 } };
const SECS = { kid: [36, 38, 52], easy: [42, 44, 62], rookie: [46, 48, 70], fighter: [48, 52, 74], champion: [50, 54, 76] }; // duel, giant, boss
/* The hardest single blow, as a share of the health he usually has there: rather a longer fight than one that is over in two mistakes. In a crowd it counts the small enemies. */
const BLOW = { kid: 0.2, easy: 0.28, rookie: 0.36, fighter: 0.42, champion: 0.48 }, CROWD = { kid: 0.09, easy: 0.18, rookie: 0.26, fighter: 0.32, champion: 0.38 }, ONLY_SOFTER = ['kid'], WAS = JSON.parse(JSON.stringify(X.foe));
/* The Cloud may hit harder: his items there are far better, and so is the child who gets there. */
const HIGH = { kid: 0.4, easy: 0.5, rookie: 0.55, fighter: 0.59, champion: 0.62 }, CREW = { kid: 0.46, easy: 0.63, rookie: 0.55, fighter: 0.67, champion: 0.78 }, STORM = { kid: 0.36, easy: 0.36, rookie: 0.42, fighter: 0.4, champion: 0.44 };
function cap(i, lv, W) {
  const q = A.steps[i], C = require(`./${q.game}/core.js`), L = A.gear(LVL[lv], W, i, lv, 1), f = C.create(q.stage, L, 1), unit = L.dmg * f.m.foe * f.m.armor / f.p.max;
  if (q.stage === 'fixer') return STORM[lv] / (C.KIND.cloud.dmg * f.d.hurt * unit); // a few clouds, not a crowd
  if (q.game === 'rampage') { let big = 0; for (const w of C.STAGES[q.stage].waves) for (const k in w) if (C.KIND[k] && !C.KIND[k].elite) big = Math.max(big, C.KIND[k].boom ? 0 : C.KIND[k].dmg); return (q.cloud ? CREW : CROWD)[lv] / (big * f.d.hurt * unit); }
  return (q.cloud ? HIGH : BLOW)[lv] / (U.biggest(i, lv) * C.P.hp / LVL[lv].dmg * unit);
}
const med = a => a.sort((x, y) => x - y)[a.length >> 1];
function look(i, lv, W, foe, n) { let w = 0; const t = [], by = [0, 0]; for (let k = 0; k < n; k++) { const f = U.fight(i, lv, W[k % W.length], foe, 300 + k, true); /* with EASE, as in the game */ if (f.over === 'win') { w++; by[(k * 5 + 1500 + i) % 2]++; t.push(f.t); } } return { p: w / n, t: t.length ? med(t) : 0, by: by.map(v => 2 * v / n) }; }
/* The Cloud: much harder than anything before it, and each fight harder than the last (Cloudfixer, who cannot attack, is a breather). In the items players really have there (climb in journey.js). */
const CLOUD = { kid: [0.8, 0.79, 0.86, 0.38], easy: [0.43, 0.35, 0.64, 0.2], rookie: [0.18, 0.21, 0.42, 0.05], fighter: [0.1, 0.05, 0.27, 0.03], champion: [0.08, 0.04, 0.15, 0.03] };
const LAST = { kid: [0, 56, 36, 64], easy: [0, 66, 42, 76], rookie: [0, 74, 46, 84], fighter: [0, 78, 48, 88], champion: [0, 80, 48, 90] }; // seconds of a won fight
module.exports = { WANT, SECS, CLOUD, look };
if (require.main === module) {
  const N = +process.argv[3] || 60, only = process.argv[5], [from, to] = only && /^\d/.test(only) ? only.split('-').map(Number) : [0, A.steps.length - 1];
  for (const lv of (process.argv[2] || J.LV.join(',')).split(',')) {
    const all = Array.from({ length: N }, (_, k) => J.walk(lv, 70000 + k)), way = q => all.map(a => a[q.row][q.boss ? 1 : 0]), high = Array.from({ length: N }, (_, k) => J.climb(lv, 80000 + k));
    A.steps.forEach((q, i) => {
      if (i < from || i > to || only && !/^\d/.test(only) && q.game !== only) return; const c = i - 32, W = q.cloud ? high.map(a => a[c]) : way(q), want = q.cloud ? CLOUD[lv][c] : q.boss ? WANT[lv].boss - (q.orb && lv !== 'kid' ? 0.06 : 0) /* the last boss before the Cloud */ : WANT[lv].one + (lv === 'kid' ? 0 : 0.03 - 0.0085 * q.row); let secs = q.cloud ? LAST[lv][c] : q.game === 'rampage' ? 0 : SECS[lv][q.boss ? 2 : q.game === 'titan' ? 1 : 0];
      const top = med(W.map(w => cap(i, lv, w)).slice(0, 25)), was = WAS[lv][i] , most = Math.max(0.1, ONLY_SOFTER.includes(lv) && !q.cloud ? Math.min(top, was) : top);
      if (q.orb) secs *= 1.3;
      const find = () => { let lo = 0.08, hi = most; if (look(i, lv, W, hi, N).p >= want) return hi; for (let k = 0; k < 7; k++) { const m = Math.sqrt(lo * hi); look(i, lv, W, m, N).p >= want ? lo = m : hi = m; } return Math.sqrt(lo * hi); };
      let foe = X.foe[lv][i]; for (let k = 0; k < (q.stage === 'fixer' ? 4 : secs ? 2 : 1); k++) { X.foe[lv][i] = foe = find(); if (secs) { const r = look(i, lv, W, foe, N); if (r.t) X.more[lv][i] = Math.max(0.35, Math.min(9, X.more[lv][i] * Math.pow(Math.min(secs * (q.cloud ? 1.5 : 1.3), secs * (foe >= most * 0.99 && !ONLY_SOFTER.includes(lv) && !q.cloud ? 1 + 1.5 * Math.max(0, r.p - want) : 1)) / r.t, 0.9))); } }
      if (q.game === 'rampage' && !secs) { /* a crew that is still too easy at the hardest bite gets tougher enemies; one that is not needs none */
        const p = m => { X.more[lv][i] = m; return look(i, lv, W, most, N).p; }; let lo = 1, hi = q.cloud ? 3 : 1.4 /* more, and he could no longer knock many over at once */; if (p(1) > want + 0.04) { for (let k = 0; k < 6; k++) { const m = Math.sqrt(lo * hi); p(m) > want ? lo = m : hi = m; } X.more[lv][i] = Math.sqrt(lo * hi); } else X.more[lv][i] = 1; }
      X.foe[lv][i] = +find().toFixed(3); X.more[lv][i] = +X.more[lv][i].toFixed(2); const r = look(i, lv, W, X.foe[lv][i], N * 2);
      console.log(lv.padEnd(8), String(i + 1).padStart(2), q.name.padEnd(17), 'hits x' + X.foe[lv][i].toFixed(2), 'takes x' + X.more[lv][i].toFixed(2), 'wins', Math.round(100 * r.p) + '% (wanted ' + Math.round(100 * want) + '%), striker/blocker', r.by.map(v => Math.round(100 * v)).join('/'), Math.round(r.t) + 's');
    });
  }
  const out = process.argv[4] && process.argv[4] !== '-' ? process.argv[4] : FILE; if (process.argv[4] !== '-') { const t = fs.readFileSync(FILE, 'utf8'), a = t.indexOf('const T = ') + 10, b = t.indexOf('; root.SSTuning'); fs.writeFileSync(out, t.slice(0, a) + JSON.stringify(X) + t.slice(b)); }
}
