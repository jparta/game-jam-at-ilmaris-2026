# The site: technical notes

## Selection page

site/src/index.html is one plain page with no build step. The experiences are picked from bubbles: buttons shaped as slightly vertically squished ovals (until 2026-11-30, squares), whose homes are fixed fractions of the screen (BUBBLE_HOMES), in path order (EXPERIENCES). Opening an experience puts its page in an iframe inside a holder that grows from the bubble to fill the screen (0.6 s), its corners going from the oval's to square, and shrinks back on closing.

## Boundary between the site and an experience (2026-11-30)

The site knows only each experience's page address. It does not read or change anything inside the experience's page (decided by the human: messages, for less coupling). Earlier, the site hid the experience's settings panel by adding a style to the experience's page, and listened for Esc and Ctrl+K inside it; both are gone.

- Site to experience: the address. The site adds `controls=hidden` (the experience starts with its settings panel hidden) and `loaded=<time>` (so the browser never shows an older cached copy).
- Experience to site, with `window.parent.postMessage`:
  - `{ type: "exit" }` when Esc is pressed inside the experience. The site goes back to the squares.
  - `{ type: "objective-complete" }` when the experience's objective is done, and again whenever the experience loads with its objective already done, so the site's unlocks stay in step with the experience's own progress.
- The site accepts a message only from the currently opened frame (`event.source`).
- Each experience handles Ctrl+K itself (shows or hides its own panel). Esc on the squares' page itself also closes the opened experience.
- Each experience has its own copy of the few lines that do this, in the same way each prototype has its own copy of the settings panel code (no shared module).

## Progress

(Resetting changed on 2026-11-30, see "Progress reset number" below; the next paragraphs describe the earlier wipe where they mention localStorage.clear().)

The site keeps `jam-progress` in localStorage: `{ version: 1, unlockedCount }`. "objective-complete" from the experience at path position i makes unlockedCount at least i + 2 (capped at the number of experiences). Each experience keeps its own objective progress under its own key (see each experience's technical.md).

A square that unlocks while its experience is away is updated once the opened experience has shrunk back (after 0.6 s); its background color changes from the locked blue to grey along an ease-in-out curve over 0.8 s. Thumbnails are not built yet, so there is no thumbnail to fade in.

For playtesting: `?unlock-all` unlocks everything without saving; `?reset-progress` clears everything the site and the experiences keep in this browser (localStorage.clear(); they share one origin).

Checked on 2026-11-30 in headless Chrome: from cleared progress, completing Snake's objective (a lengthened player snake) unlocked Map of Meaning, three words in Map of Meaning unlocked Unity, three scenarios in Unity (started by real clicks) unlocked Vantage; Esc inside each experience closed it; the panel was hidden in the site and shown by Ctrl+K inside the experience; the playtest page still shows the panels; the unlocked square's color was halfway at 0.3 s after closing.

Playtesting panel (2026-11-30): Ctrl+K on the squares' page shows or hides a small panel with "reset progress" (the same as `?reset-progress`: clears everything in localStorage, since an experience whose objective is done would otherwise tell the site again when it loads) and "unlock all" (saves every square as unlocked, unlike `?unlock-all`, which doesn't save). Inside an opened experience, Ctrl+K reaches the experience's own panel instead, because the experience's frame has the keyboard focus.

Unlock timing (2026-11-30): the newly unlocked square's color change takes 1.6 s (was 0.8 s; the human asked for twice as slow). The experiences' splash now comes on over 0.6 s with a smoothstep curve before the 1.5 s fade back (it used to start at full color at once); each experience has its own copy of this code.

Unlock timing, later the same day: 2.4 s (1.5 times the 1.6 s, asked for by the human). Reset buttons in all experiences fade out over 1.5 s (half of before) and still fade in over 3 s.

## Floating bubbles (2026-11-30)

Each bubble's home is set with left and top; its floating offset from home with a CSS transform, updated every animation frame. Every frame, a bubble accelerates toward its floating target (a random point, evenly spread over the disc of the floating radius around home, picked again every "floating target" seconds ± half) with a spring, is slowed by damping, and, while the pointer is within the avoiding radius of its center, is pushed straight away from the pointer: the full push at the pointer, none at the radius. Its distance from home is capped at "moves at most", and the outward part of its velocity is dropped at the cap, so it can be caught. Lengths are in vmin (1% of the screen's shorter side). The motion pauses from the moment an experience opens until it has shrunk back, so the growing and shrinking start and end at the bubble.

