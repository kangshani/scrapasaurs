/* The Adventure: nine fights in one journey. Each rival comes three ways:
   first his crew (Rampage), then himself (Showdown), then as a giant (Titan).
   After each win he keeps one upgrade, and it works in every kind of fight. */
(function (root) {
  const STEPS = [
    { game: 'rampage', stage: 'yard', name: 'Spike\'s crew', intro: 'Smash through his crew!', foe: 1.05 },
    { game: 'showdown', stage: 'spike', name: 'Sergeant Spike', intro: 'Now Spike himself!', foe: 1.09 },
    { game: 'titan', stage: 'spike', name: 'Mega Spike', intro: 'He rebuilt himself. HUGE!', foe: 1.11 },
    { game: 'rampage', stage: 'night', name: 'Grape\'s crew', intro: 'Grape\'s crew strikes at night!', foe: 1.3 },
    { game: 'showdown', stage: 'grape', name: 'Grape Crusher', intro: 'Grape is fast. Watch closely!', foe: 1.3 },
    { game: 'titan', stage: 'grape', name: 'Mega Grape', intro: 'Now he is a giant too!', foe: 1.54 },
    { game: 'rampage', stage: 'forge', name: 'The boss\'s crew', intro: 'Break into the forge!', foe: 1.06 },
    { game: 'showdown', stage: 'boss', name: 'Cranosaurus Rex', intro: 'The boss has three lives!', foe: 1.42 },
    { game: 'titan', stage: 'boss', name: 'Titan Rex', intro: 'The last giant. Tear him apart!', foe: 1.82 },
  ];
  /* Each upgrade can be taken twice. What it adds each time: */
  const UPS = {
    plates: { name: 'Thick plates', note: 'More health', add: { hp: 0.15 } },
    teeth: { name: 'Sharp teeth', note: 'Hit harder', add: { dmg: 0.12 } },
    repair: { name: 'Repair crew', note: 'Heal more at big moments', add: { heal: 0.6 } },
    shield: { name: 'Wide shield', note: 'Perfect blocks are easier', add: { guard: 0.03 } },
    roll: { name: 'Slick roll', note: 'Dodges protect you longer', add: { roll: 0.04 } },
    start: { name: 'Head start', note: 'Start each fight with a boost', add: { start: 1 } },
  };
  const mods = ups => { const m = { hp: 1, dmg: 1, heal: 1, guard: 0, roll: 0, start: 0 }; for (const k in ups) for (const a in UPS[k].add) m[a] += UPS[k].add[a] * ups[k]; return m; };
  /* foe: rivals hit harder as he collects upgrades (much less so on Rookie). */
  const level = (l, save, i) => Object.assign({}, l, { up: Object.assign(mods(save.ups), { foe: 1 + (STEPS[i].foe - 1) * (l.dmg < 1 ? 0.3 : 1) }) });
  /* Three different upgrades to choose from; the same three if he comes back later. */
  const offer = save => { const list = Object.keys(UPS).filter(k => (save.ups[k] || 0) < 2), out = []; let n = save.step * 5 + 1; while (out.length < 3 && list.length) { out.push(list.splice(n % list.length, 1)[0]); n += 3; } return out; };
  const A = { id: 'adventure', steps: STEPS, UPS, mods, level, offer,
    fill(s) { if (!s.lessons) s.lessons = {}; if (!s.shown) s.shown = {}; if (!s.ups) s.ups = {}; if (!s.step) s.step = 0; },
    take(s, v) { if (s.owe) { if (UPS[v]) s.ups[v] = (s.ups[v] || 0) + 1; s.owe = 0; } return s.step < STEPS.length ? s.step : null; },
    over(s) { s.step = 0; s.ups = {}; s.owe = 0; s.done = (s.done || 0); },
  };
  root.SSAdventure = A; if (typeof module !== 'undefined') { module.exports = A; return; }

  const K = root.Kit, { S, Art } = K, GAMES = K.collect; K.collect = null;
  const choose = s => `<h3>Choose one to keep</h3><div class="opts">${offer(s).map(k => `<button data-go="take" data-v="${k}">${UPS[k].name}${s.ups[k] ? ' 2' : ''}<small>${UPS[k].note}</small></button>`).join('')}</div>`;
  A.result = (s, i, win, r, clock) => {
    if (win) r.title = { rampage: 'All wrecked!', showdown: 'Scrapped!', titan: 'Titan down!' }[STEPS[i].game];
    const tally = `<div class="tally">${(r.tally || []).map(([n, v]) => `<div><b>${v}</b>${n}</div>`).join('')}<div><b>${clock}</b>time</div></div>`, box = h => `<div class="pop"><div class="box">${h}</div></div>`;
    if (!win) return box(`<h2>${r.title}</h2>${r.lines.map(t => `<p>${t}</p>`).join('')}${tally}<div class="row"><button class="go" data-go="fight">Rematch</button><button data-go="title">Map</button></div>${s.streak >= 3 && s.level !== 'rookie' ? '<button data-go="easier">Try Rookie, it is slower</button>' : ''}`);
    if (i < s.step) return box(`<h2>${r.title}</h2>${tally}<div class="row">${s.step < STEPS.length ? `<button class="go" data-go="fight" data-v="${s.step}">Next: ${STEPS[s.step].name}</button>` : ''}<button data-go="fight">Again</button><button data-go="title">Map</button></div>`);
    s.step = i + 1; if (s.step >= STEPS.length) { s.done = (s.done || 0) + 1; return box(`<h2>You beat them all!</h2><p>Three crews, three rivals and three giants. Rustjaw is the champion.</p>${tally}<div class="row"><button class="go" data-go="title">See the map</button></div>`); }
    s.owe = 1; return box(`<h2>${r.title}</h2>${tally}${choose(s)}`);
  };
  A.map = (s, { sounds, seg, LEVELS }) => {
    if (s.owe) return `<div class="pop"><div class="box"><h2>You won!</h2>${choose(s)}</div></div>`;
    const done = s.step >= STEPS.length, chips = Object.keys(s.ups).map(k => `<span>${UPS[k].name}${s.ups[k] > 1 ? ' 2' : ''}</span>`).join('');
    return `<div class="sheet adv"><header><h2>${done ? 'Champion!' : 'Scrap Adventure'}</h2><div class="row">${seg('level', Object.entries(LEVELS).map(([k, l]) => [k, l.name]), s.level)}${sounds()}<a class="btn" href="../">Other versions</a></div></header>
      <div class="path">${STEPS.map((q, i) => { const now = i === s.step, open = i <= s.step; return `<button class="${now ? 'now' : i < s.step ? 'won' : ''}" ${open ? `data-go="fight" data-v="${i}"` : 'disabled'} aria-label="${open ? q.name : 'Locked fight'}"><canvas width="560" height="250" data-i="${i}"></canvas><b>${open ? q.name : '?'}</b></button>`; }).join('')}</div>
      <footer>${chips ? `<div class="have">${chips}</div>` : `<p>${s.step ? '' : 'Win a fight to earn an upgrade.'}</p>`}${done ? '<button data-go="over">Start over</button>' : `<button class="go" data-go="fight" data-v="${s.step}">${s.step ? 'Next fight' : 'Start'}</button>`}</footer></div>`;
  };
  /* Little pictures on the map: a crowd, one rival, or a giant's face. */
  A.paint = (el, s) => el.querySelectorAll('canvas[data-i]').forEach(c => {
    const dpr = Math.min(2, root.devicePixelRatio || 1); c.width = Math.max(50, c.clientWidth * dpr); c.height = Math.max(30, c.clientHeight * dpr); const x = c.getContext('2d'), k0 = c.height / 250, w = c.width / k0; x.scale(k0, k0); // drawn to fit the card, whatever its shape
    const i = +c.dataset.i, q = STEPS[i], g = GAMES.find(a => a.id === q.game), who = ['spike', 'grape', 'boss'][Math.floor(i / 3)], p = g.sky[who], lock = i > s.step, art = { spike: 'trike', grape: 'spino', boss: 'boss' }[who];
    const sky = x.createLinearGradient(0, 0, 0, 215); sky.addColorStop(0, lock ? '#77858A' : p.sky); sky.addColorStop(1, lock ? '#93A0A4' : p.glow); x.fillStyle = sky; x.fillRect(0, 0, w, 250);
    const put = (a, px, z, dir, pal, low) => { const b = Art.make(a); if (pal) b.pal = Object.assign({}, b.pal, pal); Art.animate(b, Art.idlePose(b, i * 1.7 + px, 0.5), 999, 1); x.save(); x.translate(px, 214 + (low || 0)); x.scale(dir * z, z); Art.draw(x, b, { dark: lock }); x.restore(); };
    if (q.game === 'rampage') { const cs = [['#7DB93B', '#55872A', '#C6E88F'], ['#C2458E', '#8B2C66', '#F0A3CF'], ['#E9A92F', '#B87D18', '#FFE19A']]; for (let k = 0; k < Math.round(w / 92); k++) put('rex', 60 + k * 92, 0.46, -1, { A: cs[k % 3][0], B: cs[k % 3][1], L: cs[k % 3][2] }); }
    else if (q.game === 'showdown') put(art, w / 2 + (who === 'boss' ? 20 : 0), { spike: 0.8, grape: 0.62, boss: 0.33 }[who], -1);
    else put(art, w / 2 + { spike: 120, grape: 110, boss: 100 }[who], { spike: 1.5, grape: 1.3, boss: 0.72 }[who], -1, null, { spike: 130, grape: 215, boss: 270 }[who]); // a giant is too big for the picture
    x.fillStyle = lock ? '#5F6B70' : p.floor; x.fillRect(0, 215, w, 35); x.fillStyle = K.INK; x.fillRect(0, 211, w, 6);
  });
  A.drawTitle = dt => { S.camera(1500, 1500, dt, true); S.begin('spike', 520, false, K.time, dt); S.end(dt); };
  K.run(GAMES, A);
})(typeof window !== 'undefined' ? window : globalThis);
