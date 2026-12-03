// Checks that data/site.json holds the same numbers as the page code today.
//   node tools/made-check/check-site-json.mjs [git revision]
// Reads index.html, css/** and js/** of the work tree (or of the revision). The code is
// first brought to one plain form (no spaces, double quotes, no trailing commas, "0.5"
// for ".5", "x=>" for "(x)=>"), so the check works on the old one-line script and on the
// prettier-formatted modules alike. Named constants are evaluated from the code; numbers
// written inside the functions are found as the exact piece of code that uses them.
// Prints one line per check; exit 1 on a mismatch. Checks whose code the page no longer
// has (it reads the manifest or data/site.json now) print "gone" and do not fail.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import vm from "node:vm";

const root = new URL("../../", import.meta.url);
const rev = process.argv[2];
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });
function walk(dir) {
  let out = [];
  let names = [];
  try { names = readdirSync(new URL(dir, root)); } catch { return out; }
  for (const n of names.sort()) {
    const rel = dir + "/" + n;
    if (statSync(new URL(rel, root)).isDirectory()) out = out.concat(walk(rel));
    else if (/\.(js|mjs|css)$/.test(n)) out.push(rel);
  }
  return out;
}
const files = rev
  ? git("ls-tree", "-r", "--name-only", rev, "--", "index.html", "js", "css").split("\n").filter(f => f === "index.html" || /\.(js|mjs|css)$/.test(f))
  : ["index.html", ...walk("js"), ...walk("css")];
const read = f => (rev ? git("show", rev + ":" + f) : readFileSync(new URL(f, root), "utf8"));
const plain = t => t
  .replace(/\s+/g, m => " ")
  .replace(/ (?![\w$])|(?<![\w$]) /g, "")
  .replace(/'/g, '"')
  .replace(/,([\]})])/g, "$1")
  .replace(/(?<![\w$.])\.(\d)/g, "0.$1")
  .replace(/\(([\w$]+)\)=>/g, "$1=>")
  .replace(/;}/g, "}");
// One plain text per file, joined with a marker no piece of code can contain.
const html = files.map(f => plain(read(f))).join("\u0000");
// data/site.json of the revision, or of the work tree if the revision has none yet.
let siteText;
try { siteText = rev ? git("show", rev + ":data/site.json") : null; } catch { siteText = null; }
const site = JSON.parse(siteText || readFileSync(new URL("data/site.json", root), "utf8"));
let bad = 0;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function check(what, ok, detail) {
  console.log((ok ? "ok    " : "DIFF  ") + what + (ok ? "" : "  " + detail));
  if (!ok) bad++;
}
// Constants: find the declaration "const NAME=..." (it may also declare other names),
// cut it at its own ";" and evaluate it. Each name is looked for on its own.
function statement(name) {
  const m = new RegExp("(?:const|let|var) (?:[\\w$]+=[^;\\u0000]*?,)*?" + name + "=").exec(html);
  if (!m) throw new Error("not found: " + name);
  let depth = 0, q = null, i = m.index;
  for (; i < html.length; i++) {
    const c = html[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "`") q = c;
    else if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) depth--;
    else if ((c === ";" || c === "\u0000") && depth === 0) break;
  }
  return html.slice(m.index, i).replace(/^(const|let|var) /, "var ");
}
function konst(names) {
  const out = {};
  for (const n of names) {
    const ctx = {};
    vm.runInNewContext(statement(n) + ";this.v=" + n, ctx);
    out[n] = ctx.v;
  }
  return out;
}
// Pieces of code are matched without brackets "(" ")", which prettier adds or drops.
const bare = t => t.replace(/[()]/g, "");
const bareHtml = bare(html);
// A check whose code is no longer in the page is "gone" (the page now takes the value
// from the manifest or from data/site.json), not a difference: it is listed and
// counted apart. A difference is the same code with another value in it.
let gone = 0;
const skip = what => { console.log("gone  " + what); gone++; };
const VAL = "QqvalQq";
const code = what => (parts, ...vals) => {
  const exact = bare(plain(String.raw(parts, ...vals)));
  const n = bareHtml.split(exact).length - 1;
  if (n === 1) return check(what, true);
  const any = bare(plain(parts.join(VAL))).split(VAL).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^,;{}\\[\\]\\u0000]{1,80}?");
  if (n === 0 && !new RegExp(any).test(bareHtml)) return skip(what);
  check(what, false, n ? "code found " + n + " times: " + exact : "other value in: " + exact);
};
// A constant that is no longer declared in the page code is gone too.
// A constant made from SITE (data/site.json in index.html) is gone as well.
function has(...names) {
  try { konst(names); } catch { return false; }
  return true;
}

