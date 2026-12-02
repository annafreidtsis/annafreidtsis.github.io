#!/usr/bin/env python3
"""Image pipeline for the portfolio site: one original in, a full web set out.

    python3 tools/img.py add <original> --id desk-bg [--widths 960,1920] [--note "..."]
    python3 tools/img.py build [<id> ...]     # rebuild from the archived originals
    python3 tools/img.py list
    python3 tools/img.py favicon <original> [--note "..."]   # site icon set, see below

`add` does everything for one picture:
  1. archives the original, untouched, outside the public repo
     (../anna-portfolio-originals/<id>/<date>_<id>_vN.<ext>, see its index.csv);
  2. converts it to 8-bit sRGB (TIFF / PSD / HEIC / 16-bit / CMYK go through macOS sips);
  3. writes img/<id>/<id>-<width>.avif and .webp for a ladder of widths, plus one
     .jpg fallback for opaque pictures; never upscales;
  4. records sizes, the average colour and a tiny blurred placeholder in img/manifest.json;
  5. prints the <picture> markup to paste into index.html.

`favicon` archives the original the same way (id "favicon"), cuts the empty transparent frame
off the drawing, squares it and writes favicon.ico (16/32/48) into the site root and, into
img/favicon/, favicon-32.png, favicon-192.png and apple-touch-icon.png (180 px, on a solid background,
because iOS paints transparent corners black). It prints the <link> tags for index.html.

Needs Pillow >= 11.3 (AVIF + WebP). Originals folder: $ANNA_ORIGINALS overrides the default.
"""
import argparse
import base64
import csv
import datetime
import hashlib
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image, ImageCms

Image.MAX_IMAGE_PIXELS = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "img")
MANIFEST = os.path.join(OUT, "manifest.json")
ORIGINALS = os.environ.get("ANNA_ORIGINALS") or os.path.join(os.path.dirname(ROOT), "anna-portfolio-originals")
INDEX = os.path.join(ORIGINALS, "index.csv")
INDEX_COLS = ["id", "version", "date", "file", "received_as", "sha256", "bytes", "width", "height", "note"]

LADDER = [640, 960, 1280, 1920, 2560, 3840]
FALLBACK_WIDTH = 1920
SIPS_EXT = {".tif", ".tiff", ".psd", ".heic", ".heif"}
SRGB_ICC = "/System/Library/ColorSync/Profiles/sRGB Profile.icc"
AVIF = dict(quality=62, speed=4, subsampling="4:4:4")
WEBP = dict(quality=80, method=6)
JPEG = dict(quality=82, progressive=True, optimize=True)


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def load_manifest():
    if os.path.exists(MANIFEST):
        with open(MANIFEST, encoding="utf-8") as f:
            return json.load(f)
    return {}


def save_manifest(data):
    os.makedirs(OUT, exist_ok=True)
    with open(MANIFEST, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1, sort_keys=True)
        f.write("\n")


def read_index():
    if not os.path.exists(INDEX):
        return []
    with open(INDEX, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def write_index(rows):
    os.makedirs(ORIGINALS, exist_ok=True)
    with open(INDEX, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=INDEX_COLS)
        w.writeheader()
        w.writerows(rows)


def open_srgb(path):
    """Return the picture as 8-bit sRGB: mode RGB, or RGBA when it has real transparency."""
    ext = os.path.splitext(path)[1].lower()
    tmp = None
    try:
        im = None
        if ext not in SIPS_EXT:
            try:
                im = Image.open(path)
                im.load()
                if im.mode not in ("RGB", "RGBA", "L", "LA", "P"):
                    im = None
            except Exception:
                im = None
        if im is None:
            if not shutil.which("sips"):
                sys.exit("Cannot read %s without macOS sips" % path)
            tmp = tempfile.NamedTemporaryFile(suffix=".png", delete=False).name
            subprocess.run(["sips", "-s", "format", "png", "-m", SRGB_ICC, path, "--out", tmp],
                           check=True, stdout=subprocess.DEVNULL)
            im = Image.open(tmp)
            im.load()
        icc = im.info.get("icc_profile")
        alpha = None
        if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
            im = im.convert("RGBA")
            alpha = im.getchannel("A")
            if alpha.getextrema()[0] == 255:
                alpha = None
        im = im.convert("RGB")
        if icc and tmp is None:
            try:
                im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)),
                                               ImageCms.createProfile("sRGB"), outputMode="RGB")
            except ImageCms.PyCMSError:
                pass
        if alpha is not None:
            im.putalpha(alpha)
        im.info.pop("icc_profile", None)
        return im
    finally:
        if tmp and os.path.exists(tmp):
            os.remove(tmp)


