"""Render the "gradient play" brand mark and banners with Pillow.

Usage: python make_brand.py <repo root>
"""
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = sys.argv[1]
SS = 8  # supersampling

STOPS = [(0.0, (0x5B, 0x5B, 0xFF)), (0.55, (0xC6, 0x4B, 0xFF)), (1.0, (0xFF, 0x6A, 0x7A))]


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def gradient_color(t):
    t = max(0.0, min(1.0, t))
    for (t0, c0), (t1, c1) in zip(STOPS, STOPS[1:]):
        if t <= t1:
            return lerp(c0, c1, (t - t0) / (t1 - t0))
    return STOPS[-1][1]


def diagonal_gradient(w, h):
    """135deg gradient: top-left -> bottom-right."""
    small_w, small_h = max(2, w // SS), max(2, h // SS)
    img = Image.new("RGB", (small_w, small_h))
    px = img.load()
    for y in range(small_h):
        for x in range(small_w):
            t = (x / (small_w - 1) + y / (small_h - 1)) / 2
            px[x, y] = gradient_color(t)
    return img.resize((w, h), Image.BICUBIC)


def rounded_triangle(draw, pts, stroke, fill):
    draw.polygon(pts, fill=fill)
    for a, b in zip(pts, pts[1:] + pts[:1]):
        draw.line([a, b], fill=fill, width=round(stroke))
    r = stroke / 2
    for x, y in pts:
        draw.ellipse([x - r, y - r, x + r, y + r], fill=fill)


def mark(size, inset=0.0, highlight=True, play_scale=1.0):
    """The mark on a 128 grid; `inset` is the transparent margin on that grid."""
    S = size * SS
    unit = S / 128
    box = (128 - 2 * inset) * unit
    off = inset * unit
    radius = 28 / 128 * box

    tile = diagonal_gradient(round(box), round(box)).convert("RGBA")
    if highlight:
        glow = Image.new("RGBA", tile.size, (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow)
        cx, cy, r = box * 0.28, box * 0.22, box * 0.55
        gd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, 60))
        glow = glow.filter(ImageFilter.GaussianBlur(box * 0.18))
        tile = Image.alpha_composite(tile, glow)

    # Play triangle on the 128 grid: M53 41 L89 64 L53 87 Z, stroke 12, round joins.
    k = box / 128
    cx, cy = 64, 64
    tri = [(53, 41), (89, 64), (53, 87)]
    tri = [(cx + (x - cx) * play_scale, cy + (y - cy) * play_scale) for x, y in tri]
    pts = [(x * k, y * k) for x, y in tri]
    shadow = Image.new("RGBA", tile.size, (0, 0, 0, 0))
    rounded_triangle(ImageDraw.Draw(shadow), [(x, y + box * 0.02) for x, y in pts], 12 * k * play_scale, (40, 0, 80, 70))
    if highlight:
        tile = Image.alpha_composite(tile, shadow.filter(ImageFilter.GaussianBlur(box * 0.03)))
    rounded_triangle(ImageDraw.Draw(tile), pts, 12 * k * play_scale, (255, 255, 255, 255))

    mask = Image.new("L", tile.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, tile.size[0] - 1, tile.size[1] - 1], radius=radius, fill=255)
    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    out.paste(tile, (round(off), round(off)), mask)
    return out.resize((size, size), Image.LANCZOS)


def save(img, *parts):
    path = os.path.join(ROOT, *parts)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, optimize=True)
    print(path, img.size)


# Toolbar and store icons. Small sizes get a bigger play glyph and no highlight.
save(mark(16, inset=0, highlight=False, play_scale=1.12), "src", "images", "icon-16.png")
save(mark(24, inset=1, highlight=False, play_scale=1.08), "src", "images", "icon-24.png")
save(mark(32, inset=2, highlight=True, play_scale=1.05), "src", "images", "icon-32.png")
# Chrome Web Store: 96x96 art inside 128x128 with transparent padding.
save(mark(128, inset=16, highlight=True), "src", "images", "icon-128.png")
save(mark(512, inset=0, highlight=True), "assets", "brand", "icon-512.png")

FONT_BOLD = "C:/Windows/Fonts/seguisb.ttf"
FONT_REG = "C:/Windows/Fonts/segoeui.ttf"


def banner(w, h, icon_px, title, subtitle, title_px, sub_px, radius, centered=False):
    S = SS // 2
    W, H = w * S, h * S
    bg = Image.new("RGBA", (W, H), (0x12, 0x13, 0x18, 255))
    # Soft ambient glow behind the mark, the extension's effect in one picture.
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    if centered:
        ix, iy = (W - icon_px * S) // 2, round(H * 0.16)
    else:
        ix, iy = round(H * 0.25), (H - icon_px * S) // 2
    cx, cy = ix + icon_px * S / 2, iy + icon_px * S / 2
    for (dx, dy, color) in [(-0.35, -0.2, (0x5B, 0x5B, 0xFF, 210)), (0.05, 0.1, (0xC6, 0x4B, 0xFF, 190)), (0.4, 0.25, (0xFF, 0x6A, 0x7A, 180))]:
        r = icon_px * S * 0.62
        x, y = cx + dx * icon_px * S, cy + dy * icon_px * S
        gd.ellipse([x - r, y - r, x + r, y + r], fill=color)
    glow = glow.filter(ImageFilter.GaussianBlur(icon_px * S * 0.38))
    bg = Image.alpha_composite(bg, glow)
    icon = mark(icon_px, 0).resize((icon_px * S, icon_px * S), Image.LANCZOS)
    bg.alpha_composite(icon, (ix, iy))

    d = ImageDraw.Draw(bg)
    tf = ImageFont.truetype(FONT_BOLD, title_px * S)
    sf = ImageFont.truetype(FONT_REG, sub_px * S)
    if centered:
        tw = d.textlength(title, font=tf)
        sw = d.textlength(subtitle, font=sf)
        ty = iy + icon_px * S + round(H * 0.07)
        d.text(((W - tw) / 2, ty), title, font=tf, fill=(0xF4, 0xF4, 0xF8))
        d.text(((W - sw) / 2, ty + title_px * S * 1.35), subtitle, font=sf, fill=(0xA4, 0xA6, 0xB4))
    else:
        tx = ix + icon_px * S + round(H * 0.18)
        block = title_px * S * 1.3 + sub_px * S * 1.3
        ty = (H - block) / 2 - title_px * S * 0.12
        d.text((tx, ty), title, font=tf, fill=(0xF4, 0xF4, 0xF8))
        d.text((tx, ty + title_px * S * 1.32), subtitle, font=sf, fill=(0xA4, 0xA6, 0xB4))

    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, W - 1, H - 1], radius=radius * S, fill=255)
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    out.paste(bg, (0, 0), mask)
    return out.resize((w, h), Image.LANCZOS)


save(banner(1280, 320, 160, "Ambient light for YouTube\u2122 + Shorts",
            "Soft light that follows the colors of every video and Short", 50, 26, 28),
     "assets", "brand", "heading.png")
promo = banner(440, 280, 104, "Ambient light", "for YouTube\u2122 videos and Shorts", 30, 16, 0, centered=True)
save(promo.convert("RGB"), "assets", "brand", "promo-440x280.png")
