"""
Build the home-page portrait: the whole photo as it is (background kept, uncropped, no zoom) in a hand-drawn frame,
with hand-drawn scratch lines traced around the person.
  -> img/me.webp (the photo, 1000px) and the blob + photo + scratches SVG, written into index.html
  1. find the person's exact outline with a hair-aware matting pass (used only to trace the scratches)
     a. isnet (rembg) gives a rough mask of the person
     b. a trimap is built from it: sure-person core, sure-wall, and an "unsure" band that is wide around the
        hair (so loose curls and flyaways are solved strand by strand) and narrow along the shoulders.
        Wall-coloured pixels inside the rough mask (e.g. the wall seen through a glasses lens) are marked unsure too.
     c. closed-form matting (pymatting) solves the real transparency of every unsure pixel
     d. multi-level foreground estimation removes the grey wall colour that bleeds into the hair edges
  2. trace the silhouette and turn it into hand-drawn scratch strokes -> written into index.html
     between <!-- me:start --> and <!-- me:end -->

    python -P tools/make-portrait.py path/to/photo.jpg

Works best on a portrait against a plain, even background.
"""
import os, sys, time
import cv2
import numpy as np
from PIL import Image
from pymatting import estimate_alpha_cf, estimate_foreground_ml
from rembg import new_session, remove

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
t0 = time.time()
photo = Image.open(sys.argv[1]).convert("RGB")
W, H = photo.size
N = W  # the scratch SVG uses the photo's own pixel grid (viewBox 0 0 W H)
img = np.asarray(photo, dtype=np.float64) / 255.0

# a. rough mask
rough = np.asarray(remove(photo, session=new_session("isnet-general-use"), only_mask=True), dtype=np.float64) / 255.0

# b. trimap
def disk(r): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
u = max(1, round(W / 1000))                     # scale radii with the photo size
person = (rough > 0.5).astype(np.uint8)
core = cv2.erode((rough > 0.95).astype(np.uint8), disk(5 * u))
near_narrow = cv2.dilate((rough > 0.05).astype(np.uint8), disk(10 * u))
near_wide = cv2.dilate((rough > 0.02).astype(np.uint8), disk(34 * u))
ys = np.arange(H)[:, None]
# hair zone: from the top of the head down to about the ears
top = int(np.argmax(person.any(1)))
hair_zone = ys < top + 0.36 * H
near = np.where(hair_zone, near_wide, near_narrow)
core = np.where(hair_zone, cv2.erode(core, disk(8 * u)), core)
# the wall colour, sampled where the rough mask is sure it is wall
wall = np.median(img[rough < 0.02], axis=0)
wallish = np.abs(img - wall).sum(2) < 0.13
deep = cv2.erode((rough > 0.95).astype(np.uint8), disk(30 * u)).astype(bool)
trimap = np.zeros((H, W)); trimap[near.astype(bool)] = 0.5; trimap[core.astype(bool)] = 1.0
trimap[wallish & person.astype(bool) & ~deep] = 0.5   # e.g. the lens that sticks out past the face
print(f"trimap: {np.mean(trimap == 0.5) * 100:.1f}% unsure, wall rgb {np.round(wall * 255).astype(int)}")

