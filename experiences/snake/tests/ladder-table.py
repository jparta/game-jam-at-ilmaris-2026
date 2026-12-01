"""Share of games reaching each step of the human's ladder, per job group and skill (2026-12-01).

Usage: python ladder-table.py results.jsonl

Groups games by their id without the " | skill x" ending, and prints for every group and skill the share
of games that grew (160 body points), cut itself, cut a computer snake, lasted 30 s and cleared the board
alive, plus the mean survival in seconds.
Lasted 30 s and cleared follow the human's decisions of 2026-12-01: lasted 30 s is 30 seconds alive with at
least one computer snake on the board, added up; cleared is the board emptying after three or more computer
snakes were alive at once. Results from before the harness had those fields (secondsWithComputers, clears)
use the old measures (30 s after the first computer snake appeared; the board emptying at all), and the
table says so. With n games a share p
has a standard error of sqrt(p (1 - p) / n): about 1 point at 3,000 games.
"""
import json, sys
from collections import defaultdict

STEPS = {
    "grew": lambda g: g["maximumPlayerLength"] >= 160,
    "cut itself": lambda g: g["playerSelfCuts"] >= 1,
    "cut a computer": lambda g: g["computerCutByPlayer"] >= 1,
    "lasted 30 s": lambda g: g["secondsWithComputers"] >= 30 if "secondsWithComputers" in g
        else g["firstComputerSeconds"] is not None and g["survivedSeconds"] - g["firstComputerSeconds"] >= 30,
    "cleared": lambda g: any(clear["mostComputers"] >= 3 for clear in g["clears"]) if "clears" in g else g["zeroAgainSeconds"] is not None,
}
groups = defaultdict(list)
for line in open(sys.argv[1], encoding="utf-8"):
    game = json.loads(line)
    name, skill = game["id"].rsplit(" | skill ", 1)
    groups[(name, float(skill))].append(game)
for name in dict.fromkeys(k[0] for k in groups):
    first_game = next(games[0] for (n, s), games in groups.items() if n == name)
    old_measures = [step for step, field in (("lasted 30 s", "secondsWithComputers"), ("cleared", "clears")) if field not in first_game]
    print(f"\n{name}" + (f"  (old measure for: {', '.join(old_measures)})" if old_measures else ""))
    print(f"  {'skill':>6s}{'games':>7s}" + "".join(f"{s:>16s}" for s in STEPS) + f"{'survival s':>12s}")
    for skill in sorted(s for n, s in groups if n == name):
        games = groups[(name, skill)]
        print(f"  {skill:6.2f}{len(games):7d}" + "".join(f"{100 * sum(map(test, games)) / len(games):15.1f}%" for test in STEPS.values())
              + f"{sum(g['survivedSeconds'] for g in games) / len(games):12.0f}")
