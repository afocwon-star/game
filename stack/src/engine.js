/* LUCKY STACK — the rules. Pure and deterministic: a run is a plain JSON object, every random draw comes from the
 * run's own seeded generator (run.rng), and the same seed + the same moves always give the same run.
 * No DOM, no clock. app.js shows what the events returned here say; tests/ plays it with bots. */
(function (root) {
  'use strict';
  var D = root.LS_DATA, N = D.N, NN = N * N, STONE = D.STONE;

  /* ---------- seeded random (mulberry32; the state lives in run.rng) ---------- */
  function rnd(run) {
    var t = (run.rng = (run.rng + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function pick(run, list) { return list[Math.floor(rnd(run) * list.length)]; }
  function weighted(run, list, w) {
    var sum = 0, i; for (i = 0; i < list.length; i++) sum += w(list[i]);
    var x = rnd(run) * sum; for (i = 0; i < list.length; i++) { x -= w(list[i]); if (x < 0) return list[i]; }
    return list[list.length - 1];
  }
  function hashSeed(str) { var h = 2166136261 >>> 0; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }

  /* ---------- charms ---------- */
  function has(run, id) { return active(run).some(function (c) { return c.id === id; }); }
  function charm(run, id) { var a = active(run); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  /* the boss "Seal" puts the leftmost charm to sleep */
  function active(run) { return run.boss === 'seal' && run.phase === 'play' ? run.charms.slice(1) : run.charms; }
  function owns(run, id) { return run.charms.some(function (c) { return c.id === id; }); }

  /* ---------- board ---------- */
  function fits(board, shape, r, c) {
    var s = D.SHAPE[shape]; if (r < 0 || c < 0 || r + s.h > N || c + s.w > N) return false;
    for (var i = 0; i < s.cells.length; i++) if (board[(r + s.cells[i][0]) * N + c + s.cells[i][1]]) return false;
    return true;
  }
  function fitsAnywhere(board, shape) {
    var s = D.SHAPE[shape];
    for (var r = 0; r + s.h <= N; r++) for (var c = 0; c + s.w <= N; c++) if (fits(board, shape, r, c)) return true;
    return false;
  }
  function anyFit(run) { return run.hand.some(function (p) { return p && fitsAnywhere(run.board, p.shape); }); }
  /* rows / columns that are full on `board` */
  function fullLines(board) {
    var rows = [], cols = [], r, c, full;
    for (r = 0; r < N; r++) { full = true; for (c = 0; c < N; c++) if (!board[r * N + c]) { full = false; break; } if (full) rows.push(r); }
    for (c = 0; c < N; c++) { full = true; for (r = 0; r < N; r++) if (!board[r * N + c]) { full = false; break; } if (full) cols.push(c); }
    return { rows: rows, cols: cols };
  }
  function lineCells(kind, i) { var out = []; for (var k = 0; k < N; k++) out.push(kind === 'r' ? i * N + k : k * N + i); return out; }

  /* ---------- dealing ---------- */
  function nColors(run) { return run.bag === 'prism' ? 4 : 5; }
  function goldChance(run) {
    var g = D.GOLD_CHANCE; if (run.bag === 'gold') g *= 2; if (has(run, 'magpie')) g *= 2; return Math.min(0.9, g);
  }
  function newPiece(run, shapeFilter) {
    var pool = D.SHAPES.filter(function (s) { return (run.boss !== 'heavy' || run.phase !== 'play' || s.n > 2) && (!shapeFilter || shapeFilter(s)); });
    var s = weighted(run, pool, function (x) { return x.weight; });
    var color = 1 + Math.floor(rnd(run) * nColors(run));
    var gold = -1;
    if (has(run, 'midas') || rnd(run) < goldChance(run)) gold = Math.floor(rnd(run) * s.n);
    return { shape: s.id, color: color, gold: gold };
  }
  /* a fresh hand of three. At least one piece always fits somewhere, so a hand is never dead on arrival. */
  function deal(run) {
    for (var tries = 0; tries < 30; tries++) {
      run.hand = [newPiece(run), newPiece(run), newPiece(run)];
      if (anyFit(run)) return;
    }
    // the board is nearly full: hand out the smallest pieces that still fit
    run.hand = [newPiece(run, function (s) { return s.n <= 2; }), newPiece(run, function (s) { return s.n === 1; }), newPiece(run, function (s) { return s.n <= 2; })];
  }

  /* ---------- a run ---------- */
  function niceRound(x) { var p = x >= 10000 ? 100 : x >= 1000 ? 50 : 10; return Math.round(x / p) * p; }
  function targetFor(run, round) {
    var t = D.target(round);
    if (run.bag === 'prism') t *= 1.2; else if (run.bag === 'tool') t *= 1.25;
    return niceRound(t);
  }
  /* opts: { seed, bag, pool: [charm ids the shop may offer], daily: 'YYYY-MM-DD' | null, charms: [ids to start with] } */
  function newRun(opts) {
    opts = opts || {};
    var seed = (opts.seed >>> 0) || 1;
    var run = {
      v: 1, seed: seed, rng: seed, bag: D.BAG[opts.bag] ? opts.bag : 'classic', daily: opts.daily || null,
      pool: (opts.pool || D.CHARMS.map(function (c) { return c.id; })).filter(function (id) { return D.CHARM[id]; }),
      round: 0, kind: 'small', boss: null, target: 0, score: 0, total: 0, moves: 0, movesMax: 0,
      coins: opts.bag === 'gold' ? 10 : 4, charms: [], spells: [],
      board: [], gold: [], hand: [null, null, null],
      streak: 0, miss: 0, clears: 0, stuck: false, endless: false,
      phase: 'play', shop: null, reward: null, lost: null,
      stats: { lines: 0, maxLines: 0, maxCombo: 0, flushes: 0, best: 0, perfect: 0, gold: 0, placed: 0, rounds: 0, rainbow: 0, maxCharms: 0 }
    };
    if (run.bag === 'tool') run.charms.push(mk('wrench'));
    (opts.charms || []).forEach(function (id) { if (D.CHARM[id] && !owns(run, id) && run.charms.length < D.MAX_CHARMS) run.charms.push(mk(id)); });
    startRound(run, 1);
    return run;
  }
  function mk(id) { return { id: id, m: 0, c: 0, n: 0 }; }
  function startRound(run, round) {
    run.round = round;
    run.kind = D.ROUND_KIND[(round - 1) % 3];
    run.phase = 'play'; run.shop = null; run.reward = null; run.stuck = false; run.lost = null;
    run.boss = run.kind === 'boss' ? pick(run, D.BOSSES).id : null;
    run.target = targetFor(run, round);
    run.score = 0; run.streak = 0; run.miss = 0; run.clears = 0;
    run.board = []; run.gold = [];
    for (var i = 0; i < NN; i++) { run.board.push(0); run.gold.push(0); }
    if (run.boss === 'core') [27, 28, 35, 36].forEach(function (k) { run.board[k] = STONE; });
    if (run.boss === 'stones') {
      var placed = 0;
      while (placed < 8) {
        var k = Math.floor(rnd(run) * NN);
        if (run.board[k]) continue;
        run.board[k] = STONE;
        var f = fullLines(run.board); if (f.rows.length || f.cols.length) { run.board[k] = 0; continue; }
        placed++;
      }
    }
    var m = D.MOVES;
    if (has(run, 'hourglass')) m += 3;
    if (has(run, 'cat')) m -= 3;
    if (run.boss === 'short') m -= 4;
    run.moves = run.movesMax = Math.max(6, m);
    deal(run);
  }

  /* ---------- scoring one clear ----------
   * Chips × Mult × (every ×). Returns the parts in the order the screen shows them, and what the charms learn from it.
   * Pure: it reads the run and the board before the cells vanish, and changes nothing. */
  function scoreClear(run, info) {
    var b = info.board, lines = [], i, k;
    info.rows.forEach(function (r) { lines.push({ kind: 'r', i: r, cells: lineCells('r', r) }); });
    info.cols.forEach(function (c) { lines.push({ kind: 'c', i: c, cells: lineCells('c', c) }); });
    var L = lines.length, seen = {}, cells = [];
    lines.forEach(function (ln) { ln.cells.forEach(function (x) { if (!seen[x]) { seen[x] = 1; cells.push(x); } }); });
    var chips = 0, goldN = 0, byColor = [0, 0, 0, 0, 0, 0, 0];
    cells.forEach(function (x) {
      var v = b[x]; byColor[v]++;
      if (v !== STONE) chips += D.SCORE.cell;
      if (info.gold[x]) { chips += D.SCORE.gold; goldN++; }
    });
    var combo = run.streak + 1;
    var parts = [{ k: 'base', chips: chips, mult: L * (L + 1) / 2, lines: L }];
    var mult = L * (L + 1) / 2, x = 1;
    if (combo > 1) { var cm = (combo - 1) * (has(run, 'fire') ? 2 : 1); mult += cm; parts.push({ k: 'combo', mult: cm, combo: combo }); }
    // one-colour and five-colour lines
    var flushes = 0, rainbows = 0;
    lines.forEach(function (ln) {
      var c0 = b[ln.cells[0]], mono = c0 !== STONE, set = {};
      for (k = 0; k < ln.cells.length; k++) { var v = b[ln.cells[k]]; if (v !== c0) mono = false; set[v] = 1; }
      if (mono) flushes++;
      if (set[1] && set[2] && set[3] && set[4] && set[5]) rainbows++;
    });
    if (flushes && run.boss !== 'grey') {
      var fx = has(run, 'prism') ? 3 : 2;
      for (k = 0; k < flushes; k++) { x *= fx; parts.push({ k: 'flush', x: fx }); }
    }
    var after = b.slice(); cells.forEach(function (c) { after[c] = 0; });
    var empty = after.every(function (v) { return !v; });
    if (empty) { x *= 3; chips += 100; parts.push({ k: 'perfect', chips: 100, x: 3 }); }
    var learn = [];
    // charms, left to right
    active(run).forEach(function (ch) {
      var id = ch.id, p = null;
      switch (id) {
        case 'clover': p = { mult: 4 }; break;
        case 'bell': p = { chips: 50 }; break;
        case 'gem1': case 'gem2': case 'gem3': case 'gem4': case 'gem5':
          var n = byColor[D.CHARM[id].color]; if (n) p = { chips: 12 * n }; break;
        case 'dice': p = { mult: 2 * L }; break;
        case 'frame': if (lines.some(function (ln) { return ln.i === 0 || ln.i === N - 1; })) p = { mult: 8 }; break;
        case 'target': if (lines.some(function (ln) { return ln.i === 3 || ln.i === 4; })) p = { mult: 6 }; break;
        case 'ant': if (info.pieceN && info.pieceN <= 2) p = { mult: 10 }; break;
        case 'elephant': if (info.pieceN >= 5) p = { x: 1.5 }; break;
        case 'snowball': if (ch.m) p = { mult: ch.m }; if (L >= 2) learn.push({ id: id, m: 1 }); break;
        case 'cross': if (info.rows.length && info.cols.length) p = { x: 2 }; break;
        case 'rainbow': if (rainbows) p = { x: 2 }; break;
        case 'echo': if (run.clears === 0) p = { x: 2 }; break;
        case 'broom':
          var el = 0;
          for (i = 0; i < N; i++) {
            var er = true, ec = true;
            for (k = 0; k < N; k++) { if (after[i * N + k]) er = false; if (after[k * N + i]) ec = false; }
            if (er) el++; if (ec) el++;
          }
          if (el) p = { mult: el }; break;
        case 'honey': if (ch.c) p = { chips: ch.c }; if (goldN) learn.push({ id: id, c: 10 * goldN }); break;
        case 'gear': learn.push({ id: id, n: 1 }); if (ch.n + 1 >= 4) p = { x: 4 }; break;
        case 'crown': p = { x: 1.5 }; break;
        case 'rocket': if (combo > 1) p = { x: 1 + 0.5 * (combo - 1) }; break;
        case 'cat': p = { x: 2 }; break;
      }
      if (p) { p.k = 'charm'; p.id = id; if (p.chips) chips += p.chips; if (p.mult) mult += p.mult; if (p.x) x *= p.x; parts.push(p); }
    });
    var gain = Math.floor(chips * mult * x);
    return { lines: lines, cells: cells, L: L, chips: chips, mult: mult, x: x, gain: gain, parts: parts, combo: combo,
      flushes: run.boss === 'grey' ? 0 : flushes, rawFlushes: flushes, rainbows: rainbows, perfect: empty, goldN: goldN, learn: learn };
  }

  /* what dropping hand piece `hi` at (r, c) would do — for the drag preview and for bots. Changes nothing. */
  function preview(run, hi, r, c) {
    var p = run.hand[hi]; if (!p || run.phase !== 'play' || !fits(run.board, p.shape, r, c)) return null;
    var s = D.SHAPE[p.shape], b = run.board.slice(), g = run.gold.slice(), placed = [];
    s.cells.forEach(function (q, j) { var k = (r + q[0]) * N + c + q[1]; b[k] = p.color; if (j === p.gold) g[k] = 1; placed.push(k); });
    var f = fullLines(b), sc = null;
    if (f.rows.length || f.cols.length) sc = scoreClear(run, { board: b, gold: g, rows: f.rows, cols: f.cols, pieceN: s.n });
    return { placed: placed, rows: f.rows, cols: f.cols, clear: sc, board: b, gain: s.n * D.SCORE.place + (sc ? sc.gain : 0) };
  }

  /* ---------- moves ---------- */
  function place(run, hi, r, c) {
    var pv = preview(run, hi, r, c); if (!pv) return null;
    var p = run.hand[hi], s = D.SHAPE[p.shape], ev = [];
    run.board = pv.board;
    s.cells.forEach(function (q, j) { if (j === p.gold) run.gold[(r + q[0]) * N + c + q[1]] = 1; });
    var pts = s.n * D.SCORE.place;
    run.score += pts; run.total += pts; run.moves--; run.stats.placed++;
    run.hand[hi] = null;
    ev.push({ t: 'place', hi: hi, cells: pv.placed, color: p.color, pts: pts, shape: p.shape });
    if (pv.clear) applyClear(run, pv.clear, ev);
    else { run.miss++; if (run.miss >= 3) { if (run.streak > 1) ev.push({ t: 'comboEnd' }); run.streak = 0; } }
    if (run.hand.every(function (x) { return !x; }) && run.moves > 0 && run.score < run.target) { deal(run); ev.push({ t: 'deal' }); }
    settle(run, ev);
    return ev;
  }
  function applyClear(run, sc, ev) {
    var gold = 0;
    sc.cells.forEach(function (k) { if (run.gold[k]) gold++; run.board[k] = 0; run.gold[k] = 0; });
    var gain = sc.gain, twice = has(run, 'echo') && run.clears === 0;
    sc.learn.forEach(function (l) {
      var ch = charm(run, l.id); if (!ch) return;
      if (l.m) ch.m += l.m; if (l.c) ch.c += l.c; if (l.n) ch.n = (ch.n + l.n) % 4;
    });
    var coins = gold * (has(run, 'magpie') ? 2 : 1);
    run.coins += coins;
    run.score += gain; run.total += gain;
    run.streak++; run.miss = 0; run.clears++;
    var st = run.stats;
    st.lines += sc.L; st.maxLines = Math.max(st.maxLines, sc.L); st.maxCombo = Math.max(st.maxCombo, run.streak);
    st.flushes += sc.flushes; st.rainbow += sc.rainbows; st.best = Math.max(st.best, gain); st.gold += gold; if (sc.perfect) st.perfect++;
    ev.push({ t: 'clear', rows: sc.lines.filter(function (l) { return l.kind === 'r'; }).map(function (l) { return l.i; }),
      cols: sc.lines.filter(function (l) { return l.kind === 'c'; }).map(function (l) { return l.i; }),
      cells: sc.cells, L: sc.L, chips: sc.chips, mult: sc.mult, x: sc.x, gain: gain, parts: sc.parts, combo: run.streak,
      flushes: sc.flushes, perfect: sc.perfect, coins: coins, twice: twice });
  }
  /* after any move: did the round end, or is the player stuck? */
  function settle(run, ev) {
    if (run.phase !== 'play') return;
    if (run.score >= run.target) { winRound(run, ev); return; }
    var dead = run.moves <= 0 ? 'moves' : !anyFit(run) ? 'stuck' : null;
    run.stuck = false;
    if (!dead) return;
    if (owns(run, 'feather')) {
      run.charms = run.charms.filter(function (c) { return c.id !== 'feather'; });
      for (var i = 0; i < NN; i++) { run.board[i] = 0; run.gold[i] = 0; }
      run.moves = Math.max(0, run.moves) + 6; run.movesMax = Math.max(run.movesMax, run.moves);
      deal(run);
      ev.push({ t: 'feather' });
      return;
    }
    if (run.spells.length || (dead === 'stuck' && fitsTurned(run))) { run.stuck = dead; ev.push({ t: 'stuck', why: dead }); return; }
    lose(run, dead, ev);
  }
  function lose(run, why, ev) {
    run.phase = 'over'; run.lost = why; run.stuck = false;
    ev.push({ t: 'lose', why: why });
  }
  function giveUp(run) { if (run.phase !== 'play') return null; var ev = []; lose(run, run.stuck || 'quit', ev); return ev; }

  function winRound(run, ev) {
    run.stats.rounds++;
    var left = Math.max(0, run.moves);
    var r = { base: D.REWARD[run.kind], moves: Math.min(5, Math.floor(left / 2)), interest: Math.min(has(run, 'piggy') ? 10 : 5, Math.floor(run.coins / 5)), extra: has(run, 'piggy') ? 1 : 0 };
    r.total = r.base + r.moves + r.interest + r.extra;
    run.coins += r.total; run.reward = r;
    var won = run.round === D.ROUNDS_TO_WIN && !run.endless;
    run.phase = won ? 'won' : 'shop';
    if (run.daily && won) run.phase = 'over';
    if (!won) makeShop(run);
    ev.push({ t: 'roundWin', reward: r, won: won });
  }
  /* after round 9: keep going (endless) */
  function goEndless(run) { if (run.phase !== 'won') return false; run.endless = true; run.phase = 'shop'; makeShop(run); return true; }

  /* ---------- shop ---------- */
  function cost(id) { return D.RARITY[D.CHARM[id].rar].cost; }
  function sellPrice(id) { return Math.max(1, Math.floor(cost(id) / 2)); }
  function rollCharms(run) {
    var out = [], avail = run.pool.filter(function (id) { return !owns(run, id); });
    for (var i = 0; i < 3 && avail.length; i++) {
      var id = weighted(run, avail, function (x) { return D.RARITY[D.CHARM[x].rar].weight; });
      avail.splice(avail.indexOf(id), 1);
      out.push({ id: id, cost: cost(id), sold: false });
    }
    return out;
  }
  function rollSpells(run) {
    var a = D.SPELLS.map(function (s) { return s.id; }), out = [];
    for (var i = 0; i < 2; i++) { var id = pick(run, a); a.splice(a.indexOf(id), 1); out.push({ id: id, cost: D.SPELL_COST, sold: false }); }
    return out;
  }
  function makeShop(run) { run.shop = { charms: rollCharms(run), spells: rollSpells(run), reroll: 2 }; }
  function buy(run, kind, i) {
    if (run.phase !== 'shop') return false;
    var it = (kind === 'charm' ? run.shop.charms : run.shop.spells)[i];
    if (!it || it.sold || run.coins < it.cost) return false;
    if (kind === 'charm' && (run.charms.length >= D.MAX_CHARMS || owns(run, it.id))) return false;
    if (kind === 'spell' && run.spells.length >= D.MAX_SPELLS) return false;
    run.coins -= it.cost; it.sold = true;
    if (kind === 'charm') { run.charms.push(mk(it.id)); run.stats.maxCharms = Math.max(run.stats.maxCharms, run.charms.length); }
    else run.spells.push(it.id);
    return true;
  }
  function reroll(run) {
    if (run.phase !== 'shop' || run.coins < run.shop.reroll) return false;
    run.coins -= run.shop.reroll; run.shop.reroll++;
    run.shop.charms = rollCharms(run);
    return true;
  }
  function sell(run, i) {
    if (run.phase !== 'shop' || !run.charms[i]) return false;
    run.coins += sellPrice(run.charms[i].id); run.charms.splice(i, 1);
    return true;
  }
  function moveCharm(run, from, to) {
    if (!run.charms[from] || to < 0 || to >= run.charms.length) return false;
    var c = run.charms.splice(from, 1)[0]; run.charms.splice(to, 0, c); return true;
  }
  function nextRound(run) { if (run.phase !== 'shop') return false; startRound(run, run.round + 1); return true; }

  /* ---------- hand tricks ---------- */
  function canTurn(run) { return run.phase === 'play' && has(run, 'wrench'); }
  function turnPiece(run, hi) {
    if (!canTurn(run) || !run.hand[hi]) return false;
    turn1(run.hand[hi]); settleStuck(run); return true;
  }
  function turn1(p) {
    var s0 = D.SHAPE[p.shape], s1 = D.SHAPE[D.turned(p.shape)];
    p.shape = s1.id;
    if (p.gold >= 0) { // keep the gold on the same block as it turns
      var q = s0.cells[p.gold], h = s0.h, nq = [q[1], h - 1 - q[0]];
      for (var j = 0; j < s1.cells.length; j++) if (s1.cells[j][0] === nq[0] && s1.cells[j][1] === nq[1]) { p.gold = j; break; }
    }
  }
  /* with the wrench, could some piece fit after turning it? */
  function fitsTurned(run) {
    if (!canTurn(run)) return false;
    return run.hand.some(function (p) {
      if (!p) return false;
      for (var id = p.shape, i = 0; i < 4; i++, id = D.turned(id)) if (fitsAnywhere(run.board, id)) return true;
      return false;
    });
  }
  /* a hand that could not move may move again after a turn or a spell */
  function settleStuck(run) {
    if (run.stuck === 'stuck' && anyFit(run) && run.moves > 0) run.stuck = false;
    else if (run.stuck === 'stuck' && !run.spells.length && !fitsTurned(run)) { var ev = []; lose(run, 'stuck', ev); }
  }

  /* spells. arg: cell index for the bomb. Returns events or null. */
  function cast(run, si, arg) {
    if (run.phase !== 'play') return null;
    var id = run.spells[si]; if (!id) return null;
    var ev = [{ t: 'spell', id: id }], i;
    switch (id) {
      case 'bomb':
        if (!(arg >= 0 && arg < NN)) return null;
        var r0 = Math.floor(arg / N), c0 = arg % N, gone = [];
        for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
          var r = r0 + dr, c = c0 + dc; if (r < 0 || c < 0 || r >= N || c >= N) continue;
          var k = r * N + c; if (run.board[k]) { gone.push(k); run.board[k] = 0; run.gold[k] = 0; }
        }
        var pts = gone.length * D.SCORE.cell; run.score += pts; run.total += pts;
        ev[0].cells = gone; ev[0].pts = pts; ev[0].at = arg;
        break;
      case 'redeal':
        for (i = 0; i < 3; i++) if (run.hand[i]) run.hand[i] = newPiece(run);
        if (!anyFit(run)) for (i = 0; i < 3; i++) if (run.hand[i]) run.hand[i] = newPiece(run, function (s) { return s.n <= 2; });
        if (run.hand.every(function (x) { return !x; })) deal(run);
        break;
      case 'turn': run.hand.forEach(function (p) { if (p) turn1(p); }); break;
      case 'paint':
        var cnt = [0, 0, 0, 0, 0, 0], best = 1;
        run.board.forEach(function (v) { if (v && v !== STONE) cnt[v]++; });
        for (i = 2; i <= 5; i++) if (cnt[i] > cnt[best]) best = i;
        run.hand.forEach(function (p) { if (p) p.color = best; });
        ev[0].color = best;
        break;
      case 'time': run.moves += 3; run.movesMax = Math.max(run.movesMax, run.moves); break;
      case 'shrink':
        var duo = pick(run, ['duo_0', 'duo_1']), tri = pick(run, ['tri_0', 'tri_1']);
        run.hand = ['dot', duo, tri].map(function (sh) { return { shape: sh, color: 1 + Math.floor(rnd(run) * nColors(run)), gold: -1 }; });
        break;
    }
    run.spells.splice(si, 1);
    run.stuck = false;
    settle(run, ev);
    return ev;
  }

  /* ---------- daily challenge: one fixed run per date for everyone ---------- */
  function dailyOpts(dateKey) {
    var seed = hashSeed('lucky-stack:' + dateKey), tmp = { rng: seed };
    var bag = D.BAGS[Math.floor(rnd(tmp) * D.BAGS.length)].id;
    var early = D.CHARMS.filter(function (c) { return c.lv <= 4 && c.id !== 'wrench' && c.id !== 'feather'; });
    var start = early[Math.floor(rnd(tmp) * early.length)].id;
    return { seed: seed, bag: bag, daily: dateKey, charms: [start], pool: D.CHARMS.map(function (c) { return c.id; }) };
  }

  root.LS_ENGINE = {
    rnd: rnd, hashSeed: hashSeed, fits: fits, fitsAnywhere: fitsAnywhere, anyFit: anyFit, fullLines: fullLines, lineCells: lineCells,
    newRun: newRun, startRound: startRound, deal: deal, preview: preview, place: place, scoreClear: scoreClear,
    giveUp: giveUp, goEndless: goEndless, buy: buy, reroll: reroll, sell: sell, sellPrice: sellPrice, cost: cost, moveCharm: moveCharm, nextRound: nextRound,
    canTurn: canTurn, turnPiece: turnPiece, cast: cast, has: has, active: active, owns: owns, dailyOpts: dailyOpts, targetFor: targetFor
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
