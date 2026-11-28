# Snake: technical notes

## Prototype (2026-11-28)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

The snake moves continuously. Its body is a list of points spaced 4 pixels apart, behind the head.

Assumptions the prototype makes, because the description does not say:
- The left and right arrow keys turn the snake; it always moves forward.
- The snake wraps around the screen edges.
- There is no food. Every snake grows at a constant rate instead (a prototype control, default 8 body points per second).
- When the player's snake hits itself, the body is cut at the hit point. The player keeps the head and the body up to the hit point. The part behind the hit point becomes a new snake, with its head at the hit point, moving the way the body was moving there, controlled by the computer.
- Only the player's snake splits. Computer snakes pass through themselves and through other snakes, and the player's snake passes through computer snakes.
- The computer player wanders: it turns in a random direction for a random time, then picks again.
