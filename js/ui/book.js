// The two books: covers, spreads and turning the pages.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $, DEBUG } from "../core/dom.js?v=4";
import { LANG, t } from "../core/i18n.js?v=4";
import { AEXT, MANV, REPICK, assetNames, firstOf, has, listViaGithub, manDir, manItem, pad, probe, variants, webOf } from "../media/manifest.js?v=4";
import { XGAP, closeAll, current, fitCard, layoutClose } from "./window.js?v=4";
import { uiCopy, uiSet } from "../media/asset.js?v=4";
import { isMob, viewSize } from "../layout/mode.js?v=4";
import { PANEL_BOX } from "./portfolio.js?v=4";
import { boxDone, cleanedUrl, opaqueBox } from "../media/canvas.js?v=4";
import { ARROW_EDGE, BOOK_FILL, arrowIW, sizeArrows } from "./arrows.js?v=4";
import { dprNow, phStyle, picChain } from "../media/pic.js?v=4";

const MATCH = {
  bgCover: (n) => has(n, "fish", "bg", "cover"),
  bgPages: (n) => has(n, "fish") && /page/.test(n),
  bgBack: (n) => has(n, "fish", "bg", "back"),
  spine: (n) => has(n, "fish", "spine"),
  coverFront: (n) =>
    has(n, "fish", "cover") && !n.includes("bg") && /front/.test(n),
  coverBack: (n) =>
    has(n, "fish", "cover") && !n.includes("bg") && /back/.test(n),
  tap: (n) => /tap/.test(n) && /hint/.test(n),
};
const langOk = (n) => {
  const m = n.replace(/\.[^.]+$/, "").match(/[-_](ru|en|es)$/);
  return !m || m[1] === LANG;
};
const TAPHINT = { dx: 0, dy: 0.08, w: 0.42 };
const FLIP_MS = 1150;
const FLIP_SOFT = 17;
const FLIP_STRIPS = 110;
function manBook(md, first, hint) {
  const pg = {},
    ok = (e) => !e.video && /\.(png|jpe?g|webp)$/i.test(e.name);
  md.list.forEach((e) => {
    const x = /^(\d{1,3})\.[^.]+$/.exec(e.name);
    if (x && ok(e) && !pg[+x[1]]) pg[+x[1]] = e;
  });
  const s = first === "auto" ? [0, 1, 2, 3, 4, 5, 6].find((i) => pg[i]) : first;
  let out = [];
  if (s !== undefined) for (let i = s; pg[i]; i++) out.push(pg[i]);
  if (!out.length && hint) out = md.list.filter(ok);
  return out.map((e) => manItem(md.dir, e, md.avif));
}
export function bookPick() {
  if (!bookItems.length) return false;
  const s = $("bookStage"),
    W = s.clientWidth || innerWidth,
    H = s.clientHeight || innerHeight,
    G = CUR.geo;
  let ph = G.pageH * H;
  if (pageRatio) ph = Math.min(ph, G.pageMaxW * W * pageRatio);
  const w = pageRatio ? ph / pageRatio : G.pageMaxW * W;
  if (w * dprNow() <= bookNeed * REPICK) return false;
  bookNeed = w * dprNow();
  bookPages = bookItems.map((it) => {
    const ch = picChain(it, w);
    ch.forEach((u, k) => {
      bookMeta[u] = it;
      if (ch[k + 1]) bookOrig[u] = ch[k + 1];
    });
    return ch[0];
  });
  return true;
}
export function bookSrc(u) {
  const im = $("bookImg"),
    it = bookMeta[u];
  im.style.aspectRatio = it && it.w ? it.w + "/" + it.h : "";
  phStyle(im, it || {}, "100% 100%");
  im.src = u;
}
const BOOKS = {
  monkey: {
    dir: "book",
    first: 3,
    bgCover: [],
    bgPages: ["assets/book-bg-pages.png"],
    bgBack: [],
    spine: ["assets/book-spine-shadow.png"],
    coverFront: ["assets/cover-front.png", "assets/cover-front.jpg"],
    coverBack: ["assets/cover-back.png", "assets/cover-back.jpg"],
    geo: {
      px: 0.514,
      py: 0.52,
      pageH: 0.578,
      pageMaxW: 0.6815,
      cx: 0.519,
      cy: 0.5195,
      backingH: 0.6315,
      bg: [0.15, 0.2036, 0.8875, 0.8371],
    },
  },
  fish: {
    dir: "book-fish",
    first: "auto",
    hintName: "fish",
    clean: true,
    bgCover: variants("fish-bg-cover"),
    bgPages: variants(
      "fish-bg-pages",
      "fish-bg-page",
      "fish-pages-bg",
      "fish-page-bg",
    ),
    bgBack: variants("fish-bg-back"),
    spine: variants("fish-spine-shadow"),
    coverFront: variants("fish-cover-front"),
    coverBack: variants("fish-cover-back"),
    geo: {
      px: 0.5125,
      py: 0.5231,
      pageH: 0.5684,
      pageMaxW: 0.869,
      cx: 0.513,
      cy: 0.5234,
      backingH: 0.604,
      bg: [0.06, 0.2214, 0.9675, 0.8271],
    },
  },
};
function getBook(key) {
  const l = LANG;
  if (key === "fish") {
    const b = BOOKS.fish;
    return {
      ...b,
      coverFront: [
        ...variants("fish-cover-front-" + l),
        ...variants("fish-cover-front"),
      ],
      coverBack: [
        ...variants("fish-cover-back-" + l),
        ...variants("fish-cover-back"),
      ],
    };
  }
  const b = BOOKS.monkey,
    ml = l === "en" ? "es" : l,
    ru = ml === "ru";
  return {
    ...b,
    dir: ru ? "book" : "book-" + ml,
    first: ru ? 3 : "auto",
    alt: ru ? null : { dir: "book", first: 3 },
    coverFront: [...variants("cover-front-" + ml), ...variants("cover-front")],
    coverBack: [...variants("cover-back-" + ml), ...variants("cover-back")],
  };
}
let CUR = getBook("monkey");
export let curBookKey = "monkey";
const BOOKIMGS = [
  "bgCover",
  "bgPages",
  "bgBack",
  "spineShadow",
  "coverFront",
  "coverBack",
  "tapHint",
];
BOOKIMGS.forEach((id) => {
  const e = $(id);
  e.addEventListener("error", () => {
    if (e._ui) return;
    e.dataset.ok = "";
    e.classList.remove("show");
    e.removeAttribute("src");
  });
});
const firstCache = {};
async function setFirst(img, list, name, matchKey, clean, token) {
  const ck = list.join("|") + "|" + (matchKey || "") + "|" + (clean ? 1 : 0);
  let src = firstCache[ck];
  const put = () => {
    if (token && token !== loadToken) return;
    if (src) {
      img.dataset.ok = "1";
      const c = uiCopy(src, 1);
      if (img.getAttribute("src") !== (c || src)) uiSet(img, src, 1);
    } else {
      img.removeAttribute("src");
      img.dataset.ok = "";
    }
  };
  if (src !== undefined) {
    put();
    return src;
  }
  let u = await firstOf(list);
  if (!u && matchKey) {
    const names = await assetNames();
    const hits = names.filter(
      (n) => MATCH[matchKey](n.toLowerCase()) && langOk(n.toLowerCase()),
    );
    for (const h of hits) {
      const cand = "assets/" + encodeURIComponent(h);
      if (await probe(cand)) {
        u = cand;
        break;
      }
    }
  }
  if (u) {
    src = clean ? await cleanedUrl(u) : u;
    console.log(name, "->", u);
  } else {
    src = "";
    if (list.length)
      console.warn(name, "NOT FOUND:", list.slice(0, 3).join(", "));
  }
  // "Not found" is remembered only when the manifest answered it; without the
  // manifest it may be a network failure, so the next opening looks again.
  if (src || MANV) firstCache[ck] = src;
  put();
  return src;
}
let bookItems = [];
let bookNeed = 0;
let bookMeta = {};
export let bookPages = [];
let bookOrig = {};
export let state = 0;
let pageRatio = 0;
let pagesReady = Promise.resolve();
let spreadReady = Promise.resolve();
let pagesPending = false;
let loadToken = 0;
export let busy = false;
let flipRaf = 0;
let flipTimer = 0;
let fmt = null;
async function findPage(dir, i, broad) {
  if (fmt) {
    const u = dir + "/" + pad(i, fmt.w) + "." + fmt.ext;
    if (await probe(u)) return u;
    if (!broad) return null;
  }
  const widths = broad ? [2, 1, 3] : [2];
  const exts = broad ? AEXT : ["png", "jpg", "jpeg", "webp"];
  const cand = [];
  widths.forEach((w) =>
    exts.forEach((ext) =>
      cand.push({ w, ext, u: dir + "/" + pad(i, w) + "." + ext }),
    ),
  );
  const res = await Promise.all(cand.map((c) => probe(c.u)));
  const k = res.indexOf(true);
  if (k < 0) return null;
  fmt = { w: cand[k].w, ext: cand[k].ext };
  return cand[k].u;
}
async function loadBookFrom(dir, first, hint) {
  const md = await manDir(dir);
  if (md) return manBook(md, first, hint);
  let list = [];
  fmt = null;
  let start = first;
  if (start === "auto") {
    start = null;
    const found = await Promise.all(
      [0, 1, 2, 3, 4, 5].map((i) => findPage(dir, i, false)),
    );
    const k = found.findIndex((u) => u);
    if (k >= 0) start = k;
    else {
      for (let i = 0; i <= 6 && start === null; i++) {
        if (await findPage(dir, i, true)) start = i;
      }
    }
    fmt = null;
  }
  if (start !== null) {
    let i = start;
    while (i <= 400) {
      const idx = [...Array(8).keys()].map((k) => i + k);
      const urls = await Promise.all(
        idx.map((n) => findPage(dir, n, list.length === 0)),
      );
      let stop = false;
      for (const u of urls) {
        if (!u) {
          stop = true;
          break;
        }
        list.push(u);
      }
      if (stop) break;
      i += 8;
    }
  }
  if (!list.length && hint) list = await listViaGithub(dir, hint);
  return list;
}
const pageCache = {};
async function loadBook(token) {
  const ck = CUR.dir + "|" + (CUR.alt ? CUR.alt.dir : "");
  const hit = pageCache[ck];
  if (hit) {
    if (token === loadToken) {
      pageRatio = hit.ratio;
      if (hit.items) {
        // Manifest book: pick the page copies again for this screen.
        bookItems = hit.items;
        bookPick();
      } else {
        bookOrig = hit.orig;
        bookPages = hit.pages;
      }
    }
    return;
  }
  let ratio = 0;
  let list = await loadBookFrom(CUR.dir, CUR.first, CUR.hintName);
  if (!list.length && CUR.alt && token === loadToken)
    list = await loadBookFrom(CUR.alt.dir, CUR.alt.first, null);
  if (token !== loadToken) return;
  if (list.length && list[0].url) {
    bookItems = list;
    pageRatio = list[0].w ? list[0].h / list[0].w : 0;
    bookPick();
    if (!pageRatio && bookPages.length) {
      const im = await loadImg(bookPages[0]);
      if (im && token === loadToken)
        pageRatio = im.naturalHeight / im.naturalWidth;
    }
    if (token === loadToken && pageRatio)
      pageCache[ck] = { items: list, ratio: pageRatio };
    return;
  }
  bookOrig = {};
  let pages = list;
  if (list.length && (await probe(webOf(list[0])))) {
    pages = list.map((u) => {
      const w = webOf(u);
      bookOrig[w] = u;
      return w;
    });
  }
  if (token !== loadToken) return;
  bookPages = pages;
  if (pages.length) {
    await new Promise((r) => {
      const im = new Image();
      im.onload = () => {
        ratio = im.naturalHeight / im.naturalWidth;
        r();
      };
      im.onerror = r;
      im.src = pages[0];
    });
    if (token !== loadToken) return;
    pageRatio = ratio;
    pageCache[ck] = { pages, orig: bookOrig, ratio };
  }
}
function bookKinds(W, H) {
  const G = CUR.geo,
    K = {},
    p = PANEL_BOX
      ? parseFloat(getComputedStyle($("bookPanel")).paddingTop) || 0
      : 0,
    f = $("coverFront");
  [
    ["front", "coverFront"],
    ["back", "coverBack"],
  ].forEach(([k, id]) => {
    const c = $(id).naturalWidth ? $(id) : f;
    if (c.naturalWidth) {
      const h = G.backingH * H,
        w = (h * c.naturalWidth) / c.naturalHeight;
      K[k] = {
        l: G.cx * W - w / 2,
        t: G.cy * H - h / 2,
        r: G.cx * W + w / 2,
        b: G.cy * H + h / 2,
        p,
      };
    }
  });
  if (G.bg)
    K.mid = {
      l: G.bg[0] * W,
      t: G.bg[1] * H,
      r: G.bg[2] * W,
      b: G.bg[3] * H,
      p: 0,
    };
  return K;
}
function layoutBookBox() {
  const b = $("book"),
    st = b.style;
  st.left = st.top = st.width = st.height = "";
  if (current !== "book") return;
  const B = b.getBoundingClientRect(),
    W = B.width,
    H = B.height;
  if (!W || !H) return;
  const V = viewSize(),
    K = bookKinds(W, H),
    x = $("book").querySelector(".winclose"),
    xw = x.offsetWidth,
    my = x.offsetHeight + XGAP * xw + Math.max(4, 0.12 * xw),
    P0 = $("pstage").clientWidth,
    e = ARROW_EDGE * P0,
    A = boxDone["assets/arrow-right.png"],
    aw = A ? (arrowIW(A, P0) * (A.x1 - A.x0)) / A.w : 0;
  let Smax = Infinity;
  [K.front, K.mid].forEach((k) => {
    if (!k) return;
    const w =
      k === K.mid && isMob() ? CUR.geo.pageMaxW * W : k.r - k.l + 2 * k.p;
    Smax = Math.min(
      Smax,
      (V.H - 2 * my - 2 * k.p) / (k.b - k.t),
      (isMob() ? V.W - (2 * my) / 3 : V.W - 4 * e - 2 * aw) / w,
      (V.W - 2 * Math.max(4, 0.12 * xw)) / (k.r - k.l + 2 * k.p),
    );
  });
  const S = isFinite(Smax) ? Math.max(1, 1 + BOOK_FILL * (Smax - 1)) : 1,
    r =
      K[
        state === 0
          ? "front"
          : state === lastState() && bookPages.length
            ? "back"
            : "mid"
      ] || K.mid;
  if (!r) return;
  const P = b.offsetParent.getBoundingClientRect(),
    L = V.W / 2 - ((r.l + r.r) / 2) * S,
    T = V.H / 2 - ((r.t + r.b) / 2) * S;
  st.left = L - P.left + "px";
  st.top = T - P.top + "px";
  st.width = W * S + "px";
  st.height = H * S + "px";
  const c = $("bookCount").style,
    bot = V.H / 2 + ((r.b - r.t) * S) / 2 + r.p,
    ch = 1.3 * (parseFloat(getComputedStyle($("bookCount")).fontSize) || 0);
  c.bottom = "auto";
  c.top = bot + Math.max(0, (Math.min(my, V.H - bot) - ch) / 2) - T + "px";
}
export function setBookH() {
  layoutBookBox();
  const s = $("bookStage");
  const W = s.clientWidth,
    H = s.clientHeight;
  if (!W || !H) return;
  const G = CUR.geo;
  let ph = G.pageH * H;
  if (pageRatio) ph = Math.min(ph, G.pageMaxW * W * pageRatio);
  s.style.setProperty("--ph", ph + "px");
  s.style.setProperty("--ch", G.backingH * H + "px");
  s.style.setProperty("--px", G.px * 100 + "%");
  s.style.setProperty("--py", G.py * 100 + "%");
  s.style.setProperty("--bx", G.cx * 100 + "%");
  s.style.setProperty("--by", G.cy * 100 + "%");
  s.style.setProperty("--hx", (G.cx + TAPHINT.dx) * 100 + "%");
  s.style.setProperty("--hy", (G.cy + TAPHINT.dy) * 100 + "%");
  s.style.setProperty("--hw", TAPHINT.w * W + "px");
  layoutBookArrows();
}
async function layoutBookArrows() {
  const s = $("bookStage"),
    W = s.clientWidth,
    H = s.clientHeight,
    P = $("pstage").clientWidth;
  if (!W || !H || !P) return;
  const gw = await sizeArrows($("bookArrL"), $("bookArrR"), P);
  if (!gw) return;
  const b = $("book").getBoundingClientRect(),
    r = s.getBoundingClientRect(),
    S = $("stage").getBoundingClientRect(),
    V = viewSize(),
    G = CUR.geo,
    e = ARROW_EDGE * P,
    cx = V.W / 2,
    half =
      Math.max(G.pageMaxW * W, G.bg ? (G.bg[2] - G.bg[0]) * b.width : 0) / 2;
  const lx = Math.max(e, Math.min(S.left + e, cx - half - e - gw)),
    rx = Math.min(V.W - e - gw, Math.max(S.right - e - gw, cx + half + e)),
    L = $("bookArrL").style,
    R = $("bookArrR").style;
  L.left = lx - b.left + "px";
  R.left = rx - b.left + "px";
  R.right = "auto";
  L.top = R.top = V.H / 2 - b.top + "px";
}
export function layoutBookPanel() {
  const w = $("bookPanel"),
    c = [$("coverFront"), $("coverBack")].find((e) =>
      e.classList.contains("show"),
    );
  w.classList.toggle(
    "show",
    !!(
      current === "book" &&
      PANEL_BOX &&
      c &&
      c.naturalWidth &&
      $("bookPanelImg").getAttribute("src")
    ),
  );
  if (!w.classList.contains("show")) return;
  const r = w.getBoundingClientRect(),
    C = c.getBoundingClientRect(),
    p = parseFloat(getComputedStyle(w).paddingTop) || 0;
  fitCard(
    $("bookPanelImg"),
    PANEL_BOX,
    C.left - r.left - p,
    C.top - r.top - p,
    C.width + 2 * p,
    C.height + 2 * p,
  );
}
export function bookRect() {
  const c = [$("coverFront"), $("coverBack")].find((e) =>
    e.classList.contains("show"),
  );
  if (c) {
    if (!c.naturalWidth) return null;
    const C = c.getBoundingClientRect(),
      p = $("bookPanel").classList.contains("show")
        ? parseFloat(getComputedStyle($("bookPanel")).paddingTop) || 0
        : 0;
    return {
      left: C.left - p,
      top: C.top - p,
      right: C.right + p,
      bottom: C.bottom + p,
    };
  }
  const g = $("bgPages"),
    b = g.classList.contains("show") ? boxDone[g.getAttribute("src")] : null;
  if (b && !b.guess) {
    const r = g.getBoundingClientRect();
    return {
      left: r.left + (b.x0 / b.w) * r.width,
      top: r.top + (b.y0 / b.h) * r.height,
      right: r.left + (b.x1 / b.w) * r.width,
      bottom: r.top + (b.y1 / b.h) * r.height,
    };
  }
  const im = $("bookImg");
  if (!im.classList.contains("show") || !im.naturalWidth) return null;
  if (g.classList.contains("show") && g.getAttribute("src"))
    opaqueBox(g.getAttribute("src")).then(() => {
      if (current === "book") layoutClose();
    });
  return im.getBoundingClientRect();
}
["coverFront", "coverBack"].forEach((id) =>
  $(id).addEventListener("load", () => {
    layoutBookPanel();
    layoutClose();
  }),
);
$("bookImg").addEventListener("load", () => layoutClose());
export function lastState() {
  return bookPages.length + 1;
}
export function preloadNeighbours() {
  [state, state + 1, state - 2].forEach((i) => {
    if (i >= 0 && i < bookPages.length) loadImg(bookPages[i]);
  });
}
function renderBook() {
  setBookH();
  const front = state === 0,
    back = state === lastState() && bookPages.length > 0,
    mid = !front && !back;
  const on = (el, f) => el.classList.toggle("show", f && el.dataset.ok === "1");
  on($("bgCover"), front);
  on($("bgPages"), mid);
  on($("bgBack"), back);
  on($("spineShadow"), mid);
  on($("tapHint"), front);
  $("coverFront").classList.toggle(
    "show",
    front && $("coverFront").dataset.ok === "1",
  );
  $("coverBack").classList.toggle(
    "show",
    back && $("coverBack").dataset.ok === "1",
  );
  $("bookImg").classList.toggle("show", mid);
  $("bookPrev").classList.toggle("show", !front);
  $("bookNext").classList.toggle("show", mid);
  $("bookArrL").classList.toggle("show", !front);
  $("bookArrR").classList.toggle(
    "show",
    !back && (bookPages.length > 0 || pagesPending),
  );
  if (mid) {
    bookSrc(bookPages[state - 1]);
    let msg = state + " / " + bookPages.length;
    if (DEBUG && $("bgPages").dataset.ok !== "1")
      msg += "  (no pages backing found)";
    $("bookCount").textContent = msg;
  } else $("bookCount").textContent = "";
  if (front && bookPages.length) loadImg(bookPages[0]);
  if (mid) preloadNeighbours();
  layoutBookPanel();
  layoutClose();
}
$("bookImg").addEventListener("error", () => {
  const cur = bookPages[state - 1],
    o = cur && bookOrig[cur];
  if (o && $("bookImg").getAttribute("src") === cur) {
    bookPages[state - 1] = o;
    $("bookImg").src = o;
  }
});
export function clearFlip() {
  cancelAnimationFrame(flipRaf);
  clearTimeout(flipTimer);
  busy = false;
  document.querySelectorAll(".flipcanvas").forEach((e) => e.remove());
}
const imgCache = {};
export function loadImg(u) {
  return (
    imgCache[u] ||
    (imgCache[u] = new Promise((r) => {
      const done = (im) => {
        (im.decode ? im.decode() : Promise.resolve())
          .catch(() => {})
          .then(() => r(im));
      };
      const im = new Image();
      im.onload = () => done(im);
      im.onerror = () => {
        const o = bookOrig[u];
        if (!o) {
          r(null);
          return;
        }
        loadImg(o).then(r);
      };
      im.src = u;
    }).then((im) => {
      // A failed load is not remembered: the next turn to this page tries again.
      if (!im) delete imgCache[u];
      return im;
    }))
  );
}
function flip(oi, ni, dir) {
  const s = $("bookStage"),
    G = CUR.geo;
  const h = parseFloat(getComputedStyle($("bookImg")).height);
  if (!h) return false;
  const w = (h * ni.naturalWidth) / ni.naturalHeight;
  const hw = w / 2,
    d = dir > 0 ? 1 : -1,
    fwd = d > 0,
    N = FLIP_STRIPS,
    sw = hw / N;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cv = document.createElement("canvas");
  cv.className = "flipcanvas";
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.left = G.px * 100 + "%";
  cv.style.top = G.py * 100 + "%";
  cv.style.width = w + "px";
  cv.style.height = h + "px";
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  s.append(cv);
  const seg = (img, srcL, srcW, dstL, dstW, dy, dh) => {
    const k = img.naturalWidth / w;
    ctx.drawImage(
      img,
      srcL * k,
      0,
      srcW * k,
      img.naturalHeight,
      dstL,
      dy,
      dstW,
      dh,
    );
  };
  const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const phi = new Float32Array(N),
    uu = new Float32Array(N + 1);
  const frame = (p) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(ni, 0, 0, w, h);
    if (p >= 1) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(fwd ? 0 : hw, 0, hw, h);
    ctx.clip();
    ctx.drawImage(oi, 0, 0, w, h);
    ctx.restore();
    const A = 180 * ease(p),
      amp = Math.sin(Math.PI * p);
    uu[0] = 0;
    for (let k = 0; k < N; k++) {
      const xx = k / (N - 1);
      const a = Math.min(180, Math.max(0, A + amp * FLIP_SOFT * xx));
      phi[k] = a;
      uu[k + 1] = uu[k] + sw * Math.cos((a * Math.PI) / 180);
    }
    const edge = hw + d * uu[N],
      sinA = Math.sin((A * Math.PI) / 180);
    const dirS = A < 90 ? d : -d,
      sa = 0.24 * sinA,
      sd = w * 0.13;
    if (sa > 0.004) {
      const gx = dirS > 0 ? edge : edge - sd;
      const g = ctx.createLinearGradient(edge, 0, edge + dirS * sd, 0);
      g.addColorStop(0, "rgba(30,18,8," + sa.toFixed(3) + ")");
      g.addColorStop(1, "rgba(30,18,8,0)");
      ctx.fillStyle = g;
      ctx.fillRect(gx, 0, sd, h);
    }
    const lift = h * 0.02 * sinA,
      dy = -lift,
      dh = h + 2 * lift;
    for (let k = 0; k < N; k++) {
      const xa = hw + d * uu[k],
        xb = hw + d * uu[k + 1];
      const left = Math.min(xa, xb),
        dw = Math.abs(xb - xa) + 1.3;
      if (phi[k] < 90)
        seg(oi, fwd ? hw + k * sw : hw - (k + 1) * sw, sw, left, dw, dy, dh);
      else seg(ni, fwd ? hw - (k + 1) * sw : hw + k * sw, sw, left, dw, dy, dh);
    }
    const xl = Math.min(hw, edge),
      xr = Math.max(hw, edge);
    if (xr - xl > 1) {
      const g2 = ctx.createLinearGradient(hw, 0, edge, 0);
      g2.addColorStop(0, "rgba(30,18,8," + (0.1 * sinA).toFixed(3) + ")");
      g2.addColorStop(1, "rgba(30,18,8," + (0.3 * sinA).toFixed(3) + ")");
      ctx.fillStyle = g2;
      ctx.fillRect(xl, dy, xr - xl, dh);
    }
  };
  frame(0);
  const t0 = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / FLIP_MS);
    frame(p);
    if (p < 1) {
      flipRaf = requestAnimationFrame(tick);
      return;
    }
    cv.style.transition = "opacity .16s linear";
    requestAnimationFrame(() => {
      cv.style.opacity = "0";
    });
    flipTimer = setTimeout(() => {
      cv.remove();
      busy = false;
    }, 190);
  };
  flipRaf = requestAnimationFrame(tick);
  return true;
}
function fade() {
  const s = $("bookStage");
  s.classList.remove("fade");
  void s.offsetWidth;
  s.classList.add("fade");
}
export async function bookStep(d) {
  if (busy) return;
  if (state === 0 && d > 0) {
    enterBook();
    return;
  }
  const n = state + d;
  if (n < 0 || n > lastState()) return;
  const isMid = (k) => k >= 1 && k <= bookPages.length;
  if (isMid(state) && isMid(n)) {
    busy = true;
    const token = loadToken;
    const [oi, ni] = await Promise.all([
      loadImg(bookPages[state - 1]),
      loadImg(bookPages[n - 1]),
    ]);
    // While the pages loaded, the book may have been closed or another book
    // opened (openBook raises loadToken and resets busy itself).
    if (token !== loadToken) return;
    if (current !== "book") {
      busy = false;
      return;
    }
    state = n;
    renderBook();
    if (!oi || !ni || !flip(oi, ni, d)) busy = false;
  } else {
    state = n;
    renderBook();
    fade();
  }
}
const imgReady = (im) =>
  im.dataset.ok === "1" && im.getAttribute("src")
    ? im.decode
      ? im.decode().catch(() => {})
      : new Promise((r) => {
          if (im.complete) r();
          else {
            im.addEventListener("load", r, { once: true });
            im.addEventListener("error", r, { once: true });
          }
        })
    : Promise.resolve();
