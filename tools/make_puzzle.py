"""Turns any illustration (PNG/JPG) into a Selah color-by-number puzzle.

Pipeline
  1. Quantize to N distinct colors (k-means in Lab, near-duplicate colors merged).
  2. Clean speckle, find connected same-color regions.
  3. Merge regions that are too small or too thin into their best neighbor.
  4. Split large regions into compact cells so every tap target is a sensible size.
  5. Trace each cell to a smooth simplified polygon, place its number at the pole of
     inaccessibility, number the palette (neutrals first, then by hue).
  6. Write puzzle JSON (schema v2) plus preview PNGs and a stats report.

Usage
  python3 make_puzzle.py source.png out_dir --colors 70 --title "Psalm 23" --id psalm-23

Dependencies: numpy, scipy, scikit-image, scikit-learn, opencv-python, pillow, matplotlib.
"""
import argparse
import json
import math
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from skimage import color, measure
from skimage.filters import rank
from skimage.morphology import disk
from sklearn.cluster import KMeans, MiniBatchKMeans


def load(path, width):
    im = Image.open(path).convert("RGB")
    if im.width != width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    return np.asarray(im)


def quantize(rgb, n_colors, min_delta_e):
    lab = color.rgb2lab(rgb)
    h, w, _ = lab.shape
    flat = lab.reshape(-1, 3)
    rng = np.random.default_rng(7)
    sample = flat[rng.choice(len(flat), size=min(len(flat), 120000), replace=False)]
    k0 = n_colors
    km = KMeans(n_clusters=k0, n_init=3, random_state=7).fit(sample)
    centers = km.cluster_centers_
    # merge near-duplicate colors until count == n_colors or all pairs are distinct enough
    while True:
        d = np.linalg.norm(centers[:, None] - centers[None], axis=2)
        np.fill_diagonal(d, 1e9)
        i, j = np.unravel_index(np.argmin(d), d.shape)
        if d[i, j] >= min_delta_e:
            break
        centers[i] = (centers[i] + centers[j]) / 2
        centers = np.delete(centers, j, axis=0)
    d = np.linalg.norm(flat[:, None, :] - centers[None], axis=2) if len(flat) < 50000 else None
    if d is None:
        idx = np.empty(len(flat), np.uint8)
        step = 200000
        for s in range(0, len(flat), step):
            chunk = flat[s:s + step]
            idx[s:s + step] = np.argmin(np.linalg.norm(chunk[:, None, :] - centers[None], axis=2), axis=1)
    else:
        idx = np.argmin(d, axis=1).astype(np.uint8)
    return idx.reshape(h, w), centers


def components(P):
    """Connected same-index regions (4-connectivity) -> label map."""
    R = np.zeros(P.shape, np.int32)
    nxt = 1
    for v in np.unique(P):
        lab, n = ndi.label(P == v)
        m = lab > 0
        R[m] = lab[m] + nxt - 1
        nxt += n
    return R


def region_stats(R):
    n = R.max()
    area = np.bincount(R.ravel(), minlength=n + 1)
    slices = ndi.find_objects(R)
    inr = np.zeros(n + 1, np.float32)
    for i, sl in enumerate(slices, start=1):
        if sl is None:
            continue
        y0, y1 = max(sl[0].start - 1, 0), sl[0].stop + 1
        x0, x1 = max(sl[1].start - 1, 0), sl[1].stop + 1
        m = (R[y0:y1, x0:x1] == i).astype(np.uint8)
        m = np.pad(m, 1)
        inr[i] = cv2.distanceTransform(m, cv2.DIST_L2, 3).max()
    return area, inr, slices


def neighbors(R, i, sl):
    y0, y1 = max(sl[0].start - 2, 0), min(sl[0].stop + 2, R.shape[0])
    x0, x1 = max(sl[1].start - 2, 0), min(sl[1].stop + 2, R.shape[1])
    crop = R[y0:y1, x0:x1]
    m = crop == i
    ring = ndi.binary_dilation(m, iterations=1) & ~m
    labs, cnt = np.unique(crop[ring], return_counts=True)
    return {int(l): int(c) for l, c in zip(labs, cnt) if l != i and l > 0}


