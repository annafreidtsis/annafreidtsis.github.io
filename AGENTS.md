# Notes for agents and developers

Portfolio site of the illustrator Anna Freidtsis, served by GitHub Pages from `main` (https://annafreidtsis.github.io/). No build step for the page and no framework.

## How the site is made

- Page data: edit `data/site.json` (numbers, icons, places) and `data/texts.json` (words), then run `node tools/page-markup.mjs`: it writes the generated parts of `index.html` (the embedded `<script type="application/json" id="site">` read by `js/core/data.js`, and the first-frame markup: the start script that picks the phone layout when `phone.desk_media` does not match, desk icons and labels, the desk background, the desk drawings, the whole phone desk with its cut-outs from `web/manifest.json`, notes card words). Never edit between the `page-markup` markers by hand; `--check` tells if `index.html` is out of date, and the GitHub Action runs it after `tools/gallery.py` on every change.
- `index.html` is the markup. The styles are `css/site.css`, the script is native ES modules in `js/` with no bundler: `js/main.js` is the start, `core/` (dom helpers, later queue, language), `layout/` (desk or phone mode), `media/` (manifest, pictures, video), `ui/` (one file per window or part of the desk). `index.html` loads `js/main.js` as `type="module"` in `<head>` with a `modulepreload` line for every other module and a `preload` for `data/texts.json` and `web/manifest.json`. Modules do not run from `file://`; open the site through a local web server.
- GitHub Pages lets browsers keep any file for 10 minutes. The script and the styles carry a cache number `?v=N` (every `import` in `js/`, every `modulepreload`, `js/main.js` and `css/site.css` in `index.html`). Do not change it in local work: the one who puts changes to `main` raises it once, in that commit, with `node tools/bump-version.mjs`. `node tools/bump-version.mjs --check` tells if all script links use one number; with two numbers a browser may mix modules of two versions and the page breaks.
- The page is a drawn desk (layers `assets/4493.png`, `4494.png`, `4495.png` over the background, the set of `img/` named in `desk_bg.use` of `data/site.json`: `img/christmas-bg/` now, `img/desk-bg/` is the first one, rule 27). Icons open windows: picture folders, the portfolio, the notes, two books. Each window has an address (`#photos`, `#book-fish`, `#notes-2`, rule 35).
- Picture folders are plain folders in the site root (`illustrationes/`, `photos/`, `sketches/`, `book/`, `book-fish/`, `pages/` ...). The drawings of the site itself are in `assets/`.
- `RULES.md` holds the numbered rules of how the site must look and behave, each with the place in the code. Read it before changing behaviour, and update the rule in the same commit.

## Pictures: the owner uploads, copies are made by themselves

- Anna adds and replaces pictures through the GitHub web page ("Add files via upload"). Never ask her to run anything.
- After every push the GitHub Action (`.github/workflows/`) runs `tools/gallery.py`. It writes `web/manifest.json` (the list of every folder with sizes, average colours and tiny blurred copies) and the smaller copies in `thumbs/` and `web/`, then commits them as `github-actions[bot]`. Always `git fetch && git rebase origin/main` before you push.
- Do not re-save, resize or re-compress originals in the picture folders or in `assets/`. The page and the build measure them as they are.
- If you change `assets/` yourself, run `python3 tools/gallery.py` and commit `web/` and the manifest together with it, otherwise the bot adds a second commit.
- `tools/img.py` makes the favicon and the desk background sets (rules 26 and 27). Which background is shown: `desk_bg.use` in `data/site.json`.

## Where to change what

- All words of the site (ru / en / es) are in `data/texts.json`: `ui` (labels and messages), `phone_labels` (desk labels with their own line break on phones), `notes` (the notes window). A missing word falls back to en. The file has no `?v=N`: after a change visitors see the new words within about 10 minutes. The page does not wait for this file: it draws at once and puts the words in when they arrive. `applyLang` then sends the event "lang" with `{ changed }` (`js/core/events.js`); each part puts in its own words, and open folders or the book are drawn again only when the language really changed. Short words in generated markup carry `data-t="key"` and are set by `applyLang` itself. If the file does not load (one more try after 1.5 s), `js/core/fail.js` shows the card "Could not load the site. Reload"; other loaders use the same card.
- Contacts: `contacts` in `data/site.json` (the script reads them as `WA_URL`, `MAIL_URL`, `INSTA_URL`).
- Icons, folders and windows: `items.list` in `data/site.json` (an item of kind "folder" names its folder in `dir`; the script makes `FOLDER_DIRS` from it; `js/core/items.js` makes the desk icons, the phone tiles and the caption rule for both the page and `tools/page-markup.mjs`). The names of the site drawings (layers, panels, the cross, the arrow, the language card): `drawings` in `data/site.json`. Places of the window parts on the desk and the phone: `windows`; the phone desk: `phone`. Books and their covers by language: `books` in `data/site.json`, `bookConfig` (rule 14).
- How `tools/gallery.py` prepares the drawings (opaque panels, the cut-outs of the phone desk, the shape of the selected note tab, the cropped cross): `build` in `data/site.json`. The results are in `web/manifest.json` (`ui`) and `web/assets/made/`; the page only reads them. `web/manifest.json` is required: if it does not load (one more try), the page shows the "Could not load the site" card.
- Width ladders: the pictures of the first frame come in several widths and the browser takes the one the screen needs. The desk background: `img/<id>/` of `desk_bg.use` (`tools/img.py`, rule 27); `tools/page-markup.mjs` writes its `<picture class="desk">` from `img/manifest.json`. The desk layers (`ui[n].desk`) and the phone desk cut-outs (`ui[n].phone.set`, icons `icon-*`): made by `tools/gallery.py` in `web/assets/made/`. `tools/page-markup.mjs` writes their `srcset`/`sizes` and the `preload` lines from the manifest; never write such file names in `index.html` by hand.
- Clicks: one handler on the page (`js/core/events.js`). A part of the site says which elements it answers with `onClick(selector, fn)`; the nearest such element around the tap takes it. A tap no element takes is a tap outside (`onOutside`): it closes the open window and the language menu. A new button inside a window needs its `onClick`; there is no `stopPropagation` anywhere (rule 20).
- YouTube links for videos: `youtube` in `data/site.json` (rule 29).
- Sizes, gaps and strengths are named knobs listed in `RULES.md` (`PANEL_ALPHA`, `PHOTO_FILL`, `BOOK_FILL`, `XGAP`, `--xw`, `--lbpad` ...). Some numbers are written twice, in the styles and in the script; `RULES.md` says which, change both.
- Do not change without a reason agreed with the owner: the page-turn animation (rule 15), the real-box zoom of the book without a css transform (rules 13, 31), the book geometry numbers `books.*.geo` in `data/site.json`, the phone desk size formula `--u` (rule 3) and the css math of `.desk` (rule 27).

## Order of publishing

1. Local work: one step per commit, `?v=N` is not changed. After a change in `data/` run `node tools/page-markup.mjs`; after a change in `assets/` or `build` run `python3 tools/gallery.py`.
2. Before the push: `git fetch && git rebase origin/main`, then `node tools/page-markup.mjs --check`, `python3 tools/gallery.py --check` and `node tools/bump-version.mjs --check`.
3. The one who pushes raises the number once: `node tools/bump-version.mjs`, its own commit ("Raise the script and style version to N").
4. After the push the GitHub Action runs `tools/gallery.py`, then `tools/page-markup.mjs`, and commits what changed; wait for it and for Pages, then check the live site (below).

## How to check a change

- Run the page locally with any static server from the repository root and open `index.html`. The folder listing through the GitHub API works only on `*.github.io`; with `web/manifest.json` present it is not needed.
- Check the wide version (for example 1440x900) and a phone (390x844, touch): the desk, every folder, an opened photo with its arrows, the portfolio, the notes, both books from the cover to the back cover, all three languages.
- The console must show no errors, no picture may be broken and no request may answer 404.
- A step that only tidies the code must leave every screenshot pixel for pixel the same.
- After a push wait for Pages (`gh run list -R annafreidtsis/annafreidtsis.github.io -L 3`) and check the live site the same way on desktop and phone.

## Commits

- Commit straight to `main`, one step per commit, a short plain English message in the usual `git log` style.
- Keep the user as the author. Code comments are in plain English.