export async function openBook(key) {
  clearFlip();
  key = BOOKS[key] ? key : "monkey";
  curBookKey = key;
  CUR = getBook(key);
  $("book").classList.toggle("monkeybook", key !== "fish");
  state = 0;
  bookPages = [];
  bookOrig = {};
  bookItems = [];
  bookNeed = 0;
  bookMeta = {};
  pageRatio = 0;
  pagesPending = true;
  const token = ++loadToken;
  [
    ...BOOKIMGS,
    "bookImg",
    "bookPanel",
    "bookArrL",
    "bookArrR",
    "bookPrev",
    "bookNext",
  ].forEach((id) => $(id).classList.remove("show"));
  BOOKIMGS.forEach((id) => {
    $(id).dataset.ok = "";
  });
  $("bookImg").removeAttribute("src");
  $("bookStage").classList.remove("fade");
  layoutClose();
  $("bookCount").textContent = t("book_load");
  const hn = CUR.hintName,
    cl = !!CUR.clean,
    set = (id, list, name, mk, c) => setFirst($(id), list, name, mk, c, token);
  let go;
  const gate = new Promise((r) => {
    go = r;
  });
  pagesReady = gate.then(() => loadBook(token));
  spreadReady = gate
    .then(() =>
      Promise.all([
        set("bgPages", CUR.bgPages, "backing: pages", hn && "bgPages", cl),
        set("bgBack", CUR.bgBack, "backing: back", hn && "bgBack", cl),
        set("spineShadow", CUR.spine, "spine shadow", hn && "spine", false),
        set("coverBack", CUR.coverBack, "back cover", hn && "coverBack", false),
      ]),
    )
    .then(() => {
      if (token !== loadToken) return;
      const g = $("bgPages"),
        u = g.getAttribute("src");
      return Promise.all([
        g.dataset.ok === "1" && u ? opaqueBox(u) : null,
        imgReady(g),
        imgReady($("spineShadow")),
      ]);
    });
  await Promise.all([
    set("bgCover", CUR.bgCover, "backing: cover", hn && "bgCover", cl),
    set("coverFront", CUR.coverFront, "front cover", hn && "coverFront", false),
    set("tapHint", variants("tap-hint"), "tap hint", "tap", false),
  ]);
  if (token !== loadToken || current !== "book") return;
  await Promise.all([
    imgReady($("coverFront")),
    imgReady($("bgCover")),
    opaqueBox("assets/arrow-right.png"),
  ]);
  if (token !== loadToken || current !== "book") return;
  go();
  renderBook();
  fade();
  $("bookCount").textContent = t("book_load");
  await pagesReady;
  if (token !== loadToken || current !== "book") return;
  pagesPending = false;
  if (state === 0) {
    renderBook();
    if (!bookPages.length)
      $("bookCount").textContent = t("book_none") + CUR.dir + "/";
  }
}
async function enterBook() {
  const token = loadToken,
    ok = () => token === loadToken && current === "book" && state === 0;
  await Promise.all([pagesReady, spreadReady]);
  if (!ok()) return;
  if (!bookPages.length) {
    $("bookCount").textContent = t("book_none") + CUR.dir + "/";
    return;
  }
  await loadImg(bookPages[0]);
  if (!ok()) return;
  state = 1;
  renderBook();
  fade();
}
$("coverFront").addEventListener("click", (e) => {
  e.stopPropagation();
  enterBook();
});
function pageHit(e) {
  const r = $("bookImg").getBoundingClientRect();
  return (
    e.clientX >= r.left &&
    e.clientX <= r.right &&
    e.clientY >= r.top &&
    e.clientY <= r.bottom
  );
}
$("bookPrev").addEventListener("click", (e) => {
  e.stopPropagation();
  e.currentTarget.blur();
  if (!pageHit(e)) {
    closeAll();
    return;
  }
  bookStep(-1);
});
$("bookNext").addEventListener("click", (e) => {
  e.stopPropagation();
  e.currentTarget.blur();
  if (!pageHit(e)) {
    closeAll();
    return;
  }
  bookStep(1);
});
$("bookArrL").addEventListener("click", (e) => {
  e.stopPropagation();
  e.currentTarget.blur();
  bookStep(-1);
});
$("bookArrR").addEventListener("click", (e) => {
  e.stopPropagation();
  e.currentTarget.blur();
  bookStep(1);
});
