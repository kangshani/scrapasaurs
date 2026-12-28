/* How much each of the six stats helps. Every fight is played with what a player usually wears there (journey.js), and then again, by the same players with the
   same luck, with one more item's worth of points in a single stat. The six should help about equally, and none may ever lower the win rate.
   node versions/stats.js [levels] [players] [only: rampage, showdown or titan]
   Settings: K='{"health":300}' tries other numbers for what the points do (K in loot.js), FOE=1.2 makes enemies hit harder, TYPE=roller plays only that kind of player.
   This file is not part of the game. */
const A = require('./adventure/rules.js'), LV = require('./levels.js'), J = require('./journey.js'), Loot = require('./loot.js'), Kid = require('./kid.js'), KEYS = Object.keys(Loot.STATS);
/* The same fight with other totals: t = { attack, critical, ... } */
function wear(lv, i, worn, t) { const L = A.gear(LV[lv], worn, i, lv), a = Loot.effects(worn), b = Loot.does(t), u = L.up; for (const k in b) u[k] = k === 'dmg' ? u.dmg * b.dmg / a.dmg : b[k]; u.arm = Math.max(0.92, Math.min(1.3, 1 + (u.dmg - 1) * 0.5)); return L; }
function play(lv, i, L, k) { const q = A.steps[i], C = require(`./${q.game}/core.js`), f = C.create(q.stage, L, 40000 + k * 131), b = Kid.mind(C, Kid.ready(lv, 500 + k * 7, undefined, process.env.TYPE || (k % 2 ? 'blocker' : 'striker'))); while (!f.over) { C.step(f, b(f)); f.events.length = 0; } return f.over === 'win' ? 1 : 0; }
function measure(lv, n, only, more) {
  const out = []; A.steps.forEach((q, i) => {
    if (q.cloud || only && q.game !== only) return; const r = { i, q, base: [0, 0] }; for (const s of KEYS) r[s] = [0, 0];
    for (let k = 0; k < n; k++) { const w = J.walk(lv, 3000 + k)[q.row][q.boss ? 1 : 0], t = Loot.total(w), add = (more || 1) * Loot.might(w) / 6; r.base[k % 2] += play(lv, i, wear(lv, i, w, t), k); for (const s of KEYS) r[s][k % 2] += play(lv, i, wear(lv, i, w, Object.assign({}, t, { [s]: t[s] + add })), k); }
    out.push(r); });
  return out;
}
module.exports = { wear, play, measure, KEYS };
if (require.main === module) for (const lv of (process.argv[2] || 'rookie,fighter').split(',')) {
  if (process.env.K) Object.assign(Loot.K, JSON.parse(process.env.K)); if (process.env.FOE) LV[lv].dmg *= +process.env.FOE;
  const n = +process.argv[3] || 60, all = measure(lv, n, process.argv[4]), sum = (list, s, h) => list.reduce((a, r) => a + (h === undefined ? r[s][0] + r[s][1] : 2 * r[s][h]), 0) / (n * list.length) * 100;
  const line = (name, list, h) => list.length && console.log(name.padEnd(12), 'wins', sum(list, 'base', h).toFixed(0).padStart(3) + '%  with one more item of ' + KEYS.map(s => `${s} ${(sum(list, s, h) - sum(list, 'base', h) >= 0 ? '+' : '') + (sum(list, s, h) - sum(list, 'base', h)).toFixed(1)}`).join('  '));
  console.log('\n' + lv); line('all', all); line('strikers', all, 0); line('blockers', all, 1); line('duels', all.filter(r => r.q.game === 'showdown')); line('giants', all.filter(r => r.q.game === 'titan')); line('crowds', all.filter(r => r.q.game === 'rampage')); line('rows 1-3', all.filter(r => r.q.row < 3)); line('rows 4-6', all.filter(r => r.q.row > 2 && r.q.row < 6)); line('rows 7-8', all.filter(r => r.q.row > 5));
  for (const r of all) for (const s of KEYS) { const d = r[s][0] + r[s][1] - r.base[0] - r.base[1]; if (d < -0.08 * n) console.log('  lowers the win rate:', r.q.name, s, Math.round(100 * d / n)); }
}