def merge_small(P, centers, min_area, min_inradius, passes=6):
    for _ in range(passes):
        R = components(P)
        area, inr, slices = region_stats(R)
        small = [i for i in range(1, R.max() + 1) if area[i] < min_area or inr[i] < min_inradius]
        if not small:
            break
        small.sort(key=lambda i: area[i])
        changed = False
        touched = set()
        for i in small:
            if i in touched or slices[i - 1] is None:
                continue
            nb = neighbors(R, i, slices[i - 1])
            if not nb:
                continue
            my = P[R == i][0] if False else None
            ys, xs = np.nonzero(R[slices[i - 1]] == i)
            my = P[slices[i - 1]][ys[0], xs[0]]
            best, best_s = None, -1
            for j, c in nb.items():
                pj = P[R == j][0] if False else None
                sj = slices[j - 1]
                yy, xx = np.nonzero(R[sj] == j)
                pj = P[sj][yy[0], xx[0]]
                de = np.linalg.norm(centers[my] - centers[pj])
                score = c / (1.0 + de / 8.0)
                if score > best_s:
                    best, best_s, best_p = j, score, pj
            P[R == i] = best_p
            touched.add(i)
            touched.add(best)
            changed = True
        if not changed:
            break
    return P


def split_large(P, max_area, target_area):
    R0 = components(P)
    area = np.bincount(R0.ravel())
    R = np.zeros_like(R0)
    nxt = 1
    for i in range(1, R0.max() + 1):
        m = R0 == i
        if area[i] <= max_area:
            R[m] = nxt
            nxt += 1
            continue
        ys, xs = np.nonzero(m)
        pts = np.column_stack([xs, ys]).astype(np.float32)
        k = max(2, int(round(area[i] / target_area)))
        km = MiniBatchKMeans(n_clusters=k, n_init=3, random_state=3, batch_size=4096).fit(pts)
        lab = km.predict(pts)
        for c in range(k):
            sel = lab == c
            R[ys[sel], xs[sel]] = nxt
            nxt += 1
    return R


def fix_pieces(R, P, min_area):
    """Make every piece connected and drop slivers into a same-color neighbor piece."""
    out = np.zeros_like(R)
    nxt = 1
    for i in range(1, R.max() + 1):
        lab, n = ndi.label(R == i)
        for c in range(1, n + 1):
            out[lab == c] = nxt
            nxt += 1
    for _ in range(4):
        area, inr, slices = region_stats(out)
        small = [i for i in range(1, out.max() + 1) if area[i] < min_area]
        if not small:
            break
        for i in sorted(small, key=lambda i: area[i]):
            if slices[i - 1] is None or not (out == i).any():
                continue
            sl = slices[i - 1]
            ys, xs = np.nonzero(out[sl] == i)
            my = P[sl][ys[0], xs[0]]
            nb = neighbors(out, i, sl)
            cands = []
            for j, c in nb.items():
                sj = slices[j - 1]
                yy, xx = np.nonzero(out[sj] == j)
                if len(yy) and P[sj][yy[0], xx[0]] == my:
                    cands.append((c, j))
            if cands:
                out[out == i] = max(cands)[1]
    # compact ids
    ids = np.unique(out)
    ids = ids[ids > 0]
    remap = np.zeros(out.max() + 1, np.int32)
    remap[ids] = np.arange(1, len(ids) + 1)
    return remap[out]


def trace(mask, smooth=1.1, tol=1.15):
    """Smooth, slightly grown outer contour of a boolean mask as [(x, y)...]."""
    pad = 4
    m = np.pad(mask.astype(np.float32), pad)
    m = cv2.GaussianBlur(m, (0, 0), smooth)
    cs = measure.find_contours(m, 0.30)
    if not cs:
        return None
    c = max(cs, key=len)
    c = measure.approximate_polygon(c, tol)
    pts = [(float(x - pad), float(y - pad)) for y, x in c[:-1]] if len(c) > 3 else None
    return pts


def pole(mask):
    m = np.pad(mask.astype(np.uint8), 1)
    dt = cv2.distanceTransform(m, cv2.DIST_L2, 5)
    y, x = np.unravel_index(np.argmax(dt), dt.shape)
    return float(x - 1), float(y - 1), float(dt[y, x])


