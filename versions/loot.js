/* The items. Every win drops one: a random kind (from the two this enemy carries, or the boss's own weapon), a random colour,
   and random numbers. No drawing or sound in here (see gear-show.js and adventure.js).

   An item: { id, slot, t: what it looks like (for a weapon: which one), c: colour 0-4, lv: strength 1-9, s: { stat: luck } }
   lv is the row it dropped in; scrap can raise it. luck is how well the number rolled, 0.82 to 1.18.
   Points = base(lv) x colour x luck. All six stats are plain points; effects() turns the points into what they do. */
(function (root) {
  const COLORS = [
    { name: 'Common', col: '#F4F6F5', ink: '#23272E', mult: 1.3, n: 1, scrap: 1 },
    { name: 'Uncommon', col: '#62C04A', ink: '#23272E', mult: 1.7, n: 1, scrap: 2 },
    { name: 'Rare', col: '#4A9BF0', ink: '#23272E', mult: 1.15, n: 2, scrap: 4 },
    { name: 'Epic', col: '#B264EA', ink: '#FFFFFF', mult: 1.5, n: 2, scrap: 8 },
    { name: 'Legendary', col: '#FF9A1F', ink: '#23272E', mult: 1.95, n: 2, scrap: 16 },
  ];
  const STATS = { attack: 'Attack', critical: 'Critical', health: 'Health', block: 'Block', dodge: 'Dodge', speed: 'Speed' };
  /* Every stat comes from exactly two parts. looks = what the part can look like. */
  const SLOTS = {
    weapon: { name: 'Weapon', stats: ['attack', 'critical'] },
    helmet: { name: 'Helmet', stats: ['health', 'critical'], looks: ['horn', 'crest'], names: ['Horned helmet', 'Crested helmet'], best: ['Crown of Sparks', 'Thunder Crest'] },
    body: { name: 'Body armor', stats: ['health', 'block'], looks: ['plate', 'spikes'], names: ['Plate armor', 'Spiked armor'], best: ['Walking Fortress', 'Iron Volcano'] },
    legs: { name: 'Legs', stats: ['speed', 'dodge'], looks: ['treads', 'boots'], names: ['Tank treads', 'Thunder boots'], best: ['Road Eaters', 'Lightning Legs'] },
    tail: { name: 'Tail', stats: ['block', 'dodge'], looks: ['mace', 'blade'], names: ['Mace tail', 'Blade tail'], best: ['Falling Star', 'Comet Tail'] },
    boiler: { name: 'Boiler', stats: ['attack', 'speed'], looks: ['turbo', 'royal'], names: ['Turbo boiler', 'Royal boiler'], best: ['Star Furnace', 'Heart of the Sun'] },
  };
  const ORDER = Object.keys(SLOTS), PARTS = ORDER.slice(1);
  /* Which two parts the three regular enemies of each row carry: together always all five. */
  const CARRY = ['legs tail,helmet body,boiler body', 'helmet tail,legs boiler,body tail', 'body boiler,helmet legs,tail helmet', 'legs body,tail boiler,helmet boiler', 'boiler helmet,body tail,legs tail', 'tail legs,boiler helmet,body legs', 'helmet body,legs tail,boiler body', 'boiler tail,body helmet,legs helmet', 'boiler body,helmet legs,tail boiler' /* the Cloud */].map(r => r.split(',').map(q => q.split(' ')));
  const KEEP = 4; // spares of each part in the bag
  const base = lv => 10 + 6 * (lv - 1), points = (q, k) => Math.max(1, Math.round(base(q.lv) * COLORS[q.c].mult * (q.s[k] || 0))), stats = q => { const o = {}; for (const k of SLOTS[q.slot].stats) if (q.s[k]) o[k] = points(q, k); return o; };
  const power = q => Object.values(stats(q)).reduce((a, b) => a + b, 0);

  /* ---- the odds. x = how hard the enemy is, 0 (first row, easiest level) to 1 (last boss, Champion) ---- */
  const ODDS = [[0, [60, 28, 9, 2, 1]], [0.4, [36, 33, 20, 8, 3]], [0.55, [28, 32, 24, 12, 4]], [1, [10, 20, 34, 26, 10]]];
  const hardness = (lvIdx, row, boss) => Math.min(1, 0.12 * lvIdx + 0.053 * row + (boss ? 0.15 : 0));
  function odds(x) { let i = 0; while (i < ODDS.length - 2 && x > ODDS[i + 1][0]) i++; const [a, p] = ODDS[i], [b, q] = ODDS[i + 1], u = (x - a) / (b - a); return p.map((v, k) => v + (q[k] - v) * u); }

  const plain = () => { const w = {}, g = (slot, k, t) => { w[slot] = { id: 0, slot, t: t || 'plain', c: 0, lv: 1, s: { [k]: 0.45 } }; }; g('weapon', 'attack', 'jaws'); g('helmet', 'health'); g('body', 'health'); g('legs', 'speed'); g('tail', 'block'); g('boiler', 'attack'); return w; };
  /* What he has on one level. Nothing is shared between levels. */
  const fresh = () => ({ won: {}, rec: {}, worn: plain(), bag: [], scrap: 0, dry: 0, dryer: 0, n: 0, done: 0, orbs: 0 /* mythic orbs */, cloud: 0 /* 1 = the Cloud is open */ });

  /* Roll one item. d = { lvIdx, row, boss, weapon, carry }. The hidden safety net: after five plain ones in a row a blue or better gets likelier
     with every win, and after forty wins without an orange so does an orange. */
  function roll(L, d, rnd) {
    rnd = rnd || Math.random; const p = odds(hardness(d.lvIdx, d.row, d.boss)); let c = 0, n = rnd() * p.reduce((a, b) => a + b, 0); while (c < 4 && (n -= p[c]) >= 0) c++;
    if (c < 2 && L.dry >= 5 && rnd() < (L.dry - 4) * 0.25) { c = 2; } if (c < 4 && L.dryer >= 40 && rnd() < (L.dryer - 39) * 0.04) c = 4;
    L.dry = c < 2 ? L.dry + 1 : 0; L.dryer = c < 4 ? L.dryer + 1 : 0;
    const slot = d.boss ? 'weapon' : d.carry[rnd() < 0.5 ? 0 : 1], S = SLOTS[slot], i = rnd() < 0.5 ? 0 : 1, luck = () => +(0.82 + rnd() * 0.36).toFixed(3), s = {};
    if (COLORS[c].n > 1) for (const k of S.stats) s[k] = luck(); else s[S.stats[rnd() < 0.5 ? 0 : 1]] = luck();
    return { id: ++L.n, slot, t: d.boss ? d.weapon : S.looks[i], c, lv: d.row + 1, s };
  }

  /* ---- wearing, keeping, scrapping ---- */
  const spares = (L, slot) => L.bag.filter(q => q.slot === slot), worth = q => q.id ? COLORS[q.c].scrap : 0;
  const drop = (L, q) => { L.scrap += worth(q); L.bag = L.bag.filter(a => a !== q); return worth(q); };
  /* The bag holds KEEP spares of a part. One more, and the weakest of them all becomes scrap (the button says so first). extra = the one about to go in. */
  const squeezed = (L, extra) => { const all = spares(L, extra.slot).filter(q => q !== extra).concat(extra); return all.length > KEEP ? all.reduce((a, b) => power(b) < power(a) ? b : a) : null; };
  const stash = (L, q) => { const out = squeezed(L, q); if (!L.bag.includes(q)) L.bag.push(q); if (out) drop(L, out); };
  /* Put on an item; the old one goes into the bag. */
  function wear(L, q) { const old = L.worn[q.slot]; if (old === q) return; L.bag = L.bag.filter(a => a !== q); L.worn[q.slot] = q; if (old.id) stash(L, old); }
  const keep = (L, q) => { if (squeezed(L, q) === q) return false; stash(L, q); return true; }; // weaker than every spare: there is no point
  /* Scrap makes an item as strong as if it had dropped one row later, up to the furthest row whose boss he has beaten on this level. */
  const cost = q => 3 + q.lv, canRaise = (L, q, cap) => q.id > 0 && q.lv < cap && L.scrap >= cost(q);
  const raise = (L, q, cap) => { if (!canRaise(L, q, cap)) return false; L.scrap -= cost(q); q.lv++; return true; };

  const total = worn => { const o = { attack: 0, critical: 0, health: 0, block: 0, dodge: 0, speed: 0 }; for (const k in worn) { const s = stats(worn[k]); for (const n in s) o[n] += s[n]; } return o; };
  const might = worn => Object.values(worn).reduce((a, q) => a + power(q), 0);
  /* What the points do. One more item's worth of points should help about as much in every stat (stats.js measures it).
     attack: every blow does more. critical: lucky blows come more often and hit harder. health: more health. block: armor, every blow hurts less, and a perfect block
     is a little easier. dodge: a longer safe roll, and after a roll through a blow he glows for a few seconds (HOT in gear.js): he hits harder and every blow hurts less. speed: he swings and runs faster and the fire is ready sooner.
     What changes the timing he knows levels off (soft). */
  const K = { attack: 115, critical: 60, health: 280, block: 360, dodge: 2.6, speed: 1.5, fuel: 40 };
  const soft = (v, half) => v / (v + half);
  function does(t) {
    const dg = soft(t.dodge, 90), bl = soft(t.block, 90);
    return { dmg: 1 + t.attack / K.attack, hp: 1 + t.health / K.health, crit: 0.04 + 0.5 * soft(t.critical, 100), critx: 2 + t.critical / K.critical, armor: 1 / (1 + t.block / K.block), guard: 0.09 * bl, soak: 1 - 0.7 * bl,
      roll: 0.12 * dg, leap: 1, hot: 1 + K.dodge * soft(t.dodge, 150), haste: 1 + K.speed * soft(t.speed, 250), run: 1 + 0.3 * soft(t.speed, 90), fuel: 1 + t.speed / K.fuel };
  }
  const effects = worn => does(total(worn));
  /* One number for how strong he really is: how much he deals times how much he can take. */
  const strength = e => e.dmg * (1 + e.crit * (e.critx - 1)) * Math.sqrt(e.haste) * (1 + (e.hot - 1) * 0.15) * e.hp / e.armor * (1 + e.roll * 2) * (1 + e.guard * 2);
  const title = q => { const S = SLOTS[q.slot]; if (q.slot === 'weapon') { const W = root.SSGear || require('./gear.js'), n = W.PARTS[q.t]; return !q.id ? 'Plain jaws' : q.c === 4 ? n.best : n.name; } if (!q.id) return `Plain ${S.name.toLowerCase()}`; return (q.c === 4 ? S.best : S.names)[S.looks.indexOf(q.t)]; };
  /* A damaged save must never stop the game. */
  function mend(L, kinds) {
    const ok = q => q && typeof q === 'object' && SLOTS[q.slot] && COLORS[q.c] && q.lv >= 1 && q.lv <= 9 && q.s && typeof q.s === 'object' && SLOTS[q.slot].stats.some(k => q.s[k] > 0) && (q.slot === 'weapon' ? kinds.includes(q.t) : q.t === 'plain' || SLOTS[q.slot].looks.includes(q.t)), F = fresh();
    if (!L || typeof L !== 'object' || Array.isArray(L)) return F; for (const k in F) if (typeof L[k] !== typeof F[k] || Array.isArray(L[k]) !== Array.isArray(F[k]) || L[k] === null) L[k] = F[k];
    for (const k of ORDER) if (!ok(L.worn[k]) || L.worn[k].slot !== k) L.worn[k] = F.worn[k]; for (const k in L.worn) if (!SLOTS[k]) delete L.worn[k]; L.bag = L.bag.filter(ok); if (L.box && !ok(L.box)) delete L.box; for (const k in L.rec) if (!L.rec[k] || typeof L.rec[k] !== 'object') delete L.rec[k]; L.scrap = Math.max(0, Math.floor(L.scrap) || 0); return L;
  }
  const M = { COLORS, STATS, SLOTS, ORDER, PARTS, CARRY, KEEP, odds, hardness, fresh, plain, roll, stats, points, power, might, total, does, K, effects, strength, spares, squeezed, worth, drop, wear, keep, cost, canRaise, raise, title, mend };
  root.SSLoot = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
