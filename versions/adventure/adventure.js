/* The map, the crates and the Workshop: everything on screen between two fights. The rules are in rules.js, the items in loot.js. */
(function (root) {
  const A = root.SSAdventure, Loot = root.SSLoot, Gear = root.SSGear, Show = root.SSGearShow, STEPS = A.steps, K = root.Kit, { S, Art } = K, GAMES = K.collect; K.collect = null;
  const { COLORS, STATS, SLOTS, ORDER } = Loot, { at, won, isOpen, beaten, record, all, hard, next, wants } = A, LV = A.LV, on = l => `on ${K.LEVELS[l].name}`, harder = s => LV[A.rank(s.level) + 1];
  const SKULL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2C6.5 2 3 5.7 3 10.4c0 2.7 1.2 4.6 3 5.9V20h3v-2h1.6v2h2.8v-2H15v2h3v-3.7c1.8-1.3 3-3.2 3-5.9C21 5.7 17.5 2 12 2ZM6 10.8a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0ZM13.4 10.8a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0Z"/></svg>';
  const BOLT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 1 4 13.5h6.2L8.5 23 19 9.8h-6.6Z"/></svg>';
  const ICON = Object.fromEntries(Object.entries({
    weapon: 'M21 2 9.5 11.5l3 3L22 3ZM8 12.5 5.6 14.9 7 16.3l-4.6 4.2 1.1 1.1L8.2 17l1.4 1.4L12 16Z',
    helmet: 'M12 3C6.500 3 3 7 3 12.500V19h6v-6h12v-1C21 7 17.500 3 12 3ZM11 15v4h9l1-4Z',
    body: 'M7 3 2 6l2 5 2-.800V21h12V10.200l2 .800 2-5-5-3c-1 2-2.500 3-5 3S8 5 7 3Z',
    legs: 'M7 2h8v10l6 4v5H5v-5h2Z',
    tail: 'M2 20C8 20 9 16 11 13l2 2C11 19 8 23 2 23ZM16 2l1.200 2.600L20 3.600 19.400 6.400 22 7.600 19.600 9.200 20.500 12l-2.800-.700L16.400 14 14.700 11.700 12 12.200 12.900 9.500 10.600 7.800 13.300 6.900 13.200 4 15.200 5Z',
    boiler: 'M13 1c.500 4 5.500 6 5.500 12.500A6.500 6.500 0 0 1 12 20.500 6.500 6.500 0 0 1 5.500 14C5.500 10 8 9 8.500 6c1.500 1 2 2 2 3.500C12.500 8 13.500 5 13 1ZM5 21.500h14V24H5Z',
  }).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`]));
  const ORB = '<svg class="orb" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.500"/><path d="M7 10.500a5.500 5.500 0 0 1 5-4.500"/></svg>', STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.500 3.200 6.900 7.500.900-5.500 5.200 1.400 7.500-6.600-3.700L5.400 22l1.400-7.500L1.300 9.300l7.500-.900Z"/></svg>';
  const box = h => `<div class="pop"><div class="box">${h}</div></div>`, might = s => Loot.might(at(s).worn), paintSoon = fn => requestAnimationFrame(() => fn(document.getElementById('screen')));
  const chip = c => `<em class="rare" style="--c:${COLORS[c].col};--k:${COLORS[c].ink}">${COLORS[c].name}</em>`;
  /* Three bars that tell the eight weapons apart. */
  const bars = q => `<span class="bars">${['Fast', 'Strong', 'Long'].map((n, i) => `<i>${n}<u>${'<b class="on"></b>'.repeat(q.bars[i])}${'<b></b>'.repeat(5 - q.bars[i])}</u></i>`).join('')}</span>`;

  /* ---- a picture of one item: that part of Rustjaw, in the item's colour ---- */
  const VIEW = { weapon: { jaws: [120, -262, 240], hammer: [160, -235, 340], claws: [120, -170, 300], drill: [170, -175, 330], anchor: [120, -110, 330], tachi: [190, -185, 390], great: [200, -170, 440], twin: [90, -165, 500] }, helmet: [98, -318, 250], body: [6, -172, 250], legs: [12, -52, 260], tail: [-160, -132, 240], boiler: [-82, -186, 230] };
  function picture(c, q) {
    const dpr = Math.min(2, root.devicePixelRatio || 1), h = Math.max(40, c.clientHeight), w = Math.max(50, c.clientWidth); c.width = w * dpr; c.height = h * dpr; const x = c.getContext('2d');
    const worn = Object.assign(Loot.plain(), { [q.slot]: q }), m = { weapon: worn.weapon.t, legs: worn.legs.t, worn }, f = { m, w: Gear.weapon(m), p: { state: 'idle', t: 0, walk: 0, dir: 1, combo: 0 } }, g = Art.make('rex', Show.equip(m)), pose = Art.poseFor(g, 'p', f, 1)[0]; if (q.slot === 'weapon') pose.arm = { hammer: -52, drill: -6, tachi: 4, great: -4, twin: -8 }[q.t] || pose.arm; if (q.slot === 'helmet' || q.t === 'jaws') pose.jaw = 6; Art.animate(g, pose, 999, 1);
    const col = COLORS[q.c].col, glow = x.createRadialGradient(c.width / 2, c.height / 2, 0, c.width / 2, c.height / 2, Math.max(c.width, c.height) * 0.6); glow.addColorStop(0, '#FFFFFF'); glow.addColorStop(1, col); x.globalAlpha = 0.75; x.fillStyle = glow; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1;
    const v = q.slot === 'weapon' ? VIEW.weapon[q.t] : VIEW[q.slot], z = Math.min(w / v[2], h / (v[2] * 0.72)) * dpr; x.translate(c.width / 2, c.height / 2); x.scale(z, z); x.translate(-v[0], -v[1]); Art.draw(x, g, {}); if (q.t === 'anchor') { Show.extra(x, g, f, 1, false); Show.extra(x, g, f, 1, true); }
  }
  const find = (s, id) => { const L = at(s); return L.box && L.box.id === +id ? L.box : L.bag.find(q => q.id === +id) || Object.values(L.worn).find(q => q.id === +id); };
  const pictures = (el, s) => el.querySelectorAll('canvas[data-item]').forEach(c => { const q = c.dataset.item === '0' ? at(s).worn[c.dataset.slot] : find(s, c.dataset.item); if (q) picture(c, q); }); // and the chosen card stays in sight when the list is long
  const chosen = el => { const b = el.querySelector('.rack .look'); if (b) b.scrollIntoView({ block: 'nearest' }); };

  /* ---- numbers ---- */
  const HOW = { attack: 'Every hit does more', critical: 'Lucky hits come more often and hit harder', health: 'More health', block: 'Every hit hurts less, and perfect blocks are easier', dodge: 'After a good roll he glows: hits harder and takes less', speed: 'Runs and strikes faster, and the fire is ready sooner' };
  const statList = q => Object.entries(Loot.stats(q)).map(([k, v]) => `${STATS[k]} ${v}`).join(', ');
  /* New against old, stat by stat, with an arrow. */
  const versus = (q, old) => { const a = Loot.stats(q), b = Loot.stats(old), row = (n, x, y, big) => `<div class="${big ? 'sum' : ''}"><span>${n}</span><i>${y || '-'}</i><b class="${x > y ? 'up' : x < y ? 'down' : ''}">${x > y ? '&#9650;' : x < y ? '&#9660;' : '='} ${x || 0}</b></div>`; return `<div class="versus">${SLOTS[q.slot].stats.filter(k => a[k] || b[k]).map(k => row(STATS[k], a[k] || 0, b[k] || 0)).join('')}${row('Power', Loot.power(q), Loot.power(old), true)}</div>`; };

  /* ---- a crate falls out of every beaten enemy ---- */
  let film = null; const calm = K.calm;
  const crateBox = (s, i, title) => `<div class="pop"><div class="box loot"><canvas class="crate" aria-hidden="true"></canvas><div class="side2"><h2>${title}</h2><p>${i < 0 ? 'There is a crate you have not opened yet.' : `${STEPS[i].name} dropped a crate!`}</p><button class="go" data-go="crate">Open it</button></div></div></div>`;
  function opened(s) {
    const L = at(s), q = L.box, old = L.worn[q.slot], W = q.slot === 'weapon' && Gear.PARTS[q.t], out = old.id ? Loot.squeezed(L, old) : null, gone = Loot.squeezed(L, q), full = gone === q, note = a => `<small>${a === old ? 'old one' : 'weakest spare'}: +${Loot.worth(a)} scrap</small>`;
    return `<div class="pop"><div class="box loot open" style="--c:${COLORS[q.c].col}"><canvas class="crate" aria-hidden="true"></canvas><div class="side2"><h2>${Loot.title(q)}</h2><p>${chip(q.c)} ${SLOTS[q.slot].name}</p>${W ? `<div class="kind"><small>${W.note}</small>${bars(W)}</div>` : ''}${versus(q, old)}<p class="was">You wear: ${Loot.title(old)}${old.c ? `, ${COLORS[old.c].name.toLowerCase()}` : ''}</p>
      <div class="row"><button class="${Loot.power(q) >= Loot.power(old) ? 'go' : ''}" data-go="loot" data-v="wear">Wear${out ? note(out) : ''}</button><button data-go="loot" data-v="keep" ${full ? 'disabled' : ''}>Keep${full ? '<small>your spares are better</small>' : gone ? note(gone) : ''}</button><button data-go="loot" data-v="scrap">Scrap<small>+${Loot.worth(q)}</small></button></div></div></div></div>`;
  }
  /* The crate shakes, light in the item's colour leaks out, it bursts, and the item jumps up. Rarer items take longer and burst bigger. */
  function play(canvas, q, instant) {
    const me = film = { t: instant ? 9 : 0, q }, x = canvas.getContext('2d'), dpr = Math.min(2, root.devicePixelRatio || 1), W = canvas.clientWidth || 300, H = canvas.clientHeight || 300; canvas.width = W * dpr; canvas.height = H * dpr; const z = Math.min(W, H) / 300 * dpr, INK = K.INK;
    const pic = document.createElement('canvas'), bang = q ? 0.75 + q.c * 0.17 : 1e9, col = q ? COLORS[q.c].col : '#fff', bits = []; let last = 0, burst = false, knocks = 0;
    if (q) { Object.defineProperty(pic, 'clientWidth', { value: 230 }); Object.defineProperty(pic, 'clientHeight', { value: 166 }); picture(pic, q); }
    const plate = (a, b, w, h, f) => { x.fillStyle = f; x.beginPath(); x.rect(a, b, w, h); x.fill(); x.stroke(); };
    const crate = (shake, leak) => { x.save(); x.translate(0, 62); x.rotate(shake * 0.06); x.translate(shake * 7, -Math.abs(shake) * 10); x.lineWidth = 7; x.strokeStyle = INK; x.lineJoin = 'round'; if (leak > 0) { x.save(); x.globalAlpha = leak; x.fillStyle = col; for (let i = 0; i < 9; i++) { x.save(); x.translate(0, -62); x.rotate(-1.2 + i * 0.3); x.beginPath(); x.moveTo(-6, 0); x.lineTo(-16, -190 * leak); x.lineTo(16, -190 * leak); x.lineTo(6, 0); x.fill(); x.restore(); } x.restore(); }
      plate(-82, -62, 164, 112, '#C97B3A'); x.strokeStyle = '#8E4F1D'; x.lineWidth = 5; for (const y of [-26, 12]) { x.beginPath(); x.moveTo(-76, y); x.lineTo(76, y); x.stroke(); } x.strokeStyle = INK; x.lineWidth = 7; plate(-88, -66, 26, 122, '#8C959C'); plate(62, -66, 26, 122, '#8C959C'); plate(-94, -88, 188, 30, '#5F6870'); plate(-20, -84, 40, 44, leak > 0 ? col : '#F2B632'); x.fillStyle = INK; x.beginPath(); x.arc(0, -66, 7, 0, 7); x.fill(); x.restore(); };
    (function loop(now) {
      if (film !== me || !canvas.isConnected) return; const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; me.t += dt; const t = me.t; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, canvas.width, canvas.height); x.translate(canvas.width / 2, canvas.height / 2); x.scale(z, z);
      if (!q) { const u = t % 1.7; if (u < 0.5 && knocks !== Math.floor(t / 1.7)) { knocks = Math.floor(t / 1.7); K.play('crate', { vol: 0.6 }); } crate(u < 0.5 ? Math.sin(u * 44) * (0.5 - u) * 2 : 0, 0); }
      else if (t < bang) { const u = t / bang; if (Math.floor(u * 3) >= knocks) { knocks++; K.play('crate', { rate: 0.9 + knocks * 0.15 }); } crate(Math.sin(t * 46) * (0.25 + u), Math.max(0, (u - 0.35) / 0.65)); }
      else {
        if (!burst) { burst = true; if (!instant) { K.play('drop' + q.c); if (navigator.vibrate) try { navigator.vibrate(q.c > 2 ? [30, 40, 80] : 25); } catch (e) {} } if (!instant && !calm.matches) for (let i = 0; i < 14 + q.c * 16; i++) { const a = Math.random() * 6.28, v = 160 + Math.random() * (300 + q.c * 90); bits.push({ x: 0, y: 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, r: Math.random() * 6, s: 6 + Math.random() * 9, c: i % 3 ? col : i % 2 ? '#C97B3A' : '#FFFFFF' }); } me.opened && me.opened(); }
        const u = t - bang, pop = instant ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * 13), rays = q.c > 0 ? 8 + q.c * 2 : 0; x.save(); x.rotate(calm.matches ? 0 : t * 0.25); x.fillStyle = col; x.globalAlpha = 0.28 + q.c * 0.09; for (let i = 0; i < rays; i++) { x.rotate(6.2832 / rays); x.beginPath(); x.moveTo(0, 0); x.lineTo(-20 - q.c * 3, -240); x.lineTo(20 + q.c * 3, -240); x.fill(); } x.restore();
        if (u < 0.18 && !instant) { x.fillStyle = '#FFFFFF'; x.globalAlpha = 1 - u / 0.18; x.beginPath(); x.arc(0, 0, 60 + u * 900, 0, 7); x.fill(); x.globalAlpha = 1; }
        for (const b of bits) { b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * 6; if (b.y > 200) continue; x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.c; x.fillRect(-b.s, -b.s * 0.6, b.s * 2, b.s * 1.2); x.restore(); }
        x.save(); const y = Math.sin(t * 2) * 5; x.translate(0, y); x.scale(pop, pop); x.lineWidth = 9; x.strokeStyle = INK; x.beginPath(); x.roundRect ? x.roundRect(-119, -87, 238, 174, 20) : x.rect(-119, -87, 238, 174); x.stroke(); x.save(); x.clip(); x.fillStyle = '#FFFFFF'; x.fillRect(-119, -87, 238, 174); x.drawImage(pic, -119, -87, 238, 174); x.restore(); x.lineWidth = 7; x.strokeStyle = col; x.beginPath(); x.roundRect ? x.roundRect(-111, -79, 222, 158, 14) : x.rect(-111, -79, 222, 158); x.stroke(); x.restore();
      }
      requestAnimationFrame(loop);
    })(0); return me;
  }
  const startCrate = () => { film = null; paintSoon(el => { const c = el.querySelector('.crate'); if (c && !(film && film.q)) play(c, null, false); }); }; // unless he was quicker and has already opened it

  /* Is this fight too much for his items? */
  const weak = (s, i) => might(s) < wants(s, i) * 0.85;

  /* ---- after a fight ---- */
  let ended = null;
  A.result = (s, i, win, r, clock) => {
    if (win) r.title = { rampage: 'All wrecked!', showdown: 'Scrapped!', titan: 'Titan down!' }[STEPS[i].game]; const F = A.fresh || {}, tally = `<div class="tally">${(r.tally || []).map(([n, v]) => `<div><b>${v}</b>${n}</div>`).join('')}<div><b>${clock}</b>time</div></div>`; ended = { i, F, title: r.title, tally };
    if (win) { startCrate(); return crateBox(s, i, r.title); }
    const frail = weak(s, i); // too weak for him? Then say so
    return box(`<h2>${r.title}</h2>${F.left ? `<p><b>${STEPS[i].game === 'rampage' ? `${F.left}% of them were left` : `He had ${F.left}% left`}${F.best ? '. Your closest yet!' : ''}</b></p>` : ''}${frail ? `<p class="unlock"><b>${BOLT}Your Power is ${might(s)}. This fight wants ${wants(s, i)}.</b><br>Win more items first!</p>` : r.lines.map(t => `<p>${t}</p>`).join('')}${tally}<div class="row"><button class="go" data-go="fight">Rematch</button><button data-go="title">Map</button></div>${!frail && s.streak >= 3 && K.lower(s.level) ? `<button data-go="easier">Try ${K.LEVELS[K.lower(s.level)].name}, it is slower</button>` : ''}`);
  };
  /* Once he has dealt with the item. */
  function finished(s, did) {
    const { i, F, title, tally } = ended, r = record(s, i) || {}, n = next(s), more = n >= 0 && weak(s, n), go = n >= 0 ? `<button class="go" data-go="fight" data-v="${n}">Next: ${STEPS[n].name}</button>` : '', q = STEPS[i], again = `<button data-go="fight" data-v="${i}">Again</button>`;
    if (F.all) return box(`<h2>You beat them all ${on(s.level)}!</h2><p>Every crew, every rival, every giant and all eight bosses. Rustjaw is the champion.</p>${A.gate(s).open ? '' : '<p><b>Now find the way into the Cloud!</b></p>'}${tally}<div class="row"><button class="go" data-go="title">See the map</button></div>`);
    const g = A.gate(s), orb = F.cloud ? '<p class="unlock"><b>The Cloud is open!</b><br>You will find it on the map</p>' : g.open || F.orb === undefined ? '' : F.orb ? `<p class="unlock"><b>${ORB}+1 mythic orb! ${Math.min(A.ORBS, g.orbs)} of ${A.ORBS}</b></p>` : '<p><b>No mythic orb this time: you used oil</b></p>';
    const news = orb ? orb : F.boss !== undefined ? `<p class="unlock"><b>Boss unlocked: ${STEPS[F.boss].name}!</b><br>He drops the ${Gear.PARTS[STEPS[F.boss].drops].name}</p>` : F.best ? `<p><b>Your best win yet: ${r.b}% health left</b></p>` : F.cap && q.row < 7 ? '<p class="unlock"><b>You can now power up your items further!</b></p>' : more ? `<p><b>${STEPS[n].name} wants Power ${wants(s, n)}. Win more items first!</b></p>` : '';
    return box(`<h2>${did}</h2><p class="mine"><b>${BOLT}Power ${might(s)}</b></p>${news}${tally}<div class="row">${go + again}<button data-go="shop">Workshop</button><button data-go="title">Map</button></div>`);
  }
  /* Buttons that belong to these screens. Returns new html, 'title' for the map, or nothing. */
  A.act = (go, v, s, mode) => {
    if (go === 'login') return root.SSLogin.act(v);
    const L = at(s);
    if (go === 'crate') { const q = L.box; if (!q) return 'title'; const b = document.querySelector('.loot .go'); if (b) b.disabled = true; const c = document.querySelector('.crate'); if (!c) return 'title'; const m = play(c, q, false); m.opened = () => setTimeout(() => { if (film !== m) return; K.show(opened(s)); const c2 = document.querySelector('.crate'); if (c2) play(c2, q, true); }, calm.matches ? 100 : 700 + q.c * 160); return; }
    if (go === 'loot') { const q = L.box; if (!q) return 'title'; A.choose(s, v); if (L.box) return; K.play(v === 'scrap' ? 'scrapIt' : 'wear'); film = null; return mode === 'result' && ended ? finished(s, v === 'wear' ? 'Fits perfectly!' : v === 'keep' ? 'Into the bag!' : `+${Loot.worth(q)} scrap!`) : 'title'; }
    if (go === 'askover') return box(`<h2>Start over ${on(s.level)}?</h2><p>All your wins, items and scrap on this level will be gone. The other levels stay as they are.</p><div class="row"><button class="go" data-go="title">No, keep them</button><button data-go="over">Yes, start over</button></div>`);
    if (go === 'shop') { WS.on = v !== 'map'; WS.look = null; WS.demo = null; if (SLOTS[v]) WS.tab = v; return 'title'; }
    if (go === 'item') { WS.look = +v; WS.demo = null; return 'title'; }
    if (go === 'demo') { if (WS.demo) WS.demo.next.push(v); return; }
    const q = shown(s); if (!q) return 'title';
    if (go === 'puton') { if (q === L.worn[q.slot]) return; Loot.wear(L, q); WS.demo = null; K.play('wear'); } else if (go === 'raise') { if (Loot.raise(L, q, A.cap(s))) { K.play('powerUp'); WS.demo = null; } } else if (go === 'break' && q !== L.worn[q.slot]) { if (q.c > 2 && WS.sure !== q.id) { WS.sure = q.id; return 'title'; } Loot.drop(L, q); WS.look = null; WS.demo = null; K.play('scrapIt'); } WS.sure = 0; return 'title';
  };

  /* ---- the Workshop: what he wears, what is in the bag, and scrap ---- */
  const WS = { on: false, tab: 'weapon', look: null, demo: null, sure: 0 };
  const shown = s => { const L = at(s); return Loot.spares(L, WS.tab).find(q => q.id === WS.look) || L.worn[WS.tab]; };
  const worn = s => { const q = shown(s); return Object.assign({}, at(s).worn, { [q.slot]: q }); };
  const shop = (s, { seg }) => {
    const L = at(s), q = shown(s), on = L.worn[WS.tab], list = [on, ...Loot.spares(L, WS.tab).sort((a, b) => Loot.power(b) - Loot.power(a))], cap = A.cap(s), t = Loot.total(worn(s)), t0 = Loot.total(L.worn), can = Loot.canRaise(L, q, cap), W = WS.tab === 'weapon' && Gear.PARTS[q.t], b = A.bossOf(Math.min(7, cap)), sure = WS.sure === q.id;
    const up = !q.id ? 'Plain parts cannot be powered up' : q.lv >= 9 ? 'As strong as it gets' : cap >= 8 && q.lv >= cap ? 'The boss of the Cloud is still to come' : q.lv >= cap ? `Beat ${isOpen(s, b) ? STEPS[b].name : 'the next boss'} to power it up` : '';
    return `<div class="shop"><header><h2>Workshop</h2><div class="row"><span class="scrap">Scrap <b>${L.scrap}</b></span><button class="go" data-go="shop" data-v="map">Map</button></div></header><div class="tabs">${ORDER.map(k => `<button data-go="shop" data-v="${k}" aria-pressed="${WS.tab === k}" aria-label="${SLOTS[k].name}" style="--c:${COLORS[L.worn[k].c].col}">${ICON[k]}<span>${SLOTS[k].name}</span></button>`).join('')}</div>
      <div class="stand"><div class="sums"><p>${BOLT}Power ${Loot.might(worn(s))}</p>${Object.keys(STATS).map(k => `<span class="${t[k] > t0[k] ? 'up' : t[k] < t0[k] ? 'down' : ''}">${STATS[k]} <b>${t[k]}</b></span>`).join('')}</div>${W ? `<div class="row"><button class="light" data-go="demo" data-v="light">Light</button><button class="heavy" data-go="demo" data-v="heavy">Heavy</button></div>` : ''}</div>
      <div class="right"><div class="rack">${list.map(p => { const d = Loot.power(p) - Loot.power(on); return `<button data-go="item" data-v="${p.id}" class="${p === q ? 'look' : ''}" style="--c:${COLORS[p.c].col}" aria-pressed="${p === q}"><canvas data-item="${p.id}" data-slot="${p.slot}"></canvas><span><b>${Loot.title(p)}</b><small>${statList(p)}</small></span><i>${p === on ? '<em>On</em>' : `<u class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d > 0 ? '&#9650;' : d < 0 ? '&#9660;' : '='} ${Loot.power(p)}</u>`}</i></button>`; }).join('')}${list.length < 2 ? `<p class="hint">${WS.tab === 'weapon' ? 'Bosses drop weapons.' : `${STEPS.filter(a => a.carry && a.carry.includes(WS.tab)).slice(0, 2).map(a => a.name).join(' and ')} drop these.`} The bag keeps 4 spares.</p>` : ''}</div>
      <div class="deal" style="--c:${COLORS[q.c].col}"><div><b>${Loot.title(q)}</b> ${chip(q.c)}${W ? `<small>${W.note}</small>` : ''}</div>${W ? bars(W) : `<p class="does">${Object.keys(Loot.stats(q)).map(k => `<b>${STATS[k]}:</b> ${HOW[k]}`).join('<br>')}</p>`}<div class="row">${q === on ? '' : `<button class="go" data-go="puton">Wear</button>`}<button data-go="raise" ${can ? '' : 'disabled'}>Power up${up ? `<small>${up}</small>` : `<small>${Loot.cost(q)} scrap: Power ${Loot.power(q)} to ${Loot.power(Object.assign({}, q, { lv: q.lv + 1 }))}</small>`}</button>${q === on ? '' : `<button data-go="break" class="${sure ? 'sure' : ''}">${sure ? 'Really scrap it?' : 'Scrap'}<small>+${Loot.worth(q)}</small></button>`}</div></div></div></div>`;
  };

  /* ---- the map ---- */
  const status = (s, i) => { const r = record(s, i), g = A.gate(s); if (!r) return 'Not tried yet'; return `${r.t} ${r.t === 1 ? 'try' : 'tries'}, ${r.w} ${r.w === 1 ? 'win' : 'wins'}<br>${A.orbAt(s, i) && r.w ? `<span>${ORB}No oil: win an orb</span>` : r.w ? `Best: ${r.b}% health left` : STEPS[i].game === 'rampage' ? `Closest: ${r.c}% of them left` : `Closest: he had ${r.c}% left`}`; };
  const wantChip = (s, i) => { const w = wants(s, i), p = might(s); return `<em class="want ${p >= w * 0.97 ? 'ok' : p >= w * 0.8 ? 'near' : 'far'}">${BOLT}${w}</em>`; };
  A.intro = (s, i) => A.orbAt(s, i) && record(s, i) ? 'No oil: win a mythic orb!' : STEPS[i].intro;
  /* The gate of the Cloud: what it takes, and how far he is. */
  const row = (n, of, pic, col) => `<span class="dots" aria-hidden="true">${Array.from({ length: of }, (_, k) => `<i class="${k < n ? 'got' : ''}" style="--c:${col}">${pic}</i>`).join('')}</span>`;
  const gateBox = s => { const g = A.gate(s), o = Math.min(A.ORBS, g.orbs), l = Math.min(A.LEGENDS, g.legends); return g.open ? '<div class="gate"><p><b>The Cloud is open!</b> Another enemy and a boss are on their way.</p></div>' : `<div class="gate"><h3>The Cloud is locked</h3><div><p><b>${l} of ${A.LEGENDS} Legendary items</b><small>Own both at the same time</small></p>${row(l, A.LEGENDS, STAR, COLORS[4].col)}</div><div><p><b>${o} of ${A.ORBS} mythic orbs</b><small>Beat each boss without oil. Thunderwing gives one every time</small></p>${row(o, A.ORBS, ORB, '#7C5CFF')}</div></div>`; };
  const soon = n => Array.from({ length: n }, (_, k) => `<button class="${k === n - 1 ? 'boss' : ''}" disabled aria-label="Coming soon"><canvas width="560" height="250" data-soon="${k}"></canvas><b>${k === n - 1 ? 'Boss' : '?'}</b><small>Coming soon</small></button>`).join('');
  A.map = (s, { sounds, seg, LEVELS }) => {
    if (at(s).box) { startCrate(); return crateBox(s, -1, 'A crate!'); } film = null; ended = null;
    if (WS.on) return shop(s, { seg });
    const n = next(s), page = s.page === undefined ? (n < 0 ? 0 : A.pageOf(STEPS[n].row)) : s.page, done = all(s), L = at(s);
    return `<div class="sheet adv"><header><h2>${done ? 'Champion!' : 'Scrapasaurs'}</h2><div class="row">${seg('page', [['0', 'Part 1'], ['1', 'Part 2'], ['2', 'Sea and sky'], ['3', 'Cloud']], String(page))}${seg('level', Object.entries(LEVELS).map(([k, l]) => [k, l.name]), s.level)}</div></header>
      ${page === 3 ? gateBox(s) : ''}<div class="path${page === 2 ? ' two' : page === 3 ? ' one' : ''}">${STEPS.map((q, i) => { if (A.pageOf(q.row) !== page) return ''; const o = isOpen(s, i), h = hard(s, i), b = beaten(s, q.row), drops = q.boss ? ['weapon'] : q.carry, names = q.boss ? Gear.PARTS[q.drops].name : q.carry.map(k => SLOTS[k].name).join(' or '); return `<button class="${i === n ? 'now' : won(s, i) ? 'won' : ''}${q.boss ? ' boss' : ''}" ${o ? `data-go="fight" data-v="${i}"` : 'disabled'} aria-label="${q.cloud && !o ? `${q.name}, locked` : o ? `${q.name}, difficulty ${h} of 10, wants Power ${wants(s, i)}, drops ${names}` : `Locked boss, ${b} of 3 beaten, drops ${names}`}"><canvas width="560" height="250" data-i="${i}"></canvas><em class="hard" style="--h:${o ? [130, 122, 105, 85, 62, 46, 34, 22, 10, 0][h - 1] : 0}">${SKULL}${h}</em><span class="drops" title="Drops: ${names}">${drops.map(k => ICON[k]).join('')}</span>${wantChip(s, i)}<b>${o || q.cloud || record(s, i) ? q.name : 'Boss'}</b><small>${o ? status(s, i) : q.cloud ? (A.gate(s).open ? `Beat ${STEPS[i - 1].name.replace(/^The/, 'the')} first` : 'Locked') : `Beat all 3, ${b} done<br>Drops: ${names}`}</small></button>`; }).join('')}${page === 3 ? soon(A.SOON) : ''}</div>
      <footer><button class="toshop" data-go="shop">Workshop</button>${root.SSLogin ? root.SSLogin.button() : ''}<p class="mine">${BOLT}Your Power: ${might(s)}</p>${Object.keys(L.won).length ? '' : '<p class="note">Every win drops an item. Each level is a game of its own.</p>'}<div class="row snd">${done ? '' : '<a class="btn" href="versions/index.html">Practice</a>'}${sounds()}</div>${done ? `<button data-go="askover">Start over</button>${n >= 0 ? `<button class="go" data-go="fight" data-v="${n}">Next fight</button>` : harder(s) ? `<button class="go" data-go="level" data-v="${harder(s)}">Try ${K.LEVELS[harder(s)].name}</button>` : ''}` : `<button class="go" data-go="fight" data-v="${n}">${Object.keys(L.won).length ? 'Next fight' : 'Start'}</button>`}</footer></div>`;
  };
  /* Little pictures on the map: a crowd, one rival, or a giant's face. */
  A.paint = (el, s) => { cards(el, s); pictures(el, s); chosen(el); };
  const cards = (el, s) => { known(el, s); unknown(el); };
  /* Not made yet: a question mark in the clouds. */
  const unknown = el => el.querySelectorAll('canvas[data-soon]').forEach(c => { const dpr = Math.min(2, root.devicePixelRatio || 1); c.width = Math.max(50, c.clientWidth * dpr); c.height = Math.max(30, c.clientHeight * dpr); const x = c.getContext('2d'), z = c.height / 250, w = c.width / z; x.scale(z, z); const g = x.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, '#77858A'); g.addColorStop(1, '#C3CCCF'); x.fillStyle = g; x.fillRect(0, 0, w, 250); x.fillStyle = '#DCE3E5'; for (let k = -1; k < w / 90 + 1; k++) { x.beginPath(); x.arc(k * 90 + 30 * c.dataset.soon, 236 + Math.sin(k * 2.3) * 14, 62, 0, 7); x.fill(); } x.font = '400 170px Bowlby, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 22; x.lineJoin = 'round'; x.strokeStyle = K.INK; x.strokeText('?', w / 2, 128); x.fillStyle = '#FFFFFF'; x.fillText('?', w / 2, 128); });
  const known = (el, s) => el.querySelectorAll('canvas[data-i]').forEach(c => {
    const dpr = Math.min(2, root.devicePixelRatio || 1); c.width = Math.max(50, c.clientWidth * dpr); c.height = Math.max(30, c.clientHeight * dpr); const x = c.getContext('2d'), k0 = c.height / 250, w = c.width / k0; x.scale(k0, k0); // drawn to fit the card, whatever its shape
    const i = +c.dataset.i, q = STEPS[i], g = GAMES.find(a => a.id === q.game), who = ['spike', 'grape', 'boss', 'bill', 'jet', 'tri', 'reef', 'clouds', 'soar'][q.row], p = g.sky[q.boss || (q.row > 5 && q.game === 'showdown') ? q.stage : who], lock = !isOpen(s, i), art = { spike: 'trike', grape: 'spino' }[who] || who;
    const sky = x.createLinearGradient(0, 0, 0, 215); sky.addColorStop(0, lock ? '#77858A' : p.sky); sky.addColorStop(1, lock ? '#93A0A4' : p.glow); x.fillStyle = sky; x.fillRect(0, 0, w, 250);
    const put = (a, px, z, dir, pal, low) => { const b = Art.make(a); if (pal) b.pal = Object.assign({}, b.pal, pal); Art.animate(b, Art.idlePose(b, i * 1.7 + px, 0.5), 999, 1); x.save(); x.translate(px, 214 + (low || 0)); x.scale(dir * z, z); Art.draw(x, b, { dark: lock }); x.restore(); };
    if (q.game === 'rampage') { const cs = [['#7DB93B', '#55872A', '#C6E88F'], ['#C2458E', '#8B2C66', '#F0A3CF'], ['#E9A92F', '#B87D18', '#FFE19A']]; if (q.row >= 3) { const pics = GAMES.find(a => a.id === 'rampage').pics(), ks = { bill: ['mole', 'stack', 'turtle', 'roller'], jet: ['bat', 'hop', 'medic', 'magnet'], tri: ['snake', 'gold', 'roller', 'stack', 'hop'], reef: ['finny', 'squirt', 'shelly'], clouds: ['flit', 'glider', 'egger'], soar: ['babybeak', 'babystilt', 'flit', 'glider'] }[who]; for (let k = 0; k < Math.round(w / 125); k++) { const q = pics[ks[k % ks.length]].walk[k % 4]; x.save(); x.translate(70 + k * 125, 214 - ({ bat: 60, flit: 50, glider: 66, egger: 44, babybeak: 30 }[ks[k % ks.length]] || 0)); x.scale(-0.72, 0.72); if (lock) x.globalAlpha = 0.3; x.drawImage(q.c, -q.w / 2, 14 - q.h, q.w, q.h); x.restore(); } } else for (let k = 0; k < Math.round(w / 92); k++) put('rex', 60 + k * 92, 0.46, -1, { A: cs[k % 3][0], B: cs[k % 3][1], L: cs[k % 3][2] }); }
    else if (q.row > 5) put(q.stage, w / 2 + { nell: 20, fin: 0, maw: 10, beaky: 10, stilts: 10, thunder: 10, skysoarer: 25 }[q.stage], { nell: 0.39, fin: 0.66, maw: 0.47, beaky: 0.56, stilts: 0.35, thunder: 0.36, skysoarer: 0.3 }[q.stage], -1);
    else if (q.boss) put(q.stage, w / 2 + { steg: 30, raptor: 20, digger: -30, drill: -10, blimp: 20, king: -10 }[q.stage], { steg: 0.62, raptor: 0.56, digger: 0.36, drill: 0.62, blimp: 0.4, king: 0.4 }[q.stage], -1);
    else if (q.game === 'showdown') put(art, w / 2 + (who === 'boss' ? 20 : 0), { spike: 0.8, grape: 0.62, boss: 0.33, bill: 0.78, jet: 0.42, tri: 0.42 }[who], -1);
    else put(art, w / 2 + { spike: 120, grape: 110, boss: 100, bill: 130, jet: 110, tri: 90 }[who], { spike: 1.5, grape: 1.3, boss: 0.72, bill: 1.35, jet: 0.8, tri: 0.85 }[who], -1, null, { spike: 130, grape: 215, boss: 270, bill: 60, jet: 150, tri: 190 }[who]); // a giant is too big for the picture
    x.fillStyle = lock ? '#5F6B70' : p.floor; x.fillRect(0, 215, w, 35); x.fillStyle = K.INK; x.fillRect(0, 211, w, 6); if (q.row === 6 && !lock) { x.fillStyle = 'rgba(90,190,225,.55)'; x.beginPath(); x.moveTo(0, 250); for (let a = 0; a <= w + 20; a += 20) x.lineTo(a, 196 + Math.sin(a * 0.045 + i) * 5); x.lineTo(w + 20, 250); x.fill(); }
  });
  /* Rustjaw on the stand: he shows his Light and Heavy on three barrels, so he can see how far each weapon reaches. */
  const AT = [235, 355, 475];
  function stand(dt, s) {
    const w0 = worn(s), m = { weapon: w0.weapon.t, legs: w0.legs.t, worn: w0 }, tall = innerHeight > innerWidth, X = 1500, wide = tall ? 1250 : 2050; let d = WS.demo;
    if (!d) { const mm = m; d = WS.demo = { f: K.f = { m: mm, w: Gear.weapon(mm), t: 0, over: null, p: { x: X, dir: 1, state: 'idle', t: 0, walk: 0, combo: 0, size: 1, link: 0, hp: 1, max: 1, s: { atkTime: 1, heavy: { wind: 0.3, act: 0.1, rec: 0.36 } } } }, g: K.hero({ m }), next: WS.tab === 'weapon' ? ['wait', 'light', 'light', 'wait', 'heavy'] : ['walk'], barrel: AT.map(() => ({ y: 0, v: 0, r: 0 })), n: 0 }; }
    K.f = d.f; const f = d.f, p = f.p; p.t += dt;
    if (p.state === 'idle' || (p.state === 'light' && p.done && p.t > p.sw.lock + 0.1)) { const k = d.next.length && (p.state === 'light' || p.t > 0.15) ? d.next.shift() : null; if (k === 'wait') p.t = -0.35; else if (k === 'walk') { p.walk = 330; p.t = -1.6; } else if (k) { p.walk = 0; const heavy = k === 'heavy'; p.combo = heavy ? 0 : d.n++ % 2; p.sw = Gear.swing(f.w, heavy, null, heavy ? { w: 0.32, r: 0.36, lock: 9 } : { w: 0.1, r: 0.32, lock: 0.1 }); p.sw.px = (heavy ? 330 : 300) * p.sw.reach; p.heavyAt = p.sw.w; p.state = k; p.t = 0; p.k = 0; p.done = false; const e = { type: heavy ? 'heavy' : 'swing', n: p.combo }; if (!Show.event(e, f)) K.play(heavy ? 'heavyUp' : 'light' + (p.combo + 1)); } else if (p.walk && p.t > 0) p.walk = 0; }
    if (p.sw && ['light', 'heavy'].includes(p.state)) {
      while (p.k < p.sw.n && p.t >= p.sw.w + p.k * p.sw.gap) { const i = p.k++, b = p.sw.px, heavy = p.state === 'heavy'; if (p.k >= p.sw.n) p.done = true; Show.event({ type: 'blade', heavy, i, b }, f); let hit = false; AT.forEach((a, j) => { if (a - 45 > b) return; hit = true; const q = d.barrel[j], tip = f.w.tip && a > b * 0.72 ? f.w.tip : 1, n = Math.round((heavy ? 30 : 10) * p.sw.d * tip); q.v = 380 + n * 9; q.s = (j % 2 ? 1 : -1) * 5; S.burst(X + a - 30, -80, 70 + n, '#FFFFFF'); K.word(n, X + a, -190 - i * 34, tip > 1 ? '#FFFFFF' : '#FFE27A', 0.8 + Math.min(0.9, n / 50)); }); if (hit) { K.play(heavy && f.w.H.n < 2 ? 'hit3' : 'hit1', { rate: 1 + i * 0.1 }); S.kick(heavy ? 9 : 4); } }
      if (p.t > p.sw.end) { p.state = 'idle'; p.t = 0; }
    }
    S.floorAt = tall ? 0.4 : innerHeight < 500 ? 0.7 : 0.62; S.camera(tall ? X + 160 : X + wide * 0.275, wide, dt, true); S.begin('spike', 460, false, K.time, dt); K.drawFx(dt, dt, true); const c = K.ctx;
    AT.forEach((a, j) => { const q = d.barrel[j]; q.v -= 2600 * dt; q.y = Math.max(0, q.y + q.v * dt); if (!q.y) { q.v = 0; q.r *= Math.exp(-14 * dt); } else q.r += (q.s || 0) * dt; c.save(); c.translate(X + a, -q.y - 55); c.rotate(q.r); c.lineWidth = 7; c.strokeStyle = K.INK; c.fillStyle = ['#D2452F', '#E9A92F', '#1F8A8C'][j]; c.beginPath(); c.rect(-38, -55, 76, 110); c.fill(); c.stroke(); c.fillStyle = '#C9D3D7'; for (const y of [-38, 24]) { c.beginPath(); c.rect(-42, y, 84, 14); c.fill(); c.stroke(); } c.restore(); });
    const o = Art.poseFor(d.g, 'p', f, K.time); Art.animate(d.g, o[0], o[1], dt); K.bot(d.g, p.x, 0, 1, {}); K.drawFx(dt, dt, false); S.end(dt);
  }
  A.drawTitle = (dt, s) => { if (WS.on && s && !at(s).box) return stand(dt, s); S.floorAt = 0; S.camera(1500, 1500, dt, true); S.begin('spike', 520, false, K.time, dt); S.end(dt); };
  K.run(GAMES, A);
})(typeof window !== 'undefined' ? window : globalThis);
