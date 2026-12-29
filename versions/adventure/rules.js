/* The map's rules: eight rows of [crew, rival, giant or second rival, boss]. No drawing in here (see adventure.js).
   Each difficulty level is a game of its own: its own wins, records, items and scrap. Nothing is shared between levels.
   All regular fights are open from the start; beating the three of a row opens its boss.
   The ninth row is the Cloud: closed until he owns two Legendary items and has ten mythic orbs. The first win without oil against each of the eight bosses
   gives an orb, and Thunderwing gives another one every time.
   The soar crew comes first, then Skysoarer, then Cloudfixer. Its boss is still to come (SOON), and it does not count for having beaten a level.
   Every win drops an item (loot.js): a regular enemy one of the two parts he carries, a boss only his own weapon.
   How tough every fight is comes from tuning.js, which tune.js writes after letting pretend players fight them. */
(function (root) {
  const STEPS = [
    { id: 'rampage:yard', row: 0, game: 'rampage', stage: 'yard', name: 'Spike\'s crew', intro: 'Smash through his crew!' },
    { id: 'showdown:spike', row: 0, game: 'showdown', stage: 'spike', name: 'Sergeant Spike', intro: 'Now Spike himself!' },
    { id: 'titan:spike', row: 0, game: 'titan', stage: 'spike', name: 'Mega Spike', intro: 'He rebuilt himself. HUGE!' },
    { id: 'showdown:steg', row: 0, boss: true, game: 'showdown', stage: 'steg', name: 'Old Smokestack', intro: 'He shoots the plates off his back!' },
    { id: 'rampage:night', row: 1, game: 'rampage', stage: 'night', name: 'Grape\'s crew', intro: 'Grape\'s crew strikes at night!' },
    { id: 'showdown:grape', row: 1, game: 'showdown', stage: 'grape', name: 'Grape Crusher', intro: 'Grape is fast. Watch closely!' },
    { id: 'titan:grape', row: 1, game: 'titan', stage: 'grape', name: 'Mega Grape', intro: 'Now he is a giant too!' },
    { id: 'showdown:raptor', row: 1, boss: true, game: 'showdown', stage: 'raptor', name: 'Razor Queen', intro: 'She is the fastest of all!' },
    { id: 'rampage:forge', row: 2, game: 'rampage', stage: 'forge', name: 'The boss\'s crew', intro: 'Break into the forge!' },
    { id: 'showdown:boss', row: 2, game: 'showdown', stage: 'boss', name: 'Cranosaurus Rex', intro: 'The boss has three lives!' },
    { id: 'titan:boss', row: 2, game: 'titan', stage: 'boss', name: 'Titan Rex', intro: 'The biggest one yet. Tear him apart!' },
    { id: 'showdown:digger', row: 2, boss: true, game: 'showdown', stage: 'digger', name: 'Big Digger', intro: 'Mind those shovels!' },
    { id: 'rampage:quarry', row: 3, game: 'rampage', stage: 'quarry', name: 'Bill\'s crew', intro: 'New trouble at the quarry!' },
    { id: 'showdown:bill', row: 3, game: 'showdown', stage: 'bill', name: 'Wrecking Bill', intro: 'Watch that wrecking ball!' },
    { id: 'titan:bill', row: 3, game: 'titan', stage: 'bill', name: 'Mega Bill', intro: 'The ball is as big as a house!' },
    { id: 'showdown:drill', row: 3, boss: true, game: 'showdown', stage: 'drill', name: 'Drillhorn', intro: 'Watch the ground!' },
    { id: 'rampage:sky', row: 4, game: 'rampage', stage: 'sky', name: 'Jet\'s crew', intro: 'They come from above!' },
    { id: 'showdown:jet', row: 4, game: 'showdown', stage: 'jet', name: 'Jet Screech', intro: 'Watch his shadow!' },
    { id: 'titan:jet', row: 4, game: 'titan', stage: 'jet', name: 'Mega Jet', intro: 'Rip off his wing!' },
    { id: 'showdown:blimp', row: 4, boss: true, game: 'showdown', stage: 'blimp', name: 'Captain Blimp', intro: 'Bombs away!' },
    { id: 'rampage:throne', row: 5, game: 'rampage', stage: 'throne', name: 'The king\'s crew', intro: 'Everyone at once!' },
    { id: 'showdown:tri', row: 5, game: 'showdown', stage: 'tri', name: 'Tri-Rex', intro: 'Three heads. Never block the red one!' },
    { id: 'titan:tri', row: 5, game: 'titan', stage: 'tri', name: 'Mega Tri', intro: 'The last giant. Take every head!' },
    { id: 'showdown:king', row: 5, boss: true, game: 'showdown', stage: 'king', name: 'King Chrome', intro: 'The king himself. Bow or fight!' },
    /* part 3: sea and sky */
    { id: 'rampage:reef', row: 6, game: 'rampage', stage: 'reef', name: 'The splash crew', intro: 'The yard is flooded!' },
    { id: 'showdown:nell', row: 6, game: 'showdown', stage: 'nell', name: 'Long-Neck Nell', intro: 'Mind that neck!' },
    { id: 'showdown:fin', row: 6, game: 'showdown', stage: 'fin', name: 'Fin Flash', intro: 'As fast as a torpedo!' },
    { id: 'showdown:maw', row: 6, boss: true, game: 'showdown', stage: 'maw', name: 'Admiral Maw', intro: 'The boss of the sea!' },
    { id: 'rampage:clouds', row: 7, game: 'rampage', stage: 'clouds', name: 'The flap crew', intro: 'Hit them when they land!' },
    { id: 'showdown:beaky', row: 7, game: 'showdown', stage: 'beaky', name: 'Beaky', intro: 'Wait until he comes down!' },
    { id: 'showdown:stilts', row: 7, game: 'showdown', stage: 'stilts', name: 'Stilts', intro: 'Watch out for the eggs!' },
    { id: 'showdown:thunder', row: 7, boss: true, game: 'showdown', stage: 'thunder', name: 'Thunderwing', intro: 'The boss of the sky!', orb: true },
    /* part 4: the Cloud */
    { id: 'rampage:soar', row: 8, cloud: true, game: 'rampage', stage: 'soar', name: 'The soar crew', intro: 'Five hundred of them!' },
    { id: 'showdown:skysoarer', row: 8, cloud: true, game: 'showdown', stage: 'skysoarer', name: 'Skysoarer', intro: 'Three horns, four eyes!' },
    { id: 'rampage:fixer', row: 8, cloud: true, game: 'rampage', stage: 'fixer', name: 'Cloudfixer', intro: 'Pop his clouds, then hit him!' },
    { id: 'showdown:tking', row: 8, cloud: true, boss: true, last: true, game: 'showdown', stage: 'tking', name: 'Thunder King', intro: 'The final boss!' },
  ];
  const need = (n, p) => root[n] || (typeof require === 'function' ? require(p) : null), Loot = need('SSLoot', '../loot.js'), Gear = need('SSGear', '../gear.js'), T = () => need('SSTuning', './tuning.js');
  const SOON = 0 /* fights of the Cloud that are not made yet */, ORBS = 10, LEGENDS = 2;
  const LV = ['kid', 'easy', 'rookie', 'fighter', 'champion'], rank = l => LV.indexOf(l), KINDS = Object.keys(Gear.PARTS), rowOf = r => STEPS.map((q, i) => i).filter(i => STEPS[i].row === r);
  for (const q of STEPS) if (q.boss) q.drops = KINDS.find(k => Gear.PARTS[k].from === q.stage); STEPS.forEach((q, i) => { if (!q.boss) q.carry = Loot.CARRY[q.row][i % 4]; });
  const at = s => s.L[s.level] = s.L[s.level] || Loot.fresh(); // everything he has on the level he is playing
  const won = (s, i) => !!at(s).won[STEPS[i].id], beaten = (s, r) => rowOf(r).filter(i => !STEPS[i].boss && won(s, i)).length, bossOf = r => rowOf(r).find(i => STEPS[i].boss);
  /* The way into the Cloud. Once open it stays open, whatever he does with his items. */
  const gate = s => { const L = at(s), n = Object.values(L.worn).concat(L.bag).filter(q => q.c === 4).length; return { orbs: L.orbs, legends: n, open: !!L.cloud }; };
  /* Is there an orb to win here? From every boss once (rec.o), from Thunderwing always. */
  const orbAt = (s, i) => { const q = STEPS[i], r = at(s).rec[q.id]; return !!q.boss && !q.last && !at(s).cloud && (!!q.orb || !(r && r.o)); };
  const enter = s => { const g = gate(s); if (g.open || g.orbs < ORBS || g.legends < LEGENDS) return false; at(s).cloud = 1; return true; };
  const isOpen = (s, i) => STEPS[i] && (STEPS[i].cloud ? !!at(s).cloud && (!STEPS[i - 1].cloud || won(s, i - 1) || won(s, i)) /* one after the other */ : !STEPS[i].boss || beaten(s, STEPS[i].row) === 3 || won(s, i)), all = s => STEPS.every((q, i) => q.cloud || won(s, i)), pageOf = r => r === 8 ? 3 : Math.floor(r / 3), record = (s, i) => { const r = at(s).rec[STEPS[i].id]; return r && r.t > 0 ? r : null; };
  /* Scrap can make an item as strong as the drops of the furthest row whose boss he has beaten. */
  const cap = s => { let c = 0; for (let r = 0; r < 9; r++) if (won(s, bossOf(r))) c = r + 1; return c; };

  /* One blow never takes more of his health than this, however weak his items are: nobody dies from a single mistake. */
  const MOST = { kid: 0.34, easy: 0.4, rookie: 0.5, fighter: 0.6, champion: 0.7 };
  /* A fight with these items on. tough = how much more an enemy of this row takes, more = and this one, foe = how much harder he hits. */
  function gear(l, worn, i, lv, foe) {
    const q = STEPS[i], X = T(), e = Loot.effects(worn), t = X.tough[lv][q.row] * X.more[lv][i], up = Object.assign(e, { weapon: worn.weapon.t }); up.dmg /= t; up.arm = Math.max(0.92, Math.min(1.3, 1 + (up.dmg - 1) * 0.5)); up.foe = foe === undefined ? X.foe[lv][i] : foe; up.most = MOST[lv];
    if (worn.legs.t !== 'plain') up.legs = worn.legs.t; up.worn = worn; return Object.assign({}, l, { up });
  }
  const level = (l, s, i) => gear(l, at(s).worn, i, s.level);
  /* The Power he should have for a fair fight, and how hard it is for him right now, 1 to 10: how much of his health a pretend child of middling talent
     loses in it (X.d), with items of three strengths (X.e), and what lies between them. */
  const wants = (s, i) => T().need[s.level][i];
  function hard(s, i) { const X = T(), d = X.d[s.level][i], e = X.e[s.level][i], v = Math.log(Loot.strength(Loot.effects(at(s).worn))), k = v < Math.log(e[1]) ? 0 : 1, a = Math.log(e[k]), b = Math.log(e[k + 1]), u = Math.max(0, Math.min(1.5, (v - a) / Math.max(0.01, b - a))), n = Math.max(0.02, Math.exp(Math.log(d[k]) + (Math.log(d[k + 1]) - Math.log(d[k])) * u)); return Math.max(1, Math.min(10, Math.round(1 + 9 * (1 - Math.exp(-0.9 * Math.pow(n, 0.75)))))); }
  /* The fight to suggest: the easiest one that is open and not yet won. */
  const next = s => { let best = -1; STEPS.forEach((q, i) => { if (isOpen(s, i) && !won(s, i) && (best < 0 || hard(s, i) < hard(s, best))) best = i; }); return best; };
  /* How much of the enemy is left, 0 to 1. */
  const enemyLeft = f => { if (f.over === 'win') return 0; if (f.fx) return f.fx.hp / 3; const r = f.r; if (!r) return 1 - f.killed / f.total; if (r.parts) return r.order.reduce((a, k) => a + (r.parts[k].gone ? 0 : r.parts[k].hp / r.parts[k].max), 0) / r.order.length; return (Math.max(0, r.lives - 1) + r.core / r.max) / r.d.lives; };

  const A = {
    id: 'loot', steps: STEPS, LV, rank, at, won, isOpen, beaten, bossOf, all, record, cap, gear, level, wants, hard, next, enemyLeft, gate, orbAt, enter, pageOf, SOON, ORBS, LEGENDS, fresh: null,
    fill(s) { for (const k of ['lessons', 'shown', 'L']) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {}; for (const l of LV) if (s.L[l]) s.L[l] = Loot.mend(s.L[l], KINDS); for (const k in s.L) if (!LV.includes(k)) delete s.L[k]; at(s); for (const l in s.L) enter({ level: l, L: s.L }); if (![0, 1, 2, 3].includes(s.page)) s.page = undefined; },
    /* Start this level again from nothing. */
    over(s) { s.L[s.level] = Loot.fresh(); s.page = undefined; },
    /* The moment a fight ends: write it down and roll the item, so nothing is lost if he closes the game. */
    note(s, i, f) {
      const q = STEPS[i], L = at(s), win = f.over === 'win', all0 = all(s), b = bossOf(q.row), open0 = isOpen(s, b), r = L.rec[q.id] = Object.assign({ t: 0, w: 0 }, L.rec[q.id]), pct = v => Math.max(1, Math.min(100, Math.round(v * 100))), F = A.fresh = { best: false };
      r.t++; if (win) { const h = pct(f.p.hp / f.p.max); F.best = r.w > 0 && h > r.b; r.w++; if (!(r.b >= h)) r.b = h; } else { const c = pct(enemyLeft(f)); F.best = !r.w && !!r.c && c < r.c; if (!(r.c <= c)) r.c = c; F.left = c; }
      if (!win) return; if (!L.won[q.id]) { L.won[q.id] = 1; s.page = undefined; if (b !== undefined && !open0 && isOpen(s, b)) F.boss = b; if (!all0 && all(s)) { F.all = true; L.done++; } if (q.boss) F.cap = true; }
      if (q.boss && !q.last && (q.orb || !r.o)) { const shut = !L.cloud; if (!f.oil) { r.o = 1; L.orbs++; } if (shut) { F.orb = !f.oil; F.cloud = enter(s); } }
      L.box = Loot.roll(L, { lvIdx: rank(s.level), row: q.row, boss: !!q.boss, weapon: q.drops, carry: q.carry }); // in its crate until he opens it
    },
    /* What he wears, for the play log: his Power, and for every part [what it is, colour 0-4, strength, its points]. */
    wearing(s) { const w = at(s).worn, gear = {}; for (const k of Loot.ORDER) gear[k] = [w[k].id ? w[k].t : 'plain', w[k].c, w[k].lv, Loot.stats(w[k])]; return { power: Loot.might(w), gear }; },
    /* What he does with the item in the crate. */
    choose(s, v) { const L = at(s), q = L.box; if (!q) return; if (v === 'wear') Loot.wear(L, q); else if (v === 'keep') { if (!Loot.keep(L, q)) return; } else L.scrap += Loot.worth(q); delete L.box; if (enter(s) && A.fresh) A.fresh.cloud = true; },
  };
  root.SSAdventure = A; if (typeof module !== 'undefined') module.exports = A;
})(typeof window !== 'undefined' ? window : globalThis);
