/* Computer stand-ins for a human player. They see the same wind-ups he does,
   react late, sometimes misread a move and sometimes get greedy. */
(function (root) {
  const D = root.SSData || require('./data.js');
  const C = root.SSCore || require('./core.js');

  D.BOTS = {
    //          react = seconds to notice   read = chance of reading a move right
    //          slip = timing error (sd)    greed = chance of swinging into a wind-up
    //          heavy = chance of spotting that an opening is long enough for a heavy
    beginner: { name: 'Beginner', react: 0.42, read: 0.62, slip: 0.13, greed: 0.45, punish: 0.55, heavy: 0.3 },
    casual:   { name: 'Casual',   react: 0.32, read: 0.79, slip: 0.09, greed: 0.26, punish: 0.78, heavy: 0.6 },
    skilled:  { name: 'Skilled',  react: 0.25, read: 0.93, slip: 0.05, greed: 0.08, punish: 0.94, heavy: 0.95 },
  };

  function createBot(kind, seed) {
    const K = D.BOTS[kind], rand = C.rng(seed * 7919 + 13);
    const norm = () => Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(6.2832 * rand());
    let plan = null, seen = null, press = null, greedy = false, eager = 0, big = 0, wait = 0;

    return function think(f) {
      const p = f.p, r = f.r, inp = {}, to = Math.sign(r.x - p.x) || 1, d = Math.abs(r.x - p.x);
      
      const go = dir => { inp[dir > 0 ? 'right' : 'left'] = true; };

      const th = C.threat(f); let mustHit = false;
      if (th && seen !== th.id) {
        seen = th.id; greedy = rand() < K.greed;
        const right = rand() < K.read;
        plan = { at: f.t + Math.max(0.1, K.react + norm() * 0.05), off: norm() * K.slip,
          act: right ? th.s.best : ['none', 'block', 'away', 'none'][Math.floor(rand() * 4)] };
      }
      if (!th) plan = null;

      if (plan && f.t >= plan.at) {
        const s = th.s, left = th.left, a = plan.act;
        if (a === 'block' && left < 0.2 + plan.off) { inp.block = true; return inp; }
        if (a === 'hit') {
          if (left > 0.3) mustHit = true;
          else { if (left < 0.17 + plan.off && !plan.did) { go(-to); inp.dodge = true; plan.did = true; } return inp; }
        }
        if (a === 'move') { // get off the marked spot, rolling if it is late
          const off = p.x - r.mark; if (Math.abs(off) < 230) { go(off ? Math.sign(off) : -to); if (left < 0.17 && Math.abs(off) < 150 && !plan.did) { inp.dodge = true; plan.did = true; } return inp; }
          return inp;
        }
        if (a === 'through' || a === 'away') {
          const out = !th.shot && !s.shot && d > s.b + 90 && !s.travel, dir = a === 'away' ? -to : to;
          if (s.linger) { if (!out) go(to); if (left < 0.75 && d < r.d.min + 200 && !plan.did) { inp.dodge = true; plan.did = true; } return inp; }
          if (left < 0.17 + plan.off && !plan.did && !out) { go(dir); inp.dodge = true; plan.did = true; return inp; }
          if (a === 'away' && !plan.did) go(-to);
          return inp;
        }
        if (a === 'none' && !greedy) return inp;
      }
      if (r.state === 'wobble' && r.t > K.react && rand() < 0.97) { if (d > r.d.half + p.s.reach + 120) go(to); else { inp.heavy = !press; press = !press; } return inp; }

      // Drink when hurt. Good players wait for a safe moment.
      if (p.cans && p.hp < p.maxHp * 0.45 && (r.state === 'stun' || (r.state === 'rec' && r.dur - r.t > 0.5) || (d > 700 && r.state === 'idle') || rand() < 0.02 * (1 - K.punish))) { inp.heal = !press; press = !press; return inp; }

      // Attack when the rival is open, or when being greedy.
      const open = mustHit || r.state === 'rec' || r.state === 'stun', zone = r.state === 'rec' && r.move.stuck && (p.x - r.x) * r.dir > 0 ? r.move.stuck : r.d.half;
      const reach = zone + p.s.reach - 15;
      if (f.t > wait) { eager = rand() < K.punish; big = rand() < K.heavy; wait = f.t + 0.5; }
      const okNow = mustHit || (open && eager) || (r.state === 'idle' && eager && rand() < 0.5) || (greedy && r.state === 'wind');
      if (p.s.ranged && p.heat >= D.RANGED[p.s.ranged].cost && (open || r.state === 'idle') && eager && d > 250) { inp.ranged = !press; press = !press; return inp; }
      if (okNow && p.st > (open ? 14 : 45)) {
        if (d > reach) go(to); else { press = !press; inp[(open ? (big || p.combo === 1 && p.state === 'light') && r.dur - r.t > 0.6 * p.s.atkTime : rand() < 0.1 * (1 - K.punish)) && p.st > 25 ? 'heavy' : 'light'] = press; }
      } else if (d > reach + 130) go(to); else if (d < reach - 60 && !open && p.st < 40) go(-to);
      return inp;
    };
  }

  function play(o) {
    const f = C.createFight(o), bot = createBot(o.bot, o.seed || 1);
    while (!f.over) { C.step(f, bot(f)); f.events.length = 0; }
    return { win: f.over === 'win', secs: f.t, left: f.p.hp / f.p.maxHp, rivalLeft: f.r.hp / f.r.maxHp, stats: f.stats };
  }

  /* Many fights, summarised. */
  function batch(o, n) {
    const out = []; for (let i = 0; i < n; i++) out.push(play(Object.assign({}, o, { seed: (o.seed || 1) + i })));
    return summarise(out);
  }
  function summarise(out) {
    const n = out.length, wins = out.filter(x => x.win).length, t = out.map(x => x.secs).sort((a, b) => a - b), q = p => t[Math.min(n - 1, Math.floor(p * n))];
    const hits = {}; let tot = 0;
    for (const x of out) for (const k in x.stats.hitBy) { hits[k] = (hits[k] || 0) + x.stats.hitBy[k]; tot += x.stats.hitBy[k]; }
    const p = wins / n;
    return { n, win: p, se: Math.sqrt(p * (1 - p) / n), p10: q(0.1), p50: q(0.5), p90: q(0.9),
      inRange: t.filter(x => x >= D.TARGET.min && x <= D.TARGET.max).length / n,
      hits: Object.entries(hits).sort((a, b) => b[1] - a[1]).map(([id, c]) => [id, c / tot]) };
  }

  const B = { createBot, play, batch, summarise };
  root.SSBots = B;
  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
