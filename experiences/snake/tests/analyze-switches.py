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

def share_and_variance(reached_mask, group_mask):
    # The measures are yes/no, so a group's share is a count; games are bits in Python integers (fast).
    n = group_mask.bit_count()
    if n < 2: return 0.0, float("inf")
    share = (reached_mask & group_mask).bit_count() / n
    return share, share * (1 - share) / (n - 1)

rows = [json.loads(line) for line in open(sys.argv[1], encoding="utf-8")]
minimum_points = float(sys.argv[2]) if len(sys.argv) > 2 else 0
family_p = float(sys.argv[3]) if len(sys.argv) > 3 else 0.01
rows = [r for r in rows if r.get("switches") and r["id"].startswith("mixed")]  # only the random mixes
names = list(rows[0]["switches"])
by_skill = defaultdict(list)
for row in rows: by_skill[row["skill"]].append(row)

def mask(games, test):
    value = 0
    for index, game in enumerate(games):
        if test(game): value |= 1 << index
    return value

effects = []  # (skill, measure, what, points, p)
for skill, games in sorted(by_skill.items()):
    every = (1 << len(games)) - 1
    on_mask = {name: mask(games, lambda g, name=name: g["switches"][name]) for name in names}
    for measure, reached in MEASURES.items():
        outcome = mask(games, reached)
        for name in names:
            (m1, v1), (m0, v0) = share_and_variance(outcome, on_mask[name]), share_and_variance(outcome, every & ~on_mask[name])
            effects.append((skill, measure, name, 100 * (m1 - m0), p_value(m1 - m0, v1 + v0)))
        for a, b in combinations(names, 2):
            A, B = on_mask[a], on_mask[b]
            cells = [share_and_variance(outcome, group) for group in (A & B, A & ~B & every, ~A & B & every, ~A & ~B & every)]
            effect = (cells[0][0] - cells[1][0] - cells[2][0] + cells[3][0]) / 2
            variance = sum(v for _, v in cells) / 4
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

# Optional: "python analyze-switches.py results.jsonl 0 0.01 a+b c+d" also prints, for each pair named, the
# share of games reaching each step in the four groups (neither, a only, b only, both), per skill.
for pair in sys.argv[4:]:
    a, b = pair.split("+")
    print(f"\n{a} + {b}: shares by group (neither / {a} only / {b} only / both)")
    for skill, games in sorted(by_skill.items()):
        groups = [[g for g in games if (g["switches"][a], g["switches"][b]) == cell] for cell in ((0, 0), (1, 0), (0, 1), (1, 1))]
        line = f"  skill {skill}:"
        for measure, reached in MEASURES.items():
            line += f"  {measure} " + " / ".join(f"{100 * sum(map(reached, group)) / max(1, len(group)):.1f}" for group in groups)
        print(line)

# Survival split in two (asked for by the human, 2026-12-01: surviving alone is not the same game as surviving
# with computer snakes). Seconds alone: from the start until the first computer snake appears, or until the
# player dies if none ever does. Seconds with computer snakes: from the first computer snake until the player
# dies or the game ends (300 s), only in games where one appeared, so the groups compared there are the
# games that got that far. Effects are differences of means in seconds (Welch), with p-values; these are
# not part of the Holm family above, so they are judged at p < 0.01 / (2 x switches x skills).
def seconds_alone(g):
    return g["firstComputerSeconds"] if g["firstComputerSeconds"] is not None else g["survivedSeconds"]
def seconds_with_computers(g):
    return g["survivedSeconds"] - g["firstComputerSeconds"] if g["firstComputerSeconds"] is not None else None
def mean_and_variance(values):
    n = len(values)
    if n < 2: return 0.0, float("inf")
    mean = sum(values) / n
    return mean, sum((v - mean) ** 2 for v in values) / (n - 1) / n
threshold = 0.01 / (2 * len(names) * len(by_skill))
print(f"\nSurvival in seconds, switch on minus off (* = p below {threshold:.0e})")
for skill, games in sorted(by_skill.items()):
    alone_all = [seconds_alone(g) for g in games]
    with_all = [s for s in map(seconds_with_computers, games) if s is not None]
    print(f"  skill {skill}: mean seconds alone {sum(alone_all) / len(alone_all):.1f}; with computer snakes {sum(with_all) / max(1, len(with_all)):.1f} ({len(with_all)} games)")
    for name in names:
        line = f"    {name:24s}"
        for label, measure in (("alone", seconds_alone), ("with computer snakes", seconds_with_computers)):
            on = [v for v in (measure(g) for g in games if g["switches"][name]) if v is not None]
            off = [v for v in (measure(g) for g in games if not g["switches"][name]) if v is not None]
            (m1, v1), (m0, v0) = mean_and_variance(on), mean_and_variance(off)
            p = p_value(m1 - m0, v1 + v0)
            line += f"  {label} {m1 - m0:+6.1f} s (p {p:.0e}){'*' if p < threshold else ' '}"
        print(line)
