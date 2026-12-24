#!/usr/bin/env node
/* Runs every demo on the Moves page and checks it really works:
   he is never hit, and every attack in the combo lands. */
const D = require('../src/data.js'), G = require('../src/guide.js');
const ids = [...Object.keys(G.OWN), ...Object.entries(G.FOES).flatMap(([r, m]) => Object.keys(m).map(k => r + '.' + k))];
let bad = 0;
for (const r of D.CUP.rivals) for (const m of D.RIVALS[r].moves) if (!G.FOES[r][m.id]) { bad++; console.log('no guide entry for', r, m.id); }
for (const id of ids) {
  const o = G.demo(id), log = []; let hits = 0, hurt = 0;
  while (!o.over) { o.tick(); for (const e of o.f.events) { if (e.type === 'hitRival') { hits++; log.push((e.heavy ? 'HEAVY' : 'hit') + (e.open ? ' (open)' : '')); } if (e.type === 'hitPlayer') hurt++; if (['perfect', 'blocked', 'dodged', 'broken', 'wobble', 'landed'].includes(e.type)) log.push(e.type); } o.f.events.length = 0; }
  const want = o.g.do.filter(k => ['light', 'heavy', 'ranged'].includes(k)).length, ok = hits >= want && !hurt && o.f.t < 11.9; if (!ok) bad++;
  console.log((ok ? 'ok  ' : 'BAD ') + id.padEnd(13), o.f.t.toFixed(1) + 's', log.join(', '), ok ? '' : `wanted ${want} hits, took ${hurt}`);
}
process.exit(bad ? 1 : 0);
