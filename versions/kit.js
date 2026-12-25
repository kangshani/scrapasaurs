/* Shared base for the three versions: input, screens, main loop and the
   "big moment" tools (freeze, slow motion, big words, screen slice).
   Each version calls Kit.game({...}) with its own rules and drawing. */
(function (root) {
  const D = root.SSData, Art = root.SSArt, S = root.SSScene, Snd = root.SSSound, ctx = S.ctx, cv = ctx.canvas, INK = '#23272E';
  const $ = id => document.getElementById(id), DT = 1 / 60, R = (a, b) => a + Math.random() * (b - a);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const K = { DT, R, INK, S, Art, ctx, touch: matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch'), time: 0, calm };
  const LEVELS = { kid: { name: '7 years old', dmg: 0.25, wind: 1.5, perfect: 0.42, simple: true, power: 1.4 }, easy: { name: 'Easy', dmg: 0.34, wind: 1.35, perfect: 0.36, simple: true, power: 1.2 }, rookie: { name: 'Rookie', dmg: 0.45, wind: 1.2, perfect: 0.3 }, fighter: { name: 'Fighter', dmg: 1, wind: 1, perfect: 0.2 }, champion: { name: 'Champion', dmg: 1.2, wind: 0.92, perfect: 0.17 } };
  const lower = k => { const l = Object.keys(LEVELS); return l[l.indexOf(k) - 1]; }; K.lower = lower;
  K.LEVELS = LEVELS;

  /* ---- robots at any size ---- */
  K.bot = (g, x, y, dir, o) => {
    o = o || {}; const z = o.z || 1; ctx.save();
    if (o.shadow !== false) { ctx.fillStyle = 'rgba(20,22,28,.4)'; ctx.beginPath(); ctx.ellipse(x, 9, (g.art === 'boss' ? 330 : 165) * z * (1 - Math.min(0.5, -y / 700)), 14 * Math.min(1.6, z), 0, 0, 7); ctx.fill(); }
    ctx.translate(x, y); ctx.scale(dir * z, z); if (o.roll) { ctx.translate(0, -120); ctx.rotate(o.roll); ctx.scale(0.82, 0.82); ctx.translate(0, 130); }
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha; if (o.squash) ctx.scale(1 - o.squash, 1 + o.squash * 0.7);
    Art.draw(ctx, g, o); ctx.restore();
  };
  K.snap = g => Object.assign({}, g, { cur: Object.assign({}, g.cur) }); // a frozen copy of a robot's pose

  /* ---- extra effects: anything with its own draw(ctx, u, o) ---- */
  let fx = []; const cap = 340;
  K.fx = o => { if (fx.length < cap) fx.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, r: 0, vr: 0, life: 1 }, o)); return o; };
  K.drawFx = (dt, real, under) => {
    for (const p of fx) { if (!p.under !== !under) continue; const d = p.real ? real : dt; p.t += d; if (p.t < 0) continue; p.vy += p.g * d; p.x += p.vx * d; p.y += p.vy * d; p.r += p.vr * d;
      if (p.floor && p.y > -p.floor && p.vy > 0) { p.y = -p.floor; if (Math.abs(p.vy) > 180) { p.vy *= -0.4; p.vx *= 0.6; p.vr *= 0.5; if (p.thud) p.thud(p); } else p.vy = p.vx = p.vr = p.g = 0; }
      const u = p.t / p.life; if (u >= 1) continue; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); p.draw(ctx, u, p); ctx.restore(); }
    fx = fx.filter(p => p.t < p.life);
  };
  /* A robot flies apart into its own pieces, at any size. */
  K.wreck = (g, x, y, dir, z, power, only) => {
    power = power || 1; for (const q of g.parts) { if (only && !only.includes(q.n)) continue; const v = q.v;
      K.fx({ x: x + v[0] * dir * z, y: y + v[1] * z, vx: R(-750, 750) * power, vy: R(-1500, -500) * power, g: 2100, vr: R(-9, 9), life: R(1.6, 2.6), floor: 24 * z,
        draw(c, u) { c.globalAlpha = u > 0.8 ? (1 - u) * 5 : 1; c.scale(dir * z, z); c.translate(-v[0], -v[1]); Art.draw(c, g, { only: q.n }); } }); }
  };
  K.scraps = (x, y, n, cols, power, size) => { for (let i = 0; i < n; i++) S.add({ k: 'plate', x: x + R(-60, 60), y: y + R(-40, 40), vx: R(-700, 700) * (power || 1), vy: R(-1400, -500) * (power || 1), g: 2400, vr: R(-13, 13), life: R(0.8, 1.5), s: R(10, 26) * (size || 1), col: cols[i % cols.length] }); };

  /* ---- time ---- */
  let freeze = 0, slowT = 0, slowTo = 1, slowEase = 0.15, clock = 0;
  K.freeze = s => { freeze = Math.max(freeze, s); };
  K.slow = (secs, to) => { slowT = secs; slowTo = to === undefined ? 0.22 : to; };
  const bend = () => slowT > 0 ? slowTo + (1 - slowTo) * Math.max(0, 1 - slowT / slowEase) : 1;
  Object.defineProperty(K, 'clock', { get: () => clock }); Object.defineProperty(K, 'frozen', { get: () => freeze > 0 }); Object.defineProperty(K, 'slowed', { get: () => slowT > 0 });

  /* ---- big words, screen slice, cinema bars ---- */
  let hush = 0, slice = null, bars = 0, barsTo = 0;
  K.shout = (w, x, y, col, s, life) => { hush = 0.95; S.add({ k: 'word', real: true, big: true, word: w, x, y: Math.max(y, S.ceiling * 0.86 + 70 * s), vy: -14, life: life || 1.05, col, s }); };
  K.word = (w, x, y, col, s) => S.add({ k: 'word', word: w, x, y, vy: -90, life: 0.8, col, s: s || 1 });
  K.bars = v => { barsTo = v; };
  /* The whole picture is cut in two along a line and slides apart. */
  K.slice = (angle, secs, col) => { if (calm.matches) return; const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); slice = { c, a: angle, t: 0, life: secs, col: col || '#FFFFFF' }; };
  function post(dt) {
    const [W, H] = S.size, q = cv.width / W; ctx.setTransform(q, 0, 0, q, 0, 0);
    bars += (barsTo - bars) * (1 - Math.exp(-9 * dt)); if (bars > 0.01) { ctx.fillStyle = '#0D0F14'; const h = H * 0.11 * bars; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h); }
    if (slice) {
      slice.t += dt; const u = slice.t / slice.life; if (u >= 1) { slice = null; return; }
      const far = W + H, e = u < 0.16 ? 0 : 1 - Math.pow(1 - (u - 0.16) / 0.84, 3), off = 78 * e;
      if (u < 0.92) { ctx.fillStyle = '#0D0F14'; ctx.fillRect(0, 0, W, H);
        for (const s of [-1, 1]) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(slice.a); ctx.beginPath(); ctx.rect(-far, s < 0 ? -far - off * 0.2 : off * 0.2, far * 2, far); ctx.clip(); ctx.translate(s * off, s * off * 0.2); ctx.rotate(-slice.a); const z = 1 + 0.17 * e; ctx.scale(z, z); ctx.drawImage(slice.c, -W / 2, -H / 2, W, H); ctx.restore(); } }
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(slice.a); const w = 16 * (1 - u) + 1, l = far * Math.min(1, u * 14); ctx.fillStyle = slice.col; ctx.beginPath(); ctx.moveTo(-l, 0); ctx.lineTo(0, -w); ctx.lineTo(l, 0); ctx.lineTo(0, w); ctx.fill(); ctx.restore();
    }
  }
  K.play = (n, o) => Snd.play(n, o); K.stop = t => Snd.stop(t); K.heat = v => Snd.heat(v); K.tempo = v => Snd.tempo(v * (K.pace || 1)); // some bosses use a faster or slower tune

  /* ---- page furniture ---- */
  document.body.insertAdjacentHTML('beforeend', `<div id="hud" hidden></div><div id="tip" role="status" hidden></div>
<div id="pad" hidden><div class="move" id="move"><span data-k="left"><svg viewBox="0 0 48 48"><path d="M34 6 12 24 34 42Z"/></svg></span><span data-k="right"><svg viewBox="0 0 48 48"><path d="M14 6 36 24 14 42Z"/></svg></span></div><div class="acts"></div></div>
<div id="keys" hidden></div><main id="screen"></main>
<div id="turn" role="status"><b>Turn your phone sideways to play</b></div>`);

  /* One game runs by itself; the Adventure collects all three and runs them as one. */
  K.cores = {};
  K.buttons = [{ k: 'light', name: 'Light', key: 'A', codes: ['KeyA'] }, { k: 'block', name: 'Block', key: 'S', codes: ['KeyS'] }, { k: 'dodge', name: 'Dodge', key: 'D', codes: ['KeyD', 'Space'] }, { k: 'heavy', name: 'Heavy', key: 'Q', codes: ['KeyQ'] }, { k: 'ranged', name: 'Fire', key: 'F', codes: ['KeyF'] }]; // the same five in every game, always
  K.game = g => { K.cores[g.id] = g.rules; if (K.collect) K.collect.push(g); else K.run([g]); };
  const localStorageHas = k => { try { return !!localStorage.getItem(k); } catch (e) { return true; } };
  K.run = (games, adv) => {
    let G = games[0];
    /* ---- saved settings ---- */
    const KEY = 'scrapasaurs.' + (adv ? adv.id : G.id); let save = { level: 'fighter', beaten: [], taught: {}, sound: true, music: true, best: {}, streak: 0 };
    try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
    if (adv && !localStorageHas(KEY)) try { const o = JSON.parse(localStorage.getItem('scrapasaurs.v1')); if (o && LEVELS[o.level]) save.level = o.level; } catch (e) {} // coming from the first game: keep his level
    const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
    Snd.on = save.sound; Snd.musicOn = save.music; K.store = store;
    if (adv) adv.fill(save); const lessons = () => adv ? (save.lessons[G.id] = save.lessons[G.id] || {}) : save.taught; K.save = { get taught() { return lessons(); }, get beaten() { return save.beaten; } };
    let mode = 'title', paused = false, f = null, endT = 0, last = 0, acc = 0, tip = null, tipT = 0, lesson = null, taughtAt = -9, stage = G.stages[0].id;

    /* ---- input ---- */
    const held = {}, tapped = {}, points = new Map(); let padKeys, KEYS;
    function use(g) { // switch to one of the games: its scenery, arena and buttons
      G = g; Object.assign(S.SKIES, G.sky); D.ARENA = G.arena; for (const k in held) held[k] = false; padKeys = ['left', 'right', ...G.buttons.map(b => b.k)]; KEYS = { ArrowLeft: 'left', ArrowRight: 'right' }; for (const b of G.buttons) for (const c of b.codes) KEYS[c] = b.k;
      document.querySelector('.acts').innerHTML = G.buttons.map(b => `<button data-k="${b.k}" class="${b.k}">${SSIcons.face(b.k, b.name, b.pic)}</button>`).join('');
    }
    use(G);
    const fighting = () => mode === 'fight' && !paused;
    addEventListener('keydown', e => {
      Snd.init(); if (e.code === 'Escape' && mode === 'fight') { e.preventDefault(); paused ? resume() : pause(); return; }
      if (fighting()) { const k = KEYS[e.code]; if (k) { e.preventDefault(); if (!e.repeat) tapped[k] = true; held[k] = true; if (K.touch && !e.repeat) { K.touch = false; layout(); } } return; }
      if (e.code.startsWith('Arrow')) { const b = [...$('screen').querySelectorAll('button:not([disabled]),a')], i = b.indexOf(document.activeElement); if (!b.length) return; e.preventDefault(); b[(i + (/Right|Down/.test(e.code) ? 1 : b.length - 1)) % b.length].focus(); }
    });
    addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) held[k] = false; });
    const paint = () => { const on = new Set(points.values()); for (const k of padKeys) { const el = document.querySelector(`#pad [data-k=${k}]`); if (el) el.classList.toggle('on', on.has(k)); } };
    const sync = () => { const on = new Set(points.values()); for (const k of padKeys) held[k] = on.has(k); paint(); };
    const letGo = () => { for (const k in held) held[k] = false; for (const k in tapped) tapped[k] = false; points.clear(); paint(); };
    addEventListener('blur', () => { letGo(); if (fighting()) pause(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && fighting()) pause(); });
    for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
    function keyAt(e, was) {
      if (was === undefined || was === 'left' || was === 'right') { const r = $('move').getBoundingClientRect(); if (was || (e.clientX < r.right + 30 && e.clientY > r.top - 10)) return e.clientX < r.left + r.width / 2 ? 'left' : 'right'; }
      if (was) return was; const b = e.target.closest && e.target.closest('#pad button'); return b ? b.dataset.k : null;
    }
    const down = e => { Snd.init(); if (!fighting()) return; if (e.pointerType === 'touch' && !K.touch) { K.touch = true; layout(); } if (!K.touch) return; const k = keyAt(e); if (k) { e.preventDefault(); points.set(e.pointerId, k); tapped[k] = true; sync(); } };
    $('pad').addEventListener('pointerdown', down); $('stage').addEventListener('pointerdown', down);
    addEventListener('pointermove', e => { const w = points.get(e.pointerId); if (w) { const k = keyAt(e, w); if (k !== w) { points.set(e.pointerId, k); sync(); } } });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { Snd.init(); if (points.delete(e.pointerId)) sync(); });

    /* ---- screens ---- */
    function show(html) {
      const s = $('screen'); s.innerHTML = html; s.scrollTop = 0;
      s.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { Snd.init(); Snd.play('click'); ACT[b.dataset.go](b.dataset.v); });
      if (!K.touch) { const b = s.querySelector('.go'); if (b) b.focus({ preventScroll: true }); }
    }
    function layout() {
      const on = mode === 'fight' && !f.over && !paused; $('hud').hidden = mode !== 'fight'; $('pad').hidden = !(on && K.touch); $('keys').hidden = !(on && !K.touch);
      $('keys').innerHTML = [['← →', 'Move'], ...G.buttons.map(b => [b.key, b.name, b.k])].map(([k, n, id]) => `<span ${id ? `id="k_${id}" class="${{ light: 'atk', heavy: 'atk2', block: 'blk', dodge: 'ddg', ranged: 'sht' }[id]}"` : ''}><kbd>${k}</kbd>${n}</span>`).join('');
    }
    const sounds = () => `<button data-go="sound">Sounds ${save.sound ? 'on' : 'off'}</button><button data-go="tunes">Music ${save.music ? 'on' : 'off'}</button>`;
    const seg = (go, list, cur) => `<div class="seg">${list.map(([k, n, ok]) => `<button data-go="${go}" data-v="${k}" ${ok === false ? 'disabled' : ''} aria-pressed="${k === cur}">${n}</button>`).join('')}</div>`;
    const btn = k => { const b = G.buttons.find(q => q.k === k); return `<b class="chip lit ${k}">${K.touch ? SSIcons.svg(b.pic || k) : `<kbd>${b.key}</kbd>`}${b.name}</b>`; };
    const open = i => i === 0 || save.beaten.includes(G.stages[i - 1].id);
    function title() {
      mode = 'title'; paused = false; f = null; S.clear(); fx = []; barsTo = 0; layout(); Snd.music(G.titleMusic || 'title'); G.enter && G.enter();
      if (adv) { show(adv.map(save, { sounds, seg, LEVELS })); adv.paint($('screen'), save); return; }
      show(`<div class="vtitle"><div><h1>${G.title}</h1><p class="sub">${G.sub}</p></div><div class="card2"><div class="hows">${G.how.map(([ks, t]) => `<div>${ks.map(btn).join('')}<span>${t}</span></div>`).join('')}</div>
        <div class="row">${G.stages.length > 1 ? seg('stage', G.stages.map((s, i) => [s.id, open(i) ? s.name : '?', open(i)]), stage) : ''}${seg('level', Object.entries(LEVELS).map(([k, l]) => [k, l.name]), save.level)}</div>
        <div class="row"><button class="go" data-go="fight">Play</button>${sounds()}<a class="btn" href="../">All versions</a></div></div></div>`);
    }
    function pause() { if (mode !== 'fight' || f.over) return; paused = true; Snd.stop('wind'); letGo(); layout(); show(`<div class="pop"><div class="box"><h2>Paused</h2><div class="row"><button class="go" data-go="resume">Keep fighting</button><button data-go="title">Leave</button>${sounds()}</div></div></div>`); }
    function resume() { paused = false; $('screen').innerHTML = ''; if (document.activeElement) document.activeElement.blur(); letGo(); layout(); }
    let step = 0, how = '';
    function start(id) {
      if (adv) { if (id !== undefined) step = +id; const s = adv.steps[step], g = games.find(q => q.id === s.game); use(g); id = s.stage; if (!save.shown[g.id]) { save.shown[g.id] = 1; store(); mode = 'title'; layout(); show(`<div class="pop"><div class="box"><h2>${s.name}</h2><div class="hows">${G.how.map(([ks, t]) => `<div>${ks.map(btn).join('')}<span>${t}</span></div>`).join('')}</div><button class="go" data-go="fight">Go!</button></div></div>`); return; } }
      if (id) stage = id; S.floorAt = 0; S.clear(); fx = []; slice = null; letGo(); paused = false; mode = 'fight'; freeze = slowT = acc = endT = 0; barsTo = 0; lesson = null; tip = null; $('tip').hidden = true; S.floorAt = 0; S.free = false;
      f = K.f = G.create(stage, adv ? adv.level(LEVELS[save.level], save, step) : LEVELS[save.level], (Date.now() % 1e9) | 0); $('screen').innerHTML = ''; if (document.activeElement) document.activeElement.blur();
      $('hud').innerHTML = G.hudHTML(f) + ''; $('hud').querySelector('.side').insertAdjacentHTML('afterend', '<button id="pause" aria-label="Pause">II</button>'); $('pause').onclick = () => pause(); bar = {};
      layout(); Snd.heat(0); { const m = G.stages.find(s => s.id === stage); Snd.music(m.music); K.pace = m.tempo || 1; Snd.tempo(K.pace); } G.start(f); if (adv) K.say(adv.steps[step].intro, 'yellow', 2.4);
    }
    function result() {
      mode = 'result'; layout(); const win = f.over === 'win', i = G.stages.findIndex(s => s.id === stage), next = G.stages[i + 1], secs = Math.round(f.t), r = G.result(f, win); if (adv) { save.streak = win ? 0 : (save.streak || 0) + 1; const html = adv.result(save, step, win, r, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`); store(); show(html); return; }
      const isNew = win && !save.beaten.includes(stage);
      if (win && isNew) save.beaten.push(stage); save.streak = win ? 0 : (save.streak || 0) + 1; store();
      show(`<div class="pop"><div class="box"><h2>${r.title}</h2>${r.lines.map(t => `<p>${t}</p>`).join('')}<div class="tally">${(r.tally || []).map(([n, v]) => `<div><b>${v}</b>${n}</div>`).join('')}<div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>time</div></div>
        <div class="row">${win && next ? `<button class="go" data-go="fight" data-v="${next.id}">Next: ${next.name}</button><button data-go="fight">Again</button>` : `<button class="go" data-go="fight">${win ? 'Again' : 'Rematch'}</button>`}<button data-go="title">Menu</button></div>
        ${!win && save.streak >= 3 && lower(save.level) ? `<button data-go="easier">Try ${LEVELS[lower(save.level)].name}, it is slower</button>` : ''}</div></div>`);
    }
    const ACT = { page(v) { save.page = +v; title(); }, take(v) { const go = adv.take(save, v, step); store(); go === null ? title() : start(go); }, over() { adv.over(save); store(); title(); }, title, resume, fight: start, stage(v) { stage = v; title(); }, level(v) { save.level = v; store(); title(); }, easier() { save.level = lower(save.level) || save.level; save.streak = 0; store(); start(); },
      sound() { save.sound = !save.sound; Snd.on = save.sound; store(); paused ? pause() : title(); }, tunes() { save.music = !save.music; Snd.musicOn = save.music; store(); paused ? pause() : title(); } };

    /* ---- messages and first-time lessons ---- */
    K.say = (text, cls, secs) => { tip = text; tipT = secs; const t = $('tip'); t.textContent = text; t.className = cls || ''; t.hidden = false; };
    K.unsay = () => { tip = null; $('tip').hidden = true; };
    K.key = k => { const b = G.buttons.find(q => q.k === k); return K.touch ? b.name : b.key; };
    /* Time almost stops until he presses the right button. */
    K.lesson = (id, k, text, cls) => { if (lessons()[id] || lesson || clock - taughtAt < 4) return; const p = f.p; if (!(p.state === 'idle' || (p.state === 'block' && k !== 'block')) || Object.values(p.buf).some(v => v > 0)) return; /* only when he is free to press it */ lesson = { id, k, t: 0 }; K.say(text, cls, 9); };
    K.teach = (id, text, cls, secs) => { if (lessons()[id]) return; lessons()[id] = 1; store(); K.say(text, cls, secs || 2.6); };
    let bar = {};
    K.bar = (sel, v, dt) => { v = Math.max(0, Math.min(1, v)); const b = bar[sel] || (bar[sel] = { fill: document.querySelector(sel + ' .fill'), trail: document.querySelector(sel + ' .trail'), v: 1 }); b.v += (v - b.v) * (1 - Math.exp(-(b.v > v ? 2.4 : 20) * dt)); if (b.fill) b.fill.style.transform = `scaleX(${v})`; if (b.trail) b.trail.style.transform = `scaleX(${b.v})`; };

    /* ---- main loop ---- */
    const upright = matchMedia('(max-width: 600px) and (orientation: portrait)');
    function frame(now) { const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; requestAnimationFrame(frame); tick(dt); }
    function tick(dt) {
      if (paused || (upright.matches && mode === 'fight')) return;
      clock += dt; S.clock(dt); hush = Math.max(0, hush - dt); $('tip').style.visibility = hush && !lesson ? 'hidden' : '';
      if (mode === 'title') { K.time += dt; (adv || G).drawTitle(dt); post(dt); return; }
      let run = dt; if (freeze > 0) { freeze -= dt; run = 0; } else slowT = Math.max(0, slowT - dt);
      if (lesson) { // time waits for him, but any button works
        lesson.t += dt; const hit = held[lesson.k] || tapped[lesson.k], any = hit || G.buttons.some(b => tapped[b.k]); if (any || lesson.t > 4) { const L = lessons(); L['n_' + lesson.id] = (L['n_' + lesson.id] || 0) + 1; if (hit || L['n_' + lesson.id] > 2) L[lesson.id] = 1; store(); lesson = null; taughtAt = clock; tipT = 0; } }
      run *= bend() * (lesson ? 0.03 : 1); K.time += run || dt * 0.15; acc += run;
      while (acc >= DT) { acc -= DT; const inp = {}; if (tapped.ranged && G.power(f) < 1 && !(f.p.ramp > 0)) { Snd.play('blocked', { vol: 0.35 }); K.word('Not hot yet', f.p.x, -390, '#C9D3D7', 0.8); } for (const k of padKeys) { inp[k] = !!(held[k] || tapped[k]); tapped[k] = false; } G.step(f, inp); if (f.events.length) { const ev = f.events.splice(0); for (const e of ev) G.event(e, f); } if (freeze > 0) { acc = 0; break; } }
      if (f.over && mode === 'fight' && !endT) { endT = G.endTime || 3; layout(); K.unsay(); Snd.music(null); const w = f.over === 'win'; setTimeout(() => Snd.jingle(w ? ((adv ? step === adv.steps.length - 1 : stage === G.stages[G.stages.length - 1].id) ? 'cup' : 'win') : 'lose'), 1000); }
      K.run = run; K.real = dt; G.draw(run || dt * 0.1, dt, f); post(dt); if (mode === 'fight') { G.hud(dt, f); const now = lesson ? lesson.k : G.glow && !f.over ? G.glow(f) : null, v = Math.min(1, G.power(f)), full = v >= 1, rb = document.querySelector('#pad .ranged'), kr = $('k_ranged'); rb.style.background = `conic-gradient(#FF9A3C ${v * 360}deg, #C9D3D7 0)`; rb.classList.toggle('ready', full); if (kr) { kr.classList.toggle('ready', full); kr.style.opacity = full ? 1 : 0.45; } if (full) K.teach('fire', `Fire is ready! Press ${K.key('ranged')}`, 'yellow', 2.6); for (const b of G.buttons) { const el = document.querySelector('.acts .' + b.k); if (el) el.classList.toggle('glow', now === b.k); const kk = $('k_' + b.k); if (kk && b.k !== 'ranged') kk.classList.toggle('ready', now === b.k); } }
      if (tip && !hush && (tipT -= dt) <= 0) K.unsay();
      if (mode === 'fight' && f.over && (endT -= dt) <= 0.0001) result();
    }
    root.VGame = { tick, held, start, ACT, get f() { return f; }, get mode() { return mode; }, save, get lesson() { return lesson; } };
    title(); requestAnimationFrame(frame);
  };
  root.Kit = K;
})(window);
