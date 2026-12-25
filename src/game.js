/* Screens, input and the main loop. */
(function (root) {
  const D = root.SSData, C = root.SSCore, Art = root.SSArt, S = root.SSScene, Snd = root.SSSound, Guide = root.SSGuide, ctx = S.ctx;
  const $ = id => document.getElementById(id), KEY = 'scrapasaurs.v1';

  /* ---- saved progress ---- */
  const fresh = () => ({ robot: 'rex', robots: ['rex'], owned: [], equip: { rex: {}, trike: {} }, beaten: [], level: 'fighter', seen: {}, taught: {}, streak: 0, log: [], sound: true, music: true, gotChips: ['smash'], chips: ['smash'] });
  let save = fresh();
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  if (!save.owned.includes('fire')) save.owned.push('fire'); // Fire is one of the five buttons, so he has it from the start
  // Older saves kept the fireball in the head slot; it is now a ranged attack.
  for (const e of Object.values(save.equip)) if (e && e.head) { if (D.PARTS[e.head]) e.ranged = e.head; delete e.head; }
  const store = () => {
    if (demo) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  let tune = {}; try { tune = JSON.parse(localStorage.getItem('scrapasaurs.tune')) || {}; } catch (e) {}
  Snd.on = save.sound; Snd.musicOn = save.music;

  /* ---- input ---- */
  const held = {}, tapped = {}, KEYS = { ArrowLeft: 'left', ArrowRight: 'right', KeyA: 'light', KeyQ: 'heavy', KeyS: 'block', KeyD: 'dodge', Space: 'dodge', KeyF: 'ranged', KeyW: 'heal' };
  let touch = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');
  const fighting = () => mode === 'fight' && !paused;
  addEventListener('keydown', e => {
    Snd.init();
    if (e.code === 'Escape' && mode === 'fight') { e.preventDefault(); paused ? resume() : pause(); return; }
    if (fighting()) { const k = KEYS[e.code]; if (k) { e.preventDefault(); if (!e.repeat) tapped[k] = true; held[k] = true; if (touch && !e.repeat) { touch = false; layout(); } } return; }
    if (e.code.startsWith('Arrow')) { // arrow keys also walk through menu buttons
      const b = [...$('screen').querySelectorAll('button:not([disabled])')], i = b.indexOf(document.activeElement); if (!b.length) return;
      e.preventDefault(); b[(i + (/Right|Down/.test(e.code) ? 1 : b.length - 1) + (i < 0 && /Right|Down/.test(e.code) ? 0 : 0)) % b.length].focus();
    }
  });
  addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) held[k] = false; });
  const letGo = () => { for (const k in held) held[k] = tapped[k] = false; points.clear(); paintPad(); };
  addEventListener('blur', () => { letGo(); if (fighting()) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && fighting()) pause(); });
  for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());

  /* Touch: each finger owns one control. Sliding between the arrows works. */
  const points = new Map(), padKeys = ['left', 'right', 'light', 'heavy', 'block', 'dodge', 'ranged', 'heal'];
  function keyAt(e, was) {
    if (was === undefined || was === 'left' || was === 'right') {
      const r = $('move').getBoundingClientRect();
      if (was || (e.clientX < r.right + 30 && e.clientY > r.top - 10)) return e.clientX < r.left + r.width / 2 ? 'left' : 'right';
    }
    if (was) return was;
    const b = e.target.closest && e.target.closest('#pad button'); return b ? b.dataset.k : null;
  }
  function paintPad() { const on = new Set(points.values()); for (const k of padKeys) { const el = document.querySelector(`#pad [data-k=${k}]`); if (el) el.classList.toggle('on', on.has(k)); } }
  function sync() { const on = new Set(points.values()); for (const k of padKeys) held[k] = on.has(k); paintPad(); }
  $('pad').addEventListener('pointerdown', down); $('stage').addEventListener('pointerdown', down);
  function down(e) {
    Snd.init(); if (!fighting()) return;
    if (e.pointerType === 'touch' && !touch) { touch = true; layout(); }
    if (!touch) return;
    const k = keyAt(e); if (k) { e.preventDefault(); points.set(e.pointerId, k); tapped[k] = true; sync(); }
  }
  addEventListener('pointermove', e => { const w = points.get(e.pointerId); if (w) { const k = keyAt(e, w); if (k !== w) { points.set(e.pointerId, k); sync(); } } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { Snd.init(); if (points.delete(e.pointerId)) sync(); });
  for (const b of document.querySelectorAll('.acts button')) b.innerHTML = SSIcons.face(b.dataset.k, b.textContent);
  $('pause').onclick = () => pause();

  /* ---- state ---- */
  let mode = 'title', paused = false, f = null, G = {}, time = 0, slow = 1, freeze = 0, endT = 0, last = 0, acc = 0, flash = { p: 0, r: 0 }, trail = { p: 1, r: 1 }, tip = null, tipT = 0, lesson = null, learnt = -9, shopSlot = 'ranged', shopG = null, hintNow = false, demo = null, demoId = 'triple', guideTab = 'own';

  const el = html => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
  function show(html, focus) {
    if (mode !== 'result') Snd.music(mode === 'fight' ? f && f.r.id : 'title');
    if (mode !== 'moves') demo = null;
    const s = $('screen'); s.innerHTML = html; s.scrollTop = 0;
    s.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { Snd.init(); play(b.dataset.go === 'take' ? 'prize' : 'click'); ACT[b.dataset.go](b.dataset.v); });
    if (focus !== false && !touch) { const b = s.querySelector('.go') || s.querySelector('button:not([disabled])'); if (b) b.focus({ preventScroll: true }); }
  }
  function layout() {
    const on = mode === 'fight' && !f.over && !paused;
    $('hud').hidden = mode !== 'fight'; $('pad').hidden = !(on && touch); $('keys').hidden = !(on && !touch);
    if (mode === 'fight') {
      const shot = D.RANGED[f.p.s.ranged]; $('ranged').hidden = false;
      $('keys').innerHTML = [['← →', 'Move'], ['A', 'Light', 'kA', 'atk'], ['S', 'Block', 'kS', 'blk'], ['D', 'Dodge', 'kD', 'ddg'], ['Q', 'Heavy', 'kQ', 'atk2'], ...(shot ? [['F', 'Fire', 'kF', 'sht']] : []), ['W', 'Oil can', 'kW', '']].map(([k, n, id, c]) => `<span ${id ? `id="${id}" class="${c}"` : ''}><kbd>${k}</kbd>${n}</span>`).join('');
    }
  }

  /* ---- screens ---- */
  const lower = () => { const k = Object.keys(D.LEVELS); return k[k.indexOf(save.level) - 1]; };
  const levelPicker = () => `<div class="seg" role="group" aria-label="Level">${Object.entries(D.LEVELS).map(([k, l]) => `<button data-go="level" data-v="${k}" aria-pressed="${save.level === k}">${l.name}</button>`).join('')}</div>`;
  const soundBtn = () => `<button data-go="sound">Sounds ${save.sound ? 'on' : 'off'}</button><button data-go="tunes">Music ${save.music ? 'on' : 'off'}</button>`;
  function title() { mode = 'title'; f = null; S.clear(); shopG = Art.make(D.ROBOTS[save.robot] ? save.robot : 'rex', save.equip[save.robot]); layout(); show(`<div class="title"><h1>Scrapasaurs</h1><div class="menu"><div class="row"><button class="go" data-go="map">Play</button></div><div class="row">${soundBtn()}<button data-go="page" data-v="index.html">Main game</button></div></div></div>`); }
  function map() {
    mode = 'map'; f = null; S.clear(); layout();
    const open = i => i === 0 || save.beaten.includes(D.CUP.rivals[i - 1]);
    show(`<div class="sheet"><header><h2>${D.CUP.name}</h2><div class="row">${levelPicker()}<button data-go="shop">Workshop</button><button data-go="moves">Moves</button></div></header>
      <div class="cards">${D.CUP.rivals.map((id, i) => { const r = D.RIVALS[id], ok = open(i), won = save.beaten.includes(id); return `<button class="card" ${ok ? `data-go="fight" data-v="${id}"` : 'disabled'}><canvas width="600" height="700" data-art="${r.art}" ${ok ? '' : 'data-dark'}></canvas><div><b>${ok ? r.name : r.boss ? 'The boss' : 'Next rival'}</b><span>${won ? 'Beaten. Fight again' : ok ? (r.boss ? 'Boss fight' : 'Fight') : 'Beat ' + D.RIVALS[D.CUP.rivals[i - 1]].name + ' first'}</span></div></button>`; }).join('')}</div></div>`, false);
    $('screen').querySelectorAll('canvas').forEach(c => { const g = Art.make(c.dataset.art), x = c.getContext('2d'), b = g.art === 'boss', k = b ? 0.8 : 1.42; Art.animate(g, Art.idlePose(g, 0.4), 999, 1); x.fillStyle = 'dark' in c.dataset ? '#77858A' : '#4C555D'; x.fillRect(0, 610, 600, 90); x.fillStyle = '#23272E'; x.fillRect(0, 606, 600, 8); x.translate(b ? 440 : 300, 610); x.scale(-k, k); Art.draw(x, g, { dark: 'dark' in c.dataset }); });
    if (!touch) { const n = [...$('screen').querySelectorAll('.card:not([disabled])')].pop(); if (n) n.focus({ preventScroll: true }); }
  }
  function shop(slot) {
    mode = 'shop'; f = null; if (typeof slot === 'string') shopSlot = slot; layout();
    const eq = save.equip[save.robot] = save.equip[save.robot] || {}; shopG = Art.make(save.robot, eq);
    const st = C.buildStats(save.robot, eq), bar = (n, v) => `<div class="stat">${n}<div class="bar"><i style="transform:scaleX(${Math.min(1, v).toFixed(2)})"></i></div></div>`;
    const chipTab = shopSlot === 'chips', got = save.gotChips;
    const list = chipTab ? [] : [...(shopSlot === 'ranged' ? [] : [[null, { name: D.STOCK[shopSlot], note: 'Standard' }]]), ...Object.entries(D.PARTS).filter(([, p]) => p.slot === shopSlot)];
    show(`<div class="shop"><div class="name"><h2>${st.name}</h2>${save.robots.length > 1 ? `<button data-go="robot">Swap robot</button>` : ''}<button class="done" data-go="map">Done</button></div>
      <div class="panel"><div class="seg">${Object.entries(Object.assign({}, D.SLOTS, { chips: 'Chips' })).map(([k, n]) => `<button style="flex:1;padding:0 6px" data-go="shop" data-v="${k}" aria-pressed="${k === shopSlot}">${n}</button>`).join('')}</div>
      <div class="opts">${list.map(([id, p]) => { const own = !id || save.owned.includes(id), fits = !p.only || p.only === save.robot; return `<button data-go="wear" data-v="${id || ''}" ${own && fits ? '' : 'disabled'} aria-pressed="${(eq[shopSlot] || null) === id}">${p.name}<small>${!fits ? 'Only for ' + D.ROBOTS[p.only].name : own ? p.note : p.note + '. Win it in a fight'}</small></button>`; }).join('')}</div>
      ${chipTab ? `<p class="note"><b>${save.chips.length} of ${D.CHIP_SLOTS} chips in.</b> A new one swaps out the oldest.</p><div class="opts chipset">${Object.entries(D.CHIPS).map(([k, c]) => `<button data-go="chip" data-v="${k}" ${got.includes(k) ? '' : 'disabled'} aria-pressed="${save.chips.includes(k)}">${c.name}<small>${c.note}${got.includes(k) ? '' : '. Win it in a fight'}</small></button>`).join('')}</div>` : `<h3>Robot stats</h3>${bar('Health', st.hp / 160)}${bar('Speed', st.speed / 380)}${bar('Power', st.dmg / st.atkTime / 1.4)}${bar('Energy', st.regen / 50)}`}
      <div class="row last"><button class="go" data-go="map">Done</button></div></div></div>`);
  }
  /* Moves page: pick a move on the right, watch it on the left. */
  const metMove = id => id.indexOf('.') < 0 || !!save.seen[id];
  function moves(id) {
    if (typeof id === 'string' && id) { const [a, b] = id.split('.'); if (a === 'tab') { guideTab = b; demoId = b === 'own' ? 'triple' : b + '.' + (Object.keys(Guide.FOES[b]).find(m => metMove(b + '.' + m)) || ''); } else { demoId = id; guideTab = b ? a : 'own'; } }
    mode = 'moves'; f = null; S.clear(); layout();
    const btn = k => (touch ? '' : { light: 'A', heavy: 'Q', ranged: 'F', block: 'S', dodge: 'D' }[k]), label = { light: 'Light', heavy: 'Heavy', ranged: 'Fire', block: 'Block', dodge: 'Dodge' };
    const g = Guide.find(demoId), tabs = [['own', 'You', true], ...D.CUP.rivals.map(q => [q, { spike: 'Spike', grape: 'Grape', boss: 'Boss' }[q] || D.RIVALS[q].name, Object.keys(Guide.FOES[q]).some(m => metMove(q + '.' + m))])];
    const item = (key, o) => { const ok = metMove(key); return `<button data-go="moves" data-v="${key}" ${ok ? '' : 'disabled'} aria-pressed="${key === demoId}">${ok ? o.name : '???'}${ok ? '' : '<small>Meet it in a fight</small>'}</button>`; };
    const own = Object.entries(Guide.OWN), list = guideTab === 'own'
      ? `<h3>Attacks</h3><div class="opts">${own.filter(x => !x[1].combo).map(x => item(...x)).join('')}</div><h3>Combos</h3><div class="opts">${own.filter(x => x[1].combo).map(x => item(...x)).join('')}</div>`
      : `<h3>${D.RIVALS[guideTab].name}</h3><div class="opts">${Object.keys(Guide.FOES[guideTab]).map(m => item(guideTab + '.' + m, Guide.find(guideTab + '.' + m))).join('')}</div>`;
    show(`<div class="shop moves"><div class="name"><h2>${g.name}</h2><button data-go="map">Back</button></div><div class="panel">
      <div class="seg">${tabs.map(([k, n, ok]) => `<button style="flex:1;padding:0 4px" data-go="moves" data-v="tab.${k}" ${ok ? '' : 'disabled aria-label="Locked rival"'} aria-pressed="${k === guideTab}">${ok ? n : '?'}</button>`).join('')}</div>
      <div class="how"><div class="chips">${g.do.map((k, i) => `${i ? '<span>then</span>' : ''}<b class="chip ${k}" data-i="${i}">${btn(k) ? `<kbd>${btn(k)}</kbd>` : ''}${label[k]}</b>`).join('')}</div>
      <p>${g.look ? `<b>Spot it:</b> ${g.look}<br><b>${g.red && !g.green ? "Can't block:" : 'Beat it:'}</b> ` : ''}${g.text}${g.part && !save.owned.includes(g.part) ? ` <b>Win the ${D.PARTS[g.part].name} first.</b>` : ''}</p></div>${list}</div></div>`, false);
    const on = $('screen').querySelector('.opts [aria-pressed=true]'); if (on && !touch) on.focus({ preventScroll: true });
    restartDemo();
  }
  function restartDemo() {
    demo = Guide.demo(demoId); f = demo.f; G = { p: Art.make('rex', { ranged: 'fire' }), r: Art.make(D.RIVALS[f.r.id].art) }; flash = { p: 0, r: 0 }; freeze = 0; acc = 0; hintNow = true; calmDown();
    S.clear(); $('tip').hidden = true; tip = null; for (let i = 0; i < 40; i++) for (const k of ['p', 'r']) Art.animate(G[k], ...Art.poseFor(G[k], k, f, time), 0.03);
  }
  function result(win) {
    const id = f.r.id, r = D.RIVALS[id], secs = Math.round(f.t), clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    mode = 'result'; layout();
    if (!win) {
      const worst = Object.entries(f.stats.hitBy).sort((a, b) => b[1] - a[1])[0], m = worst && r.moves.find(q => q.id === worst[0]);
      const adv = m ? { block: 'Block just as it lands.', through: 'Roll towards it, just as it lands.', away: 'Dodge away before it lands.', hit: 'Attack him to stop it.', move: 'Get out of the warning circle.' }[m.strikes[0].best] : '';
      const near = f.r.hp / f.r.maxHp;
      show(`<div class="pop"><div class="box"><h2>Scrapped!</h2><p>${near < 0.25 ? 'So close! ' : ''}${r.name} had ${Math.ceil(near * 100)}% health left.</p>${m ? `<p><b>Watch out for the ${m.name.toLowerCase()}.</b> ${adv}</p>` : ''}
        <div class="row"><button class="go" data-go="fight" data-v="${id}">Rematch</button>${m ? `<button data-go="moves" data-v="${id}.${m.id}">Show me</button>` : ''}<button data-go="shop">Workshop</button><button data-go="map">Rust Cup</button></div>
        ${save.streak >= 3 && lower() ? `<p>Want slower rivals for a while?</p><button data-go="easier">Switch to ${D.LEVELS[lower()].name}</button>` : ''}</div></div>`); return;
    }
    const first = !save.beaten.includes(id); if (first) save.beaten.push(id);
    const trophy = r.boss && first; if (trophy && !save.robots.includes('trike')) save.robots.push('trike'); store();
    // Offer up to three rewards: the first ranged attack until he takes it, always a chip if any are left.
    const turn = a => { const k = (save.log.length * 7) % Math.max(1, a.length); return [...a.slice(k), ...a.slice(0, k)]; };
    const parts = turn(Object.keys(D.PARTS).filter(p => !save.owned.includes(p))), chips = turn(Object.keys(D.CHIPS).filter(c => !save.gotChips.includes(c)));
    const pick = parts.includes('fire') ? ['fire'] : parts.splice(0, 1); pick.push(...chips.splice(0, 1));
    for (const x of [...parts, ...chips]) if (pick.length < 3 && !pick.includes(x)) pick.push(x);
    const gift = x => D.PARTS[x] || D.CHIPS[x];
    show(`<div class="pop"><div class="box"><h2>${trophy ? 'You won the Rust Cup!' : 'Rival wrecked!'}</h2>
      <p>${trophy ? 'Sergeant Spike has joined your team. Pick him in the workshop. ' : ''}${clock} long, ${f.stats.perfect} perfect ${f.stats.perfect === 1 ? 'block' : 'blocks'}, ${f.stats.dodged} ${f.stats.dodged === 1 ? 'dodge' : 'dodges'}.</p>
      ${pick.length ? `<h3 style="margin:0">Choose one to keep</h3><div class="opts">${pick.map(p => `<button data-go="take" data-v="${p}">${gift(p).name}<small>${D.CHIPS[p] ? 'Chip: ' : ''}${gift(p).note}</small></button>`).join('')}</div>` : '<button class="go" data-go="map">Back to the cup</button>'}</div></div>`);
  }
  const ACT = { page: v => { location.href = v; }, 
    map, shop, moves, title, resume,
    fight: start,
    level(v) { save.level = v; save.streak = 0; store(); map(); },
    sound() { save.sound = !save.sound; Snd.on = save.sound; store(); mode === 'title' ? title() : paused ? pause() : map(); },
    tunes() { save.music = !save.music; Snd.musicOn = save.music; store(); paused ? pause() : title(); },
    wear(v) { const e = save.equip[save.robot]; if (v) e[shopSlot] = v; else delete e[shopSlot]; store(); shop(); },
    chip(v) { const c = save.chips, i = c.indexOf(v); if (i >= 0) c.splice(i, 1); else { c.push(v); if (c.length > D.CHIP_SLOTS) c.shift(); } store(); shop(); },
    robot() { const i = save.robots.indexOf(save.robot); save.robot = save.robots[(i + 1) % save.robots.length]; store(); shop(); },
    take(v) {
      if (D.CHIPS[v]) { save.gotChips.push(v); if (save.chips.length < D.CHIP_SLOTS) save.chips.push(v); store(); shop('chips'); return; }
      save.owned.push(v); const p = D.PARTS[v], who = p.only || save.robot; (save.equip[who] = save.equip[who] || {})[p.slot] = v; store(); shop(p.slot); },
    easier() { save.level = lower() || save.level; save.streak = 0; store(); start(f.r.id); },
    quit() { paused = false; map(); },
  };

  /* ---- fight ---- */
  function start(id, opts) {
    S.clear(); letGo(); paused = false; mode = 'fight'; demo = null; S.floorAt = 0;
    f = C.createFight(Object.assign({ robot: save.robot, equip: Object.assign({}, save.equip[save.robot], { ranged: (save.equip[save.robot] || {}).ranged || 'fire' }), rival: id, level: save.level, tune, chips: save.chips, seed: (Date.now() % 1e9) | 0 }, opts));
    G = { p: Art.make(save.robot, save.equip[save.robot]), r: Art.make(D.RIVALS[id].art) };
    flash = { p: 0, r: 0 }; trail = { p: 1, r: 1 }; endT = 0; slow = 1; freeze = 0; lesson = null; acc = 0; pop = {}; calmDown();
    $('pName').textContent = f.p.s.name; $('rName').textContent = f.r.d.name; $('screen').innerHTML = ''; if (document.activeElement) document.activeElement.blur();
    $('heat').innerHTML = f.p.s.ranged ? '<i></i>'.repeat(D.PLAYER.heatMax) : ''; layout();
    S.camera(D.ARENA / 2, 1500, 0, true);
    Snd.prepare(id); Snd.music(id); Snd.heat(heatNow = 0); Snd.tempo(1); setTimeout(() => { if (mode === 'fight' && f.r.id === id && f.t < 1) play('cry_' + id); }, 350);
    say(save.taught.hit ? f.r.d.name : touch ? 'Get close and press Light' : 'Get close and press A', '', save.taught.hit ? 1.4 : 5);
  }
  function pause() { if (mode !== 'fight' || f.over) return; paused = true; Snd.stop('wind'); letGo(); layout(); show(`<div class="pop"><div class="box"><h2>Paused</h2><div class="row"><button class="go" data-go="resume">Keep fighting</button><button data-go="quit">Leave fight</button>${soundBtn()}</div></div></div>`); }
  function resume() { paused = false; $('screen').innerHTML = ''; if (document.activeElement) document.activeElement.blur(); letGo(); layout(); }
  function say(text, cls, secs) {
    if (demo) return; tip = text; tipT = secs; const t = $('tip'); t.textContent = text; t.className = cls || ''; t.hidden = false; }
  const play = (n, o) => { o = o || {}; if (demo) o.vol = 0.55 * (o.vol === undefined ? 1 : o.vol); Snd.play(n, o); }; // softer on the Moves page
  /* Wind-up sounds are stretched to last exactly as long as the wind-up, so he can hear when it will land. */
  function windSound(e) {
    const r = f.r, s = r.move.strikes[r.si], base = r.d.moves.find(m => m.id === e.move).strikes[e.move === 'drop' ? r.si : 0], len = base.wind + (e.move === 'late' ? 0.35 : 0);
    play(e.move === 'drop' && r.si ? 'w_drop2' : 'w_' + e.move, { rate: Math.max(0.62, Math.min(2.2, len / r.dur)), tag: 'wind' });
    if (r.si === 0) play(s.charge ? 'cueG' : s.red ? 'cueR' : 'cueY');
  }
  const word = (w, x, y, col, s) => S.add({ k: 'word', word: w, x, y, vy: -90, life: 0.8, col, s: s || 1 });

  /* ---- big moments ---- */
  let jolt = { t: 9, amp: 0, dir: 1 }, bullet = 0, bulletAt = -9, streak = 0, clockT = 0, hush = 0; // hush: messages wait while a big word is on screen
  const shout = (w, x, y, col, s) => { hush = 0.95; S.add({ k: 'word', real: true, big: true, word: w, x, y: Math.max(y, S.ceiling * 0.86 + 70 * s), vy: demo ? 0 : -14, life: 1.05, col, s }); };
  const calmDown = () => { jolt.t = 9; hush = 0; bullet = 0; bulletAt = -9; streak = 0; };
  function knock(amp, dir) { jolt = { t: 0, amp: f.r.d.boss ? amp * 0.5 : amp, dir }; }
  /* A moment of slow motion; not again straight away, so blocking a flurry does not drag. */
  function slowmo(secs) { if (clockT - bulletAt < 1.1) return false; bulletAt = clockT; bullet = secs; return true; }
  function realTime(dt) { clockT += dt; S.clock(dt); hush = Math.max(0, hush - dt); $('tip').style.visibility = hush && !lesson ? 'hidden' : ''; if (freeze > 0) return; jolt.t += dt; bullet = Math.max(0, bullet - dt); }
  const bend = () => bullet > 0 ? 0.22 + 0.78 * Math.max(0, 1 - bullet / 0.14) : 1; // slow, then ease back to full speed
  /* The end of a combo: Light, Light, Light bites; Light, Light, Heavy smashes the ground. */
  function ender(e, x) {
    const p = f.p, r = f.r, smash = e.combo === 'smash', y = r.d.boss ? -210 : -165, d = p.dir, col = smash ? '#FF7A2E' : '#FFD23F', a = { real: true, x, y };
    S.focus(x, y, col, smash ? 0.62 : 0.5, smash ? 0.17 : 0.12); knock(smash ? 78 : 54, d); { const [q, sp] = Art.poseFor(G.p, 'p', f, time); Art.animate(G.p, q, sp, 0.06); } flash.r = 0.1; freeze = smash ? 0.21 : 0.16; S.kick(smash ? 30 : 20);
    S.add(Object.assign({ k: 'rays', under: true, life: 0.5, s: smash ? 620 : 480, col, r: R(0, 1) }, a)); S.burst(x, y, smash ? 235 : 175, '#FFFFFF'); S.burst(x, y, smash ? 175 : 125, col);
    if (smash) {
      S.add(Object.assign({ k: 'slash', life: 0.42, s: 250, col, dir: d }, a, { x: x - d * 50 }));
      S.add({ k: 'crack', real: true, x, y: 8, life: 1.3, s: 420, col: '#FFB03A' }); S.add({ k: 'wave', x, y: 4, life: 0.45, s: 480 }); S.puffs(x, -10, 18, '#C9B99A', 1.7);
      for (let i = 0; i < 10; i++) S.add({ k: 'plate', x: x + R(-190, 190), y: -10, vx: R(-420, 420), vy: R(-1350, -600), g: 2500, vr: R(-12, 12), life: 1.1, s: R(10, 26), col: i % 3 ? '#5F6870' : '#C97B3A' });
      play('smash'); play('ow_' + r.id); shout('WHAM!', x, r.d.boss ? -560 : -400, '#FF9A3C', 1.65);
    } else {
      if (G.p.art === 'rex') S.add(Object.assign({ k: 'jaws', life: 0.5, s: r.d.boss ? 1.15 : 1, col: G.p.pal.A || '#E0523C', dir: d }, a));
      else S.add(Object.assign({ k: 'slash', life: 0.4, s: 210, col, dir: d, r0: 0.9 }, a));
      play('hit2'); play('ow_' + r.id, { vol: 0.55 }); shout(G.p.art === 'rex' ? 'CHOMP!' : 'BASH!', x, r.d.boss ? -540 : -380, '#FFE27A', 1.4);
    }
    S.add({ k: 'ring', x, y, life: 0.42, s: smash ? 480 : 360 }); S.sparks(x, y, smash ? 40 : 28, col, smash ? 1600 : 1250);
    streak = 0;
  }

  function events() {
    const p = f.p, r = f.r, top = G.r.h, mx = (p.x + r.x) / 2;
    for (const e of f.events) switch (e.type) {
      case 'swing': play('light' + (e.n + 1)); streak = e.n === 2 ? 1 : 0; break;
      case 'heavy': streak = p.after ? 2 : 0; play(G.p.art === 'trike' ? 'rushUp' : 'heavyUp', { rate: 0.46 / Math.max(0.2, p.s.heavy.wind * p.s.atkTime * (p.after && f.chips.smash ? f.chips.smash.speed : 1)), tag: 'heavy' }); break;
      case 'finisher': play('finisherUp'); slow = 0.5; $('tip').hidden = true; tip = null; break;
      case 'broken': word('Stopped him!', r.x, r.d.boss ? -500 : -top - 60, '#8BE07E', 1.1); S.puffs(r.x, -160, 14, '#5F6870', 1.5); play('stun2'); S.kick(14); break;
      case 'wobble': Snd.stop('wind'); play('wobble', { tag: 'wobble' }); word('Finish him!', r.x, r.d.boss ? -500 : -top - 100, '#FF9A3C', 1.25); if (!demo && !save.taught.finish) { save.taught.finish = 1; store(); say(touch ? 'Bar full! Get close and press Heavy' : 'Bar full! Get close and press Q', 'yellow', 2.6); } break;
      case 'landed': play('landed'); S.puffs(r.x, -10, 16, '#C9B99A', 1.5); S.kick(16); break;
      case 'payback': play('payback'); play('hit2', { vol: 0.8 }); S.add({ k: 'ring', x: r.x, y: -170, life: 0.4, s: 420 }); S.sparks(r.x, -170, 24, '#7FC4FF', 1400); word('Power hit!', p.x, -390, '#FFE27A', 0.9); break;
      case 'hitRival': if (e.finish) { slow = 1; flash.r = 0.16; S.focus(e.x, -190, '#FF9A3C', 0.8, 0.22); knock(60, p.dir); S.add({ k: 'rays', real: true, under: true, x: e.x, y: -190, life: 0.7, s: 860, col: '#FFE27A', r: R(0, 1) }); S.burst(e.x, -190, 300, '#FFFFFF'); S.burst(e.x, -190, 230, '#FF9A3C'); S.add({ k: 'ring', x: e.x, y: -190, life: 0.5, s: 560 }); S.sparks(e.x, -190, 44, '#FFE27A', 1600); for (let i = 0; i < 6; i++) S.add({ k: 'plate', x: e.x, y: -200, vx: R(-300, 900) * p.dir, vy: R(-1500, -700), g: 2300, vr: R(-14, 14), life: 1.6, s: R(14, 34), col: [G.r.pal.A, G.r.pal.S, G.r.pal.Y][i % 3] }); Snd.stop('wobble'); play('hit4'); play('ow_' + r.id); freeze = 0.27; S.kick(38); shout('SMASH!', e.x, -430, '#FF9A3C', 2); break; }
        if (e.combo) { ender(e, r.x + Math.sign(p.x - r.x) * Math.min(Math.abs(p.x - r.x) - 60, r.d.half * 0.7)); break; }
      { if (!e.plain) knock(e.heavy ? 40 : 16, p.dir); flash.r = 0.09; const x = r.x + Math.sign(p.x - r.x) * Math.min(Math.abs(p.x - r.x) - 60, r.d.half * 0.9), y = -R(120, 190); S.burst(x, y, e.heavy ? 165 : e.big ? 100 : 70); S.sparks(x, y, e.heavy ? 26 : e.big ? 14 : 8, '#FFE27A', e.heavy ? 1100 : 700); if (e.heavy) S.add({ k: 'ring', x, y, life: 0.35, s: 300 }); if (!e.plain) play(e.heavy ? 'hit3' : 'hit1', { rate: 0.94 + Math.random() * 0.12 }); if (e.heavy) play('ow_' + r.id, { vol: 0.8 }); freeze = e.heavy ? 0.13 : e.big ? 0.07 : 0.04; S.kick(e.heavy ? 18 : e.big ? 8 : 4); if (e.open) word('Crunch!', x, y - 100, '#FFE27A', 0.75);
        if (!demo && !save.taught.hit) { save.taught.hit = 1; store(); say('Good! Now watch how he moves', '', 2.5); } break; }
      case 'hitPlayer': flash.p = 0.12; S.burst(p.x, -170, e.big ? 125 : 90, '#F0694F'); S.sparks(p.x, -170, 14, '#FFF6DC'); Snd.stop('heavy'); play(e.dmg > 26 ? 'hurt3' : e.dmg > 13 ? 'hurt2' : 'hurt1'); freeze = 0.09; S.kick(16); break;
      case 'blocked': S.sparks(p.x + p.dir * 150, -170, 10, '#8FD0CE'); play('blocked'); S.kick(5); word('Blocked', p.x, -360, '#8FD0CE', 0.8); break;
      case 'perfect': { const x = p.x + p.dir * 165, y = -170, full = slowmo(0.34), a = { real: true, x, y };
        if (full) { S.focus(x, y, '#8FE8E4', 0.62, 0.13); S.add(Object.assign({ k: 'rays', under: true, life: 0.55, s: 560, col: '#C9FFFB', r: R(0, 1) }, a)); }
        S.add(Object.assign({ k: 'guard', life: full ? 0.6 : 0.4, s: full ? 1.35 : 1, dir: p.dir }, a)); S.burst(x, y, full ? 190 : 130, '#FFFFFF'); S.add({ k: 'ring', x, y, life: 0.4, s: full ? 460 : 300 });
        for (let i = 0; i < 30; i++) S.add({ k: 'spark', x, y, vx: p.dir * R(300, 1700), vy: R(-900, 500), g: 1200, life: R(0.25, 0.6), s: R(6, 13), col: i % 3 ? '#8FE8E4' : '#FFFFFF' });
        knock(full ? 62 : 34, p.dir); play('perfect'); freeze = full ? 0.17 : 0.1; S.kick(full ? 18 : 10); shout('Perfect block!', p.x, r.d.boss ? -560 : -390, '#A9F5F0', full ? 1.3 : 1); break; }
      case 'guardBreak': play('guardBreak'); word('Out of energy!', p.x, -380, '#F0694F', 0.85); break;
      case 'dodged': { play('dodged'); p.trail = true; if (slowmo(0.5)) { S.focus(p.x, -150, '#9FD0FF', 0.75, 0.1); S.add({ k: 'ring', real: true, x: p.x, y: -150, life: 0.5, s: 420 }); shout('Perfect dodge!', p.x, r.d.boss ? -560 : -390, '#BFE3FF', 1.25); } else shout('Dodged!', p.x, -350, '#BFE3FF', 0.95);
        S.sparks(p.x, -150, 14, '#BFE3FF', 900); if (!demo && !save.taught.pay) { save.taught.pay = 1; store(); say('Perfect dodge! Your next hit is a power hit', '', 2.4); } break; }
      case 'dodge': p.trail = false; play('dodge'); S.puffs(p.x, -10, 6, 'rgba(255,246,220,.6)'); break;
      case 'wind': { windSound(e); if (demo) { hintNow = true; break; } const id = r.id + '.' + e.move; hintNow = f.level.hints === 'always' || (f.level.hints === 'learning' && (save.seen[id] || 0) < 3); save.seen[id] = (save.seen[id] || 0) + 1; if (e.charge && !save.taught.green) { save.taught.green = 1; store(); say('Green eyes: he is powering up. Attack to stop him!', 'green', 2.6); } break; }
      case 'strike': Snd.stop('wind'); play('s_' + e.move, { rate: e.si ? 1.08 : 1 });
        if (e.move === 'slam') { const x = r.x + r.dir * 540; S.puffs(x, -10, 18, '#C9B99A', 1.6); S.add({ k: 'wave', x, y: 4, life: 0.4, s: 260 }); S.kick(24); }
        if (e.move === 'drop') { S.puffs(r.mark, -10, 14, '#C9B99A', 1.4); S.sparks(r.mark, -40, 12, '#C97B3A', 900); S.add({ k: 'wave', x: r.mark, y: 4, life: 0.35, s: 170 }); S.kick(14); }
        if (e.move === 'steam' || e.move === 'boiler') { const big = e.move === 'boiler'; S.add({ k: 'ring', x: r.x, y: -190, life: 0.5, s: big ? 720 : 520 }); S.puffs(r.x, -170, 34, big ? '#F0813F' : '#E8EFEF', big ? 3 : 2.4); S.kick(28); }
        if (e.move === 'quake' || e.move === 'stomp' || e.move === 'pounce') { S.puffs(r.x, -10, 16, '#C9B99A', 1.4); S.add({ k: 'wave', x: r.x, y: 4, life: 0.4, s: e.move === 'pounce' ? 260 : 400 }); S.kick(20); } break;
      case 'leap': Snd.stop('wind'); play('leap'); S.puffs(r.x, -10, 10, 'rgba(255,246,220,.6)'); break;
      case 'crash': play('stun3'); S.kick(26); S.puffs(r.x + r.dir * 130, -90, 16, '#5F6870', 1.5); word('Crash!', r.x, -top - 60, '#FFE27A', 1.2); break;
      case 'stun': Snd.stop('wind'); if (!e.why) play('stun1'); if (!demo && !save.taught.heavy && save.taught.hit) { save.taught.heavy = 1; store(); say(touch ? 'Stunned! Now hit him with Heavy' : 'Stunned! Now press Q for a heavy hit', '', 2.2); } if (r.d.boss || save.beaten.length < 1) word('Stunned!', r.x, -top - 90, '#FFE27A'); break;
      case 'roar': Snd.stop('wind'); Snd.tempo(1.06); play('roar'); S.kick(22); say('The boiler is overheating!', 'red', 2); break;
      case 'shoot': play('shoot'); S.puffs(p.x + p.dir * 210, -235, 5, D.RANGED[e.kind].color); break;
      case 'burst': { play(D.RANGED[e.kind] || e.kind === 'flame' ? 'burn' : 'knocked'); const c = (D.RANGED[e.kind] || { color: { flame: '#F0813F', tyre: '#E9B23A', saw: '#D9DFE2' }[e.kind] || '#FFE27A' }).color; S.burst(e.x, -235, 130, c); S.puffs(e.x, -235, 12, c, 1.4); S.sparks(e.x, -235, 16, '#FFE27A'); S.kick(10); break; }
      case 'drink': play('drink'); break;
      case 'healed': play('heal'); word('+' + (e.n || D.PLAYER.canHeal), p.x, -350, '#8FD0CE'); break;
      case 'dead': Snd.stop('wind'); Snd.stop('wobble'); play(e.who === 'r' ? 'dead_r' : 'dead_p'); freeze = 0.25; if (e.who === 'r') S.explode(G.r, r.x, r.dir); else S.explode(G.p, p.x, p.dir);
        endT = 2.6; $('tip').hidden = true; tip = null; layout(); Snd.music(null); { const cup = e.who === 'r' && r.d.boss && !save.beaten.includes(r.id); setTimeout(() => Snd.jingle(e.who === 'r' ? (cup ? 'cup' : 'win') : 'lose'), 900); }
        save.streak = e.who === 'r' ? 0 : save.streak + 1;
        save.log.push({ rival: r.id, level: save.level, robot: save.robot, win: e.who === 'r', secs: Math.round(f.t), hitBy: f.stats.hitBy, at: Date.now() }); save.log = save.log.slice(-300); store(); break;
    }
    f.events.length = 0;
  }
  const R = (a, b) => a + Math.random() * (b - a);

  /* First time he meets a yellow or a red move, time slows until he answers it. */
  function teach(dt) {
    const r = f.r, s = r.move && r.move.strikes[r.si];
    if (lesson) {
      lesson.t += dt; const need = lesson.red ? 'dodge' : 'block';
      document.querySelector('.acts .' + need).classList.add('glow');
      const hit = held[need] || tapped[need], any = hit || ['light', 'heavy', 'block', 'dodge', 'ranged'].some(k => tapped[k]); // time waits for him, but any button works
      if (any || lesson.t > 4) { const n = save.taught['n_' + need] = (save.taught['n_' + need] || 0) + 1; if (hit || n > 2) save.taught[need] = 1; store(); lesson = null; learnt = time; slow = 1; tipT = 0; for (const b of document.querySelectorAll('.acts .block,.acts .dodge')) b.classList.remove('glow'); }
      return;
    }
    if (!s || !(r.state === 'wind' || (r.state === 'act' && s.travel > 900 && !r.hit))) return;
    if (time - learnt < 4) return;
    const need = s.red ? 'dodge' : 'block', d = Math.abs(f.p.x - r.x), left = (r.state === 'wind' ? r.dur - r.t : 0) + (s.travel > 900 ? Math.max(0, d - s.b - 60) / s.travel : 0);
    if (s.charge || s.shot || s.mark || save.taught[need] || f.p.state !== 'idle' || d > s.b + (s.travel || 0) * s.act + 60 || left > 0.16 || s.air) return;
    const key = touch ? (s.red ? 'Dodge' : 'Block') : (s.red ? 'D' : 'S');
    lesson = { red: !!s.red, t: 0 }; slow = 0.03;
    say(s.red ? `Red eyes: you can't block this. Press ${key} to dodge!` : `Yellow eyes: press ${key} to block!`, s.red ? 'red' : 'yellow', 9);
  }

  let pop = {};
  function hud(dt) {
    const p = f.p, r = f.r;
    for (const [k, o, side] of [['p', p, '.me'], ['r', r, '.foe']]) {
      const v = (o.hp + (o.regain || 0)) / o.maxHp; trail[k] += (v - trail[k]) * (1 - Math.exp(-(trail[k] > v ? 2.2 : 20) * dt));
      const q = pop[k] || (pop[k] = [document.querySelector(side + ' .hp .fill'), document.querySelector(side + ' .hp .trail')]);
      q[0].style.transform = `scaleX(${o.hp / o.maxHp})`; q[1].style.transform = `scaleX(${trail[k]})`;
    }
    const st = document.querySelector('.st'); st.firstElementChild.style.transform = `scaleX(${Math.max(0, p.st) / D.PLAYER.stamina})`; st.classList.toggle('low', p.st < 20);
    [...$('heat').children].forEach((n, i) => n.classList.toggle('lit', i < p.heat));
    const sg = $('stagger'), full = r.state === 'wobble'; sg.firstElementChild.style.transform = `scaleX(${full ? Math.max(0, 1 - r.t / D.STAGGER.wobble) : r.poise / r.d.poise})`; sg.classList.toggle('full', full); document.querySelector('.acts .light').classList.toggle('glow', p.pay > 0 && !full); document.querySelector('.heavy').classList.toggle('ready', full); if ($('kQ')) $('kQ').classList.toggle('ready', full);
    $('cans').textContent = p.cans; document.querySelector('.can').classList.toggle('off', !p.cans); const cold = !p.s.ranged || p.heat < D.RANGED[p.s.ranged].cost; { const v = p.s.ranged ? Math.min(1, p.heat / D.RANGED[p.s.ranged].cost) : 0; $('ranged').style.background = `conic-gradient(#FF9A3C ${v * 360}deg, #C9D3D7 0)`; $('ranged').classList.toggle('ready', v >= 1); }
    if ($('kF')) $('kF').className = cold ? 'off sht' : 'sht'; if ($('kW')) { $('kW').className = p.cans ? '' : 'off'; $('kW').lastChild.textContent = `Oil can (${p.cans})`; }
  }

  let heatNow = 0, stride = { p: 0, r: 0 };
  function footsteps(dt) {
    const p = f.p, r = f.r, boss = r.d.boss;
    if (p.walk) { stride.p += dt * Math.abs(p.walk) / 330 * 3.5; if (stride.p > 1) { stride.p = 0; play(G.p.art === 'trike' ? 'stepS' : 'step', { rate: 0.9 + Math.random() * 0.2 }); } }
    if (r.walk && r.state === 'idle') { stride.r += dt * (boss ? 1.43 : 3.5); if (stride.r > 1) { stride.r = 0; play(boss ? 'stepB' : 'stepS', { rate: 0.9 + Math.random() * 0.2 }); if (boss) S.kick(3); } }
  }
  /* The melody layer comes in as the rival weakens. */
  function heatUp() { const h = f.r.hp / f.r.maxHp, v = f.r.phase === 2 || h < 0.35 ? 1 : h < 0.7 ? 0.65 : 0; if (v !== heatNow) Snd.heat(heatNow = v); }
  function drawFight(dt) {
    const p = f.p, r = f.r, boss = r.d.boss, d = Math.abs(p.x - r.x), phone = innerHeight < 500; // on phones, keep robots clear of the buttons
    S.free = !!demo; // demos may look past the arena's edge to stay centred
    const tall = innerWidth <= 820 && innerHeight > innerWidth, room = tall ? 1 : phone ? 0.42 : innerWidth > 870 ? 0.54 : 0.45;
    if (demo) { S.floorAt = tall ? 0.36 : 0; S.camera((p.x + r.x) / 2 + (1 - room) / 2 * innerWidth / S.scale, (d + (boss ? 900 : 640)) / room, dt, demo.fresh !== false); demo.fresh = false; }
    else if (!f.over) S.camera((p.x * 1.08 + r.x) / 2.08, Math.max(boss ? 1750 : 1400, Math.min(2300, d + (boss ? 1150 : phone ? 1120 : 820))), dt);
    for (const [k, o] of [['p', p], ['r', r]]) { const [q, sp] = Art.poseFor(G[k], k, f, time); Art.animate(G[k], q, sp, dt); flash[k] = Math.max(0, flash[k] - dt); }
    if (p.state === 'finish' && !demo) S.camera((p.x + r.x) / 2, boss ? 1500 : 1080, dt); else if (slow === 0.5 && p.state !== 'finish') slow = 1;
    S.begin(r.id, boss ? 740 : 500, touch, time, dt);
    const s = r.move && r.move.strikes[r.si], winding = r.state === 'wind' || r.state === 'air', tell = winding || r.state === 'act';
    if (s && s.mark && (winding || r.state === 'act')) S.mark(r.mark, s.b, winding ? r.t / r.dur : 1);
    const rival = () => {
      if (r.state === 'dead') return;
      const hot = r.phase === 2 && r.move && r.move.id === 'fire' && tell;
      const sting = freeze > 0 && jolt.t === 0, push = sting ? Math.sin(clockT * 95) * Math.min(13, jolt.amp * 0.3) : jolt.amp * jolt.dir * Math.exp(-7 * jolt.t); // shakes while frozen, then is knocked back and recovers
      S.fighter(G.r, r.x + push, r.dir, r.airH, { squash: sting ? jolt.amp / 700 : 0, flash: flash.r > 0, eye: tell ? (s.charge ? '#4BE04B' : s.red ? '#FF3B22' : '#FFC400') : r.state === 'stun' || r.state === 'wobble' ? '#FFFFFF' : 0, core: hot || (tell && r.move.id === 'boiler') ? '#FF5A1F' : r.phase === 2 ? '#A83A1C' : 0 });
      if (r.phase === 2 && Math.random() < 0.16) S.puffs(r.x - r.dir * 90, -430, 1, 'rgba(60,50,60,.7)', 1.3);
      if (r.state === 'wind') {
        const at = (part, x, y) => { const q = Art.where(G.r, part, x, y); return [r.x + q[0] * r.dir, q[1]]; }, id = r.move.id, some = v => Math.random() < v;
        if (id === 'charge') { if (Math.sin(time * 13) < -0.2 && some(0.6)) { const q = at('legNF', 7, -4); S.add({ k: 'puff', x: q[0], y: -8, vx: -r.dir * R(200, 520), vy: R(-260, -80), g: 700, life: 0.5, s: R(12, 24), col: 'rgba(230,210,170,.9)' }); } if (some(0.12)) { const q = at('head', 176, -90); S.add({ k: 'puff', x: q[0], y: q[1], vx: r.dir * 160, vy: -30, life: 0.4, s: 16, col: '#FFFFFF' }); } }
        if (id === 'flip' && some(0.3)) S.puffs(at('head', 170, -80)[0], -8, 1, 'rgba(230,210,170,.8)', 0.7);
        if (id === 'drop' && Math.sin(time * 11) < -0.9) S.puffs(at('legNF', 124, 0)[0], -6, 1, 'rgba(230,210,170,.8)');
        if (id === 'fire' && some(0.35 + 0.6 * r.t / r.dur)) { const q = at('jaw', 150, -234); S.add({ k: 'puff', x: q[0], y: q[1], vx: r.dir * R(40, 240), vy: R(-170, -40), life: R(0.2, 0.4), s: R(12, 22) * (0.8 + r.t / r.dur), col: some(0.5) ? '#F2B632' : '#F0813F' }); }
        // Two snaps at the air mean two bites are coming.
        if (id === 'double' || (id === 'snap' && r.si === 0)) { const u = r.t / r.dur, n = u > 0.7 ? 2 : u > 0.2 ? 1 : 0; if (r.si === 0 && n && r.snapped !== r.strikeId * 9 + n) { r.snapped = r.strikeId * 9 + n; const q = at('head', 190, -250); S.add({ k: 'word', word: 'Snap!', x: q[0] + r.dir * 40, y: q[1] - (n === 1 ? 50 : boss ? 170 : 125), vy: -30, life: 0.75, col: '#FFFFFF', s: boss ? 1.25 : 0.85 }); S.burst(q[0] + r.dir * 26, q[1] + 10, boss ? 64 : 46, '#FFFFFF'); play('snap'); } }
        if (id === 'sharpen' && some(0.8)) { const q = at('arm', 134, -148); S.sparks(q[0], Math.min(-14, q[1]), 3, '#FFE27A', 750); }
        // A glint just before it lands: the same "now!" for every move.
        const th = C.threat(f); if (th && !th.shot && th.left < 0.26 && r.glint !== r.strikeId && (f.level.hints !== 'never' || demo)) { r.glint = r.strikeId; const q = at('head', r.id === 'spike' ? 106 : 96, r.id === 'spike' ? -116 : -286); S.add({ k: 'star', x: q[0], y: q[1], life: 0.24, s: 40, col: '#FFFFFF' }); play('glint'); }
      }
      if (winding && s.charge && r.id !== 'grape') { if (Math.random() < 0.3 + 0.5 * r.t / r.dur) S.puffs(r.x - r.dir * R(20, 110), -(boss ? 430 : 230), 1, r.id === 'spike' ? '#E8EFEF' : r.id === 'boss' ? '#FFE9C2' : '#D9DFE2', 0.8 + r.t); }
      if (r.state === 'stun' || r.state === 'wobble') for (let i = 0; i < (r.state === 'wobble' ? 5 : 3); i++) { const a = time * 4 + i * 2.1; ctx.save(); ctx.translate(r.x + r.dir * (boss ? 330 : 80) + Math.cos(a) * 95, -(boss ? 470 : G.r.h) - 40 + Math.sin(a) * 20); ctx.scale(19, 19); ctx.fillStyle = '#FFE27A'; ctx.strokeStyle = '#23272E'; ctx.lineWidth = 0.22; ctx.fill(S.STAR); ctx.stroke(S.STAR); ctx.restore(); }
    };
    const player = () => {
      if (p.state === 'dead') return;
      const roll = p.state === 'dodge' && p.t < D.PLAYER.dodgeTime ? p.dd * p.dir * Math.PI * 2 * (p.t / D.PLAYER.dodgeTime) : 0;
      // Coloured copies trail behind a perfect dodge and behind the last hit of a combo.
      const swing = streak && (p.state === 'light' || p.state === 'heavy') && !p.done && p.t > (p.state === 'heavy' ? (p.heavyAt || 0.4) * 0.7 : 0.1), rolling = p.trail && p.state === 'dodge';
      if ((swing || rolling) && (rolling ? Math.abs(p.x - (p.ghostAt || -999)) > 62 : Math.abs(p.x - (p.ghostAt || -999)) > 14)) { p.ghostAt = p.x; S.ghost(G.p, p.x, p.dir, roll, rolling ? '#7FC4FF' : streak === 2 ? '#FF7A2E' : '#FFD23F', rolling ? 0.6 : 0.32); }
      S.fighter(G.p, p.x, p.dir, 0, { flash: flash.p > 0, roll, ghost: p.state === 'dodge' || (p.safe > 0 && p.state !== 'finish' && Math.sin(time * 40) > 0) });
      if (p.pay > 0 && Math.random() < 0.5) S.sparks(p.x + R(-90, 90), -R(20, 320), 1, '#7FC4FF', 250); // charged by a perfect dodge
      if (p.state === 'block') { ctx.save(); ctx.translate(p.x, 0); ctx.scale(p.dir, 1); ctx.lineCap = 'round'; const fr = p.t < f.level.perfect && p.freshBlock; for (const [c, w] of [['#23272E', 36], [fr ? '#FFFFFF' : '#8FD0CE', 23]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(172, -330); ctx.quadraticCurveTo(236, -170, 172, -12); ctx.stroke(); } ctx.restore(); }
      if (p.state === 'heal') { ctx.save(); ctx.translate(p.x + p.dir * 95, -350); ctx.rotate(p.dir * -2.2); ctx.fillStyle = '#1F8A8C'; ctx.strokeStyle = '#23272E'; ctx.lineWidth = 6; ctx.beginPath(); ctx.rect(-24, -30, 48, 60); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F2B632'; ctx.beginPath(); ctx.rect(-9, -48, 18, 18); ctx.fill(); ctx.stroke(); ctx.restore(); }
    };
    if ((p.state === 'dodge' && p.under) || r.state === 'act' || (boss && r.state === 'wind') || (r.state === 'rec' && r.move && r.move.stuck)) { player(); rival(); } else { rival(); player(); }
    if (r.state === 'act' && r.move.id === 'fire') for (let i = 0; i < 3; i++) S.add({ k: 'puff', x: r.x + r.dir * 470, y: -235, vx: r.dir * R(250, 900), vy: R(60, 420), life: R(0.25, 0.5), col: ['#F2B632', '#F0813F', '#E0523C'][i], s: R(30, 56) });
    if (r.state === 'wind' && r.move.id === 'flurry') { // whirling streaks round the spinning saw arm
      const c = Art.where(G.r, 'arm', 68, -157), a = Art.where(G.r, 'arm', 134, -148), an = Math.atan2(a[1] - c[1], a[0] - c[0]), z = Math.hypot(a[0] - c[0], a[1] - c[1]); ctx.save(); ctx.translate(r.x + c[0] * r.dir, c[1]); ctx.scale(r.dir, 1); ctx.strokeStyle = '#FFFFFF'; ctx.lineCap = 'round';
      for (const [w, o, l] of [[13, 34, 3.4], [8, 6, 2.6], [6, -22, 1.8]]) { ctx.globalAlpha = 0.8; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, z + o, an + 0.35, an + 0.35 + l * Math.min(1, r.t * 6)); ctx.stroke(); } ctx.restore();
    }
    if (winding && s.shot) { const sp = r.id === 'spike', q = sp ? Art.where(G.r, 'head', 178, -250) : Art.where(G.r, 'arm', 150, -148); S.shot({ kind: s.shot.kind, x: r.x + r.dir * q[0], dir: r.dir }, q[1] - (sp ? 40 : 0), sp ? r.t * 0.1 : time); }
    for (const q of f.foeShots) S.shot(q, q.kind === 'tyre' ? -62 - Math.abs(Math.sin(q.t * 6)) * 60 : -50, time);
    for (const q of f.shots) S.shot(q, q.back ? -150 : q.kind === 'flame' ? -170 : -235, time);
    S.end(dt, () => { if (winding && hintNow) S.hint(r.x + r.dir * (boss ? -110 : 60), -(boss ? 540 : G.r.h + 100) - r.airH, s.charge ? 'g' : s.red ? 'r' : 'y', r.state === 'air' ? 1 : r.t / r.dur); });
  }

  function drawIdle(dt) {
    const [w] = S.size, t = mode === 'title', wide = innerWidth > 820 || innerWidth > innerHeight, ph = innerHeight < 500; if (mode === 'map' || !shopG) return;
    const v = t ? 1500 : 1150, x = D.ARENA / 2; S.camera(t ? x : x + (ph ? 445 : wide ? v * 0.23 : 0), v, dt, true);
    const upr = !t && !wide; S.free = false; S.floorAt = upr ? 0.37 : 0;
    S.begin(t ? 'grape' : 'spike', t ? (ph ? 960 : 760) : ph ? 560 : 430, false, time, dt);
    Art.animate(shopG, Art.idlePose(shopG, time), 12, dt);
    if (t) { const g = title.g || (title.g = Art.make('boss')); Art.animate(g, Art.idlePose(g, time * 0.7), 8, dt); S.fighter(g, x + 430, -1, 0, {}); S.fighter(shopG, x - 390, 1, 0, {}); }
    else S.fighter(shopG, x, 1, 0, {});
    S.end(dt);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; requestAnimationFrame(frame); tick(dt);
  }
  const upright = matchMedia('(max-width: 600px) and (orientation: portrait)');
  const turned = () => { if (upright.matches && fighting()) pause(); };
  if (upright.addEventListener) upright.addEventListener('change', turned); else upright.addListener(turned);
  function tick(dt) {
    if (paused || (upright.matches && mode === 'fight')) return;
    realTime(dt);
    if (mode === 'moves' && demo) {
      let run = dt * bend(); if (freeze > 0) { freeze -= dt; run = 0; }
      time += run || dt * 0.15; acc += run;
      while (acc >= C.DT) { acc -= C.DT; demo.tick(); if (f.events.length) events(); if (freeze > 0) { acc = 0; break; } }
      $('screen').querySelectorAll('.chip').forEach(n => n.classList.toggle('lit', +n.dataset.i <= demo.step));
      drawFight(run || dt * 0.1); if (demo.over) restartDemo(); return;
    }
    if (mode !== 'fight' && mode !== 'result') { time += dt; drawIdle(dt); return; }
    let run = dt;
    if (freeze > 0) { freeze -= dt; run = 0; }
    if (mode === 'fight' && !f.over) teach(dt);
    run *= slow * bend(); time += run || dt * 0.15; acc += run;
    while (acc >= C.DT) { acc -= C.DT; const inp = {}; if (tapped.ranged && !demo && f.p.s.ranged && f.p.heat < D.RANGED[f.p.s.ranged].cost) { play('blocked', { vol: 0.35 }); word('Not hot yet', f.p.x, -390, '#C9D3D7', 0.8); } for (const k of padKeys) { inp[k] = held[k] || tapped[k]; tapped[k] = false; } C.step(f, inp); // a quick tap always counts
      if (f.events.length) events(); if (freeze > 0) { acc = 0; break; } }
    drawFight(run || dt * 0.1); hud(dt); if (run && !f.over) { footsteps(run); heatUp(); }
    if (tip && !hush && (tipT -= dt) <= 0) { $('tip').hidden = true; tip = null; }
    if (mode === 'fight' && f.over && (endT -= dt) <= 0) result(f.over === 'win');
  }
  root.SSGame = { start, tick, held, get fight() { return f; }, get mode() { return mode; }, get save() { return save; }, ACT, reset() { save = fresh(); store(); title(); } };
  title(); requestAnimationFrame(frame);
})(window);
