// Checks that data/site.json holds the same numbers as the page (index.html) today.
//   node tools/made-check/check-site-json.mjs
// Named constants are evaluated from the page; numbers written inside the canvas functions
// are found as the exact piece of code that uses them. Prints one line per check; exit 1 on a mismatch.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../../", import.meta.url);
const html = readFileSync(new URL("index.html", root), "utf8");
const site = JSON.parse(readFileSync(new URL("data/site.json", root), "utf8"));
let bad = 0;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function check(what, ok, detail) {
  console.log((ok ? "ok    " : "DIFF  ") + what + (ok ? "" : "  " + detail));
  if (!ok) bad++;
}
// Constants: take "const NAME=...;" from the page and evaluate it.
function konst(names) {
  const re = new RegExp("(?:const|let) " + names[0] + "=[^\\n]*?;(?=\\s*(?:const|let|function|async|\\n|$))");
  const m = html.match(re);
  if (!m) throw new Error("not found: " + names[0]);
  const ctx = {};
  vm.runInNewContext(m[0].replace(/^(const|let) /, "var ") + ";this.out={" + names.join(",") + "}", ctx);
  return ctx.out;
}
const code = (what, piece) => check(what, html.split(piece).length === 2, "code not found once: " + piece);

const { IMG_W, IMG_H } = konst(["IMG_W", "IMG_H"]);
check("stage.width / height = IMG_W / IMG_H", same([site.stage.width, site.stage.height], [IMG_W, IMG_H]), [IMG_W, IMG_H]);
const { ICONS } = konst(["ICONS"]);
check("desk_icons.icons = ICONS", same(site.desk_icons.icons, ICONS), JSON.stringify(ICONS));
check("phone_desk.icon_pad = MPAD", site.build.phone_desk.icon_pad === konst(["MPAD"]).MPAD, konst(["MPAD"]).MPAD);
const fb = konst(["FB_NOTES", "FB_DOCK"]);
check("phone_desk.notes_fallback = FB_NOTES", same(site.build.phone_desk.notes_fallback, fb.FB_NOTES), fb.FB_NOTES);
check("phone_desk.dock_fallback = FB_DOCK", same(site.build.phone_desk.dock_fallback, fb.FB_DOCK), fb.FB_DOCK);
check("panel_alpha.curve = PANEL_ALPHA", same(site.build.panel_alpha.curve, konst(["PANEL_ALPHA"]).PANEL_ALPHA), "");
check("note_buttons.rects = NBTN", same(site.build.note_buttons.rects, konst(["NBTN"]).NBTN), "");
check("note_buttons.strength = NOTE_SEL", site.build.note_buttons.strength === konst(["NOTE_SEL"]).NOTE_SEL, "");
const xb = konst(["XBAR", "XGAP"]);
check("close_button.bar / gap = XBAR / XGAP", same([site.build.close_button.bar, site.build.close_button.gap], [xb.XBAR, xb.XGAP]), "");

