import { initSecretRules } from "./secret-rules/engine.js";
import { initCellularAutomaton } from "./cellular-automaton/engine.js";

// Every experience the site could eventually host. `init(mountEl)` is null
// for experiences that aren't built yet — app.js only creates a grid tile
// for entries that have one ("only as many rectangles as there are
// experiences ready").
export const experiences = [
  { id: "secret-rules", init: initSecretRules },
  { id: "networks", init: null },
  { id: "cellular-automaton", init: initCellularAutomaton },
  { id: "simulation", init: null },
  { id: "colour-rotation", init: null },
  { id: "unity", init: null },
  { id: "snake", init: null },
];
