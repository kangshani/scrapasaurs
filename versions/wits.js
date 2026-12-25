/* Watching beats mashing: two rules shared by all three kinds of fight, from Rookie up (never on the two easiest levels).
   1. A Block or Dodge that meets nothing is wasted. Too many of them make him dizzy: they stop protecting him for a while.
   2. Attacking on and on without one well-timed Block or Dodge makes the enemies angry: they hit harder and harder until he times one. */
(function (root) {
  const LIMIT = 3, MOST = 4 /* it never piles up: a couple of seconds without wasting any and he is steady again */, LATE = 0.55 /* seconds a press has to meet a blow */, SWINGS = 26;
  /* rest = wasted presses he gets over in a second, late = what a badly timed press at a real blow costs, slip = how much being dizzy angers them */
  /* aim = the share of his last ten or so Blocks and Dodges that were well timed. Someone who watches gets about half; blind rolling gets lucky a quarter of the time, and then it does not count for much. */
  const FADE = 0.88, miss = w => { w.waste = Math.min(MOST, w.waste + w.cost); w.aim *= FADE; };
  const Wits = { LIMIT, SWINGS, soft: { aim: 0.22, rest: 0.35, late: 0.3, slip: 3 }, firm: { aim: 0.36, rest: 0.2, late: 0.6, slip: 4 }, // soft is for Rookie: trying counts for something
    make: level => ({ on: !level.simple, soft: level.dmg < 1 ? Wits.soft : Wits.firm, waste: 0, wait: 0, cost: 1, rush: 0, mad: false, timed: true, aim: 0.6 }),
    tick(w, dt) { w.waste = Math.max(0, w.waste - w.soft.rest * dt); if (w.wait > 0 && (w.wait -= dt) <= 0) miss(w); },
    /* A Block or Dodge is pressed; danger = a blow is about to land near him, so it is wasted less if it meets nothing. Returns true if he has wasted too many and this one will not work. */
    press(w, danger) { if (w.wait > 0) miss(w); w.wait = LATE; w.cost = danger ? w.soft.late : 1; const bad = w.on && w.waste >= LIMIT; if (bad) w.rush += w.soft.slip; return bad; },
    met(w) { w.wait = 0; }, // it met a blow, well timed or not
    good(w) { w.wait = 0; const calm = w.mad, sure = w.aim >= w.soft.aim; w.aim = w.aim * FADE + 1 - FADE; if (w.waste < LIMIT && sure) { w.timed = true; w.rush = 0; w.mad = false; } else w.rush = Math.max(0, w.rush - 8); w.waste = Math.max(0, w.waste - 0.7); return calm && !w.mad; },
    /* A Light (n = 1) or Heavy (n = 2), or a blow he walked into (n = 1). Returns true the moment the enemies lose their temper. */
    swing(w, n) { w.rush += n; if (!w.on || w.mad || w.rush <= SWINGS) return false; return w.mad = true; },
    /* His rampage scares them, but only if he has timed at least one since the last. */
    rage(w) { if (w.timed) { w.rush = 0; w.mad = false; } w.timed = false; },
    furious: w => w.mad && w.rush > SWINGS + 16,
    hurts: w => w.mad ? Math.min(5, 1.5 + (w.rush - SWINGS) / 8) : 1,
  };
  root.Wits = Wits; if (typeof module !== 'undefined') module.exports = Wits;
})(typeof window !== 'undefined' ? window : globalThis);
