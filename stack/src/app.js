/* LUCKY STACK — screens, input, juice. The rules live in engine.js / meta.js; this file only shows them.
 * Title → (bag) → game ⇄ round clear → shop → game … → result (one more run!) · daily challenge · collection · settings. */
(function (root) {
  'use strict';
  var D = root.LS_DATA, E = root.LS_ENGINE, M = root.LS_META, ST = root.LS_STORE, I = root.LS_I18N, ART = root.LS_ART, AU = root.LS_AUDIO;
  var VERSION = D.CONTENT_VERSION;
  var t = I.t, tx = I.tx, N = D.N;
  var doc = root.document, $app = doc.getElementById('app'), $modal = doc.getElementById('modal-root'), $toast = doc.getElementById('toast'), $sr = doc.getElementById('sr');
  var $fx = doc.getElementById('fx'), fxc = $fx.getContext('2d');
  var DEV = /[?&]dev=1/.test(root.location.search);

  var save = ST.load();
  I.set(save.settings.lang || I.detect());
  var A = {
    screen: null, run: null, raf: 0, last: 0, now: 0, geo: null, drag: null, aim: -1, busy: false,
    parts: [], texts: [], anim: [], pops: {}, flash: [], shown: 0, calcTimers: [], calcHold: null,
    collTab: 'charms', bag: save.lastBag, hero: null, dpr: 1, toasts: [], shopScroll: 0
  };

  /* ---------- small helpers ---------- */
  function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return Math.floor(n).toLocaleString(I.get() === 'ko' ? 'ko-KR' : 'en-US'); }
  function fmtX(x) { return (Math.round(x * 10) / 10).toString(); }
  function pad(n) { return ('0' + n).slice(-2); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function rm() { var s = save.settings.reduceMotion; if (s === null) { try { return root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } } return !!s; }
  function persist() { ST.save(); }
  var coarse = !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches);
  function vibe(ms) { var ua = root.navigator.userActivation; if (save.settings.vibrate && root.navigator.vibrate && (!ua || ua.hasBeenActive)) try { root.navigator.vibrate(ms); } catch (e) { } }
  function sfx(n, a, b) { AU.play(n, a, b); }
  function music(m) { AU.music(m); }
  function say(msg) { $sr.textContent = ''; setTimeout(function () { $sr.textContent = msg; }, 30); }
  function toast(msg, ms) {
    A.toasts.push([msg, ms || 2200]);
    if (A.toasts.length === 1) nextToast();
  }
  function nextToast() {
    var x = A.toasts[0]; if (!x) return;
    $toast.textContent = x[0]; $toast.classList.add('show');
    setTimeout(function () { $toast.classList.remove('show'); setTimeout(function () { A.toasts.shift(); nextToast(); }, 320); }, x[1]);
  }
  function $(sel) { return $app.querySelector(sel); }
  function closeModal() { $modal.innerHTML = ''; $modal.className = ''; }
  function modal(html, cls, lock) {
    $modal.className = 'on'; $modal.dataset.lock = lock ? '1' : '';
    $modal.innerHTML = '<div class="scrim"></div><div class="sheet ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    var f = $modal.querySelector('.btn.primary') || $modal.querySelector('button'); if (f && !coarse) f.focus();
  }
  function confirmBox(msg, yes, cb) {
    modal('<p class="confirm">' + h(msg) + '</p><div class="row"><button class="btn" data-m="no">' + h(t('cancel')) + '</button><button class="btn danger" data-m="yes">' + h(yes) + '</button></div>');
    $modal.querySelector('[data-m=no]').onclick = closeModal;
    $modal.querySelector('[data-m=yes]').onclick = function () { closeModal(); cb(); };
  }
  function show(name, html, cls) {
    A.screen = name; closeModal();
    $app.className = 'app ' + (cls || '') + (rm() ? ' rm' : '');
    $app.innerHTML = html;
    $app.querySelectorAll('.scroll, .howto').forEach(fades);
    kick();
  }
  function fades(el) {
    if (!el || !el.classList) return;
    var more = el.scrollHeight - el.clientHeight > 2;
    el.classList.toggle('fade-t', more && el.scrollTop > 4);
    el.classList.toggle('fade-b', more && el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  }
  function charmDesc(id, ch) { return tx(D.CHARM[id].desc, { m: ch ? ch.m : 0, c: ch ? ch.c : 0, n: ch ? ch.n : 0 }); }
  function profile() { return save.profile; }
  function xpPct(p) { return p.level >= D.MAX_LEVEL ? 100 : Math.round(p.xp / D.xpFor(p.level) * 100); }

  /* ---------- the frame loop: board, dragged piece, particles, floating text, title animation ---------- */
  function sizeFx() {
    A.dpr = Math.min(coarse ? 2 : 2, root.devicePixelRatio || 1);
    $fx.width = Math.round(root.innerWidth * A.dpr); $fx.height = Math.round(root.innerHeight * A.dpr);
    fxc.setTransform(A.dpr, 0, 0, A.dpr, 0, 0);
  }
  function kick() { if (!A.raf) { A.last = 0; A.raf = root.requestAnimationFrame(frame); } }
  function frame(ms) {
    A.raf = 0;
    var now = ms / 1000, dt = A.last ? Math.min(0.05, now - A.last) : 0.016; A.last = now; A.now = now;
    var busy = false;
    if (A.screen === 'game' && A.run) { drawBoard(now); busy = tickScore(dt) || busy; busy = busy || A.anim.length > 0 || !!A.drag || Object.keys(A.pops).length > 0 || A.flash.length > 0; }
    if (A.screen === 'title') { drawHero(now, dt); busy = true; }
    busy = drawFx(now, dt) || busy;
    if (busy && !doc.hidden) A.raf = root.requestAnimationFrame(frame);
  }
  function drawFx(now, dt) {
    fxc.clearRect(0, 0, root.innerWidth, root.innerHeight);
    var live = false;
    A.parts = A.parts.filter(function (p) {
      p.life -= dt; if (p.life <= 0) return false;
      p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; live = true;
      var k = p.life / p.max; fxc.globalAlpha = Math.min(1, k * 1.5); fxc.fillStyle = p.color;
      if (p.star) ART.star(fxc, p.x, p.y, p.size * (0.6 + k * 0.6), p.color);
      else { fxc.beginPath(); fxc.arc(p.x, p.y, p.size * (0.4 + k * 0.6), 0, 6.3); fxc.fill(); }
      return true;
    });
    fxc.globalAlpha = 1;
    A.texts = A.texts.filter(function (x) {
      var a = (now - x.t0) / x.dur; if (a >= 1) return false; if (a < 0) return true; live = true;
      var s = a < 0.15 ? 0.6 + a / 0.15 * 0.6 : a < 0.3 ? 1.2 - (a - 0.15) / 0.15 * 0.2 : 1;
      fxc.save(); fxc.globalAlpha = a > 0.75 ? (1 - a) / 0.25 : 1;
      fxc.translate(x.x, x.y - a * x.rise); fxc.scale(s, s);
      fxc.font = '900 ' + x.size + 'px ' + (x.num ? 'ui-rounded, "SF Pro Rounded", system-ui' : 'system-ui, "Apple SD Gothic Neo", sans-serif');
      fxc.textAlign = 'center'; fxc.textBaseline = 'middle'; fxc.lineJoin = 'round';
      fxc.lineWidth = Math.max(4, x.size * 0.18); fxc.strokeStyle = x.stroke || '#2A0B60'; fxc.strokeText(x.text, 0, 0);
      fxc.fillStyle = x.color; fxc.fillText(x.text, 0, 0);
      fxc.restore();
      return true;
    });
    var d = A.drag;
    if (d && A.run && A.run.hand[d.hi]) {
      var p = A.run.hand[d.hi], s = D.SHAPE[p.shape], g = A.geo;
      var k = Math.min(1, (now - d.t0) / 0.09), cell = d.cell0 + (g.cell - d.cell0) * k;
      var pos = dragPos(d, cell);
      ART.piece(fxc, p, pos.x, pos.y, cell, { glow: true });
      live = true;
    }
    return live;
  }
  function burst(x, y, color, n, spread) {
    if (rm()) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = (spread || 260) * (0.3 + Math.random());
      A.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, life: 0.5 + Math.random() * 0.4, max: 0.9, color: color, size: 3 + Math.random() * 4, star: Math.random() < 0.25 });
    }
    kick();
  }
  function floatText(text, x, y, o) {
    o = o || {};
    A.texts.push({ text: text, x: x, y: y, t0: A.now + (o.delay || 0), dur: o.dur || 1.1, size: o.size || 30, color: o.color || '#fff', stroke: o.stroke, rise: o.rise == null ? 40 : o.rise, num: o.num });
    kick();
  }

  /* ---------- title ---------- */
  function renderTitle() {
    A.run = null; A.drag = null; music('title');
    var p = profile(), run = save.run, td = today(), dl = M.dailyState(p, td);
    var dailyLive = run && run.daily === td;
    var dailyLine = dl.done ? t('dailyInfo', { b: fmt(dl.best) }) : t('dailyNone');
    var streak = p.streak.n > 0 && (p.streak.last === td || p.streak.last === M.prevDay(td)) ? ' · ' + t('streak', { n: p.streak.n }) : '';
    show('title', '<div class="screen title">' +
      '<div class="top-meta"><div class="lvl"><b>' + h(t('level', { n: p.level })) + '</b><div class="xpbar"><i style="width:' + xpPct(p) + '%"></i></div></div>' +
      (p.bestScore ? '<div class="coins">🏆 ' + h(fmt(p.bestScore)) + '</div>' : '<span></span>') + '</div>' +
      '<div class="logo"><div class="kicker">' + h(t('kicker')) + '</div><h1>' + h(t('title')) + '</h1><div class="sub">LUCKY STACK</div></div>' +
      '<div class="hero"><canvas id="hero"></canvas></div>' +
      '<p class="tagline">' + h(t('tagline')) + '</p>' +
      '<div class="menu">' +
      '<button class="btn big primary" data-act="play">' + h(run && !run.daily ? t('cont') + ' · ' + t('round', { n: run.round }) : t('play')) + '</button>' +
      '<button class="btn blue daily-btn" data-act="daily"><span class="cal">📅</span><div><span>' + h(dailyLive ? t('cont') + ' · ' + t('daily') : t('daily')) + '</span><small class="' + (dl.done ? 'done' : '') + '">' + h(dailyLine + streak) + '</small></div></button>' +
      (run && !run.daily ? '<button class="link" data-act="newRun">' + h(t('newRun')) + '</button>' : '') +
      '<div class="row3"><button class="btn" data-act="coll">' + h(t('collection')) + '</button><button class="btn" data-act="settings">' + h(t('settings')) + '</button><button class="btn" data-act="howto">' + h(t('howto')) + '</button></div>' +
      '</div>' +
      '<div class="foot">' + h(t('version', { v: VERSION })) + (DEV ? ' · DEV' : '') + '</div></div>', 'scr-menu');
    var cv = doc.getElementById('hero'), r = cv.getBoundingClientRect();
    cv.width = Math.round(r.width * A.dpr); cv.height = Math.round(r.height * A.dpr);
    A.hero = { cv: cv, ctx: cv.getContext('2d'), w: r.width, h: r.height, cols: [0, 0, 0, 0, 0, 0, 0], fall: null, t: 0, flash: 0 };
  }
  /* blocks drop into a row; a full row flashes and clears */
  function drawHero(now, dt) {
    var H = A.hero; if (!H || !H.cv.isConnected) return;
    var c = H.ctx, n = H.cols.length, cell = Math.min(H.w / (n + 0.5), H.h / 3.2), x0 = (H.w - cell * n) / 2, y0 = H.h - cell * 1.15;
    c.setTransform(A.dpr, 0, 0, A.dpr, 0, 0); c.clearRect(0, 0, H.w, H.h);
    for (var i = 0; i < n; i++) { ART.rr(c, x0 + i * cell + 3, y0 + 3, cell - 6, cell - 6, cell * 0.18); c.fillStyle = 'rgba(160,140,255,.14)'; c.fill(); }
    if (H.flash > 0) {
      H.flash -= dt;
      for (i = 0; i < n; i++) ART.block(c, H.cols[i], x0 + i * cell, y0, cell, { alpha: Math.max(0, H.flash / 0.4), glow: true });
      if (H.flash <= 0) H.cols = H.cols.map(function () { return 0; });
      return;
    }
    for (i = 0; i < n; i++) if (H.cols[i]) ART.block(c, H.cols[i], x0 + i * cell, y0, cell, { gold: H.cols[i] === 2 && i === 3 });
    if (!H.fall) {
      var free = []; H.cols.forEach(function (v, k) { if (!v) free.push(k); });
      if (!free.length) {
        H.flash = 0.4;
        var r = H.cv.getBoundingClientRect();
        for (i = 0; i < n; i++) burst(r.left + x0 + (i + 0.5) * cell, r.top + y0 + cell / 2, ART.colorOf(H.cols[i]), 5, 200);
        return;
      }
      H.fall = { col: free[Math.floor(Math.random() * free.length)], y: -cell, v: 0, color: 1 + Math.floor(Math.random() * 5) };
    }
    var f = H.fall; f.v += 2600 * dt; f.y += f.v * dt;
    if (f.y >= y0) { H.cols[f.col] = f.color; H.fall = null; }
    else ART.block(c, f.color, x0 + f.col * cell, f.y, cell);
  }

  /* ---------- bags & starting a run ---------- */
  function pickBag(after) {
    var p = profile();
    if (!M.bagOpen(p, A.bag)) A.bag = 'classic';
    var html = '<h2>' + h(t('chooseBag')) + '</h2><div class="bags">' + D.BAGS.map(function (b) {
      var open = M.bagOpen(p, b.id) || DEV;
      return '<button class="bag' + (b.id === A.bag ? ' on' : '') + (open ? '' : ' locked') + '" data-bag="' + b.id + '"' + (open ? '' : ' disabled') + '>' +
        '<span class="ic">' + (open ? b.icon : '🔒') + '</span><b>' + h(tx(b.name)) + '</b><span>' + h(open ? tx(b.desc) : t('unlockBy', { a: tx(D.ACH[b.unlock.ach].desc) })) + '</span></button>';
    }).join('') + '</div><div class="row"><button class="btn" data-m="no">' + h(t('back')) + '</button><button class="btn primary" data-m="go">' + h(t('start')) + '</button></div>';
    modal(html);
    $modal.querySelectorAll('[data-bag]').forEach(function (b) { b.onclick = function () { A.bag = b.dataset.bag; sfx('click'); $modal.querySelectorAll('.bag').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $modal.querySelector('[data-m=no]').onclick = closeModal;
    $modal.querySelector('[data-m=go]').onclick = function () { closeModal(); save.lastBag = A.bag; startRun({ seed: (Math.random() * 4294967295) >>> 0 || 7, bag: A.bag, pool: M.pool(profile()) }); };
  }
  function startRun(opts) {
    save.run = E.newRun(opts); persist();
    if (!save.seenHowto) { save.seenHowto = true; persist(); renderHowto('game'); return; }
    renderGame(true);
  }
  /* leaving a run early still records it */
  function abandonRun() {
    var r = save.run; if (!r) return;
    if (r.phase === 'play') E.giveUp(r); else r.phase = 'over';
    M.finishRun(profile(), r); save.run = null; persist();
  }

  /* ---------- the game screen ---------- */
  function renderGame(fresh) {
    var run = A.run = save.run;
    if (!run) { renderTitle(); return; }
    if (run.phase === 'shop') { renderShop(); return; }
    if (run.phase === 'won') { renderGameShell(); showWin(); return; }
    if (run.phase === 'over') { showResult(); return; }
    renderGameShell();
    if (fresh) { roundIntro(); }
  }
  function renderGameShell() {
    var run = A.run;
    A.shown = run.score; A.anim = []; A.pops = {}; A.flash = []; A.drag = null; A.aim = -1; A.busy = false;
    music(run.boss ? 'boss' : 'play');
    show('game', '<div class="screen game">' +
      '<header class="hud"><button class="icon" data-act="pause" aria-label="' + h(t('pause')) + '">☰</button>' +
      '<div class="rinfo"><b id="rnd"></b><span id="rkind"></span></div><div class="coins" id="coins"></div></header>' +
      '<div class="goal"><div class="bar" id="bar"><i id="fill"></i><span id="sc">0</span><span class="tg">/ <b id="tg"></b></span></div><div class="moves" id="mv"><b></b><small>' + h(t('pieces')) + '</small></div></div>' +
      '<div class="belt"><div class="charms" id="charms"></div><div class="spells" id="spells"></div></div>' +
      '<div class="calc" id="calc"></div>' +
      '<div class="boardwrap" id="bw"><canvas id="board"></canvas><div class="banner" id="banner"></div></div>' +
      '<div class="tray" id="tray">' + [0, 1, 2].map(function (i) { return '<div class="slot" data-i="' + i + '"><canvas></canvas></div>'; }).join('') + '</div>' +
      '</div>', 'play');
    renderHud(); calcHint(); layout(); renderTray(true);
    root.requestAnimationFrame(function () { if (A.screen === 'game') layout(); });
    var bc = doc.getElementById('board');
    bc.addEventListener('pointerdown', boardDown);
    $app.querySelectorAll('.slot').forEach(function (s) {
      s.addEventListener('pointerdown', slotDown); s.addEventListener('pointermove', slotMove);
      s.addEventListener('pointerup', slotUp); s.addEventListener('pointercancel', slotCancel); s.addEventListener('lostpointercapture', slotCancel);
    });
    if (run.stuck) showStuck();
  }
  function roundIntro() {
    var run = A.run, g = A.geo; if (!g) return;
    var cx = g.x + g.size / 2, cy = g.y + g.size / 2;
    floatText(t('round', { n: run.round }), cx, cy - 26, { size: 40, color: '#FFE27A', dur: 1.4, rise: 10 });
    floatText(t('target') + ' ' + fmt(run.target), cx, cy + 22, { size: 22, color: '#fff', dur: 1.4, rise: 10, delay: 0.1 });
    if (run.boss) { var B = D.BOSS[run.boss]; floatText(B.icon + ' ' + tx(B.name), cx, cy + 60, { size: 22, color: '#FF9BB0', dur: 2, rise: 6, delay: 0.25 }); toast(B.icon + ' ' + tx(B.name) + ' — ' + tx(B.desc), 3200); }
    say(t('round', { n: run.round }) + ', ' + t('target') + ' ' + fmt(run.target));
  }
  function layout() {
    if (A.screen !== 'game') return;
    var bw = doc.getElementById('bw'), cv = doc.getElementById('board'); if (!bw || !cv) return;
    var s = Math.floor(Math.min(bw.clientWidth, bw.clientHeight)); s = Math.max(180, s);
    cv.style.width = cv.style.height = s + 'px'; cv.width = cv.height = Math.round(s * A.dpr);
    var r = cv.getBoundingClientRect(), pad = 7;
    A.geo = { x: r.left + pad, y: r.top + pad, size: s - pad * 2, cell: (s - pad * 2) / N, pad: pad, css: s };
    renderTray(false); kick();
  }
  function renderHud() {
    var run = A.run; if (!run || A.screen !== 'game') return;
    doc.getElementById('rnd').textContent = t('round', { n: run.round }) + (run.endless ? ' ♾️' : '');
    var rk = doc.getElementById('rkind');
    if (run.boss) { var B = D.BOSS[run.boss]; rk.textContent = B.icon + ' ' + tx(B.name) + ' · ' + tx(B.desc); rk.className = 'boss'; }
    else { rk.textContent = t(run.kind) + (run.daily ? ' · ' + t('daily') : '') + ' · ' + tx(D.BAG[run.bag].name); rk.className = ''; }
    doc.getElementById('coins').textContent = '🪙 ' + run.coins;
    doc.getElementById('tg').textContent = fmt(run.target);
    var mv = doc.getElementById('mv'); mv.querySelector('b').textContent = Math.max(0, run.moves); mv.classList.toggle('low', run.moves <= 3);
    var sleep = run.boss === 'seal' && run.phase === 'play';
    doc.getElementById('charms').innerHTML = [0, 1, 2, 3, 4].map(function (i) {
      var ch = run.charms[i]; if (!ch) return '<div class="slotc empty" aria-hidden="true"></div>';
      var C = D.CHARM[ch.id], tag = ch.id === 'snowball' && ch.m ? '+' + ch.m : ch.id === 'honey' && ch.c ? '+' + ch.c : ch.id === 'gear' ? ch.n + '/4' : '';
      return '<button class="slotc r' + C.rar + (sleep && i === 0 ? ' sleep' : '') + '" data-charm="' + i + '" aria-label="' + h(tx(C.name)) + '">' + C.icon + (tag ? '<span class="tag">' + tag + '</span>' : '') + '</button>';
    }).join('');
    doc.getElementById('spells').innerHTML = [0, 1].map(function (i) {
      var s = run.spells[i]; if (!s) return '<div class="slotc empty" aria-hidden="true">✦</div>';
      return '<button class="slotc' + (A.aim === i ? ' aim' : '') + '" data-spell="' + i + '" aria-label="' + h(tx(D.SPELL[s].name)) + '">' + D.SPELL[s].icon + '</button>';
    }).join('');
    $app.querySelectorAll('[data-charm]').forEach(function (b) { b.onclick = function () { charmSheet(+b.dataset.charm, false); }; });
    $app.querySelectorAll('[data-spell]').forEach(function (b) { b.onclick = function () { spellTap(+b.dataset.spell); }; });
    updateBar();
  }
  function updateBar() {
    var run = A.run; if (!run) return;
    var sc = doc.getElementById('sc'), fill = doc.getElementById('fill'), bar = doc.getElementById('bar'); if (!sc) return;
    sc.textContent = fmt(A.shown);
    fill.style.width = Math.min(100, A.shown / run.target * 100) + '%';
    bar.classList.toggle('done', A.shown >= run.target);
  }
  function tickScore(dt) {
    var run = A.run; if (A.shown === run.score) return false;
    var d = run.score - A.shown, step = Math.max(1, Math.abs(d) * Math.min(1, dt * 7));
    A.shown = d > 0 ? Math.min(run.score, A.shown + step) : run.score;
    A.shown = Math.round(A.shown); updateBar();
    return true;
  }
  /* the hand: three slots; a piece that fits nowhere is dimmed */
  function renderTray(deal) {
    var run = A.run; if (!run || A.screen !== 'game') return;
    var wrench = E.canTurn(run);
    $app.querySelectorAll('.slot').forEach(function (el, i) {
      var cv = el.querySelector('canvas'), r = el.getBoundingClientRect(), w = r.width, hh = r.height;
      if (!w) return;
      cv.width = Math.round(w * A.dpr); cv.height = Math.round(hh * A.dpr);
      var c = cv.getContext('2d'); c.setTransform(A.dpr, 0, 0, A.dpr, 0, 0); c.clearRect(0, 0, w, hh);
      var p = run.hand[i];
      el.classList.toggle('dead', !!p && !E.fitsAnywhere(run.board, p.shape));
      el.classList.remove('lift');
      var tn = el.querySelector('.turn'); if (tn) tn.remove();
      if (deal) { el.classList.remove('deal'); void el.offsetWidth; el.classList.add('deal'); }
      if (!p) return;
      var s = D.SHAPE[p.shape], cell = Math.min((w - 12) / 5, (hh - 12) / 5, (A.geo ? A.geo.cell : 40) * 0.7);
      ART.piece(c, p, (w - s.w * cell) / 2, (hh - s.h * cell) / 2, cell);
      el.dataset.cell = cell;
      if (wrench) el.insertAdjacentHTML('beforeend', '<span class="turn">↻</span>');
    });
  }

  /* ---------- drawing the board ---------- */
  function drawBoard(now) {
    var cv = doc.getElementById('board'), g = A.geo, run = A.run; if (!cv || !g) return;
    var c = cv.getContext('2d'); c.setTransform(A.dpr, 0, 0, A.dpr, 0, 0); c.clearRect(0, 0, g.css, g.css);
    var ox = g.pad, oy = g.pad, cell = g.cell;
    ART.boardBg(c, ox, oy, g.size, cell);
    var snap = A.drag && A.drag.snap, hiLines = {}, pc = snap ? run.hand[A.drag.hi] : null;
    if (snap && snap.pv.clear) snap.pv.clear.cells.forEach(function (k) { hiLines[k] = 1; });
    var ghost = {}; if (snap) snap.pv.placed.forEach(function (k) { ghost[k] = 1; });
    for (var k = 0; k < N * N; k++) {
      var v = run.board[k], x = ox + (k % N) * cell, y = oy + Math.floor(k / N) * cell;
      if (v) {
        var pop = A.pops[k], sc = 1;
        if (pop != null) { var a = (now - pop) / 0.16; if (a >= 1) delete A.pops[k]; else sc = 1 + 0.18 * Math.sin(a * Math.PI); }
        if (hiLines[k] && pc) ART.block(c, pc.color, x, y, cell, { gold: run.gold[k], glow: true });
        else if (sc !== 1) { c.save(); c.translate(x + cell / 2, y + cell / 2); c.scale(sc, sc); ART.block(c, v, -cell / 2, -cell / 2, cell, { gold: run.gold[k] }); c.restore(); }
        else ART.block(c, v, x, y, cell, { gold: run.gold[k] });
      } else if (ghost[k]) {
        if (hiLines[k]) ART.block(c, pc.color, x, y, cell, { glow: true, alpha: 0.9 });
        else ART.block(c, pc.color, x, y, cell, { ghost: true });
      }
    }
    if (snap && pc && pc.gold >= 0) { var gk = snap.pv.placed[pc.gold]; ART.star(c, ox + (gk % N + 0.5) * cell, oy + (Math.floor(gk / N) + 0.5) * cell, cell * 0.2, 'rgba(255,240,170,.8)'); }
    // line flashes
    A.flash = A.flash.filter(function (f) {
      var a = (now - f.t0) / 0.4; if (a >= 1) return false;
      c.save(); c.globalAlpha = (1 - a) * 0.55; c.fillStyle = '#fff';
      if (f.kind === 'r') c.fillRect(ox, oy + f.i * cell, g.size, cell); else c.fillRect(ox + f.i * cell, oy, cell, g.size);
      c.restore(); return true;
    });
    // cleared blocks bloom and fade
    A.anim = A.anim.filter(function (b) {
      var a = (now - b.t0) / 0.34; if (a >= 1) return false; if (a < 0) a = 0;
      var x = ox + (b.k % N) * cell, y = oy + Math.floor(b.k / N) * cell, s = 1 + a * 0.35;
      c.save(); c.translate(x + cell / 2, y + cell / 2); c.scale(s, s);
      ART.block(c, b.v, -cell / 2, -cell / 2, cell, { alpha: 1 - a, gold: b.gold, glow: true }); c.restore();
      return true;
    });
    if (A.aim >= 0) { c.save(); c.strokeStyle = 'rgba(255,139,160,.8)'; c.lineWidth = 3; c.setLineDash([8, 6]); c.strokeRect(ox - 2, oy - 2, g.size + 4, g.size + 4); c.restore(); }
  }

  /* ---------- dragging pieces (one pointer at a time; others are ignored) ---------- */
  function dragPos(d, cell) {
    var s = D.SHAPE[A.run.hand[d.hi].shape], w = s.w * cell, hh = s.h * cell;
    var lift = d.touch ? hh + cell * 1.1 : hh / 2;
    return { x: d.x - w / 2, y: d.y - lift };
  }
  function findSnap(d) {
    var run = A.run, g = A.geo, pos = dragPos(d, g.cell);
    var fc = (pos.x - g.x) / g.cell, fr = (pos.y - g.y) / g.cell, r0 = Math.round(fr), c0 = Math.round(fc), best = null, bd = 9;
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      var r = r0 + dr, c = c0 + dc, dist = Math.abs(fr - r) + Math.abs(fc - c);
      if (Math.abs(fr - r) > 0.85 || Math.abs(fc - c) > 0.85 || dist >= bd) continue;
      var pv = E.preview(run, d.hi, r, c); if (pv) { bd = dist; best = { r: r, c: c, pv: pv }; }
    }
    return best;
  }
  function slotDown(e) {
    var run = A.run, i = +e.currentTarget.dataset.i;
    if (A.drag || A.busy || !run || run.phase !== 'play' || !run.hand[i] || $modal.className === 'on') return;
    if (A.aim >= 0) { cancelAim(); }
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) { }
    A.drag = { hi: i, id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t0: A.now || 0, ms: Date.now(), moved: false,
      touch: e.pointerType !== 'mouse', cell0: +e.currentTarget.dataset.cell || 20, el: e.currentTarget, snap: null };
    A.drag.snap = findSnap(A.drag);
    e.currentTarget.classList.add('lift');
    sfx('pick'); kick();
  }
  function slotMove(e) {
    var d = A.drag; if (!d || e.pointerId !== d.id) return;
    d.x = e.clientX; d.y = e.clientY;
    if (Math.abs(d.x - d.sx) + Math.abs(d.y - d.sy) > 8) d.moved = true;
    var prev = d.snap; d.snap = findSnap(d);
    if (d.snap && (!prev || prev.r !== d.snap.r || prev.c !== d.snap.c)) { previewCalc(d.snap.pv); }
    else if (!d.snap && prev) previewCalc(null);
    kick();
  }
  function slotUp(e) {
    var d = A.drag; if (!d || e.pointerId !== d.id) return;
    A.drag = null; d.el.classList.remove('lift');
    if (!d.moved && Date.now() - d.ms < 350) {
      if (E.canTurn(A.run)) { E.turnPiece(A.run, d.hi); sfx('turn'); renderTray(false); persist(); if (A.run.phase === 'over') showResultSoon(); else if (!A.run.stuck) hideBanner(); }
      else { toast(t('dragHint'), 1600); }
      previewCalc(null); return;
    }
    if (d.snap) doPlace(d.hi, d.snap.r, d.snap.c);
    else { sfx('deny'); previewCalc(null); }
  }
  function slotCancel(e) { var d = A.drag; if (!d || (e.pointerId != null && e.pointerId !== d.id)) return; A.drag = null; d.el.classList.remove('lift'); previewCalc(null); kick(); }

  /* ---------- the score panel: Chips × Mult (× x) = gain ---------- */
  function calcHTML(chips, mult, x, eq, preview) {
    return '<span class="chips' + (preview ? '' : '') + '">' + fmt(chips) + '</span><span class="op">×</span><span class="mult">' + fmt(mult) + '</span>' +
      (x !== 1 ? '<span class="op">×</span><span class="xm">×' + fmtX(x) + '</span>' : '') + '<span class="eq">' + (eq || '') + '</span>';
  }
  function calcHint() {
    var el = doc.getElementById('calc'); if (!el) return;
    el.style.opacity = 1;
    el.innerHTML = '<span class="hint">' + h(E.canTurn(A.run) ? t('turnHint') : t('dragHint')) + '</span>';
  }
  function previewCalc(pv) {
    var el = doc.getElementById('calc'); if (!el || A.calcTimers.length) return;
    if (!pv || !pv.clear) { if (A.calcHold) { el.innerHTML = A.calcHold; el.style.opacity = 1; } else calcHint(); return; }
    var c = pv.clear; el.innerHTML = calcHTML(c.chips, c.mult, c.x, '= ' + fmt(c.gain)); el.style.opacity = 0.75;
  }
  function runCalc(ev) {
    var el = doc.getElementById('calc'); if (!el) return;
    A.calcTimers.forEach(clearTimeout); A.calcTimers = [];
    el.style.opacity = 1;
    var chips = 0, mult = 0, x = 1, parts = ev.parts, gap = parts.length > 6 ? 0.085 : 0.13;
    parts.forEach(function (p, i) {
      A.calcTimers.push(setTimeout(function () {
        if (p.chips) chips += p.chips; if (p.mult) mult += p.mult; if (p.x) x *= p.x;
        el.innerHTML = calcHTML(chips, mult, x, '');
        var tgt = p.x ? el.querySelector('.xm') : p.mult && !p.chips ? el.querySelector('.mult') : el.querySelector('.chips');
        if (tgt) tgt.classList.add('pop');
        if (p.k === 'charm') {
          var idx = -1; A.run.charms.forEach(function (c, j) { if (c.id === p.id) idx = j; });
          var b = $app.querySelector('[data-charm="' + idx + '"]'); if (b) { b.classList.remove('fire'); void b.offsetWidth; b.classList.add('fire'); }
        }
        if (i > 0) sfx(p.x ? 'times' : 'tick', i);
      }, i * gap * 1000));
    });
    A.calcTimers.push(setTimeout(function () {
      el.innerHTML = calcHTML(chips, mult, x, '= ' + fmt(ev.gain)); var q = el.querySelector('.eq'); if (q) q.classList.add('pop');
      sfx('total', ev.gain >= 1000); A.calcHold = el.innerHTML; A.calcTimers = [];
    }, parts.length * gap * 1000 + 60));
  }

  /* ---------- placing ---------- */
  function cellXY(k) { var g = A.geo; return { x: g.x + (k % N + 0.5) * g.cell, y: g.y + (Math.floor(k / N) + 0.5) * g.cell }; }
  function doPlace(hi, r, c) {
    var run = A.run, pv = E.preview(run, hi, r, c); if (!pv) return;
    var after = pv.board.slice(), goldAfter = run.gold.slice(), p = run.hand[hi];
    D.SHAPE[p.shape].cells.forEach(function (q, j) { if (j === p.gold) goldAfter[(r + q[0]) * N + c + q[1]] = 1; });
    var ev = E.place(run, hi, r, c); if (!ev) return;
    handleEvents(ev, after, goldAfter);
  }
  function handleEvents(ev, after, goldAfter) {
    var run = A.run, now = A.now || 0, coinsBefore = +((doc.getElementById('coins') || {}).textContent || '0').replace(/\D/g, '');
    ev.forEach(function (e) {
      if (e.t === 'place') {
        e.cells.forEach(function (k) { A.pops[k] = now; });
        sfx('place', e.cells.length); vibe(8);
      } else if (e.t === 'clear') {
        var cx = 0, cy = 0;
        e.cells.forEach(function (k, j) {
          A.anim.push({ k: k, v: after[k], gold: goldAfter[k], t0: now + j * 0.004 });
          var p = cellXY(k); cx += p.x; cy += p.y;
          if (j % 2 === 0 || e.cells.length < 12) burst(p.x, p.y, ART.colorOf(after[k]), 3, 240);
          if (goldAfter[k]) burst(p.x, p.y, '#FFE27A', 6, 300);
        });
        cx /= e.cells.length; cy /= e.cells.length;
        e.rows.forEach(function (i) { A.flash.push({ kind: 'r', i: i, t0: now }); });
        e.cols.forEach(function (i) { A.flash.push({ kind: 'c', i: i, t0: now }); });
        var big = e.gain >= 1000 || e.L >= 3;
        floatText('+' + fmt(e.gain), cx, cy, { size: big ? 46 : 34, color: big ? '#FFE27A' : '#fff', num: true, dur: 1.2 });
        var y2 = cy - 50;
        if (e.L >= 2) { floatText(t('lines', { n: e.L }), cx, y2, { size: 26, color: '#8FE9FF', delay: 0.05 }); y2 -= 34; }
        if (e.combo >= 2) { floatText(t('combo', { n: e.combo }), cx, y2, { size: 24, color: '#FF9B5C', delay: 0.1 }); y2 -= 32; }
        if (e.flushes) { floatText(t('oneColor'), cx, y2, { size: 24, color: '#FF8BD0', delay: 0.15 }); sfx('flush'); y2 -= 32; }
        if (e.perfect) { floatText(t('perfect'), A.geo.x + A.geo.size / 2, A.geo.y + A.geo.size / 2, { size: 40, color: '#FFE27A', delay: 0.2, dur: 1.6 }); sfx('perfect'); }
        if (e.coins) { floatText('+' + e.coins + '🪙', cx, cy + 40, { size: 22, color: '#FFE27A', delay: 0.25 }); setTimeout(function () { sfx('coin'); }, 250); }
        sfx('clear', e.L, e.combo); vibe(e.L >= 2 ? [20, 40, 30] : 22);
        if ((e.L >= 2 || e.gain >= 1500) && !rm()) { var bw = doc.getElementById('bw'); if (bw) { bw.classList.remove('shake'); void bw.offsetWidth; bw.classList.add('shake'); } }
        runCalc(e);
        say('+' + fmt(e.gain));
      } else if (e.t === 'deal') {
        setTimeout(function () { renderTray(true); }, 60);
      } else if (e.t === 'comboEnd') {
        // quiet: the combo badge simply stops
      } else if (e.t === 'feather') {
        floatText('🪶 ' + t('feather'), A.geo.x + A.geo.size / 2, A.geo.y + A.geo.size / 2, { size: 26, color: '#FFE27A', dur: 2 }); sfx('feather');
        renderTray(true);
      } else if (e.t === 'stuck') {
        setTimeout(function () { sfx('stuck'); showStuck(); }, 350);
      } else if (e.t === 'roundWin') {
        A.busy = true; say(t('roundClear'));
        setTimeout(function () { sfx(e.won ? 'fanfare' : 'win'); vibe([30, 50, 30]); if (e.won) showWin(); else showRoundClear(); }, 1100);
      } else if (e.t === 'lose') {
        A.busy = true; showResultSoon();
      }
    });
    if (run.coins > coinsBefore) { var cb = doc.getElementById('coins'); if (cb) { cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); } }
    newAch(M.liveAch(profile(), run));
    persist(); renderHud(); renderTray(false); kick();
  }
  function newAch(list) { list.forEach(function (id) { var a = D.ACH[id]; toast('🏅 ' + t('newAch') + ' · ' + a.icon + ' ' + tx(a.name), 2400); }); if (list.length) persist(); }
  function showResultSoon() { A.busy = true; setTimeout(function () { sfx('lose'); vibe(60); showResult(); }, 1000); }

  /* ---------- stuck, spells, aiming ---------- */
  function showStuck() {
    var run = A.run, b = doc.getElementById('banner'); if (!b || !run.stuck || run.phase !== 'play') return;
    var help = run.spells.length ? t('stuckHelp') : t('stuckTurn');
    b.className = 'banner on';
    b.innerHTML = '<h3>' + h(run.stuck === 'moves' ? t('outMoves') : t('stuck')) + '</h3><p>' + h(help) + '</p><button class="btn sm danger" data-act="giveUp">' + h(t('giveUp')) + '</button>';
  }
  function hideBanner() { var b = doc.getElementById('banner'); if (b) { b.className = 'banner'; b.innerHTML = ''; } }
  function spellTap(i) {
    var run = A.run, id = run.spells[i]; if (!id) return;
    if (A.aim === i) { cancelAim(); return; }
    var S = D.SPELL[id], usable = run.phase === 'play' && !A.busy;
    modal('<div class="big-ic">' + S.icon + '</div><h2>' + h(tx(S.name)) + '</h2><p class="desc">' + h(tx(S.desc)) + '</p>' +
      '<div class="row"><button class="btn" data-m="no">' + h(t('close')) + '</button>' + (usable ? '<button class="btn primary" data-m="use">' + h(t('use')) + '</button>' : '') + '</div>');
    $modal.querySelector('[data-m=no]').onclick = closeModal;
    var u = $modal.querySelector('[data-m=use]');
    if (u) u.onclick = function () {
      closeModal();
      if (S.target) { A.aim = i; renderHud(); var b = doc.getElementById('banner'); b.className = 'banner aim on'; b.innerHTML = '<p style="margin:0">' + h(t('bombAim')) + '</p>'; kick(); return; }
      castSpell(i);
    };
  }
  function cancelAim() { A.aim = -1; renderHud(); if (A.run && A.run.stuck) showStuck(); else hideBanner(); kick(); }
  function boardDown(e) {
    if (A.aim < 0) return;
    var g = A.geo, c = Math.floor((e.clientX - g.x) / g.cell), r = Math.floor((e.clientY - g.y) / g.cell);
    if (r < 0 || c < 0 || r >= N || c >= N) return;
    e.preventDefault();
    var i = A.aim; A.aim = -1; castSpell(i, r * N + c);
  }
  function castSpell(i, arg) {
    var run = A.run, id = run.spells[i], before = run.board.slice(), gb = run.gold.slice();
    var ev = E.cast(run, i, arg); if (!ev) return;
    hideBanner();
    var e0 = ev[0];
    if (id === 'bomb') {
      var now = A.now; e0.cells.forEach(function (k) { A.anim.push({ k: k, v: before[k], gold: gb[k], t0: now }); var p = cellXY(k); burst(p.x, p.y, ART.colorOf(before[k]), 4, 320); });
      var c = cellXY(e0.at); burst(c.x, c.y, '#FFB020', 18, 420); floatText('+' + fmt(e0.pts), c.x, c.y, { size: 30, num: true });
      sfx('bomb'); vibe([40, 30, 60]);
      if (!rm()) { var bw = doc.getElementById('bw'); bw.classList.remove('shake'); void bw.offsetWidth; bw.classList.add('shake'); }
    } else { sfx('spell'); renderTray(true); }
    handleEvents(ev.slice(1), run.board.slice(), run.gold.slice());
    if (run.stuck) showStuck();
  }

  /* ---------- charm sheet (in play: info · in the shop: sell and reorder) ---------- */
  function charmSheet(i, shop) {
    var run = A.run, ch = run.charms[i]; if (!ch) return;
    var C = D.CHARM[ch.id], sleep = run.boss === 'seal' && run.phase === 'play' && i === 0;
    var html = '<div class="big-ic">' + C.icon + '</div><h2>' + h(tx(C.name)) + '</h2><span class="rar r' + C.rar + '">' + h(t('rarity' + C.rar)) + '</span>' +
      '<p class="desc">' + h(charmDesc(ch.id, ch)) + '</p>' + (sleep ? '<p class="small">🔒 ' + h(t('sleeping')) + '</p>' : '') + '<p class="small">' + h(t('orderHint')) + '</p>';
    if (shop) html += '<div class="row"><button class="btn sm" data-m="l"' + (i === 0 ? ' disabled' : '') + '>' + h(t('moveL')) + '</button><button class="btn sm" data-m="r"' + (i >= run.charms.length - 1 ? ' disabled' : '') + '>' + h(t('moveR')) + '</button></div>' +
      '<div class="row"><button class="btn" data-m="no">' + h(t('close')) + '</button><button class="btn danger" data-m="sell">' + h(t('sell', { c: E.sellPrice(ch.id) })) + '</button></div>';
    else html += '<div class="row"><button class="btn" data-m="no">' + h(t('close')) + '</button></div>';
    modal(html);
    $modal.querySelector('[data-m=no]').onclick = closeModal;
    if (shop) {
      $modal.querySelector('[data-m=l]').onclick = function () { E.moveCharm(run, i, i - 1); sfx('click'); persist(); closeModal(); renderShop(); };
      $modal.querySelector('[data-m=r]').onclick = function () { E.moveCharm(run, i, i + 1); sfx('click'); persist(); closeModal(); renderShop(); };
      $modal.querySelector('[data-m=sell]').onclick = function () { if (E.sell(run, i)) { sfx('sell'); persist(); } closeModal(); renderShop(); };
    }
  }

  /* ---------- round clear → shop ---------- */
  function showRoundClear() {
    var run = A.run, r = run.reward; if (!r) return;
    var lines = '<div><span>' + h(t('rewardBase')) + '</span><b>+' + r.base + '</b></div>' +
      (r.moves ? '<div><span>' + h(t('rewardMoves', { n: Math.max(0, run.moves) })) + '</span><b>+' + r.moves + '</b></div>' : '') +
      (r.interest ? '<div><span>' + h(t('rewardInterest')) + '</span><b>+' + r.interest + '</b></div>' : '') +
      (r.extra ? '<div><span>🐷 ' + h(t('rewardPiggy')) + '</span><b>+' + r.extra + '</b></div>' : '') +
      '<div class="sum"><span>' + h(t('rewardSum')) + '</span><b>+' + r.total + ' 🪙</b></div>';
    modal('<h2>' + h(t('roundClear')) + '</h2><p class="num" style="font-size:1.6rem;font-weight:900">' + fmt(run.score) + ' <span class="small">/ ' + fmt(run.target) + '</span></p>' +
      '<div class="lines">' + lines + '</div><div class="row"><button class="btn primary big" data-m="go">' + h(t('toShop')) + '</button></div>', '', true);
    burst(root.innerWidth / 2, root.innerHeight * 0.3, '#FFE27A', 24, 380);
    $modal.querySelector('[data-m=go]').onclick = function () { closeModal(); sfx('coin'); renderShop(); };
  }
  function renderShop() {
    var run = A.run = save.run; if (!run || run.phase !== 'shop') { renderGame(); return; }
    music('shop'); A.busy = false;
    var nr = run.round + 1, boss = D.ROUND_KIND[(nr - 1) % 3] === 'boss';
    var offers = run.shop.charms.map(function (o, i) {
      var C = D.CHARM[o.id], poor = run.coins < o.cost;
      return '<button class="offer r' + C.rar + (o.sold ? ' sold' : '') + (poor ? ' poor' : '') + '" data-buy="charm" data-i="' + i + '"' + (o.sold ? ' disabled' : '') + '>' +
        '<span class="ic">' + C.icon + '</span><b>' + h(tx(C.name)) + '</b><span class="rar r' + C.rar + '">' + h(t('rarity' + C.rar)) + '</span><p>' + h(charmDesc(o.id)) + '</p>' +
        '<span class="price">' + h(o.sold ? t('sold') : t('buy', { c: o.cost })) + '</span></button>';
    }).join('');
    var spells = run.shop.spells.map(function (o, i) {
      var S = D.SPELL[o.id], poor = run.coins < o.cost;
      return '<button class="offer' + (o.sold ? ' sold' : '') + (poor ? ' poor' : '') + '" data-buy="spell" data-i="' + i + '"' + (o.sold ? ' disabled' : '') + '>' +
        '<span class="ic">' + S.icon + '</span><b>' + h(tx(S.name)) + '</b><p>' + h(tx(S.desc)) + '</p><span class="price">' + h(o.sold ? t('sold') : t('buy', { c: o.cost })) + '</span></button>';
    }).join('');
    var mine = [0, 1, 2, 3, 4].map(function (i) {
      var ch = run.charms[i]; if (!ch) return '<div class="slotc empty">' + h(t('empty')) + '</div>';
      var C = D.CHARM[ch.id]; return '<button class="slotc r' + C.rar + '" data-mine="' + i + '" aria-label="' + h(tx(C.name)) + '">' + C.icon + '</button>';
    }).join('');
    var mySpells = run.spells.map(function (s) { return D.SPELL[s].icon + ' ' + tx(D.SPELL[s].name); }).join(' · ') || '—';
    show('shop', '<div class="screen page">' +
      '<header class="topbar"><button class="icon" data-act="pause" aria-label="' + h(t('pause')) + '">☰</button><h2>🛍️ ' + h(t('shop')) + '</h2><div class="coins" id="coins">🪙 ' + run.coins + '</div></header>' +
      '<div class="nextinfo' + (boss ? ' boss' : '') + '">' + h(t('shopNext', { r: t('round', { n: nr }), t: fmt(E.targetFor(run, nr)) })) + (boss ? '<br><span class="small">⚠️ ' + h(t('bossNext')) + '</span>' : '') + '</div>' +
      '<div class="scroll" id="shopScroll">' +
      '<div class="sec"><span>' + h(t('charmsTitle')) + '</span><button class="btn sm" data-act="reroll"' + (run.coins < run.shop.reroll ? ' disabled' : '') + '>🔄 ' + h(t('reroll', { c: run.shop.reroll })) + '</button></div>' +
      '<div class="offers">' + offers + '</div>' +
      '<div class="sec"><span>' + h(t('spellsTitle')) + '</span></div><div class="offers two">' + spells + '</div>' +
      '<div class="sec"><span>' + h(t('yourCharms', { n: run.charms.length })) + '</span><span class="small">' + h(t('orderHint')) + '</span></div><div class="mine">' + mine + '</div>' +
      '<div class="sec"><span>' + h(t('yourSpells', { n: run.spells.length })) + '</span><span class="small">' + h(mySpells) + '</span></div>' +
      '</div>' +
      '<div class="shopfoot"><button class="btn primary big" data-act="nextRound">' + h(t('nextRound')) + '</button></div></div>', 'shop');
    var sc = doc.getElementById('shopScroll'); sc.scrollTop = A.shopScroll; fades(sc);
    sc.addEventListener('scroll', function () { A.shopScroll = sc.scrollTop; });
    $app.querySelectorAll('[data-buy]').forEach(function (b) { b.onclick = function () { buy(b.dataset.buy, +b.dataset.i, b); }; });
    $app.querySelectorAll('[data-mine]').forEach(function (b) { b.onclick = function () { charmSheet(+b.dataset.mine, true); }; });
  }
  function buy(kind, i, el) {
    var run = A.run, o = (kind === 'charm' ? run.shop.charms : run.shop.spells)[i];
    if (!o || o.sold) return;
    if (run.coins < o.cost) { sfx('deny'); toast(t('noCoins'), 1400); return; }
    if (kind === 'charm' && run.charms.length >= D.MAX_CHARMS) { sfx('deny'); toast(t('charmsFull'), 2200); return; }
    if (kind === 'spell' && run.spells.length >= D.MAX_SPELLS) { sfx('deny'); toast(t('spellsFull'), 1600); return; }
    if (E.buy(run, kind, i)) {
      sfx('buy'); vibe(15);
      var r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 3, kind === 'charm' ? '#FFE27A' : '#B47BFF', 14, 260);
      newAch(M.liveAch(profile(), run)); persist(); renderShop();
    }
  }

  /* ---------- win, result ---------- */
  function showWin() {
    var run = A.run;
    for (var i = 0; i < 4; i++) setTimeout(function () { burst(root.innerWidth * (0.2 + Math.random() * 0.6), root.innerHeight * 0.3, ['#FFE27A', '#FF8BD0', '#8FE9FF', '#3FDB86'][Math.floor(Math.random() * 4)], 26, 420); }, i * 250);
    modal('<div class="big-ic">🏆</div><h2>' + h(t('win')) + '</h2><p>' + h(t('winSub')) + '</p><p class="num" style="font-size:2rem;font-weight:900">' + fmt(run.total) + '</p>' +
      '<div class="row"><button class="btn primary big" data-m="end">' + h(t('endless')) + '</button></div><div class="row"><button class="btn" data-m="fin">' + h(t('finish')) + '</button></div>', 'result', true);
    $modal.querySelector('[data-m=end]').onclick = function () { closeModal(); E.goEndless(run); persist(); renderShop(); };
    $modal.querySelector('[data-m=fin]').onclick = function () { closeModal(); run.phase = 'over'; persist(); showResult(); };
  }
  function showResult() {
    var run = save.run || A.run; if (!run) { renderTitle(); return; }
    var p = profile(), lvBefore = p.level, xpBefore = xpPct(p);
    var out = M.finishRun(p, run);
    save.run = null; persist();
    A.run = null; A.busy = false; music(null);
    var won = run.stats.rounds >= D.ROUNDS_TO_WIN;
    var ups = out.ups.map(function (u, i) {
      return '<div class="unlock" style="animation-delay:' + (0.6 + i * 0.2) + 's"><b>⭐ ' + h(t('levelUp', { n: u.level })) + '</b>' +
        (u.charms.length ? '<div class="ics">' + u.charms.map(function (id) { return D.CHARM[id].icon; }).join('') + '</div><span class="small">' + h(t('newCharms')) + ': ' + h(u.charms.map(function (id) { return tx(D.CHARM[id].name); }).join(', ')) + '</span>' : '') + '</div>';
    }).join('');
    var ach = out.ach.map(function (id) { var a = D.ACH[id]; return '<div class="unlock">🏅 ' + a.icon + ' <b>' + h(tx(a.name)) + '</b> <span class="small">' + h(tx(a.desc)) + '</span></div>'; }).join('');
    var bags = out.bags.map(function (id) { var b = D.BAG[id]; return '<div class="unlock">' + b.icon + ' ' + h(t('newBag', { b: tx(b.name) })) + '</div>'; }).join('');
    var next = p.level < D.MAX_LEVEL ? '<span class="small">' + h(t('xpTo', { n: D.xpFor(p.level) - p.xp })) + (M.charmsAt(p.level + 1).length ? ' · ' + h(t('nextUnlock')) + ' ' + M.charmsAt(p.level + 1).map(function (id) { return D.CHARM[id].icon; }).join('') : '') + '</span>' : '<span class="small">' + h(t('maxLevel')) + '</span>';
    var dailyLine = out.daily ? '<p>📅 ' + h(t('dailyBest', { s: fmt(out.daily.best) })) + (out.daily.streak > 1 ? ' · ' + h(t('streak', { n: out.daily.streak })) : '') + '</p>' : '';
    show('result', '<div class="screen page result" style="text-align:center;justify-content:center">' +
      '<div class="scroll" style="flex:0 1 auto">' +
      '<h2 style="font-size:2rem;color:' + (won ? '#FFE27A' : '#FFB3C1') + '">' + h(won ? t('win') : run.daily ? t('dailyDone') : t('over')) + '</h2>' +
      '<p>' + h(t('reached', { n: run.round })) + ' · ' + h(tx(D.BAG[run.bag].name)) + '</p>' +
      '<div class="small">' + h(t('totalScore')) + '</div><div class="total">' + fmt(run.total) + '</div>' + (out.newBest ? '<div class="best">' + h(t('newBest')) + '</div>' : '') + dailyLine +
      '<div style="font-size:1.4rem;letter-spacing:3px;margin:6px 0">' + run.charms.map(function (c) { return D.CHARM[c.id].icon; }).join('') + '</div>' +
      '<div class="xpline"><span>' + h(t('level', { n: p.level })) + '</span><div class="xpbar"><i id="xpfill" style="width:' + (lvBefore < p.level ? 0 : xpBefore) + '%"></i></div><span class="num">' + h(t('xpGain', { n: out.xp })) + '</span></div>' + next +
      '<div class="unlocks">' + ups + bags + ach + '</div>' +
      '</div>' +
      '<div class="row"><button class="btn primary big" data-act="again">' + h(t('oneMore')) + '</button></div>' +
      '<div class="row">' + (run.daily ? '<button class="btn" data-act="shareDaily" data-s="' + run.total + '" data-r="' + run.round + '">' + h(t('share')) + '</button>' : '') + '<button class="btn" data-act="title">' + h(t('toTitle')) + '</button></div>' +
      '</div>', 'scr-menu');
    setTimeout(function () { var f = doc.getElementById('xpfill'); if (f) f.style.width = xpPct(p) + '%'; }, 120);
    if (out.ups.length) setTimeout(function () { sfx('level'); burst(root.innerWidth / 2, root.innerHeight * 0.55, '#B47BFF', 30, 400); }, 700);
    if (out.newBest) setTimeout(function () { burst(root.innerWidth / 2, root.innerHeight * 0.3, '#FFE27A', 30, 420); }, 300);
    say((won ? t('win') : t('over')) + '. ' + t('totalScore') + ' ' + fmt(run.total));
  }

  /* ---------- pause, settings, how to, collection ---------- */
  function pauseMenu() {
    var inRun = !!save.run;
    modal('<h2>' + h(t('pause')) + '</h2><div class="menu" style="gap:8px">' +
      '<button class="btn primary" data-m="resume">' + h(t('resume')) + '</button>' +
      '<button class="btn" data-m="howto">' + h(t('howto')) + '</button><button class="btn" data-m="settings">' + h(t('settings')) + '</button>' +
      '<button class="btn" data-m="title">' + h(t('toTitle')) + '</button>' +
      (inRun ? '<button class="btn danger" data-m="abandon">' + h(t('giveUp')) + '</button>' : '') + '</div>');
    $modal.querySelector('[data-m=resume]').onclick = closeModal;
    $modal.querySelector('[data-m=howto]').onclick = function () { closeModal(); renderHowto(A.screen === 'shop' ? 'shop' : 'game'); };
    $modal.querySelector('[data-m=settings]').onclick = function () { settingsSheet(pauseMenu); };
    $modal.querySelector('[data-m=title]').onclick = function () { closeModal(); persist(); renderTitle(); };
    var ab = $modal.querySelector('[data-m=abandon]');
    if (ab) ab.onclick = function () { confirmBox(t('abandonAsk'), t('abandon'), function () { var r = save.run; if (r.phase === 'play') E.giveUp(r); else r.phase = 'over'; persist(); A.run = r; showResult(); }); };
  }
  function settingsSheet(back) {
    var s = save.settings;
    function tog(k, label) { return '<label><span>' + h(label) + '</span><input type="checkbox" class="toggle" data-set="' + k + '"' + (s[k] ? ' checked' : '') + '></label>'; }
    modal('<h2>' + h(t('settings')) + '</h2><div class="set">' +
      '<label><span>' + h(t('language')) + '</span><select data-set="lang">' + I.LANGS.map(function (l) { return '<option value="' + l[0] + '"' + (I.get() === l[0] ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('') + '</select></label>' +
      tog('sfx', t('sound')) + tog('music', t('music')) +
      '<label><span>' + h(t('volume')) + '</span><input type="range" min="0" max="1" step="0.05" value="' + s.volume + '" data-set="volume"></label>' +
      tog('vibrate', t('vibrate')) +
      '<label><span>' + h(t('motion')) + '</span><input type="checkbox" class="toggle" data-set="reduceMotion"' + (rm() ? ' checked' : '') + '></label>' +
      '</div><div class="row"><button class="btn primary" data-m="ok">' + h(t('ok')) + '</button></div>' +
      '<button class="link" data-m="reset">' + h(t('resetData')) + '</button><div class="small">' + h(t('version', { v: VERSION })) + '</div>');
    $modal.querySelectorAll('[data-set]').forEach(function (el) {
      el.onchange = el.oninput = function () {
        var k = el.dataset.set;
        if (k === 'lang') { s.lang = el.value; I.set(el.value); }
        else if (k === 'volume') s.volume = +el.value;
        else s[k] = el.checked;
        applySettings(); persist();
      };
    });
    $modal.querySelector('[data-m=ok]').onclick = function () { closeModal(); if (back) back(); else rerender(); };
    $modal.querySelector('[data-m=reset]').onclick = function () { confirmBox(t('resetAsk'), t('erase'), function () { save = ST.reset(); I.set(save.settings.lang || I.detect()); applySettings(); renderTitle(); }); };
  }
  function rerender() { if (A.screen === 'title') renderTitle(); else if (A.screen === 'coll') renderColl(); else if (A.screen === 'game') { renderHud(); renderTray(false); calcHint(); } else if (A.screen === 'shop') renderShop(); }
  function applySettings() { var s = save.settings; AU.set({ sfx: s.sfx, music: s.music, volume: s.volume }); $app.classList.toggle('rm', rm()); }
  function renderHowto(after) {
    A.howtoAfter = after || 'title'; music('title');
    show('howto', '<div class="screen page"><header class="topbar"><button class="icon" data-act="howtoDone" aria-label="' + h(t('back')) + '">‹</button><h2>' + h(t('howto')) + '</h2></header>' +
      '<div class="howto">' +
      '<section><h3>① ' + h(t('how1T')) + '</h3><p>' + h(t('how1B')) + '</p></section>' +
      '<section><h3>② ' + h(t('how2T')) + '</h3><p>' + h(t('how2B')) + '</p><div class="eqdemo"><span style="background:#2F7FE0">150</span>×<span style="background:#E03552">3</span>×<span style="background:#FFB020;color:#3A1A00">×2</span>= <span style="color:#FFE27A">900</span></div></section>' +
      '<section><h3>③ ' + h(t('how3T')) + '</h3><p>' + h(t('how3B')) + '</p></section>' +
      '<section><h3>④ ' + h(t('how4T')) + '</h3><p>' + h(t('how4B')) + '</p></section>' +
      '<section><h3>⑤ ' + h(t('how5T')) + '</h3><p>' + h(t('how5B')) + '</p></section>' +
      '</div><div class="row"><button class="btn primary big" data-act="howtoDone">' + h(t('ok')) + '</button></div></div>', 'scr-menu');
  }
  function renderColl() {
    var p = profile(), tab = A.collTab, body = '';
    if (tab === 'charms') body = '<div class="grid">' + D.CHARMS.map(function (c) {
      var open = c.lv <= p.level;
      return '<div class="card' + (open ? '' : ' off') + '"><span class="ic">' + c.icon + '</span><b>' + h(open ? tx(c.name) : '???') + '</b><span class="rar r' + c.rar + '">' + h(t('rarity' + c.rar)) + '</span><p>' + h(open ? charmDesc(c.id) : t('unlockLv', { n: c.lv })) + '</p></div>';
    }).join('') + '</div>';
    else if (tab === 'ach') body = '<div class="grid">' + D.ACHIEVEMENTS.map(function (a) {
      var got = p.achievements.indexOf(a.id) >= 0;
      return '<div class="card' + (got ? '' : ' off') + '"><span class="ic">' + a.icon + '</span><b>' + h(tx(a.name)) + '</b><p>' + h(tx(a.desc)) + '</p></div>';
    }).join('') + '</div>';
    else if (tab === 'bags') body = '<div class="grid">' + D.BAGS.map(function (b) {
      var open = M.bagOpen(p, b.id);
      return '<div class="card' + (open ? '' : ' off') + '"><span class="ic">' + b.icon + '</span><b>' + h(tx(b.name)) + '</b><p>' + h(open ? tx(b.desc) : t('unlockBy', { a: tx(D.ACH[b.unlock.ach].desc) })) + '</p></div>';
    }).join('') + '</div>';
    else body = '<div class="stats"><div>' + h(t('level', { n: p.level })) + '</div><div>🏆 ' + h(fmt(p.bestScore)) + '</div><div>' + h(t('runs', { n: p.runs })) + '</div><div>' + h(t('wins', { n: p.wins })) + '</div>' +
      '<div>' + h(t('bestRound', { n: p.bestRound })) + '</div><div>' + h(t('lifeBest', { n: fmt(p.life.best) })) + '</div><div>' + h(t('lifeLines', { n: fmt(p.life.lines) })) + '</div><div>' + h(t('lifeFlush', { n: fmt(p.life.flushes) })) + '</div>' +
      '<div>📅 ' + h(t('streak', { n: p.streak.best })) + '</div></div>' +
      '<div class="sec"><span>' + h(t('history')) + '</span></div><div class="hist">' + (p.history.length ? p.history.map(function (x) {
        return '<div><span>' + (x.daily ? '📅 ' : '') + h(t('round', { n: x.round })) + ' · <b class="num">' + fmt(x.score) + '</b></span><span class="ics">' + x.charms.map(function (id) { return D.CHARM[id] ? D.CHARM[id].icon : ''; }).join('') + '</span></div>';
      }).join('') : '<p class="small">' + h(t('noHistory')) + '</p>') + '</div>';
    var tabs = [['charms', 'tabCharms'], ['ach', 'tabAch'], ['bags', 'tabBags'], ['rec', 'tabRecords']].map(function (x) { return '<button class="btn' + (tab === x[0] ? ' on' : '') + '" data-tab="' + x[0] + '">' + h(t(x[1])) + '</button>'; }).join('');
    show('coll', '<div class="screen page"><header class="topbar"><button class="icon" data-act="title" aria-label="' + h(t('back')) + '">‹</button><h2>' + h(t('collection')) + '</h2>' +
      '<div class="coins">' + h(t('level', { n: p.level })) + '</div></header><div class="tabs">' + tabs + '</div><div class="scroll">' + body + '</div></div>', 'scr-menu');
    $app.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { A.collTab = b.dataset.tab; sfx('click'); renderColl(); }; });
  }

  /* ---------- daily ---------- */
  function startDaily() {
    var td = today(), run = save.run;
    if (run && run.daily === td) { renderGame(false); return; }
    var go = function () { startRun(E.dailyOpts(td)); };
    if (run) confirmBox(t('abandonAsk'), t('abandon'), function () { abandonRun(); go(); });
    else go();
  }
  function shareDaily(score, round) {
    var text = t('shareText', { d: today(), r: round, s: fmt(score) }) + ' — https://afocwon-star.github.io/game/stack/';
    function done() { toast(t('copied'), 1400); }
    try {
      if (root.navigator.share && coarse) { root.navigator.share({ text: text }).catch(function () { }); return; }
      root.navigator.clipboard.writeText(text).then(done, function () { });
    } catch (e) { }
  }

  /* ---------- actions ---------- */
  $app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.dataset.act;
    if (act !== 'pause') sfx('click');
    switch (act) {
      case 'play': if (save.run && !save.run.daily) renderGame(false); else if (save.run && save.run.daily) confirmBox(t('abandonAsk'), t('abandon'), function () { abandonRun(); pickBag(); }); else pickBag(); break;
      case 'newRun': confirmBox(t('abandonAsk'), t('abandon'), function () { abandonRun(); pickBag(); }); break;
      case 'daily': startDaily(); break;
      case 'coll': renderColl(); break;
      case 'settings': settingsSheet(); break;
      case 'howto': renderHowto('title'); break;
      case 'howtoDone': if (A.howtoAfter === 'game' && save.run) renderGame(true); else if (A.howtoAfter === 'shop' && save.run) renderShop(); else renderTitle(); break;
      case 'title': renderTitle(); break;
      case 'pause': sfx('click'); pauseMenu(); break;
      case 'giveUp': confirmBox(t('abandonAsk'), t('giveUp'), function () { E.giveUp(A.run); persist(); showResult(); }); break;
      case 'reroll': if (E.reroll(A.run)) { sfx('roll'); persist(); renderShop(); } break;
      case 'nextRound': if (E.nextRound(A.run)) { persist(); A.calcHold = null; renderGame(true); } break;
      case 'again': if (save.run) { renderGame(false); break; } startRun({ seed: (Math.random() * 4294967295) >>> 0 || 7, bag: M.bagOpen(profile(), save.lastBag) ? save.lastBag : 'classic', pool: M.pool(profile()) }); break;
      case 'shareDaily': shareDaily(+b.dataset.s, +b.dataset.r); break;
    }
  });
  $modal.addEventListener('click', function (e) { if (e.target.classList.contains('scrim') && !$modal.dataset.lock) closeModal(); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if ($modal.className === 'on' && !$modal.dataset.lock) closeModal(); else if (A.screen === 'game' || A.screen === 'shop') pauseMenu(); }
  });

  /* ---------- device glue ---------- */
  function onResize() { sizeFx(); if (A.screen === 'game') layout(); $app.querySelectorAll('.scroll, .howto').forEach(fades); }
  root.addEventListener('resize', onResize);
  root.addEventListener('orientationchange', function () { setTimeout(onResize, 300); });
  if (root.visualViewport) root.visualViewport.addEventListener('resize', onResize);
  doc.addEventListener('scroll', function (e) { var el = e.target; if (el && el.classList && (el.classList.contains('scroll') || el.classList.contains('howto'))) fades(el); }, true);
  /* sound may only start from a real tap; touchend / pointerup / click / keydown count everywhere */
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) { doc.addEventListener(ev, function () { AU.unlock(); }, true); });
  doc.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  doc.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('canvas, .slot, .tray')) e.preventDefault(); });
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) { if (A.drag) { A.drag.el.classList.remove('lift'); A.drag = null; } persist(); AU.suspend(); }
    else { AU.resume(); kick(); }
  });
  root.addEventListener('pagehide', persist);

  sizeFx(); applySettings();
  if (ST.status() === 'restored') setTimeout(function () { toast('↺ backup restored', 3000); }, 800);
  if (!ST.persistent()) setTimeout(function () { toast(t('saveWarn'), 3500); }, 800);
  renderTitle();

  /* offline: not inside frames (itch.io) and not on a dev host */
  var devHost = /^(localhost|127\.|\[::1\])/.test(root.location.hostname) && !/[?&]sw=1/.test(root.location.search);
  var framed = false; try { framed = root.self !== root.top; } catch (e) { framed = true; }
  if ('serviceWorker' in root.navigator && /^https?:$/.test(root.location.protocol) && !devHost && !framed) {
    root.addEventListener('load', function () { root.navigator.serviceWorker.register('sw.js').catch(function () { }); });
  }
  root.LS_APP = { A: A, save: function () { return save; }, VERSION: VERSION, renderGame: renderGame, _frame: function () { frame(root.performance.now()); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
