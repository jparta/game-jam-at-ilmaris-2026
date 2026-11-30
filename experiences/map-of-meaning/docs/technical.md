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
- Vertical scroll changes the depth, from 1 to 8; scrolling up adds a level. Requests for deeper levels start when the depth grows.
- Horizontal scroll changes the seconds between revealed nodes, by 10% per step (0.01 to 2 seconds); scrolling right makes it slower. The prototype's slider shows the same value.
- The view zooms and pans to fit every visible label, keeping at least 5% of the view's width (and height) between the labels and the edges. It never zooms in past 100%.
- Typing a new character after a network is shown clears it and starts a new word.
- A reset button in the top-right corner fades in 8 seconds after a network starts, as in the other experiences, and goes back to typing with an empty word.
- While typing, the word's right edge is at the world origin; in the network, the typed word's center is. When the network starts, the camera moves by half the word's width, so the word stays where it was on screen. Before 2026-11-28 the word jumped sideways, which with "Garfield" was the only thing that happened: its page has a translation table, but with no Finnish, German or French entries, so the network has no other nodes. The human decided it should flash red, as for a word that isn't found.

### Credit

A small footer in the bottom-left corner, on a translucent white background: "Translations: Wiktionary contributors, CC BY-SA 4.0", linking to Wiktionary and to the licence.

Prototype-only controls: the languages to translate into (default `fi de fr`), seconds between revealed nodes, and a readout.

## Site connection and objective

Site connection (2026-11-30): the page hides its settings panel when its address has `controls=hidden`, shows or hides it with Ctrl+K, and sends the site `{ type: "exit" }` on Esc (see site/docs/technical.md). Objective: each word whose network starts is recorded (lowercase, once). At three words, the typed word (the network's root) flashes gold, fading back to black over 1.5 s, and the page sends `{ type: "objective-complete" }`. Stored in localStorage as `map-of-meaning-objective`: `{ version: 1, completed, words }`; when already completed, the page sends the message again on load. The gold on the root word was checked in code only, not on screen (it needs a live network).

## Language sizes and layout forces (2026-11-30)

Language sizes: each word has a size multiplier, applied to its font and its label box. Words in the first word's language get the "bigger language's size" multiplier (default 1.4); while the pointer is over a word, that word's language gets it instead, and the first word's language goes back to normal size. The first word itself keeps its own size. The multiplier moves toward its target exponentially, with "size change seconds" (default 0.3) as the time constant. Both are prototype sliders under "sizes and layout forces".

Layout forces, each switched on by a checkbox under "sizes and layout forces" (all off by default), on top of the existing push between labels and pull along lines:
- Hub attraction: every word and the word it was first reached from (its parent) pull toward each other, in proportion to their distance (strength slider).
- Leaf-unit repulsion: a leaf is a word with one visible line; a unit is a word with two or more lines together with its leaves. Units push each other apart by 1 / distance² between their average positions (never closer than half a line length in the formula); every member gets the unit's whole push (strength slider).
- Degree-weighted repulsion, from ForceAtlas2: the push between two labels is multiplied by (lines of the first + 1) × (lines of the second + 1) / 4.
- LinLog attraction (Noack): a line's pull is line length × ln(distance / line length) × spring instead of (distance − line length) × spring; still zero at the line length, but grows slowly with stretch.
- Stress (Kamada–Kawai): every connected pair is pulled toward (lines between them) × line length, with strength / (lines between them)² (strength slider). Graph distances are found breadth first and recomputed when the number of visible words or lines changes.

Checked on 2026-11-30 with a made-up two-level network (no network requests): every force runs, keeps positions finite, and changes the layout (for example, hub attraction shortened the average leaf-to-parent distance from 202 to 180 units; degree-weighted repulsion spread the hubs from 425 to 518 units apart). The default sizes and hover worked: the first language's words grew to 1.4, and hovering a German word made the German words 1.4 and the Finnish ones 1.
