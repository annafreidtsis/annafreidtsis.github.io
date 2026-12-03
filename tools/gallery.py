#!/usr/bin/env python3
"""Folder pictures for the portfolio site: originals in, light web copies out.

    python3 tools/gallery.py            # build what is new or changed, drop what is gone
    python3 tools/gallery.py --force    # rebuild everything
    python3 tools/gallery.py --check    # change nothing; exit 1 if a build is needed

Anna uploads full-size originals into the picture folders (photos/, sketches/, book/ ...).
A visitor must never download those: for every original this script writes

  thumbs/<folder>/<name>             small preview, same name and format, fits 640x640
                                     (gallery folders only: not "pages", not book folders)
  web/<folder>/<base>.webp           full view for any browser, at most 1920 px wide
  web/<folder>/<base>-<width>.avif   the same picture 480 ... 2560 px wide for modern
                                     browsers, which take the smallest one that is sharp
  web/manifest.json                  the list the page reads instead of asking GitHub:
                                     every folder, every file, its size, average colour
                                     and a tiny blurred placeholder

and for every drawing of the site itself in assets/ (desktop layers, windows, buttons, covers)

  web/assets/<name>.webp             the same drawing, pixel for pixel the same size and the
                                     same transparency, only several times lighter to download
                                     (written only when it really is lighter)

The originals are never changed. Colours: the embedded profile (Adobe RGB, Display P3)
is kept in every copy, so a copy looks exactly like its original on any screen.
Camera rotation is applied and all other metadata (EXIF, GPS) is left out.

Only new or changed originals are processed (the manifest remembers a hash of each one),
and copies of deleted originals are removed. The same script runs on this Mac and in the
GitHub Action ".github/workflows/optimize-images.yml" after every upload.
Folders = every folder in the site root except assets, img, web, thumbs, tools, js, css, data, og.
Everything inside web/<folder>/ and thumbs/<folder>/ belongs to this script: a file there
without an original is removed. Files directly in web/ and thumbs/ are left alone.
img/ belongs to tools/img.py.

Made files: everything the page used to compute on canvas is computed here once.
data/site.json is the one place for the site's constants (stage size, which file plays
which role, desk icons, books, and under "build" the thresholds of this script). From it
and the drawings this script writes

  web/assets/made/<name>/*.webp      cut-outs, phone layers, stretchable panels, a cleaned
                                     book backing, the close button, note button masks and
                                     smaller steps of big drawings (widths 2082/3123/4164,
                                     exact proportion, kept only if lighter than the full copy)
  manifest "ui": {<name>: ...}       per drawing: "box" (visible part, source px, end not
                                     included, null if fully clear), "made" (hash), and the
                                     data of its role with paths, pixel sizes and rects;
                                     see "_about" in web/manifest.json and data/site.json

The page sizes every made file by the width/height in the manifest, never naturalWidth.
Alpha is lossless WebP; colour is lossless, or lossy only when PSNR stays >= 44 dB; the
ICC profile is kept. Decisions (thresholds, edges) are taken on sRGB values, as canvas did.
One role = one file: if a file named in site.json is missing, the build stops with an
error and the manifest is not written. web/assets/made/ belongs to this script: files
not in the manifest are removed. A drawing is remade only when its original, the parts of
site.json it reads, or MADE_SETTINGS change; light copies are not touched by site.json.

Needs Pillow >= 11.3 (AVIF + WebP).
"""
import argparse
import base64
import concurrent.futures
import hashlib
import io
import json
import math
import os
import re
import sys
import unicodedata

from PIL import Image, ImageChops, ImageCms, ImageDraw, ImageMath, ImageOps, ImageStat, features

Image.MAX_IMAGE_PIXELS = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = "web"
THUMBS = "thumbs"
MANIFEST = os.path.join(ROOT, WEB, "manifest.json")

# Bump when anything below changes the produced files: every picture is then rebuilt.
SETTINGS = 1
# Folders of the site itself (code, data, link-preview picture), never picture folders.
SKIP_FOLDERS = {"assets", "img", WEB, THUMBS, "tools", "node_modules", "js", "css", "data", "og"}
PIC_EXT = {".jpg", ".jpeg", ".png", ".webp"}
PLAIN_EXT = {".gif", ".avif", ".svg"}
VIDEO_EXT = {".mp4", ".m4v", ".mov", ".webm", ".ogv"}
UNSUPPORTED_EXT = {".heic", ".heif", ".tif", ".tiff", ".bmp", ".psd", ".raw", ".dng"}

AVIF_LADDER = [480, 960, 1600, 2560]
# Quality per ladder step: big copies are shown on dense screens, where less is enough.
AVIF_QUALITY = {480: 64, 960: 62, 1600: 58, 2560: 54}
AVIF = dict(speed=4, subsampling="4:4:4")
WEBP_WIDTH = 1920
WEBP = dict(quality=80, method=6)
THUMB_BOX = 640
THUMB_JPEG = dict(quality=80, progressive=True, optimize=True, subsampling=0)
THUMB_WEBP = dict(quality=80, method=6)
LQIP_WIDTH = 24
LQIP = dict(quality=35, method=6)
# Profiles larger than this are converted to sRGB instead of being embedded in every copy.
ICC_MAX_BYTES = 1024

# Light copies of the site drawings (assets/). Bump UI_SETTINGS to rebuild them all.
UI_SETTINGS = 1
UI_FOLDER = "assets"
UI_EXT = {".png", ".jpg", ".jpeg"}
UI_LOSSLESS = dict(lossless=True, quality=75, method=5)
# Colours at quality 90, transparency kept exactly (alpha_quality 100 = lossless alpha).
UI_LOSSY = dict(quality=90, method=6, alpha_quality=100, use_sharp_yuv=True)
UI_LOSSY_PSNR = 44.0  # ... and only when it differs from the original less than the eye can see (dB)
UI_LOSSY_WINS = 0.7   # the lossy copy is taken only when it is this much smaller than the exact one
UI_WORTH_IT = 0.8     # no copy at all unless it is at most this share of the original


def natural_key(name):
    return [(0, int(p), "") if p.isdigit() else (1, 0, p) for p in re.split(r"(\d+)", name.lower()) if p] + [(2, 0, name)]


def wants_thumbs(folder):
    return not (folder == "pages" or (folder.startswith("book") and folder != "book-ideas"))


