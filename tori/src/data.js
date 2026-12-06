/* TORI'S REPAIR SHOP — game rules data: seasons, entitlements (free trial), achievements, hidden repairs. */
(function (root) {
  'use strict';
  var CONTENT_VERSION = '1.0.0';
  var SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  var SEASON_NEED = 6;                 // finish 6 of a season's 8 to open the next (spec A2.6)

  /* spec B2.6 — the free part of the game lives here and nowhere else */
  var ENTITLEMENTS = {
    schema: 1, gameId: 'qroom.g02',
    products: { unlock: { priceKRW: 9900, googleProductId: 'com.qroom.g02.full', appleProductId: 'com.qroom.g02.full', steamAppId: 0, steamDlcAppId: 0 } },
    demo: { appId: 0, name: 'G02_DEMO' },
    freeContent: ['g02.repair.spring_01', 'g02.repair.spring_02', 'g02.memory.watch_01', 'g02.memory.train_01'],
    freeParts: ['PWR', 'RES', 'CAP', 'GEAR', 'SPR', 'SW'],
    gate: { showAfter: 'g02.repair.spring_02', screen: 'gate_trial_end' }
  };
  function repairCid(id) { return 'g02.repair.' + id; }
  function memoryCid(mid) { return 'g02.memory.' + mid; }

  /* 14 achievements (spec A1.5.1) — `hidden` ones show as ??? until earned */
  var ACHIEVEMENTS = [
    { id: 'FIRST_FIX' }, { id: 'SPRING' }, { id: 'SUMMER' }, { id: 'AUTUMN' }, { id: 'WINTER' },
    { id: 'ALL_STARS' }, { id: 'MEMORY_16' }, { id: 'MEMORY_32' }, { id: 'NO_REPLACE_10' },
    { id: 'MEASURE_FIRST', hidden: true }, { id: 'HIDDEN_1', hidden: true }, { id: 'HIDDEN_2', hidden: true },
    { id: 'MOTHER', hidden: true }, { id: 'ASSIST' }
  ];

  /* the hidden repairs (spec A3.2): H1 — spring & summer masterpieces at ★3; H2 — the codex 90 % full */
  var HIDDEN = {
    hidden_01: { need: 'masters', masters: ['spring_08', 'summer_08'] },
    hidden_02: { need: 'codex', ratio: 0.9 }
  };

  root.TS_DATA = {
    CONTENT_VERSION: CONTENT_VERSION, SEASONS: SEASONS, SEASON_NEED: SEASON_NEED, ENTITLEMENTS: ENTITLEMENTS,
    ACHIEVEMENTS: ACHIEVEMENTS, HIDDEN: HIDDEN, repairCid: repairCid, memoryCid: memoryCid
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
