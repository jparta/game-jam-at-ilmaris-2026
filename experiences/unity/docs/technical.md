# Unity: technical notes

## Prototype (updated 2026-11-28, fourth round)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

Positions are in CSS pixels. Distances are fractions of the canvas diagonal, so they scale with the window. Dots stay at least 3% of the diagonal away from the edges, except leaders leaving the screen.

### Scenarios

A random scenario is picked on page load; the reset button picks a different one at random. Each scenario says how many dots it needs before it starts, whether more dots can be added after that, and which role each dot gets, in the order the dots were added. One move starts every "seconds between moves" (1 second by default).

Shared rules. Every number is a slider, separately for each scenario. The defaults are the values the human tuned and pasted on 2026-11-28; the numbers below are the round-four starting values, for reference:
- A leader's move (one leader, and ducks): a random length between 10% and 20% of the diagonal. The direction is away from the center of its followers (the opposite of the direction toward that center), offset by a random angle between -15° and +15°. If no direction in that range keeps the dot on screen, the leader heads for the middle.
- Ducks only: the leader moves away from a point between its followers' center and the nearest point on the nearest screen edge, weighted by nearness (1 / distance), so a far wall barely counts and the followers right behind count most. A "wall weight" slider (default 1) scales the wall's share. The leader keeps a heading and turns toward the escape direction by at most 20° per move (a slider), so it curves instead of zigzagging. If the wanted direction would leave the screen, it takes the nearest direction that doesn't (in 10° steps), so it slides along the wall; only if none fits does it head for the middle. Within 15% of the diagonal from a corner (a slider), the ducklings count less, linearly down to nothing at the corner, so the walls lead the leader out. Compared over 30 seconds in headless Chrome with 6 dots: before, the leader spent 23% of the time near a corner and covered 177 px a second; after, 12% and 275 px a second, and its path is a smooth curve with loops where it turns around. Until 2026-11-28 the point was the plain midpoint, which made the leader jitter in place far from any wall. In a 20-second headless test with weighting, the leader crossed the screen from corner to corner with the queue behind it, zigzagging along the way, and lingered in the corners for a while, where two walls are both near.
- A follower's move: it closes a random share, between 15% and 25%, of the distance to its target, with a random direction error of up to 45° either way. A follower within 3% of the diagonal of its target doesn't move.
- Followers that aren't in a queue: in every cycle, each leader moves once and each follower moves its set number of times (2 by default). The leaders move first, in random order, then the followers, in random order (2026-11-30). Before that, the whole cycle was shuffled together, so between two leader moves one follower could move twice and the other not at all, which looked uneven even at one move per follower. A follower already within the arrival distance still skips its turn.

| Name | Dots to start | More dots later | Roles in adding order | Cycle of moves |
|---|---|---|---|---|
| leaderAndTwoFollowers | 3 | no | leader, follower, follower | 1 leader move, then 2 moves per follower in random order; followers aim at the leader |
| twoLeadersTwoFollowers | 4, placed by the scenario | no | leader, leader, follower, follower | 1 move per leader in random order, then 2 per follower in random order; the first leader to move in a cycle moves freely, the second onto the separation circle; followers aim at the leaders' positions averaged with weights 1 / distance² |
| ducks | 3 | yes, each joins the end of the queue | leader, then followers | the leader moves; then each follower in queue order moves toward the dot ahead of it |

Two leaders:
- The exper doesn't place the dots. When the scenario starts, the four dots are the corners of a rectangle in the middle of the screen, turned to a random direction: the two leaders at one end, the two followers at the other. Sliders set the rectangle's length (leaders to followers, default 5% of the diagonal) and width (default 3%). The scenario starts moving at once, and left clicks only switch the easing.
- Each leader keeps a heading. At the start, both leaders get the same heading: away from the followers' center, as seen from the point between the leaders. (Until 2026-11-28 the headings started pointing away from each other, which made the leaders split up.) On every move, the heading changes by a random amount of up to 10% of a full turn (36°) either way.
- The first leader to move goes along its new heading. If that would take it too close to an edge, other headings within the same range are tried; if none fits, it heads for the middle.
- The second leader to move would go along its own new heading; the point it would land on is pulled onto the circle around the first leader whose radius is the separation (the nearest point of that circle). Headings within the range are tried until that point is on screen; if none is, it takes the point of the circle nearest the middle of the screen. It remembers the heading it aimed along, not the direction after the pull onto the circle: the pull is sideways, and remembering it made the two headings drift apart.
- The separation starts at 5% of the diagonal and grows by 1% of the diagonal with every leader move. When it reaches 50%, the leaders stop following these rules: both head for the same edge, the one nearest the point between them when leaving starts, a leader move at a time, and leave the screen. From then on, the followers are no longer kept on screen, so they follow the leaders out. In a headless test, all four dots were off screen after 60 seconds.
- Not tested yet: how the heading rule behaves in corners over long runs. In the screenshots so far, the pull onto the separation circle can make the second leader jump far when the first one moved far.

