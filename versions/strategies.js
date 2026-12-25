/* Looks for loopholes: plays every fight with cheap habits that never watch the enemy, and prints how often each one wins.
   A cheap habit should win far less often than the casual player, who does watch.
   node versions/strategies.js [showdown|rampage|titan|all] [fights] [level] */
const L = require('./levels.js');
const every = (n, k) => i => i % n < 3 ? { [k]: true } : {};
const seq = (gap, ...ks) => i => { const s = Math.floor(i / gap) % ks.length; return i % gap < 3 && ks[s] ? { [ks[s]]: true } : {}; };
const toward = f => { const p = f.p, t = f.r ? f.r.x : (f.foes.filter(e => !e.gone).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0] || p).x; return t; };
const go = (f, near) => { const d = toward(f) - f.p.x; return Math.abs(d) > near ? { [d > 0 ? 'right' : 'left']: true } : {}; };
const away = f => ({ [toward(f) > f.p.x ? 'left' : 'right']: true });
const part = f => { const q = f.r && f.r.parts && f.r.order.map(k => f.r.parts[k]).find(a => a.open > 0 && !a.gone); if (!q) return null; const d = f.r.x + f.r.dir * q.now * f.r.d.z - f.p.x; return Math.abs(d) > 170 ? { [d > 0 ? 'right' : 'left']: true } : {}; };
const oil = (f, i) => f.p.cans && f.p.hp < f.p.max * 0.45 && i % 9 < 3 ? { heal: true } : null;
const near = f => f.r ? f.r.d.half * (f.r.d.z || 1) + 160 : 170;
const fight = (keys, move) => (f, i) => oil(f, i) || Object.assign({}, part(f) || (move ? move(f, i) : go(f, near(f))), keys(i));
const S = {
  'stand still': () => ({}),
  'only roll, back and forth': (f, i) => Object.assign({ [Math.floor(i / 60) % 2 ? 'left' : 'right']: true }, every(26, 'dodge')(i)),
  'only roll into them': (f, i) => Object.assign(go(f, 0), every(26, 'dodge')(i)),
  'roll, bite, roll, bite': fight(seq(16, 'dodge', 'light')),
  'two rolls, two bites': fight(seq(20, 'dodge', 'dodge', 'light', 'light')),
  'roll, bite, bite, Heavy': fight(seq(18, 'dodge', 'light', 'light', 'heavy')),
  'roll, and Fire when full': (f, i) => Object.assign({ [Math.floor(i / 60) % 2 ? 'left' : 'right']: true }, seq(13, 'dodge', 'ranged')(i)),
  'roll and heavy': fight(seq(30, 'dodge', 'heavy')),
  'hold Block': (f, i) => ({ block: true }),
  'mash Block': (f, i) => i % 16 < 8 ? { block: true } : {},
  'mash Block slowly': (f, i) => i % 50 < 10 ? { block: true } : {},
  'mash Block, Heavy between': fight(seq(28, 'block', 'heavy')),
  'mash Block, bite between': fight(seq(14, 'block', 'light')),
  'hold Block, bite when open': (f, i) => { const o = part(f); if (o || (f.r && ['rec', 'stun', 'wobble', 'down'].includes(f.r.state))) return Object.assign(o || go(f, near(f)), every(12, 'light')(i)); return { block: true }; },
  'mash Light': fight(every(12, 'light')),
  'mash Heavy': fight(every(24, 'heavy')),
  'Light Light Heavy, over and over': fight(seq(13, 'light', 'light', 'heavy', null, null)),
  'corner, mash Light': (f, i) => f.p.x > 260 ? { left: true } : Object.assign({}, every(12, 'light')(i), { [toward(f) > f.p.x ? 'right' : 'left']: i % 12 === 0 }),
  'corner, mash Heavy': (f, i) => f.p.x > 260 ? { left: true } : every(24, 'heavy')(i),
  'run away, Fire when full': (f, i) => oil(f, i) || Object.assign(away(f), every(20, 'ranged')(i), Math.floor(i / 40) % 2 ? every(40, 'dodge')(i) : {}),
  'stay far, run in when open': (f, i) => { const o = part(f); if (o || (f.r && ['rec', 'stun', 'wobble', 'down'].includes(f.r.state))) return Object.assign(o || go(f, near(f)), seq(13, 'light', 'light', 'heavy', null)(i)); return oil(f, i) || (Math.abs(toward(f) - f.p.x) < 900 ? away(f) : {}); },
  'every button at random': (f, i, rnd) => { const o = go(f, 150); for (const k of ['light', 'heavy', 'block', 'dodge', 'ranged', 'heal']) if (rnd() < 0.05) o[k] = true; return o; },
};
function play(C, stage, level, strat, seed) { let a = seed * 7919 + 13; const rnd = () => (a = (a * 48271) % 2147483647) / 2147483647; const f = C.create(stage, level, seed * 77 + 5); let i = 0; while (!f.over) { C.step(f, strat(f, i++, rnd) || {}); f.events.length = 0; } return f; }
module.exports = { S, play };
if (require.main === module) {
  const which = process.argv[2] || 'all', n = +process.argv[3] || 30, lv = process.argv[4] || 'fighter';
  for (const v of which === 'all' ? ['rampage', 'showdown', 'titan'] : [which]) {
    const C = require(`./${v}/core.js`), rate = fn => C.stages.map(st => { let w = 0, t = 0; for (let k = 0; k < n; k++) { const f = fn(st, k); if (f.over === 'win') w++; t += f.t; } return String(Math.round(w / n * 100)).padStart(4) + '%' + String(Math.round(t / n)).padStart(4) + 's'; }).join('');
    console.log(`\n${v} (${lv})`.padEnd(38) + C.stages.map(s => s.padStart(10)).join(''));
    const bot = sk => (st, k) => { const f = C.create(st, L[lv], k * 77 + 5), b = C.bot(sk, k * 31 + 9); while (!f.over) { C.step(f, b(f)); f.events.length = 0; } return f; };
    console.log('CASUAL PLAYER, watching'.padEnd(37) + rate(bot('casual')));
    for (const s in S) console.log(s.padEnd(37) + rate((st, k) => play(C, st, L[lv], S[s], k)));
  }
}