def build(args):
    rgb = load(args.source, args.width)
    H, W, _ = rgb.shape
    q = args.colors
    for attempt in range(6):
        P, centers = quantize(rgb, q, args.min_delta_e)
        P = rank.modal(P, disk(1)).astype(np.uint8)
        P = merge_small(P, centers, args.min_area, args.min_inradius)
        used_n = len(np.unique(P))
        print("attempt %d: quantized %d -> %d colors after cleanup" % (attempt + 1, q, used_n), file=sys.stderr)
        if abs(used_n - args.colors) <= args.color_tolerance:
            break
        q = max(8, q + (args.colors - used_n) + (1 if used_n < args.colors else -1))
    R = split_large(P, args.max_area, args.target_area)
    R = fix_pieces(R, P, args.min_area)

    # palette numbering: neutrals by lightness, then chromatic by hue then lightness
    used = np.unique(P)
    labc = centers[used]
    chroma = np.hypot(labc[:, 1], labc[:, 2])
    hue = (np.degrees(np.arctan2(labc[:, 2], labc[:, 1])) + 360) % 360
    order = sorted(range(len(used)), key=lambda k: (0, labc[k, 0]) if chroma[k] < 11 else (1, round(hue[k] / 30), labc[k, 0]))
    number_of = {int(used[k]): n + 1 for n, k in enumerate(order)}
    hexes = {}
    rgbc = (np.clip(color.lab2rgb(centers[None]), 0, 1)[0] * 255).round().astype(int)
    for pidx, n in number_of.items():
        r, g, b = rgbc[pidx]
        hexes[n] = "#%02X%02X%02X" % (r, g, b)

    regions = []
    ids = np.unique(R)
    ids = ids[ids > 0]
    slices = ndi.find_objects(R)
    for i in ids:
        sl = slices[i - 1]
        y0, y1 = max(sl[0].start - 3, 0), min(sl[0].stop + 3, H)
        x0, x1 = max(sl[1].start - 3, 0), min(sl[1].stop + 3, W)
        m = R[y0:y1, x0:x1] == i
        pts = trace(m)
        if not pts or len(pts) < 3:
            continue
        px, py, r = pole(m)
        yy, xx = np.nonzero(m)
        pidx = P[y0:y1, x0:x1][yy[0], xx[0]]
        d = "M" + " L".join("%.1f %.1f" % (x + x0, y + y0) for x, y in pts) + " Z"
        regions.append({
            "id": "r%d" % len(regions),
            "n": number_of[int(pidx)],
            "d": d,
            "label": [round(px + x0, 1), round(py + y0, 1)],
            "r": round(r, 1),
            "area": int(m.sum()),
        })
    # draw order: large first; hit-test order is the reverse (small first)
    regions.sort(key=lambda r: -r["area"])
    for k, r in enumerate(regions):
        r["id"] = "r%d" % k
        del r["area"]
    palette = [{"n": n, "hex": hexes[n]} for n in sorted(hexes)]
    return rgb, regions, palette, (W, H)


