/* ZERO'S STRANGE MART — release gate tests (spec B4.2 / B4.3).
 * anomaly_lint · night_lint · string_lint · entitlement_lint · render checks · 30-night simulations · save roundtrip/migration.
 * Runs in JavaScriptCore (tools/test.sh) and Node (tests/node-run.js). Expects ZM_* globals to be loaded. */
(function (g) {
  'use strict';
  var D = g.ZM_DATA, R = g.ZM_DIRECTOR, S = g.ZM_SCENE, St = g.ZM_STORE, log = g.log || function () { };
  var pass = 0, fail = 0, fails = [];
  function ok(cond, msg) { if (cond) pass++; else { fail++; if (fails.length < 40) fails.push(msg); } }
  function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function section(name, fn) { var f0 = fail; try { fn(); } catch (e) { ok(false, name + ' threw ' + e + (e && e.stack ? '\n' + e.stack : '')); } log((fail === f0 ? '  ok   ' : '  FAIL ') + name); }

  section('anomaly_lint: 72 rows, 9 kinds × 8, unique ids, baseline ≠ applied', function () {
    ok(D.ANOMALIES.length === 72, 'expected 72 anomalies, got ' + D.ANOMALIES.length);
    var ids = {}, byCat = {}, byCh = {};
    D.ANOMALIES.forEach(function (a) {
      ok(!ids[a.id], 'duplicate ' + a.id); ids[a.id] = 1;
      byCat[a.cat] = (byCat[a.cat] || 0) + 1; byCh[a.ch] = (byCh[a.ch] || 0) + 1;
      ok(D.CATS[a.cat], a.id + ' unknown category');
      ok(/^[ABCD]$/.test(a.zone), a.id + ' zone');
      ok(a.marks && a.marks.length, a.id + ' has no marks');
      var keys = Object.keys(a.set || {});
      ok(keys.length > 0, a.id + ' empty set');
      keys.forEach(function (k) { ok(!eq(R.getPath(D.BASE, k), a.set[k]), a.id + ': ' + k + ' equals baseline'); });
      (a.excl || []).forEach(function (vid) { ok(R.V[vid], a.id + ' excludes unknown ' + vid); });
      ['name', 'what', 'where'].forEach(function (f) { ok(a[f] && a[f].length === 4, a.id + ' ' + f + ' needs 4 languages'); });
      if (a.cat === 'TALK') ok(a.line && a.line.length === 4, a.id + ' TALK needs a line');
    });
    Object.keys(D.CATS).forEach(function (c) { ok(byCat[c] === 8, c + ' should have 8, has ' + byCat[c]); });
    ok(byCh[1] === 12, 'chapter 1 (free) must have exactly 12 anomalies, has ' + byCh[1]);
  });

  section('variation_lint: 24 rows, 6 per chapter 1–4, every one has a clue', function () {
    ok(D.VARIATIONS.length === 24, '24 variations');
    var byCh = {};
    D.VARIATIONS.forEach(function (v) {
      byCh[v.ch] = (byCh[v.ch] || 0) + 1;
      ok(v.clueMark, v.id + ' has no clue mark');
      Object.keys(v.set).forEach(function (k) { ok(!eq(R.getPath(D.BASE, k), v.set[k]), v.id + ': ' + k + ' equals baseline'); });
      ['name', 'desc', 'where'].forEach(function (f) { ok(v[f] && v[f].length === 4, v.id + ' ' + f); });
    });
    [1, 2, 3, 4].forEach(function (c) { ok(byCh[c] === 6, 'chapter ' + c + ' variations: ' + byCh[c]); });
  });

  section('night_lint: 30 nights, no gaps, checkpoints 1·6·12·18·24, 5 chapters × 6', function () {
    ok(D.NIGHTS.length === 30, '30 nights');
    D.NIGHTS.forEach(function (n, i) { ok(n.index === i + 1, 'night index gap at ' + i); ok(n.id === 'g05.night.' + ('00' + (i + 1)).slice(-3), 'night id ' + n.id); });
    ok(eq(D.NIGHTS.filter(function (n) { return n.checkpoint; }).map(function (n) { return n.index; }), [1, 6, 12, 18, 24]), 'checkpoints');
    ok(D.STORY.length === 30, '30 story lines');
    ok(D.GUESTS.length === 12, '12 guests');
    var lines = 0; D.GUESTS.forEach(function (gu) { lines += gu.lines.length; });
    ok(lines === 60, '60 guest lines, got ' + lines);
    ok(D.ACHIEVEMENTS.length === 12, '12 achievements');
    D.ACHIEVEMENTS.forEach(function (a) { ok(/^ACH_G05_[A-Z0-9_]+$/.test(a.id), 'achievement id ' + a.id); });
  });

  section('entitlement_lint: free = nights 1–6, 12 anomalies, 6 variations, 4 guests', function () {
    var E = D.ENTITLEMENTS;
    ok(eq(E.freeContent, ['g05.night.001', 'g05.night.002', 'g05.night.003', 'g05.night.004', 'g05.night.005', 'g05.night.006']), 'freeContent');
    ok(E.gate.showAfter === 'g05.night.006', 'gate after night 6');
    ok(E.products.unlock.steamAppId === 0 && E.demo.appId === 0, 'store ids stay 0 in source');
    ok(D.ANOMALIES.filter(function (a) { return a.ch === 1; }).length === 12, 'free anomalies 12');
    ok(D.VARIATIONS.filter(function (v) { return v.ch === 1; }).length === 6, 'free variations 6');
    ok(D.GUESTS.filter(function (x) { return x.ch === 1; }).length === 4, 'free guests 4');
    // nothing outside chapter 1 can appear in a free night
    for (var s = 1; s <= 300; s++) for (var n = 1; n <= 6; n++) {
      var p = R.planNight({ seed: s * 7919, night: n, attempt: s % 3, freeOnly: true, codex: { anomalies: [] } });
      if (p.anomalyId) ok(R.A[p.anomalyId].ch === 1, 'free night got ' + p.anomalyId);
      if (p.variationId) ok(R.V[p.variationId].ch === 1, 'free night got ' + p.variationId);
      ['A', 'C', 'D'].forEach(function (sl) { if (p.guests[sl]) ok(R.G[p.guests[sl].id].ch === 1, 'free night guest ' + p.guests[sl].id); });
    }
  });

  section('string_lint: every text has ko/en/ja/zh, no empty strings', function () {
    var bad = 0;
    function walk(o, path) {
      if (Array.isArray(o)) {
        if (o.length === 4 && o.every(function (x) { return typeof x === 'string'; })) { o.forEach(function (x, i) { if (!x.trim()) { bad++; ok(false, 'empty string at ' + path + '[' + i + ']'); } }); return; }
        o.forEach(function (x, i) { walk(x, path + '[' + i + ']'); });
      } else if (o && typeof o === 'object') for (var k in o) if (k !== 'BASE' && k !== 'labels') walk(o[k], path + '.' + k);
    }
    walk({ A: D.ANOMALIES, V: D.VARIATIONS, G: D.GUESTS, F: D.FACTS, S: D.STORY, C: D.CHAPTERS, E: D.ENDINGS, H: D.ACHIEVEMENTS, Z: D.ZONES, K: D.CATS }, 'data');
    ok(bad === 0, bad + ' empty strings');
  });

  section('render: every anomaly changes what is drawn (or heard) and its mark exists', function () {
    D.ANOMALIES.forEach(function (a) {
      var base = { seed: 4242, night: 26, attempt: 0, chapter: 5, codex: { anomalies: [] } };
      var p1 = R.planNight(Object.assign({}, base, { fixed: 'anomaly', pool: [a] }));
      ok(p1.anomalyId === a.id, a.id + ' was not planned');
      var p0 = R.clone(p1); p0.anomalyId = null;
      if (a.set['guestD.copyA']) delete p0.guests.D; // the second copy only exists because of the anomaly
      var s1 = R.sceneState(p1), s0 = R.sceneState(p0);
      var svg1 = S.render(s1, 0), svg0 = S.render(s0, 0);
      var heard = JSON.stringify(s1.sounds) !== JSON.stringify(s0.sounds);
      var said = ['A', 'C', 'D'].some(function (sl) { var x = s1['guest' + sl], y = s0['guest' + sl]; return x && y && x.line !== y.line; });
      ok(svg1 !== svg0 || heard || said, a.id + ' changes nothing');
      if (a.cat === 'TALK') ok(said, a.id + ' must change what a guest says');
      if (a.cat === 'SOUND') ok(heard, a.id + ' sound anomaly must change the soundscape');
      var keys = S.keysIn(svg1);
      ok(a.marks.some(function (k) { return keys[k]; }), a.id + ' marks not drawn: ' + a.marks.join(','));
      if (a.noGuests) ok(!s1.guestA && !s1.guestC && !s1.guestD, a.id + ' must have an empty store');
      if (a.needGuest) ok(s1['guest' + a.needGuest], a.id + ' needs a guest in ' + a.needGuest);
      ['en', 'ja', 'zh'].forEach(function (l, i) { ok(S.render(s1, i + 1).length > 1000, a.id + ' renders in ' + l); });
    });
  });

  section('render: every normal variation draws its clue on the same night', function () {
    D.VARIATIONS.forEach(function (v) {
      var p = R.planNight({ seed: 99, night: 20, attempt: 0, chapter: 4, codex: { anomalies: [] }, fixed: 'normal' });
      p.variationId = v.id;
      // fill guest slots the variation relies on (the director does this when it picks the variation itself)
      ['A', 'C', 'D'].forEach(function (sl) {
        var needs = v.needGuest === sl || Object.keys(v.set).concat(Object.keys(v.clue)).some(function (k) { return k.indexOf('guest' + sl + '.') === 0; });
        if (needs && !p.guests[sl]) p.guests[sl] = { id: 'G01', pose: 'front', expr: 0, line: 0 };
      });
      var svg = S.render(R.sceneState(p), 0), keys = S.keysIn(svg);
      ok(keys[v.clueMark], v.id + ' clue ' + v.clueMark + ' not drawn');
      ok(keys[v.mark], v.id + ' mark ' + v.mark + ' not drawn');
    });
  });

  section('director: planned nights never pair an anomaly with a conflicting variation', function () {
    var seen = {};
    for (var s = 1; s <= 400; s++) for (var n = 1; n <= 30; n++) {
      var p = R.planNight({ seed: s * 104729, night: n, attempt: s % 4, codex: { anomalies: [] } });
      if (p.anomalyId) seen[p.anomalyId] = 1;
      var a = p.anomalyId && R.A[p.anomalyId], v = p.variationId && R.V[p.variationId];
      ok(!(a && v && R.conflicts(a, v)), 'conflict ' + p.anomalyId + ' + ' + p.variationId);
      if (a) ok(a.ch <= R.chapterOf(n), p.anomalyId + ' too early on night ' + n);
      if (n === 1) ok(!p.anomalyId && !p.variationId, 'night 1 must be the plain baseline');
      if (n === 2) ok(a && a.diff === 1, 'night 2 must be an easy anomaly');
      if (a && a.noGuests) ok(!Object.keys(p.guests).length, a.id + ' planned with guests');
    }
    ok(Object.keys(seen).length === 72, 'all 72 anomalies reachable, saw ' + Object.keys(seen).length);
    var x = R.planNight({ seed: 5, night: 14, attempt: 2, codex: { anomalies: [] } }), y = R.planNight({ seed: 5, night: 14, attempt: 2, codex: { anomalies: [] } });
    ok(eq(x, y), 'same inputs → same night');
  });

  function simulate(seed, accuracy, pinRate, codex, mode) {
    var run = R.newRun(mode || 'standard', seed, 1), r = R.rng(seed ^ 0x9e3779b9), steps = 0, res = null;
    while (steps++ < 4000) {
      var plan = R.planFor(run, codex, false);
      var right = r() < accuracy, say = right ? !!plan.anomalyId : !plan.anomalyId;
      var pins = plan.anomalyId && r() < pinRate ? [R.A[plan.anomalyId].marks[0]] : [];
      res = R.resolve(run, plan, say, pins, codex);
      if (res.finished) return { run: run, steps: steps, res: res };
      if (res.next == null) return { run: run, steps: steps, stuck: true };
    }
    return { run: run, steps: steps, stuck: true };
  }

  section('progress: 30 nights always finish; misses return to the right checkpoint', function () {
    for (var s = 1; s <= 60; s++) {
      var codex = { anomalies: [], normals: [], guests: [] };
      var out = simulate(s * 31337, 1, 1, codex);
      ok(!out.stuck && out.steps === 30, 'perfect run took ' + out.steps);
      var out2 = simulate(s * 7, 0.9, 0.5, { anomalies: [], normals: [], guests: [] });
      ok(!out2.stuck, 'run with misses got stuck (seed ' + s + ')');
    }
    // checkpoint mapping
    [[1, 1], [5, 1], [6, 6], [11, 6], [12, 12], [17, 12], [18, 18], [23, 18], [24, 24], [30, 24]].forEach(function (c) { ok(R.latestCheckpoint(c[0]) === c[1], 'checkpoint for ' + c[0]); });
    var run = R.newRun('standard', 1, 1); run.night = 9;
    var plan = R.planFor(run, { anomalies: [], normals: [], guests: [] });
    var res = R.resolve(run, plan, !plan.anomalyId, [], { anomalies: [], normals: [], guests: [] });
    ok(!res.correct && res.next === 6 && run.night === 6 && run.attempt === 1, 'miss on night 9 → night 6 with a new roll');
    // same night missed twice shows a hint
    var r2 = R.newRun('standard', 2, 1); r2.night = 3;
    for (var k = 0; k < 2; k++) { r2.night = 3; var pl = R.planFor(r2, { anomalies: [], normals: [], guests: [] }); var rr = R.resolve(r2, pl, !pl.anomalyId, [], { anomalies: [], normals: [], guests: [] }); }
    ok(rr.hint === true, 'second miss on the same night shows a hint');
    ok(R.hintFor(pl).text === null || R.hintFor(pl).text.length === 4, 'hint text is localized');
    // purist goes back to 1
    var pr = R.newRun('purist', 3, 1); pr.night = 20; var pp = R.planFor(pr, { anomalies: [], normals: [], guests: [] });
    var prr = R.resolve(pr, pp, !pp.anomalyId, [], { anomalies: [], normals: [], guests: [] });
    ok(prr.next === 1, 'purist miss goes back to night 1');
    // five misses in a row never leave the game without a next night
    var m5 = R.newRun('standard', 4, 1); m5.night = 13; var nx;
    for (var q = 0; q < 5; q++) { var pq = R.planFor(m5, { anomalies: [], normals: [], guests: [] }); nx = R.resolve(m5, pq, !pq.anomalyId, [], { anomalies: [], normals: [], guests: [] }); ok(nx.next >= 1, 'no next night after miss ' + q); }
  });

  section('codex: all 72 anomalies collectable by pinning within a handful of runs', function () {
    var codex = { anomalies: [], normals: [], guests: [] }, runs = 0;
    while (codex.anomalies.length < 72 && runs < 20) { simulate(1000 + runs, 1, 1, codex); runs++; }
    ok(codex.anomalies.length === 72, 'codex reached ' + codex.anomalies.length);
    log('         (perfect player fills the codex in ' + runs + ' runs; guests ' + codex.guests.length + '/12, normals ' + codex.normals.length + '/24)');
    ok(runs <= 8, 'codex needs too many runs: ' + runs);
  });

  section('scoring and endings follow the spec formula', function () {
    var codex = { anomalies: [], normals: [], guests: [] };
    var out = simulate(77, 1, 0, codex);
    ok(out.run.score.accuracy === 300, 'accuracy capped at 300, got ' + out.run.score.accuracy);
    ok(out.run.score.streak === 120, 'streak bonus capped at 120, got ' + out.run.score.streak);
    ok(R.grade(0, 70) === 'S' && R.grade(3, 55) === 'A' && R.grade(7, 10) === 'B' && R.grade(12, 72) === 'C', 'grades');
    ok(R.ending(40, false, 0) === 'A' && R.ending(72, false, 3) === 'B' && R.ending(72, true, 3) === 'C' && R.ending(72, true, 1) === 'B', 'endings');
    ok(out.res.next === null && out.res.finished, 'night 30 finishes the run');
  });

  section('daily: same date → same 10 nights; nights 8 and 10 are normal', function () {
    var a = [], b = [];
    for (var i = 1; i <= 10; i++) { a.push(R.planDaily('2026-12-06', i, { anomalies: [] }).anomalyId); b.push(R.planDaily('2026-12-06', i, { anomalies: [] }).anomalyId); }
    ok(eq(a, b), 'daily is deterministic');
    ok(a[7] === null && a[9] === null, 'nights 8 and 10 normal');
    ok(a.filter(Boolean).length === 8, '8 anomaly nights');
    var c = []; for (var j = 1; j <= 10; j++) c.push(R.planDaily('2026-12-07', j, { anomalies: [] }).anomalyId);
    ok(!eq(a, c), 'another date gives other nights');
  });

  section('save: roundtrip, v1→v4 migration, corrupt save kept aside, validate()', function () {
    St.wipe();
    var s = St.load({ contentVersion: '1.0.0' });
    s.progress.currentNight = 9; s.codex.anomalies.push('ANOM_PRICE_01'); s.notes.push({ night: 3, text: 'x'.repeat(80), pinned: true });
    St.save();
    var again = St.load({ contentVersion: '1.0.0' });
    ok(again.progress.currentNight === 9 && again.codex.anomalies[0] === 'ANOM_PRICE_01', 'roundtrip');
    ok(St.status() === 'loaded', 'status loaded');
    // a v1 save from an old build
    St._put(St.KEYS.save, JSON.stringify({ schemaVersion: 1, gameId: 'qroom.g05', progress: { currentNight: 14, checkpointNight: 12, mode: 'standard', completedNights: [] }, codex: { anomalies: ['ANOM_TIME_01', 'NOPE'], normals: [], guests: [] }, settings: { locale: 'en' } }));
    var known = { anomalies: {}, normals: {}, guests: {} };
    D.ANOMALIES.forEach(function (x) { known.anomalies[x.id] = 1; }); D.VARIATIONS.forEach(function (x) { known.normals[x.id] = 1; }); D.GUESTS.forEach(function (x) { known.guests[x.id] = 1; });
    var m = St.load({ known: known });
    ok(St.status() === 'migrated' && m.schemaVersion === 4, 'migrated to v4');
    ok(m.trial.mode === 'full', 'night 14 save is treated as full');
    ok(eq(m.codex.anomalies, ['ANOM_TIME_01']), 'unknown codex ids dropped');
    ok(m.settings.locale === 'en' && m.settings.subtitles === true, 'settings kept and defaulted');
    // corrupt
    St._put(St.KEYS.save, '{not json');
    var c = St.load({ known: known });
    ok(St.status() === 'recovered' || St.status() === 'corrupt', 'corrupt save handled: ' + St.status());
    ok(St._raw(St.KEYS.corrupt) === '{not json', 'original kept as .corrupt');
    ok(c.schemaVersion === 4, 'new save after corruption');
    // validate clamps
    var v = St.validate(St.fresh(), known); v.progress.currentNight = 99; v.progress.checkpointNight = 7; St.validate(v, known);
    ok(v.progress.currentNight === 30 && v.progress.checkpointNight === 1, 'validate clamps night/checkpoint');
    var n = St.validate(St.fresh(), known); n.notes = [{ night: 1, text: 'y'.repeat(99) }]; St.validate(n, known);
    ok(n.notes[0].text.length === 60, 'memo capped at 60 chars');
    St.wipe();
  });

  section('ui_strings: every interface string and sound caption in 4 languages', function () {
    var I = g.ZM_I18N; if (!I) { ok(false, 'i18n.js not loaded'); return; }
    Object.keys(I.S).forEach(function (k) {
      var v = I.S[k], list = k === 'howto' ? v : [v];
      list.forEach(function (a, i) {
        ok(a && a.length === 4, 'S.' + k + (k === 'howto' ? '[' + i + ']' : '') + ' needs 4 languages');
        var vars0 = (String(a[0] || a[1]).match(/\{\w+\}/g) || []).sort().join();
        a.forEach(function (x, li) {
          if (k === 'nightSuffix' || (k === 'night' && li === 3)) return; // empty / prefix-only by design
          ok(typeof x === 'string' && (x.length > 0 || k === 'nightSuffix'), 'S.' + k + ' lang ' + li + ' empty');
          if (vars0) ok((x.match(/\{\w+\}/g) || []).sort().join() === vars0, 'S.' + k + ' lang ' + li + ' placeholders differ');
        });
      });
    });
    // every sound the store can make has a caption + waveform
    var need = {};
    D.ANOMALIES.concat(D.VARIATIONS).forEach(function (it) {
      var p = R.planNight({ seed: 3, night: 26, attempt: 0, codex: { anomalies: [] }, fixed: it.id.indexOf('ANOM') === 0 ? 'anomaly' : 'normal', pool: it.id.indexOf('ANOM') === 0 ? [it] : undefined });
      if (it.id.indexOf('NV_') === 0) p.variationId = it.id;
      R.sceneState(p).sounds.forEach(function (e) { need[e[1] + '.' + e[2]] = 1; });
    });
    Object.keys(need).forEach(function (k) {
      var sp = k.split('.'), c = I.SOUNDS[sp[0]] && I.SOUNDS[sp[0]][sp[1]];
      ok(c && c[0].length === 4 && c[1].length === 4 && c[2].length === 8, 'sound caption missing: ' + k);
    });
    ok(Object.keys(need).length >= 14, 'sound variety: ' + Object.keys(need).length);
  });

  g.result = { pass: pass, fail: fail, fails: fails };
  log('  ' + pass + ' checks passed, ' + fail + ' failed');
  fails.forEach(function (f) { log('    - ' + f); });
})(typeof globalThis !== 'undefined' ? globalThis : this);
