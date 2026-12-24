/* The music, written as notes and played by scrap-metal instruments.
   One theme runs through everything. Each fight track has two layers: the
   beat, and a melody layer that comes in as the rival loses health.
   Notes: "D4:3" is D in octave 4 for three sixteenths; ".:2" is a rest. */
(function (root) {
  const T = root.SSSynth || require('./synth.js'), SR = T.SR, TAU = Math.PI * 2;
  const KEY = { C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, Ab: 8, A: 9, Bb: 10, B: 11 };
  const hz = n => { const m = n.match(/^([A-G][#b]?)(\d)$/); return 440 * Math.pow(2, (KEY[m[1]] - 9) / 12 + (+m[2] - 4)); };

  /* ---- the band ---- */
  const I = {
    kick:  () => T.thump(54, 0.26, { drive: 3, dirt: 0.6 }),
    stomp: () => T.yard(T.mix([0, 1, T.thump(46, 0.5, { drive: 3 })], [0, 0.4, T.clank(120, 0.3, { hard: 1 })]), 0.4),
    snare: () => T.mix([0, 0.7, T.clank(236, 0.15, { hard: 2 })], [0, 0.9, T.air(0.17, [2600, 1300])], [0, 0.6, T.thump(180, 0.08)]),
    hat:   () => T.air(0.05, [9000, 8000], { q: 1 }),
    steam: () => T.air(0.22, [6500, 5000], { q: 1, shape: 1 }),
    anvil: () => T.clank(622, 0.35, { hard: 1 }),
    tom:   f => T.thump(f || 110, 0.2, { drive: 2.2, dirt: 0.4 }),
    bass:  (f, d) => { const fl = T.filt(); let p = 0; return T.make(d + 0.03, t => { p += f / SR; const x = (p % 1) * 1.4 - 0.7 + ((p * 0.5) % 1 < 0.5 ? 0.35 : -0.35); return Math.tanh(fl(x, 220 + 1500 * Math.exp(-t * 11), 1.6).lp * 2.4) * T.hold(t, d + 0.03, 0.004, 0.04); }); },
    lead:  (f, d) => { const fl = T.filt(); let p = 0; return T.make(d + 0.05, t => { p += f * (1 + 0.007 * Math.sin(TAU * 5.6 * t) * Math.min(1, t * 5)) / SR; const x = (p % 1 < 0.28 ? 0.8 : -0.4) + ((p * 1.004) % 1 - 0.5) * 0.8; return Math.tanh(fl(x, 3000 + 2200 * Math.exp(-t * 9), 1.1).lp * (1 + 0.25 * Math.sin(TAU * 93 * t)) * 1.3) * T.hold(t, d + 0.05, 0.008, 0.06); }); },
    horn:  (f, d) => { const fl = T.filt(); let a = 0, b = 0, c = 0; return T.make(d + 0.08, t => { a += f / SR; b += f * 1.006 / SR; c += f * 0.5 / SR; const x = (a % 1) + (b % 1) + (c % 1) * 0.7 - 1.35; return Math.tanh(fl(x, 500 + 1900 * Math.min(1, t * 9) * Math.exp(-t * 0.9), 1.3).lp * 1.6) * T.hold(t, d + 0.08, 0.03, 0.09); }); },
    pluck: (f, d) => T.make(Math.max(0.22, d), t => (Math.sin(TAU * f * t + 2.4 * Math.exp(-t * 16) * Math.sin(TAU * f * 2.76 * t)) + 0.3 * Math.sin(TAU * f * 4.1 * t) * Math.exp(-t * 20)) * Math.exp(-t * 9) * Math.min(1, t / 0.002)),
    choir: (f, d) => T.voice({ d: d + 0.1, f, open: [0.3, 0.7, 0.4], size: 1.25, rough: 0.25, robot: 0.25, ring: f / 2, grit: 1.6, breath: 0.1, at: 0.06, rel: 0.12 }),
    stab:  (f, d) => { const fl = T.filt(); let a = 0, b = 0; return T.make(d + 0.03, t => { a += f / SR; b += f * 1.498 / SR; return Math.tanh(fl((a % 1) + (b % 1) - 1, 700 + 2400 * Math.exp(-t * 14), 1.5).lp * 2) * T.hold(t, d + 0.03, 0.004, 0.04); }); },
  };
  const VOL = { kick: 1, stomp: 1, snare: 0.62, hat: 0.2, steam: 0.22, anvil: 0.26, tom: 0.7, bass: 0.62, lead: 0.42, horn: 0.5, pluck: 0.5, choir: 0.5, stab: 0.3 };

  /* ---- the theme ---- */
  const THEME = ['D4:3 D4:1 F4:2 G4:2 A4:3 G4:1 F4:2 D4:2', 'C4:3 C4:1 D4:2 F4:2 D4:6 .:2', 'F4:3 F4:1 G4:2 A4:2 Bb4:3 A4:1 G4:2 F4:2', 'A4:4 E4:4 A4:2 G#4:2 A4:4',
    'D4:3 D4:1 F4:2 G4:2 A4:3 G4:1 F4:2 D4:2', 'C5:3 Bb4:1 A4:2 G4:2 A4:6 .:2', 'D5:4 C5:2 A4:2 G4:3 F4:1 G4:2 A4:2', 'D4:8 .:2 D4:2 F4:2 G4:2'];
  const ANSWER = ['Bb4:4 D5:4 F5:4 D5:4', 'C5:4 E5:4 G5:4 E5:4', 'F5:6 E5:2 D5:4 A4:4', 'D5:12 .:4', 'Bb4:2 A4:2 Bb4:2 D5:2 F5:4 D5:4', 'C5:2 Bb4:2 C5:2 E5:2 G5:4 E5:4', 'A4:4 C#5:4 E5:4 G5:4', 'A5:8 A4:2 A4:2 A4:2 A4:2'];
  const roots = 'D D Bb A D C G D Bb C D D Bb C A A'.split(' ');
  const rep = (a, n) => Array.from({ length: n }, (_, i) => a[i % a.length]);

  /* beat = always playing, heat = joins in later. Drums: one letter per sixteenth. */
  const TRACKS = {
    title: { bpm: 104, bars: 16, beat: {
      stomp: rep(['x.......x.......', 'x.......x.....x.'], 16), snare: rep(['....x.......x...', '....x.......x..x'], 16), hat: rep(['x.x.x.x.x.x.x.x.'], 16), anvil: rep(['..........x.....', '......x.......x.'], 16),
      bass: roots.map(r => `${r}2:3 ${r}2:1 .:2 ${r}2:2 ${r}2:3 ${r}2:1 ${r}3:2 ${r}2:2`), lead: [...THEME, ...ANSWER], choir: [...rep(['.:16'], 8), 'Bb3:16', 'C4:16', 'A3:16', 'D4:16', 'Bb3:16', 'C4:16', 'C#4:16', 'A3:16'],
      stab: rep(['.:16', '.:4 D4:2 .:10'], 16) } },
    // a gallop, like something heavy running at you
    spike: { bpm: 138, bars: 16, beat: {
      kick: rep(['x.....x.x.....x.', 'x.....x.x...x...'], 16), snare: rep(['....x.......x...', '....x.......x.xx'], 16), hat: rep(['x.xxx.xxx.xxx.xx'], 16),
      bass: roots.map(r => rep([`${r}2:2 ${r}2:1 ${r}2:1`], 4).join(' ')), stab: roots.map(r => `${r}3:2 .:4 ${r}3:2 .:6 ${r}3:2`) },
      heat: { lead: [...THEME, ...ANSWER], tom: rep(['..........x.x.xx', '................'], 16), anvil: rep(['x.......x.......'], 16), horn: [...rep(['.:16'], 8), 'Bb3:16', 'C4:16', 'D4:16', 'D4:16', 'Bb3:16', 'C4:16', 'C#4:16', 'A3:16'] } },
    // sly and bouncy, on its toes
    grape: { bpm: 122, bars: 16, swing: 0.16, beat: {
      kick: rep(['x.....x...x.....', 'x.....x...x..x..'], 16), snare: rep(['....x.......x...'], 16), hat: rep(['..x...x...x...x.', 'x.x.x.x.x.x.xxxx'], 16), steam: rep(['................', '..............x.'], 16),
      bass: 'G G Eb D G G C D Eb F G G Eb F D D'.split(' ').map(r => `${r}2:2 .:2 ${r}3:1 .:1 ${r}2:2 .:2 ${r}2:2 ${r}3:2 ${r}2:2`),
      pluck: [0, 1, 2, 3, 0, 1, 2, 3, 2, 4, 0, 1, 2, 4, 3, 3].map(i => ['G4:2 .:1 Bb4:1 .:2 D5:1 Db5:1 C5:2 .:1 Bb4:1 .:2 G4:2', '.:2 F4:1 F#4:1 G4:4 .:2 Bb4:2 G4:4', 'Eb4:2 .:1 G4:1 .:2 Bb4:1 A4:1 G4:2 .:1 Eb4:1 .:2 Eb4:2', 'D4:2 F#4:2 A4:2 C5:2 A4:4 .:4', 'F4:2 .:1 A4:1 .:2 C5:1 B4:1 Bb4:2 .:1 A4:1 .:2 F4:2'][i]) },
      heat: { lead: ['G4:3 G4:1 Bb4:2 C5:2 D5:3 C5:1 Bb4:2 G4:2', 'F4:3 F4:1 G4:2 Bb4:2 G4:6 .:2', 'Bb4:3 Bb4:1 C5:2 D5:2 Eb5:3 D5:1 C5:2 Bb4:2', 'D5:4 A4:4 D5:2 C#5:2 D5:4', 'G4:3 G4:1 Bb4:2 C5:2 D5:3 C5:1 Bb4:2 G4:2', 'F5:3 Eb5:1 D5:2 C5:2 D5:6 .:2', 'G5:4 F5:2 D5:2 C5:3 Bb4:1 C5:2 D5:2', 'F#5:8 .:4 D5:4', 'Eb5:4 G5:4 Bb5:4 G5:4', 'F5:4 A5:4 C5:4 A4:4', 'Bb4:6 A4:2 G4:4 D5:4', 'G5:12 .:4', 'Eb5:2 D5:2 Eb5:2 G5:2 Bb5:4 G5:4', 'F5:2 Eb5:2 F5:2 A5:2 C5:4 F5:4', 'D5:4 F#5:4 A5:4 C5:4', 'D5:8 D5:2 D5:2 D5:2 D5:2'],
        anvil: rep(['..x..x....x..x..'], 16), tom: rep(['................', '........x..x..x.'], 16) } },
    // heavy, with a growling choir and the theme at half speed
    boss: { bpm: 150, bars: 16, beat: {
      stomp: rep(['x.......x.x.....', 'x.......x.x...x.'], 16), snare: rep(['....x.......x...', '....x.......x.x.'], 16), hat: rep(['x.x.x.x.x.x.x.x.'], 16), tom: rep(['..x..x....x..x..', '..x..x..x.x.x.x.'], 16),
      bass: 'D D Eb D D D Eb C Bb Bb C C D D Eb A'.split(' ').map((r, i) => (i % 4 === 3 ? `${r}2:2 ${r}2:2 ${r}3:2 ${r}2:2 ${r}2:2 ${r}2:2 ${r}3:1 ${r}3:1 ${r}2:2` : `${r}2:2 ${r}2:1 ${r}2:1 ${r}2:2 Eb2:2 ${r}2:2 ${r}2:1 ${r}2:1 ${r}3:2 ${r}2:2`)),
      choir: ['D3:16', 'D3:16', 'Eb3:16', 'D3:16', 'F3:16', 'F3:16', 'Eb3:16', 'C3:16', 'Bb3:16', 'Bb3:16', 'C4:16', 'C4:16', 'D3:16', 'F3:16', 'Eb3:16', 'A3:16'] },
      heat: { horn: ['D4:6 D4:2 F4:4 G4:4', 'A4:6 G4:2 F4:4 D4:4', 'Eb4:6 Eb4:2 G4:4 Bb4:4', 'A4:12 .:4', 'D4:6 D4:2 F4:4 G4:4', 'A4:6 C5:2 D5:4 A4:4', 'Bb4:6 A4:2 G4:4 Eb4:4', 'Eb4:8 G4:8', 'F4:6 F4:2 Bb4:4 D5:4', 'F5:8 D5:8', 'Eb5:6 D5:2 C5:4 G4:4', 'Eb5:12 .:4', 'D5:4 A4:4 F4:4 A4:4', 'D5:4 F5:4 A5:8', 'G5:4 Eb5:4 Bb4:4 G4:4', 'A4:8 C#5:4 E5:4'],
        stab: [...rep(['D4:1 .:3 D4:1 .:3 D4:1 .:3 Eb4:1 .:3'], 15), 'E4:1 .:3 E4:1 .:3 E4:1 .:3 C#4:1 .:3'], anvil: rep(['x...x...x...x...'], 16) } },
  };
  /* Short tunes, played once. */
  const JINGLES = {
    win:  { bpm: 138, bars: 2, beat: { stomp: ['x.......x...x...', 'x...............'], snare: ['....x.......xxxx', 'x...............'], lead: ['D4:2 F4:2 G4:2 A4:2 D5:3 C5:1 D5:2 F5:2', 'F#5:12 .:4'], horn: ['D3:8 Bb3:4 C4:4', 'D4:14 .:2'], bass: ['D2:8 Bb2:4 C3:4', 'D2:12 .:4'] } },
    cup:  { bpm: 126, bars: 4, beat: { stomp: ['x...x...x...x...', 'x...x...x...x...', 'x...x...x.x.x.x.', 'x...............'], snare: ['....x.......x...', '....x.......x...', 'x.x.x.x.xxxxxxxx', 'x...............'], lead: ['D4:3 D4:1 F4:2 G4:2 A4:3 G4:1 A4:2 C5:2', 'Bb4:3 A4:1 Bb4:2 D5:2 C5:3 D5:1 E5:4', 'F5:4 E5:4 D5:4 E5:4', 'F#5:14 .:2'], horn: ['D4:8 F4:8', 'Bb3:8 C4:8', 'D4:8 A3:8', 'D4:14 .:2'], choir: ['.:16', '.:16', 'A3:16', 'D4:14 .:2'], bass: ['D2:8 F2:8', 'Bb2:8 C3:8', 'Bb2:8 A2:8', 'D2:14 .:2'] } },
    lose: { bpm: 96, bars: 2, beat: { stomp: ['x.......x.......', 'x...............'], horn: ['D4:4 C4:4 Bb3:4 A3:4', 'G#3:3 A3:1 D3:10 .:2'], choir: ['D3:16', 'D3:12 .:4'], bass: ['D2:8 Bb2:8', 'D2:12 .:4'] } },
  };

  /* Turn one layer into a list of notes. */
  function notes(tr, layer) {
    const st = 60 / tr.bpm / 4, out = [], at = n => (n + (n % 2 ? (tr.swing || 0) : 0)) * st;
    for (const inst in layer) layer[inst].forEach((bar, b) => {
      if (/^[x.]+$/.test(bar)) { for (let i = 0; i < 16; i++) if (bar[i] === 'x') out.push([at(b * 16 + i), inst, 0, 0, i % 4 ? 0.8 : 1]); return; }
      let p = 0; for (const w of bar.split(' ')) { const [n, l] = w.split(':'); if (n !== '.') out.push([at(b * 16 + p), inst, hz(n), +l * st * 0.92, 1]); p += +l; }
      if (p !== 16) throw new Error(`${inst} bar ${b + 1} has ${p} sixteenths`);
    });
    return out;
  }
  /* Render a layer a few notes at a time, so the game never stutters. Call step() until it returns the sound. */
  function painter(tr, layer, loop, db) {
    const len = Math.round(tr.bars * 4 * 60 / tr.bpm * SR), out = new Float32Array(len + (loop ? 0 : SR)), list = notes(tr, layer), kit = {}; let i = 0;
    return function step() {
      if (i < list.length) { const [t, inst, f, d, v] = list[i++], id = inst + f.toFixed(1) + '_' + d.toFixed(3), b = kit[id] || (kit[id] = I[inst](f, d)), o = Math.round(t * SR), g = v * VOL[inst]; for (let k = 0; k < b.length; k++) { let j = o + k; if (j >= out.length) { if (!loop) break; j -= out.length; } out[j] += b[k] * g; } return null; }
      return db === undefined ? out : T.level(out, db);
    };
  }
  const run = p => { let r; while (!(r = p())); return r; };
  const DB = -20; // background level; effects sit 5 to 13 dB above it
  /* A job is a sound's name, 'M:<track>' or 'J:<short tune>'. */
  const layers = n => { const id = n.slice(2), tr = n[0] === 'M' ? TRACKS[id] : JINGLES[id], loop = n[0] === 'M'; return [painter(tr, tr.beat, loop, loop ? DB : -11), ...(tr.heat ? [painter(tr, tr.heat, loop, DB - 1)] : [])]; };
  const build = n => n[1] === ':' ? layers(n).map(run) : [T.build(n)];
  const M = { TRACKS, JINGLES, painter, layers, build, notes, run, DB };
  root.SSMusic = M;
  if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
