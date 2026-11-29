# Snake: technical notes

## Prototype (updated 2026-11-28, fourth round)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

The snakes move continuously, by default at 150 pixels per second at the start of a session, getting faster by 15 pixels per second every minute. A session runs from a start until the exper presses the reset button. When the player dies, the computer snakes play on (and the speed keeps rising); the reset button then starts everything over: computer snakes and food are cleared, the speed goes back to the start, and the player starts in the center. The defaults are the values the human pasted last on 2026-11-29 (food spawns at most one per second, 3 extra food per additional snake, starving below 30 body points); before that: start speed 200 px/s gaining 100 px/s per minute, turn rate 1 with +100% per quick tap up to ×8, turn rate smoothing 22 per second, turning continues 0.05 s after release, food radius 8 px, 6 food plus 4 per additional snake, 50 points per food, shrinking 4 per second, computer random steering 0.5 s. Eaten food comes back at most one item per 0.5 seconds (a slider); a new session starts with its food already out. The numbers in the rules below are earlier starting values, for reference. Food size (radius, default 5 px) is a slider; it also sets how close a head must come to eat. A snake's body is a list of points spaced 4 pixels apart, behind the head. Keys are read from the whole window, so no click is needed first. The numbers below are defaults; each is a slider in the settings panel.

### Rules as implemented

- The snakes wrap around the screen edges.
- Food on screen: 8 with one snake, plus 4 for each additional living snake, rounded. Eaten food is replaced at once while there is less than that; food already on screen stays when snakes die. Eating one adds 30 body points. Eating is the only way to grow.
- Every snake loses 2 body points per second.
- A snake starves when it is shorter than 15 body points. Starving is the only way to die.
- When a snake's head hits its own body, the body is cut at the hit point. The head part keeps its controller (the player stays the player). The part behind the hit point becomes a new computer snake, with its head at the hit point, moving the way the body was moving there.
- When a snake's head touches another snake's body, that other snake is cut at the touched point, the same way. The snake that cut is not harmed. Heads touching each other, or a head touching the first 6 body points behind another head, do nothing. After cutting, a snake can't cut again for 0.3 seconds, so it passes through the rest of the other snake's width with one cut. A new snake made by a cut can't cut for 0.8 seconds, because its head starts on top of the snake that cut.
- At a cut, each piece loses 10% of its length (a slider): the head part at its tail end, the new snake at its head end, so a gap opens between them. That length goes to the snake that cut (for a snake that hit itself, its own head part), growing it like food. Tested: a 120-point snake cut in the middle left two 54-point pieces, and the cutter grew by 12.
- A new snake starts with the heading of the body segment that becomes its head and goes straight for 0.5 seconds (a slider) before steering for food; without that, it turned toward food at once at 2.5 radians a second, which looked like a sudden change of direction.
- Computer snakes ease into and out of turns: their turning speed moves toward the wanted one at 3 per second (a slider), instead of jumping to the full 2.5 radians a second. Recorded frames of a real self-cut showed the new snake going straight and then bending at full rate, a tight curve of about 86 px radius; with easing it curves in gradually. Cost, from 30 simulated one-minute games per setting with 4 computer snakes: they eat 1.4 food per minute instead of 2.2, and live 18.6 seconds on average instead of 21.7.

Testing: simulated games run the experience's own update function in a loop with a fixed 1/60-second step and no drawing, so 30 one-minute games take about 6 seconds.
- A part shorter than 15 body points after a cut starves at once (an interpretation, asked about).
- The two halves of a split ignore each other for 0.8 seconds, because they touch at the cut.
- Dead snakes fade out over 0.6 seconds.
- A reset button in the top-right corner fades in 8 seconds after a session starts, as in the other experiences, or at once when the player dies, and starts a new session. It fades out only when a new session starts.

In a 20-second headless test with five extra long computer snakes, cutting happened often: computer snakes head for the same food, so they keep crossing each other.

### Player steering

Holding left or right turns at 1 radian per second. Quick taps turn tighter: every tap in the last second beyond the first adds 20% to the turn rate, up to 4 times the base rate, and the rate eases toward its new value (10 per second). A direction keeps turning for 0.1 seconds after its key is released, so a run of quick taps turns smoothly instead of in jerks.

### Computer steering

A computer snake heads for the nearest food (taking wrapping into account), at 2.5 radians per second, with a random offset that changes every 0.5 to 2 seconds. The offset was up to ±46 degrees; on 2026-11-29 the human found that too large, and it became a slider ("computer aims off the food by at most"), default ±20 degrees (the agent's starting value, for the human to tune). The offset fades out within 200 pixels of the food: aiming a fixed angle off the food makes a snake orbit it.

Near food, a computer snake "taps" like the player, multiplying its turn rate (decided by the human, 2026-11-29). The multiplier is 1 + (most − 1) × off-course × closeness. Off-course is how far the snake points away from the food, in full at 90 degrees or more. Closeness is 0 at the tapping distance and 1 at the food. Two sliders: the most (default ×4) and the tapping distance (default 250 px); the defaults are the agent's starting values, for the human to tune. The multiplied rate still goes through the turn smoothing (3 per second), so the extra turning arrives gradually. Basic check, 20 simulated 30-second games per setting with 3 computer snakes: ×1 (no tapping) 16.1 food per computer snake per minute, ×4 19.3; the multiplier reached 3.94. Trails in an 800×304 view showed the fast turns happening when food is close and off to the side, and one snake still circling a food it had missed. Measured on 2026-11-29 (1280×800, 20 simulated 30-second games with 3 computer snakes, offset ±20°): the wanted multiplier reaches ×3.9 and is above ×3 a quarter of the time, but the actual turning, after the turn smoothing at 3 per second, peaks at ×2.8 of the base rate and never goes above ×3. The player's turning is smoothed differently: only the player's turn rate is eased (22 per second), and a key press turns at the current rate at once; a computer snake eases its whole turning (3 per second), including changes of direction. Food per computer snake per minute: 14.3 with a ±46° offset, 16.3 with ±20°.

When a computer snake has turned the same way for a whole round (2π radians), it steers randomly for 0.25 seconds: a random amount between full left and full right, held for that time. Then it heads for the food again and the count starts over. This replaced the round-three rule of shrinking the turning radius by 10% per round, which took 10 to 16 seconds to break a circle.

### Look

A solid body of even thickness (12 pixels) with round ends. The player is black and computer snakes are grey.

Prototype-only settings panel: a slider for each tunable number with a text box next to it (typing a value and pressing Enter or leaving the box applies it, also beyond the slider's range), a "copy settings" button that copies the current values as JSON to the clipboard (so the human can paste them back to the agent), a "paste settings" button that applies such JSON from the clipboard (or from a prompt, if the browser doesn't allow reading the clipboard; unknown keys are ignored, and in Unity the scenario named in the JSON is shown), and a "defaults" button. Settings survive the reset button but not a page reload, which starts from the defaults (decided by the human; settings were briefly kept in localStorage, and that stored copy is now removed on load). Each prototype has its own copy of the panel code, to keep each prototype a single self-contained file; the panel isn't meant for the final experience. Sliders give focus back to the page after use, so the arrow keys steer the snake again. Keys typed into a text box don't steer.
