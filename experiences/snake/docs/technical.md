# Snake: technical notes

## Prototype (updated 2026-11-28, fourth round)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

The snakes move continuously, by default at 150 pixels per second at the start of a session, getting faster by 15 pixels per second every minute. A session runs from a start until the exper presses the reset button. When the player dies, the computer snakes play on (and the speed keeps rising); the reset button then starts everything over: computer snakes and food are cleared, the speed goes back to the start, and the player starts in the center. The defaults are the values the human pasted last on 2026-11-29 (food spawns at most one per second, 3 extra food per additional snake, starving below 30 body points); before that: start speed 200 px/s gaining 100 px/s per minute, turn rate 1 with +100% per quick tap up to ×8, turn rate smoothing 22 per second, turning continues 0.05 s after release, food radius 8 px, 6 food plus 4 per additional snake, 50 points per food, shrinking 4 per second, computer random steering 0.5 s. Eaten food comes back at most one item per 0.5 seconds (a slider); a new session starts with its food already out. The numbers in the rules below are earlier starting values, for reference. Food size (radius, default 5 px) is a slider; it also sets how close a head must come to eat. A snake's body is a list of points spaced 4 pixels apart, behind the head. Keys are read from the whole window, so no click is needed first. The numbers below are defaults; each is a slider in the settings panel.

### Rules as implemented

- The snakes wrap around the screen edges.
- Food on screen: 8 with one snake, plus 4 for each additional living snake, rounded. Eaten food is replaced at once while there is less than that; food already on screen stays when snakes die. Eating one adds 30 body points. Eating is the only way to grow.
- Every snake loses 2 body points per second.
- A snake starves when it is shorter than 15 body points. Starving is the only way to die.
- Before any cut (by itself or by another snake), the lengths of both pieces after the cut are worked out, including what each loses to the cutter. If both would be below the starving length, the whole snake dies at once and nothing is cut; the cutter gains nothing then. If only one would be, the cut happens as before and that piece dies (decided by the human on 2026-11-29; for a short while, the whole snake died if either piece was too short). Checked: a 50-point snake cut at point 25 dies whole; an 80-point snake cut at 10 loses its head part (62 points live on as a computer snake), and cut at 70 loses its tail piece; a 200-point snake cut at 100 splits into 90 and 89.
- When a snake's head hits its own body, the body is cut at the hit point. The head part keeps its controller (the player stays the player). The part behind the hit point becomes a new computer snake, with its head at the hit point, moving the way the body was moving there.
- When a snake's head touches another snake's body, that other snake is cut at the touched point, the same way. The snake that cut is not harmed. Heads touching each other, or a head touching the first 6 body points behind another head, do nothing. After cutting, a snake can't cut again for 0.3 seconds, so it passes through the rest of the other snake's width with one cut. A new snake made by a cut can't cut for 0.8 seconds, because its head starts on top of the snake that cut.
- At a cut, each piece loses 10% of its length (a slider): the head part at its tail end, the new snake at its head end, so a gap opens between them. That length goes to the snake that cut (for a snake that hit itself, its own head part), growing it like food. Tested: a 120-point snake cut in the middle left two 54-point pieces, and the cutter grew by 12.
- A new snake starts with the heading of the body segment that becomes its head and goes straight for 0.5 seconds (a slider) before steering for food; without that, it turned toward food at once at 2.5 radians a second, which looked like a sudden change of direction.
- Computer snakes ease into and out of turns: their turning speed moves toward the wanted one at 3 per second (a slider), instead of jumping to the full 2.5 radians a second. Recorded frames of a real self-cut showed the new snake going straight and then bending at full rate, a tight curve of about 86 px radius; with easing it curves in gradually. Cost, from 30 simulated one-minute games per setting with 4 computer snakes: they eat 1.4 food per minute instead of 2.2, and live 18.6 seconds on average instead of 21.7.

Testing: simulated games run the experience's own update function in a loop with a fixed 1/60-second step and no drawing, so 30 one-minute games take about 6 seconds.
- A part shorter than 15 body points after a cut starves at once (an interpretation, asked about).
- The two halves of a split ignore each other for 0.8 seconds, because they touch at the cut.
- Dead snakes fade out over 0.6 seconds.
- A reset button in the top-right corner fades in 8 seconds after a session starts, as in the other experiences, or at once when the player dies, and starts a new session. It fades out only when a new session starts.

In a 20-second headless test with five extra long computer snakes, cutting happened often: computer snakes head for the same food, so they keep crossing each other.

### Player steering

Holding left or right turns at 1 radian per second. Quick taps turn tighter: every tap in the last second beyond the first adds 20% to the turn rate, up to 4 times the base rate, and the rate eases toward its new value (10 per second). A direction keeps turning for 0.1 seconds after its key is released, so a run of quick taps turns smoothly instead of in jerks.

### Computer steering

A computer snake heads for the nearest food (taking wrapping into account), at 2.5 radians per second, with a random offset that changes every 0.5 to 2 seconds. The offset was up to ±46 degrees; on 2026-11-29 the human found that too large, and it became a slider ("computer aims off the food by at most"), default ±20 degrees (the agent's starting value, for the human to tune). The offset fades out within 200 pixels of the food: aiming a fixed angle off the food makes a snake orbit it.

Near food, a computer snake "taps" like the player, multiplying its turn rate (decided by the human, 2026-11-29). The multiplier is 1 + (most − 1) × off-course × closeness. Off-course is how far the snake points away from the food, in full at 90 degrees or more. Closeness is 0 at the tapping distance and 1 at the food. Two sliders: the most (default ×4) and the tapping distance (default 250 px); the defaults are the agent's starting values, for the human to tune. The multiplied rate still goes through the turn smoothing (3 per second), so the extra turning arrives gradually. Basic check, 20 simulated 30-second games per setting with 3 computer snakes: ×1 (no tapping) 16.1 food per computer snake per minute, ×4 19.3; the multiplier reached 3.94. Trails in an 800×304 view showed the fast turns happening when food is close and off to the side, and one snake still circling a food it had missed. Measured on 2026-11-29 (1280×800, 20 simulated 30-second games with 3 computer snakes, offset ±20°): the wanted multiplier reaches ×3.9 and is above ×3 a quarter of the time, but the actual turning, after the turn smoothing at 3 per second, peaks at ×2.8 of the base rate and never goes above ×3. The player's turning is smoothed differently: only the player's turn rate is eased (22 per second), and a key press turns at the current rate at once; a computer snake eases its whole turning (3 per second), including changes of direction. Food per computer snake per minute: 14.3 with a ±46° offset, 16.3 with ±20°.

A settings checkbox, "ease the start and end of each key press too" (off by default, which is the earlier behavior), makes the player's turning ease like the computer snakes' (asked for by the human on 2026-11-29): with it on, a key press turns in gradually and a release stops gradually, at the player's turn rate smoothing (22 per second, so about 0.1 seconds to reach the full rate). Checked in a fast simulation: off, the turn speed jumps to the full rate and back to 0; on, it goes 0.67, 0.89, 0.96 of the full rate in the first 0.05, 0.1, 0.15 seconds, and fades the same way after release. The settings panel shows true-or-false settings as a checkbox, and pasting accepts them.

The settings panel groups the settings (asked for by the human on 2026-11-29): Speed, Player turning, Food, Length and starving, Cutting, Computer snakes. Each group opens and closes by clicking its name; all start closed, and open groups stay open when pasting or going back to the defaults rebuilds the panel. The agent chose the groups. Copied settings keep their earlier order. Latest pasted defaults (2026-11-29): computer random offset ±10 degrees, computer turn smoothing 20 per second.

Values that were fixed in the code and affect behavior are now settings too (2026-11-29), with the same values as before: the pause in cutting after a cut (0.3 s); how long a new snake can't cut and can't be cut by its other half (0.8 s); how often a computer snake picks a new random offset (every 0.5 to 2 s); the distance within which the offset fades out (200 px); the angle off the food at which tapping is full (90 degrees); the angle within which turning slows near the course (0.25 radians); and how much turning one way starts random steering (1 round). Snake thickness, hit distance, the player's starting length and the dead snake fade-out stay fixed in the code.

Each snake can carry its own values for settings (snake.ownSettings, null for none); settingsForSnake(snake) merges them over the panel's. Computer steering, the snake's start speed (the speed gain per minute stays shared), the cutting pause, the new-snake grace and the straight time read the snake's own values. Nothing sets own values yet; this is for the planned mutation. Mutation test with significance (2026-11-29; 1280×800; per setting and factor ×0.5, ×0.8, ×1.25, ×2: 300 games of 40 s at a 1/20 s step, 3 snakes with the changed value and 3 normal ones in each game, pieces inheriting their parent's values; per-game differences between the two groups, as a share of the normal snakes' value, with 95% intervals; two control runs came out within ±1% food, intervals about ±3% food and ±6% survival). With 64 comparisons, about 3 reach p < 0.05 by chance, so only p < 0.01 or a trend across factors counts. Clear: the slowing angle near the course (smaller is better: food +18% at half, −62% at double; survival likewise); speed (a trade-off: food −39%, −11%, +5%, −26%; survival +10%, +23%, −26%, −30%); turn rate (half −28% food, double +6%); tapping distance (−9%, −3%, +4%, +7% food); tapping maximum (half −8% food, double +3%); turning one way before random steering (half: −9% food and survival; more: no clear effect); cutting pause (double −10% survival, half +8.5%); new-snake grace (double −12% survival, half +7%). Small: random offset double −4% food; full tapping angle double −3%; straight time double −4% food. No effect: the offset change times, the offset fade distance, the turn smoothing, the random steering time. An earlier run without per-game statistics (100 games, 1/60 s step) agreed on the large effects; its +4% for a halved random offset was noise.

Mutation (2026-11-29): a snake made by a cut gets ownSettings from mutatedSettings(parent): the parent's own values (or the panel's), with each of MUTATING_SETTING_KEYS multiplied by 1 − share or 1 + share (even odds), share uniform between the two mutation settings (5% and 25%), clamped to the slider's range. The head part keeps its values unchanged; the player never has own values, so pieces cut from the player start from the panel values. Simulated (100 games of 180 s, 6 computer snakes and no player, 1/20 s step), average values among living snakes relative to the panel, at 0–20 s → 80–100 s → 160–180 s: start speed 0.99 → 0.82 → 0.56, turn rate 1.00 → 1.05 → 1.17, slowing angle 0.99 → 0.72 → 0.55, tapping distance 1.00 → 1.02 → 1.00, tapping maximum 1.01 → 1.08 → 1.00, rounds before random steering 0.99 → 1.04 → 1.03. Because the changes are equally likely up and down by the same share, the average would stay at 1 without selection; the drift is selection. Speed falls because the shared speed gain per minute makes every snake faster as the game goes on, and slower ones survive. Without mutation, food per snake-minute fell from 16.7 to 11.6 by the last 20 seconds and living snakes from 3.5 to 1.9; with mutation it stayed at 15.8 and 3.3.

When a computer snake has turned the same way for a whole round (2π radians), it steers randomly for 0.25 seconds: a random amount between full left and full right, held for that time. Then it heads for the food again and the count starts over. This replaced the round-three rule of shrinking the turning radius by 10% per round, which took 10 to 16 seconds to break a circle.

### Look

A solid body of even thickness (12 pixels) with round ends. The player is black and computer snakes are grey.

Prototype-only settings panel: a slider for each tunable number with a text box next to it (typing a value and pressing Enter or leaving the box applies it, also beyond the slider's range), a "copy settings" button that copies the current values as JSON to the clipboard (so the human can paste them back to the agent), a "paste settings" button that applies such JSON from the clipboard (or from a prompt, if the browser doesn't allow reading the clipboard; unknown keys are ignored, and in Unity the scenario named in the JSON is shown), and a "defaults" button. Settings survive the reset button but not a page reload, which starts from the defaults (decided by the human; settings were briefly kept in localStorage, and that stored copy is now removed on load). Each prototype has its own copy of the panel code, to keep each prototype a single self-contained file; the panel isn't meant for the final experience. Sliders give focus back to the page after use, so the arrow keys steer the snake again. Keys typed into a text box don't steer.

## Site connection and objective

Site connection (2026-11-30): the page hides its settings panel when its address has `controls=hidden`, shows or hides it with Ctrl+K, and sends the site `{ type: "exit" }` on Esc (see site/docs/technical.md). Objective, in two steps (2026-11-30): the first time the player's own snake is as long along its body (body points × 4 px) as the screen's diagonal, the player's snake flashes silver (168, 169, 173), fading back to black over 1.5 s. After that, the first time the player's snake cuts a computer snake (including a computer snake killed whole because both pieces would be too short), it flashes gold the same way, and the page sends `{ type: "objective-complete" }`. A cut before the silver step doesn't count. Stored in localStorage as `snake-objective`: `{ version: 1, completed, lengthReached }`. lengthReached was added without changing the version: progress stored before it simply lacks the field, which counts as false, and a completed objective stays completed. When already completed, the page sends the message again on load and shows no splash. Each splash happens once ever.

## Game recorder (prototype only, 2026-11-30)