if (has("IMG_W", "IMG_H")) {
  const { IMG_W, IMG_H } = konst(["IMG_W", "IMG_H"]);
  check("stage.width / height = IMG_W / IMG_H", same([site.stage.width, site.stage.height], [IMG_W, IMG_H]), [IMG_W, IMG_H]);
} else skip("stage.width / height = IMG_W / IMG_H");
if (has("ICONS")) {
  const { ICONS } = konst(["ICONS"]);
  check("desk_icons.icons = ICONS", same(site.desk_icons.icons, ICONS), JSON.stringify(ICONS));
} else skip("desk_icons.icons = ICONS");
if (has("MPAD")) check("phone_desk.icon_pad = MPAD", site.build.phone_desk.icon_pad === konst(["MPAD"]).MPAD, konst(["MPAD"]).MPAD);
else skip("phone_desk.icon_pad = MPAD");
if (has("FB_NOTES", "FB_DOCK")) {
  const fb = konst(["FB_NOTES", "FB_DOCK"]);
  check("phone_desk.notes_fallback = FB_NOTES", same(site.build.phone_desk.notes_fallback, fb.FB_NOTES), fb.FB_NOTES);
  check("phone_desk.dock_fallback = FB_DOCK", same(site.build.phone_desk.dock_fallback, fb.FB_DOCK), fb.FB_DOCK);
} else skip("phone_desk.notes_fallback / dock_fallback = FB_NOTES / FB_DOCK");
if (has("PANEL_ALPHA")) check("panel_alpha.curve = PANEL_ALPHA", same(site.build.panel_alpha.curve, konst(["PANEL_ALPHA"]).PANEL_ALPHA), "");
else skip("panel_alpha.curve = PANEL_ALPHA");
if (has("NBTN")) check("note_buttons.rects = NBTN", same(site.build.note_buttons.rects, konst(["NBTN"]).NBTN), "");
else skip("note_buttons.rects = NBTN");
if (has("NOTE_SEL")) check("note_buttons.strength = NOTE_SEL", site.build.note_buttons.strength === konst(["NOTE_SEL"]).NOTE_SEL, "");
else skip("note_buttons.strength = NOTE_SEL");
if (has("XBAR", "XGAP")) {
  const xb = konst(["XBAR", "XGAP"]);
  check("close_button.bar / gap = XBAR / XGAP", same([site.build.close_button.bar, site.build.close_button.gap], [xb.XBAR, xb.XGAP]), "");
} else skip("close_button.bar / gap = XBAR / XGAP");

