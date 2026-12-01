# Decisions

## 2026-11-28

- **Top-level description.** Decided by the human: see description.md.
- **Density.** Decided by the human: the share of the screen covered by dots.
- **Controls.** Decided by the human: right click places a dot; left click turns automatic adding on or off; vertical scroll changes the size new dots appear at; horizontal scroll changes the automatic adding speed. Dots are bigger than in the first prototype. Smooth zoom-out is used.

## 2026-11-28 (third round)

- **Name.** Decided by the human: Visualization is renamed Vantage.
- **Clicks.** Decided by the human: swapped from the previous round. Left click places a dot; right click turns automatic adding on or off.
- **Dot size and maximum density.** Decided by the human: the dot size can't be changed. Vertical scroll changes the maximum density instead, and the view zooms back in when the maximum is raised.
- **Density measure.** Decided by the human: A (covered share, overlaps counted once) sounds good, because it gives the exper more control. The playtest offers three to compare: current, A, and A+C half and half.

## 2026-11-28 (fourth round)

- **Density measure.** Decided by the human: A+C, with A weighted 75% and C 25%. The selector was removed.
- **Dots inside the canvas.** Decided by the human: dots are added fully inside the canvas, not cut off by its edges. The agent applied this to automatic adding; a left click still places the dot where the mouse is.
- **Reset button.** Decided by the human: the same reset button as Unity.
- **Starting maximum density.** Decided by the human: the fifth dot that doesn't overlap the others starts the zoom-out.
- **Objective.** Decided by the human: Vantage has no objective on the path.

## 2026-11-28 (sixth round)

- **Reset button.** Decided by the human: every experience has the reset button, with the same fade. Vantage already had it.

## 2026-12-01

- **Density from the whole screen only.** Decided by the human: the part of the density measured around the newest dot is removed, because the zoom was jittery.
- **Settings in the panel.** Asked for by the human: Vantage's settings can be set in the prototype's panel. The agent chose which: every tuning value except the dot size, which the human decided earlier can't be changed.
- **Only visible dots drawn and counted.** Asked for by the human. The agent chose the rule (at least 0.15 px in radius on screen, and partly inside the view) and also fills all dots as one path.
- **Rescaling the world.** Approved by the human: the world is rescaled when the zoom gets very small, so the page keeps working however many dots are added. The agent chose the numbers (below 10^-6, by 10^6).
- **Dots inside another dot removed.** Asked for by the human. The agent removes only dots wholly inside one other dot, since that never changes the screen.
