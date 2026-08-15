Pick gamifiable ideas, even if it doesn't feel like a game as written, but does with some additions / mechanics around the core idea

**Art, kinetic sculpture, light & shadow**
Above, a led bulb with multiple point lights (emitters). A small aperture between the light and a surface creates an image of the light on the surface. Intersecting fingers or branches create apertures where light is able to penetrate in a narrow column. Moving the obstructing appendages creates apertures in different spots. Dynamic light experience! Alternatively, the light can be moved. Experiment: multiple layers of obstruction (different patterns, different distances from light and surface creates different sized patterns), multiple lights, different arrangements of point lights, different angles, interaction of coloured lights, changing lights (intensity, color), hanging / swinging lights.

**Neural networks / linguistics**
Create a "new alphabet" or "new set of digits". Use a digit / alphabet recognizer (like ones developed for the MNIST challenge) to create a new set of symbols that the recognizer confidently and overwhelmingly assigns to a single existing symbol category. Are the newly created symbols recognizable as derivative from the existing symbols? Are the new symbols distinguishable from each other? Create multiple sets of new symbols, and see if there is some correlation between how mutually distinguishable the symbols within each set are and the characteristics of each set? What makes a set of symbols mutually distinguishable?

**Art, image generation**
Start with a prompt. Iterate: 1. Generate image with prompt 2. Generate caption for image, and use as prompt. See how the image evolves.

**Machine learning**
Branching generation of content. Images are generated with a method like VQGAN+CLIP. Here the iteration is stopped every so often to give the user an option of branches to choose from. Each branch is evolving in its own direction, slightly different from the rest. Branches are created according to some rule, for example every time a branch is pruned because of user feedback (-> constant number of branches). This method should give better control over the style of the final picture.

**LLM evaluation**
Have LLMs play a hot or cold word game where they input a guess, and the feedback is how close the word is to the hidden word (ranking, in semantic space).

**Code Parliament with LLMs**
Video stream where participants suggest prompts to apply to a coding challenge. The stream shows a code editor, and the participants attempt to steer the program in the correct direction. Steering is done by voting on proposed prompts for code-writing/-editing LLMs. Other actions could include code reverts, running commands. The prompts are proposed by participants, perhaps ones with high reputability. Reputability could be gained by voting on prompts whose changes are not reverted.

**Interactive art: sink**
Normal looking sink cabinet with a tap continuously flowing. This is until someone extends their arm into the sink, at which point the flow suddenly stops. The water is being recycled by being pumped from a container to the tap. The flow is stopped by a signal from a motion sensor, similar to a normal tap but in reverse.

**Kinetic art installation**
Vat with sand. Horizontal plane gantry with head addressable to any (x, y) point. Spray cans of various colours on gantry head. Ball bearing on sand. Every N seconds repeat: 1. Spray pattern on sand 2. Let dry 3. Bearing completes a pattern of its own, in the process messing up the painted pattern.

**Visualization**
Visualise OEIS integer sequences with a turtle: odd means turn left and even turn right, or the reverse.

Turtle turns left/right based on, for example, (i = 1, right if i prime, else left, i += 1) or (i = 3, left if the ith prime is on left side of the closest number divisible by six, else right, i += 1). When in the same line again, thicken the line or make it more opaque.

**Visual 2D simulation**
The viewport is filled with a grid. Each node is associated with a layer and a color, and it is either alive or dead. A color function defining a gradient is chosen. At the beginning, all nodes are alive. The topmost layer is shown. The edges of the top layer start dying, with the lower ones following in succession. The layer below is revealed as the topmost one shrinks into a blob and then disappears. All the while, the colors of the layers change according to the color function. Variables: type of grid, resolution, speed of dying, interval between each layer starting dying, color function, dying algorithm.

**Audio installation**
Play 360 audio from speakers in different places. When you move between the speakers, the constructive and destructive interference changes.

**Audio effect**
Pick audio frequency bands, average the intensity and reconstruct the original using the averages at the middle point of each band.

**Simulation**
Sound sources are rotating around a circle. A listener is located off-center. What does the listener hear? Variables: radius, tangential speed, location of listener.

**Simulation**
Mountain erosion. Start with Perlin noise and cast particles like rain drops on every cell from above. Apply force according to the gradient to the particles falling after which erode the path taken.

**Networks**
Create a random graph based on loops: 1. Decide on the number of nodes n 2. Loop k times: a. Sample nodes from {0...n} until there is a repetition, this makes loop L b. Add edges in L to graph.

**Snake game**
Snake can eat itself, and the game doesn't end. Instead the snake splits into multiple snakes. Options: the newly created snake is controlled by the computer, or a second player enters the game.

**Geography game**
Player is presented with a city, country, etc. and a map. The task is to have as much of the geographical feature in question within the map view. Points are given based on the map zoom level.

**A subreddit is moderated completely automatically, but the rules are secret.** Contributors must find out the rules and post and comment accordingly.

**A game where the player does something** (fighting, puzzle solving, etc.) and they get data streams about the state of the game. Then the player can make an algorithm that interprets the data and helps the player in the game (by doing actions automatically, providing abstraction of data, etc.).

**Generate randomized images and have image recognizing software scan them and find those with recognizable patterns.**

**Poshifier**: transform text into a more sophisticated thing. For example: Actually -> in fact

Muuta teksti foneettiseksi esitykseksi ja takaisin (mikä tahansa sana jolla on sama foneettinen esitys).

**Voice to MIDI to hide a message**

