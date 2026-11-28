# Decisions

## 2026-11-28

- **Top-level description.** Decided by the human: see description.md.
- **Steering.** Decided by the human: the agent offers four options to choose from.
- **Looks.** Decided by the human: the agent offers a few looks that are very different from each other.
- **Edges and growth.** Decided by the human: the snake wraps around the edges. It grows only by eating food, and shrinks when it does not eat. The human expects an emerging mechanic: grow enough that a forced self-intersection does not leave pieces too short to live, and where you self-intersect decides whether you survive.
- **Splitting and dying.** Decided by the human: the head part stays with the player. Computer snakes split too. A snake that is too short after a split dies. A snake dies when it hits another snake.

## 2026-11-28 (third round)

- **Look.** Decided by the human: solid with round ends, without tapering.
- **Steering.** Decided by the human: hold to turn; quick taps decrease the turning radius, relative to the tapping speed; turning stays smooth when tapping.
- **Computer snakes circling food.** Decided by the human: when a computer snake has steered in the same direction for a whole round, its turning radius decreases by 10%, smoothly.
- **Numbers.** Decided by the human: the food, shrinking, minimum length and speed values sound about right.
