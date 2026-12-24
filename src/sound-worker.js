/* Builds sounds and music away from the game, so nothing stutters. */
importScripts('data.js' + self.location.search, 'synth.js' + self.location.search, 'music.js' + self.location.search);
onmessage = e => { const out = self.SSMusic.build(e.data); postMessage({ n: e.data, out }, out.map(b => b.buffer)); };
