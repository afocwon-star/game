/* NEXI'S MARBLE ORBIT — EntitlementService + AccessGate (spec B1.4 / B3.7).
 * The ONLY place that knows whether the full game is unlocked. It is asked in three places and nowhere else (spec B3.7):
 * loading a stage, building the device tray, entering the editor / sandbox / challenges. The physics, trails and hashes never ask.
 *
 * Editions: 'full' (default web release — everything open, source "web"), 'demo' (1-01 … 1-10 with 3 devices, then the trial-end card).
 * Pick with window.ORB_EDITION before this file loads, or ?edition=demo / ?edition=full for QA. */
(function (root) {
  'use strict';
  var E = root.ORB_DATA.ENTITLEMENTS, St = root.ORB_STORE;
  var SOURCE = { NONE: 'none', STEAM_APP: 'steam_app', STEAM_DLC: 'steam_dlc', IAP_GOOGLE: 'iap_google', IAP_APPLE: 'iap_apple', DEV: 'dev', WEB: 'web' };
  function urlParam(name) {
    try { var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(root.location.search); return m ? decodeURIComponent(m[1]) : null; } catch (e) { return null; }
  }
  var edition = (urlParam('edition') || root.ORB_EDITION || 'full') === 'demo' ? 'demo' : 'full';

  /* adapters: store adapters (Steam / Google / Apple) plug in here when the game ships on those platforms */
  var adapters = {
    web: { refresh: function () { return Promise.resolve({ unlocked: true, source: SOURCE.WEB }); }, purchase: function () { return Promise.resolve({ ok: true, source: SOURCE.WEB }); } },
    demo: { // no store attached to the web demo yet — never pretends a payment happened
      refresh: function () { var c = St.readEnt(); var real = c && c.unlocked && c.source !== SOURCE.WEB; return Promise.resolve({ unlocked: !!real, source: real ? c.source : SOURCE.NONE }); },
      purchase: function () { return Promise.resolve({ ok: false, reason: 'store_unavailable' }); }
    },
    dev: { refresh: function () { return Promise.resolve({ unlocked: true, source: SOURCE.DEV }); }, purchase: function () { return Promise.resolve({ ok: true, source: SOURCE.DEV }); } }
  };
  function pickAdapter() { if (edition === 'full') return adapters.web; if (urlParam('dev') === '1') return adapters.dev; return adapters.demo; }

  var cached = St.readEnt() || { unlocked: false, source: SOURCE.NONE, checkedAt: null };
  if (edition === 'demo' && cached.source === SOURCE.WEB) cached = { unlocked: false, source: SOURCE.NONE, checkedAt: null };
  var listeners = [];
  function setState(r) {
    cached = { unlocked: !!r.unlocked, source: r.source || SOURCE.NONE, checkedAt: new Date().toISOString() };
    if (cached.source !== SOURCE.WEB) St.writeEnt(cached); // offline: the last confirmed answer is trusted (spec B1.4)
    listeners.forEach(function (f) { try { f(cached.unlocked); } catch (e) { } });
  }

  var Entitlement = {
    SOURCE: SOURCE, edition: function () { return edition; },
    init: function () {
      if (edition === 'full') cached = { unlocked: true, source: SOURCE.WEB, checkedAt: new Date().toISOString() };
      return pickAdapter().refresh().then(setState, function () { return cached; });
    },
    isFullUnlocked: function () { return edition === 'full' || cached.source === SOURCE.DEV || !!cached.unlocked; },
    isDemoBuild: function () { return edition === 'demo'; },
    unlockSource: function () { return edition === 'full' ? SOURCE.WEB : cached.source; },
    refresh: function () { return pickAdapter().refresh().then(function (r) { setState(r); return Entitlement.isFullUnlocked(); }); },
    requestUnlock: function () { return pickAdapter().purchase().then(function (r) { if (r.ok) setState({ unlocked: true, source: r.source }); return r; }); },
    canPlay: function (contentId) { return Entitlement.isFullUnlocked() || E.freeContent.indexOf(contentId) >= 0; },
    onChange: function (f) { listeners.push(f); },
    price: function () { return E.products.unlock.priceKRW; }
  };

  var AccessGate = {
    /* ① loading a stage */
    canStage: function (id) { return Entitlement.canPlay(root.ORB_DATA.stageCid(id)); },
    /* ② building the device tray */
    devices: function (ids) { if (Entitlement.isFullUnlocked()) return ids.slice(); return ids.filter(function (d) { return E.freeDevices.indexOf(d) >= 0; }); },
    canDevice: function (id) { return Entitlement.isFullUnlocked() || E.freeDevices.indexOf(id) >= 0; },
    /* ③ the editor, sandbox and weekly challenges — hidden altogether while locked (spec A3.6) */
    extras: function () { return Entitlement.isFullUnlocked(); },
    /* the trial-end card: once, after the 1-10 result, only while locked (spec A1.5.2) */
    shouldShowGate: function (stageId) { return root.ORB_DATA.stageCid(stageId) === E.gate.showAfter && !Entitlement.isFullUnlocked(); }
  };

  root.ORB_ENT = Entitlement;
  root.ORB_GATE = AccessGate;
})(typeof globalThis !== 'undefined' ? globalThis : this);
