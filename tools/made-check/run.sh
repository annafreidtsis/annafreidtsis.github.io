#!/bin/sh
# Runs stand.html in headless Chrome and saves its result as stand-result.json.
#   sh tools/made-check/run.sh [chrome binary] [port]
# from the root of a clone of the site. Needs python3 (a small web server) and Chrome.
set -e
CHROME="${1:-google-chrome}"
PORT="${2:-8765}"
node tools/made-check/extract.mjs > tools/made-check/legacy.js
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER' EXIT
sleep 1
"$CHROME" --headless=new --disable-gpu --no-sandbox --user-data-dir="$(mktemp -d)" --window-size=1440,900 \
  --virtual-time-budget=180000 --run-all-compositor-stages-before-draw \
  --dump-dom "http://127.0.0.1:$PORT/tools/made-check/stand.html" > /tmp/made-stand-dom.html
python3 - <<'PY'
import html, re
dom = open("/tmp/made-stand-dom.html", encoding="utf-8").read()
m = re.search(r'<pre id="out">(.*?)</pre>', dom, re.S)
text = html.unescape(m.group(1)) if m else ""
if not text.startswith("{"):
    raise SystemExit("stand did not finish: " + (text[:500] or dom[:500]))
open("tools/made-check/stand-result.json", "w", encoding="utf-8").write(text)
print("tools/made-check/stand-result.json: %d KB" % (len(text) // 1024))
PY
