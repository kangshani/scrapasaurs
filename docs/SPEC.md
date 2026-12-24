# Scrapasaurs: requirement spec

Version 2, 24 December 2026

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
| Readable wind-ups | Each move has its own body movement. Eyes glow yellow (can be blocked) or red (cannot) |
| Delayed attacks | Wind-ups hold for a random extra moment, and some combos change, so counting does not work |
| Dodge | A roll that is safe for its first 0.34 seconds. Rolling towards a close rival goes right under it |
| Block and perfect block | Blocking costs energy. Blocking just as a hit lands stuns the rival |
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

**Combos**

| Combo | Buttons |
|---|---|
| Triple bite | Light, Light, Light |
| Bite, bite, smash | Light, Light, Heavy |
| Block and smash | Perfect block, Heavy |
| Roll and bite | Dodge under him, Light, Light |
| Shoot and smash | Shoot, run in, Heavy |

**Moves page:** opened from the Rust Cup screen. It plays each attack, combo and rival move as a looping demo that uses the real fight rules, lights up the buttons as they are pressed, and says what to look for and how to answer. A rival's move shows as ??? until he has met it in a fight. After a loss, **Show me** opens the move that hurt him most.

![Moves page](img/moves.png)

**Help for reading moves**

- The first yellow and first red move slow time down and name the button to press.
- Rookie always shows a block or dodge icon. Fighter shows it the first three times he sees each move. Champion never does.
- After a loss, the game names the move that hurt him most and how to answer it.

![A yellow move: block it](img/yellow-scoop.png)
![A red move: dodge it](img/red-charge.png)

## 4. Rivals

| Rival | Moves |
|---|---|
| **Sergeant Spike**, triceratops | Horn jab (yellow), delayed scoop (yellow), horn charge across the arena (red) |
| **Grape Crusher**, sail-backed saw-arm | Double bite that sometimes stops at one (yellow), long-held sneaky bite (yellow), pounce (red) |
| **Cranosaurus Rex**, first boss: brachiosaurus body, crane-boom neck, T. rex head | Crane slam (red, leaves its head stuck on the ground), swoop bite (yellow), big stomp (red), tail whip if he hides behind it (yellow) |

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

## 6. Progress

- **Rust Cup:** Spike, then Grape Crusher, then the boss. Beaten rivals can be fought again.
- **Parts:** each win lets him choose one part to keep. **Fireball** is always offered until he takes it. Ranged attacks have their own workshop slot and fit any robot, so more types can be added later.
- **New robot:** winning the cup unlocks Sergeant Spike, who has more health, is slower and has a horn rush as his heavy attack.

![Workshop](img/workshop.png)

## 7. Simulator

`sim/index.html` plays hundreds of fights with the same rules as the game. Three computer players differ in reaction time, how often they read a move correctly, timing error and greed.

Results at Fighter level, 1,000 fights per rival, casual player:

| Rival | Win target | Wins | Typical length | 8 in 10 fights last |
|---|---|---|---|---|
| Sergeant Spike | 65% | 69% | 1:07 | 0:52 to 1:17 |
| Grape Crusher | 50% | 55% | 1:11 | 0:50 to 1:22 |
| Cranosaurus Rex | 35% | 31% | 1:28 | 1:00 to 1:44 |
| Whole cup | 50% | 52% | | |

Whole-cup win rates by level:

| Player | Rookie | Fighter | Champion |
|---|---|---|---|
| Beginner | 50% | 3% | 0% |
| Casual | 98% | 52% | 12% |
| Skilled | 100% | 99% | 54% |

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
