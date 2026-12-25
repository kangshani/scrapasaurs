/* The new bosses: a wrecking-ball ankylosaur, a jet pterosaur and a
   three-headed T. rex, with their poses, plus new poses for the first three.
   It teaches SSArt the extra robots; src/art.js itself is not changed. */
(function (root) {
  const Art = root.SSArt, INK = Art.INK, S = Math.sin, c = (x, y, r) => [x, y, r];
  const make0 = Art.make, idle0 = Art.idlePose, pose0 = Art.poseFor, base = make0('rex'), skull = base.by.head.s, jaw = base.by.jaw.s;
  const G = { S: '#8C959C', G: '#5F6870', W: '#FFF6DC', E: '#FFE27A', R: '#D2452F', K: INK };
  const PAL = {
    bill: Object.assign({}, G, { A: '#E9A92F', B: '#B87D18', L: '#FFE19A', Y: '#3F4A52', S: '#9AA3A9' }),
    jet:  Object.assign({}, G, { A: '#2F7FD0', B: '#1F5A9A', L: '#A8D4FF', Y: '#F2B632', W: '#F4F8FA' }),
    tri:  Object.assign({}, G, { A: '#4A5078', B: '#30345A', L: '#8F97CC', Y: '#E3B23C', S: '#79819A', G: '#4B5168' }),
  };
  const PARTS = {
    /* Wrecking Bill: low, armoured, hard hat, and a wrecking ball on a chain for a tail. */
    bill: () => [
      { n: 'legFB', v: [-74, -76], s: [['M-94 -74 h40 v50 h-40z', 'G'], ['M-100 -24 h52 l6 24 h-64z', 'G']] }, { n: 'legFF', v: [72, -76], s: [['M52 -74 h40 v50 h-40z', 'G'], ['M46 -24 h52 l6 24 h-64z', 'G']] },
      { n: 'body', v: [-90, -76], s: [['M-116 -166 l10 -44 l24 32 z M-74 -188 l14 -50 l24 40 z M-22 -200 l18 -50 l22 48 z M36 -196 l22 -46 l16 54 z M86 -176 l26 -36 l6 52 z', 'Y'], ['M-142 -92 Q-148 -196 0 -204 Q140 -196 146 -96 L132 -56 L-128 -56Z', 'A'], ['M-140 -96 L144 -98 L132 -56 L-128 -56Z', 'Y', 0], ['M-112 -58 l26 -36 h26 l-26 36z M-48 -58 l26 -36 h26 l-26 36z M16 -58 l26 -36 h26 l-26 36z M80 -58 l26 -36 h26 l-26 36z', 'A', 0], ['M-104 -146 Q-60 -186 24 -186', null, 8, 'L'], [c(20, -134, 25), 'S'], ['M4 -134 h32 M20 -150 v32', null, 5]] },
      { n: 'legNB', v: [-100, -72], s: [['M-122 -68 h44 v46 h-44z', 'S'], ['M-128 -26 h58 l6 26 h-70z', 'Y']] }, { n: 'legNF', v: [50, -72], s: [['M28 -68 h44 v46 h-44z', 'S'], ['M22 -26 h58 l6 26 h-70z', 'Y']] },
      { n: 'tail1', p: 'body', v: [-124, -118], s: [['M-124 -154 L-214 -134 L-214 -98 L-124 -80Z', 'S'], ['M-160 -146 L-158 -90 M-188 -140 L-186 -94', null, 4]] },
      { n: 'tail2', p: 'tail1', v: [-214, -116], s: [[c(-232, -114, 15), 'S'], [c(-258, -113, 15), 'S'], [c(-284, -112, 15), 'S']] },
      { n: 'ball', p: 'tail2', v: [-296, -112], s: [['M-352 -186 l14 24 l28 -14 l2 30 l30 6 l-16 26 l18 24 l-28 10 l0 30 l-28 -8 l-18 24 l-20 -22 l-28 10 l-2 -30 l-30 -6 l16 -26 l-18 -24 l28 -10 l0 -30 l28 8z', 'G'], [c(-346, -114, 48), 'Y', 6], ['M-378 -132 Q-366 -150 -346 -150', null, 7, 'L']] },
      { n: 'head', p: 'body', v: [122, -116], s: [['M108 -152 L178 -154 Q222 -146 226 -112 L214 -76 L122 -72 Q104 -110 108 -152Z', 'A'], ['M166 -92 L222 -98 L214 -76 L160 -74Z', 'S'], ['M108 -146 l-22 -14 l28 -10z', 'Y'], ['M112 -152 Q116 -198 154 -200 Q192 -198 194 -156 L212 -150 L210 -142 L108 -144Z', 'R'], ['M150 -198 v44', null, 6, 'W'], ['M142 -136 L186 -124', 'K', 6], [c(168, -112, 14), 'E', 5, 'K', 'eye'], [c(173, -111, 6), 'K', 0]] },
    ],
    /* Jet Screech: never lands. Big wings, a long beak and a jet engine in the tail. */
    jet: () => [
      { n: 'wingF', p: 'body', v: [10, -300], s: [['M-20 -300 L-50 -430 L-226 -512 L-300 -470 L-214 -424 L-196 -376 L-134 -366 L-96 -300Z', 'B'], ['M-40 -330 L-60 -420 L-230 -500', null, 6]] },
      { n: 'tail1', p: 'body', v: [-96, -262], s: [['M-92 -286 L-176 -282 L-190 -262 L-176 -240 L-92 -236Z', 'S'], ['M-176 -290 L-214 -300 L-214 -224 L-176 -234Z', 'G'], ['M-130 -286 L-168 -344 L-186 -340 L-172 -282Z', 'R']] },
      { n: 'legFF', p: 'body', v: [6, -214], s: [['M-4 -220 L20 -220 L12 -158 L-6 -158Z', 'G'], ['M-18 -160 H30 L40 -126 L20 -142 L8 -118 L-6 -142 L-26 -126Z', 'G']] },
      { n: 'body', v: [0, -260], s: [['M-112 -262 Q-92 -316 0 -320 Q96 -316 120 -272 Q96 -212 0 -206 Q-92 -210 -112 -262Z', 'A'], ['M-108 -252 Q-20 -226 116 -262 Q92 -212 0 -206 Q-88 -210 -108 -252Z', 'W', 0], ['M-70 -290 Q-20 -308 50 -302', null, 8, 'L'], [c(46, -268, 17), 'Y'], [c(-6, -266, 12), 'S']] },
      { n: 'legNF', p: 'body', v: [-32, -216], s: [['M-46 -222 L-18 -222 L-24 -156 L-44 -156Z', 'S'], ['M-60 -160 H-8 L4 -122 L-18 -140 L-30 -114 L-44 -140 L-68 -122Z', 'Y']] },
      { n: 'neck', p: 'body', v: [98, -286], s: [['M82 -312 L146 -348 L166 -318 L112 -262Z', 'S'], ['M108 -326 L132 -286', null, 4]] },
      { n: 'jaw', p: 'head', v: [160, -322], s: [['M150 -322 L330 -322 L206 -296 L156 -300Z', 'S'], ['M200 -322 l10 14 l12 -14 l12 13 l12 -13 l12 11 l12 -11z', 'W', 3]] },
      { n: 'head', p: 'neck', v: [150, -336], s: [['M146 -368 L52 -436 L66 -404 L30 -398 L132 -338Z', 'R'], ['M136 -368 Q160 -384 204 -374 L366 -322 L200 -316 L140 -318Z', 'A'], ['M262 -354 L366 -322 L256 -318Z', 'Y'], ['M160 -368 h40 l-6 14 h-30z', 'W', 4], [c(182, -344, 14), 'E', 5, 'K', 'eye'], [c(187, -343, 6), 'K', 0]] },
      { n: 'wingN', p: 'body', v: [-6, -296], s: [['M34 -292 L6 -440 L-24 -470 L-250 -560 L-344 -520 L-256 -468 L-246 -410 L-176 -404 L-150 -344 L-96 -336 L-74 -282Z', 'A'], ['M6 -440 L-24 -470 L-250 -560 L-344 -520 L-236 -526 L-20 -430Z', 'Y'], ['M-4 -430 L-240 -474 M-4 -430 L-168 -410 M-4 -430 L-96 -344', null, 6], [c(-4, -430, 15), 'S'], [c(-8, -300, 24), 'S'], [c(-8, -300, 9), 'G']] },
    ],
    /* Tri-Rex: one body, three heads. The red head's bites can never be blocked. */
    tri: () => {
      const head = (n, nk, x, y, z, red, crown) => { const o = [x - 62 * z, y + 262 * z, z], sw = q => q.map(s => Object.assign({}, s, { fill: red && (s.fill === 'A') ? 'R' : red && s.fill === 'B' ? 'X' : s.fill })); return [
        { n: 'jaw' + n, p: 'head' + n, v: [x, y], o, s: sw(jaw), raw: true }, { n: 'head' + n, p: nk, v: [x, y], o, s: sw(skull), raw: true }, ...(crown ? [{ n: 'crown', p: 'head' + n, v: [x, y], o, s: [['M52 -320 L46 -366 L68 -344 L86 -376 L104 -344 L126 -366 L120 -320Z', 'Y'], [c(86, -332, 6), 'R', 3]] }] : [])]; };
      return [
        { n: 'tail2', p: 'tail1', v: [-222, -162], s: [['M-220 -194 L-344 -140 L-222 -132Z', 'Y']] }, { n: 'tail1', p: 'body', v: [-118, -186], s: [['M-116 -232 L-224 -198 L-224 -130 L-116 -128Z', 'S'], ['M-160 -216 L-158 -128 M-194 -206 L-192 -128', null, 4]] },
        { n: 'legF', v: [48, -128], s: [['M14 -126 L84 -124 L72 -66 L88 -24 L34 -24 L22 -70Z', 'G'], ['M24 -28 H112 L128 0 H18Z', 'G']] },
        { n: 'neckB', p: 'body', v: [66, -262], s: [['M44 -284 L176 -386 L210 -352 L92 -236Z', 'S'], ['M84 -314 L118 -262 M122 -344 L156 -296', null, 5], [c(190, -366, 20), 'G']] }, ...head('B', 'neckB', 196, -372, 0.86),
        { n: 'body', v: [0, -130], s: [['M-92 -292 h32 v50 h-32z M-46 -304 h32 v50 h-32z', 'G'], ['M-136 -170 Q-136 -278 -10 -290 Q112 -288 120 -196 Q112 -92 0 -90 Q-122 -92 -136 -170Z', 'A'], ['M-134 -166 L120 -182 Q108 -92 0 -90 Q-118 -92 -134 -166Z', 'B', 0], ['M-96 -232 Q-50 -266 34 -266', null, 9, 'L'], [c(30, -190, 40), 'K', 6, 'Y', 'core'], ['M4 -190 h52 M30 -216 v52', null, 7, 'Y']] },
        { n: 'legN', v: [-34, -132], s: [['M-82 -130 L-38 -78 L-54 -24 L6 -24 L30 -76 L16 -130Z', 'S'], [c(-34, -132, 50), 'Y'], [c(-34, -132, 21), 'S'], ['M-74 -30 H42 L64 0 H-82Z', 'S'], ['M22 0 l8 -16 M44 0 l6 -16', null, 5]] },
        { n: 'neckA', p: 'body', v: [6, -276], s: [['M-26 -430 L30 -430 L40 -262 L-28 -262Z', 'S'], ['M-26 -306 L38 -306 M-26 -350 L34 -350 M-26 -394 L32 -394', null, 5], [c(4, -432, 24), 'G']] }, ...head('A', 'neckA', 8, -442, 0.94, false, true),
        { n: 'neckC', p: 'body', v: [92, -198], s: [['M84 -234 L236 -216 L232 -168 L78 -162Z', 'S'], ['M122 -228 L118 -164 M164 -222 L160 -166', null, 5], [c(234, -192, 21), 'G']] }, ...head('C', 'neckC', 240, -198, 0.86, true),
      ];
    },
  };
  PAL.tri.X = '#8E2A1C';
  const HIGH = { bill: 250, jet: 540, tri: 690 };
  Art.make = (art, eq) => {
    if (!PARTS[art]) return make0(art, eq); const parts = PARTS[art](), by = {}, src = {};
    for (const q of parts) { by[q.n] = q; src[q.n] = []; if (q.raw) continue; q.s = q.s.map(([d, fill, lw, stroke, tag]) => { let path; if (Array.isArray(d)) { path = new Path2D(); path.arc(d[0], d[1], d[2], 0, 7); } else path = new Path2D(d); return { path, fill, lw: lw === undefined ? 5 : lw, stroke: stroke || 'K', tag }; }); }
    return { art, parts, by, src, pal: PAL[art], cur: {}, h: HIGH[art] };
  };

  /* ---- standing still and walking ---- */
  const up = v => Math.max(0, v), ramp = (u, a, b) => { u = Math.max(0, Math.min(1, (u - a) / (b - a))); return u * u * (3 - 2 * u); };
  const IDLE = {
    bill: (t, w) => { const v = w ? S(t * 9) : 0, b = S(t * 2.4); return { body: b * 0.7, head: b * 2, tail1: 8 + b * 4, tail2: 6 + S(t * 1.8) * 5, ball: S(t * 1.8 - 0.6) * 10, legNB: v * 24, legNF: -v * 24, legFB: -v * 24, legFF: v * 24, y: w ? -Math.abs(v) * 5 : 0 }; },
    jet: (t, w) => { const f = S(t * 6.5); return { y: -14 - f * 16, body: w ? 7 : -2, wingN: f * 26, wingF: f * 24, neck: -f * 3, head: 3 + S(t * 2) * 2, jaw: 3, legNF: 14 + S(t * 3) * 6, legFF: 18 + S(t * 3 + 1) * 6, tail1: S(t * 3) * 5 }; },
    tri: (t, w) => { const v = w ? S(t * 7) : 0; return { body: S(t * 2) * 0.8, neckA: S(t * 1.7) * 5, headA: 4 + S(t * 1.9) * 4, jawA: 3, neckB: S(t * 2.1 + 1.4) * 6, headB: S(t * 1.6) * 5, jawB: 4, neckC: S(t * 1.9 + 3) * 7, headC: S(t * 2.3) * 5, jawC: 5, tail1: S(t * 2) * 5, tail2: S(t * 2) * 7, legN: v * 20, legF: -v * 20, y: w ? -Math.abs(v) * 6 : 0 }; },
  };
  Art.idlePose = (g, t, w) => IDLE[g.art] ? IDLE[g.art](t, w) : idle0(g, t, w);

  /* ---- wind-ups and strikes. Each wind-up copies something he has seen. ---- */
  const spin = S;
  const MOVE = {
    /* Wrecking Bill */
    club:   [(t, u) => ({ body: 6, tail1: -14, tail2: 12, ball: S(t * 9) * 16, head: 14, x: -20 - 30 * u, legNF: 10 }), { body: -8, tail1: 96, tail2: 64, ball: 30, head: -12, x: 46, y: -8 }],         // winds his tail up like a baseball bat
    back:   [(t, u) => ({ body: -7, tail1: 100, tail2: 60, ball: 20 + S(t * 12) * 8, head: -10, x: 10 }), { body: 7, tail1: 34, tail2: 88, ball: 60, head: 12, x: 60 }],                                       // ...and swings it back the other way
    ball:   [(t, u) => ({ body: 13, by: 8, tail1: 58 + 16 * u, tail2: 44 + S(t * 8) * 10, ball: S(t * 8) * 26, head: 20, legNB: -12, x: -30 }), { body: -10, tail1: 150, tail2: 46, ball: 10, head: -16, x: 10, y: 6 }], // lifts the ball high like a crane
    roll:   [(t, u) => ({ by: 26, body: 10 + S(t * 26) * 4 * u, head: 58, headX: -20, tail1: 36, tail2: 60, ball: 40, x: -110 * ramp(u, 0, 0.5), legNF: 30, legFF: 30, legNB: -30, legFB: -30 }), t => ({ r: 0, by: 20, head: 60, tail1: 60, tail2: 70, ball: 40, legNF: S(t * 40) * 50, legNB: -S(t * 40) * 50, legFF: -S(t * 40) * 50, legFB: S(t * 40) * 50, x: 30 })], // a ram: shuffles back, head tucked in
    tuck:   [(t, u) => ({ by: 46, head: 70, big: 0.02 + 0.14 * u + S(t * (9 + 20 * u)) * 0.02, tail1: -8, tail2: 4, legNF: -46, legFF: -46, legNB: 46, legFB: 46, r: S(t * 34) * 1.8 * u }), { by: -10, big: -0.06, head: -26, body: -6, tail1: 40, y: -30 }], // a tortoise pulling itself in
    spinball: [(t, u) => ({ body: 4, tail1: 40 + 60 * u, tail2: 60 * u, ball: S(t * 14) * 30, head: 6, x: -14 }), { body: -6, tail1: 118, tail2: 60, ball: 20, head: -10, x: 34, y: -6 }],
    butt:   [(t, u) => ({ body: 9, by: 10, head: 40, x: -90 * ramp(u, 0, 0.6), legNF: 14 + S(t * 13) * 30, legNFY: -22 * up(Math.cos(t * 13)), tail1: 20 }), { body: -9, head: -30, x: 70, tail1: -6 }], // a goat about to butt
    /* Jet Screech */
    peck:   [(t, u) => ({ y: -40, x: -60, body: -14, neck: -44, head: 26, jaw: 4, wingN: -34 + S(t * 14) * 8, wingF: -30, legNF: -10 }), { y: 26, x: 80, body: 16, neck: 26, head: -4, jaw: -2, wingN: 34, wingF: 30, legNF: 30 }],       // a woodpecker pulling its head back
    wing:   [(t, u) => ({ y: -30, body: -8, wingN: 46 + S(t * 12) * 6, wingF: 52, neck: -10, head: 8, x: -40 }), { y: 10, body: 12, wingN: -92, wingF: -70, neck: 12, head: 4, x: 60 }],                                               // wings right up, then a slap
    dive:   [(t, u) => ({ y: -1500 * ramp(u, 0, 0.34), body: -20, wingN: S(t * 30) * 40, wingF: S(t * 30) * 36, neck: -10 }), { y: 40, body: 58, neck: 20, head: 10, jaw: 30, wingN: 60, wingF: 54, legNF: -20, legFF: -20 }],          // shoots up out of sight: watch the shadow
    darts:  [(t, u) => ({ y: -60, body: -26, wingN: 30 + S(t * 22) * 14, wingF: 28 + S(t * 22) * 14, neck: 20, head: 10, x: -30, tail1: 20 }), { y: -30, body: 4, wingN: -50, wingF: -44, head: 0, x: 0 }],                            // leans back and shakes his wings
    gale:   [(t, u) => ({ y: -70, body: -34, wingN: S(t * 24) * 60, wingF: S(t * 24) * 56, neck: 26, head: 16, jaw: 6, x: -40, tail1: 24 }), t => ({ y: -40, body: -10, wingN: S(t * 40) * 66, wingF: S(t * 40) * 60, jaw: 20, x: 20 })],   // beats his wings faster and faster
    scream: [(t, u) => ({ y: -50, body: -30, neck: -30, head: -40, jaw: 20 + S(t * (10 + 26 * u)) * 16, wingN: 40, wingF: 44, big: 0.02 + 0.14 * u, r: S(t * 36) * 1.6 * u }), { y: -20, body: 8, neck: 30, head: 0, jaw: 40, wingN: -20, wingF: -16, big: -0.05 }], // head back, chest swelling, like a rooster
    /* Tri-Rex: whichever head pulls back is the one that bites */
    biteA:  [(t, u) => ({ neckA: -52, headA: 34, jawA: 40, neckB: 14, neckC: 16, headB: 8, body: -4, x: -24 }), { neckA: 78, headA: -44, jawA: -4, neckB: -10, neckC: 8, body: 6, x: 50 }],
    biteB:  [(t, u) => ({ neckB: -56, headB: 44, jawB: 42, neckA: -10, neckC: 14, headA: 10, body: -3, x: -30 }), { neckB: 42, headB: -22, jawB: -4, neckA: -14, neckC: 10, body: 5, x: 74 }],
    biteC:  [(t, u) => ({ neckC: 46 + S(t * 16) * 5, headC: -34, jawC: 46, neckA: -12, neckB: -14, headA: -8, headB: -8, body: 3, x: -46 }), { neckC: -8, headC: 4, jawC: -4, neckA: -16, neckB: -12, body: 3, x: 120 }],
    breath: [(t, u) => ({ neckA: -26, neckB: -22, neckC: -10, headA: 20, headB: 14, headC: 6, jawA: 10 + 30 * u, jawB: 10 + 30 * u, jawC: 10 + 30 * u, big: 0.02 + 0.12 * u, body: -6, x: -30 }), t => ({ neckA: 50, headA: -26, neckB: 30, headB: -6, neckC: 6, headC: 0, jawA: 42, jawB: 42, jawC: 42, body: 4, x: 20 + S(t * 30) * 4 })], // all three breathe in together
    tread:  [(t, u) => ({ body: -20, legF: -52, legFY: -70 * ramp(u, 0, 0.5), neckA: -14, neckB: -12, neckC: -20, jawA: 14, jawB: 14, jawC: 14, x: -20, tail1: 16 }), { body: 7, legF: 6, neckA: 16, neckB: 12, neckC: 14, y: 6 }], // one huge foot in the air
    howl:   [(t, u) => ({ neckA: -10 + S(t * 9) * 5, headA: -62, jawA: 34, neckB: -34, headB: -46, jawB: 34, neckC: -52, headC: -22, jawC: 34, body: -8, big: 0.02 + 0.13 * u, r: S(t * 34) * 1.3 * u }), { neckA: 20, headA: -10, jawA: 44, neckB: 14, headB: 0, jawB: 44, neckC: 10, headC: 0, jawC: 44, body: 6, big: -0.05 }], // three wolves howling
    /* New for the first three */
    tailT:  [(t, u) => ({ tail1: 48 + S(t * 12) * 10, body: 9, head: 24 }), { tail1: -72, body: -9, head: -14 }],
  };
  const SPINE = { tail1: 1 };
  const STATE = {
    bill: { stun: t => ({ body: 5, head: 26 + S(t * 9) * 8, tail1: -8, tail2: 2, ball: S(t * 7) * 16, r: S(t * 9) * 2, y: 4 }), thrown: { r: -22, head: -30, tail1: 50, tail2: 40, legNF: -34, legNB: 24, legFF: -28, legFB: 28 }, roar: t => ({ body: -10, head: -32 + S(t * 40) * 3, tail1: 60, tail2: 50, ball: S(t * 14) * 40 }) },
    jet: { stun: t => ({ y: 74, body: 10, neck: 34 + S(t * 9) * 6, head: 24, jaw: 24, wingN: -58 + S(t * 9) * 6, wingF: -50, legNF: -20, legFF: -14, r: S(t * 9) * 3 }), thrown: { y: -10, r: -34, neck: -20, head: -20, jaw: 34, wingN: -40, wingF: 30 }, roar: t => ({ y: -50, body: -22, neck: -20, head: -26 + S(t * 44) * 3, jaw: 34, wingN: 40, wingF: 46 }) },
    tri: { stun: t => ({ body: 6, neckA: 36 + S(t * 8) * 6, headA: 30, jawA: 20, neckB: 34 + S(t * 8 + 2) * 6, headB: 20, jawB: 22, neckC: 22 + S(t * 8 + 4) * 6, headC: 14, jawC: 22, r: S(t * 8) * 1.6, tail1: -12 }), thrown: { r: -14, neckA: -44, neckB: -40, neckC: -36, headA: -20, headB: -20, headC: -20, jawA: 34, jawB: 34, jawC: 34, legF: 28 }, roar: t => ({ body: -8, neckA: -8, headA: -36, neckB: -20, headB: -26, neckC: -26, headC: -16, jawA: 38 + S(t * 44) * 3, jawB: 38, jawC: 38, tail1: 16 }) },
  };
  Art.poseFor = (g, who, f, t) => {
    if (who === 'p') return pose0(g, who, f, t); const o = f.r, m = o.move && MOVE[o.move.id], own = STATE[g.art];
    if (!own && !m) return pose0(g, who, f, t); const get = i => typeof m[i] === 'function' ? m[i](t, Math.min(1, o.t / o.dur)) : m[i];
    if (m && o.state === 'wind') { const q = Object.assign({}, get(0)); if (o.t / o.dur > 0.8 && !['dive', 'swoop', 'belly', 'vault'].includes(o.move.id)) q.x = (q.x || 0) + S(t * 60) * 5; return [q, 12]; }
    if (m && o.state === 'act') return [get(1), 38];
    if (m && o.state === 'rec' && (o.move.stuck || o.t < 0.28)) return [get(1), 9];
    if (!own) return pose0(g, who, { r: Object.assign({}, o, { move: null }) }, t);
    if (o.state === 'stun' || o.state === 'wobble') return [own.stun(t), 11]; if (o.state === 'thrown') return [own.thrown, 30]; if (o.state === 'roar') return [own.roar(t), 13];
    return [IDLE[g.art](t, o.walk || 0), o.state === 'rec' ? 9 : 13];
  };
  /* Where to find things on each robot: its eyes, how tall it stands, where a hint goes. */
  const EYES = { trike: [106, -116], bill: [168, -112], jet: [182, -344] }, SIZE = { boss: { top: -560, mid: -230, need: 700, big: true }, tri: { top: -560, mid: -230, need: 660, big: true }, jet: { top: -500, mid: -230, need: 560 } }, USUAL = { top: -400, mid: -160, need: 460 };
  root.SSCast = { MOVE, STATE, IDLE, PARTS, PAL, HIGH, EYES, SIZE, skull, jaw, size: a => SIZE[a] || USUAL, headOf: g => g.by.head ? 'head' : 'headA', eyes: g => EYES[g.art] || [96, -286], big: a => !!(SIZE[a] && SIZE[a].big), NEW: ['bill', 'jet', 'tri'] };
})(window);
