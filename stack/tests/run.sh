#!/bin/sh
# LUCKY STACK test-suite with macOS's built-in JavaScriptCore (no Node needed).
# Elsewhere (and in CI):  node stack/tests/node-run.js      Quick pass: LS_QUICK=1 stack/tests/run.sh
cd "$(dirname "$0")/.." || exit 1
osascript -l JavaScript - "$(pwd)" "${LS_QUICK:-}" <<'JXA'
ObjC.import('Foundation');
function run(argv) {
  var root = argv[0];
  function read(p) { return $.NSString.stringWithContentsOfFileEncodingError(root + '/' + p, $.NSUTF8StringEncoding, null).js; }
  var g = this, out = [];
  g.log = function (m) { out.push(m); };
  if (argv[1]) g.LS_QUICK = true;
  ['src/data.js', 'src/engine.js', 'src/meta.js', 'src/store.js', 'tests/bot.js', 'tests/stack.test.js'].forEach(function (f) { (0, eval)(read(f)); });
  out.push(g.result && g.result.fail === 0 ? 'STACK TESTS: PASS' : 'STACK TESTS: FAIL');
  return out.join('\n');
}
JXA
