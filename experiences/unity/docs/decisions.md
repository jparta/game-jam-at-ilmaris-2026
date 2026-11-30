# Decisions

## 2026-11-28

- **Top-level description.** Decided by the human: see description.md. The human also asked for several easing curves to be offered in the playtest, to choose from.
- **Number of points, coordinates, and which distance multiplies which coordinate.** Decided by the human: these depend on the formula. The agent proposes several formulas, each with its own number of points; the prototype offers them in a selector, and a random one is picked on each page load. The agent checks by simulation that they don't quickly collapse or fly apart. Not every formula has to be interesting, so the original one stays.
- **Reset.** Decided by the human: a reset button in the top-right corner fades in after a while, as a hint for getting a new formula.
- **Easing and controls.** Decided by the human: left click changes the easing curve; vertical scroll adjusts the move duration; linear and easeInOutSine are removed, the other curves stay.

## 2026-11-28 (third round)

- **Scenarios replace formulas.** Decided by the human: the formulas kept the dots on screen but moved them too randomly to tell that the formula changed on reset. Three scenarios from the human replace them: one leader and two followers; two leaders growing apart and two followers drifting to one of them; a leader with a queue of ducks. Each scenario says when it starts and how roles are assigned. The agent interpreted the unclear parts (see technical.md); they are asked about.

## 2026-11-28 (fourth round)

- **Follower moves.** Decided by the human: two moves per follower in each cycle, and the follower that moves is picked at random each time. A follower closes 15 to 25% of the distance to the leader, or, with two leaders, to the point it is chasing.
- **Leader moves.** Decided by the human: 10 to 20% of the diagonal. The direction is randomly offset, by -15° to +15°, from the opposite of the direction toward the center of the followers.
- **Two leaders.** Decided by the human: the second leader to move moves onto the circle whose radius is the separation. The leaders remember their previous direction and change it by up to 10% either way, unless that would take them too close to the edge; if no direction fits, the leader heads for the middle. When the separation reaches a threshold, the leaders head for the nearest edge and leave the screen. The agent read "10%" as 10% of a full turn and "onto the circle" as the nearest point of the circle around the other leader; both are asked about.
- **Sliders.** Decided by the human: sliders for the movement numbers in every scenario, including ducks, with a button that copies the settings to the clipboard.
- **Settings text boxes.** Decided by the human: the value next to each slider is a text box.
- **Pasting and keeping settings.** Decided by the human: settings can be pasted, and they don't reset when the experience resets. The agent keeps them in localStorage, so they survive page reloads too.

## 2026-11-28 (fifth round)

- **Tuned settings.** Decided by the human: the settings pasted for all three scenarios are the new defaults.
- **Two leaders go the same way.** Decided by the human: the leaders should go approximately in the same direction. The agent found two causes of them splitting up: their headings started pointing away from each other, and the second leader remembered the sideways pull onto the separation circle as its heading. Both now start with the same heading, and the pull is not remembered. The agent also made both leaders leave through the same edge, the one nearest the point between them.
- **Ducks avoid walls.** Decided by the human: the ducks' leader moves away from the center of the nearest wall point and the followers. The agent read this as the midpoint between the followers' center and the nearest point on the nearest edge; asked about, because it makes the leader jitter.

## 2026-11-28 (sixth round)

