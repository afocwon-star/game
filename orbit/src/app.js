/* NEXI'S MARBLE ORBIT — the app: title, zones, stages, the build-and-run screen, results, the trial gate, the store,
 * sandbox, weekly challenges, the stage editor, settings, records, achievements and how to play.
 * Physics lives in sim.js, rules in game.js, saving in store.js, unlocking in entitlement.js; this file wires them to the screen. */
(function (root) {
  'use strict';
  var D = root.ORB_DATA, S = root.ORB_SIM, ST = root.ORB_STAGES, I = root.ORB_I18N, St = root.ORB_STORE;
  var ENT = root.ORB_ENT, GATE = root.ORB_GATE, G = root.ORB_GAME, A = root.ORB_ART, AU = root.ORB_AUDIO;
  var doc = root.document, html = doc.documentElement;

  /* ---------- helpers ---------- */
  function t(k, v) { return I.t(k, v); }
  function L(a) { return I.L(a); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, el) { return (el || doc).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function on(sel, ev, fn, el) { $$(sel, el).forEach(function (x) { x.addEventListener(ev, function (e) { fn(e, x); }); }); }
  function fmtTime(sec) { var h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60; return (h ? h + 'h ' : '') + m + 'm'; }
  function won(n) { return '₩' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function secs(ms) { return (ms / 1000).toFixed(1); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function gl(name) { return A.glyph(name); }
  function copyPl(pl) { return pl.map(function (p) { return { d: p.d, x: p.x, y: p.y, r: p.r, p: p.p }; }); }
  function stageName(s) { return s.name ? L(s.name) : (s.custom ? t('untitled') : s.id); }
  var app = $('#app'), reduceMotion = false, screen = 'title';

  /* ---------- save ---------- */
  var save = St.load({ known: G.KNOWN, contentVersion: D.CONTENT_VERSION });
  function persist() { St.save(); }
  var persistT = null;
  function persistSoon() { clearTimeout(persistT); persistT = setTimeout(persist, 400); }
  function full() { return ENT.isFullUnlocked(); }
  function achOpts() { return { full: full() }; }
  function applySettings() {
    var s = save.settings;
    I.set(s.locale || I.detect());
    reduceMotion = s.reduceMotion == null ? !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) : !!s.reduceMotion;
    html.classList.toggle('reduce-motion', reduceMotion);
    html.style.setProperty('--scale', s.textScale || 1);
    AU.set({ master: s.volume, sfx: s.sfx, music: s.music });
    doc.title = t('title') + (I.get() === 'en' ? '' : ' — Nexi’s Marble Orbit');
  }

  /* ---------- music ---------- */
  var musicWant = null, audioReady = false;
  function playMusic(name) { musicWant = name; if (save.settings.music && audioReady) AU.music(name); else if (!save.settings.music) AU.stopMusic(); }
  function firstGesture() { if (audioReady) return; audioReady = true; AU.unlock(); if (musicWant) playMusic(musicWant); }
  doc.addEventListener('pointerdown', firstGesture, true);
  doc.addEventListener('keydown', firstGesture, true);

  /* ---------- toast, modal ---------- */
  var toastQ = [], toastBusy = false;
  function toast(msg, ms) { toastQ.push([msg, ms || 2600]); if (!toastBusy) nextToast(); }
  function nextToast() {
    var it = toastQ.shift(), el = $('#toast');
    if (!it) { toastBusy = false; return; }
    toastBusy = true; el.textContent = it[0]; el.classList.add('show');
    setTimeout(function () { el.classList.remove('show'); setTimeout(nextToast, 260); }, it[1]);
  }
  var modalStack = [];
  function openModal(inner, o) {
    o = o || {};
    var wrap = doc.createElement('div');
    wrap.className = 'modal ' + (o.cls || '');
    wrap.innerHTML = '<div class="modal-card" role="dialog" aria-modal="true" aria-label="' + esc(o.label || '') + '" tabindex="-1">' + inner + '</div>';
    $('#modal-root').appendChild(wrap);
    var m = { el: wrap, onClose: o.onClose, prev: doc.activeElement, sticky: !!o.sticky };
    modalStack.push(m);
    if (!o.sticky) wrap.addEventListener('click', function (e) { if (e.target === wrap) closeModal(); });
    on('[data-close]', 'click', function () { closeModal(); }, wrap);
    setTimeout(function () { var f = $('[autofocus]', wrap) || $('button, [href], input, select, textarea', wrap) || $('.modal-card', wrap); if (f) f.focus(); }, 30);
    return wrap;
  }
  function closeModal(silent) {
    var m = modalStack.pop(); if (!m) return;
    m.el.remove();
    if (m.prev && m.prev.focus && doc.body.contains(m.prev)) { try { m.prev.focus({ preventScroll: true }); } catch (e) { } }
    if (m.onClose && !silent) m.onClose();
  }
  function closeAll() { while (modalStack.length) closeModal(true); }
  function confirmBox(msg, okLabel, onOk, o) {
    o = o || {};
    var w = openModal('<p class="confirm-msg">' + esc(msg) + '</p><div class="row end"><button class="btn ghost" data-no>' + esc(t('cancel')) + '</button><button class="btn ' + (o.danger ? 'danger' : 'primary') + '" data-ok autofocus>' + esc(okLabel || t('ok')) + '</button></div>', { cls: 'small', label: msg });
    $('[data-ok]', w).addEventListener('click', function () { closeModal(true); onOk(); });
    $('[data-no]', w).addEventListener('click', function () { closeModal(true); });
  }
  function head(title, o) {
    o = o || {};
    return '<header class="topbar"><button class="icon-btn" data-back aria-label="' + esc(t('back')) + '">' + gl('back') + '</button><h1 class="grow">' + esc(title) + '</h1>' +
      (o.extra || '') + '<button class="icon-btn" data-settings aria-label="' + esc(t('settings')) + '">' + gl('gear') + '</button></header>';
  }
  function wireHead(back) {
    on('[data-back]', 'click', function () { AU.sfx('tap'); back(); });
    on('[data-settings]', 'click', function () { AU.sfx('tap'); showSettings(); });
  }
  function copyText(txt) {
    function fallback() {
      var ta = doc.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      doc.body.appendChild(ta); ta.select(); var ok = false; try { ok = doc.execCommand('copy'); } catch (e) { } ta.remove();
      toast(ok ? t('copied') : t('copyFail'));
    }
    if (root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(txt).then(function () { toast(t('copied')); }, fallback);
    else fallback();
  }

  /* ---------- achievements ---------- */
  function announce(list) {
    (list || []).forEach(function (a) {
      var id = a.id || a, pend = a.pending;
      AU.sfx('ach');
      toast(t('achGot') + ' · ' + L(I.ACH[id].name) + (pend ? '\n' + t('pendingAch', { n: 1 }) : ''), 3200);
    });
  }

  /* ---------- thumbnails ---------- */
  function thumb(canvas, st, pl, frames) {
    var dpr = Math.min(2, root.devicePixelRatio || 1), w = canvas.clientWidth || 192, h = Math.round(w * 9 / 16);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var c = canvas.getContext('2d'), k = canvas.width / S.W;
    c.setTransform(k, 0, 0, k, 0, 0);
    A.stage(c, st, pl || [], { grid: false });
    if (frames) A.trail(c, frames, null, 1);
  }
  function drawThumbs(el) {
    $$('canvas[data-thumb]', el).forEach(function (cv) {
      var id = cv.dataset.thumb, st = thumbStages[id];
      if (st) thumb(cv, st.stage, st.pl, st.frames);
    });
  }
  var thumbStages = {};

  /* ---------- title ---------- */
  function showTitle() {
    screen = 'title'; stopPlay(); closeAll(); playMusic('title');
    var last = save.progress.lastStage, lastOk = last && G.stageOpen(save, last, full());
    var extras = GATE.extras();
    var demoNote = ENT.isDemoBuild() && !full() && ST.STAGES.some(function (s) { var r = G.rec(save, s.id); return r && r.s1 && D.ENTITLEMENTS.freeContent.indexOf(D.stageCid(s.id)) < 0; });
    var pend = save.trial.pendingAchievements.length;
    app.innerHTML = '<div class="screen title-screen"><div class="title-wrap">' +
      '<div class="title-art">' + A.logo() + A.nexi('idle') + '</div>' +
      '<h1 class="game-title">' + esc(t('title')) + '</h1><p class="muted">' + esc(t('titleSub')) + '</p>' +
      '<div class="menu-col">' +
      (lastOk ? '<button class="btn primary big" data-cont>' + gl('play') + esc(t('cont')) + ' <small>' + esc(last) + '</small></button><button class="btn big" data-play>' + gl('orbit') + esc(t('chooseZone')) + '</button>'
        : '<button class="btn primary big" data-play>' + gl('play') + esc(t('play')) + '</button>') +
      (extras ? '<div class="menu-3"><button class="btn col" data-sandbox>' + gl('sandbox') + esc(t('sandbox')) + '</button><button class="btn col" data-challenge>' + gl('flag') + esc(t('challenge')) + '</button><button class="btn col" data-editor>' + gl('edit') + esc(t('editor')) + '</button></div>' : '') +
      '</div>' +
      '<div class="row center wrap"><button class="btn ghost small" data-how>' + gl('help') + esc(t('guide')) + '</button><button class="btn ghost small" data-ach>' + gl('trophy') + esc(t('achievements')) + '</button>' +
      '<button class="btn ghost small" data-rec>' + gl('star') + esc(t('records')) + '</button><button class="btn ghost small" data-settings>' + gl('gear') + esc(t('settings')) + '</button></div>' +
      '<p class="muted small center foot">' + esc(t('starsN', { n: G.totalStars(save), m: ST.STAGES.length * 3 })) + ' · ' + esc(t('playTime', { t: fmtTime(save.playedSeconds || 0) })) + ' · ' +
      esc(ENT.isDemoBuild() && !full() ? t('edDemo') : t('edFull')) + ' · v' + esc(D.CONTENT_VERSION) + '</p>' +
      (pend && !full() ? '<p class="muted small center">' + esc(t('pendingAch', { n: pend })) + '</p>' : '') +
      (demoNote ? '<p class="muted small center">' + esc(t('demoHasFull')) + '</p>' : '') +
      '</div></div>';
    on('[data-play]', 'click', function () { AU.sfx('tap'); showZones(); });
    on('[data-cont]', 'click', function () { AU.sfx('tap'); startStage(ST.BY_ID[last]); });
    on('[data-sandbox]', 'click', function () { AU.sfx('tap'); showSandbox(); });
    on('[data-challenge]', 'click', function () { AU.sfx('tap'); showChallenges(); });
    on('[data-editor]', 'click', function () { AU.sfx('tap'); showEditorList(); });
    on('[data-how]', 'click', function () { AU.sfx('tap'); showHow(); });
    on('[data-ach]', 'click', function () { AU.sfx('tap'); showAchievements(); });
    on('[data-rec]', 'click', function () { AU.sfx('tap'); showRecords(); });
    on('[data-settings]', 'click', function () { AU.sfx('tap'); showSettings(); });
  }

  /* ---------- zones ---------- */
  function zoneName(z) { return t('zone' + z); }
  function showZones() {
    screen = 'zones'; stopPlay(); closeAll(); playMusic('title');
    var f = full();
    var tiles = [1, 2, 3, 4].map(function (z) {
      var open = G.zoneOpen(save, z, f), trialLock = !f && z > 1, zc = D.ZONES[z - 1];
      var newDev = (z === 1 ? ST.Z1 : z === 2 ? ['D_GRAV_FLIP', 'D_GRAV_WELL'] : z === 3 ? ['D_PORTAL', 'D_SLOW'] : ['D_FAN', 'D_MAGNET', 'D_SPRING']);
      var lockMsg = trialLock ? t('fullOnly') : t('zoneLock', { z: zoneName(z - 1) });
      return '<button class="zone-tile' + (open ? '' : ' locked') + '" data-zone="' + z + '" style="--zc:' + zc.color + '">' +
        '<span class="kicker">' + esc(t('zoneN', { n: z })) + '</span><b>' + esc(zoneName(z)) + '</b>' +
        '<span class="zone-devs">' + newDev.map(function (d) { return '<span title="' + esc(I.devName(d)) + '">' + A.deviceIcon(d) + '</span>'; }).join('') + '</span>' +
        (open ? '<span class="zone-meta">' + gl('star') + esc(G.zoneStars(save, z)) + ' / 36 · ' + esc(t('zoneProgress', { n: G.zoneCleared(save, z) })) + '</span>'
          : '<span class="zone-meta lock">' + gl('lock') + esc(lockMsg) + '</span>') + '</button>';
    }).join('');
    app.innerHTML = '<div class="screen">' + head(t('chooseZone')) + '<main class="wrap"><div class="zone-grid">' + tiles + '</div></main></div>';
    wireHead(showTitle);
    on('[data-zone]', 'click', function (e, b) {
      var z = +b.dataset.zone;
      if (G.zoneOpen(save, z, f)) { AU.sfx('tap'); showStages(z); }
      else if (!f) { AU.sfx('deny'); showStore(); }
      else { AU.sfx('deny'); toast(t('zoneLock', { z: zoneName(z - 1) })); }
    });
  }

  /* ---------- stages ---------- */
  var lastZone = 1;
  function showStages(z) {
    lastZone = z; screen = 'stages'; stopPlay(); closeAll(); playMusic('zone' + z);
    var f = full(); thumbStages = {};
    var tiles = G.zoneStages(z).map(function (s) {
      var open = G.stageOpen(save, s.id, f), r = G.rec(save, s.id), n = G.starsOf(r), trialLock = !GATE.canStage(s.id);
      thumbStages[s.id] = { stage: s, pl: (save.progress.layouts[s.id] || []).filter(function (p) { return D.DEV[p.d]; }) };
      return '<button class="stage-tile' + (open ? '' : ' locked') + (r && r.s1 ? ' done' : '') + '" data-stage="' + s.id + '" aria-label="' + esc(s.id + ' ' + stageName(s) + ' — ' + t('starsLine', { n: n })) + '">' +
        '<canvas data-thumb="' + s.id + '"></canvas><span class="st-id">' + esc(s.id) + '</span><span class="st-name">' + esc(stageName(s)) + '</span>' +
        '<span class="st-stars">' + [0, 1, 2].map(function (i) { return '<i class="' + ((i === 0 ? r && r.s1 : i === 1 ? r && r.s2 : r && r.s3) ? 'on' : '') + '">' + gl('star') + '</i>'; }).join('') + '</span>' +
        (open ? '' : '<span class="st-lock">' + gl('lock') + '<small>' + esc(trialLock ? t('fullOnly') : t('stageLock')) + '</small></span>') + '</button>';
    }).join('');
    app.innerHTML = '<div class="screen">' + head(t('zoneN', { n: z }) + ' · ' + zoneName(z), { extra: '<span class="chip gold">' + gl('star') + G.zoneStars(save, z) + ' / 36</span>' }) +
      '<main class="wrap"><div class="stage-grid">' + tiles + '</div></main></div>';
    wireHead(showZones);
    drawThumbs(app);
    on('[data-stage]', 'click', function (e, b) {
      var id = b.dataset.stage;
      if (G.stageOpen(save, id, f)) { AU.sfx('tap'); startStage(ST.BY_ID[id]); }
      else if (!GATE.canStage(id)) { AU.sfx('deny'); showStore(); }
      else { AU.sfx('deny'); toast(t('stageLock')); }
    });
  }

  /* ====================================================================================
   * the build-and-run screen. P is everything about the stage being played.
   * mode: stage · sandbox · challenge · edtest (the editor's test run)
   * ==================================================================================== */
  var P = null, raf = 0;
  function layoutKey(st, mode) { return mode === 'stage' || mode === 'challenge' || mode === 'sandbox' ? st.id : null; }
  function startStage(st) {
    if (!st) return showZones();
    if (!GATE.canStage(st.id)) return showStore();
    save.progress.lastStage = st.id; persistSoon();
    openPlay(st, 'stage');
  }
  function openPlay(st, mode, o) {
    o = o || {};
    stopPlay(); closeAll();
    screen = 'play';
    var key = layoutKey(st, mode), allowedTray = GATE.devices(st.allowed);
    var saved = key ? (save.progress.layouts[key] || []) : (o.pl || []);
    var pl = saved.filter(function (p) { return D.DEV[p.d] && allowedTray.indexOf(p.d) >= 0; }).map(function (p) { return { d: p.d, x: p.x, y: p.y, r: p.r | 0, p: p.p | 0 }; });
    P = { st: st, mode: mode, key: key, tray: allowedTray, pl: pl, undo: [], sel: -1, tool: null, running: false, res: null, step: 0, speed: reduceMotion ? 0.25 : (save.settings.speed || 1),
      trails: [], off: null, hover: null, drag: null, evI: 0, got: [], t: 0, last: 0, back: o.back, onDone: o.onDone, resetT: 0, hits: 0 };
    playMusic(mode === 'sandbox' ? 'sandbox' : mode === 'challenge' ? 'challenge' : mode === 'edtest' ? 'editor' : 'zone' + st.zone);
    renderPlay();
    nexiSay(st.line ? L(st.line) : '', 'idle');
  }
  function stopPlay() {
    if (raf) root.cancelAnimationFrame(raf); raf = 0;
    if (P && P.resetT) clearTimeout(P.resetT);
    P = null;
  }
  function budgetOf() { return P.mode === 'sandbox' ? Infinity : P.st.budget; }
  function costNow() { return S.cost(P.pl); }

  function renderPlay() {
    var st = P.st, isStage = P.mode === 'stage', r = isStage ? G.rec(save, st.id) : null;
    var title = (P.mode === 'challenge' ? t('challenge') + ' ' + st.index : P.mode === 'sandbox' ? t('sandbox') : P.mode === 'edtest' ? t('edTest') : st.id) + ' · ' + stageName(st);
    var tray = P.tray.map(function (id, i) {
      var d = D.DEV[id];
      return '<button class="dev-btn' + (P.tool === id ? ' on' : '') + '" data-tool="' + id + '" aria-pressed="' + (P.tool === id) + '" title="' + esc(I.devName(id) + ' — ' + L(I.DEV[id].d)) + '">' +
        A.deviceIcon(id) + '<span class="dn">' + esc(I.devName(id)) + '</span><span class="dc">' + d.cost + '</span>' + (i < 9 ? '<kbd>' + (i + 1) + '</kbd>' : '') + '</button>';
    }).join('');
    app.innerHTML = '<div class="screen play-screen">' +
      '<header class="topbar"><button class="icon-btn" data-back aria-label="' + esc(t('back')) + '">' + gl('back') + '</button>' +
      '<h1 class="grow play-title">' + esc(title) + '</h1>' +
      '<span class="chip budget" data-budget></span>' +
      (isStage && st.stars.length ? '<span class="chip gold stars-chip">' + [0, 1, 2].map(function (i) { return '<i class="' + ((i === 0 ? r && r.s1 : i === 1 ? r && r.s2 : r && r.s3) ? 'on' : '') + '">' + gl('star') + '</i>'; }).join('') + '</span>' : '') +
      '<button class="icon-btn" data-import aria-label="' + esc(t('importCode')) + '" title="' + esc(t('importCode')) + '">' + gl('share') + '</button>' +
      '<button class="icon-btn" data-settings aria-label="' + esc(t('settings')) + '">' + gl('gear') + '</button></header>' +
      '<div class="play-main"><div class="canvas-wrap" data-wrap><canvas class="room" data-room tabindex="0" aria-label="' + esc(stageName(st)) + '"></canvas>' +
      '<div class="nexi-bubble" data-nexi hidden><span class="nx">' + A.nexi('idle') + '</span><p></p></div><p class="rotate-hint">' + gl('rotR') + esc(t('rotateHint')) + '</p></div>' +
      '<div class="side"><div class="ctx-bar" data-ctx></div>' +
      '<div class="bottom-bar"><div class="tray" role="toolbar" aria-label="' + esc(t('edDevices')) + '">' + tray + '</div>' +
      '<div class="controls"><button class="icon-btn" data-undo aria-label="' + esc(t('undo')) + '" title="' + esc(t('undo')) + '">' + gl('undo') + '</button>' +
      '<button class="icon-btn" data-clear aria-label="' + esc(t('clearAll')) + '" title="' + esc(t('clearAll')) + '">' + gl('trash') + '</button>' +
      '<button class="btn small" data-speed></button><button class="btn small ghost" data-skip>' + gl('end') + esc(t('skip')) + '</button>' +
      '<button class="btn primary run-btn" data-run></button></div></div></div></div></div>';
    on('[data-back]', 'click', function () { AU.sfx('tap'); leavePlay(); });
    on('[data-settings]', 'click', function () { AU.sfx('tap'); showSettings(); });
    on('[data-import]', 'click', function () { AU.sfx('tap'); showShareImport(); });
    on('[data-tool]', 'click', function (e, b) { pickTool(b.dataset.tool); });
    on('[data-undo]', 'click', undo);
    on('[data-clear]', 'click', function () { if (P.running || !P.pl.length) return; snapshot(); P.pl = []; P.sel = -1; changed(); AU.sfx('remove'); });
    on('[data-speed]', 'click', function () { var sp = [1, 0.5, 0.25], i = sp.indexOf(P.speed); P.speed = sp[(i + 1) % sp.length]; save.settings.speed = P.speed; persistSoon(); AU.sfx('tap'); updateBars(); });
    on('[data-skip]', 'click', function () { if (P.running && P.res) { P.step = P.res.steps; } });
    on('[data-run]', 'click', toggleRun);
    var cv = $('[data-room]');
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('pointerleave', function () { if (P && !P.drag) P.hover = null; });
    sizeCanvas();
    updateBars();
    P.last = 0;
    raf = root.requestAnimationFrame(frame);
  }
  function sizeCanvas() {
    if (!P) return;
    var wrap = $('[data-wrap]'), cv = $('[data-room]'); if (!wrap || !cv) return;
    var w = wrap.clientWidth - 16, h = wrap.clientHeight - 16;
    if (h < 60) h = w * 9 / 16;
    var cw = Math.max(160, Math.min(w, h * 16 / 9)), ch = cw * 9 / 16;
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    var dpr = Math.min(2, root.devicePixelRatio || 1);
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    P.cv = cv; P.c = cv.getContext('2d'); P.k = cv.width / S.W;
  }
  function updateBars() {
    if (!P) return;
    var b = $('[data-budget]'), c = costNow(), bud = budgetOf();
    if (b) {
      b.textContent = P.mode === 'sandbox' ? t('used') + ' ' + c : t('budgetLine', { b: bud, u: c });
      b.classList.toggle('mint', P.mode === 'stage' && c <= bud - 2);
    }
    var rb = $('[data-run]'); if (rb) rb.innerHTML = P.running ? gl('stop') + esc(t('stop')) + '<kbd>Space</kbd>' : gl('play') + esc(t('run')) + '<kbd>Space</kbd>';
    var sp = $('[data-speed]'); if (sp) sp.innerHTML = gl('speed') + esc(t('speed', { s: P.speed }));
    var sk = $('[data-skip]'); if (sk) sk.disabled = !P.running;
    var u = $('[data-undo]'); if (u) u.disabled = P.running || !P.undo.length;
    var cl = $('[data-clear]'); if (cl) cl.disabled = P.running || !P.pl.length;
    $$('[data-tool]').forEach(function (bt) {
      var id = bt.dataset.tool, d = D.DEV[id];
      bt.classList.toggle('on', P.tool === id); bt.setAttribute('aria-pressed', P.tool === id);
      bt.classList.toggle('dim', c + d.cost > bud);
    });
    renderCtx();
  }
  function renderCtx() {
    var el = $('[data-ctx]'); if (!el || !P) return;
    if (P.running) { el.innerHTML = '<span class="muted small">' + esc(t('runningLock')) + '</span>'; return; }
    var it = P.pl[P.sel];
    if (!it) {
      el.innerHTML = '<span class="muted small">' + esc(P.tool ? t('placing', { d: I.devName(P.tool) }) : t('pickDevice')) + '</span>' +
        (P.pl.some(function (p) { return p.d === 'D_PORTAL'; }) || P.st.fixed.some(function (p) { return p.d === 'D_PORTAL'; }) ? '<span class="muted small hide-s">' + esc(t('portalOdd')) + '</span>' : '');
      return;
    }
    var d = D.DEV[it.d], h = '<b class="ctx-name">' + A.deviceIcon(it.d) + esc(I.devName(it.d)) + '</b>';
    if (d.rot) h += '<button class="icon-btn" data-rot="-1" aria-label="' + esc(t('rotL')) + '" title="' + esc(t('rotL')) + ' (Q)">' + gl('rotL') + '</button><span class="deg">' + (S.rot24(it.r) * 15) + '°</span><button class="icon-btn" data-rot="1" aria-label="' + esc(t('rotR')) + '" title="' + esc(t('rotR')) + ' (E)">' + gl('rotR') + '</button>';
    if (it.d === 'D_GRAV_WELL') {
      var wp = D.wellParam(it.p);
      h += '<div class="seg">' + [['sLow', 0], ['sMid', 1], ['sHigh', 2]].map(function (v) { return '<button data-lvl="' + v[1] + '" aria-pressed="' + (wp.level === v[1]) + '">' + esc(t(v[0])) + '</button>'; }).join('') + '</div>' +
        '<div class="seg">' + [['attract', 0], ['repel', 1]].map(function (v) { return '<button data-pol="' + v[1] + '" aria-pressed="' + (+wp.repel === v[1]) + '">' + esc(t(v[0])) + '</button>'; }).join('') + '</div>';
    }
    h += '<button class="btn small danger" data-remove>' + gl('trash') + esc(t('remove')) + '</button>';
    el.innerHTML = h;
    on('[data-rot]', 'click', function (e, b) { rotateSel(+b.dataset.rot); }, el);
    on('[data-lvl]', 'click', function (e, b) { var wp2 = D.wellParam(it.p); snapshot(); it.p = +b.dataset.lvl + (wp2.repel ? 3 : 0); changed(); AU.sfx('rotate'); }, el);
    on('[data-pol]', 'click', function (e, b) { var wp2 = D.wellParam(it.p); snapshot(); it.p = wp2.level + (+b.dataset.pol ? 3 : 0); changed(); AU.sfx('rotate'); }, el);
    on('[data-remove]', 'click', removeSel, el);
  }

  /* ----- editing ----- */
  function snapshot() { P.undo.push(copyPl(P.pl)); if (P.undo.length > 100) P.undo.shift(); }
  function undo() { if (!P || P.running || !P.undo.length) return; P.pl = P.undo.pop(); P.sel = -1; changed(); AU.sfx('remove'); }
  function changed() {
    P.off = null;
    if (P.key) { save.progress.layouts[P.key] = copyPl(P.pl); persistSoon(); }
    updateBars();
  }
  function pickTool(id) {
    if (!P || P.running) return;
    P.tool = P.tool === id ? null : id; P.sel = -1;
    AU.sfx('tap'); updateBars();
  }
  function rotateSel(dir) {
    var it = P && !P.running && P.pl[P.sel]; if (!it || !D.DEV[it.d].rot) return;
    snapshot(); var old = it.r; it.r = S.rot24(it.r + dir);
    if (!S.canPlace(P.st, it)) { it.r = old; P.undo.pop(); toast(t('cantHere')); AU.sfx('deny'); return; }
    changed(); AU.sfx('rotate');
  }
  function removeSel() { if (!P || P.running || P.sel < 0) return; snapshot(); P.pl.splice(P.sel, 1); P.sel = -1; changed(); AU.sfx('remove'); }
  function nudge(dx, dy) {
    var it = P && !P.running && P.pl[P.sel]; if (!it) return;
    var ox = it.x, oy = it.y; snapshot();
    it.x = Math.max(0, Math.min(S.W, it.x + dx)); it.y = Math.max(0, Math.min(S.H, it.y + dy));
    if (!S.canPlace(P.st, it)) { it.x = ox; it.y = oy; P.undo.pop(); AU.sfx('deny'); return; }
    changed();
  }
  function toRoom(e) {
    var r = P.cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * S.W, y: (e.clientY - r.top) / r.height * S.H };
  }
  function snap(v) { return Math.round(v / 20) * 20; }
  function hitDevice(list, q) {
    for (var i = list.length - 1; i >= 0; i--) {
      var it = list[i], d = D.DEV[it.d];
      if (d.kind === 'bar') {
        var r = d.rot ? S.rot24(it.r) : 0, hl = d.len / 2, ux = S.COS[r], uy = S.SIN[r];
        var ax = it.x - ux * hl, ay = it.y - uy * hl, along = (q.x - ax) * ux + (q.y - ay) * uy;
        along = Math.max(0, Math.min(d.len, along));
        var px = ax + ux * along - q.x, py = ay + uy * along - q.y;
        if (px * px + py * py < Math.pow(d.th / 2 + 22, 2)) return i;
      } else {
        var dx = q.x - it.x, dy = q.y - it.y, rr = d.kind === 'area' || d.kind === 'fan' ? 56 : 46;
        if (dx * dx + dy * dy < rr * rr) return i;
      }
    }
    return -1;
  }
  function onDown(e) {
    if (!P || e.button > 0) return;
    if (P.running) { if (P.res && P.step >= P.res.steps) return; toast(t('runningLock')); return; }
    var q = toRoom(e);
    P.cv.focus({ preventScroll: true });
    var hi = hitDevice(P.pl, q);
    if (hi >= 0) {
      P.sel = hi; var it = P.pl[hi];
      P.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: it.x, oy: it.y, dx: q.x - it.x, dy: q.y - it.y, moved: false, snap: copyPl(P.pl) };
      try { P.cv.setPointerCapture(e.pointerId); } catch (er) { }
      AU.sfx('tap'); updateBars();
      return;
    }
    if (hitDevice(P.st.fixed, q) >= 0) { toast(t('fixedDev')); P.sel = -1; updateBars(); return; }
    if (P.tool) { place(P.tool, snap(q.x), snap(q.y)); return; }
    if (P.sel >= 0) { P.sel = -1; updateBars(); }
    else toast(t('pickDevice'));
  }
  function place(id, x, y) {
    var d = D.DEV[id];
    if (costNow() + d.cost > budgetOf()) { toast(t('overBudget')); AU.sfx('deny'); return; }
    if (P.st.maxDevices && P.pl.length >= P.st.maxDevices) { toast(t('maxDev', { n: P.st.maxDevices })); AU.sfx('deny'); return; }
    var it = { d: id, x: Math.max(0, Math.min(S.W, x)), y: Math.max(0, Math.min(S.H, y)), r: id === 'D_FAN' ? 18 : 0, p: 0 };
    if (!S.canPlace(P.st, it)) { toast(t('cantHere')); AU.sfx('deny'); return; }
    snapshot(); P.pl.push(it); P.sel = P.pl.length - 1;
    if (id === 'D_PORTAL' && (P.pl.concat(P.st.fixed).filter(function (p) { return p.d === 'D_PORTAL'; }).length % 2)) toast(t('portalOdd'), 3200);
    changed(); AU.sfx('place');
  }
  function onMove(e) {
    if (!P || !P.cv) return;
    var q = toRoom(e);
    if (P.drag && P.drag.id === e.pointerId) {
      if (!P.drag.moved && Math.abs(e.clientX - P.drag.sx) + Math.abs(e.clientY - P.drag.sy) < 6) return;
      P.drag.moved = true;
      var it = P.pl[P.sel]; if (!it) return;
      it.x = Math.max(0, Math.min(S.W, snap(q.x - P.drag.dx))); it.y = Math.max(0, Math.min(S.H, snap(q.y - P.drag.dy)));
      P.drag.bad = !S.canPlace(P.st, it);
      return;
    }
    P.hover = P.tool && !P.running ? { x: snap(q.x), y: snap(q.y) } : null;
  }
  function onUp(e) {
    if (!P || !P.drag || P.drag.id !== e.pointerId) return;
    var dr = P.drag, it = P.pl[P.sel]; P.drag = null;
    if (!dr.moved || !it) return;
    if (!S.canPlace(P.st, it)) { it.x = dr.ox; it.y = dr.oy; toast(t('cantHere')); AU.sfx('deny'); return; }
    if (it.x !== dr.ox || it.y !== dr.oy) { P.undo.push(dr.snap); changed(); AU.sfx('place'); }
  }

  /* ----- running ----- */
  function toggleRun() {
    if (!P) return;
    if (P.running) { endRun(true); return; }
    P.res = S.run(P.st, P.pl);
    P.running = true; P.finished = false; P.step = 0; P.evI = 0; P.got = P.st.stars.map(function () { return false; }); P.off = null; P.sel = -1; P.hover = null; P.hits = 0;
    if (P.mode === 'stage') { save.progress.runs++; persistSoon(); }
    AU.sfx('run'); hideNexi(); updateBars();
  }
  function endRun(manual) {
    if (!P) return;
    if (P.resetT) { clearTimeout(P.resetT); P.resetT = 0; }
    if (P.res && P.res.frames) {
      P.trails.push(P.res.frames.slice(0, 2 * (Math.min(P.res.steps, Math.floor(P.step)) + 1)));
      var keep = save.settings.trailCount == null ? 3 : save.settings.trailCount;
      while (P.trails.length > keep) P.trails.shift();
    }
    P.running = false; P.res = manual ? null : P.res;
    if (manual) AU.sfx('stop');
    updateBars();
  }
  function playEvents(upto) {
    var ev = P.res.events;
    while (P.evI < ev.length && ev[P.evI].s <= upto) {
      var e = ev[P.evI++];
      switch (e.k) {
        case 'hit': P.hits++; AU.sfx('hit', Math.min(1, e.v / 900), e.c); break;
        case 'star': P.got[e.i] = true; AU.sfx('star'); break;
        case 'goal': AU.sfx('goal'); break;
        case 'out': case 'stuck': AU.sfx('fail'); break;
        default: AU.sfx(e.k);
      }
    }
  }
  function finishRun() {
    var res = P.res;
    if (res.outcome === 'goal') {
      if (P.got.filter(Boolean).length === 3) AU.sfx('stars3');
      endRun(false); onGoal(res);
      return;
    }
    // failure: a dot where it went astray, Nexi's word, then back to building (spec A2.4)
    P.off = res.off;
    var msg = res.outcome === 'out' ? t('failOut') : res.outcome === 'stuck' ? t('failStuck') : t('failTimeout');
    if (res.events.some(function (e) { return e.k === 'reject'; })) msg += ' · ' + t('tooFast');
    if (P.mode !== 'sandbox') nexiSay(msg + ' ' + L(pick(I.NEXI.fail)), 'sad');
    AU.sfx('nexiSad');
    var off = P.off;
    P.resetT = setTimeout(function () { if (!P) return; P.resetT = 0; endRun(false); P.off = off; }, 800);
  }
  function frame(ts) {
    if (!P || screen !== 'play') { raf = 0; return; }
    var dt = P.last ? Math.min(0.1, (ts - P.last) / 1000) : 0; P.last = ts; P.t += dt;
    if (P.running && P.res && !P.finished) {
      P.step = Math.min(P.res.steps, P.step + dt * 120 * P.speed);
      playEvents(Math.floor(P.step));
      if (P.step >= P.res.steps) { P.finished = true; playEvents(P.res.steps); finishRun(); }
    }
    draw();
    raf = root.requestAnimationFrame(frame);
  }
  function draw() {
    var c = P.c; if (!c) return;
    var st = P.st, k = P.k;
    c.setTransform(k, 0, 0, k, 0, 0);
    A.backdrop(c, st.zone, { grid: save.settings.grid !== false });
    A.terrain(c, st.terrain);
    var nf = st.fixed.length;
    var items = st.fixed.map(function (p) { return { d: p.d, x: p.x, y: p.y, r: p.r, p: p.p, fixed: true }; }).concat(P.pl);
    var dark = A.portalDark(items);
    A.portalLinks(c, items);
    var tm = reduceMotion ? 0 : P.t;
    items.forEach(function (it, i) { A.device(c, it, { dark: dark[i], t: tm, sel: !P.running && i - nf === P.sel, bad: P.drag && P.drag.bad && i - nf === P.sel }); });
    if (P.hover && P.tool) {
      var g = { d: P.tool, x: P.hover.x, y: P.hover.y, r: P.tool === 'D_FAN' ? 18 : 0, p: 0 };
      A.device(c, g, { ghost: true, bad: !S.canPlace(st, g) || costNow() + D.DEV[P.tool].cost > budgetOf() });
    }
    A.goal(c, st.goal, tm);
    A.start(c, st.start);
    A.stars(c, st.stars, P.running ? P.got : null, tm);
    P.trails.forEach(function (fr) { A.trail(c, fr, null, 0.3); });
    if (P.running && P.res) {
      var s = Math.floor(P.step);
      A.trail(c, P.res.frames, s, 1);
      A.ball(c, P.res.frames[2 * s], P.res.frames[2 * s + 1]);
    } else A.ball(c, st.start.x, st.start.y);
    if (P.off) A.offMark(c, P.off, tm);
  }

  /* ----- Nexi ----- */
  var nexiT = 0;
  function nexiSay(text, mood) {
    var el = $('[data-nexi]'); if (!el || !text) return;
    $('.nx', el).innerHTML = A.nexi(mood || 'idle');
    $('p', el).textContent = text;
    el.hidden = false; el.classList.remove('out');
    clearTimeout(nexiT);
    nexiT = setTimeout(hideNexi, Math.max(4200, text.length * 90));
  }
  function hideNexi() { var el = $('[data-nexi]'); if (el) el.hidden = true; }

  /* ----- leaving ----- */
  function leavePlay() {
    var p = P; if (!p) return showTitle();
    persist();
    if (p.mode === 'stage') showStages(p.st.zone);
    else if (p.mode === 'sandbox') showSandbox();
    else if (p.mode === 'challenge') showChallenges();
    else if (p.mode === 'edtest' && p.back) { if (E) E.testPl = copyPl(p.pl); p.back(); }
    else showTitle();
  }

  /* ---------- the result (spec A4.1) ---------- */
  function onGoal(res) {
    var p = P, st = p.st, pl = copyPl(p.pl);
    if (p.mode === 'sandbox') { nexiSay(L(pick(I.NEXI.clear)), 'happy'); AU.sfx('nexiHappy'); return; }
    if (p.mode === 'edtest') { p.st.tested = true; nexiSay(t('cleared') + ' ' + L(pick(I.NEXI.clear)), 'happy'); AU.sfx('nexiHappy'); if (p.onDone) p.onDone(true); return; }
    if (p.mode === 'challenge') {
      var cr = G.recordChallenge(save, st, res, pl, achOpts()); persist();
      showChallengeResult(st, res, pl, cr); announce(cr.ach);
      return;
    }
    var out = G.record(save, st, res, pl, achOpts());
    persist();
    showResult(st, res, pl, out);
    announce(out.ach);
  }
  function starRow(ev, budget, starsN) {
    return '<ul class="star-row">' + [['r1', ev.s1, {}], ['r2', ev.s2, { n: budget - 2 }], ['r3', ev.s3, {}]].map(function (r, i) {
      return '<li class="' + (r[1] ? 'on' : '') + '"><span class="big-star">' + gl(r[1] ? 'star' : 'starO') + '</span><small>' + esc(t(r[0], r[2])) + '</small></li>';
    }).join('') + '</ul>';
  }
  function showResult(st, res, pl, out) {
    var ev = out.ev, r = G.rec(save, st.id), code = S.encode(st.id, pl);
    var wow = ev.s3 || P.hits >= 15 || res.timeMs >= 20000;
    var line = L(pick(wow ? I.NEXI.wow : I.NEXI.clear));
    AU.sfx(wow ? 'nexiWow' : 'nexiHappy');
    var next = G.nextStage(st.id), nextSt = next && ST.BY_ID[next];
    var gateAfter = GATE.shouldShowGate(st.id);
    var nextOk = nextSt && G.stageOpen(save, next, full()) && nextSt.zone === st.zone;
    var w = openModal(
      '<div class="result">' +
      '<div class="result-head"><span class="nx">' + A.nexi(wow ? 'wow' : 'happy') + '</span><div><p class="kicker">' + esc(st.id + ' · ' + stageName(st)) + '</p><h2>' + esc(t('cleared')) + '</h2><p class="nexi-line">' + esc(line) + '</p></div></div>' +
      starRow(ev, st.budget) +
      (out.newFlags.length ? '<p class="center good small">' + out.newFlags.map(function (n) { return '★' + n; }).join(' ') + ' NEW</p>' : '') +
      '<div class="stat-row"><span>' + esc(t('costN', { n: ev.cost })) + '</span><span>' + esc(t('timeN', { s: secs(res.timeMs) })) + '</span>' +
      (r ? '<span class="muted">' + esc(t('best', { c: r.minCost, s: secs(r.bestTimeMs) })) + '</span>' : '') + (out.newBest ? '<span class="chip gold">' + esc(t('newBest')) + '</span>' : '') + '</div>' +
      '<p class="hash small"><span class="muted">' + esc(t('pathHash')) + '</span> <code>' + esc(out.hash) + '</code> · ' + esc(out.sameRoute ? t('sameRoute') : t('newRoute')) + '</p>' +
      '<label class="code-box"><span class="muted small">' + esc(t('shareCode')) + '</span><span class="row tight"><input readonly value="' + esc(code) + '" data-code><button class="btn small" data-copy>' + gl('copy') + esc(t('copy')) + '</button></span></label>' +
      '<div class="row end wrap"><button class="btn ghost" data-list>' + esc(t('stageList')) + '</button><button class="btn" data-retry>' + esc(t('retry')) + '</button>' +
      (gateAfter || nextOk ? '<button class="btn primary" data-next autofocus>' + esc(t('next')) + gl('play') + '</button>' : '') + '</div></div>',
      { label: t('cleared'), sticky: true, cls: 'result-modal' });
    function after(fn) { closeModal(true); if (gateAfter && !save.trial.gateShown) { save.trial.gateShown = true; save.trial.endedAtContentId = D.stageCid(st.id); persist(); showGate(st, res); } else fn(); }
    $('[data-copy]', w).addEventListener('click', function () { $('[data-code]', w).select(); copyText(code); save.shared++; announce(G.progressAch(save, achOpts())); persist(); });
    $('[data-code]', w).addEventListener('focus', function (e) { e.target.select(); });
    $('[data-list]', w).addEventListener('click', function () { after(function () { showStages(st.zone); }); });
    $('[data-retry]', w).addEventListener('click', function () { after(function () { if (P) { P.res = null; updateBars(); } }); });
    var nb = $('[data-next]', w); if (nb) nb.addEventListener('click', function () { if (gateAfter) { closeModal(true); save.trial.gateShown = true; save.trial.endedAtContentId = D.stageCid(st.id); persist(); showGate(st, res); } else after(function () { startStage(nextSt); }); });
  }
  function showChallengeResult(st, res, pl, cr) {
    AU.sfx(cr.done ? 'nexiHappy' : 'nexiSad');
    var best = save.challenges[st.id];
    var w = openModal('<div class="result"><div class="result-head"><span class="nx">' + A.nexi(cr.done ? 'happy' : 'sad') + '</span><div><p class="kicker">' + esc(t('challenge') + ' ' + st.index + ' · ' + stageName(st)) + '</p>' +
      '<h2>' + esc(cr.done ? t('challengeDone') : t('cleared')) + '</h2>' + (cr.done ? '' : '<p class="warn">' + esc(t('overLimit', { n: st.limit })) + '</p>') + '</div></div>' +
      '<div class="stat-row"><span>' + esc(t('costN', { n: cr.cost })) + ' / ' + esc(t('challengeLimit', { n: st.limit })) + '</span><span>' + esc(t('timeN', { s: secs(res.timeMs) })) + '</span>' +
      (best ? '<span class="muted">' + esc(t('challengeBest', { c: best.minCost })) + '</span>' : '') + '</div>' +
      '<div class="row end"><button class="btn ghost" data-list>' + esc(t('back')) + '</button><button class="btn primary" data-retry autofocus>' + esc(t('retry')) + '</button></div></div>', { sticky: true, label: t('challenge') });
    $('[data-list]', w).addEventListener('click', function () { closeModal(true); showChallenges(); });
    $('[data-retry]', w).addEventListener('click', function () { closeModal(true); if (P) { P.res = null; updateBars(); } });
  }

  /* ---------- share code import (spec A2.6): the share guard drops what this stage or this edition can't use ---------- */
  function showShareImport() {
    if (!P) return;
    var st = P.st, canShare = P.mode !== 'edtest';
    var code = canShare ? S.encode(st.id, P.pl) : '';
    var w = openModal('<div class="head"><h2>' + esc(t('shareCode')) + '</h2><button class="btn small" data-close>' + esc(t('close')) + '</button></div>' +
      (canShare ? '<label class="code-box"><span class="muted small">' + esc(t('shareCode')) + '</span><span class="row tight"><input readonly value="' + esc(code) + '" data-code><button class="btn small" data-copy>' + gl('copy') + esc(t('copy')) + '</button></span></label>' : '') +
      '<h3>' + esc(t('importCode')) + '</h3><textarea rows="3" data-in placeholder="' + esc(t('importPh')) + '" spellcheck="false" autocapitalize="off"></textarea><p class="small warn" data-err></p>' +
      '<div class="row end"><button class="btn primary" data-load>' + esc(t('importCode')) + '</button></div>', { label: t('shareCode') });
    var cp = $('[data-copy]', w);
    if (cp) cp.addEventListener('click', function () { $('[data-code]', w).select(); copyText(code); save.shared++; announce(G.progressAch(save, achOpts())); persist(); });
    $('[data-load]', w).addEventListener('click', function () {
      var r = S.decode($('[data-in]', w).value), err = $('[data-err]', w);
      if (!r.ok) { err.textContent = t('importBad'); AU.sfx('deny'); return; }
      if (r.stageId !== st.id) { err.textContent = t('importOther', { s: r.stageId }); AU.sfx('deny'); return; }
      var trialDrop = 0, drop = r.dropped, out = [];
      r.placements.forEach(function (p) {
        if (!GATE.canDevice(p.d)) { trialDrop++; return; }
        if (st.allowed.indexOf(p.d) < 0 || !S.canPlace(st, p)) { drop++; return; }
        if (S.cost(out) + D.DEV[p.d].cost > budgetOf() || (st.maxDevices && out.length >= st.maxDevices)) { drop++; return; }
        out.push(p);
      });
      snapshot(); P.pl = out; P.sel = -1; P.tool = null; changed();
      closeModal(true);
      toast(t('importOk'));
      if (trialDrop) toast(t('importTrial'), 3400);
      if (drop) toast(t('importDropped', { n: drop }), 3400);
      AU.sfx('place');
    });
  }

  /* ---------- the trial gate (spec A1.5.2): after the 1-10 result, three fixed lines ---------- */
  function showGate(st, res) {
    screen = 'gate'; stopPlay(); closeAll(); playMusic('title');
    st = st || ST.BY_ID['1-10'];
    app.innerHTML = '<div class="screen"><main class="wrap narrow"><div class="panel gate-card">' +
      '<div class="gate-top">' + A.nexi('happy') + '<div><p class="kicker">' + esc(t('gateTitle', { z: zoneName(1), n: stageName(st) })) + '</p><p class="muted small">' + esc(t('gateCleared', { s: G.totalStars(save, true) })) + '</p></div></div>' +
      '<canvas class="gate-thumb" data-gthumb></canvas>' +
      '<p>' + esc(t('gateL1')) + '</p><p>' + esc(t('gateL2')) + '</p><p>' + esc(t('gateL3')) + '</p><p class="muted small">' + esc(t('keepStars')) + '</p>' +
      '<div class="menu-col"><button class="btn primary big" data-unlock>' + esc(t('gateBuy', { p: won(ENT.price()) })) + '</button>' +
      '<button class="btn" data-replay>' + esc(t('gateReplay')) + '</button><button class="btn ghost" data-later>' + esc(t('gateLater')) + '</button>' +
      '<button class="btn ghost small" data-restore>' + esc(t('gateRestore')) + '</button></div></div></main></div>';
    var cv = $('[data-gthumb]');
    if (cv) thumb(cv, st, save.progress.layouts[st.id] || [], res && res.frames);
    on('[data-unlock]', 'click', showStore);
    on('[data-replay]', 'click', function () { showStages(1); });
    on('[data-later]', 'click', showTitle);
    on('[data-restore]', 'click', restorePurchase);
  }
  function showStore() {
    var w = openModal('<h2>' + esc(t('storeTitle')) + '</h2><p>' + esc(t('storeIncl')) + '</p><p class="price">' + won(ENT.price()) + '</p><p class="muted small">' + esc(t('gateL3')) + '</p>' +
      '<div class="row end wrap"><button class="btn ghost" data-restore>' + esc(t('storeRestore')) + '</button><button class="btn primary" data-buy autofocus>' + esc(t('storeBuy', { p: won(ENT.price()) })) + '</button></div>', { cls: 'small', label: t('storeTitle') });
    $('[data-buy]', w).addEventListener('click', function () {
      ENT.requestUnlock().then(function (r) {
        closeModal(true);
        if (r.ok) unlocked();
        else {
          var w2 = openModal('<p>' + esc(t('storeNA')) + '</p><div class="row end"><button class="btn ghost" data-close>' + esc(t('close')) + '</button><a class="btn primary" href="./" data-full>' + esc(t('storeOpenFull')) + '</a></div>', { cls: 'small' });
          void w2;
        }
      });
    });
    $('[data-restore]', w).addEventListener('click', function () { closeModal(true); restorePurchase(); });
  }
  function restorePurchase() { ENT.refresh().then(function (ok) { if (ok) unlocked(); else toast(t('restoreNone')); }, function () { toast(t('restoreNone')); }); }
  function unlocked() {
    toast(t('restoreOk'));
    if (save.trial.mode !== 'full') { var got = G.adoptPending(save); if (got.length) toast(t('achAdopted', { n: got.length }), 3600); }
    persist();
    if (screen === 'gate') showZones(); else if (screen === 'title') showTitle(); else if (screen === 'zones') showZones(); else if (screen === 'stages') showStages(lastZone);
  }

  /* ---------- sandbox (spec A3.4) ---------- */
  function showSandbox() {
    if (!GATE.extras()) return showTitle();
    screen = 'sandbox'; stopPlay(); closeAll(); playMusic('sandbox'); thumbStages = {};
    var tiles = ST.SANDBOX.map(function (s) {
      thumbStages[s.id] = { stage: s, pl: save.progress.layouts[s.id] || [] };
      return '<button class="stage-tile" data-sb="' + s.id + '"><canvas data-thumb="' + s.id + '"></canvas><span class="st-id">' + esc(s.id) + '</span><span class="st-name">' + esc(stageName(s)) + '</span><span class="st-sub muted small">' + esc(L(s.line)) + '</span></button>';
    }).join('');
    app.innerHTML = '<div class="screen">' + head(t('sandbox')) + '<main class="wrap"><p class="muted">' + esc(t('sandboxSub')) + '</p><div class="stage-grid">' + tiles + '</div></main></div>';
    wireHead(showTitle); drawThumbs(app);
    on('[data-sb]', 'click', function (e, b) { AU.sfx('tap'); openPlay(ST.BY_ID[b.dataset.sb], 'sandbox'); });
  }

  /* ---------- weekly challenges (spec A3.5) ---------- */
  var weekCache = null;
  function week() { var w = G.weekChallenges(new Date()); if (!weekCache || weekCache.week.id !== w.week.id) weekCache = w; return weekCache; }
  function showChallenges() {
    if (!GATE.extras()) return showTitle();
    screen = 'challenge'; stopPlay(); closeAll(); playMusic('challenge'); thumbStages = {};
    var wk = week();
    var tiles = wk.list.map(function (s) {
      var r = save.challenges[s.id];
      thumbStages[s.id] = { stage: s, pl: save.progress.layouts[s.id] || [] };
      return '<button class="stage-tile' + (r ? ' done' : '') + '" data-ch="' + s.id + '"><canvas data-thumb="' + s.id + '"></canvas><span class="st-id">' + esc(t('zoneN', { n: s.zone })) + '</span>' +
        '<span class="st-name">' + esc(stageName(s)) + '</span><span class="st-sub small">' + esc(t('challengeLimit', { n: s.limit })) + (r ? ' · <b class="good">' + esc(t('challengeBest', { c: r.minCost })) + '</b>' : '') + '</span></button>';
    }).join('');
    app.innerHTML = '<div class="screen">' + head(t('challenge'), { extra: '<span class="chip">' + esc(t('challengeWeek', { w: wk.week.id })) + '</span>' }) + '<main class="wrap"><p class="muted">' + esc(t('challengeSub')) + '</p>' +
      (wk.list.length ? '<div class="stage-grid">' + tiles + '</div>' : '<p>' + esc(t('challengeNone')) + '</p>') + '</main></div>';
    wireHead(showTitle); drawThumbs(app);
    on('[data-ch]', 'click', function (e, b) {
      var s = wk.list.filter(function (x) { return x.id === b.dataset.ch; })[0];
      if (s) { AU.sfx('tap'); openPlay(s, 'challenge'); }
    });
  }

  /* ---------- the stage editor (spec A3.6) ---------- */
  function showEditorList() {
    if (!GATE.extras()) return showTitle();
    screen = 'editor-list'; stopPlay(); closeAll(); playMusic('editor'); thumbStages = {};
    var slots = save.editor.slots;
    var tiles = slots.map(function (e) {
      thumbStages[e.id] = { stage: e.stage, pl: [] };
      return '<button class="stage-tile" data-slot="' + esc(e.id) + '"><canvas data-thumb="' + esc(e.id) + '"></canvas><span class="st-name">' + esc(e.name || t('untitled')) + '</span><span class="st-sub muted small">' + esc(t('edBudget', { n: e.stage.budget })) + '</span></button>';
    }).join('');
    app.innerHTML = '<div class="screen">' + head(t('editor'), { extra: '<span class="chip">' + esc(t('edSlots', { n: slots.length, m: D.EDITOR_SLOTS })) + '</span>' }) +
      '<main class="wrap"><div class="row wrap"><button class="btn primary" data-new>' + gl('plus') + esc(t('newStage')) + '</button><button class="btn" data-imp>' + esc(t('edImport')) + '</button></div>' +
      '<h3>' + esc(t('mine')) + '</h3>' + (slots.length ? '<div class="stage-grid">' + tiles + '</div>' : '<p class="muted">' + esc(t('noRecord')) + '</p>') + '</main></div>';
    wireHead(showTitle); drawThumbs(app);
    on('[data-new]', 'click', function () {
      if (slots.length >= D.EDITOR_SLOTS) { toast(t('edFull')); return; }
      AU.sfx('tap'); openEditor(G.blankStage());
    });
    on('[data-imp]', 'click', function () {
      var w = openModal('<h2>' + esc(t('edImport')) + '</h2><textarea rows="4" data-in placeholder="N04S-…" spellcheck="false" autocapitalize="off"></textarea><p class="small warn" data-err></p>' +
        '<div class="row end"><button class="btn ghost" data-close>' + esc(t('cancel')) + '</button><button class="btn primary" data-load>' + esc(t('importCode')) + '</button></div>', { cls: 'small' });
      $('[data-load]', w).addEventListener('click', function () {
        var r = G.readStageCode($('[data-in]', w).value);
        if (!r.ok) { $('[data-err]', w).textContent = t('importBad'); AU.sfx('deny'); return; }
        closeModal(true); toast(t('importOk')); openEditor(r.stage);
      });
    });
    on('[data-slot]', 'click', function (e, b) {
      var s = slots.filter(function (x) { return x.id === b.dataset.slot; })[0];
      if (s) { AU.sfx('tap'); openEditor(JSON.parse(JSON.stringify(s.stage))); }
    });
  }

  var E = null;
  function openEditor(stage) {
    stopPlay(); closeAll(); screen = 'editor'; playMusic('editor');
    E = E && E.st === stage ? E : { st: stage, tool: 'wall', fixDev: 'D_RAMP', drag: null, hover: null, raf: 0, t: 0, last: 0, undo: [] };
    E.st.allowed = ST.Z4.slice(); E.st.zone = E.st.zone || 1;
    var tools = [['wall', 'wall', t('edWall')], ['start', 'start', t('edStart')], ['exit', 'exit', t('edExit')], ['star', 'star', t('edStar')], ['dev', 'plus', t('edDevices')], ['erase', 'trash', t('edErase')]];
    var vels = [[0, 0], [200, 0], [-200, 0], [400, 0], [-400, 0], [300, -400], [-300, -400]];
    app.innerHTML = '<div class="screen play-screen">' +
      '<header class="topbar"><button class="icon-btn" data-back aria-label="' + esc(t('back')) + '">' + gl('back') + '</button>' +
      '<input class="name-in grow" data-name maxlength="40" placeholder="' + esc(t('untitled')) + '" aria-label="' + esc(t('edName')) + '" value="' + esc(E.st.name || '') + '">' +
      '<span class="chip" data-ebud></span><button class="icon-btn" data-bm aria-label="-">−</button><button class="icon-btn" data-bp aria-label="+">+</button></header>' +
      '<div class="play-main"><div class="canvas-wrap" data-wrap><canvas class="room" data-room tabindex="0" aria-label="' + esc(t('editor')) + '"></canvas></div>' +
      '<div class="side"><div class="ctx-bar" data-ectx></div>' +
      '<div class="bottom-bar"><div class="tray" role="toolbar">' + tools.map(function (x) { return '<button class="dev-btn' + (E.tool === x[0] ? ' on' : '') + '" data-et="' + x[0] + '" aria-pressed="' + (E.tool === x[0]) + '">' + gl(x[1]) + '<span class="dn">' + esc(x[2]) + '</span></button>'; }).join('') + '</div>' +
      '<div class="controls"><button class="icon-btn" data-eundo aria-label="' + esc(t('undo')) + '">' + gl('undo') + '</button>' +
      '<button class="btn small" data-etest>' + gl('play') + esc(t('edTest')) + '</button><button class="btn small" data-eexp>' + gl('share') + esc(t('edExport')) + '</button>' +
      '<button class="btn small danger" data-edel>' + esc(t('edDelete')) + '</button><button class="btn primary" data-esave>' + esc(t('edSave')) + '</button></div></div></div></div></div>';
    var cv = $('[data-room]');
    function size() {
      var wrap = $('[data-wrap]'); if (!wrap) return;
      var w = wrap.clientWidth - 16, h = wrap.clientHeight - 16; if (h < 60) h = w * 9 / 16;
      var cw = Math.max(160, Math.min(w, h * 16 / 9)), ch = cw * 9 / 16, dpr = Math.min(2, root.devicePixelRatio || 1);
      cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      E.c = cv.getContext('2d'); E.k = cv.width / S.W; E.cv = cv;
    }
    E.size = size; size();
    function ctxBar() {
      var el = $('[data-ectx]'), h = '';
      if (E.tool === 'wall') h = '<span class="muted small">' + esc(t('edWallHelp')) + '</span>';
      else if (E.tool === 'start') h = '<span class="small">' + esc(t('edVel')) + '</span><div class="seg">' + vels.map(function (v, i) {
        var s = E.st.start, a = v[0] === s.vx && v[1] === s.vy;
        return '<button data-vel="' + i + '" aria-pressed="' + a + '">' + (v[0] || v[1] ? (v[0] < 0 ? '←' : '→') + (v[1] < 0 ? '↑' : '') + Math.round(Math.sqrt(v[0] * v[0] + v[1] * v[1])) : '0') + '</button>';
      }).join('') + '</div>';
      else if (E.tool === 'star') h = '<span class="muted small">' + esc(t('edMaxStars', { n: D.EDITOR_STARS })) + ' · ' + E.st.stars.length + '</span>';
      else if (E.tool === 'dev') h = '<div class="seg wrap">' + ST.Z4.map(function (id) { return '<button data-fd="' + id + '" aria-pressed="' + (E.fixDev === id) + '" title="' + esc(I.devName(id)) + '">' + A.deviceIcon(id) + '</button>'; }).join('') + '</div>';
      el.innerHTML = h;
      on('[data-vel]', 'click', function (e, b) { var v = vels[+b.dataset.vel]; esnap(); E.st.start.vx = v[0]; E.st.start.vy = v[1]; E.st.tested = false; ctxBar(); }, el);
      on('[data-fd]', 'click', function (e, b) { E.fixDev = b.dataset.fd; ctxBar(); }, el);
      $('[data-ebud]').textContent = t('edBudget', { n: E.st.budget });
    }
    E.ctxBar = ctxBar; ctxBar();
    function esnap() { E.undo.push(JSON.stringify({ terrain: E.st.terrain, fixed: E.st.fixed, stars: E.st.stars, start: E.st.start, goal: E.st.goal })); if (E.undo.length > 80) E.undo.shift(); }
    function q(e) { var r = cv.getBoundingClientRect(); return { x: Math.round((e.clientX - r.left) / r.width * S.W / 20) * 20, y: Math.round((e.clientY - r.top) / r.height * S.H / 20) * 20, rx: (e.clientX - r.left) / r.width * S.W, ry: (e.clientY - r.top) / r.height * S.H }; }
    function segDist(tt, x, y) { var ax = tt[0], ay = tt[1], bx = tt[2] - ax, by = tt[3] - ay, l2 = bx * bx + by * by, u = l2 ? Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / l2)) : 0; var dx = ax + bx * u - x, dy = ay + by * u - y; return Math.sqrt(dx * dx + dy * dy); }
    cv.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      var p = q(e); E.st.tested = false;
      if (E.tool === 'wall') { E.drag = { id: e.pointerId, x: p.x, y: p.y, x2: p.x, y2: p.y }; try { cv.setPointerCapture(e.pointerId); } catch (er) { } return; }
      esnap();
      if (E.tool === 'start') { E.st.start.x = p.x; E.st.start.y = p.y; AU.sfx('place'); }
      else if (E.tool === 'exit') { E.st.goal = { x: p.x, y: p.y, maxSpeed: 900 }; AU.sfx('place'); }
      else if (E.tool === 'star') { if (E.st.stars.length >= D.EDITOR_STARS) { E.undo.pop(); toast(t('edMaxStars', { n: D.EDITOR_STARS })); return; } E.st.stars.push([p.x, p.y]); AU.sfx('star'); }
      else if (E.tool === 'dev') { E.st.fixed.push({ d: E.fixDev, x: p.x, y: p.y, r: E.fixDev === 'D_FAN' ? 18 : 0, p: 0 }); AU.sfx('place'); }
      else if (E.tool === 'erase') {
        var best = null, bd = 40;
        E.st.stars.forEach(function (s, i) { var d = Math.hypot(s[0] - p.rx, s[1] - p.ry); if (d < bd) { bd = d; best = ['stars', i]; } });
        E.st.fixed.forEach(function (f, i) { var d = Math.hypot(f.x - p.rx, f.y - p.ry); if (d < bd + 20) { bd = d - 20; best = ['fixed', i]; } });
        E.st.terrain.forEach(function (tt, i) { var d = segDist(tt, p.rx, p.ry); if (d < bd) { bd = d; best = ['terrain', i]; } });
        if (best) { E.st[best[0]].splice(best[1], 1); AU.sfx('remove'); } else E.undo.pop();
      }
      ctxBar();
    });
    cv.addEventListener('pointermove', function (e) { var p = q(e); E.hover = p; if (E.drag && E.drag.id === e.pointerId) { E.drag.x2 = p.x; E.drag.y2 = p.y; } });
    function up(e) {
      if (!E.drag || E.drag.id !== e.pointerId) return;
      var d = E.drag; E.drag = null;
      if (Math.abs(d.x2 - d.x) + Math.abs(d.y2 - d.y) < 20) return;
      if (E.st.terrain.length >= 80) return;
      esnap(); E.st.terrain.push([d.x, d.y, d.x2, d.y2, 16]); AU.sfx('place');
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', function () { E.hover = null; });
    on('[data-et]', 'click', function (e, b) { E.tool = b.dataset.et; $$('[data-et]').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); AU.sfx('tap'); ctxBar(); });
    on('[data-eundo]', 'click', function () { var u = E.undo.pop(); if (!u) return; var o = JSON.parse(u); for (var k in o) E.st[k] = o[k]; AU.sfx('remove'); ctxBar(); });
    on('[data-bm]', 'click', function () { E.st.budget = Math.max(0, E.st.budget - 1); ctxBar(); });
    on('[data-bp]', 'click', function () { E.st.budget = Math.min(D.EDITOR_BUDGET, E.st.budget + 1); ctxBar(); });
    $('[data-name]').addEventListener('input', function (e) { E.st.name = e.target.value.slice(0, 40) || null; });
    on('[data-back]', 'click', function () { AU.sfx('tap'); E = null; showEditorList(); });
    on('[data-etest]', 'click', function () {
      if (!E.st.goal) { toast(t('edNeedExit')); AU.sfx('deny'); return; }
      var stg = E.st; stg.allowed = ST.Z4.slice();
      openPlay(stg, 'edtest', { back: function () { openEditor(stg); }, pl: E.testPl || [] });
    });
    on('[data-esave]', 'click', function () {
      var r = G.saveSlot(save, E.st);
      if (!r.ok) { toast(r.reason === 'exit' ? t('edNeedExit') : t('edFull')); AU.sfx('deny'); return; }
      E.st.id = r.stage.id; persist(); toast(t('edSaved')); AU.sfx('place');
      announce(G.progressAch(save, achOpts())); persist();
    });
    on('[data-eexp]', 'click', function () {
      if (!E.st.goal) { toast(t('edNeedExit')); return; }
      var code = G.stageCode(G.cleanStage(E.st));
      var w = openModal('<h2>' + esc(t('edExport')) + '</h2><textarea rows="4" readonly data-code>' + esc(code) + '</textarea>' + (E.st.tested ? '' : '<p class="muted small">' + esc(t('edTestHint')) + '</p>') +
        '<div class="row end"><button class="btn ghost" data-close>' + esc(t('close')) + '</button><button class="btn primary" data-copy>' + gl('copy') + esc(t('copy')) + '</button></div>', { cls: 'small' });
      $('[data-copy]', w).addEventListener('click', function () { $('[data-code]', w).select(); copyText(code); save.editor.exported++; save.shared++; announce(G.progressAch(save, achOpts())); persist(); });
    });
    on('[data-edel]', 'click', function () {
      confirmBox(t('edDeleteAsk'), t('edDelete'), function () {
        save.editor.slots = save.editor.slots.filter(function (x) { return x.id !== E.st.id; }); persist(); E = null; showEditorList();
      }, { danger: true });
    });
    E.last = 0;
    if (E.raf) root.cancelAnimationFrame(E.raf);
    E.raf = root.requestAnimationFrame(edFrame);
  }
  function edFrame(ts) {
    if (!E || screen !== 'editor') return;
    var dt = E.last ? Math.min(0.1, (ts - E.last) / 1000) : 0; E.last = ts; E.t += dt;
    var c = E.c, st = E.st;
    if (c) {
      c.setTransform(E.k, 0, 0, E.k, 0, 0);
      A.backdrop(c, st.zone, { grid: true });
      A.terrain(c, st.terrain);
      if (E.drag) { c.save(); c.globalAlpha = 0.6; A.terrain(c, [[E.drag.x, E.drag.y, E.drag.x2, E.drag.y2, 16]]); c.restore(); }
      var items = st.fixed.map(function (p) { return { d: p.d, x: p.x, y: p.y, r: p.r, p: p.p, fixed: true }; }), dark = A.portalDark(items);
      A.portalLinks(c, items);
      items.forEach(function (it, i) { A.device(c, it, { dark: dark[i], t: reduceMotion ? 0 : E.t }); });
      A.goal(c, st.goal, reduceMotion ? 0 : E.t);
      A.start(c, st.start);
      A.ball(c, st.start.x, st.start.y);
      A.stars(c, st.stars, null, reduceMotion ? 0 : E.t);
      if (E.hover && !E.drag) { c.save(); c.strokeStyle = 'rgba(232,240,255,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(E.hover.x, E.hover.y, 10, 0, Math.PI * 2); c.stroke(); c.restore(); }
    }
    E.raf = root.requestAnimationFrame(edFrame);
  }

  /* ---------- how to play · records · achievements ---------- */
  function showHow() {
    var f = full();
    openModal('<div class="head"><h2>' + esc(t('guide')) + '</h2><button class="btn small" data-close>' + esc(t('close')) + '</button></div>' +
      '<div class="how-nexi">' + A.nexi('idle') + '</div><ol class="how">' + [1, 2, 3, 4, 5].map(function (n) { return '<li>' + esc(t('how' + n)) + '</li>'; }).join('') + '</ol>' +
      '<h3>' + esc(t('edDevices')) + '</h3><ul class="dev-list">' + D.DEVICES.map(function (d) {
        var lock = !GATE.canDevice(d.id);
        return '<li class="' + (lock ? 'locked' : '') + '">' + A.deviceIcon(d.id) + '<div><b>' + esc(I.devName(d.id)) + '</b> <span class="chip">' + esc(t('costN', { n: d.cost })) + '</span>' + (lock ? ' <span class="chip">' + gl('lock') + esc(t('fullOnly')) + '</span>' : '') + '<br><span class="muted small">' + esc(L(I.DEV[d.id].d)) + '</span></div></li>';
      }).join('') + '</ul><p class="muted small">' + esc(t('keys')) + '</p>', { label: t('guide') });
    void f;
  }
  function showRecords() {
    var rows = ST.STAGES.filter(function (s) { var r = G.rec(save, s.id); return r && r.s1; }).map(function (s) {
      var r = G.rec(save, s.id);
      return '<tr><td>' + esc(s.id) + '</td><td>' + esc(stageName(s)) + '</td><td class="st">' + '★'.repeat(G.starsOf(r)) + '</td><td>' + esc(r.minCost) + ' / ' + esc(s.budget) + '</td><td>' + esc(secs(r.bestTimeMs)) + '</td></tr>';
    }).join('');
    openModal('<div class="head"><h2>' + esc(t('records')) + '</h2><button class="btn small" data-close>' + esc(t('close')) + '</button></div>' +
      '<div class="rec-grid"><div><b>' + G.totalStars(save) + '</b><small>' + esc(t('recStars')) + '</small></div><div><b>' + G.clearedCount(save) + '</b><small>' + esc(t('recCleared')) + '</small></div>' +
      '<div><b>' + save.progress.runs + '</b><small>' + esc(t('recRuns')) + '</small></div><div><b>' + Object.keys(save.challenges).length + '</b><small>' + esc(t('recChallenges')) + '</small></div>' +
      '<div><b>' + fmtTime(save.playedSeconds || 0) + '</b><small>' + esc(t('playTime', { t: '' }).trim()) + '</small></div></div>' +
      '<h3>' + esc(t('recMin')) + '</h3>' + (rows ? '<div class="table-wrap"><table class="rec"><tbody>' + rows + '</tbody></table></div>' : '<p class="muted">' + esc(t('noRecord')) + '</p>'), { label: t('records') });
  }
  function showAchievements() {
    var pend = save.trial.pendingAchievements;
    openModal('<div class="head"><h2>' + esc(t('achievements')) + '</h2><button class="btn small" data-close>' + esc(t('close')) + '</button></div><ul class="ach-list">' + D.ACHIEVEMENTS.map(function (a) {
      var got = save.achievements.indexOf(a.id) >= 0, wait = pend.indexOf(a.id) >= 0, hide = a.hidden && !got && !wait;
      return '<li class="' + (got ? 'got' : wait ? 'wait' : '') + '">' + gl(got ? 'trophy' : 'lock') + '<div><b>' + esc(hide ? t('achHidden') : L(I.ACH[a.id].name)) + '</b><br><span class="muted small">' + esc(hide ? '???' : L(I.ACH[a.id].d)) + '</span>' +
        (wait ? '<br><span class="chip">' + esc(t('pendingAch', { n: 1 })) + '</span>' : '') + '</div></li>';
    }).join('') + '</ul>', { label: t('achievements') });
  }

  /* ---------- settings ---------- */
  function showSettings() {
    var s = save.settings;
    function seg(key, vals, cur) { return '<div class="seg">' + vals.map(function (v) { return '<button data-seg="' + key + '" data-v="' + v[0] + '" aria-pressed="' + (String(cur) === String(v[0])) + '">' + esc(v[1]) + '</button>'; }).join('') + '</div>'; }
    function sw(key, val) { return '<button class="switch" role="switch" data-sw="' + key + '" aria-checked="' + !!val + '"></button>'; }
    var body = '<div class="head"><h2>' + esc(t('settings')) + '</h2><button class="btn small" data-close>' + esc(t('close')) + '</button></div>' +
      '<div class="set-row"><label>' + esc(t('language')) + '</label>' + seg('locale', I.LANGS.map(function (l) { return [l[0], l[1]]; }), I.get()) + '</div>' +
      '<div class="set-row"><label>' + esc(t('textSize')) + '</label>' + seg('textScale', [[1, 'A'], [1.25, 'A+'], [1.5, 'A++']], s.textScale || 1) + '</div>' +
      '<div class="set-row"><label>' + esc(t('playSpeed')) + '</label>' + seg('speed', [[1, '1x'], [0.5, '0.5x'], [0.25, '0.25x']], s.speed || 1) + '</div>' +
      '<div class="set-row"><label>' + esc(t('trailCount')) + '</label>' + seg('trailCount', [[0, '0'], [1, '1'], [2, '2'], [3, '3']], s.trailCount == null ? 3 : s.trailCount) + '</div>' +
      '<div class="set-row"><label>' + esc(t('reduceMotion')) + '</label>' + sw('reduceMotion', reduceMotion) + '</div>' +
      '<div class="set-row"><label>' + esc(t('grid')) + '</label>' + sw('grid', s.grid !== false) + '</div>' +
      '<div class="set-row"><label>' + esc(t('sound')) + '</label>' + sw('sfx', s.sfx) + '</div>' +
      '<div class="set-row"><label>' + esc(t('music')) + '</label>' + sw('music', s.music) + '</div>' +
      '<div class="set-row"><label>' + esc(t('volume')) + '</label><input type="range" min="0" max="1" step="0.05" value="' + s.volume + '" data-vol></div>' +
      '<p class="muted small">' + esc(t('edition')) + ': ' + esc(ENT.isDemoBuild() && !full() ? t('edDemo') : t('edFull')) + ' · v' + esc(D.CONTENT_VERSION) + (St.persistent ? '' : ' · ' + esc(t('saveWarn'))) + '</p>' +
      '<div class="row wrap">' + (ENT.isDemoBuild() && !full() ? '<button class="btn small" data-restore>' + esc(t('storeRestore')) + '</button>' : '') +
      (screen === 'play' || screen === 'editor' ? '' : '<button class="btn small danger" data-reset>' + esc(t('resetSave')) + '</button>') + '</div>' +
      '<p class="muted small" style="margin-top:12px">' + esc(t('keys')) + '</p>';
    var w = openModal(body, { label: t('settings'), onClose: refreshScreen });
    on('[data-seg]', 'click', function (e, b) {
      var k = b.dataset.seg; s[k] = k === 'locale' ? b.dataset.v : +b.dataset.v;
      if (k === 'speed' && P) P.speed = s.speed;
      if (k === 'trailCount' && P) while (P.trails.length > s.trailCount) P.trails.shift();
      applySettings(); persist(); closeModal(true); showSettings();
    }, w);
    on('[data-sw]', 'click', function (e, b) {
      var k = b.dataset.sw, v = b.getAttribute('aria-checked') !== 'true';
      s[k] = v; if (k === 'reduceMotion' && v && P) P.speed = 0.25;
      applySettings(); persist(); b.setAttribute('aria-checked', v);
      if (k === 'music') { if (v) playMusic(musicWant || 'title'); else AU.stopMusic(); }
    }, w);
    $('[data-vol]', w).addEventListener('input', function (e) { s.volume = +e.target.value; applySettings(); });
    $('[data-vol]', w).addEventListener('change', function () { persist(); AU.sfx('tap'); });
    var rs = $('[data-reset]', w); if (rs) rs.addEventListener('click', function () { confirmBox(t('resetAsk'), t('resetSave'), function () { save = St.wipe(); closeAll(); toast(t('resetDone')); showTitle(); }, { danger: true }); });
    var rp = $('[data-restore]', w); if (rp) rp.addEventListener('click', function () { closeModal(true); restorePurchase(); });
  }
  function refreshScreen() {
    if (screen === 'title') showTitle();
    else if (screen === 'zones') showZones();
    else if (screen === 'stages') showStages(lastZone);
    else if (screen === 'sandbox') showSandbox();
    else if (screen === 'challenge') showChallenges();
    else if (screen === 'editor-list') showEditorList();
    else if (screen === 'play' && P) { var keep = P; var sel = P.sel; renderPlay(); P.sel = sel; void keep; }
    else if (screen === 'editor' && E) openEditor(E.st);
  }

  /* ---------- keyboard ---------- */
  doc.addEventListener('keydown', function (e) {
    if (modalStack.length) {
      if (e.key === 'Escape' && !modalStack[modalStack.length - 1].sticky) { e.preventDefault(); closeModal(); }
      return;
    }
    var tag = (e.target && e.target.tagName) || '';
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    var k = e.key;
    if (screen === 'play' && P) {
      if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'Z')) { e.preventDefault(); undo(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (k === ' ' || k === 'Spacebar') { e.preventDefault(); toggleRun(); return; }
      if (P.running) { if (k === 'Escape') { e.preventDefault(); endRun(true); } return; }
      if (/^[1-9]$/.test(k)) { var id = P.tray[+k - 1]; if (id) { e.preventDefault(); pickTool(id); } return; }
      if (k === 'q' || k === 'Q') { e.preventDefault(); rotateSel(-1); return; }
      if (k === 'e' || k === 'E') { e.preventDefault(); rotateSel(1); return; }
      if (k === 'Delete' || k === 'Backspace') { if (P.sel >= 0) { e.preventDefault(); removeSel(); } return; }
      var step = e.shiftKey ? 20 : 1;
      if (k === 'ArrowLeft') { e.preventDefault(); nudge(-step, 0); return; }
      if (k === 'ArrowRight') { e.preventDefault(); nudge(step, 0); return; }
      if (k === 'ArrowUp') { e.preventDefault(); nudge(0, -step); return; }
      if (k === 'ArrowDown') { e.preventDefault(); nudge(0, step); return; }
      if (k === 'Escape') { e.preventDefault(); if (P.sel >= 0 || P.tool) { P.sel = -1; P.tool = null; updateBars(); } else leavePlay(); return; }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === 'Escape') {
      var b = $('[data-back]'); if (b) { e.preventDefault(); b.click(); }
    }
  });
  var resizeT = null;
  root.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () {
      if (screen === 'play' && P) sizeCanvas();
      else if (screen === 'editor' && E && E.size) E.size();
      else if (screen === 'stages' || screen === 'sandbox' || screen === 'challenge' || screen === 'editor-list') drawThumbs(app);
    }, 150);
  });

  doc.addEventListener('visibilitychange', function () { if (doc.hidden) { persist(); AU.suspend(); } else AU.resume(); });
  root.addEventListener('pagehide', persist);
  setInterval(function () { if (!doc.hidden) save.playedSeconds = (save.playedSeconds || 0) + 1; }, 1000);

  /* ---------- boot ---------- */
  applySettings();
  if (full() && save.trial.mode !== 'full') { var got0 = G.adoptPending(save); if (got0.length) setTimeout(function () { toast(t('achAdopted', { n: got0.length }), 3600); }, 600); persist(); }
  ENT.init().then(function () { if (screen === 'title') showTitle(); });
  ENT.onChange(function (ok) { if (ok && save.trial.mode !== 'full') { G.adoptPending(save); persist(); } if (screen === 'title') showTitle(); });
  showTitle();
  var stt = St.status();
  if (stt === 'recovered') toast(t('saveRecovered'), 5000);
  if (stt === 'corrupt') toast(t('saveCorrupt'), 5000);
  if (!St.persistent) toast(t('saveWarn'), 5000);

  // no service worker on localhost (development) unless ?sw=1, and none inside a host page's frame (itch.io)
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

  root.ORB_APP = {
    state: function () { return { save: save, P: P, E: E, screen: screen }; },
    showTitle: showTitle, showZones: showZones, showStages: showStages, startStage: function (id) { startStage(ST.BY_ID[id]); },
    openPlay: openPlay, toggleRun: toggleRun, place: function (id, x, y) { place(id, x, y); }, showGate: showGate, showSandbox: showSandbox,
    showChallenges: showChallenges, showEditorList: showEditorList, openEditor: openEditor, showSettings: showSettings,
    skip: function () { if (P && P.running && P.res) P.step = P.res.steps; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
