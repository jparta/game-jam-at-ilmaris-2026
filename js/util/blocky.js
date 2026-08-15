// Deterministic seeded PRNG (mulberry32) + a procedural blocky pattern
// generator. Used to give every experience a unique, recognizable,
// black/white glyph without any hand-drawn art or text.

export function hashString(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Draws a symmetric blocky glyph (left-right mirrored) into a square
// region of the given canvas context, seeded from `id`.
export function drawBlockyGlyph(ctx, id, x, y, size, cells = 5) {
  const rand = mulberry32(hashString(id));
  const cell = size / cells;
  const half = Math.ceil(cells / 2);

  ctx.save();
  ctx.fillStyle = "#000";
  ctx.strokeStyle = "#000";

  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < half; col++) {
      if (rand() > 0.55) {
        const cx = x + col * cell;
        const mirrorCol = cells - 1 - col;
        const mcx = x + mirrorCol * cell;
        const cy = y + row * cell;
        ctx.fillRect(cx, cy, cell, cell);
        if (mirrorCol !== col) ctx.fillRect(mcx, cy, cell, cell);
      }
    }
  }
  ctx.restore();
}

// Draws `count` equal-sized black blocks, arranged in a roughly square
// grid and centered within the given square region.
export function drawCountGlyph(ctx, count, x, y, size) {
  if (count <= 0) return;
  const cols = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / cols);
  const cell = size / Math.max(cols, rows);
  const gridW = cell * cols;
  const gridH = cell * rows;
  const offsetX = x + (size - gridW) / 2;
  const offsetY = y + (size - gridH) / 2;
  const pad = cell * 0.14;

  ctx.save();
  ctx.fillStyle = "#000";

  let placed = 0;
  for (let row = 0; row < rows && placed < count; row++) {
    const inRow = Math.min(cols, count - placed);
    const rowW = cell * inRow;
    const rowOffsetX = offsetX + (gridW - rowW) / 2;
    for (let col = 0; col < inRow; col++) {
      ctx.fillRect(
        rowOffsetX + col * cell + pad / 2,
        offsetY + row * cell + pad / 2,
        cell - pad,
        cell - pad
      );
      placed++;
    }
  }
  ctx.restore();
}
