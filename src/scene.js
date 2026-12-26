/* Draws the arena, camera, effects and fighters. */
(function (root) {
  const D = root.SSData, C = root.SSCore, Art = root.SSArt, INK = '#23272E';
  const cv = document.getElementById('stage'), ctx = cv.getContext('2d', { alpha: false });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, dpr = 1;
  const SKIES = {
    spike: { sky: '#BCD8DC', glow: '#D9E8DF', sun: '#F7E3A1', far: '#9DBCC1', crane: '#86A7AD', near: '#7597A0', junk: '#5F8089', floor: '#4C555D', line: '#3E464D' },
    grape: { sky: '#EBB98A', glow: '#F6DBA6', sun: '#FFF0BF', far: '#C98F78', crane: '#A9746B', near: '#8E5F63', junk: '#744C54', floor: '#4A434C', line: '#3B353E' },
    boss: { sky: '#3E2C46', glow: '#A84A35', sun: '#F0813F', far: '#5E3547', crane: '#4A2C40', near: '#372536', junk: '#2A1D2B', floor: '#3A343B', line: '#2C272D' },
  };
  const rnd = C.rng(42);
  function ridge(step, base, amp) { let s = 'M-200 0'; for (let x = -200; x <= 4200; x += step) s += ` L${x + (rnd() - 0.5) * step * 0.5} ${-(base + rnd() * amp)}`; return new Path2D(s + ' L4200 0Z'); }
  const FAR = ridge(95, 130, 170), NEAR = ridge(75, 50, 95);
  const junk = []; for (let x = -100; x < 3600; x += 150 + rnd() * 190) junk.push({ x, k: Math.floor(rnd() * 4), s: 0.8 + rnd() * 0.7 });

  function resize() {
    dpr = Math.min(2, root.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  addEventListener('resize', resize); resize();

  /* ---- effects ---- */
  let fx = [], shake = 0;
  const add = o => { if (fx.length >= 260) return null; const p = Object.assign({ t: 0, vx: 0, vy: 0, g: 0, r: 0, vr: 0 }, o); fx.push(p); return p; };
  /* Make room for a big moment: the small stuff fades right away. */
  const hush = () => { for (const p of fx) if (['spark', 'puff', 'plate', 'star', 'ring', 'word'].includes(p.k) && !p.big) p.t = Math.max(p.t, p.life * 0.72); };
  const R = (a, b) => a + Math.random() * (b - a);
  function sparks(x, y, n, col, v) { for (let i = 0; i < n; i++) { const a = R(0, 6.28), s = R(0.3, 1) * (v || 700); add({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 150, g: 1500, life: R(0.2, 0.5), col, s: R(5, 11) }); } }
  function puffs(x, y, n, col, big) { for (let i = 0; i < n; i++) add({ k: 'puff', x: x + R(-40, 40), y: y + R(-10, 10), vx: R(-180, 180), vy: R(-190, -20), life: R(0.35, 0.8), col, s: R(16, 34) * (big || 1) }); }
  function burst(x, y, s, col) { add({ k: 'star', x, y, life: 0.2, s, col: col || '#FFE27A', r: R(-0.4, 0.4) }); }
  function kick(v) { if (!calm.matches) shake = Math.max(shake, v); }
  const STAR = new Path2D((() => { let s = ''; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.2832, q = i % 2 ? 0.58 : 0.88 + (i % 4 ? 0.12 : 0); s += (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(3) + ' ' + (Math.sin(a) * q).toFixed(3); } return s + 'Z'; })());

  /* ---- the big moments: combo enders, perfect blocks and perfect dodges ----
     These run on real time, so they still move while the fight is frozen or slowed. */
  let look = null, punch = 0, real = 0;
  /* Darken the arena behind the robots, with speed lines rushing in to one spot. */
  function focus(x, y, col, secs, zoom) { look = { x, y, col, t: 0, life: secs, seed: Math.random() * 9 }; punch = calm.matches ? 0 : zoom || 0; }
  function clock(dt) { real = dt; punch *= Math.exp(-5.5 * dt); if (look && (look.t += dt) >= look.life) look = null; }
  function drawFocus(cx, k, gy) {
    if (!look) return; const u = look.t / look.life, a = Math.min(1, (1 - u) * 1.8);
    ctx.save(); ctx.globalAlpha = 0.62 * a; ctx.fillStyle = '#12161F'; ctx.fillRect(-9, -9, W + 18, H + 18);
    if (!calm.matches) {
      ctx.translate(W / 2 + (look.x - cx) * k, gy + look.y * k); ctx.fillStyle = look.col; ctx.globalAlpha = 0.48 * a; ctx.beginPath(); const far = Math.hypot(W, H);
      for (let i = 0; i < 40; i++) { const h = Math.sin(i * 91.7 + look.seed) * 0.5 + 0.5, an = i / 40 * 6.2832 + h * 0.12, w = 0.008 + h * 0.022, n = (250 + h * 190 + u * 260) * k; ctx.moveTo(Math.cos(an) * n, Math.sin(an) * n); ctx.lineTo(Math.cos(an - w) * far, Math.sin(an - w) * far); ctx.lineTo(Math.cos(an + w) * far, Math.sin(an + w) * far); }
      ctx.fill();
    }
    ctx.restore();
  }
  const out = u => 1 - Math.pow(1 - Math.min(1, u), 3);
  const SHIELD = new Path2D('M0 -120 L104 -82 Q104 66 0 130 Q-104 66 -104 -82 Z');
  const MOMENTS = {
    /* Giant jaws snap shut on the rival. */
    jaws(p, u) {
      const shut = u < 0.16 ? 1 - Math.pow(u / 0.16, 2) : 0, gap = 170 * shut - (u < 0.16 ? 0 : 12 * Math.sin(Math.min(1, (u - 0.16) * 8) * 3.14)); ctx.globalAlpha = u > 0.62 ? (1 - u) / 0.38 : 1; ctx.scale(p.s * p.dir, p.s); ctx.lineJoin = 'round';
      for (const q of [-1, 1]) { ctx.save(); ctx.scale(1, q); ctx.translate(0, gap + 4); ctx.rotate(0.35 * shut);
        ctx.beginPath(); for (let i = 0; i < 6; i++) { const x = -135 + i * 50, l = 50 + (i % 2) * 14 + (i > 3 ? 16 : 0); ctx.moveTo(x - 27, 58); ctx.lineTo(x + (q > 0 ? 6 : -6), 58 - l); ctx.lineTo(x + 27, 58); ctx.closePath(); } ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-176, 54); ctx.lineTo(146, 54); ctx.quadraticCurveTo(152, 104, 96, 108); ctx.lineTo(-120, 116); ctx.quadraticCurveTo(-176, 112, -176, 54); ctx.closePath(); ctx.fillStyle = p.col; ctx.stroke(); ctx.fill(); ctx.restore(); }
    },
    /* A thick crescent swung from above. */
    slash(p, u) {
      const a = out(u * 3.2), w = 78 * (1 - Math.max(0, u - 0.2) / 0.8); ctx.scale(p.dir, 1); ctx.rotate(p.r0 || 0);
      for (const [c, z] of [[INK, 13], [p.col, 0], ['#FFFFFF', -w * 0.3]]) { const n = Math.max(1, w + z); ctx.fillStyle = c; ctx.beginPath(); const b0 = -2.5, b1 = b0 + 3 * a; ctx.arc(0, 0, p.s + n * 0.35, b0, b1); ctx.ellipse(-n * 0.35, 0, Math.max(1, p.s - n * 0.55), Math.max(1, p.s - n * 0.55), 0, b1, b0, true); ctx.closePath(); ctx.fill(); }
    },
    /* Long spikes of light. */
    rays(p, u) {
      const g = out(u * 2.4), w = 1 - u; ctx.rotate(p.r); ctx.fillStyle = p.col; ctx.globalAlpha = Math.min(1, w * 1.6); ctx.beginPath();
      for (let i = 0; i < 12; i++) { const a = i * 0.5236, l = p.s * (i % 2 ? 0.62 : 1) * g, b = 0.085 * w; ctx.moveTo(Math.cos(a) * l, Math.sin(a) * l); ctx.lineTo(Math.cos(a + 1.57) * p.s * b, Math.sin(a + 1.57) * p.s * b); ctx.lineTo(-Math.cos(a + 1.57) * p.s * b, -Math.sin(a + 1.57) * p.s * b); ctx.closePath(); } ctx.fill();
    },
    /* The ground splits open. */
    crack(p, u) {
      const g = out(u * 9); ctx.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [c, w] of [[INK, 17], [p.col, 7]]) { ctx.strokeStyle = c; ctx.lineWidth = w * (1 - u * 0.5); ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = -0.12 + i / 8 * 3.38, l = p.s * (0.65 + ((i * 7) % 5) / 9) * g; let x = 0, y = 0; ctx.moveTo(0, 0); for (let j = 1; j < 5; j++) { const q = j / 4; x = Math.cos(a) * l * q + Math.sin(i * 5 + j * 9) * 20; y = Math.max(2, Math.sin(a) * l * q * 0.27 + Math.cos(i * 3 + j * 7) * 9 * q); ctx.lineTo(x, y); } } ctx.stroke(); }
    },
    /* A shield of light bursts forward. */
    guard(p, u) {
      const s = p.s * (0.75 + out(u * 3) * 0.75); ctx.globalAlpha = Math.min(1, (1 - u) * 1.7); ctx.scale(s * p.dir * 0.72, s); ctx.lineJoin = 'round';
      ctx.fillStyle = 'rgba(143,232,228,.45)'; ctx.fill(SHIELD); for (const [c, w] of [[INK, 34], ['#8FE8E4', 22], ['#FFFFFF', 9]]) { ctx.strokeStyle = c; ctx.lineWidth = w * (1 - u * 0.6); ctx.stroke(SHIELD); }
    },
    /* A coloured copy of a robot, left behind as it moves. */
    ghost(p, u) { ctx.scale(p.dir, 1); if (p.roll) { ctx.translate(0, -120); ctx.rotate(p.roll); ctx.scale(0.82, 0.82); ctx.translate(0, 130); } ctx.globalAlpha = 0.5 * (1 - u); Art.draw(ctx, p.bot, { tint: p.col }); },
  };
  function ghost(g, x, dir, roll, col, life) { add({ k: 'ghost', real: true, under: true, x, y: 0, dir, roll, col, life: life || 0.45, bot: Object.assign({}, g, { cur: Object.assign({}, g.cur) }) }); }

  /* Big cartoon explosion: the robot flies apart into its own pieces. */
  function explode(g, x, dir) {
    const mid = -g.h * 0.45;
    add({ k: 'star', x, y: mid, life: 0.5, s: g.h * 1.15, col: '#FFFFFF' }); add({ k: 'star', x, y: mid, life: 0.7, s: g.h * 0.95, col: '#F2B632', r: 0.3 }); add({ k: 'star', x, y: mid, life: 0.85, s: g.h * 0.6, col: '#F0694F', r: 0.7 });
    add({ k: 'ring', x, y: mid, life: 0.6, s: g.h * 1.9 });
    for (const q of g.parts) add({ k: 'part', bot: g, part: q.n, cx: q.v[0], cy: q.v[1], x: x + q.v[0] * dir, y: q.v[1], dir, vx: R(-750, 750), vy: R(-1500, -600), g: 2100, vr: R(-9, 9), life: 4, bounce: 2 });
    puffs(x, mid, 26, '#5F6870', 2.4); puffs(x, mid, 16, '#F0813F', 1.8); sparks(x, mid, 40, '#FFE27A', 1500); kick(34);
  }

  function drawFx(sim, under) {
    for (const p of fx) {
      if (!p.under !== !under) continue;
      const dt = p.real ? real : sim; p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      const u = p.t / p.life; if (u >= 1) continue;
      ctx.save(); ctx.translate(p.x, p.y);
      if (MOMENTS[p.k]) MOMENTS[p.k](p, u);
      else if (p.k === 'part') {
        if (p.y > -20 && p.vy > 0) { p.y = -20; if (p.bounce-- > 0) { p.vy *= -0.42; p.vx *= 0.6; p.vr *= 0.5; } else { p.vy = p.vx = p.vr = p.g = 0; } }
        ctx.scale(p.dir, 1); ctx.rotate(p.r); ctx.translate(-p.cx, -p.cy); Art.draw(ctx, p.bot, { only: p.part });
      } else if (p.k === 'plate') { if (p.y > -8 && p.vy > 0) { p.y = -8; p.vy *= -0.4; p.vx *= 0.6; p.vr *= 0.5; } ctx.rotate(p.r); ctx.globalAlpha = u > 0.8 ? (1 - u) * 5 : 1; ctx.fillStyle = p.col; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.fillRect(-p.s, -p.s * 0.6, p.s * 2, p.s * 1.2); ctx.strokeRect(-p.s, -p.s * 0.6, p.s * 2, p.s * 1.2);
      } else if (p.k === 'spark') { ctx.rotate(Math.atan2(p.vy, p.vx)); ctx.fillStyle = p.col; const l = p.s * 2.6 * (1 - u); ctx.fillRect(-l, -p.s * 0.25, l * 2, p.s * 0.5 + 1); }
      else if (p.k === 'puff') { ctx.globalAlpha = 1 - u * u; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(0, 0, p.s * (0.6 + u), 0, 7); ctx.fill(); }
      else if (p.k === 'ring') { ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#FFF6DC'; ctx.lineWidth = 26 * (1 - u) + 2; ctx.beginPath(); ctx.arc(0, 0, p.s * Math.sqrt(u), 0, 7); ctx.stroke(); }
      else if (p.k === 'wave') { ctx.globalAlpha = 1 - u; ctx.fillStyle = '#FFF6DC'; const w = 60 + p.s * u; ctx.beginPath(); ctx.ellipse(0, 0, w, 20 * (1 - u) + 3, 0, 0, 7); ctx.fill(); }
      else if (p.k === 'star') { const s = p.s * (u < 0.25 ? 0.5 + u * 2 : 1 - (u - 0.25) * 0.6); ctx.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; ctx.rotate(p.r); ctx.scale(s, s); ctx.fillStyle = p.col; ctx.fill(STAR); ctx.lineWidth = 6 / s; ctx.strokeStyle = INK; ctx.stroke(STAR); }
      else if (p.k === 'word') { const s = (p.big ? (u < 0.09 ? 0.4 + u * 11 : 1 + 0.39 * Math.max(0, 1 - (u - 0.09) * 11)) : Math.min(1, u * 7)) * (p.s || 1); ctx.scale(s, s); if (p.big) ctx.rotate(-0.07); ctx.globalAlpha = u > 0.75 ? (1 - u) * 4 : 1; ctx.font = '400 54px Bowlby, Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.strokeText(p.word, 0, 0); ctx.fillStyle = p.col; ctx.fillText(p.word, 0, 0); }
      ctx.restore();
    }
    fx = fx.filter(p => p.t < p.life);
  }

  /* ---- arena ---- */
  function layer(k, cx, par, gy, draw) { ctx.save(); ctx.translate(W / 2 - cx * k * par, gy); ctx.scale(k, k); draw(); ctx.restore(); }
  function backdrop(pal, cam, k, gy, t) {
    const g = ctx.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, pal.sky); g.addColorStop(1, pal.glow); ctx.fillStyle = g; ctx.fillRect(0, 0, W, gy + 2);
    ctx.fillStyle = pal.sun; ctx.beginPath(); ctx.arc(W * 0.72 - cam * k * 0.02, gy - 390 * k, 92 * k, 0, 7); ctx.fill();
    layer(k, cam, 0.18, gy, () => { ctx.translate(-900, 0); ctx.scale(1.25, 1.35); ctx.fillStyle = pal.far; ctx.fill(FAR); });
    layer(k, cam, 0.34, gy, () => {
      ctx.fillStyle = pal.crane; ctx.strokeStyle = pal.crane;
      for (const [x, s] of [[-300, 1], [620, 1.25], [1650, 0.95]]) {
        ctx.save(); ctx.translate(x, 0); ctx.scale(s, s); ctx.fillRect(-14, -560, 28, 560); ctx.fillRect(-250, -560, 460, 22); ctx.beginPath(); ctx.moveTo(-130, -558); ctx.lineTo(0, -620); ctx.lineTo(140, -558); ctx.fill();
        const a = Math.sin(t * 0.8 + x) * 0.06; ctx.translate(-190, -540); ctx.rotate(a); ctx.fillRect(-3, 0, 6, 120); ctx.beginPath(); ctx.moveTo(-34, 120); ctx.lineTo(34, 120); ctx.lineTo(46, 152); ctx.lineTo(-46, 152); ctx.fill(); ctx.restore();
      }
    });
    layer(k, cam, 0.62, gy, () => {
      ctx.translate(-500, 0); ctx.fillStyle = pal.near; ctx.fill(NEAR); ctx.fillStyle = ctx.strokeStyle = pal.junk; ctx.lineWidth = 15;
      for (const j of junk) { ctx.save(); ctx.translate(j.x, 0); ctx.scale(j.s, j.s);
        if (j.k === 0) for (const [a, b] of [[0, -34], [66, -34], [33, -92]]) { ctx.beginPath(); ctx.arc(a, b, 24, 0, 7); ctx.stroke(); }
        else if (j.k === 1) { ctx.fillRect(0, -60, 110, 60); ctx.fillRect(12, -112, 96, 48); ctx.fillRect(4, -156, 90, 40); }
        else if (j.k === 2) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, -52); ctx.lineTo(44, -86); ctx.lineTo(104, -86); ctx.lineTo(132, -50); ctx.lineTo(176, -40); ctx.lineTo(176, 0); ctx.fill(); }
        else { ctx.fillRect(20, -190, 20, 190); ctx.beginPath(); ctx.arc(30, -200, 34, 0, 7); ctx.stroke(); }
        ctx.restore(); }
    });
    ctx.fillStyle = pal.floor; ctx.fillRect(0, gy, W, H - gy);
    layer(k, cam, 1, gy, () => {
      ctx.strokeStyle = pal.line; ctx.lineWidth = 5; ctx.beginPath();
      for (let x = 0; x <= D.ARENA; x += 250) { ctx.moveTo(x, 18); ctx.lineTo(x + (x - cam) * 0.6, 420); } ctx.moveTo(cam - 2500, 92); ctx.lineTo(cam + 2500, 92); ctx.moveTo(cam - 2500, 210); ctx.lineTo(cam + 2500, 210); ctx.stroke();
      ctx.fillStyle = '#E9B23A'; ctx.fillRect(-900, 0, D.ARENA + 1800, 18); ctx.fillStyle = INK; ctx.beginPath();
      const a = Math.floor((cam - W / k / 2) / 88) * 88 - 88, b = cam + W / k / 2 + 88; for (let x = a; x < b; x += 88) { ctx.moveTo(x + 18, 0); ctx.lineTo(x + 62, 0); ctx.lineTo(x + 44, 18); ctx.lineTo(x, 18); } ctx.fill();
    });
  }
  function walls(pal) { // tyre walls mark the ends of the arena; a charging rival can crash into them
    ctx.lineWidth = 6; ctx.strokeStyle = INK;
    for (const x of [28, D.ARENA - 28]) for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { ctx.fillStyle = '#4C555D'; ctx.beginPath(); ctx.ellipse(x + q * 38, -26 - i * 50, 40, 27, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = i % 2 ? '#E9B23A' : '#D9DFE2'; ctx.fillRect(x + q * 38 - 26, -31 - i * 50, 52, 9); }
  }

  /* ---- hint above a rival's head: a shield means block, an arrow means dodge ---- */
  function hint(x, y, kind, u) { // 'y' block, 'r' dodge, 'g' attack
    const red = kind === 'r', green = kind === 'g';
    ctx.save(); ctx.translate(x, y); const s = 62 * Math.min(1, u * 5) * (1 + Math.max(0, u - 0.7) * 0.7); ctx.scale(s, s); ctx.lineWidth = 5 / s; ctx.strokeStyle = INK; ctx.fillStyle = red ? '#E0523C' : green ? '#5CC94B' : '#FFE27A'; ctx.fill(STAR); ctx.stroke(STAR);
    ctx.scale(1 / 62, 1 / 62); ctx.lineJoin = ctx.lineCap = 'round'; ctx.lineWidth = 6;
    if (red) { ctx.strokeStyle = '#FFF6DC'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 6, 21, 3.5, 6.1); ctx.moveTo(7, 3); ctx.lineTo(22, 5); ctx.lineTo(25, -12); ctx.stroke(); }
    else if (green) { for (const [c, w] of [[INK, 17], ['#FFF6DC', 9]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (const o of [-15, 0, 15]) { ctx.moveTo(o + 8, -21); ctx.quadraticCurveTo(o + 6, 2, o - 8, 21); } ctx.stroke(); } }
    else { ctx.fillStyle = '#1F8A8C'; ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(22, -17); ctx.quadraticCurveTo(22, 14, 0, 27); ctx.quadraticCurveTo(-22, 14, -22, -17); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }

  function fighter(g, x, dir, h, opts) {
    ctx.save(); ctx.fillStyle = 'rgba(20,22,28,.4)'; ctx.beginPath(); ctx.ellipse(x, 9, (g.art === 'boss' ? 330 : 165) * (1 - Math.min(0.5, h / 700)), 14, 0, 0, 7); ctx.fill();
    ctx.translate(x, -h); ctx.scale(dir, 1); if (opts.roll) { ctx.translate(0, -120); ctx.rotate(opts.roll); ctx.scale(0.82, 0.82); ctx.translate(0, 130); } if (opts.ghost) ctx.globalAlpha = 0.72; if (opts.squash) ctx.scale(1 - opts.squash, 1 + opts.squash * 0.7);
    Art.draw(ctx, g, opts); ctx.restore();
  }

  /* The look of each ranged attack, drawn flying to the right around 0,0. */
  const SHOTS = {
    fire(t) {
      for (const [c, z] of [[INK, 42], ['#E0523C', 36], ['#F2B632', 25], ['#FFF6DC', 12]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, z, -1.6, 1.6); ctx.quadraticCurveTo(-z * 1.5, z * 0.7, -z * (2.6 + Math.sin(t * 50) * 0.3), 0); ctx.quadraticCurveTo(-z * 1.5, -z * 0.7, 0, -z); ctx.fill(); }
    },
  };
  Object.assign(SHOTS, {
    flame(t) { ctx.scale(0.62, 0.62); SHOTS.fire(t); },
    tyre(t) { ctx.rotate(t * 13); ctx.lineWidth = 6; ctx.strokeStyle = INK; for (const [c, z] of [['#4C555D', 60], ['#E9B23A', 32], ['#D9DFE2', 20]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, z, 0, 7); ctx.fill(); ctx.stroke(); } ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.047; ctx.moveTo(Math.cos(a) * 46, Math.sin(a) * 46); ctx.lineTo(Math.cos(a) * 58, Math.sin(a) * 58); } ctx.stroke(); },
    saw(t) { ctx.rotate(t * 22); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#D9DFE2'; ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, z = i % 2 ? 40 : 56; ctx.lineTo(Math.cos(a) * z, Math.sin(a) * z); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#E0523C'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill(); ctx.stroke(); },
  });
  /* Warning on the ground, then a crate of scrap lands on it. u = 0 to 1. */
  function mark(x, wide, u) {
    ctx.save(); ctx.translate(x, 8); ctx.fillStyle = 'rgba(224,82,60,.35)'; ctx.strokeStyle = '#E0523C'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, 0, wide, 26, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = '#FFF6DC'; ctx.beginPath(); ctx.ellipse(0, 0, wide * (1.9 - 0.9 * u), 26 * (1.9 - 0.9 * u), 0, 0, 7); ctx.stroke();
    if (u > 0.55) { const v = (u - 0.55) / 0.45; ctx.translate(0, -62 - 1100 * (1 - v * v)); ctx.rotate((1 - v) * 1.2); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.fillStyle = '#C97B3A'; ctx.fillRect(-70, -60, 140, 120); ctx.strokeRect(-70, -60, 140, 120); ctx.beginPath(); ctx.moveTo(-70, -20); ctx.lineTo(70, -20); ctx.moveTo(-70, 22); ctx.lineTo(70, 22); ctx.moveTo(-62, 54); ctx.lineTo(62, -54); ctx.stroke(); }
    ctx.restore();
  }
  function shot(s, y, t) { ctx.save(); ctx.translate(s.x, y); ctx.scale(s.dir, 1); (SHOTS[s.kind] || SHOTS.fire)(t); ctx.restore(); }

  let ceiling = -900, floorAt = 0, scale = 1, free = false; // menus can move the floor up to make room for a panel
  const cam = { x: D.ARENA / 2, v: 1500 };
  function camera(tx, tv, dt, snap) { const a = snap ? 1 : 1 - Math.exp(-5 * dt); cam.x += (tx - cam.x) * a; cam.v += (tv - cam.v) * (snap ? 1 : a * 0.6); }
  function begin(palName, needH, touch, t, dt) {
    const phone = H < 500; // short screens: lower floor and less headroom keep the robots big
    const gy = H * (floorAt || phone && 0.83 || (touch ? 0.71 : 0.8)), hud = floorAt ? 60 : phone ? 42 : 86, k = Math.min(W / cam.v, (gy - hud) / (needH * (phone ? (needH > 600 ? 1.04 : 0.9) : 1))) * (1 + punch), hv = W / k / 2; scale = k; ceiling = -(gy - hud) / k;
    let cx = free ? cam.x : D.ARENA > hv * 2 ? Math.max(hv - 60, Math.min(D.ARENA - hv + 60, cam.x)) : D.ARENA / 2;
    if (look && !free) cx += (look.x - cx) * punch * 1.3;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (shake > 0.3) { ctx.translate(R(-1, 1) * shake * 0.6, R(-1, 1) * shake * 0.6); shake *= Math.exp(-9 * dt); }
    backdrop(SKIES[palName], cx, k, gy, t);
    drawFocus(cx, k, gy);
    ctx.save(); ctx.translate(W / 2 - cx * k, gy); ctx.scale(k, k); walls(); drawFx(dt, true);
  }
  const end = (dt, over) => { drawFx(dt); if (over) over(); ctx.restore(); };

  root.SSScene = { ctx, cam, camera, begin, end, fighter, hint, explode, shot, mark, sparks, puffs, burst, kick, add, hush, focus, get count() { return fx.length; }, clock, ghost, STAR, clear() { fx = []; shake = 0; look = null; punch = 0; }, get scale() { return scale; }, get ceiling() { return ceiling; }, set free(v) { free = v; }, set floorAt(v) { floorAt = v; }, get size() { return [W, H]; }, SKIES };
})(window);
