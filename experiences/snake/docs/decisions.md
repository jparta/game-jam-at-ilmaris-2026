# Decisions

## 2026-11-28

- **Top-level description.** Decided by the human: see description.md.
- **Steering.** Decided by the human: the agent offers four options to choose from.
- **Looks.** Decided by the human: the agent offers a few looks that are very different from each other.
- **Edges and growth.** Decided by the human: the snake wraps around the edges. It grows only by eating food, and shrinks when it does not eat. The human expects an emerging mechanic: grow enough that a forced self-intersection does not leave pieces too short to live, and where you self-intersect decides whether you survive.
- **Splitting and dying.** Decided by the human: the head part stays with the player. Computer snakes split too. A snake that is too short after a split dies. A snake dies when it hits another snake.

## 2026-11-28 (third round)

- **Look.** Decided by the human: solid with round ends, without tapering.
- **Steering.** Decided by the human: hold to turn; quick taps decrease the turning radius, relative to the tapping speed; turning stays smooth when tapping.
- **Computer snakes circling food.** Decided by the human: when a computer snake has steered in the same direction for a whole round, its turning radius decreases by 10%, smoothly.
- **Numbers.** Decided by the human: the food, shrinking, minimum length and speed values sound about right.

## 2026-11-28 (fourth round)

- **Dying.** Decided by the human: the only way to die is to starve (not eating fast enough). The agent implemented hitting another snake as cutting it, the same as hitting oneself, and kept cut pieces shorter than the minimum length dying at once as starving; both are asked about.
- **Computer snakes circling food.** Decided by the human: 250 ms of random steering instead of tightening the turn.
- **Sliders.** Decided by the human: steering is too aggressive and there is too little food; sliders for the numbers, with a button that copies the settings.
- **Settings text boxes.** Decided by the human: the value next to each slider is a text box.
- **Pasting and keeping settings.** Decided by the human: settings can be pasted, and they don't reset when the experience resets. The agent keeps them in localStorage, so they survive page reloads too.

## 2026-11-28 (fifth round)

- **Tuned settings.** Decided by the human: the pasted settings are the new defaults.
- **Restart.** Decided by the human: the game resets completely when the player dies.
- **Food.** Decided by the human: more snakes, more food. The agent made it 8 with one snake plus 4 per additional snake, both sliders.
- **Speed.** Decided by the human: the snakes speed up for the whole duration of each session. The agent made it linear, 15 pixels per second faster every minute, a slider.

## 2026-11-28 (sixth round)

- **Reset button.** Decided by the human: every experience has the reset button, with the same fade.
- **Cutting and starving.** Decided by the human: as built. A head touching another snake's body cuts that snake; a piece shorter than the starving length dies at once, counted as starving.
- **Tuned settings, second time.** Decided by the human: the settings pasted on 2026-11-29 are the new defaults (start speed 300 px/s, speed gain 200 px/s per minute, 11 food plus 8 per additional snake, 44 points per food, shrinking 5 per second, turn rate 0.7 with +66% per quick tap up to ×4, turning continues 0.32 s after release).
- **No storing settings in the browser.** Decided by the human: a reload resets the settings.
- **Back to the previous settings.** Decided by the human: the settings from 2026-11-28 are more reasonable; the 2026-11-29 ones are reverted.
- **Tuned settings, third time.** Decided by the human: the settings pasted later on 2026-11-29 are the defaults.
- **Food size slider.** Decided by the human: a slider for the food's size.
- **Tuned settings, fourth time.** Decided by the human: 5 food plus 5 per additional snake, speed gain 100 px/s per minute, 30 points per food; the rest as before.

## 2026-11-30

