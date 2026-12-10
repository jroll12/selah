"""Paints the source illustration for Psalm 139:13-16 (a figure under a starry night sky).

Stand-in art, like paint_psalm23.py. The puzzle generator accepts any image.
Usage: python3 paint_psalm139.py out.png
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from paint_psalm23 import vgrad, ridge, layer_mask

W, H = 1200, 1000
SS = 2
rng = np.random.default_rng(139)


def paint():
    w, h = W * SS, H * SS
    img = vgrad(h, w, [(0.0, (18, 22, 58)), (0.30, (36, 40, 98)), (0.52, (78, 64, 132)),
                       (0.64, (150, 96, 140)), (0.70, (214, 140, 120)), (1.0, (214, 140, 120))])
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    # Milky Way band
    band = np.exp(-(((yy - (0.42 * h - 0.25 * xx)) / (0.07 * h)) ** 2))[..., None]
    img = img * (1 - 0.35 * band) + np.array([150, 140, 200], np.float32) * 0.35 * band
    pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(pil)

    # Crescent moon: a disc minus an offset disc, composited so no dark shape shows
    mx, my, mr = 0.80 * w, 0.17 * h, 74 * SS
    mglow = np.exp(-((np.sqrt((xx - mx) ** 2 + (yy - my) ** 2)) / (0.10 * w)) ** 2)[..., None]
    base = np.asarray(pil, np.float32)
    base = base * (1 - 0.45 * mglow) + np.array([120, 120, 180], np.float32) * 0.45 * mglow
    pil = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
    moon = Image.new("L", (w, h), 0)
    md = ImageDraw.Draw(moon)
    md.ellipse([mx - mr, my - mr, mx + mr, my + mr], fill=255)
    md.ellipse([mx - mr + 40 * SS, my - mr - 18 * SS, mx + mr + 40 * SS, my + mr - 18 * SS], fill=0)
    pil = Image.composite(Image.new("RGB", (w, h), (252, 240, 200)), pil, moon)
    d = ImageDraw.Draw(pil)

    # Stars: round, with a soft halo ring, big enough to survive as tap targets
    placed = []
    while len(placed) < 16:
        sx, sy = rng.uniform(0.05, 0.95) * w, rng.uniform(0.05, 0.48) * h
        if np.hypot(sx - mx, sy - my) < 170 * SS or any(np.hypot(sx - a, sy - b) < 140 * SS for a, b in placed):
            continue
        placed.append((sx, sy))
        r = rng.uniform(13, 19) * SS
        d.ellipse([sx - r * 1.9, sy - r * 1.9, sx + r * 1.9, sy + r * 1.9], fill=(92, 96, 160))
        d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=(255, 246, 206))

    def layer(y0, amp, freq, phase, top, bot):
        nonlocal pil
        r = ridge(y0 * h, amp * h, freq, phase, w, 3)
        m = layer_mask([(x, float(r[x])) for x in range(w)] + [(w, h), (0, h)], (w, h))
        lay = Image.fromarray(np.clip(vgrad(h, w, [(0, top), (1, bot)]), 0, 255).astype(np.uint8))
        pil = Image.composite(lay, pil, m)

    layer(0.66, 0.035, 1.1, 0.9, (84, 62, 110), (120, 84, 118))
    layer(0.72, 0.030, 1.6, 2.8, (60, 50, 92), (92, 70, 104))
    layer(0.80, 0.025, 0.8, 4.4, (40, 44, 76), (58, 58, 92))
    layer(0.90, 0.015, 0.6, 1.3, (44, 52, 82), (28, 32, 56))
    d = ImageDraw.Draw(pil)

    # Figure on the near hill, arms raised toward the sky
    fx, fy, k = 0.32 * w, 0.90 * h, 1.45 * SS
    def F(pts, col):
        d.polygon([(fx + x * k, fy - y * k) for x, y in pts], fill=col)
    F([(-34, 0), (34, 0), (22, 70), (14, 112), (-14, 112), (-22, 70)], (168, 72, 84))      # robe
    F([(-34, 0), (-6, 0), (-8, 70), (-14, 112), (-22, 70)], (124, 46, 70))                # robe shade
    F([(-24, 66), (24, 66), (22, 78), (-22, 78)], (232, 186, 96))                          # sash
    F([(-14, 104), (-46, 150), (-38, 156), (-6, 112)], (168, 72, 84))                      # left arm
    F([(14, 104), (46, 150), (38, 156), (6, 112)], (168, 72, 84))                          # right arm
    d.ellipse([fx - 50 * k, fy - 166 * k, fx - 34 * k, fy - 150 * k], fill=(204, 152, 116))
    d.ellipse([fx + 34 * k, fy - 166 * k, fx + 50 * k, fy - 150 * k], fill=(204, 152, 116))
    d.ellipse([fx - 15 * k, fy - 146 * k, fx + 15 * k, fy - 114 * k], fill=(204, 152, 116))  # head
    F([(-20, 118), (-18, 140), (0, 152), (18, 140), (20, 118), (16, 106), (-16, 106)], (234, 222, 196))  # headcloth
    d.ellipse([fx - 11 * k, fy - 142 * k, fx + 11 * k, fy - 118 * k], fill=(204, 152, 116))  # face

    # Olive tree on the right, with lit and shaded canopy
    tx, ty = 0.75 * w, 0.92 * h
    d.polygon([(tx - 16 * SS, ty), (tx + 16 * SS, ty), (tx + 4 * SS, ty - 90 * SS), (tx + 30 * SS, ty - 150 * SS),
               (tx + 18 * SS, ty - 156 * SS), (tx - 4 * SS, ty - 110 * SS), (tx - 26 * SS, ty - 150 * SS),
               (tx - 36 * SS, ty - 142 * SS), (tx - 8 * SS, ty - 90 * SS)], fill=(78, 58, 56))
    for dx, dy, r, c in [(-86, -150, 52, (40, 66, 72)), (84, -156, 56, (40, 66, 72)), (-40, -200, 66, (52, 84, 84)),
                         (46, -206, 70, (60, 96, 90)), (0, -250, 58, (78, 116, 100)), (-70, -230, 40, (66, 104, 94)),
                         (60, -262, 36, (96, 136, 112))]:
        d.ellipse([tx + (dx - r) * SS, ty + (dy - r) * SS, tx + (dx + r) * SS, ty + (dy + r) * SS], fill=c)

    # Foreground grass tufts and small night flowers
    for gx in np.linspace(0.04, 0.96, 12):
        if 0.24 < gx < 0.40 or 0.66 < gx < 0.84:
            continue
        bx, by = gx * w, rng.uniform(0.955, 0.985) * h
        for a in (-0.5, 0, 0.5):
            d.polygon([(bx - 10 * SS, by), (bx + 10 * SS, by), (bx + a * 70 * SS, by - 46 * SS)], fill=(48, 70, 78))
        d.ellipse([bx + 18 * SS, by - 34 * SS, bx + 36 * SS, by - 16 * SS], fill=(196, 176, 232))

    return pil.resize((W, H), Image.LANCZOS)


if __name__ == "__main__":
    paint().save(sys.argv[1] if len(sys.argv) > 1 else "psalm139_source.png")
