// The page part of data/site.json. tools/page-markup.mjs writes it into index.html
// as <script type="application/json" id="site">, so it is here at once, with no request.
export const SITE = JSON.parse(document.getElementById("site").textContent);
