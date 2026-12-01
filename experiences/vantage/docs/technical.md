# Vantage: technical notes

## Prototype (updated 2026-11-28, fourth round)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

Each dot keeps a fixed radius in world units, set when it is added so that it appears 24 pixels in radius on screen, regardless of the zoom at that moment. The size can't be changed.

### Density

Density is the share of the whole screen that is covered, overlaps counted once. It is measured every frame by drawing the dots onto an offscreen canvas (4 times smaller than the screen by default) and counting the covered pixels.

Until 2026-12-01 a quarter of the density was the covered share inside a square around the newest dot. The human removed it because the zoom was jittery: every new dot moved that square, so the density jumped and the zoom went back and forth. In a headless test (one minute of automatic adding at 2 dots per second, the same random positions) the zoom changed direction 72 times before and 0 times after.

### Only visible dots

Drawing and the density count both skip dots that can't be seen (asked for by the human, 2026-12-01): a dot is used only when its radius on screen is at least 0.15 pixels and some of it is inside the view. All the used dots are filled as one path instead of one fill each. In a headless test at 1898 × 982 with automatic adding, only about 90 dots were visible however many there were, and a frame's update took about 1 ms at 500, 2,000 and 5,000 dots (before: 2.5, 6.3 and 17.5 ms, growing with every dot).

The zoom keeps falling as dots are added (about 10^-124 after 5,000 dots in that test). A number this small runs out at about 10^-308, so after roughly 12,000 dots the zoom would reach zero and the page would stop working. Not handled yet.

### Starting maximum density

At the start (and after a reset), the maximum is set so that the fifth dot that doesn't overlap the others starts the zoom-out (the number is a setting). One dot alone is measured the same way as the real density, so sampling errors don't move the threshold. With n separate dots, the density is about n times one dot's, and the maximum sits halfway between n − 1 and n dots: 4.5 × one dot's density.

The value depends on the window size. In a 758 × 482 window it is about 0.022; a headless test confirmed four separate dots stay at zoom 1 and the fifth starts the zoom-out.

### Zoom

The view zooms so that the density sits at the maximum: out when the density is over it, and back in when it is under, for example after the maximum is raised. It never zooms in past the starting zoom. Dot areas on screen grow with the square of the zoom, so the zoom that puts the density at the maximum is about the current zoom times √(maximum / density); overlaps make that approximate, and the easing corrects it over the next frames. The view eases toward that zoom.

### Controls

- Left click places a dot where the mouse is.
- Right click turns automatic adding on or off. It starts off. Automatic adding places dots at random positions where the whole dot is inside the view.
- Vertical scroll changes the maximum density (0.001 to 0.6; each step changes it by 10%).
- Horizontal scroll changes how many dots per second automatic adding places (0.25 to 20, default 2; each step changes it by 10%).
- The reset button in the top-right corner fades in 8 seconds after the first dot is placed, like Unity's. It clears the dots and sets the zoom, automatic adding, dots per second and maximum density back to their starting values.
- Prototype-only: a readout (density, dots, zoom) and a settings section (2026-12-01), with a slider and a text box for each number: the maximum density and dots per second (the same values the scrolling changes), automatic adding, the starting dots per second, which separate dot starts the zoom-out, the zoom easing per second (4), and how many times smaller the coverage canvas is (4). The starting values take effect at the next reset. The dot size is not a setting, since the human decided earlier that it can't be changed.

The view is centered on the world origin and zooms toward it.

## Site connection and objective

Site connection (2026-11-30): the page hides its settings panel when its address has `controls=hidden`, shows or hides it with Ctrl+K, and sends the site `{ type: "exit" }` on Esc (see site/docs/technical.md). Vantage has no objective.

R key (2026-11-30): does what the reset button does.