Records the exper's games, to calibrate a bot player against. "copy game recordings" in the panel copies every game since the page loaded, as JSON `{ experience, recordingFormatVersion: 1, games }`. Kept in memory only: a reload loses the recordings. A game runs from a (re)start to the next. Times are the game's own seconds. Per game:
- `view` [width, height] and `settings` at the start; `durationSeconds`; `playerDiedAtSeconds` (null while alive).
- `samples`: [seconds, player length in body points (null when dead), living computer snakes, food], once a second.
- `keys`: [seconds, "L" or "R", 1 down / 0 up].
- `events`: [seconds, kind]; kinds: player-ate, player-cut-by-computer, player-cut-self, player-cut-computer, player-died, no-computer-snakes (a living player and no living computer snake, recorded each time that starts).

Checked in the browser on 2026-11-30: keys, cuts, samples and the silver-then-gold steps record and fire as described.

Recording counter (2026-11-30): the panel shows "games recorded: N (this one included)" next to the copy button.

Angles in degrees (2026-11-30): the turn rates are in degrees per second (player 57.3, computer 143.2, the same as the old 1 and 2.5 radians per second), the slowing angle in degrees (14.3, was 0.25 radians), and random steering starts after turning one way by 360 degrees (was 1 round). The keys changed: playerTurnRateDegreesPerSecond, computerTurnRateDegreesPerSecond, computerSlowsWithinDegreesOfCourse, computerRandomSteeringAfterDegrees. Pasted settings with the old keys are converted. Earlier entries in these docs use the old names. Checked: 60 s of play with 5 computer snakes ran without errors, and mutation works on the new keys.

Progress reset number from the site (2026-11-30): see site/docs/technical.md. Snake's stored objective progress keeps the last number as resetCount.

## Changes on 2026-11-30 (evening)

- Defaults: the human's pasted settings (among them food radius 6, food every 0.5 s, 2 extra food per snake, 20 body points per food, shrinking 3 per second, starving below 15, computer turn rate 50 degrees per second, cutting pause 0.05 s, computer offset 15 degrees fading within 100 px, tapping up to 6x, full tapping at 45 degrees, slowing within 10 degrees, mutation 5-10%).
- R key: restarts the game, like the reset button, also before the button has faded in.
- Computer speed cap: "computer snakes go at most, pixels per second" (Speed category, default 1000, so no cap in practice). A snake's speed is its own start speed plus the shared gain per minute; the cap applies to computer snakes only.
- "spawn computer snake" in the panel: a computer snake of the starting length (80 body points) at a random place in the middle 60% of the screen, with a random heading and the panel's settings; recorded as the event computer-spawned-by-hand.
- "save as file" next to "copy game recordings": the same JSON as a download.

## Difficulty trials with a bot player (2026-11-30)

The bot (experiences/snake/tests/bot-harness.js) plays with the arrow keys only, through the page's key handlers, on a simulated clock. Skill 0 to 1 sets linearly: seconds between decisions 0.45 to 0.10 (each ± 30%), seconds between quick taps 0.28 to 0.12 (each tap held 66 ms, the human's median), look-ahead 50 to 260 px, aim error ± 30° to ± 3°, and the chance that a decision goes after the middle of a computer snake's body instead of food (0 to 1). It aims at the target with the least distance + turning radius x angle; before turning it checks the arc of that turn, going straight, and the other way for its own body (the only thing it must not hit) within its look-ahead, and takes the first clear one. It taps when turning more than 0.25 radians or dodging, otherwise presses once briefly.

Calibration (9 recorded games of the human, each replayed with its own settings, 20 bot games per game and skill): the human had median survival 47.6 s, 16.4 food, 1.1 self-cuts, cut by computers 2.8 times, cut computers 3.9 times, and never got back to zero computer snakes (0 of 9). Bot skill 0.7: 49.5 s, 11.9, 2.0, 2.0, 4.5, back to zero 19%; skill 0.8: 58.2 s, 13.8, 1.6, 2.3, 6.6, 11%. The human is taken as skill 0.75. Below about 0.5 the bot rarely meets a computer snake: it starves before it grows long enough to cut itself.

### Trial results (2026-11-30)

Measure: the share of games in which the field got back to zero computer snakes with the player alive (no time limit within the 300 s cap), and mean survival, for bot skills 0.5 / 0.625 / 0.75 (the human) / 0.875 / 1.0, on the current defaults (speed gain 75 per minute) with one or two settings changed. The goal (decided by the human): one set of settings under which getting better pays off, with survival also rising with skill.

