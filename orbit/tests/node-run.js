/* node orbit/tests/node-run.js — the same suite as tests/run.sh, for CI. */
var fs = require('fs'), path = require('path'), vm = require('vm');
var root = path.join(__dirname, '..');
global.log = function (m) { console.log(m); };
global.ORB_EDITION = 'demo'; // the gate tests need the trial edition
['src/data.js', 'src/sim.js', 'src/stages.js', 'src/proofs.js', 'src/i18n.js', 'src/store.js', 'src/entitlement.js', 'src/game.js', 'tests/orbit.test.js'].forEach(function (f) {
  vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
});
var ok = global.result && global.result.fail === 0;
console.log(ok ? 'ORBIT TESTS: PASS' : 'ORBIT TESTS: FAIL');
process.exit(ok ? 0 : 1);
