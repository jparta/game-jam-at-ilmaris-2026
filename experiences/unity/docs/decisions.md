# Decisions

## 2026-11-28

- **Top-level description.** Decided by the human: see description.md. The human also asked for several easing curves to be offered in the playtest, to choose from.
- **Number of points, coordinates, and which distance multiplies which coordinate.** Decided by the human: these depend on the formula. The agent proposes several formulas, each with its own number of points; the prototype offers them in a selector, and a random one is picked on each page load. The agent checks by simulation that they don't quickly collapse or fly apart. Not every formula has to be interesting, so the original one stays.
- **Reset.** Decided by the human: a reset button in the top-right corner fades in after a while, as a hint for getting a new formula.
- **Easing and controls.** Decided by the human: left click changes the easing curve; vertical scroll adjusts the move duration; linear and easeInOutSine are removed, the other curves stay.

## 2026-11-28 (third round)

- **Scenarios replace formulas.** Decided by the human: the formulas kept the dots on screen but moved them too randomly to tell that the formula changed on reset. Three scenarios from the human replace them: one leader and two followers; two leaders growing apart and two followers drifting to one of them; a leader with a queue of ducks. Each scenario says when it starts and how roles are assigned. The agent interpreted the unclear parts (see technical.md); they are asked about.
