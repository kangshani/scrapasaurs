/* The bosses' tricks: one for each row boss, each a different kind of play with the same buttons.
   helpers   Old Smokestack puffs out little robots: smash them and they fly into him
   passes    Razor Queen races past again and again: block on the beat (made of ordinary blows, see core.js)
   tennis    Big Digger bats a boulder at him: hit it back until the boss misses
   mole      Drillhorn pops out of one of three holes: bonk him
   bombs     Captain Blimp drops ticking bombs: knock them back up at him
   says      King Chrome shows a button: press it
   suck      Admiral Maw swallows the sea: run away from his mouth
   storm     Thunderwing strikes everywhere but one spot: run there
   Beat the trick and the boss is stunned. No drawing or sound in here. */
(function (root) {
  const DT = 1 / 60;
  function make({ P, W, ev, setR, lose, hurt, warm, rest, clampX }) {
    const far = f => Math.max(1, f.p.sw.reach); // a longer weapon reaches further here too
    const near = (f, x) => Math.abs(f.p.x - x), go = (f, s) => { f.trick.s = s; f.trick.st = 0; };
    /* Something touches him. red = Block does not help. Returns true if it hurt. */
    function smack(f, n, red) {
      const p = f.p; if (['dash', 'exec', 'dead'].includes(p.state) || p.safe > 0) return false;
      if (p.state === 'dodge' && p.t < P.safe + f.m.roll) { ev(f, 'dodged', { n: p.chain, red }); return false; }
      if (p.state === 'block' && !red) { ev(f, 'blocked', { chain: 0 }); return false; }
      hurt(f, n, red); return true;
    }
    function end(f, won, secs) { const T = f.trick, p = f.p; f.trick = null; f.r.d.sky && (f.r.up = !won); if (f.r.state !== 'trick') return; ev(f, 'trickEnd', { k: T.k, won }); if (won) { p.chain = Math.min(P.chainMax, p.chain + 2); f.stats.best = Math.max(f.stats.best, p.chain); setR(f, 'stun', secs || 2); ev(f, 'open', { chain: p.chain }); } else rest(f); }
    const back = (f, gap, v) => { const r = f.r, p = f.p, d = p.x > r.x ? -1 : 1, room = d > 0 ? W - 200 - p.x : p.x - 200, s = room < gap ? -d : d, to = clampX(p.x + s * gap); r.x += Math.sign(to - r.x) * Math.min(Math.abs(to - r.x), v * DT); r.dir = p.x >= r.x ? 1 : -1; };

    const KINDS = {
      helpers: {
        start(f, T) { T.left = T.all = (f.level.simple ? 3 : 4) + f.r.phase; T.list = []; T.next = 0.6; },
        step(f, T) {
          const p = f.p, r = f.r; back(f, 780, 520); T.next -= DT;
          if (T.left && T.next <= 0) { T.left--; T.next = 0.5 * T.z; T.list.push({ x: r.x, y: 330, vx: r.dir * (300 + f.rnd() * 420), vy: 700, s: 'fly', t: 0, id: T.left }); ev(f, 'puff', { x: r.x }); }
          for (const m of T.list) { m.t += DT; const d = p.x - m.x;
            if (m.s === 'fly') { m.vy -= 2300 * DT; m.x = clampX(m.x + m.vx * DT); m.y += m.vy * DT; if (m.y <= 0) { m.y = 0; m.s = 'run'; } }
            else if (m.s === 'run') { m.dir = Math.sign(d) || 1; if (Math.abs(d) > 150) m.x += m.dir * 330 * DT; else { m.s = 'wind'; m.t = 0; } }
            else if (m.s === 'wind') { if (m.t > 0.6 * T.z) { m.s = 'rest'; m.t = 0; ev(f, 'nibble', { x: m.x }); if (Math.abs(d) < 210) smack(f, 9); } }
            else if (m.s === 'rest') { if (m.t > 0.7) m.s = 'run'; }
            else if (m.s === 'hit') { const u = Math.min(1, m.t / 0.34); m.x = m.x0 + (r.x - m.x0) * u; m.y = 60 + Math.sin(u * Math.PI) * 260 + u * 120; if (u >= 1) { m.s = 'gone'; ev(f, 'splat', { x: m.x, y: m.y }); warm(f); lose(f, 15); if (r.state !== 'trick') return; } } }
          T.list = T.list.filter(m => m.s !== 'gone'); if (!T.left && !T.list.length) end(f, true); else if (T.t > 9 * T.z) end(f, false);
        },
        hit(f, T, heavy) { const L = T.list.filter(m => ['run', 'wind', 'rest'].includes(m.s) && near(f, m.x) < (heavy ? 400 : 300) * far(f)).sort((a, b) => near(f, a.x) - near(f, b.x)).slice(0, heavy ? 9 : 2); for (const m of L) { m.s = 'hit'; m.t = 0; m.x0 = m.x; } if (L.length) ev(f, 'whack', { n: L.length, heavy, x: L[0].x }); },
        face: (f, T) => { let b = null; for (const m of T.list) if (m.s !== 'hit' && (!b || near(f, m.x) < near(f, b.x))) b = m; return b && b.x; },
        advise(f, T) { const L = T.list.filter(m => ['run', 'wind', 'rest'].includes(m.s) && near(f, m.x) < 290); return L.length > 2 ? { press: 'heavy' } : L.length ? { press: 'light' } : {}; },
      },
      tennis: {
        start(f, T) { T.goal = (f.level.simple ? 1 : 2) + (f.r.phase > 1 ? 1 : 0); T.n = 0; T.s = 'dig'; T.st = 0; T.dur = 1.3 * T.z; },
        step(f, T) {
          const p = f.p, r = f.r; T.st += DT; if (T.s === 'dig') { back(f, 760, 620); if (T.st > 0.9) serve(); return; }
          const u = Math.min(1, T.st / T.fly); T.x = T.x0 + ((T.s === 'in' ? p.x : r.x) - T.x0) * u; T.y = 150 + Math.sin(u * Math.PI) * (T.s === 'in' ? 230 : 120); T.left = T.s === 'in' ? T.fly - T.st : 9;
          if (u < 1) return; if (T.s === 'in') { ev(f, 'boulder', { x: p.x }); smack(f, 22); return end(f, false); }
          if (T.n >= T.goal) { ev(f, 'bonk', { x: r.x, big: true }); lose(f, 70 + 22 * T.n); if (r.state === 'trick') end(f, true, 2.3); } else serve();
          function serve() { T.s = 'in'; T.st = 0; T.x0 = r.x + r.dir * 190; T.fly = Math.max(0.62, T.dur * Math.pow(0.9, T.n)); T.left = T.fly; ev(f, 'serve', { n: T.n }); }
        },
        hit(f, T, heavy) { if (T.s !== 'in' || T.left > 0.8 * T.z) return; T.n += heavy ? 2 : 1; T.x0 = T.x; T.s = 'out'; T.st = 0; T.fly = 0.45; T.left = 9; ev(f, 'volley', { n: T.n, x: T.x, y: T.y, heavy }); },
        advise: (f, T) => T.s === 'in' && T.left < 0.68 * T.z ? { press: 'light' } : {},
      },
      mole: {
        start(f, T) { const c = Math.max(700, Math.min(W - 700, f.p.x)); T.holes = [c - 430, c, c + 430]; T.pops = (f.level.simple ? 3 : 4) + f.r.phase; T.all = T.pops; T.n = 0; T.i = 1; T.s = 'dive'; T.st = 0; },
        step(f, T) {
          const r = f.r; T.st += DT; if (T.s === 'dive') { if (T.st > 0.55) next(); return; } r.x = T.holes[T.i]; r.dir = f.p.x >= r.x ? 1 : -1;
          if (T.s === 'dig' && T.st > 0.75 * T.z) { go(f, 'up'); ev(f, 'popUp', { x: r.x }); }
          else if (T.s === 'up' && T.st > 1.05 * T.z) { ev(f, 'poke', { x: r.x }); if (near(f, r.x) < 210) smack(f, 15); next(); }
          else if (T.s === 'ouch' && T.st > 0.35) next();
          function next() { if (!T.pops) return end(f, T.n * 2 >= T.all, 2.1); T.pops--; T.i = (T.i + 1 + Math.floor(f.rnd() * 2)) % 3; go(f, 'dig'); ev(f, 'digs', { x: T.holes[T.i] }); }
        },
        hit(f, T, heavy) { if (T.s !== 'up' || near(f, f.r.x) > 330 * far(f)) return; T.n++; go(f, 'ouch'); ev(f, 'bonk', { x: f.r.x, heavy }); lose(f, heavy ? 44 : 28); },
        face: (f, T) => T.holes[T.i],
        advise(f, T) { const x = T.holes[T.i]; if (T.s === 'dive') return {}; return near(f, x) > 250 ? { go: x } : T.s === 'up' ? { press: 'light' } : {}; },
      },
      bombs: {
        start(f, T) { T.left = T.all = (f.level.simple ? 2 : 3) + f.r.phase; T.n = 0; T.list = []; T.next = 0.9; T.side = 1; },
        step(f, T) {
          const p = f.p, r = f.r; back(f, 520, 420); T.next -= DT;
          if (T.left && T.next <= 0) { T.left--; T.side *= -1; T.next = 1 * T.z; T.list.push({ x: Math.max(220, Math.min(W - 220, p.x + T.side * (150 + f.rnd() * 260))), y: 760, s: 'fall', t: 0, fuse: 2.7 * T.z }); ev(f, 'bombDrop'); }
          for (const b of T.list) { b.t += DT; if (b.s === 'fall') { b.y = 760 * (1 - Math.pow(Math.min(1, b.t / 0.6), 2)); if (b.t > 0.6) { b.s = 'tick'; b.t = 0; b.y = 0; ev(f, 'thud', { x: b.x }); } }
            else if (b.s === 'tick') { if (b.t > b.fuse) { b.s = 'gone'; ev(f, 'bang', { x: b.x, y: 0 }); if (near(f, b.x) < 250) smack(f, 17, true); } }
            else if (b.s === 'hit') { const u = Math.min(1, b.t / 0.42); b.x = b.x0 + (r.x - b.x0) * u; b.y = 560 * Math.sin(u * Math.PI / 2); if (u >= 1) { b.s = 'gone'; T.n++; ev(f, 'bang', { x: r.x, y: 560, him: true }); warm(f); lose(f, 36); if (r.state !== 'trick') return; } } }
          T.list = T.list.filter(b => b.s !== 'gone'); if (!T.left && !T.list.length) end(f, T.n * 2 > T.all, 2.2);
        },
        hit(f, T, heavy) { const L = T.list.filter(b => b.s === 'tick' && near(f, b.x) < 300 * far(f)); for (const b of L) { b.s = 'hit'; b.t = 0; b.x0 = b.x; } if (L.length) ev(f, 'whack', { n: L.length, heavy, x: L[0].x }); },
        face: (f, T) => { let q = null; for (const b of T.list) if (b.s === 'tick' && (!q || near(f, b.x) < near(f, q.x))) q = b; return q && q.x; },
        advise(f, T) { let q = null; for (const b of T.list) if (b.s === 'tick' && (!q || b.fuse - b.t < q.fuse - q.t)) q = b; return !q ? {} : near(f, q.x) > 240 ? { go: q.x } : { press: 'light' }; },
      },
      says: {
        start(f, T) { const K = ['block', 'dodge', 'light', 'heavy']; T.list = []; const n = (f.level.simple ? 2 : 3) + f.r.phase; while (T.list.length < n) { const k = K[Math.floor(f.rnd() * 4)]; if (k !== T.list[T.list.length - 1]) T.list.push(k); } T.i = -1; T.n = 0; T.s = 'gap'; T.st = -0.5; T.was = { block: true, dodge: true, light: true, heavy: true }; },
        step(f, T, inp) {
          const p = f.p; back(f, 520, 420); T.st += DT; let pressed = null; for (const k in T.was) { if (inp[k] && !T.was[k]) pressed = k; T.was[k] = !!inp[k]; }
          if (T.s === 'gap') { if (T.st > 0.45) { if (++T.i >= T.list.length) { const won = T.n >= T.list.length - 1; if (won) lose(f, 45); if (f.r.state === 'trick') end(f, won, 2.4); return; } go(f, 'ask'); T.time = Math.max(0.75, 1.35 * T.z * Math.pow(0.94, T.i)); ev(f, 'says', { k: T.list[T.i], i: T.i }); } }
          else if (T.s === 'ask') { const k = T.list[T.i]; if (pressed === k) { T.n++; go(f, 'gap'); warm(f); ev(f, 'sayOk', { k }); lose(f, 10); } else if ((pressed && T.st > 0.2) || T.st > T.time) { go(f, 'gap'); ev(f, 'sayNo', { k }); p.safe = 0; hurt(f, 11, false); } }
        },
        hit() {}, advise: (f, T) => T.s === 'ask' ? { press: T.list[T.i], once: T.i } : {},
      },
      suck: {
        start(f, T) { T.s = 'back'; T.st = 0; T.time = 3; },
        step(f, T) {
          const p = f.p, r = f.r; T.st += DT; if (T.s === 'back') { back(f, 700, 700); if (T.st > 0.9) { go(f, 'pull'); ev(f, 'suckOn'); } return; }
          r.dir = p.x >= r.x ? 1 : -1; T.pull = (f.level.simple ? 0.75 : 1) * Math.min(420, 120 + T.st * 260); if (p.state !== 'exec' && p.state !== 'dash') p.x = clampX(p.x - r.dir * T.pull * DT);
          if (near(f, r.x) < r.d.half + 110) { ev(f, 'gulp', { x: r.x }); p.safe = 0; hurt(f, 25, true); p.x = clampX(p.x + (p.x >= r.x ? 1 : -1) * 420); if (p.x <= 120 || p.x >= W - 120) p.x = clampX(r.x - r.dir * 520); return end(f, false); }
          if (T.st > T.time) { lose(f, 40); if (r.state === 'trick') end(f, true, 2.3); }
        },
        hit() {}, advise: (f, T) => T.s === 'pull' ? { go: f.p.x + (f.p.x >= f.r.x ? 900 : -900) } : {},
      },
      storm: {
        start(f, T) { T.rounds = T.all = 2 + (f.r.phase > 1 ? 1 : 0); T.miss = 0; T.w = f.level.simple ? 230 : 190; pickSpot(f, T); },
        step(f, T) { f.r.up = true; back(f, 480, 400); T.st += DT; if (T.s === 'warn' && T.st > T.time) { const out = near(f, T.x) > T.w; ev(f, 'zapAll', { x: T.x, w: T.w, safe: !out }); if (out) { T.miss++; smack(f, 19, true); } go(f, 'gap'); } else if (T.s === 'gap' && T.st > 0.6) { if (!--T.rounds) return end(f, !T.miss, 2.2); pickSpot(f, T); } },
        hit(f) { ev(f, 'high'); }, advise: (f, T) => T.s === 'warn' && near(f, T.x) > T.w * 0.5 ? { go: T.x } : {},
      },
    };
    function pickSpot(f, T) { const d = 380 + f.rnd() * 240, s = f.p.x < 700 ? 1 : f.p.x > W - 700 ? -1 : f.rnd() < 0.5 ? -1 : 1; T.x = f.p.x + s * d; T.time = 1.55 * T.z + 0.25; T.s = 'warn'; T.st = 0; ev(f, 'warn', { x: T.x }); }
    return {
      start(f, k) { const T = f.trick = { k, t: 0, z: Math.max(1, f.level.wind) }; setR(f, 'trick', 99); ev(f, 'trick', { k }); KINDS[k].start(f, T); },
      step(f, inp) { const T = f.trick; if (f.r.state !== 'trick') { f.trick = null; ev(f, 'trickEnd', { k: T.k }); return; } T.t += DT; KINDS[T.k].step(f, T, inp); },
      hit(f, heavy) { const T = f.trick; KINDS[T.k].hit(f, T, heavy); },
      face: f => f.trick && KINDS[f.trick.k].face ? KINDS[f.trick.k].face(f, f.trick) : null,
      /* What a watching player would do right now: go = walk to x, press = a button. For the pretend players. */
      advise: f => f.trick ? KINDS[f.trick.k].advise(f, f.trick) : {},
    };
  }
  root.SSTricks = make; if (typeof module !== 'undefined') module.exports = make;
})(typeof window !== 'undefined' ? window : globalThis);
