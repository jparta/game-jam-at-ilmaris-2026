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
  let firstSelfCutLength = null;
  splitSnakeAt = (snake, hitIndex, cutter) => {
    if (snake === cutter && snake.controlledBy === "player" && firstSelfCutLength === null) firstSelfCutLength = snake.bodyPoints.length;
    if (snake === cutter && snake.controlledBy === "computer") {
      computerSelfCuts++;
      if (snakes.filter(other => other.controlledBy === "computer" && other.deadForSeconds === null).length === 1) loneComputerSelfCuts++;
    }
    originalSplitSnakeAt(snake, hitIndex, cutter);
  };
  // Computer snakes created in the game, in total (asked for by the human, 2026-12-01), and how many of them were
  // shorter than the starving length at birth and so died at once, never counted among the snakes alive.
  let computerSnakesCreated = 0, computerSnakesBornStarving = 0;
  const originalCreateSnake = createSnake;
  createSnake = (...creationArguments) => {
    const created = originalCreateSnake(...creationArguments);
    if (created.controlledBy === "computer") {
      computerSnakesCreated++;
      if (created.bodyPoints.length < settings.minimumLivingBodyPointCount) computerSnakesBornStarving++;
    }
    return created;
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
      shedAbove: Infinity, carefulWithComputers: false, huntWhenCrowded: false, finishLast: false, keepFromHeadsPixels: 0,
      avoidHeadPaths: false, circleWhenUnsafe: false, keepFromEdgesPixels: 0, steadyHands: false, calm: true,
      lengthCapLow: false, finishNearHead: false, threatSeconds: 0.6, middleScale: 1, wrapThreats: false,
      retreatWhenCrowded: false, cutNearTail: false, shedWhenEmptyAbove: Infinity,
      capLower25: false, capLower50: false, capOffset: 0, capOnlyWithComputers: false, huntFromBehind: false, huntLongest: false,
      planSeconds: 0, planDraws: {}, planAgeSeconds: 0,
      turnCostScale: 1, huntWhenLong: false, capOnlyBeforeComputers: false, shedAtCap: false,
      reactionScale: 1, tapScale: 1, lookScale: 1, aimErrorAddDegrees: 0, huntScale: 1,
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
  function nearestThreat(player, acrossWrap, threatSeconds = 0.6) {
    const reach = SNAKE_THICKNESS_PIXELS * 2.5;
    let threat = null;
    for (const snake of snakes) {
      if (snake.controlledBy !== "computer" || snake.deadForSeconds !== null) continue;
      const travel = currentSnakeSpeed(snake) * threatSeconds, cos = Math.cos(snake.headingRadians), sin = Math.sin(snake.headingRadians);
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

  // The hypothesis switches (asked for by the human, 2026-11-30): each is [traits when off, traits when on].
  // options.randomSwitches turns each on or off at random (half the games each) for every game; the game's
  // result then says which were on. options.switches sets them by name instead ({ name: 0 or 1 }).
  const HYPOTHESIS_SWITCHES = {
    lengthControl: [{ lengthCap: Infinity }, { lengthCap: 200, lengthCapHunts: false }], // 1: stops eating above about 200
    sheddingLength: [{ shedAbove: Infinity }, { shedAbove: 250 }], // 2: cuts itself on purpose above about 250
    selfCutTiming: [{ carefulWithComputers: false }, { carefulWithComputers: true }], // 3: more careful of its own body while computer snakes are on the board
    eatingWhenShort: [{ eatWhenShortChance: 0 }, { eatWhenShortChance: 1 }], // 4
    foodRace: [{ foodRaceChance: 0 }, { foodRaceChance: 1 }], // 5: skips food a computer snake clearly reaches first
    closeFoodRace: [{ foodRaceMargin: 0.8 }, { foodRaceMargin: 1.2 }], // 6: ... or just after it (only matters with 5)
    avoidingCrowds: [{ crowdCostPixels: 0 }, { crowdCostPixels: 150 }], // 7
    huntingMore: [{}, { huntChance: 1 }], // 8: off = hunting as often as its skill
    cuttingToKill: [{ killCutChance: 0 }, { killCutChance: 1 }], // 9: hunts the shortest computer snake
    cuttingNearHead: [{ cutNearHead: false }, { cutNearHead: true }], // 10
    huntingWhenCrowded: [{ huntWhenCrowded: false }, { huntWhenCrowded: true }], // 11: hunts only with 3 or more computer snakes
    finishingTheLast: [{ finishLast: false }, { finishLast: true }], // 12: goes for the last computer snake
    defence: [{ defenceChance: 0 }, { defenceChance: 1 }], // 13
    headDistance: [{ keepFromHeadsPixels: 0 }, { keepFromHeadsPixels: 100 }], // 14: turns away from computer heads within 100 px
    notCrossingInFront: [{ avoidHeadPaths: false }, { avoidHeadPaths: true }], // 15: path check avoids computer heads' next 0.5 s
    circling: [{ circleWhenUnsafe: false }, { circleWhenUnsafe: true }], // 16: circles when every food has a computer head near it
    middlePreference: [{ middlePreference: 0 }, { middlePreference: 1 }], // 17
    edgeDistance: [{ keepFromEdgesPixels: 0 }, { keepFromEdgesPixels: 120 }], // 18: heads for the middle when within 120 px of an edge
    wrapSight: [{ wrapSightChance: 0 }, { wrapSightChance: 1 }], // 19
    steadyHands: [{ steadyHands: false }, { steadyHands: true }], // 20: decides 1.6 x less often when no computer head is within 200 px
    // Round 2 (2026-11-30 night), from round 1's results:
    lengthControlLower: [{ lengthCapLow: false }, { lengthCapLow: true }], // with lengthControl: the cap is 150 instead of 200
    lengthCapHunts: [{ lengthCapHunts: false }, { lengthCapHunts: true }], // with lengthControl: above the cap it hunts instead of heading for the middle
    finishingNearHead: [{ finishNearHead: false }, { finishNearHead: true }], // with finishingTheLast: aims 8 to 28 body points behind the last one's head
    defenceLonger: [{ threatSeconds: 0.6 }, { threatSeconds: 1.2 }], // with defence: looks 1.2 s ahead for threats instead of 0.6 s
    middleWeak: [{ middleScale: 1 }, { middleScale: 0.4 }], // with middlePreference: 0.4 of its strength
    wrapSightForThreats: [{ wrapThreats: false }, { wrapThreats: true }], // sees computer heads (threats, head distance, crossing paths) across the wraparound, targets on screen
    edgeDistanceSmall: [{}, { keepFromEdgesPixels: 40 }], // heads for the middle when within 40 px of an edge (round 1's 120 px covered 45% of the screen)
    retreatWhenCrowded: [{ retreatWhenCrowded: false }, { retreatWhenCrowded: true }], // with 3 or more computer snakes: heads for the spot furthest from their heads
    cuttingNearTail: [{ cutNearTail: false }, { cutNearTail: true }], // when hunting: aims 8 to 28 body points from the tail end
    shedWhenEmpty: [{ shedWhenEmptyAbove: Infinity }, { shedWhenEmptyAbove: 200 }], // with no computer snakes and longer than 200: curls to cut itself
    // Round 3 (2026-11-30 night), from round 2's results:
    capLower25: [{ capLower25: false }, { capLower25: true }], // with lengthControl: the cap is 25 body points lower
    capLower50: [{ capLower50: false }, { capLower50: true }], // with lengthControl: the cap is 50 body points lower (both: 75)
    capOnlyWithComputers: [{ capOnlyWithComputers: false }, { capOnlyWithComputers: true }], // with lengthControl: the cap applies only while computer snakes are on the board
    huntFromBehind: [{ huntFromBehind: false }, { huntFromBehind: true }], // hunts only computer snakes whose heads point away from it (when there are any)
    huntLongest: [{ huntLongest: false }, { huntLongest: true }], // hunts the longest computer snake
    turnAverse: [{ turnCostScale: 1 }, { turnCostScale: 3 }], // prefers targets ahead: turning counts 3 x in a target's cost
    huntWhenLong: [{ huntWhenLong: false }, { huntWhenLong: true }], // hunts only when longer than 150 body points
    // Round 4 (2026-12-01 night), from round 3's results:
    capOnlyBeforeComputers: [{ capOnlyBeforeComputers: false }, { capOnlyBeforeComputers: true }], // with lengthControl: the cap applies only while no computer snakes are on the board
    shedAtCap: [{ shedAtCap: false }, { shedAtCap: true }], // with lengthControl: above the cap with no computer snakes, curls to cut itself instead of heading for the middle
    shedWhenEmpty120: [{}, { shedWhenEmptyAbove: 120 }], // with no computer snakes and longer than 120: curls to cut itself
    // Round 5 (2026-12-01 night): which of the basic skill traits make the top bot clear less than 0.7?
    slowerReaction: [{ reactionScale: 1 }, { reactionScale: 2 }], // twice the time between decisions
    slowerTaps: [{ tapScale: 1 }, { tapScale: 1.4 }], // 1.4 x the time between taps
    shorterLook: [{ lookScale: 1 }, { lookScale: 0.75 }], // 0.75 x the look-ahead
    moreAimError: [{ aimErrorAddDegrees: 0 }, { aimErrorAddDegrees: 8 }], // 8 degrees more aim error
    lessHunting: [{ huntScale: 1 }, { huntScale: 0.5 }], // hunts half as often
    // Round 16 (2026-12-01 morning): round 15 found that faster reactions make the bot clear less. The bot draws
    // its plan's chances (hunt, defend, race for food, ...) again at every decision, so a faster bot switches plans
    // more often. planHold keeps those draws for 0.6 s whatever the reaction time; steering is still every decision.
    planHold: [{ planSeconds: 0 }, { planSeconds: 0.6 }],
    noFoodRace: [{}, { foodRaceChance: 0 }], // never skips a food a computer snake will reach first
    noEatWhenShort: [{}, { eatWhenShortChance: 0 }], // never holds back from hunting to eat when short
  };

  // A plan draw: with planSeconds > 0 the same named draw is reused until the plan is that old (round 16).
  function planDraw(bot, name) {
    if (bot.planSeconds > 0 && name in bot.planDraws) return bot.planDraws[name];
    return (bot.planDraws[name] = Math.random());
  }

  function decide(bot, player) {
    bot.aimError = (Math.random() * 2 - 1) * bot.aimErrorRadians;
    const turningRadius = currentSnakeSpeed(player) / (degreesToRadians(settings.playerTurnRateDegreesPerSecond) * 4);
    const targets = [];
    const acrossWrap = planDraw(bot, "wrapSight") < bot.wrapSightChance;
    const delta = (from, to, size) => (acrossWrap ? wrappedDelta(to - from, size) : to - from);
    const computers = snakes.filter(snake => snake.controlledBy === "computer" && snake.deadForSeconds === null && snake.bodyPoints.length > 2);
    const middleOfScreen = { x: viewWidth / 2, y: viewHeight / 2 };
    const threatDelta = (from, to, size) => (acrossWrap || bot.wrapThreats ? wrappedDelta(to - from, size) : to - from);
    const headDistance = snake => Math.hypot(threatDelta(player.headX, snake.headX, viewWidth), threatDelta(player.headY, snake.headY, viewHeight));
    const nearestHead = computers.length ? computers.reduce((a, b) => (headDistance(a) < headDistance(b) ? a : b)) : null;
    bot.calm = !nearestHead || headDistance(nearestHead) > 200;
    // Head distance: turn away from a computer head that is too close.
    if (bot.keepFromHeadsPixels && nearestHead && headDistance(nearestHead) < bot.keepFromHeadsPixels) {
      const awayX = -threatDelta(player.headX, nearestHead.headX, viewWidth), awayY = -threatDelta(player.headY, nearestHead.headY, viewHeight);
      const length = Math.hypot(awayX, awayY) || 1;
      targets.push({ x: player.headX + awayX / length * 200, y: player.headY + awayY / length * 200 });
    }
    // Edge distance: head for the middle when close to an edge.
    const edge = bot.keepFromEdgesPixels;
    if (!targets.length && edge && (player.headX < edge || player.headX > viewWidth - edge || player.headY < edge || player.headY > viewHeight - edge)) targets.push(middleOfScreen);
    // Shedding when empty: with no computer snakes and long, curl to cut itself.
    if (!targets.length && !computers.length && player.bodyPoints.length > bot.shedWhenEmptyAbove) { bot.direction = 1; bot.tapping = true; return; }
    // Retreat when crowded: head for the spot (of a 4 x 3 grid) furthest from every computer head.
    if (!targets.length && bot.retreatWhenCrowded && computers.length >= 3) {
      let bestSpot = null;
      for (let column = 0; column < 4; column++) for (let row = 0; row < 3; row++) {
        const spot = { x: (column + 0.5) * viewWidth / 4, y: (row + 0.5) * viewHeight / 3 };
        const nearest = Math.min(...computers.map(snake => Math.hypot(wrappedDelta(spot.x - snake.headX, viewWidth), wrappedDelta(spot.y - snake.headY, viewHeight))));
        if (!bestSpot || nearest > bestSpot.nearest) bestSpot = { spot, nearest };
      }
      targets.push(bestSpot.spot);
    }
    // Defence: cut the threatening snake roughly behind its head (8 to 28 body points: a person cannot know
    // the exact starving length; before 2026-11-30 it used 0.8 x the starving length, perfect knowledge).
    if (!targets.length && planDraw(bot, "defence") < bot.defenceChance) {
      const threat = nearestThreat(player, acrossWrap || bot.wrapThreats, bot.threatSeconds);
      if (threat) targets.push(threat.snake.bodyPoints[Math.min(threat.snake.bodyPoints.length - 1, 8 + Math.floor(Math.random() * 21))]);
    }
    // Shedding length: curl into a tight circle (hard turn one way), so the head meets its own body.
    if (!targets.length && player.bodyPoints.length > bot.shedAbove) { bot.direction = 1; bot.tapping = true; return; }
    // Finishing the last one.
    if (!targets.length && bot.finishLast && computers.length === 1) {
      const last = computers[0];
      targets.push(last.bodyPoints[bot.finishNearHead ? Math.min(last.bodyPoints.length - 1, 8 + Math.floor(Math.random() * 21)) : Math.floor(last.bodyPoints.length / 2)]);
    }
    // Hunting: a share of decisions targets a computer snake's body (cutting gives length, and it is how
    // computer snakes are cleared), else food.
    const short = player.bodyPoints.length < 2 * settings.minimumLivingBodyPointCount + 40;
    const holdsBack = short && planDraw(bot, "eatWhenShort") < bot.eatWhenShortChance;
    const huntChance = bot.huntWhenCrowded ? (computers.length >= 3 ? 1 : 0) : bot.huntWhenLong && player.bodyPoints.length <= 150 ? 0 : bot.huntChance;
    if (!targets.length && !holdsBack && planDraw(bot, "hunt") < huntChance) {
      let hunted = computers;
      if (bot.huntFromBehind) {
        // Heads pointing away from the player: the player is behind them.
        const behind = hunted.filter(snake => Math.cos(snake.headingRadians) * wrappedDelta(player.headX - snake.headX, viewWidth) + Math.sin(snake.headingRadians) * wrappedDelta(player.headY - snake.headY, viewHeight) < 0);
        if (behind.length) hunted = behind;
      }
      if (hunted.length && bot.huntLongest) {
        const longest = Math.max(...hunted.map(snake => snake.bodyPoints.length));
        hunted = hunted.filter(snake => snake.bodyPoints.length === longest);
      }
      if (hunted.length && planDraw(bot, "killCut") < bot.killCutChance) {
        const shortest = Math.min(...hunted.map(snake => snake.bodyPoints.length));
        hunted = hunted.filter(snake => snake.bodyPoints.length === shortest);
      }
      for (const snake of hunted) {
        const nearEnd = 8 + Math.floor(Math.random() * 21);
        const index = bot.cutNearHead ? Math.min(snake.bodyPoints.length - 1, nearEnd)
          : bot.cutNearTail ? Math.max(0, snake.bodyPoints.length - 1 - nearEnd) : Math.floor(snake.bodyPoints.length / 2);
        targets.push(snake.bodyPoints[index]);
      }
    }
    // Length control: no eating above the cap; goes for computer snakes (lengthCapHunts) or the middle.
    const cap = bot.lengthCap * (bot.lengthCapLow ? 0.75 : 1) - bot.capOffset - (bot.capLower25 ? 25 : 0) - (bot.capLower50 ? 50 : 0);
    const capApplies = (!bot.capOnlyWithComputers || computers.length) && (!bot.capOnlyBeforeComputers || !computers.length);
    if (!targets.length && player.bodyPoints.length > cap && capApplies && bot.shedAtCap && !computers.length) { bot.direction = 1; bot.tapping = true; return; }
    if (!targets.length && player.bodyPoints.length > cap && capApplies) {
      if (bot.lengthCapHunts) for (const snake of computers) targets.push(snake.bodyPoints[Math.floor(snake.bodyPoints.length / 2)]);
      if (!targets.length) targets.push(middleOfScreen);
    }
    let foodTargets = false;
    if (!targets.length) {
      foodTargets = true;
      // Food race: skip food that a computer snake's head gets to sooner (in time, by the margin).
      const racing = planDraw(bot, "foodRace") < bot.foodRaceChance;
      const playerSpeed = currentSnakeSpeed(player);
      for (const food of foods) {
        if (racing) {
          const playerSeconds = Math.hypot(delta(player.headX, food.x, viewWidth), delta(player.headY, food.y, viewHeight)) / playerSpeed;
          const lost = computers.some(snake => Math.hypot(delta(snake.headX, food.x, viewWidth), delta(snake.headY, food.y, viewHeight)) / currentSnakeSpeed(snake) < bot.foodRaceMargin * playerSeconds);
          if (lost) continue;
        }
        targets.push(food);
      }
      if (!targets.length) targets.push(...foods);
    }
    const headsNear = point => computers.filter(snake => Math.hypot(delta(point.x, snake.headX, viewWidth), delta(point.y, snake.headY, viewHeight)) < 150).length;
    // Circling: when every food has a computer head near it, circle (gentle presses one way) and wait.
    if (foodTargets && bot.circleWhenUnsafe && computers.length && targets.every(food => headsNear(food) > 0)) {
      bot.direction = 1; bot.tapping = false;
      return;
    }
    let best = null;
    for (const food of targets) {
      const dx = delta(player.headX, food.x, viewWidth), dy = delta(player.headY, food.y, viewHeight);
      const angle = Math.atan2(Math.sin(Math.atan2(dy, dx) - player.headingRadians), Math.cos(Math.atan2(dy, dx) - player.headingRadians));
      const fromMiddle = Math.hypot(food.x - viewWidth / 2, food.y - viewHeight / 2);
      const crowd = bot.crowdCostPixels ? headsNear(food) : 0;
      const cost = Math.hypot(dx, dy) + turningRadius * bot.turnCostScale * Math.abs(angle) + bot.middlePreference * bot.middleScale * fromMiddle + bot.crowdCostPixels * crowd;
      if (!best || cost < best.cost) best = { cost, angle };
    }
    const angle = best ? best.angle + bot.aimError : 0;
    const wanted = Math.abs(angle) < 0.1 ? 0 : Math.sign(angle);
    // Self-cut timing: more careful of its own body while computer snakes are on the board.
    const careful = bot.carefulWithComputers && computers.length ? 1.5 : 1;
    const clearance = SNAKE_THICKNESS_PIXELS * 1.5 * careful, lookAhead = bot.lookAheadPixels * careful;
    const points = obstaclePoints(player, lookAhead + clearance);
    // Not crossing in front: computer heads' straight paths for the next 0.5 s count as obstacles.
    if (bot.avoidHeadPaths) {
      for (const snake of computers) {
        const travel = currentSnakeSpeed(snake) * 0.5, cos = Math.cos(snake.headingRadians), sin = Math.sin(snake.headingRadians);
        for (let ahead = 0; ahead <= travel; ahead += 10) {
          const dx = threatDelta(player.headX, snake.headX + cos * ahead, viewWidth), dy = threatDelta(player.headY, snake.headY + sin * ahead, viewHeight);
          if (dx * dx + dy * dy < (lookAhead + clearance) ** 2) points.push([dx, dy]);
        }
      }
    }
    // A hard turn while tapping: about 4 times the base rate, as radians per pixel travelled.
    const hardCurvature = degreesToRadians(settings.playerTurnRateDegreesPerSecond) * 4 / currentSnakeSpeed(player);
    const options = wanted === 0 ? [0, 1, -1] : [wanted, 0, -wanted];
    let chosen = null;
    for (const direction of options) {
      const hitAt = distanceToFirstHit(points, player.headingRadians, direction * hardCurvature, lookAhead, clearance);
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
    const { timeStepSeconds = 1 / 20, secondsLimit = 300, view = [1174, 787], huntChance, botOverrides = {}, randomSwitches = false, switches: fixedSwitches = null, switchNames = null, settingSwitches = null } = options;
    // The bot taps (it has no model of holding), so the trials keep tapping although the game's default is now
    // holding (2026-12-01); a job can still set turnBoostMethod itself.
    settings = { ...settingDefaults(), turnBoostMethod: "tapping", ...settingsOverride };
    // Round 6 (2026-12-01 night): game settings as switches. options.settingSwitches = { settingName: [offValue, onValue] };
    // each is on in a random half of the games and reported with the bot's switches.
    const settingSwitchStates = {};
    if (settingSwitches) for (const [name, [off, on]] of Object.entries(settingSwitches)) {
      settingSwitchStates[name] = Math.random() < 0.5 ? 1 : 0;
      settings[name] = settingSwitchStates[name] ? on : off;
    }
    viewWidth = view[0]; viewHeight = view[1];
    gameRecordings.length = 0;
    for (const input of Object.values(playerTurnInput)) { input.held = false; input.tapTimesSeconds = []; input.releasedAtSeconds = -Infinity; }
    restartSession();
    // For tests: options.huntChance and options.botOverrides (any of the bot's traits) override the skill's.
    const bot = Object.assign(makeBot(skill, huntChance), botOverrides);
    let switches = null;
    if (randomSwitches || fixedSwitches) {
      switches = {};
      for (const [name, [off, on]] of Object.entries(HYPOTHESIS_SWITCHES)) {
        const varied = !switchNames || switchNames.includes(name);
        switches[name] = fixedSwitches ? (fixedSwitches[name] ? 1 : 0) : varied ? (Math.random() < 0.5 ? 1 : 0) : 0;
        Object.assign(bot, switches[name] ? on : off);
      }
      if (switchNames) for (const name of Object.keys(switches)) if (!switchNames.includes(name)) delete switches[name]; // only the varied ones are reported
      Object.assign(bot, botOverrides); // explicit overrides win over the switches
      bot.reactionSeconds *= bot.reactionScale; bot.tapIntervalSeconds *= bot.tapScale; bot.lookAheadPixels *= bot.lookScale;
      bot.aimErrorRadians += bot.aimErrorAddDegrees * Math.PI / 180; bot.huntChance *= bot.huntScale;
    }
    if (settingSwitches) switches = { ...(switches || {}), ...settingSwitchStates };
    computerFoodEaten = 0; computerSelfCuts = 0; loneComputerSelfCuts = 0; firstSelfCutLength = null;
    computerSnakesCreated = 0; computerSnakesBornStarving = 0;
    let computerSnakeSeconds = 0, loneComputerSeconds = 0, maximumPlayerLength = 0, lengthWithComputersSum = 0, secondsWithComputers = 0;
    let firstComputerSeconds = null, zeroAgainSeconds = null, playerSelfCuts = 0, playerCutByComputer = 0, computerCutByPlayer = 0, maximumComputers = 0, foodEaten = 0;
    // Every time the board empties of computer snakes (2026-12-01): when, and the most computer snakes at once since
    // the board was last empty, so a clear by a newborn snake starving can be told from one the player fought for.
    const clears = []; let computersBefore = 0, mostComputersSinceEmpty = 0;
    const steps = Math.round(secondsLimit / timeStepSeconds);
    let step = 0;
    for (; step < steps; step++) {
      viewWidth = view[0]; viewHeight = view[1];
      const player = playerSnake();
      if (!player) break;
      maximumPlayerLength = Math.max(maximumPlayerLength, player.bodyPoints.length);
      bot.secondsUntilDecision -= timeStepSeconds;
      bot.planAgeSeconds += timeStepSeconds;
      if (bot.planAgeSeconds >= bot.planSeconds) { bot.planDraws = {}; bot.planAgeSeconds = 0; }
      if (bot.secondsUntilDecision <= 0) { decide(bot, player); bot.secondsUntilDecision = bot.reactionSeconds * (0.7 + Math.random() * 0.6) * (bot.steadyHands && bot.calm ? 1.6 : 1); }
      driveKeys(bot, timeStepSeconds);
      simulatedMilliseconds += timeStepSeconds * 1000;
      update(timeStepSeconds);
      const computers = snakes.filter(snake => snake.controlledBy === "computer" && snake.deadForSeconds === null).length;
      maximumComputers = Math.max(maximumComputers, computers);
      computerSnakeSeconds += computers * timeStepSeconds;
      if (computers === 1) loneComputerSeconds += timeStepSeconds;
      if (computers > 0 && playerSnake()) { lengthWithComputersSum += playerSnake().bodyPoints.length * timeStepSeconds; secondsWithComputers += timeStepSeconds; }
      if (computers > 0 && firstComputerSeconds === null) firstComputerSeconds = sessionSeconds;
      if (zeroAgainSeconds === null && firstComputerSeconds !== null && computers === 0 && playerSnake()) zeroAgainSeconds = sessionSeconds;
      mostComputersSinceEmpty = Math.max(mostComputersSinceEmpty, computers);
      if (computersBefore > 0 && computers === 0 && playerSnake()) { clears.push({ seconds: sessionSeconds, mostComputers: mostComputersSinceEmpty }); mostComputersSinceEmpty = 0; }
      computersBefore = computers;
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
    for (const clear of clears) clear.playerCutsOfComputers = events.filter(([seconds, kind]) => kind === "player-cut-computer" && seconds <= clear.seconds + 1e-6).length;
    return { deathCause, survivedSeconds, alive: !!player, firstComputerSeconds, zeroAgainSeconds, playerSelfCuts, playerCutByComputer, computerCutByPlayer, maximumComputers, foodEaten, computerFoodEaten, computerSelfCuts, computerSnakeSeconds, loneComputerSeconds, loneComputerSelfCuts, maximumPlayerLength, meanLengthWithComputers: secondsWithComputers ? lengthWithComputersSum / secondsWithComputers : null, firstSelfCutLength, clears, secondsWithComputers, computerSnakesCreated, computerSnakesBornStarving, switches };
  };
  return "bot ready";
})();
