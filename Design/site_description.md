
# Terminology

Exper: The experiencer. User that uses the site.



# The site

The site is extremely minimalistic. There is no text, anywhere, including the experiences. Not even on buttons.

The site has one page. The page has a grid 2 x n of rectangles, each containing a thumbnail for an experience. There should be only as many rectangles as there are experiences ready. The grid should not cause scrolling, meaning each rectangle should be small enough that they fill the screen, with whitespace each rectangle and on the sides of the grid. The thumbnails should start with having the number of black blocks corresponding to the index + 1 of the rectangle.

When you click an experience, it expands to fill 80% of the width of the page.

Experiences start out with minimal graphics, black and white, and blocky. All of the design comes from the descriptions of the experiences in this file. All design has to come from the descriptions.





# The experiences


**Secret rules**

There is an input line in the middle of the screen. It fills with characters when exper writes.

Enter submits. The submitted text is checked against a secret rule. A thick circle or cross symbol appears based on whether the submission aligned with the rule.

The rules have a rough a fine component, such as rough:"there must be 2 or 3 words","each word must have 3 letters" and fine:"there must be fewer than 3 instances of the letter e". Note that these rules are not very good examples. There is a fine line between a rule that is fun to figure out and annoyingly difficult. The purpose of having both rough and fine rules is to make it fun to figure out what the rules are.

When an empty line is presented, the new rule is chosen randomly from a list whose length is based on the diffculty level. Each rule is associated with a unique and recognizable symbol.

The correct / incorrect symbol appears on the left side of the line. The rule symbol appear on the right side. Each element is evenly padded on all sides (meaning the distance to the elements around it are equally far away, in x and y separately). Basically everything is in line horizontally, in the middle of the screen in y, separated in the x.



**Networks**
Create a random graph based on loops: 1. Decide on the number of nodes n 2. Loop k times: sample nodes from {0...n} until there is a repetition, this makes loop L; add edges in L to graph.


**Cellular automaton**
Sticks (-,|) are placed on the grid. Other direction sticks are created at the ends of the sticks if those squares are empty.


**Simulation**
Mountain erosion. Start with Perlin noise and cast particles like rain drops on every cell from above. Apply force according to the gradient to the particles falling after which erode the path taken.


**Colour / rotation**
Black polka dot disk spun up has a gradient because of rotational speed difference. A disk can be created with coloring that creates a single shade of color when spun. A seemingly random collection of color blots on a disk creates a gradient (for example the rainbow) when spun.


**Unity**
Kolme pistettä koordinaatistossa. Jokaiselle lasketaan seuraava piste kertomalla x:n ja y:n arvot etäisyydellä toisiin pisteisiin. Kolmion kulman vasemmalla sivulla kerrotaan x ja oikealla y. Recursive.


**Snake game**
Snake can eat itself, and the game doesn't end. Instead the snake splits into multiple snakes. Options: the newly created snake is controlled by the computer, or a second player enters the game.