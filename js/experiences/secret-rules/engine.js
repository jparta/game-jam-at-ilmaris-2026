// Scaffolding for the "Secret rules" experience: input line, layout,
// correct/incorrect + rule symbols, and the difficulty/replay flow.
//
// The actual rules (what makes a submission correct) live in ./rules.js —
// that file is the only part of this experience meant to be authored by
// hand, not generated.

import { drawBlockyGlyph } from "../../util/blocky.js";
import { fg, bg, onThemeChange } from "../../util/theme.js";
import { RULES } from "./rules.js";

// Symbols are drawn once into a fixed high-resolution backing store and
// then sized on screen purely in viewport units, so they scale with the
// window (and stay sharp doing it) without needing to be re-rendered on
// every resize.
const SYMBOL_RES = 256;
const SYMBOL_CSS_SIZE = "12vmin";
const GLYPH_INSET = SYMBOL_RES * 0.0625;
const CORRECT_TO_WIN = 3;

function makeSymbolCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = SYMBOL_RES;
  canvas.height = SYMBOL_RES;
  canvas.style.width = SYMBOL_CSS_SIZE;
  canvas.style.height = SYMBOL_CSS_SIZE;
  return canvas;
}

// Easy/Medium/Hard from the design doc: each tier's "list length" is how
// many rules get sampled into play for that game. A tier is only offered
// on the difficulty menu once RULES has enough entries to fill it.
const DIFFICULTY_TIERS = [
  { count: 3, color: "#2ecc40" }, // easy, green
  { count: 6, color: "#ffd400" }, // medium, yellow
  { count: 9, color: "#ff3b30" }, // hard, red
];

function qualifyingTiers() {
  return DIFFICULTY_TIERS.filter((t) => RULES.length >= t.count);
}

function sampleRules(n) {
  const pool = [...RULES];
  const size = Math.min(n, pool.length);
  const picked = [];
  for (let i = 0; i < size; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(idx, 1)[0]);
  }
  return picked;
}

function drawResultSymbol(ctx, size, result, color = null) {
  ctx.clearRect(0, 0, size, size);
  if (result === null) return;

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.32;

  ctx.save();
  ctx.strokeStyle = color || fg();
  ctx.lineCap = "square";

  if (result === true) {
    ctx.lineWidth = r * 0.45;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.lineWidth = r * 0.4;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy - r);
    ctx.lineTo(cx + r, cy + r);
    ctx.moveTo(cx + r, cy - r);
    ctx.lineTo(cx - r, cy + r);
    ctx.stroke();
  }
  ctx.restore();
}

function restartPulse(canvas) {
  canvas.classList.remove("result-pulse");
  void canvas.offsetWidth; // reflow, so re-adding the class restarts the animation
  canvas.classList.add("result-pulse");
}

// Offscreen square canvas mirroring the last-seen game state (current rule
// symbol + last result), used as the grid thumbnail once this experience
// has been played (see design doc: "last game state is captured in a
// canvas and used for the thumbnail"). Sized well above typical on-screen
// thumbnail size so drawImage() is downscaling, not upscaling a blurry
// low-res source, and cheap enough at this resolution to keep in
// localStorage as a PNG data URL.
const SNAPSHOT_SIZE = 640;

