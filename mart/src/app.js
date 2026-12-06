/* ZERO'S STRANGE MART — the app: screens, observation (zoom / pins), verdicts, codex, notes, settings, endings.
 * Game rules live in director.js, saving in store.js, unlocking in entitlement.js; this file only wires them to the screen. */
(function (root) {
  'use strict';
  var D = root.ZM_DATA, R = root.ZM_DIRECTOR, St = root.ZM_STORE, SC = root.ZM_SCENE, I = root.ZM_I18N, AU = root.ZM_AUDIO;
  var ENT = root.ZM_ENT, GATE = root.ZM_GATE;
  var doc = root.document, html = doc.documentElement;

  /* ---------- helpers ---------- */
  var lang = 0;
  function t(key, vars) { var a = I.S[key]; var s = a ? (a[lang] != null ? a[lang] : a[0]) : key; return vars ? I.fill(s, vars) : s; }
  function L(a) { return a == null ? '' : (a[lang] != null ? a[lang] : a[0]); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, el) { return (el || doc).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function pad3(n) { return ('00' + n).slice(-3); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function nightLabel(n, daily) { return daily ? t('daily') + ' ' + n + '/10' : t('night') + ' ' + pad3(n) + t('nightSuffix'); }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + R.pad2(d.getMonth() + 1) + '-' + R.pad2(d.getDate()); }
  function fmtTime(sec) { var h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60; return (h ? h + 'h ' : '') + m + 'm'; }
  var reduceMotion = false;

  /* ---------- save ---------- */
  var known = { anomalies: {}, normals: {}, guests: {} };
  D.ANOMALIES.forEach(function (a) { known.anomalies[a.id] = true; });
  D.VARIATIONS.forEach(function (v) { known.normals[v.id] = true; });
  D.GUESTS.forEach(function (g) { known.guests[g.id] = true; });
  var save = St.load({ known: known, contentVersion: D.CONTENT_VERSION });

  function pickLang() {
    var l = save.settings.locale;
    if (!l) { var nav = (root.navigator && (root.navigator.language || '')) .toLowerCase(); l = /^ja/.test(nav) ? 'ja' : /^zh/.test(nav) ? 'zh' : /^ko/.test(nav) ? 'ko' : /^en/.test(nav) ? 'en' : 'ko'; }
    lang = Math.max(0, I.LANGS.map(function (x) { return x[0]; }).indexOf(l));
  }
  function applySettings() {
    var s = save.settings;
    pickLang();
    html.lang = I.LANGS[lang][0];
    reduceMotion = s.reduceMotion == null ? !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) : !!s.reduceMotion;
    html.classList.toggle('reduce-motion', reduceMotion);
    html.classList.toggle('contrast', !!s.contrast);
    html.classList.remove('pal-rg', 'pal-by');
    if (s.colorPalette === 'red-green') html.classList.add('pal-rg');
    if (s.colorPalette === 'blue-yellow') html.classList.add('pal-by');
    html.style.setProperty('--scale', s.textScale || 1);
    html.style.setProperty('--cap-scale', s.subtitleScale || 1);
    AU.set({ master: s.masterVolume, sfx: s.sfx, music: s.music });
    doc.title = t('title') + ' — Zero’s Strange Mart';
  }
  function persist() { St.save(); }

  /* ---------- toast & modal ---------- */
  var toastTimer = null;
  function toast(msg, ms) {
    var el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, ms || 2600);
  }
  var modalStack = [];
  function openModal(inner, o) {
    o = o || {};
    var wrap = doc.createElement('div');
    wrap.className = 'modal ' + (o.cls || '');
    wrap.innerHTML = '<div class="modal-card" role="dialog" aria-modal="true" aria-label="' + esc(o.label || '') + '" tabindex="-1">' + inner + '</div>';
    $('#modal-root').appendChild(wrap);
    var prev = doc.activeElement;
    var m = { el: wrap, onClose: o.onClose, prev: prev, sticky: !!o.sticky };
    modalStack.push(m);
    if (!o.sticky) wrap.addEventListener('click', function (e) { if (e.target === wrap) closeModal(); });
    $$('[data-close]', wrap).forEach(function (b) { b.addEventListener('click', function () { closeModal(); }); });
    setTimeout(function () { var f = $('[autofocus]', wrap) || $('button, [href], input, select, textarea', wrap) || $('.modal-card', wrap); if (f) f.focus(); }, 30);
    return wrap;
  }
  function closeModal(silent) {
    var m = modalStack.pop(); if (!m) return;
    m.el.remove();
    if (m.prev && m.prev.focus && doc.body.contains(m.prev)) m.prev.focus();
    if (m.onClose && !silent) m.onClose();
  }
  function closeAll() { while (modalStack.length) closeModal(true); }
  function confirmBox(msg, okLabel, onOk, danger) {
    var w = openModal('<p class="confirm-msg">' + esc(msg) + '</p><div class="row end"><button class="btn ghost" data-close>' + esc(t('cancel')) + '</button><button class="btn ' + (danger ? 'danger' : 'primary') + '" data-ok autofocus>' + esc(okLabel || t('ok')) + '</button></div>', { cls: 'small', label: msg });
    $('[data-ok]', w).addEventListener('click', function () { closeModal(true); onOk(); });
  }

  /* ---------- screens ---------- */
  var app = $('#app');
  var screen = 'title';

  function storeArt(night) {
    var p = R.planNight({ seed: 7, night: night || 1, attempt: 0, fixed: 'normal', codex: { anomalies: [] } });
    p.guests = {};
    return SC.render(R.sceneState(p), lang);
  }

  function showTitle() {
    screen = 'title'; stopNightLoops(); AU.stopMusic();
    var run = save.progress.run, daily = save.daily, today = todayStr();
    var dailyRec = daily.records[today];
    var dailyOpen = ENT.isFullUnlocked() && (save.progress.completedNights.indexOf(6) >= 0 || save.unlocks.cleared || (run && run.completed.indexOf(6) >= 0));
    var edLabel = ENT.isDemoBuild() ? (ENT.isFullUnlocked() ? t('edUnlocked') : t('edDemo')) : t('edFull');
    var cont = '';
    if (run) cont = '<button class="btn primary big" data-act="continue" autofocus>' + esc(t('cont')) + '<small>' + esc(nightLabel(run.night) + ' · ' + (run.mode === 'purist' ? t('modePurist') : t('modeStandard'))) + '</small></button>';
    var dailyBtn = '<button class="btn" data-act="daily"' + (dailyOpen ? '' : ' disabled aria-disabled="true"') + '>' + esc(t('daily')) +
      '<small>' + esc(!dailyOpen ? t('dailyLocked') : dailyRec && dailyRec.done ? t('dailyDone', { s: fmt(dailyRec.score) }) : daily.current && daily.current.date === today ? nightLabel(daily.current.night, true) : today) + '</small></button>';
    app.innerHTML =
      '<main class="title-screen">' +
        '<div class="title-art" aria-hidden="true">' + storeArt(1) + '</div>' +
        '<div class="title-inner">' +
          '<p class="kicker">QROOM · G05</p>' +
          '<h1 class="title-logo">' + esc(t('title')) + '</h1>' +
          '<p class="tagline">' + esc(t('tagline')) + '</p>' +
          '<div class="title-menu">' + cont +
            '<button class="btn ' + (run ? '' : 'primary big') + '" data-act="new"' + (run ? '' : ' autofocus') + '>' + esc(t('newShift')) + '</button>' +
            dailyBtn +
            '<div class="row wrap">' +
              '<button class="btn ghost" data-act="codex">' + esc(t('codex')) + ' <b>' + save.codex.anomalies.length + '/72</b></button>' +
              '<button class="btn ghost" data-act="ach">' + esc(t('achievements')) + ' <b>' + save.unlocks.achievements.length + '/12</b></button>' +
              '<button class="btn ghost" data-act="howto">' + esc(t('guide')) + '</button>' +
              '<button class="btn ghost" data-act="settings">' + esc(t('settings')) + '</button>' +
            '</div>' +
          '</div>' +
          '<p class="title-foot">' + esc(edLabel) + ' · ' + esc(t('playTime', { t: fmtTime(save.playedSeconds) })) + ' · <a href="../">QROOM</a></p>' +
        '</div>' +
      '</main>';
    $$('[data-act]', app).forEach(function (b) {
      b.addEventListener('click', function () {
        AU.unlock(); AU.ui('tap');
        var a = b.getAttribute('data-act');
        if (a === 'continue') beginRun();
        else if (a === 'new') chooseMode();
        else if (a === 'daily') startDaily();
        else if (a === 'codex') showCodex();
        else if (a === 'ach') showAchievements();
        else if (a === 'howto') showHowto();
        else if (a === 'settings') showSettings();
      });
    });
    var f = $('[autofocus]', app); if (f) f.focus();
  }

  function chooseMode() {
    var run = save.progress.run;
    var w = openModal(
      '<h2>' + esc(t('newShift')) + '</h2>' +
      (run ? '<p class="warn">' + esc(t('overwrite', { n: pad3(run.night) })) + '</p>' : '') +
      '<div class="mode-list">' +
        '<button class="mode" data-mode="standard" autofocus><b>' + esc(t('modeStandard')) + '</b><span>' + esc(t('modeStandardDesc')) + '</span></button>' +
        '<button class="mode" data-mode="purist"><b>' + esc(t('modePurist')) + '</b><span>' + esc(t('modePuristDesc')) + '</span></button>' +
      '</div><div class="row end"><button class="btn ghost" data-close>' + esc(t('cancel')) + '</button></div>', { label: t('newShift') });
    $$('[data-mode]', w).forEach(function (b) {
      b.addEventListener('click', function () {
        closeModal(true);
        var mode = b.getAttribute('data-mode');
        var seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
        var r = R.newRun(mode, seed, 1); r.hints = {};
        save.progress.run = r; save.progress.mode = mode; save.progress.currentNight = 1; save.progress.checkpointNight = 1;
        save.progress.misses = 0; save.progress.streak = 0; save.stats.runs += 1;
        persist(); beginRun();
      });
    });
  }

  /* ---------- the night ---------- */
  var G = null; // { run, daily, plan, st, pins:[{k,x,y}], knocks, tasks:{}, heard:[], vb:{x,y,w,h} }
  var secTimer = null, soundTimer = null, playTimer = null;

  function curRun() { return G && G.daily ? save.daily.current : save.progress.run; }

  function beginRun() { closeAll(); G = { daily: false }; startNight(); }
  function startDaily() {
    if (!ENT.isFullUnlocked()) { showStore(); return; }
    var today = todayStr(), rec = save.daily.records[today];
    if (rec && rec.done) { showDailySummary(today); return; }
    if (!save.daily.current || save.daily.current.date !== today) {
      var r = R.newRun('daily', R.hash(today), 1); r.date = today; r.marks = []; r.hints = {};
      save.daily.current = r; persist();
    }
    closeAll(); G = { daily: true }; startNight();
  }

  function startNight() {
    var run = curRun();
    if (!run) { showTitle(); return; }
    if (!G.daily && !ENT.canPlay(R.contentId(run.night))) { showStore(); return; }
    var plan = R.planFor(run, save.codex, false);
    G.run = run; G.plan = plan; G.st = R.sceneState(plan);
    G.pins = []; G.knocks = 0; G.tasks = {}; G.heard = []; G.vb = { x: 0, y: 0, w: 1920, h: 1080 }; G.judged = false; G.soundIdx = 0;
    if (!G.daily) { save.progress.currentNight = run.night; save.progress.checkpointNight = run.checkpoint; }
    save.progress.active = !G.daily; persist();
    renderGame();
    AU.music(plan.chapter);
    showIntro();
  }

  function chapterOf(plan) { return D.CHAPTERS[plan.chapter - 1]; }

  function renderGame() {
    screen = 'game';
    var plan = G.plan, ch = chapterOf(plan), run = G.run;
    var hint = run.hints && run.hints[plan.night] && !G.daily;
    app.innerHTML =
      '<div class="game">' +
        '<header class="hud">' +
          '<button class="icon-btn" data-g="pause" aria-label="' + esc(t('paused')) + '" title="Esc">☰</button>' +
          '<div class="hud-night"><b>' + esc(nightLabel(G.daily ? plan.daily : plan.night, G.daily)) + '</b><span>' + esc(G.daily ? plan.date.y + '-' + R.pad2(plan.date.m) + '-' + R.pad2(plan.date.d) : t('chapter', { n: ch.n }) + ' · ' + L(ch.name)) + '</span></div>' +
          '<div class="hud-score" aria-label="' + esc(t('score')) + '"><span>' + esc(t('score')) + '</span><b id="hud-score">' + fmt(R.scoreTotal(run.score)) + '</b></div>' +
          (hint ? '<button class="btn small hint-btn" data-g="hint">💡 ' + esc(t('hint')) + '</button>' : '') +
          '<button class="icon-btn" data-g="notes" aria-label="' + esc(t('notes')) + '" title="J">✎</button>' +
          '<button class="icon-btn" data-g="codex" aria-label="' + esc(t('codex')) + '" title="C">❏</button>' +
        '</header>' +
        '<div class="main">' +
          '<section class="stage">' +
            '<div class="vp-wrap"><div class="viewport" id="vp" tabindex="0" role="img" aria-label="' + esc(t('pinHelp')) + '">' + SC.render(G.st, lang) + '</div>' +
              '<div class="caption" id="cap" aria-hidden="true"></div></div>' +
            '<nav class="zones" aria-label="zones">' +
              '<button class="zbtn" data-z="W" aria-pressed="true"><kbd>0</kbd>' + esc(t('wide')) + '</button>' +
              ['A', 'B', 'C', 'D'].map(function (z, i) { return '<button class="zbtn" data-z="' + z + '" aria-pressed="false" title="' + esc(L(D.ZONES[z].name)) + '"><kbd>' + (i + 1) + '</kbd>' + z + '<span class="zname"> ' + esc(L(D.ZONES[z].name)) + '</span></button>'; }).join('') +
              '<span class="zgap"></span><button class="zbtn sq" data-zoom="-1" aria-label="' + esc(t('zoomOut')) + '">−</button><button class="zbtn sq" data-zoom="1" aria-label="' + esc(t('zoomIn')) + '">+</button>' +
            '</nav>' +
          '</section>' +
          '<aside class="side">' +
            '<div class="tabs" role="tablist">' +
              ['tasks', 'sounds', 'talk', 'objects'].map(function (k, i) { var lab = { tasks: 'tabTasks', sounds: 'tabSounds', talk: 'tabTalk', objects: 'tabObjects' }[k]; return '<button role="tab" class="tab" data-tab="' + k + '" aria-selected="' + (i === 0) + '">' + esc(t(lab)) + '<i class="badge" id="badge-' + k + '"></i></button>'; }).join('') +
            '</div>' +
            '<div class="pane" id="pane"></div>' +
          '</aside>' +
        '</div>' +
        '<footer class="dock">' +
          '<div class="pins" id="pins"></div>' +
          '<button class="judge normal" data-g="normal"><span class="ic">✓</span>' + esc(t('judgeNormal')) + '<kbd>N</kbd></button>' +
          '<button class="judge report" data-g="report"><span class="ic">⚠</span>' + esc(t('judgeReport')) + '<kbd>R</kbd></button>' +
        '</footer>' +
        '<div class="sr" aria-live="polite" id="sr-live"></div>' +
      '</div>';
    G.svg = $('#vp svg');
    G.tab = 'tasks';
    fitViewport();
    bindGame();
    drawFx(); renderPins(); renderPane(); setBadges();
    startNightLoops();
  }

  function bindGame() {
    $$('[data-g]', app).forEach(function (b) {
      b.addEventListener('click', function () {
        AU.unlock();
        var a = b.getAttribute('data-g');
        if (a === 'pause') showPause();
        else if (a === 'notes') showNotes();
        else if (a === 'codex') showCodex();
        else if (a === 'hint') showHint();
        else if (a === 'normal') askJudge(false);
        else if (a === 'report') askJudge(true);
      });
    });
    $$('[data-z]', app).forEach(function (b) { b.addEventListener('click', function () { AU.unlock(); goZone(b.getAttribute('data-z')); }); });
    $$('[data-zoom]', app).forEach(function (b) { b.addEventListener('click', function () { zoomBy(+b.getAttribute('data-zoom') > 0 ? 1.5 : 1 / 1.5); }); });
    $$('[data-tab]', app).forEach(function (b) { b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); }); });
    bindViewport($('#vp'));
  }

  /* side-by-side layouts give the stage a fixed height: fit the 16:9 viewport inside it */
  function fitViewport() {
    var vp = $('#vp'); if (!vp) return;
    var wrap = vp.parentNode;
    if (getComputedStyle(wrap).flexGrow !== '1') { vp.style.width = vp.style.height = ''; return; }
    vp.style.width = vp.style.height = '0px';
    var r = wrap.getBoundingClientRect(), w = Math.min(r.width, r.height * 16 / 9);
    vp.style.width = Math.floor(w) + 'px'; vp.style.height = Math.floor(w * 9 / 16) + 'px';
  }
  root.addEventListener('resize', function () { if (screen === 'game') fitViewport(); });

  /* ---------- view (zoom & pan) ---------- */
  var MIN_W = 240, MAX_W = 1920, anim = null;
  function clampVB(v) {
    var w = Math.max(MIN_W, Math.min(MAX_W, v.w)), h = w * 1080 / 1920;
    return { x: Math.max(0, Math.min(1920 - w, v.x)), y: Math.max(0, Math.min(1080 - h, v.y)), w: w, h: h };
  }
  function setVB(v, animate) {
    v = clampVB(v);
    if (anim) { cancelAnimationFrame(anim); anim = null; }
    if (!animate || reduceMotion) { G.vb = v; applyVB(); return; }
    var from = G.vb, t0 = performance.now(), dur = 320;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      G.vb = { x: from.x + (v.x - from.x) * e, y: from.y + (v.y - from.y) * e, w: from.w + (v.w - from.w) * e, h: from.h + (v.h - from.h) * e };
      anim = k < 1 ? requestAnimationFrame(step) : null;
      applyVB();
    })(t0);
  }
  function applyVB() {
    if (!G || !G.svg) return;
    var v = G.vb; G.svg.setAttribute('viewBox', v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ' ' + v.w.toFixed(1) + ' ' + v.h.toFixed(1));
    var z = currentZone();
    $$('[data-z]', app).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-z') === (z || 'W'))); });
    drawFx();
    if (!anim) { checkTasks(); if (G.tab === 'objects') renderPane(); }
  }
  function currentZone() {
    var v = G.vb; if (v.w > 1000) return null;
    var cx = v.x + v.w / 2, cy = v.y + v.h / 2;
    return cx < 960 ? (cy < 540 ? 'A' : 'C') : (cy < 540 ? 'B' : 'D');
  }
  function goZone(z) {
    AU.ui('zoom');
    if (z === 'W') setVB({ x: 0, y: 0, w: 1920 }, true);
    else { var b = SC.BAYS[z]; setVB({ x: b[0], y: b[1], w: 960 }, true); }
  }
  function zoomBy(f, cx, cy) {
    var v = G.vb;
    if (cx == null) { cx = v.x + v.w / 2; cy = v.y + v.h / 2; }
    var w = Math.max(MIN_W, Math.min(MAX_W, v.w / f)), k = w / v.w;
    setVB({ x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k, w: w }, true);
  }
  function svgPoint(clientX, clientY) {
    var m = G.svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
    var p = G.svg.createSVGPoint(); p.x = clientX; p.y = clientY;
    var q = p.matrixTransform(m.inverse()); return { x: q.x, y: q.y };
  }
  function bboxOf(k) { // in store coordinates, whatever transforms the element has
    var el = G.svg.querySelector('[data-k="' + k + '"]'); if (!el) return null;
    var r = el.getBoundingClientRect(); if (!r.width && !r.height) return null;
    var a = svgPoint(r.left, r.top), b = svgPoint(r.right, r.bottom);
    return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
  }

  function bindViewport(vp) {
    var pts = {}, start = null, moved = false, pinch = null;
    vp.addEventListener('pointerdown', function (e) {
      AU.unlock();
      vp.setPointerCapture(e.pointerId);
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts);
      if (ids.length === 1) { start = { x: e.clientX, y: e.clientY, vb: G.vb, target: e.target }; moved = false; }
      if (ids.length === 2) {
        var a = pts[ids[0]], b = pts[ids[1]];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), vb: G.vb, c: svgPoint((a.x + b.x) / 2, (a.y + b.y) / 2) }; moved = true;
      }
    });
    vp.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts);
      if (ids.length >= 2 && pinch) {
        var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
        var w = Math.max(MIN_W, Math.min(MAX_W, pinch.vb.w * pinch.d / Math.max(d, 1))), k = w / pinch.vb.w;
        setVB({ x: pinch.c.x - (pinch.c.x - pinch.vb.x) * k, y: pinch.c.y - (pinch.c.y - pinch.vb.y) * k, w: w });
        return;
      }
      if (!start) return;
      var dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) > 8) moved = true;
      if (moved) {
        var scale = start.vb.w / vp.getBoundingClientRect().width;
        setVB({ x: start.vb.x - dx * scale, y: start.vb.y - dy * scale, w: start.vb.w });
      }
    });
    function end(e) {
      var wasTap = start && !moved && Object.keys(pts).length === 1;
      delete pts[e.pointerId];
      if (Object.keys(pts).length < 2) pinch = null;
      if (wasTap && e.type === 'pointerup') tapAt(e.clientX, e.clientY, start.target);
      if (!Object.keys(pts).length) { start = null; checkTasks(); if (G.tab === 'objects') renderPane(); }
    }
    vp.addEventListener('pointerup', end);
    vp.addEventListener('pointercancel', end);
    vp.addEventListener('wheel', function (e) {
      e.preventDefault();
      var p = svgPoint(e.clientX, e.clientY), f = Math.exp(-e.deltaY * 0.0022);
      var v = G.vb, w = Math.max(MIN_W, Math.min(MAX_W, v.w / f)), k = w / v.w;
      setVB({ x: p.x - (p.x - v.x) * k, y: p.y - (p.y - v.y) * k, w: w });
    }, { passive: false });
    vp.addEventListener('dblclick', function (e) { e.preventDefault(); });
  }

  function tapAt(cx, cy, target) {
    if (G.judged) return;
    var p = svgPoint(cx, cy);
    if (G.vb.w > 1000) { // whole store: a tap opens that zone
      goZone(p.x < 960 ? (p.y < 540 ? 'A' : 'C') : (p.y < 540 ? 'B' : 'D'));
      return;
    }
    var el = target && target.closest ? target.closest('[data-k]') : null;
    if (!el) { zoomBy(1.6, p.x, p.y); return; }
    togglePin(el.getAttribute('data-k'), p.x, p.y);
  }

  function togglePin(k, x, y) {
    var i = G.pins.map(function (p) { return p.k; }).indexOf(k), name = SC.nameOf(k, lang);
    if (k === 'D.storage' && G.plan.night === 30 && !G.daily) { G.knocks += 1; AU.ui('knock'); toast(t('knock') + ' ×' + G.knocks, 1200); }
    if (i >= 0) { G.pins.splice(i, 1); AU.ui('unpin'); announce(t('unpinned', { x: name })); }
    else if (G.pins.length >= 3) { toast(t('pinFull')); return; }
    else {
      if (x == null) { var b = bboxOf(k); x = b ? b.x + b.w / 2 : 0; y = b ? b.y + b.h / 2 : 0; }
      G.pins.push({ k: k, x: x, y: y }); AU.ui('pin'); announce(t('pinned', { x: name }));
    }
    drawFx(); renderPins(); if (G.tab === 'objects') renderPane();
  }
  function announce(msg) { var el = $('#sr-live'); if (el) el.textContent = msg; if (G && G.vb) toast(msg, 1400); }

  function drawFx(highlight) {
    if (!G || !G.svg) return;
    var fx = G.svg.querySelector('.z-fx'), s = G.vb.w / 960, o = '';
    G.pins.forEach(function (p, i) {
      o += '<g class="pin" transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') scale(' + s.toFixed(3) + ')">' +
        '<circle r="15" fill="none" stroke="#FFD18E" stroke-width="3"/><path d="M0 -15V-40" stroke="#FFD18E" stroke-width="3"/><circle cy="-46" r="9" fill="#FFD18E"/><text y="-42" font-size="12" font-weight="800" text-anchor="middle" fill="#3A2E10">' + (i + 1) + '</text></g>';
    });
    (highlight || G.highlight || []).forEach(function (b) {
      var pad = 10;
      o += '<rect class="hl" x="' + (b.x - pad).toFixed(1) + '" y="' + (b.y - pad).toFixed(1) + '" width="' + (b.w + pad * 2).toFixed(1) + '" height="' + (b.h + pad * 2).toFixed(1) + '" rx="10" fill="none" stroke="' + (b.good ? 'var(--good)' : 'var(--bad)') + '" stroke-width="' + (4 * s).toFixed(1) + '" stroke-dasharray="' + (14 * s).toFixed(1) + ' ' + (9 * s).toFixed(1) + '"/>';
    });
    fx.innerHTML = o;
  }
  function renderPins() {
    var el = $('#pins'); if (!el) return;
    el.innerHTML = '<span class="pins-label">' + esc(t('pinsLeft', { n: G.pins.length })) + '</span>' +
      G.pins.map(function (p, i) { return '<button class="pin-chip" data-unpin="' + esc(p.k) + '" aria-label="' + esc(t('unpinned', { x: SC.nameOf(p.k, lang) })) + '"><b>' + (i + 1) + '</b>' + esc(SC.nameOf(p.k, lang)) + ' ×</button>'; }).join('');
    $$('[data-unpin]', el).forEach(function (b) { b.addEventListener('click', function () { togglePin(b.getAttribute('data-unpin')); }); });
  }

  /* ---------- side panel ---------- */
  var TASK_KEYS = { register_total: ['A.register', 'A.receipt'], fridge_temp: ['B.thermo'], cctv_clock: ['A.cctv', 'A.clock'] };
  function setTab(k) {
    G.tab = k;
    $$('[data-tab]', app).forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === k)); });
    if (k === 'sounds') G.seenSounds = G.heard.length;
    if (k === 'talk') G.seenTalk = true;
    renderPane(); setBadges();
  }
  function setBadges() {
    var s = $('#badge-sounds'), tk = $('#badge-talk');
    if (s) { var n = G.heard.length - (G.seenSounds || 0); s.textContent = n > 0 && G.tab !== 'sounds' ? n : ''; }
    if (tk) tk.textContent = !G.seenTalk && guestsHere().length && G.tab !== 'talk' ? guestsHere().length : '';
  }
  function guestsHere() {
    var out = [];
    ['A', 'C', 'D'].forEach(function (s) {
      var g = G.st['guest' + s]; if (!g) return;
      var info = R.G[g.id]; if (!info) return;
      var line = typeof g.line === 'number' ? info.lines[g.line % info.lines.length] : (R.A['ANOM_' + g.line] || {}).line;
      out.push({ slot: s, zone: s === 'A' ? 'A' : s === 'C' ? 'C' : 'D', info: info, line: line });
    });
    return out;
  }
  function wave(h) {
    var w = 64, bw = w / h.length, o = '<svg class="wave" viewBox="0 0 64 20" aria-hidden="true">';
    h.forEach(function (v, i) { var hh = Math.max(1.5, v * 18); o += '<rect x="' + (i * bw + 1).toFixed(1) + '" y="' + (10 - hh / 2).toFixed(1) + '" width="' + (bw - 2).toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="1"/>'; });
    return o + '</svg>';
  }
  function soundInfo(e) { var k = I.SOUNDS[e[1]] || {}; return k[e[2]] || null; }
  function renderPane() {
    var el = $('#pane'); if (!el || !G) return;
    var k = G.tab, o = '';
    if (k === 'tasks') {
      o = '<ul class="tasks">' + D.NIGHTS[0].tasks.map(function (id) {
        var done = !!G.tasks[id];
        return '<li class="' + (done ? 'done' : '') + '"><span class="box" aria-hidden="true">' + (done ? '✓' : '') + '</span>' + esc(t('task_' + id)) + '<span class="sr">' + (done ? ' ✓' : '') + '</span></li>';
      }).join('') + '</ul><p class="muted">' + esc(t('tasksNote')) + '</p><p class="muted">' + esc(t('pinHelp')) + '</p>';
      var rule = chapterOf(G.plan).rule; if (!G.daily) o += '<p class="rule">' + esc(L(rule)) + '</p>';
    } else if (k === 'sounds') {
      o = G.heard.length ? '<ul class="sounds">' + G.heard.map(function (e) {
        var s = soundInfo(e); if (!s) return '';
        return '<li><span class="zt">' + e[0] + '</span>' + wave(s[2]) + '<span><b>' + esc(L(s[0])) + '</b> ' + esc(L(s[1])) + '</span></li>';
      }).join('') + '</ul>' : '<p class="muted">' + esc(t('noSounds')) + '</p>';
      o += '<p class="muted">' + esc(t('soundsNote')) + (AU.audible() ? '' : ' · ' + esc(t('soundOff'))) + '</p>';
    } else if (k === 'talk') {
      var gs = guestsHere();
      o = gs.length ? '<ul class="talk">' + gs.map(function (g) {
        return '<li><span class="zt">' + g.zone + '</span><div><b>' + esc(L(g.info.name)) + '</b><q>' + esc(L(g.line)) + '</q></div></li>';
      }).join('') + '</ul>' : '<p class="muted">' + esc(t('noGuests')) + '</p>';
    } else if (k === 'objects') {
      var z = currentZone(), keys = Object.keys(SC.keysIn(G.svg.outerHTML)).filter(function (x) { return !z || x.charAt(0) === z || (x.indexOf('guest.') === 0 && (x.slice(6) === z)) || (/^L\.\d$/.test(x) && (z === 'A' || z === 'C')); });
      keys.sort();
      var pinned = G.pins.map(function (p) { return p.k; });
      o = '<p class="muted">' + esc(z ? t('zoneName', { z: z }) + ' · ' + L(D.ZONES[z].name) : t('wide')) + ' — ' + esc(t('objectsNote')) + '</p><div class="objs">' +
        keys.map(function (x) { return '<button class="obj" data-obj="' + esc(x) + '" aria-pressed="' + (pinned.indexOf(x) >= 0) + '">' + (pinned.indexOf(x) >= 0 ? '📌 ' : '') + esc(SC.nameOf(x, lang)) + '</button>'; }).join('') + '</div>';
    }
    el.innerHTML = o;
    $$('[data-obj]', el).forEach(function (b) { b.addEventListener('click', function () { if (!G.judged) togglePin(b.getAttribute('data-obj')); }); });
  }
  function checkTasks() {
    if (!G || !G.svg || G.vb.w > 1000) return;
    var v = G.vb, changed = false;
    Object.keys(TASK_KEYS).forEach(function (id) {
      if (G.tasks[id]) return;
      var all = TASK_KEYS[id].every(function (k) {
        var b = bboxOf(k); return b && b.x >= v.x - 4 && b.y >= v.y - 4 && b.x + b.w <= v.x + v.w + 4 && b.y + b.h <= v.y + v.h + 4;
      });
      if (all) { G.tasks[id] = true; changed = true; }
    });
    if (changed && G.tab === 'tasks') renderPane();
  }

  /* ---------- live clock, sounds, play time ---------- */
  function startNightLoops() {
    stopNightLoops();
    secTimer = setInterval(function () {
      if (!G || !G.svg || doc.hidden) return;
      $$('.z-sec', G.svg).forEach(function (g) {
        var a = +g.getAttribute('data-a') + 6 * +g.getAttribute('data-dir');
        g.setAttribute('data-a', a); g.setAttribute('transform', 'rotate(' + a + ' ' + g.getAttribute('data-cx') + ' ' + g.getAttribute('data-cy') + ')');
      });
      $$('.z-cctv', G.svg).forEach(function (tx) {
        var s = (+tx.getAttribute('data-s') + +tx.getAttribute('data-dir') + 60) % 60;
        tx.setAttribute('data-s', s); tx.textContent = tx.getAttribute('data-pre') + R.pad2(s);
      });
    }, 1000);
    var sounds = G.st.sounds;
    function nextSound() {
      if (!G || screen !== 'game') return;
      if (!doc.hidden && !G.judged && !modalStack.length) {
        var e = sounds[G.soundIdx % sounds.length]; G.soundIdx += 1;
        var z = currentZone();
        AU.play(e[1], e[2], !z || z === e[0]);
        caption(e);
        var key = e.join('|');
        if (!G.heard.some(function (h) { return h.join('|') === key; })) { G.heard.push(e); if (G.tab === 'sounds') { G.seenSounds = G.heard.length; renderPane(); } setBadges(); }
      }
      soundTimer = setTimeout(nextSound, 3600 + Math.floor(Math.random() * 1400));
    }
    soundTimer = setTimeout(nextSound, 2600);
  }
  function stopNightLoops() { clearInterval(secTimer); clearTimeout(soundTimer); secTimer = soundTimer = null; }
  var capTimer = null;
  function caption(e) {
    var el = $('#cap'), s = soundInfo(e); if (!el || !s || !save.settings.subtitles) return;
    el.innerHTML = '<span class="zt">' + e[0] + '</span>' + wave(s[2]) + '<span><b>' + esc(L(s[0])) + '</b> ' + esc(L(s[1])) + '</span>';
    el.classList.add('show'); clearTimeout(capTimer); capTimer = setTimeout(function () { el.classList.remove('show'); }, 3000);
  }
  playTimer = setInterval(function () {
    if (doc.hidden || screen !== 'game') return;
    save.playedSeconds += 1;
    if (save.playedSeconds % 15 === 0) persist();
  }, 1000);

  /* ---------- intro / howto / hint / pause ---------- */
  function showIntro() {
    var plan = G.plan, ch = chapterOf(plan), first = !G.daily && plan.night === ch.from;
    var dateStr = plan.date.y + '-' + R.pad2(plan.date.m) + '-' + R.pad2(plan.date.d);
    AU.ui('night');
    var w = openModal(
      '<div class="intro"><p class="kicker">' + esc(t('shiftStart')) + ' · ' + esc(dateStr) + '</p>' +
      '<h2 class="intro-night">' + esc(nightLabel(G.daily ? plan.daily : plan.night, G.daily)) + '</h2>' +
      (G.daily ? '<p>' + esc(t('dailyDesc')) + '</p>' : '<p class="intro-ch">' + esc(t('chapter', { n: ch.n }) + ' · ' + L(ch.name)) + '</p>' + (first ? '<p class="rule">' + esc(L(ch.rule)) + '</p>' : '')) +
      '<p class="muted small">' + esc(t('tapSkip')) + '</p></div>', { cls: 'intro-modal', label: nightLabel(plan.night), onClose: afterIntro, sticky: true });
    w.addEventListener('click', function () { if (modalStack.length && modalStack[modalStack.length - 1].el === w) closeModal(); });
    G.introEl = w;
    if (!first || G.daily) G.introTimer = setTimeout(function () { if (modalStack.length && modalStack[modalStack.length - 1].el === w) closeModal(); }, reduceMotion ? 3000 : 2200);
  }
  function afterIntro() {
    clearTimeout(G.introTimer);
    if (!save.unlocks.howtoSeen) { save.unlocks.howtoSeen = true; persist(); showHowto(); }
    var vp = $('#vp'); if (vp && !modalStack.length) vp.focus();
  }
  function showHowto() {
    openModal('<h2>' + esc(t('guide')) + '</h2><ol class="howto">' + I.S.howto.map(function (x) { return '<li>' + esc(L(x)) + '</li>'; }).join('') + '</ol>' +
      '<p class="muted small">' + esc(t('keys')) + '</p><div class="row end"><button class="btn primary" data-close autofocus>' + esc(t('ok')) + '</button></div>', { label: t('guide') });
  }
  function showHint() {
    var h = R.hintFor(G.plan);
    openModal('<h2>💡 ' + esc(t('hintTitle')) + '</h2>' +
      (h.zone ? '<p><b>' + esc(t('hintZone', { z: h.zone })) + '</b></p><p>' + esc(L(h.text)) + '</p>' : '<p>' + esc(t('hintNone')) + '</p>') +
      '<div class="row end"><button class="btn primary" data-close autofocus>' + esc(t('ok')) + '</button></div>', { cls: 'small', label: t('hint') });
  }
  function showPause() {
    var w = openModal('<h2>' + esc(t('paused')) + '</h2><div class="menu-col">' +
      '<button class="btn primary" data-close autofocus>' + esc(t('resume')) + '</button>' +
      '<button class="btn" data-p="notes">' + esc(t('notes')) + '</button>' +
      '<button class="btn" data-p="codex">' + esc(t('codex')) + '</button>' +
      '<button class="btn" data-p="howto">' + esc(t('guide')) + '</button>' +
      '<button class="btn" data-p="settings">' + esc(t('settings')) + '</button>' +
      '<button class="btn ghost" data-p="title">' + esc(t('toTitle')) + '</button></div>', { cls: 'small', label: t('paused') });
    $$('[data-p]', w).forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-p');
        if (a === 'title') { closeAll(); persist(); showTitle(); return; }
        closeModal(true);
        ({ notes: showNotes, codex: showCodex, howto: showHowto, settings: showSettings })[a]();
      });
    });
  }

  /* ---------- verdict ---------- */
  function askJudge(report) {
    if (!G || G.judged || modalStack.length) return;
    AU.ui('tap');
    confirmBox(t(report ? 'confirmReport' : 'confirmNormal'), t(report ? 'judgeReport' : 'judgeNormal'), function () { judge(report); });
  }

  function judge(report) {
    var run = G.run, plan = G.plan;
    G.judged = true;
    var silent = !AU.audible();
    var res = R.resolve(run, plan, report, G.pins.map(function (p) { return p.k; }), save.codex);
    var st = save.stats;
    st.nights += 1; if (res.correct) st.correct += 1; else st.wrong += 1;
    if (res.correct && silent) st.silentNights += 1;
    if (res.correct && !plan.anomalyId) st.cleanNights += 1;
    if (res.passed && save.passed.indexOf(plan.anomalyId) < 0) save.passed.push(plan.anomalyId);
    if (G.daily) {
      run.marks = run.marks || []; run.marks.push(res.correct ? 1 : 0);
    } else {
      if (res.hint) { run.hints = run.hints || {}; run.hints[plan.night] = true; }
      var p = save.progress;
      p.currentNight = run.night; p.checkpointNight = run.checkpoint; p.completedNights = run.completed.slice();
      p.misses = run.misses; p.streak = run.streak; p.active = false;
      save.score = { base: run.score.base, accuracy: run.score.accuracy, codex: run.score.codex, streak: run.score.streak, total: R.scoreTotal(run.score) };
    }
    checkAchievements(res);
    persist();
    AU.ui(res.correct ? 'right' : 'wrong');
    showResult(res);
  }

  function showResult(res) {
    var plan = G.plan, a = plan.anomalyId && R.A[plan.anomalyId], v = plan.variationId && R.V[plan.variationId];
    // dashed outline on what mattered tonight, and zoom there
    var marks = a ? a.marks : v ? [v.clueMark, v.mark] : [];
    var boxes = []; marks.forEach(function (k) { var b = k && bboxOf(k); if (b && !boxes.some(function (x) { return x.k === k; })) { b.k = k; b.good = res.correct; boxes.push(b); } });
    G.highlight = boxes;
    if (boxes.length) {
      var x0 = Math.min.apply(null, boxes.map(function (b) { return b.x; })), y0 = Math.min.apply(null, boxes.map(function (b) { return b.y; }));
      var x1 = Math.max.apply(null, boxes.map(function (b) { return b.x + b.w; })), y1 = Math.max.apply(null, boxes.map(function (b) { return b.y + b.h; }));
      var w = Math.min(1920, Math.max(720, (x1 - x0) * 2.2, (y1 - y0) * 2.2 * 16 / 9));
      setVB({ x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - w * 9 / 32, w: w }, true);
    }
    drawFx();
    var body = '';
    if (a) {
      body += '<p class="res-kind">' + esc(t('anomalyWas')) + '</p><h3>' + esc(L(a.name)) + '</h3>';
      if (res.correct) body += '<p>' + esc(L(a.what)) + '</p><p class="' + (res.marked ? 'good' : 'muted') + '">' + esc(res.marked ? t('found') : t('notPinned')) + '</p>';
      else body += '<p>' + esc(L(a.what)) + '</p><p class="muted">' + esc(L(a.where)) + '</p>';
    } else if (v) {
      body += '<p class="res-kind">' + esc(t('variationWas')) + '</p><h3>' + esc(L(v.name)) + '</h3><p>' + esc(L(v.desc)) + '</p>';
      body += '<p class="muted">' + esc(res.correct ? t('variationNote') : L(v.where)) + '</p>';
    } else {
      body += '<p>' + esc(t('wasNormal')) + '</p>' + (res.correct ? '' : '<p class="muted">' + esc(t('wasNormal2')) + '</p>');
    }
    if (res.registered.length) {
      body += '<div class="reg"><p class="res-kind">' + esc(t('registered')) + '</p>' + res.registered.map(function (r) {
        var nm = r[0] === 'anomaly' ? L(R.A[r[1]].name) : r[0] === 'normal' ? L(R.V[r[1]].name) : L(R.G[r[1]].name);
        return '<span class="chip ' + r[0] + '">' + esc(t(r[0] === 'anomaly' ? 'kindAnomaly' : r[0] === 'normal' ? 'kindNormal' : 'kindGuest')) + ' · ' + esc(nm) + '</span>';
      }).join('') + '</div>';
    }
    if (!res.correct && !G.daily) body += '<p class="warn">' + esc(G.run.mode === 'purist' ? t('backToPurist') : t('backTo', { n: pad3(res.backTo) })) + '</p>' + (res.hint ? '<p class="muted">' + esc(t('hintReady')) + '</p>' : '');
    if (res.correct && !G.daily && plan.night < 30) body += '<p class="story">“' + esc(L(D.STORY[plan.night - 1])) + '”</p>';
    var stats = '<div class="res-stats"><span>' + esc(t('score')) + ' <b>' + fmt(res.score) + '</b></span>' + (G.run.streak >= 2 ? '<span>' + esc(t('streak', { n: G.run.streak })) + '</span>' : '') + '<span>' + esc(t('codex')) + ' <b>' + save.codex.anomalies.length + '/72</b></span></div>';
    var nextLabel = res.finished ? t('ok') : res.correct || G.daily ? t('next') : t('retry');
    var w = openModal(
      '<div class="res-head ' + (res.correct ? 'ok' : 'ng') + '"><span class="res-ic" aria-hidden="true">' + (res.correct ? '✓' : '✗') + '</span><h2>' + esc(res.correct ? t('correct') : t('wrong')) + '</h2></div>' +
      body + stats +
      '<div class="row end"><button class="btn ghost" data-r="title">' + esc(t('toTitle')) + '</button><button class="btn primary" data-r="next" autofocus>' + esc(nextLabel) + '</button></div>',
      { cls: 'sheet', label: res.correct ? t('correct') : t('wrong'), sticky: true });
    $('#hud-score') && ($('#hud-score').textContent = fmt(res.score));
    $('[data-r="title"]', w).addEventListener('click', function () { closeAll(); showTitle(); });
    $('[data-r="next"]', w).addEventListener('click', function () { closeAll(); afterResult(res); });
  }

  function afterResult(res) {
    G.highlight = null;
    if (G.daily) { if (res.finished) finishDaily(); else startNight(); return; }
    if (res.finished) { finishRun(); return; }
    if (res.correct && GATE.shouldShowGate(G.plan.contentId, save)) {
      save.gateShown = true; save.trial.endedAtContentId = G.plan.contentId; persist();
      showGate(); return;
    }
    startNight();
  }

  /* ---------- achievements ---------- */
  function give(id) {
    var u = save.unlocks.achievements; if (u.indexOf(id) >= 0) return;
    u.push(id); AU.ui('ach');
    var a = D.ACHIEVEMENTS.filter(function (x) { return x.id === id; })[0];
    setTimeout(function () { toast('🏆 ' + t('achUnlocked', { x: L(a.name) }), 3200); }, 600);
  }
  function checkAchievements(res) {
    var n = save.codex.anomalies.length;
    if (n >= 24) give('ACH_G05_CODEX_24');
    if (n >= 48) give('ACH_G05_CODEX_48');
    if (n >= 72) give('ACH_G05_CODEX_72');
    if (save.stats.silentNights >= 10) give('ACH_G05_SILENT');
    if (!res || G.daily) return;
    if (res.correct) {
      if (res.night === 1) give('ACH_G05_FIRST_NIGHT');
      if (res.night === 6) give('ACH_G05_CH1');
      if (res.night === 18) give('ACH_G05_CH3');
      if (res.night === 30) { give('ACH_G05_CLEAR'); if (G.run.mode === 'purist') give('ACH_G05_PURIST'); }
    }
    if (G.run.cleanRun >= 10) give('ACH_G05_NO_MISS_10');
  }

  /* ---------- endings ---------- */
  function finishRun() {
    var run = G.run, count = save.codex.anomalies.length, u = save.unlocks;
    var hadB = u.endings.indexOf('B') >= 0;
    var e = R.ending(count, hadB, G.knocks), gr = R.grade(run.misses, count), score = R.scoreTotal(run.score);
    if (u.endings.indexOf(e) < 0) u.endings.push(e);
    if (e === 'B') give('ACH_G05_ENDING_B');
    if (e === 'C') give('ACH_G05_ENDING_C');
    var st = save.stats; st.clears += 1; st.lastGrade = gr;
    if (score > st.bestScore) st.bestScore = score;
    if (!st.bestGrade || 'SABC'.indexOf(gr) < 'SABC'.indexOf(st.bestGrade)) st.bestGrade = gr;
    u.cleared = true;
    var showHintC = e === 'B' && !u.endingHintShown; if (showHintC) u.endingHintShown = true;
    save.progress.run = null; save.progress.active = false; save.progress.currentNight = 1; save.progress.checkpointNight = 1;
    persist();
    showEnding(e, { grade: gr, score: score, misses: run.misses, count: count, hintC: showHintC });
  }
  function showEnding(e, info) {
    screen = 'ending'; stopNightLoops(); AU.stopMusic(); AU.ui('ending');
    var E = D.ENDINGS[e];
    app.innerHTML = '<main class="ending ending-' + e + '"><div class="ending-art" aria-hidden="true">' + storeArt(30) + '</div><div class="ending-inner">' +
      '<p class="kicker">' + esc(t('endingTitle', { x: e, n: L(E.name) })) + '</p>' +
      '<div class="ending-lines">' + E.lines.map(function (l, i) { return '<p style="--d:' + (reduceMotion ? 0 : i * 1.6) + 's">' + esc(L(l)) + '</p>'; }).join('') + '</div>' +
      '<div class="ending-sum" style="--d:' + (reduceMotion ? 0 : 6.6) + 's">' +
        '<div class="grade">' + esc(t('grade')) + ' <b>' + info.grade + '</b></div>' +
        '<div class="res-stats"><span>' + esc(t('score')) + ' <b>' + fmt(info.score) + '</b></span><span>' + esc(t('misses')) + ' <b>' + info.misses + '</b></span><span>' + esc(t('codex')) + ' <b>' + info.count + '/72</b></span><span>' + esc(t('best')) + ' <b>' + fmt(save.stats.bestScore) + '</b></span></div>' +
        (info.hintC ? '<p class="secret">' + esc(t('hintC')) + '</p>' : '') +
        (e === 'A' && info.count < 72 ? '<p class="muted">' + esc(t('endingHint')) + '</p>' : '') +
        '<p class="muted small">' + esc(t('credits')) + '</p>' +
        '<div class="row center"><button class="btn" data-e="codex">' + esc(t('codex')) + '</button><button class="btn primary" data-e="title">' + esc(t('toTitle')) + '</button></div>' +
      '</div></div></main>';
    $('[data-e="codex"]', app).addEventListener('click', showCodex);
    $('[data-e="title"]', app).addEventListener('click', showTitle);
    setTimeout(function () { var b = $('[data-e="title"]', app); if (b) b.focus(); }, reduceMotion ? 50 : 6800);
  }

  /* ---------- daily ---------- */
  function finishDaily() {
    var run = save.daily.current;
    save.daily.records[run.date] = { done: true, score: R.scoreTotal(run.score), misses: run.misses, marks: run.marks || [] };
    save.daily.current = null;
    // keep only the latest 60 days
    var keys = Object.keys(save.daily.records).sort(); while (keys.length > 60) delete save.daily.records[keys.shift()];
    persist();
    showTitle(); showDailySummary(run.date);
  }
  function showDailySummary(date) {
    var r = save.daily.records[date]; if (!r) return;
    var row = r.marks.map(function (m) { return m ? '🟩' : '🟥'; }).join('');
    var text = t('title') + ' · ' + t('daily') + ' ' + date + '\n' + row + '\n' + t('score') + ' ' + fmt(r.score);
    var w = openModal('<h2>' + esc(t('dailyResult')) + '</h2><p class="kicker">' + esc(date) + '</p><p class="daily-row" aria-label="' + r.marks.filter(Boolean).length + '/10">' + row + '</p>' +
      '<div class="res-stats"><span>' + esc(t('score')) + ' <b>' + fmt(r.score) + '</b></span><span>' + esc(t('misses')) + ' <b>' + r.misses + '</b></span></div>' +
      '<div class="row end"><button class="btn" data-copy>' + esc(t('dailyCode')) + '</button><button class="btn primary" data-close autofocus>' + esc(t('close')) + '</button></div>', { cls: 'small', label: t('dailyResult') });
    $('[data-copy]', w).addEventListener('click', function () {
      try { root.navigator.clipboard.writeText(text).then(function () { toast(t('copied')); }, function () { toast(text, 5000); }); } catch (e) { toast(text, 5000); }
    });
  }

  /* ---------- trial end & store ---------- */
  function unlockButtons(w, after) {
    $('[data-buy]', w).addEventListener('click', function () {
      ENT.requestUnlock().then(function (r) {
        if (r.ok) { save.trial.mode = 'full'; persist(); toast(t('unlockedMsg')); closeAll(); after(); }
        else toast(t('storeUnavailable'), 6000);
      });
    });
    $('[data-restore]', w).addEventListener('click', function () {
      ENT.refresh().then(function (ok) {
        if (ok) { save.trial.mode = 'full'; persist(); toast(t('unlockedMsg')); closeAll(); after(); }
        else toast(t('restoreNone'));
      }, function () { toast(t('restoreNone')); });
    });
  }
  function showGate() {
    stopNightLoops();
    var w = openModal('<div class="gate"><div class="gate-art" aria-hidden="true"><svg viewBox="-120 -330 240 340">' + SC.zeroSvg(1, 'q') + '</svg></div>' +
      '<h2>' + esc(t('gateTitle')) + '</h2><p>' + esc(t('gateBody')) + '</p>' +
      '<div class="menu-col"><button class="btn primary" data-buy autofocus>' + esc(t('unlockBtn', { p: fmt(ENT.price()) })) + '</button>' +
      '<button class="btn" data-restore>' + esc(t('restore')) + '</button>' +
      '<button class="btn ghost" data-codex>' + esc(t('codex')) + '</button>' +
      '<button class="btn ghost" data-later>' + esc(t('later')) + '</button></div></div>', { label: t('gateTitle'), sticky: true });
    unlockButtons(w, startNight);
    $('[data-codex]', w).addEventListener('click', showCodex);
    $('[data-later]', w).addEventListener('click', function () { closeAll(); showTitle(); });
  }
  function showStore() {
    var w = openModal('<h2>' + esc(t('storeTitle')) + '</h2><p>' + esc(t('storeBody')) + '</p>' +
      '<div class="menu-col"><button class="btn primary" data-buy autofocus>' + esc(t('unlockBtn', { p: fmt(ENT.price()) })) + '</button>' +
      '<button class="btn" data-restore>' + esc(t('restore')) + '</button><button class="btn ghost" data-close>' + esc(t('back')) + '</button></div>', { label: t('storeTitle'), onClose: function () { if (screen !== 'title') showTitle(); } });
    unlockButtons(w, function () { if (G && (G.daily || save.progress.run)) startNight(); else showTitle(); });
  }

  /* ---------- notes ---------- */
  function reachedNight() {
    var m = save.progress.currentNight || 1;
    (save.progress.completedNights || []).forEach(function (n) { m = Math.max(m, n + 1); });
    return save.unlocks.cleared ? 30 : Math.min(30, m);
  }
  function showNotes() {
    var reach = reachedNight(), done = (save.progress.completedNights || []).slice().sort(function (a, b) { return a - b; });
    if (save.unlocks.cleared) { done = []; for (var i = 1; i <= 30; i++) done.push(i); }
    var w = openModal('<h2>' + esc(t('notes')) + '</h2>' +
      '<h3>' + esc(t('facts')) + '</h3><ul class="facts">' + D.FACTS.filter(function (f) { return f.n <= reach; }).map(function (f) { return '<li>' + esc(L(f.t)) + '</li>'; }).join('') + '</ul>' +
      '<h3>' + esc(t('memos')) + '</h3><form class="memo-form"><input id="memo-in" maxlength="60" placeholder="' + esc(t('memoPh')) + '" aria-label="' + esc(t('memos')) + '"><button class="btn small primary">' + esc(t('add')) + '</button></form><ul class="memos" id="memos"></ul>' +
      (done.length ? '<h3>' + esc(t('story')) + '</h3><ol class="story-log">' + done.map(function (n) { return '<li value="' + n + '"><span class="muted">' + pad3(n) + '</span> ' + esc(L(D.STORY[n - 1])) + '</li>'; }).join('') + '</ol>' : '') +
      '<div class="row end"><button class="btn primary" data-close>' + esc(t('close')) + '</button></div>', { cls: 'wide', label: t('notes') });
    function drawMemos() {
      $('#memos', w).innerHTML = save.notes.map(function (n, i) { return '<li><span class="muted">' + pad3(n.night || 1) + '</span> ' + esc(n.text) + ' <button class="link" data-del="' + i + '" aria-label="' + esc(t('del')) + '">×</button></li>'; }).join('');
      $$('[data-del]', w).forEach(function (b) { b.addEventListener('click', function () { save.notes.splice(+b.getAttribute('data-del'), 1); persist(); drawMemos(); }); });
    }
    drawMemos();
    $('.memo-form', w).addEventListener('submit', function (e) {
      e.preventDefault(); var inp = $('#memo-in', w), v = inp.value.trim().slice(0, 60); if (!v) return;
      save.notes.unshift({ night: G && G.plan ? G.plan.night : reach, text: v, pinned: false }); if (save.notes.length > 40) save.notes.pop();
      inp.value = ''; persist(); drawMemos();
    });
  }

  /* ---------- codex ---------- */
  function showCodex() {
    var w = openModal('<h2>' + esc(t('codex')) + '</h2><p class="muted small">' + esc(t('codexHelp')) + '</p>' +
      '<div class="tabs" role="tablist">' +
        '<button class="tab" role="tab" data-ct="anomalies" aria-selected="true">' + esc(t('anomalies')) + ' ' + save.codex.anomalies.length + '/72</button>' +
        '<button class="tab" role="tab" data-ct="normals" aria-selected="false">' + esc(t('normals')) + ' ' + save.codex.normals.length + '/24</button>' +
        '<button class="tab" role="tab" data-ct="guests" aria-selected="false">' + esc(t('guests')) + ' ' + save.codex.guests.length + '/12</button>' +
      '</div><div class="codex-body" id="cx"></div><div class="row end"><button class="btn primary" data-close>' + esc(t('close')) + '</button></div>', { cls: 'wide', label: t('codex') });
    function draw(k) {
      $$('[data-ct]', w).forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-ct') === k)); });
      var o = '';
      if (k === 'anomalies') {
        Object.keys(D.CATS).forEach(function (c) {
          var list = D.ANOMALIES.filter(function (a) { return a.cat === c; }), got = list.filter(function (a) { return save.codex.anomalies.indexOf(a.id) >= 0; }).length;
          o += '<h3>' + esc(L(D.CATS[c])) + ' <span class="muted">' + got + '/8</span></h3><div class="cards">';
          list.forEach(function (a) {
            var has = save.codex.anomalies.indexOf(a.id) >= 0;
            o += has ? '<div class="card"><span class="zt">' + a.zone + '</span><b>' + esc(L(a.name)) + '</b><p>' + esc(L(a.what)) + '</p></div>'
              : '<div class="card locked"><span class="zt">?</span><b>???</b><p class="muted">' + esc(t('chapter', { n: a.ch })) + ' · ' + esc(t('locked')) + '</p></div>';
          });
          o += '</div>';
        });
      } else if (k === 'normals') {
        o += '<div class="cards">' + D.VARIATIONS.map(function (v) {
          var has = save.codex.normals.indexOf(v.id) >= 0;
          return has ? '<div class="card normal"><b>' + esc(L(v.name)) + '</b><p>' + esc(L(v.desc)) + '</p></div>' : '<div class="card locked"><b>???</b><p class="muted">' + esc(t('chapter', { n: v.ch })) + ' · ' + esc(t('locked')) + '</p></div>';
        }).join('') + '</div>';
      } else {
        o += '<div class="cards">' + D.GUESTS.map(function (g) {
          var has = save.codex.guests.indexOf(g.id) >= 0;
          return has ? '<div class="card guest"><div class="g-ava" aria-hidden="true"><svg viewBox="-70 -320 140 330">' + SC.guestSvg({ id: g.id, pose: 'front', expr: 1, line: 0 }) + '</svg></div><div><b>' + esc(L(g.name)) + '</b><p>' + esc(L(g.habit)) + '</p></div></div>'
            : '<div class="card locked"><b>???</b><p class="muted">' + esc(t('chapter', { n: g.ch })) + ' · ' + esc(t('locked')) + '</p></div>';
        }).join('') + '</div>';
      }
      $('#cx', w).innerHTML = o;
    }
    $$('[data-ct]', w).forEach(function (b) { b.addEventListener('click', function () { draw(b.getAttribute('data-ct')); }); });
    draw('anomalies');
  }

  function showAchievements() {
    var u = save.unlocks.achievements;
    openModal('<h2>' + esc(t('achievements')) + ' <span class="muted">' + u.length + '/12</span></h2><ul class="ach">' + D.ACHIEVEMENTS.map(function (a) {
      var has = u.indexOf(a.id) >= 0, hide = a.hidden && !has;
      return '<li class="' + (has ? 'done' : '') + '"><span class="trophy" aria-hidden="true">' + (has ? '🏆' : '·') + '</span><div><b>' + esc(hide ? t('hiddenAch') : L(a.name)) + '</b><p class="muted">' + esc(hide ? '???' : L(a.desc)) + '</p></div><span class="sr">' + (has ? '✓' : '') + '</span></li>';
    }).join('') + '</ul><div class="row end"><button class="btn primary" data-close autofocus>' + esc(t('close')) + '</button></div>', { label: t('achievements') });
  }

  /* ---------- settings ---------- */
  function showSettings() {
    var s = save.settings;
    function seg(name, opts, cur) {
      return '<div class="seg" role="radiogroup" aria-label="' + esc(name) + '">' + opts.map(function (o) { return '<button role="radio" data-set="' + esc(name) + '" data-val="' + esc(o[0]) + '" aria-checked="' + (String(o[0]) === String(cur)) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
    }
    function sw(key, label) { return '<label class="switch"><input type="checkbox" data-sw="' + key + '"' + (s[key] ? ' checked' : '') + '><span>' + esc(label) + '</span></label>'; }
    var edLabel = ENT.isDemoBuild() ? (ENT.isFullUnlocked() ? t('edUnlocked') : t('edDemo')) : t('edFull');
    var w = openModal('<h2>' + esc(t('settings')) + '</h2><div class="settings">' +
      '<div class="set"><span>' + esc(t('language')) + '</span>' + seg('locale', I.LANGS, I.LANGS[lang][0]) + '</div>' +
      '<div class="set"><span>' + esc(t('textSize')) + '</span>' + seg('textScale', [[1, '100%'], [1.25, '125%'], [1.5, '150%']], s.textScale) + '</div>' +
      '<div class="set"><span>' + esc(t('palette')) + '</span>' + seg('colorPalette', [['default', t('palDefault')], ['red-green', t('palRG')], ['blue-yellow', t('palBY')]], s.colorPalette) + '</div>' +
      '<div class="set">' + sw('contrast', t('contrast')) + '</div>' +
      '<div class="set"><label class="switch"><input type="checkbox" data-sw="reduceMotion"' + (reduceMotion ? ' checked' : '') + '><span>' + esc(t('motion')) + '</span></label></div>' +
      '<div class="set"><label for="vol">' + esc(t('volume')) + '</label><input id="vol" type="range" min="0" max="1" step="0.05" value="' + s.masterVolume + '"></div>' +
      '<div class="set">' + sw('sfx', t('sfx')) + sw('music', t('music')) + '</div>' +
      '<div class="set">' + sw('subtitles', t('subtitles')) + '</div>' +
      '<div class="set"><span>' + esc(t('subtitleSize')) + '</span>' + seg('subtitleScale', [[1, '100%'], [1.25, '125%'], [1.5, '150%']], s.subtitleScale) + '</div>' +
      '<h3>' + esc(t('data')) + '</h3><p class="muted small">' + esc(t('saveStatus', { s: St.persistent ? t('stLocal') : t('stMemory') })) + ' · ' + esc(t('playTime', { t: fmtTime(save.playedSeconds) })) + ' · ' + esc(t('edition')) + ': ' + esc(edLabel) + '</p>' +
      '<div class="row wrap"><button class="btn small" data-d="export">' + esc(t('exportSave')) + '</button><button class="btn small" data-d="import">' + esc(t('importSave')) + '</button>' +
      (ENT.isDemoBuild() ? '<button class="btn small" data-d="restore">' + esc(t('restore')) + '</button>' : '') +
      '<button class="btn small ghost" data-d="reset">' + esc(t('resetProgress')) + '</button><button class="btn small danger" data-d="wipe">' + esc(t('wipe')) + '</button></div>' +
      '<textarea id="save-txt" class="save-txt" rows="4" hidden aria-label="' + esc(t('data')) + '"></textarea>' +
      '<p class="muted small">' + esc(t('keys')) + '</p>' +
      '</div><div class="row end"><button class="btn primary" data-close>' + esc(t('close')) + '</button></div>', { cls: 'wide', label: t('settings'), onClose: function () { rerender(); } });
    $$('[data-set]', w).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-set'), v = b.getAttribute('data-val');
        s[k] = (k === 'textScale' || k === 'subtitleScale') ? +v : v;
        $$('[data-set="' + k + '"]', w).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
        applySettings(); persist();
        if (k === 'locale') { closeModal(true); rerender(); showSettings(); }
      });
    });
    $$('[data-sw]', w).forEach(function (c) { c.addEventListener('change', function () { s[c.getAttribute('data-sw')] = c.checked; applySettings(); persist(); if (c.getAttribute('data-sw') === 'music' && c.checked && G && screen === 'game') AU.music(G.plan.chapter); }); });
    $('#vol', w).addEventListener('input', function (e) { s.masterVolume = +e.target.value; applySettings(); });
    $('#vol', w).addEventListener('change', function () { persist(); AU.ui('tap'); });
    var ta = $('#save-txt', w);
    $$('[data-d]', w).forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-d');
        if (a === 'export') { persist(); ta.hidden = false; ta.value = St.exportText(); ta.select(); try { root.navigator.clipboard.writeText(ta.value).then(function () { toast(t('copied')); }); } catch (e) { } }
        else if (a === 'import') {
          if (ta.hidden || !ta.value.trim()) { ta.hidden = false; ta.value = ''; ta.placeholder = t('importPh'); ta.focus(); return; }
          try { save = St.importText(ta.value); applySettings(); toast(t('importOk')); closeAll(); showTitle(); } catch (e) { toast(t('importBad')); }
        }
        else if (a === 'restore') ENT.refresh().then(function (ok) { toast(ok ? t('unlockedMsg') : t('restoreNone')); if (ok) { save.trial.mode = 'full'; persist(); } });
        else if (a === 'reset') confirmBox(t('resetConfirm'), t('resetProgress'), function () { save = St.reset(true); closeAll(); showTitle(); }, true);
        else if (a === 'wipe') confirmBox(t('wipeConfirm'), t('wipe'), function () { save = St.wipe(); applySettings(); closeAll(); showTitle(); }, true);
      });
    });
  }

  function rerender() {
    if (screen === 'title') showTitle();
    else if (screen === 'game' && G) {
      // redraw the store in the new language, keeping view, pins, tasks and sounds heard
      var keep = { vb: G.vb, pins: G.pins, tasks: G.tasks, heard: G.heard, tab: G.tab };
      renderGame(); G.vb = keep.vb; G.pins = keep.pins; G.tasks = keep.tasks; G.heard = keep.heard; applyVB(); renderPins(); setTab(keep.tab);
    }
  }

  /* ---------- keyboard ---------- */
  doc.addEventListener('keydown', function (e) {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { if (e.key === 'Escape') e.target.blur(); return; }
    if (modalStack.length) {
      var top = modalStack[modalStack.length - 1];
      if (e.key === 'Escape' && (!top.sticky || (G && top.el === G.introEl))) { e.preventDefault(); closeModal(); }
      else if ((e.key === 'Enter' || e.key === ' ') && G && top.el === G.introEl) { e.preventDefault(); closeModal(); }
      else if (e.key === 'Tab') { // keep focus inside the dialog
        var f = $$('button:not([disabled]), [href], input, select, textarea', top.el); if (!f.length) return;
        if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
      return;
    }
    if (screen !== 'game' || !G || G.judged) return;
    var k = e.key, step = G.vb.w * 0.12;
    if (k === 'Escape') { e.preventDefault(); showPause(); }
    else if (k >= '1' && k <= '4') goZone('ABCD'.charAt(+k - 1));
    else if (k === '0') goZone('W');
    else if (k === '+' || k === '=') zoomBy(1.5);
    else if (k === '-' || k === '_') zoomBy(1 / 1.5);
    else if (k === 'ArrowLeft' && doc.activeElement === $('#vp')) { e.preventDefault(); setVB({ x: G.vb.x - step, y: G.vb.y, w: G.vb.w }); }
    else if (k === 'ArrowRight' && doc.activeElement === $('#vp')) { e.preventDefault(); setVB({ x: G.vb.x + step, y: G.vb.y, w: G.vb.w }); }
    else if (k === 'ArrowUp' && doc.activeElement === $('#vp')) { e.preventDefault(); setVB({ x: G.vb.x, y: G.vb.y - step, w: G.vb.w }); }
    else if (k === 'ArrowDown' && doc.activeElement === $('#vp')) { e.preventDefault(); setVB({ x: G.vb.x, y: G.vb.y + step, w: G.vb.w }); }
    else if (k === 'n' || k === 'N') askJudge(false);
    else if (k === 'r' || k === 'R') askJudge(true);
    else if (k === 't' || k === 'T') setTab('tasks');
    else if (k === 'j' || k === 'J') showNotes();
    else if (k === 'c' || k === 'C') showCodex();
  });

  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) { persist(); AU.suspend(); } else AU.resume();
  });
  root.addEventListener('pagehide', persist);

  /* ---------- boot ---------- */
  applySettings();
  ENT.init().then(function () { if (screen === 'title') showTitle(); });
  ENT.onChange(function () { if (screen === 'title') showTitle(); });
  showTitle();
  var stt = St.status();
  if (stt === 'recovered') toast(t('recovered'), 5000);
  if (stt === 'corrupt') toast(t('corrupt'), 5000);

  // no service worker on localhost (development) unless ?sw=1, so edits are never hidden behind the cache;
  // none inside a host page's frame either (itch.io), where the host serves and caches the files
  var devHost = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(root.location.hostname) && !/[?&]sw=1/.test(root.location.search);
  var framed = false; try { framed = root.self !== root.top; } catch (e) { framed = true; }
  if ('serviceWorker' in root.navigator && /^https?:$/.test(root.location.protocol) && !devHost && !framed) {
    root.addEventListener('load', function () {
      root.navigator.serviceWorker.register('sw.js').then(function (reg) {
        reg.addEventListener('updatefound', function () {
          var nw = reg.installing; if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed') toast(root.navigator.serviceWorker.controller ? t('updateReady') : t('offlineReady'), 4000);
          });
        });
      }).catch(function () { });
    });
  }

  root.ZM_APP = { state: function () { return { G: G, save: save, screen: screen }; }, startNight: startNight, judge: judge, togglePin: togglePin, goZone: goZone, showTitle: showTitle };
})(typeof globalThis !== 'undefined' ? globalThis : this);
