/* One picture and one colour per action, the same in every game.
   Green = attack, yellow = block, red = dodge: the same colours as a rival's eyes. */
(function (root) {
  const ln = 'fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"', P = {
    light: `<path d="M33 7Q30 26 15 41M22 6Q20 20 8 31M42 13Q38 29 25 43" ${ln}/>`,
    heavy: `<path d="M11 7h25a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4Z"/><path d="M24 24V42" ${ln.replace('6"', '8"')}/>`,
    block: '<path d="M24 4 42 10V22Q42 37 24 45Q6 37 6 22V10Z"/>',
    dodge: `<path d="M8 33A17 17 0 1 1 38 34" ${ln}/><path d="M44 24 39 42 25 31Z"/>`,
    ranged: '<path d="M27 3Q30 13 37 19Q44 26 40 35Q35 45 24 45Q11 45 8 33Q6 24 14 16Q15 23 20 24Q18 12 27 3Z"/>',
    roar: `<path d="M5 17v14h9l12 10V7L14 17Z"/><path d="M33 17q5 7 0 14M39 10q10 14 0 28" ${ln.replace('6"', '5"')}/>`,
    heal: '<path d="M24 4Q38 22 38 31A14 14 0 0 1 10 31Q10 22 24 4Z"/>',
  };
  root.SSIcons = { svg: k => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">${P[k] || ''}</svg>`, face: (k, name, pic) => `${root.SSIcons.svg(pic || k)}<span>${name}</span>` };
})(window);
