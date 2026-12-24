# Scrapasaurs

A soulslike robot dinosaur fighting game for the browser. Watch the wind-up, then block, dodge or step away, and hit back.

## Play on the Mac

Double-click `index.html`. Nothing to install.

| Keys | What it does |
|---|---|
| ← → | Move |
| A | Attack (tap up to three times for a combo) |
| S | Block. Press it just as a hit lands for a perfect block |
| D or Space | Dodge |
| F | Fireball, once the Fire jaw is fitted |
| W | Drink an oil can to heal |
| Esc | Pause |

## Play online

https://kangshani.github.io/scrapasaurs/

The game is hosted free on GitHub Pages. Any change pushed to `main` goes live after a minute or two.

## Play on the iPad or iPhone

Open that address in Safari and turn the device sideways. The iPad's bigger screen makes the wind-ups easier to read. For full screen, use **Share**, then **Add to Home Screen**. Progress is saved separately on each device.

## Tune the difficulty

- Open `sim/index.html`, or add `sim/` to the web address. Choose a level and a computer player, move the sliders and run the fights.
- **Use these settings in the game** applies the sliders on that device only. To change it for everyone, edit `D.TUNE` in `src/data.js`.
- The bottom table shows the real fights played on that device.
- From Terminal, with Node installed: `node sim/run.js 1000 fighter`

## Where things are

| File | What is in it |
|---|---|
| `src/data.js` | Every number: health, damage, timings, parts, rivals, levels |
| `src/core.js` | The fight rules, shared by the game and the simulator |
| `src/bots.js` | The computer players used by the simulator |
| `src/art.js` | Robot shapes and poses |
| `src/scene.js` | Arena, camera and effects |
| `src/game.js` | Screens, keyboard and touch |
| `docs/SPEC.md` | Requirements |
