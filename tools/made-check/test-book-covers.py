# Checks how tools/gallery.py finds the book covers in assets/ (books.*.covers).
#   python3 tools/made-check/test-book-covers.py
# Uses data/site.json and the file names of assets/; changes nothing. Exit 1 on a failure.
import copy
import importlib.util
import os
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
spec = importlib.util.spec_from_file_location("gallery", os.path.join(ROOT, "tools", "gallery.py"))
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)

site = g.load_site()
assets = sorted(os.listdir(os.path.join(ROOT, "assets")))
bad = 0


def check(what, ok):
    global bad
    print(("ok    " if ok else "FAIL  ") + what)
    bad += not ok


def covers(names, s=site):
    return g.book_covers(s, names)


# The names written by hand in data/site.json before the build found them (ec34f5f).
today = {
    "monkey": {"front": {"ru": "cover-front.png", "en": "cover-front-es.jpg", "es": "cover-front-es.jpg"},
               "back": {"ru": "cover-back.png", "en": "cover-back.png", "es": "cover-back.png"}},
    "fish": {p: {"ru": "fish-cover-%s-ru.jpg" % p, "en": "fish-cover-%s-en.jpg" % p, "es": "fish-cover-%s-es.png" % p}
             for p in ("front", "back")},
}
found, warnings = covers(assets)
check("today's assets give the covers of ec34f5f", found == today and not warnings)

found, _ = covers(assets + ["cover-front-ru.png"])
check("a new cover-front-ru.png is taken for ru only",
      found["monkey"]["front"] == {"ru": "cover-front-ru.png", "en": "cover-front-es.jpg", "es": "cover-front-es.jpg"})

found, _ = covers(assets + ["cover-back-es.JPG"])
check("cover-back-es.JPG is taken for en and es (cover_lang en -> es)",
      found["monkey"]["back"] == {"ru": "cover-back.png", "en": "cover-back-es.JPG", "es": "cover-back-es.JPG"})

found, _ = covers(assets + ["cover-front-ru.jpg", "cover-front-ru.png"])
check("png wins over jpg (build.book_covers.exts order)", found["monkey"]["front"]["ru"] == "cover-front-ru.png")

found, warnings = covers([a for a in assets if a != "fish-cover-front-es.png"])
check("without fish-cover-front-es.png es falls back to fish-cover-front.jpg",
      found["fish"]["front"]["es"] == "fish-cover-front.jpg" and not warnings)

found, warnings = covers([a for a in assets if not a.startswith("cover-back")])
check("no back cover at all: null and one warning per language",
      found["monkey"]["back"] == {"ru": None, "en": None, "es": None} and len(warnings) == 3)

broken = copy.deepcopy(site)
del broken["build"]["book_covers"]
try:
    covers(assets, broken)
    check("no build.book_covers is an error", False)
except g.SiteError:
    check("no build.book_covers is an error", True)

sys.exit(1 if bad else 0)
