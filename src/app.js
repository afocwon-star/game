/* NEVERENDING QROOM : ASCENSION — application controller.
 * Screens: splash → home → play (R01–R10) → result (escape / loop) + sheets (settings, records, …).
 * Game state is always derived from (context, actions) through QRoomEngine — the UI never edits it. */
(function () {
  'use strict';
  var E = window.QRoomEngine, I = window.QI18N, A = window.QAudio, St = window.QStore, Sc = window.QScenes, Card = window.QCard;
  var VERSION = '1.0.3';
  var t = I.t;
  var $app = document.getElementById('app');
  var $live = document.getElementById('live');
  var TIER_COLORS = ['#E3A574', '#CFD9EC', '#FFD18E', '#7FE3FF', '#BCA7FF'];
  var LI = function () { return { ko: 0, en: 1, ja: 2, zh: 3 }[I.lang] || 0; };

  var CHARS = [
    { id: 'lumi', name: ['루미', 'Lumi', 'ルミ', '露米'], role: ['파동 탐험가', 'Wave explorer', '波の探検家', '波动探索者'], line: ['파동의 연결을 찾아보세요.', 'Look for the wave connections.', '波のつながりを探そう。', '寻找波动的联系。'] },
    { id: 'chrono', name: ['크로노', 'Chrono', 'クロノ', '克罗诺'], role: ['시간 여행자', 'Time traveler', '時間旅行者', '时间旅者'], line: ['과거에 답이 있을지도 몰라요.', 'The answer may lie in the past.', '答えは過去にあるかも。', '答案也许在过去。'] },
    { id: 'nexi', name: ['넥시', 'Nexi', 'ネクシー', '奈克西'], role: ['공간 개척자', 'Space pioneer', '空間開拓者', '空间开拓者'], line: ['다른 경로를 생각해 보세요.', 'Try a different route.', '別の道を考えよう。', '试试另一条路线。'] },
    { id: 'qubi', name: ['큐비', 'Qubi', 'キュービ', '量子仔'], role: ['양자 연구원', 'Quantum researcher', '量子研究員', '量子研究员'], line: ['결과를 예측하고 실험해 보세요.', 'Predict, then experiment.', '予測して実験しよう。', '先预测，再实验。'] },
    { id: 'tori', name: ['토리', 'Tori', 'トリ', '托里'], role: ['장치 설계자', 'Device engineer', '装置設計者', '装置工程师'], line: ['장치의 연결을 살펴보세요.', 'Inspect how devices connect.', '装置の接続を調べよう。', '检查装置之间的连接。'] },
    { id: 'orbi', name: ['오르비', 'Orbi', 'オルビ', '奥比'], role: ['별빛 관측자', 'Starlight observer', '星の観測者', '星光观察者'], line: ['작은 단서도 놓치지 마세요.', 'Notice the smallest clue.', '小さな手がかりも見逃さないで。', '别漏掉细小线索。'] },
    { id: 'zero', name: ['제로', 'Zero', 'ゼロ', '零'], role: ['논리 분석가', 'Logic analyst', '論理分析家', '逻辑分析者'], line: ['한 번 더 논리적으로 생각해 봐요.', 'Think it through once more.', 'もう一度論理的に考えよう。', '再用逻辑思考一次。'] },
    { id: 'nova', name: ['노바', 'Nova', 'ノヴァ', '诺瓦'], role: ['차원 발견자', 'Dimension seeker', '次元の探求者', '维度探索者'], line: ['보이는 규칙이 전부는 아니에요.', 'There may be more to the rules.', '見えるルールが全てではない。', '眼前的规则并非全部。'] }
  ];
  var CHAR_IMG = {
    lumi: 'assets/characters/lumi.jpg', chrono: 'assets/characters/chrono.jpg', nexi: 'assets/characters/nexi.jpg', qubi: 'assets/characters/qubi.jpg',
    tori: 'assets/characters/tori.jpg', orbi: 'assets/characters/orbi.jpg', zero: 'assets/characters/zero.jpg', nova: 'assets/characters/nova.jpg'
  };
  function charImg(i) { return CHAR_IMG[CHARS[i].id]; }

  var MARK = '<svg viewBox="0 0 120 100" aria-hidden="true"><defs><linearGradient id="mk" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#8AF4D9"/><stop offset="1" stop-color="#BCA7FF"/></linearGradient></defs>' +
    '<path class="mark-loop" d="M60 50C41 12 8 17 8 50S41 88 60 50S112 12 112 50S79 88 60 50" fill="none" stroke="url(#mk)" stroke-width="7" stroke-linecap="round"/>' +
    '<g class="mark-door"><rect x="49" y="25" width="23" height="49" rx="3" fill="#111827" stroke="#FFD18E" stroke-width="2.5"/><path d="M60 31L69 29V70L60 67Z" fill="#BCA7FF" opacity=".6"/><circle cx="64" cy="51" r="2.4" fill="#FFD18E"/></g>' +
    '<path class="mark-door" d="M91 68L105 83" stroke="#8AF4D9" stroke-width="6" stroke-linecap="round"/></svg>';

  var ICONS = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>',
    hint: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0 0 12 3Z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    code: '<path d="M8 8 4 12l4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    retry: '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    play: '<path d="M7 4v16l13-8Z"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    install: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 8v6M9 11l3 3 3-3M10 18h4"/>'
  };
  function icon(n) { return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; }
  function gem(i) { return '<svg class="gem" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 21 9 12 22 3 9Z" fill="' + TIER_COLORS[i] + '"/><path d="M3 9h18M12 2 8 9l4 13 4-13Z" stroke="#0B1222" stroke-opacity=".35" fill="none"/></svg>'; }
  function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nl(s) { return h(s).replace(/\n/g, '<br>'); }

  /* ---------- persistent state ---------- */
  St.init();
  var S = {
    settings: St.get('settings'), profile: St.get('profile'), progress: St.get('progress'),
    records: St.get('records'), ach: St.get('achievements'), codex: St.get('codex'), stats: St.get('stats')
  };
  function persist() { for (var i = 0; i < arguments.length; i++) { var k = arguments[i]; St.set(k === 'ach' ? 'achievements' : k, S[k]); } }

  var view = 'home', run = null, pick = null, result = null, comp = null, deferredInstall = null, exiting = false;
  var home = { lab: S.progress.labs[S.progress.lastLab] ? S.progress.lastLab : 'origin', mode: S.progress.lastMode === 'daily' ? 'daily' : 'standard' };
  home.tier = Math.min(S.progress.lastTier[home.lab] || 0, S.progress.unlocked[home.lab] || 0);

  function reduceMotion() {
    if (S.settings.motion === null || S.settings.motion === undefined) return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    return !!S.settings.motion;
  }
  function applySettings() {
    I.set(S.settings.lang || I.detect());
    var root = document.documentElement;
    root.lang = I.htmlLang();
    root.classList.toggle('large', !!S.settings.large);
    root.classList.toggle('contrast', !!S.settings.contrast);
    root.classList.toggle('reduce-motion', reduceMotion());
    document.title = 'NEVERENDING QROOM — ' + t('subtitle');
    A.configure(S.settings);
  }
  function haptic(p) { if (S.settings.haptics && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(p); } catch (e) { } }
  function announce(msg) { if ($live) { $live.textContent = ''; setTimeout(function () { $live.textContent = msg; }, 30); } }
  function utcDay() { return new Date().toISOString().slice(0, 10); }
  function randomSeed() { try { return crypto.getRandomValues(new Uint32Array(1))[0]; } catch (e) { return Math.floor(Math.random() * 4294967295); } }
  function labName(id) { return t(id === 'mirror' ? 'lab_mirror' : 'lab_origin'); }
  function tierName(i) { return t('tiers')[i]; }
  function phaseText(v) { return v === 'pi' ? '180°' : '0°'; }

  /* ---------- toasts / fx ---------- */
  var $toasts = document.createElement('div'); $toasts.className = 'toasts'; $toasts.setAttribute('aria-live', 'polite'); document.body.appendChild($toasts);
  var toastQueue = [], toastActive = 0;
  function toast(msg, kind, ms) { toastQueue.push([msg, kind, ms]); pumpToasts(); }
  function pumpToasts() {
    while (toastActive < 2 && toastQueue.length) {
      var q = toastQueue.shift(), el = document.createElement('div');
      el.className = 'toast ' + (q[1] || ''); el.innerHTML = q[0];
      $toasts.appendChild(el); toastActive++;
      (function (el, ms) {
        setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); toastActive--; pumpToasts(); }, 320); }, ms || 2600);
      })(el, q[2]);
    }
  }
  function playFx(kind, label, cb, ms) {
    if (reduceMotion() || !kind) { cb && cb(); return; }
    var el = document.createElement('div'); el.className = 'fx fx-' + kind;
    el.innerHTML = '<div class="fx-label">' + label + '</div>';
    var done = false;
    function end() { if (done) return; done = true; el.remove(); cb && cb(); }
    el.addEventListener('click', end);
    document.body.appendChild(el);
    setTimeout(end, ms || 900);
  }
  function confetti() {
    if (reduceMotion()) return;
    var wrap = document.createElement('div'); wrap.className = 'confetti';
    var cols = ['#8AF4D9', '#BCA7FF', '#FFD18E', '#FFFFFF'];
    for (var i = 0; i < 70; i++) {
      var p = document.createElement('i');
      p.style.left = (Math.random() * 100) + '%'; p.style.background = cols[i % 4];
      p.style.animationDuration = (1.8 + Math.random() * 1.8) + 's'; p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      wrap.appendChild(p);
    }
    document.body.appendChild(wrap);
    setTimeout(function () { wrap.remove(); }, 4200);
  }

  /* ---------- run helpers ---------- */
  function prog() { return E.run(run.ctx, run.actions); }
  function labRules() { return E.LABS[run.ctx.lab] || E.LABS.origin; }
  function hintLimit() { return E.TIERS[run.ctx.tier].hints; }
  function trail() {
    var p = E.start(), rooms = [], steps = [];
    run.actions.forEach(function (v) { rooms.push(parseInt(p.step, 10)); if (!p.past) steps.push(p.step); p = E.step(p, v, run.ctx); });
    return { visited: rooms, steps: steps, p: p };
  }
  function buildLog() {
    var p = E.start(), out = [];
    run.actions.forEach(function (v) {
      var st = p.step, past = p.past, n = E.step(p, v, run.ctx), room = parseInt(st, 10), no = Sc.stepNo(st), kind = '', text;
      if (past) { text = (n.s.repaired ? t('ev_repaired') : t('ev_unchanged')) + ' · ' + I.opt(st, v); kind = 'time'; }
      else if (st === '1') text = t('ev_pair', { v: I.opt(st, v) });
      else if (st === '2') { text = t('ev_measureA', { v: n.s.a }) + ' (' + v + ')'; kind = 'measure'; }
      else if (st === '8') { text = t('ev_measureB', { v: n.s.b }) + ' (' + v + ')'; kind = 'measure'; }
      else if (st === '6t' && v !== 'stay') { text = t('ev_slip', { room: v === 'past3' ? 3 : 4 }); kind = 'time'; }
      else if (st === '7w' && v === 'jump') { text = n.error ? t('ev_warp_fail') : t('ev_warp', { v: n.s.b }); kind = 'warp'; }
      else if (st === '6t' || st === '7w') text = I.room(st, 't', run.ctx.lab) + ' · ' + I.opt(st, v);
      else text = t('ev_set', { room: room, v: I.opt(st, v) });
      out.push({ room: room, no: no, text: text, kind: kind });
      p = n;
    });
    return out;
  }
  function mapValues(s) {
    var v = {};
    if (s.pair) v[1] = s.pair === 'opp' ? '≠' : '=';
    if (s.a !== undefined) v[2] = 'A=' + s.a;
    if (s.phase) v[3] = phaseText(s.phase);
    if (s.detector) v[4] = s.detector.toUpperCase();
    if (s.port) v[5] = s.port;
    if (s.barrier) v[6] = s.barrier === 'thin' ? '35%' : '3%';
    if (s.mirror) v[7] = '◩' + s.mirror;
    if (s.b !== undefined) v[8] = 'B=' + s.b;
    if (s.code) v[9] = s.code;
    return v;
  }
  function saveRun() {
    if (!run) { St.remove('run'); return; }
    St.set('run', { ctx: run.ctx, actions: run.actions, hintsUsed: run.hintsUsed, hintSteps: run.hintSteps, prediction: run.prediction, attempt: run.attempt, downUsed: run.downUsed, practice: run.practice, ms: run.ms || 0, v: E.RULES_VERSION });
  }
  function loadSavedRun() {
    var r = St.get('run');
    if (!r || !r.ctx || !Array.isArray(r.actions) || !E.validContext(r.ctx)) return null;
    var p = E.run(r.ctx, r.actions);
    if (p.error || p.done) return null;
    return r;
  }

  function newCtx(lab, mode, tier, seed) {
    var day = utcDay();
    return { lab: lab, mode: mode, tier: tier, day: mode === 'daily' ? day : '', seed: mode === 'daily' ? Number(day.replace(/-/g, '')) : (seed === undefined ? randomSeed() : seed) };
  }
  function startRun(ctx, o) {
    o = o || {};
    run = { ctx: ctx, actions: [], hintsUsed: 0, hintSteps: [], prediction: null, attempt: o.attempt || 1, downUsed: !!o.downUsed, practice: !!o.practice, ms: o.ms || 0, since: Date.now() };
    pick = null; result = null; comp = 'start';
    S.stats.attempts++; persist('stats');
    S.progress.lastLab = ctx.lab; S.progress.lastMode = ctx.mode;
    if (!o.downUsed && !o.practice) S.progress.lastTier[ctx.lab] = ctx.tier;
    persist('progress');
    saveRun();
    view = 'play';
    A.unlock(); A.room(1); A.play('signature');
    render(true);
  }
  function resumeRun(r) {
    run = { ctx: r.ctx, actions: r.actions.slice(), hintsUsed: r.hintsUsed || 0, hintSteps: r.hintSteps || [], prediction: r.prediction === undefined ? null : r.prediction, attempt: r.attempt || 1, downUsed: !!r.downUsed, practice: !!r.practice, ms: r.ms || 0, since: Date.now() };
    pick = null; result = null; comp = null; view = 'play';
    A.unlock(); render(true);
  }

  /* ---------- play time (local only, never scored) ---------- */
  // Active time on the current puzzle, summed over its attempts. Hidden tabs do not count and one idle gap counts at most 5 minutes.
  var IDLE_CAP = 5 * 60 * 1000;
  function clock(stop) {
    if (!run) return;
    var now = Date.now();
    if (run.since) {
      var d = Math.max(0, Math.min(now - run.since, IDLE_CAP)), lab = run.ctx.lab || 'origin';
      if (d) { run.ms = (run.ms || 0) + d; S.stats.ms[lab] = (S.stats.ms[lab] || 0) + d; persist('stats'); }
    }
    run.since = stop || document.hidden ? 0 : now;
  }
  function fmtTime(ms) {
    var m = Math.round((ms || 0) / 60000);
    if (!ms) return '—';
    if (m < 1) return t('time_s', { n: Math.max(1, Math.round(ms / 1000)) });
    return m < 60 ? t('time_m', { n: m }) : t('time_hm', { h: Math.floor(m / 60), m: m % 60 });
  }

  /* ---------- actions ---------- */
  function setPick(v, from) {
    var p = prog();
    if (E.OPTS[p.step].indexOf(v) < 0) return;
    pick = v;
    A.play('pick', E.OPTS[p.step].indexOf(v)); haptic(5);
    updatePlay(from === 'dock' ? v : null);
  }
  function useHint() {
    var p = prog(), st = p.step;
    if (run.hintSteps.indexOf(st) >= 0) return;
    if (run.hintsUsed >= hintLimit()) { toast(t(hintLimit() ? 'hint_used_up' : 'hint_none')); A.play('error'); return; }
    run.hintsUsed++; run.hintSteps.push(st); saveRun();
    A.play('tap'); render(false);
    var el = document.getElementById('hinttext'); if (el) { el.focus({ preventScroll: true }); revealAboveDock(el); announce(el.textContent); }
  }
  // Scroll an element into view so the pinned bottom dock (mobile / short screens) does not cover it.
  function revealAboveDock(el) {
    var dock = document.getElementById('dock'), r = el.getBoundingClientRect(), limit = innerHeight;
    if (dock && getComputedStyle(dock).position === 'sticky' && !dock.closest('.side')) limit = Math.min(limit, dock.getBoundingClientRect().top);
    if (r.bottom > limit - 8) scrollBy(0, Math.min(r.bottom - limit + 16, r.top - 72));
  }
  function predict(choice) {
    var p = prog();
    run.prediction = choice === 'skip' ? 'skip' : { choice: choice, truth: E.predictionTruth(p.s, run.ctx) };
    saveRun(); A.play('tap');
    if (choice !== 'skip') toast(t('pred_saved', { v: t('pred_' + choice) }), 'q', 1800);
    render(false);
  }
  function commit() {
    if (!run || exiting) return;
    var p = prog(), st = p.step, v = pick || (st === '10' ? 'exit' : null);
    if (!v) { A.play('error'); return; }
    var wasPast = p.past, n = E.step(p, v, run.ctx);
    if (n.error === -1) return;
    run.actions.push(v); pick = null;
    A.play('confirm'); haptic(10);
    var fx = null, label = '';
    if (st === '2' || st === '8') { setTimeout(function () { A.play('measure'); }, 120); comp = 'measure'; toast((st === '2' ? 'A' : 'B') + ' = <b>' + (st === '2' ? n.s.a : n.s.b) + '</b> · ' + h(t(st === '2' ? 'ev_measureA' : 'ev_measureB', { v: st === '2' ? n.s.a : n.s.b })), 'd', 2400); }
    else if (st === '6t' && v !== 'stay') { fx = 'slip'; label = '◀◀ 0' + (v === 'past3' ? 3 : 4) + '<small>TIME SLIP</small>'; comp = 'slip'; A.play('slip'); }
    else if (wasPast) { fx = 'back'; label = 'NOW ▶▶<small>' + h(n.s.repaired ? t('ev_repaired') : t('ev_unchanged')) + '</small>'; comp = 'repaired'; A.play('back'); }
    else if (st === '7w' && v === 'jump' && !n.error) { fx = 'warp'; label = '07 ⟿ 09<small>WARP · B = ' + n.s.b + '</small>'; comp = 'warp'; A.play('warp'); }
    else comp = null;
    if (st === '10') { exitSequence(n); return; }
    if (n.error) { saveRun(); onFail(n.error, st); return; }
    saveRun();
    playFx(fx, label, function () { render(true); A.room(parseInt(n.step, 10)); }, fx === 'warp' ? 1000 : 900);
  }

  var FAIL_LAMP = { 1: 0, 2: 0, 8: 0, 3: 2, 4: 1, 6: 3, 7: 4, 9: 5 };
  function exitSequence(n) {
    exiting = true; comp = 'exit';
    var err = n.error, stop = err ? FAIL_LAMP[err] : 6, lit = [], i = 0;
    var fast = reduceMotion();
    function tick() {
      if (i < 6 && i <= stop) {
        lit[i] = i === stop ? false : true;
        A.play(i === stop ? 'error' : 'check', i);
        var sc = document.getElementById('scene');
        if (sc) sc.innerHTML = sceneSvg({ lit: lit, pick: 'exit' });
        i++;
        if (i <= stop && i < 6) { setTimeout(tick, fast ? 0 : 240); return; }
      }
      setTimeout(function () { exiting = false; if (err) onFail(err, '10'); else onWin(n); }, fast ? 0 : 420);
    }
    tick();
  }

  function onFail(cause) {
    clock(true);
    var flab = run.ctx.lab || 'origin';
    S.stats.fails++; S.stats.labFails[flab] = (S.stats.labFails[flab] || 0) + 1; persist('stats');
    S.progress.lastCause = cause; persist('progress');
    result = { ok: false, cause: cause, ctx: run.ctx, attempt: run.attempt, actions: run.actions.slice(), ms: run.ms || 0 };
    St.remove('run');
    A.play('fail'); haptic([30, 60, 30]);
    playFx('fail', 'LOOP ↺ 01<small>' + h(t('fail_title')) + '</small>', function () { view = 'result'; render(true); }, 1100);
  }

  function unlockAch(id, list) {
    if (S.ach[id]) return;
    S.ach[id] = Date.now(); list.push(id);
  }
  function onWin(n) {
    clock(true);
    var ctx = run.ctx, s = n.s, labId = ctx.lab;
    var verify = E.replay(ctx, run.actions);
    var route = E.routeOf(s), sc = E.score(ctx, run.actions, run.hintsUsed);
    var pred = run.prediction && run.prediction !== 'skip' ? run.prediction.choice === run.prediction.truth : null;
    var newAch = [], promo = 'none', labUnlocked = false;
    var unl = S.progress.unlocked[labId] || 0;
    var eligible = !run.downUsed && !run.practice && ctx.tier === unl && (ctx.tier !== 1 || run.hintsUsed === 0);
    if (eligible) {
      if (ctx.tier < 4) { S.progress.unlocked[labId] = unl + 1; promo = 'promoted'; unlockAch(['silver', 'gold', 'diamond', 'quantum'][unl], newAch); }
      else { S.progress.mastered[labId] = true; S.progress.masterMs[labId] = S.stats.ms[labId] || 0; S.progress.masterFails[labId] = S.stats.labFails[labId] || 0; promo = 'master'; }
    } else if (run.downUsed) promo = 'down';
    if (labId === 'origin' && !S.progress.labs.mirror) { S.progress.labs.mirror = true; labUnlocked = true; }
    var codex = S.codex[labId] || (S.codex[labId] = {});
    var newRoute = !codex[route];
    codex[route] = (codex[route] || 0) + 1;
    unlockAch('first', newAch);
    if (run.hintsUsed === 0 && ctx.tier <= 1) unlockAch('nohint', newAch);
    if (s.warp) unlockAch('warp', newAch);
    if (s.repaired) unlockAch('repair', newAch);
    if (run.actions.length === sc.min) unlockAch('perfect', newAch);
    if (pred === true) unlockAch('prophet', newAch);
    if (run.attempt >= 3) unlockAch('comeback', newAch);
    if (ctx.mode === 'daily') unlockAch('daily', newAch);
    if (ctx.tier === 4) unlockAch('master', newAch);
    if (labId === 'mirror') unlockAch('mirror', newAch);
    if (['NS', 'NT', 'WS', 'WT'].every(function (r) { return codex[r]; })) unlockAch('codex', newAch);
    var rec = {
      ts: Date.now(), lab: labId, mode: ctx.mode, day: ctx.day, tier: ctx.tier, seed: ctx.seed, score: sc.total, eff: sc.efficiency, actions: run.actions.length,
      min: sc.min, hints: run.hintsUsed, pred: pred, route: route, space: (s.warp ? 1 : 0) + (s.repaired ? 1 : 0), char: S.profile.character,
      nick: S.profile.nickname || '', assisted: !!(run.downUsed || run.practice), code: E.encodeChallenge(ctx), attempt: run.attempt, ms: run.ms || 0, fails: run.attempt - 1
    };
    S.records.push(rec);
    if (S.records.length > 400) S.records = S.records.slice(-400);
    S.stats.escapes++;
    persist('records', 'progress', 'codex', 'ach', 'stats');
    St.remove('run');
    result = { ok: true, ctx: ctx, s: s, route: route, score: sc, pred: pred, promo: promo, newAch: newAch, newRoute: newRoute, labUnlocked: labUnlocked, verify: verify, hash: E.stateHash(s), actions: run.actions.slice(), attempt: run.attempt, ms: run.ms || 0, hintsUsed: run.hintsUsed, rec: rec, downUsed: run.downUsed, practice: run.practice };
    A.play('win'); haptic([20, 40, 20, 40, 60]);
    playFx('win', 'EXIT<small>' + h(t('win_title')) + '</small>', function () {
      view = 'result'; render(true); confetti();
      if (promo === 'promoted' || promo === 'master') setTimeout(function () { A.play('unlock'); }, 500);
      if (newAch.length) setTimeout(function () {
        var names = newAch.map(function (id) { return '<b>' + h(t('ach')[id][0]) + '</b>'; });
        toast('🏅 ' + (names.length > 3 ? names.slice(0, 3).join(' · ') + ' +' + (names.length - 3) : names.join(' · ')), 'd', 3600);
      }, 900);
    }, 1200);
  }

  function retrySame() {
    var r = result || {};
    var ctx = r.ctx || run.ctx;
    startRun(ctx, { attempt: (r.attempt || run.attempt || 1) + 1, downUsed: run && run.downUsed, practice: run && run.practice, ms: r.ms || (run && run.ms) || 0 });
  }
  function canDowngrade() { return run && !run.downUsed && !run.practice && E.TIERS[run.ctx.tier].downgrade; }
  function downgrade() {
    var ctx = run.ctx;
    confirmDialog(t('downgrade_title'), t('downgrade_body'), t('downgrade'), function () {
      startRun({ lab: ctx.lab, mode: ctx.mode, tier: ctx.tier - 1, day: ctx.day, seed: ctx.seed }, { downUsed: true });
    });
  }

  /* ---------- rendering ---------- */
  function topbar(extra) {
    return '<header class="topbar"><a class="brand" href="#" data-act="home" aria-label="NEVERENDING QROOM">' + MARK +
      '<div><div class="brand-name">NEVERENDING QROOM</div><div class="brand-sub">Ascension · ' + h(t('subtitle')) + '</div></div></a>' + (extra || '') + '</header>';
  }

  function renderHome() {
    var saved = loadSavedRun(), L = LI(), c = CHARS[S.profile.character] || CHARS[0];
    var unl = S.progress.unlocked[home.lab] || 0;
    if (home.tier > unl) home.tier = unl;
    var styleLine = S.profile.style ? t('style_lines')[S.profile.style] : c.line[L];
    var out = topbar('<button class="btn icon-btn ghost" data-act="settings" aria-label="' + h(t('settings')) + '">' + icon('gear') + '</button>');
    out += '<main class="home">';
    out += '<section class="panel hero"><div class="hero-grid"><button class="portrait" data-act="character" aria-label="' + h(t('character') + ': ' + c.name[L]) + '" style="border:0;cursor:pointer"><img src="' + charImg(S.profile.character) + '" alt="" width="150" height="150"><span class="orbit"></span></button>' +
      '<div><h1>' + h(t('hero_title')) + '</h1><p>' + h(t('hero_body')) + '</p></div></div>' +
      '<div class="bubble"><b>' + h(c.name[L]) + '</b> · ' + h(styleLine) + '</div>' +
      '<div class="cta">';
    if (saved) {
      var sp = E.run(saved.ctx, saved.actions);
      out += '<button class="btn primary xl wide" data-act="continue">' + icon('play') + '<span>' + h(t('continue_run')) + '<span class="cta-sub">' + h(t('continue_sub', { lab: labName(saved.ctx.lab), tier: tierName(saved.ctx.tier), room: parseInt(sp.step, 10) })) + '</span></span></button>' +
        '<button class="btn wide" data-act="start">' + h(t('new_run')) + ' · ' + h(tierName(home.tier)) + '</button>';
    } else {
      out += '<button class="btn primary xl wide" data-act="start">' + icon('play') + '<span>' + h(t('start')) + '<span class="cta-sub">' + h(labName(home.lab) + ' · ' + tierName(home.tier) + ' · ' + t(home.mode === 'daily' ? 'mode_daily' : 'mode_standard')) + '</span></span></button>';
    }
    out += '</div><p class="fine" style="margin:12px 0 0;text-align:center">' + h(t('no_time')) + '</p></section>';

    out += '<section class="panel setup" aria-label="' + h(t('lab')) + '">';
    out += '<div><p class="label">' + h(t('lab')) + '</p><div class="seg">' + E.LAB_IDS.map(function (id) {
      var open = !!S.progress.labs[id];
      return '<button class="opt-card" data-act="lab" data-v="' + id + '" aria-pressed="' + (home.lab === id) + '"' + (open ? '' : ' aria-disabled="true"') + '><b>' + (open ? '' : icon('lock') + ' ') + h(labName(id)) + '</b><small>' + h(open ? t('lab_' + id + '_d') : t('lab_locked')) + '</small></button>';
    }).join('') + '</div>' + (home.lab === 'mirror' ? '<p class="callout t mirror-rules" style="margin:10px 0 0">' + h(t('lab_mirror_rules')) + '</p>' : '') + '</div>';
    out += '<div><p class="label">' + h(t('mode')) + '</p><div class="seg">' + ['standard', 'daily'].map(function (m) {
      return '<button class="opt-card" data-act="mode" data-v="' + m + '" aria-pressed="' + (home.mode === m) + '"><b>' + h(t('mode_' + m)) + '</b><small>' + h(t('mode_' + m + '_d')) + (m === 'daily' ? ' · ' + utcDay() : '') + '</small></button>';
    }).join('') + '</div></div>';
    out += '<div><div class="row between"><p class="label" style="margin:0">' + h(t('tier')) + '</p><span class="chip d">' + h(t('earned')) + ' · ' + h(tierName(unl)) + (S.progress.mastered[home.lab] ? ' ★' : '') + '</span></div>' +
      '<div class="tiers" style="margin-top:10px">' + [0, 1, 2, 3, 4].map(function (i) {
        var locked = i > unl;
        return '<button class="tier" style="--tc:' + TIER_COLORS[i] + '" data-act="tier" data-v="' + i + '" aria-pressed="' + (home.tier === i) + '"' + (locked ? ' aria-disabled="true"' : '') + ' aria-label="' + h(tierName(i) + (locked ? ' · ' + t('tier_locked') : '')) + '">' + gem(i) + (locked ? '<svg class="lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' : '') + '<span>' + h(tierName(i)) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="tier-info" style="--tc:' + TIER_COLORS[home.tier] + ';margin-top:10px"><b>' + h(tierName(home.tier) + ' · ' + t('tier_sub')[home.tier]) + '</b><span>' + h(t('tier_rules')[home.tier]) + '</span><span class="muted">' + h(t('tier_goal')[home.tier]) + '</span></div></div>';
    out += '</section>';

    out += '<nav class="quick" aria-label="menu">' +
      '<button class="btn" data-act="character">' + icon('user') + h(t('character')) + '</button>' +
      '<button class="btn" data-act="records">' + icon('trophy') + h(t('records')) + '</button>' +
      '<button class="btn" data-act="howto">' + icon('help') + h(t('howto')) + '</button>' +
      '<button class="btn" data-act="code">' + icon('code') + h(t('code_entry')) + '</button>' +
      (deferredInstall ? '<button class="btn" data-act="install">' + icon('install') + h(t('install')) + '</button>' : '') +
      '<button class="btn" data-act="about">' + icon('info') + h(t('about')) + '</button></nav>';
    out += '<p class="foot fine">' + h(t('note_science')) + '<br>' + h(t('tagline')) + '</p>';
    out += '</main>';
    return out;
  }

  function sceneSvg(extra) {
    var p = prog(), st = p.step;
    var o = {
      step: st, state: p.s, pick: pick, ctx: run.ctx, lab: labRules(), assist: run.ctx.tier <= 1, past: p.past,
      flat: S.settings.view === '2d', predicted: !!run.prediction,
      label: function (v) { return I.opt(st, v); }
    };
    if (extra) for (var k in extra) o[k] = extra[k];
    return Sc.render(o);
  }

  function dockHtml() {
    var p = prog(), st = p.step;
    if (st === '5' && !p.past && run.prediction === null) {
      return '<div class="pred"><div><h3>' + h(t('pred_title')) + '</h3><p class="fine" style="margin:2px 0 0">' + h(t('pred_body')) + '</p></div><div class="choices">' +
        ['L', 'R', 'unstable'].map(function (c, i) { return '<button class="choice" data-act="predict" data-v="' + c + '"><span>' + h(t('pred_' + c)) + '</span><span class="k">' + (i + 1) + '</span></button>'; }).join('') +
        '</div><button class="btn ghost wide" data-act="predict" data-v="skip">' + h(t('pred_skip')) + '</button></div>';
    }
    var opts = E.OPTS[st];
    var sel = pick || (st === '10' ? 'exit' : null);
    var out = '<div class="choices" role="group" aria-label="' + h(I.room(st, 't', run.ctx.lab)) + '">' + opts.map(function (v, i) {
      return '<button class="choice" data-act="pick" data-v="' + h(v) + '" aria-pressed="' + (sel === v) + '"><span>' + h(I.opt(st, v)) + '</span><span class="k">' + (i + 1) + '</span></button>';
    }).join('') + '</div>';
    if (p.past && st === '3' && sel && run.ctx.tier <= 1 && E.LABS[run.ctx.lab || 'origin'].portFor(sel) !== p.s.port) out += '<p class="dock-warn" role="status">⚠ ' + h(t('past3_mismatch', { door: I.opt('5', p.s.port) })) + '</p>';
    out += '<div class="preview-line"><span>' + (sel ? h(t('preview')) + ' · <b>' + h(I.opt(st, sel)) + '</b>' : h(t('pick_prompt'))) + '</span><span class="fine">' + h(t('not_counted')) + '</span></div>';
    out += '<button class="btn primary wide xl" data-act="confirm"' + (sel ? '' : ' disabled') + '>' + icon('check') + h(st === '10' ? I.opt('10', 'exit') : t('confirm')) + ' <span class="k">Enter</span></button>';
    return out;
  }

  function isWide() { return !!(window.matchMedia && matchMedia('(min-width: 980px)').matches); }
  function renderPlay() {
    var p = prog(), st = p.step, room = parseInt(st, 10), ctx = run.ctx, L = LI(), c = CHARS[S.profile.character] || CHARS[0];
    var tr = trail(), visited = tr.visited, logs = buildLog();
    var left = hintLimit() - run.hintsUsed;
    var assist = ctx.tier <= 1;
    var hud = '<div class="hud"><button class="btn icon-btn ghost" data-act="pause" aria-label="' + h(t('menu')) + '">' + icon('menu') + '</button>' +
      '<div class="hud-title"><div class="hud-room">' + h(t('room')) + ' ' + Sc.stepNo(st) + ' <span>/ 10</span></div>' +
      '<div class="hud-meta">' + h(labName(ctx.lab) + ' · ' + tierName(ctx.tier) + ' · ' + t('attempt_n', { n: run.attempt }) + ' · ' + t('actions_n', { n: run.actions.length })) + '</div></div>' +
      '<button class="btn icon-btn ghost hint-btn" data-act="hint" data-left="' + left + '" aria-label="' + h(hintLimit() ? t('hint_left', { n: left }) : t('hint_none')) + '"' + (hintLimit() ? '' : ' disabled') + '>' + icon('hint') + '<span style="font-size:.85em">' + (hintLimit() ? left : '—') + '</span></button>' +
      '<button class="btn icon-btn ghost" data-act="map" aria-label="' + h(t('map')) + '">' + icon('map') + '</button></div>';
    var rail = '<div class="rail" aria-hidden="true">' + E.STEP_ORDER.map(function (s) {
      var cls = s === st ? (p.past ? 'past' : 'now') : (p.s.warp && s === '8') ? 'skip' : tr.steps.indexOf(s) >= 0 ? 'done' : '';
      if (s === '6t' || s === '7w') cls += ' sub';
      return '<i class="' + cls + '" data-s="' + Sc.stepNo(s) + '"></i>';
    }).join('') + '</div>';

    var chips = '<span class="chip" style="--tc:' + TIER_COLORS[ctx.tier] + '">' + gem(ctx.tier).replace('class="gem"', 'class="gem" style="width:14px;height:14px"') + h(tierName(ctx.tier)) + '</span>' +
      '<span class="chip ' + (p.past ? 't' : 'q') + '">' + h(p.past ? t('past_edit') : t('present')) + '</span>' +
      (ctx.mode === 'daily' ? '<span class="chip d">' + h(t('mode_daily')) + '</span>' : '') +
      (run.downUsed ? '<span class="chip e">' + h(t('assisted')) + '</span>' : '');
    var clue = assist ? '<p class="clue">' + h(I.room(st, 'c', ctx.lab)) + '</p>' : '<p class="clue terse" aria-label="' + h(I.room(st, 'c', ctx.lab)) + '">' + h(I.terse(st, ctx.lab)) + '</p>';
    var callouts = '';
    if (p.past) callouts += '<div class="callout t">' + h(t('past_banner', { room: room })) + '</div>';
    if (p.past && st === '3' && assist) callouts += '<div class="callout">' + h(t('past3_door', { door: I.opt('5', p.s.port) })) + '</div>';
    if (st === '3' && !p.past && E.phaseRequired(ctx)) callouts += '<div class="callout">' + h(t('need_phase', { v: phaseText(E.requiredPhase(ctx)) })) + '</div>';
    if (st === '7w' && ctx.tier === 3) callouts += '<div class="callout">' + h(t('need_route', { v: t(E.mustWarp(ctx) ? 'route_jump' : 'route_walk') })) + '</div>';
    if (st === '9' && assist) callouts += '<div class="callout q">' + h(t('vault_note', { a: p.s.a, b: p.s.b })) + '</div>';
    if (run.hintSteps.indexOf(st) >= 0) callouts += '<div class="callout" id="hinttext" tabindex="-1">💡 ' + h(I.room(st, 'h', ctx.lab)) + '</div>';
    if (st === '1' && run.actions.length === 0 && !S.settings.seenHowto) callouts += '<div class="callout q">' + h(t('pick_prompt')) + ' → ' + h(t('confirm')) + '. ' + h(t('not_counted')) + '</div>';
    if (st === '1' && run.attempt > 1 && S.progress.lastCause && result === null) callouts += '<div class="callout" style="border-left-color:var(--e)">' + h(ctx.tier <= 2 ? t('last_cause', { room: S.progress.lastCause }) : t('fail_category') + ' · ' + t('cat_' + E.causeCategory(S.progress.lastCause))) + '</div>';

    var compText = comp ? t('comp')[comp] : (S.profile.style ? t('style_lines')[S.profile.style] : c.line[L]);
    var dockSec = '<section class="panel dock" id="dock">' + dockHtml() + '</section>', wide = isWide();
    var stage = '<div class="stage"><div class="scene' + (p.past ? ' past' : '') + '" id="scene" data-scene>' + sceneSvg() + '</div>' +
      '<section class="panel room-card"><div class="room-head">' + chips + '</div>' +
      '<h1 class="room-title" id="roomtitle" tabindex="-1">' + h(I.room(st, 't', ctx.lab)) + '</h1>' + clue + callouts +
      '<div class="companion"><img src="' + charImg(S.profile.character) + '" alt="" width="40" height="40"><p><b style="color:var(--q)">' + h(c.name[L]) + '</b> · ' + h(compText) + '</p></div></section>' +
      (wide ? '' : dockSec) + '</div>';
    var side = '<aside class="side">' + (wide ? dockSec : '') + '<section class="panel side-card"><p class="label">' + h(t('map_title')) + '</p>' + mapSvg() + '<p class="fine" style="margin:8px 0 0">' + h(t('map_legend')) + '</p></section>' +
      '<section class="panel side-card"><p class="label">' + h(t('log_title')) + '</p>' + logHtml(logs) + '</section></aside>';
    return '<main class="play">' + hud + rail + stage + side + '</main>';
  }
  function mapSvg(cause) {
    var tr = trail(), p = tr.p, st = p.step, room = parseInt(st, 10), live = !(p.done || p.error);
    var subState = function (s) { return live && st === s && !p.past ? 'cur' : tr.steps.indexOf(s) >= 0 ? 'vis' : ''; };
    return Sc.causalMap({ title: t('map_title'), current: live && st !== '6t' && st !== '7w' ? room : 0, visited: tr.visited, skipped: p.s.warp ? [8] : [], values: mapValues(p.s), cause: cause || 0, sub: { T: subState('6t'), W: subState('7w') } });
  }
  function logHtml(logs) {
    if (!logs.length) return '<p class="fine">' + h(t('log_empty')) + '</p>';
    return '<ol class="log">' + logs.map(function (l) { return '<li class="k-' + l.kind + '"><b>' + l.no + '</b><span>' + h(l.text) + '</span></li>'; }).join('') + '</ol>';
  }

  function updatePlay(focusDock) {
    var sc = document.getElementById('scene'), dock = document.getElementById('dock');
    if (sc) sc.innerHTML = sceneSvg();
    if (dock) dock.innerHTML = dockHtml();
    if (focusDock) { var b = dock && dock.querySelector('[data-act="pick"][data-v="' + focusDock + '"]'); if (b) b.focus({ preventScroll: true }); }
  }

  function renderResult() {
    var r = result, ctx = r.ctx, out = '';
    if (r.ok) {
      var promoBanner = r.promo === 'promoted' ? '<div class="banner d">' + h(t('promoted', { tier: tierName(ctx.tier + 1) })) + '</div>' :
        r.promo === 'master' ? '<div class="banner d">★ ' + h(t('master')) + '</div>' :
          r.promo === 'down' ? '<div class="banner n">' + h(t('promo_blocked_down')) + '</div>' : '<div class="banner n">' + h(t('not_promoted')) + '</div>';
      var predText = r.pred === true ? t('pred_ok') : r.pred === false ? t('pred_bad') : t('pred_none');
      out += '<main class="result"><section class="panel result-hero win">' +
        '<div class="row" style="justify-content:center"><span class="chip" style="color:' + TIER_COLORS[ctx.tier] + '">' + gem(ctx.tier).replace('class="gem"', 'class="gem" style="width:14px;height:14px"') + h(tierName(ctx.tier)) + '</span><span class="chip">' + h(labName(ctx.lab)) + '</span>' + (ctx.mode === 'daily' ? '<span class="chip d">' + h(t('mode_daily')) + '</span>' : '') + '</div>' +
        '<h1 tabindex="-1" id="resulttitle">' + h(t('win_title')) + '</h1><p class="muted" style="margin:0">' + h(t('win_sub')) + '</p>' +
        '<div class="score-big">' + r.score.total + '<small>/100</small></div><p class="fine" style="margin:0">' + h(t('score')) + ' · ' + h(t('no_time')) + '</p>' +
        '<div class="bars">' + [[t('score_escape'), 60, 60], [t('score_eff'), r.score.efficiency, 20], [t('score_hint'), r.score.hints, 20]].map(function (b) {
          return '<div class="bar"><span style="background:none;height:auto;color:var(--text-2)">' + h(b[0]) + '</span><span><i style="width:' + (b[1] / b[2] * 100) + '%"></i></span><b>' + b[1] + '</b></div>';
        }).join('') + '</div></section>';
      var extras = [];
      if (r.labUnlocked) extras.push('🔓 ' + h(t('lab_unlocked', { lab: t('lab_mirror') })));
      if (r.newRoute) extras.push('✦ ' + h(t('new_route')) + ' · ' + h(t('routes')[r.route]));
      out += promoBanner.replace('</div>', (extras.length ? '<div class="banner-extra">' + extras.join('<br>') + '</div>' : '') + '</div>');
      out += '<section class="metrics">' +
        '<div class="metric"><small>' + h(t('actions')) + '</small><b>' + r.actions.length + '</b> <span class="fine">' + h(t('min_actions', { n: r.score.min })) + '</span></div>' +
        '<div class="metric"><small>' + h(t('route')) + '</small><b>' + h(t('routes')[r.route]) + '</b><br><span class="fine">' + h(t('routes_d')[r.route]) + '</span></div>' +
        '<div class="metric"><small>' + h(t('prediction')) + '</small><b>' + h(predText) + '</b></div>' +
        '<div class="metric"><small>' + h(t('st_attempts')) + '</small><b>' + r.attempt + '</b></div>' +
        '<div class="metric"><small>' + h(t('play_time')) + '</small><b>' + h(fmtTime(r.ms)) + '</b> <span class="fine">' + h(t('fails_n', { n: r.attempt - 1 })) + '</span></div></section>';
      var next = r.promo === 'promoted' && ctx.tier < 4;
      out += '<section class="actions-row">' +
        (next ? '<button class="btn primary xl" data-act="nexttier">' + icon('play') + h(t('next_tier', { tier: tierName(ctx.tier + 1) })) + '</button>' : '<button class="btn primary xl" data-act="newrun">' + icon('play') + h(t('new_run')) + ' <span class="k">N</span></button>') +
        '<button class="btn" data-act="card">' + icon('download') + h(t('save_card')) + '</button>' +
        '<button class="btn" data-act="share">' + icon('share') + h(t('share')) + '</button>' +
        '<button class="btn" data-act="copycode">' + icon('copy') + h(t('copy_code')) + ' · ' + h(r.rec.code) + '</button>' +
        '<button class="btn" data-act="json">' + icon('shield') + h(t('export_json')) + '</button>' +
        '<button class="btn ghost" data-act="home">' + icon('home') + h(t('home')) + '</button></section>';
      out += '<p class="verify">' + icon('shield') + ' ' + h(r.verify.ok ? t('verify_ok', { h: r.hash }) : t('verify_bad')) + ' · ' + h(t('local_note')) + '</p>';
      out += '<div id="copyfallback"></div></main>';
    } else {
      var tier = ctx.tier, cause = r.cause;
      var causeBox = tier <= 2 ?
        '<div class="cause-box"><div class="cause-no">' + (cause < 10 ? '0' : '') + cause + '</div><div><small class="muted">' + h(t('fail_cause')) + '</small><div style="font-weight:800;font-size:1.1em">' + h(I.room(String(cause), 't', ctx.lab)) + '</div><div class="fine" style="margin-top:4px">' + h(tier <= 1 ? I.room(String(cause), 'h', ctx.lab) : t('fail_review')) + '</div>' + (cause === 3 && r.actions.indexOf('past3') >= 0 ? '<div class="fine" style="margin-top:6px;color:#FFE7C2">' + h(t('cause_past3')) + '</div>' : '') + '</div></div>' :
        '<div class="cause-box"><div class="cause-no">?</div><div><small class="muted">' + h(t('fail_category')) + '</small><div style="font-weight:800;font-size:1.1em">' + h(t('cat_' + E.causeCategory(cause))) + '</div><div class="fine" style="margin-top:4px">' + h(t('fail_review')) + '</div></div></div>';
      out += '<main class="result"><section class="panel result-hero fail"><div class="row" style="justify-content:center"><span class="chip">' + h(tierName(tier)) + '</span><span class="chip">' + h(labName(ctx.lab)) + '</span><span class="chip">' + h(t('attempt_n', { n: r.attempt })) + '</span></div>' +
        '<h1 tabindex="-1" id="resulttitle">' + h(t('fail_title')) + '</h1><p class="muted" style="margin:0">' + h(t('fail_sub')) + '</p>' + causeBox +
        '<p class="fine" style="margin:0">' + h(t('play_time') + ' · ' + fmtTime(r.ms) + ' · ' + t('attempt_n', { n: r.attempt })) + '</p></section>';
      out += '<section class="actions-row"><button class="btn primary xl" data-act="retry">' + icon('retry') + '<span>' + h(t('retry_same')) + '<span class="cta-sub">' + h(t('retry_note')) + '</span></span> <span class="k">R</span></button>' +
        '<button class="btn" data-act="reviewmap">' + icon('map') + h(t('map_title')) + '</button>' +
        (canDowngrade() ? '<button class="btn" data-act="downgrade">' + icon('down') + '<span>' + h(t('downgrade')) + '<span class="cta-sub">' + h(t('downgrade_d')) + '</span></span></button>' : '') +
        '<button class="btn ghost" data-act="home">' + icon('home') + h(t('home')) + '</button></section></main>';
    }
    return topbar() + out;
  }

  function render(enter) {
    applySettings();
    var html = view === 'play' ? renderPlay() : view === 'result' ? renderResult() : renderHome();
    $app.innerHTML = html;
    if (view === 'play') {
      var sc = document.getElementById('scene');
      if (enter && sc && sc.firstChild) sc.firstChild.classList.add('enter');
      if (enter) { var tt = document.getElementById('roomtitle'); if (tt) { tt.focus({ preventScroll: true }); announce(tt.textContent); } window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); }
    } else if (view === 'result' && enter) {
      var rt = document.getElementById('resulttitle'); if (rt) rt.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  /* ---------- sheets & dialogs ---------- */
  var sheetEl = null, sheetOpener = null, sheetName = null;
  function openSheet(name, title, body, opts) {
    closeSheet(true);
    opts = opts || {};
    sheetOpener = document.activeElement; sheetName = name;
    var wrap = document.createElement('div');
    wrap.className = 'sheet-wrap' + (opts.dialog ? ' dialog' : '');
    wrap.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheettitle"><div class="sheet-grip"></div><div class="sheet-head"><h2 id="sheettitle">' + h(title) + '</h2><button class="btn icon-btn ghost" data-act="closesheet" aria-label="' + h(t('close')) + '">' + icon('close') + '</button></div><div class="sheet-body">' + body + '</div></div>';
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closeSheet(); });
    document.body.appendChild(wrap);
    sheetEl = wrap;
    var f = wrap.querySelector(opts.focus || '.sheet-body button, .sheet-body input, .sheet-body select, [data-act="closesheet"]');
    if (f) f.focus({ preventScroll: true });
  }
  function closeSheet(silent) {
    if (!sheetEl) return;
    sheetEl.remove(); sheetEl = null; sheetName = null;
    if (!silent && sheetOpener && document.contains(sheetOpener)) sheetOpener.focus({ preventScroll: true });
  }
  var dialogOk = null;
  function confirmDialog(title, body, okLabel, onOk, danger) {
    dialogOk = onOk;
    openSheet('dialog', title, '<p style="margin:0;color:var(--text-2)">' + nl(body) + '</p><div class="actions-row"><button class="btn ghost" data-act="closesheet">' + h(t('cancel')) + '</button><button class="btn ' + (danger ? 'danger' : 'primary') + '" data-act="dialogok">' + h(okLabel || t('ok')) + '</button></div>', { dialog: true, focus: '[data-act="dialogok"]' });
  }

  function sw(name, on) { return '<button class="switch" role="switch" data-act="toggle" data-v="' + name + '" aria-checked="' + (!!on) + '" aria-label="' + h(t(name === 'motion' ? 'motion' : name)) + '"></button>'; }
  function settingsBody() {
    var st = S.settings;
    return '<div>' +
      '<div class="setting"><label for="langsel">' + icon('globe') + ' ' + h(t('language')) + '</label><select id="langsel" class="select" data-act="lang">' + I.LANGS.map(function (l) { return '<option value="' + l + '"' + (I.lang === l ? ' selected' : '') + '>' + h(I.strings[l].lang_name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="setting"><span>' + h(t('text_size')) + '</span><div class="segmented">' + [['0', 'text_normal'], ['1', 'text_large']].map(function (o) { return '<button data-act="large" data-v="' + o[0] + '" aria-pressed="' + (String(+!!st.large) === o[0]) + '">' + h(t(o[1])) + '</button>'; }).join('') + '</div></div>' +
      '<div class="setting"><span>' + h(t('motion')) + '</span>' + sw('motion', reduceMotion()) + '</div>' +
      '<div class="setting"><span>' + h(t('contrast')) + '</span>' + sw('contrast', st.contrast) + '</div>' +
      '<div class="setting"><span>' + h(t('view')) + '</span><div class="segmented">' + [['3d', 'view_3d'], ['2d', 'view_2d']].map(function (o) { return '<button data-act="viewmode" data-v="' + o[0] + '" aria-pressed="' + (st.view === o[0]) + '">' + h(t(o[1])) + '</button>'; }).join('') + '</div></div>' +
      '<div class="setting"><span>' + h(t('sound')) + '</span>' + sw('sound', st.sound) + '</div>' +
      '<div class="setting"><span>' + h(t('music')) + '</span>' + sw('music', st.music) + '</div>' +
      '<div class="setting"><label for="vol">' + h(t('volume')) + '</label><input id="vol" type="range" min="0" max="100" value="' + Math.round(st.volume * 100) + '" data-act="volume"></div>' +
      '<div class="setting"><span>' + h(t('haptics')) + '</span>' + sw('haptics', st.haptics) + '</div>' +
      '</div><p class="fine">' + h(t('keys_help')) + '</p><button class="btn danger" data-act="reset">' + h(t('reset')) + '</button>';
  }
  function characterBody() {
    var L = LI();
    return '<p class="fine" style="margin:0">' + h(t('character_note')) + '</p><div class="chars">' + CHARS.map(function (c, i) {
      return '<button class="char" data-act="pickchar" data-v="' + i + '" aria-pressed="' + (S.profile.character === i) + '"><img src="' + charImg(i) + '" alt="" loading="lazy" width="160" height="160"><b>' + h(c.name[L]) + '</b><small>' + h(c.role[L]) + '</small></button>';
    }).join('') + '</div>' +
      '<label class="fine" for="nick" style="display:grid;gap:6px;color:var(--text-2)"><b>' + h(t('nickname')) + '</b><input id="nick" class="input" maxlength="20" autocomplete="off" placeholder="' + h(t('nickname_ph')) + '" value="' + h(S.profile.nickname) + '" data-act="nick"></label>' +
      '<div style="display:grid;gap:6px"><b class="fine" style="color:var(--text-2)">' + h(t('style')) + '</b><div class="seg">' + t('styles').map(function (s, i) {
        return '<button class="opt-card" data-act="style" data-v="' + i + '" aria-pressed="' + (S.profile.style === i) + '"><b>' + h(s) + '</b>' + (i ? '<small>' + h(t('style_lines')[i]) + '</small>' : '') + '</button>';
      }).join('') + '</div><p class="fine" style="margin:0">' + h(t('style_note')) + '</p></div>';
  }
  var recTab = 'rank', recFilter = { lab: 'origin', tier: 0, mode: 'standard', metric: 'score' };
  function recordsBody() {
    var tabs = ['rank', 'ach', 'codex', 'stats'];
    var out = '<div class="tabs" role="tablist">' + tabs.map(function (k) { return '<button role="tab" data-act="rectab" data-v="' + k + '" aria-selected="' + (recTab === k) + '">' + h(t('tab_' + k)) + '</button>'; }).join('') + '</div>';
    if (recTab === 'rank') {
      var f = recFilter;
      out += '<div class="row">' +
        '<select class="select" data-act="recf" data-k="lab" aria-label="' + h(t('lab')) + '">' + E.LAB_IDS.map(function (l) { return '<option value="' + l + '"' + (f.lab === l ? ' selected' : '') + '>' + h(labName(l)) + '</option>'; }).join('') + '</select>' +
        '<select class="select" data-act="recf" data-k="tier" aria-label="' + h(t('tier')) + '">' + [0, 1, 2, 3, 4].map(function (i) { return '<option value="' + i + '"' + (f.tier === i ? ' selected' : '') + '>' + h(tierName(i)) + '</option>'; }).join('') + '</select>' +
        '<select class="select" data-act="recf" data-k="mode" aria-label="' + h(t('mode')) + '">' + ['standard', 'daily'].map(function (m) { return '<option value="' + m + '"' + (f.mode === m ? ' selected' : '') + '>' + h(t('mode_' + m)) + '</option>'; }).join('') + '</select>' +
        '<select class="select" data-act="recf" data-k="metric" aria-label="' + h(t('metric')) + '">' + ['score', 'actions', 'pred', 'space'].map(function (m) { return '<option value="' + m + '"' + (f.metric === m ? ' selected' : '') + '>' + h(t('m_' + m)) + '</option>'; }).join('') + '</select></div>';
      var val = function (r) { return f.metric === 'actions' ? r.actions : f.metric === 'pred' ? (r.pred === true ? 1 : 0) : f.metric === 'space' ? r.space : r.score; };
      var rows = S.records.filter(function (r) { return !r.assisted && r.lab === f.lab && r.tier === f.tier && r.mode === f.mode && (f.mode !== 'daily' || r.day === utcDay()) && (f.metric !== 'pred' || r.pred === true); });
      rows.sort(function (a, b) { return f.metric === 'actions' ? val(a) - val(b) || b.score - a.score : val(b) - val(a) || a.actions - b.actions; });
      rows = rows.slice(0, 10);
      if (!rows.length) out += '<p class="fine">' + h(t('no_records')) + '</p>';
      else {
        var L = LI(), pos = 0, prev = null;
        out += '<ol class="rank-list">' + rows.map(function (r, i) {
          if (val(r) !== prev) { pos = i + 1; prev = val(r); }
          var ch = CHARS[r.char] || CHARS[0];
          return '<li><span class="pos">' + pos + '</span><img src="' + charImg(r.char || 0) + '" alt=""><span><b>' + h(r.nick || ch.name[L]) + '</b><br><span class="meta">' + h(t('routes')[r.route] + ' · ' + t('actions_n', { n: r.actions }) + (r.ms ? ' · ' + fmtTime(r.ms) : '') + ' · ' + new Date(r.ts).toLocaleDateString(I.htmlLang())) + '</span></span><span class="val">' + val(r) + '</span></li>';
        }).join('') + '</ol>';
      }
      out += '<p class="fine" style="margin:0">' + h(t('rank_note')) + '</p>';
    } else if (recTab === 'ach') {
      var A2 = t('ach');
      out += '<div class="ach-grid">' + Object.keys(A2).map(function (k) {
        var on = !!S.ach[k];
        return '<div class="ach' + (on ? ' on' : '') + '"><div class="medal">' + (on ? '★' : '?') + '</div><div><b>' + h(A2[k][0]) + '</b><small>' + h(A2[k][1]) + '</small></div></div>';
      }).join('') + '</div>';
    } else if (recTab === 'codex') {
      out += '<p class="fine" style="margin:0">' + h(t('codex_note')) + '</p>';
      E.LAB_IDS.forEach(function (l) {
        var cx = S.codex[l] || {};
        out += '<p class="label" style="margin:6px 0 0">' + h(labName(l)) + '</p><div class="codex">' + ['NS', 'NT', 'WS', 'WT'].map(function (rt) {
          var on = !!cx[rt];
          return '<div class="route' + (on ? ' on' : '') + '"><span class="glyph">' + (rt[0] === 'W' ? '⟿' : '→') + (rt[1] === 'T' ? '↺' : '') + '</span><b>' + h(on ? t('routes')[rt] : t('codex_hidden')) + '</b><small>' + h(on ? t('routes_d')[rt] + ' · ×' + cx[rt] : '') + '</small></div>';
        }).join('') + '</div>';
      });
    } else {
      var best = S.records.reduce(function (m, r) { return r.assisted ? m : Math.max(m, r.score); }, 0);
      var found = E.LAB_IDS.reduce(function (n, l) { return n + Object.keys(S.codex[l] || {}).length; }, 0);
      out += '<div class="stats">' + [[t('st_escapes'), S.stats.escapes], [t('st_attempts'), S.stats.attempts], [t('st_best'), best || '—'], [t('st_routes'), found + '/8'], [t('st_master'), E.LAB_IDS.filter(function (l) { return S.progress.mastered[l]; }).length + '/2']].map(function (x) {
        return '<div class="metric"><small>' + h(x[0]) + '</small><b>' + h(x[1]) + '</b></div>';
      }).join('') + '</div>';
      var mm = S.progress.masterMs, full = E.LAB_IDS.every(function (l) { return mm[l] != null; });
      out += '<p class="label" style="margin:6px 0 0">' + h(t('time_title')) + '</p><div class="stats">' +
        E.LAB_IDS.map(function (l) {
          return '<div class="metric"><small>' + h(labName(l)) + '</small><b>' + h(fmtTime(S.stats.ms[l])) + '</b> <span class="fine">' + h(t('fails_n', { n: S.stats.labFails[l] || 0 })) + '</span>' +
            (mm[l] != null ? '<br><span class="fine">' + h(t('master_in', { v: fmtTime(mm[l]), n: S.progress.masterFails[l] || 0 })) + '</span>' : '') + '</div>';
        }).join('') +
        '<div class="metric"><small>' + h(t('full_clear')) + '</small><b>' + h(full ? fmtTime(mm.origin + mm.mirror) : '—') + '</b></div></div>' +
        '<p class="fine" style="margin:0">' + h(t('time_note')) + '</p>';
    }
    return out;
  }
  function howtoBody() {
    return '<ol class="howto" style="margin:0;padding:0">' + t('howto_steps').map(function (x) { return '<li><div><b>' + h(x[0]) + '</b><span>' + h(x[1]) + '</span></div></li>'; }).join('') + '</ol>' +
      '<div class="callout q">' + h(t('no_time')) + '</div><p class="fine" style="margin:0">' + h(t('steps_note')) + '</p>' + (window.QROOM_SINGLE ? '' : '<a class="btn" href="guide.html" target="_blank" rel="noopener">' + h(t('full_guide')) + '</a>') + '<p class="fine" style="margin:0">' + h(t('keys_help')) + '<br>' + h(t('note_science')) + '</p>';
  }
  function aboutBody() {
    return '<div style="display:flex;gap:14px;align-items:center"><div style="width:72px">' + MARK + '</div><div><b>NEVERENDING QROOM : ASCENSION</b><br><span class="fine">' + h(t('version', { v: VERSION, r: E.RULES_VERSION })) + '</span></div></div>' +
      '<div class="callout q">' + h(t('privacy')) + '</div><p class="fine" style="margin:0">' + h(t('disclaimer')) + '</p><p class="fine" style="margin:0">' + h(t('credits')) + '</p>';
  }
  function codeBody(prefill) {
    return '<p style="margin:0;color:var(--text-2)">' + h(t('code_body')) + '</p><input id="codein" class="input" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="' + h(t('code_ph')) + '" value="' + h(prefill || '') + '" style="font:700 1.2em var(--font-display);letter-spacing:.08em;text-transform:uppercase"><p id="codemsg" class="fine" style="margin:0;color:var(--e)" role="status"></p><button class="btn primary xl" data-act="playcode">' + icon('play') + h(t('code_play')) + '</button>';
  }
  function pauseBody() {
    return '<div class="actions-row" style="grid-template-columns:1fr">' +
      '<button class="btn primary xl" data-act="closesheet">' + icon('play') + h(t('continue_run')) + '</button>' +
      '<button class="btn" data-act="restartsame">' + icon('retry') + h(t('restart')) + '</button>' +
      (canDowngrade() ? '<button class="btn" data-act="downgrade">' + icon('down') + '<span>' + h(t('downgrade')) + '<span class="cta-sub">' + h(t('downgrade_d')) + '</span></span></button>' : '') +
      '<button class="btn" data-act="howto">' + icon('help') + h(t('howto')) + '</button>' +
      '<button class="btn" data-act="settings">' + icon('gear') + h(t('settings')) + '</button>' +
      '<button class="btn ghost" data-act="quit">' + icon('home') + h(t('home')) + '</button></div>';
  }
  function mapSheetBody(cause) {
    return mapSvg(cause) + '<p class="fine" style="margin:0">' + h(t('map_legend')) + '</p><p class="label" style="margin:0">' + h(t('log_title')) + '</p>' + logHtml(buildLog());
  }

  function refreshSheet() {
    if (!sheetEl) return;
    var body = sheetEl.querySelector('.sheet-body'), head = sheetEl.querySelector('#sheettitle');
    var y = sheetEl.querySelector('.sheet').scrollTop;
    var map = { settings: [t('settings_title'), settingsBody], character: [t('character_title'), characterBody], records: [t('records'), recordsBody], howto: [t('howto_title'), howtoBody], about: [t('about_title'), aboutBody] };
    if (map[sheetName]) { head.textContent = map[sheetName][0]; body.innerHTML = map[sheetName][1](); sheetEl.querySelector('.sheet').scrollTop = y; }
  }

  /* ---------- sharing ---------- */
  function shareText(r) {
    var base = t('share_text', { lab: labName(r.ctx.lab), tier: tierName(r.ctx.tier), score: r.score.total, route: t('routes')[r.route], actions: r.actions.length, code: r.rec.code });
    if (/^https?:$/.test(location.protocol) && !window.QROOM_SINGLE) base += '\n' + location.origin + location.pathname + '#c=' + r.rec.code;
    return base;
  }
  function copy(text) {
    function fallback() {
      var box = document.getElementById('copyfallback');
      if (box) { box.innerHTML = '<p class="fine">' + h(t('copy_failed')) + '</p><textarea class="copybox" readonly>' + h(text) + '</textarea>'; var ta = box.querySelector('textarea'); ta.focus(); ta.select(); }
      else toast(h(t('copy_failed')));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(icon('check') + h(t('copied')), 'q'); }, fallback);
    else fallback();
  }
  function cardData(r) {
    var L = LI();
    return {
      img: charImg(S.profile.character), lab: labName(r.ctx.lab).toUpperCase(), tier: tierName(r.ctx.tier) + ' · ' + t('tier_sub')[r.ctx.tier], tierColor: TIER_COLORS[r.ctx.tier],
      score: r.score.total, route: t('routes')[r.route], actions: r.actions.length, prediction: r.pred === true ? t('pred_ok') : r.pred === false ? t('pred_bad') : t('pred_none'),
      code: r.rec.code, nickname: S.profile.nickname, labels: { route: t('route'), actions: t('actions'), min: t('min_actions', { n: r.score.min }), prediction: t('prediction'), noTime: t('no_time') }, L: L
    };
  }
  function anchorDownload(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  // Inside a sandboxed host (claude.ai artifact) plain downloads are blocked: use the host's save API when it exists.
  var hostDownloads = null;
  if (window.QROOM_SINGLE && window.claude && typeof window.claude.use === 'function') {
    try { window.claude.use('downloads').then(function (ns) { hostDownloads = ns; }, function () { }); } catch (e) { }
  }
  function saveFile(blob, name) {
    if (hostDownloads) {
      hostDownloads.save({ filename: name, data: blob }).then(function () { toast(icon('check') + h(t('saved')), 'q'); }, function (err) {
        if (!err || err.code !== 'declined') toast(h(t('save_fail')), 'e');
      });
      return;
    }
    anchorDownload(blob, name); toast(icon('check') + h(t('saved')), 'q');
  }
  function saveCard() { Card.draw(cardData(result)).then(function (c) { saveFile(c.blob, 'neverending-qroom-' + result.rec.code + '.png'); }); }
  function share() {
    var text = shareText(result);
    if (navigator.share) {
      Card.draw(cardData(result)).then(function (c) {
        var data = { title: 'NEVERENDING QROOM', text: text };
        try { var file = new File([c.blob], 'neverending-qroom.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file]; } catch (e) { }
        navigator.share(data).catch(function (e) { if (!e || e.name !== 'AbortError') copy(text); });
      });
    } else copy(text);
  }
  function exportJson() {
    var r = result;
    var ev = {
      schema: 2, brand: 'NEVERENDING QROOM', app: VERSION, rulesVersion: E.RULES_VERSION, verification: 'LOCAL_UNVERIFIED', challenge: r.rec.code,
      context: r.ctx, actions: r.actions, hintsUsed: r.hintsUsed, prediction: r.pred, route: r.route, score: r.score, stateHash: r.hash,
      assisted: !!(r.downUsed || r.practice), result: 'escape', replay: { ok: r.verify.ok, route: r.verify.route }
    };
    saveFile(new Blob([JSON.stringify(ev, null, 2)], { type: 'application/json' }), 'neverending-qroom-run-' + r.rec.code + '.json');
  }

  function playCode() {
    var inp = document.getElementById('codein'), msg = document.getElementById('codemsg');
    var c = E.decodeChallenge(inp && inp.value);
    if (!c || !E.validContext(c)) { msg.textContent = t('code_invalid'); A.play('error'); return; }
    var practice = !S.progress.labs[c.lab] || c.tier > (S.progress.unlocked[c.lab] || 0);
    closeSheet(true);
    if (practice) toast(h(t('code_locked')), '', 3600);
    startRun(c, { practice: practice });
  }

  /* ---------- events ---------- */
  function act(name, el, e) {
    var v = el && el.getAttribute('data-v');
    if (view === 'play' && run) clock();
    A.unlock();
    switch (name) {
      case 'home': if (e) e.preventDefault(); if (view === 'play') return act('quit'); view = 'home'; render(); break;
      case 'start': A.play('tap'); startRun(newCtx(home.lab, home.mode, home.tier)); break;
      case 'continue': var sr = loadSavedRun(); if (sr) resumeRun(sr); break;
      case 'lab': if (!S.progress.labs[v]) { toast(h(t('lab_locked'))); A.play('error'); return; } home.lab = v; home.tier = Math.min(S.progress.lastTier[v] || 0, S.progress.unlocked[v] || 0); A.play('tap'); render(); break;
      case 'mode': home.mode = v; A.play('tap'); render(); break;
      case 'tier': var ti = +v; if (ti > (S.progress.unlocked[home.lab] || 0)) { toast(h(t('tier_locked') + ' · ' + t('tier_goal')[ti - 1])); A.play('error'); return; } home.tier = ti; A.play('pick', ti); render(); break;
      case 'pick': setPick(v, 'dock'); break;
      case 'predict': predict(v); break;
      case 'confirm': commit(); break;
      case 'hint': useHint(); break;
      case 'map': openSheet('map', t('map_title'), mapSheetBody()); break;
      case 'reviewmap': openSheet('map', t('map_title'), mapSheetBodyResult()); break;
      case 'pause': openSheet('pause', t('menu'), pauseBody()); break;
      case 'restartsame': confirmDialog(t('restart_title'), t('restart_body'), t('restart'), function () { clock(); startRun(run.ctx, { attempt: run.attempt + 1, downUsed: run.downUsed, practice: run.practice, ms: run.ms }); }); break;
      case 'quit': closeSheet(true); clock(true); saveRun(); view = 'home'; run = null; render(); toast(h(t('quit_body')), '', 2400); break;
      case 'downgrade': closeSheet(true); downgrade(); break;
      case 'retry': retrySame(); break;
      case 'newrun': startRun(newCtx(result.ctx.lab, result.ctx.mode, Math.min(result.ctx.tier, S.progress.unlocked[result.ctx.lab]))); break;
      case 'nexttier': startRun(newCtx(result.ctx.lab, result.ctx.mode, result.ctx.tier + 1)); break;
      case 'card': saveCard(); break;
      case 'share': share(); break;
      case 'copycode': copy(shareText(result)); break;
      case 'json': exportJson(); break;
      case 'settings': openSheet('settings', t('settings_title'), settingsBody()); break;
      case 'character': openSheet('character', t('character_title'), characterBody()); break;
      case 'records': recFilter.lab = home.lab; recFilter.tier = Math.min(home.tier, 4); recFilter.mode = home.mode; openSheet('records', t('records'), recordsBody()); break;
      case 'howto': S.settings.seenHowto = true; persist('settings'); openSheet('howto', t('howto_title'), howtoBody()); break;
      case 'about': openSheet('about', t('about_title'), aboutBody()); break;
      case 'code': openSheet('code', t('code_title'), codeBody(), { focus: '#codein' }); break;
      case 'playcode': playCode(); break;
      case 'install': if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; render(); } break;
      case 'closesheet': closeSheet(); break;
      case 'dialogok': var fn = dialogOk; dialogOk = null; closeSheet(true); if (fn) fn(); break;
      case 'toggle':
        if (v === 'motion') S.settings.motion = !reduceMotion();
        else S.settings[v] = !S.settings[v];
        persist('settings'); applySettings(); if (v === 'sound' || v === 'music') A.unlock(); A.play('tap'); refreshSheet(); rerenderBehind(); break;
      case 'large': S.settings.large = v === '1'; persist('settings'); applySettings(); refreshSheet(); rerenderBehind(); break;
      case 'viewmode': S.settings.view = v; persist('settings'); refreshSheet(); rerenderBehind(); break;
      case 'pickchar': S.profile.character = +v; persist('profile'); A.play('pick', +v); refreshSheet(); rerenderBehind(); break;
      case 'style': S.profile.style = +v; persist('profile'); A.play('tap'); refreshSheet(); rerenderBehind(); break;
      case 'rectab': recTab = v; refreshSheet(); break;
      case 'reset': confirmDialog(t('reset_title'), t('reset_body'), t('reset'), function () { St.reset(); location.reload(); }, true); break;
    }
  }
  function mapSheetBodyResult() {
    if (!result) return '';
    var saveRunRef = run;
    run = { ctx: result.ctx, actions: result.actions, hintsUsed: 0, hintSteps: [], prediction: null, attempt: result.attempt };
    var body = mapSvg(result.ok ? 0 : (result.ctx.tier <= 2 ? result.cause : 0)) + '<p class="label" style="margin:0">' + h(t('log_title')) + '</p>' + logHtml(buildLog());
    run = saveRunRef;
    return body;
  }
  function rerenderBehind() {
    var y = window.scrollY;
    applySettings();
    $app.innerHTML = view === 'play' ? renderPlay() : view === 'result' ? renderResult() : renderHome();
    window.scrollTo(0, y);
  }

  document.addEventListener('click', function (e) {
    var hsEl = e.target.closest && e.target.closest('[data-pick]');
    if (hsEl && view === 'play') { setPick(hsEl.getAttribute('data-pick'), 'scene'); return; }
    var el = e.target.closest && e.target.closest('[data-act]');
    if (!el || el.tagName === 'SELECT' || el.tagName === 'INPUT') return;
    if (el.getAttribute('aria-disabled') === 'true' && ['lab', 'tier'].indexOf(el.getAttribute('data-act')) < 0) return;
    act(el.getAttribute('data-act'), el, e);
  });
  document.addEventListener('change', function (e) {
    var el = e.target, a = el.getAttribute && el.getAttribute('data-act');
    if (a === 'lang') { S.settings.lang = el.value; persist('settings'); applySettings(); refreshSheet(); rerenderBehind(); }
    else if (a === 'recf') { var k = el.getAttribute('data-k'); recFilter[k] = k === 'tier' ? +el.value : el.value; refreshSheet(); }
  });
  document.addEventListener('input', function (e) {
    var el = e.target, a = el.getAttribute && el.getAttribute('data-act');
    if (a === 'volume') { S.settings.volume = (+el.value) / 100; persist('settings'); A.configure(S.settings); }
    else if (a === 'nick') { S.profile.nickname = el.value.slice(0, 20); persist('profile'); }
  });
  document.addEventListener('keydown', function (e) {
    if (view === 'play' && run) clock();
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) {
      if (e.key === 'Enter' && e.target.id === 'codein') playCode();
      if (e.key === 'Escape') closeSheet();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (sheetEl) {
      if (e.key === 'Escape') { e.preventDefault(); closeSheet(); }
      else if (e.key === 'Tab') trapFocus(e);
      return;
    }
    var k = e.key;
    if (view === 'play' && run && !exiting) {
      var p = prog(), st = p.step;
      if (/^[1-4]$/.test(k)) {
        var idx = +k - 1;
        if (st === '5' && !p.past && run.prediction === null) { var pc = ['L', 'R', 'unstable'][idx]; if (pc) predict(pc); }
        else if (E.OPTS[st][idx]) setPick(E.OPTS[st][idx], 'dock');
        e.preventDefault();
      } else if (k === 'Enter' && (pick || st === '10') && !(document.activeElement && document.activeElement.tagName === 'BUTTON' && document.activeElement.getAttribute('data-act') !== 'confirm' && document.activeElement.getAttribute('data-act') !== 'pick')) { e.preventDefault(); commit(); }
      else if (k === 'h' || k === 'H') useHint();
      else if (k === 'm' || k === 'M') act('map');
      else if (k === 'Escape') act('pause');
    } else if (view === 'result' && result) {
      if ((k === 'r' || k === 'R') && !result.ok) retrySame();
      else if (k === 'n' || k === 'N') act('newrun');
      else if (k === 'Escape') act('home');
    }
  });
  function trapFocus(e) {
    var f = sheetEl.querySelectorAll('button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  document.addEventListener('visibilitychange', function () {
    if (view === 'play' && run) { if (document.hidden) { clock(true); saveRun(); } else run.since = Date.now(); }
    if (document.hidden) A.suspend(); else A.resume();
  });
  if (window.matchMedia) { try { matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function () { applySettings(); }); } catch (e) { } }
  if (window.matchMedia) { try { matchMedia('(min-width: 980px)').addEventListener('change', function () { if (view === 'play' && run) render(false); }); } catch (e) { } }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; if (view === 'home' && !sheetEl) render(); });

  /* ---------- boot ---------- */
  function boot() {
    applySettings();
    var m = /#c=([A-Za-z0-9]+)/.exec(location.hash || '');
    render();
    if (m) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } openSheet('code', t('code_title'), codeBody(m[1].toUpperCase()), { focus: '[data-act="playcode"]' }); }
    var splash = document.getElementById('splash');
    if (splash) {
      var gone = false;
      var hide = function () { if (gone) return; gone = true; splash.classList.add('out'); setTimeout(function () { splash.remove(); }, 520); };
      splash.addEventListener('click', function () { A.unlock(); A.play('signature'); hide(); });
      setTimeout(hide, reduceMotion() ? 200 : 1900);
    }
    // Offline shell on https deployments. On localhost it only runs with ?sw=1 so edits are never served stale.
    var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    if ('serviceWorker' in navigator && !window.QROOM_SINGLE) {
      if (location.protocol === 'https:' && !local || local && /[?&]sw=1/.test(location.search)) {
        var hadCtrl = !!navigator.serviceWorker.controller, swapped = false;
        navigator.serviceWorker.addEventListener('controllerchange', function () {
          if (!hadCtrl || swapped) return; swapped = true;
          if (view === 'play' && run && run.actions.length) { saveRun(); toast(h(t('update_ready')), '', 4000); }
          else location.reload();
        });
        navigator.serviceWorker.register('sw.js').catch(function () { });
      } else if (local) {
        navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister(); }); }).catch(function () { });
      }
    }
  }
  // Debug handle only for local development or an explicit ?debug=1; never on the public build by default.
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || /[?&]debug=1/.test(location.search)) {
    window.QROOM_DEBUG = { engine: E, get run() { return run; }, get state() { return S; } };
  }
  boot();
})();
