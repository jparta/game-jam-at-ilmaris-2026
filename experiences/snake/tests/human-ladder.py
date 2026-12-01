"""The human's recorded games on the ladder of ladder-table.py, plus tapping load (2026-12-01).

Usage: python human-ladder.py snake-recordings-....json

Reads a recordings file saved from the prototype and prints the share of games that grew, cut itself, cut a
computer snake, lasted 30 s and cleared the board (the strict measures of ladder-table.py), with survival, when the
first computer snake appeared, and key presses per minute, so the games can be set beside the bot's.
"""
import json, sys, statistics as st
d = json.load(open(sys.argv[1], encoding="utf-8"))
rows = []
for i, g in enumerate(d["games"]):
    ev = g["events"]; t = lambda k: [e[0] for e in ev if e[1] == k]
    lengths = [s[1] for s in g["samples"] if s[1] is not None]
    first_pc = next((s[0] for s in g["samples"] if s[2] > 0), None)
    selfcut = t("player-cut-self")
    if selfcut and (first_pc is None or selfcut[0] < first_pc): first_pc = selfcut[0]
    end = g["playerDiedAtSeconds"] if g["playerDiedAtSeconds"] is not None else g["durationSeconds"]
    downs = [k[0] for k in g["keys"] if k[2] == 1]
    # The human's measures of 2026-12-01, from the once-a-second samples: seconds alive with a computer snake on
    # the board (added up), and a clear after three or more computer snakes were alive at once.
    seconds_with_computers = sum(1 for s in g["samples"] if s[1] is not None and s[2] > 0)
    most_since_empty, strict_clear = 0, False
    for s in g["samples"]:
        if s[1] is None: break
        if s[2] == 0 and most_since_empty >= 3: strict_clear = True
        most_since_empty = 0 if s[2] == 0 else max(most_since_empty, s[2])
    rows.append(dict(i=i, cut=g["settings"]["shareLostAtCut"], grew=max(lengths, default=0) >= 160, maxlen=max(lengths, default=0),
        selfcut=bool(selfcut), cutpc=bool(t("player-cut-computer")), first_pc=first_pc, end=end, died=g["playerDiedAtSeconds"] is not None,
        lasted=seconds_with_computers >= 30, cleared=strict_clear, cutby=len(t("player-cut-by-computer")),
        presses_per_min=60 * len(downs) / max(1, end), maxpcs=max((s[2] for s in g["samples"]), default=0)))
n = len(rows); p = lambda k: 100 * sum(r[k] for r in rows) / n
print(f"{n} games. grew {p('grew'):.0f}%, cut itself {p('selfcut'):.0f}%, cut a computer {p('cutpc'):.0f}%, lasted 30 s {p('lasted'):.0f}%, cleared {p('cleared'):.0f}%")
print(f"survival mean {st.mean(r['end'] for r in rows):.0f} s, median {st.median(r['end'] for r in rows):.0f}; died in {p('died'):.0f}%")
fp = [r['first_pc'] for r in rows if r['first_pc'] is not None]
print(f"first computer snake at mean {st.mean(fp):.0f} s; most computer snakes at once mean {st.mean(r['maxpcs'] for r in rows):.1f}")
print(f"key presses per minute: median {st.median(r['presses_per_min'] for r in rows):.0f}, max {max(r['presses_per_min'] for r in rows):.0f}")
half = n // 2
for name, part in (("first half", rows[:half]), ("second half", rows[half:])):
    q = lambda k: 100 * sum(r[k] for r in part) / len(part)
    print(f"  {name} ({len(part)}): grew {q('grew'):.0f}, cut itself {q('selfcut'):.0f}, cut a computer {q('cutpc'):.0f}, lasted 30 s {q('lasted'):.0f}, cleared {q('cleared'):.0f}; survival {st.mean(r['end'] for r in part):.0f} s")
for r in rows: print(r["i"], r["cut"], int(r["grew"]), int(r["selfcut"]), int(r["cutpc"]), int(r["lasted"]), int(r["cleared"]), f"{r['end']:.0f}s", r["maxlen"], r["maxpcs"], f"{r['presses_per_min']:.0f}/min")
