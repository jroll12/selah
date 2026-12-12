"""Paints the source illustration for Luke 2:8-14 (an angel appears to shepherds near Bethlehem).

Stand-in art, like paint_psalm23.py. The puzzle generator accepts any image.
Usage: python3 paint_luke2.py out.png
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from paint_psalm23 import vgrad, ridge, layer_mask

W, H = 1200, 1000
SS = 2
rng = np.random.default_rng(2)


def paint():
    w, h = W * SS, H * SS
    img = vgrad(h, w, [(0.0, (16, 22, 54)), (0.35, (30, 40, 92)), (0.60, (52, 62, 120)), (1.0, (52, 62, 120))])
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    ax, ay = 0.56 * w, 0.26 * h
    dist = np.sqrt((xx - ax) ** 2 + (yy - ay) ** 2)
    # Glory of the Lord: rays in two golds, fading into the night
    ang = np.arctan2(yy - ay, xx - ax)
    ray = (np.sin(ang * 9) > 0.15)[..., None]
    fade = np.clip(1.0 - dist / (0.46 * w), 0, 1)[..., None]
    gold = np.where(ray, np.array([250, 214, 132], np.float32), np.array([208, 170, 120], np.float32))
    img = img * (1 - fade * 0.85) + gold * fade * 0.85
    core = np.clip(1.0 - dist / (0.18 * w), 0, 1)[..., None]
    img = img * (1 - core) + np.array([255, 244, 206], np.float32) * core
    pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(pil)

    def S(pts):
        return [(x * SS, y * SS) for x, y in pts]

    # Stars away from the glow
    placed = []
    hosts = [(250, 210), (1050, 190), (420, 110), (930, 380)]
    for _ in range(4000):
        if len(placed) >= 9:
            break
        sx, sy = rng.uniform(40, 1160), rng.uniform(30, 460)
        if np.hypot(sx - 672, sy - 260) < 400 or any(np.hypot(sx - a, sy - b) < 120 for a, b in placed + hosts):
            continue
        placed.append((sx, sy))
        r = rng.uniform(14, 17)
        d.ellipse([(sx - r * 1.9) * SS, (sy - r * 1.9) * SS, (sx + r * 1.9) * SS, (sy + r * 1.9) * SS], fill=(70, 80, 140))
        d.ellipse([(sx - r) * SS, (sy - r) * SS, (sx + r) * SS, (sy + r) * SS], fill=(250, 240, 200))

    def angel(cx, cy, s, robe, shade, wing, wing2):
        def A(pts, col):
            d.polygon([((cx + x * s) * SS, (cy + y * s) * SS) for x, y in pts], fill=col)
        A([(-20, -40), (-150, -120), (-170, -60), (-120, 10), (-30, 20)], wing)     # left wing
        A([(-30, -10), (-150, -70), (-120, 10), (-30, 20)], wing2)
        A([(20, -40), (150, -120), (170, -60), (120, 10), (30, 20)], wing)          # right wing
        A([(30, -10), (150, -70), (120, 10), (30, 20)], wing2)
        A([(-30, -40), (30, -40), (60, 160), (-60, 160)], robe)                     # robe
        A([(-30, -40), (0, -40), (0, 160), (-60, 160)], shade)
        A([(-26, -30), (-110, -110), (-96, -122), (-14, -50)], robe)               # arms raised
        A([(26, -30), (110, -110), (96, -122), (14, -50)], robe)
        d.ellipse([(cx - 26 * s) * SS, (cy - 96 * s) * SS, (cx + 26 * s) * SS, (cy - 44 * s) * SS], fill=(226, 184, 146))
        d.ellipse([(cx - 40 * s) * SS, (cy - 128 * s) * SS, (cx + 40 * s) * SS, (cy - 104 * s) * SS], fill=(255, 214, 96))
        d.ellipse([(cx - 26 * s) * SS, (cy - 122 * s) * SS, (cx + 26 * s) * SS, (cy - 110 * s) * SS], fill=(255, 246, 216))

    angel(672, 300, 1.25, (250, 248, 240), (214, 214, 230), (246, 226, 168), (222, 196, 140))
    # The heavenly host
    for hx, hy in hosts:
        angel(hx, hy, 0.42, (246, 242, 230), (206, 206, 224), (236, 214, 160), (204, 180, 132))

    def layer(y0, amp, freq, phase, top, bot):
        nonlocal pil
        r = ridge(y0 * h, amp * h, freq, phase, w, 3)
        m = layer_mask([(x, float(r[x])) for x in range(w)] + [(w, h), (0, h)], (w, h))
        lay = Image.fromarray(np.clip(vgrad(h, w, [(0, top), (1, bot)]), 0, 255).astype(np.uint8))
        pil = Image.composite(lay, pil, m)

    layer(0.66, 0.030, 1.0, 1.4, (52, 56, 96), (64, 66, 104))
    d = ImageDraw.Draw(pil)

    # Bethlehem on the far hill: houses, a dome, lit windows
    houses = [(860, 630, 70, 54), (930, 614, 64, 70), (996, 634, 76, 50), (1066, 620, 60, 64), (790, 646, 64, 44)]
    for bx, by, bw, bh in houses:
        d.rectangle([bx * SS, by * SS, (bx + bw) * SS, (by + bh) * SS], fill=(150, 120, 120))
        d.rectangle([bx * SS, by * SS, (bx + bw * 0.35) * SS, (by + bh) * SS], fill=(118, 94, 104))
        d.rectangle([(bx + bw * 0.5) * SS, (by + bh * 0.25) * SS, (bx + bw * 0.55 + 26) * SS, (by + bh * 0.3 + 28) * SS],
                    fill=(255, 210, 110))
    d.pieslice([946 * SS, 578 * SS, 990 * SS, 650 * SS], 180, 360, fill=(176, 142, 130))

    layer(0.74, 0.025, 1.5, 3.2, (36, 54, 74), (44, 66, 84))
    layer(0.84, 0.020, 0.8, 5.0, (40, 70, 72), (30, 52, 58))
    d = ImageDraw.Draw(pil)

    # Sheep
    def sheep(cx, cy, s, flip=1):
        for ox, oy, r in [(-26, 0, 22), (0, -8, 26), (26, 0, 22), (0, 10, 22)]:
            d.ellipse([(cx + ox * s - r * s) * SS, (cy + oy * s - r * s) * SS,
                       (cx + ox * s + r * s) * SS, (cy + oy * s + r * s) * SS], fill=(236, 230, 214))
        for lx in (-22, 18):
            d.rectangle([(cx + lx * s) * SS, (cy + 20 * s) * SS, (cx + (lx + 9) * s) * SS, (cy + 44 * s) * SS], fill=(54, 50, 60))
        hx = cx + flip * 50 * s
        d.ellipse([(hx - 16 * s) * SS, (cy - 22 * s) * SS, (hx + 16 * s) * SS, (cy + 6 * s) * SS], fill=(54, 50, 60))

    for sx, sy, s, f in [(770, 860, 1.0, 1), (900, 880, 1.1, -1), (1040, 850, 0.95, 1), (640, 900, 0.9, -1),
                         (1120, 920, 1.0, -1), (850, 950, 1.0, 1)]:
        sheep(sx, sy, s, f)

    # Campfire
    fx, fy = 330, 930
    d.polygon(S([(fx - 50, fy + 14), (fx + 50, fy - 4), (fx + 54, fy + 8), (fx - 46, fy + 26)]), fill=(96, 66, 50))
    d.polygon(S([(fx - 34, fy + 6), (fx, fy - 70), (fx + 34, fy + 6)]), fill=(232, 112, 56))
    d.polygon(S([(fx - 18, fy + 6), (fx + 2, fy - 40), (fx + 20, fy + 6)]), fill=(255, 196, 84))

    # Shepherds
    def shepherd(cx, cy, s, robe, shade, cloth, kneel=False):
        def P(pts, col):
            d.polygon([((cx + x * s) * SS, (cy - y * s) * SS) for x, y in pts], fill=col)
        hgt = 110 if kneel else 160
        P([(-40, 0), (40, 0), (26, hgt), (-26, hgt)], robe)
        P([(-40, 0), (-4, 0), (-6, hgt), (-26, hgt)], shade)
        P([(-30, hgt * 0.55), (30, hgt * 0.55), (28, hgt * 0.55 + 12), (-28, hgt * 0.55 + 12)], (150, 98, 62))
        d.ellipse([(cx - 18 * s) * SS, (cy - (hgt + 40) * s) * SS, (cx + 18 * s) * SS, (cy - (hgt + 4) * s) * SS],
                  fill=(196, 150, 112))
        P([(-24, hgt + 4), (-22, hgt + 34), (0, hgt + 46), (22, hgt + 34), (24, hgt + 4), (16, hgt + 20), (-16, hgt + 20)], cloth)
        # Arm raised to shade the eyes from the light
        P([(20, hgt - 6), (58, hgt + 30), (46, hgt + 40), (10, hgt + 4)], robe)

    shepherd(150, 960, 1.15, (120, 86, 66), (92, 64, 52), (222, 208, 176))
    d.line(S([(220, 980), (250, 720)]), fill=(132, 94, 60), width=12 * SS)        # staff
    d.arc([(226) * SS, (690) * SS, (282) * SS, (746) * SS], 180, 360, fill=(132, 94, 60), width=12 * SS)
    shepherd(470, 950, 1.15, (88, 104, 82), (66, 80, 64), (234, 222, 196), kneel=True)

    return pil.resize((W, H), Image.LANCZOS)


if __name__ == "__main__":
    paint().save(sys.argv[1] if len(sys.argv) > 1 else "luke2_source.png")