- **Fixed number of moves, random order.** Decided by the human: everyone gets the pre-allotted number of moves per cycle; only the order is random. The agent shuffles leaders' moves in with the followers' in the two scenarios with free followers; ducks keep their queue order.
- **Two leaders start by themselves.** Decided by the human: the exper doesn't add dots; the dots start in a rectangle, with the leaders at one end. The agent placed the rectangle in the middle, turned to a random direction, with sliders for its length and width.
- **Followers leave too.** Decided by the human: the followers also exit the canvas when it's their time. The agent stops keeping them on screen once the leaders start leaving.
- **Reset button.** Decided by the human: every experience has the reset button, with the same fade.
- **Heading change and the separation circle.** Decided by the human: looks good as built (up to 10% of a full turn either way; the nearest point of the circle).
- **After the leaders leave.** Decided by the human: they leave (and the followers follow them out, decided earlier).
- **Ducks and walls.** Decided by the human: fine as is for now, despite the jitter.
- **Extra dots.** Not reproduced by the human or the agent; possibly the ducks scenario, where every click adds a dot.
- **Skipped moves.** Decided by the human: if a follower can't move, its move is skipped right away, without waiting.
- **Ducks timing.** Decided by the human: the seconds per move depend on the number of followers. The agent made the cycle time fixed (a slider), divided among the dots.
- **Ducks' leader moves quite randomly.** Reported by the human. The likely cause is the wall rule (a far wall counts as much as the followers); asked about.
- **Ducks' wall weighted by nearness.** Decided by the human: the wall counts by how near it is. The agent weighted both the wall point and the followers' center by 1 / distance, with a wall weight slider.
- **No storing settings in the browser.** Decided by the human: a reload resets the settings.
- **Ducks: zigzag and corners.** Decided by the human: the leader doesn't change direction too much from its previous move in most cases, and in a corner the ducklings count less. The agent limited the turn to 20° per move, let the leader slide along walls instead of heading for the middle, and scaled the ducklings' weight down within 15% of the diagonal from a corner; all are sliders.
- **2026-11-30 — Two leaders wander around the middle.** Decided by the human: the leaders avoid the edges from far away. The agent made it a heading turn, scaled by nearness to the edges, with two sliders; the human tunes them. New defaults for two leaders pasted by the human.
- **2026-11-30 — Leader moves and follower moves apart.** Decided by the human: in both scenarios with free followers, the leaders move first (in random order among themselves) and then the followers.
- **2026-11-30 — One move per follower.** Decided by the human: no double moves; followers move once per cycle by default in both scenarios with free followers.
- **2026-11-30 — Followers push each other.** Decided by the human: followers are slightly repelled by each other, so they don't overlap. The agent pushes a follower's move end away from any other follower within a distance, by a share of the overlap, with two sliders (starting values 0.04 of the diagonal and 0.5, untuned).
- **2026-11-30 — Settings in categories.** Decided by the human: every settings panel groups its settings in categories, with copy and paste. The agent chose Unity's categories.
- **2026-11-30 — Two leaders move as a pair.** Decided by the human: one direction for both leaders, chosen at the start of their turn; their new places are to the left and right of the movement, the separation apart. The separation and its progress toward leaving are shown in the readout. The agent made the separation grow once per leaders' turn.
- **2026-11-30 — Leaders afraid of edges in every scenario.** Decided by the human: the one leader draws away from the edges more and jumps when cornered; the ducks' leader is more afraid of the edges too. The agent applied the same edge turn and a corner jump to every leader, with per-scenario sliders (untuned starting values).
- **2026-11-30 — Easing on the arrows, no move time on the scroll.** Decided by the human: the left and right arrows change the easing curve (it's categorical); the move time is no longer on the scroll.
- **2026-11-30 — Wandering timing.** Decided by the human: with one leader and two followers, the move time (0.4 to 1.0 s) and the time between moves (0.25 to 0.75 s) do a random walk, stepping 10% of the range up or down on every move, clipped. The agent let moves overlap, since a move can now outlast the time between moves.
- **2026-11-30 — Leaving.** Decided by the human: leaving means the leaders are no longer afraid of the edges, not that they are drawn to one.
- **2026-11-30 — Restart scenario button.** Asked for by the human.
- **2026-11-30 — Angles in degrees.** Decided by the human: angle settings use one unit; the agent chose degrees everywhere (Unity's heading change was a share of a full turn).
- **2026-11-30 — Leaders attract and avoid each other.** Decided by the human: instead of fixed places, the leaders are attracted to each other and avoid each other; the avoidance strength grows and is thresholded for leaving. The agent chose the forms of the pull and push (see technical.md) and translated the pasted separation values.
