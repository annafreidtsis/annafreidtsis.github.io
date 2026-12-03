# Notes for agents and developers

Portfolio site of the illustrator Anna Freidtsis, served by GitHub Pages from `main` (https://annafreidtsis.github.io/). No build step for the page and no framework.

## How the site is made

- Page data: edit `data/site.json` (numbers, icons, places) and `data/texts.json` (words), then run `node tools/page-markup.mjs`: it writes the generated parts of `index.html` (the embedded `<script type="application/json" id="site">` read by `js/core/data.js`, and the first-frame markup: the start script that picks the phone layout when `phone.desk_media` does not match, desk icons and labels, the desk drawings, the whole phone desk with its cut-outs from `web/manifest.json`, notes card words). Never edit between the `page-markup` markers by hand; `--check` tells if `index.html` is out of date, and the GitHub Action runs it after `tools/gallery.py` on every change.
- `index.html` is the markup. The styles are `css/site.css`, the script is native ES modules in `js/` with no bundler: `js/main.js` is the start, `core/` (dom helpers, later queue, language), `layout/` (desk or phone mode), `media/` (manifest, pictures, video), `ui/` (one file per window or part of the desk). `index.html` loads `js/main.js` as `type="module"` in `<head>` with a `modulepreload` line for every other module and a `preload` for `data/texts.json` and `web/manifest.json`. Modules do not run from `file://`; open the site through a local web server.
- GitHub Pages lets browsers keep any file for 10 minutes. The script and the styles carry a cache number `?v=N` (every `import` in `js/`, every `modulepreload`, `js/main.js` and `css/site.css` in `index.html`). Do not change it in local work: the one who puts changes to `main` raises it once, in that commit, with `node tools/bump-version.mjs`. `node tools/bump-version.mjs --check` tells if all script links use one number; with two numbers a browser may mix modules of two versions and the page breaks.
- The page is a drawn desk (layers `assets/4493.png`, `4494.png`, `4495.png` over the background `img/desk-bg/`). Icons open windows: picture folders, the portfolio, the notes, two books.
- Picture folders are plain folders in the site root (`illustrationes/`, `photos/`, `sketches/`, `book/`, `book-fish/`, `pages/` ...). The drawings of the site itself are in `assets/`.
- `RULES.md` holds the numbered rules of how the site must look and behave, each with the place in the code. Read it before changing behaviour, and update the rule in the same commit.

## Pictures: the owner uploads, copies are made by themselves

- Anna adds and replaces pictures through the GitHub web page ("Add files via upload"). Never ask her to run anything.
- After every push the GitHub Action (`.github/workflows/`) runs `tools/gallery.py`. It writes `web/manifest.json` (the list of every folder with sizes, average colours and tiny blurred copies) and the smaller copies in `thumbs/` and `web/`, then commits them as `github-actions[bot]`. Always `git fetch && git rebase origin/main` before you push.
- Do not re-save, resize or re-compress originals in the picture folders or in `assets/`. The page and the build measure them as they are.
- If you change `assets/` yourself, run `python3 tools/gallery.py` and commit `web/` and the manifest together with it, otherwise the bot adds a second commit.
- `tools/img.py` makes the favicon and the desk background set (rules 26 and 27).

## Where to change what

- All words of the site (ru / en / es) are in `data/texts.json`: `ui` (labels and messages), `phone_labels` (desk labels with their own line break on phones), `notes` (the notes window). A missing word falls back to en. The file has no `?v=N`: after a change visitors see the new words within about 10 minutes. The page does not wait for this file: it draws at once and puts the words in when they arrive. `applyLang` then sends the event "lang" with `{ changed }` (`js/core/events.js`); each part puts in its own words, and open folders or the book are drawn again only when the language really changed. Short words in generated markup carry `data-t="key"` and are set by `applyLang` itself. If the file does not load (one more try after 1.5 s), `js/core/fail.js` shows the card "Could not load the site. Reload"; other loaders use the same card.
- Contacts: `WA_URL`, `MAIL_URL`, `INSTA_URL` in the script.
- Folder icon to folder name: `FOLDER_DIRS`. Books and their covers by language: `books` in `data/site.json`, `bookConfig` (rule 14).
- YouTube links for videos: `youtube` in `data/site.json` (rule 29).
- Sizes, gaps and strengths are named knobs listed in `RULES.md` (`PANEL_ALPHA`, `PHOTO_FILL`, `BOOK_FILL`, `XGAP`, `--xw`, `--lbpad` ...). Some numbers are written twice, in the styles and in the script; `RULES.md` says which, change both.
- Do not change without a reason agreed with the owner: the page-turn animation (rule 15), the real-box zoom of the book without a css transform (rules 13, 31), the book geometry numbers `books.*.geo` in `data/site.json`, the phone desk size formula `fitMobile` (rule 3) and the css math of `.desk` (rule 27).

## How to check a change

- Run the page locally with any static server from the repository root and open `index.html`. The folder listing through the GitHub API works only on `*.github.io`; with `web/manifest.json` present it is not needed.
- Check the wide version (for example 1440x900) and a phone (390x844, touch): the desk, every folder, an opened photo with its arrows, the portfolio, the notes, both books from the cover to the back cover, all three languages.
- The console must show no errors, no picture may be broken and no request may answer 404.
- A step that only tidies the code must leave every screenshot pixel for pixel the same.
- After a push wait for Pages (`gh run list -R annafreidtsis/annafreidtsis.github.io -L 3`) and check the live site the same way on desktop and phone.

## Commits

- Commit straight to `main`, one step per commit, a short plain English message in the usual `git log` style.
- Keep the user as the author. Code comments are in plain English.
