# Scrapasaurs

A soulslike robot dinosaur fighting game for the browser. Watch the wind-up, then block, dodge or step away, and hit back.

## Play on the Mac

Double-click `index.html`. Nothing to install. It opens the map: 32 fights in three parts, five levels.

| Keys | What it does |
|---|---|
| ← → | Move |
| A | Light attack (tap up to three times for a combo) |
| Q | Heavy attack: slow, but hits hard and helps stun |
| S | Block. Press it just as a hit lands for a perfect block |
| D or Space | Dodge |
| F | Fire, once the ring round the button is full |
| W | Drink an oil can: 2 per fight, 30% of full health each. He can be hit while he drinks |
| Esc | Pause |

## Buttons and colours

The colours match a rival's eyes, in every game: **green = attack, yellow = block, red = dodge**. On touch screens Attack sits under the right thumb, Block on its left, Dodge on its right, and the extra moves above. A button glows white when now is the moment to press it. Every fight in every game has the same five: Light, Heavy, Block, Dodge, Fire.

## Combos

The same in every fight. Two Light hits light two lamps over his head, then the third lamp flashes:

- **Light, Light, Light: Triple Bite.** About seven times a normal Light in a duel.
- **Light, Light, Heavy: Scrap Slam.** The strongest hit he has. It breaks a duel rival's guard, takes a big part of a giant's piece, and hits everyone around in a crowd.

## The map

Eight rows in three parts. In each row three fights are open from the start (a crew, a rival and his giant; in **Sea and sky** a crew and two rivals); beating all three opens the row's boss, on that level and every easier one: a win never opens a boss on a harder level. The first win of each fight earns an upgrade. Each card shows his best record and the level it was on (tries, wins, and the best win or the closest loss). A record on a harder level always beats one on an easier level. It also shows a difficulty from 1 to 10.

`node versions/rate.js` measures the difficulty: a pretend child plays every fight on every level with 0, 8, 16 and 24 upgrades, and it writes how much of his health each fight takes to `versions/adventure/difficulty.js`. Run it again after changing any fight. The number on the card goes down as he collects upgrades.

## Sea and sky

- **Sea** (`sea: true`): the ground is flooded. Nell, Fin Flash and Admiral Maw slide on the water and attack with jets, waves and geysers.
- **Sky** (`sky: true`): Beaky, Stilts and Thunderwing stay up high, out of reach, and come down only to strike. Then they rest on the ground for a moment. They have much less health. Fire, or a feather knocked back with a perfect block, brings them down early.

`versions/wild.js` draws them; their fights are `WILD` in `versions/showdown/core.js`, and the splash and flap crews are in `versions/rampage/core.js`.

## The testers

| Tester | Question | Run it |
|---|---|---|
| Loophole hunter | Is there a lazy way to win? It invents button habits, keeps the ones that win and mixes them. | `node versions/hunter.js rookie 30` (level, seconds per fight, first fight, last fight, most different buttons) |
| Pretend 9-year-old | Is it fair? He sees what the screen shows, a third of a second late, and learns each move by meeting it. | `node versions/kid.js kid,easy,rookie 20` |
| Rough handling | Can anything break? Many fingers, turning, switching apps, reloading, damaged saves, on the real page. | `python3 versions/rough.py webkit 8` (or `chrome`; first fight 0 = saves and the whole journey) |
| Fixed list of cheap habits | A quick check of the hunter's subject. | `node versions/strategies.js rampage 24 fighter` |

The numbers for the pretend child are guesses. The play log (Practice, then **Play log for grown-ups**) keeps how each real fight went on that device, without names, and can be copied out to compare.

## Rewards for good timing

| Game | Perfect block | Perfect dodge |
|---|---|---|
| First version (`classic.html`) | The rival is stunned; a thrown thing flies back | The next hit is a power hit, and +1 heat |
| Showdown | +1 to the Counter chain; a thrown thing flies back | +1 to the chain, +2 for a red blow |
| Titan | The glowing part stays open longer | The same; after thrown things the nearest part opens |
| Rampage | The attacker is thrown into the crowd, a big one is stunned, a shot flies back, a bomb blows outwards; Fire fills up | The next Heavy is huge; Fire fills up |

A roll that carries him clear counts too, if it was timed well.

From Rookie up, a roll protects him only while he tumbles.

## Every boss has a trick of its own

Early in the fight, and again every few turns, the row's boss does something nobody else does. Beat it and he is stunned, wide open for a Counter. The button that helps lights up.

| Boss | What he does | How to beat it |
|---|---|---|
| Old Smokestack | Little robots pop out of his chimneys | Smash them into him |
| Razor Queen | Races past him from side to side | Block each time she passes |
| Big Digger | Boulder tennis | Hit the boulder back with Light until he misses |
| Drillhorn | Digs down and pops out of one of three holes | Watch the dirt, then bonk him |
| Captain Blimp | Flies up and drops ticking bombs | Knock them back up at him |
| King Chrome | "The King says...": he shows a button | Press that button in time |
| Admiral Maw | Opens his mouth and swallows the sea | Run away from him |
| Thunderwing | Lightning everywhere but one spot | Run into the green light |

The rules are in `versions/showdown/tricks.js`; how they look and sound is in `versions/showdown/tricks-show.js`.

## The Workshop

The **Workshop** button on the map opens three slots: Weapon, Legs and Boiler. Each boss he beats gives one part, and it shows on Rustjaw in every fight. A locked part can be tried out on the barrels too.

The buttons never change; a weapon changes what Light and Heavy do. The weapons follow the families of soulslike games:

