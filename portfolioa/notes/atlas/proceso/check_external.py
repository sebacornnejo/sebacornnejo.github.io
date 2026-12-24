"""Compare temperature, mixed layer and waves with independent or partly independent data.

Usage: python check_external.py argo|waves ../datos
argo:  Argo mixed layer climatology, Holte et al. 2017 (doi 10.1002/2017GL073426), April 2022 file.
       Only the two variables in use are read, by byte ranges (12 of 115 MB).
waves: ESA Sea State CCI v1.1, monthly altimeter wave height, read by OPeNDAP for four years.
Both references have 1 degree cells; regions are averaged over the footprints of huellas.json
and need half of their cells with data in a month.
"""
import json, os, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np

DAYS = np.array([31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])
VARS = ["sst", "sss", "cur", "hs", "chl", "mld"]
ARGO = "http://mixedlayer.ucsd.edu/data/Argo_mixedlayers_monthlyclim_04142022.nc"
WAVES = "https://dap.ceda.ac.uk/thredds/dodsC/neodc/esacci/sea_state/data/v1.1_release/l4/v1.1/{0}/ESACCI-SEASTATE-L4-SWH-MULTI_1M-{0}{1:02d}-fv01.nc"
STEP = 1 << 17


def piece(a, b):
    for _ in range(8):
        try:
            q = urllib.request.Request(ARGO, headers={"Range": f"bytes={a}-{b - 1}"})
            d = urllib.request.urlopen(q, timeout=30).read()
            if len(d) == b - a:
                return d
        except OSError:
            time.sleep(1)
    raise SystemExit("Argo download failed")


def argo(start):
    """One [lat, lon, month] variable of 8-byte numbers; `start` comes from the file header."""
    n = 180 * 360 * 12 * 8
    with ThreadPoolExecutor(6) as ex:
        d = b"".join(ex.map(lambda i: piece(start + i, start + min(n, i + STEP)), range(0, n, STEP)))
    x = np.frombuffer(d, ">f8").reshape(180, 360, 12).transpose(2, 0, 1)
    return np.where(x > -100, x, np.nan)


def waves():
    import netCDF4
    y = []
    for year in (2000, 2005, 2010, 2015):
        m = []
        for k in range(1, 13):
            with netCDF4.Dataset(WAVES.format(year, k)) as d:
                lat, lon = d["lat"][:].data, d["lon"][:].data
                m.append(np.ma.filled(d["swh_mean"][0].astype("f8"), np.nan))
        y.append(m)
    return np.nanmean(y, 0), lat, lon


def compare(name, ref, lat, lon, out, log=False):
    data = json.load(open(os.path.join(out, "atlas.json"), encoding="utf-8"))
    foot = json.load(open(os.path.join(out, "huellas.json")))
    R = data["regions"]
    P = np.array([[np.nan if z is None else z for z in r["m"][VARS.index(name)]] for r in R], float)
    M = np.full(P.shape, np.nan)
    for i, r in enumerate(R):
        q = foot[r["id"]]
        c = np.concatenate([np.arange(q[j], q[j] + q[j + 1]) for j in range(0, len(q), 2)])
        la, lo = c // 360 - 89.5, c % 360 - 179.5
        a = np.abs(la[:, None] - lat).argmin(1)
        b = np.abs((lo[:, None] - lon + 180) % 360 - 180).argmin(1)
        x, w = ref[:, a, b], np.cos(np.radians(la))
        ok = np.isfinite(x) * w
        M[i] = np.where(ok.sum(1) >= .5 * w.sum(), (np.nan_to_num(x) * ok).sum(1) / np.maximum(ok.sum(1), 1e-9), np.nan)
    if log:
        P = np.log10(P)
    full = np.isfinite(P + M).all(1)
    P, M, names = P[full], M[full], [r["n"] for r, f in zip(R, full) if f]
    p, m = P @ DAYS / DAYS.sum(), M @ DAYS / DAYS.sum()
    r = lambda a, b: np.corrcoef(a.ravel(), b.ravel())[0, 1]
    print(f"{name}{' (log10)' if log else ''}: {len(p)} regions; annual r {r(p, m):.3f}, median difference {np.median(p - m):+.3f}, "
          f"median |difference| {np.median(abs(p - m)):.3f}; cycle r {r(P - p[:, None], M - m[:, None]):.3f}")
    for k in np.argsort(-abs(p - m))[:6]:
        print(f"   {names[k]}: atlas {p[k]:.2f}, reference {m[k]:.2f}")


if __name__ == "__main__":
    what, folder = sys.argv[1:3]
    if what == "argo":
        g = np.arange(180) - 89.5, np.arange(360) - 179.5
        compare("mld", np.log10(np.where((x := argo(27227604)) > 0, x, np.nan)), *g, folder, log=True)
        compare("sst", argo(89435604), *g, folder)
    else:
        compare("hs", *waves(), folder)
