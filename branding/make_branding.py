"""Composes channel art from raw scene renders (see video/art.mjs).
usage: python3 make_branding.py <pfp_raw.png> <banner_raw.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

NAME_A, NAME_B = "POINT OF", "NO RETURN"
TAG = "POV STORIES FROM HISTORY'S MOST DANGEROUS MOMENTS"
RED = (229, 18, 28)
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf"
SANS = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
import glob
for p in []:
    SANS = p; break
SANS = SANS or "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"


def glow_text(base, xy, text, font, fill, glow, radius, anchor="mm", spacing=0):
    layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    draw_spaced(d, xy, text, font, glow, anchor, spacing)
    layer = layer.filter(ImageFilter.GaussianBlur(radius))
    base.alpha_composite(layer)
    d = ImageDraw.Draw(base)
    draw_spaced(d, xy, text, font, fill, anchor, spacing)


def draw_spaced(d, xy, text, font, fill, anchor, spacing):
    if not spacing:
        d.text(xy, text, font=font, fill=fill, anchor=anchor); return
    widths = [d.textlength(c, font=font) for c in text]
    total = sum(widths) + spacing * (len(text) - 1)
    x = xy[0] - total / 2
    for c, w in zip(text, widths):
        d.text((x, xy[1]), c, font=font, fill=fill, anchor="lm"); x += w + spacing


def vignette(img, strength=0.6):
    w, h = img.size
    m = Image.new("L", (w, h), 0); d = ImageDraw.Draw(m)
    d.ellipse((-w * 0.25, -h * 0.25, w * 1.25, h * 1.25), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(min(w, h) // 5))
    dark = Image.new("RGBA", (w, h), (0, 0, 0, int(255 * strength)))
    inv = Image.eval(m, lambda v: 255 - v)
    img.paste(dark, (0, 0), Image.composite(inv, Image.new("L", (w, h), 0), inv))


# ---------------- profile picture (square; platforms crop to a circle)
pfp = Image.open(sys.argv[1]).convert("RGBA").resize((1024, 1024), Image.LANCZOS)
vignette(pfp, 0.55)
# red flare accent, like the alarm flare in the videos
fl = Image.new("RGBA", pfp.size, (0, 0, 0, 0)); d = ImageDraw.Draw(fl)
cx, cy = 300, 250
for r, a in [(150, 40), (90, 90), (45, 170)]:
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 60, 30, a))
fl = fl.filter(ImageFilter.GaussianBlur(40)); pfp.alpha_composite(fl)
d = ImageDraw.Draw(pfp); d.ellipse((cx - 16, cy - 16, cx + 16, cy + 16), fill=(255, 225, 200, 255))
pfp.convert("RGB").save("profile_picture.png")
pfp.convert("RGB").resize((200, 200), Image.LANCZOS).save("profile_picture_preview_200.png")

# ---------------- YouTube banner 2560x1440, text inside the 1546x423 safe area
bn = Image.open(sys.argv[2]).convert("RGBA").resize((2560, 1440), Image.LANCZOS)
band = Image.new("L", bn.size, 0); d = ImageDraw.Draw(band)
d.rectangle((0, 560, 2560, 880), fill=170)
band = band.filter(ImageFilter.GaussianBlur(90))
bn.paste(Image.new("RGBA", bn.size, (3, 6, 16, 255)), (0, 0), band)
f_big = ImageFont.truetype(SERIF, 128)
f_tag = ImageFont.truetype(SANS, 30)
d = ImageDraw.Draw(bn)
wa = d.textlength(NAME_A + "  ", font=f_big); wb = d.textlength(NAME_B, font=f_big)
x0 = 1280 - (wa + wb) / 2
glow_text(bn, (x0 + wa / 2, 690), NAME_A, f_big, (246, 246, 242, 255), (255, 255, 255, 120), 16)
glow_text(bn, (x0 + wa + wb / 2, 690), NAME_B, f_big, RED + (255,), (255, 40, 40, 150), 18)
glow_text(bn, (1280, 800), TAG, f_tag, (255, 255, 255, 215), (0, 0, 0, 200), 6, spacing=7)
bn.convert("RGB").save("youtube_banner.png")
# safe-area check overlay
chk = bn.copy(); d = ImageDraw.Draw(chk)
d.rectangle((1280 - 773, 720 - 211, 1280 + 773, 720 + 211), outline=(0, 255, 0, 255), width=4)
chk.convert("RGB").resize((1280, 720)).save("/tmp/claude-0/s/774739931582/scratchpad/banner_check.png")
print("ok", SANS)
