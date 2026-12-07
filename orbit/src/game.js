/* NEXI'S MARBLE ORBIT — progress rules: stars, what is open, records, achievements, weekly challenges, editor stage codes.
 * Pure functions over the save object; the screen layer (app.js) calls them and saves. */
(function (root) {
  'use strict';
  var ST = root.ORB_STAGES, D = root.ORB_DATA, S = root.ORB_SIM;
  function proofs() { return (root.ORB_PROOFS && root.ORB_PROOFS.stages) || {}; }
  var KNOWN = {};
  ST.STAGES.forEach(function (s) { KNOWN[s.id] = 1; });
  var ZONE_NEED = 8; // clear 8 of a zone to open the next

  function rec(save, id) { return save.progress.cleared[id] || null; }
  function starsOf(r) { return r ? (r.s1 ? 1 : 0) + (r.s2 ? 1 : 0) + (r.s3 ? 1 : 0) : 0; }
  function zoneStages(z) { return ST.STAGES.filter(function (s) { return s.zone === z; }); }
  function zoneCleared(save, z) { return zoneStages(z).filter(function (s) { var r = rec(save, s.id); return r && r.s1; }).length; }
  function zoneStars(save, z) { return zoneStages(z).reduce(function (n, s) { return n + starsOf(rec(save, s.id)); }, 0); }
  function totalStars(save, freeOnly) {
    return ST.STAGES.reduce(function (n, s) {
      if (freeOnly && D.ENTITLEMENTS.freeContent.indexOf(D.stageCid(s.id)) < 0) return n;
      return n + starsOf(rec(save, s.id));
    }, 0);
  }
  function clearedCount(save) { return ST.STAGES.filter(function (s) { var r = rec(save, s.id); return r && r.s1; }).length; }

  /* what is open. `full` comes from the entitlement — this file never asks it itself */
  function zoneOpen(save, z, full) { if (z === 1) return true; if (!full) return false; return zoneCleared(save, z - 1) >= ZONE_NEED; }
  function stageOpen(save, id, full) {
    var s = ST.BY_ID[id]; if (!s || s.sandbox) return false;
    if (!full && D.ENTITLEMENTS.freeContent.indexOf(D.stageCid(id)) < 0) return false;
    if (!zoneOpen(save, s.zone, full)) return false;
    var r = rec(save, id);
    return (r && r.s1) || s.index <= zoneCleared(save, s.zone) + 2;
  }
  function nextStage(id) {
    var i = ST.STAGES.findIndex ? ST.STAGES.findIndex(function (s) { return s.id === id; }) : -1;
    if (i < 0) for (var k = 0; k < ST.STAGES.length; k++) if (ST.STAGES[k].id === id) i = k;
    return i >= 0 && i + 1 < ST.STAGES.length ? ST.STAGES[i + 1].id : null;
  }

  /* ★1 reach the exit · ★2 cost ≤ budget − 2 · ★3 all hidden stars (spec A2.5) */
  function evaluate(stage, res, placements) {
    var cost = S.cost(placements), goal = res.outcome === 'goal';
    return { s1: goal, s2: goal && cost <= stage.budget - 2, s3: goal && stage.stars.length > 0 && res.got === stage.stars.length, cost: cost };
  }

  function grant(save, id, o) {
    o = o || {};
    if (save.achievements.indexOf(id) >= 0) return false;
    if (!o.full) { // the free trial: remember it, grant it in the full game (spec B5.2)
      if (save.trial.pendingAchievements.indexOf(id) < 0) { save.trial.pendingAchievements.push(id); return 'pending'; }
      return false;
    }
    save.achievements.push(id);
    return true;
  }
  /* the first run of the full game: the trial's achievements are granted at once (spec B3.8) */
  function adoptPending(save) {
    var got = [];
    save.trial.mode = 'full';
    save.trial.pendingAchievements.forEach(function (id) { if (save.achievements.indexOf(id) < 0) { save.achievements.push(id); got.push(id); } });
    save.trial.pendingAchievements = [];
    return got;
  }
  function progressAch(save, o) {
    var out = [];
    function g(id) { var r = grant(save, id, o); if (r) out.push({ id: id, pending: r === 'pending' }); }
    var r1 = rec(save, '1-01'); if (r1 && r1.s1) g('FIRST_CLEAR');
    for (var z = 1; z <= 4; z++) if (zoneCleared(save, z) >= 12) g('ZONE' + z);
    var stars = totalStars(save);
    if (stars >= 48) g('STARS_48');
    if (stars >= 144) g('STARS_144');
    if (save.progress.atMin.length >= 10) g('MIN_10');
    if (save.progress.noMirror.length >= 12) g('NO_MIRROR');
    if (save.editor.slots.length >= 5) g('EDITOR');
    if (save.shared > 0) g('SHARE');
    if (Object.keys(save.challenges).length >= 5) g('CHALLENGE_5');
    return out;
  }

  /* one finished run of an official stage → records + achievements. o: { full } */
  function record(save, stage, res, placements, o) {
    o = o || {};
    var ev = evaluate(stage, res, placements), p = save.progress;
    p.runs++;
    var out = { ev: ev, newFlags: [], newBest: false, sameRoute: false, hash: null, ach: [] };
    if (!ev.s1) return out;
    var hash = S.pathHash(res.frames);
    out.hash = hash;
    var r = p.cleared[stage.id];
    var first = !r;
    if (!r) r = p.cleared[stage.id] = { s1: false, s2: false, s3: false, minCost: null, bestTimeMs: null, hash: null, hashes: [] };
    ['s1', 's2', 's3'].forEach(function (k, i) { if (ev[k] && !r[k]) { r[k] = true; out.newFlags.push(i + 1); } });
    if (!first && (r.minCost == null || ev.cost < r.minCost || r.bestTimeMs == null || res.timeMs < r.bestTimeMs)) out.newBest = true;
    if (r.minCost == null || ev.cost < r.minCost) r.minCost = ev.cost;
    if (r.bestTimeMs == null || res.timeMs < r.bestTimeMs) r.bestTimeMs = res.timeMs;
    out.sameRoute = r.hashes.indexOf(hash) >= 0;
    if (!out.sameRoute) { r.hashes.push(hash); r.hashes = r.hashes.slice(-12); }
    r.hash = hash;
    out.first = first;
    // record-only lists for achievements
    var pr = proofs()[stage.id];
    if (pr && ev.cost <= pr.min && p.atMin.indexOf(stage.id) < 0) p.atMin.push(stage.id);
    if (!placements.some(function (q) { return q.d === 'D_MIRROR'; }) && p.noMirror.indexOf(stage.id) < 0) p.noMirror.push(stage.id);
    for (var z = 2; z <= 4; z++) if (zoneOpen(save, z, true) && p.unlockedZones.indexOf(z) < 0) p.unlockedZones.push(z);
    function g(id) { var x = grant(save, id, o); if (x) out.ach.push({ id: id, pending: x === 'pending' }); }
    if (placements.length === 1 && stage.maxDevices !== 1) g('ONE_DEVICE');
    if (res.timeMs >= 20000) g('LONG_TRAIL');
    out.ach = out.ach.concat(progressAch(save, o));
    return out;
  }

  /* ---------- weekly challenges (spec A3.5): the date picks five mirrored stages from the pool, with a tight budget ---------- */
  function isoWeek(date) {
    var d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    var day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    var y0 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    var w = Math.ceil(((d - y0) / 86400000 + 1) / 7);
    return { year: d.getUTCFullYear(), week: w, id: d.getUTCFullYear() + '-W' + (w < 10 ? '0' : '') + w };
  }
  function challengePool() {
    var pr = proofs();
    return ST.STAGES.filter(function (s) { return pr[s.id] && pr[s.id].c && pr[s.id].cBudget; });
  }
  function weekChallenges(date) {
    var wk = isoWeek(date || new Date()), pool = challengePool();
    if (!pool.length) return { week: wk, list: [] };
    var seed = (wk.year * 53 + wk.week) >>> 0;
    function rnd() { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; }
    var picked = [];
    for (var z = 1; z <= 4; z++) { // one from each zone, then one more from anywhere
      var zp = pool.filter(function (s) { return s.zone === z; });
      if (zp.length) picked.push(zp[Math.floor(rnd() * zp.length)]);
    }
    var rest = pool.filter(function (s) { return picked.indexOf(s) < 0; });
    if (rest.length) picked.push(rest[Math.floor(rnd() * rest.length)]);
    var pr = proofs();
    var list = picked.map(function (s, i) {
      var id = wk.id + '-' + (i + 1), m = ST.mirrorStage(s, id);
      m.budget = pr[s.id].cBudget; m.limit = pr[s.id].cBudget; m.index = i + 1;
      return m;
    });
    return { week: wk, list: list };
  }
  function recordChallenge(save, ch, res, placements, o) {
    var cost = S.cost(placements), done = res.outcome === 'goal' && cost <= ch.limit;
    var out = { done: done, ach: [], cost: cost };
    if (!done) return out;
    var r = save.challenges[ch.id], first = !r;
    if (!r) r = save.challenges[ch.id] = { minCost: cost, bestTimeMs: res.timeMs, hash: S.pathHash(res.frames) };
    if (cost < r.minCost) r.minCost = cost;
    if (res.timeMs < r.bestTimeMs) r.bestTimeMs = res.timeMs;
    out.first = first;
    out.ach = progressAch(save, o);
    return out;
  }

  /* ---------- editor stages: plain objects in save.editor.slots; shareable as a stage code ---------- */
  function blankStage() {
    return { id: 'E-new', custom: true, zone: 1, index: 0, budget: 10, allowed: ST.Z4.slice(), maxDevices: 0,
      start: { x: 200, y: 200, vx: 200, vy: 0 }, goal: { x: 1700, y: 880, maxSpeed: 900 }, terrain: [[100, 980, 1820, 980, 16]], fixed: [], stars: [], name: null };
  }
  function cleanStage(o) {
    if (!o || typeof o !== 'object') return null;
    function num(v, lo, hi) { v = Math.round(+v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null; }
    var st = blankStage();
    st.id = typeof o.id === 'string' ? o.id.slice(0, 24) : 'E-' + Date.now().toString(36);
    st.name = typeof o.name === 'string' ? o.name.slice(0, 40) : null;
    st.budget = num(o.budget, 0, D.EDITOR_BUDGET); if (st.budget == null) st.budget = 10;
    var s = o.start || {}; st.start = { x: num(s.x, 0, 1920) || 0, y: num(s.y, 0, 1080) || 0, vx: num(s.vx, -1400, 1400) || 0, vy: num(s.vy, -1400, 1400) || 0 };
    var g = o.goal; st.goal = g ? { x: num(g.x, 0, 1920) || 0, y: num(g.y, 0, 1080) || 0, maxSpeed: num(g.maxSpeed, 100, 1400) || 900 } : null;
    st.terrain = (Array.isArray(o.terrain) ? o.terrain : []).slice(0, 80).map(function (t) {
      return Array.isArray(t) && t.length >= 4 ? [num(t[0], -40, 1960), num(t[1], -40, 1120), num(t[2], -40, 1960), num(t[3], -40, 1120), num(t[4] || 16, 8, 40)] : null;
    }).filter(function (t) { return t && t.every(function (v) { return v != null; }); });
    st.fixed = (Array.isArray(o.fixed) ? o.fixed : []).slice(0, 40).filter(function (p) { return p && D.DEV[p.d]; }).map(function (p) {
      return { d: p.d, x: num(p.x, 0, 1920) || 0, y: num(p.y, 0, 1080) || 0, r: S.rot24(p.r), p: num(p.p, 0, 5) || 0 };
    });
    st.stars = (Array.isArray(o.stars) ? o.stars : []).slice(0, D.EDITOR_STARS).map(function (a) { return Array.isArray(a) ? [num(a[0], 0, 1920), num(a[1], 0, 1080)] : null; })
      .filter(function (a) { return a && a[0] != null && a[1] != null; });
    return st;
  }
  // base64url over UTF-8, without btoa (the tests run without a DOM)
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function utf8(s) { var b = []; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); if (c < 128) b.push(c); else unescape(encodeURIComponent(s.charAt(i))).split('').forEach(function (q) { b.push(q.charCodeAt(0)); }); } return b; }
  function b64(bytes) {
    var out = '';
    for (var i = 0; i < bytes.length; i += 3) {
      var n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0);
      out += B64[n >> 18 & 63] + B64[n >> 12 & 63] + (i + 1 < bytes.length ? B64[n >> 6 & 63] : '') + (i + 2 < bytes.length ? B64[n & 63] : '');
    }
    return out;
  }
  function unb64(s) {
    var bytes = [], buf = 0, bits = 0;
    for (var i = 0; i < s.length; i++) {
      var v = B64.indexOf(s.charAt(i)); if (v < 0) return null;
      buf = (buf << 6) | v; bits += 6;
      if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 255); }
    }
    try { return decodeURIComponent(bytes.map(function (b) { return '%' + ('0' + b.toString(16)).slice(-2); }).join('')); } catch (e) { return null; }
  }
  function stageCode(st) {
    var o = { n: st.name || '', b: st.budget, s: [st.start.x, st.start.y, st.start.vx, st.start.vy], g: st.goal ? [st.goal.x, st.goal.y] : null, t: st.terrain,
      f: st.fixed.map(function (p) { return [D.DEV[p.d].code, p.x, p.y, p.r, p.p]; }), a: st.stars };
    var body = b64(utf8(JSON.stringify(o)));
    return 'N04S-' + body + '-' + ('0000000' + S.crc32(body).toString(16)).slice(-8).slice(0, 4);
  }
  function readStageCode(code) {
    var m = /^N04S-([A-Za-z0-9_-]+)-([0-9a-f]{4})$/.exec(String(code || '').replace(/\s+/g, ''));
    if (!m) return { ok: false, reason: 'format' };
    if (('0000000' + S.crc32(m[1]).toString(16)).slice(-8).slice(0, 4) !== m[2]) return { ok: false, reason: 'checksum' };
    var txt = unb64(m[1]), o;
    try { o = JSON.parse(txt); } catch (e) { return { ok: false, reason: 'format' }; }
    if (!o || typeof o !== 'object') return { ok: false, reason: 'format' };
    var st = cleanStage({ id: 'E-' + Date.now().toString(36), name: o.n, budget: o.b, start: { x: o.s && o.s[0], y: o.s && o.s[1], vx: o.s && o.s[2], vy: o.s && o.s[3] },
      goal: o.g ? { x: o.g[0], y: o.g[1] } : null, terrain: o.t,
      fixed: (o.f || []).map(function (f) { var d = D.BY_CODE[f[0]]; return d ? { d: d.id, x: f[1], y: f[2], r: f[3], p: f[4] } : null; }).filter(Boolean), stars: o.a });
    return st ? { ok: true, stage: st } : { ok: false, reason: 'format' };
  }
  function saveSlot(save, st) {
    var c = cleanStage(st); if (!c) return { ok: false };
    if (!c.goal) return { ok: false, reason: 'exit' };
    var slots = save.editor.slots, i = -1;
    for (var k = 0; k < slots.length; k++) if (slots[k].id === c.id) i = k;
    if (c.id === 'E-new') c.id = 'E-' + Date.now().toString(36);
    var entry = { id: c.id, name: c.name, savedAt: new Date().toISOString(), stage: c };
    if (i >= 0) slots[i] = entry;
    else { if (slots.length >= D.EDITOR_SLOTS) return { ok: false, reason: 'full' }; slots.push(entry); }
    return { ok: true, stage: c };
  }

  root.ORB_GAME = {
    KNOWN: KNOWN, ZONE_NEED: ZONE_NEED, rec: rec, starsOf: starsOf, zoneStages: zoneStages, zoneCleared: zoneCleared, zoneStars: zoneStars,
    totalStars: totalStars, clearedCount: clearedCount, zoneOpen: zoneOpen, stageOpen: stageOpen, nextStage: nextStage, evaluate: evaluate,
    grant: grant, adoptPending: adoptPending, progressAch: progressAch, record: record,
    isoWeek: isoWeek, challengePool: challengePool, weekChallenges: weekChallenges, recordChallenge: recordChallenge,
    blankStage: blankStage, cleanStage: cleanStage, stageCode: stageCode, readStageCode: readStageCode, saveSlot: saveSlot, b64: b64, unb64: unb64, utf8: utf8
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
