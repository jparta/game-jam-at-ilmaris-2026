# Snake: technical notes

How the Snake experience is built, as it is now. The difficulty trials with a bot player are in [trials.md](trials.md). The dated log these notes were condensed from, with every earlier measurement, is in [archive/technical-log-2026-11-28-to-12-01.md](archive/technical-log-2026-11-28-to-12-01.md).

## Files

- `src/prototype.html`: the whole experience, a single self-contained page drawing on a 2D canvas, with no libraries. The site and the playtest page both load this page. The rendering approach for a final version is the human's decision; the prototype's choice does not settle it.
- `tests/`: the bot player and the trial scripts (see trials.md and TESTING.md).

## Game loop and session

- The page runs `update(elapsedSeconds)` once per animation frame and then draws. Tests call `update` directly with a fixed step and no drawing.
- A session runs from a start until the reset button or the R key. When the player dies, the computer snakes play on and the speed keeps rising.
- A reset clears the computer snakes and food, puts the speed back to the start value, and starts the player in the middle, 80 body points long, with the food already out.
- The reset button fades in 8 seconds after a session starts (as in the other experiences), or at once when the player dies. R restarts at any time.
- Keys are read from the whole window, so no click is needed first.

## Rules as implemented

Numbers in brackets are the current defaults; each is a slider in the settings panel.

- A snake's body is a list of points 4 pixels apart behind the head, drawn as a solid body 12 pixels thick with round ends. The player is black, computer snakes grey. Dead snakes fade out over 0.6 seconds.
- All snakes move continuously and wrap around the screen edges. Speed starts at (200) pixels per second and every snake gains (75) pixels per second for every minute of the session. A snake's start speed can differ (mutation); computer snakes are capped at (1000) pixels per second, so in practice not at all.
- Food: (6) items on screen with one snake, plus (2) for each additional living snake. Eaten food comes back at most one item every (0.75) seconds. Food has a radius of (6) pixels, which is also how close a head must come to eat it. Eating adds (20) body points and is the only way to grow.
- Every snake loses (3) body points per second. A snake shorter than (15) body points starves. Starving is the only way to die.
- Cuts: a head that touches a body (its own or another snake's) cuts it there. Heads touching each other, or a head touching the first 6 body points behind another head, do nothing. The snake that cuts is not harmed, and can't cut again for (0.05) seconds.
- At a cut, each piece loses a share (0.1) of its length (the head part at its tail, the new piece at its head), and that length goes to the snake that cut, like food. The head part keeps its controller. The piece behind the cut becomes a new computer snake, going straight for (0.2) seconds and unable to cut, or be cut by its other half, for (0.5) seconds.
- Before a cut, both pieces' lengths are worked out. If both would be below the starving length, the whole snake dies and nothing is cut. If only one would be, the cut happens and that piece dies at once.
- Mutation: a new computer snake takes its parent's own settings (or the panel's) and changes each of the mutating settings up or down by a random share between (0.05) and (0.1), kept within the slider's range. The mutating settings are the start speed, the computer turn rate, the slowing angle, the tapping distance, the tapping maximum and the random steering angle. Each snake's own values are in `snake.ownSettings`; `settingsForSnake(snake)` merges them over the panel's.

## Player steering

The left and right arrow keys turn at a base rate of (57.3) degrees per second. How the rate rises above the base is set by "turn sharper by" (holding, the default; tapping; or both):

- Holding: each key has a hold progress from 0 to 1, growing over (0.5) seconds while held. The turn rate multiplier goes from (1×) at the start of a hold to (8×) at full progress, along the ramp profile: even, fast first (progress^0.5), slow first (progress^2), or curve (progress^(0.7), the default). "A new press after letting go" (starts over, the default) resets the progress on every press; "carries on" lets it fall back over (0.5) seconds after release instead.
- Tapping: each tap in the last second beyond the first adds (100%) to the turn rate, up to (8×).
- Both: the larger of the two multipliers (default), or the two boosts added.
- The turn rate eases toward the wanted rate at (22) per second. A key keeps turning for (0.05) seconds after release, so quick taps turn smoothly. A checkbox (off) also eases the start and end of each key press.

## Computer steering

- A computer snake heads for the nearest food (taking wrapping into account) at (50) degrees per second, aiming off it by a random offset of up to (15) degrees that changes every (0.5) to (2) seconds and fades out within (100) pixels of the food.
- Near food it "taps" like the player: its turn rate is multiplied by 1 + (most − 1) × off-course × closeness, with the most at (6×). Off-course is full at (45) degrees off the food; closeness is 0 at (250) pixels and 1 at the food.
- Within (10) degrees of its course it turns slower. Its turning eases at (20) per second.
- After turning one way by (360) degrees it steers randomly for (0.3) seconds, which breaks endless circling around a food item.
- Computer snakes don't chase, avoid or attack the player; they only go for food.

## Settings panel (prototype only)

- Grouped settings (Speed, Player turning, Player turning by holding, Food, Length and starving, Cutting, Mutation, Computer snakes), each group opening and closing by its name. Numbers are sliders with a text box that also accepts values beyond the slider's range; true-or-false settings are checkboxes; choices are drop-down menus.
- Buttons: copy settings (JSON to the clipboard), paste settings (from the clipboard or a prompt; unknown keys and invalid values are ignored; old key names are converted), defaults, spawn computer snake (80 body points, random place in the middle 60%, random heading).
- Preset menu: six older presets that set only the starving length and the computer turn rate, and the trials' presets C, D, DT, E and F (see trials.md), which set every setting any of the five changes. Every other setting is kept. The menu shows which preset matches the current values, or "(none matches)".
- Settings survive a reset but not a reload (decided by the human). Sliders and menus give focus back to the page, so the arrow keys steer again.

## Game recorder (prototype only)

Records the exper's games, to compare with the bot. "copy game recordings" copies, and "save as file" downloads, every game since the page loaded as `{ experience, recordingFormatVersion: 1, games }`. The panel shows "games recorded: N". Kept in memory only. A game runs from a (re)start to the next; times are the game's own seconds. Per game:
- `view` [width, height] and `settings` at the start; `durationSeconds`; `playerDiedAtSeconds` (null while alive).
- `samples`: [seconds, player length in body points (null when dead), living computer snakes, food], once a second.
- `keys`: [seconds, "L" or "R", 1 down / 0 up].
- `events`: [seconds, kind]; kinds: player-ate, player-cut-by-computer, player-cut-self, player-cut-computer, player-died, no-computer-snakes (each time the board empties with the player alive), computer-spawned-by-hand.

`tests/human-ladder.py` puts a recordings file on the trials' ladder.

## Site connection and objective

- With `controls=hidden` in its address the page hides the settings panel; Ctrl+K shows or hides it. Esc sends the site `{ type: "exit" }` (see site/docs/technical.md).
- Objective, in two steps, each splash happening once ever: the first time the player's snake is as long along its body (body points × 4 px) as a third of the screen's diagonal (`SILVER_SHARE_OF_SCREEN_DIAGONAL`; about 118-147 body points on the human's screens; a small window can be under the start length of 80, so silver comes at once there), it flashes silver (168, 169, 173). After that, the first time it cuts a computer snake (including one killed whole), it flashes gold (212, 160, 23) and the page sends `{ type: "objective-complete" }`. A splash rises over 0.6 s and fades back over 1.5 s.
- Progress is stored in localStorage as `snake-objective`: `{ version: 1, completed, lengthReached, resetCount }`. Progress stored before lengthReached existed lacks it, which counts as false. When already completed, the page sends the message again on load and shows no splash. resetCount keeps the site's last progress reset number.
