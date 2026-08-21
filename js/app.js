import { experiences } from "./experiences/registry.js";
import { drawCountGlyph } from "./util/blocky.js";
import { hiDPICanvas } from "./util/canvas.js";
import { fg, isInverted, toggleTheme, onThemeChange } from "./util/theme.js";
import { saveSnapshot, loadSnapshot } from "./util/snapshot.js";

const grid = document.getElementById("grid");
const ready = experiences.filter((exp) => exp.init);

let openTile = null;
const thumbCanvases = [];

const overlay = document.createElement("div");
overlay.id = "overlay";
document.body.appendChild(overlay);

function layoutGrid() {
  const cols = ready.length >= 2 ? 2 : 1;
  const rows = Math.ceil(ready.length / cols);
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // minimum breathing room; the tiles are square, so whichever axis is
  // tighter decides how big they can be
  const minGap = Math.min(vw, vh) * 0.04;
  const maxTileW = (vw - minGap * (cols + 1)) / cols;
  const maxTileH = (vh - minGap * (rows + 1)) / rows;
  const tile = Math.max(40, Math.min(maxTileW, maxTileH));

  // hand the leftover space back out equally across every gap in the axis,
  // counting the two against the viewport edges — so the space between two
  // tiles matches the space between a tile and the edge
  const gapX = (vw - cols * tile) / (cols + 1);
  const gapY = (vh - rows * tile) / (rows + 1);

  grid.style.gridTemplateColumns = `repeat(${cols}, ${tile}px)`;
  grid.style.gridAutoRows = `${tile}px`;
  grid.style.columnGap = `${gapX}px`;
  grid.style.rowGap = `${gapY}px`;
  grid.style.padding = `${gapY}px ${gapX}px`;

  lastTileSize = tile;
  redrawThumbnails(tile);
}

function redrawThumbnails(tile) {
  for (const canvas of thumbCanvases) {
    // the stylesheet sizes these to fill the tile, so don't let the helper
    // pin an inline px size on them
    const ctx = hiDPICanvas(canvas, tile, tile, false);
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

  // .expanded drives the geometry animation and must outlive a close;
  // .open drives the thumbnail/experience crossfade and is dropped the
  // instant closing starts
  tile.classList.add("expanded", "open");
  tile.style.transitionTimingFunction = "ease-in";

  overlay.style.transitionTimingFunction = "ease-in";
  overlay.classList.add("visible");

  // force layout so the browser commits the starting rect before we change
  // to the animated target rect — otherwise the two style writes would
  // collapse into one and there'd be nothing to transition from
  void tile.offsetWidth;

  tile.style.top = "10vh";
  tile.style.left = "10vw";
  tile.style.width = "80vw";
  tile.style.height = "80vh";

  // the experience's input (if any) should be active whenever it's open,
  // not just the first time it was ever expanded
  tile.querySelector("input")?.focus();
}

function captureSnapshot(tile) {
  const api = tile._api;
  if (!api || typeof api.snapshot !== "function") return;
  const snapCanvas = api.snapshot();
  if (!snapCanvas) return;

  const dataUrl = snapCanvas.toDataURL("image/png");
  saveSnapshot(tile.dataset.id, dataUrl);

  const img = new Image();
  img.onload = () => {
    tile._thumbCanvas._snapshotImg = img;
    redrawThumbnails(lastTileSize);
  };
  img.src = dataUrl;
}

function collapseTile(tile) {
  captureSnapshot(tile);

  const placeholder = tile._placeholder;
  const rect = placeholder.getBoundingClientRect();

  tile.style.transitionTimingFunction = "ease-out";
  overlay.style.transitionTimingFunction = "ease-out";
  overlay.classList.remove("visible");
  // start the crossfade back to the thumbnail now, alongside the shrink —
  // .expanded stays until the geometry animation ends
  tile.classList.remove("open");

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
  tile._thumbCanvas = canvas;

  const saved = loadSnapshot(exp.id);
  if (saved) {
    const img = new Image();
    img.onload = () => {
      canvas._snapshotImg = img;
      redrawThumbnails(lastTileSize);
    };
    img.src = saved;
  }

  canvas._draw = (ctx, w, h) => {
    if (canvas._snapshotImg) {
      ctx.clearRect(0, 0, w, h);
      // snapshots are stored in the canonical light palette, so the dark
      // theme needs them flipped — otherwise a played tile stays a bright
      // white block on an otherwise inverted page
      ctx.save();
      if (isInverted()) ctx.filter = "invert(1)";
      ctx.drawImage(canvas._snapshotImg, 0, 0, w, h);
      ctx.restore();
      return;
    }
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

  // Expanding only ever happens from a click on the (collapsed) tile
  // itself. Collapsing happens on a click outside the expanded tile (see
  // the document-level listener below) — clicks inside the experience
  // must never close it.
  tile.addEventListener("click", () => {
    if (tile.classList.contains("expanded")) return;

    if (openTile && openTile !== tile) {
      collapseTile(openTile);
    }

    expandTile(tile);
    openTile = tile;

    if (!initialized) {
      tile._api = exp.init(mount) || null;
      initialized = true;
    }
  });
});

document.addEventListener("click", (e) => {
  if (!openTile) return;
  if (openTile.contains(e.target)) return;
  // the theme toggle is always-visible chrome, not "outside the
  // experience" in the sense the design doc means — flipping colors
  // must not close whatever is open
  if (e.target.closest("#theme-toggle")) return;
  collapseTile(openTile);
  openTile = null;
});

const themeToggle = document.createElement("div");
themeToggle.id = "theme-toggle";
themeToggle.addEventListener("click", toggleTheme);
document.body.appendChild(themeToggle);

onThemeChange(() => redrawThumbnails(lastTileSize));

layoutGrid();
window.addEventListener("resize", layoutGrid);
