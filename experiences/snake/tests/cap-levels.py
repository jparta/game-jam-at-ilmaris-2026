# Cap levels from a round-3 style switch run (length control with capLower25 / capLower50 / capOnlyWithComputers): every measure per skill and cap.
# Usage: python cap-levels.py results.jsonl
import json, sys, statistics as st
from collections import defaultdict
cells = defaultdict(list)
for l in open(sys.argv[1]):
    r = json.loads(l); s = r["switches"]
    if not s: continue
    key = "no cap" if not s["lengthControl"] or s["capOnlyWithComputers"] else f"cap {175 - 25 * s['capLower25'] - 50 * s['capLower50']}"
    cells[(r["skill"], key)].append(r)
for (skill, key) in sorted(cells, key=lambda k: (k[0], k[1])):
    v = cells[(skill, key)]; n = len(v)
    lengths = [r["meanLengthWithComputers"] for r in v if r["meanLengthWithComputers"]]
    print(f"skill {skill:4} {key:7s} n {n:5d}  grew {100*sum(r['maximumPlayerLength']>=160 for r in v)/n:5.1f}  cut itself {100*sum(r['playerSelfCuts']>=1 for r in v)/n:5.1f}  lasted 30 s {100*sum(r['firstComputerSeconds'] is not None and r['survivedSeconds']-r['firstComputerSeconds']>=30 for r in v)/n:5.1f}  cleared {100*sum(r['zeroAgainSeconds'] is not None for r in v)/n:5.1f}  length with computers {st.mean(lengths) if lengths else 0:4.0f}  max computers {st.mean(r['maximumComputers'] for r in v):3.1f}")
