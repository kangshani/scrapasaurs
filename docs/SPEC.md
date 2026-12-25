# Scrapasaurs: requirement spec

Version 3, 24 December 2026

## 1. Goal

A fighting game for kids who enjoy kart racers and classic one-on-one fighters. It should feel like a soulslike: he wins by watching the rival's movement and answering at the right moment, not by mashing buttons. It is pure fun, with no teaching goal.

| Requirement | Decision |
|---|---|
| Players | One. Two-player comes later |
| Fight length | 1 to 2 minutes |
| Difficulty | About 5 wins in 10 at Fighter level |
| Devices | Mac with keyboard, iPad (8th generation) and iPhone with touch |
| Hosting | Free, on public GitHub Pages |
| After a loss | Instant rematch, nothing lost |

## 2. Look

Scrap-metal toy robots with thick outlines, in three arenas: day, sunset and furnace night. Each robot is jointed, so its whole body moves during a wind-up.

![Title screen](img/title.png)
![Boss: crane slam](img/boss-slam.png)

The arena is 3,000 units wide, about three times the first mock-up. The camera follows both robots and zooms out when they move apart. Tyre walls mark the ends.

## 3. Fighting

**The loop:** watch, answer, punish, back off.

| Soulslike rule | How it works here |
|---|---|
| Readable wind-ups | Each move has its own body movement. Eyes glow yellow (block it), red (dodge it) or green (attack to stop it) |
| Delayed attacks | Wind-ups hold for a random extra moment, and some combos change, so counting does not work |
| Dodge | A roll that is safe for its first 0.34 seconds. Rolling towards a close rival goes right under it |
| Block and perfect block | Blocking costs energy. Blocking just as a hit lands stuns the rival, fills his stagger bar, and knocks a thrown tyre back |
| Stagger | Hits, combos, perfect blocks and interrupted power-ups fill an orange bar under the rival's health. When it is full he wobbles for 2.8 seconds, and Heavy becomes a finisher worth 13% of his health. Left alone for 4 seconds, the bar slowly drains |
| Energy | Attacking, dodging and blocking all use it, so he cannot attack for ever |
| Commitment | A swing cannot be cancelled until it has finished |
| Healing risk | Two oil cans per fight. Drinking takes a second, and rivals rush in when they see it |
| Openings | Rivals are open after big moves. A charge into the wall stuns them |

**His three ways to attack**

| Attack | What it does | When to use it |
|---|---|---|
| Light | Quick three-hit combo | Small openings |
| Heavy | One slow, big hit. Counts double towards a stun, uses twice the energy, and cannot be cancelled. Spike's is a short horn rush | Big openings, such as a stunned rival |
| Ranged | Hits from far away. Uses heat, earned by landing hits and perfect blocks. Fireball is the first type | Keeping his distance |

![Heavy attack wind-up](img/heavy-attack.png)

![Bar full, ready for the finisher](img/finisher-ready.png)
![Green power-up: attack to stop it](img/green-power-up.png)

**Combos**

The third Light, and a Heavy after two Lights, fill the stagger bar 1.8 times as much.

| Combo | Buttons |
|---|---|
| Triple bite | Light, Light, Light |
| Bite, bite, smash | Light, Light, Heavy |
| Block and smash | Perfect block, Heavy |
| Roll and bite | Dodge under him, Light, Light |
| Finisher | Fill the bar, then Heavy |
| Shoot and smash | Shoot, run in, Heavy |

**Moves page:** opened from the Rust Cup screen. It plays each attack, combo and rival move as a looping demo that uses the real fight rules, lights up the buttons as they are pressed, and says what to look for and how to answer. A rival's move shows as ??? until he has met it in a fight. After a loss, **Show me** opens the move that hurt him most.

![Moves page](img/moves.png)

**Movement first**

Every wind-up is a large, whole-body movement copied from something he already knows, so he can read it without the eye color.

