#!/bin/sh
# QUANTUM PET RESCUE test-suite with macOS's built-in JavaScriptCore (no Node needed).
# Elsewhere (and in CI):  node qpet/tests/node-run.js      Quick pass: QP_QUICK=1 qpet/tests/run.sh
cd "$(dirname "$0")/.." || exit 1
osascript -l JavaScript - "$(pwd)" "${QP_QUICK:-}" <<'JXA'
ObjC.import('Foundation');
function run(argv) {
  var root = argv[0];
  function read(p) { return $.NSString.stringWithContentsOfFileEncodingError(root + '/' + p, $.NSUTF8StringEncoding, null).js; }
  var g = this, out = [];
  g.log = function (m) { out.push(m); };
  if (argv[1]) g.QP_QUICK = true;
  ['src/data.js', 'src/puzzle.js', 'src/shooter.js', 'src/game.js', 'src/store.js', 'tests/qpet.test.js'].forEach(function (f) { (0, eval)(read(f)); });
  out.push(g.result && g.result.fail === 0 ? 'QPET TESTS: PASS' : 'QPET TESTS: FAIL');
  return out.join('\n');
}
JXA
