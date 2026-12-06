/* ZERO'S STRANGE MART — SaveManager (spec 4.5 / B2.4).
 * One save slot in localStorage, schemaVersion 4, a .bak copy of the previous save, migrations applied in order,
 * a corrupt save kept aside instead of being thrown away. Falls back to memory when storage is blocked. */
(function (root) {
  'use strict';
  var KEY = 'zmart.save_slot0', BAK = KEY + '.bak', CORRUPT = KEY + '.corrupt', ENT = 'zmart.entitlement_cache';
  var SCHEMA = 4, GAME = 'qroom.g05';
  var memory = {};
  var ok = (function () {
    try { var k = 'zmart.__t'; root.localStorage.setItem(k, '1'); root.localStorage.removeItem(k); return true; } catch (e) { return false; }
  })();
  function raw(k) { try { return ok ? root.localStorage.getItem(k) : (k in memory ? memory[k] : null); } catch (e) { return memory[k] || null; } }
  function put(k, v) { try { if (ok) { root.localStorage.setItem(k, v); return true; } } catch (e) { } memory[k] = v; return false; }
  function del(k) { try { if (ok) root.localStorage.removeItem(k); } catch (e) { } delete memory[k]; }

  function nowIso() { return new Date().toISOString(); }
  function fresh(contentVersion) {
    return {
      schemaVersion: SCHEMA, gameId: GAME, contentVersion: contentVersion || '1.0.0', createdAt: nowIso(), savedAt: nowIso(), playedSeconds: 0,
      progress: { currentNight: 1, checkpointNight: 1, mode: 'standard', completedNights: [], misses: 0, streak: 0, run: null, active: false },
      score: { base: 100, accuracy: 0, codex: 0, streak: 0, total: 100 },
      codex: { anomalies: [], normals: [], guests: [] },
      notes: [], passed: [],
      settings: { locale: null, textScale: 1, reduceMotion: null, colorPalette: 'default', subtitles: true, subtitleScale: 1, masterVolume: 0.8, sfx: true, music: true, contrast: false },
      trial: { mode: 'demo', endedAtContentId: null, pendingAchievements: [] },
      unlocks: { endings: [], achievements: [], endingHintShown: false, cleared: false, howtoSeen: false },
      stats: { nights: 0, correct: 0, wrong: 0, silentNights: 0, cleanNights: 0, runs: 0, clears: 0, bestScore: 0, bestGrade: null, lastGrade: null },
      daily: { records: {}, current: null },
      gateShown: false
    };
  }

  /* MIGRATIONS[i] upgrades schema i+1 → i+2. Field added = +1 (spec); the first public build is v4. */
  var MIGRATIONS = [
    function v1to2(s) { s.notes = s.notes || []; s.passed = s.passed || []; return s; },
    function v2to3(s) {
      s.settings = s.settings || {};
      if (s.settings.subtitles === undefined) s.settings.subtitles = true;
      if (!s.settings.colorPalette) s.settings.colorPalette = 'default';
      s.daily = s.daily || { records: {}, current: null };
      return s;
    },
    function v3to4(s) { // v1.1: free-to-try block. Night 7+ means the full game was already owned.
      var cn = (s.progress && s.progress.currentNight) || 1;
      s.trial = { mode: cn >= 7 ? 'full' : 'demo', endedAtContentId: null, pendingAchievements: [] };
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

  /* validate(): keep everything inside the ranges the game can handle (spec B2.4). */
  function validate(s, known) {
    var p = s.progress;
    p.currentNight = Math.max(1, Math.min(30, p.currentNight | 0 || 1));
    if ([1, 6, 12, 18, 24].indexOf(p.checkpointNight) < 0) p.checkpointNight = 1;
    if (['standard', 'purist'].indexOf(p.mode) < 0) p.mode = 'standard';
    if (s.trial.mode !== 'demo' && s.trial.mode !== 'full') s.trial.mode = 'demo';
    if (known) ['anomalies', 'normals', 'guests'].forEach(function (k) {
      s.codex[k] = (s.codex[k] || []).filter(function (id, i, a) { return known[k][id] && a.indexOf(id) === i; });
    });
    s.notes = (s.notes || []).filter(function (n) { return n && typeof n.text === 'string'; }).map(function (n) { return { night: n.night | 0, text: n.text.slice(0, 60), pinned: !!n.pinned }; });
    if (p.run && (typeof p.run !== 'object' || !p.run.score || !(p.run.night >= 1 && p.run.night <= 30))) { p.run = null; p.active = false; }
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
      if (!parsed || typeof parsed !== 'object' || (parsed.gameId && parsed.gameId !== GAME)) throw new Error('not a G05 save');
      var before = parsed.schemaVersion || 1;
      parsed = migrate(parsed);
      state = validate(merge(fresh(contentVersion), parsed), knownIds);
      status = before < SCHEMA ? 'migrated' : 'loaded';
      if (status === 'migrated') { put(BAK, txt); save(); } // fix the file right after migrating
    } catch (e) {
      put(CORRUPT, txt); // keep the original; start a new save (progress only is lost)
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
    state.score.total = Math.max(0, state.score.base + state.score.accuracy + state.score.codex + state.score.streak);
    var prev = raw(KEY);
    if (prev) put(BAK, prev);
    return put(KEY, JSON.stringify(state));
  }

  function reset(keepSettings) {
    var settings = state && state.settings, trial = state && state.trial, unlocks = state && state.unlocks, codex = state && state.codex;
    state = fresh(contentVersion);
    if (keepSettings && settings) state.settings = settings;
    if (trial) state.trial = trial;            // owning the game is never reset
    if (keepSettings && unlocks) state.unlocks = unlocks;
    if (keepSettings && codex) state.codex = codex;
    save();
    return state;
  }
  function wipe() { [KEY, BAK, CORRUPT].forEach(del); state = fresh(contentVersion); save(); return state; }

  function exportText() { return JSON.stringify(state, null, 2); }
  function importText(txt) {
    var parsed = JSON.parse(txt);
    if (!parsed || parsed.gameId !== GAME) throw new Error('not a G05 save');
    var s = validate(merge(fresh(contentVersion), migrate(parsed)), knownIds);
    if (state && state.trial.mode === 'full') s.trial.mode = 'full'; // never go back down
    state = s; save(); return state;
  }

  function readEnt() { try { return JSON.parse(raw(ENT)) || null; } catch (e) { return null; } }
  function writeEnt(v) { put(ENT, JSON.stringify(v)); }

  root.ZM_STORE = {
    SCHEMA: SCHEMA, KEYS: { save: KEY, bak: BAK, corrupt: CORRUPT, ent: ENT }, persistent: ok,
    load: load, save: save, reset: reset, wipe: wipe, fresh: fresh, migrate: migrate, validate: validate,
    exportText: exportText, importText: importText, readEnt: readEnt, writeEnt: writeEnt,
    get: function () { return state; }, status: function () { return status; },
    _raw: raw, _put: put, _del: del
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
