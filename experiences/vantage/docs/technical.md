# Vantage: technical notes

## Prototype (updated 2026-11-28, fourth round)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

Each dot keeps a fixed radius in world units, set when it is added so that it appears 24 pixels in radius on screen, regardless of the zoom at that moment. The size can't be changed.

### Density

Density = 75% of A plus 25% of C (decided by the human):
- A: the share of the whole screen that is covered, overlaps counted once.
- C: the covered share inside a square around the newest dot, with sides 30% of the screen's shorter side.

Both are measured every frame by drawing the dots onto an offscreen canvas 4 times smaller than the screen and counting the covered pixels.

### Starting maximum density

At the start (and after a reset), the maximum is set so that the fifth dot that doesn't overlap the others starts the zoom-out. One dot alone is measured the same way as the real density, so sampling errors don't move the threshold. With n separate dots, A is about n times one dot's share and C is one dot's share (only the newest dot is inside its square). The maximum sits halfway between the densities of four and five dots: 0.75 × 4.5 × one dot's A + 0.25 × one dot's C.

The value depends on the window size. In a 1000 × 650 window it is about 0.021, and a headless test confirmed four separate dots stay under it and the fifth goes over. Dots placed close together reach it sooner, because C counts the neighbours inside the newest dot's square.

### Zoom

The view zooms so that the density sits at the maximum: out when the density is over it, and back in when it is under, for example after the maximum is raised. It never zooms in past the starting zoom. Dot areas on screen grow with the square of the zoom, so the zoom that puts the density at the maximum is about the current zoom times √(maximum / density); overlaps make that approximate, and the easing corrects it over the next frames. The view eases toward that zoom.

### Controls

- Left click places a dot where the mouse is.
- Right click turns automatic adding on or off. It starts off. Automatic adding places dots at random positions where the whole dot is inside the view.
- Vertical scroll changes the maximum density (0.001 to 0.6; each step changes it by 10%).
- Horizontal scroll changes how many dots per second automatic adding places (0.25 to 20, default 2; each step changes it by 10%).
- The reset button in the top-right corner fades in 8 seconds after the first dot is placed, like Unity's. It clears the dots and sets the zoom, automatic adding, dots per second and maximum density back to their starting values.
- Prototype-only: a readout.

The view is centered on the world origin and zooms toward it.

## Site connection and objective

Site connection (2026-11-30): the page hides its settings panel when its address has `controls=hidden`, shows or hides it with Ctrl+K, and sends the site `{ type: "exit" }` on Esc (see site/docs/technical.md). Vantage has no objective.

R key (2026-11-30): does what the reset button does.
