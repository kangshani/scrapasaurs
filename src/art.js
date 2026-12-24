/* Robots are jointed paper puppets: each part has a shape and a pivot, and a
   pose is just a list of angles. The fighter eases from pose to pose, which is
   what makes the wind-ups readable. All robots are drawn facing right with
   their feet at y = 0. */
(function (root) {
  const D = root.SSData, INK = '#23272E';
  const PAL = {
    rex:   { A: '#1F8A8C', B: '#14686A', L: '#7CCBC9', Y: '#F2B632', S: '#8C959C', G: '#5F6870', W: '#FFF6DC', E: '#FFE27A', R: '#D2452F', K: INK },
    trike: { A: '#D2452F', B: '#A4301F', L: '#F19A83', Y: '#F2B632', S: '#8C959C', G: '#5F6870', W: '#FFF6DC', E: '#FFE27A', R: '#D2452F', K: INK },
    spino: { A: '#7C5BB0', B: '#5B3F8C', L: '#C3ABEA', Y: '#9BC53D', S: '#8C959C', G: '#5F6870', W: '#FFF6DC', E: '#FFE27A', R: '#D2452F', K: INK },
    boss:  { A: '#C75B24', B: '#8E3B14', L: '#F0A377', Y: '#F2B632', S: '#77828A', G: '#4C555D', W: '#FFF6DC', E: '#FFE27A', R: '#D2452F', K: INK },
  };
  const c = (x, y, r) => [x, y, r];

  /* ---- shared pieces ---- */
  const SKULL = [
    ['M34 -306 Q38 -322 58 -324 L118 -322 L132 -302 L184 -294 Q196 -290 194 -274 L190 -254 L74 -250 L42 -258Z', 'A'],
    ['M56 -312 L112 -311', null, 7, 'L'],
    ['M96 -252 l8 18 l9 -18 l9 18 l9 -18 l9 18 l9 -18 l9 18 l9 -18 l8 18 l8 -19', 'W', 3],
    ['M74 -314 h42 l-6 14 h-34z', 'Y', 4], [c(96, -286, 15), 'E', 5, 'K', 'eye'], [c(100, -285, 6), 'K', 0],
    ['M166 -280 h12', null, 6], [c(58, -262, 11), 'S'], ['M52 -262 h12', null, 3]];
  const JAW = [
    ['M56 -252 L64 -224 L156 -210 L172 -224 L168 -238Z', 'B'],
    ['M88 -240 l9 -15 l9 16 l10 -14 l9 16 l10 -13 l9 15 l9 -12 l8 14z', 'W', 3]];

  function rexParts(o) {
    const arm = {
      drill: [['M66 -168 L104 -156 L98 -138 L62 -146Z', 'S'], ['M96 -176 L110 -178 L118 -122 L102 -120Z', 'G'], ['M112 -178 L186 -152 L118 -122Z', 'Y'], ['M130 -170 l2 40 M150 -163 l2 26', null, 4]],
      saw: [['M66 -168 L104 -156 L98 -138 L62 -146Z', 'S'], ['M128 -184 l9 10 l14 -3 l2 14 l12 8 l-8 12 l4 14 l-14 4 l-7 12 l-13 -6 l-14 5 l-4 -14 l-12 -8 l8 -12 l-4 -14 l14 -4z', 'S', 4], [c(130, -148, 10), 'R', 4]],
    }[o.arms] || [['M66 -168 L104 -156 L98 -138 L62 -146Z', 'S'], ['M98 -162 L134 -172 L138 -160 L116 -150 L138 -138 L132 -126 L98 -136Z', 'Y']];
    const spring = o.legs === 'spring';
    const leg = k => spring
      ? [['M-52 -92 L-24 -70 L-20 -58 H8 L10 -72 L6 -92Z', k], ['M-26 -58 L14 -52 L-26 -46 L14 -40 L-26 -34 L14 -28', null, 7, 'Y']]
      : [['M-52 -92 L-20 -64 L-34 -24 L-2 -24 L14 -60 L6 -92Z', k]];
    const back = o.core === 'tank' ? [['M-78 -214 Q-112 -214 -112 -184 V-150 Q-112 -122 -78 -122 H-58 V-214Z', 'R'], ['M-104 -168 H-60', null, 5, 'W']]
      : o.core === 'turbo' ? [['M-96 -232 L-60 -214 L-66 -186 L-108 -196Z', 'Y'], ['M-120 -240 L-96 -232 L-108 -196 L-128 -200Z', 'G']] : [];
    const sail = o.sail ? [['M-66 -196 L-74 -240 L-46 -232 L-40 -282 L-10 -256 L4 -300 L26 -262 L52 -280 L60 -214Z', 'Y'], ['M-50 -200 L-46 -232 M-14 -206 L-10 -256 M24 -212 L26 -262', null, 4]] : [];
    return [
      { n: 'tail3', p: 'tail2', v: [-146, -122], s: [['M-196 -128 L-150 -140 L-140 -104 L-186 -106Z', 'S']] },
      { n: 'tail2', p: 'tail1', v: [-100, -134], s: [['M-152 -146 L-106 -162 L-92 -108 L-140 -100Z', 'Y']] },
      { n: 'tail1', p: 'body', v: [-46, -144], s: [['M-110 -170 L-52 -188 L-40 -104 L-94 -102Z', 'S']] },
      { n: 'legF', v: [48, -100], s: [['M30 -106 L68 -96 L56 -50 L70 -22 L36 -22 L22 -54Z', 'G'], ['M28 -24 H92 L104 0 H24Z', 'G']] },
      { n: 'body', v: [0, -105], s: [...sail, ...back, ['M-62 -236 h20 v46 h-20z', 'G'], ['M-68 -244 h32 v12 h-32z', 'S'],
        ['M-70 -186 Q-66 -208 -40 -210 L56 -222 Q84 -222 86 -196 L78 -110 Q74 -84 46 -82 L-32 -80 Q-60 -82 -64 -104Z', 'A'],
        ['M-64 -120 L78 -124 L74 -100 Q68 -84 46 -82 L-32 -80 Q-60 -82 -64 -104Z', 'B', 0], ['M-52 -194 L48 -206', null, 7, 'L'],
        ['M6 -186 L66 -192 L62 -140 L10 -138Z', 'Y'], [c(37, -164, 16), 'W'], ['M37 -164 L46 -173', null, 5, 'R']] },
      { n: 'neck', p: 'body', v: [60, -204], s: [['M46 -216 L88 -226 L96 -204 L54 -194Z', 'G'], ['M52 -236 L98 -246 L104 -224 L58 -214Z', 'S']] },
      { n: 'jaw', p: 'head', v: [58, -258], s: JAW },
      { n: 'head', p: 'neck', v: [62, -244], s: o.ranged === 'fire' ? [...SKULL, ['M34 -300 L6 -318 L2 -296 L36 -282Z', 'R'], ['M36 -276 L10 -284 L8 -264 L42 -262Z', 'R'], ['M140 -292 l34 5 l-4 12 l-32 -6z', 'R', 4]] : SKULL },
      { n: 'arm', p: 'body', v: [68, -157], s: arm },
      { n: 'legN', v: [-18, -102], s: [...leg('S'), [c(-18, -102, 40), 'Y'], [c(-18, -102, 17), 'S'], ['M-26 -102 h16 M-18 -110 v16', null, 4], ['M-48 -28 H22 L40 0 H-54Z', 'S'], ['M4 0 l6 -14 M20 0 l4 -14', null, 4]] },
    ];
  }
  const trikeParts = o => [
    { n: 'tail1', p: 'body', v: [-124, -98], s: [['M-196 -76 L-128 -124 L-118 -74Z', 'S']] },
    { n: 'legFB', v: [-73, -72], s: [['M-92 -70 h38 v48 h-38z', 'G'], ['M-98 -24 h52 l6 24 h-64z', 'G']] },
    { n: 'legFF', v: [35, -72], s: [['M16 -70 h38 v48 h-38z', 'G'], ['M10 -24 h52 l6 24 h-64z', 'G']] },
    { n: 'body', v: [-90, -70], s: [['M-70 -178 v-24 h18 v24 M-36 -178 v-34 h18 v34', 'G'],
      ...(o.ranged === 'fire' ? [['M-8 -216 h64 l12 10 v18 l-12 10 h-64z', 'R'], ['M18 -178 v-10', null, 9]] : []),
      ...(o.core === 'tank' ? [['M-120 -176 Q-122 -214 -92 -214 H-78 V-176Z', 'Y']] : []),
      ['M-136 -130 Q-128 -170 -86 -176 L20 -178 Q66 -176 72 -136 L68 -76 Q62 -54 38 -52 L-104 -52 Q-134 -56 -138 -82Z', 'A'],
      ['M-138 -92 L70 -92 L66 -70 Q58 -54 38 -52 L-104 -52 Q-134 -56 -138 -82Z', 'B', 0], ['M-104 -158 L-8 -161', null, 7, 'L'],
      ['M-96 -140 h64 v36 h-64z', 'S'], ['M-86 -130 h44 M-86 -115 h44', null, 4]] },
    { n: 'legNB', v: [-103, -68], s: [['M-124 -66 h42 v44 h-42z', 'S'], ['M-130 -26 h56 l6 26 h-68z', 'Y']] },
    { n: 'legNF', v: [7, -68], s: [['M-14 -66 h42 v44 h-42z', 'S'], ['M-20 -26 h56 l6 26 h-68z', 'Y']] },
    { n: 'head', p: 'body', v: [60, -140], s: [['M46 -92 L18 -116 L30 -138 L6 -160 L28 -178 L18 -206 L48 -212 L54 -238 L82 -226 L106 -238 L114 -206 L128 -120 L100 -78Z', 'Y'],
      [c(70, -160, 42), 'S'], [c(70, -160, 24), 'G', 4], ['M92 -176 L188 -236 L112 -146Z', 'W'], ['M118 -192 l10 20 M140 -206 l8 18', null, 3],
      ['M66 -138 Q76 -168 112 -166 L150 -142 L176 -112 L168 -76 L104 -70 Q72 -76 66 -104Z', 'A'], ['M136 -148 L166 -190 L164 -128Z', 'W'],
      ['M150 -114 L180 -110 L176 -80 L160 -58 L138 -78Z', 'S'], ['M84 -148 L122 -134 L118 -124 L80 -134Z', 'K', 3],
      [c(106, -116, 14), 'E', 5, 'K', 'eye'], [c(111, -115, 6), 'K', 0]] },
  ];
  /* First boss: brachiosaurus body, crane-boom neck, T. rex head. */
  const bossParts = () => {
    const leg = (n, x, k, f) => ({ n, v: [x, -170], s: [[`M${x - 34} -190 h68 v150 h-68z`, k], [`M${x - 34} -120 h68 M${x - 34} -96 h68`, null, 4], [`M${x - 46} -44 h92 l10 44 h-112z`, f]] });
    const hd = [150 - 58 * 1.3, -655 + 254 * 1.3, 1.3];
    return [
      { n: 'tail4', p: 'tail3', v: [-476, -196], s: [['M-560 -190 L-478 -216 L-472 -178Z', 'Y']] },
      { n: 'tail3', p: 'tail2', v: [-398, -212], s: [['M-478 -222 L-396 -244 L-386 -184 L-472 -176Z', 'S']] },
      { n: 'tail2', p: 'tail1', v: [-306, -230], s: [['M-396 -252 L-304 -282 L-290 -186 L-386 -178Z', 'A']] },
      { n: 'tail1', p: 'body', v: [-200, -244], s: [['M-304 -290 L-196 -326 L-180 -176 L-288 -178Z', 'S']] },
      leg('legFB', -90, 'G', 'G'), leg('legFF', 176, 'G', 'G'),
      { n: 'body', v: [-140, -170], s: [['M-130 -400 h34 v60 h-34z M-70 -424 h34 v80 h-34z', 'G'], ['M-138 -412 h50 v16 h-50z M-78 -436 h50 v16 h-50z', 'S'],
        ['M-226 -300 Q-214 -356 -150 -362 L120 -366 Q206 -360 220 -296 L214 -190 Q204 -140 150 -138 L-150 -136 Q-212 -140 -222 -196Z', 'A'],
        ['M-224 -218 L217 -222 L213 -186 Q202 -140 150 -138 L-150 -136 Q-212 -140 -222 -192Z', 'B', 0], ['M-170 -338 L60 -343', null, 9, 'L'],
        ['M-150 -304 h120 v72 h-120z', 'S'], ['M-134 -286 h88 M-134 -268 h88 M-134 -250 h88', null, 5], [c(56, -258, 44), 'K', 6, 'Y', 'core'], ['M26 -258 h60 M56 -288 v60', null, 7, 'Y']] },
      { n: 'neck2', p: 'neck1', v: [150, -495], s: [['M132 -660 L168 -660 L174 -486 L126 -486Z', 'Y'], ['M130 -520 L170 -560 M170 -520 L130 -560 M131 -575 L168 -612 M168 -575 L132 -612', null, 5]] },
      { n: 'neck1', p: 'body', v: [150, -305], s: [['M124 -505 L176 -505 L190 -290 L110 -290Z', 'Y'], ['M118 -330 L184 -385 M184 -330 L118 -385 M120 -400 L180 -450 M180 -400 L120 -450', null, 6], [c(150, -495, 20), 'S'], [c(150, -305, 38), 'S'], [c(150, -305, 15), 'G']] },
      { n: 'jaw', p: 'head', v: [150, -650], o: hd, s: JAW },
      { n: 'head', p: 'neck2', v: [150, -655], o: hd, s: SKULL.map(x => x[0][0] === 'M' && x[1] === 'A' ? [x[0], 'S'] : x) },
      leg('legNB', -140, 'S', 'Y'), leg('legNF', 124, 'S', 'Y'),
    ];
  };

  function make(art, equip) {
    equip = equip || {};
    const parts = art === 'trike' ? trikeParts(equip) : art === 'boss' ? bossParts() : rexParts(Object.assign({}, equip, art === 'spino' ? { arms: 'saw', sail: true } : {}));
    const by = {};
    for (const q of parts) {
      by[q.n] = q;
      q.s = q.s.map(([d, fill, lw, stroke, tag]) => {
        let path; if (Array.isArray(d)) { path = new Path2D(); path.arc(d[0], d[1], d[2], 0, 7); } else path = new Path2D(d);
        return { path, fill, lw: lw === undefined ? 5 : lw, stroke: stroke || 'K', tag };
      });
    }
    return { art, parts, by, pal: PAL[art], cur: {}, h: { boss: 700, trike: 245 }[art] || 325 };
  }

  const RAD = Math.PI / 180;
  const chain = (g, q, pose) => {
    if (q.p) chain(g, g.by[q.p], pose);
    const a = pose[q.n] || 0; if (!a) return;
    ctx.translate(q.v[0], q.v[1]); ctx.rotate(a * RAD); ctx.translate(-q.v[0], -q.v[1]);
  };
  let ctx;

  /* opts: flash (0-1 white), eye (colour), core (colour), only (one part name) */
  function draw(context, g, opts) {
    ctx = context; opts = opts || {}; const pose = g.cur;
    ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
    if (!opts.only) { ctx.translate(pose.x || 0, pose.y || 0); if (pose.r) { const py = g.art === 'boss' ? -170 : -130; ctx.translate(0, py); ctx.rotate(pose.r * RAD); ctx.translate(0, -py); } }
    for (const q of g.parts) {
      if (opts.only && q.n !== opts.only) continue;
      ctx.save();
      if (!opts.only) chain(g, q, pose);
      if (q.o) { ctx.translate(q.o[0], q.o[1]); ctx.scale(q.o[2], q.o[2]); }
      for (const s of q.s) {
        if (s.fill) { ctx.fillStyle = opts.flash ? '#FFFFFF' : opts.dark ? '#3B444B' : s.tag === 'eye' && opts.eye ? opts.eye : s.tag === 'core' && opts.core ? opts.core : g.pal[s.fill]; ctx.fill(s.path); }
        if (s.lw) { ctx.lineWidth = s.lw; ctx.strokeStyle = opts.dark ? '#2B3238' : g.pal[s.stroke]; ctx.stroke(s.path); }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  /* ---- poses ---- */
  const S = Math.sin;
  function idlePose(g, t, walk) {
    const w = walk ? S(t * 11 * Math.min(1.3, Math.abs(walk) + 0.3)) : 0, b = S(t * 2.6);
    if (g.art === 'boss') { const v = walk ? S(t * 4.5) : 0; return { body: b * 0.5, neck1: 24 + b * 2, neck2: 16 + b * 2, head: -40 - b * 3, jaw: 3 + b * 2, tail1: b * 3, tail2: b * 4, tail3: b * 4, tail4: b * 5, legNB: v * 11, legNF: -v * 11, legFB: -v * 11, legFF: v * 11, y: walk ? -Math.abs(v) * 5 : 0 }; }
    if (g.art === 'trike') return { body: b * 0.8, head: b * 2, tail1: b * 5, legNB: w * 24, legNF: -w * 24, legFB: -w * 24, legFF: w * 24, y: walk ? -Math.abs(w) * 6 : 0 };
    return { body: b * 1.2 + (walk ? 4 : 0), neck: b, head: b * 1.5, jaw: 2 + b * 2, arm: b * 6, tail1: b * 3, tail2: b * 4, tail3: b * 5, legN: w * 28, legF: -w * 28, y: walk ? -Math.abs(w) * 9 : 0 };
  }
  const RIVAL_POSES = {
    // trike
    jab:    [{ head: 22, body: 3, x: -34, tail1: 14 }, { head: -4, body: -2, x: 66, legNB: 24, legNF: -20 }],
    flip:   [{ head: 46, body: 9, x: -14, y: 6, tail1: 30 }, { head: -46, body: -13, x: 40, tail1: -10 }],
    charge: [t => ({ head: 14, body: -9, x: -46, legNF: -26 + S(t * 15) * 26, tail1: -14 }), t => ({ head: 26, body: 3, x: 20, legNB: S(t * 34) * 34, legNF: -S(t * 34) * 34, legFB: -S(t * 34) * 34, legFF: S(t * 34) * 34 })],
    toss:   [{ head: -26, body: -6, x: -30, tail1: -8 }, { head: 34, body: 6, x: 44, tail1: 20 }],
    quake:  [{ body: -26, head: -4, legNF: -44, legFF: -38, x: -6, tail1: -20 }, { body: 5, head: 14, y: 5 }],
    steam:  [t => ({ head: 16 + S(t * 50) * 2, body: S(t * 44) * 1.6, y: 7, r: S(t * 38) * 1.2, tail1: 24 }), { head: -26, body: -5, y: -14, tail1: -16 }],
    // spino
    flurry: [{ arm: -112, body: -9, x: -24, neck: 6 }, { arm: 52, body: 14, x: 58, legN: -14, legF: 12 }],
    saw:    [{ arm: -165, body: -18, neck: 8, head: 6, x: -36, legF: -12 }, { arm: 46, body: 20, x: 46, legN: -18 }],
    sharpen: [t => ({ arm: 20 + S(t * 42) * 14, neck: 20, head: 26, body: 10, y: 6, tail1: -14 }), { body: 26, neck: 12, head: -10, arm: 60, x: 40, jaw: 20, legN: -30, legF: 28 }],
    double: [{ body: -8, head: -16, jaw: 28, x: -26, arm: -30 }, { body: 14, neck: 8, head: 4, jaw: -4, x: 64, legN: -18, legF: 16 }],
    late:   [{ body: -20, neck: -16, head: -22, jaw: 36, x: -48, arm: -70, tail1: -12 }, { body: 18, neck: 12, head: 6, jaw: -4, x: 76, legN: -22, legF: 18 }],
    pounce: [{ body: 24, neck: -14, head: -14, x: -24, y: 4, legN: 10, legF: -10, arm: -40, tail1: 22, tail2: 14 }, { body: 10, head: 14, y: 14, jaw: 20, legN: 16, legF: -16 }],
    // boss
    slam:   [{ body: -4, neck1: -14, neck2: -16, head: 0, jaw: 24, legNF: -6 }, { body: 4, neck1: 118, neck2: 22, head: -108, jaw: -2 }],
    bite:   [{ body: -2, neck1: -34, neck2: 56, head: -8, jaw: 34, x: -20 }, { body: 3, neck1: 80, neck2: 18, head: -68, jaw: -2, x: 30 }],
    snap:   [{ body: -2, neck1: -34, neck2: 56, head: -8, jaw: 34, x: -20 }, { body: 3, neck1: 80, neck2: 18, head: -68, jaw: -2, x: 30 }],
    drop:   [t => ({ neck1: S(t * 7) * 13, neck2: S(t * 7 - 0.6) * 10, head: -34, jaw: 10, body: S(t * 7) }), { neck1: 6, neck2: 8, head: -44, jaw: 40, body: -3 }],
    boiler: [t => ({ neck1: 52, neck2: 44, head: -70, jaw: 4, r: S(t * 42) * 0.8, y: 8 + S(t * 36) * 2, tail1: -10 }), { neck1: -4, neck2: 0, head: -30, jaw: 42, body: -6, y: -10 }],
    stomp:  [{ body: -15, neck1: 8, neck2: 10, head: -22, jaw: 18, legNF: -34, legFF: -30 }, { body: 4, neck1: 40, neck2: 16, head: -46, y: 6 }],
    tail:   [{ tail1: 24, tail2: 20, tail3: 18, tail4: 16, neck1: 10, head: -26, body: 3 }, { tail1: -13, tail2: -8, tail3: -4, tail4: 6, body: -3, neck1: 30, head: -40, neck2: 16 }],
    fire:   [t => ({ neck1: 58 + S(t * 40) * 1.5, neck2: 26, head: -80, jaw: 6, body: -2 }), t => ({ neck1: 76, neck2: 20, head: -88 + S(t * 22) * 3, jaw: 34, body: 2 })],
  };
  function poseFor(g, who, f, t) {
    const o = who === 'p' ? f.p : f.r;
    let q, k = 13;
    if (who === 'p') {
      q = idlePose(g, t, o.walk ? o.walk / 330 : 0);
      const tr = g.art === 'trike';
      if (o.state === 'light') {
        const c = D.PLAYER.light.hits[o.combo], w = c.wind * o.s.atkTime, on = o.t >= w * 0.75; k = on ? 45 : 32;
        q = tr ? (on ? [{ head: -6, x: 60 }, { head: -30, x: 44, body: -6 }, { head: 12, x: 80, body: 4 }] : [{ head: 18, x: -16 }, { head: 28, x: -8 }, { head: -20, x: -26, body: -8 }])[o.combo]
          : (on ? [{ body: 14, neck: 10, head: 4, jaw: -4, x: 58, arm: 10 }, { body: 10, arm: 34, x: 48, head: -4 }, { body: 18, neck: 12, head: 8, jaw: -4, x: 74, arm: -20 }] : [{ body: -7, head: -14, jaw: 30, x: -14 }, { body: -4, arm: -80, x: -6 }, { body: -12, neck: -8, head: -12, jaw: 32, x: -22 }])[o.combo];
        if (o.t > w + c.act + 0.14) k = 14;
      } else if (o.state === 'heavy') { // big lean back, then the whole body slams forward
        const h = o.s.heavy, w = h.wind * o.s.atkTime, u = S(t * 60) * 2, run = S(t * 34) * 34;
        if (o.t < w * 0.8) { k = 13; q = tr ? { head: -30, body: -13, x: -52 + u, legNF: -26, tail1: -14 } : { body: -30, neck: -18, head: -22, jaw: 36, x: -62 + u, arm: -120, tail1: -18, tail2: -10, legF: -14 }; }
        else if (o.t < w + h.act + 0.22) { k = 46; q = tr ? { head: 24, body: 5, x: 50, legNB: run, legNF: -run, legFB: -run, legFF: run } : { body: 34, neck: 18, head: 12, jaw: -4, x: 108, y: 8, arm: 50, legN: -26, legF: 22, tail1: 26, tail2: 16 }; }
        else { k = 7; q = tr ? { head: 26, body: 4, x: 16, y: 4 } : { body: 16, neck: 10, head: 14, jaw: 14, x: 30, y: 8, arm: 20 }; }
      } else if (o.state === 'block') q = tr ? { head: 14, body: 2, x: -8, y: 6 } : { body: 6, neck: 10, head: 14, jaw: -4, arm: -58, x: -12, y: 10, legN: 10, legF: -8 };
      else if (o.state === 'ranged') { const on = o.t >= D.RANGED[o.s.ranged].wind; q = tr ? (on ? { head: -16, x: -14, body: -3 } : { head: 22, x: -10 }) : (on ? { body: 6, head: -4, jaw: 36, x: -8 } : { body: -12, neck: -8, head: -14, jaw: 26, x: -18 }); if (on) k = 30; }
      else if (o.state === 'finish') { // leap up, then come crashing down
        const u = Math.min(1, o.t / 0.5); k = o.t < 0.42 ? 20 : 50;
        q = o.t < 0.42 ? (tr ? { head: -34, body: -16 } : { body: -36, neck: -20, head: -22, jaw: 38, arm: -120, legN: 26, legF: -20 }) : (tr ? { head: 30, body: 8, x: 70 } : { body: 42, neck: 20, head: 14, jaw: -4, x: 96, arm: 60, tail1: 30, tail2: 20 });
        q.y = -S(Math.PI * Math.min(1, u)) * 190; if (o.t < 0.5) k = 45;
      }
      else if (o.state === 'heal') q = tr ? { head: -34, body: -4 } : { body: -8, neck: -14, head: -36, jaw: 26, arm: -96 };
      else if (o.state === 'hurt') { q = { body: -14, neck: -10, head: -16, jaw: 20, x: -14, arm: -40 }; k = 30; }
    } else {
      const m = o.move && RIVAL_POSES[o.move.id], get = i => typeof m[i] === 'function' ? m[i](t) : m[i];
      q = idlePose(g, t, o.walk || 0);
      if (m && o.state === 'wind') { q = Object.assign({}, get(0)); k = 9; const u = o.t / o.dur; if (u > 0.45) q.x = (q.x || 0) + S(t * 55) * 2.5 * u; }
      else if (o.state === 'air') { q = { body: -16, head: 8, jaw: 34, legN: -30, legF: 30, arm: -60 }; k = 16; }
      else if (m && o.state === 'act') { q = get(1); k = 36; }
      else if (m && o.state === 'rec') { if (o.move.stuck ? o.t < o.dur - 0.35 : o.t < 0.28) { q = get(1); if (o.move.stuck) q = Object.assign({}, q, { neck1: q.neck1 + S(t * 26) * 1.6 }); } k = 9; }
      else if (o.state === 'thrown') { q = g.art === 'boss' ? { body: -9, neck1: -40, neck2: -30, head: -30, jaw: 36, legNF: -26, legFF: -24 } : { r: -26, head: -24, neck: -10, jaw: 30, arm: -80, legN: -30, legF: 24, legNF: -30, legNB: 20 }; k = 30; }
      else if (o.state === 'stun' || o.state === 'wobble') { const w = S(t * 9); q = g.art === 'boss' ? { body: 3, neck1: 70 + w * 5, neck2: 34 + w * 5, head: -58 + w * 6, jaw: 22, tail1: -8 } : { body: 7, head: 20 + w * 9, neck: 12 + w * 4, jaw: 24, r: w * 2.5, arm: 30, y: 6, tail1: -14 }; k = 11; }
      else if (o.state === 'roar') q = { neck1: 2, neck2: 6, head: -34 + S(t * 46) * 3, jaw: 40, body: -7, tail1: 18, tail2: 12 };
    }
    return [q, k];
  }
  const KEYS = ['r', 'x', 'y'];
  function animate(g, target, k, dt) {
    const a = 1 - Math.exp(-k * dt);
    for (const q of g.parts) ease(g.cur, target, q.n, a);
    for (const n of KEYS) ease(g.cur, target, n, a);
  }
  function ease(cur, t, n, a) { const v = cur[n] || 0; cur[n] = v + ((t[n] || 0) - v) * a; }

  root.SSArt = { make, draw, idlePose, poseFor, animate, INK };
})(window);
