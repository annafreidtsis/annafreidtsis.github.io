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
The drawings in assets/ are never resized or cropped here (the page measures them);
img/ belongs to tools/img.py.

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

from PIL import Image, ImageChops, ImageCms, ImageOps, ImageStat, features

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


def build_ui(job):
    """Light copy of one drawing from assets/; return (name, manifest entry, warning or None)."""
    name, digest = job
    src = os.path.join(ROOT, UI_FOLDER, name)
    entry = {"hash": digest}
    try:
        with open(src, "rb") as f:
            is_jpeg = f.read(3) == b"\xff\xd8\xff"  # some covers are JPEGs named .png
        im, alpha, icc = open_picture(src)
        entry["width"], entry["height"] = im.width, im.height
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
        return name, entry, None
    except Animated:
        return name, entry, None
    except Exception as e:
        return name, entry, "%s/%s: no light copy (%s)" % (UI_FOLDER, name, e)


def plan_ui(assets, old, force):
    """Split the drawings of assets/ into entries kept as they are and jobs to build."""
    known = old.get("ui") if isinstance(old.get("ui"), dict) else {}
    same = old.get("ui_settings") == UI_SETTINGS and not force
    ui, jobs = {}, []
    for name in assets:
        path = os.path.join(ROOT, UI_FOLDER, name)
        if os.path.splitext(name)[1].lower() not in UI_EXT or os.path.getsize(path) < 1024:
            continue
        digest = file_hash(path)
        entry = known.get(name)
        if (same and isinstance(entry, dict) and entry.get("hash") == digest
                and ("webp" not in entry or os.path.isfile(os.path.join(ROOT, ui_path(name))))):
            ui[name] = entry
        else:
            ui[name] = None
            jobs.append((name, digest))
    return ui, jobs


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


def dump_manifest(folders, assets, ui):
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
    lines += [" ],", ' "ui_settings": %d,' % UI_SETTINGS, ' "ui": {']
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
    ui, ui_jobs = plan_ui(assets, load_manifest(), args.force)

    if args.check:
        ready = {f: [e for e in entries if isinstance(e, dict)] for f, entries in folders.items()}
        stale = stale_files(expected_files(ready, ui))
        current = None
        if os.path.isfile(MANIFEST):
            with open(MANIFEST, encoding="utf-8") as f:
                current = f.read()
        if jobs or ui_jobs or stale or dump_manifest(ready, assets, ui) != current:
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
        print("Building light copies of %d drawing(s) with %d worker(s)" % (len(ui_jobs), workers))
        with concurrent.futures.ProcessPoolExecutor(max_workers=workers) as pool:
            for name, entry, warning in pool.map(build_ui, ui_jobs):
                ui[name] = entry
                if warning:
                    warnings.append(warning)
                print("  %s/%s  %s" % (UI_FOLDER, name, "%d -> %d KB" % (
                    os.path.getsize(os.path.join(ROOT, UI_FOLDER, name)) // 1024, entry["webp"] // 1024)
                    if "webp" in entry else "kept as it is"))
                sys.stdout.flush()

    stale = stale_files(expected_files(folders, ui))
    for rel in stale:
        os.remove(os.path.join(ROOT, rel))
        print("  removed " + rel)
    for top in (WEB, THUMBS):
        for folder in generated_folders(top):
            if not os.listdir(folder):
                os.rmdir(folder)

    os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
    with open(MANIFEST + ".tmp", "w", encoding="utf-8") as f:
        f.write(dump_manifest(folders, assets, ui))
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
    for w in warnings:
        print("WARNING: " + w)


if __name__ == "__main__":
    main()