Caution: identical batches of 300 games differed by about ±5 points in the back-to-zero share, more than chance alone explains (cause not found; no drift over a run, and the game doesn't use the real clock in the simulation); mean survival differed by about ±4 s. Only differences well beyond that count.

- Current defaults: back to zero 2 / 15-24 / 16-17 / 8-10 / 6-12% — it peaks at the human's level and falls for stronger players, who hunt and leave cut pieces long enough to become new snakes. Survival is flat-ish (47-75 s).
- One setting at a time (150 games each): the strongest helps for stronger players, without hurting the human's level, were the starving length doubled, the computer tapping maximum halved, the computer turn rate halved, and the computer slowing angle doubled. Less length per food helped strong players but dropped the human's level to 1%; faster shrinking or less food made the weakest bot starve at once.
- Below skill about 0.5 the bot starves before it ever cuts itself, so it never meets a computer snake; no setting tried changes that.
- Grid of starving length x computer turn rate (400 games each), back to zero by skill, then mean survival:

| starving length, computer turn rate | 0.5 | 0.625 | 0.75 | 0.875 | 1.0 | survival (s) |
|---|---|---|---|---|---|---|
| 15, 50 (now) | 2 | 24 | 17 | 10 | 8 | 47 75 62 78 70 |
| 20, 25 | 2 | 31 | 25 | 35 | 32 | 42 82 67 111 100 |
| 25, 25 | 2 | 25 | 32 | 44 | 46 | 53 69 68 106 101 |
| 25, 35 | 3 | 17 | 19 | 35 | 34 | 60 57 52 93 90 |
| 30, 25 | 3 | 16 | 33 | 53 | 48 | 62 61 71 115 107 |
| 30, 35 | 2 | 13 | 29 | 49 | 39 | 61 53 60 111 90 |

Runner fix: a call that doesn't answer within 2 minutes goes back in the queue and its worker restarts Chrome (a run had hung on its last call); the runner always prints a final "done" line.

Presets (2026-11-30): the settings panel has a "preset" menu with the six rows of the grid above. Choosing one sets the starving length and the computer turn rate and keeps every other setting. The menu shows the preset that matches the current values ("(none matches)" otherwise) and follows the sliders, defaults and paste. The computer turn rate slider now starts at 10 (it started at 30, below the presets' 25). Checked headlessly: choosing "starving 25, computer turn 25" set both values and kept the speed gain at 75; moving the turn slider showed "(none matches)"; defaults showed the defaults' preset.

### Computer snakes' competence (2026-11-30, later)

The human found computer snakes at "starving 25, computer turn 25" dumb: they miss a lot of food, and a lone one doesn't grow, so it never cuts itself and never makes a mutated child. The trials now also count computer snakes' food per minute alive, their self-cuts per minute (each makes a mutated child), and seconds per game with exactly one computer snake. 300 games per skill:

| settings | back to zero by skill 0.5 / 0.625 / 0.75 / 0.875 / 1.0 (%) | survival by skill (s) | computer food per minute | computer self-cuts per minute | seconds with one computer snake |
|---|---|---|---|---|---|
| starve 15, turn 50 (now) | 2 / 13 / 17 / 11 / 7 | 50 53 51 69 65 | 27.1 | 3.6 | 3.3 |
| starve 25, turn 25 | 3 / 28 / 55 / 57 / 55 | 60 69 104 135 128 | 13.9 | 1.9 | 18.8 |
| starve 30, turn 35 | 1 / 36 / 39 / 44 / 47 | 41 110 93 117 111 | 19.8 | 2.3 | 12.6 |
| starve 30 | 1 / 27 / 28 / 24 / 25 | 42 102 72 88 76 | 30.2 | 4.2 | 5.8 |
| starve 30, slowing within 20 | 2 / 20 / 35 / 42 / 39 | 56 59 62 96 89 | 11.8 | 4.2 | 5.0 |
| starve 30, tapping max 3 | 3 / 22 / 36 / 48 / 48 | 51 79 80 130 116 | 17.6 | 1.9 | 16.6 |
| starve 30, aiming offset 30 | 0 / 22 / 34 / 37 / 28 | 47 67 62 92 76 | 22.6 | 4.2 | 5.0 |
| starve 30, tapping distance 125 | 4 / 19 / 35 / 45 / 38 | 56 64 75 109 95 | 20.8 | 2.3 | 12.5 |

Correction to the grid above: a mutated value is clamped to its slider's range, and the computer turn rate slider started at 30 until the presets were added, so in the grid runs the children of computer snakes at turn rate 25 turned at 30 or more. With the slider starting at 10, "starving 25, computer turn 25" gives 55% at skill 0.75 instead of 32%. The rows with turn rate 35 or 50 were not affected.

### Ladder search and bot corrections (2026-11-30, evening)

Measure (the human's ladder): every game is placed by the highest step it reached: grew (twice the starting length), cut itself, cut a computer snake, survived 30 s after the first computer snake appeared (step added by the human), cleared the board with the player alive. For each step, the skill at which half the games reach it; search-presets.py scores how evenly the steps spread over bot skills 0.2 to 1.0 (targets 0.3 / 0.45 / 0.6 / 0.75 / 0.9, the agent's), with survival rising with skill and computer snakes still eating at least 22 per minute. A half skill above the tested range (for example 1.6) means "never reached by half the games in the range", not a measured value. Skill 1.25 was dropped: the bot then oversteers and starves (a bot artifact).

Stage 1 (140 random combinations of 12 settings, 50 games per skill) and stage 2 (the best 15, 250 games per skill): the defaults put grow, cut itself and cut a computer snake all at about 0.6, and surviving 30 s and clearing out of reach (at most 20% and 14% at any skill). The best combinations, all with a starving length of 34-39, let weak bots grow (38-47% at skills 0.2-0.4 against 3-7%) and bring clearing to about 40% from skill 0.6. But in every combination the last two steps stop rising above skill 0.6.

Why the top flattens (checked): not too much hunting (with the stage 2 leader at skill 1.0, clearing rises from 14% when hunting a quarter of the decisions to 47% when hunting every decision). The bot was given a defence (it cuts a computer snake heading for its body just behind its head, chance 0 to 0.9 with skill), a preference for targets near the middle of the screen (the human finds it avoids surprise cuts), and judges targets and threats on screen, without seeing across the wraparound. Calibrated again against the human's 9 games (15 bot games per game and skill): the human survived a median 23.5 s after the first computer snake and 25% of those games lasted 30 s; bot skill 0.7: 22.9 s and 36%; the human is now about 0.65-0.7. Survival after the first computer snake still doesn't rise with skill (bots 0.6-1.0: 18-26 s, 31-39%). What ends the bot's games with the defaults: at skill 0.7, starving 59%, cut by a computer snake 39%; at 1.0, starving 33%, cut 65% (the human: 2 of 9 starved). The bot loses food to the computer snakes once they appear, which the next bot change should address.

### Bot, second round of corrections (2026-11-30, late)

Asked for by the human: uneven tap timing (every tap gap and hold x 0.7 to 1.4 at random), and advanced skills faded in at the top as shares of decisions: food race (skip food a computer snake reaches clearly first; from skill 0.4), eating when short (no hunting below twice the starving length + 40; from 0.5), cutting to kill (hunt the shortest computer snake; from 0.6), defence (from 0.7, up to 0.9), seeing across the wraparound (from 0.7). Against the human's 9 games, bot skill 0.7 now matches closely: food 17.8 vs 16.4 per game, computer snakes cut 3.6 vs 3.9, cut by computers 2.0 vs 2.8, survival after the first computer snake 19.1 vs 23.5 s (median).

Skill 1.0 still clears the board less often than 0.7 (defaults, 400 games: 10% vs 26%), lasts 30 s after the first computer snake less often (23% vs 38%), and ends by being cut far more often (77% vs 55%) while eating more (21.2 vs 18.7 food). Switching its traits off one at a time: giving it skill 0.7's reaction and tap speed (cleared 18%) or 0.7's look-ahead (17%) helps most; no middle preference hurts (5%); food race, wrap sight, defence, cutting to kill and less hunting change little. Reading: the better bot eats more, so its snake is longer, and a longer body is a bigger target for computer snakes' heads, so it is cut more. Part of the flat top is the game itself (success makes the snake easier to cut), part may be the bot (its faster reflexes don't come with the judgement a person would use).

### Skill hypotheses tested (2026-11-30, late)

Asked for by the human: hypotheses for what advanced players do, tested by switching one behaviour on or off in the bot (switches in bot-harness.js, set through options.botOverrides), on the defaults, 300 games per row, compared with the unchanged bot at the same skill (two-proportion z-test; identical batches have differed by about ±5 points before, so only p well under 0.05 counts).

- Staying shorter (the human doubted that a long body is a problem; tested). Above a length cap the bot stops eating and only heads for the middle of the screen. At skill 1.0, cap 200: cleared 18% vs 9% (p < 0.01), lasted 30 s after the first computer snake 31% vs 22%, death by being cut 67% vs 75%; cap 150: cleared 16%, cut deaths 46%, mean survival 132 s vs 72 s. At 0.7, cap 150: cleared 30% vs 25% (p 0.14), lasted 30 s 36% vs 28% (p 0.04), cut deaths 37% vs 51%. Too short is bad: cap 110 clears 5-9%, because the snake rarely gets long enough to cut itself and start the computer snakes. Why length hurts: the long snake is cut by computer snakes more often (3.2 vs 1.8 times a game at 1.0), and every cut of the player turns its tail piece into a new computer snake, so the field grows (most computer snakes at once: 5.9 vs 3.5), which makes clearing it harder and the next cut likelier. The bot at 1.0 eats the most and grows longest (300 body points at most vs 204 at 0.7), which explains much of why it does worse than 0.7.
- Food race (skip food a computer snake reaches first). Never, always when the computer snake is clearly first (under 0.8 x the bot's time), and always also when it arrives just after (under 1.2 x): no clear effect at 0.7; at 1.0 cleared 12% (both "always" versions) vs 7% (p 0.04-0.05), a weak result among many comparisons.
- Eating when short (no hunting below twice the starving length + 40): never or always, no clear effect at either skill. The idea was that hunting delays eating, and a short snake is close to starving; the trials don't show it matters.
- Avoiding crowds (a target costs 150 px more for every computer snake head within 150 px of it): no effect.
- Cutting near the head when hunting (8 to 28 body points behind a computer snake's head, a rough guess instead of the middle): no help (at 1.0 lasted 30 s 16% vs 22%, p 0.06).
- Hunting on every decision: at 0.7 slightly better (cleared 31% vs 25%, p 0.07), at 1.0 no change.

Change to the bot: the defence used to aim at exactly 0.8 x the starving length behind the threat's head, which needs knowledge a person doesn't have; it now aims 8 to 28 body points behind the head.

### Simulation time step (2026-11-30, late)

The human asked whether the simulation's time step matters. The trials so far ran the game in steps of 1/20 s; the browser runs it at the display's rate (usually 1/60 s). The plain bot on the defaults, 400 games per row:

| Skill | Measure | 1/20 s | 1/30 s | 1/60 s | 1/120 s |
|---|---|---|---|---|---|
| 0.4 | grew | 17% | 25% | 24% | 27% |
| 0.7 | cleared | 25% | 17% | 17% | 19% |
| 0.7 | food eaten | 20.4 | 17.1 | 17.1 | 17.7 |
| 1.0 | cleared | 8% | 6% | 4% | 4% |

1/30, 1/60 and 1/120 agree; 1/20 doesn't (likely because a 66 ms key press and the bot's decisions are rounded to 50 ms steps). From now on trials run at 1/60 s (`options.timeStepSeconds`), about three times slower. Results before this, including the calibration against the human's games and the preset search, were at 1/20 and need checking again at 1/60.

### Twenty hypothesis switches, tested in random mixes (2026-11-30, late)

The human chose to test 20 behaviours together: every game gets its own random mix, each switch on in half the games. The switches are listed at the top of HYPOTHESIS_SWITCHES in bot-harness.js. Switched on, a behaviour is used on every decision whatever the skill, so its value can be compared across skills. Shedding length first aimed the head at its own body and almost never cut; it now curls into a tight circle (self-cuts per game at skill 1.0: 1.85 against 1.3). analyze-switches.py gives each switch's and each pair's effect in percentage points on each ladder step, with p-values and the Holm correction. The first run: 120,000 games, skills 0.4, 0.7 and 1.0, at 1/60 s.

#### Round 1 results (120,000 games, 40,000 per skill, 1/60 s; analysed 2026-11-30 22:50)

Effects in percentage points of games reaching a step, switch on minus off, averaged over the random mixes of the other switches. "Found" means it passes the Holm correction at 0.01 over all 3,150 effects (every significant finding counts, as the human decided).

Found, at skill 1.0 (the base shares, all mixes together: grew 76%, cut itself 77%, cut a computer snake 56%, lasted 30 s 16%, cleared 6%):
- Length control (stop eating above 200): lasted 30 s +4.9, cleared +2.5. The only switch that helps clearing at the top. At 0.4 it slightly hurts (fewer cut a computer snake, -1.0).
- Finishing the last computer snake: cut a computer snake +3.5 (+4.2 at 0.7), but no effect on clearing.
- Hunting only when crowded: cut a computer snake -4.2 (-3.2 at 0.7).
- Head distance (turning away from computer heads within 100 px): cut a computer snake -5.4, lasted 30 s -2.6 (and at 0.7 -3.0 on cutting one).
- Not crossing in front of computer heads: cleared -1.7 (-1.9 at 0.7), cut a computer snake -2.6.
- Careful of its own body while computer snakes are on the board: cut a computer snake -6.5.
- Middle preference: grew -4.7, cut itself -4.9; at 0.4 and 0.7 grew -10. (Round 1 of the one-at-a-time tests found removing it hurt skill 1.0's clearing; here its effect on clearing at 1.0 is +0.7, p 0.002, not passing Holm.)
- Wrap sight: helps skill 0.4 (grew +3.5, cleared +0.9) but hurts 0.7 and 1.0 (grew -6.4 at 1.0).
- Keeping 120 px from the edges: -35 to -40 on growing at 0.7 and 1.0. Badly built: that band is 45% of the screen, and in it the bot only heads for the middle. Steady hands (deciding 1.6 x less often when calm): -8 to -21 on growing; it acts like a lower skill. These two dominate the run and lower every base share.

No effect found (at any skill): shedding length (curling to cut itself above 250), eating when short, food race, close food race, avoiding crowded food, hunting more, cutting to kill, cutting near the head, circling, defence (at 1.0: cleared +0.7, p 0.003, not passing).

Pairs: most found pairs involve edge distance, steady hands, wrap sight or middle preference (for example, edge distance + wrap sight: cut itself -7 beyond the two alone at 0.7 and 1.0). Hunting when crowded + finishing the last: cut a computer snake +2.4 to +3.3 beyond the two.

Round 2 (designed from this): the harmful, badly built edge distance and steady hands, and the switches with no effect, are left off. Kept: length control (with a lower cap of 150 and hunting above the cap as refinements), finishing the last (with aiming near its head), defence (with a longer 1.2 s look for threats), middle preference (with a weaker 0.4 version), wrap sight (with a version that sees only computer heads across the wraparound), not crossing in front, head distance, careful of its own body, hunting when crowded, cutting to kill. New: keeping 40 px from the edges, retreating to the spot furthest from computer heads when 3 or more are on the board, cutting near a computer snake's tail end, and curling to cut itself when the board is empty and it is longer than 200. 150,000 games at 1/30 s, plus the calibration against the human's 9 games at 1/30 and 1/60 s.

#### Round 2 results (150,000 games, 50,000 per skill, 1/30 s; analysed 23:16)

Base shares, all mixes together: skill 0.4 grew 28%, cleared 2%; 0.7 grew 76%, lasted 30 s 28%, cleared 19%; 1.0 grew 96%, lasted 30 s 19%, cleared 6%.

- Length control is the strongest finding, and the cap matters. Its effect with a cap of 150 and with a cap of 200 (from the switch and its pair with the lower cap): cleared at 1.0 +9.3 points with 150 and +2.5 with 200; at 0.7 +7.5 and +0.3; lasted 30 s at 1.0 +11.1 and +4.5. At 0.4 it hurts (cleared -1.7, cut itself -5.9): weak players need the length to cut themselves at all.
- Replicated from round 1 (harmful): head distance (cleared -2.5 at 0.7, -1.6 at 1.0), not crossing in front (-2.6, -1.4), careful of its own body (cut a computer snake -9.3 at 1.0), hunting only when crowded (cut a computer snake -4.5, -5.7).
- Finishing the last computer snake: cut a computer snake +7.8 (0.7), +6.1 (1.0), still no clear effect on clearing (+0.7, +0.3). Aiming near its head adds nothing.
- Middle preference: hurts growing at every skill (-18.8 at 0.4, -5.7 at 0.7, -1.9 at 1.0); a weaker version (0.4 of the strength) recovers about half. No effect on clearing.
- Wrap sight: helps skill 0.4 at every step (grew +7.8, cleared +1.2); none above. Seeing only heads across the wraparound adds nothing.
- Retreating from crowds (3+ computer snakes): lasted 30 s +2.0 (0.7) and +2.1 (1.0), no effect on clearing.
- Keeping 40 px from the edges: hurts 0.4 (grew -10.4); at 0.7 cleared +1.5 (p 2e-5, not passing).
- Curling to cut itself when the board is empty: cleared -2.7 at 1.0.
- Defence: +1.0 to +2.0 points on several steps at 0.7 and 1.0 (p 1e-5 to 3e-3), not passing the correction; the same in round 1. A longer look for threats adds nothing.
- No effect: cutting to kill, cutting near a tail (lasted 30 s +1.1 at 1.0, p 0.001), hunting above the cap, seeing threats across the wraparound.

Calibration against the human's 9 games (their settings, 360 games per skill), at 1/60 s: bot 0.7 food 16.4 (human 16.4), computer snakes cut 2.8 (3.9), cut by computers 1.9 (2.8); bot 0.8: 18.7, 3.3, 2.2; bot 0.9: 20.1, 3.7, 2.5. Survival after the first computer snake (median): every bot skill is below the human (bots 13-23 s, the human 23.5 s); lasting 30 s: bots 11-22%, the human 25%. At 1/30 s the numbers are close to these. Lengths: the human's longest snake per game has a median of 207 body points (bot 0.8: 204, bot 1.0: 294), and while computer snakes are on the board the human's snake averages about 102 body points. So the human seems to keep shorter in the computer-snake phase, which is what length control does.

Round 3 (designed from this): four cap levels (175, 150, 125, 100, from two switches), a cap only while computer snakes are on the board, defence, retreating from crowds, 40 px from the edges, wrap sight, middle preference at 0.4 strength, cutting near tails, and new: hunting from behind (only computer snakes whose heads point away), hunting the longest, preferring targets ahead (turning counts 3 x), hunting only when longer than 150. Five skills (0.2, 0.45, 0.7, 0.85, 1.0), 30,000 games each, 1/30 s. The bot now also reports its mean length while computer snakes are on the board.

#### Round 3 results (150,000 games, 30,000 per skill, skills 0.2 / 0.45 / 0.7 / 0.85 / 1.0, 1/30 s; analysed 23:47)

The main finding: keeping the snake short works when the cap holds from the start, not when it holds only while computer snakes are on the board. Games where the cap held all the time, by cap (cap-levels.py; about 1,900 games per cell, the rest "no cap"):

| Skill | No cap: cleared | Cap 175 | Cap 150 | Cap 125 | Cap 100 |
|---|---|---|---|---|---|
| 0.45 | 13.7% | 5.3% | 2.7% | 0.4% | 0.1% |
| 0.7 | 15.8% | 21.4% | 30.8% | 22.9% | 4.3% |
| 0.85 | 7.6% | 13.5% | 20.8% | 21.1% | 4.2% |
| 1.0 | 4.5% | 16.5% | 18.5% | 9.3% | 1.0% |

Lasted 30 s after the first computer snake at 1.0: no cap 13.9%, cap 150 30.8%. Most computer snakes at once at 1.0: no cap 6.7, cap 150 3.6. A cap only while computer snakes are on the board gives the same as no cap (cleared at 1.0 4.5% vs 4.3%). So what matters seems to be how long the snake is when it first cuts itself, which decides how many computer snakes there are and how long they are; not how long it is while they are around. Below a cap of 125 the snake is rarely long enough to cut itself at all. At 0.45 every cap hurts: weak players need the length.

Other findings (Holm, every skill tested):
- Preferring targets ahead (turning counts 3 x in a target's cost) is the strongest help for weak players: grew +9.9 at 0.2, +33.4 at 0.45 (cleared +8.0), but hurts the top (cleared -5.8 at 0.7, -1.6 at 0.85).
- Wrap sight again helps weak players (grew +6.2 at 0.2, +10.1 at 0.45, cleared +3.4) and not strong ones (lasted 30 s -2.5 at 0.7).
- Keeping 40 px from the edges: hurts weak players (grew -11.6 at 0.45), helps 0.7 (cleared +2.1, lasted 30 s +2.3).
- Defence: found for the first time, at 0.7-1.0: cut a computer snake +2.5 to +4.6, lasted 30 s +2.1 to +2.5 (0.85, 1.0); clearing +0.2 to +0.6, not significant.
- Retreating from crowds: lasted 30 s +3.5 / +4.1 / +1.9 (0.7 / 0.85 / 1.0), no effect on clearing (the third round in a row).
- Hunting only when longer than 150: harmful (cut a computer snake -8, cleared -1.7 to -2.1 at 0.7-1.0).
- No effect: hunting from behind, hunting the longest, cutting near the tail (small mixed effects).

Round 4 (designed from this) tests the mechanism, with the cap at 150: a cap only before the first computer snake appears; at the cap, curling to cut itself instead of heading for the middle; curling to cut itself at 120 when the board is empty. Kept: defence, retreating, 40 px from the edges, wrap sight, middle preference (0.4), preferring targets ahead. The bot now also reports its length at its first self-cut.

#### Round 4 results (150,000 games, 30,000 per skill, 1/30 s; analysed 00:12)

The cap of 150 held only until the first computer snake appeared works as well as one that always holds (cleared at 1.0: always 12.9%, only before 13.5%, no cap 8.3%; at 0.7: 29.8%, 29.9%, 24.5%). So the length at the first self-cut is what matters. Curling to cut itself at 120 whenever the board is empty: cleared +12.9 points at 0.7, +5.2 at 0.85, +1.2 at 1.0; lasted 30 s +10.4, +6.4, +7.7; it hurts 0.45 (cleared -7.4), where the snake is better off long. ("Grew" falls with it because the snake never reaches 160; that is the measure, not a failure.) Curling at the cap of 150 instead of heading for the middle hurts (cleared -2.8 to -4.0 at 0.7-1.0): heading for the middle cuts later and somewhere calmer.

By length at the first self-cut (first-cut-length.py; across all the mixes, so the groups also differ in which switches were on): at skill 0.7, cut at 100-125 body points: most computer snakes at once 3.5, cleared 39%; 150-175: 4.2, 21%; 200-250: 5.0, 7%; 300 or more: 6.3, 5%. At 0.85: 20.5% falling to 3%. At 1.0 clearing is 12-15% up to 200 and falls to 3% above 300; at the same length 1.0 ends up with more computer snakes at once than 0.7 (4.7 vs 3.5 at 100-125), so something besides length works against the top bot.

Repeated: preferring targets ahead (grew +28.3 at 0.45, hurts clearing at 0.7-0.85 by about 2), wrap sight (helps 0.2-0.45; cleared +2.0 at 1.0 this time), 40 px from the edges (hurts 0.2-0.45), defence (lasted 30 s +3.1 at 1.0), retreating (mixed: lasted 30 s +2.7 at 0.7, -2.5 at 1.0).

Round 5 (designed from this) asks which basic skill traits work against the top bot: twice the reaction time, 1.4 x the time between taps, 0.75 x the look-ahead, 8 degrees more aim error, half the hunting, with early self-cutting at 120, length control (150), defence, wrap sight, cutting near the head, finishing the last one and cutting to kill. Skills 0.7, 0.85 and 1.0, 50,000 games each.

#### Round 5 results (150,000 games, 50,000 per skill, 1/30 s, food still every 0.5 s; analysed 00:45)

The bot's skill sets its time between taps: 0.28 s at skill 0, 0.168 s at 0.7, 0.12 s at 1.0. Taking 1.4 x as long between taps (at 1.0 that is 0.168 s, the same as skill 0.7) is the biggest single change found at the top so far: at 1.0 cleared +13.9 points (base 20%), lasted 30 s +3.8, seconds with computer snakes +13.5 s, cut a computer snake -11.1. At 0.7 and 0.85 the same change hurts a lot (cleared -20.7 and -6.2; at 0.7 cut itself -64.5, because with taps 0.235 s apart it can rarely turn tightly enough to cut itself). So a part of what works against the top bot is its very fast tapping: about 8 taps a second makes very tight turns, it cuts computer snakes more often, and every cut can make another computer snake. Whether a person taps that fast is a question for the calibration against the human's recordings.

Other traits, at 1.0: half the hunting hurts (lasted 30 s -6.8, cut a computer snake -4.0); 0.75 x the look-ahead helps a little (cleared +1.7, cut a computer snake +6.7); twice the reaction time and 8 degrees more aim error have no effect on clearing. At 0.7 every slower or less accurate trait hurts (twice the reaction time: cleared -7.8; more aim error: -2.2).

Length control (cap 150) again: cleared +8.5 at 1.0, +0.7 (not significant) at 0.85, -2.1 at 0.7 (in round 4 it helped 0.7; here half the 0.7 games also had the slow taps, and together they hurt: -4.1 beyond the two alone). Curling to cut itself at 120 with an empty board: +3.4 at 1.0, -3.5 at 0.85, -0.2 at 0.7, but -5.9 beyond the two alone with the slow taps at 0.7, so without them it is about +5.7 at 0.7, as in round 4. With length control as well, it adds less (-7.5 beyond the two alone at 1.0): both make the first self-cut early.

At the same length at the first self-cut, the top bot still has more computer snakes at once than 0.7 (100-125 body points: 4.2 vs 2.8).

Self-check for a rut: five rounds have changed only the bot. Round 6 changes the game instead: twelve game settings, each switched in a random half of the games, with the plain bot (no switches) at skills 0.2, 0.45, 0.7, 0.85 and 1.0, 50,000 games each, food every 0.75 s by default. The settings and their two values: share lost at a cut 0.1 / 0.25; starves below 15 / 30 body points; length per food 20 / 14; shrinking 3 / 4.5 body points a second; speed gain 75 / 40 per minute; extra food per additional snake 2 / 1; food on screen 6 / 8; most turn rate from tapping 8 / 5 x; new snake's grace 0.5 / 1 s; computer turn rate 50 / 40 degrees a second; seconds between food spawns 0.75 / 1; pause after cutting 0.05 / 0.5 s. The harness takes these as options.settingSwitches and reports them with the switches.

Tap speed in the human's recordings (snake-recordings-2026-11-30-16-46-32.json, 837 presses less than 0.4 s after the last press of the same key): median 0.158 s between presses, the fastest quarter 0.133 s or less, the fastest tenth 0.117 s or less; presses last 0.066 s (median), and none was held longer than 0.4 s. The bot taps every 0.168 s at skill 0.7, 0.144 s at 0.85 and 0.12 s at 1.0 (each with random variation). So the top bot taps all the time about as fast as the human's fastest tenth, and the human's median is between the bot's 0.7 and 0.85.

#### Round 6 results (250,000 games, 50,000 per skill, 1/30 s, food every 0.75 s, the plain bot; analysed 01:16)

Base shares (all twelve settings at random): cleared 0% / 3% / 16% / 21% / 26% at skills 0.2 / 0.45 / 0.7 / 0.85 / 1.0. With food every 0.75 s the top bot now clears more than 0.85 and 0.7 (in round 5, with 0.5 s and the same plain traits, 1.0 was the lowest). Points are share with the changed value minus share with the default, in percentage points.

Settings that move the weak and the strong in opposite directions (the length economy):
- 14 body points per food instead of 20: grew -24 at 0.45 and -38 at 0.7; cleared -5.2 at 0.45, -11.9 at 0.7, -2.5 at 0.85, but +8.0 at 1.0.
- Shrinking 4.5 instead of 3 body points a second: much the same pattern (cleared -4.7 / -12.6 / -6.1 / +4.6 at 0.45 / 0.7 / 0.85 / 1.0).
- Both at once at 0.85: cleared -11.6 beyond the two alone.
- This fits the earlier mechanism: a shorter snake at the first self-cut makes fewer, shorter computer snakes, which helps the top bot. The weaker bots need the length to grow at all.

Settings that help the middle and top and do nothing measurable for the weak (they make computer snakes fewer or weaker):
- Starves below 30 instead of 15 body points: cleared +6.5 at 0.85, +10.9 at 1.0, -1.0 at 0.7 (not significant), -0.8 at 0.45; cut a computer snake -10 to -16 at 0.7-1.0, because short pieces die.
- Share lost at a cut 0.25 instead of 0.1: cleared +5.2 at 0.85, +9.3 at 1.0, +1.0 at 0.7 (not significant).
- Computer turn rate 40 instead of 50 degrees a second: cleared +2.8 / +4.1 / +7.9 at 0.7 / 0.85 / 1.0; seconds with computer snakes +8 to +17.
- New snake's grace 1 s instead of 0.5 s: cleared +2.0 / +3.1 / +2.7 at 0.7 / 0.85 / 1.0.

Settings that help the weak:
- 8 food on screen instead of 6: grew +7.4 at 0.45 and +9.1 at 0.7; cleared +2.1 / +2.8 at 0.45 / 0.7; nothing at 0.85, -1.8 (not significant) at 1.0.

Others:
- Speed gain 40 instead of 75 per minute: cleared -2.7 at 0.85, -5.7 at 1.0; cut itself +3.0 / +4.9 at 0.45 / 0.7.
- Most turn rate from tapping 5 x instead of 8 x: small losses (cleared -1.3 at 0.7 not significant; lasted 30 s -1.9 / -2.2 at 0.7 / 1.0). This is not the same as the bot tapping slower in round 5.
- Pause after cutting 0.5 s instead of 0.05 s: cleared -2.3 at 0.85, -3.4 at 1.0.
- Food every 1 s instead of 0.75 s: cleared +1.8 at 1.0 only.
- Extra food per additional snake 1 instead of 2: no effect at any skill.

Round 7 (designed from this) starts from the helpful values (share lost at a cut 0.25, starving below 30, computer turn rate 40, grace 1 s, 8 food on screen) and tests going further with each (0.4, 45, 30, 2 s, 10). It also tests more length for the weak (26 per food, shrinking 2), a faster speed gain (110), no pause after cutting, and three computer-snake steering settings: most turn rate from tapping 4 x instead of 6 x, aiming off the food by up to 25 instead of 15 degrees, and starting to tap within 150 instead of 250 px. Each is switched in a random half of the games, at 0.2-1.0, 50,000 games each.

#### Round 7 results (250,000 games, 50,000 per skill, 1/30 s, the plain bot; analysed 02:12)

The new starting point (share lost at a cut 0.25, starving below 30, computer turn rate 40, grace 1 s, 8 food on screen, the rest default) with the twelve switches at random is much easier than the defaults: cleared 17% / 35% / 52% / 52% / 56% at 0.2 / 0.45 / 0.7 / 0.85 / 1.0 (round 6: 0 / 3 / 16 / 21 / 26). Skill 0.2 grows in 52% of games instead of 2%, mostly from the length switches below. The top three skills now clear about equally often, so the last step no longer rewards getting better from 0.7 on.

Going further (cleared, at 0.2 / 0.45 / 0.7 / 0.85 / 1.0):
- Share lost at a cut 0.4 instead of 0.25: +0.9 / +3.7 / +8.7 / +9.8 / +6.5; cut a computer snake -4 to -7 at every skill. It helps everyone from 0.45 on.
- Starving below 45 instead of 30: -5.0 / -2.8 / +3.4 / +2.8 / +0.1; grew -3 to -9. It now hurts the weak and stops helping the top.
- Computer turn rate 30 instead of 40: +0.6 / +2.4 / +5.0 / +4.4 / +1.7.
- Grace 2 s instead of 1 s: +0.8 / +1.2 / +2.1 / +2.6 / +2.2.
- 10 food on screen instead of 8: +8.6 / +7.2 / -1.2 / -1.3 / -2.0; grew +14 at 0.2.
- 26 body points per food instead of 20: +14.3 / +10.8 / -4.6 / -7.2 / -4.8. Shrinking 2 instead of 3: +19.1 / +14.6 / -3.2 / -4.1 / -1.6. Both together less than the sum (cleared -10.0 beyond the two alone at 0.45). More length helps the weak and hurts the strong, as in round 6.
- Speed gain 110 instead of 75: +2.1 at 1.0 only.
- No pause after cutting: no effect.
- Computer snakes' steering: most turn rate from tapping 4 x instead of 6 x: +4.1 / +3.5 at 0.7 / 0.85; aiming off the food by up to 25 degrees instead of 15: +2.7 / +3.7 / +2.3 at 0.7 / 0.85 / 1.0; tapping within 150 px instead of 250: +4.1 / +3.6 at 0.7 / 0.85. These make computer snakes worse at eating, which helps the middle skills most.

So the settings sort into three kinds of levers: the length economy (food length, shrinking, food on screen) moves the weak and the strong in opposite directions; the cost of cuts and the computer snakes' competence move everyone from 0.45 on in the same direction; starving length is a weak lever past 30.

Round 8 (designed from this): the preset search again, now at 1/30 s and with food every 0.75 s (no longer searched, the human's choice), with wider ranges where rounds 6 and 7 found effects (share lost at a cut up to 0.4; grace 0.5-2 s and speed gain 40-110 added). 300 random configurations, 100 games per skill each (150,000 games), scored by search-presets.py as before. The score's targets (half the games reaching each step at evenly spaced skills) were chosen by the agent, not the human.

#### Round 8 results: preset search at 1/30 s (analysed 02:43)

Stage 1: 300 random configurations, 100 games per skill (0.2, 0.4, 0.6, 0.8, 1.0). Stage 2: the best 20 again, 250 games per skill. Scores and the step shares below are from stage 2.

The defaults (food every 0.75 s) score -46.7: cleared 0 / 4 / 21 / 14 / 11% and lasted 30 s with computer snakes 0 / 4 / 24 / 23 / 18%; the last two steps fall from 0.6 to 1.0.

Best (score 52.4): starve 37, computer turn rate 49.1, offset 7.7, tapping distance 166, most turn rate from tapping 5.9, turns slower within 9.6 degrees, share lost at a cut 0.29, extra food 2.1, 7 food on screen, 18 per food, shrinking 2.03, grace 1.19 s, speed gain 104.5. Its half skills are 0.29 / 0.34 / 0.61 / 0.75 / 0.84 (targets 0.3 / 0.45 / 0.6 / 0.75 / 0.9). Cleared 1 / 16 / 44 / 48 / 59%; lasted 30 s 1 / 14 / 40 / 53 / 57%; survival 152 / 226 / 212 / 118 / 122 s.

Second (45.4): starve 34, computer turn rate 58.2, offset 25.6, tapping distance 153, share lost at a cut 0.24, 8 food on screen, 18 per food, shrinking 2.64, grace 1.69 s, speed gain 45.8. Cleared 0 / 5 / 43 / 48 / 51%.

The best stage-1 configuration fell from 63.5 to 45.4 in stage 2. At 100 games per skill a step's share has a standard error of about 5 points, so stage 1 ranks only roughly.

In every good configuration, clearing grows little from 0.6 to 0.8, and the survival time falls from 0.6 to 0.8 (for example 212 to 118 s). The bot's hunting grows with its skill (its chance to hunt equals its skill), so the 0.8 bot cuts more computer snakes and meets more of them. Whether people get worse at surviving as they start hunting more is not known; the dip may be a property of the bot.

Round 9: a local search around the two best configurations (50 and 28 neighbours, each setting changed by up to 20% in half of them), 250 games per skill each, 101,250 games.

#### Round 9 results: local search (analysed 03:06)

The 78 neighbours (each setting changed by up to 20% in half of them) did not beat their parents reliably. The parents' own scores moved a lot between runs of 250 games per skill: the best of round 8 scored 52.4 there and 38.6 here, and the second 45.4 there and 75.7 here. The score is noisy because the shares of the last steps are almost flat from skill 0.6 to 1.0, near 50%; on a flat curve the skill where it crosses 50% swings with a few games. So a search on this score mostly chases noise once configurations are this close. Better ladders need the last steps to rise more steeply with skill, not a finer search.

The configuration that was second in round 8 (starve 34, computer turn rate 58.2, offset 25.6, tapping distance 153, most turn rate from tapping 6.7, slows within 10.9 degrees, share lost at a cut 0.24, extra food 3.56, 8 food on screen, 18 per food, shrinking 2.64, grace 1.69 s, speed gain 45.8) has been in the top two in both runs (500 games per skill in all): cleared about 0 / 6 / 44 / 48 / 52% at 0.2 / 0.4 / 0.6 / 0.8 / 1.0.

Round 10 asks why the last steps are flat at the top, on that configuration: ten of the bot's switches at random (half the hunting, slower taps, slower reactions, defence, wrap sight, curling to cut itself at 120 with an empty board, length control at 150, preferring targets ahead, finishing the last one, retreating from crowds), at skills 0.6, 0.7, 0.8, 0.9 and 1.0, 30,000 games each.

#### Round 10 results: bot switches on the round 9 configuration (150,000 games, analysed 03:46)

Averaged over the random mixes, the steps rise steadily from 0.6 to 1.0 on this configuration: cleared 11 / 23 / 36 / 42 / 56% at 0.6 / 0.7 / 0.8 / 0.9 / 1.0. Lasted 30 s and cleared have almost the same shares at every skill (11 / 11, 23 / 23, 36 / 36, 40 / 42, 52 / 56): here a bot that lasts 30 s with computer snakes almost always goes on to clear them, so the two steps are one rung.

Unlike round 5 (the default settings), the top bot's fast tapping does not work against it here: 1.4 x the time between taps lowers clearing at every skill (-7.6 at 0.6, -27.3 at 0.7, -47.1 at 0.8, -46.8 at 0.9, -8.7 at 1.0). Half the hunting also hurts the top (-3.0 at 0.8, -2.9 at 0.9, -5.8 at 1.0). Twice the reaction time hurts everywhere (-11.4 at 0.6 to -3.4 at 1.0).

Length control at 150 and curling to cut itself at 120 hurt 0.6-0.9 (length control: cleared -12.0 to -4.6; curling: -18.0 to -5.3) and help 1.0 (+6.1 and +9.8). Both together hurt much less than the sum at 0.6-0.8 (+8.9 to +12.2 beyond the two alone). Wrap sight helps every skill (+2.6 to +4.5); preferring targets ahead helps 0.6-0.8 (+2.6 to +3.8); finishing the last one helps 0.7-1.0 (+2.4 to +3.7); defence helps only 1.0 (+3.8); retreating from crowds does nothing.

Round 11 (designed from this, and a check for a rut: rounds 6-10 used only settings already searched): twelve settings not tried before, on the same configuration, at skills 0.2-1.0, 40,000 games each: food radius 9 instead of 6 px; starting speed 170 instead of 200; player turn rate 75 instead of 57.3 degrees a second; turning continues 0.12 s instead of 0.05 s after release; turn rate smoothing 12 instead of 22; easing single presses on; extra turn rate per tap 0.7 instead of 1; 10 food on screen instead of 8; computer snakes at most 300 instead of 1000 px a second; mutation at most 0.25 instead of 0.1 and at least 0 instead of 0.05; computer random steering after 720 instead of 360 degrees.

#### Round 11 results: settings not tried before (200,000 games, analysed 04:27)

Cleared, in points, at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0 (base, all switches at random: 5 / 19 / 37 / 41 / 43%):
- Food radius 9 instead of 6 px: +6.1 / +15.3 / +6.8 / -5.3 / +0.4; grew +26 / +32 / +21 / +10 / +8. The strongest help for weak players found so far, at a small cost at 0.8. The weak bot's aim error is large, and bigger food forgives it.
- 10 food on screen instead of 8: +3.7 / +6.6 / +3.1 / -1.4 / +0.9.
- Player turn rate 75 instead of 57.3 degrees a second: +3.3 / +5.1 / +0.6 / -1.4 / -4.2. Turning continues 0.12 s instead of 0.05 s after release: +4.4 / +6.7 / -0.2 / -3.7 / -1.3. Both make cutting itself much easier for weak players (cut itself +18 to +34 at 0.2-0.4) and cost the top.
- Starting speed 170 instead of 200: -0.4 / +0.9 / -4.2 / -6.0 / -3.5. Slower is harder from 0.6 up.
- Harmful at nearly every skill: easing single presses (-2.6 / -7.1 / -7.0 / -1.5 / -3.6), turn rate smoothing 12 instead of 22 (-0.9 to -3.5), extra turn rate per tap 0.7 instead of 1 (-4.0 / -9.0 / -4.0 / +0.9 / -1.8).
- No effect: computer snakes' top speed 300 instead of 1000 px a second, mutation shares, computer random steering after 720 degrees (+2.6 at 0.8 only).

Round 12 (designed from this): the same configuration with food radius 7.5, and twelve switches: food radius 9; starting speed 230 (since 170 was harder); 6 food on screen; player turn rate 50; turning continues 0.02 s; turn rate smoothing 30; most turn rate from tapping 10 x; 15 per food; shrinking 3.2; starving below 28; share lost at a cut 0.32; grace 1.2 s. Skills 0.2-1.0, 40,000 games each.

#### Round 12 results (200,000 games, analysed 05:08)

Base (the round 9 configuration with food radius 7.5, the twelve switches at random): cleared 0 / 5 / 30 / 48 / 53% at 0.2 / 0.4 / 0.6 / 0.8 / 1.0. Three of the switches take length away (6 food on screen, 15 per food, shrinking 3.2), so in half or more of the games the weak bots starve.

Cleared, in points, at 0.2 / 0.4 / 0.6 / 0.8 / 1.0:
- Food radius 9 instead of 7.5: +0.3 / +3.5 / +6.6 / -2.0 / 0.0. Grew +4 / +13 / +9 at 0.2-0.6.
- Less length (6 food on screen; 15 per food; shrinking 3.2): each -0.4 / -6 to -7 / -9 to -13 at 0.2-0.6, and +1.4 to +4.3 at 0.8-1.0. The same trade as rounds 6 and 7.
- Share lost at a cut 0.32 instead of 0.24: 0 / 0 / +2.0 / +7.2 / +7.9. A lever for the top only.
- Starving below 28 instead of 34: 0 / +0.9 / +1.6 / -6.5 / -7.1. Lower helps 0.4-0.6 a little and hurts the top.
- Starting speed 230 instead of 200: +0.1 / +0.6 / -1.5 / +1.7 / +4.3.
- Player turn rate 50 instead of 57.3: -0.7 / -1.6 / -3.8 / +1.3 at 0.4 / 0.6 / 0.8 / 1.0. Turning continues 0.02 s instead of 0.05 s: -1.2 / -2.6 / 0 / -2.5 at 0.4 / 0.6 / 0.8 / 1.0.
- Grace 1.2 s instead of 1.69 s: about -1 to -2 at 0.6-1.0.
- No effect: turn rate smoothing 30, most turn rate from tapping 10 x.

Taken together, rounds 6-12 show levers that act mostly on one end of the skill range:
- Weak players (0.2-0.6): food size, food on screen, length per food and shrinking (more length helps the weak; at the top, less length helps), the player's turn rate and how long turning continues after release.
- Strong players (0.8-1.0): share lost at a cut, starving length, the computer snakes' competence (turn rate, aiming offset, tapping distance and multiplier), the grace of new snakes, speed gain and starting speed.

Round 13: six configurations compared directly, 3,000 games per skill each (0.2, 0.4, 0.6, 0.8, 1.0), to show whole ladders: the defaults; the round 9 configuration; it with food radius 7.5; with 9; with 9 and share lost at a cut 0.32; and with those and starting speed 230.

#### Round 13 results: six whole ladders (90,000 games, 3,000 per skill each, analysed 05:26)

Share of games reaching each step at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0 (standard error about 1 point):

| Configuration | Grew | Cut itself | Cut a computer snake | Lasted 30 s | Cleared |
|---|---|---|---|---|---|
| Defaults | 3 / 26 / 70 / 80 / 96 | 0 / 13 / 76 / 97 / 97 | 0 / 4 / 46 / 76 / 89 | 0 / 3 / 26 / 24 / 19 | 0 / 3 / 21 / 13 / 8 |
| Round 9 configuration (R9) | 8 / 41 / 85 / 91 / 88 | 1 / 31 / 87 / 94 / 88 | 0 / 4 / 44 / 74 / 80 | 0 / 5 / 43 / 52 / 50 | 0 / 5 / 41 / 49 / 53 |
| R9, food radius 7.5 | 20 / 61 / 90 / 93 / 89 | 6 / 53 / 91 / 96 / 90 | 0 / 14 / 59 / 76 / 82 | 1 / 14 / 47 / 49 / 46 | 1 / 14 / 43 / 44 / 49 |
| R9, food radius 9 | 33 / 73 / 95 / 94 / 91 | 18 / 69 / 95 / 97 / 91 | 3 / 29 / 70 / 79 / 84 | 3 / 24 / 50 / 48 / 45 | 3 / 24 / 43 / 42 / 46 |
| R9, radius 9, share lost at a cut 0.32 | 35 / 73 / 94 / 95 / 92 | 19 / 69 / 95 / 97 / 92 | 2 / 22 / 65 / 77 / 84 | 3 / 23 / 53 / 52 / 53 | 3 / 25 / 50 / 51 / 57 |
| R9, radius 9, 0.32, starting speed 230 | 38 / 73 / 93 / 98 / 94 | 22 / 68 / 93 / 98 / 94 | 3 / 23 / 63 / 81 / 85 | 3 / 24 / 50 / 54 / 54 | 4 / 27 / 50 / 54 / 60 |

Survival (whole game) at 0.2-1.0 for the last one: 151 / 206 / 153 / 103 / 106 s; the defaults: 63 / 126 / 125 / 73 / 75 s.

With the defaults the last two steps fall as skill rises from 0.6: the top bot clears in 8% of games, the 0.6 bot in 21%. Every changed configuration reverses that, but from 0.6 to 1.0 clearing rises by at most 10 points (50 to 60 in the last one). The search score prefers R9 (67.0) only because its weak bots reach few steps, which puts its half skills near the evenly spaced targets; the score's targets were the agent's choice. Bigger food moves the first three steps to lower skills (grew at 0.2: 8% to 33-38%).

The survival time falls from 0.6 to 0.8 in every configuration. The bot's chance to hunt equals its skill (0.6 at 0.6, 1.0 at 1.0). Round 14 tests whether that causes the flat top: the hunting chance fixed at 0.3, 0.6 or 0.9 for every skill from 0.6 to 1.0, on the last configuration above (C) and on the defaults, 3,000 games per cell.

#### Round 14 results: the hunting chance fixed (90,000 games, 3,000 per cell, analysed 05:43)

Share of games that cleared the board alive at skills 0.6 / 0.7 / 0.8 / 0.9 / 1.0 (standard error about 1 point), tabulated with tests/ladder-table.py:

| Configuration | Hunting 0.3 | Hunting 0.6 | Hunting 0.9 |
|---|---|---|---|
| C | 46 / 39 / 34 / 28 / 27 | 52 / 50 / 47 / 45 / 45 | 57 / 59 / 56 / 57 / 57 |
| Defaults | 21 / 20 / 13 / 6 / 5 | 19 / 20 / 13 / 7 / 6 | 21 / 21 / 14 / 9 / 7 |

On C with hunting 0.6, lasting 30 s after the first computer snake falls 52 / 52 / 49 / 46 / 45 and survival 156 / 114 / 96 / 89 / 89 s; growing and cutting itself stay at 93-99% at every skill and hunting level. Cutting a computer snake rises with skill (64 to 80% at hunting 0.6).

So the rule "hunting chance = skill" does not cause the flat top: with hunting the same for every skill, clearing still falls from 0.6 to 1.0. In round 13 the extra hunting of the top skills was hiding a fall. Hunting more raises clearing at every skill on C (0.3 to 0.9: +12 points at 0.6, +30 at 1.0) and barely matters with the defaults. Something else that grows with skill makes the last steps harder.

Besides the basic traits (reaction time, time between taps, look-ahead, aim error), six advanced traits also grow with skill: preferring the middle of the screen, the food race, eating when short, the kill cut, defence and seeing across the screen edges. Round 15 swaps one trait at a time between skill 0.6 and 1.0 (0.6 with 1.0's value, and 1.0 with 0.6's value), on C with hunting fixed at 0.6: 22 cells of 3,000 games.

#### Round 15 results: one skill trait swapped at a time (66,000 games, 3,000 per cell, analysed 06:00)

On C with hunting fixed at 0.6. "Cleared" is the share of games that cleared the board alive; the standard error of a difference between two cells is about 1.8 points. Survival is the whole game, in seconds; the first computer snake appears at the player's first self-cut.

| Cell | Cleared | Survival | First computer snake at | Self-cuts | Most computer snakes at once |
|---|---|---|---|---|---|
| 0.6 plain | 50.0 | 152 | 86 s | 6.7 | 2.1 |
| 1.0 plain | 44.8 | 89 | 48 s | 2.3 | 2.8 |
| 0.6 with 1.0's reaction time (0.10 s, not 0.24) | 44.5 | 80 | 41 s | 3.4 | 2.6 |
| 1.0 with 0.6's reaction time | 46.4 | 119 | 66 s | 2.9 | 2.3 |
| 0.6 with 1.0's time between taps (0.12 s, not 0.184) | 47.8 | 124 | 67 s | 4.6 | 2.3 |
| 1.0 with 0.6's time between taps | 48.2 | 72 | 37 s | | 2.7 |
| 1.0 with 0.6's look-ahead (176, not 260 pixels) | 47.6 | 109 | 60 s | | 3.1 |
| 1.0 with 0.6's aim error (14, not 3 degrees) | 47.3 | 99 | 52 s | | 2.6 |
| 0.6 with 1.0's middle preference | 48.2 | 172 | 99 s | | 1.7 |
| 1.0 with 0.6's food race (0.33 of decisions, not all) | 51.8 | 96 | 48 s | | 2.8 |
| 1.0 with 0.6's eating when short (0.2, not all) | 49.7 | 95 | 47 s | | 2.8 |
| 0.6 with 1.0's kill cut | 50.0 | 153 | 88 s | | 2.1 |
| 0.6 with 1.0's defence (0.9, not 0) | 52.4 | 157 | 88 s | | 2.0 |
| 1.0 with 0.6's defence (none) | 37.2 | 80 | 48 s | | 2.9 |
| 0.6 with 1.0's sight across edges (all, not none) | 54.5 | 133 | 74 s | | 2.2 |
| 1.0 with 0.6's sight across edges (none) | 36.4 | 90 | 51 s | | 2.9 |

The other swaps changed clearing by 2 points or less. Blank cells were not tabulated.

Findings:
- Defence and sight across the screen edges help clearing (removing them from the 1.0 bot: -8 points each). They grow with skill and work in the expected direction.
- The food race and eating when short hurt the 1.0 bot (about 5 to 7 points when lowered to 0.6's level).
- The fast reaction time is the biggest single cause of the fast and short game. With 1.0's reaction time the 0.6 bot clears 5.5 points less, meets the first computer snake at 41 s instead of 86 s, and survives 80 s instead of 152 s. Faster taps do the same, less strongly. The 1.0 bot dies in 99% of games, mostly cut by a computer snake (86%); the 0.6 bot dies in 85%.

A likely mechanism, in the bot itself: at every decision the bot draws its plan again (hunt, defend, race for food, sight across edges), so a bot that decides every 0.10 s switches plans more often than one that decides every 0.24 s. Whether a person does something like this is the human's judgement; round 16 only tests the mechanism. Round 16 is a random mix on C (hunting = skill as normal), skills 0.4 / 0.6 / 0.8 / 1.0, 8,000 games each, with four switches: planHold (the plan's draws are kept for 0.6 s; steering is still every decision; added to bot-harness.js), slowerReaction (twice the time between decisions), noFoodRace and noEatWhenShort. If plan switching is the mechanism, planHold helps most at the top and lessens the harm of fast reactions (a planHold + slowerReaction interaction).

#### Round 16 results: holding the plan (32,000 games, 8,000 per skill, analysed 06:10)

Random mix on C, hunting = skill. Effects on the share of games that cleared the board alive, switch on minus off, at skills 0.4 / 0.6 / 0.8 / 1.0 (* = passes Holm at 0.01; full output in the scratchpad's round16-analysis.txt):
- planHold (the plan's draws kept for 0.6 s): -0.4 / +0.8 / -0.8 / +0.9; no effect on any step or on survival. No interaction with slowerReaction (at 1.0, cleared 52.1 / 51.0 / 55.0 / 58.1 for neither / planHold only / slowerReaction only / both).
- slowerReaction (twice the time between decisions): -36.5* / -24.8* / +4.1 / +4.9*. Survival alone at 1.0 +11 s*, with computer snakes +13 s*.
- noFoodRace and noEatWhenShort: no effect at any skill (all within 1.5 points). Round 15's 5 to 7 points for these at 1.0 (with hunting fixed at 0.6) are not repeated with hunting = skill.

So plan switching is not the mechanism. Faster decisions help a lot up to 0.6 and hurt a little at 0.8-1.0. Round 15 suggests why: the faster bot eats better, so it is longer when it first cuts itself (314 body points at 1.0 against 174 at 0.6) and reaches that point sooner (48 s against 86 s), then has more computer snakes at once (2.8 against 2.1) and dies to them. In other words, at the top the bot reaches the hard part of the game sooner and with a longer snake; that is the game's design working as intended, not an obvious fault in the bot.

Self-check for ruts: rounds 14-16 looked at the bot rather than the game. Round 17 goes back to settings never tried before, as a random mix on C at skills 0.2-1.0, 6,000 games each: new snake goes straight after a cut 0.2 to 0.8 s; computer offset changes after at least 0.5 to 1.5 s and at most 2 to 5 s; computer offset fades within 100 to 300 pixels of food; computer taps fully when 45 to 90 degrees off the food; computer turn smoothing 20 to 6 per second; cutting pause 0.05 to 0.5 s.

#### Round 17 results: untried settings on C (30,000 games, 6,000 per skill, analysed 06:19)

Effects on the share that cleared the board alive, switch on minus off, at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0 (* = passes Holm at 0.01; full output in the scratchpad's round17-analysis.txt):
- Computer turn smoothing 20 to 6 per second (gentler computer turns): +1.7 / +4.0 / +8.6* / +5.0 / +5.1; lasting 30 s +6.2* at 0.6. Survival with computer snakes +11 / +7 / +18* / +10* / +10* s. The clearest new lever: it helps from 0.4 up and acts only after computer snakes appear.
- Computer taps fully when 45 to 90 degrees off the food: -0.4 / +0.6 / +3.2 / +6.0* / -0.3; survival with computer snakes +9* s at 0.6 and +8* s at 0.8.
- Cutting pause 0.05 to 0.5 s: -4.5 at 1.0 (not significant); survival with computer snakes -7.5* s at 1.0.
- No effect: new snake goes straight 0.2 to 0.8 s, when the computer's offset changes, where the offset fades.

With hunting = skill, C clears 4 / 29 / 55 / 57 / 61% in this run (averaged over the switches).

Round 18 compares whole ladders, 3,000 games per skill each: C; C with smoothing 6; C with smoothing 6 and full tapping at 90 degrees; and a step further, smoothing 3 and full tapping at 135 degrees.

#### Round 18 results: whole ladders with gentler computer snakes (60,000 games, 3,000 per skill each, analysed 06:34)

Share of games reaching each step at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0 (standard error about 1 point; hunting = skill):

| Configuration | Cut a computer snake | Lasted 30 s | Cleared | Survival, s |
|---|---|---|---|---|
| C | 3 / 26 / 63 / 79 / 86 | 3 / 25 / 51 / 52 / 53 | 4 / 28 / 51 / 52 / 60 | 153 / 209 / 157 / 103 / 107 |
| C, computer turn smoothing 6 | 2 / 23 / 59 / 76 / 85 | 4 / 27 / 56 / 58 / 55 | 4 / 30 / 59 / 61 / 62 | 152 / 208 / 172 / 113 / 115 |
| C, smoothing 6, full tapping at 90 degrees | 2 / 21 / 58 / 76 / 84 | 4 / 27 / 60 / 59 / 58 | 5 / 31 / 61 / 62 / 65 | 155 / 212 / 177 / 119 / 119 |
| C, smoothing 3, full tapping at 135 degrees (D) | 3 / 22 / 57 / 75 / 87 | 4 / 28 / 62 / 65 / 69 | 5 / 32 / 64 / 67 / 72 | 152 / 212 / 180 / 130 / 148 |

Growing and cutting itself do not change (38 / 75 / 93 / 97 / 94% grew; 22 / 70 / 93 / 98 / 95% cut itself). The two computer settings act on the last two steps, and more strongly the further they go: with D clearing rises with skill all the way to 1.0 (64 to 72% from 0.6), where with C it is flat from 0.6 to 0.8. Cutting a computer snake falls slightly at 0.4-0.6 (gentler computer snakes are perhaps harder to catch). D is saved in the scratchpad as preset-D.json.

Round 19 is a random mix on D, skills 0.2-1.0, 8,000 games each: food radius 9 to 11, food on screen 8 to 10, player turn rate 57.3 to 75, turning continues after release 0.05 to 0.12 s (levers for weak players, taken further), computer turn smoothing 3 to 1.5 and computer turn rate 58 to 45 (the computer levers a step further).

#### Round 19 results: on D, weak-player levers further (40,000 games, 8,000 per skill, analysed 06:46)

Effects on the share that cleared the board alive, switch on minus off, at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0 (* = passes Holm at 0.01; full output in the scratchpad's round19-analysis.txt):
- Food radius 9 to 11: +14.5* / +11.4* / -0.5 / -2.1 / -1.4. Grew at 0.2 +17*.
- Food on screen 8 to 10: +15.4* / +9.8* / -0.6 / -2.0 / -2.1. Grew at 0.2 +20*.
- Turning continues after release 0.05 to 0.12 s: +11.0* / +10.3* / +0.1 / -3.0 / -1.9. Cut itself at 0.2 +25*.
- Player turn rate 57.3 to 75: +6.6* / +9.2* / +7.9* / +3.3 / -17.8*. At 1.0 every step falls by 15-18 points. The 1.0 bot taps every 0.12 s and reacts every 0.10 s; with a faster turn it likely overshoots. Whether a person would do the same is the human's judgement.
- Computer turn smoothing 3 to 1.5 and computer turn rate 58 to 45: no effect on the steps (within 4 points); a few seconds more survival with computer snakes. The computer levers are near their end.

More and bigger food makes the time alone shorter at every skill (the player grows and cuts itself sooner) and the time with computer snakes shorter from 0.6 up.

Preset E = D + food radius 11, food on screen 10, turning continues after release 0.12 s (saved in the scratchpad as preset-E.json; player turn rate is left at 57.3 because of the fall at 1.0). Round 20 compares whole ladders, 3,000 games per skill each: D, E, and E with food radius 13 and food on screen 12.

#### Round 20 results: D against E (45,000 games, 3,000 per skill each, analysed 06:59)

Share of games reaching each step at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0:

| Configuration | Grew | Cut itself | Cut a computer snake | Lasted 30 s | Cleared | Survival, s |
|---|---|---|---|---|---|---|
| D | 40 / 74 / 93 / 98 / 95 | 24 / 70 / 93 / 98 / 95 | 3 / 22 / 56 / 76 / 86 | 4 / 28 / 62 / 63 / 67 | 5 / 31 / 64 / 64 / 71 | 156 / 213 / 184 / 131 / 147 |
| E (D + food radius 11, food on screen 10, turning continues 0.12 s) | 79 / 92 / 98 / 97 / 97 | 79 / 94 / 99 / 99 / 97 | 30 / 50 / 69 / 76 / 87 | 37 / 61 / 64 / 61 / 66 | 41 / 62 / 63 / 61 / 67 | 210 / 189 / 145 / 133 / 141 |
| E, food radius 13, food on screen 12 | 93 / 97 / 99 / 98 / 97 | 93 / 98 / 100 / 100 / 97 | 57 / 64 / 73 / 79 / 88 | 53 / 62 / 57 / 59 / 64 | 54 / 62 / 55 / 57 / 66 | 169 / 132 / 104 / 101 / 102 |

The three weak-player levers together move every step down the skill range: with E the 0.2 bot clears in 41% of games (5% with D). But from 0.4 up, clearing is then flat (62 / 63 / 61 / 67%), and with food radius 13 and 12 on screen it falls from 0.4 to 0.6. Only cutting a computer snake still rises with skill. In other words, these levers make the game easier rather than spreading the steps over skills: there is a trade-off between how much the weakest bot reaches and how much better play is rewarded. Where the balance should be is the human's decision. How the bot's skill 0.2 compares with a real beginner is not known, so the skill scale itself is uncertain.

Round 21 maps the space between D and E, 3,000 games per skill each: D with turning continuing 0.12 s; that and food radius 10; that and food on screen 9; and D with food radius 10 and food on screen 9.

#### Round 21 results: between D and E (60,000 games, 3,000 per skill each, analysed 07:19)

Share of games reaching each step at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0:

| Configuration | Grew | Cut itself | Cut a computer snake | Cleared | Survival, s |
|---|---|---|---|---|---|
| D (round 20) | 40 / 74 / 93 / 98 / 95 | 24 / 70 / 93 / 98 / 95 | 3 / 22 / 56 / 76 / 86 | 5 / 31 / 64 / 64 / 71 | 156 / 213 / 184 / 131 / 147 |
| D, turning continues 0.12 s (DT) | 44 / 75 / 93 / 96 / 94 | 42 / 84 / 95 / 98 / 95 | 4 / 19 / 50 / 72 / 83 | 9 / 39 / 65 / 65 / 71 | 163 / 210 / 201 / 176 / 170 |
| DT, food radius 10 | 55 / 84 / 96 / 97 / 95 | 53 / 90 / 97 / 98 / 96 | 6 / 28 / 59 / 74 / 85 | 14 / 48 / 68 / 64 / 71 | 184 / 218 / 188 / 163 / 163 |
| DT, food on screen 9 | 54 / 79 / 94 / 97 / 94 | 52 / 86 / 96 / 98 / 95 | 6 / 26 / 58 / 75 / 84 | 14 / 45 / 67 / 63 / 71 | 182 / 206 / 189 / 164 / 164 |
| D, food radius 10, food on screen 9 | 63 / 86 / 95 / 99 / 94 | 54 / 85 / 96 / 99 / 95 | 12 / 42 / 65 / 78 / 86 | 19 / 48 / 63 / 62 / 67 | 200 / 211 / 154 / 114 / 134 |

Lasting 30 s is within 2 points of clearing in every cell.

Turning continuing 0.12 s mostly helps the step "cut itself" for weak bots (24 to 42% at 0.2) and makes survival at 0.8-1.0 much longer (131 to 176 s at 0.8), without lowering anything at the top. In every configuration so far, clearing at 0.6 to 1.0 lands at about 63-71%: the weak-player levers move 0.2 and 0.4 up towards this ceiling, so the more they help, the less of the skill range is left for clearing to rise in. The ceiling is set by the part with computer snakes, where the top bot still dies in about 30% of games.

Round 22 looks for settings that separate 0.6 from 1.0 in that part: a random mix on DT (saved as preset-DT.json), skills 0.4-1.0, 8,000 games each: starting speed 230 to 260, speed gain 46 to 80 per minute, starving length 34 to 45, share lost at a cut 0.32 to 0.4, new snake grace 1.69 to 1.0 s, extra food per additional snake 3.56 to 2, computer turn smoothing 3 to 8.

#### Round 22 results: levers that could separate 0.6 from 1.0 (32,000 games, 8,000 per skill, analysed 07:33)

Random mix on DT. Effects on the share that cleared the board alive at skills 0.4 / 0.6 / 0.8 / 1.0 (* = passes Holm at 0.01; full output in the scratchpad's round22-analysis.txt). Averaged over the mix, clearing is 26 / 54 / 59 / 67%.
- Speed gain 46 to 80 per minute: -3.7 / -6.4* / +0.9 / +0.2. It hurts the middle skills only: it spreads the ladder.
- Starting speed 230 to 260: -1.6 / -3.2 / -0.5 / +3.4; at 1.0 every step rises (+3 to +7, cut a computer snake +7.0*); at 0.4 cut itself -6.5*. It also spreads the ladder.
- Starving length 34 to 45: -14.9* / -12.2* / -2.7 / -8.1*; hurts everyone, least at 0.8.
- Share lost at a cut 0.32 to 0.4: -4.1 / -3.2 / +3.2 / -1.5 (none significant); cut a computer snake -8.0* at 0.6.
- No effect: new snake grace 1.69 to 1.0 s, extra food per additional snake 3.56 to 2, computer turn smoothing 3 to 8.

One run worker timed out near the end and was restarted by the runner; all 32,000 games were recorded.

Round 23 compares whole ladders, 3,000 games per skill each: DT; F = DT with starting speed 260 and speed gain 80 (saved as preset-F.json); F with food radius 10; F with food radius 10 and food on screen 9 (to give back to the weak players what the speed takes).

#### Round 23 results: faster speed on DT (60,000 games, 3,000 per skill each, analysed 07:54)

Share of games reaching each step at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0:

| Configuration | Grew | Cut itself | Cut a computer snake | Cleared | Survival, s |
|---|---|---|---|---|---|
| DT | 44 / 77 / 93 / 96 / 95 | 40 / 85 / 95 / 97 / 95 | 3 / 21 / 50 / 74 / 84 | 9 / 41 / 65 / 65 / 72 | 165 / 211 / 200 / 173 / 172 |
| F (DT, starting speed 260, speed gain 80) | 50 / 75 / 91 / 96 / 98 | 41 / 75 / 92 / 96 / 98 | 7 / 19 / 44 / 72 / 87 | 11 / 32 / 58 / 60 / 67 | 174 / 212 / 206 / 161 / 164 |
| F, food radius 10 | 60 / 82 / 94 / 97 / 98 | 54 / 83 / 95 / 97 / 98 | 14 / 31 / 52 / 75 / 90 | 19 / 43 / 64 / 58 / 68 | 193 / 217 / 195 / 148 / 158 |
| F, food radius 10, food on screen 9 | 70 / 87 / 95 / 97 / 98 | 67 / 88 / 96 / 98 / 98 | 26 / 41 / 60 / 76 / 91 | 31 / 51 / 65 / 54 / 68 | 202 / 211 / 175 / 138 / 154 |

Faster speed lowers clearing at 0.4-0.8 (by 5 to 9 points) and a little at 1.0 (5 points), and raises the first steps at the ends (grew at 0.2 and at 1.0). From DT to F the rise from 0.4 to 1.0 grows only from 31 to 35 points. The food levers on top of F give the weak bots back their steps, but the dip at 0.8 (clearing below 0.6) appears again in both. A dip at 0.8 has been in most configurations since round 13; it is in the bot (at 0.8 several advanced traits are partly on), and how the bot's skill 0.8 compares with people is not known.

Self-check for ruts: rounds 18-23 compared presets with the same measures, all with 1/30 s time steps, while the game runs at the screen's frame rate (usually 1/60 s). Round 24 checks that the time step does not change the results: DT and F at 1/60 s, 3,000 games per skill each, against round 23's 1/30 s.

#### Round 24 results: the time step (30,000 games, 3,000 per skill each, analysed 08:10)

The same presets at 1/60 s time steps (the game's usual frame time) against round 23's 1/30 s. Share of games reaching a step at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0:

| Preset, step | Cut itself | Cut a computer snake | Cleared | Survival, s |
|---|---|---|---|---|
| DT, 1/30 s | 40 / 85 / 95 / 97 / 95 | 3 / 21 / 50 / 74 / 84 | 9 / 41 / 65 / 65 / 72 | 165 / 211 / 200 / 173 / 172 |
| DT, 1/60 s | 56 / 90 / 96 / 97 / 96 | 5 / 21 / 50 / 70 / 81 | 12 / 42 / 61 / 59 / 66 | 171 / 215 / 196 / 172 / 166 |
| F, 1/30 s | 41 / 75 / 92 / 96 / 98 | 7 / 19 / 44 / 72 / 87 | 11 / 32 / 58 / 60 / 67 | 174 / 212 / 206 / 161 / 164 |
| F, 1/60 s | 47 / 83 / 93 / 95 / 98 | 9 / 23 / 43 / 67 / 87 | 13 / 35 / 56 / 54 / 63 | 178 / 216 / 201 / 150 / 158 |

The shapes of the ladders are the same, and so are the comparisons between presets. The levels move: at 1/60 s weak bots cut themselves more often (+6 to +16 points at 0.2) and clearing at 0.6-1.0 is 2 to 6 points lower. All rounds so far used 1/30 s, so their effects stand as comparisons, but the levels a person would see are closer to the 1/60 s numbers. Final presets should be checked at 1/60 s.

Round 25 runs C and D at 1/60 s, 3,000 games per skill each, so that every main preset (C, D, DT, F) has numbers at the game's usual time step.

#### Round 25 results: C and D at 1/60 s (30,000 games, 3,000 per skill each, analysed 08:23)

Cleared at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0, 1/60 s against 1/30 s (rounds 18 and 20):
- C: 5 / 27 / 50 / 50 / 56% (1/30 s: 4 / 28 / 51 / 52 / 60).
- D: 6 / 33 / 63 / 62 / 68% (1/30 s: 5 / 31 / 64 / 64 / 71).

C and D change less with the time step than DT and F (within 4 points).

#### Summary of the night's rounds 14-25 (2026-12-01, for the human)

The presets, each building on the one before (every value not listed is the prototype's default):
- C: minimumLivingBodyPointCount 34, computerTurnRateDegreesPerSecond 58.21, computerRandomOffsetDegrees 25.62, computerTappingDistancePixels 152.82, computerMaximumTurnRateMultiplier 6.71, computerSlowsWithinDegreesOfCourse 10.89, shareLostAtCut 0.32, extraFoodPerAdditionalSnake 3.56, foodOnScreen 8, bodyPointsGainedPerFood 18, shrinkBodyPointsPerSecond 2.64, newSnakeGraceSeconds 1.69, speedGainPerMinute 45.78, foodRadiusPixels 9, snakeSpeedPixelsPerSecond 230.
- D: C with computerTurnSmoothingPerSecond 3 and computerFullTappingAngleDegrees 135.
- DT: D with turningContinuesAfterReleaseSeconds 0.12.
- E: DT with foodRadiusPixels 11 and foodOnScreen 10.
- F: DT with snakeSpeedPixelsPerSecond 260 and speedGainPerMinute 80.

Share of games cleared at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0 (defaults: round 13, 1/30 s; E: round 20, 1/30 s; the rest at 1/60 s, rounds 24-25):

| Preset | Cleared |
|---|---|
| Defaults | 0 / 3 / 21 / 13 / 8 |
| C | 5 / 27 / 50 / 50 / 56 |
| D | 6 / 33 / 63 / 62 / 68 |
| DT | 12 / 42 / 61 / 59 / 66 |
| E | 41 / 62 / 63 / 61 / 67 (1/30 s) |
| F | 13 / 35 / 56 / 54 / 63 |

What the night found:
- The flat top is not caused by the bot hunting more at higher skill (round 14). The top bot reaches the hard part sooner and with a longer snake, because it eats better (rounds 15-16).
- Gentler computer snake turning (smoothing 3) and computer snakes tapping fully only when far off the food (135 degrees) make clearing rise with skill again (rounds 17-18).
- Bigger food, more food and turning that continues 0.12 s after release lift weak players strongly (rounds 19-21). Clearing at 0.6-1.0 stays near 60-70% whatever is done, so the more the weak players are helped, the flatter the ladder is from 0.4 up. Where to set this balance is the human's decision.
- Faster starting speed and speed gain hurt the middle skills more than the top (rounds 22-23), but only a little in whole ladders.
- A faster player turn rate (75) helps weak bots but costs the top bot 18 points (round 19), likely by overshooting with its fast taps; whether people do the same is the human's judgement.
- The trials' 1/30 s step gives the same comparisons as the game's 1/60 s, with levels a few points apart (rounds 24-25).
- A dip at skill 0.8 (clearing no higher than at 0.6) appears in most presets. Round 26 looks at whether one of the advanced traits that are half on at 0.8 causes it.

#### Round 26 results: the dip at 0.8, advanced traits (21,000 games, 3,000 per cell, analysed 08:31)

On DT at skill 0.8 (1/30 s), each of the three advanced traits that are partly on at 0.8 set to skill 0.6's value or skill 1.0's value. Cleared: plain 63.8%; kill cut at 0.6's / 1.0's value 65.5 / 64.0%; defence 64.0 / 66.1%; sight across edges 64.7 / 65.7%. All within 2.3 points of plain (standard error of a difference about 1.8 points), so none of the three causes the dip on its own.

Round 27 tries the two basic traits that set the bot's tempo: skill 0.8 with 0.6's or 1.0's reaction time and time between taps, 3,000 games per cell.

#### Round 27 results: the dip at 0.8, tempo traits (15,000 games, 3,000 per cell, analysed 08:40)

On DT at skill 0.8 (1/30 s). Cleared: plain 65.0%; with 0.6's reaction time 63.2% (cut a computer snake 62 against 74%); with 1.0's reaction time 65.9%; with 0.6's time between taps 65.9%; with 1.0's time between taps 59.8% (-5.2 points, about 2.9 standard errors). Faster taps are the only change here that lowers clearing at 0.8; with the faster reaction it is part of why the top skills gain little. Neither trait explains the dip alone, and no single trait tested in rounds 26-27 does. The dip is small (a few points) and may come from several traits together.

From now on trials run with 12 workers instead of 14, so that they stay under 80% of the CPU (asked for by the human, 2026-12-01).

#### The human's recorded games against the bot (2026-12-01 morning)

Recordings file snake-recordings-2026-12-01-07-07-40.json: 37 games at the prototype's defaults with speedGainPerMinute 100, shareLostAtCut 0.1 in the first 34 games and 0.15 in the last 3. `tests/human-ladder.py` reads such a file.

The human's ladder: grew 5%, cut itself 100%, cut a computer snake 78%, lasted 30 s after the first computer snake 32%, cleared 11%. Survival median 30 s. The human cuts itself at a median 97 body points (quartiles 87-115), so the first computer snake appears at about 9 s. Key presses: median 199 a minute; time between presses median 0.159 s, about the bot's value at skill 0.76. First half of the session against the second half: cleared 17 against 5%, lasted 30 s 39 against 26%, which fits the tiring hand the human reported.

Round 28 ran the bot at the same settings (1/60 s, 1,500 games per cell). Cut 0.15 (cut 0.1 within 2 points everywhere):

| Skill | Grew | Cut itself | Cut a computer | Lasted 30 s | Cleared | First computer snake | Self-cut length |
|---|---|---|---|---|---|---|---|
| 0.2 | 4 | 0 | 0 | 0 | 0 | 175 s | 263 |
| 0.4 | 28 | 17 | 5 | 4 | 4 | 154 s | 207 |
| 0.6 | 71 | 78 | 43 | 25 | 22 | 52 s | 157 |
| 0.8 | 83 | 96 | 71 | 21 | 13 | 46 s | 183 |
| 1.0 | 97 | 99 | 88 | 14 | 7 | 52 s | 268 |

Placing the human: cutting a computer snake (78%) and clearing (11%) match skill 0.8; lasting 30 s (32%) is above every skill. The human plays differently from the bot: the bot grows to 160-270 body points before it cuts itself, so it meets the first computer snake at about 50 s, when the speed gain has made it faster and its body is long. At these settings the bot's clearing falls from 22% at 0.6 to 7% at 1.0, so the defaults ladder is not monotonic for the bot. Round 29 tests the human's style: the bot cuts itself as soon as it is longer than 100 body points with no computer snakes on the board (botOverrides shedWhenEmptyAbove 100), at cut 0.15 and 0.2.

#### Round 29 results: the bot cutting itself early like the human (15,000 games, 1,500 per cell)

Same settings as round 28, with the bot cutting itself as soon as it is longer than 100 body points with no computer snakes on the board. Cut 0.15 / cut 0.2:

| Skill | Cut a computer | Lasted 30 s | Cleared | Median survival | First computer snake |
|---|---|---|---|---|---|
| 0.4 | 0 / 0 | 1 / 0 | 1 / 0 | 112 / 115 s | few games |
| 0.6 | 7 / 6 | 13 / 10 | 12 / 10 | 184 / 188 s | 14 / 17 s |
| 0.8 | 58 / 56 | 35 / 37 | 32 / 34 | 38 / 39 s | 10 / 11 s |
| 1.0 | 74 / 72 | 26 / 23 | 9 / 12 | 28 / 27 s | 6 / 6 s |

The human (78 / 32 / 11%, median survival 30 s, first computer snake at 9 s) now sits between skills 0.8 and 1.0, closest to 1.0 on every measure. Cutting early raises clearing at 0.8 from 13 to 32% but lowers it at 0.4 and 0.6 (weak bots often fail to cut themselves and starve, or meet computer snakes while unable to cut them). Cut share 0.2 against 0.15 changes clearing by 2-3 points at 0.8 and 1.0, about the size of the noise (standard error of a difference about 1.7 points). The top bot still clears less than 0.8; it dies quickly (median 28 s) among many computer snakes.

#### Counting computer snakes created (2026-12-01)

The bot harness now reports, for every game, `clears` (each time the board empties: when, the most computer snakes alive at once since it was last empty, and the player's cuts of computer snakes so far), `computerSnakesCreated` (all computer snakes created, alive at once or not) and `computerSnakesBornStarving` (those shorter than the starving length at birth, which die at once and are never counted among the snakes alive). The human asked for the total created. `maximumComputers` and the other counts of computer snakes are the most alive at the same moment.

Checked on 20 games of preset D at skill 0.8 with the bot cutting itself above 100 body points: 7 to 21 computer snakes created per game, and every one but one was born starving. With a cut share of 0.32 and a starving length of 34, a piece cut from a snake about 100 body points long is too short to live, so in the presets cutting early only makes snakes that die at birth. Round 30 started before this count existed and does not have it.

#### Round 30 results: presets C-F, growing first against cutting itself above 100 (50,000 games, 1,000 per cell, 1/60 s)

Clearing counted four ways, at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0, for the bot growing first (its usual play):

| Preset | Any clear | Clear after a player cut | Clear after 2+ alive at once | After 3+ at once |
|---|---|---|---|---|
| C | 5 / 26 / 51 / 51 / 54 | 2 / 9 / 32 / 42 / 51 | 1 / 3 / 12 / 18 / 30 | 0 / 1 / 1 / 5 / 12 |
| D | 6 / 30 / 63 / 63 / 65 | 1 / 10 / 36 / 50 / 60 | 1 / 4 / 12 / 23 / 43 | 0 / 1 / 2 / 4 / 19 |
| DT | 14 / 44 / 61 / 58 / 68 | 3 / 14 / 37 / 45 / 61 | 1 / 3 / 11 / 17 / 34 | 0 / 0 / 1 / 3 / 8 |
| E | 39 / 63 / 57 / 56 / 62 | 15 / 31 / 41 / 47 / 57 | 4 / 10 / 15 / 21 / 34 | 1 / 1 / 3 / 5 / 13 |
| F | 16 / 36 / 55 / 55 / 60 | 3 / 11 / 27 / 44 / 51 | 1 / 4 / 10 / 16 / 30 | 1 / 1 / 1 / 3 / 8 |

"Any clear", the measure used in every round before this one, is mostly the first computer snake dying on its own (starving soon after birth) within seconds; it is flat from 0.6 up. Counting only clears after the player has cut a computer snake, or after two or more were alive at once, gives ladders that rise steadily with skill, including from 0.6 to 1.0. Which of these is the ladder's "clear the board" is the human's decision. "Lasted 30 s after the first computer snake" follows "any clear" closely, likely for the same reason: a game where the first snake dies at once and the player lives on for 30 s counts.

Cutting itself above 100 body points does not work in the presets: with cut share 0.32 and starving length 34 nearly every new snake is born starving (see the count above), so the bot cuts a computer snake in at most 36% of games and clears after a player cut in at most 29%. The human's own 37 games, counted the strict ways: a clear after a player cut in 1 game (3%), after 2+ alive at once in none.

#### Press-length turning (2026-12-01)

Built from the human's decisions of 2026-12-01: holding a key longer turns sharper, beside tapping, with every choice a setting in the new "Player turning by holding" group.
- `turnBoostMethod`: tapping (the default, so earlier settings and the trials are unchanged), holding, or both.
- Each arrow key has a hold progress from 0 to 1. While held it grows by elapsed time / `holdSecondsToMostTurnRate`.
- The hold multiplier is `holdStartTurnRateMultiplier` + (`holdMostTurnRateMultiplier` - start) × share, where share is progress raised to an exponent: even 1, fast first 0.5, slow first 2, curve `holdRampCurve`. The progress used is the turning key's (the larger if both keys are turning, including during "turning continues after release").
- `holdAfterQuickRepress`: "starts over" sets the progress to 0 on every key down; "carries on" lets a released key's progress fall by elapsed time / `holdFallBackSeconds`, so a quick re-press continues near where it was.
- `tapAndHoldTogether` (with both): "bigger wins" takes the larger multiplier; "add up" adds the two boosts (tap + hold - 1).
- The multiplier then goes through the same turn rate smoothing as tapping did.
- The settings panel got a choice type (a drop-down menu); pasted settings accept a choice only if it is one of its options.

Checked headlessly (a Chrome page driven like the trials): with a 1 s ramp from 1× to 8×, the multiplier after 0.25 / 0.5 / 0.75 / 1 s was 2.75 / 4.5 / 6.25 / 8 (even), 4.5 / 5.95 / 7.06 / 8 (fast first), 1.44 / 2.75 / 4.94 / 8 (slow first). With "carries on" and a 0.5 s fall-back, a 0.5 s hold, 0.2 s release and re-press continued from 0.1. Games ran with holding, both / add up and both / bigger wins without page errors. The simulation bot still taps only.

#### Round 31 results: preset D with the strict ladder (10,000 games, 2,000 per skill, 1/60 s)

Lasted 30 s is now 30 seconds alive with a computer snake on the board, added up; cleared is the board emptying after 3+ computer snakes were alive at once (the human's decisions of 2026-12-01). At skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0: grew 38 / 75 / 93 / 97 / 94%, cut itself 23 / 73 / 94 / 98 / 94%, cut a computer snake 3 / 24 / 56 / 72 / 84%, lasted 30 s 0 / 2 / 17 / 32 / 40%, cleared 0 / 1 / 3 / 5 / 18%. Every step rises with skill up to 1.0 except grew and cut itself, which are near their ceiling from 0.6. The human's 37 recorded games (at the prototype defaults, not D) on the same measures: lasted 30 s 27%, cleared 0%.

#### The human's games with press-length turning (recordings 2026-12-01-09-28-35)

16 games at the prototype defaults (cut share 0.1, speed gain 75) with press-length turning, the human trying its settings. The last 7, which the human called "quite fun": holding only, ramp "curve" 0.7 (a little fast first), 0.5 s to the most (8×), starting over on every press. Key presses fell from a median 199 a minute (the morning's tapping games) to 88. On the strict ladder: grew 6%, cut itself 100%, cut a computer snake 88%, lasted 30 s 19%, cleared 0%; median survival 26 s.

#### Presets C to F in the menu (2026-12-01)

Asked for by the human: the trials' presets C, D, DT, E and F are in the preset menu after the six older ones. Each sets every setting that any of the five changes (where a preset leaves one at the default, such as C's computer turn smoothing 20, the default is written out), so choosing one after another gives exactly that preset. Every other setting, such as turning by holding, stays as it is, as with the older presets. Checked headlessly: choosing D kept "turn sharper by: holding"; choosing C after D put the computer turn smoothing back to 20 and the full tapping angle to 45; moving a slider shows "(none matches)"; a game ran 10 s on F without page errors. The presets were measured with the bot tapping, not holding.

#### The human's games on preset D (recordings 2026-12-01-09-43-00)

5 games, tapping: 1 at the defaults, 4 on D. The human found D "too easy" and prefers the defaults. On D the board never had more than 2 computer snakes alive at once (most at once 0, 2, 2, 1), although the human cut itself 2 to 14 times a game, at 79 to 216 body points (mostly 90-150). With a cut share of 0.32 and a starving length of 34, a cut-off piece needs about 51 body points to live, so most of the human's self-cuts made snakes that died at birth and the board stayed nearly empty. Survival on D: 19, 74, 81 and 166 s; no clear on the strict measure (never 3+ at once).

Why the trials don't match: the bot grows to 160-270 body points before its first self-cut and so makes long, living pieces; the human cuts at about 100 and again often. The bot's ladder on D therefore describes a busier board than the human ever meets. Round 29 showed that a bot cutting itself early like the human comes much closer to the human's games at the defaults.

#### Holding is the default (2026-12-01)

From the human's decision: `turnBoostMethod` defaults to holding, `holdRampProfile` to curve, `holdRampCurve` to 0.7 and `holdSecondsToMostTurnRate` to 0.5; every other default is unchanged. The site loads the same prototype page, so it plays this way too. The bot harness sets `turnBoostMethod: "tapping"` under each job's own settings, so trials are unchanged; their results describe tapping, not the game's new default.