# c. solve transparency, d. clean the colours
alpha = estimate_alpha_cf(img, trimap)
# e. wall check: rebuild the empty wall behind the person (inpaint), then fade out every unsure pixel that
#    looks just like that wall. This clears grey patches left between curls and the wall seen through glasses.
q = 4
hide = cv2.dilate((rough > 0.02).astype(np.uint8), disk(40 * u))
small = cv2.resize((img * 255).astype(np.uint8), (W // q, H // q), interpolation=cv2.INTER_AREA)
plate = cv2.inpaint(small, cv2.resize(hide, (W // q, H // q), interpolation=cv2.INTER_NEAREST), 12, cv2.INPAINT_TELEA)
plate = cv2.GaussianBlur(cv2.resize(plate, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 6).astype(np.float64)
diff = np.linalg.norm(cv2.GaussianBlur(img * 255, (0, 0), 1.2) - plate, axis=2)
gate = np.clip((diff - 7) / 15, 0, 1)
unsure = trimap == 0.5
alpha[unsure] *= gate[unsure]
# inside glass (wall-coloured areas within the person), judge on a smoother image so the lens is clear, not speckled
glass = cv2.dilate((wallish & person.astype(bool) & ~deep).astype(np.uint8), disk(3 * u)).astype(bool)
diff_s = np.linalg.norm(cv2.GaussianBlur(img * 255, (0, 0), 3.5) - plate, axis=2)
alpha[glass] *= np.clip((diff_s[glass] - 12) / 14, 0, 1)
alpha[alpha < 0.03] = 0
fg = estimate_foreground_ml(img, alpha)
rgba = np.dstack([np.clip(fg, 0, 1), np.clip(alpha, 0, 1)])
photo.resize((1000, 1000 * H // W), Image.LANCZOS).save(os.path.join(SITE, "img", "me.webp"), "WEBP", quality=86, method=6)
if "--cutout" in sys.argv:  # optional: also keep the transparent cutout
    Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA").save(os.path.join(SITE, "img", "me-cutout.webp"), "WEBP", quality=88)
print(f"matting done in {time.time() - t0:.0f}s")

alpha8 = (alpha * 255).astype(np.uint8)
mask = (alpha8 > 110).astype(np.uint8) * 255
mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))   # outline ignores single stray hairs
rng = np.random.default_rng(7)


def outline(offset):
    """silhouette contour pushed `offset` px outward, as a list of runs that skip the photo's cut edges"""
    m = cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * offset + 1,) * 2)) if offset else mask
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)[:, 0, :].astype(float)
    # smooth, then keep every 6th point
    k = 9
    c = np.array([c[np.arange(i - k, i + k + 1) % len(c)].mean(0) for i in range(len(c))])[::6]
    keep = (c[:, 1] < H - 30) & (c[:, 0] > 14) & (c[:, 0] < W - 14)  # skip the photo's own edges
    runs, cur = [], []
    for p, ok in zip(c, keep):
        if ok: cur.append(p)
        elif cur: runs.append(cur); cur = []
    if cur: runs.append(cur)
    return [np.array(r) for r in runs if len(r) > 6]


def to_path(pts, jitter=0.0):
    """Catmull-Rom through the points -> cubic Bézier path, with a little hand wobble"""
    pts = pts + rng.normal(0, jitter, pts.shape) if jitter else pts
    d = f"M {pts[0][0]:.1f} {pts[0][1]:.1f}"
    for i in range(len(pts) - 1):
        p0, p1, p2 = pts[max(i - 1, 0)], pts[i], pts[i + 1]
        p3 = pts[min(i + 2, len(pts) - 1)]
        c1, c2 = p1 + (p2 - p0) / 6, p2 - (p3 - p1) / 6
        d += f" C {c1[0]:.1f} {c1[1]:.1f}, {c2[0]:.1f} {c2[1]:.1f}, {p2[0]:.1f} {p2[1]:.1f}"
    return d


inner = max(outline(16), key=len)
outer = max(outline(44), key=len)

# the inner line is drawn as a few separate strokes with gaps, like quick pen marks
strokes, n, i = [], len(inner), 0
while i < n - 8:
    L = int(rng.integers(n // 6, n // 3))
    strokes.append(inner[i:min(i + L, n)])
    i += L + int(rng.integers(3, 8))

# little hatch "scratches" sticking out of the outer line at a few spots
hatches = []
for t in (0.12, 0.3, 0.5, 0.72, 0.9):
    j = int(t * (len(outer) - 1))
    p = outer[j]; tan = outer[min(j + 2, len(outer) - 1)] - outer[max(j - 2, 0)]
    tan /= (np.linalg.norm(tan) + 1e-6); nrm = np.array([tan[1], -tan[0]])
    if np.dot(nrm, p - np.array([W / 2, H * 0.45])) < 0: nrm = -nrm   # point away from the body
    for s in (-1, 0, 1):
        a = p + tan * s * 16 + nrm * 10
        b = a + nrm * 34 + tan * 8
        hatches.append(f"M {a[0]:.1f} {a[1]:.1f} L {b[0]:.1f} {b[1]:.1f}")

paths = [f'<path class="sc-in" pathLength="1" style="--i:{k}" d="{to_path(s, 1.2)}"/>' for k, s in enumerate(strokes)]
paths.append(f'<path class="sc-out" pathLength="1" d="{to_path(outer, 1.6)}"/>')
paths += [f'<path class="sc-hatch" pathLength="1" style="--i:{k}" d="{h}"/>' for k, h in enumerate(hatches)]

# The photo is shown whole: its own square, its own background, nothing cropped, scaled unevenly or moved.
# A hand-drawn ink frame is sketched around it (viewBox 0 0 400 400).
SZ = 316                     # photo square, centred in the 400 box
X0 = Y0 = (400 - SZ) / 2
RX = 14                      # tiny rounding, only the very tips of the corners
FRAME = ("M 20 10 C 120 6 280 9 384 12 C 392 13 391 20 390 30 C 388 140 392 260 389 378 "
         "C 389 388 382 390 372 390 C 260 393 130 389 26 391 C 14 391 10 386 10 374 "
         "C 12 260 8 140 11 24 C 11 14 16 10 28 9")
sc = SZ / W
block = f"""<!-- me:start -->
          <svg class="blob" viewBox="0 0 400 400" role="img" aria-label="Hussein Bassiouni">
            <defs><clipPath id="me-frame"><rect x="{X0}" y="{Y0}" width="{SZ}" height="{SZ * H / W:.1f}" rx="{RX}"/></clipPath></defs>
            <g clip-path="url(#me-frame)">
              <image class="me-photo" href="img/me.webp" x="{X0}" y="{Y0}" width="{SZ}" height="{SZ * H / W:.1f}" preserveAspectRatio="xMidYMid meet"/>
              <g class="scratches" transform="translate({X0} {Y0}) scale({sc:.5f})"><g filter="url(#boil-me)">
              {chr(10).join('              ' + p for p in paths).strip()}
              </g></g>
            </g>
            <g transform="translate(200 200) scale({SZ / 356:.4f}) translate(-200 -200)"><g filter="url(#boil-lg)"><path class="blob-line" pathLength="1" d="{FRAME}"/></g></g>
          </svg>
          <!-- me:end -->"""
html_path = os.path.join(SITE, "index.html")
html = open(html_path, encoding="utf-8").read()
a, b = html.index("<!-- me:start -->"), html.index("<!-- me:end -->") + len("<!-- me:end -->")
open(html_path, "w", encoding="utf-8", newline="").write(html[:a] + block + html[b:])
print(f"img/me.webp {os.path.getsize(os.path.join(SITE, 'img', 'me.webp')) // 1024} KB, "
      f"{len(strokes)} pen strokes, 1 outer line, {len(hatches)} scratches")
