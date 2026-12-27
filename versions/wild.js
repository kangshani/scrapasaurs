/* Sea and sky dinosaurs: how the four rivals and two bosses of part 3 look, stand and move.
   Sea ones slide on their own wave. Sky ones are drawn standing on the ground; the fight lifts them up high.
   Their fights are in showdown/core.js. */
(function (root) {
  const Art = root.SSArt, Cast = root.SSCast, S = Math.sin, c = (x, y, r) => [x, y, r], ramp = (u, a, b) => { u = Math.max(0, Math.min(1, (u - a) / (b - a))); return u * u * (3 - 2 * u); };
  const G = { S: '#8C959C', G: '#5F6870', W: '#FFF6DC', E: '#FFE27A', R: '#D2452F', K: Art.INK };
  const teeth = (x, y, n, w, h, down) => { let d = `M${x} ${y}`; for (let i = 0; i < n; i++) d += ` l${w / 2} ${down ? h : -h} l${w / 2} ${down ? -h : h}`; return d + 'z'; };
  Object.assign(Cast.PAL, {
    nell: Object.assign({}, G, { A: '#2C8FB5', B: '#1D6785', L: '#9BDDF2', Y: '#F5C542', S: '#7E98A6' }),
    fin: Object.assign({}, G, { A: '#4B5FC4', B: '#D7E4F5', L: '#A9B7FF', Y: '#FF8A5C', S: '#8393B5' }),
    maw: Object.assign({}, G, { A: '#1F7A6D', B: '#D9E8C8', L: '#7FD1BF', Y: '#F2B632', S: '#5E7C80', R: '#23325C' }),
    beaky: Object.assign({}, G, { A: '#F28C38', B: '#B95E1B', L: '#FFD0A1', Y: '#37B6C9', S: '#A2A9AE' }),
    stilts: Object.assign({}, G, { A: '#9A6FC7', B: '#6B4796', L: '#D9C0F2', Y: '#F5D04C', S: '#98A0AC' }),
    thunder: Object.assign({}, G, { A: '#3C4568', B: '#252C48', L: '#8E9BD0', Y: '#FFD83D', S: '#7E8AA6', R: '#38C6F4' }),
    skysoarer: Object.assign({}, G, { A: '#14151B', B: '#2A0D16', L: '#5D6480', Y: '#A5122A', S: '#2B2E3B', G: '#1D1F28', W: '#F4EBDD', E: '#FF2222', R: '#E9D3A6' }),
  });
  Object.assign(Cast.HIGH, { nell: 540, fin: 290, maw: 420, beaky: 330, stilts: 560, thunder: 520, skysoarer: 650 });
  const paddle = (n, x, y, k, l, up) => ({ n, p: 'body', v: [x, y], s: [[`M${x - 26} ${y - 14} L${x + 26} ${y - 14} Q${x + 34} ${y + 40} ${x - 10 - (up || 0)} ${y + l} Q${x - 52 - (up || 0)} ${y + l - 6} ${x - 46} ${y + 40}Z`, k], [c(x, y, 16), 'S']] });
  Object.assign(Cast.PARTS, {
    /* Long-Neck Nell: a plesiosaur, nearly all neck. */
    nell: () => [
      { n: 'tail1', p: 'body', v: [-150, -108], s: [['M-146 -146 L-268 -100 L-312 -118 L-296 -84 L-318 -56 L-262 -72 L-146 -70Z', 'S'], ['M-184 -130 L-182 -76 M-222 -116 L-220 -74', null, 4]] },
      paddle('finFB', -78, -62, 'G', 62, 30), paddle('finFF', 104, -66, 'G', 66, 20),
      { n: 'neck1', p: 'body', v: [116, -150], s: [['M74 -164 L160 -340 L212 -322 L156 -112Z', 'S'], ['M96 -204 L166 -160 M116 -246 L180 -206 M136 -290 L194 -256', null, 6]] },
      { n: 'neck2', p: 'neck1', v: [184, -328], s: [['M158 -340 L196 -488 L244 -480 L214 -318Z', 'A'], ['M168 -372 L222 -352 M178 -414 L230 -396 M188 -454 L238 -438', null, 6], [c(186, -330, 27), 'S'], [c(186, -330, 10), 'G']] },
      { n: 'jaw', p: 'head', v: [226, -484], s: [['M224 -482 L346 -468 L330 -444 L236 -456Z', 'B'], [teeth(262, -478, 5, 14, 12), 'W', 3]] },
      { n: 'head', p: 'neck2', v: [220, -492], s: [['M188 -500 Q196 -548 246 -548 L342 -506 Q364 -494 352 -472 L204 -472Z', 'A'], [teeth(258, -474, 6, 14, 15, true), 'W', 3], ['M196 -536 L176 -584 L218 -556 L228 -596 L250 -548Z', 'Y'], ['M232 -524 L282 -512', 'K', 7], [c(262, -504, 15), 'E', 5, 'K', 'eye'], [c(268, -503, 6), 'K', 0], ['M330 -494 h10', null, 5]] },
      { n: 'body', v: [0, -80], s: [['M-172 -100 Q-150 -200 0 -206 Q138 -202 166 -120 Q120 -46 0 -38 Q-134 -44 -172 -100Z', 'A'], ['M-168 -98 Q-20 -72 162 -112 Q118 -46 0 -38 Q-130 -44 -168 -98Z', 'B', 0], ['M-118 -150 Q-60 -186 40 -184', null, 9, 'L'], [c(-56, -130, 15), 'Y'], [c(0, -138, 15), 'Y'], [c(56, -134, 15), 'Y']] },
      paddle('finNB', -96, -66, 'A', 70, 34), paddle('finNF', 78, -72, 'A', 76, 24),
    ],
    /* Fin Flash: an ichthyosaur, shaped like a torpedo. */
    fin: () => [
      { n: 'flipF', p: 'body', v: [66, -96], s: [['M50 -110 L92 -104 L72 -28 L38 -40Z', 'G']] },
      { n: 'tail1', p: 'body', v: [-146, -134], s: [['M-140 -166 L-232 -146 L-300 -232 L-318 -224 L-274 -134 L-316 -44 L-298 -38 L-232 -120 L-140 -102Z', 'A'], ['M-176 -156 L-174 -112 M-206 -150 L-204 -116', null, 4]] },
      { n: 'jaw', p: 'head', v: [128, -112], s: [['M124 -116 L330 -112 L300 -96 L140 -84Z', 'B'], [teeth(196, -112, 8, 13, 11), 'W', 3]] },
      { n: 'head', p: 'body', v: [118, -134], s: [['M108 -186 Q160 -190 196 -150 L344 -126 L336 -112 L120 -106Z', 'A'], [teeth(196, -114, 8, 14, 12, true), 'W', 3], [c(164, -146, 24), 'E', 5, 'K', 'eye'], [c(173, -144, 10), 'K', 0], ['M136 -176 L190 -162', 'K', 7]] },
      { n: 'body', v: [0, -130], s: [['M-30 -204 L-58 -286 L50 -200Z', 'Y'], ['M-160 -134 Q-110 -216 20 -214 Q110 -206 136 -150 L128 -104 Q60 -62 -20 -62 Q-120 -78 -160 -134Z', 'A'], ['M-156 -126 Q-20 -100 130 -124 L128 -104 Q60 -62 -20 -62 Q-116 -78 -156 -126Z', 'B', 0], ['M-92 -168 Q-40 -194 50 -192', null, 9, 'L'], ['M84 -170 v44 M98 -168 v40 M112 -164 v34', null, 5]] },
      { n: 'flipN', p: 'body', v: [40, -96], s: [['M18 -114 L66 -108 L44 -14 L-4 -34Z', 'Y'], [c(42, -104, 14), 'S']] },
    ],
    /* Admiral Maw: a mosasaur with a hat. Boss of the sea. */
    maw: () => [
      { n: 'tail2', p: 'tail1', v: [-306, -150], s: [['M-300 -186 L-388 -160 L-452 -252 L-474 -246 L-440 -148 L-486 -66 L-466 -58 L-390 -128 L-300 -116Z', 'A'], ['M-344 -172 L-342 -120', null, 5]] },
      { n: 'tail1', p: 'body', v: [-176, -150], s: [['M-172 -220 L-312 -190 L-312 -112 L-172 -80Z', 'S'], ['M-212 -210 L-210 -92 M-254 -200 L-252 -100', null, 5]] },
      paddle('finFB', -96, -84, 'G', 82, 40), paddle('finFF', 132, -90, 'G', 88, 24),
      { n: 'body', v: [0, -140], s: [['M-150 -232 l18 -44 l30 34 l22 -46 l32 38 l24 -46 l30 40 l26 -40 l28 44z', 'Y'], ['M-196 -152 Q-170 -256 10 -262 Q150 -258 176 -170 Q150 -62 10 -54 Q-150 -60 -196 -152Z', 'A'], ['M-190 -138 Q-20 -106 172 -150 Q142 -62 10 -54 Q-146 -60 -190 -138Z', 'B', 0], ['M-132 -204 Q-60 -238 60 -236', null, 11, 'L'], ['M-120 -170 h110 v44 h-110z', 'S'], ['M-104 -156 h78 M-104 -141 h78', null, 5], [c(60, -170, 26), 'K', 6, 'Y', 'core'], ['M60 -184 v26 M50 -164 q10 14 20 0 M52 -178 h16', null, 4, 'Y']] },
      { n: 'neck', p: 'body', v: [140, -186], s: [['M110 -252 L222 -282 L242 -170 L128 -108Z', 'S'], ['M146 -258 L164 -128 M184 -268 L202 -150', null, 6]] },
      { n: 'jaw', p: 'head', v: [214, -206], s: [['M204 -208 L452 -176 L418 -136 L228 -156Z', 'B'], [teeth(272, -200, 8, 19, 20), 'W', 4]] },
      { n: 'head', p: 'neck', v: [206, -226], s: [['M180 -238 Q190 -318 266 -320 L432 -254 Q466 -238 452 -204 L200 -198Z', 'A'], [teeth(262, -202, 9, 20, 24, true), 'W', 4], ['M178 -300 Q206 -398 278 -384 Q356 -398 372 -300 Q276 -338 178 -300Z', 'R'], ['M190 -312 Q276 -350 360 -312', null, 9, 'Y'], [c(276, -358, 15), 'Y'], ['M240 -290 L316 -270', 'K', 9], [c(286, -256, 20), 'E', 6, 'K', 'eye'], [c(294, -254, 9), 'K', 0], ['M414 -242 h16', null, 7]] },
      paddle('finNB', -124, -92, 'A', 92, 46), paddle('finNF', 96, -98, 'A', 98, 30),
    ],
    /* Beaky: small body, enormous beak. */
    beaky: () => [
      { n: 'wingF', p: 'body', v: [8, -176], s: [['M-20 -180 L-10 -290 L-140 -372 L-228 -350 L-160 -300 L-152 -256 L-96 -246 L-66 -186Z', 'B'], ['M-20 -200 L-18 -286 L-140 -362', null, 5]] },
      { n: 'tail1', p: 'body', v: [-72, -138], s: [['M-70 -156 L-196 -150 L-236 -186 L-232 -130 L-190 -132 L-68 -116Z', 'S']] },
      { n: 'legF', v: [28, -80], s: [['M18 -88 h22 l-4 66 h-16z', 'G'], ['M4 -24 H60 L70 0 H-4Z', 'G']] },
      { n: 'body', v: [0, -130], s: [['M-84 -146 Q-70 -214 10 -216 Q84 -210 88 -146 Q76 -78 4 -74 Q-70 -80 -84 -146Z', 'A'], ['M-50 -106 Q0 -132 78 -118 Q60 -76 4 -74 Q-34 -76 -50 -106Z', 'W', 0], ['M-48 -178 Q-16 -200 34 -198', null, 8, 'L'], [c(-20, -142, 13), 'S']] },
      { n: 'neck', p: 'body', v: [58, -194], s: [['M32 -206 L66 -258 L106 -240 L88 -168Z', 'S'], ['M48 -220 L92 -194', null, 4]] },
      { n: 'jaw', p: 'head', v: [98, -240], s: [['M96 -242 L254 -224 Q222 -186 170 -190 L104 -214Z', 'R'], ['M150 -234 L146 -196', null, 5, 'W']] },
      { n: 'head', p: 'neck', v: [84, -254], s: [['M46 -262 Q52 -322 112 -324 Q150 -320 158 -286 L150 -238 L60 -236Z', 'A'], ['M138 -318 Q226 -330 276 -242 L254 -226 L138 -238Z', 'R'], ['M176 -314 L172 -238 M206 -304 L200 -234', null, 11, 'E'], ['M50 -300 L10 -338 L62 -326 L52 -366 L92 -324Z', 'Y'], ['M92 -306 L138 -288', 'K', 7], [c(116, -278, 16), 'E', 5, 'K', 'eye'], [c(122, -277, 7), 'K', 0]] },
      { n: 'legN', v: [-22, -80], s: [['M-34 -88 h24 l-2 66 h-18z', 'S'], ['M-50 -24 H8 L20 0 H-58Z', 'Y']] },
      { n: 'wingN', p: 'body', v: [-12, -174], s: [['M14 -172 L16 -296 L-8 -318 L-164 -396 L-254 -362 L-178 -322 L-172 -274 L-114 -262 L-88 -178 L-42 -160Z', 'A'], ['M16 -296 L-8 -318 L-164 -396 L-254 -362 L-158 -366 L-4 -288Z', 'Y'], ['M4 -290 L-168 -318 M4 -290 L-108 -262', null, 5], [c(4, -290, 13), 'S'], [c(-6, -174, 19), 'S']] },
    ],
    /* Stilts: as tall as a giraffe, with a beak like a spear. */
    stilts: () => [
      { n: 'wingF', p: 'body', v: [16, -286], s: [['M-10 -290 L0 -420 L-150 -520 L-262 -500 L-182 -446 L-170 -392 L-108 -380 L-70 -296Z', 'B'], ['M-8 -312 L-8 -414 L-150 -508', null, 6]] },
      { n: 'legF', v: [40, -210], s: [['M24 -220 h34 l-6 104 l8 92 h-30 l-10 -96z', 'G'], ['M10 -26 H80 L94 0 H4Z', 'G']] },
      { n: 'tail1', p: 'body', v: [-80, -240], s: [['M-76 -262 L-160 -226 L-176 -190 L-76 -210Z', 'S']] },
      { n: 'body', v: [0, -236], s: [['M-96 -242 Q-84 -320 14 -322 Q96 -314 104 -244 Q86 -176 4 -172 Q-80 -178 -96 -242Z', 'A'], ['M-94 -234 L104 -244 Q86 -176 4 -172 Q-80 -178 -94 -234Z', 'B', 0], ['M-56 -282 Q-22 -306 40 -302', null, 9, 'L'], [c(26, -258, 20), 'Y'], [c(-28, -250, 13), 'S']] },
      { n: 'neck', p: 'body', v: [74, -296], s: [['M46 -312 L96 -466 L144 -456 L112 -264Z', 'S'], ['M58 -346 L118 -318 M70 -386 L128 -360 M84 -426 L136 -404', null, 6]] },
      { n: 'jaw', p: 'head', v: [128, -460], s: [['M120 -458 L356 -436 L224 -424 L132 -432Z', 'B']] },
      { n: 'head', p: 'neck', v: [118, -468], s: [['M86 -476 Q92 -528 146 -528 L374 -442 L210 -446 L104 -446Z', 'A'], ['M240 -492 L374 -442 L232 -446Z', 'Y'], ['M98 -510 L30 -566 L72 -560 L56 -606 L134 -528Z', 'Y'], ['M132 -506 L182 -492', 'K', 7], [c(158, -482, 15), 'E', 5, 'K', 'eye'], [c(164, -481, 6), 'K', 0]] },
      { n: 'legN', v: [-24, -208], s: [['M-44 -222 h38 l-8 108 l10 92 h-34 l-12 -98z', 'S'], [c(-24, -210, 28), 'Y'], [c(-24, -210, 11), 'S'], [c(-26, -114, 14), 'Y'], ['M-62 -26 H12 L26 0 H-70Z', 'S']] },
      { n: 'wingN', p: 'body', v: [-14, -284], s: [['M18 -280 L14 -428 L-12 -454 L-196 -548 L-304 -510 L-214 -470 L-206 -412 L-138 -400 L-106 -300 L-52 -264Z', 'A'], ['M14 -428 L-12 -454 L-196 -548 L-304 -510 L-190 -516 L-8 -420Z', 'Y'], ['M2 -422 L-206 -462 M2 -422 L-134 -398', null, 6], [c(2, -422, 15), 'S'], [c(-10, -286, 23), 'S'], [c(-10, -286, 9), 'G']] },
    ],
    /* Thunderwing: a giant pterosaur full of lightning. Boss of the sky. */
    thunder: () => [
      { n: 'wingF', p: 'body', v: [20, -240], s: [['M-16 -248 L-16 -400 L-232 -536 L-346 -506 L-238 -444 L-226 -382 L-148 -372 L-92 -256Z', 'B'], ['M-20 -276 L-24 -392 L-232 -522', null, 7]] },
      { n: 'tail1', p: 'body', v: [-104, -190], s: [['M-100 -222 L-218 -188 L-296 -216 L-264 -164 L-306 -126 L-214 -150 L-98 -152Z', 'S'], ['M-142 -208 L-138 -154 M-178 -198 L-174 -152', null, 5]] },
      { n: 'legF', v: [56, -110], s: [['M36 -122 h44 l-8 92 h-32z', 'G'], ['M22 -34 H104 L122 0 H14Z', 'G']] },
      { n: 'body', v: [0, -176], s: [['M-122 -194 Q-106 -296 20 -298 Q122 -290 130 -196 Q112 -94 4 -90 Q-106 -96 -122 -194Z', 'A'], ['M-118 -178 L130 -194 Q112 -94 4 -90 Q-104 -96 -118 -178Z', 'B', 0], ['M-76 -242 Q-36 -276 40 -272', null, 11, 'L'], [c(26, -196, 40), 'K', 6, 'Y', 'core'], ['M38 -230 L10 -190 H28 L14 -160 L46 -204 H26Z', 'Y', 4]] },
      { n: 'neck', p: 'body', v: [92, -262], s: [['M58 -290 L132 -366 L178 -326 L122 -222Z', 'S'], ['M84 -304 L132 -254 M112 -334 L156 -290', null, 6]] },
      { n: 'jaw', p: 'head', v: [160, -342], s: [['M150 -342 L372 -318 L254 -288 L164 -304Z', 'S'], [teeth(214, -336, 7, 16, 14), 'W', 3]] },
      { n: 'head', p: 'neck', v: [148, -356], s: [['M112 -366 Q122 -434 190 -434 L388 -330 L228 -330 L128 -328Z', 'A'], ['M264 -396 L388 -330 L254 -330Z', 'Y'], [teeth(208, -330, 8, 16, 16, true), 'W', 3], ['M128 -412 L92 -470 L116 -470 L84 -534 L150 -478 L128 -478 L186 -432Z', 'Y'], ['M176 -414 L232 -388', 'K', 8], [c(204, -372, 17), 'E', 5, 'K', 'eye'], [c(211, -371, 7), 'K', 0]] },
      { n: 'legN', v: [-32, -110], s: [['M-54 -124 h48 l-6 94 h-36z', 'S'], [c(-30, -118, 28), 'Y'], [c(-30, -118, 11), 'S'], ['M-74 -34 H16 L36 0 H-84Z', 'S'], ['M-4 0 l8 -18 M18 0 l6 -16', null, 5]] },
      { n: 'wingN', p: 'body', v: [-16, -242], s: [['M22 -236 L14 -414 L-18 -444 L-262 -584 L-392 -530 L-276 -478 L-264 -404 L-178 -394 L-140 -280 L-70 -218Z', 'A'], ['M14 -414 L-18 -444 L-262 -584 L-392 -530 L-256 -546 L-12 -406Z', 'Y'], ['M0 -406 L-268 -468 M0 -406 L-172 -392 M0 -406 L-96 -300', null, 7], [c(0, -406, 18), 'S'], [c(-14, -244, 28), 'S'], [c(-14, -244, 11), 'R']] },
    ],
    /* Skysoarer: black as night, three demon horns and two pairs of red eyes. */
    skysoarer: () => [
      { n: 'wingF', p: 'body', v: [24, -300], s: [['M-20 -304 L-8 -500 L-60 -560 L-300 -690 L-250 -600 L-352 -560 L-250 -500 L-286 -420 L-176 -440 L-104 -310Z', 'B'], ['M-10 -492 L-300 -684 M-10 -492 L-340 -558 M-10 -492 L-278 -426', null, 8]] },
      { n: 'tail2', p: 'tail1', v: [-250, -190], s: [['M-246 -214 L-372 -168 L-420 -196 L-452 -120 L-400 -96 L-366 -138 L-246 -164Z', 'A'], ['M-400 -196 L-470 -236 L-448 -160 L-486 -110 L-396 -100Z', 'Y'], ['M-280 -204 L-272 -172 M-316 -190 L-308 -158', null, 5, 'L']] },
      { n: 'tail1', p: 'body', v: [-120, -226], s: [['M-116 -272 L-258 -222 L-258 -160 L-116 -176Z', 'A'], ['M-150 -262 l-14 -36 l34 24z M-196 -246 l-16 -34 l36 22z', 'Y', 5], ['M-156 -250 L-150 -188 M-200 -234 L-194 -178', null, 5, 'L']] },
      { n: 'legF', v: [70, -130], s: [['M46 -148 h52 l-10 114 h-36z', 'G'], ['M30 -38 H126 L150 0 H22Z', 'G']] },
      { n: 'body', v: [0, -214], s: [['M-60 -346 l16 -44 l28 34 l20 -48 l30 42 l24 -40 l24 48z', 'Y'], ['M-142 -236 Q-124 -352 22 -356 Q142 -346 152 -236 Q132 -116 6 -110 Q-122 -118 -142 -236Z', 'A'], ['M20 -128 Q104 -140 140 -226 Q92 -196 34 -190 Q-20 -188 -60 -204 Q-40 -142 20 -128Z', 'B', 0], ['M-6 -140 q46 -4 84 -30 M4 -164 q50 -4 100 -32', null, 7, 'Y'], ['M-104 -288 Q-56 -334 40 -332', null, 11, 'L'], ['M-122 -214 Q-116 -160 -70 -134', null, 7, 'L'], [c(30, -262, 34), 'Y', 6, 'L', 'core'], ['M30 -288 L14 -258 L30 -236 L46 -258Z', 'E', 0]] },
      { n: 'neck', p: 'body', v: [104, -316], s: [['M62 -348 L146 -454 L214 -414 L140 -266Z', 'A'], ['M70 -372 l-30 -26 l44 -4z M98 -408 l-28 -30 l44 0z', 'Y', 5], ['M100 -350 L156 -296 M128 -388 L180 -336', null, 6, 'L']] },
      { n: 'jaw', p: 'head', v: [190, -424], s: [['M176 -426 L402 -392 L372 -352 L276 -350 L188 -380Z', 'S'], [teeth(236, -412, 8, 19, 20), 'W', 3], ['M208 -376 L356 -362', null, 6, 'L']] },
      { n: 'head', p: 'neck', v: [174, -444], s: [
        ['M136 -506 Q92 -560 22 -560 Q66 -580 104 -574 Q150 -566 176 -520Z', 'R'], ['M22 -560 Q66 -580 92 -575 L84 -552 Q54 -562 22 -560Z', 'Y', 5],
        ['M168 -520 Q140 -604 74 -650 Q132 -648 172 -612 Q208 -578 212 -520Z', 'R'], ['M74 -650 Q118 -649 148 -630 L128 -608 Q104 -632 74 -650Z', 'Y', 5],
        ['M130 -446 Q136 -532 214 -540 L300 -500 L424 -436 Q430 -414 412 -402 L238 -402 L140 -404Z', 'A'], [teeth(238, -404, 9, 19, 24, true), 'W', 4],
        ['M252 -518 Q270 -606 356 -642 Q338 -596 340 -562 Q336 -520 318 -486Z', 'R'], ['M356 -642 Q340 -602 340 -574 L302 -602 Q326 -630 356 -642Z', 'Y', 5],
        ['M160 -492 Q196 -520 236 -516', null, 9, 'L'], ['M372 -434 h22', null, 7, 'L'],
        ['M178 -502 L238 -478 M172 -456 L226 -438', 'K', 0], ['M166 -512 L236 -488 M250 -506 L314 -470', null, 9, 'Y'],
        ['M168 -494 Q206 -500 240 -466 Q200 -450 168 -494Z', 'E', 5, 'K', 'eye'], ['M250 -484 Q286 -486 314 -450 Q272 -440 250 -484Z', 'E', 5, 'K', 'eye'],
        ['M164 -450 Q196 -454 224 -424 Q188 -412 164 -450Z', 'E', 5, 'K', 'eye'], ['M240 -442 Q270 -442 292 -416 Q258 -406 240 -442Z', 'E', 5, 'K', 'eye'],
        [c(210, -476, 7), 'W', 0], [c(288, -462, 7), 'W', 0], [c(199, -434, 6), 'W', 0], [c(270, -426, 6), 'W', 0]] },
      { n: 'legN', v: [-40, -130], s: [['M-68 -152 h60 l-6 118 h-46z', 'S'], [c(-38, -146, 32), 'A'], [c(-38, -146, 12), 'Y'], ['M-96 -42 H20 L46 0 H-108Z', 'S'], ['M-6 0 l10 -24 l12 24z M22 0 l8 -22 l14 22z M-36 0 l10 -24 l12 24z', 'W', 4]] },
      { n: 'wingN', p: 'body', v: [-20, -304], s: [['M26 -296 L18 -522 L-22 -566 L-60 -640 L-66 -574 L-342 -740 L-290 -634 L-420 -592 L-296 -530 L-346 -440 L-216 -470 L-196 -372 L-122 -404 L-84 -276Z', 'B'], ['M18 -522 L-22 -566 L-60 -640 L-66 -574 L-342 -740 L-318 -694 L-70 -536 L-14 -512 L-6 -300 L26 -296Z', 'A'], ['M-8 -516 L-412 -590 M-8 -516 L-338 -446 M-8 -516 L-192 -378', null, 9], ['M8 -500 L10 -330', null, 8, 'L'], ['M-60 -640 L-66 -574 L-34 -590Z', 'S', 5], [c(-2, -514, 20), 'S'], [c(-18, -306, 32), 'S'], [c(-18, -306, 12), 'Y']] },
    ],
  });

  /* ---- standing, sliding and flapping. fly = 0 on the ground, 1 up high (the fight sets g.fly) ---- */
  const swim = (t, w) => { const s = S(t * (w ? 7 : 3)), b = S(t * 2.2); return { body: b * 1.6 + (w ? 3 : 0), y: -8 - S(t * 3.4) * 9, neck1: -b * 4, neck2: b * 6, neck: -b * 3, head: b * 3, jaw: 3, tail1: s * 10, tail2: S(t * 3 - 0.8) * 14, finNF: s * 22, finNB: -s * 20, finFF: -s * 20, finFB: s * 18, flipN: s * 20, flipF: -s * 18 }; };
  const wings = (t, w) => { const fast = w || 0, f = S(t * 8.5); return { body: -2 + (fast ? 6 : 0), wingN: f * 30, wingF: f * 28, neck: -f * 3, head: 2 + S(t * 2) * 2, jaw: 3, legN: 10 + S(t * 3) * 6, legF: 16 + S(t * 3 + 1) * 6, tail1: S(t * 3) * 6 }; };
  for (const k of ['nell', 'fin', 'maw']) Cast.IDLE[k] = swim; for (const k of ['beaky', 'stilts', 'thunder', 'skysoarer']) Cast.IDLE[k] = wings;
  const shake = (t, u) => S(t * 34) * 1.7 * u, flap = (t, v, z) => ({ wingN: S(t * v) * z, wingF: S(t * v) * z * 0.94 }), P = (...o) => Object.assign({}, ...o);
  Object.assign(Cast.MOVE, {
    /* sea */
    lash: [(t, u) => ({ body: -6, neck1: -44, neck2: -34, head: 40, jaw: 8, x: -40, y: -10 }), { body: 8, neck1: 52, neck2: 34, head: -34, jaw: 30, x: 70 }],
    lash2: [(t, u) => ({ body: 4, neck1: 40, neck2: 20, head: -20, x: 0 }), { body: -4, neck1: -14, neck2: 66, head: -20, jaw: 26, x: 84 }],
    snatch: [(t, u) => ({ body: -8, neck1: -58, neck2: -20 + S(t * 9) * 6, head: 60, jaw: 26, x: -60, tail1: 20 }), { body: 12, neck1: 74, neck2: 30, head: -50, jaw: -2, x: 90 }],
    spit: [(t, u) => ({ body: -8, neck1: -20, neck2: -26, neck: -18, head: -10 + 10 * u, big: 0.04 + 0.05 * u, jaw: 2, x: -30 }), { body: 6, neck1: 20, neck2: 16, neck: 14, head: 0, jaw: 34, x: 10 }],
    tide: [(t, u) => ({ y: -16 - 60 * ramp(u, 0.2, 0.8), body: -14, neck1: -26, neck2: -20, neck: -16, head: -10, jaw: 20, finNF: -70, finNB: -60, finFF: -66, finFB: -56, flipN: -70, flipF: -60, tail1: 30, tail2: 30 }), { y: 6, body: 12, neck1: 30, neck2: 10, neck: 12, finNF: 40, finNB: 40, finFF: 40, finFB: 36, flipN: 44, flipF: 40, tail1: -26, tail2: -30, x: 40 }],
    flop: [(t, u) => ({ y: -1700 * ramp(u, 0.05, 0.36), by: u < 0.08 ? 40 : 0, body: -30, tail1: 40, neck1: -20 }), { y: 14, body: 6, big: 0.05, neck1: 40, neck2: 20, neck: 20, finNF: 60, finNB: -60, flipN: 50, tail1: -30, jaw: 30 }],
    pool: [(t, u) => ({ r: S(t * (8 + 20 * u)) * 3 * u, y: -20, big: 0.02 + 0.12 * u, neck1: -20 + S(t * 14) * 10, neck2: -30, neck: -20, head: -34, jaw: 14 + S(t * 20) * 10, tail1: S(t * 18) * 30, tail2: S(t * 18 - 1) * 34, flipN: S(t * 18) * 40 }), { big: -0.05, body: 8, neck1: 30, neck2: 20, neck: 20, jaw: 44, x: 30 }],
    skim: [(t, u) => ({ x: -80 * ramp(u, 0, 0.6), body: -8, head: 10, jaw: 14, tail1: S(t * 26) * 22, flipN: -30 }), { x: 110, body: 6, head: -6, jaw: -2, tail1: -30, flipN: 30, y: -14 }],
    skim2: [(t, u) => ({ x: 20, body: 10, head: -14, jaw: 22, tail1: 30 }), { x: 120, body: -10, head: 14, jaw: -2, tail1: -24, y: -26 }],
    fluke: [(t, u) => ({ body: 14, tail1: 50 + S(t * 12) * 8, tail2: 30, head: 14, x: -10 }), { body: -14, tail1: -70, tail2: -50, head: -10, x: 70, y: -14 }],
    torpedo: [(t, u) => ({ x: -130 * ramp(u, 0, 0.55), body: 2, head: 0, tail1: S(t * 40) * 34 * u, tail2: S(t * 40) * 30, flipN: -60, flipF: -60, finNF: -50, finNB: -50, jaw: 0, y: 4 }), t => ({ x: 40, body: 4, tail1: S(t * 60) * 30, tail2: S(t * 60) * 30, flipN: -80, jaw: 24, neck: 10 })],
    chomp: [(t, u) => ({ body: -8, neck: -24, head: -26, jaw: 46 + S(t * 12) * 5, x: -50 }), { body: 8, neck: 20, head: 6, jaw: -6, x: 90 }],
    chomp2: [(t, u) => ({ body: 6, neck: 20, head: -30, jaw: 50, x: 0 }), { body: -4, neck: -8, head: 14, jaw: -6, x: 100 }],
    deathroll: [(t, u) => ({ x: -70 * u, body: -10, jaw: 44, neck: -20, head: -14, finNF: -60, finNB: -60, r: S(t * 30) * 3 * u }), t => ({ x: 90, body: 6, jaw: 0, r: t * 900 % 360, finNF: 60, finNB: -60 })],
    geyser: [(t, u) => ({ body: 40 * ramp(u, 0, 0.2), by: 120 * ramp(u, 0, 0.24), neck: 30, head: 20 }), { y: -120, body: -46, neck: -30, head: -30, jaw: 54, finNF: -80, finNB: -60, tail1: 40, tail2: 40 }],
    /* sky: they come down to do these */
    pecks: [(t, u) => P({ body: -14, neck: -40, head: 34, jaw: 4, x: -50, y: -40 + 40 * u }, flap(t, 16, 30)), { body: 16, neck: 34, head: -4, jaw: -2, x: 80, wingN: -30, wingF: -26 }],
    pecks2: [(t, u) => ({ body: 4, neck: -20, head: 24, jaw: 20, x: 10, wingN: 20, wingF: 20 }), { body: 18, neck: 40, head: -10, jaw: -2, x: 96, wingN: -40, wingF: -36 }],
    clap: [(t, u) => ({ y: -40 * (1 - u), body: -10, wingN: 52 + S(t * 12) * 6, wingF: 56, neck: -10, head: 8, x: -40 }), { body: 12, wingN: -96, wingF: -80, neck: 14, head: 4, x: 70 }],
    feathers: [(t, u) => P({ body: -26, neck: 20, head: 14, x: -30 }, flap(t, 24, 24), { tail1: 16 }), { body: 6, wingN: -60, wingF: -54, head: 6, x: 0 }],
    eggs: [(t, u) => P({ body: -8, by: 10 * u, neck: 26, head: 30, legN: -10, legF: -10, big: 0.05 * u }, flap(t, 20, 34)), t => P({ body: 6, y: -30, neck: 20, head: 20 }, flap(t, 20, 30))],
    snipe: [(t, u) => P({ y: -1500 * ramp(u, 0, 0.34), body: -20, neck: -10 }, flap(t, 30, 40)), { y: 10, body: 40, neck: 26, head: 0, jaw: 24, wingN: 60, wingF: 54, legN: -30, legF: -30 }],
    gust: [(t, u) => P({ body: -34, neck: 26, head: 16, jaw: 6, x: -40, tail1: 24 }, flap(t, 24, 60)), t => P({ body: -10, jaw: 20, x: 20 }, flap(t, 40, 66))],
    stab: [(t, u) => ({ body: -12, neck: -46, head: 44 + S(t * 9) * 4, jaw: 0, x: -40, wingN: 16, wingF: 20, legN: 12 }), { body: 16, neck: 58, head: -34, jaw: 0, x: 90, wingN: -20, wingF: -16 }],
    stab2: [(t, u) => ({ body: 4, neck: 10, head: 0, jaw: 16, x: 10 }), { body: 20, neck: 72, head: -44, jaw: 0, x: 104, wingN: -24, wingF: -20 }],
    stamp: [(t, u) => P({ body: -14, legN: -58, legNY: -80 * ramp(u, 0, 0.6), neck: -14, head: 10, x: -20 }, flap(t, 14, 26)), { body: 10, legN: 6, neck: 18, wingN: -30, wingF: -30, y: 4 }],
    bolts: [(t, u) => P({ body: -24, neck: -26, head: -38, jaw: 26 + S(t * 30) * 8, wingN: 50, wingF: 54, big: 0.02 + 0.06 * u, r: shake(t, u) }), { body: 8, neck: 20, head: 6, jaw: 40, wingN: -40, wingF: -36 }],
    /* Skysoarer: a jab for every horn, a beam for every eye */
    gore: [(t, u) => P({ body: -16, neck: -34, head: 40, jaw: 4, x: -70, y: -50 + 50 * u }, flap(t, 14, 26)), { body: 18, neck: 30, head: 24, jaw: -2, x: 90, wingN: -34, wingF: -30 }],
    gore2: [(t, u) => ({ body: 2, neck: -26, head: 30, jaw: 8, x: 0, wingN: 24, wingF: 24 }), { body: 20, neck: 36, head: 12, jaw: -2, x: 110, wingN: -40, wingF: -36 }],
    gore3: [(t, u) => ({ body: 24, neck: 40, head: 26, jaw: 6, x: 0, y: 6, wingN: -30, wingF: -28 }), { body: -24, neck: -44, head: -34, jaw: 30, x: 110, y: -40, wingN: 40, wingF: 44 }], // the last one tosses him up
    gaze: [(t, u) => P({ body: -14, neck: 14, head: 10, jaw: 2, x: -30, big: 0.02 + 0.04 * u, r: shake(t, u) }, flap(t, 18, 20)), { body: -20, neck: -10, head: -4, jaw: 26, x: -60, wingN: 30, wingF: 34 }],
    nightwing: [(t, u) => P({ body: -28, neck: -18, head: 24, jaw: 6, x: -40, y: -60 * u, tail1: 24, tail2: 20, big: 0.04 * u, r: shake(t, u) }, { wingN: 60 + S(t * 20) * 6, wingF: 64 }), { body: 16, neck: 30, head: -10, jaw: 44, x: 40, y: 0, wingN: -90, wingF: -80, tail1: -20 }],
    cawing: [(t, u) => ({ body: -20, neck: -24, head: -40, jaw: 20 + S(t * (12 + 24 * u)) * 16, wingN: 34, wingF: 40, big: 0.02 + 0.12 * u, r: shake(t, u) }), { body: 8, neck: 28, head: 0, jaw: 42, wingN: -30, wingF: -26, big: -0.05 }],
  });
  const seaDaze = t => ({ body: 8, r: S(t * 8) * 2.5, y: 0, neck1: 34 + S(t * 8) * 6, neck2: 14, neck: 18, head: 24, jaw: 24, tail1: -14, tail2: -20, finNF: 50, finNB: -50, flipN: 50 }), skyDaze = t => ({ body: 8, r: S(t * 8.5) * 2.5, neck: 34 + S(t * 8) * 6, head: 22, jaw: 24, wingN: -70 + S(t * 8) * 5, wingF: -62, tail1: -10 });
  for (const k of ['nell', 'fin', 'maw']) Cast.STATE[k] = { stun: seaDaze, thrown: { r: -24, neck1: -40, neck2: -30, neck: -20, head: -20, jaw: 34, tail1: 40, finNF: -50, finNB: 40 }, roar: t => ({ body: -14, y: -30, neck1: -16, neck2: -20, neck: -20, head: -24 + S(t * 42) * 3, jaw: 40, tail1: 30, tail2: 30, finNF: -50, finNB: -40, flipN: -50 }) };
  for (const k of ['beaky', 'stilts', 'thunder', 'skysoarer']) Cast.STATE[k] = { stun: skyDaze, thrown: { r: -26, neck: -30, head: -20, jaw: 34, wingN: -50, wingF: 34, legN: -30, legF: 26 }, roar: t => P({ body: -18, neck: -20, head: -28 + S(t * 42) * 3, jaw: 40 }, flap(t, 20, 50)) };
  Object.assign(Cast.EYES, { nell: [262, -504], fin: [164, -146], maw: [286, -256], beaky: [116, -278], stilts: [158, -482], thunder: [204, -372], skysoarer: [238, -458] });
  Cast.NEW.push('nell', 'fin', 'maw', 'beaky', 'stilts', 'thunder', 'skysoarer');
  Object.assign(Cast.SIZE, { nell: { top: -560, mid: -180, need: 640, big: true }, fin: { top: -400, mid: -140, need: 460 }, maw: { top: -480, mid: -190, need: 560, big: true }, beaky: { top: -430, mid: -160, need: 760 }, stilts: { top: -580, mid: -250, need: 900, big: true }, thunder: { top: -560, mid: -210, need: 900, big: true }, skysoarer: { top: -690, mid: -250, need: 1000, big: true } });
})(window);
