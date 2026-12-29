/* How the Workshop's weapons look, move and sound. The rules are in gear.js.
   Each swing is drawn exactly as far as it reaches, so what he sees is what it hits. */
(function () {
  const S = SSScene, Art = SSArt, INK = '#23272E', sin = Math.sin, R = (a, b) => a + Math.random() * (b - a), play = (n, o) => SSSound.play(n, o);
  const ARMS = { hammer: 'hammer', claws: 'claws', drill: 'lance', anchor: 'anchor', tachi: 'tachi', great: 'great', twin: 'twin', storm: 'storm' }, Loot = window.SSLoot;
  const id = f => f && f.m && f.m.weapon || 'jaws', armed = f => { const w = id(f); return w === 'jaws' ? null : w; };
  /* What he looks like with his items on: every part in the colour of its item. Plain parts are his own bare metal. */
  const equip = m => {
    const w = m.worn, o = { arms: ARMS[w ? w.weapon.t : m.weapon] }; if (!w) return o; const is = k => w[k] && w[k].t !== 'plain' && w[k].id ? w[k].t : undefined, col = q => q && Loot.COLORS[q.c].col;
    return Object.assign(o, { helm: is('helmet'), plate: is('body'), legs: is('legs'), tail: is('tail'), core: is('boiler'), steel: w.weapon.t === 'jaws' && w.weapon.id > 0, pal: { H1: col(w.helmet), H2: col(w.body), H3: col(w.legs), H4: col(w.tail), H5: col(w.boiler), H6: col(w.weapon) } });
  };
  const tone = f => { const q = f.m && f.m.worn && f.m.worn.weapon; return q && q.c ? Loot.COLORS[q.c].col : COL[id(f)]; }; // the colour of his swings
  /* An orange item sparkles, a purple one now and then. */
  const SPOT = { helmet: ['head', 90, -330], body: ['body', 10, -190], legs: ['legN', 0, -40], tail: ['tail3', -184, -127], boiler: ['body', -96, -170], weapon: ['arm', 220, -155] };
  function shine(g, x0, y0, dir, z, worn) { for (const k in SPOT) { const q = worn[k]; if (!q || q.c < 3 || Math.random() > (q.c === 4 ? 0.09 : 0.025)) continue; const s = SPOT[k], [x, y] = Art.where(g, s[0], s[1] + R(-34, 34), s[2] + R(-26, 26)); S.add({ k: 'spark', x: x0 + x * dir * z, y: y0 + y * z, vx: R(-30, 30), vy: R(-160, -50), g: 0, life: R(0.4, 0.8), s: R(7, 13) * z, col: q.c === 4 ? '#FFE27A' : '#E2B8FF' }); } }

  /* ---- how he holds and swings it. [wind-up, strike] for each of the three Lights, then Heavy. arm = 0 points ahead, 90 down. ---- */
  const run = t => ({ legN: sin(t * 34) * 40, legF: -sin(t * 34) * 40 });
  const MOVES = {
    hammer: { rest: -118, block: -20,
      L: [[t => ({ body: -16, head: -8, arm: -158, x: -30 }), { body: 20, neck: 8, head: 4, arm: 5, x: 44, tail1: 16 }], [t => ({ body: 14, arm: 34, x: -6, head: -8 }), { body: -14, head: -10, arm: -78, x: 40, tail1: -14 }], [t => ({ body: -24, neck: -10, head: -14, jaw: 26, arm: -178, x: -40 }), { body: 28, neck: 12, head: 8, arm: -5, x: 66, tail1: 22, by: 8 }]],
      H: [(t, u) => ({ body: -32, neck: -16, head: -20, jaw: 34, arm: -168 + sin(t * 40) * 3 * u, x: -56 + sin(t * 60) * 3, legF: -24, legFY: -20 * u, tail1: -18 }), () => ({ body: 34, neck: 16, head: 12, jaw: -4, arm: -13, x: 74, by: 16, legN: -26, legF: 22, tail1: 28, tail2: 16 })] },
    claws: { rest: 24, block: -50,
      L: [[t => ({ body: -4, arm: -96, arm2: 20, x: -10 }), { body: 18, neck: 6, head: -6, arm: 34, arm2: 10, x: 46 }], [t => ({ body: 2, arm: 20, arm2: -104, x: 0 }), { body: 20, neck: 6, head: -6, arm: 10, arm2: 34, x: 58 }], [t => ({ body: -12, head: -10, jaw: 26, arm: -110, arm2: -110, x: -20 }), { body: 28, neck: 10, head: -4, arm: 30, arm2: 38, x: 80, tail1: 18 }]],
      H: [(t, u) => ({ body: -14, by: 24, head: -10, jaw: 24, arm: -120, arm2: -130, x: -34 + sin(t * 60) * 3, tail1: -16 }), (t, i) => Object.assign({ body: 22, neck: 8, head: -8, jaw: 12, arm: i % 2 ? 48 : -84, arm2: i % 2 ? -84 : 48, x: 56 + 14 * (i % 2), tail1: 20 }, run(t))] },
    drill: { rest: 8, block: -46,
      L: [[t => ({ body: -8, arm: 10, x: -46 }), { body: 12, neck: 4, head: -6, arm: -13, x: 84, legN: -20, legF: 18, tail1: 14 }], [t => ({ body: 4, arm: 8, x: -36 }), { body: 18, neck: 6, head: -10, arm: -12, x: 92, legN: -22, legF: 20, tail1: 16 }], [t => ({ body: -14, head: -8, jaw: 24, arm: 14, x: -64 }), { body: 16, neck: 6, head: -8, jaw: -4, arm: -18, x: 124, legN: -28, legF: 26, tail1: 22 }]],
      H: [(t, u) => ({ body: -12, by: 14, head: -8, arm: 12, x: -70 + sin(t * 70) * 5 * u, legN: 12, legF: -12, tail1: 10 }), t => Object.assign({ body: 30, neck: 6, head: -22, jaw: 20, arm: -31, x: 96, tail1: 30, tail2: 16 }, run(t))] },
    anchor: { rest: 6, block: -50,
      L: [[t => ({ body: -10, arm: -150, x: -26, head: -4 }), { body: 14, neck: 6, arm: -14, x: 40, tail1: 12 }], [t => ({ body: 10, arm: 60, x: -10 }), { body: -4, arm: -34, x: 36, head: -8 }], [t => ({ body: -20, head: -12, jaw: 26, arm: -170, x: -36 }), { body: 24, neck: 10, head: 6, arm: 4, x: 60, tail1: 20 }]],
      H: [(t, u) => ({ body: -6, arm: -96, head: -8, x: -16, by: 10 * u }), t => ({ body: 6 + sin(t * 26) * 9, arm: -70 + sin(t * 26) * 24, head: -6, jaw: 20, by: 12, x: 6, legN: 18, legF: -18, tail1: sin(t * 26) * 26 })] },
  };
  Object.assign(MOVES, {
    tachi: { rest: 30, block: -64,
      L: [[t => ({ body: -10, arm: 64, x: -30, head: -6 }), { body: 18, neck: 6, head: -4, arm: -24, x: 58, tail1: 14 }], [t => ({ body: -4, arm: -104, x: -16 }), { body: 20, neck: 6, head: 2, arm: 34, x: 64, tail1: 16 }], [t => ({ body: -20, head: -10, jaw: 20, arm: -150, x: -36 }), { body: 28, neck: 10, head: 4, arm: 30, x: 96, tail1: 22 }]],
      H: [(t, u) => ({ body: -14, head: -10, arm: 14, x: -74 + sin(t * 60) * 2, by: 16, legN: 16, legF: -16, tail1: -10 }), () => ({ body: 20, neck: 6, head: -10, arm: -10, x: 118, legN: -34, legF: 30, tail1: 26 })],
      /* Light, Light, Heavy: the sword goes back in, he waits... and cuts */
      S: [(t, u) => ({ body: 16, by: 34, neck: 10, head: 4, arm: 158, x: -46, legN: 22, legF: -26, tail1: -16 }), () => ({ body: 24, neck: 8, head: -6, arm: -34, x: 130, legN: -36, legF: 32, tail1: 30, tail2: 16 })] },
    great: { rest: -132, block: -14,
      L: [[t => ({ body: -20, head: -8, arm: -168, x: -38 }), { body: 24, neck: 8, head: 4, arm: 2, x: 52, tail1: 18 }], [t => ({ body: 18, arm: 44, x: -14, head: -8 }), { body: -10, head: -10, arm: -60, x: 48, tail1: -14 }], [t => ({ body: -28, neck: -12, head: -14, jaw: 28, arm: -186, x: -46 }), { body: 32, neck: 14, head: 8, arm: -4, x: 76, tail1: 24, by: 10 }]],
      H: [(t, u) => ({ body: -36, neck: -18, head: -20, jaw: 34, arm: -196 + sin(t * 40) * 3 * u, x: -64 + sin(t * 60) * 3, legF: -26, legFY: -22 * u, tail1: -20 }), () => ({ body: 38, neck: 18, head: 12, jaw: -4, arm: -16, x: 84, by: 18, legN: -28, legF: 24, tail1: 30, tail2: 18 })] },
    twin: { rest: -34, block: -80,
      L: [[t => ({ body: -8, arm: -120, x: -20 }), t => ({ body: 16, neck: 6, head: -4, arm: 40 + Math.min(1, t * 6) * 0, x: 52, tail1: 14 })], [t => ({ body: 6, arm: 60, x: -10 }), { body: 12, neck: 4, head: -6, arm: -150, x: 58, tail1: 10 }], [t => ({ body: -16, head: -10, jaw: 24, arm: -170, x: -30 }), { body: 26, neck: 10, head: 2, arm: 170, x: 86, tail1: 22 }]],
      H: [(t, u) => ({ body: -8, arm: -160 * u, head: -10, jaw: 18, x: -30, by: 14 * u }), t => Object.assign({ body: 12, arm: (t * 1500) % 360 - 180, head: -8, jaw: 24, x: 34, tail1: sin(t * 30) * 24 }, run(t))] },
  });
  MOVES.storm = { rest: 16, block: -60,
    L: [[t => ({ body: -10, arm: -110, x: -26, head: -6 }), { body: 18, neck: 6, head: -2, arm: 22, x: 56, tail1: 14 }], [t => ({ body: 6, arm: 60, x: -14 }), { body: 8, neck: 4, head: -8, arm: -44, x: 58, tail1: 12 }], [t => ({ body: -22, head: -12, jaw: 24, arm: -156, x: -38 }), { body: 28, neck: 10, head: 4, arm: 8, x: 82, tail1: 22 }]],
    /* sword to the sky, then he points it at them */
    H: [(t, u) => ({ body: -20, neck: -10, head: -22, jaw: 28, arm: -102 + sin(t * 50) * 3 * u, x: -24, by: 8, legF: -14, tail1: -12 }), () => ({ body: 18, neck: 8, head: -8, jaw: 14, arm: -14, x: 62, legN: -24, legF: 20, tail1: 22 })] };
  const pose0 = Art.poseFor;
  const mine = (g, who, f, t) => {
    const w = who === 'p' && armed(f), M = MOVES[w]; if (!M) return pose0(g, who, f, t); const p = f.p, s = p.sw;
    if (p.state === 'light' && s) { const m = M.L[p.ender ? 2 : p.combo % 2], back = p.t > s.w + 0.12; if (w === 'twin' && p.t >= s.w && p.t < s.end * 0.8) { const u = Math.min(1, (p.t - s.w) / (s.gap + 0.08)); return [Object.assign({}, typeof m[1] === 'function' ? m[1](t) : m[1], { arm: (p.combo % 2 ? -1 : 1) * (-60 + 360 * u) }), 60]; } return p.t < s.w * 0.72 ? [m[0](t), 11 + 2.2 / s.w] : [typeof m[1] === 'function' ? m[1](t) : m[1], back ? 13 : 48]; }
    if (p.state === 'heavy' && s && p.ender && M.S) return p.t < s.w ? [M.S[0](t, p.t / s.w), 20] : [M.S[1](t), p.t < s.w + 0.3 ? 60 : 9];
    if (p.state === 'heavy' && s) { const last = s.w + (s.n - 1) * s.gap; if (p.t < s.w * 0.86) return [M.H[0](t, Math.min(1, p.t / s.w)), 15]; if (p.t < last + 0.16) return [M.H[1](t, Math.max(0, p.k - 1)), 50]; return [Object.assign(Art.idlePose(g, t, 0), { body: 12, arm: M.rest * 0.4 + 20, by: 8 }), 8]; }
    const [q, k] = pose0(g, who, f, t), o = Object.assign({}, q); if (p.state === 'block') { o.arm = M.block; o.arm2 = M.block - 10; } else if (['idle', 'dodge'].includes(p.state)) { o.arm = M.rest + (q.arm || 0) * 0.5; o.arm2 = M.rest + 16 - (q.arm || 0) * 0.5; } return [o, k];
  };
  /* Tank treads roll, they do not step. */
  Art.poseFor = (g, who, f, t) => { const r = mine(g, who, f, t); if (who !== 'p' || !f.m || f.m.legs !== 'treads' || !r) return r; const q = Object.assign({}, r[0]); q.legN = (q.legN || 0) * 0.1; q.legF = (q.legF || 0) * 0.1; q.legFY = 0; if (f.p.walk) q.y = -Math.abs(sin(t * 38)) * 4; return [q, r[1]]; };

  /* ---- the anchor on its chain: worked out every frame, in the robot's own space (z = his size) ---- */
  function anchorAt(g, f, z) {
    const p = f.p, s = p.sw, [hx, hy] = Art.where(g, 'arm', 126, -150), t = Kit.time, far = s ? s.px / z : 300; let x = hx + 8 + sin(t * 2.6) * 6 - (p.walk ? 26 * p.dir * Math.sign(p.walk) : 0), y = Math.min(-34, hy + 96), back = false, spin = 0, taut = false;
    if (p.state === 'light' && s) {
      const u = p.t / s.w, after = (p.t - s.w) / Math.max(0.1, s.end - s.w), up = !p.ender && p.combo % 2;
      if (u < 0.6) { const a = 3.6 + u * 5 * (up ? -1 : 1); x = hx + Math.cos(a) * 130; y = hy + Math.sin(a) * 110; } // whirls it once
      else if (u < 1) { const v = (u - 0.6) / 0.4, a = (up ? 0.9 : -2) + v * (up ? -0.9 : 2); x = hx + Math.cos(a) * (130 + (far - hx - 170) * v); y = hy + Math.sin(a) * (130 + 220 * v); taut = true; }
      else { const v = Math.min(1, Math.max(0, after - 0.12) / 0.6); x = far - 40 + (x - far + 40) * v; const y1 = p.ender ? -34 : hy + (up ? -70 : 20) * (1 - v); y = y1 + (y - y1) * v; taut = v < 0.4; }
      y = Math.min(-30, y);
    } else if (p.state === 'heavy' && s && !p.ender) { const last = s.w + (s.n - 1) * s.gap, v = Math.min(1, p.t / s.w), out = p.t > last + 0.05 ? Math.max(0, 1 - (p.t - last - 0.05) / 0.3) : 0.35 + 0.65 * v, a = (p.t - s.w) / Math.max(0.1, s.gap) * 3.1416 + (p.t < s.w ? -1 : 0) * 0; x = hx * (1 - out) + Math.cos(a) * (far - 30) * out; y = -150 + Math.sin(a) * 60 * out + (1 - out) * 90; back = Math.sin(a) < 0; spin = 1; taut = out > 0.6; }
    else if (p.state === 'heavy' && s) { const u = p.t / s.w; if (u < 1) { x = hx - 20; y = hy - 150 - 60 * u; } else { x = 210; y = -34; } taut = true; }
    return { hx, hy, x, y, back, spin, taut };
  }
  function drawAnchor(ctx, a, col) {
    const dx = a.x - a.hx, dy = a.y - a.hy, L = Math.hypot(dx, dy), n = Math.max(3, Math.round(L / 30)), sag = a.taut ? 6 : Math.min(40, L * 0.18); ctx.lineWidth = 6;
    for (let i = 1; i < n; i++) { const u = i / n, x = a.hx + dx * u, y = a.hy + dy * u + sin(u * Math.PI) * sag; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); ctx.beginPath(); ctx.ellipse(0, 0, 17, i % 2 ? 9 : 4, 0, 0, 7); ctx.fillStyle = '#C9D3D7'; ctx.strokeStyle = INK; ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2); ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.fillStyle = '#5F6870';
    ctx.beginPath(); ctx.arc(0, -26, 13, 0, 7); ctx.fillStyle = '#C9D3D7'; ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.rect(-32, -10, 64, 13); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-9, -14); ctx.lineTo(9, -14); ctx.lineTo(9, 40); ctx.quadraticCurveTo(38, 36, 44, 10); ctx.lineTo(62, 22); ctx.quadraticCurveTo(48, 68, 0, 72); ctx.quadraticCurveTo(-48, 68, -62, 22); ctx.lineTo(-44, 10); ctx.quadraticCurveTo(-38, 36, -9, 40); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  let hold = null;
  function extra(ctx, g, f, z, front) {
    const w = id(f), p = f.p; if (p.carry) return;
    if (w === 'anchor') { if (!front) hold = anchorAt(g, f, z); if (hold && hold.back !== front) { drawAnchor(ctx, hold, g.pal.H6); hold = front ? null : hold; } }
    if (w === 'drill' && front) { const on = p.state === 'heavy' || (p.state === 'light' && p.sw && p.t < p.sw.w + 0.12); if (!on) return; const a = Art.where(g, 'arm', 138, -155), b = Art.where(g, 'arm', 304, -155), dx = (b[0] - a[0]) / 166, dy = (b[1] - a[1]) / 166; ctx.strokeStyle = '#FFF6DC'; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const u = ((Kit.time * 5 + i / 4) % 1), h = 33 * (1 - u), x = a[0] + dx * 166 * u, y = a[1] + dy * 166 * u; ctx.beginPath(); ctx.moveTo(x - dy * h - dx * 9, y + dx * h - dy * 9); ctx.lineTo(x + dy * h, y - dx * h); ctx.stroke(); } }
  }

  /* ---- the swing in the air: as long as the hit area ---- */
  const arc = (x, y, dir, r, a0, a1, w, col, life, ry) => Kit.fx({ x, y, life, real: true, draw(c, u) { const e = 1 - Math.pow(1 - Math.min(1, u * 2.6), 3), a = a0 + (a1 - a0) * e, b = a0 + (a1 - a0) * Math.max(0, (u - 0.25) / 0.75), k = 1 - u * 0.75; c.scale(dir, ry || 1); c.lineCap = 'round'; for (const [q, n] of [[INK, w + 12], [col, w], ['#FFFFFF', w * 0.4]]) { c.strokeStyle = q; c.lineWidth = Math.max(1, n * k); c.beginPath(); c.arc(0, 0, r, Math.min(a, b), Math.max(a, b)); c.stroke(); } } });
  const COL = { claws: '#FF8AA0', hammer: '#FFB03A', drill: '#FFD23F', anchor: '#8FE8E4', tachi: '#DDF3FF', great: '#FFC27A', twin: '#9CF0C0', storm: '#BFE0FF' };
  /* A jagged line of lightning from here to there. */
  const zig = (x0, y0, x1, y1, w, life, col) => { const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 80)), pts = Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n + (i && i < n ? R(-14, 14) : 0), y0 + (y1 - y0) * i / n + (i && i < n ? R(-1, 1) * w * 1.5 : 0)]); Kit.fx({ x: 0, y: 0, life, real: true, draw(c, u) { c.lineJoin = c.lineCap = 'round'; for (const [q, k] of [[INK, 1.9], ['#4C8DFF', 1.5], [col, 1], ['#FFFFFF', 0.45]]) { c.strokeStyle = q; c.lineWidth = Math.max(1, w * k * (1 - u)); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); } } }); };
  /* A straight thrust, as long as it reaches. */
  const stab = (x, y, d, b, h0, col, life, z) => Kit.fx({ x, y, life, real: true, draw(c, u) { const l = b * Math.min(1, 0.5 + u * 3), h = h0 * (1 - u); c.scale(d, 1); for (const [q, e] of [[INK, 9], [col, 0], ['#FFFFFF', -h * 0.55]]) { c.fillStyle = q; c.beginPath(); c.moveTo(70 * z - e, 0); c.lineTo(l * 0.6, -h - e); c.lineTo(l + 16 + e, 0); c.lineTo(l * 0.6, h + e); c.closePath(); c.fill(); } } });
  function blade(e, f) {
    const p = f.p, w = id(f), d = p.dir, z = p.size || (f.r && f.r.d.z ? 0.78 : 1), b = e.b, col = tone(f), y = -150 * z; if (e.ender) return;
    if (w === 'claws') { const flip = e.heavy ? e.i % 2 : p.combo % 2; for (let i = 0; i < 3; i++) arc(p.x + d * (b * 0.34 + i * 16 * z), y + (i - 1) * 26 * z, d, b * 0.6 - i * 6, flip ? 1.1 : -1.3, flip ? -1.1 : 1.1, 15 * z, col, 0.2); }
    else if (w === 'hammer') {
      if (!e.heavy) { const up = p.combo % 2; arc(p.x + d * 40 * z, y, d, b - 60 * z, up ? 0.8 : -2.1, up ? -1.7 : 0.62, 54 * z, col, 0.3); if (!up) { S.puffs(p.x + d * b * 0.8, -8, 8, '#C9B99A', 1.2 * z); S.add({ k: 'wave', x: p.x + d * b * 0.75, y: 4, life: 0.3, s: 220 * z }); } }
      else { const x = p.x + d * 90 * z; play('wBonk'); S.kick(20); S.add({ k: 'crack', real: true, x, y: 8, life: 1, s: b * 0.9, col: '#FFB03A' }); S.add({ k: 'wave', x: p.x, y: 4, life: 0.4, s: b }); S.add({ k: 'wave', x: p.x, y: 4, life: 0.62, s: b * 1.05 }); S.puffs(x, -10, 18, '#C9B99A', 1.8 * z); for (const s of [-1, 1]) for (let i = 1; i < 5; i++) S.add({ k: 'plate', x: p.x + s * b * i / 4.5, y: -8, vx: s * 120, vy: -420 - 260 * (5 - i) * 0.5, g: 2400, vr: R(-12, 12), life: 0.7, s: R(10, 20), col: i % 2 ? '#5F6870' : '#C97B3A' }); }
    } else if (w === 'drill') Kit.fx({ x: p.x, y, life: e.heavy ? 0.22 : 0.26, real: true, draw(c, u) { const l = b * Math.min(1, 0.55 + u * 2), h = (e.heavy ? 62 : 44) * z * (1 - u); c.scale(d, 1); c.fillStyle = INK; c.beginPath(); c.moveTo(110 * z, -h - 8); c.lineTo(l + 14, 0); c.lineTo(110 * z, h + 8); c.closePath(); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(116 * z, -h); c.lineTo(l, 0); c.lineTo(116 * z, h); c.closePath(); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 7 * (1 - u); for (let i = 0; i < 5; i++) { const v = (i / 5 + u * 1.5) % 1, x = 116 * z + (l - 116 * z) * v, q = h * (1 - v); c.beginPath(); c.moveTo(x - 12, q); c.lineTo(x + 6, -q); c.stroke(); } } });
    else if (w === 'tachi') {
      if (e.heavy) { stab(p.x, y, d, b, 34 * z, col, 0.3, z); if (p.size) for (const q of [1, -1]) arc(p.x, y, q * d, b * 0.9, -0.5, 0.5, 20 * z, col, 0.26, 0.5); }
      else { const up = p.combo % 2; arc(p.x - d * 10, y - 10 * z, d, b - 10, up ? -1.05 : 0.7, up ? 0.62 : -0.75, (p.sw.quick ? 34 : 18) * z, p.sw.quick ? '#FFFFFF' : col, p.sw.quick ? 0.34 : 0.22, 0.7); }
    } else if (w === 'great') {
      if (!e.heavy) { const up = p.combo % 2; arc(p.x + d * 20 * z, y, d, b - 40 * z, up ? 0.7 : -2.2, up ? -1.5 : 0.45, 62 * z, col, 0.32, 0.86); if (!up) { S.puffs(p.x + d * b * 0.85, -8, 9, '#C9B99A', 1.2 * z); S.add({ k: 'wave', x: p.x + d * b * 0.8, y: 4, life: 0.32, s: 240 * z }); } }
      else { const x = p.x + d * b * 0.72; arc(p.x + d * 10 * z, y - 30 * z, d, b - 30 * z, -2.7, 0.5, 84 * z, col, 0.36, 0.92); play('wBonk', { rate: 0.85 }); S.kick(20); S.add({ k: 'crack', real: true, x, y: 8, life: 1, s: b * 0.8, col: '#FFB03A' }); for (const q of p.size ? [1, -1] : [1]) S.add({ k: 'wave', x: p.x + q * d * b * 0.6, y: 4, life: 0.42, s: b * 0.7 }); S.puffs(x, -10, 18, '#C9B99A', 1.9 * z); for (let i = 1; i < 7; i++) S.add({ k: 'plate', x: p.x + d * b * i / 6.4, y: -8, vx: d * R(20, 200), vy: -300 - 130 * i, g: 2400, vr: R(-12, 12), life: 0.75, s: R(10, 20), col: i % 2 ? '#5F6870' : '#C97B3A' }); }
    } else if (w === 'twin') {
      if (e.heavy) { const a = e.i * 1.3; for (const q of [0, Math.PI]) arc(p.x, y, d, b * 0.86, a + q, a + q + 2.2, 22 * z, q ? '#FFFFFF' : col, 0.24, 0.62); }
      else { const back = (e.i + p.combo) % 2; arc(p.x + d * 30 * z, y, d, b * 0.86, back ? 1.1 : -1.3, back ? -1.2 : 1, 24 * z, e.i ? '#FFFFFF' : col, 0.22, 0.85); }
    }
    else if (w === 'storm') {
      if (e.heavy) { const x = p.x + d * b; zig(p.x + d * 150 * z, y - 20 * z, x, y + (e.i ? 50 : 0) * z, (e.i ? 22 : 30) * z, 0.3, e.i ? '#FFFFFF' : '#FFE25A'); S.burst(x, y + 20 * z, 110 * z, '#FFFFFF'); S.sparks(x, y, 10, '#FFE25A', 1000); S.kick(9); if (p.size) for (let i = 1; i < 4; i++) zig(p.x + d * b * i / 3.4, -430 * z, p.x + d * b * i / 3.4, -10, 13 * z, 0.24, '#FFE25A'); }
      else { const up = p.combo % 2; arc(p.x + d * 10 * z, y - 10 * z, d, b - 20 * z, up ? 0.8 : -1.4, up ? -1 : 0.6, 24 * z, col, 0.24, 0.8); if (Math.random() < 0.7) zig(p.x + d * 130 * z, y, p.x + d * (b - 10), y + R(-60, 60) * z, 9 * z, 0.18, '#FFE25A'); }
    }
    else if (w === 'anchor') { if (e.heavy) arc(p.x, y, e.i % 2 ? -d : d, b - 20, 0.1, 6.2, 30 * z, col, 0.32, 0.34); else { const up = p.combo % 2; arc(p.x + d * 20, y - 20 * z, d, b - 40, up ? 0.35 : -1, up ? -0.8 : 0.2, 34 * z, col, 0.28, 0.75); } }
  }
  /* The end of Light, Light, Light, with this weapon. Returns what to shout. */
  function triple(f, x, y, z) {
    const w = armed(f); if (!w) return null; const d = f.p.dir, col = tone(f), b = Math.max(260 * z, (f.p.sw && f.p.sw.px) || 300);
    if (w === 'claws') for (let i = 0; i < 6; i++) arc(x - d * 120 * z, y + (i % 3 - 1) * 46 * z, d, (250 - (i % 3) * 14) * z, i < 3 ? -1.2 : 1.2, i < 3 ? 1.2 : -1.2, 26 * z, i < 3 ? col : '#FFE27A', 0.4);
    else if (w === 'hammer') { arc(x - d * 160 * z, y, d, 300 * z, -2.4, 0.9, 84 * z, col, 0.42); S.add({ k: 'crack', real: true, x, y: 8, life: 1.2, s: 420 * z, col: '#FFB03A' }); play('wBonk'); }
    else if (w === 'drill') { for (let i = 0; i < 3; i++) Kit.fx({ x: f.p.x, y: y + (i - 1) * 54 * z, t: -0.04 * i, life: 0.36, real: true, draw(c, u) { const l = b * 1.15, h = 34 * z * (1 - u); c.scale(d, 1); c.fillStyle = INK; c.beginPath(); c.moveTo(60 * z, -h - 9); c.lineTo(l + 16, 0); c.lineTo(60 * z, h + 9); c.fill(); c.fillStyle = i === 1 ? '#FFFFFF' : col; c.beginPath(); c.moveTo(66 * z, -h); c.lineTo(l, 0); c.lineTo(66 * z, h); c.fill(); } }); play('wDrillBig', { rate: 1.5, vol: 0.7 }); }
    else if (w === 'tachi') { for (const q of [-0.5, 0.5]) arc(x - d * 210 * z, y, d, 330 * z, q - 0.9 * Math.sign(q) * -1, q + 0.9 * Math.sign(q) * -1, 26 * z, q > 0 ? '#FFFFFF' : col, 0.4, 0.8); play('wDraw', { rate: 1.15 }); }
    else if (w === 'great') { arc(x - d * 260 * z, y, d, 420 * z, -2.6, 0.7, 96 * z, col, 0.45, 0.9); S.add({ k: 'crack', real: true, x, y: 8, life: 1.2, s: 440 * z, col: '#FFB03A' }); play('wBonk', { rate: 0.85 }); }
    else if (w === 'twin') { for (let i = 0; i < 5; i++) arc(x - d * 60 * z, y, i % 2 ? -d : d, (150 + i * 34) * z, i, i + 2.6, 26 * z, i % 2 ? '#FFFFFF' : col, 0.42, 0.75); play('wTwinBig', { rate: 1.4, vol: 0.8 }); }
    else if (w === 'storm') { for (let i = -1; i < 2; i++) zig(x + i * 90 * z, y - 620 * z, x + i * 34 * z, y + 40 * z, 24 * z, 0.42, i ? '#BFE0FF' : '#FFE25A'); play('wStormBig', { rate: 1.3 }); }
    else { arc(f.p.x, y - 40 * z, d, b, -1.9, 0.5, 60 * z, col, 0.42, 0.8); play('wChainBig', { rate: 1.6, vol: 0.6 }); }
    return { claws: 'TRIPLE SLASH!', hammer: 'TRIPLE BONK!', drill: 'TRIPLE STAB!', anchor: 'TRIPLE WHIP!', tachi: 'CROSS CUT!', great: 'TRIPLE CHOP!', twin: 'TRIPLE SPIN!', storm: 'TRIPLE ZAP!' }[w];
  }
  const SWING = { claws: 'wClaw', hammer: 'wHammer', drill: 'wDrill', anchor: 'wChain', tachi: 'wTachi', great: 'wGreat', twin: 'wTwin', storm: 'wStorm' }, BIG = { claws: 'wClawBig', hammer: 'heavyUp', drill: 'wDrillBig', anchor: 'wChainBig', tachi: 'wTachiBig', great: 'wGreatBig', twin: 'wTwinBig', storm: 'wStormBig' };
  let critAt = -9;
  function event(e, f) {
    const p = f.p, w = armed(f), z = p.size || (f.r && f.r.d.z ? 0.78 : 1);
    if (e.type === 'blade') { if (w) blade(e, f); return true; }
    if (e.type === 'tough') { play('blocked', { rate: 0.7, vol: 0.8 }); S.sparks(p.x, -170 * z, 14, '#FFE27A', 900); Kit.word('Too tough!', p.x, -400 * z, '#FFE27A', 1); return true; }
    if (e.type === 'tired') { Kit.at(1, () => Kit.word('Too many rolls!', p.x, -400 * z, '#FFE27A', 1.1)); return true; }
    if (e.type === 'crit') { const x = f.r ? (f.r.parts ? p.x + p.dir * 200 * z : f.r.x) : p.x + p.dir * 220 * z; play('crit', { vol: 0.8 }); S.burst(x, -170 * z, 130 * z, '#FF9A3C'); S.sparks(x, -180 * z, 12, '#FFD23F', 1100); if (Kit.clock - critAt > 3) { critAt = Kit.clock; Kit.at(1, () => Kit.word('CRITICAL!', x, -270 * z, '#FF9A3C', 1.25)); } return true; }
    if (!w) return false;
    if (e.type === 'draw') { play('wDraw'); Kit.at(1, () => { Kit.word('Flash cut!', p.x + p.dir * 160 * z, -350 * z, '#FFFFFF', 1.1); S.burst(p.x + p.dir * 150 * z, -160 * z, 90 * z, '#FFFFFF'); }); return true; }
    if (e.type === 'swing' && p.sw && p.sw.quick) return true;
    if (e.type === 'heavy' && p.ender && w === 'tachi') { play('wear', { vol: 0.7, rate: 1.4 }); return true; } // click: the sword is back in its sheath
    if (e.type === 'swing') { play(SWING[w], { rate: 1 + e.n * 0.12 }); return true; } if (e.type === 'heavy') { play(BIG[w], w === 'hammer' ? { rate: 0.85 } : {}); return true; }
    if (e.type === 'hit' && e.tip && !e.weak) { Kit.word('TIP!', p.x + p.dir * p.sw.px * 0.9, -330 * z, '#FFFFFF', 1.1); S.sparks(p.x + p.dir * p.sw.px * 0.85, -155 * z, 16, '#FFFFFF', 1200); }
    if (e.type === 'grind' || (e.type === 'smash' && !e.ender && w !== 'hammer')) { if (e.hits) { play(e.hits > 2 ? 'hit3' : 'hit2', { rate: R(1, 1.25), vol: 0.8 }); Kit.freeze(0.025 + Math.min(0.06, e.hits * 0.008)); S.kick(8 + Math.min(16, e.hits * 2)); S.burst(p.x + p.dir * p.sw.px * 0.6, -90 * z, 110 * z, '#FFFFFF'); if (e.hits >= 6) Kit.shout(e.hits + ' AT ONCE!', p.x, -330 * z - 60, '#FF9A3C', 1.3); } if (e.big) Kit.slow(0.3, 0.35); return true; }
    return false;
  }
  /* The end of Light, Light, Heavy. Most weapons use the big leap; the tachi has its own. Returns what to shout. */
  function slam(f, x, y, z) { if (id(f) === 'storm') { for (const q of [-1, 0, 1]) zig(x + q * 60 * z, y - 800 * z, x + q * 150 * z, -8, (q ? 18 : 34) * z, 0.45, q ? '#BFE0FF' : '#FFE25A'); play('thunder', { vol: 0.7 }); } if (id(f) !== 'tachi') return null; const p = f.p, d = p.dir, b = Math.max(420 * z, p.sw ? p.sw.px * 1.2 : 420); play('wDraw'); play('wDraw', { rate: 0.7, vol: 0.7 }); Kit.slice(-0.16 * d, 0.5, tone(f)); for (const q of [0, 1]) stab(p.x - d * 120 * z, y - q * 40 * z, d, b * 1.35, (60 - q * 26) * z, q ? '#FFFFFF' : tone(f), 0.42, z); return 'FLASH CUT!'; }
  const leaps = f => id(f) !== 'tachi'; // does he jump for his Scrap Slam?
  window.SSGearShow = { armed, equip, event, extra, triple, slam, leaps, shine, tone, MOVES };
})();
