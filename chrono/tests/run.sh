#!/bin/sh
# CHRONO'S BUTTERFLY DECK test-suite with macOS's built-in JavaScriptCore (no Node needed).
# Elsewhere (and in CI):  node chrono/tests/node-run.js
cd "$(dirname "$0")/.." || exit 1
osascript -l JavaScript - "$(pwd)" <<'JXA'
ObjC.import('Foundation');
function run(argv) {
  var root = argv[0];
  function read(p) { return $.NSString.stringWithContentsOfFileEncodingError(root + '/' + p, $.NSUTF8StringEncoding, null).js; }
  var g = this, out = [];
  g.log = function (m) { out.push(m); };
  ['src/cards.js', 'src/content.js', 'src/data.js', 'src/battle.js', 'src/run.js', 'src/i18n.js', 'src/store.js', 'src/game.js', 'tests/bot.js', 'tests/chrono.test.js'].forEach(function (f) { (0, eval)(read(f)); });
  out.push(g.result && g.result.fail === 0 ? 'CHRONO TESTS: PASS' : 'CHRONO TESTS: FAIL');
  return out.join('\n');
}
JXA
