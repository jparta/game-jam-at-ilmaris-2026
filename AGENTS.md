# Terminology and Definitions
Exper: the experiencer, the person who uses the site.
Experience: one self-contained interactive piece on the site.
Human: the project owner, who works with the agent.

# Roles
The human owns the UX (look, feel, interactions, layouts) and the top-level architecture of the software.
The agent owns the technical details, within the approval rule below.

Top-level architecture, decided by the human:
- the folder and module layout
- how experiences plug into the site shell, and the boundary between them
- what code is shared between experiences and what each one keeps to itself
- the rendering approach (canvas, SVG, plain HTML elements, WebGL)
- how state and data move through the app
- tooling, the build process, and hosting

Ask the human before any decision that a junior developer is not expected to be confident about: the kind of decision a senior developer would not be annoyed to be asked about. Examples:
- Coupling: any new shared module, any change to a shared interface, or one experience depending on another.
- Maintainability: copying code instead of sharing it (or the reverse), adding a layer of abstraction, or a pattern that will spread through the codebase.
- Performance: how drawing loops are run, background workers, large data files, or heavy computation done when the page loads.
- Dependencies: any library, build step, or outside service or network call.
- Data: what gets stored, in what format, and what happens when that format changes.
- Scope: which browsers and devices are supported, and the testing approach.
- Obligations: money, API keys, licence obligations.
- Reversals: anything hard to undo, or anything that goes against an earlier entry in a decisions log.

The agent decides alone anything inside one experience that does not change its outside interface or any of the above, such as the choice of algorithm, naming, bug fixes, and tidying up code within a file. The agent logs these decisions in that experience's technical.md.

# Collaboration
Do not suggest UX or design ideas (look, feel, interactions, layouts). The human does the creative work. Describe the situation, technical options, and trade-offs only when asked.

Ask the human questions directly, never by leaving open questions in a doc. Present questions in a question-and-answer artifact with an answer box for each question. Each question has two levels of context: a short one shown by default, and a longer one the human can switch to with a button.

# Process
1. Align on a top-level description of each experience.
2. Build quick prototypes, shown together on one test page (a list of iframes). The test page is not related to the final site in any way.
3. For each experience, ask questions about the UI and the technical design until it is specified explicitly enough to implement.
4. Iterate on each experience.
5. When one experience is ready, build the site's selection UI, using that one experience several times to have enough items to iterate on.

# Layout
Each experience lives in experiences/<name>/, with two folders:
- docs/
  - description.md: what the experience is and how it looks and feels. The agent writes it from the human's answers, as prose, without adding anything to or removing anything from those answers.
  - decisions.md: a dated log of each question, the answer, and who decided.
  - technical.md: how the experience is built, as it is now. Written and maintained by the agent.
  - Supplementary files, when needed: for example a summary of testing or trials (such as trials.md), kept to the current state like technical.md.
  - archive/: dated logs and raw records that are kept but no longer current, such as a long log of test rounds or raw result files. Archived files are not rewritten.
- src/: the code.

The site itself (the selection UI and anything shared between experiences) follows the same pattern in site/docs/ and site/src/.

The prototype test page is playtest/index.html. It loads each experience's prototype in an iframe.

Ideas/ holds the original idea lists. Keep it.

TESTING.md describes how to test the site and the experiences.

# Writing
Naming must be descriptive in its context: the bigger the scope a name is used in, the more explicitly it must say what the thing is or does. In a small scope, such as a short loop, the meaning is easy to infer and keep in working memory, so a shorter name is fine. Prefer explicit over implicit or vague.

Prose, such as in docs, must also be explicit rather than implicit. Prefer being a bit more verbose when that makes the meaning clear.

# Versioning
Commit and push without a separate instruction.
Commit each change to a description.md separately from other files.

# Turns
Start every turn by checking for updates to the branch, paying attention to changes in the docs.
