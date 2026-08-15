// Scaffolding for the "Secret rules" experience: input line, layout,
// correct/incorrect + rule symbols, and the difficulty/replay flow.
//
// The actual rules (what makes a submission correct) live in ./rules.js —
// that file is the only part of this experience meant to be authored by
// hand, not generated.

import { drawBlockyGlyph } from "../../util/blocky.js";
import { hiDPICanvas } from "../../util/canvas.js";
import { RULES } from "./rules.js";

const SYMBOL_SIZE = 64;
const CORRECT_TO_WIN = 3;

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

function drawResultSymbol(ctx, size, result) {
  ctx.clearRect(0, 0, size, size);
  if (result === null) return;

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.32;

  ctx.save();
  ctx.strokeStyle = "#000";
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

export function initSecretRules(mount) {
  mount.innerHTML = "";

  const stage = document.createElement("div");
  stage.style.display = "flex";
  stage.style.alignItems = "center";
  stage.style.justifyContent = "center";
  stage.style.width = "100%";
  stage.style.minHeight = "60vmin";
  mount.appendChild(stage);

  let currentPool = [];
  let currentRule = null;
  let correctStreak = 0;

  function pickNewRule(ruleCtx) {
    currentRule = currentPool[Math.floor(Math.random() * currentPool.length)];
    ruleCtx.clearRect(0, 0, SYMBOL_SIZE, SYMBOL_SIZE);
    drawBlockyGlyph(ruleCtx, currentRule.id, 4, 4, SYMBOL_SIZE - 8, 5);
  }

  function buildRow() {
    stage.innerHTML = "";

    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.alignItems = "center";
    row.style.justifyContent = "center";
    row.style.gap = "6vmin";
    row.style.width = "100%";

    const resultCanvas = document.createElement("canvas");
    const ruleCanvas = document.createElement("canvas");
    const resultCtx = hiDPICanvas(resultCanvas, SYMBOL_SIZE, SYMBOL_SIZE);
    const ruleCtx = hiDPICanvas(ruleCanvas, SYMBOL_SIZE, SYMBOL_SIZE);

    const input = document.createElement("input");
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.style.font = "4vmin monospace";
    input.style.textAlign = "center";
    input.style.border = "none";
    input.style.borderBottom = "0.4vmin solid #000";
    input.style.background = "transparent";
    input.style.color = "#000";
    input.style.width = "40%";
    input.style.outline = "none";

    row.appendChild(resultCanvas);
    row.appendChild(input);
    row.appendChild(ruleCanvas);
    stage.appendChild(row);

    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const text = input.value;
      if (text.length === 0) return;

      const passed = currentRule.check(text);
      drawResultSymbol(resultCtx, SYMBOL_SIZE, passed);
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
    drawResultSymbol(resultCtx, SYMBOL_SIZE, null);
    input.focus();
  }

  function startGame(count) {
    correctStreak = 0;
    currentPool = sampleRules(count);
    buildRow();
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

    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.alignItems = "center";
    row.style.justifyContent = "center";
    row.style.gap = "6vmin";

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
}
