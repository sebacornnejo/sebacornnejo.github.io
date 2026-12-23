"""Fractional 0.25-degree footprints for every region in regions.csv.

Usage: python -I build_masks.py regions.csv GEO_DIR OUT.npz
Coverage of a cell = share of sub-cell sample points inside the polygon.
The land mask is applied later, from the valid cells of each data product.
"""
import csv, glob, json, os, sys, zipfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
import shapely
from shapely.geometry import shape, box
from shapely.ops import unary_union

RES = 0.25


def valid(g):
    try:
        return shapely.make_valid(g)
    except shapely.errors.GEOSException:
        return g.buffer(0)


def load_geojson(path, where=None):
    feats = json.load(open(path, encoding="utf-8"))["features"]
    return [shape(f["geometry"]) for f in feats
            if f.get("geometry") and (where is None or where(f["properties"]))]


def geometry(row, geo):
    src, key = row["src"], row["key"]
    s = os.path.join(geo, "src")
    if src == "lme":
        import shapefile
        r = shapefile.Reader(glob.glob(os.path.join(geo, "lme", "**", "*.shp"), recursive=True)[0])
        parts = [shape(x.shape.__geo_interface__) for x in r.iterShapeRecords()
                 if int(x.record["LME_NUMBER"]) == int(key)]
    elif src in ("iho", "eez"):
        parts = load_geojson(f"{s}/{src}_{key}.json")
    elif src == "lh":
        parts = load_geojson(f"{s}/longhurst.json", lambda p: p["provcode"] == key)
    elif src == "chile":
        parts = load_geojson(f"{s}/chile.json", lambda p: any(v == key for v in p.values()))
    elif src == "nz":
        parts = load_geojson(f"{s}/nz.json", lambda p: p["Name"] == key)
    elif src in ("noaa", "capad"):
        parts = load_geojson(f"{s}/{src}_{key}.json")
    elif src == "ccamlr":
        parts = load_geojson(f"{s}/ccamlr.json", lambda p: f"MPA {key}-" in p["GAR_Name"])
    elif src == "bank":
        import shapefile
        w, so, e, n = map(float, row["clip"].split(","))
        r = shapefile.Reader(glob.glob(os.path.join(geo, "bathy", "**", "*.shp"), recursive=True)[0])
        # Natural Earth polygons enclose water DEEPER than 200 m: bank = box minus them.
        b = box(w, so, e, n)
        deep = [shapely.make_valid(shape(x.__geo_interface__)).intersection(b) for x in r.iterShapes()]
        parts = [b.difference(unary_union(deep))]
    elif src == "circle":
        lon, lat, km = map(float, row["clip"].split(","))
        t = np.linspace(0, 2 * np.pi, 73)
        d = km / 111.2
        parts = [shapely.Polygon(np.c_[lon + d * np.cos(t) / np.cos(np.radians(lat)), lat + d * np.sin(t)])]
    if not parts:
        raise ValueError("no geometry for " + row["id"])
    # Keep areal parts only: repaired polygons can leave stray lines behind.
    polys = [q for p in parts for q in shapely.get_parts(valid(p))]
    polys = [q for p in polys for q in shapely.get_parts(p) if q.geom_type == "Polygon"]
    g = unary_union(polys)
    a = g.area
    if a > 20:
        g = valid(g.simplify(0.02))
    if row["clip"] and src not in ("bank", "circle"):
        lo, hi = map(float, row["clip"].split(","))
        g = g.intersection(box(-360, lo, 360, hi))
    return g


def one(args):
    row, geo = args
    try:
        g = geometry(row, geo)
        cells = {}
        pieces = [p for p in getattr(g, "geoms", [g]) if p.geom_type in ("Polygon", "MultiPolygon")]
        for p in pieces:
            x0, y0, x1, y1 = p.bounds
            ix = np.arange(np.floor(x0 / RES), np.ceil(x1 / RES)).astype(int)
            iy = np.arange(np.floor(max(y0, -90) / RES), np.ceil(min(y1, 90) / RES)).astype(int)
            n = len(ix) * len(iy)
            if n == 0:
                continue
            k = 5 if n < 6e3 else 3 if n < 6e4 else 1
            o = (np.arange(k) + .5) / k
            X = (ix[:, None] + o).ravel() * RES
            Y = (iy[:, None] + o).ravel() * RES
            shapely.prepare(p)
            XX, YY = np.meshgrid(X, Y)
            c = shapely.contains_xy(p, XX, YY).reshape(len(iy), k, len(ix), k).mean((1, 3))
            jy, jx = np.nonzero(c)
            for a, b, f in zip(iy[jy] + 360, (ix[jx] + 720) % 1440, c[jy, jx]):
                if 0 <= a < 720:
                    cells[(int(a), int(b))] = min(1.0, cells.get((int(a), int(b)), 0) + f)
        idx = np.array([a * 1440 + b for a, b in cells], dtype=np.int32)
        fr = np.array(list(cells.values()), dtype=np.float32)
        return row["id"], idx, fr, None
    except Exception as e:
        return row["id"], None, None, repr(e)


if __name__ == "__main__":
    rows = list(csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter="|"))
    out, bad = {}, []
    with ProcessPoolExecutor(6) as ex:
        for i, idx, fr, err in ex.map(one, [(r, sys.argv[2]) for r in rows], chunksize=2):
            if err or len(idx) == 0:
                bad.append((i, err or "empty"))
                continue
            out[i + "|i"], out[i + "|f"] = idx, fr
    np.savez_compressed(sys.argv[3], **out)
    lat = (np.arange(720) - 360 + .5) * RES
    A = (111.2 * RES) ** 2 * np.cos(np.radians(lat))
    print("regions", len(out) // 2, "bad", bad)
    for r in rows:
        if r["id"] + "|i" in out:
            i, f = out[r["id"] + "|i"], out[r["id"] + "|f"]
            print(r["id"], len(i), int((A[i // 1440] * f).sum()), end=" ; ")
