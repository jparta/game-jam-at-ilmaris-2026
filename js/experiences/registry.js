import { drawBlockyGlyph, hashString } from "../util/blocky.js";
import { initSecretRules } from "./secret-rules/engine.js";

function placeholderThumb(id) {
  return (ctx, w, h) => {
    const size = Math.min(w, h) * 0.6;
    drawBlockyGlyph(ctx, id, (w - size) / 2, (h - size) / 2, size, 5);
  };
}

// Each experience: id, thumbnail(ctx, w, h), init(mountEl) or null if not
// built yet (tile still shows its glyph but does not expand into anything).
export const experiences = [
  {
    id: "secret-rules",
    thumbnail: placeholderThumb("secret-rules"),
    init: initSecretRules,
  },
  { id: "networks", thumbnail: placeholderThumb("networks"), init: null },
  {
    id: "cellular-automaton",
    thumbnail: placeholderThumb("cellular-automaton"),
    init: null,
  },
  { id: "simulation", thumbnail: placeholderThumb("simulation"), init: null },
  {
    id: "colour-rotation",
    thumbnail: placeholderThumb("colour-rotation"),
    init: null,
  },
  { id: "unity", thumbnail: placeholderThumb("unity"), init: null },
  { id: "snake", thumbnail: placeholderThumb("snake"), init: null },
];

export { hashString };
