/* Screens, input and the main loop. */
(function (root) {
  const D = root.SSData, C = root.SSCore, Art = root.SSArt, S = root.SSScene, Snd = root.SSSound, Guide = root.SSGuide, ctx = S.ctx;
  const $ = id => document.getElementById(id), KEY = 'scrapasaurs.v1';

  /* ---- saved progress ---- */
  const fresh = () => ({ robot: 'rex', robots: ['rex'], owned: [], equip: { rex: {}, trike: {} }, beaten: [], level: 'fighter', seen: {}, taught: {}, streak: 0, log: [], sound: true });
  let save = fresh();
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  // Older saves kept the fireball in the head slot; it is now a ranged attack.
  for (const e of Object.values(save.equip)) if (e && e.head) { if (D.PARTS[e.head]) e.ranged = e.head; delete e.head; }
  const store = () => {
    if (demo) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  let tune = {}; try { tune = JSON.parse(localStorage.getItem('scrapasaurs.tune')) || {}; } catch (e) {}
  Snd.on = save.sound;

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
  $('pause').onclick = () => pause();

  /* ---- state ---- */
  let mode = 'title', paused = false, f = null, G = {}, time = 0, slow = 1, freeze = 0, endT = 0, last = 0, acc = 0, flash = { p: 0, r: 0 }, trail = { p: 1, r: 1 }, tip = null, tipT = 0, lesson = null, shopSlot = 'ranged', shopG = null, hintNow = false, demo = null, demoId = 'triple', guideTab = 'own';

  const el = html => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
  function show(html, focus) {
    if (mode !== 'moves') demo = null;
    const s = $('screen'); s.innerHTML = html; s.scrollTop = 0;
    s.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { Snd.init(); play('click'); ACT[b.dataset.go](b.dataset.v); });
    if (focus !== false && !touch) { const b = s.querySelector('.go') || s.querySelector('button:not([disabled])'); if (b) b.focus({ preventScroll: true }); }
  }
  function layout() {
    const on = mode === 'fight' && !f.over && !paused;
    $('hud').hidden = mode !== 'fight'; $('pad').hidden = !(on && touch); $('keys').hidden = !(on && !touch);
    if (mode === 'fight') {
      const shot = D.RANGED[f.p.s.ranged]; $('ranged').hidden = !shot;
      $('keys').innerHTML = [['← →', 'Move'], ['A', 'Light'], ['Q', 'Heavy'], ['S', 'Block'], ['D', 'Dodge'], ...(shot ? [['F', shot.name, 'kF']] : []), ['W', 'Oil can', 'kW']].map(([k, n, id]) => `<span ${id ? `id="${id}"` : ''}><kbd>${k}</kbd>${n}</span>`).join('');
    }
  }

  /* ---- screens ---- */
  const levelPicker = () => `<div class="seg" role="group" aria-label="Level">${Object.entries(D.LEVELS).map(([k, l]) => `<button data-go="level" data-v="${k}" aria-pressed="${save.level === k}">${l.name}</button>`).join('')}</div>`;
  const soundBtn = () => `<button data-go="sound">Sound ${save.sound ? 'on' : 'off'}</button>`;
  function title() { mode = 'title'; f = null; S.clear(); shopG = Art.make(D.ROBOTS[save.robot] ? save.robot : 'rex', save.equip[save.robot]); layout(); show(`<div class="title"><h1>Scrapasaurs</h1><div class="row"><button class="go" data-go="map">Play</button>${soundBtn()}</div></div>`); }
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
    const list = [[null, { name: D.STOCK[shopSlot], note: 'Standard' }], ...Object.entries(D.PARTS).filter(([, p]) => p.slot === shopSlot)];
    show(`<div class="shop"><div class="name"><h2>${st.name}</h2>${save.robots.length > 1 ? `<button data-go="robot">Swap robot</button>` : ''}</div>
      <div class="panel"><div class="seg">${Object.entries(D.SLOTS).map(([k, n]) => `<button style="flex:1;padding:0 6px" data-go="shop" data-v="${k}" aria-pressed="${k === shopSlot}">${n}</button>`).join('')}</div>
      <div class="opts">${list.map(([id, p]) => { const own = !id || save.owned.includes(id), fits = !p.only || p.only === save.robot; return `<button data-go="wear" data-v="${id || ''}" ${own && fits ? '' : 'disabled'} aria-pressed="${(eq[shopSlot] || null) === id}">${p.name}<small>${!fits ? 'Only for ' + D.ROBOTS[p.only].name : own ? p.note : p.note + '. Win it in a fight'}</small></button>`; }).join('')}</div>
      <h3>Robot stats</h3>${bar('Health', st.hp / 160)}${bar('Speed', st.speed / 380)}${bar('Power', st.dmg / st.atkTime / 1.4)}${bar('Energy', st.regen / 50)}
      <div class="row"><button class="go" data-go="map">Done</button></div></div></div>`);
  }
  /* Moves page: pick a move on the right, watch it on the left. */
  const metMove = id => id.indexOf('.') < 0 || !!save.seen[id];
  function moves(id) {
    if (typeof id === 'string' && id) { const [a, b] = id.split('.'); if (a === 'tab') { guideTab = b; demoId = b === 'own' ? 'triple' : b + '.' + (Object.keys(Guide.FOES[b]).find(m => metMove(b + '.' + m)) || ''); } else { demoId = id; guideTab = b ? a : 'own'; } }
    mode = 'moves'; f = null; S.clear(); layout();
    const btn = k => (touch ? '' : { light: 'A', heavy: 'Q', ranged: 'F', block: 'S', dodge: 'D' }[k]), label = { light: 'Light', heavy: 'Heavy', ranged: 'Shoot', block: 'Block', dodge: 'Dodge' };
    const g = Guide.find(demoId), tabs = [['own', 'You', true], ...D.CUP.rivals.map(q => [q, { spike: 'Spike', grape: 'Grape', boss: 'Boss' }[q] || D.RIVALS[q].name, Object.keys(Guide.FOES[q]).some(m => metMove(q + '.' + m))])];
    const item = (key, o) => { const ok = metMove(key); return `<button data-go="moves" data-v="${key}" ${ok ? '' : 'disabled'} aria-pressed="${key === demoId}">${ok ? o.name : '???'}${ok ? '' : '<small>Meet it in a fight</small>'}</button>`; };
    const own = Object.entries(Guide.OWN), list = guideTab === 'own'
      ? `<h3>Attacks</h3><div class="opts">${own.filter(x => !x[1].combo).map(x => item(...x)).join('')}</div><h3>Combos</h3><div class="opts">${own.filter(x => x[1].combo).map(x => item(...x)).join('')}</div>`
      : `<h3>${D.RIVALS[guideTab].name}</h3><div class="opts">${Object.keys(Guide.FOES[guideTab]).map(m => item(guideTab + '.' + m, Guide.find(guideTab + '.' + m))).join('')}</div>`;
    show(`<div class="shop moves"><div class="name"><h2>${g.name}</h2><button data-go="map">Back</button></div><div class="panel">
      <div class="seg">${tabs.map(([k, n, ok]) => `<button style="flex:1;padding:0 4px" data-go="moves" data-v="tab.${k}" ${ok ? '' : 'disabled aria-label="Locked rival"'} aria-pressed="${k === guideTab}">${ok ? n : '?'}</button>`).join('')}</div>
      <div class="how"><div class="chips">${g.do.map((k, i) => `${i ? '<span>then</span>' : ''}<b class="chip ${k}" data-i="${i}">${btn(k) ? `<kbd>${btn(k)}</kbd>` : ''}${label[k]}</b>`).join('')}</div>
      <p>${g.look ? `<b>Spot it:</b> ${g.look}<br><b>${g.red ? "Can't block:" : 'Beat it:'}</b> ` : ''}${g.text}${g.part && !save.owned.includes(g.part) ? ` <b>Win the ${D.PARTS[g.part].name} first.</b>` : ''}</p></div>${list}</div></div>`, false);
    const on = $('screen').querySelector('.opts [aria-pressed=true]'); if (on && !touch) on.focus({ preventScroll: true });
    restartDemo();
  }
  function restartDemo() {
    demo = Guide.demo(demoId); f = demo.f; G = { p: Art.make('rex', { ranged: 'fire' }), r: Art.make(D.RIVALS[f.r.id].art) }; flash = { p: 0, r: 0 }; freeze = 0; acc = 0; hintNow = true;
    S.clear(); $('tip').hidden = true; tip = null; for (let i = 0; i < 40; i++) for (const k of ['p', 'r']) Art.animate(G[k], ...Art.poseFor(G[k], k, f, time), 0.03);
  }
  function result(win) {
    const id = f.r.id, r = D.RIVALS[id], secs = Math.round(f.t), clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    mode = 'result'; layout();
    if (!win) {
      const worst = Object.entries(f.stats.hitBy).sort((a, b) => b[1] - a[1])[0], m = worst && r.moves.find(q => q.id === worst[0]);
      const adv = m ? { block: 'Block just as it lands.', through: 'Roll towards it, just as it lands.', away: 'Dodge away before it lands.' }[m.strikes[0].best] : '';
      const near = f.r.hp / f.r.maxHp;
      show(`<div class="pop"><div class="box"><h2>Scrapped!</h2><p>${near < 0.25 ? 'So close! ' : ''}${r.name} had ${Math.ceil(near * 100)}% health left.</p>${m ? `<p><b>Watch out for the ${m.name.toLowerCase()}.</b> ${adv}</p>` : ''}
        <div class="row"><button class="go" data-go="fight" data-v="${id}">Rematch</button>${m ? `<button data-go="moves" data-v="${id}.${m.id}">Show me</button>` : ''}<button data-go="shop">Workshop</button><button data-go="map">Rust Cup</button></div>
        ${save.streak >= 3 && save.level !== 'rookie' ? '<p>Want slower rivals for a while?</p><button data-go="easier">Switch to Rookie</button>' : ''}</div></div>`); return;
    }
    const first = !save.beaten.includes(id); if (first) save.beaten.push(id);
    const trophy = r.boss && first; if (trophy && !save.robots.includes('trike')) save.robots.push('trike'); store();
    const left = Object.keys(D.PARTS).filter(p => !save.owned.includes(p)), slots = new Set(), pick = [];
    if (left.includes('fire')) { pick.push('fire'); slots.add('ranged'); }
    const rot = (save.log.length * 7) % Math.max(1, left.length);
    for (const p of [...left.slice(rot), ...left.slice(0, rot)]) if (pick.length < 3 && !slots.has(D.PARTS[p].slot)) { pick.push(p); slots.add(D.PARTS[p].slot); }
    show(`<div class="pop"><div class="box"><h2>${trophy ? 'You won the Rust Cup!' : 'Rival wrecked!'}</h2>
      <p>${trophy ? 'Sergeant Spike has joined your team. Pick him in the workshop. ' : ''}${clock} long, ${f.stats.perfect} perfect ${f.stats.perfect === 1 ? 'block' : 'blocks'}, ${f.stats.dodged} ${f.stats.dodged === 1 ? 'dodge' : 'dodges'}.</p>
      ${pick.length ? `<h3 style="margin:0">Choose one part to keep</h3><div class="opts">${pick.map(p => `<button data-go="take" data-v="${p}">${D.PARTS[p].name}<small>${D.PARTS[p].note}</small></button>`).join('')}</div>` : '<button class="go" data-go="map">Back to the cup</button>'}</div></div>`);
  }
  const ACT = {
    map, shop, moves, title, resume,
    fight: start,
    level(v) { save.level = v; save.streak = 0; store(); map(); },
    sound() { save.sound = !save.sound; Snd.on = save.sound; store(); mode === 'title' ? title() : paused ? pause() : map(); },
    wear(v) { const e = save.equip[save.robot]; if (v) e[shopSlot] = v; else delete e[shopSlot]; store(); shop(); },
    robot() { const i = save.robots.indexOf(save.robot); save.robot = save.robots[(i + 1) % save.robots.length]; store(); shop(); },
    take(v) { save.owned.push(v); const p = D.PARTS[v], who = p.only || save.robot; (save.equip[who] = save.equip[who] || {})[p.slot] = v; store(); shop(p.slot); },
    easier() { save.level = 'rookie'; save.streak = 0; store(); start(f.r.id); },
    quit() { paused = false; map(); },
  };

  /* ---- fight ---- */
  function start(id, opts) {
    S.clear(); letGo(); paused = false; mode = 'fight'; demo = null; S.floorAt = 0;
    f = C.createFight(Object.assign({ robot: save.robot, equip: save.equip[save.robot], rival: id, level: save.level, tune, seed: (Date.now() % 1e9) | 0 }, opts));
    G = { p: Art.make(save.robot, save.equip[save.robot]), r: Art.make(D.RIVALS[id].art) };
    flash = { p: 0, r: 0 }; trail = { p: 1, r: 1 }; endT = 0; slow = 1; freeze = 0; lesson = null; acc = 0; pop = {};
    $('pName').textContent = f.p.s.name; $('rName').textContent = f.r.d.name; $('screen').innerHTML = ''; if (document.activeElement) document.activeElement.blur();
    $('heat').innerHTML = f.p.s.ranged ? '<i></i>'.repeat(D.PLAYER.heatMax) : ''; layout();
    S.camera(D.ARENA / 2, 1500, 0, true);
    say(save.taught.hit ? f.r.d.name : touch ? 'Get close and press Light' : 'Get close and press A', '', save.taught.hit ? 1.4 : 5);
  }
  function pause() { if (mode !== 'fight' || f.over) return; paused = true; letGo(); layout(); show(`<div class="pop"><div class="box"><h2>Paused</h2><div class="row"><button class="go" data-go="resume">Keep fighting</button><button data-go="quit">Leave fight</button>${soundBtn()}</div></div></div>`); }
  function resume() { paused = false; $('screen').innerHTML = ''; if (document.activeElement) document.activeElement.blur(); letGo(); layout(); }
  function say(text, cls, secs) {
    if (demo) return; tip = text; tipT = secs; const t = $('tip'); t.textContent = text; t.className = cls || ''; t.hidden = false; }
  const play = n => { if (mode !== 'moves' || n === 'click') Snd.play(n); };
  const word = (w, x, y, col, s) => S.add({ k: 'word', word: w, x, y, vy: -90, life: 0.8, col, s: s || 1 });

  function events() {
    const p = f.p, r = f.r, top = G.r.h, mx = (p.x + r.x) / 2;
    for (const e of f.events) switch (e.type) {
      case 'swing': play('swing'); break;
      case 'heavy': play('heavy'); break;
      case 'hitRival': { flash.r = 0.09; const x = r.x + Math.sign(p.x - r.x) * Math.min(Math.abs(p.x - r.x) - 60, r.d.half * 0.9), y = -R(120, 190); S.burst(x, y, e.heavy ? 165 : e.big ? 100 : 70); S.sparks(x, y, e.heavy ? 26 : e.big ? 14 : 8, '#FFE27A', e.heavy ? 1100 : 700); if (e.heavy) S.add({ k: 'ring', x, y, life: 0.35, s: 300 }); play(e.heavy ? 'thud' : 'hit'); if (e.big) play('bigHit'); freeze = e.heavy ? 0.13 : e.big ? 0.07 : 0.04; S.kick(e.heavy ? 18 : e.big ? 8 : 4); if (e.open) word('Crunch!', x, y - 100, '#FFE27A', 0.75);
        if (!demo && !save.taught.hit) { save.taught.hit = 1; store(); say('Good! Now watch how he moves', '', 2.5); } break; }
      case 'hitPlayer': flash.p = 0.12; S.burst(p.x, -170, e.big ? 125 : 90, '#F0694F'); S.sparks(p.x, -170, 14, '#FFF6DC'); play('ouch'); freeze = 0.09; S.kick(16); break;
      case 'blocked': S.sparks(p.x + p.dir * 150, -170, 10, '#8FD0CE'); play('clang'); S.kick(5); word('Blocked', p.x, -360, '#8FD0CE', 0.8); break;
      case 'perfect': S.burst(p.x + p.dir * 160, -170, 150, '#FFFFFF'); S.sparks(p.x + p.dir * 160, -170, 26, '#8FD0CE', 1100); S.add({ k: 'ring', x: p.x + p.dir * 160, y: -170, life: 0.4, s: 330 }); play('parry'); freeze = 0.15; S.kick(10); word('Perfect block!', p.x, -380, '#FFFFFF', 1.1); break;
      case 'guardBreak': word('Out of energy!', p.x, -380, '#F0694F', 0.85); break;
      case 'dodged': word('Dodged!', p.x, -330, '#FFF6DC', 0.8); break;
      case 'dodge': play('dodge'); S.puffs(p.x, -10, 6, 'rgba(255,246,220,.6)'); break;
      case 'wind': { if (demo) { hintNow = true; break; } const id = r.id + '.' + e.move; hintNow = f.level.hints === 'always' || (f.level.hints === 'learning' && (save.seen[id] || 0) < 3); save.seen[id] = (save.seen[id] || 0) + 1; play(e.red ? 'warnR' : 'warnY'); break; }
      case 'strike': play(['slam', 'stomp', 'pounce'].includes(e.move) ? 'thud' : e.move === 'fire' ? 'fire' : 'swing');
        if (e.move === 'slam') { const x = r.x + r.dir * 540; S.puffs(x, -10, 18, '#C9B99A', 1.6); S.add({ k: 'wave', x, y: 4, life: 0.4, s: 260 }); S.kick(24); }
        if (e.move === 'stomp' || e.move === 'pounce') { S.puffs(r.x, -10, 16, '#C9B99A', 1.4); S.add({ k: 'wave', x: r.x, y: 4, life: 0.4, s: e.move === 'stomp' ? 400 : 260 }); S.kick(20); } break;
      case 'leap': play('dodge'); S.puffs(r.x, -10, 10, 'rgba(255,246,220,.6)'); break;
      case 'crash': play('boom'); S.kick(26); S.puffs(r.x + r.dir * 130, -90, 16, '#5F6870', 1.5); word('Crash!', r.x, -top - 60, '#FFE27A', 1.2); break;
      case 'stun': play('stun'); if (!demo && !save.taught.heavy && save.taught.hit) { save.taught.heavy = 1; store(); say(touch ? 'Stunned! Now hit him with Heavy' : 'Stunned! Now press Q for a heavy hit', '', 2.2); } if (r.d.boss || save.beaten.length < 1) word('Stunned!', r.x, -top - 90, '#FFE27A'); break;
      case 'roar': play('roar'); S.kick(22); say('The boiler is overheating!', 'red', 2); break;
      case 'shoot': play('fire'); S.puffs(p.x + p.dir * 210, -235, 5, D.RANGED[e.kind].color); break;
      case 'burst': { const c = D.RANGED[e.kind].color; S.burst(e.x, -235, 130, c); S.puffs(e.x, -235, 12, c, 1.4); S.sparks(e.x, -235, 16, '#FFE27A'); play('bigHit'); S.kick(10); break; }
      case 'drink': play('drink'); break;
      case 'healed': play('heal'); word('+' + D.PLAYER.canHeal, p.x, -350, '#8FD0CE'); break;
      case 'dead': play('boom'); freeze = 0.25; if (e.who === 'r') S.explode(G.r, r.x, r.dir); else S.explode(G.p, p.x, p.dir);
        endT = 2.6; $('tip').hidden = true; tip = null; layout(); setTimeout(() => play(e.who === 'r' ? 'win' : 'lose'), 700);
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
      if (held[need] || tapped[need] || lesson.t > 5) { if (held[need] || tapped[need]) { save.taught[need] = 1; store(); } lesson = null; slow = 1; tipT = 0; }
      return;
    }
    if (!s || !(r.state === 'wind' || (r.state === 'act' && s.travel > 900 && !r.hit))) return;
    const need = s.red ? 'dodge' : 'block', d = Math.abs(f.p.x - r.x), left = (r.state === 'wind' ? r.dur - r.t : 0) + (s.travel > 900 ? Math.max(0, d - s.b - 60) / s.travel : 0);
    if (save.taught[need] || f.p.state !== 'idle' || d > s.b + (s.travel || 0) * s.act + 60 || left > 0.16 || s.air) return;
    const key = touch ? (s.red ? 'Dodge' : 'Block') : (s.red ? 'D' : 'S');
    lesson = { red: !!s.red, t: 0 }; slow = 0.03;
    say(s.red ? `Red eyes: you can't block this. Press ${key} to dodge!` : `Yellow eyes: press ${key} to block!`, s.red ? 'red' : 'yellow', 9);
  }

  let pop = {};
  function hud(dt) {
    const p = f.p, r = f.r;
    for (const [k, o, side] of [['p', p, '.me'], ['r', r, '.foe']]) {
      const v = o.hp / o.maxHp; trail[k] += (v - trail[k]) * (1 - Math.exp(-(trail[k] > v ? 2.2 : 20) * dt));
      const q = pop[k] || (pop[k] = [document.querySelector(side + ' .hp .fill'), document.querySelector(side + ' .hp .trail')]);
      q[0].style.transform = `scaleX(${v})`; q[1].style.transform = `scaleX(${trail[k]})`;
    }
    const st = document.querySelector('.st'); st.firstElementChild.style.transform = `scaleX(${Math.max(0, p.st) / D.PLAYER.stamina})`; st.classList.toggle('low', p.st < 20);
    [...$('heat').children].forEach((n, i) => n.classList.toggle('lit', i < p.heat));
    $('cans').textContent = p.cans; document.querySelector('.can').classList.toggle('off', !p.cans); const cold = !p.s.ranged || p.heat < D.RANGED[p.s.ranged].cost; $('ranged').classList.toggle('off', cold);
    if ($('kF')) $('kF').className = cold ? 'off' : ''; if ($('kW')) { $('kW').className = p.cans ? '' : 'off'; $('kW').lastChild.textContent = `Oil can (${p.cans})`; }
  }

  function drawFight(dt) {
    const p = f.p, r = f.r, boss = r.d.boss, d = Math.abs(p.x - r.x), phone = innerHeight < 500; // on phones, keep robots clear of the buttons
    S.free = !!demo; // demos may look past the arena's edge to stay centred
    const tall = innerWidth <= 820 && innerHeight > innerWidth, room = tall ? 1 : phone ? 0.42 : innerWidth > 870 ? 0.54 : 0.45;
    if (demo) { S.floorAt = tall ? 0.36 : 0; S.camera((p.x + r.x) / 2 + (1 - room) / 2 * innerWidth / S.scale, (d + (boss ? 900 : 640)) / room, dt, demo.fresh !== false); demo.fresh = false; }
    else if (!f.over) S.camera((p.x * 1.08 + r.x) / 2.08, Math.max(boss ? 1750 : 1400, Math.min(2300, d + (boss ? 1150 : phone ? 1120 : 820))), dt);
    for (const [k, o] of [['p', p], ['r', r]]) { const [q, sp] = Art.poseFor(G[k], k, f, time); Art.animate(G[k], q, sp, dt); flash[k] = Math.max(0, flash[k] - dt); }
    S.begin(r.id, boss ? 740 : 500, touch, time, dt);
    const s = r.move && r.move.strikes[r.si], winding = r.state === 'wind' || r.state === 'air', tell = winding || r.state === 'act';
    const rival = () => {
      if (r.state === 'dead') return;
      const hot = r.phase === 2 && r.move && r.move.id === 'fire' && tell;
      S.fighter(G.r, r.x, r.dir, r.airH, { flash: flash.r > 0, eye: tell ? (s.red ? '#FF3B22' : '#FFC400') : r.state === 'stun' ? '#FFFFFF' : 0, core: hot ? '#FF5A1F' : r.phase === 2 ? '#A83A1C' : 0 });
      if (r.phase === 2 && Math.random() < 0.16) S.puffs(r.x - r.dir * 90, -430, 1, 'rgba(60,50,60,.7)', 1.3);
      if (winding && r.move.id === 'charge' && Math.random() < 0.3) S.puffs(r.x + r.dir * 30, -8, 1, 'rgba(255,246,220,.5)');
      if (r.state === 'stun') for (let i = 0; i < 3; i++) { const a = time * 4 + i * 2.1; ctx.save(); ctx.translate(r.x + r.dir * (boss ? 330 : 80) + Math.cos(a) * 95, -(boss ? 470 : G.r.h) - 40 + Math.sin(a) * 20); ctx.scale(19, 19); ctx.fillStyle = '#FFE27A'; ctx.strokeStyle = '#23272E'; ctx.lineWidth = 0.22; ctx.fill(S.STAR); ctx.stroke(S.STAR); ctx.restore(); }
    };
    const player = () => {
      if (p.state === 'dead') return;
      const roll = p.state === 'dodge' && p.t < D.PLAYER.dodgeTime ? p.dd * p.dir * Math.PI * 2 * (p.t / D.PLAYER.dodgeTime) : 0;
      S.fighter(G.p, p.x, p.dir, 0, { flash: flash.p > 0, roll, ghost: p.state === 'dodge' || (p.safe > 0 && Math.sin(time * 40) > 0) });
      if (p.state === 'block') { ctx.save(); ctx.translate(p.x, 0); ctx.scale(p.dir, 1); ctx.lineCap = 'round'; const fr = p.t < f.level.perfect && p.freshBlock; for (const [c, w] of [['#23272E', 36], [fr ? '#FFFFFF' : '#8FD0CE', 23]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(172, -330); ctx.quadraticCurveTo(236, -170, 172, -12); ctx.stroke(); } ctx.restore(); }
      if (p.state === 'heal') { ctx.save(); ctx.translate(p.x + p.dir * 95, -350); ctx.rotate(p.dir * -2.2); ctx.fillStyle = '#1F8A8C'; ctx.strokeStyle = '#23272E'; ctx.lineWidth = 6; ctx.beginPath(); ctx.rect(-24, -30, 48, 60); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F2B632'; ctx.beginPath(); ctx.rect(-9, -48, 18, 18); ctx.fill(); ctx.stroke(); ctx.restore(); }
    };
    if ((p.state === 'dodge' && p.under) || r.state === 'act' || (r.state === 'rec' && r.move && r.move.stuck)) { player(); rival(); } else { rival(); player(); }
    if (r.state === 'act' && r.move.id === 'fire') for (let i = 0; i < 3; i++) S.add({ k: 'puff', x: r.x + r.dir * 470, y: -235, vx: r.dir * R(250, 900), vy: R(60, 420), life: R(0.25, 0.5), col: ['#F2B632', '#F0813F', '#E0523C'][i], s: R(30, 56) });
    for (const q of f.shots) S.shot(q, -235, time);
    if (winding && hintNow) S.hint(r.x + r.dir * (boss ? -110 : 60), -(boss ? 540 : G.r.h + 100) - r.airH, s.red, r.state === 'air' ? 1 : r.t / r.dur);
    S.end(dt);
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
    if (mode === 'moves' && demo) {
      let run = dt; if (freeze > 0) { freeze -= dt; run = 0; }
      time += run || dt * 0.15; acc += run;
      while (acc >= C.DT) { acc -= C.DT; demo.tick(); if (f.events.length) events(); if (freeze > 0) { acc = 0; break; } }
      $('screen').querySelectorAll('.chip').forEach(n => n.classList.toggle('lit', +n.dataset.i <= demo.step));
      drawFight(run || dt * 0.1); if (demo.over) restartDemo(); return;
    }
    if (mode !== 'fight' && mode !== 'result') { time += dt; drawIdle(dt); return; }
    let run = dt;
    if (freeze > 0) { freeze -= dt; run = 0; }
    if (mode === 'fight' && !f.over) teach(dt);
    run *= slow; time += run || dt * 0.15; acc += run;
    while (acc >= C.DT) { acc -= C.DT; const inp = {}; for (const k of padKeys) { inp[k] = held[k] || tapped[k]; tapped[k] = false; } C.step(f, inp); // a quick tap always counts
      if (f.events.length) events(); if (freeze > 0) { acc = 0; break; } }
    drawFight(run || dt * 0.1); hud(dt);
    if (tip && (tipT -= dt) <= 0) { $('tip').hidden = true; tip = null; }
    if (mode === 'fight' && f.over && (endT -= dt) <= 0) result(f.over === 'win');
  }
  root.SSGame = { start, tick, held, get fight() { return f; }, get mode() { return mode; }, get save() { return save; }, ACT, reset() { save = fresh(); store(); title(); } };
  title(); requestAnimationFrame(frame);
})(window);
