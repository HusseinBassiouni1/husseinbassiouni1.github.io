"""Rebuild a logo's vector paths from an .ai/.pdf page as a clean SVG (no page background, real shapes)."""
import sys, json, pymupdf

def hexc(c):
    return "#%02x%02x%02x" % tuple(round(v * 255) for v in c[:3])

def path_d(items, dx, dy):
    d, cur = [], None
    P = lambda p: f"{p.x - dx:.2f} {p.y - dy:.2f}"
    for it in items:
        op = it[0]
        if op == "l":
            a, b = it[1], it[2]
            if cur is None or abs(cur.x - a.x) > .01 or abs(cur.y - a.y) > .01: d.append("M" + P(a))
            d.append("L" + P(b)); cur = b
        elif op == "c":
            a, c1, c2, b = it[1:5]
            if cur is None or abs(cur.x - a.x) > .01 or abs(cur.y - a.y) > .01: d.append("M" + P(a))
            d.append(f"C{P(c1)} {P(c2)} {P(b)}"); cur = b
        elif op == "re":
            r = it[1]; d.append(f"M{r.x0 - dx:.2f} {r.y0 - dy:.2f}h{r.width:.2f}v{r.height:.2f}h{-r.width:.2f}Z"); cur = None
        elif op == "qu":
            q = it[1]; d.append(f"M{P(q.ul)}L{P(q.ur)}L{P(q.lr)}L{P(q.ll)}Z"); cur = None
    return "".join(d)

def extract(file, page, boxes, skip_light=0.9, offsets=None, pad=2, drop_mask_rects=False):
    """boxes: list of [x0,y0,x1,y1] regions to take; offsets: per-box (dx,dy) to move that region"""
    doc = pymupdf.open(file); pg = doc[page]
    shapes = []
    for dr in pg.get_drawings():
        r = dr["rect"]
        for bi, b in enumerate(boxes):
            B = pymupdf.Rect(b)
            if B.contains(r) or (B & r).get_area() > 0.9 * max(r.get_area(), 1e-6):
                fill = dr.get("fill")
                if fill and min(fill) > skip_light and dr.get("type") == "f": break  # light panels / page bg
                if drop_mask_rects and fill and max(fill) < .02 and len(dr["items"]) == 1 and dr["items"][0][0] == "re": break  # mask rects
                ox, oy = (offsets[bi] if offsets else (0, 0))
                shapes.append((dr, ox, oy, r + (ox, oy, ox, oy)))
                break
    if pg.get_text("text").strip():
        print("note: page has live text:", pg.get_text("text").strip()[:80], file=sys.stderr)
    U = pymupdf.Rect()
    for _, _, _, r in shapes: U |= r
    U = U + (-pad, -pad, pad, pad)
    out = []
    for dr, ox, oy, _ in shapes:
        d = path_d(dr["items"], U.x0 - ox, U.y0 - oy)
        if not d: continue
        attrs = []
        if dr.get("fill") is not None:
            attrs.append(f'fill="{hexc(dr["fill"])}"')
            if dr.get("even_odd"): attrs.append('fill-rule="evenodd"')
        else: attrs.append('fill="none"')
        if dr.get("color") is not None and dr.get("type") in ("s", "fs"):
            attrs.append(f'stroke="{hexc(dr["color"])}" stroke-width="{dr.get("width") or 1:.2f}"')
        out.append(f'<path {" ".join(attrs)} d="{d}"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {U.width:.1f} {U.height:.1f}">' + "".join(out) + "</svg>"), len(out)

if __name__ == "__main__":
    spec = json.loads(sys.argv[1])
    svg, n = extract(spec["file"], spec.get("page", 0), spec["boxes"], offsets=spec.get("offsets"), drop_mask_rects=spec.get("drop_mask_rects", False))
    open(spec["out"], "w", encoding="utf-8").write(svg)
    print(spec["out"].split("/")[-1], n, "paths")
