/* The weapons. Each boss drops his own; Rustjaw starts with plain Jaws. No drawing or sound in here (see gear-show.js; the items
   themselves, with their colours and numbers, are in loot.js).

   A weapon changes his Light and Heavy; the buttons stay the same. The numbers multiply what his Jaws do,
   in all three kinds of fight. They follow the weapon families of soulslike games:
     Jaws        = straight sword: good at everything
     Claws       = daggers and claws: fastest, shortest, weakest hits
     Hammer      = great hammer: slowest, hits hardest, and a blow does not stop his Heavy
     Drill       = spear: a long straight thrust that hits hardest at the tip
     Anchor      = whip: sweeps furthest and highest, hits everything softly, bounces off armour
     Tachi       = katana: quick, long cuts; Light straight out of a roll is a flash cut; his Heavy is a long stab
     Giant sword = colossal sword: slow, heavy chops that reach very far
     Twinblade   = two blades on one handle: every Light cuts twice, his Heavy is a spinning storm of weak hits
     Thunder sword = the storm swords that throw lightning: a plain long cut, and a Heavy that strikes from across the arena
   w = time before it lands   lock = seconds before the next attack can start   r = time to recover   d = damage of each hit
   reach = how far   n, gap = how many hits and the seconds between them   both = hits behind him too   high = how high (crowds)
   slip = in a crowd, nothing touches him during the lunge   draw = Light right after a roll is instant and hits harder
   push = how far things fly   dash = speed of his lunge   tip = extra damage at the end of its reach (end = the same, in a crowd)   need = how much it shakes a green power-up
   crowd, wide = against a crowd, damage and reach are multiplied by this, so that no weapon is best everywhere; slam = width of its Scrap Slam there
   E = damage of the two combo endings: t = Light Light Light, s = Light Light Heavy */
