/* Titan: how the giant looks, sounds and comes apart. */
(function () {
  const K = Kit, C = VCore, { S, Art, ctx, R, INK } = K, play = K.play, PZ = C.P.z; 
  const sky = {
    spike: { sky: '#7FAE96', glow: '#F1EBB4', sun: '#FFF9DC', far: '#74A08A', crane: '#5B8573', near: '#4A705F', junk: '#3A594B', floor: '#51483C', line: '#665B4B' },
    grape: { sky: '#33415C', glow: '#93ABBE', sun: '#E2EDF2', far: '#4A5D80', crane: '#3B4C6A', near: '#2F3D58', junk: '#232D43', floor: '#303645', line: '#434B5C' },
    boss: { sky: '#14111F', glow: '#9A332C', sun: '#FF7A4A', far: '#2E1C30', crane: '#241727', near: '#1B1222', junk: '#120B18', floor: '#251E29', line: '#3A3140' },
  };
  let g, pieces = {}, flash = { p: 0, r: 0 }, jolt = { t: 9, amp: 0, d: 1 }, hot = {}, sil = 0, cut = null, glint = 0, stride = { p: 0, r: 0 }, bang = 0, heat = 0, tpose = {}, gone = {}, rings = 0;
  const sin = Math.sin, ramp = (u, a, b) => { u = Math.max(0, Math.min(1, (u - a) / (b - a))); return u * u * (3 - 2 * u); };
  const TAIL = { trike: [t => ({ tail1: 48 + sin(t * 12) * 10, body: 9, head: 24 }), { tail1: -72, body: -9, head: -14 }], spino: [t => ({ tail1: 42 + sin(t * 12) * 8, tail2: 32, tail3: 28, body: 16, neck: 12 }), { tail1: -36, tail2: -26, tail3: -18, body: -8, x: -20 }] };
  const POSEID = { spike: { drop: 'toss' }, grape: { drop: 'sharpen' }, boss: {} };
  const FALL = { trike: { legNB: -72, legNF: 70, legFB: -66, legFF: 66, y: 42, head: 34, tail1: -20, body: 4 }, spino: { legN: -86, legF: 78, y: 74, body: 24, neck: 34, head: 30, jaw: 26, arm: 40, tail1: -14 }, boss: { legNB: -74, legNF: 72, legFB: -68, legFF: 66, y: 112, neck1: 104, neck2: 20, head: -30, jaw: 30, tail1: -14, tail2: -8 } };
  const mine = k => ({ rex: 1, k });
  const top = f => -Math.min(900, g.r.h * f.r.d.z + 40), partY = (f, id) => { const q = f.r.d.parts[id], n = q.nodes[0], z = f.r.d.z, v = g.full.by[n].v; if (id === 'head') { const w = Art.where(g.r, n, f.r.d.art === 'boss' ? 120 : f.r.d.art === 'trike' ? 110 : 120, f.r.d.art === 'trike' ? -120 : -270); return Math.min(-60, w[1] * z); } return Math.max(-420, (v[1] + (id.startsWith('leg') ? 30 : 0)) * z); };
  const knock = (amp, d) => { jolt = { t: 0, amp, d }; };
  /* A torn-off piece, drawn by itself with its middle at 0,0. */
  function piece(id, z, dir, o) { const q = pieces[id]; ctx.save(); ctx.scale(dir * z, z); ctx.translate(-q.cx, -q.cy); Art.draw(ctx, q.bot, o || {}); ctx.restore(); }
  function makePieces(f) {
    pieces = {}; const off = { tail1: [-70, 12], legNF: [0, 34], legNB: [0, 34], legN: [0, 50], arm: [55, 10], head: [48, -40] };
    for (const id in f.r.d.parts) { const nodes = f.r.d.parts[id].nodes, v = g.full.by[nodes[0]].v, a = off[nodes[0]] || [0, 0], bs = f.r.d.art === 'boss' && id === 'head'; pieces[id] = { cx: v[0] + (bs ? 60 : a[0]), cy: v[1] + (bs ? 40 : a[1]), bot: Object.assign({}, g.full, { cur: {}, parts: g.full.parts.filter(q => nodes.includes(q.n)) }) }; }
  }
  const boomAt = (x, y, s, col) => { S.add({ k: 'star', x, y, life: 0.36, s, col: '#FFFFFF' }); S.add({ k: 'star', x, y, life: 0.46, s: s * 0.72, col: col || '#F2B632', r: 0.4 }); S.puffs(x, y, 4, '#5F6870', s / 110); };

  function event(e, f) {
    const p = f.p, r = f.r, z = r.d.z, at = o => C.at(f, o);
    switch (e.type) {
      case 'wind': case 'again': { glint = 0; const id = e.move === 'tail' ? 'tail' : e.move; if (e.type === 'wind') { play('w_' + id, { rate: r.id === 'boss' ? 0.95 : 0.78, tag: 'wind' }); play(e.red ? 'cueR' : 'cueY', { vol: 1 }); } else play('cueY', { rate: 1.2 }); break; }
      case 'strike': { K.stop('wind'); play('s_' + e.move, { rate: 0.85 }); play('s_slam', { rate: 1.1, vol: e.move === 'drop' ? 0.5 : 0.8 }); const x = e.x; if (e.move === 'charge') { S.kick(24); break; } S.puffs(x, -10, 22, '#C9B99A', 2.1); S.add({ k: 'wave', x, y: 4, life: 0.5, s: 620 }); S.add({ k: 'crack', real: true, x, y: 8, life: 1.1, s: e.move === 'drop' ? 180 : 400, col: '#FFB03A' }); K.scraps(x, -10, 8, ['#5F6870', '#8C959C', '#C97B3A'], 1); S.kick(e.move === 'drop' ? 14 : 30); break; }
      case 'crash': play('stun3'); S.kick(34); S.puffs(r.x + r.dir * 200, -120, 20, '#5F6870', 2); K.word('Crash!', r.x + r.dir * 150, -420, '#FFE27A', 1.4); break;
      case 'turn': play('stepB'); break;
      case 'swing': play('light' + (e.n + 1)); break;
      case 'dodge': play('dodge'); S.puffs(p.x, -10, 6, 'rgba(255,246,220,.6)'); break;
      case 'hit': { const x = p.x + p.dir * 120, y = Math.max(-300, Math.min(-90, partY(f, e.part))); hot[e.part] = 0.12;
        if (!e.open) { play('blocked', { rate: 1.25, vol: 0.8 }); S.sparks(x, y, 7, '#C3CACE', 600); S.kick(2); K.teach('hard', 'Too hard! Wait until a part glows, then hit it', '', 2.6); break; }
        const big = e.n === 2; play(big ? 'hit2' : 'hit1', { rate: 1 + e.n * 0.14 }); S.burst(x, y, big ? 170 : 105, '#FFFFFF'); S.burst(x, y, big ? 115 : 65, '#FFD23F'); S.sparks(x, y, big ? 26 : 13, '#FFE27A', big ? 1400 : 950); K.scraps(x, y, big ? 5 : 2, [g.r.pal.A, g.r.pal.S, g.r.pal.Y], 0.8); K.freeze(big ? 0.09 : 0.045); S.kick(big ? 16 : 7); knock(big ? 26 : 10, p.dir); if (big) S.add({ k: 'jaws', real: true, x, y, life: 0.36, s: 0.75, col: g.p.pal.A, dir: p.dir }); break; }
      case 'perfect': { const x = p.x + p.dir * 120, y = -170, col = '#8FE8E4'; play('perfect', { rate: 0.8 }); play('hit3', { vol: 0.8 }); S.add({ k: 'guard', real: true, x, y, life: 0.6, s: 1.5, dir: p.dir }); S.burst(x, y, 230, '#FFFFFF'); S.burst(x, y, 150, col); S.add({ k: 'ring', x, y, life: 0.5, s: 640 }); S.sparks(x, y, 40, col, 1700); S.add({ k: 'crack', real: true, x: p.x, y: 8, life: 1, s: 300, col }); S.puffs(p.x, -10, 12, '#C9B99A', 1.5); K.freeze(e.last ? 0.17 : 0.09); S.kick(24); knock(90, -r.dir); if (e.last) { K.slow(0.4, 0.22); S.focus(x, y, col, 0.65, 0.12); S.add({ k: 'rays', real: true, under: true, x, y, life: 0.6, s: 760, col, r: R(0, 1) }); K.shout('Perfect block!', p.x, -520, '#A9F5F0', 1.4); } break; }
      case 'dodged': play('dodged'); p.trail = true; K.slow(0.45, 0.2); S.focus(p.x, -130, '#9FD0FF', 0.7, 0.1); K.shout('Perfect dodge!', p.x, -520, '#BFE3FF', 1.3); break;
      case 'blocked': play('blocked'); S.sparks(p.x, -150, 14, '#8FD0CE'); S.kick(10); K.word('Blocked', p.x, -340, '#8FD0CE', 0.9); break;
      case 'hurt': play(e.dmg > 20 ? 'hurt3' : 'hurt2'); flash.p = 0.13; S.burst(p.x, -140, 150, '#F0694F'); S.sparks(p.x, -140, 18, '#FFF6DC'); K.freeze(0.11); S.kick(26); break;
      case 'exposed': play('cueG'); play('stun1', { vol: 0.7 }); if (e.best) K.word('Stuck!', at(r.parts[e.part].now), Math.max(top(f), partY(f, e.part) - 190), '#FFE27A', 1.2); K.teach('open', `${r.parts[e.part].name} is stuck and glowing. Run in and press ${K.key('light')}!`, 'yellow', 2.8); break;
      case 'free': break;
      case 'grab': K.stop('wind'); K.bars(1); play('w_sharpen', { rate: 1.6 }); play('ow_' + r.id, { rate: 0.75 }); S.focus(p.ripAt, partY(f, e.part), '#FFE27A', 1, 0.12); S.kick(12); break;
      case 'rip': { f.lastPiece = e.part; const y = partY(f, e.part), x = p.ripAt; gone[e.part] = 1; g.r = Object.assign({}, g.r, { parts: g.r.parts.filter(q => !r.d.parts[e.part].nodes.includes(q.n)) }); K.bars(0); K.freeze(0.2); K.slow(0.6, 0.25); boomAt(x + r.dir * 60, y, 200); S.add({ k: 'ring', x, y, life: 0.6, s: 800 }); S.add({ k: 'rays', real: true, under: true, x, y, life: 0.7, s: 1000, col: '#FFE27A', r: R(0, 1) }); S.sparks(x, y, 46, '#FFE27A', 1900); K.scraps(x, y, 16, [g.r.pal.A, g.r.pal.S, g.r.pal.Y], 1.2, 1.5); play('smash'); play('stun3', { vol: 0.9 }); play('cry_' + r.id, { rate: 0.8, vol: 0.8 }); S.kick(40); K.shout(r.d.parts[e.part].name.toUpperCase() + ' OFF!', S.cam.x, -760, '#FF9A3C', 1.45, 1.4); if (e.left) K.teach('throw', `You tore it off! Press ${K.key('light')} to throw it back`, 'yellow', 3); break; }
      case 'throw': play('heavyUp', { rate: 1.7 }); break;
      case 'thrown': play('leap', { rate: 0.7 }); play('light3', { rate: 0.8 }); break;
      case 'bonk': { const x = r.x, y = -r.d.half * z * 0.9 - 130; boomAt(x, y, 460, '#F0813F'); S.add({ k: 'ring', x, y, life: 0.55, s: 900 }); S.focus(x, y, '#FF9A3C', 0.7, 0.14); if (f.lastPiece) K.wreck(pieces[f.lastPiece].bot, x, y + 200, r.dir, z * 0.8, 1.2); K.scraps(x, y, 14, [g.r.pal.A, g.r.pal.S, g.r.pal.Y], 1.2, 1.4); play('hit4'); play('ow_' + r.id, { rate: 0.8 }); K.freeze(0.2); K.slow(0.5, 0.28); S.kick(40); knock(130, -Math.sign(p.x - x) || 1); flash.r = 0.14; K.shout('TAKE THAT!', x, -600, '#FFE27A', 1.7); break; }
      case 'down': play('s_slam', { rate: 0.7 }); play('landed', { rate: 0.7 }); setTimeout(() => { S.kick(44); S.puffs(r.x, -20, 40, '#C9B99A', 3); S.add({ k: 'wave', x: r.x, y: 4, life: 0.7, s: 1200 }); play('s_quake', { rate: 0.7 }); }, 500); K.heat(1); K.tempo(1.1); K.say(`He is down! Press ${K.key('light')} to finish him!`, 'yellow', 9); break;
      case 'exec': K.unsay(); K.bars(1); play('finisherUp'); break;
      case 'execCut': { sil = 0.4; K.freeze(0.36); play('hit4', { rate: 0.8 }); play('perfect', { rate: 0.6 }); S.kick(44); bang = 1.0; const x = r.x, y = -r.d.half * z * 0.6 - 90; S.sparks(x, y, 40, '#FFFFFF', 2200); break; }
      case 'dead': K.bars(0); K.stop('wind'); if (e.who === 'p') { play('dead_p'); K.freeze(0.2); S.explode(g.p, p.x, p.dir); break; }
        { const x = r.x, y = -r.d.half * z * 0.7 - 120; bang = 0; play('dead_r', { rate: 0.75 }); play('s_boiler', { rate: 0.8 }); play('smash', { rate: 0.7 }); K.freeze(0.12); K.slow(1.4, 0.3); boomAt(x, y, 900, '#F2B632'); S.add({ k: 'star', x, y, life: 0.9, s: 520, col: '#F0694F', r: 0.8 }); for (const s of [900, 1500, 2100]) S.add({ k: 'ring', x, y, life: 0.6 + s / 3000, s }); S.add({ k: 'rays', real: true, x, y, life: 1.1, s: 1800, col: '#FFE27A', r: 0.1 }); K.wreck(g.r, x, 40, r.dir, z, 1.35); K.scraps(x, y, 40, [g.r.pal.A, g.r.pal.S, g.r.pal.Y], 1.6, 1.8); S.puffs(x, y, 40, '#5F6870', 4); S.puffs(x, y, 20, '#F0813F', 3); S.kick(70); S.focus(x, y, '#FFE27A', 1.4, 0.05); K.shout('TITAN DOWN!', x, -620, '#FF9A3C', 2.2, 2.4); } break;
    }
  }

  /* The danger zone painted on the floor: it fills up until the blow lands. */
  function floorZone(z, u, red, live) {
    const [a, b] = z, w = b - a, col = red ? '224,60,40' : '255,200,40'; ctx.save(); ctx.beginPath(); ctx.moveTo(a, -4); ctx.lineTo(b, -4); ctx.lineTo(b + 34, 96); ctx.lineTo(a - 34, 96); ctx.closePath(); ctx.fillStyle = `rgba(${col},${live ? 0.75 : 0.28})`; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = `rgba(${col},.55)`; const m = (a + b) / 2, h = (w / 2 + 40) * u; ctx.fillRect(m - h, -10, h * 2, 120); ctx.restore(); ctx.lineWidth = 8; ctx.strokeStyle = `rgb(${col})`; ctx.setLineDash(live ? [] : [34, 18]); ctx.stroke(); ctx.restore();
  }
  function titanPose(f, dt) {
    const r = f.r, art = r.d.art, t = K.time * 0.8, m = r.mv, id = m && ((POSEID[r.id] || {})[m.id] || m.id); let q, k = 10;
    if (r.state === 'down' || r.state === 'exec') return [FALL[art], 5]; if (m && m.id === 'tail' && TAIL[art]) { const w = TAIL[art]; if (r.state === 'wind') return [w[0](t), 9]; if (r.state === 'act') return [w[1], 30]; }
    const st = r.state === 'stuck' ? (r.dizzy ? 'stun' : 'rec') : r.state === 'pain' ? 'thrown' : r.state === 'turn' ? 'idle' : r.state, shim = { state: st, t: r.state === 'stuck' ? 0.05 : r.t, dur: r.state === 'stuck' ? 9 : r.dur || 1, move: id ? { id, stuck: true } : null, walk: r.walk || (r.state === 'turn' ? 100 : 0) };
    if (m && m.id === 'tail' && r.state === 'stuck' && TAIL[art] && !r.dizzy) return [Object.assign({}, TAIL[art][1], { tail1: TAIL[art][1].tail1 + 30 + sin(K.time * 24) * 5 }), 8];
    [q, k] = Art.poseFor(g.r, 'r', { r: shim }, t); if (r.state === 'stuck') { q = Object.assign({}, q, { x: (q.x || 0) + sin(K.time * 30) * 4, neck1: q.neck1 }); } const limp = r.order.filter(a => a.startsWith('leg') && r.parts[a].gone).length; if (limp && r.state !== 'pain') q = Object.assign({}, q, { r: (q.r || 0) + (r.parts.legF && r.parts.legF.gone ? 5 : -4), y: (q.y || 0) + 8 * limp }); return [q, k * 0.8];
  }
  function draw(dt, real, f) {
    const p = f.p, r = f.r, z = r.d.z, phone = innerHeight < 500, boss = r.id === 'boss'; flash.p -= real; flash.r -= real; jolt.t += K.frozen ? 0 : real; sil -= real; for (const k in hot) hot[k] -= real;
    const cine = p.state === 'rip'; S.free = p.state === 'exec' || r.state === 'down' || f.over === 'win' || cine; const gap = Math.abs(p.x - r.x), mx = p.x * 0.55 + r.x * 0.45, need = (boss ? 980 : r.id === 'grape' ? 760 : 660) * (phone ? 0.74 : 1);
    if (p.state === 'exec' || r.state === 'exec') S.camera((p.x + r.x * 2) / 3, r.state === 'exec' && p.done ? 2500 : 2200, dt * 1.6); else if (f.over === 'win') S.camera(r.x, 2500, dt); else if (cine) S.camera(p.ripAt, 1450, dt * 1.5); else S.camera(mx, Math.max(1750, Math.min(2700, gap * 1.15 + 1150)), dt);
    const bodyLift = r.mv && r.mv.leap && r.state === 'wind' && r.dur - r.t < 0.5 ? 1 - (r.dur - r.t) / 0.5 : 0, rx = r.x + (bodyLift ? (r.land - r.x) * bodyLift : 0), ry = -sin(bodyLift * Math.PI) * 520;
    const [q, sp] = titanPose(f, dt); Art.animate(g.r, q, sp, dt);
    const PULL = { body: -26, neck: 22, head: 22, jaw: -4, arm: -30, legN: -34, legF: 34, x: sin(K.time * 60) * 7 }, HOLD = Object.assign(Art.idlePose(g.p, K.time, p.walk / 330), { arm: -140, neck: -10, head: -26, jaw: 26, body: -6 });
    const pp = cine ? (p.t < 0.85 ? [PULL, 24] : [HOLD, 30]) : p.state === 'throw' ? (p.t < 0.24 ? [{ body: -32, neck: -16, head: -26, arm: -170, x: -40, legF: -20 }, 24] : [{ body: 36, neck: 14, head: 6, arm: 50, x: 56, legN: -26, legF: 20 }, 50]) : p.state === 'exec' ? [p.t < 0.22 ? { body: 30, by: 34, neck: -10, head: -14, jaw: 30, arm: -100, legN: 30, legF: -30 } : { body: 30, neck: 10, head: 4, jaw: 40, arm: 70, legN: -40, legF: -50, tail1: 26 }, 30] : p.carry && p.state === 'idle' ? [HOLD, 16] : Art.poseFor(g.p, 'p', f, K.time); Art.animate(g.p, pp[0], pp[1], dt);
    S.begin(r.id, need, K.touch, K.time, dt);
    const [W] = S.size, vw = W / S.scale; if (r.id === 'grape') { ctx.strokeStyle = 'rgba(214,228,240,.45)'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 46; i++) { const x = S.cam.x - vw / 2 + ((i * 197.3 + K.time * 260) % vw), y = -((i * 331.7 - K.time * 2300) % 1300 + 1300) % 1300; ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 70); } ctx.stroke(); } else if (boss && Math.random() < 0.4) S.add({ k: 'spark', x: S.cam.x + R(-0.6, 0.6) * vw, y: -10, vx: R(-60, 60), vy: R(-260, -90), life: R(1.5, 3), s: R(4, 8), col: '#FF8A4A' });
    const zn = C.zone(f), m = r.mv, tell = r.state === 'wind' || r.state === 'act'; if (zn && tell) { if (m.mark) S.mark(r.mark, m.mark, r.state === 'wind' ? Math.min(1, r.t / r.dur) : 1); else floorZone(zn, r.state === 'wind' ? Math.min(1, r.t / r.dur) : 1, m.red, r.state === 'act'); }
    K.drawFx(dt, real, true); const dark = sil > 0; if (dark) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#FFD23F'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 0.3927 + 0.1, w = i % 2 ? 0.05 : 0.1; ctx.moveTo(r.x, -260); ctx.lineTo(r.x + Math.cos(a - w) * 3500, -260 + Math.sin(a - w) * 3500); ctx.lineTo(r.x + Math.cos(a + w) * 3500, -260 + Math.sin(a + w) * 3500); } ctx.fill(); }
    const sting = K.frozen && jolt.t < 0.02, push = sting ? sin(K.clock * 95) * Math.min(16, jolt.amp * 0.25) : jolt.amp * 0.6 * jolt.d * Math.exp(-6 * jolt.t);
    const titan = () => {
      if (r.state === 'dead') return; const shake = r.state === 'exec' && p.done ? sin(K.clock * 70) * 10 : 0;
      K.bot(g.r, rx + push + shake, ry, r.dir, dark ? { z, tint: '#1A1420', shadow: false } : { z, flash: flash.r > 0, eye: tell ? (m.red ? '#FF3B22' : '#FFC400') : r.state === 'stuck' ? '#FFFFFF' : 0, core: r.left <= 1 ? '#FF5A1F' : 0 });
      if (dark) return; // the exposed part glows, and a part that was just hit flashes
      for (const k of r.order) { const o = r.parts[k]; if (gone[k]) continue; const lit = o.open > 0, h = hot[k] > 0; if (!lit && !h) continue; const sub = Object.assign({}, g.r, { parts: g.r.parts.filter(a => r.d.parts[k].nodes.includes(a.n)) }); K.bot(sub, rx + push, ry, r.dir, { z, tint: h ? '#FFFFFF' : '#FFE27A', alpha: h ? 0.9 : 0.4 + 0.25 * sin(K.time * 14), shadow: false }); }
      for (const k of r.order) if (gone[k] && Math.random() < 0.18) { const o = r.d.parts[k]; S.sparks(C.at(f, o.at * 0.8), Math.min(-120, partY(f, k)), 3, '#FFE27A', 500); if (Math.random() < 0.4) S.puffs(C.at(f, o.at * 0.8), Math.min(-120, partY(f, k)), 1, '#4C555D', 1.4); }
    };
    const player = () => {
      if (p.state === 'dead') return; const rolling = p.state === 'dodge' && p.t < C.P.dodge, roll = rolling ? p.dd * p.dir * Math.PI * 2 * (p.t / C.P.dodge) : 0; let x = p.x, y = 0, spin = roll;
      if (p.state === 'exec' && p.t < 0.75) { const u = ramp(p.t, 0.22, 0.58), v = ramp(p.t, 0.6, 0.75); x = p.x0 + (r.x - p.x0) * u; y = -u * 860 + v * 700; spin = v ? 0.9 * p.dir * p.dir : -u * 0.6; if (p.t > 0.22) S.sparks(x, y - 100, 2, '#FFE27A', 500); }
      if (rolling && p.trail && Math.abs(p.x - (p.gx || 0)) > 60) { p.gx = p.x; const c = K.snap(g.p), d = p.dir; K.fx({ under: true, real: true, x: p.x, y: 0, life: 0.6, draw(c2, u) { c2.scale(d * PZ, PZ); c2.translate(0, -120); c2.rotate(roll); c2.scale(0.82, 0.82); c2.translate(0, 130); c2.globalAlpha = 0.5 * (1 - u); Art.draw(c2, c, { tint: '#7FC4FF' }); } }); } if (!rolling) p.trail = false;
      K.bot(g.p, x, y, p.dir, dark ? { z: PZ, tint: '#1A1420', shadow: false } : { z: PZ, flash: flash.p > 0, roll: spin, alpha: rolling || (p.safe > 0 && !p.carry && sin(K.time * 40) > 0) ? 0.72 : 1 });
      const held = p.carry || (cine && p.t > 0.85 && !r.left ? null : null); if (held && !dark) { const back = p.state === 'throw' ? -90 : 0; ctx.save(); ctx.translate(p.x + p.dir * (20 + back), -345 + sin(K.time * 9) * 6); ctx.rotate(p.dir * (held === 'tail' ? 0.25 : held.startsWith('leg') ? 1.4 : 0.1)); piece(held, z * 0.72, p.dir); ctx.restore(); }
      if (cine && p.t < 0.85) { const y2 = partY(f, p.part); S.sparks(p.ripAt, y2, 3, '#FFE27A', 900); S.kick(6); if (Math.random() < 0.3) K.scraps(p.ripAt, y2, 1, [g.r.pal.S, g.r.pal.A], 0.7); }
      if (p.state === 'block') { ctx.save(); ctx.translate(p.x, 0); ctx.scale(p.dir * PZ, PZ); ctx.lineCap = 'round'; const fr = p.t < f.level.perfect + f.m.guard && p.fresh; for (const [c, w] of [[INK, 38], [fr ? '#FFFFFF' : '#8FD0CE', 25]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(172, -330); ctx.quadraticCurveTo(236, -170, 172, -12); ctx.stroke(); } ctx.restore(); }
    };
    titan(); player();
    if (f.fly) { const y = f.fly, u = y.u || 0, Y = -345 - sin(u * Math.PI) * 260 + u * 60; if (!f.over) { ctx.save(); ctx.translate(y.x, Y); ctx.rotate(y.t * 26 * y.dir); piece(f.lastPiece, z * 0.72, y.dir); ctx.restore(); S.sparks(y.x, Y, 4, '#FF9A3C', 500); S.puffs(y.x, Y, 1, '#F0813F', 1.6); } }
    if (r.state === 'act' && m && m.linger) for (let i = 0; i < 5; i++) S.add({ k: 'puff', x: C.at(f, 330), y: -430, vx: r.dir * R(300, 1300), vy: R(200, 900), life: R(0.3, 0.6), col: ['#F2B632', '#F0813F', '#E0523C'][i % 3], s: R(50, 95) });
    if (r.state === 'exec' && p.done) { bang -= real; if (Math.random() < 0.5) { const x = r.x + R(-1, 1) * r.d.half * z * 1.2, y = -R(60, 480); boomAt(x, y, R(120, 260), ['#F2B632', '#F0813F', '#F0694F'][Math.floor(R(0, 3))]); play('burn', { rate: R(0.8, 1.3), vol: 0.6 }); S.kick(16); } }
    /* a bouncing arrow over the part to hit */
    const open = C.exposed(f)[0]; if (open && p.state !== 'rip') { const x = C.at(f, open.now), y = Math.max(-560, partY(f, open.id) - 150) - Math.abs(sin(K.time * 7)) * 34, u = open.hp / open.max; ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.fillStyle = '#FFD23F'; ctx.beginPath(); ctx.moveTo(-26, -70); ctx.lineTo(26, -70); ctx.lineTo(26, -26); ctx.lineTo(56, -26); ctx.lineTo(0, 34); ctx.lineTo(-56, -26); ctx.lineTo(-26, -26); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.fillStyle = INK; ctx.fillRect(-92, -112, 184, 28); ctx.fillStyle = '#E0523C'; ctx.fillRect(-85, -105, 170 * Math.max(0, u), 14); ctx.restore(); }
    const left = C.left(f), inz = zn && p.x > zn[0] - 40 && p.x < zn[1] + 40;
    if (left !== null && left < 0.24 && !glint) { glint = 1; play('glint'); if (!gone.head) { const w = Art.where(g.r, 'head', r.id === 'spike' ? 106 : 96, r.id === 'spike' ? -116 : -286); S.add({ k: 'star', x: rx + w[0] * r.dir * z, y: w[1] * z + ry, life: 0.24, s: 90, col: '#FFFFFF' }); } }
    if (left !== null && inz && left < 0.13 && p.state !== 'dodge') { if (m.red) K.lesson('dodge', 'dodge', `Red floor: you can't block this. Press ${K.key('dodge')} to dodge!`, 'red'); else K.lesson('block', 'block', `Yellow floor: press ${K.key('block')} just before it lands!`, 'yellow'); }
    K.drawFx(dt, real); S.end(dt, () => { if (tell && !gone.head && r.state === 'wind' && !phone) { const w = Art.where(g.r, 'head', 100, r.id === 'spike' ? -200 : -330); S.hint(rx + w[0] * z * r.dir, Math.max(S.ceiling + 90, w[1] * z - 60), m.red ? 'r' : 'y', r.t / r.dur); } });
    if (p.walk) { stride.p += dt * 4; if (stride.p > 1) { stride.p = 0; play('step', { vol: 0.8 }); } } if (r.walk || r.state === 'turn') { stride.r += dt * 1.8; if (stride.r > 1) { stride.r = 0; play('stepB', { rate: 0.8 }); S.kick(9); S.puffs(r.x + r.dir * 80, -6, 5, '#C9B99A', 1.4); } }
    const h = r.left <= 1 ? 1 : r.left <= 3 ? 0.65 : 0; if (h !== heat && r.state !== 'down') K.heat(heat = h);
  }
  function hud(dt, f) {
    const p = f.p, r = f.r; K.bar('.me .hp', p.hp / p.max, dt); document.querySelectorAll('.parts div').forEach(n => { const q = r.parts[n.dataset.p]; n.firstElementChild.style.transform = `scaleX(${q.gone ? 0 : q.hp / q.max})`; n.classList.toggle('gone', q.gone); n.classList.toggle('open', q.open > 0 && !q.gone); });
    const ready = p.carry || r.state === 'down', b = document.querySelector('#pad .light'); b.classList.toggle('ready', !!ready); b.textContent = p.carry ? 'Throw' : r.state === 'down' ? 'Finish' : 'Attack'; const k = document.getElementById('k_light'); if (k) k.classList.toggle('ready', !!ready);
  }
  let demo;
  K.game({ sky, arena: C.W, rules: C,
    id: 'titan', title: 'Titan', sub: 'Dodge the giant. Tear him apart. Throw the pieces back.', titleMusic: 'grape',
    buttons: [{ k: 'light', name: 'Attack', key: 'A', codes: ['KeyA'] }, { k: 'block', name: 'Block', key: 'S', codes: ['KeyS'] }, { k: 'dodge', name: 'Dodge', key: 'D', codes: ['KeyD', 'Space'] }],
    how: [[['dodge'], 'on red floor.'], [['block'], 'on yellow floor, just before it lands.'], [['light'], 'the part that glows until you can rip it off.']],
    stages: C.stages.map(id => ({ id, name: { spike: 'Mega Spike', grape: 'Mega Grape', boss: 'Titan Rex' }[id], music: id })),
    create: C.create, step: C.step, event, draw, hud, endTime: 3.6,
    hudHTML: f => `<div class="side me"><b>Rustjaw</b><div class="bar hp"><i class="trail"></i><i class="fill"></i></div></div><div class="side foe"><b>${f.r.d.name}</b><div class="parts">${f.r.order.map(k => `<div data-p="${k}"><i></i><span>${f.r.parts[k].name}</span></div>`).join('')}</div></div>`,
    start(f) { const full = Art.make(f.r.d.art); g = { p: Art.make('rex', { arms: 'drill' }), r: Art.make(f.r.d.art), full }; gone = {}; hot = {}; heat = 0; flash = { p: 0, r: 0 }; jolt.t = 9; sil = 0; bang = 0; makePieces(f); S.camera(1500, 2200, 0, true); SSSound.prepare(f.r.id); setTimeout(() => { play('cry_' + f.r.id, { rate: 0.72 }); S.kick(26); }, 350); K.say(f.r.d.name, 'red', 1.5); },
    result(f, win) { const s = f.stats; return win ? { title: f.r.id === 'boss' ? 'Every titan is down!' : 'Titan down!', lines: [], tally: [['perfect blocks', s.perfect], ['perfect dodges', s.dodged], ['pieces thrown', s.thrown]] } : { title: 'Squashed!', lines: [f.r.left <= 1 ? 'So close! Only one part was left.' : 'Watch the floor. Red means roll, yellow means block.'], tally: [['parts ripped off', s.ripped + ' of 4'], ['perfect blocks', s.perfect]] }; },
    drawTitle(dt) { if (!demo) demo = [Art.make('rex', { arms: 'drill' }), Art.make('boss')]; S.camera(1700, 2100, dt, true); S.floorAt = 0.55; Art.animate(demo[1], Art.idlePose(demo[1], K.time * 0.6), 5, dt); Art.animate(demo[0], Art.idlePose(demo[0], K.time), 10, dt); S.begin('boss', innerHeight < 500 ? 760 : 1050, false, K.time, dt); K.bot(demo[1], 1700 + 420, 0, -1, { z: 1.6 }); K.bot(demo[0], 1700 - 560, 0, 1, { z: 0.8 }); if (Math.random() < 0.4) S.add({ k: 'spark', x: 1700 + R(-1000, 1000), y: -10, vx: R(-40, 40), vy: R(-260, -90), life: 3, s: 7, col: '#FF8A4A' }); S.end(dt); },
  });
})();
