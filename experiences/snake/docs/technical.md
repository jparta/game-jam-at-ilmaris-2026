# Snake: technical notes

## Prototype (updated 2026-11-28)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

The snakes move continuously. A snake's body is a list of points spaced 4 pixels apart, behind the head.

### Rules as implemented

- The snakes wrap around the screen edges.
- Eight food items are on screen at all times. Eating one adds 30 body points. Eating is the only way to grow.
- Every snake loses 3 body points per second.
- When a snake's head hits its own body, the body is cut at the hit point. The head part keeps its controller (the player stays the player). The part behind the hit point becomes a new computer snake, with its head at the hit point, moving the way the body was moving there.
- A snake shorter than 15 body points dies: after a split, or from shrinking. Computer snakes split the same way as the player's.
- A snake whose head touches another snake (its head or body) dies. When two heads meet, both die. The two halves of a split ignore each other for 0.8 seconds, because they touch at the cut.
- Dead snakes fade out over 0.6 seconds. The player respawns in the center 1.5 seconds after dying (prototype only).
- The computer player steers toward the nearest food (taking wrapping into account), with a random offset that changes every 0.5 to 2 seconds.

### Prototype-only selectors

Steering:
- relative, hold left/right to turn (3.2 radians per second)
- relative, each tap of left/right turns 45°
- absolute, 8 directions: the held arrows set a direction (two arrows give a diagonal), the snake turns toward it smoothly
- absolute, 4 directions, instant turn: the arrow sets the direction at once; the arrow pointing straight back is ignored, because it would run the head into the neck

Looks: tapered tube, beads, hollow outline, blocks, zigzag. The player is black and computer snakes are grey in every look.
