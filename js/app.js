import { experiences } from "./experiences/registry.js";
import { drawCountGlyph } from "./util/blocky.js";
import { hiDPICanvas } from "./util/canvas.js";

const grid = document.getElementById("grid");
const ready = experiences.filter((exp) => exp.init);

let openTile = null;
const thumbCanvases = [];

function layoutGrid() {
  const cols = ready.length >= 2 ? 2 : 1;
  const rows = Math.ceil(ready.length / cols);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gap = Math.min(vw, vh) * 0.04;

  const maxTileW = (vw - gap * (cols + 1)) / cols;
  const maxTileH = (vh - gap * (rows + 1)) / rows;
  const tile = Math.max(40, Math.min(maxTileW, maxTileH));

  grid.style.gridTemplateColumns = `repeat(${cols}, ${tile}px)`;
  grid.style.gridAutoRows = `${tile}px`;
  grid.style.gap = `${gap}px`;

  for (const canvas of thumbCanvases) {
    const ctx = hiDPICanvas(canvas, tile, tile);
    canvas._draw(ctx, tile, tile);
  }
}

ready.forEach((exp, index) => {
  const tile = document.createElement("div");
  tile.className = "tile";
  tile.dataset.id = exp.id;

  const canvas = document.createElement("canvas");
  canvas.className = "thumb";
  canvas._draw = (ctx, w, h) => {
    const size = Math.min(w, h) * 0.6;
    drawCountGlyph(ctx, index + 1, (w - size) / 2, (h - size) / 2, size);
  };
  thumbCanvases.push(canvas);
  tile.appendChild(canvas);

  const mount = document.createElement("div");
  mount.className = "mount";
  tile.appendChild(mount);

  grid.appendChild(tile);

  let initialized = false;

  tile.addEventListener("click", () => {
    if (tile.classList.contains("expanded")) return;

    if (openTile && openTile !== tile) {
      openTile.classList.remove("expanded");
    }

    tile.classList.add("expanded");
    openTile = tile;

    if (!initialized) {
      exp.init(mount);
      initialized = true;
    }
  });
});

layoutGrid();
window.addEventListener("resize", layoutGrid);
