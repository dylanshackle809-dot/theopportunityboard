"""Turns downloaded icons into small square WebP files in public/logos/.

Icons smaller than 32px are dropped: blown up to the card size they look
blurry, and the card's lettered badge looks better than a blurry logo.
Margins are trimmed so every mark fills its badge the same way, and blank
icons are dropped.
"""
import glob, os, sys
from PIL import Image, ImageChops

raw, out, size = sys.argv[1], "public/logos", 96

# Site-builder default icons, not the organization's own logo.
SKIP = {"canuckplace.org", "sandraschmirler.org", "ssp.org", "parks.canada.ca", "whitney.org", "portal.ciee.org.br", "worldphoto.org",
        # Photos, banners, WordPress or builder defaults picked up from site pages.
        "barronprize.org", "dofe.org", "envirothon.org", "africanleadershipacademy.org", "banffcentre.ca", "councilforeconed.org", "gov.nl.ca", "jobs.td.com", "letstalkscience.ca", "mpowerfinancing.com", "ola.org", "tfjm.org", "tigweb.org", "cpamb.ca", "kincanada.ca", "zayedsustainabilityprize.com", "med.muni.cz", "jasna.org", "ypn.poetrysociety.org.uk"}
for path in glob.glob(os.path.join(raw, "*.img")):
    domain = os.path.basename(path)[:-4]
    if domain in SKIP:
        continue
    try:
        im = Image.open(path)
        if im.format == "ICO":
            # .ico files hold several sizes; use the largest.
            im = im.ico.getimage(max(im.ico.sizes()))
        im.load()
        if min(im.size) < 32:
            continue
        im = im.convert("RGBA")
        # Trim margins so the mark fills the badge: transparent or white, or
        # whatever flat colour fills the corners (off-white, light grey).
        flat = Image.new("RGBA", im.size, (255, 255, 255, 255))
        flat.alpha_composite(im)
        rgb = flat.convert("RGB")
        w, h = rgb.size
        corners = [rgb.getpixel(p) for p in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1))]
        bg = max(set(corners), key=corners.count)
        diff = ImageChops.difference(rgb, Image.new("RGB", rgb.size, bg)).convert("L")
        box = diff.point(lambda v: 255 if v > 24 else 0).getbbox()
        if box is None:
            continue  # blank icon
        im = im.crop(box)
        if max(im.size) < 32 or min(im.size) < 8:
            continue  # too small to enlarge without blur, or just a line
        # Scale the mark to fill the badge (up or down), keeping its shape.
        scale = size / max(im.size)
        im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
        # A white mark on a transparent background vanishes on the white badge.
        on_white = Image.new("RGBA", im.size, (255, 255, 255, 255))
        on_white.alpha_composite(im)
        visible = sum(1 for v in on_white.convert("L").getdata() if v < 225)
        if visible < 0.04 * im.width * im.height:
            continue
        canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        canvas.paste(im, ((size - im.width) // 2, (size - im.height) // 2), im)
        canvas.save(os.path.join(out, f"{domain}.webp"), "WEBP", quality=90, method=6)
    except Exception as e:  # a broken download just means no logo
        print(f"skip {domain}: {e}", file=sys.stderr)
