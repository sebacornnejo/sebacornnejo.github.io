"""Common environmental space: scales, thresholds, main axes and families.

Usage: python build_space.py ../datos/atlas.json
Works on the regional monthly means already published in atlas.json, so it needs
no download. `build_atlas.py` calls `space` as its last step. `../atlas.js` holds the
same formulas: change both together.
"""
import json, sys
import numpy as np
from scipy.cluster.hierarchy import linkage, fcluster
from sklearn.metrics import silhouette_score

DAYS = np.array([31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])
VARS = ["sst", "sss", "cur", "hs", "chl", "mld"]
LOG = [0, 0, 1, 0, 1, 1]
MIN_MONTHS = 9      # an annual mean needs at least this many months with data


def soften(z):
    """Linear up to 2 robust deviations, logarithmic beyond.

    Salinity has a narrow interquartile range, so brackish seas would sit 20
    deviations away and decide every distance, axis and family by themselves.
    """
    a = np.abs(z)
    return np.sign(z) * np.where(a <= 2, a, 2 + np.log1p(np.maximum(a - 2, 0)))


def annual(x):
    ok = np.isfinite(x)
    w = np.where(ok, DAYS, 0)
    return (np.nan_to_num(x) * w).sum(2) / np.where(ok.sum(2) >= MIN_MONTHS, w.sum(2), np.nan)


def spread(x):
    """Interquartile range of each variable over all region-months, as a standard deviation."""
    q1, q3 = np.nanpercentile(x, [25, 75], axis=(0, 2))
    return (q3 - q1) / 1.349


def shares(x):
    """Mean part of the squared difference between two regions that each variable decides."""
    x = x[np.isfinite(x).all((1, 2))]
    s = sum(((r[None] - x) ** 2).mean(2).sum(0) for r in x)
    return s / s.sum()


def space(M):
    """M: region, variable, month in physical units, rounded as published."""
    T = np.stack([np.log10(np.maximum(M[:, k], 1e-3)) if LOG[k] else M[:, k] for k in range(6)], 1)
    med, scl = np.nanmedian(T, axis=(0, 2)), spread(T)
    # Conditions. The last division gives every variable the same variance between
    # regions: with the interquartile range alone temperature decided 7 % of the
    # difference between two regions and salinity 36 %.
    Z = soften((T - med[None, :, None]) / scl[None, :, None])
    sa = np.nanstd(annual(Z), axis=0)
    Z = Z / sa[None, :, None]
    A = annual(Z)
    # Seasonal cycle. Anomalies have their own scale, taken before any softening, so
    # they do not depend on the annual mean and every variable weighs about the same.
    Q = T - annual(T)[:, :, None]
    cs = spread(Q)
    Q = soften(Q / cs[None, :, None])
    sc = np.sqrt(np.nanmean(Q ** 2, axis=(0, 2)))
    Q = Q / sc[None, :, None]
    print("share of each variable, conditions:", dict(zip(VARS, shares(A[:, :, None]).round(3))))
    print("share of each variable, cycle:     ", dict(zip(VARS, shares(Q).round(3))))
    # Closest tenth of all pairs with complete data: what counts as "alike"
    f = np.isfinite(Q).all((1, 2)) & np.isfinite(A).all(1)
    a, q, iu = A[f], Q[f], np.triu_indices(f.sum(), 1)
    d = {"estado": np.sqrt(((a[:, None] - a[None]) ** 2).mean(2))[iu]}
    lag = np.array([[np.sqrt(((r[None] - np.roll(q, -k, 2)) ** 2).mean((1, 2))) for r in q] for k in range(12)])
    d["ciclo"], d["fase"] = lag[0][iu], lag.min(0)[iu]
    thr = {k: round(float(np.percentile(v, 10)), 2) for k, v in d.items()}
    print("pairs", len(iu[0]), "percentiles 1 5 10 50", {k: np.percentile(v, [1, 5, 10, 50]).round(2).tolist() for k, v in d.items()})
    # Main axes of the complete region-months
    X = Z.transpose(0, 2, 1).reshape(-1, 6)
    X = X[np.isfinite(X).all(1)]
    mu = X.mean(0)
    _, sv, Vt = np.linalg.svd(X - mu, full_matrices=False)
    ev = sv ** 2 / (sv ** 2).sum()
    for k, v in ((0, 0), (1, 3)):                    # fixed sign: warm to the right, rough seas up
        if Vt[k][v] < 0:
            Vt[k] *= -1
    print("main axes", ev.round(3), dict(zip(VARS, Vt[:2].T.round(2).tolist())))
    # Ward families on annual means, ordered along the first axis
    has = np.isfinite(A).all(1)
    L = linkage(A[has], "ward")
    fam = {}
    for k in range(2, 7):
        lab = fcluster(L, k, "maxclust")
        cen = np.array([A[has][lab == c].mean(0) for c in range(1, k + 1)])
        order = np.argsort((cen - mu) @ Vt[0])
        cen = cen[order]
        # each region goes to its nearest centroid, so months can use the same rule
        near = ((A[has][:, None] - cen[None]) ** 2).sum(2).argmin(1)
        sil, agree = silhouette_score(A[has], lab), np.mean(order[near] + 1 == lab)
        fam[k] = dict(c=cen.round(3).tolist(), s=round(float(sil), 2), a=round(float(agree), 2))
        print("families", k, "silhouette", round(sil, 2), "agreement", round(agree, 2), "sizes", np.bincount(near, minlength=k))
    print("regions without a complete year:", int((~has).sum()))
    r5 = lambda x: x.round(5).tolist()
    return dict(med=r5(med), scl=r5(scl), sa=r5(sa), cs=r5(cs), sc=r5(sc), thr=thr,
                pca=dict(mu=r5(mu), v=r5(Vt[:2]), ev=ev[:3].round(3).tolist()), fam=fam)


def regions_to_array(regions):
    return np.array([[[np.nan if x is None else x for x in v] for v in r["m"]] for r in regions], float)


if __name__ == "__main__":
    p = sys.argv[1]
    data = json.load(open(p, encoding="utf-8"))
    data.update(space(regions_to_array(data["regions"])))
    json.dump(data, open(p, "w", encoding="utf-8", newline="\n"), ensure_ascii=False, separators=(",", ":"))
