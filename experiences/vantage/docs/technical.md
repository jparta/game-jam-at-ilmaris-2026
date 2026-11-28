# Vantage: technical notes

## Prototype (updated 2026-11-28, second round)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

Each dot keeps a fixed radius in world units, set when it is added so that it appears 24 pixels in radius on screen, regardless of the zoom at that moment. The size can't be changed.

### Zoom

The view zooms so that the density sits at the maximum: out when the density is over it, and back in when it is under, for example after the maximum is raised. It never zooms in past the starting zoom. Dot areas on screen grow with the square of the zoom, so the zoom that puts the density at the maximum is the current zoom times √(maximum / density). That is exact for the summed-areas measure and close for the others. The view eases toward that zoom.

### Density measures (prototype-only selector)

- Current: the dots' on-screen areas added up, overlaps counted twice, divided by the screen area.
- A: the share of the screen actually covered, overlaps counted once. Measured every frame by drawing the dots onto an offscreen canvas 4 times smaller than the screen and counting the covered pixels.
- A+C: half of A, plus half of the covered share inside a square around the newest dot (sides 30% of the screen's shorter side).

### Controls

- Left click places a dot where the mouse is.
- Right click turns automatic adding on or off. It starts off. Automatic adding places dots at random positions inside the current view.
- Vertical scroll changes the maximum density (0.02 to 0.6, default 0.15; each step changes it by 10%).
- Horizontal scroll changes how many dots per second automatic adding places (0.25 to 20, default 2; each step changes it by 10%).
- Prototype-only: the density measure selector and a readout.

The view is centered on the world origin and zooms toward it.
