/* Engine test-suite. Runs in any JS runtime that provides `load(path)` and `log(msg)`.
 * See tools/test.sh (macOS JavaScriptCore via osascript) or tests/run.html (browser). */
(function (env) {
  'use strict';
  var E = env.QRoomEngine, P = env.TurnProof, log = env.log;
  var pass = 0, fail = 0, failures = [];
  function ok(cond, name) { if (cond) pass++; else { fail++; if (failures.length < 25) failures.push(name); } }
  function eq(a, b, name) { ok(JSON.stringify(a) === JSON.stringify(b), name + ' :: ' + JSON.stringify(a) + ' !== ' + JSON.stringify(b)); }
  function canon(o) { return JSON.stringify(Object.keys(o || {}).sort().map(function (k) { return [k, o[k]]; })); }

  /* Every node of the decision tree, valid actions only. */
  function walk(c, fn) {
    var queue = [[E.start(), []]];
    while (queue.length) {
      var it = queue.pop(), p = it[0], a = it[1];
      fn(a, p);
      if (p.error || p.done) continue;
      var o = E.OPTS[p.step];
      for (var j = 0; j < o.length; j++) queue.push([E.step(p, o[j], c), a.concat([o[j]])]);
    }
  }

  var contexts = [];
  var seeds = [];
  for (var s = 0; s < 16; s++) seeds.push(s);
  seeds.push(4294967295, 2654435761, 123456789, 987654321);
  for (var t = 0; t < 5; t++) {
    seeds.forEach(function (sd) { contexts.push({ lab: 'origin', mode: 'standard', seed: sd, tier: t, day: '' }); });
    ['2026-12-05', '2026-12-06', '2027-01-01'].forEach(function (d) {
      contexts.push({ lab: 'origin', mode: 'daily', seed: Number(d.replace(/-/g, '')), tier: t, day: d });
    });
  }

  /* 1. Exhaustive equivalence with the v1.4 public verifier (origin lab). */
  var nodes = 0;
  contexts.forEach(function (c) {
    walk(c, function (actions) {
      nodes++;
      var a = E.replay(c, actions), b = P.replay(c, actions);
      if (a.ok !== b.ok || a.error !== b.error || (a.ok && (a.route !== b.route || canon(a.state) !== canon(b.state)))) {
        ok(false, 'equivalence ' + JSON.stringify(c) + ' ' + actions.join(','));
      } else pass++;
    });
    var sa = E.solve(c), sb = P.solve(c);
    eq([sa.solutions, sa.min, sa.routes], [sb.solutions, sb.min, sb.routes], 'solver equivalence ' + JSON.stringify(c));
  });
  log('  equivalence nodes checked: ' + nodes);

  /* 2. Invalid / garbage actions are rejected identically. */
  var garbage = ['', 'x', 'exit', 'opp', 'Z', 'pi', '11', null, 0, 'jump', 'past3'];
  var rng = 12345;
  function rnd(n) { rng = (Math.imul(rng, 1103515245) + 12345) >>> 0; return rng % n; }
  for (var r = 0; r < 3000; r++) {
    var c = contexts[rnd(contexts.length)], seq = [];
    var len = rnd(16);
    for (var k = 0; k < len; k++) seq.push(garbage[rnd(garbage.length)]);
    var x = E.replay(c, seq), y = P.replay(c, seq);
    ok(x.ok === y.ok && x.error === y.error, 'garbage ' + JSON.stringify(seq));
  }
  eq(E.replay({ lab: 'origin', seed: 1.5, tier: 0, mode: 'standard' }, []).error, -1, 'non-integer seed rejected');
  eq(E.replay({ lab: 'origin', seed: 1, tier: 7, mode: 'standard' }, []).error, -1, 'bad tier rejected');
  var long = []; for (var q = 0; q < 21; q++) long.push('opp');
  eq(E.replay({ lab: 'origin', seed: 1, tier: 0, mode: 'standard' }, long).error, -1, 'over-long log rejected');

  /* 3. Every context of every lab is solvable, with the routes each tier promises. */
  E.LAB_IDS.forEach(function (labId) {
    for (var tier = 0; tier < 5; tier++) {
      for (var sd = 0; sd < 16; sd++) {
        var cc = { lab: labId, mode: 'standard', seed: sd, tier: tier, day: '' };
        var sol = E.solve(cc);
        ok(sol.solutions > 0, 'solvable ' + JSON.stringify(cc));
        ok(E.replay(cc, sol.witness).ok, 'witness replays ' + JSON.stringify(cc));
        if (tier === 3) eq(sol.routes.every(function (rt) { return (rt[0] === 'W') === E.mustWarp(cc); }), true, 'diamond route ' + sd);
        if (tier === 4) eq(sol.routes, ['WT'], 'quantum needs repair + warp ' + labId + sd);
        if (tier < 3) ok(sol.routes.indexOf('NS') >= 0 && sol.routes.indexOf('WS') >= 0, 'low tiers allow walk and warp');
      }
      ['2026-12-05', '2026-12-06'].forEach(function (d) {
        var dc = { lab: labId, mode: 'daily', seed: Number(d.replace(/-/g, '')), tier: tier, day: d };
        ok(E.solve(dc).solutions > 0, 'daily solvable ' + JSON.stringify(dc));
      });
    }
  });

  /* 4. Mirror lab really is different from origin. */
  var m0 = { lab: 'mirror', mode: 'standard', seed: 0, tier: 0, day: '' };
  var o0 = { lab: 'origin', mode: 'standard', seed: 0, tier: 0, day: '' };
  var ow = E.solve(o0).witness;
  eq(E.replay(m0, ow).ok, false, 'origin solution fails in mirror lab');
  eq(E.replay(o0, E.solve(m0).witness).ok, false, 'mirror solution fails in origin lab');

  /* 5. Known causal behaviours (QA01–QA03 of the storyboard). */
  var base = { lab: 'origin', mode: 'standard', seed: 0, tier: 0, day: '' };
  eq(E.replay(base, ['opp', 'Z', '0', 'off', 'L', 'stay', 'thin', 'R', 'walk', 'Z', '01', 'exit']).ok, true, 'standard path escapes');
  eq(E.replay(base, ['opp', 'Z', '0', 'on', 'L', 'past4', 'off', 'thin', 'R', 'walk', 'Z', '01', 'exit']).route, 'NT', 'QA02 past repair restores power');
  eq(E.replay(base, ['opp', 'Z', '0', 'on', 'L', 'stay', 'thin', 'R', 'jump']).error, 4, 'QA03 warp refused with detector on');
  eq(E.replay(base, ['opp', 'Z', '0', 'off', 'L', 'stay', 'thick', 'R', 'jump']).error, 6, 'QA03 warp refused with thick barrier');
  eq(E.replay(base, ['opp', 'Z', '0', 'off', 'L', 'stay', 'thin', 'L', 'jump']).error, 7, 'QA03 warp refused with wrong mirror');
  var w = E.replay(base, ['opp', 'Z', '0', 'off', 'L', 'stay', 'thin', 'R', 'jump', '01', 'exit']);
  eq([w.ok, w.route, w.state.b], [true, 'WS', 1], 'warp substitutes room 8 measurement');
  eq(E.replay(base, ['same', 'Z', '0', 'off', 'L', 'stay', 'thin', 'R', 'walk', 'Z', '00', 'exit']).error, 1, 'cause room 1');
  var gold = { lab: 'origin', mode: 'standard', seed: 4, tier: 2, day: '' };
  eq(E.requiredPhase(gold), 'pi', 'seed bit 2 → pi');
  eq(E.replay(gold, ['opp', 'Z', '0', 'off', 'L', 'past3', 'pi', 'thin', 'L', 'walk', 'Z', '01', 'exit']).error, 3, 'initial phase kept after past edit');

  /* 6. Scoring never uses time; perfect run = 100. */
  var pr = E.solve(base).witness;
  eq(E.score(base, pr, 0).total, 100, 'perfect bronze score');
  eq(E.score(base, pr, 1).total, 93, 'bronze hint costs 7');
  eq(E.score({ lab: 'origin', mode: 'standard', seed: 0, tier: 1, day: '' }, pr, 1).total, 80, 'silver hint costs 20');
  var longer = ['opp', 'Z', '0', 'on', 'L', 'past4', 'off', 'thin', 'R', 'walk', 'Z', '01', 'exit'];
  ok(E.score(base, longer, 0).efficiency < 20, 'extra actions reduce efficiency');

  /* 7. Challenge codes round-trip and hashes are stable. */
  [base, gold, { lab: 'mirror', mode: 'standard', seed: 4294967295, tier: 4, day: '' },
    { lab: 'origin', mode: 'daily', seed: 20261205, tier: 1, day: '2026-12-05' }].forEach(function (c) {
    var d = E.decodeChallenge(E.encodeChallenge(c));
    eq([d.lab, d.mode, d.tier, d.seed, d.day || ''], [c.lab, c.mode, c.tier, c.seed, c.day || ''], 'challenge code ' + E.encodeChallenge(c));
  });
  eq(E.decodeChallenge('nonsense'), null, 'bad code rejected');
  eq(E.stateHash({ b: 1, a: 2 }), E.stateHash({ a: 2, b: 1 }), 'hash is key-order independent');
  eq(E.predictionTruth({ detector: 'on', phase: '0' }, base), 'unstable', 'prediction unstable');
  eq(E.predictionTruth({ detector: 'off', phase: 'pi' }, { lab: 'mirror', tier: 0, seed: 0, mode: 'standard' }), 'L', 'mirror prediction inverted');

  log('  passed: ' + pass + '   failed: ' + fail);
  failures.forEach(function (f) { log('  ✗ ' + f); });
  env.result = { pass: pass, fail: fail };
})(typeof globalThis !== 'undefined' ? globalThis : this);
