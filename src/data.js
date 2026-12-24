/* Scrapasaurs: every number you might want to tune lives in this file.
   Distances are in world units (Rustjaw is about 325 tall), times in seconds. */
(function (root) {
  const D = {};

  D.ARENA = 3000;          // arena width; the screen shows roughly half of it
  D.TIME_LIMIT = 240;      // hard stop: the healthier robot wins
  D.TARGET = { min: 60, max: 120, win: { spike: 0.65, grape: 0.5, boss: 0.35 } }; // fight length and casual win rates we aim for

  /* Global knobs. The simulator page has a slider for each of these. */
  D.TUNE = { rivalDamage: 1, rivalHealth: 1, windup: 1, rest: 1 };

  D.LEVELS = {
    rookie:   { name: 'Rookie',   damage: 0.62, windup: 1.2,  rest: 1.25, perfect: 0.30, hints: 'always' },
    fighter:  { name: 'Fighter',  damage: 1,    windup: 1,    rest: 1,    perfect: 0.22, hints: 'learning' },
    champion: { name: 'Champion', damage: 1.1,  windup: 0.94, rest: 0.9,  perfect: 0.17, hints: 'never' },
  };

  D.PLAYER = {
    hp: 100, stamina: 100, regen: 32, regenDelay: 0.5,
    speed: 350, half: 60,
    dodgeCost: 24,
    dodgeTime: 0.42, dodgeSafe: 0.34, dodgeDist: 330,
    heatMax: 6, // heat powers the ranged attack; hits and perfect blocks earn it
    cans: 2, canHeal: 35, canTime: 1.0,   // oil cans: he is open to attack while drinking
    // Light: a quick three-hit combo for small openings. wind-up, strike, recovery
    light: { cost: 16, heat: 1, poise: 1, hits: [
      { wind: 0.12, act: 0.08, rec: 0.20, dmg: 7 },
      { wind: 0.11, act: 0.08, rec: 0.22, dmg: 7 },
      { wind: 0.20, act: 0.10, rec: 0.38, dmg: 12 },
    ] },
    // Heavy: one slow, huge hit for big openings. It cannot be cancelled, and
    // it counts double towards stunning a rival.
    heavy: { cost: 34, heat: 2, poise: 2, wind: 0.46, act: 0.12, rec: 0.64, dmg: 23, reach: 30, travel: 420 },
  };

  /* Robots he can play as. */
  D.ROBOTS = {
    rex:   { name: 'Rustjaw', reach: 255, hp: 1, speed: 1, dmg: 1 },
    trike: { name: 'Sergeant Spike', reach: 240, hp: 1.2, speed: 0.82, dmg: 1.05,
      heavy: { act: 0.34, travel: 1000, reach: 0 } }, // his heavy is a short horn rush
  };

  /* Parts won in fights. One per slot. */
  D.PARTS = {
    fire:   { slot: 'ranged', name: 'Fireball',   note: 'Hits from far away', ranged: 'fire' },
    drill:  { slot: 'arms', name: 'Drill',        note: 'Hits harder, a bit slower', dmg: 1.35, atkTime: 1.15 },
    saw:    { slot: 'arms', name: 'Saw',          note: 'Super quick hits', dmg: 0.95, atkTime: 0.78 },
    spring: { slot: 'legs', name: 'Spring legs',  note: 'Longer, cheaper dodges', dodge: 1.25, dodgeCost: 0.7 },
    tank:   { slot: 'core', name: 'Big boiler',   note: 'More health, a bit slower', hp: 1.3, speed: 0.92 },
    turbo:  { slot: 'core', name: 'Turbo boiler', note: 'Energy refills faster', regen: 1.4 },
  };
  D.SLOTS = { ranged: 'Ranged', arms: 'Arms', legs: 'Legs', core: 'Core' };
  D.STOCK = { ranged: 'None', arms: 'Claw', legs: 'Standard legs', core: 'Small boiler' };

  /* Ranged attacks. To add one: describe it here, add a part above with
     slot 'ranged' and ranged: '<its id>', and give it a look in SHOTS in src/scene.js.
       cost = heat used   count = shots per use   gap = seconds between them
       poise = how much it helps to stun (1 = same as its damage) */
  D.RANGED = {
    fire: { name: 'Fireball', wind: 0.28, rec: 0.3, speed: 950, dmg: 20, cost: 3, count: 1, gap: 0.12, poise: 1, color: '#F0813F' },
  };

  /* Rival moves. Each move is one or more strikes:
       wind   the wind-up he has to read       act   how long it can hurt
       a, b   where it hits, measured forwards from the rival's middle
       red    true = cannot be blocked, must be dodged or walked away from
       travel speed while striking             air   time in the air before landing
       linger keeps hurting the whole time     best  what a good player does
     hold = random extra wait, so he must watch instead of counting.
     then = { move, chance } sometimes follows straight on into another move.
     stopEarly = chance that a multi-hit combo ends after the first hit. */
  D.RIVALS = {
    spike: {
      name: 'Sergeant Spike', art: 'trike', hp: 590, half: 130, min: 265, speed: 190,
      space: 430, gap: [0.6, 1.3], poise: 150,
      moves: [
        { id: 'jab', name: 'Horn jab', from: 0, to: 430, w: 4, hold: 0.15, rec: 0.75, then: { move: 'flip', chance: 0.3 },
          strikes: [{ wind: 0.68, act: 0.16, a: 0, b: 310, dmg: 23, travel: 520, best: 'block' }] },
        { id: 'flip', name: 'Scoop', from: 0, to: 400, w: 3, hold: 0.45, rec: 0.95,
          strikes: [{ wind: 0.95, act: 0.18, a: 0, b: 330, dmg: 32, travel: 260, best: 'block' }] },
        { id: 'charge', name: 'Horn charge', from: 380, to: 1700, w: 6, hold: 0.2, rec: 1.1,
          strikes: [{ wind: 1.05, act: 1.15, a: 0, b: 200, dmg: 38, travel: 1050, red: true, best: 'through' }] },
      ],
    },
    grape: {
      name: 'Grape Crusher', art: 'spino', hp: 970, half: 110, min: 250, speed: 310,
      space: 470, gap: [0.45, 1.0], poise: 190,
      moves: [
        { id: 'double', name: 'Double bite', from: 0, to: 430, w: 4, hold: 0.1, rec: 0.75, stopEarly: 0.3,
          strikes: [{ wind: 0.55, act: 0.13, a: 0, b: 310, dmg: 17, travel: 600, best: 'block' },
                    { wind: 0.36, act: 0.13, a: 0, b: 310, dmg: 17, travel: 600, best: 'block' }] },
        { id: 'late', name: 'Sneaky bite', from: 0, to: 430, w: 3, hold: 0.7, rec: 0.9,
          strikes: [{ wind: 0.8, act: 0.15, a: 0, b: 330, dmg: 31, travel: 560, best: 'block' }] },
        { id: 'pounce', name: 'Pounce', from: 320, to: 1100, w: 5, hold: 0.15, rec: 0.95,
          strikes: [{ wind: 0.62, air: 0.55, act: 0.14, a: -190, b: 230, dmg: 34, red: true, best: 'away' }] },
      ],
    },
    boss: {
      name: 'Cranosaurus Rex', art: 'boss', boss: true, hp: 1650, half: 215, min: 330, speed: 125,
      space: 560, gap: [0.6, 1.25], poise: 330, phase2: 0.5,
      moves: [
        { id: 'slam', name: 'Crane slam', from: 250, to: 720, w: 5, hold: 0.35, rec: 1.75, stuck: 600,
          strikes: [{ wind: 1.0, act: 0.16, a: 150, b: 660, dmg: 35, red: true, best: 'through' }] },
        { id: 'bite', name: 'Swoop bite', from: 0, to: 640, w: 5, hold: 0.3, rec: 0.95, then: { move: 'slam', chance: 0.25 },
          strikes: [{ wind: 0.82, act: 0.18, a: 60, b: 600, dmg: 22, travel: 150, best: 'block' }] },
        { id: 'stomp', name: 'Big stomp', from: 0, to: 420, w: 3, hold: 0.2, rec: 1.0,
          strikes: [{ wind: 0.85, act: 0.14, a: -330, b: 400, dmg: 29, red: true, best: 'away' }] },
        { id: 'tail', name: 'Tail whip', behind: true, from: 0, to: 620, w: 6, hold: 0.15, rec: 0.7,
          strikes: [{ wind: 0.68, act: 0.18, a: -580, b: 0, dmg: 19, best: 'block' }] },
        { id: 'fire', name: 'Fire breath', from: 250, to: 900, w: 5, hold: 0, rec: 1.3, phase: 2,
          strikes: [{ wind: 1.15, act: 1.0, a: 240, b: 780, dmg: 36, red: true, linger: true, best: 'through' }] },
      ],
    },
  };
  D.CUP = { name: 'Rust Cup', rivals: ['spike', 'grape', 'boss'] };

  root.SSData = D;
  if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
