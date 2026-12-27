/* The login screens, and keeping one player's progress the same on all his devices. The hard parts (names, passwords, the server, putting saves together) are in cloud.js.
   Everything is always kept on the device first, so the game never waits for the internet. */
(function (root) {
  const C = root.SSCloud, K = root.Kit, KEY = 'scrapasaurs.login', GUEST = 'scrapasaurs.guest', ASKED = 'scrapasaurs.asked'; if (!root.SSCloudAddress || !C.works()) return;
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  /* me = who is logged in here: { name, pass, id, rev, base, sent, listed, drop }. carry = old places whose fights still have to come along, listed = what the grown-ups' list says about him, drop = old lines to take away. base is what this device and the server both had when they last met. */
  let me = read(KEY), state = 'saved', open = '', busy = false, again = false, timer = 0, clash = false, later = false, last = 0; if (!me || !/^[0-9a-f]{64}$/.test(me.id) || typeof me.base !== 'string') me = null; if (me) { me.name = C.tidy(me.name); me.pass = String(me.pass || '').slice(0, 100); }
  const app = () => K.app, mine = () => C.unpack(C.pack(app().save)), keep = () => write(KEY, me), wait = ms => { clearTimeout(timer); timer = setTimeout(() => sync(false), ms); };
  const put = o => { const s = app().save; s.L = o.L; s.lessons = o.lessons; s.shown = o.shown; s.page = undefined; root.SSAdventure.fill(s); app().store(); };
  const show = (name, html) => { open = name; K.show(html); }, status = () => state === 'saved' ? 'Progress saved' : state === 'off' ? 'No internet. Saving later.' : state === 'newer' ? 'Reload the page to get the newest game.' : 'Saving...';
  const mark = v => { state = v; const b = document.querySelector('.who'); if (b) b.dataset.state = v; const p = document.querySelector('.saved'); if (p) p.textContent = status(); };

  /* Meet the server: fetch what the other devices did, put it together, send what is new. pull = look there even if nothing is new here. */
  async function sync(pull) {
    if (!me || state === 'newer') return; if (busy) { again = again || (pull ? 'pull' : 'push'); return; } busy = true; const I = me;
    try {
      for (let turn = 0; turn < 4 && me === I; turn++) {
        if (pull && app().mode !== 'title') { later = true; pull = false; } // in a fight nothing changes under his feet; the map comes soon
        if (clash && app().mode !== 'title') return;
        if (pull || clash) {
          const r = await C.get(I.id); if (me !== I) return; if (r.off || r.no) { mark('off'); wait(30000); return; }
          if (app().mode !== 'title') { later = true; pull = false; if (clash) return; continue; } last = Date.now(); clash = later = pull = false;
          const to = r.val && C.moved(r.val.s); if (to) { I.drop = [...(I.drop || []), I.id]; I.carry = [...(I.carry || []), I.id]; C.relabel(I.id, to); I.id = to; I.rev = -1; I.other = true; keep(); clash = true; continue; } // he changed the password on another device
          if (!r.val) { I.rev = 0; I.base = C.pack({ L: {} }); } // gone from the server: this device puts it back
          else if (r.val.rev !== I.rev) { const theirs = C.unpack(r.val.s); if (!theirs || theirs.newer) { mark('newer'); return; } const now = mine(), both = C.merge(r.val.s === I.sent ? theirs : C.unpack(I.base), now, theirs); I.rev = r.val.rev; I.base = r.val.s; keep(); if (!C.equal(both, now)) { put(both); if (!open) app().map(); } }
        }
        const now = mine(); if (C.equal(now, C.unpack(I.base))) { mark('saved'); list(); send(); return; }
        mark('waiting'); I.sent = C.pack(app().save); keep(); const r = await C.put(I.id, I.rev + 1, I.sent); if (me !== I) return; if (r.off) { mark('off'); wait(30000); return; }
        if (r.no) { if (turn === 3) { mark('off'); wait(30000); } clash = true; continue; } // another device was first
        I.rev++; I.base = I.sent; keep();
      }
    } finally { busy = false; if (again) { const p = again === 'pull'; again = false; wait(p ? 50 : 400); if (p) later = true; if (p && app().mode === 'title') { clearTimeout(timer); timer = setTimeout(() => sync(true), 50); } } }
  }
  /* Keep his line in the grown-ups' list right. If that does not work, everything else goes on, and the next visit tries again. */
  let refused = false, listing = false;
  async function list() {
    const I = me; if (!I || refused || listing) return; listing = true;
    try {
      const id = I.id, line = `${I.name}: ${I.pass.trim() || '(no password)'}`, no = r => { refused = refused || !!r.no; return r.no || r.off; };
      if (!I.other && I.listed !== id + line) { if (no(await C.list(id, line))) return; I.listed = id + line; if (I.id !== id) I.drop = [...(I.drop || []), id]; if (me === I) keep(); }
      for (const old of (I.drop || []).slice()) { if (old !== I.id && no(await C.list(old, null))) return; I.drop = I.drop.filter(q => q !== old); if (me === I) keep(); }
    } finally { listing = false; }
  }
  /* The play log goes online too, when nothing else is waiting. A refusal (the database does not know about logs yet) only means: try again on the next visit. */
  let closed = false, sending = false;
  async function send() {
    const I = me; if (!I || closed || sending) return; sending = true;
    try {
      for (const old of (I.carry || []).slice()) { const r = await C.carryLog(old, I.id); if (r.no) closed = true; if (r.no || r.off) return; I.carry = I.carry.filter(q => q !== old); if (me === I) keep(); }
      closed = await C.sendLog(I.id) === 'no';
    } finally { sending = false; }
  }
  addEventListener('online', () => sync(true)); addEventListener('pagehide', () => { if (me && !busy) sync(false); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) sync(false); else sync(true); });

  /* ---- the screens ---- */
  const box = h => `<div class="pop"><div class="box login">${h}</div></div>`, go = (v, text, main) => `<button class="${main ? 'go' : ''}" data-go="login" data-v="${v}">${text}</button>`, oops = '<p class="oops" role="alert"></p>', say = t => { const p = document.querySelector('.oops'); if (p) p.textContent = t; };
  const field = (id, label, more) => `<label>${label}<input id="${id}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" ${more || ''}></label>`, val = id => (document.getElementById(id) || {}).value || '', safe = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), card = () => `<div class="keepsake"><span>Player name</span><b>${me.name}</b><span>Password</span><b>${me.other ? 'changed on another device' : me.pass.trim() ? safe(me.pass) : 'none'}</b></div>`;
  const seen = '<p class="seen">The grown-up who runs this game can look it up, so do not use a real password.</p>';
  let typed = '', guest = null, working = false;
  const off = 'No internet right now. Try again later.', any = s => Object.values(s.L).some(C.used), number = s => Object.values(s.L).reduce((a, L) => a + C.wins(L), 0), many = n => n === 1 ? '1 win' : n + ' wins';
  const S = {
    home() { if (me) { show('home', box(`<h2>${me.name}</h2>${card()}<p>Log in with these on your other devices.</p><p class="saved">${status()}</p><div class="row">${go('map', 'Map', true)}${go('change', 'Change password')}${go('out', 'Log out')}</div>`)); sync(true); return; }
      show('home', box(`<h2>Play on every device</h2><p>With a login, your wins and items are on your iPad, your phone and your Mac.${any(app().save) ? `<br><b>Your ${many(number(app().save))} on this device come along.</b>` : ''}</p><div class="row">${go('new', 'Make a login', true)}${go('old', 'I have a login')}</div>${go('map', 'Not now')}`)); },
    new() { show('new', box(`<h2>Make a login</h2>${field('pname', 'Player name', 'maxlength="14" placeholder="Not your real name"')}${field('pword', 'Password', 'maxlength="100" placeholder="Anything you like"')}${seen}${oops}<div class="row">${go('make', 'Make it', true)}${go('home', 'Back')}</div>`)); ready('make'); },
    change() { show('change', box(`<h2>Change password</h2>${field('pword', 'New password', 'maxlength="100" placeholder="Anything you like"')}<p>Your progress stays. The old password stops working.</p>${seen}${oops}<div class="row">${go('swap', 'Change it', true)}${go('home', 'Back')}</div>`)); ready('swap'); },
    async swap() {
      const pass = val('pword').slice(0, 100), I = me, k = await C.keys(I.name, pass); if (k.id === I.id) { I.pass = pass; I.other = false; keep(); return made(); }
      clearTimeout(timer); for (let n = 0; busy && n < 100; n++) await new Promise(d => setTimeout(d, 100)); if (busy) return say(off); await sync(true); if (!C.equal(mine(), C.unpack(I.base)) || state !== 'saved') return say(off); if (k.id === I.id) { I.pass = pass; I.other = false; keep(); return made(); }
      busy = true; try { const s = C.pack(app().save), r = await C.move(I.id, I.rev, k.id, s); if (r.off || r.no) { later = true; return say(off); } I.drop = [...(I.drop || []), I.id]; I.carry = [...(I.carry || []), I.id]; C.relabel(I.id, k.id); Object.assign(I, { id: k.id, rev: r.rev, base: s, sent: s, pass, other: false }); keep(); } finally { busy = false; } made(); list(); send();
    },
    old() { show('old', box(`<h2>Log in</h2>${field('pname', 'Player name', 'maxlength="20"')}${field('pword', 'Password', 'maxlength="100"')}${oops}<div class="row">${go('enter', 'Log in', true)}${go('home', 'Back')}</div>`)); ready('enter'); },
    /* The first login takes everything along that was won on this device. */
    async make() {
      const name = C.tidy(val('pname')), pass = val('pword').slice(0, 100); typed = name; if (!C.same(name)) return say('Type a player name first.'); const k = await C.keys(name, pass), had = await C.taken(k.name); if (had.off || had.no) return say(off); const gone = async () => (await C.get(k.id)).val ? S.enter(name, pass) : say('That name is taken. Try another one.'); if (had.val) return gone(); // it is his own when only the answer got lost the last time
      const s = C.pack(app().save), r = await C.create(k, s); if (r.no) return gone(); if (r.off) return say(off);
      me = { name, pass, id: k.id, rev: 1, base: s, sent: s }; keep(); write(ASKED, 1); state = 'saved'; typed = ''; made(); list();
    },
    async enter(n, w) {
      const name = C.tidy(n || val('pname')), word = (w === undefined ? val('pword') : w).slice(0, 100); typed = name; if (!C.same(name)) return say('Type your player name.');
      const k = await C.keys(name, word), r = await C.get(k.id); if (r.off || r.no) return say(off); if (!r.val) { const had = await C.taken(k.name); return say(had.off ? off : had.val ? 'That password is not right.' : 'There is no player with that name.'); }
      if (C.moved(r.val.s)) return say('That password was changed. Use the new one.'); const theirs = C.unpack(r.val.s); if (!theirs || theirs.newer) return say('Reload the page to get the newest game.'); const m = { name, pass: word, id: k.id, rev: r.val.rev, base: r.val.s, sent: '' }; guest = { m, theirs }; typed = '';
      if (C.equal(mine(), theirs)) return welcome(theirs); // the very same game: this device made the login itself
      if (any(app().save)) { show('join', box(`<h2>Hello, ${name}!</h2><p>This device has ${many(number(app().save))} from before you logged in.<br><b>Was that you?</b></p><div class="row">${go('mine', 'Yes, add them to mine', true)}${go('other', 'No, that was someone else')}</div>`)); return; } S.other();
    },
    mine() { if (guest) welcome(C.join(mine(), guest.theirs)); },
    other() { if (!guest) return; if (any(app().save)) write(GUEST, C.pack(app().save)); welcome(guest.theirs); }, // their progress waits here until he logs out
    async out() {
      if (!C.equal(mine(), C.unpack(me.base))) { await sync(false); if (!C.equal(mine(), C.unpack(me.base))) return show('home', box(`<h2>Not saved yet</h2><p>Your last wins are only on this device, because there is no internet. If you log out now, they are gone. Try again later.</p><div class="row">${go('map', 'Map', true)}</div>`)); }
      me = null; keep(); clearTimeout(timer); clash = false; const g = read(GUEST); write(GUEST, null); put((g && C.unpack(g)) || { L: {}, lessons: app().save.lessons, shown: app().save.shown }); show('bye', box(`<h2>Logged out</h2><p>Your progress is safe. The next player can log in now.</p><div class="row">${go('map', 'Map', true)}${go('old', 'Log in')}</div>`));
    },
    map() { open = ''; app().map(); },
  };
  const ready = main => { const n = document.getElementById('pname'); if (n && typed) n.value = typed; document.querySelectorAll('.login input').forEach((q, i, all) => { q.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); if (all[i + 1] && !all[i + 1].value) all[i + 1].focus(); else S1(main); } }; q.oninput = () => say(''); }); };
  const made = () => show('made', box(`<h2>All saved!</h2>${card()}<p><b>Write both down, or take a photo.</b><br>On your other device, tap Log in, then "I have a login".</p>${go('map', 'Got it', true)}`));
  const welcome = o => { const g = guest, at = g.theirs.level; guest = null; me = g.m; keep(); write(ASKED, 1); state = 'saved'; app().save.level = at; put(o); show('hello', box(`<h2>Hello, ${me.name}!</h2><p>Your ${many(number(app().save))} are here. Go on where you stopped.</p>${go('map', 'Map', true)}`)); sync(false); };
  /* One thing at a time: a second tap while the server answers does nothing. */
  async function S1(v) { if (!S[v] || working) return; working = true; const slow = ['make', 'enter', 'out', 'swap'].includes(v), bs = slow ? [...document.querySelectorAll('.login button')] : []; bs.forEach(b => b.disabled = true); if (slow) say('One moment...'); try { await S[v](); } catch (e) { say(off); } finally { working = false; bs.forEach(b => b.disabled = false); } }

  root.SSLogin = {
    act: v => { S1(v || 'home'); },
    button: () => me ? `<button class="who" data-go="login" data-state="${state}" aria-label="Your login: ${me.name}">${me.name}</button>` : '<button class="who" data-go="login">Log in</button>',
    changed() { if (me) wait(1200); },
    logged() { if (me) setTimeout(send, 600); }, // a fight is over
    /* The map is on the screen: a good moment to fetch what the other devices did, and once to offer a login to someone who has none. */
    onMap() { open = ''; if (me) { if (clash || later || Date.now() - last > 60000) { last = Date.now(); sync(true); } return; } const s = app().save, L = s.L[s.level]; if (!read(ASKED) && any(s) && !(L && L.box) && !document.querySelector('.shop')) { write(ASKED, 1); S.home(); } },
    get me() { return me; }, get state() { return state; }, sync,
  };
})(typeof window !== 'undefined' ? window : globalThis);
