#!/usr/bin/env node
/* Checks every sound and tune: loud enough on a small speaker, no crackle, every
   move has its own sounds, the levels rise in order, and no two are too alike. */
const D = require('../src/data.js'), T = require('../src/synth.js'), M = require('../src/music.js');
const dB = v => 20 * Math.log10(v + 1e-9), names = Object.keys(T.S), snd = {}; let bad = 0; const fail = s => { bad++; console.log('PROBLEM', s); };
for (const n of names) { const b = snd[n] = T.build(n); if (b.some(v => !isFinite(v) || Math.abs(v) > 1)) fail(n + ' clips'); const l = dB(T.loud(b)); if (Math.abs(l - T.S[n][0]) > 2) fail(`${n} is ${l.toFixed(1)} dB, wanted ${T.S[n][0]}`); }
for (const r of D.CUP.rivals) { if (!snd['cry_' + r] || !snd['ow_' + r]) fail('no voice for ' + r); for (const m of D.RIVALS[r].moves) for (const k of ['w_', 's_']) if (!snd[k + m.id]) fail(`${m.name} has no ${k} sound`); }
const MORE = { bill: ['club', 'back', 'ball', 'roll', 'tuck'], jet: ['peck', 'wing', 'dive', 'darts', 'gale', 'scream'], tri: ['biteA', 'biteB', 'biteC', 'breath', 'tread', 'howl'] }; // the bosses added in versions/
for (const r in MORE) for (const n of ['cry_' + r, 'ow_' + r, ...MORE[r].flatMap(m => ['w_' + m, 's_' + m])]) if (!snd[n]) fail('no sound ' + n);
const rising = (t, a) => { const l = a.map(n => dB(T.loud(snd[n]))); console.log(t.padEnd(22), a.map((n, i) => `${n} ${l[i].toFixed(1)}`).join('  <  ')); for (let i = 1; i < l.length; i++) if (l[i] < l[i - 1] + 1) fail(t + ' does not rise at ' + a[i]); };
rising('His hits', ['hit1', 'hit2', 'hit3', 'smash', 'hit4']); rising('Hits on him', ['hurt1', 'hurt2', 'hurt3']); rising('Stuns', ['stun1', 'stun2', 'wobble', 'stun3']); rising('Blocks', ['blocked', 'perfect']);
/* A rough "ear": how much energy is in 14 pitch bands over 12 slices of time, plus length. */
function ear(b) { const sl = 12, w = Math.floor(b.length / sl), out = []; for (let s = 0; s < sl; s++) { const row = []; let tot = 1e-6; for (let k = 0; k < 14; k++) { const f = 90 * Math.pow(1.38, k), fl = T.filt(); let e = 0; for (let i = s * w; i < (s + 1) * w; i += 1) { const v = fl(b[i], f, 3).bp; e += v * v; } row.push(e); tot += e; } for (const e of row) out.push(Math.sqrt(e / tot)); out.push(Math.sqrt(tot / w) * 1.5); } out.len = Math.log2(b.length); return out; }
const ears = Object.fromEntries(names.map(n => [n, ear(snd[n])])), pairs = [];
const apart = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s / 12) + 0.12 * Math.abs(a.len - b.len); };
for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) pairs.push([apart(ears[names[i]], ears[names[j]]), names[i], names[j]]);
pairs.sort((a, b) => a[0] - b[0]); console.log('Most alike:           ', pairs.slice(0, 6).map(p => `${p[1]}/${p[2]} ${p[0].toFixed(2)}`).join('  '));
const same = (a, b) => a.slice(0, 2) === b.slice(0, 2) && /^[ws]_/.test(a) && [...D.CUP.rivals.map(r => D.RIVALS[r].moves.map(m => m.id)), ...Object.values(MORE)].some(l => [a, b].every(n => l.includes(n.slice(2))));
const mv = pairs.filter(p => same(p[1], p[2])); console.log('Closest rival moves:  ', mv.slice(0, 4).map(p => `${p[1]}/${p[2]} ${p[0].toFixed(2)}`).join('  ')); if (mv[0][0] < 0.25) fail('two moves of one rival sound too alike');
for (const n in M.TRACKS) { const tr = M.TRACKS[n], a = M.run(M.painter(tr, tr.beat, true, M.DB)); console.log('Track', n.padEnd(16), (a.length / T.SR).toFixed(0) + ' s loop,', dB(T.loud(a)).toFixed(1), 'dB', tr.heat ? 'with a second layer' : ''); if (tr.heat) M.run(M.painter(tr, tr.heat, true, M.DB)); }
console.log(names.length, 'sounds,', bad, 'problems'); process.exit(bad ? 1 : 0);
