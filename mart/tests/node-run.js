/* node mart/tests/node-run.js — the same suite as tests/run.sh, for CI. */
var fs = require('fs'), path = require('path'), vm = require('vm');
var root = path.join(__dirname, '..');
global.log = function (m) { console.log(m); };
['src/data.js', 'src/director.js', 'src/store.js', 'src/scene.js', 'src/i18n.js', 'tests/mart.test.js'].forEach(function (f) {
  vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
});
var ok = global.result && global.result.fail === 0;
console.log(ok ? 'MART TESTS: PASS' : 'MART TESTS: FAIL');
process.exit(ok ? 0 : 1);
