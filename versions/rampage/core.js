/* Rampage rules. Rustjaw against crowds of small robots. Every wreck drops
   scrap; scrap makes him grow; knocked robots bowl over other robots.
   No drawing or sound in here. */
(function (root) {
  const Gear = root.SSGear || require('../gear.js');
  const KEYS = ['light', 'heavy', 'block', 'dodge', 'ranged', 'heal'];
  const CAN = { n: 2, heal: 0.3, at: 0.75, time: 1 }; // oil cans: a share of full health; he can be hit while he drinks, and then the can is not spent
  const DT = 1 / 60, W = 3000, G = 2600;
  const P = { hp: 100, speed: 400, dodge: 0.4, cover: 0.24, timed: 0.2, dodgeDist: 460, tap: 0.24, rest: 0.2, fresh: 0.75 /* mashing Block never gives a perfect one */, power: 62, ramp: 6,
    grow: [[0, 0.8, 1], [22, 1, 1.5], [104, 1.22, 2], [226, 1.45, 3], [360, 1.75, 4]], growHeal: 12, // scrap needed, size, power
    light: [{ w: 0.08, r: 0.15, b: 240, d: 1, vx: 520, vy: 380 }, { w: 0.08, r: 0.16, b: 240, d: 1, vx: 560, vy: 420 }, { w: 0.14, r: 0.28, b: 275, d: 2, vx: 1250, vy: 760 }],
    heavy: { w: 0.34, r: 0.36, b: 345, d: 3, vx: 900, vy: 1350 } };
  /* hp, speed, wind-up before it jumps, damage, scrap dropped, size */
  const KIND = {
    nip: { hp: 2, speed: 300, wind: 0.6, dmg: 8, scrap: 1, half: 45, h: 110 },
    saw: { hp: 3, speed: 380, wind: 0.5, dmg: 19, scrap: 2, half: 52, h: 130 },
    tank: { hp: 7, speed: 170, wind: 0.8, dmg: 24, scrap: 3, half: 70, h: 110, armour: true },
    bomb: { hp: 1, speed: 230, wind: 1.1, dmg: 28, scrap: 1, half: 45, h: 90, boom: 330 },
    gun: { hp: 2, speed: 260, wind: 0.95, dmg: 18, scrap: 2, half: 50, h: 120, shot: 640 },
    /* Ten with a trick each. ai says how it behaves. */
    hop: { hp: 2, speed: 300, wind: 0.6, dmg: 19, scrap: 2, half: 46, h: 110, ai: 'hop' },        // leaps high and lands on his shadow
    bat: { hp: 1, speed: 330, wind: 0.6, dmg: 17, scrap: 2, half: 46, h: 90, ai: 'bat', alt: 290 }, // stays up high, hits only when it swoops
    mole: { hp: 3, speed: 300, wind: 0.95, dmg: 18, scrap: 3, half: 50, h: 100, ai: 'mole' },      // digs under him and pops up
    snake: { hp: 2, speed: 380, wind: 0.6, dmg: 18, scrap: 2, half: 60, h: 60, ai: 'snake' },     // coils, then shoots across the floor
    turtle: { hp: 4, speed: 130, wind: 0.8, dmg: 12, scrap: 3, half: 56, h: 90, ai: 'turtle' },   // hides in its shell: hit it and it becomes a bowling ball
    roller: { hp: 3, speed: 240, wind: 0.8, dmg: 21, scrap: 3, half: 54, h: 100, ai: 'roller' },  // curls up and rolls; bites bounce off
    medic: { hp: 2, speed: 280, wind: 0.95, dmg: 0, scrap: 3, half: 46, h: 100, ai: 'medic' },    // gives the others bubble shields
    magnet: { hp: 4, speed: 280, wind: 0.6, dmg: 15, scrap: 3, half: 52, h: 120, ai: 'magnet' },  // drags him in
    stack: { hp: 2, speed: 250, wind: 0.75, dmg: 20, scrap: 0, half: 46, h: 230, ai: 'stack' },   // three in a tower: break it and they scatter
    gold: { hp: 2, speed: 430, wind: 9, dmg: 0, scrap: 14, half: 44, h: 110, ai: 'gold' },        // runs away: catch it for lots of scrap
    /* The splash crew: at home in the water. ai = whose trick they use. */
    finny: { hp: 2, speed: 390, wind: 0.62, dmg: 18, scrap: 2, half: 58, h: 80, ai: 'snake' },      // rides a little wave right at him
    squirt: { hp: 2, speed: 240, wind: 0.95, dmg: 17, scrap: 2, half: 46, h: 140, shot: 620, ai: 'squirt' }, // spits water balls
    shelly: { hp: 3, speed: 230, wind: 0.8, dmg: 20, scrap: 3, half: 54, h: 100, ai: 'roller' },   // a sea snail that rolls; bites bounce off
    /* The flap crew: up high, out of reach. They come down to strike, then rest on the ground. Little health. */
    flit: { hp: 1, speed: 340, wind: 0.65, dmg: 17, scrap: 2, half: 46, h: 90, ai: 'bat', alt: 430, lands: true },
    glider: { hp: 2, speed: 300, wind: 0.75, dmg: 21, scrap: 3, half: 62, h: 120, ai: 'bat', alt: 520, lands: true },
    egger: { hp: 1, speed: 300, wind: 1.05, dmg: 19, scrap: 2, half: 48, h: 100, ai: 'egger', alt: 480, lands: true }, // drops an egg on his own shadow
    /* The soar crew brings its young ones: small copies of Beaky and Stilts. */
    babybeak: { hp: 4, speed: 350, wind: 0.65, dmg: 19, scrap: 2, half: 62, h: 150, ai: 'bat', alt: 450, lands: true },
    babystilt: { hp: 4, speed: 300, wind: 1.05, dmg: 20, scrap: 2, half: 60, h: 210, ai: 'egger', alt: 500, lands: true },
    spike: { hp: 60, speed: 240, wind: 0.95, dmg: 30, scrap: 14, half: 130, h: 230, elite: true, art: 'trike', name: 'Sergeant Spike' },
    grape: { hp: 110, speed: 300, wind: 0.85, dmg: 32, scrap: 20, half: 130, h: 300, elite: true, art: 'spino', name: 'Grape Crusher' },
    bigfin: { hp: 75, speed: 320, wind: 0.9, dmg: 30, scrap: 16, half: 125, h: 260, elite: true, art: 'fin', name: 'Big Fin', cry: 'fin', move: 'torpedo' },
    bigbeak: { hp: 60, speed: 300, wind: 0.9, dmg: 30, scrap: 16, half: 110, h: 320, elite: true, art: 'beaky', name: 'Big Beak', cry: 'jet', move: 'pecks' },
    thunderling: { hp: 284, pause: 0.42, /* the real danger of the soar crew: hard to beat, and soon ready again */ speed: 330, wind: 0.95, dmg: 32, scrap: 20, half: 125, h: 330, elite: true, art: 'thunder', z: 0.66, name: 'A Thunderwing', cry: 'jet', move: 'clap' },
    /* Cloudfixer cannot hit at all. His clouds fight for him, and while there is one nothing can hurt him. Without clouds three blows are enough, weak or strong. */
    fixer: { hp: 3, speed: 250, wind: 9, dmg: 0, scrap: 12, half: 85, h: 330, elite: true, ai: 'fixer', name: 'Cloudfixer' },
    cloud: { hp: 300, speed: 330, wind: 1, dmg: 28, scrap: 7, half: 105, h: 210, elite: true, soft: true, ai: 'cloud', name: 'A storm cloud' },
  };
  const FIX = { clouds: 3 /* to begin with */, every: 7 /* seconds between two new ones */, most: 4 /* never more than this at once */, open: 3.5 /* after his last cloud he needs at least this long for the next, so there is always time to reach him */, again: 0.35 /* one blow counts once, whatever the weapon */ };
  /* Each wave: robots to add, and how many may be on screen. The next wave starts when few are left. */
  const STAGES = {
    yard: { name: 'Scrapyard', hurt: 0.94, sky: 'spike', tokens: 5, waves: [
      { nip: 22, max: 9 }, { nip: 27, hop: 3, bomb: 2, max: 12 }, { nip: 27, gun: 4, hop: 3, gold: 1, bomb: 4, max: 14 }, { nip: 32, tank: 4, turtle: 3, bomb: 4, max: 15 }, { spike: 1, nip: 36, gun: 3, hop: 3, bomb: 5, gold: 1, max: 15 }] },
    night: { name: 'Night shift', hurt: 0.89, sky: 'grape', tokens: 7, waves: [
      { nip: 26, bat: 3, max: 12 }, { nip: 26, saw: 6, gun: 3, bat: 3, max: 14 }, { nip: 27, tank: 5, snake: 5, bomb: 5, gold: 1, max: 16 }, { saw: 16, nip: 20, snake: 5, bat: 3, gun: 4, bomb: 4, max: 18 }, { spike: 1, tank: 4, nip: 32, snake: 4, bat: 3, bomb: 6, gold: 1, max: 17 }] },
    forge: { name: 'The forge', hurt: 1.04, sky: 'boss', tokens: 6, waves: [
      { nip: 33, roller: 3, bomb: 1, max: 13 }, { saw: 13, nip: 20, turtle: 4, gun: 4, bomb: 1, max: 16 }, { spike: 1, nip: 28, roller: 3, bomb: 2, gold: 1, max: 17 }, { tank: 7, saw: 10, nip: 14, turtle: 4, snake: 4, bomb: 2, max: 18 }, { grape: 1, nip: 36, saw: 8, roller: 4, bomb: 3, gold: 1, max: 18 }] },
    quarry: { name: 'The quarry', hurt: 0.89, sky: 'bill', tokens: 6, waves: [
      { nip: 24, mole: 2, max: 12 }, { nip: 20, stack: 5, mole: 2, bomb: 3, max: 14 }, { nip: 20, turtle: 6, roller: 4, stack: 3, gold: 1, max: 16 }, { mole: 3, tank: 6, stack: 6, nip: 16, bomb: 5, max: 17 }, { spike: 1, nip: 30, mole: 3, roller: 5, stack: 4, gold: 1, max: 17 }] },
    sky: { name: 'Sky dock', hurt: 1.04, sky: 'jet', tokens: 6, waves: [
      { nip: 22, bat: 6, max: 13 }, { nip: 20, hop: 7, medic: 3, max: 15 }, { nip: 22, bat: 6, magnet: 4, bomb: 4, gold: 1, max: 16 }, { saw: 12, nip: 16, hop: 6, medic: 4, gun: 5, max: 18 }, { grape: 1, nip: 28, bat: 7, magnet: 4, medic: 3, bomb: 5, gold: 1, max: 18 }] },
    throne: { name: 'The throne', hurt: 0.94, sky: 'tri', tokens: 7, waves: [
      { nip: 20, snake: 6, roller: 4, max: 14 }, { stack: 7, bat: 6, medic: 3, nip: 14, max: 16 }, { spike: 1, nip: 26, mole: 3, magnet: 3, bomb: 5, gold: 1, max: 17 }, { turtle: 7, hop: 6, saw: 10, medic: 3, tank: 5, bomb: 5, max: 18 }, { grape: 1, spike: 1, nip: 28, snake: 5, roller: 4, bomb: 7, gold: 1, max: 18 }] },
    reef: { name: 'The flood', hurt: 1.5, sky: 'reef', sea: true, tokens: 8, waves: [
      { nip: 26, finny: 4, max: 15 }, { nip: 24, finny: 3, squirt: 7, max: 16 }, { bigfin: 1, nip: 24, shelly: 6, saw: 8, hop: 4, finny: 2, gold: 1, max: 17 }, { finny: 4, squirt: 8, shelly: 5, saw: 10, nip: 18, max: 18 }, { bigfin: 1, spike: 1, nip: 32, finny: 5, shelly: 6, squirt: 8, saw: 6, bomb: 4, gold: 1, max: 18 }] },
    clouds: { name: 'Above the clouds', hurt: 1.5, sky: 'clouds', tokens: 9, waves: [
      { nip: 22, flit: 9, max: 14 }, { nip: 22, flit: 6, egger: 5, saw: 6, max: 16 }, { bigbeak: 1, nip: 22, glider: 7, flit: 6, tank: 3, gold: 1, max: 16 }, { nip: 20, egger: 7, glider: 7, saw: 10, max: 17 }, { bigbeak: 1, grape: 1, nip: 30, flit: 8, glider: 6, egger: 6, saw: 6, bomb: 4, gold: 1, max: 18 }] },
    /* Exactly 500: 30 of them baby Beakys, 30 baby Stilts and 3 Thunderwings. */
    soar: { name: 'The Cloud', hurt: 1.5, sky: 'soar', top: 1.15, tokens: 9, pushy: 9 /* attack at once on the two easiest levels; it is 2 in every other crew */, exact: true, limit: 480, waves: [
      { nip: 50, flit: 20, babybeak: 4, max: 16 }, { nip: 40, saw: 14, egger: 10, flit: 10, babystilt: 6, max: 18 }, { thunderling: 1, nip: 44, flit: 14, glider: 12, babybeak: 8, gold: 1, max: 18 },
      { nip: 36, glider: 12, flit: 10, babystilt: 10, babybeak: 6, bomb: 8, max: 19 }, { thunderling: 1, nip: 46, saw: 14, egger: 10, babystilt: 6, babybeak: 6, gold: 1, max: 19 }, { thunderling: 1, nip: 50, flit: 14, glider: 11, babystilt: 8, babybeak: 6, bomb: 10, max: 20 }] },
    /* No crowd: Cloudfixer and his clouds (see clouds() below). */
    fixer: { name: 'Cloudfixer', hurt: 1.5, sky: 'fixer', tokens: 2, exact: true, limit: 300, fixer: true, waves: [{ fixer: 1, cloud: 3, max: 9 }] },
  };
  for (const id in STAGES) if (!STAGES[id].exact) for (const w of STAGES[id].waves) for (const k in w) if (k !== 'max' && k !== 'gold' && !KIND[k].elite) w[k] = Math.round(w[k] * (k === 'nip' ? 1.5 : 2.3)); // crowds big enough for a fight of about a minute; the special ones give each crew its character
  function rng(a) { a >>>= 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const ev = (f, type, o) => f.events.push(Object.assign({ type }, o)), clampX = (x, m) => Math.max(110 + (m || 0), Math.min(W - 110 - (m || 0), x));

  const mods = l => { const m = Object.assign({ hp: 1, dmg: 1, heal: 1, guard: 0, roll: 0, start: 0, foe: 1, run: 1, leap: 1, fuel: 1, crit: 0, critx: 2, haste: 1, soak: 1, armor: 1, hot: 1, arm: 1, most: 9 }, l.up); m.dmg *= l.power || 1; m.fuel = 1 + (m.fuel - 1) * 0.3; /* every enemy that falls charges the Roar: a little goes a long way */ m.hot = 1 + (m.hot - 1) * 0.5; /* and rolls are lucky more often in a crowd */ return Gear.ease(m, l, true); }; // what his items add
  function create(id, level, seed) {
    const m = mods(level), hp = Math.round(P.hp * m.hp), d = STAGES[id], count = d.waves.reduce((n, w) => n + Object.keys(w).reduce((a, k) => a + (k === 'max' ? 0 : w[k] * (k === 'stack' ? 4 : 1)), 0), 0); // a tower counts as itself and its three
    return { m, w: Gear.weapon(m), t: 0, id, d, level, rnd: rng(seed), events: [], over: null, total: count, killed: 0, met: {}, wave: -1, queue: [], spawnT: 0.4, ids: 1, foes: [], scrap: [], shots: [],
      combo: 0, comboT: 0, best: 0, stats: { killed: 0, bestCombo: 0, bestHit: 0, dodged: 0, perfect: 0, hits: 0 },
      p: { x: W / 2, dir: 1, hp, max: hp, state: 'idle', t: 0, walk: 0, combo: 0, s: { atkTime: 1, heavy: { wind: P.heavy.w, act: 0.1 } }, heavyAt: P.heavy.w, size: P.grow[0][1], tier: 0, eaten: Math.round(m.start * 7), power: Math.round(m.start * 12), ramp: 0, safe: 0, boost: 0, cans: CAN.n, since: 9, dd: 1, buf: {}, was: {} } };
  }
  const TIRED = { b: 0.75, d: 0.5, v: 0.75 }, tired = a => ({ d: a.d * TIRED.d, vx: a.vx * TIRED.v, vy: a.vy * TIRED.v, tip: a.tip }); // the third Heavy in a row and after
  const setP = (f, s) => { f.p.state = s; f.p.t = 0; f.p.done = false; };
  function nextWave(f) {
    const w = f.d.waves[++f.wave]; if (!w) return; const q = []; for (const k in w) if (k !== 'max' && !KIND[k].elite) for (let i = 0; i < w[k]; i++) q.push(k);
    for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(f.rnd() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
    for (const k in w) if (KIND[k] && KIND[k].elite) q.splice(4, 0, k); f.queue.push(...q); f.max = w.max + 6; ev(f, 'wave', { n: f.wave, last: f.wave === f.d.waves.length - 1 });
  }
  function spawn(f, k) { const side = f.rnd() < 0.5 ? -1 : 1, p = f.p, away = f.t < 2 ? 480 + f.rnd() * 420 : 900 + 120 * p.size + f.rnd() * 250; let x = p.x + side * away; if (x < 60 || x > W - 60) x = p.x - side * away; x = Math.max(-140, Math.min(W + 140, x));
    f.foes.push({ id: f.ids++, k, ai: KIND[k].ai || k, d: KIND[k], x, y: 0, vx: 0, vy: 0, dir: x < p.x ? 1 : -1, z: f.rnd(), hp: KIND[k].hp, state: 'run', t: 0, cd: 0.1 + f.rnd() * 0.9, pace: 0.85 + f.rnd() * 0.3, near: f.rnd() * 260, spin: 0, chain: 0 }); if (KIND[k].ai && !f.met[k]) { f.met[k] = 1; ev(f, 'meet', { k }); } if (k === 'mole') f.foes[f.foes.length - 1].state = 'under'; if (KIND[k].alt) f.foes[f.foes.length - 1].y = KIND[k].alt; if (KIND[k].elite) ev(f, 'elite', { k }); }
  
  /* Cloudfixer's fight: he starts with three clouds and pulls a new one out of his hat every seven seconds. */
  function add(f, k, x, y) { const e = { id: f.ids++, k, ai: k, d: KIND[k], x: clampX(x, 60), y, vx: 0, vy: 0, dir: x < f.p.x ? 1 : -1, z: 0.3 + f.rnd() * 0.2, hp: KIND[k].hp, state: 'run', t: 0, cd: 0.9 + f.rnd() * 1.4, pace: 0.9 + f.rnd() * 0.2, near: 0, spin: 0, chain: 0, mv: f.rnd() < 0.5 ? 'zap' : 'ram' }; f.foes.push(e); return e; }
  function clouds(f) {
    if (!f.fx) { f.wave = 0; f.sum = FIX.every; f.fx = add(f, 'fixer', f.p.x + 640, 0); for (let i = 0; i < FIX.clouds; i++) add(f, 'cloud', f.p.x + [420, 640, -560][i], 200 + i * 60).cd = 1.2 + i * 1.3; }
    const n = f.clouds = f.foes.filter(e => e.k === 'cloud' && !e.gone).length;
    if (!n && !f.bare) { f.sum = Math.max(f.sum, FIX.open); ev(f, 'bare', { x: f.fx.x }); } f.bare = !n; f.sum -= DT;
    if (f.sum <= 0) { f.sum = FIX.every; if (n < FIX.most) { const e = add(f, 'cloud', f.fx.x, 330); e.cd = 1.1; f.total++; f.clouds++; f.bare = false; ev(f, 'summon', { x: f.fx.x, n: f.clouds }); } }
    if (f.fx.gone && !f.over) { for (const e of f.foes) if (!e.gone) { e.gone = true; ev(f, 'poof', { x: e.x, y: e.y }); } f.foes = []; f.over = 'win'; ev(f, 'win'); }
  }
  /* What he does: he keeps his distance; without clouds he runs, and in a corner he can only shake. */
  function hide(f, e, s, ad) {
    if (e.stag > 0) { e.stag -= DT; e.vx *= 0.93; e.x = clampX(e.x + e.vx * DT, 40); e.walk = 0; return; }
    const far = f.bare ? 760 /* far enough: he stops and shakes, still on the screen */ : 420; e.walk = 0; e.dir = f.bare && ad < 900 ? -s : s;
    if (ad < far) { const to = clampX(e.x - s * e.d.speed * (f.bare ? 1 : 0.8) * DT, 40); if (Math.abs(to - e.x) > 0.5) e.walk = 1; else e.dir = s; e.x = to; } else if (ad > 560 && !f.bare) { e.x += s * e.d.speed * DT; e.walk = 1; }
  }
  /* A storm cloud. zap: it floats above him and strikes straight down, then sinks to the ground, tired. ram: it puffs itself up and rushes at him. */
  const rush = f => f.level.wind > 1 ? 0.6 : 1; // up to Rookie the warnings are long, so the clouds wait less in between
  function storm(f, e, s, ad, busy) {
    const p = f.p, up = v => { e.y += (v - e.y) * 6 * DT; };
    if (e.state === 'run') {
      e.dir = s; e.cd -= DT; const near = 300 + 60 * p.size; e.walk = 1; if (ad > near) e.x += s * Math.min(ad - near, e.d.speed * e.pace * DT); else if (ad < near * 0.7) e.x = clampX(e.x - s * e.d.speed * 0.4 * DT, 40); up(70 + Math.sin(f.t * 3 + e.id) * 18);
      for (const o of f.foes) if (o !== e && o.k === 'cloud' && Math.abs(o.x - e.x) < 200 && o.id < e.id) e.x = clampX(e.x + (e.x >= o.x ? 1 : -1) * 150 * DT, 40);
      if (e.cd <= 0 && ad < 1000 && busy < (f.level.wind < 0.95 ? 2 : 1) /* one after the other; two at once only on the hardest level */ && p.ramp <= 0) { e.mv = ad > 560 ? 'zap' : f.rnd() < 0.72 ? (e.mv === 'zap' ? 'ram' : 'zap') : e.mv; e.state = 'wind'; e.t = 0; e.dur = (e.mv === 'zap' ? 1.4 : 1.15) * f.level.wind; ev(f, 'wind', { k: e.k, x: e.x, elite: true, mv: e.mv }); return true; }
    } else if (e.state === 'wind' && e.mv === 'zap') {
      up(350); if (e.t < e.dur * 0.62) e.x += s * Math.min(ad, 900 * DT); if (e.t >= e.dur) { ev(f, 'zap', { x: e.x }); e.state = 'rest'; e.t = 0; e.cd = (1.2 + f.rnd() * 1.2) * rush(f); spot(f, e, ad, 90 + 35 * p.size, 420, e.d.dmg); }
    } else if (e.state === 'wind') { up(30); if (e.t < e.dur * 0.75) { e.dir = s; e.x = clampX(e.x - s * 60 * DT, 40); } if (e.t >= e.dur) { e.state = 'dash'; e.t = 0; e.struck = false; ev(f, 'leap', { k: e.k, elite: true }); } }
    else if (e.state === 'dash') { e.x = clampX(e.x + e.dir * 1250 * DT); up(20); if (!e.struck && Math.abs(p.x - e.x) < 45 + 45 * p.size + e.d.half * 0.7) { e.struck = true; near(f, e, e.d.dmg - 4); } if (e.t > 0.5 && e.state === 'dash') { e.state = 'rest'; e.t = 0; e.cd = (0.8 + f.rnd()) * rush(f); } }
    else if (e.state === 'rest') { up(0); if (e.t > (e.mv === 'zap' ? 1.6 : 1)) { e.state = 'run'; e.t = 0; } }
    return false;
  }

  function pop(f, e) {
    if (e.gone) return; e.gone = true; f.killed++; f.stats.killed++; f.combo++; f.comboT = 2.2; f.stats.bestCombo = Math.max(f.stats.bestCombo, f.combo);
    const n = e.d.scrap; for (let i = 0; i < n; i++) f.scrap.push({ x: e.x, y: e.y + 60, vx: (f.rnd() - 0.5) * 900, vy: 500 + f.rnd() * 700, t: 0 });
    if (f.p.ramp <= 0) f.p.power = Math.min(P.power, f.p.power + (e.d.elite ? 6 : 1) * f.m.fuel); f.burst = (f.burst || 0) + 1; ev(f, 'pop', { x: e.x, y: e.y, k: e.k, combo: f.combo, dir: e.dir });
    if (e.k === 'stack') for (let i = 0; i < 3; i++) f.foes.push({ id: f.ids++, k: 'nip', ai: 'nip', d: KIND.nip, x: e.x, y: e.y + 40 + i * 60, vx: (i - 1) * 520 + (f.rnd() - 0.5) * 200, vy: 700 + i * 160, dir: 1, z: f.rnd(), hp: 1, state: 'fly', t: 0, cd: 0.8, pace: 1, near: f.rnd() * 260, spin: (i - 1) * 9 || 5, chain: 0, knocks: 9, fuse: 9 });
    if (e.d.boom) boom(f, e.x, e.d.boom, false); if (e.d.elite && !f.d.fixer) boom(f, e.x, 520, true);
  }
  /* An explosion throws everything near it. */
  function boom(f, x, rad, big, own) { ev(f, 'boom', { x, big, own }); for (const o of f.foes.slice()) { if (o.gone) continue; const d = o.x - x; if (Math.abs(d) < rad + o.d.half) { const u = 1 - Math.abs(d) / (rad + 150); hit(f, o, o.d.elite ? 5 : 4, Math.sign(d || 1) * (500 + 900 * u), 800 + 700 * u, 'boom'); } } }
  /* Damage and throw one robot. Returns true if it was hurt. */
  const buried = e => e.state === 'under' || (e.ai === 'mole' && e.state === 'wind'); // nothing touches an enemy under the ground, except the fire, which blasts it out
  function hit(f, e, n, vx, vy, how) {
    if (e.ai === 'fixer') { if (e.gone) return false; if (!f.bare) { if (!(e.nag > f.t)) { e.nag = f.t + 0.5; ev(f, 'guarded', { x: e.x }); } return false; } if (e.nx > f.t) return false; e.nx = f.t + FIX.again; e.hp--; e.flash = 0.12; e.stag = 0.5; e.vx = Math.sign(vx || 1) * 620; ev(f, 'fixhit', { x: e.x, left: e.hp }); if (e.hp <= 0) pop(f, e); return true; }
    if (e.gone || (buried(e) && how !== 'ramp') || e.state === 'shell' && how === 'bowl') return false;
    if (e.shield && how !== 'smash' && how !== 'ramp') { e.shield = 0; ev(f, 'bubble', { x: e.x }); return false; } e.shield = 0;
    if (e.ai === 'roller' && e.state === 'dash' && how !== 'smash' && how !== 'ramp' && how !== 'boom') { ev(f, 'clang', { x: e.x, roll: true }); return false; }
    if (e.ai === 'turtle' && e.state !== 'fly' && how !== 'ramp' && how !== 'boom') { e.hp -= 1; e.flash = 0.09; e.state = 'shell'; e.t = 0; e.y = 0; e.v = Math.sign(vx || 1) * 1350; e.hits = new Set(); ev(f, 'shell', { x: e.x }); return true; }
    if (e.d.armour && how === 'bite' && Math.sign(f.p.x - e.x) === e.dir && e.state !== 'fly') { e.vx = vx * 0.25; e.hp -= 0.34; if (e.hp > 0) { ev(f, 'clang', { x: e.x }); return false; } }
    e.hp -= n; e.flash = 0.09;
    if (e.d.elite) { if (e.hp <= 0) { pop(f, e); return true; } if (how === 'smash' && e.state !== 'dash') { e.x = clampX(e.x + Math.sign(vx) * 50); if (e.state === 'wind' && e.t < e.dur * 0.7) { e.t = Math.max(0, e.t - 0.25); } } return true; }
    e.vx = vx * (e.k === 'tank' ? 0.7 : 1); e.vy = vy * (e.k === 'tank' ? 0.75 : 1); e.state = 'fly'; e.t = 0; e.spin = (vx > 0 ? 1 : -1) * (8 + f.rnd() * 9); e.fuse = 0.3 + f.rnd() * 0.45; e.knocks = 0; e.chain = how === 'bowl' ? e.chain : 0; return true;
  }
  function strike(f, b, both, a, how) { // everything in reach
    const p = f.p, lucky = how !== 'ramp' && f.m.crit > 0 && f.rnd() < f.m.crit, reach = b * p.size * f.m.arm * (lucky ? 1.25 + 0.1 * (f.m.critx - 1) : 1) * (p.hot > 0 ? 1 + 0.15 * (f.m.hot - 1) : 1) /* a critical swing, and one after a well-timed roll, reaches further and hits harder */, list = f.foes.filter(e => !e.gone && e.y < (both ? Math.max(480, f.w.high) : f.w.high) * p.size && (how === 'ramp' || !buried(e)) && (both ? Math.abs(e.x - p.x) < reach + e.d.half : (e.x - p.x) * p.dir > -70 * p.size && (e.x - p.x) * p.dir < reach + e.d.half)); let n = 0;
    for (const s of f.shots) if (!s.back && (both ? Math.abs(s.x - p.x) < reach + 60 : (s.x - p.x) * p.dir > -60 && (s.x - p.x) * p.dir < reach + 90)) { s.back = true; s.hits = new Set(); s.dir = both ? Math.sign(s.x - p.x) || 1 : p.dir; s.v = 1500; ev(f, 'back', { x: s.x }); }
    const d = a.d * P.grow[p.tier][2] * f.m.dmg * (p.ramp > 0 ? 3 : 1) * (lucky ? f.m.critx : 1) * (p.hot > 0 ? f.m.hot : 1); if (lucky && list.length) ev(f, 'crit');
    for (const e of list) { const s = both ? Math.sign(e.x - p.x) || 1 : p.dir; if (hit(f, e, d * (a.tip && Math.abs(e.x - p.x) > reach * 0.6 ? a.tip : 1), s * a.vx * (0.8 + f.rnd() * 0.5) * (0.8 + p.size * 0.3), a.vy * (0.75 + f.rnd() * 0.5), how)) n++; }
    f.stats.bestHit = Math.max(f.stats.bestHit, n); if (n && f.d.fixer && p.ramp <= 0) p.power = Math.min(P.power, p.power + 1.4 * f.m.fuel); /* few enemies here, so blows charge the fire too */ return n;
  }
  /* Combos, the same in every game: two Light hits that land, then a third Light (TRIPLE BITE) or a Heavy (SCRAP SLAM). */
  function link(f) { const p = f.p; if (p.ender) return; p.link = Math.min(2, (p.link || 0) + 1); p.linkT = 1.1; ev(f, 'link', { n: p.link }); }
  function begin(f, k) { const p = f.p; p.ender = p.link === 2 ? (k === 'heavy' ? 'slam' : 'triple') : null; if (k === 'light') p.combo = p.link || 0; if (p.ender || k === 'heavy') p.link = 0; const quick = f.w.draw && k === 'light' && !p.ender && p.quick > f.t; p.quick = 0; const a = P.light[p.combo]; p.sw = Gear.swing(f.w, k === 'heavy', p.ender, k === 'heavy' ? { w: P.heavy.w, r: P.heavy.r, lock: 9 } : { w: a.w, r: a.r, lock: a.w + (f.level.simple ? 0 : a.r * 0.75) }, f.m.haste, quick); if (quick) ev(f, 'draw'); p.k = 0; p.sw.px = p.size * f.w.wide * p.sw.reach * (k === 'heavy' ? P.heavy.b : a.b); if (k === 'heavy') p.heavyAt = p.sw.w; }
  function canDrink(f) { const p = f.p, why = !p.cans ? 'none' : p.hp >= p.max ? 'full' : ''; if (why) ev(f, 'noDrink', { why }); return !why; }
  function drink(f) { const p = f.p, n = Math.round(Math.min(p.max - p.hp, p.max * CAN.heal * f.m.heal)); p.cans--; f.oil = true; p.hp = Math.min(p.max, p.hp + n); ev(f, 'healed', { n }); }
  /* A roll protects him while he tumbles, not while he gets up (all of it on the two easiest levels). */
  const covered = f => f.level.simple || f.p.t < P.cover + f.m.roll;
  const BIG = 24, SHIELD = 1.6; /* a move that does this much damage or more (before level and items) puts a shield around him for so many seconds: nobody loses in a few blinks. Always the same moves: when it depended on his health, better items could switch it off and lost him fights */
  function hurt(f, n, x) { const p = f.p; if (p.safe > 0 || p.shield > 0 || (p.state === 'dodge' && covered(f)) || p.ramp > 0 || p.state === 'roar' || f.over) return false; if (n >= BIG) p.shield = SHIELD; n *= f.level.dmg * f.m.foe * f.d.hurt; n = Math.round(Math.min(p.max * f.m.most * (f.d.top || 1), n * f.m.armor / (p.hot > 0 ? f.m.hot : 1))); p.hp -= n; f.stats.hits++; p.safe = 0.7 + f.m.guard * 6; f.combo = 0; if (p.state === 'heavy' && p.sw.armour && !p.done && !p.ender) ev(f, 'tough'); else if (!(p.state === 'heavy' && p.ender)) setP(f, 'hurt'); /* only the slam at the end of a combo shrugs off hits */ p.kb = Math.sign(p.x - x) || 1; ev(f, 'hurt', { dmg: n }); if (p.hp <= 0) { p.hp = 0; setP(f, 'dead'); f.over = 'lose'; ev(f, 'dead', { who: 'p' }); } return true; }

  function step(f, inp) {
    if (f.over) return; f.t += DT; const p = f.p; p.t += DT; p.safe = Math.max(0, p.safe - DT); p.shield = Math.max(0, (p.shield || 0) - DT); p.hot = Math.max(0, (p.hot || 0) - DT); p.boost = Math.max(0, p.boost - DT); p.since += DT; p.heft = Math.max(0, (p.heft || 0) - DT * 0.5); p.dents = Math.max(0, (p.dents || 0) - DT * 0.55); f.dodgeAt = Math.max(0, (f.dodgeAt || 0) - DT); f.burst = 0;
    if (f.comboT > 0 && (f.comboT -= DT) <= 0) f.combo = 0;
    /* A press is never lost: while he is busy or reeling, the newest one waits and goes off as soon as he is free. */
    if (!(p.linkT > 0) || p.state === 'hurt') p.link = 0; else if (p.state !== 'light') p.linkT -= DT;
    const tied = p.ramp > 0 || (!['idle', 'block'].includes(p.state) && !(p.state === 'light' && p.done)) || (p.state === 'light' && p.done && f.w !== Gear.WEAPONS.jaws && p.t < p.sw.lock);
    for (const k of KEYS) { if (inp[k] && !p.was[k]) { for (const o of KEYS) p.buf[o] = 0; p.buf[k] = p.state === 'heal' ? (k === 'heal' ? 0 : 1.1) /* a double tap must not waste a can */ : tied ? 0.7 : k === 'block' || k === 'dodge' ? 0.12 : 0.22; } else if (p.state !== 'hurt') p.buf[k] = Math.max(0, (p.buf[k] || 0) - DT); p.was[k] = inp[k]; }
    if (inp.light && p.state === 'idle') p.buf.light = Math.max(p.buf.light, 0.02); // holding Bite keeps biting
    const want = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), use = k => { if (p.buf[k] > 0) { p.buf[k] = 0; return true; } return false; }, free = p.state === 'idle' || p.state === 'block' || (p.state === 'light' && p.done), sp = P.speed * f.m.run * (0.92 + 0.12 * p.size);
    p.walk = 0;
    if (p.ramp > 0) { // RAMPAGE: run through everything
      p.ramp -= DT; if (want) p.dir = want; p.walk = 330 * p.dir * 2; p.x = clampX(p.x + p.dir * 900 * DT, 60); if (p.x <= 180 || p.x >= W - 180) p.dir = p.x < W / 2 ? 1 : -1;
      for (const e of f.foes) if (!e.gone && e.state !== 'fly' && Math.abs(e.x - p.x) < 150 * p.size + e.d.half) { const dug = buried(e); if (e.d.elite) { if (!(e.rt > f.t)) { e.rt = f.t + 0.3; hit(f, e, 5, p.dir * 900, 900, 'ramp'); ev(f, 'ram', { x: e.x }); } } else { hit(f, e, 9, p.dir * (900 + f.rnd() * 700), 700 + f.rnd() * 900, 'ramp'); ev(f, 'ram', { x: e.x, dug }); } }
      if (p.buf.heal > 0) { p.buf.heal = 0; if (canDrink(f)) drink(f); } // on fire he drinks on the run
      if (!(p.stomp > f.t) && KEYS.some(k => p.buf[k] > 0)) { p.stomp = f.t + 0.35; for (const k of KEYS) p.buf[k] = 0; strike(f, 420, true, P.heavy, 'ramp'); ev(f, 'stomp'); } // every button is a stomp while he is on fire
      if (p.ramp <= 0) { p.safe = 1; ev(f, 'rampEnd'); }
      p.state = 'idle';
    } else {
      if (free || p.state === 'block' || (p.state === 'light' && p.t < 0.06)) {
        if (p.power >= P.power && use('ranged')) { p.power = 0; setP(f, 'roar'); ev(f, 'roar'); }
        else if (use('dodge')) { p.dd = want || p.dir; p.dir = p.dd; setP(f, 'dodge'); p.rolled = new Set(); ev(f, 'dodge'); }
        else if (p.state !== 'block' && use('block')) { p.fresh = p.since > P.fresh || p.parried; p.parried = false; p.since = 0; if (want) p.dir = want; setP(f, 'block'); }
        else if (!(p.state === 'light' && f.w !== Gear.WEAPONS.jaws && p.t < p.sw.lock) && use('heavy')) { if (want) p.dir = want; begin(f, 'heavy'); setP(f, 'heavy'); ev(f, 'heavy'); }
        else if (free && !(p.state === 'light' && p.t < p.sw.lock) /* a bite finishes before the next one */ && use('light')) { if (want) p.dir = want; begin(f, 'light'); setP(f, 'light'); ev(f, 'swing', { n: p.combo }); }
      }
    if (p.buf.heal > 0 && (['idle', 'block'].includes(p.state) || (p.state === 'light' && p.done))) { p.buf.heal = 0; if (canDrink(f)) { setP(f, 'heal'); ev(f, 'drink'); } }
    if (p.state === 'heal') { if (p.t >= CAN.at && !p.done) { p.done = true; drink(f); } if (p.t > CAN.time) setP(f, 'idle'); }
      if (p.state === 'idle' && inp.block && !KEYS.some(k => p.buf[k] > 0)) { p.fresh = false; p.since = 0; setP(f, 'block'); } // still holding Block: the guard comes back up
      if (p.state === 'idle') { p.walk = want * sp; if (want) p.dir = want; p.x += p.walk * DT; }
      else if (p.state === 'light') { const s = p.sw; if (!p.done) { p.x += p.dir * 330 * DT; if (p.t >= s.w) { p.done = true; const a = p.ender ? { d: 5, vx: 1900, vy: 900 } : P.light[p.combo], T = { d: a.d * s.d * f.w.crowd, vx: a.vx * s.X.push, vy: a.vy * (0.5 + 0.5 * s.X.push), tip: f.w.end }, b = (p.ender ? 460 : a.b) * (p.ender ? Math.max(1, s.reach * f.w.wide * 0.8) : s.reach * f.w.wide); ev(f, 'blade', { i: 0, b: b * p.size, ender: p.ender }); const n = strike(f, b, false, T, p.ender ? 'smash' : s.X.how); ev(f, 'bite', { n: p.combo, hits: n, ender: p.ender }); if (n) link(f); else p.link = 0; } } else { p.x += want * sp * 0.35 * DT; if (p.k < s.n - 1 && p.t >= s.w + (p.k + 1) * s.gap) { p.k++; const a = P.light[p.combo], b = a.b * s.reach * f.w.wide; ev(f, 'blade', { i: p.k, b: b * p.size }); ev(f, 'grind', { small: true, hits: strike(f, b, false, { d: a.d * s.d * f.w.crowd, vx: a.vx * s.X.push, vy: a.vy * (0.5 + 0.5 * s.X.push), tip: f.w.end }, s.X.how) }); } /* the other end of a twinblade */ } if (p.t > s.end) setP(f, 'idle'); }
      else if (p.state === 'heavy') { const s = p.sw, X = s.X, a = f.w === Gear.WEAPONS.jaws ? P.heavy : { d: P.heavy.d * s.d * f.w.crowd, vx: P.heavy.vx * X.push, vy: P.heavy.vy * (s.n > 1 ? 0.45 : X.push), b: P.heavy.b * X.reach * f.w.wide, tip: f.w.end }; if (!p.done) { p.x = p.x + p.dir * (s.dash && p.t > s.w * 0.6 ? s.dash : 420) * DT; if (X.slip && !p.ender && p.t > s.w * 0.6 && (p.k ? p.slip : p.slip = p.heft < 0.2)) p.safe = Math.max(p.safe, 0.03); /* he shoots through them, but not twice in a row */ if (p.k && p.t >= s.w + p.k * s.gap) { p.k++; if (p.k >= s.n) p.done = true; const b = a.b * p.wide; ev(f, 'blade', { heavy: true, i: p.k - 1, b: b * p.size }); ev(f, 'grind', { hits: strike(f, b, X.both, p.tired ? tired(a) : a, 'smash') }); } else if (!p.k && p.t >= s.w) { p.k = 1; if (s.n < 2) p.done = true; const big = p.boost > 0; const S = p.ender, big0 = p.boost > 0; p.heft = S || big0 ? 0 : p.heft + 1; const weary = p.heft > 1.9, b = (S ? P.heavy.b * f.w.slam : a.b) * (S ? 1.9 : weary ? TIRED.b : 1) * (big ? (S ? 1.2 : 1.7) : 1); p.tired = weary; p.wide = (weary ? TIRED.b : 1) * (big ? 1.7 : 1); ev(f, 'blade', { heavy: true, i: 0, b: b * p.size, ender: S }); const n = strike(f, b, S || X.both, S ? { d: 9 * s.d, vx: 1500, vy: 1700 } : weary ? tired(a) : a /* tired arms: a bit weaker and shorter, never useless */, 'smash'); if (weary) ev(f, 'weary'); if (S) for (const e of f.foes) if (!e.gone && e.d.elite && Math.abs(e.x - p.x) < 700 * p.size && e.ai !== 'fixer' && !(e.daze > f.t)) { e.state = 'rest'; e.t = -0.9; if (e.ai === 'cloud') e.daze = f.t + 6; /* or slam after slam would keep his clouds asleep for ever */ } p.boost = 0; ev(f, 'smash', { hits: n, big, ender: S }); } } if (p.t > s.end) setP(f, 'idle'); }
      else if (p.state === 'block') { if (p.buf.block > 0 && p.t > 0.05 && (p.parried || p.since > P.rest)) { p.buf.block = 0; p.fresh = p.parried || p.since > P.fresh; p.parried = false; p.since = 0; p.t = 0; } if (!inp.block && p.t > P.tap) setP(f, 'idle'); }
      else if (p.state === 'dodge') { if (p.t < P.dodge) { p.x += p.dd * P.dodgeDist * f.m.leap / P.dodge * DT; for (const e of f.foes) if (!e.gone && Math.abs(e.x - p.x) < 80 * p.size + e.d.half && ((e.state === 'dash' && !e.struck && e.y < 200) || (e.state === 'wind' && e.dur - e.t < 0.14 && e.d.dmg && !e.d.boom && !e.d.shot))) { if (e.state === 'dash') e.struck = true; near(f, e, 0); } for (const e of f.foes) if (!e.gone && !buried(e) && !e.d.elite && e.state !== 'fly' && e.y < 200 && !(e.ai === 'hop' && e.state === 'dash') && !(e.d.boom && e.state === 'wind') && !p.rolled.has(e.id) && p.rolled.size < 2 && Math.abs(e.x - p.x) < 80 * p.size + e.d.half) { p.rolled.add(e.id); hit(f, e, f.level.simple ? 1 : 0 /* from Rookie up a roll only pushes */, p.dd * 700, 650, 'roll'); ev(f, 'roll', { x: e.x }); } } else { p.safe = Math.max(p.safe, f.m.roll * 3); setP(f, 'idle'); p.quick = f.t + 0.3; } }
      else if (p.state === 'hurt') { if (p.t < 0.14) p.x += p.kb * 420 * DT; if (p.t > 0.26) setP(f, 'idle'); }
      else if (p.state === 'roar') { if (p.t > 0.55 && !p.done) { p.done = true; boom(f, p.x, 520, true, true); } if (p.t > 0.8) { p.ramp = P.ramp; setP(f, 'idle'); ev(f, 'rampage'); } }
    }
    p.x = clampX(p.x, 20);

    /* ---- scrap flies to him; enough of it makes him grow ---- */
    for (const s of f.scrap) { s.t += DT; const dx = p.x - s.x, dy = 150 * p.size - s.y; if (s.t < 0.35) { s.vy -= G * DT; s.x += s.vx * DT; s.y = Math.max(12, s.y + s.vy * DT); } else { const k = Math.min(1, (s.t - 0.35) * 3.2) * 16 * DT; s.x += dx * k; s.y += dy * k; if (Math.abs(dx) < 90 && Math.abs(dy) < 130 || s.t > 1.6) { s.gone = true; p.eaten++; ev(f, 'eat', { n: p.eaten }); const g = P.grow[p.tier + 1]; if (g && p.eaten >= g[0]) { p.tier++; p.hp = Math.min(p.max, p.hp + P.growHeal * f.m.heal); ev(f, 'grow', { n: p.tier }); boom(f, p.x, 430, true, true); p.safe = Math.max(p.safe, 0.6); } } } }
    f.scrap = f.scrap.filter(s => !s.gone); p.size += (P.grow[p.tier][1] - p.size) * (1 - Math.exp(-6 * DT));

    /* ---- the crowd ---- */
    let busy = f.foes.filter(e => (e.state === 'wind' || e.state === 'dash') && e.ai !== 'medic').length; const tokens = f.level.simple ? f.d.pushy || 2 : f.d.tokens + (f.wave > 2 ? 1 : 0);
    const wary = Math.max(1, f.w.L.reach * f.w.wide); // they keep out of reach of a longer weapon too
    for (const e of f.foes) {
      if (e.gone) continue; e.t += DT; e.flash = Math.max(0, (e.flash || 0) - DT); const dx = p.x - e.x, ad = Math.abs(dx), s = Math.sign(dx) || 1;
      if (e.ai === 'fixer') { hide(f, e, s, ad); continue; } if (e.ai === 'cloud') { if (storm(f, e, s, ad, busy)) busy++; continue; }
      if (e.state === 'fly') {
        e.vy -= G * DT; e.x += e.vx * DT; e.y += e.vy * DT; if (e.x < 60 || e.x > W - 60) { e.x = Math.max(60, Math.min(W - 60, e.x)); e.vx *= -0.6; e.hp -= 2; ev(f, 'wall', { x: e.x, y: e.y }); }
        if (Math.abs(e.vx) > 760 && e.knocks < 2) for (const o of f.foes) if (o !== e && !o.gone && o.state !== 'fly' && Math.abs(o.x - e.x) < 60 + o.d.half && e.y < o.d.h + 60 && e.knocks < 2) { e.knocks++; if (hit(f, o, 1, e.vx * 0.8, 420 + f.rnd() * 420, 'bowl')) { o.chain = e.chain + 1; ev(f, 'bowl', { x: o.x, n: o.chain }); e.vx *= 0.8; e.hp -= 1; } } // bowls over the next one
        if (e.hp <= 0 && e.t > e.fuse) { pop(f, e); continue; } if (e.y <= 0) { e.y = 0; if (e.hp <= 0) { pop(f, e); continue; } if (e.d.boom) { pop(f, e); continue; } e.vy = 0; e.vx *= 0.6; e.state = 'down'; e.t = 0; }
      } else if (e.state === 'down') { e.vx *= 0.88; e.x += e.vx * DT; if (e.t > 0.5) { e.state = e.ai === 'mole' ? 'under' : 'run'; e.t = 0; e.cd = 0.5 + f.rnd(); } }
      else if (e.state === 'shell') { // a kicked shell bowls along the floor
        e.x += e.v * DT; e.v *= 0.994; if (e.x < 70 || e.x > W - 70) { e.x = Math.max(70, Math.min(W - 70, e.x)); e.v *= -0.9; ev(f, 'wall', { x: e.x, y: 0 }); }
        for (const o of f.foes) if (o !== e && !o.gone && o.state !== 'fly' && o.state !== 'under' && o.state !== 'shell' && !e.hits.has(o.id) && o.y < 90 && Math.abs(o.x - e.x) < 60 + o.d.half) { e.hits.add(o.id); if (hit(f, o, 3, e.v * 0.9, 700 + f.rnd() * 300, 'bowl')) ev(f, 'bowl', { x: o.x, n: e.hits.size }); }
        if (e.t > 1.5) { if (e.hp <= 0) { pop(f, e); continue; } e.state = 'rest'; e.t = 0; e.cd = 1; }
      } else if (e.state === 'under') { // only a moving mound shows
        e.cd -= DT; e.x += s * Math.min(ad, e.d.speed * DT); if (ad < 60 && e.cd <= 0 && f.t > (f.dig || 0) && p.ramp <= 0) { e.state = 'wind'; e.t = 0; e.dur = e.d.wind * f.level.wind; busy++; f.dig = f.t + 1.7; ev(f, 'wind', { k: e.k, x: e.x }); } // one at a time, so there is always somewhere to roll
      } else if (e.ai === 'gold' && e.state === 'run') { // runs away, and gets away in the end
        e.life = (e.life || 0) + DT; e.walk = 1; if (e.turn === undefined || e.x < 130 || e.x > W - 130 || (ad < 260 && Math.sign(e.turn) === s && f.rnd() < 0.06)) e.turn = e.x < 130 ? 1 : e.x > W - 130 ? -1 : -s; e.dir = Math.sign(e.turn) || 1; e.x += e.dir * e.d.speed * (ad < 520 ? 1 : 0.45) * DT;
        if (e.life > 11) { e.gone = true; f.killed++; ev(f, 'escape', { x: e.x }); continue; }
      } else if (e.ai === 'medic' && e.state === 'run') { // keeps its distance and shields the others
        e.dir = s; e.cd -= DT; e.walk = ad < 480 ? -1 : ad > 700 ? 1 : 0; e.x = Math.max(80, Math.min(W - 80, e.x + s * e.walk * e.d.speed * DT)); if (e.cd <= 0 && f.foes.some(o => o !== e && !o.shield && !o.d.elite && o.state === 'run' && Math.abs(o.x - e.x) < 620)) { e.state = 'wind'; e.t = 0; e.dur = e.d.wind; ev(f, 'wind', { k: e.k, x: e.x }); }
      } else if (e.state === 'run') {
        e.dir = s; e.cd -= DT; const near = e.d.elite ? 380 : e.d.shot ? 620 : e.ai === 'snake' || e.ai === 'roller' ? 560 : e.ai === 'magnet' ? 430 : e.ai === 'hop' ? 420 : e.k === 'bomb' ? 120 : e.ai === 'egger' ? 70 : 290 * p.size * wary + e.near * 0.7 - 40; // waits just outside his bite
        e.walk = 0; if (ad > near) { e.x += s * e.d.speed * e.pace * DT; e.walk = 1; } else if (ad < near * 0.55 && !e.d.boom && e.x > 160 && e.x < W - 160) { e.x -= s * e.d.speed * 0.5 * DT; e.walk = -1; }
        if (e.d.alt) e.y += (e.d.alt + Math.sin(f.t * 5 + e.id) * 16 - e.y) * (e.d.lands ? 3 : 5) * DT; if (e.ai === 'hop' && e.walk) e.y = Math.abs(Math.sin(e.t * 7)) * 70; else if (e.ai === 'hop') e.y = 0;
        const ready = e.d.elite ? ad < 900 : e.d.boom ? ad < 210 : ad < near + (e.ai === 'egger' ? 90 : 130); if (ready && e.cd <= 0 && (e.d.elite || e.d.boom || busy < tokens) && p.ramp <= 0) { e.state = 'wind'; e.t = 0; e.dur = e.d.wind * f.level.wind; busy++; ev(f, 'wind', { k: e.k, x: e.x, elite: e.d.elite }); }
      } else if (e.state === 'wind') {
        if (e.ai === 'egger') { if (e.t < e.dur * 0.6) e.x += s * Math.min(ad, 360 * DT); } else if (e.t < e.dur * 0.75) e.dir = s; if (e.t >= e.dur) { if (e.ai === 'egger') { ev(f, 'egg', { x: e.x }); e.state = 'rest'; e.t = 0; e.cd = 1.6 + f.rnd(); spot(f, e, ad, 105 + 25 * p.size, 420, e.d.dmg); continue; } if (e.ai === 'mole') { e.state = 'rest'; e.t = 0; e.cd = 1.5; ev(f, 'popup', { x: e.x }); spot(f, e, ad, 105 + 25 * p.size, 420, e.d.dmg); continue; }
          if (e.ai === 'medic') { let n = 0; for (const o of f.foes.slice().sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))) if (o !== e && !o.d.elite && !o.shield && o.state !== 'fly' && o.state !== 'under' && Math.abs(o.x - e.x) < 700 && n < 4) { o.shield = 1; n++; } ev(f, 'heal', { x: e.x, n }); e.state = 'rest'; e.t = 0; e.cd = 3.2; continue; }
          if (e.d.boom) { const d2 = Math.abs(p.x - e.x); pop(f, e); spot(f, e, d2, 250, 520, e.d.dmg, true); continue; } if (e.d.shot) { f.shots.push({ k: e.k, x: e.x + e.dir * 60, y: 75, dir: e.dir, v: e.d.shot, t: 0 }); ev(f, 'shoot', { x: e.x }); e.state = 'rest'; e.t = 0; e.cd = 1.4 + f.rnd() * 1.4; continue; } e.state = 'dash'; e.t = 0; e.struck = false; e.v = e.d.elite ? 1250 : e.ai === 'snake' ? 1500 : e.ai === 'roller' ? 820 : e.ai === 'magnet' ? 0 : e.ai === 'hop' ? Math.min(1500, Math.abs(p.x - e.x) / 0.62) : e.ai === 'bat' ? Math.min(1500, (Math.abs(p.x - e.x) + 260) / 0.7) : Math.min(1500, (Math.abs(p.x - e.x) + 90) / 0.36); ev(f, 'leap', { k: e.k, elite: e.d.elite }); }
      } else if (e.state === 'dash') {
        const v = e.v, len = e.d.elite ? 0.7 : { hop: 0.62, bat: 0.7, snake: 0.48, roller: 1.7, magnet: 1.4 }[e.ai] || 0.36; e.x = clampX(e.x + e.dir * v * DT);
        if (e.ai === 'magnet') { if (p.state !== 'dodge' && p.ramp <= 0 && ad > 90) p.x -= s * 300 * DT; e.dir = s; } // pulls him in
        if (e.ai === 'roller' && (e.x < 160 || e.x > W - 160) && !e.turned) { e.turned = true; e.dir *= -1; } if (e.ai === 'hop') { e.y = Math.sin(Math.min(1, e.t / len) * Math.PI) * 340; if (e.t > len) { ev(f, 'plop', { x: e.x }); spot(f, e, Math.abs(p.x - e.x), 80 + 45 * p.size, 460, e.d.dmg); } e.struck = true; } else if (e.ai === 'bat') e.y = e.d.alt - Math.sin(Math.min(1, e.t / len) * Math.PI) * (e.d.alt - 60); else if (e.ai === 'snake' || e.ai === 'roller' || e.ai === 'magnet') e.y = 0; else if (!e.d.elite) e.y = Math.sin(Math.min(1, e.t / len) * Math.PI) * 90; if (!e.struck && e.y < 200 && Math.abs(p.x - e.x) < 45 + 45 * p.size + e.d.half * 0.7) { e.struck = true; near(f, e, e.d.dmg); }
        if (e.t > len) { if (e.ai !== 'bat') e.y = 0; e.turned = false; e.state = 'rest'; e.t = 0; e.cd = (e.d.elite ? 0.6 * (e.d.pause || 1) : 0.2 + f.rnd() * 0.7) * f.level.wind; }
      } else if (e.state === 'rest') { if (e.d.lands) { const y0 = e.y; e.y += (0 - e.y) * 7 * DT; if (y0 > 12 && e.y <= 12) ev(f, 'land', { x: e.x }); } if (e.t > (e.d.lands ? 1.7 : e.d.elite ? 0.9 : e.ai === 'mole' ? 1.5 : e.ai === 'roller' ? 1 : 0.55)) { e.state = e.ai === 'mole' ? 'under' : 'run'; e.t = 0; } }
      if (e.state === 'run') for (const o of f.foes) if (o !== e && o.state === 'run' && Math.abs(o.x - e.x) < 46 && o.id < e.id) e.x += (e.x >= o.x ? 1 : -1) * 70 * DT; // spread out a little
    }
    for (const s of f.shots) { s.t += DT; s.x += s.dir * s.v * DT; if (s.x < 0 || s.x > W) s.gone = true;
      if (s.back) { for (const e of f.foes) if (!e.gone && e.state !== 'fly' && Math.abs(e.x - s.x) < 70 + e.d.half && !s.hits.has(e.id)) { s.hits.add(e.id); hit(f, e, 4, s.dir * 1100, 800, 'bowl'); ev(f, 'bowl', { x: e.x, n: s.hits.size }); } }
      else if (Math.abs(s.x - p.x) < 40 + 40 * p.size) { if (p.state === 'dodge') { near(f, { x: s.x }, 0); } else if (p.state === 'block') { if (!s.met) { s.met = true; if (near(f, { x: s.x, shot: true }, KIND.gun.dmg)) { s.back = true; s.hits = new Set(); s.dir *= -1; s.v = 1700; } else s.gone = true; } } else { f.by = 'gun'; if (hurt(f, KIND.gun.dmg, s.x)) s.gone = true; } } }
    f.shots = f.shots.filter(s => !s.gone);
    f.foes = f.foes.filter(e => !e.gone);
    if (f.burst) ev(f, 'burst', { n: f.burst });

    /* ---- more of them ---- */
    if (f.d.fixer) { clouds(f); if (!f.over && f.t > f.d.limit) { f.over = 'lose'; ev(f, 'dead', { who: 'p' }); } return; }
    if (f.wave < 0 || (!f.queue.length && f.foes.length <= 2 && f.wave < f.d.waves.length - 1)) nextWave(f);
    f.spawnT -= DT; if (f.queue.length && f.foes.length < f.max && f.spawnT <= 0) { spawn(f, f.queue.shift()); f.spawnT = f.foes.length < f.max * 0.6 ? 0.07 : 0.2; }
    if (!f.queue.length && !f.foes.length && f.wave === f.d.waves.length - 1 && !f.over) { f.over = 'win'; ev(f, 'win'); }
    if (f.t > (f.d.limit || 260)) { f.over = 'lose'; ev(f, 'dead', { who: 'p' }); }
  }
  /* A blow reaches him. Rolling: a perfect dodge, and the next Smash is huge. Blocking at the last moment: whoever attacked
     is thrown back into the crowd (a big one is stunned, a shot flies home, a bomb blows outwards). Returns true for a perfect block. */
  /* A blow that lands on a spot (lightning, an egg, a bomb): it hurts within r. Further out, up to wide, nothing can happen to him: a roll in the last moment
     counts as a perfect dodge, an earlier one has simply carried him to safety. An attack he has already dodged perfectly cannot hit him any more. */
  function spot(f, e, d, r, wide, dmg, bomb) { if (e.past > f.t - 0.4) return; const p = f.p; if (d < r) near(f, e, dmg, bomb); else if (p.state === 'dodge' && d < wide && p.t <= P.timed + f.m.roll) near(f, e, dmg, bomb); }
  function near(f, e, dmg, bomb) { const p = f.p; f.by = e.k || 'gun'; 
    if (p.state === 'dodge') { if (p.t > P.timed + f.m.roll) { if (!covered(f)) hurt(f, dmg || (e.d && e.d.dmg) || 12, e.x); else p.hot = Math.max(p.hot || 0, 1); return false; } /* safe, but that was luck, not timing: a short glow */ p.boost = 2.5; e.past = f.t; if (!f.dodgeAt) { f.dodgeAt = 0.45; f.stats.dodged++; p.hot = Gear.HOT; if (p.ramp <= 0) p.power = Math.min(P.power, p.power + 2 * f.m.fuel); ev(f, 'dodged', { k: e.k }); } return false; }
    if (p.state !== 'block' || p.safe > 0) { hurt(f, dmg, e.x); return false; }
    const s = Math.sign(e.x - p.x) || p.dir; p.dir = s;
    if (p.t <= f.level.perfect + f.m.guard && p.fresh) {
      f.stats.perfect++; p.since = 9; p.parried = true; p.t = 0.02; p.power = Math.min(P.power, p.power + 3 * f.m.fuel); ev(f, 'perfect', { k: e.k, x: e.x, elite: e.d && e.d.elite, bomb, shot: e.shot });
      if (bomb) boom(f, p.x, 430, true, true);
      else if (e.d) {
        for (const o of f.foes.slice()) if (o !== e && !o.gone && !o.d.elite && o.state !== 'fly' && o.y < 200 && Math.abs(o.x - p.x) < 210 * p.size) hit(f, o, 1, (Math.sign(o.x - p.x) || s) * 700, 420, 'bowl'); // the clang pushes the others back
        if (e.d.elite) { e.hp -= e.ai === 'cloud' ? e.d.hp / 3 : 6; e.flash = 0.12; e.x = clampX(e.x + s * 90); if (e.hp <= 0) pop(f, e); else { e.state = 'rest'; e.t = -1.3; e.cd = 0.8; } }
        else { e.shield = 0; e.y = Math.max(e.y, 20); e.state = 'rest'; hit(f, e, 9, s * 1600, 620, 'smash'); }
      }
      return true;
    }
    if ((p.dents += 1) > 3.2) { p.dents = 0; p.safe = 0; setP(f, 'idle'); ev(f, 'guardBreak'); hurt(f, dmg, e.x); return false; } // he can't hide behind the shield for ever
    const n = Math.round(dmg * 0.3 * f.level.dmg * f.m.foe * f.d.hurt * f.m.soak * f.m.armor); p.hp = Math.max(1, p.hp - n); p.safe = 0.25; p.x = clampX(p.x - s * 40, 20); ev(f, 'blocked'); return false; }

  function bot(skill, seed) {
    const rnd = rng(seed ^ 0x77aa), k = { beginner: [0.25, 0.3, 0.85], casual: [0.45, 0.2, 0.62], good: [0.85, 0.12, 0.34] }[skill], seen = new Map(); let wait = 0, face = 1;
    return f => {
      const p = f.p, o = {}; wait -= DT; const list = f.foes.filter(e => e.state !== 'fly' && e.state !== 'under' && e.state !== 'shell' && (e.ai !== 'fixer' || f.bare) && e.y < 330 * p.size && (e.ai !== 'gold' || rnd() < 0.5)); let threat = null;
      for (const e of f.foes) if (e.state === 'wind' && e.ai !== 'mole' && e.ai !== 'medic' && Math.abs(e.x - p.x) < (e.d.elite ? 900 : 480)) { const key = e.id + ':' + Math.round((f.t - e.t) * 10); if (!seen.has(key)) seen.set(key, rnd() < k[0] ? 0.02 + rnd() * k[1] : -9); const at = seen.get(key); if (e.dur - e.t < at) threat = e; }
      for (const e of f.foes) if (e.ai === 'roller' && e.state === 'dash' && !e.struck && (p.x - e.x) * e.dir > 0 && Math.abs(p.x - e.x) < 230 && p.state !== 'dodge') { const key = 'r' + e.id + Math.round((f.t - e.t) * 10); if (!seen.has(key)) seen.set(key, rnd() < k[0] ? 1 : -9); if (seen.get(key) > 0) threat = e; }
      const dig = f.foes.find(e => e.ai === 'mole' && e.state === 'wind' && Math.abs(e.x - p.x) < 190); if (dig) { const key = 'm' + dig.id + Math.round((f.t - dig.t) * 10); if (!seen.has(key)) seen.set(key, rnd() < k[0] + 0.33 ? 1 : -9); if (seen.get(key) > 0 && dig.t > 0.3) { o[p.x >= dig.x ? (p.x > W - 300 ? 'left' : 'right') : (p.x < 300 ? 'right' : 'left')] = true; return o; } } // step off the mound
      if (p.state === 'block' && p.t < 0.3) { o.block = true; return o; }
      if (threat && p.state !== 'dodge') { const key = 'b' + threat.id + Math.round((f.t - threat.t) * 10); if (!seen.has(key)) seen.set(key, rnd()); if (threat.d.shot ? false : seen.get(key) < 0.4) { o.block = true; return o; } o.dodge = true; const away = threat.d.elite || threat.d.boom ? (threat.x > p.x ? 'left' : 'right') : (rnd() < 0.5 ? 'left' : 'right'); o[threat.d.elite ? (threat.x > p.x ? 'right' : 'left') : away] = true; return o; }
      if (!list.length) return o; const near = list.filter(e => Math.abs(e.x - p.x) < 300 * p.size * f.w.L.reach * f.w.wide), R = near.filter(e => e.x > p.x).length, L = near.length - R; const t = list.reduce((a, b) => Math.abs(a.x - p.x) < Math.abs(b.x - p.x) ? a : b);
      if (p.cans && p.hp < p.max * 0.45 && wait <= 0 && near.length < 3 && p.ramp <= 0) { o.heal = true; wait = 1.1; return o; }
      if (p.power >= P.power && list.length > 4 && !p.was.ranged) { o.ranged = true; return o; }
      if (wait <= 0) { if (near.length >= 3 || (p.link === 2 && near.length && skill !== 'beginner')) { o.heavy = true; wait = k[2] + 0.35; return o; } if (near.length) { o[R >= L ? 'right' : 'left'] = true; o.light = true; wait = k[2] * 0.55; return o; } }
      if (Math.abs(t.x - p.x) > 200 * p.size * f.w.L.reach * f.w.wide) o[t.x > p.x ? 'right' : 'left'] = true; return o;
    };
  }
  const M = { DT, W, P, KIND, FIX, STAGES, create, step, bot, stages: ['yard', 'night', 'forge', 'quarry', 'sky', 'throne'], wild: ['reef', 'clouds', 'soar', 'fixer'], skills: ['beginner', 'casual', 'good'] };
  root.VCore = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
