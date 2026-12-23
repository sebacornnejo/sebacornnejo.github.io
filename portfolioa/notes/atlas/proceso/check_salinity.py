"""Compare regional surface salinity with World Ocean Atlas 2023 (annual, 1 degree).

Usage: python check_salinity.py WOA.nc masks.npz FIELDS_DIR regions.csv
WOA.nc: https://www.ncei.noaa.gov/data/oceans/woa/WOA23/DATA/salinity/netcdf/decav91C0/1.00/woa23_decav91C0_s00_01.nc
"""
import csv, os, sys, warnings
import netCDF4
import numpy as np

warnings.simplefilter("ignore", RuntimeWarning)
woa, masks, fields, regions = sys.argv[1:5]
s = np.ma.filled(netCDF4.Dataset(woa)["s_an"][0, 0].astype("f8"), np.nan)
s = np.repeat(np.repeat(s, 4, 0), 4, 1).ravel()
m, g = np.load(masks), np.load(os.path.join(fields, "sss.npz"))
gv, gw = np.nanmean(g["v"], 0).ravel(), g["w"].max(0).ravel()
lat = (np.arange(720) + .5) * .25 - 90
out = []
for r in csv.DictReader(open(regions, encoding="utf-8"), delimiter="|"):
    ix, f = m[r["id"] + "|i"], m[r["id"] + "|f"]
    a = np.cos(np.radians(lat[ix // 1440])) * f * gw[ix]
    ok = np.isfinite(gv[ix]) & np.isfinite(s[ix]) & (a > 0)
    if ok.sum() >= 4:
        out.append((r["id"], np.average(gv[ix][ok], weights=a[ok]), np.average(s[ix][ok], weights=a[ok])))
v = np.array([[b, c] for _, b, c in out])
d = v[:, 0] - v[:, 1]
print(f"{len(out)} regions, r = {np.corrcoef(v.T)[0, 1]:.3f}, bias = {d.mean():.3f}, median |difference| = {np.median(abs(d)):.3f}")
for k in np.argsort(-abs(d))[:12]:
    print(f"{out[k][0]:18s} GLORYS12 {v[k, 0]:.2f}  WOA23 {v[k, 1]:.2f}")