Weighting by 1 / distance² makes the nearer leader count much more, so as the leaders drift apart, each follower ends up following one of them.

### Controls

- Left click adds dots while the scenario takes them. Once it is full, a left click switches to the next easing curve (easeOutQuad, easeInOutCubic, easeOutExpo, easeOutBack, easeOutElastic, easeOutBounce). In ducks, every left click adds a dot, so the curve can't be changed there.
- Vertical scroll changes the move duration, from 0.1 to 1 second in steps of 0.05. A move never lasts longer than the time between moves.
- The reset button in the top-right corner fades in 8 seconds after the scenario starts. It clears the dots and picks a different scenario.
- Prototype-only: the scenario selector, a readout, and the settings panel.

Prototype-only settings panel: a slider for each tunable number with a text box next to it (typing a value and pressing Enter or leaving the box applies it, also beyond the slider's range), a "copy settings" button that copies the current values as JSON to the clipboard (so the human can paste them back to the agent), a "paste settings" button that applies such JSON from the clipboard (or from a prompt, if the browser doesn't allow reading the clipboard; unknown keys are ignored, and in Unity the scenario named in the JSON is shown), and a "defaults" button. Settings are kept in the browser's localStorage, so they survive the reset button and page reloads; "defaults" replaces the stored values. Each prototype has its own copy of the panel code, to keep each prototype a single self-contained file; the panel isn't meant for the final experience.

Moves still running when the next move starts snap to their end first.

A turn that can't move anything (a follower already within its arrival distance) is skipped at once, and the next turn is taken in the same moment, so there's no pause; at most 100 turns are tried at once, so a scenario where nobody can move doesn't loop forever.

Ducks: instead of seconds between moves, ducks have seconds per cycle (the leader's move plus one move per duck); the time between moves is that divided by the number of dots, so adding ducks doesn't slow the leader down. The default, 0.12 seconds per cycle, matches the human's tuned 0.02 seconds per move with 6 dots. Tested: 25 moves a second with 3 dots and 50 with 6.

## Earlier: formulas (first round, replaced)

Six formulas that multiplied a dot's coordinates by its distances to other dots. With raw distances, the dots either collapse into the center or fly off the screen, depending on whether they start closer together or farther apart than about half the window's shorter side. Dividing the distances by the mean distance between all dots, and folding the result back with sine or mirroring, kept every simulated run moving and on screen, but the movement looked too random. The code is in git history (commit a3c79b0).

## Site connection and objective

Site connection (2026-11-30): the page hides its settings panel when its address has `controls=hidden`, shows or hides it with Ctrl+K, and sends the site `{ type: "exit" }` on Esc (see site/docs/technical.md). Objective: each scenario is recorded when its dots start moving (the two-leader scenario starts at once, so it counts as soon as it is picked). At min(3, number of scenarios) different scenarios, the dots flash gold, fading back to black over 1.5 s, and the page sends `{ type: "objective-complete" }`. Stored in localStorage as `unity-objective`: `{ version: 1, completed, scenarios }`; when already completed, the page sends the message again on load.

## Two leaders: turning away from edges (2026-11-30)

Before each leader's move, its heading turns toward the inside of the screen when it is within "leaders turn away from edges within" (of the diagonal) of an edge. The turn is at most "leaders' turn away from an edge" degrees per move, scaled by nearness: none at the avoidance distance, the whole turn at the edge. The inside direction sums the pushes from every edge within the distance, so in a corner it points out of the corner. Starting values 0.2 and 20°, untuned. In a fast test (20 runs of 600 moves, no leaving), the share of leader positions within 0.08 diagonals of an edge was 25% with avoidance off, 9% at 0.2 and 1% at 0.3.

## Followers push each other (2026-11-30)

In both scenarios with free followers, a follower's move end is moved away from every other follower within "followers push each other within" (of the diagonal), by "followers' push" x (that distance - their distance). A follower within the arrival distance doesn't move toward its target, but still moves by the push when another follower is that close. Starting values 0.04 and 0.5, untuned. Followers move once per cycle by default now (decided by the human). In a fast test of one leader and two followers on a 1280 x 800 view (30 runs of 400 moves), the followers' centers were closer than a dot's width after 9% of moves with no push, and after none at 0.02, 0.04 or 0.08; their average gap was 38, 43, 64 and 115 px.

"Close to an edge" in the edge avoidance test above means a leader within 0.08 of the diagonal of the nearest edge, checked after every move. That test ran in a 431 x 359 view (the browser pane at the time), not a typical screen.

## Changes on 2026-11-30 (later)

Settings panel: the settings are in categories that open and close (Timing, Leader, Edges, Followers, Two leaders), as in Snake; open categories stay open when the panel is rebuilt. Copy and paste were already there.

Two leaders as a pair: at the start of the leaders' turn (the first leader move of a cycle), one direction is chosen for both: the shared heading, turned away from nearby edges, changed at random within the heading change. The point between the leaders moves along it by one leader move; the new places are on the line through that point at right angles to the direction, the separation apart, and each leader takes the place nearer to it (so they don't swap sides). It tries up to 40 random directions until both places are on screen; otherwise the pair heads for the middle. The separation grows once per leaders' turn (it grew once per leader move before, twice per cycle). The readout shows the separation, the exit threshold and how far along it is. With the human's values (start 0.01, growth 0.01, exit 0.06), the leaders leave after their fifth turn: in a test, after 17 moves, about 13 seconds. The old second-leader rule (pulled onto a circle around the first) is removed.

