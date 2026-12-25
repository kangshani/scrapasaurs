/* Showdown: how the duel looks, sounds and feels. */
(function () {
  const K = Kit, C = VCore, Cast = SSCast, { S, Art, ctx, R, INK } = K, D = SSData;
  const sky = {
    spike: { sky: '#D8432B', glow: '#F7A84C', sun: '#FFE9B8', far: '#A83327', crane: '#8A2A22', near: '#6A1F1E', junk: '#4B171A', floor: '#2A171A', line: '#45242A' },
    grape: { sky: '#1D2B52', glow: '#5B7DB4', sun: '#F6F2DC', far: '#2C437A', crane: '#22345F', near: '#1A284B', junk: '#121C38', floor: '#141B31', line: '#25304F' },
    boss: { sky: '#E6DFD0', glow: '#FBF6EA', sun: '#DB3220', far: '#CBC1AF', crane: '#A99F8D', near: '#7A7164', junk: '#4F493F', floor: '#312D2A', line: '#48423D' },
    bill: { sky: '#F0C152', glow: '#FBE9B0', sun: '#FFFFFF', far: '#CB9C42', crane: '#A87C2E', near: '#865F23', junk: '#64471A', floor: '#3A2E1C', line: '#57452A' },
    jet: { sky: '#2E8FB8', glow: '#D3F0F3', sun: '#FFFFFF', far: '#62B3CB', crane: '#3F90AB', near: '#2C718B', junk: '#20566B', floor: '#1D3B48', line: '#2D5464' },
    tri: { sky: '#2A1040', glow: '#C2347A', sun: '#FFD23F', far: '#521F63', crane: '#3F184F', near: '#2F123D', junk: '#200B2C', floor: '#1E1127', line: '#372244' },
  };
  const AIR = { spike: '#FFC06A', grape: '#BFD6FF', boss: '#DB3220', bill: '#FFFFFF', jet: '#FFFFFF', tri: '#FF8AC2', steg: '#FFC06A', raptor: '#FFB0D8', digger: '#FFFFFF', drill: '#FFC98A', blimp: '#FFFFFF', king: '#FFD23F' };
  Object.assign(sky, {
    steg: { sky: '#C96A2E', glow: '#F6D08A', sun: '#FFF3CF', far: '#A3522A', crane: '#823F22', near: '#64301C', junk: '#472214', floor: '#2C1A14', line: '#4A2D22' },
    raptor: { sky: '#3B1E5E', glow: '#D9649E', sun: '#FFE0F0', far: '#5C2F7C', crane: '#48256A', near: '#361C53', junk: '#25133B', floor: '#1D1230', line: '#36244F' },
    digger: { sky: '#8FA7A0', glow: '#EFE7CB', sun: '#FFFFFF', far: '#7C9189', crane: '#697C75', near: '#56675F', junk: '#3F4C46', floor: '#2E322C', line: '#474D44' },
    drill: { sky: '#3A2C3F', glow: '#A8654A', sun: '#FFD9A0', far: '#5B3F46', crane: '#49333C', near: '#382730', junk: '#271B22', floor: '#2A1E1C', line: '#45332E' },
    blimp: { sky: '#4AA3D8', glow: '#F7E3C4', sun: '#FFFFFF', far: '#86BFD9', crane: '#64A3C2', near: '#4884A3', junk: '#35647E', floor: '#23404F', line: '#365C6E' },
    king: { sky: '#151B33', glow: '#B8862F', sun: '#FFE9A8', far: '#2C3358', crane: '#222847', near: '#191E37', junk: '#101427', floor: '#12131C', line: '#33321F' },
  });
  const HEAD = g => Art.where(g, Cast.headOf(g), ...Cast.eyes(g));
  /* How long each wind-up sound is, so it can be stretched to fit. */
  const LONG = { club: 0.75, back: 0.45, ball: 1, roll: 1, tuck: 1.95, spinball: 0.9, peck: 0.55, wing: 0.55, dive: 1.2, darts: 0.8, gale: 1, scream: 1.85, biteA: 0.7, biteB: 0.7, biteC: 0.85, breath: 1.15, tread: 0.8, howl: 1.9 };
  const wound = m => { for (const k in D.RIVALS) { const q = D.RIVALS[k].moves.find(a => a.id === m); if (q) return q.strikes[0].wind; } return LONG[m] || 0.8; }, NOISE = { spinball: 'back', bash: 'jab', swat: 'club', ram: 'charge', plates: 'toss', chimney: 'steam', stoke: 'boiler', slash: 'flurry', slashb: 'double', kick: 'late', whirl: 'sharpen', swoop: 'dive', shriek: 'scream', shovel: 'bite', scoop: 'snap', dig: 'slam', boulder: 'stomp', revup: 'boiler', jabN: 'jab', jabF: 'jab', nod: 'flip', bore: 'saw', burrow: 'quake', overheat: 'steam', cavein: 'stomp', nose: 'late', shoo: 'wing', cannon: 'toss', propwash: 'gale', belly: 'dive', bombs: 'darts', inflate: 'tuck', sword: 'double', sword2: 'double', lunge: 'late', hammer: 'ball', crownT: 'saw', vault: 'pounce', decree: 'howl' };
  /* The row bosses borrow a voice and change its pitch. */
  const VOICE = { steg: ['spike', 0.76], raptor: ['jet', 0.84], digger: ['boss', 1.18], drill: ['bill', 1.2], blimp: ['bill', 0.72], king: ['tri', 0.88] }, voice = (what, id, o) => { const v = VOICE[id] || [id, 1]; K.play(what + '_' + v[0], Object.assign({}, o, { rate: v[1] * ((o && o.rate) || 1) })); };
  const BLAST = ['steam', 'boiler', 'tuck', 'howl', 'scream', 'sharpen', 'chimney', 'stoke', 'shriek', 'revup', 'overheat', 'inflate', 'decree'], QUAKE = { slam: 520, ball: 300, quake: 0, stomp: 0, pounce: 0, dive: 0, tread: 0, dig: 400, hammer: 360, belly: 0, burrow: 0, vault: 0, swoop: 0 };
  /* Things he throws, drawn around 0,0 flying to the right. */
  const THROWN = { tyre: t => { S.shot({ kind: 'tyre', x: 0, dir: 1 }, 0, t); }, saw: t => { S.shot({ kind: 'saw', x: 0, dir: 1 }, 0, t); },
    dart: () => { for (const [c, z] of [[INK, 1.35], ['#A8D4FF', 1]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(58 * z, 0); ctx.lineTo(-30 * z, -22 * z); ctx.lineTo(-52 * z, -6 * z); ctx.lineTo(-52 * z, 6 * z); ctx.lineTo(-30 * z, 22 * z); ctx.fill(); } },
    plate: t => { ctx.rotate(t * 16); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.fillStyle = '#8C959C'; ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(44, 0); ctx.lineTo(0, 58); ctx.lineTo(-44, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#D2452F'; ctx.fillRect(-30, -8, 60, 16); },
    ball: () => { ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.fillStyle = '#3F4A52'; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#C9D3D7'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 24, 3.4, 4.8); ctx.stroke(); },
    bomb: t => { ctx.rotate(Math.sin(t * 9) * 0.12); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.fillStyle = '#D2452F'; ctx.beginPath(); ctx.moveTo(-34, -92); ctx.lineTo(34, -92); ctx.lineTo(16, -52); ctx.lineTo(-16, -52); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3F4A52'; ctx.beginPath(); ctx.ellipse(0, -4, 42, 56, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFE27A'; ctx.beginPath(); ctx.arc(0, 10, 13, 0, 7); ctx.fill(); },
    rock: t => { ctx.rotate(t * 7); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.fillStyle = '#8D7B62'; ctx.beginPath(); ctx.moveTo(-66, -14); ctx.lineTo(-34, -60); ctx.lineTo(24, -64); ctx.lineTo(68, -20); ctx.lineTo(54, 42); ctx.lineTo(2, 64); ctx.lineTo(-52, 44); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-22, -22); ctx.lineTo(8, -2); ctx.lineTo(-6, 26); ctx.stroke(); }, rock2: t => { ctx.scale(0.85, 0.85); THROWN.rock(t); },
    crown: t => { ctx.rotate(t * 13); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.fillStyle = '#F2B632'; ctx.beginPath(); ctx.moveTo(-50, 34); ctx.lineTo(-60, -34); ctx.lineTo(-26, -6); ctx.lineTo(0, -52); ctx.lineTo(26, -6); ctx.lineTo(60, -34); ctx.lineTo(50, 34); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#D2452F'; ctx.beginPath(); ctx.arc(0, 12, 10, 0, 7); ctx.fill(); },
    crate: t => { ctx.rotate(t * 5); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.fillStyle = '#C97B3A'; ctx.fillRect(-55, -48, 110, 96); ctx.strokeRect(-55, -48, 110, 96); ctx.beginPath(); ctx.moveTo(-55, -16); ctx.lineTo(55, -16); ctx.moveTo(-55, 18); ctx.lineTo(55, 18); ctx.stroke(); } };
  let g = null, flash = { p: 0, r: 0 }, jolt = { t: 9, amp: 0, d: 1 }, sil = 0, cut = null, glint = 0, stride = 0, chainPop = 0, rings = 0, heat = 0;
  const play = K.play, top = f => Cast.size(f.r.d.art).top, mid = f => Cast.size(f.r.d.art).mid;
  const knock = (amp, d) => { jolt = { t: 0, amp, d }; };

  /* A long thin blade of light along the ground line of a dash. */
  const beam = (x0, x1, y, col, w, life) => K.fx({ x: x0, y, real: true, life: life || 0.5, draw(c, u) { const l = x1 - x0, h = w * (1 - u); for (const [k, z] of [[col, 1], ['#FFFFFF', 0.45]]) { c.fillStyle = k; c.beginPath(); c.moveTo(-l * 0.25, 0); c.lineTo(l * 0.6, -h * z); c.lineTo(l * 1.3, 0); c.lineTo(l * 0.6, h * z); c.fill(); } } });
  /* One cut: a sharp line that flashes across him and leaves a glowing scar. */
  const gash = (x, y, a, len, col, w) => { K.fx({ x, y, r: a, real: true, life: 0.42, draw(c, u) { const s = Math.min(1, u * 8), h = w * (1 - u); for (const [k, z] of [[INK, 1.7], [col, 1], ['#FFFFFF', 0.5]]) { c.fillStyle = k; c.beginPath(); c.moveTo(-len * s, 0); c.lineTo(0, -h * z); c.lineTo(len * s, 0); c.lineTo(0, h * z); c.fill(); } } }); };

  function event(e, f) {
    const p = f.p, r = f.r, boss = Cast.big(r.d.art), ym = mid(f);
    switch (e.type) {
      case 'wind': { glint = 0; const nm = NOISE[e.move] || e.move; play('w_' + nm, { rate: Math.max(0.7, Math.min(2.6, wound(nm) / r.dur)), tag: 'wind', vol: e.si ? 0.7 : 1 }); play(e.green ? 'cueG' : e.red ? 'cueR' : 'cueY'); if (e.green) K.teach('green', `Green eyes: he is powering up. Hit him with ${K.key('light')} to stop him!`, 'green', 2.8); if (r.blow.under) K.teach('under', 'He is digging! Watch the dirt, then dodge', 'red', 2.4); else if (r.blow.dive) K.teach('dive', 'He is above you! Watch his shadow, then dodge', 'red', 2.4); if (e.move === 'biteC') K.teach('redhead', 'The red head cannot be blocked. Dodge it!', 'red', 2.4); break; }
      case 'special': K.slow(0.5, 0.3); K.freeze(0.12); S.focus(r.x, ym, '#FF5A3C', 1.1, 0.12); S.add({ k: 'rays', real: true, under: true, x: r.x, y: ym, life: 1, s: 1000, col: '#FF5A3C', r: 0.2 }); voice('cry', r.id); S.kick(22); K.shout(e.name, (r.x + p.x) / 2, top(f), '#FF5A3C', Math.min(1.7, 24 / e.name.length), 1.5); break;
      case 'stopped': K.stop('wind'); play('stun2'); K.freeze(0.12); K.slow(0.35, 0.3); S.puffs(r.x, ym, 18, '#5F6870', 1.7); S.focus(r.x, ym, '#5CC94B', 0.6, 0.1); K.shout('STOPPED HIM!', r.x, top(f), '#8BE07E', 1.3); break;
      case 'shoot': play(e.kind === 'dart' ? 's_darts' : e.kind === 'saw' ? 's_saw' : ['crate', 'bomb', 'rock2'].includes(e.kind) ? 'w_drop2' : 's_toss'); break;
      case 'strike': K.stop('wind'); if (!r.blow.shot) play('s_' + (NOISE[e.move] || e.move)); else if (['drop', 'bombs', 'cavein', 'boulder'].includes(e.move)) { play('s_drop'); S.puffs(p.x, -10, 14, '#C9B99A', 1.4); S.kick(12); if (e.move === 'bombs') { S.burst(p.x, -90, 210, '#F0813F'); S.burst(p.x, -90, 120, '#FFE27A'); S.sparks(p.x, -90, 24, '#FFE27A', 1200); play('burn', { vol: 0.7 }); } }
        if (BLAST.includes(e.move)) { S.add({ k: 'ring', x: r.x, y: ym, life: 0.55, s: r.blow.b }); S.add({ k: 'ring', x: r.x, y: ym, life: 0.75, s: r.blow.b * 1.3 }); S.puffs(r.x, ym, 26, e.move === 'steam' ? '#E8EFEF' : '#F0813F', 2.4); S.kick(26); }
        if (e.move in QUAKE) { const x = r.x + r.dir * QUAKE[e.move]; if (e.move !== 'pounce') S.add({ k: 'crack', real: true, x, y: 8, life: 1, s: 330, col: '#FFB03A' }); S.puffs(x, -10, 18, '#C9B99A', 1.6); S.add({ k: 'wave', x, y: 4, life: 0.4, s: 380 }); S.kick(22); } break;
      case 'swing': play('light' + (e.n + 1)); break;
      case 'dodge': play('dodge'); S.puffs(p.x, -10, 6, 'rgba(255,246,220,.6)'); break;
      case 'heavy': play('heavyUp', { rate: 1.3, vol: 0.8 }); break;
      case 'fireUp': play('roar', { rate: 1.5, vol: 0.6 }); break;
      case 'fire': play('shoot'); S.puffs(p.x + p.dir * 200, -200, 8, '#F0813F', 1.3); break;
      case 'burn': play('burn'); play('smash'); S.burst(e.x, -190, 260, '#FFFFFF'); S.burst(e.x, -190, 190, '#F0813F'); S.puffs(e.x, -190, 20, '#F0813F', 2); S.sparks(e.x, -190, 34, '#FFE27A', 1500); S.add({ k: 'ring', x: e.x, y: -190, life: 0.5, s: 620 }); K.freeze(0.14); K.slow(0.4, 0.3); S.kick(28); K.word('Burned!', e.x, -470, '#FF9A3C', 1.4); break;
      case 'clang': play('blocked'); S.sparks(p.x + p.dir * 170, -170, 10, '#C3CACE'); K.word('Guarded', r.x, top(f), '#C3CACE', 0.8); K.teach('guard', 'He guards while he waits. Block his blows first!', '', 2.8); break;
      case 'hit': { const x = r.x - p.dir * r.d.half * 0.6; if (e.ender) { flash.r = 0.14; knock(e.ender === 'slam' ? 95 : 60, p.dir); voice('ow', r.id, { vol: 0.8 }); K.ender(e, x, ym, 1, '-' + e.dmg); break; } flash.r = 0.08; knock(e.weak ? 8 : 26, p.dir); play(e.weak ? 'hit1' : e.n === 2 ? 'hit2' : 'hit1', { rate: 1 + e.n * 0.1 }); S.burst(x, ym, e.n === 2 ? 130 : 80); S.sparks(x, ym, 12, '#FFE27A'); K.freeze(0.05); S.kick(6); break; }
      case 'perfect': {
        const x = p.x + p.dir * 160, y = -175, n = e.n, big = Math.min(1, n / 6); chainPop = 1; flash.r = 0.06; knock(26 + n * 5, p.dir); play('perfect', { rate: 0.86 + 0.07 * Math.min(8, n), vol: 0.8 + big * 0.2 });
        const col = ['#8FE8E4', '#FFE27A', '#FF9A3C', '#FF5A3C'][Math.min(3, n >> 1)]; S.add({ k: 'guard', real: true, x, y, life: 0.32, s: 0.9 + big * 0.5, dir: p.dir }); S.burst(x, y, 120 + 20 * n, '#FFFFFF'); S.burst(x, y, 70 + 16 * n, col); S.add({ k: 'ring', x, y, life: 0.35, s: 240 + 45 * n });
        for (let i = 0; i < 16 + n * 4; i++) S.add({ k: 'spark', x, y, vx: p.dir * R(200, 1500), vy: R(-1000, 600), g: 1500, life: R(0.2, 0.55), s: R(6, 13), col: i % 3 ? col : '#FFFFFF' });
        if (e.shot) { const kind = e.shot, x1 = r.x, d = p.dir; K.fx({ x, y, vx: (x1 - x) / 0.22, vy: (ym - y) / 0.22, life: 0.22, draw() { ctx.scale(d, 1); THROWN[kind](K.time); } }); setTimeout(() => { if (K.f !== f || f.over) return; flash.r = 0.1; knock(50, d); play('knocked'); S.burst(r.x, ym, 170, '#FFFFFF'); S.sparks(r.x, ym, 20, col, 1200); K.word('Back to you!', r.x, top(f) + 40, col, 1); }, 330); }
        K.freeze(0.075 + big * 0.045); S.kick(8 + n * 2);
        if (e.last) { K.slow(0.3, 0.25); S.focus(x, y, col, 0.5, 0.1); S.add({ k: 'rays', real: true, under: true, x, y, life: 0.5, s: 420 + 50 * n, col, r: R(0, 1) }); }
        S.add({ k: 'word', real: true, big: true, word: n > 1 ? 'x' + n : 'Perfect!', x: x - p.dir * 40, y: Math.max(-390, S.ceiling * 0.86 + 70), vy: -60, life: 0.6, col, s: 0.9 + big * 0.7 }); break; }
      case 'dodged': play('dodged'); chainPop = 1; p.trail = true; K.slow(0.45, 0.2); S.focus(p.x, -150, '#9FD0FF', 0.7, 0.1); S.sparks(p.x, -150, 16, '#BFE3FF', 900); K.shout('Perfect dodge!', p.x, top(f), '#BFE3FF', 1.2); break;
      case 'blocked': play('blocked'); S.sparks(p.x + p.dir * 150, -170, 10, '#8FD0CE'); S.kick(6); K.word(e.chain ? 'Too early! Chain cut' : 'Blocked', p.x, -380, '#8FD0CE', 0.75); break;
      case 'hurt': play(e.big || e.dmg > 20 ? 'hurt3' : 'hurt2'); flash.p = 0.12; S.burst(p.x, -170, 120, '#F0694F'); S.sparks(p.x, -170, 16, '#FFF6DC'); K.freeze(0.1); S.kick(20); if (e.chain) K.word('Chain lost', p.x, -390, '#F0694F', 0.8); break;
      case 'open': if (e.chain) { K.lesson('counter', 'light', `He is open! Press ${K.key('light')} to Counter`, 'yellow'); if (e.chain) play('cueG'); } break;
      case 'dash': play('dodge', { rate: 1.5 }); play('light3', { rate: 1.2 }); break;
      case 'through': { // the calm before the cuts
        const col = e.n >= 5 ? '#FF5A3C' : e.n >= 3 ? '#FF9A3C' : '#FFE27A'; beam(p.x0, p.x1, -165, col, 26 + 5 * e.n, 0.55); for (let i = 1; i < 6; i++) S.ghost(g.p, p.x0 + (p.x1 - p.x0) * i / 6, p.dir, 0, col, 0.35 + i * 0.06);
        S.focus(r.x, ym, col, 0.75 + e.n * 0.05, 0.1 + 0.015 * e.n); play('dodged', { rate: 1.35, vol: 0.8 }); S.puffs(p.x, -10, 10, '#C9B99A', 1.2); break; }
      case 'cut': {
        const last = e.i === e.n - 1, N = e.n - 1, x = r.x + R(-0.5, 0.5) * r.d.half, y = ym + R(-70, 50), a = (e.i % 2 ? 1 : -1) * R(0.35, 0.95), col = N >= 5 ? '#FF5A3C' : N >= 3 ? '#FF9A3C' : '#FFE27A';
        gash(x, y, a, (boss ? 430 : 300) * (last ? 1.5 : 1), col, last ? 30 : 17); flash.r = 0.05; knock(last ? 60 : 16, p.x < r.x ? 1 : -1); play(last ? (N >= 4 ? 'hit4' : N >= 2 ? 'smash' : 'hit3') : 'hit1', { rate: last ? 1 : 0.9 + e.i * 0.09 }); S.sparks(x, y, last ? 34 : 9, col, last ? 1500 : 800); K.scraps(x, y, last ? 5 + N : 2, [g.r.pal.A, g.r.pal.S, g.r.pal.Y], 0.8);
        if (last) { voice('ow', r.id); S.burst(x, y, 170 + 22 * N, '#FFFFFF'); S.burst(x, y, 110 + 20 * N, col); S.add({ k: 'ring', x, y, life: 0.5, s: 380 + 50 * N }); K.freeze(0.12 + 0.02 * N); S.kick(18 + 3 * N); if (N >= 4) cut = { a: a * 0.7, s: 0.5, col }; K.shout(N >= 5 ? `MEGA COUNTER x${N}!` : N >= 2 ? `COUNTER x${N}!` : 'COUNTER!', r.x, top(f), col, 1.1 + Math.min(0.7, N * 0.12)); }
        break; }
      case 'broken': K.stop('wind'); play('wobble', { tag: 'wobble' }); K.slow(0.4, 0.25); S.kick(20); S.focus(r.x, ym, '#FFE27A', 0.7, 0.1); S.puffs(r.x, ym, 16, '#5F6870', 1.6); K.shout('FINISH HIM!', r.x, top(f) - 20, '#FFE27A', 1.4); K.save.taught.exec || setTimeout(() => K.f === f && f.r.state === 'wobble' && K.lesson('exec', 'light', `He is broken! Press ${K.key('light')} to finish him`, 'yellow'), 700); break;
      case 'exec': K.stop('wobble'); play('heavyUp', { rate: 0.95 }); K.bars(1); K.unsay(); break;
      case 'execCut': sil = 0.55; cut = { a: -0.42 * p.dir, s: 0.95, col: '#FFFFFF', late: true }; play('hit4'); play('perfect', { rate: 0.7 }); K.freeze(0.42); S.kick(30); beam(p.x - p.dir * 900, p.x, -165, '#FFFFFF', 15, 0.8); break;
      case 'phase': K.bars(0); K.shout(`${r.lives} to go!`, r.x, top(f), '#FFF6DC', 1.1); voice('cry', r.id); if (boss) play('roar'); K.tempo(1 + 0.05 * (r.phase - 1)); S.kick(24); S.add({ k: 'ring', x: r.x, y: ym, life: 0.7, s: 800 }); S.puffs(r.x, ym, 24, '#5F6870', 2); K.word('+30', p.x, -370, '#8FD0CE'); break;
      case 'dead': K.bars(0); K.stop('wind'); K.stop('wobble'); if (e.who === 'r') { play('dead_r'); K.freeze(0.1); K.slow(0.9, 0.3); S.explode(g.r, r.x, r.dir); S.focus(r.x, ym, '#FFE27A', 1, 0.12); K.shout('SCRAPPED!', (r.x + p.x) / 2, top(f), '#FF9A3C', 1.8, 2); } else { play('dead_p'); K.freeze(0.2); S.explode(g.p, p.x, p.dir); } break;
    }
  }

  const POSE = {
    dash: { body: 36, neck: 16, head: -8, jaw: -4, x: 30, arm: 70, tail1: 24, tail2: 14, legN: -44, legF: 44 },
    calm: { body: 26, neck: 6, head: -22, jaw: -6, arm: -60, tail1: -26, tail2: -14, legN: 30, legF: -34, by: 16 },
    crouch: { body: 30, neck: -10, head: -14, jaw: 30, arm: -100, by: 34, tail1: 30, tail2: 14, legN: 30, legF: -30, x: -30 },
  };
  function draw(dt, real, f) {
    const p = f.p, r = f.r, boss = Cast.big(r.d.art), d = Math.abs(p.x - r.x), phone = innerHeight < 500, pal = r.id;
    const ex = p.state === 'exec'; if (ex && sil > 0) S.camera((p.x + r.x) / 2, boss ? 1900 : 1450, 0, true); else if (ex) S.camera((p.x + r.x) / 2, p.t < 0.5 ? (boss ? 1350 : 980) : (boss ? 1900 : 1450), dt * 1.6); else if (!f.over) S.camera((p.x + r.x) / 2, Math.max(boss ? 1650 : 1250, Math.min(2200, d + (boss ? 1050 : phone ? 1000 : 720))), dt); else S.camera(r.state === 'dead' ? r.x : p.x, 1300, dt);
    flash.p -= real; flash.r -= real; jolt.t += K.frozen ? 0 : real; sil -= real; chainPop *= Math.exp(-6 * real);
    const sp = p.state === 'dash' ? [p.t < 0.13 ? POSE.dash : POSE.calm, 60] : ex ? [p.t < 0.5 ? POSE.crouch : POSE.calm, p.t < 0.5 ? 18 : 60] : Art.poseFor(g.p, 'p', f, K.time); Art.animate(g.p, sp[0], sp[1], dt);
    const st = r.state, fly = st === 'wind' && r.blow.shot && r.dur - r.t <= r.blow.fl, drop = st === 'wind' && r.blow.dive && r.dur - r.t < 0.13, shim = Object.assign({}, r, { state: fly || drop ? 'act' : st === 'exec' ? 'wobble' : st === 'cutting' ? 'stun' : st }); if (st === 'cutting' && !r.cuts.length) shim.state = 'thrown'; const sr = Art.poseFor(g.r, 'r', { r: shim }, K.time); if (!(st === 'cutting' && r.t < 0.4)) Art.animate(g.r, sr[0], drop ? 60 : sr[1], dt);
    S.begin(pal, Cast.size(r.d.art).need, K.touch, K.time, dt); K.drawFx(dt, real, true);
    if (Math.random() < 0.35) { const [W] = S.size, w = W / S.scale; S.add({ k: 'spark', x: S.cam.x + R(-0.6, 0.6) * w, y: pal === 'spike' ? -10 : -R(300, 700), vx: R(-120, -30), vy: pal === 'spike' ? R(-160, -60) : R(20, 90), g: 0, life: R(1.5, 3), s: R(3, 6), col: AIR[pal] }); }
    const dark = sil > 0; if (dark) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = pal === 'spike' ? '#F2B632' : '#D9301F'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
    const s = r.blow, tell = st === 'wind' || st === 'act', sting = K.frozen && jolt.t < 0.02, push = sting ? Math.sin(K.clock * 95) * Math.min(13, jolt.amp * 0.3) : jolt.amp * (boss ? 0.5 : 1) * jolt.d * Math.exp(-7 * jolt.t);
    const turned = r.blow && r.blow.rev && tell ? -1 : 1, green = st === 'wind' && r.blow.green;
    const under = st === 'wind' && s.under && r.t > r.dur * 0.2 && r.dur - r.t > 0.13; if (under) { const u = r.t / r.dur; ctx.save(); ctx.translate(r.x, 6); ctx.fillStyle = '#8D6A48'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-120 - 40 * u, 0); ctx.quadraticCurveTo(-60, -60 - 50 * u, 0, -64 - 60 * u + Math.sin(K.time * 40) * 6); ctx.quadraticCurveTo(70, -50 - 50 * u, 130 + 40 * u, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); if (Math.random() < 0.7) S.puffs(r.x + R(-90, 90), -30, 1, '#A98660', 1.2); if (Math.random() < 0.5) S.add({ k: 'plate', x: r.x + R(-60, 60), y: -40, vx: R(-300, 300), vy: R(-700, -300), g: 2200, vr: R(-9, 9), life: 0.6, s: R(8, 18), col: '#7A5A3C' }); }
    if (st === 'wind' && r.blow.dive && r.t > r.dur * 0.25) { const u = r.t / r.dur; ctx.save(); ctx.translate(r.x, 10); ctx.fillStyle = `rgba(224,60,40,${0.25 + 0.4 * u})`; ctx.strokeStyle = '#E0523C'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, 0, 90 + 130 * u, 14 + 14 * u, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    const rival = () => { if (st === 'dead' || under) return; const air = st === 'wind' && s.m === 'pounce' && r.dur - r.t < 0.3 ? Math.sin((1 - (r.dur - r.t) / 0.3) * Math.PI) * 170 : 0;
      K.bot(g.r, r.x + push, -air, r.dir * turned, dark ? { tint: '#14161C', shadow: false } : { squash: sting ? jolt.amp / 600 : 0, flash: flash.r > 0, eye: green ? '#4BE04B' : tell ? (s.red ? '#FF3B22' : '#FFC400') : st === 'wobble' || st === 'rec' ? '#FFFFFF' : 0, core: r.phase > 1 ? '#FF5A1F' : 0 });
      if ((st === 'wobble' || (st === 'rec' && p.chain)) && !dark) for (let i = 0; i < (st === 'wobble' ? 5 : 3); i++) { const a = K.time * 4 + i * 2.1; ctx.save(); ctx.translate(r.x + r.dir * (boss ? 330 : 60) + Math.cos(a) * 95, -(boss ? 470 : g.r.h) - 30 + Math.sin(a) * 20); ctx.scale(19, 19); ctx.fillStyle = '#FFE27A'; ctx.strokeStyle = INK; ctx.lineWidth = 0.22; ctx.fill(S.STAR); ctx.stroke(S.STAR); ctx.restore(); } };
    const player = () => { if (p.state === 'dead') return; const rolling = p.state === 'dodge' && p.t < C.P.dodge, roll = rolling ? p.dd * p.dir * Math.PI * 2 * (p.t / C.P.dodge) : 0;
      if (rolling && p.trail && Math.abs(p.x - (p.gx || 0)) > 60) { p.gx = p.x; S.ghost(g.p, p.x, p.dir, roll, '#7FC4FF', 0.6); } if (!rolling) p.trail = false;
      const hot = p.chain; // glowing teeth circle him, one for every link in the chain
      const orbit = front => { for (let i = 0; i < hot; i++) { const a = K.time * (3 + hot * 0.25) + i / hot * 6.283; if ((Math.sin(a) > 0) !== front) continue; const col = hot >= 5 ? '#FF5A3C' : hot >= 3 ? '#FF9A3C' : '#FFE27A'; ctx.save(); ctx.translate(p.x + Math.cos(a) * 165, -175 + Math.sin(a) * 38 - Math.sin(K.time * 3 + i) * 8); const z = (1 + Math.sin(a) * 0.25) * (1 + chainPop * 0.6); ctx.scale(z, z); ctx.rotate(Math.cos(a) * 0.3); ctx.beginPath(); ctx.moveTo(-15, -20); ctx.lineTo(15, -20); ctx.lineTo(0, 30); ctx.closePath(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-7, -15); ctx.lineTo(3, -15); ctx.lineTo(-1, 10); ctx.fill(); ctx.restore(); } };
      if (!dark) orbit(false); K.bot(g.p, p.x, 0, p.dir, dark ? { tint: '#14161C', shadow: false } : { flash: flash.p > 0, roll, alpha: rolling ? 0.75 : 1 }); if (!dark) orbit(true);
      if (p.state === 'block') { ctx.save(); ctx.translate(p.x, 0); ctx.scale(p.dir, 1); ctx.lineCap = 'round'; const fr = p.t < f.level.perfect + f.m.guard && p.fresh; for (const [c, w] of [[INK, 36], [fr ? '#FFFFFF' : '#8FD0CE', 23]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(172, -330); ctx.quadraticCurveTo(236, -170, 172, -12); ctx.stroke(); } ctx.restore(); }
      if (ex && p.t < 0.5 && Math.random() < 0.8) { const a = R(0, 6.28); S.add({ k: 'spark', x: p.x + Math.cos(a) * 260, y: -170 + Math.sin(a) * 200, vx: -Math.cos(a) * 900, vy: -Math.sin(a) * 700, life: 0.26, s: 10, col: '#FFE27A' }); } };
    if (st === 'act' || (boss && st === 'wind')) { player(); rival(); } else { rival(); player(); }
    if (fly && r.shot) { const u = 1 - (r.dur - r.t) / r.blow.fl, k = r.shot.kind, x = ['crate', 'bomb', 'rock2'].includes(k) ? p.x + (1 - u) * 60 * p.dir : r.shot.x0 + (p.x + p.dir * 60 - r.shot.x0) * u, y = ['crate', 'bomb', 'rock2'].includes(k) ? -1000 + 830 * u * u : k === 'rock' ? -120 - Math.sin(u * Math.PI) * 420 : k === 'tyre' ? -90 - Math.abs(Math.sin(u * 6.28)) * 90 : k === 'saw' ? -60 : -170 - (1 - u) * 90; ctx.save(); ctx.translate(x, y); ctx.scale(['crate', 'bomb', 'rock2'].includes(k) ? 1 : Math.sign(p.x - r.x) || 1, 1); THROWN[k](K.time); ctx.restore(); }
    if (st === 'act' && (s.m === 'fire' || s.m === 'breath')) for (let i = 0; i < 4; i++) S.add({ k: 'puff', x: r.x + r.dir * r.d.half * 1.6, y: s.m === 'fire' ? -260 : -R(180, 420), vx: r.dir * R(500, 1700), vy: R(-60, 380), life: R(0.25, 0.5), col: ['#F2B632', '#F0813F', '#E0523C'][i % 3], s: R(34, 66) });
    if (tell && (s.m === 'gale' || s.m === 'propwash') && Math.random() < 0.8) for (let i = 0; i < 3; i++) S.add({ k: 'spark', x: r.x + r.dir * R(60, 300), y: -R(30, 420), vx: r.dir * (st === 'act' ? 2600 : 900), vy: 0, life: 0.4, s: 15, col: '#FFFFFF' });
    if (green) { const u = r.t / r.dur; if (Math.random() < 0.3 + 0.5 * u) S.puffs(r.x + R(-60, 60), -(boss ? 430 : 230), 1, '#8BE07E', 0.8 + u); for (let i = 0; i < r.blow.need; i++) { ctx.fillStyle = i < r.need ? '#5CC94B' : '#3E464D'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(r.x + (i - (r.blow.need - 1) / 2) * 46, Math.max(S.ceiling + 190, -(boss ? 560 : g.r.h + 40)), 17, 0, 7); ctx.fill(); ctx.stroke(); } }
    const left = C.left(f);
    if (left !== null) { const q = Math.min(1, left / 0.55), learn = f.level.wind > 1 || rings < 8;
      if (left < 0.24 && !glint) { glint = 1; rings++; const w = HEAD(g.r); S.add({ k: 'star', x: r.x + w[0] * r.dir, y: w[1], life: 0.24, s: 44, col: '#FFFFFF' }); play('glint'); }
      if (learn && left < 0.55 && d < s.b + 500 && !(green && left > 0.4)) { ctx.save(); ctx.translate(p.x, -170); ctx.globalAlpha = 1 - q * 0.6; ctx.lineWidth = 9; ctx.strokeStyle = s.red ? '#FF5A3C' : '#FFE27A'; ctx.beginPath(); ctx.arc(0, 0, 150 + 210 * q, 0, 7); ctx.stroke(); ctx.globalAlpha = 0.5; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); ctx.stroke(); ctx.restore(); }
      if (left < 0.13 && d < s.b + 380 && p.state !== 'dodge' && !s.green) { if (s.red) K.lesson('dodge', 'dodge', `Red eyes: you can't block this. Press ${K.key('dodge')} to dodge!`, 'red'); else K.lesson('block', 'block', `Yellow eyes: press ${K.key('block')} just before it lands!`, 'yellow'); } }
    if (f.ball) S.shot({ kind: 'fire', x: f.ball.x, dir: f.ball.dir }, -200, f.ball.t);
    K.drawFx(dt, real); S.end(dt, () => { if (left !== null && (f.level.wind > 1 || rings < 14)) S.hint(r.x + r.dir * (boss ? -110 : 60), Math.max(S.ceiling + 95, -(boss ? 540 : g.r.h + 100)), s.green ? 'g' : s.red ? 'r' : 'y', r.t / r.dur); });
    if (cut) { const c = cut; cut = null; K.slice(c.a, c.s, c.col); }
    if (p.walk) { stride += dt * 3.5; if (stride > 1) { stride = 0; play('step'); } }
    const h = r.lives === 1 ? 1 : r.phase > 1 || r.core < r.max * 0.5 ? 0.65 : 0; if (h !== heat) K.heat(heat = h);
  }
  function hud(dt, f) {
    const p = f.p, r = f.r; K.bar('.me .hp', p.hp / p.max, dt); K.bar('.foe .hp', r.core / r.max, dt);
    document.querySelectorAll('.lives i').forEach((n, i) => n.classList.toggle('gone', i >= r.lives));
    const c = document.getElementById('count'); c.style.visibility = p.chain ? '' : 'hidden'; c.firstElementChild.textContent = 'x' + p.chain; c.firstElementChild.style.transform = `scale(${1 + chainPop * 0.5})`; c.firstElementChild.style.color = p.chain >= 5 ? '#FF5A3C' : p.chain >= 3 ? '#FF9A3C' : '#F2B632';
    const ready = C.canCounter(f) || r.state === 'wobble', b = document.querySelector('#pad .light'); b.classList.toggle('ready', ready); const k = document.getElementById('k_light'); if (k) k.classList.toggle('ready', ready);
  }
  let demo;
  K.game({ sky, arena: C.W, rules: C,
    glow: f => C.canCounter(f) || f.r.state === 'wobble' ? 'light' : null,
    id: 'showdown', title: 'Showdown', sub: 'Block at the last moment. Then hit back with everything.', titleMusic: 'boss',
    buttons: K.buttons, power: f => f.p.fire / C.P.fire,
    how: [[['block'], 'just as a yellow blow lands. Each one adds to your chain.'], [['dodge'], 'red blows.'], [['light'], 'when he stops: one Counter spends the whole chain.'], [['light', 'light', 'heavy'], 'a combo! The slam breaks his guard.']],
    stages: C.bosses.length && C.stages.concat(C.bosses).map(id => ({ id, boss: C.bosses.includes(id), name: { spike: 'Spike', grape: 'Grape', boss: 'Rex', bill: 'Bill', jet: 'Jet', tri: 'Tri' }[id] || C.RIVALS[id].name, music: { bill: 'spike', jet: 'grape', tri: 'boss', steg: 'boss', raptor: 'grape', digger: 'boss', drill: 'spike', blimp: 'grape', king: 'boss' }[id] || id, tempo: { bill: 0.94, jet: 1.1, tri: 1.06, steg: 1.12, raptor: 1.2, digger: 1, drill: 1.12, blimp: 0.94, king: 1.18 }[id] })),
    create: C.create, step: C.step, event, draw, hud, endTime: 3,
    hudHTML: f => `<div class="side me"><b>Rustjaw</b><div class="bar hp"><i class="trail"></i><i class="fill"></i></div></div><div class="side foe"><b>${f.r.d.name}</b><div class="bar hp"><i class="trail"></i><i class="fill"></i></div><div class="lives">${'<i></i>'.repeat(f.r.d.lives)}</div></div><div id="count"><b></b>chain</div>`,
    start(f) { g = { p: Art.make('rex', { arms: 'drill' }), r: Art.make(f.r.d.art) }; flash = { p: 0, r: 0 }; jolt.t = 9; sil = 0; cut = null; heat = 0; rings = K.save.beaten.length ? 99 : 0; S.camera(1500, 1500, 0, true); if (D.RIVALS[f.r.id]) SSSound.prepare(f.r.id); setTimeout(() => voice('cry', f.r.id), 350); K.say(f.r.d.name, '', 1.3); },
    result(f, win) { const s = f.stats; return win ? { title: f.r.id === 'tri' ? 'You beat them all!' : 'Scrapped!', lines: [], tally: [['perfect blocks', s.perfect], ['perfect dodges', s.dodged], ['longest chain', 'x' + s.best]] } : { title: 'Broken!', lines: [f.r.lives === 1 && f.r.core < f.r.max * 0.4 ? 'So close! One more Counter would have done it.' : 'Watch the glint in his eye, then press Block.'], tally: [['perfect blocks', s.perfect], ['longest chain', 'x' + s.best]] }; },
    drawTitle(dt) { if (!demo) { demo = [Art.make('rex', { arms: 'drill' }), Art.make('trike')]; } S.camera(1500, 1500, dt, true); S.floorAt = 0.52; const t = K.time % 3.2; Art.animate(demo[0], t < 1.6 ? Art.idlePose(demo[0], K.time) : POSE.calm, 14, dt); Art.animate(demo[1], Art.idlePose(demo[1], K.time * 0.8), 8, dt); S.begin('spike', innerHeight < 500 ? 420 : 520, false, K.time, dt); K.bot(demo[1], 1500 + 470, 0, -1, { tint: '#2A1316' }); K.bot(demo[0], 1500 - 470, 0, 1, { tint: '#2A1316', eye: '#FFE27A' }); if (Math.random() < 0.4) S.add({ k: 'spark', x: 1500 + R(-900, 900), y: -10, vx: -60, vy: R(-160, -60), life: 3, s: 5, col: '#FFC06A' }); S.end(dt); },
  });
})();
