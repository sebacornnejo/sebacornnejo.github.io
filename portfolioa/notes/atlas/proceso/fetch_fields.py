"""Stream surface climatologies and keep only 0.25-degree monthly fields.

Usage: python fetch_fields.py {phy|wav|chl|sst} OUT_DIR
Needs `copernicusmarine` >= 2 and a prior `copernicusmarine login`; the toolbox
reads the credentials by itself. No raw file is kept: every product is averaged
to 0.25 degrees in memory. Output: value (float32) and valid share per cell.
"""
import logging, os, sys, tempfile, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np

NY, NX = 720, 1440


def bin_index(lat, lon):
    j = np.clip(np.floor((np.asarray(lat, float) + 90) / 0.25 + 1e-4).astype(int), 0, NY - 1)
    i = np.floor((np.asarray(lon, float) + 180) / 0.25 + 1e-4).astype(int) % NX
    return j, i


def to_quarter(a, lat, lon):
    """Mean of the valid native nodes in every 0.25-degree cell, and their share."""
    j, i = bin_index(lat, lon)
    k = (j[:, None] * NX + i[None, :]).ravel()
    v = np.asarray(a, dtype=np.float64).ravel()
    ok = np.isfinite(v)
    n = np.bincount(k[ok], minlength=NY * NX)
    s = np.bincount(k[ok], weights=v[ok], minlength=NY * NX)
    t = np.bincount(k, minlength=NY * NX)
    with np.errstate(all="ignore"):
        return (s / n).reshape(NY, NX).astype("f4"), (n / t).reshape(NY, NX).astype("f4")


def save(out, name, months):
    v = np.stack([m[0] for m in months])
    w = np.nan_to_num(np.stack([m[1] for m in months]))
    np.savez_compressed(os.path.join(out, name + ".npz"), v=v, w=w)
    print(name, v.shape, "min/median/max", np.nanmin(v), np.nanmedian(v), np.nanmax(v), flush=True)


def main(kind, out):
    if kind == "sst":
        import netCDF4
        url = "https://psl.noaa.gov/thredds/fileServer/Datasets/noaa.oisst.v2.highres/sst.mon.ltm.1991-2020.nc"
        fd, p = tempfile.mkstemp(suffix=".nc"); os.close(fd)
        urllib.request.urlretrieve(url, p)
        d = netCDF4.Dataset(p)
        a = np.ma.filled(d["sst"][:12].astype("f4"), np.nan)
        lat, lon = d["lat"][:].data, (d["lon"][:].data + 180) % 360 - 180
        d.close(); os.remove(p)
        save(out, "sst", [to_quarter(m, lat, lon) for m in a])
        return
    import copernicusmarine as cm
    logging.getLogger("copernicusmarine").setLevel("ERROR")
    # One map per chunk, read without dask. The default service is chunked along
    # time and would transfer hundreds of times more data for the same maps.
    maps = dict(service="arco-geo-series", chunk_size_limit=0)
    if kind == "wav":
        d = cm.open_dataset(dataset_id="cmems_mod_glo_wav_my_0.2deg-climatology_P1M-m", **maps)
        a = d.VHM0.load()
        j = np.abs(a.latitude.values[:, None] - (np.arange(NY) + .5) * .25 + 90).argmin(0)
        g = (np.arange(NX) + .5) * .25 - 180
        dl = np.abs((a.longitude.values[:, None] - g + 180) % 360 - 180)
        i = dl.argmin(0)
        v = a.transpose("time", "latitude", "longitude").values[:, j][:, :, i].astype("f4")
        save(out, "hs", [(m, np.isfinite(m).astype("f4")) for m in v])
        return
    if kind == "phy":
        d = cm.open_dataset(dataset_id="cmems_mod_glo_phy_my_0.083deg-climatology_P1M-m", **maps).sel(depth=0.494, method="nearest")
        lat, lon = d.latitude.values, d.longitude.values

        def month(t):
            m = d[["so", "uo", "vo", "mlotst"]].isel(time=t).load()
            # Speed of the mean current, taken on the native grid before averaging.
            spd = np.hypot(m.uo.values, m.vo.values)
            return [to_quarter(x, lat, lon) for x in (m.so.values, spd, m.mlotst.values)]
        with ThreadPoolExecutor(3) as ex:
            r = list(ex.map(month, range(12)))
        for q, name in enumerate(("sss", "cur", "mld")):
            save(out, name, [x[q] for x in r])
        return
    if kind == "chl":
        d = cm.open_dataset(dataset_id="cmems_obs-oc_glo_bgc-plankton_my_l4-multi-climatology-4km_P1D", **maps)
        lat, lon = d.latitude.values, d.longitude.values

        def month(t):
            a = d.CHL_median.sel(time=f"2008-{t + 1:02d}-15", method="nearest").load().values
            with np.errstate(all="ignore"):
                r = to_quarter(np.where(a > 0, np.log10(a), np.nan), lat, lon)
            print("chl month", t + 1, flush=True)
            return r
        with ThreadPoolExecutor(3) as ex:
            save(out, "chl", list(ex.map(month, range(12))))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
