/* NEXI'S MARBLE ORBIT — SaveManager (spec B2.4).
 * One slot in localStorage (schemaVersion 2), a .bak of the previous save, migrations in order, a corrupt save kept aside.
 * The demo and the full game share the same gameId and file name, so a trial save carries over untouched.
 * Falls back to memory when storage is blocked. */
(function (root) {
  'use strict';
  var KEY = 'orbit.save_slot0', BAK = KEY + '.bak', CORRUPT = KEY + '.corrupt', ENT = 'orbit.entitlement_cache';
  var SCHEMA = 2, GAME = 'qroom.g04';
  var memory = {};
  var ok = (function () {
    try { var k = 'orbit.__t'; root.localStorage.setItem(k, '1'); root.localStorage.removeItem(k); return true; } catch (e) { return false; }
  })();
  function raw(k) { try { return ok ? root.localStorage.getItem(k) : (k in memory ? memory[k] : null); } catch (e) { return memory[k] || null; } }
  function put(k, v) { try { if (ok) { root.localStorage.setItem(k, v); return true; } } catch (e) { } memory[k] = v; return false; }
  function del(k) { try { if (ok) root.localStorage.removeItem(k); } catch (e) { } delete memory[k]; }
  function nowIso() { return new Date().toISOString(); }

  function fresh(contentVersion) {
    return {
      schemaVersion: SCHEMA, gameId: GAME, contentVersion: contentVersion || '1.0.0', createdAt: nowIso(), savedAt: nowIso(), playedSeconds: 0,
      progress: {
        cleared: {},          // stage id → { s1, s2, s3, minCost, bestTimeMs, hash, hashes: [] }
        unlockedZones: [1],
        layouts: {},          // stage id → the last placements (kept between visits, spec A2.4)
        runs: 0, noMirror: [], atMin: [], lastStage: null
      },
      challenges: {},         // week challenge id → { minCost, bestTimeMs, hash }
      editor: { slots: [], exported: 0 },
      shared: 0,
      settings: { locale: null, speed: 1, trailCount: 3, reduceMotion: null, grid: true, textScale: 1, volume: 0.8, sfx: true, music: true },
      trial: { mode: 'demo', endedAtContentId: null, pendingAchievements: [], gateShown: false },
      achievements: []
    };
  }

  /* MIGRATIONS[i] upgrades schema i+1 → i+2 */
  var MIGRATIONS = [
    function v1to2(s) { // v1.1: the free-to-try block. Anything past 1-10 means the full game was already owned (spec B2.4).
      var cleared = (s.progress && s.progress.cleared) || {};
      var past = Object.keys(cleared).some(function (id) { var z = +id.charAt(0), n = +id.slice(2); return z > 1 || n > 10; });
      s.trial = { mode: past ? 'full' : 'demo', endedAtContentId: null, pendingAchievements: [], gateShown: false };
      return s;
    }
  ];
  function migrate(s) {
    var v = s.schemaVersion || 1;
    while (v < SCHEMA) { s = MIGRATIONS[v - 1](s); v += 1; s.schemaVersion = v; }
    return s;
  }
  function merge(def, val) {
    if (val === undefined) return JSON.parse(JSON.stringify(def));
    if (def === null || typeof def !== 'object' || Array.isArray(def)) return val;
    if (val === null || typeof val !== 'object' || Array.isArray(val)) return JSON.parse(JSON.stringify(def));
    var out = {};
    for (var k in def) out[k] = merge(def[k], val[k]);
    for (k in val) if (!(k in def)) out[k] = val[k];
    return out;
  }
  function isObj(o) { return o && typeof o === 'object' && !Array.isArray(o); }
  /* keep everything inside what the game can handle */
  function validate(s, known) {
    var p = s.progress;
    function uniq(a, ok2) { return (Array.isArray(a) ? a : []).filter(function (x, i, arr) { return (!ok2 || ok2[x]) && arr.indexOf(x) === i; }); }
    if (!isObj(p.cleared)) p.cleared = {};
    if (!isObj(p.layouts)) p.layouts = {};
    Object.keys(p.cleared).forEach(function (id) {
      var r = p.cleared[id];
      if ((known && !known[id]) || !isObj(r)) { delete p.cleared[id]; return; }
      r.s1 = !!r.s1; r.s2 = !!r.s2; r.s3 = !!r.s3;
      r.minCost = r.minCost == null ? null : Math.max(0, r.minCost | 0);
      r.bestTimeMs = r.bestTimeMs == null ? null : Math.max(0, r.bestTimeMs | 0);
      if (typeof r.hash !== 'string') r.hash = null;
      r.hashes = uniq(r.hashes).filter(function (h) { return typeof h === 'string'; }).slice(-12);
    });
    Object.keys(p.layouts).forEach(function (id) {
      var l = p.layouts[id];
      if (!Array.isArray(l)) { delete p.layouts[id]; return; }
      p.layouts[id] = l.filter(function (q) { return isObj(q) && typeof q.d === 'string' && isFinite(q.x) && isFinite(q.y); }).slice(0, 60);
    });
    p.unlockedZones = uniq(p.unlockedZones).filter(function (z) { return z >= 1 && z <= 4; });
    if (p.unlockedZones.indexOf(1) < 0) p.unlockedZones.unshift(1);
    p.runs = Math.max(0, p.runs | 0);
    p.noMirror = uniq(p.noMirror, known); p.atMin = uniq(p.atMin, known);
    if (!isObj(s.challenges)) s.challenges = {};
    if (!isObj(s.editor)) s.editor = { slots: [], exported: 0 };
    s.editor.slots = (Array.isArray(s.editor.slots) ? s.editor.slots : []).filter(function (x) { return isObj(x) && isObj(x.stage); }).slice(0, 20);
    s.editor.exported = Math.max(0, s.editor.exported | 0);
    s.shared = Math.max(0, s.shared | 0);
    var st = s.settings;
    st.speed = [0.25, 0.5, 1].indexOf(+st.speed) >= 0 ? +st.speed : 1;
    st.trailCount = [0, 1, 2, 3].indexOf(+st.trailCount) >= 0 ? +st.trailCount : 3;
    st.textScale = [1, 1.25, 1.5].indexOf(+st.textScale) >= 0 ? +st.textScale : 1;
    st.volume = Math.max(0, Math.min(1, +st.volume || 0));
    if (s.trial.mode !== 'demo' && s.trial.mode !== 'full') s.trial.mode = 'demo';
    s.achievements = uniq(s.achievements);
    s.trial.pendingAchievements = uniq(s.trial.pendingAchievements);
    return s;
  }

  var state = null, status = 'new', knownIds = null, contentVersion = '1.0.0';
  function load(opts) {
    opts = opts || {};
    knownIds = opts.known || null; contentVersion = opts.contentVersion || contentVersion;
    var txt = raw(KEY);
    if (txt == null) { state = fresh(contentVersion); status = 'new'; save(); return state; }
    try {
      var parsed = JSON.parse(txt);
      if (!parsed || typeof parsed !== 'object' || (parsed.gameId && parsed.gameId !== GAME)) throw new Error('not a G04 save');
      var before = parsed.schemaVersion || 1;
      parsed = migrate(parsed);
      state = validate(merge(fresh(contentVersion), parsed), knownIds);
      status = before < SCHEMA ? 'migrated' : 'loaded';
      if (status === 'migrated') { put(BAK, txt); save(); } // save again right after migrating (spec B2.4)
    } catch (e) {
      put(CORRUPT, txt);
      var bak = raw(BAK), recovered = null;
      try { if (bak) recovered = validate(merge(fresh(contentVersion), migrate(JSON.parse(bak))), knownIds); } catch (e2) { recovered = null; }
      state = recovered || fresh(contentVersion);
      status = recovered ? 'recovered' : 'corrupt';
      save();
    }
    return state;
  }
  function save() {
    if (!state) return false;
    state.savedAt = nowIso(); state.contentVersion = contentVersion;
    var prev = raw(KEY);
    if (prev) put(BAK, prev);
    return put(KEY, JSON.stringify(state));
  }
  function wipe() {
    var trial = state && state.trial, settings = state && state.settings, slots = state && state.editor.slots;
    [KEY, BAK, CORRUPT].forEach(del);
    state = fresh(contentVersion);
    if (trial && trial.mode === 'full') state.trial.mode = 'full'; // owning the game is never reset
    if (settings) state.settings = settings;
    if (slots) state.editor.slots = slots; // your own stages are not progress
    save(); return state;
  }
  function readEnt() { try { return JSON.parse(raw(ENT)) || null; } catch (e) { return null; } }
  function writeEnt(v) { put(ENT, JSON.stringify(v)); }

  root.ORB_STORE = {
    SCHEMA: SCHEMA, GAME: GAME, KEYS: { save: KEY, bak: BAK, corrupt: CORRUPT, ent: ENT }, persistent: ok,
    load: load, save: save, wipe: wipe, fresh: fresh, migrate: migrate, validate: validate, merge: merge, readEnt: readEnt, writeEnt: writeEnt,
    get: function () { return state; }, status: function () { return status; }, _raw: raw, _put: put, _del: del
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
