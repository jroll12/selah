"""Paints the source illustration for Psalm 23 as a raster (PNG).

This is a stand-in for commissioned or AI-generated art. The puzzle generator
(make_puzzle.py) accepts ANY image, so real artwork can replace this file's output.

Usage: python3 paint_psalm23.py out.png
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1200, 1000
SS = 2  # supersample for smooth edges
rng = np.random.default_rng(23)


def lerp(a, b, t):
    return a + (b - a) * t


def vgrad(h, w, stops):
    """Vertical gradient from list of (pos 0..1, (r,g,b))."""
    ys = np.linspace(0, 1, h)[:, None]
    out = np.zeros((h, w, 3), np.float32)
    for i in range(len(stops) - 1):
        p0, c0 = stops[i]
        p1, c1 = stops[i + 1]
        m = (ys >= p0) & (ys <= p1)
        t = np.clip((ys - p0) / max(p1 - p0, 1e-6), 0, 1)
        for k in range(3):
            out[:, :, k] += np.where(m, lerp(c0[k], c1[k], t), 0)[:, :].repeat(w, 1)
    return out


def layer_mask(poly, size):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    return m


def ridge(y0, amp, freq, phase, w, octaves=3):
    xs = np.linspace(0, 1, w)
    y = np.full(w, y0, np.float32)
    for o in range(octaves):
        y += amp / (2 ** o) * np.sin(2 * np.pi * (freq * (2 ** o)) * xs + phase + o * 1.7)
    return y


def paint():
    w, h = W * SS, H * SS
    img = np.zeros((h, w, 3), np.float32)

    # Sky: deep dawn blue to gold at the horizon
    sky = vgrad(h, w, [
        (0.00, (38, 52, 112)), (0.18, (74, 96, 170)), (0.34, (150, 150, 200)),
        (0.46, (236, 170, 150)), (0.54, (252, 206, 130)), (0.60, (255, 226, 160)),
    ])
    img[:] = sky

    # Sun glow
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    sx, sy = 0.68 * w, 0.50 * h
    d = np.sqrt((xx - sx) ** 2 + (yy - sy) ** 2)
    glow = np.exp(-(d / (0.20 * w)) ** 2)[..., None]
    img = img * (1 - 0.85 * glow) + np.array([255, 236, 170], np.float32) * 0.85 * glow
    core = (d < 0.045 * w)[..., None]
    img = np.where(core, np.array([255, 250, 225], np.float32), img)

    # Light rays
    ang = np.arctan2(yy - sy, xx - sx)
    rays = (np.sin(ang * 14) * 0.5 + 0.5) ** 6
    fade = np.exp(-d / (0.55 * w))
    img += (rays * fade * 26)[..., None] * np.array([1.0, 0.9, 0.6], np.float32)

    # Clouds (soft ellipses)
    cl = Image.new("L", (w, h), 0)
    cd = ImageDraw.Draw(cl)
    for cx, cy, rx, ry in [(0.16, 0.14, 0.14, 0.035), (0.26, 0.19, 0.12, 0.028), (0.52, 0.10, 0.16, 0.03),
                           (0.86, 0.16, 0.12, 0.03), (0.40, 0.30, 0.11, 0.022), (0.08, 0.31, 0.10, 0.02)]:
        for k in range(5):
            ox = rng.uniform(-0.5, 0.5) * rx
            cd.ellipse([(cx + ox - rx * rng.uniform(.5, 1)) * w, (cy - ry * rng.uniform(.6, 1.2)) * h,
                        (cx + ox + rx * rng.uniform(.5, 1)) * w, (cy + ry * rng.uniform(.6, 1.2)) * h], fill=200)
    cl = np.asarray(cl.filter(ImageFilter.GaussianBlur(18 * SS)), np.float32)[..., None] / 255.0
    cloud_col = np.array([255, 214, 190], np.float32)
    img = img * (1 - 0.7 * cl) + cloud_col * 0.7 * cl

    pil = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))

    def draw_layer(y0, amp, freq, phase, top_col, bot_col, bottom=1.0, octaves=3, haze=0.0):
        nonlocal pil
        r = ridge(y0 * h, amp * h, freq, phase, w, octaves)
        poly = [(x, float(r[x])) for x in range(w)] + [(w, bottom * h), (0, bottom * h)]
        m = layer_mask(poly, (w, h))
        g = vgrad(h, w, [(0, top_col), (1, bot_col)])
        layer = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))
        if haze:
            layer = Image.blend(layer, Image.new("RGB", (w, h), (246, 200, 160)), haze)
        pil = Image.composite(layer, pil, m)
        return r

    # Distant ridges with atmospheric haze
    draw_layer(0.56, 0.040, 1.3, 0.4, (118, 112, 168), (170, 150, 176), haze=0.28)
    draw_layer(0.60, 0.034, 1.9, 2.1, (92, 108, 150), (140, 150, 160), haze=0.20)
    draw_layer(0.64, 0.030, 1.5, 4.0, (78, 126, 120), (120, 158, 120), haze=0.10)

    # Middle meadow hills
    draw_layer(0.69, 0.030, 1.1, 0.8, (94, 156, 96), (150, 190, 100))
    r_front = draw_layer(0.76, 0.028, 0.9, 3.2, (112, 176, 90), (186, 204, 98))

    # River (quiet waters) winding down the right
    rv = Image.new("L", (w, h), 0)
    rd = ImageDraw.Draw(rv)
    pts_l, pts_r = [], []
    for i in range(0, 101):
        t = i / 100
        yy_ = (0.70 + 0.30 * t) * h
        cx_ = (0.80 - 0.40 * t + 0.06 * np.sin(t * 6.0)) * w
        wd = (0.004 + 0.22 * t ** 1.6) * w
        pts_l.append((cx_ - wd, yy_))
        pts_r.append((cx_ + wd, yy_))
    rd.polygon(pts_l + pts_r[::-1], fill=255)
    rv_m = rv.filter(ImageFilter.GaussianBlur(1.2 * SS))
    wat = vgrad(h, w, [(0.68, (150, 190, 215)), (0.82, (96, 160, 200)), (1.0, (46, 112, 160))])
    # sun reflection streak
    refl = np.exp(-(((xx - 0.60 * w) / (0.09 * w)) ** 2)) * np.clip((yy / h - 0.72) * 2.0, 0, 1)
    wat += (refl * 70)[..., None] * np.array([1.0, 0.9, 0.55], np.float32)
    # ripples
    wat += (np.sin(yy / (7 * SS) + np.sin(xx / (60 * SS)) * 2) * 7)[..., None]
    pil = Image.composite(Image.fromarray(np.clip(wat, 0, 255).astype(np.uint8)), pil, rv_m)

    # Foreground meadow band with flowers
    draw_layer(0.86, 0.020, 0.7, 5.0, (92, 160, 70), (46, 112, 56), octaves=2)
    pd = ImageDraw.Draw(pil)
    for _ in range(70):
        fx, fy = rng.uniform(0, w), rng.uniform(0.86, 0.995) * h
        # skip flowers over the river
        if rv_m.getpixel((int(fx), int(min(fy, h - 1)))) > 40:
            continue
        r = rng.uniform(9.0, 14.0) * SS * (0.7 + (fy / h - 0.86) * 4.0)
        col = [(255, 238, 120), (255, 150, 160), (250, 250, 240), (196, 160, 235)][rng.integers(0, 4)]
        pd.ellipse([fx - r, fy - r, fx + r, fy + r], fill=col)

    # Cypress trees on the left horizon
    def cypress(cx, base, hgt, wid, col_a, col_b):
        poly = [(cx, base - hgt), (cx + wid * 0.55, base - hgt * 0.55), (cx + wid, base), (cx - wid, base),
                (cx - wid * 0.55, base - hgt * 0.55)]
        m = layer_mask(poly, (w, h)).filter(ImageFilter.GaussianBlur(1.5 * SS))
        g = vgrad(h, w, [(0, col_a), (1, col_b)])
        return m, Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))

    for cx, base, hg, wd in [(0.09, 0.78, 0.20, 0.022), (0.145, 0.775, 0.15, 0.018), (0.04, 0.80, 0.13, 0.016),
                             (0.20, 0.76, 0.10, 0.013)]:
        m, g = cypress(cx * w, base * h, hg * h, wd * w, (22, 70, 60), (40, 100, 70))
        pil = Image.composite(g, pil, m)

    # Olive tree (mid-left)
    pd = ImageDraw.Draw(pil)
    tx, ty = 0.30 * w, 0.80 * h
    pd.polygon([(tx - 9 * SS, ty), (tx + 9 * SS, ty), (tx + 4 * SS, ty - 90 * SS), (tx - 4 * SS, ty - 90 * SS)], fill=(88, 64, 48))
    for dx, dy, r, c in [(-40, -120, 56, (74, 130, 84)), (30, -128, 62, (90, 146, 92)), (-6, -150, 58, (110, 166, 104)),
                         (58, -104, 40, (84, 138, 88)), (-62, -100, 38, (70, 124, 82))]:
        pd.ellipse([tx + (dx - r) * SS, ty + (dy - r) * SS, tx + (dx + r) * SS, ty + (dy + r) * SS], fill=c)

    # Sheep
    def sheep(cx, cy, s, face_left=True):
        d = ImageDraw.Draw(pil)
        body = (244, 240, 230)
        shade = (214, 208, 200)
        # legs
        for lx in (-0.55, -0.25, 0.25, 0.55):
            d.rectangle([cx + lx * s - 0.05 * s, cy + 0.2 * s, cx + lx * s + 0.05 * s, cy + 0.62 * s], fill=(58, 48, 44))
        # wool lumps
        for ox, oy, rr in [(-.50, 0, .38), (-.15, -.12, .42), (.25, -.10, .42), (.55, .02, .36), (0, .12, .44), (-.30, .12, .36), (.35, .14, .36)]:
            d.ellipse([cx + (ox - rr) * s, cy + (oy - rr) * s, cx + (ox + rr) * s, cy + (oy + rr) * s], fill=body)
        d.ellipse([cx - .55 * s, cy + .02 * s, cx + .5 * s, cy + .46 * s], fill=shade)
        for ox, oy, rr in [(-.30, -.05, .26), (.1, -.1, .28), (.4, .0, .22)]:
            d.ellipse([cx + (ox - rr) * s, cy + (oy - rr) * s, cx + (ox + rr) * s, cy + (oy + rr) * s], fill=body)
        fx = -1 if face_left else 1
        hx = cx + fx * 0.78 * s
        d.ellipse([hx - .22 * s, cy - .12 * s, hx + .22 * s, cy + .32 * s], fill=(62, 52, 50))
        d.ellipse([hx - .06 * s + fx * .08 * s, cy - .02 * s, hx + .02 * s + fx * .08 * s, cy + .06 * s], fill=(255, 255, 255))
        d.ellipse([hx - .30 * s, cy - .02 * s, hx - .12 * s, cy + .10 * s], fill=(62, 52, 50)) if fx < 0 else None

    for cx, cy, s, fl in [(0.20, 0.915, 62, False), (0.33, 0.945, 74, True), (0.44, 0.905, 56, True),
                          (0.095, 0.955, 80, False), (0.545, 0.865, 40, True), (0.26, 0.865, 40, False)]:
        sheep(cx * w, cy * h, s * SS, fl)

    # Shepherd: robe, head, headcloth, staff
    d = ImageDraw.Draw(pil)
    sx0, sy0 = 0.60 * w, 0.88 * h
    robe = [(sx0 - 40 * SS, sy0), (sx0 + 40 * SS, sy0), (sx0 + 26 * SS, sy0 - 120 * SS), (sx0 + 12 * SS, sy0 - 150 * SS),
            (sx0 - 12 * SS, sy0 - 150 * SS), (sx0 - 26 * SS, sy0 - 120 * SS)]
    d.polygon(robe, fill=(168, 60, 70))
    d.polygon([(sx0 - 40 * SS, sy0), (sx0 - 12 * SS, sy0), (sx0 - 18 * SS, sy0 - 118 * SS), (sx0 - 26 * SS, sy0 - 120 * SS)], fill=(132, 40, 56))
    d.polygon([(sx0 - 26 * SS, sy0 - 118 * SS), (sx0 + 26 * SS, sy0 - 118 * SS), (sx0 + 20 * SS, sy0 - 102 * SS), (sx0 - 20 * SS, sy0 - 102 * SS)], fill=(236, 190, 90))
    d.ellipse([sx0 - 17 * SS, sy0 - 196 * SS, sx0 + 17 * SS, sy0 - 156 * SS], fill=(214, 160, 120))
    d.polygon([(sx0 - 22 * SS, sy0 - 184 * SS), (sx0, sy0 - 214 * SS), (sx0 + 22 * SS, sy0 - 184 * SS), (sx0 + 24 * SS, sy0 - 150 * SS), (sx0 - 24 * SS, sy0 - 150 * SS)], fill=(240, 232, 216))
    d.ellipse([sx0 - 13 * SS, sy0 - 190 * SS, sx0 + 13 * SS, sy0 - 158 * SS], fill=(214, 160, 120))
    d.line([(sx0 + 58 * SS, sy0 + 6 * SS), (sx0 + 52 * SS, sy0 - 220 * SS)], fill=(110, 76, 48), width=11 * SS)
    d.arc([sx0 + 30 * SS, sy0 - 250 * SS, sx0 + 62 * SS, sy0 - 206 * SS], 180, 360, fill=(110, 76, 48), width=11 * SS)
    d.line([(sx0 + 26 * SS, sy0 - 112 * SS), (sx0 + 54 * SS, sy0 - 130 * SS)], fill=(168, 60, 70), width=9 * SS)

    out = pil.resize((W, H), Image.LANCZOS)
    return out


if __name__ == "__main__":
    paint().save(sys.argv[1] if len(sys.argv) > 1 else "psalm23_source.png")
