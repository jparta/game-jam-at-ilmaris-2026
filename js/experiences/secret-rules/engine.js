// Scaffolding for the "Secret rules" experience: input line, layout,
// correct/incorrect + rule symbols, and difficulty progression.
//
// The actual rules (what makes a submission correct) live in ./rules.js —
// that file is the only part of this experience meant to be authored by
// hand, not generated.

import { drawBlockyGlyph } from "../../util/blocky.js";
import { getRulesForDifficulty, maxDifficulty } from "./rules.js";

const CORRECT_STREAK_TO_LEVEL_UP = 5;
const SYMBOL_SIZE = 64;

function drawResultSymbol(ctx, w, h, result) {
  ctx.clearRect(0, 0, w, h);
  if (result === null) return;

  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) * 0.32;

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

  const row = document.createElement("div");
  row.style.display = "flex";
  row.style.alignItems = "center";
  row.style.justifyContent = "center";
  row.style.gap = "6vmin";
  row.style.width = "100%";
  row.style.minHeight = "60vmin";

  const resultCanvas = document.createElement("canvas");
  resultCanvas.width = SYMBOL_SIZE;
  resultCanvas.height = SYMBOL_SIZE;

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

  const ruleCanvas = document.createElement("canvas");
  ruleCanvas.width = SYMBOL_SIZE;
  ruleCanvas.height = SYMBOL_SIZE;

  row.appendChild(resultCanvas);
  row.appendChild(input);
  row.appendChild(ruleCanvas);
  mount.appendChild(row);

  const resultCtx = resultCanvas.getContext("2d");
  const ruleCtx = ruleCanvas.getContext("2d");

  let difficulty = 1;
  let correctStreak = 0;
  let currentRule = null;

  function pickNewRule() {
    const pool = getRulesForDifficulty(difficulty);
    currentRule = pool[Math.floor(Math.random() * pool.length)];
    ruleCtx.clearRect(0, 0, SYMBOL_SIZE, SYMBOL_SIZE);
    drawBlockyGlyph(ruleCtx, currentRule.id, 4, 4, SYMBOL_SIZE - 8, 5);
    // result symbol is left as-is here: it should keep showing the last
    // submission's result while the line is empty, and only get cleared
    // explicitly (see initSecretRules) or overwritten by the next submit.
  }

  input.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const text = input.value;
    if (text.length === 0) return;

    const passed = currentRule.check(text);
    drawResultSymbol(resultCtx, SYMBOL_SIZE, SYMBOL_SIZE, passed);

    if (passed) {
      correctStreak++;
      if (
        correctStreak >= CORRECT_STREAK_TO_LEVEL_UP &&
        difficulty < maxDifficulty()
      ) {
        difficulty++;
        correctStreak = 0;
      }
    } else {
      correctStreak = 0;
    }

    input.value = "";
    // empty line presented -> new rule
    pickNewRule();
  });

  pickNewRule();
  drawResultSymbol(resultCtx, SYMBOL_SIZE, SYMBOL_SIZE, null);
  input.focus();
}
