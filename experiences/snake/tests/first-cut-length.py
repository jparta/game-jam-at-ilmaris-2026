"""Clearing and the other ladder steps by the player's length at its first self-cut (from runs where the
bot reports firstSelfCutLength), per skill. Usage: python first-cut-length.py results.jsonl"""
import json, sys, statistics as st
from collections import defaultdict
bins = [(0, 100), (100, 125), (125, 150), (150, 175), (175, 200), (200, 250), (250, 300), (300, 10000)]
cells = defaultdict(list)
for line in open(sys.argv[1], encoding="utf-8"):
    r = json.loads(line)
    if r.get("firstSelfCutLength") is None: continue
    length = r["firstSelfCutLength"]
    cells[(r["skill"], next(b for b in bins if b[0] <= length < b[1]))].append(r)
for skill in sorted({k[0] for k in cells}):
    print(f"skill {skill}: games that cut themselves, by length at the first self-cut")
    for b in bins:
        v = cells.get((skill, b), [])
        if len(v) < 100: continue
        n = len(v)
        print(f"  {b[0]:3d}-{min(b[1], 999):3d}  n {n:5d}  most computer snakes {st.mean(r['maximumComputers'] for r in v):3.1f}"
              f"  lasted 30 s {100 * sum(r['survivedSeconds'] - r['firstComputerSeconds'] >= 30 for r in v if r['firstComputerSeconds'] is not None) / n:5.1f}%"
              f"  cleared {100 * sum(r['zeroAgainSeconds'] is not None for r in v) / n:5.1f}%")
