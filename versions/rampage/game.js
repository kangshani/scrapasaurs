/* Rampage: how the chaos looks, sounds and feels. */
(function () {
  const K = Kit, C = VCore, { S, Art, ctx, R, INK } = K, play = K.play;
  const sky = {
    spike: { sky: '#8FD3E8', glow: '#FCE9A9', sun: '#FFFFFF', far: '#7DBFC4', crane: '#5FA7AE', near: '#4C8F96', junk: '#3B757C', floor: '#C98B4E', line: '#B0743B' },
    grape: { sky: '#2B1B4D', glow: '#B14A8F', sun: '#FFD9F0', far: '#4A2A6E', crane: '#3B2160', near: '#2E1A4E', junk: '#21123B', floor: '#3A2B57', line: '#4D3A70' },
    boss: { sky: '#3A1712', glow: '#FF7A2E', sun: '#FFE27A', far: '#74291A', crane: '#5A2015', near: '#451911', junk: '#2F110C', floor: '#33211F', line: '#4B302B' },
    bill: { sky: '#F3B95F', glow: '#FFF0C4', sun: '#FFFFFF', far: '#D79B4E', crane: '#B57C36', near: '#94622A', junk: '#734A1F', floor: '#8B5E33', line: '#754C27' },
    jet: { sky: '#57B7E0', glow: '#F1FBFF', sun: '#FFF6C9', far: '#9AD3E8', crane: '#74BAD4', near: '#559DB9', junk: '#3F819C', floor: '#6E8794', line: '#5A727E' },
    tri: { sky: '#3A1258', glow: '#FF7AB0', sun: '#FFE27A', far: '#6A2A80', crane: '#53206A', near: '#401754', junk: '#2E0F3F', floor: '#4A2A5E', line: '#603A78' },
    reef: { sky: '#F7A072', glow: '#FFE7B8', sun: '#FFFFFF', far: '#7FB7B5', crane: '#5E9A9C', near: '#3F7F86', junk: '#2D656E', floor: '#1F6F86', line: '#2F87A0' },
    clouds: { sky: '#7C9FE0', glow: '#FDF1F7', sun: '#FFF3C4', far: '#C3D4F2', crane: '#A4BBE4', near: '#E6EEFA', junk: '#C9D8F0', floor: '#8FA9D6', line: '#A9BFE3' },
  };
  const LOOK = { nip: { art: 'rex', z: 0.38, A: '#7DB93B', B: '#55872A', L: '#C6E88F', col: '#7DB93B', wind: 'pounce' }, saw: { art: 'spino', z: 0.42, A: '#C2458E', B: '#8B2C66', L: '#F0A3CF', Y: '#F2B632', col: '#C2458E', wind: 'flurry' },
    tank: { art: 'trike', z: 0.5, A: '#6F7F8A', B: '#4F5C66', L: '#B9C6CE', Y: '#A9B4BB', col: '#8C959C', wind: 'charge' }, gun: { art: 'rex', z: 0.4, A: '#E9A92F', B: '#B87D18', L: '#FFE19A', eq: { ranged: 'fire' }, col: '#E9A92F', wind: 'late' }, bomb: { col: '#E0523C' }, spike: { col: '#D2452F' }, grape: { col: '#7C5BB0' }, bigfin: { col: '#4B5FC4' }, bigbeak: { col: '#F28C38' },
    hop: { col: '#2FA56E' }, bat: { col: '#7B66D6' }, mole: { col: '#8B5E3C' }, snake: { col: '#3BB5A4' }, turtle: { col: '#3E7F4F' }, roller: { col: '#B0478F' }, medic: { col: '#F4F8FA' }, magnet: { col: '#4F6FB0' }, stack: { col: '#E0688F' }, gold: { col: '#FFD23F' }, finny: { col: '#4B5FC4' }, squirt: { col: '#2C8FB5' }, shelly: { col: '#E0688F' }, flit: { col: '#F28C38' }, glider: { col: '#9A6FC7' }, egger: { col: '#37B6C9' } };
  let g, sprites = {}, elites = {}, flash = 0, sizeV = 0.8, eatStreak = 0, eatAt = 0, popped = [], shoutAt = 0, blockAt = -9, dugAt = -9, metAt = -9, comboPop = 0, stride = 0, ringAt = 0;

  /* ---- the crowd is drawn from ready-made pictures, so thirty robots cost very little ---- */
  function picture(w, h, draw) { const q = 1.35, c = document.createElement('canvas'); c.width = Math.ceil(w * q); c.height = Math.ceil(h * q); const x = c.getContext('2d'); x.scale(q, q); x.translate(w / 2, h - 14); draw(x); return { c, w, h }; }
  function build() {
    for (const k in LOOK) { const L = LOOK[k]; if (!L.art) continue; const b = Art.make(L.art, L.eq || {}); b.pal = Object.assign({}, b.pal, { A: L.A, B: L.B, L: L.L }, L.Y ? { Y: L.Y } : {});
      const shot = (pose, o) => { b.cur = {}; Art.animate(b, pose, 999, 1); return picture(520 * L.z, 400 * L.z, x => { x.scale(L.z, L.z); Art.draw(x, b, o || {}); }); }, f = (st, t, dur) => Art.poseFor(b, 'r', { r: { state: st, t, dur: dur || 1, move: { id: L.wind }, walk: 0 } }, t)[0];
      const walk = [0, 1, 2, 3].map(i => shot(Art.idlePose(b, i * Math.PI / 2 / 11, 1))), pose2 = f('act', 0.05); sprites[k] = { walk, wind: [shot(f('wind', 0.45), { eye: '#FFE27A' }), shot(f('wind', 0.6), { eye: '#FFC400' })], leap: shot(pose2, { eye: '#FFC400' }), fly: shot({ r: 0, head: -20, jaw: 34, arm: -70, legN: -40, legF: 40, legNF: -30, legNB: 30, tail1: 20 }), white: shot(pose2, { flash: 1 }), bot: b }; }
    const bomb = (lit, st) => picture(150, 150, x => { x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 7; x.fillStyle = '#8C959C'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 20, -26); x.lineTo(s * (20 + st * 12), -2); x.stroke(); x.beginPath(); x.rect(s * (20 + st * 12) - 15, -8, 30, 9); x.fill(); x.stroke(); }
      x.fillStyle = lit === 2 ? '#FFFFFF' : lit ? '#FF7A3C' : '#D8432B'; x.beginPath(); x.arc(0, -62, 42, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#4C555D'; x.fillRect(-14, -116, 28, 16); x.strokeRect(-14, -116, 28, 16); x.fillStyle = '#FFF6DC'; x.beginPath(); x.arc(16, -68, 13, 0, 7); x.arc(-12, -68, 13, 0, 7); x.fill(); x.lineWidth = 4; x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(20, -66, 5, 0, 7); x.arc(-8, -66, 5, 0, 7); x.fill(); x.beginPath(); x.moveTo(-26, -86); x.lineTo(-2, -78); x.moveTo(30, -86); x.lineTo(8, -78); x.lineWidth = 6; x.stroke(); });
    sprites.bomb = { walk: [bomb(0, 1), bomb(0, 0), bomb(0, -0.6), bomb(0, 0)], wind: [bomb(0, 0), bomb(1, 0)], leap: bomb(1, 0), fly: bomb(1, 0.5), white: bomb(2, 0) };
    Object.assign(sprites, SSCritters.sprites(picture));
  }
  const paint = (s, x, y, dir, z, rot) => { ctx.save(); ctx.translate(x, y); if (rot) { ctx.translate(0, -s.h * 0.4); ctx.rotate(rot); ctx.translate(0, s.h * 0.4); } ctx.scale(dir * z, z); ctx.drawImage(s.c, -s.w / 2, 14 - s.h, s.w, s.h); ctx.restore(); };

  const big = () => g ? sizeV : 1;
  function event(e, f) {
    const p = f.p, z = p.size;
    switch (e.type) {
      case 'wave': if (e.n) { K.say(e.last ? 'Last wave!' : `Wave ${e.n + 1}`, e.last ? 'red' : '', 1.5); play('prize', { vol: 0.6 }); K.heat(e.last ? 1 : e.n > 1 ? 0.65 : 0); } break;
      case 'meet': { const [n, t] = SSCritters.NAMES[e.k]; if (K.clock - metAt > 3.5) { metAt = K.clock; K.teach('meet_' + e.k, `${n}! ${t}`, 'yellow', 3); } else f.met[e.k] = 0; break; } // one newcomer at a time; the others are introduced by the next of their kind
      case 'shell': play('knocked', { rate: 0.75 }); play('hit3', { vol: 0.6 }); S.burst(e.x, -60, 120, '#FFFFFF'); K.freeze(0.06); S.kick(10); K.word('Strike!', e.x, -190, '#8BE07E', 1); break;
      case 'bubble': play('glint', { rate: 1.4 }); S.add({ k: 'ring', x: e.x, y: -70, life: 0.3, s: 150 }); S.sparks(e.x, -70, 8, '#7FE3E0', 700); break;
      case 'heal': play('heal', { vol: 0.6, rate: 1.2 }); S.add({ k: 'ring', x: e.x, y: -80, life: 0.5, s: 620 }); break;
      case 'popup': play('stun3', { vol: 0.5, rate: 1.4 }); S.puffs(e.x, -10, 16, '#A07C50', 1.5); K.scraps(e.x, -10, 7, ['#8A6A45', '#6B5033'], 0.9); S.kick(12); break;
      case 'egg': play('s_drop', { vol: 0.5, rate: 1.4 }); S.burst(e.x, -40, 130, '#FFF6DC'); S.burst(e.x, -40, 70, '#FFD23F'); K.scraps(e.x, -30, 6, ['#FFF6DC', '#F0A3CF'], 0.7, 0.7); S.puffs(e.x, -10, 7, '#FFF6DC', 1.1); S.kick(8); break;
      case 'land': play('flap', { vol: 0.5 }); S.puffs(e.x, -8, 6, '#FFFFFF', 0.9); break;
      case 'plop': play('landed', { vol: 0.6, rate: 1.3 }); S.puffs(e.x, -8, 9, '#E8D3A8', 1.2); S.add({ k: 'wave', x: e.x, y: 4, life: 0.35, s: 170 }); S.kick(8); break;
      case 'escape': K.word('Got away!', e.x, -170, '#FFD23F', 1); play('dodge', { rate: 1.3 }); S.puffs(e.x, -40, 10, '#FFFFFF', 1.4); break;
      case 'elite': play('cry_' + (C.KIND[e.k].cry || e.k)); K.say(C.KIND[e.k].name + ' joins in!', 'red', 2); break;
      case 'swing': play('light' + (e.n + 1), { rate: 1.15 / Math.sqrt(z), vol: 0.75 }); break;
      case 'bite': { const x = p.x + p.dir * 170 * z, y = -120 * z; if (!SSGearShow.armed(f)) S.add({ k: 'slash', real: true, x: p.x + p.dir * 70 * z, y, life: 0.24, s: 150 * z, col: e.n === 2 ? '#FFD23F' : '#FFF6DC', dir: p.dir, r0: e.n === 1 ? 1.4 : 0.7 }); if (!e.hits) break; if (e.ender) { K.ender(e, x, y, z, e.hits > 1 ? e.hits + ' at once!' : ''); break; }
        if (e.n === 2) { if (!SSGearShow.armed(f)) S.add({ k: 'jaws', real: true, x, y, life: 0.36, s: 0.62 * z, col: g.pal.A, dir: p.dir }); play('hit2', { rate: 1.1 / Math.sqrt(z) }); S.add({ k: 'ring', x, y, life: 0.35, s: 260 * z }); } else play('hit1', { rate: 1 + e.n * 0.15 });
        S.burst(x, y, (60 + e.n * 25) * z, '#FFFFFF'); S.sparks(x, y, 6 + e.hits * 3, '#FFE27A', 900); K.freeze(0.028 + Math.min(0.07, e.hits * 0.012) + (e.n === 2 ? 0.03 : 0)); S.kick(3 + e.hits * 2 + e.n * 2); break; }
      case 'heavy': play('heavyUp', { rate: 1.45, vol: 0.8 }); break;
      case 'smash': { if (e.ender) { K.ender(e, p.x + p.dir * 60 * z, -70 * z, z, e.hits > 1 ? e.hits + ' at once!' : ''); break; } const x = p.x + p.dir * 60 * z, k = e.big ? 1.7 : 1; S.add({ k: 'crack', real: true, x, y: 8, life: 0.9, s: 330 * z * k, col: e.big ? '#7FC4FF' : '#FFB03A' }); S.add({ k: 'wave', x, y: 4, life: 0.4, s: 520 * z * k }); S.add({ k: 'ring', x, y: -60, life: 0.45, s: 430 * z * k }); S.puffs(x, -10, 14, '#E8D3A8', 1.5 * z); K.scraps(x, -10, 8, ['#5F6870', '#C97B3A', '#8C959C'], 0.9 * k, z); S.burst(x, -70 * z, 170 * z * k, '#FFFFFF');
        play(e.hits > 2 || e.big ? 'smash' : 'hit3', { rate: 1.05 / Math.sqrt(z) }); K.freeze(0.05 + Math.min(0.13, e.hits * 0.014)); S.kick(14 + Math.min(22, e.hits * 2)); if (e.big) { K.slow(0.4, 0.3); S.focus(x, -100, '#9FD0FF', 0.6, 0.12); } if (e.hits >= 6) K.shout(e.hits + ' AT ONCE!', p.x, -330 * z - 60, '#FF9A3C', 1.3); break; }
      case 'roll': play('hit1', { rate: 1.3, vol: 0.6 }); S.burst(e.x, -60, 60, '#FFFFFF'); break;
      case 'dodge': play('dodge'); S.puffs(p.x, -10, 6, 'rgba(255,246,220,.7)', z); break;
      case 'perfect': { const s = Math.sign(e.x - p.x) || p.dir, x = p.x + s * 110 * z, y = -130 * z, col = '#FFE27A'; play('perfect', { rate: e.elite ? 0.8 : 1.05 }); play('hit3', { vol: 0.6 }); S.add({ k: 'guard', real: true, x, y, life: 0.45, s: 0.95 * z, dir: s }); S.burst(x, y, 170 * z, '#FFFFFF'); S.burst(x, y, 110 * z, col); S.add({ k: 'ring', x, y, life: 0.45, s: 420 * z }); S.add({ k: 'wave', x: p.x, y: 4, life: 0.35, s: 420 * z }); for (let i = 0; i < 24; i++) S.add({ k: 'spark', x, y, vx: s * R(300, 1700), vy: R(-1000, 500), g: 1300, life: R(0.25, 0.55), s: R(6, 13), col: i % 3 ? col : '#FFFFFF' });
        K.freeze(e.elite ? 0.17 : 0.09); S.kick(e.elite ? 26 : 14); if (K.clock - blockAt > 0.9) { K.slow(e.elite ? 0.5 : 0.28, 0.24); S.focus(x, y, col, 0.6, 0.11); K.shout('Perfect block!', p.x, -330 * z - 60, '#FFE27A', 1.25); } blockAt = K.clock; if (e.elite) K.word('Stunned!', e.x, -330, '#FFE27A', 1.2); else if (e.shot) K.word('Back to you!', e.x, -230, '#FFE27A', 1);
        K.teach(e.elite ? 'pbig' : 'pblock', e.elite ? 'He is stunned! Hit him hard' : 'Perfect block! He flies into the others', 'yellow', 2.6); break; }
      case 'weary': K.word('Tired arms!', p.x, -340 * z, '#C9D3D7', 1); K.teach('weary', 'Too many Heavies! Mix in Light, Light, Heavy', 'yellow', 3); break;
      case 'guardBreak': play('hit3'); S.burst(p.x + p.dir * 110 * z, -130 * z, 170, '#8FD0CE'); K.word('Guard broken!', p.x, -340 * z, '#F0694F', 1.2); K.teach('guard', 'He broke your guard! Block just before each hit', 'yellow', 3); break;
      case 'blocked': play('blocked'); S.sparks(p.x + p.dir * 110 * z, -130 * z, 9, '#8FD0CE'); S.kick(5); K.word('Blocked', p.x, -330 * z, '#8FD0CE', 0.75); break;
      case 'dodged': play('dodged'); p.trail = true; K.slow(0.45, 0.2); S.focus(p.x, -130 * z, '#9FD0FF', 0.7, 0.1); K.shout('Perfect dodge!', p.x, -330 * z - 60, '#BFE3FF', 1.2); K.teach('boost', 'Perfect dodge! Your next Heavy is huge', '', 2.4); break;
      case 'bowl': S.burst(e.x, -60, 70, '#FFFFFF'); play('knocked', { rate: 1 + Math.min(1, (e.n || 1) * 0.14), vol: 0.45 }); break;
      case 'clang': S.sparks(e.x, -80, 8, '#C3CACE'); play('blocked', { vol: 0.8 }); if (!e.roll) K.teach('tank', 'Grey ones have armour. Use Heavy!', '', 2.6); break;
      case 'back': play('knocked', { rate: 0.8 }); S.burst(e.x, -90, 110, '#FFFFFF'); K.freeze(0.05); K.word('Return!', e.x, -210, '#FFE27A', 0.9); break;
      case 'shoot': play('s_toss', { vol: 0.35, rate: 1.4 }); break;
      case 'wall': S.puffs(e.x, -e.y - 60, 4, '#C9B99A'); break;
      case 'pop': {
        const L = LOOK[e.k], el = C.KIND[e.k].elite, y = -e.y - 60, big = el ? 3 : 1; comboPop = 1; popped.push(K.clock); popped = popped.filter(t => K.clock - t < 0.55);
        S.add({ k: 'star', x: e.x, y, life: 0.26, s: 115 * big, col: '#FFFFFF' }); S.add({ k: 'star', x: e.x, y, life: 0.34, s: 80 * big, col: L.col, r: 0.4 }); S.puffs(e.x, y, 3 * big, '#5F6870', 0.9 * big); S.sparks(e.x, y, 7 * big, '#FFE27A', 1000);
        if (el) { S.explode(elites[e.k], e.x, e.dir); play('dead_r'); K.freeze(0.2); K.slow(0.8, 0.25); S.focus(e.x, -160, '#FFE27A', 0.9, 0.12); K.shout('WRECKED!', e.x, -430, '#FF9A3C', 1.9); }
        else { const s = sprites[e.k]; if (s.bot) { const n = ['head', 'body', 'legN', 'tail1', 'arm', 'legNF']; K.wreck(s.bot, e.x, -e.y, e.dir, L.z, 1.05, [n[f.killed % 6], n[(f.killed + 2) % 6]]); } K.scraps(e.x, y, 3, [L.col, '#8C959C', '#F2B632'], 0.9, 0.7); play('burn', { rate: 1.25 + Math.min(0.9, popped.length * 0.07) + R(-0.05, 0.05), vol: 0.55 }); S.kick(5); }
        const n = popped.length; if (n >= 7 && K.clock - shoutAt > 1.3) { shoutAt = K.clock; K.shout(n >= 14 ? 'TOTAL WRECK!' : n >= 10 ? 'CHAIN SMASH!' : 'BOWLED OVER!', S.cam.x + (e.x - S.cam.x) * 0.4, -330 * z - 90, n >= 14 ? '#FF5A3C' : '#FFE27A', 1.25 + Math.min(0.5, n * 0.03)); K.freeze(0.06); }
        if (e.combo % 25 === 0) { K.shout(e.combo + ' IN A ROW!', p.x, -330 * z - 130, '#FFE27A', 1.35); play('prize', { rate: 1 + e.combo / 200 }); } break; }
      case 'boom': if (e.own) { S.add({ k: 'ring', x: e.x, y: -110, life: 0.6, s: 900 }); S.add({ k: 'wave', x: e.x, y: 4, life: 0.5, s: 800 }); S.add({ k: 'crack', real: true, x: e.x, y: 8, life: 1, s: 460, col: '#FFB03A' }); S.puffs(e.x, -10, 24, '#E8D3A8', 2); play('s_quake', { vol: 0.8 }); break; }
        S.add({ k: 'star', x: e.x, y: -80, life: 0.4, s: e.big ? 330 : 250, col: '#FFFFFF' }); S.add({ k: 'star', x: e.x, y: -80, life: 0.52, s: e.big ? 260 : 190, col: '#F2B632', r: 0.3 }); S.add({ k: 'star', x: e.x, y: -80, life: 0.62, s: 120, col: '#F0694F', r: 0.6 }); S.add({ k: 'ring', x: e.x, y: -80, life: 0.45, s: e.big ? 620 : 420 }); S.puffs(e.x, -80, 12, '#F0813F', 1.8); play('s_drop', { rate: e.big ? 0.8 : 1, vol: 0.85 }); K.freeze(0.05); S.kick(20); break;
      case 'eat': { if (K.clock - eatAt > 0.7) eatStreak = 0; eatStreak++; if (K.clock - eatAt > 0.035) { play('glint', { rate: 0.55 * Math.pow(1.045, Math.min(26, eatStreak)), vol: 0.6 }); eatAt = K.clock; } ringAt = 1; break; }
      case 'grow': play('roar', { rate: 1.5 - e.n * 0.2 }); play('heal'); K.freeze(0.14); K.slow(0.7, 0.3); S.focus(p.x, -150 * z, '#FFE27A', 0.9, 0.14); S.add({ k: 'rays', real: true, under: true, x: p.x, y: -150 * z, life: 0.9, s: 900, col: '#FFE27A', r: 0.2 }); K.shout(['', 'BIGGER!', 'EVEN BIGGER!', 'GIGANTIC!', 'COLOSSAL!'][e.n], p.x, -360 * C.P.grow[e.n][1] - 50, '#8BE07E', 1.5 + e.n * 0.2, 1.4); S.kick(24); break;
      case 'hurt': play(e.dmg > 18 ? 'hurt3' : 'hurt2', { rate: 1.1 / Math.sqrt(z) }); flash = 0.14; S.burst(p.x, -130 * z, 120, '#F0694F'); K.freeze(0.08); S.kick(18); break;
      case 'wind': if (e.elite) { play(e.k === 'spike' ? 'w_charge' : 'w_sharpen', { rate: 1.2, vol: 0.8 }); play('cueR'); } else if (Math.random() < 0.5) play('cueY', { vol: 0.7, rate: R(1.1, 1.5) }); break;
      case 'leap': play(e.elite ? (e.k === 'spike' ? 's_charge' : 's_sharpen') : 'leap', { rate: e.elite ? 1 : R(1.7, 2.2), vol: e.elite ? 0.9 : 0.3 }); break;
      case 'roar': play('finisherUp', { rate: 1.1 }); play('roar', { rate: 1.15 }); K.slow(0.9, 0.5); S.focus(p.x, -200 * z, '#FF7A2E', 1.2, 0.2); K.shout('RAMPAGE!', p.x, -360 * z - 60, '#FF5A3C', 2.1, 1.6); S.kick(20); break;
      case 'rampage': K.tempo(1.22); K.heat(1); K.unsay(); break;
      case 'stomp': { const x = p.x; S.add({ k: 'wave', x, y: 4, life: 0.4, s: 560 * z }); S.add({ k: 'ring', x, y: -60, life: 0.4, s: 420 * z }); S.puffs(x, -10, 12, '#F0813F', 1.5 * z); play('smash', { vol: 0.8, rate: 1.1 }); K.freeze(0.04); S.kick(18); break; }
      case 'rampEnd': K.tempo(1); K.heat(f.wave > 1 ? 0.65 : 0); break;
      case 'ram': S.burst(e.x, -90, 110, '#FFD23F'); play('hit3', { vol: 0.5, rate: R(1, 1.3) }); K.freeze(0.022); S.kick(12); if (e.dug) { S.puffs(e.x, -14, 12, '#A07C50', 1.7); for (let i = 0; i < 7; i++) S.add({ k: 'plate', x: e.x + R(-60, 60), y: -10, vx: R(-420, 420), vy: R(-1150, -450), g: 2400, vr: R(-12, 12), life: 0.8, s: R(10, 22), col: i % 2 ? '#7A5A3C' : '#A07C50' }); play('s_quake', { vol: 0.35, rate: 1.7 }); if (!(K.clock - dugAt < 1.2)) { dugAt = K.clock; K.word('Dug up!', e.x, -260, '#FFE27A', 1.2); } } break;
      case 'win': K.freeze(0.1); K.slow(1, 0.3); S.focus(p.x, -150 * z, '#FFE27A', 1.2, 0.12); play('finisherUp'); K.shout('ALL WRECKED!', p.x, -360 * z - 60, '#FFE27A', 1.9, 2.2); break;
      case 'dead': K.freeze(0.2); play('dead_p'); S.explode(g, p.x, p.dir); break;
    }
  }

  function draw(dt, real, f) {
    const p = f.p, phone = innerHeight < 500; sizeV += (p.size * (p.ramp > 0 ? 1.12 : 1) - sizeV) * (1 - Math.exp(-7 * real)); flash -= real; comboPop *= Math.exp(-7 * real); ringAt *= Math.exp(-9 * real);
    S.camera(p.x + p.dir * (p.ramp > 0 ? 260 : 60), (phone ? 1350 : 1180) + sizeV * 480, dt); S.begin(f.d.sky, 330 + sizeV * 230, K.touch, K.time, dt); K.drawFx(dt, real, true);
    const mood = p.state === 'dead' ? null : p.state === 'roar' ? [{ body: -20, neck: -20, head: -40, jaw: 44, arm: -110, legN: 16, legF: -16, x: Math.sin(K.time * 60) * 4 }, 18] : p.ramp > 0 ? [Object.assign(Art.idlePose(g, K.time, 1.6), { body: 26, neck: 10, head: -14, jaw: 22 + Math.sin(K.time * 30) * 20 }), 26] : Art.poseFor(g, 'p', f, K.time); if (mood) Art.animate(g, mood[0], mood[1], dt);
    /* back to front: depth is only for looks, so the crowd reads as a crowd */
    const list = f.foes.slice().sort((a, b) => a.z - b.z), foe = e => {
      const L = LOOK[e.k], oy = (e.z - 0.45) * 46, wind = e.state === 'wind', u = wind ? e.t / e.dur : 0; ctx.fillStyle = 'rgba(20,22,28,.3)'; ctx.beginPath(); ctx.ellipse(e.x, 9 + oy, e.d.half * 1.15 * Math.max(0.4, 1 - e.y / 900), 9, 0, 0, 7); ctx.fill();
      if (e.d.elite) { const b = elites[e.k] || (elites[e.k] = Art.make(e.d.art)), shim = { state: wind ? 'wind' : e.state === 'dash' ? 'act' : e.state === 'rest' ? 'rec' : 'idle', t: e.t, dur: e.dur || 1, walk: e.walk ? 200 : 0, move: { id: e.d.move || (e.k === 'spike' ? 'charge' : 'sharpen') } }, q = Art.poseFor(b, 'r', { r: shim }, K.time); Art.animate(b, q[0], q[1], dt); K.bot(b, e.x, oy, e.dir, { shadow: false, flash: e.flash > 0, eye: wind || e.state === 'dash' ? '#FFC400' : 0 });
        ctx.fillStyle = INK; ctx.fillRect(e.x - 110, -b.h - 60 + oy, 220, 22); ctx.fillStyle = '#E0523C'; ctx.fillRect(e.x - 104, -b.h - 54 + oy, 208 * Math.max(0, e.hp / e.d.hp), 10); if (wind) S.hint(e.x, -b.h - 120, 'y', u); return; }
      const s = sprites[e.k]; if (e.state === 'under' || (e.ai === 'mole' && wind)) { const w = wind ? 1 + u * 0.7 : 1; if (wind) { ctx.fillStyle = `rgba(255,205,50,${0.35 + 0.45 * u})`; ctx.beginPath(); ctx.ellipse(e.x, 8 + oy, 125, 18, 0, 0, 7); ctx.fill(); } paint(s.mound[Math.floor(K.time * (wind ? 22 : 9)) % 2], e.x + (wind ? Math.sin(K.time * 60) * 4 : 0), oy + 6, 1, w); if (Math.random() < 0.3) S.puffs(e.x, -6, 1, '#A07C50', 0.8); return; }
      if (e.ai === 'egger' && wind) { ctx.fillStyle = `rgba(255,205,50,${0.3 + 0.45 * u})`; ctx.beginPath(); ctx.ellipse(e.x, 8 + oy, 60 + 60 * u, 16, 0, 0, 7); ctx.fill(); if (u > 0.72) { const v = (u - 0.72) / 0.28; ctx.save(); ctx.translate(e.x, -e.y * (1 - v * v) - 30); ctx.scale(1, 1.2); ctx.fillStyle = '#FFF6DC'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 25, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); } }
      if (e.ai === 'hop' && e.state === 'dash') { ctx.fillStyle = 'rgba(255,205,50,.6)'; ctx.beginPath(); ctx.ellipse(e.x + e.dir * e.v * Math.max(0, 0.62 - e.t), 8 + oy, 110, 16, 0, 0, 7); ctx.fill(); }
      if (e.ai === 'magnet' && e.state === 'dash') { ctx.strokeStyle = '#FF9A8A'; ctx.lineWidth = 7; for (let i = 0; i < 4; i++) { const v = (1 - (K.time * 1.6 + i / 4) % 1), x = e.x + (p.x - e.x) * v; ctx.globalAlpha = 0.8 * (1 - v * 0.6); ctx.beginPath(); ctx.arc(x, -110, 26 + v * 46, e.dir > 0 ? -1 : 2.1, e.dir > 0 ? 1 : 4.2); ctx.stroke(); } ctx.globalAlpha = 1; }
      let pic, rot = 0, y = -e.y + oy, x = e.x, sq = 1; if (e.state === 'fly') { pic = e.flash > 0.03 ? s.white : s.fly; rot = e.spin * e.t; } else if (e.state === 'shell') { pic = e.flash > 0.03 ? s.white : s.fly; rot = 0; x += 0; S.sparks(e.x, -8, 1, '#FFE27A', 400); y -= Math.abs(Math.sin(K.time * 30)) * 5; } else if (e.state === 'down') { pic = s.fly; rot = 1.5 * (e.t < 0.35 ? 1 : 1 - (e.t - 0.35) / 0.15) * (e.id % 2 ? 1 : -1); y -= 4; }
      else if (wind) { if (e.ai === 'egger' && u > 0.72) pic = s.leap; else pic = s.wind[e.d.boom ? (Math.sin(e.t * (8 + 30 * u)) > 0 ? 1 : 0) : u > 0.6 ? 1 : 0]; x += Math.sin(K.time * 50 + e.id) * 3 * u; if (e.d.boom) sq = 1 + u * 0.35; } else if (e.state === 'dash') { pic = s.leap; if (e.ai === 'roller') rot = e.t * 15 * e.dir; } else if (e.walk || (e.d.alt && e.state === 'run')) { pic = s.walk[Math.floor(K.time * 11 + e.id) % 4]; y -= Math.abs(Math.sin(K.time * 17 + e.id)) * 7; } else pic = s.walk[1];
      if (e.flash > 0.03 && s.white && e.state !== 'fly') pic = s.white; paint(pic, x, y, e.dir, sq, rot);
      if (e.shield) { const h = s.walk[0].h; ctx.fillStyle = 'rgba(127,227,224,.28)'; ctx.strokeStyle = '#7FE3E0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y - h * 0.42, 78, h * 0.55, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x - 24, y - h * 0.62, 20, 3.4, 4.7); ctx.stroke(); }
      if (e.ai === 'gold' && Math.random() < 0.2) S.sparks(x, y - 60, 1, '#FFF3B0', 260); if (e.d.boom && Math.random() < 0.3) S.sparks(x, y - 118 * sq, 1, '#FFE27A', 200);
      if (wind) { const q = Math.min(1, u * 5) * (1 + u * 0.35); ctx.save(); ctx.translate(x, y - s.walk[0].h - 14); ctx.scale(q, q); ctx.fillStyle = u > 0.6 ? '#FFFFFF' : '#FFD23F'; if (u > 0.6) ctx.scale(1.25, 1.25); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.fillRect(-4, -13, 8, 16); ctx.fillRect(-4, 6, 8, 8); ctx.restore(); }
    };
    for (const e of list) if (e.z < 0.55 && !e.d.elite) foe(e); for (const e of list) if (e.d.elite) foe(e);
    if (p.state !== 'dead') {
      const rolling = p.state === 'dodge' && p.t < C.P.dodge, roll = rolling ? p.dd * p.dir * Math.PI * 2 * (p.t / C.P.dodge) : 0;
      if (p.ramp > 0) { if (Math.abs(p.x - (p.gx || 0)) > 70) { p.gx = p.x; const c = K.snap(g), z = sizeV; K.fx({ under: true, x: p.x, y: 0, life: 0.35, draw(x, u) { x.scale(p.dir * z, z); x.globalAlpha = 0.5 * (1 - u); Art.draw(x, c, { tint: '#FF7A2E' }); } }); } for (let i = 0; i < 2; i++) S.add({ k: 'puff', x: p.x - p.dir * R(60, 160) * sizeV, y: -R(10, 200) * sizeV, vx: -p.dir * 200, vy: R(-200, -40), life: R(0.25, 0.5), s: R(18, 40) * sizeV, col: ['#F2B632', '#F0813F', '#E0523C'][i + (Math.random() < 0.4 ? 1 : 0)] }); }
      if (p.state === 'block') { ctx.save(); ctx.translate(p.x, 0); ctx.scale(p.dir * sizeV, sizeV); ctx.lineCap = 'round'; const fr = p.t < f.level.perfect + f.m.guard && p.fresh; for (const [c, w] of [[INK, 38], [fr ? '#FFFFFF' : '#8FD0CE', 25]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(142, -290); ctx.quadraticCurveTo(200, -150, 142, -12); ctx.stroke(); } ctx.restore(); }
      if (p.boost > 0 && Math.random() < 0.5) S.sparks(p.x + R(-80, 80), -R(20, 260) * sizeV, 1, '#7FC4FF', 250);
      K.bot(g, p.x, 0, p.dir, { z: sizeV * (1 + ringAt * 0.025), flash: flash > 0, roll, alpha: rolling || (p.safe > 0 && p.ramp <= 0 && Math.sin(K.time * 40) > 0) ? 0.72 : 1, eye: p.ramp > 0 ? '#FF3B22' : 0 });
    }
    for (const e of list) if (e.z >= 0.55 && !e.d.elite) foe(e);
    for (const s of f.shots) if (s.k === 'squirt' && !s.back) K.drop(s.x, -90, 26, s.t); else S.shot({ kind: s.back ? 'saw' : 'tyre', x: s.x, dir: s.dir }, -s.y || -75, s.t);
    ctx.lineWidth = 4; ctx.strokeStyle = INK; for (const s of f.scrap) { ctx.save(); ctx.translate(s.x, -s.y); ctx.rotate(s.t * 9); ctx.fillStyle = '#FFD23F'; ctx.fillRect(-11, -11, 22, 22); ctx.strokeRect(-11, -11, 22, 22); ctx.restore(); }
    if (f.d.sea) K.water(f, dt); K.drawFx(dt, real); S.end(dt);
    if (p.ramp > 0 && !f.over) { const [W, H] = S.size, q = ctx.canvas.width / W; ctx.setTransform(q, 0, 0, q, 0, 0); const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.56); v.addColorStop(0, 'rgba(255,90,40,0)'); v.addColorStop(1, `rgba(255,80,30,${0.5 + 0.12 * Math.sin(K.time * 12)})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
    if (p.walk) { stride += dt * (p.ramp > 0 ? 8 : 4); if (stride > 1) { stride = 0; play(p.size > 1.2 ? 'stepB' : 'step', { rate: 1.2 / p.size }); if (p.size > 1.2) S.kick(p.size * 2); } }
    if (f.t > 3 && p.state === 'idle' && p.ramp <= 0) { const T = K.save.taught, e = (!T.rblock || !T.rdodge) && f.foes.find(e => e.state === 'wind' && !e.d.boom && !e.d.shot && e.ai !== 'medic' && e.dur - e.t < 0.08 && Math.abs(e.x - p.x) < 430); if (e) { if (!T.rblock) K.lesson('rblock', 'block', `White flash: here he comes! Press ${K.key('block')} to block`, 'yellow'); else if (f.t > 9) K.lesson('rdodge', 'dodge', `You can also roll. Press ${K.key('dodge')} to dodge`, ''); } }
    if (p.power >= C.P.power && p.ramp <= 0 && f.foes.length > 3) K.teach('fire', `Fire is ready! Press ${K.key('ranged')} to go on a RAMPAGE`, 'yellow', 3);
  }
  function hud(dt, f) {
    const p = f.p, [a, b] = [C.P.grow[p.tier][0], (C.P.grow[p.tier + 1] || [0])[0]]; K.bar('.me .hp', p.hp / p.max, dt); K.bar('.me .st', b ? (p.eaten - a) / (b - a) : 1, dt); K.bar('.foe .hp', 1 - f.killed / f.total, dt); document.getElementById('left').textContent = f.total - f.killed + ' left';
    const c = document.getElementById('count'); c.style.visibility = f.combo > 2 ? '' : 'hidden'; c.firstElementChild.textContent = f.combo; c.firstElementChild.style.transform = `scale(${1 + comboPop * 0.35 + Math.min(0.5, f.combo * 0.006)})`;
  }
  build(); let demo;
  K.game({ sky, arena: C.W, rules: C, pics: () => sprites,
    glow: f => f.p.boost > 0 ? 'heavy' : null, // a perfect dodge makes the next Smash huge
    id: 'rampage', title: 'Rampage', sub: 'Wreck them. Eat the scrap. Get huge.', titleMusic: 'spike',
    buttons: K.buttons, power: f => f.p.ramp > 0 ? f.p.ramp / C.P.ramp * 0.99 : f.p.power / C.P.power,
    how: [[['light', 'light', 'heavy'], 'a combo! The slam hits everyone around.'], [['heavy'], 'alone breaks armour.'], [['block', 'dodge'], 'when one flashes. Time it well for a reward!'], [['ranged'], 'when it is full. Nothing can stop you.']],
    stages: C.stages.concat(C.wild).map(id => ({ id, boss: C.wild.includes(id), name: { reef: 'Flood', clouds: 'Clouds', yard: 'Yard', night: 'Night', forge: 'Forge', quarry: 'Quarry', sky: 'Sky', throne: 'Throne' }[id], music: { bill: 'spike', jet: 'grape', tri: 'boss', reef: 'spike', clouds: 'grape' }[C.STAGES[id].sky] || C.STAGES[id].sky, tempo: { quarry: 1.05, sky: 1.1, throne: 1.08, reef: 1.12, clouds: 1.06 }[id] })),
    create: C.create, step: C.step, event, draw, hud, endTime: 3.2,
    hudHTML: f => `<div class="side me"><b>Rustjaw</b><div class="bar hp"><i class="trail"></i><i class="fill"></i></div><div class="bar st"><i class="fill"></i></div></div><div class="side foe"><b id="left"></b><div class="bar hp"><i class="trail"></i><i class="fill"></i></div></div><div id="count"><b></b>in a row</div>`,
    start(f) { g = K.hero(f); elites = {}; flash = 0; sizeV = 0.8; popped = []; metAt = -9; S.camera(1500, 1500, 0, true); K.say(f.d.name, '', 1.2); },
    result(f, win) { const s = f.stats; return win ? { title: 'All wrecked!', lines: [], tally: [['robots wrecked', s.killed], ['perfect blocks', s.perfect], ['perfect dodges', s.dodged], ['hit at once', s.bestHit]] } : { title: 'Overrun!', lines: [`${f.total - f.killed} robots were left. ${s.dodged < 3 ? 'Block or roll when one flashes.' : 'Use Heavy when they crowd round you.'}`], tally: [['robots wrecked', s.killed], ['best row', s.bestCombo], ['hit at once', s.bestHit]] }; },
    drawTitle(dt) { if (!demo) demo = Art.make('rex', {}); S.camera(1500, 1700, dt, true); S.floorAt = 0.52; S.begin('spike', innerHeight < 500 ? 460 : 560, false, K.time, dt); const w = Art.idlePose(demo, K.time, 1.2); w.jaw = 20 + Math.sin(K.time * 14) * 18; Art.animate(demo, w, 20, dt); const ks = ['gold', 'hop', 'nip', 'turtle', 'medic', 'stack', 'roller']; for (let i = 0; i < 7; i++) { const x = 1500 + 60 + i * 125 + Math.sin(K.time * 3 + i) * 12; paint(sprites[ks[i]].walk[Math.floor(K.time * 13 + i) % 4], x, -Math.abs(Math.sin(K.time * 9 + i)) * 12, 1, 1); } K.bot(demo, 1500 - 420, 0, 1, { z: 1.5 }); if (Math.random() < 0.3) S.puffs(1500 - 640, -10, 1, '#E8D3A8', 1.4); S.end(dt); },
  });
})();
