# Visualization: technical notes

## Prototype (2026-11-28)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

Density is measured as the fraction of the screen covered by dots: the sum of the dots' on-screen areas divided by the screen area, with overlaps counted twice. A count of dots per screen area could not work, because when every dot stays in view, zooming out does not change how many dots are on screen. Covered area shrinks with the square of the zoom, so the zoom that puts density exactly at the maximum is calculated directly.

Each dot keeps a fixed radius in world units, set when it is added so that it appears at the same on-screen size (8 pixels) regardless of the zoom at that moment.

Assumptions the prototype makes, because the description does not say:
- Dots are added automatically at random positions inside the current view, and clicking also adds a dot.
- The view is centered on the world origin and zooms toward it.

Prototype-only controls: dots added per second, maximum density, smooth or instant zoom, a readout of the dot count, density and zoom, and a reset button.
