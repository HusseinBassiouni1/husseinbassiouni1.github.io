"""
Make the small WebP copies the site uses for the project grid and the home montage.

    python tools/make-thumbs.py

Reads covers and stills from js/projects.js (needs Node and Pillow) and writes
img/thumbs/<slug>.webp (grid, 1000px), <slug>-reel.webp and <slug>-still.webp (montage, 1600px).
Behance images are downloaded once into tools/.cache/ (ignored by git).
Existing thumbnails are skipped; pass --force to rebuild all of them.
"""
import hashlib, json, os, subprocess, sys, urllib.request
from PIL import Image

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(SITE, "img", "thumbs")
CACHE = os.path.join(SITE, "tools", ".cache")
FORCE = "--force" in sys.argv

js = r"""
const fs = require("fs");
eval(fs.readFileSync("js/projects.js", "utf8").replace(/^const /gm, "var "));
console.log(JSON.stringify(PROJECTS.map((p) => ({
  slug: p.slug, cover: coverUrl(p.cover), still: p.still ? imgUrl(p.still) : null }))));
"""
shots = json.loads(subprocess.run(["node", "-e", js], cwd=SITE, capture_output=True, text=True, check=True).stdout)


def load(src):
    if src.startswith("http"):
        os.makedirs(CACHE, exist_ok=True)
        path = os.path.join(CACHE, hashlib.md5(src.encode()).hexdigest())
        if not os.path.exists(path):
            req = urllib.request.Request(src, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=60) as r, open(path, "wb") as f:
                f.write(r.read())
        return Image.open(path)
    return Image.open(os.path.join(SITE, src))


def save(src, width, name, quality):
    path = os.path.join(OUT, name)
    if os.path.exists(path) and not FORCE:
        return
    im = load(src).convert("RGB")
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(path, "WEBP", quality=quality, method=6)
    print(f"{name:28} {im.width}x{im.height}  {os.path.getsize(path) // 1024} KB")


os.makedirs(OUT, exist_ok=True)
for s in shots:
    save(s["cover"], 1000, f'{s["slug"]}.webp', 80)
    save(s["cover"], 1600, f'{s["slug"]}-reel.webp', 78)
    if s["still"]:
        save(s["still"], 1600, f'{s["slug"]}-still.webp', 78)
print("thumbnails up to date")