Make an audio glide for finding out a mapping for Paulstretch. Based on the mapping create an encrypted audio message which is decoded by doing a Paulstretch with specific parameters. Alternatively use a genetic algorithm to find an encoded message that maps as closely to the message as possible.

**Accent to Vector, Vector to Accent** (speech synthesis). Explore the latent space of accents.

**Ääniohjattu sovellus** esim. papukaijoille ja muille ääniä oppiville eläimille sekä vauvoille. Helposti ohjattavia ja opittavia asioita, esim. musiikkia.

**Peli jossa esim. pitää liikuttaa hiirtä ylös jos ääni ja väri eivät vastaa** tai jotain.

**Generate new surnames**: find common suffixes / prefixes, combine affixes with nouns.

**Toki Pona**

**A website where people can point out special (or not so special) properties of numbers.** Similar collaborative project: https://sidewaysdictionary.com/

**Web app**: Show for each country which other countries are most similar in shape. View modes: real size and scaled to same area. Match modes: map rotation and rotation-invariant.

**Given a number of pictures (rectangles), how can you fit them into a mosaic** where all sides meet an other, with minimal stretching. 1. Outermost sides don't have to be flush 2. All sides flush, rectangular mosaic 3. All sides flush, square mosaic.

**Border for images, joining them to the background**: for every pixel on the outside that has not been filled in, take the closest pixels on the previous layer of the image/border and use a distribution (gaussian?) to get that pixel's value. Then adjust the RGB values proportionally so that we get the desired background color at the given border width.

**Video painting with keyframes**: Edit individual video frames and interpolate in between using point tracking etc.

**Track points in a video and produce a dynamic shape using them**, the concave hull for example.

**Tracing of a moving shape** (trace outline of a shape while it's moving).

**Data visualisation**: Animate Wikipedia edit history in formatted style (show it as it appears on the website). Make it so you can scroll through the article. Try to keep the same section visible as updates are made.

**Differentiation simulation**: creatures start from the center, and do random walks. Their differentiation is shown as color, and when they meet during their random walks, they can breed if they aren't too different. A child has the average differentiation of its parents, mutated. The camera zooms out as the creatures move away from origin, such that there is always a border of white on every side.

**Swarm simulation**: Init a random direction and speed for swarm, with variation. Log closest agent A for every agent and distances d to them, calculate mean of distances x and add values f = d/x for every agent. For every agent: apply a force in the direction of A and proportional to q*10^f.

**Cellular automaton**: Sticks (-,|) are placed on the grid. Other direction sticks are created at the ends of the sticks if those squares are empty.

**Continuous subdivision turtle**

**Matchstick sort of fractal**

**Dots are placed on a background in a random pattern.** Every time a dot is added, the view is zoomed out to meet a density criterion.

**Unity**: Kolme pistettä koordinaatistossa. Jokaiselle lasketaan seuraava piste kertomalla x:n ja y:n arvot etäisyydellä toisiin pisteisiin. Kolmion kulman vasemmalla sivulla kerrotaan x ja oikealla y. Recursive.

**Arpoo värin ja jakson jokaiselle sysänmonitorin viivalle**, goxy 1 kohtaan, viivaa vähän, jakso ja lisää, viivaa, seuraavan viivan goxy ja tauko, repeat.

**Black polka dot disk spun up has a gradient** because of rotational speed difference. A disk can be created with coloring that creates a single shade of color when spun. A seemingly random collection of color blots on a disk creates a gradient (for example the rainbow) when spun.

**Miten maalien sekoittaminen toimii valon taajuudella**

**Eläinten kuviot** https://www.youtube.com/watch?v=alH3yc6tX98

**Math problem**: Setting two striped, otherwise see-through sheets on top of each other at an angle produces a periodic (Moiré) pattern. What is the relation between the angle between the sheets and the period of the resulting pattern?

**Bussipysäkkileikki-simulaatio**: Khan.js sinillä ja cosinilla henkilöt, funktio jolla palautetaan koordinaatit henkilön numeron mukaan, viivat katsomislinjan mukaan, erivärinen viiva jos katsovat toisiaan, normaalijakauma jossa keskikohta rinkiä vastapäätä olevassa ihmisessä, simuloi ja tee tuloksista histogrammi.

**Simulate dining hall voice volume**: you want to be heard, but raising your voice causes the general noise level to raise, and so on. Take into account where the conversation partners are situated.

**Photography**: What kind of photographs do you get if you fill a pinhole camera with mist?

**Photography**: When it rains when it is dark, and the rain drops hit a puddle, the tiny splashes look isotropic if a light is reflected off the puddle. This is very nice, but you could bring the effect out better by layering multiple shots of splashes.

**Cross eye image color channels separated**

**Erasable ink on paper, heat treat** (erases the ink), use an air duster to cool it down (ink blot).

**Spray paint the inside of a clear tube with different colors**

**Blender**: kirjoita vinoon laittamalla vinossa olevan palanen 'päälle' background image jossa on tekstiä ja maalaa panee tekstin mukaan.

**Rotational mapping of a sphere/object** → Solid that has a smooth rotational opaqueness gradient when filled with a semi-transparent material.

**Creativity enhancement / Deep tech**
Brain activity reading informs a computer system in which direction to control the stimulus presented to the user. For example, a reader cap provides signals about brain activity, it is interpreted to a boredom signal, and the system adjusts a computer game to maintain an optimal level of boredom.

**Neurology / BCI**
Learn at the speed of thought. Reward user visually and with audio for recall. Confirm recall using BCI. 1. Give user prompt in the form of image, text, or sound. 2. Wait until a concept semantically close to the 'ground truth' is recognized to be prominent in the mind of the user. 3. Reward user.