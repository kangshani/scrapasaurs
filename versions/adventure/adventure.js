/* The Adventure: six rows on one map. In each row the crew (Rampage), the rival (Showdown) and his giant (Titan)
   are open from the start; beating all three opens the row's boss. The first win of each fight earns an upgrade,
   which works in every kind of fight. Each card shows his record and how hard the fight is for him right now. */
(function (root) {
  const STEPS = [
    { id: 'rampage:yard', row: 0, game: 'rampage', stage: 'yard', name: 'Spike\'s crew', intro: 'Smash through his crew!', foe: 0.9 },
    { id: 'showdown:spike', row: 0, game: 'showdown', stage: 'spike', name: 'Sergeant Spike', intro: 'Now Spike himself!', foe: 1.13 },
    { id: 'titan:spike', row: 0, game: 'titan', stage: 'spike', name: 'Mega Spike', intro: 'He rebuilt himself. HUGE!', foe: 1.13 },
    { id: 'showdown:steg', row: 0, boss: true, game: 'showdown', stage: 'steg', name: 'Old Smokestack', intro: 'He shoots the plates off his back!', foe: 1.53 },
    { id: 'rampage:night', row: 1, game: 'rampage', stage: 'night', name: 'Grape\'s crew', intro: 'Grape\'s crew strikes at night!', foe: 1.25 },
    { id: 'showdown:grape', row: 1, game: 'showdown', stage: 'grape', name: 'Grape Crusher', intro: 'Grape is fast. Watch closely!', foe: 1.31 },
    { id: 'titan:grape', row: 1, game: 'titan', stage: 'grape', name: 'Mega Grape', intro: 'Now he is a giant too!', foe: 1.27 },
    { id: 'showdown:raptor', row: 1, boss: true, game: 'showdown', stage: 'raptor', name: 'Razor Queen', intro: 'She is the fastest of all!', foe: 1.48 },
    { id: 'rampage:forge', row: 2, game: 'rampage', stage: 'forge', name: 'The boss\'s crew', intro: 'Break into the forge!', foe: 1.36 },
    { id: 'showdown:boss', row: 2, game: 'showdown', stage: 'boss', name: 'Cranosaurus Rex', intro: 'The boss has three lives!', foe: 1.45 },
    { id: 'titan:boss', row: 2, game: 'titan', stage: 'boss', name: 'Titan Rex', intro: 'The biggest one yet. Tear him apart!', foe: 1.52 },
    { id: 'showdown:digger', row: 2, boss: true, game: 'showdown', stage: 'digger', name: 'Big Digger', intro: 'Mind those shovels!', foe: 1.55 },
    { id: 'rampage:quarry', row: 3, game: 'rampage', stage: 'quarry', name: 'Bill\'s crew', intro: 'New trouble at the quarry!', foe: 1.52 },
    { id: 'showdown:bill', row: 3, game: 'showdown', stage: 'bill', name: 'Wrecking Bill', intro: 'Watch that wrecking ball!', foe: 1.55 },
    { id: 'titan:bill', row: 3, game: 'titan', stage: 'bill', name: 'Mega Bill', intro: 'The ball is as big as a house!', foe: 1.86 },
    { id: 'showdown:drill', row: 3, boss: true, game: 'showdown', stage: 'drill', name: 'Drillhorn', intro: 'Watch the ground!', foe: 1.7 },
    { id: 'rampage:sky', row: 4, game: 'rampage', stage: 'sky', name: 'Jet\'s crew', intro: 'They come from above!', foe: 2.25 },
    { id: 'showdown:jet', row: 4, game: 'showdown', stage: 'jet', name: 'Jet Screech', intro: 'Watch his shadow!', foe: 1.68 },
    { id: 'titan:jet', row: 4, game: 'titan', stage: 'jet', name: 'Mega Jet', intro: 'Rip off his wing!', foe: 1.97 },
    { id: 'showdown:blimp', row: 4, boss: true, game: 'showdown', stage: 'blimp', name: 'Captain Blimp', intro: 'Bombs away!', foe: 2.18 },
    { id: 'rampage:throne', row: 5, game: 'rampage', stage: 'throne', name: 'The king\'s crew', intro: 'Everyone at once!', foe: 2.65 },
    { id: 'showdown:tri', row: 5, game: 'showdown', stage: 'tri', name: 'Tri-Rex', intro: 'Three heads. Never block the red one!', foe: 1.72 },
    { id: 'titan:tri', row: 5, game: 'titan', stage: 'tri', name: 'Mega Tri', intro: 'The last giant. Take every head!', foe: 1.85 },
    { id: 'showdown:king', row: 5, boss: true, game: 'showdown', stage: 'king', name: 'King Chrome', intro: 'The king himself. Bow or fight!', foe: 2.03 },
    /* part 3: sea and sky */
    { id: 'rampage:reef', row: 6, game: 'rampage', stage: 'reef', name: 'The splash crew', intro: 'The yard is flooded!', foe: 1.93 },
    { id: 'showdown:nell', row: 6, game: 'showdown', stage: 'nell', name: 'Long-Neck Nell', intro: 'Mind that neck!', foe: 1.88 },
    { id: 'showdown:fin', row: 6, game: 'showdown', stage: 'fin', name: 'Fin Flash', intro: 'As fast as a torpedo!', foe: 2.2 },
    { id: 'showdown:maw', row: 6, boss: true, game: 'showdown', stage: 'maw', name: 'Admiral Maw', intro: 'The boss of the sea!', foe: 2.12 },
    { id: 'rampage:clouds', row: 7, game: 'rampage', stage: 'clouds', name: 'The flap crew', intro: 'Hit them when they land!', foe: 2.45 },
    { id: 'showdown:beaky', row: 7, game: 'showdown', stage: 'beaky', name: 'Beaky', intro: 'Wait until he comes down!', foe: 2.3 },
    { id: 'showdown:stilts', row: 7, game: 'showdown', stage: 'stilts', name: 'Stilts', intro: 'Watch out for the eggs!', foe: 2.15 },
    { id: 'showdown:thunder', row: 7, boss: true, game: 'showdown', stage: 'thunder', name: 'Thunderwing', intro: 'The boss of the sky!', foe: 2.2 },
  ];
  const MOST = 5; /* Each upgrade can be taken five times. What it adds each time: */
  const UPS = {
    plates: { name: 'Thick plates', note: 'More health', add: { hp: 0.1 } },
    teeth: { name: 'Sharp teeth', note: 'Hit harder', add: { dmg: 0.08 } },
    repair: { name: 'Repair crew', note: 'All healing is stronger, oil too', add: { heal: 0.4 } },
    shield: { name: 'Wide shield', note: 'Perfect blocks are easier', add: { guard: 0.018 } },
    roll: { name: 'Slick roll', note: 'Dodges protect you longer', add: { roll: 0.02 } },
    start: { name: 'Head start', note: 'Start each fight with a boost', add: { start: 0.67 } },
  };
  const mods = ups => { const m = { hp: 1, dmg: 1, heal: 1, guard: 0, roll: 0, start: 0 }; for (const k in ups) for (const a in UPS[k].add) m[a] += UPS[k].add[a] * ups[k]; return m; };
  /* Fights further down the map hit harder (foe, tuned fight by fight for the upgrades he would have by then) and rivals, giants and bosses are tougher. Much less so on Rookie, not at all on the easiest level. */
  const level = (l, save, i) => { const up = mods(save.ups), k = l.simple ? 0 : l.dmg < 1 ? 0.3 : 1, q = STEPS[i]; up.foe = 1 + (q.foe - 1) * k; if (q.game !== 'rampage') up.dmg /= 1 + 0.022 * i * k; return Object.assign({}, l, { up }); };
  const count = s => Object.values(s.ups).reduce((a, b) => a + b, 0);
  /* Three different upgrades to choose from; the same three if he comes back later. */
  const offer = save => { const list = Object.keys(UPS).filter(k => (save.ups[k] || 0) < MOST), out = []; let n = count(save) * 5 + 6; while (out.length < 3 && list.length) { out.push(list.splice(n % list.length, 1)[0]); n += 3; } return out; };
  /* ---- the map: what is open, what he has done ---- */
  const won = (s, i) => !!s.won[STEPS[i].id], rowOf = r => STEPS.map((q, i) => i).filter(i => STEPS[i].row === r), beaten = (s, r) => rowOf(r).filter(i => !STEPS[i].boss && won(s, i)).length;
  const isOpen = (s, i) => !STEPS[i].boss || beaten(s, STEPS[i].row) === 3 || won(s, i), all = s => STEPS.every((q, i) => won(s, i));
  /* How hard a fight is, 1 to 10. The simulator let a pretend child play every fight on every level with 0, 8, 16 and 24 upgrades,
     and counted how many times over the fight would use up his health (see difficulty.js and rate.js). */
  const hard = (s, i, lv) => { const T = root.SSDifficulty || (typeof require === 'function' ? require('./difficulty.js') : null), a = T && T[lv || s.level] && T[lv || s.level][i]; if (!a) return 5; const u = Math.min(24, count(s)) / 8, n = Math.min(2, Math.floor(u)), d = a[n] + (a[n + 1] - a[n]) * (u - n); return Math.max(1, Math.min(10, Math.round(1 + 9 * (1 - Math.exp(-0.9 * Math.pow(d, 0.75)))))); };
  /* The fight to suggest: the easiest one that is open and not yet won. */
  const next = s => { let best = -1; STEPS.forEach((q, i) => { if (isOpen(s, i) && !won(s, i) && (best < 0 || hard(s, i) < hard(s, best))) best = i; }); return best; };
  const record = (s, i) => (s.rec[s.level] || {})[STEPS[i].id];
  /* How much of the enemy is left, 0 to 1. */
  const enemyLeft = f => { if (f.over === 'win') return 0; const r = f.r; if (!r) return 1 - f.killed / f.total; if (r.parts) return r.order.reduce((a, k) => a + (r.parts[k].gone ? 0 : r.parts[k].hp / r.parts[k].max), 0) / r.order.length; return (Math.max(0, r.lives - 1) + r.core / r.max) / r.d.lives; };
  let fresh = null; // what the last fight changed, for the result screen
  const A = { id: 'adventure', steps: STEPS, UPS, mods, level, offer, count, isOpen, won, all, hard, next, enemyLeft,
    fill(s) {
      for (const k of ['lessons', 'shown', 'ups', 'rec', 'won']) if (!s[k] || typeof s[k] !== 'object') { if (k === 'won') { s.won = {}; const n = Math.max(0, Math.min(18, Math.floor(+s.step) || 0)); /* from the old map, where the fights came one by one */ for (let i = 0; i < n; i++) s.won[STEPS[Math.floor(i / 3) * 4 + i % 3].id] = 1; } else s[k] = {}; }
      delete s.step; for (const k in s.ups) if (!UPS[k] || !(s.ups[k] > 0)) delete s.ups[k]; else s.ups[k] = Math.min(MOST, Math.floor(s.ups[k])); for (const k in s.rec) if (!s.rec[k] || typeof s.rec[k] !== 'object') delete s.rec[k];
      if (s.owe && !offer(s).length) s.owe = 0; if (![0, 1, 2].includes(s.page)) s.page = undefined;
    },
    take(s, v) { if (s.owe) { if (UPS[v] && offer(s).includes(v)) s.ups[v] = (s.ups[v] || 0) + 1; s.owe = 0; } return null; }, // then back to the map, to pick the next fight
    over(s) { s.won = {}; s.page = undefined; s.ups = {}; s.owe = 0; },
    /* The moment a fight ends: write it down, so nothing is lost if he closes the game. */
    note(s, i, f) {
      const id = STEPS[i].id, win = f.over === 'win', all0 = all(s), was = won(s, i), L = s.rec[s.level] = s.rec[s.level] || {}, r = L[id] = Object.assign({ t: 0, w: 0 }, L[id]), pct = v => Math.max(1, Math.min(100, Math.round(v * 100)));
      r.t++; fresh = { first: win && !was, best: false }; if (win) { const h = pct(f.p.hp / f.p.max); r.w++; if (!(r.b >= h)) { r.b = h; fresh.best = r.w > 1; } } else { const c = pct(enemyLeft(f)); if (!(r.c <= c)) { fresh.best = !!r.c; r.c = c; } fresh.left = c; }
      if (win && !was) { s.won[id] = 1; s.page = undefined; if (offer(s).length) s.owe = 1; const b = rowOf(STEPS[i].row).find(k => STEPS[k].boss); if (!STEPS[i].boss && beaten(s, STEPS[i].row) === 3 && !won(s, b)) fresh.boss = b; if (!all0 && all(s)) { fresh.all = true; s.done = (s.done || 0) + 1; } }
    },
  };
  root.SSAdventure = A; if (typeof module !== 'undefined') { module.exports = A; return; }

  const K = root.Kit, { S, Art } = K, GAMES = K.collect; K.collect = null;
  const choose = s => `<h3>Choose one to keep</h3><div class="opts">${offer(s).map(k => `<button data-go="take" data-v="${k}">${UPS[k].name}${s.ups[k] ? ' ' + (s.ups[k] + 1) : ''}<small>${UPS[k].note}</small></button>`).join('')}</div>`;
  A.result = (s, i, win, r, clock) => {
    if (win) r.title = { rampage: 'All wrecked!', showdown: 'Scrapped!', titan: 'Titan down!' }[STEPS[i].game]; const F = fresh || {}, q = record(s, i) || {};
    const tally = `<div class="tally">${(r.tally || []).map(([n, v]) => `<div><b>${v}</b>${n}</div>`).join('')}<div><b>${clock}</b>time</div></div>`, box = h => `<div class="pop"><div class="box">${h}</div></div>`, n = next(s), go = n >= 0 ? `<button class="go" data-go="fight" data-v="${n}">Next: ${STEPS[n].name}</button>` : '';
    if (!win) return box(`<h2>${r.title}</h2>${F.left ? `<p><b>${STEPS[i].game === 'rampage' ? `${F.left}% of them were left` : `He had ${F.left}% left`}${F.best ? '. Your closest yet!' : ''}</b></p>` : ''}${r.lines.map(t => `<p>${t}</p>`).join('')}${tally}<div class="row"><button class="go" data-go="fight">Rematch</button><button data-go="title">Map</button></div>${s.streak >= 3 && K.lower(s.level) ? `<button data-go="easier">Try ${K.LEVELS[K.lower(s.level)].name}, it is slower</button>` : ''}`);
    if (F.all) return box(`<h2>You beat them all!</h2><p>Every crew, every rival, every giant and all eight bosses. Rustjaw is the champion.</p>${tally}<div class="row"><button class="go" data-go="title">See the map</button></div>`);
    const news = F.boss !== undefined ? `<p class="unlock"><b>Boss unlocked: ${STEPS[F.boss].name}!</b></p>` : F.best ? `<p><b>Your best win yet: ${q.b}% health left</b></p>` : '';
    if (s.owe) return box(`<h2>${r.title}</h2>${news}${tally}${choose(s)}`);
    return box(`<h2>${r.title}</h2>${news}${tally}<div class="row">${go}<button data-go="fight">Again</button><button data-go="title">Map</button></div>`);
  };
  const SKULL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2C6.5 2 3 5.7 3 10.4c0 2.7 1.2 4.6 3 5.9V20h3v-2h1.6v2h2.8v-2H15v2h3v-3.7c1.8-1.3 3-3.2 3-5.9C21 5.7 17.5 2 12 2ZM6 10.8a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0ZM13.4 10.8a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0Z"/></svg>';
  /* His record on a card, in as few words as possible. */
  const status = (s, i) => { const r = record(s, i); if (!r) return won(s, i) ? 'Beaten before' : 'Not tried yet'; const t = `${r.t} ${r.t === 1 ? 'try' : 'tries'}, ${r.w} ${r.w === 1 ? 'win' : 'wins'}`; return `${t}<br>${r.w ? `Best: won with ${r.b}% health` : STEPS[i].game === 'rampage' ? `Closest: ${r.c}% of them left` : `Closest: he had ${r.c}% left`}`; };
  A.map = (s, { sounds, seg, LEVELS }) => {
    if (s.owe) return `<div class="pop"><div class="box"><h2>You won!</h2>${choose(s)}</div></div>`;
    const n = next(s), page = s.page === undefined ? (n < 0 ? 0 : Math.floor(STEPS[n].row / 3)) : s.page, done = all(s), chips = Object.keys(s.ups).map(k => `<span>${UPS[k].name}${s.ups[k] > 1 ? ' ' + s.ups[k] : ''}</span>`).join('');
    return `<div class="sheet adv"><header><h2>${done ? 'Champion!' : 'Scrapasaurs'}</h2><div class="row">${seg('page', [['0', 'Part 1'], ['1', 'Part 2'], ['2', 'Sea and sky']], String(page))}${seg('level', Object.entries(LEVELS).map(([k, l]) => [k, l.name]), s.level)}<a class="btn" href="versions/index.html">Practice</a></div></header>
      <div class="path${page === 2 ? ' two' : ''}">${STEPS.map((q, i) => { if (Math.floor(q.row / 3) !== page) return ''; const o = isOpen(s, i), h = hard(s, i), b = beaten(s, q.row); return `<button class="${i === n ? 'now' : won(s, i) ? 'won' : ''}${q.boss ? ' boss' : ''}" ${o ? `data-go="fight" data-v="${i}"` : 'disabled'} aria-label="${o ? `${q.name}, difficulty ${h} of 10` : `Locked boss, ${b} of 3 beaten`}"><canvas width="560" height="250" data-i="${i}"></canvas><em class="hard" style="--h:${o ? [130, 122, 105, 85, 62, 46, 34, 22, 10, 0][h - 1] : 0}">${SKULL}${h}</em><b>${o ? q.name : 'Boss'}</b><small>${o ? status(s, i) : `Locked. Beat all 3 in this row<br>${b} of 3 done`}</small></button>`; }).join('')}</div>
      <footer>${chips ? `<div class="have">${chips}</div>` : `<p>${SKULL}1 is easy, 10 is brutal. A first win earns an upgrade.</p>`}<div class="row snd">${sounds()}</div>${done ? '<button data-go="over">Start over</button>' : `<button class="go" data-go="fight" data-v="${n}">${Object.keys(s.won).length ? 'Next fight' : 'Start'}</button>`}</footer></div>`;
  };
  /* Little pictures on the map: a crowd, one rival, or a giant's face. */
  A.paint = (el, s) => el.querySelectorAll('canvas[data-i]').forEach(c => {
    const dpr = Math.min(2, root.devicePixelRatio || 1); c.width = Math.max(50, c.clientWidth * dpr); c.height = Math.max(30, c.clientHeight * dpr); const x = c.getContext('2d'), k0 = c.height / 250, w = c.width / k0; x.scale(k0, k0); // drawn to fit the card, whatever its shape
    const i = +c.dataset.i, q = STEPS[i], g = GAMES.find(a => a.id === q.game), who = ['spike', 'grape', 'boss', 'bill', 'jet', 'tri', 'reef', 'clouds'][q.row], p = g.sky[q.boss || (q.row > 5 && q.game === 'showdown') ? q.stage : who], lock = !isOpen(s, i), art = { spike: 'trike', grape: 'spino' }[who] || who;
    const sky = x.createLinearGradient(0, 0, 0, 215); sky.addColorStop(0, lock ? '#77858A' : p.sky); sky.addColorStop(1, lock ? '#93A0A4' : p.glow); x.fillStyle = sky; x.fillRect(0, 0, w, 250);
    const put = (a, px, z, dir, pal, low) => { const b = Art.make(a); if (pal) b.pal = Object.assign({}, b.pal, pal); Art.animate(b, Art.idlePose(b, i * 1.7 + px, 0.5), 999, 1); x.save(); x.translate(px, 214 + (low || 0)); x.scale(dir * z, z); Art.draw(x, b, { dark: lock }); x.restore(); };
    if (q.game === 'rampage') { const cs = [['#7DB93B', '#55872A', '#C6E88F'], ['#C2458E', '#8B2C66', '#F0A3CF'], ['#E9A92F', '#B87D18', '#FFE19A']]; if (q.row >= 3) { const pics = GAMES.find(a => a.id === 'rampage').pics(), ks = { bill: ['mole', 'stack', 'turtle', 'roller'], jet: ['bat', 'hop', 'medic', 'magnet'], tri: ['snake', 'gold', 'roller', 'stack', 'hop'], reef: ['finny', 'squirt', 'shelly'], clouds: ['flit', 'glider', 'egger'] }[who]; for (let k = 0; k < Math.round(w / 125); k++) { const q = pics[ks[k % ks.length]].walk[k % 4]; x.save(); x.translate(70 + k * 125, 214 - ({ bat: 60, flit: 50, glider: 66, egger: 44 }[ks[k % ks.length]] || 0)); x.scale(-0.72, 0.72); if (lock) x.globalAlpha = 0.3; x.drawImage(q.c, -q.w / 2, 14 - q.h, q.w, q.h); x.restore(); } } else for (let k = 0; k < Math.round(w / 92); k++) put('rex', 60 + k * 92, 0.46, -1, { A: cs[k % 3][0], B: cs[k % 3][1], L: cs[k % 3][2] }); }
    else if (q.row > 5) put(q.stage, w / 2 + { nell: 20, fin: 0, maw: 10, beaky: 10, stilts: 10, thunder: 10 }[q.stage], { nell: 0.39, fin: 0.66, maw: 0.47, beaky: 0.56, stilts: 0.35, thunder: 0.36 }[q.stage], -1);
    else if (q.boss) put(q.stage, w / 2 + { steg: 30, raptor: 20, digger: -30, drill: -10, blimp: 20, king: -10 }[q.stage], { steg: 0.62, raptor: 0.56, digger: 0.36, drill: 0.62, blimp: 0.4, king: 0.4 }[q.stage], -1);
    else if (q.game === 'showdown') put(art, w / 2 + (who === 'boss' ? 20 : 0), { spike: 0.8, grape: 0.62, boss: 0.33, bill: 0.78, jet: 0.42, tri: 0.42 }[who], -1);
    else put(art, w / 2 + { spike: 120, grape: 110, boss: 100, bill: 130, jet: 110, tri: 90 }[who], { spike: 1.5, grape: 1.3, boss: 0.72, bill: 1.35, jet: 0.8, tri: 0.85 }[who], -1, null, { spike: 130, grape: 215, boss: 270, bill: 60, jet: 150, tri: 190 }[who]); // a giant is too big for the picture
    x.fillStyle = lock ? '#5F6B70' : p.floor; x.fillRect(0, 215, w, 35); x.fillStyle = K.INK; x.fillRect(0, 211, w, 6); if (q.row === 6 && !lock) { x.fillStyle = 'rgba(90,190,225,.55)'; x.beginPath(); x.moveTo(0, 250); for (let a = 0; a <= w + 20; a += 20) x.lineTo(a, 196 + Math.sin(a * 0.045 + i) * 5); x.lineTo(w + 20, 250); x.fill(); }
  });
  A.drawTitle = dt => { S.camera(1500, 1500, dt, true); S.begin('spike', 520, false, K.time, dt); S.end(dt); };
  K.run(GAMES, A);
})(typeof window !== 'undefined' ? window : globalThis);
