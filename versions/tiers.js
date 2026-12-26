/* How loud each moment is on screen. Four tiers, so that the rare ones still feel special.
     0 everyday   a small spark, no words                       every Light, Heavy, wreck, roll, block
     1 good       a bit bigger, a small word                    a block in a chain, Fire, 6 enemies at once
     2 great      dark background, slow motion, a big word      SCRAP SLAM, Perfect dodge, a part torn off
     3 rare       all of that, gold rays and gold confetti      a boss trick beaten, MEGA COUNTER, COLOSSAL, the win
   A tier 2 moment steps down to tier 1 when the same thing had its big show only a few seconds ago ("again").
   Two tier 2 moments never come right after each other either.
   Warnings are not in here: what an enemy is about to do always shows at full size. */
(function (root) {
  const AGAIN = { slam: 18, triple: 18, dodged: 18, perfect: 16, cut: 14, roar: 25, special: 25, burn: 25, big: 15, elitepop: 8, wreck: 15, bowled: 12, total: 20 };
  const GAP = 4; // and never two great moments of any kind closer than this, unless he has to know about it
  const MUST = { broken: 1, trick: 1, special: 1, exec: 1, execCut: 1 };
  const TIER = {
    // his own attacks and defence
    bite: e => e.ender ? ['great', e.ender] : e.hits >= 6 ? 1 : 0, hit: e => e.ender ? ['great', e.ender] : 0, smash: e => e.ender ? ['great', e.ender] : e.big && e.hits > 2 ? ['great', 'big'] : e.hits >= 6 ? 1 : 0, grind: e => e.hits >= 6 ? 1 : 0,
    blade: e => e.heavy ? 1 : 0, crit: 0, draw: 1, perfect: e => e.last || e.last === undefined ? ['great', 'perfect'] : 1, dodged: () => ['great', 'dodged'], blocked: 0, burn: () => ['great', 'burn'], stomp: 0, ram: 0,
    through: e => e.n >= 4 ? 2 : 1, cut: e => e.i < e.n - 1 ? 0 : e.n - 1 >= 5 ? 3 : e.n - 1 >= 3 ? 2 : e.n - 1 >= 2 ? ['great', 'cut'] : 1,
    roar: () => ['great', 'roar'], grow: e => e.n >= 4 ? 3 : 2, healed: 1,
    // what happens to him
    strike: 'foe', hurt: 'foe', special: () => ['great', 'special'], boom: e => e.own ? 1 : 'foe',
    // turning points
    stopped: 2, fell: 1, broken: 2, phase: 1, spent: 2, crash: 1, trick: 2, trickEnd: e => e.won ? 3 : 0, rip: 2, bonk: e => 'part' in e || e.big ? 2 : 1, volley: e => e.n >= 4 ? 2 : 1, bang: e => e.him ? 1 : 0, sayOk: 1, gulp: 1, zapAll: 1, splat: 1, whack: 1,
    pop: (e, f, elite) => elite ? ['great', 'elitepop'] : 0,
    exec: 2, execCut: e => e.last === false ? 2 : 3, dead: e => e.who === 'p' ? 2 : 3, win: 3,
  };
  //          size of flashes, how many bits, shake and its limit, pause and its limit, slow motion, words
  const LOOK = {
    0: { size: 0.62, n: 0.35, kick: 0.35, kmax: 5, frz: 0.7, fmax: 0.04, slow: 0, dark: false, word: 0.75, shout: 0 },
    1: { size: 0.8, n: 0.55, kick: 0.6, kmax: 12, frz: 0.8, fmax: 0.11, slow: 0.25, dark: false, word: 0.85, shout: 0.62 },
    2: { size: 1, n: 0.9, kick: 1, kmax: 32, frz: 1, fmax: 0.3, slow: 1, dark: true, word: 1, shout: 1 },
    3: { size: 1.12, n: 1.2, kick: 1.15, kmax: 70, frz: 1.1, fmax: 0.5, slow: 1, dark: true, word: 1.15, shout: 1.18, gold: true },
    foe: { size: 1, n: 0.5, kick: 0.6, kmax: 16, frz: 0.8, fmax: 0.1, slow: 1, dark: true, word: 1, shout: 1 },
  };
  const last = { any: -99 };
  const T = { TIER, LOOK, AGAIN, reset() { for (const k in last) delete last[k]; last.any = -99; },
    /* The look for one event. now = the clock on the wall, in seconds. */
    of(e, f, now, elite) { let t = TIER[e.type]; if (typeof t === 'function') t = t(e, f, elite); if (Array.isArray(t)) t = MUST[e.type] || now - last.any >= GAP ? T.great(t[1], now) : 1; else if (t === 2 && !MUST[e.type] && !(e.type === 'cut' && e.n > 4) && now - last.any < GAP) t = 1; if (t >= 2) last.any = now; return t === undefined ? 0 : t; },
    great(k, now) { if (now - (last[k] === undefined ? -99 : last[k]) < AGAIN[k]) return 1; last[k] = now; return 2; } };
  root.SSTiers = T; if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
