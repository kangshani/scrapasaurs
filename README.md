# Scrapasaurs

A soulslike robot dinosaur fighting game for the browser. Watch the wind-up, then block, dodge or step away, and hit back.

## Play on the Mac

Double-click `index.html`. Nothing to install. It opens the map: 32 fights in three parts, five levels, and the Cloud, which has to be unlocked.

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

Eight rows in three parts. In each row three fights are open from the start (a crew, a rival and his giant; in **Sea and sky** a crew and two rivals); beating all three opens the row's boss, who is much harder.

**Every difficulty level is a game of its own:** its own wins, records, items and scrap. Nothing is shared between levels.

Each card shows the difficulty for him right now from 1 to 10 (skull; it goes down as his items get better), the Power he should have (bolt; green when he has it), what the enemy drops, and his record.

The rules are in `versions/adventure/rules.js`, the screens in `versions/adventure/adventure.js`.

## Items

Every win drops one item in a crate; a loss drops nothing. A regular enemy drops one of the two kinds shown on his card. A boss drops only weapons, always his own kind.

| Colour | Name | Stats |
|---|---|---|
| White | Common | 1 of the part's two |
| Green | Uncommon | 1, bigger |
| Blue | Rare | both |
| Purple | Epic | both, bigger |
| Orange | Legendary | both, biggest, with a name of its own and a golden sparkle |

| Part | Stats | What the stats do |
|---|---|---|
| Weapon | Attack, Critical | Attack: every hit does more. Critical: lucky hits come more often and hit harder, and reach further in a crowd |
| Helmet | Health, Critical | Health: more health |
| Body armor | Health, Block | Block: armor, every hit hurts less, and perfect blocks are a little easier |
| Legs | Speed, Dodge | Speed: he runs and strikes faster, and the fire is ready sooner. Dodge: safe for longer in a roll, and after a roll through a blow he glows for 4 seconds: he hits harder and takes less |
| Tail | Block, Dodge | |
| Boiler | Attack, Speed | |

- **Better items:** rarer colours come more often on harder levels, in later rows and from bosses (`ODDS` in `versions/loot.js`). Later rows also have bigger numbers in every colour. Within a colour each number still rolls between 82% and 118%.
- **Safety net, hidden:** after five white or green items in a row, a blue or better gets likelier with every win; after forty wins without an orange, so does an orange.
- **Scrap** comes from items he does not want. It raises an item to the strength of the next row, up to the furthest row whose boss he has beaten.
- **The bag** holds four spares of each part; when it is full, the weakest one becomes scrap. **Power** is all the points of the six items he wears, added up.

## How tough each fight is

**The game is easier than the tuned fights on purpose.** `EASE` at the end of `versions/gear.js`: enemies have half the health, Rustjaw has 25% more, and the enemies of a crowd hit 30% softer. On **7 years old** everything also hits 40% softer (`gentle` in the level lists). To make the whole game harder or easier, change these numbers and run `node versions/skull.js`.

`node versions/balance.js` sets every fight (about an hour for all levels; add a level such as `rookie` for one, and `- rampage` or `- 0-7` for some fights). Two kinds of pretend player, both fitted to real play logs (see "The testers"), fight every enemy in the items they usually have when they get there. The program sets how much the enemy takes, so that a won fight lasts as long as `SECS` says, and how hard he hits, so that they win as often as `WANT` says:

| Level | Regular fights | Bosses |
|---|---|---|
| 7 years old | 99% | 95% |
| Easy | 93% | 84% |
| Rookie | 80% | 63% |
| Fighter | 58% | 42% |
| Champion | 42% | 26% |

This is for the first tries. Whoever goes back for better items wins more often. Three rules keep it fair: one blow never takes more than a set share of his health (`BLOW`, `CROWD`), then the enemy gets more health instead; a boss has more health and is won less often than the rest of his row; and the two easiest levels may only get softer.

**The shield:** the enemy's big moves (19 damage or more before level and items, 24 in a crowd) put a bubble around him for 1.6 seconds, in every kind of fight. It is always the same moves, whatever he wears. It stops all damage, and perfect blocks and dodges still count (`BIG`, `SHIELD` in each `core.js`). Together with the limit per blow it keeps a fight from being over in a few blinks.