| Rival | Wind-ups |
|---|---|
| Spike | Bull pawing the ground (charge), horse rearing (quake), nose to the floor (scoop), boxer bouncing back (jab), seal with a ball (tyre toss), kettle swelling (steam) |
| Grape Crusher | Cat crouching and wiggling (pounce), baseball pitcher (saw throw), windmill arm (flurry), two snaps for two bites (double bite), frozen lean back (sneaky bite), grinding the floor (sharpen) |
| Cranosaurus Rex | Scorpion tail (tail whip), snake coil (bite), two fake bites (double swoop), hammer swing back (slam), rearing (stomp), flames from a flat neck (fire), howling at the sky (scrap drop), sitting and swelling (boiler) |

A small glint and a tick mark the last quarter second before a hit, except on Champion.

Checked in two ways without eye colors or icons:

| Check | Before | After |
|---|---|---|
| `sim/readability.js`: moves leaving under 0.35 s to react | 17 of 20 | 1 of 20 |
| Separate agent matching pictures to attacks, full wind-up | 18 of 20, 85% sure | 20 of 20, 94% sure |
| The same, first 40% only | 20 of 20, 84% sure | 20 of 20, 91% sure |

The agent is an adult-level judge looking at still pictures with every answer listed, so this shows the moves are distinct, not how fast a child reacts.

**Help for reading moves**

- The first yellow and first red move slow time down and name the button to press.
- 7 years old is the easiest: like Easy, with even longer wind-ups and rests, weaker hits, and rivals with half health.
- Easy keeps rivals to their opening moves, with no delayed hits or surprise combos. Wind-ups are longer, hits are weaker, and the icons always show.
- Rookie always shows a block or dodge icon. Fighter shows it the first three times he sees each move. Champion never does.
- After a loss, the game names the move that hurt him most and how to answer it.

![A yellow move: block it](img/yellow-scoop.png)
![A red move: dodge it](img/red-charge.png)

## 4. Rivals

| Rival | Moves |
|---|---|
| **Sergeant Spike**, triceratops | Horn jab (yellow), delayed scoop (yellow), horn charge across the arena (red), tyre toss (yellow, thrown), quake (red), steam blast (green) |
| **Grape Crusher**, sail-backed saw-arm | Double bite that sometimes stops at one (yellow), long-held sneaky bite (yellow), pounce (red), three-cut saw flurry (yellow), rolling saw (red, thrown), sharpen up (green) |
| **Cranosaurus Rex**, first boss: brachiosaurus body, crane-boom neck, T. rex head | Crane slam (red, leaves its head stuck on the ground), swoop bite (yellow), big stomp (red), tail whip if he hides behind it (yellow), double swoop (yellow), scrap drop from above (red, marked on the ground), boiler blast (green) |

Some moves appear only once a rival has lost some health, so fights build up.

![Scrap drop](img/scrap-drop.png)

At half health the boss's boiler overheats. It speeds up and adds **fire breath** (red).

![Boss: fire breath](img/boss-fire.png)

## 5. Interaction

| Action | Mac | iPad |
|---|---|---|
| Move | ← → | Two arrows under the left thumb; sliding between them works |
| Light attack | A | Biggest button, right thumb |
| Heavy attack | Q | Red button above it |
| Block | S (hold) | Button (hold) |
| Dodge | D or Space | Button |
| Ranged attack | F | **Shoot** button, shown once one is fitted |
| Oil can | W | Small button above the arrows |
| Pause | Esc | Button at the top |

The original plan was three action buttons. Soulslike play needs dodge, so he starts with light, heavy, block and dodge, plus the small oil can button. The Shoot button comes with his first ranged attack.

- Several fingers work at once, and a quick tap always counts.
- iPhones use a compact layout and must be held sideways. Held upright, the game pauses and asks him to turn the phone.
- The game pauses if he leaves the page.
- Menus work by touch, mouse or arrow keys and Enter.

![Mac](img/mac-keyboard.png)

## Big moments

Good timing and finished combos get the biggest reaction in the game.

| Moment | What he sees |
|---|---|
| Light, Light, Light | Giant jaws snap shut on the rival: CHOMP! |
| Light, Light, Heavy | A huge swing splits the ground and throws up scrap: WHAM! |
| Perfect block | A shield of light bursts out, then a moment of slow motion |
| Perfect dodge | The next hit is a power hit (1.6 times the damage). Half a second of slow motion, with blue copies trailing behind the roll |

