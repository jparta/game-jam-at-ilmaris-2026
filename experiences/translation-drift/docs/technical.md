# Translation drift: technical notes

## Research: Wiktionary as the source of translations (2026-11-28)

Nothing here has been decided yet. Picking a source is a decision that needs the human's OK.

The site is static and hosted on GitHub Pages, so it has no server of its own. Any translation source has to work either from the visitor's browser directly or be prepared ahead of time and shipped as files with the site.

### Option 1: Wiktionary's live API from the browser

- Wiktionary runs the standard MediaWiki API at https://en.wiktionary.org/w/api.php.
- Requests from other websites are allowed without logging in when the request includes the parameter `origin=*`. The response must be requested as JSON with `format=json`.
- There is no endpoint that returns translations directly. The translations would have to be extracted from each word page's raw wiki markup, where they sit in "Translations" sections as templates such as `{{t|fi|sana}}` and `{{t+|de|Wort}}`.
- Not confirmed: the exact markup format in practice, rate limits, and the API's etiquette rules (for example whether a descriptive User-Agent is expected).

### Option 2: Kaikki.org pre-extracted data

- Kaikki.org publishes Wiktionary content already extracted into structured JSON, one entry per line, made with the open-source tool wiktextract.
- The English extraction includes translations into other languages, attached to the specific meaning (sense) of the word when Wiktionary provides that. Each translation has at least a language code, a language name, the sense, and the translated word.
- The data is refreshed regularly. The copy seen on 2026-11-28 was extracted on 2026-10-30.
- The files are very large (the full extraction needs about 120 GB of memory to load), so using it would mean a build step that trims the data down to only what the experience needs.
- Not confirmed: the exact download sizes, the current download addresses (some older download links are marked deprecated), and whether the files can be loaded directly from another website.

### Licence

Wiktionary content, and therefore Kaikki's data, is available under CC BY-SA and GFDL. Using it would require crediting the source on the site, and possibly sharing derived data under the same licence. The exact requirements have not been checked yet.

## Prototype (2026-11-28)

File: `src/prototype.html`, a single self-contained page using a 2D canvas and no libraries. The rendering approach for the final version is the human's decision; the prototype's choice does not settle it.

The prototype uses a small hand-written table of fake sample translations, not real data, so the tree can be tried without choosing a translation source. Words missing from the table get made-up "translations" with changed letters, marked with "?".

Assumptions the prototype makes, because the description does not say:
- The typed word's right edge sits at 35% of the view's width, vertically centered.
- The tree fans out to the right of the word. Each translation is a child of the word it was translated from; the root is the typed word. Translations back to the parent's own word are skipped.
- Nodes appear one at a time, breadth first. Each node shows its language code after the word.
- The view zooms out (never back in) and pans just enough to keep every revealed node in view.
- Typing a new character after a tree is shown clears it and starts a new word.

Prototype-only controls: tree depth and seconds between revealed nodes.
