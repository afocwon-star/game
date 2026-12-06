/* CHRONO'S BUTTERFLY DECK — rules data: version, the free trial (entitlements), difficulties, achievements, scoring. */
(function (root) {
  'use strict';
  var CONTENT_VERSION = '1.0.0';

  /* spec B2.5 — the free part of the game is named here and nowhere else. Cards are split by cards.js acts alone. */
  var ENTITLEMENTS = {
    schema: 1, gameId: 'qroom.g03',
    products: { unlock: { priceKRW: 10900, steamAppId: 0, steamDlcAppId: 0, googleProductId: 'com.qroom.g03.full', appleProductId: 'com.qroom.g03.full' } },
    demo: { appId: 0, name: 'G03_DEMO' },
    freeContent: ['g03.tutorial', 'g03.act.1'],
    freeCardIds: [],
    gate: { showAfter: 'g03.act.1.boss', screen: 'gate_trial_end' }
  };
  function actCid(a) { return 'g03.act.' + a; }

  /* spec A3.7 — difficulty changes numbers only; the score multiplier says how much */
  var DIFFS = {
    standard: { hpMul: 1, mult: 1, elites: 0, curse: null, rewinds: 1, retry: true, preview: 2 },
    challenge: { hpMul: 1.2, mult: 1.3, elites: 1, curse: null, rewinds: 1, retry: true, preview: 2, need: 'standard' },
    extreme: { hpMul: 1.35, mult: 1.6, elites: 1, curse: 'C_CUR_12', rewinds: 1, retry: true, preview: 2, need: 'challenge' },
    flawless: { hpMul: 1.35, mult: 2, elites: 1, curse: 'C_CUR_12', rewinds: 0, retry: false, preview: 1, need: 'extreme' }
  };
  var DIFF_ORDER = ['standard', 'challenge', 'extreme', 'flawless'];
  var LOOP_HP = 0.12;            // endless: enemy HP +12% a loop (spec B6 #9)

  var PLAYER = { hp: 60, gold: 50 };
  var GOLD = { N: [15, 25], E: [30, 40], B: [60, 80], F: [0, 0] };
  var PRICES = { C: 45, R: 75, X: 110, remove: 50 };
  var REST_HEAL = 30;            // %
  var BOSS_BONUS = { maxHp: 5, healPct: 25 };
  var BOSS_PAR = { B: 10, F: 14 };

  /* 16 achievements (spec B5.2) */
  var ACHIEVEMENTS = [
    { id: 'FIRST_WIN' }, { id: 'ACT1' }, { id: 'ACT2' }, { id: 'CLEAR' }, { id: 'NO_REWIND' }, { id: 'ECHO_10' },
    { id: 'TIMELINE_6' }, { id: 'ONE_TURN', hidden: true }, { id: 'DIFF_2' }, { id: 'DIFF_3' }, { id: 'DIFF_4', hidden: true },
    { id: 'ALL_CARDS' }, { id: 'ALL_RELICS' }, { id: 'EVENT_30' }, { id: 'CURSE_WIN', hidden: true }, { id: 'SPEEDRUN', hidden: true }
  ];
  function achSteamId(id) { return 'ACH_G03_' + id; }

  root.CB_DATA = {
    CONTENT_VERSION: CONTENT_VERSION, ENTITLEMENTS: ENTITLEMENTS, actCid: actCid, DIFFS: DIFFS, DIFF_ORDER: DIFF_ORDER, LOOP_HP: LOOP_HP,
    PLAYER: PLAYER, GOLD: GOLD, PRICES: PRICES, REST_HEAL: REST_HEAL, BOSS_BONUS: BOSS_BONUS, BOSS_PAR: BOSS_PAR,
    ACHIEVEMENTS: ACHIEVEMENTS, achSteamId: achSteamId
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
