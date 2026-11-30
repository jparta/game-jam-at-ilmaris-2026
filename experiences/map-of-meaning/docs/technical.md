# Map of Meaning: technical notes

## Research: Wiktionary as the source of translations (2026-11-28)

The human chose live requests to Wiktionary (option 1) as the starting point, as the fast way to get the experience working. Option 2 stays as a possible later replacement.

The site is static and hosted on GitHub Pages, so it has no server of its own. Any translation source has to work either from the visitor's browser directly or be prepared ahead of time and shipped as files with the site.

### Option 1: Wiktionary's live API from the browser

- Wiktionary runs the standard MediaWiki API at https://en.wiktionary.org/w/api.php.
- Requests from other websites are allowed without logging in when the request includes the parameter `origin=*`. The response must be requested as JSON with `format=json`.
- There is no endpoint that returns translations directly. The translations are extracted from each word page's raw wiki markup, where they sit in "Translations" sections as templates such as `{{t|fi|sana}}`, `{{t+|de|Wort}}`, `{{tt|...}}` and `{{tt+|...}}` (checked on the page "light").
- Rate limits (Wikimedia's "Wikimedia APIs/Rate_limits" page, read 2026-11-28): limits are per minute and new in 2026, "subject to experimentation and change". Requests from a web browser by a visitor who is not logged in: 200 per minute. Clients identified only by IP address ("unidentified"): 10 per minute. The page does not say how a request is classified as coming from a browser. Going over returns HTTP 429, usually with a Retry-After header; without one, wait at least 5 seconds or back off exponentially. At most 3 requests at once is recommended.
- Identification: browser code can't set the User-Agent header. Wikimedia's User-Agent policy asks browser code to send an `Api-User-Agent` header instead. Tested 2026-11-28: the API's cross-origin check (preflight) accepts that header with `origin=*`.
- Not tested: actually hitting the limit. One tree at depth 3 makes roughly 30 to 70 requests, so a visitor exploring quickly could approach 200 per minute.

### Option 2: Kaikki.org pre-extracted data

- Kaikki.org publishes Wiktionary content already extracted into structured JSON, one entry per line, made with the open-source tool wiktextract.
- The English extraction includes translations into other languages, attached to the specific meaning (sense) of the word when Wiktionary provides that. Each translation has at least a language code, a language name, the sense, and the translated word.
- The data is refreshed regularly. The copy seen on 2026-11-28 was extracted on 2026-10-30.
- The files are very large (the full extraction needs about 120 GB of memory to load), so using it would mean a build step that trims the data down to only what the experience needs.
- Not confirmed: the exact download sizes, the current download addresses (some older download links are marked deprecated), and whether the files can be loaded directly from another website.

### Licence

Wiktionary content, and therefore Kaikki's data, is available under CC BY-SA and GFDL. CC BY-SA asks for credit to the source, a link to it, the licence's name with a link, and a note if the material was changed. Share-alike applies to material we adapt and publish ourselves, such as a dataset derived from Wiktionary; showing the live data with credit does not create such a dataset. This is a practical reading, not legal advice.

## Prototype (updated 2026-11-28, fourth round)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

### Data: live requests to Wiktionary

All data comes from the English Wiktionary, requested live from the browser through the MediaWiki API (`action=parse`, `prop=wikitext`, `origin=*`). Responses are cached in memory for the page's lifetime.

- Requests: at most 5 at once, and request starts at least 100 ms apart (600 a minute), so short bursts go fast. Right after each request is sent, the requests sent in the last 30 seconds are counted and doubled, giving the expected requests per minute. If that reaches the limit (200 a minute for a browser visitor who isn't logged in), the spacing between request starts grows by 5%; otherwise it shrinks by 5%, back toward 100 ms (the shrinking is the agent's addition: the human specified only the growth). In a headless test, looking up "light" to depth 5 sent 116 requests in 30 seconds, the spacing grew to 229 ms, and no answer was rate limited. Each request sends `Api-User-Agent: MapOfMeaning/0.1 (browser game prototype)`, with no personal or project details. If an answer is still rate limited (HTTP 429 or 503, or the API error `ratelimited`), the request is retried in its turn, up to 4 attempts in all; only when the answer has a Retry-After header do all requests pause for that long, as Wikimedia's policy asks. The readout shows the current spacing, the requests sent in the last 30 seconds, and counts rate-limited answers.
- An English word's neighbours are its translations. They come from the "Translations" tables in the English section of its page. Long entries keep some tables on a "word/translations" subpage; those are read first, to keep the entry's own order. For each chosen language, the first translation from each of the first two sense tables is used, so at most two per language. Unchecked tables (`checktrans-top`) are skipped.
- A word in another language has English words as neighbours. They come from the links in the definition lines (`# ...`) of that language's section on the English Wiktionary page, at most three. An inflected form without definitions of its own (`inflection of|fi|valo|...`) uses its base word's definitions.
- The typed word's language: English if its page has English translation tables; otherwise the first chosen language (by default Finnish, German or French) whose section exists on the page. If neither, the word is not found: the typed text flashes red for 0.8 seconds and stays, so it can be corrected. A word that is found but has nothing to show (no translations into the chosen languages, or no English glosses) flashes red the same way; for example "Garfield", whose translation table has no Finnish, German or French entries.

### Network layout

The human chose the network over the tree; the tree code was removed (it is in git history, commit f98d75d).

One node per word and language. A translation to a word already shown only adds a line, so back-and-forth translations show up as loops. The layout is force-directed, and the typed word stays fixed in the middle:
- Every pair of labels pushes apart. The push depends on the gap between the two label boxes (word plus language code, with 6 units of padding), not between their centers, so long words keep their distance too.
- Every line pulls its two ends toward 150 units apart.
- Labels that still overlap after a step are moved apart directly, along the axis where they overlap least. The typed word doesn't move, so the other label takes the whole correction.

In a headless test of "light" at depth 3 (64 labels), no two labels overlapped. Labels sit on a white patch so lines don't run through the letters. A node's depth is the step at which it was first reached.

### Behaviour

- Words are drawn in Cambria Bold. Cambria is installed with Windows and Microsoft Office, and is not loaded from the web; where it is missing, Georgia is used.
- Typing and scrolling are read from the whole window, so no click is needed first. Enter looks the word up.
- Nodes appear one at a time, breadth first, as their data arrives.
- The up and down arrow keys change the depth, from 1 to 8; up adds a level (2026-11-30; it was the vertical scroll before). Requests for deeper levels start when the depth grows.
- New words appear one at a time, 0.12 seconds apart. That interval was adjustable (horizontal scroll and a slider) until 2026-11-30; the human removed it.
- The view zooms and pans to fit every visible label, keeping at least 5% of the view's width (and height) between the labels and the edges. It never zooms in past 100%.
- The exper can move the view (2026-11-30): on a trackpad, two fingers pan and pinching zooms; with a mouse, the wheel zooms and dragging pans. Zooming keeps the point under the pointer in place, from x0.05 to x4. Once the exper moves the view, the automatic fitting stops until a new word starts or typing resets the view. The browser reports a pinch as a wheel event with ctrlKey set. A mouse wheel and a two-finger scroll are both plain wheel events; a mouse wheel is told apart by its coarse steps (line or page units, or purely vertical whole steps of 50 pixels or more), so a very fast two-finger swipe can zoom instead of pan.
- Typing a new character after a network is shown clears it and starts a new word.
- A reset button in the top-right corner fades in 8 seconds after a network starts, as in the other experiences, and goes back to typing with an empty word.
- While typing, the word's right edge is at the world origin; in the network, the typed word's center is. When the network starts, the camera moves by half the word's width, so the word stays where it was on screen. Before 2026-11-28 the word jumped sideways, which with "Garfield" was the only thing that happened: its page has a translation table, but with no Finnish, German or French entries, so the network has no other nodes. The human decided it should flash red, as for a word that isn't found.

### Credit

A small footer in the bottom-left corner, on a translucent white background: "Translations: Wiktionary contributors, CC BY-SA 4.0", linking to Wiktionary and to the licence.

Prototype-only controls: the languages to translate into (default `fi de fr`), a readout, and "sizes and layout forces".

## Site connection and objective

Site connection (2026-11-30): the page hides its settings panel when its address has `controls=hidden`, shows or hides it with Ctrl+K, and sends the site `{ type: "exit" }` on Esc (see site/docs/technical.md). Objective: each word whose network starts is recorded (lowercase, once). At three words, the typed word (the network's root) flashes gold, fading back to black over 1.5 s, and the page sends `{ type: "objective-complete" }`. Stored in localStorage as `map-of-meaning-objective`: `{ version: 1, completed, words }`; when already completed, the page sends the message again on load. The gold on the root word was checked in code only, not on screen (it needs a live network).

## Language sizes and layout methods (2026-11-30)

Language sizes: each word has a size multiplier, applied to its font and its label box. Words in the first word's language get the "bigger language's size" multiplier (default 1.8, raised from 1.4 by the human); while the pointer is over a word, that word's language gets it instead, and the first word's language goes back to normal size. The first word itself keeps its own size. A bigger word is its depth's size times the multiplier, so bigger words at different depths still differ in size. The multiplier moves toward its target exponentially, with "size change seconds" (default 0.3) as the time constant.

How the layout runs: every frame, each visible word's velocity gets pushes from the chosen layout method and the switched-on extras, is multiplied by 0.85 (damping), and moves the word. Then labels that still overlap are moved apart directly. The first word stays fixed at the origin. The line length is 150 units.

Layout methods, chosen in "layout method" (one at a time; each replaces the others; before this, the published methods were stacked on top of the current one, which diluted them):
- current (the first one built, the default): every pair of labels pushes apart by 9000 / gap^2, where the gap is between the two label boxes (at least 10); every line pulls its two ends toward the line length with a linear spring (0.04 x stretch).
- ForceAtlas2 (Jacomy and others, 2014): pairs push apart by kr x (lines + 1) x (lines + 1) / gap; lines pull by ka x distance, with no rest length. kr = ka x line length^2 / 4, so two leaves settle a line length apart. Slider: ka.
- LinLog (Noack, 2007): pairs push apart by c x line length / gap; lines pull with the constant c. Slider: c.
- stress (Kamada and Kawai, 1989): no push between labels and no line springs; every connected pair is pulled toward (lines between them) x line length, with strength / (lines between them)^2. Graph distances are found breadth first and recomputed when the word, or the number of visible words or lines, changes. Slider: strength.
- own (asked for by the human): the current method's push between labels. The line between a word and its parent (the word it was first reached from) pulls with strength x line length x ((distance - line length) / line length)^exponent, keeping the sign; other lines are the current method's springs. Optionally (on by default), a leaf (a word with one line) is pulled toward the point one line length beyond its neighbour, on the side away from the neighbour's other neighbours' average position, so a leaf on a loop sits outside the loop. Sliders: exponent (default 3), strength, leaf strength.
- The newer methods' velocity change per frame is capped at 60 units, since their pushes can be large at small gaps.

Extras, on top of any method (checkboxes, off by default):
- Hub attraction: every word and its parent pull toward each other in proportion to their distance (strength slider).
- Leaf-unit repulsion: a unit is a word with two or more lines together with its leaves. Units push each other apart by strength / distance^2 between their average positions (never closer than half a line length in the formula); every member gets the unit's whole push.

Checked on 2026-11-30 with a made-up network of a four-word loop with four leaves, 40 random starts per method: every method kept positions finite, left no overlapping labels, and put every leaf outside the loop. That small case doesn't show the human's wrong-side problem, so whether "own" fixes it is not known yet. Camera input was checked with synthetic events: a mouse wheel step zoomed x1.22, a pinch zoomed, a two-finger scroll panned, a drag panned, and the automatic fitting stayed off afterwards.

Earlier check (same day, before the methods replaced each other): with a made-up two-level network, each extra force ran and changed the layout, and the language sizes and hover worked.

## Changes on 2026-11-30 (later)

- Settings panel: one "settings" section with categories that open and close (Languages and sizes, with the languages box; Layout; Layout extras), and copy and paste buttons. Copied settings are JSON: `{ experience: "map-of-meaning", settings: { languages, ... } }`; pasting ignores unknown keys and values of the wrong kind.
- Defaults: languages `fi en sv ar ja` ("en" is ignored in the list, see below), starting depth 4. The layout method stays "current".
- Any start language: after English and the chosen languages, the typed word is looked up in every language in LANGUAGE_NAMES (now also Russian, Ukrainian, Arabic, Japanese, Chinese, Korean, Greek, Turkish, Hungarian, Czech, Latin, Hebrew, Hindi, Persian, Icelandic). Before, a Russian word such as "рог" was not found unless Russian was chosen. Checked: "рог" and "бог" are found as Russian; "рог" leads to horn, antler, bugle.
- Why English always works: everything comes from the English Wiktionary. Its English pages hold the translation tables, and its pages for other languages' words define them in English, so English is the hub between every pair of languages; it is not one of the chosen languages.
- Page titles: translation tables can mark a word with signs its page title leaves out. For Arabic and Persian the vowel marks, for Latin macrons and breves, for Russian and Ukrainian stress marks are dropped before the page is fetched or linked; the word is still shown as written. Before this, Arabic words had no neighbours. Arabic glosses then come from the page for every vowelling of those letters (for نُور "light": also flower, blossom).
- Known: Japanese glosses can pick up words from inside a definition's explanation (光 gave "physically", "perceived" before "light").
- Reset button: fades in once the network is complete to the current depth (no word within the depth waiting to appear, and every visible word above the depth limit has its neighbours). Checked with "light" at depth 4: it appeared after 9.4 s with 80 words.
- Clicking a word (press and release with less than 5 px of movement in between, so not a drag) opens `https://en.wiktionary.org/wiki/<page title>#<language name>` in a new tab.

Word editing (2026-11-30): while a network is shown, a typed character or Backspace takes its word back to typing (the network goes, the word stays, back at the typing position) and applies the key; Enter looks the edited word up. The reset button stays, for starting from an empty word. Before, typing a character started a new word from that character. Checked: "light", Backspace, "s" gave "lighs".

## Changes on 2026-11-30 (latest)

- Font: Caladea Bold is served with the page from src/fonts/Caladea-Bold.ttf (84 KB), downloaded from the Google Fonts repository (github.com/google/fonts, ofl/caladea), with its licence, the SIL Open Font License 1.1, in src/fonts/OFL.txt. The licence allows serving it with the site, as long as the licence file goes with it; it can't be sold on its own, and a modified version can't use the name Caladea. Font stack: Caladea, Cambria, Georgia. Caladea has Cambria's letter widths, so labels measured before it loads keep fitting.
- Glosses: links inside "non-gloss definitions" ({{n-g|...}}, {{ngd|...}}, {{non-gloss|...}}) are no longer read as glosses. 光 now gives light, beam, illumination (before: physically, perceived, light).
- "bigger words all one size" (a flag, off by default): every bigger word gets the first ring's font size times the multiplier, whatever its depth. Checked: a depth-1 and a depth-3 bigger word were both 54 px with the flag, 54 and 39.6 px without.
- Progress reset number from the site: see site/docs/technical.md.

Hover fix (2026-11-30): the hovered language is decided only when the pointer moves. Before, it was decided every frame; the bigger words pushed the layout around, the word slid out from under a still pointer at once, and the sizes snapped back, which looked as if hovering did nothing. Now the language stays bigger until the pointer moves off the word (or leaves the page, or the word is cleared). Checked: after a pointer move onto an English word, the English words were at 1.8 and the Finnish ones at 1 two seconds later. The R key does not reset here, since letters type the word.
