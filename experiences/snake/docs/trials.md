# Snake: difficulty trials with a bot player

A supplement to technical.md: what the bot trials are, how they measure, and what they have found so far, as it stands on 2026-12-01. How to run them is in TESTING.md ("Snake bot trials"). Every round in full, with its numbers, is in [archive/technical-log-2026-11-28-to-12-01.md](archive/technical-log-2026-11-28-to-12-01.md) (rounds 1 to 31).

## Goal

Decided by the human: settings and presets under which getting better pays off, along the human's ladder of five steps.

## The ladder

Each game is checked for each step (decided by the human; the last two made strict on 2026-12-01):

1. Grew: reached 160 body points (twice the starting length).
2. Cut itself.
3. Cut a computer snake.
4. Lasted 30 s: 30 seconds alive with at least one computer snake on the board, added up ("we don't want to punish fast clears").
5. Cleared: the board emptied of computer snakes, with the player alive, after three or more were alive at the same moment.

The earlier measures for steps 4 and 5 (30 s after the first computer snake appeared; the board emptying at all) mostly counted the first computer snake starving soon after birth, and made clearing look flat at 55-68% from skill 0.6 up. Results before round 31 use those measures.

## The bot

`tests/bot-harness.js`, injected into the prototype page. It replaces the page's clock with a simulated one and plays through the page's own key handlers, at a 1/60 s step (1/20 s gave different results; 1/30 s gives the same comparisons with levels a few points apart). It always taps: it has no model of holding, so the harness sets `turnBoostMethod: "tapping"` unless a job sets it.

Skill (0 to 1) sets, linearly:
- seconds between decisions 0.45 to 0.10 (each ±30%)
- seconds between quick taps 0.28 to 0.12 (each tap held 66 ms, the human's median; gaps and holds ×0.7 to 1.4 at random)
- look-ahead 50 to 260 px, aim error ±30° to ±3°
- chance that a decision hunts a computer snake instead of food: equal to the skill

Advanced behaviours, faded in at the top as shares of decisions: preferring targets near the middle (from 0), skipping food a computer snake reaches first (from 0.4), not hunting when short (from 0.5), hunting the shortest computer snake (from 0.6), defending by cutting a threatening snake behind its head (from 0.7, up to 0.9), seeing across the wraparound (from 0.7). The bot avoids only its own body. Which behaviours count as human is the human's judgement.

The harness reports per game: survival and what ended it, the ladder counts, the first computer snake's time, every clear (`clears`: when, the most computer snakes alive at once since the board was last empty, the player's cuts so far), `secondsWithComputers`, `computerSnakesCreated` and `computerSnakesBornStarving` (too short at birth, so never counted as alive), the length at the first self-cut, and the computer snakes' food and self-cuts. Every count of computer snakes "at once" is the most alive at the same moment.

`options.botOverrides` changes any trait for a test, including the hypothesis switches at the top of the file; `options.settingSwitches` gives game settings random on/off values per game. `shedWhenEmptyAbove: 100` makes the bot cut itself as soon as it is longer than 100 body points with no computer snakes, the human's style.

## Presets

All are in the prototype's preset menu. Each builds on the one before; every value not listed is the default.

- Round 8 (300 random configurations) and round 9 (a local search) gave R9: starving 34, computer turn rate 58.2, computer offset 25.6, tapping distance 153, tapping maximum 6.71, slowing within 10.9, extra food per snake 3.56, 8 food on screen, 18 per food, shrinking 2.64, grace 1.69 s, speed gain 45.8.
- C: R9 with food radius 9, share lost at a cut 0.32, starting speed 230.
- D: C with computer turn smoothing 3 and full tapping only at 135° off the food.
- DT: D with turning continuing 0.12 s after release.
- E: DT with food radius 11 and 10 food on screen.
- F: DT with starting speed 260 and speed gain 80.

Preset D on the strict ladder (round 31, 2,000 games per skill, bot growing first):

| Skill | Grew | Cut itself | Cut a computer | Lasted 30 s | Cleared |
|---|---|---|---|---|---|
| 0.2 | 38% | 23% | 3% | 0% | 0% |
| 0.4 | 75% | 73% | 24% | 2% | 1% |
| 0.6 | 93% | 94% | 56% | 17% | 3% |
| 0.8 | 97% | 98% | 72% | 32% | 5% |
| 1.0 | 94% | 94% | 84% | 40% | 18% |

Clearing after three or more at once, for every preset (round 30, 1,000 games per skill, at skills 0.2 / 0.4 / 0.6 / 0.8 / 1.0): C 0 / 1 / 1 / 5 / 12%, D 0 / 1 / 2 / 4 / 19%, DT 0 / 0 / 1 / 3 / 8%, E 1 / 1 / 3 / 5 / 13%, F 1 / 1 / 1 / 3 / 8%. The defaults have not been run on the strict ladder yet.

The human played D (4 games) and found it too easy, with computer snakes "so dumb", and chose the defaults with turning by holding (2026-12-01).

## Findings that still hold

- Bigger food, more food and turning that continues after release lift weak players strongly; they change little from skill 0.6 up.
- Gentler computer snake turning (smoothing 3) and computer snakes tapping fully only far off course make the later steps rise with skill instead of flattening.
- At the defaults the better bot eats more, grows longer and is cut more; a long body is a bigger target, and every cut of the player makes another computer snake.
- With the cut share at 0.32 and starving at 34 (presets C to F), a piece cut from a snake of about 100 body points is too short to live, so cutting early makes snakes that die at birth.
- No single bot trait explains the small dip in clearing at skill 0.8 seen in most presets (rounds 26-27).

## Where the bot and the human differ

- The human cuts itself early and often, at about 90-150 body points (median 97 at the defaults), so the first computer snake comes at about 9 s. The bot grows to 160-270 body points first and meets the first computer snake at about 50 s, when it is faster and longer. A bot cutting itself above 100 (round 29) comes much closer to the human's games at the defaults.
- So the bot's ladder for a preset describes a busier board than the human meets. On D the human never had more than 2 computer snakes at once, while the bot at skill 1.0 often has 3 or more.
- The human's tapping (median 199 presses a minute, about the bot's skill 0.76) tired the hand; with holding, 88 presses a minute. The bot has no model of holding.
- The human's games so far on the strict ladder: at the defaults with tapping (37 games) lasted 30 s 27%, cleared 0%; with holding (16 games) lasted 30 s 19%, cleared 0%. A later set at the defaults with holding (19 games, 2026-12-02, 1468 × 983): cut a computer 95%, lasted 30 s 42%, cleared 5%, reached the silver length (147 body points) in 3, and 13 of the 19 deaths came at the moment a computer snake cut the player, the other 6 by starving.

Open next steps, not started: fitting the bot's self-cutting to the human's recordings, giving the bot a model of holding, and running the defaults on the strict ladder.
