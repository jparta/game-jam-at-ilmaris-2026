# Plain



**Art, kinetic sculpture, light & shadow**
Above, a led bulb with multiple point lights (emitters). A small aperture between the light and a surface creates an image of the light on the surface. Intersecting fingers or branches create apertures where light is able to penetrate in a narrow column. Moving the obstructing appendages creates apertures in different spots. Dynamic light experience! Experiment: multiple layers of obstruction, different patterns, different distances, multiple lights, different arrangements of point lights, interaction of coloured lights, changing intensity/color, hanging/swinging lights.

**Neural networks / linguistics**
Create a "new alphabet" or "new set of digits". Use a digit / alphabet recognizer (like ones developed for the MNIST challenge) to create a new set of symbols that the recognizer confidently and overwhelmingly assigns to a single existing symbol category. Are the newly created symbols recognizable as derivative from the existing ones? Are the new symbols distinguishable from each other? What makes a set of symbols mutually distinguishable?

**Art, image generation**
Start with a prompt. Iterate: 1. Generate image with prompt. 2. Generate caption for image, and use as prompt. See how the image evolves.

**Machine learning**
Branching generation of content. Images are generated with a method like VQGAN+CLIP. The iteration is stopped every so often to give the user an option of branches to choose from. Each branch is evolving in its own direction. Branches are created according to some rule, for example every time a branch is pruned because of user feedback. This method should give better control over the style of the final picture.

**Visual 2D simulation**
The viewport is filled with a grid. Each node is associated with a layer and a color, and it is either alive or dead. A color function defining a gradient is chosen. At the beginning all nodes are alive and the topmost layer is shown; the edges start dying, with the lower ones following in succession. The layer below is revealed as the topmost one shrinks into a blob and then disappears. All the while the colors of the layers change according to the color function. Variables: type of grid, resolution, speed of dying, interval between layers starting, color function, dying algorithm.

**Visualization**
Visualise OEIS integer sequences with a turtle: odd means turn left and even turn right, or the reverse.

**Turtle**
Turtle turns left/right based on, for example, (i = 1, right if i prime, else left, i += 1). When in the same line again, thicken the line or make it more opaque.

**Kinetic art installation**
Vat with sand. Horizontal plane gantry with head addressable to any (x, y) point. Spray cans of various colours on gantry head. Ball bearing on sand. Every N seconds repeat: 1. Spray pattern on sand. 2. Let dry. 3. Bearing completes a pattern of its own, in the process messing up the painted pattern.

**Interactive art: sink**
Normal looking sink cabinet with a tap continuously flowing. This is until someone extends their arm into the sink, at which point the flow suddenly stops. The water is recycled by being pumped from a container to the tap; flow diverted back with a t-junction and solenoid so the pump never stops and the sound stays consistent. The flow is stopped by a signal from a motion sensor, similar to a normal tap but in reverse.

**Audio installation**
Play 360 audio from speakers in different places. When you move between the speakers, the constructive and destructive interference changes.

**Audio effect**
Pick audio frequency bands, average the intensity and reconstruct the original using the averages at the middle point of each band.

**Simulation**
Sound sources are rotating around a circle. A listener is located off-center. What does the listener hear? Variables: radius, tangential speed, location of listener.

**Code Parliament with LLMs**
Video stream where participants suggest prompts to apply to a coding challenge. The stream shows a code editor, and the participants attempt to steer the program in the correct direction. Steering is done by voting on proposed prompts for code-writing/-editing LLMs. Other actions could include code reverts, running commands. Prompts are proposed by participants with high reputability. Reputability could be gained by voting on prompts whose changes are not reverted.

**LLM evaluation**
Have LLMs play a hot or cold word game where they input a guess, and the feedback is how close the word is to the hidden word (ranking, in semantic space).

**Secret rules**
A subreddit is moderated completely automatically, but the rules are secret. Contributors must find out the rules and post and comment accordingly.

**Snake game**
Snake can eat itself, and the game doesn't end. Instead the snake splits into multiple snakes. Options for how the snakes are controlled: the newly created snake is controlled by the computer, or a second player enters the game.

**Poshifier**
Transform text into a more sophisticated thing. For example: Actually -> in fact.

**Phonetics**
Muuta teksti foneettiseksi esitykseksi ja takaisin (mikä tahansa sana jolla on sama foneettinen esitys).

**LSTM**
LSTM to determine if a phrase is a sanamuunnos.

**Translation drift**
Jos sanan kääntää esim. englanniksi, sillä voi olla monia merkityksiä. Kuinka erilaiseen sanaan voi päätyä jos kääntää edestakaisin?

