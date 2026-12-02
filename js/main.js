// Start of the site: loads every part in the original order and runs the first drawing.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
// The import order below is the load order of the parts; keep it.
import "./core/dom.js?v=2";
import "./ui/book.js?v=2";
import "./core/i18n.js?v=2";
import "./ui/window.js?v=2";
import "./ui/lightbox.js?v=2";
import "./ui/folder.js?v=2";
import "./media/manifest.js?v=2";
import "./ui/desktop.js?v=2";
import "./ui/phone-desk.js?v=2";
import "./media/asset.js?v=2";
import "./layout/mode.js?v=2";
import "./ui/portfolio.js?v=2";
import "./ui/notes.js?v=2";
import "./media/canvas.js?v=2";
import "./ui/arrows.js?v=2";
import "./core/later.js?v=2";
import "./media/pic.js?v=2";
import "./media/video.js?v=2";
import { applyLang } from "./core/i18n.js?v=2";
import { centerIcons } from "./ui/desktop.js?v=2";
import { buildMobileDesk } from "./ui/phone-desk.js?v=2";

applyLang();
centerIcons();
buildMobileDesk();
