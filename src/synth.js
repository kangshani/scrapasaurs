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
  // The second three. Tri-Rex speaks with three throats at once.
  V.bill = o => voice(Object.assign({ size: 1.3, ring: 58, robot: 0.6, rough: 0.7, gravel: 13, breath: 0.25, grit: 2 }, o));
  V.jet = o => voice(Object.assign({ size: 0.5, ring: 190, robot: 0.35, rough: 0.15, gravel: 60, crush: 3, breath: 0.3 }, o));
  V.tri = o => { const p = (k, z, w) => V.boss(Object.assign({}, o, { f: [].concat(o.f).map(v => v * k), size: z, ring: 33 * w })); return mix([0, 0.8, p(1, 1.4, 1)], [0.045, 0.6, p(1.52, 1.05, 1.7)], [0.09, 0.5, p(2.1, 0.8, 2.6)]); };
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
    /* the Workshop's weapons */
    wClaw: [-15, () => mix([0, 1, air(0.1, [2600, 6200], { g: 4 })], [0.03, 0.7, clank(1900, 0.09, { hard: 1.2 })], [0.045, 0.5, clank(2350, 0.08, { hard: 1 })])],
    wClawBig: [-13, () => mix([0, 0.7, V.rex({ d: 0.3, f: [200, 340], open: [0.4, 1] })], [0.16, 1, bits(4, [1, 0.9], 0.085, i => mix([0, 1, air(0.09, [2400, 6400], { g: 4 })], [0.02, 0.6, clank(1700 + i * 260, 0.08, { hard: 1.2 })]))])],
    wHammer: [-12, () => mix([0, 0.7, V.rex({ d: 0.22, f: [90, 150], open: [0.3, 0.9] })], [0.06, 1.2, air(0.22, [260, 1300, 300], { g: 5 })])],
    wBonk: [-9.5, () => yard(mix([0, 1.6, thump(60, 0.5, { drive: 4, dirt: 1.4 })], [0, 1, clank(170, 0.6, { hard: 1.8 })], [0.06, 0.5, bits(4, [1, 0.6], 0.06, i => clank(380 + i * 120, 0.14))]), 0.5)],
    wDrill: [-13, () => mix([0, 1, motor(0.24, [260, 760, 520], { chop: 40, bright: 6 })], [0.04, 0.7, grind(0.16, [260, 420])])],
    wDrillBig: [-11.5, () => mix([0, 1, motor(0.62, [140, 420, 980, 760], { chop: 46, bright: 7 })], [0.3, 0.9, grind(0.3, [320, 520, 260])], [0.28, 0.8, air(0.3, [600, 3000, 900], { g: 4 })])],
    wChain: [-13, () => mix([0, 1, bits(6, [0.5, 0.7, 1], 0.03, i => clank(900 + (i * 317) % 700, 0.07, { hard: 1 }))], [0.06, 1, air(0.2, [500, 2600, 700], { g: 5 })])],
    wChainBig: [-12, () => mix([0, 1, bits(16, [0.5, 0.8, 1], 0.045, i => clank(820 + (i * 317) % 800, 0.07, { hard: 1 }))], [0.15, 1, air(0.24, [400, 2200, 500], { g: 5 })], [0.36, 1, air(0.24, [500, 2600, 600], { g: 5 })], [0.55, 1, air(0.24, [600, 3000, 700], { g: 5 })])],
    wTachi: [-14, () => mix([0, 1, air(0.13, [3200, 7200, 2600], { g: 4 })], [0.02, 0.45, clank(2600, 0.16, { hard: 0.6 })])],
    wTachiBig: [-13, () => mix([0, 0.5, clank(1500, 0.12, { hard: 0.8 })], [0.16, 1.1, air(0.24, [1400, 6800, 2000], { g: 5 })], [0.24, 0.5, clank(2900, 0.3, { hard: 0.5 })])],
    wDraw: [-11.5, () => yard(mix([0, 1, clank(3100, 0.6, { hard: 0.5, bend: 0.12 })], [0, 1.1, air(0.12, [2400, 7600], { g: 5 })], [0.03, 0.5, clank(4150, 0.45, { hard: 0.3 })]), 0.4)], // the sword leaves its sheath
    wGreat: [-11.5, () => mix([0, 0.7, V.rex({ d: 0.26, f: [80, 140], open: [0.3, 0.9] })], [0.05, 1.3, air(0.3, [180, 1000, 240], { g: 6 })], [0.1, 0.4, clank(520, 0.3, { hard: 0.4 })])],
    wGreatBig: [-10.5, () => mix([0, 0.9, V.rex({ d: 0.42, f: [80, 170], open: [0.2, 1] })], [0.12, 1.4, air(0.42, [140, 1300, 200], { g: 6 })], [0.2, 0.5, clank(430, 0.4, { hard: 0.4 })])],
    wStorm: [-12.5, () => mix([0, 1, air(0.15, [2600, 6400, 2200], { g: 4 })], [0.02, 0.8, zap(0.2, [2600, 900], { drive: 5, vib: 0.3, vibHz: 50 })])],
    wStormBig: [-9.5, () => mix([0, 0.9, zap(0.32, [300, 2400], { drive: 5, vib: 0.3, vibHz: 44 })], [0.3, 1.4, air(0.3, [5200, 1500], { g: 7, q: 0.6 })], [0.3, 1.3, thump(58, 0.5, { drive: 4, n: [2600, 120], dirt: 1.8 })])],
    wTwin: [-13.5, () => mix([0, 1, air(0.1, [2000, 5200], { g: 4 })], [0.11, 1, air(0.1, [2400, 6000], { g: 4 })], [0.02, 0.4, clank(1800, 0.1, { hard: 0.8 })], [0.13, 0.4, clank(2100, 0.1, { hard: 0.8 })])],
    wTwinBig: [-12, () => mix([0, 1, bits(7, [0.6, 0.8, 1], 0.075, i => air(0.1, [1500 + i * 200, 4800 + i * 200], { g: 4 }))], [0, 0.6, motor(0.5, [120, 380, 520], { chop: 24, bright: 5 })])],
    crit: [-11, () => mix([0, 1.1, thump(110, 0.2, { drive: 3 })], [0, 0.9, clank(1250, 0.3, { hard: 1.2 })], [0.04, 0.6, clank(1900, 0.35, { hard: 0.6 })])],
    /* items: a crate that rattles, then a chord that climbs higher the rarer the item is */
    crate: [-13, () => mix([0, 1, thump(130, 0.14, { drive: 2 })], [0.02, 0.6, clank(310, 0.12, { hard: 1 })], [0.13, 0.9, thump(150, 0.12, { drive: 2 })], [0.15, 0.6, clank(360, 0.12, { hard: 1 })])],
    drop0: [-12, () => mix([0, 1, thump(90, 0.25, { drive: 2.5 })], [0.02, 0.8, clank(523, 0.35, { hard: 0.4 })])],
    drop1: [-11.5, () => mix([0, 1, thump(90, 0.25, { drive: 2.5 })], [0.02, 0.8, clank(523, 0.4, { hard: 0.3 })], [0.11, 0.9, clank(659, 0.5, { hard: 0.2 })])],
    drop2: [-11, () => yard(mix([0, 1, thump(84, 0.3, { drive: 3 })], [0.02, 0.8, clank(523, 0.5, { hard: 0.3 })], [0.1, 0.8, clank(659, 0.5, { hard: 0.2 })], [0.2, 1, clank(784, 0.7, { hard: 0.2 })]), 0.4)],
    drop3: [-10, () => yard(mix([0, 1.2, thump(74, 0.4, { drive: 3.4 })], [0, 0.6, air(0.5, [500, 5200], { g: 3, swell: 1.4 })], [0.05, 0.8, clank(523, 0.6, { hard: 0.3 })], [0.14, 0.8, clank(659, 0.6, { hard: 0.2 })], [0.23, 0.9, clank(784, 0.7, { hard: 0.2 })], [0.34, 1.1, clank(1047, 1, { hard: 0.2 })]), 0.6)],
    drop4: [-8.6, () => yard(mix([0, 1.5, thump(58, 0.7, { drive: 4 })], [0, 0.8, air(0.8, [300, 6400], { g: 3, swell: 1.2 })], [0.02, 0.9, V.rex({ d: 0.9, f: [130, 260, 300, 240], open: [0.2, 1, 1, 0.4] })], [0.1, 0.8, clank(523, 0.7, { hard: 0.2 })], [0.2, 0.8, clank(659, 0.7, { hard: 0.2 })], [0.3, 0.8, clank(784, 0.8, { hard: 0.2 })], [0.4, 1, clank(1047, 1, { hard: 0.2 })], [0.55, 1.1, clank(1319, 1.2, { hard: 0.15 })], [0.7, 1.1, clank(1568, 1.4, { hard: 0.15 })]), 0.8, 1.2)],
    wear: [-13, () => mix([0, 1, clank(420, 0.2, { hard: 1.2 })], [0.08, 0.8, grind(0.12, [380, 520])], [0.18, 1, clank(640, 0.25, { hard: 0.8 })])],
    scrapIt: [-12.5, () => mix([0, 1, grind(0.3, [140, 60])], [0, 0.8, clank(260, 0.3, { hard: 1.4 })], [0.12, 0.7, bits(5, [1, 0.6], 0.05, i => clank(700 + (i * 271) % 600, 0.1, { hard: 1 }))])],
    powerUp: [-12, () => mix([0, 0.9, motor(0.4, [160, 420, 900], { bright: 6 })], [0.3, 1, clank(784, 0.5, { hard: 0.3 })], [0.38, 1, clank(1047, 0.7, { hard: 0.2 })])],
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

    /* ---- the second three bosses ---- */
    cry_bill: [-9, () => yard(mix([0, 1, V.bill({ d: 1.2, f: [70, 120, 150, 90], open: [0.1, 0.8, 1, 0.2] })], [0.1, 0.7, bits(8, [0.6, 1], 0.11, i => clank(240 + i * 22, 0.16, { hard: 1.2 }))]), 0.6)], ow_bill: [-13, () => V.bill({ d: 0.45, f: [190, 110, 70], open: [1, 0.6, 0.1] })],
    cry_jet: [-9, () => yard(mix([0, 1, V.jet({ d: 1, f: [700, 1500, 1250, 1700, 600], open: [0.4, 1, 0.8, 1, 0.2], vib: 0.05 })], [0, 0.6, air(1.1, [500, 3600, 900], { g: 4, shape: 0.6 })]), 0.6)], ow_jet: [-13, () => V.jet({ d: 0.35, f: [1500, 900, 520], open: [1, 0.8, 0.2] })],
    cry_tri: [-7.5, () => yard(V.tri({ d: 2, f: [48, 96, 128, 110, 52], open: [0.1, 0.9, 1, 0.9, 0.1] }), 0.8, 1.2)], ow_tri: [-12, () => V.tri({ d: 0.6, f: [130, 90, 58], open: [1, 0.7, 0.1] })],
    w_club: [-13, () => mix([0, 1, bits(4, [0.7, 1], 0.17, i => clank(300 + i * 60, 0.12, { hard: 0.9 }))], [0.1, 0.8, V.bill({ d: 0.6, f: [80, 120], open: [0.2, 0.6] })])], s_club: [-10, () => mix([0, 1.2, air(0.3, [400, 2600, 500], { g: 5 })], [0.08, 1.2, thump(80, 0.35, { drive: 3 })], [0.08, 0.8, clank(260, 0.4, { hard: 1.6 })])],
    w_back: [-14, () => mix([0, 1, motor(0.45, [140, 420], { chop: 22 })], [0, 0.5, bits(5, [1], 0.08, i => clank(520 - i * 30, 0.07))])], s_back: [-10.5, () => mix([0, 1.2, air(0.26, [2600, 500], { g: 5 })], [0.06, 1.2, thump(110, 0.25, { drive: 3 })], [0.06, 0.9, clank(420, 0.35, { hard: 1.4 })])],
    w_ball: [-11.5, () => mix([0, 1, motor(1, [70, 110, 190], { chop: 9, bright: 5 })], [0, 0.6, bits(8, [0.7, 1], 0.12, i => clank(180 + i * 26, 0.13, { hard: 1 }))])], s_ball: [-7, () => yard(mix([0, 1.7, thump(46, 1, { drive: 4, dirt: 1.8 })], [0, 1, clank(132, 1.1, { hard: 2 })], [0.1, 0.6, bits(7, [1, 0.6], 0.06, i => clank(500 + (i * 191) % 500, 0.14))]), 0.7, 1.2)],
    w_roll: [-12.5, () => mix([0, 1, bits(5, [0.6, 0.8, 1], 0.19, i => grind(0.12, [60 + i * 16, 40]))], [0.2, 0.9, V.bill({ d: 0.8, f: [66, 150], open: [0.1, 0.8] })])], s_roll: [-10, () => mix([0, 1, bits(9, [1, 0.8], 0.095, i => thump(95 + (i % 2) * 24, 0.11, { drive: 2.4 }))], [0, 0.8, grind(0.85, [70, 100, 80])])],
    w_tuck: [-11.5, () => mix([0, 1, bits(12, [0.5, 0.8], 0.16, i => clank(150 + i * 14, 0.12, { hard: 0.6 }))], [0, 0.7, V.bill({ d: 1.9, f: [50, 60, 90, 130], open: [0.05, 0.1, 0.2, 0.4] })])], s_tuck: [-7.5, () => yard(mix([0, 1.5, thump(58, 0.8, { drive: 4 })], [0, 1.2, clank(196, 0.9, { hard: 2 })], [0, 0.9, V.bill({ d: 0.7, f: [90, 210, 160], open: [0.4, 1, 0.6] })]), 0.7)],
    w_peck: [-14, () => mix([0, 1, V.jet({ d: 0.18, f: [900, 1200], open: [0.3, 0.7] })], [0.22, 1, V.jet({ d: 0.18, f: [1000, 1400], open: [0.3, 0.9] })], [0.42, 0.7, clank(1900, 0.12)])], s_peck: [-11.5, () => mix([0, 1, clank(1250, 0.14, { hard: 1.8 })], [0, 0.9, V.jet({ d: 0.16, f: [1700, 900], open: [1, 0.2] })], [0, 0.8, thump(160, 0.1)])],
    w_wing: [-15, () => mix([0, 1, air(0.55, [300, 1100], { swell: 0.8, g: 4 })], [0.05, 0.6, motor(0.45, [260, 520], { bright: 3 })])], s_wing: [-11, () => mix([0, 1.3, air(0.24, [900, 3200, 400], { g: 6 })], [0.03, 0.9, clank(700, 0.2, { hard: 0.8 })], [0.02, 0.8, thump(120, 0.16)])],
    w_dive: [-11, () => mix([0, 1.2, air(0.5, [600, 4200], { g: 5 })], [0.25, 1, zap(0.95, [2100, 1500, 700], { flat: 1, drive: 1.3 })])], s_dive: [-7.5, () => yard(mix([0, 1.5, thump(62, 0.7, { drive: 4, n: [3200, 120], dirt: 1.6 })], [0, 1, V.jet({ d: 0.5, f: [1400, 800], open: [1, 0.4] })], [0, 0.7, clank(340, 0.5, { hard: 1.4 })]), 0.6)],
    w_darts: [-14, () => mix([0, 1, bits(6, [0.5, 0.7, 1], 0.12, i => clank(1500 + i * 130, 0.07, { hard: 0.7 }))], [0, 0.6, air(0.8, [1500, 3500], { swell: 1 })])], s_darts: [-13, () => mix([0, 1, zap(0.16, [2600, 1100])], [0, 1, air(0.2, [4200, 1200], { g: 5 })])],
    w_gale: [-12, () => mix([0, 1, bits(7, [0.4, 0.6, 0.8, 1], 0.14, i => air(0.13, [300 + i * 70, 900 + i * 160], { g: 5 }))], [0.3, 0.6, V.jet({ d: 0.6, f: [600, 1100], open: [0.2, 0.7] })])], s_gale: [-9.5, () => mix([0, 1.4, air(1, [700, 2100, 1300, 1900, 600], { g: 7, shape: 0.4 })], [0, 0.5, motor(0.9, [300, 700, 400], { chop: 24 })])],
    w_scream: [-12, () => mix([0, 1, air(1.8, [600, 1200, 3400], { swell: 1, g: 4 })], [0.1, 0.8, V.jet({ d: 1.7, f: [420, 600, 900, 1500], open: [0.1, 0.2, 0.4, 0.6], vib: 0.08, vibHz: 16 })])], s_scream: [-7.5, () => yard(mix([0, 1.2, V.jet({ d: 0.95, f: [1900, 2300, 1500], open: [1, 1, 0.8], vib: 0.07, vibHz: 22 })], [0, 1, clank(1320, 0.8, { hard: 1.6 })], [0, 0.8, thump(90, 0.5, { drive: 3 })]), 0.8)],
    w_biteA: [-13, () => V.boss({ d: 0.7, f: [92, 130, 118], open: [0.3, 0.8, 0.9], size: 1.4 })], s_biteA: [-10, () => mix([0, 1, V.boss({ d: 0.3, f: [170, 90], open: [1, 0.1] })], [0.04, 1.2, clank(250, 0.35, { hard: 1.7 })])],
    w_biteB: [-13, () => mix([0, 1, V.boss({ d: 0.3, f: [150, 200], open: [0.2, 0.7], size: 1 })], [0.34, 1, V.boss({ d: 0.34, f: [190, 240], open: [0.4, 1], size: 1 })])], s_biteB: [-10.5, () => mix([0, 1, V.boss({ d: 0.22, f: [280, 150], open: [1, 0.1], size: 1 })], [0.03, 1.1, clank(430, 0.28, { hard: 1.7 })])],
    w_biteC: [-12, () => mix([0, 1, V.boss({ d: 0.85, f: [240, 330, 300, 380], open: [0.4, 1, 0.6, 1], size: 0.8, vib: 0.08, vibHz: 12 })], [0, 0.6, grind(0.8, [30, 46])])], s_biteC: [-9, () => mix([0, 1, V.boss({ d: 0.4, f: [420, 210], open: [1, 0.2], size: 0.8 })], [0.04, 1.3, clank(190, 0.5, { hard: 2 })], [0.04, 0.8, thump(76, 0.3, { drive: 3 })])],
    w_breath: [-10.5, () => mix([0, 1, air(1.15, [300, 600, 2100], { swell: 1, g: 5 })], [0, 0.8, V.tri({ d: 1.1, f: [40, 52, 78], open: [0.1, 0.3, 0.7] })])], s_breath: [-7.5, () => mix([0, 1.4, air(1.05, [700, 1700, 800, 1500], { g: 7, shape: 0.35, q: 0.8 })], [0, 0.9, V.tri({ d: 1, f: [70, 90, 74], open: [0.8, 1, 0.8] })])],
    w_tread: [-12, () => mix([0, 1, motor(0.8, [60, 150], { chop: 7, bright: 5 })], [0.1, 0.8, V.tri({ d: 0.7, f: [70, 110], open: [0.3, 0.8] })])], s_tread: [-7, () => yard(mix([0, 1.8, thump(42, 0.9, { drive: 4.5, dirt: 1.5 })], [0.02, 0.8, clank(98, 0.9, { hard: 1.6 })]), 0.8, 1.2)],
    w_howl: [-10.5, () => mix([0, 1, V.boss({ d: 1.9, f: [90, 170, 180, 190], open: [0.2, 0.5, 0.6, 0.8] })], [0.4, 0.9, V.boss({ d: 1.5, f: [150, 260, 270], open: [0.2, 0.6, 0.8], size: 1 })], [0.8, 0.8, V.boss({ d: 1.1, f: [230, 380, 400], open: [0.2, 0.7, 0.9], size: 0.8 })])], s_howl: [-6.5, () => yard(mix([0, 1.3, V.tri({ d: 1.4, f: [90, 170, 150, 80], open: [0.8, 1, 1, 0.5] })], [0, 1.5, thump(44, 1, { drive: 4.5, dirt: 1.7 })]), 0.9, 1.4)],

    /* ---- water, wings and thunder ---- */
    splash: [-12, () => mix([0, 1.2, air(0.42, [3400, 900, 500], { g: 5, shape: 1.8, q: 0.7 })], [0, 0.7, thump(120, 0.14)], [0.1, 0.5, bits(6, [0.4, 0.7, 0.5], 0.045, i => zap(0.05, [500 + (i * 211) % 700, 900 + (i * 311) % 800], { drive: 1 }))])],
    wade: [-24, () => air(0.22, [1500, 600], { g: 4, shape: 1.6, q: 0.7 })],
    tideUp: [-12.5, () => mix([0, 1, air(1.1, [260, 500, 1500], { swell: 1, g: 6, q: 0.7 })], [0, 0.6, thump(50, 0.9, { n: [500, 200] })])],
    tide: [-7.5, () => yard(mix([0, 1.5, air(1, [2400, 1000, 500], { g: 7, shape: 0.8, q: 0.6 })], [0, 1.2, thump(52, 0.7, { drive: 3.4, n: [1800, 150], dirt: 1.8 })], [0.2, 0.5, air(0.7, [3600, 1600], { g: 4, shape: 1 })]), 0.5)],
    geyser: [-8, () => yard(mix([0, 1.4, air(0.9, [700, 2600, 1400], { g: 7, shape: 0.6, q: 0.7 })], [0, 1.3, thump(64, 0.5, { drive: 3.4 })]), 0.5)],
    bubbles: [-14, () => bits(9, [0.5, 0.9, 0.7], 0.09, i => zap(0.09, [260 + (i * 97) % 260, 620 + (i * 173) % 500], { drive: 1.1 }))],
    spit: [-13, () => mix([0, 1, zap(0.12, [260, 700], { drive: 1.4 })], [0.03, 1.1, air(0.26, [2600, 900], { g: 5, q: 0.8 })])],
    flap: [-17, () => mix([0, 1, air(0.2, [500, 1700, 400], { g: 5, q: 0.8 })], [0.02, 0.4, clank(420, 0.08, { hard: 0.4 })])],
    thunder: [-6.5, () => yard(mix([0, 1.4, air(0.3, [5200, 1800], { g: 7, q: 0.6 })], [0.02, 1.6, thump(44, 1.1, { drive: 4.5, n: [2600, 90], dirt: 2 })], [0.12, 0.7, bits(5, [1, 0.6, 0.8], 0.13, i => thump(58 + i * 6, 0.4, { drive: 3 }))]), 0.9, 1.4)],
    /* ---- the Thunder King ---- */
    buzz: [-13, () => mix([0, 1, zap(0.5, [900, 2600, 700], { drive: 6, vib: 0.3, vibHz: 46 })], [0, 0.7, bits(9, [1, 0.5, 0.8], 0.05, i => clank(1700 + (i * 311) % 1500, 0.04, { hard: 1.6 }))])],
    caught: [-6.5, () => yard(mix([0, 1.3, clank(1568, 1.1, { hard: 0.5 })], [0.06, 1, clank(2093, 1.1, { hard: 0.4 })], [0, 1.2, thump(60, 0.5, { drive: 3.6 })], [0.05, 0.7, zap(0.7, [500, 2800, 1400], { drive: 5, vib: 0.25, vibHz: 40 })]), 0.6)],
    bone: [-10, () => mix([0, 1.2, clank(820, 0.16, { hard: 0.3 })], [0.05, 0.8, clank(1230, 0.14, { hard: 0.3 })], [0, 0.9, thump(170, 0.09)])],
    rattle: [-10, () => bits(14, [1, 0.6, 0.8], 0.055, i => clank(620 + (i * 233) % 800, 0.12, { hard: 0.35 }))],
    cry_tking: [-6.5, () => yard(mix([0, 1.2, V.tri({ d: 1.9, f: [44, 84, 132, 104, 46], open: [0.1, 0.9, 1, 0.9, 0.1] })], [0.1, 1.2, thump(42, 1.4, { drive: 4.5, n: [2200, 90], dirt: 2 })], [0.2, 0.5, bits(12, [1, 0.6], 0.09, i => clank(700 + (i * 197) % 700, 0.1, { hard: 0.4 }))]), 0.9, 1.5)], ow_tking: [-10.5, () => mix([0, 1, V.tri({ d: 0.6, f: [150, 96, 54], open: [1, 0.7, 0.1] })], [0.03, 0.8, bits(6, [1, 0.6], 0.05, i => clank(700 + (i * 197) % 600, 0.1, { hard: 0.4 }))])],
    cry_nell: [-9, () => yard(V.boss({ d: 1.4, f: [150, 290, 240, 330, 170], open: [0.1, 0.8, 0.6, 1, 0.2], size: 1.05, robot: 0.35, rough: 0.2, vib: 0.05, vibHz: 6 }), 0.9, 1.4)], ow_nell: [-13, () => V.boss({ d: 0.4, f: [360, 220, 150], open: [1, 0.6, 0.1], size: 1 })],
    cry_fin: [-10, () => yard(bits(5, [0.6, 1, 0.8], 0.13, i => zap(0.17, [1300 + (i % 3) * 420, 2500, 1500], { vib: 0.04, vibHz: 30, drive: 1.8 })), 0.7)], ow_fin: [-14, () => zap(0.26, [2300, 900], { vib: 0.05, vibHz: 24, drive: 2 })],
    cry_maw: [-7.5, () => yard(mix([0, 1.1, V.boss({ d: 1.8, f: [56, 80, 120, 96, 48], open: [0.1, 0.7, 1, 0.8, 0.1] })], [0.1, 0.7, air(1.4, [400, 1400, 500], { g: 5, shape: 0.6 })]), 0.9, 1.6)], ow_maw: [-12, () => V.boss({ d: 0.6, f: [150, 96, 60], open: [1, 0.7, 0.1] })],
  };

  const T = { SR, S, voice, clank, motor, air, thump, grind, zap, mix, bits, yard, loud, level, make, filt, env, hold, V, rnd,
    build(name) { seed = 7 + name.length * 131 + name.charCodeAt(name.length - 1); const [db, fn] = S[name]; return level(fn(), db); } };
  root.SSSynth = T;
  if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
