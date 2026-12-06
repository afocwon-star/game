/* CHRONO'S BUTTERFLY DECK — the app: title, run setup, the map, battles (hand · timeline · intents · rewind), rewards,
 * events, the shop, rest, results, the codex, achievements, settings, the tutorial and the free-trial gate.
 * Rules live in battle.js / run.js / game.js, saving in store.js, unlocking in entitlement.js; this file wires them to the screen. */
(function (root) {
  'use strict';
  var CARDS = root.CB_CARDS, K = root.CB_CONTENT, D = root.CB_DATA, BT = root.CB_BATTLE, R = root.CB_RUN, I = root.CB_I18N;
  var St = root.CB_STORE, ENT = root.CB_ENT, GATE = root.CB_GATE, G = root.CB_GAME, A = root.CB_ART, AU = root.CB_AUDIO;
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
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function enemyName(id) { return L(K.ENEMIES[id].name); }
  function relicName(id) { return L(K.RELICS[id].name); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, reduceMotion ? Math.min(ms, 30) : ms); }); }
  var app = $('#app'), reduceMotion = false, screen = 'title';

  /* ---------- save ---------- */
  var save = St.load({ known: G.KNOWN, contentVersion: D.CONTENT_VERSION });
  function persist() { St.save(); }
  function ctx() { return { full: GATE.full(), unlocked: save.meta.unlockedCards }; }
  function practice() { return !!save.settings.practice; }
  function achOpts() { return { full: GATE.full(), practice: practice() }; }
  function applySettings() {
    var s = save.settings;
    I.set(s.locale || I.detect());
    reduceMotion = s.reduceMotion == null ? !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) : !!s.reduceMotion;
    html.classList.toggle('reduce-motion', reduceMotion);
    html.style.setProperty('--scale', s.textScale || 1);
    AU.set({ master: s.volume, sfx: s.sfx, music: s.music });
    doc.title = t('title') + (I.get() === 'en' ? '' : ' — Chrono’s Butterfly Deck');
  }

  /* ---------- music ---------- */
  var musicWant = null, audioReady = false;
  function playMusic(name) { musicWant = name; if (save.settings.music && audioReady) AU.music(name); else if (!save.settings.music) AU.stopMusic(); }
  function firstGesture() { if (audioReady) return; audioReady = true; AU.unlock(); if (musicWant) playMusic(musicWant); }
  doc.addEventListener('pointerdown', firstGesture, true);
  doc.addEventListener('keydown', firstGesture, true);

  /* ---------- toast, modal, banners ---------- */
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
    setTimeout(function () { var f = $('[autofocus]', wrap) || $('button, [href], input, select', wrap) || $('.modal-card', wrap); if (f) f.focus(); }, 30);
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
    var w = openModal('<p class="confirm-msg">' + esc(msg) + '</p><div class="row end"><button class="btn ghost" data-no>' + esc(o.noLabel || t('cancel')) + '</button><button class="btn ' + (o.danger ? 'danger' : 'primary') + '" data-ok autofocus>' + esc(okLabel || t('ok')) + '</button></div>', { cls: 'small', label: msg, sticky: !!o.sticky });
    $('[data-ok]', w).addEventListener('click', function () { closeModal(true); onOk(); });
    $('[data-no]', w).addEventListener('click', function () { closeModal(true); if (o.onNo) o.onNo(); });
  }
  function banner(text) { var b = doc.createElement('div'); b.className = 'banner'; b.textContent = text; doc.body.appendChild(b); setTimeout(function () { b.remove(); }, 1200); }
  function flash(kind) { if (reduceMotion) return; var f = doc.createElement('div'); f.className = 'flash-screen ' + kind; doc.body.appendChild(f); setTimeout(function () { f.remove(); }, 950); }
  function floater(el, text, cls) {
    if (!el) return;
    var f = doc.createElement('div'); f.className = 'float ' + (cls || 'dmg'); f.textContent = text;
    f.style.left = (40 + Math.random() * 20) + '%';
    el.appendChild(f); setTimeout(function () { f.remove(); }, 1000);
  }
  function story(text, next, o) {
    o = o || {};
    var w = openModal('<div class="event-art">' + A.fox({ mood: o.mood || 'idle' }) + '</div>' + (o.head ? '<p class="kicker center">' + esc(o.head) + '</p>' : '') +
      '<p class="story">' + esc(text) + '</p><div class="row end"><button class="btn primary" data-go autofocus>' + esc(o.btn || t('next')) + '</button></div>', { sticky: true, label: o.head || '' });
    $('[data-go]', w).addEventListener('click', function () { closeModal(true); AU.sfx('tap'); if (next) next(); });
  }

  /* ---------- achievements ---------- */
  function announce(ids) {
    (ids || []).forEach(function (id) {
      var pend = save.achievements.indexOf(id) < 0;
      AU.sfx('ach');
      toast(t('achGot', { a: L(I.ACH[id].name) }) + (pend ? '\n(' + t('pending') + ')' : ''), 3200);
    });
  }
  function codexCheck() { announce(G.codexAch(save, achOpts())); }

  /* ---------- cards ---------- */
  function cardLinesHTML(v) {
    return I.cardLines(v).map(function (l) {
      var tags = (l.tag ? ' <span class="tag ' + l.tag + '">' + l.tag + '</span>' : '') + (l.anc ? ' <span class="tag ANCHOR">ANCHOR</span>' : '');
      if (l.k === 'sch') return '<div class="ln sch"><span class="d">' + A.glyph('clock') + l.d + '</span> ' + esc(l.text) + tags + '</div>';
      return '<div class="ln ' + l.k + '">' + esc(l.text) + tags + '</div>';
    }).join('');
  }
  function cardHTML(id, up, o) {
    o = o || {};
    var v = CARDS.view(id, up), el = o.el || 'div';
    var cost = o.cost != null ? o.cost : v.cost;
    var costH = v.unplay || v.cost < 0 ? '<span class="cost x">✕</span>' : '<span class="cost' + (o.cost != null && o.cost < v.cost ? ' free' : '') + '">' + cost + '</span>';
    var label = I.cardName(id) + (up ? '+' : '') + ' — ' + (v.unplay ? '' : cost + ' · ') + I.cardPlain(v);
    return '<' + el + ' class="card ' + v.type + (up ? ' up' : '') + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + ' aria-label="' + esc(label) + '">' + costH +
      '<div class="cname">' + esc(I.cardName(id)) + '</div><div class="cart">' + A.cardArt(v) + '</div><div class="ctext">' + cardLinesHTML(v) + '</div>' +
      '<div class="ctype">' + esc(t('ty_' + v.type)) + ' · ' + esc(t('rar_' + v.rar)) + '</div>' + (o.extra || '') + '</' + el + '>';
  }
  function kwHTML(id) {
    var c = CARDS.BY_ID[id]; if (!c || !c.keywords.length) return '';
    return '<div class="kw-box">' + c.keywords.map(function (k) { return '<div><b>' + esc(L(I.KW[k].name)) + '</b> ' + esc(L(I.KW[k].desc)) + '</div>'; }).join('') + '</div>';
  }
  function cardDetail(id, up) {
    var c = CARDS.BY_ID[id];
    var body = '<div class="compare">' + cardHTML(id, !!up, { cls: 'big' }) + (c.upg && !up ? '<span class="arrow">→</span>' + cardHTML(id, true, { cls: 'big' }) : '') + '</div>' + kwHTML(id) +
      '<div class="row end"><button class="btn" data-close autofocus>' + esc(t('close')) + '</button></div>';
    openModal(body, { cls: 'wide', label: I.cardName(id) });
  }
  function relicHTML(id, o) {
    o = o || {}; var r = K.RELICS[id];
    return '<' + (o.el || 'div') + ' class="relic-card"' + (o.attrs || '') + '>' + A.relic(id, r.rar) + '<div><b>' + esc(L(r.name)) + '</b><span>' + esc(L(r.desc)) + '</span></div></' + (o.el || 'div') + '>';
  }
  function relicInfo(id) { openModal(relicHTML(id) + '<p class="muted small">' + esc(t('rar_' + K.RELICS[id].rar)) + '</p><div class="row end"><button class="btn" data-close autofocus>' + esc(t('close')) + '</button></div>', { cls: 'small' }); }

  /* deck viewer and pickers */
  function deckList(deck) { return deck.map(function (c, i) { return { c: c, i: i }; }).sort(function (a, b) { var ta = 'ATK SKL PWR SPC CUR'.indexOf(CARDS.BY_ID[a.c.id].type), tb = 'ATK SKL PWR SPC CUR'.indexOf(CARDS.BY_ID[b.c.id].type); return ta - tb || (a.c.id < b.c.id ? -1 : a.c.id > b.c.id ? 1 : 0); }); }
  function showDeck(deck, title) {
    var w = openModal('<div class="head"><h2>' + esc(title || t('deckView')) + ' · ' + deck.length + '</h2><button class="btn small" data-close>' + esc(t('close')) + '</button></div><div class="card-grid">' +
      deckList(deck).map(function (x) { return '<button class="card-pick" data-id="' + x.c.id + '" data-up="' + (x.c.up ? 1 : 0) + '">' + cardHTML(x.c.id, x.c.up) + '</button>'; }).join('') + '</div>', { cls: 'wide', label: title || t('deckView') });
    on('.card-pick', 'click', function (e, b) { cardDetail(b.dataset.id, b.dataset.up === '1'); }, w);
  }
  function pickFromDeck(idxs, title, onPick, o) {
    o = o || {};
    var run = save.run;
    var list = deckList(run.deck).filter(function (x) { return idxs.indexOf(x.i) >= 0; });
    var w = openModal('<div class="head"><h2>' + esc(title) + '</h2>' + (o.noSkip ? '' : '<button class="btn small ghost" data-skip>' + esc(t('skip')) + '</button>') + '</div>' +
      (list.length ? '<div class="card-grid">' + list.map(function (x) { return '<button class="card-pick" data-i="' + x.i + '">' + cardHTML(x.c.id, x.c.up) + '</button>'; }).join('') + '</div>' : '<p class="muted">—</p>'),
      { cls: 'wide', sticky: true, label: title });
    var sk = $('[data-skip]', w); if (sk) sk.addEventListener('click', function () { closeModal(true); onPick(null); });
    on('.card-pick', 'click', function (e, b) {
      var i = +b.dataset.i, c = run.deck[i];
      if (o.upgrade) {
        var w2 = openModal('<h2>' + esc(t('chooseUpgrade')) + '</h2><div class="compare"><div class="center"><p class="kicker">' + esc(t('before')) + '</p>' + cardHTML(c.id, false, { cls: 'mid' }) + '</div><span class="arrow">→</span><div class="center"><p class="kicker">' + esc(t('after')) + '</p>' + cardHTML(c.id, true, { cls: 'mid' }) + '</div></div>' +
          '<div class="row end"><button class="btn ghost" data-close>' + esc(t('back')) + '</button><button class="btn primary" data-ok autofocus>' + esc(t('upgraded')) + '</button></div>', { cls: 'small' });
        $('[data-ok]', w2).addEventListener('click', function () { closeModal(true); closeModal(true); onPick(i); });
      } else { closeModal(true); onPick(i); }
    }, w);
  }
  function pickCard(ids, title, onPick, o) {
    o = o || {};
    ids.forEach(function (id) { G.see(save, 'card', id); });
    var w = openModal('<h2 class="center">' + esc(title) + '</h2><div class="card-row">' + ids.map(function (id, k) { return '<button class="card-pick" data-k="' + k + '">' + cardHTML(id, false, { cls: 'mid' }) + '</button>'; }).join('') + '</div>' +
      '<div id="pick-kw"></div><div class="row center"><button class="btn ghost" data-skip>' + esc(o.skipLabel || t('skipCard')) + '</button></div>', { cls: 'wide', sticky: true, label: title });
    on('.card-pick', 'click', function (e, b) { closeModal(true); onPick(ids[+b.dataset.k]); }, w);
    on('.card-pick', 'pointerenter', function (e, b) { $('#pick-kw', w).innerHTML = kwHTML(ids[+b.dataset.k]); }, w);
    $('[data-skip]', w).addEventListener('click', function () { closeModal(true); onPick(null); });
  }

  /* ---------- top bar ---------- */
  function barHTML(o) {
    o = o || {}; var run = save.run;
    var s = '<div class="bar">';
    if (run && !o.tut) {
      s += '<span class="stat hp" title="' + esc(t('hp')) + '">' + A.glyph('heart') + (o.hp != null ? o.hp : run.hp) + '/' + (o.max != null ? o.max : run.maxHp) + '</span>';
      s += '<span class="stat gold" title="' + esc(t('gold')) + '">' + A.glyph('coin') + run.gold + '</span>';
      s += '<span class="chip">' + esc(t('actN', { a: run.act })) + (run.loop ? ' · ' + esc(t('loopN', { n: run.loop })) : '') + '</span>';
      if (run.daily) s += '<span class="chip gold">' + A.glyph('calendar') + esc(run.daily) + '</span>';
      if (practice()) s += '<span class="chip mint">' + esc(t('practice')) + '</span>';
      if (!GATE.full()) s += '<span class="trial-badge">' + esc(t('trialBadge')) + '</span>';
    }
    if (o.extra) s += o.extra;
    s += '<span class="sp"></span>';
    if (run && !o.tut) {
      s += '<div class="relic-strip">' + run.relics.map(function (id) { return '<button class="relic-mini" data-relic="' + id + '" title="' + esc(relicName(id)) + '">' + A.relic(id, K.RELICS[id].rar) + '</button>'; }).join('') + '</div>';
      s += '<button class="btn small" data-deck>' + A.glyph('deck') + esc(t('deckBtn', { n: run.deck.length })) + '</button>';
    }
    s += '<button class="icon-btn" data-menu aria-label="' + esc(t('settings')) + '">' + A.glyph('gear') + '</button></div>';
    return s;
  }
  function wireBar(el) {
    on('[data-relic]', 'click', function (e, b) { relicInfo(b.dataset.relic); }, el);
    on('[data-deck]', 'click', function () { showDeck(save.run.deck); }, el);
    on('[data-menu]', 'click', function () { runMenu(); }, el);
  }
  function runMenu() {
    var inRun = !!save.run && screen !== 'title';
    var w = openModal('<h2>' + esc(t('settings')) + '</h2><div class="menu-col">' +
      '<button class="btn" data-set>' + A.glyph('gear') + esc(t('settings')) + '</button>' +
      '<button class="btn" data-how>' + A.glyph('help') + esc(t('guide')) + '</button>' +
      (inRun ? '<button class="btn" data-title>' + esc(t('toTitle')) + '</button>' : '') +
      '<button class="btn ghost" data-close>' + esc(t('close')) + '</button></div>', { cls: 'small' });
    $('[data-set]', w).addEventListener('click', function () { closeModal(true); showSettings(true); });
    $('[data-how]', w).addEventListener('click', function () { closeModal(true); showHow(true); });
    var tb = $('[data-title]', w); if (tb) tb.addEventListener('click', function () { closeModal(true); persist(); B = null; showTitle(); });
  }

  /* ---------- title ---------- */
  function showTitle() {
    screen = 'title'; B = null; closeAll(); playMusic('title');
    var run = save.run, m = save.meta, cont = run && !run.over;
    app.innerHTML = '<div class="screen title-screen"><div class="bd">' + A.backdrop(0) + '</div><div class="title-inner">' +
      '<div class="title-art">' + A.logo() + A.fox({ mood: 'idle' }) + '</div>' +
      '<h1 class="title-logo">' + esc(t('title')) + '</h1><p class="title-sub">' + esc(t('titleSub')) + '</p>' +
      '<div class="menu-col">' +
      (cont ? '<button class="btn primary big col" data-cont>' + esc(t('cont')) + '<small>' + esc(t('runInfo', { a: run.act, hp: run.hp, max: run.maxHp, g: run.gold })) + '</small></button>' : '') +
      '<button class="btn ' + (cont ? '' : 'primary big') + '" data-new>' + esc(t('newRun')) + '</button>' +
      '<button class="btn ghost" data-tut>' + esc(t('tutorial')) + '</button></div>' +
      '<div class="title-tools">' +
      '<button class="btn" data-how>' + A.glyph('help') + esc(t('guide')) + '</button>' +
      '<button class="btn" data-codex>' + A.glyph('book') + esc(t('codex')) + '</button>' +
      '<button class="btn" data-ach>' + A.glyph('trophy') + esc(t('achievements')) + '</button>' +
      '<button class="btn" data-set>' + A.glyph('gear') + esc(t('settings')) + '</button></div>' +
      '<div class="title-meta"><span class="chip">' + esc(ENT.isDemoBuild() ? t('edDemo') : t('edFull')) + '</span>' +
      (m.totalRuns ? '<span>' + esc(t('totalRuns', { n: m.totalRuns, c: m.clears, f: m.memoryFragments })) + '</span>' : '') +
      (m.best ? '<span>' + esc(t('bestScore', { s: m.best })) + '</span>' : '') +
      (save.playedSeconds > 59 ? '<span>' + esc(t('playTime', { t: fmtTime(save.playedSeconds) })) + '</span>' : '') + '</div>' +
      '</div></div>';
    on('[data-cont]', 'click', function () { AU.sfx('tap'); resumeRun(); });
    on('[data-new]', 'click', function () {
      AU.sfx('tap');
      if (cont) confirmBox(t('abandonAsk'), t('abandon'), function () { abandonRun(); showSetup(); }, { danger: true });
      else if (!m.tutorialDone && !m.totalRuns) {
        var w = openModal('<p class="confirm-msg">' + esc(t('tutorialAsk')) + '</p><div class="row end"><button class="btn ghost" data-no>' + esc(t('tutorialNo')) + '</button><button class="btn primary" data-yes autofocus>' + esc(t('tutorialYes')) + '</button></div>', { cls: 'small' });
        $('[data-yes]', w).addEventListener('click', function () { closeModal(true); startTutorial(0); });
        $('[data-no]', w).addEventListener('click', function () { closeModal(true); m.tutorialDone = true; persist(); showSetup(); });
      } else showSetup();
    });
    on('[data-tut]', 'click', function () { AU.sfx('tap'); if (cont) confirmBox(t('abandonAsk'), t('abandon'), function () { abandonRun(); startTutorial(0); }, { danger: true }); else startTutorial(0); });
    on('[data-how]', 'click', function () { showHow(); });
    on('[data-codex]', 'click', function () { showCodex('cards'); });
    on('[data-ach]', 'click', function () { showAch(); });
    on('[data-set]', 'click', function () { showSettings(); });
  }
  function abandonRun() {
    var run = save.run; if (!run) return;
    if (!run.over) run.over = { win: false, act: run.act, step: run.step, abandoned: true };
    G.finishRun(save, run, { full: GATE.full(), practice: practice() });
    save.run = null; persist();
  }

  /* ---------- setup ---------- */
  var setup = { diff: 'standard', deck: 'standard', mode: 'normal', seed: '' };
  function showSetup() {
    screen = 'setup'; closeAll(); playMusic('title');
    var full = GATE.full();
    if (!GATE.canDifficulty(setup.diff) || !G.diffOpen(save, setup.diff)) setup.diff = 'standard';
    if (!full) { setup.deck = 'standard'; setup.mode = 'normal'; }
    if (setup.mode === 'endless' && !save.meta.endlessUnlocked) setup.mode = 'normal';
    function opt(group, val, title, desc, ok, why) {
      return '<button class="opt" data-g="' + group + '" data-v="' + val + '" aria-pressed="' + (setup[group] === val) + '"' + (ok ? '' : ' disabled') + '><b>' + esc(title) + '</b><span>' + esc(ok ? desc : why) + '</span></button>';
    }
    var daily = save.meta.dailies[today()];
    app.innerHTML = '<div class="screen"><div class="bd">' + A.backdrop(0) + '</div><div class="wrap">' +
      '<div class="head"><button class="icon-btn" data-back aria-label="' + esc(t('back')) + '">←</button><h2>' + esc(t('setupTitle')) + '</h2></div>' +
      '<h3>' + esc(t('mode')) + '</h3><div class="opt-grid">' +
      opt('mode', 'normal', t('modeNormal'), t('act1') + ' → ' + t('act2') + ' → ' + t('act3'), true) +
      opt('mode', 'endless', t('modeEndless'), t('modeEndlessD'), full && save.meta.endlessUnlocked, full ? t('endlessLocked') : t('fullOnly')) +
      opt('mode', 'daily', t('modeDaily'), t('modeDailyD') + (daily ? ' · ' + t('dailyBest', { s: daily }) : ''), GATE.canMode('daily'), t('fullOnly')) + '</div>' +
      '<div id="setup-more"' + (setup.mode === 'daily' ? ' hidden' : '') + '>' +
      '<h3>' + esc(t('difficulty')) + '</h3><div class="opt-grid">' +
      D.DIFF_ORDER.map(function (d) {
        var ok = GATE.canDifficulty(d) && G.diffOpen(save, d), need = D.DIFFS[d].need;
        return opt('diff', d, t(d), t('d_' + d), ok, !GATE.canDifficulty(d) ? t('fullOnly') : t('diffLocked', { d: t(need) }));
      }).join('') + '</div>' +
      '<h3>' + esc(t('deck')) + '</h3><div class="opt-grid">' +
      ['standard', 'stopper', 'regressor'].map(function (k) { return opt('deck', k, t('deck_' + k), t('dk_' + k), k === 'standard' || full, t('fullOnly')); }).join('') + '</div>' +
      '<h3>' + esc(t('seed')) + '</h3><input class="seed-in" inputmode="numeric" maxlength="9" placeholder="' + esc(t('seedRandom')) + '" value="' + esc(setup.seed) + '"></div>' +
      '<div class="row end"><button class="btn primary big" data-start>' + esc(t('startRun')) + '</button></div></div></div>';
    on('[data-back]', 'click', showTitle);
    on('.opt', 'click', function (e, b) { setup[b.dataset.g] = b.dataset.v; AU.sfx('tap'); showSetup(); });
    var si = $('.seed-in'); if (si) si.addEventListener('input', function () { setup.seed = si.value.replace(/\D/g, ''); si.value = setup.seed; });
    on('[data-start]', 'click', function () { startRun(); });
  }
  function startRun() {
    var daily = setup.mode === 'daily' ? today() : null;
    var seed = daily ? R.dailySeed(daily) : (parseInt(setup.seed, 10) || ((Math.random() * 1e9) >>> 0) || 1);
    var run = R.newRun({ seed: seed, difficulty: daily ? 'standard' : setup.diff, deck: daily ? 'standard' : setup.deck, daily: daily, endless: setup.mode === 'endless' });
    save.run = run; G.seeDeck(save, run.deck); persist();
    AU.sfx('door');
    story(L(K.STORY.intro), function () { story(L(K.STORY.act1), showMap, { head: t('actN', { a: 1 }) + ' · ' + t('act1') }); });
  }

  /* ---------- the map ---------- */
  var KIND_G = { fight: 'sword', elite: 'skull', event: 'event', shop: 'shop', rest: 'rest', boss: 'crown', final: 'crown' };
  function showMap() {
    var run = save.run;
    screen = 'map'; B = null; closeAll(); playMusic('act' + Math.min(3, run.act));
    var steps = run.maps[run.act], actName = t('act' + Math.min(3, run.act));
    var s = '<div class="screen"><div class="bd">' + A.backdrop(run.act, run.seed) + '</div>' + barHTML() + '<div class="wrap">' +
      '<div class="head"><h2>' + esc(t('actN', { a: run.act })) + ' · ' + esc(actName) + '</h2><span class="muted small">' + esc(t('chooseDoor')) + '</span></div><div class="map">';
    steps.forEach(function (lanes, si) {
      var state = si < run.step ? 'done' : si === run.step ? 'now' : 'later', taken = null;
      run.path.forEach(function (p) { if (p[0] === run.act && p[1] === si) taken = p[2]; });
      s += '<div class="step ' + state + '"><div class="step-n">' + (si === steps.length - 1 && lanes[0].kind !== 'fight' ? A.glyph('crown') : si + 1) + '</div><div class="doors' + (lanes.length === 1 ? ' one' : '') + '">';
      lanes.forEach(function (n, li) {
        var names = n.enc && (state === 'now' || n.kind === 'boss' || n.kind === 'final') ? n.enc.map(enemyName).join(' · ') : '';
        s += '<button class="door k-' + n.kind + (taken === li ? ' taken' : '') + '" data-lane="' + li + '"' + (state === 'now' ? '' : ' disabled') + '>' + A.glyph(KIND_G[n.kind]) +
          '<div><b>' + esc(t('k_' + n.kind)) + '</b><span>' + esc(names || t('kd_' + n.kind)) + '</span></div>' + (state === 'now' && lanes.length > 1 ? '<kbd style="margin-left:auto">' + (li + 1) + '</kbd>' : '') + '</button>';
      });
      s += '</div></div>';
    });
    s += '</div></div></div>';
    app.innerHTML = s; wireBar(app);
    on('.step.now .door', 'click', function (e, b) { enterNode(+b.dataset.lane); });
  }
  function enterNode(lane) {
    var run = save.run;
    R.enter(run, lane, ctx());
    AU.sfx('door'); persist();
    route();
  }
  /* where a run with a node in progress goes */
  function route() {
    var run = save.run, n = run.node;
    if (!n) return showMap();
    if (run.pending) return showRewards();
    if (R.isBattle(n.kind) || (n.kind === 'event' && n.enc)) {
      if (n.kind === 'final' && !n.storySeen) { n.storySeen = true; return story(L(K.STORY.final), function () { startRunBattle(); }); }
      return startRunBattle();
    }
    if (n.kind === 'event') return showEvent();
    if (n.kind === 'shop') return showShop();
    if (n.kind === 'rest') return showRest();
    showMap();
  }
  function resumeRun() {
    var run = save.run;
    if (!GATE.canEnterAct(run.act)) return showDemoWait();
    if (run.node && (R.isBattle(run.node.kind) || run.node.enc) && !run.pending) toast(t('battleResume'), 3200);
    route();
  }
  function showDemoWait() {
    var w = openModal('<div class="gate-card">' + A.fox({}) + '<p>' + esc(t('demoHasFull')) + '</p></div><div class="menu-col"><button class="btn primary" data-unlock>' + esc(t('unlockBtn', { p: won(ENT.price()) })) + '</button>' +
      '<button class="btn" data-again>' + esc(t('againFree')) + '</button><button class="btn ghost" data-close>' + esc(t('later')) + '</button></div>', { cls: 'small' });
    $('[data-unlock]', w).addEventListener('click', function () { closeModal(true); showStore(); });
    $('[data-again]', w).addEventListener('click', function () { closeModal(true); abandonRun(); showSetup(); });
  }

  /* ---------- battle ---------- */
  var B = null;
  function startRunBattle() {
    var run = save.run, n = run.node;
    var kind = n.kind === 'event' ? 'fight' : n.kind;
    startBattle(R.battleOpts(run, n), { kind: kind });
  }
  function startBattle(opts, o) {
    var st = BT.create(opts);
    B = { st: st, sel: -1, target: -1, busy: false, tut: o.tut, kind: o.kind || 'fight', newSeq: {}, hurt: false };
    st.en.forEach(function (e) { G.see(save, 'enemy', e.id); });
    screen = 'battle'; closeAll();
    playMusic(B.kind === 'final' ? 'final' : B.kind === 'boss' ? 'boss' : B.tut != null ? 'act1' : 'act' + Math.min(3, save.run ? save.run.act : 1));
    renderBattle();
    playLog(st.log, false);
    if (st.rule) toast(t('bossRule') + ': ' + L(K.BOSS_RULES[st.rule]), 3600);
  }
  function intentClass(op) { return { dmg: 'atk', mirror: 'atk', copy: 'atk', blk: 'def', str: 'buff', heal: 'buff', weak: 'debuff', vuln: 'debuff', eat: 'bad', curse: 'bad', summon: 'bad' }[op] || ''; }
  function intentChip(st, i, it, later) {
    if (it.skip) return '<span class="intent skip' + (later ? ' later' : '') + '" title="' + esc(L(I.INTENT.skip)) + '">' + A.intentIcon('skip') + '</span>';
    return it.acts.map(function (a) {
      var txt = '';
      if (a.op === 'dmg' || a.op === 'mirror' || a.op === 'copy') { var d = BT.intentDamage(st, i, a); txt = d.v + (d.n > 1 || a.op === 'mirror' ? '×' + d.n : ''); }
      else if (a.op === 'str') txt = '+' + a.v;
      else if (a.op !== 'summon') txt = a.v || '';
      var tip = I.fill(L(I.INTENT[a.op]), { v: a.v });
      return '<span class="intent ' + intentClass(a.op) + (later ? ' later' : '') + '" title="' + esc(tip) + '">' + A.intentIcon(a.op) + (txt !== '' ? '<b>' + txt + '</b>' : '') + '</span>';
    }).join('');
  }
  function statusChips(o, powers) {
    var s = '';
    if (o.str) s += '<span class="st str" title="' + esc(L(I.KW.STR.desc)) + '">' + (o.str > 0 ? '+' : '') + o.str + ' ' + esc(L(I.KW.STR.name)) + '</span>';
    if (o.weak) s += '<span class="st weak" title="' + esc(L(I.KW.WEAK.desc)) + '">' + esc(L(I.KW.WEAK.name)) + ' ' + o.weak + '</span>';
    if (o.vuln) s += '<span class="st vuln" title="' + esc(L(I.KW.VULN.desc)) + '">' + esc(L(I.KW.VULN.name)) + ' ' + o.vuln + '</span>';
    if (o.skip) s += '<span class="st weak">RIFT ' + o.skip + '</span>';
    if (powers) Object.keys(powers).forEach(function (k) { s += '<span class="st pw" title="' + esc(I.fill(L(I.POWER[k]), { v: powers[k] })) + '">★' + esc(I.fill(L(I.POWER[k]), { v: powers[k] }).slice(0, 14)) + '…</span>'; });
    return s;
  }
  function hpBar(hp, max, blk) {
    return '<div class="hpwrap"><div class="hpbar' + (blk ? ' blkd' : '') + '"><i style="width:' + Math.max(0, Math.min(100, hp * 100 / max)) + '%"></i><span>' + hp + '/' + max + '</span></div>' + (blk ? '<span class="blk-badge">' + A.intentIcon('blk') + blk + '</span>' : '') + '</div>';
  }
  function needsPick(st, hi) { var c = st.hand[hi]; return c && BT.needsTarget(BT.view(c)) && BT.alive(st).length > 1; }
  function entIcon(op) { return op === 'dmg' ? A.intentIcon('dmg') : op === 'blk' ? A.intentIcon('blk') : op === 'heal' ? A.intentIcon('heal') : op === 'rift' ? A.intentIcon('skip') : op === 'draw' ? A.glyph('deck') : op === 'nrg' ? A.glyph('bolt') : A.glyph('clock'); }
  function tlHTML(st) {
    var cap = BT.cap(st), cols = [1, 2, 3], s = '<div class="tl" aria-label="' + esc(t('timeline')) + '"><div class="tl-head">' + A.glyph('clock') + esc(t('timeline')) +
      '<span class="cap' + (st.tl.length >= cap ? ' full' : '') + '">' + esc(t('tlCap', { n: st.tl.length, m: cap })) + '</span></div><div class="tl-cols">';
    cols.forEach(function (k) {
      var due = st.turn + k, ents = st.tl.filter(function (x) { return k === 1 ? x.due <= due : x.due === due; }).sort(function (a, b) { return a.seq - b.seq; });
      s += '<div class="tl-col' + (k === 1 ? ' next' : '') + '"><h5>' + esc(t('turnN', { n: due })) + ' · ' + esc(I.inTurns(k)) + '</h5>';
      if (!ents.length) s += '<div class="tl-empty">·</div>';
      ents.forEach(function (x) {
        var who = x.tg === 'all' ? 'ALL' : x.tg === 'one' && x.t != null && st.en[x.t] ? enemyName(st.en[x.t].id).split(' ').slice(-1)[0] : '';
        var tip = I.phrase({ op: x.op, v: x.v, n: x.n, tg: x.tg, w: 'sch', d: k }) + (x.tag ? ' (' + x.tag + ')' : '') + (x.anc ? ' (ANCHOR)' : '') + (x.src ? ' — ' + I.cardName(x.src) : '');
        s += '<div class="tl-ent ' + (x.tag || '') + (x.anc ? ' anc' : '') + (B.newSeq[x.seq] ? ' new' : '') + '" title="' + esc(tip) + '">' + entIcon(x.op) + '<b>' + x.v + (x.n > 1 ? '×' + x.n : '') + '</b>' +
          (x.tag ? '<span class="tag ' + x.tag + '">' + x.tag.charAt(0) + '</span>' : '') + (x.anc ? '<span class="tag ANCHOR">⚓</span>' : '') + (who ? '<span class="who">' + esc(who) + '</span>' : '') + '</div>';
      });
      s += '</div>';
    });
    return s + '</div></div>';
  }
  function renderBattle() {
    var st = B.st, run = save.run;
    var tip = B.tut != null ? '<div class="tip-banner"><b>' + esc(t('tutN', { n: B.tut + 1 })) + '</b> ' + esc(t(K.TUTORIAL[B.tut].tip)) + ' <button class="btn small ghost" data-tutskip>' + esc(t('tutSkip')) + '</button></div>' : '';
    var rule = st.rule ? '<div class="rule-banner">' + esc(t('bossRule')) + ': ' + esc(L(K.BOSS_RULES[st.rule])) + '</div>' : '';
    var selCard = B.sel >= 0 ? st.hand[B.sel] : null, selView = selCard ? BT.view(selCard) : null;
    var targeting = selCard && BT.needsTarget(selView);
    var foes = st.en.map(function (e, i) {
      var d = K.ENEMIES[e.id], dead = e.hp <= 0, its = dead ? [] : BT.intents(st, i);
      var prev = '';
      if (selCard && !dead && (i === B.target || !targeting)) { var pd = BT.previewCardDamage(st, selCard, i); if (pd > 0 && (targeting ? i === B.target : true)) prev = '<span class="preview-dmg">−' + pd + '</span>'; }
      return '<div class="foe' + (d.kind === 'B' || d.kind === 'F' ? ' boss' : '') + (dead ? ' dead' : '') + (targeting && !dead ? ' targetable' : '') + (targeting && i === B.target ? ' target' : '') + '" data-foe="' + i + '" role="button" tabindex="0" aria-label="' + esc(enemyName(e.id) + ' ' + e.hp + '/' + e.max) + '">' +
        prev + '<div class="intents">' + its.map(function (it, k) { return intentChip(st, i, it, k > 0); }).join('<span class="intent-lab">›</span>') + '</div>' +
        A.enemy(e.id) + '<div class="foe-name">' + esc(enemyName(e.id)) + (d.phases ? ' · ' + esc(t('phaseN', { n: e.ph + 1 })) : '') + '</div>' + hpBar(e.hp, e.max, e.blk) +
        '<div class="statuses">' + statusChips(e) + '</div></div>';
    }).join('');
    var legal = BT.legal(st).length;
    var me = '<div class="me" id="me">' + A.fox({ mood: st.phase === 'win' ? 'happy' : B.hurt ? 'hurt' : 'idle' }) +
      '<div class="me-stats">' + hpBar(st.p.hp, st.p.max, st.p.blk) + '<div class="statuses" style="justify-content:flex-start">' + statusChips(st.p, st.p.powers) + (st.p.revive ? '<span class="st pw">♥' + st.p.revive + '</span>' : '') + '</div>' +
      '<div class="piles"><button class="pile" data-pile="draw">' + esc(t('drawPile', { n: st.draw.length })) + '</button><button class="pile" data-pile="disc">' + esc(t('discardPile', { n: st.disc.length })) + '</button>' + (st.gone.length ? '<button class="pile" data-pile="gone">' + esc(t('gonePile', { n: st.gone.length })) + '</button>' : '') + '</div></div>' +
      '<div class="nrg' + (st.p.nrg ? '' : ' empty') + '" title="' + esc(t('energy')) + '">' + st.p.nrg + '<small>' + esc(t('energy')) + '</small></div>' +
      '<div class="actions"><button class="btn small" data-rewind' + (BT.canRewind(st) && !B.busy ? '' : ' disabled') + ' title="' + esc(L(I.KW.REWIND.desc)) + '">' + A.glyph('rewind') + esc(t('rewind', { n: st.rew })) + ' <kbd>R</kbd></button>' +
      '<button class="btn primary' + (!legal && save.settings.hint !== false ? ' pulse' : '') + '" data-end' + (B.busy || st.phase !== 'player' ? ' disabled' : '') + '>' + esc(t('endTurn')) + ' <kbd>Space</kbd></button></div></div>';
    var n = st.hand.length, cw = root.innerWidth <= 520 ? 92 : 112, avail = Math.min(root.innerWidth, 980) - 24;
    var ov = n > 1 ? Math.max(-6, Math.ceil(cw - (avail - cw) / (n - 1))) : 0;
    var hand = st.hand.map(function (c, hi) {
      var why = BT.blockedReason(st, c);
      return cardHTML(c.id, c.up, { el: 'button', cost: BT.costOf(st, c), cls: (B.sel === hi ? 'sel' : '') + (why ? ' no' : ''), attrs: ' data-hi="' + hi + '"' + (hi ? ' style="margin-left:' + (-ov) + 'px"' : ''), extra: hi < 9 ? '<span class="num">' + (hi + 1) + '</span>' : '' });
    }).join('');
    var hint = selCard ? '<div class="center small" style="padding:0 12px;color:var(--q)">' + esc(targeting && BT.alive(st).length > 1 ? t('pickTarget') : t('play') + ' ↵') + '</div>' : '';
    var extra = '<span class="chip gold">' + A.glyph('clock') + esc(t('turnN', { n: st.turn })) + '</span>';
    app.innerHTML = '<div class="screen battle" style="display:flex;flex-direction:column;min-height:100dvh"><div class="bd">' + A.backdrop(save.run && B.tut == null ? save.run.act : 1, B.kind) + '</div>' +
      barHTML({ tut: B.tut != null, hp: st.p.hp, max: st.p.max, extra: extra }) + tip + rule +
      '<div class="foes" style="flex:1">' + foes + '</div>' + tlHTML(st) + me + hint + (selCard ? '<div style="padding:0 12px">' + kwHTML(selCard.id) + '</div>' : '') + '<div class="hand">' + hand + '</div></div>';
    wireBar(app);
    on('[data-hi]', 'click', function (e, b) { cardTap(+b.dataset.hi); });
    on('[data-foe]', 'click', function (e, b) { foeTap(+b.dataset.foe); });
    on('[data-foe]', 'keydown', function (e, b) { if (e.key === 'Enter') { e.stopPropagation(); foeTap(+b.dataset.foe); } });
    on('[data-end]', 'click', function () { doEndTurn(); });
    on('[data-rewind]', 'click', function () { askRewind(); });
    on('[data-pile]', 'click', function (e, b) { var p = B.st[b.dataset.pile]; showDeck(p.map(function (c) { return { id: c.id, up: c.up }; }), b.textContent); });
    on('[data-tutskip]', 'click', function () { save.meta.tutorialDone = true; persist(); B = null; showSetup(); });
  }
  function cardTap(hi) {
    if (!B || B.busy || B.st.phase !== 'player') return;
    var st = B.st;
    if (B.sel === hi) return tryPlay(hi, B.target);
    var why = BT.blockedReason(st, st.hand[hi]);
    if (why) { AU.sfx('deny'); toast(t('err_' + why)); }
    AU.sfx('card');
    B.sel = hi;
    if (needsPick(st, hi) && !(st.en[B.target] && st.en[B.target].hp > 0)) B.target = st.en.indexOf(BT.alive(st)[0]);
    renderBattle();
  }
  function foeTap(i) {
    if (!B || B.busy) return;
    var st = B.st;
    if (B.sel >= 0 && BT.needsTarget(BT.view(st.hand[B.sel]))) { B.target = i; return tryPlay(B.sel, i); }
    enemyInfo(st, i);
  }
  function tryPlay(hi, target) {
    var st = B.st, c = st.hand[hi];
    var r = BT.playCard(st, hi, target >= 0 ? target : null);
    if (!r.ok) {
      AU.sfx('deny');
      if (r.err === 'target') { B.sel = hi; renderBattle(); }
      toast(t('err_' + r.err));
      return;
    }
    B.sel = -1;
    if (BT.alive(st).length && !(st.en[B.target] && st.en[B.target].hp > 0)) B.target = st.en.indexOf(BT.alive(st)[0]);
    void c;
    afterAction(r.log, false);
  }
  function doEndTurn() {
    if (!B || B.busy || B.st.phase !== 'player') return;
    B.sel = -1;
    var r = BT.endTurn(B.st);
    afterAction(r.log, true);
  }
  function askRewind() {
    if (!B || B.busy || !BT.canRewind(B.st)) { if (B && !B.busy) toast(t('rewindNo')); return; }
    confirmBox(t('rewindAsk', { t: BT.rewindTarget(B.st) }), t('rewind', { n: B.st.rew }), function () {
      var r = BT.rewind(B.st);
      if (!r.ok) return;
      AU.sfx('rewind'); flash('rewind'); B.sel = -1; B.hurt = false;
      afterAction(r.log, false);
    });
  }
  function afterAction(log, enemyTurn) {
    B.newSeq = {};
    log.forEach(function (ev) { if (ev.k === 'sched') B.newSeq[ev.e.seq] = 1; });
    B.hurt = log.some(function (ev) { return ev.k === 'hurt'; });
    B.busy = true;
    renderBattle();
    playLog(log, enemyTurn).then(function () {
      B.busy = false;
      if (B.st.phase === 'win') return onWin();
      if (B.st.phase === 'lose') return onLose();
      renderBattle();
    });
  }
  function foeEl(i) { return $('[data-foe="' + i + '"]'); }
  function playLog(log, enemyTurn) {
    var seq = Promise.resolve(), played = {}, stepMs = enemyTurn ? 230 : 70;
    if (enemyTurn) seq = seq.then(function () { return sleep(150); });
    log.forEach(function (ev) {
      seq = seq.then(function () {
        var me = $('#me'), wait = 0;
        switch (ev.k) {
          case 'hit':
            if (ev.who === 'p') { if (ev.v > 0) { floater(me, '−' + ev.v, 'dmg'); flash('hurt'); AU.sfx('hurt'); var fx = $('.me .fox'); if (fx && !reduceMotion) { fx.classList.remove('shake'); void fx.offsetWidth; fx.classList.add('shake'); } } else { floater(me, '🛡 ' + ev.blocked, 'blk'); AU.sfx('blocked'); } wait = stepMs; }
            else { var f = foeEl(ev.who); floater(f, ev.v > 0 ? '−' + ev.v : '🛡' + ev.blocked, ev.v > 0 ? 'dmg' : 'blk'); if (f && !reduceMotion) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); } AU.sfx(ev.v > 0 ? 'hit' : 'blocked', ev.v); wait = enemyTurn ? stepMs : 40; }
            break;
          case 'blk': if (ev.who === 'p') floater(me, '+' + ev.v + ' 🛡', 'blk'); else floater(foeEl(ev.who), '+' + ev.v + ' 🛡', 'blk'); if (!played.blk) AU.sfx('block'); played.blk = 1; break;
          case 'heal': floater(ev.who == null ? me : foeEl(ev.who), '+' + ev.v, 'heal'); AU.sfx('heal'); break;
          case 'sched': if (!played.sched) AU.sfx('sched'); played.sched = 1; break;
          case 'fire': if (!played.fire) { AU.sfx('fire'); floater(me, '⏰', 'info'); } played.fire = 1; wait = 120; break;
          case 'reso': flash('reso'); banner(t('resonance')); AU.sfx('reso'); wait = 300; break;
          case 'overflow': toast(t('tlOverflow')); AU.sfx('cancel'); break;
          case 'tlFull': toast(t('tlFull')); AU.sfx('deny'); break;
          case 'cancel': AU.sfx('cancel'); break;
          case 'rift': floater(foeEl(ev.who), t('riftShown'), 'info'); AU.sfx('rift'); break;
          case 'anchor': AU.sfx('anchor'); break;
          case 'power': AU.sfx('power'); break;
          case 'curse': floater(foeEl(ev.who), '☠ ' + I.cardName(ev.c), 'info'); AU.sfx('curse'); wait = stepMs; break;
          case 'eaten': floater(foeEl(ev.who), '⏰✕', 'info'); AU.sfx('cancel'); wait = stepMs; break;
          case 'kill': AU.sfx('kill'); wait = 120; break;
          case 'revive': banner(t('revived')); AU.sfx('heal'); wait = 500; break;
          case 'phase': banner(t('phaseN', { n: ev.ph + 1 })); if (ev.rule) toast(t('bossRule') + ': ' + L(K.BOSS_RULES[ev.rule]), 3600); wait = 500; break;
          case 'turn': if (enemyTurn) { banner(t('turnN', { n: ev.n })); AU.sfx('turn'); wait = 250; } break;
          case 'relic': { var rm = $('[data-relic="' + ev.id + '"]'); if (rm) { rm.classList.remove('flash'); void rm.offsetWidth; rm.classList.add('flash'); } break; }
          case 'skip': floater(foeEl(ev.who), t('riftShown'), 'info'); wait = stepMs; break;
          case 'act': wait = enemyTurn ? 90 : 0; break;
          case 'add': case 'recall': if (!played.draw) AU.sfx('draw'); played.draw = 1; break;
        }
        return wait ? sleep(wait) : null;
      });
    });
    return seq;
  }
  function enemyInfo(st, i) {
    var e = st.en[i], d = K.ENEMIES[e.id];
    var pats = d.phases ? d.phases.map(function (p, k) { return { head: t('phaseN', { n: k + 1 }) + ' · ' + L(K.BOSS_RULES[p.rule]), pat: p.pat }; }) : [{ head: '', pat: d.pat }];
    var body = '<div class="li">' + A.enemy(e.id) + '<div class="t"><b>' + esc(enemyName(e.id)) + '</b><span>' + esc(t('k_' + d.kind)) + ' · ' + esc(t('hpN', { n: e.hp + '/' + e.max })) + '</span></div></div>' +
      pats.map(function (p) {
        return (p.head ? '<h3>' + esc(p.head) + '</h3>' : '<h3>' + esc(t('patternN', { n: p.pat.length })) + '</h3>') + '<div class="list">' + p.pat.map(function (it, k) {
          return '<div class="li small"><b>' + (k + 1) + '</b><div class="intents" style="justify-content:flex-start;flex-wrap:wrap">' + intentChip(st, i, it, false) + '</div><span class="muted">' + esc(it.acts.map(function (a) { return I.fill(L(I.INTENT[a.op]), { v: a.v }); }).join(' · ')) + '</span></div>';
        }).join('') + '</div>';
      }).join('') + '<div class="row end"><button class="btn" data-close autofocus>' + esc(t('close')) + '</button></div>';
    openModal(body, { label: enemyName(e.id) });
  }

  /* win · lose */
  function onWin() {
    var st = B.st;
    AU.sfx('win'); banner(t('win'));
    if (B.tut != null) {
      var n = B.tut;
      return setTimeout(function () {
        if (n < K.TUTORIAL.length - 1) return startTutorial(n + 1);
        save.meta.tutorialDone = true; persist();
        story(t('tutDone'), function () { B = null; showSetup(); }, { mood: 'happy' });
      }, reduceMotion ? 50 : 900);
    }
    var run = save.run;
    R.winBattle(run, st, ctx());
    run.pending.claimed = {};
    announce(G.afterBattle(save, st, achOpts()));
    persist();
    setTimeout(showRewards, reduceMotion ? 50 : 900);
  }
  function onLose() {
    var st = B.st;
    AU.sfx('lose');
    if (B.tut != null) { toast(t('youFell', { t: st.turn })); return setTimeout(function () { startTutorial(B.tut); }, 900); }
    var run = save.run, d = st.death || {}, cause = '';
    if (d.cause && d.cause.enemy) cause = t('causeEnemy', { e: enemyName(d.cause.enemy), v: d.cause.v });
    else if (d.cause && d.cause.card) cause = t('causeCard', { c: I.cardName(d.cause.card) });
    var canR = R.canRetry(run, practice());
    var w = openModal('<div class="gate-card">' + A.fox({ mood: 'hurt' }) + '<h2>' + esc(t('lose')) + '</h2><p>' + esc(t('youFell', { t: d.turn || st.turn })) + '</p>' + (cause ? '<p class="muted">' + esc(cause) + '</p>' : '') + '</div>' +
      '<div class="menu-col">' + (canR ? '<button class="btn primary" data-retry autofocus>' + esc(practice() ? t('retryPractice') : t('retryBtn')) + '</button>' : '') +
      '<button class="btn ' + (canR ? 'ghost' : 'primary') + '" data-end>' + esc(t('endRun')) + '</button></div>', { cls: 'small', sticky: true, label: t('lose') });
    var rb = $('[data-retry]', w);
    if (rb) rb.addEventListener('click', function () { closeModal(true); R.retry(run, practice()); persist(); startRunBattle(); });
    $('[data-end]', w).addEventListener('click', function () { closeModal(true); R.lose(run, st); finishRun(); });
  }

  /* ---------- rewards ---------- */
  function showRewards() {
    var run = save.run, rw = run.pending, cl = rw.claimed || (rw.claimed = {});
    screen = 'rewards'; B = null; closeAll();
    if (rw.relics && !cl.relic) { rw.relics.forEach(function (id) { R.addRelic(run, id); G.see(save, 'relic', id); }); cl.relic = true; AU.sfx('relic'); persist(); }
    if (!cl.gold) { cl.gold = true; if (rw.gold) AU.sfx('coin'); }
    var s = '<div class="screen"><div class="bd">' + A.backdrop(run.act, run.seed) + '</div>' + barHTML() + '<div class="wrap"><div class="panel"><h2>' + esc(t('rewards')) + '</h2>' +
      (rw.half ? '<p class="muted small">' + esc(t('halfReward')) + '</p>' : '') + '<div class="reward-list">';
    if (rw.gold) s += '<div class="reward done">' + A.glyph('coin') + esc(t('goldGot', { n: rw.gold })) + '</div>';
    if (rw.maxHp) s += '<div class="reward done">' + A.glyph('heart') + esc(t('maxHpGot', { n: rw.maxHp })) + '</div>';
    if (rw.healed) s += '<div class="reward done">' + A.glyph('heart') + esc(t('healedN', { n: rw.healed })) + '</div>';
    if (rw.addCards && rw.addCards.length) s += '<div class="reward done">' + A.glyph('skull') + esc(t('cursesAdded', { n: rw.addCards.length })) + '</div>';
    (rw.relics || []).forEach(function (id) { s += '<div class="reward done">' + A.relic(id, K.RELICS[id].rar) + esc(t('relicGot', { r: relicName(id) })) + '</div>'; });
    if (rw.bossRelics && !cl.boss) s += '<button class="reward" data-boss>' + A.glyph('crown') + '<b>' + esc(t('chooseBossRelic')) + '</b></button>';
    else if (rw.bossRelics) s += '<div class="reward done">' + A.relic(cl.boss, K.RELICS[cl.boss].rar) + esc(t('relicGot', { r: relicName(cl.boss) })) + '</div>';
    [['cards', 'c1'], ['cards2', 'c2']].forEach(function (p) {
      if (!rw[p[0]] || !rw[p[0]].length) return;
      if (cl[p[1]] === undefined) s += '<button class="reward" data-pick="' + p[0] + '">' + A.glyph('deck') + '<b>' + esc(t('takeCard')) + '</b></button>';
      else s += '<div class="reward done">' + A.glyph('deck') + esc(cl[p[1]] ? I.cardName(cl[p[1]]) : t('skipCard')) + '</div>';
    });
    s += '</div><div class="row end"><button class="btn primary" data-go>' + esc(t('continueBtn')) + '</button></div></div></div></div>';
    app.innerHTML = s; wireBar(app);
    on('[data-boss]', 'click', function () {
      var w = openModal('<h2>' + esc(t('chooseBossRelic')) + '</h2><div class="list">' + rw.bossRelics.map(function (id) { return relicHTML(id, { el: 'button', attrs: ' data-r="' + id + '"' }); }).join('') + '</div>', { sticky: true });
      on('[data-r]', 'click', function (e, b) { closeModal(true); R.addRelic(run, b.dataset.r); G.see(save, 'relic', b.dataset.r); cl.boss = b.dataset.r; AU.sfx('relic'); persist(); showRewards(); }, w);
    });
    on('[data-pick]', 'click', function (e, b) {
      var key = b.dataset.pick, ck = key === 'cards' ? 'c1' : 'c2';
      pickCard(rw[key], t('takeCard'), function (id) { cl[ck] = id; if (id) { run.deck.push({ id: id, up: false }); AU.sfx('card'); } persist(); showRewards(); });
    });
    on('[data-go]', 'click', function () {
      var left = (rw.cards && rw.cards.length && cl.c1 === undefined) || (rw.cards2 && rw.cards2.length && cl.c2 === undefined);
      if (rw.bossRelics && !cl.boss) { toast(t('chooseBossRelic')); return; }
      if (left) confirmBox(t('skipCard') + '?', t('continueBtn'), function () { if (cl.c1 === undefined) cl.c1 = null; if (cl.c2 === undefined) cl.c2 = null; doneRewards(); });
      else doneRewards();
    });
  }
  function doneRewards() {
    var run = save.run;
    run.pending = null;
    if (run.node && run.node.kind === 'event') { delete run.node.enc; persist(); return runTasks(); }
    finishNode();
  }

  /* ---------- after a node: on to the next step, act, loop or the end ---------- */
  function finishNode() {
    var run = save.run;
    codexCheck();
    if (run.node && run.node.kind === 'final' && run.endless) {
      var w = openModal('<div class="gate-card">' + A.fox({ mood: 'happy' }) + '<p class="story">' + esc(L(K.STORY.ending)) + '</p></div><div class="menu-col"><button class="btn primary" data-next autofocus>' + esc(t('endlessNext', { n: run.loop + 1 })) + '</button><button class="btn" data-stop>' + esc(t('endlessStop')) + '</button></div>', { sticky: true });
      $('[data-next]', w).addEventListener('click', function () { closeModal(true); advance(); });
      $('[data-stop]', w).addEventListener('click', function () { closeModal(true); run.score.acts += 500; run.node = null; run.over = { win: true }; finishRun(); });
      return;
    }
    advance();
  }
  function advance() {
    var run = save.run, res = R.advance(run);
    persist();
    if (res.what === 'step') return showMap();
    if (res.what === 'act') {
      announce(G.afterAct(save, res.act - 1, achOpts()));
      persist();
      if (GATE.shouldShowGate(res.act - 1)) { save.trial.endedAtContentId = D.ENTITLEMENTS.gate.showAfter; persist(); return showGate(); }
      return story(L(K.STORY['act' + res.act]), showMap, { head: t('actN', { a: res.act }) + ' · ' + t('act' + res.act) });
    }
    if (res.what === 'loop') return story(L(K.STORY.loop), showMap, { head: t('loopN', { n: res.loop }) });
    if (res.what === 'clear') { playMusic('ending'); AU.sfx('ending'); return story(L(K.STORY.ending), finishRun, { head: t('endingTitle'), mood: 'happy' }); }
    if (res.what === 'dailyDone') return finishRun();
    showMap();
  }
  var lastResult = null;
  function finishRun() {
    var run = save.run;
    var res = G.finishRun(save, run, { full: GATE.full(), practice: practice() });
    codexCheck();
    announce(res.ach);
    lastResult = { run: run, res: res };
    save.run = null; persist();
    showResult();
  }
  function showResult() {
    var run = lastResult.run, res = lastResult.res, win = run.over && run.over.win, m = save.meta;
    screen = 'result'; B = null; closeAll(); playMusic(win ? 'ending' : 'title');
    var head = run.over.daily ? t('dailyDone') : win ? t('runClear') : t('runOver');
    var s = '<div class="screen"><div class="bd">' + A.backdrop(win ? 3 : 0) + '</div><div class="wrap"><div class="panel center">' + A.fox({ mood: win ? 'happy' : 'idle' }).replace('class="fox', 'style="width:110px;height:128px" class="fox') +
      '<h2>' + esc(head) + '</h2><p class="kicker">' + esc(t('score')) + '</p><div class="score-big">' + res.score + '</div>' +
      (res.newBest ? '<p class="good">' + esc(t('newBest')) + '</p>' : '<p class="muted">' + esc(t('bestScore', { s: run.daily ? (m.dailies[run.daily] || 0) : run.endless ? m.bestEndless : m.best })) + '</p>') +
      (practice() ? '<p class="muted small">' + esc(t('practiceNote')) + '</p>' : '') +
      (!win ? '<p>' + esc(t('reached', { a: run.over.act || run.act, s: (run.over.step != null ? run.over.step : run.step) + 1 })) + '</p>' : '') +
      '<p>' + esc(t('fragGot', { n: res.frags, t: m.memoryFragments })) + '</p>' +
      res.unlocked.map(function (id) { return '<p class="good">' + esc(t('cardUnlocked', { c: I.cardName(id) })) + '</p>'; }).join('') +
      (res.endlessOpened ? '<p class="good">' + esc(t('endlessOpened')) + '</p>' : '') +
      '<div class="stats"><div>' + esc(t('statBattles', { n: run.stats.battles })) + '</div><div>' + esc(t('statKills', { n: run.stats.kills })) + '</div><div>' + esc(t('statRewinds', { n: run.stats.rewinds })) + '</div><div>' + esc(t('statRelics', { n: run.relics.length })) + '</div></div>' +
      '<div class="row center wrap"><button class="btn ghost" data-deck2>' + esc(t('deckView')) + '</button><button class="btn" data-title>' + esc(t('toTitle')) + '</button><button class="btn primary" data-again>' + esc(t('again')) + '</button></div></div></div></div>';
    app.innerHTML = s;
    on('[data-deck2]', 'click', function () { showDeck(run.deck); });
    on('[data-title]', 'click', showTitle);
    on('[data-again]', 'click', showSetup);
  }

  /* ---------- the trial gate (spec A1.5.2) ---------- */
  function showGate() {
    var run = save.run;
    screen = 'gate'; closeAll(); playMusic('title');
    app.innerHTML = '<div class="screen"><div class="bd">' + A.backdrop(1) + '</div><div class="wrap"><div class="panel gate-card">' + A.fox({ mood: 'happy' }) +
      '<p class="kicker">' + esc(t('gateHead')) + '</p><p class="muted small">' + esc(t('gateStats', { s: R.score(run, practice()), k: run.stats.kills, r: run.relics.length })) + '</p>' +
      '<p>' + esc(t('gate1')) + '</p><p>' + esc(t('gate2')) + '</p><p class="muted">' + esc(t('gate3')) + '</p>' +
      '<div class="menu-col"><button class="btn primary big" data-unlock>' + esc(t('unlockBtn', { p: won(ENT.price()) })) + '</button>' +
      '<button class="btn" data-again>' + esc(t('againFree')) + '</button><button class="btn ghost" data-later>' + esc(t('later')) + '</button>' +
      '<button class="btn ghost small" data-restore>' + esc(t('restore')) + '</button></div></div></div></div>';
    on('[data-unlock]', 'click', showStore);
    on('[data-again]', 'click', function () { abandonRun(); showSetup(); });
    on('[data-later]', 'click', showTitle);
    on('[data-restore]', 'click', restorePurchase);
  }
  function showStore() {
    var w = openModal('<h2>' + esc(t('storeTitle')) + '</h2><p>' + esc(t('storeIncl')) + '</p><p class="score-big" style="font-size:1.6em">' + won(ENT.price()) + '</p><p class="muted small">' + esc(t('gate3')) + '</p>' +
      '<div class="row end"><button class="btn ghost" data-restore>' + esc(t('restore')) + '</button><button class="btn primary" data-buy autofocus>' + esc(t('unlockBtn', { p: won(ENT.price()) })) + '</button></div>', { cls: 'small' });
    $('[data-buy]', w).addEventListener('click', function () {
      ENT.requestUnlock().then(function (r) {
        closeModal(true);
        if (r.ok) unlocked(); else toast(t('storeNA'), 4200);
      });
    });
    $('[data-restore]', w).addEventListener('click', function () { closeModal(true); restorePurchase(); });
  }
  function restorePurchase() { ENT.refresh().then(function (ok) { if (ok) unlocked(); else toast(t('notFound')); }); }
  function unlocked() {
    toast(t('restored'));
    if (save.trial.mode !== 'full') announce(G.adoptPending(save));
    persist();
    if (save.run && screen === 'gate') story(L(K.STORY.act2), showMap, { head: t('actN', { a: 2 }) + ' · ' + t('act2') });
    else if (screen === 'title') showTitle();
  }

  /* ---------- event ---------- */
  function showEvent() {
    var run = save.run, n = run.node, ev = K.EVENTS.filter(function (e) { return e.id === n.ev; })[0];
    screen = 'event'; B = null; closeAll();
    G.see(save, 'event', ev.id);
    if (n.chosen != null) return runTasks();
    var s = '<div class="screen"><div class="bd">' + A.backdrop(run.act, ev.id) + '</div>' + barHTML() + '<div class="wrap"><div class="panel">' +
      '<p class="kicker">' + esc(t('k_event')) + '</p><h2>' + esc(L(ev.title)) + '</h2><div class="event-art">' + A.fox({}) + '</div><p class="event-body">' + esc(L(ev.body)) + '</p>' +
      ev.choices.map(function (c, ci) {
        var ok = R.canChoose(run, c), out = c.fx.map(I.opText).filter(Boolean).join(' · ');
        return '<button class="choice" data-c="' + ci + '"' + (ok ? '' : ' disabled') + '><b>' + esc(L(c.label)) + '</b><small>' + esc(out || '—') + (ok ? '' : ' · ' + t('needGold', { n: c.need.gold })) + '</small></button>';
      }).join('') + '</div></div></div>';
    app.innerHTML = s; wireBar(app);
    on('[data-c]', 'click', function (e, b) {
      var c = ev.choices[+b.dataset.c], before = run.relics.slice();
      AU.sfx('tap');
      var tasks = R.applyOps(run, c.fx, ctx());
      run.relics.forEach(function (id) { if (before.indexOf(id) < 0) { G.see(save, 'relic', id); toast(t('relicGot', { r: relicName(id) })); AU.sfx('relic'); } });
      G.seeDeck(save, run.deck);
      n.chosen = +b.dataset.c; n.tasks = tasks; persist();
      runTasks();
    });
  }
  function runTasks() {
    var run = save.run, n = run.node, task = (n.tasks || [])[0];
    if (!task) return finishNode();
    function next() { n.tasks.shift(); persist(); runTasks(); }
    if (screen !== 'event') { screen = 'event'; app.innerHTML = '<div class="screen"><div class="bd">' + A.backdrop(run.act) + '</div>' + barHTML() + '</div>'; wireBar(app); }
    if (task.task === 'upgrade') return pickFromDeck(R.upgradable(run), t('chooseUpgrade'), function (i) { if (i != null) { run.deck[i].up = true; AU.sfx('upgrade'); } next(); }, { upgrade: true });
    if (task.task === 'remove') return pickFromDeck(run.deck.map(function (c, i) { return i; }), t('chooseRemove'), function (i) { if (i != null) { R.removeCard(run, i); AU.sfx('cancel'); toast(t('removed')); } next(); });
    if (task.task === 'pick') return pickCard(task.cards, t('takeCard'), function (id) { if (id) { run.deck.push({ id: id, up: false }); AU.sfx('card'); } next(); });
    if (task.task === 'transformed') { toast(t('transformed', { a: I.cardName(task.from), b: I.cardName(task.to) }), 3200); G.see(save, 'card', task.to); return next(); }
    if (task.task === 'fight') { n.enc = task.enc; n.bonus = task.bonus; n.tasks.shift(); persist(); return startRunBattle(); }
    next();
  }

  /* ---------- shop ---------- */
  function showShop() {
    var run = save.run, sh = run.node.shop;
    screen = 'shop'; B = null; closeAll();
    sh.cards.forEach(function (c) { G.see(save, 'card', c.id); });
    var s = '<div class="screen"><div class="bd">' + A.backdrop(run.act, 'shop') + '</div>' + barHTML() + '<div class="wrap"><div class="panel"><h2>' + esc(t('shopTitle')) + '</h2><p class="muted small">' + esc(t('shopHint')) + '</p><div class="card-row">' +
      sh.cards.map(function (c, i) {
        var bought = sh.bought === i + 1, can = !sh.bought && run.gold >= c.price;
        return '<div class="shop-item"><button class="card-pick" data-info="' + c.id + '">' + cardHTML(c.id, false, { cls: 'mid' }) + '</button><button class="btn small ' + (bought ? 'ghost' : 'primary') + '" data-buy="' + i + '"' + (can ? '' : ' disabled') + '>' + esc(bought ? t('sold') : t('buy', { p: c.price })) + '</button></div>';
      }).join('') + '</div>' +
      '<div class="row wrap"><button class="btn" data-remove' + (!sh.removed && run.gold >= sh.removeCost ? '' : ' disabled') + '>' + esc(sh.removed ? t('removed') : t('removeCard', { p: sh.removeCost })) + '</button><span class="grow"></span><button class="btn primary" data-leave>' + esc(t('leave')) + '</button></div></div></div></div>';
    app.innerHTML = s; wireBar(app);
    on('[data-info]', 'click', function (e, b) { cardDetail(b.dataset.info, false); });
    on('[data-buy]', 'click', function (e, b) { if (R.buy(run, +b.dataset.buy)) { AU.sfx('coin'); persist(); showShop(); } else toast(t('notEnoughGold')); });
    on('[data-remove]', 'click', function () {
      pickFromDeck(run.deck.map(function (c, i) { return i; }), t('chooseRemove'), function (i) { if (i != null && R.removeCard(run, i, true)) { AU.sfx('coin'); toast(t('removed')); persist(); } showShop(); });
    });
    on('[data-leave]', 'click', function () { AU.sfx('door'); finishNode(); });
  }

  /* ---------- rest ---------- */
  function showRest() {
    var run = save.run, both = R.relicPassive(run, 'restBoth'), heal = R.restHeal(run);
    screen = 'rest'; B = null; closeAll();
    var s = '<div class="screen"><div class="bd">' + A.backdrop(run.act, 'rest') + '</div>' + barHTML() + '<div class="wrap"><div class="panel center"><h2>' + esc(t('restTitle')) + '</h2><div class="event-art">' + A.fox({ mood: 'happy' }) + '</div>' +
      '<div class="menu-col">' + (both ? '<button class="btn primary big" data-both>' + esc(t('restBoth')) + '</button>' :
        '<button class="btn primary big col" data-heal>' + A.glyph('heart') + esc(t('restHeal', { n: Math.min(heal, run.maxHp - run.hp) })) + '<small>' + run.hp + ' → ' + Math.min(run.maxHp, run.hp + heal) + '</small></button>' +
        '<button class="btn big" data-up' + (R.upgradable(run).length ? '' : ' disabled') + '>' + A.glyph('gem') + esc(t('restUp')) + '</button>') + '</div></div></div></div>';
    app.innerHTML = s; wireBar(app);
    on('[data-heal]', 'click', function () { R.rest(run, 'heal'); AU.sfx('heal'); run.node.done = true; persist(); finishNode(); });
    on('[data-up]', 'click', function () { pickFromDeck(R.upgradable(run), t('chooseUpgrade'), function (i) { if (i == null) return showRest(); R.rest(run, 'upgrade', i); AU.sfx('upgrade'); run.node.done = true; persist(); finishNode(); }, { upgrade: true }); });
    on('[data-both]', 'click', function () { pickFromDeck(R.upgradable(run), t('chooseUpgrade'), function (i) { R.rest(run, 'upgrade', i); AU.sfx('upgrade'); run.node.done = true; persist(); finishNode(); }, { upgrade: true }); });
  }

  /* ---------- tutorial ---------- */
  function startTutorial(n) {
    var tu = K.TUTORIAL[n];
    startBattle({ seed: 7001 + n, deck: tu.deck.map(function (id) { return { id: id, up: false }; }), hp: 60, maxHp: 60, relics: [], enemies: tu.enc, hpOverride: tu.hp, rewinds: 1 }, { tut: n, kind: 'fight' });
  }

  /* ---------- codex · achievements · how to play · settings ---------- */
  function pageHead(title) { return '<div class="head"><button class="icon-btn" data-back aria-label="' + esc(t('back')) + '">←</button><h2>' + esc(title) + '</h2></div>'; }
  function showCodex(tab) {
    screen = 'codex'; closeAll();
    var m = save.meta, cnt = G.codexCount(save), full = GATE.full();
    var tabs = ['cards', 'relics', 'enemies', 'events'];
    var s = '<div class="screen"><div class="bd">' + A.backdrop(0) + '</div><div class="wrap">' + pageHead(t('codex')) + '<div class="tabs" role="tablist">' +
      tabs.map(function (k) { return '<button class="tab" role="tab" data-tab="' + k + '" aria-selected="' + (k === tab) + '">' + esc(t(k)) + ' ' + cnt[k] + '/' + cnt.total[k] + '</button>'; }).join('') + '</div>';
    if (tab === 'cards') {
      s += '<div class="card-grid">' + CARDS.LIST.slice().sort(function (a, b) { return 'ATK SKL PWR SPC CUR'.indexOf(a.type) - 'ATK SKL PWR SPC CUR'.indexOf(b.type); }).map(function (c) {
        if (m.seenCards.indexOf(c.id) >= 0) return '<button class="card-pick" data-id="' + c.id + '">' + cardHTML(c.id, false) + '</button>';
        var note = !full && c.acts.indexOf(1) < 0 ? t('fullOnlyShort') : CARDS.UNLOCK_ORDER.indexOf(c.id) >= 0 && m.unlockedCards.indexOf(c.id) < 0 ? t('lockedCard') : '';
        return '<div class="card unknown" title="' + esc(note) + '">?' + (note ? '<span class="lock">' + A.glyph('lock') + '</span>' : '') + '</div>';
      }).join('') + '</div>';
    } else if (tab === 'relics') {
      s += '<div class="list">' + Object.keys(K.RELICS).map(function (id) {
        var r = K.RELICS[id], seen = m.seenRelics.indexOf(id) >= 0;
        return '<div class="li' + (seen ? '' : ' unk') + '">' + (seen ? A.relic(id, r.rar) : A.relic('', r.rar)) + '<div class="t"><b>' + esc(seen ? L(r.name) : t('unknown')) + '</b><span>' + esc(seen ? L(r.desc) : t('rar_' + r.rar)) + '</span></div></div>';
      }).join('') + '</div>';
    } else if (tab === 'enemies') {
      s += '<div class="list">' + Object.keys(K.ENEMIES).map(function (id) {
        var e = K.ENEMIES[id], seen = m.seenEnemies.indexOf(id) >= 0, pat = e.pat || e.phases[0].pat;
        return '<div class="li' + (seen ? '' : ' unk') + '">' + (seen ? A.enemy(id) : A.enemy(id).replace('class="enemy-art"', 'class="enemy-art" style="filter:brightness(0)"')) + '<div class="t"><b>' + esc(seen ? enemyName(id) : t('unknown')) + '</b><span>' + esc(t('k_' + e.kind)) + ' · ' + esc(t('actN', { a: e.act })) + (seen ? ' · ' + esc(t('hpN', { n: e.hp })) + ' · ' + esc(t('patternN', { n: pat.length })) : '') + '</span></div></div>';
      }).join('') + '</div>';
    } else {
      s += '<div class="list">' + K.EVENTS.map(function (e) {
        var seen = m.seenEvents.indexOf(e.id) >= 0;
        return '<div class="li' + (seen ? '' : ' unk') + '">' + A.glyph('event') + '<div class="t"><b>' + esc(seen ? L(e.title) : t('unknown')) + '</b><span>' + esc(t('actN', { a: e.act })) + (seen ? ' · ' + esc(L(e.body)) : '') + '</span></div></div>';
      }).join('') + '</div>';
    }
    app.innerHTML = s + '</div></div>';
    on('[data-back]', 'click', showTitle);
    on('[data-tab]', 'click', function (e, b) { showCodex(b.dataset.tab); });
    on('[data-id]', 'click', function (e, b) { cardDetail(b.dataset.id, false); });
  }
  function showAch() {
    screen = 'ach'; closeAll();
    var got = save.achievements, pend = save.trial.pendingAchievements;
    app.innerHTML = '<div class="screen"><div class="bd">' + A.backdrop(0) + '</div><div class="wrap">' + pageHead(t('achievements')) + '<p class="muted">' + got.length + '/' + D.ACHIEVEMENTS.length + '</p><div class="list">' +
      D.ACHIEVEMENTS.map(function (a) {
        var g = got.indexOf(a.id) >= 0, p = pend.indexOf(a.id) >= 0, hide = a.hidden && !g && !p, x = I.ACH[a.id];
        return '<div class="li ach' + (g ? ' got' : '') + '">' + A.glyph(g ? 'trophy' : hide ? 'lock' : 'trophy') + '<div class="t"><b>' + esc(hide ? t('unknown') : L(x.name)) + '</b><span>' + esc(hide ? '' : L(x.desc)) + (p ? ' · ' + esc(t('pending')) : '') + '</span></div></div>';
      }).join('') + '</div></div></div>';
    on('[data-back]', 'click', showTitle);
  }
  function showHow(inRun) {
    var body = '<h2>' + esc(t('howTitle')) + '</h2><ol class="how">' + [1, 2, 3, 4, 5, 6].map(function (k) { return '<li>' + esc(t('how' + k)) + '</li>'; }).join('') + '</ol>' +
      '<h3>' + esc(t('keywords')) + '</h3><div class="kw-list">' + Object.keys(I.KW).map(function (k) { return '<div><b>' + esc(L(I.KW[k].name)) + '</b>' + esc(L(I.KW[k].desc)) + '</div>'; }).join('') + '</div>' +
      '<p class="muted small" style="margin-top:12px">' + esc(t('keys')) + '</p><div class="row end"><button class="btn primary" data-close autofocus>' + esc(t('close')) + '</button></div>';
    openModal(body, { label: t('howTitle') });
    void inRun;
  }
  function showSettings(inRun) {
    var s = save.settings;
    function seg(key, vals) { return '<div class="seg">' + vals.map(function (v) { return '<button data-seg="' + key + '" data-v="' + v[0] + '" aria-pressed="' + (String(s[key] == null ? '' : s[key]) === String(v[0])) + '">' + esc(v[1]) + '</button>'; }).join('') + '</div>'; }
    function sw(key, val) { return '<button class="switch" role="switch" data-sw="' + key + '" aria-checked="' + !!val + '"></button>'; }
    var body = '<div class="head"><h2>' + esc(t('settings')) + '</h2><button class="btn small" data-close>' + esc(t('close')) + '</button></div>' +
      '<div class="set-row"><label>' + esc(t('language')) + '</label>' + seg('locale', I.LANGS.map(function (l) { return [l[0], l[1]]; })) + '</div>' +
      '<div class="set-row"><label>' + esc(t('textSize')) + '</label>' + seg('textScale', [[1, 'A'], [1.25, 'A+'], [1.5, 'A++']]) + '</div>' +
      '<div class="set-row"><label>' + esc(t('motion')) + '</label>' + sw('reduceMotion', reduceMotion) + '</div>' +
      '<div class="set-row"><label>' + esc(t('sound')) + '</label>' + sw('sfx', s.sfx) + '</div>' +
      '<div class="set-row"><label>' + esc(t('music')) + '</label>' + sw('music', s.music) + '</div>' +
      '<div class="set-row"><label>' + esc(t('volume')) + '</label><input type="range" min="0" max="1" step="0.05" value="' + s.volume + '" data-vol></div>' +
      '<div class="set-row"><label>' + esc(t('practice')) + '<small>' + esc(t('practiceD')) + '</small></label>' + sw('practice', s.practice) + '</div>' +
      '<div class="set-row"><label>' + esc(t('autoEnd')) + '</label>' + sw('hint', s.hint !== false) + '</div>' +
      '<h3>' + esc(t('data')) + '</h3><p class="small muted">' + esc(t('saveStatus', { s: St.persistent ? t('stLocal') : t('stMemory') })) + ' · ' + esc(t('edition')) + ': ' + esc(ENT.isDemoBuild() ? t('edDemo') : t('edFull')) + ' · v' + esc(D.CONTENT_VERSION) + '</p>' +
      '<div class="row wrap">' + (ENT.isDemoBuild() && !GATE.full() ? '<button class="btn small" data-restore>' + esc(t('restore')) + '</button>' : '') + (inRun ? '' : '<button class="btn small danger" data-reset>' + esc(t('resetSave')) + '</button>') + '</div>' +
      '<p class="muted small" style="margin-top:12px">' + esc(t('keys')) + '</p>';
    var w = openModal(body, { label: t('settings'), onClose: function () { if (screen === 'title') showTitle(); else if (screen === 'battle' && B) renderBattle(); } });
    on('[data-seg]', 'click', function (e, b) {
      var k = b.dataset.seg; s[k] = k === 'textScale' ? +b.dataset.v : b.dataset.v;
      applySettings(); persist(); closeModal(true); showSettings(inRun);
    }, w);
    on('[data-sw]', 'click', function (e, b) {
      var k = b.dataset.sw, v = b.getAttribute('aria-checked') !== 'true';
      s[k] = v; applySettings(); persist(); b.setAttribute('aria-checked', v);
      if (k === 'music') { if (v) playMusic(musicWant || 'title'); else AU.stopMusic(); }
    }, w);
    $('[data-vol]', w).addEventListener('input', function (e) { s.volume = +e.target.value; applySettings(); });
    $('[data-vol]', w).addEventListener('change', function () { persist(); AU.sfx('tap'); });
    var rs = $('[data-reset]', w); if (rs) rs.addEventListener('click', function () { confirmBox(t('resetSaveAsk'), t('resetSave'), function () { save = St.wipe(); closeAll(); showTitle(); }, { danger: true }); });
    var rp = $('[data-restore]', w); if (rp) rp.addEventListener('click', function () { closeModal(true); restorePurchase(); });
  }

  /* ---------- keyboard ---------- */
  doc.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (modalStack.length) {
      if (e.key === 'Escape' && !modalStack[modalStack.length - 1].sticky) { e.preventDefault(); closeModal(); }
      return;
    }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
    if (screen === 'battle' && B && !B.busy && B.st.phase === 'player') {
      var st = B.st, k = e.key;
      if (/^[1-9]$/.test(k)) { var hi = +k - 1; if (hi < st.hand.length) { e.preventDefault(); cardTap(hi); } return; }
      if (k === 'ArrowLeft' || k === 'ArrowRight') {
        var live = []; st.en.forEach(function (x, i) { if (x.hp > 0) live.push(i); });
        if (!live.length) return;
        var at = live.indexOf(B.target); at = at < 0 ? 0 : (at + (k === 'ArrowRight' ? 1 : -1) + live.length) % live.length;
        B.target = live[at]; e.preventDefault(); renderBattle(); return;
      }
      if (k === 'Enter' && B.sel >= 0) { e.preventDefault(); tryPlay(B.sel, B.target); return; }
      if (k === ' ' || k === 'Spacebar') { e.preventDefault(); doEndTurn(); return; }
      if (k === 'r' || k === 'R') { e.preventDefault(); askRewind(); return; }
      if ((k === 'd' || k === 'D') && save.run && B.tut == null) { e.preventDefault(); showDeck(save.run.deck); return; }
      if (k === 'Escape') { B.sel = -1; renderBattle(); return; }
    }
    if (screen === 'map' && (e.key === '1' || e.key === '2')) { var d = $('.step.now .door[data-lane="' + (+e.key - 1) + '"]'); if (d) d.click(); }
    if (screen === 'map' && (e.key === 'd' || e.key === 'D') && save.run) showDeck(save.run.deck);
  });
  var resizeT = null;
  root.addEventListener('resize', function () { clearTimeout(resizeT); resizeT = setTimeout(function () { if (screen === 'battle' && B && !B.busy) renderBattle(); }, 150); });

  doc.addEventListener('visibilitychange', function () { if (doc.hidden) { persist(); AU.suspend(); } else AU.resume(); });
  root.addEventListener('pagehide', persist);
  setInterval(function () {
    if (doc.hidden) return;
    save.playedSeconds = (save.playedSeconds || 0) + 1;
    if (save.run && /^(map|battle|rewards|event|shop|rest)$/.test(screen)) save.run.stats.playedSec++;
  }, 1000);

  /* ---------- boot ---------- */
  var defs = doc.createElement('div'); defs.innerHTML = A.DEFS; doc.body.appendChild(defs.firstChild);
  applySettings();
  ENT.init().then(function () { if (screen === 'title') showTitle(); });
  ENT.onChange(function (ok) { if (ok && save.trial.mode !== 'full') { announce(G.adoptPending(save)); persist(); } if (screen === 'title') showTitle(); });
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

  root.CB_APP = {
    state: function () { return { save: save, B: B, screen: screen }; },
    showTitle: showTitle, showSetup: showSetup, showMap: showMap, startTutorial: startTutorial, cardTap: cardTap, foeTap: foeTap,
    endTurn: doEndTurn, rewind: function () { if (B && BT.canRewind(B.st)) { BT.rewind(B.st); renderBattle(); } }, enterNode: enterNode, showCodex: showCodex, showGate: showGate
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
