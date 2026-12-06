/* node chrono/tests/node-run.js — the same suite as tests/run.sh, for CI. */
var fs = require('fs'), path = require('path'), vm = require('vm');
var root = path.join(__dirname, '..');
global.log = function (m) { console.log(m); };
['src/cards.js', 'src/content.js', 'src/data.js', 'src/battle.js', 'src/run.js', 'src/i18n.js', 'src/store.js', 'src/game.js', 'tests/bot.js', 'tests/chrono.test.js'].forEach(function (f) {
  vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
});
var ok = global.result && global.result.fail === 0;
console.log(ok ? 'CHRONO TESTS: PASS' : 'CHRONO TESTS: FAIL');
process.exit(ok ? 0 : 1);
