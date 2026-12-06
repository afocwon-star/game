/* ZERO'S STRANGE MART — NightDirector: pure, deterministic game logic (no DOM).
 * A night is fully determined by (seed, night index, attempt): the same inputs give the same store on every device.
 * The UI only reads plans and scene states from here and reports the player's verdict back through resolve(). */
(function (root) {
  'use strict';
  var D = root.ZM_DATA;
  var A_BY = {}, V_BY = {}, G_BY = {};
  D.ANOMALIES.forEach(function (a) { A_BY[a.id] = a; });
  D.VARIATIONS.forEach(function (v) { V_BY[v.id] = v; });
  D.GUESTS.forEach(function (g) { G_BY[g.id] = g; });

  /* ---------- deterministic helpers ---------- */
  function hash(str) { // FNV-1a 32-bit
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }
  function rng(seed) { // mulberry32
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  function weighted(r, arr, w) {
    var sum = 0, i;
    for (i = 0; i < arr.length; i++) sum += w(arr[i]);
    var x = r() * sum;
    for (i = 0; i < arr.length; i++) { x -= w(arr[i]); if (x < 0) return arr[i]; }
    return arr[arr.length - 1];
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function getPath(o, path) {
    var parts = path.split('.');
    for (var i = 0; i < parts.length; i++) { if (o == null) return undefined; o = o[parts[i]]; }
    return o;
  }
  function setPath(o, path, val) {
    var parts = path.split('.');
    for (var i = 0; i < parts.length - 1; i++) {
      if (o[parts[i]] == null || typeof o[parts[i]] !== 'object') o[parts[i]] = {};
      o = o[parts[i]];
    }
    o[parts[parts.length - 1]] = val;
  }
  function topKeys(patch) { return Object.keys(patch || {}).map(function (k) { return k.split('.')[0]; }); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function chapterOf(n) { return n <= 6 ? 1 : n <= 12 ? 2 : n <= 18 ? 3 : n <= 24 ? 4 : 5; }
  function contentId(n) { return 'g05.night.' + ('00' + n).slice(-3); }
  function latestCheckpoint(n) {
    var cp = 1;
    D.CHECKPOINTS.forEach(function (c) { if (c <= n) cp = c; });
    return cp;
  }

  /* An anomaly and a normal variation can't share a night if they touch the same part of the store,
   * if the anomaly lists the variation as ambiguous, or if one needs guests the other forbids. */
  function guestSlotsOf(item) {
    var s = {};
    topKeys(item.set).concat(topKeys(item.clue)).forEach(function (k) { if (/^guest[ACD]$/.test(k)) s[k.slice(5)] = true; });
    if (item.needGuest) s[item.needGuest] = true;
    return s;
  }
  function conflicts(a, v) {
    if (!a || !v) return false;
    if (a.excl && a.excl.indexOf(v.id) >= 0) return true;
    var ak = topKeys(a.set), vk = topKeys(v.set).concat(topKeys(v.clue));
    for (var i = 0; i < ak.length; i++) if (vk.indexOf(ak[i]) >= 0) return true;
    if (a.noGuests && Object.keys(guestSlotsOf(v)).length) return true;
    return false;
  }

  /* ---------- planning a night ----------
   * opts: { seed, night, attempt, chapter?, codex: {anomalies:[]}, freeOnly, forceAnomaly?, forceNormal?, pool? , date? } */
  function planNight(opts) {
    var n = opts.night, ch = opts.chapter || chapterOf(n);
    var r = rng(hash((opts.seed >>> 0) + ':' + n + ':' + (opts.attempt || 0) + ':' + (opts.salt || 'std')));
    var nd = D.NIGHTS[Math.min(29, n - 1)];
    var fixed = opts.fixed !== undefined ? opts.fixed : (nd && nd.fixed);
    var known = {};
    ((opts.codex && opts.codex.anomalies) || []).forEach(function (id) { known[id] = true; });

    // 1. anomaly or not (about two nights in three)
    var hasAnomaly = fixed === 'normal' ? false : fixed === 'anomaly' ? true : r() < 0.66;
    var anomaly = null;
    if (hasAnomaly) {
      var pool = (opts.pool || D.ANOMALIES).filter(function (a) { return a.ch <= ch && (!opts.freeOnly || a.ch === 1); });
      if (fixed === 'anomaly' && !opts.pool) pool = pool.filter(function (a) { return a.diff === 1; });
      if (opts.avoid) { var rest = pool.filter(function (a) { return opts.avoid.indexOf(a.id) < 0; }); if (rest.length) pool = rest; }
      // new kinds of the chapter come up more often; unregistered anomalies are preferred so the codex can fill
      anomaly = weighted(r, pool, function (a) { return (a.ch === ch ? 3 : 1) * (known[a.id] ? 1 : 10); });
    }

    // 2. a normal variation (the store's "allowed" change) on most nights after the first
    var variation = null;
    if (fixed !== 'normal' && r() < (ch === 1 ? 0.5 : 0.62)) {
      var vch = Math.min(ch, 4);
      var vpool = D.VARIATIONS.filter(function (v) { return v.ch <= vch && (!opts.freeOnly || v.ch === 1) && !conflicts(anomaly, v); });
      if (vpool.length) variation = pick(r, vpool);
    }

    // 3. guests
    var gpool = D.GUESTS.filter(function (g) { return g.ch <= ch && (!opts.freeOnly || g.ch === 1); }).map(function (g) { return g.id; });
    var range = (nd && nd.guests) || [0, 2], count = range[0] + Math.floor(r() * (range[1] - range[0] + 1));
    var need = {};
    [anomaly, variation].forEach(function (it) { if (it) { var s = guestSlotsOf(it); for (var k in s) need[k] = true; } });
    if (anomaly && anomaly.noGuests) { count = 0; need = {}; }
    var slots = {};
    var forced = {};
    [variation, anomaly].forEach(function (it) {
      if (!it) return;
      var all = {}; var k;
      for (k in (it.set || {})) all[k] = it.set[k];
      for (k in (it.clue || {})) all[k] = it.clue[k];
      for (k in all) { var m = /^guest([ACD])\.id$/.exec(k); if (m) forced[m[1]] = all[k]; }
    });
    Object.keys(need).forEach(function (s) { slots[s] = true; });
    var order = ['A', 'C', 'D'];
    while (Object.keys(slots).length < count) {
      var free = order.filter(function (s) { return !slots[s]; });
      if (!free.length) break;
      // the counter is the busiest spot
      slots[!slots.A && r() < 0.6 ? 'A' : pick(r, free)] = true;
    }
    var used = {}, guests = {};
    Object.keys(forced).forEach(function (s) { used[forced[s]] = true; });
    order.forEach(function (s) {
      if (!slots[s]) return;
      var id = forced[s];
      if (!id) {
        var left = gpool.filter(function (g) { return !used[g]; });
        id = pick(r, left.length ? left : gpool);
      }
      used[id] = true;
      guests[s] = { id: id, pose: 'front', expr: Math.floor(r() * 3), line: Math.floor(r() * 5) };
    });
    if (anomaly && anomaly.set['guestD.copyA'] && guests.A) guests.D = { id: guests.A.id, pose: 'front', expr: guests.A.expr, line: guests.A.line };

    // 4. time, date, receipt
    var minutes = 50 + Math.min(n, 30) * 6 + Math.floor(r() * 40);  // 00:56 – 04:50, later nights later
    var time = { h: Math.floor(minutes / 60), m: minutes % 60, s: Math.floor(r() * 50) };
    var date = opts.date || { y: 2026, m: 11, d: Math.min(n, 30) };
    var items = [], k2 = 2 + Math.floor(r() * 2);
    while (items.length < k2) { var it = Math.floor(r() * D.ITEMS.length); if (items.indexOf(it) < 0) items.push(it); }

    return {
      night: n, chapter: ch, contentId: contentId(n), seed: opts.seed >>> 0, attempt: opts.attempt || 0,
      anomalyId: anomaly ? anomaly.id : null, variationId: variation ? variation.id : null,
      guests: guests, time: time, date: date, items: items
    };
  }

  /* ---------- the scene state for a plan (baseline → guests → variation → anomaly) ---------- */
  function applyPatch(st, patch) { for (var k in (patch || {})) setPath(st, k, clone(patch[k])); }
  function sceneState(plan) {
    var st = clone(D.BASE);
    ['A', 'C', 'D'].forEach(function (s) { if (plan.guests[s]) st['guest' + s] = clone(plan.guests[s]); });
    var v = plan.variationId && V_BY[plan.variationId], a = plan.anomalyId && A_BY[plan.anomalyId];
    if (v) { applyPatch(st, v.set); applyPatch(st, v.clue); }
    if (a) applyPatch(st, a.set);
    st.time = clone(plan.time); st.date = clone(plan.date);
    var total = 0;
    st.receiptItems = plan.items.map(function (i) { total += D.ITEMS[i][1]; return i; });
    st.registerTotal = total - (st.receipt.discount || 0);
    st.receiptTotal = st.registerTotal + (st.receipt.mismatch || 0);
    // a guest at the mirror, or one whose reflection is the point, stands in front of it
    if (st.guestD && (st.guestD.atMirror || st.mirror.noGuest)) st.guestD.atMirror = true;
    if (st.guestD && st.guestD.atMirror) st.guestD.pose = 'back';
    // things that are always true together
    if (st.storage === 'open' || st.cctv.storageOpen) st.cctvShowsOpen = true;
    st.night = plan.night; st.chapter = plan.chapter;
    st.sounds = soundscape(st);
    return st;
  }

  /* What can be heard tonight: [zone, kind, variant] — every entry also becomes a caption + waveform. */
  function soundscape(st) {
    var s = st.sound, out = [];
    out.push(['B', 'fridge', s.fridge]);
    out.push([st.tubes[4] === 'off' && st.tubes[5] === 'off' ? 'A' : 'C', 'tube', s.tube]);
    if (!st.clock.digital && !st.clock.stopped) out.push(['A', 'tick', s.tick]);
    var anyGuest = st.guestA || st.guestC || st.guestD;
    if (anyGuest) out.push(['A', 'door', 'chime']);
    if (s.door === 'ghost') out.push(['A', 'door', 'chime']);
    if (anyGuest) out.push([st.guestC ? 'C' : st.guestD ? 'D' : 'A', 'steps', s.steps === 'double' ? 'double' : 'single']);
    if (st.guestA && st.registerTotal) out.push(['A', 'scan', 'single']);
    if (s.scan === 'triple') out.push(['A', 'scan', 'triple']);
    if (s.storage) out.push(['D', 'storage', s.storage]);
    if (s.mirror) out.push(['D', 'mirror', s.mirror]);
    if (s.radio) out.push(['A', 'radio', s.radio]);
    if (s.mop) out.push(['C', 'mop', s.mop]);
    return out;
  }

  /* ---------- runs ---------- */
  function newRun(mode, seed, startNight) {
    startNight = startNight || 1;
    return {
      mode: mode || 'standard', seed: seed >>> 0, night: startNight, start: startNight,
      checkpoint: mode === 'purist' ? 1 : latestCheckpoint(startNight), attempt: 0,
      misses: 0, streak: 0, best: 0, completed: [], nightMisses: {}, recent: [],
      score: { base: 100, accuracy: 0, codex: 0, streak: 0 }, cleanRun: 0
    };
  }
  function scoreTotal(sc) { return Math.max(0, sc.base + sc.accuracy + sc.codex + sc.streak); }

  function planFor(run, codex, freeOnly) {
    if (run.mode === 'daily') return planDaily(run.date, run.night, codex);
    return planNight({ seed: run.seed, night: run.night, attempt: run.attempt, codex: codex, freeOnly: freeOnly, avoid: run.recent });
  }

  /* daily: the date seeds 10 nights from the whole pool; nights 8 and 10 are always normal (spec B3.5) */
  function dailyOrder(dateStr) {
    var r = rng(hash('daily:' + dateStr + ':' + D.CONTENT_VERSION));
    var pool = D.ANOMALIES.filter(function (a) { return a.diff <= 3; }).map(function (a) { return a.id; });
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    return pool.slice(0, 8);
  }
  function planDaily(dateStr, i, codex) {
    var order = dailyOrder(dateStr);
    var normal = i === 8 || i === 10;
    var aid = normal ? null : order[i <= 7 ? i - 1 : 7];
    var p = dateStr.split('-');
    var plan = planNight({ seed: hash(dateStr), night: Math.min(30, 24 + i), attempt: 0, chapter: 5, salt: 'daily' + i, codex: codex,
      fixed: normal ? 'normal' : 'anomaly', pool: [A_BY[aid] || D.ANOMALIES[0]], date: { y: +p[0], m: +p[1], d: +p[2] } });
    plan.daily = i; plan.contentId = 'g05.daily.' + i;
    return plan;
  }

  /* resolve(run, plan, saidAnomaly, pins, codex) → result. Mutates run and codex (arrays of ids). */
  function resolve(run, plan, saidAnomaly, pins, codex) {
    var truth = !!plan.anomalyId, correct = !!saidAnomaly === truth;
    var a = truth ? A_BY[plan.anomalyId] : null, v = plan.variationId ? V_BY[plan.variationId] : null;
    var marked = !!(a && (pins || []).some(function (k) { return a.marks.indexOf(k) >= 0; }));
    var registered = [];
    function reg(list, id, kind) {
      if (id && codex[list].indexOf(id) < 0) {
        codex[list].push(id); registered.push([kind, id]);
        run.score.codex = Math.min(360, run.score.codex + 5);
      }
    }
    // spotting the anomaly registers it whatever the verdict; guests are registered once met
    if (marked) reg('anomalies', a.id, 'anomaly');
    ['A', 'C', 'D'].forEach(function (s) { if (plan.guests[s]) reg('guests', plan.guests[s].id, 'guest'); });
    var res = { correct: correct, truth: truth, said: !!saidAnomaly, anomalyId: plan.anomalyId, variationId: plan.variationId,
      marked: marked, passed: truth && correct && !marked, night: plan.night, registered: registered };

    if (a) { run.recent.push(a.id); if (run.recent.length > 8) run.recent.shift(); }
    if (correct) {
      if (v) reg('normals', v.id, 'normal');
      run.score.accuracy = Math.min(300, run.score.accuracy + 10);
      run.streak += 1; run.best = Math.max(run.best, run.streak); run.cleanRun += 1;
      if (run.streak % 5 === 0) run.score.streak = Math.min(120, run.score.streak + 20);
      if (run.completed.indexOf(plan.night) < 0) run.completed.push(plan.night);
      var last = run.mode === 'daily' ? 10 : 30;
      res.next = plan.night >= last ? null : plan.night + 1;
      res.finished = plan.night >= last;
    } else {
      run.misses += 1; run.streak = 0; run.cleanRun = 0;
      run.score.accuracy -= 15;
      run.nightMisses[plan.night] = (run.nightMisses[plan.night] || 0) + 1;
      res.reason = truth ? [a.what, a.where] : v ? [v.desc, v.where] : null; // null → generic "same as last night" text
      if (run.mode === 'daily') { res.next = plan.night >= 10 ? null : plan.night + 1; res.finished = plan.night >= 10; }
      else {
        res.next = run.mode === 'purist' ? 1 : latestCheckpoint(plan.night);
        res.backTo = res.next;
        res.hint = run.nightMisses[plan.night] >= 2;
      }
    }
    if (res.next != null) {
      if (res.next !== plan.night + 1 || run.mode === 'daily') run.attempt += 1;
      run.night = res.next;
      if (run.mode !== 'purist' && run.mode !== 'daily') run.checkpoint = latestCheckpoint(run.night);
    }
    res.score = scoreTotal(run.score);
    return res;
  }

  /* hint for a night already missed twice: the one place worth looking */
  function hintFor(plan) {
    if (plan.anomalyId) return { zone: A_BY[plan.anomalyId].zone, text: A_BY[plan.anomalyId].where };
    if (plan.variationId) return { zone: V_BY[plan.variationId].clueMark.charAt(0), text: V_BY[plan.variationId].where };
    return { zone: null, text: null };
  }

  function grade(misses, codexCount) {
    if (misses <= 1 && codexCount >= 66) return 'S';
    if (misses <= 4 && codexCount >= 50) return 'A';
    if (misses <= 9) return 'B';
    return 'C';
  }
  function ending(codexCount, hadB, knocks) {
    if (codexCount >= 72) return hadB && knocks >= 3 ? 'C' : 'B';
    return 'A';
  }

  root.ZM_DIRECTOR = {
    hash: hash, rng: rng, clone: clone, getPath: getPath, setPath: setPath, pad2: pad2,
    chapterOf: chapterOf, contentId: contentId, latestCheckpoint: latestCheckpoint, conflicts: conflicts,
    planNight: planNight, planDaily: planDaily, dailyOrder: dailyOrder, planFor: planFor, sceneState: sceneState, soundscape: soundscape,
    newRun: newRun, resolve: resolve, scoreTotal: scoreTotal, hintFor: hintFor, grade: grade, ending: ending,
    A: A_BY, V: V_BY, G: G_BY
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
