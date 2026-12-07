/* NEXI'S MARBLE ORBIT — rules data: version, the free trial (entitlements), the 10 devices, zones, achievements. */
(function (root) {
  'use strict';
  var CONTENT_VERSION = '1.0.0';

  /* spec B2.5 — the free part of the game is named here and nowhere else */
  var ENTITLEMENTS = {
    schema: 1, gameId: 'qroom.g04',
    products: { unlock: { priceKRW: 9900, steamAppId: 0, steamDlcAppId: 0, googleProductId: 'com.qroom.g04.full', appleProductId: 'com.qroom.g04.full' } },
    demo: { appId: 0, name: 'G04_DEMO' },
    freeContent: ['g04.stage.1-01', 'g04.stage.1-02', 'g04.stage.1-03', 'g04.stage.1-04', 'g04.stage.1-05',
      'g04.stage.1-06', 'g04.stage.1-07', 'g04.stage.1-08', 'g04.stage.1-09', 'g04.stage.1-10'],
    freeDevices: ['D_RAMP', 'D_PLATFORM', 'D_MIRROR'],
    gate: { showAfter: 'g04.stage.1-10', screen: 'gate_trial_end' }
  };
  function stageCid(id) { return 'g04.stage.' + id; }

  /* spec A2.3 — the 10 devices. kind: bar (a solid stick) · area (a zone the marble passes through) · field (a pull) · portal.
   * code: one letter used in share codes. rot: may it be turned (15° steps). */
  var DEVICES = [
    { id: 'D_RAMP', code: 'R', cost: 1, kind: 'bar', len: 120, th: 20, e: 0.35, rot: true, zone: 1, color: '#B9C3D6', icon: 'ramp' },
    { id: 'D_PLATFORM', code: 'P', cost: 1, kind: 'bar', len: 120, th: 20, e: 0.35, rot: false, zone: 1, color: '#B9C3D6', icon: 'platform' },
    { id: 'D_MIRROR', code: 'M', cost: 1, kind: 'bar', len: 80, th: 12, e: 1.0, f: 1.0, rot: true, zone: 1, color: '#6FE3D0', icon: 'mirror' },
    { id: 'D_GRAV_FLIP', code: 'F', cost: 2, kind: 'bar', len: 100, th: 20, e: 0.35, rot: true, flip: true, zone: 2, color: '#FFD18E', icon: 'flip' },
    { id: 'D_GRAV_WELL', code: 'W', cost: 2, kind: 'field', radius: 140, rot: false, params: 6, zone: 2, color: '#FFD18E', icon: 'well' },
    { id: 'D_PORTAL', code: 'O', cost: 2, kind: 'portal', radius: 30, rot: true, zone: 3, color: '#BCA7FF', icon: 'portal' },
    { id: 'D_SLOW', code: 'L', cost: 1, kind: 'area', w: 80, h: 80, rot: false, zone: 3, color: '#7FB2FF', icon: 'slow' },
    { id: 'D_FAN', code: 'N', cost: 1, kind: 'fan', w: 100, h: 60, rot: true, zone: 4, color: '#9AD8FF', icon: 'fan' },
    { id: 'D_MAGNET', code: 'G', cost: 2, kind: 'magnet', radius: 100, rot: false, zone: 4, color: '#E08A6E', icon: 'magnet' },
    { id: 'D_SPRING', code: 'S', cost: 1, kind: 'bar', len: 60, th: 20, e: 1.4, rot: true, spring: true, zone: 4, color: '#FFA45C', icon: 'spring' }
  ];
  var DEV = {}, BY_CODE = {};
  DEVICES.forEach(function (d) { DEV[d.id] = d; BY_CODE[d.code] = d; });

  /* gravity well parameter p: 0..5 = strength (low · mid · high) × polarity (attract · repel) */
  function wellParam(p) { p = p | 0; return { level: p % 3, repel: p >= 3 }; }

  var ZONES = [
    { n: 1, theme: 'lab', color: '#8AF4D9' }, { n: 2, theme: 'gravity', color: '#FFD18E' },
    { n: 3, theme: 'portal', color: '#BCA7FF' }, { n: 4, theme: 'machine', color: '#FFA45C' }
  ];

  /* spec B5.2 — 14 achievements; hidden ones show ??? until earned */
  var ACHIEVEMENTS = [
    { id: 'FIRST_CLEAR' }, { id: 'ZONE1' }, { id: 'ZONE2' }, { id: 'ZONE3' }, { id: 'ZONE4' },
    { id: 'STARS_48' }, { id: 'STARS_144' }, { id: 'MIN_10' }, { id: 'EDITOR' }, { id: 'SHARE' },
    { id: 'CHALLENGE_5' }, { id: 'ONE_DEVICE', hidden: true }, { id: 'NO_MIRROR', hidden: true }, { id: 'LONG_TRAIL', hidden: true }
  ];

  root.ORB_DATA = {
    CONTENT_VERSION: CONTENT_VERSION, ENTITLEMENTS: ENTITLEMENTS, stageCid: stageCid,
    DEVICES: DEVICES, DEV: DEV, BY_CODE: BY_CODE, wellParam: wellParam, ZONES: ZONES, ACHIEVEMENTS: ACHIEVEMENTS,
    EDITOR_SLOTS: 20, EDITOR_STARS: 5, EDITOR_BUDGET: 30
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