Settings are in the playtesting panel (Ctrl+K), in categories, with copy, paste and defaults; they reset on reload. Starting values (the agent's, untuned): width 16 vmin, height 0.92 of the width, floating radius 2 vmin, new target every 2.5 s, spring 3 per s², damping 2.5 per s, avoiding radius 20 vmin, push 600 vmin per s², at most 12 vmin from home.

Checked on 2026-11-30 at 1280 x 800: a bubble is 128 x 118 px; floating alone it stayed within 2.1 vmin of home over 10 s; with the pointer 30 px from its center it reached the 12 vmin cap within half a second and stayed there while the pointer stayed; after the pointer left it settled back within about 1 vmin in 2 s; motion paused while an experience was open and resumed after closing.

Thumbnails: not built; the way to make them is a question to the human.

## Progress reset number (2026-11-30)

Decided by the human (option B in the Q&A): resetting no longer wipes the browser's storage. The site's progress is `{ version: 1, unlockedCount, resetCount }`; resetCount was added without changing the version (missing counts as 0). "reset progress" in the panel and `?reset-progress` raise resetCount by one and lock everything but the first experience. The site opens an experience with `progress-reset=<resetCount>` in its address. Each experience with an objective keeps the number it last saw as `resetCount` inside its own stored progress; when the address carries a different number, it clears its own progress (and stores the new number) before anything else, including before telling the site that its objective is done. Without the number in the address (the playtest page), nothing is reset. The site never reads or writes the experiences' storage. Checked: with Snake's objective stored as completed, a reset and then opening Snake cleared Snake's progress, and Map of Meaning stayed locked; opening Snake again cleared nothing more.

## Floating bubbles: pull home instead of a cap (2026-11-30)

The cap on the distance from home is gone (decided by the human). Beyond the floating radius, a pull back home is added: home pull x vmin x (distance beyond the floating radius in vmin)^exponent, toward home. Starting values (untuned): 6 and exponent 2. With the pointer 20 px from a bubble's center, the bubble settled at about 8 vmin from home.

## Thumbnails (2026-11-30)

Two kinds, to compare (decided by the human: A and B from the Q&A), chosen in the panel's "Thumbnails" category (default "still"); locked bubbles show none, and a thumbnail fades in over 2.4 s when its bubble unlocks.
- still: site/src/thumbnails/<experience id>.jpg, 1280 x 800 JPEG screenshots (7 to 73 KB) taken in headless Chrome with the experiences' panels hidden: Snake with 5 computer snakes added, after 7 s; Map of Meaning with "light" typed, after 16 s; Unity's one leader and two followers with three dots placed, after 6 s; Vantage with 40 dots added. Shown as the bubble's background, covering the oval. The capture script is the agent's headless Chrome tool (not in the repo yet); retaking is needed when an experience's look changes.
- live: each unlocked bubble holds an iframe of the experience at 1280 x 800, scaled down to cover the oval, with its panel hidden and without the reset number in its address (so it never resets progress). It runs without input, so Map of Meaning shows its empty typing screen and Unity waits for dots unless it happens to pick the two-leader scenario; making them show something would need a thumbnail mode in each experience, a change to the site-experience interface. The frames are removed when switching away from live.

## Changes on 2026-11-30 (evening)

- Defaults: the human's pasted settings (bubbles 13 vmin wide, 0.75 as tall, floating radius 3, thumbnails none, and the rest).
- The playtesting panel closes when an experience opens (it stayed over the experience, a bug reported by the human).
- Ring: a thumbnail is inset by "ring ... pixels" (default 4), so the bubble's own color frames it. The human asked for thicker bubble borders, in general and with a thumbnail; the bubbles have no border of their own, so the agent read this as the edge around a thumbnail. What border shows without a thumbnail is a question to the human.
- Iridescence (the human's pick from the shimmer options): a ::after layer on each bubble with a slowly turning conic gradient of faint colors, blended with "overlay", over the thumbnail too. Sliders: strength (opacity, default 1) and seconds per turn (default 12). The ring and the shimmer are CSS variables set from the settings.

Thumbnails removed (2026-11-30, decided by the human): the "Thumbnails" sections above describe what was removed. The bubbles have no thumbnail layer, no ring, and the panel has no thumbnail setting; the shimmer stays.