(function (root) {
  const L = { w: 1, lock: 0, r: 1, d: 1, reach: 1, n: 1, gap: 0, push: 1, need: 1, how: 'bite' }, H = { w: 1, lock: 0, r: 1, d: 1, reach: 1, n: 1, gap: 0, push: 1, need: 2, both: true, how: 'smash' };
  const weapon = (l, h, e, o) => Object.assign({ crowd: 1, wide: 1, slam: 1, L: Object.assign({}, L, l), H: Object.assign({}, H, h), E: Object.assign({ t: 1, s: 1 }, e), high: 330 }, o);
  const WEAPONS = {
    jaws: weapon({}, {}, {}),
    claws: weapon({ w: 0.62, r: 0.7, d: 0.72, reach: 0.85, push: 0.45 }, { w: 0.72, r: 0.75, d: 0.4, reach: 0.9, n: 4, gap: 0.085, push: 0.5, dash: 620 }, { t: 1.25, s: 1.22 }, { crowd: 0.95 }),
    hammer: weapon({ w: 2, lock: 0.12, r: 1.5, d: 2.5, reach: 1.1, push: 1.5, need: 2, how: 'smash' }, { w: 1.6, r: 1.35, d: 2.3, reach: 1.28, push: 1.5, need: 3, armour: true }, { t: 1.5, s: 1.4 }, { high: 520, crowd: 0.72, wide: 0.88 }),
    drill: weapon({ w: 1.35, lock: 0.06, r: 1.15, d: 1.05, reach: 1.5, push: 1.6, how: 'pierce' }, { w: 1.12, r: 1.1, d: 0.5, reach: 1.45, n: 3, gap: 0.08, push: 1, dash: 1250, both: false, slip: true }, { t: 0.95, s: 0.95 }, { high: 230, tip: 1.45, end: 1.2, crowd: 0.95, wide: 0.85, slam: 0.5 }),
    anchor: weapon({ w: 1.7, lock: 0.08, r: 1.3, d: 0.95, reach: 1.85, push: 1.1 }, { w: 1.25, r: 1.15, d: 0.42, reach: 1.6, n: 3, gap: 0.15, push: 1.1 }, { t: 1.5, s: 1.5 }, { high: 560, crowd: 0.62, wide: 0.78 }),
    tachi: weapon({ w: 0.95, lock: 0.03, r: 0.9, d: 0.95, reach: 1.25, push: 0.9 }, { w: 1.4, r: 1.2, d: 1.2, reach: 1.7, push: 1.5, dash: 900, slip: true }, { t: 1.15, s: 1.3 }, { high: 380, draw: true, crowd: 0.6, wide: 0.66 }),
    great: weapon({ w: 2.2, lock: 0.14, r: 1.6, d: 2.6, reach: 1.6, push: 1.7, need: 2, how: 'smash' }, { w: 1.65, r: 1.35, d: 2.4, reach: 1.7, push: 1.8, need: 3 }, { t: 1.45, s: 1.4 }, { high: 600, crowd: 0.7, wide: 0.66 }),
    twin: weapon({ w: 0.95, lock: 0, r: 0.95, d: 0.55, reach: 1.1, n: 2, gap: 0.11, push: 0.6 }, { w: 0.9, r: 1, d: 0.3, reach: 1.15, n: 5, gap: 0.1, push: 0.6, dash: 520 }, { t: 1.15, s: 1.1 }, { high: 400, crowd: 0.85, wide: 0.95 }),
  };
  WEAPONS.storm = weapon({ w: 1.1, lock: 0.05, r: 1, d: 1, reach: 1.3, push: 1 }, { w: 1.5, r: 1.2, d: 0.72, reach: 2.6, n: 2, gap: 0.13, push: 1.2, both: false, how: 'pierce' }, { t: 1.2, s: 1.25 }, { high: 560, crowd: 0.72, wide: 0.72 });
  /* from = the boss who drops it. best = the name of an orange one. bars = Speed, Power, Reach. */
  const PARTS = {
    jaws: { name: 'Jaws', best: 'World Biter', note: 'Good at everything', light: 'Bite', heavy: 'Body slam', bars: [3, 3, 2], from: 'digger' },
    hammer: { name: 'Spike hammer', best: 'Earthquake', note: 'Slow, but nothing stops his Heavy', light: 'Big swing', heavy: 'Ground smash', bars: [1, 5, 3], from: 'steg' },
    claws: { name: 'Razor claws', best: 'Ten Tigers', note: 'Super fast. Get close!', light: 'Quick slash', heavy: 'Claw flurry', bars: [5, 2, 1], from: 'raptor' },
    drill: { name: 'Drill', best: 'Core Cracker', note: 'Long. Hits hardest at the tip', light: 'Long stab', heavy: 'Rocket drill', bars: [3, 3, 4], from: 'drill' },
    tachi: { name: 'Tachi', best: 'Silent Lightning', note: 'Roll, then Light: a flash cut!', light: 'Quick cut', heavy: 'Long stab', bars: [4, 3, 4], from: 'blimp' },
    great: { name: 'Giant sword', best: 'Mountain Splitter', note: 'Slow, long and very heavy', light: 'Wide chop', heavy: 'Sky chop', bars: [1, 5, 4], from: 'king' },
    anchor: { name: 'Anchor chain', best: 'Deep Sea Fury', note: 'Sweeps a whole crowd, even up high', light: 'Chain sweep', heavy: 'Spin around', bars: [2, 2, 5], from: 'maw' },
    twin: { name: 'Twinblade', best: 'Hurricane', note: 'Spins and cuts again and again', light: 'Double cut', heavy: 'Blade storm', bars: [4, 2, 3], from: 'thunder' },
    storm: { name: 'Thunder sword', best: 'Crown of the Sky', note: 'His Heavy throws lightning, very far!', light: 'Zap cut', heavy: 'Lightning', bars: [3, 3, 5], from: 'tking' },
  };
  /* One attack with this weapon. base = what the Jaws would do: { w, r, lock }. haste = how fast his items make him; quick = a flash cut out of a roll. */
  function swing(W, heavy, ender, base, haste, quick) {
    const X = heavy ? W.H : W.L, many = ender ? 1 : X.n, h = haste || 1, w = base.w * X.w * (quick ? 0.3 : 1) / h, gap = X.gap / h;
    return { X, w, n: many, gap, lock: base.lock / h + (w - base.w / h) + X.lock / h + (heavy ? 0 : (many - 1) * gap), end: w + (many - 1) * gap + base.r * X.r / h, d: (ender ? W.E[ender === 'slam' ? 's' : 't'] : X.d) * (quick ? 1.35 : 1), reach: X.reach, armour: !!X.armour, dash: X.dash || 0, heavy, quick };
  }
  /* How much easier than the tuned fights the game is, on every level: enemies have half the health (so everything he does counts double) and he has a quarter
     more. crowd = how hard the enemies of a crowd hit: most of them fall in one hit anyway, so half the health alone changes little there.
     gentle (only 7 years old) = how hard everyone hits there. The tuning programs switch all this off with raw. */
  const EASE = { enemy: 0.5, mine: 1.25, crowd: 0.7 };
  const ease = (m, l, crowd) => { if (l.raw) return m; if (crowd) m.foe *= EASE.crowd; m.dmg /= EASE.enemy; m.hp *= EASE.mine; m.foe *= l.gentle || 1; return m; };
  const HOT = 4; // so many seconds he glows after a roll through a blow
  const G = { EASE, HOT, ease, WEAPONS, PARTS, swing, weapon: m => WEAPONS[m.weapon] || WEAPONS.jaws };
  root.SSGear = G; if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
