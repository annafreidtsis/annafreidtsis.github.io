// Raises the cache number ?v=N of the script and the styles, everywhere at once.
// GitHub Pages lets browsers keep files for 10 minutes; a new number makes them fetch the new files,
// and one number on every import keeps a browser from mixing modules of two versions.
// Run once, in the commit that goes to main:  node tools/bump-version.mjs
// Check that all script links use one number: node tools/bump-version.mjs --check
// Do not run it in every local commit: it rewrites the import lines of all modules.
import fs from "fs";
import path from "path";

const root = new URL("..", import.meta.url).pathname;
const files = [
  "index.html",
  ...fs.readdirSync(path.join(root, "js"), { recursive: true }).filter((f) => f.endsWith(".js")).map((f) => path.join("js", f)),
];
const JS = /(\.js\?v=)(\d+)(")/g,
  CSS = /(css\/site\.css\?v=)(\d+)(")/g;
const text = Object.fromEntries(files.map((f) => [f, fs.readFileSync(path.join(root, f), "utf8")]));
const nums = new Set(files.flatMap((f) => [...text[f].matchAll(JS)].map((m) => m[2])));
if (nums.size !== 1) {
  console.error(`script links use ${nums.size} numbers: ${[...nums].join(", ")}`);
  for (const f of files) {
    const own = new Set([...text[f].matchAll(JS)].map((m) => m[2]));
    if (own.size) console.error(`  ${f}: ${[...own].join(", ")}`);
  }
  process.exit(1);
}
const n = +[...nums][0];
if (process.argv.includes("--check")) {
  console.log(`script version: ?v=${n} everywhere`);
  process.exit(0);
}
for (const f of files) {
  let s = text[f].replace(JS, (_, a, v, b) => a + (n + 1) + b);
  if (f === "index.html") s = s.replace(CSS, (_, a, v, b) => a + (+v + 1) + b);
  if (s !== text[f]) fs.writeFileSync(path.join(root, f), s);
}
console.log(`script ?v=${n} -> ?v=${n + 1}; styles raised by one`);
