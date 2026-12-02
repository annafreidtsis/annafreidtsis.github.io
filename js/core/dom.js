// Small helpers for the page elements.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.

export const $ = (id) => document.getElementById(id);
export const DEBUG = location.search.includes("debug");
if (DEBUG) document.body.classList.add("debug");
document.addEventListener("mouseup", (e) => {
  const b = e.target.closest("button");
  if (b && b.closest(".tablet")) b.blur();
});
$("tablet").addEventListener("scroll", () => {
  const f = $("tablet");
  if (f.scrollTop || f.scrollLeft) {
    f.scrollTop = 0;
    f.scrollLeft = 0;
  }
});
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
