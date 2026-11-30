// Snake bot player and fast simulation, for difficulty trials (asked for by the human, 2026-11-30).
// Injected into experiences/snake/src/prototype.html by run-trials.mjs (or pasted into the page's console).
// The bot only presses the arrow keys, as a player does, through the page's own key handlers.
//
// Skill: one number from 0 (beginner) to 1 (advanced), mapped linearly to:
//   reaction: seconds between decisions (0.45 to 0.10), each ± 30% at random;
//   tap interval: seconds between quick taps while turning hard (0.28 to 0.12); a tap is held 66 ms
//     (the human's median);
//   look-ahead: how far ahead it watches for bodies (50 to 260 px);
//   aim error: random error in its aim at food (± 30 to ± 3 degrees);
//   hunting: the chance that a decision goes after a computer snake's body instead of food (0 to 1).
// Decision: it aims at the food with the least (distance + turning radius x angle) and checks its path
// for bodies (see decide below).
// Clock: performance.now is replaced by a simulated clock, so the game's real-clock key timing
// follows the simulation.
(() => {
  let simulatedMilliseconds = 0;
  // How well the computer snakes do (added 2026-11-30): food they eat, and how often one cuts itself
  // (its new piece is a mutated child). Counted by wrapping the game's own functions.
  let computerFoodEaten = 0, computerSelfCuts = 0;
  const originalEatFood = eatFood, originalSplitSnakeAt = splitSnakeAt;
  eatFood = snake => { const before = foods.length; originalEatFood(snake); if (snake.controlledBy === "computer") computerFoodEaten += before - foods.length; };
  splitSnakeAt = (snake, hitIndex, cutter) => { if (snake === cutter && snake.controlledBy === "computer") computerSelfCuts++; originalSplitSnakeAt(snake, hitIndex, cutter); };
  performance.now = () => simulatedMilliseconds;
  window.requestAnimationFrame = () => 0;
  const lerp = (low, high, share) => low + (high - low) * share;
  const press = (key, down) => window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { key }));
  const wrappedDelta = (delta, size) => ((delta % size) + size * 1.5) % size - size / 2;

  function makeBot(skill) {
    return {
      reactionSeconds: lerp(0.45, 0.10, skill), tapIntervalSeconds: lerp(0.28, 0.12, skill),
      lookAheadPixels: lerp(50, 260, skill), aimErrorRadians: lerp(30, 3, skill) * Math.PI / 180,
      huntChance: skill, holdSeconds: 0.066, secondsUntilDecision: 0, direction: 0, tapping: false,
      heldKey: null, secondsUntilRelease: 0, secondsUntilNextTap: 0, aimError: 0,
    };
  }

  // Its own body beyond the first few points: the only thing its head must not hit (hitting another
  // snake's body cuts that snake). Positions relative to the head, screen wrapping taken into account.
  function obstaclePoints(player, withinPixels) {
    const points = [], limit = withinPixels * withinPixels;
    for (const snake of [player]) {
      for (let index = BODY_POINTS_IGNORED_NEAR_HEAD * 2; index < snake.bodyPoints.length; index += 2) {
        const point = snake.bodyPoints[index];
        const dx = wrappedDelta(point.x - player.headX, viewWidth), dy = wrappedDelta(point.y - player.headY, viewHeight);
        if (dx * dx + dy * dy < limit) points.push([dx, dy]); // only points the look-ahead can reach
      }
    }
    return points;
  }
  // How far (pixels along the path) the head gets before coming within the clearance of a body point,
  // if it turns at the given rate (radians per pixel travelled, signed) for the look-ahead distance.
  // Infinity: no body point on the way.
  function distanceToFirstHit(points, heading, curvature, lookAhead, clearance) {
    let x = 0, y = 0, angle = heading;
    for (let travelled = 8; travelled <= lookAhead; travelled += 8) {
      angle += curvature * 8; x += Math.cos(angle) * 8; y += Math.sin(angle) * 8;
      for (const [px, py] of points) if ((px - x) ** 2 + (py - y) ** 2 < clearance * clearance) return travelled;
    }
    return Infinity;
  }

  // The bot picks the way it wants to turn (toward its target, or straight on a small angle), then checks
  // that path, and going straight and the other way, for its own body within its look-ahead. It takes the
  // first clear one in that order, or, if none is clear, the one that hits furthest away.
  function decide(bot, player) {
    bot.aimError = (Math.random() * 2 - 1) * bot.aimErrorRadians;
    const turningRadius = currentSnakeSpeed(player) / (degreesToRadians(settings.playerTurnRateDegreesPerSecond) * 4);
    // Hunting: with a chance equal to its skill, a decision targets the middle of the nearest computer
    // snake's body (cutting it gives length, and it is how computer snakes are cleared), else food.
    const targets = [];
    if (Math.random() < bot.huntChance) {
      for (const snake of snakes) {
        if (snake.controlledBy !== "computer" || snake.deadForSeconds !== null) continue;
        const middle = snake.bodyPoints[Math.floor(snake.bodyPoints.length / 2)];
        if (middle) targets.push(middle);
      }
    }
    if (!targets.length) targets.push(...foods);
    let best = null;
    for (const food of targets) {
      const dx = wrappedDelta(food.x - player.headX, viewWidth), dy = wrappedDelta(food.y - player.headY, viewHeight);
      const angle = Math.atan2(Math.sin(Math.atan2(dy, dx) - player.headingRadians), Math.cos(Math.atan2(dy, dx) - player.headingRadians));
      const cost = Math.hypot(dx, dy) + turningRadius * Math.abs(angle);
      if (!best || cost < best.cost) best = { cost, angle };
    }
    const angle = best ? best.angle + bot.aimError : 0;
    const wanted = Math.abs(angle) < 0.1 ? 0 : Math.sign(angle);
    const clearance = SNAKE_THICKNESS_PIXELS * 1.5;
    const points = obstaclePoints(player, bot.lookAheadPixels + clearance);
    // A hard turn while tapping: about 4 times the base rate, as radians per pixel travelled.
    const hardCurvature = degreesToRadians(settings.playerTurnRateDegreesPerSecond) * 4 / currentSnakeSpeed(player);
    const options = wanted === 0 ? [0, 1, -1] : [wanted, 0, -wanted];
    let chosen = null;
    for (const direction of options) {
      const hitAt = distanceToFirstHit(points, player.headingRadians, direction * hardCurvature, bot.lookAheadPixels, clearance);
      if (!chosen || hitAt > chosen.hitAt) chosen = { direction, hitAt };
      if (hitAt === Infinity) break;
    }
    bot.direction = chosen.direction;
    // Turning to dodge, or a large angle to the food: quick taps. A small angle: one brief press.
    bot.tapping = chosen.direction !== wanted || Math.abs(angle) > 0.25;
  }

  // Runs the bot's key presses for one step of the simulation.
  function driveKeys(bot, elapsedSeconds) {
    if (bot.heldKey) {
      bot.secondsUntilRelease -= elapsedSeconds;
      if (bot.secondsUntilRelease <= 0) { press(bot.heldKey, false); bot.heldKey = null; }
    }
    bot.secondsUntilNextTap -= elapsedSeconds;
    if (bot.direction !== 0 && !bot.heldKey && bot.secondsUntilNextTap <= 0) {
      bot.heldKey = bot.direction > 0 ? "ArrowRight" : "ArrowLeft";
      press(bot.heldKey, true);
      bot.secondsUntilRelease = bot.holdSeconds;
      bot.secondsUntilNextTap = bot.tapping ? bot.tapIntervalSeconds : bot.reactionSeconds;
      if (!bot.tapping) bot.direction = 0; // a small correction is one brief press
    }
  }

  // One game: returns survival, whether the field got back to zero computer snakes with the player
  // alive (and when), and counts. Ends at the player's death or at the time limit.
  window.playBotGame = (skill, settingsOverride, options = {}) => {
    const { timeStepSeconds = 1 / 20, secondsLimit = 300, view = [1174, 787] } = options;
    settings = { ...settingDefaults(), ...settingsOverride };
    viewWidth = view[0]; viewHeight = view[1];
    gameRecordings.length = 0;
    for (const input of Object.values(playerTurnInput)) { input.held = false; input.tapTimesSeconds = []; input.releasedAtSeconds = -Infinity; }
    restartSession();
    const bot = makeBot(skill);
    computerFoodEaten = 0; computerSelfCuts = 0;
    let computerSnakeSeconds = 0, loneComputerSeconds = 0;
    let firstComputerSeconds = null, zeroAgainSeconds = null, playerSelfCuts = 0, playerCutByComputer = 0, computerCutByPlayer = 0, maximumComputers = 0, foodEaten = 0;
    const steps = Math.round(secondsLimit / timeStepSeconds);
    let step = 0;
    for (; step < steps; step++) {
      viewWidth = view[0]; viewHeight = view[1];
      const player = playerSnake();
      if (!player) break;
      bot.secondsUntilDecision -= timeStepSeconds;
      if (bot.secondsUntilDecision <= 0) { decide(bot, player); bot.secondsUntilDecision = bot.reactionSeconds * (0.7 + Math.random() * 0.6); }
      driveKeys(bot, timeStepSeconds);
      simulatedMilliseconds += timeStepSeconds * 1000;
      update(timeStepSeconds);
      const computers = snakes.filter(snake => snake.controlledBy === "computer" && snake.deadForSeconds === null).length;
      maximumComputers = Math.max(maximumComputers, computers);
      computerSnakeSeconds += computers * timeStepSeconds;
      if (computers === 1) loneComputerSeconds += timeStepSeconds;
      if (computers > 0 && firstComputerSeconds === null) firstComputerSeconds = sessionSeconds;
      if (zeroAgainSeconds === null && firstComputerSeconds !== null && computers === 0 && playerSnake()) zeroAgainSeconds = sessionSeconds;
    }
    for (const [, kind] of (currentGameRecording ? currentGameRecording.events : [])) {
      if (kind === "player-cut-self") playerSelfCuts++;
      if (kind === "player-cut-by-computer") playerCutByComputer++;
      if (kind === "player-cut-computer") computerCutByPlayer++;
      if (kind === "player-ate") foodEaten++;
    }
    if (bot.heldKey) press(bot.heldKey, false);
    const survivedSeconds = Math.min(secondsLimit, step * timeStepSeconds);
    const player = playerSnake();
    return { survivedSeconds, alive: !!player, firstComputerSeconds, zeroAgainSeconds, playerSelfCuts, playerCutByComputer, computerCutByPlayer, maximumComputers, foodEaten, computerFoodEaten, computerSelfCuts, computerSnakeSeconds, loneComputerSeconds };
  };
  return "bot ready";
})();
