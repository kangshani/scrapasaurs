/* The Moves page: what each attack does, combos worth learning, and how to
   answer each rival. Every demo is a real fight run by a small script, so what
   he sees here is exactly what happens in the arena. */
(function (root) {
  const D = root.SSData || require('./data.js'), C = root.SSCore || require('./core.js');

  /* do = the buttons, in order. start = distance apart. versus = rival and the move he uses. */
  const OWN = {
    light:  { name: 'Light', do: ['light'], start: 365, text: 'Quick and cheap. Use it in small openings.' },
    heavy:  { name: 'Heavy', do: ['heavy'], start: 390, text: 'Slow, but it hits hard and helps stun. You cannot stop once you start.' },
    ranged: { name: 'Shoot', do: ['ranged'], start: 800, part: 'fire', text: 'Hits from far away. Uses 3 heat dots. Land hits to earn more.' },
    triple: { name: 'Triple bite', combo: true, do: ['light', 'light', 'light'], start: 365, text: 'Keep tapping Light. The third bite is the strongest.' },
    smash:  { name: 'Bite, bite, smash', combo: true, do: ['light', 'light', 'heavy'], start: 365, text: 'Swap the last bite for a Heavy. Only do it when he is wide open.' },
    parry:  { name: 'Block and smash', combo: true, do: ['block', 'heavy'], versus: ['spike', 'jab'], start: 350, text: 'Block just as he hits you. He is stunned, so smash him.' },
    under:  { name: 'Roll and bite', combo: true, do: ['dodge', 'light', 'light'], way: 1, versus: ['spike', 'flip'], start: 340, text: 'Roll right under him, then bite from behind.' },
    finish: { name: 'Finisher', combo: true, do: ['heavy', 'heavy'], full: true, start: 380, text: 'Fill the orange bar and he wobbles. Now a Heavy does the finisher!' },
    chase:  { name: 'Shoot and smash', combo: true, do: ['ranged', 'heavy'], start: 720, part: 'fire', text: 'Shoot from far away, run in and finish with a Heavy.' },
  };
  const FOES = {
    spike: {
      jab:    { do: ['block', 'heavy'], start: 360, look: 'Like a boxer: he bounces back with his head tucked in.', text: 'Block just as he pokes it out, then hit back.' },
      flip:   { do: ['block', 'heavy'], start: 350, look: 'His nose ploughs the ground with his bottom in the air.', text: 'Do not block early. Wait until he flicks up.' },
      charge: { do: ['dodge'], way: 1, start: 620, look: 'Like a bull: he backs up, puts his head down and paws the ground.', text: 'Roll through him. If he hits the wall, he is stunned.' },
      toss:   { do: ['block'], start: 900, look: 'He balances a tyre on his horns, like a seal with a ball.', text: 'Block just as it reaches you to knock it back at him.' },
      quake:  { do: ['dodge', 'light'], way: -1, start: 380, look: 'Like a horse, he rears up and kicks his front feet.', text: 'Roll away before his feet come down.' },
      steam:  { do: ['heavy', 'heavy'], start: 400, look: 'He sits down and swells up, like a kettle about to boil.', text: 'He is powering up. Hit him hard to stop it!' },
    },
    grape: {
      double: { do: ['block', 'light'], keep: true, start: 350, look: 'He snaps his jaws twice. Two snaps, two bites!', text: 'Hold Block. Now and then he stops after one.' },
      late:   { do: ['block', 'heavy'], start: 350, look: 'He leans far back on one leg, mouth wide open, and freezes.', text: 'It is a trick to make you block too soon. Wait for the bite.' },
      pounce: { do: ['dodge', 'light'], way: -1, start: 640, look: 'Like a cat: he crouches low and wiggles.', text: 'Roll away just before he lands, then bite.' },
      flurry: { do: ['block', 'light'], keep: true, start: 340, look: 'He spins his saw arm round and round.', text: 'Three cuts: slow, quick, slow. Hold Block until the end.' },
      saw:    { do: ['dodge'], way: 1, start: 900, look: 'Like a baseball pitcher: he leans back and lifts one leg.', text: 'Roll through the saw as it reaches you.' },
      sharpen: { do: ['heavy', 'heavy'], start: 400, look: 'He bends down and grinds his saw on the floor.', text: 'He is powering up. Hit him hard to stop it!' },
    },
    boss: {
      slam:   { do: ['dodge', 'heavy'], way: 1, start: 500, look: 'Like lifting a big hammer: his neck swings right back over his shoulder.', text: 'Roll under him. His head gets stuck, so use a Heavy.' },
      bite:   { do: ['block', 'heavy'], start: 520, look: 'Like a snake, he coils his neck and holds still.', text: 'Block just as he swoops, then hit back.' },
      stomp:  { do: ['dodge', 'light'], way: -1, start: 390, look: 'He rears up and kicks his front feet.', text: 'Roll away. The shock hits both sides.' },
      tail:   { do: ['block', 'heavy'], behind: true, start: 430, look: 'Like a scorpion: his tail goes up high and wags.', text: 'Block it, then hit back.' },
      fire:   { do: ['dodge', 'light', 'light'], way: 1, start: 500, look: 'Like a dragon: neck out flat, flames licking from his mouth.', text: 'You cannot block fire. Get behind him.' },
      snap:   { do: ['block', 'heavy'], keep: true, start: 520, look: 'He pretends to bite twice. Two fakes, two bites!', text: 'Hold Block. The second bite comes after a wait.' },
      drop:   { do: ['dodge', 'dodge', 'dodge'], way: -1, start: 700, look: 'He howls at the sky and stamps his foot.', text: 'Crates fall three times. Get out of each red circle.' },
      boiler: { do: ['heavy', 'light', 'light'], start: 460, look: 'He sits down, tucks his head in and swells up.', text: 'He is powering up. Keep hitting him to stop it!' },
    },
  };

  /* id is an own move ('triple') or a rival's ('spike.jab'). */
  function find(id) {
    const [r, m] = id.split('.');
    if (!m) { const o = OWN[id]; return Object.assign({ id, foe: o.versus ? o.versus[0] : 'grape', move: o.versus && o.versus[1] }, o); }
    const mv = D.RIVALS[r].moves.find(q => q.id === m);
    return Object.assign({ id, foe: r, move: m, name: mv.name, red: !!mv.strikes[0].red, green: !!mv.strikes[0].charge }, FOES[r][m]);
  }

  function demo(id) {
    const g = find(id), mid = 1000, f = C.createFight({ robot: 'rex', equip: { ranged: 'fire' }, rival: g.foe, level: 'fighter', tune: { rivalDamage: 1, rivalHealth: 1, windup: 1, rest: 1 } });
    f.rand = () => 0.99; // always show the longest hold and the full combo
    const p = f.p, r = f.r; r.gap = 99; p.heat = D.PLAYER.heatMax; r.x = mid + g.start / 2; p.x = mid - g.start / 2;
    if (g.behind) r.dir = 1;
    const o = { f, g, step: -1, over: false, lag: 0.7, end: 0 }; let i = 0, held = false, landed = 0;
    o.tick = () => {
      const inp = {}, d = Math.abs(r.x - p.x), to = Math.sign(r.x - p.x) || 1;
      if (o.lag > 0) { if ((o.lag -= C.DT) <= 0 && g.move) { if (g.move === 'fire') r.phase = 2; C.force(f, g.move); } }
      else if (i < g.do.length) {
        const k = g.do[i], th = C.threat(f), left = th ? th.left : 9, first = g.move && i === 0, coming = !!th || (g.keep && ['wind', 'act'].includes(r.state));
        if (first && k === 'block') {
          if (held || (coming && left < (g.keep ? 0.3 : 0.08))) { inp.block = held = true; o.step = i; if (!coming) { held = false; i++; } }
        } else if (g.move && k === 'dodge') {
          if (th && th.id !== o.met && left < 0.17 && p.state === 'idle') { inp.dodge = true; inp[to * g.way > 0 ? 'right' : 'left'] = true; }
          if (p.state === 'dodge' && p.t < 0.05 && o.met !== r.strikeId) { o.met = r.strikeId; o.step = i; i++; }
        } else if ((p.state === k || (k === 'heavy' && p.state === 'finish')) && p.t < 0.05 && landed !== p.t0) { landed = p.t0; o.step = i; i++; }
        else {
          const near = k === 'ranged' || d <= r.d.half + p.s.reach + (k === 'heavy' ? 20 : -15), chain = p.state === 'light' && p.done && p.t > 0.22;
          if (p.state === 'idle' && !near) inp[to > 0 ? 'right' : 'left'] = true;
          else if ((p.state === 'idle' || chain) && !p.prev[k]) { inp[k] = true; p.t0 = f.t; }
        }
      } else if (p.state === 'idle' && (o.end += C.DT) > 1) o.over = true;
      C.step(f, inp);
      p.hp = p.maxHp; r.hp = r.maxHp; if (r.state !== 'wobble') r.poise = g.full && !o.filled ? r.d.poise * 0.97 : 0; else o.filled = true; if (r.state === 'idle') r.gap = 99; // nobody wins a demo
      if (f.t > 12) o.over = true;
    };
    return o;
  }

  const G = { OWN, FOES, find, demo };
  root.SSGuide = G;
  if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