const S = site, B = site.build, ob = B.opaque_box, ic = B.icon_centers, pd = B.phone_desk, pp = B.phone_panels, nb = B.note_buttons, cb = B.close_button, bc = B.book_clean;
code("opaque_box.alpha_over (scanBoxOnce)", `if(p[(j*w+i)*4+3]>${ob.alpha_over}){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}}if(x1>=0){res({w:W,h:H`);
code("opaque_box.scan_size (scanBoxOnce)", `const s=Math.min(1,${ob.scan_size}/Math.max(W,H));`);
code("opaque_box.scan_size (cropArt)", `H=im.naturalHeight,s=Math.min(1,${ob.scan_size}/Math.max(W,H)),w=`);
code("icon_centers.margin", `oy=(IMG_H-im.naturalHeight*s0)/2,M=${ic.margin};`);
code("icon_centers.alpha_over", `if(p[(j*cw+i)*4+3]>${ic.alpha_over}){if(i<x0)x0=i;if(i>x1)x1=i}`);
code("icon_centers.max_shift", `if(Math.abs(cx-(ic.x+ic.w/2))<${ic.max_shift})ic.cx=cx`);
code("phone_desk.fallback_if_box_over", `((b.x1-b.x0)*(b.y1-b.y0))/(b.w*b.h)>${String(pd.fallback_if_box_over).replace(/^0\./, ".")};`);
code("phone_desk.box_margin", `const m=${pd.box_margin};const x0=Math.max(0,b.x0-m)`);
code("panel_alpha.wide_max_width (solidUrl)", `const sc=Math.min(1,${B.panel_alpha.wide_max_width}/im.naturalWidth)`);
code("phone_panels.max_width", `sc=Math.min(1,${pp.max_width}/bw)`);
code("phone_panels.smooth_scan_width", `const sw=Math.min(cw,${pp.smooth_scan_width})`);
code("phone_panels.smooth_row_diff", `if(rd[y]<${pp.smooth_row_diff}){let y2=y;while(y2<ch-1&&rd[y2]<${pp.smooth_row_diff})y2++;`);
code("phone_panels.band_* ", `let ya=best[0]+${pp.band_top_skip},yb=best[1]-${pp.band_bottom_skip};if(yb-ya<ch*${pp.band_min_share}){ya=Math.max(rowMin,Math.round(ch*${String(pp.band_start).replace(/^0\./, ".")}));yb=Math.min(ch-2,ya+Math.round(ch*${String(pp.band_share).replace(/^0\./, ".")}))}`);
code("phone_panels.notes_min_y", `getArt(url,id==='notes'?${String(pp.notes_min_y).replace(/^0\./, ".")}*IMG_H:0)`);
code("close_button.alpha_over / max_size", `cropArt(u,${cb.alpha_over},${cb.max_size})`);
const f = v => String(v).replace(/^0\./, ".");
code("note_buttons.pad_x / pad_y", `l=s[0]*IMG_W/100-${f(nb.pad_x)}*w,t=s[1]*IMG_H/100-${f(nb.pad_y)}*h`);
code("note_buttons.grow_x / grow_y / max_width", `aw=Math.min(nw-ax,${nb.grow_x}*w/s0),ah=Math.min(nh-ay,${nb.grow_y}*h/s0),k=Math.min(1,${nb.max_width}/aw)`);
code("note_buttons.corner / corner_min", `const m=Math.max(${nb.corner_min},Math.round(W*${f(nb.corner)}))`);
code("note_buttons.centre", `bl=avg(Math.round(W*${f(nb.centre[0])}),Math.round(H*${f(nb.centre[0])}),Math.round(W*${f(nb.centre[1])}),Math.round(H*${f(nb.centre[1])}))`);
code("note_buttons.min_contrast", `if(len<${nb.min_contrast})return;`);
code("note_buttons.ramp", `a=Math.max(0,Math.min(1,(f-${f(nb.ramp[0])})/${f(nb.ramp[1])}))`);
code("book_clean.max_width", `const sc=Math.min(1,${bc.max_width}/im.naturalWidth)`);
code("book_clean.alpha_under / light_over", `const light=i=>p[i+3]<${bc.alpha_under}||(p[i]>${bc.light_over}&&p[i+1]>${bc.light_over}&&p[i+2]>${bc.light_over})`);
code("book_clean.grow_over", `&&p[i]>${bc.grow_over}&&p[i+1]>${bc.grow_over}&&p[i+2]>${bc.grow_over})grow[k]=1`);

const d = S.drawings;
code("drawings.notes_layer / icons_layer / dock_layer", `['assets/${d.icons_layer}','assets/${d.notes_layer}','assets/${d.dock_layer}'].map(loadIm)`);
code("drawings.folder_panel", `folderBlank:['assets/${d.folder_panel}']`);
code("drawings.portfolio_panel", `portfolioBg:['assets/${d.portfolio_panel}'`);
code("drawings.notes_panel", `const NOTES_ART_URL='assets/${d.notes_panel}';`);
code("drawings.close", `firstOf(variants('${d.close.replace(/\.png$/, "")}'))`);
code("drawings.arrow", `async function sizeArrows(prev,next,W){const A=await opaqueBox('assets/${d.arrow}');`);
code("books.monkey backing.pages / spine", `bgPages:['assets/${S.books.monkey.backing.pages}'],bgBack:['assets/book-bg-back.png'],spine:['assets/${S.books.monkey.spine}']`);
code("books.fish clean / backing.pages / spine", `clean:${S.books.fish.clean},bgCover:variants('fish-bg-cover'),bgPages:variants('${S.books.fish.backing.pages.replace(/\.png$/, "")}'`);
code("books.fish spine", `spine:variants('${S.books.fish.spine.replace(/\.png$/, "")}')`);
console.log(bad ? `${bad} difference(s)` : "data/site.json matches index.html");
process.exit(bad ? 1 : 0);