def ladder(width, wanted):
    steps = sorted(set(w for w in (wanted or LADDER) if w <= width))
    if not steps or (not wanted and width >= steps[-1] * 1.15 and width < LADDER[-1]):
        steps.append(width)
    return steps


def build(img_id, original, widths=None):
    """Write the web set for one picture and return its manifest record (without `original`)."""
    im = open_srgb(original)
    alpha = im.mode == "RGBA"
    out_dir = os.path.join(OUT, img_id)
    if os.path.isdir(out_dir):
        shutil.rmtree(out_dir)
    os.makedirs(out_dir)
    files = {"avif": {}, "webp": {}}
    steps = ladder(im.width, widths)
    for w in steps:
        h = round(im.height * w / im.width)
        small = im if w == im.width else im.resize((w, h), Image.LANCZOS, reducing_gap=3.0)
        for fmt, opts in (("avif", AVIF), ("webp", WEBP)):
            path = os.path.join(out_dir, "%s-%d.%s" % (img_id, w, fmt))
            small.save(path, fmt.upper(), **opts)
            files[fmt][str(w)] = os.path.getsize(path)
        print("  %5d px  avif %7d  webp %7d" % (w, files["avif"][str(w)], files["webp"][str(w)]))
    if not alpha:
        w = min(steps, key=lambda s: abs(s - FALLBACK_WIDTH))
        path = os.path.join(out_dir, "%s-%d.jpg" % (img_id, w))
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS, reducing_gap=3.0).save(path, "JPEG", **JPEG)
        files["jpg"] = {str(w): os.path.getsize(path)}
    rgb = im.convert("RGB")
    r, g, b = rgb.resize((1, 1), Image.BOX).getpixel((0, 0))
    tiny = io.BytesIO()
    rgb.resize((32, max(1, round(32 * im.height / im.width))), Image.LANCZOS).save(tiny, "WEBP", quality=40, method=6)
    return {
        "width": im.width, "height": im.height, "alpha": alpha, "files": files,
        "color": "#%02x%02x%02x" % (r, g, b),
        "lqip": "data:image/webp;base64," + base64.b64encode(tiny.getvalue()).decode(),
    }


