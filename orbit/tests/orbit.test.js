/* NEXI'S MARBLE ORBIT — release gate tests (spec B4).
 * sim basics · determinism · tunneling · stage_lint · proofs (★1 ★2 ★3 and the mirrored challenges) · share codes · the share guard ·
 * entitlement_lint · stage_leak · string_lint · save · records & achievements · weekly challenges · editor stage codes · golden trails.
 * Runs in JavaScriptCore (tests/run.sh) and Node (tests/node-run.js). The runner loads entitlement.js as the demo edition. */
(function (g) {
  'use strict';
  var D = g.ORB_DATA, S = g.ORB_SIM, ST = g.ORB_STAGES, I = g.ORB_I18N, St = g.ORB_STORE, G = g.ORB_GAME, ENT = g.ORB_ENT, GATE = g.ORB_GATE;
  var PR = (g.ORB_PROOFS && g.ORB_PROOFS.stages) || {};
  var log = g.log || function () { };
  var pass = 0, fail = 0, fails = [];
  function ok(cond, msg) { if (cond) pass++; else { fail++; if (fails.length < 80) fails.push(msg); } }
  function section(name, fn) { var f0 = fail; try { fn(); } catch (e) { ok(false, name + ' threw ' + e + (e && e.stack ? '\n' + e.stack : '')); } log((fail === f0 ? '  ok   ' : '  FAIL ') + name); }
  function four(a) { return Array.isArray(a) && a.length === 4 && a.every(function (s) { return typeof s === 'string' && s.length > 0; }); }
  function inRoom(x, y) { return x >= 0 && x <= S.W && y >= 0 && y <= S.H; }
  function freeSave() { var s = St.fresh('1.0.0'); return s; }
  var FREE = D.ENTITLEMENTS.freeContent;

  section('sim basics: 15° table, rot24, crc32, FNV-1a 64', function () {
    ok(S.COS[0] === 1 && S.SIN[0] === 0 && S.SIN[6] === 1 && S.COS[12] === -1 && S.SIN[18] === -1, 'cardinal angles exact');
    for (var r = 0; r < 24; r++) ok(Math.abs(S.SIN[r] * S.SIN[r] + S.COS[r] * S.COS[r] - 1) < 1e-12, 'unit circle ' + r);
    ok(S.rot24(24) === 0 && S.rot24(-1) === 23 && S.rot24(25) === 1, 'rot24 wraps');
    ok(S.crc32('123456789') === 0xCBF43926, 'crc32 check value');
    ok(S.fnv1a64('a') === 'af63dc4c8601ec8c', 'FNV-1a 64 of "a"');
    ok(S.fnv1a64('') === 'cbf29ce484222325', 'FNV-1a 64 offset basis');
  });

  section('determinism: the same layout gives the same orbit, bit for bit (spec B3.5)', function () {
    ST.STAGES.forEach(function (s) {
      var pl = PR[s.id] ? PR[s.id].a : [];
      var r1 = S.run(s, pl), r2 = S.run(s, JSON.parse(JSON.stringify(pl)));
      ok(r1.outcome === r2.outcome && r1.steps === r2.steps && S.pathHash(r1.frames) === S.pathHash(r2.frames), s.id + ' replay');
      var same = r1.frames.length === r2.frames.length;
      for (var i = 0; same && i < r1.frames.length; i++) if (r1.frames[i] !== r2.frames[i]) same = false;
      ok(same, s.id + ' frames identical');
    });
    // placement order does not change what fixed devices or terrain do; only portal pairing depends on order (documented)
    var s = ST.BY_ID['1-01'], a = [{ d: 'D_RAMP', x: 300, y: 460, r: 0, p: 0 }, { d: 'D_MIRROR', x: 1600, y: 300, r: 3, p: 0 }];
    ok(S.pathHash(S.run(s, a).frames) === S.pathHash(S.run(s, a.slice().reverse()).frames), 'bar order does not matter');
  });

  section('tunneling: a marble at full speed never passes a thin wall (swept collision, spec B3.4)', function () {
    [0, 1, 2, 3, 4, 5].forEach(function (k) {
      var vx = S.MAXV, vy = -k * 120, wallX = 1000 + k * 7;
      var st = { id: 'T', start: { x: 700, y: 540, vx: vx, vy: vy }, goal: null, terrain: [[wallX, 0, wallX, 1080, 6]], fixed: [], stars: [] };
      var res = S.run(st, []), maxX = 0;
      for (var i = 0; i < res.frames.length; i += 2) if (res.frames[i] > maxX) maxX = res.frames[i];
      ok(maxX < wallX, 'wall at ' + wallX + ' held, max x ' + maxX.toFixed(1));
    });
    // a mirror (restitution 1) at a slant, hit at full speed
    var st2 = { id: 'T2', start: { x: 900, y: 200, vx: 0, vy: S.MAXV }, goal: null, terrain: [], fixed: [], stars: [] };
    var pl = [{ d: 'D_MIRROR', x: 900, y: 800, r: 0, p: 0 }];
    var res2 = S.run(st2, pl), below = 0;
    for (var i = 0; i < res2.frames.length; i += 2) if (res2.frames[i + 1] > 800) below++;
    ok(below === 0, 'never through the mirror');
    ok(res2.events.some(function (e) { return e.k === 'hit'; }), 'the mirror was hit');
  });

  section('stage_lint: 48 stages, 4 zones × 12, sane data, 4-language names, no route without devices', function () {
    ok(ST.STAGES.length === 48, '48 stages');
    var zoneDev = { 1: ST.Z1, 2: ST.Z2, 3: ST.Z3, 4: ST.Z4 };
    var ids = {};
    ST.STAGES.forEach(function (s) {
      ok(!ids[s.id], 'unique ' + s.id); ids[s.id] = 1;
      ok(/^[1-4]-(0[1-9]|1[0-2])$/.test(s.id) && s.zone === +s.id[0] && s.index === +s.id.slice(2), s.id + ' id');
      ok(s.budget >= 3 && s.budget <= 30, s.id + ' budget');
      ok(s.allowed.length > 0 && s.allowed.every(function (d) { return zoneDev[s.zone].indexOf(d) >= 0 && D.DEV[d]; }), s.id + ' allowed devices belong to its zone');
      ok(inRoom(s.start.x, s.start.y) && s.goal && inRoom(s.goal.x, s.goal.y), s.id + ' start and exit in the room');
      ok(s.goal.maxSpeed >= 200 && s.goal.maxSpeed <= 1400, s.id + ' exit speed limit');
      ok(s.terrain.every(function (t) { return t.length === 5 && t.every(isFinite); }), s.id + ' terrain');
      ok(s.fixed.every(function (p) { return D.DEV[p.d] && inRoom(p.x, p.y); }), s.id + ' fixed devices');
      ok(four(s.name) && four(s.line), s.id + ' name and line in 4 languages');
      var bare = S.run(s, []);
      ok(bare.outcome !== 'goal', s.id + ' must not be solvable with no devices');
      ok(s.stars.length === 3, s.id + ' has 3 hidden stars (' + s.stars.length + ')');
      s.stars.forEach(function (p) { ok(inRoom(p[0], p[1]), s.id + ' star in the room'); });
      ok(s.stars.every(function (p) { return Math.hypot(p[0] - s.goal.x, p[1] - s.goal.y) > 60; }), s.id + ' stars away from the exit');
    });
    [1, 2, 3, 4].forEach(function (z) { ok(ST.STAGES.filter(function (s) { return s.zone === z; }).length === 12, 'zone ' + z + ' has 12'); });
    ok(ST.SANDBOX.length === 10 && ST.SANDBOX.every(function (s) { return four(s.name) && four(s.line) && s.budget === 99; }), '10 sandbox rooms');
  });

  section('proofs: every stage has ★2 (cost ≤ budget − 2) and ★3 (3 stars) routes that replay (spec B3.6)', function () {
    ST.STAGES.forEach(function (s) {
      var p = PR[s.id];
      ok(!!p, s.id + ' has proofs'); if (!p) return;
      function legal(pl, st) {
        return pl.every(function (q) { return st.allowed.indexOf(q.d) >= 0 && S.canPlace(st, q); }) && (!st.maxDevices || pl.length <= st.maxDevices);
      }
      var ra = S.run(s, p.a), rb = S.run(s, p.b);
      ok(legal(p.a, s) && ra.outcome === 'goal' && S.cost(p.a) <= s.budget - 2, s.id + ' route a: ★1 ★2 (cost ' + S.cost(p.a) + ' / ' + s.budget + ', ' + ra.outcome + ')');
      ok(S.cost(p.a) === p.min, s.id + ' min = cost of a');
      ok(legal(p.b, s) && rb.outcome === 'goal' && rb.got === 3 && S.cost(p.b) <= s.budget, s.id + ' route b: ★3 (' + rb.outcome + ', ' + rb.got + ' stars)');
      var ev = G.evaluate(s, rb, p.b);
      ok(ev.s1 && ev.s3, s.id + ' evaluate b');
      if (p.c) {
        var m = ST.mirrorStage(s, 'C'), rc = S.run(m, p.c);
        ok(legal(p.c, m) && rc.outcome === 'goal' && S.cost(p.c) < p.cBudget, s.id + ' mirrored route c within ' + p.cBudget);
      }
    });
    ok(G.challengePool().length >= 20, 'challenge pool ≥ 20 (' + G.challengePool().length + ')');
  });

  section('share codes: round trip, checksum, format; records are never in a code (spec A2.6)', function () {
    ST.STAGES.forEach(function (s) {
      var pl = PR[s.id] ? PR[s.id].b : [];
      var code = S.encode(s.id, pl), r = S.decode(code);
      ok(r.ok && r.stageId === s.id && r.dropped === 0, s.id + ' decodes');
      ok(r.ok && JSON.stringify(r.placements.map(function (q) { return [q.d, q.x, q.y, D.DEV[q.d].rot ? S.rot24(q.r) : 0, q.p]; })) === JSON.stringify(pl.map(function (q) { return [q.d, q.x, q.y, D.DEV[q.d].rot ? S.rot24(q.r) : 0, q.p]; })), s.id + ' same placements');
      ok(r.ok && S.pathHash(S.run(s, r.placements).frames) === S.pathHash(S.run(s, pl).frames), s.id + ' same orbit after a round trip');
    });
    var c = S.encode('2-05', [{ d: 'D_RAMP', x: 400, y: 500, r: 3, p: 0 }]);
    ok(/^N04-12-05:R[0-9a-z]{8}-[0-9a-f]{4}$/.test(c), 'code shape ' + c);
    var bad = c.slice(0, -1) + (c.slice(-1) === '0' ? '1' : '0');
    ok(S.decode(bad).reason === 'checksum', 'a changed character is caught');
    ok(S.decode('hello').reason === 'format', 'junk is rejected');
    ok(!/minCost|best|hash|star/i.test(c), 'no records in the code');
  });

  section('entitlement_lint: free trial = 1-01…1-10 with ramp · platform · mirror, gate after 1-10 (spec A1.5)', function () {
    var want = []; for (var i = 1; i <= 10; i++) want.push('g04.stage.1-' + (i < 10 ? '0' : '') + i);
    ok(FREE.join() === want.join(), 'freeContent');
    ok(D.ENTITLEMENTS.freeDevices.join() === 'D_RAMP,D_PLATFORM,D_MIRROR', 'freeDevices');
    ok(D.ENTITLEMENTS.gate.showAfter === 'g04.stage.1-10', 'gate after 1-10');
    ok(D.ENTITLEMENTS.products.unlock.priceKRW === 9900, 'price');
    ok(ENT.isDemoBuild() && !ENT.isFullUnlocked(), 'the test runner loads the demo edition');
    ok(GATE.canStage('1-01') && GATE.canStage('1-10') && !GATE.canStage('1-11') && !GATE.canStage('2-01'), 'canStage');
    ok(GATE.devices(ST.Z4).join() === ST.Z1.join(), 'tray keeps only the free devices');
    ok(!GATE.extras(), 'editor, sandbox and challenges hidden');
    ok(GATE.shouldShowGate('1-10') && !GATE.shouldShowGate('1-09'), 'gate only after 1-10');
    var sv = freeSave();
    ok(!G.zoneOpen(sv, 2, false) && G.stageOpen(sv, '1-01', false) && !G.stageOpen(sv, '1-11', false), 'locked zones and stages in the trial');
  });

  section('stage_leak: the trial stages use only trial devices, and can earn all their stars with them', function () {
    ST.STAGES.forEach(function (s) {
      var free = FREE.indexOf(D.stageCid(s.id)) >= 0;
      if (!free) return;
      ok(s.allowed.every(function (d) { return D.ENTITLEMENTS.freeDevices.indexOf(d) >= 0; }), s.id + ' allowed ⊆ free devices');
      ok(s.fixed.every(function (p) { return D.ENTITLEMENTS.freeDevices.indexOf(p.d) >= 0; }), s.id + ' fixed ⊆ free devices');
      var p = PR[s.id];
      if (p) ok(p.a.concat(p.b).every(function (q) { return GATE.canDevice(q.d); }), s.id + ' proofs use free devices');
    });
    // share guard: a code with paid devices loses them in the trial
    var dec = S.decode(S.encode('1-03', [{ d: 'D_SPRING', x: 500, y: 500, r: 0, p: 0 }, { d: 'D_RAMP', x: 600, y: 500, r: 0, p: 0 }]));
    var kept = dec.placements.filter(function (q) { return GATE.canDevice(q.d); });
    ok(dec.ok && kept.length === 1 && kept[0].d === 'D_RAMP', 'share guard drops paid devices');
  });

  section('string_lint: every string in 4 languages, no holes, placeholders intact', function () {
    Object.keys(I.S).forEach(function (k) {
      var a = I.S[k];
      ok(four(a), 'S.' + k);
      if (four(a)) {
        var ph = function (s) { return (s.match(/\{\w+\}/g) || []).sort().join(); };
        ok(a.every(function (s) { return ph(s) === ph(a[0]); }), 'S.' + k + ' placeholders match');
      }
    });
    D.DEVICES.forEach(function (d) { ok(I.DEV[d.id] && four(I.DEV[d.id].name) && four(I.DEV[d.id].d), 'DEV ' + d.id); });
    D.ACHIEVEMENTS.forEach(function (a) { ok(I.ACH[a.id] && four(I.ACH[a.id].name) && four(I.ACH[a.id].d), 'ACH ' + a.id); });
    ['clear', 'fail', 'wow'].forEach(function (k) { ok(I.NEXI[k].length === 4 && I.NEXI[k].every(four), 'NEXI ' + k); });
    var lines = ST.STAGES.length + I.NEXI.clear.length + I.NEXI.fail.length + I.NEXI.wow.length;
    ok(lines === 60, 'Nexi has 60 lines (' + lines + ')');
    var cur = I.get();
    ['ko', 'en', 'ja', 'zh'].forEach(function (l) {
      I.set(l);
      ok(!/\{|undefined/.test(I.t('budgetLine', { b: 6, u: 2 })), l + ' budgetLine filled');
      ok(I.devName('D_PORTAL').length > 0, l + ' device name');
    });
    I.set(cur);
  });

  section('save: v1 → v2 migration, validation, backup recovery, reset keeps ownership', function () {
    var v1 = { schemaVersion: 1, gameId: 'qroom.g04', progress: { cleared: { '1-11': { s1: true }, 'X-99': { s1: true } } } };
    var m = St.migrate(JSON.parse(JSON.stringify(v1)));
    ok(m.schemaVersion === 2 && m.trial.mode === 'full', 'past 1-10 → full');
    ok(St.migrate({ schemaVersion: 1, progress: { cleared: { '1-03': { s1: true } } } }).trial.mode === 'demo', 'only free stages → demo');
    var val = St.validate(St.merge(St.fresh('1.0.0'), m), G.KNOWN);
    ok(val.progress.cleared['1-11'] && !val.progress.cleared['X-99'], 'unknown stage ids dropped');
    var weird = St.validate(St.merge(St.fresh('1.0.0'), { settings: { speed: 7, trailCount: 9, textScale: 3, volume: 4 } }), G.KNOWN);
    ok(weird.settings.speed === 1 && weird.settings.trailCount === 3 && weird.settings.textScale === 1 && weird.settings.volume === 1, 'settings clamped');
    St._put(St.KEYS.save, JSON.stringify(St.fresh('1.0.0')));
    St.load({ known: G.KNOWN }); St.get().progress.runs = 5; St.save(); St.save();
    St._put(St.KEYS.save, '{broken');
    var rec = St.load({ known: G.KNOWN });
    ok(St.status() === 'recovered' && rec.progress.runs === 5, 'corrupt save → recovered from .bak');
    ok(St._raw(St.KEYS.corrupt) === '{broken', 'the corrupt file is kept aside');
    St.get().trial.mode = 'full'; St.get().editor.slots.push({ id: 'E-1', stage: G.blankStage() });
    var w = St.wipe();
    ok(w.trial.mode === 'full' && w.progress.runs === 0 && w.editor.slots.length === 1, 'reset keeps ownership and your own stages');
    St._put(St.KEYS.save, JSON.stringify({ gameId: 'qroom.g03' })); St.load({ known: G.KNOWN });
    ok(St.status() === 'corrupt' || St.status() === 'recovered', 'another game’s save is not taken');
  });

  section('records: stars are OR’d across runs, same route detected, achievements wait in the trial (spec A2.5 · B5.2)', function () {
    var sv = freeSave(), s = ST.BY_ID['1-03'], p = PR['1-03'];
    if (!p) { ok(false, 'needs proofs'); return; }
    var ra = S.run(s, p.a), o1 = G.record(sv, s, ra, p.a, { full: false });
    ok(o1.ev.s1 && o1.ev.s2 && o1.newFlags.join() === '1,2', '★1 ★2 from route a');
    var rb = S.run(s, p.b), o2 = G.record(sv, s, rb, p.b, { full: false });
    ok(o2.ev.s3 && o2.newFlags.join() === '3' && G.starsOf(G.rec(sv, '1-03')) === 3, '★3 added, earlier stars kept');
    var o3 = G.record(sv, s, rb, p.b, { full: false });
    ok(o3.sameRoute && !o3.newFlags.length, 'the same route is recognised');
    ok(G.rec(sv, '1-03').minCost === Math.min(S.cost(p.a), S.cost(p.b)), 'lowest cost kept');
    var fail = G.record(sv, s, S.run(s, []), [], { full: false });
    ok(!fail.ev.s1 && G.starsOf(G.rec(sv, '1-03')) === 3, 'a failed run takes nothing away');
    var p1 = PR['1-01'], o4 = G.record(sv, ST.BY_ID['1-01'], S.run(ST.BY_ID['1-01'], p1.a), p1.a, { full: false });
    ok(o4.ach.some(function (a) { return a.id === 'FIRST_CLEAR' && a.pending; }) && sv.achievements.indexOf('FIRST_CLEAR') < 0, 'trial: FIRST_CLEAR waits');
    var got = G.adoptPending(sv);
    ok(got.indexOf('FIRST_CLEAR') >= 0 && sv.achievements.indexOf('FIRST_CLEAR') >= 0 && sv.trial.mode === 'full', 'granted on unlock');
    // progression
    var sv2 = freeSave();
    ok(G.stageOpen(sv2, '1-02', true) && !G.stageOpen(sv2, '1-03', true), 'the first two stages open');
    for (var i = 1; i <= 8; i++) { var id = '1-' + (i < 10 ? '0' : '') + i; sv2.progress.cleared[id] = { s1: true, s2: false, s3: false, hashes: [] }; }
    ok(G.zoneOpen(sv2, 2, true) && !G.zoneOpen(sv2, 2, false) && !G.zoneOpen(sv2, 3, true), '8 clears open the next zone (full only)');
    ok(G.stageOpen(sv2, '1-10', true) && G.stageOpen(sv2, '2-02', true) && !G.stageOpen(sv2, '2-04', true), 'stage window');
    ok(G.nextStage('1-12') === '2-01' && G.nextStage('4-12') === null, 'next stage');
  });

  section('weekly challenges: 5 mirrored stages a week, one per zone + one, tight budget (spec A3.5)', function () {
    ok(G.isoWeek(new Date(2026, 0, 1)).id === '2026-W01' && G.isoWeek(new Date(2021, 0, 1)).id === '2020-W53' && G.isoWeek(new Date(2026, 11, 7)).id === '2026-W50', 'ISO weeks');
    var a = G.weekChallenges(new Date(2026, 11, 7)), b = G.weekChallenges(new Date(2026, 11, 9)), c = G.weekChallenges(new Date(2026, 11, 14));
    ok(a.list.length === 5, 'five a week');
    ok(JSON.stringify(a.list.map(function (s) { return s.base; })) === JSON.stringify(b.list.map(function (s) { return s.base; })), 'same week → same five');
    ok(JSON.stringify(a.list.map(function (s) { return s.base; })) !== JSON.stringify(c.list.map(function (s) { return s.base; })), 'next week differs');
    ok([1, 2, 3, 4].every(function (z) { return a.list.slice(0, 4).some(function (s) { return s.zone === z; }); }), 'one from each zone');
    ok(a.list.every(function (s, i) { return s.challenge && s.limit === PR[s.base].cBudget && a.list.indexOf(s) === i; }), 'limits from proofs');
    var sv = freeSave(), ch = a.list[0], pc = PR[ch.base].c;
    var r = G.recordChallenge(sv, ch, S.run(ch, pc), pc, { full: true });
    ok(r.done && sv.challenges[ch.id], 'the proof clears the challenge');
    var tooMuch = G.recordChallenge(freeSave(), ch, S.run(ch, pc), pc.concat([{ d: ch.allowed[0], x: 10, y: 10, r: 0, p: 0 }, { d: ch.allowed[0], x: 30, y: 10, r: 0, p: 0 }]), { full: true });
    ok(!tooMuch.done, 'over the limit does not count');
  });

  section('editor: stage codes round trip, tampering caught, slots and limits (spec A3.6)', function () {
    var st = G.blankStage();
    st.name = '넥시 테스트 ★'; st.terrain.push([300, 500, 1000, 700, 16]); st.fixed.push({ d: 'D_SPRING', x: 700, y: 900, r: 2, p: 0 }); st.stars.push([800, 400]);
    var code = G.stageCode(st), r = G.readStageCode(code);
    ok(/^N04S-[A-Za-z0-9_-]+-[0-9a-f]{4}$/.test(code), 'code shape');
    ok(r.ok && r.stage.name === st.name && JSON.stringify(r.stage.terrain) === JSON.stringify(st.terrain) && r.stage.fixed[0].d === 'D_SPRING' && r.stage.stars.length === 1, 'round trip (UTF-8 name too)');
    var bad = code.replace(/-([0-9a-f]{4})$/, function (m0, h) { return '-' + (h === '0000' ? '0001' : '0000'); });
    ok(!G.readStageCode(bad).ok, 'tampered code rejected');
    var junk = G.cleanStage({ budget: 999, start: { x: -50, y: 9999 }, terrain: [[1, 2, 3, 4, 5], 'x'], fixed: [{ d: 'NOPE' }], stars: [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6]] });
    ok(junk.budget === D.EDITOR_BUDGET && junk.start.x === 0 && junk.start.y === 1080 && junk.terrain.length === 1 && junk.terrain[0][4] === 8 && junk.fixed.length === 0 && junk.stars.length === D.EDITOR_STARS, 'cleanStage clamps');
    var sv = freeSave(), noExit = G.blankStage(); noExit.goal = null;
    ok(G.saveSlot(sv, noExit).reason === 'exit', 'an exit is needed to save');
    for (var i = 0; i < D.EDITOR_SLOTS; i++) { var e = G.blankStage(); e.id = 'E-' + i; ok(G.saveSlot(sv, e).ok, 'slot ' + i); }
    var over = G.blankStage(); over.id = 'E-over';
    ok(G.saveSlot(sv, over).reason === 'full', '20 slots at most');
    ok(G.progressAch(sv, { full: true }).some(function (a) { return a.id === 'EDITOR'; }), 'EDITOR achievement');
  });

  section('golden trails: path hashes that must never change between releases (spec B3.5)', function () {
    var GOLD = [
      ['1-01', [{ d: 'D_RAMP', x: 300, y: 460, r: 0, p: 0 }], 'goal', '426658d72ac9c9d9'],
      ['2-05', [], null, 'dac9cc3a04586d86'],
      ['S02', [], null, 'cfc68257491c07a3']
    ];
    GOLD.forEach(function (gd) {
      var res = S.run(ST.BY_ID[gd[0]], gd[1]), h = S.pathHash(res.frames);
      if (gd[2]) ok(res.outcome === gd[2], gd[0] + ' outcome ' + res.outcome);
      ok(h === gd[3], gd[0] + ' golden hash ' + h);
    });
  });

  g.result = { pass: pass, fail: fail, fails: fails };
  log('');
  log(pass + ' passed, ' + fail + ' failed');
  fails.forEach(function (f) { log('  ✗ ' + f); });
})(typeof globalThis !== 'undefined' ? globalThis : this);
