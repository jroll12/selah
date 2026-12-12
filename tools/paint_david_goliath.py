"""Paints the source illustration for 1 Samuel 17:45-47 (David and Goliath in the Valley of Elah).

Stand-in art, like paint_psalm23.py. The puzzle generator accepts any image.
Usage: python3 paint_david_goliath.py out.png
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from paint_psalm23 import vgrad, ridge, layer_mask

W, H = 1200, 1000
SS = 2
rng = np.random.default_rng(17)


def paint():
    w, h = W * SS, H * SS
    img = vgrad(h, w, [(0.0, (92, 150, 212)), (0.30, (140, 186, 226)), (0.50, (214, 214, 200)),
                       (0.60, (244, 214, 160)), (1.0, (244, 214, 160))])
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    sx, sy = 0.16 * w, 0.16 * h
    dist = np.sqrt((xx - sx) ** 2 + (yy - sy) ** 2)
    glow = np.exp(-(dist / (0.16 * w)) ** 2)[..., None]
    img = img * (1 - 0.6 * glow) + np.array([255, 240, 196], np.float32) * 0.6 * glow
    img = np.where((dist < 0.045 * w)[..., None], np.array([255, 248, 222], np.float32), img)
    pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(pil)

    def S(pts):
        return [(x * SS, y * SS) for x, y in pts]

    # Clouds: flat, two tones
    for cx, cy, s in [(520, 120, 1.0), (900, 90, 0.8), (1080, 220, 0.7)]:
        for dx, dy, r, c in [(-60, 10, 34, (236, 240, 246)), (0, -8, 46, (250, 252, 255)),
                             (62, 8, 36, (236, 240, 246)), (-20, 22, 30, (222, 228, 240))]:
            x, y, rr = cx + dx * s, cy + dy * s, r * s
            d.ellipse([(x - rr * 1.5) * SS, (y - rr) * SS, (x + rr * 1.5) * SS, (y + rr) * SS], fill=c)

    def layer(pts_fn, top, bot):
        nonlocal pil
        m = layer_mask(pts_fn, (w, h))
        lay = Image.fromarray(np.clip(vgrad(h, w, [(0, top), (1, bot)]), 0, 255).astype(np.uint8))
        pil = Image.composite(lay, pil, m)

    # Far hills: a valley that dips in the middle
    xs = np.arange(w)
    far = ridge(0.50 * h, 0.03 * h, 1.3, 0.4, w, 3) + 0.10 * h * np.exp(-((xs - 0.55 * w) / (0.22 * w)) ** 2)
    layer([(x, float(far[x])) for x in range(w)] + [(w, h), (0, h)], (150, 150, 168), (176, 168, 160))
    # Israel's ridge on the left and the Philistine ridge on the right
    left = ridge(0.56 * h, 0.02 * h, 1.0, 2.0, w, 2) + 0.30 * h * np.clip((xs / w - 0.25) / 0.25, 0, 1) ** 1.6
    layer([(x, float(left[x])) for x in range(w)] + [(w, h), (0, h)], (156, 156, 104), (128, 138, 90))
    right = ridge(0.54 * h, 0.02 * h, 1.1, 4.1, w, 2) + 0.30 * h * np.clip((0.70 - xs / w) / 0.25, 0, 1) ** 1.6
    layer([(x, float(right[x])) for x in range(w)] + [(w, h), (0, h)], (176, 150, 112), (150, 126, 94))
    d = ImageDraw.Draw(pil)

    # Tents on each ridge
    for tx, ty, c1, c2 in [(70, 548, (214, 196, 160), (176, 156, 120)), (170, 560, (214, 196, 160), (176, 156, 120)),
                           (1010, 536, (156, 92, 80), (118, 66, 62)), (1110, 546, (156, 92, 80), (118, 66, 62))]:
        d.polygon(S([(tx - 44, ty + 20), (tx, ty - 34), (tx + 44, ty + 20)]), fill=c1)
        d.polygon(S([(tx, ty - 34), (tx + 44, ty + 20), (tx + 10, ty + 20)]), fill=c2)

    # Valley floor
    floor = ridge(0.74 * h, 0.012 * h, 0.7, 1.0, w, 2)
    layer([(x, float(floor[x])) for x in range(w)] + [(w, h), (0, h)], (204, 186, 120), (170, 160, 96))

    # Brook winding across the front, with five smooth stones
    top = 0.90 * h + 0.02 * h * np.sin(xs / w * 2 * np.pi * 1.2 + 0.5)
    layer([(x, float(top[x])) for x in range(w)] + [(x, float(top[x]) + 0.065 * h) for x in range(w - 1, -1, -1)],
          (122, 176, 210), (84, 140, 186))
    d = ImageDraw.Draw(pil)
    for sxp, syp, r, c in [(560, 940, 20, (176, 176, 184)), (610, 948, 16, (150, 152, 164)), (655, 936, 18, (196, 194, 198)),
                           (700, 950, 15, (164, 164, 176)), (745, 938, 17, (184, 184, 192))]:
        d.ellipse([(sxp - r * 1.4) * SS, (syp - r) * SS, (sxp + r * 1.4) * SS, (syp + r) * SS], fill=c)
    # Grass tufts on the bank
    for gx in np.linspace(40, 1160, 10):
        if 480 < gx < 820 or 200 < gx < 380:
            continue
        by = float(top[int(gx * SS)]) / SS - 4
        for a in (-0.5, 0, 0.5):
            d.polygon(S([(gx - 10, by), (gx + 10, by), (gx + a * 60, by - 40)]), fill=(104, 132, 70))

    # Goliath: tall, in bronze armor, on the right
    gx, gy, k = 860, 820, 1.0
    def G(pts, col):
        d.polygon([((gx + x * k) * SS, (gy - y * k) * SS) for x, y in pts], fill=col)
    G([(-40, 0), (-14, 0), (-12, 150), (-38, 150)], (120, 84, 60))           # left leg
    G([(14, 0), (40, 0), (38, 150), (12, 150)], (120, 84, 60))              # right leg
    G([(-44, 0), (-10, 0), (-12, 70), (-40, 70)], (196, 146, 72))           # left greave
    G([(10, 0), (44, 0), (40, 70), (12, 70)], (176, 128, 60))               # right greave
    G([(-70, 140), (70, 140), (60, 340), (-60, 340)], (176, 128, 60))       # armor
    G([(-70, 140), (0, 140), (0, 340), (-60, 340)], (148, 104, 52))         # armor shade
    G([(-72, 200), (72, 200), (72, 222), (-72, 222)], (120, 84, 48))        # belt
    G([(-64, 340), (64, 340), (40, 372), (-40, 372)], (196, 146, 72))       # shoulders
    G([(60, 330), (100, 300), (124, 262), (108, 250), (84, 284), (52, 300)], (176, 128, 60))  # spear arm
    d.ellipse([(gx - 34 * k) * SS, (gy - 440 * k) * SS, (gx + 34 * k) * SS, (gy - 368 * k) * SS], fill=(196, 150, 112))
    G([(-38, 410), (-36, 446), (0, 470), (36, 446), (38, 410)], (196, 146, 72))  # helmet
    G([(-4, 470), (4, 470), (2, 500), (-2, 500)], (196, 146, 72))           # crest stem
    G([(-30, 492), (30, 492), (24, 512), (-24, 512)], (168, 56, 48))        # crest
    G([(108, 0), (124, 0), (122, 560), (110, 560)], (110, 76, 52))          # spear shaft
    G([(104, 560), (128, 560), (116, 620)], (196, 196, 204))                # spear head
    # Round shield on his left arm
    d.ellipse([(gx - 160) * SS, (gy - 330) * SS, (gx - 40) * SS, (gy - 170) * SS], fill=(148, 104, 52))
    d.ellipse([(gx - 140) * SS, (gy - 306) * SS, (gx - 60) * SS, (gy - 194) * SS], fill=(196, 146, 72))
    d.ellipse([(gx - 112) * SS, (gy - 266) * SS, (gx - 88) * SS, (gy - 234) * SS], fill=(120, 84, 48))

    # David: small, in the left foreground, swinging his sling
    dx0, dy0, k = 300, 868, 1.0
    def D(pts, col):
        d.polygon([((dx0 + x * k) * SS, (dy0 - y * k) * SS) for x, y in pts], fill=col)
    D([(-26, 0), (-8, 0), (-8, 70), (-24, 70)], (196, 150, 112))            # legs
    D([(8, 0), (26, 0), (24, 70), (8, 70)], (196, 150, 112))
    D([(-30, 0), (-6, 0), (-6, 14), (-30, 14)], (110, 76, 52))              # sandals
    D([(6, 0), (30, 0), (30, 14), (6, 14)], (110, 76, 52))
    D([(-40, 60), (40, 60), (30, 180), (-30, 180)], (96, 132, 168))         # tunic
    D([(-40, 60), (0, 60), (0, 180), (-30, 180)], (74, 106, 142))           # tunic shade
    D([(-36, 120), (36, 120), (34, 134), (-34, 134)], (150, 98, 62))        # belt
    D([(20, 110), (58, 110), (58, 152), (24, 150)], (166, 120, 80))         # shepherd's bag
    D([(-28, 172), (-60, 250), (-46, 256), (-14, 180)], (196, 150, 112))    # raised arm
    D([(28, 172), (60, 120), (48, 112), (16, 164)], (196, 150, 112))        # lower arm
    d.ellipse([(dx0 - 24) * SS, (dy0 - 232) * SS, (dx0 + 24) * SS, (dy0 - 184) * SS], fill=(196, 150, 112))
    D([(-26, 214), (-18, 236), (0, 242), (18, 236), (26, 214), (14, 224), (-14, 224)], (84, 58, 44))  # hair
    # Sling cords and the stone pouch, swung overhead
    d.line(S([(dx0 - 54, dy0 - 252), (dx0 - 110, dy0 - 300)]), fill=(110, 76, 52), width=8 * SS)
    d.line(S([(dx0 - 54, dy0 - 252), (dx0 - 74, dy0 - 316)]), fill=(110, 76, 52), width=8 * SS)
    d.ellipse([(dx0 - 118) * SS, (dy0 - 336) * SS, (dx0 - 66) * SS, (dy0 - 292) * SS], fill=(150, 98, 62))

    return pil.resize((W, H), Image.LANCZOS)


if __name__ == "__main__":
    paint().save(sys.argv[1] if len(sys.argv) > 1 else "david_goliath_source.png")
