/* TORI'S REPAIR SHOP — SaveManager (spec B2.5).
 * One save slot in localStorage, schemaVersion 3, a .bak copy of the previous save, migrations applied in order,
 * a corrupt save kept aside instead of being thrown away. Falls back to memory when storage is blocked. */
(function (root) {
  'use strict';
  var KEY = 'tori.save_slot0', BAK = KEY + '.bak', CORRUPT = KEY + '.corrupt', ENT = 'tori.entitlement_cache';
  var SCHEMA = 3, GAME = 'qroom.g02';
  var memory = {};
  var ok = (function () {
    try { var k = 'tori.__t'; root.localStorage.setItem(k, '1'); root.localStorage.removeItem(k); return true; } catch (e) { return false; }
  })();
  function raw(k) { try { return ok ? root.localStorage.getItem(k) : (k in memory ? memory[k] : null); } catch (e) { return memory[k] || null; } }
  function put(k, v) { try { if (ok) { root.localStorage.setItem(k, v); return true; } } catch (e) { } memory[k] = v; return false; }
  function del(k) { try { if (ok) root.localStorage.removeItem(k); } catch (e) { } delete memory[k]; }

  function nowIso() { return new Date().toISOString(); }
  function fresh(contentVersion) {
    return {
      schemaVersion: SCHEMA, gameId: GAME, contentVersion: contentVersion || '1.0.0', createdAt: nowIso(), savedAt: nowIso(), playedSeconds: 0,
      progress: {
        completed: [], stars: {}, best: {}, memories: [], hiddenUnlocked: [], seenCustomers: [], seenItems: [],
        clean: [], seasonsShown: ['spring'], endingSeen: false, deliveredOnce: {}
      },
      currentRepair: null,
      settings: { locale: null, textScale: 1, reduceMotion: null, palette: 'default', assistBudget: false, volume: 0.8, sfx: true, music: true },
      trial: { mode: 'demo', endedAtContentId: null, pendingAchievements: [] },
      achievements: [], gateShown: false, howtoSeen: false
    };
  }

  /* MIGRATIONS[i] upgrades schema i+1 → i+2 */
  var MIGRATIONS = [
    function v1to2(s) { s.settings = s.settings || {}; if (!s.settings.palette) s.settings.palette = 'default'; return s; },
    function v2to3(s) { // v1.1: free-to-try block. Anything past spring 2 means the full game was already owned.
      var done = (s.progress && s.progress.completed) || [];
      var full = done.some(function (id) { return id !== 'spring_01' && id !== 'spring_02'; });
      s.trial = { mode: full ? 'full' : 'demo', endedAtContentId: full ? null : (done.indexOf('spring_02') >= 0 ? 'g02.repair.spring_02' : null), pendingAchievements: [] };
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

  /* validate(): keep everything inside what the game can handle */
  function validate(s, known) {
    var p = s.progress;
    function uniq(a, ok) { return (Array.isArray(a) ? a : []).filter(function (x, i, arr) { return (!ok || ok[x]) && arr.indexOf(x) === i; }); }
    if (known) {
      p.completed = uniq(p.completed, known.repairs);
      p.memories = uniq(p.memories, known.memories);
      p.hiddenUnlocked = uniq(p.hiddenUnlocked, known.repairs);
      p.seenCustomers = uniq(p.seenCustomers, known.customers);
      p.seenItems = uniq(p.seenItems, known.items);
      p.clean = uniq(p.clean, known.repairs);
      Object.keys(p.stars || {}).forEach(function (id) { if (!known.repairs[id]) delete p.stars[id]; else p.stars[id] = Math.max(0, Math.min(3, p.stars[id] | 0)); });
      if (s.currentRepair && (typeof s.currentRepair !== 'object' || !known.repairs[s.currentRepair.repairId] || !s.currentRepair.cfg)) s.currentRepair = null;
    }
    if (s.trial.mode !== 'demo' && s.trial.mode !== 'full') s.trial.mode = 'demo';
    if (['default', 'cvd', 'mono'].indexOf(s.settings.palette) < 0) s.settings.palette = 'default';
    s.settings.textScale = [1, 1.25, 1.5].indexOf(+s.settings.textScale) >= 0 ? +s.settings.textScale : 1;
    if (s.currentRepair && s.currentRepair.notes && typeof s.currentRepair.notes.memo === 'string') s.currentRepair.notes.memo = s.currentRepair.notes.memo.slice(0, 60);
    s.achievements = uniq(s.achievements);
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
      if (!parsed || typeof parsed !== 'object' || (parsed.gameId && parsed.gameId !== GAME)) throw new Error('not a G02 save');
      var before = parsed.schemaVersion || 1;
      parsed = migrate(parsed);
      state = validate(merge(fresh(contentVersion), parsed), knownIds);
      status = before < SCHEMA ? 'migrated' : 'loaded';
      if (status === 'migrated') { put(BAK, txt); save(); } // fix the file right after migrating (spec B2.5)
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
    state.savedAt = nowIso();
    state.contentVersion = contentVersion;
    var prev = raw(KEY);
    if (prev) put(BAK, prev);
    return put(KEY, JSON.stringify(state));
  }
  function wipe() {
    var trial = state && state.trial, settings = state && state.settings;
    [KEY, BAK, CORRUPT].forEach(del);
    state = fresh(contentVersion);
    if (trial && trial.mode === 'full') state.trial.mode = 'full'; // owning the game is never reset
    if (settings) state.settings = settings;
    save(); return state;
  }

  function readEnt() { try { return JSON.parse(raw(ENT)) || null; } catch (e) { return null; } }
  function writeEnt(v) { put(ENT, JSON.stringify(v)); }

  root.TS_STORE = {
    SCHEMA: SCHEMA, GAME: GAME, KEYS: { save: KEY, bak: BAK, corrupt: CORRUPT, ent: ENT }, persistent: ok,
    load: load, save: save, wipe: wipe, fresh: fresh, migrate: migrate, validate: validate, merge: merge,
    readEnt: readEnt, writeEnt: writeEnt,
    get: function () { return state; }, status: function () { return status; },
    _raw: raw, _put: put, _del: del
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
