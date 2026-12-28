/* Does the pretend player play like a real one? Takes the open play log, lets a pretend player of kid.js fight every real fight again, and prints both side by side:
   wins, length, health left, buttons a minute, perfect blocks and dodges, hits taken.
   Fights that say what he wore are played in exactly those items; for older ones the items are rebuilt from his wins.
   Only compare fights from the version of the game that is in this folder: give the first version number that has it (v in the log).
   curl https://scrapasaurs-default-rtdb.firebaseio.com/fights.json > fights.json
   node versions/replay.js fights.json                                  lists the players
   node versions/replay.js fights.json "Copper Raptor 42" striker 34    compares one of them, from version 34 on */
const fs = require('fs'), A = require('./adventure/rules.js'), Loot = require('./loot.js'), LVL = require('./levels.js'), Kid = require('./kid.js'); globalThis.SSCloudAddress = ''; const Cloud = require('../cloud/cloud.js');
const all = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) || {}, name = process.argv[3], type = process.argv[4] || 'striker', from = +process.argv[5] || 0, REPS = 12;
const read = w => Object.keys(all[w]).sort().map(k => JSON.parse(all[w][k])).map(q => Object.assign(q, { i: A.steps.findIndex(a => a.game === q.game && a.stage === q.fight) })).filter(q => q.i >= 0);
if (!name) { for (const w in all) { const L = read(w); console.log(Cloud.alias(w).padEnd(24), L.length, 'fights, versions', [...new Set(L.map(q => q.v || 'old'))].join(' ')); } process.exit(); }
const F = read(Object.keys(all).find(w => Cloud.alias(w) === name)).filter(q => (q.v || 0) >= from && q.end !== 'left'), G = {}, B = ['light', 'heavy', 'block', 'dodge'];
const worn = gear => { const o = Loot.plain(); let id = 1; for (const k in gear) { const [t, c, lv, pts] = gear[k]; if (t !== 'plain') o[k] = { id: id++, slot: k, t, c, lv, s: shares(k, c, lv, pts) }; } return o; };
/* the log has the points of a stat; an item keeps how good the roll was, so find the roll that gives these points */
function shares(slot, c, lv, pts) { const s = {}; for (const k in pts) { let lo = 0, hi = 1.5; for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; Loot.stats({ id: 1, slot, t: 'x', c, lv, s: { [k]: m } })[k] < pts[k] ? lo = m : hi = m; } s[k] = hi; } return s; }
for (let r = 0; r < REPS; r++) {
  const s = { level: 'rookie', L: {} }, c = Kid.ready('rookie', r * 2 + 1, undefined, type); for (const l of A.LV) { s.level = l; A.fill(s); }
  for (const q of F) {
    s.level = q.level; const M = A.at(s); if (q.i >= 32) M.cloud = 1; const st = A.steps[q.i], C = require(`./${st.game}/core.js`), f = C.create(st.stage, A.gear(LVL[q.level], q.gear ? worn(q.gear) : M.worn, q.i, q.level), r * 7717 + q.i * 131 + 5), b = Kid.mind(C, c), n = { light: 0, heavy: 0, block: 0, dodge: 0, perfect: 0, dodged: 0, hits: 0 }; let was = {};
    while (!f.over) { const o = b(f); for (const k of B) if (o[k] && !was[k]) n[k]++; was = o; C.step(f, o); for (const e of f.events) if (e.type === 'hurt') n.hits++; else if (e.type === 'perfect' || e.type === 'dodged') n[e.type]++; f.events.length = 0; }
    const key = q.level + ' ' + (st.game === 'rampage' ? 'crew' : st.boss ? 'boss' : st.game === 'titan' ? 'giant' : 'duel'), g = G[key] = G[key] || { n: 0, real: {}, sim: {} }, add = (o, k, v) => o[k] = (o[k] || 0) + v; g.n++; let hits = 0; for (const k in q.hit) hits += q.hit[k];
    add(g.real, 'win', q.end === 'win'); add(g.sim, 'win', f.over === 'win'); add(g.real, 'secs', q.secs); add(g.sim, 'secs', f.t); if (q.end === 'win') add(g.real, 'health', q.health); if (f.over === 'win') add(g.sim, 'health', 100 * f.p.hp / f.p.max); for (const k of B) add(g.real, k, q.press[k] || 0); add(g.real, 'perfect', q.count.perfect || 0); add(g.real, 'dodged', q.count.dodged || 0); add(g.real, 'hits', hits); for (const k in n) add(g.sim, k, n[k]);
    if (q.end === 'win') { A.note(s, q.i, { over: 'win', oil: !!q.count.healed, t: q.secs, p: { hp: 1, max: 1 }, r: { lives: 1, core: 1, max: 1, d: { lives: 1 } } }); const x = M.box; if (x) { A.choose(s, Loot.power(x) > Loot.power(M.worn[x.slot]) ? 'wear' : 'scrap'); for (let k = 0; k < 20; k++) { const can = Object.values(M.worn).filter(y => Loot.canRaise(M, y, A.cap(s))); if (!can.length) break; Loot.raise(M, can[k % can.length], A.cap(s)); } } }
  }
}
for (const k of Object.keys(G).sort()) { const g = G[k], row = o => `won ${Math.round(100 * (o.win || 0) / g.n)}%`.padEnd(10) + `${Math.round(o.secs / g.n)}s`.padEnd(5) + `health ${o.win ? Math.round((o.health || 0) / o.win) : '-'}`.padEnd(11) + 'a minute: ' + ['light', 'heavy', 'block', 'dodge', 'perfect', 'dodged', 'hits'].map(b => b + ' ' + Math.round(60 * (o[b] || 0) / o.secs)).join(', '); console.log(`${k} (${g.n / REPS} fights)\n   real     ${row(g.real)}\n   pretend  ${row(g.sim)}`); }
