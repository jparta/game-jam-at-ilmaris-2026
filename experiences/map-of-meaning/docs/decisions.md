# Decisions

## 2026-11-28

- **Top-level description.** Decided by the human: see description.md.
- **Placement.** Decided by the human: the prototype's placement is good (the word's right edge at 35% of the width, the tree fanning out to the right).
- **Depth.** Decided by the human: scrolling increases or decreases the depth.
- **Data source.** Decided by the human: start with live requests to Wiktionary, the fast way to get it working.

## 2026-11-28 (third round)

- **Name.** Decided by the human: Translation drift is renamed Map of Meaning.
- **Zoom.** Decided by the human: the rightmost label is not at the edge of the screen; 5% margin.
- **Tree or network.** Decided by the human: build both to compare. The network connects words through translation links (not all links on a page).
- **Typed word's language and not found.** Decided by the human: go with the proposal (the language detected from the page). If the word is not found, flash red.
- **Font.** Decided by the human: Cambria Bold.
- **No first click.** Decided by the human: the final experience must not need a click before typing.
- **Tree.** Decided by the human: the tree behaviour is good for now.

## 2026-11-28 (fourth round)

- **Tree or network.** Decided by the human: the network (graph). The tree was removed.
- **Overlapping labels.** Decided by the human: labels must not overlap; the push between nodes depends on the distance between the label boxes, not the node centers.
- **Seconds per node.** Decided by the human: horizontal scroll changes the seconds per node.
- **Rate limits.** Decided by the human: enough to pause and retry when the limit is hit.
- **Rate-limit backoff.** Decided by the human: long pauses are too much; slow down a little instead, by temporarily lengthening the time between requests.
- **Request pacing.** Decided by the human: up to 5 requests at once, sent 100 ms apart, with bursting allowed in a 30-second window. Right after a request is sent, if the expected requests per minute reach the limit, the time between requests grows by 5%.

## 2026-11-28 (fifth round)

- **The typed word jumped.** Reported by the human with "Garfield". The agent fixed the jump (a bug: the word was right-aligned while typing and centered in the network). Garfield has translations, but none into the chosen languages; what should happen then is asked about.

## 2026-11-28 (sixth round)

- **Reset button.** Decided by the human: every experience has the reset button, with the same fade.
- **Font.** Decided by the human: Caladea, the free stand-in for Cambria, served with the site. Not added yet: its licence has to be checked and the font file downloaded first.
- **Words with no translations.** Decided by the human: they flash red, as in the not-found case.
- **2026-11-30 — Language sizes.** Decided by the human: words in the first word's language are bigger; hovering over a word in another language makes all words in that language bigger. The agent made the hovered language replace the first language as the bigger one while hovered, kept the first word at its own size, and made the size change smooth; the size and the change time are sliders.
- **2026-11-30 — Layout forces to try.** Asked for by the human: checkboxes for hub attraction (read as: each word pulled toward the word it was reached from), extra repulsion between leaf units (a word with its leaves, pushed by their average positions), and two or three established force-directed methods. The agent chose degree-weighted repulsion (ForceAtlas2), LinLog attraction and stress (Kamada–Kawai).
- **2026-11-30 — Bigger language size.** Decided by the human: try 1.8 (the slider already existed under "sizes and layout forces"). Making all bigger words the same size, regardless of depth, is not built.
- **2026-11-30 — Navigation.** Decided by the human: the up and down arrows change the depth; two fingers pan and pinching zooms on a trackpad; the wheel zooms and dragging pans with a mouse. The agent stopped the automatic fitting once the exper moves the view, until the next word.
- **2026-11-30 — Seconds per node.** Decided by the human: no longer adjustable (0.12 s).
- **2026-11-30 — Layout methods replace each other.** Asked for by the human after the stacked methods didn't fix a leaf on the wrong side of a loop: the methods are now chosen one at a time, and there is an "own" method with a polynomial pull between a word and its parent. The agent added an optional pull of leaves to the outside of their neighbour.
- **2026-11-30 — Settings panel.** Decided by the human: settings in categories, with copy and paste.
- **2026-11-30 — Defaults.** Decided by the human: languages fi en sv ar ja; starting depth 4; keep the current layout method.
- **2026-11-30 — Reset button.** Decided by the human: it appears as soon as the network has been found to the current depth. (The human noted that editing the word could replace the reset button; not decided.)
- **2026-11-30 — Word links.** Decided by the human: clicking a word opens its Wiktionary page. The agent opens it in a new tab, at the word's language section.
- **2026-11-30 — Words in other languages.** The human reported Russian words weren't accepted. The agent made the typed word's language any known language with a section on the page, and dropped marks that page titles leave out.
- **2026-11-30 — Word editing.** Decided by the human: the shown word can be edited by typing; both editing and the reset button stay.
- **2026-11-30 — Caladea downloaded.** Approved by the human. Its licence turned out to be the SIL Open Font License (not Apache); the font is served with the page and the licence file is kept next to it.
- **2026-11-30 — Same size for bigger words, to try.** Asked for by the human: a flag that makes every bigger word the same size.
- **2026-12-01 — No reset button.** Decided by the human: Map of Meaning has no reset button (this goes against the earlier decision that every experience has one). The agent also removed the check for a complete network, which only the button used.