- **Tuned settings.** Decided by the human: the pasted settings are the defaults (turn rate 1.5, +100% per tap up to ×8, turning continues 0.05 s, food radius 8, 6 food plus 3 per additional snake).
- **Tuned settings again.** Decided by the human: turn rate 1, smoothing 22, 50 points per food, shrinking 7 per second.
- **Food spawn rate.** Decided by the human: limit how fast food spawns. The agent made eaten food come back at most one item per second, a slider.
- **Tuned settings again.** Decided by the human: food back every 0.5 s at most, 4 extra food per additional snake, shrinking 4 per second, computer random steering 0.5 s.
- **Mass at a cut.** Decided by the human: the pieces from a split lose 10% of their length, the head part at its tail and the new snake at its head; that length is added to the snake that cut.
- **New snake's heading.** Decided by the human: the new snake starts with the heading of the segment that became its head. It already did; it then turned toward food right away. The agent added a short straight run (0.5 s, a slider) before it steers.
- **Abrupt turn after a cut.** Reported by the human: still abrupt after the straight run. The agent recorded frames, found the snake bending at full turn rate the moment the straight run ended, and made computer turns ease in (smoothing 3 per second, a slider).
- **2026-11-29 — After the player dies.** Decided by the human: the game keeps playing after the player dies, and the reset button fades in. This replaces the earlier "Restart" decision (the game reset completely 1.5 seconds after the player died).
- **2026-11-29 — Computer snakes tap near food.** Decided by the human: computer snakes can raise their turn rate like the player's tapping, more the further they point away from the food and the closer they are to it. The human tunes the parameters. New defaults pasted by the human: food spawns at most one per second, 3 extra food per additional snake, starving below 30 body points.
- **2026-11-29 — Computer snakes' random offset.** Decided by the human: the random offset from the food is too large and should be smaller. The agent made it a slider, default ±20 degrees (was ±46), for the human to tune.
- **2026-11-29 — Easing single key presses.** Asked for by the human: an on/off setting for whether the player's turning eases at the start and end of a single key press, so the human can compare. Off by default (the earlier behavior). The human is trying different turn smoothing rates for the computer snakes.
- **2026-11-29 — Settings in groups.** Asked for by the human: the settings in categories that open and close, so they're easier to find. The agent chose the groups. New defaults pasted by the human: computer random offset ±10 degrees, computer turn smoothing 20 per second.
- **2026-11-29 — Too short to cut.** Decided by the human: if the snakes after a cut wouldn't be long enough, the snake is killed outright without cutting. The agent applies it when either piece would be too short, and the cutter gains nothing then.
- **2026-11-29 — Too short to cut, corrected.** Decided by the human: the snake is killed outright only when both pieces would be too short. If only one would be, the cut happens and that piece dies, as before.
- **2026-11-29 — Mutation (planned, not built yet).** Decided by the human: a snake made by a cut mutates each setting by 5 to 25 percent, starting from its parent snake's values. Speed becomes individual and mutates. Everything that mutates is shown in the settings. Settings where one direction is simply better for the snake don't mutate (the human named the random offset and the turn smoothing). The human asked for every behavior-affecting setting to be tested; the hidden values became settings for that (agent's choice).
- **2026-11-29 — Which settings mutate.** Decided by the human: start with the settings that have a big effect when off their best value, and see how the snakes fare. The agent picked them from the test: start speed, computer turn rate, the slowing angle near the course, tapping distance, tapping maximum, and how much turning one way starts random steering. The mutation range (5% to 25%) is a pair of settings. A mutated value stays within its slider's range (agent's choice).
- **2026-11-30 — Two-step objective.** Decided by the human: a silver splash when the diagonal length is reached, then the gold splash (and the unlock) when the player cuts the first computer snake, so the exper sees progress and that there is more to do. Each splash happens once. The agent counts the cut only after the silver step, and counts a computer snake killed whole by the player's cut (both pieces too short) as a cut.
- **2026-11-30 — Game recorder.** Asked for by the human: record the human's own games, to calibrate a bot player for difficulty trials. The agent chose what is recorded (see technical.md) and kept it in memory only, with a copy button.
- **2026-11-30 — Recording counter.** Asked for by the human: show how many games have been recorded.
- **2026-11-30 — Reset button fades out faster.** Decided by the human: the reset button's fade-out is half as long (1.5 s), in every experience. The agent kept the 3 s fade-in.
- **2026-11-30 — Angles in degrees.** Decided by the human: angle settings use one unit; the agent chose degrees everywhere, turn rates in degrees per second.
- **2026-11-30 — Spawning and a speed cap.** Asked for by the human: a way to spawn a computer snake, and a way to adjust the computer snakes' top speed (there was none: speed only grows). The agent added a panel button and a cap setting.
- **2026-11-30 — Presets from the trials.** Asked for by the human: the settings found in the difficulty trials as presets in the settings panel. The agent added all six grid rows (the defaults included), each setting only the starving length and the computer turn rate.
- **2026-11-30 — Skill hypotheses.** Decided by the human: a hypothesis is a behaviour a person could plausibly do, built into the bot as an on/off switch, with a prediction written before the run of which measures move and which way. The human judges which behaviours are human.
- **2026-11-30 — Testing switches together.** Decided by the human: the switches are tested together in one big run (100,000 games or more, 30 minutes or more is fine), every game with its own mix of switches, so each switch and each pair of switches is measured. All 20 proposed hypotheses are tested. After the run: a table of effects with p-values; the human marks which helpful behaviours are human; those fade into the top of the bot; the bot is checked against the human's recordings again; then the next round of hypotheses or the preset search. The threshold for trusting a result is still open (the human asked for the method in more detail).
- **2026-11-30 — Every significant finding counts.** Decided by the human: an effect that passes the significance test (p-values with the Holm correction for the number of effects, family level 0.01, the agent's proposal) counts however small it is; there is no minimum size.
- **2026-11-30 — Overnight rounds.** Asked for by the human: until 9 am, the agent analyses each run and designs the next, taking earlier results into account and coming up with new hypotheses. The agent doesn't change the bot's built-in skills overnight (the human judges which behaviours are human).
- **2026-12-01 — No limits on what the trials try.** Decided by the human: the agent isn't limited in which parameters (bot behaviours or game settings) it tries or what kinds of hypotheses it pursues, and checks from time to time that it isn't stuck in a rut.
- **2026-12-01 — Food every 0.75 s.** From the human's play-testing: with food spawning at most every 0.75 s and the other deployed settings, the computer snakes eat enough but not too much. The agent made 0.75 s the default (the slider's step became 0.05 s so it can show 0.75) and uses it in the trials from round 6 on.
- **2026-12-01 — What counts as clearing the board.** Decided by the human: the ladder's "clear the board" step counts only a clear that comes after three or more computer snakes were alive at the same moment. The earlier measure (any time the board empties) was mostly the first computer snake starving on its own soon after birth.
- **2026-12-01 — Press-length turning.** Decided by the human: turning sharper the longer the button is held is added as an input method beside tapping, and the settings let the player choose tapping, press-length turning, or both. Its exact behaviour (starting and highest turn rate, how fast it grows, what happens on a quick re-press, whether computer snakes and the bot use it) is not decided yet.
- **2026-12-01 — Press-length turning numbers as sliders.** Decided by the human: the starting turn rate, the highest turn rate and the time a hold takes to reach it are sliders, tuned by feel, and there is also a setting for the ramp profile (which profiles is asked). Also decided: "lasted 30 s after the first computer snake" is to be counted strictly (which version is asked).
- **2026-12-01 — Strict "lasted 30 s".** Decided by the human: the ladder step counts 30 seconds alive while at least one computer snake is on the board, added up (the seconds need not be in one go), "we don't want to punish fast clears".
- **2026-12-01 — Press-length turning choices as settings.** Decided by the human ("all as settings, I'll try them"): the ramp profile (even, fast first, slow first, or a curve slider), what a quick re-press does (start over, or carry on from where it was and fall back over time), and how tapping and holding combine when both are on (add up, or the bigger wins) are all settings. Whether the simulation bot gets this input was in the same question; the agent reads the answer as not asked for yet and leaves the bot on tapping.
- **2026-12-01 — Defaults with press-length turning.** Decided by the human: the game stays at the prototype defaults for now (preset D felt too easy, and the computer snakes in it "so dumb"), but turns sharper by how long a key is held instead of by tapping. The agent set the hold values to those of the human's games they called "quite fun": curve 0.7, 0.5 s to the most (8×), starting over on each press. The trial bot keeps tapping, since it has no model of holding.
- **2026-12-01 — Tidier docs.** Decided by the human: technical.md was too long. It now describes only how the experience is built as it is now; the trials have their own current-state summary in trials.md; the old technical.md, with every round of the trials, moved unchanged to docs/archive/ (the agent chose the folder). AGENTS.md now allows supplementary files (such as summaries of testing) and an archive/ folder for logs and raw files.
- **2026-12-01 — Silver at a third of the diagonal.** Decided by the human: the objective's first step (silver) needs the player's snake as long as a third of the screen's diagonal instead of the whole diagonal, which took 353-442 body points on the human's screens against their longest snake of 217. A third is about 118-147 body points there.
