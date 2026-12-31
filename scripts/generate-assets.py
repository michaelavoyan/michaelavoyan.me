#!/usr/bin/env python3
"""Generate the site's raster assets from local sources.

Sources (outside the repo):
  ~/Documents/my-logo.png                  brand mark (opaque white background)
  ~/Documents/Me/LinkedIn-BEST.png         portrait (1025x900)

Outputs (under public/):
  assets/logo.png, assets/logo-mark.png, assets/logo-white.png
  favicon.ico, favicon-32.png, apple-touch-icon.png
  assets/portrait-860.webp, assets/portrait-520.webp, assets/portrait-860.jpg

The social card (public/assets/og-image.jpg) is rendered from scripts/og.html by
scripts/make-og.mjs, because it is type-led and needs the real webfonts.

Run: python3 scripts/generate-assets.py
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
ASSETS = PUBLIC / "assets"
DOCS = Path.home() / "Documents"

NAVY = (29, 67, 121)
BLUE = (144, 165, 192)
WHITE = (255, 255, 255)


def unmix_white(img: Image.Image) -> Image.Image:
    """Unmix a white background into alpha, preserving anti-aliasing."""
    img = img.convert("RGB")
    w, h = img.size
    px = img.load()
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    op = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            d_navy = (r - NAVY[0]) ** 2 + (g - NAVY[1]) ** 2 + (b - NAVY[2]) ** 2
            d_blue = (r - BLUE[0]) ** 2 + (g - BLUE[1]) ** 2 + (b - BLUE[2]) ** 2
            brand = NAVY if d_navy <= d_blue else BLUE
            alphas = []
            for c, f in zip((r, g, b), brand):
                alphas.append((255 - c) / (255 - f) if f < 250 else 0.0)
            a = max(0.0, min(1.0, sum(alphas) / 3))
            if a < 0.02:
                a = 0.0
            op[x, y] = (*brand, int(round(a * 255)))
    return out


def trimmed(img: Image.Image) -> Image.Image:
    return img.crop(img.getbbox())


def square(img: Image.Image, size: int, pad: float, bg) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), bg)
    inner = int(size * (1 - 2 * pad))
    ratio = min(inner / img.width, inner / img.height)
    small = img.resize((max(1, int(img.width * ratio)), max(1, int(img.height * ratio))), Image.LANCZOS)
    canvas.alpha_composite(small, ((size - small.width) // 2, (size - small.height) // 2))
    return canvas


def main() -> None:
    ASSETS.mkdir(exist_ok=True)

    # --- Brand mark ---------------------------------------------------------
    logo = trimmed(unmix_white(Image.open(DOCS / "my-logo.png")))
    logo.save(ASSETS / "logo.png")  # full size, used by the OG template

    # Navbar / footer marks: 3x the rendered height (26px, 21px), transparent PNG.
    def at_height(img: Image.Image, height: int) -> Image.Image:
        return img.resize((round(img.width * height / img.height), height), Image.LANCZOS)

    at_height(logo, 78).save(ASSETS / "logo-mark.png", optimize=True)
    white = Image.new("RGBA", logo.size, (*WHITE, 255))
    white.putdata([(WHITE[0], WHITE[1], WHITE[2], p[3]) for p in logo.getdata()])
    at_height(white, 63).save(ASSETS / "logo-white.png", optimize=True)

    fav = square(logo, 512, 0.08, (0, 0, 0, 0))
    fav.resize((32, 32), Image.LANCZOS).save(PUBLIC / "favicon-32.png", optimize=True)
    fav.save(PUBLIC / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    touch = Image.new("RGBA", (180, 180), (*NAVY, 255))
    touch.alpha_composite(square(white, 180, 0.2, (0, 0, 0, 0)))
    touch.save(PUBLIC / "apple-touch-icon.png")

    # --- Portrait: square crop, face centred (shown in a circle) ------------
    src = Image.open(DOCS / "Me" / "LinkedIn-BEST.png").convert("RGB")
    side = src.height  # 900px: face centre sits at x ~= 510
    left = 510 - side // 2
    portrait = src.crop((left, 0, left + side, side))
    portrait.save(ASSETS / "portrait-860.jpg", quality=84, optimize=True, progressive=True)
    portrait.resize((860, 860), Image.LANCZOS).save(ASSETS / "portrait-860.webp", quality=82, method=6)
    portrait.resize((520, 520), Image.LANCZOS).save(ASSETS / "portrait-520.webp", quality=80, method=6)

    for p in sorted([ASSETS / "logo.png", ASSETS / "portrait-860.webp"]):
        print(f"{p.relative_to(ROOT)}: {p.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
