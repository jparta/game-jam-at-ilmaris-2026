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
