/* Which made-up name does a player have in the open play log?   node cloud/who.js "Player name" ["Another one"]
   Capitals, spaces and dashes do not matter. It only works from the name to the made-up name, never back. Not part of the game. */
globalThis.SSCloudAddress = ''; const C = require('./cloud.js');
(async () => { for (const n of process.argv.slice(2)) { const who = await C.whose(n); console.log(`${C.tidy(n)}  =  ${C.alias(who)}   (fights/${who})`); } })();
