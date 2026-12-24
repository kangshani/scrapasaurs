/* All sounds are made on the fly, so there are no audio files to load. */
(function (root) {
  let ac, out, on = true, noise;
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const A = root.AudioContext || root.webkitAudioContext; if (!A) return;
    try { ac = new A(); } catch (e) { return; }
    out = ac.createGain(); out.gain.value = on ? 0.5 : 0; out.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function env(v, len, at) { const g = ac.createGain(), t = ac.currentTime + (at || 0); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(out); return g; }
  function tone(type, f0, f1, len, v, at) { const o = ac.createOscillator(), t = ac.currentTime + (at || 0); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); o.connect(env(v, len, at)); o.start(t); o.stop(t + len + 0.02); }
  function hiss(f0, f1, len, v, at, q) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), t = ac.currentTime + (at || 0); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.Q.value = q || 0.8; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); s.connect(b); b.connect(env(v, len, at)); s.start(t); s.stop(t + len + 0.02); }
  const FX = {
    swing: () => hiss(900, 2400, 0.12, 0.25),
    heavy: () => { hiss(260, 1500, 0.42, 0.45); tone('sawtooth', 70, 130, 0.4, 0.2); },
    hit: () => { tone('square', 210, 70, 0.12, 0.35); hiss(2600, 900, 0.1, 0.5); tone('triangle', 1250, 900, 0.16, 0.18); },
    bigHit: () => { tone('square', 150, 45, 0.24, 0.5); hiss(1800, 300, 0.2, 0.7); tone('triangle', 900, 500, 0.25, 0.25); },
    ouch: () => { tone('sawtooth', 260, 60, 0.28, 0.4); hiss(700, 200, 0.22, 0.6); },
    clang: () => { tone('triangle', 880, 820, 0.3, 0.4); tone('triangle', 1390, 1300, 0.22, 0.25); hiss(3000, 1500, 0.06, 0.4); },
    parry: () => { tone('triangle', 1320, 1318, 0.6, 0.5); tone('sine', 1980, 1976, 0.7, 0.35); tone('sine', 2640, 2638, 0.5, 0.2, 0.04); hiss(5000, 2500, 0.08, 0.5); },
    dodge: () => hiss(500, 1700, 0.25, 0.4),
    warnY: () => tone('triangle', 520, 780, 0.16, 0.3),
    warnR: () => { tone('sawtooth', 330, 300, 0.14, 0.24); tone('sawtooth', 440, 400, 0.2, 0.24, 0.14); },
    snap: () => { tone('square', 900, 300, 0.05, 0.25); hiss(3200, 1600, 0.05, 0.4); },
    glint: () => tone('sine', 2100, 2700, 0.09, 0.22),
    warnG: () => { tone('square', 220, 520, 0.5, 0.14); tone('square', 330, 780, 0.5, 0.1, 0.12); },
    finisher: () => { hiss(300, 3200, 0.5, 0.5); tone('sawtooth', 110, 660, 0.5, 0.25); },
    boom: () => { tone('sine', 130, 30, 0.7, 0.9); hiss(900, 90, 0.9, 1); hiss(3000, 400, 0.3, 0.5); },
    thud: () => { tone('sine', 110, 35, 0.35, 0.8); hiss(400, 100, 0.25, 0.6); },
    fire: () => { hiss(500, 1500, 0.35, 0.7); tone('sawtooth', 180, 420, 0.25, 0.2); },
    drink: () => [0, 0.18, 0.36, 0.54].forEach(t => tone('sine', 300, 480, 0.12, 0.3, t)),
    heal: () => [523, 659, 784].forEach((f, i) => tone('triangle', f, f, 0.25, 0.3, i * 0.07)),
    roar: () => { tone('sawtooth', 90, 190, 0.5, 0.6); tone('sawtooth', 190, 60, 0.9, 0.6, 0.45); hiss(300, 900, 1.2, 0.6); },
    stun: () => [0, 0.12, 0.24].forEach((t, i) => tone('sine', 900 - i * 150, 1100 - i * 150, 0.14, 0.25, t)),
    win: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, i === 4 ? 0.6 : 0.16, 0.22, i * 0.13)),
    lose: () => [392, 330, 262, 196].forEach((f, i) => tone('triangle', f, f * 0.97, 0.3, 0.35, i * 0.2)),
    click: () => tone('square', 440, 660, 0.06, 0.15),
  };
  root.SSSound = {
    init, play(n) { if (ac && on && ac.state === 'running') FX[n](); },
    get on() { return on; }, set on(v) { on = v; if (out) out.gain.value = v ? 0.5 : 0; },
  };
})(window);
