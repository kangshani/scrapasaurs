#!/usr/bin/env node
/* Usage: node sim/run.js [fights] [level]
   Example: node sim/run.js 2000 fighter */
const D = require('../src/data.js'), B = require('../src/bots.js');
const n = +process.argv[2] || 1000, levels = process.argv[3] ? [process.argv[3]] : Object.keys(D.LEVELS);
// What he is likely to be wearing by the time he meets each rival.
const KIT = { spike: { ranged: 'fire' }, grape: { ranged: 'fire' }, boss: { ranged: 'fire', arms: 'drill' } };
const pct = x => (100 * x).toFixed(0).padStart(3) + '%';
for (const level of levels) {
  console.log(`\n${D.LEVELS[level].name}, ${n} fights each`);
  console.log('player     rival             wins         length (p10 / median / p90)   hurt most by');
  for (const bot of Object.keys(D.BOTS)) {
    let sum = 0;
    for (const rival of D.CUP.rivals) {
      const s = B.batch({ level, bot, rival, equip: KIT[rival], chips: ['smash'], seed: 1 }, n); sum += s.win;
      console.log(bot.padEnd(10), D.RIVALS[rival].name.padEnd(16), pct(s.win), `±${(196 * s.se).toFixed(0)}`.padEnd(5),
        [s.p10, s.p50, s.p90].map(x => x.toFixed(0).padStart(5) + 's').join(' '), '        ', s.hits.slice(0, 3).map(h => h[0] + pct(h[1])).join(', '));
    }
    console.log(' '.repeat(10), 'average'.padEnd(16), pct(sum / D.CUP.rivals.length));
  }
}
