/* Are the enemies in balance with each other? Three ways of playing (kid.js) meet every enemy in the items players usually have there:
   the striker and the blocker are children, the roller is a grown-up who only rolls. How often the grown-up wins does not matter; what counts is
   whether an enemy is much easier or harder for him than the others of the same level are. The same for the two children.
   node versions/enemies.js [levels] [fights each] */
const U = require('./tune.js'), J = require('./journey.js'), Kid = require('./kid.js'), LVL = require('./levels.js'), { A } = U, N = +process.argv[3] || 24, WHO = ['striker', 'blocker', 'roller'];
const kind = q => q.boss ? 'boss' : q.game === 'rampage' ? 'crew' : q.game === 'titan' ? 'giant' : 'duel';
for (const lv of (process.argv[2] || 'rookie,fighter').split(',')) {
  const all = Array.from({ length: N }, (_, k) => J.walk(lv, 81000 + k)), R = [];
  A.steps.forEach((q, i) => { if (q.cloud) return; const C = require(`./${q.game}/core.js`), w = WHO.map(t => { let n = 0; for (let k = 0; k < N; k++) { const f = C.create(q.stage, A.gear(LVL[lv], all[k][q.row][q.boss ? 1 : 0], i, lv), k * 37 + i), b = Kid.mind(C, Kid.ready(lv, k * 11 + i, undefined, t)); while (!f.over) { C.step(f, b(f)); f.events.length = 0; } n += f.over === 'win'; } return Math.round(100 * n / N); }); R.push({ i, q, w }); });
  const mean = WHO.map((_, j) => R.reduce((a, r) => a + r.w[j], 0) / R.length), base = {}; for (const r of R) (base[kind(r.q)] = base[kind(r.q)] || []).push(r);
  console.log(`${lv}: wins on average ${WHO.map((t, j) => `${t} ${Math.round(mean[j])}%`).join(', ')}`);
  for (const k in base) console.log('  ' + k.padEnd(6), WHO.map((t, j) => `${t} ${Math.round(base[k].reduce((a, r) => a + r.w[j], 0) / base[k].length)}%`).join('  '));
  /* out of line: 25 points away from what this player does against this kind of enemy */
  for (const r of R) { const b = base[kind(r.q)], off = WHO.map((_, j) => Math.round(r.w[j] - b.reduce((a, x) => a + x.w[j], 0) / b.length)); if (off.some(v => Math.abs(v) >= 25)) console.log('  out of line:', String(r.i + 1).padStart(2), r.q.name.padEnd(17), WHO.map((t, j) => `${t} ${r.w[j]}% (${off[j] > 0 ? '+' : ''}${off[j]})`).join('  ')); }
}
