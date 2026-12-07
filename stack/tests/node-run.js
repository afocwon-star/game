/* node stack/tests/node-run.js — the same suite as tests/run.sh, for CI. */
var fs = require('fs'), path = require('path'), vm = require('vm');
var root = path.join(__dirname, '..');
global.log = function (m) { console.log(m); };
if (process.env.LS_QUICK) global.LS_QUICK = true;
['src/data.js', 'src/engine.js', 'src/meta.js', 'src/store.js', 'tests/bot.js', 'tests/stack.test.js'].forEach(function (f) {
  vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
});
var ok = global.result && global.result.fail === 0;
console.log(ok ? 'STACK TESTS: PASS' : 'STACK TESTS: FAIL');
process.exit(ok ? 0 : 1);
