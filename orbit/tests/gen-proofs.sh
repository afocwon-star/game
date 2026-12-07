#!/bin/sh
# Regenerate the hidden stars (in src/stages.js) and src/proofs.js with the build-time solver (spec B3.6).
# Runs one JavaScriptCore process per zone in parallel, then tools/apply-gen.py writes the results back.
#   tests/gen-proofs.sh            all four zones
#   tests/gen-proofs.sh 2 3        only these zones (the others keep their last results in tests/gen/)
# Each zone runs as two processes (stages 1–6 and 7–12).
cd "$(dirname "$0")/.." || exit 1
mkdir -p tests/gen
ZONES="${*:-1 2 3 4}"
for z in $ZONES; do
 rm -f "tests/gen/zone$z.json"
 for h in a b; do
  osascript -l JavaScript - "$(pwd)" "$z" "$h" > "tests/gen/zone$z$h.json" <<'JXA' &
ObjC.import('Foundation');
function run(argv) {
  var root = argv[0], zone = +argv[1], half = argv[2];
  function read(p) { return $.NSString.stringWithContentsOfFileEncodingError(root + '/' + p, $.NSUTF8StringEncoding, null).js; }
  ['src/data.js', 'src/sim.js', 'src/stages.js', 'tests/solver.js', 'tests/gen.js'].forEach(function (f) { (0, eval)(read(f)); });
  var out = ORB_STAGES.STAGES.filter(function (s) { return s.zone === zone && (half === 'a' ? s.index <= 6 : s.index > 6); }).map(function (s) { return ORB_GEN.genStage(s, 1); });
  return JSON.stringify(out);
}
JXA
 done
done
wait
python3 tests/apply-gen.py
