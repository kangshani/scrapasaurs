/* The pretend players. They play the whole Adventure, wear the items they win, go back for more when a boss is too strong, and get better at each move the more
   often they meet it. They only know what the screen shows. Their habits (WHO, TYPES) were fitted to real play logs: replay.js plays the real fights again
   and compares. What they do: see a warning, choose a button, tap it a few times until the blow lands, stay in rhythm during a string, hit all the time in
   between, sometimes miss the button or look away, and work out a special move before it goes right. They pick items by Power or because they look good,
   forget the scrap, try again too soon, and stop for the day after losing too often. balance.js and skull.js use them.
   Prints how many wins and losses each row takes, and where they get stuck.
   node versions/kid.js [levels, e.g. kid,easy,rookie] [players] [talent 0-1]   This file is not part of the game. */
const LEVELS = require('./levels.js'), A = require('./adventure/rules.js');
function rng(a) { a >>>= 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const WHO = {
  choose: 0.6 /* seconds from a warning he does not know yet to the button */, known: 0.4 /* the same for a move he has met very often */, uneven: 0.15 /* how much that differs from one time to the next */,
  see: 0.12 /* how late he sees where things are */, lead: 0.42 /* how long before the blow he would like to press */, spread: 0.17 /* how much that differs */, again: 0.24 /* he taps the button again after this long */, repeat: 0.7 /* how often he does */,
  flow: 0.2 /* how long before he answers the next blow of a string */, roll: 8, guard: 4 /* rolls and blocks a minute without any warning */, wrong: 0.05 /* the wrong one of Block and Dodge */, miss: 0.05 /* does nothing */, slip: 0.03 /* the button next to it */, beside: 0.04 /* no button at all */, away: 0.02 /* looks away, times a second */, greed: 0.5 /* keeps hitting although a warning is on */,
  taps: 3 /* presses a second when he hits */, eager: 0.6 /* hits even when the enemy is not open */, heavy: 0.2 /* a Heavy instead of a Light */, combo: 0.4 /* ends light, light with a heavy */,
  crowdHeavy: 0.4 /* the same in a crowd */, crowdRoll: 10 /* rolls a minute in a crowd */, crowdCare: 0.4 /* reacts to a warning in a crowd */, crowdDodge: 0.5 /* with a roll instead of a block */, crowdEager: 0.5 /* hits while he is still running */, crowdFar: 190 /* how close he gets before he hits */ };
/* Two kinds of player, fitted to real play logs with replay.js. The striker hits all the time; the blocker watches and taps Block.
   These two are children, and the win rates of balance.js are theirs. The roller is a grown-up who never blocks: he only helps to compare enemies (enemies.js). */
const TYPES = {
  striker: {choose: 0.556, known: 0.4, lead: 0.462, spread: 0.157, again: 0.2, repeat: 0.8, wrong: 0.061, miss: 0.027, greed: 0.515, eager: 0.8, heavy: 0.148, away: 0.014, uneven: 0.166, flow: 0.2, roll: 14, guard: 0.169, taps: 4.5, combo: 0.301, see: 0.098, crowdTaps: 4.635, crowdCombo: 0.397, crowdSee: 0.216, crowdCare: 0.072, crowdDodge: 0.553, crowdFar: 190, crowdEager: 0.836, crowdHeavy: 0.5, crowdRoll: 5},
  blocker: {choose: 0.646, known: 0.419, lead: 0.255, spread: 0.092, again: 0.207, repeat: 0.8, wrong: 0.043, miss: 0.024, greed: 0.485, eager: 0.676, heavy: 0.081, away: 0.019, uneven: 0.174, flow: 0.2, roll: 13.813, guard: 2.244, taps: 4.705, combo: 0.358, see: 0.181, crowdTaps: 3.5, crowdCombo: 0.297, crowdSee: 0.15, crowdCare: 0.346, crowdDodge: 0.5, crowdFar: 190, crowdEager: 0.6, crowdHeavy: 0.88, crowdRoll: 50},
  roller: {choose: 0.466, known: 0.2, lead: 0.16, spread: 0.05, again: 0.435, repeat: 0.05, wrong: 0.01, miss: 0.02, greed: 0.15, eager: 0.288, heavy: 0.148, away: 0.005, uneven: 0.166, flow: 0.15, roll: 0, guard: 0, taps: 4.5, combo: 0.434, see: 0.05, crowdTaps: 4.635, crowdCombo: 0.397, crowdSee: 0.216, crowdCare: 0.072, crowdDodge: 0.553, crowdFar: 190, crowdEager: 0.836, crowdHeavy: 0.05, crowdRoll: 27, rolls: 0.971, beside: 0.005, slip: 0.005} };
const child = (seed, talent, type) => { const r = rng(seed * 101 + 7), q = { type: type || (seed % 2 ? 'blocker' : 'striker'), rnd: rng(seed * 977 + 3), met: {}, seen: {}, tricks: {}, mins: 0 }, W = Object.assign({}, WHO, TYPES[q.type]); for (const k in W) { const u = talent === undefined ? r() : talent; q[k] = W[k] * (['choose', 'known', 'see', 'uneven', 'spread', 'miss', 'slip', 'beside', 'away', 'wrong'].includes(k) ? 1.12 - 0.24 * u : 1); } return q; };
const NEAR = { light: ['block', 'heavy'], heavy: ['light', 'ranged'], block: ['dodge', 'light'], dodge: ['block', 'ranged'], ranged: ['heavy', 'dodge'], heal: ['light'] }; // buttons next to each other

function mind(C, c) {
  const rnd = c.rnd, g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73 /* spread 1 */, look = [], crowdPlans = new Map(); let plan = null, key = '', nextTap = 0, panic = 0, hp = 1e9, press = null, downTo = 0, walk = 0, drinkAt = 0, guardAt = 0, gone = 0, last = '', lastAt = -9, trick = null;
  if (C.STAGES && c.crowdTaps) c = Object.assign(Object.create(c), { taps: c.crowdTaps, combo: c.crowdCombo, see: c.crowdSee });
  const n = m => c.met[m] || 0, meet = m => { c.met[m] = n(m) + 1; }, log = m => c.seen[m] || (c.seen[m] = { n: 0, hit: 0, wrong: 0 });
  const tap = (f, k, hold) => { const u = rnd(), worse = panic > f.t ? 2.5 : 1; if (u < c.beside * worse) return; if (u < (c.beside + c.slip) * worse) { const q = NEAR[k]; k = q[Math.floor(rnd() * q.length)]; } press = k; downTo = f.t + (hold || 0.06 + rnd() * 0.06); };
  /* How long he needs to choose, counted from the warning: slow for a new move, faster for one he knows, now and then much slower. */
  const choose = k => Math.max(0.28, c.known + (c.choose - c.known) * Math.exp(-k / 8) + g() * c.uneven * 0.75 - c.uneven * 0.5 - Math.log(1 - rnd() * 0.999) * c.uneven * 0.65);
  const at = f => { const r = f.r, o = { t: f.t, px: f.p.x, adv: f.trick ? C.advise(f) : null };
    if (r) { const s = r.blow, m = r.mv, w = r.state === 'wind'; o.state = r.state; o.x = r.x; o.up = r.up; if (w) { o.id = s ? s.m : m.id; o.from = f.t - r.t; o.key = Math.round((f.t - r.t) * 60) + o.id; o.red = s ? !!s.red : !!m.red; o.green = !!(s && s.green); o.land = f.t + r.dur - r.t; o.next = !!(s && r.si > 0); o.zone = C.zone ? C.zone(f) : null; } if (r.parts) { const q = C.exposed(f)[0]; o.part = q ? r.x + r.dir * q.now * r.d.z : null; } }
    else o.foes = f.foes.filter(e => !e.gone && e.state !== 'under' && (e.ai !== 'fixer' || f.bare) /* he sees that nothing happens when he hits Cloudfixer through his clouds */).map(e => ({ id: e.id, k: e.k, x: e.x, y: e.y, s: e.state, from: f.t - e.t, land: e.state === 'wind' ? f.t + e.dur - e.t + (e.d.boom || e.d.shot || e.k === 'mole' || e.k === 'cloud' && e.mv === 'zap' ? 0 : 0.25) : 0, key: e.state === 'wind' ? e.id + ':' + Math.round((f.t - e.t) * 60) : '', big: e.d.elite, boom: e.d.boom }));
    return o; };
  return f => {
    const p = f.p, o = {}, t = f.t, go1 = v => { walk = v; o[v > 0 ? 'right' : 'left'] = true; }; look.push(at(f)); if (look.length > Math.round(c.see * 60) + 1) look.shift(); const s = look[0];
    if (p.hp < hp - 0.5 && rnd() < 0.5) panic = t + 0.6 + rnd() * 0.8; hp = p.hp;
    const swing = () => mash(p.link === 2 && rnd() < c.combo ? 'heavy' : rnd() < (f.r ? c.heavy : c.crowdHeavy) ? 'heavy' : 'light');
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
      if (a.due !== undefined) { /* it is a matter of timing, like a blow */
        const id = k + a.id + a.press; if (trick.due !== id) { trick.due = id; const fresh = Math.exp(-trick.m / 3); trick.fire = s.t + a.due - Math.max(0.03, c.lead + g() * c.spread * (1 + 0.5 * fresh)); trick.skip = rnd() < c.miss + 0.25 * fresh; trick.key = c.rolls && rnd() < c.rolls ? 'dodge' : rnd() < c.wrong + 0.15 * fresh ? (a.press === 'block' ? 'dodge' : 'block') : a.press; trick.from = t + choose(trick.m * 3) - c.see; }
        if (!trick.skip && t >= trick.fire && t >= trick.from) { trick.fire = s.t + a.due > t && rnd() < c.repeat ? t + c.again : 1e9; act(trick.key, 0); } return o; }
      if (t < trick.at) return o; if (a.go !== undefined && Math.abs(a.go - s.px) > 60) go1(Math.sign(a.go - s.px)); if (a.press) mash(rnd() < 0.1 + 0.2 * Math.exp(-trick.m / 2) ? NEAR[a.press][0] : a.press); return o;
    }
    if (f.r) {
      if (s.key && s.key !== key) { key = s.key; meet(s.id); const k = n(s.id), fresh = Math.exp(-k / 8), right = s.red || c.rolls && rnd() < c.rolls ? 'dodge' : 'block', b = rnd() < c.wrong + 0.2 * fresh ? (right === 'dodge' ? 'block' : 'dodge') : right, able = s.from + (s.next && t - lastAt < 1.2 ? c.flow * (b === last ? 1 : 1.8) * (0.8 + 0.4 * rnd()) /* in the middle of a string he is in rhythm */ : choose(k));
        plan = { land: s.land, zone: s.zone, k: s.green ? 'dodge' : b, green: s.green, miss: rnd() < c.miss + 0.2 * fresh, when: Math.max(able, s.land - Math.max(0.04, c.lead + g() * c.spread * (1 + 0.5 * fresh))), able, greedy: !s.next && rnd() < c.greed * (p.hp < p.max * 0.35 ? 0.6 : 1) }; const q = log(s.id); q.n++; if (b !== right && !s.green) q.wrong++; }
      if (plan && plan.green && !plan.miss && t > plan.able && t < plan.land - 0.2) { if (!go(s.x, 250 + f.r.d.half * 0.5)) mash('light'); return o; }
      if (plan && plan.green && t >= plan.land - 0.2) plan.green = false;
      if (plan && !plan.miss && t >= plan.when) { const q = plan, inz = !q.zone || (s.px > q.zone[0] - 120 && s.px < q.zone[1] + 120); if (t < q.land && rnd() < c.repeat) plan.when = t + c.again * (0.8 + 0.4 * rnd()); else plan = null; /* taps it again until the blow lands */ if (inz) { if (q.k === 'dodge') go1((rnd() < 0.7 ? 1 : -1) * (Math.sign(s.px - f.r.x) || 1)); act(q.k, 0); return o; } }
      if (plan && t > plan.land + 0.1) plan = null;
      if (plan && !plan.miss && s.state === 'wind') { if (panic > t) { if (rnd() < 0.05) mash(['block', 'dodge', 'light'][Math.floor(rnd() * 3)]); } else if (plan.greedy && !s.up && t < plan.when - 0.05) { if (!go(s.x, f.r.d.half * (f.r.d.z || 1) + 230)) swing(); } return o; } // waits for it, or cannot wait
    } else {
      for (const e of s.foes) if (e.key && !crowdPlans.has(e.key) && Math.abs(e.x - s.px) < (e.big ? 900 : 520)) { meet(e.k); const fresh = Math.exp(-n(e.k) / 14), see = rnd() < c.crowdCare * (e.big ? 1.6 : 1) * (1 - 0.5 * fresh), q = log(e.k); q.n++; crowdPlans.set(e.key, { see, x: e.x, when: Math.max(e.from + choose(n(e.k) / 2), e.land - 0.15 + g() * 0.11 * (1 + 0.5 * fresh)), k: e.boom || rnd() < c.crowdDodge ? 'dodge' : 'block', land: e.land }); }
      for (const [k, q] of crowdPlans) { if (t > q.land + 0.15) { crowdPlans.delete(k); continue; } if (q.see && t >= q.when) { q.see = false; if (t < guardAt) continue; guardAt = t + 0.6 + rnd() * 0.5; /* one thing at a time */ if (q.k === 'dodge') go1((rnd() < 0.65 ? 1 : -1) * (Math.sign(s.px - q.x) || 1)); act(q.k, 0); return o; } }
      if (rnd() < c.crowdRoll / 3600) { go1(rnd() < 0.5 ? 1 : -1); act('dodge'); return o; }
    }
    if (p.cans && p.hp < p.max * 0.4 && t > drinkAt) { drinkAt = t + 0.6; if (rnd() < 0.22) { act('heal'); return o; } }
    if (panic > t) { mash(['light', 'light', 'light', 'dodge', 'block', 'heavy'][Math.floor(rnd() * 6)]); return o; }
    const hot = f.r ? p.fire >= C.P.fire : p.power >= C.P.power; if (hot && t > nextTap && rnd() < 0.008) { nextTap = t + 0.3; act('ranged'); return o; }
    if (f.r) {
      if (!plan && rnd() < c.roll / 3600) { go1(rnd() < 0.5 ? 1 : -1); act('dodge'); return o; } if (!plan && rnd() < c.guard / 3600) { act('block'); return o; }
      const openNow = ['rec', 'stun', 'wobble', 'stuck', 'down'].includes(s.state), tx = s.part || s.x, near = s.part ? 170 : f.r.d.half * (f.r.d.z || 1) + 170; if (p.carry) { mash('light'); return o; }
      if (go(tx, openNow ? near : near + 130) && openNow) return o;
      if (openNow || ((!s.up || rnd() < 0.1) && t > nextTap && rnd() < c.eager)) swing(); else if (t > nextTap) nextTap = t + (1 / c.taps) * (0.8 + rnd() * 0.5);
    } else { const list = s.foes.filter(e => e.s !== 'fly' && e.y < 330); if (!list.length) return o; const a = list.reduce((x, y) => Math.abs(x.x - s.px) < Math.abs(y.x - s.px) ? x : y); const far = Math.abs(a.x - s.px) > c.crowdFar * p.size; go1(a.x > s.px ? 1 : -1); if (!far || Math.abs(a.x - s.px) < 700 && rnd() < c.crowdEager) swing(); if (!far) walk = 0; }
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
const MET = { kid: 3, easy: 6, rookie: 9, fighter: 15, champion: 20 };
const ready = (lv, seed, talent, type) => { const c = child(seed, talent, type), k = MET[lv], old = m => new Proxy({}, { get: (o, q) => o[q] === undefined ? m : o[q] }); c.met = old(k); c.tricks = old(k / 4); c.mins = 10; return c; };
module.exports = { WHO, TYPES, MET, child, ready, mind, fight, journey };
if (require.main === module) {
  const levels = (process.argv[2] || 'kid,easy,rookie').split(','), n = +process.argv[3] || 12, talent = process.argv[4] === undefined ? undefined : +process.argv[4];
  for (const lv of levels) {
    const all = Array.from({ length: n }, (_, k) => journey(lv, k + 1, talent)), avg = fn => all.reduce((a, j) => a + fn(j), 0) / n; console.log(`\n${lv}: ${n} children`);
    for (let r = 0; r < 8; r++) { const a = k => avg(j => j.out[r][k]), pct = (x, y) => Math.round(100 * x / Math.max(1e-9, y)) + '%'; console.log(`row ${r + 1}  wins ${a('wins').toFixed(1)}  losses ${a('lost').toFixed(1)}  wins regular fights ${pct(a('wins') - a('boss') + a('bossLost'), a('tries') - a('boss'))}, boss at the first try ${pct(a('first'), 1)}, boss tries ${a('boss').toFixed(1)}  most losses in a row ${a('streak').toFixed(1)}  stops for the day ${a('quit').toFixed(1)}  ${(a('secs') / 60).toFixed(0)} minutes  Power ${a('power').toFixed(0)}  stuck ${pct(avg(j => j.out[r].stuck ? 1 : 0), 1)}`); }
    console.log(`the whole level: ${(avg(j => j.out.reduce((a, r) => a + r.secs, 0)) / 3600).toFixed(1)} hours of fighting; items at the end: ${[0, 1, 2, 3, 4].map(c => avg(j => Object.values(j.worn).filter(q => q.c === c).length).toFixed(1)).join('/')} white/green/blue/purple/orange`);
  }
}
