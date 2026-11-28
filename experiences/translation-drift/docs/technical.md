# Translation drift: technical notes

## Research: Wiktionary as the source of translations (2026-11-28)

The human chose live requests to Wiktionary (option 1) as the starting point, as the fast way to get the experience working. Option 2 stays as a possible later replacement.

The site is static and hosted on GitHub Pages, so it has no server of its own. Any translation source has to work either from the visitor's browser directly or be prepared ahead of time and shipped as files with the site.

### Option 1: Wiktionary's live API from the browser

- Wiktionary runs the standard MediaWiki API at https://en.wiktionary.org/w/api.php.
- Requests from other websites are allowed without logging in when the request includes the parameter `origin=*`. The response must be requested as JSON with `format=json`.
- There is no endpoint that returns translations directly. The translations are extracted from each word page's raw wiki markup, where they sit in "Translations" sections as templates such as `{{t|fi|sana}}`, `{{t+|de|Wort}}`, `{{tt|...}}` and `{{tt+|...}}` (checked on the page "light").
- Not confirmed: rate limits, and the API's etiquette rules (for example whether a descriptive User-Agent is expected; browsers cannot set the User-Agent header).

### Option 2: Kaikki.org pre-extracted data

- Kaikki.org publishes Wiktionary content already extracted into structured JSON, one entry per line, made with the open-source tool wiktextract.
- The English extraction includes translations into other languages, attached to the specific meaning (sense) of the word when Wiktionary provides that. Each translation has at least a language code, a language name, the sense, and the translated word.
- The data is refreshed regularly. The copy seen on 2026-11-28 was extracted on 2026-10-30.
- The files are very large (the full extraction needs about 120 GB of memory to load), so using it would mean a build step that trims the data down to only what the experience needs.
- Not confirmed: the exact download sizes, the current download addresses (some older download links are marked deprecated), and whether the files can be loaded directly from another website.

### Licence

Wiktionary content, and therefore Kaikki's data, is available under CC BY-SA and GFDL. CC BY-SA asks for credit to the source, a link to it, the licence's name with a link, and a note if the material was changed. Share-alike applies to material we adapt and publish ourselves, such as a dataset derived from Wiktionary; showing the live data with credit does not create such a dataset. This is a practical reading, not legal advice.

## Prototype (updated 2026-11-28)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

### Data: live requests to Wiktionary

All data comes from the English Wiktionary, requested live from the browser through the MediaWiki API (`action=parse`, `prop=wikitext`, `origin=*`). Responses are cached in memory for the page's lifetime, and at most 3 requests run at once.

- An English word's children are its translations. They come from the "Translations" tables in the English section of its page. Long entries keep some tables on a "word/translations" subpage; those are read first, to keep the entry's own order. For each chosen language, the first translation from each of the first two sense tables is used, so at most two per language. Unchecked tables (`checktrans-top`) are skipped.
- A word in another language has English words as children. They come from the links in the definition lines (`# ...`) of that language's section on the English Wiktionary page, at most three. An inflected form without definitions of its own (`inflection of|fi|valo|...`) uses its base word's definitions.
- A child that repeats a word already on its branch (same word and language) is skipped, so a branch never cycles.
- The typed word is assumed to be English.

### Behaviour

- The typed word's right edge sits at 35% of the view's width, vertically centered. The tree fans out to the right.
- Nodes appear one at a time, breadth first, as their data arrives. When new nodes appear the layout reflows, and nodes move smoothly to their new places.
- Vertical scroll changes the depth, from 1 to 8; scrolling up adds a level. Requests for deeper levels start when the depth grows.
- The view zooms and pans to fit every visible node, but never zooms in past 100%.
- Typing a new character after a tree is shown clears it and starts a new word.

### Credit

A small footer in the bottom-left corner, on a translucent white background: "Translations: Wiktionary contributors, CC BY-SA 4.0", linking to Wiktionary and to the licence.

Prototype-only controls: the languages to translate into (default `fi de fr`), seconds between revealed nodes, and a readout.
