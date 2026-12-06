/* node tori/tests/node-run.js — the same suite as tests/run.sh, for CI. */
var fs = require('fs'), path = require('path'), vm = require('vm');
var root = path.join(__dirname, '..');
global.log = function (m) { console.log(m); };
['src/sim.js', 'src/repairs.js', 'src/proofs.js', 'src/content.js', 'src/data.js', 'src/i18n.js', 'src/store.js', 'src/game.js', 'tests/tori.test.js'].forEach(function (f) {
  vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
});
var ok = global.result && global.result.fail === 0;
console.log(ok ? 'TORI TESTS: PASS' : 'TORI TESTS: FAIL');
process.exit(ok ? 0 : 1);
