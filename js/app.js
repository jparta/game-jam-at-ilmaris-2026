import { experiences } from "./experiences/registry.js";
import { drawCountGlyph } from "./util/blocky.js";
import { hiDPICanvas } from "./util/canvas.js";
import { fg, toggleTheme, onThemeChange } from "./util/theme.js";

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

  lastTileSize = tile;
  redrawThumbnails(tile);
}

function redrawThumbnails(tile) {
  for (const canvas of thumbCanvases) {
    const ctx = hiDPICanvas(canvas, tile, tile);
    canvas._draw(ctx, tile, tile);
  }
}

let lastTileSize = 0;

// FLIP-style expand: the tile leaves the grid (a placeholder holds its
// spot so siblings don't reflow), becomes position:fixed at its current
// on-screen rect, then animates to 80vw x 80vh centered on the page.
function expandTile(tile) {
  const rect = tile.getBoundingClientRect();

  const placeholder = document.createElement("div");
  placeholder.className = "tile-placeholder";
  placeholder.style.gridColumn = getComputedStyle(tile).gridColumn;
  placeholder.style.gridRow = getComputedStyle(tile).gridRow;
  tile.parentNode.insertBefore(placeholder, tile);
  tile._placeholder = placeholder;

  document.body.appendChild(tile);
  tile.style.position = "fixed";
  tile.style.margin = "0";
  tile.style.zIndex = "100";
  tile.style.top = rect.top + "px";
  tile.style.left = rect.left + "px";
  tile.style.width = rect.width + "px";
  tile.style.height = rect.height + "px";

  tile.classList.add("expanded");

  // force layout so the browser commits the starting rect before we change
  // to the animated target rect — otherwise the two style writes would
  // collapse into one and there'd be nothing to transition from
  void tile.offsetWidth;

  tile.style.top = "10vh";
  tile.style.left = "10vw";
  tile.style.width = "80vw";
  tile.style.height = "80vh";
}

function collapseTile(tile) {
  const placeholder = tile._placeholder;
  const rect = placeholder.getBoundingClientRect();

  tile.style.top = rect.top + "px";
  tile.style.left = rect.left + "px";
  tile.style.width = rect.width + "px";
  tile.style.height = rect.height + "px";

  let done = false;
  function finishCollapse() {
    if (done) return;
    done = true;
    placeholder.parentNode.insertBefore(tile, placeholder);
    placeholder.remove();
    tile._placeholder = null;
    tile.style.position = "";
    tile.style.margin = "";
    tile.style.zIndex = "";
    tile.style.top = "";
    tile.style.left = "";
    tile.style.width = "";
    tile.style.height = "";
    tile.classList.remove("expanded");
  }

  tile.addEventListener(
    "transitionend",
    (e) => {
      if (e.propertyName !== "width") return;
      finishCollapse();
    },
    { once: true }
  );
  // transitionend can fail to fire (tab throttling, element churn) — a
  // timeout fallback guarantees the tile always ends up back in the grid
  setTimeout(finishCollapse, 2200);
}

ready.forEach((exp, index) => {
  const tile = document.createElement("div");
  tile.className = "tile";
  tile.dataset.id = exp.id;

  const canvas = document.createElement("canvas");
  canvas.className = "thumb";
  canvas._draw = (ctx, w, h) => {
    const size = Math.min(w, h) * 0.6;
    drawCountGlyph(ctx, index + 1, (w - size) / 2, (h - size) / 2, size, fg());
  };
  thumbCanvases.push(canvas);
  tile.appendChild(canvas);

  const mount = document.createElement("div");
  mount.className = "mount";
  tile.appendChild(mount);

  grid.appendChild(tile);

  let initialized = false;

  tile.addEventListener("click", () => {
    if (tile.classList.contains("expanded")) {
      collapseTile(tile);
      openTile = null;
      return;
    }

    if (openTile && openTile !== tile) {
      collapseTile(openTile);
    }

    expandTile(tile);
    openTile = tile;

    if (!initialized) {
      exp.init(mount);
      initialized = true;
    }
  });
});

const themeToggle = document.createElement("div");
themeToggle.id = "theme-toggle";
themeToggle.addEventListener("click", toggleTheme);
document.body.appendChild(themeToggle);

onThemeChange(() => redrawThumbnails(lastTileSize));

layoutGrid();
window.addEventListener("resize", layoutGrid);
