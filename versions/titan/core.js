/* Titan rules. A giant with four parts. Each attack leaves one part stuck and
   exposed for a moment; a perfect block or dodge leaves it exposed for longer.
   Break a part, rip it off, throw it back. Lose a part and he loses its
   attack. No drawing or sound in here. Distances a, b, at are measured from the
   titan's middle, before he is scaled up by z. */
(function (root) {
  const Gear = root.SSGear || require('../gear.js');
  const KEYS = ['light', 'heavy', 'block', 'dodge', 'ranged', 'heal'];
  const CAN = { n: 2, heal: 0.3, at: 0.75, time: 1 }; // oil cans: a share of full health; he can be hit while he drinks, and then the can is not spent
  const DT = 1 / 60, W = 3400;
  const P = { hp: 100, speed: 430, z: 0.78, dodge: 0.42, safe: 0.34, dodgeDist: 460, tap: 0.24, rest: 0.2, heal: 15, reach: 200, fire: 5, heavy: { wind: 0.32, act: 0.1, rec: 0.38, d: 30 },
    hits: [{ w: 0.09, r: 0.17, d: 8 }, { w: 0.09, r: 0.18, d: 8 }, { w: 0.15, r: 0.26, d: 15 }] };
  /* late = only once a part is gone; far = a throw for when he keeps away; special = once at two parts left and once at one:
     several moves in a row, and then every part is exposed. */
  /* m = pose, w = wind-up, hit zone a to b, d = damage, part it exposes, at = where that part ends up, for = seconds exposed */
  const TITANS = {
    spike: { name: 'Mega Spike', art: 'trike', z: 2.5, half: 130, speed: 150, hurt: 0.94, rest: [0.5, 1.0], core: 90, fall: 60,
      parts: { tail: { name: 'Tail', nodes: ['tail1'], at: -155, hp: 251 }, legF: { name: 'Front leg', nodes: ['legNF'], at: 10, hp: 294 }, legB: { name: 'Back leg', nodes: ['legNB'], at: -100, hp: 276 }, head: { name: 'Horns', nodes: ['head'], at: 120, hp: 337 } },
      moves: [
        { id: 'flip', w: 1.05, a: 10, b: 215, d: 25, part: 'head', at: 150, for: 2.2 },
        { id: 'charge', w: 1.15, a: 0, b: 215, d: 32, red: true, run: 1500, part: 'legB', at: -100, for: 2.2, far: 900 },
        { id: 'quake', w: 1.0, a: -70, b: 170, d: 28, red: true, part: 'legF', at: 20, for: 2.2 },
        { id: 'tail', w: 0.95, a: -290, b: -30, d: 22, part: 'tail', at: -165, for: 2.2, behind: true },
        { id: 'jab', w: 0.85, a: 10, b: 200, d: 15, n: 3, gap: 0.46, part: 'head', at: 140, for: 2.1 },
        { id: 'steam', w: 1.7, a: -210, b: 230, d: 28, red: true, part: 'legF', at: 20, for: 2.4, late: true },
        { id: 'toss', w: 1.05, a: 0, b: 0, d: 18, red: true, n: 2, gap: 0.75, mark: 150, far: true }], special: { name: 'STAMPEDE!', seq: ['charge', 'charge', 'quake'] } },
    grape: { name: 'Mega Grape', art: 'spino', z: 2.25, half: 100, speed: 230, hurt: 1.12, rest: [0.4, 0.85], core: 90, fall: 50,
      parts: { tail: { name: 'Tail', nodes: ['tail1', 'tail2', 'tail3'], at: -120, hp: 281 }, arm: { name: 'Saw arm', nodes: ['arm'], at: 120, hp: 294 }, leg: { name: 'Leg', nodes: ['legN'], at: 0, hp: 317 }, head: { name: 'Head', nodes: ['head', 'jaw'], at: 150, hp: 361 } },
      moves: [
        { id: 'late', w: 1.0, a: 10, b: 260, d: 24, part: 'head', at: 190, for: 2.1 },
        { id: 'flurry', w: 0.85, a: 10, b: 230, d: 14, n: 3, gap: 0.42, part: 'arm', at: 130, for: 2.1 },
        { id: 'pounce', w: 1.0, a: -110, b: 130, d: 30, red: true, leap: true, part: 'leg', at: 0, for: 2.1, far: 1100 },
        { id: 'tail', w: 0.85, a: -330, b: -20, d: 21, part: 'tail', at: -170, for: 2.1, behind: true },
        { id: 'double', w: 0.85, a: 10, b: 245, d: 15, n: 2, gap: 0.4, part: 'head', at: 185, for: 2.1 },
        { id: 'sharpen', w: 1.35, a: 0, b: 210, d: 28, red: true, run: 1200, part: 'arm', at: 130, for: 2.3 },
        { id: 'saw', w: 1.0, a: 0, b: 0, d: 17, red: true, n: 3, gap: 0.6, mark: 130, far: true }], special: { name: 'SAW STORM!', seq: ['flurry', 'sharpen', 'pounce'] } },
    boss: { name: 'Titan Rex', art: 'boss', z: 1.75, half: 215, speed: 130, hurt: 1.02, rest: [0.45, 0.95], core: 120, fall: 130,
      parts: { tail: { name: 'Tail', nodes: ['tail1', 'tail2', 'tail3', 'tail4'], at: -330, hp: 317 }, legF: { name: 'Front leg', nodes: ['legNF'], at: 124, hp: 342 }, legB: { name: 'Back leg', nodes: ['legNB'], at: -140, hp: 330 }, head: { name: 'Head', nodes: ['head', 'jaw', 'neck2'], at: 440, hp: 398 } },
      moves: [
        { id: 'slam', w: 1.1, a: 230, b: 660, d: 30, red: true, part: 'head', at: 480, for: 2.3 },
        { id: 'bite', w: 0.95, a: 200, b: 640, d: 22, n: 2, gap: 0.62, part: 'head', at: 430, for: 2.3 },
        { id: 'stomp', w: 1.0, a: -60, b: 330, d: 28, red: true, part: 'legF', at: 124, for: 2.2 },
        { id: 'fire', w: 1.2, a: 260, b: 900, d: 30, red: true, linger: 0.8, part: 'legB', at: -140, for: 2.3, far: 300 },
        { id: 'tail', w: 0.95, a: -620, b: -100, d: 22, part: 'tail', at: -360, for: 2.2, behind: true },
        { id: 'snap', w: 0.95, a: 200, b: 640, d: 15, n: 3, gap: 0.5, part: 'head', at: 430, for: 2.3 },
        { id: 'boiler', w: 2.0, a: -340, b: 380, d: 32, red: true, part: 'legB', at: -140, for: 2.6, late: true }], special: { name: 'MELTDOWN!', seq: ['stomp', 'drop', 'fire', 'slam'] } },
    bill: { name: 'Mega Bill', art: 'bill', z: 2.3, half: 140, speed: 160, hurt: 1, rest: [0.5, 0.95], core: 90, fall: 40,
      parts: { tail: { name: 'Ball', nodes: ['ball', 'tail2', 'tail1'], at: -240, hp: 300 }, legF: { name: 'Front leg', nodes: ['legNF'], at: 50, hp: 285 }, legB: { name: 'Back leg', nodes: ['legNB'], at: -100, hp: 275 }, head: { name: 'Head', nodes: ['head'], at: 165, hp: 320 } },
      moves: [
        { id: 'ball', w: 1.15, a: 60, b: 340, d: 30, red: true, part: 'tail', at: 190, for: 2.4 }, { id: 'club', w: 0.95, a: -390, b: -40, d: 21, part: 'tail', at: -250, for: 2.2, behind: true },
        { id: 'back', w: 0.9, a: 20, b: 290, d: 14, n: 3, gap: 0.5, part: 'head', at: 170, for: 2.2 }, { id: 'roll', w: 1.15, a: 0, b: 220, d: 28, red: true, run: 1500, part: 'legB', at: -100, for: 2.3 },
        { id: 'tuck', w: 1.75, a: -240, b: 250, d: 28, red: true, part: 'legF', at: 50, for: 2.4, late: true }, { id: 'butt', w: 0.95, a: 20, b: 260, d: 22, part: 'head', at: 180, for: 2.2 }], special: { name: 'WRECKING BALL!', seq: ['roll', 'ball', 'tuck'] } },
    jet: { name: 'Mega Jet', art: 'jet', z: 1.75, half: 120, speed: 300, hurt: 1.16, rest: [0.4, 0.85], core: 90, fall: 200,
      parts: { wing: { name: 'Wing', nodes: ['wingN'], at: -80, hp: 300 }, tail: { name: 'Jet tail', nodes: ['tail1'], at: -150, hp: 270 }, claw: { name: 'Claws', nodes: ['legNF'], at: -30, hp: 280 }, head: { name: 'Beak', nodes: ['head', 'jaw'], at: 200, hp: 320 } },
      moves: [
        { id: 'peck', w: 0.9, a: 20, b: 360, d: 14, n: 3, gap: 0.42, part: 'head', at: 215, for: 2.2 }, { id: 'wing', w: 0.95, a: -260, b: 230, d: 22, part: 'wing', at: -60, for: 2.2 },
        { id: 'dive', w: 1.35, a: -130, b: 170, d: 29, red: true, leap: true, sky: true, part: 'claw', at: 0, for: 2.3, far: 1500 }, { id: 'gale', w: 1.15, a: 60, b: 760, d: 26, red: true, linger: 0.7, part: 'tail', at: -150, for: 2.3 },
        { id: 'darts', w: 1.0, a: 0, b: 0, d: 15, red: true, n: 3, gap: 0.5, mark: 120, far: true }, { id: 'scream', w: 1.7, a: -300, b: 330, d: 28, red: true, part: 'head', at: 200, for: 2.4, late: true }], special: { name: 'DIVE BOMB!', seq: ['dive', 'dive', 'dive'] } },
    tri: { name: 'Mega Tri', art: 'tri', z: 1.6, half: 150, speed: 190, hurt: 1.24, rest: [0.45, 0.9], core: 120, fall: 90,
      parts: { headA: { name: 'Gold head', nodes: ['neckA', 'headA', 'jawA', 'crown'], at: 40, hp: 320 }, headB: { name: 'Blue head', nodes: ['neckB', 'headB', 'jawB'], at: 170, hp: 310 }, headC: { name: 'Red head', nodes: ['neckC', 'headC', 'jawC'], at: 240, hp: 310 }, tail: { name: 'Tail', nodes: ['tail1', 'tail2'], at: -210, hp: 290 } },
      moves: [
        { id: 'biteA', w: 0.95, a: 40, b: 380, d: 22, part: 'headA', at: 215, for: 2.3 }, { id: 'biteB', w: 0.9, a: 60, b: 400, d: 16, n: 2, gap: 0.48, part: 'headB', at: 250, for: 2.3 }, { id: 'biteC', w: 1.0, a: 80, b: 440, d: 29, red: true, part: 'headC', at: 320, for: 2.4 },
        { id: 'tail', w: 0.95, a: -420, b: -50, d: 22, part: 'tail', at: -230, for: 2.3, behind: true }, { id: 'tread', w: 1.05, a: -120, b: 240, d: 27, red: true, part: 'tail', at: -200, for: 2.2 },
        { id: 'breath', w: 1.25, a: 140, b: 860, d: 28, red: true, linger: 0.8, part: 'headB', at: 210, for: 2.3 }, { id: 'howl', w: 1.8, a: -330, b: 380, d: 30, red: true, part: 'headA', at: 60, for: 2.5, late: true }], special: { name: 'THREE HEADS!', seq: ['biteA', 'biteB', 'biteC', 'tread'] } },
  };
  const DROP = { id: 'drop', w: 1.0, d: 20, red: true, n: 3, gap: 0.62, mark: 150, a: 0, b: 0 };
  const HARD = { spike: 1.51, grape: 1.41, boss: 1.41, bill: 1.62, jet: 1.44, tri: 1.42 }; // set by the simulator
  for (const k in TITANS) { TITANS[k].hard = HARD[k]; for (const q in TITANS[k].parts) TITANS[k].parts[q].hp = Math.round(TITANS[k].parts[q].hp * 3.7); }
  function rng(a) { a >>>= 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const ev = (f, type, o) => f.events.push(Object.assign({ type }, o)), clampX = (x, m) => Math.max(110 + (m || 0), Math.min(W - 110 - (m || 0), x));
  const at = (f, o) => f.r.x + f.r.dir * o * f.r.d.z;

  const mods = l => { const m = Object.assign({ hp: 1, dmg: 1, heal: 1, guard: 0, roll: 0, start: 0, foe: 1, run: 1, leap: 1, fuel: 1, crit: 0, critx: 2, haste: 1, soak: 1, armor: 1, hot: 1, arm: 1, most: 9 }, l.up); m.dmg *= l.power || 1; return Gear.ease(m, l); }; // what his items add
  /* A critical hit does double damage. */
  const crit = f => { if (!(f.m.crit > 0) || f.rnd() >= f.m.crit) return 1; ev(f, 'crit'); return f.m.critx; };
  function create(id, level, seed) {
    const m = mods(level), hp = Math.round(P.hp * m.hp), d = TITANS[id], parts = {}; for (const k in d.parts) parts[k] = Object.assign({ id: k, max: d.parts[k].hp, open: 0, gone: false, now: d.parts[k].at }, d.parts[k], { hp: d.parts[k].hp * (1 - 0.18 * m.start) });
    return { m, w: Gear.weapon(m), t: 0, rnd: rng(seed), level, events: [], over: null, stats: { perfect: 0, dodged: 0, hits: 0, ripped: 0, thrown: 0 },
      p: { x: W / 2 - 700, dir: 1, hp, max: hp, state: 'idle', t: 0, walk: 0, combo: 0, s: { atkTime: 1, heavy: P.heavy, ranged: 'fire' }, heavyAt: P.heavy.wind, fire: 0, cans: CAN.n, since: 9, fresh: true, safe: 0, buf: {}, was: {}, dd: 1, carry: null },
      r: { id, d, x: W / 2 + 350, dir: -1, state: 'idle', t: 0, dur: 1.4, walk: 0, move: null, mv: null, parts, order: Object.keys(parts), left: 4, core: d.core, last: '' }, fly: null, ball: null };
  }
  const setP = (f, s) => { f.p.state = s; f.p.t = 0; f.p.done = false; }, setR = (f, s, dur) => { f.r.state = s; f.r.t = 0; f.r.dur = dur || 0; };
  const rest = f => { const [a, b] = f.r.d.rest; setR(f, 'idle', (a + f.rnd() * (b - a)) * f.level.wind * (f.r.left <= 2 && !f.level.simple ? 0.8 : 1)); f.r.mv = null; };
  const zone = f => { const m = f.r.mv; if (!m) return null; if (m.mark) return [f.r.mark - m.mark, f.r.mark + m.mark]; const run = m.run ? f.r.dir * m.run * 0.85 : 0, base = m.leap ? f.r.land - f.r.x : 0, q = [at(f, m.a) + base, at(f, m.b) + base]; if (run) q.push(q[1] + run); return [Math.min(...q), Math.max(...q)]; };
  const exposed = f => f.r.order.map(k => f.r.parts[k]).filter(q => q.open > 0 && !q.gone);
  const span = f => { const p = f.p, heavy = p.state === 'heavy' || (p.state !== 'light' && p.buf.heavy > 0); return P.reach * f.w[heavy ? 'H' : 'L'].reach + 40 * f.r.d.z; };
  /* The part he would hit from here: exposed ones first. */
  function target(f) { let best = null, bd = 1e9; for (const k of f.r.order) { const q = f.r.parts[k]; if (q.gone) continue; const d = Math.abs(at(f, q.now) - f.p.x) - (q.open > 0 ? 260 : 0); if (Math.abs(at(f, q.now) - f.p.x) < span(f) && d < bd) { bd = d; best = q; } } return best; }

  function start(f, m) { const r = f.r; r.mv = m; r.move = { id: m.id }; r.n = 0; r.ok = 'miss'; r.last2 = r.last; r.last = m.id; r.struck = false; if (m.mark) r.mark = f.p.x; if (m.leap) r.land = clampX(f.p.x, 150); setR(f, 'wind', m.w * f.level.wind * (r.left <= 2 && !f.level.simple ? 0.88 : 1)); ev(f, 'wind', { move: m.id, red: !!m.red, w: r.dur }); }
  function choose(f) {
    const r = f.r, p = f.p, fwd = (p.x - r.x) * r.dir / r.d.z, list = r.d.moves.filter(m => m.part && !r.parts[m.part].gone && !(m.late && (r.left === 4 || (f.level.simple && r.d.moves.some(q => q.part === m.part && !q.late))))), sp = r.d.special;
    if (sp && !f.level.simple && r.left <= 2 && r.sp !== r.left) { r.sp = r.left; const all = r.d.moves.concat(DROP), seq = sp.seq.map(q => all.find(m => m.id === q)).filter(m => !m.part || !r.parts[m.part].gone); while (seq.length < 2) seq.push(DROP); r.queue = seq; ev(f, 'special', { name: sp.name }); return start(f, r.queue.shift()); }
    const lob = r.d.moves.find(m => m.far === true) || DROP;
    const fit = list.filter(m => m.behind ? fwd < -20 && fwd > m.a - 60 : m.leap ? Math.abs(p.x - r.x) < m.far : m.run ? fwd > 0 : fwd > m.a - 40 && fwd < m.b + 30);
    if (!fit.length && fwd > 0 && list.length && list.every(m => m.behind)) { r.spun = (r.spun || 0) + 1; if (f.level.simple && r.spun > 1) { r.spun = 0; return start(f, lob); } r.away = true; setR(f, 'turn', 0.55); ev(f, 'turn'); return; } // only his tail is left: he turns his back
    if (!fit.length && fwd < 0 && r.last !== lob.id && list.length && list.every(m => m.behind)) return start(f, lob); // he is far behind: throw something instead of turning round and round
    if (fwd < -40 && !fit.some(m => m.behind) && !fit.some(m => m.leap)) { setR(f, 'turn', 0.55); ev(f, 'turn'); return; }
    if (!fit.length && r.last === lob.id) { r.last = ''; rest(f); return; } // walk closer instead of raining scrap for ever
    let c = fit.map(m => ({ m, w: (m.id === r.last ? 0.35 : 1) * (0.5 + r.parts[m.part].hp / r.parts[m.part].max) * (m.behind ? 2 : 1) })); if (!fit.length || (r.left <= 2 && r.last !== lob.id && r.last2 !== lob.id)) c.push({ m: lob, w: fit.length ? 0.5 : 1 });
    let n = f.rnd() * c.reduce((a, b) => a + b.w, 0); for (const q of c) if ((n -= q.w) < 0) return start(f, q.m); start(f, c[0].m);
  }
  /* Combos, the same in every game: two Light hits that land, then a third Light (TRIPLE BITE) or a Heavy (SCRAP SLAM). */
  function link(f) { const p = f.p; if (p.ender) return; p.link = Math.min(2, (p.link || 0) + 1); p.linkT = 1.1; ev(f, 'link', { n: p.link }); }
  function begin(f, k) { const p = f.p; p.ender = p.link === 2 ? (k === 'heavy' ? 'slam' : 'triple') : null; if (k === 'light') p.combo = p.link || 0; if (p.ender || k === 'heavy') p.link = 0; const quick = f.w.draw && k === 'light' && !p.ender && p.quick > f.t; p.quick = 0; const a = P.hits[p.combo]; p.sw = Gear.swing(f.w, k === 'heavy', p.ender, k === 'heavy' ? { w: P.heavy.wind, r: P.heavy.rec, lock: 9 } : { w: a.w, r: a.r + (p.ender ? 0.25 : 0), lock: a.w }, f.m.haste, quick); if (quick) ev(f, 'draw'); p.k = 0; p.sw.px = P.reach * p.sw.reach + 40 * f.r.d.z; if (k === 'heavy') p.heavyAt = p.sw.w; }
  function canDrink(f) { const p = f.p, why = !p.cans ? 'none' : p.hp >= p.max ? 'full' : ''; if (why) ev(f, 'noDrink', { why }); return !why; }
  function drink(f) { const p = f.p, n = Math.round(Math.min(p.max - p.hp, p.max * CAN.heal * f.m.heal)); p.cans--; p.hp = Math.min(p.max, p.hp + n); ev(f, 'healed', { n }); }
  const BIG = 19, SHIELD = 1.6; /* a move that does this much damage or more (before level and items) puts a shield around him for so many seconds: nobody loses in a few blinks. Always the same moves: when it depended on his health, better items could switch it off and lost him fights */
  function hurt(f, n, from) { const p = f.p; if (p.shield > 0) return; if (n >= BIG) p.shield = SHIELD; n *= f.level.dmg * f.m.foe * (f.r.d.hurt || 1) * f.r.d.hard; n = Math.round(Math.min(p.max * f.m.most, n * f.m.armor / (p.hot > 0 ? f.m.hot : 1))); p.hp -= n; f.stats.hits++; p.safe = 0.8; p.kb = Math.sign(p.x - from) || 1; if (!(p.state === 'heavy' && p.sw.armour && !p.done)) setP(f, 'hurt'); else ev(f, 'tough'); ev(f, 'hurt', { dmg: n }); if (p.hp <= 0) { p.hp = 0; setP(f, 'dead'); f.over = 'lose'; ev(f, 'dead', { who: 'p' }); } }
  function land(f) { // the instant a giant blow lands
    const p = f.p, r = f.r, m = r.mv; ev(f, 'strike', { move: m.id, n: r.n, x: m.mark ? r.mark : at(f, (m.a + m.b) / 2) }); strike(f);
  }
  function strike(f) {
    const p = f.p, r = f.r, m = r.mv; if (r.struck) return; const m0 = m.run ? [at(f, m.a), at(f, m.b)] : zone(f), lo = Math.min(...m0), hi = Math.max(...m0), out = p.x < lo - 30 || p.x > hi + 30, rolled = p.state === 'dodge' && p.t < P.safe + f.m.roll && p.from > lo - 30 && p.from < hi + 30; if ((out && !rolled) /* a roll that carries him clear still counts */ || ['rip', 'throw', 'exec'].includes(p.state)) return;
    if (p.state === 'dodge' && p.t < P.safe + f.m.roll) { r.struck = true; r.ok = 'dodged'; f.stats.dodged++; p.hot = Gear.HOT; p.fire = Math.min(P.fire, p.fire + f.m.fuel); if (m.linger) p.safe = Math.max(p.safe, m.linger); /* he rolled through the blast */ ev(f, 'dodged'); return; }
    if (p.safe > 0) return; r.struck = true;
    if (p.state === 'block' && !m.red) { if (p.t <= f.level.perfect + f.m.guard && p.fresh) { r.ok = 'perfect'; f.stats.perfect++; p.fire = Math.min(P.fire, p.fire + f.m.fuel); p.since = 9; p.parried = true; p.t = 0.02; ev(f, 'perfect', { n: r.n, last: r.n >= (m.n || 1) - 1 }); return; } const n = Math.round(m.d * 0.35 * f.level.dmg * f.m.foe * f.m.soak * f.m.armor); p.hp = Math.max(1, p.hp - n); p.x = clampX(p.x + (Math.sign(p.x - r.x) || 1) * 90); ev(f, 'blocked'); return; }
    if (m.mark) r.ok = 'miss'; hurt(f, m.d, r.x);
  }
  function expose(f) {
    const r = f.r, m = r.mv, worn = f.level.simple ? 6.5 : 3.4;
    if (!r.queue && f.level.simple && r.left <= 2) r.queue = []; // the easiest level: a giant with two parts left is worn out after every attack
    if (r.queue) { if (r.queue.length) { r.dir = f.p.x >= r.x ? 1 : -1; start(f, r.queue.shift()); r.dur *= 0.85; return; } r.queue = null; r.dizzy = true; r.mv = null; for (const k of r.order) if (!r.parts[k].gone) { r.parts[k].open = worn; r.parts[k].now = r.d.parts[k].at; } setR(f, 'stuck', worn); ev(f, 'spent'); return; }
    if (m.mark) { // things he throws: dodge the last one perfectly and he is left puffing, with his nearest part open
      if (r.ok !== 'dodged') return rest(f); const q = r.order.map(k => r.parts[k]).filter(a => !a.gone).sort((a, b) => Math.abs(at(f, r.d.parts[a.id].at) - f.p.x) - Math.abs(at(f, r.d.parts[b.id].at) - f.p.x))[0], secs = f.level.simple ? 3.4 : 2.4;
      q.now = r.d.parts[q.id].at; q.open = secs; setR(f, 'stuck', secs); r.dizzy = true; r.stuckOn = q.id; return ev(f, 'exposed', { part: q.id, best: true });
    }
    const q = r.parts[m.part], best = r.ok === 'perfect' || r.ok === 'dodged', secs = m.for * (best ? 1.35 : 0.85) * (f.level.simple ? 1.4 : 1);
    q.open = secs; q.now = m.at; setR(f, 'stuck', secs); r.stuckOn = m.part; ev(f, 'exposed', { part: m.part, best });
  }
  function damage(f, q, n) {
    const r = f.r; q.hp -= n * f.m.dmg * (f.p.hot > 0 ? f.m.hot : 1); if (q.hp > 0 || q.gone) return false;
    q.gone = true; q.open = 0; q.hp = 0; r.left--; f.stats.ripped++; for (const k of r.order) r.parts[k].open = 0;
    const p = f.p; p.x0 = p.x; p.ripAt = at(f, q.now); p.dir = Math.sign(p.ripAt - p.x) || p.dir; setP(f, 'rip'); p.part = q.id; setR(f, 'pain', 1.5); ev(f, 'grab', { part: q.id }); return true;
  }

  function step(f, inp) {
    if (f.over) return; f.t += DT; const p = f.p, r = f.r; p.t += DT; r.t += DT; p.since += DT; p.safe = Math.max(0, p.safe - DT); p.shield = Math.max(0, (p.shield || 0) - DT); p.hot = Math.max(0, (p.hot || 0) - DT);
    /* A press is never lost: while he is busy or reeling, the newest one waits and goes off as soon as he is free. */
    if (!(p.linkT > 0) || p.state === 'hurt') p.link = 0; else if (p.state !== 'light') p.linkT -= DT;
    const busy = p.state === 'light' && p.done && p.t < p.sw.lock, tied = busy || (!['idle', 'block'].includes(p.state) && !(p.state === 'light' && p.done && !p.ender));
    for (const k of KEYS) { if (inp[k] && !p.was[k]) { for (const o of KEYS) p.buf[o] = 0; p.buf[k] = p.state === 'heal' ? (k === 'heal' ? 0 : 1.1) /* a double tap must not waste a can */ : tied ? 0.7 : k === 'block' || k === 'dodge' ? 0.12 : 0.22; } else if (p.state !== 'hurt') p.buf[k] = Math.max(0, (p.buf[k] || 0) - DT); p.was[k] = inp[k]; }
    const want = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), use = k => { if (p.buf[k] > 0) { p.buf[k] = 0; return true; } return false; }, free = p.state === 'idle' || p.state === 'block' || (p.state === 'light' && p.done && !p.ender);
    p.walk = 0; if (p.carry || r.state === 'down') for (const k of ['heavy', 'ranged']) if (p.buf[k] > 0) { p.buf.light = p.buf[k]; p.buf[k] = 0; } // Heavy and Fire also throw and finish
    if (free || p.state === 'block' || (p.state === 'light' && p.t < 0.08)) {
      if (use('dodge')) { p.from = p.x; p.dd = want || p.dir; setP(f, 'dodge'); ev(f, 'dodge'); }
      else if (p.state !== 'block' && use('block')) { p.fresh = p.since > P.rest || p.parried; p.parried = false; p.since = 0; setP(f, 'block'); }
      else if (busy) { /* a slow weapon has to come back first */ }
      else if (free && !p.carry && p.fire >= P.fire && !['down', 'exec', 'pain', 'dead'].includes(r.state) && use('ranged')) { p.fire = 0; p.dir = Math.sign(r.x - p.x) || p.dir; setP(f, 'ranged'); ev(f, 'fireUp'); }
      else if (free && p.buf.heavy > 0) { const q = target(f); p.buf.heavy = 0; if (q) p.dir = Math.sign(at(f, q.now) - p.x) || p.dir; else if (want) p.dir = want; begin(f, 'heavy'); setP(f, 'heavy'); ev(f, 'heavy'); }
      else if (free && use('light')) {
        if (r.state === 'down') { if (Math.abs(p.x - r.x) < r.d.half * r.d.z + 330) { p.x0 = p.x; p.dir = Math.sign(r.x - p.x) || 1; setP(f, 'exec'); setR(f, 'exec', 9); ev(f, 'exec'); } }
        else if (p.carry) { setP(f, 'throw'); p.dir = Math.sign(r.x - p.x) || 1; ev(f, 'throw'); }
        else { const q = target(f); if (q) p.dir = Math.sign(at(f, q.now) - p.x) || p.dir; else if (want) p.dir = want; begin(f, 'light'); setP(f, 'light'); ev(f, 'swing', { n: p.combo }); }
      }
    }
    if (p.buf.heal > 0 && (['idle', 'block'].includes(p.state) || (p.state === 'light' && p.done && !p.ender))) { p.buf.heal = 0; if (canDrink(f)) { setP(f, 'heal'); ev(f, 'drink'); } }
    if (p.state === 'heal') { if (p.t >= CAN.at && !p.done) { p.done = true; drink(f); } if (p.t > CAN.time) setP(f, 'idle'); }
    if (p.state === 'idle' && inp.block && !KEYS.some(k => p.buf[k] > 0)) { p.fresh = false; p.since = 0; setP(f, 'block'); } // still holding Block: the guard comes back up
    if (p.state === 'idle') { p.walk = want * P.speed * f.m.run; if (want) p.dir = want; p.x += p.walk * DT; }
    else if (p.state === 'block') { p.dir = Math.sign(r.x - p.x) || p.dir; if (p.buf.block > 0 && p.t > 0.05 && (p.parried || p.since > P.rest)) { p.buf.block = 0; p.fresh = true; p.parried = false; p.since = 0; p.t = 0; } if (!inp.block && p.t > P.tap) setP(f, 'idle'); }
    else if (p.state === 'dodge') { if (p.t < P.dodge) p.x += p.dd * P.dodgeDist * f.m.leap / P.dodge * DT; else { p.dir = p.dd; setP(f, 'idle'); p.quick = f.t + 0.3; } }
    else if (p.state === 'light') {
      const a = P.hits[p.combo], s = p.sw, q = target(f); if (!p.done) { if (q) { const d = at(f, q.now) - p.x; if (Math.abs(d) > 120) p.x += Math.sign(d) * 420 * DT; } if (p.t >= s.w) { p.done = true; ev(f, 'blade', { i: 0, b: span(f), ender: p.ender }); if (q) { const tip = f.w.tip && !p.ender && Math.abs(at(f, q.now) - p.x) > span(f) * 0.72, open = q.open > 0, d = (p.ender ? 62 : a.d) * s.d * (tip ? f.w.tip : 1) * crit(f), k = open ? 1 : p.ender ? 0.6 : 0.28; ev(f, 'hit', { part: q.id, n: p.combo, open, tip, ender: p.ender, dmg: Math.round(d * k * f.m.dmg), x: at(f, q.now) }); link(f); damage(f, q, d * k /* the first part comes off quickly, the last one takes work */ * [0, 0.9, 1.1, 1.6, 4][r.left]); } } }
      if (p.state === 'light' && p.done && p.k < s.n - 1 && p.t >= s.w + (p.k + 1) * s.gap) { p.k++; ev(f, 'blade', { i: p.k, b: span(f) }); if (q) { const open = q.open > 0, d = a.d * s.d * crit(f) * (open ? 1 : 0.28); ev(f, 'hit', { part: q.id, n: 0, more: p.k, open, dmg: Math.round(d * f.m.dmg), x: at(f, q.now) }); damage(f, q, d * [0, 0.9, 1.1, 1.6, 4][r.left]); } } // the other end of a twinblade
      if (p.state === 'light' && p.t > s.end) setP(f, 'idle');
    } else if (p.state === 'heavy') {
      const H = P.heavy, s = p.sw, q = target(f); if (!p.done) { if (q) { const d = at(f, q.now) - p.x; if (Math.abs(d) > 120) p.x += Math.sign(d) * (s.dash && p.t > s.w * 0.6 ? s.dash : 420) * DT; } if (p.t >= s.w + p.k * s.gap) { const i = p.k++; if (p.k >= s.n) p.done = true; ev(f, 'blade', { heavy: true, i, b: span(f), ender: p.ender }); if (q) { const open = q.open > 0, d = (p.ender ? 135 : H.d) * s.d * crit(f), k = open ? 1 : p.ender ? 0.6 : 0.28; ev(f, 'hit', { part: q.id, n: 2, open, heavy: true, more: i, ender: p.ender, dmg: Math.round(d * k * f.m.dmg), x: at(f, q.now) }); damage(f, q, d * k * [0, 0.9, 1.1, 1.6, 4][r.left]); } } }
      if (p.state === 'heavy' && p.t > s.end) setP(f, 'idle');
    } else if (p.state === 'ranged') { if (p.t > 0.2 && !p.done) { p.done = true; f.ball = { x: p.x + p.dir * 160, dir: p.dir, t: 0 }; ev(f, 'fire'); } if (p.t > 0.5) setP(f, 'idle'); }
    else if (p.state === 'hurt') { if (p.t < 0.2) p.x += p.kb * 900 * DT; if (p.t > 0.4) setP(f, 'idle'); }
    else if (p.state === 'rip') { const u = Math.min(1, p.t / 0.15); p.x = p.x0 + (p.ripAt - p.dir * 90 - p.x0) * u; if (p.t > 0.85 && !p.done) { p.done = true; p.carry = p.part; p.hp = Math.min(p.max, p.hp + P.heal * f.m.heal); ev(f, 'rip', { part: p.part, left: r.left }); if (!r.left) { setR(f, 'down', 99); ev(f, 'down'); p.carry = null; } } if (p.t > 1.25) { setP(f, 'idle'); p.safe = 0.8; } }
    else if (p.state === 'throw') { if (p.t > 0.24 && !p.done) { p.done = true; f.fly = { part: p.carry, x0: p.x, x: p.x, t: 0, dir: p.dir }; p.carry = null; ev(f, 'thrown'); } if (p.t > 0.5) setP(f, 'idle'); }
    else if (p.state === 'exec') { if (p.t > 0.75 && !p.done) { p.done = true; p.x = clampX(r.x + p.dir * (r.d.half * r.d.z + 260), 0); ev(f, 'execCut'); } if (p.t > 1.7) { f.over = 'win'; setP(f, 'idle'); setR(f, 'dead'); ev(f, 'dead', { who: 'r' }); } }
    p.x = clampX(p.x);

    if (f.fly) { const y = f.fly; y.t += DT; const u = Math.min(1, y.t / 0.32); y.x = y.x0 + (r.x - y.x0) * u; y.u = u; if (u >= 1) { f.fly = null; f.stats.thrown++; const q = r.order.map(k => r.parts[k]).filter(a => !a.gone).sort((a, b) => a.hp - b.hp)[0]; ev(f, 'bonk', { part: q && q.id }); r.queue = null; if (q) { q.hp = Math.max(12, q.hp - 70); q.now = r.d.parts[q.id].at; q.open = 2.7; setR(f, 'stuck', 2.7); r.mv = null; r.stuckOn = q.id; r.dizzy = true; } } }

    if (f.ball) { const b = f.ball; b.t += DT; b.x += b.dir * 1900 * DT; if ((r.x - b.x) * b.dir < r.d.half * r.d.z * 0.5) { f.ball = null; const q = r.order.map(k => r.parts[k]).filter(a => !a.gone).sort((a, b) => a.hp - b.hp)[0]; ev(f, 'burn', { x: r.x }); if (q && ['idle', 'turn', 'wind', 'act', 'stuck'].includes(r.state)) { q.hp = Math.max(10, q.hp - 45 * f.m.dmg); q.now = r.d.parts[q.id].at; q.open = 2.6; r.queue = null; r.crash = false; r.mv = null; r.stuckOn = q.id; r.dizzy = true; setR(f, 'stuck', 2.6); ev(f, 'exposed', { part: q.id, best: true }); } } else if (b.t > 2) f.ball = null; } // fire knocks him silly
    /* ---- the titan ---- */
    r.walk = 0; for (const k of r.order) r.parts[k].open = Math.max(0, r.parts[k].open - DT); const face = p.x >= r.x ? 1 : -1, gap = Math.abs(p.x - r.x);
    if (r.state === 'idle') {
      r.dizzy = false; for (const k of r.order) r.parts[k].now = r.d.parts[k].at; const slow = r.order.some(k => k.startsWith('leg') && r.parts[k].gone) ? 0.6 : 1; if (face === r.dir && gap > 0.7 * r.d.z * Math.max(120, ...r.d.moves.filter(m => !m.behind && m.part && !m.linger && !r.parts[m.part].gone).map(m => m.b))) { r.walk = r.d.speed * slow; r.x = clampX(r.x + r.dir * r.walk * DT, 250); }
      if (r.t > r.dur && !p.carry) choose(f); else if (r.t > r.dur + 2.2) choose(f);
    } else if (r.state === 'turn') { if (r.t > r.dur) { r.dir = r.away ? -face : face; r.away = false; rest(f); r.dur *= 0.4; } }
    else if (r.state === 'wind') {
      const m = r.mv; if (m.sky && r.t < r.dur - 0.4) r.land = clampX(p.x, 150); if (m.mark && r.t < r.dur - 0.3) r.mark = clampX(r.mark + Math.sign(p.x - r.mark) * Math.min(Math.abs(p.x - r.mark), 300 * DT));
      if (r.t >= r.dur) { if (m.leap) r.x = r.land; land(f); if (['wind'].includes(r.state)) setR(f, 'act', m.run ? 0.85 : m.linger || 0.16); }
    } else if (r.state === 'act') {
      const m = r.mv; if (m.run) { const nx = r.x + r.dir * m.run * DT; r.x = clampX(nx, 250); strike(f); if (r.x !== nx && !r.crash) { r.crash = true; r.t = r.dur; ev(f, 'crash'); } } else if (m.linger) strike(f);
      if (r.t >= r.dur) { r.crash = false; if (++r.n < (m.n || 1)) { r.struck = false; if (m.mark) r.mark = p.x; setR(f, 'wind', m.gap * f.level.wind); ev(f, 'again', { move: m.id, n: r.n }); } else expose(f); }
    } else if (r.state === 'stuck') { if (r.t >= r.dur) { ev(f, 'free'); rest(f); } }
    else if (r.state === 'pain') { if (r.t > r.dur) rest(f); }
    if (f.t > (f.level.simple ? 90 : 150) && !f.tired) { f.tired = true; f.m.dmg *= f.level.simple ? 3 : 2; } // a very long fight: the rival is worn down
    if (f.t > 260) { f.over = 'lose'; ev(f, 'dead', { who: 'p' }); }
  }
  const left = f => f.r.state === 'wind' ? f.r.dur - f.r.t : null;

  function bot(skill, seed) {
    const rnd = rng(seed ^ 0x3ac1), g = () => (rnd() + rnd() + rnd() + rnd() - 2), k = { beginner: [0.13, 0.22, 0.62, 0.42, 0.7], casual: [0.105, 0.15, 0.82, 0.28, 0.45], good: [0.095, 0.075, 0.97, 0.18, 0.2] }[skill]; let plan = null, key = -1, act = 0, t0 = 0, was = '';
    return f => {
      const r = f.r, p = f.p, o = {}, l = left(f), id = Math.round((f.t - r.t) * 60); act -= DT; if (r.state !== was) { was = r.state; t0 = f.t; }
      if (l !== null) { if (key !== id) { key = id; const ok = rnd() < k[2]; plan = { ok, at: (r.mv.red ? 0.18 : k[0]) + g() * k[1], done: false }; }
        const z = zone(f), inz = p.x > z[0] - 40 && p.x < z[1] + 40; if (!plan.done && plan.ok && inz && l <= plan.at) { plan.done = true; if (r.mv.red) { o.dodge = true; o[p.x > r.x ? 'left' : 'right'] = true; if (r.mv.linger || r.mv.mark) { o.left = o.right = false; o[p.x - z[0] < z[1] - p.x ? 'left' : 'right'] = true; } } else o.block = true; }
        else if (plan.ok && r.mv.linger && inz && l < 0.8) o[r.x > p.x ? 'right' : 'left'] = true; return o; }
      if (r.state === 'act' && r.mv.linger) { const z = zone(f); if (p.x > z[0] - 60 && p.x < z[1] + 60) { o[r.x > p.x ? 'right' : 'left'] = true; } return o; }
      if (f.t - t0 < k[4] && r.state === 'stuck') return o;
      if (p.carry) { if (act <= 0) { act = 0.4; o.light = true; } return o; }
      if (p.cans && p.hp < p.max * 0.45 && ['idle', 'turn', 'stuck'].includes(r.state) && act <= 0) { act = 1; o.heal = true; return o; }
      if (p.fire >= P.fire && r.state === 'idle' && act <= 0) { act = 0.6; o.ranged = true; return o; }
      if (r.state === 'down') { if (Math.abs(p.x - r.x) > 400) o[p.x < r.x ? 'right' : 'left'] = true; else if (act <= 0) { act = 0.4; o.light = true; } return o; }
      const e = exposed(f)[0]; if (e) { const d = at(f, e.now) - p.x; if (Math.abs(d) > P.reach) o[d > 0 ? 'right' : 'left'] = true; else if (act <= 0) { act = k[3]; if (p.link === 2 && skill !== 'beginner') o.heavy = true; else o.light = true; } return o; }
      const w = r.order.filter(q => !r.parts[q].gone)[0], sp = r.x + r.dir * r.d.half * r.d.z * 1.5; if (r.state === 'idle' && Math.abs(sp - p.x) > 260) o[sp > p.x ? 'right' : 'left'] = true; return o;
    };
  }
  const M = { DT, W, P, TITANS, create, step, left, zone, exposed, at, target, bot, stages: ['spike', 'grape', 'boss', 'bill', 'jet', 'tri'], skills: ['beginner', 'casual', 'good'] };
  root.VCore = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
