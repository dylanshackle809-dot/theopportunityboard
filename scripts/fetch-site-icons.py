"""Second logo pass: take the icon an organization publishes on its own website.

For each domain that still has no logo, read its home page and pick the best
icon it declares (apple-touch icon, web manifest, large favicon, or a roughly
square share image). Saves it as <raw>/<domain>.img for convert-logos.py.

Usage (from the repo root, with the domain list on stdin's file):
    python3 -I scripts/fetch-site-icons.py <raw-dir> <domains-file>
The downloaded files are untrusted data, so each goes into <raw-dir> only.
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from urllib.parse import urljoin

raw, domains_file = sys.argv[1], sys.argv[2]
UA = "Mozilla/5.0 (compatible; OpportunityBoardLogoBot/1.0)"


def curl(url, out=None, max_bytes=4_000_000):
    """Fetch a URL; returns (final_url, text-or-None). Writes bytes to `out` if given."""
    cmd = ["curl", "-sL", "--max-time", "20", "--max-filesize", str(max_bytes), "-A", UA,
           "-w", "\n%{http_code} %{url_effective}", url]
    if out:
        cmd[1:1] = ["-o", out]
    r = subprocess.run(cmd, capture_output=True)
    tail = r.stdout.decode("utf-8", "replace").rsplit("\n", 1)[-1].split(" ", 1)
    if len(tail) != 2 or tail[0] != "200":
        return None, None
    body = r.stdout.decode("utf-8", "replace").rsplit("\n", 1)[0] if not out else ""
    return tail[1].strip(), body


class Icons(HTMLParser):
    def __init__(self):
        super().__init__()
        self.found = []  # (score, href)
        self.manifest = None

    def handle_starttag(self, tag, attrs):
        a = {k: (v or "") for k, v in attrs}
        if tag == "link":
            rel = a.get("rel", "").lower()
            href = a.get("href")
            if not href:
                return
            if "manifest" in rel:
                self.manifest = href
            elif "apple-touch-icon" in rel:
                self.found.append((area(a.get("sizes", "")) or 180 * 180, href))
            elif "icon" in rel and "mask" not in rel:
                self.found.append((area(a.get("sizes", "")) or 32 * 32, href))
        elif tag == "meta":
            prop = (a.get("property") or a.get("name") or "").lower()
            if prop in ("og:image", "twitter:image") and a.get("content"):
                self.found.append((-1, a["content"]))  # judged by its real shape later


def area(sizes):
    m = re.search(r"(\d+)\s*x\s*(\d+)", sizes.lower())
    return int(m[1]) * int(m[2]) if m else 0


def candidates(domain):
    for base in (f"https://{domain}/", f"https://www.{domain}/"):
        final, html = curl(base)
        if html:
            break
    else:
        return []
    p = Icons()
    try:
        p.feed(html[:400_000])
    except Exception:
        pass
    found = [(s, urljoin(final, h)) for s, h in p.found]
    if p.manifest:
        murl, mtxt = curl(urljoin(final, p.manifest))
        try:
            for ic in json.loads(mtxt or "{}").get("icons", []):
                found.append((area(ic.get("sizes", "")) or 192 * 192, urljoin(murl, ic["src"])))
        except Exception:
            pass
    found.append((32 * 32, urljoin(final, "/favicon.ico")))
    # Biggest declared icon first; share images (-1) after real icons.
    return [u for _, u in sorted(found, key=lambda t: (t[0] < 0, -t[0]))]


def usable(path, share_image):
    """Is the file a real raster logo? Share images must be roughly square."""
    try:
        from PIL import Image

        im = Image.open(path)
        if im.format == "ICO":
            im = im.ico.getimage(max(im.ico.sizes()))
        w, h = im.size
        if min(w, h) < 48:
            return False
        if share_image and not (0.8 <= w / h <= 1.25):
            return False
        return True
    except Exception:
        return False


def one(domain):
    dest = os.path.join(raw, f"{domain}.img")
    tried = 0
    for url in candidates(domain):
        if re.search(r"\.svg(\?|$)", url, re.I) or tried >= 5:
            continue  # PIL can't read SVG; only try a few per site
        tried += 1
        share = False  # share images are recognised below by position in the list
        tmp = dest + ".part"
        final, _ = curl(url, out=tmp)
        if final and os.path.exists(tmp) and usable(tmp, share_image=bool(re.search(r"og[-_]|share|social|banner|cover|hero|twitter", url, re.I))):
            os.replace(tmp, dest)
            return domain, url
        if os.path.exists(tmp):
            os.remove(tmp)
    return domain, None


domains = [d.strip() for d in open(domains_file) if d.strip()]
with ThreadPoolExecutor(8) as pool:
    got = [r for r in pool.map(one, domains)]
print(f"site icons: {sum(1 for _, u in got if u)} found of {len(domains)} domains", file=sys.stderr)
