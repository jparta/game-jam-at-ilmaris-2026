"""Summarizes Snake bot trials (results.jsonl from run-trials.mjs) against a baseline.

Usage: python analyze-trials.py results.jsonl [baseline-name]
Job ids are "<configuration> | skill <s>". For every configuration and skill: the share of games that
got back to zero computer snakes with the player alive, and the mean survival, each with the difference
from the baseline at the same skill and its two-sided p-value (two-proportion z-test; Welch's t with a
normal approximation). Also the progression: the back-to-zero share at the highest skill minus the
lowest.
"""
import json, math, sys
from collections import defaultdict

def normal_two_sided_p(z):
    return math.erfc(abs(z) / math.sqrt(2))

rows = [json.loads(line) for line in open(sys.argv[1], encoding="utf-8")]
baseline_name = sys.argv[2] if len(sys.argv) > 2 else "baseline"
groups = defaultdict(list)
for row in rows:
    configuration, skill = row["id"].rsplit(" | skill ", 1)
    groups[(configuration, float(skill))].append(row)
skills = sorted({skill for _, skill in groups})
configurations = list(dict.fromkeys(configuration for configuration, _ in groups))

def stats(games):
    n = len(games)
    zero = sum(1 for g in games if g["zeroAgainSeconds"] is not None) / n
    survival = [g["survivedSeconds"] for g in games]
    mean = sum(survival) / n
    variance = sum((s - mean) ** 2 for s in survival) / max(1, n - 1)
    return n, zero, mean, math.sqrt(variance / n)

print(f"{'configuration':44s}" + "".join(f" | skill {s}: zero-again (p), survival s (p)        " for s in skills) + " | progression")
for configuration in configurations:
    line = f"{configuration:44s}"
    zero_by_skill = {}
    for skill in skills:
        games = groups.get((configuration, skill))
        if not games: line += " | " + " " * 50; continue
        n, zero, mean, standard_error = stats(games)
        zero_by_skill[skill] = zero
        base = groups.get((baseline_name, skill))
        if base and configuration != baseline_name:
            bn, bzero, bmean, bse = stats(base)
            pooled = (zero * n + bzero * bn) / (n + bn)
            z_zero = (zero - bzero) / math.sqrt(max(1e-12, pooled * (1 - pooled) * (1 / n + 1 / bn)))
            z_survival = (mean - bmean) / math.sqrt(max(1e-12, standard_error ** 2 + bse ** 2))
            line += f" | {100 * zero:5.1f}% ({normal_two_sided_p(z_zero):.3f}), {mean:6.1f} ({normal_two_sided_p(z_survival):.3f})" + " " * 12
        else:
            line += f" | {100 * zero:5.1f}%        , {mean:6.1f}        " + " " * 12
    if len(zero_by_skill) == len(skills):
        line += f" | {100 * (zero_by_skill[skills[-1]] - zero_by_skill[skills[0]]):+5.1f} points"
    print(line)
