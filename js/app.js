import { experiences } from "./experiences/registry.js";

const grid = document.getElementById("grid");
let openTile = null;

function sizeCanvas(canvas) {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: rect.width, h: rect.height };
}

for (const exp of experiences) {
  const tile = document.createElement("div");
  tile.className = "tile";
  tile.dataset.id = exp.id;

  const canvas = document.createElement("canvas");
  canvas.className = "thumb";
  tile.appendChild(canvas);

  const mount = document.createElement("div");
  mount.className = "mount";
  tile.appendChild(mount);

  grid.appendChild(tile);

  const { ctx, w, h } = sizeCanvas(canvas);
  exp.thumbnail(ctx, w, h);

  let initialized = false;

  tile.addEventListener("click", () => {
    if (tile.classList.contains("expanded")) return;

    if (openTile && openTile !== tile) {
      openTile.classList.remove("expanded");
    }

    tile.classList.add("expanded");
    openTile = tile;

    if (!initialized && exp.init) {
      exp.init(mount);
      initialized = true;
    }
  });
}

// collapse the open tile when clicking outside the grid area entirely is
// intentionally not implemented yet — clicking another tile swaps focus.
