/*
 * NEVERENDING QROOM — Causal rule engine (QROOM ENGINE, public client build)
 *
 * Pure, deterministic and side-effect free. The whole run state is derived from
 * (context, actions[]), so saves, replays, share codes and verification all use
 * the same single source of truth.
 *
 * Lab "origin" is rule-for-rule compatible with the v1.4 public verifier
 * (docs/source-v1.4/NEVERENDING_QROOM_Proof_Core.js); tests/engine.test.js
 * proves equivalence exhaustively. Lab "mirror" is the MIRROR SHIFT variant.
 *
 * Works as a browser global (window.QRoomEngine), CommonJS module, or JXA script.
 */
(function (root) {
  'use strict';

  var RULES_VERSION = '2.0.0';
  var MAX_ACTIONS = 20;

  /** Decision points. Rooms 6 and 7 have two stages each. */
  var OPTS = {
    '1': ['same', 'opp'],
    '2': ['Z', 'X'],
    '3': ['0', 'pi'],
    '4': ['on', 'off'],
    '5': ['L', 'R'],
    '6t': ['stay', 'past3', 'past4'],
    '6': ['thin', 'thick'],
    '7': ['L', 'R'],
    '7w': ['walk', 'jump'],
    '8': ['Z', 'X'],
    '9': ['00', '01', '10', '11'],
    '10': ['exit']
  };
  var STEP_ORDER = ['1', '2', '3', '4', '5', '6t', '6', '7', '7w', '8', '9', '10'];

  /** Lab rule tables. */
  var LABS = {
    origin: {
      id: 'origin',
      pair: 'opp',
      basis: 'Z',
      portFor: function (ph) { return ph === '0' ? 'L' : 'R'; },
      mirrorOk: function (m, p) { return m !== p; }
    },
    mirror: {
      id: 'mirror',
      pair: 'same',
      basis: 'X',
      portFor: function (ph) { return ph === '0' ? 'R' : 'L'; },
      mirrorOk: function (m, p) { return m === p; }
    }
  };
  var LAB_IDS = ['origin', 'mirror'];

  var TIERS = [
    { id: 'bronze', hints: 3, downgrade: false },
    { id: 'silver', hints: 1, downgrade: true },
    { id: 'gold', hints: 0, downgrade: true },
    { id: 'diamond', hints: 0, downgrade: false },
    { id: 'quantum', hints: 0, downgrade: false }
  ];

  function lab(c) { return LABS[c.lab] || LABS.origin; }

  function dayNumber(day) { return Number(String(day || '').replace(/-/g, '')) || 0; }

  /** Phase the run must start with (daily runs and tier >= GOLD). */
  function requiredPhase(c) {
    if (c.mode === 'daily') return dayNumber(c.day) % 2 ? 'pi' : '0';
    return ((c.seed >>> 2) & 1) ? 'pi' : '0';
  }
  function phaseRequired(c) { return c.mode === 'daily' || c.tier >= 2; }
  /** DIAMOND route rule: seed bit 3 decides warp (true) vs walk (false). */
  function mustWarp(c) { return !!((c.seed >>> 3) & 1); }

  function start() { return { step: '1', s: {}, past: false, done: false, error: 0 }; }

  /** Interference power check. 0 = powered, otherwise the cause room. */
  function power(s, c) {
    var L = lab(c);
    if (s.detector !== 'off') return 4;
    if (s.port !== L.portFor(s.phase)) return 3;
    if (s.barrier !== 'thin') return 6;
    if (!L.mirrorOk(s.mirror, s.port)) return 7;
    return 0;
  }

  function measure(s, v, c) {
    s.basisB = v;
    s.b = v === s.basisA ? (s.pair === 'opp' ? 1 - s.a : s.a) : ((c.seed >>> 1) & 1);
  }

  function keysOk(s, c) {
    var L = lab(c);
    if (s.basisB !== L.basis) return false;
    return L.pair === 'opp' ? s.a !== s.b : s.a === s.b;
  }

  /** Final exit validation. 0 = escape, otherwise the cause room. */
  function check(s, c) {
    var L = lab(c);
    if (s.pair !== L.pair) return 1;
    if (s.basisA !== L.basis) return 2;
    if (phaseRequired(c) && s.initialPhase !== requiredPhase(c)) return 3;
    var pw = power(s, c);
    if (pw) return pw;
    if (!keysOk(s, c)) return 8;
    if (s.code !== String(s.a) + String(s.b)) return 9;
    if (c.tier === 3 && !!s.warp !== mustWarp(c)) return 7;
    if (c.tier === 4 && !s.repaired) return 6;
    if (c.tier === 4 && !s.warp) return 7;
    return 0;
  }

  function copy(o) { var r = {}; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) r[k] = o[k]; return r; }

  /** Apply one action. Returns a new progress object (input is never mutated). */
  function step(p, v, c) {
    var n = p.step, s = copy(p.s), q = copy(p);
    q.s = s;
    if (p.done || p.error || !OPTS[n] || OPTS[n].indexOf(v) < 0) { q.error = -1; return q; }
    if (p.past) {
      s.repaired = (n === '3' ? s.phase : s.detector) !== v;
      if (n === '3') s.phase = v; else s.detector = v;
      q.past = false; q.step = '6';
      return q;
    }
    switch (n) {
      case '1': s.pair = v; q.step = '2'; break;
      case '2': s.basisA = v; s.a = c.seed & 1; q.step = '3'; break;
      case '3': s.phase = s.initialPhase = v; q.step = '4'; break;
      case '4': s.detector = v; q.step = '5'; break;
      case '5': s.port = v; q.step = '6t'; break;
      case '6t':
        if (v === 'stay') q.step = '6';
        else { q.past = true; s.usedTime = true; q.step = v === 'past3' ? '3' : '4'; }
        break;
      case '6': s.barrier = v; q.step = '7'; break;
      case '7': s.mirror = v; q.step = '7w'; break;
      case '7w':
        if (v === 'jump') {
          q.error = power(s, c);
          if (!q.error) { s.warp = true; measure(s, lab(c).basis, c); q.step = '9'; }
        } else q.step = '8';
        break;
      case '8': measure(s, v, c); q.step = '9'; break;
      case '9': s.code = v; q.step = '10'; break;
      case '10': q.error = check(s, c); q.done = !q.error; break;
    }
    return q;
  }

  function validContext(c) {
    return c && Number.isInteger(c.seed) && Number.isInteger(c.tier) && c.tier >= 0 && c.tier <= 4 &&
      (c.lab === undefined || LABS[c.lab]) && (c.mode !== 'daily' || /^\d{4}-\d{2}-\d{2}$/.test(String(c.day)));
  }

  function routeOf(s) { return (s.warp ? 'W' : 'N') + (s.repaired ? 'T' : 'S'); }

  /** Replay a full action list. Mirrors TurnProof.replay(). */
  function replay(c, actions) {
    var p = start();
    if (!Array.isArray(actions) || actions.length > MAX_ACTIONS || !validContext(c)) return { ok: false, error: -1 };
    for (var i = 0; i < actions.length; i++) {
      p = step(p, actions[i], c);
      if (p.error) return { ok: false, error: p.error, at: i, state: p.s };
    }
    return { ok: p.done, error: p.done ? 0 : -1, route: routeOf(p.s), state: p.s };
  }

  /** Replay a prefix (in-progress run). Stops on the first error. */
  function run(c, actions) {
    var p = start();
    for (var i = 0; i < actions.length; i++) {
      p = step(p, actions[i], c);
      if (p.error) break;
    }
    return p;
  }

  /** Exhaustive breadth-first solver over the finite decision tree. */
  function solve(c) {
    var queue = [[start(), []]], i = 0, solutions = 0, min = null, witness = null, routes = {};
    while (i < queue.length) {
      var item = queue[i++], p = item[0], a = item[1];
      if (p.error) continue;
      if (p.done) {
        solutions++;
        routes[routeOf(p.s)] = (routes[routeOf(p.s)] || 0) + 1;
        if (min === null || a.length < min) { min = a.length; witness = a; }
        continue;
      }
      var o = OPTS[p.step] || [];
      for (var j = 0; j < o.length; j++) queue.push([step(p, o[j], c), a.concat([o[j]])]);
    }
    return { solutions: solutions, min: min, witness: witness, routes: Object.keys(routes).sort(), routeCounts: routes };
  }

  var minCache = {};
  function minActions(c) {
    var key = [c.lab || 'origin', c.mode, c.tier, c.mode === 'daily' ? c.day : c.seed & 15].join('|');
    if (!(key in minCache)) minCache[key] = solve(c).min;
    return minCache[key];
  }

  /** Category used for high-tier failure feedback (no room number given). */
  function causeCategory(room) {
    if (room === 1 || room === 2 || room === 8 || room === 9) return 'keys';
    if (room === 3 || room === 4 || room === 5) return 'light';
    return 'spacetime';
  }

  /** Truth for the optional room-5 prediction, from the state before choosing. */
  function predictionTruth(s, c) {
    if (s.detector !== 'off') return 'unstable';
    return lab(c).portFor(s.phase);
  }

  /** Local skill score. Time is never part of the score. */
  function score(c, actions, hintsUsed) {
    var min = minActions(c) || actions.length;
    var extra = Math.max(0, actions.length - min);
    var efficiency = Math.max(0, Math.round(20 * min / Math.max(min, actions.length)));
    var limit = TIERS[c.tier].hints;
    var hintPart = limit === 0 ? 20 : limit === 1 ? (hintsUsed ? 0 : 20) : Math.max(0, 20 - 7 * hintsUsed);
    return { total: 60 + efficiency + hintPart, escape: 60, efficiency: efficiency, hints: hintPart, min: min, extra: extra };
  }

  function fnv1a(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function canonical(o) {
    if (o === null || typeof o !== 'object') return JSON.stringify(o);
    if (Array.isArray(o)) return '[' + o.map(canonical).join(',') + ']';
    return '{' + Object.keys(o).sort().map(function (k) { return JSON.stringify(k) + ':' + canonical(o[k]); }).join(',') + '}';
  }
  function stateHash(s) { return fnv1a(canonical(s)); }

  /** Compact, spoiler-free challenge code: lab-tier-mode-seed. */
  function encodeChallenge(c) {
    var labCode = c.lab === 'mirror' ? 'M' : 'O';
    var body = c.mode === 'daily' ? 'D' + dayNumber(c.day) : 'S' + (c.seed >>> 0).toString(36).toUpperCase();
    return 'Q' + labCode + c.tier + body;
  }
  function decodeChallenge(code) {
    var m = /^Q([OM])([0-4])([SD])([0-9A-Z]+)$/.exec(String(code || '').trim().toUpperCase());
    if (!m) return null;
    var c = { lab: m[1] === 'M' ? 'mirror' : 'origin', tier: Number(m[2]) };
    if (m[3] === 'D') {
      var d = m[4];
      if (!/^\d{8}$/.test(d)) return null;
      c.mode = 'daily'; c.day = d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8); c.seed = Number(d);
    } else {
      c.mode = 'standard'; c.seed = parseInt(m[4], 36) >>> 0; c.day = '';
      if (!Number.isInteger(c.seed)) return null;
    }
    return c;
  }

  var api = {
    RULES_VERSION: RULES_VERSION, OPTS: OPTS, STEP_ORDER: STEP_ORDER, LABS: LABS, LAB_IDS: LAB_IDS, TIERS: TIERS,
    start: start, step: step, check: check, power: power, replay: replay, run: run, solve: solve,
    minActions: minActions, requiredPhase: requiredPhase, phaseRequired: phaseRequired, mustWarp: mustWarp,
    routeOf: routeOf, causeCategory: causeCategory, predictionTruth: predictionTruth, score: score,
    stateHash: stateHash, encodeChallenge: encodeChallenge, decodeChallenge: decodeChallenge, validContext: validContext,
    roomOf: function (stepId) { return parseInt(stepId, 10); }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.QRoomEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
