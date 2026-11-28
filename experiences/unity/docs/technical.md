# Unity: technical notes

## Prototype (2026-11-28)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

Assumptions the prototype makes, because the description does not say:
- The exper places exactly three points (the description says "the other two"). Moves start once the third point is placed. More clicks are ignored.
- Coordinates have their origin at the canvas center, and one unit is half of the canvas's shorter side.
- The moving point's new x is its x multiplied by its distance to the first other point; its new y is its y multiplied by its distance to the second other point. "First" and "second" are the order in which the points were placed.
- If a move is still running when the next second starts, it snaps to its end and the next move begins.

Prototype-only controls: the easing curve (eight options, also selectable with `?ease=<name>` in the address), the move duration, and a reset button.
