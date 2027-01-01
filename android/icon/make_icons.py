from PIL import Image, ImageDraw, ImageFilter
import os, math

RES = "/tmp/athar/android/res"
SS = 6
CREAM = (242, 230, 205)
CREAM_L = (247, 238, 219)
CREAM_D = (228, 209, 174)
GREEN = (18, 60, 49)
GREEN_D = (8, 32, 27)
GOLD = (198, 164, 100)


def grad(size, c1, c2):
    w, h = size
    img = Image.new("RGB", (1, h))
    d = ImageDraw.Draw(img)
    for i in range(h):
        t = i / (h - 1)
        d.point((0, i), tuple(int(c1[k] + (c2[k] - c1[k]) * t) for k in range(3)))
    return img.resize((w, h), Image.BILINEAR)


def bez(pts, n=140):
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = pts
    out = []
    for i in range(n + 1):
        t = i / n
        u = 1 - t
        out.append((u**3*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t**3*x3,
                    u**3*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t**3*y3))
    return out


# هندسة التصميم في مساحة ٥١٢
L, R, BASE, SHOULDER, APEX = 136, 376, 430, 260, 75
AX = (L + R) / 2
CRESC = (256, 272.5, 84, 72, 25, -18)  # cx, cy, r, inner_r, dx, dy
BAR = (159, 353, 403, 414)             # x0, x1, y0, y1


def draw_design(px, scale=1.0, bg=True, rounded=True, circle=False, pad_ratio=0.0):
    """يرسم أيقونة المحراب. scale بيصغّر المحتوى جوه المساحة (للأدابتيف)."""
    S = px * SS
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    k = S / 512.0

    def P(v):
        return v * k

    if bg:
        img.paste(grad((S, S), CREAM_L, CREAM_D).convert("RGBA"), (0, 0))

    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)

    # تصغير المحتوى حوالين المركز
    cx0 = 256
    cy0 = 256

    def T(x, y):
        return P(cx0 + (x - cx0) * scale), P(cy0 + (y - cy0) * scale)

    left = bez([(L, SHOULDER), (L, APEX + 120), (AX - 26, APEX + 8), (AX, APEX)])
    right = bez([(R, SHOULDER), (R, APEX + 120), (AX + 26, APEX + 8), (AX, APEX)])
    poly = [T(*p) for p in left] + [T(AX, SHOULDER)] + [T(*p) for p in reversed(right)] + \
           [T(R, BASE), T(L, BASE)]
    d.polygon(poly, fill=GREEN + (255,))

    # الهلال جوه القوس
    cx, cy, r, ir, dx, dy = CRESC
    m = Image.new("L", (S, S), 0)
    md = ImageDraw.Draw(m)
    ox, oy = T(cx, cy)
    rr, ri = P(r * scale), P(ir * scale)
    odx, ody = P(dx * scale), P(dy * scale)
    md.ellipse([ox - rr, oy - rr, ox + rr, oy + rr], fill=255)
    md.ellipse([ox + odx - ri, oy + ody - ri, ox + odx + ri, oy + ody + ri], fill=0)
    cream = Image.new("RGBA", (S, S), CREAM + (255,))
    layer.paste(cream, (0, 0), m)

    # الخط الذهبي عند القاعدة
    x0, x1, y0, y1 = BAR
    d.polygon([T(x0, y0), T(x1, y0), T(x1, y1), T(x0, y1)], fill=GOLD + (255,))

    img = Image.alpha_composite(img, layer)

    if circle or rounded:
        mask = Image.new("L", (S, S), 0)
        md = ImageDraw.Draw(mask)
        if circle:
            md.ellipse([0, 0, S - 1, S - 1], fill=255)
        else:
            md.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.235), fill=255)
        out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        out.paste(img, (0, 0), mask)
        img = out

    return img.resize((px, px), Image.LANCZOS)


def stat_icon(px=192):
    S = px * SS
    k = S / 512.0
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    m = Image.new("L", (S, S), 0)
    md = ImageDraw.Draw(m)
    cx, cy, r = 256, 262, 118
    md.ellipse([(cx - r) * k, (cy - r) * k, (cx + r) * k, (cy + r) * k], fill=255)
    ri, dx, dy = 100, 34, -24
    md.ellipse([(cx + dx - ri) * k, (cy + dy - ri) * k, (cx + dx + ri) * k, (cy + dy + ri) * k], fill=0)
    img.paste(Image.new("RGBA", (S, S), (0, 0, 0, 255)), (0, 0), m)
    return img.resize((px, px), Image.LANCZOS)


DENS = [("mdpi", 1), ("hdpi", 1.5), ("xhdpi", 2), ("xxhdpi", 3), ("xxxhdpi", 4)]

made = []
for dpi, mul in DENS:
    px = int(48 * mul)
    p = os.path.join(RES, "mipmap-" + dpi, "ic_launcher.png")
    draw_design(px, 1.0).save(p)
    made.append((p, px))
    p = os.path.join(RES, "mipmap-" + dpi, "ic_launcher_round.png")
    draw_design(px, 1.0, circle=True, rounded=False).save(p)
    made.append((p, px))
    # الأدابتيف: محتوى مصغّر جوه المنطقة الآمنة
    fpx = int(108 * mul)
    p = os.path.join(RES, "drawable-" + dpi, "ic_launcher_foreground.png")
    draw_design(fpx, 0.74, bg=False, rounded=False).save(p)
    made.append((p, fpx))
    p = os.path.join(RES, "drawable-" + dpi, "splash_logo.png")
    draw_design(fpx, 0.72, bg=False, rounded=False).save(p)
    made.append((p, fpx))

stat_icon(192).save(os.path.join(RES, "drawable", "ic_stat.png"))
made.append((os.path.join(RES, "drawable", "ic_stat.png"), 192))

# معاينة تحقق: كل مقاس بحجمه الحقيقي
W, H = 900, 420
chk = Image.new("RGB", (W, H), (233, 231, 226))
d = ImageDraw.Draw(chk)
x, y = 30, 60
for p, px in made:
    if "foreground" in p or "splash" in p:
        continue
    im = Image.open(p).convert("RGBA")
    chk.paste(im, (x, y), im)
    x += px + 22
    if x > W - 220:
        x = 30
        y += 230
chk.save("/downloads/athar-icon-sizes-check.png")

# نسخ الماستر
draw_design(1024, 1.0, rounded=False).save("/downloads/athar-icon-1024.png")
draw_design(512, 1.0, rounded=False).save("/downloads/athar-icon-512.png")
# أيقونة maskable: خلفية كاملة والمحتوى جوه ٨٠٪
mk = Image.new("RGBA", (512 * 2, 512 * 2), CREAM + (255,))
inner = draw_design(512, 0.8, bg=False, rounded=False)
mk.alpha_composite(inner.resize((512 * 2, 512 * 2), Image.LANCZOS))
mk.resize((512, 512), Image.LANCZOS).save("/downloads/athar-icon-maskable-512.png")

print("done", len(made))
