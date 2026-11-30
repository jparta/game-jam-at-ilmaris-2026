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
//   hunting: the chance that a decision goes after a computer snake's body instead of food (0 to 1);
//   staying in the middle: how much it prefers targets near the middle of the screen (0 to 1 x the
//     target's distance from the middle added to its cost; the human found staying in the middle helps).
// Advanced skills fade in at the top (asked for by the human, 2026-11-30), as shares of decisions:
//   food race: skips a food a computer snake will reach first (0 at skill 0.4, all decisions at 1);
//   cutting to kill: when hunting, goes for the shortest computer snake, whose pieces are likelier to be
//     too short to live (0 at skill 0.6, all decisions at 1);
//   defence: notices a computer snake heading for its body and cuts that snake roughly behind its head
//     (8 to 28 body points), so the head piece is likely too short to live (0 at skill 0.7, 0.9 of decisions at 1);
//   eating when short: doesn't hunt while its snake is shorter than twice the starving length plus 40
//     body points, and eats instead (0 at skill 0.5, all decisions at 1);
//   seeing across the wraparound: judges targets and threats by the shorter way across an edge (0 at
//     skill 0.7, all decisions at 1); otherwise, like a person, by where they are on screen.
// Its own body's path check always knows about wrapping.
// Tap timing is uneven, like the human's (2026-11-30): every gap between taps and every hold is
// multiplied by a random factor between 0.7 and 1.4.
// Hypothesis switches (for testing skills, 2026-11-30; off by default, set through options.botOverrides):
//   lengthCap: above this many body points it stops eating and goes for computer snakes (or, with
//     lengthCapHunts false, only toward the middle of the screen);
//   foodRaceMargin: food race skips a food when a computer head gets there in under this x its own time
//     (0.8 by default: clearly first; 1.2: also when the computer arrives just after);
//   crowdCostPixels: added to a target's cost for every computer snake head within 150 px of it;
//   cutNearHead: when hunting, aims 8 to 28 body points behind the computer snake's head (a rough guess,
//     not the exact starving length) instead of the middle of its body.
// Decision: it aims at the food with the least (distance + turning radius x angle) and checks its path
// for bodies (see decide below).
// Clock: performance.now is replaced by a simulated clock, so the game's real-clock key timing
// follows the simulation.
(() => {
  let simulatedMilliseconds = 0;
  // How well the computer snakes do (added 2026-11-30): food they eat, and how often one cuts itself
  // (its new piece is a mutated child). Counted by wrapping the game's own functions.
  // A lone computer snake's self-cuts are counted apart (when exactly one computer snake is alive), since
  // that is when it matters whether it can still grow and make a child (asked for by the human).
  let computerFoodEaten = 0, computerSelfCuts = 0, loneComputerSelfCuts = 0;
  const originalEatFood = eatFood, originalSplitSnakeAt = splitSnakeAt;
  eatFood = snake => { const before = foods.length; originalEatFood(snake); if (snake.controlledBy === "computer") computerFoodEaten += before - foods.length; };
  splitSnakeAt = (snake, hitIndex, cutter) => {
    if (snake === cutter && snake.controlledBy === "computer") {
      computerSelfCuts++;
      if (snakes.filter(other => other.controlledBy === "computer" && other.deadForSeconds === null).length === 1) loneComputerSelfCuts++;
    }
    originalSplitSnakeAt(snake, hitIndex, cutter);
  };
  performance.now = () => simulatedMilliseconds;
  window.requestAnimationFrame = () => 0;
  const lerp = (low, high, share) => low + (high - low) * share;
  const clamp01 = value => Math.min(1, Math.max(0, value));
  const jitter = () => 0.7 + Math.random() * 0.7;
  const press = (key, down) => window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { key }));
  const wrappedDelta = (delta, size) => ((delta % size) + size * 1.5) % size - size / 2;

  function makeBot(skill, huntChanceOverride) {
    return {
      // Skill above 1 extends the same lines, within human-like limits (fastest reaction 0.06 s, fastest
      // taps 0.08 s apart, no aim error below 0); hunting can't exceed every decision.
      reactionSeconds: Math.max(0.06, lerp(0.45, 0.10, skill)), tapIntervalSeconds: Math.max(0.08, lerp(0.28, 0.12, skill)),
      lookAheadPixels: lerp(50, 260, skill), aimErrorRadians: Math.max(0, lerp(30, 3, skill)) * Math.PI / 180,
      huntChance: huntChanceOverride ?? Math.min(1, skill), holdSeconds: 0.066,
      middlePreference: clamp01(skill),
      foodRaceChance: clamp01((skill - 0.4) / 0.6), eatWhenShortChance: clamp01((skill - 0.5) / 0.5), killCutChance: clamp01((skill - 0.6) / 0.4),
      defenceChance: 0.9 * clamp01((skill - 0.7) / 0.3), wrapSightChance: clamp01((skill - 0.7) / 0.3), lengthCap: Infinity, lengthCapHunts: true, foodRaceMargin: 0.8, crowdCostPixels: 0, cutNearHead: false,
      secondsUntilDecision: 0, direction: 0, tapping: false,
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
  // The computer snake whose head is heading for the player's body soonest, if any: its head's straight
  // path for the next 0.6 s comes within 2.5 snake widths of a body point (judged on screen, no wrapping).
  function nearestThreat(player, acrossWrap) {
    const reach = SNAKE_THICKNESS_PIXELS * 2.5;
    let threat = null;
    for (const snake of snakes) {
      if (snake.controlledBy !== "computer" || snake.deadForSeconds !== null) continue;
      const travel = currentSnakeSpeed(snake) * 0.6, cos = Math.cos(snake.headingRadians), sin = Math.sin(snake.headingRadians);
      for (let ahead = 10; ahead <= travel && (!threat || ahead < threat.ahead); ahead += 10) {
        const x = snake.headX + cos * ahead, y = snake.headY + sin * ahead;
        let hit = false;
        for (let index = BODY_POINTS_IGNORED_NEAR_HEAD; index < player.bodyPoints.length; index += 2) {
          const point = player.bodyPoints[index];
          const dx = acrossWrap ? wrappedDelta(point.x - x, viewWidth) : point.x - x, dy = acrossWrap ? wrappedDelta(point.y - y, viewHeight) : point.y - y;
          if (dx * dx + dy * dy < reach * reach) { hit = true; break; }
        }
        if (hit) { threat = { snake, ahead }; break; }
      }
    }
    return threat;
  }

  function decide(bot, player) {
    bot.aimError = (Math.random() * 2 - 1) * bot.aimErrorRadians;
    const turningRadius = currentSnakeSpeed(player) / (degreesToRadians(settings.playerTurnRateDegreesPerSecond) * 4);
    const targets = [];
    const acrossWrap = Math.random() < bot.wrapSightChance;
    const delta = (from, to, size) => (acrossWrap ? wrappedDelta(to - from, size) : to - from);
    // Defence first: cut the threatening snake just behind its head (its head piece is then shorter than
    // the starving length and dies).
    if (Math.random() < bot.defenceChance) {
      const threat = nearestThreat(player, acrossWrap);
      if (threat) {
        // A rough guess, 8 to 28 body points behind the head: a person can't know the exact starving length
        // (changed from 0.8 x the starving length on 2026-11-30, which was perfect knowledge).
        const index = Math.min(threat.snake.bodyPoints.length - 1, 8 + Math.floor(Math.random() * 21));
        targets.push(threat.snake.bodyPoints[index]);
      }
    }
    // Hunting: with a chance equal to its skill, a decision targets the middle of the nearest computer
    // snake's body (cutting it gives length, and it is how computer snakes are cleared), else food.
    const short = player.bodyPoints.length < 2 * settings.minimumLivingBodyPointCount + 40;
    const holdsBack = short && Math.random() < bot.eatWhenShortChance;
    if (!targets.length && !holdsBack && Math.random() < bot.huntChance) {
      let computers = snakes.filter(snake => snake.controlledBy === "computer" && snake.deadForSeconds === null && snake.bodyPoints.length > 2);
      if (computers.length && Math.random() < bot.killCutChance) {
        const shortest = Math.min(...computers.map(snake => snake.bodyPoints.length));
        computers = computers.filter(snake => snake.bodyPoints.length === shortest);
      }
      for (const snake of computers) {
        const index = bot.cutNearHead ? Math.min(snake.bodyPoints.length - 1, 8 + Math.floor(Math.random() * 21)) : Math.floor(snake.bodyPoints.length / 2);
        targets.push(snake.bodyPoints[index]);
      }
    }
    if (!targets.length && player.bodyPoints.length > bot.lengthCap) {
      if (bot.lengthCapHunts) for (const snake of snakes) if (snake.controlledBy === "computer" && snake.deadForSeconds === null && snake.bodyPoints.length > 2) targets.push(snake.bodyPoints[Math.floor(snake.bodyPoints.length / 2)]);
      if (!targets.length) targets.push({ x: viewWidth / 2, y: viewHeight / 2 });
    }
    if (!targets.length) {
      // Food race: skip food that a computer snake's head is clearly closer to (in time).
      const racing = Math.random() < bot.foodRaceChance;
      const playerSpeed = currentSnakeSpeed(player);
      for (const food of foods) {
        if (racing) {
          const playerSeconds = Math.hypot(delta(player.headX, food.x, viewWidth), delta(player.headY, food.y, viewHeight)) / playerSpeed;
          const lost = snakes.some(snake => snake.controlledBy === "computer" && snake.deadForSeconds === null
            && Math.hypot(delta(snake.headX, food.x, viewWidth), delta(snake.headY, food.y, viewHeight)) / currentSnakeSpeed(snake) < bot.foodRaceMargin * playerSeconds);
          if (lost) continue;
        }
        targets.push(food);
      }
      if (!targets.length) targets.push(...foods);
    }
    let best = null;
    for (const food of targets) {
      const dx = delta(player.headX, food.x, viewWidth), dy = delta(player.headY, food.y, viewHeight);
      const angle = Math.atan2(Math.sin(Math.atan2(dy, dx) - player.headingRadians), Math.cos(Math.atan2(dy, dx) - player.headingRadians));
      const fromMiddle = Math.hypot(food.x - viewWidth / 2, food.y - viewHeight / 2);
      let crowd = 0;
      if (bot.crowdCostPixels) for (const snake of snakes) if (snake.controlledBy === "computer" && snake.deadForSeconds === null && Math.hypot(delta(food.x, snake.headX, viewWidth), delta(food.y, snake.headY, viewHeight)) < 150) crowd++;
      const cost = Math.hypot(dx, dy) + turningRadius * Math.abs(angle) + bot.middlePreference * fromMiddle + bot.crowdCostPixels * crowd;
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
      bot.secondsUntilRelease = bot.holdSeconds * jitter();
      bot.secondsUntilNextTap = (bot.tapping ? bot.tapIntervalSeconds : bot.reactionSeconds) * jitter();
      if (!bot.tapping) bot.direction = 0; // a small correction is one brief press
    }
  }

  // One game: returns survival, whether the field got back to zero computer snakes with the player
  // alive (and when), and counts. Ends at the player's death or at the time limit.
  window.playBotGame = (skill, settingsOverride, options = {}) => {
    const { timeStepSeconds = 1 / 20, secondsLimit = 300, view = [1174, 787], huntChance, botOverrides = {} } = options;
    settings = { ...settingDefaults(), ...settingsOverride };
    viewWidth = view[0]; viewHeight = view[1];
    gameRecordings.length = 0;
    for (const input of Object.values(playerTurnInput)) { input.held = false; input.tapTimesSeconds = []; input.releasedAtSeconds = -Infinity; }
    restartSession();
    // For tests: options.huntChance and options.botOverrides (any of the bot's traits) override the skill's.
    const bot = Object.assign(makeBot(skill, huntChance), botOverrides);
    computerFoodEaten = 0; computerSelfCuts = 0; loneComputerSelfCuts = 0;
    let computerSnakeSeconds = 0, loneComputerSeconds = 0, maximumPlayerLength = 0;
    let firstComputerSeconds = null, zeroAgainSeconds = null, playerSelfCuts = 0, playerCutByComputer = 0, computerCutByPlayer = 0, maximumComputers = 0, foodEaten = 0;
    const steps = Math.round(secondsLimit / timeStepSeconds);
    let step = 0;
    for (; step < steps; step++) {
      viewWidth = view[0]; viewHeight = view[1];
      const player = playerSnake();
      if (!player) break;
      maximumPlayerLength = Math.max(maximumPlayerLength, player.bodyPoints.length);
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
    // What ended the game: the last cut of the player at the moment it died, or starving.
    const events = currentGameRecording ? currentGameRecording.events : [];
    const diedAt = events.find(([, kind]) => kind === "player-died");
    const cutAtDeath = diedAt && events.find(([seconds, kind]) => (kind === "player-cut-by-computer" || kind === "player-cut-self") && Math.abs(seconds - diedAt[0]) < 0.01);
    const deathCause = player ? "alive" : cutAtDeath ? cutAtDeath[1] : "starved";
    return { deathCause, survivedSeconds, alive: !!player, firstComputerSeconds, zeroAgainSeconds, playerSelfCuts, playerCutByComputer, computerCutByPlayer, maximumComputers, foodEaten, computerFoodEaten, computerSelfCuts, computerSnakeSeconds, loneComputerSeconds, loneComputerSelfCuts, maximumPlayerLength };
  };
  return "bot ready";
})();
