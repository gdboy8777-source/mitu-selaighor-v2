#!/usr/bin/env python3
"""Bulbul-Islam style finals: normalize AI bases to 1280x720, fix #10 cows
(composite proper side-view cows from #01), overlay bold Bengali headlines.
Bases: thumbnails/bulbul_v2/base/*.jpg  ->  thumbnails/bulbul_v2/final/*.jpg
"""
from PIL import Image, ImageDraw, ImageFont
import os

FONT = "scripts/fonts/HindSiliguri-Bold.ttf"
BASE = "thumbnails/bulbul_v2/base"
OUT = "thumbnails/bulbul_v2/final"
W, H = 1280, 720
os.makedirs(OUT, exist_ok=True)

YELLOW = (255, 205, 0)
WHITE = (255, 255, 255)
RED = (232, 31, 38)
NAVY = (27, 27, 107)
LBLUE = (168, 220, 255)
GREEN = (124, 252, 154)
ORANGE = (255, 122, 61)


def normalize(im: Image.Image) -> Image.Image:
    """Crop near-white top band (AI artifact), center-crop to 16:9, resize."""
    w, h = im.size
    px = im.convert("RGB")
    top = 0
    for y in range(h):
        row = px.crop((0, y, w, y + 1)).resize((64, 1))
        vals = list(row.getdata())
        if all(r > 242 and g > 242 and b > 242 for r, g, b in vals):
            top = y + 1
        else:
            break
    if top:
        im = im.crop((0, top, w, h))
    w, h = im.size
    target = 16 / 9
    if w / h > target:  # too wide -> crop sides
        nw = int(h * target)
        x = (w - nw) // 2
        im = im.crop((x, 0, x + nw, h))
    else:  # too tall -> crop top/bottom
        nh = int(w / target)
        y = (h - nh) // 2
        im = im.crop((0, y, w, y + nh))
    return im.resize((W, H), Image.LANCZOS)


def extract_cow() -> Image.Image:
    """One proper side-view cow from base #01 right panel, green keyed out."""
    im = Image.open(f"{BASE}/01_khali_glass_bonam_12_gavi.jpg").convert("RGB")
    # bottom-left cow of right panel (side profile, head to the right)
    cow = im.crop((700, 382, 918, 578)).copy()
    cow.load()
    alpha = Image.new("L", cow.size, 255)
    ap = alpha.load()
    cp = cow.load()
    for yy in range(cow.height):
        for xx in range(cow.width):
            r, g, b = cp[xx, yy]
            if g > 120 and g > r + 35 and g > b + 35:  # grass green -> transparent
                ap[xx, yy] = 0
    cow.putalpha(alpha)
    bbox = alpha.getbbox()
    return cow.crop(bbox) if bbox else cow


def fix_ten(im: Image.Image) -> Image.Image:
    """#10: keep faces+sun top, rebuild field with 12 side-view cows."""
    im = im.copy()
    draw = ImageDraw.Draw(im, "RGBA")
    horizon = 545
    # new field below horizon (vertical green gradient)
    for y in range(horizon, H):
        t = (y - horizon) / (H - horizon)
        c = (int(102 + (61 - 102) * t), int(201 + (163 - 201) * t), int(63 + (39 - 63) * t))
        draw.line([(0, y), (W, y)], fill=c)
    cow = extract_cow()
    rows = [(556, 196, 6), (648, 232, 6)]  # (top y, cow width, count)
    for ri, (top, cw_, n) in enumerate(rows):
        ch = int(cow.height * cw_ / cow.width)
        small = cow.resize((cw_, ch), Image.LANCZOS)
        for i in range(n):
            x = int(18 + i * (W - 36 - cw_) / (n - 1)) if n > 1 else 20
            flip = (i + ri) % 3 == 2
            c = small.transpose(Image.FLIP_LEFT_RIGHT) if flip else small
            # soft shadow
            sh = Image.new("RGBA", (cw_, 22), (0, 0, 0, 0))
            sd = ImageDraw.Draw(sh)
            sd.ellipse([8, 4, cw_ - 8, 20], fill=(0, 60, 0, 90))
            im.paste(sh, (x, top + ch - 12), sh)
            im.paste(c, (x, top), c)
    return im


