// "Cellular automaton" experience (see design doc): exper places sticks on
// a 20x20 grid (left click = horizontal, right click = vertical). A play
// button steps the growth rule once; a double-click on it runs steps
// automatically; while running, a triple/quadruple click speeds up/slows
// down the run. A single click while running stops it. An 'x' button
// clears the grid.

import { hiDPICanvas } from "../../util/canvas.js";
import { fg, bg, onThemeChange } from "../../util/theme.js";

const GRID_SIZE = 20;
const STEP_UPDATE_MS = 500;
const AUTO_RUN_GAP_MS = 1000;
const CLICK_BURST_WINDOW_MS = 600;
const SPEED_FACTOR = 1.5;
const BUTTON_SIZE = 64;
const SNAPSHOT_SIZE = 640;

function createEmptyGrid() {
  return Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ({ h: false, v: false }))
  );
}

// A stick is drawn as a rectangle: full cell length along its own
// orientation, a quarter of the cell thick across it, growing from the
// cell's center (used for the ease-in reveal animation).
function drawStick(ctx, col, row, cell, orient, scale) {
  if (scale <= 0) return;
  const cx = col * cell + cell / 2;
  const cy = row * cell + cell / 2;
  const thick = cell / 4;
  const w = orient === "h" ? cell : thick;
  const h = orient === "h" ? thick : cell;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function scaleFor(animating, r, c, orient) {
  if (animating && animating.r === r && animating.c === c && animating.orient === orient) {
    return animating.scale;
  }
  return 1;
}

function drawGrid(ctx, size, gridState, fgColor, bgColor, animating) {
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, size, size);

  const cell = size / GRID_SIZE;
  ctx.strokeStyle = fgColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= GRID_SIZE; i++) {
    // Pixel-snapped for crisp hairlines, but clamped away from the exact
    // canvas edge — otherwise the last line (i === GRID_SIZE) can round to
    // a device pixel just past the canvas's physical width/height (a hiDPI
    // rounding artifact) and get silently clipped off entirely.
    const p = Math.min(size - 0.5, Math.max(0.5, Math.round(i * cell) + 0.5));
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
  }
  ctx.stroke();

  ctx.fillStyle = fgColor;
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const st = gridState[r][c];
      if (st.h) drawStick(ctx, c, r, cell, "h", scaleFor(animating, r, c, "h"));
      if (st.v) drawStick(ctx, c, r, cell, "v", scaleFor(animating, r, c, "v"));
    }
  }
}

function drawPlayIcon(ctx, size, color) {
  ctx.clearRect(0, 0, size, size);
  const pad = size * 0.18;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pad, pad);
  ctx.lineTo(pad, size - pad);
  ctx.lineTo(size - pad, size / 2);
  ctx.closePath();
  ctx.fill();
}

function drawClearIcon(ctx, size, color) {
  ctx.clearRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.32;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = r * 0.4;
  ctx.lineCap = "square";
  ctx.beginPath();
  ctx.moveTo(cx - r, cy - r);
  ctx.lineTo(cx + r, cy + r);
  ctx.moveTo(cx + r, cy - r);
  ctx.lineTo(cx - r, cy + r);
  ctx.stroke();
  ctx.restore();
}

