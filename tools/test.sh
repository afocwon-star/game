#!/bin/sh
# Runs the engine test-suite with macOS's built-in JavaScriptCore (no Node needed).
# On other systems (and in CI) run with Node:
#   node tests/node-run.js
cd "$(dirname "$0")/.." || exit 1
ROOT="$(pwd)"
osascript -l JavaScript - "$ROOT" <<'JXA'
ObjC.import('Foundation');
function run(argv) {
  var root = argv[0];
  function read(p) { return $.NSString.stringWithContentsOfFileEncodingError(root + '/' + p, $.NSUTF8StringEncoding, null).js; }
  var g = this, out = [];
  g.log = function (m) { out.push(m); };
  (0, eval)(read('docs/source-v1.4/NEVERENDING_QROOM_Proof_Core.js') + '\n;this.TurnProof = TurnProof;');
  (0, eval)(read('src/core/engine.js'));
  var t0 = Date.now();
  (0, eval)(read('tests/engine.test.js'));
  out.push('  time: ' + (Date.now() - t0) + 'ms');
  out.push(g.result && g.result.fail === 0 ? 'ENGINE TESTS: PASS' : 'ENGINE TESTS: FAIL');
  return out.join('\n');
}
JXA
