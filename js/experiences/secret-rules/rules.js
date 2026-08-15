// ============================================================================
// THIS FILE IS YOURS. Nothing here should be LLM-authored except the
// scaffolding comments — the rules themselves are the inner loop.
// ============================================================================
//
// Interface expected by ../engine.js:
//
//   export const RULES = [
//     {
//       id: string,          // unique, stable — also seeds the rule's glyph
//                             // (see util/blocky.js), so changing an id
//                             // changes its symbol
//       difficulty: number,  // tier (1, 2, 3, ...) this rule becomes
//                             // available at. Design doc: "rough and fine"
//                             // components — you can encode both inside a
//                             // single check(), or split rough-only rules
//                             // into low tiers and add fine refinements at
//                             // higher tiers.
//       check(text: string): boolean,
//     },
//     ...
//   ];
//
// engine.js calls:
//   - getRulesForDifficulty(difficulty) -> all rules with .difficulty <=
//     difficulty (the "list whose length is based on the difficulty level"
//     from the design doc)
//   - maxDifficulty() -> highest difficulty tier present, used to cap
//     progression
//
// Below are placeholder EXAMPLE rules so the scaffolding runs end-to-end.
// Replace them.

export const RULES = [
  {
    id: "example-word-count",
    difficulty: 1,
    check(text) {
      const words = text.trim().split(/\s+/).filter(Boolean);
      return words.length === 2 || words.length === 3;
    },
  },
  {
    id: "example-few-vowels",
    difficulty: 2,
    check(text) {
      const matches = text.match(/e/gi) || [];
      return matches.length < 3;
    },
  },
];

export function getRulesForDifficulty(difficulty) {
  return RULES.filter((r) => r.difficulty <= difficulty);
}

export function maxDifficulty() {
  return RULES.reduce((max, r) => Math.max(max, r.difficulty), 1);
}
