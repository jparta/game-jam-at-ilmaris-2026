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
