/* The fight rules. No drawing, sound or screen code here, so the game and the
   simulator run exactly the same fight. Advance it with step(fight, input). */
(function (root) {
  const D = root.SSData || require('./data.js');
  const DT = 1 / 60;
  const EDGE = 170;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Turn a robot plus its parts into fighting stats. */
  function buildStats(robot, equip) {
    const P = D.PLAYER, R = D.ROBOTS[robot];
    const s = { robot, name: R.name, hp: P.hp * R.hp, speed: P.speed * R.speed, dmg: R.dmg, atkTime: 1,
      dodgeDist: P.dodgeDist, dodgeCost: P.dodgeCost, regen: P.regen, reach: R.reach, ranged: null, heavy: Object.assign({}, P.heavy, R.heavy) };
    for (const id of Object.values(equip || {})) {
      const p = D.PARTS[id];
      if (!p || (p.only && p.only !== robot)) continue;
      if (p.ranged) s.ranged = p.ranged;
      s.hp *= p.hp || 1; s.speed *= p.speed || 1; s.dmg *= p.dmg || 1; s.atkTime *= p.atkTime || 1;
      s.dodgeDist *= p.dodge || 1; s.dodgeCost *= p.dodgeCost || 1; s.regen *= p.regen || 1;
    }
    s.hp = Math.round(s.hp);
    return s;
  }

  function createFight(o) {
    const L = D.LEVELS[o.level || 'fighter'], T = Object.assign({}, D.TUNE, o.tune), R = D.RIVALS[o.rival];
    const s = buildStats(o.robot || 'rex', o.equip);
    const mid = D.ARENA / 2, hp = Math.round(R.hp * T.rivalHealth * (L.health || 1));
    return {
      t: 0, rand: rng(o.seed || 1), level: L, tune: T, over: null, events: [], shots: [], foeShots: [], chips: Object.fromEntries((o.chips || []).slice(0, D.CHIP_SLOTS).map(c => [c, D.CHIPS[c]])),
      stats: { hitBy: {}, dodged: 0, blocked: 0, perfect: 0, dealt: 0, finishers: 0, broken: 0 },
      p: { s, x: mid - 420, dir: 1, hp: s.hp, maxHp: s.hp, st: D.PLAYER.stamina, heat: 0, state: 'idle', t: 0,
        safe: 0, regenWait: 0, combo: 0, buf: null, bufT: 0, lastBlock: -9, cans: D.PLAYER.cans + ((o.chips || []).includes('oil') ? D.CHIPS.oil.cans : 0), regain: 0, regainT: 0, pay: 0, vx: 0, prev: {} },
      r: { id: o.rival, d: R, x: mid + 420, dir: -1, hp, maxHp: hp, state: 'idle', t: 0, dur: 0, gap: 1.2,
        move: null, si: 0, phase: 1, poise: 0, calm: 0, vx: 0, airH: 0, last: null, strikeId: 0 },
    };
  }

  const ev = (f, type, x) => f.events.push(Object.assign({ type }, x));
  const setP = (p, st) => { p.state = st; p.t = 0; };
  const setR = (r, st, dur) => { r.state = st; r.t = 0; r.dur = dur || 0; };
  const clampX = x => Math.max(EDGE, Math.min(D.ARENA - EDGE, x));

  /* ---------- damage ---------- */
  /* o: plain = parts do not boost it, poise = stagger multiplier, heavy / finish = for effects */
  function hurtRival(f, dmg, x, o) {
    o = o || {};
    const r = f.r, p = f.p, c = f.chips;
    if (r.state === 'dead' || r.state === 'roar') return;
    const open = r.state === 'stun' || r.state === 'wobble' || (r.state === 'rec' && r.move && r.move.stuck);
    if (!o.finish) dmg *= (o.plain ? 1 : p.s.dmg) * (open ? 1.25 : 1); // parts boost bites, not ranged attacks
    if (c.last && p.hp < p.maxHp * c.last.below) dmg *= c.last.boost;
    if (p.pay > 0 && !o.plain && !o.finish) { dmg *= c.payback ? c.payback.boost : D.PLAYER.dodgePay.boost; p.pay = 0; ev(f, 'payback'); }
    r.hp -= dmg; r.calm = 0; f.stats.dealt += dmg;
    if (c.fight && p.regain > 0 && !o.plain) { const g = Math.min(p.regain, dmg * c.fight.gain); p.regain -= g; p.hp = Math.min(p.maxHp, p.hp + g); }
    ev(f, 'hitRival', { x, plain: !!o.plain, dmg, big: !!o.heavy || dmg > 13, heavy: !!o.heavy, finish: !!o.finish, combo: o.combo, open });
    if (r.hp <= 0) { r.hp = 0; r.airH = 0; setR(r, 'dead'); f.foeShots = []; f.over = 'win'; ev(f, 'dead', { who: 'r' }); return; }
    if (r.d.phase2 && r.phase === 1 && r.hp < r.maxHp * r.d.phase2) {
      r.phase = 2; r.airH = 0; r.move = null; r.poise = 0; setR(r, 'roar', 1.6); ev(f, 'roar'); return;
    }
    if (o.finish || r.state === 'wobble') return;
    const s = r.move && r.move.strikes[r.si];
    if (r.state === 'wind' && s && s.charge && (r.charge += dmg) >= s.charge) {
      f.stats.broken++; ev(f, 'broken'); stun(f, 1.6, 'broken'); stagger(f, D.STAGGER.broken * r.d.poise); return;
    }
    stagger(f, dmg * (o.poise || 1));
  }
  /* Fill the stagger bar. When it is full the rival wobbles, open to the finisher. */
  function stagger(f, n) {
    const r = f.r; if (r.state === 'wobble' || r.state === 'dead' || r.state === 'roar') return;
    r.calm = 0; r.poise = Math.min(r.d.poise, r.poise + n);
    if (r.poise >= r.d.poise && r.state !== 'air') { r.airH = 0; r.move = null; setR(r, 'wobble', D.STAGGER.wobble); ev(f, 'wobble'); }
  }
  function stun(f, secs, why) { f.r.airH = 0; f.r.move = null; setR(f.r, 'stun', secs); ev(f, 'stun', { why }); }

  /* from = { dir, shot } where the hit comes from; returns true once the strike is spent. */
  function strikePlayer(f, s, id, from) {
    const p = f.p, r = f.r, c = f.chips;
    if (p.state === 'dead') return true;
    if (p.safe > 0) {
      if (!from.seen) { from.seen = true; f.stats.dodged++; if (p.state === 'dodge') { p.pay = D.PLAYER.dodgePay.secs; p.heat = Math.min(D.PLAYER.heatMax, p.heat + 1); ev(f, 'dodged'); } }
      return !s.linger;
    }
    let dmg = s.dmg * f.level.damage * f.tune.rivalDamage;
    if (p.state === 'block' && !s.red) {
      f.stats.blocked++;
      if (p.t <= f.level.perfect && p.freshBlock) {
        f.stats.perfect++; p.heat = Math.min(D.PLAYER.heatMax, p.heat + 1); ev(f, 'perfect');
        if (c.hotblock) f.shots.push({ kind: 'flame', x: p.x + p.dir * 170, dir: p.dir, t: 0, dmg: c.hotblock.dmg });
        if (from.shot) f.shots.push({ kind: from.shot.kind, x: p.x + p.dir * 120, dir: p.dir, t: 0, dmg: 26, back: true });
        else { stun(f, 1.15); stagger(f, D.STAGGER.perfect * r.d.poise); }
        return true;
      }
      p.st -= dmg * 1.5; p.regenWait = 0.5; p.hp -= dmg * 0.15;
      if (p.st > 0 && p.hp > 0) { ev(f, 'blocked'); p.vx = from.dir * 260; return true; }
      dmg *= 0.4; p.st = 0; ev(f, 'guardBreak');
    }
    p.hp -= dmg;
    f.stats.hitBy[id] = (f.stats.hitBy[id] || 0) + 1;
    ev(f, 'hitPlayer', { move: id, red: !!s.red, big: dmg > 20, dmg });
    if (p.hp <= 0) { p.hp = 0; setP(p, 'dead'); f.over = 'lose'; ev(f, 'dead', { who: 'p' }); return true; }
    if (c.fight) { p.regain = dmg * c.fight.share; p.regainT = c.fight.secs; }
    setP(p, 'hurt'); p.safe = 0.55; p.bufT = 0.12; p.vx = (from.shot ? from.dir : Math.sign(p.x - r.x) || 1) * 620; p.buf = null;
    return true;
  }

  /* What is about to hit him, and when: used by the simulator, the Moves page and the lessons. */
  function threat(f) {
    const p = f.p, r = f.r, hw = D.PLAYER.half;
    for (const q of f.foeShots) { if (q.spent) continue; const d = (p.x - q.x) * q.dir; if (d > -hw) return { id: q.id, s: q.s, left: Math.max(0, d - hw) / q.speed, shot: true }; }
    const s = r.move && r.move.strikes[r.si]; if (!s) return null;
    const d = Math.abs(p.x - r.x); let left = 0;
    if (r.state === 'wind') left = r.dur - r.t + (s.air || 0); else if (r.state === 'air') left = r.dur - r.t; else if (r.state !== 'act' || r.hit || s.shot) return null;
    if (s.travel > 900) left += Math.max(0, d - s.b - hw) / s.travel;
    if (s.shot) left += Math.max(0, d - 200 - hw) / s.shot.speed;
    return { id: r.strikeId, s, left };
  }

  /* ---------- player ---------- */
  function tryAction(f, a) {
    const p = f.p, P = D.PLAYER;
    if (a === 'dodge' && p.st > 4) {
      p.st -= p.s.dodgeCost; p.regenWait = P.regenDelay; setP(p, 'dodge'); p.safe = P.dodgeSafe; p.from = p.x;
      const to = Math.sign(f.r.x - p.x) || p.dir, gap = Math.abs(f.r.x - p.x);
      // With no direction held, roll the way that suits the move he is facing.
      const m = f.r.move && f.r.move.strikes[f.r.si];
      p.dd = p.wish || (m && m.best === 'through' ? to : -to); p.dist = p.s.dodgeDist;
      // Rolling towards a close rival carries you right under it and out the other side.
      if (p.dd === to && gap < f.r.d.min + 210) { p.dist = Math.max(p.dist, gap + f.r.d.min + 15); p.under = true; } else p.under = false;
      ev(f, 'dodge'); return true;
    }
    if (a === 'light' && p.st > 3) {
      p.st -= P.light.cost; p.regenWait = P.regenDelay; p.combo = p.state === 'light' ? (p.combo + 1) % 3 : 0; p.done = false;
      setP(p, 'light'); p.done = false; ev(f, 'swing', { n: p.combo }); return true;
    }
    if (a === 'heavy' && f.r.state === 'wobble' && inReach(f, p.s.reach + 170)) {
      f.stats.finishers++; f.r.dur = 9; p.safe = 1.4; setP(p, 'finish'); p.done = false; ev(f, 'finisher'); return true;
    }
    if (a === 'heavy' && p.st > 10) {
      p.after = p.state === 'light' && p.combo === 1; // Light, Light, Heavy
      p.st -= p.s.heavy.cost; p.regenWait = P.regenDelay; setP(p, 'heavy'); p.done = false; ev(f, 'heavy'); return true;
    }
    if (a === 'ranged' && p.s.ranged && p.heat >= D.RANGED[p.s.ranged].cost) {
      p.heat -= D.RANGED[p.s.ranged].cost; setP(p, 'ranged'); p.shot = 0; return true;
    }
    if (a === 'heal' && p.cans > 0 && p.hp < p.maxHp) {
      setP(p, 'heal'); p.done = false; ev(f, 'drink');
      // Rivals notice, and rush in to punish a drink taken at a bad time.
      if (f.r.state === 'idle') f.r.gap = Math.min(f.r.gap, 0.15);
      return true;
    }
    return false;
  }

  function hitZone(r) { return r.state === 'rec' && r.move && r.move.stuck ? r.move.stuck : r.d.half; }
  function inReach(f, reach) {
    const p = f.p, r = f.r, d = Math.abs(r.x - p.x), front = (p.x - r.x) * r.dir > 0;
    return d - (front ? hitZone(r) : r.d.half) <= reach;
  }

  function stepPlayer(f, inp) {
    const p = f.p, P = D.PLAYER, r = f.r, wish = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    p.wish = wish; p.t += DT; p.safe = Math.max(0, p.safe - DT);
    for (const k of ['light', 'heavy', 'dodge', 'ranged', 'heal']) if (inp[k] && !p.prev[k]) { p.buf = k; p.bufT = 0.22; }
    if (inp.block && !p.prev.block) { p.freshBlock = f.t - p.lastBlock > 0.45; p.wantBlock = true; }
    if (!inp.block && p.prev.block) p.lastBlock = f.t;
    p.prev = Object.assign({}, inp);
    if (p.state !== 'hurt' && (p.bufT -= DT) <= 0) p.buf = null; // a press while he is reeling is kept, never lost
    p.pay = Math.max(0, p.pay - DT); if (p.regain > 0 && (p.regainT -= DT) <= 0) p.regain = Math.max(0, p.regain - 40 * DT);
    p.regenWait -= DT;
    if (p.regenWait <= 0) p.st = Math.min(P.stamina, p.st + p.s.regen * DT * (p.state === 'block' ? 0.35 : 1));

    let v = 0, free = p.state === 'idle' || p.state === 'block';
    if (p.state === 'light') {
      const c = P.light.hits[p.combo], k = p.s.atkTime, w = c.wind * k, a = w + c.act;
      if (p.t < a && Math.abs(r.x - p.x) > r.d.min + 5) v = p.dir * 330;
      if (!p.done && p.t >= w) {
        if (inReach(f, p.s.reach)) { p.done = true; p.heat = Math.min(P.heatMax, p.heat + P.light.heat); hurtRival(f, c.dmg, p.x + p.dir * 200, { poise: p.combo === 2 ? D.STAGGER.combo : 1, combo: p.combo === 2 ? 'bite' : null }); }
        else if (p.t >= a) p.done = true;
      }
      if (p.t > a + 0.12 && (p.buf === 'light' || p.buf === 'heavy' || p.buf === 'dodge')) free = true;
      if (p.t > a + 0.16 && inp.block) free = true;
      if (p.t >= a + c.rec * k) { setP(p, 'idle'); free = true; }
    } else if (p.state === 'dodge') {
      const n = Math.min(1, p.t / P.dodgeTime), n0 = Math.min(1, (p.t - DT) / P.dodgeTime), e = u => 1 - (1 - u) * (1 - u);
      p.x = clampX(p.x + p.dd * p.dist * (e(n) - e(n0)));
      if (p.t >= P.dodgeTime + 0.05) { setP(p, 'idle'); free = true; }
    } else if (p.state === 'heavy') {
      const h = p.s.heavy, k = p.s.atkTime, w = h.wind * k * (p.after && f.chips.smash ? f.chips.smash.speed : 1), a = w + h.act; p.heavyAt = w;
      if (p.t >= w * 0.8 && p.t < a && Math.abs(r.x - p.x) > r.d.min + 5) v = p.dir * h.travel;
      if (!p.done && p.t >= w) {
        if (inReach(f, p.s.reach + h.reach)) { p.done = true; p.heat = Math.min(P.heatMax, p.heat + h.heat); hurtRival(f, h.dmg * (p.after && f.chips.smash ? f.chips.smash.boost : 1), p.x + p.dir * 200, { heavy: true, poise: h.poise * (p.after ? D.STAGGER.combo : 1), combo: p.after ? 'smash' : null }); }
        else if (p.t >= a) p.done = true;
      }
      if (p.t >= a + h.rec * k) { setP(p, 'idle'); free = true; }
    } else if (p.state === 'finish') { // the finisher: leap in, one huge hit, rival goes flying
      const gap = Math.abs(r.x - p.x), want = r.d.min + 20;
      if (p.t < 0.5 && gap > want) v = p.dir * Math.min(1500, (gap - want) / 0.1);
      if (!p.done && p.t >= 0.5) {
        p.done = true; hurtRival(f, r.maxHp * D.STAGGER.finisher, p.x + p.dir * 220, { finish: true, heavy: true });
        if (f.chips.feast) { p.hp = Math.min(p.maxHp, p.hp + f.chips.feast.heal); ev(f, 'healed', { n: f.chips.feast.heal }); }
        if (r.state === 'wobble') { r.poise = 0; r.hitDir = p.dir; setR(r, 'thrown', 0.75); }
      }
      if (p.t >= 0.95) { setP(p, 'idle'); free = true; }
    } else if (p.state === 'ranged') {
      const S = D.RANGED[p.s.ranged];
      if (p.shot < S.count && p.t >= S.wind + p.shot * S.gap) { p.shot++; f.shots.push({ kind: p.s.ranged, x: p.x + p.dir * 210, dir: p.dir, t: 0 }); ev(f, 'shoot', { kind: p.s.ranged }); }
      if (p.t >= S.wind + (S.count - 1) * S.gap + S.rec) { setP(p, 'idle'); free = true; }
    } else if (p.state === 'heal') {
      if (!p.done && p.t >= P.canTime * 0.8) { p.done = true; p.cans--; p.hp = Math.min(p.maxHp, p.hp + P.canHeal); ev(f, 'healed'); }
      if (p.t >= P.canTime) { setP(p, 'idle'); free = true; }
    } else if (p.state === 'hurt') {
      v = p.vx; p.vx *= 0.88;
      if (p.t > 0.42) { setP(p, 'idle'); free = true; }
    }
    if (free) {
      let acted = false;
      if (p.buf && tryAction(f, p.buf)) { p.buf = null; acted = true; }
      if (!acted) {
        if (inp.block) { if (p.state !== 'block') { const fr = p.wantBlock; setP(p, 'block'); if (!fr) p.freshBlock = false; p.wantBlock = false; } }
        else if (p.state === 'block' && p.t > 0.12) setP(p, 'idle');
        else if (p.state !== 'idle' && p.state !== 'block') setP(p, 'idle');
        p.dir = Math.sign(r.x - p.x) || p.dir;
        if (p.state === 'idle') { const back = wish && wish !== p.dir; v = wish * p.s.speed * (back ? 0.85 : 1); }
        else if (p.state === 'block') { v = p.vx || 0; p.vx = (p.vx || 0) * 0.85; }
      }
    }
    if (p.state !== 'dodge') p.x = clampX(p.x + v * DT);
    p.walk = p.state === 'idle' ? v : 0;
  }

  /* ---------- rival ---------- */
  function pickMove(f) {
    const r = f.r, rel = (f.p.x - r.x) * r.dir, d = Math.abs(rel), behind = rel < 0;
    const ok = r.d.moves.filter(m => (m.phase || 1) <= r.phase && !!m.behind === (behind && r.d.moves.some(q => q.behind)) && d >= m.from && d <= m.to && r.hp <= r.maxHp * (m.below || 1) && !(f.level.simple && m.below));
    let tot = 0; const w = ok.map(m => { const k = m.w * (m.id === r.last ? 0.45 : 1); tot += k; return k; });
    let u = f.rand() * tot;
    for (let i = 0; i < ok.length; i++) if ((u -= w[i]) <= 0) return ok[i];
    return null;
  }
  function beginStrike(f) {
    const r = f.r, s = r.move.strikes[r.si], fast = r.phase === 2 ? 0.88 : 1;
    const hold = r.si === 0 ? f.rand() * (f.level.simple ? 0 : r.move.hold || 0) : 0;
    r.hit = false; r.from = { dir: r.dir }; r.strikeId++; r.charge = 0; if (s.mark) r.mark = f.p.x;
    setR(r, 'wind', (s.wind * f.level.windup * fast + hold) * f.tune.windup);
    ev(f, 'wind', { move: r.move.id, red: !!s.red, charge: !!s.charge, si: r.si });
  }
  function endMove(f) { setR(f.r, 'rec', f.r.move.rec); }

  function stepRival(f) {
    const r = f.r, p = f.p, R = r.d; r.t += DT; r.walk = 0;
    if ((r.calm += DT) > D.STAGGER.wait && r.state !== 'wobble') r.poise = Math.max(0, r.poise - R.poise * D.STAGGER.drain * DT);
    const s = r.move && r.move.strikes[r.si];
    switch (r.state) {
      case 'idle': {
        const rel = p.x - r.x, d = Math.abs(rel), tail = R.moves.some(m => m.behind);
        r.gap -= DT;
        // The boss is slow to turn, so getting behind it is worth it.
        if (Math.sign(rel) !== r.dir && (!tail || r.t > 0.9)) r.dir = Math.sign(rel) || r.dir;
        const want = r.gap > 0 ? R.space : R.space * 0.6;
        const face = Math.sign(rel) === r.dir;
        if (face) { if (d > want + 60) r.walk = r.dir; else if (d < want - 90 && r.gap > 0) r.walk = -r.dir * 0.6; }
        r.x = clampX(r.x + r.walk * R.speed * DT);
        if (r.gap <= 0 && !f.over) { const m = pickMove(f); if (m) { r.move = m; r.last = m.id; r.si = 0; beginStrike(f); } }
        break;
      }
      case 'wind':
        if (r.t >= r.dur) {
          if (s.air) { r.x0 = r.x; r.x1 = clampX(p.x - r.dir * 60); setR(r, 'air', s.air); ev(f, 'leap'); }
          else {
            setR(r, 'act', s.act); ev(f, 'strike', { move: r.move.id, si: r.si });
            if (s.shot) f.foeShots.push({ id: r.strikeId, move: r.move.id, s, kind: s.shot.kind, speed: s.shot.speed, x: r.x + r.dir * 200, dir: r.dir, t: 0 });
          }
        }
        break;
      case 'air': {
        const n = Math.min(1, r.t / r.dur); r.x = r.x0 + (r.x1 - r.x0) * n; r.airH = Math.sin(Math.PI * n) * 330;
        if (n >= 1) { r.airH = 0; setR(r, 'act', s.act); ev(f, 'strike', { move: r.move.id }); }
        break;
      }
      case 'act': {
        r.hitDir = r.dir;
        if (s.travel && (!r.hit || (s.act > 0.5 && r.from.seen))) { // a dodged charge keeps thundering on
          const rel = (p.x - r.x) * r.dir;
          if (s.act > 0.5 || rel > R.min) { // charges keep going, short lunges stop at the player
            const nx = r.x + r.dir * s.travel * DT; r.x = clampX(nx);
            if (nx !== r.x && s.act > 0.5) { ev(f, 'crash'); stun(f, 1.9, 'crash'); stagger(f, D.STAGGER.crash * R.poise); break; }
          }
        }
        const rel = (p.x - r.x) * r.dir, hw = D.PLAYER.half;
        const near = s.shot ? false : s.mark ? Math.abs(p.x - r.mark) <= s.b + hw * 0.5 : rel + hw >= s.a && rel - hw <= s.b;
        r.from.dir = r.dir; if (!r.hit && near) r.hit = strikePlayer(f, s, r.move.id, r.from);
        else if (!r.hit && !r.from.seen && !near && p.state === 'dodge' && p.safe > 0 && r.t < 0.05 && (s.mark ? Math.abs(p.from - r.mark) <= s.b + hw * 0.5 : Math.abs(p.from - r.x) < s.b + hw + (s.travel || 0) * s.act)) strikePlayer(f, s, r.move.id, r.from); // a roll that carries him clear still counts
        if (r.state !== 'act') break;
        if (r.t >= r.dur) {
          const m = r.move;
          if (r.si + 1 < m.strikes.length && f.rand() >= (m.stopEarly || 0)) { r.si++; beginStrike(f); }
          else if (m.then && !f.level.simple && f.rand() < m.then.chance) { r.move = R.moves.find(q => q.id === m.then.move); r.si = 0; r.last = r.move.id; beginStrike(f); }
          else endMove(f);
        }
        break;
      }
      case 'rec':
        if (r.t >= r.dur) { r.move = null; setR(r, 'idle'); rest(f); }
        break;
      case 'thrown': {
        const n = Math.min(1, r.t / r.dur), small = !R.boss; if (small) { r.x = clampX(r.x + r.hitDir * 420 * DT / r.dur); r.airH = Math.sin(Math.PI * n) * 210; }
        if (n >= 1) { r.airH = 0; ev(f, 'landed'); stun(f, 0.5, 'landed'); }
        break;
      }
      case 'wobble':
        if (r.t >= r.dur) { r.poise = 0; setR(r, 'idle'); rest(f); }
        break;
      case 'stun': case 'roar':
        if (r.t >= r.dur) { setR(r, 'idle'); rest(f); }
        break;
    }
  }
  function rest(f) {
    const g = f.r.d.gap; f.r.gap = (g[0] + f.rand() * (g[1] - g[0])) * f.level.rest * f.tune.rest * (f.r.phase === 2 ? 0.75 : 1);
  }

  function separate(f) {
    const p = f.p, r = f.r;
    if (p.state === 'dodge' || p.state === 'finish' || r.state === 'air' || r.state === 'dead' || p.state === 'dead') return;
    if (r.state === 'act' && r.move.strikes[r.si].travel > 900) return;
    const d = p.x - r.x, m = r.d.min;
    if (Math.abs(d) >= m) return;
    const side = Math.sign(d) || -r.dir, push = Math.min(m - Math.abs(d), 1100 * DT), nx = clampX(p.x + side * push);
    if (nx === p.x) r.x = clampX(r.x - side * push); else p.x = nx;
  }

  function step(f, inp) {
    f.t += DT;
    if (!f.over) stepPlayer(f, inp || {}); else { f.p.t += DT; f.p.walk = 0; }
    stepRival(f);
    for (const s of f.shots) {
      const S = D.RANGED[s.kind] || { speed: 1150, poise: 1.5, dmg: s.dmg }; s.x += s.dir * S.speed * DT; s.t += DT; // flames and knocked-back shots carry their own damage
      if (!s.gone && Math.abs(s.x - f.r.x) < f.r.d.half * 0.8) { s.gone = true; ev(f, 'burst', { x: s.x, kind: s.kind }); if (!f.over) hurtRival(f, S.dmg, s.x, { plain: true, poise: S.poise }); }
      if (s.x < 0 || s.x > D.ARENA) s.gone = true;
    }
    f.shots = f.shots.filter(s => !s.gone);
    for (const q of f.foeShots) {
      q.x += q.dir * q.speed * DT; q.t += DT;
      if (!f.over && !q.spent && Math.abs(q.x - f.p.x) < D.PLAYER.half + (f.p.state === 'dodge' && f.p.safe > 0 ? 170 : 0) && strikePlayer(f, q.s, q.move, q.from || (q.from = { dir: q.dir, shot: q }))) { q.gone = true; if (f.p.state === 'dodge') q.gone = false, q.id = -1, q.spent = true; else ev(f, 'burst', { x: q.x, kind: q.kind }); }
      if (q.x < 0 || q.x > D.ARENA) q.gone = true;
    }
    f.foeShots = f.foeShots.filter(q => !q.gone);
    if (!f.over) separate(f);
    if (!f.over && f.t >= D.TIME_LIMIT) {
      const win = f.p.hp / f.p.maxHp >= f.r.hp / f.r.maxHp;
      f.over = win ? 'win' : 'lose'; if (win) setR(f.r, 'dead'); else setP(f.p, 'dead');
      ev(f, 'dead', { who: win ? 'r' : 'p' });
    }
  }

  /* Make a rival use one move right now (for the demos on the Moves page). */
  function force(f, id) { const r = f.r; r.move = r.d.moves.find(m => m.id === id); r.si = 0; r.airH = 0; beginStrike(f); }

  const C = { DT, rng, buildStats, createFight, step, force, threat };
  root.SSCore = C;
  if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
