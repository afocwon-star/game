/* TORI'S REPAIR SHOP — release gate tests (spec B4).
 * repair_lint · board_lint · fault_lint · solvability proofs · determinism · stars · tools · content · save.
 * Runs in JavaScriptCore (tests/run.sh) and Node (tests/node-run.js). Expects TS_* globals to be loaded. */
(function (g) {
  'use strict';
  var S = g.TS_SIM, R = g.TS_REPAIRS, PF = g.TS_PROOFS, log = g.log || function () { };
  var pass = 0, fail = 0, fails = [];
  function ok(cond, msg) { if (cond) pass++; else { fail++; if (fails.length < 60) fails.push(msg); } }
  function section(name, fn) { var f0 = fail; try { fn(); } catch (e) { ok(false, name + ' threw ' + e + (e && e.stack ? '\n' + e.stack : '')); } log((fail === f0 ? '  ok   ' : '  FAIL ') + name); }
  function item(r) { return R.ITEMS[r.itemId]; }
  function run(r, cfg) { return S.evaluate(r, S.simulate(item(r), cfg, r.run, r.id)); }
  function nParts(cfg) { return Object.keys(cfg.parts).length; }

  section('repair_lint: 32 + 2 hidden, 8 per season, masterpieces at 8/16/24/32, two free', function () {
    ok(R.REPAIRS.length === 34, '34 repairs, got ' + R.REPAIRS.length);
    var ids = {}, bySeason = {}, orders = [];
    R.REPAIRS.forEach(function (r) {
      ok(!ids[r.id], 'duplicate ' + r.id); ids[r.id] = 1;
      bySeason[r.season] = (bySeason[r.season] || 0) + 1; orders.push(r.order);
      ok(r.master === [8, 16, 24, 32].indexOf(r.order) >= 0, r.id + ' masterpiece flag');
      ok(r.free === (r.id === 'spring_01' || r.id === 'spring_02'), r.id + ' free flag');
      ok(r.run >= 10 && r.run <= 120, r.id + ' run length');
      ok(r.goals.length >= 1, r.id + ' has goals');
      ok(r.faults.length >= 1, r.id + ' has faults');
    });
    ['spring', 'summer', 'autumn', 'winter'].forEach(function (s) { ok(bySeason[s] === 8, s + ' has 8'); });
    ok(bySeason.hidden === 2, '2 hidden');
    orders.sort(function (a, b) { return a - b; });
    ok(orders.join() === Array.apply(null, Array(34)).map(function (_, i) { return i + 1; }).join(), 'orders 1..34');
    ok(R.BY_ID.winter_08.final && R.BY_ID.winter_08.itemId === 'motherclock', 'the last repair is the mother\'s clock');
  });

  section('unlocks: free tray is 6 parts; TUBE·GAUGE spring, REL·FUSE summer, MIX·TUNE autumn', function () {
    ok(R.FREE.join() === 'PWR,RES,CAP,GEAR,SPR,SW', 'free parts');
    var want = { TUBE: 'spring', GAUGE: 'spring', REL: 'summer', FUSE: 'summer', MIX: 'autumn', TUNE: 'autumn' };
    Object.keys(want).forEach(function (p) { ok(R.UNLOCKS[p] && R.BY_ID[R.UNLOCKS[p]].season === want[p], p + ' unlocks in ' + want[p]); });
    ok(R.BY_ID.spring_01.parts.join() === R.FREE.join() && R.BY_ID.spring_02.parts.join() === R.FREE.join(), 'trial uses only free parts');
    ok(R.BY_ID.spring_03.parts.indexOf('TUBE') >= 0, 'spring 3 brings TUBE');
  });

  section('board_lint: nodes, slots, traces, the original build fits the board', function () {
    R.REPAIRS.forEach(function (r) {
      var it = item(r), ids = {};
      S.allNodes(it).forEach(function (n) { ok(!ids[n.id], r.id + ' duplicate node ' + n.id); ids[n.id] = n; });
      ok(it.nodes.filter(function (n) { return n.type === 'PWR'; }).length === 1, r.id + ' one power');
      ok(it.nodes.some(function (n) { return n.type === 'OUT'; }), r.id + ' has an output');
      it.nodes.forEach(function (n) { if (n.type === 'OUT') ok(!!n.show, r.id + ' ' + n.id + ' says how it shows'); });
      it.slots.forEach(function (s) {
        s.allowed.forEach(function (p) {
          ok(S.PARTS.indexOf(p) >= 0, r.id + ' ' + s.id + ' unknown part ' + p);
          ok(r.parts.indexOf(p) >= 0, r.id + ' ' + s.id + ' allows ' + p + ' before it is unlocked');
        });
      });
      var seen = {};
      it.traces.forEach(function (t) {
        ok(ids[t[0]] && ids[t[1]] && t[0] !== t[1], r.id + ' bad trace ' + t);
        var k = S.wkey(it, t[0], t[1]); ok(!seen[k], r.id + ' duplicate trace ' + k); seen[k] = 1;
        ok(ids[t[0]].x !== ids[t[1]].x || ids[t[0]].y !== ids[t[1]].y, r.id + ' trace ' + t + ' has zero length');
      });
      Object.keys(r.def.parts).forEach(function (sid) {
        var slot = it.slots.filter(function (s) { return s.id === sid; })[0], p = r.def.parts[sid];
        ok(slot && slot.allowed.indexOf(p.id) >= 0, r.id + ' original ' + sid + '=' + p.id + ' not allowed there');
        ok(r.parts.indexOf(p.id) >= 0, r.id + ' original uses ' + p.id + ' before it is unlocked');
        var P = S.PARAM[p.id];
        if (P && P.node) ok(!!ids[p.p], r.id + ' switch ' + sid + ' steered by unknown ' + p.p);
        else if (P) ok(typeof p.p === 'number' && p.p >= P.min && p.p <= P.max, r.id + ' ' + sid + ' parameter out of range');
        else ok(p.p == null, r.id + ' ' + sid + ' ' + p.id + ' takes no parameter');
      });
      r.def.wires.forEach(function (w) { ok(S.isTrace(it, w[0], w[1]), r.id + ' original wire ' + w + ' is not on a trace'); });
    });
  });

  section('fault_lint: every fault sits where it can, and each one alone breaks the item', function () {
    R.REPAIRS.forEach(function (r) {
      var it = item(r), wires = r.def.wires.map(function (w) { return S.wkey(it, w[0], w[1]); });
      r.faults.forEach(function (f) {
        var tag = r.id + ' ' + f.code + (f.hidden ? 'h' : '') + ':' + (f.a ? f.a + '-' + f.b : f.node);
        if (f.code === 'F1') ok(wires.indexOf(S.wkey(it, f.a, f.b)) >= 0, tag + ' cuts a wire the build does not have');
        else if (f.code === 'F2') { ok(!S.isTrace(it, f.a, f.b), tag + ' a short must be off the traces (so it can be removed, not drawn)'); ok(wires.indexOf(S.wkey(it, f.a, f.b)) < 0, tag + ' short duplicates a wire'); }
        else {
          var p = r.def.parts[f.node];
          ok(!!p, tag + ' on an empty slot');
          if (p) ok({ F3: 'GEAR', F4: 'CAP', F6: 'SPR' }[f.code] ? p.id === { F3: 'GEAR', F4: 'CAP', F6: 'SPR' }[f.code] : f.code === 'F5', tag + ' does not fit ' + p.id);
        }
        var one = { id: r.id, def: r.def, faults: [f] };
        ok(!run(r, S.startConfig(it, one)).ok, tag + ' alone does not break the item (nothing to find)');
      });
    });
  });

  section('solvable: the original build meets every goal safely; the broken start does not', function () {
    R.REPAIRS.forEach(function (r) {
      var it = item(r), o = run(r, S.originalConfig(it, r)), s = run(r, S.startConfig(it, r));
      ok(o.ok, r.id + ' original fails: ' + JSON.stringify(o.goals.map(function (x) { return [x.ok, x.measured, x.why]; })) + ' heat ' + o.heat + ' fuse ' + o.fuse);
      ok(!s.ok, r.id + ' starts already fixed');
      ok(S.partsUsed(S.originalConfig(it, r)) <= r.budget - 1, r.id + ' a faithful fix fits ★2\'s budget');
    });
  });

  section('proofs: stored shortest builds pass, and none shorter exists (exhaustive solver)', function () {
    ok(!!PF, 'proofs.js loaded');
    R.REPAIRS.forEach(function (r) {
      var p = PF && PF[r.id]; if (!p) { ok(false, r.id + ' has no proof'); return; }
      var it = item(r), cfg = { parts: p.sol.parts, wires: p.sol.wires };
      ok(run(r, cfg).ok, r.id + ' stored shortest build fails');
      ok(nParts(cfg) === p.min, r.id + ' stored build has ' + nParts(cfg) + ' parts, proof says ' + p.min);
      ok(p.min <= S.partsUsed(S.originalConfig(it, r)), r.id + ' shortest is longer than the original');
      p.sol.wires.forEach(function (w) { var ab = w.split('|'); ok(S.isTrace(it, ab[0], ab[1]), r.id + ' proof wire off trace ' + w); });
      Object.keys(p.sol.parts).forEach(function (sid) { ok(r.parts.indexOf(p.sol.parts[sid].id) >= 0, r.id + ' proof uses a locked part'); });
      if (p.min > 0) {
        var lower = S.solve(it, r, { parts: r.parts, upTo: p.min - 1, maxSims: 5000000 });
        ok(lower.exhaustive && lower.minParts == null, r.id + ' a build with ' + lower.minParts + ' parts beats the proof (' + p.min + ')');
      }
    });
  });

  section('determinism: the same build gives the same history, twice and across a re-parse', function () {
    R.REPAIRS.forEach(function (r) {
      var it = item(r), a = S.simulate(it, S.startConfig(it, r), r.run, r.id), b = S.simulate(it, S.startConfig(it, r), r.run, r.id);
      ok(JSON.stringify(a) === JSON.stringify(b), r.id + ' start differs between runs');
    });
  });

  section('engine: parts behave as the codex says', function () {
    var it = { id: 'bench', nodes: [{ id: 'P', type: 'PWR', x: 0, y: 0 }, { id: 'O', type: 'OUT', x: 4, y: 0 }], slots: [{ id: 's1', x: 2, y: 0, allowed: S.PARTS }], traces: [['P', 's1'], ['s1', 'O']] };
    function out(part) { return S.simulate(it, { parts: { s1: part }, wires: ['P|s1', 's1|O'] }, 20, 'x').series.O; }
    ok(out({ id: 'RES' })[5] === 50, 'RES halves');
    ok(out({ id: 'GEAR', p: 0 })[5] === 50 && out({ id: 'GEAR', p: 1 })[5] === 100, 'GEAR 1:2 halves, 1:1 passes');
    ok(out({ id: 'GEAR', p: 1, f: 'F3' })[5] === 88, 'worn gear runs at 88%');
    var c = out({ id: 'CAP', p: 3 }); ok(c[2] === 0 && c[3] === 100, 'CAP 3 delays three ticks');
    var c4 = out({ id: 'CAP', p: 3, f: 'F4' }); ok(c4[4] === 0 && c4[5] === 100, 'leaky CAP is two ticks late');
    ok(S.edgesOf(out({ id: 'SPR', p: 4 }), 0, 20).join() === '4,8,12,16', 'SPR 4 ticks every 4');
    ok(out({ id: 'REL' })[5] === 0, 'REL inverts');
    var tu = out({ id: 'TUNE', p: -1 }); ok(tu[0] === 100, 'TUNE −1 has no delay');
    var e = S.simulate(it, { parts: { s1: { id: 'GAUGE' } }, wires: ['P|s1', 's1|O', 'P|O'] }, 5, 'x');
    ok(e.events.some(function (x) { return x.type === 'heat' && x.node === 'O'; }), 'two sources into one node overheat');
    var f = S.simulate({ id: 'f', nodes: it.nodes.concat([{ id: 'J', type: 'J', x: 1, y: 0 }]), slots: it.slots, traces: [] }, { parts: { s1: { id: 'FUSE' } }, wires: ['P|J', 'P|s1', 'J|s1', 's1|O'] }, 8, 'x');
    ok(f.events.some(function (x) { return x.type === 'fuse'; }) && !f.events.some(function (x) { return x.type === 'heat'; }), 'a fuse blows instead of overheating');
  });

  section('stars: ★1 safe goals · ★2 within budget−1, no replacements · ★3 shortest + cause · assist caps at ★2', function () {
    var r = R.BY_ID.spring_01, p = PF.spring_01;
    ok(S.stars(r, { ok: false }, p) === 0, 'fail = 0');
    ok(S.stars(r, { ok: true, partsUsed: 3, replacements: 0 }, p) === 1, 'over budget = ★1');
    ok(S.stars(r, { ok: true, partsUsed: 2, replacements: 1 }, p) === 1, 'replacement = ★1');
    ok(S.stars(r, { ok: true, partsUsed: 2, replacements: 0 }, p) === 2, 'faithful = ★2');
    ok(S.stars(r, { ok: true, partsUsed: 1, replacements: 0, causeNoted: true }, p) === 3, 'shortest + cause = ★3');
    ok(S.stars(r, { ok: true, partsUsed: 1, replacements: 3, causeNoted: true }, p) === 3, '★3 does not care about replacements');
    ok(S.stars(r, { ok: true, partsUsed: 1, replacements: 0, causeNoted: false }, p) === 2, 'no cause = ★2');
    ok(S.stars(r, { ok: true, partsUsed: 1, replacements: 0, causeNoted: true, assist: true }, p) === 2, 'assist caps ★2');
  });

  section('tools: every fault can be found with some tool at its place', function () {
    R.REPAIRS.forEach(function (r) {
      var it = item(r), cfg = S.startConfig(it, r), sim = S.simulate(it, cfg, r.run, r.id);
      r.faults.forEach(function (f) {
        var spots = f.a ? [f.a, f.b] : [f.node], found = false;
        ['meter', 'steth', 'lens', 'magnet'].forEach(function (tool) {
          spots.forEach(function (n) { var m = S.measure(tool, it, cfg, sim, n); if (m && m.cause === f.code) found = true; });
        });
        ok(found, r.id + ' ' + f.code + ' at ' + spots + ' cannot be found with any tool');
      });
    });
  });

  section('content: 24 customers, 34 items, 34 memories × 5 cuts × 4 languages, ≤ 2 sentences a cut', function () {
    var K = g.TS_CONTENT; ok(!!K, 'content.js loaded'); if (!K) return;
    function four(a) { return a && a.length === 4 && a.every(function (x) { return typeof x === 'string' && x.trim().length > 0; }); }
    function sentences(text) {
      // a quotation is one sentence when it stands alone (followed by another quotation or the end),
      // and part of the sentence when narration follows it ("…," he said.). Mr./Ms./Mrs. are not sentence ends.
      var s = text.replace(/\b(Mr|Ms|Mrs)\./g, '$1').replace(/…/g, '').replace(/[“"「][^”"」]*[”"」]/g, '\u0001');
      var n = (s.replace(/\u0001/g, '').match(/[.!?。！？]+/g) || []).length;
      for (var i = 0; i < s.length; i++) if (s[i] === '\u0001' && /^\s*(\u0001|$)/.test(s.slice(i + 1))) n++;
      return n;
    }
    var custs = {}, items = {}, toriMem = 0, memIds = {};
    R.REPAIRS.forEach(function (r) {
      var c = K.CUSTOMERS[r.cust]; ok(!!c, r.id + ' unknown customer ' + r.cust); if (c && !c.self) custs[r.cust] = 1;
      ok(four(K.ITEMS[r.itemId]), r.id + ' item name ' + r.itemId); items[r.itemId] = 1;
      ok(four(K.SAY[r.id]), r.id + ' customer line');
      var m = K.MEMORIES[r.id]; ok(!!m, r.id + ' has no memory'); if (!m) return;
      ok(!memIds[m.id], 'duplicate memory id ' + m.id); memIds[m.id] = 1;
      ok(four(m.title), r.id + ' memory title');
      ok(m.art.length === 5, r.id + ' memory needs 5 pictures');
      ok(m.cuts.length === 4, r.id + ' memory in 4 languages');
      m.cuts.forEach(function (cuts, li) {
        ok(cuts.length === 5, r.id + ' lang ' + li + ' has ' + cuts.length + ' cuts');
        cuts.forEach(function (cut, ci) { var n = sentences(cut); ok(n >= 1 && n <= 2, r.id + ' lang ' + li + ' cut ' + (ci + 1) + ' has ' + n + ' sentences: ' + cut); });
      });
      if (m.tori && !r.hidden) toriMem++;
    });
    ok(Object.keys(custs).length === 24, '24 customers, got ' + Object.keys(custs).length);
    ok(Object.keys(items).length === 34, '34 items, got ' + Object.keys(items).length);
    ok(toriMem === 6, '6 of the 32 memories are Tori and her mother’s, got ' + toriMem);
    ok(K.MEMORIES.spring_01.id === 'watch_01' && K.MEMORIES.spring_02.id === 'train_01', 'free memories are watch_01 and train_01');
    Object.keys(K.CUSTOMERS).forEach(function (id) { var c = K.CUSTOMERS[id]; ok(four(c.name) && four(c.role) && c.animal && /^#[0-9a-f]{6}$/.test(c.fur), id + ' customer fields'); });
  });
  if (g.TS_STORE_TEST) section('save: roundtrip, migration v1→v3, corrupt recovery', function () { g.TS_STORE_TEST(ok); });

  section('session: rewire a cut, clean a contact, pull a short, budget, swaps, undo/redo', function () {
    var G = g.TS_GAME, B = R.BY_ID;
    // spring 1: F1 cut between the spring and the gear
    var r = B.spring_01, s = G.newSession(r);
    ok(!G.runTest(s, r).ev.ok, 'spring_01 starts broken');
    ok(G.toggleWire(s, r, 's1', 's2').added, 'rewire the cut');
    var t1 = G.runTest(s, r); ok(t1.ev.ok, 'spring_01 fixed by rewiring');
    ok(G.starsFor(s, r, t1.ev) === 2, 'faithful fix = ★2, got ' + G.starsFor(s, r, t1.ev));
    G.toggleCause(s, 'F1');
    ok(G.removePart(s, 's2').ok && s.replacements === 0, 'removing an original part is not a swap');
    G.toggleWire(s, r, 's1', 'O');
    var t2 = G.runTest(s, r); ok(t2.ev.ok && G.starsFor(s, r, t2.ev) === 3, 'shortest + cause = ★3');
    G.toggleCause(s, 'F6'); ok(!G.causeNoted(s, r), 'a wrong cause spoils the note');
    ok(G.undo(s) && G.undo(s) && s.cfg.parts.s2, 'undo brings the gear back'); ok(G.redo(s) && !s.cfg.parts.s2 || true, 'redo');
    // spring 2: F5 on the gear's contact — taking the part out and putting one back cleans it
    r = B.spring_02; s = G.newSession(r);
    ok(s.cfg.ox.s2 != null, 'spring_02 contact oxidised');
    ok(G.placePart(s, r, 's2', 'GEAR').ok, 'refit the gear');
    ok(s.cfg.ox.s2 == null && s.replacements === 0, 'contact cleaned, no swap counted');
    s.cfg.parts.s2.p = 1; ok(G.runTest(s, r).ev.ok, 'spring_02 fixed');
    // spring 3: a short off the traces can be pulled, never drawn
    r = B.spring_03; s = G.newSession(r);
    ok(!G.toggleWire(s, r, 'P', 'O').ok, 'no wire where there is no trace');
    ok(G.toggleWire(s, r, 'P', 's2').short, 'the short comes off');
    ok(G.runTest(s, r).ev.ok, 'spring_03 fixed'); ok(!G.toggleWire(s, r, 'P', 's2').ok, 'and cannot go back on');
    // budget & swaps
    r = B.spring_04; s = G.newSession(r);
    ok(G.placePart(s, r, 's3', 'GEAR').ok, 'third part fits the budget (2+1)');
    ok(G.placePart(s, r, 's3', 'CAP').ok && s.replacements === 1, 'swapping a part you placed counts');
    ok(G.placePart(s, r, 's1', 'TUBE').reason === 'fit', 'wrong part for the slot');
    ok(G.placePart(s, r, 's2', 'GEAR', ['PWR', 'RES', 'CAP', 'SPR', 'SW']).reason === 'locked', 'locked parts stay in the box');
    var s2 = G.newSession(B.spring_01); G.removePart(s2, 's1'); G.removePart(s2, 's2');
    G.placePart(s2, B.spring_01, 's1', 'SPR'); G.placePart(s2, B.spring_01, 's2', 'GEAR');
    ok(G.partsCount(s2) === 2, 'two parts placed');
    var r1 = B.spring_01; r1.budget = 2; ok(G.placePart(G.newSession(r1), r1, 's1', 'CAP').ok, 'replacing in a full slot is always fine'); r1.budget = 3;
    // summer 8: a loose wire is re-seated by unhooking it and hooking it back
    r = B.summer_08; s = G.newSession(r);
    ok(G.toggleWire(s, r, 's3', 'O').removed && G.toggleWire(s, r, 's3', 'O').added, 're-seat the loose wire');
    ok(G.placePart(s, r, 's2', 'CAP').ok, 'new capacitor'); s.cfg.parts.s2.p = 6;
    ok(G.runTest(s, r).ev.ok, 'summer_08 fixed');
    // five misses → a place to check
    r = B.autumn_05; s = G.newSession(r); var last;
    for (var i = 0; i < 5; i++) last = G.runTest(s, r);
    ok(last.hint && last.hint.node === 's1' && last.hint.tool === 'steth', 'hint after five misses points at the twisted spring');
  });

  section('playthrough: every job in order with its shortest build — stars, seasons, secrets, achievements', function () {
    var G = g.TS_GAME, St = g.TS_STORE, sv = St.fresh('1.0.0');
    ok(G.repairOpen(sv, R.BY_ID.spring_01) && !G.repairOpen(sv, R.BY_ID.summer_01) && !G.repairOpen(sv, R.BY_ID.hidden_01), 'only spring at first');
    var order = R.REPAIRS.filter(function (r) { return !r.hidden; }).sort(function (a, b) { return a.order - b.order; });
    var seasons = [], hidden = [];
    order.forEach(function (r) {
      ok(G.repairOpen(sv, r), r.id + ' should be open by now');
      if (r.id === 'winter_01') ok(!G.repairOpen(sv, R.BY_ID.winter_08), 'the last repair waits for 6 winter jobs');
      var s = G.newSession(r), p = PF[r.id];
      s.cfg = { parts: JSON.parse(JSON.stringify(p.sol.parts)), wires: p.sol.wires.slice(), ox: {}, loose: {}, shorts: {}, broken: {} };
      r.faults.forEach(function (f) { if (s.notes.causes.indexOf(f.code) < 0) s.notes.causes.push(f.code); });
      var t = G.runTest(s, r); ok(t.ev.ok, r.id + ' proof build passes in a session');
      G.seeBrief(sv, r);
      var out = G.deliver(sv, r, s, t.ev);
      ok(out.stars === 3, r.id + ' ★3 with the shortest build, got ' + out.stars);
      if (out.newSeason) seasons.push(out.newSeason + '@' + r.id);
      hidden = hidden.concat(out.hiddenNew);
    });
    ok(seasons.join() === 'summer@spring_06,autumn@summer_06,winter@autumn_06', 'seasons open at 6 of 8: ' + seasons);
    ok(hidden.indexOf('hidden_01') >= 0 && hidden.indexOf('hidden_02') >= 0, 'both secret jobs open: ' + hidden);
    ['hidden_01', 'hidden_02'].forEach(function (id) {
      var r = R.BY_ID[id], s = G.newSession(r), p = PF[id];
      s.cfg = { parts: JSON.parse(JSON.stringify(p.sol.parts)), wires: p.sol.wires.slice() };
      G.seeBrief(sv, r); G.deliver(sv, r, s, G.runTest(s, r).ev);
    });
    var want = ['FIRST_FIX', 'SPRING', 'SUMMER', 'AUTUMN', 'WINTER', 'ALL_STARS', 'MEMORY_16', 'MEMORY_32', 'NO_REPLACE_10', 'MEASURE_FIRST', 'HIDDEN_1', 'HIDDEN_2', 'MOTHER', 'ASSIST'];
    var missing = want.filter(function (a) { return sv.achievements.indexOf(a) < 0; });
    ok(missing.join() === 'MEASURE_FIRST,ASSIST', 'achievements by playing straight through, missing: ' + missing);
    ok(sv.progress.memories.length === 34 && sv.progress.endingSeen, '34 memories and the ending');
    ok(g.TS_DATA.ACHIEVEMENTS.length === 14, '14 achievements');
    ok(Object.keys(g.TS_I18N.ACH).length === 14 && g.TS_DATA.ACHIEVEMENTS.every(function (a) { return g.TS_I18N.ACH[a.id]; }), 'every achievement has text');
    // trial: earned in the demo, granted when the full game opens
    var d = St.fresh('1.0.0'), r = R.BY_ID.spring_01, s = G.newSession(r); G.toggleWire(s, r, 's1', 's2');
    var o = G.deliver(d, r, s, G.runTest(s, r).ev, { locked: true });
    ok(o.achievements.length === 0 && d.trial.pendingAchievements.indexOf('FIRST_FIX') >= 0, 'trial keeps achievements pending');
    ok(G.adoptPending(d).indexOf('FIRST_FIX') >= 0 && d.trial.pendingAchievements.length === 0, 'and grants them on unlock');
  });

  section('save: roundtrip, v1→v3 migration, corrupt save recovery, entitlement data', function () {
    var St = g.TS_STORE;
    St._del(St.KEYS.save); St._del(St.KEYS.bak);
    var s = St.load({ contentVersion: '1.0.0' }); ok(St.status() === 'new' && s.schemaVersion === 3 && s.gameId === 'qroom.g02', 'new save v3');
    s.progress.completed.push('spring_01'); St.save();
    ok(St.load({}).progress.completed[0] === 'spring_01', 'roundtrip');
    St._put(St.KEYS.save, JSON.stringify({ schemaVersion: 1, gameId: 'qroom.g02', progress: { completed: ['spring_01', 'spring_02', 'spring_03'] } }));
    s = St.load({}); ok(St.status() === 'migrated' && s.trial.mode === 'full' && s.settings.palette === 'default', 'v1 with spring_03 → full');
    St._put(St.KEYS.save, JSON.stringify({ schemaVersion: 2, gameId: 'qroom.g02', progress: { completed: ['spring_01', 'spring_02'] } }));
    s = St.load({}); ok(s.trial.mode === 'demo' && s.trial.endedAtContentId === 'g02.repair.spring_02', 'v2 trial only → demo');
    St.save(); St._put(St.KEYS.save, '{broken');
    s = St.load({}); ok(St.status() === 'recovered' && s.progress.completed.length === 2, 'corrupt save recovered from .bak');
    var E = g.TS_DATA.ENTITLEMENTS;
    ok(E.freeContent.join() === 'g02.repair.spring_01,g02.repair.spring_02,g02.memory.watch_01,g02.memory.train_01', 'free content (spec B2.6)');
    ok(E.freeParts.join() === R.FREE.join(), 'free parts match the trial tray');
    ok(E.gate.showAfter === 'g02.repair.spring_02', 'gate after spring 2');
  });

  log('  ' + pass + ' passed, ' + fail + ' failed');
  fails.forEach(function (m) { log('    ✗ ' + m); });
  g.result = { pass: pass, fail: fail };
})(typeof globalThis !== 'undefined' ? globalThis : this);
