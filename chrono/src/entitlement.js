/* CHRONO'S BUTTERFLY DECK — EntitlementService + AccessGate (spec B1.4 / B3.7).
 * The ONLY place that knows whether the full game is unlocked. It is asked in three places and nowhere else (spec B3.7):
 * entering an act, building the card pool, choosing a difficulty. The battle, the timeline and rewinding never ask.
 *
 * Editions: 'full' (default web release — everything open, source "web"), 'demo' (tutorial + act 1, then the trial-end card).
 * Pick with window.CB_EDITION before this file loads, or ?edition=demo / ?edition=full for QA. */
(function (root) {
  'use strict';
  var E = root.CB_DATA.ENTITLEMENTS, St = root.CB_STORE;
  var SOURCE = { NONE: 'none', STEAM_APP: 'steam_app', STEAM_DLC: 'steam_dlc', IAP_GOOGLE: 'iap_google', IAP_APPLE: 'iap_apple', DEV: 'dev', WEB: 'web' };
  function urlParam(name) {
    try { var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(root.location.search); return m ? decodeURIComponent(m[1]) : null; } catch (e) { return null; }
  }
  var edition = (urlParam('edition') || root.CB_EDITION || 'full') === 'demo' ? 'demo' : 'full';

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
    /* ① entering an act */
    canEnterAct: function (act) { return Entitlement.canPlay(root.CB_DATA.actCid(act)); },
    /* ② the card pool: the run asks with this flag */
    full: function () { return Entitlement.isFullUnlocked(); },
    /* ③ difficulty: only standard while locked */
    canDifficulty: function (d) { return d === 'standard' || Entitlement.isFullUnlocked(); },
    canMode: function (m) { return m === 'normal' || Entitlement.isFullUnlocked(); },
    /* the trial-end card: once, right after the act 1 boss, only while locked (spec A1.5.2) */
    shouldShowGate: function (act) { return act === 1 && !Entitlement.isFullUnlocked(); }
  };

  root.CB_ENT = Entitlement;
  root.CB_GATE = AccessGate;
})(typeof globalThis !== 'undefined' ? globalThis : this);
