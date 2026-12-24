"""How much the lists depend on the choice of variables.

Removes one variable at a time and counts how many of the five closest regions, at least 3000 km
away, stay in the list. Only regions with the six variables are averaged: the rest cannot always
be compared after losing one. Uses datos/atlas.json and the same rules as atlas.js.
"""
import json
from pathlib import Path

import numpy as np

D = json.loads((Path(__file__).parent.parent / "datos/atlas.json").read_text(encoding="utf-8"))
DAYS = np.array([31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])
N, V = len(D["regions"]), len(D["log"])


def soften(z):
    return np.where(np.abs(z) <= 2, z, np.sign(z) * (2 + np.log1p(np.maximum(np.abs(z) - 2, 0))))


def year(x):
    ok = np.isfinite(x)
    return np.where(ok.sum(-1) >= 9, np.nansum(x * DAYS, -1) / np.maximum((ok * DAYS).sum(-1), 1), np.nan)


def col(k):
    return np.array(D[k])[None, :, None]


T = np.array([r["m"] for r in D["regions"]], float)
for v, log in enumerate(D["log"]):
    if log:
        T[:, v] = np.log10(np.maximum(T[:, v], 1e-3))
A = year(soften((T - col("med")) / col("scl")) / col("sa"))
Q = soften((T - year(T)[..., None]) / col("cs")) / col("sc")
km = np.zeros((N, N))
for (a, b), c in zip(((a, b) for a in range(N) for b in range(a + 1, N)), D["dist"]):
    km[a, b] = km[b, a] = (ord(c) - (ord(c) > 92) - 35) * 250


def parts(kind):
    """Squared difference per pair, variable and shift."""
    if kind == "conditions":
        return ((A[:, None] - A[None]) ** 2)[..., None]
    out = []
    for lag in range(12 if kind == "any month" else 1):
        d = (Q[:, None] - np.roll(Q, -lag, 2)[None]) ** 2
        n = np.isfinite(d).sum(3)
        out.append(np.where(n >= 9, np.nansum(d, 3) / np.maximum(n, 1), np.nan))
    return np.stack(out, 3)


def first(P, use):
    d = np.sqrt(P[:, :, use].mean(2))
    d = np.where(np.isfinite(d), d, np.inf).min(2)
    d[(km < 3000) | np.eye(N, dtype=bool)] = np.inf
    return [{j for j in np.argsort(row, kind="stable")[:5] if row[j] < np.inf} for row in d]


full = [i for i in range(N) if np.isfinite(A[i]).all()]
print(len(full), "regions with the six variables")
for kind in ("conditions", "cycle", "any month"):
    P = parts(kind)
    base = first(P, list(range(V)))
    kept = []
    for v in range(V):
        less = first(P, [u for u in range(V) if u != v])
        kept.append(np.mean([len(base[i] & less[i]) / len(base[i]) for i in full]))
    print(f"{kind:11s} {min(kept):.0%} to {max(kept):.0%}", dict(zip(D["vars"] if isinstance(D.get("vars"), list) and isinstance(D["vars"][0], str) else range(V), np.round(kept, 2).tolist())))
