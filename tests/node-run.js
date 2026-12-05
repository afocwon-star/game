/* Node runner (CI): evaluates the same files in one global scope, exactly like tools/test.sh does with JavaScriptCore. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const out = [];
globalThis.log = (m) => out.push(m);
vm.runInThisContext(read('docs/source-v1.4/NEVERENDING_QROOM_Proof_Core.js') + '\n;globalThis.TurnProof = TurnProof;');
vm.runInThisContext(read('src/core/engine.js'));
const t0 = Date.now();
vm.runInThisContext(read('tests/engine.test.js'));
out.push('  time: ' + (Date.now() - t0) + 'ms');
const ok = globalThis.result && globalThis.result.fail === 0;
out.push(ok ? 'ENGINE TESTS: PASS' : 'ENGINE TESTS: FAIL');
console.log(out.join('\n'));
process.exit(ok ? 0 : 1);
