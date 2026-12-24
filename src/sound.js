/* Plays the sounds from synth.js and the music from music.js. */
(function (root) {
  const T = root.SSSynth, M = root.SSMusic;
  let ac, fx, mus, duckG, on = true, musicOn = true;
  const raw = {}, buf = {}, live = {}; let count = 0;

  /* ---- getting ready: build everything in small slices while the game runs ---- */
  const first = ['click', 'glint', 'light1', 'light2', 'light3', 'hit1', 'hit2', 'hit3', 'hurt1', 'hurt2', 'hurt3', 'blocked', 'perfect', 'dodge', 'heavyUp', 'stun1'];
  const jobs = [...first, 'M:title', ...Object.keys(T.S).filter(n => first.indexOf(n) < 0), 'J:win', 'J:lose', 'M:spike', 'M:grape', 'M:boss', 'J:cup'];
  let job = null, helper = null, busy = false;
  const front = list => { for (const n of list.slice().reverse()) { const i = jobs.indexOf(n); if (i > 0) { jobs.splice(i, 1); jobs.unshift(n); } } }; // needed soon
  const want = n => front([n]);
  /* Everything one fight needs, moved to the front of the queue. */
  const prepare = id => front(['M:' + id, 'cry_' + id, 'ow_' + id, ...root.SSData.RIVALS[id].moves.flatMap(m => ['w_' + m.id, 's_' + m.id])]);
  function done(n, out) { raw[n] = n[1] === ':' ? out : out[0]; if (wanted && n === 'M:' + wanted) music(wanted); }
  function next() { let n; do n = jobs.shift(); while (n && raw[n]); if (n) { busy = true; helper.postMessage(n); } else busy = false; }
  function work() { // without a worker (such as when opened straight from a folder): small slices between frames
    const t = performance.now();
    while (performance.now() - t < 7) {
      if (!job) { const n = jobs.shift(); if (!n) return; if (raw[n]) continue; if (n[1] !== ':') { done(n, [T.build(n)]); continue; } job = { n, todo: M.layers(n), out: [] }; }
      const r = job.todo[0](); if (r) { job.out.push(r); job.todo.shift(); if (!job.todo.length) { const d = job; job = null; done(d.n, d.out); } }
    }
    setTimeout(work, 16);
  }
  setTimeout(() => {
    const src = document.querySelector('script[src*="sound.js"]').src, ver = src.split('?')[1], here = src.replace(/sound\.js.*$/, '');
    const alone = () => { if (!helper) return; helper = null; work(); };
    try { helper = new Worker(here + 'sound-worker.js' + (ver ? '?' + ver : '')); helper.onmessage = e => { done(e.data.n, e.data.out); next(); }; helper.onerror = e => { if (e.preventDefault) e.preventDefault(); alone(); }; next(); } catch (e) { helper = {}; alone(); }
  }, 60);
  const toBuffer = d => { const b = ac.createBuffer(1, d.length, T.SR); b.getChannelData(0).set(d); return b; };

  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const A = root.AudioContext || root.webkitAudioContext; if (!A) return;
    try { ac = new A(); } catch (e) { return; }
    // A limiter lets everything be loud without crackling when sounds pile up.
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 4; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.14;
    const room = ac.createGain(); room.gain.value = 0.88; lim.connect(room); room.connect(ac.destination);
    fx = ac.createGain(); fx.gain.value = on ? 1 : 0; fx.connect(lim);
    duckG = ac.createGain(); duckG.connect(lim); mus = ac.createGain(); mus.gain.value = musicOn ? 1 : 0; mus.connect(duckG);
    if (wanted) music(wanted);
  }
  const ready = () => ac && ac.state === 'running';

  /* o: rate (speed), vol, tag (so it can be cut short with stop) */
  function play(n, o) {
    if (!on || !ready() || !T.S[n] || count > 18) return; o = o || {};
    if (!raw[n]) raw[n] = T.build(n); // not ready yet: build it now
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n] || (buf[n] = toBuffer(raw[n])); s.playbackRate.value = o.rate || 1; g.gain.value = o.vol === undefined ? 1 : o.vol;
    s.connect(g); g.connect(fx); s.start(); count++; const me = { s, g }; if (o.tag) { stop(o.tag); live[o.tag] = me; }
    s.onended = () => { count--; g.disconnect(); if (live[o.tag] === me) delete live[o.tag]; };
    if (T.S[n][0] > -10) duck(T.S[n][0] > -8 ? 0.25 : 0.5);
  }
  function stop(tag) { const l = live[tag]; if (!l) return; delete live[tag]; const t = ac.currentTime; l.g.gain.setTargetAtTime(0, t, 0.02); try { l.s.stop(t + 0.12); } catch (e) {} }
  /* The music dips under the biggest hits so they land harder. */
  function duck(to) { const t = ac.currentTime, g = duckG.gain; g.cancelScheduledValues(t); g.setTargetAtTime(to, t, 0.015); g.setTargetAtTime(1, t + 0.35, 0.3); }

  /* ---- music ---- */
  let wanted = null, now = null, hot = 0;
  function fadeOut(m, secs) { if (!m) return; const t = ac.currentTime; m.g.gain.setTargetAtTime(0, t, secs / 3); for (const s of m.src) try { s.stop(t + secs * 1.6); } catch (e) {} }
  function music(n) {
    wanted = n; if (!ac) return; if (now && now.n === n) return;
    if (now) { fadeOut(now, 0.5); now = null; } if (!n) return;
    const r = raw['M:' + n]; if (!r) { want('M:' + n); return; }
    const t = ac.currentTime + 0.05, g = ac.createGain(), src = []; g.connect(mus); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 0.25);
    const layer = d => { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = toBuffer(d); s.loop = true; s.connect(v); v.connect(g); s.start(t); src.push(s); return v; };
    layer(r[0]); const h = r[1] && layer(r[1]); if (h) h.gain.value = 0; now = { n, g, src, h }; heat(hot);
  }
  function heat(v) { hot = v; if (now && now.h) now.h.gain.setTargetAtTime(v, ac.currentTime, 0.8); }
  function tempo(v) { if (now) for (const s of now.src) s.playbackRate.setTargetAtTime(v, ac.currentTime, 0.4); }
  /* A short tune over the top; the background track fades away. */
  function jingle(n) { music(null); const r = raw['J:' + n]; if (!r) want('J:' + n); if (!r || !musicOn || !ready()) return; const s = ac.createBufferSource(); s.buffer = toBuffer(r[0]); s.connect(mus); s.start(); }

  root.SSSound = {
    init, play, stop, music, heat, tempo, jingle,
    get on() { return on; }, set on(v) { on = v; if (fx) fx.gain.value = v ? 1 : 0; },
    get musicOn() { return musicOn; }, set musicOn(v) { musicOn = v; if (mus) mus.gain.value = v ? 1 : 0; },
    prepare, get left() { return jobs.length + (job || busy ? 1 : 0); }, get worker() { return !!helper; }, get playing() { return now && now.n; }, get ac() { return ac; },
  };
})(window);
