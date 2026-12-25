/* Measures how hard every fight is and writes adventure/difficulty.js (the numbers on the map).
   A pretend child of middling talent plays each fight on each level with 0, 8, 16 and 24 upgrades. He cannot lose here:
   what counts is how much health the fight takes from him, as a share of all the health he has (oil and mid-fight repairs too).
   1.0 = it takes everything he has. The map turns that into 1 to 10.
   node versions/rate.js [fights each] [levels] [first fight to measure; the ones before it are kept] */
const fs = require('fs'), path = require('path'), L = require('./levels.js'), A = require('./adventure/adventure.js'), Kid = require('./kid.js');
const n = +process.argv[2] || 8, levels = (process.argv[3] || Object.keys(L).join(',')).split(','), KEYS = Object.keys(A.UPS);
function danger(i, lv, ups) {
  const q = A.steps[i], C = require(`./${q.game}/core.js`), save = { ups: {} }; for (let k = 0; k < ups; k++) save.ups[KEYS[k % KEYS.length]] = (save.ups[KEYS[k % KEYS.length]] || 0) + 1; let sum = 0;
  for (let k = 0; k < n; k++) {
    const c = Kid.child(k * 5 + i, 0.5); c.met = new Proxy({}, { get: (o, m) => o[m] === undefined ? 6 : o[m] }); const f = C.create(q.stage, A.level(L[lv], save, i), k * 131 + 17), b = Kid.mind(C, c), p = f.p; let lost = 0;
    while (!f.over) { const h0 = p.hp; C.step(f, b(f)); if (p.hp < h0) { lost += h0 - p.hp; } if (f.over === 'lose' && f.t < 200) { f.over = null; p.state = 'hurt'; p.t = 0; } for (const e of f.events) if (e.type === 'hurt' && p.hp <= 0) lost += Math.max(0, e.dmg - h0); if (p.hp < p.max * 0.5) p.hp = p.max * 0.5; f.events.length = 0; }
    const heal = f.m.heal, extra = q.game === 'showdown' ? C.P.heal * (C.RIVALS[q.stage].lives - 1) : q.game === 'titan' ? C.P.heal * 3 : C.P.growHeal * 3; sum += lost / (p.max * (1 + 0.6 * heal) + extra * heal);
  }
  return +(sum / n).toFixed(2);
}
if (require.main === module) {
  const file = path.join(__dirname, 'adventure/difficulty.js'), T = {}, from = (+process.argv[4] || 1) - 1; let old = {}; try { old = require(file); } catch (e) {} Object.assign(T, old);
  for (const lv of levels) { T[lv] = A.steps.map((q, i) => i < from && old[lv] && old[lv][i] || [0, 8, 16, 24].map(u => danger(i, lv, u))); console.log(lv, A.steps.map((q, i) => T[lv][i].join('/')).join(' ')); }
  if (process.argv[5]) fs.writeFileSync(process.argv[5], JSON.stringify(Object.fromEntries(levels.map(l => [l, T[l]]))));
  else fs.writeFileSync(file, `/* Written by rate.js: how much of his health each fight takes, with 0, 8, 16 and 24 upgrades. */\n(function (root) { const T = ${JSON.stringify(T)}; root.SSDifficulty = T; if (typeof module !== 'undefined') module.exports = T; })(typeof window !== 'undefined' ? window : globalThis);\n`);
}
module.exports = { danger };
