# Site decisions

## 2026-11-28

- **Where the site-level docs and code go.** Decided by the human: `site/docs/` and `site/src/`, next to `experiences/`.
- **Where the prototype test page goes.** Decided by the human: `playtest/index.html` in the repository. It is published by GitHub Pages along with the rest of the site once it is on main, at its own address.
- **Deleting the old site.** Decided by the human: the old site was tagged as `pre-restart-2026-11`, the tag was pushed to GitHub, and the old code and the old design doc (`Design/site_description.md`) were deleted. `Ideas/` was kept.
- **Which branch GitHub Pages publishes.** Checked by the agent: the root of `main`. A working branch does not change the live site until it is merged into main.
- **Wording of the approval rule in AGENTS.md.** Decided by the human: ask before any decision that a junior developer is not expected to be confident about, the kind a senior developer would not be annoyed to be asked about. The earlier category list stays as examples.
- **First experience to take through the process.** Decided by the human: Unity. It is also the experience the selection UI will be built with.
- **Networks.** Decided by the human: skipped for now. It may not be interesting or fun enough, and the human may already have a prototype of it elsewhere.
- **Experience selection as a path.** Decided by the human: the next experience's visuals and access unlock by completing an objective in the latest experience; names show on hover only for unlocked experiences and the next one. See description.md.
- **Names.** Decided by the human: Translation drift becomes Map of Meaning and Visualization becomes Vantage. The folders were renamed to match.

## 2026-11-28 (fourth round)

- **Next step.** Decided by the human: build the experience selection UI next, with all of the experiences in it.
- **Order of the path.** Decided by the human: Snake, Map of Meaning, Unity, Vantage. Vantage has no objective.
- **Where unlock progress is saved.** Decided by the human: in the visitor's browser (localStorage).

## 2026-11-28 (sixth round)

- **Reset button in every experience.** Decided by the human: every experience has the reset button in the top-right corner, fading in the same way (over 3 seconds, starting 8 seconds after the experience starts).
- **Selection screen look.** Decided by the human: one bubble per experience; a locked bubble has a blue tint and no thumbnail; an unlocked one shows a circle-cropped thumbnail. See description.md.
- **Catching a bubble and going back.** Decided by the human: the caught bubble stays where it was clicked and grows to fill the screen, turning into a rectangle; Esc goes back. See description.md.
- **Final experiences.** Decided by the human: they grow out of the prototype files, cleaned up.
- **How experiences plug in.** Decided by the human: iframes. Each experience stays its own page, shown in an iframe inside the growing bubble; it tells the site through messages when its objective is done and when Esc is pressed.
- **Tooling.** Decided by the human: plain files, no build step.

- **Squares instead of bubbles.** Decided by the human: the selection page shows squares, slightly offset, in a path-like formation, with no chasing. The agent made an opened experience grow out of its square to fill the screen (from the earlier bubble decision). First version: site/src/index.html. Thumbnails and objective reporting are not built yet; only Snake is unlocked, and "?unlock-all" in the address unlocks everything for playtesting.
- **2026-11-30 — Who counts objective progress.** Decided by the human, for modularity: each experience keeps its own count in the browser and sends the site one message when its objective is done. The site stores only which experiences are unlocked.
- **2026-11-30 — Objective done.** Decided by the human: a momentary gold splash in the experience (Snake: the snake; Map of Meaning: the word; Unity: the dots).
- **2026-11-30 — Learning the objectives.** Decided by the human: the objectives are secret.
- **2026-11-30 — Newly unlocked square.** Decided by the human: its color changes along a simple curve and its thumbnail fades in.
- **2026-11-30 — Reading of the objectives.** Agreed by the human: Snake counts the player's own snake's length along its body (body points × 4 px) against the screen's diagonal at that moment; computer snakes don't count. Map of Meaning counts a word once its network starts (a word that isn't found doesn't count), and the same word only once. Unity counts a scenario when its dots start moving.
- **2026-11-30 — Playtesting panel.** Decided by the human: the squares' page has its own panel, opened with Ctrl+K like the experiences' panels, with buttons for resetting progress and unlocking everything. `?reset-progress` stays, for example for giving someone a link that clears their progress.
- **2026-11-30 — Splash and repeated messages.** Agreed by the human: each splash happens once ever; an experience telling the site again on every load is harmless.
- **2026-11-30 — Floating ovals with chasing.** Decided by the human, reversing "no chasing" above: the squares become ovals, very slightly squished vertically; each has a home base, floats around it, and avoids the mouse. The agent built the motion (see technical.md) with settings in the playtesting panel.
- **2026-11-30 — Progress reset number.** Decided by the human: the reset number in the address (Q&A option B), after considering a one-time flag.
- **2026-11-30 — No cap on floating.** Decided by the human: a bubble's distance from home isn't bounded; the pull home grows with the distance.
- **2026-11-30 — Thumbnails, two kinds to compare.** Decided by the human: still pictures from a script and live thumbnails, both built to compare.
- **2026-11-30 — Shimmer options.** Asked for by the human: options for a shimmer on the ovals. The agent made playtest/shimmer-options.html with seven (sheen sweep, wandering glint, iridescence, sparkles, breathing, rim light, ripple); none is on the site yet.
- **2026-11-30 — Iridescent shimmer.** Chosen by the human from the shimmer options.
- **2026-11-30 — R resets.** Decided by the human: the R key does what the reset button does. The agent made it work also before the button has faded in. Not in Map of Meaning, where letters type the word.
- **2026-11-30 — Thicker borders.** Asked for by the human; the agent added a ring of the bubble's color around thumbnails (see technical.md) and asked what border shows without a thumbnail.
- **2026-11-30 — No thumbnails.** Decided by the human: the thumbnail option is removed (both the still pictures and the live frames, and the ring around them). The pictures in site/src/thumbnails/ are deleted; they are in git history.
- **2026-12-03 — Slower avoidance.** Decided by the human: the ovals' avoiding of the pointer was annoying and is slower. The human's pasted settings are the new defaults; they differ from the old ones in the push away (340 to 100) and the pull-home exponent (2 to 1.5).
