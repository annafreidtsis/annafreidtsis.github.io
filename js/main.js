// Start of the site: loads every part in the original order and runs the first drawing.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
// The import order below is the load order of the parts; keep it.
import "./core/dom.js?v=3";
import "./ui/book.js?v=3";
import "./core/i18n.js?v=3";
import "./ui/window.js?v=3";
import "./ui/lightbox.js?v=3";
import "./ui/folder.js?v=3";
import "./media/manifest.js?v=3";
import "./ui/desktop.js?v=3";
import "./ui/phone-desk.js?v=3";
import "./media/asset.js?v=3";
import "./layout/mode.js?v=3";
import "./ui/portfolio.js?v=3";
import "./ui/notes.js?v=3";
import "./media/canvas.js?v=3";
import "./ui/arrows.js?v=3";
import "./core/later.js?v=3";
import "./media/pic.js?v=3";
import "./media/video.js?v=3";
import { applyLang, loadTexts, setTexts } from "./core/i18n.js?v=3";
import { centerIcons } from "./ui/desktop.js?v=3";
import { buildMobileDesk } from "./ui/phone-desk.js?v=3";

// The first drawing waits for the words (data/texts.json, preloaded by index.html).
setTexts(await loadTexts());
applyLang();
centerIcons();
buildMobileDesk();
