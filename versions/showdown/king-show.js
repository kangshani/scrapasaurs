/* How the Thunder King's five tricks and his sword look and sound. The rules are in tricks.js, his body is in ../tking.js. */
(function () {
  const K = Kit, { S, ctx, R, INK, Art } = K, Cast = SSCast, King = SSKing, Y = '#FFE25A', B = '#4C8DFF', PALE = '#BFE0FF', RED = '#FF5A3C', say = (w, x, y, col, s) => K.word(w, x, y, col, s), ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const HINT = {
    catch: () => [`Lightning! A perfect ${K.key('block')} catches it`, 'yellow'], boom: () => [`Flash first, thunder later. ${K.key('block')} when the ring gets to you`, 'yellow'], blade: () => ['He threw his sword! Hit him, then dodge it on its way back', 'red'],
    three: () => ['Only one has a burning heart. Hit that one!', 'green'], bones: () => [`Bones! Yellow: ${K.key('block')}. Red: ${K.key('dodge')}`, 'yellow'] };
  const SHOUT = { catch: 'CATCH THIS!', boom: 'FLASH...', blade: 'BOOMERANG BLADE!', three: 'THREE KINGS!', bones: 'BONE STORM!' }, WON = { catch: 'THUNDER STRUCK!', boom: 'ALL BLOCKED!', blade: 'HIT BY HIS OWN SWORD!', three: 'FOUND HIM!', bones: 'HOME RUN!' };
  /* what flies in the bone storm, and where each piece floats while he is apart */
  const FLOAT = { legF: [-330, -250, -40], tail2: [-560, -620, 30], tail1: [-450, -430, -30], armF: [250, -720, 60], body: [-40, -560, -8], neck: [200, -480, 40], legN: [90, -210, 35], arm: [330, -330, -50], sword: [470, -560, -70] }, SEED = 91;
  let lit = 0, twin = null, last = null;

  /* a jagged line of lightning, new shape 22 times a second */
  function zig(c, x0, y0, x1, y1, w, seed, wild) {
    const n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 85)), h = Math.floor(K.time * 22) * 7.3 + (seed || 0), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n, q = i && i < n ? (((Math.sin(i * 127.1 + h * 311.7) * 43758.5453) % 1 + 1) % 1 - 0.5) * (wild || 120) : 0; pts.push([x0 + dx * u - dy / l * q, y0 + dy * u + dx / l * q]); }
    c.lineJoin = c.lineCap = 'round'; for (const [col, z] of [[INK, 2], [B, 1.6], [Y, 1], ['#FFFFFF', 0.45]]) { c.strokeStyle = col; c.lineWidth = w * z; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
  }
  /* the ring that closes on Rustjaw: press when it touches */
  function closing(f, left, col, span) { const q = Math.max(0, Math.min(1, left / (span || 0.55))); if (left > (span || 0.55)) return; ctx.save(); ctx.translate(f.p.x, -170); ctx.globalAlpha = 1 - q * 0.6; ctx.lineWidth = 11; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(0, 0, 150 + 230 * q, 0, 7); ctx.stroke(); ctx.globalAlpha = 0.5; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); ctx.stroke(); ctx.restore(); }
  const mark = (f, kind, u) => S.hint(f.r.x + f.r.dir * 420, Math.max(S.ceiling + 110, -700), kind, u), white = (a, secs) => K.fx({ x: 0, y: 0, real: true, life: secs, draw(c, u) { const [W, H] = S.size, w = W / S.scale + 900, h = H / S.scale + 900; c.globalAlpha = (K.calm.matches ? a * 0.4 : a) * (1 - u); c.fillStyle = '#F4F8FF'; c.fillRect(S.cam.x - w / 2, -h, w, h * 2); } });
  const glowAt = (x, y, r, col, a) => { const g = ctx.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); };
  function boneShape(z, col) { for (const [c, w, r] of [[INK, 44, 34], [col, 36, 29], ['#FFFBD6', 24, 23]]) { ctx.strokeStyle = ctx.fillStyle = c; ctx.lineCap = 'round'; ctx.lineWidth = w * z; ctx.beginPath(); ctx.moveTo(-78 * z, 0); ctx.lineTo(78 * z, 0); ctx.stroke(); ctx.beginPath(); for (const s of [-1, 1]) for (const q of [-1, 1]) { ctx.moveTo(s * 92 * z + r * z, q * 19 * z); ctx.arc(s * 92 * z, q * 19 * z, r * z, 0, 7); } ctx.fill(); } }
  /* where the tip and the hand of his sword are now */
  const spot = (f, g, p) => { const w = Art.where(g, 'sword', p[0], p[1]); return [f.r.x + w[0] * f.r.dir, w[1]]; };
  const arc = (x, y, d, r, a0, a1, col) => K.fx({ x, y, real: true, life: 0.34, draw(c, u) { c.scale(d, 1); const e = a0 + (a1 - a0) * Math.min(1, u * 3.2), s = a0 + (a1 - a0) * Math.max(0, u * 1.5 - 0.5); for (const [k, w] of [[INK, 74], [col, 58], ['#FFFFFF', 22]]) { c.strokeStyle = k; c.lineWidth = w * (1 - u); c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, r, s, e, a1 < a0); c.stroke(); } } });

  function kings(f, g) {
    const T = f.trick, t = K.time, all = T.s === 'swirl' ? ease((T.st - 0.35) / 0.9) : 1, hard = f.level.wind <= 1.1, show = T.s === 'swirl' || T.s === 'mix' && T.st < 0.2 || !hard || Math.sin(t * 5) > -0.2;
    twin = twin || Art.make('tking'); Art.animate(twin, Cast.IDLE.tking(t, 0), 14, 1 / 60); const order = [1, 2, 0].sort((a, b) => Math.abs(T.pos[b] - f.p.x) - Math.abs(T.pos[a] - f.p.x));
    for (const i of order) { if (!T.alive[i]) continue; const x = T.mid + (T.pos[i] - T.mid) * all, d = f.p.x >= x ? 1 : -1, z = 1 - 0.38 * all, hop = T.s === 'mix' ? Math.sin(Math.min(1, T.st / 0.75) * Math.PI) * (i === 0 ? 120 : i === 1 ? 60 : 0) : 0;
      if (i || T.s !== 'swirl' || T.st > 0.35) K.bot(twin, x, -hop, d, { z, core: i || !show ? '#1A1E38' : 0, eye: T.s === 'look' && T.time - T.st < 1 ? RED : 0 });
      const w = Art.where(twin, 'body', ...King.heart), hx = x + w[0] * z * d, hy = -hop + w[1] * z; if (!i && show) { const b = 0.5 + 0.5 * Math.sin(t * 9); glowAt(hx, hy, 150 + 60 * b, 'rgba(255,140,50,.95)', 0.55 + 0.35 * b); ctx.save(); ctx.translate(hx, hy); ctx.scale(1 + 0.25 * b, 1 + 0.25 * b); for (const [c, r] of [[INK, 44], ['#FF7A3C', 36], ['#FFE9A0', 19]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); } ctx.restore(); }
    }
    if (T.s === 'swirl' || T.s === 'mix') for (const x of T.pos) if (Math.random() < 0.7) S.puffs(T.mid + (x - T.mid) * all, -R(60, 420), 1, ['#2F3559', '#4C5686', '#242947'][Math.floor(R(0, 3))], 2);
  }
  function apart(f, g) {
    const T = f.trick, r = f.r, t = K.time, u = T.s === 'apart' ? ease((T.st - 0.35) / 0.6) : T.s === 'home' ? 1 - ease((T.st - 0.12) / 0.36) : 1, shake = T.s === 'apart' && T.st < 0.35 ? Math.sin(t * 90) * 12 : 0; let i = 0;
    ctx.save(); ctx.translate(r.x + shake, 0); ctx.scale(r.dir, 1);
    for (const q of g.parts) { if (q.n === 'head' || q.n === 'jaw') continue; const a = FLOAT[q.n], n = i++, x = q.v[0] + (a[0] - q.v[0]) * u, y = q.v[1] + (a[1] - q.v[1] + Math.sin(t * 2.6 + n * 1.9) * 26) * u; ctx.save(); ctx.translate(x, y); ctx.rotate((a[2] + Math.sin(t * 1.7 + n) * 14 + (T.s === 'home' ? T.st * 700 : 0)) * u * Math.PI / 180); King.alone(ctx, g, q.n); ctx.restore(); }
    ctx.restore();
    /* the skull */
    const big = T.s === 'skull' ? 1 - T.left / T.time : 0, hand = g.by.head.v, home = [r.x + r.dir * (hand[0] + 60 * u), hand[1] - 60 * u + Math.sin(t * 3) * 14 * u]; let x = home[0], y = home[1], z = 1, turn = 0, jaw = 8 + 12 * Math.abs(Math.sin(t * 11)) * u;
    if (T.s === 'skull') { const e = big < 0.3 ? -0.12 * Math.sin(big / 0.3 * Math.PI) : ease((big - 0.3) / 0.7); x += (f.p.x - r.dir * 250 - x) * e; y += (-130 - y) * Math.max(0, e); z = 1 + 0.55 * ease(big * 1.5); jaw = 14 + 34 * Math.abs(Math.sin(big * 13)); }
    if (T.s === 'home') { const e = Math.min(1, T.st / 0.34); x = f.p.x - r.dir * 250 + (home[0] - f.p.x + r.dir * 250) * e; y = -130 + (home[1] + 130) * e - Math.sin(e * Math.PI) * 240; z = 1.55 - 0.55 * e; turn = -e * 12.566; jaw = 40 * (1 - e); }
    if (T.s === 'skull') glowAt(x + r.dir * 60, y - 60, 380 * z, 'rgba(92,220,110,.9)', T.left < 0.8 * T.z ? 0.7 : 0.25);
    ctx.save(); ctx.translate(x, y); ctx.scale(r.dir * z, z); ctx.rotate(turn); const j = g.by.jaw; ctx.save(); ctx.translate(j.v[0] - hand[0], j.v[1] - hand[1]); ctx.rotate(jaw * Math.PI / 180); King.alone(ctx, g, 'jaw'); ctx.restore(); ctx.translate(-hand[0], -hand[1]); Art.draw(ctx, g, { only: 'head', eye: RED }); ctx.restore(); last = [x, y];
  }

  const T2 = {
    king: k => k in HINT, hint: k => HINT[k](), shout: k => SHOUT[k], won: k => WON[k],
    pose(f) {
      const T = f.trick, t = K.time, M = Cast.MOVE; if (T.k === 'catch') return T.s === 'aim' ? [M.kaim[0](t, 0.5), 13] : T.s === 'fly' ? [M.kaim[1], 34] : T.s === 'hold' ? [Object.assign(Cast.IDLE.tking(t, 0), { body: -8, neck: -6, head: 14, jaw: 26, arm: -30, x: -40 + Math.sin(t * 40) * 3 }), 14] : [Cast.STATE.tking.thrown, 20];
      if (T.k === 'boom') return T.s === 'wait' ? [M.kboom[0](t, 0.5), 12] : [M.kboom[1](t), 30]; if (T.k === 'blade') return T.s === 'wind' ? [M.khurl[0](t, 0.6), 14] : T.s === 'over' ? [M.khurl[1], 34] : T.s === 'stuck' ? [M.kbare[0](t), 12] : [M.kbare[1](t), 14]; return null;
    },
    boss(f, g, bot) { const T = f.trick; if (T.k === 'three') { if (T.s === 'swirl' && T.st < 0.35) return false; kings(f, g); return true; } if (T.k === 'bones') { apart(f, g); return true; } if (T.k === 'blade' && T.s !== 'wind') { const q = g.parts; g.parts = q.filter(p => p.n !== 'sword'); bot(0); g.parts = q; return true; } return false; },
    under(f) {
      const T = f.trick; if (T.k === 'boom') { const [W] = S.size, w = W / S.scale + 300; ctx.fillStyle = `rgba(14,18,40,${T.s === 'wait' ? 0.45 : 0.25})`; ctx.fillRect(S.cam.x - w / 2, -1900, w, 1960); }
      if (T.k === 'blade' && (T.s === 'shake' || T.s === 'home')) { const a = Math.min(T.x, f.r.x), b = Math.max(T.x, f.r.x), on = 0.25 + 0.2 * Math.sin(K.time * 24); ctx.fillStyle = `rgba(255,70,45,${on})`; ctx.fillRect(a, -230, b - a, 200); }
      if (T.k === 'bones' && T.s === 'skull' && T.left < 0.8 * T.z) { ctx.fillStyle = 'rgba(92,220,110,.25)'; ctx.beginPath(); ctx.ellipse(f.p.x, 8, 280, 26, 0, 0, 7); ctx.fill(); }
    },
    over(f, g) {
      const T = f.trick, p = f.p, r = f.r, t = K.time;
      if (T.k === 'catch') {
        const tip = spot(f, g, King.tip);
        if (T.s === 'aim') { const u = Math.min(1, T.st / T.wait); glowAt(tip[0], tip[1], 120 + 240 * u, 'rgba(160,205,255,.95)', 0.5 + 0.4 * u); if (Math.random() < 0.35 + 0.5 * u) { ctx.save(); zig(ctx, tip[0] + R(-320, 320), S.ceiling - 60, tip[0], tip[1], 8 + 8 * u, 3); ctx.restore(); } if (Math.random() < 0.7) { const a = R(0, 6.28); S.add({ k: 'spark', x: tip[0] + Math.cos(a) * 240, y: tip[1] + Math.sin(a) * 240, vx: -Math.cos(a) * 800, vy: -Math.sin(a) * 800, life: 0.28, s: 12, col: Y }); } mark(f, 'y', u); }
        if (T.s === 'fly') { const u = 1 - T.left / T.fly, d = Math.sign(p.x - r.x) || 1, x = tip[0] + (p.x - d * 90 - tip[0]) * u, y = tip[1] + (-175 - tip[1]) * u; glowAt(x, y, 210, 'rgba(255,240,140,.95)', 0.8); zig(ctx, x - d * Math.min(620, Math.abs(x - tip[0])), y - (y - tip[1]) * Math.min(1, 620 / Math.max(1, Math.abs(x - tip[0]))), x, y, 26, 5, 90); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 20); ctx.scale(86, 86); ctx.fillStyle = Y; ctx.strokeStyle = B; ctx.lineWidth = 0.14; ctx.fill(S.STAR); ctx.stroke(S.STAR); ctx.restore(); mark(f, 'y', u); closing(f, T.left, Y); }
        if (T.s === 'hold') { const b = 0.5 + 0.5 * Math.sin(t * 14); glowAt(p.x + p.dir * 90, -200, 300 + 60 * b, 'rgba(120,185,255,.95)', 0.5); for (let i = 0; i < 4; i++) { const a = i * 1.57 + t * 5, q = 170 + 40 * Math.sin(t * 17 + i); zig(ctx, p.x + p.dir * 70, -190, p.x + p.dir * 70 + Math.cos(a) * q * 1.3, -190 + Math.sin(a) * q, 8, i * 9, 90); } if (Math.random() < 0.6) S.sparks(p.x + p.dir * R(20, 160), -R(120, 280), 1, Math.random() < 0.5 ? PALE : Y, 800); S.hint(p.x, Math.max(S.ceiling + 110, -500), 'g', 0.75 + 0.2 * b); }
        if (T.s === 'back') { const u = Math.min(1, T.st / 0.3), x = p.x + (r.x - p.x) * u, w = T.big ? 58 : 30; glowAt(x, -260, T.big ? 520 : 300, 'rgba(190,225,255,.95)', 0.95); zig(ctx, p.x + p.dir * 120, -190, x, -190 - 210 * u, w, 5, T.big ? 190 : 110); if (T.big) zig(ctx, p.x + p.dir * 120, -190, x, -190 - 210 * u, 20, 55, 420); }
      }
      if (T.k === 'boom' && T.s === 'roll') for (const d of [-1, 1]) for (let i = 2; i >= 0; i--) { const q = T.r - i * 90; if (q < 120) continue; const x = r.x + d * q; ctx.save(); ctx.translate(x, 0); ctx.scale(d, 1); ctx.globalAlpha = i ? 0.45 - 0.13 * i : 1; ctx.lineCap = 'round'; for (const [c, w] of i ? [[PALE, 20]] : [[INK, 66], [B, 52], [Y, 34], ['#FFFFFF', 13]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.quadraticCurveTo(70, -210, -110, -430); ctx.stroke(); } ctx.restore(); if (!i && Math.random() < 0.7) { S.sparks(x, -R(0, 380), 1, Y, 500); if (Math.random() < 0.5) S.puffs(x, -8, 1, '#8791C4', 1.1); } }
      if (T.k === 'boom' && T.s === 'roll') { mark(f, 'y', 0.6); closing(f, T.left, Y, 0.45); }
      if (T.k === 'blade') {
        if (T.s === 'wind') mark(f, 'r', Math.min(1, T.st / (0.95 * T.z)));
        else { const spin = T.s === 'over', d = T.x >= r.x ? 1 : -1; ctx.save(); ctx.translate(T.x, -T.y);
          if (spin) ctx.rotate(d * T.st * 22); else if (T.s === 'home') { ctx.scale(T.d, 1); ctx.rotate(Math.sin(t * 60) * 0.03); } else { ctx.translate(0, -400); ctx.rotate(1.6 + (T.s === 'shake' ? Math.sin(t * 70) * 0.09 : Math.sin(T.st * 26) * 0.12 * Math.exp(-4 * T.st))); }
          if (T.s !== 'over') { const red = T.s !== 'stuck'; ctx.save(); const gl = ctx.createRadialGradient(230, 0, 10, 230, 0, 380); gl.addColorStop(0, red ? 'rgba(255,80,50,.9)' : 'rgba(150,195,255,.7)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gl; ctx.fillRect(-160, -400, 800, 800); ctx.restore(); }
          King.sword(ctx, g); ctx.restore(); if (T.s === 'home' || spin) S.sparks(T.x, -T.y, 2, T.s === 'home' ? RED : Y, 500);
          if (T.s === 'shake') { S.hint(T.x, Math.max(S.ceiling + 110, -560), 'r', Math.min(1, T.st / (0.85 * T.z))); if (Math.random() < 0.5) S.puffs(T.x, -8, 1, '#8791C4', 1); } if (T.s === 'stuck') S.hint(r.x + r.dir * 420, Math.max(S.ceiling + 110, -700), 'g', 0.8); if ((T.s === 'shake' || T.s === 'home') && !T.did) closing(f, T.left, RED); }
      }
      if (T.k === 'three' && T.s === 'look') { const u = T.st / T.time; for (let i = 0; i < 3; i++) if (T.alive[i] && u > 0.6) { zig(ctx, T.pos[i] + R(-60, 60), S.ceiling - 50, T.pos[i], -520, 6 + 10 * u, i, 120); } }
      if (T.k === 'bones') {
        if (T.s === 'fly') { const u = 1 - T.left / T.b.fly, d = Math.sign(p.x - r.x) || 1, a = (T.b.i * 137) % 5 * 0.4, x0 = r.x - d * 200 * Math.cos(a), y0 = -420 - 260 * Math.sin(a), x = x0 + (p.x - d * 60 - x0) * u, y = y0 + (-175 - y0) * u - Math.sin(u * Math.PI) * 190, col = T.b.red ? RED : '#FFC400'; glowAt(x, y, 190, T.b.red ? 'rgba(255,80,50,.9)' : 'rgba(255,214,70,.9)', 0.75); ctx.save(); ctx.translate(x, y); ctx.rotate(d * t * 15); boneShape(1.15, col); ctx.restore(); S.hint(x, y - 170, T.b.red ? 'r' : 'y', Math.max(0.3, u)); closing(f, T.left, T.b.red ? RED : Y); }
        if (T.s === 'skull' && last) { S.hint(last[0] + r.dir * 60, Math.max(S.ceiling + 110, last[1] - 420), 'g', T.left < 0.8 * T.z ? 0.9 : 0.4); if (T.left < 0.8 * T.z) closing(f, T.left, '#5CDC6E', 0.8 * T.z); }
      }
    },
    event(e, f, api, g) {
      const p = f.p, r = f.r, play = K.play, ym = -330;
      switch (e.type) {
        case 'strike': { const d = r.dir, x = r.x + d * 130; if (e.move === 'kslash') arc(x, -330, d, 420, -1.9, 0.75, Y); else if (e.move === 'kback') arc(x, -330, d, 430, 1, -1.3, Y); else if (e.move === 'kchop') { arc(x, -330, d, 470, -2.4, 0.7, RED); api.bolt(r.x + d * 480); play('thunder', { vol: 0.7 }); } else if (e.move === 'kstomp') { for (const q of [-1, 1]) for (let i = 1; i < 4; i++) K.fx({ x: r.x + d * 60 + q * i * 170, y: 0, life: 0.3 + i * 0.08, draw(c, u) { c.globalAlpha = 1 - u; zig(c, 0, 0, R(-30, 30), -190 + i * 30, 13, i, 90); } }); } else if (e.move === 'kthrust') K.fx({ x: r.x + d * 300, y: -250, real: true, life: 0.28, draw(c, u) { c.globalAlpha = 1 - u; c.scale(d, 1); zig(c, 0, 0, 620, 40, 30 * (1 - u), 2, 80); } }); return false; }
        case 'phase': S.puffs(r.x, ym, 40, '#2F3559', 4); S.puffs(r.x, ym, 20, '#4C5686', 3); for (let i = 0; i < 26; i++) { const a = R(0, 6.28), s = R(600, 1700); S.add({ k: 'puff', x: r.x + Math.cos(a) * 120, y: ym + Math.sin(a) * 120, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 200, life: R(0.5, 1), col: i % 3 ? '#2F3559' : '#4C5686', s: R(50, 110) }); } play('s_gale'); play('rattle', { vol: 0.8 }); K.at(3, () => { K.shout('HIS CLOUD IS GONE!', (r.x + p.x) / 2, -640, '#FFFBD6', 1.2, 1.6); }); K.stop('wind'); K.tempo(1.1); K.word('+30', p.x, -370, '#8FD0CE'); api.voice('cry', r.id); S.kick(28); S.add({ k: 'ring', x: r.x, y: ym, life: 0.7, s: 1100 }); K.bars(0); return true;
        case 'dead': if (e.who === 'r') { play('thunder'); white(0.8, 0.5); for (let i = 0; i < 7; i++) setTimeout(() => { if (K.f !== f) return; api.bolt(r.x + R(-620, 620)); if (i % 3 === 0) play('thunder', { vol: 0.5, rate: 1.1 }); }, 260 + i * 230); } return false;
        /* catch the lightning */
        case 'loose': play('buzz'); play('s_darts', { rate: 0.6 }); S.kick(12); white(0.35, 0.2); return true;
        case 'caught': K.at(3, () => { play('caught'); K.freeze(0.16); K.slow(0.35, 0.35); S.focus(p.x, -180, '#9FD0FF', 0.9, 0.14); S.add({ k: 'rays', real: true, under: true, x: p.x, y: -180, life: 0.9, s: 900, col: '#7FC4FF', r: R(0, 1) }); S.burst(p.x + p.dir * 120, -190, 260, '#FFFFFF'); S.burst(p.x + p.dir * 120, -190, 170, PALE); K.shout('CAUGHT IT!', p.x, -560, '#9FD0FF', 1.7, 1); }); K.lesson('caught', 'heavy', `You caught the lightning! ${K.key('heavy')} throws it back`, 'green'); return true;
        case 'boltMiss': play('thunder', { vol: 0.7 }); api.bolt(e.x); return true;
        case 'fizzle': play('guardBreak'); S.sparks(p.x, -190, 20, PALE, 600); say('Too late!', p.x, -390, '#C3CACE', 1); return true;
        case 'return': play('light3'); play('buzz', { rate: 1.3 }); play('heavyUp', { rate: 1.2 }); S.kick(16); K.freeze(0.05); return true;
        case 'struck': K.at(e.big ? 3 : 2, () => { play('thunder'); play(e.big ? 'hit4' : 'smash'); if (e.big) { api.bolt(r.x); setTimeout(() => K.f === f && api.bolt(r.x - 120), 110); setTimeout(() => K.f === f && api.bolt(r.x + 130), 200); white(0.7, 0.35); K.slow(0.25, 0.5); } K.freeze(e.big ? 0.24 : 0.1); S.kick(e.big ? 40 : 20); S.burst(r.x, ym, e.big ? 520 : 300, '#FFFFFF'); S.burst(r.x, ym, e.big ? 360 : 200, Y); S.sparks(r.x, ym, 40, PALE, 1700); S.add({ k: 'ring', x: r.x, y: ym, life: 0.6, s: 1100 }); }); api.voice('ow', r.id); api.hit(e.big ? 90 : 45); return true;
        /* flash... boom */
        case 'flash': lit = 1; white(0.85, 0.4); play('glint', { rate: 0.7 }); return true;
        case 'thunderRoll': play('thunder'); S.kick(18); K.shout('BOOM!', r.x, -640, Y, 1.7, 0.7); return true;
        case 'ringPass': if (e.did === 'perfect') { play('perfect'); S.burst(p.x + p.dir * 130, -200, 200, '#FFFFFF'); S.sparks(p.x, -200, 20, Y, 1200); K.freeze(0.06); api.hit(20); } return true;
        /* boomerang blade */
        case 'hurl': play('s_darts', { rate: 0.5 }); play('heavyUp', { rate: 0.8 }); S.kick(10); return true;
        case 'planted': play('s_drop'); play('s_flurry', { vol: 0.7 }); S.puffs(e.x, -10, 14, '#8791C4', 1.5); S.add({ k: 'crack', real: true, x: e.x, y: 8, life: 1, s: 260, col: B }); S.kick(16); K.shout('NO SWORD! HIT HIM!', (r.x + p.x) / 2, -560, '#8BE07E', 1.1, 1.1); return true;
        case 'recall': K.stop('wind'); play('cueR'); play('w_sharpen', { vol: 0.7, tag: 'wind' }); say('Behind you!', p.x, -400, '#F0694F', 1.2); return true;
        case 'homeward': K.stop('wind'); play('light3'); play('s_gale', { rate: 1.6, vol: 0.7 }); return true;
        case 'jab': play(e.heavy ? 'hit3' : 'hit2'); S.burst(r.x - p.dir * 120, ym + 80, e.heavy ? 200 : 110); S.sparks(r.x - p.dir * 120, ym + 80, 12, Y); K.freeze(e.heavy ? 0.08 : 0.04); S.kick(e.heavy ? 14 : 6); api.hit(e.heavy ? 34 : 14); return true;
        case 'ouch': play('hit4'); play('s_club'); api.voice('ow', r.id); S.burst(e.x, ym, 380, '#FFFFFF'); S.burst(e.x, ym, 240, Y); S.sparks(e.x, ym, 34, Y, 1500); K.freeze(0.18); S.kick(28); api.hit(70); return true;
        case 'gotIt': play('snap'); return true;
        /* three kings */
        case 'shuffle': play('dodge', { rate: 0.9 }); return true;
        case 'found': K.at(3, () => { play('hit4'); K.freeze(0.16); S.kick(28); S.burst(e.x, -300, 380, '#FFFFFF'); S.burst(e.x, -300, 250, '#FF7A3C'); S.sparks(e.x, -300, 36, Y, 1500); }); for (const x of f.trick ? f.trick.pos.slice(1) : []) S.puffs(x, -260, 18, '#4C5686', 3); api.voice('ow', r.id); return true;
        case 'fake': play('s_gale', { vol: 0.6, rate: 1.4 }); play('buzz', { rate: 1.4 }); S.puffs(e.x, -280, 26, '#4C5686', 3.2); say('Just a cloud!', e.x, -560, '#C3CACE', 1.2); return true;
        case 'threeZap': play('thunder'); for (const x of f.trick.pos) api.bolt(x); api.bolt(p.x); return true;
        /* bone storm */
        case 'boneGo': play('w_drop2', { rate: e.red ? 0.8 : 1.2, vol: 0.5 }); play(e.red ? 'cueR' : 'cueY'); return true;
        case 'boneHit': if (e.did !== 'dodge' && e.did !== 'safe') { play('bone', { rate: e.did === 'perfect' ? 1.3 : 1 }); S.burst(p.x + p.dir * 120, -190, e.did === 'perfect' ? 190 : 110, '#FFFBD6'); if (e.did === 'perfect') { const d = p.dir; K.fx({ x: p.x + d * 130, y: -200, vx: d * 1300, vy: -900, vr: 16, g: 1800, life: 0.7, draw() { boneShape(1, Y); } }); K.freeze(0.05); } } return true;
        case 'skullGo': play('cry_tking', { rate: 1.5, vol: 0.8 }); play('rattle'); K.shout('HIT THE SKULL!', (r.x + p.x) / 2, -680, '#8BE07E', 1.3, 1.1); K.lesson('skull', 'heavy', `Here comes his head! Knock it away with ${K.key('heavy')}`, 'green'); return true;
        case 'homerun': K.at(3, () => { play('hit4'); play('bone', { rate: 0.8 }); K.freeze(0.2); K.slow(0.3, 0.4); S.kick(32); S.burst(p.x + p.dir * 200, -200, 420, '#FFFFFF'); S.burst(p.x + p.dir * 200, -200, 280, Y); S.sparks(p.x + p.dir * 200, -200, 40, Y, 1700); K.shout(e.big ? 'HOME RUN!' : 'BONK!', p.x, -560, Y, 1.8, 1); }); return true;
        case 'chomp': play('s_bite'); play('bone', { rate: 0.7 }); S.kick(24); say('CHOMP!', p.x, -400, '#F0694F', 1.5); return true;
      } return false;
    },
    reset() { twin = null; last = null; lit = 0; },
  };
  window.SSKingShow = T2;
})();
