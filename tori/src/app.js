/* TORI'S REPAIR SHOP — the app: title, the morning shop, briefs, the workbench (parts · wires · tools · notes · test run),
 * delivering, memories, codex, achievements, settings, the trial gate and the ending.
 * Rules live in game.js / sim.js, saving in store.js, unlocking in entitlement.js; this file only wires them to the screen. */
(function (root) {
  'use strict';
  var S = root.TS_SIM, R = root.TS_REPAIRS, K = root.TS_CONTENT, D = root.TS_DATA, I = root.TS_I18N, G = root.TS_GAME;
  var A = root.TS_ART, AU = root.TS_AUDIO, St = root.TS_STORE, ENT = root.TS_ENT, GATE = root.TS_GATE, PF = root.TS_PROOFS;
  var doc = root.document, html = doc.documentElement;

  /* ---------- helpers ---------- */
  function t(k, v) { return I.t(k, v); }
  function L(a) { return I.pick(a); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, el) { return (el || doc).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function fmtTime(sec) { var h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60; return (h ? h + 'h ' : '') + m + 'm'; }
  function won(n) { return '₩' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function starStr(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }
  function nest(svgStr, x, y, w, h, extra) { return svgStr.replace('<svg ', '<svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" ' + (extra || '')); }
  function partName(pid) { return L(I.PARTS[pid].name); }
  function itemName(id) { var s = L(K.ITEMS[id]); return I.get() === 'en' ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  var reduceMotion = false;

  /* ---------- save ---------- */
  var known = { repairs: {}, memories: {}, customers: {}, items: {} };
  R.REPAIRS.forEach(function (r) { known.repairs[r.id] = 1; });
  Object.keys(K.MEMORIES).forEach(function (k) { known.memories[K.MEMORIES[k].id] = 1; });
  Object.keys(K.CUSTOMERS).forEach(function (k) { known.customers[k] = 1; });
  Object.keys(K.ITEMS).forEach(function (k) { known.items[k] = 1; });
  var save = St.load({ known: known, contentVersion: D.CONTENT_VERSION });

  function applySettings() {
    var s = save.settings;
    I.set(s.locale || I.detect());
    reduceMotion = s.reduceMotion == null ? !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) : !!s.reduceMotion;
    html.classList.toggle('reduce-motion', reduceMotion);
    html.classList.remove('pal-cvd', 'pal-mono');
    if (s.palette === 'cvd' || s.palette === 'mono') html.classList.add('pal-' + s.palette);
    html.style.setProperty('--scale', s.textScale || 1);
    AU.set({ master: s.volume, sfx: s.sfx, music: s.music });
    doc.title = t('title') + (I.get() === 'en' ? '' : ' — Tori’s Repair Shop');
  }
  var B = null; // the open workbench
  function sessForSave(sess) {
    var c = JSON.parse(JSON.stringify(sess));
    c.undo = c.undo.slice(-30); c.redo = [];
    return c;
  }
  function persist() {
    if (B && !B.delivered) save.currentRepair = sessForSave(B.sess);
    St.save();
  }
  var saveTimer = null;
  function scheduleSave() { clearTimeout(saveTimer); saveTimer = setTimeout(persist, 1200); }

  /* ---------- music ---------- */
  var musicWant = null;
  function playMusic(name) { musicWant = name; if (save.settings.music && audioReady) AU.music(name); else if (!save.settings.music) AU.stopMusic(); }
  var audioReady = false;
  function firstGesture() {
    if (audioReady) return;
    audioReady = true; AU.unlock();
    if (musicWant) playMusic(musicWant);
  }
  doc.addEventListener('pointerdown', firstGesture, true);
  doc.addEventListener('keydown', firstGesture, true);

  /* ---------- toast & modal ---------- */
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
    $$('[data-close]', wrap).forEach(function (b) { b.addEventListener('click', function () { closeModal(); }); });
    setTimeout(function () { var f = $('[autofocus]', wrap) || $('button, [href], input, select, textarea', wrap) || $('.modal-card', wrap); if (f) f.focus(); }, 30);
    return wrap;
  }
  function closeModal(silent) {
    var m = modalStack.pop(); if (!m) return;
    m.el.remove();
    if (m.prev && m.prev.focus && doc.body.contains(m.prev)) { try { m.prev.focus(); } catch (e) { } }
    if (m.onClose && !silent) m.onClose();
  }
  function closeAll() { while (modalStack.length) closeModal(true); }
  function confirmBox(msg, okLabel, onOk, o) {
    o = o || {};
    var w = openModal('<p class="confirm-msg">' + esc(msg) + '</p><div class="row end"><button class="btn ghost" data-no>' + esc(o.noLabel || t('cancel')) + '</button><button class="btn ' + (o.danger ? 'danger' : 'primary') + '" data-ok autofocus>' + esc(okLabel || t('ok')) + '</button></div>', { cls: 'small', label: msg, sticky: !!o.sticky });
    $('[data-ok]', w).addEventListener('click', function () { closeModal(true); onOk(); });
    $('[data-no]', w).addEventListener('click', function () { closeModal(true); if (o.onNo) o.onNo(); });
  }

  /* ---------- labels ---------- */
  function nodeOf(item, id) { return S.allNodes(item).filter(function (n) { return n.id === id; })[0]; }
  function nodeLabel(item, id) {
    var n = item.nodes.filter(function (x) { return x.id === id; })[0];
    if (n) {
      if (n.type === 'OUT') { var many = item.nodes.filter(function (x) { return x.type === 'OUT'; }).length > 1; return L(I.SHOWS[n.show]) + (many ? ' ' + id : ''); }
      if (n.type === 'PWR') return t('nodePower');
      return t('nodeJ') + ' ' + id;
    }
    return id.toUpperCase();
  }
  function wireLabel(item, k) { return k.split('|').map(function (id) { return nodeLabel(item, id); }).join('–'); }
  function goalText(item, g) {
    var o = nodeLabel(item, g.n), s, extra = [];
    if (g.type === 'steady') s = t('gSteady', { o: o, v: g.v });
    else if (g.type === 'silent') s = t('gSilent', { o: o });
    else if (g.type === 'edges') {
      s = g.count === 1 ? t('gEdge1', { o: o }) : t('gEdges', { o: o, n: g.count });
      if (g.at != null) extra.push(t('gAt', { t: g.at }));
      if (g.period != null) extra.push(t('gPer', { p: g.period }));
      if (g.min != null) extra.push(t('gMin', { m: g.min }));
    } else s = o;
    if (g.to != null) extra.push(t('gRange', { a: g.from || 0, b: g.to }));
    else if (g.from) extra.push(t('gFrom', { a: g.from }));
    return s + (extra.length ? ' · ' + extra.join(' · ') : '');
  }
  function expectText(r) {
    var g = r.goal, e, a;
    if (g.type === 'steady') { e = String(g.v); a = t('valW', { t: r.at, v: r.measured }); }
    else if (g.type === 'silent') { e = '0'; a = t('valW', { t: r.at, v: r.measured }); }
    else if (r.why === 'count') { e = t('edgesW', { n: g.count }); a = t('edgesW', { n: r.measured }); }
    else if (r.why === 'at') { e = t('atW', { t: g.at }); a = t('atW', { t: r.edges[0] }); }
    else if (r.why === 'period') { e = t('gapW', { g: g.period }); a = t('gapW', { g: r.gaps.join(', ') }); }
    else { e = t('peakW', { p: '≥ ' + g.min }); a = t('peakW', { p: Math.min.apply(null, r.peaks) }); }
    return t('expected', { e: e, a: a });
  }
  function goalsList(item, r) { return '<ul class="goals">' + r.goals.map(function (g) { return '<li>' + esc(goalText(item, g)) + '</li>'; }).join('') + '</ul>'; }
  function starSum() { var s = 0; Object.keys(save.progress.stars).forEach(function (k) { s += save.progress.stars[k]; }); return s; }
  function done(id) { return save.progress.completed.indexOf(id) >= 0; }

  /* ---------- screens ---------- */
  var app = $('#app'), screen = 'title';

  function showTitle() {
    screen = 'title'; stopTest(); closeAll(); B = null;
    var season = G.currentSeason(save), going = save.progress.completed.length > 0 || !!save.currentRepair;
    var ed = ENT.isDemoBuild() ? (ENT.isFullUnlocked() ? t('edFull') : t('edDemo')) : t('edFull');
    app.innerHTML =
      '<main class="title-screen">' +
        '<div class="title-art" aria-hidden="true">' + A.shop(save.progress.endingSeen ? 'winter' : season, { fixed: save.progress.endingSeen }) + '</div>' +
        '<div class="title-inner">' +
          '<p class="kicker">QROOM · G02</p>' +
          '<h1 class="title-logo">' + esc(t('title')) + '</h1>' +
          '<p class="title-sub">' + esc(t('titleSub')) + '</p>' +
          '<p class="tagline">' + esc(t('tagline')) + '</p>' +
          '<div class="title-menu">' +
            '<button class="btn primary big" data-act="shop" autofocus>' + esc(going ? t('cont') : t('start')) +
              (going ? '<small>' + esc(t('morning', { s: t(season) })) + ' · ★ ' + starSum() + '</small>' : '') + '</button>' +
            '<div class="row wrap center">' +
              '<button class="btn ghost" data-act="codex">' + esc(t('codex')) + ' <b>' + Math.round(G.codexRatio(save) * 100) + '%</b></button>' +
              '<button class="btn ghost" data-act="ach">' + esc(t('achievements')) + ' <b>' + save.achievements.length + '/' + D.ACHIEVEMENTS.length + '</b></button>' +
              '<button class="btn ghost" data-act="howto">' + esc(t('guide')) + '</button>' +
              '<button class="btn ghost" data-act="settings">' + esc(t('settings')) + '</button>' +
            '</div>' +
          '</div>' +
          '<p class="title-foot">' + esc(ed) + ' · ' + esc(t('playTime', { t: fmtTime(save.playedSeconds) })) + ' · <a href="../">QROOM</a></p>' +
        '</div>' +
      '</main>';
    $$('[data-act]', app).forEach(function (b) {
      b.addEventListener('click', function () {
        AU.ui('tap');
        var a = b.getAttribute('data-act');
        if (a === 'shop') showShop();
        else if (a === 'codex') showCodex();
        else if (a === 'ach') showAchievements();
        else if (a === 'howto') showHowto();
        else if (a === 'settings') showSettings();
      });
    });
    playMusic(season);
    var f = $('[autofocus]', app); if (f) f.focus();
  }

  /* ----- the morning shop ----- */
  var shopTab = null, resumeAsked = false;
  function jobState(r) {
    if (!G.repairOpen(save, r)) return 'closed';
    if (!ENT.canPlay(D.repairCid(r.id))) return 'paid';
    return done(r.id) ? 'done' : 'new';
  }
  function showShop(tab) {
    screen = 'shop'; stopTest(); closeAll(); B = null;
    var p = save.progress, tabs = D.SEASONS.slice();
    if (p.hiddenUnlocked.length) tabs.push('hidden');
    if (tab) shopTab = tab;
    if (!shopTab || (shopTab === 'hidden' ? !p.hiddenUnlocked.length : !G.seasonOpen(save, shopTab))) shopTab = G.currentSeason(save);
    var list = G.bySeason(shopTab);
    var cards = list.map(function (r) {
      var st = jobState(r), C = K.CUSTOMERS[r.cust], stars = p.stars[r.id] || 0, badge = '', sub = '';
      if (st === 'done') sub = '<span class="stars" aria-label="' + stars + '/3">' + starStr(stars) + '</span>';
      else if (st === 'new') sub = '<span class="tag new">' + esc(t('new_')) + '</span>';
      else if (st === 'paid') sub = '<span class="tag">🔒 ' + esc(t('lockedJob')) + '</span>';
      else sub = '<span class="tag">' + esc(r.final ? t('finalLocked') : r.hidden === 'H1' ? t('hiddenLocked') + ' · ' + t('h1Hint') : r.hidden === 'H2' ? t('hiddenLocked') + ' · ' + t('h2Hint') : t('locked')) + '</span>';
      if (r.master) badge += '<span class="tag master">' + esc(t('master')) + '</span>';
      if (r.final) badge += '<span class="tag master">' + esc(t('finalJob')) + '</span>';
      if (r.free && ENT.isDemoBuild() && !ENT.isFullUnlocked()) badge += '<span class="tag free">' + esc(t('free')) + '</span>';
      var hiddenName = st === 'closed' && r.hidden;
      return '<button class="job ' + st + '" data-job="' + r.id + '"' + (st === 'closed' ? ' aria-disabled="true"' : '') + '>' +
        '<span class="job-who">' + (hiddenName ? '<span class="qmark">?</span>' : A.customer(r.cust, '', '')) + '</span>' +
        '<span class="job-item">' + (hiddenName ? '' : A.item(r.itemId)) + '</span>' +
        '<span class="job-txt"><b>' + esc(hiddenName ? '???' : itemName(r.itemId)) + '</b><span class="muted small">' + esc(hiddenName ? '' : L(C.name)) + '</span>' + badge + sub + '</span>' +
      '</button>';
    }).join('');
    var tabBtns = tabs.map(function (s) {
      var open = s === 'hidden' || G.seasonOpen(save, s);
      return '<button role="tab" class="season-tab s-' + s + '" data-tab="' + s + '" aria-selected="' + (s === shopTab) + '"' + (open ? '' : ' aria-disabled="true" title="' + esc(t('seasonLocked', { s: t(D.SEASONS[D.SEASONS.indexOf(s) - 1]) })) + '"') + '>' +
        (open ? '' : '🔒 ') + esc(t(s)) + (s === 'hidden' ? '' : ' <small>' + G.doneIn(save, s) + '/8</small>') + '</button>';
    }).join('');
    var prog = shopTab === 'hidden' ? '' : t('seasonProgress', { n: G.doneIn(save, shopTab) });
    app.innerHTML =
      '<main class="shop s-' + shopTab + '">' +
        '<header class="topbar"><button class="icon-btn" data-go="title" aria-label="' + esc(t('toTitle')) + '">←</button>' +
          '<div class="top-title"><span class="kicker">' + esc(t('title')) + '</span><b>' + esc(shopTab === 'hidden' ? t('hidden') : t('morning', { s: t(shopTab) })) + '</b></div>' +
          '<button class="icon-btn" data-go="codex" aria-label="' + esc(t('codex')) + '">📖</button>' +
          '<button class="icon-btn" data-go="ach" aria-label="' + esc(t('achievements')) + '">🏅</button>' +
          '<button class="icon-btn" data-go="settings" aria-label="' + esc(t('settings')) + '">⚙</button></header>' +
        '<div class="shop-hero"><div class="shop-art">' + A.shop(shopTab === 'hidden' ? 'hidden' : shopTab, { fixed: p.endingSeen, label: t('title') }) + '</div>' +
          (p.endingSeen ? '' : '<p class="mclock-note">🕰 ' + esc(t('motherClock')) + '</p>') + '</div>' +
        '<nav class="season-tabs" role="tablist">' + tabBtns + '</nav>' +
        '<section class="jobs-wrap"><div class="jobs-head"><h2>' + esc(t('todayJobs')) + '</h2><span class="muted small">' + esc(prog) + '</span></div>' +
          '<div class="jobs">' + cards + '</div></section>' +
      '</main>';
    $$('[data-go]', app).forEach(function (b) {
      b.addEventListener('click', function () {
        AU.ui('tap'); var g = b.getAttribute('data-go');
        if (g === 'title') showTitle(); else if (g === 'codex') showCodex(); else if (g === 'ach') showAchievements(); else showSettings();
      });
    });
    $$('[data-tab]', app).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-disabled') === 'true') { toast(b.getAttribute('title')); return; }
        AU.ui('tap'); showShop(b.getAttribute('data-tab'));
        var f = $('[data-tab="' + shopTab + '"]', app); if (f) f.focus();
      });
    });
    $$('[data-job]', app).forEach(function (b) { b.addEventListener('click', function () { openJob(R.BY_ID[b.getAttribute('data-job')]); }); });
    playMusic(shopTab);
    if (save.currentRepair && !resumeAsked) {
      resumeAsked = true;
      var cr = save.currentRepair, rr = R.BY_ID[cr.repairId];
      if (rr && jobState(rr) !== 'closed' && jobState(rr) !== 'paid') {
        confirmBox(t('resume') + '\n' + itemName(rr.itemId) + ' · ' + L(K.CUSTOMERS[rr.cust].name), t('resumeYes'), function () { startRepair(rr, cr); },
          { noLabel: t('resumeNo'), onNo: function () { save.currentRepair = null; persist(); } });
      } else { save.currentRepair = null; persist(); }
    }
  }
  function openJob(r) {
    var st = jobState(r);
    if (st === 'closed') { toast(r.final ? t('finalLocked') : r.hidden ? t('hiddenLocked') : t('locked')); return; }
    AU.ui('tap');
    if (st === 'paid') {
      if (GATE.shouldShowGate(save)) { save.gateShown = true; persist(); showGate(); }
      else showStore();
      return;
    }
    showBrief(r);
  }

  /* ----- the brief ----- */
  function showBrief(r) {
    G.seeBrief(save, r); persist();
    var C = K.CUSTOMERS[r.cust], item = R.ITEMS[r.itemId], wasDone = done(r.id), stars = save.progress.stars[r.id] || 0;
    var unlock = r.unlock && R.UNLOCKS[r.unlock] === r.id ? '<p class="unlock-line">' + A.partIcon(r.unlock) + ' ' + esc(t('unlockPart', { p: partName(r.unlock) })) + '</p>' : '';
    var w = openModal(
      '<div class="brief">' +
        '<div class="brief-who"><div class="portrait-lg">' + A.customer(r.cust, 'worried', L(C.name)) + '</div>' +
          '<div><p class="kicker">' + esc(t('brief')) + (r.master ? ' · ' + esc(t('master')) : '') + (r.final ? ' · ' + esc(t('finalJob')) : '') + '</p>' +
          '<h2>' + esc(L(C.name)) + '</h2><p class="muted small">' + esc(L(C.role)) + '</p></div></div>' +
        '<blockquote class="say">' + esc(L(K.SAY[r.id])) + '</blockquote>' +
        '<div class="brief-item"><div class="item-lg">' + A.item(r.itemId, null, itemName(r.itemId)) + '<p>' + esc(itemName(r.itemId)) + '</p></div>' +
          '<div class="brief-goals"><h3>' + esc(t('goals')) + '</h3>' + goalsList(item, r) +
          '<p class="small muted">' + esc(t('safety')) + '<br>' + esc(t('budgetLine', { n: G.budget(r, save.settings.assistBudget) })) + (save.settings.assistBudget ? ' · ' + esc(t('assistOn')) : '') + '<br>' + esc(t('tickNote')) + '</p>' + unlock + '</div></div>' +
        (wasDone ? '<p class="best">' + esc(t('bestStars')) + ' <span class="stars">' + starStr(stars) + '</span></p>' : '') +
        '<div class="row end wrap">' +
          (wasDone ? '<button class="btn ghost" data-mem>' + esc(t('reread')) + '</button>' : '') +
          '<button class="btn ghost" data-close>' + esc(t('leaveIt')) + '</button>' +
          '<button class="btn primary" data-go autofocus>' + esc(wasDone ? t('replay') : t('toBench')) + '</button>' +
        '</div>' +
      '</div>', { cls: 'wide', label: t('brief') });
    $('[data-go]', w).addEventListener('click', function () { AU.ui('tap'); startRepair(r); });
    var m = $('[data-mem]', w); if (m) m.addEventListener('click', function () { showMemory(r.id); });
  }

  /* ---------- the workbench ---------- */
  var TOOLS = ['meter', 'steth', 'lens', 'magnet'], TOOL_ICON = { meter: '🔌', steth: '🩺', lens: '🔍', magnet: '🧲' };
  function startRepair(r, resumeSess) {
    closeAll();
    var sess = resumeSess ? JSON.parse(JSON.stringify(resumeSess)) : G.newSession(r, { assist: save.settings.assistBudget });
    sess.undo = sess.undo || []; sess.redo = sess.redo || [];
    sess.notes = sess.notes || { causes: [], memo: '', records: [] };
    B = { r: r, item: R.ITEMS[r.itemId], sess: sess, sel: null, tool: null, wireFrom: null, testing: false, hint: null, avail: GATE.availableParts(r.parts), delivered: false };
    screen = 'bench';
    persist();
    renderBench();
    playMusic(r.season === 'hidden' ? 'hidden' : r.season);
    if (!save.howtoSeen) { save.howtoSeen = true; persist(); showHowto(); }
  }
  function renderBench() {
    var r = B.r, C = K.CUSTOMERS[r.cust];
    app.innerHTML =
      '<main class="bench s-' + r.season + '">' +
        '<header class="topbar bench-top">' +
          '<button class="icon-btn" data-b="back" aria-label="' + esc(t('toShop')) + '">←</button>' +
          '<div class="top-title"><span class="kicker">' + esc(t('bench')) + ' · ' + esc(L(C.name)) + '</span><b>' + esc(itemName(r.itemId)) + '</b></div>' +
          '<span class="chip" id="pcount"></span>' +
          '<button class="icon-btn" data-b="undo" aria-label="' + esc(t('undo')) + '" title="' + esc(t('undo')) + ' (Ctrl+Z)">↶</button>' +
          '<button class="icon-btn" data-b="redo" aria-label="' + esc(t('redo')) + '" title="' + esc(t('redo')) + '">↷</button>' +
          '<button class="icon-btn" data-b="reset" aria-label="' + esc(t('reset')) + '" title="' + esc(t('reset')) + '">⟲</button>' +
          '<button class="icon-btn notes-btn" data-b="notes" aria-label="' + esc(t('notes')) + '" aria-expanded="false">📝</button>' +
          '<button class="btn primary test-btn" data-b="test">▶ ' + esc(t('test')) + '</button>' +
        '</header>' +
        '<section class="bench-main">' +
          '<div class="board-wrap"><svg id="board" class="board" role="group" aria-label="' + esc(t('viewBoard')) + '"></svg></div>' +
          '<p id="readout" class="readout" aria-live="polite"></p>' +
          '<div class="controls">' +
            '<div class="tools" role="toolbar" aria-label="' + esc(t('tools')) + '">' + TOOLS.map(function (k, i) {
              return '<button class="tool" data-tool="' + k + '" aria-pressed="false" title="' + esc(t(k + 'D')) + '"><span aria-hidden="true">' + TOOL_ICON[k] + '</span>' + esc(t(k)) + '<kbd>' + (i + 1) + '</kbd></button>';
            }).join('') + '</div>' +
            '<div class="tray" role="toolbar" aria-label="' + esc(t('tray')) + '" id="tray"></div>' +
          '</div>' +
          '<div id="testdock" class="testdock" hidden></div>' +
        '</section>' +
        '<aside class="notes" id="notes" aria-label="' + esc(t('notes')) + '"></aside>' +
      '</main>';
    $$('[data-b]', app).forEach(function (b) { b.addEventListener('click', function () { benchCmd(b.getAttribute('data-b')); }); });
    $$('[data-tool]', app).forEach(function (b) { b.addEventListener('click', function () { setTool(b.getAttribute('data-tool')); }); });
    var svg = $('#board');
    svg.addEventListener('click', boardClick);
    svg.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (!e.target.closest('[data-node],[data-a]')) return;
      e.preventDefault(); e.stopPropagation(); boardClick(e);
    });
    drawBoard(); drawTray(); drawNotes(); updateTop(); readout(t('trayHint') + ' · ' + t('wireHint'));
  }
  function benchCmd(c) {
    if (B.testing && c !== 'back' && c !== 'notes') return;
    if (c === 'back') { stopTest(); persist(); showShop(B.r.season === 'hidden' ? 'hidden' : B.r.season); }
    else if (c === 'undo') { if (G.undo(B.sess)) { AU.ui('tap'); changed(); } }
    else if (c === 'redo') { if (G.redo(B.sess)) { AU.ui('tap'); changed(); } }
    else if (c === 'reset') confirmBox(t('resetAsk'), t('reset'), function () { G.reset(B.sess, B.r); AU.ui('remove'); changed(); });
    else if (c === 'notes') { var n = $('#notes'), open = !n.classList.contains('open'); n.classList.toggle('open', open); $('[data-b="notes"]').setAttribute('aria-expanded', String(open)); if (open) { var f = $('#notes button, #notes input'); if (f) f.focus(); } }
    else if (c === 'test') runTestUI();
  }
  function changed() { drawBoard(); updateTop(); scheduleSave(); }
  function updateTop() {
    var n = G.partsCount(B.sess), b = G.budget(B.r, B.sess.assist), el = $('#pcount');
    el.textContent = t('partsUsed', { n: n, b: b }); el.classList.toggle('warn', n >= b);
    $('[data-b="undo"]').disabled = !B.sess.undo.length; $('[data-b="redo"]').disabled = !B.sess.redo.length;
  }
  function readout(txt, isHtml) { var el = $('#readout'); if (!el) return; if (isHtml) el.innerHTML = txt; else el.textContent = txt; }
  function setTool(k) {
    if (B.testing) return;
    B.tool = B.tool === k ? null : k; B.sel = null; B.wireFrom = null;
    $$('[data-tool]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tool') === B.tool)); });
    drawTray(); drawBoard();
    readout(B.tool ? t('toolOn', { tool: t(B.tool) }) + ' — ' + t(B.tool + 'D') : t('trayHint'));
    AU.ui('tap');
  }
  function drawTray() {
    var all = S.PARTS.filter(function (p) { return B.r.parts.indexOf(p) >= 0; });
    $('#tray').innerHTML = all.map(function (pid) {
      var ok = B.avail.indexOf(pid) >= 0;
      return '<button class="part' + (B.sel === pid ? ' on' : '') + '" data-pid="' + pid + '" aria-pressed="' + (B.sel === pid) + '"' + (ok ? '' : ' disabled') + ' title="' + esc(L(I.PARTS[pid].desc)) + '">' +
        A.partIcon(pid) + '<span>' + esc(partName(pid)) + '</span></button>';
    }).join('');
    $$('[data-pid]', $('#tray')).forEach(function (b) {
      b.addEventListener('click', function () {
        var pid = b.getAttribute('data-pid');
        B.sel = B.sel === pid ? null : pid; B.tool = null; B.wireFrom = null;
        $$('[data-tool]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        AU.ui('tap'); drawTray(); drawBoard();
        readout(B.sel ? t('selPart', { p: partName(pid) }) + ' — ' + L(I.PARTS[pid].desc) : t('trayHint'));
        var f = $('[data-pid="' + pid + '"]'); if (f) f.focus();
      });
    });
  }

  /* ----- drawing the board ----- */
  function wireKind(cfg, item, k) {
    var ab = k.split('|');
    if (ab.some(function (id) { var n = nodeOf(item, id); return n && n.type === 'PWR'; })) return 'pow';
    if (ab.some(function (id) { return cfg.parts[id] && S.MECH[cfg.parts[id].id]; })) return 'mech';
    return 'sig';
  }
  function paramBadge(part) {
    if (part.p == null) return '';
    if (part.id === 'GEAR') return S.RATIOS[part.p];
    if (part.id === 'TUNE') return (1 + part.p) + 't';
    if (part.id === 'SW') return '→' + String(part.p).toUpperCase();
    return part.p + 't';
  }
  function revealed(tool, node, test) { return B.sess.notes.records.some(function (rec) { return rec.tool === tool && (node == null || rec.node === node) && (!test || test(rec.m)); }); }
  function drawBoard() {
    var it = B.item, cfg = B.sess.cfg, nodes = S.allNodes(it), P = {}, minX = 99, minY = 99, maxX = 0, maxY = 0;
    nodes.forEach(function (n) { minX = Math.min(minX, n.x); minY = Math.min(minY, n.y); maxX = Math.max(maxX, n.x); maxY = Math.max(maxY, n.y); });
    nodes.forEach(function (n) { P[n.id] = { x: 70 + (n.x - minX) * 100, y: 112 + (n.y - minY) * 92 }; });
    var W = 140 + (maxX - minX) * 100, H = 192 + (maxY - minY) * 92, o = '';
    o += '<rect class="plate" x="6" y="6" width="' + (W - 12) + '" height="' + (H - 12) + '" rx="22"/>';
    [[22, 22], [W - 22, 22], [22, H - 22], [W - 22, H - 22]].forEach(function (q) { o += '<circle class="screw" cx="' + q[0] + '" cy="' + q[1] + '" r="6"/><line class="screw-slot" x1="' + (q[0] - 4) + '" y1="' + q[1] + '" x2="' + (q[0] + 4) + '" y2="' + q[1] + '"/>'; });
    // a groove that would run over another node bends around it, so every groove can be told apart and tapped
    var paths = {};
    function pathOf(a, b) {
      var k = S.wkey(it, a, b); if (paths[k]) return paths[k];
      var A1 = P[a], B1 = P[b], dx = B1.x - A1.x, dy = B1.y - A1.y, len = Math.sqrt(dx * dx + dy * dy) || 1, bend = false;
      nodes.forEach(function (n) {
        if (n.id === a || n.id === b) return;
        var q = P[n.id], u = ((q.x - A1.x) * dx + (q.y - A1.y) * dy) / (len * len), d = Math.abs((q.x - A1.x) * dy - (q.y - A1.y) * dx) / len;
        if (u > 0.04 && u < 0.96 && d < 40) bend = true;
      });
      var d;
      if (bend) {
        var off = 40 + len * 0.12, cx = (A1.x + B1.x) / 2 + dy / len * off * (dx >= 0 ? 1 : -1), cy = (A1.y + B1.y) / 2 - Math.abs(dx) / len * off;
        if (Math.abs(dx) < 1) { cx = A1.x + off; cy = (A1.y + B1.y) / 2; }
        d = 'M' + A1.x + ' ' + A1.y + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + B1.x + ' ' + B1.y;
      } else d = 'M' + A1.x + ' ' + A1.y + ' L' + B1.x + ' ' + B1.y;
      return (paths[k] = { d: d, bend: bend });
    }
    function PL(a, b, cls, extra) { return '<path class="' + cls + '" d="' + pathOf(a, b).d + '"' + (extra || '') + '/>'; }
    // grooves (where a wire may go)
    it.traces.forEach(function (tr) { o += PL(tr[0], tr[1], 'groove') + PL(tr[0], tr[1], 'groove-in'); });
    // cut wires (F1, visible)
    Object.keys(cfg.broken || {}).forEach(function (k) {
      if (cfg.wires.indexOf(k) >= 0) return;
      var ab = k.split('|');
      if (pathOf(ab[0], ab[1]).bend) { o += PL(ab[0], ab[1], 'w cut'); return; }
      var a = P[ab[0]], b = P[ab[1]], dx = b.x - a.x, dy = b.y - a.y;
      o += '<line class="w cut" x1="' + a.x + '" y1="' + a.y + '" x2="' + (a.x + dx * 0.38) + '" y2="' + (a.y + dy * 0.38) + '"/>';
      o += '<line class="w cut" x1="' + b.x + '" y1="' + b.y + '" x2="' + (b.x - dx * 0.38) + '" y2="' + (b.y - dy * 0.38) + '"/>';
    });
    // wires
    var shortPaths = [];
    cfg.wires.forEach(function (k) {
      var ab = k.split('|'); if (!P[ab[0]] || !P[ab[1]]) return;
      var kind = wireKind(cfg, it, k), loose = cfg.loose && cfg.loose[k] && revealed('magnet', null, function (m) { return m.loose && m.loose.indexOf(k) >= 0; });
      if (!S.isTrace(it, ab[0], ab[1])) {
        var a = P[ab[0]], b = P[ab[1]], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var cx = mx - dy / len * 46, cy = my + dx / len * 46, d = 'M' + a.x + ' ' + a.y + ' Q' + cx + ' ' + cy + ' ' + b.x + ' ' + b.y;
        o += '<path class="w short" d="' + d + '"/>';
        shortPaths.push([d, ab]);
        return;
      }
      if (kind === 'mech') o += PL(ab[0], ab[1], 'w mech-o') + PL(ab[0], ab[1], 'w mech-i');
      else o += PL(ab[0], ab[1], 'w ' + kind + (loose ? ' loose' : ''));
    });
    // tap targets for grooves and stray wires
    it.traces.forEach(function (tr) {
      var k = S.wkey(it, tr[0], tr[1]), has = cfg.wires.indexOf(k) >= 0;
      o += PL(tr[0], tr[1], 'hit', ' data-a="' + tr[0] + '" data-b="' + tr[1] + '" tabindex="0" role="button" aria-label="' + esc(wireLabel(it, k) + ' · ' + (has ? t('grooveOn') : t('grooveOff'))) + '"');
    });
    shortPaths.forEach(function (sp) { o += '<path class="hit" d="' + sp[0] + '" data-a="' + sp[1][0] + '" data-b="' + sp[1][1] + '" tabindex="0" role="button" aria-label="' + esc(wireLabel(it, sp[1].join('|'))) + '"/>'; });
    // nodes
    nodes.forEach(function (n) {
      var p = P[n.id], cls = 'node', inner = '', lab = nodeLabel(it, n.id), state = '';
      if (B.wireFrom === n.id) cls += ' from';
      if (B.hint && B.hint.node === n.id) cls += ' hint';
      if (B.tool) cls += ' probe';
      if (n.type === 'PWR') {
        cls += ' pwr';
        inner = '<circle class="glow" data-g="' + n.id + '" r="38" opacity="0"/><circle class="pwr-body" r="28"/>' + nest(A.partIcon('PWR'), -20, -20, 40, 40) + '<text class="lab" y="48">' + esc(lab) + '</text>';
      } else if (n.type === 'OUT') {
        cls += ' out';
        inner = '<circle class="glow" data-g="' + n.id + '" r="46" opacity="0"/><rect class="out-body" x="-36" y="-36" width="72" height="72" rx="16"/><g data-w="' + n.id + '">' + nest(A.widget(n.show, 0, false, 0), -30, -30, 60, 60) + '</g><text class="lab" y="54">' + esc(lab) + '</text>';
      } else if (n.type === 'J') {
        cls += ' jn';
        inner = '<circle class="glow" data-g="' + n.id + '" r="20" opacity="0"/><circle class="j-body" r="11"/><text class="lab small" y="30">' + esc(n.id) + '</text>';
      } else {
        var part = cfg.parts[n.id];
        cls += ' slot' + (part ? ' full' : ' empty');
        if (B.sel) cls += n.allowed.indexOf(B.sel) >= 0 ? ' fit' : ' nofit';
        inner = '<circle class="glow" data-g="' + n.id + '" r="44" opacity="0"/><rect class="slot-body" x="-34" y="-34" width="68" height="68" rx="14"/>';
        if (part) {
          inner += nest(A.partIcon(part.id), -24, -26, 48, 48);
          var pb = paramBadge(part); if (pb) inner += '<text class="badge" x="30" y="30" text-anchor="end">' + esc(pb) + '</text>';
          if (cfg.ox && cfg.ox[n.id] != null && revealed('lens', n.id, function (m) { return m.ox === 'bad'; })) inner += '<circle class="rust" r="30"/>';
          state = partName(part.id) + (pb ? ' ' + pb : '');
        } else {
          inner += '<text class="slot-fits" y="6">' + n.allowed.map(function (pid) { return I.PARTS[pid].sym; }).join(' ') + '</text>';
          state = t('slotEmpty') + ' · ' + t('fits') + ': ' + n.allowed.map(partName).join(', ');
        }
        inner += '<text class="lab small" x="-30" y="-40">' + esc(lab) + '</text>';
      }
      o += '<g class="' + cls + '" transform="translate(' + p.x + ' ' + p.y + ')" data-node="' + n.id + '" tabindex="0" role="button" aria-label="' + esc(lab + (state ? ' · ' + state : '')) + '">' + inner + '</g>';
    });
    var svg = $('#board');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = o;
  }

  /* ----- board input ----- */
  function boardClick(e) {
    if (!B || B.testing) return;
    var n = e.target.closest('[data-node]');
    if (n) { nodeTap(n.getAttribute('data-node')); return; }
    var h = e.target.closest('[data-a]');
    if (h) { wireTap(h.getAttribute('data-a'), h.getAttribute('data-b')); return; }
    if (B.wireFrom) { B.wireFrom = null; drawBoard(); readout(t('wireHint')); }
  }
  function nodeTap(id) {
    var n = nodeOf(B.item, id);
    if (B.tool) { doMeasure(id); return; }
    if (B.wireFrom) {
      var from = B.wireFrom; B.wireFrom = null;
      if (from === id) { drawBoard(); readout(t('wireHint')); return; }
      wireTap(from, id); return;
    }
    if (n.type === 'SLOT') {
      if (B.sel) { place(id, B.sel); return; }
      slotSheet(id); return;
    }
    B.wireFrom = id; AU.ui('tap'); drawBoard(); readout(t('wireFrom', { n: nodeLabel(B.item, id) }));
    focusNode(id);
  }
  function focusNode(id) { var g = $('#board [data-node="' + id + '"]'); if (g && g.focus) { try { g.focus({ preventScroll: true }); } catch (e) { } } }
  function wireTap(a, b) {
    var res = G.toggleWire(B.sess, B.r, a, b);
    if (!res.ok) { readout(t('wireNo')); AU.ui('fail'); drawBoard(); return; }
    AU.ui(res.removed ? 'unwire' : 'wire');
    readout((res.short ? t('shortRemoved') : res.removed ? t('wireCut') : t('wireAdd')) + ' · ' + wireLabel(B.item, res.key));
    changed();
  }
  function place(slot, pid) {
    var res = G.placePart(B.sess, B.r, slot, pid, B.avail);
    if (!res.ok) {
      readout(res.reason === 'fit' ? t('notFit', { p: partName(pid) }) : res.reason === 'budget' ? t('overBudget') : t('lockedJob'));
      AU.ui('fail'); return false;
    }
    AU.ui('place'); B.sel = null; drawTray();
    readout(t('placed', { p: partName(pid) }) + ' · ' + nodeLabel(B.item, slot));
    changed(); focusNode(slot);
    return true;
  }
  function slotSheet(slot) {
    var n = nodeOf(B.item, slot), cfg = B.sess.cfg, part = cfg.parts[slot];
    function fitButtons(skip) {
      return '<div class="fit-list">' + n.allowed.filter(function (pid) { return pid !== skip; }).map(function (pid) {
        var ok = B.avail.indexOf(pid) >= 0;
        return '<button class="part" data-put="' + pid + '"' + (ok ? '' : ' disabled') + ' title="' + esc(L(I.PARTS[pid].desc)) + '">' + A.partIcon(pid) + '<span>' + esc(partName(pid)) + '</span></button>';
      }).join('') + '</div>';
    }
    var body;
    if (!part) {
      body = '<h3>' + esc(nodeLabel(B.item, slot)) + ' · ' + esc(t('slotEmpty')) + '</h3><p class="muted small">' + esc(t('fits')) + '</p>' + fitButtons(null);
    } else {
      body = '<div class="part-head">' + A.partIcon(part.id) + '<div><h3>' + esc(nodeLabel(B.item, slot)) + ' · ' + esc(partName(part.id)) + '</h3><p class="small">' + esc(L(I.PARTS[part.id].desc)) + '</p></div></div>' +
        '<div id="param"></div>' +
        (n.allowed.length > 1 ? '<h4>' + esc(t('replaceWith')) + '</h4>' + fitButtons(part.id) : '') +
        '<div class="row end"><button class="btn danger" data-rm>' + esc(t('remove')) + '</button></div>';
    }
    var w = openModal(body + '<div class="row end"><button class="btn ghost" data-close>' + esc(t('close')) + '</button></div>', { cls: 'sheet', label: nodeLabel(B.item, slot), onClose: function () { focusNode(slot); } });
    $$('[data-put]', w).forEach(function (b) { b.addEventListener('click', function () { if (place(slot, b.getAttribute('data-put'))) { closeModal(true); if (S.PARAM[b.getAttribute('data-put')]) slotSheet(slot); } }); });
    var rm = $('[data-rm]', w);
    if (rm) rm.addEventListener('click', function () { G.removePart(B.sess, slot); AU.ui('remove'); readout(t('removed', { p: partName(part.id) })); closeModal(true); changed(); focusNode(slot); });
    if (part) drawParam(w, slot);
  }
  function drawParam(w, slot) {
    var part = B.sess.cfg.parts[slot], P = S.PARAM[part.id], box = $('#param', w);
    if (!P) { box.innerHTML = ''; return; }
    var name = L(I.PARTS[part.id].param) || t('param'), o = '<h4>' + esc(name) + '</h4>';
    if (P.node) {
      o += '<div class="seg wrap" role="radiogroup" aria-label="' + esc(name) + '">' + S.allNodes(B.item).filter(function (x) { return x.id !== slot; }).map(function (x) {
        return '<button role="radio" data-pv="' + x.id + '" aria-checked="' + (part.p === x.id) + '">' + esc(nodeLabel(B.item, x.id)) + '</button>';
      }).join('') + '</div>';
    } else if (P.labels) {
      o += '<div class="seg" role="radiogroup" aria-label="' + esc(name) + '">' + P.labels.map(function (lb, i) { return '<button role="radio" data-pv="' + i + '" aria-checked="' + (part.p === i) + '">' + esc(lb) + '</button>'; }).join('') + '</div>';
    } else {
      var shown = part.id === 'TUNE' ? (1 + part.p) + ' ' + t('tick') : part.p + ' ' + t('tick');
      o += '<div class="stepper"><button class="icon-btn" data-step="-1" aria-label="−"' + (part.p <= P.min ? ' disabled' : '') + '>−</button><output aria-live="polite">' + esc(shown) + '</output><button class="icon-btn" data-step="1" aria-label="+"' + (part.p >= P.max ? ' disabled' : '') + '>+</button></div>';
    }
    box.innerHTML = o;
    $$('[data-pv]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-pv'); if (!P.node) v = +v;
        if (G.setParam(B.sess, B.r, slot, v).ok) { AU.ui('tap'); changed(); drawParam(w, slot); var f = $('[data-pv="' + v + '"]', w); if (f) f.focus(); }
      });
    });
    $$('[data-step]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var d = +b.getAttribute('data-step');
        if (G.setParam(B.sess, B.r, slot, part.p + d).ok) { AU.ui('tap'); changed(); drawParam(w, slot); var f = $('[data-step="' + d + '"]', w); if (f && !f.disabled) f.focus(); else { f = $('[data-step]:not([disabled])', w); if (f) f.focus(); } }
      });
    });
  }

  /* ----- measuring ----- */
  function recordLines(rec, it) {
    var m = rec.m, out = [];
    if (rec.tool === 'meter') {
      out.push(t('rNow', { v: m.now }), t('rIn', { v: m.inMax }));
      if (m.delay != null && m.delay >= 0) out.push(t('rDelay', { d: m.delay }));
      if (m.drops) out.push(t('rDrops'));
      if (m.cause === 'F2') out.push(t('rHot'));
    } else if (rec.tool === 'steth') {
      if (m.none) out.push(t('rNoMech'));
      if (m.speed != null) { out.push(t('rSpeed', { v: m.speed })); out.push(m.speed < 100 ? t('rCatch') : t('rSmooth')); }
      if (m.gaps) { out.push(t('rGaps', { g: m.gaps.slice(0, 6).join(', ') || '—' })); if (m.cause !== 'F6' && m.gaps.length) out.push(t('rSmooth')); }
    } else if (rec.tool === 'lens') {
      out.push(m.ox === 'bad' ? t('rOxBad') : t('rOxOk'));
      if (m.cut) out.push(t('rCut', { w: wireLabel(it, m.cut) }));
      if (m.scorch) out.push(t('rScorch', { w: wireLabel(it, m.scorch) }));
    } else if (rec.tool === 'magnet') {
      if (m.screw === 'none') out.push(t('rNone'));
      if (m.loose && m.loose.length) out.push(t('rLoose', { w: m.loose.map(function (k) { return wireLabel(it, k); }).join(', ') }));
      else out.push(t('rTight'));
    }
    return out;
  }
  function spark(vals, w, h) {
    if (!vals || !vals.length) return '';
    w = w || 120; h = h || 26;
    var n = vals.length, pts = vals.map(function (v, i) { return (i * (w - 2) / Math.max(1, n - 1) + 1).toFixed(1) + ',' + (h - 2 - v * (h - 4) / 100).toFixed(1); }).join(' ');
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true"><polyline points="' + pts + '"/></svg>';
  }
  function recordHtml(rec, it) {
    return '<b>' + TOOL_ICON[rec.tool] + ' ' + esc(t(rec.tool)) + ' · ' + esc(nodeLabel(it, rec.node)) + (rec.part ? ' (' + esc(partName(rec.part)) + ')' : '') + '</b> ' +
      esc(recordLines(rec, it).join(' · ')) + (rec.tool === 'meter' ? ' ' + spark(rec.m.values) : '');
  }
  function doMeasure(node) {
    var m = G.measure(B.sess, B.r, B.tool, node);
    if (!m) return;
    AU.ui(B.tool === 'magnet' ? 'magnet' : B.tool === 'lens' ? 'light' : 'probe');
    readout(recordHtml(B.sess.notes.records[0], B.item), true);
    drawNotes(); drawBoard(); scheduleSave(); focusNode(node);
  }

  /* ----- notes ----- */
  function drawNotes() {
    var r = B.r, s = B.sess, el = $('#notes');
    var open = el.classList.contains('open');
    el.innerHTML =
      '<div class="notes-head"><h2>' + esc(t('notes')) + '</h2><button class="icon-btn notes-close" data-nc aria-label="' + esc(t('close')) + '">×</button></div>' +
      '<h3>' + esc(t('symptom')) + '</h3><p class="say small">' + esc(L(K.SAY[r.id])) + '</p>' +
      '<h3>' + esc(t('goals')) + '</h3>' + goalsList(B.item, r) +
      '<h3>' + esc(t('cause')) + '</h3><p class="muted small">' + esc(t('causeHint')) + '</p>' +
      '<div class="chips">' + ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'].map(function (c) {
        return '<button class="chip-btn" data-cause="' + c + '" aria-pressed="' + (s.notes.causes.indexOf(c) >= 0) + '" title="' + esc(L(I.FAULTS[c].clue)) + '"><b>' + c + '</b> ' + esc(L(I.FAULTS[c].name)) + '</button>';
      }).join('') + '</div>' +
      '<h3><label for="memo">' + esc(t('memo')) + '</label></h3><input id="memo" class="memo" maxlength="60" placeholder="' + esc(t('memoPh')) + '" value="' + esc(s.notes.memo) + '">' +
      '<h3>' + esc(t('records')) + '</h3>' +
      (s.notes.records.length ? '<ol class="records">' + s.notes.records.map(function (rec) { return '<li>' + recordHtml(rec, B.item) + '</li>'; }).join('') + '</ol>' : '<p class="muted small">' + esc(t('noRecords')) + '</p>');
    el.classList.toggle('open', open);
    $$('[data-cause]', el).forEach(function (b) {
      b.addEventListener('click', function () { G.toggleCause(B.sess, b.getAttribute('data-cause')); AU.ui('note'); b.setAttribute('aria-pressed', String(B.sess.notes.causes.indexOf(b.getAttribute('data-cause')) >= 0)); scheduleSave(); });
    });
    $('#memo', el).addEventListener('input', function (e) { B.sess.notes.memo = e.target.value.slice(0, 60); scheduleSave(); });
    $('[data-nc]', el).addEventListener('click', function () { benchCmd('notes'); });
  }

  /* ----- the test run ----- */
  var CONT = { motor: 1, pump: 1, heater: 1 };
  function now0() { return root.performance && root.performance.now ? root.performance.now() : Date.now(); }
  function stopTest() {
    if (B && B.anim) { root.clearTimeout(B.anim); B.anim = null; }
    AU.stopHums();
    if (B) B.testing = false;
  }
  function runTestUI() {
    if (!B || B.testing) return;
    closeAll();
    var res = G.runTest(B.sess, B.r), sim = res.sim, T = sim.T, it = B.item;
    var outs = it.nodes.filter(function (n) { return n.type === 'OUT'; });
    B.testing = true; B.wireFrom = null; B.sel = null; B.hint = res.hint || B.hint;
    scheduleSave();
    app.querySelector('.bench').classList.add('testing');
    var dock = $('#testdock');
    dock.hidden = false;
    dock.innerHTML = '<div class="test-head"><b>' + esc(t('testing')) + '</b><span id="tick" class="muted small"></span><button class="btn small" data-skip>' + esc(t('skip')) + '</button></div>' +
      '<div class="test-outs">' + outs.map(function (o) { return '<figure data-to="' + o.id + '"><div class="wg"></div><figcaption>' + esc(nodeLabel(it, o.id)) + '</figcaption></figure>'; }).join('') + '</div>' +
      '<div class="tbar"><i id="tbar"></i></div>';
    var dur = reduceMotion ? 600 : 3000, t0 = null, last = -1, counts = {}, heatShown = {};
    var heatAt = {}; sim.events.forEach(function (ev) { (heatAt[ev.t] = heatAt[ev.t] || []).push(ev.node); });
    var glows = {}; $$('#board [data-g]').forEach(function (g) { glows[g.getAttribute('data-g')] = g; });
    AU.ui('start');
    function frame(k, sound) {
      outs.forEach(function (o) {
        var a = sim.series[o.id], v = a[k], hit = v > 0 && (k === 0 || a[k - 1] === 0);
        if (hit) counts[o.id] = (counts[o.id] || 0) + 1;
        var wfig = $('[data-to="' + o.id + '"] .wg', dock); if (wfig) wfig.innerHTML = A.widget(o.show, v, hit, counts[o.id] || 0);
        var bw = $('#board [data-w="' + o.id + '"]'); if (bw) bw.innerHTML = nest(A.widget(o.show, v, hit, counts[o.id] || 0), -30, -30, 60, 60);
        if (sound) { if (CONT[o.show]) AU.hum(o.id, o.show, v); else if (hit) AU.out(o.show, v); }
      });
      Object.keys(glows).forEach(function (id) { var s = sim.series[id]; glows[id].setAttribute('opacity', s ? (s[k] / 100 * 0.75).toFixed(2) : 0); });
      (heatAt[k] || []).forEach(function (id) { var g = $('#board [data-node="' + id + '"]'); if (g) g.classList.add('hot'); if (sound && !heatShown[id]) { heatShown[id] = 1; AU.ui('heat'); } });
      $('#tick').textContent = (k + 1) + ' / ' + T + ' ' + t('tick');
      $('#tbar').style.width = ((k + 1) / T * 100).toFixed(1) + '%';
    }
    function step(now) {
      if (!B || !B.testing) return;
      if (t0 == null) t0 = now;
      var k = Math.min(T - 1, Math.floor((now - t0) / dur * T));
      for (var j = last + 1; j <= k; j++) frame(j, j === k || !reduceMotion);
      last = k;
      if (k >= T - 1) { finish(); return; }
      B.anim = root.setTimeout(function () { step(now0()); }, 16);
    }
    function finish() {
      if (B.anim) root.clearTimeout(B.anim);
      B.anim = null;
      for (var j = last + 1; j < T; j++) frame(j, false);
      AU.stopHums(); B.testing = false;
      var bench = app.querySelector('.bench'); if (bench) bench.classList.remove('testing');
      showResult(res);
    }
    $('[data-skip]', dock).addEventListener('click', finish);
    step(now0());
  }
  function chart(sim, g) {
    var a = sim.series[g.n]; if (!a) return '';
    var w = 260, h = 46, T = a.length, sx = function (i) { return (i * (w - 4) / Math.max(1, T - 1) + 2).toFixed(1); }, sy = function (v) { return (h - 4 - v * (h - 8) / 100).toFixed(1); };
    var o = '<polyline class="c-line" points="' + a.map(function (v, i) { return sx(i) + ',' + sy(v); }).join(' ') + '"/>';
    if (g.type === 'steady') o = '<line class="c-goal" x1="' + sx(g.from || 0) + '" x2="' + sx((g.to || T) - 1) + '" y1="' + sy(g.v) + '" y2="' + sy(g.v) + '"/>' + o;
    if (g.type === 'silent') o = '<line class="c-goal" x1="' + sx(g.from || 0) + '" x2="' + sx((g.to || T) - 1) + '" y1="' + sy(0) + '" y2="' + sy(0) + '"/>' + o;
    if (g.type === 'edges' && g.at != null) { for (var k = 0; k < g.count; k++) { var x = g.at + (g.period || 0) * k; if (x < T) o = '<line class="c-mark" x1="' + sx(x) + '" x2="' + sx(x) + '" y1="2" y2="' + (h - 2) + '"/>' + o; } }
    return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + o + '</svg>';
  }
  function showResult(res) {
    var ev = res.ev, it = B.item, dock = $('#testdock');
    AU.ui(ev.ok ? 'pass' : 'fail');
    var o = '<p class="kicker">' + esc(t('result')) + '</p><h2 class="' + (ev.ok ? 'good' : 'warn') + '">' + esc(ev.ok ? t('allMet') : t('notYet')) + '</h2>' +
      '<ul class="results">' + ev.goals.map(function (g) {
        return '<li class="' + (g.ok ? 'ok' : 'no') + '"><span class="mark" aria-hidden="true">' + (g.ok ? '✓' : '✗') + '</span><div><b>' + esc(goalText(it, g.goal)) + '</b>' +
          (g.ok ? '' : '<p class="small">' + esc(expectText(g)) + '</p>') + chart(res.sim, g.goal) + '</div></li>';
      }).join('') + '</ul>' +
      '<p class="small ' + (ev.safe ? 'good' : 'warn') + '">' + esc(ev.safe ? t('safeOk') : t('safeBad', { h: ev.heat, f: ev.fuse })) + '</p>' +
      (res.hint ? '<div class="hint-box"><b>💡 ' + esc(t('hint')) + '</b> ' + esc(t('hintText', { n: nodeLabel(it, res.hint.node), tool: t(res.hint.tool) })) + '</div>' : '') +
      '<div class="row end wrap"><button class="btn ghost" data-edit>' + esc(t('toEdit')) + '</button><button class="btn" data-again>↻ ' + esc(t('again')) + '</button>' +
      (ev.ok ? '<button class="btn primary" data-deliver autofocus>' + esc(t('deliver')) + '</button>' : '') + '</div>';
    var w = openModal(o, { cls: 'sheet result', label: t('result'), onClose: function () { if (dock) dock.hidden = true; resetWidgets(); drawBoard(); } });
    $('[data-edit]', w).addEventListener('click', function () { closeModal(); });
    $('[data-again]', w).addEventListener('click', function () { closeModal(); runTestUI(); });
    var dl = $('[data-deliver]', w); if (dl) dl.addEventListener('click', function () { closeModal(true); deliverNow(ev); });
  }
  function resetWidgets() { $$('#board .hot').forEach(function (g) { g.classList.remove('hot'); }); }

  /* ---------- delivering ---------- */
  function deliverNow(ev) {
    var r = B.r, sess = B.sess;
    var info = { n: G.partsCount(sess), b: r.budget, rep: sess.replacements, min: PF[r.id] ? PF[r.id].min : null, cn: G.causeNoted(sess, r), assist: sess.assist };
    B.delivered = true;
    var out = G.deliver(save, r, sess, ev, { locked: !ENT.isFullUnlocked() });
    save.currentRepair = null; B = null;
    persist();
    AU.ui('deliver');
    showThanks(r, info, out);
  }
  function showThanks(r, info, out) {
    var C = K.CUSTOMERS[r.cust];
    function line(ok, txt) { return '<li class="' + (ok ? 'ok' : 'no') + '"><span class="mark" aria-hidden="true">' + (ok ? '✓' : '·') + '</span>' + esc(txt) + '</li>'; }
    var s2 = info.n <= info.b - 1 && info.rep === 0, s3 = info.min != null && info.n === info.min && info.cn;
    var w = openModal(
      '<div class="thanks">' +
        '<div class="thanks-who">' + A.customer(r.cust, 'happy', L(C.name)) + A.item(r.itemId) + '</div>' +
        '<h2>' + esc(C.self ? itemName(r.itemId) : t('thanks')) + '</h2>' +
        '<p class="stars big" aria-label="' + out.stars + '/3">' + starStr(out.stars) + '</p>' +
        '<ul class="criteria">' + line(true, t('s1')) + line(s2, t('s2', { n: info.n, b: info.b, r: info.rep })) + line(s3, t('s3', { m: info.min })) + '</ul>' +
        (info.assist ? '<p class="small warn">' + esc(t('assistCap')) + '</p>' : '') +
        '<p class="muted small">' + esc(t('starsNote')) + '</p>' +
        '<div class="row end"><button class="btn primary" data-mem autofocus>' + esc(t('readMemory')) + '</button></div>' +
      '</div>', { cls: 'wide', label: t('thanks'), sticky: true });
    if (out.stars) setTimeout(function () { AU.ui('star'); }, 500);
    $('[data-mem]', w).addEventListener('click', function () { closeModal(true); showMemory(r.id, function () { afterDelivery(r, out); }); });
  }
  function afterDelivery(r, out) {
    var steps = [];
    if (out.newSeason) steps.push(function (next) {
      AU.ui('season');
      var w = openModal('<div class="season-card"><svg viewBox="0 0 280 200" aria-hidden="true">' + A.windowView(out.newSeason, 40, 25, 200, 150) + '</svg><h2>' + esc(t('newSeason', { s: t(out.newSeason) })) + '</h2><p class="muted">' + esc(t('seasonProgress', { n: 0 })) + '</p>' +
        '<div class="row center"><button class="btn primary" data-close autofocus>' + esc(t('ok')) + '</button></div></div>', { cls: 'small', label: t('newSeason', { s: t(out.newSeason) }), onClose: next });
      return w;
    });
    out.hiddenNew.forEach(function () { steps.push(function (next) { toast('✉ ' + t('hiddenOpen'), 3200); next(); }); });
    (out.achievements || []).forEach(function (a) { steps.push(function (next) { AU.ui('ach'); toast('🏅 ' + t('achGot', { a: L(I.ACH[a].name) }), 3000); next(); }); });
    function run() {
      var f = steps.shift();
      if (f) { f(run); return; }
      if (out.ending) showEnding();
      else showShop(out.newSeason || (r.season === 'hidden' ? 'hidden' : r.season));
    }
    run();
  }

  /* ---------- memories ---------- */
  function showMemory(rid, after) {
    var M = K.MEMORIES[rid], r = R.BY_ID[rid], cuts = M.cuts[I.index()] || M.cuts[1], i = 0;
    AU.ui('memory');
    var w = openModal(
      '<div class="memory' + (M.tori ? ' tori' : '') + '">' +
        '<p class="kicker">' + esc(t('memory')) + ' · ' + esc(itemName(r.itemId)) + '</p><h2>' + esc(L(M.title)) + '</h2>' +
        '<button class="mem-art" id="mart" aria-label="' + esc(t('nextCut')) + '"></button>' +
        '<p class="mem-text" id="mtext" aria-live="polite"></p>' +
        '<div class="row"><span class="dots" id="mdots" aria-hidden="true"></span><span class="grow"></span><button class="btn ghost" data-skip>' + esc(t('skip')) + '</button><button class="btn primary" data-next autofocus></button></div>' +
      '</div>', { cls: 'wide mem', label: L(M.title), onClose: after });
    function draw() {
      $('#mart', w).innerHTML = A.memory(M.art[i], r.season, i, '');
      $('#mtext', w).textContent = cuts[i];
      $('#mdots', w).innerHTML = cuts.map(function (c, k) { return '<i class="' + (k === i ? 'on' : '') + '"></i>'; }).join('');
      $('[data-next]', w).textContent = i < cuts.length - 1 ? t('nextCut') + ' →' : t('close');
    }
    function next() { if (i < cuts.length - 1) { i += 1; draw(); AU.ui('tap'); } else closeModal(); }
    $('[data-next]', w).addEventListener('click', next);
    $('#mart', w).addEventListener('click', next);
    $('[data-skip]', w).addEventListener('click', function () { closeModal(); });
    draw();
  }

  /* ---------- the ending ---------- */
  function showEnding() {
    screen = 'ending'; closeAll();
    playMusic('ending'); AU.ui('ending');
    app.innerHTML = '<main class="ending"><div class="ending-art">' + A.shop('winter', { fixed: true, mood: 'happy', label: t('title') }) + '</div>' +
      '<div class="ending-text"><p class="kicker">' + esc(t('finalJob')) + '</p><h1>' + esc(t('ending')) + '</h1><p>' + esc(t('endingText')) + '</p>' +
      '<div class="row center"><button class="btn primary" data-go autofocus>' + esc(t('toShop')) + '</button></div></div></main>';
    $('[data-go]', app).addEventListener('click', function () { showShop(); });
    var f = $('[autofocus]', app); if (f) f.focus();
  }

  /* ---------- codex ---------- */
  function showCodex() {
    var p = save.progress;
    var w = openModal('<h2>' + esc(t('codex')) + ' <span class="muted">' + esc(t('codexPct', { p: Math.round(G.codexRatio(save) * 100) })) + '</span></h2>' +
      '<div class="tabs" role="tablist">' + ['items', 'cust', 'mem', 'parts'].map(function (k) { return '<button role="tab" data-ct="' + k + '">' + esc(t({ items: 'cItems', cust: 'cCust', mem: 'cMem', parts: 'cParts' }[k])) + '</button>'; }).join('') + '</div>' +
      '<div id="cbody" class="cbody"></div><div class="row end"><button class="btn primary" data-close>' + esc(t('close')) + '</button></div>', { cls: 'wide', label: t('codex') });
    function draw(k) {
      $$('[data-ct]', w).forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-ct') === k)); });
      var o = '', seenItems = {};
      if (k === 'items') {
        o = '<div class="cards">' + R.REPAIRS.filter(function (r) { if (seenItems[r.itemId]) return false; seenItems[r.itemId] = 1; return true; }).map(function (r) {
          var seen = p.seenItems.indexOf(r.itemId) >= 0;
          return '<div class="card' + (seen ? '' : ' unseen') + '">' + A.item(r.itemId) + '<b>' + esc(seen ? itemName(r.itemId) : t('unknown')) + '</b>' + (seen && !K.CUSTOMERS[r.cust].self ? '<span class="muted small">' + esc(t('fromCust', { c: L(K.CUSTOMERS[r.cust].name) })) + '</span>' : '') + '</div>';
        }).join('') + '</div>';
      } else if (k === 'cust') {
        o = '<div class="cards">' + Object.keys(K.CUSTOMERS).filter(function (c) { return !K.CUSTOMERS[c].self; }).map(function (c) {
          var C = K.CUSTOMERS[c], seen = p.seenCustomers.indexOf(c) >= 0;
          return '<div class="card' + (seen ? '' : ' unseen') + '">' + A.customer(c, seen ? 'happy' : '', '') + '<b>' + esc(seen ? L(C.name) : t('unknown')) + '</b>' + (seen ? '<span class="muted small">' + esc(L(C.role)) + '</span>' : '') + '</div>';
        }).join('') + '</div>';
      } else if (k === 'mem') {
        o = '<ol class="mem-list">' + R.REPAIRS.map(function (r) {
          var M = K.MEMORIES[r.id], got = p.memories.indexOf(M.id) >= 0;
          return '<li>' + (got ? '<button class="link-btn" data-rm="' + r.id + '">' + (M.tori ? '🦦 ' : '') + esc(L(M.title)) + ' <span class="muted small">· ' + esc(itemName(r.itemId)) + '</span></button>' : '<span class="muted">' + esc(t('unknown')) + '</span>') + '</li>';
        }).join('') + '</ol>';
      } else {
        o = '<h3>' + esc(t('tray')) + '</h3><ul class="part-list">' + S.PARTS.map(function (pid) { return '<li>' + A.partIcon(pid) + '<div><b>' + esc(partName(pid)) + '</b><p class="small muted">' + esc(L(I.PARTS[pid].desc)) + '</p></div></li>'; }).join('') + '</ul>' +
          '<h3>' + esc(t('cause')) + '</h3><ul class="fault-list">' + Object.keys(I.FAULTS).map(function (c) { var F = I.FAULTS[c]; return '<li><b>' + c + ' · ' + esc(L(F.name)) + '</b><p class="small">' + esc(L(F.clue)) + '</p><p class="small good">' + esc(L(F.fix)) + '</p></li>'; }).join('') + '</ul>' +
          '<h3>' + esc(t('wireLegend')) + '</h3>' + legend();
      }
      $('#cbody', w).innerHTML = o;
      $$('[data-rm]', w).forEach(function (b) { b.addEventListener('click', function () { showMemory(b.getAttribute('data-rm')); }); });
    }
    $$('[data-ct]', w).forEach(function (b) { b.addEventListener('click', function () { draw(b.getAttribute('data-ct')); }); });
    draw('items');
  }
  function legend() {
    function row(cls, key) { return '<li><svg viewBox="0 0 80 16" width="80" height="16" aria-hidden="true">' + (cls === 'mech' ? '<line class="w mech-o" x1="4" y1="8" x2="76" y2="8"/><line class="w mech-i" x1="4" y1="8" x2="76" y2="8"/>' : '<line class="w ' + cls + '" x1="4" y1="8" x2="76" y2="8"/>') + '</svg> ' + esc(t(key)) + '</li>'; }
    return '<ul class="legend">' + row('pow', 'wPow') + row('sig', 'wSig') + row('mech', 'wMech') + row('cut', 'wCutL') + row('short', 'wShortL') + '</ul>';
  }

  /* ---------- achievements ---------- */
  function showAchievements() {
    var got = save.achievements, pend = save.trial.pendingAchievements;
    openModal('<h2>' + esc(t('achievements')) + ' <span class="muted">' + got.length + '/' + D.ACHIEVEMENTS.length + '</span></h2><ul class="ach">' + D.ACHIEVEMENTS.map(function (a) {
      var has = got.indexOf(a.id) >= 0, pe = pend.indexOf(a.id) >= 0, X = I.ACH[a.id], secret = a.hidden && !has && !pe;
      return '<li class="' + (has ? 'got' : pe ? 'pend' : '') + '"><span class="ach-ico" aria-hidden="true">' + (has ? '🏅' : pe ? '⏳' : '◌') + '</span><div><b>' + esc(secret ? t('unknown') : L(X.name)) + '</b><p class="small muted">' + esc(secret ? t('unknown') : L(X.desc)) + (pe ? ' · ' + esc(t('pending')) : '') + '</p></div></li>';
    }).join('') + '</ul><div class="row end"><button class="btn primary" data-close autofocus>' + esc(t('close')) + '</button></div>', { cls: 'wide', label: t('achievements') });
  }

  /* ---------- how to play ---------- */
  function showHowto() {
    openModal('<h2>' + esc(t('howTitle')) + '</h2><ol class="howto">' + ['how1', 'how2', 'how3', 'how4', 'how5', 'how6'].map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('') + '</ol>' +
      '<h3>' + esc(t('wireLegend')) + '</h3>' + legend() +
      '<h3>' + esc(t('tools')) + '</h3><ul class="tool-list">' + TOOLS.map(function (k) { return '<li>' + TOOL_ICON[k] + ' <b>' + esc(t(k)) + '</b> — ' + esc(t(k + 'D')) + '</li>'; }).join('') + '</ul>' +
      '<p class="muted small">' + esc(t('keys')) + '</p><div class="row end"><button class="btn primary" data-close autofocus>' + esc(t('ok')) + '</button></div>', { cls: 'wide', label: t('howTitle') });
  }

  /* ---------- settings ---------- */
  function showSettings() {
    var s = save.settings;
    function seg(name, opts, cur) {
      return '<div class="seg wrap" role="radiogroup" aria-label="' + esc(name) + '">' + opts.map(function (o) { return '<button role="radio" data-set="' + esc(name) + '" data-val="' + esc(o[0]) + '" aria-checked="' + (String(o[0]) === String(cur)) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
    }
    function sw(key, label, on, sub) { return '<label class="switch"><input type="checkbox" data-sw="' + key + '"' + (on ? ' checked' : '') + '><span>' + esc(label) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></label>'; }
    var ed = ENT.isDemoBuild() ? (ENT.isFullUnlocked() ? t('edFull') : t('edDemo')) : t('edFull');
    var w = openModal('<h2>' + esc(t('settings')) + '</h2>' +
      '<h3>' + esc(t('language')) + '</h3>' + seg('locale', I.LANGS, I.get()) +
      '<h3>' + esc(t('textSize')) + '</h3>' + seg('textScale', [[1, '100%'], [1.25, '125%'], [1.5, '150%']], s.textScale) +
      '<h3>' + esc(t('palette')) + '</h3>' + seg('palette', [['default', t('palDefault')], ['cvd', t('palCvd')], ['mono', t('palMono')]], s.palette) + legend() +
      '<div class="switches">' + sw('reduceMotion', t('motion'), reduceMotion) + sw('assistBudget', t('assist'), s.assistBudget, t('assistD')) + sw('sfx', t('sound'), s.sfx) + sw('music', t('music'), s.music) + '</div>' +
      '<label class="vol">' + esc(t('volume')) + ' <input type="range" id="vol" min="0" max="1" step="0.05" value="' + s.volume + '"></label>' +
      '<h3>' + esc(t('data')) + '</h3><p class="muted small">' + esc(t('saveStatus', { s: St.persistent ? t('stLocal') : t('stMemory') })) + ' · ' + esc(t('playTime', { t: fmtTime(save.playedSeconds) })) + ' · ' + esc(t('edition')) + ': ' + esc(ed) + '</p>' +
      '<div class="row wrap">' + (ENT.isDemoBuild() ? '<button class="btn" data-d="restore">' + esc(t('restore')) + '</button>' : '') + '<button class="btn danger" data-d="reset">' + esc(t('resetSave')) + '</button></div>' +
      '<div class="row end"><button class="btn primary" data-close>' + esc(t('close')) + '</button></div>', { cls: 'wide', label: t('settings'), onClose: rerender });
    $$('[data-set]', w).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-set'), v = b.getAttribute('data-val');
        if (k === 'textScale') v = +v;
        s[k] = v; applySettings(); persist(); AU.ui('tap');
        if (k === 'locale') { closeModal(true); rerender(); showSettings(); return; }
        $$('[data-set="' + k + '"]', w).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
      });
    });
    $$('[data-sw]', w).forEach(function (c) {
      c.addEventListener('change', function () {
        s[c.getAttribute('data-sw')] = c.checked; applySettings(); persist();
        if (c.getAttribute('data-sw') === 'music') playMusic(musicWant);
      });
    });
    $('#vol', w).addEventListener('input', function (e) { s.volume = +e.target.value; applySettings(); });
    $('#vol', w).addEventListener('change', function () { persist(); AU.ui('tap'); });
    $$('[data-d]', w).forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-d');
        if (a === 'restore') ENT.refresh().then(function (ok) { if (ok) onUnlocked(); else toast(t('notFound')); }, function () { toast(t('notFound')); });
        else if (a === 'reset') confirmBox(t('resetSaveAsk'), t('resetSave'), function () { save = St.wipe(); applySettings(); resumeAsked = false; closeAll(); showTitle(); }, { danger: true });
      });
    });
  }
  function rerender() {
    if (screen === 'title') showTitle();
    else if (screen === 'shop') showShop();
    else if (screen === 'bench' && B && !B.testing) { var open = $('#notes') && $('#notes').classList.contains('open'); renderBench(); if (open) benchCmd('notes'); }
    else if (screen === 'ending') showEnding();
  }

  /* ---------- trial end & store ---------- */
  function onUnlocked() {
    save.trial.mode = 'full';
    var got = G.adoptPending(save);
    persist(); toast(t('restored'));
    got.forEach(function (a) { toast('🏅 ' + t('achGot', { a: L(I.ACH[a].name) }), 3000); });
    closeAll(); showShop();
  }
  function unlockButtons(w) {
    $('[data-buy]', w).addEventListener('click', function () {
      ENT.requestUnlock().then(function (r) { if (r.ok) onUnlocked(); else toast(t('storeNA'), 5000); });
    });
    $('[data-restore]', w).addEventListener('click', function () {
      ENT.refresh().then(function (ok) { if (ok) onUnlocked(); else toast(t('notFound')); }, function () { toast(t('notFound')); });
    });
  }
  function showGate() {
    var p = save.progress, n = ['spring_01', 'spring_02'].filter(done).length, s = (p.stars.spring_01 || 0) + (p.stars.spring_02 || 0);
    var w = openModal('<div class="gate"><div class="gate-art" aria-hidden="true">' + A.customer('tori', 'happy', '') + '</div>' +
      '<p class="kicker">' + esc(t('gateHead')) + '</p><p class="gate-stats">' + esc(t('gateStats', { n: n, m: p.memories.length, s: s })) + '</p>' +
      '<p><b>' + esc(t('gate1')) + '</b></p><p>' + esc(t('gate2')) + '</p><p>' + esc(t('gate3')) + '</p>' +
      '<div class="menu-col"><button class="btn primary" data-buy autofocus>' + esc(t('unlockBtn', { p: won(ENT.price()) })) + '</button>' +
      '<button class="btn" data-restore>' + esc(t('restore')) + '</button>' +
      '<button class="btn ghost" data-free>' + esc(t('againFree')) + '</button>' +
      '<button class="btn ghost" data-later>' + esc(t('later')) + '</button></div></div>', { label: t('gate1'), sticky: true });
    unlockButtons(w);
    $('[data-free]', w).addEventListener('click', function () { closeAll(); showShop('spring'); });
    $('[data-later]', w).addEventListener('click', function () { closeAll(); showTitle(); });
  }
  function showStore() {
    var w = openModal('<h2>' + esc(t('storeTitle')) + '</h2><p>' + esc(t('storeIncl')) + '</p><p class="muted small">' + esc(t('gate3')) + '</p>' +
      '<div class="menu-col"><button class="btn primary" data-buy autofocus>' + esc(t('unlockBtn', { p: won(ENT.price()) })) + '</button>' +
      '<p class="muted small center">' + esc(t('restoreAsk')) + '</p><button class="btn" data-restore>' + esc(t('restore')) + '</button><button class="btn ghost" data-close>' + esc(t('back')) + '</button></div>', { cls: 'small', label: t('storeTitle') });
    unlockButtons(w);
  }

  /* ---------- keyboard ---------- */
  doc.addEventListener('keydown', function (e) {
    var inField = e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox' && e.target.type !== 'range';
    if (inField) { if (e.key === 'Escape') e.target.blur(); return; }
    if (modalStack.length) {
      var top = modalStack[modalStack.length - 1];
      if (e.key === 'Escape' && !top.sticky) { e.preventDefault(); closeModal(); }
      else if (e.key === 'Tab') {
        var f = $$('button:not([disabled]), [href], input, select, textarea', top.el); if (!f.length) return;
        if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
      return;
    }
    if (screen !== 'bench' || !B) return;
    var k = e.key, mod = e.ctrlKey || e.metaKey;
    if (mod && (k === 'z' || k === 'Z')) { e.preventDefault(); benchCmd(e.shiftKey ? 'redo' : 'undo'); }
    else if (mod && (k === 'y' || k === 'Y')) { e.preventDefault(); benchCmd('redo'); }
    else if (mod) return;
    else if (k === 'Escape') {
      if (B.testing) return;
      if ($('#notes').classList.contains('open')) { benchCmd('notes'); return; }
      B.sel = null; B.wireFrom = null; if (B.tool) setTool(B.tool); drawTray(); drawBoard(); readout(t('trayHint'));
    }
    else if (k >= '1' && k <= '4') setTool(TOOLS[+k - 1]);
    else if (k === 't' || k === 'T' || (k === 'Enter' && (doc.activeElement === doc.body || !doc.activeElement))) { e.preventDefault(); benchCmd('test'); }
    else if (k === 'n' || k === 'N') benchCmd('notes');
  });

  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) { persist(); AU.suspend(); } else AU.resume();
  });
  root.addEventListener('pagehide', persist);
  setInterval(function () { if (!doc.hidden) save.playedSeconds = (save.playedSeconds || 0) + 1; }, 1000);
  setInterval(function () { if (screen === 'bench') persist(); }, 30000); // spec B2.5: autosave every 30 s

  /* ---------- boot ---------- */
  var defs = doc.createElement('div'); defs.innerHTML = A.DEFS; doc.body.appendChild(defs.firstChild);
  applySettings();
  ENT.init().then(function () { if (screen === 'title') showTitle(); });
  ENT.onChange(function (ok) { if (ok && save.trial.mode !== 'full') { save.trial.mode = 'full'; G.adoptPending(save); persist(); } if (screen === 'title') showTitle(); });
  showTitle();
  var stt = St.status();
  if (stt === 'recovered') toast(t('recovered'), 5000);
  if (stt === 'corrupt') toast(t('corrupt'), 5000);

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

  root.TS_APP = {
    state: function () { return { save: save, B: B, screen: screen }; },
    startRepair: function (id) { startRepair(R.BY_ID[id]); }, showShop: showShop, showTitle: showTitle, runTest: runTestUI,
    nodeTap: nodeTap, wireTap: wireTap, place: place, setTool: setTool, showMemory: showMemory, showEnding: showEnding, showGate: showGate
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
