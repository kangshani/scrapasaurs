/* How long and how hard each version is: node versions/simulate.js [showdown|rampage|titan] [fights] */
const L = { rookie: { dmg: 0.45, wind: 1.2, perfect: 0.3 }, fighter: { dmg: 1, wind: 1, perfect: 0.2 } };
const only = process.argv[2], n = +process.argv[3] || 300;
for (const v of ['showdown', 'rampage', 'titan']) {
  if (only && only !== v && only !== 'all') continue; let C; try { C = require(`./${v}/core.js`); } catch (e) { if (only) throw e; continue; }
  for (const lv of ['fighter', 'rookie']) for (const st of C.stages) {
    const row = [];
    for (const sk of C.skills) { let win = 0, ts = []; const sum = {};
      for (let i = 0; i < n; i++) { const f = C.create(st, L[lv], i * 77 + 5), b = C.bot(sk, i * 31 + 9); while (!f.over) { C.step(f, b(f)); f.events.length = 0; } if (f.over === 'win') { win++; ts.push(f.t); } else sum.lt = (sum.lt || 0) + f.t; for (const k in f.stats) if (typeof f.stats[k] === 'number') sum[k] = (sum[k] || 0) + f.stats[k]; }
      ts.sort((a, b) => a - b); row.push(`${sk} ${String(Math.round(win / n * 100)).padStart(3)}% ${ts.length ? Math.round(ts[ts.length >> 1]) + 's' : '--'}` + (process.argv[4] ? ' ' + JSON.stringify(Object.fromEntries(Object.entries(sum).map(([k, x]) => [k, +(x / n).toFixed(1)]))) : '')); }
    console.log(v.padEnd(9), lv.padEnd(8), st.padEnd(7), row.join(' | '));
  }
}