const S = site, B = site.build, ob = B.opaque_box, ic = B.icon_centers, pd = B.phone_desk, pp = B.phone_panels, nb = B.note_buttons, cb = B.close_button, bc = B.book_clean;
code("opaque_box.alpha_over (scanBoxOnce)")`if(p[(j*w+i)*4+3]>${ob.alpha_over}){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}}if(x1>=0){res({w:W,h:H`;
code("opaque_box.scan_size (scanBoxOnce)")`const s=Math.min(1,${ob.scan_size}/Math.max(W,H));`;
code("opaque_box.scan_size (cropArt)")`H=im.naturalHeight,s=Math.min(1,${ob.scan_size}/Math.max(W,H)),w=`;
code("icon_centers.margin")`oy=(IMG_H-im.naturalHeight*s0)/2,M=${ic.margin};`;
code("icon_centers.alpha_over")`if(p[(j*cw+i)*4+3]>${ic.alpha_over}){if(i<x0)x0=i;if(i>x1)x1=i}`;
code("icon_centers.max_shift")`if(Math.abs(cx-(ic.x+ic.w/2))<${ic.max_shift})ic.cx=cx`;
code("phone_desk.fallback_if_box_over")`((b.x1-b.x0)*(b.y1-b.y0))/(b.w*b.h)>${String(pd.fallback_if_box_over).replace(/^0\./, ".")};`;
code("phone_desk.box_margin")`const m=${pd.box_margin};const x0=Math.max(0,b.x0-m)`;
code("panel_alpha.wide_max_width (solidUrl)")`const sc=Math.min(1,${B.panel_alpha.wide_max_width}/im.naturalWidth)`;
code("phone_panels.max_width")`sc=Math.min(1,${pp.max_width}/bw)`;
code("phone_panels.smooth_scan_width")`const sw=Math.min(cw,${pp.smooth_scan_width})`;
code("phone_panels.smooth_row_diff")`if(rd[y]<${pp.smooth_row_diff}){let y2=y;while(y2<ch-1&&rd[y2]<${pp.smooth_row_diff})y2++;`;
code("phone_panels.band_* ")`let ya=best[0]+${pp.band_top_skip},yb=best[1]-${pp.band_bottom_skip};if(yb-ya<ch*${pp.band_min_share}){ya=Math.max(rowMin,Math.round(ch*${String(pp.band_start).replace(/^0\./, ".")}));yb=Math.min(ch-2,ya+Math.round(ch*${String(pp.band_share).replace(/^0\./, ".")}))}`;
code("phone_panels.notes_min_y")`getArt(url,id==='notes'?${String(pp.notes_min_y).replace(/^0\./, ".")}*IMG_H:0)`;
code("close_button.alpha_over / max_size")`cropArt(u,${cb.alpha_over},${cb.max_size})`;
const f = v => String(v).replace(/^0\./, ".");
code("note_buttons.pad_x / pad_y")`l=s[0]*IMG_W/100-${f(nb.pad_x)}*w,t=s[1]*IMG_H/100-${f(nb.pad_y)}*h`;
code("note_buttons.grow_x / grow_y / max_width")`aw=Math.min(nw-ax,${nb.grow_x}*w/s0),ah=Math.min(nh-ay,${nb.grow_y}*h/s0),k=Math.min(1,${nb.max_width}/aw)`;
code("note_buttons.corner / corner_min")`const m=Math.max(${nb.corner_min},Math.round(W*${f(nb.corner)}))`;
code("note_buttons.centre")`bl=avg(Math.round(W*${f(nb.centre[0])}),Math.round(H*${f(nb.centre[0])}),Math.round(W*${f(nb.centre[1])}),Math.round(H*${f(nb.centre[1])}))`;
code("note_buttons.min_contrast")`if(len<${nb.min_contrast})return;`;
code("note_buttons.ramp")`a=Math.max(0,Math.min(1,(f-${f(nb.ramp[0])})/${f(nb.ramp[1])}))`;
code("book_clean.max_width")`const sc=Math.min(1,${bc.max_width}/im.naturalWidth)`;
code("book_clean.alpha_under / light_over")`const light=i=>p[i+3]<${bc.alpha_under}||(p[i]>${bc.light_over}&&p[i+1]>${bc.light_over}&&p[i+2]>${bc.light_over})`;
code("book_clean.grow_over")`&&p[i]>${bc.grow_over}&&p[i+1]>${bc.grow_over}&&p[i+2]>${bc.grow_over})grow[k]=1`;

// The page part of data/site.json that tools/page-markup.mjs writes into index.html.
const embed = /<script type="application\/json" id="site">([\s\S]*?)<\/script>/.exec(read("index.html"));
if (embed) {
  const drop = v => Array.isArray(v) ? v.map(drop) : v && typeof v === "object"
    ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== "_about").map(([k, x]) => [k, drop(x)])) : v;
  const { build, ...page } = site;
  const want = drop(page);
  let got = null;
  try { got = JSON.parse(embed[1]); } catch {}
  check("index.html script#site = data/site.json without build and _about notes", same(got, want), "run node tools/page-markup.mjs");
}

const d = S.drawings;
code("drawings.notes_layer / icons_layer / dock_layer")`['assets/${d.icons_layer}','assets/${d.notes_layer}','assets/${d.dock_layer}'].map(loadIm)`;
code("drawings.folder_panel")`folderBlank:['assets/${d.folder_panel}']`;
code("drawings.portfolio_panel")`portfolioBg:['assets/${d.portfolio_panel}'`;
code("drawings.notes_panel")`const NOTES_ART_URL='assets/${d.notes_panel}';`;
code("drawings.close")`firstOf(variants('${d.close.replace(/\.png$/, "")}'))`;
code("drawings.arrow")`async function sizeArrows(prev,next,W){const A=await opaqueBox('assets/${d.arrow}');`;
code("books.monkey backing.pages / spine")`bgPages:['assets/${S.books.monkey.backing.pages}'],bgBack:`;
code("books.monkey spine")`spine:['assets/${S.books.monkey.spine}'],coverFront:`;
code("books.fish clean / backing.pages / spine")`clean:${S.books.fish.clean},bgCover:variants('fish-bg-cover'),bgPages:variants('${S.books.fish.backing.pages.replace(/\.png$/, "")}'`;
code("books.fish spine")`spine:variants('${S.books.fish.spine.replace(/\.png$/, "")}')`;
if (gone) console.log(`${gone} check(s) gone: the page no longer has that code`);
console.log(bad ? `${bad} difference(s)` : "data/site.json matches the page code" + (rev ? " at " + rev : ""));
process.exit(bad ? 1 : 0);
