/* How the bosses' tricks look and sound. The rules are in tricks.js. */
(function () {
  const K = Kit, { S, ctx, R, INK } = K, Cast = SSCast, COL = { block: '#F2C230', dodge: '#E8573F', light: '#4FBF5B', heavy: '#4FBF5B' }, NAME = { block: 'BLOCK', dodge: 'DODGE', light: 'LIGHT', heavy: 'HEAVY' };
  const HINT = {
    helpers: () => ['Little robots! Smash them into him', 'green'], passes: () => [`Here she comes! ${K.key('block')} each time she passes`, 'yellow'], tennis: () => [`Boulder tennis! Hit it back with ${K.key('light')}`, 'green'],
    mole: () => ['Watch the dirt. Bonk him when he pops up!', 'green'], bombs: () => ['Hit the bombs back up at him!', 'green'], says: () => ['The King says: press the button he shows!', 'yellow'],
    suck: () => ['He is swallowing the sea! Run away from him', 'red'], storm: () => ['Lightning! Run into the green light', 'red'] };
  const SHOUT = { helpers: 'LITTLE HELPERS!', passes: 'HIT AND RUN!', tennis: 'BOULDER TENNIS!', mole: 'WHERE IS HE?', bombs: 'BOMB DROP!', says: 'THE KING SAYS...', suck: 'BIG GULP!', storm: 'STORM!' };
  const line = (w, col) => { ctx.lineWidth = w; ctx.strokeStyle = col || INK; }, path = (pts, col) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (col) { ctx.fillStyle = col; ctx.fill(); } ctx.stroke(); }, disc = (x, y, r, col) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); };
  /* A little wind-up robot with a smokestack hat. */
  function mite(m, t) {
    const wind = m.s === 'wind', run = m.s === 'run', a = Math.sin(t * 26 + m.id) * (run ? 1 : 0.2), d = m.dir || 1; ctx.save(); ctx.translate(m.x, -m.y); if (m.s === 'hit' || m.s === 'fly') ctx.rotate(t * 13); ctx.scale(d, 1); line(6);
    if (m.s !== 'hit' && m.s !== 'fly') { ctx.beginPath(); ctx.moveTo(-18, -26); ctx.lineTo(-18 + a * 16, 0); ctx.moveTo(16, -26); ctx.lineTo(16 - a * 16, 0); line(11, '#5F6870'); ctx.stroke(); line(6); }
    const y = m.s === 'hit' || m.s === 'fly' ? 40 : 0; ctx.translate(0, y - Math.abs(a) * 5); path([[-34, -78], [30, -78], [38, -28], [-38, -28]], '#A5CF9A'); path([[-20, -100], [-2, -100], [0, -78], [-22, -78]], '#8C959C'); path([[8, -46 + (wind ? -6 : 0)], [60, -50 + (wind ? -16 : 0)], [56, -36], [8, -32]], '#E9A92F'); disc(16, -60, 10, wind ? '#FFC400' : '#FFF6DC'); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(19, -60, 4, 0, 7); ctx.fill(); ctx.restore();
  }
  function boulder(x, y, t, hot) { ctx.save(); ctx.translate(x, -y); ctx.rotate(t * 7); line(9); path([[-78, -16], [-42, -70], [28, -76], [80, -24], [64, 50], [2, 76], [-62, 52]], hot ? '#E08A4A' : '#9A866B'); line(6); ctx.beginPath(); ctx.moveTo(-28, -28); ctx.lineTo(8, -4); ctx.lineTo(-8, 30); ctx.moveTo(30, -40); ctx.lineTo(44, -8); ctx.stroke(); ctx.restore(); }
  function bomb(b, t) { const u = b.s === 'tick' ? b.t / b.fuse : 0, on = u > 0 && Math.sin(b.t * (6 + 26 * u)) > 0; if (b.s !== 'hit') { ctx.fillStyle = `rgba(224,60,40,${b.s === 'tick' ? 0.12 + 0.25 * u : 0.15})`; ctx.beginPath(); ctx.ellipse(b.x, 8, 250, 26, 0, 0, 7); ctx.fill(); }
    ctx.save(); ctx.translate(b.x, -b.y - 48); if (b.s === 'hit') ctx.rotate(t * 15); ctx.scale(1 + (on ? 0.1 : 0), 1 + (on ? 0.1 : 0)); line(8); path([[-14, -66], [14, -66], [18, -44], [-18, -44]], '#8C959C'); disc(0, 0, 50, on ? '#E8573F' : '#3F4A52'); line(7, '#C9D3D7'); ctx.beginPath(); ctx.arc(0, 0, 31, 3.5, 4.7); ctx.stroke(); ctx.restore(); if (b.s === 'tick' && Math.random() < 0.6) S.add({ k: 'spark', x: b.x + R(-6, 6), y: -118, vx: R(-160, 160), vy: R(-260, -60), life: 0.25, s: 9, col: '#FFE27A' }); }
  function hole(x, rim) { line(8); ctx.beginPath(); ctx.ellipse(x, 8, 150, 26, 0, 0, 7); ctx.fillStyle = '#17110E'; ctx.fill(); ctx.strokeStyle = rim || '#8D6A48'; ctx.lineWidth = 16; ctx.stroke(); }
  const near = (f, x) => Math.abs(f.p.x - x), say = (w, x, y, col, s) => K.word(w, x, y, col, s);

  const King = SSKingShow, isKing = f => f.trick && King.king(f.trick.k); let rig = null;
  window.SSTrickShow = {
    rig(g) { rig = g; King.reset(); },
    /* the button to light up right now */
    glow(f) { const T = f.trick; if (!T) return null; if (T.k === 'says') return T.s === 'ask' ? T.list[T.i] : null; const a = f.advise; return !a ? null : a.press || (a.go === undefined ? null : a.go > f.p.x ? 'right' : 'left'); },
    /* where he stands while the trick runs: null = usual */
    pose(f) { const T = f.trick, t = K.time, M = Cast.MOVE; if (!T) return null; if (King.king(T.k)) return King.pose(f); const u = 0.6 + 0.4 * Math.sin(t * 3);
      if (T.k === 'helpers') return [M.stoke[0](t, 0.5 + 0.4 * u), 14]; if (T.k === 'says') return [M.decree[0](t, 0.5), 14]; if (T.k === 'bombs') return [M.bombs[0](t, 0.8), 14]; if (T.k === 'storm') return [M.bolts[0](t, 0.7), 14];
      if (T.k === 'suck') return [T.s === 'pull' ? { body: -4 + Math.sin(t * 26) * 1.5, neck: -8, head: -6, jaw: 58 + Math.sin(t * 18) * 5, finNF: -50, finNB: -40, tail1: Math.sin(t * 9) * 14, big: 0.05 } : { body: -10, neck: -20, head: -20, jaw: 20 }, 16];
      if (T.k === 'tennis') return [T.s === 'dig' ? M.boulder[0](t, 0.8) : T.s === 'in' && T.st < 0.25 ? M.shovel[1] : M.shovel[0](t, 0.8), T.s === 'in' && T.st < 0.25 ? 40 : 16];
      if (T.k === 'mole') return [T.s === 'ouch' ? Cast.STATE.drill.thrown : { body: -20 + Math.sin(t * 20) * 3, head: -30, armN: -50 + Math.sin(t * 24) * 20, armF: -50 - Math.sin(t * 24) * 20 }, 26]; return null; },
    /* returns true if it drew the boss itself */
    boss(f, bot) { const T = f.trick, r = f.r; if (isKing(f)) return King.boss(f, rig, bot); if (!T || T.k !== 'mole') return false; if (T.s === 'dive' && T.st < 0.2) return false; for (const x of T.holes) hole(x, x === T.holes[T.i] && T.s !== 'dive' ? '#C98F57' : 0); if (T.s === 'dive') return true;
      const x = T.holes[T.i]; if (T.s === 'dig') { if (Math.random() < 0.8) { S.puffs(x + R(-90, 90), -14, 1, '#A98660', 1.1); S.add({ k: 'plate', x: x + R(-70, 70), y: -10, vx: R(-260, 260), vy: R(-760, -260), g: 2200, vr: R(-9, 9), life: 0.6, s: R(8, 18), col: '#7A5A3C' }); } return true; }
      const up = T.s === 'up' ? Math.min(1, T.st / 0.12) : Math.max(0, 1 - T.st / 0.3); ctx.save(); ctx.beginPath(); ctx.rect(x - 900, -2000, 1800, 2010); ctx.clip(); bot(110 + (1 - up) * 320); ctx.restore(); ctx.strokeStyle = '#8D6A48'; ctx.lineWidth = 18; ctx.beginPath(); ctx.ellipse(x, 8, 150, 26, 0, 0, Math.PI); ctx.stroke(); return true; },
    under(f) { const T = f.trick; if (isKing(f)) return King.under(f); if (!T || T.k !== 'storm' || T.s !== 'warn') return; const u = Math.min(1, T.st / T.time), [W] = S.size, w = W / S.scale + 300, x0 = S.cam.x - w / 2; ctx.fillStyle = `rgba(255,214,70,${0.14 + 0.3 * u * (0.6 + 0.4 * Math.sin(T.st * 30 * u))})`; ctx.fillRect(x0, -1700, T.x - T.w - x0, 1760); ctx.fillRect(T.x + T.w, -1700, x0 + w - T.x - T.w, 1760);
      ctx.fillStyle = 'rgba(92,220,110,.3)'; ctx.fillRect(T.x - T.w, -1700, T.w * 2, 1760); ctx.fillStyle = '#5CDC6E'; ctx.strokeStyle = INK; ctx.lineWidth = 8; const y = -330 - Math.abs(Math.sin(K.time * 6)) * 60; path([[T.x - 60, y - 60], [T.x + 60, y - 60], [T.x, y + 30]], '#5CDC6E'); },
    over(f, dt) {
      const T = f.trick, p = f.p, r = f.r, t = K.time; if (!T) return; if (King.king(T.k)) return King.over(f, rig);
      if (T.k === 'helpers') for (const m of T.list) mite(m, t);
      if (T.k === 'bombs') for (const b of T.list) bomb(b, t);
      if (T.k === 'tennis') { if (T.s === 'dig') boulder(r.x + r.dir * 190, 60 + 160 * Math.min(1, T.st), 0); else { boulder(T.x, T.y, t, T.n > 1); if (T.s === 'in') { const q = Math.min(1, T.left / 0.9); ctx.save(); ctx.translate(p.x + p.dir * 110, -170); ctx.globalAlpha = 1 - q * 0.7; line(9, T.left < 0.68 * T.z ? '#5CDC6E' : '#FFF6DC'); ctx.beginPath(); ctx.arc(0, 0, 110 + 240 * q, 0, 7); ctx.stroke(); ctx.restore(); } } }
      if (T.k === 'suck' && T.s === 'pull') { const d = p.x >= r.x ? 1 : -1, a = p.x + d * (250 + Math.abs(Math.sin(t * 9)) * 60); line(10); path([[a - d * 60, -230], [a + d * 10, -230], [a + d * 10, -280], [a + d * 100, -190], [a + d * 10, -100], [a + d * 10, -150], [a - d * 60, -150]], '#5CDC6E'); for (let i = 0; i < 3; i++) { const d = R(300, 1300); S.add({ k: 'spark', x: r.x + r.dir * d, y: -R(20, 420), vx: -r.dir * R(900, 1700), vy: 0, life: 0.3, s: R(8, 16), col: i ? '#BFEAF7' : '#FFFFFF' }); } if (Math.random() < 0.3) K.splash(r.x + r.dir * R(250, 700), 4, 0.8, true); }
      if (T.k === 'says' && T.s === 'ask') { const k = T.list[T.i], u = 1 - T.st / T.time, pop = 1 + 0.35 * Math.max(0, 1 - T.st / 0.14), x = (p.x + r.x) / 2, y = Math.max(S.ceiling * 0.8 + 230, -560); ctx.save(); ctx.translate(x, y); ctx.scale(pop * 0.88, pop * 0.88); line(12); disc(0, 0, 150, '#FFF6DC'); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 144, -Math.PI / 2, -Math.PI / 2 + 6.283 * u); ctx.closePath(); ctx.fillStyle = COL[k]; ctx.fill(); line(9); disc(0, 0, 112, COL[k]); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '400 58px Bungee, Impact, sans-serif'; const w = ctx.measureText(NAME[k]).width; ctx.font = `400 ${Math.floor(58 * Math.min(1, 190 / w))}px ${getComputedStyle(document.body).getPropertyValue('--big') || 'Impact, sans-serif'}`; const q = K.touch ? 0 : 24; ctx.fillText(NAME[k], 0, -q); if (q) { ctx.font = `400 52px ${getComputedStyle(document.body).getPropertyValue('--big') || 'Impact, sans-serif'}`; ctx.fillText(K.key(k), 0, 38); } ctx.restore(); }
    },
    event(e, f, api) {
      const p = f.p, r = f.r, play = K.play, ym = Cast.size(r.d.art).mid; if (r.d.deck && King.event(e, f, api, rig)) return true;
      switch (e.type) {
        case 'trick': { K.stop('wind'); api.voice('cry', r.id, { vol: 0.8 }); S.kick(12); const w = King.king(e.k) ? King.shout(e.k) : SHOUT[e.k]; K.shout(w, (r.x + p.x) / 2, r.d.giant ? -640 : -430, '#FFE27A', Math.min(1.5, 22 / w.length), 1.2); const h = King.king(e.k) ? King.hint(e.k) : HINT[e.k](); K.teach('trick_' + e.k, h[0], h[1], 3.6); if (e.k === 'mole') { S.puffs(r.x, -10, 20, '#A98660', 1.8); play('s_quake', { vol: 0.7 }); } break; }
        case 'puff': play('shoot', { rate: 1.4, vol: 0.6 }); S.puffs(e.x, -330, 8, '#E8EFEF', 1.4); break;
        case 'nibble': play('s_snap', { vol: 0.4, rate: 1.6 }); break;
        case 'whack': play(e.heavy ? 'smash' : 'hit2', { rate: 1.1 }); S.burst(e.x, -60, 130 + 20 * e.n, '#FFFFFF'); S.sparks(e.x, -60, 14, '#FFE27A', 900); K.freeze(0.05); S.kick(7); if (e.n > 1) K.word(e.n + ' at once!', e.x, -260, '#FFE27A', 1); break;
        case 'splat': play('hit3', { rate: 1.1 }); S.burst(e.x, -e.y - 60, 170, '#FFE27A'); K.scraps(e.x, -e.y - 60, 6, ['#A5CF9A', '#8C959C', '#E9A92F'], 0.7, 0.8); api.hit(24); break;
        case 'serve': play('s_toss'); play('heavyUp', { rate: 1.2, vol: 0.6 }); break;
        case 'volley': play('hit3', { rate: 0.9 + 0.1 * e.n }); S.burst(e.x, -e.y, 220, '#FFFFFF'); S.burst(e.x, -e.y, 130, '#FFE27A'); K.freeze(0.06 + 0.01 * e.n); S.kick(10 + 2 * e.n); K.shout(e.heavy ? 'SMASH!' : ['', 'HIT!', 'x2', 'x3', 'x4', 'x5', 'x6'][Math.min(6, e.n)], p.x, -430, '#FFE27A', 1.1 + 0.1 * e.n); break;
        case 'boulder': play('smash'); S.puffs(e.x, -40, 18, '#9A866B', 1.8); K.scraps(e.x, -80, 10, ['#9A866B', '#7A6A52'], 0.9, 1.2); S.kick(16); break;
        case 'digs': play('w_quake', { vol: 0.35, rate: 1.7 }); break;
        case 'popUp': play('leap', { rate: 1.4 }); S.puffs(e.x, -20, 10, '#A98660', 1.4); break;
        case 'poke': play('s_jab', { vol: 0.6 }); break;
        case 'bonk': play(e.big ? 'hit4' : 'hit3', { rate: e.big ? 1 : 1.25 }); api.voice('ow', r.id, { vol: 0.7 }); S.burst(e.x, e.big ? ym : -250, e.big ? 300 : 200, '#FFFFFF'); S.burst(e.x, e.big ? ym : -250, 130, '#FFE27A'); S.sparks(e.x, e.big ? ym : -250, 20, '#FFE27A', 1100); K.freeze(e.big ? 0.14 : 0.07); S.kick(e.big ? 26 : 12); K.word('BONK!', e.x, -470, '#FFE27A', 1.4); api.hit(40); break;
        case 'bombDrop': play('w_drop2', { vol: 0.6 }); break;
        case 'thud': play('s_drop', { vol: 0.4 }); S.puffs(e.x, -8, 6, '#C9B99A', 1); break;
        case 'bang': play('burn', { vol: 0.8 }); play('smash', { vol: 0.7 }); S.burst(e.x, -e.y - 60, 300, '#FFFFFF'); S.burst(e.x, -e.y - 60, 210, '#F0813F'); S.puffs(e.x, -e.y - 50, 16, '#F0813F', 2); S.sparks(e.x, -e.y - 50, 26, '#FFE27A', 1300); S.kick(e.him ? 20 : 14); if (e.him) { K.freeze(0.08); K.word('Got him!', e.x, -e.y - 160, '#FFE27A', 1.2); api.hit(40); } break;
        case 'says': play('cueY', { rate: 0.9 + 0.08 * e.i }); break;
        case 'sayOk': play('perfect', { rate: 1 }); S.burst(p.x, -200, 170, '#8BE07E'); S.sparks(p.x, -200, 16, '#8BE07E', 900); K.word('Yes!', p.x, -390, '#8BE07E', 1.3); break;
        case 'sayNo': play('guardBreak'); K.word('Wrong!', p.x, -390, '#F0694F', 1.2); break;
        case 'suckOn': play('tideUp', { rate: 0.6, tag: 'wind' }); play('bubbles'); break;
        case 'gulp': K.stop('wind'); play('s_bite'); play('tide', { vol: 0.7 }); K.splash(p.x, 34, 1.8, true); S.kick(24); K.word('GULP!', p.x, -400, '#F0694F', 1.4); break;
        case 'warn': play('cueR', { vol: 0.8 }); play('w_sharpen', { vol: 0.5 }); break;
        case 'zapAll': { play('thunder'); for (let i = -4; i <= 4; i++) { const x = S.cam.x + i * 290 + R(-60, 60); if (Math.abs(x - e.x) > e.w) api.bolt(x); } if (e.safe) K.word('Safe!', p.x, -390, '#8BE07E', 1.2); break; }
        case 'trickEnd': K.stop('wind'); if (e.won) { play('stun2'); K.freeze(0.1); K.slow(0.35, 0.35); S.focus(r.x, ym, '#FFE27A', 0.6, 0.1); K.shout({ helpers: 'ALL SMASHED!', tennis: 'GAME OVER!', mole: 'GOT HIM!', bombs: 'RIGHT BACK AT YOU!', says: 'THE KING BOWS!', suck: 'BURP!', storm: 'OUT OF POWER!' }[e.k] || King.won(e.k) || 'STUNNED!', r.x, r.d.giant ? -640 : -430, '#8BE07E', 1.1); if (e.k === 'mole' || e.k === 'bombs' || e.k === 'storm') S.puffs(r.x, -10, 16, '#FFFFFF', 1.5); } break;
        default: return false;
      } return true;
    },
  };
})();
