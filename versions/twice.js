/* Makes the Cloud twice as hard as the sky (three times from Rookie up: a real player found two too easy there), and writes that into adventure/tuning.js.
   Hard = the share of his health a fight costs the pretend child (danger in skull.js). He wears the same items in both: what he typically has after the sky.
   The soar crew is measured against the flap crew, Skysoarer against Beaky and Stilts together. Everybody in the Cloud also takes more
   before he falls (the last number in PAIRS, a quarter more from Rookie up); how hard they hit is then set so that the cost comes out at HARD times the sky's. Afterwards run skull.js for the cards.
   node versions/twice.js [levels] [fights per try] [file to write instead] */
const fs = require('fs'), path = require('path'), FILE = path.join(__dirname, 'adventure/tuning.js'), { X, A } = require('./tune.js'), { danger, wins } = require('./skull.js'), J = require('./journey.js'), HARD = lv => ['kid', 'easy'].includes(lv) ? 2 : 3, TAKES = lv => HARD(lv) > 2 ? 1.25 : 1;
const N = +process.argv[3] || 48, at = id => A.steps.findIndex(q => q.id === id), PAIRS = [['rampage:soar', ['rampage:clouds'], 1], ['showdown:skysoarer', ['showdown:beaky', 'showdown:stilts'], 2]];
for (const lv of (process.argv[2] || J.LV.join(',')).split(',')) {
  const W = Array.from({ length: N }, (_, k) => J.walk(lv, 90000 + k)[7][2]); X.tough[lv][8] = X.tough[lv][7];
  for (const [id, sky, twice] of PAIRS) {
    const i = at(id), from = sky.map(at), mean = fn => from.reduce((a, k) => a + fn(k), 0) / from.length, base = mean(k => danger(k, lv, W, N)); X.more[lv][i] = +(mean(k => X.more[lv][k]) * twice * TAKES(lv)).toFixed(2);
    let lo = 0.3, hi = mean(k => X.foe[lv][k]) * 8; for (let k = 0; k < 9; k++) { const m = Math.sqrt(lo * hi); X.foe[lv][i] = m; danger(i, lv, W, N) < HARD(lv) * base ? lo = m : hi = m; } X.foe[lv][i] = +Math.sqrt(lo * hi).toFixed(2);
    const now = danger(i, lv, W, N); console.log(lv.padEnd(8), id.padEnd(19), `takes x${X.more[lv][i]} hits x${X.foe[lv][i]} (sky x${mean(k => X.foe[lv][k]).toFixed(2)})  cost ${now.toFixed(2)} against ${base.toFixed(2)}: ${(now / base).toFixed(2)} times  wins ${Math.round(100 * wins(i, lv, W, N))}% against ${Math.round(100 * mean(k => wins(k, lv, W, N)))}%`);
  }
}
const out = process.argv[4] || FILE, t = fs.readFileSync(FILE, 'utf8'), a = t.indexOf('const T = ') + 10, b = t.indexOf('; root.SSTuning'); fs.writeFileSync(out, t.slice(0, a) + JSON.stringify(X) + t.slice(b));
