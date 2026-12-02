#!/usr/bin/env python3
"""Compare what today's canvas code measured and drew (stand-result.json from stand.html)
with what tools/gallery.py wrote (manifest "ui" + web/assets/made/).

    python3 tools/made-check/compare.py [stand-result.json]

Numbers: difference in source px of the drawing and in screen px on a 1440x900 desktop and
a 390 px wide phone. Pictures: PSNR and max difference of colour (only where both are
not clear) and of alpha, after turning our Adobe RGB file into sRGB like the browser does.
"""
import base64, io, json, math, os, sys
from PIL import Image, ImageChops, ImageCms, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRGB = ImageCms.createProfile("sRGB")
STAGE_W, STAGE_H = 1420, 1080
DESK = min(1440 / STAGE_W, 900 / STAGE_H)   # screen px per stage unit, desktop 1440x900
PHONE = 390 * 0.96 / STAGE_W                # screen px per stage unit, phone 390 (window 96% wide)


def src_per_stage(w, h):
    return 1 / min(STAGE_W / w, STAGE_H / h)


def data_img(url):
    if not url.startswith("data:"):
        raise ValueError("no picture in the stand result")
    return Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1])))


def ours(path):
    im = Image.open(os.path.join(ROOT, path))
    icc = im.info.get("icc_profile")
    im = im.convert("RGBA")
    if icc:
        prof = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        rgb = ImageCms.profileToProfile(im.convert("RGB"), prof, SRGB, outputMode="RGB")
        rgb.putalpha(im.getchannel("A"))
        im = rgb
    return im


def psnr(mse):
    return float("inf") if mse == 0 else 10 * math.log10(255 * 255 / mse)


def premul_rgb(im):
    return im.convert("RGBa").convert("RGB") if False else Image.merge("RGB", [
        ImageChops.multiply(c, im.getchannel("A")) for c in im.convert("RGB").split()])


def stats(theirs, mine, note=""):
    """Colour is compared premultiplied (as it is seen over the page), so the colour of
    nearly clear pixels does not count; alpha separately."""
    da = ImageChops.difference(theirs.getchannel("A"), mine.getchannel("A"))
    d = ImageChops.difference(premul_rgb(theirs), premul_rgb(mine))
    cmse = sum(r * r for r in ImageStat.Stat(d).rms) / 3
    cmax = max(hi for lo, hi in d.getextrema())
    amse = ImageStat.Stat(da).rms[0] ** 2
    over = sum(da.histogram()[25:]) / float(da.width * da.height) * 100
    return "colour PSNR %.1f dB max %d | alpha PSNR %.1f dB max %d, %.3f%% px off by >24%s" % (
        psnr(cmse), cmax, psnr(amse), da.getextrema()[1], over, note)


def compare_img(theirs, mine):
    theirs = theirs.convert("RGBA")
    note = ""
    if theirs.size != mine.size:
        note = " (size %dx%d vs %dx%d, ours resized)" % (theirs.size + mine.size)
        mine = mine.resize(theirs.size, Image.LANCZOS)
    return stats(theirs, mine.convert("RGBA"), note)


def compare_placed(theirs, tbox, mine, mbox):
    """Both pictures put where they lie on the stage (boxes [l, t, r, b], any units), at the
    scale of the canvas picture, so a box that moved does not count as a picture change."""
    theirs = theirs.convert("RGBA")
    k = theirs.width / float(tbox[2] - tbox[0])
    u = [min(tbox[0], mbox[0]), min(tbox[1], mbox[1]), max(tbox[2], mbox[2]), max(tbox[3], mbox[3])]
    size = (int(math.ceil((u[2] - u[0]) * k)), int(math.ceil((u[3] - u[1]) * k)))
    def place(im, box):
        f = Image.new("RGBA", size, (0, 0, 0, 0))
        w, h = max(1, round((box[2] - box[0]) * k)), max(1, round((box[3] - box[1]) * k))
        f.paste(im if im.size == (w, h) else im.resize((w, h), Image.LANCZOS),
                (round((box[0] - u[0]) * k), round((box[1] - u[1]) * k)))
        return f
    return stats(place(theirs, tbox), place(mine.convert("RGBA"), mbox), " (placed by box)")


def dev_line(label, old, new, src_scale, desk=True):
    """old/new in stage units; src_scale = source px per stage unit."""
    d = max(abs(a - b) for a, b in zip(old, new))
    return "%-28s %-34s %-34s  %.2f src px | %.2f px @1440 | %.2f px @390" % (
        label, fmt(old), fmt(new), d * src_scale, d * DESK, d * PHONE)