def file_hash(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()[:16]


def ladder(width):
    steps = [w for w in AVIF_LADDER if w <= width]
    if not steps or (steps[-1] * 1.15 < width < AVIF_LADDER[-1]):
        steps.append(width)
    return steps


def avif_quality(width):
    for step in AVIF_LADDER:
        if width <= step:
            return AVIF_QUALITY[step]
    return AVIF_QUALITY[AVIF_LADDER[-1]]


def outputs(folder, name, width, height):
    """Every file a picture of this size must have: (kind, width, path relative to ROOT)."""
    base = os.path.splitext(name)[0]
    out = [("avif", w, os.path.join(WEB, folder, "%s-%d.avif" % (base, w))) for w in ladder(width)]
    out.append(("webp", min(width, WEBP_WIDTH), os.path.join(WEB, folder, base + ".webp")))
    if wants_thumbs(folder):
        if width >= height:
            thumb = min(width, THUMB_BOX)
        else:
            thumb = max(1, width * min(height, THUMB_BOX) // height)
        out.append(("thumb", thumb, os.path.join(THUMBS, folder, name)))
    return out


def to_srgb(im, icc):
    try:
        src = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        return ImageCms.profileToProfile(im, src, ImageCms.createProfile("sRGB"), outputMode="RGB")
    except Exception:
        return None


class Animated(Exception):
    """A moving picture (animated WebP / PNG): copies would freeze it, so it is shown as it is."""


def open_picture(path):
    """Return (RGB image, alpha channel or None, ICC profile to embed or None)."""
    im = Image.open(path)
    # Only real animations: an iPhone JPEG (MPO) also has several "frames" (depth map, HDR map).
    if im.format in ("WEBP", "PNG", "GIF") and getattr(im, "is_animated", False):
        raise Animated()
    im.load()
    icc = im.info.get("icc_profile")
    transparency = "transparency" in im.info
    turned = ImageOps.exif_transpose(im)
    if turned is not im:
        im.close()
    im = turned
    alpha = None
    if im.mode in ("RGBA", "LA", "PA") or (transparency and im.mode in ("P", "RGB", "L")):
        rgba = im.convert("RGBA")
        alpha = rgba.getchannel("A")
        if alpha.getextrema()[0] == 255:
            alpha = None
        # Grey stays grey here: a grey profile is applied below, before going to RGB.
        im = im.convert("L") if im.mode in ("L", "LA") else rgba.convert("RGB")
    elif im.mode == "P":
        im = im.convert("RGB")
    if im.mode != "RGB":
        # CMYK, greyscale, 16-bit ...: the profile (if any) does not describe RGB pixels.
        converted = to_srgb(im, icc) if icc and im.mode in ("CMYK", "L", "LAB", "YCbCr") else None
        if converted is None:
            if im.mode.startswith("I;16") or im.mode in ("I", "F"):
                im = im.point(lambda v: v / 256.0).convert("L")
            converted = im.convert("RGB")
        im, icc = converted, None
    if icc:
        try:
            profile = ImageCms.ImageCmsProfile(io.BytesIO(icc))
            desc = (ImageCms.getProfileDescription(profile) or "").lower()
            space = profile.profile.xcolor_space.strip()
        except Exception:
            desc, space = "", ""
        if "srgb" in desc:
            icc = None  # untagged pictures are sRGB for every browser
        elif space != "RGB" or len(icc) > ICC_MAX_BYTES:
            converted = to_srgb(im, icc)
            if converted is not None:
                im = converted
            icc = None
    return im, alpha, icc


def scaled(im, alpha, width):
    height = max(1, round(im.height * width / float(im.width)))
    if alpha is None:
        if width == im.width:
            return im
        return im.resize((width, height), Image.LANCZOS, reducing_gap=3.0)
    rgba = im.copy()
    rgba.putalpha(alpha)
    if width == im.width:
        return rgba
    # Resize with premultiplied alpha so that transparent edges do not get a dark fringe.
    return rgba.convert("RGBa").resize((width, height), Image.LANCZOS, reducing_gap=3.0).convert("RGBA")


def save(im, path, fmt, icc, **opts):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if icc:
        opts["icc_profile"] = icc
    tmp = "%s.%d.tmp" % (path, os.getpid())
    try:
        im.save(tmp, fmt, **opts)
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


def build_one(job):
    """Write all copies of one original; return (folder, manifest entry, warning or None)."""
    folder, name, digest = job
    src = os.path.join(ROOT, folder, name)
    try:
        im, alpha, icc = open_picture(src)
    except Animated:
        return folder, {"name": name, "hash": digest, "plain": True}, None
    except Exception as e:
        return (folder, {"name": name, "hash": digest, "plain": True},
                "%s/%s cannot be read as a picture (%s): shown as the original file" % (folder, name, e))
    try:
        return folder, build_copies(folder, name, digest, im, alpha, icc), None
    except Exception as e:
        return (folder, {"name": name, "hash": digest, "plain": True},
                "%s/%s could not be converted (%s): shown as the original file" % (folder, name, e))


def build_copies(folder, name, digest, im, alpha, icc):
    ext = os.path.splitext(name)[1].lower()
    for kind, width, rel in outputs(folder, name, im.width, im.height):
        path = os.path.join(ROOT, rel)
        small = scaled(im, alpha, width)
        if kind == "avif":
            save(small, path, "AVIF", icc, quality=avif_quality(width), **AVIF)
        elif kind == "webp":
            save(small, path, "WEBP", icc, **WEBP)
        elif ext == ".png":
            save(small, path, "PNG", icc, optimize=True)
        elif ext == ".webp":
            save(small, path, "WEBP", icc, **THUMB_WEBP)
        else:
            save(small.convert("RGB"), path, "JPEG", icc, **THUMB_JPEG)
    # The colour and the placeholder go into the page as plain sRGB (they carry no profile).
    flat = (to_srgb(im, icc) if icc else None) or im
    if alpha is None:
        r, g, b = flat.resize((1, 1), Image.BOX).getpixel((0, 0))
    else:  # average of what is visible, not of the transparent background
        seen = flat.copy()
        seen.putalpha(alpha)
        r, g, b, a = seen.convert("RGBa").resize((1, 1), Image.BOX).getpixel((0, 0))
        r, g, b = [min(255, round(v * 255.0 / a)) if a else 255 for v in (r, g, b)]
    entry = {"name": name, "hash": digest, "width": im.width, "height": im.height}
    if alpha is not None:
        entry["alpha"] = True
    entry["color"] = "#%02x%02x%02x" % (r, g, b)
    if alpha is None:
        tiny = io.BytesIO()
        height = max(1, round(LQIP_WIDTH * im.height / float(im.width)))
        flat.resize((LQIP_WIDTH, height), Image.LANCZOS, reducing_gap=3.0).save(tiny, "WEBP", **LQIP)
        entry["lqip"] = "data:image/webp;base64," + base64.b64encode(tiny.getvalue()).decode()
    entry["avif"] = ladder(im.width)
    return entry


def ui_path(name):
    return os.path.join(WEB, UI_FOLDER, name + ".webp")


def shown_psnr(a, b, alpha):
    """How close two versions of a drawing look once laid over a mid-grey background (dB)."""
    box = alpha.getbbox() if alpha is not None else None
    if alpha is not None and box is None:
        return 99.0
    shown = []
    for im in (a, b):
        if alpha is not None:
            base = Image.new("RGB", im.size, (128, 128, 128))
            base.paste(im, (0, 0), alpha)
            im = base.crop(box)
        shown.append(im)
    stat = ImageStat.Stat(ImageChops.difference(shown[0], shown[1]))
    mse = sum(stat.sum2) / (3.0 * stat.count[0])
    return 99.0 if mse == 0 else 10 * math.log10(255 * 255 / mse)


# ---------------------------------------------------------------------------------------------
# What the page used to measure and repaint on a canvas, made here once (see "made" above).
# Every rule below repeats a function of the page step by step; the numbers come from
# data/site.json. Bump MADE_SETTINGS when a rule changes: everything made is then rebuilt.
MADE_SETTINGS = 5
# The phone desk cut-outs (notes card, dock, icons) also come in smaller widths for srcset:
# the page shows them at 360-430 css px (a tablet held upright: up to 820) at DPR 2-3.
# A step is made when the cut-out is wider; the full width is added when it is well over
# the last step made (as in ladder()). Colours and transparency are both lossy here: the
# cut-outs are small on screen and exact copies were up to ten times heavier, so there are none.
PHONE_LADDER = {"card": [780, 1040, 1240, 1560], "icon": [180, 270, 400]}
PHONE_AVIF = dict(quality=75, speed=4, subsampling="4:4:4", max_threads=1)  # one thread: same bytes everywhere
PHONE_WEBP = dict(quality=90, method=6, alpha_quality=100, use_sharp_yuv=True)  # for browsers without AVIF
# The three wide desk layers (notes, icons, dock) in widths for srcset. The page draws a layer
# at min(99.09vw, 130.29vh) css px: about 1400-1900 on real windows, so 2850-3750 at DPR 2.
# The top step is the full drawing (its light copy for WebP), so zoom and big screens stay sharp.
# The layers are big on screen at DPR 1, so AVIF quality is higher than on the phone.
DESK_LADDER = [1440, 2160, 2880, 3840]
DESK_AVIF = dict(PHONE_AVIF, quality=85)
# Written into the manifest next to "ui", so the format is explained where it is read.
UI_ABOUT = (
    "ui.<name>: one entry per drawing in assets/. box = [x0, y0, x1, y1] of the visible part "
    "in source px, end not included, null if fully clear; made = hash of the made files. "
    "Role data: icons {key: {cx, rect [x, y, w, h] in stage units, set, lqip, color}}; "
    "phone {rect [left, top, width, height] in stage units, fallback, set, lqip, color}; "
    "lqip = tiny data:image/webp with alpha, color = #rrggbb average of the visible pixels (both sRGB, for the first frame); "
    "set = [{w, h, avif, webp}, ...] narrowest first, the last one at about full size: the cut-out for srcset; "
    "desk [{w, h, avif, webp}, ...] of the wide desk layers: like set, the last one the full drawing "
    "(its webp is the light copy); "
    "panel {src, w, h, ya, yb, rect [left, top, right, bottom]}: rows above ya and below yb "
    "keep their size, rows between stretch; solid [{w, h, src}]; close {src, w, h, ratio}; "
    "note_buttons [{src, w, h, rect} or null]; clean {src, w, h, box}; "
    "wide [{w, h, src}, ... ending with the full-size light copy]. "
    "src paths are from the site root. Size every file by w/h here, never by naturalWidth. "
    "Inputs are in data/site.json; site_hash is its hash, made_settings the algorithm version. "
    "books.<book>.<front|back>.<lang>: the cover file of assets/ the build found "
    "(data/site.json books.*.covers), null if there is none."
)
SITE_JSON = os.path.join(ROOT, "data", "site.json")
MADE = os.path.join(WEB, UI_FOLDER, "made")


class SiteError(Exception):
    """data/site.json is missing, broken or names a drawing that is not in assets/."""


def load_site():
    try:
        with open(SITE_JSON, encoding="utf-8") as f:
            return json.load(f)
    except OSError:
        raise SiteError("data/site.json is missing")
    except ValueError as e:
        raise SiteError("data/site.json is not valid JSON (%s)" % e)


def jsround(x):
    """Math.round of the page: halves go up (Python's round() goes to the even number)."""
    return int(math.floor(x + 0.5))


def made_path(name, file):
    return os.path.join(MADE, name, file)


def site_tasks(site, assets):
    """{drawing name: {task: settings}} - what has to be made from which drawing.

    The settings of a task are exactly the parts of site.json it reads, so a change in
    site.json rebuilds only the drawings that use the changed numbers."""
    try:
        stage = {k: site["stage"][k] for k in ("width", "height")}
        roles, build = site["drawings"], site["build"]
        box = {"alpha_over": build["opaque_box"]["alpha_over"], "scan_size": build["opaque_box"]["scan_size"]}
        alpha_curve = build["panel_alpha"]["curve"]
        ladder_widths = build["size_ladder"]["widths"]
        pd, pp, nb, cb, bc = (build["phone_desk"], build["phone_panels"], build["note_buttons"],
                              build["close_button"], build["book_clean"])
        tasks = {}

        def add(name, task, settings, what):
            if not isinstance(name, str) or name not in assets:
                raise SiteError("%s: assets/%s is not there (data/site.json)" % (what, name))
            tasks.setdefault(name, {})[task] = settings

        icons = [dict(key=it["label"], x=it["desk"][0], y=it["desk"][1], w=it["desk"][2], h=it["desk"][3])
                 for it in site["items"]["list"] if it.get("desk")]
        add(roles["icons_layer"], "icons", dict(stage=stage, icons=icons, pad=pd["icon_pad"],
                                                centers={k: build["icon_centers"][k] for k in ("margin", "alpha_over", "max_shift")}),
            "drawings.icons_layer")
        for role in ("notes_layer", "icons_layer", "dock_layer"):
            add(roles[role], "desk", {"widths": DESK_LADDER}, "drawings." + role)
        for role, fb in (("notes_layer", "notes_fallback"), ("dock_layer", "dock_fallback")):
            add(roles[role], "phone", dict(stage=stage, box=box, margin=pd["box_margin"],
                                           too_big=pd["fallback_if_box_over"], fallback=pd[fb]), "drawings." + role)
        band = {k: pp[k] for k in ("max_width", "smooth_scan_width", "smooth_row_diff", "band_min_share",
                                   "band_start", "band_share", "band_top_skip", "band_bottom_skip")}
        solid = dict(curve=alpha_curve, max_width=build["panel_alpha"]["wide_max_width"], widths=ladder_widths)
        for role in ("folder_panel", "portfolio_panel"):
            add(roles[role], "panel", dict(stage=stage, box=box, band=band, curve=alpha_curve, min_y=0), "drawings." + role)
            add(roles[role], "solid", solid, "drawings." + role)
        add(roles["notes_panel"], "panel", dict(stage=stage, box=box, band=band, curve=None, min_y=pp["notes_min_y"]),
            "drawings.notes_panel")
        add(roles["notes_panel"], "note_buttons", dict(stage=stage, **{k: v for k, v in nb.items() if k != "_about"}),
            "drawings.notes_panel")
        add(roles["close"], "close", dict(scan_size=build["opaque_box"]["scan_size"], **{k: cb[k] for k in ("alpha_over", "max_size")}), "drawings.close")
        for key, book in site["books"].items():
            if key.startswith("_"):
                continue
            files = [book.get("spine")] + list((book.get("backing") or {}).values())
            names = []
            for f in files:
                names += list(f.values()) if isinstance(f, dict) else [f]
            for n in names:
                if n is not None and n not in assets:
                    raise SiteError("books.%s: assets/%s is not there (data/site.json)" % (key, n))
            if book.get("clean"):
                for part, f in sorted((book.get("backing") or {}).items()):
                    for n in sorted(set(f.values()) if isinstance(f, dict) else [f], key=str):
                        if n is not None:
                            add(n, "clean", dict(box=box, **{k: bc[k] for k in ("max_width", "alpha_under", "light_over", "grow_over")}),
                                "books.%s.backing.%s" % (key, part))
        for n in build["size_ladder"]["drawings"]:
            add(n, "wide", {"widths": ladder_widths}, "size_ladder.drawings")
        return tasks
    except (KeyError, TypeError, AttributeError) as e:
        raise SiteError("data/site.json: a section or value is missing or has the wrong type (%r)" % (e,))


def book_covers(site, assets):
    """({book: {front|back: {lang: file name of assets/ or None}}}, warnings).

    covers holds the base of a name; the build tries base-<lang>.<ext>, then base.<ext>,
    in the order of build.book_covers. cover_lang says which language of the cover a
    site language takes (the English monkey book has the Spanish cover). So a cover
    Anna drops into assets/ with the right name is used by the next build."""
    try:
        rule = site["build"]["book_covers"]
        langs, exts = list(rule["langs"]), list(rule["exts"])
        have, out, warnings = set(assets), {}, []
        for key, book in site["books"].items():
            if key.startswith("_") or "covers" not in book:
                continue
            lang_of = book.get("cover_lang") or {}
            out[key] = {}
            for part, base in book["covers"].items():
                if part.startswith("_"):
                    continue
                found = {}
                for lang in langs:
                    names = (["%s-%s.%s" % (base, lang_of.get(lang, lang), e) for e in exts]
                             + ["%s.%s" % (base, e) for e in exts])
                    found[lang] = next((n for n in names if n in have), None)
                    if found[lang] is None:
                        warnings.append("books.%s: no %s cover for %s in assets/ (looked for %s-%s.* and %s.*)"
                                        % (key, part, lang, base, lang_of.get(lang, lang), base))
                out[key][part] = found
        return out, warnings
    except (KeyError, TypeError, AttributeError) as e:
        raise SiteError("data/site.json: books covers or build.book_covers is missing or has the wrong type (%r)" % (e,))


def site_hash(site):
    """Hash of the parts of data/site.json the build reads: the page can see that both agree."""
    used = {k: site.get(k) for k in ("stage", "drawings", "items", "books", "build")}
    return hashlib.sha256(json.dumps(used, sort_keys=True, separators=(",", ":")).encode()).hexdigest()[:16]


def made_key(digest, tasks, light):
    """Changes when the drawing, its tasks, their numbers, the rules or the light copy change."""
    blob = json.dumps([MADE_SETTINGS, digest, light, tasks], sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(blob.encode()).hexdigest()[:16]


def made_files(entry):
    """Every file of web/assets/made/ an entry of the manifest points to."""
    found = []

    def walk(v):
        if isinstance(v, dict):
            for k, x in v.items():
                if k in ("src", "avif", "webp") and isinstance(x, str) and x.startswith(MADE.replace(os.sep, "/") + "/"):
                    found.append(os.path.join(*x.split("/")))
                else:
                    walk(x)
        elif isinstance(v, list):
            for x in v:
                walk(x)
    walk(entry)
    return found


def fit(stage, w, h):
    """Scale and offset of a drawing fitted (contain, centred) into the stage field."""
    s0 = min(stage["width"] / float(w), stage["height"] / float(h))
    return s0, (stage["width"] - w * s0) / 2.0, (stage["height"] - h * s0) / 2.0


def above(band, limit):
    """255 where the band is over the limit, else 0."""
    return band.point([255 if v > limit else 0 for v in range(256)])


def below(band, limit):
    return band.point([255 if v < limit else 0 for v in range(256)])


def visible_box(alpha, limit, w, h, scan):
    """[x0, y0, x1, y1] of the pixels more opaque than limit (end exclusive); None if there are none.

    Like scanBoxOnce, the drawing is first looked at shrunk to scan px on its long side, so a
    few stray dots of dust far from the drawing do not count. Then each edge is found exactly
    on the full-size alpha, one shrunk pixel around the shrunk edge."""
    if alpha is None:
        return [0, 0, w, h]
    k = min(1.0, scan / float(max(w, h)))
    if k >= 1:
        box = above(alpha, limit).getbbox()
        return list(box) if box else None
    sw, sh = max(1, jsround(w * k)), max(1, jsround(h * k))
    rough = above(alpha.resize((sw, sh), Image.BOX), limit).getbbox()
    if not rough:
        return None
    fx, fy = w / float(sw), h / float(sh)
    x0, y0 = max(0, int(math.floor((rough[0] - 1) * fx))), max(0, int(math.floor((rough[1] - 1) * fy)))
    x1, y1 = min(w, int(math.ceil((rough[2] + 1) * fx))), min(h, int(math.ceil((rough[3] + 1) * fy)))
    fine = above(alpha.crop((x0, y0, x1, y1)), limit).getbbox()
    if not fine:
        return None
    return [x0 + fine[0], y0 + fine[1], x0 + fine[2], y0 + fine[3]]


def premul(im, alpha):
    rgba = im.convert("RGB").copy()
    rgba.putalpha(alpha if alpha is not None else Image.new("L", im.size, 255))
    return rgba.convert("RGBa")


def cut(src, box, size, smooth):
    """Part box (fractional source pixels) of a premultiplied image, drawn at size.

    Same as canvas drawImage(im, x, y, w, h, 0, 0, W, H): an exact crop when nothing moves,
    bilinear like the default canvas smoothing, Lanczos where the page asked for "high"."""
    x0, y0, x1, y1 = box
    if all(float(v).is_integer() for v in box) and (x1 - x0, y1 - y0) == tuple(size):
        return src.crop(tuple(int(v) for v in box))
    if smooth:
        return src.resize(size, Image.LANCZOS, box=box, reducing_gap=3.0)
    return src.resize(size, Image.BILINEAR, box=box)


def unpremul(rgba_pm):
    """(RGB, alpha) of a premultiplied image, as getImageData returns them."""
    rgba = rgba_pm.convert("RGBA")
    return rgba.convert("RGB"), rgba.getchannel("A")


def encode_webp(im, alpha, icc, exact=False):
    """The smallest WebP of im + alpha that looks the same: alpha always exact, colours exact or
    with losses the eye cannot see (the rule of the light copies)."""
    whole = im.convert("RGB").copy()
    if alpha is not None:
        whole.putalpha(alpha)
    opts = {"icc_profile": icc} if icc else {}
    out = io.BytesIO()
    whole.save(out, "WEBP", **dict(UI_LOSSLESS, **opts))
    best = out.getvalue()
    if exact:
        return best
    lossy = io.BytesIO()
    whole.save(lossy, "WEBP", **dict(UI_LOSSY, **opts))
    lossy = lossy.getvalue()
    if len(lossy) < UI_LOSSY_WINS * len(best):
        back = Image.open(io.BytesIO(lossy))
        same_alpha = alpha is None or (back.mode == "RGBA" and back.getchannel("A").tobytes() == alpha.tobytes())
        if same_alpha and shown_psnr(im.convert("RGB"), back.convert("RGB"), alpha) >= UI_LOSSY_PSNR:
            best = lossy
    return best


def write_made(name, file, im, alpha, icc, exact=False, data=None):
    rel = made_path(name, file)
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if data is None:
        data = encode_webp(im, alpha, icc, exact)
    tmp = "%s.%d.tmp" % (path, os.getpid())
    with open(tmp, "wb") as f:
        f.write(data)
    os.replace(tmp, path)
    return rel.replace(os.sep, "/")


def r3(x):
    return round(float(x), 3)


def alpha_curve(curve):
    """PANEL_ALPHA as a table 0..255 (ALPHA_LUT of the page)."""
    t = [0] * 256
    for k in range(1, len(curve)):
        (a0, b0), (a1, b1) = curve[k - 1], curve[k]
        for a in range(a0, a1 + 1):
            t[a] = jsround(b0 + (b1 - b0) * (a - a0) / float(a1 - a0))
    return t


def phone_set(name, file, pm_cut, icc, steps):
    """Smaller copies of a phone cut-out (premultiplied, at full size) for srcset:
    [{w, h, avif, webp}, ...], narrowest first. file is "phone" or "icon-<key>"."""
    W, H = pm_cut.size
    widths = [w for w in steps if w < W]
    if not widths or widths[-1] * 1.15 < W < steps[-1]:
        widths.append(W)
    out = []
    for w in widths:
        size = (w, max(2, jsround(H * w / float(W))))
        rgb, a = unpremul(pm_cut if size == (W, H) else pm_cut.resize(size, Image.LANCZOS, reducing_gap=3.0))
        whole = rgb.copy()
        whole.putalpha(a)
        opts = {"icc_profile": icc} if icc else {}
        item = {"w": size[0], "h": size[1]}
        for fmt, ext, enc in (("AVIF", "avif", PHONE_AVIF), ("WEBP", "webp", PHONE_WEBP)):
            data = io.BytesIO()
            whole.save(data, fmt, **dict(enc, **opts))
            item[ext] = write_made(name, "%s-%d.%s" % (file, size[0], ext), None, None, None, data=data.getvalue())
        out.append(item)
    return out


def phone_hint(pm_cut, icc):
    """{lqip, color} of a phone cut-out (premultiplied), the stand-ins of its first frame:
    a tiny WebP with alpha and the average colour of what is visible, both plain sRGB."""
    rgb, a = unpremul(pm_cut)
    rgb = (to_srgb(rgb, icc) if icc else None) or rgb
    seen = rgb.copy()
    seen.putalpha(a)
    r, g, b, k = seen.convert("RGBa").resize((1, 1), Image.BOX).getpixel((0, 0))
    r, g, b = [min(255, round(v * 255.0 / k)) if k else 255 for v in (r, g, b)]
    W, H = pm_cut.size
    tiny = io.BytesIO()
    small = seen.convert("RGBa").resize((LQIP_WIDTH, max(1, round(LQIP_WIDTH * H / float(W)))),
                                       Image.LANCZOS, reducing_gap=3.0).convert("RGBA")
    small.save(tiny, "WEBP", **LQIP)
    return {"lqip": "data:image/webp;base64," + base64.b64encode(tiny.getvalue()).decode(),
            "color": "#%02x%02x%02x" % (r, g, b)}


def make_icons(name, s, im, alpha, icc, pm, out):
    """centerIcons + the icon cut-outs of buildMobileDesk (cutU)."""
    st, c = s["stage"], s["centers"]
    s0, ox, oy = fit(st, im.width, im.height)
    a_full = alpha if alpha is not None else Image.new("L", im.size, 255)
    icons = {}
    for ic in s["icons"]:
        cx = ic["x"] + ic["w"] / 2.0
        m = c["margin"]
        rx, ry, rw, rh = ic["x"] - m, ic["y"] - m, ic["w"] + 2 * m, ic["h"] + 2 * m
        cw, ch = max(2, jsround(rw / s0)), max(2, jsround(rh / s0))
        box = ((rx - ox) / s0, (ry - oy) / s0, (rx - ox) / s0 + rw / s0, (ry - oy) / s0 + rh / s0)
        seen = above(cut(a_full, box, (cw, ch), False), c["alpha_over"]).getbbox()
        if seen:
            found = rx + ((seen[0] + seen[2]) / 2.0) / cw * rw
            if abs(found - cx) < c["max_shift"]:
                cx = found
        p = s["pad"]
        x, y, w, h = cx - (ic["w"] + 2 * p) / 2.0, ic["y"] - p, ic["w"] + 2 * p, ic["h"] + 2 * p
        px, py, pw, ph = (x - ox) / s0, (y - oy) / s0, w / s0, h / s0
        size = (max(2, jsround(pw)), max(2, jsround(ph)))
        piece = cut(pm, (px, py, px + pw, py + ph), size, False)
        icons[ic["key"]] = {"cx": r3(cx), "rect": [r3(x), r3(y), r3(w), r3(h)],
                            "set": phone_set(name, "icon-" + ic["key"], piece, icc, PHONE_LADDER["icon"])}
        icons[ic["key"]].update(phone_hint(piece, icc))
    out["icons"] = icons


def make_phone(name, s, im, alpha, icc, pm, out):
    """The notes card / dock of the phone desk (boxCut of buildMobileDesk)."""
    st = s["stage"]
    W, H = im.width, im.height
    s0, ox, oy = fit(st, W, H)
    b = visible_box(alpha, s["box"]["alpha_over"], W, H, s["box"]["scan_size"])
    bad = b is None or (b[2] - b[0]) * (b[3] - b[1]) / float(W * H) > s["too_big"]
    if bad:
        fb = s["fallback"]
        b = [(fb[0] * st["width"] - ox) / s0, (fb[1] * st["height"] - oy) / s0,
             (fb[2] * st["width"] - ox) / s0, (fb[3] * st["height"] - oy) / s0]
    m = s["margin"]
    x0, y0, x1, y1 = max(0, b[0] - m), max(0, b[1] - m), min(W, b[2] + m), min(H, b[3] + m)
    size = (jsround(x1 - x0), jsround(y1 - y0))
    piece = cut(pm, (x0, y0, x1, y1), size, False)
    out["phone"] = {"rect": [r3(ox + x0 * s0), r3(oy + y0 * s0), r3((x1 - x0) * s0), r3((y1 - y0) * s0)],
                    "fallback": bool(bad), "set": phone_set(name, "phone", piece, icc, PHONE_LADDER["card"])}
    out["phone"].update(phone_hint(piece, icc))


def row_diffs(rgba):
    """rd[y] of getArt: mean |difference| of all four channels between row y and row y + 1."""
    w, h = rgba.size
    diff = ImageChops.difference(rgba.crop((0, 0, w, h - 1)), rgba.crop((0, 1, w, h)))
    means = [band.convert("F").resize((1, h - 1), Image.BOX).getdata() for band in diff.split()]
    return [sum(m[y] for m in means) / 4.0 for y in range(h - 1)] + [0.0]


def make_panel(name, s, im, alpha, icc, pm, out, srgb_pm):
    """A phone window panel (getArt): cut to its visible part, a smooth band to stretch, solid."""
    st, band = s["stage"], s["band"]
    W, H = im.width, im.height
    b = visible_box(alpha, s["box"]["alpha_over"], W, H, s["box"]["scan_size"])
    if b is None:
        raise ValueError("the panel is fully transparent")
    bw, bh = b[2] - b[0], b[3] - b[1]
    sc = min(1.0, band["max_width"] / float(bw))
    cw, ch = max(2, jsround(bw * sc)), max(2, jsround(bh * sc))
    s0, ox, oy = fit(st, W, H)
    L, T, R, B = ox + b[0] * s0, oy + b[1] * s0, ox + b[2] * s0, oy + b[3] * s0
    # The smooth band is looked for on the colours the page sees (sRGB), on a narrow copy.
    sw = min(cw, band["smooth_scan_width"])
    look = cut(srgb_pm, tuple(b), (cw, ch), True).resize((sw, ch), Image.BOX).convert("RGBA")
    rd = row_diffs(look)
    # notes_min_y in site.json is a share of the stage height, like .58 * IMG_H on the page.
    min_y = s["min_y"] * st["height"]
    row_min = max(0, min(ch - 2, jsround((min_y - T) / (B - T) * ch))) if min_y else 0
    best, y = [0, 0], row_min
    while y < ch - 1:
        if rd[y] < band["smooth_row_diff"]:
            y2 = y
            while y2 < ch - 1 and rd[y2] < band["smooth_row_diff"]:
                y2 += 1
            if y2 - y > best[1] - best[0]:
                best = [y, y2]
            y = y2
        else:
            y += 1
    ya, yb = best[0] + band["band_top_skip"], best[1] - band["band_bottom_skip"]
    if yb - ya < ch * band["band_min_share"]:
        ya = max(row_min, jsround(ch * band["band_start"]))
        yb = min(ch - 2, ya + jsround(ch * band["band_share"]))
    rgb, a = unpremul(cut(pm, tuple(b), (cw, ch), True))
    if s["curve"]:
        a = a.point(alpha_curve(s["curve"]))
    src = write_made(name, "panel.webp", rgb, a, icc)
    out["panel"] = {"src": src, "w": cw, "h": ch, "ya": ya, "yb": yb, "rect": [r3(L), r3(T), r3(R), r3(B)]}


def ladder_sizes(w, h, widths, top):
    """(width, height) of the smaller copies: every ladder width under top, and top itself."""
    sizes = [(x, max(1, jsround(h * x / float(w)))) for x in sorted(set(widths)) if x < top]
    return sizes + [(top, max(1, jsround(h * top / float(w))))]


def make_solid(name, s, im, alpha, icc, pm, out):
    """The wide panel with the less see-through alpha (solidUrl), with its ladder."""
    lut = alpha_curve(s["curve"])
    top = jsround(im.width * min(1.0, s["max_width"] / float(im.width)))
    copies = []
    for w, h in ladder_sizes(im.width, im.height, s["widths"], top):
        rgb, a = unpremul(pm if (w, h) == im.size else pm.resize((w, h), Image.LANCZOS, reducing_gap=3.0))
        src = write_made(name, "solid-%d.webp" % w, rgb, a.point(lut), icc)
        copies.append({"w": w, "h": h, "src": src})
    out["solid"] = copies


def make_wide(name, s, im, alpha, icc, pm, out):
    """Smaller copies of a big drawing, for screens that do not need every pixel."""
    copies = []
    full = ui_path(name) if out.get("webp") else os.path.join(UI_FOLDER, name)
    full_bytes = out.get("webp") or os.path.getsize(os.path.join(ROOT, UI_FOLDER, name))
    for w, h in ladder_sizes(im.width, im.height, s["widths"], im.width)[:-1]:
        rgb, a = (unpremul(pm.resize((w, h), Image.LANCZOS, reducing_gap=3.0)) if alpha is not None
                  else (im.resize((w, h), Image.LANCZOS, reducing_gap=3.0), None))
        data = encode_webp(rgb, a, icc)
        if len(data) >= full_bytes:
            break  # a bigger copy would only be heavier than the whole drawing
        copies.append({"w": w, "h": h, "src": write_made(name, "wide-%d.webp" % w, rgb, a, icc, data=data)})
    copies.append({"w": im.width, "h": im.height, "src": full.replace(os.sep, "/")})
    out["wide"] = copies


def make_desk(name, s, im, alpha, icc, pm, out):
    """The wide desk layer in widths for srcset: [{w, h, avif, webp}, ...], narrowest first,
    the last one at full size. Made from the premultiplied drawing, so edges get no dark rim."""
    full_webp = ui_path(name) if out.get("webp") else os.path.join(UI_FOLDER, name)
    opts = {"icc_profile": icc} if icc else {}
    copies = []
    for w, h in ladder_sizes(im.width, im.height, s["widths"], im.width):
        top = (w, h) == im.size
        rgb, a = unpremul(pm) if alpha is not None and top else (
            unpremul(pm.resize((w, h), Image.LANCZOS, reducing_gap=3.0)) if alpha is not None
            else (im if top else im.resize((w, h), Image.LANCZOS, reducing_gap=3.0), None))
        whole = rgb.convert("RGB").copy()
        if a is not None:
            whole.putalpha(a)
        item = {"w": w, "h": h}
        for fmt, ext, enc in (("AVIF", "avif", DESK_AVIF), ("WEBP", "webp", PHONE_WEBP)):
            if ext == "webp" and top:
                item[ext] = full_webp.replace(os.sep, "/")  # the light copy is already there
                continue
            data = io.BytesIO()
            whole.save(data, fmt, **dict(enc, **opts))
            item[ext] = write_made(name, "desk-%d.%s" % (w, ext), None, None, None, data=data.getvalue())
        copies.append(item)
    out["desk"] = copies


def make_close(name, s, im, alpha, icc, pm, out):
    """The close cross (cropArt): cut to its opaque part, at most max_size pixels."""
    b = visible_box(alpha, s["alpha_over"], im.width, im.height, s["scan_size"])
    if b is None:
        raise ValueError("the cross is fully transparent")
    bw, bh = b[2] - b[0], b[3] - b[1]
    k = min(1.0, s["max_size"] / float(max(bw, bh)))
    size = (max(1, jsround(bw * k)), max(1, jsround(bh * k)))
    rgb, a = unpremul(cut(pm, tuple(b), size, True))
    out["close"] = {"src": write_made(name, "close.webp", rgb, a, icc), "w": size[0], "h": size[1],
                    "ratio": round(bw / float(bh), 5)}


def make_note_buttons(name, s, im, alpha, icc, pm, out, srgb_pm):
    """Shapes of the selected note buttons: dark where the button is, clear on the paper."""
    st = s["stage"]
    nw, nh = im.width, im.height
    s0, ox, oy = fit(st, nw, nh)
    shapes = []
    for i, r in enumerate(s["rects"]):
        w, h = r[2] * st["width"] / 100.0, r[3] * st["height"] / 100.0
        l, t = r[0] * st["width"] / 100.0 - s["pad_x"] * w, r[1] * st["height"] / 100.0 - s["pad_y"] * h
        ax, ay = max(0.0, (l - ox) / s0), max(0.0, (t - oy) / s0)
        aw, ah = min(nw - ax, s["grow_x"] * w / s0), min(nh - ay, s["grow_y"] * h / s0)
        k = min(1.0, s["max_width"] / aw)
        W, H = jsround(aw * k), jsround(ah * k)
        rgb, _ = unpremul(cut(srgb_pm, (ax, ay, ax + aw, ay + ah), (W, H), True))

        def avg(x0, y0, x1, y1):
            return ImageStat.Stat(rgb.crop((x0, y0, x1, y1))).mean

        m = max(s["corner_min"], jsround(W * s["corner"]))
        cs = [avg(0, 0, m, m), avg(W - m, 0, W, m), avg(0, H - m, m, H), avg(W - m, H - m, W, H)]
        bg = [(cs[0][q] + cs[1][q] + cs[2][q] + cs[3][q]) / 4.0 for q in range(3)]
        c0, c1 = s["centre"]
        bl = avg(jsround(W * c0), jsround(H * c0), jsround(W * c1), jsround(H * c1))
        v = [bl[q] - bg[q] for q in range(3)]
        n2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2]
        if n2 < s["min_contrast"]:
            shapes.append(None)
            continue
        r_, g_, b_ = [band.convert("F") for band in rgb.split()]
        lo, span = s["ramp"]
        k255 = 255.0 * s["strength"]
        a = ImageMath.lambda_eval(
            lambda e: e["min"](e["max"](((e["r"] - bg[0]) * v[0] + (e["g"] - bg[1]) * v[1] + (e["b"] - bg[2]) * v[2])
                                        / n2 - lo, 0.0) / span, 1.0) * k255 + 0.5,
            r=r_, g=g_, b=b_).convert("L")
        black = Image.new("RGB", (W, H), (0, 0, 0))
        src = write_made(name, "note-button-%d.webp" % i, black, a, None, exact=True)
        shapes.append({"src": src, "w": W, "h": H,
                       "rect": [r3(ox + ax * s0), r3(oy + ay * s0), r3(aw * s0), r3(ah * s0)]})
    out["note_buttons"] = shapes


def make_clean(name, s, im, alpha, icc, pm, out, srgb_pm):
    """A book backing without the white paper around it (cleanedUrl)."""
    sc = min(1.0, s["max_width"] / float(im.width))
    w, h = jsround(im.width * sc), jsround(im.height * sc)
    small = pm if (w, h) == im.size else pm.resize((w, h), Image.LANCZOS, reducing_gap=3.0)
    look = srgb_pm if (w, h) == im.size else srgb_pm.resize((w, h), Image.LANCZOS, reducing_gap=3.0)
    rgb, a = unpremul(look)
    bands = rgb.split()
    light = ImageChops.lighter(below(a, s["alpha_under"]), ImageChops.multiply(ImageChops.multiply(
        above(bands[0], s["light_over"]), above(bands[1], s["light_over"])), above(bands[2], s["light_over"])))
    # Light pixels reached from the edge: one flood from a light frame around the picture.
    frame = Image.new("L", (w + 2, h + 2), 255)
    frame.paste(light, (1, 1))
    ImageDraw.floodfill(frame, (0, 0), 128, thresh=0)
    seen = frame.crop((1, 1, w + 1, h + 1)).point([255 if v == 128 else 0 for v in range(256)])
    # ... and one more ring: not yet seen, next to a seen pixel, still quite light (inner pixels only).
    near = Image.new("L", (w, h), 0)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        moved = Image.new("L", (w, h), 0)
        moved.paste(seen, (dx, dy))
        near = ImageChops.lighter(near, moved)
    pale = ImageChops.multiply(ImageChops.multiply(above(bands[0], s["grow_over"]), above(bands[1], s["grow_over"])),
                               above(bands[2], s["grow_over"]))
    inner = Image.new("L", (w, h), 0)
    if w > 2 and h > 2:
        inner.paste(255, (1, 1, w - 1, h - 1))
    grow = ImageChops.lighter(seen, ImageChops.multiply(ImageChops.multiply(near, pale), inner))
    rgb_out, a_out = unpremul(small)
    a_out = ImageChops.multiply(a_out, ImageChops.invert(grow))
    src = write_made(name, "clean.webp", rgb_out, a_out, icc)
    out["clean"] = {"src": src, "w": w, "h": h, "box": visible_box(a_out, s["box"]["alpha_over"], w, h, s["box"]["scan_size"])}


MAKERS = [("box", None), ("icons", make_icons), ("phone", make_phone), ("panel", make_panel), ("solid", make_solid),
          ("close", make_close), ("note_buttons", make_note_buttons), ("clean", make_clean), ("wide", make_wide),
          ("desk", make_desk)]
NEEDS_SRGB = {"panel", "note_buttons", "clean"}


def make_all(name, tasks, im, alpha, icc, entry):
    """Run the tasks of one drawing; add their results to its manifest entry."""
    out = dict(entry)
    pm = premul(im, alpha)
    srgb_pm = None
    if NEEDS_SRGB & set(tasks):
        srgb = (to_srgb(im, icc) if icc else None) or im
        srgb_pm = premul(srgb, alpha)
    if "box" in tasks:
        out["box"] = visible_box(alpha, tasks["box"]["alpha_over"], im.width, im.height, tasks["box"]["scan_size"])
    for task, maker in MAKERS:
        if maker and task in tasks:
            if task in NEEDS_SRGB:
                maker(name, tasks[task], im, alpha, icc, pm, out, srgb_pm)
            else:
                maker(name, tasks[task], im, alpha, icc, pm, out)
    return out


LIGHT_KEYS = ("hash", "width", "height", "webp")


def build_light(name, digest, src, im, alpha, icc):
    """The light copy web/assets/<name>.webp (when it is lighter); return its manifest entry."""
    entry = {"hash": digest, "width": im.width, "height": im.height}
    with open(src, "rb") as f:
        is_jpeg = f.read(3) == b"\xff\xd8\xff"  # some covers are JPEGs named .png
    whole = scaled(im, alpha, im.width)
    opts = {"icc_profile": icc} if icc else {}
    best = None
    if not is_jpeg:
        exact = io.BytesIO()
        whole.save(exact, "WEBP", **dict(UI_LOSSLESS, **opts))
        best = exact.getvalue()
    lossy = io.BytesIO()
    whole.save(lossy, "WEBP", **dict(UI_LOSSY, **opts))
    lossy = lossy.getvalue()
    if best is None or len(lossy) < UI_LOSSY_WINS * len(best):
        back = Image.open(io.BytesIO(lossy))
        same_alpha = alpha is None or (back.mode == "RGBA" and back.getchannel("A").tobytes() == alpha.tobytes())
        if same_alpha and (is_jpeg or shown_psnr(im, back.convert("RGB"), alpha) >= UI_LOSSY_PSNR):
            best = lossy
    if best is not None and len(best) <= UI_WORTH_IT * os.path.getsize(src):
        path = os.path.join(ROOT, ui_path(name))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        tmp = "%s.%d.tmp" % (path, os.getpid())
        with open(tmp, "wb") as f:
            f.write(best)
        os.replace(tmp, path)
        entry["webp"] = len(best)
    return entry


def build_ui(job):
    """Light copy and made files of one drawing from assets/.

    Return (name, manifest entry, warning or None, error or None); an error stops the build."""
    name, digest, light, tasks = job
    src = os.path.join(ROOT, UI_FOLDER, name)
    entry = dict(light) if light else {"hash": digest}
    step = "light copy"
    try:
        im, alpha, icc = open_picture(src)
        if not light:
            entry = build_light(name, digest, src, im, alpha, icc)
        step = "made files"
        entry = make_all(name, tasks, im, alpha, icc, entry)
        entry["made"] = made_key(digest, tasks, "webp" in entry)
        return name, entry, None, None
    except Animated:
        return name, entry, None, None
    except Exception as e:
        message = "%s/%s: no %s (%s: %s)" % (UI_FOLDER, name, step, type(e).__name__, e)
        if step == "made files" and set(tasks) - {"box"}:
            return name, entry, None, message
        return name, entry, message, None


def plan_ui(assets, old, force, tasks_of, box):
    """Split the drawings of assets/ into entries kept as they are and jobs to build."""
    known = old.get("ui") if isinstance(old.get("ui"), dict) else {}
    same = old.get("ui_settings") == UI_SETTINGS and not force
    ui, jobs = {}, []
    for name in assets:
        if name not in tasks_of:
            continue
        digest = file_hash(os.path.join(ROOT, UI_FOLDER, name))
        entry = known.get(name)
        tasks = dict(tasks_of[name], box=box)
        light = None
        if (same and isinstance(entry, dict) and entry.get("hash") == digest
                and isinstance(entry.get("width"), int) and isinstance(entry.get("height"), int)
                and ("webp" not in entry or os.path.isfile(os.path.join(ROOT, ui_path(name))))):
            light = {k: entry[k] for k in LIGHT_KEYS if k in entry}
        if (light and entry.get("made") == made_key(digest, tasks, "webp" in light)
                and all(os.path.isfile(os.path.join(ROOT, rel)) for rel in made_files(entry))):
            ui[name] = entry
        else:
            ui[name] = None
            jobs.append((name, digest, light, tasks))
    return ui, jobs


def ui_drawings(assets):
    """The drawings of assets/ that get a light copy and made files."""
    return [n for n in assets if os.path.splitext(n)[1].lower() in UI_EXT
            and os.path.getsize(os.path.join(ROOT, UI_FOLDER, n)) >= 1024]


def scan(warnings):
    """{folder: [file names]} for every picture folder, in the order the page shows them."""
    found = {}
    for folder in sorted(os.listdir(ROOT), key=natural_key):
        if folder.startswith(".") or folder in SKIP_FOLDERS or not os.path.isdir(os.path.join(ROOT, folder)):
            continue
        names = [n for n in os.listdir(os.path.join(ROOT, folder))
                 if not n.startswith(".") and os.path.isfile(os.path.join(ROOT, folder, n))
                 and os.path.splitext(n)[1].lower() in PIC_EXT | PLAIN_EXT | VIDEO_EXT]
        found[folder] = sorted(names, key=natural_key)
        for n in sorted(os.listdir(os.path.join(ROOT, folder)), key=natural_key):
            if os.path.splitext(n)[1].lower() in UNSUPPORTED_EXT:
                warnings.append("%s/%s: browsers cannot show this format, it is left out: upload a JPEG or PNG" % (folder, n))
            elif n in names and unicodedata.normalize("NFC", n) != n:
                warnings.append("%s/%s: unusual letters in the name may break the link: rename it" % (folder, n))
    return found


def load_manifest():
    """The previous manifest, or {} when it is missing or damaged (everything is then rebuilt)."""
    try:
        with open(MANIFEST, encoding="utf-8") as f:
            data = json.load(f)
        folders = data["folders"]
        ok = all(isinstance(entries, list) and all(isinstance(e, dict) and isinstance(e.get("name"), str) for e in entries)
                 for entries in folders.values())
        return data if ok else {}
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        return {}


def dump_manifest(folders, assets, ui, site_digest=None, books=None):
    """One line per picture: an upload changes only its own lines, so merges stay clean."""
    def one(value):
        return json.dumps(value, ensure_ascii=False, separators=(", ", ": "))
    lines = ["{", ' "version": 1,', ' "settings": %d,' % SETTINGS, ' "folders": {']
    names = list(folders)
    for i, folder in enumerate(names):
        lines.append("  %s: [" % one(folder))
        lines += ["   %s%s" % (one(e), "," if k < len(folders[folder]) - 1 else "")
                  for k, e in enumerate(folders[folder])]
        lines.append("  ]" + ("," if i < len(names) - 1 else ""))
    lines += [" },", ' "assets": [']
    lines += ["  %s%s" % (one(a), "," if k < len(assets) - 1 else "") for k, a in enumerate(assets)]
    lines += [" ],", ' "ui_settings": %d,' % UI_SETTINGS]
    if site_digest:
        lines += [' "ui_about": %s,' % one(UI_ABOUT),
                  ' "made_settings": %d,' % MADE_SETTINGS, ' "site_hash": %s,' % one(site_digest)]
    if books is not None:
        lines += [' "books": %s,' % one(books)]
    lines += [' "ui": {']
    names = [n for n in assets if ui.get(n)]
    lines += ["  %s: %s%s" % (one(n), one(ui[n]), "," if k < len(names) - 1 else "") for k, n in enumerate(names)]
    lines += [" }", "}", ""]
    return "\n".join(lines)


def plan(found, old, force):
    """Split the originals into entries kept as they are and jobs to build."""
    same_settings = old.get("settings") == SETTINGS and not force
    known = {(f, e["name"]): e for f, entries in old.get("folders", {}).items() for e in entries}
    folders, jobs, warnings = {}, [], []
    for folder, names in found.items():
        folders[folder] = []
        taken = {}
        for name in names:
            base, ext = os.path.splitext(name)
            ext = ext.lower()
            if ext in VIDEO_EXT:
                folders[folder].append({"name": name, "video": True})
                continue
            if ext in PLAIN_EXT:
                folders[folder].append({"name": name, "plain": True})
                continue
            key = base.lower()  # "Cat.jpg" and "cat.png" would both become cat.webp
            if key in taken:
                warnings.append("%s/%s has the same name as %s: shown as the original file, rename one of them"
                                % (folder, name, taken[key]))
                folders[folder].append({"name": name, "plain": True})
                continue
            taken[key] = name
            digest = file_hash(os.path.join(ROOT, folder, name))
            entry = known.get((folder, name))
            if same_settings and entry and entry.get("hash") == digest and entry.get("plain"):
                folders[folder].append(entry)  # animated or unreadable: nothing to build
            elif (same_settings and entry and entry.get("hash") == digest
                    and isinstance(entry.get("width"), int) and isinstance(entry.get("height"), int)
                    and entry.get("avif") == ladder(entry["width"])
                    and all(os.path.isfile(os.path.join(ROOT, rel))
                            for _, _, rel in outputs(folder, name, entry["width"], entry["height"]))):
                folders[folder].append(entry)
            else:
                folders[folder].append(name)  # placeholder, replaced by the built entry
                jobs.append((folder, name, digest))
    return folders, jobs, warnings


def expected_files(folders, ui):
    keep = set(ui_path(n) for n, e in ui.items() if e and "webp" in e)
    for e in ui.values():
        if e:
            keep.update(made_files(e))
    for folder, entries in folders.items():
        for e in entries:
            if "width" in e:
                keep.update(rel for _, _, rel in outputs(folder, e["name"], e["width"], e["height"]))
    return keep


def generated_folders(top):
    path = os.path.join(ROOT, top)
    if not os.path.isdir(path):
        return []
    return [os.path.join(path, f) for f in sorted(os.listdir(path)) if os.path.isdir(os.path.join(path, f))]


def stale_files(keep):
    """Generated files whose original is gone. Files directly in web/ and thumbs/ are not ours."""
    stale = []
    for top in (WEB, THUMBS):
        for folder in generated_folders(top):
            for dirpath, _, files in os.walk(folder):
                for n in files:
                    rel = os.path.relpath(os.path.join(dirpath, n), ROOT)
                    if rel not in keep and not n.startswith("."):
                        stale.append(rel)
    return stale


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--force", action="store_true", help="rebuild every picture")
    ap.add_argument("--check", action="store_true", help="change nothing; exit 1 if a build is needed")
    ap.add_argument("--jobs", type=int, default=os.cpu_count() or 2, help="parallel workers")
    args = ap.parse_args()
    if not (features.check("avif") and features.check("webp")):
        sys.exit("This Pillow cannot write AVIF and WebP: install Pillow >= 11.3")

    scan_warnings = []
    folders, jobs, warnings = plan(scan(scan_warnings), load_manifest(), args.force)
    warnings += scan_warnings
    assets_dir = os.path.join(ROOT, "assets")
    assets = []
    if os.path.isdir(assets_dir):
        assets = sorted((n for n in os.listdir(assets_dir)
                         if not n.startswith(".") and os.path.isfile(os.path.join(assets_dir, n))), key=natural_key)
    try:
        site = load_site()
        tasks_of = site_tasks(site, set(ui_drawings(assets)))
        books, cover_warnings = book_covers(site, assets)
        warnings += cover_warnings
        box = {"alpha_over": site["build"]["opaque_box"]["alpha_over"], "scan_size": site["build"]["opaque_box"]["scan_size"]}
    except (SiteError, KeyError, TypeError) as e:
        sys.exit("ERROR: %s" % e)
    for n in ui_drawings(assets):
        tasks_of.setdefault(n, {})
    ui, ui_jobs = plan_ui(assets, load_manifest(), args.force, tasks_of, box)

    if args.check:
        ready = {f: [e for e in entries if isinstance(e, dict)] for f, entries in folders.items()}
        stale = stale_files(expected_files(ready, ui))
        current = None
        if os.path.isfile(MANIFEST):
            with open(MANIFEST, encoding="utf-8") as f:
                current = f.read()
        if jobs or ui_jobs or stale or dump_manifest(ready, assets, ui, site_hash(site), books) != current:
            print("Build needed: %d picture(s) and %d drawing(s) to make, %d stale file(s)"
                  % (len(jobs), len(ui_jobs), len(stale)))
            sys.exit(1)
        print("Up to date")
        return

    built = {}
    if jobs:
        workers = max(1, min(args.jobs, len(jobs)))
        print("Building %d picture(s) with %d worker(s)" % (len(jobs), workers))
        with concurrent.futures.ProcessPoolExecutor(max_workers=workers) as pool:
            for n, (folder, entry, warning) in enumerate(pool.map(build_one, jobs), 1):
                built[jobs[n - 1][:2]] = entry
                if warning:
                    warnings.append(warning)
                if "width" in entry:
                    print("  [%d/%d] %s/%s  %dx%d" % (n, len(jobs), folder, entry["name"], entry["width"], entry["height"]))
                sys.stdout.flush()
    for folder in folders:
        done = []
        for e in folders[folder]:
            if isinstance(e, dict):
                done.append(e)
            elif built.get((folder, e)):
                done.append(built[(folder, e)])
        folders[folder] = done

    if ui_jobs:
        workers = max(1, min(args.jobs, len(ui_jobs)))
        print("Building light copies and made files of %d drawing(s) with %d worker(s)" % (len(ui_jobs), workers))
        # The busiest drawings first, so that they do not end up alone at the end.
        ui_jobs.sort(key=lambda j: (-len(j[3]) - ("wide" in j[3]) * 3 - ("desk" in j[3]) * 6, j[0]))
        errors = []
        with concurrent.futures.ProcessPoolExecutor(max_workers=workers) as pool:
            for name, entry, warning, error in pool.map(build_ui, ui_jobs):
                ui[name] = entry
                if warning:
                    warnings.append(warning)
                if error:
                    errors.append(error)
                light = ("%d -> %d KB" % (os.path.getsize(os.path.join(ROOT, UI_FOLDER, name)) // 1024, entry["webp"] // 1024)
                         if "webp" in entry else "kept as it is")
                made = len(made_files(entry))
                print("  %s/%s  %s%s" % (UI_FOLDER, name, light, ", %d made file(s)" % made if made else ""))
                sys.stdout.flush()
        if errors:
            for e in errors:
                print("ERROR: " + e)
            sys.exit("The drawings of the site could not be prepared: nothing is published")

    stale = stale_files(expected_files(folders, ui))
    for rel in stale:
        os.remove(os.path.join(ROOT, rel))
        print("  removed " + rel)
    for top in (WEB, THUMBS):
        for folder in generated_folders(top):
            for dirpath, _, _ in sorted(os.walk(folder), reverse=True):
                if not os.listdir(dirpath):
                    os.rmdir(dirpath)

    os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
    with open(MANIFEST + ".tmp", "w", encoding="utf-8") as f:
        f.write(dump_manifest(folders, assets, ui, site_hash(site), books))
    os.replace(MANIFEST + ".tmp", MANIFEST)

    pictures = [(f, e) for f, entries in folders.items() for e in entries if "width" in e]
    originals = sum(os.path.getsize(os.path.join(ROOT, f, e["name"])) for f, e in pictures)
    copies = sum(os.path.getsize(os.path.join(ROOT, rel)) for rel in expected_files(folders, {}))
    print("%d picture(s) in %d folder(s): originals %.1f MB, web copies %.1f MB; built %d, removed %d"
          % (len(pictures), len(folders), originals / 1e6, copies / 1e6,
             sum(1 for v in built.values() if v and "width" in v), len(stale)))
    light = [(n, e) for n, e in ui.items() if e and "webp" in e]
    if light:
        print("%d drawing(s) in %s/: originals %.1f MB, light copies %.1f MB"
              % (len(light), UI_FOLDER, sum(os.path.getsize(os.path.join(ROOT, UI_FOLDER, n)) for n, _ in light) / 1e6,
                 sum(e["webp"] for _, e in light) / 1e6))
    # In the GitHub Action a warning also shows on the run page.
    mark = "::warning::" if os.environ.get("GITHUB_ACTIONS") else "WARNING: "
    for w in warnings:
        print(mark + w)


if __name__ == "__main__":
    main()