export function initSecretRules(mount) {
  mount.innerHTML = "";

  const stage = document.createElement("div");
  stage.style.display = "flex";
  stage.style.alignItems = "center";
  stage.style.justifyContent = "center";
  stage.style.width = "100%";
  stage.style.height = "100%";
  mount.appendChild(stage);

  const snapshotCanvas = document.createElement("canvas");
  snapshotCanvas.width = SNAPSHOT_SIZE;
  snapshotCanvas.height = SNAPSHOT_SIZE;
  const snapshotCtx = snapshotCanvas.getContext("2d");

  let currentPool = [];
  let currentRule = null;
  let correctStreak = 0;
  let lastResult = null;

  // elements of the row currently on screen, kept so a theme toggle can
  // recolor them in place without touching game state
  let liveResultCtx = null;
  let liveRuleCtx = null;
  let liveInput = null;

  // the input is a solid block of the foreground color with knocked-out
  // text, so both of its colors have to be reapplied on a theme flip —
  // inline styles set at build time don't track the CSS variables
  function paintInput(input) {
    input.style.background = fg();
    input.style.color = bg();
  }

  // Always rendered in the canonical light palette (white ground, black
  // ink) regardless of the theme in effect when it was captured. The PNG
  // bakes its colors in permanently, so a snapshot taken in inverted mode
  // would stay white-on-black forever and clash once the theme flipped
  // back. app.js inverts it at draw time instead (see canvas._draw).
  function renderSnapshot() {
    const s = SNAPSHOT_SIZE;
    snapshotCtx.save();
    snapshotCtx.globalCompositeOperation = "source-over";
    snapshotCtx.clearRect(0, 0, s, s);

    // two symbols stacked with equal padding above, between, and below —
    // fills the square instead of leaving most of it blank
    const pad = s * 0.08;
    const symSize = (s - 3 * pad) / 2;

    if (currentRule) {
      drawBlockyGlyph(snapshotCtx, currentRule.id, (s - symSize) / 2, pad, symSize, 5, "#000000");
    }
    if (lastResult !== null) {
      snapshotCtx.save();
      snapshotCtx.translate((s - symSize) / 2, pad + symSize + pad);
      drawResultSymbol(snapshotCtx, symSize, lastResult, "#000000");
      snapshotCtx.restore();
    }

    // paint the ground *behind* what was drawn: drawResultSymbol clears
    // its own square before stroking, which would punch a transparent
    // hole through a background painted up front and let the tile's own
    // color show through the snapshot
    snapshotCtx.globalCompositeOperation = "destination-over";
    snapshotCtx.fillStyle = "#ffffff";
    snapshotCtx.fillRect(0, 0, s, s);
    snapshotCtx.restore();
  }

  function redrawLive() {
    if (liveInput) paintInput(liveInput);
    if (liveResultCtx) drawResultSymbol(liveResultCtx, SYMBOL_RES, lastResult);
    if (liveRuleCtx && currentRule) {
      liveRuleCtx.clearRect(0, 0, SYMBOL_RES, SYMBOL_RES);
      drawBlockyGlyph(liveRuleCtx, currentRule.id, GLYPH_INSET, GLYPH_INSET, SYMBOL_RES - 2 * GLYPH_INSET, 5, fg());
    }
    renderSnapshot();
  }

  onThemeChange(redrawLive);

  function pickNewRule(ruleCtx) {
    currentRule = currentPool[Math.floor(Math.random() * currentPool.length)];
    ruleCtx.clearRect(0, 0, SYMBOL_RES, SYMBOL_RES);
    drawBlockyGlyph(ruleCtx, currentRule.id, GLYPH_INSET, GLYPH_INSET, SYMBOL_RES - 2 * GLYPH_INSET, 5, fg());
    renderSnapshot();
  }

  function buildColumn() {
    stage.innerHTML = "";

    // space-evenly, not center-with-a-gap: the design doc asks for equal
    // spacing between siblings *and* between them and the container edge.
    // The result and rule symbols are the same size, so distributing all
    // three evenly still leaves the input exactly at the centre.
    const column = document.createElement("div");
    column.style.display = "flex";
    column.style.flexDirection = "column";
    column.style.alignItems = "center";
    column.style.justifyContent = "space-evenly";
    column.style.width = "100%";
    column.style.height = "100%";

    const resultCanvas = makeSymbolCanvas();
    const ruleCanvas = makeSymbolCanvas();
    const resultCtx = resultCanvas.getContext("2d");
    const ruleCtx = ruleCanvas.getContext("2d");
    resultCanvas.style.opacity = "0";
    liveResultCtx = resultCtx;
    liveRuleCtx = ruleCtx;
    lastResult = null;

    const input = document.createElement("input");
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.style.font = "4vmin monospace";
    input.style.textAlign = "center";
    input.style.border = "none";
    paintInput(input);
    liveInput = input;
    input.style.caretColor = "transparent";
    input.style.cursor = "default";
    input.style.padding = "1.5vmin 3vmin";
    input.style.width = "40%";
    input.style.outline = "none";

    column.appendChild(resultCanvas);
    column.appendChild(input);
    column.appendChild(ruleCanvas);
    stage.appendChild(column);

    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const text = input.value;
      if (text.length === 0) return;

      const passed = currentRule.check(text);
      lastResult = passed;
      drawResultSymbol(resultCtx, SYMBOL_RES, passed);
      restartPulse(resultCanvas);
      renderSnapshot();
      input.value = "";

      if (passed) {
        correctStreak++;
        if (correctStreak >= CORRECT_TO_WIN) {
          endGame();
          return;
        }
      } else {
        correctStreak = 0;
      }

      // empty line presented -> new rule
      pickNewRule(ruleCtx);
    });

    pickNewRule(ruleCtx);
    input.focus();
  }

  function startGame(count) {
    correctStreak = 0;
    currentPool = sampleRules(count);
    buildColumn();
  }

  function endGame() {
    const tiers = qualifyingTiers();
    if (tiers.length === 0) {
      // rules.js doesn't have enough entries yet for even the easy tier
      // (needs 3+) — skip the picker and keep the scaffold playable with
      // whatever's authored so far.
      startGame(RULES.length);
      return;
    }
    showDifficultyPicker(tiers);
  }

  function showDifficultyPicker(tiers) {
    stage.innerHTML = "";
    liveResultCtx = null;
    liveRuleCtx = null;
    liveInput = null;

    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.alignItems = "center";
    row.style.justifyContent = "space-evenly";
    row.style.width = "100%";

    for (const tier of tiers) {
      const btn = document.createElement("div");
      btn.style.width = "10vmin";
      btn.style.height = "10vmin";
      btn.style.background = tier.color;
      btn.style.cursor = "pointer";
      btn.addEventListener("click", () => startGame(tier.count));
      row.appendChild(btn);
    }

    stage.appendChild(row);
  }

  const tiers = qualifyingTiers();
  const lowest = tiers[0] || { count: RULES.length };
  startGame(lowest.count);

  return {
    snapshot: () => snapshotCanvas,
  };
}
