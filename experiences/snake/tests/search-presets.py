"""Search for Snake settings where getting better pays off (asked for by the human, 2026-11-30).

  python search-presets.py jobs <stage> <jobs.json> [candidates.json]
      stage 1: random configurations around the defaults; stage 2 or 3: the candidates in candidates.json.
  python search-presets.py score <results.jsonl> [top-n] [candidates-out.json]
      scores every configuration, prints the best, and writes the top n as candidates for the next stage.

The measure (the human's ladder, 2026-11-30): a player first starves; then can grow the snake (doesn't
starve); then grows long enough to have to cut itself; then cuts a computer snake; then clears the board
of computer snakes. A step between cutting a computer snake and clearing the board was added by the human:
surviving 30 s after the first computer snake appears. Every game is placed on the ladder by its highest step:
  grew: the player's snake reached twice the starting length (160 body points);
  self-cut: the player cut itself (which makes the first computer snakes);
  cut a computer snake: the player cut one;
  survived 30 s with computer snakes: alive 30 s after the first computer snake appeared;
  cleared: the field got back to zero computer snakes with the player alive.
Bot skills 0.2 to 1.0 (the human is about 0.75 and calls themself beginner to intermediate). For every
step, the "half skill" is the skill at which half the games reach it (interpolated). A good ladder
spreads the steps evenly over the skills: targets grew 0.3, self-cut 0.45, cut a computer snake 0.6,
survived 30 s with computer snakes 0.75, cleared 0.9. These are goals chosen by the agent (evenly spaced),
not predictions. Score = 100 - 100 x (sum of the distances of the half skills from their targets)
  - survival falls between skills (per 10 s)
  - 2 x food shortfall below 22 per computer snake per minute (the defaults: about 27)
  - 20 x shortfall of a lone computer snake's self-cuts per lone minute below 80% of the defaults'.
"""
import json, random, sys
from collections import defaultdict

# Skill 1.25 was dropped (2026-11-30): at the bot's fastest decisions and taps it oversteers and often
# starves, so it did worse than 1.0 in most configurations - a bot artifact.
SKILLS = [0.2, 0.4, 0.6, 0.8, 1.0]
STEPS = [("grew", 0.3), ("self-cut", 0.45), ("cut a computer snake", 0.6), ("survived 30 s with computer snakes", 0.75), ("cleared", 0.9)]
RANGES = {
    "minimumLivingBodyPointCount": (15, 40, int),
    "computerTurnRateDegreesPerSecond": (30, 70, float),
    "computerRandomOffsetDegrees": (5, 35, float),
    "computerTappingDistancePixels": (100, 350, float),
    "computerMaximumTurnRateMultiplier": (2.5, 7, float),
    "computerSlowsWithinDegreesOfCourse": (5, 20, float),
    "shareLostAtCut": (0.05, 0.4, float),  # up to 0.4 since 2026-12-01 (round 6-7: higher helps the top)
    "extraFoodPerAdditionalSnake": (1, 4, float),
    "foodOnScreen": (4, 10, int),
    "bodyPointsGainedPerFood": (12, 35, int),
    "shrinkBodyPointsPerSecond": (1.5, 5, float),
    # secondsBetweenFoodSpawns is no longer searched: the human chose 0.75 s (2026-12-01).
    "newSnakeGraceSeconds": (0.5, 2, float),  # added 2026-12-01 (rounds 6-7)
    "speedGainPerMinute": (40, 110, float),  # added 2026-12-01 (rounds 6-7)
}
SHORT = {"minimumLivingBodyPointCount": "starve", "computerTurnRateDegreesPerSecond": "turn", "computerRandomOffsetDegrees": "offset",
         "computerTappingDistancePixels": "tapDist", "computerMaximumTurnRateMultiplier": "tapMax", "computerSlowsWithinDegreesOfCourse": "slow",
         "shareLostAtCut": "cutLoss", "extraFoodPerAdditionalSnake": "extraFood", "foodOnScreen": "food", "bodyPointsGainedPerFood": "foodLength",
         "shrinkBodyPointsPerSecond": "shrink", "secondsBetweenFoodSpawns": "foodEvery",
         "newSnakeGraceSeconds": "grace", "speedGainPerMinute": "speedGain"}
LONG = {v: k for k, v in SHORT.items()}

def random_configuration(rng):
    configuration = {}
    for key, (low, high, kind) in RANGES.items():
        value = rng.uniform(low, high)
        configuration[key] = int(round(value)) if kind is int else round(value, 2)
    return configuration

def name_of(configuration):
    return ", ".join(f"{SHORT[k]} {v:g}" for k, v in configuration.items()) or "defaults"

def reached(game, step):
    if step == "grew": return game["maximumPlayerLength"] >= 160
    if step == "self-cut": return game["playerSelfCuts"] >= 1
    if step == "cut a computer snake": return game["computerCutByPlayer"] >= 1
    if step == "survived 30 s with computer snakes":
        return game["firstComputerSeconds"] is not None and game["survivedSeconds"] - game["firstComputerSeconds"] >= 30
    return game["zeroAgainSeconds"] is not None

