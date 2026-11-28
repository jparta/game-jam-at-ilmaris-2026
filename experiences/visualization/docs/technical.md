# Visualization: technical notes

## Prototype (updated 2026-11-28)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

Density is measured as the fraction of the screen covered by dots: the sum of the dots' on-screen areas divided by the screen area, with overlaps counted twice. A count of dots per screen area could not work, because when every dot stays in view, zooming out does not change how many dots are on screen. Covered area shrinks with the square of the zoom, so the zoom that puts density exactly at the maximum is calculated directly, and the view eases toward it (smooth zoom).

Each dot keeps a fixed radius in world units, set when it is added so that it appears at the current new-dot size on screen, regardless of the zoom at that moment.

### Controls

- Right click places a dot where the mouse is.
- Left click turns automatic adding on or off. It starts off. Automatic adding places dots at random positions inside the current view.
- Vertical scroll changes the size new dots appear at, for both ways of adding (radius 4 to 80 pixels, default 24; each step changes it by 10%).
- Horizontal scroll changes how many dots per second automatic adding places (0.25 to 20, default 2; each step changes it by 10%).
- Prototype-only: the maximum density slider and a readout.

The view is centered on the world origin and zooms toward it.
