#!/bin/sh
# ZERO'S STRANGE MART test-suite with macOS's built-in JavaScriptCore (no Node needed).
# Elsewhere (and in CI):  node mart/tests/node-run.js
cd "$(dirname "$0")/.." || exit 1
osascript -l JavaScript - "$(pwd)" <<'JXA'
ObjC.import('Foundation');
function run(argv) {
  var root = argv[0];
  function read(p) { return $.NSString.stringWithContentsOfFileEncodingError(root + '/' + p, $.NSUTF8StringEncoding, null).js; }
  var g = this, out = [];
  g.log = function (m) { out.push(m); };
  ['src/data.js', 'src/director.js', 'src/store.js', 'src/scene.js', 'src/i18n.js', 'tests/mart.test.js'].forEach(function (f) { (0, eval)(read(f)); });
  out.push(g.result && g.result.fail === 0 ? 'MART TESTS: PASS' : 'MART TESTS: FAIL');
  return out.join('\n');
}
JXA
