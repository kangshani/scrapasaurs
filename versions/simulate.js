/* How long and how hard each version is: node versions/simulate.js [showdown|rampage|titan] [fights] */
const L = { kid: { dmg: 0.25, wind: 1.5, perfect: 0.42, simple: true, power: 1.4 }, easy: { dmg: 0.34, wind: 1.35, perfect: 0.36, simple: true, power: 1.2 }, rookie: { dmg: 0.45, wind: 1.2, perfect: 0.3 }, fighter: { dmg: 1, wind: 1, perfect: 0.2 }, champion: { dmg: 1.2, wind: 0.92, perfect: 0.17 } };
const only = process.argv[2], n = +process.argv[3] || 300;
for (const v of ['showdown', 'rampage', 'titan']) {
  if (only && only !== v && only !== 'all') continue; let C; try { C = require(`./${v}/core.js`); } catch (e) { if (only) throw e; continue; }
  for (const lv of (process.env.LEVEL ? [process.env.LEVEL] : ['fighter', 'rookie', 'kid'])) for (const st of C.stages) {
    const row = [];
    for (const sk of C.skills) { let win = 0, ts = []; const sum = {};
      for (let i = 0; i < n; i++) { const f = C.create(st, L[lv], i * 77 + 5), b = C.bot(sk, i * 31 + 9); while (!f.over) { C.step(f, b(f)); f.events.length = 0; } if (f.over === 'win') { win++; ts.push(f.t); } else sum.lt = (sum.lt || 0) + f.t; for (const k in f.stats) if (typeof f.stats[k] === 'number') sum[k] = (sum[k] || 0) + f.stats[k]; }
      ts.sort((a, b) => a - b); row.push(`${sk} ${String(Math.round(win / n * 100)).padStart(3)}% ${ts.length ? Math.round(ts[ts.length >> 1]) + 's' : '--'}` + (process.argv[4] ? ' ' + JSON.stringify(Object.fromEntries(Object.entries(sum).map(([k, x]) => [k, +(x / n).toFixed(1)]))) : '')); }
    console.log(v.padEnd(9), lv.padEnd(8), st.padEnd(7), row.join(' | '));
  }
}
/* The Adventure: a casual player who takes the upgrades as they come. node versions/simulate.js adventure */
if (only === 'adventure') { const A = require('./adventure/adventure.js'); for (const lv of (process.env.LEVEL ? [process.env.LEVEL] : ['fighter', 'rookie', 'kid'])) for (const sk of ['beginner', 'casual', 'good']) { const s = { ups: {}, step: 0 }, row = [];
  A.steps.forEach((q, i) => { const C = require(`./${q.game}/core.js`); let w = 0; const ts = []; for (let k = 0; k < n; k++) { const f = C.create(q.stage, A.level(L[lv], s, i), k * 77 + 5), b = C.bot(sk, k * 31 + 9); while (!f.over) { C.step(f, b(f)); f.events.length = 0; } if (f.over === 'win') w++; ts.push(f.t); } ts.sort((a, b) => a - b); row.push(`${Math.round(w / n * 100)}% ${Math.round(ts[n >> 1])}s`); s.step = i + 1; const pick = A.offer(s)[i % 3]; if (pick) s.ups[pick] = (s.ups[pick] || 0) + 1; });
  console.log(lv.padEnd(8), sk.padEnd(9), row.join(' | ')); } }