def fmt(v):
    return "[" + ", ".join("%.2f" % x if isinstance(x, float) else str(x) for x in v) + "]"


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "tools/made-check/stand-result.json")
    st = json.load(open(path))
    ui = json.load(open(os.path.join(ROOT, "web/manifest.json")))["ui"]
    print("Chrome:", st.get("chrome"))
    print("\nBoxes (source px; screen px for a drawing laid over the stage)")
    for n, b in sorted(st["boxes"].items()):
        e = ui[n]
        k = 1 / src_per_stage(e["width"], e["height"])
        new = e["box"]
        old = b and [b["x0"], b["y0"], b["x1"], b["y1"]] if isinstance(b, dict) else b
        if old is None or new is None:
            print("%-28s %s -> %s" % (n, old, new)); continue
        d = max(abs(a - c) for a, c in zip(old, new))
        print("%-28s %-26s -> %-26s  %.1f src px | %.2f px @1440 | %.2f px @390" % (
            n, fmt(old), fmt(new), d, d * k * DESK, d * k * PHONE))
    s = src_per_stage(5205, 3995)
    print("\nIcon centres (stage units)")
    for key, cx in st["centers"].items():
        new = ui["4494.png"]["icons"][key]["cx"]
        print(dev_line(key, [cx if cx is not None else float("nan")], [new], s))
    print("\nIcon cut-outs")
    for key, url in st["icons"].items():
        if url and url.startswith("data:"):
            print("%-28s %s" % (key, compare_img(data_img(url), ours(ui["4494.png"]["icons"][key]["src"]))))
    for k, n in (("notes", "4493.png"), ("dock", "4495.png")):
        o, e = st.get(k), ui[n]["phone"]
        if not o: print(k, "missing in stand"); continue
        print("\nPhone", k)
        print(dev_line("rect L,T,W,H", [o["L"], o["T"], o["W"], o["H"]], e["rect"], s))
        r = e["rect"]
        print("%-28s %s" % ("picture", compare_img(data_img(o["png"]), ours(e["src"]))))
        print("%-28s %s" % ("", compare_placed(data_img(o["png"]), [o["L"], o["T"], o["L"] + o["W"], o["T"] + o["H"]],
                                                     ours(e["src"]), [r[0], r[1], r[0] + r[2], r[1] + r[3]])))
    print("\nPanels")
    for n, o in st["panels"].items():
        e = ui[n]["panel"]
        print(dev_line(n + " L,T,R,B", [o["L"], o["T"], o["R"], o["B"]], e["rect"], s))
        print("%-28s canvas %dx%d ya %d yb %d -> file %dx%d ya %d yb %d" % (
            "", o["cw"], o["ch"], o["ya"], o["yb"], e["w"], e["h"], e["ya"], e["yb"]))
        print("%-28s %s" % ("", compare_img(data_img(o["png"]), ours(e["src"]))))
        print("%-28s %s" % ("", compare_placed(data_img(o["png"]), [o["L"], o["T"], o["R"], o["B"]], ours(e["src"]), e["rect"])))
        # Where the canvas saw rough rows (getArt: mean row difference >= 1.5 on a 240 px copy).
        look = data_img(o["png"]).convert("RGBA")
        look = look.resize((min(look.width, 240), look.height), Image.BOX)
        d = ImageChops.difference(look.crop((0, 0, look.width, look.height - 1)), look.crop((0, 1, look.width, look.height)))
        means = [b.convert("F").resize((1, look.height - 1), Image.BOX).getdata() for b in d.split()]
        rd = [sum(m[y] for m in means) / 4.0 for y in range(look.height - 1)]
        rough = [y for y, v in enumerate(rd) if v >= 1.5 and y >= e["ya"] - 2 and y < o["ya"]]
        print("%-28s rough rows of the canvas copy between our ya and its ya: %s" % ("", rough[:20]))
    print("\nSolid copies")
    for n, url in st["solid"].items():
        im = data_img(url)
        e = next(x for x in ui[n]["solid"] if x["w"] == im.width) if any(x["w"] == im.width for x in ui[n]["solid"]) else ui[n]["solid"][-1]
        print("%-28s %s" % (n, compare_img(im, ours(e["src"]))))
    if st.get("close"):
        e = ui["close.png"]["close"]
        print("\nClose: ratio %.5f -> %.5f" % (st["close"]["ratio"], e["ratio"]))
        print("%-28s %s" % ("", compare_img(data_img(st["close"]["png"]), ours(e["src"]))))
    e = ui["fish-bg-pages.png"]["clean"]
    b = st["clean"]["box"]
    print("\nClean backing: box %s -> %s" % (b, e["box"]))
    print("%-28s %s" % ("", compare_img(data_img(st["clean"]["png"]), ours(e["src"]))))
    print("\nNote buttons")
    for i, url in enumerate(st["noteButtons"]):
        e = ui["4517.png"]["note_buttons"][i]
        if not url or not e: print(i, url and "stand only", e and "ours only"); continue
        print("%-28s %s" % (i, compare_img(data_img(url), ours(e["src"]))))
    print("\nCanvas times, ms:", json.dumps(st.get("times")))


main()