| Weapon | Like | Light | Heavy | Strong | Weak | From |
|---|---|---|---|---|---|---|
| Jaws | straight sword | bite | body slam | everything | nothing special | the start |
| Spike hammer | great hammer | big overhead swing | smash that shakes the ground; a blow does not stop it | damage | slow | Old Smokestack |
| Razor claws | claws, daggers | very quick slash | four quick slashes | speed | short, weak hits | Razor Queen |
| Drill | spear | long thrust, hardest at the tip | rushes forward, three hits | distance | only hits in front | Drillhorn |
| Anchor chain | whip | long sweep, also hits flyers | spins it round, three hits on both sides | crowds | slow to start, soft hits | Admiral Maw |

| Part | What it does | From |
|---|---|---|
| Tank treads | hits hurt less, but he is slower | Big Digger |
| Thunder boots | runs faster, rolls further | Thunderwing |
| Turbo boiler | Fire is ready sooner | Captain Blimp |
| King's boiler | more health | King Chrome |

Numbers are in `versions/gear.js`, looks and moves in `versions/gear-show.js`. Open the game with `?parts` at the end of the address to try every part.

## Four tiers of effects

So that the screen stays readable and rare moments feel special, every effect has a tier (`versions/tiers.js`):

| Tier | What he sees | When |
|---|---|---|
| Everyday | a small spark | every Light, Heavy, roll and wreck |
| Good | a bit bigger, a small word | a block in a chain, 6 enemies at once, a great move repeated too soon |
| Great | dark background, slow motion, a big word | SCRAP SLAM, Perfect dodge, a part torn off, COUNTER x3 |
| Rare | all of that, gold rays and gold confetti | a boss trick beaten, MEGA COUNTER, COLOSSAL, 100 in a row, the win |

A great move gets its big show again after about 15 seconds, and two big shows never come right after each other. Enemy warnings always show at full size.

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

## The Moves page

The first version of the game (the Rust Cup) is kept in `classic.html`, outside the menus. **Moves**, on its cup screen, shows every attack, combo and rival move as a live demo. Rival moves stay hidden until he has met them in a fight. The text and demos are in `src/guide.js`. After changing timings or moves, run `node sim/check-moves.js` to confirm every demo still works.

## Check that moves are easy to read

`node sim/readability.js` ignores eye colors and icons, and measures how big each wind-up is, how soon it looks different from that rival's other moves, and how long that leaves him to react. Run it after changing any pose in `src/art.js`.

## Three new versions

`versions/` holds the three kinds of fight. They share the robots, scenery and sounds in `src/`, and each can be played alone from Practice.

**The main game (`index.html`, rules in `versions/adventure/adventure.js`) joins them into one journey:** each rival sends his crew (Rampage), fights a duel (Showdown) and returns as a giant (Titan), and each row has a boss of its own (a harder Showdown). The first win of each fight gives one upgrade. The fights, upgrades and how hard each one hits are lists at the top of `adventure.js`. `node versions/simulate.js adventure` checks the balance.

| Folder | What it is | Rules to tune |
|---|---|---|
| `versions/showdown` | A strict timing duel. Perfect blocks build a chain, and one Counter spends it. | `core.js`: `P`, `RIVALS` |
| `versions/rampage` | One robot against about 200. Wrecks drop scrap, and scrap makes him grow. | `core.js`: `P`, `KIND` (15 crowd enemies and 2 lieutenants), `STAGES` |
| `versions/titan` | A giant with four parts to break, rip off and throw back. | `core.js`: `P`, `TITANS` |

- Levels are **7 years old**, Easy, Rookie, Fighter and Champion, set in `LEVELS` in `kit.js` (`simulate.js` has a copy). `simple: true` on the easiest one means at most two blows in a row, no special attacks, two crowd robots attacking at once, and giants that wear out sooner. Check it with `LEVEL=kid node versions/simulate.js adventure`.
- `versions/kit.js` is the shared base: controls, menus, the main loop, freeze, slow motion and the screen slice.
- `versions/bosses.js` draws the six row bosses: Old Smokestack, Razor Queen, Big Digger, Drillhorn, Captain Blimp and King Chrome. Their fights are `BOSSES` in `versions/showdown/core.js`.
- `versions/cast.js` draws the three newer rivals (Wrecking Bill, Jet Screech, Tri-Rex) and the extra moves. `versions/rampage/critters.js` draws the ten newer crowd enemies.
- In each folder, `core.js` has the rules and a pretend player, and `game.js` has the drawing and sound.
- `node versions/simulate.js` plays hundreds of fights and prints win rates and lengths. Add a name to check just one, such as `node versions/simulate.js titan`.

## Sounds and music

Everything is made in code, with no audio files. `src/synth.js` holds the effects, with the loudness first in each line. `src/music.js` holds the tunes, written as notes. Listen to them all on `sim/sounds.html`. After a change, run `node sim/check-sounds.js`: it checks loudness, crackle, that hits and stuns get louder in order, and that no two moves of a rival sound alike.

## Add a new ranged attack

1. In `src/data.js`, add an entry to `D.RANGED` (speed, damage, heat cost, number of shots).
2. In the same file, add a part to `D.PARTS` with `slot: 'ranged'` and `ranged: '<its id>'`. It then appears in the workshop and as a reward.
3. In `src/scene.js`, add its look to `SHOTS`. Without one it looks like a fireball.

## Where things are

| File | What is in it |
|---|---|
| `src/data.js` | Every number: health, damage, timings, parts, rivals, levels |
| `src/core.js` | The fight rules, shared by the game and the simulator |
| `src/bots.js` | The computer players used by the simulator |
| `src/guide.js` | The Moves page: text, combos and demos |
| `src/art.js` | Robot shapes and poses |
| `src/scene.js` | Arena, camera and effects |
| `src/game.js` | Screens, keyboard and touch |
| `docs/SPEC.md` | Requirements |
