# Site decisions

## 2026-11-28

- **Where the site-level docs and code go.** Decided by the human: `site/docs/` and `site/src/`, next to `experiences/`.
- **Where the prototype test page goes.** Decided by the human: `playtest/index.html` in the repository. It is published by GitHub Pages along with the rest of the site once it is on main, at its own address.
- **Deleting the old site.** Decided by the human: the old site was tagged as `pre-restart-2026-11`, the tag was pushed to GitHub, and the old code and the old design doc (`Design/site_description.md`) were deleted. `Ideas/` was kept.
- **Which branch GitHub Pages publishes.** Checked by the agent: the root of `main`. A working branch does not change the live site until it is merged into main.
