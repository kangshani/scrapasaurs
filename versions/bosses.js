/* The six row bosses: how they look, stand and move. Each opens when the three fights on his row are won.
   Their fights are in showdown/core.js. */
(function (root) {
  const Art = root.SSArt, Cast = root.SSCast, S = Math.sin, up = v => Math.max(0, v), c = (x, y, r) => [x, y, r], ramp = (u, a, b) => { u = Math.max(0, Math.min(1, (u - a) / (b - a))); return u * u * (3 - 2 * u); };
  const G = { S: '#8C959C', G: '#5F6870', W: '#FFF6DC', E: '#FFE27A', R: '#D2452F', K: Art.INK };
  const skull = (n, p, x, y, z, src) => ({ n, p, v: [x, y], o: [x - 62 * z, y + 262 * z, z], s: src, raw: true });
  Object.assign(Cast.PAL, {
    steg: Object.assign({}, G, { A: '#4E7F4B', B: '#345A34', L: '#A5CF9A', Y: '#E9A92F' }),
    raptor: Object.assign({}, G, { A: '#D13F7D', B: '#96275A', L: '#F7A3C8', Y: '#37C2B4', S: '#A7AEB8' }),
    digger: Object.assign({}, G, { A: '#F0B429', B: '#C2861A', L: '#FFE39C', Y: '#3F4A52', S: '#7C868D' }),
    drill: Object.assign({}, G, { A: '#A9633A', B: '#7A4325', L: '#E3A57E', Y: '#5AC1D8', S: '#9AA6AE' }),
    blimp: Object.assign({}, G, { A: '#E8E1CF', B: '#C9BFA6', L: '#FFFFFF', Y: '#D2452F', S: '#8FA0AC' }),
    king: Object.assign({}, G, { A: '#C9D3DA', B: '#8E9BA5', L: '#FFFFFF', Y: '#F2B632', S: '#5D6B78', G: '#3C4752', R: '#8C1F3A' }),
  });
  Object.assign(Cast.HIGH, { steg: 330, raptor: 330, digger: 560, drill: 330, blimp: 560, king: 560 });
  const quad = (z, x1, x2) => (n, x, k, f) => ({ n, v: [x, -78], s: [[`M${x - 26} -82 h52 v62 h-52z`, k], [`M${x - 34} -28 h66 l8 28 h-80z`, f]] });
  Object.assign(Cast.PARTS, {
    /* Old Smokestack: a stegosaurus with a row of chimneys for plates. */
    steg: () => { const leg = quad(); return [
      leg('legFB', -78, 'G', 'G'), leg('legFF', 92, 'G', 'G'),
      { n: 'body', v: [-90, -78], s: [...[[-104, 0.8, -10], [-46, 1.05, -4], [18, 1.1, 3], [78, 0.8, 9]].flatMap(([x, z, t]) => { const b = -206, h = 104 * z, w = 25 * z; return [[`M${x - w} ${b + 20} L${x - w * 0.86 + t} ${b - h} h${w * 1.72} L${x + w} ${b + 20}Z`, 'S'], [`M${x - w * 1.25 + t} ${b - h - 20} h${w * 2.5} v22 h${-w * 2.5}z`, 'G'], [`M${x - w * 0.92 + t * 0.5} ${b - h * 0.56} h${w * 1.84}`, null, 11, 'R']]; }),
        ['M-154 -96 Q-146 -222 0 -236 Q128 -230 152 -118 L138 -62 L-136 -62Z', 'A'], ['M-152 -108 L150 -112 L138 -62 L-136 -62Z', 'B', 0], ['M-112 -158 Q-66 -204 20 -208', null, 9, 'L'], ['M-64 -168 h92 v50 h-92z', 'G'], ['M-54 -156 h72 M-54 -143 h72 M-54 -130 h72', null, 6, 'Y'], [c(84, -150, 17), 'S'], ['M74 -150 h20', null, 4]] },
      leg('legNB', -104, 'S', 'Y'), leg('legNF', 66, 'S', 'Y'),
      { n: 'tail1', p: 'body', v: [-138, -122], s: [['M-134 -164 L-226 -140 L-226 -98 L-134 -78Z', 'S'], ['M-172 -152 L-170 -90 M-200 -145 L-198 -94', null, 4]] },
      { n: 'tail2', p: 'tail1', v: [-226, -118], s: [['M-262 -138 L-292 -206 L-240 -140Z M-300 -132 L-344 -190 L-282 -138Z M-262 -98 L-292 -30 L-240 -96Z M-300 -104 L-344 -46 L-282 -98Z', 'W'], ['M-222 -142 L-318 -128 Q-334 -118 -318 -108 L-222 -96Z', 'A']] },
      { n: 'head', p: 'body', v: [134, -122], s: [['M120 -160 L176 -168 Q232 -158 250 -118 L238 -84 L148 -74 Q116 -104 120 -160Z', 'A'], ['M182 -104 L250 -112 L238 -84 L166 -78Z', 'S'], ['M196 -96 h34', null, 5], ['M124 -162 L186 -176 L206 -154 L136 -138Z', 'Y'], [c(180, -128, 15), 'E', 5, 'K', 'eye'], [c(186, -127, 6), 'K', 0]] },
    ]; },
    /* Razor Queen: a long, low raptor, all claws and feathers. */
    raptor: () => [
      { n: 'tail2', p: 'tail1', v: [-196, -204], s: [['M-190 -222 L-346 -238 L-312 -214 L-356 -196 L-192 -186Z', 'Y']] }, { n: 'tail1', p: 'body', v: [-88, -196], s: [['M-86 -226 L-204 -222 L-204 -186 L-86 -162Z', 'S'], ['M-124 -222 L-122 -170 M-160 -222 L-158 -178', null, 4]] },
      { n: 'legF', v: [34, -150], s: [['M8 -164 L62 -160 L30 -96 L58 -34 L28 -28 L-2 -94Z', 'G'], ['M20 -34 H84 L98 0 H14Z', 'G']] },
      { n: 'armF', p: 'body', v: [80, -206], s: [['M66 -214 L98 -206 L128 -158 L108 -146 L70 -186Z', 'G'], ['M104 -164 L168 -148 L210 -96 L150 -122 L108 -140Z', 'S']] },
      { n: 'body', v: [-6, -160], s: [['M-60 -240 L-92 -290 L-30 -252 L-34 -306 L16 -256 L32 -300 L56 -244Z', 'Y'], ['M-108 -200 Q-86 -254 6 -252 Q96 -254 112 -214 Q96 -148 20 -140 Q-78 -142 -108 -200Z', 'A'], ['M-106 -194 L108 -200 Q92 -148 20 -140 Q-74 -142 -106 -194Z', 'B', 0], ['M-62 -224 Q-20 -238 50 -236', null, 8, 'L'], [c(38, -196, 18), 'Y'], [c(-34, -194, 13), 'S']] },
      { n: 'neck', p: 'body', v: [92, -222], s: [['M72 -246 L124 -304 L158 -282 L112 -198Z', 'S'], ['M94 -258 L128 -226 M112 -280 L144 -252', null, 4]] },
      { n: 'jaw', p: 'head', v: [136, -286], s: [['M136 -286 L258 -268 L246 -248 L148 -260Z', 'B'], ['M168 -280 l8 -13 l9 15 l9 -13 l9 15 l9 -12 l9 14z', 'W', 3]] },
      { n: 'head', p: 'neck', v: [138, -294], s: [['M124 -322 L56 -376 L82 -344 L36 -352 L104 -302Z M142 -336 L104 -400 L166 -344Z', 'Y'], ['M112 -308 Q124 -348 168 -346 L262 -308 Q280 -298 270 -280 L128 -276Z', 'A'], ['M176 -280 l9 19 l9 -19 l9 19 l9 -19 l9 18 l9 -19 l9 17 l9 -18', 'W', 3], ['M150 -330 L204 -312', 'K', 7], [c(178, -306, 14), 'E', 5, 'K', 'eye'], [c(183, -305, 6), 'K', 0]] },
      { n: 'legN', v: [-22, -154], s: [['M-54 -172 L14 -172 L22 -120 L-16 -90 L12 -36 L-20 -28 L-54 -92Z', 'S'], [c(-20, -152, 33), 'Y'], [c(-20, -152, 14), 'S'], ['M-34 -34 H34 L46 0 H-42Z', 'S'], ['M34 -26 Q74 -70 82 -18 Q62 -34 44 -4Z', 'W']] },
      { n: 'armN', p: 'body', v: [66, -200], s: [['M48 -210 L84 -202 L116 -150 L94 -136 L50 -178Z', 'S'], ['M90 -158 L170 -138 L232 -70 L150 -106 L92 -130Z', 'W'], ['M112 -142 L186 -112', null, 4, 'S']] },
    ],
    /* Big Digger: an upright, long-necked builder with shovels for hands. */
    digger: () => { const shovel = (n, x, y, k) => ({ n, p: 'body', v: [x, y], s: [[`M${x - 26} ${y - 12} L${x + 6} ${y - 30} L${x + 158} ${y + 34} L${x + 142} ${y + 72}Z`, k], [`M${x + 34} ${y - 2} L${x + 116} ${y + 34}`, null, 9, 'W'], [c(x, y, 29), k === 'G' ? 'G' : 'Y'], [c(x, y, 11), 'S'], [`M${x + 122} ${y + 16} L${x + 250} ${y - 6} L${x + 262} ${y + 86} L${x + 206} ${y + 122} L${x + 128} ${y + 86}Z`, 'S'], [`M${x + 250} ${y - 8} l30 14 l-26 14 l30 16 l-26 14 l28 18 l-26 18z`, 'W', 4]] }); return [
      { n: 'tail1', p: 'body', v: [-112, -160], s: [['M-106 -210 L-238 -128 L-262 -96 L-216 -92 L-104 -112Z', 'S'], ['M-150 -184 L-144 -106 M-190 -158 L-182 -98', null, 5]] },
      { n: 'legF', v: [62, -128], s: [['M26 -130 h72 v96 h-72z', 'G'], ['M14 -38 H124 L136 0 H8Z', 'G']] }, shovel('armF', 104, -330, 'G'),
      { n: 'neck', p: 'body', v: [52, -372], s: [['M26 -378 L64 -520 L112 -510 L96 -350Z', 'S'], ['M38 -414 L98 -398 M48 -450 L102 -434 M58 -486 L108 -472', null, 6]] },
      { n: 'jaw', p: 'head', v: [98, -514], s: [['M94 -512 L204 -500 L190 -474 L104 -484Z', 'B']] },
      { n: 'head', p: 'neck', v: [90, -520], s: [['M54 -528 Q58 -578 116 -578 L206 -548 Q226 -536 214 -506 L66 -502Z', 'A'], ['M50 -560 Q58 -612 112 -612 Q158 -608 164 -566 L190 -560 V-548 L48 -552Z', 'R'], ['M106 -610 v48', null, 7, 'W'], ['M104 -552 L156 -538', 'K', 7], [c(134, -530, 15), 'E', 5, 'K', 'eye'], [c(140, -529, 6), 'K', 0], ['M194 -532 h10', null, 5]] },
      { n: 'body', v: [0, -130], s: [['M-124 -350 h36 v66 h-36z M-76 -384 h36 v80 h-36z', 'G'], ['M-134 -362 h56 v16 h-56z M-86 -396 h56 v16 h-56z', 'S'], ['M-144 -206 Q-150 -346 -20 -386 Q104 -400 128 -300 L136 -170 Q124 -98 0 -96 Q-126 -98 -144 -206Z', 'A'], ['M-146 -196 L136 -200 Q132 -98 0 -96 Q-130 -98 -146 -196Z', 'Y', 0], ['M-140 -196 l40 0 l-50 60 M-60 -196 h44 l-86 96 M28 -196 h44 l-90 98 M118 -198 l-86 98', null, 15, 'A'], ['M-104 -276 Q-72 -338 -8 -354', null, 10, 'L'], [c(34, -282, 40), 'K', 6, 'Y', 'core'], ['M8 -282 h52 M34 -308 v52', null, 7, 'A']] },
      { n: 'legN', v: [-52, -128], s: [['M-92 -130 h80 v98 h-80z', 'S'], ['M-92 -98 h80 M-92 -70 h80', null, 5], ['M-106 -38 H14 L28 0 H-114Z', 'Y']] }, shovel('armN', 58, -304, 'S'),
    ]; },
    /* Drillhorn: a stout tunneller with a drill for a nose and a lamp on his helmet. */
    drill: () => { const dr = (x, y, z, k) => [[`M${x} ${y - 40 * z} L${x + 128 * z} ${y} L${x} ${y + 40 * z}Z`, k], [`M${x + 24 * z} ${y - 32 * z} L${x + 36 * z} ${y + 28 * z} M${x + 56 * z} ${y - 22 * z} L${x + 66 * z} ${y + 19 * z} M${x + 86 * z} ${y - 13 * z} L${x + 94 * z} ${y + 10 * z}`, null, 6]]; return [
      { n: 'tail1', p: 'body', v: [-96, -124], s: [['M-90 -168 L-186 -98 L-198 -66 L-92 -84Z', 'S'], ['M-126 -140 L-120 -80 M-156 -118 L-150 -74', null, 4]] },
      { n: 'legF', v: [46, -92], s: [['M18 -94 h56 v66 h-56z', 'G'], ['M8 -32 H92 L104 0 H2Z', 'G']] },
      { n: 'armF', p: 'body', v: [76, -160], s: [['M66 -176 L118 -168 L118 -130 L66 -138Z', 'G'], ...dr(114, -148, 0.8, 'G')] },
      { n: 'body', v: [0, -96], s: [['M-112 -250 Q-136 -210 -120 -150 L-84 -160 L-80 -236Z', 'G'], ['M-118 -138 Q-124 -258 -10 -266 Q100 -262 104 -160 Q100 -68 -8 -66 Q-108 -68 -118 -138Z', 'A'], ['M-118 -140 L104 -148 Q96 -68 -8 -66 Q-108 -68 -118 -140Z', 'B', 0], ['M-82 -206 Q-54 -242 8 -246', null, 9, 'L'], ['M-34 -190 h84 v58 h-84z', 'S'], ['M-20 -176 h56 M-20 -161 h56 M-20 -146 h56', null, 5, 'Y']] },
      { n: 'head', p: 'body', v: [66, -224], s: [...dr(170, -238, 1.05, 'S'), ['M36 -262 Q44 -310 104 -312 L174 -286 L182 -196 L96 -184 Q40 -200 36 -262Z', 'A'], ['M156 -286 h26 v92 h-26z', 'Y'], ['M26 -270 Q36 -346 102 -346 Q160 -342 168 -284 L26 -270Z', 'Y'], ['M44 -290 Q58 -322 96 -326', null, 8, 'W'], [c(132, -326, 21), 'E'], [c(132, -326, 9), 'W', 0], ['M98 -262 L146 -246', 'K', 7], [c(122, -236, 15), 'E', 5, 'K', 'eye'], [c(128, -235, 6), 'K', 0]] },
      { n: 'legN', v: [-38, -94], s: [['M-70 -96 h62 v68 h-62z', 'S'], [c(-38, -92, 30), 'Y'], [c(-38, -92, 12), 'S'], ['M-82 -32 H12 L24 0 H-90Z', 'S']] },
      { n: 'armN', p: 'body', v: [46, -150], s: [['M34 -168 L96 -158 L96 -116 L34 -126Z', 'S'], ['M88 -174 h28 v74 h-28z', 'Y'], ...dr(114, -137, 1, 'S')] },
    ]; },
    /* Captain Blimp: a balloon with a dinosaur's neck, a propeller and a basket full of cannons. */
    blimp: () => [
      { n: 'finF', p: 'body', v: [-196, -396], s: [['M-170 -430 L-262 -520 L-316 -508 L-262 -410Z', 'Y']] },
      { n: 'prop', p: 'body', v: [-286, -372], s: [['M-300 -372 q-26 -64 14 -112 q38 48 -4 112z M-300 -372 q-26 64 14 112 q38 -48 -4 -112z', 'W'], [c(-289, -372, 19), 'G']] },
      { n: 'gondola', p: 'body', v: [0, -270], s: [['M-96 -300 L-84 -226 M96 -300 L84 -226', null, 9, 'G'], ['M-108 -236 H108 L88 -160 H-88Z', 'S'], ['M-100 -212 H100', null, 7, 'Y'], [c(-44, -190, 13), 'E'], [c(0, -190, 13), 'E'], [c(44, -190, 13), 'E']] },
      { n: 'cannon', p: 'gondola', v: [84, -194], s: [['M70 -218 L176 -212 L176 -176 L70 -170Z', 'G'], ['M166 -222 h22 v56 h-22z', 'S'], [c(84, -194, 26), 'Y']] },
      { n: 'body', v: [0, -372], s: [['M-286 -372 Q-206 -500 10 -502 Q196 -496 232 -376 Q196 -260 10 -254 Q-206 -256 -286 -372Z', 'A'], ['M-284 -366 L232 -372 Q196 -260 10 -254 Q-206 -256 -284 -366Z', 'B', 0], ['M-150 -478 Q-196 -372 -150 -276 M-20 -502 Q-50 -376 -20 -254 M112 -486 Q140 -376 112 -268', null, 6], ['M-60 -470 Q20 -488 92 -466', null, 12, 'L'], ['M-108 -414 h108 l-18 30 l18 30 h-108z', 'Y']] },
      { n: 'neck', p: 'body', v: [204, -384], s: [['M186 -420 L272 -474 L302 -436 L212 -346Z', 'S'], ['M210 -430 L240 -380 M238 -450 L268 -406', null, 5]] },
      { n: 'jaw', p: 'head', v: [276, -442], s: [['M274 -440 L390 -424 L372 -396 L286 -408Z', 'B'], ['M306 -434 l10 -14 l10 16 l10 -14 l10 16 l10 -13 l9 15z', 'W', 3]] },
      { n: 'head', p: 'neck', v: [272, -456], s: [['M244 -468 Q250 -514 304 -514 L388 -480 Q408 -468 398 -438 L256 -436Z', 'A'], ['M236 -496 Q252 -556 306 -550 Q350 -544 348 -508 L378 -496 L374 -484 L238 -484Z', 'S'], ['M242 -500 L350 -506', null, 9, 'Y'], [c(294, -528, 11), 'Y'], [c(322, -468, 17), 'E', 5, 'K', 'eye'], [c(328, -467, 7), 'K', 0], ['M344 -444 q26 18 52 -8 q-8 34 -40 28z', 'K', 3]] },
      { n: 'finN', p: 'body', v: [-196, -350], s: [['M-160 -372 L-272 -284 L-322 -300 L-250 -384Z', 'Y'], ['M-190 -366 L-270 -304', null, 5]] },
    ],
    /* King Chrome: a T. rex in shining armour, with a crown, a sword and a hammer. */
    king: () => [
      { n: 'cape', p: 'body', v: [-40, -372], s: [['M-10 -384 L-92 -372 Q-196 -250 -216 -64 L-168 -86 L-142 -48 L-104 -84 L-70 -52 L-30 -120Z', 'R'], ['M-90 -330 Q-150 -220 -166 -110 M-56 -320 Q-96 -220 -104 -110', null, 5]] },
      { n: 'tail1', p: 'body', v: [-92, -188], s: [['M-88 -234 L-226 -162 L-284 -108 L-200 -112 L-86 -138Z', 'S'], ['M-128 -210 L-122 -130 M-168 -188 L-162 -120', null, 5]] },
      { n: 'legF', v: [58, -146], s: [['M20 -150 L96 -146 L82 -88 L98 -38 L40 -38 L26 -90Z', 'G'], ['M28 -40 H126 L142 0 H20Z', 'G']] },
      { n: 'armF', p: 'body', v: [92, -310], s: [['M74 -336 L118 -330 L172 -276 L148 -252 L76 -292Z', 'G'], ['M132 -300 L156 -318 L250 -196 L226 -178Z', 'B'], ['M196 -196 L286 -264 L332 -204 L240 -134Z', 'G'], ['M214 -190 L292 -248', null, 8, 'L']] },
      { n: 'body', v: [0, -150], s: [['M-116 -196 Q-122 -350 -10 -378 Q108 -380 122 -270 Q118 -128 4 -120 Q-104 -124 -116 -196Z', 'A'], ['M-116 -200 L120 -222 Q108 -126 4 -120 Q-104 -124 -116 -200Z', 'B', 0], ['M-82 -272 Q-58 -340 6 -354', null, 11, 'L'], ['M-104 -214 L118 -232 L114 -202 L-100 -184Z', 'Y'], ['M36 -340 L78 -330 L74 -274 L48 -252 L20 -280Z', 'R'], ['M48 -324 v52 M30 -302 h38', null, 6, 'Y'], [c(6, -208, 17), 'Y', 5, 'K', 'core']] },
      { n: 'neck', p: 'body', v: [70, -356], s: [['M44 -380 L106 -430 L144 -396 L98 -324Z', 'S'], ['M66 -392 L104 -346 M88 -412 L126 -370', null, 5]] },
      skull('jaw', 'head', 116, -420, 1.05, Cast.jaw.map(q => q)), skull('head', 'neck', 116, -420, 1.05, Cast.skull.map(q => q)),
      { n: 'crown', p: 'head', v: [116, -420], o: [116 - 62 * 1.05, -420 + 262 * 1.05, 1.05], s: [['M30 -316 L20 -380 L52 -350 L76 -396 L100 -350 L134 -380 L128 -316Z', 'Y'], [c(78, -334, 9), 'R', 4], ['M34 -300 L134 -300 L186 -286 L178 -270 L118 -276 L40 -272Z', 'S'], [c(97, -287, 13), 'E', 4, 'K', 'eye'], [c(101, -286, 6), 'K', 0]] },
      { n: 'legN', v: [-38, -150], s: [['M-92 -152 L-40 -96 L-58 -36 L8 -36 L34 -92 L22 -152Z', 'S'], [c(-36, -152, 52), 'A'], [c(-36, -152, 24), 'Y'], ['M-78 -40 H50 L74 0 H-86Z', 'A'], ['M26 0 l8 -18 M50 0 l6 -18', null, 5]] },
      { n: 'armN', p: 'body', v: [56, -296], s: [['M38 -324 L84 -318 L146 -262 L122 -236 L42 -278Z', 'S'], [c(58, -302, 33), 'A'], ['M118 -262 L140 -284 L360 -386 L388 -384 L372 -360 L154 -246Z', 'L'], ['M160 -270 L352 -364', null, 4, 'B'], ['M114 -292 L158 -230', null, 16, 'Y'], [c(134, -258, 17), 'S']] },
    ],
  });

  const walk = (t, w, v) => w ? S(t * v) : 0;
  const biped = v => (t, w) => { const s = walk(t, w, v), b = S(t * 2.3); return { body: b * 0.8, neck: -b * 2, head: b * 2.4, jaw: 3, armN: b * 5 + s * 10, armF: -b * 5 - s * 10, tail1: S(t * 1.9) * 6, tail2: S(t * 1.9 - 0.7) * 8, cape: S(t * 2.2) * 5 + s * 5, legN: s * 24, legF: -s * 24, y: w ? -Math.abs(s) * 7 : 0 }; };
  Object.assign(Cast.IDLE, {
    steg: (t, w) => { const v = walk(t, w, 8), b = S(t * 2.2); return { body: b * 0.7, head: b * 3, tail1: 4 + b * 5, tail2: S(t * 1.8) * 9, legNB: v * 22, legNF: -v * 22, legFB: -v * 22, legFF: v * 22, y: w ? -Math.abs(v) * 5 : 0 }; },
    raptor: biped(12), digger: biped(6), drill: biped(9), king: biped(7),
    blimp: (t, w) => ({ y: -16 - S(t * 2.4) * 20, body: S(t * 1.7) * 2 + (w ? 5 : 0), prop: t * 900 % 360, neck: S(t * 2) * 5, head: S(t * 2.3) * 4, jaw: 3, gondola: S(t * 1.7 + 1) * 4, cannon: S(t * 1.3) * 8, finN: S(t * 2) * 6, finF: S(t * 2 + 1) * 6 }),
  });
  const shake = (t, u) => S(t * 34) * 1.7 * u;
  /* Wind-up, then strike. Each wind-up pulls back the thing that is about to hit him. */
  Object.assign(Cast.MOVE, {
    /* Old Smokestack */
    bash: [(t, u) => ({ body: 8, by: 8, head: 42, headX: -14, x: -60 * ramp(u, 0, 0.6), tail1: 14, legNF: 16 }), { body: -8, head: -34, x: 64, tail1: -8 }],
    swat: [(t, u) => ({ body: 6, tail1: 44 + S(t * 10) * 8, tail2: 34 + S(t * 10 - 0.6) * 12, head: 22, x: -20 }), { body: -7, tail1: -62, tail2: -44, head: -10, x: 70 }],
    ram: [(t, u) => ({ body: 11, by: 12, head: 48, x: -120 * ramp(u, 0, 0.55), legNF: 14 + S(t * 14) * 34, legNFY: -26 * up(Math.cos(t * 14)), tail1: 26 }), t => ({ body: 6, head: 26, x: 30, legNF: S(t * 38) * 46, legNB: -S(t * 38) * 46, legFF: -S(t * 38) * 46, legFB: S(t * 38) * 46, tail1: -14 })],
    plates: [(t, u) => ({ body: 16, by: 18, head: 34, r: shake(t, 0.7), tail1: 24, x: -24 }), { body: -12, by: -8, head: -18, tail1: -16, x: 12 }],
    chimney: [(t, u) => ({ by: 34, body: 3, head: 46, big: 0.02 + 0.13 * u, r: shake(t, u), legNB: 24, legFB: 24, legNF: -24, legFF: -24 }), { by: -12, big: -0.05, head: -26, body: -4, y: -16 }],
    stoke: [(t, u) => ({ by: 20, body: -9, head: -30 + S(t * 18) * 6, big: 0.02 + 0.12 * u, r: shake(t, u), tail1: 30, tail2: 20 }), { by: -10, big: -0.05, head: 20, body: 8, x: 40 }],
    /* Razor Queen */
    zip: [(t, u) => ({ body: 16, neck: 14, head: -8, armN: -80, armF: -70, tail1: -10, x: -10, by: 14, legN: S(t * 34) * 44, legF: -S(t * 34) * 44 }), t => ({ body: 24, neck: 18, head: -10, jaw: 20, armN: 50, armF: 40, tail1: 20, legN: S(t * 60) * 50, legF: -S(t * 60) * 50 })],
    slash: [(t, u) => ({ body: -10, armN: -96 - S(t * 12) * 6, armF: 12, neck: -12, head: 12, x: -40, tail1: 10 }), { body: 12, armN: 44, armF: -18, neck: 10, head: -8, x: 84, legN: -20 }],
    slashb: [(t, u) => ({ body: 6, armF: -104, armN: 40, head: 6, x: 0 }), { body: 14, armF: 34, armN: -30, neck: 12, head: -10, x: 96, legF: -20 }],
    kick: [(t, u) => ({ body: -24, legN: -64 + S(t * 14) * 8, neck: 10, head: 16, armN: -20, x: -50, tail1: -22 }), { body: -30, legN: -92, neck: 22, head: 8, x: 100, y: -24, tail1: -30 }],
    whirl: [(t, u) => ({ by: 30, body: 14, armN: 70, armF: 60, head: 18, tail1: 40 + 16 * u, tail2: 30, x: -30 }), { body: -8, armN: -80, armF: -60, tail1: -70, tail2: -60, x: 50, y: -20 }],
    swoop: [(t, u) => ({ y: -1500 * ramp(u, 0.06, 0.36), by: u < 0.08 ? 40 : 0, body: -26, legN: 40, legF: 50, armN: -60 }), { y: 10, body: 26, legN: -70, legF: -40, armN: 60, armF: 50, jaw: 30 }],
    shriek: [(t, u) => ({ body: -22, neck: -22, head: -40, jaw: 18 + S(t * (12 + 24 * u)) * 14, armN: -70, armF: -60, big: 0.02 + 0.1 * u, r: shake(t, u) }), { body: 10, neck: 24, head: 0, jaw: 40, armN: 40, armF: 30, x: 30 }],
    /* Big Digger */
    shovel: [(t, u) => ({ body: -10, armN: -112 - S(t * 9) * 5, armF: -16, neck: -8, head: -14, x: -30 }), { body: 14, armN: 28, armF: 10, neck: 14, head: 14, x: 60 }],
    scoop: [(t, u) => ({ body: 6, armF: -108, armN: 22, neck: 4, x: 0 }), { body: 13, armF: 24, armN: 40, neck: 12, head: 10, x: 66 }],
    dig: [(t, u) => ({ body: -16, armN: -148 + S(t * 14) * 4, armF: -140, neck: -14, head: -24, jaw: 24, y: -26 * ramp(u, 0.2, 0.8), x: -20 }), { body: 24, by: 24, armN: 56, armF: 60, neck: 20, head: 20, x: 40 }],
    boulder: [(t, u) => ({ body: 18, by: 20, armN: 58 + S(t * 10) * 6, armF: 48, neck: 16, head: 18, x: -26 }), { body: -14, armN: -96, armF: -80, neck: -12, head: -10, x: 10 }],
    revup: [(t, u) => ({ body: -6, armN: -60 + S(t * (10 + 22 * u)) * 26, armF: -60 - S(t * (10 + 22 * u)) * 26, neck: -10, head: -20, big: 0.02 + 0.12 * u, r: shake(t, u) }), { body: 16, armN: 46, armF: 46, neck: 18, big: -0.04, x: 50 }],
    /* Drillhorn */
    jabN: [(t, u) => ({ body: -8, armN: -20, armS: 0, head: 10, x: -70, legN: 14 }), { body: 10, armN: -6, head: -4, x: 92, legN: -18 }],
    jabF: [(t, u) => ({ body: 4, armF: -26, armN: 30, x: -10 }), { body: 12, armF: -8, armN: 34, x: 100, legF: -18 }],
    nod: [(t, u) => ({ body: -20, head: -52 + S(t * 9) * 5, armN: 30, armF: 24, x: -36, y: -10 }), { body: 22, head: 34, x: 74, by: 12 }],
    bore: [(t, u) => ({ body: 18, by: 16, head: 4 + S(t * 40) * 3 * u, armN: 10, armF: 6, x: -110 * ramp(u, 0, 0.6), legN: 20, legF: -20 }), t => ({ body: 24, head: -14 + S(t * 60) * 3, x: 40, armN: -10, legN: S(t * 40) * 40, legF: -S(t * 40) * 40 })],
    burrow: [(t, u) => ({ body: 40 * ramp(u, 0, 0.2), head: 30, by: 60 * ramp(u, 0, 0.24), armN: 40, armF: 40 }), { y: -70, body: -30, head: -56, armN: -70, armF: -60, legN: 24, legF: 30 }],
    overheat: [(t, u) => ({ body: -4, armN: S(t * 30) * 12, armF: -S(t * 30) * 12, head: -18 + S(t * 24) * 8, big: 0.02 + 0.13 * u, r: shake(t, u) }), { body: 12, head: 10, big: -0.05, armN: -30, armF: -30, x: 40 }],
    cavein: [(t, u) => ({ body: -22, head: -58 + S(t * 26) * 5, armN: -90, armF: -84, y: -8 }), { body: 6, head: -20, armN: -20, armF: -20 }],
    /* Captain Blimp */
    nose: [(t, u) => ({ y: -40, x: -120 * ramp(u, 0, 0.6), body: -8, neck: -36, head: 24, prop: t * 1600 % 360 }), t => ({ y: 20, x: 110, body: 10, neck: 30, head: -10, jaw: 20, prop: t * 2400 % 360 })],
    shoo: [(t, u) => ({ y: 10, body: -6, gondola: 24 + S(t * 11) * 8, cannon: 40, x: -30, prop: t * 900 % 360 }), t => ({ y: 40, body: 8, gondola: -38, cannon: -10, x: 70, prop: t * 900 % 360 })],
    cannon: [(t, u) => ({ y: 30, cannon: -26 + 26 * u + S(t * 20) * 3, gondola: 5, neck: 10, head: 14, prop: t * 900 % 360 }), t => ({ y: 30, cannon: -12, gondola: 12, x: -40, prop: t * 900 % 360 })],
    propwash: [(t, u) => ({ y: -20, body: -4, big: 0.05 * u, neck: -20, head: -20, jaw: 30 * u, prop: t * (1200 + 2600 * u) % 360, x: -40, r: shake(t, u * 0.6) }), t => ({ y: -10, body: 4, neck: 16, head: 0, jaw: 44, prop: t * 4200 % 360, x: 20 })],
    belly: [(t, u) => ({ y: -1700 * ramp(u, 0, 0.34), body: -10, prop: t * 2600 % 360 }), { y: 160, body: 4, big: 0.08, neck: -20, head: -20, gondola: 0 }],
    bombs: [(t, u) => ({ y: -70 * ramp(u, 0, 0.4), body: 3, gondola: S(t * 16) * 14, neck: 26, head: 30, prop: t * 900 % 360 }), t => ({ y: -84, gondola: 0, neck: 20, head: 30, prop: t * 900 % 360 })],
    inflate: [(t, u) => ({ y: -10, big: 0.02 + 0.2 * u + S(t * 12) * 0.015, neck: -20 + S(t * 14) * 6, head: -34, jaw: 6, r: shake(t, u), prop: t * 900 % 360 }), t => ({ y: 0, big: -0.12, jaw: 44, neck: 20, x: -60, prop: t * 4000 % 360 })],
    /* King Chrome */
    sword: [(t, u) => ({ body: -8, armN: -92 - S(t * 8) * 4, armF: 10, neck: -8, head: 6, x: -30, cape: 14 }), { body: 12, armN: 50, armF: -10, neck: 10, x: 74, cape: 34, legN: -14 }],
    sword2: [(t, u) => ({ body: 8, armN: 74, armF: -14, neck: 6, x: 0, cape: 20 }), { body: -4, armN: -58, neck: -4, x: 88, cape: 40 }],
    lunge: [(t, u) => ({ body: -4, armN: 30 + S(t * 14) * 3, x: -110 * ramp(u, 0, 0.7), neck: -14, head: 12, legN: 20, legF: -14, cape: 6 }), { body: 14, armN: 18, x: 130, neck: 14, legN: -30, legF: 26, cape: 50 }],
    hammer: [(t, u) => ({ body: -18, armF: -150 + S(t * 10) * 4, armN: 40, neck: -16, head: -22, jaw: 26, x: -30, cape: 4, y: -14 * u }), { body: 24, by: 16, armF: 42, armN: 20, neck: 18, head: 18, x: 60, cape: 56 }],
    crownT: [(t, u) => ({ body: -14, neck: -30 - 10 * u, head: -24 + S(t * 16) * 5, armN: 20, x: -40 }), { body: 12, neck: 28, head: 16, x: 30 }],
    vault: [(t, u) => ({ y: -1600 * ramp(u, 0.05, 0.36), by: u < 0.07 ? 46 : 0, body: -14, armN: -90, armF: -110, cape: 70, legN: 30, legF: 40 }), { y: 6, body: 24, by: 18, armN: 60, armF: 50, neck: 14, cape: -20 }],
    decree: [(t, u) => ({ body: -12, armN: -72, armF: -104, neck: -20, head: -34, jaw: 16 + S(t * (10 + 24 * u)) * 14, big: 0.02 + 0.1 * u, cape: 20 + S(t * 14) * 12, r: shake(t, u) }), { body: 10, armN: 40, armF: 30, neck: 20, jaw: 44, cape: 50, big: -0.04 }],
  });
  const daze = o => t => Object.assign({ body: 7, r: S(t * 8.5) * 2, neck: 26 + S(t * 8) * 6, head: 20 + S(t * 9) * 7, jaw: 20, armN: 34, armF: 30, tail1: -10, cape: -6 }, o), thrown = o => Object.assign({ r: -20, neck: -34, head: -24, jaw: 30, armN: -50, armF: -40, legN: -30, legF: 26, tail1: 34, cape: -30 }, o), roar = o => t => Object.assign({ body: -12, neck: -16, head: -34 + S(t * 42) * 3, jaw: 36, armN: -50, armF: -56, tail1: 20, cape: 26 + S(t * 12) * 8 }, o);
  for (const k of ['steg', 'raptor', 'digger', 'drill', 'king']) Cast.STATE[k] = { stun: daze(), thrown: thrown(), roar: roar() };
  Cast.STATE.blimp = { stun: t => ({ y: 70 + S(t * 6) * 8, body: 9, r: S(t * 8) * 3, neck: 40 + S(t * 8) * 6, head: 24, jaw: 24, gondola: -20 + S(t * 7) * 10, prop: S(t * 4) * 60, big: -0.05 }), thrown: { r: -26, neck: -30, head: -20, jaw: 34, gondola: 40, finN: -30 }, roar: t => ({ y: -30, body: -12, neck: -16, head: -28 + S(t * 42) * 3, jaw: 38, prop: t * 3000 % 360, big: 0.05 }) };
  Object.assign(Cast.EYES, { steg: [180, -128], raptor: [178, -306], digger: [134, -530], drill: [122, -236], blimp: [322, -468], king: [97, -287] });
  Cast.NEW.push('steg', 'raptor', 'digger', 'drill', 'blimp', 'king');
  Object.assign(Cast.SIZE, { steg: { top: -440, mid: -160, need: 480 }, raptor: { top: -420, mid: -180, need: 460 }, digger: { top: -580, mid: -260, need: 660, big: true }, drill: { top: -420, mid: -160, need: 460 }, blimp: { top: -560, mid: -320, need: 640, big: true }, king: { top: -570, mid: -250, need: 640, big: true } });
})(window);
