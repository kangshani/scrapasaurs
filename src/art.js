/* Robots are jointed paper puppets: each part has a shape and a pivot, and a
   pose is just a list of angles. The fighter eases from pose to pose, which is
   what makes the wind-ups readable. All robots are drawn facing right with
   their feet at y = 0. */
(function (root) {
  const D = root.SSData, INK = '#23272E';
  const PAL = {
    rex:   { A: '#1F8A8C', B: '#14686A', L: '#7CCBC9', Y: '#F2B632', S: '#8C959C', G: '#5F6870', W: '#FFF6DC', E: '#FFE27A', R: '#D2452F', K: INK, H1: '#F4F6F5', H2: '#F4F6F5', H3: '#F4F6F5', H4: '#F4F6F5', H5: '#F2B632', H6: '#F2B632' /* the items he wears, one colour each: helmet, body, legs, tail, boiler, weapon */ },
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
      /* the Workshop's weapons, pointing straight ahead */
      hammer: [['M60 -164 L250 -164 L250 -144 L60 -144Z', 'Y'], ['M98 -164 v20 M116 -164 v20', null, 4], ['M56 -170 h26 v32 h-26z', 'G'], ['M236 -226 L252 -258 L268 -226Z M276 -226 L292 -258 L308 -226Z M236 -82 L252 -50 L268 -82Z M276 -82 L292 -50 L308 -82Z M312 -204 L346 -186 L312 -168Z M312 -140 L346 -122 L312 -104Z', 'W'], ['M230 -230 H314 V-78 H230Z', 'H6'], ['M230 -202 H314 M230 -106 H314', null, 6], [c(272, -154, 15), 'R']],
      claws: [['M66 -168 L112 -160 L108 -136 L62 -146Z', 'S'], ['M104 -178 Q170 -206 226 -176 Q170 -180 112 -160Z M108 -160 Q180 -176 240 -146 Q180 -156 112 -146Z M106 -146 Q170 -148 222 -114 Q168 -130 104 -132Z', 'H6', 5], ['M98 -180 h20 v50 h-20z', 'R']],
      lance: [['M60 -178 h56 v46 h-56z', 'R'], ['M112 -196 h26 v82 h-26z', 'G'], ['M138 -190 L304 -155 L138 -120Z', 'H6'], ['M160 -184 Q172 -156 158 -125 M192 -177 Q203 -155 191 -132 M224 -170 Q233 -155 223 -139 M254 -164 Q260 -155 254 -146', null, 6]],
      anchor: [['M62 -170 L112 -160 L108 -138 L60 -144Z', 'S'], [c(122, -150, 30), 'G'], [c(122, -150, 17), 'H6'], [c(122, -150, 5), 'K', 0]],
      tachi: [['M62 -168 L108 -164 L106 -140 L60 -144Z', 'S'], ['M44 -163 h76 v18 h-76z', 'R'], ['M56 -163 l12 18 M76 -163 l12 18 M96 -163 l12 18', null, 4, 'Y'], ['M130 -166 Q246 -176 372 -214 Q286 -156 130 -142Z', 'W'], ['M130 -168 Q246 -178 372 -214 Q300 -172 130 -151Z', 'H6', 4], ['M118 -180 h14 v52 h-14z', 'H6']],
      great: [['M62 -168 L108 -164 L106 -140 L60 -144Z', 'S'], ['M40 -165 h72 v22 h-72z', 'G'], ['M126 -196 L330 -196 L386 -154 L330 -112 L126 -112Z', 'S'], ['M126 -174 L318 -174 L352 -154 L318 -134 L126 -134Z', 'H6', 5], ['M330 -196 L386 -154 L330 -112', null, 7, 'W'], ['M104 -214 h24 v120 h-24z', 'H6'], [c(38, -154, 13), 'H6']],
      twin: [['M62 -168 L108 -164 L106 -140 L60 -144Z', 'S'], ['M4 -164 h166 v20 h-166z', 'R'], ['M166 -178 Q250 -196 312 -156 Q246 -160 166 -132Z', 'H6'], ['M8 -130 Q-76 -112 -138 -152 Q-72 -148 8 -176Z', 'H6'], ['M182 -168 Q246 -180 292 -160 M-8 -140 Q-72 -128 -118 -148', null, 4, 'W'], ['M160 -186 h14 v64 h-14z M0 -186 h14 v64 h-14z', 'G']],
      storm: [['M62 -168 L108 -164 L106 -140 L60 -144Z', 'S'], ['M40 -163 h84 v18 h-84z', 'G'], ['M134 -176 L214 -186 L204 -168 L292 -186 L280 -164 L388 -178 L272 -132 L284 -152 L196 -130 L208 -150 L134 -136Z', 'H6'], ['M146 -164 L200 -172 L190 -156 L274 -172 L262 -152 L332 -164', null, 5, 'W'], ['M116 -198 L134 -188 V-124 L116 -112 Q104 -154 116 -198Z', 'Y'], [c(38, -154, 11), 'Y']],
    }[o.arms] || [['M66 -168 L104 -156 L98 -138 L62 -146Z', 'S'], ['M98 -162 L134 -172 L138 -160 L116 -150 L138 -138 L132 -126 L98 -136Z', 'Y']];
    const spring = o.legs === 'spring', arm2 = o.arms === 'claws' ? [{ n: 'arm2', p: 'body', v: [76, -160], s: arm }] : [];
    const foot = o.legs === 'boots' ? [['M-50 -58 H16 L26 -30 L56 -22 L62 0 H-54Z', 'H3'], ['M-14 -50 L-30 -24 H-14 L-24 -4 L8 -32 H-8 L2 -50Z', 'W', 4]] : null;
    const treads = x => [[`M${x - 74} -34 Q${x - 74} -66 ${x - 42} -66 H${x + 42} Q${x + 74} -66 ${x + 74} -34 Q${x + 74} 0 ${x + 42} 0 H${x - 42} Q${x - 74} 0 ${x - 74} -34Z`, 'H3'], [`M${x - 58} -66 v-6 M${x - 28} -66 v-7 M${x} -66 v-7 M${x + 28} -66 v-7 M${x + 58} -66 v-6`, null, 9], [c(x - 38, -33, 19), 'S'], [c(x, -33, 19), 'G'], [c(x + 38, -33, 19), 'S']];
    const leg = k => spring
      ? [['M-52 -92 L-24 -70 L-20 -58 H8 L10 -72 L6 -92Z', k], ['M-26 -58 L14 -52 L-26 -46 L14 -40 L-26 -34 L14 -28', null, 7, 'Y']]
      : [['M-52 -92 L-20 -64 L-34 -24 L-2 -24 L14 -60 L6 -92Z', k]];
    const back = o.core === 'tank' ? [['M-78 -214 Q-112 -214 -112 -184 V-150 Q-112 -122 -78 -122 H-58 V-214Z', 'R'], ['M-104 -168 H-60', null, 5, 'W']]
      : o.core === 'royal' ? [['M-82 -216 Q-126 -216 -126 -180 V-150 Q-126 -112 -82 -112 H-58 V-216Z', 'H5'], ['M-122 -186 H-60 M-122 -146 H-60', null, 6], ['M-124 -222 L-130 -262 L-110 -244 L-96 -272 L-82 -244 L-62 -262 L-68 -222Z', 'Y'], [c(-96, -236, 7), 'R', 3]]
      : o.core === 'turbo' ? [['M-104 -246 L-52 -222 L-60 -176 L-118 -192Z', 'H5'], ['M-138 -256 L-104 -246 L-118 -192 L-148 -200Z', 'G'], ['M-92 -238 l-12 44 M-74 -230 l-10 44', null, 4]] : [];
    /* what he wears over his own metal */
    const helm = { horn: [['M26 -276 Q22 -340 74 -344 Q124 -346 142 -304 L134 -298 L60 -298 L54 -268 L32 -264Z', 'H1'], ['M36 -300 H60 M40 -318 Q84 -334 130 -314', null, 5], ['M88 -342 Q96 -386 134 -398 Q122 -368 122 -334Z', 'W']], crest: [['M26 -276 Q22 -340 74 -344 Q124 -346 142 -304 L134 -298 L60 -298 L54 -268 L32 -264Z', 'H1'], ['M20 -330 Q34 -396 112 -392 Q98 -376 118 -366 Q94 -356 106 -340 Q56 -346 30 -300Z', 'R'], [c(50, -286, 7), 'G', 3]],
      /* Cloudfixer's top hat, with a cloud on it */
      tophat: [['M38 -322 L14 -470 Q84 -496 158 -466 L132 -320Z', 'H1'], ['M34 -350 Q84 -336 137 -348 L132 -318 Q84 -306 39 -322Z', 'R'], ['M-18 -334 Q84 -304 186 -330 Q192 -308 172 -302 Q84 -280 -2 -306 Q-22 -312 -18 -334Z', 'H1'], ['M58 -376 q-24 -2 -20 -24 q5 -18 24 -13 q9 -24 34 -14 q20 -7 25 13 q20 2 14 22 q-5 16 -20 16z', 'W', 4], ['M32 -448 L40 -400', null, 7, 'L']] }[o.helm] || [];
    const plate = { plate: [['M-56 -198 Q-10 -222 74 -216 L82 -150 Q70 -124 10 -122 Q-44 -122 -58 -138Z', 'H2'], ['M-40 -186 Q10 -204 66 -200 M-46 -146 Q10 -134 70 -148', null, 5], [c(-36, -164, 7), 'G', 3], [c(62, -172, 7), 'G', 3], ['M12 -182 L30 -158 L12 -134 L-6 -158Z', 'G', 4]], spikes: [['M-36 -204 L-24 -250 L-6 -208Z M0 -210 L14 -258 L32 -214Z M38 -214 L56 -256 L68 -216Z', 'W'], ['M-56 -198 Q-10 -222 74 -216 L82 -150 Q70 -124 10 -122 Q-44 -122 -58 -138Z', 'H2'], ['M-52 -168 L80 -178', null, 6], [c(-34, -186, 6), 'G', 3], [c(8, -194, 6), 'G', 3], [c(52, -196, 6), 'G', 3]] }[o.plate] || [];
    const tip = { mace: [['M-176 -156 L-184 -186 L-194 -158 L-222 -168 L-212 -142 L-240 -128 L-212 -116 L-222 -88 L-194 -96 L-184 -72 L-174 -96 L-150 -90 L-158 -116 L-142 -128 L-158 -142 L-150 -164Z', 'W'], [c(-184, -127, 30), 'H4'], ['M-198 -140 l12 -10', null, 5]], blade: [['M-142 -146 L-214 -196 Q-206 -160 -250 -150 Q-214 -132 -224 -84 L-142 -100Z', 'H4'], ['M-156 -136 L-206 -168 M-156 -112 L-206 -108', null, 5], ['M-214 -196 Q-206 -160 -250 -150 Q-214 -132 -224 -84', null, 6, 'W']] }[o.tail] || [];
    const steel = o.steel ? [['M58 -232 L64 -204 L158 -190 L182 -208 L176 -244 L160 -222 L74 -238Z', 'H6'], ['M84 -222 l9 -22 l10 25 M116 -216 l10 -22 l9 25 M146 -212 l9 -22 l8 20', 'W', 4]] : [];
    const sail = o.sail ? [['M-66 -196 L-74 -240 L-46 -232 L-40 -282 L-10 -256 L4 -300 L26 -262 L52 -280 L60 -214Z', 'Y'], ['M-50 -200 L-46 -232 M-14 -206 L-10 -256 M24 -212 L26 -262', null, 4]] : [];
    return [
      { n: 'tail3', p: 'tail2', v: [-146, -122], s: [['M-196 -128 L-150 -140 L-140 -104 L-186 -106Z', 'S'], ...tip] },
      { n: 'tail2', p: 'tail1', v: [-100, -134], s: [['M-152 -146 L-106 -162 L-92 -108 L-140 -100Z', 'Y']] },
      { n: 'tail1', p: 'body', v: [-46, -144], s: [['M-110 -170 L-52 -188 L-40 -104 L-94 -102Z', 'S']] },
      ...arm2,
      { n: 'legF', v: [48, -100], s: o.legs === 'treads' ? [['M30 -106 L68 -96 L62 -60 L36 -60Z', 'G'], ...treads(66)] : o.legs === 'boots' ? [['M30 -106 L68 -96 L56 -50 L40 -50Z', 'G'], ['M26 -54 H82 L92 -28 L116 -20 L120 0 H22Z', 'H3']] : [['M30 -106 L68 -96 L56 -50 L70 -22 L36 -22 L22 -54Z', 'G'], ['M28 -24 H92 L104 0 H24Z', 'G']] },
      { n: 'body', v: [0, -105], s: [...sail, ...back, ['M-62 -236 h20 v46 h-20z', 'G'], ['M-68 -244 h32 v12 h-32z', 'S'],
        ['M-70 -186 Q-66 -208 -40 -210 L56 -222 Q84 -222 86 -196 L78 -110 Q74 -84 46 -82 L-32 -80 Q-60 -82 -64 -104Z', 'A'],
        ['M-64 -120 L78 -124 L74 -100 Q68 -84 46 -82 L-32 -80 Q-60 -82 -64 -104Z', 'B', 0], ['M-52 -194 L48 -206', null, 7, 'L'],
        ['M6 -186 L66 -192 L62 -140 L10 -138Z', 'Y'], [c(37, -164, 16), 'W'], ['M37 -164 L46 -173', null, 5, 'R'], ...plate] },
      { n: 'neck', p: 'body', v: [60, -204], s: [['M46 -216 L88 -226 L96 -204 L54 -194Z', 'G'], ['M52 -236 L98 -246 L104 -224 L58 -214Z', 'S']] },
      { n: 'jaw', p: 'head', v: [58, -258], s: [...JAW, ...steel] },
      { n: 'head', p: 'neck', v: [62, -244], s: o.ranged === 'fire' ? [...SKULL, ['M34 -300 L6 -318 L2 -296 L36 -282Z', 'R'], ['M36 -276 L10 -284 L8 -264 L42 -262Z', 'R'], ['M140 -292 l34 5 l-4 12 l-32 -6z', 'R', 4]] : [...SKULL, ...helm] },
      { n: 'arm', p: 'body', v: [68, -157], s: arm },
      { n: 'legN', v: [-18, -102], s: [...leg('S'), [c(-18, -102, 40), 'Y'], [c(-18, -102, 17), 'S'], ['M-26 -102 h16 M-18 -110 v16', null, 4], ...(o.legs === 'treads' ? treads(-14) : foot || [['M-48 -28 H22 L40 0 H-54Z', 'S'], ['M4 0 l6 -14 M20 0 l4 -14', null, 4]])] },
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
    const by = {}, src = {};
    for (const q of parts) {
      by[q.n] = q; src[q.n] = q.s.map(x => x[0]);
      q.s = q.s.map(([d, fill, lw, stroke, tag]) => {
        let path; if (Array.isArray(d)) { path = new Path2D(); path.arc(d[0], d[1], d[2], 0, 7); } else path = new Path2D(d);
        return { path, fill, lw: lw === undefined ? 5 : lw, stroke: stroke || 'K', tag };
      });
    }
    return { art, parts, by, src, pal: equip.pal ? Object.assign({}, PAL[art], equip.pal) : PAL[art], cur: {}, h: { boss: 700, trike: 245 }[art] || 325 };
  }

  const RAD = Math.PI / 180;
  /* Besides its angle, a part can be moved or scaled by the pose:
       by = crouch (body sinks between the legs)   big = body swells
       headX = head pulled in or pushed out        armS = arm drawn larger
       <leg>Y = that foot lifted. Hips follow the body when it rears up. */
  function shift(g, q, pose) {
    if (q.n === 'body') return [0, pose.by || 0];
    if (q.n === 'head' && g.art === 'trike') return [pose.headX || 0, 0];
    if (q.n.indexOf('leg') === 0) {
      const a = (pose.body || 0) * RAD, v = g.by.body.v, dx = q.v[0] - v[0], dy = q.v[1] - v[1], up = dx * Math.sin(a) + dy * (Math.cos(a) - 1), lift = pose[q.n + 'Y'] || 0;
      return g.art !== 'rex' && g.art !== 'spino' && up < 0 ? [dx * (Math.cos(a) - 1) - dy * Math.sin(a), up + lift] : [0, lift];
    }
    return [0, 0];
  }
  const size = (q, pose) => 1 + (q.n === 'body' ? pose.big || 0 : q.n === 'arm' ? pose.armS || 0 : 0);
  const chain = (g, q, pose) => {
    if (q.p) chain(g, g.by[q.p], pose);
    const a = pose[q.n] || 0, o = shift(g, q, pose), z = size(q, pose); if (!a && !o[0] && !o[1] && z === 1) return;
    ctx.translate(q.v[0] + o[0], q.v[1] + o[1]); ctx.rotate(a * RAD); ctx.scale(z, z); ctx.translate(-q.v[0], -q.v[1]);
  };
  /* Where a point of a part is right now, in the robot's own space. */
  function where(g, part, x, y) {
    const pose = g.cur; let q = g.by[part]; if (q.o) { x = q.o[0] + x * q.o[2]; y = q.o[1] + y * q.o[2]; }
    const turn = (vx, vy, a) => { const s = Math.sin(a * RAD), c = Math.cos(a * RAD), dx = x - vx, dy = y - vy; x = vx + dx * c - dy * s; y = vy + dx * s + dy * c; };
    for (; q; q = g.by[q.p]) { const z = size(q, pose), o = shift(g, q, pose); x = q.v[0] + (x - q.v[0]) * z; y = q.v[1] + (y - q.v[1]) * z; turn(q.v[0], q.v[1], pose[q.n] || 0); x += o[0]; y += o[1]; }
    turn(0, g.art === 'boss' ? -170 : -130, pose.r || 0);
    return [x + (pose.x || 0), y + (pose.y || 0)];
  }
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
        if (s.fill) { ctx.fillStyle = opts.tint ? opts.tint : opts.flash ? '#FFFFFF' : opts.dark ? '#3B444B' : s.tag === 'eye' && opts.eye ? opts.eye : s.tag === 'core' && opts.core ? opts.core : g.pal[s.fill]; ctx.fill(s.path); }
        if (s.lw) { ctx.lineWidth = s.lw; ctx.strokeStyle = opts.tint ? opts.tint : opts.dark ? '#2B3238' : g.pal[s.stroke]; ctx.stroke(s.path); }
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
  /* [wind-up, strike]. t = time, u = how far through the wind-up (0 to 1).
     Each wind-up copies something he has seen an animal or a person do, and
     no two of a rival's moves share the same outline. */
  const ramp = (u, a, b) => { u = Math.max(0, Math.min(1, (u - a) / (b - a))); return u * u * (3 - 2 * u); };
  const up = v => Math.max(0, v);
  const coil = t => ({ body: 2, x: -64, neck1: -58 + S(t * 6) * 6, neck2: 112, head: -52 });
  const RIVAL_POSES = {
    /* ---- Spike ---- */
    // a boxer: bounces back on his toes with his head tucked right in
    jab:    [(t, u) => ({ x: -135 * ramp(u, 0, 0.45), y: -13 * Math.abs(S(u * 9.42)), headX: -58, head: 26, body: -5, legNF: -34, legFF: -26, legNB: -20, legFB: -28, tail1: 26 }), { x: 78, headX: 26, head: -4, body: -2, legNB: 28, legNF: -20 }],
    // nose ploughs the ground, bottom in the air
    flip:   [t => ({ body: 25, head: 48, x: -8 + S(t * 9) * 26, tail1: 52, legNF: 12, legFF: 16 }), { head: -58, body: -20, x: 44, tail1: -14 }],
    // a bull: backs up, head down, paws the ground
    charge: [(t, u) => ({ x: -165 * ramp(u, 0, 0.45), head: 40, body: 9, by: 6 + up(S(t * 13)) * 8, legNF: 4 + S(t * 13) * 46, legNFY: -30 * up(Math.cos(t * 13)), legFF: -10, tail1: 26 + S(t * 13) * 18 }), t => ({ head: 34, body: 6, x: 30, legNB: S(t * 34) * 40, legNF: -S(t * 34) * 40, legFB: -S(t * 34) * 40, legFF: S(t * 34) * 40 })],
    // a seal balancing a ball
    toss:   [t => ({ head: -62, body: -15, x: -34 + S(t * 8) * 22, r: S(t * 8) * 4, tail1: -16 }), { head: 44, body: 12, x: 60, tail1: 30 }],
    // a horse rearing up and kicking its front feet
    quake:  [t => ({ body: -47, head: 22, x: -24, legNF: -40 + S(t * 12) * 34, legFF: -40 - S(t * 12) * 34, tail1: 34 }), { body: 7, head: 20, y: 4 }],
    // sits down and swells like a kettle about to blow
    steam:  [(t, u) => ({ by: 44, big: 0.03 + 0.2 * u + S(t * (10 + 26 * u)) * 0.03, head: 24, r: S(t * 40) * 2.2 * u, legNF: -34, legFF: -28, legNB: 34, legFB: 28, tail1: -30 }), { head: -34, body: -8, big: -0.06, y: -26, tail1: 30 }],
    /* ---- Grape ---- */
    // snaps his jaws twice: two snaps, two bites
    double: [(t, u) => { const c = Math.abs(S(u * 6.28)); return { body: -12, neck: -12 + c * 10, head: -20 * c, jaw: 50 * c - 6, x: -52 + 34 * c, y: -26 * c, arm: -20, tail1: -12 }; }, { body: 18, neck: 10, head: 4, jaw: -4, x: 74, legN: -18, legF: 16 }],
    // leans far back on one leg, mouth wide open, and freezes
    late:   [(t, u) => ({ body: -36, neck: -26, head: -6, jaw: 50, x: -100 * ramp(u, 0, 0.6), arm: -60, tail1: 6, legF: -48, legFY: -34 }), { body: 22, neck: 14, head: 6, jaw: -4, x: 90, legN: -22, legF: 18 }],
    // a cat: crouches low and wiggles before it jumps
    pounce: [t => ({ by: 50, body: 24, neck: -22, head: -18, x: -34 + S(t * 17) * 15, r: S(t * 17) * 3, legN: 30, legF: -30, arm: -20, tail1: 40 + S(t * 17) * 20, tail2: 20, tail3: S(t * 17) * 26 }), { body: 10, head: 14, by: 26, jaw: 20, legN: 20, legF: -20 }],
    // spins his saw arm round and round like a windmill
    flurry: [(t, u) => ({ arm: -760 * u, armS: 0.7, body: -8, neck: 14, head: 6, x: -26, legN: 10, legF: -10 }), { arm: 60, armS: 0.7, body: 18, x: 66, legN: -14, legF: 12 }],
    // a baseball pitcher: turns back, lifts one leg high
    saw:    [(t, u) => ({ body: -28, neck: 26, head: 14, arm: -150, armS: 0.5, x: -40, legF: -78 * ramp(u, 0, 0.5), legFY: -46 * ramp(u, 0, 0.5), tail1: 20 }), { arm: 56, armS: 0.5, body: 32, neck: -14, x: 74, legN: 30, legF: -22, tail1: 20 }],
    // bends right down and grinds his saw on the floor
    sharpen: [t => ({ body: 42, neck: 4, head: 14, arm: 34 + S(t * 11) * 16, armS: 0.6, x: S(t * 11) * 34, by: 8, tail1: -8, legF: -16, legN: 12 }), { body: 28, neck: 12, head: -10, arm: 60, armS: 0.6, x: 40, jaw: 20, legN: -30, legF: 28 }],
    /* ---- Boss ---- */
    // like someone lifting a big hammer: the neck swings right back over its shoulder
    slam:   [(t, u) => ({ body: -7 - 7 * u, neck1: -34 - 28 * ramp(u, 0, 0.7), neck2: -32, head: 34, jaw: 30, x: -34 }), { body: 5, neck1: 118, neck2: 22, head: -108, jaw: -2 }],
    // a snake: coils its neck and aims
    bite:   [t => Object.assign(coil(t), { jaw: 40 }), { body: 3, neck1: 80, neck2: 18, head: -68, jaw: -2, x: 40 }],
    // pretends to bite twice, like a boxer feinting: two feints, two bites
    snap:   [(t, u) => { const c = Math.pow(Math.abs(S(u * 6.28)), 0.7); return { body: 2 + c * 4, x: -64 + c * 70, neck1: -40 + c * 92, neck2: 88 - c * 46, head: -44 - c * 16, jaw: 44 - c * 48, by: 18 * c }; }, { body: 3, neck1: 80, neck2: 18, head: -68, jaw: -2, x: 40 }],
    // rears up on its back legs, front feet kicking
    stomp:  [t => ({ body: -30, neck1: 34, neck2: 24, head: -20, jaw: 14, legNF: -34 + S(t * 11) * 28, legFF: -34 - S(t * 11) * 28, x: -20, tail1: 14 }), { body: 5, neck1: 44, neck2: 16, head: -46, y: 6 }],
    // a scorpion: bottom up, tail high and wagging
    tail:   [t => ({ body: 11, by: 10, neck1: 58, neck2: 10, head: -40, tail1: 40 + S(t * 13) * 10, tail2: 34, tail3: 30, tail4: 28 + S(t * 13) * 20 }), { tail1: -18, tail2: -12, tail3: -6, tail4: 6, body: -4, neck1: 30, head: -40, neck2: 16 }],
    // a dragon: neck out flat like a cannon, belly filling up, flames licking out of its mouth
    fire:   [(t, u) => ({ neck1: 92, neck2: 6 + S(t * 9) * 5, head: -98 + S(t * 9) * 5, jaw: 8 + 26 * u + S(t * 30) * 5, body: 4, by: 22, big: 0.04 + 0.12 * u + S(t * 12) * 0.02, tail1: -8 }), t => ({ neck1: 84, neck2: 16, head: -92 + S(t * 22) * 3, jaw: 40, body: 2 })],
    // points its nose at the sky and calls, stamping a foot
    drop:   [t => ({ neck1: -4, neck2: S(t * 11) * 8, head: -84, jaw: 24 + S(t * 11) * 22, legNF: -14 * up(S(t * 11)), legNFY: -56 * up(S(t * 11)), body: -2 }), { neck1: 14, neck2: 14, head: -60, jaw: 44, body: 3 }],
    // sits down, tucks its head in and swells up
    boiler: [(t, u) => ({ by: 84, neck1: 70, neck2: 84, head: -4, big: 0.02 + 0.16 * u + S(t * (9 + 24 * u)) * 0.025, r: S(t * 38) * 1.6 * u, tail1: -16, tail2: -8 }), { neck1: -6, neck2: 0, head: -30, jaw: 46, body: -8, big: -0.05, y: -20 }],
  };;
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
        const h = o.s.heavy, w = o.heavyAt || h.wind * o.s.atkTime, u = S(t * 60) * 2, run = S(t * 34) * 34;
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
      const m = o.move && RIVAL_POSES[o.move.id], get = i => typeof m[i] === 'function' ? m[i](t, Math.min(1, o.t / o.dur)) : m[i];
      q = idlePose(g, t, o.walk || 0);
      if (m && o.state === 'wind') { q = Object.assign({}, get(0)); k = 12; const u = o.t / o.dur; if (u > 0.8) q.x = (q.x || 0) + S(t * 60) * 5; }
      else if (o.state === 'air') { q = { body: -16, head: 8, jaw: 34, legN: -30, legF: 30, arm: -60 }; k = 16; }
      else if (m && o.state === 'act') { q = get(1); k = 36; }
      else if (m && o.state === 'rec') { if (o.move.stuck ? o.t < o.dur - 0.35 : o.t < 0.28) { q = get(1); if (o.move.stuck) q = Object.assign({}, q, { neck1: q.neck1 + S(t * 26) * 1.6 }); } k = 9; }
      else if (o.state === 'thrown') { q = g.art === 'boss' ? { body: -9, neck1: -40, neck2: -30, head: -30, jaw: 36, legNF: -26, legFF: -24 } : { r: -26, head: -24, neck: -10, jaw: 30, arm: -80, legN: -30, legF: 24, legNF: -30, legNB: 20 }; k = 30; }
      else if (o.state === 'stun' || o.state === 'wobble') { const w = S(t * 9); q = g.art === 'boss' ? { body: 3, neck1: 70 + w * 5, neck2: 34 + w * 5, head: -58 + w * 6, jaw: 22, tail1: -8 } : { body: 7, head: 20 + w * 9, neck: 12 + w * 4, jaw: 24, r: w * 2.5, arm: 30, y: 6, tail1: -14 }; k = 11; }
      else if (o.state === 'roar') q = { neck1: 2, neck2: 6, head: -34 + S(t * 46) * 3, jaw: 40, body: -7, tail1: 18, tail2: 12 };
    }
    return [q, k];
  }
  const KEYS = ['r', 'x', 'y', 'by', 'big', 'headX', 'armS', 'legNFY', 'legFY'];
  function animate(g, target, k, dt) {
    const a = 1 - Math.exp(-k * dt);
    const arm = (target.arm || 0) - (g.cur.arm || 0); if (Math.abs(arm) > 270) g.cur.arm += Math.round(arm / 360) * 360; // a spun arm never unwinds
    for (const q of g.parts) ease(g.cur, target, q.n, a);
    for (const n of KEYS) ease(g.cur, target, n, a);
  }
  function ease(cur, t, n, a) { const v = cur[n] || 0; cur[n] = v + ((t[n] || 0) - v) * a; }

  root.SSArt = { make, draw, idlePose, poseFor, animate, where, INK };
})(window);