def fit_font(text, size, max_w):
    while size > 24:
        f = ImageFont.truetype(FONT, size)
        if f.getbbox(text)[2] <= max_w:
            return f
        size -= 4
    return ImageFont.truetype(FONT, size)


def overlay(im, lines):
    """lines: (text, x, y_top, size, color, align) align in l/c/r"""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    anchor = {"l": "la", "c": "ma", "r": "ra"}
    for text, x, y, size, color, align in lines:
        max_w = {"l": W - x - 24, "c": W - 120, "r": x - 24}[align]
        f = fit_font(text, size, max_w)
        sw = max(6, size // 9)
        # drop shadow
        d.text((x + 5, y + 6), text, font=f, anchor=anchor[align],
               stroke_width=sw, stroke_fill=(0, 0, 0, 170), fill=(0, 0, 0, 170))
        d.text((x, y), text, font=f, anchor=anchor[align],
               stroke_width=sw, stroke_fill=(18, 8, 8), fill=color)
    return Image.alpha_composite(im.convert("RGBA"), layer).convert("RGB")


SPECS = [
    ("01_khali_glass_bonam_12_gavi.jpg", [
        ("খালি গ্লাস", 28, 26, 76, LBLUE, "l"),
        ("১২টা গাভী!", 1252, 26, 76, RED, "r"),
    ]),
    ("02_ek_glass_dudh.jpg", [
        ("এক গ্লাস দুধ?", 640, 22, 104, YELLOW, "c"),
    ]),
    ("03_dudh_shudhu_rafir.jpg", [
        ("দুধ শুধু", 905, 34, 84, WHITE, "c"),
        ("রাফির জন্য?", 905, 128, 84, YELLOW, "c"),
    ]),
    ("04_machine_theke_shuru.jpg", [
        ("মেশিন থেকেই", 36, 30, 96, RED, "l"),
        ("শুরু!", 36, 138, 104, WHITE, "l"),
    ]),
    ("05_koutar_175_taka.jpg", [
        ("১৭৫ টাকার", 36, 36, 110, YELLOW, "l"),
        ("কৌটা!", 36, 162, 122, GREEN, "l"),
    ]),
    ("06_gavi_kinte_chai.jpg", [
        ("গাভী কিনতে", 1244, 30, 96, RED, "r"),
        ("চাই!", 1244, 140, 116, NAVY, "r"),
    ]),
    ("07_abhab_bonam_safollo.jpg", [
        ("অভাব", 36, 34, 118, LBLUE, "l"),
        ("বনাম সাফল্য", 1244, 592, 102, YELLOW, "r"),
    ]),
    ("08_mitu_selaighor_dokan.jpg", [
        ("মিতু সেলাইঘর", 688, 272, 96, WHITE, "c"),
    ]),
    ("09_meyer_jonno_ek_glass.jpg", [
        ("মেয়ের জন্য", 640, 30, 88, WHITE, "c"),
        ("এক গ্লাস", 640, 128, 100, YELLOW, "c"),
    ]),
    ("10_aj_barota_gavi.jpg", [
        ("আজ বারোটা গাভী", 640, 28, 88, WHITE, "c"),
    ]),
]

for name, lines in SPECS:
    im = normalize(Image.open(f"{BASE}/{name}"))
    if name.startswith("10_"):
        im = fix_ten(im)
    im = overlay(im, lines)
    im.save(f"{OUT}/{name}", quality=90)
    print("ok", name, im.size)

# contact sheet 2 cols x 5 rows with numbers
files = [s[0] for s in SPECS]
tw, th = 640, 360
sheet = Image.new("RGB", (2 * tw, 5 * th), "white")
for i, name in enumerate(files):
    t = Image.open(f"{OUT}/{name}").resize((tw, th))
    sheet.paste(t, ((i % 2) * tw, (i // 2) * th))
sheet.save("thumbnails/bulbul_v2/contact_sheet.jpg", quality=88)
print("contact sheet saved")
