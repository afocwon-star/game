/* CHRONO'S BUTTERFLY DECK — SaveManager (spec B2.4).
 * One slot in localStorage (schemaVersion 3), a .bak of the previous save, migrations in order, a corrupt save kept aside.
 * The run is saved only when a node is entered — never mid-battle. Falls back to memory when storage is blocked. */
(function (root) {
  'use strict';
  var KEY = 'chrono.save_slot0', BAK = KEY + '.bak', CORRUPT = KEY + '.corrupt', ENT = 'chrono.entitlement_cache';
  var SCHEMA = 3, GAME = 'qroom.g03';
  var memory = {};
  var ok = (function () {
    try { var k = 'chrono.__t'; root.localStorage.setItem(k, '1'); root.localStorage.removeItem(k); return true; } catch (e) { return false; }
  })();
  function raw(k) { try { return ok ? root.localStorage.getItem(k) : (k in memory ? memory[k] : null); } catch (e) { return memory[k] || null; } }
  function put(k, v) { try { if (ok) { root.localStorage.setItem(k, v); return true; } } catch (e) { } memory[k] = v; return false; }
  function del(k) { try { if (ok) root.localStorage.removeItem(k); } catch (e) { } delete memory[k]; }
  function nowIso() { return new Date().toISOString(); }

  function fresh(contentVersion) {
    return {
      schemaVersion: SCHEMA, gameId: GAME, contentVersion: contentVersion || '1.0.0', createdAt: nowIso(), savedAt: nowIso(), playedSeconds: 0,
      run: null,
      meta: {
        unlockedCards: [], totalRuns: 0, clears: 0, memoryFragments: 0, battlesWon: 0, echoPlayed: 0,
        seenCards: [], seenRelics: [], seenEnemies: [], seenEvents: [], diffCleared: [], endlessUnlocked: false,
        best: 0, bestEndless: 0, dailies: {}, history: [], tutorialDone: false
      },
      settings: { locale: null, textScale: 1, reduceMotion: null, volume: 0.8, sfx: true, music: true, practice: false, hint: true },
      trial: { mode: 'demo', endedAtContentId: null, pendingAchievements: [] },
      achievements: []
    };
  }

  /* MIGRATIONS[i] upgrades schema i+1 → i+2 */
  var MIGRATIONS = [
    function v1to2(s) { s.settings = s.settings || {}; if (s.settings.practice == null) s.settings.practice = false; return s; },
    function v2to3(s) { // v1.1: the free-to-try block. A run at act 2+ means the full game was already owned (spec B2.4).
      var act = s.run && s.run.act || 1;
      s.trial = { mode: act >= 2 ? 'full' : 'demo', endedAtContentId: null, pendingAchievements: [] };
      if (s.run) s.run.loop = s.run.loop || 0;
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
  /* keep everything inside what the game can handle */
  function validate(s, known) {
    var m = s.meta;
    function uniq(a, ok2) { return (Array.isArray(a) ? a : []).filter(function (x, i, arr) { return (!ok2 || ok2[x]) && arr.indexOf(x) === i; }); }
    if (known) {
      m.unlockedCards = uniq(m.unlockedCards, known.cards); m.seenCards = uniq(m.seenCards, known.cards);
      m.seenRelics = uniq(m.seenRelics, known.relics); m.seenEnemies = uniq(m.seenEnemies, known.enemies); m.seenEvents = uniq(m.seenEvents, known.events);
      if (s.run) {
        var r = s.run, bad = typeof r !== 'object' || !Array.isArray(r.deck) || !r.maps || !(r.act >= 1 && r.act <= 3) ||
          r.deck.some(function (c) { return !c || !known.cards[c.id]; }) || (r.relics || []).some(function (id) { return !known.relics[id]; });
        if (bad) s.run = null;
      }
    }
    m.diffCleared = uniq(m.diffCleared);
    ['totalRuns', 'clears', 'memoryFragments', 'battlesWon', 'echoPlayed', 'best', 'bestEndless'].forEach(function (k) { m[k] = Math.max(0, m[k] | 0); });
    if (!m.dailies || typeof m.dailies !== 'object' || Array.isArray(m.dailies)) m.dailies = {};
    if (!Array.isArray(m.history)) m.history = [];
    m.history = m.history.slice(-10);
    if (s.trial.mode !== 'demo' && s.trial.mode !== 'full') s.trial.mode = 'demo';
    s.settings.textScale = [1, 1.25, 1.5].indexOf(+s.settings.textScale) >= 0 ? +s.settings.textScale : 1;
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
      if (!parsed || typeof parsed !== 'object' || (parsed.gameId && parsed.gameId !== GAME)) throw new Error('not a G03 save');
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
    var trial = state && state.trial, settings = state && state.settings;
    [KEY, BAK, CORRUPT].forEach(del);
    state = fresh(contentVersion);
    if (trial && trial.mode === 'full') state.trial.mode = 'full'; // owning the game is never reset
    if (settings) state.settings = settings;
    save(); return state;
  }
  function readEnt() { try { return JSON.parse(raw(ENT)) || null; } catch (e) { return null; } }
  function writeEnt(v) { put(ENT, JSON.stringify(v)); }

  root.CB_STORE = {
    SCHEMA: SCHEMA, GAME: GAME, KEYS: { save: KEY, bak: BAK, corrupt: CORRUPT, ent: ENT }, persistent: ok,
    load: load, save: save, wipe: wipe, fresh: fresh, migrate: migrate, validate: validate, merge: merge, readEnt: readEnt, writeEnt: writeEnt,
    get: function () { return state; }, status: function () { return status; }, _raw: raw, _put: put, _del: del
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
