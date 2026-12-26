/* The pretend 9-year-old. He plays the whole Adventure, wears the items he wins, goes back for more when a boss is too strong,
   and gets better at each move the more often he meets it. He only knows what the screen shows, and plays like a child:
   - he sees a warning, then needs time to choose a button: long for a new move, shorter for one he knows, never the same twice;
   - he keeps hitting when he should stop, holds Block out of fear, and repeats the last button when blows come fast;
   - he looks away for a moment now and then, more often the longer he has played, and presses all over the place after a hit;
   - his finger sometimes lands beside the button or on the one next to it;
   - a special move has to be worked out before he gets it right;
   - he picks items by their Power or because they look good, forgets the scrap, tries again too soon, and stops for the day after losing too often.
   Prints how many wins and losses each row takes, and where he gets stuck.
   node versions/kid.js [levels, e.g. kid,easy,rookie] [children] [talent 0-1]
   Where the numbers in WHO come from: see "The testers" in README.md. Only the choosing time is measured in real children;
   the others are guesses until they are compared with a real play log. This file is not part of the game. */
const LEVELS = require('./levels.js'), A = require('./adventure/rules.js');
function rng(a) { a >>>= 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const WHO = {
  choose: 0.72 /* seconds from a warning he does not know yet to the button; children of 7-9 need 0.80, of 10-12 0.62 with four buttons */, known: 0.5 /* the same for a move he has met very often */,
  uneven: 0.15 /* how much that differs from one time to the next */, see: 0.22 /* how late he sees where things are */, timing: 0.11 /* how far off his timing is */,
  slip: 0.04 /* the button next to it */, beside: 0.05 /* no button at all */, away: 0.03 /* looks away, times a second */, greed: 0.5 /* keeps hitting although a warning is on */, fear: 0.35 /* holds Block early */,
  taps: 3.8 /* presses a second when he hits */, patience: 0.45, combo: 0.4 /* ends light, light with a heavy */ };
const child = (seed, talent) => { const r = rng(seed * 101 + 7), q = { rnd: rng(seed * 977 + 3), met: {}, seen: {}, tricks: {}, mins: 0 }; for (const k in WHO) { const u = talent === undefined ? r() : talent; q[k] = WHO[k] * (['taps', 'patience', 'combo'].includes(k) ? 0.8 + 0.4 * u : ['choose', 'known', 'see'].includes(k) ? 1.15 - 0.3 * u : 1.35 - 0.7 * u); } return q; };
const NEAR = { light: ['block', 'heavy'], heavy: ['light', 'ranged'], block: ['dodge', 'light'], dodge: ['block', 'ranged'], ranged: ['heavy', 'dodge'], heal: ['light'] }; // buttons next to each other

function mind(C, c) {
  const rnd = c.rnd, g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73 /* spread 1 */, look = [], crowdPlans = new Map(); let plan = null, key = '', nextTap = 0, panic = 0, hp = 1e9, press = null, downTo = 0, walk = 0, drinkAt = 0, guardAt = 0, gone = 0, last = '', lastAt = -9, trick = null;
  const n = m => c.met[m] || 0, meet = m => { c.met[m] = n(m) + 1; }, log = m => c.seen[m] || (c.seen[m] = { n: 0, hit: 0, wrong: 0 });
  const tap = (f, k, hold) => { const u = rnd(), worse = panic > f.t ? 2.5 : 1; if (u < c.beside * worse) return; if (u < (c.beside + c.slip) * worse) { const q = NEAR[k]; k = q[Math.floor(rnd() * q.length)]; } press = k; downTo = f.t + (hold || 0.06 + rnd() * 0.06); };
  /* How long he needs to choose, counted from the warning: slow for a new move, faster for one he knows, now and then much slower. */
  const choose = k => Math.max(0.28, c.known + (c.choose - c.known) * Math.exp(-k / 8) + g() * c.uneven * 0.75 - c.uneven * 0.5 - Math.log(1 - rnd() * 0.999) * c.uneven * 0.65);
  const at = f => { const r = f.r, o = { t: f.t, px: f.p.x, adv: f.trick ? C.advise(f) : null };
    if (r) { const s = r.blow, m = r.mv, w = r.state === 'wind'; o.state = r.state; o.x = r.x; o.up = r.up; if (w) { o.id = s ? s.m : m.id; o.from = f.t - r.t; o.key = Math.round((f.t - r.t) * 60) + o.id; o.red = s ? !!s.red : !!m.red; o.green = !!(s && s.green); o.land = f.t + r.dur - r.t; o.next = !!(s && r.si > 0); o.zone = C.zone ? C.zone(f) : null; } if (r.parts) { const q = C.exposed(f)[0]; o.part = q ? r.x + r.dir * q.now * r.d.z : null; } }
    else o.foes = f.foes.filter(e => !e.gone && e.state !== 'under').map(e => ({ id: e.id, k: e.k, x: e.x, y: e.y, s: e.state, from: f.t - e.t, land: e.state === 'wind' ? f.t + e.dur - e.t + (e.d.boom || e.d.shot || e.k === 'mole' ? 0 : 0.25) : 0, key: e.state === 'wind' ? e.id + ':' + Math.round((f.t - e.t) * 60) : '', big: e.d.elite, boom: e.d.boom }));
    return o; };
  return f => {
    const p = f.p, o = {}, t = f.t, go1 = v => { walk = v; o[v > 0 ? 'right' : 'left'] = true; }; look.push(at(f)); if (look.length > Math.round(c.see * 60) + 1) look.shift(); const s = look[0];
    if (p.hp < hp - 0.5 && rnd() < 0.5) panic = t + 0.6 + rnd() * 0.8; hp = p.hp;
    if (press && t < downTo) { o[press] = true; if (walk) go1(walk); return o; } press = null;
    /* Looks away: his fingers go on with what they were doing, or stop. */
    if (t > gone && rnd() < c.away * (1 + Math.min(1, c.mins / 20)) / 60) gone = t + 0.5 + rnd() * 1.2; if (t < gone) { if (walk && gone - t > 0.5) go1(walk); return o; }
    walk = 0; if (t < c.choose) return o;
    const go = (x, near) => { const d = x - s.px; if (Math.abs(d) > near) { go1(Math.sign(d)); return true; } return false; }, mash = k => { if (t > nextTap) { nextTap = t + (1 / c.taps) * (0.8 + rnd() * 0.5); tap(f, k); if (press) o[press] = true; } };
    const act = (k, hold) => { last = k; lastAt = t; tap(f, k, hold); if (press) o[press] = true; };
    if (f.r && f.trick) { /* a special move: first he has to work out what it wants */
      const k = f.trick.k, a = s.adv || {}; if (!trick || trick.of !== f.trick) { const m = c.tricks[k] || 0; c.tricks[k] = m + 1; trick = { of: f.trick, m, gets: t + (rnd() < 0.3 + 0.6 * (1 - Math.exp(-m / 3)) ? choose(m * 3) : 1.5 + rnd() * 2.5), now: '', at: 0 }; }
      if (t < trick.gets) { if (rnd() < 0.5) mash('light'); return o; }
      const now = (a.press || '') + (a.go === undefined ? '' : Math.sign(a.go - s.px)) + (a.once === undefined ? '' : a.once); if (now !== trick.now) { trick.now = now; trick.at = t + Math.max(0.05, choose(trick.m * 3) - c.see - 0.15); }
      if (t < trick.at) return o; if (a.go !== undefined && Math.abs(a.go - s.px) > 60) go1(Math.sign(a.go - s.px)); if (a.press) mash(rnd() < 0.1 + 0.2 * Math.exp(-trick.m / 2) ? NEAR[a.press][0] : a.press); return o;
    }
    if (f.r) {
      if (s.key && s.key !== key) { key = s.key; meet(s.id); const k = n(s.id), fresh = Math.exp(-k / 8), again = s.next && t - lastAt < 1 && rnd() < 0.5 /* the same button once more */, right = s.red ? 'dodge' : 'block', mix = rnd() < 0.07 + 0.25 * fresh, b = again ? last : mix ? (s.red ? 'block' : 'dodge') : right, able = s.from + choose(k) * (again ? 0.6 : 1), hug = b === 'block' && rnd() < c.fear;
        plan = { land: s.land, zone: s.zone, k: s.green ? 'dodge' : b, green: s.green, miss: rnd() < 0.05 + 0.25 * fresh, hug, when: Math.max(able, s.land - (hug ? 0.3 + rnd() * 0.4 : b === 'dodge' ? 0.15 : 0.1) + g() * c.timing * (1 + 0.6 * fresh)), able, greedy: rnd() < c.greed * (0.4 + 0.6 * fresh) * (p.hp < p.max * 0.35 ? 0.5 : 1) }; const q = log(s.id); q.n++; if (b !== right && !s.green) q.wrong++; }
      if (plan && plan.green && !plan.miss && t > plan.able && t < plan.land - 0.2) { if (!go(s.x, 250 + f.r.d.half * 0.5)) mash('light'); return o; }
      if (plan && plan.green && t >= plan.land - 0.2) plan.green = false;
      if (plan && !plan.miss && t >= plan.when) { const q = plan, inz = !q.zone || (s.px > q.zone[0] - 120 && s.px < q.zone[1] + 120); plan = null; if (inz) { if (q.k === 'dodge') go1((rnd() < 0.7 ? 1 : -1) * (Math.sign(s.px - f.r.x) || 1)); act(q.k, q.hug ? Math.max(0.1, q.land - t + 0.15) : 0); return o; } }
      if (plan && t > plan.land + 0.1) plan = null;
      if (plan && !plan.miss && s.state === 'wind') { if (panic > t) { if (rnd() < 0.05) mash(['block', 'dodge', 'light'][Math.floor(rnd() * 3)]); } else if (plan.greedy && !s.up && t < plan.when - 0.05) { if (!go(s.x, f.r.d.half * (f.r.d.z || 1) + 230)) mash('light'); } return o; } // waits for it, or cannot wait
    } else {
      for (const e of s.foes) if (e.key && !crowdPlans.has(e.key) && Math.abs(e.x - s.px) < (e.big ? 900 : 520)) { meet(e.k); const fresh = Math.exp(-n(e.k) / 14), see = rnd() < (e.big ? 0.75 : 0.5) - 0.25 * fresh, hug = rnd() < c.fear * 0.6, q = log(e.k); q.n++; crowdPlans.set(e.key, { see, hug, x: e.x, when: Math.max(e.from + choose(n(e.k) / 2), e.land - (hug ? 0.35 : 0.12) + g() * c.timing * (1 + 0.5 * fresh)), k: !hug && (e.boom || rnd() < 0.5) ? 'dodge' : 'block', land: e.land }); }
      for (const [k, q] of crowdPlans) { if (t > q.land + 0.15) { crowdPlans.delete(k); continue; } if (q.see && t >= q.when) { q.see = false; if (t < guardAt) continue; guardAt = t + 0.8 + rnd() * 0.6; /* one thing at a time */ if (q.k === 'dodge') go1((rnd() < 0.65 ? 1 : -1) * (Math.sign(s.px - q.x) || 1)); act(q.k, q.hug ? 0.5 : 0); return o; } }
    }
    if (p.cans && p.hp < p.max * 0.4 && t > drinkAt) { drinkAt = t + 0.6; if (rnd() < 0.22) { act('heal'); return o; } }
    if (panic > t) { mash(['light', 'light', 'light', 'dodge', 'block', 'heavy'][Math.floor(rnd() * 6)]); return o; }
    const hot = f.r ? p.fire >= C.P.fire : p.power >= C.P.power; if (hot && t > nextTap && rnd() < 0.008) { nextTap = t + 0.3; act('ranged'); return o; }
    const swing = many => mash(p.link === 2 && rnd() < c.combo ? 'heavy' : rnd() < (many ? 0.3 : 0.12) ? 'heavy' : 'light');
    if (f.r) {
      const openNow = ['rec', 'stun', 'wobble', 'stuck', 'down'].includes(s.state), tx = s.part || s.x, near = s.part ? 170 : f.r.d.half * (f.r.d.z || 1) + 170; if (p.carry) { mash('light'); return o; }
      if (go(tx, openNow ? near : near + 130) && openNow) return o;
      if (openNow || ((!s.up || rnd() < 0.1) && t > nextTap && rnd() < c.patience * 0.4)) swing(); else if (t > nextTap) nextTap = t + (1 / c.taps) * (0.8 + rnd() * 0.5);
    } else { const list = s.foes.filter(e => e.s !== 'fly' && e.y < 330); if (!list.length) return o; const a = list.reduce((x, y) => Math.abs(x.x - s.px) < Math.abs(y.x - s.px) ? x : y), close = list.filter(e => Math.abs(e.x - s.px) < 300 * p.size).length; if (go(a.x, 190 * p.size)) return o; go1(a.x > s.px ? 1 : -1); swing(close >= 3); walk = 0; }
    return o;
  };
}
/* One fight. Counts which move hurt him. */
function fight(i, level, c, seed, s) {
  const q = A.steps[i], C = require(`./${q.game}/core.js`), f = C.create(q.stage, level, seed), b = mind(C, c), count = {}; let m = '', near = '';
  while (!f.over) { C.step(f, b(f)); if (f.r) { if (f.r.state === 'wind') m = f.r.blow ? f.r.blow.m : f.r.mv.id; } else { const e = f.foes.filter(e => e.state === 'dash' || e.state === 'rest').sort((a, z) => Math.abs(a.x - f.p.x) - Math.abs(z.x - f.p.x))[0]; near = e ? e.k : 'bomb'; } for (const e of f.events) { count[e.type] = (count[e.type] || 0) + 1; if (e.type === 'hurt') { const k = f.r ? m : near; (c.seen[k] || (c.seen[k] = { n: 1, hit: 0, wrong: 0 })).hit++; } } f.events.length = 0; }
  if (s) A.note(s, i, f); return { win: f.over === 'win', t: f.t, count };
}
/* What he does with the item in the crate, as a child would: he looks at the Power and the colour, sometimes just likes it, and only now and then opens the Workshop. */
function dress(s, c) {
  const Loot = require('./loot.js'), L = A.at(s), q = L.box; if (!q) return; const more = Loot.power(q) > Loot.power(L.worn[q.slot]), like = q.c >= 3 ? 0.35 : 0.08;
  A.choose(s, c.rnd() < (more ? 0.92 : like) ? 'wear' : c.rnd() < 0.4 ? 'keep' : 'scrap'); if (L.box) A.choose(s, 'scrap'); // the bag was full
  if (c.rnd() < 0.3) { for (const x of L.bag.slice()) if (Loot.power(x) > Loot.power(L.worn[x.slot]) && c.rnd() < 0.7) Loot.wear(L, x); else if (c.rnd() < 0.3) Loot.drop(L, x); for (let k = 0; k < 12; k++) { const can = Object.values(L.worn).filter(x => Loot.canRaise(L, x, A.cap(s))); if (!can.length) break; Loot.raise(L, can[Math.floor(c.rnd() * can.length)], A.cap(s)); } }
}
/* The whole journey on one level, items and all. Row by row: he wins each of the three regular fights, then tries the boss. When a boss beats him he
   either tries again at once or goes back for one or two more items. After about 25 minutes he takes a break; after four losses in a row
   he has had enough and stops for the day. After a break he is fresh, but has forgotten a little. */
function journey(lv, seed, talent, most) {
  const Loot = require('./loot.js'), c = child(seed, talent), s = { level: lv, L: {} }, out = [], by = {}; A.fill(s); let n = 0, row, lost = 0; const L = () => A.at(s);
  const rest = () => { c.mins = 0; for (const k of ['met', 'tricks']) for (const m in c[k]) c[k][m] *= 0.8; };
  const go = i => { c.seen = by[i] = by[i] || {}; const boss = A.steps[i].boss, r = fight(i, A.level(LEVELS[lv], s, i), c, seed * 7717 + ++n * 131, s); row.secs += r.t; row.tries++; c.mins += (r.t + 20) / 60; if (boss && !row.boss++) row.first = r.win ? 1 : 0; if (r.win) { lost = 0; row.wins++; dress(s, c); } else { row.lost++; if (boss) row.bossLost++; lost++; row.streak = Math.max(row.streak, lost); if (lost >= 4) { row.quit++; lost = 0; rest(); } } if (c.mins > 25) rest(); return r.win; };
  for (let r = 0; r < 8; r++) { row = out[r] = { tries: 0, wins: 0, lost: 0, secs: 0, boss: 0, bossLost: 0, first: 0, streak: 0, quit: 0 }; const reg = [r * 4, r * 4 + 1, r * 4 + 2], b = r * 4 + 3; for (const i of reg) for (let k = 0; k < 14 && !A.won(s, i); k++) go(i);
    while (!A.won(s, b) && row.tries < (most || 45)) { if (!A.isOpen(s, b)) break; if (go(b)) break; if (c.rnd() < 0.4) continue; const want = row.wins + 1 + (c.rnd() < 0.5); for (let k = 0; k < 6 && row.wins < want; k++) go(reg[n % 3]); }
    row.power = Loot.might(L().worn); row.stuck = !A.won(s, b); row.scrap = L().scrap; if (row.stuck) L().won[A.steps[b].id] = 1; for (const i of reg) if (!A.won(s, i)) L().won[A.steps[i].id] = 1; }
  return { out, by, worn: L().worn };
}
/* The child for measuring one fight: how often he has met each move by the time he plays a level. */
const MET = { kid: 3, easy: 5, rookie: 8, fighter: 16, champion: 24 };
const ready = (lv, seed, talent) => { const c = child(seed, talent), k = MET[lv], old = m => new Proxy({}, { get: (o, q) => o[q] === undefined ? m : o[q] }); c.met = old(k); c.tricks = old(k / 4); c.mins = 10; return c; };
module.exports = { WHO, MET, child, ready, mind, fight, journey };
if (require.main === module) {
  const levels = (process.argv[2] || 'kid,easy,rookie').split(','), n = +process.argv[3] || 12, talent = process.argv[4] === undefined ? undefined : +process.argv[4];
  for (const lv of levels) {
    const all = Array.from({ length: n }, (_, k) => journey(lv, k + 1, talent)), avg = fn => all.reduce((a, j) => a + fn(j), 0) / n; console.log(`\n${lv}: ${n} children`);
    for (let r = 0; r < 8; r++) { const a = k => avg(j => j.out[r][k]), pct = (x, y) => Math.round(100 * x / Math.max(1e-9, y)) + '%'; console.log(`row ${r + 1}  wins ${a('wins').toFixed(1)}  losses ${a('lost').toFixed(1)}  wins regular fights ${pct(a('wins') - a('boss') + a('bossLost'), a('tries') - a('boss'))}, boss at the first try ${pct(a('first'), 1)}, boss tries ${a('boss').toFixed(1)}  most losses in a row ${a('streak').toFixed(1)}  stops for the day ${a('quit').toFixed(1)}  ${(a('secs') / 60).toFixed(0)} minutes  Power ${a('power').toFixed(0)}  stuck ${pct(avg(j => j.out[r].stuck ? 1 : 0), 1)}`); }
    console.log(`the whole level: ${(avg(j => j.out.reduce((a, r) => a + r.secs, 0)) / 3600).toFixed(1)} hours of fighting; items at the end: ${[0, 1, 2, 3, 4].map(c => avg(j => Object.values(j.worn).filter(q => q.c === c).length).toFixed(1)).join('/')} white/green/blue/purple/orange`);
  }
}
