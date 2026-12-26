/* The Workshop: a weapon, legs and a boiler. Every part but the first ones is won from a boss.
   No drawing or sound in here (see gear-show.js).

   A weapon changes his Light and Heavy; the buttons stay the same. The numbers multiply what his Jaws do,
   in all three kinds of fight. They follow the weapon families of soulslike games:
     Jaws    = straight sword: good at everything
     Claws   = daggers and claws: fastest, shortest, weakest hits
     Hammer  = great hammer: slowest, hits hardest, and a blow does not stop his Heavy
     Drill   = spear: a long straight thrust that hits hardest at the tip
     Anchor  = whip: sweeps furthest and highest, hits everything softly, bounces off armour
   w = time before it lands   lock = seconds before the next attack can start   r = time to recover   d = damage of each hit
   reach = how far   n, gap = how many hits and the seconds between them   both = hits behind him too   high = how high (crowds)
   slip = in a crowd, nothing touches him during the lunge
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
    drill: weapon({ w: 1.35, lock: 0.06, r: 1.15, d: 1.05, reach: 1.5, push: 1.6, how: 'pierce' }, { w: 1.12, r: 1.1, d: 0.5, reach: 1.45, n: 3, gap: 0.08, push: 1, dash: 1250, both: false, slip: true }, { t: 0.95, s: 0.95 }, { high: 230, tip: 1.45, end: 1.2, crowd: 1.3, wide: 0.85, slam: 0.5 }),
    anchor: weapon({ w: 1.7, lock: 0.08, r: 1.3, d: 0.95, reach: 1.85, push: 1.1 }, { w: 1.25, r: 1.15, d: 0.42, reach: 1.6, n: 3, gap: 0.15, push: 1.1 }, { t: 1.5, s: 1.5 }, { high: 560, crowd: 0.62, wide: 0.78 }),
  };
  const PARTS = {
    jaws: { slot: 'weapon', name: 'Jaws', note: 'Good at everything', light: 'Bite', heavy: 'Body slam', bars: [3, 3, 2] },
    hammer: { slot: 'weapon', name: 'Spike hammer', note: 'Slow, but huge. Nothing stops his Heavy', light: 'Big swing', heavy: 'Ground smash', bars: [1, 5, 3], from: 'steg' },
    claws: { slot: 'weapon', name: 'Razor claws', note: 'Super fast. Get close!', light: 'Quick slash', heavy: 'Claw flurry', bars: [5, 2, 1], from: 'raptor' },
    drill: { slot: 'weapon', name: 'Drill', note: 'Long. Hits hardest at the tip', light: 'Long stab', heavy: 'Rocket drill', bars: [3, 3, 4], from: 'drill' },
    anchor: { slot: 'weapon', name: 'Anchor chain', note: 'Sweeps a whole crowd, even up high', light: 'Chain sweep', heavy: 'Spin around', bars: [2, 2, 5], from: 'maw' },
    legs: { slot: 'legs', name: 'Standard legs', note: 'Nothing special' },
    treads: { slot: 'legs', name: 'Tank treads', note: 'Hits hurt less, but he is slower', from: 'digger', add: { armour: 0.93, run: 0.94, leap: 0.94 } },
    boots: { slot: 'legs', name: 'Thunder boots', note: 'Runs faster and rolls further', from: 'thunder', add: { run: 1.15, leap: 1.18 } },
    boiler: { slot: 'boiler', name: 'Small boiler', note: 'Nothing special' },
    turbo: { slot: 'boiler', name: 'Turbo boiler', note: 'Fire is ready sooner', from: 'blimp', add: { fuel: 1.34 } },
    royal: { slot: 'boiler', name: "King's boiler", note: 'More health', from: 'king', add: { hp: 1.08 } },
  };
  const SLOTS = { weapon: ['Weapon', 'jaws'], legs: ['Legs', 'legs'], boiler: ['Boiler', 'boiler'] };
  /* What a set of parts adds to the upgrades (a = the same list the upgrades fill in). */
  function fit(a, gear) {
    a.weapon = gear.weapon; a.legs = gear.legs; a.boiler = gear.boiler; for (const s of ['legs', 'boiler']) { const q = PARTS[gear[s]]; for (const k in (q && q.add) || {}) { if (k === 'armour') a.foe = (a.foe || 1) * q.add[k]; else a[k] = (a[k] || 1) * q.add[k]; } } return a;
  }
  /* One attack with this weapon. base = what the Jaws would do: { w, r, lock }. */
  function swing(W, heavy, ender, base) {
    const X = heavy ? W.H : W.L, many = ender ? 1 : X.n, w = base.w * X.w, gap = X.gap;
    return { X, w, n: many, gap, lock: base.lock + base.w * (X.w - 1) + X.lock, end: w + (many - 1) * gap + base.r * X.r, d: ender ? W.E[ender === 'slam' ? 's' : 't'] : X.d, reach: X.reach, armour: !!X.armour, dash: X.dash || 0, heavy };
  }
  const G = { WEAPONS, PARTS, SLOTS, fit, swing, weapon: m => WEAPONS[m.weapon] || WEAPONS.jaws };
  root.SSGear = G; if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
