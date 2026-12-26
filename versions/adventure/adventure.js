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
    { id: 'rampage:quarry', row: 3, game: 'rampage', stage: 'quarry', name: 'Bill\'s crew', intro: 'New trouble at the quarry!', foe: 1.8 },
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
  const Gear = root.SSGear || require('../gear.js'), PARTS = Gear.PARTS, SLOTS = Gear.SLOTS;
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
  const level = (l, save, i) => { const up = mods(save.ups), k = l.simple ? 0 : l.dmg < 1 ? 0.3 : 1, q = STEPS[i]; up.foe = 1 + (q.foe - 1) * k; if (q.game !== 'rampage') up.dmg /= 1 + 0.022 * i * k; return Object.assign({}, l, { up: Gear.fit(up, save.gear || {}) }); };
  const count = s => Object.values(s.ups).reduce((a, b) => a + b, 0);
  /* Three different upgrades to choose from; the same three if he comes back later. */
  const offer = save => { const list = Object.keys(UPS).filter(k => (save.ups[k] || 0) < MOST), out = []; let n = count(save) * 5 + 6; while (out.length < 3 && list.length) { out.push(list.splice(n % list.length, 1)[0]); n += 3; } return out; };
  /* ---- the map: what is open, what he has done ---- */
  /* s.won[fight] = the highest level he has won it on. A win counts for that level and every easier one, never for a harder one:
     that decides which bosses are open, what the map suggests next, and what looks beaten. Parts and upgrades are his after a win on any level. */
  const LV = ['kid', 'easy', 'rookie', 'fighter', 'champion'], rank = l => LV.indexOf(l);
  const ever = (s, i) => !!s.won[STEPS[i].id], won = (s, i) => ever(s, i) && rank(s.won[STEPS[i].id]) >= rank(s.level), rowOf = r => STEPS.map((q, i) => i).filter(i => STEPS[i].row === r), beaten = (s, r) => rowOf(r).filter(i => !STEPS[i].boss && won(s, i)).length;
  const isOpen = (s, i) => !STEPS[i].boss || beaten(s, STEPS[i].row) === 3 || won(s, i), all = s => STEPS.every((q, i) => won(s, i));
  /* How hard a fight is, 1 to 10. The simulator let a pretend child play every fight on every level with 0, 8, 16 and 24 upgrades,
     and counted how many times over the fight would use up his health (see difficulty.js and rate.js). */
  const hard = (s, i, lv) => { const T = root.SSDifficulty || (typeof require === 'function' ? require('./difficulty.js') : null), a = T && T[lv || s.level] && T[lv || s.level][i]; if (!a) return 5; const u = Math.min(24, count(s)) / 8, n = Math.min(2, Math.floor(u)), d = a[n] + (a[n + 1] - a[n]) * (u - n); return Math.max(1, Math.min(10, Math.round(1 + 9 * (1 - Math.exp(-0.9 * Math.pow(d, 0.75)))))); };
  /* The fight to suggest: the easiest one that is open and not yet won. */
  const next = s => { let best = -1; STEPS.forEach((q, i) => { if (isOpen(s, i) && !won(s, i) && (best < 0 || hard(s, i) < hard(s, best))) best = i; }); return best; };
  /* His best record: the hardest level he has finished this fight on, whatever happened there. Within a level a win beats a loss, then health decides. */
  const record = (s, i) => { for (let k = LV.length - 1; k >= 0; k--) { const r = (s.rec[LV[k]] || {})[STEPS[i].id]; if (r && r.t > 0) return Object.assign({ lv: LV[k] }, r); } return null; };
  /* For wins from before the level was written down: the hardest level found in the records or the play log, else the easiest. */
  const levelOf = (s, id) => { const seen = LV.filter(l => s.rec[l] && s.rec[l][id] && s.rec[l][id].w > 0); try { for (const q of JSON.parse(root.localStorage.getItem('scrapasaurs.log')) || []) if (q && q.end === 'win' && `${q.game}:${q.fight}` === id && LV.includes(q.level)) seen.push(q.level); } catch (e) {} return seen.sort((a, b) => rank(b) - rank(a))[0] || 'kid'; };
  /* How much of the enemy is left, 0 to 1. */
  const enemyLeft = f => { if (f.over === 'win') return 0; const r = f.r; if (!r) return 1 - f.killed / f.total; if (r.parts) return r.order.reduce((a, k) => a + (r.parts[k].gone ? 0 : r.parts[k].hp / r.parts[k].max), 0) / r.order.length; return (Math.max(0, r.lives - 1) + r.core / r.max) / r.d.lives; };
  /* ---- the Workshop: what he has won, and what Rustjaw wears ---- */
  const ALL = typeof location !== 'undefined' && new URLSearchParams(location.search).has('parts'); // index.html?parts opens every part, to try them all
  const bossOf = k => STEPS.findIndex(q => q.boss && q.stage === PARTS[k].from), own = (s, k) => !PARTS[k].from || ALL || ever(s, bossOf(k)), unseen = s => Object.keys(PARTS).filter(k => PARTS[k].from && own(s, k) && !s.seen[k]);
  let fresh = null; // what the last fight changed, for the result screen
  const A = { id: 'adventure', steps: STEPS, UPS, mods, level, offer, count, own, isOpen, won, ever, record, LV, all, hard, next, enemyLeft,
    fill(s) {
      for (const k of ['lessons', 'shown', 'ups', 'rec', 'won', 'gear', 'seen']) if (!s[k] || typeof s[k] !== 'object') { if (k === 'won') { s.won = {}; const n = Math.max(0, Math.min(18, Math.floor(+s.step) || 0)); /* from the old map, where the fights came one by one */ for (let i = 0; i < n; i++) s.won[STEPS[Math.floor(i / 3) * 4 + i % 3].id] = 1; } else s[k] = {}; }
      delete s.step; for (const k in s.ups) if (!UPS[k] || !(s.ups[k] > 0)) delete s.ups[k]; else s.ups[k] = Math.min(MOST, Math.floor(s.ups[k])); for (const k in s.rec) if (!s.rec[k] || typeof s.rec[k] !== 'object') delete s.rec[k];
      for (const id in s.won) if (!STEPS.some(q => q.id === id) || !s.won[id]) delete s.won[id]; else if (!LV.includes(s.won[id])) s.won[id] = levelOf(s, id);
      for (const k in SLOTS) { const g = s.gear[k]; if (!PARTS[g] || PARTS[g].slot !== k || !own(s, g)) s.gear[k] = SLOTS[k][1]; }
      if (s.owe && !offer(s).length) s.owe = 0; if (![0, 1, 2].includes(s.page)) s.page = undefined;
    },
    take(s, v) { if (s.owe) { if (UPS[v] && offer(s).includes(v)) s.ups[v] = (s.ups[v] || 0) + 1; s.owe = 0; } if (fresh && fresh.part) { A.shop(s, fresh.part); fresh.part = null; } return null; }, // then back to the map, to pick the next fight
    over(s) { s.won = {}; s.page = undefined; s.ups = {}; s.owe = 0; s.gear = {}; s.seen = {}; A.fill(s); },
    /* The moment a fight ends: write it down, so nothing is lost if he closes the game. */
    note(s, i, f) {
      const id = STEPS[i].id, win = f.over === 'win', all0 = all(s), was = ever(s, i), b = rowOf(STEPS[i].row).find(k => STEPS[k].boss), open0 = isOpen(s, b), top = record(s, i), high = !top || rank(s.level) >= rank(top.lv), L = s.rec[s.level] = s.rec[s.level] || {}, r = L[id] = Object.assign({ t: 0, w: 0 }, L[id]), pct = v => Math.max(1, Math.min(100, Math.round(v * 100)));
      r.t++; fresh = { first: win && !was, best: false }; if (win) { const h = pct(f.p.hp / f.p.max); r.w++; if (!(r.b >= h)) { r.b = h; fresh.best = high && !!top; } } else { const c = pct(enemyLeft(f)); if (!(r.c <= c)) { fresh.best = high && !r.w && !!r.c; r.c = c; } fresh.left = c; }
      if (win && !won(s, i)) { s.won[id] = s.level; s.page = undefined; if (!open0 && isOpen(s, b)) fresh.boss = b; if (!all0 && all(s)) { fresh.all = true; s.done = (s.done || 0) + 1; } }
      if (win && !was) { if (offer(s).length) s.owe = 1; fresh.part = STEPS[i].boss && !ALL ? Object.keys(PARTS).find(k => PARTS[k].from === STEPS[i].stage) : null; }
    },
  };
  root.SSAdventure = A; if (typeof module !== 'undefined') { module.exports = A; return; }

  const K = root.Kit, { S, Art } = K, GAMES = K.collect; K.collect = null;
  const on = l => `on ${K.LEVELS[l].name}`, harder = s => LV[rank(s.level) + 1];
  const choose = s => `<h3>Choose one to keep</h3><div class="opts">${offer(s).map(k => `<button data-go="take" data-v="${k}">${UPS[k].name}${s.ups[k] ? ' ' + (s.ups[k] + 1) : ''}<small>${UPS[k].note}</small></button>`).join('')}</div>`;
  A.result = (s, i, win, r, clock) => {
    if (win) r.title = { rampage: 'All wrecked!', showdown: 'Scrapped!', titan: 'Titan down!' }[STEPS[i].game]; const F = fresh || {}, q = record(s, i) || {};
    const tally = `<div class="tally">${(r.tally || []).map(([n, v]) => `<div><b>${v}</b>${n}</div>`).join('')}<div><b>${clock}</b>time</div></div>`, box = h => `<div class="pop"><div class="box">${h}</div></div>`, n = next(s), go = n >= 0 ? `<button class="go" data-go="fight" data-v="${n}">Next: ${STEPS[n].name}</button>` : '';
    if (!win) return box(`<h2>${r.title}</h2>${F.left ? `<p><b>${STEPS[i].game === 'rampage' ? `${F.left}% of them were left` : `He had ${F.left}% left`}${F.best ? '. Your closest yet!' : ''}</b></p>` : ''}${r.lines.map(t => `<p>${t}</p>`).join('')}${tally}<div class="row"><button class="go" data-go="fight">Rematch</button><button data-go="title">Map</button></div>${s.streak >= 3 && K.lower(s.level) ? `<button data-go="easier">Try ${K.LEVELS[K.lower(s.level)].name}, it is slower</button>` : ''}`);
    const prize = F.part ? `<p class="unlock"><b>You won his ${PARTS[F.part].name}!</b> ${PARTS[F.part].slot === 'weapon' ? 'A new weapon' : 'A new part'} for the Workshop</p>` : '';
    if (F.all) return box(`<h2>You beat them all ${on(s.level)}!</h2>${prize}<p>Every crew, every rival, every giant and all eight bosses. Rustjaw is the champion.</p>${tally}<div class="row"><button class="go" data-go="title">See the map</button></div>`);
    const news = F.boss !== undefined ? `<p class="unlock"><b>Boss unlocked: ${STEPS[F.boss].name}!</b></p>` : F.best ? `<p><b>Your best win yet: ${q.b}% health left, ${on(s.level)}</b></p>` : prize;
    if (s.owe) return box(`<h2>${r.title}</h2>${news}${tally}${choose(s)}`);
    return box(`<h2>${r.title}</h2>${news}${tally}<div class="row">${go}${F.part ? '<button data-go="shop">Workshop</button>' : ''}<button data-go="fight">Again</button><button data-go="title">Map</button></div>`);
  };
  const SKULL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2C6.5 2 3 5.7 3 10.4c0 2.7 1.2 4.6 3 5.9V20h3v-2h1.6v2h2.8v-2H15v2h3v-3.7c1.8-1.3 3-3.2 3-5.9C21 5.7 17.5 2 12 2ZM6 10.8a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0ZM13.4 10.8a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0Z"/></svg>';
  /* His record on a card, in as few words as possible. */
  const status = (s, i) => { const r = record(s, i), old = s.won[STEPS[i].id]; if (old && (!r || rank(old) > rank(r.lv))) return old === 'kid' ? 'Beaten before' : `${K.LEVELS[old].name}: beaten before`; if (!r) return 'Not tried yet'; const t = `${K.LEVELS[r.lv].name}: ${r.t} ${r.t === 1 ? 'try' : 'tries'}, ${r.w} ${r.w === 1 ? 'win' : 'wins'}`; return `${t}<br>${r.w ? `Best: won with ${r.b}% health` : STEPS[i].game === 'rampage' ? `Closest: ${r.c}% of them left` : `Closest: he had ${r.c}% left`}`; };
  /* A locked boss: what opens him on this level, and his record from an easier one. */
  const locked = (s, i, b) => { const r = record(s, i), old = s.won[STEPS[i].id]; return r || old ? `Beat all 3 ${on(s.level)} (${b} of 3)<br>${r ? `${K.LEVELS[r.lv].name}: ${r.w ? `won with ${r.b}% health` : `he had ${r.c}% left`}` : 'Beaten before'}` : `Beat all 3 ${on(s.level)}<br>${b} of 3 done`; };
  const WS = { on: false, tab: 'weapon', look: null };
  A.shop = (s, v) => { WS.on = v !== 'map'; WS.look = null; WS.demo = null; if (SLOTS[v]) WS.tab = v; else if (PARTS[v]) { WS.tab = PARTS[v].slot; A.wear(s, v); } };
  A.wear = (s, v) => { const q = PARTS[v]; if (!q) return; WS.look = own(s, v) ? null : v; if (!WS.look) { s.gear[q.slot] = v; s.seen[v] = 1; } WS.demo = null; };
  A.demo = v => { if (WS.demo) WS.demo.next.push(v); };
  const worn = s => { const g = Object.assign({}, s.gear); if (WS.look) g[PARTS[WS.look].slot] = WS.look; return g; };
  const bars = q => q.bars ? `<span class="bars">${['Speed', 'Power', 'Reach'].map((n, i) => `<i>${n}<u>${'<b class="on"></b>'.repeat(q.bars[i])}${'<b></b>'.repeat(5 - q.bars[i])}</u></i>`).join('')}</span>` : '';
  const shop = (s, { seg }) => {
    const list = Object.keys(PARTS).filter(k => PARTS[k].slot === WS.tab), fresh1 = unseen(s), q = WS.look && PARTS[WS.look];
    return `<div class="shop"><header><h2>Workshop</h2><div class="row">${seg('shop', Object.keys(SLOTS).map(k => [k, SLOTS[k][0] + (fresh1.some(n => PARTS[n].slot === k) ? ' <em class="new">New</em>' : '')]), WS.tab)}<a class="btn tiny" href="versions/index.html">Practice</a><button class="go" data-go="shop" data-v="map">Map</button></div></header>
      <div class="stand">${WS.tab === 'weapon' ? `<p>${q ? `Beat ${STEPS[bossOf(WS.look)].name} to win it` : 'Try it'}</p><div class="row"><button class="light" data-go="demo" data-v="light">Light</button><button class="heavy" data-go="demo" data-v="heavy">Heavy</button></div>` : q ? `<p>Beat ${STEPS[bossOf(WS.look)].name} to win it</p>` : ''}</div>
      <div class="rack n${list.length}">${list.map(k => { const p = PARTS[k], o = own(s, k), on = s.gear[p.slot] === k; return `<button data-go="gear" data-v="${k}" class="${on ? 'on' : ''}${o ? '' : ' lock'}${WS.look === k ? ' look' : ''}" aria-pressed="${on}"><canvas data-part="${k}"></canvas><span><b>${p.name}${on ? ' <em>On</em>' : fresh1.includes(k) ? ' <em class="new">New</em>' : ''}</b><small>${o ? p.note : `Beat ${STEPS[bossOf(k)].name}`}</small></span>${bars(p)}</button>`; }).join('')}</div></div>`;
  };
  A.map = (s, { sounds, seg, LEVELS }) => {
    if (WS.on && !s.owe) return shop(s, { seg });
    if (s.owe) return `<div class="pop"><div class="box"><h2>You won!</h2>${choose(s)}</div></div>`;
    const n = next(s), page = s.page === undefined ? (n < 0 ? 0 : Math.floor(STEPS[n].row / 3)) : s.page, done = all(s), chips = Object.keys(s.ups).map(k => `<span>${UPS[k].name}${s.ups[k] > 1 ? ' ' + s.ups[k] : ''}</span>`).join('');
    return `<div class="sheet adv"><header><h2>${done ? 'Champion!' : 'Scrapasaurs'}</h2><div class="row">${seg('page', [['0', 'Part 1'], ['1', 'Part 2'], ['2', 'Sea and sky']], String(page))}${seg('level', Object.entries(LEVELS).map(([k, l]) => [k, l.name]), s.level)}<button class="toshop" data-go="shop">Workshop${unseen(s).length ? ' <em class="new">New</em>' : ''}</button></div></header>
      <div class="path${page === 2 ? ' two' : ''}">${STEPS.map((q, i) => { if (Math.floor(q.row / 3) !== page) return ''; const o = isOpen(s, i), h = hard(s, i), b = beaten(s, q.row); return `<button class="${i === n ? 'now' : won(s, i) ? 'won' : ''}${q.boss ? ' boss' : ''}" ${o ? `data-go="fight" data-v="${i}"` : 'disabled'} aria-label="${o ? `${q.name}, difficulty ${h} of 10` : `Locked boss, ${b} of 3 beaten`}"><canvas width="560" height="250" data-i="${i}"></canvas><em class="hard" style="--h:${o ? [130, 122, 105, 85, 62, 46, 34, 22, 10, 0][h - 1] : 0}">${SKULL}${h}</em><b>${o || ever(s, i) || record(s, i) ? q.name : 'Boss'}</b><small>${o ? status(s, i) : locked(s, i, b)}</small></button>`; }).join('')}</div>
      <footer>${chips ? `<div class="have">${chips}</div>` : `<p>${SKULL}1 is easy, 10 is brutal. A first win earns an upgrade.</p>`}<div class="row snd"><a class="btn" href="versions/index.html">Practice</a>${sounds()}</div>${done ? `<button data-go="over">Start over</button>${harder(s) ? `<button class="go" data-go="level" data-v="${harder(s)}">Try ${K.LEVELS[harder(s)].name}</button>` : ''}` : `<button class="go" data-go="fight" data-v="${n}">${Object.keys(s.won).length ? 'Next fight' : 'Start'}</button>`}</footer></div>`;
  };
  /* Little pictures on the map: a crowd, one rival, or a giant's face. */
  A.paint = (el, s) => { cards(el, s); el.querySelectorAll('canvas[data-part]').forEach(c => {
    const k = c.dataset.part, q = PARTS[k], dpr = Math.min(2, root.devicePixelRatio || 1), h = Math.max(40, c.clientHeight), w = Math.max(50, c.clientWidth); c.width = w * dpr; c.height = h * dpr; const x = c.getContext('2d'), m = { weapon: q.slot === 'weapon' ? k : 'jaws', legs: k, boiler: k }, f = { m, w: Gear.weapon(m), p: { state: 'idle', t: 0, walk: 0, dir: 1, combo: 0 } }, g = Art.make('rex', SSGearShow.equip(m)), pose = Art.poseFor(g, 'p', f, 1)[0]; if (k === 'hammer') pose.arm = -52; if (k === 'drill') pose.arm = -6; Art.animate(g, pose, 999, 1);
    const [cx, cy, wide] = { weapon: [k === 'hammer' ? 150 : 110, k === 'hammer' ? -215 : k === 'anchor' ? -120 : -185, k === 'hammer' ? 330 : 360], legs: [10, -75, 300], boiler: [-70, -190, 270] }[q.slot], z = Math.min(w / wide, h / (wide * 0.72)) * dpr; x.translate(c.width / 2, c.height / 2); x.scale(z, z); x.translate(-cx, -cy); const dark = !own(s, k); Art.draw(x, g, { dark }); if (k === 'anchor') SSGearShow.extra(x, g, f, 1, false), SSGearShow.extra(x, g, f, 1, true);
  }); };
  const cards = (el, s) => el.querySelectorAll('canvas[data-i]').forEach(c => {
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
  /* Rustjaw on the stand: he shows his Light and Heavy on three barrels, so he can see how far each weapon reaches. */
  const AT = [235, 355, 475];
  function stand(dt, s) {
    const m = worn(s), tall = innerHeight > innerWidth, X = 1500, wide = tall ? 1250 : 2050; let d = WS.demo;
    if (!d) { const mm = Gear.fit({}, m); d = WS.demo = { f: K.f = { m: mm, w: Gear.weapon(mm), t: 0, over: null, p: { x: X, dir: 1, state: 'idle', t: 0, walk: 0, combo: 0, size: 1, link: 0, hp: 1, max: 1, s: { atkTime: 1, heavy: { wind: 0.3, act: 0.1, rec: 0.36 } } } }, g: Art.make('rex', SSGearShow.equip(m)), next: WS.tab === 'weapon' ? ['wait', 'light', 'light', 'wait', 'heavy'] : ['walk'], barrel: AT.map(() => ({ y: 0, v: 0, r: 0 })), n: 0 }; }
    K.f = d.f; const f = d.f, p = f.p; p.t += dt;
    if (p.state === 'idle' || (p.state === 'light' && p.done && p.t > p.sw.lock + 0.1)) { const k = d.next.length && (p.state === 'light' || p.t > 0.15) ? d.next.shift() : null; if (k === 'wait') p.t = -0.35; else if (k === 'walk') { p.walk = 330; p.t = -1.6; } else if (k) { p.walk = 0; const heavy = k === 'heavy'; p.combo = heavy ? 0 : d.n++ % 2; p.sw = Gear.swing(f.w, heavy, null, heavy ? { w: 0.32, r: 0.36, lock: 9 } : { w: 0.1, r: 0.32, lock: 0.1 }); p.sw.px = (heavy ? 330 : 300) * p.sw.reach; p.heavyAt = p.sw.w; p.state = k; p.t = 0; p.k = 0; p.done = false; const e = { type: heavy ? 'heavy' : 'swing', n: p.combo }; if (!SSGearShow.event(e, f)) K.play(heavy ? 'heavyUp' : 'light' + (p.combo + 1)); } else if (p.walk && p.t > 0) p.walk = 0; }
    if (p.sw && ['light', 'heavy'].includes(p.state)) {
      while (p.k < p.sw.n && p.t >= p.sw.w + p.k * p.sw.gap) { const i = p.k++, b = p.sw.px, heavy = p.state === 'heavy'; if (p.k >= p.sw.n) p.done = true; SSGearShow.event({ type: 'blade', heavy, i, b }, f); let hit = false; AT.forEach((a, j) => { if (a - 45 > b) return; hit = true; const q = d.barrel[j], tip = f.w.tip && a > b * 0.72 ? f.w.tip : 1, n = Math.round((heavy ? 30 : 10) * p.sw.d * tip); q.v = 380 + n * 9; q.s = (j % 2 ? 1 : -1) * 5; S.burst(X + a - 30, -80, 70 + n, '#FFFFFF'); K.word(n, X + a, -190 - i * 34, tip > 1 ? '#FFFFFF' : '#FFE27A', 0.8 + Math.min(0.9, n / 50)); }); if (hit) { K.play(heavy && f.w.H.n < 2 ? 'hit3' : 'hit1', { rate: 1 + i * 0.1 }); S.kick(heavy ? 9 : 4); } }
      if (p.t > p.sw.end) { p.state = 'idle'; p.t = 0; }
    }
    S.floorAt = tall ? 0.4 : innerHeight < 500 ? 0.7 : 0.62; S.camera(tall ? X + 160 : X + wide * 0.275, wide, dt, true); S.begin('spike', 460, false, K.time, dt); K.drawFx(dt, dt, true); const c = K.ctx;
    AT.forEach((a, j) => { const q = d.barrel[j]; q.v -= 2600 * dt; q.y = Math.max(0, q.y + q.v * dt); if (!q.y) { q.v = 0; q.r *= Math.exp(-14 * dt); } else q.r += (q.s || 0) * dt; c.save(); c.translate(X + a, -q.y - 55); c.rotate(q.r); c.lineWidth = 7; c.strokeStyle = K.INK; c.fillStyle = ['#D2452F', '#E9A92F', '#1F8A8C'][j]; c.beginPath(); c.rect(-38, -55, 76, 110); c.fill(); c.stroke(); c.fillStyle = '#C9D3D7'; for (const y of [-38, 24]) { c.beginPath(); c.rect(-42, y, 84, 14); c.fill(); c.stroke(); } c.restore(); });
    const o = Art.poseFor(d.g, 'p', f, K.time); Art.animate(d.g, o[0], o[1], dt); K.bot(d.g, p.x, 0, 1, {}); K.drawFx(dt, dt, false); S.end(dt);
  }
  A.drawTitle = (dt, s) => { if (WS.on && s && !s.owe) return stand(dt, s); S.floorAt = 0; S.camera(1500, 1500, dt, true); S.begin('spike', 520, false, K.time, dt); S.end(dt); };
  K.run(GAMES, A);
})(typeof window !== 'undefined' ? window : globalThis);