// For every existing stick, its two ends (along its own orientation) grow
// a stick of the *other* orientation if that cell is empty. All additions
// are computed from one snapshot of the grid, so they apply simultaneously;
// a cell targeted from two directions with different orientations gets both
// (the "union" case from the design doc).
function computeStepAdditions(grid) {
  const additions = [];
  const seen = new Set();

  function tryAdd(rr, cc, orient) {
    if (rr < 0 || rr >= GRID_SIZE || cc < 0 || cc >= GRID_SIZE) return;
    if (grid[rr][cc].h || grid[rr][cc].v) return;
    const key = rr + "," + cc + "," + orient;
    if (seen.has(key)) return;
    seen.add(key);
    additions.push({ r: rr, c: cc, orient });
  }

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const cell = grid[r][c];
      if (cell.h) {
        tryAdd(r, c - 1, "v");
        tryAdd(r, c + 1, "v");
      }
      if (cell.v) {
        tryAdd(r - 1, c, "h");
        tryAdd(r + 1, c, "h");
      }
    }
  }
  return additions;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function initCellularAutomaton(mount) {
  mount.innerHTML = "";

  let grid = createEmptyGrid();
  let animGen = 0;
  let currentAnimating = null;
  let stepInProgress = false;
  let autoRunning = false;
  let autoRunTimeoutId = null;
  let autoRunGapMs = AUTO_RUN_GAP_MS;
  let playClickCount = 0;
  let playClickTimer = null;
  let playBurstWasRunning = false;

  const wrap = document.createElement("div");
  wrap.style.boxSizing = "border-box";
  wrap.style.display = "flex";
  wrap.style.width = "100%";
  wrap.style.height = "100%";
  wrap.style.padding = "4vmin";
  wrap.style.gap = "4vmin";
  mount.appendChild(wrap);

  const leftPane = document.createElement("div");
  leftPane.style.flex = "1";
  leftPane.style.minWidth = "0";
  leftPane.style.minHeight = "0";
  leftPane.style.display = "flex";
  leftPane.style.alignItems = "center";
  leftPane.style.justifyContent = "center";
  wrap.appendChild(leftPane);

  const canvas = document.createElement("canvas");
  canvas.style.cursor = "pointer";
  leftPane.appendChild(canvas);

  const sidebar = document.createElement("div");
  sidebar.style.width = "20%";
  sidebar.style.display = "flex";
  sidebar.style.flexDirection = "column";
  sidebar.style.alignItems = "center";
  sidebar.style.justifyContent = "flex-start";
  sidebar.style.gap = "8vmin";
  sidebar.style.padding = "6vmin 2vmin";
  wrap.appendChild(sidebar);

  const playBtn = document.createElement("canvas");
  playBtn.style.cursor = "pointer";
  sidebar.appendChild(playBtn);

  const clearBtn = document.createElement("canvas");
  clearBtn.style.cursor = "pointer";
  sidebar.appendChild(clearBtn);

  const snapshotCanvas = document.createElement("canvas");
  snapshotCanvas.width = SNAPSHOT_SIZE;
  snapshotCanvas.height = SNAPSHOT_SIZE;
  const snapshotCtx = snapshotCanvas.getContext("2d");

  let ctx = null;
  let canvasSize = 0;
  let playCtx = null;
  let clearCtx = null;

  function render() {
    if (!ctx) return;
    drawGrid(ctx, canvasSize, grid, fg(), bg(), currentAnimating);
  }

  function renderSnapshot() {
    drawGrid(snapshotCtx, SNAPSHOT_SIZE, grid, fg(), bg(), null);
  }

  function renderButtons() {
    if (playCtx) drawPlayIcon(playCtx, BUTTON_SIZE, fg());
    if (clearCtx) drawClearIcon(clearCtx, BUTTON_SIZE, fg());
  }

  function layout() {
    const rect = leftPane.getBoundingClientRect();
    canvasSize = Math.max(40, Math.min(rect.width, rect.height));
    ctx = hiDPICanvas(canvas, canvasSize, canvasSize);
    render();
  }

  const ro = new ResizeObserver(layout);
  ro.observe(leftPane);

  playCtx = hiDPICanvas(playBtn, BUTTON_SIZE, BUTTON_SIZE);
  clearCtx = hiDPICanvas(clearBtn, BUTTON_SIZE, BUTTON_SIZE);
  renderButtons();

  function animateAddition(add, gen, onDone) {
    grid[add.r][add.c][add.orient] = true;
    currentAnimating = { ...add, scale: 0 };
    const start = performance.now();
    function frame(now) {
      if (gen !== animGen) return;
      const t = Math.min(1, (now - start) / STEP_UPDATE_MS);
      currentAnimating.scale = t * t * t; // ease-in
      render();
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        currentAnimating = null;
        render();
        onDone();
      }
    }
    requestAnimationFrame(frame);
  }

  function runStep(cb) {
    const gen = animGen;
    const additions = shuffle(computeStepAdditions(grid));
    if (additions.length === 0) {
      cb();
      return;
    }
    let i = 0;
    function next() {
      if (gen !== animGen) return;
      if (i >= additions.length) {
        cb();
        return;
      }
      animateAddition(additions[i++], gen, next);
    }
    next();
  }

  function triggerStep() {
    if (stepInProgress) return;
    stepInProgress = true;
    runStep(() => {
      stepInProgress = false;
      renderSnapshot();
    });
  }

  function autoRunLoop() {
    if (!autoRunning) return;
    stepInProgress = true;
    runStep(() => {
      stepInProgress = false;
      renderSnapshot();
      if (!autoRunning) return;
      autoRunTimeoutId = setTimeout(autoRunLoop, autoRunGapMs);
    });
  }

  function startAutoRun() {
    if (autoRunning) return;
    autoRunning = true;
    autoRunLoop();
  }

  function stopAutoRun() {
    autoRunning = false;
    if (autoRunTimeoutId) {
      clearTimeout(autoRunTimeoutId);
      autoRunTimeoutId = null;
    }
  }

  function handleCellClick(e, orient) {
    const rect = canvas.getBoundingClientRect();
    const cell = canvasSize / GRID_SIZE;
    const col = Math.floor((e.clientX - rect.left) / cell);
    const row = Math.floor((e.clientY - rect.top) / cell);
    if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return;
    grid[row][col][orient] = true;
    render();
    renderSnapshot();
  }

  canvas.addEventListener("click", (e) => handleCellClick(e, "h"));
  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    handleCellClick(e, "v");
  });

  // A click burst (1-4 clicks landing within CLICK_BURST_WINDOW_MS of each
  // other) is resolved once the burst goes quiet, rather than reacting to
  // each click as it happens — otherwise the first click of a double/triple/
  // quadruple click would already have fired its own (wrong) action.
  function resolvePlayClicks(count, wasRunning) {
    if (wasRunning) {
      if (count === 1) stopAutoRun();
      else if (count === 3) autoRunGapMs /= SPEED_FACTOR;
      else if (count === 4) autoRunGapMs *= SPEED_FACTOR;
    } else {
      if (count === 1) triggerStep();
      else if (count === 2) startAutoRun();
    }
  }

  playBtn.addEventListener("click", () => {
    if (playClickCount === 0) playBurstWasRunning = autoRunning;
    playClickCount++;
    clearTimeout(playClickTimer);
    playClickTimer = setTimeout(() => {
      resolvePlayClicks(playClickCount, playBurstWasRunning);
      playClickCount = 0;
    }, CLICK_BURST_WINDOW_MS);
  });

  clearBtn.addEventListener("click", () => {
    stopAutoRun();
    animGen++; // abort any in-flight step animation
    grid = createEmptyGrid();
    currentAnimating = null;
    stepInProgress = false;
    autoRunGapMs = AUTO_RUN_GAP_MS;
    render();
    renderSnapshot();
  });

  onThemeChange(() => {
    render();
    renderButtons();
    renderSnapshot();
  });

  layout();
  renderSnapshot();

  return {
    snapshot: () => snapshotCanvas,
  };
}
