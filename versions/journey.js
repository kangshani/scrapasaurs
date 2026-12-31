/* What a player would typically be wearing at each point of the map, on each level: plays only the winning and the item rolls, not the fights.
   He goes row by row, wins each of the three regular fights in turn (n wins a row in all, half as many on the easiest level), then beats the boss
   a couple of times. He wears whatever has more Power, keeps the best spare weapon, scraps the rest and spends the scrap on his weakest part. */
const Loot = require('./loot.js'), Gear = require('./gear.js'), LV = ['kid', 'easy', 'rookie', 'fighter', 'champion'], KINDS = Object.keys(Gear.PARTS), BOSS = ['steg', 'raptor', 'digger', 'drill', 'blimp', 'king', 'maw', 'thunder', 'tking'];
const WEAPON = BOSS.map(b => KINDS.find(k => Gear.PARTS[k].from === b));
function rng(a) { a >>>= 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function take(L, q, cap) { if (Loot.power(q) > Loot.power(L.worn[q.slot])) { const old = L.worn[q.slot]; Loot.wear(L, q); if (old.id) Loot.drop(L, old); } else L.scrap += Loot.worth(q); for (;;) { const q = Object.values(L.worn).filter(q => Loot.canRaise(L, q, cap)).sort((a, b) => b.c - a.c || a.lv - b.lv)[0]; if (!q) break; Loot.raise(L, q, cap); } }
const WINS = { kid: 4, easy: 4, rookie: 4, fighter: 5, champion: 6 } /* real players win each fight about once and move on */, copy = o => JSON.parse(JSON.stringify(o));
/* Snapshots of his six items: [row][0 = when he meets the regular fights, 1 = the first time he meets the boss, 2 = after all the wins of the row] */
function walk(lv, seed) {
  const rnd = rng(seed * 7919 + 11), L = Loot.fresh(), lvIdx = LV.indexOf(lv), out = [], n = WINS[lv]; let cap = 1;
  for (let row = 0; row < 8; row++) { const snap = []; for (let k = 0; k < n; k++) { if (k === seed % 3) snap.push(copy(L.worn)); /* some have just arrived, others have won here once or twice */ if (k === 3) snap.push(copy(L.worn)); take(L, Loot.roll(L, { lvIdx, row, boss: false, carry: Loot.CARRY[row][k % 3] }, rnd), cap); } snap.push(copy(L.worn)); out.push(snap); cap = row + 1; for (let k = 0; k < 1; k++) take(L, Loot.roll(L, { lvIdx, row, boss: true, weapon: WEAPON[row] }, rnd), cap); }
  return out;
}
/* What he wears in the Cloud, fight by fight. The gate wants ten orbs and two Legendary items at once, so nobody gets there straight from the last row: he fights the sky and
   throne rows again until he has both, and picks up better items on the way. Then every Cloud win gives an item of strength 9. Returns six items for each of the four fights.
   Checked with the play log: a child on Rookie came in with Power 938 to 982 and had 1199 after the Thunder King. */
const GATE = 14, EACH = 3; // fewest wins on the way to the gate; wins in each Cloud fight before he meets the next one
function climb(lv, seed) {
  const L = Object.assign(Loot.fresh(), { worn: copy(walk(lv, seed)[7][2]) }), rnd = rng(seed * 31 + 7), lvIdx = LV.indexOf(lv), out = [], win = (row, boss, k) => take(L, Loot.roll(L, { lvIdx, row, boss, weapon: WEAPON[row], carry: Loot.CARRY[row][k % 3] }, rnd), 8), gold = () => Object.values(L.worn).filter(q => q.c === 4).length;
  for (let n = 0; n < GATE || gold() < 2 && n < 60; n++) win(n % 4 === 1 ? 6 : 7, n % 2 === 1, n >> 1);
  for (let c = 0; c < 4; c++) { out.push(copy(L.worn)); for (let k = 0; k < EACH; k++) win(8, false, c); }
  return out;
}
module.exports = { walk, climb, take, LV, WINS, WEAPON, rng };
if (require.main === module) { const med = a => a.sort((x, y) => x - y)[a.length >> 1]; for (const lv of LV) { console.log(lv); const all = Array.from({ length: 200 }, (_, i) => walk(lv, i + 1)); for (let r = 0; r < 8; r++) console.log('  row', r + 1, [0, 1, 2].map(k => { const w = all.map(a => a[r][k]), e = w.map(Loot.effects); return `Power ${String(med(w.map(Loot.might))).padStart(3)} dmg ${med(e.map(x => x.dmg)).toFixed(2)} hp ${med(e.map(x => x.hp)).toFixed(2)} crit ${med(e.map(x => x.crit)).toFixed(2)} haste ${med(e.map(x => x.haste)).toFixed(2)} str ${med(e.map(Loot.strength)).toFixed(1)}`; }).join(' | ')); } }
