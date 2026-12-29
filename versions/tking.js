/* The Thunder King, the final boss of the Cloud: a giant T. rex made of lightning bones inside a storm cloud, with a crown and a lightning sword.
   tking = with his cloud (first half), tkingB = only the bones (second half). His fight is in showdown/core.js, his five tricks in showdown/tricks.js.
   The shapes were drawn on a picture where he looks to the left; q() and T() turn them round and put his feet at y = 0. */
(function (root) {
  const Art = root.SSArt, Cast = root.SSCast, S = Math.sin, INK = Art.INK, Z = 1.02, q = (x, y) => [Math.round((940 - x) * Z * 10) / 10, Math.round((y - 802) * Z * 10) / 10], ramp = (u, a, b) => { u = Math.max(0, Math.min(1, (u - a) / (b - a))); return u * u * (3 - 2 * u); };
  const PAL = { A: '#2F3559', B: '#242947', L: '#4C5686', W: '#FFFBD6', Y: '#4C8DFF', C: '#FFE25A', S: '#8A93B8', G: '#5F6788', D: '#1A1E38', E: '#FF4433', R: '#FF7A3C', H: '#FFE9A0', V: '#FFFFFF', K: INK };
  /* a path with only absolute points: M, L, Q, C, Z */
  const T = d => { let x = null; return d.replace(/-?\d+(\.\d+)?/g, n => { if (x === null) { x = +n; return '\u0001'; } const [a, b] = q(x, +n); x = null; return `${a} ${b}`; }).replace(/\u0001\s*/g, ''); };
  const rings = (l, k) => l.map(([x, y, r]) => { const [a, b] = q(x, y), c = r * Z * (k || 1), g = k && k < 1 ? r * 0.16 : 0; return `M${a + c + g} ${b - g} A${c} ${c} 0 1 0 ${a - c + g} ${b - g} A${c} ${c} 0 1 0 ${a + c + g} ${b - g}Z`; }).join(' ');
  /* cloud: ink behind, body, light on top */
  const puffs = (l, far) => [[l.map(([x, y, r]) => [x, y, r + 8]), 'K'], [l, far ? 'B' : 'A']].map(([a, f]) => [rings(a), f, 0]).concat(far ? [] : [[rings(l, 0.6), 'L', 0]]);
  /* bones: a chain of points with knobs */
  const bone = (pts, w) => { const line = T('M' + pts.map(p => p.join(' ')).join(' L')), knobs = []; pts.forEach(([x, y], i) => { const o = pts[i + 1] || pts[i - 1], a = Math.atan2(o[1] - y, o[0] - x) + Math.PI / 2; for (const s of [-1, 1]) knobs.push([x + Math.cos(a) * w * 0.5 * s, y + Math.sin(a) * w * 0.5 * s, w * 0.62]); }); return [[rings(knobs.map(([x, y, r]) => [x, y, r + 6])), 'Y', 0], [line, null, w + 13, 'Y'], [line, null, w, 'W'], [rings(knobs), 'W', 0]]; };
  const spine = (P, n, z0, z1) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, at = t => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t; return [a * P[0] + b * P[2] + d * P[4] + e * P[6], a * P[1] + b * P[3] + d * P[5] + e * P[7]]; }, [x, y] = at(t), [x1, y1] = at(Math.min(1, t + 0.02)), [x0, y0] = at(Math.max(0, t - 0.02)), a = Math.atan2(y1 - y0, x1 - x0), z = z0 * u + z1 * t, p = (dx, dy) => [x + (dx * Math.cos(a) - dy * Math.sin(a)) * z, y + (dx * Math.sin(a) + dy * Math.cos(a)) * z].join(' ');
    out.push([T(`M${p(-15, -15)} L${p(-8, -17)} L${p(4, -44)} L${p(12, -17)} L${p(15, -15)} L${p(15, 15)} L${p(-15, 15)}Z`), 'W', 5, 'Y']); } return out; };
  const v = (x, y) => q(x, y);
  function parts(cloud) {
    const c = (l, far) => cloud ? puffs(l, far) : [];
    return [
      { n: 'legF', v: v(1080, 510), s: [...c([[1075, 520, 75], [1120, 610, 58], [1095, 690, 46], [1050, 750, 44], [1000, 775, 34]], true), ...bone([[1085, 520], [1118, 612], [1070, 730], [1005, 782]], 14)] },
      { n: 'tail2', p: 'tail1', v: v(1235, 440), s: [...c([[1375, 250, 22], [1362, 292, 31], [1340, 332, 42], [1306, 372, 52], [1262, 412, 64]]), ...spine([1240, 430, 1300, 410, 1345, 340, 1370, 256], 5, 0.7, 0.36)] },
      { n: 'tail1', p: 'body', v: v(1070, 440), s: [...c([[1215, 432, 74], [1160, 444, 86], [1100, 448, 98]]), ...spine([1070, 412, 1120, 428, 1170, 438, 1225, 432], 4, 0.92, 0.74)] },
      { n: 'armF', p: 'body', v: v(775, 450), s: [...c([[770, 455, 34], [725, 500, 28]], true), ...bone([[775, 452], [728, 500], [690, 482]], 9)] },
      { n: 'body', v: v(970, 460), s: [...c([[1010, 440, 135], [900, 410, 140], [810, 385, 115], [950, 520, 110], [850, 490, 95]]), ...spine([808, 338, 870, 340, 940, 356, 1050, 402], 6, 1, 0.95),
        ...[0, 1, 2, 3, 4].flatMap(i => { const x = 835 + i * 44, y = 365 + i * 7, d = T(`M${x} ${y} C${x + 58} ${y + 50} ${x + 36} ${y + 128 - i * 6} ${x - 38} ${y + 142 - i * 9}`); return [[d, null, 23, 'Y'], [d, null, 13, 'W']]; }), ...(cloud ? [] : bone([[1010, 415], [985, 510], [1080, 505]], 17)),
        [rings([[868, 452, 33]]), 'R', 6, 'Y', 'core'], [rings([[866, 449, 17]]), 'H', 0]] },
      { n: 'legN', v: v(965, 520), s: [...c([[955, 560, 88], [915, 650, 62], [945, 725, 50], [900, 780, 40], [850, 788, 34]]), ...bone([[975, 530], [915, 640], [950, 735], [865, 785]], 19)] },
      { n: 'neck', p: 'body', v: v(812, 345), s: [...c([[770, 310, 92], [745, 250, 88], [715, 315, 56]]), ...spine([752, 262, 762, 292, 778, 316, 806, 336], 2, 0.95, 1)] },
      { n: 'jaw', p: 'head', v: v(752, 296), s: [[T('M735 296 L560 326 Q520 334 512 360 L700 358 Q764 345 776 290Z'), 'W', 8, 'Y'], [T([0, 1, 2, 3, 4, 5, 6].map(i => `M${526 + i * 25} ${336 - i * 4} L${537 + i * 25} ${304 - i * 4} L${548 + i * 25} ${332 - i * 4}Z`).join(' ')), 'V', 5, 'Y']] },
      { n: 'head', p: 'neck', v: v(768, 250), s: [[T('M640 116 L600 20 L672 66 L690 -22 L738 58 L812 6 L796 82 L870 74 L802 146 Q720 90 640 116Z'), 'C', 9, 'Y'], [T('M664 92 L648 56 L684 78 L696 36 L734 86Z'), 'V', 0],
        [T('M800 170 Q770 96 690 104 Q640 110 610 148 L520 168 Q478 180 480 226 L506 256 L700 262 Q790 262 800 170Z'), 'W', 8, 'Y'], [T([0, 1, 2, 3, 4, 5, 6, 7].map(i => `M${500 + i * 26} 250 L${512 + i * 26} 287 L${524 + i * 26} 252Z`).join(' ')), 'V', 5, 'Y'],
        [T('M650 150 L742 168 Q738 214 694 212 Q656 206 650 150Z'), 'D', 7, 'Y'], [rings([[700, 186, 17]]), 'E', 0, 'K', 'eye'], [rings([[697, 183, 6]]), 'V', 0], [rings([[512, 200, 8]]), 'D', 0], [T('M770 185 L796 193 L782 223Z'), 'D', 0]] },
      { n: 'sword', p: 'arm', v: v(692, 548), s: [[T('M668 500 L560 478 L572 512 L430 462 L446 500 L236 424 L418 556 L410 522 L548 572 L538 540 L664 592Z'), 'C', 11, 'Y'], [T('M640 520 L545 500 L556 530 L430 484 L560 548 L550 520 L640 560Z'), 'V', 0], [T('M664 478 L700 486 L692 616 L656 606Z'), 'S', 8], [T('M694 530 L742 536 L738 566 L692 562Z'), 'G', 7]] },
      { n: 'arm', p: 'body', v: v(815, 470), s: [...c([[815, 470, 44], [770, 522, 37], [722, 545, 33], [690, 548, 30]]), ...bone([[815, 470], [768, 526], [698, 548]], 14)] },
    ];
  }
  Cast.PAL.tking = PAL; Cast.PAL.tkingB = Object.assign({}, PAL, { R: '#FF5A1F' }); Cast.PARTS.tking = () => parts(true); Cast.PARTS.tkingB = () => parts(false);
  Object.assign(Cast.HIGH, { tking: 830, tkingB: 830 });
  /* a foot that lifts: the usual easing does not know this one */
  const animate0 = Art.animate; Art.animate = (g, t, k, dt) => { animate0(g, t, k, dt); if (g.art.startsWith('tking')) { const c = g.cur; c.legNY = (c.legNY || 0) + ((t.legNY || 0) - (c.legNY || 0)) * (1 - Math.exp(-k * dt)); } };

  /* ---- how he stands and moves. arm: minus = up. ---- */
  const idle = (t, w) => { const b = S(t * 1.9), g = w ? S(t * 5) : 0; return { body: b * 1.1, neck: b * 2, head: -b * 2 + S(t * 1.1) * 1.5, jaw: 3 + b * 2, arm: b * 4, armF: -b * 6, sword: -6 + S(t * 1.9 - 0.6) * 5, tail1: S(t * 1.5) * 5, tail2: S(t * 1.5 - 0.8) * 9, legN: g * 15, legF: -g * 15, y: w ? -Math.abs(g) * 9 : 0 }; };
  const daze = t => ({ body: 10, y: 0, r: S(t * 7) * 1.4, neck: 20 + S(t * 6) * 4, head: 18 + S(t * 6 - 0.7) * 5, jaw: 24, arm: 34, sword: -18, armF: 30, tail1: 14, tail2: 10, legN: 6, legF: -8 });
  const roar = t => ({ body: -12, neck: -14, head: -22 + S(t * 42) * 2.4, jaw: 36, arm: -124, sword: 44 + S(t * 30) * 3, armF: -40, tail1: -10, tail2: S(t * 20) * 8, legN: -6, legF: 6 });
  for (const k of ['tking', 'tkingB']) {
    Cast.IDLE[k] = idle; Cast.STATE[k] = { stun: daze, thrown: { r: -11, body: -8, neck: -20, head: -18, jaw: 30, arm: -40, sword: -40, tail1: 20, legN: -20, legF: 16 }, roar };
    Cast.EYES[k] = q(700, 186); Cast.SIZE[k] = { top: -640, mid: -330, need: 900, big: true, giant: true };
  }
  Object.assign(Cast.MOVE, {
    kslash: [(t, u) => ({ body: -13, neck: -6, head: 8, jaw: 16, arm: -122 - 14 * u, sword: 22, armF: -20, x: -56, tail1: 12, legF: -12 }), { body: 17, neck: 10, head: -6, jaw: 8, arm: 40, sword: -32, x: 80, tail1: -14, legN: -14, legF: 12 }],
    kback: [(t, u) => ({ body: 15, neck: 4, head: -8, arm: 54, sword: 84, x: 10, tail1: -10 }), { body: -9, neck: -8, head: 8, jaw: 22, arm: -62, sword: -34, x: 90, tail1: 14 }],
    kchop: [(t, u) => ({ body: -22, neck: -12, head: -10, jaw: 30, arm: -146 + S(t * 34) * 2 * u, sword: 46, armF: -60, x: -50, y: -26 * ramp(u, 0, 0.6), tail1: -14, legF: -18 }), { body: 27, neck: 12, head: -8, jaw: 4, arm: 50, sword: -52, x: 74, by: 10, tail1: -22, legN: -20, legF: 16 }],
    kthrust: [(t, u) => ({ body: -8, by: 26, neck: 8, head: 4, arm: 34, sword: -26, x: -170 * ramp(u, 0, 0.6), legN: 18, legF: -20, tail1: 8 }), { body: 13, neck: 8, head: -10, jaw: 18, arm: -14, sword: 6, x: 190, legN: -26, legF: 22, tail1: -12, tail2: -8 }],
    kstomp: [(t, u) => ({ body: -21, neck: -10, head: 6, jaw: 26 + S(t * 26) * 5, arm: -50, sword: -30, armF: -40, legN: -44 * ramp(u, 0, 0.5), legNY: -170 * ramp(u, 0, 0.5), x: -20, tail1: 18 }), { body: 12, by: 14, neck: 12, head: 2, jaw: 14, arm: 20, sword: -10, legN: 4, y: 6, tail1: -18 }],
    kpower: [(t, u) => ({ body: -15, neck: -14, head: -30, jaw: 20 + S(t * (10 + 24 * u)) * 14, arm: -128, sword: 48 + S(t * 40) * 3 * u, armF: -50, big: 0.02 + 0.05 * u, r: S(t * 38) * 1.2 * u }), { body: 12, neck: 12, head: 0, jaw: 40, arm: 30, sword: -20, big: -0.03 }],
    /* for his tricks */
    kaim: [(t, u) => ({ body: -14, neck: -8, head: -18, jaw: 18, arm: -128, sword: 48 + S(t * 44) * 3, armF: -30, x: -30, tail1: 10 }), { body: 16, neck: 8, head: -4, jaw: 30, arm: -16, sword: 10, x: 70, legN: -14, legF: 12 }],
    kboom: [(t, u) => ({ body: -18, neck: -18, head: -26, jaw: 4, arm: 20, sword: 30, armF: -20, big: 0.03 + 0.02 * S(t * 12), tail1: 10 }), t => ({ body: 8, neck: 10, head: -4, jaw: 44 + S(t * 50) * 4, arm: -30, sword: 0, armF: -50, x: 40, big: -0.02, tail1: -14 })],
    khurl: [(t, u) => ({ body: -20, neck: -8, head: 4, jaw: 24, arm: -142, sword: 30, armF: -50, x: -70, legF: -16, tail1: -14 }), { body: 24, neck: 10, head: -8, jaw: 14, arm: 30, sword: 0, x: 90, legN: -20, legF: 14 }],
    kbare: [t => ({ body: 6 + S(t * 6) * 2, neck: 6, head: 6 + S(t * 6) * 3, jaw: 22 + S(t * 6) * 8, arm: 40 + S(t * 6) * 5, armF: 26, tail1: 4 }), t => ({ body: -4, neck: -4, head: -6, jaw: 16, arm: -34 + S(t * 26) * 4, armF: 10, tail1: 6 })],
  });
  /* the lightning sword on its own, its handle at 0,0, pointing to the right */
  const [hx, hy] = q(692, 548);
  const alone = (ctx, g, n) => { const p = g.by[n]; ctx.save(); ctx.translate(-p.v[0], -p.v[1]); Art.draw(ctx, g, { only: n }); ctx.restore(); };
  root.SSKing = { sword: (ctx, g) => { ctx.save(); ctx.rotate(-0.27); ctx.translate(-hx, -hy); Art.draw(ctx, g, { only: 'sword' }); ctx.restore(); }, alone, heart: q(868, 452), hand: [hx, hy], tip: q(236, 424), INK };
  Cast.NEW.push('tking');
})(window);