Edges, every scenario: the turn away from edges (headingTurnedAwayFromEdges) now applies to every leader. One leader: the direction away from the followers is turned; ducks: the wanted direction after the turn limit is turned. In a corner, the leader's move is multiplied by 1 + (corner multiplier - 1) x cornered, where cornered is the smaller of the side-edge and top-or-bottom-edge nearness (0 at the avoidance distance, 1 at the edge). Starting values, untuned: one leader 0.2 / 90° / x3, ducks 0.15 / 30° / x2, two leaders 0.2 / 20° / x1. In a fast test on a 1280 x 800 view (30 runs of 500 moves; "near an edge" = within 0.08 of the diagonal, "in a corner" = near a side edge and a top or bottom edge at once): one leader went from 69% near an edge and 6.4% in a corner (avoidance off) to 28% and 0.9%; ducks from 20% and 6.9% to 14% and 2.4%; two leaders (growing very slowly, to stay on screen) 14% and 0.6%.

Timing random walk (one leader and two followers): before every move, the seconds between moves (0.25 to 0.75) and the seconds a move takes (0.4 to 1.0) each step up or down, at even odds, by 10% of their range, clipped to the range; they start at random within it. Since a move can take longer than the time between moves, several dots can move at once; a dot that gets a new move while still moving starts it from where it is (before, every running move snapped to its end when the next one started). The other scenarios keep a fixed move time of 0.8 s, never longer than the time between moves.

Input: the left and right arrows step through the easing curves (the left click no longer does); the scroll no longer changes the move time.

## Changes on 2026-11-30 (latest)

- One leader and two followers: the human's pasted settings are the defaults (followers close 0.2 to 0.3 of the distance; push within 0.075).
- Leaving: when the separation reaches the exit threshold, the pair keeps moving as a pair along its heading, with its random heading changes, but no longer turns away from edges and no longer needs its places on screen, so it wanders off wherever its heading takes it. Before, both leaders headed straight for the edge nearest the point between them. In a test with the defaults (20 runs), both leaders were off screen after 45 to 209 moves (median about 75).
- "restart scenario" in the panel restarts the current scenario (the reset button picks a different one).
- Angles in degrees: "leader heading change" is now ± degrees (leaderHeadingChangeDegrees; 0.1 of a turn = 36°). Pasted settings with the old share-of-a-turn key are converted.

## Two leaders: attraction and avoidance (2026-11-30, latest)

Asked for by the human, because moving to fixed places looked rigid. At the start of the leaders' turn, the pair's shared heading turns away from nearby edges (unless leaving) and changes by up to ± the heading change. Each leader then moves one leader move along the shared heading plus its own random offset (± "each leader's own direction offset"), and toward the other leader by pull - push, where pull = attraction x distance and push = avoidance x 0.001 / distance (distances in diagonals; the push is capped at three leader moves). They settle where pull and push balance: at sqrt(avoidance x 0.001 / attraction). The avoidance starts at "avoidance at start" and grows by its growth every leaders' turn; when it reaches "leaders leave at avoidance", the leaders stop avoiding the edges and are no longer kept on screen. While not leaving, a leader's new place is clamped to the screen. The readout shows the avoidance, its share of the threshold, the separation now and the resting separation. The fixed-places movement and its separation settings are removed.

The human's pasted two-leader settings (2026-11-30) are the defaults; their separation values (start 0.015, growth 0.001 per turn, leave at 0.2) became attraction 0.2, avoidance 0.045 at start growing by 0.043 per turn, leaving at 8: the same resting separations at the start and at leaving, and about the same number of turns in between. The pasted heading change (0.05 of a turn) is 18°. In a test (20 runs at 1280 x 800): the separation followed the resting separation (0.147 at both at move 400), leaving started at move 745 (about 56 s at 0.075 s per move), and both leaders were off screen 49 to 312 moves after that.

Later on 2026-11-30: the human's pasted two-leader settings are the defaults (followers close 0.3 to 0.4, direction error 5 degrees, avoidance growth 0.06 per turn, leaving at 12). The R key does what the reset button does (a new random scenario).
