/* LUCKY STACK — save (one slot in localStorage, schema 1, a .bak of the previous save, a corrupt save kept aside).
 * Holds the profile (levels, records, daily), settings and the run in progress, so closing the tab never loses a run.
 * Falls back to memory when storage is blocked (private mode, sandboxed frames). */
(function (root) {
  'use strict';
  var KEY = 'stack.save_slot0', BAK = KEY + '.bak', CORRUPT = KEY + '.corrupt';
  var SCHEMA = 1, GAME = 'qroom.stack';
  var memory = {};
  var ok = (function () {
    try { var k = 'stack.__t'; root.localStorage.setItem(k, '1'); root.localStorage.removeItem(k); return true; } catch (e) { return false; }
  })();
  function raw(k) { try { return ok ? root.localStorage.getItem(k) : (k in memory ? memory[k] : null); } catch (e) { return memory[k] || null; } }
  function put(k, v) { try { if (ok) { root.localStorage.setItem(k, v); return true; } } catch (e) { } memory[k] = v; return false; }
  function del(k) { try { if (ok) root.localStorage.removeItem(k); } catch (e) { } delete memory[k]; }

  function fresh() {
    var now = new Date().toISOString();
    return {
      schemaVersion: SCHEMA, gameId: GAME, contentVersion: (root.LS_DATA && root.LS_DATA.CONTENT_VERSION) || '1.0.0', createdAt: now, savedAt: now,
      profile: root.LS_META.freshProfile(),
      settings: { lang: null, sfx: true, music: true, volume: 0.8, vibrate: true, reduceMotion: null },
      run: null, seenHowto: false, lastBag: 'classic'
    };
  }
  var MIGRATIONS = []; // MIGRATIONS[i] upgrades schema i+1 → i+2
  function migrate(s) { var v = s.schemaVersion || 1; while (v < SCHEMA) { s = MIGRATIONS[v - 1](s); v++; s.schemaVersion = v; } return s; }
  function merge(def, val) {
    if (val === undefined) return JSON.parse(JSON.stringify(def));
    if (def === null || typeof def !== 'object' || Array.isArray(def)) return Array.isArray(def) ? (Array.isArray(val) ? val : def.slice()) : (typeof val === typeof def || def === null ? val : def);
    if (val === null || typeof val !== 'object' || Array.isArray(val)) return JSON.parse(JSON.stringify(def));
    var out = {}, k;
    for (k in def) out[k] = merge(def[k], val[k]);
    for (k in val) if (!(k in def)) out[k] = val[k];
    return out;
  }
  /* a run is kept only if it still looks like one this version can play */
  function validRun(r) {
    var D = root.LS_DATA;
    if (!r || typeof r !== 'object' || r.v !== 1) return false;
    if (!Array.isArray(r.board) || r.board.length !== D.N * D.N || !Array.isArray(r.gold) || r.gold.length !== D.N * D.N) return false;
    if (!Array.isArray(r.hand) || r.hand.length !== 3) return false;
    if (!r.hand.every(function (p) { return p === null || (p && D.SHAPE[p.shape] && p.color >= 1 && p.color <= 5); })) return false;
    if (!Array.isArray(r.charms) || !r.charms.every(function (c) { return c && D.CHARM[c.id]; })) return false;
    if (!Array.isArray(r.spells) || !r.spells.every(function (s) { return D.SPELL[s]; })) return false;
    if (['play', 'shop', 'won'].indexOf(r.phase) < 0) return false;
    if (r.phase === 'shop' && (!r.shop || !Array.isArray(r.shop.charms))) return false;
    return typeof r.rng === 'number' && r.round >= 1;
  }
  function validate(s) {
    var D = root.LS_DATA, p = s.profile;
    function uniq(a, allowed) { return (Array.isArray(a) ? a : []).filter(function (x, i, arr) { return (!allowed || allowed.indexOf(x) >= 0) && arr.indexOf(x) === i; }); }
    if (D) {
      p.achievements = uniq(p.achievements, D.ACHIEVEMENTS.map(function (a) { return a.id; }));
      p.seen = uniq(p.seen, D.CHARMS.map(function (c) { return c.id; }));
      p.level = Math.max(1, Math.min(D.MAX_LEVEL, p.level | 0));
      if (!D.BAG[s.lastBag]) s.lastBag = 'classic';
    }
    ['xp', 'runs', 'wins', 'bestScore', 'bestRound'].forEach(function (k) { p[k] = Math.max(0, Math.floor(+p[k] || 0)); });
    if (!Array.isArray(p.history)) p.history = [];
    if (['ko', 'en', null].indexOf(s.settings.lang) < 0) s.settings.lang = null;
    if (s.run !== null && !validRun(s.run)) s.run = null;
    return s;
  }

  var state = null, status = 'new';
  function parse(str) { var o = JSON.parse(str); if (!o || typeof o !== 'object' || o.gameId !== GAME) throw new Error('not a save'); return o; }
  function load() {
    var str = raw(KEY);
    if (!str) { state = fresh(); status = 'new'; return state; }
    try { state = validate(merge(fresh(), migrate(parse(str)))); status = 'loaded'; }
    catch (e) {
      put(CORRUPT, str);
      try { state = validate(merge(fresh(), migrate(parse(raw(BAK))))); status = 'restored'; }
      catch (e2) { state = fresh(); status = 'reset'; }
    }
    return state;
  }
  function save() {
    if (!state) return;
    state.savedAt = new Date().toISOString();
    var prev = raw(KEY); if (prev) put(BAK, prev);
    put(KEY, JSON.stringify(state));
  }
  function reset() { del(KEY); del(BAK); state = fresh(); status = 'new'; save(); return state; }
  root.LS_STORE = {
    SCHEMA: SCHEMA, KEY: KEY, fresh: fresh, load: load, save: save, reset: reset, validate: validate, validRun: validRun, merge: merge, migrate: migrate,
    get: function () { return state || load(); }, status: function () { return status; }, persistent: function () { return ok; },
    _raw: raw, _put: put, _del: del
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
