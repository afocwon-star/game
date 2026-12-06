/* TORI'S REPAIR SHOP — the repair director: what is open, one repair session (placing parts, wiring, undo, tests),
 * delivering (stars, memories, seasons, hidden jobs, achievements). No drawing here — app.js only calls these.
 * Spec A2.1 / A2.5 / A2.6 / B3.1 / B3.6. */
(function (root) {
  'use strict';
  var S = root.TS_SIM, R = root.TS_REPAIRS, D = root.TS_DATA, K = root.TS_CONTENT, PF = root.TS_PROOFS;

  var MAIN = R.REPAIRS.filter(function (r) { return !r.hidden; });
  function bySeason(season) { return R.REPAIRS.filter(function (r) { return r.season === season; }); }
  function doneIn(save, season, except) { return bySeason(season).filter(function (r) { return r.id !== except && save.progress.completed.indexOf(r.id) >= 0; }).length; }
  function seasonOpen(save, season) {
    var i = D.SEASONS.indexOf(season);
    if (i <= 0) return true;
    return doneIn(save, D.SEASONS[i - 1]) >= D.SEASON_NEED;
  }
  /* is this job on the shop's list today? (rights are checked separately, by the entitlement gate) */
  function repairOpen(save, r) {
    if (r.hidden) return save.progress.hiddenUnlocked.indexOf(r.id) >= 0;
    if (!seasonOpen(save, r.season)) return false;
    if (r.final) return doneIn(save, 'winter', r.id) >= D.SEASON_NEED;
    return true;
  }
  function currentSeason(save) {
    var s = 'spring';
    D.SEASONS.forEach(function (x) { if (seasonOpen(save, x)) s = x; });
    return s;
  }
  function codexRatio(save) {
    var p = save.progress, total = Object.keys(K.ITEMS).length + Object.keys(K.CUSTOMERS).filter(function (c) { return !K.CUSTOMERS[c].self; }).length + Object.keys(K.MEMORIES).length;
    return (p.seenItems.length + p.seenCustomers.length + p.memories.length) / total;
  }

  /* ---------- a session ---------- */
  function budget(r, assist) { return r.budget + (assist ? 2 : 0); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function newSession(r, opts) {
    opts = opts || {};
    var item = R.ITEMS[r.itemId];
    return {
      repairId: r.id, cfg: S.startConfig(item, r), notes: { causes: [], memo: '', records: [] },
      failCount: 0, replacements: 0, placed: {}, undo: [], redo: [], tests: 0, measured: false, measuredBeforeTest: false,
      assist: !!opts.assist, hintShown: false, at: new Date().toISOString()
    };
  }
  function snap(sess) { return clone({ cfg: sess.cfg, placed: sess.placed, replacements: sess.replacements }); }
  function push(sess) { sess.undo.push(snap(sess)); if (sess.undo.length > 200) sess.undo.shift(); sess.redo = []; }
  function restore(sess, s) { sess.cfg = s.cfg; sess.placed = s.placed; sess.replacements = s.replacements; }
  function undo(sess) { if (!sess.undo.length) return false; sess.redo.push(snap(sess)); restore(sess, sess.undo.pop()); return true; }
  function redo(sess) { if (!sess.redo.length) return false; sess.undo.push(snap(sess)); restore(sess, sess.redo.pop()); return true; }
  function reset(sess, r) { push(sess); var fresh = newSession(r); sess.cfg = fresh.cfg; sess.placed = {}; return true; } // replacements stay: they happened

  function partsCount(sess) { return Object.keys(sess.cfg.parts).length; }
  function slotOf(item, id) { return item.slots.filter(function (s) { return s.id === id; })[0] || null; }
  function defaultParam(pid, item, slotId) {
    var P = S.PARAM[pid]; if (!P) return null;
    if (P.node) return 'P' in S.orderOf(item).idx ? 'P' : item.nodes[0].id;
    return P.def;
  }
  /* take a part out: the slot's faults go with it (a fresh part, a cleaned contact — spec A2.3) */
  function takeOut(sess, slotId) {
    if (!sess.cfg.parts[slotId]) return;
    if (sess.placed[slotId]) sess.replacements += 1;        // swapping a part you placed counts (★2); removing a broken original never does
    delete sess.cfg.parts[slotId]; delete sess.placed[slotId];
    if (sess.cfg.ox) delete sess.cfg.ox[slotId];
  }
  function placePart(sess, r, slotId, pid, avail) {
    var item = R.ITEMS[r.itemId], slot = slotOf(item, slotId);
    if (!slot) return { ok: false, reason: 'noslot' };
    if (slot.allowed.indexOf(pid) < 0) return { ok: false, reason: 'fit' };
    if ((avail || r.parts).indexOf(pid) < 0) return { ok: false, reason: 'locked' };
    if (!sess.cfg.parts[slotId] && partsCount(sess) >= budget(r, sess.assist)) return { ok: false, reason: 'budget' };
    push(sess);
    takeOut(sess, slotId);
    sess.cfg.parts[slotId] = { id: pid, p: defaultParam(pid, item, slotId) };
    sess.placed[slotId] = true;
    return { ok: true };
  }
  function removePart(sess, slotId) {
    if (!sess.cfg.parts[slotId]) return { ok: false };
    push(sess); takeOut(sess, slotId); return { ok: true };
  }
  function setParam(sess, r, slotId, v) {
    var p = sess.cfg.parts[slotId]; if (!p) return { ok: false };
    var P = S.PARAM[p.id]; if (!P) return { ok: false };
    if (P.node) { if (S.orderOf(R.ITEMS[r.itemId]).idx[v] == null || v === slotId) return { ok: false }; }
    else { v = Math.max(P.min, Math.min(P.max, v | 0)); }
    if (p.p === v) return { ok: true, same: true };
    push(sess); p.p = v; return { ok: true };
  }
  /* wires: along a trace only; a stray short can only be taken away; a loose wire is re-seated by unhooking it */
  function toggleWire(sess, r, a, b) {
    var item = R.ITEMS[r.itemId], k = S.wkey(item, a, b), c = sess.cfg, has = c.wires.indexOf(k) >= 0;
    if (c.shorts && c.shorts[k] && has) { push(sess); c.wires.splice(c.wires.indexOf(k), 1); return { ok: true, removed: true, short: true, key: k }; }
    if (!S.isTrace(item, a, b)) return { ok: false, reason: 'notrace' };
    push(sess);
    if (has) { c.wires.splice(c.wires.indexOf(k), 1); if (c.loose) delete c.loose[k]; return { ok: true, removed: true, key: k }; }
    c.wires.push(k); if (c.broken) delete c.broken[k]; if (c.loose) delete c.loose[k];
    return { ok: true, added: true, key: k };
  }
  function toggleCause(sess, code) {
    var i = sess.notes.causes.indexOf(code);
    if (i >= 0) sess.notes.causes.splice(i, 1); else sess.notes.causes.push(code);
  }
  function causeNoted(sess, r) {
    var real = r.faults.map(function (f) { return f.code; });
    return sess.notes.causes.length > 0 && sess.notes.causes.every(function (c) { return real.indexOf(c) >= 0; });
  }
  /* a measurement goes into the notes by itself (spec A4.3) */
  function measure(sess, r, tool, node) {
    var item = R.ITEMS[r.itemId], sim = S.simulate(item, sess.cfg, r.run, r.id);
    var m = S.measure(tool, item, sess.cfg, sim, node);
    if (!m) return null;
    sess.measured = true;
    if (!sess.tests) sess.measuredBeforeTest = true;
    sess.notes.records.unshift({ tool: tool, node: node, part: sess.cfg.parts[node] ? sess.cfg.parts[node].id : null, m: m });
    if (sess.notes.records.length > 30) sess.notes.records.length = 30;
    return m;
  }
  function runTest(sess, r) {
    var item = R.ITEMS[r.itemId], sim = S.simulate(item, sess.cfg, r.run, r.id), ev = S.evaluate(r, sim);
    sess.tests += 1;
    if (sess.tests === 1) sess.firstOk = ev.ok;
    if (!ev.ok) sess.failCount += 1;
    return { sim: sim, ev: ev, hint: !ev.ok && sess.failCount >= 5 ? hintFor(r) : null };
  }
  /* after five misses: one place worth checking (spec A2.6) */
  function hintFor(r) {
    var f = r.faults[0], node = f.code === 'F1' || f.code === 'F2' ? f.a : f.node;
    var tool = { F1: f.hidden ? 'magnet' : 'lens', F2: 'meter', F3: 'steth', F4: 'meter', F5: 'lens', F6: 'steth' }[f.code];
    if (f.code === 'F2') node = f.b;
    return { node: node, tool: tool };
  }
  function starsFor(sess, r, ev) {
    return S.stars(r, { ok: ev.ok, partsUsed: partsCount(sess), replacements: sess.replacements, causeNoted: causeNoted(sess, r), assist: sess.assist }, PF[r.id]);
  }

  /* ---------- delivering ---------- */
  function achieved(save) {
    var p = save.progress, got = [];
    function c(id) { return p.completed.indexOf(id) >= 0; }
    if (p.completed.length >= 1) got.push('FIRST_FIX');
    D.SEASONS.forEach(function (s) { if (bySeason(s).every(function (r) { return c(r.id); })) got.push(s.toUpperCase()); });
    if (MAIN.every(function (r) { return p.stars[r.id] === 3; })) got.push('ALL_STARS');
    if (p.memories.length >= 16) got.push('MEMORY_16');
    if (p.memories.length >= 32) got.push('MEMORY_32');
    if ((p.clean || []).length >= 10) got.push('NO_REPLACE_10');
    if (c('hidden_01')) got.push('HIDDEN_1');
    if (c('hidden_02')) got.push('HIDDEN_2');
    if (c('winter_08')) got.push('MOTHER');
    return got;
  }
  function grant(save, ids, locked) {
    var fresh = [];
    ids.forEach(function (id) {
      if (save.achievements.indexOf(id) >= 0 || save.trial.pendingAchievements.indexOf(id) >= 0) return;
      if (locked) save.trial.pendingAchievements.push(id);    // trial: earned now, granted when the full game opens (spec A1.5.4)
      else { save.achievements.push(id); fresh.push(id); }
    });
    return fresh;
  }
  function adoptPending(save) { var ids = save.trial.pendingAchievements.slice(); save.trial.pendingAchievements = []; return grant(save, ids, false); }

  /* hand the item back; returns what changed so the screens can tell the story */
  function deliver(save, r, sess, ev, opts) {
    opts = opts || {};
    var p = save.progress, first = p.completed.indexOf(r.id) < 0, star = starsFor(sess, r, ev), out = { stars: star, first: first, best: false };
    if (first) p.completed.push(r.id);
    if ((p.stars[r.id] || 0) < star) { p.stars[r.id] = star; out.best = !first; }
    var prev = p.best[r.id];
    if (!prev || partsCount(sess) < prev.parts) p.best[r.id] = { parts: partsCount(sess), repl: sess.replacements };
    var mem = K.MEMORIES[r.id];
    out.memoryNew = p.memories.indexOf(mem.id) < 0;
    if (out.memoryNew) p.memories.push(mem.id);
    if (sess.replacements === 0) { p.clean = p.clean || []; if (p.clean.indexOf(r.id) < 0) p.clean.push(r.id); }
    // the next season opens at 6 of 8
    out.newSeason = null;
    D.SEASONS.forEach(function (s) { if (seasonOpen(save, s) && p.seasonsShown.indexOf(s) < 0) { p.seasonsShown.push(s); out.newSeason = s; } });
    // secret jobs
    out.hiddenNew = [];
    Object.keys(D.HIDDEN).forEach(function (id) {
      if (p.hiddenUnlocked.indexOf(id) >= 0) return;
      var h = D.HIDDEN[id], open = h.need === 'masters' ? h.masters.every(function (m) { return p.stars[m] === 3; }) : codexRatio(save) >= h.ratio;
      if (open) { p.hiddenUnlocked.push(id); out.hiddenNew.push(id); }
    });
    var ids = achieved(save);
    if (sess.tests === 1 && sess.measuredBeforeTest) ids.push('MEASURE_FIRST');
    if (sess.assist) ids.push('ASSIST');
    out.achievements = grant(save, ids, !!opts.locked);
    out.ending = r.final && !p.endingSeen;
    if (out.ending) p.endingSeen = true;
    save.currentRepair = null;
    return out;
  }
  function seeBrief(save, r) {
    var p = save.progress;
    if (!K.CUSTOMERS[r.cust].self && p.seenCustomers.indexOf(r.cust) < 0) p.seenCustomers.push(r.cust);
    if (p.seenItems.indexOf(r.itemId) < 0) p.seenItems.push(r.itemId);
  }

  root.TS_GAME = {
    MAIN: MAIN, bySeason: bySeason, doneIn: doneIn, seasonOpen: seasonOpen, repairOpen: repairOpen, currentSeason: currentSeason, codexRatio: codexRatio,
    budget: budget, newSession: newSession, placePart: placePart, removePart: removePart, setParam: setParam, toggleWire: toggleWire,
    toggleCause: toggleCause, causeNoted: causeNoted, measure: measure, runTest: runTest, hintFor: hintFor, starsFor: starsFor,
    undo: undo, redo: redo, reset: reset, partsCount: partsCount, deliver: deliver, achieved: achieved, adoptPending: adoptPending, seeBrief: seeBrief
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