**Generate new surnames**
Find common suffixes / prefixes. Combine affixes with nouns.

**Toki Pona**

**Constrained writing**
Python writing: quotes or advertisements using python syntax (MUST RUN, not interesting otherwise).

**Hex words** (DEADBEEF, CAFEBABE)

**Audio cipher**
Make an audio glide for finding out a mapping for Paulstretch. Based on the mapping create an encrypted audio message which is decoded by doing a Paulstretch with specific parameters. Alternatively use a genetic algorithm to find an encoded message that maps as closely to the message as possible.

**Voice to MIDI to hide a message**

**Music**
LSTM on hymns (virret) (more predictable than many other genres).

**Emoji translation**
Reddit bot that matches every word from a comment with an emoji.

**Accent to Vector, Vector to Accent** (speech synthesis)
Explore the latent space of accents.

**Ääniohjattu sovellus** esim. papukaijoille ja muille ääniä oppiville eläimille sekä vauvoille. Helposti ohjattavia ja opittavia asioita, esim. musiikkia.

**Pareidolia**
Generate randomized images and have image recognizing software scan them and find those with recognizable patterns.

**Color**
Black polka dot disk spun up has a gradient because of rotational speed difference. A disk can be created with coloring that creates a single shade of color when spun. A seemingly random collection of color blots on a disk creates a gradient (for example the rainbow) when spun.

**Far away color**
Color farthest away in rgb channels (consecutively find the farthest away color, n new colors, every time farthest from the previous).

**Video painting with keyframes**
Edit individual video frames and interpolate in between using point tracking etc.

**Tracking**
Track points in a video and produce a dynamic shape using them, the concave hull for example.

**Border for images**, joining them to the background: for every pixel on the outside that has not been filled in, take the closest pixels on the previous layer of the image/border and use a distribution to get that pixel's value. Then adjust the RGB values proportionally so that we get the desired background color at the given border width.

**Dots**
Dots are placed on a background in a random pattern. Every time a dot is added, the view is zoomed out to meet a density criterion.

**Data visualization**
Animate Wikipedia edit history in formatted style (show it as it appears on the website). Make it so you can scroll through the article. Try to keep the same section visible as updates are made. If the whole visible section was edited, keep the scroll-through at the same point (as in % scrolled through).

**Simulation**
Mountain erosion. Start with Perlin noise and cast particles like rain drops on every cell from above. Apply force according to the gradient to the particles falling after which erode the path taken.

**Differentiation simulation**
Creatures start from the center and do random walks. Their differentiation is shown as color, and when they meet during their random walks, they can breed if they aren't too different. A child has the average differentiation of its parents, mutated. The camera zooms out as the creatures move away from origin, such that there is always a border of white on every side.

**Swarm simulation**
Init a random direction and speed for swarm, with variation. Log closest agent A for every agent and distances to them, then apply a force in the direction of A proportional to q*10^f.

**Networks**
Create a random graph based on loops: 1. Decide on the number of nodes n. 2. Loop k times: sample nodes from {0...n} until there is a repetition, this makes loop L; add edges in L to graph.

**Math / visual**
Setting two striped, otherwise see-through sheets on top of each other at an angle produces a periodic (Moiré) pattern. What is the relation between the angle between the sheets and the period of the resulting pattern?

**Mosaic**
Given a number of pictures (rectangles), how can you fit them into a mosaic where all sides meet another, with minimal stretching. 1. Outermost sides don't have to be flush. 2. All sides flush, rectangular mosaic. 3. All sides flush, square mosaic.

**Creativity enhancement**
Brain activity reading informs a computer system in which direction to control the stimulus presented to the user. For example, a reader cap provides signals about brain activity, it is interpreted as a boredom signal, and the system adjusts a computer game to maintain an optimal level of boredom (loss of control by the task-oriented, higher-functions-responsible parts of the brain).

**Stroop-ish**
Peli jossa esim. pitää liikuttaa hiirtä ylös jos ääni ja väri eivät vastaa.

**Generative lines**
Arpoo värin ja jakson jokaiselle näytön viivalle, goxy 1 kohtaan, viivaa vähän, jakso ja lisää. Seuraavan viivan goxy ja tauko, repeat.

**BrainFuck mapping**
Map binary numbers (0, 1, 00, 01, 10...) to BrainFuck commands (>, <, +...) by finding the closest occurrence rate. To produce a valid program, close loops by adding the necessary amount of braces to each end of the sequence. Can also be used to change the same byte data continuously by using in the next mapping the occurrence of bit sequences in the produced code.