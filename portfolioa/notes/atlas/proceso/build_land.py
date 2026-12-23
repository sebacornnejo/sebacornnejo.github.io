"""Project Natural Earth 1:50m land to an ocean-centred Equal Earth map.

Usage: python -I build_land.py LAND.shp OUT.json
The map is cut at 30E, over Africa and eastern Europe, so that the three
large ocean basins stay in one piece.
"""
import json, sys
import numpy as np
import shapefile, shapely
from shapely.affinity import translate
from shapely.geometry import shape, box

CUT = 30.0
A1, A2, A3, A4 = 1.340264, -0.081106, 0.000893, 0.003796
M = np.sqrt(3) / 2


def equal_earth(lon, lat):
    """lon in degrees measured from the central meridian; radius 1."""
    t = np.arcsin(M * np.sin(np.radians(lat)))
    t2 = t * t
    t6 = t2 ** 3
    x = np.radians(lon) * np.cos(t) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)))
    y = t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))
    return x, y


XM = equal_earth(np.array(180.), np.array(0.))[0]
YM = equal_earth(np.array(0.), np.array(90.))[1]
W = 1000.0
S = W / (2 * XM)
H = 2 * YM * S


def path(ring):
    x, y = equal_earth(ring[:, 0], ring[:, 1])
    p = np.round(np.c_[(x + XM) * S, (YM - y) * S], 1)
    keep = np.r_[True, np.any(np.diff(p, axis=0) != 0, axis=1)]
    p = p[keep]
    return "M" + "L".join(f"{a:g},{b:g}" for a, b in p) + "Z" if len(p) > 3 else ""


if __name__ == "__main__":
    out = []
    for s in shapefile.Reader(sys.argv[1]).iterShapes():
        g = shapely.make_valid(shape(s.__geo_interface__))
        g = shapely.make_valid(g.simplify(0.12))
        for bx, dx in ((box(-180, -90, CUT, 90), 180 - CUT), (box(CUT, -90, 180, 90), -180 - CUT)):
            c = g.intersection(bx)
            for q in shapely.get_parts(c):
                if q.geom_type != "Polygon" or q.area < 0.03:
                    continue
                q = shapely.segmentize(translate(q, dx), 3)
                out.append("".join(path(np.asarray(r.coords)) for r in [q.exterior, *q.interiors]))
    lat = np.linspace(-90, 90, 61)
    xl, yl = equal_earth(np.full(61, -180.), lat)
    xr, yr = equal_earth(np.full(61, 180.), lat[::-1])
    ring = np.c_[np.r_[xl, xr], np.r_[yl, yr]]
    outline = "M" + "L".join(f"{(a + XM) * S:.1f},{(YM - b) * S:.1f}" for a, b in ring) + "Z"
    json.dump({"w": W, "h": round(H, 1), "cut": CUT, "land": "".join(out), "outline": outline}, open(sys.argv[2], "w"), separators=(",", ":"))
    print("parts", len(out), "H", H, "bytes", len("".join(out)))
