"""Regional climatologies, environmental space and web dataset.

Usage: python build_atlas.py regions.csv masks.npz FIELDS_DIR land.json OUT_DIR
"""
import csv, json, os, sys
import numpy as np
from scipy.spatial import cKDTree
from build_land import equal_earth, XM, YM, S, CUT
from build_space import space

NY, NX = 720, 1440
VARS = [  # id, log10 space, decimals, physical limits used as a sanity check
    ("sst", False, 2, (-2.2, 36)), ("sss", False, 2, (1, 43)), ("cur", True, 3, (0, 3)),
    ("hs", False, 2, (0, 12)), ("chl", True, 3, (0.005, 100)), ("mld", True, 1, (0, 4500))]
MIN_COVER = 0.5     # share of the footprint that must hold data in a month
# Ring-shaped regions have their centre at the pole: anchor their mark by hand.
ANCHOR = {"antartida": (-15, -70), "antartico": (-110, -60), "antartico-polar": (-145, -68),
          "o-sstc": (75, -40), "o-sant": (-140, -52)}


def xyz(lat, lon):
    la, lo = np.radians(lat), np.radians(lon)
    return np.c_[np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)]


def main(reg, masks, fdir, land, out):
    rows = list(csv.DictReader(open(reg, encoding="utf-8"), delimiter="|"))
    mk = np.load(masks)
    F = {v[0]: np.load(os.path.join(fdir, v[0] + ".npz")) for v in VARS}
    F = {k: (f["v"], f["w"]) for k, f in F.items()}
    ocean = F["sss"][1].max(0)                       # ocean share of each cell (GLORYS12)
    lat = (np.arange(NY) + .5) * .25 - 90
    lon = (np.arange(NX) + .5) * .25 - 180
    area = (111.195 * .25) ** 2 * np.cos(np.radians(lat))
    R, M, foot = [], [], {}
    pts = []
    for r in rows:
        ix, fr = mk[r["id"] + "|i"], mk[r["id"] + "|f"]
        j, i = ix // NX, ix % NX
        base = area[j] * fr * ocean[j, i]
        keep = base > 0
        j, i, fr, base = j[keep], i[keep], fr[keep], base[keep]
        if len(j) == 0:
            print("DROPPED, no ocean cell:", r["id"]); continue
        mon = np.full((len(VARS), 12), np.nan); cov = np.zeros((len(VARS), 12)); sd = []
        for k, (v, log, _, lim) in enumerate(VARS):
            val, w = F[v][0][:, j, i], F[v][1][:, j, i]
            x = val if v == "chl" else (np.log10(np.maximum(val, 1e-3)) if log else val)
            # Coastal cells count by the share of valid native nodes they hold.
            ww = np.where(np.isfinite(x), area[j] * fr * np.minimum(w, ocean[j, i]), 0)
            tot = ww.sum(1)
            # sst, hs and the coarser grids may flag a coastal cell as land: coverage says so.
            cov[k] = tot / base.sum()
            src = x if v == "chl" else val
            m = np.where(tot > 0, (np.nan_to_num(src) * ww).sum(1) / np.where(tot > 0, tot, 1), np.nan)
            m = np.where(cov[k] >= MIN_COVER, m, np.nan)
            mon[k] = 10 ** m if v == "chl" else m
            n = (ww > 0).sum(0)
            ann = np.where(n > 0, np.where(ww > 0, np.nan_to_num(x), 0).sum(0) / np.maximum(n, 1), np.nan)
            wa = ww.max(0); ok = np.isfinite(ann) & (wa > 0)
            if ok.sum() > 1:
                mu = np.average(ann[ok], weights=wa[ok])
                sd.append(float(np.sqrt(np.average((ann[ok] - mu) ** 2, weights=wa[ok]))))
            else:
                sd.append(0.0)
        P = xyz(lat[j], lon[i])
        c = (P * base[:, None]).sum(0); c /= np.linalg.norm(c)
        if r["id"] in ANCHOR:
            lo, la = ANCHOR[r["id"]]
        else:
            q = int((P @ c).argmax()); lo, la = lon[i[q]], lat[j[q]]
        rel = (lo - (CUT + 180) + 180) % 360 - 180
        px, py = equal_earth(np.array(rel), np.array(la))
        # one-degree footprint, for display only
        c1 = np.unique((j // 4) * 360 + i // 4)
        s1 = np.zeros(180 * 360); np.add.at(s1, (j // 4) * 360 + i // 4, base)
        a1 = (111.195 ** 2) * np.cos(np.radians(c1 // 360 - 89.5))
        big = c1[s1[c1] / a1 > .25]
        foot[r["id"]] = [int(z) for z in (big if len(big) else c1)]
        pts.append(P)
        R.append(dict(id=r["id"], n=r["name"], e=r["en"], c=r["cat"], b=r["basin"], g=r["src"],
                      lat=round(float(la), 2), lon=round(float(lo), 2),
                      x=round(float((px + XM) * S), 1), y=round(float((YM - py) * S), 1),
                      a=int(float(f"{base.sum():.3g}")), nc=int(len(j))))
        R[-1]["cov"] = [int(round(100 * np.where(np.isfinite(mon[k]), cov[k], np.nan)[np.isfinite(mon[k])].min())) if np.isfinite(mon[k]).any() else 0 for k in range(len(VARS))]
        R[-1]["sd"] = [round(s, 3) for s in sd]
        M.append(mon)
    M = np.array(M)                                   # region, variable, month
    for k, (v, log, dec, lim) in enumerate(VARS):
        x = M[:, k]
        assert np.nanmin(x) >= lim[0] and np.nanmax(x) <= lim[1], (v, np.nanmin(x), np.nanmax(x))
        print(f"{v}: min {np.nanmin(x):.3f} median {np.nanmedian(x):.3f} max {np.nanmax(x):.3f} "
              f"missing region-months {int(np.isnan(x).sum())}, regions with none {[R[q]['id'] for q in range(len(R)) if np.isnan(x[q]).all()]}")
    # Published values are rounded first, so the browser reproduces the same numbers.
    M = np.stack([np.round(M[:, k], VARS[k][2]) for k in range(len(VARS))], 1)
    common = space(M)
    # Edge-to-edge distance between footprints, in steps of 250 km
    n = len(R); D = []
    allp = np.concatenate(pts); first = np.r_[0, np.cumsum([len(p) for p in pts])[:-1]]
    for a in range(n):
        d = np.minimum.reduceat(cKDTree(pts[a]).query(allp, workers=4)[0], first)
        for x in d[a + 1:]:
            q = int(2 * 6371 * np.arcsin(min(1, x / 2)) / 250) + 35
            D.append(chr(q + 1 if q >= 92 else q))
    for q, r in enumerate(R):
        r["m"] = [[None if not np.isfinite(z) else float(f"{z:.{VARS[k][2]}f}") for z in M[q, k]] for k in range(len(VARS))]
    lj = json.load(open(land))
    data = dict(vars=[v[0] for v in VARS], log=[int(v[1]) for v in VARS], **common, regions=R, dist="".join(D), map=lj)
    os.makedirs(out, exist_ok=True)
    json.dump(data, open(os.path.join(out, "atlas.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    runs = {}
    for k, c in foot.items():                          # run-length: start, length
        o = []
        for z in c:
            if o and o[-2] + o[-1] == z and z % 360: o[-1] += 1
            else: o += [z, 1]
        runs[k] = o
    json.dump(runs, open(os.path.join(out, "huellas.json"), "w"), separators=(",", ":"))
    print({f: os.path.getsize(os.path.join(out, f)) for f in ("atlas.json", "huellas.json")}, "regions", n)


if __name__ == "__main__":
    main(*sys.argv[1:6])
