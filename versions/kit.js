/* Shared base for the three versions: input, screens, main loop and the
   "big moment" tools (freeze, slow motion, big words, screen slice).
   Each version calls Kit.game({...}) with its own rules and drawing. */
(function (root) {
  const D = root.SSData, Art = root.SSArt, S = root.SSScene, Snd = root.SSSound, ctx = S.ctx, cv = ctx.canvas, INK = '#23272E';
  const $ = id => document.getElementById(id), DT = 1 / 60, R = (a, b) => a + Math.random() * (b - a);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const K = { DT, R, INK, S, Art, ctx, touch: matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch'), time: 0, calm };
  const LEVELS = { kid: { name: '7 years old', dmg: 0.22, wind: 1.5, perfect: 0.42, simple: true, power: 2, gentle: 0.6 }, easy: { name: 'Easy', dmg: 0.3, wind: 1.35, perfect: 0.36, simple: true, power: 1.6 }, rookie: { name: 'Rookie', dmg: 0.4, wind: 1.2, perfect: 0.3, power: 1.3 }, fighter: { name: 'Fighter', dmg: 1, wind: 1, perfect: 0.2 }, champion: { name: 'Champion', dmg: 1.2, wind: 0.92, perfect: 0.17 } };
  const lower = k => { const l = Object.keys(LEVELS); return l[l.indexOf(k) - 1]; }; K.lower = lower;
  K.LEVELS = LEVELS;

  /* ---- robots at any size ---- */
  /* The shield after a big blow: a bubble around him, wobbling out when it is nearly over. */
  /* After a good roll (Dodge stat): he glows as long as it lasts. */
  K.glow = (x, z, left, much) => { if (!(left > 0) || much < 1.05) return; const u = Math.min(1, left / 0.5) * Math.min(1, 0.72 + (much - 1) * 0.4) * (0.88 + 0.12 * Math.sin(K.time * 11)), r = 300 * z, y = -140 * z, g = ctx.createRadialGradient(x, y, 30 * z, x, y, r); g.addColorStop(0, `rgba(255,250,190,${u})`); g.addColorStop(0.6, `rgba(255,222,70,${0.85 * u})`); g.addColorStop(1, 'rgba(255,200,40,0)'); ctx.save(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); };
  K.shield = (x, z, left) => { if (!(left > 0)) return; const u = Math.min(1, left / 0.45), pop = Math.max(0, left - 1.45) * 1.6, w = 1 + pop + Math.sin(K.time * 9) * 0.02; if (u < 1 && Math.sin(K.time * 38) > 0.2) return; ctx.save(); ctx.translate(x, -165 * z); ctx.scale(w * z, w * z); ctx.globalAlpha = 0.24 * u; ctx.fillStyle = '#9FE3FF'; ctx.beginPath(); ctx.ellipse(0, 0, 215, 215, 0, 0, 6.284); ctx.fill(); ctx.globalAlpha = 0.95 * u; ctx.lineWidth = 15; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#BFEFFF'; ctx.stroke(); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 172, 3.6, 4.35); ctx.stroke(); ctx.restore(); };
  K.bot = (g, x, y, dir, o) => {
    o = o || {}; const z = o.z || 1, q = K.f && K.f.p; if (q && g.hero && x === q.x && q.state === 'heavy' && q.ender === 'slam' && q.t < q.heavyAt && SSGearShow.leaps(K.f)) y -= Math.sin(Math.PI * Math.pow(q.t / q.heavyAt, 0.8)) * 330 * z; ctx.save(); // he leaps, then crashes down
    if (o.shadow !== false) { ctx.fillStyle = 'rgba(20,22,28,.4)'; ctx.beginPath(); ctx.ellipse(x, 9, (g.art === 'boss' ? 330 : 165) * z * (1 - Math.min(0.5, -y / 700)), 14 * Math.min(1.6, z), 0, 0, 7); ctx.fill(); }
    ctx.translate(x, y); ctx.scale(dir * z, z); if (o.roll) { ctx.translate(0, -120); ctx.rotate(o.roll); ctx.scale(0.82, 0.82); ctx.translate(0, 130); }
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha; if (o.squash) ctx.scale(1 - o.squash, 1 + o.squash * 0.7);
    const arm = q && g.hero && x === q.x && !o.tint && SSGearShow.armed(K.f); if (arm) SSGearShow.extra(ctx, g, K.f, z, false); Art.draw(ctx, g, o); if (arm) SSGearShow.extra(ctx, g, K.f, z, true); ctx.restore(); if (q && g.hero && x === q.x && !o.tint && !o.alpha && K.f.m && K.f.m.worn) SSGearShow.shine(g, x, y, dir, z, K.f.m.worn);
  };
  K.hero = f => Object.assign(Art.make('rex', SSGearShow.equip(f.m)), { hero: true }); // marked, so an enemy on the very same spot is never taken for him
  K.snap = g => Object.assign({}, g, { cur: Object.assign({}, g.cur) }); // a frozen copy of a robot's pose

  /* ---- extra effects: anything with its own draw(ctx, u, o) ---- */
  let fx = []; const cap = 340;
  K.fx = o => { if (fx.length < cap) fx.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, r: 0, vr: 0, life: 1 }, o)); return o; };
  let linkPop = 0;
  K.drawFx = (dt, real, under) => {
    for (const p of fx) { if (!p.under !== !under) continue; const d = p.real ? real : dt; p.t += d; if (p.t < 0) continue; p.vy += p.g * d; p.x += p.vx * d; p.y += p.vy * d; p.r += p.vr * d;
      if (p.floor && p.y > -p.floor && p.vy > 0) { p.y = -p.floor; if (Math.abs(p.vy) > 180) { p.vy *= -0.4; p.vx *= 0.6; p.vr *= 0.5; if (p.thud) p.thud(p); } else p.vy = p.vx = p.vr = p.g = 0; }
      const u = p.t / p.life; if (u >= 1) continue; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); p.draw(ctx, u, p); ctx.restore(); }
    fx = fx.filter(p => p.t < p.life);
    linkPop *= Math.exp(-7 * real); const q = !under && K.f && K.f.p; if (q && q.link > 0 && !K.f.over) { // combo lamps over his head: the third one flashes, waiting for the finisher
      const z = q.size || (K.f.r && K.f.r.d.z ? 0.78 : 1), y = -395 * z - 20; for (let i = 0; i < 3; i++) { const on = i < q.link, next = i === 2 && q.link === 2, c = next ? 1.25 + 0.3 * Math.sin(K.clock * 22) : on && i === q.link - 1 ? 1 + 0.7 * linkPop : 1; ctx.save(); ctx.translate(q.x + (i - 1) * 108, y - 22 - (next ? 10 : 0)); ctx.scale(c * 1.5, c * 1.5); ctx.lineWidth = 8; ctx.strokeStyle = '#23272E'; ctx.fillStyle = next ? (Math.sin(K.clock * 22) > 0 ? '#FFFFFF' : '#FF7A2E') : on ? '#FFD23F' : '#5F6870'; ctx.beginPath(); ctx.arc(0, 0, 25, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
      if (q.link === 2 && Math.random() < 0.35) S.sparks(q.x + q.dir * 110 * z, -190 * z, 1, '#FF9A3C', 500); }
    const p = !under && K.f && K.f.p; if (p && p.state === 'heal') { const z = p.size || (K.f.r && K.f.r.d.z ? 0.78 : 1); ctx.save(); ctx.translate(p.x + p.dir * 95 * z, -350 * z); ctx.scale(z, z); ctx.rotate(p.dir * -2.2); ctx.strokeStyle = '#23272E'; ctx.lineWidth = 6; ctx.fillStyle = '#1F8A8C'; ctx.beginPath(); ctx.rect(-24, -30, 48, 60); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F2B632'; ctx.beginPath(); ctx.rect(-9, -48, 18, 18); ctx.fill(); ctx.stroke(); ctx.restore(); } // the oil can
  };
  /* ---- water: a flooded floor, splashes and drops ---- */
  const BLUE = ['#FFFFFF', '#BFEAF7', '#7FD0EC'];
  K.splash = (x, n, z, quiet) => { z = z || 1; for (let i = 0; i < n; i++) S.add({ k: 'spark', x: x + R(-40, 40) * z, y: -14, vx: R(-520, 520) * z, vy: R(-1150, -350) * z, g: 2700, life: R(0.35, 0.8), s: R(7, 15) * Math.min(1.6, z), col: BLUE[i % 3] }); S.puffs(x, -12, Math.ceil(n / 5), '#DDF4FB', 1.1 * z); S.add({ k: 'wave', x, y: -10, life: 0.4, s: 200 * z }); if (!quiet) K.play('splash', { vol: Math.min(1, 0.35 + n / 40), rate: R(0.9, 1.1) / Math.sqrt(z) }); };
  K.drop = (x, y, r, t) => { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#7FD0EC'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, r * (1 + 0.12 * Math.sin(t * 22)), r * (1 - 0.12 * Math.sin(t * 22)), 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.35, r * 0.26, 0, 7); ctx.fill(); ctx.restore(); if (Math.random() < 0.4) S.add({ k: 'spark', x, y, vx: R(-120, 120), vy: R(-80, 120), g: 1200, life: 0.35, s: 7, col: BLUE[1] }); };
  let wade = 0;
  K.water = (f, dt) => { const [W, H] = S.size, w = W / S.scale + 200, x0 = S.cam.x - w / 2, t = K.time, top = x => -22 + Math.sin(x * 0.011 + t * 2.1) * 6 + Math.sin(x * 0.027 - t * 3.2) * 4; ctx.save(); ctx.beginPath(); ctx.moveTo(x0, 900); for (let x = x0; x <= x0 + w; x += 36) ctx.lineTo(x, top(x)); ctx.lineTo(x0 + w, 900); ctx.closePath(); ctx.fillStyle = 'rgba(70,176,214,.42)'; ctx.fill(); ctx.beginPath(); for (let x = x0; x <= x0 + w; x += 36) ctx.lineTo(x, top(x)); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(232,250,255,.85)'; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(220,246,255,.4)'; ctx.lineCap = 'round'; for (let i = 0; i < 14; i++) { const x = x0 + ((i * 397 + t * (30 + i % 3 * 16)) % w + w) % w, y = 26 + (i * 53) % 130; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 9, x + 62 + i % 4 * 16, y); ctx.stroke(); } ctx.restore();
    const movers = [f.p].concat(f.r ? [f.r] : []); wade += dt; if (wade > 0.13) { wade = 0; for (const q of movers) if (q.walk || q.state === 'dodge') { S.add({ k: 'spark', x: q.x + R(-50, 50), y: -20, vx: R(-160, 160) - Math.sign(q.walk || q.dd || 0) * 160, vy: R(-560, -240), g: 2300, life: 0.4, s: R(6, 11), col: BLUE[1] }); if (Math.random() < 0.3) K.play('wade', { vol: 0.5, rate: R(0.8, 1.3) }); } } };
  /* A robot flies apart into its own pieces, at any size. */
  K.wreck = (g, x, y, dir, z, power, only) => {
    power = power || 1; for (const q of g.parts) { if (only && !only.includes(q.n)) continue; const v = q.v;
      K.fx({ x: x + v[0] * dir * z, y: y + v[1] * z, vx: R(-750, 750) * power, vy: R(-1500, -500) * power, g: 2100, vr: R(-9, 9), life: R(1.6, 2.6), floor: 24 * z,
        draw(c, u) { c.globalAlpha = u > 0.8 ? (1 - u) * 5 : 1; c.scale(dir * z, z); c.translate(-v[0], -v[1]); Art.draw(c, g, { only: q.n }); } }); }
  };
  K.scraps = (x, y, n, cols, power, size) => { for (let i = 0; i < n; i++) S.add({ k: 'plate', x: x + R(-60, 60), y: y + R(-40, 40), vx: R(-700, 700) * (power || 1), vy: R(-1400, -500) * (power || 1), g: 2400, vr: R(-13, 13), life: R(0.8, 1.5), s: R(10, 26) * (size || 1), col: cols[i % cols.length] }); };

  /* ---- tiers: how loud the moment is that is being shown right now (tiers.js) ---- */
  const T = root.SSTiers, raw = { add: S.add, burst: S.burst, sparks: S.sparks, puffs: S.puffs, kick: S.kick, focus: S.focus }; let tier = null, L = null, goldAt = -9;
  const some = (n, k) => { const v = n * k; return Math.floor(v) + (Math.random() < v % 1 ? 1 : 0); }; // 3 at 35% = one, always or almost
  /* Show something at a tier of its own, whatever event it belongs to. */
  K.at = (t, fn) => { const a = tier, b = L; tier = t; L = T.LOOK[t]; if (L.gold) gold(); fn(); tier = a; L = b; };
  K.great = k => T.great(k, clock);
  const gold = () => { if (clock - goldAt < 5) return; goldAt = clock; S.hush(); const w = S.size[0] / S.scale, x0 = S.cam.x, y0 = S.ceiling;
    raw.add({ k: 'rays', real: true, under: true, x: x0, y: -260, life: 1.3, s: 1700, col: '#FFD23F', r: R(0, 1) });
    if (!calm.matches) for (let i = 0; i < 34; i++) { const c = ['#FFD23F', '#FFF1B0', '#F2A516'][i % 3], z = R(9, 19), s = R(4, 11); K.fx({ x: x0 + R(-0.5, 0.5) * w, y: y0 - R(0, 500), vy: R(420, 820), vx: R(-60, 60), r: R(0, 6), vr: R(-5, 5), life: R(1.5, 2.3), real: true, draw(q, u, o) { q.scale(Math.cos(o.t * s), 1); q.globalAlpha = Math.min(1, (1 - u) * 4); q.fillStyle = c; q.fillRect(-z, -z * 0.6, z * 2, z * 1.2); } }); } };
  const SIZED = { star: 1, ring: 1, wave: 1, crack: 1, guard: 1, jaws: 1 }, BITS = { spark: 1, puff: 1, plate: 1 };
  S.add = o => { if (!L) return raw.add(o); if (o.k === 'rays') return tier === 3 ? raw.add(o) : null; if (BITS[o.k] && Math.random() > L.n) return null; if (tier === 0 && (o.k === 'jaws' || (o.k === 'ring' && S.count > 60))) return null;
    return raw.add(SIZED[o.k] && o.s ? Object.assign({}, o, { s: o.s * L.size }) : o.k === 'word' && !o.big ? Object.assign({}, o, { s: (o.s || 1) * L.word }) : o); };
  S.burst = (x, y, s, col) => raw.burst(x, y, L ? s * L.size : s, col);
  S.sparks = (x, y, n, col, v) => raw.sparks(x, y, L ? some(n, L.n * (S.count > 140 ? 0.4 : 1)) : n, col, v);
  S.puffs = (x, y, n, col, big) => raw.puffs(x, y, L ? some(n, L.n * (S.count > 140 ? 0.4 : 1)) : n, col, big);
  S.kick = v => raw.kick(L ? Math.min(L.kmax, v * L.kick) : v);
  S.focus = (x, y, col, secs, zoom) => { if (!L || L.dark) raw.focus(x, y, col, secs, zoom); };

  /* ---- time ---- */
  let freeze = 0, slowT = 0, slowTo = 1, slowEase = 0.15, clock = 0;
  K.freeze = s => { freeze = Math.max(freeze, L ? Math.min(L.fmax, s * L.frz) : s); };
  K.slow = (secs, to) => { if (L) secs *= L.slow; if (secs < slowT || !secs) return; slowT = secs; slowTo = to === undefined ? 0.22 : to; };
  const bend = () => slowT > 0 ? slowTo + (1 - slowTo) * Math.max(0, 1 - slowT / slowEase) : 1;
  Object.defineProperty(K, 'clock', { get: () => clock }); Object.defineProperty(K, 'frozen', { get: () => freeze > 0 }); Object.defineProperty(K, 'slowed', { get: () => slowT > 0 });

  /* ---- big words, screen slice, cinema bars ---- */
  let hush = 0, slice = null, bars = 0, barsTo = 0;
  /* One big word at a time: a bigger moment replaces a smaller one, never the other way round. */
  let said = null; const small = {};
  K.shout = (w, x, y, col, s, life) => { const t = typeof tier === 'number' ? tier : 2, k = L ? L.shout : 1; if (!k) return; if (said && said.o.t < said.o.life * 0.8) { if (t < said.t) return; said.o.t = said.o.life; }
    if (t > 1) hush = 0.95; s = Math.max(k > 1 ? s : 0, Math.min(s * k, k > 1 ? 24 / w.length : 9)); life = (life || 1.05) * (t < 2 ? 0.7 : 1); const o = raw.add({ k: 'word', real: true, big: true, word: w, x, y: Math.max(y, S.ceiling * 0.86 + 70 * s), vy: t < 2 ? -50 : -14, life, col, s }); said = o && { o, t }; };
  /* Small words. An everyday one is not repeated for a while, and never talks over a big one. */
  K.word = (w, x, y, col, s) => { if (tier === 0) { if ((said && said.o.t < said.o.life) || clock - (small[w] || -9) < 2.5) return; small[w] = clock; } S.add({ k: 'word', word: w, x, y, vy: -90, life: 0.8, col, s: s || 1 }); };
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
<div id="pad" hidden><div class="move" id="move"><span data-k="left"><svg viewBox="0 0 48 48"><path d="M34 6 12 24 34 42Z"/></svg></span><span data-k="right"><svg viewBox="0 0 48 48"><path d="M14 6 36 24 14 42Z"/></svg></span></div><button data-k="heal" class="can">Oil <em id="cans">2</em></button><div class="acts"></div></div>
<div id="keys" hidden></div><main id="screen"></main>
<div id="turn" role="status"><b>Turn your phone sideways to play</b></div>`);

  /* One game runs by itself; the Adventure collects all three and runs them as one. */
  K.cores = {};
  K.buttons = [{ k: 'light', name: 'Light', key: 'A', codes: ['KeyA'] }, { k: 'block', name: 'Block', key: 'S', codes: ['KeyS'] }, { k: 'dodge', name: 'Dodge', key: 'D', codes: ['KeyD', 'Space'] }, { k: 'heavy', name: 'Heavy', key: 'Q', codes: ['KeyQ'] }, { k: 'ranged', name: 'Fire', key: 'F', codes: ['KeyF'] }]; // the same five in every game, always
  K.game = g => { K.cores[g.id] = g.rules; if (K.collect) K.collect.push(g); else { g.stages = g.stages.filter(s => !s.boss); K.run([g]); } }; // the row bosses live on the map only
  const localStorageHas = k => { try { return !!localStorage.getItem(k); } catch (e) { return true; } };
  K.run = (games, adv) => {
    let G = games[0];
    /* ---- saved settings ---- */
    const KEY = 'scrapasaurs.' + (adv ? adv.id : G.id); let save = { level: 'fighter', beaten: [], taught: {}, sound: true, music: true, best: {}, streak: 0 };
    try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
    if (!save || typeof save !== 'object') save = {}; if (!LEVELS[save.level]) save.level = 'rookie'; for (const n of ['taught', 'best', 'lessons', 'shown', 'ups']) if (save[n] && (typeof save[n] !== 'object' || Array.isArray(save[n]))) delete save[n]; if (!save.taught) save.taught = {}; if (!Array.isArray(save.beaten)) save.beaten = []; // a damaged save must never stop the game
    if (adv && !localStorageHas(KEY)) for (const old of ['scrapasaurs.v1', 'scrapasaurs.adventure']) try { const o = JSON.parse(localStorage.getItem(old)); if (!o) continue; if (LEVELS[o.level]) save.level = o.level; for (const n of ['sound', 'music']) if (typeof o[n] === 'boolean') save[n] = o[n]; for (const n of ['lessons', 'shown']) if (o[n] && typeof o[n] === 'object') save[n] = o[n]; } catch (e) {} // from before the items: only his settings come along; the old save stays where it is
    const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} if (adv && root.SSLogin) root.SSLogin.changed(); };
    Snd.on = save.sound; Snd.musicOn = save.music; K.store = store;
    if (adv) adv.fill(save); const lessons = () => adv ? (save.lessons[G.id] = save.lessons[G.id] || {}) : save.taught; K.save = { get taught() { return lessons(); }, get beaten() { return save.beaten; } };
    let mode = 'title', paused = false, f = null, endT = 0, last = 0, acc = 0, tip = null, tipT = 0, lesson = null, taughtAt = -9, stage = G.stages[0].id;

    /* ---- the play log: how each fight went and what he wore. No names. It stays on this device, and with a login it also goes online (see log.html and cloud/cloud.js). v = the version of the game ---- */
    const LOG = 'scrapasaurs.log', VERSION = +((document.querySelector('script[src*="kit.js"]') || {}).src || '').split('v=')[1] || 0; let rec = null;
    const logStart = () => { logEnd('left'); rec = { when: new Date().toISOString().slice(0, 16), level: save.level, game: G.id, fight: stage, touch: K.touch ? 1 : 0, hit: {}, press: {}, count: {}, timing: [], v: VERSION, k: Date.now().toString(36).padStart(8, '0') + '-' + Math.random().toString(36).slice(2, 6).padEnd(4, '0') }; if (adv) Object.assign(rec, adv.wearing(save)); if (adv && root.SSLogin && root.SSLogin.me) rec.by = root.SSLogin.me.who || root.SSLogin.me.id; };
    const logEvent = e => { if (!rec) return; const n = (o, k) => { o[k] = (o[k] || 0) + 1; }; if (e.type === 'hurt') n(rec.hit, f.r ? (f.r.blow ? f.r.blow.m : f.r.mv ? f.r.mv.id : '?') : f.by || '?'); else if (['perfect', 'dodged', 'blocked', 'healed'].includes(e.type)) n(rec.count, e.type); else if (e.ender && ['hit', 'bite', 'smash'].includes(e.type)) n(rec.count, e.ender); };
    const logPress = k => { if (!rec) return; rec.press[k] = (rec.press[k] || 0) + 1; if ((k === 'block' || k === 'dodge') && f.r && f.r.state === 'wind' && rec.timing.length < 60) { const l = f.r.dur - f.r.t; if (l < 0.8) rec.timing.push([k[0], (f.r.blow || f.r.mv || {}).red ? 'red' : 'yellow', Math.round(l * 1000)]); } }; // how long before the blow landed, in milliseconds
    function logEnd(how) { if (!rec) return; const q = rec; rec = null; if (!f || f.t < 1) return; q.end = how; q.secs = Math.round(f.t); q.health = Math.round(Math.max(0, f.p.hp) / f.p.max * 100); try { let a = JSON.parse(localStorage.getItem(LOG)); if (!Array.isArray(a)) a = []; a.push(q); localStorage.setItem(LOG, JSON.stringify(a.slice(-300))); } catch (e) {} if (q.by && root.SSLogin) root.SSLogin.logged(); }
    addEventListener('pagehide', () => logEnd('left'));

    /* ---- input ---- */
    const held = {}, tapped = {}, points = new Map(); let padKeys, KEYS;
    function use(g) { // switch to one of the games: its scenery, arena and buttons
      G = g; Object.assign(S.SKIES, G.sky); D.ARENA = G.arena; for (const k in held) held[k] = false; padKeys = ['left', 'right', ...G.buttons.map(b => b.k), 'heal']; KEYS = { ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'heal' }; for (const b of G.buttons) for (const c of b.codes) KEYS[c] = b.k;
      document.querySelector('.acts').innerHTML = G.buttons.map(b => `<button data-k="${b.k}" class="${b.k}">${SSIcons.face(b.k, b.name, b.pic)}</button>`).join('');
    }
    use(G); if (adv) K.app = { save, store, map: () => title(), get mode() { return mode; } };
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
    for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => { if (!(e.target.closest && e.target.closest('input,.keepsake'))) e.preventDefault(); });
    function keyAt(e, was) {
      if (was === undefined || was === 'left' || was === 'right') { const r = $('move').getBoundingClientRect(); if (was || (e.clientX < r.right + 30 && e.clientY > r.top - 10)) return e.clientX < r.left + r.width / 2 ? 'left' : 'right'; }
      if (was) return was; const b = e.target.closest && e.target.closest('#pad button'); return b ? b.dataset.k : null;
    }
    const down = e => { Snd.init(); if (!fighting()) return; if (e.pointerType === 'touch' && !K.touch) { K.touch = true; layout(); } if (!K.touch) return; const k = keyAt(e); if (k) { e.preventDefault(); points.set(e.pointerId, k); tapped[k] = true; sync(); } };
    $('pad').addEventListener('pointerdown', down); $('stage').addEventListener('pointerdown', down);
    addEventListener('pointermove', e => { const w = points.get(e.pointerId); if (w) { const k = keyAt(e, w); if (k !== w) { points.set(e.pointerId, k); sync(); } } });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { Snd.init(); if (points.delete(e.pointerId)) sync(); });

    /* ---- screens ---- */
    const act = (go, v) => { if (ACT[go]) return ACT[go](v); const h = adv.act(go, v, save, mode); store(); if (h === 'title') title(); else if (h) show(h); }; // the crates and the Workshop have buttons of their own
    function show(html) {
      const s = $('screen'); s.innerHTML = html; s.scrollTop = 0;
      s.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { Snd.init(); Snd.play('click'); act(b.dataset.go, b.dataset.v); });
      if (!K.touch) { const b = s.querySelector('input') || s.querySelector('.go'); if (b) b.focus({ preventScroll: true }); }
    }
    K.show = show;
    function layout() {
      const on = mode === 'fight' && !f.over && !paused; $('hud').hidden = mode !== 'fight'; $('pad').hidden = !(on && K.touch); $('keys').hidden = !(on && !K.touch);
      $('keys').innerHTML = [['← →', 'Move'], ...G.buttons.map(b => [b.key, b.name, b.k]), ['W', 'Oil <em id="kcans">2</em>', 'heal']].map(([k, n, id]) => `<span ${id ? `id="k_${id}" class="${{ light: 'atk', heavy: 'atk2', block: 'blk', dodge: 'ddg', ranged: 'sht', heal: '' }[id]}"` : ''}><kbd>${k}</kbd>${n}</span>`).join('');
    }
    const sounds = () => `<button data-go="sound">Sounds ${save.sound ? 'on' : 'off'}</button><button data-go="tunes">Music ${save.music ? 'on' : 'off'}</button>`;
    const seg = (go, list, cur) => `<div class="seg">${list.map(([k, n, ok]) => `<button data-go="${go}" data-v="${k}" ${ok === false ? 'disabled' : ''} aria-pressed="${k === cur}">${n}</button>`).join('')}</div>`;
    const btn = k => { const b = G.buttons.find(q => q.k === k); return `<b class="chip lit ${k}">${K.touch ? SSIcons.svg(b.pic || k) : `<kbd>${b.key}</kbd>`}${b.name}</b>`; };
    const open = () => true; // every fight is open from the start
    /* A page that stays open for days would keep the old game: back on the map he looks for a newer one, and if there is one, the page loads again. Progress is already saved by then. */
    let asked = -1e9; const fresh = () => {
      if (!adv || !VERSION || !/^http/.test(location.protocol) || Date.now() - asked < 120000) return; asked = Date.now(); const here = location.pathname;
      fetch(here + '?look=' + asked, { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => { const v = +(/kit\.js\?v=(\d+)/.exec(t) || [])[1] || 0; let seen = 0; try { seen = +sessionStorage.getItem('scrapasaurs.v'); } catch (e) { return; }
        if (v <= VERSION || seen >= v) return; return fetch(here, { cache: 'reload' }).then(r => r.text()).then(q => { if (!q.includes('kit.js?v=' + v) || mode !== 'title' || !document.querySelector('#screen .toshop')) return; sessionStorage.setItem('scrapasaurs.v', v); store(); location.reload(); }); }).catch(() => {});
    };
    addEventListener('visibilitychange', () => { if (!document.hidden && mode === 'title') fresh(); });
    function title() {
      logEnd('left'); mode = 'title'; paused = false; f = null; S.clear(); fx = []; barsTo = 0; layout(); Snd.music(G.titleMusic || 'title'); G.enter && G.enter();
      if (adv) { show(adv.map(save, { sounds, seg, LEVELS })); adv.paint($('screen'), save); if (root.SSLogin) root.SSLogin.onMap(); fresh(); return; }
      show(`<div class="vtitle"><div><h1>${G.title}</h1><p class="sub">${G.sub}</p></div><div class="card2"><div class="hows">${G.how.map(([ks, t]) => `<div>${ks.map(btn).join('')}<span>${t}</span></div>`).join('')}</div>
        <div class="row">${G.stages.length > 1 ? seg('stage', G.stages.filter(s => !s.cloud).map((s, i) => [s.id, open(i) ? s.name : '?', open(i)]), stage) : ''}${seg('level', Object.entries(LEVELS).map(([k, l]) => [k, l.name]), save.level)}</div>
        <div class="row"><button class="go" data-go="fight">Play</button>${sounds()}<a class="btn" href="../">All versions</a></div></div></div>`);
    }
    function pause() { if (mode !== 'fight' || f.over) return; paused = true; Snd.stop('wind'); letGo(); layout(); show(`<div class="pop"><div class="box"><h2>Paused</h2><div class="row"><button class="go" data-go="resume">Keep fighting</button><button data-go="title">Leave</button>${sounds()}</div></div></div>`); }
    function resume() { paused = false; $('screen').innerHTML = ''; if (document.activeElement) document.activeElement.blur(); letGo(); layout(); }
    let step = 0, how = '';
    function start(id) {
      if (adv) { if (id !== undefined) step = +id; if (!adv.steps[step] || !adv.isOpen(save, step)) return title(); const s = adv.steps[step], g = games.find(q => q.id === s.game); use(g); id = s.stage; if (!save.shown[g.id]) { save.shown[g.id] = 1; store(); mode = 'title'; layout(); show(`<div class="pop"><div class="box"><h2>${s.name}</h2><div class="hows">${G.how.map(([ks, t]) => `<div>${ks.map(btn).join('')}<span>${t}</span></div>`).join('')}</div><button class="go" data-go="fight">Go!</button></div></div>`); return; } }
      if (id) stage = id; S.floorAt = 0; S.clear(); fx = []; slice = null; letGo(); T.reset(); goldAt = -9; said = null; paused = false; mode = 'fight'; freeze = slowT = acc = endT = 0; barsTo = 0; lesson = null; tip = null; $('tip').hidden = true; S.floorAt = 0; S.free = false;
      logStart(); f = K.f = G.create(stage, adv ? adv.level(LEVELS[save.level], save, step) : LEVELS[save.level], (Date.now() % 1e9) | 0); $('screen').innerHTML = ''; if (document.activeElement) document.activeElement.blur();
      $('hud').innerHTML = G.hudHTML(f) + ''; $('hud').querySelector('.side').insertAdjacentHTML('afterend', '<button id="pause" aria-label="Pause">II</button>'); $('pause').onclick = () => pause(); bar = {};
      layout(); Snd.heat(0); { const m = G.stages.find(s => s.id === stage); Snd.music(m.music); K.pace = m.tempo || 1; Snd.tempo(K.pace); } G.start(f); if (adv) K.say(adv.intro(save, step), 'yellow', 2.4);
    }
    function result() {
      logEnd(f.over); mode = 'result'; layout(); const win = f.over === 'win', i = G.stages.findIndex(s => s.id === stage), next = G.stages.filter(s => !s.cloud)[i + 1], secs = Math.round(f.t), r = G.result(f, win); if (adv) { save.streak = win ? 0 : (save.streak || 0) + 1; const html = adv.result(save, step, win, r, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`); store(); show(html); return; }
      const isNew = win && !save.beaten.includes(stage);
      if (win && isNew) save.beaten.push(stage); save.streak = win ? 0 : (save.streak || 0) + 1; store();
      show(`<div class="pop"><div class="box"><h2>${r.title}</h2>${r.lines.map(t => `<p>${t}</p>`).join('')}<div class="tally">${(r.tally || []).map(([n, v]) => `<div><b>${v}</b>${n}</div>`).join('')}<div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>time</div></div>
        <div class="row">${win && next ? `<button class="go" data-go="fight" data-v="${next.id}">Next: ${next.name}</button><button data-go="fight">Again</button>` : `<button class="go" data-go="fight">${win ? 'Again' : 'Rematch'}</button>`}<button data-go="title">Menu</button></div>
        ${!win && save.streak >= 3 && lower(save.level) ? `<button data-go="easier">Try ${LEVELS[lower(save.level)].name}, it is slower</button>` : ''}</div></div>`);
    }
    const ACT = { page(v) { save.page = +v; title(); }, over() { adv.over(save); store(); title(); }, title, resume, fight: start, stage(v) { stage = v; title(); }, level(v) { if (v !== save.level) save.page = undefined; save.streak = 0; save.level = v; if (adv) adv.fill(save); store(); title(); }, easier() { save.level = lower(save.level) || save.level; save.streak = 0; store(); title(); /* another level is another game: he sees its map first */ },
      sound() { save.sound = !save.sound; Snd.on = save.sound; store(); paused ? pause() : title(); }, tunes() { save.music = !save.music; Snd.musicOn = save.music; store(); paused ? pause() : title(); } };

    /* ---- messages and first-time lessons ---- */
    K.say = (text, cls, secs) => { tip = text; tipT = secs; const t = $('tip'); t.textContent = text; t.className = cls || ''; t.hidden = false; };
    K.unsay = () => { tip = null; $('tip').hidden = true; };
    K.key = k => { const b = G.buttons.find(q => q.k === k); return K.touch ? b.name : b.key; };
    /* Time almost stops until he presses the right button. */
    K.lesson = (id, k, text, cls) => { if (lessons()[id] || lesson || clock - taughtAt < 4) return; const p = f.p; if (!(p.state === 'idle' || (p.state === 'block' && k !== 'block')) || Object.values(p.buf).some(v => v > 0)) return; /* only when he is free to press it */ lesson = { id, k, t: 0 }; K.say(text, cls, 9); };
    /* The end of a combo: huge, and it says how much it did. */
    K.ender = (e, x, y, z, msg) => {
      const p = f.p, slam = e.ender === 'slam', d = p.dir, col = slam ? '#FF7A2E' : '#FFD23F', a = { real: true, x, y }, top = p.size ? -330 * z - 90 : Math.min(-430, y - 260);
      S.focus(x, y, col, slam ? 0.85 : 0.6, slam ? 0.24 : 0.15); K.freeze(slam ? 0.24 : 0.16); K.slow(slam ? 0.45 : 0.25, 0.22); S.kick(slam ? 40 : 24);
      S.add(Object.assign({ k: 'rays', under: true, life: slam ? 0.8 : 0.55, s: (slam ? 980 : 640) * z, col, r: Math.random() * 6 }, a)); S.burst(x, y, (slam ? 330 : 220) * z, '#FFFFFF'); S.burst(x, y, (slam ? 240 : 155) * z, col); S.add({ k: 'ring', x, y, life: 0.5, s: (slam ? 760 : 460) * z }); S.sparks(x, y, slam ? 60 : 36, col, slam ? 2000 : 1500);
      if (slam) {
        S.add(Object.assign({ k: 'slash', life: 0.5, s: 330 * z, col, dir: d }, a, { x: x - d * 60 * z })); S.add({ k: 'crack', real: true, x, y: 8, life: 1.5, s: 640 * z, col: '#FFB03A' }); for (const q of [1, 1.6]) S.add({ k: 'wave', x, y: 4, life: 0.45 * q, s: 620 * z * q }); S.puffs(x, -10, 26, '#C9B99A', 2 * z);
        for (let i = 0; i < 16; i++) S.add({ k: 'plate', x: x + (Math.random() - 0.5) * 520 * z, y: -10, vx: (Math.random() - 0.5) * 1100, vy: -700 - Math.random() * 1000, g: 2500, vr: (Math.random() - 0.5) * 24, life: 1.2, s: 12 + Math.random() * 20, col: i % 3 ? '#5F6870' : '#C97B3A' });
        const own = SSGearShow.slam(K.f, x, y, z); if (!own) Snd.play('smash'); Snd.play('hit3', { vol: 0.8 }); K.shout(own || 'SCRAP SLAM!', S.cam.x, top, '#FF9A3C', 1.55);
      } else { const own = SSGearShow.triple(K.f, x, y, z); if (!own) S.add(Object.assign({ k: 'jaws', life: 0.55, s: 1.15 * z, col: '#1F8A8C', dir: d }, a)); Snd.play('hit3'); Snd.play('hit2', { rate: 0.8 }); K.shout(own || 'TRIPLE BITE!', S.cam.x, top, '#FFE27A', 1.4); }
      if (msg) S.add({ k: 'word', real: true, word: msg, x: x + d * 60, y: Math.min(y + 40, -120), vy: -70, life: 1.3, col: '#FFFFFF', s: slam ? 1.9 : 1.4 });
    };
    /* Oil cans look and sound the same in every game. */
    const oil = e => { const p = f.p;
      if (e.type === 'link') { linkPop = 1; Snd.play('hit1', { rate: 1 + e.n * 0.35, vol: 0.5 }); }
      else if (e.type === 'drink') Snd.play('drink');
      else if (e.type === 'healed') { Snd.play('heal'); S.add({ k: 'ring', x: p.x, y: -170, life: 0.5, s: 420 }); S.sparks(p.x, -200, 22, '#8FD0CE', 900); K.word('+' + e.n, p.x, -380, '#8FD0CE', 1.2); }
      else if (e.type === 'noDrink') { Snd.play('blocked', { vol: 0.35 }); K.word(e.why === 'none' ? 'No oil left' : 'Health is full', p.x, -390, '#C9D3D7', 0.8); }
      else return false; return true; };
    K.teach = (id, text, cls, secs) => { if (lessons()[id]) return; lessons()[id] = 1; store(); K.say(text, cls, secs || 2.6); };
    let bar = {};
    K.bar = (sel, v, dt) => { v = Math.max(0, Math.min(1, v)); const b = bar[sel] || (bar[sel] = { fill: document.querySelector(sel + ' .fill'), trail: document.querySelector(sel + ' .trail'), v: 1 }); b.v += (v - b.v) * (1 - Math.exp(-(b.v > v ? 2.4 : 20) * dt)); if (b.fill) b.fill.style.transform = `scaleX(${v})`; if (b.trail) b.trail.style.transform = `scaleX(${b.v})`; };

    /* ---- main loop ---- */
    const upright = matchMedia('(max-width: 600px) and (orientation: portrait)');
    function frame(now) { const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; requestAnimationFrame(frame); tick(dt); }
    function tick(dt) {
      if (paused || (upright.matches && mode === 'fight')) return;
      clock += dt; S.clock(dt); hush = Math.max(0, hush - dt); $('tip').style.visibility = hush && !lesson ? 'hidden' : '';
      if (mode === 'title') { K.time += dt; (adv || G).drawTitle(dt, save); post(dt); return; }
      let run = dt; if (freeze > 0) { freeze -= dt; run = 0; } else slowT = Math.max(0, slowT - dt);
      if (lesson) { // time waits for him, but any button works
        lesson.t += dt; const hit = held[lesson.k] || tapped[lesson.k], any = hit || tapped.heal || G.buttons.some(b => tapped[b.k]); if (any || lesson.t > 4) { const L = lessons(); L['n_' + lesson.id] = (L['n_' + lesson.id] || 0) + 1; if (hit || L['n_' + lesson.id] > 2) L[lesson.id] = 1; store(); lesson = null; taughtAt = clock; tipT = 0; } }
      run *= bend() * (lesson ? 0.03 : 1); K.time += run || dt * 0.15; acc += run;
      while (acc >= DT) { acc -= DT; const inp = {}; if (tapped.ranged && G.power(f) < 1 && !(f.p.ramp > 0)) { Snd.play('blocked', { vol: 0.35 }); K.word('Not hot yet', f.p.x, -390, '#C9D3D7', 0.8); } for (const k of padKeys) { inp[k] = !!(held[k] || tapped[k]); if (tapped[k] && k !== 'left' && k !== 'right') logPress(k); tapped[k] = false; } G.step(f, inp); if (f.events.length) { const ev = f.events.splice(0); for (const e of ev) logEvent(e); for (const e of ev) { tier = T.of(e, f, clock, G.elite && G.elite(e)); L = T.LOOK[tier]; if (L.gold) gold(); if (!oil(e) && !SSGearShow.event(e, f)) G.event(e, f); tier = L = null; } } if (freeze > 0) { acc = 0; break; } }
      if (f.over && mode === 'fight' && !endT) { if (adv) { adv.note(save, step, f); store(); } endT = G.endTime || 3; layout(); K.unsay(); Snd.music(null); const w = f.over === 'win'; setTimeout(() => Snd.jingle(w ? ((adv ? adv.all(save) || adv.steps[step].boss : stage === G.stages[G.stages.length - 1].id) ? 'cup' : 'win') : 'lose'), 1000); }
      K.run = run; K.real = dt; G.draw(run || dt * 0.1, dt, f); post(dt); if (mode === 'fight') { G.hud(dt, f); const two = !lesson && !f.over && f.p.link === 2; if (two && f.p.linkT > 0.3) K.lesson('combo', 'heavy', `Two hits! Now ${K.key('heavy')} for a SCRAP SLAM`, 'yellow'); const now = lesson ? lesson.k : G.glow && !f.over ? G.glow(f) : null, v = Math.min(1, G.power(f)), full = v >= 1, rb = document.querySelector('#pad .ranged'), kr = $('k_ranged'); rb.style.background = `conic-gradient(#FF9A3C ${v * 360}deg, #C9D3D7 0)`; rb.classList.toggle('ready', full); if (kr) { kr.classList.toggle('ready', full); kr.style.opacity = full ? 1 : 0.45; } const c = f.p.cans, low = c > 0 && !f.over && f.p.hp < f.p.max * 0.4, cb = document.querySelector('#pad .can'), kh = $('k_heal'); $('cans').textContent = c; cb.classList.toggle('off', !c); cb.classList.toggle('glow', low); if (kh) { $('kcans').textContent = c; kh.classList.toggle('ready', low); kh.style.opacity = c ? 1 : 0.45; } if (low) K.teach('oil', `Low health! Step away and ${K.touch ? 'tap Oil' : 'press W'} to drink`, 'red', 3); if (full) K.teach('fire', `Fire is ready! Press ${K.key('ranged')}`, 'yellow', 2.6); for (const k of ['left', 'right']) document.querySelector(`#pad [data-k=${k}]`).classList.toggle('glow', now === k); for (const b of G.buttons) { const el = document.querySelector('.acts .' + b.k); if (el) el.classList.toggle('glow', now === b.k || (two && (b.k === 'light' || b.k === 'heavy'))); const kk = $('k_' + b.k); if (kk && b.k !== 'ranged') kk.classList.toggle('ready', now === b.k || (two && (b.k === 'light' || b.k === 'heavy'))); } }
      if (tip && !hush && (tipT -= dt) <= 0) K.unsay();
      if (mode === 'fight' && f.over && (endT -= dt) <= 0.0001) result();
    }
    root.VGame = { tick, held, start, ACT, act, get f() { return f; }, get mode() { return mode; }, save, get lesson() { return lesson; } };
    title(); requestAnimationFrame(frame);
  };
  root.Kit = K;
})(window);
