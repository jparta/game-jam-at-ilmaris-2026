# Snake: technical notes

## Prototype (updated 2026-11-28, second round)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

The snakes move continuously at 150 pixels per second. A snake's body is a list of points spaced 4 pixels apart, behind the head. Keys are read from the whole window, so no click is needed first.

### Rules as implemented

- The snakes wrap around the screen edges.
- Eight food items are on screen at all times. Eating one adds 30 body points. Eating is the only way to grow.
- Every snake loses 3 body points per second.
- When a snake's head hits its own body, the body is cut at the hit point. The head part keeps its controller (the player stays the player). The part behind the hit point becomes a new computer snake, with its head at the hit point, moving the way the body was moving there.
- A snake shorter than 15 body points dies: after a split, or from shrinking. Computer snakes split the same way as the player's.
- A snake whose head touches another snake (its head or body) dies. When two heads meet, both die. The two halves of a split ignore each other for 0.8 seconds, because they touch at the cut.
- Dead snakes fade out over 0.6 seconds. The player respawns in the center 1.5 seconds after dying (prototype only).

### Player steering

Holding left or right turns at 3.2 radians per second. Quick taps turn tighter: every tap in the last second beyond the first adds 35% to the turn rate, up to 3 times the base rate, and the rate eases toward its new value. A direction keeps turning for 0.18 seconds after its key is released, so a run of quick taps turns smoothly instead of in jerks.

### Computer steering

A computer snake heads for the nearest food (taking wrapping into account), with a random offset that changes every 0.5 to 2 seconds. The offset fades out within 200 pixels of the food: aiming a fixed angle off the food makes a snake orbit it.

When a computer snake has turned the same way for a whole round (2π radians), its turning radius shrinks by 10%, smoothly, and again after every further round. Turning the other way starts the count over and restores the radius. At a fixed speed the radius is speed divided by turn rate, so this divides the turn rate by 0.9 per round.

A simulation of a snake circling food placed 20 to 55 pixels beside its path: it reached the food after 10 to 16 seconds of circling, when the radius had shrunk to between 0.39 and 0.66 of the original.

### Look

A solid body of even thickness (12 pixels) with round ends. The player is black and computer snakes are grey. The other looks from the first round (tapered tube, beads, hollow outline, blocks, zigzag) were dropped.
