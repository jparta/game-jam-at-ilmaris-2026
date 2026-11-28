# Unity: technical notes

## Prototype (updated 2026-11-28)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

### Coordinates

The origin is the canvas center, and one unit is half of the canvas's shorter side. Every formula also gets the visible half-extents in those units (`xLimit`, `yLimit`, with a 5% margin), so it can keep points on screen.

### Formulas

A random formula is picked on page load and whenever the reset button is clicked. Each formula sets its own number of points; the exper places that many, then one random point moves every second.

| Name | Points | Next position of the moving point |
|---|---|---|
| original | 3 | x times the distance to the first other point, y times the distance to the second (the formula in description.md) |
| ratioSine | 3 | xLimit·sin(2·x·d1/m), yLimit·sin(2·y·d2/m) |
| ratioMirror | 3 | 1.5·x·d1/m and 1.5·y·d2/m, reflected back inside the view at the edges |
| halfStepSine | 3 | halfway from the current position toward xLimit·sin(3·x·d1/m), yLimit·sin(3·y·d2/m) |
| nearestTwoSine | 4 | like ratioSine with factor 4, using the nearest and second-nearest other points |
| farthestTwoSine | 5 | like ratioSine with factor 2, using the farthest and second-farthest other points |

d1 and d2 are the distances to the two chosen other points ("first" and "second" mean placement order). m is the mean distance between all pairs of points.

Why distances are divided by m: with raw distances, the scale feeds back on itself. When the points are on average closer together than about one unit (half the window's shorter side), each move multiplies coordinates by less than one, so the points drift toward the center, which brings them even closer together, until they collapse. When they are farther apart than that, each move pushes them farther out and they leave the screen. Dividing by m makes the formula independent of how spread out the points are; sine, mirroring and half steps keep them on screen.

### Simulation check

Every formula was run from 200 to 300 random starts for 600 moves each (script kept outside the repository). "Collapsed" means the closest pair of points ended up less than 0.05 units apart; "frozen" means the median move in the second half was below 0.02 units.

| Name | Collapsed | Frozen | Median move (units) |
|---|---|---|---|
| original | 18% (the other 82% left the screen) | 18% | diverges |
| ratioSine | 0% | 0% | 0.45 |
| ratioMirror | 0% | 0% | 0.38 |
| halfStepSine | 0% | 0% | 0.27 |
| nearestTwoSine | 0% | 0% | 0.69 |
| farthestTwoSine | 0% | 0% | 0.96 |

Variants that were tried and dropped because most runs collapsed or froze: sine and wrapping applied to raw (not divided by m) distances, rotation around the other points' midpoint, complex-number turning, and seven-point versions.

### Controls

- Left click places points until the formula has enough; after that, each left click switches to the next easing curve (easeOutQuad, easeInOutCubic, easeOutExpo, easeOutBack, easeOutElastic, easeOutBounce).
- Vertical scroll changes the move duration, from 0.1 to 1 second in steps of 0.05.
- The reset button in the top-right corner fades in 8 seconds after the moves start. It clears the points and picks a new random formula.
- Prototype-only: the formula selector and a readout.

If a move is still running when the next second starts, it snaps to its end and the next move begins.