- `node versions/stats.js [levels] [players]` measures how much one more item's worth of points helps in each of the six stats. They should help about equally, and none may lower the win rate.
`node versions/enemies.js rookie,fighter` checks the enemies against each other: the two children and a third pretend player, the **roller** (a grown-up who only rolls, fitted to a parent's fights), meet them all, and the program names every enemy that is out of line for one of them. The roller never counts for how often a fight should be won: the game is for children.

Afterwards run `node versions/skull.js`: it sets the skulls and the Power on every card. `node versions/journey.js` prints what players typically wear in each row. `node versions/kid.js rookie 12` plays whole journeys, items and all, and prints the wins, losses, boss tries, longest losing streak and minutes of each row. (`tune.js`, `polish.js` and `twice.js` are the older programs; `balance.js` replaces them and only borrows a few functions.)

## The Cloud

The fourth part of the map, for a player who has seen the rest. It opens on each level separately, and stays open for good, when he has both:

- **10 mythic orbs.** The first win without oil against each of the eight bosses gives one, and Thunderwing gives another one every time. They are not used up. A boss with an orb to win says so on his card.
- **2 Legendary items at the same time,** worn or in the bag.

| Fight | What it is |
|---|---|
| The soar crew (first) | 500 small robots, exactly: among them 30 baby Stilts, 30 baby Beakys and 3 small Thunderwings |
| Skysoarer (opens after the soar crew) | Big and black, three demon horns, two pairs of red eyes: three horn jabs, four eye beams, a dive, a red blast and Nightfall |
| Cloudfixer (opens after Skysoarer) | A T. rex in a top hat who cannot attack. Three hits beat him, weak or strong, but nothing hurts him while he has a cloud. He starts with 3 storm clouds and pulls a new one out of his hat every 7 seconds, up to 4 at once. After his last cloud the next one takes at least 3.5 seconds. The clouds strike with lightning or ram, one at a time (two on Champion); they can be beaten (`FIX`, `clouds()` and `storm()` in `rampage/core.js`) |
| Thunder King (opens after Cloudfixer) | The last boss of all: a giant storm T. rex with bones of lightning, a crown and a lightning sword. Two lives. In the first half he is wrapped in a storm cloud, in the second he is only bones, and faster. He has five tricks and uses one every other turn (see below). He drops the Thunder sword |

The Cloud is much harder than everything before it, and `versions/balance.js` sets it with win rates of its own (`CLOUD`), in the items players really wear there (`climb` in `versions/journey.js`: ten orbs and two Legendary items, and then better with every Cloud win). The play log showed why: on Rookie a child came in with Power 938 to 982 and had 1199 later, while the fights had been set for about 905, and he won 21 of 25. First tries should be won about this often:

| Level | Soar crew | Skysoarer | Cloudfixer | Thunder King |
|---|---|---|---|---|
| 7 years old | 80% | 79% | 86% | 38% |
| Easy | 43% | 35% | 64% | 20% |
| Rookie | 18% | 21% | 42% | 5% |
| Fighter | 10% | 5% | 27% | 3% |
| Champion | 8% | 4% | 15% | 3% |

On New Year's Day 2027 all of them but Cloudfixer were made 50% harder: a fight costs about half as much health again (the two giants hit 25% harder and take 20% more; the soar crew hits 15% harder, and its three Thunderwings are much tougher and sooner ready again). Better items still help: with Power 1199 on Rookie the pretend players win about 25%, 50%, 90% and 20% of the four. On the two easiest levels up to nine robots instead of two attack at once in the soar crew (`pushy`), and up to Rookie the storm clouds wait less between two blows (`rush`), instead of ever harder hits. Cloudfixer was once set so high that a grown-up lost four times out of four: always check him with the roller too.

The Cloud's items are one step stronger than the throne row's (strength 9), and beating the Thunder King lets scrap raise items to 9 too. The Cloud does not count for the Champion title and is not in Practice. An older page that meets a login with Cloud progress asks for a reload instead of overwriting it.

## Sea and sky

- **Sea** (`sea: true`): the ground is flooded. Nell, Fin Flash and Admiral Maw slide on the water and attack with jets, waves and geysers.
- **Sky** (`sky: true`): Beaky, Stilts and Thunderwing stay up high, out of reach, and come down only to strike. Then they rest on the ground for a moment. They have much less health. Fire, or a feather knocked back with a perfect block, brings them down early.

`versions/wild.js` draws them; their fights are `WILD` in `versions/showdown/core.js`, and the splash and flap crews are in `versions/rampage/core.js`.

In a duel from Rookie up, rolling on and on does not work: from the third roll in a row it barely protects him (`cover` in `versions/showdown/core.js`).

## Logins

A player can make a login on the map (**Log in**) and go on with the same wins and items on another device. What he has already won on the device goes into the login. The password can be anything, even nothing; capitals, spaces and dashes in it do not matter. It is shown to whoever is logged in on that device and to the owner of the database, so it should not be a real one. No e-mail, no real name.

- The saves are in a free Firebase Realtime Database. `cloud/address.js` holds its address; while that is empty, there is no Log in button and everything stays on the device.
- Nobody can list, delete or overwrite the saves of others (`cloud/rules.json`).
- **A forgotten password:** the owner of the database finds it in the Firebase console, **Realtime Database**, **Data**, under `players`: one line per player: name, password and the made-up name he has in the play log. (`node cloud/who.js "Player name"` also tells the made-up name.) The game can add lines there but nobody can read them through it.
- The game always saves on the device first and works without internet. If he played on two devices without internet, both sets of wins count, and the items come from the device with more wins.
- As long as one device is still logged in, the password is also shown there and can be changed there. His other devices stay logged in.
- Practice and the sound settings stay on the device.
- **The play log is online and open:** every fight of a logged-in player is one line under `fights`, and anyone can read it, without a login. It is kept apart from the saves and shows a made-up name such as "Copper Raptor 42" instead of the player name, so it leads neither to a player's progress nor to his password. Lines can be added but not changed or deleted. Fights from before the login stay on the device until someone presses **Add older fights** on the log page.

To set it up: make a project at [console.firebase.google.com](https://console.firebase.google.com), open **Realtime Database**, create a database in locked mode, paste `cloud/rules.json` under **Rules** and publish it, then put the address of the database into `cloud/address.js`.

## The testers

| Tester | Question | Run it |
|---|---|---|
| Loophole hunter | Is there a lazy way to win? It invents button habits, keeps the ones that win and mixes them. | `node versions/hunter.js rookie 30` (level, seconds per fight, first fight, last fight, most different buttons, weapon) |
| Pretend players | Is it fair? They only know what the screen shows and play like two real children (see below). | `node versions/kid.js kid,easy,rookie 12` |
| Replay | Do the pretend players still play like the real ones? | `node versions/replay.js fights.json` |
| Rough handling | Can anything break? Many fingers, turning, switching apps, reloading, damaged saves, on the real page. | `python3 versions/rough.py webkit 8` (or `chrome`; first fight 0 = saves and the whole journey) |
| Fixed list of cheap habits | A quick check of the hunter's subject. | `node versions/strategies.js rampage 24 fighter` |

**How the pretend players play** (`WHO` and `TYPES` at the top of `versions/kid.js`). Two kinds, both fitted to more than 230 real fights of two children: the **striker** hits all the time, the **blocker** watches and taps Block. What the logs showed:

- They tap the right button two to four times, starting about 0.4 seconds before the blow. They seldom mix up Block and Dodge.
- In a string of blows they stay in rhythm and do not think again before each one.
- They hit about twice a second in a duel and three times a second in a crowd, even while running, and often when they should wait.
- They look away now and then, and their finger sometimes lands beside the button. Each special move has to be worked out before it goes right.
- They pick items by Power or because they look good, often forget the scrap, and after four losses in a row they stop for the day.

`node versions/replay.js fights.json` compares them with the open play log: the pretend player fights every real fight again, in the same items. Do this with new logs from time to time, and before balancing again.

The play log (Practice, then **Play log for grown-ups**) keeps how each of the last 300 real fights went on that device: the result, the time, what he wore with its colour, strength and points, his Power, what hit him, his timing, and the version of the game. No names. It can be copied out to compare. `versions/log.html` shows the fights of every player with a login, from all his devices (up to the last 500 each), on any device and without a password. On a device where he is logged in, it says which made-up name is his.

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

The **Thunder King** has five:

| Trick | What he does | How to beat it |
|---|---|---|
| Catch the Lightning | Throws a lightning bolt | A perfect block catches it; then Heavy throws it back, twice as strong as Light |
| Flash... Boom! | The sky flashes, and later thunder rolls in as a ring, at a different speed each time | Do not press at the flash; block when the ring arrives |
| Boomerang Blade | Throws his sword; it sticks in the ground behind you and flies back | Hit him while he has no sword, then dodge it: it hits its owner |
| Three Kings (second half) | Three kings, one with a burning heart. On Rookie they change places once, higher up twice, and the heart blinks | Hit the one with the heart |
| Bone Storm (once, at half time) | Falls apart; his bones fly one by one, then his skull | Yellow: block. Red: dodge. Hit the skull away |

The rules are in `versions/showdown/tricks.js`; how they look and sound is in `versions/showdown/tricks-show.js` and `king-show.js`. The King himself is drawn in `versions/tking.js`.

## The Workshop

The **Workshop** button on the map shows what he wears and his spares, one tab for each part. He can wear, power up or scrap an item, and try a weapon on the barrels. Everything he wears shows on Rustjaw in its colour, in every fight.

The buttons never change; a weapon changes what Light and Heavy do. The weapons follow the families of soulslike games:

| Weapon | Like | Light | Heavy | Strong | Weak | From |
|---|---|---|---|---|---|---|
| Jaws | straight sword | bite | body slam | everything | nothing special | the start, Big Digger |
| Spike hammer | great hammer | big overhead swing | smash that shakes the ground; a blow does not stop it | damage | slow | Old Smokestack |
| Razor claws | claws, daggers | very quick slash | four quick slashes | speed | short, weak hits | Razor Queen |
| Drill | spear | long thrust, hardest at the tip | rushes forward, three hits | distance | only hits in front | Drillhorn |
| Anchor chain | whip | long sweep, also hits flyers | spins it round, three hits on both sides | crowds | slow to start, soft hits | Admiral Maw |
| Tachi | katana | quick, long cut; instant right after a roll (flash cut) | long stab; Light, Light, Heavy sheathes the sword, then cuts | timing | crowds | Captain Blimp |
| Giant sword | colossal sword | wide chop, very far | chop from the sky | damage and reach | slow | King Chrome |
| Twinblade | twinblade | every Light cuts twice | five spinning cuts, both sides | long combos | weak single hits | Thunderwing |
| Thunder sword | storm swords that throw lightning | long cut | two strokes of lightning, further than any other weapon | distance | his Heavy starts slowly and hits only in front | Thunder King |

Numbers are in `versions/gear.js`, looks and moves in `versions/gear-show.js`.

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

**The main game (`index.html`, rules in `versions/adventure/rules.js`) joins them into one journey:** each rival sends his crew (Rampage), fights a duel (Showdown) and returns as a giant (Titan), and each row has a boss of its own (a harder Showdown). The list of fights is at the top of `rules.js`.

| Folder | What it is | Rules to tune |
|---|---|---|
| `versions/showdown` | A strict timing duel. Perfect blocks build a chain, and one Counter spends it. | `core.js`: `P`, `RIVALS` |
| `versions/rampage` | One robot against about 200. Wrecks drop scrap, and scrap makes him grow. | `core.js`: `P`, `KIND` (15 crowd enemies and 2 lieutenants), `STAGES` |
| `versions/titan` | A giant with four parts to break, rip off and throw back. | `core.js`: `P`, `TITANS` |

- Levels are **7 years old**, Easy, Rookie, Fighter and Champion, set in `LEVELS` in `kit.js` (`simulate.js` has a copy). `simple: true` on the easiest one means at most two blows in a row, no special attacks, two crowd robots attacking at once, and giants that wear out sooner.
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

**New versions reach everybody by themselves:** each time the map opens (at most every two minutes), the page looks whether a newer version is online, and if so it loads again (`fresh` in `versions/kit.js`).
