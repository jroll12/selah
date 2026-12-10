"""Paints the source illustration for Philippians 4:6-7 (a calm lake at dawn with a dove).

Stand-in art, like paint_psalm23.py. The puzzle generator accepts any image.
Usage: python3 paint_phil4.py out.png
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from paint_psalm23 import vgrad, ridge, layer_mask

W, H = 1200, 1000
SS = 2
rng = np.random.default_rng(46)


def paint():
    w, h = W * SS, H * SS
    img = vgrad(h, w, [(0.0, (52, 70, 140)), (0.22, (104, 120, 188)), (0.40, (196, 164, 196)),
                       (0.52, (248, 190, 150)), (0.60, (255, 224, 170)), (1.0, (255, 224, 170))])
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    sx, sy = 0.50 * w, 0.52 * h
    d = np.sqrt((xx - sx) ** 2 + (yy - sy) ** 2)
    glow = np.exp(-(d / (0.22 * w)) ** 2)[..., None]
    img = img * (1 - 0.8 * glow) + np.array([255, 240, 190], np.float32) * 0.8 * glow
    img = np.where((d < 0.06 * w)[..., None], np.array([255, 250, 228], np.float32), img)
    pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))

    def layer(y0, amp, freq, phase, top, bot, bottom=1.0, haze=0.0):
        nonlocal pil
        r = ridge(y0 * h, amp * h, freq, phase, w, 3)
        m = layer_mask([(x, float(r[x])) for x in range(w)] + [(w, bottom * h), (0, bottom * h)], (w, h))
        lay = Image.fromarray(np.clip(vgrad(h, w, [(0, top), (1, bot)]), 0, 255).astype(np.uint8))
        if haze:
            lay = Image.blend(lay, Image.new("RGB", (w, h), (248, 204, 168)), haze)
        pil = Image.composite(lay, pil, m)

    layer(0.58, 0.040, 1.2, 0.6, (122, 112, 172), (176, 152, 178), haze=0.30)
    layer(0.62, 0.034, 1.7, 2.4, (86, 104, 156), (132, 146, 166), haze=0.18)
    layer(0.65, 0.022, 1.4, 4.1, (64, 104, 118), (96, 140, 126), haze=0.05)

    # Lake with a sun path
    lake = vgrad(h, w, [(0.66, (170, 190, 220)), (0.80, (110, 150, 200)), (1.0, (56, 96, 156))])
    path = np.exp(-(((xx - 0.50 * w) / (0.07 * w)) ** 2)) * np.clip((yy / h - 0.67) * 3.0, 0, 1)
    lake += (path * 90)[..., None] * np.array([1.0, 0.9, 0.55], np.float32)
    lake += (np.sin(yy / (9 * SS) + np.sin(xx / (80 * SS)) * 2) * 6)[..., None]
    lm = layer_mask([(0, 0.66 * h), (w, 0.66 * h), (w, h), (0, h)], (w, h))
    pil = Image.composite(Image.fromarray(np.clip(lake, 0, 255).astype(np.uint8)), pil, lm)

    # Near shore with reeds
    layer(0.90, 0.018, 0.8, 5.2, (84, 142, 78), (40, 96, 58))
    d2 = ImageDraw.Draw(pil)
    for x0 in np.linspace(0.02, 0.98, 26):
        if 0.30 < x0 < 0.70:
            continue
        base = 0.99 * h
        hgt = rng.uniform(0.10, 0.20) * h
        x = x0 * w
        d2.line([(x, base), (x + rng.uniform(-18, 18) * SS, base - hgt)], fill=(60, 112, 62), width=7 * SS)
        d2.ellipse([x - 9 * SS, base - hgt - 28 * SS, x + 9 * SS, base - hgt + 14 * SS], fill=(120, 80, 56))

    # Dove in flight above the sun
    cx, cy, s = 0.50 * w, 0.26 * h, 1.0 * SS
    body = (252, 250, 246)
    shade = (214, 216, 232)
    def P(pts, col):
        d2.polygon([(cx + x * s, cy + y * s) for x, y in pts], fill=col)
    P([(-170, -60), (-120, -120), (-50, -90), (-10, -20), (-20, 12), (-110, -10)], shade)       # far wing
    P([(170, -70), (120, -140), (50, -110), (10, -30), (20, 12), (110, -16)], body)             # near wing
    P([(-70, 10), (60, 0), (110, 30), (60, 50), (-40, 50)], body)                  # body
    P([(-70, 12), (-150, 60), (-130, 36), (-160, 40), (-60, 36)], shade)           # tail
    d2.ellipse([cx + 92 * s, cy + 6 * s, cx + 138 * s, cy + 48 * s], fill=body)    # head
    P([(134, 24), (160, 32), (134, 38)], (232, 170, 90))                           # beak
    d2.ellipse([cx + 118 * s, cy + 18 * s, cx + 126 * s, cy + 26 * s], fill=(50, 50, 70))
    # olive sprig
    d2.line([(cx + 150 * s, cy + 34 * s), (cx + 215 * s, cy + 70 * s)], fill=(96, 130, 70), width=5 * SS)
    for ox, oy in [(170, 40), (188, 52), (204, 62), (176, 62), (194, 74)]:
        d2.ellipse([cx + (ox - 10) * s, cy + (oy - 6) * s, cx + (ox + 10) * s, cy + (oy + 6) * s], fill=(120, 160, 84))

    return pil.resize((W, H), Image.LANCZOS)


if __name__ == "__main__":
    paint().save(sys.argv[1] if len(sys.argv) > 1 else "phil4_source.png")
