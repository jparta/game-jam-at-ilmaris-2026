# Testing

How the agent tests the site and the experiences.

## Running the site locally
- Start the local server with the "jam-site" configuration in .claude/launch.json (port 5173). The selection page is at http://localhost:5173/site/src/index.html.
- Add `?unlock-all` to the selection page's address to unlock every square.
- Add `?reset-progress` to reset all progress (the site raises its reset number; each experience clears its own progress the next time the site opens it) before testing the unlock path.
- Ctrl+K on the selection page shows a playtesting panel with "reset progress" and "unlock all" buttons.
- In the site, each experience's settings panel starts hidden; Ctrl+K inside the experience shows it.

## Fresh copies and settings
- The selection page loads a fresh copy of an experience every time one is opened. A page opened directly can be a cached older copy: reload it with Ctrl+Shift+R.
- The prototypes' settings reset on every reload, so a test starts from the defaults unless settings were pasted.

## Testing an experience inside the selection page
An opened experience runs inside a frame (an iframe) within the selection page. A test script normally reaches only the outer page. Because the frame and the page come from the same site, a script on the selection page can still reach into the frame, read the experience's state and call its functions:

```js
const experienceWindow = document.querySelector("iframe").contentWindow;
experienceWindow.eval("snakes.length");
```

## Fast simulation
To see how an experience behaves over time, run it faster than real time instead of watching it:
1. Stop the page's own drawing loop: `window.requestAnimationFrame = () => 0`.
2. Call the experience's own `update(1/60)` in a loop, once per simulated frame (60 per simulated second).
3. Read the state afterwards.

The browser pane's size can change between turns, which changes the play area. For results that should be comparable, set the experience's play-area size (for example `viewWidth` and `viewHeight` in Snake) inside the test itself, before every update.

A long run blocks the page and can time out the tool call. Run it as an async loop that yields between batches (a MessageChannel message, which isn't slowed down like timers in a background tab), store the results on `window`, and read them in later calls.

Timing that an experience measures with the real clock (for example, how long ago a key was released) does not move forward in the fast loop. Set such values by hand in the test.

Sixty one-minute Snake games run in about 12 seconds. A larger time step runs faster, but changes the results a little. In Snake (2026-11-29; 300 games of 40 s with 6 computer snakes per step size, compared with 1/60 s by Welch's t-test):

| Step | Speed | Food per snake-minute | Cuts per game | Living snakes | Survival of starting snakes |
|---|---|---|---|---|---|
| 1/120 s | 0.5× | −1.0% (p 0.09) | +1.5% (p 0.02) | +0.5% (p 0.48) | −0.8% (p 0.73) |
| 1/30 s | 2× | +0.8% (p 0.22) | −0.3% (p 0.71) | −2.0% (p 0.003) | +2.4% (p 0.33) |
| 1/20 s | 3× | +1.6% (p 0.009) | +0.2% (p 0.77) | −0.9% (p 0.17) | +7.4% (p 0.002) |
| 1/10 s | 6× | −13.5% | −8.8% | −14.2% | +28% |

Use 1/30 s for absolute numbers (within about 2% of 1/60 s). 1/20 s is fine for comparing groups within the same games (for example mutants against normal snakes), where a shift affects both groups alike; check a close finding again at 1/60 s. Never 1/10 s. The real game never takes a step longer than 1/20 s.

## Seeing movement in a still image: trails
To see how things move without recording video, draw a trail behind each moving thing and take a screenshot:
1. Every 50 milliseconds, store each moving thing's position.
2. Wrap the page's draw function so that, after drawing, it also draws each stored path as a thin line, one color per role (for example red for leaders, blue for followers).
3. Let it run, then take a screenshot.

Zigzags, sharp corners and smooth curves show up in the trails.

## Numbers are not enough for how things look
A numeric log can be correct and still miss how something looks; for example, a sudden sharp turn. When the question is how something looks or feels, check it visually too: trails, or screenshots taken a short time apart.

## Snake bot trials
experiences/snake/tests/ holds a bot player and a parallel runner, for difficulty trials:
- bot-harness.js: injected into the Snake prototype page. It replaces the page's clock with a simulated one, runs the game in fast simulation, and plays with the arrow keys through the page's own key handlers. `playBotGame(skill, settingsOverride, options)` plays one game and returns survival, whether the field got back to zero computer snakes with the player alive, and counts. Skill (0 to 1) sets reaction time, tap speed, look-ahead, aim error and how often it hunts computer snakes (see the file).
- run-trials.mjs: `node run-trials.mjs jobs.json results.jsonl [workers]` runs jobs (`[{ id, skill, settings, games }]`) in that many headless Chrome pages at once (use 12 on this 16-thread machine: 14 took about 85% of the CPU and made other apps, such as the Claude desktop app's dictation, stop working properly; the human asked on 2026-12-01 for total CPU use to stay under 80%). The local server must be running.
- analyze-trials.py: `python analyze-trials.py results.jsonl` compares every configuration with the baseline at each skill, with p-values. Job ids must be "<configuration> | skill <s>".
- search-presets.py: `python search-presets.py jobs <stage> jobs.json [candidates.json]` writes jobs for the preset search; `python search-presets.py score results.jsonl [top] [candidates-out.json]` places every game on the human's ladder (grew, cut itself, cut a computer snake, lasted 30 s after the first computer snake, cleared the board alive) and ranks settings by how evenly the steps spread over skills.
- ladder-table.py: `python ladder-table.py results.jsonl` prints, for every job group (the id without its skill) and skill, the share of games reaching each step of the human's ladder (lasted 30 s and cleared by the strict measures in trials.md) and the mean survival.
- human-ladder.py: `python -I human-ladder.py recordings.json` puts recorded games from the prototype on the same ladder, with survival, the first computer snake and key presses per minute.
- Bot switches: `options.botOverrides` sets any of the bot's traits for a test, including the hypothesis switches listed at the top of bot-harness.js (for example `{ lengthCap: 200, lengthCapHunts: false }`). Use them to test what a skill does: one behaviour changed, everything else the same.
Start a long run in a terminal tab so its progress shows there. The runner refuses a results file that already has content, so earlier results are never overwritten or mixed: give every run a new file name. Never delete a partial results file: a stopped run's games are still usable.

Lessons from the trials (2026-11-30):
- The bot must be checked against the human's recorded games before its results are trusted (food eaten, computer snakes cut, times cut, survival after the first computer snake). An early bot that ate half as much as the human made the computer snakes look harder than they are.
- The bot shouldn't use knowledge a person doesn't have (exact lengths and thresholds, the far side of the wraparound at low skill). Advanced behaviours are faded in at the top of the skill range, as shares of decisions.
- Identical batches have differed by about 5 points in the share that clears the board, more than chance explains. Compare with a baseline run in the same batch, not with an earlier run, and trust an effect only with its p-value and a large number of games (300 per row or more). When many effects are compared at once, some look real by chance: correct for the number of comparisons.
- A result at the top of the skill range can be a bot artifact (at skill 1.25 the bot oversteered and starved); check what ends the games before reading it as a property of the game.
- What the trials measure and have found is in experiences/snake/docs/trials.md; every round in full is in experiences/snake/docs/archive/.
