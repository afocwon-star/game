/* QUANTUM PET RESCUE — save (one slot in localStorage, schema 1, a .bak of the previous save, a corrupt save kept aside).
 * Falls back to memory when storage is blocked (private mode, sandboxed frames). */
(function (root) {
  'use strict';
  var KEY = 'qpet.save_slot0', BAK = KEY + '.bak', CORRUPT = KEY + '.corrupt';
  var SCHEMA = 1, GAME = 'qroom.qpet';
  var memory = {};
  var ok = (function () {
    try { var k = 'qpet.__t'; root.localStorage.setItem(k, '1'); root.localStorage.removeItem(k); return true; } catch (e) { return false; }
  })();
  function raw(k) { try { return ok ? root.localStorage.getItem(k) : (k in memory ? memory[k] : null); } catch (e) { return memory[k] || null; } }
  function put(k, v) { try { if (ok) { root.localStorage.setItem(k, v); return true; } } catch (e) { } memory[k] = v; return false; }
  function del(k) { try { if (ok) root.localStorage.removeItem(k); } catch (e) { } delete memory[k]; }

  function fresh() {
    var now = new Date().toISOString();
    return {
      schemaVersion: SCHEMA, gameId: GAME, contentVersion: (root.QP_DATA && root.QP_DATA.CONTENT_VERSION) || '1.0.0', createdAt: now, savedAt: now, playedSeconds: 0,
      progress: { stages: {}, researchers: [], critters: [], cores: [], secrets: [], pairsSeen: [], heroStars: {}, bestCombo: 0, longest: 0 },
      wallet: { coins: 0, shards: { nyang: 0, meong: 0, tabi: 0, coco: 0 } },
      heroes: { nyang: 1, meong: 1, tabi: 1, coco: 1 },
      team: { leader: 'nyang', partner: 'meong' }, diff: 1,
      settings: { lang: null, sfx: true, music: true, volume: 0.8, vibrate: true, reduceMotion: null, textScale: 1 },
      achievements: [], seenIntro: false, seenHowto: false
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
  /* keep everything inside what the game understands */
  function validate(s) {
    var D = root.QP_DATA, p = s.progress, ids;
    function uniq(a, allowed) { return (Array.isArray(a) ? a : []).filter(function (x, i, arr) { return (!allowed || allowed.indexOf(x) >= 0) && arr.indexOf(x) === i; }); }
    if (D) {
      p.researchers = uniq(p.researchers, D.RESEARCHERS.map(function (r) { return r.id; }));
      p.critters = uniq(p.critters, D.CRITTERS.map(function (c) { return c.id; }));
      p.cores = uniq(p.cores, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      p.secrets = uniq(p.secrets, Object.keys(D.PAIRS)); p.pairsSeen = uniq(p.pairsSeen, Object.keys(D.PAIRS));
      ids = D.HEROES.map(function (h) { return h.id; });
      ids.forEach(function (h) { s.heroes[h] = Math.max(1, Math.min(5, s.heroes[h] | 0)); s.wallet.shards[h] = Math.max(0, s.wallet.shards[h] | 0); });
      if (ids.indexOf(s.team.leader) < 0) s.team.leader = 'nyang';
      if (ids.indexOf(s.team.partner) < 0 || s.team.partner === s.team.leader) s.team.partner = ids.filter(function (h) { return h !== s.team.leader; })[0];
      s.achievements = uniq(s.achievements, D.ACHIEVEMENTS.map(function (a) { return a.id; }));
    }
    Object.keys(p.stages).forEach(function (k) {
      var r = p.stages[k];
      if (!(+k >= 1 && +k <= 10) || !r || typeof r !== 'object') { delete p.stages[k]; return; }
      r.stars = [0, 1, 2, 3, 4].map(function (i) { return Math.max(0, Math.min(3, (r.stars && r.stars[i]) | 0)); });
      r.mission = [0, 1, 2, 3, 4].map(function (i) { return !!(r.mission && r.mission[i]); });
      r.cleared = !!r.cleared || r.stars.some(function (x) { return x > 0; });
    });
    s.wallet.coins = Math.max(0, Math.floor(+s.wallet.coins || 0));
    s.diff = Math.max(1, Math.min(5, s.diff | 0));
    s.settings.textScale = [1, 1.15, 1.3].indexOf(+s.settings.textScale) >= 0 ? +s.settings.textScale : 1;
    if (['ko', 'en', null].indexOf(s.settings.lang) < 0) s.settings.lang = null;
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
  root.QP_STORE = {
    SCHEMA: SCHEMA, KEY: KEY, fresh: fresh, load: load, save: save, reset: reset, validate: validate, merge: merge, migrate: migrate,
    get: function () { return state || load(); }, status: function () { return status; }, persistent: function () { return ok; },
    _raw: raw, _put: put, _del: del
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