def snippet(img_id, rec, sizes):
    base = "img/%s/%s" % (img_id, img_id)

    def srcset(fmt):
        return ", ".join("%s-%s.%s %sw" % (base, w, fmt, w) for w in sorted(rec["files"][fmt], key=int))

    if "jpg" in rec["files"]:
        src = "%s-%s.jpg" % (base, next(iter(rec["files"]["jpg"])))
    else:
        widths = sorted(rec["files"]["webp"], key=int)
        src = "%s-%s.webp" % (base, widths[len(widths) // 2])
    return "\n".join([
        "<picture>",
        '<source type="image/avif" srcset="%s" sizes="%s">' % (srcset("avif"), sizes),
        '<source type="image/webp" srcset="%s" sizes="%s">' % (srcset("webp"), sizes),
        '<img src="%s" width="%d" height="%d" alt="" decoding="async">' % (src, rec["width"], rec["height"]),
        "</picture>",
    ])


def archive(src, img_id, note):
    """Copy the original, untouched, into the originals folder; return its index row."""
    src = os.path.abspath(src)
    if not os.path.isfile(src):
        sys.exit("No such file: " + src)
    rows = read_index()
    digest = sha256(src)
    mine = [r for r in rows if r["id"] == img_id]
    same = next((r for r in mine if r["sha256"] == digest), None)
    if same:
        print("Original already archived: " + same["file"])
        return same
    version = 1 + max([int(r["version"]) for r in mine] or [0])
    today = datetime.date.today().isoformat()
    ext = os.path.splitext(src)[1].lower()
    rel = "%s/%s_%s_v%d%s" % (img_id, today, img_id, version, ext)
    dst = os.path.join(ORIGINALS, rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copy2(src, dst)
    if sha256(dst) != digest:
        sys.exit("Archive copy differs from the source: " + dst)
    with Image.open(dst) as probe:
        size = probe.size
    row = dict(id=img_id, version=str(version), date=today, file=rel,
               received_as=os.path.basename(src), sha256=digest, bytes=str(os.path.getsize(dst)),
               width=str(size[0]), height=str(size[1]), note=note or "")
    rows.append(row)
    write_index(rows)
    print("Archived original: " + rel)
    return row


def cmd_add(args):
    manifest = load_manifest()
    row = archive(args.original, args.id, args.note)
    rec = build(args.id, os.path.join(ORIGINALS, row["file"]), args.widths)
    rec["original"] = {k: row[k] for k in ("file", "sha256", "version", "date", "received_as")}
    if args.widths:
        rec["widths"] = args.widths
    manifest[args.id] = rec
    save_manifest(manifest)
    print("Placeholder colour %s, %d px wide, alpha=%s" % (rec["color"], rec["width"], rec["alpha"]))
    print(snippet(args.id, rec, args.sizes))


FAVICON_ID = "favicon"
FAVICON_ALPHA = 128     # the drawing = everything more solid than this (0-255)
FAVICON_PAD = 0.02      # free margin around the drawing, part of the icon side
FAVICON_TOUCH = 0.78    # size of the drawing inside the solid apple-touch-icon


def build_favicon(original):
    im = open_srgb(original)
    if im.mode != "RGBA":
        im = im.convert("RGBA")
    # half-transparent threshold: stray specks and the soft outer haze do not widen the cut
    box = im.getchannel("A").point(lambda v: 255 if v > FAVICON_ALPHA else 0).getbbox()
    if not box:
        sys.exit("The picture is fully transparent")
    art = im.crop(box)
    side = int(round(max(art.size) * (1 + 2 * FAVICON_PAD)))
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    square.paste(art, ((side - art.width) // 2, (side - art.height) // 2))
    pre = square.convert("RGBa")          # premultiplied: no dark fringe after downscaling

    def at(px):
        return pre.resize((px, px), Image.LANCZOS).convert("RGBA")

    out = os.path.join(OUT, FAVICON_ID)
    os.makedirs(out, exist_ok=True)
    files = {}

    def save(name, picture, folder=out, **kw):
        path = os.path.join(folder, name)
        picture.save(path, **kw)
        files[name] = os.path.getsize(path)

    for px in (32, 192):
        save("favicon-%d.png" % px, at(px), optimize=True)
    # the .ico lives in the site root: browsers ask for /favicon.ico there even without a <link>
    save("favicon.ico", at(48), folder=ROOT, sizes=[(16, 16), (32, 32), (48, 48)])
    # background of the touch icon = the most common solid colour of the drawing (its paper)
    solid = [c[:3] for c in at(64).getdata() if c[3] > 200]
    paper = max(set(solid), key=solid.count) if solid else (255, 255, 255)
    touch = Image.new("RGBA", (180, 180), paper + (255,))
    inner = int(round(180 * FAVICON_TOUCH))
    small = at(inner)
    touch.alpha_composite(small, ((180 - inner) // 2, (180 - inner) // 2))
    save("apple-touch-icon.png", touch.convert("RGB"), optimize=True)
    return dict(kind="favicon", width=side, height=side, crop=list(box),
                color="#%02x%02x%02x" % paper, files=files)


def favicon_snippet():
    d = "img/%s/" % FAVICON_ID
    return "\n".join([
        '<link rel="icon" href="favicon.ico" sizes="48x48">',
        '<link rel="icon" type="image/png" sizes="32x32" href="%sfavicon-32.png">' % d,
        '<link rel="icon" type="image/png" sizes="192x192" href="%sfavicon-192.png">' % d,
        '<link rel="apple-touch-icon" href="%sapple-touch-icon.png">' % d,
    ])


def cmd_favicon(args):
    manifest = load_manifest()
    row = archive(args.original, FAVICON_ID, args.note)
    rec = build_favicon(os.path.join(ORIGINALS, row["file"]))
    rec["original"] = {k: row[k] for k in ("file", "sha256", "version", "date", "received_as")}
    manifest[FAVICON_ID] = rec
    save_manifest(manifest)
    print("Icon side %d px, cut from %s" % (rec["width"], rec["crop"]))
    print(favicon_snippet())


def cmd_build(args):
    manifest = load_manifest()
    for img_id in args.ids or sorted(manifest):
        if img_id not in manifest:
            sys.exit("Unknown id: " + img_id)
        old = manifest[img_id]
        path = os.path.join(ORIGINALS, old["original"]["file"])
        if not os.path.isfile(path) or sha256(path) != old["original"]["sha256"]:
            sys.exit("Original is missing or changed: " + path)
        print(img_id)
        rec = build_favicon(path) if old.get("kind") == "favicon" else build(img_id, path, old.get("widths"))
        for key in ("original", "widths"):
            if key in old:
                rec[key] = old[key]
        manifest[img_id] = rec
    save_manifest(manifest)


def cmd_list(args):
    for img_id, rec in sorted(load_manifest().items()):
        if rec.get("kind") == "favicon":
            print("%-24s %5dx%-5d v%s  icon set %s  <- %s" % (
                img_id, rec["width"], rec["height"], rec["original"]["version"],
                ",".join(sorted(rec["files"])), rec["original"]["file"]))
            continue
        total = sum(sum(v.values()) for v in rec["files"].values())
        print("%-24s %5dx%-5d v%s  %s  set %.1f MB  <- %s" % (
            img_id, rec["width"], rec["height"], rec["original"]["version"],
            ",".join(sorted(rec["files"]["webp"], key=int)), total / 1e6, rec["original"]["file"]))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("add", help="archive an original and build its web set")
    a.add_argument("original")
    a.add_argument("--id", required=True, help="short latin name, e.g. desk-bg")
    a.add_argument("--widths", type=lambda s: [int(x) for x in s.split(",")], help="override the width ladder")
    a.add_argument("--sizes", default="100vw", help="sizes attribute for the printed markup")
    a.add_argument("--note", help="where the file came from / what it is")
    a.set_defaults(func=cmd_add)
    b = sub.add_parser("build", help="rebuild web sets from archived originals")
    b.add_argument("ids", nargs="*")
    b.set_defaults(func=cmd_build)
    sub.add_parser("list", help="show managed pictures").set_defaults(func=cmd_list)
    f = sub.add_parser("favicon", help="archive the icon drawing and build the site icon set")
    f.add_argument("original")
    f.add_argument("--note", help="where the file came from / what it is")
    f.set_defaults(func=cmd_favicon)
    args = ap.parse_args()
    if args.cmd == "add" and not all(c.isalnum() and c.isascii() or c == "-" for c in args.id):
        sys.exit("--id must be latin letters, digits and dashes")
    args.func(args)


if __name__ == "__main__":
    main()
