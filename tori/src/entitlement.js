/* TORI'S REPAIR SHOP — EntitlementService + AccessGate (spec B1.4 / B3.7).
 * The ONLY place that knows whether the full game is unlocked. Repairs are checked in one spot (canPlay when a job starts) and the parts tray in another;
 * the simulator, goals and stars never ask. What is free comes from TS_DATA.ENTITLEMENTS alone.
 *
 * Editions: 'full' (default web release — everything open, source "web"), 'demo' (spring 1–2, then the trial-end card).
 * Pick with window.TS_EDITION before this file loads, or ?edition=demo / ?edition=full for QA. */
(function (root) {
  'use strict';
  var E = root.TS_DATA.ENTITLEMENTS, St = root.TS_STORE;
  var SOURCE = { NONE: 'none', STEAM_APP: 'steam_app', STEAM_DLC: 'steam_dlc', IAP_GOOGLE: 'iap_google', IAP_APPLE: 'iap_apple', DEV: 'dev', WEB: 'web' };

  function urlParam(name) {
    try { var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(root.location.search); return m ? decodeURIComponent(m[1]) : null; } catch (e) { return null; }
  }
  var edition = (urlParam('edition') || root.TS_EDITION || 'full') === 'demo' ? 'demo' : 'full';

  /* Adapters. Store adapters (Steam/Google/Apple) plug in here when the game ships on those platforms. */
  var adapters = {
    web: { // the free web release: always unlocked
      refresh: function () { return Promise.resolve({ unlocked: true, source: SOURCE.WEB }); },
      purchase: function () { return Promise.resolve({ ok: true, source: SOURCE.WEB }); }
    },
    demo: { // web demo: no store attached yet — never pretends a payment happened
      refresh: function () { var c = St.readEnt(); var real = c && c.unlocked && c.source !== SOURCE.WEB; return Promise.resolve({ unlocked: !!real, source: real ? c.source : SOURCE.NONE }); },
      purchase: function () { return Promise.resolve({ ok: false, reason: 'store_unavailable' }); }
    },
    dev: { // QA only (?dev=1 on a demo edition)
      refresh: function () { return Promise.resolve({ unlocked: true, source: SOURCE.DEV }); },
      purchase: function () { return Promise.resolve({ ok: true, source: SOURCE.DEV }); }
    }
  };
  function pickAdapter() {
    if (edition === 'full') return adapters.web;
    if (urlParam('dev') === '1') return adapters.dev;
    return adapters.demo;
  }

  var cached = St.readEnt() || { unlocked: false, source: SOURCE.NONE, checkedAt: null };
  // the free web release is unlocked by being the web release, not by a purchase: it never counts for a demo build
  if (edition === 'demo' && cached.source === SOURCE.WEB) cached = { unlocked: false, source: SOURCE.NONE, checkedAt: null };
  var listeners = [];
  function setState(r) {
    cached = { unlocked: !!r.unlocked, source: r.source || SOURCE.NONE, checkedAt: new Date().toISOString() };
    if (cached.source !== SOURCE.WEB) St.writeEnt(cached); // only real purchases (and QA unlocks) are cached
    listeners.forEach(function (f) { try { f(cached.unlocked); } catch (e) { } });
  }

  var Entitlement = {
    SOURCE: SOURCE, edition: function () { return edition; },
    init: function () {
      if (edition === 'full') cached = { unlocked: true, source: SOURCE.WEB, checkedAt: new Date().toISOString() };
      // offline: keep the cache; the store answers later
      return pickAdapter().refresh().then(setState, function () { return cached; });
    },
    isFullUnlocked: function () { return edition === 'full' || cached.source === SOURCE.DEV || !!cached.unlocked; },
    isDemoBuild: function () { return edition === 'demo'; },
    unlockSource: function () { return edition === 'full' ? SOURCE.WEB : cached.source; },
    refresh: function () { return pickAdapter().refresh().then(function (r) { setState(r); return Entitlement.isFullUnlocked(); }); }, // "restore purchase"
    requestUnlock: function () {
      return pickAdapter().purchase().then(function (r) { if (r.ok) setState({ unlocked: true, source: r.source }); return r; });
    },
    canPlay: function (contentId) { return Entitlement.isFullUnlocked() || AccessGate.isFree(contentId); },
    onChange: function (f) { listeners.push(f); },
    price: function () { return E.products.unlock.priceKRW; }
  };

  var AccessGate = {
    isFree: function (contentId) { return E.freeContent.indexOf(contentId) >= 0; },
    freeParts: function () { return E.freeParts.slice(); },
    /* the parts tray: only the free six while locked (spec B3.7) */
    availableParts: function (all) { return Entitlement.isFullUnlocked() ? all.slice() : all.filter(function (p) { return E.freeParts.indexOf(p) >= 0; }); },
    gateAfter: function () { return E.gate.showAfter; },
    /* the trial-end card: once, when the next (paid) job is accepted after the last free delivery, only while locked */
    shouldShowGate: function (save) {
      return !Entitlement.isFullUnlocked() && !save.gateShown && save.progress.completed.indexOf(E.gate.showAfter.replace('g02.repair.', '')) >= 0;
    }
  };

  root.TS_ENT = Entitlement;
  root.TS_GATE = AccessGate;
})(typeof globalThis !== 'undefined' ? globalThis : this);
