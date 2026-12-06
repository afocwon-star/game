/* QUANTUM PET RESCUE — screens, input, animation. Rules live in puzzle.js / shooter.js / game.js; this file only shows them.
 * Title → (intro → how to play) → map → team & briefing → [puzzle → event → battle] × rounds → result (rescue) → map. */
(function (root) {
  'use strict';
  var D = root.QP_DATA, P = root.QP_PUZZLE, SH = root.QP_SHOOT, G = root.QP_GAME, ST = root.QP_STORE, I = root.QP_I18N, ART = root.QP_ART, AU = root.QP_AUDIO;
  var VERSION = '1.0.2';
  var t = I.t, tx = I.tx;
  var doc = root.document, $app = doc.getElementById('app'), $modal = doc.getElementById('modal-root'), $toast = doc.getElementById('toast'), $sr = doc.getElementById('sr');
  var DEV = /[?&]dev=1/.test(root.location.search);

  var save = ST.load();
  I.set(save.settings.lang || I.detect());
  var A = { screen: null, run: null, pz: null, bt: null, raf: 0, last: 0, introStep: 0, codexTab: 'heroes', mapScroll: 0 };

  /* ---------- small helpers ---------- */
  function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hero(id) { return D.hero(id); }
  function rm() { var s = save.settings.reduceMotion; if (s === null) { try { return root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } } return !!s; }
  function persist() { ST.save(); }
  function toast(msg, ms) { $toast.textContent = msg; $toast.classList.add('show'); clearTimeout(toast.tm); toast.tm = setTimeout(function () { $toast.classList.remove('show'); }, ms || 2200); }
  function say(msg) { $sr.textContent = ''; setTimeout(function () { $sr.textContent = msg; }, 30); }
  var coarse = !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches);
  function vibe(ms) { var ua = root.navigator.userActivation; if (save.settings.vibrate && root.navigator.vibrate && (!ua || ua.hasBeenActive)) try { root.navigator.vibrate(ms); } catch (e) { } }
  function stars(n, of) { var s = ''; for (var i = 0; i < (of || 3); i++) s += '<span class="st' + (i < n ? ' on' : '') + '">★</span>'; return s; }
  function petImg(id, size, cls) { return '<img class="' + (cls || 'pet') + '" src="' + ART.petURL(id, size || 160, { body: true }) + '" alt="' + h(tx(hero(id).name)) + '">'; }
  function petFace(id, size) { return '<img class="face" src="' + ART.petURL(id, size || 96) + '" alt="">'; }
  var iconCache = {};
  function blockIcon(kind, c) {
    var k = kind + c; if (iconCache[k]) return iconCache[k];
    var cv = doc.createElement('canvas'); cv.width = cv.height = 64; var ctx = cv.getContext('2d');
    var cell = kind === 'n' ? { k: 'n', c: c } : kind === 'sup' ? { k: 'sup', c: 0, c2: 1 } : kind === 'obs' ? { k: 'obs' } : kind === 'ent' ? { k: 'n', c: 2, e: 1 } : { k: 'core' };
    ART.drawBlock(ctx, cell, 8, 8, 48, 0.3);
    return (iconCache[k] = cv.toDataURL());
  }
  function stopLoop() { if (A.raf) root.cancelAnimationFrame(A.raf); A.raf = 0; }
  function closeModal() { $modal.innerHTML = ''; $modal.className = ''; }
  function modal(html, cls) { $modal.className = 'on'; $modal.innerHTML = '<div class="scrim"></div><div class="sheet ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div>'; var f = $modal.querySelector('button'); if (f) f.focus(); }
  function confirmBox(msg, yes, cb) {
    modal('<p class="confirm">' + h(msg) + '</p><div class="row"><button class="btn" data-m="no">' + h(t('cancel')) + '</button><button class="btn danger" data-m="yes">' + h(yes) + '</button></div>');
    $modal.querySelector('[data-m=no]').onclick = closeModal;
    $modal.querySelector('[data-m=yes]').onclick = function () { closeModal(); cb(); };
  }
  function music(m) { AU.music(m); }
  function sfx(n, a, b) { AU.play(n, a, b); }

  /* ---------- the background canvas (title, map, menus) ---------- */
  var $bg = doc.getElementById('bg'), bgx = $bg.getContext('2d'), bgHue = 268;
  function sizeBg() { var dpr = Math.min(coarse ? 1.5 : 2, root.devicePixelRatio || 1); $bg.width = root.innerWidth * dpr; $bg.height = root.innerHeight * dpr; bgx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function drawBg(time) { ART.background(bgx, root.innerWidth, root.innerHeight, bgHue, time, 10, rm()); }
  function idleLoop() {
    stopLoop();
    var tick = function (ms) { drawBg(ms / 1000); A.raf = root.requestAnimationFrame(tick); };
    A.raf = root.requestAnimationFrame(tick);
  }

  /* ---------- screens ---------- */
  function show(name, html, cls) {
    A.screen = name; closeModal();
    $app.className = 'app ' + (cls || '');
    $app.innerHTML = html;
    var first = $app.querySelector('[autofocus]'); if (first && !coarse) first.focus();
    $app.querySelectorAll('.scroll, .howto').forEach(fades);
  }
  /* soft fade at the top / bottom edge of a scroll area while there is more to see */
  function fades(el) {
    if (!el || !el.classList) return;
    var more = el.scrollHeight - el.clientHeight > 2;
    el.classList.toggle('fade-t', more && el.scrollTop > 4);
    el.classList.toggle('fade-b', more && el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  }

  function renderTitle() {
    bgHue = 268; idleLoop(); music('title');
    var started = Object.keys(save.progress.stages).length > 0 || save.seenIntro;
    show('title', '<div class="screen title">' +
      '<div class="logo"><div class="kicker">' + h(t('collection')) + '</div><h1>' + h(t('title')) + '</h1><div class="sub">QUANTUM PET RESCUE</div></div>' +
      '<div class="lineup">' + G.HERO_IDS.map(function (id, i) { return '<div class="lu lu' + i + '">' + petImg(id, 200) + '<span>' + h(tx(hero(id).name)) + '</span></div>'; }).join('') + '</div>' +
      '<p class="tagline">' + h(t('tagline')) + '</p>' +
      '<div class="menu"><button class="btn big primary" data-act="start" autofocus>' + h(started ? t('cont') : t('start')) + '</button>' +
      '<div class="row3"><button class="btn" data-act="codex">' + h(t('codex')) + '</button><button class="btn" data-act="ach">' + h(t('achievements')) + '</button><button class="btn" data-act="settings">' + h(t('settings')) + '</button></div>' +
      '<button class="link" data-act="howto">' + h(t('howto')) + '</button></div>' +
      '<div class="foot">' + h(t('version', { v: VERSION })) + (DEV ? ' · QA' : '') + '</div></div>', 'menu');
  }

  function renderIntro() {
    bgHue = 280; idleLoop(); music('title');
    var i = A.introStep, texts = [t('intro1'), t('intro2'), t('intro3')];
    var art = i === 0 ? '<div class="intro-pets">' + G.HERO_IDS.map(function (id) { return petImg(id, 140); }).join('') + '</div>'
      : i === 1 ? '<div class="intro-cube"><div class="qcube"></div>' + petImg('nyang', 160, 'pet poke') + '</div>'
        : '<div class="intro-radio"><img class="qimg" src="assets/qroom/qubi.jpg" alt=""><div class="radio-wave"></div></div>';
    show('intro', '<div class="screen intro"><div class="intro-card"><div class="step">' + (i + 1) + ' / 3 · ' + h(t('introTitle')) + '</div>' + art + '<p>' + h(texts[i]) + '</p></div>' +
      '<div class="row"><button class="btn" data-act="introSkip">' + h(t('skip')) + '</button><button class="btn primary" data-act="introNext" autofocus>' + h(t('next')) + '</button></div></div>', 'menu');
  }

  function howtoHTML() {
    var legend = [['sup', 'supName', 'supDesc'], ['obs', 'obsName', 'obsDesc'], ['ent', 'entName', 'entDesc'], ['core', 'coreName', 'coreDesc']].map(function (x) {
      return '<li><img src="' + blockIcon(x[0], 0) + '" alt=""><div><b>' + h(t(x[1])) + '</b><span>' + h(t(x[2])) + '</span></div></li>';
    }).join('');
    return '<div class="howto"><section><h3>' + h(t('how1T')) + '</h3><div class="demo-chain">' + [0, 0, 0, 0].map(function (c) { return '<img src="' + blockIcon('n', 2) + '" alt="">'; }).join('<i></i>') + '</div><p>' + h(t('how1B')) + '</p></section>' +
      '<section><h3>' + h(t('how2T')) + '</h3><p>' + h(t('how2B')) + '</p><div class="skillrow"><span>' + h(t('charge')) + '</span><span>' + h(t('spread')) + '</span><span>' + h(t('shield')) + '</span></div></section>' +
      '<section><h3>' + h(t('how3T')) + '</h3><ul class="legend">' + legend + '</ul></section><p class="keys">' + h(t('keysHelp')) + '</p></div>';
  }
  function renderHowto(after) {
    A.howtoAfter = after || 'title';
    show('howto', '<div class="screen page"><header class="topbar"><button class="icon" data-act="howtoDone" aria-label="' + h(t('back')) + '">‹</button><h2>' + h(t('howto')) + '</h2></header>' + howtoHTML() +
      '<div class="row"><button class="btn primary big" data-act="howtoDone" autofocus>' + h(t('ok')) + '</button></div></div>', 'menu');
  }

  /* ---------- map ---------- */
  function renderMap() {
    bgHue = 262; idleLoop(); music('title');
    var dv = save.diff, pr = save.progress;
    var diffs = D.DIFFS.map(function (d) {
      var open = G.diffOpen(save, d.id) || DEV;
      return '<button class="diff d' + d.id + (d.id === dv ? ' on' : '') + '" data-act="diff" data-v="' + d.id + '"' + (open ? '' : ' disabled') + ' title="' + h(open ? tx(d.note) : t(d.id === 4 ? 'diffLocked4' : 'diffLocked5')) + '"><b>Lv.' + d.id + '</b><span>' + h(tx(d.name)) + '</span>' + (open ? '' : '<i>🔒</i>') + '</button>';
    }).join('');
    var cards = D.STAGES.map(function (st) {
      var open = G.stageOpen(save, st.n) || DEV, rec = pr.stages[st.n], sN = rec ? rec.stars[dv - 1] : 0;
      var R = st.rescue ? D.researcher(st.rescue) : null, got = R && pr.researchers.indexOf(R.id) >= 0;
      var who = R ? (got ? '<img class="rs" src="' + R.img + '" alt="' + h(tx(R.name)) + '">' : '<span class="rs q">?</span>') : '<img class="rs crit" src="' + ART.critterURL(D.CRITTERS[(st.n - 1) * 2], 64, !(pr.critters.indexOf(D.CRITTERS[(st.n - 1) * 2].id) >= 0)) + '" alt="">';
      return '<button class="stage' + (open ? '' : ' locked') + (rec && rec.cleared ? ' done' : '') + '" data-act="stage" data-v="' + st.n + '"' + (open ? '' : ' aria-disabled="true"') + ' style="--hue:' + st.hue + '">' +
        '<span class="num">' + st.n + '</span><span class="info"><b>' + h(tx(st.name)) + '</b><small>' + h(tx(st.mech)) + ' · ' + h(t('minutes', { n: st.mins })) + '</small>' +
        '<span class="meta">' + stars(sN) + '<span class="core' + (pr.cores.indexOf(st.n) >= 0 ? ' on' : '') + '" title="' + h(t('tabCores')) + '">◆</span></span></span>' + who +
        (open ? '' : '<span class="lock">🔒</span>') + '</button>';
    }).join('');
    show('map', '<div class="screen map"><header class="topbar"><button class="icon" data-act="title" aria-label="' + h(t('back')) + '">‹</button><h2>' + h(t('mapTitle')) + '</h2><span class="coins">🪙 ' + save.wallet.coins + '</span></header>' +
      '<div class="scroll mapscroll"><div class="diffs" role="group" aria-label="' + h(t('diff')) + '">' + diffs + '</div>' +
      '<div class="tally"><span>' + h(t('tabResearchers')) + ' <b>' + pr.researchers.length + '/8</b></span><span>' + h(t('tabCritters')) + ' <b>' + pr.critters.length + '/20</b></span><span>' + h(t('tabCores')) + ' <b>' + pr.cores.length + '/10</b></span></div>' +
      '<div class="stages">' + cards + '</div></div>' +
      '<nav class="dock"><button class="btn" data-act="codex">' + h(t('codex')) + '</button><button class="btn" data-act="ach">' + h(t('achievements')) + '</button><button class="btn" data-act="howtoMap">' + h(t('howto')) + '</button><button class="btn" data-act="settings">' + h(t('settings')) + '</button></nav></div>', 'menu');
    var list = $app.querySelector('.mapscroll'); if (list) { list.scrollTop = A.mapScroll || 0; fades(list); }
  }

  /* ---------- team & briefing ---------- */
  function renderTeam(n) {
    A.teamStage = n;
    var st = D.STAGES[n - 1], tm = save.team, L = tm.leader, Pn = tm.partner;
    var pair = D.PAIRS[D.pairKey(L, Pn)], m = st.mission, lv = G.heroLevel(save, L), cost = G.levelCost(save, L);
    var coreHas = save.progress.cores.indexOf(n) >= 0;
    var heroCard = function (id, role) {
      var H = hero(id), on = (role === 'leader' ? L : Pn) === id;
      return '<button class="pick' + (on ? ' on' : '') + '" data-act="' + role + '" data-v="' + id + '" aria-pressed="' + on + '">' + petImg(id, 140) +
        '<b>' + h(tx(H.name)) + ' <small>' + h(t('level', { n: G.heroLevel(save, id) })) + '</small></b><span>' + h(H.mbti) + '</span></button>';
    };
    show('team', '<div class="screen page team"><header class="topbar"><button class="icon" data-act="map" aria-label="' + h(t('back')) + '">‹</button><h2>' + h(t('stage', { n: n })) + ' · ' + h(tx(st.name)) + '</h2></header>' +
      '<div class="scroll"><section class="brief"><img class="qimg" src="assets/qroom/qubi.jpg" alt=""><div><small>' + h(t('qubiRadio')) + '</small><p>' + h(tx(D.BRIEF[st.id])) + '</p></div></section>' +
      '<section class="facts"><span>🎯 ' + h(t('mission')) + ': <b>' + h(I.fill(tx(D.MISSIONS[m.k]), m)) + '</b></span><span>' + h(t('rounds', { n: st.rounds.length })) + ' · ' + h(t('minutes', { n: st.mins })) + ' · ' + h(tx(D.DIFFS[save.diff - 1].name)) + '</span>' +
      '<span>' + (coreHas ? '◆ ' + h(t('coreGotAlready')) : '◇ ' + h(t('coreHere'))) + '</span><span class="rule">' + h(t('starsRule')) + '</span></section>' +
      '<h3>' + h(t('leader')) + '</h3><div class="picks">' + G.HERO_IDS.map(function (id) { return heroCard(id, 'leader'); }).join('') + '</div>' +
      '<div class="perk"><b>' + h(tx(hero(L).role)) + '</b> — ' + h(tx(hero(L).perk)) + '<div class="lvl"><span>' + h(t('level', { n: lv })) + ' · ' + h(t('levelNote')) + '</span>' +
      (cost ? '<button class="btn small" data-act="levelUp"' + (G.canLevel(save, L) ? '' : ' disabled') + '>' + h(t('levelUp')) + ' · ' + h(t('needs', { c: cost.coins, s: cost.shards })) + ' (' + (save.wallet.shards[L] || 0) + ')</button>' : '<span class="max">' + h(t('levelMax')) + '</span>') + '</div></div>' +
      '<h3>' + h(t('partner')) + '</h3><div class="picks small">' + G.HERO_IDS.map(function (id) { return heroCard(id, 'partner'); }).join('') + '</div>' +
      '<section class="pairpv"><small>' + h(t('pairPreview')) + ' · ' + h(hero(L).mbti) + ' + ' + h(hero(Pn).mbti) + '</small><b>' + h(tx(pair.title)) + '</b>' +
      '<div class="duo"><div>' + petFace(pair.a.who, 64) + '<q>' + h(tx(pair.a.say)) + '</q></div><div>' + petFace(pair.b.who, 64) + '<q>' + h(tx(pair.b.say)) + '</q></div></div></section></div>' +
      '<div class="dockgo"><span class="coins">🪙 ' + save.wallet.coins + '</span><button class="btn big primary" data-act="go" autofocus>' + h(t('go')) + '</button></div></div>', 'menu');
  }

  /* ---------- run flow ---------- */
  function startRun(n) {
    var tm = save.team;
    A.run = G.newRun({ stage: n, diff: save.diff, leader: tm.leader, partner: tm.partner, seed: (Date.now() ^ (Math.random() * 1e9)) >>> 0, level: G.heroLevel(save, tm.leader) });
    persist();
    renderPuzzle();
  }
  function advance() {
    var r = A.run;
    if (r.phase === 'puzzle' || r.phase === 'brief') renderPuzzle();
    else if (r.phase === 'event') renderEvent();
    else if (r.phase === 'battle') renderBattle();
    else if (r.phase === 'result') renderResult();
  }
  function quitRun() { stopLoop(); A.run = null; A.pz = null; A.bt = null; renderMap(); }

  /* ---------- puzzle screen ---------- */
  var CHEER = { go: ['가자!', 'Let’s go!'], nice: ['좋아!', 'Nice!'], careful: ['조심해!', 'Careful!'], done: ['완료!', 'Done!'] };
  function renderPuzzle() {
    stopLoop();
    var r = A.run, st = D.STAGES[r.stage - 1], round = G.startPuzzle(r, save), cfg = G.puzzleCfg(r, save), diff = D.DIFFS[r.diff - 1];
    bgHue = st.hue; music('puzzle');
    var hints = cfg.hintAlways ? Infinity : diff.id === 1 ? 5 : diff.id === 2 ? 3 : 1;
    A.pz = { round: round, cfg: cfg, path: [], disp: {}, parts: [], t: 0, idle: 0, hints: hints, showHint: null, cursor: 14, ended: false, paused: false, settledAt: 0, floats: [] };
    show('puzzle', '<div class="screen play puzzle">' +
      '<header class="hud"><button class="icon" data-act="pause" aria-label="' + h(t('pause')) + '">Ⅱ</button><div class="ht"><b>' + st.n + ' · ' + h(tx(st.name)) + '</b><small>' + h(t('round', { r: r.round + 1, n: r.rounds })) + ' · ' + h(tx(diff.name)) + '</small></div>' +
      '<div class="moves"><b id="mv">' + round.movesLeft + '</b><small>' + h(t('moves')) + '</small></div></header>' +
      '<div class="energy"><div class="goal"><div class="bar"><i id="gbar"></i></div><span id="gtxt"></span></div><div class="chips" id="chips"></div></div>' +
      '<div class="board-wrap" id="bw"><canvas id="board" tabindex="0" aria-label="' + h(t('dragHelp')) + '"></canvas><div class="combo" id="combo" aria-hidden="true"></div><div class="float" id="float"></div></div>' +
      '<footer class="pzfoot">' + petFace(r.leader, 96) + '<div class="bubble" id="bubble">' + h(tx(hero(r.leader).line)) + '</div>' +
      '<button class="btn hintb" data-act="hint" id="hintb">💡 ' + h(t('hint')) + ' <span id="hn">' + (hints === Infinity ? '∞' : hints) + '</span></button></footer></div>', 'playing');
    AU.voice(r.leader);
    layoutBoard(); updatePzHud(); say(t('dragHelp'));
    var cv = doc.getElementById('board');
    cv.addEventListener('pointerdown', pzDown); cv.addEventListener('pointermove', pzMove);
    cv.addEventListener('pointerup', pzUp); cv.addEventListener('pointercancel', pzCancel); cv.addEventListener('lostpointercapture', pzUp);
    // keep the initial drop-in animation
    var b = round.board;
    b.cells.forEach(function (c, i) { var rr = Math.floor(i / b.cols); A.pz.disp[c.id] = { y: (rr - b.rows - 1) * A.pz.cs - (b.cols - (i % b.cols)) * 6, vy: 0, sc: 1 }; });
    A.last = 0; A.raf = root.requestAnimationFrame(pzFrame);
  }
  function layoutBoard() {
    var pz = A.pz, wrap = doc.getElementById('bw'), cv = doc.getElementById('board'); if (!wrap || !cv) return;
    var b = pz.round.board, w = wrap.clientWidth - 8, hgt = wrap.clientHeight - 8;
    var cs = Math.floor(Math.min(w / b.cols, hgt / b.rows, 76));
    var dpr = Math.min(2, root.devicePixelRatio || 1), oldCs = pz.cs;
    pz.cs = cs; pz.dpr = dpr;
    cv.style.width = cs * b.cols + 'px'; cv.style.height = cs * b.rows + 'px';
    cv.width = cs * b.cols * dpr; cv.height = cs * b.rows * dpr;
    if (oldCs && oldCs !== cs) Object.keys(pz.disp).forEach(function (k) { pz.disp[k].y = pz.disp[k].y / oldCs * cs; });
  }
  function updatePzHud() {
    var pz = A.pz, rd = pz.round, tot = P.total(rd.energy);
    var mv = doc.getElementById('mv'); if (!mv) return;
    mv.textContent = rd.movesLeft;
    mv.parentNode.classList.toggle('low', rd.movesLeft <= 3);
    doc.getElementById('gbar').style.width = Math.min(100, tot / rd.target * 100) + '%';
    doc.getElementById('gbar').classList.toggle('met', tot >= rd.target);
    doc.getElementById('gtxt').textContent = tot + ' / ' + rd.target;
    var n = pz.cfg.colors || D.DIFFS[A.run.diff - 1].colors;
    doc.getElementById('chips').innerHTML = D.COLORS.slice(0, n).map(function (C, i) { return '<span class="chip" style="--c:' + C.hex + '" title="' + h(tx(C.name)) + '"><img src="' + blockIcon('n', i) + '" alt="' + h(tx(C.name)) + '"><b>' + rd.energy[i] + '</b></span>'; }).join('');
    var hn = doc.getElementById('hn'); if (hn) hn.textContent = pz.hints === Infinity ? '∞' : pz.hints;
    var hb = doc.getElementById('hintb'); if (hb) hb.disabled = pz.hints <= 0;
  }
  function bubble(text) { var b = doc.getElementById('bubble'); if (!b) return; b.textContent = text; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  function cellAt(ev, loose) {
    var pz = A.pz, cv = ev.currentTarget || doc.getElementById('board'), rc = cv.getBoundingClientRect(), b = pz.round.board;
    var x = (ev.clientX - rc.left) / pz.cs, y = (ev.clientY - rc.top) / pz.cs, c = Math.floor(x), r = Math.floor(y);
    if (c < 0 || r < 0 || c >= b.cols || r >= b.rows) return -1;
    if (!loose) { var dx = x - c - 0.5, dy = y - r - 0.5; if (dx * dx + dy * dy > 0.42 * 0.42) return -1; } // forgiving centres so diagonals are easy
    return r * b.cols + c;
  }
  function settled() { var pz = A.pz, b = pz.round.board; for (var i = 0; i < b.cells.length; i++) { var d = pz.disp[b.cells[i].id]; if (d && Math.abs(d.y - Math.floor(i / b.cols) * pz.cs) > 0.5) return false; } return true; }
  function pzDown(ev) {
    var pz = A.pz; if (!pz || pz.drag || pz.ended || pz.paused || !settled() || pz.round.movesLeft <= 0) return; // one finger draws a chain; others are ignored
    AU.unlock();
    var i = cellAt(ev, true); if (i < 0 || !P.mask(pz.round.board, pz.round.board.cells[i])) return;
    ev.preventDefault(); try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (e) { }
    pz.path = [i]; pz.drag = true; pz.pid = ev.pointerId; pz.idle = 0; pz.showHint = null; sfx('tick', 0);
  }
  function pzMove(ev) {
    var pz = A.pz; if (!pz || !pz.drag || ev.pointerId !== pz.pid) return;
    var i = cellAt(ev, false); if (i < 0) return;
    extendTo(i);
  }
  function extendTo(i) {
    var pz = A.pz, p = pz.path, b = pz.round.board;
    if (p[p.length - 1] === i) return;
    if (p.length >= 2 && p[p.length - 2] === i) { p.pop(); sfx('tick', p.length - 1); return; }
    if (P.canExtend(b, p, i)) { p.push(i); sfx('tick', p.length - 1); vibe(6); }
  }
  function pzUp(ev) { var pz = A.pz; if (!pz || !pz.drag || (ev && ev.pointerId !== pz.pid)) return; pz.drag = false; commit(); }
  function pzCancel(ev) { var pz = A.pz; if (!pz || (ev && pz.drag && ev.pointerId !== pz.pid)) return; pz.drag = false; pz.path = []; }
  function commit() {
    var pz = A.pz, p = pz.path; pz.path = [];
    if (p.length < 3) { if (p.length > 1) sfx('bad'); return; }
    var b = pz.round.board, cs = pz.cs;
    var before = p.map(function (i) { return { i: i, cell: b.cells[i] }; });
    var res = P.play(pz.round, p, pz.t);
    if (!res) { sfx('bad'); return; }
    pz.idle = 0;
    // particles where blocks were
    res.cleared.forEach(function (c) {
      var x = (c.i % b.cols + 0.5) * cs, y = (Math.floor(c.i / b.cols) + 0.5) * cs, col = c.c >= 0 ? D.COLORS[c.c].hex : '#E9DCFF';
      var n = rm() ? 3 : 8;
      for (var k = 0; k < n; k++) { var a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 160; pz.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, life: 0.6, max: 0.6, col: col, r: 2 + Math.random() * 3 }); }
      if (c.src === 'ent') pz.parts.push({ x: x, y: y, vx: 0, vy: 0, life: 0.5, max: 0.5, col: '#FFF08A', r: cs * 0.45, ring: true });
    });
    // new blocks drop in from above
    var perCol = {};
    res.refilled.forEach(function (i) { var c = i % b.cols; perCol[c] = (perCol[c] || 0) + 1; });
    res.refilled.forEach(function (i) { var c = i % b.cols, r = Math.floor(i / b.cols); pz.disp[b.cells[i].id] = { y: (r - perCol[c]) * cs - 10, vy: 0, sc: 1 }; });
    if (res.spawnObs >= 0) pz.disp[b.cells[res.spawnObs] ? b.cells[res.spawnObs].id : 0] = pz.disp[b.cells[res.spawnObs].id] || { y: Math.floor(res.spawnObs / b.cols) * cs, vy: 0, sc: 0.2 };
    // sound, words, combo
    sfx('pop', res.len, res.combo); vibe(12);
    var gained = res.gain.reduce(function (a, x) { return a + x; }, 0);
    floatText('+' + gained, (p[p.length - 1] % b.cols + 0.5) * cs, (Math.floor(p[p.length - 1] / b.cols)) * cs, D.COLORS[res.color].hex);
    if (res.combo >= 2) { var cb = doc.getElementById('combo'); cb.textContent = t('comboX', { n: res.combo }); cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); sfx('combo', res.combo); if (res.combo % 5 === 0) { bubble(tx(CHEER.nice)); AU.voice(A.run.leader); } }
    if (res.combo === 5 || res.combo === 10 || res.combo === 15) say(t('comboX', { n: res.combo }));
    if (res.spawnObs >= 0) { sfx('special'); floatBanner(t('obsMade')); }
    if (res.ent) { sfx('special'); floatBanner(t('entChain')); }
    if (res.core) { sfx('core'); floatBanner(t('coreGot')); bubble(tx(CHEER.done)); say(t('coreGot')); }
    if (res.shuffled) toast(t('shuffled'));
    updatePzHud();
    if (pz.round.movesLeft <= 0) { pz.ended = true; pz.endAt = pz.t + 0.9; }
    void before;
  }
  function floatText(text, x, y, col) { A.pz.floats.push({ text: text, x: x, y: y, life: 1, col: col }); }
  function floatBanner(text) { var f = doc.getElementById('float'); if (!f) return; f.textContent = text; f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop'); }

  function pzFrame(ms) {
    var pz = A.pz; if (!pz || A.screen !== 'puzzle') return;
    var dt = A.last ? Math.min(0.05, (ms - A.last) / 1000) : 0; A.last = ms;
    if (!pz.paused) { pz.t += dt; pz.idle += dt; }
    var cv = doc.getElementById('board'); if (!cv) return;
    var ctx = cv.getContext('2d'), b = pz.round.board, cs = pz.cs, time = ms / 1000;
    ctx.setTransform(pz.dpr, 0, 0, pz.dpr, 0, 0);
    ctx.clearRect(0, 0, cs * b.cols, cs * b.rows);
    // grid wells
    ctx.fillStyle = 'rgba(255,255,255,.04)';
    for (var i = 0; i < b.cells.length; i++) { ART.rr(ctx, (i % b.cols) * cs + 3, Math.floor(i / b.cols) * cs + 3, cs - 6, cs - 6, cs * 0.22); ctx.fill(); }
    // auto hint after idling (easy levels) — shows the best chain
    var diff = D.DIFFS[A.run.diff - 1];
    if (!pz.drag && !pz.ended && pz.cfg.autoHint && pz.idle > pz.cfg.autoHint && !pz.showHint && settled()) pz.showHint = P.best(b, 5000);
    var p = pz.path, pm = p.length ? pathMaskOf(b, p) : 0;
    for (i = 0; i < b.cells.length; i++) {
      var c = b.cells[i]; if (!c) continue;
      var d = pz.disp[c.id] || (pz.disp[c.id] = { y: Math.floor(i / b.cols) * cs, vy: 0, sc: 1 });
      var ty = Math.floor(i / b.cols) * cs;
      if (d.y < ty) { d.vy += 3200 * dt; d.y = Math.min(ty, d.y + d.vy * dt); } else { d.y = ty; d.vy = 0; }
      if (d.sc < 1) d.sc = Math.min(1, d.sc + dt * 4);
      var sel = p.indexOf(i) >= 0, dim = p.length && !sel && !(P.mask(b, c) & pm);
      var x = (i % b.cols) * cs, y = d.y;
      if (d.y < -cs) continue;
      if (d.sc !== 1 || sel) {
        var sc = sel ? 1.08 : d.sc; ctx.save(); ctx.translate(x + cs / 2, y + cs / 2); ctx.scale(sc, sc); ctx.translate(-x - cs / 2, -y - cs / 2);
        ART.drawBlock(ctx, c, x, y, cs, time, { sel: sel, dim: dim }); ctx.restore();
      } else ART.drawBlock(ctx, c, x, y, cs, time, { dim: dim });
    }
    // the chain line
    if (p.length) {
      var col = D.COLORS[Math.max(0, P.chainColor(b, p.length >= 1 ? p : [p[0]]))] || D.COLORS[0];
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = p.length >= 3 ? '#FFFFFF' : 'rgba(255,255,255,.6)'; ctx.shadowColor = col.hex; ctx.shadowBlur = 16; ctx.lineWidth = cs * 0.14;
      ctx.beginPath(); p.forEach(function (j, k) { var px = (j % b.cols + 0.5) * cs, py = (Math.floor(j / b.cols) + 0.5) * cs; if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }); ctx.stroke();
      ctx.shadowBlur = 0; var last = p[p.length - 1];
      ctx.fillStyle = 'rgba(20,8,50,.85)'; ART.rr(ctx, (last % b.cols + 0.55) * cs, Math.floor(last / b.cols) * cs - cs * 0.15, cs * 0.6, cs * 0.36, cs * 0.18); ctx.fill();
      ctx.fillStyle = p.length >= 3 ? '#fff' : '#bbb'; ctx.font = '800 ' + Math.round(cs * 0.24) + 'px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.length, (last % b.cols + 0.85) * cs, Math.floor(last / b.cols) * cs + cs * 0.03);
      ctx.restore();
    }
    // keyboard cursor
    if (pz.kbd) { var cx = (pz.cursor % b.cols) * cs, cy = Math.floor(pz.cursor / b.cols) * cs; ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 3; ctx.setLineDash([5, 4]); ART.rr(ctx, cx + 2, cy + 2, cs - 4, cs - 4, cs * 0.24); ctx.stroke(); ctx.setLineDash([]); }
    // hint
    if (pz.showHint && !p.length) {
      ctx.save(); ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time * 6); ctx.strokeStyle = '#FFF6B0'; ctx.lineWidth = cs * 0.1; ctx.lineCap = 'round'; ctx.setLineDash([cs * 0.12, cs * 0.14]);
      ctx.beginPath(); pz.showHint.forEach(function (j, k) { var px = (j % b.cols + 0.5) * cs, py = (Math.floor(j / b.cols) + 0.5) * cs; if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }); ctx.stroke(); ctx.restore();
    }
    // particles and floating numbers
    pz.parts = pz.parts.filter(function (q) {
      q.life -= dt; if (q.life <= 0) return false;
      ctx.globalAlpha = q.life / q.max;
      if (q.ring) { ctx.strokeStyle = q.col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (1.6 - q.life / q.max), 0, Math.PI * 2); ctx.stroke(); }
      else { q.vy += 400 * dt; q.x += q.vx * dt; q.y += q.vy * dt; ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill(); }
      return true;
    });
    pz.floats = pz.floats.filter(function (f) {
      f.life -= dt; if (f.life <= 0) return false;
      ctx.globalAlpha = Math.min(1, f.life * 2); ctx.fillStyle = '#fff'; ctx.strokeStyle = f.col; ctx.lineWidth = 4; ctx.font = '900 ' + Math.round(cs * 0.36) + 'px system-ui'; ctx.textAlign = 'center';
      var yy = f.y - (1 - f.life) * cs * 0.8; ctx.strokeText(f.text, f.x, yy); ctx.fillText(f.text, f.x, yy); return true;
    });
    ctx.globalAlpha = 1;
    void diff;
    if (pz.ended && pz.t >= pz.endAt && settled() && !pz.summary) { pz.summary = true; puzzleSummary(); }
    A.raf = root.requestAnimationFrame(pzFrame);
  }
  function pathMaskOf(b, p) { var m = 31; p.forEach(function (i) { m &= P.mask(b, b.cells[i]); }); return m; }

  function useHint() {
    var pz = A.pz; if (!pz || pz.hints <= 0 || pz.ended) return;
    var best = P.best(pz.round.board, 8000); if (!best) return;
    pz.showHint = best; pz.idle = 0;
    if (pz.hints !== Infinity) pz.hints--;
    bubble(A.run.leader === 'tabi' ? (I.lang === 'en' ? 'Data says: this one.' : '데이터상 여기야.') : tx(CHEER.go));
    updatePzHud();
  }
  function puzzleSummary() {
    var r = A.run, rd = A.pz.round, tot = P.total(rd.energy), met = tot >= rd.target, buff = P.comboBuff(rd.maxCombo);
    sfx(met ? 'win' : 'click'); bubble(tx(met ? CHEER.done : CHEER.go));
    modal('<h2>' + h(t('puzzleDone')) + '</h2><div class="sum-e"><b>' + tot + '</b> / ' + rd.target + '</div>' +
      '<div class="chips big">' + rd.energy.slice(0, A.pz.cfg.colors).map(function (e, i) { return '<span class="chip" style="--c:' + D.COLORS[i].hex + '"><img src="' + blockIcon('n', i) + '" alt="' + h(tx(D.COLORS[i].name)) + '"><b>' + e + '</b></span>'; }).join('') + '</div>' +
      '<p class="' + (met ? 'good' : '') + '">' + h(met ? t('goalMet') : t('goalMiss')) + '</p>' +
      '<p>' + h(buff ? t('comboBuff', { n: rd.maxCombo, p: Math.round(buff * 100) }) : t('comboNone', { n: rd.maxCombo })) + '</p>' +
      (rd.stats.core ? '<p class="good">◆ ' + h(t('coreGot')) + '</p>' : '') +
      '<button class="btn big primary" data-m="go">' + h(t('toBattle')) + '</button>', 'summary');
    $modal.querySelector('[data-m=go]').onclick = function () { closeModal(); G.finishPuzzle(r); stopLoop(); advance(); };
  }

  /* ---------- events ---------- */
  function renderEvent() {
    stopLoop(); idleLoop();
    var r = A.run, ev = G.eventFor(r);
    if (!ev) { r.phase = 'battle'; return renderBattle(); }
    var body = '';
    if (ev.kind === 'pair') {
      var p = ev.data; G.notePair(r, save); persist();
      body = '<div class="evhead"><small>' + h(t('eventTitle')) + ' · ' + h(hero(r.leader).mbti) + ' + ' + h(hero(r.partner).mbti) + '</small><h2>' + h(tx(p.title)) + '</h2></div>' +
        '<div class="talk"><div class="tl">' + petImg(p.a.who, 150) + '<q>' + h(tx(p.a.say)) + '</q></div><div class="tl r">' + petImg(p.b.who, 150) + '<q>' + h(tx(p.b.say)) + '</q></div></div>' +
        '<div class="opts">' + p.opts.map(function (o, i) { return '<button class="btn opt" data-act="fx" data-v="' + i + '">' + h(tx(o.label)) + '</button>'; }).join('') + '</div>';
      AU.voice(p.a.who); setTimeout(function () { AU.voice(p.b.who); }, 500);
    } else if (ev.kind === 'branch') {
      body = '<div class="evhead"><small>' + h(t('branchNote')) + '</small><h2>' + h(tx(ev.data.title)) + '</h2></div>' +
        '<div class="paths">' + ev.data.opts.map(function (o, i) { return '<button class="path p' + i + '" data-act="fx" data-v="' + i + '"><span class="pi">' + (i ? '✦' : '✿') + '</span>' + h(tx(o.label)) + '</button>'; }).join('') + '</div>';
    } else {
      body = '<div class="evhead"><small>' + h(t('cardsNote')) + '</small><h2>' + h(t('cardsTitle')) + '</h2></div><div class="cards">' +
        ev.cards.map(function (c, i) { return '<button class="card" data-act="card" data-v="' + i + '" aria-label="' + (i + 1) + '"><span class="back"><span class="qc"></span>?</span><span class="front">' + h(tx(c.label)) + '</span></button>'; }).join('') + '</div><div class="row"><button class="btn primary big hidden" data-act="toBattle" id="cardgo">' + h(t('toBattle')) + '</button></div>';
    }
    A.event = ev;
    show('event', '<div class="screen event">' + body + '</div>', 'menu');
  }
  function fxNote(fx) { return (fx.moves || fx.comboWin || fx.supBoost) ? ' ' + t('nextPuzzle') : ''; }
  function pickFx(i) {
    var r = A.run, ev = A.event, o = ev.kind === 'pair' ? ev.data.opts[i] : ev.data.opts[i];
    G.applyFx(r, o.fx); sfx('click'); toast(tx(o.label) + fxNote(o.fx)); renderBattle();
  }
  function pickCard(i) {
    var r = A.run, ev = A.event; if (ev.picked != null) return;
    ev.picked = i; sfx('flip');
    var cards = $app.querySelectorAll('.card');
    cards[i].classList.add('flip', 'chosen');
    setTimeout(function () { for (var k = 0; k < cards.length; k++) if (k !== i) cards[k].classList.add('flip', 'other'); }, 650);
    G.applyFx(r, ev.cards[i].fx);
    say(tx(ev.cards[i].label));
    doc.getElementById('cardgo').classList.remove('hidden');
  }

  /* ---------- battle screen ---------- */
  function renderBattle() {
    stopLoop();
    var r = A.run, st = D.STAGES[r.stage - 1], cfg = G.battleCfg(r, save), s = SH.create(cfg);
    bgHue = st.hue; music(G.isBossRound(r) ? 'battle' : 'battle');
    A.bt = { s: s, parts: [], keys: {}, skill: null, drag: null, acc: 0, shake: 0, banner: null, endT: 0, paused: false, lastHp: s.player.hp, bossName: '' };
    show('battle', '<div class="screen play battle">' +
      '<header class="hud"><button class="icon" data-act="pause" aria-label="' + h(t('pause')) + '">Ⅱ</button><div class="hearts" id="hearts" aria-label="HP"></div><div class="ht"><b>' + st.n + ' · ' + h(tx(st.name)) + '</b><small id="wv"></small></div></header>' +
      '<div class="field" id="fieldwrap"><canvas id="field"></canvas><div class="bossbar hidden" id="bossbar"><span id="bossname"></span><div class="bar"><i id="bossfill"></i></div></div><div class="banner" id="banner" aria-hidden="true"></div></div>' +
      '<footer class="skills"><div class="gauge"><div class="bar"><i id="gfill"></i></div><span id="gtext"></span></div>' +
      '<div class="echips" id="echips"></div>' +
      '<div class="sk">' + ['charge', 'spread', 'shield'].map(function (k, i) { return '<button class="skill s-' + k + (hero(r.leader).sig === k ? ' sig' : '') + '" data-skill="' + k + '"><b>' + h(t(k)) + '</b><small>' + SH.cost(s, k) + '</small><kbd>' + (i + 1) + '</kbd></button>'; }).join('') + '</div></footer></div>', 'playing');
    layoutField(); updateBtHud(true);
    showBanner(t('battleHelp'), 2.4, 'small');
    var fw = doc.getElementById('fieldwrap');
    fw.addEventListener('pointerdown', btDown); fw.addEventListener('pointermove', btMove); fw.addEventListener('pointerup', btUp); fw.addEventListener('pointercancel', btUp);
    Array.prototype.forEach.call($app.querySelectorAll('[data-skill]'), function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); A.bt.skill = b.getAttribute('data-skill'); AU.unlock(); }); b.addEventListener('click', function (e) { if (e.detail === 0) A.bt.skill = b.getAttribute('data-skill'); }); });
    AU.voice(r.leader);
    A.last = 0; A.raf = root.requestAnimationFrame(btFrame);
  }
  function layoutField() {
    var bt = A.bt, wrap = doc.getElementById('fieldwrap'), cv = doc.getElementById('field'); if (!wrap || !cv) return;
    var w = wrap.clientWidth, hh = wrap.clientHeight, sc = Math.min(w / SH.W, hh / SH.H), dpr = Math.min(2, root.devicePixelRatio || 1);
    bt.sc = sc; bt.dpr = dpr;
    cv.style.width = SH.W * sc + 'px'; cv.style.height = SH.H * sc + 'px';
    cv.width = Math.round(SH.W * sc * dpr); cv.height = Math.round(SH.H * sc * dpr);
  }
  function btDown(ev) {
    var bt = A.bt; if (!bt || bt.paused || bt.drag) return; AU.unlock(); // the first finger steers; a second one (e.g. a thumb on a skill) does not
    ev.preventDefault(); try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (e) { }
    bt.drag = { id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, px: bt.s.player.x, py: bt.s.player.y };
  }
  function btMove(ev) {
    var bt = A.bt; if (!bt || !bt.drag || ev.pointerId !== bt.drag.id) return;
    bt.drag.tx = bt.drag.px + (ev.clientX - bt.drag.sx) / bt.sc * 1.15;
    bt.drag.ty = bt.drag.py + (ev.clientY - bt.drag.sy) / bt.sc * 1.15;
  }
  function btUp(ev) { if (A.bt && A.bt.drag && (!ev || ev.pointerId === A.bt.drag.id)) A.bt.drag = null; }
  function input() {
    var bt = A.bt, k = bt.keys, o = {};
    var dx = (k.ArrowRight || k.d || k.D ? 1 : 0) - (k.ArrowLeft || k.a || k.A ? 1 : 0), dy = (k.ArrowDown || k.s || k.S ? 1 : 0) - (k.ArrowUp || k.w || k.W ? 1 : 0);
    if (dx || dy) { o.dx = dx; o.dy = dy; }
    else if (bt.drag && bt.drag.tx != null) { o.tx = bt.drag.tx; o.ty = bt.drag.ty; }
    if (bt.skill) { o.skill = bt.skill; bt.skill = null; }
    return o;
  }
  function showBanner(text, secs, cls) { var b = doc.getElementById('banner'); if (!b) return; b.className = 'banner show ' + (cls || ''); b.textContent = text; clearTimeout(showBanner.tm); showBanner.tm = setTimeout(function () { b.className = 'banner'; }, (secs || 1.6) * 1000); }
  function updateBtHud(force) {
    var bt = A.bt, s = bt.s, p = s.player;
    var hs = doc.getElementById('hearts'); if (!hs) return;
    if (force || bt.lastHp !== p.hp || bt.lastMax !== p.maxHp) {
      var out = ''; for (var i = 0; i < p.maxHp; i++) out += '<span class="hp' + (i < p.hp ? ' on' : '') + '">♥</span>';
      hs.innerHTML = out; hs.setAttribute('aria-label', 'HP ' + p.hp + '/' + p.maxHp); bt.lastHp = p.hp; bt.lastMax = p.maxHp;
    }
    doc.getElementById('wv').textContent = t('wave', { n: Math.min(s.wave + 1, s.waves.length), m: s.waves.length });
    doc.getElementById('gfill').style.width = s.gauge + '%';
    doc.getElementById('gtext').textContent = Math.floor(s.gauge);
    Array.prototype.forEach.call($app.querySelectorAll('[data-skill]'), function (b) { var k = b.getAttribute('data-skill'); b.classList.toggle('ready', s.gauge >= SH.cost(s, k)); });
    var ec = doc.getElementById('echips'), sig = s.energy.map(Math.floor).join();
    if (force || bt.eSig !== sig) { bt.eSig = sig; ec.innerHTML = D.COLORS.slice(0, s.diff.colors).map(function (C, i) { return '<span class="chip mini" style="--c:' + C.hex + '"><img src="' + blockIcon('n', i) + '" alt="' + h(tx(C.name)) + '"><b>' + Math.floor(s.energy[i]) + '</b></span>'; }).join(''); }
    var bb = doc.getElementById('bossbar');
    if (s.bossLive) {
      var hp = 0, mx = 0; s.foes.forEach(function (f) { if (f.kind === 'boss') { hp += Math.max(0, f.hp); mx += f.max; } });
      bb.classList.remove('hidden'); doc.getElementById('bossfill').style.width = (mx ? hp / mx * 100 : 0) + '%'; doc.getElementById('bossname').textContent = bt.bossName;
    } else bb.classList.add('hidden');
  }
  function burst(x, y, col, n, sp, life) { var bt = A.bt; n = rm() ? Math.ceil(n / 3) : n; for (var k = 0; k < n; k++) { var a = Math.random() * Math.PI * 2, v = (sp || 120) * (0.4 + Math.random()); bt.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life || 0.5, max: life || 0.5, col: col, r: 1.5 + Math.random() * 2.5 }); } }
  function handleEvents() {
    var bt = A.bt, s = bt.s, r = A.run;
    s.ev.forEach(function (e) {
      if (e.t === 'kill') { burst(e.x, e.y, e.c >= 0 ? D.COLORS[e.c].hex : '#fff', e.big ? 60 : 14, e.big ? 260 : 140, e.big ? 1.2 : 0.5); sfx('kill', e.big); if (e.big) { bt.shake = 0.6; vibe(120); } }
      else if (e.t === 'hit') { if (Math.random() < 0.3) burst(e.x, e.y, e.c >= 0 ? D.COLORS[e.c].hex : '#fff', 2, 80, 0.25); sfx('hit'); }
      else if (e.t === 'hurt') { sfx('hurt'); vibe(60); bt.shake = 0.35; burst(s.player.x, s.player.y, '#FF6B8B', 16, 160, 0.5); if (s.player.hp === 1) say(tx(CHEER.careful)); }
      else if (e.t === 'block') { sfx('block'); bt.floatT = { text: t('shieldBlock'), life: 0.8 }; }
      else if (e.t === 'skill') { sfx(e.k); if (e.k === 'charge') bt.shake = 0.15; }
      else if (e.t === 'wave') { if (e.n > 1) showBanner(t('wave', { n: e.n, m: e.of }), 1.1); say(t('wave', { n: e.n, m: e.of })); }
      else if (e.t === 'boss') { var B = D.BOSSES[e.id]; bt.bossName = tx(B.name); showBanner(t('bossIncoming', { name: tx(B.name) }), 2.4, 'warn'); sfx('warn'); music('boss'); say(t('bossIncoming', { name: tx(B.name) })); }
      else if (e.t === 'phase') { if (e.n > 1) { showBanner(t('phase'), 1.4, 'warn'); sfx('phase'); } }
      else if (e.t === 'ghost') { showBanner(t('ghostHint'), 3, 'small'); }
      else if (e.t === 'observe') { showBanner(t('observe'), 1.6); sfx('core'); burst(e.x, e.y, '#E9DCFF', 30, 200, 0.9); }
      else if (e.t === 'swap') { showBanner(t('swap'), 0.9, 'small'); }
      else if (e.t === 'laser') sfx('laser');
      else if (e.t === 'bossDown') { showBanner(t('clearBattle'), 2); sfx('win'); }
      else if (e.t === 'clear') { bt.endT = 1.4; showBanner(t('clearBattle'), 1.4); sfx('win'); AU.voice(r.leader); }
      else if (e.t === 'down') { bt.endT = 1.2; showBanner(t('down'), 1.2, 'warn'); sfx('lose'); }
    });
    s.ev.length = 0;
  }
  function btFrame(ms) {
    var bt = A.bt; if (!bt || A.screen !== 'battle') return;
    var dt = A.last ? Math.min(0.1, (ms - A.last) / 1000) : 0; A.last = ms;
    var s = bt.s, time = ms / 1000;
    if (!bt.paused) {
      if (!s.done) {
        bt.acc += dt;
        var steps = 0;
        while (bt.acc >= SH.DT && steps < 6) { SH.step(s, input()); bt.acc -= SH.DT; steps++; if (s.done) break; }
        if (s.pb.length && Math.random() < 0.3) sfx('shot');
      } else if (bt.endT > 0) { bt.endT -= dt; if (bt.endT <= 0) return battleOver(); }
      handleEvents();
      if (bt.shake > 0) bt.shake -= dt;
    }
    drawField(time, dt);
    updateBtHud(false);
    A.raf = root.requestAnimationFrame(btFrame);
  }
  var BULLET = ['#FF6FB5', '#41D7FF', '#FFC93D', '#A97BFF', '#4FEFA0'];
  function drawField(time, dt) {
    var bt = A.bt, s = bt.s, cv = doc.getElementById('field'); if (!cv) return;
    var ctx = cv.getContext('2d'), sc = bt.sc * bt.dpr, st = D.STAGES[A.run.stage - 1];
    ctx.setTransform(sc, 0, 0, sc, 0, 0);
    if (bt.shake > 0 && !rm()) ctx.translate((Math.random() - 0.5) * 8 * bt.shake, (Math.random() - 0.5) * 8 * bt.shake);
    ART.background(ctx, SH.W, SH.H, st.hue, s.t, s.tunnel ? 140 : 40, rm());
    if (s.tunnel && !rm()) { ctx.strokeStyle = 'rgba(255,120,230,.25)'; ctx.lineWidth = 2; for (var k = 0; k < 8; k++) { var yy = (s.t * 260 + k * 80) % (SH.H + 80) - 40; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(18, yy + 30); ctx.moveTo(SH.W, yy); ctx.lineTo(SH.W - 18, yy + 30); ctx.stroke(); } }
    // lasers
    s.lasers.forEach(function (L) {
      if (L.warn > 0) { ctx.strokeStyle = 'rgba(255,70,120,' + (0.4 + 0.4 * Math.sin(time * 30)) + ')'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]); ctx.strokeRect(L.x - L.w / 2, 0, L.w, SH.H); ctx.setLineDash([]); }
      else { var g = ctx.createLinearGradient(L.x - L.w / 2, 0, L.x + L.w / 2, 0); g.addColorStop(0, 'rgba(255,60,160,0)'); g.addColorStop(0.5, 'rgba(255,240,255,.95)'); g.addColorStop(1, 'rgba(255,60,160,0)'); ctx.fillStyle = g; ctx.fillRect(L.x - L.w / 2, 0, L.w, SH.H); }
    });
    // entangled twins: a shimmering link between the pair
    var tw = s.foes.filter(function (f) { return f.kind === 'boss' && f.twin; });
    if (tw.length === 2) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,240,140,.7)'; ctx.lineWidth = 2; ctx.shadowColor = '#FFF08A'; ctx.shadowBlur = 10; ctx.beginPath();
      for (var q = 0; q <= 20; q++) { var u = q / 20, lx = tw[0].x + (tw[1].x - tw[0].x) * u, ly = tw[0].y + (tw[1].y - tw[0].y) * u + Math.sin(u * 12 + s.t * 8) * 6; if (q) ctx.lineTo(lx, ly); else ctx.moveTo(lx, ly); }
      ctx.stroke(); ctx.restore();
    }
    s.foes.forEach(function (f) {
      if (f.kind === 'wall') ART.wall(ctx, f, SH.W, s.t);
      else if (f.kind === 'boss') ART.boss(ctx, f, s.t, false);
      else if (f.kind === 'ghost') { var o = null; s.foes.forEach(function (x) { if (x.id === f.of) o = x; }); ART.boss(ctx, { x: f.x, y: f.y, r: f.r, color: f.color, boss: o ? o.boss : 'cat', state: 'fight', hitFlash: 0 }, s.t, true); }
      else ART.enemy(ctx, f, s.t);
    });
    // player shots
    s.pb.forEach(function (b) {
      var col = b.color >= 0 ? BULLET[b.color] : b.color === -2 ? BULLET[hero(A.run.partner).color] : b.color === -3 ? '#E9DCFF' : b.color === -4 ? '#FFE27A' : '#FFFFFF';
      ctx.shadowColor = col; ctx.shadowBlur = b.kind === 'charge' ? 24 : 8; ctx.fillStyle = col;
      if (b.kind === 'charge') { ART.circle(ctx, b.x, b.y, b.r, col); ART.circle(ctx, b.x, b.y, b.r * 0.55, '#FFFFFF'); }
      else if (b.kind === 'shot') { ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r * (b.color >= 0 ? 1.3 : 1), b.r * 2.2, Math.atan2(b.vy, b.vx) + Math.PI / 2, 0, Math.PI * 2); ctx.fill(); }
      else ART.circle(ctx, b.x, b.y, b.r, col);
    });
    ctx.shadowBlur = 0;
    // enemy shots: bright rim, dark centre, so they read on any background
    s.eb.forEach(function (b) { ctx.shadowColor = '#FF3D9A'; ctx.shadowBlur = 8; ART.circle(ctx, b.x, b.y, b.r + 1.5, '#FF5FB0'); ctx.shadowBlur = 0; ART.circle(ctx, b.x, b.y, b.r - 1.2, '#2A0B3A'); });
    // player + partner
    var p = s.player;
    if (!(p.inv > 0 && Math.floor(time * 16) % 2) || s.done) {
      var img = ART.petImage(A.run.leader, 96, { body: true, mood: s.done && !s.won ? 'hurt' : 'happy' });
      ctx.drawImage(img, p.x - 26, p.y - 35, 52, 52); // the glowing harness badge sits on the hitbox
    }
    if (s.partner) { var pi = ART.petImage(s.partner, 64), bob = Math.sin(time * 4) * 3; ctx.drawImage(pi, p.x - 30 - 15, p.y - 15 + bob, 30, 30); }
    if (p.shield > 0) { ctx.strokeStyle = 'rgba(140,230,255,' + (0.5 + 0.3 * Math.sin(time * 8)) + ')'; ctx.lineWidth = 3; ctx.shadowColor = '#8CE6FF'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(p.x, p.y - 8, 32, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0; }
    ART.circle(ctx, p.x, p.y, 2.5, 'rgba(255,255,255,.95)'); // the hitbox centre
    if (bt.floatT) { bt.floatT.life -= dt; ctx.globalAlpha = Math.max(0, bt.floatT.life); ctx.fillStyle = '#fff'; ctx.font = '800 14px system-ui'; ctx.textAlign = 'center'; ctx.fillText(bt.floatT.text, p.x, p.y - 40 - (0.8 - bt.floatT.life) * 30); ctx.globalAlpha = 1; if (bt.floatT.life <= 0) bt.floatT = null; }
    // particles
    bt.parts = bt.parts.filter(function (q) { q.life -= dt; if (q.life <= 0) return false; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.96; q.vy *= 0.96; ctx.globalAlpha = q.life / q.max; ART.circle(ctx, q.x, q.y, q.r, q.col); return true; });
    ctx.globalAlpha = 1;
  }
  function battleOver() {
    stopLoop();
    var r = A.run, s = A.bt.s, phase = G.finishBattle(r, s);
    if (phase === 'retry') {
      modal('<h2>' + h(t('retryTitle')) + '</h2>' + petImg(r.leader, 140) + '<p>' + h(t('retryBody')) + '</p><div class="row"><button class="btn" data-m="map">' + h(t('giveUp')) + '</button><button class="btn primary big" data-m="retry">' + h(t('retry')) + '</button></div>', 'summary');
      $modal.querySelector('[data-m=retry]').onclick = function () { closeModal(); G.retry(r); renderBattle(); };
      $modal.querySelector('[data-m=map]').onclick = function () { closeModal(); quitRun(); };
      return;
    }
    advance();
  }

  /* ---------- result ---------- */
  function renderResult() {
    stopLoop(); idleLoop(); music('result');
    var r = A.run, st = D.STAGES[r.stage - 1], firstTen = r.stage === 10 && !G.cleared(save, 10), had4 = G.diffOpen(save, 4), had5 = G.diffOpen(save, 5);
    var out = G.finish(r, save); persist();
    var R = out.newRescue ? D.researcher(out.newRescue) : null;
    var m = st.mission;
    var rescue = R ? '<section class="rescue"><div class="shatter"><span></span><span></span><span></span><span></span></div><img class="qimg big" src="' + R.img + '" alt=""><h3>' + h(t('rescued', { name: tx(R.name) })) + '</h3><small>' + h(tx(R.role)) + '</small><q>' + h(tx(R.line)) + '</q><p class="perk">' + h(t('perk')) + ': ' + h(tx(R.perk)) + '</p></section>' : '';
    var crit = out.critters.length ? '<section class="crits"><h4>' + h(t('newCritters')) + '</h4><div>' + out.critters.map(function (id) { var c = D.CRITTERS.filter(function (x) { return x.id === id; })[0]; return '<figure><img src="' + ART.critterURL(c, 96) + '" alt=""><figcaption>' + h(tx(c.name)) + '<small>' + h(tx(c.kind)) + '</small></figcaption></figure>'; }).join('') + '</div></section>' : '';
    var pair = out.secret ? D.PAIRS[out.secret] : null;
    var secret = pair ? '<section class="secret"><h4>' + h(t('secretTitle')) + '</h4><p>' + h(tx(pair.secret.say)) + '</p></section>' : '';
    var labels = [t('starClear'), I.fill(tx(D.MISSIONS[m.k]), m), t('starClean')];
    show('result', '<div class="screen page result"><div class="scroll"><h2 class="clear">' + h(t('stageClear')) + '</h2><p class="stname">' + st.n + ' · ' + h(tx(st.name)) + ' · ' + h(tx(D.DIFFS[r.diff - 1].name)) + '</p>' +
      '<div class="bigstars">' + out.stars.list.map(function (on, i) { return '<div class="bs' + (on ? ' on' : '') + '" style="animation-delay:' + (0.3 + i * 0.35) + 's"><span>★</span><small>' + h(labels[i]) + '</small></div>'; }).join('') + '</div>' +
      (out.best ? '<p class="newbest">' + h(t('newBest')) + '</p>' : '') + rescue + crit + secret +
      '<section class="rewards"><h4>' + h(t('reward')) + '</h4><div><span>🪙 +' + out.coins + '</span>' + Object.keys(out.shards).map(function (id) { return '<span>' + petFace(id, 40) + ' ' + h(t('shards')) + ' +' + out.shards[id] + '</span>'; }).join('') + (out.core ? '<span class="core on">◆ ' + h(t('coreNew')) + '</span>' : '') + '<span>' + h(t('hpLeft', { n: r.hp, m: r.maxHp })) + '</span></div></section></div>' +
      '<div class="row">' + (firstTen ? '<button class="btn big primary" data-act="ending" autofocus>' + h(t('endingTitle')) + '</button>' :
        (r.stage < 10 ? '<button class="btn big primary" data-act="nextStage" autofocus>' + h(t('nextStage')) + '</button>' : '')) +
      '<button class="btn" data-act="again">' + h(t('again')) + '</button><button class="btn" data-act="map">' + h(t('toMap')) + '</button></div></div>', 'menu');
    sfx('fanfare');
    if (!rm()) out.stars.list.forEach(function (on, i) { if (on) setTimeout(function () { sfx('star', i); }, 300 + i * 350); });
    var news = out.achievements.map(function (id) { return t('achievementGet', { name: tx(D.ACHIEVEMENTS.filter(function (a) { return a.id === id; })[0].name) }); });
    if (!had4 && G.diffOpen(save, 4)) news.push(t('unlockDiff', { name: tx(D.DIFFS[3].name) }));
    if (!had5 && G.diffOpen(save, 5)) news.push(t('unlockDiff', { name: tx(D.DIFFS[4].name) }));
    news.forEach(function (msg, i) { setTimeout(function () { toast(msg, 2600); }, 1800 + i * 2800); });
    say(t('stageClear') + ' ' + out.stars.n + '/3' + (R ? '. ' + t('rescued', { name: tx(R.name) }) : ''));
    A.lastStage = r.stage; A.run = null;
  }
  function renderEnding() {
    bgHue = 290; idleLoop(); music('result');
    show('ending', '<div class="screen page ending"><div class="scroll"><h2>' + h(t('endingTitle')) + '</h2>' +
      '<div class="crew">' + D.RESEARCHERS.map(function (R, i) { return '<img class="qimg" style="animation-delay:' + (i * 0.25) + 's" src="' + R.img + '" alt="' + h(tx(R.name)) + '">'; }).join('') + '</div>' +
      '<div class="intro-pets">' + G.HERO_IDS.map(function (id) { return petImg(id, 140); }).join('') + '</div>' +
      '<p>' + h(t('endingBody')) + '</p><p class="tag">' + h(t('endingTag')) + '</p><p class="small">' + h(t('endingNext')) + '</p></div>' +
      '<div class="row"><button class="btn big primary" data-act="map" autofocus>' + h(t('toMap')) + '</button></div></div>', 'menu');
    sfx('fanfare');
  }

  /* ---------- codex / achievements / settings ---------- */
  function renderCodex() {
    idleLoop();
    var tab = A.codexTab, pr = save.progress, body = '';
    if (tab === 'heroes') body = G.HERO_IDS.map(function (id) {
      var H = hero(id), recs = pr.heroStars[id] || {}, n = Object.keys(recs).length;
      return '<article class="hcard">' + petImg(id, 160) + '<div><h3>' + h(tx(H.name)) + ' <small>' + h(tx(H.kind)) + ' · ' + h(t('level', { n: G.heroLevel(save, id) })) + '</small></h3><b class="role">' + h(tx(H.role)) + '</b><p>' + h(tx(H.trait)) + '</p><p class="perk">' + h(tx(H.perk)) + '</p><small>' + h(t('heroRecords')) + ': ' + n + '/10 · ' + h(t('shards')) + ' ' + (save.wallet.shards[id] || 0) + '</small></div></article>';
    }).join('');
    else if (tab === 'researchers') body = '<div class="grid2">' + D.RESEARCHERS.map(function (R) {
      var got = pr.researchers.indexOf(R.id) >= 0, sn = D.STAGES.filter(function (s) { return s.rescue === R.id; })[0].n;
      return '<article class="rcard' + (got ? '' : ' no') + '">' + (got ? '<img class="qimg" src="' + R.img + '" alt="">' : '<span class="qimg q">?</span>') + '<h4>' + h(got ? tx(R.name) : '???') + '</h4><small>' + h(got ? tx(R.role) : t('stage', { n: sn })) + '</small>' + (got ? '<p>' + h(t('perk')) + ': ' + h(tx(R.perk)) + '</p>' : '<p>' + h(t('notYet')) + '</p>') + '</article>';
    }).join('') + '</div>';
    else if (tab === 'critters') body = '<div class="grid4">' + D.CRITTERS.map(function (c) {
      var got = pr.critters.indexOf(c.id) >= 0;
      return '<figure class="' + (got ? '' : 'no') + '"><img src="' + ART.critterURL(c, 96, !got) + '" alt=""><figcaption>' + h(got ? tx(c.name) : '???') + '<small>' + h(t('critterFrom', { n: c.stage, how: c.slot ? t('byMission') : t('byClear') })) + '</small></figcaption></figure>';
    }).join('') + '</div>';
    else if (tab === 'cores') body = '<p class="note">' + h(t('coresNote')) + '</p><div class="cores">' + D.STAGES.map(function (s) { var got = pr.cores.indexOf(s.n) >= 0; return '<div class="corecell' + (got ? ' on' : '') + '"><span>◆</span><small>' + h(t('coreOf', { n: s.n })) + '</small></div>'; }).join('') + '</div>';
    else body = Object.keys(D.PAIRS).map(function (k) {
      var p = D.PAIRS[k], seen = pr.pairsSeen.indexOf(k) >= 0, sec = pr.secrets.indexOf(k) >= 0, ids = k.split('+');
      return '<article class="chem' + (seen ? '' : ' no') + '"><div class="duo">' + petFace(ids[0], 56) + petFace(ids[1], 56) + '</div><div><b>' + h(hero(ids[0]).mbti + ' + ' + hero(ids[1]).mbti) + ' · ' + h(tx(p.title)) + '</b><small>' + h(seen ? t('pairSeen') : t('pairUnseen')) + '</small><p>' + h(sec ? tx(p.secret.say) : t('secretLocked', { n: p.secret.stage })) + '</p></div></article>';
    }).join('');
    var tabs = [['heroes', 'tabHeroes'], ['researchers', 'tabResearchers'], ['critters', 'tabCritters'], ['cores', 'tabCores'], ['chem', 'tabChem']];
    show('codex', '<div class="screen page codex"><header class="topbar"><button class="icon" data-act="back" aria-label="' + h(t('back')) + '">‹</button><h2>' + h(t('codex')) + '</h2></header>' +
      '<div class="tabs" role="tablist">' + tabs.map(function (x) { return '<button role="tab" aria-selected="' + (tab === x[0]) + '" class="tab' + (tab === x[0] ? ' on' : '') + '" data-act="tab" data-v="' + x[0] + '">' + h(t(x[1])) + '</button>'; }).join('') + '</div>' +
      '<div class="scroll">' + body + '</div></div>', 'menu');
  }
  function renderAch() {
    idleLoop();
    show('ach', '<div class="screen page"><header class="topbar"><button class="icon" data-act="back" aria-label="' + h(t('back')) + '">‹</button><h2>' + h(t('achievements')) + ' ' + save.achievements.length + '/' + D.ACHIEVEMENTS.length + '</h2></header><div class="scroll"><ul class="achs">' +
      D.ACHIEVEMENTS.map(function (a) { var got = save.achievements.indexOf(a.id) >= 0; return '<li class="' + (got ? 'on' : '') + '"><span class="medal">' + (got ? '🏅' : '○') + '</span><div><b>' + h(tx(a.name)) + '</b><small>' + h(tx(a.desc)) + '</small></div></li>'; }).join('') + '</ul></div></div>', 'menu');
  }
  function settingsHTML() {
    var s = save.settings, rmv = s.reduceMotion;
    function seg(key, vals) { return '<div class="seg" role="group">' + vals.map(function (v) { var on = s[key] === v[0]; return '<button data-set="' + key + '" data-v="' + JSON.stringify(v[0]).replace(/"/g, '&quot;') + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + h(v[1]) + '</button>'; }).join('') + '</div>'; }
    return '<h2>' + h(t('settings')) + '</h2><div class="settings">' +
      '<label>' + h(t('language')) + '</label>' + seg('lang', [['ko', '한국어'], ['en', 'English']]) +
      '<label>' + h(t('music')) + '</label>' + seg('music', [[true, t('on')], [false, t('off')]]) +
      '<label>' + h(t('sfx')) + '</label>' + seg('sfx', [[true, t('on')], [false, t('off')]]) +
      '<label>' + h(t('volume')) + '</label><input type="range" min="0" max="1" step="0.1" value="' + s.volume + '" data-range="volume" aria-label="' + h(t('volume')) + '">' +
      '<label>' + h(t('vibrate')) + '</label>' + seg('vibrate', [[true, t('on')], [false, t('off')]]) +
      '<label>' + h(t('reduceMotion')) + '</label>' + seg('reduceMotion', [[null, t('auto')], [true, t('on')], [false, t('off')]]) +
      '<label>' + h(t('textSize')) + '</label>' + seg('textScale', [[1, 'A'], [1.15, 'A+'], [1.3, 'A++']]) +
      '</div><p class="small keyhelp">' + h(t('keysHelp')) + '</p><p class="small">' + h(t('credits')) + ' · ' + h(t('version', { v: VERSION })) + '</p>' +
      '<div class="row"><button class="btn danger" data-m="reset">' + h(t('resetSave')) + '</button><button class="btn primary" data-m="close">' + h(t('close')) + '</button></div>';
    void rmv;
  }
  function openSettings() {
    modal(settingsHTML(), 'settings-sheet');
    $modal.onclick = function (e) {
      var b = e.target.closest('[data-set]');
      if (b) { var k = b.getAttribute('data-set'), v = JSON.parse(b.getAttribute('data-v')); save.settings[k] = v; applySettings(); persist(); openSettings(); if (k === 'lang') rerender(); return; }
      var m = e.target.closest('[data-m]'); if (!m) return;
      if (m.getAttribute('data-m') === 'close') { closeModal(); $modal.onclick = null; }
      if (m.getAttribute('data-m') === 'reset') confirmBox(t('resetConfirm'), t('resetSave'), function () { save = ST.reset(); applySettings(); toast(t('resetDone')); renderTitle(); });
    };
    var rg = $modal.querySelector('[data-range]'); if (rg) rg.oninput = function () { save.settings.volume = +rg.value; applySettings(); persist(); };
  }
  function applySettings() {
    var s = save.settings;
    I.set(s.lang || I.detect());
    doc.documentElement.style.fontSize = (16 * s.textScale) + 'px';
    doc.documentElement.classList.toggle('rm', rm());
    AU.set({ volume: s.volume, sfx: s.sfx, music: s.music });
  }
  function rerender() {
    if (A.screen === 'title') renderTitle(); else if (A.screen === 'map') renderMap(); else if (A.screen === 'codex') renderCodex(); else if (A.screen === 'ach') renderAch(); else if (A.screen === 'team') renderTeam(A.teamStage);
  }

  /* ---------- pause ---------- */
  function pause() {
    var pz = A.pz, bt = A.bt;
    if (A.screen === 'puzzle' && pz) pz.paused = true;
    if (A.screen === 'battle' && bt) bt.paused = true;
    modal('<h2>' + h(t('pause')) + '</h2><div class="col"><button class="btn big primary" data-m="resume">' + h(t('resume')) + '</button><button class="btn" data-m="how">' + h(t('howto')) + '</button><button class="btn" data-m="set">' + h(t('settings')) + '</button>' +
      (DEV ? '<button class="btn" data-m="skip">QA: ' + (A.screen === 'battle' ? 'win battle' : 'end puzzle') + '</button>' : '') +
      '<button class="btn danger" data-m="quit">' + h(t('quitStage')) + '</button></div>', 'pause');
    $modal.querySelector('[data-m=resume]').onclick = resume;
    $modal.querySelector('[data-m=how]').onclick = function () { modal(howtoHTML() + '<div class="row"><button class="btn primary" data-m="back">' + h(t('back')) + '</button></div>', 'howto-sheet'); $modal.querySelector('[data-m=back]').onclick = pause; };
    $modal.querySelector('[data-m=set]').onclick = function () { openSettings(); var c = $modal.querySelector('[data-m=close]'); if (c) c.onclick = function () { $modal.onclick = null; pause(); }; };
    $modal.querySelector('[data-m=quit]').onclick = function () { confirmBox(t('quitConfirm'), t('quitStage'), quitRun); };
    var sk = $modal.querySelector('[data-m=skip]');
    if (sk) sk.onclick = function () {
      closeModal();
      if (A.screen === 'battle') { var s = A.bt.s; s.foes.forEach(function (f) { f.dead = 'kill'; }); s.foes = []; s.pending = []; s.wave = s.waves.length; s.done = true; s.won = true; A.bt.endT = 0.3; A.bt.paused = false; }
      else { var rd = A.pz.round; rd.energy = rd.energy.map(function (e) { return e + 12; }); rd.movesLeft = 0; A.pz.ended = true; A.pz.endAt = A.pz.t; A.pz.paused = false; updatePzHud(); }
    };
  }
  function resume() { closeModal(); $modal.onclick = null; if (A.pz) A.pz.paused = false; if (A.bt) { A.bt.paused = false; A.last = 0; } }

  /* ---------- clicks ---------- */
  $app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    AU.unlock();
    var act = b.getAttribute('data-act'), v = b.getAttribute('data-v');
    if (act !== 'card' && act !== 'fx') sfx('click');
    switch (act) {
      case 'start':
        if (!save.seenIntro) { A.introStep = 0; renderIntro(); } else renderMap(); break;
      case 'introNext': if (A.introStep < 2) { A.introStep++; renderIntro(); } else { save.seenIntro = true; persist(); renderHowto('map'); } break;
      case 'introSkip': save.seenIntro = true; persist(); renderHowto('map'); break;
      case 'howto': renderHowto('title'); break;
      case 'howtoMap': renderHowto('map'); break;
      case 'howtoDone': save.seenHowto = true; persist(); if (A.howtoAfter === 'map') renderMap(); else renderTitle(); break;
      case 'title': renderTitle(); break;
      case 'map': A.run = null; renderMap(); break;
      case 'codex': A.codexFrom = A.screen; renderCodex(); break;
      case 'ach': A.codexFrom = A.screen; renderAch(); break;
      case 'back': if (A.codexFrom === 'map') renderMap(); else renderTitle(); break;
      case 'tab': A.codexTab = v; renderCodex(); break;
      case 'settings': openSettings(); break;
      case 'diff': save.diff = +v; persist(); A.mapScroll = ($app.querySelector('.mapscroll') || {}).scrollTop || 0; renderMap(); break;
      case 'stage':
        if (!(G.stageOpen(save, +v) || DEV)) { toast(t('locked')); break; }
        A.mapScroll = ($app.querySelector('.mapscroll') || {}).scrollTop || 0; renderTeam(+v); break;
      case 'leader': if (save.team.partner === v) save.team.partner = save.team.leader; save.team.leader = v; persist(); renderTeam(A.teamStage); AU.voice(v); break;
      case 'partner': if (v === save.team.leader) { toast(t('samePet')); break; } save.team.partner = v; persist(); renderTeam(A.teamStage); AU.voice(v); break;
      case 'levelUp': if (G.levelUp(save, save.team.leader)) { persist(); sfx('win'); toast(t('levelDone', { name: tx(hero(save.team.leader).name), n: G.heroLevel(save, save.team.leader) })); renderTeam(A.teamStage); } break;
      case 'go': startRun(A.teamStage); break;
      case 'hint': useHint(); break;
      case 'pause': pause(); break;
      case 'fx': pickFx(+v); break;
      case 'card': pickCard(+v); break;
      case 'toBattle': renderBattle(); break;
      case 'nextStage': if (A.lastStage < 10) renderTeam(A.lastStage + 1); break;
      case 'again': renderTeam(A.lastStage); break;
      case 'ending': renderEnding(); break;
    }
  });

  /* ---------- keyboard ---------- */
  doc.addEventListener('keydown', function (e) {
    if ($modal.className === 'on') { if (e.key === 'Escape') { if (A.screen === 'puzzle' || A.screen === 'battle') resume(); else closeModal(); } return; }
    if (A.screen === 'battle' && A.bt) {
      A.bt.keys[e.key] = true;
      if (e.key === '1' || e.key === 'j') A.bt.skill = 'charge';
      if (e.key === '2' || e.key === 'k') A.bt.skill = 'spread';
      if (e.key === '3' || e.key === 'l') A.bt.skill = 'shield';
      if (e.key === 'Escape' || e.key === 'p') pause();
      if (/^Arrow/.test(e.key)) e.preventDefault();
      return;
    }
    if (A.screen === 'puzzle' && A.pz) {
      var pz = A.pz, b = pz.round.board, c = pz.cursor % b.cols, r = Math.floor(pz.cursor / b.cols), mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (e.key === 'Escape') { if (pz.path.length) pz.path = []; else pause(); return; }
      if (e.key === 'h' || e.key === 'H') return useHint();
      if (mv) {
        e.preventDefault(); pz.kbd = true;
        c = Math.max(0, Math.min(b.cols - 1, c + mv[0])); r = Math.max(0, Math.min(b.rows - 1, r + mv[1])); pz.cursor = r * b.cols + c;
        if (pz.path.length) extendTo(pz.cursor);
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault(); pz.kbd = true; AU.unlock();
        if (!pz.path.length) { if (!pz.ended && settled() && P.mask(b, b.cells[pz.cursor])) { pz.path = [pz.cursor]; sfx('tick', 0); } }
        else commit();
        return;
      }
      if (e.key === 'Backspace') { pz.path.pop(); return; }
    }
  });
  doc.addEventListener('keyup', function (e) { if (A.bt) A.bt.keys[e.key] = false; });

  /* ---------- lifecycle ---------- */
  /* resize: once per frame (mobile toolbars fire many), and a phone turned sideways pauses play */
  var rzPending = false, sideways = root.matchMedia ? root.matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)') : null;
  function onResize() {
    if (rzPending) return; rzPending = true;
    root.requestAnimationFrame(function () {
      rzPending = false; sizeBg();
      if (A.screen === 'puzzle') layoutBoard(); if (A.screen === 'battle') layoutField();
      $app.querySelectorAll('.scroll, .howto').forEach(fades);
      if (sideways && sideways.matches && (A.screen === 'puzzle' || A.screen === 'battle') && $modal.className !== 'on') pause();
    });
  }
  root.addEventListener('resize', onResize);
  root.addEventListener('orientationchange', function () { setTimeout(onResize, 300); });
  if (root.visualViewport) root.visualViewport.addEventListener('resize', onResize);
  doc.addEventListener('scroll', function (e) { var el = e.target; if (el && el.classList && (el.classList.contains('scroll') || el.classList.contains('howto'))) fades(el); }, true);
  /* sound may only start from a real tap; touchend / pointerup / click / keydown count everywhere (pointerdown on the board does not) */
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) { doc.addEventListener(ev, function () { AU.unlock(); }, true); });
  /* touch: no pinch-zoom of the game UI (iOS), no long-press menus on the board, field or pictures */
  doc.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  doc.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('canvas, img, .field, .board-wrap')) e.preventDefault(); });
  var playStart = Date.now();
  function tallyTime() { var now = Date.now(), d = Math.min(300, (now - playStart) / 1000); playStart = now; save.playedSeconds = (save.playedSeconds || 0) + d; }
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) { tallyTime(); persist(); AU.suspend(); if ((A.screen === 'puzzle' || A.screen === 'battle') && $modal.className !== 'on') pause(); }
    else { playStart = Date.now(); AU.resume(); }
  });
  $modal.addEventListener('click', function (e) { if (e.target.classList.contains('scrim') && A.screen !== 'puzzle' && A.screen !== 'battle' && !$modal.querySelector('.summary')) closeModal(); });

  sizeBg(); applySettings();
  if (ST.status() === 'restored') setTimeout(function () { toast(t('restored'), 3500); }, 800);
  if (!ST.persistent()) setTimeout(function () { toast(t('storageWarn'), 3500); }, 800);
  renderTitle();

  /* offline: not inside frames (itch.io) and not on a dev host */
  var devHost = /^(localhost|127\.|\[::1\])/.test(root.location.hostname) && !/[?&]sw=1/.test(root.location.search);
  var framed = false; try { framed = root.self !== root.top; } catch (e) { framed = true; }
  if ('serviceWorker' in root.navigator && /^https?:$/.test(root.location.protocol) && !devHost && !framed) {
    root.addEventListener('load', function () {
      root.navigator.serviceWorker.register('sw.js').then(function (reg) {
        reg.addEventListener('updatefound', function () { var nw = reg.installing; if (nw) nw.addEventListener('statechange', function () { if (nw.state === 'installed') toast(root.navigator.serviceWorker.controller ? t('updateReady') : t('offlineReady'), 4000); }); });
      }).catch(function () { });
    });
  }
  root.QP_APP = { A: A, save: function () { return save; }, VERSION: VERSION };
})(typeof globalThis !== 'undefined' ? globalThis : this);
