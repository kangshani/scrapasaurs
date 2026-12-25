/* The pretend 9-year-old. He plays the whole Adventure from the first fight, keeps his upgrades, tries again when he loses
   and gets better at each move the more often he meets it. He only knows what the screen shows, about a third of a second
   late: eye colour, the closing ring, where things are. He sometimes looks away, presses the wrong button, or panics.
   Prints how many tries each fight takes, where he gets stuck, and which moves he cannot read.
   node versions/kid.js [levels, e.g. kid,easy,rookie] [children] [talent 0-1]
   The numbers in WHO are guesses until they are compared with a real play log. */
const L = require('./levels.js'), A = require('./adventure/adventure.js');
function rng(a) { a >>>= 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const WHO = { react: 0.36 /* seconds to see and move */, timing: 0.085 /* how far off his timing is */, slip: 0.04, away: 0.1 /* not looking */, taps: 4.2 /* presses a second when he hits */, patience: 0.45 };
const child = (seed, talent) => { const r = rng(seed * 101 + 7), v = k => WHO[k] * (1.35 - 0.7 * (talent === undefined ? r() : talent)); return { rnd: rng(seed * 977 + 3), react: v('react'), timing: v('timing'), slip: v('slip'), away: v('away'), taps: WHO.taps, patience: WHO.patience, met: {}, seen: {} }; };
const NEAR = { light: ['block', 'heavy'], heavy: ['light', 'ranged'], block: ['dodge', 'light'], dodge: ['block', 'ranged'], ranged: ['heavy', 'dodge'], heal: ['light'] }; // buttons next to each other

function mind(C, c) {
  const rnd = c.rnd, g = () => rnd() + rnd() + rnd() + rnd() - 2, look = []; let plan = null, key = '', nextTap = 0, panic = 0, hp = 1e9, press = null, downTo = 0, walk = 0, drinkAt = 0, guardAt = 0; const crowdPlans = new Map();
  const n = m => c.met[m] || 0, meet = m => { c.met[m] = n(m) + 1; }, log = m => c.seen[m] || (c.seen[m] = { n: 0, hit: 0, wrong: 0 });
  const tap = (f, k) => { if (rnd() < c.slip * (panic > f.t ? 3 : 1)) { const q = NEAR[k]; k = q[Math.floor(rnd() * q.length)]; } press = k; downTo = f.t + 0.06; };
  const at = f => { const r = f.r, p = f.p, o = { t: f.t, adv: f.trick ? C.advise(f) : null };
    if (r) { const s = r.blow, m = r.mv, w = r.state === 'wind'; o.state = r.state; o.x = r.x; o.up = r.up; if (w) { o.id = s ? s.m : m.id; o.key = Math.round((f.t - r.t) * 60) + o.id; o.red = s ? !!s.red : !!m.red; o.green = !!(s && s.green); o.land = f.t + r.dur - r.t; o.ring = r.dur - r.t < 0.55; o.zone = C.zone ? C.zone(f) : null; o.linger = m && m.linger; o.dive = s && s.dive; } if (r.parts) { const q = C.exposed(f)[0]; o.part = q ? r.x + r.dir * q.now * r.d.z : null; } }
    else o.foes = f.foes.filter(e => !e.gone && e.state !== 'under').map(e => ({ id: e.id, k: e.k, x: e.x, y: e.y, s: e.state, land: e.state === 'wind' ? f.t + e.dur - e.t + (e.d.boom || e.d.shot || e.k === 'mole' ? 0 : 0.25) : 0, key: e.state === 'wind' ? e.id + ':' + Math.round((f.t - e.t) * 60) : '', big: e.d.elite, boom: e.d.boom }));
    return o; };
  return f => {
    const p = f.p, o = {}, t = f.t; look.push(at(f)); const late = Math.max(1, Math.round(c.react * 60)); if (look.length > late + 1) look.shift(); const s = look[0]; if (p.hp < hp - 0.5) { if (rnd() < 0.45) panic = t + 0.9; } hp = p.hp;
    if (press && t < downTo) { o[press] = true; return Object.assign(o, walk ? { [walk > 0 ? 'right' : 'left']: true } : {}); } press = null; walk = 0; if (t < c.react) return o;
    const go = (x, near) => { const d = x - p.x; if (Math.abs(d) > near) { walk = Math.sign(d); o[d > 0 ? 'right' : 'left'] = true; return true; } return false; };
    if (f.r && f.trick) { const a = s.adv || {}, late = c.met['trick:' + f.trick.k] = (c.met['trick:' + f.trick.k] || 0) + 1 / 300; if (a.go !== undefined && rnd() < 0.96) { walk = Math.sign(a.go - p.x); o[walk > 0 ? 'right' : 'left'] = true; } if (a.press && t > nextTap) { nextTap = t + (1 / c.taps) * (0.9 + rnd() * 0.6); if (rnd() < 0.9 - 0.3 * Math.exp(-late * 2)) { tap(f, a.press); o[press] = true; } } return o; }
    if (f.r) {
      if (s.key && s.key !== key) { key = s.key; meet(s.id); const k = n(s.id), eager = Math.exp(-k / 7), miss = rnd() < c.away + 0.28 * eager, mix = rnd() < 0.05 + 0.25 * eager; plan = { id: s.id, land: s.land, red: s.red, green: s.green, zone: s.zone, miss, k: s.green ? 'light' : (s.red !== mix) ? 'dodge' : 'block', when: s.land - (s.red ? 0.15 : 0.1) + g() * (c.timing * 1.7 + 0.07 * eager) }; const q = log(s.id); q.n++; if (mix && !s.green) q.wrong++; }
      if (plan && plan.green && !plan.miss && t < plan.land - 0.2) { if (!go(s.x, 250 + f.r.d.half * 0.5) && t > nextTap) { nextTap = t + 1 / c.taps; tap(f, 'light'); o[press] = true; } return o; }
      if (plan && plan.green && t >= plan.land - 0.2) { plan.green = false; plan.k = 'dodge'; }
      if (plan && !plan.miss && t >= plan.when) { const inz = !plan.zone || (p.x > plan.zone[0] - 120 && p.x < plan.zone[1] + 120); const k = plan.k; plan = null; if (inz) { if (k === 'dodge') { walk = rnd() < 0.7 ? Math.sign(p.x - f.r.x) || 1 : Math.sign(f.r.x - p.x) || 1; o[walk > 0 ? 'right' : 'left'] = true; } tap(f, k); o[press] = true; return o; } }
      if (plan && t > plan.land + 0.1) plan = null;
      if (plan && !plan.miss && s.state === 'wind') { if (panic > t || rnd() < 0.004) { if (t > nextTap) { nextTap = t + 0.25; tap(f, ['block', 'dodge', 'light'][Math.floor(rnd() * 3)]); o[press] = true; } } return o; } // waits for it
    } else {
      for (const e of s.foes) if (e.key && !crowdPlans.has(e.key) && Math.abs(e.x - p.x) < (e.big ? 900 : 520)) { meet(e.k); const eager = Math.exp(-n(e.k) / 12), see = rnd() < 0.62 - 0.32 * eager, q = log(e.k); q.n++; crowdPlans.set(e.key, { see, big: e.big, x: e.x, when: e.land - 0.12 + g() * (c.timing * 1.7 + 0.05), k: e.boom || rnd() < 0.5 ? 'dodge' : 'block', land: e.land }); }
      for (const [k, q] of crowdPlans) { if (t > q.land + 0.15) { crowdPlans.delete(k); continue; } if (q.see && t >= q.when) { q.see = false; if (t < guardAt) continue; guardAt = t + 0.7 + rnd() * 0.5; /* one thing at a time */ if (q.k === 'dodge') { walk = rnd() < 0.65 ? Math.sign(p.x - q.x) || 1 : Math.sign(q.x - p.x) || 1; o[walk > 0 ? 'right' : 'left'] = true; } tap(f, q.k); o[press] = true; return o; } }
    }
    if (p.cans && p.hp < p.max * 0.4 && t > drinkAt) { drinkAt = t + 0.5; if (rnd() < 0.35) { tap(f, 'heal'); o[press] = true; return o; } }
    if (panic > t && t > nextTap) { nextTap = t + 0.22; tap(f, ['light', 'light', 'dodge', 'block', 'heavy'][Math.floor(rnd() * 5)]); o[press] = true; return o; }
    const hot = f.r ? p.fire >= C.P.fire : p.power >= C.P.power; if (hot && t > nextTap && rnd() < 0.02) { nextTap = t + 0.3; tap(f, 'ranged'); o[press] = true; return o; }
    if (f.r) {
      const openNow = ['rec', 'stun', 'wobble', 'stuck', 'down'].includes(s.state), tx = s.part || s.x, near = s.part ? 170 : f.r.d.half * (f.r.d.z || 1) + 170; if (p.carry) { if (t > nextTap) { nextTap = t + 0.4; tap(f, 'light'); o[press] = true; } return o; }
      if (go(tx, openNow ? near : near + 130) && openNow) return o;
      if (t > nextTap) { nextTap = t + (1 / c.taps) * (0.8 + rnd() * 0.5); if (openNow || (!s.up || rnd() < 0.1) && rnd() < c.patience * 0.4) { tap(f, p.link === 2 && rnd() < 0.65 ? 'heavy' : rnd() < 0.12 ? 'heavy' : 'light'); o[press] = true; } }
    } else { const list = s.foes.filter(e => e.s !== 'fly' && e.y < 330); if (!list.length) return o; const a = list.reduce((x, y) => Math.abs(x.x - p.x) < Math.abs(y.x - p.x) ? x : y), close = list.filter(e => Math.abs(e.x - p.x) < 300 * p.size).length; if (go(a.x, 190 * p.size)) return o; o[a.x > p.x ? 'right' : 'left'] = true;
      if (t > nextTap) { nextTap = t + (1 / c.taps) * (0.8 + rnd() * 0.5); tap(f, p.link === 2 && rnd() < 0.65 ? 'heavy' : close >= 3 && rnd() < 0.35 ? 'heavy' : 'light'); o[press] = true; } }
    return o;
  };
}
/* One fight. Counts which move hurt him. */
function fight(i, level, c, seed) {
  const q = A.steps[i], C = require(`./${q.game}/core.js`), f = C.create(q.stage, level, seed), b = mind(C, c), count = {}; let m = '', near = '';
  while (!f.over) { C.step(f, b(f)); if (f.r) { if (f.r.state === 'wind') m = f.r.blow ? f.r.blow.m : f.r.mv.id; } else { const e = f.foes.filter(e => e.state === 'dash' || e.state === 'rest').sort((a, z) => Math.abs(a.x - f.p.x) - Math.abs(z.x - f.p.x))[0]; near = e ? e.k : 'bomb'; } for (const e of f.events) { count[e.type] = (count[e.type] || 0) + 1; if (e.type === 'hurt') { const k = f.r ? m : near; (c.seen[k] || (c.seen[k] = { n: 1, hit: 0, wrong: 0 })).hit++; } } f.events.length = 0; }
  return { win: f.over === 'win', t: f.t, count };
}
/* The whole journey: he tries each fight up to eight times. */
function journey(lv, seed, talent) {
  const c = child(seed, talent), save = { ups: {}, step: 0 }, out = [], by = {};
  for (let i = 0; i < A.steps.length; i++) { const level = A.level(L[lv], save, i), row = { tries: 0, secs: 0, stuck: true }; c.seen = by[i] = {}; while (row.tries < 8) { row.tries++; const r = fight(i, level, c, seed * 7717 + i * 131 + row.tries); row.secs += r.t; row.last = r.t; if (r.win) { row.stuck = false; break; } } out.push(row); const o = A.offer(save), pick = o[Math.floor(c.rnd() * o.length)]; if (pick) save.ups[pick] = (save.ups[pick] || 0) + 1; }
  return { out, by };
}
module.exports = { WHO, child, mind, fight, journey };
if (require.main === module) {
  const levels = (process.argv[2] || 'kid,easy,rookie').split(','), n = +process.argv[3] || 24, talent = process.argv[4] === undefined ? undefined : +process.argv[4];
  for (const lv of levels) {
    const all = Array.from({ length: n }, (_, k) => journey(lv, k + 1, talent)), avg = fn => all.reduce((a, j) => a + fn(j), 0) / n; console.log(`\n${lv}: ${n} children, each plays all ${A.steps.length} fights`);
    A.steps.forEach((q, i) => { const tr = avg(j => j.out[i].tries), first = avg(j => j.out[i].tries === 1 && !j.out[i].stuck ? 1 : 0), three = avg(j => j.out[i].tries > 3 ? 1 : 0), seen = {}; for (const j of all) for (const k in j.by[i]) { const a = seen[k] || (seen[k] = { n: 0, hit: 0 }); a.n += j.by[i][k].n; a.hit += j.by[i][k].hit; }
      const worst = Object.entries(seen).filter(([, a]) => a.n > n).map(([k, a]) => [k, Math.min(1, a.hit / a.n)]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${Math.round(v * 100)}%`).join(', ');
      console.log(`${String(i + 1).padStart(2)} ${q.name.padEnd(17)} first try ${String(Math.round(first * 100)).padStart(3)}%  tries ${tr.toFixed(1)}  ${three > 0.15 ? 'STUCK ' + Math.round(three * 100) + '%' : '         '}  ${Math.round(avg(j => j.out[i].last))}s    hit by: ${worst}`); });
    console.log(`whole journey: ${(avg(j => j.out.reduce((a, r) => a + r.secs, 0)) / 60).toFixed(0)} minutes of fighting, ${avg(j => j.out.reduce((a, r) => a + r.tries - 1, 0)).toFixed(1)} losses`);
  }
}
