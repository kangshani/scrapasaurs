/* Showdown rules. A rival attacks in short strings of blows, each with its own
   rhythm. Every perfect block adds to the chain; when the string ends, one
   Counter spends the whole chain at once. No drawing or sound in here. */
(function (root) {
  const Gear = root.SSGear || require('../gear.js');
  const KEYS = ['light', 'heavy', 'block', 'dodge', 'ranged', 'heal'];
  const CAN = { n: 2, heal: 0.3, at: 0.75, time: 1 }; // oil cans: a share of full health; he can be hit while he drinks, and then the can is not spent
  const DT = 1 / 60, W = 3000;
  const P = { hp: 112, speed: 360, dodge: 0.42, safe: 0.32, dodgeDist: 420, chainMax: 9, tap: 0.24, rest: 0.2, heal: 30, fire: 5, heavy: { wind: 0.3, act: 0.1, rec: 0.36 } };
  /* A blow: [move, wind-up seconds, damage, reach, red?]. It lands exactly when the wind-up ends. */
  /* Extras a blow can have: shot = thrown, and lands after fl seconds in the air (block it perfectly and it flies back);
     dive = drops from the sky onto his shadow; stay = reaches far without a lunge; rev = turns his back;
     green = a power-up: hit him `need` times to stop it. A string with sp is a special: once in each life, below half. */
  const makeTricks = root.SSTricks || require('./tricks.js');
  const Y = (m, w, d, b, o) => Object.assign({ m, w, d, b }, o), X = (m, w, d, b, o) => Object.assign({ m, w, d, b, red: true }, o);
  const TYRE = w => Y('toss', w, 16, 9999, { shot: 'tyre', fl: 0.44 });
  const RIVALS = {
    spike: { name: 'Sergeant Spike', art: 'trike', half: 130, core: 450, lives: 2, gap: [0.55, 1.1], space: 430, speed: 230, strings: [
      { w: 4, s: [Y('jab', 0.78, 19, 330), Y('flip', 0.68, 22, 330)] },
      { w: 3, s: [Y('jab', 0.76, 18, 330), Y('jab', 0.42, 15, 330), Y('flip', 0.78, 22, 330)] },
      { w: 3, s: [X('charge', 1.05, 28, 330, { run: 900 })] },
      { w: 2, s: [Y('flip', 0.9, 22, 330), X('quake', 0.85, 26, 460)] },
      { w: 4, p: 2, s: [Y('jab', 0.7, 16, 330), Y('jab', 0.38, 14, 330), Y('jab', 0.38, 14, 330), Y('flip', 0.8, 24, 330)] },
      { w: 3, p: 2, s: [Y('flip', 0.75, 20, 330), Y('jab', 0.4, 15, 330), X('charge', 0.95, 28, 330, { run: 900 })] },
      { w: 3, s: [TYRE(1.15), Y('flip', 0.85, 20, 330)] }, { w: 2, p: 2, s: [TYRE(1.05), TYRE(0.6), Y('jab', 0.7, 16, 330)] },
      { w: 2, s: [X('steam', 2.3, 30, 620, { stay: true, green: true, need: 3 })] },
      { sp: 'STAMPEDE!', s: [X('charge', 1.05, 20, 330, { run: 900 }), X('charge', 0.85, 20, 330, { run: 900 }), X('charge', 0.75, 20, 330, { run: 900 }), Y('flip', 0.95, 22, 330)] }] },
    grape: { name: 'Grape Crusher', art: 'spino', half: 110, core: 510, lives: 2, gap: [0.45, 0.95], space: 450, speed: 330, strings: [
      { w: 4, s: [Y('double', 0.7, 16, 330), Y('double', 0.36, 16, 330)] },
      { w: 3, s: [Y('double', 0.68, 15, 330), Y('double', 0.34, 15, 330), Y('late', 0.95, 24, 340)] },
      { w: 3, s: [Y('flurry', 0.7, 11, 330), Y('flurry', 0.3, 11, 330), Y('flurry', 0.3, 11, 330), Y('flurry', 0.56, 18, 330)] },
      { w: 3, s: [X('pounce', 0.95, 27, 360, { run: 200 })] },
      { w: 4, p: 2, s: [Y('double', 0.62, 14, 330), Y('double', 0.32, 14, 330), Y('flurry', 0.55, 11, 330), Y('flurry', 0.28, 11, 330), Y('late', 0.9, 24, 340)] },
      { w: 3, p: 2, s: [Y('late', 0.8, 22, 340), X('pounce', 0.85, 27, 360, { run: 200 })] },
      { w: 3, s: [X('saw', 1.15, 22, 9999, { shot: 'saw', fl: 0.5 }), Y('double', 0.7, 15, 330)] }, { w: 2, s: [X('sharpen', 2.1, 30, 420, { run: 300, green: true, need: 3 })] },
      { sp: 'SAW STORM!', s: [Y('flurry', 0.8, 9, 330), Y('flurry', 0.42, 9, 330), Y('flurry', 0.36, 9, 330), Y('flurry', 0.32, 9, 330), Y('flurry', 0.32, 9, 330), Y('late', 0.95, 22, 340)] }] },
    boss: { name: 'Cranosaurus Rex', art: 'boss', half: 215, core: 405, lives: 3, gap: [0.55, 1.05], space: 600, speed: 170, strings: [
      { w: 4, s: [Y('bite', 0.88, 18, 600), Y('snap', 0.62, 18, 600)] },
      { w: 3, s: [X('slam', 1.05, 28, 640)] },
      { w: 3, s: [Y('snap', 0.8, 15, 600), Y('snap', 0.46, 15, 600), Y('bite', 0.84, 22, 600)] },
      { w: 3, p: 2, s: [Y('bite', 0.76, 16, 600), Y('snap', 0.44, 14, 600), X('slam', 0.95, 28, 640)] },
      { w: 3, p: 2, s: [X('stomp', 0.9, 24, 640), Y('bite', 0.72, 18, 600), Y('bite', 0.5, 18, 600)] },
      { w: 4, p: 3, s: [Y('snap', 0.7, 13, 600), Y('snap', 0.4, 13, 600), Y('snap', 0.4, 13, 600), Y('snap', 0.4, 13, 600), Y('bite', 0.8, 24, 600)] },
      { w: 3, s: [Y('tail', 0.95, 19, 620, { rev: true }), Y('bite', 0.8, 18, 600)] }, { w: 2, p: 2, s: [X('fire', 1.25, 26, 1000, { stay: true })] }, { w: 2, s: [X('boiler', 2.5, 30, 900, { stay: true, green: true, need: 4 })] },
      { sp: 'MELTDOWN!', s: [X('stomp', 1, 20, 640), X('drop', 1, 18, 9999, { shot: 'crate', fl: 0.6 }), X('drop', 0.75, 18, 9999, { shot: 'crate', fl: 0.55 }), Y('bite', 0.85, 18, 600), X('slam', 1, 24, 640)] }] },
    bill: { name: 'Wrecking Bill', art: 'bill', half: 140, core: 470, lives: 3, gap: [0.6, 1.1], space: 450, speed: 200, strings: [
      { w: 4, s: [Y('club', 0.92, 19, 340), Y('back', 0.6, 19, 340)] }, { w: 3, s: [X('ball', 1.15, 28, 420)] }, { w: 3, s: [X('roll', 1.05, 26, 330, { run: 1000 })] },
      { w: 3, s: [Y('club', 0.85, 16, 340), Y('back', 0.52, 16, 340), X('ball', 1.05, 27, 420)] }, { w: 2, s: [X('tuck', 2.4, 28, 520, { stay: true, green: true, need: 4 })] },
      { w: 3, p: 2, s: [Y('club', 0.8, 14, 340), Y('back', 0.46, 14, 340), Y('club', 0.46, 14, 340), Y('back', 0.46, 18, 340)] }, { w: 3, p: 2, s: [X('roll', 0.95, 24, 330, { run: 1000 }), Y('back', 0.8, 18, 340)] },
      { sp: 'WRECKING BALL!', s: [Y('spinball', 0.95, 9, 360), Y('spinball', 0.66, 9, 360), Y('spinball', 0.52, 9, 360), Y('spinball', 0.42, 9, 360), Y('spinball', 0.36, 9, 360), X('ball', 1.05, 26, 420)] }] },
    jet: { name: 'Jet Screech', art: 'jet', half: 120, core: 455, lives: 3, gap: [0.45, 0.95], space: 520, speed: 380, strings: [
      { w: 4, s: [Y('peck', 0.8, 14, 340), Y('peck', 0.38, 14, 340), Y('peck', 0.38, 14, 340)] }, { w: 3, s: [Y('wing', 0.88, 18, 350), Y('wing', 0.55, 18, 350)] }, { w: 3, s: [X('dive', 1.35, 27, 200, { dive: true })] },
      { w: 3, s: [Y('darts', 1.15, 11, 9999, { shot: 'dart', fl: 0.42 }), Y('darts', 0.42, 11, 9999, { shot: 'dart', fl: 0.32 }), Y('darts', 0.42, 11, 9999, { shot: 'dart', fl: 0.32 })] },
      { w: 2, s: [X('scream', 2.2, 28, 800, { stay: true, green: true, need: 3 })] }, { w: 3, p: 2, s: [X('gale', 1.2, 24, 1000, { stay: true }), Y('peck', 0.75, 16, 340)] },
      { w: 3, p: 2, s: [Y('wing', 0.8, 16, 350), Y('peck', 0.44, 13, 340), X('dive', 1.25, 26, 200, { dive: true })] },
      { sp: 'DIVE BOMB!', s: [X('dive', 1.35, 20, 200, { dive: true }), X('dive', 1.05, 20, 200, { dive: true }), X('dive', 0.95, 20, 200, { dive: true }), Y('wing', 0.9, 20, 350)] }] },
    /* The rule to learn: the red head can never be blocked. */
    tri: { name: 'Tri-Rex', art: 'tri', half: 150, core: 480, lives: 3, gap: [0.5, 1], space: 520, speed: 210, strings: [
      { w: 4, s: [Y('biteA', 0.88, 17, 460), Y('biteB', 0.6, 17, 460)] }, { w: 3, s: [Y('biteB', 0.82, 15, 460), Y('biteA', 0.5, 15, 460), Y('biteB', 0.5, 17, 460)] }, { w: 3, s: [X('biteC', 0.95, 27, 470)] },
      { w: 3, s: [Y('biteA', 0.82, 16, 460), X('biteC', 0.85, 25, 470)] }, { w: 2, s: [X('tread', 1.05, 27, 480)] }, { w: 2, s: [X('howl', 2.4, 30, 900, { stay: true, green: true, need: 4 })] },
      { w: 3, p: 2, s: [X('breath', 1.3, 27, 1000, { stay: true })] }, { w: 3, p: 2, s: [Y('biteB', 0.76, 14, 460), Y('biteA', 0.44, 14, 460), X('biteC', 0.8, 25, 470), Y('biteB', 0.7, 16, 460)] },
      { sp: 'THREE HEADS!', s: [Y('biteA', 0.9, 12, 460), Y('biteB', 0.52, 12, 460), X('biteC', 0.78, 18, 470), Y('biteB', 0.66, 12, 460), Y('biteA', 0.5, 12, 460), X('biteC', 0.78, 20, 470)] }] },
  };
  /* The six row bosses. They hit harder and mix more than the rivals; each has a trick of his own. */
  const PLATE = (w, fl) => Y('plates', w, 14, 9999, { shot: 'plate', fl: fl || 0.42 }), CANNON = (w, fl) => Y('cannon', w, 14, 9999, { shot: 'ball', fl: fl || 0.44 }), BOMB = (w, fl) => X('bombs', w, 19, 9999, { shot: 'bomb', fl: fl || 0.58 }), ROCK = (w, fl) => X('boulder', w, 22, 9999, { shot: 'rock', fl: fl || 0.56 }), CAVE = w => X('cavein', w, 17, 9999, { shot: 'rock2', fl: 0.58 }), CROWN = w => Y('crownT', w, 18, 9999, { shot: 'crown', fl: 0.5 });
  const BOSSES = {
    /* fires the plates off his own back */
    steg: { name: 'Old Smokestack', art: 'steg', trick: 'helpers', half: 150, core: 460, lives: 3, gap: [0.55, 1.05], space: 470, speed: 200, strings: [
      { w: 4, s: [Y('swat', 0.9, 19, 380, { rev: true }), Y('bash', 0.72, 18, 350)] }, { w: 3, s: [Y('bash', 0.8, 15, 350), Y('bash', 0.46, 15, 350), Y('swat', 0.86, 20, 380, { rev: true })] }, { w: 4, s: [PLATE(1.05), PLATE(0.5), PLATE(0.5)] },
      { w: 3, s: [X('ram', 1.05, 26, 340, { run: 950 })] }, { w: 3, s: [X('chimney', 1.25, 25, 640, { stay: true })] }, { w: 2, s: [X('stoke', 2.4, 29, 700, { stay: true, green: true, need: 4 })] },
      { w: 3, p: 2, s: [PLATE(0.95), PLATE(0.45), X('ram', 0.95, 24, 340, { run: 950 })] }, { w: 3, p: 2, s: [Y('bash', 0.75, 14, 350), Y('swat', 0.62, 16, 380, { rev: true }), X('chimney', 1.1, 24, 640, { stay: true })] },
      { sp: 'FULL STEAM!', s: [PLATE(0.95), PLATE(0.42), PLATE(0.36), PLATE(0.36), X('chimney', 1.1, 22, 640, { stay: true }), Y('bash', 0.8, 18, 350)] }] },
    /* the fastest of all */
    raptor: { name: 'Razor Queen', art: 'raptor', trick: 'passes', half: 105, core: 430, lives: 3, gap: [0.4, 0.85], space: 480, speed: 420, strings: [
      { w: 4, s: [Y('slash', 0.72, 14, 350), Y('slashb', 0.36, 14, 350)] }, { w: 4, s: [Y('slash', 0.7, 12, 350), Y('slashb', 0.34, 12, 350), Y('slash', 0.34, 12, 350), Y('kick', 0.72, 20, 370)] }, { w: 3, s: [X('whirl', 0.95, 25, 410)] },
      { w: 3, s: [X('swoop', 1.3, 26, 210, { dive: true })] }, { w: 3, s: [Y('kick', 0.95, 21, 370), Y('slashb', 0.44, 13, 350)] }, { w: 2, s: [X('shriek', 2.1, 28, 760, { stay: true, green: true, need: 3 })] },
      { w: 3, p: 2, s: [Y('slash', 0.66, 12, 350), Y('slashb', 0.32, 12, 350), X('whirl', 0.82, 23, 410)] }, { w: 3, p: 2, s: [X('swoop', 1.2, 22, 210, { dive: true }), Y('kick', 0.7, 18, 370)] },
      { sp: 'CLAW STORM!', s: [Y('slash', 0.8, 9, 350), Y('slashb', 0.38, 9, 350), Y('slash', 0.32, 9, 350), Y('slashb', 0.3, 9, 350), Y('slash', 0.3, 9, 350), Y('kick', 0.8, 18, 370), X('swoop', 1.15, 20, 210, { dive: true })] }] },
    /* slow, tall, and everything he does shakes the ground */
    digger: { name: 'Big Digger', art: 'digger', trick: 'tennis', half: 165, core: 440, lives: 3, gap: [0.6, 1.1], space: 560, speed: 160, strings: [
      { w: 4, s: [Y('shovel', 0.95, 20, 500), Y('scoop', 0.62, 19, 500)] }, { w: 3, s: [Y('shovel', 0.86, 16, 500), Y('scoop', 0.52, 16, 500), Y('shovel', 0.52, 18, 500)] }, { w: 3, s: [X('dig', 1.15, 28, 620)] },
      { w: 3, s: [ROCK(1.2)] }, { w: 2, s: [X('revup', 2.4, 30, 620, { stay: true, green: true, need: 4 })] },
      { w: 3, p: 2, s: [Y('scoop', 0.8, 16, 500), X('dig', 0.98, 26, 620)] }, { w: 3, p: 2, s: [ROCK(1.1), ROCK(0.85), Y('shovel', 0.85, 18, 500)] },
      { sp: 'EARTHQUAKE!', s: [X('dig', 1.1, 20, 640), X('dig', 0.9, 20, 640), ROCK(1), Y('shovel', 0.8, 15, 500), Y('scoop', 0.5, 15, 500), X('dig', 0.95, 22, 640)] }] },
    /* digs under him: watch the dirt */
    drill: { name: 'Drillhorn', art: 'drill', trick: 'mole', half: 125, core: 470, lives: 3, gap: [0.5, 1], space: 470, speed: 250, strings: [
      { w: 4, s: [Y('jabN', 0.8, 16, 360), Y('jabF', 0.42, 16, 360)] }, { w: 3, s: [Y('jabN', 0.76, 13, 360), Y('jabF', 0.38, 13, 360), Y('nod', 0.92, 22, 360)] }, { w: 4, s: [X('burrow', 1.6, 27, 220, { dive: true, under: true })] },
      { w: 3, s: [X('bore', 1.05, 26, 350, { run: 950 })] }, { w: 2, s: [X('overheat', 2.2, 28, 520, { stay: true, green: true, need: 3 })] },
      { w: 3, p: 2, s: [X('burrow', 1.45, 22, 220, { dive: true, under: true }), X('burrow', 1.25, 22, 220, { dive: true, under: true })] }, { w: 3, p: 2, s: [Y('nod', 0.86, 18, 360), Y('jabF', 0.44, 13, 360), X('bore', 0.95, 23, 350, { run: 950 })] },
      { sp: 'CAVE-IN!', s: [CAVE(1.05), CAVE(0.78), CAVE(0.72), X('burrow', 1.4, 22, 220, { dive: true, under: true }), Y('nod', 0.9, 18, 360)] }] },
    /* cannons in front, bombs from above */
    blimp: { name: 'Captain Blimp', art: 'blimp', trick: 'bombs', half: 185, core: 430, lives: 3, gap: [0.55, 1.05], space: 580, speed: 230, strings: [
      { w: 4, s: [CANNON(1.1), CANNON(0.52), CANNON(0.52)] }, { w: 3, s: [Y('nose', 0.95, 21, 470), Y('shoo', 0.66, 17, 470)] }, { w: 3, s: [BOMB(1.05), BOMB(0.72)] }, { w: 3, s: [X('belly', 1.45, 28, 270, { dive: true })] },
      { w: 3, s: [X('propwash', 1.25, 25, 1000, { stay: true })] }, { w: 2, s: [X('inflate', 2.4, 29, 760, { stay: true, green: true, need: 4 })] },
      { w: 3, p: 2, s: [CANNON(0.95), CANNON(0.44), BOMB(0.95)] }, { w: 3, p: 2, s: [Y('shoo', 0.8, 15, 470), Y('nose', 0.62, 17, 470), X('belly', 1.3, 25, 270, { dive: true })] },
      { sp: 'BOMBS AWAY!', s: [BOMB(1), BOMB(0.68), BOMB(0.64), CANNON(0.9), CANNON(0.42), X('belly', 1.3, 24, 270, { dive: true })] }] },
    /* the last boss: he has learned something from all of them */
    king: { name: 'King Chrome', art: 'king', trick: 'says', half: 150, core: 450, lives: 3, gap: [0.45, 0.95], space: 560, speed: 240, strings: [
      { w: 4, s: [Y('sword', 0.82, 17, 500), Y('sword2', 0.44, 17, 500)] }, { w: 3, s: [Y('sword', 0.78, 14, 500), Y('sword2', 0.42, 14, 500), Y('lunge', 0.94, 23, 520)] }, { w: 3, s: [X('hammer', 1.05, 28, 540)] }, { w: 3, s: [CROWN(1.1), Y('sword2', 0.72, 16, 500)] },
      { w: 3, s: [X('vault', 1.35, 27, 230, { dive: true })] }, { w: 2, s: [X('decree', 2.3, 30, 900, { stay: true, green: true, need: 4 })] },
      { w: 3, p: 2, s: [Y('sword', 0.74, 13, 500), X('hammer', 0.86, 25, 540), Y('lunge', 0.8, 18, 520)] }, { w: 3, p: 2, s: [X('vault', 1.25, 22, 230, { dive: true }), Y('sword', 0.7, 14, 500), Y('sword2', 0.4, 14, 500)] }, { w: 3, p: 3, s: [X('hammer', 0.98, 22, 540), X('hammer', 0.78, 22, 540), CROWN(0.9)] },
      { sp: 'KING OF SCRAP!', s: [Y('sword', 0.85, 11, 500), Y('sword2', 0.42, 11, 500), X('hammer', 0.85, 18, 540), CROWN(0.85), X('vault', 1.2, 18, 230, { dive: true }), Y('lunge', 0.85, 18, 520)] }] },
  };
  /* Part 3. sea = the ground is under water. sky = he stays up high, out of reach, and comes down only to strike;
     then he has to rest on the ground for a moment. Sky ones have much less health. */
  const JET = (w, fl) => Y('spit', w, 14, 9999, { shot: 'water', fl: fl || 0.42 }), TIDE = (w, d) => X('tide', w, d || 25, 1150, { stay: true, wave: true }), GUSH = (w, d) => X('geyser', w, d || 26, 230, { dive: true, under: true }), FLOP = (w, d) => X('flop', w, d || 26, 250, { dive: true }), POOL = (w, n) => X('pool', w, 28, 700, { stay: true, green: true, need: n });
  const PLUME = (w, fl) => Y('feathers', w, 12, 9999, { shot: 'feather', fl: fl || 0.44 }), EGG = (w, fl) => X('eggs', w, 18, 9999, { shot: 'egg', fl: fl || 0.6 }), BOLT = (w, fl) => X('bolts', w, 20, 9999, { shot: 'bolt', fl: fl || 0.34 }), SNIPE = (w, d) => X('snipe', w, d || 25, 220, { dive: true }), GAZE = (w, fl) => Y('gaze', w, 13, 9999, { shot: 'glare', fl: fl || 0.36 }), GUST = w => X('gust', w, 23, 1000, { stay: true }), CAW = (w, n) => X('cawing', w, 27, 760, { stay: true, green: true, need: n });
  const WILD = {
    nell: { name: 'Long-Neck Nell', art: 'nell', sea: true, half: 165, core: 450, lives: 3, gap: [0.55, 1.05], space: 560, speed: 220, strings: [
      { w: 4, s: [Y('lash', 0.88, 18, 520), Y('lash2', 0.52, 18, 520)] }, { w: 3, s: [Y('lash', 0.8, 15, 520), Y('lash2', 0.46, 15, 520), Y('snatch', 0.92, 22, 530)] }, { w: 3, s: [JET(1.05), JET(0.5), JET(0.5)] }, { w: 4, s: [TIDE(1.3)] },
      { w: 3, s: [FLOP(1.4)] }, { w: 2, s: [POOL(2.4, 4)] }, { w: 3, p: 2, s: [Y('snatch', 0.85, 18, 530), TIDE(1.05, 23)] }, { w: 3, p: 2, s: [JET(0.95), JET(0.42), FLOP(1.25, 23)] },
      { sp: 'HIGH TIDE!', s: [TIDE(1.15, 19), TIDE(0.95, 19), JET(0.9), JET(0.42), FLOP(1.2, 20)] }] },
    fin: { name: 'Fin Flash', art: 'fin', sea: true, half: 125, core: 435, lives: 3, gap: [0.4, 0.85], space: 480, speed: 430, strings: [
      { w: 4, s: [Y('skim', 0.74, 15, 370), Y('skim2', 0.38, 15, 370)] }, { w: 3, s: [Y('skim', 0.7, 12, 370), Y('skim2', 0.34, 12, 370), Y('skim', 0.36, 12, 370), Y('fluke', 0.74, 19, 380, { rev: true })] }, { w: 3, s: [Y('fluke', 0.92, 20, 380, { rev: true }), Y('skim2', 0.5, 14, 370)] }, { w: 4, s: [X('torpedo', 1.0, 26, 350, { run: 1000 })] },
      { w: 3, s: [FLOP(1.25)] }, { w: 2, s: [POOL(2.1, 3)] }, { w: 3, p: 2, s: [X('torpedo', 0.95, 21, 350, { run: 1000 }), X('torpedo', 0.85, 21, 350, { run: 1000 })] }, { w: 3, p: 2, s: [Y('skim', 0.66, 12, 370), Y('skim2', 0.32, 12, 370), FLOP(1.15, 22)] },
      { sp: 'FEEDING TIME!', s: [Y('skim', 0.8, 9, 370), Y('skim2', 0.36, 9, 370), Y('skim', 0.32, 9, 370), Y('skim2', 0.32, 9, 370), X('torpedo', 0.9, 20, 350, { run: 1000 }), FLOP(1.15, 20)] }] },
    maw: { name: 'Admiral Maw', art: 'maw', trick: 'suck', sea: true, boss: true, half: 190, core: 445, lives: 3, gap: [0.5, 1], space: 560, speed: 230, strings: [
      { w: 4, s: [Y('chomp', 0.92, 20, 500), Y('chomp2', 0.58, 19, 500)] }, { w: 3, s: [Y('chomp', 0.84, 16, 500), Y('chomp2', 0.48, 16, 500), Y('fluke', 0.84, 20, 520, { rev: true })] }, { w: 3, s: [X('deathroll', 1.05, 28, 430, { run: 700 })] }, { w: 4, s: [TIDE(1.25, 27)] },
      { w: 4, s: [GUSH(1.6)] }, { w: 3, s: [JET(1), JET(0.46), JET(0.46)] }, { w: 2, s: [POOL(2.4, 4)] }, { w: 3, p: 2, s: [GUSH(1.45, 21), GUSH(1.2, 21)] }, { w: 3, p: 2, s: [Y('chomp', 0.8, 15, 500), Y('chomp2', 0.46, 15, 500), TIDE(1.0, 24)] },
      { sp: 'TSUNAMI!', s: [TIDE(1.15, 18), TIDE(0.88, 18), TIDE(0.78, 18), GUSH(1.35, 20), Y('chomp', 0.85, 16, 500)] }] },
    beaky: { name: 'Beaky', art: 'beaky', sky: true, half: 100, core: 270, lives: 3, gap: [0.7, 1.2], space: 470, speed: 330, strings: [
      { w: 4, s: [Y('pecks', 1.0, 16, 360), Y('pecks2', 0.44, 16, 360)] }, { w: 3, s: [Y('clap', 1.0, 19, 380), Y('pecks2', 0.5, 15, 360)] }, { w: 3, s: [PLUME(1.1), PLUME(0.5), PLUME(0.5)] }, { w: 4, s: [SNIPE(1.35)] }, { w: 2, s: [CAW(2.3, 3)] },
      { w: 3, p: 2, s: [PLUME(0.95), PLUME(0.42), Y('clap', 0.85, 17, 380)] }, { w: 3, p: 2, s: [SNIPE(1.2, 21), Y('pecks2', 0.62, 14, 360)] },
      { sp: 'BEAK STORM!', s: [PLUME(0.95), PLUME(0.4), PLUME(0.36), Y('pecks', 0.85, 10, 360), Y('pecks2', 0.36, 10, 360), Y('pecks', 0.36, 10, 360), SNIPE(1.15, 18)] }] },
    stilts: { name: 'Stilts', art: 'stilts', sky: true, half: 120, core: 275, lives: 3, gap: [0.75, 1.25], space: 540, speed: 280, strings: [
      { w: 4, s: [Y('stab', 1.0, 19, 480), Y('stab2', 0.54, 18, 480)] }, { w: 4, s: [EGG(1.1), EGG(0.72)] }, { w: 3, s: [X('stamp', 1.1, 26, 420)] }, { w: 3, s: [GUST(1.3)] }, { w: 3, s: [SNIPE(1.4)] }, { w: 2, s: [CAW(2.4, 3)] },
      { w: 3, p: 2, s: [EGG(1), Y('stab', 0.9, 17, 480), Y('stab2', 0.46, 15, 480)] }, { w: 3, p: 2, s: [Y('stab', 0.9, 14, 480), X('stamp', 0.9, 22, 420)] },
      { sp: 'EGG DROP!', s: [EGG(1), EGG(0.66), EGG(0.62), EGG(0.62), Y('stab', 0.95, 15, 480), Y('stab2', 0.46, 15, 480)] }] },
    thunder: { name: 'Thunderwing', art: 'thunder', trick: 'storm', sky: true, boss: true, half: 160, core: 290, lives: 3, gap: [0.65, 1.1], space: 560, speed: 310, strings: [
      { w: 4, s: [Y('clap', 1.0, 20, 470), Y('pecks2', 0.56, 18, 460)] }, { w: 4, s: [BOLT(1.05), BOLT(0.72)] }, { w: 3, s: [PLUME(1), PLUME(0.44), PLUME(0.44), Y('clap', 0.9, 18, 470)] }, { w: 3, s: [SNIPE(1.35, 28)] }, { w: 3, s: [GUST(1.2)] }, { w: 2, s: [CAW(2.4, 4)] },
      { w: 3, p: 2, s: [BOLT(0.95), SNIPE(1.2, 23)] }, { w: 3, p: 2, s: [Y('pecks', 0.92, 14, 460), Y('pecks2', 0.42, 14, 460), Y('clap', 0.62, 17, 470)] },
      { sp: 'THUNDERSTORM!', s: [BOLT(1), BOLT(0.62), BOLT(0.56), BOLT(0.56), PLUME(0.85), PLUME(0.38), SNIPE(1.15, 20)] }] },
    /* The Cloud. Black as night. He counts: three horns, so three jabs; four eyes, so four beams, one from each. */
    skysoarer: { name: 'Skysoarer', art: 'skysoarer', sky: true, alt: 130, wide: 2050 /* how high he flies and how wide the picture is, for the eye only: his eyes must stay in view */, half: 175, core: 290, lives: 3, gap: [0.65, 1.1], space: 580, speed: 320, strings: [
      { w: 4, s: [Y('gore', 1.0, 17, 490), Y('gore2', 0.5, 16, 490), Y('gore3', 0.5, 19, 490)] }, { w: 4, s: [GAZE(1.1), GAZE(0.46), GAZE(0.46), GAZE(0.46)] }, { w: 3, s: [SNIPE(1.35, 28)] }, { w: 3, s: [X('nightwing', 1.25, 24, 1000, { stay: true })] }, { w: 2, s: [CAW(2.4, 4)] },
      { w: 3, p: 2, s: [Y('gore', 0.92, 15, 490), Y('gore3', 0.6, 17, 490), X('nightwing', 1.05, 22, 1000, { stay: true })] }, { w: 3, p: 2, s: [GAZE(0.95), GAZE(0.4), SNIPE(1.2, 23)] }, { w: 3, p: 3, s: [SNIPE(1.25, 20), SNIPE(1.05, 20)] },
      { sp: 'NIGHTFALL!', s: [GAZE(0.95), GAZE(0.4), GAZE(0.36), GAZE(0.36), X('nightwing', 1.05, 20, 1000, { stay: true }), Y('gore', 0.85, 12, 490), Y('gore2', 0.42, 12, 490), Y('gore3', 0.42, 15, 490)] }] },
  };
  /* The final boss of the Cloud. A giant with a lightning sword. Two lives: first a storm cloud with bones of lightning in it, then the bones alone, and those are quicker.
     deck = his tricks in each half (tricks.js), the first one always first and the others shuffled; bones comes once, right after his cloud is blown away. */
  const KING = { tking: { name: 'Thunder King', art: 'tking', bones: 'tkingB', boss: true, giant: true, wide: 2150, half: 215, core: 520, lives: 2, gap: [0.6, 1.05], space: 640, speed: 250, quick: 0.88, deck: [['catch', 'boom', 'blade'], ['three', 'catch', 'blade', 'boom']], strings: [
      { w: 4, s: [Y('kslash', 1.08, 19, 640), Y('kback', 0.6, 17, 640)] }, { w: 3, s: [Y('kslash', 1, 15, 640), Y('kback', 0.54, 15, 640), X('kchop', 1, 25, 660)] }, { w: 3, s: [X('kchop', 1.25, 28, 660)] }, { w: 3, s: [X('kstomp', 1.15, 25, 560)] }, { w: 3, s: [Y('kthrust', 1.12, 22, 780)] }, { w: 1.5, s: [X('kpower', 2.4, 28, 1000, { stay: true, green: true, need: 4 })] },
      { w: 3, p: 2, s: [Y('kslash', 0.95, 13, 640), Y('kback', 0.5, 13, 640), Y('kslash', 0.5, 13, 640), X('kchop', 0.95, 22, 660)] }, { w: 3, p: 2, s: [X('kstomp', 1.05, 20, 560), Y('kthrust', 0.85, 18, 780)] }, { w: 3, p: 2, s: [Y('kthrust', 1, 16, 780), Y('kback', 0.6, 15, 640), X('kstomp', 0.9, 20, 560)] },
      { sp: 'KING OF THE STORM!', s: [Y('kslash', 0.95, 12, 640), Y('kback', 0.5, 12, 640), X('kchop', 0.92, 19, 660), X('kstomp', 0.9, 18, 560), Y('kthrust', 0.85, 14, 780)] }] } };
  /* Razor Queen's trick: she races past him, and each time she crosses him she slashes. */
  const PASSES = n => ({ passes: true, s: Array.from({ length: n }, (_, i) => Y('zip', i ? 0.74 : 1.15, 11, 400, { zip: true })) });
  Object.assign(RIVALS, BOSSES, WILD, KING);
  /* Set by the simulator so that a casual player wins about half: how much core each rival has, and how hard he hits. */
  const HARD = { spike: 1.57, grape: 1.58, boss: 1.37, bill: 1.5, jet: 1.51, tri: 1.41, steg: 1.45, raptor: 1.45, digger: 1.4, drill: 1.45, blimp: 1.4, king: 1.4, nell: 1.42, fin: 1.45, maw: 1.42, beaky: 1.75, stilts: 1.45, thunder: 1.42, skysoarer: 1.45, tking: 1.45 };
  for (const k in RIVALS) { RIVALS[k].core = Math.round(RIVALS[k].core * 1.85); RIVALS[k].hard = HARD[k]; }
  function rng(a) { a >>>= 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  const mods = l => { const m = Object.assign({ hp: 1, dmg: 1, heal: 1, guard: 0, roll: 0, start: 0, foe: 1, run: 1, leap: 1, fuel: 1, crit: 0, critx: 2, haste: 1, soak: 1, armor: 1, hot: 1, arm: 1, most: 9 /* the most one blow may take, as a share of all his health */ }, l.up); m.dmg *= l.power || 1; return Gear.ease(m, l); }; // what his items add
  /* A critical hit does double damage. */
  const crit = f => { if (!(f.m.crit > 0) || f.rnd() >= f.m.crit) return 1; ev(f, 'crit'); return f.m.critx; };
  function create(id, level, seed) {
    const d = RIVALS[id], rnd = rng(seed), m = mods(level), hp = Math.round(P.hp * m.hp);
    return { m, w: Gear.weapon(m), t: 0, rnd, level, events: [], over: null, stats: { perfect: 0, dodged: 0, best: 0, hits: 0, blocked: 0 },
      p: { x: W / 2 - 330, dir: 1, hp, max: hp, state: 'idle', t: 0, walk: 0, combo: 0, s: { atkTime: 1, heavy: P.heavy, ranged: 'fire' }, heavyAt: P.heavy.wind, fire: 0, cans: CAN.n, chain: Math.round(m.start * 2), since: 9, fresh: true, safe: 0, buf: {}, was: {}, dd: 1 },
      r: { id, d, x: W / 2 + 330, dir: -1, core: d.core, max: d.core, lives: d.lives, phase: 1, state: 'idle', t: 0, dur: 1.1, walk: 0, move: null, str: null, si: 0, last: -1, cuts: [], up: !!d.sky }, ball: null };
  }
  const setP = (f, s) => { f.p.state = s; f.p.t = 0; f.p.done = false; }, setR = (f, s, dur) => { f.r.state = s; f.r.t = 0; f.r.dur = dur || 0; if (f.r.d.sky) { if (['rec', 'stun', 'wobble', 'exec', 'cutting', 'thrown', 'dead'].includes(s)) f.r.up = false; else if (s === 'idle' || s === 'roar') f.r.up = true; } };
  const ev = (f, type, o) => f.events.push(Object.assign({ type }, o)), clampX = x => Math.max(120, Math.min(W - 120, x));
  const open = f => f.r.state === 'rec' || f.r.state === 'stun';
  const canCounter = f => open(f) && f.p.chain > 0 && f.r.cuts.length === 0;

  function pick(f) {
    const r = f.r; r.turn = (r.turn || 0) + 1; if (r.d.deck) { if (r.phase > 1 && !r.boned) { r.boned = true; r.turn = 0; r.card = 0; return { trick: 'bones' }; } if (r.turn % 2 === 0) { if (!r.card) { const D = r.d.deck[r.phase - 1].slice(); for (let i = D.length - 1; i > 1; i--) { const j = 1 + Math.floor(f.rnd() * i); [D[i], D[j]] = [D[j], D[i]]; } r.deck = D; r.card = 0; } const D = r.deck; return { trick: D[r.card++ % D.length] }; } } if (r.d.trick && r.turn % 4 === 2) { if (r.d.trick !== 'passes') return { trick: r.d.trick }; ev(f, 'trick', { k: 'passes' }); return PASSES((f.level.simple ? 2 : 3) + r.phase); } // his own trick: early on, then every fourth turn
    const sp = r.d.strings.findIndex(s => s.sp); if (sp >= 0 && !f.level.simple && r.special !== r.phase && r.core < r.max * 0.55) { r.special = r.phase; ev(f, 'special', { name: r.d.strings[sp].sp }); return r.d.strings[sp]; }
    const c = r.d.strings.map((s, i) => ({ i, w: s.sp ? 0 : (s.p || 1) > r.phase || i === r.last ? 0 : s.w * (s.p === r.phase && s.p ? 1.5 : 1) })); let n = f.rnd() * c.reduce((a, b) => a + b.w, 0);
    for (const q of c) if ((n -= q.w) < 0) { r.last = q.i; const s = r.d.strings[q.i]; return f.level.simple && s.s.length > 2 ? Object.assign({}, s, { s: s.s.slice(0, 2) }) : s; } /* the easiest level: two blows at most */ return r.d.strings[0];
  }
  function blow(f) { const r = f.r, s = r.str.s[r.si]; r.blow = s; if (r.d.sky && s.green) r.up = false; if (!r.si) r.knocked = false; r.move = { id: s.m }; r.from = r.x; r.need = s.need || 0; r.shot = null; setR(f, 'wind', s.w * (r.si && !f.level.simple ? 1 : f.level.wind) * (r.si && !f.level.simple && f.level.wind > 1 ? 1.12 : 1) * (r.phase > 1 && r.d.quick || 1)); ev(f, 'wind', { move: s.m, red: !!s.red, green: !!s.green, si: r.si, n: r.str.s.length }); }
  function lose(f, n) { const r = f.r; if (r.state === 'dead' || r.state === 'wobble' || r.state === 'exec') return; r.core -= n * f.m.dmg * (f.p.hot > 0 ? f.m.hot : 1); if (r.core <= 0) { r.core = 0; r.cuts = []; setR(f, 'wobble', 3.6); ev(f, 'broken'); } }
  /* Combos, the same in every game: two Light hits that land, then a third Light (TRIPLE BITE) or a Heavy (SCRAP SLAM). */
  function link(f) { const p = f.p; if (p.ender) return; p.link = Math.min(2, (p.link || 0) + 1); p.linkT = 1.1; ev(f, 'link', { n: p.link }); }
  function begin(f, k) { const p = f.p; p.ender = p.link === 2 ? (k === 'heavy' ? 'slam' : 'triple') : null; if (k === 'light') p.combo = p.link || 0; if (p.ender || k === 'heavy') p.link = 0; const quick = f.w.draw && k === 'light' && !p.ender && p.quick > f.t; p.quick = 0; const w = p.combo === 2 ? 0.17 : 0.1; p.sw = Gear.swing(f.w, k === 'heavy', p.ender, k === 'heavy' ? { w: P.heavy.wind, r: P.heavy.rec, lock: 9 } : { w, r: p.ender ? 0.6 : 0.32, lock: w }, f.m.haste, quick); if (quick) ev(f, 'draw'); p.k = 0; p.sw.px = span(f); if (k === 'heavy') p.heavyAt = p.sw.w; }
  /* How far this attack reaches in a duel, and whether he hits with the very tip. */
  const span = f => (f.p.sw.heavy ? 330 : 300) * f.p.sw.reach + f.r.d.half * 0.5, tipped = (f, d) => f.w.tip && !f.p.ender && d > span(f) * 0.72;
  /* The end of a combo: damage when he is open, on guard, winding up; and how much it shakes a green power-up. A slam breaks his guard. */
  function finish(f, wide, guard, busy, need) {
    const p = f.p, r = f.r; if (r.up) return ev(f, 'high'); const slam = p.ender === 'slam', st = r.state, green = st === 'wind' && r.blow.green, wise = st === 'idle' && r.tough > f.t, n = open(f) ? wide : wise ? guard * 0.3 : st === 'idle' || green ? guard : st === 'wind' ? busy : 0; if (!n) return;
    const c = crit(f); ev(f, 'hit', { n: 2, ender: p.ender, dmg: Math.round(n * p.sw.d * c * f.m.dmg), full: open(f) }); lose(f, n * p.sw.d * c); if (r.state !== st) return;
    if (green) { r.need -= need; stopped(f); } else if (st === 'idle') { r.x = clampX(r.x + p.dir * 80); if (wise) return; r.tough = f.t + 9; /* it works on his guard once, then he is ready for it for a while */ if (slam) { setR(f, 'stun', 1.6); ev(f, 'open', { chain: p.chain }); } else r.dur += 0.45; }
  }
  function canDrink(f) { const p = f.p, why = !p.cans ? 'none' : p.hp >= p.max ? 'full' : ''; if (why) ev(f, 'noDrink', { why }); return !why; }
  function drink(f) { const p = f.p, n = Math.round(Math.min(p.max - p.hp, p.max * CAN.heal * f.m.heal)); p.cans--; f.oil = true; p.hp = Math.min(p.max, p.hp + n); ev(f, 'healed', { n }); }
  function hurt(f, n, big) {
    const p = f.p; if (p.shield > 0) return; if (n >= BIG) p.shield = SHIELD; n *= f.level.dmg * f.m.foe * f.r.d.hard; n = Math.round(Math.min(p.max * f.m.most, n * f.m.armor / (p.hot > 0 ? f.m.hot : 1))); p.hp -= n; f.stats.hits++; const had = p.chain; p.chain = 0; p.safe = 0.5; p.kb = 1; if (!(p.state === 'heavy' && p.sw.armour && !p.done)) setP(f, 'hurt'); else ev(f, 'tough'); /* a hammer swing goes on */ ev(f, 'hurt', { dmg: n, chain: had, big });
    if (p.hp <= 0) { p.hp = 0; setP(f, 'dead'); f.over = 'lose'; ev(f, 'dead', { who: 'p' }); }
  }
  const BIG = 19, SHIELD = 1.6; /* a move that does this much damage or more (before level and items) puts a shield around him for so many seconds: nobody loses in a few blinks. Always the same moves: when it depended on his health, better items could switch it off and lost him fights */
  const warm = f => { f.p.fire = Math.min(P.fire, f.p.fire + f.m.fuel); }; // every perfect block or dodge heats up the fire
  function stopped(f) { const p = f.p, r = f.r; if (r.need > 0 || r.state !== 'wind') return; p.chain = Math.min(P.chainMax, p.chain + 2); f.stats.best = Math.max(f.stats.best, p.chain); setR(f, 'rec', 2.2); ev(f, 'stopped'); ev(f, 'open', { chain: p.chain }); }
  /* How long a roll protects him. Rolling on and on without a break tires him: from Rookie up, from the third roll in a row it barely does. */
  const cover = f => !f.level.simple && f.p.rolls > 2.1 ? 0.1 : P.safe + f.m.roll;
  /* The instant a blow lands. */
  function land(f) {
    const p = f.p, r = f.r, s = r.blow, gap = Math.abs(p.x - r.x); ev(f, 'strike', { move: s.m, red: !!s.red });
    if ((gap > s.b + 50 && !(p.state === 'dodge' && Math.abs(p.from - r.x) < s.b + 50)) || p.state === 'dash' || p.state === 'exec') return;
    if (p.state === 'dodge' && p.t < cover(f)) { f.stats.dodged++; p.hot = Gear.HOT; warm(f); p.chain = Math.min(P.chainMax, p.chain + (s.red ? 2 : 1)); f.stats.best = Math.max(f.stats.best, p.chain); ev(f, 'dodged', { n: p.chain, red: !!s.red }); return; }
    if (p.safe > 0) return; if (p.state === 'dodge' && p.t < P.safe) ev(f, 'tired');
    if (p.state === 'block' && !s.red) {
      if (p.t <= f.level.perfect + f.m.guard && p.fresh) { p.chain = Math.min(P.chainMax, p.chain + 1); warm(f); f.stats.perfect++; f.stats.best = Math.max(f.stats.best, p.chain); p.since = 9; p.t = 0.02; p.parried = true; ev(f, 'perfect', { n: p.chain, last: r.si === r.str.s.length - 1, shot: s.shot }); lose(f, s.shot ? 24 : 13); if (s.shot && r.up) r.knocked = true; return; }
      const n = Math.round(s.d * 0.3 * f.level.dmg * f.m.foe * f.m.soak * f.m.armor); p.hp = Math.max(1, p.hp - n); f.stats.blocked++; const had = p.chain; p.chain = Math.floor(p.chain / 2); p.x = clampX(p.x - p.dir * 40); ev(f, 'blocked', { chain: had }); return;
    }
    hurt(f, s.d, s.red);
  }

  const Tricks = makeTricks({ P, HOT: Gear.HOT, cover, W, ev, setR, lose, hurt, warm, rest, clampX });

  function step(f, inp) {
    if (f.over) return; f.t += DT; const p = f.p, r = f.r; p.t += DT; r.t += DT; p.since += DT; if (r.state !== 'act' && r.state !== 'wind' && (r.x < 200 || r.x > W - 200)) r.x += Math.sign(W / 2 - r.x) * Math.min(3000 * DT, Math.abs(r.x < W / 2 ? 200 - r.x : W - 200 - r.x)); /* beaten out of a special move beyond the edge: she slides back in */ p.safe = Math.max(0, p.safe - DT); p.shield = Math.max(0, (p.shield || 0) - DT); p.hot = Math.max(0, (p.hot || 0) - DT); p.rolls = Math.max(0, (p.rolls || 0) - DT * 1.1);
    /* A press is never lost: while he is busy or reeling, the newest one waits and goes off as soon as he is free. */
    if (!(p.linkT > 0) || p.state === 'hurt') p.link = 0; else if (p.state !== 'light') p.linkT -= DT;
    const busy = p.state === 'light' && p.done && p.t < p.sw.lock, tied = busy || (!['idle', 'block'].includes(p.state) && !(p.state === 'light' && p.done && !p.ender));
    for (const k of KEYS) { if (inp[k] && !p.was[k]) { for (const o of KEYS) p.buf[o] = 0; p.buf[k] = p.state === 'heal' ? (k === 'heal' ? 0 : 1.1) /* a double tap must not waste a can */ : tied ? 0.7 : k === 'block' || k === 'dodge' ? 0.12 : 0.22; } else if (p.state !== 'hurt') p.buf[k] = Math.max(0, (p.buf[k] || 0) - DT); p.was[k] = inp[k]; }
    const want = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), free = p.state === 'idle' || p.state === 'block' || (p.state === 'light' && p.done && !p.ender), use = k => { if (p.buf[k] > 0) { p.buf[k] = 0; return true; } return false; };
    p.walk = 0; if (['idle', 'block', 'light', 'heavy', 'ranged', 'heal'].includes(p.state) && r.state !== 'exec') { const at = f.trick ? Tricks.face(f) : null; p.dir = (at === null || at === undefined ? r.x : at) >= p.x ? 1 : -1; }

    /* ---- Rustjaw ---- */
    if (free || p.state === 'block' || (p.state === 'light' && p.t < 0.1)) {
      if (r.state === 'wobble' && Math.abs(p.x - r.x) < 900 && (use('light') || use('heavy') || use('ranged'))) { setP(f, 'exec'); setR(f, 'exec', 9); p.x0 = p.x; ev(f, 'exec', { last: r.lives === 1 }); }
      else if (use('dodge')) { p.from = p.x; p.dd = want || -p.dir; setP(f, 'dodge'); p.rolls = Math.min(4, (p.rolls || 0) + 1); ev(f, 'dodge'); }
      else if (p.state !== 'block' && use('block')) { p.fresh = p.since > P.rest || p.parried; p.parried = false; p.since = 0; setP(f, 'block'); }
      else if (canCounter(f) && Math.abs(p.x - r.x) < 1100 && (use('light') || use('heavy'))) { p.n = p.chain; p.chain = 0; p.x0 = p.x; p.x1 = clampX(r.x + p.dir * (r.d.half + 230)); setP(f, 'dash'); r.hold = true; ev(f, 'dash', { n: p.n }); }
      else if (busy) { /* a slow weapon has to come back first */ }
      else if (free && p.fire >= P.fire && use('ranged')) { p.fire = 0; setP(f, 'ranged'); ev(f, 'fireUp'); }
      else if (free && use('heavy')) { begin(f, 'heavy'); setP(f, 'heavy'); ev(f, 'heavy'); }
      else if (free && use('light')) { begin(f, 'light'); setP(f, 'light'); ev(f, 'swing', { n: p.combo }); }
    }
    if (p.buf.heal > 0 && (['idle', 'block'].includes(p.state) || (p.state === 'light' && p.done && !p.ender))) { p.buf.heal = 0; if (canDrink(f)) { setP(f, 'heal'); ev(f, 'drink'); } }
    if (p.state === 'heal') { if (p.t >= CAN.at && !p.done) { p.done = true; drink(f); } if (p.t > CAN.time) setP(f, 'idle'); }
    if (p.state === 'idle' && inp.block && !KEYS.some(k => p.buf[k] > 0)) { p.fresh = false; p.since = 0; setP(f, 'block'); } // still holding Block: the guard comes back up
    if (p.state === 'idle') { p.walk = want * P.speed * f.m.run; p.x += p.walk * DT; }
    else if (p.state === 'block') { if (p.buf.block > 0 && p.t > 0.05 && (p.parried || p.since > P.rest)) { p.buf.block = 0; p.fresh = true; p.parried = false; p.since = 0; p.t = 0; } if (!inp.block && p.t > P.tap) setP(f, 'idle'); }
    else if (p.state === 'dodge') { if (p.t < P.dodge) p.x += p.dd * P.dodgeDist * f.m.leap / P.dodge * DT; else { setP(f, 'idle'); p.quick = f.t + 0.3; } }
    else if (p.state === 'light') {
      const w = p.sw.w, d = Math.abs(p.x - r.x); if (!p.done && p.t >= w) { const tip = tipped(f, d), hits = r.state !== 'trick' && d < span(f) && !r.up, q = p.sw.d * (tip ? f.w.tip : 1) * (hits && !p.ender ? crit(f) : 1); p.done = true; ev(f, 'blade', { i: 0, b: span(f), ender: p.ender }); if (r.state === 'trick') Tricks.hit(f, false); else if (d < span(f)) { if (r.up) ev(f, 'high'); else if (p.ender) finish(f, 65, 36, 9, 3); else if (open(f)) { ev(f, 'hit', { n: p.combo, tip }); lose(f, 9 * q); } else if (r.state === 'idle') { ev(f, 'clang'); lose(f, 2 * q); r.peck = f.t - (r.pecked || -9) < 2.5 ? r.peck + 1 : 1; r.pecked = f.t; if (r.peck > 2) { r.peck = 0; r.dur = Math.min(r.dur, r.t + 0.05); } } /* pecking at his guard makes him strike back */ else if (r.state === 'wind' && r.blow.green) { r.need -= p.sw.X.need; ev(f, 'hit', { n: p.combo, green: true, tip }); lose(f, 6 * q); stopped(f); }
        else if (r.state === 'wind') { ev(f, 'hit', { n: 0, weak: true }); lose(f, 4 * q); } if (!r.up && ['idle', 'wind', 'rec', 'stun'].includes(r.state)) link(f); } }
      if (p.done && p.k < p.sw.n - 1 && p.t >= w + (p.k + 1) * p.sw.gap) { p.k++; ev(f, 'blade', { i: p.k, b: span(f) }); const n = open(f) ? 9 : r.state === 'idle' ? 2 : r.state === 'wind' ? 4 : 0; if (n && d < span(f) && !r.up) { ev(f, 'hit', { n: 0, more: p.k, weak: !open(f) }); lose(f, n * p.sw.d * crit(f)); } } // the other end of a twinblade
      if (!p.done) p.x += p.dir * (Math.abs(p.x - r.x) > r.d.half + 130 && r.state !== 'trick' ? 420 : 0) * DT; if (p.t > p.sw.end) setP(f, 'idle'); // the finisher needs a moment to recover
    } else if (p.state === 'heavy') { // slow and strong: big damage when he is open, and it cracks his guard
      const s = p.sw, d = Math.abs(p.x - r.x); if (!p.done) { if (d > r.d.half + 150 && r.state !== 'trick') p.x += p.dir * (s.dash && p.t > s.w * 0.6 ? s.dash : 520) * DT; if (p.t >= s.w + p.k * s.gap) { const i = p.k++, q = s.d * (tipped(f, d) ? f.w.tip : 1) * (r.state !== 'trick' && d < span(f) && !r.up && !p.ender ? crit(f) : 1); if (p.k >= s.n) p.done = true; ev(f, 'blade', { heavy: true, i, b: span(f), ender: p.ender }); if (r.state === 'trick') { if (!i) Tricks.hit(f, true); } else if (d < span(f)) { const green = r.state === 'wind' && r.blow.green;
        if (r.up) ev(f, 'high'); else if (p.ender) finish(f, 140, 75, 16, 4); else if (i) { if (open(f) || r.state === 'idle' || r.state === 'wind') { ev(f, 'hit', { n: 1, more: i, weak: !open(f) }); lose(f, (open(f) ? 30 : r.state === 'idle' ? 10 : 8) * q); } } else if (open(f)) { ev(f, 'hit', { n: 2, heavy: true }); lose(f, 30 * q); } else if (green) { r.need -= s.X.need; ev(f, 'hit', { n: 2, heavy: true }); lose(f, 12 * q); stopped(f); } else if (r.state === 'idle') { ev(f, 'hit', { n: 2, heavy: true }); lose(f, 10 * q); r.x = clampX(r.x + p.dir * 70); r.dur += 0.35; } else if (r.state === 'wind') { ev(f, 'hit', { n: 0, weak: true }); lose(f, 8 * q); } } } }
      if (p.t > s.end) setP(f, 'idle');
    } else if (p.state === 'ranged') { if (p.t > 0.2 && !p.done) { p.done = true; f.ball = { x: p.x + p.dir * 200, dir: p.dir, t: 0 }; ev(f, 'fire'); } if (p.t > 0.5) setP(f, 'idle'); }
    else if (p.state === 'hurt') { if (p.t < 0.16 && p.kb !== 0) p.x -= p.dir * 520 * DT; if (p.t > 0.36) setP(f, 'idle'); }
    else if (p.state === 'dash') { // straight through him in a blink; the cuts land a moment later
      const u = Math.min(1, p.t / 0.13); p.x = p.x0 + (p.x1 - p.x0) * u; if (p.t > 0.13 && !p.done) { p.done = true; r.hold = false; const n = p.n + 1; r.cuts = Array.from({ length: n }, (_, i) => ({ at: 0.42 + i * Math.max(0.05, 0.09 - n * 0.004), dmg: (55 + 28 * p.n + (p.n >= 5 ? 30 : 0)) / n, i, n })); setR(f, 'cutting', 2); ev(f, 'through', { n: p.n }); }
      if (p.t > 0.6) setP(f, 'idle');
    } else if (p.state === 'exec') {
      if (p.t > 0.5 && !p.cut) { p.cut = true; p.x = clampX(r.x + p.dir * (r.d.half + 370)); ev(f, 'execCut', { last: r.lives === 1 }); }
      if (p.t > 1.35) { p.cut = false; r.lives--; f.stats.dodged += 0; if (!r.lives) { setR(f, 'dead'); f.over = 'win'; ev(f, 'dead', { who: 'r' }); } else { r.phase++; r.core = r.max; p.hp = Math.min(p.max, p.hp + P.heal * f.m.heal); p.dir *= -1; setR(f, 'roar', 1.5); r.dir = p.x >= r.x ? 1 : -1; ev(f, 'phase', { n: r.phase }); } setP(f, 'idle'); }
    }

    /* ---- the rival ---- */
    if (f.ball) { const b = f.ball; b.t += DT; b.x += b.dir * 1900 * DT; if ((r.x - b.x) * b.dir < r.d.half * 0.6 && !(f.trick && f.trick.ghost) /* nothing there to hit */) { f.ball = null; ev(f, 'burn', { x: r.x }); if (['idle', 'wind', 'act', 'rec', 'stun', 'trick'].includes(r.state)) { r.shot = null; setR(f, 'stun', 1.7); lose(f, 34); if (r.state === 'stun') ev(f, 'open', { chain: p.chain }); } } else if (b.t > 2) f.ball = null; } // fire stops anything and leaves him open
    r.walk = 0; const gap = Math.abs(p.x - r.x), face = p.x >= r.x ? 1 : -1;
    if (f.trick) Tricks.step(f, inp);
    if (r.hold) r.t -= DT;
    else if (r.state === 'idle') {
      r.dir = face; const sp = r.d.space; if (gap > sp + 40) r.walk = r.d.speed; else if (gap < sp - 130) r.walk = -r.d.speed * 0.6; r.x = clampX(r.x + r.walk * r.dir * DT);
      if (r.t > r.dur && (gap < sp + 260 || r.t > r.dur + 1.6)) { r.str = pick(f); r.si = 0; r.dir = face; if (r.str.trick) Tricks.start(f, r.str.trick); else blow(f); }
    } else if (r.state === 'wind') {
      const s = r.blow, left = r.dur - r.t; if (r.up && !s.shot && !s.stay && left < 0.55) r.up = false; /* down he comes */ if (s.dive) { if (left > 0.34) { r.dir = face; r.x = clampX(r.x + Math.sign(p.x - r.x) * Math.min(Math.abs(p.x - r.x), 1500 * DT)); } }
      else if (s.zip) { if (left > 0.2) { if (r.si === 0 || !r.zip) r.zip = face; r.dir = r.zip; const to = p.x - r.zip * 640; r.x += Math.sign(to - r.x) * Math.min(Math.abs(to - r.x), 2600 * DT); r.from = r.x; } else r.x = r.from + (p.x - r.from) * (1 - left / 0.2); }
      else if (left > 0.24) { r.dir = face; r.from = r.x; } // locks on, then springs
      else if (s.shot || s.stay) { /* reaches him from where he stands */ }
      else { const reach = s.b - 45, to = r.x + r.dir * Math.max(0, Math.min(1500 * DT, (p.x - r.x) * r.dir - reach)); r.x = clampX(to); }
      if (s.shot && !r.shot && left <= s.fl) { r.shot = { x0: r.x + r.dir * r.d.half, kind: s.shot }; ev(f, 'shoot', { kind: s.shot }); }
      if (r.t >= r.dur) { r.shot = null; land(f); if (r.state === 'wind') setR(f, 'act', s.run ? 0.42 : s.zip ? 0.2 : 0.12); }
    } else if (r.state === 'act') {
      if (r.blow.zip) r.x += r.zip * 3200 * DT; if (r.blow.run) r.x = clampX(r.x + r.dir * r.blow.run * 1.6 * DT);
      if (r.t >= r.dur) { if (r.blow.zip) { r.zip *= -1; r.x = Math.max(-300, Math.min(W + 300, r.x)); } if (++r.si < r.str.s.length) { if (r.blow.run) r.dir = face; blow(f); } else if (r.up && !r.knocked) rest(f); /* he never came down */ else { if (r.blow.zip) r.x = clampX(r.x); const fell = r.knocked && r.up; setR(f, 'rec', fell ? 2.1 : r.str.sp ? 2.3 : r.d.sky ? 1.7 : 1.25); r.knocked = false; if (fell) ev(f, 'fell'); ev(f, 'open', { chain: p.chain }); } }
    } else if (r.state === 'rec' || r.state === 'stun') { if (r.t >= r.dur) rest(f); }
    else if (r.state === 'cutting') {
      while (r.cuts.length && r.t >= r.cuts[0].at) { const c = r.cuts.shift(); ev(f, 'cut', c); lose(f, c.dmg * crit(f)); if (r.state !== 'cutting') break; }
      if (r.state === 'cutting' && !r.cuts.length) { setR(f, 'thrown', 0.75); }
    } else if (r.state === 'thrown') { if (r.t < 0.2) r.x = clampX(r.x + (r.x >= p.x ? 1 : -1) * 500 * DT); if (r.t >= r.dur) rest(f); }
    else if (r.state === 'wobble') { if (r.t >= r.dur) { r.core = r.max * 0.3; rest(f); } }
    else if (r.state === 'roar') { if (r.t >= r.dur) rest(f); }
    if (['idle', 'block', 'light', 'heavy', 'ranged', 'heal'].includes(p.state) && !['act', 'dead'].includes(r.state) && !(r.state === 'wind' && (r.blow.dive || r.blow.zip)) && r.state !== 'trick' && !r.up) { const min = r.d.half + 95, d = p.x - r.x; if (Math.abs(d) < min) p.x = clampX(r.x + (d >= 0 ? 1 : -1) * min); }
    p.x = clampX(p.x);
    if (f.t > (f.level.simple ? 90 : 150) && !f.tired) { f.tired = true; f.m.dmg *= f.level.simple ? 3 : 2; } // a very long fight: the rival is worn down
    if (f.t > 240) { f.over = 'lose'; ev(f, 'dead', { who: 'p' }); }
  }
  function rest(f) { const [a, b] = f.r.d.gap; f.r.move = null; setR(f, 'idle', (a + f.rnd() * (b - a)) * f.level.wind); }
  /* seconds until the current blow lands */
  const left = f => f.r.state === 'wind' && !f.r.hold ? f.r.dur - f.r.t : null;

  /* A pretend player for tuning. spread = how shaky his timing is. */
  function bot(skill, seed) {
    const rnd = rng(seed ^ 0x51ab), g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.0, k = { beginner: [0.13, 0.2, 0.68, 0.55], casual: [0.105, 0.15, 0.85, 0.4], good: [0.095, 0.075, 0.97, 0.25] }[skill];
    let plan = null, key = -1, act = 0, lag = 0;
    return f => {
      const T = f.trick; if (T) { const a = Tricks.advise(f), o = {}; act -= DT; if (a.go !== undefined) o[a.go > f.p.x ? 'right' : 'left'] = true; if (a.due !== undefined) { if (T.bot !== a.id) { T.bot = a.id; T.at = k[0] + g() * k[1]; T.skip = rnd() > k[2]; } if (!T.skip && a.due <= T.at && act <= 0) { o[a.press] = true; act = 0.3; } } else if (!a.press) lag = k[3] * 0.6 + Math.abs(g()) * k[1] * 1.5; else if ((lag -= DT) <= 0 && act <= 0) { act = 0.24; o[rnd() < (1 - k[2]) * 0.35 ? 'block' : a.press] = true; } if (f.p.cans && f.p.hp < f.p.max * 0.3 && act <= 0) { o.heal = true; act = 1; } return o; }
      const r = f.r, p = f.p, o = {}, l = left(f), id = r.phase * 1000 + Math.round((f.t - r.t) * 60); act -= DT;
      if (l !== null && r.blow.green && l > 0.3) { if (Math.abs(p.x - r.x) > 260 + r.d.half * 0.5) o[p.x < r.x ? 'right' : 'left'] = true; else if (act <= 0 && r.t > k[3]) { o.light = true; act = k[3] + 0.1; } key = id; plan = { red: true, at: 0.17 + g() * k[1], done: false, miss: rnd() > k[2] }; return o; }
      if (l !== null && key !== id) { key = id; const s = r.blow, sees = rnd() < k[2]; plan = { red: s.red ? sees : !sees && rnd() < 0.3, at: (s.red ? 0.17 : k[0]) + g() * k[1], done: false, miss: s.red ? false : rnd() > k[2] + 0.08 }; }
      if (l !== null && plan && !plan.done && !plan.miss && l <= plan.at) { plan.done = true; if (plan.red) { o.dodge = true; o[p.x < r.x ? 'right' : 'left'] = true; } else o.block = true; }
      if (p.cans && p.hp < p.max * 0.45 && ['idle', 'rec'].includes(r.state) && !p.chain && act <= 0) { o.heal = true; act = 1; return o; }
      if (p.fire >= P.fire && r.state === 'idle' && act <= 0) { o.ranged = true; act = 0.6; return o; }
      if ((open(f) || r.state === 'wobble') && r.t > k[3] && act <= 0) { if (open(f) && !p.chain && (p.link === 2 || skill === 'beginner')) o.heavy = true; else o.light = true; act = 0.2; }
      if (r.state === 'idle' && Math.abs(p.x - r.x) > 700) o[p.x < r.x ? 'right' : 'left'] = true;
      return o;
    };
  }
  const M = { advise: Tricks.advise, DT, W, P, RIVALS, create, step, left, open, canCounter, bot, stages: ['spike', 'grape', 'boss', 'bill', 'jet', 'tri'], bosses: Object.keys(BOSSES).concat(Object.keys(WILD), Object.keys(KING)), skills: ['beginner', 'casual', 'good'] };
  root.VCore = M; if (typeof module !== 'undefined') module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
