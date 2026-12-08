"""Trace raster logos into clean flat-colour SVGs with vtracer.
For each logo: crop -> upscale -> remove background -> snap every pixel to the logo's flat colours -> vtracer."""
import os, re
import numpy as np
import vtracer
from PIL import Image, ImageFilter

OUT = "svg"


def kmeans(px, k, iters=20, seed=1):
    rng = np.random.default_rng(seed)
    c = px[rng.choice(len(px), k, replace=False)].astype(float)
    for _ in range(iters):
        lab = np.argmin(((px[:, None, :] - c[None]) ** 2).sum(2), 1)
        for j in range(k):
            if (lab == j).any(): c[j] = px[lab == j].mean(0)
    return c


def trace(name, src, crop, *, bg=None, fg_fn=None, k=3, palette=None, recolor=None, scale=4, rotate=0,
          mask_out=(), speckle=6, keep=None, median=3, binary_ink=None, blur=0):
    im = Image.open(src).convert("RGBA")
    if rotate: im = im.rotate(rotate, resample=Image.BICUBIC, expand=True, fillcolor=(0, 0, 0, 0) if bg is None else tuple(bg) + (255,))
    im = im.crop(crop)
    a = np.array(im).copy()
    for (x0, y0, x1, y1) in mask_out:  # hide unwanted bits (taglines) in crop coords
        a[y0:y1, x0:x1, :3] = bg if bg is not None else 0; a[y0:y1, x0:x1, 3] = 0 if bg is None else 255
    im = Image.fromarray(a).resize((im.width * scale, im.height * scale), Image.LANCZOS)
    if median: im = Image.fromarray(np.dstack([np.array(im.convert("RGB").filter(ImageFilter.MedianFilter(median))), np.array(im)[:, :, 3]]))
    if blur: im = Image.fromarray(np.dstack([np.array(im.convert('RGB').filter(ImageFilter.GaussianBlur(blur))), np.array(im)[:, :, 3]]))
    a = np.array(im).astype(float); rgb = a[:, :, :3]
    # which pixels are logo
    if fg_fn is not None: fg = fg_fn(rgb, a[:, :, 3])
    elif bg is not None: fg = np.abs(rgb - np.array(bg)).sum(2) > 90
    else: fg = a[:, :, 3] > 128
    fg = np.array(Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))) > 128
    px = rgb[fg]
    cols = np.array(palette, float) if palette is not None else kmeans(px[:: max(1, len(px) // 40000)], k)
    lab = np.argmin(((rgb[:, :, None, :] - cols[None, None]) ** 2).sum(3), 2)
    if keep is not None: fg &= np.isin(lab, keep)
    outc = np.array(recolor, float) if recolor is not None else cols
    res = np.zeros((*fg.shape, 4), np.uint8)
    res[:, :, :3] = outc[lab].clip(0, 255).astype(np.uint8); res[:, :, 3] = fg * 255
    tmp = f"tmp_{name}.png"; Image.fromarray(res).save(tmp)
    vtracer.convert_image_to_svg_py(tmp, f"{OUT}/{name}.svg", colormode="color", hierarchical="stacked", mode="spline",
                                    filter_speckle=speckle, color_precision=8, layer_difference=24, corner_threshold=60,
                                    length_threshold=4.0, splice_threshold=45, path_precision=2)
    s = open(f"{OUT}/{name}.svg").read()
    s = re.sub(r'<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>', lambda m: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {m[1]} {m[2]}">', s, 1)
    s = re.sub(r"<\?xml[^>]*>\s*|<!--.*?-->\s*", "", s, flags=re.S)
    open(f"{OUT}/{name}.svg", "w").write(s)
    print(name, "colours", [("#%02x%02x%02x" % tuple(int(v) for v in c)) for c in outc], os.path.getsize(f"{OUT}/{name}.svg") // 1024, "KB")


W = (255, 255, 255)
import sys as _s
if len(_s.argv) == 1:
    # Elbatt: transparent PNG from elbatt.com (yellow duck, black outline, white letters)
    trace("elbatt", "web/elbatt.png", (0, 0, 760, 652), k=3, scale=2, speckle=8)
    # Rawabt: transparent webp from rawabt.sa
    trace("rawabt", "web/rawabt.png", (0, 0, 810, 165), k=3, scale=3)
    # innovaDigits is already an SVG; Kia from Simple Icons (CC0)
    # Mohrek: end card of your video, gear + word (tagline left out)
    trace("mohrek", "src/mohrek.png", (700, 235, 1260, 812), bg=W, k=6, speckle=10)
    # Daad: cream logo on maroon in your ad; recoloured to the brand maroon for the colour version
    trace("daad", "src/daad.png", (1420, 300, 1730, 560), fg_fn=lambda c, a: c.mean(2) > 175, palette=[(236, 226, 214)],
          recolor=[(88, 20, 59)], speckle=14, median=5)
    # The Akma: white mark on black in your edit -> ink on light
    trace("akma", "src/akma.png", (725, 345, 1215, 714), fg_fn=lambda c, a: c.mean(2) > 128, palette=[W], recolor=[(15, 17, 14)], speckle=4)
    # Fkretk: your logo animation's last frame (4K); site colours: blue letters, orange accents (tagline left out)
    trace("fkretk", "src/fkretk.png", (1515, 915, 2320, 1205), fg_fn=lambda c, a: c.max(2) > 140, palette=[W, (240, 130, 40)],
          recolor=[(39, 125, 192), (241, 135, 42)], scale=2, mask_out=[(0, 222, 400, 290)], speckle=8)
    # Trident: Wikimedia Commons wordmark, black letters + red accent, no badge
    trace("trident", "src/Trident_chewgum_logo.png", (0, 0, 513, 344), fg_fn=lambda c, a: (a > 128) & ((c.mean(2) < 90) | ((c[:, :, 0] > 150) & (c[:, :, 1] < 90))),
          palette=[(20, 20, 20), (215, 25, 32)], scale=3)


if __name__ == "__main__":
    import sys
    if "late" in sys.argv:
        # devailo: engraved on the product in your film, turned level (src/dv_rot.png) and cleaned of the grain
        trace("devailo", "src/dv_rot.png", (130, 350, 720, 505), fg_fn=lambda c, a: c.mean(2) < 88, palette=[(20, 18, 16)], scale=4, speckle=160, median=9, blur=5.5)
        # woodiex: header wordmark from the presentation pages in your film
        trace("woodiex", "src/wx_full.png", (318, 538, 540, 600), fg_fn=lambda c, a: c.mean(2) < 128, palette=[(17, 17, 17)], scale=6, speckle=12, blur=2.5)
        # mohrek again with its real flat colours only, lighter file
        trace("mohrek", "src/mohrek.png", (700, 235, 1260, 812), bg=(255, 255, 255), palette=[(211, 52, 54), (232, 182, 36), (69, 177, 84), (89, 124, 176), (56, 56, 56), (255, 255, 255)],
              keep=[0, 1, 2, 3, 4], speckle=16, scale=3)
