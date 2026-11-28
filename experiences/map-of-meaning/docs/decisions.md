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
