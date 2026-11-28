# Unity: technical notes

## Prototype (updated 2026-11-28, second round)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

Positions are in CSS pixels. Distances in the scenarios are fractions of the canvas diagonal, so they scale with the window. Dots stay at least 3% of the diagonal away from the edges.

### Scenarios

Scenarios replaced the earlier formulas, which kept the dots on screen but moved them too randomly to tell one formula from another. A random scenario is picked on page load; the reset button picks a different one at random.

Each scenario says how many dots it needs before it starts, whether more dots can be added after that, and which role each dot gets, in the order the dots were added. Every second, the scenario's next move (or moves) starts.

Shared rules:
- A leader's move: a random length between 10% and 30% of the diagonal, in a random direction that keeps the dot on screen. If no direction fits, the leader heads for the middle.
- A follower's move: a random length between 5% and 15% of the diagonal (half the leader range, derived from it), toward its target, with a random angle error of up to 25% of a half turn (45°) either way. A follower never moves closer than 5% of the diagonal to its target; if it is already that close, it doesn't move.

| Name | Dots to start | More dots later | Roles in adding order | Cycle of moves |
|---|---|---|---|---|
| leaderAndTwoFollowers | 3 | no | leader, follower, follower | the leader moves; then two follower moves, each by a randomly picked follower, aiming at the leader |
| twoLeadersTwoFollowers | 4 | no | leader, leader, follower, follower | one leader, picked at random, moves and the other moves with it, keeping its side at the current separation; then two follower moves as above, aiming at the leaders' positions averaged with weights 1 / distance² |
| ducks | 3 | yes, each joins the end of the queue | leader, then followers | the leader moves; then each follower in queue order moves toward the dot ahead of it, one per second |

Two leaders: the separation starts at 5% of the diagonal and grows by 1% of the diagonal with every leader move, up to 50%. Weighting by 1 / distance² makes the nearer leader count much more, so as the leaders drift apart, each follower ends up following one of them.

### Controls

- Left click adds dots while the scenario takes them. Once it is full, a left click switches to the next easing curve (easeOutQuad, easeInOutCubic, easeOutExpo, easeOutBack, easeOutElastic, easeOutBounce). In ducks, every left click adds a dot, so the curve can't be changed there.
- Vertical scroll changes the move duration, from 0.1 to 1 second in steps of 0.05.
- The reset button in the top-right corner fades in 8 seconds after the scenario starts. It clears the dots and picks a different scenario.
- Prototype-only: the scenario selector and a readout.

Moves still running when the next second starts snap to their end first.

## Earlier: formulas (first round, replaced)

Six formulas that multiplied a dot's coordinates by its distances to other dots. With raw distances, the dots either collapse into the center or fly off the screen, depending on whether they start closer together or farther apart than about half the window's shorter side. Dividing the distances by the mean distance between all dots, and folding the result back with sine or mirroring, kept every simulated run moving and on screen, but the movement looked too random. The code is in git history (commit a3c79b0).