def half_skill(shares):
    # The skill where the share first crosses 50%, interpolated; below the range if already over at the
    # lowest skill, above it (by how far the highest share falls short) if it never gets there.
    if shares[0] >= 0.5: return SKILLS[0] - 0.1
    for i in range(1, len(SKILLS)):
        if shares[i] >= 0.5:
            return SKILLS[i - 1] + (0.5 - shares[i - 1]) / (shares[i] - shares[i - 1]) * (SKILLS[i] - SKILLS[i - 1])
    return SKILLS[-1] + (0.5 - shares[-1])

def measure(groups, name):
    shares = {step: [] for step, _ in STEPS}
    survival = []
    food = seconds = lone_cuts = lone_seconds = 0
    for skill in SKILLS:
        games = groups[(name, skill)]
        for step, _ in STEPS: shares[step].append(sum(1 for g in games if reached(g, step)) / len(games))
        survival.append(sum(g["survivedSeconds"] for g in games) / len(games))
        food += sum(g["computerFoodEaten"] for g in games); seconds += sum(g["computerSnakeSeconds"] for g in games)
        lone_cuts += sum(g["loneComputerSelfCuts"] for g in games); lone_seconds += sum(g["loneComputerSeconds"] for g in games)
    return dict(shares=shares, halves={step: half_skill(shares[step]) for step, _ in STEPS}, survival=survival,
                food=60 * food / max(1, seconds), lone=60 * lone_cuts / max(1, lone_seconds))

def score(m, default_lone):
    total = 100 - 100 * sum(abs(m["halves"][step] - target) for step, target in STEPS)
    total -= sum(max(0, m["survival"][i] - m["survival"][i + 1]) for i in range(len(SKILLS) - 1)) / 10
    total -= 2 * max(0, 22 - m["food"])
    total -= 20 * max(0, 0.8 * default_lone - m["lone"])
    return total

if sys.argv[1] == "jobs":
    stage, jobs_path = int(sys.argv[2]), sys.argv[3]
    if stage == 1:
        # Optional: python search-presets.py jobs 1 jobs.json [configurations] [games] [seed]
        count = int(sys.argv[4]) if len(sys.argv) > 4 else 140
        rng = random.Random(int(sys.argv[6]) if len(sys.argv) > 6 else 20261201)
        configurations, games = [{}] + [random_configuration(rng) for _ in range(count - 1)], (int(sys.argv[5]) if len(sys.argv) > 5 else 50)
    else:
        configurations = [{}] + [c for c in json.load(open(sys.argv[4], encoding="utf-8")) if c]
        games = 250 if stage == 2 else 400
    suffix = "" if stage < 3 else " (repeat)"
    # 1/30 s steps (2026-12-01: the default 1/20 s biased the results; 1/30, 1/60 and 1/120 agree). Big
    # configurations are split into jobs of at most 100 games so the workers share the load.
    jobs = [{"id": f"{name_of(c)}{suffix} | skill {s}", "skill": s, "settings": c, "games": min(100, games - start),
             "options": {"timeStepSeconds": 1 / 30}} for c in configurations for s in SKILLS for start in range(0, games, 100)]
    json.dump(jobs, open(jobs_path, "w", encoding="utf-8"))
    print(f"{len(configurations)} configurations, {sum(j['games'] for j in jobs)} games")
else:
    rows = [json.loads(line) for line in open(sys.argv[2], encoding="utf-8")]
    top = int(sys.argv[3]) if len(sys.argv) > 3 else 15
    groups = defaultdict(list)
    for row in rows:
        name, skill = row["id"].rsplit(" | skill ", 1)
        groups[(name, float(skill))].append(row)
    names = [n for n in dict.fromkeys(k[0] for k in groups) if all((n, s) in groups for s in SKILLS)]
    measured = {n: measure(groups, n) for n in names}
    default_name = next(n for n in names if n.startswith("defaults"))
    default_lone = measured[default_name]["lone"]
    ranked = sorted(names, key=lambda n: -score(measured[n], default_lone))
    print(f"skills {SKILLS}; half skills target: " + ", ".join(f"{s} {t}" for s, t in STEPS))
    for name in ranked[:top] + [default_name]:
        m = measured[name]
        print(f"\n{score(m, default_lone):6.1f}  {name}")
        for step, _ in STEPS:
            print(f"        {step:22s} half skill {m['halves'][step]:5.2f}   reached by skill: " + " ".join(f"{100 * x:4.0f}%" for x in m["shares"][step]))
        print("        survival by skill (s): " + " ".join(f"{s:4.0f}" for s in m["survival"]) + f"   computer food/min {m['food']:.1f}   lone computer self-cuts/lone min {m['lone']:.2f}")
    if len(sys.argv) > 4:
        candidates = []
        for name in ranked[:top]:
            if name.startswith("defaults"): continue
            parts = [p.rsplit(" ", 1) for p in name.replace(" (repeat)", "").split(", ")]
            candidates.append({LONG[k]: (int(v) if RANGES[LONG[k]][2] is int else float(v)) for k, v in parts})
        json.dump(candidates, open(sys.argv[4], "w", encoding="utf-8"), indent=1)
