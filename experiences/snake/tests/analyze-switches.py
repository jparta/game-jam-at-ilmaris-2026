"""Effects of the bot's hypothesis switches, from a run where every game had its own random mix of switches
(asked for by the human, 2026-11-30: test the hypotheses together, in combinations).

Usage: python analyze-switches.py results.jsonl [minimum-points] [family-p]

Method. Every switch was on in a random half of the games, independently of the others, so the games with
a switch on and those with it off differ only by chance in everything else. A switch's effect on a measure
(for example the share of games that cleared the board) is the share among games with it on minus the
share with it off, in percentage points: 1 point = 1% of games. A pair's effect beyond the two alone (its
interaction) is (both on - first only - second only + neither) / 2, which is 0 when the two just add up.
Each effect's standard error comes from the spread of the measure in the four or two groups; its p-value
is from the normal distribution (the groups are thousands of games).

Many effects are tested at once (20 switches and 190 pairs per measure and skill), so some would pass
p < 0.05 by chance alone. The Holm correction is used: sort all p-values from smallest; the k-th smallest
passes if it is below family-p / (number of effects - k + 1), and testing stops at the first that fails.
This keeps the chance of even one false finding in the whole table below family-p (default 0.01).
An effect is reported as found when it passes Holm (the human decided on 2026-11-30 that every significant
finding counts, however small; minimum-points, default 0, can still hide small ones).
"""
import json, math, sys
from collections import defaultdict
from itertools import combinations

MEASURES = {
    "grew": lambda g: g["maximumPlayerLength"] >= 160,
    "cut itself": lambda g: g["playerSelfCuts"] >= 1,
    "cut a computer snake": lambda g: g["computerCutByPlayer"] >= 1,
    "lasted 30 s": lambda g: g["firstComputerSeconds"] is not None and g["survivedSeconds"] - g["firstComputerSeconds"] >= 30,
    "cleared": lambda g: g["zeroAgainSeconds"] is not None,
}

def p_value(effect, variance):
    # Two-sided, normal distribution. No spread at all (every game the same) gives no evidence.
    if variance <= 0: return 1.0
    return math.erfc(abs(effect / math.sqrt(variance)) / math.sqrt(2))

def mean_and_variance_of_mean(values):
    n = len(values)
    if n < 2: return 0.0, float("inf")
    mean = sum(values) / n
    return mean, sum((v - mean) ** 2 for v in values) / (n - 1) / n

rows = [json.loads(line) for line in open(sys.argv[1], encoding="utf-8")]
minimum_points = float(sys.argv[2]) if len(sys.argv) > 2 else 0
family_p = float(sys.argv[3]) if len(sys.argv) > 3 else 0.01
rows = [r for r in rows if r.get("switches") and r["id"].startswith("mixed")]  # only the random mixes
names = list(rows[0]["switches"])
by_skill = defaultdict(list)
for row in rows: by_skill[row["skill"]].append(row)

effects = []  # (skill, measure, what, points, p)
for skill, games in sorted(by_skill.items()):
    for measure, reached in MEASURES.items():
        outcome = [1.0 if reached(g) else 0.0 for g in games]
        for name in names:
            on = [o for o, g in zip(outcome, games) if g["switches"][name]]
            off = [o for o, g in zip(outcome, games) if not g["switches"][name]]
            (m1, v1), (m0, v0) = mean_and_variance_of_mean(on), mean_and_variance_of_mean(off)
            effect = m1 - m0
            effects.append((skill, measure, name, 100 * effect, p_value(effect, v1 + v0)))
        for a, b in combinations(names, 2):
            cells = {}
            for both in ((1, 1), (1, 0), (0, 1), (0, 0)):
                cells[both] = mean_and_variance_of_mean([o for o, g in zip(outcome, games) if (g["switches"][a], g["switches"][b]) == both])
            effect = (cells[1, 1][0] - cells[1, 0][0] - cells[0, 1][0] + cells[0, 0][0]) / 2
            variance = sum(v for _, v in cells.values()) / 4
            effects.append((skill, measure, f"{a} + {b}", 100 * effect, p_value(effect, variance)))

# Holm over the whole table.
order = sorted(range(len(effects)), key=lambda i: effects[i][4])
passes = [False] * len(effects)
for rank, index in enumerate(order):
    if effects[index][4] < family_p / (len(effects) - rank): passes[index] = True
    else: break

print(f"{len(rows)} games; skills {sorted(by_skill)}; {len(effects)} effects; found = passes Holm at {family_p} and at least {minimum_points:g} points")
for skill in sorted(by_skill):
    print(f"\nskill {skill} ({len(by_skill[skill])} games). Base shares (all games): " + ", ".join(
        f"{m} {100 * sum(MEASURES[m](g) for g in by_skill[skill]) / len(by_skill[skill]):.0f}%" for m in MEASURES))
    print(f"  {'switch':22s}" + "".join(f"{m:>24s}" for m in MEASURES))
    for name in names:
        line = f"  {name:22s}"
        for measure in MEASURES:
            i = next(i for i, e in enumerate(effects) if e[0] == skill and e[1] == measure and e[2] == name)
            mark = "*" if passes[i] and abs(effects[i][3]) >= minimum_points else " "
            line += f"   {effects[i][3]:+5.1f} (p {effects[i][4]:.0e}){mark}"
        print(line)
    pairs = [(i, e) for i, e in enumerate(effects) if e[0] == skill and " + " in e[2] and passes[i] and abs(e[3]) >= minimum_points]
    print("  pairs found: " + ("none" if not pairs else ""))
    for i, e in sorted(pairs, key=lambda x: -abs(x[1][3])):
        print(f"    {e[2]:45s} {e[1]:22s} {e[3]:+5.1f} points beyond the two alone (p {e[4]:.0e})")