- In each one the arena goes dark, speed lines rush in, the camera punches closer, and the hit freezes for a moment. The finisher is still the biggest.
- Plain Lights stay small so the third one stands out.
- Slow motion does not repeat within about a second, so blocking a flurry does not drag.
- With Reduce Motion on, there are no speed lines, camera punch or shake.

## Sound and music

- **Robot dinosaur voices:** each sound mixes an animal voice (growl, snort, screech), a machine (metal, motors, steam) and weight (thumps). Spike snorts like a bull, Grape Crusher screeches like a raptor, and the boss is huge and hollow.
- **Every rival move has its own wind-up and strike sound.** Wind-up sounds last as long as the wind-up, so he can hear when it will land.
- **Levels he can hear:** five for hitting a rival, three for being hit, and separate sounds for a short stun, a stopped power-up, a full stagger bar and a crash into the wall.
- **Music:** one original theme in four versions: title, Spike (a gallop), Grape Crusher (sneaky) and the boss (heavy, with a growling choir). Fights add a melody layer as the rival weakens. The boss's music speeds up when he overheats. There are short tunes for a win, a loss and the cup.
- Sounds and Music have separate on/off buttons on the title screen and in the pause menu.

## 6. Progress

- **Rust Cup:** Spike, then Grape Crusher, then the boss. Beaten rivals can be fought again.
- **Parts:** each win lets him choose one part to keep. **Fireball** is always offered until he takes it. Ranged attacks have their own workshop slot and fit any robot, so more types can be added later.
- **Chips:** he wears up to three, one slot each, on any robot. He starts with Quick smash and wins the rest as rewards.
- **New robot:** winning the cup unlocks Sergeant Spike, who has more health, is slower and has a horn rush as his heavy attack.

![Workshop](img/workshop.png)

| Chip | What it does |
|---|---|
| Quick smash | Two Lights make the Heavy faster and stronger |
| Fight back | Hitting back quickly wins back some lost health |
| Hot block | Perfect blocks shoot a flame |
| Payback | After a perfect dodge, the power hit is even stronger |
| Scrap feast | Finishers give health |
| Last stand | Hits harder when health is low |
| Spare oil | One more oil can |

![Chips](img/chips.png)

## 7. Simulator

`sim/index.html` plays hundreds of fights with the same rules as the game. Three computer players differ in reaction time, how often they read a move correctly, timing error and greed.

Results at Fighter level, 500 fights per rival, casual player wearing only the starting chip:

| Rival | Win target | Wins | Typical length | 8 in 10 fights last |
|---|---|---|---|---|
| Sergeant Spike | 65% | 55% | 1:10 | 0:48 to 1:29 |
| Grape Crusher | 50% | 47% | 1:23 | 1:00 to 1:41 |
| Cranosaurus Rex | 35% | 43% | 1:43 | 1:16 to 2:00 |
| Whole cup | 50% | 48% | | |

Chips were tested in every set of three with the casual player. With no chips he wins 46%; the sets range from 54% to 87%, so chips always help but none makes him unbeatable.

Whole-cup win rates by level:

| Player | Easy | Rookie | Fighter | Champion |
|---|---|---|---|---|
| Beginner | 97% | 53% | 4% | 0% |
| Casual | 100% | 100% | 50% | 15% |
| Skilled | 100% | 100% | 99% | 67% |

**Limit:** the computer players' reaction times and mistakes are assumptions, not measurements of a child. The game records every real fight on the device, and the simulator shows those next to the simulated ones. After 20 or so real fights, adjust the sliders to match him.

## 8. Technical

- Plain HTML, CSS and JavaScript on a canvas. No build step, libraries, accounts or tracking.
- Robots, arenas and sounds are all drawn or made in code.
- Progress is stored only in the device's browser.

## 9. Tested and not yet tested

Tested in Chrome at Mac, iPad and iPhone screen sizes: keyboard, simulated multi-finger touch, a full cup from first fight to boss, winning, losing, upgrades and pausing.

Not yet tested: a real iPad or iPhone in Safari, including sound and smoothness.

## 10. Later

- Two players on one device
- More ranged attack types
- A second cup with new rivals
- Robots, names and colors he designs himself