def previews(out_dir, regions, palette, size, args):
    W, H = size
    S = 2
    hexmap = {p["n"]: p["hex"] for p in palette}
    try:
        import matplotlib
        font_path = os.path.join(os.path.dirname(matplotlib.__file__), "mpl-data/fonts/ttf/DejaVuSans-Bold.ttf")
    except Exception:
        font_path = None

    def pts_of(d):
        nums = d.replace("M", "").replace("Z", "").replace("L", " ").split()
        v = list(map(float, nums))
        return [(v[i] * S, v[i + 1] * S) for i in range(0, len(v), 2)]

    def render(fill_fn, numbers, path, stroke=(70, 76, 92)):
        im = Image.new("RGB", (W * S, H * S), (255, 255, 255))
        dr = ImageDraw.Draw(im)
        for r in regions:
            fc = fill_fn(r)
            dr.polygon(pts_of(r["d"]), fill=fc, outline=stroke if numbers or fc == (255, 255, 255) else fc)
        if numbers:
            for r in regions:
                if r["r"] < 5.5:
                    continue
                sz = int(max(7, min(r["r"] * 1.15, 20)) * S)
                f = ImageFont.truetype(font_path, sz) if font_path else ImageFont.load_default()
                dr.text((r["label"][0] * S, r["label"][1] * S), str(r["n"]), fill=(40, 44, 58), font=f, anchor="mm")
        im.resize((W, H), Image.LANCZOS).save(path)

    h2r = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
    render(lambda r: h2r(hexmap[r["n"]]), False, os.path.join(out_dir, "preview_colored.png"))
    render(lambda r: (255, 255, 255), True, os.path.join(out_dir, "preview_outline.png"))
    # partially colored: color the first ~35% of regions in a scattered order
    rng = np.random.default_rng(5)
    done = set(rng.choice(len(regions), size=int(len(regions) * 0.35), replace=False).tolist())
    idx_of = {r["id"]: k for k, r in enumerate(regions)}
    render(lambda r: h2r(hexmap[r["n"]]) if idx_of[r["id"]] in done else (255, 255, 255), True, os.path.join(out_dir, "preview_partial.png"))
    # palette strip
    cols = 14
    rows = math.ceil(len(palette) / cols)
    sw = Image.new("RGB", (cols * 80, rows * 80 + 10), (255, 255, 255))
    dr = ImageDraw.Draw(sw)
    f = ImageFont.truetype(font_path, 22) if font_path else ImageFont.load_default()
    for k, p in enumerate(palette):
        x, y = (k % cols) * 80 + 40, (k // cols) * 80 + 40
        rr = h2r(p["hex"])
        dr.ellipse([x - 32, y - 32, x + 32, y + 32], fill=rr, outline=(60, 60, 70), width=1)
        lum = 0.2126 * rr[0] + 0.7152 * rr[1] + 0.0722 * rr[2]
        dr.text((x, y), str(p["n"]), fill=(20, 20, 30) if lum > 120 else (255, 255, 255), font=f, anchor="mm")
    sw.save(os.path.join(out_dir, "preview_palette.png"))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("source")
    ap.add_argument("out_dir")
    ap.add_argument("--id", default="puzzle")
    ap.add_argument("--title", default="Puzzle")
    ap.add_argument("--colors", type=int, default=70)
    ap.add_argument("--color-tolerance", type=int, default=2)
    ap.add_argument("--width", type=int, default=1200, help="working canvas width in px (puzzle coordinate space)")
    ap.add_argument("--min-delta-e", type=float, default=4.5, help="minimum Lab distance between any two palette colors")
    ap.add_argument("--min-area", type=int, default=230, help="smallest allowed region in px^2")
    ap.add_argument("--min-inradius", type=float, default=5.0, help="thinnest allowed region (inscribed circle radius, px)")
    ap.add_argument("--max-area", type=int, default=7600)
    ap.add_argument("--target-area", type=int, default=3900)
    args = ap.parse_args()
    os.makedirs(args.out_dir, exist_ok=True)
    rgb, regions, palette, (W, H) = build(args)
    data = {
        "schema": 2, "id": args.id, "title": args.title, "size": [W, H],
        "palette": palette, "regions": regions,
    }
    with open(os.path.join(args.out_dir, "puzzle.json"), "w") as f:
        json.dump(data, f, separators=(",", ":"))
    previews(args.out_dir, regions, palette, (W, H), args)
    per_color = {}
    for r in regions:
        per_color[r["n"]] = per_color.get(r["n"], 0) + 1
    rs = sorted(r["r"] for r in regions)
    stats = {
        "regions": len(regions), "colors": len(palette),
        "regions_per_color_min_median_max": [min(per_color.values()), int(np.median(list(per_color.values()))), max(per_color.values())],
        "inradius_px_min_p10_median_p90": [rs[0], rs[len(rs) // 10], rs[len(rs) // 2], rs[9 * len(rs) // 10]],
        "regions_with_inradius_under_7px": sum(1 for r in rs if r < 7),
        "json_kb": round(os.path.getsize(os.path.join(args.out_dir, "puzzle.json")) / 1024, 1),
    }
    json.dump(stats, open(os.path.join(args.out_dir, "stats.json"), "w"), indent=2)
    print(json.dumps(stats, indent=2))


if __name__ == "__main__":
    main()
