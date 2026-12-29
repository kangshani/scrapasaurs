/* Logins, without any drawing: a player name and a password lead to one save on the server, the same from every device.
   The way to a save is a long number made from the name and the password (PBKDF2). The name and the password themselves are written to one place only:
   the grown-ups' list, which the game can add to but nobody can read, except the owner of the database (see rules.json).
   Every save has a revision; the server takes a new one only if it follows the one it has, so two devices can never wipe out each other's wins. */
(function (root) {
  const need = (n, p) => root[n] || (typeof require === 'function' ? require(p) : null), Loot = need('SSLoot', '../versions/loot.js'), A = () => need('SSAdventure', '../versions/adventure/rules.js');
  const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join(''), bytes = s => new TextEncoder().encode(s), copy = o => JSON.parse(JSON.stringify(o));
  const works = () => !!(root.crypto && root.crypto.subtle && root.TextEncoder && root.fetch);

  /* ---- names and passwords ---- */
  const clean = (s, n) => String(s || '').normalize('NFKC').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n), tidy = s => clean(s, 14); // a name as he sees it
  const same = s => clean(s, 40).toLowerCase().replace(/[ _-]/g, ''); // capitals, spaces and dashes do not matter
  /* A password can be anything, even nothing at all. Capitals, spaces and dashes do not matter, nor which kind of quotes a keyboard makes. */
  const word = s => { const t = String(s || '').normalize('NFKC').slice(0, 100).toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"'); return t.replace(/[\s_\-\u2013\u2014]/g, '') || t.trim() || 'no password'; };
  async function keys(name, pass) {
    const S = root.crypto.subtle, n = same(tidy(name)), k = await S.importKey('raw', bytes(word(pass)), 'PBKDF2', false, ['deriveBits']);
    return { name: hex(await S.digest('SHA-256', bytes('scrapasaurs name ' + n))), id: hex(await S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes('scrapasaurs save ' + n), iterations: 210000 }, k, 256)) };
  }

  /* ---- the server ---- */
  async function ask(path, how, body, wait) {
    const [place, more] = path.split('?'), base = String(root.SSCloudAddress || '').replace(/\/+$/, ''), stop = new AbortController(), t = setTimeout(() => stop.abort(), wait || 9000), text = body === undefined ? undefined : JSON.stringify(body);
    try { const r = await root.fetch(`${base}/${place}.json${more ? '?' + more : ''}`, { method: how || 'GET', body: text, cache: 'no-store', signal: stop.signal, keepalive: !!text && text.length < 50000 }); if (r.status === 401 || r.status === 403) return { no: true }; if (!r.ok) return { off: true }; return { val: await r.json() }; } catch (e) { return { off: true }; } finally { clearTimeout(t); } // no = refused, off = no internet
  }
  const body = (rev, s) => ({ rev, s, at: { '.sv': 'timestamp' } });
  const get = id => ask('saves/' + id), put = (id, rev, s) => ask('saves/' + id, 'PUT', body(rev, s)), taken = n => ask('names/' + n);
  /* The name and the first save go in together, or not at all. */
  const create = (k, s) => ask('', 'PATCH', { ['names/' + k.name]: true, ['saves/' + k.id]: body(1, s) });

  /* Another password means another place on the server. The save goes there, and the old place only says where it went, so his other devices find it. */
  async function move(from, rev, to, s) { const old = await get(to); if (old.off || old.no) return old; return ask('', 'PATCH', { ['saves/' + to]: body(old.val ? old.val.rev + 1 : 1, s), ['saves/' + from]: body(rev + 1, JSON.stringify({ v: 2, moved: to })) }).then(r => Object.assign(r, { rev: old.val ? old.val.rev + 1 : 1 })); }
  /* One line in the grown-ups' list, so a forgotten password can be looked up. null takes the line away. */
  const list = (id, line) => ask('players/' + id, 'PUT', line);
  const moved = text => { try { const o = JSON.parse(text); return /^[0-9a-f]{64}$/.test(o.moved) ? o.moved : ''; } catch (e) { return ''; } };

  /* ---- the play log online: open for everybody to read, one line per fight, at fights/(who)/(time of the fight) ----
     who is a number made from the player name, slowly, so it does not give the name away, and it has nothing to do with his save. People see a made-up name instead (alias).
     On the device a fight has k = its key, by = whose fight it is, pub = it is online. */
  const LOG = 'scrapasaurs.log', logRead = () => { try { const a = JSON.parse(root.localStorage.getItem(LOG)); return Array.isArray(a) ? a.filter(q => q && typeof q === 'object') : []; } catch (e) { return []; } }, logWrite = a => { try { root.localStorage.setItem(LOG, JSON.stringify(a)); } catch (e) {} };
  const whose = async name => { const S = root.crypto.subtle, k = await S.importKey('raw', bytes(same(tidy(name))), 'PBKDF2', false, ['deriveBits']); return hex(await S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes('scrapasaurs fights'), iterations: 210000 }, k, 256)); };
  const alias = who => { const n = i => parseInt(who.slice(i, i + 4), 16), a = 'Copper Silver Golden Iron Rusty Turbo Thunder Rocket Cosmic Blazing Frosty Neon Mighty Swift Shadow Crystal'.split(' '), b = 'Raptor Rex Spinosaur Stegosaur Triceratops Pterodactyl Ankylosaur Brachiosaur Allosaur Iguanodon Diplodocus Carnotaur Velociraptor Mosasaur Plesiosaur Megalosaur'.split(' '); return `${a[n(0) % 16]} ${b[n(4) % 16]} ${n(8) % 90 + 10}`; };
  const key = ms => (ms || Date.now()).toString(36).padStart(8, '0') + '-' + Math.random().toString(36).slice(2, 6).padEnd(4, '0'), plain = q => { const o = Object.assign({}, q); delete o.by; delete o.sent; delete o.pub; return o; }, line = q => { const t = JSON.stringify(plain(q)); return t.length < 5900 ? t : JSON.stringify(Object.assign(plain(q), { timing: [] })); };
  /* Send what is not online yet, twenty at a time. The same fight sent twice changes nothing. */
  async function sendLog(who) {
    for (let turn = 0; turn < 30; turn++) { const a = logRead().filter(q => q.by === who && q.k && !q.pub).slice(0, 20); if (!a.length) return 'done'; const r = await ask('fights/' + who, 'PATCH', Object.fromEntries(a.map(q => [q.k, line(q)]))); if (r.no) return 'no'; if (r.off) return 'off'; const ks = new Set(a.map(q => q.k)); logWrite(logRead().map(q => ks.has(q.k) ? Object.assign(q, { pub: 1 }) : q)); }
    return 'off';
  }
  const getLog = async (who, most) => { const r = await ask(`fights/${who}?orderBy=%22%24key%22&limitToLast=${most || 500}`); if (r.val === undefined) return r; const list = []; for (const k of Object.keys(r.val || {}).sort()) try { const q = JSON.parse(r.val[k]); if (q && q.hit && q.count) list.push(Object.assign(q, { k })); } catch (e) {} return { list }; };
  const players = async () => { const r = await ask('fights?shallow=true'); return r.val === undefined ? r : { list: Object.keys(r.val || {}).filter(q => /^[0-9a-f]{64}$/.test(q)) }; };
  const relabel = (from, to) => logWrite(logRead().map(q => q.by === from ? Object.assign(q, { by: to }) : q));

  /* ---- what is kept: all levels with their wins, records, items and scrap, and which explanations he has seen ---- */
  /* v 3 = holds things from the Cloud. A page from before the Cloud then says "reload" and cannot spoil them (v 2 = moved, see above). */
  const pack = s => JSON.stringify({ v: Object.values(s.L).some(L => L.rec['showdown:tking']) ? 6 : Object.values(s.L).some(L => L.rec['rampage:fixer']) ? 5 : Object.values(s.L).some(L => Object.values(L.rec).some(r => r.o)) ? 4 : Object.values(s.L).some(L => L.orbs || L.cloud || Object.values(L.worn).concat(L.bag, L.box || []).some(q => q.lv > 8)) ? 3 : 1, level: s.level, L: s.L, lessons: s.lessons || {}, shown: s.shown || {} });
  const num = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0));
  /* Read a save from the server as carefully as a damaged one. Nothing but numbers and known words gets through. */
  function unpack(text) {
    let o; try { o = JSON.parse(text); } catch (e) { return null; } if (!o || typeof o !== 'object') return null; if (o.v > 6) return { newer: true };
    const s = { level: A().LV.includes(o.level) ? o.level : 'rookie', L: o.L, lessons: o.lessons, shown: o.shown }, item = q => { q.id = num(q.id, 0, 1e9); q.c = num(q.c, 0, 4); q.lv = num(q.lv, 1, 9); const t = {}; for (const k in Loot.STATS) if (q.s[k] > 0) t[k] = Math.max(0.5, Math.min(1.5, +q.s[k])); q.s = t; };
    A().fill(s); const ids = A().steps.map(q => q.id), flags = o => { const r = {}; for (const k in o) if (/^\w{1,30}$/.test(k)) r[k] = o[k] && typeof o[k] === 'object' ? flags(o[k]) : num(o[k], 0, 99); return r; }; s.lessons = flags(s.lessons); s.shown = flags(s.shown);
    for (const l in s.L) { const L = s.L[l], won = {}, rec = {}; for (const i of ids) { if (L.won[i]) won[i] = 1; const r = L.rec[i]; if (r) { rec[i] = { t: num(r.t, 0, 1e6), w: num(r.w, 0, 1e6) }; for (const k of ['b', 'c']) if (r[k] > 0) rec[i][k] = num(r[k], 1, 100); if (r.o) rec[i].o = 1; } } L.won = won; L.rec = rec; for (const k of ['dry', 'dryer', 'n', 'done', 'orbs']) L[k] = num(L[k], 0, 1e9); L.cloud = num(L.cloud, 0, 1); Object.values(L.worn).filter(q => q.id).forEach(item); L.bag.forEach(item); if (L.box) item(L.box); }
    return s;
  }

  /* ---- putting two saves together ---- */
  const wins = L => L ? Object.values(L.rec).reduce((a, r) => a + (r.w || 0), 0) : 0, used = L => !!L && (Object.keys(L.rec).length > 0 || Object.values(L.worn).some(q => q.id));
  const records = (to, from) => { for (const i in from.won) to.won[i] = 1; for (const i in from.rec) { const a = to.rec[i], b = from.rec[i]; if (!a) { to.rec[i] = Object.assign({}, b); continue; } a.t = Math.max(a.t, b.t); a.w = Math.max(a.w, b.w); if (b.o) a.o = 1; if (b.b) a.b = Math.max(a.b || 0, b.b); if (b.c) a.c = Math.min(a.c || 100, b.c); } for (const k of ['done', 'orbs', 'cloud']) to[k] = Math.max(to[k] || 0, from[k] || 0); return to; };
  const seen = (a, b) => { const r = copy(a || {}); for (const k in b) r[k] = b[k] && typeof b[k] === 'object' ? seen(r[k] && typeof r[k] === 'object' ? r[k] : {}, b[k]) : Math.max(r[k] || 0, b[k]); return r; };
  /* The same player on two devices. base = what both had the last time they met. A level that changed on one side only is taken from there; if both
     changed (he played without internet), the items come from the side with more wins and the records from both. */
  const J = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v); // the order of things does not matter
  const has = (s, l) => (s && s.L && s.L[l]) || Loot.fresh(); // a level he never played is the same as an empty one
  const equal = (a, b) => A().LV.every(l => J(has(a, l)) === J(has(b, l))) && ['lessons', 'shown'].every(k => J(a[k] || {}) === J(b[k] || {}));
  function merge(base, mine, theirs) {
    const L = {}; for (const l of A().LV) { if (!mine.L[l] && !theirs.L[l]) continue; const a = has(mine, l), b = has(theirs, l), o = has(base, l), w = J(a) === J(o) ? b : J(b) === J(o) || J(a) === J(b) ? a : records(copy(wins(b) > wins(a) ? b : a), wins(b) > wins(a) ? a : b); L[l] = copy(w); }
    return { L, lessons: seen(mine.lessons, theirs.lessons), shown: seen(mine.shown, theirs.shown) };
  }
  /* Two different games of the same player: one from before he had a login. Everything counts; items that do not fit in the bag become scrap. */
  function join(mine, theirs) {
    const L = {}; for (const l of A().LV) { const a = mine.L[l], b = theirs.L[l]; if (!used(a) || !used(b)) { const w = used(a) ? a : b || a; if (w) L[l] = copy(w); continue; } const big = wins(b) >= wins(a) ? b : a, small = big === a ? b : a, to = records(copy(big), small); to.scrap += small.scrap; to.orbs = big.orbs + small.orbs;
      for (const q of [...Object.values(small.worn), ...small.bag, ...(small.box ? [small.box] : [])]) { if (!q.id) continue; const c = copy(q); c.id = ++to.n; if (!to.worn[c.slot].id) to.worn[c.slot] = c; else if (!Loot.keep(to, c)) to.scrap += Loot.worth(c); } L[l] = to; }
    return { L, lessons: seen(mine.lessons, theirs.lessons), shown: seen(mine.shown, theirs.shown) };
  }
  const M = { logRead, logWrite, key, plain, sendLog, getLog, players, whose, alias, relabel, works, tidy, same, word, keys, move, moved, list, get, put, taken, create, pack, unpack, merge, join, equal, wins, used, copy };
  root.SSCloud = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
