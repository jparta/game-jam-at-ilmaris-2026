# Editing

Only edited by humans

# Terminology

Exper: The experiencer. User that uses the site.

# The site

The site is extremely minimalistic. There is no text, anywhere, including in the experiences. Not even on buttons. The site has minimal graphics, black and white, and blocky. You can switch black to white and vice versa by clicking a button visible at all time in the bottom left. The backgrounds are white in the default mode. Sibling elements have equal spacing between them and between the edge of their container. Elements sizes scale with the size of the viewport (relative, not absolute).

The site has one page. The page has a grid 2 x n of rectangles, each containing a thumbnail for an experience. There should be only as many rectangles as there are experiences ready. The grid should not cause scrolling, meaning each rectangle should be small enough that they fill the screen, with whitespace around each rectangle and all around the grid. The thumbnails should start with having the number of black blocks corresponding to the index + 1 of the rectangle.

When you click an experience, it expands with a two-second animation to fill 80% of the height and width of the page, while the background fades to the background color, hiding the grid. Clicking outside the experience canvas, the experience animates back to where it was in the grid and the overlay covering the grid fades away. The timing functions are ease-in and ease-out, respectively. When an experience is closed, its last state on the canvas is captured and used for the thumbnail in the future (persisted in suitable local storage). The transition from thumbnail to experience and back -- as well as the applying and deapplying of the overlay -- is not done suddenly, instead the transition is done using transparency with ease-in and ease-out.

# The experiences

## Secret rules

### Basic UI

There is an input line in the middle of the screen. It fills with characters when exper writes.

### Loop

Enter submits. The submitted text is checked against a secret rule. A randomly generated but recognizable and unique symbol appears indicating the rule. A thick circle or cross symbol appears based on whether the submission aligned with the rule. The correctness symbol fades in and out with candence 1/1/1 seconds. After getting 3 correct in a row, the game ends. You can play again by choosing the difficulty. The difficulty menu only appears after the first game. The first time playing, the game starts at lowest difficulty.

### Rules

The rules have a rough a fine component, such as rough:"there must be 2 or 3 words","each word must have 3 letters" and fine:"there must be fewer than 3 instances of the letter e". Note that these rules are not very good examples. There is a fine line between a rule that is fun to figure out and annoyingly difficult. The purpose of having both rough and fine rules is to make it fun to figure out what the rules are. When an empty line is presented, the new rule is chosen randomly from a list whose length is based on the diffculty level. Easy (green) is 3 rules, Medium (yellow) is 6 rules, Hard (red) is 9 rules. The rules are picked randomly each time. Each difficulty level is only shown when there are enough rules available. Each rule is associated with a unique and recognizable symbol. The rule symbols should be seamless, without any lines between elements.

### UI detail

The correct / incorrect symbol appears on top of the line. The rule symbol appears on the bottom. Each element is evenly padded on all sides (meaning the distance to the elements around it are equally far away, in x and y separately).
The line has no blinking cursor. The input line is a rectangle with solid color (reverse of background color), and text is in reverse color. The input line is perfectly centered in both dimensions. There is no cursor symbol when hovering over the input line. The input line is active when the experience is open.

## Networks

Create a random graph based on loops: 1. Decide on the number of nodes n 2. sample nodes from {0...n-1} (excluding itself) until there is a repetition, this makes loop L; add edges in L to graph.

### Loop

Exper is presented with a blank canvas. Exper clicks as many times as they want. When they press any key (any key easily intercepted by the code), the algorithm runs, showing each step, one at a time. 0.5 seconds between sampling (sampled nodes start blinking). The repeated node blinks faster for a second after being sampled a second time. 1 second between sampling done and nodes starting to appear. The nodes appear one by one, with 0.5 seconds between each appearance. Edge fade in, 0.25 seconds. Exper can add new nodes and run the algorithm at any point.

### Visuals

Nodes are squares 30 px wide. Edges are thick lines half the thickness of the nodes. The edges stop before touching a node square. Edges have weight 1 when first added. Being added a second time increases weight by one. Weight is reflected in the thickness of the edge line.

### Behavior

If the exper clicks within 2\*(node width) of another node or the edge of the canvas, snap to the safe zone.

## Cellular automaton

Sticks (-,|) are placed on the grid. Other direction sticks are created at the ends of the sticks if those squares are empty.

### Loop

Exper is presented with a canvas. It consists of a grid. Exper can click any cell and insert a stick. Left click inserts a horizontal stick, a right click a vertical one. The stick consists of a rectangle that occupies a fourth of the cell in the thickness dimension and the whole side length in the length dimension.
A play button click runs the algorithm for one step. Each step adds a reverse-oriented stick at each end of the existing sticks anywhere where a cell isn't already occupied. All updates are done simultaneously. Any cell that gets both directions of sticks gets the union (AND). Visual updates to grid are done by randomly picking a cell to update. Cadence is 0.5 seconds for each update (ease-in). There is no time between the animations of updates.
A double click starts an automatic run, where there is a second-long gap between the rounds of the algorithm. Another tap on the play button stops the automatic run. The symbol of the play button is always the play button, no matter the state.
There is an 'x' button which clears the grid. It can be pressed at any time. If automatic run is in progressm it is stopped before clearing the grid.

### UI

Rectangular grid of 20x20 cells on the left, the buttons in a spaceous sidebar on the right. The play button is on the top.

**Simulation**
Mountain erosion. Start with Perlin noise and cast particles like rain drops on every cell from above. Apply force according to the gradient to the particles falling after which erode the path taken.

**Colour / rotation**
Black polka dot disk spun up has a gradient because of rotational speed difference. A disk can be created with coloring that creates a single shade of color when spun. A seemingly random collection of color blots on a disk creates a gradient (for example the rainbow) when spun.

**Unity**
Kolme pistettä koordinaatistossa. Jokaiselle lasketaan seuraava piste kertomalla x:n ja y:n arvot etäisyydellä toisiin pisteisiin. Kolmion kulman vasemmalla sivulla kerrotaan x ja oikealla y. Recursive.

**Snake game**
Snake can eat itself, and the game doesn't end. Instead the snake splits into multiple snakes. Options: the newly created snake is controlled by the computer, or a second player enters the game.
