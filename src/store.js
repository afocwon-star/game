/* NEVERENDING QROOM — persistent local storage with schema versioning.
 * Falls back to in-memory storage when localStorage is blocked (private mode, sandboxed previews). */
(function (root) {
  'use strict';
  var NS = 'nqroom.v2.';
  var LEGACY = 'neverending_qroom_v1_';
  var SCHEMA = 2;
  var memory = {};
  var ok = (function () {
    try { var k = NS + '__t'; root.localStorage.setItem(k, '1'); root.localStorage.removeItem(k); return true; } catch (e) { return false; }
  })();

  function raw(k) { try { return ok ? root.localStorage.getItem(k) : (k in memory ? memory[k] : null); } catch (e) { return null; } }
  function load(key, fallback) {
    var v = raw(NS + key);
    if (v == null) return fallback;
    try { var parsed = JSON.parse(v); return parsed == null ? fallback : parsed; } catch (e) { return fallback; }
  }
  function save(key, value) {
    var s = JSON.stringify(value);
    try { if (ok) root.localStorage.setItem(NS + key, s); else memory[NS + key] = s; return true; }
    catch (e) { memory[NS + key] = s; return false; }
  }
  function remove(key) { try { if (ok) root.localStorage.removeItem(NS + key); } catch (e) { } delete memory[NS + key]; }

  var DEFAULTS = {
    settings: { lang: null, large: false, motion: null, sound: true, music: true, volume: 0.7, haptics: true, view: '3d', contrast: false, seenHowto: false },
    profile: { character: 0, nickname: '', style: 0 },
    progress: { unlocked: { origin: 0, mirror: 0 }, mastered: { origin: false, mirror: false }, masterMs: { origin: null, mirror: null }, masterFails: { origin: null, mirror: null }, labs: { origin: true, mirror: false }, lastLab: 'origin', lastMode: 'standard', lastTier: { origin: 0, mirror: 0 } },
    records: [],
    achievements: {},
    codex: { origin: {}, mirror: {} },
    stats: { attempts: 0, escapes: 0, fails: 0, ms: { origin: 0, mirror: 0 }, labFails: { origin: 0, mirror: 0 } },
    run: null
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function merge(def, val) {
    if (def === null || def === undefined) return val === undefined ? null : val;
    if (val === null || typeof val !== 'object' || Array.isArray(def)) return val === undefined ? clone(def) : val;
    var out = clone(def);
    for (var k in val) if (Object.prototype.hasOwnProperty.call(val, k)) out[k] = (def && typeof def[k] === 'object' && def[k] !== null && !Array.isArray(def[k])) ? merge(def[k], val[k]) : val[k];
    return out;
  }

  /* One-time import from the v1.4 prototype (same origin only). */
  function migrateLegacy() {
    if (load('schema', 0) >= SCHEMA) return;
    try {
      var lv = function (k) { var v = raw(LEGACY + k); return v == null ? null : JSON.parse(v); };
      var settings = merge(DEFAULTS.settings, load('settings', {}));
      var profile = merge(DEFAULTS.profile, load('profile', {}));
      var progress = merge(DEFAULTS.progress, load('progress', {}));
      var lang = lv('lang'); if (lang && ['ko', 'en', 'ja', 'zh'].indexOf(lang) >= 0) settings.lang = lang;
      var ch = lv('character'); if (Number.isInteger(ch) && ch >= 0 && ch < 8) profile.character = ch;
      var nick = lv('nickname'); if (typeof nick === 'string') profile.nickname = nick.slice(0, 20);
      var unl = lv('unlocked'); if (Number.isInteger(unl)) { progress.unlocked.origin = Math.max(progress.unlocked.origin, Math.min(4, unl)); if (unl > 0) progress.labs.mirror = true; }
      if (lv('mastered')) progress.mastered.origin = true;
      if (lv('ux_large') || lv('uxLarge')) settings.large = true;
      save('settings', settings); save('profile', profile); save('progress', progress);
    } catch (e) { /* nothing to migrate */ }
    save('schema', SCHEMA);
  }

  root.QStore = {
    persistent: ok,
    get: function (key) { return merge(DEFAULTS[key], load(key, undefined)); },
    set: function (key, value) { return save(key, value); },
    remove: remove,
    reset: function () {
      Object.keys(DEFAULTS).forEach(remove);
      remove('schema');
    },
    init: migrateLegacy,
    DEFAULTS: DEFAULTS
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
