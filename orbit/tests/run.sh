#!/bin/sh
# NEXI'S MARBLE ORBIT test-suite with macOS's built-in JavaScriptCore (no Node needed).
# Elsewhere (and in CI):  node orbit/tests/node-run.js
cd "$(dirname "$0")/.." || exit 1
osascript -l JavaScript - "$(pwd)" <<'JXA'
ObjC.import('Foundation');
function run(argv) {
  var root = argv[0];
  function read(p) { return $.NSString.stringWithContentsOfFileEncodingError(root + '/' + p, $.NSUTF8StringEncoding, null).js; }
  var g = this, out = [];
  g.log = function (m) { out.push(m); };
  g.ORB_EDITION = 'demo'; // the gate tests need the trial edition
  ['src/data.js', 'src/sim.js', 'src/stages.js', 'src/proofs.js', 'src/i18n.js', 'src/store.js', 'src/entitlement.js', 'src/game.js', 'tests/orbit.test.js'].forEach(function (f) { (0, eval)(read(f)); });
  out.push(g.result && g.result.fail === 0 ? 'ORBIT TESTS: PASS' : 'ORBIT TESTS: FAIL');
  return out.join('\n');
}
JXA
