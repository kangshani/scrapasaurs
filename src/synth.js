/* Every sound effect, built from scratch as raw samples: no audio files.
   Three ingredients make a robot dinosaur: an animal voice (growls and
   screeches), a machine voice (metal, motors, steam) and weight (thumps). */
(function (root) {
  const D = root.SSData || require('./data.js');
  const SR = 32000, TAU = Math.PI * 2;
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
  const curve = (pts, u) => { if (typeof pts === 'number') return pts; const n = (pts.length - 1) * Math.min(0.99999, Math.max(0, u)), i = Math.floor(n); return pts[i] + (pts[i + 1] - pts[i]) * (n - i); };
  const make = (d, fn) => { const b = new Float32Array(Math.ceil(d * SR)); for (let i = 0; i < b.length; i++) b[i] = fn(i / SR, i / b.length); return b; };
  const clamp = v => Math.max(-1, Math.min(1, v));

  /* A filter whose pitch can move while it runs. */
  function filt() {
    let a = 0, b = 0;
    return (x, f, q) => { const g = Math.tan(Math.PI * Math.min(0.45, f / SR)), k = 1 / q, h = 1 / (1 + g * (g + k)), v3 = x - b, v1 = h * (a + g * v3), v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; return { lp: v2, bp: v1 * k, hp: x - k * v1 - v2 }; };
  }
  /* attack, then decay; sustain keeps it up until the last part */
  const env = (t, d, at, shape) => Math.min(1, t / (at || 0.005)) * Math.pow(Math.max(0, 1 - t / d), shape || 1.5);
  const hold = (t, d, at, rel) => Math.min(1, t / (at || 0.02)) * Math.min(1, Math.max(0, d - t) / (rel || 0.08));

  /* ---- animal: a throat with a mouth that opens and closes ----
     f pitch, open mouth size (0-1), rough gravel, robot ring sound, breath air, size of the animal */
  function voice(o) {
    const d = o.d, f1 = filt(), f2 = filt(), f3 = filt(); let ph = 0, ph2 = 0, wob = 0, held = 0, n = 0;
    return make(d, (t, u) => {
      const f = curve(o.f, u) * (1 + (o.vib || 0) * Math.sin(TAU * (o.vibHz || 7) * t)), op = curve(o.open === undefined ? [0.2, 1, 0.3] : o.open, u), z = o.size || 1;
      wob += (rnd() - wob) * 0.02; ph += f * (1 + wob * (o.rough || 0.3) * 0.5) / SR; ph2 += f * 0.503 / SR;
      const saw = (ph % 1) * 2 - 1, sub = (ph2 % 1) < 0.5 ? 0.8 : -0.8, src = saw * 0.7 + sub * 0.5 + rnd() * (o.breath || 0.15);
      const grav = 1 - (o.rough || 0.3) * (0.5 + 0.5 * Math.sin(TAU * (o.gravel || 31) * t + wob * 6));
      let x = f1(src, (260 + 620 * op) / z, 4).bp * 1.1 + f2(src, (850 + 1050 * op) / z, 5).bp * 0.9 + f3(src, (2300 + 700 * op) / z, 6).bp * 0.6 + src * 0.08;
      x *= grav; const r = o.robot === undefined ? 0.45 : o.robot; x = x * (1 - r) + x * r * 1.8 * Math.sin(TAU * (o.ring || 68) * t);
      if (o.crush && n++ % o.crush) x = held; else held = x; // stepped, like an old speaker
      return Math.tanh(x * (o.grit || 2.4)) * hold(t, d, o.at || 0.03, o.rel || 0.12);
    });
  }
  /* ---- machine ---- */
  const RATIO = [1, 1.47, 2.09, 2.56, 3.39, 4.08, 5.43];
  function clank(f, d, o) { // struck metal: f pitch, hard = brightness of the strike
    o = o || {}; const h = o.hard === undefined ? 0.6 : o.hard, bend = o.bend || 0, ns = filt();
    return make(d, t => { let x = 0; for (let i = 0; i < 7; i++) x += Math.sin(TAU * f * RATIO[i] * t * (1 + bend * t)) * Math.exp(-t * (3 + i * 2.4) / d * 1.5) / (1 + i * 0.45); return Math.tanh((x * 0.6 + ns(rnd(), 3200, 0.8).bp * h * 2.2 * Math.exp(-t * 90)) * 1.4) * Math.min(1, t / 0.001); });
  }
  function motor(d, f, o) { // electric motor or servo
    o = o || {}; let p = 0; const fl = filt();
    return make(d, (t, u) => { const v = curve(f, u); p += v / SR; const x = (p % 1 < 0.5 ? 1 : -1) * 0.5 + Math.sin(TAU * p * 2.01) * 0.4 + Math.sin(TAU * p * 0.25) * (o.growl || 0.2); return Math.tanh(fl(x, Math.min(6000, v * (o.bright || 4)), 1.6).lp * 1.6) * hold(t, d, o.at || 0.02, o.rel || 0.05) * (o.chop ? 0.35 + 0.65 * (Math.sin(TAU * o.chop * t) > 0 ? 1 : 0) : 1); });
  }
  function air(d, f, o) { // steam, wind and whooshes
    o = o || {}; const fl = filt(); return make(d, (t, u) => Math.tanh(fl(rnd(), curve(f, u), o.q || 1.2).bp * (o.g || 3)) * (o.swell ? Math.pow(u, o.swell) * Math.min(1, (d - t) / 0.03) : env(t, d, o.at || 0.01, o.shape)));
  }
  function thump(f, d, o) { // weight: big feet and big hits
    o = o || {}; let p = 0; const fl = filt(); return make(d, (t, u) => { p += (f * 0.4 + f * 2.6 * Math.exp(-t * 26)) / SR; return Math.tanh((Math.sin(TAU * p) * 1.5 + fl(rnd(), curve(o.n || [900, 120], u), 0.8).lp * (o.dirt || 0.9)) * (o.drive || 1.8)) * env(t, d, 0.002, 1.6); });
  }
  function grind(d, f, o) { // a saw biting metal
    o = o || {}; const a = filt(), b = filt(); let p = 0; return make(d, (t, u) => { const v = curve(f, u); p += v / SR; const tooth = 1 - (p % 1), x = rnd() * tooth * 1.6 + (tooth - 0.5) * 0.7; return Math.tanh((a(x, 2600, 2.4).bp + b(x, 5200, 3).bp * 0.8 + x * 0.12) * 2.4) * hold(t, d, o.at || 0.03, o.rel || 0.08); });
  }
  function zap(d, f, o) { // simple electronic tone, for bleeps
    o = o || {}; let p = 0; return make(d, (t, u) => { p += curve(f, u) * (1 + (o.vib || 0) * Math.sin(TAU * (o.vibHz || 9) * t)) / SR; const s = Math.sin(TAU * p); return Math.tanh(s * (o.drive || 2)) * (o.flat ? hold(t, d, 0.01, 0.04) : env(t, d, 0.004, 1.3)); });
  }
  const bits = (n, each, gap, fn) => mix(...Array.from({ length: n }, (_, i) => [i * gap, each[i % each.length], fn(i)]));

  /* Layer sounds: [start time, volume, sound] */
  function mix(...a) { let n = 0; for (const [t, , b] of a) n = Math.max(n, Math.round(t * SR) + b.length); const out = new Float32Array(n); for (const [t, g, b] of a) { const o = Math.round(t * SR); for (let i = 0; i < b.length; i++) out[o + i] += b[i] * g; } return out; }
  /* Echo off the scrap heaps. */
  function yard(b, amt, long) { const L = long || 1, out = new Float32Array(b.length + Math.round(0.34 * L * SR)); out.set(b); for (const [d, g] of [[0.031, 0.5], [0.053, 0.42], [0.089, 0.34], [0.137, 0.25], [0.21, 0.16]]) { const o = Math.round(d * L * SR); let lp = 0; for (let i = 0; i < b.length; i++) { lp += (b[i] - lp) * 0.35; out[i + o] += lp * g * amt; } } return out; }

  /* Loudness of the loudest eighth of a second, counting only what a phone speaker can play. */
  function loud(b) { const c = Math.exp(-TAU * 200 / SR), w = Math.round(0.12 * SR); let x1 = 0, y = 0, s = 0, best = 0; const q = new Float32Array(w); for (let i = 0; i < b.length + w; i++) { const x = i < b.length ? b[i] : 0; y = c * (y + x - x1); x1 = x; const k = i % w; s += y * y - q[k]; q[k] = y * y; if (s > best) best = s; } return Math.sqrt(best / w); }
  function level(b, db) { let g = Math.pow(10, db / 20) / (loud(b) + 1e-6); for (let k = 0; k < 4; k++) { const o = b.map(v => Math.tanh(v * g)); const l = loud(o); if (Math.abs(20 * Math.log10(l) - db) < 0.4 || k === 3) { b = o; break; } g *= Math.pow(10, (db - 20 * Math.log10(l)) / 20); } return b; }

  /* ---- the voices of the cast ---- */
  const V = {
    rex:   o => voice(Object.assign({ size: 0.95, ring: 74, robot: 0.4, rough: 0.4 }, o)),            // brave roar
    spike: o => voice(Object.assign({ size: 1.15, ring: 47, robot: 0.35, rough: 0.6, gravel: 24, breath: 0.35 }, o)), // snorting bull
    grape: o => voice(Object.assign({ size: 0.62, ring: 131, robot: 0.5, rough: 0.25, gravel: 44, crush: 2 }, o)),    // screeching raptor
    boss:  o => voice(Object.assign({ size: 1.5, ring: 33, robot: 0.5, rough: 0.65, gravel: 17, grit: 3.2 }, o)),     // huge and hollow
  };
  const wind = (r, m, i) => { const s = D.RIVALS[r].moves.find(q => q.id === m).strikes[i || 0]; return s.wind + (s.air || 0); };
  const W = (r, m) => wind(r, m);

  /* name: [loudness in dB, recipe]. Bigger moments are louder. */
  const S = {
    /* ---- Rustjaw ---- */
    light1: [-17, () => mix([0, 0.7, V.rex({ d: 0.13, f: [190, 260], open: [0.9, 0.2] })], [0.03, 0.8, air(0.12, [900, 2600])], [0.09, 0.5, clank(900, 0.08)])],
    light2: [-17, () => mix([0, 0.7, V.rex({ d: 0.13, f: [230, 310], open: [0.9, 0.2] })], [0.02, 0.8, air(0.12, [2400, 1000])], [0.08, 0.5, clank(1150, 0.08)])],
    light3: [-15, () => mix([0, 1, V.rex({ d: 0.26, f: [170, 330, 220], open: [0.4, 1, 0.3] })], [0.08, 0.9, air(0.2, [600, 2800, 900])], [0.17, 0.6, clank(700, 0.14)])],
    heavyUp: [-13, () => mix([0, 1, V.rex({ d: 0.52, f: [80, 95, 190], open: [0.1, 0.3, 1], at: 0.1 })], [0, 0.55, motor(0.46, [120, 520])], [0.42, 1, air(0.26, [400, 2400, 500])])],
    rushUp: [-13, () => mix([0, 1, V.spike({ d: 0.5, f: [90, 150], open: [0.2, 0.9] })], [0, 0.5, motor(0.5, [90, 380])], [0.4, 1, bits(4, [1], 0.075, () => thump(90, 0.12))])],
    dodge: [-17, () => mix([0, 1, air(0.34, [500, 2200, 500], { shape: 1 })], [0, 0.6, motor(0.32, [900, 380, 700], { chop: 34 })], [0.3, 0.5, clank(420, 0.1)])],
    dodged: [-11.5, () => yard(mix([0, 1, air(0.55, [3400, 500, 1500], { g: 4, shape: 1 })], [0, 0.7, zap(0.6, [300, 90, 70], { drive: 1.5 })], [0.04, 0.6, clank(1760, 0.6, { hard: 0.1 })], [0.13, 0.6, clank(2349, 0.7, { hard: 0.1 })]), 0.7, 1.4)],
    drink: [-16, () => mix([0, 1, bits(4, [1, 0.8], 0.19, i => mix([0, 1, zap(0.13, [230 + i * 40, 420 + i * 60], { drive: 1.2 })], [0, 0.3, air(0.1, [900, 400])]))], [0.05, 0.25, motor(0.7, [160, 260])])],
    heal: [-14, () => yard(mix([0, 0.8, clank(523, 0.5, { hard: 0.1 })], [0.08, 0.8, clank(659, 0.5, { hard: 0.1 })], [0.16, 1, clank(784, 0.6, { hard: 0.1 })], [0.1, 0.5, V.rex({ d: 0.35, f: [180, 260, 300], open: [0.2, 0.7, 0.4] })]), 0.5)],
    shoot: [-12, () => mix([0, 1, V.rex({ d: 0.36, f: [260, 150], open: [1, 0.7] })], [0, 1, air(0.45, [500, 2100, 700], { g: 4 })], [0, 0.8, thump(110, 0.2)])],
    burn: [-11, () => yard(mix([0, 1, thump(95, 0.35, { n: [2600, 200], dirt: 1.6 })], [0, 0.9, air(0.4, [1800, 300], { g: 4 })]), 0.4)],
    finisherUp: [-11, () => mix([0, 1, V.rex({ d: 0.95, f: [90, 140, 420], open: [0.2, 0.8, 1], vib: 0.04 })], [0, 0.7, motor(0.95, [100, 260, 1200])], [0.2, 0.7, air(0.8, [300, 3400], { swell: 2 })])],
    payback: [-14, () => mix([0, 1, zap(0.1, [440, 880])], [0.07, 1, clank(1320, 0.3)])],

    /* ---- his attacks landing: five clear steps up ---- */
    hit1: [-15, () => mix([0, 1, clank(640, 0.12, { hard: 1 })], [0, 0.8, thump(170, 0.09)])],
    hit2: [-11.5, () => yard(mix([0, 1, clank(410, 0.4, { hard: 1.8 })], [0, 1.3, thump(105, 0.3, { drive: 3 })], [0.02, 0.8, grind(0.2, [130, 45])], [0.05, 0.8, V.rex({ d: 0.34, f: [240, 150, 110], open: [0.1, 1, 0.3] })], [0.06, 0.5, clank(930, 0.3)]), 0.4)], // Light, Light, Light: chomp
    hit3: [-10, () => yard(mix([0, 1, clank(205, 0.6, { hard: 1.4 })], [0, 1.4, thump(82, 0.4, { drive: 3 })], [0.01, 0.8, grind(0.3, [70, 26])], [0.05, 0.6, clank(530, 0.4)]), 0.5)],
    smash: [-8.4, () => yard(mix([0, 1.6, thump(66, 0.7, { drive: 4, n: [2600, 100], dirt: 1.6 })], [0, 1, clank(156, 0.9, { hard: 2 })], [0.03, 0.8, grind(0.4, [60, 20])], [0.12, 0.6, bits(6, [1, 0.7], 0.07, i => clank(420 + (i * 271) % 700, 0.18))]), 0.7, 1.2)], // Light, Light, Heavy
    hit4: [-6.6, () => yard(mix([0, 1.6, thump(58, 1, { drive: 4, n: [3000, 90], dirt: 1.8 })], [0, 1, clank(131, 1.3, { hard: 2 })], [0.02, 1, grind(0.55, [80, 18])], [0.1, 0.7, bits(9, [1, 0.6, 0.8], 0.085, i => clank(500 + (i * 317) % 900, 0.25))]), 0.8, 1.6)],
    knocked: [-11, () => mix([0, 1, clank(880, 0.4, { hard: 1.2 })], [0, 0.8, clank(1320, 0.3)], [0.02, 0.8, air(0.3, [2600, 700])])],
    /* the rivals cry out at big hits */
    ow_spike: [-13, () => V.spike({ d: 0.42, f: [240, 130, 95], open: [1, 0.6, 0.1] })],
    ow_grape: [-13, () => V.grape({ d: 0.4, f: [620, 820, 380], open: [1, 0.9, 0.2] })],
    ow_boss: [-12, () => V.boss({ d: 0.75, f: [120, 84, 52], open: [1, 0.7, 0.1] })],

    /* ---- Rustjaw being hit: three steps ---- */
    hurt1: [-14, () => mix([0, 1, clank(480, 0.12)], [0, 1, V.rex({ d: 0.2, f: [330, 230], open: [0.9, 0.3] })])],
    hurt2: [-11, () => mix([0, 1, clank(300, 0.25, { hard: 1 })], [0, 1, thump(100, 0.2)], [0.03, 1.1, V.rex({ d: 0.36, f: [360, 260, 170], open: [1, 0.7, 0.2] })])],
    hurt3: [-8.5, () => yard(mix([0, 1.2, thump(66, 0.45, { drive: 3 })], [0, 1, clank(180, 0.5, { hard: 1.5 })], [0.04, 1.2, V.rex({ d: 0.62, f: [430, 300, 110], open: [1, 0.9, 0.1], rough: 0.7 })], [0.2, 0.5, bits(4, [1, 0.6], 0.1, i => clank(700 + i * 210, 0.16))]), 0.5)],
    blocked: [-13, () => mix([0, 1, clank(360, 0.3, { hard: 1.1 })], [0, 0.6, thump(140, 0.12)])],
    perfect: [-9, () => yard(mix([0, 1, clank(1046, 0.9, { hard: 1.4 })], [0, 0.7, clank(1568, 0.8, { hard: 0.2 })], [0, 0.7, thump(150, 0.12)]), 0.9, 1.5)],
    guardBreak: [-9.5, () => mix([0, 1, clank(240, 0.35, { hard: 1.6 })], [0.05, 1, bits(6, [1, 0.7], 0.06, i => clank(900 - i * 110, 0.18))], [0.08, 0.8, motor(0.6, [700, 60], { chop: 18 })])],

    /* ---- stuns: four different kinds of dazed ---- */
    stun1: [-15, () => bits(5, [1, 0.8], 0.11, i => zap(0.1, i % 2 ? [900, 1200] : [1300, 950], { vib: 0.05 }))],                                     // dizzy bleeps
    stun2: [-11, () => mix([0, 1, motor(0.9, [900, 420, 60], { chop: 13 })], [0, 0.9, air(0.7, [3000, 500])], [0.7, 0.8, clank(210, 0.3)])],          // power cut
    stun3: [-7.5, () => yard(mix([0, 1.5, thump(54, 0.8, { drive: 3.5, dirt: 1.6 })], [0, 1, clank(155, 0.9, { hard: 2 })], [0.12, 0.9, bits(8, [1, 0.6, 0.8], 0.1, i => thump(150 + (i * 53) % 90, 0.14, { n: [700, 200] }))]), 0.6)], // into the tyre wall
    wobble: [-10, () => mix([0, 1, zap(1.7, [820, 500, 760, 440, 620, 330], { vib: 0.12, vibHz: 6, flat: 1, drive: 3 })], [0, 0.7, motor(1.7, [300, 90, 200, 60], { chop: 7 })], [0.1, 0.7, bits(6, [1, 0.6], 0.26, i => clank(620 + (i * 270) % 500, 0.16))])], // bar full: wobbly alarm
    landed: [-10, () => mix([0, 1.3, thump(70, 0.4, { drive: 2.6 })], [0.02, 0.9, clank(230, 0.4)], [0.16, 0.7, thump(95, 0.2)], [0.18, 0.5, clank(340, 0.2)])],
    dead_r: [-6.5, () => yard(mix([0, 1.7, thump(46, 1.4, { drive: 4.5, n: [4000, 70], dirt: 2 })], [0, 0.9, air(1.2, [3000, 150], { g: 5 })], [0.12, 1, bits(16, [1, 0.6, 0.8, 0.5], 0.11, i => clank(300 + (i * 389) % 1100, 0.3))], [0, 0.7, clank(98, 1.4, { hard: 2 })]), 0.8, 1.7)],
    dead_p: [-8, () => yard(mix([0, 1.4, thump(56, 1, { drive: 3.5, n: [3000, 90], dirt: 1.7 })], [0, 1, V.rex({ d: 1.1, f: [420, 260, 60], open: [1, 0.7, 0] })], [0.3, 0.8, bits(9, [1, 0.6], 0.12, i => clank(800 - i * 60, 0.24))]), 0.7, 1.5)],

    /* ---- what each rival sounds like ---- */
    cry_spike: [-9, () => yard(mix([0, 1, V.spike({ d: 1.15, f: [90, 210, 260, 120], open: [0.1, 1, 0.9, 0.2], vib: 0.03 })], [0.9, 0.7, air(0.35, [900, 300])]), 0.6, 1.4)],
    cry_grape: [-9, () => yard(V.grape({ d: 1.05, f: [380, 900, 760, 1050, 420], open: [0.3, 1, 0.5, 1, 0.2], vib: 0.05, vibHz: 13 }), 0.7, 1.4)],
    cry_boss: [-7.5, () => yard(mix([0, 1, V.boss({ d: 2.1, f: [46, 92, 118, 104, 50], open: [0.1, 0.8, 1, 0.8, 0.1], vib: 0.02 })], [0.15, 0.4, motor(1.6, [110, 220, 165], { bright: 5 })], [0, 0.7, thump(50, 0.6)]), 0.9, 2)],
    roar: [-6.5, () => yard(mix([0, 1.1, V.boss({ d: 1.9, f: [60, 150, 190, 170, 60], open: [0.3, 1, 1, 1, 0.2], rough: 0.9, vib: 0.04 })], [0, 0.7, air(1.8, [500, 3000, 900], { g: 4, shape: 0.6 })], [0.2, 0.5, zap(1.4, [440, 660, 440, 660, 440], { flat: 1, drive: 4 })]), 0.8, 1.8)],

    /* ---- Spike's moves: w_ = wind-up, s_ = strike ---- */
    w_jab: [-14, () => mix([0, 0.9, bits(3, [1], 0.17, i => thump(170, 0.09))], [0, 1, V.spike({ d: 0.3, f: [150, 200], open: [0.1, 0.4] })], [0.36, 0.7, motor(0.3, [300, 700])])],
    s_jab: [-13, () => mix([0, 1, V.spike({ d: 0.16, f: [260, 190], open: [1, 0.4] })], [0, 0.9, air(0.16, [1400, 3200])])],
    w_flip: [-14, () => mix([0, 1, grind(W('spike', 'flip'), [26, 34, 24, 38])], [0, 0.8, V.spike({ d: W('spike', 'flip'), f: [70, 84], open: [0.05, 0.2] })])],
    s_flip: [-12, () => mix([0, 1, V.spike({ d: 0.34, f: [110, 330], open: [0.2, 1] })], [0, 1, air(0.3, [500, 3000])], [0.05, 0.5, clank(330, 0.2)])],
    w_charge: [-12, () => mix([0, 1, bits(4, [0.7, 0.8, 0.95, 1.1], 0.24, () => mix([0, 1, grind(0.13, [40, 70])], [0.02, 0.8, thump(120, 0.1)]))], [0.12, 1, bits(2, [0.9, 1.1], 0.48, () => mix([0, 1, air(0.24, [1500, 500], { g: 4 })], [0, 0.8, V.spike({ d: 0.24, f: [120, 80], open: [0.6, 0.1] })]))])],
    s_charge: [-10, () => mix([0, 1, V.spike({ d: 1, f: [120, 190, 230], open: [0.5, 1, 1] })], [0, 1, bits(11, [1, 0.8], 0.09, () => thump(95, 0.1))], [0, 0.4, motor(1.05, [160, 420])])],
    w_toss: [-14, () => mix([0, 1, bits(3, [0.8, 0.9, 1], 0.25, i => zap(0.2, [260 + i * 60, 420 + i * 80, 300 + i * 60], { drive: 1.3 }))], [0.1, 0.5, motor(0.7, [200, 420])])],
    s_toss: [-12, () => mix([0, 1, zap(0.22, [220, 640], { drive: 1.6 })], [0, 1, air(0.35, [600, 2400, 800])], [0.02, 0.7, V.spike({ d: 0.2, f: [200, 260] })])],
    w_quake: [-13, () => mix([0, 1, V.spike({ d: 0.86, f: [170, 380, 300, 420], open: [0.4, 1, 0.7, 1], vib: 0.09, vibHz: 11 })], [0, 0.5, motor(0.8, [120, 300])])], // a whinny
    s_quake: [-8, () => yard(mix([0, 1.5, thump(50, 0.7, { drive: 3.5, dirt: 1.4 })], [0.09, 1, thump(62, 0.5)], [0, 0.5, clank(150, 0.4)]), 0.7)],
    w_steam: [-11, () => mix([0, 0.9, air(W('spike', 'steam'), [900, 4200], { swell: 1.2, q: 3 })], [0, 0.9, zap(W('spike', 'steam'), [500, 700, 1500], { flat: 1, vib: 0.02, drive: 1.4 })], [0, 0.7, bits(14, [0.4, 0.7], 0.145, i => clank(500 + i * 22, 0.07))])], // a kettle
    s_steam: [-7.5, () => yard(mix([0, 1.4, air(1, [4500, 500], { g: 6 })], [0, 1.3, thump(64, 0.6, { drive: 3 })], [0, 0.7, zap(0.5, [2100, 1500], { drive: 2 })]), 0.6)],

    /* ---- Grape Crusher ---- */
    w_double: [-15, () => mix([0, 1, V.grape({ d: 0.3, f: [420, 520], open: [0.2, 0.5] })], [0.33, 1, V.grape({ d: 0.28, f: [520, 640], open: [0.2, 0.5] })])],
    s_double: [-13, () => mix([0, 1, clank(1500, 0.07, { hard: 1.4 })], [0, 1, V.grape({ d: 0.15, f: [700, 480], open: [1, 0.1] })])],
    w_late: [-14, () => mix([0, 1, V.grape({ d: W('grape', 'late') + 0.35, f: [180, 260, 300, 310], open: [0.2, 0.9, 1, 1], rough: 0.8, gravel: 19 })])], // a long rattle
    s_late: [-10.5, () => mix([0, 1, V.grape({ d: 0.3, f: [900, 420], open: [1, 0.1] })], [0.03, 1, clank(640, 0.3, { hard: 1.6 })])],
    w_pounce: [-14, () => mix([0, 1, V.grape({ d: 0.6, f: [96, 120, 150], open: [0.1, 0.2, 0.5], rough: 1, gravel: 23, breath: 0.4 })], [0, 0.35, motor(0.6, [240, 200, 280, 220, 330], { chop: 17 })])], // a rolling purr
    leap: [-12, () => mix([0, 1, V.grape({ d: 0.5, f: [500, 1100, 900], open: [0.6, 1, 0.8] })], [0, 1, air(0.5, [500, 2600, 900])])],
    s_pounce: [-9.5, () => mix([0, 1.3, thump(74, 0.4, { drive: 3 })], [0, 0.9, clank(290, 0.35, { hard: 1.2 })], [0.03, 0.7, V.grape({ d: 0.25, f: [700, 400] })])],
    w_flurry: [-13, () => grind(W('grape', 'flurry'), [60, 180, 300])],
    s_flurry: [-12, () => mix([0, 1, grind(0.16, [320, 240])], [0, 0.8, air(0.15, [2600, 1200])], [0.02, 0.6, clank(1050, 0.12)])],
    w_saw: [-14, () => mix([0, 1, motor(W('grape', 'saw'), [200, 900, 1500], { bright: 6 })], [0.1, 0.8, V.grape({ d: 0.45, f: [300, 460], open: [0.2, 0.6] })])],
    s_saw: [-11.5, () => mix([0, 1, motor(0.8, [620, 560, 600], { chop: 15, bright: 7 })], [0, 0.7, grind(0.75, [120, 90])], [0, 0.6, V.grape({ d: 0.2, f: [760, 560] })])], // a spinning blade rolling past
    w_sharpen: [-11.5, () => mix([0, 1, bits(4, [0.7, 0.85, 1, 1.15], 0.46, i => grind(0.4, [150 + i * 45, 260 + i * 60, 180 + i * 50]))], [0, 0.7, motor(W('grape', 'sharpen'), [150, 400, 1300])])],
    s_sharpen: [-8.5, () => mix([0, 1, grind(0.6, [420, 300])], [0, 1.1, V.grape({ d: 0.6, f: [700, 1200, 800], open: [1, 1, 0.5] })], [0, 0.8, air(0.55, [900, 3600])])],

    /* ---- Cranosaurus Rex ---- */
    w_slam: [-11, () => mix([0, 1, V.boss({ d: 1, f: [58, 70, 110], open: [0.1, 0.4, 1] })], [0, 0.8, motor(1, [90, 260], { chop: 21, bright: 5 })])], // crane winch
    s_slam: [-7, () => yard(mix([0, 1.6, thump(44, 1, { drive: 4, dirt: 1.6 })], [0, 1, clank(110, 1, { hard: 2 })], [0.1, 0.6, bits(5, [1, 0.6], 0.09, i => thump(140, 0.12))]), 0.8, 1.5)],
    w_bite: [-13, () => mix([0, 1, V.boss({ d: 0.84, f: [74, 66], open: [0.6, 0.9], breath: 0.9, robot: 0.2 })], [0, 0.6, air(0.8, [2200, 3000], { shape: 0.5, q: 2 })])], // a hiss
    s_bite: [-10, () => mix([0, 1, V.boss({ d: 0.36, f: [150, 90], open: [1, 0.1] })], [0.06, 1.1, clank(270, 0.4, { hard: 1.8 })], [0, 0.6, air(0.25, [500, 2000])])],
    w_snap: [-14, () => V.boss({ d: 0.8, f: [96, 80, 104, 84], open: [0.5, 0.1, 0.6, 0.1] })],
    s_snap: [-10.5, () => mix([0, 1, V.boss({ d: 0.28, f: [190, 120], open: [1, 0.1] })], [0.04, 1.1, clank(390, 0.3, { hard: 1.8 })])],
    w_stomp: [-11.5, () => mix([0, 1, V.boss({ d: 0.85, f: [130, 260, 210, 300], open: [0.4, 1, 0.7, 1], vib: 0.1, vibHz: 9, robot: 0.25 })], [0.2, 0.7, bits(4, [1, 0.7], 0.15, i => clank(170 + i * 24, 0.12))])],
    s_stomp: [-7, () => yard(mix([0, 1.6, thump(60, 0.3, { drive: 4 })], [0.24, 1.7, thump(48, 0.6, { drive: 4 })], [0.3, 0.8, bits(9, [1, 0.5, 0.7], 0.07, i => clank(260 + (i * 173) % 420, 0.12))]), 0.7, 1.2)], // left foot, right foot, then rattling scrap
    w_tail: [-13, () => bits(7, [0.6, 0.8, 1], 0.095, i => clank(300 + (i % 2) * 130, 0.13, { hard: 1 }))], // a rattlesnake of bolts
    s_tail: [-10, () => mix([0, 1.2, air(0.36, [300, 3200, 600], { g: 5 })], [0.12, 0.9, clank(460, 0.25, { hard: 1.4 })], [0, 0.6, V.boss({ d: 0.25, f: [130, 100] })])],
    w_fire: [-11, () => mix([0, 1, air(W('boss', 'fire'), [400, 700, 1900], { swell: 1, g: 4 })], [0, 0.8, V.boss({ d: W('boss', 'fire'), f: [44, 52, 84], open: [0.2, 0.4, 0.8] })], [0.1, 0.6, bits(9, [0.6, 1], 0.11, i => clank(1700, 0.03, { hard: 2 }))])],
    s_fire: [-8, () => mix([0, 1.3, air(1.05, [900, 1500, 700, 1300], { g: 6, shape: 0.35, q: 0.8 })], [0, 1, V.boss({ d: 1.05, f: [90, 110, 80], open: [1, 1, 0.8], breath: 0.8 })])],
    w_drop: [-10.5, () => yard(mix([0, 1, V.boss({ d: 1, f: [120, 230, 250, 150], open: [0.3, 1, 1, 0.4], vib: 0.05, vibHz: 6, robot: 0.3 })], [0.1, 0.5, bits(3, [1], 0.28, () => thump(110, 0.12))]), 0.6, 1.5)], // a howl
    w_drop2: [-13, () => zap(0.7, [1500, 380], { flat: 1, drive: 1.3 })], // whistling down
    s_drop: [-8.5, () => mix([0, 1.2, thump(78, 0.4, { drive: 3 })], [0, 1, bits(6, [1, 0.7], 0.045, i => clank(330 + (i * 211) % 500, 0.2, { hard: 1.2 }))])],
    w_boiler: [-10, () => mix([0, 1, bits(16, [0.5, 0.8], 0.15, i => thump(70 + i * 3, 0.13, { n: [500, 200] }))], [0, 0.9, motor(W('boss', 'boiler'), [60, 120, 420], { bright: 6 })], [0, 0.8, air(W('boss', 'boiler'), [500, 3000], { swell: 1.6, q: 2 })], [1.2, 0.6, zap(1.15, [600, 900, 600, 900, 600, 900], { flat: 1, drive: 4 })])], // alarm
    s_boiler: [-6.5, () => yard(mix([0, 1.7, thump(40, 1.3, { drive: 4.5, n: [3500, 80], dirt: 1.9 })], [0, 1.2, air(1.1, [3600, 250], { g: 6 })], [0, 0.6, V.boss({ d: 0.8, f: [160, 60], open: [1, 0.3] })]), 0.8, 1.7)],

    /* ---- small things ---- */
    cueY: [-21, () => zap(0.14, [520, 780], { drive: 1.2 })], cueR: [-18, () => mix([0, 1, zap(0.09, [330, 310], { drive: 5 })], [0.13, 1, zap(0.12, [330, 300], { drive: 5 })])], cueG: [-18, () => bits(4, [0.6, 0.8, 1, 1.2], 0.07, i => zap(0.07, [500 + i * 170, 560 + i * 170], { drive: 2 }))],
    glint: [-17, () => clank(2350, 0.2, { hard: 0.4 })], snap: [-11, () => mix([0, 1, clank(1250, 0.09, { hard: 2 })], [0, 0.8, thump(210, 0.06)])],
    step: [-24, () => mix([0, 1, thump(130, 0.09)], [0.02, 0.4, clank(520, 0.06)])], stepS: [-24, () => mix([0, 1, thump(105, 0.1)], [0.02, 0.3, clank(380, 0.06)])], stepB: [-15, () => yard(mix([0, 1, thump(52, 0.3, { drive: 2.6 })], [0.04, 0.4, clank(190, 0.16)]), 0.4)],
    click: [-18, () => mix([0, 1, clank(980, 0.06)], [0.03, 0.5, clank(1400, 0.05)])], prize: [-12, () => yard(mix([0, 1, clank(784, 0.5, { hard: 0.3 })], [0.1, 1, clank(988, 0.5, { hard: 0.3 })], [0.2, 1, clank(1175, 0.8, { hard: 0.3 })]), 0.5)],
  };

  const T = { SR, S, voice, clank, motor, air, thump, grind, zap, mix, bits, yard, loud, level, make, filt, env, hold, V, rnd,
    build(name) { seed = 7 + name.length * 131 + name.charCodeAt(name.length - 1); const [db, fn] = S[name]; return level(fn(), db); } };
  root.SSSynth = T;
  if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
