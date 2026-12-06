/* QUANTUM PET RESCUE — puzzle core (pure, deterministic, no DOM).
 * A cols×rows board of paw blocks. Drag through 3+ neighbouring blocks (8 directions) that share a colour.
 *   sup  (중첩)  two colours at once — joins a chain of either colour
 *   obs  (관측)  no colour until observed — joins any chain, collapses to it, doubles that chain's energy
 *   e>0  (얽힘)  an entangled pair — clearing one also clears its twin and the twin's same-colour neighbours
 *   core          hidden quantum core — cannot be linked; collected when a chain clears next to it
 * A chain of 6+ leaves an observation block where it ended. The board always keeps at least one move. */
(function (root) {
  'use strict';
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashSeed() { var h = 2166136261; for (var i = 0; i < arguments.length; i++) { var s = String(arguments[i]); for (var j = 0; j < s.length; j++) { h ^= s.charCodeAt(j); h = Math.imul(h, 16777619); } h ^= 124; h = Math.imul(h, 16777619); } return h >>> 0; }

  var COLS = 6, ROWS = 7;

  function create(cfg) {
    var b = {
      cols: cfg.cols || COLS, rows: cfg.rows || ROWS, n: cfg.colors || 4, rand: rng(cfg.seed || 1),
      want: { sup: cfg.sup || 0, obs: cfg.obs || 0, ent: cfg.ent || 0 }, cells: [], nextId: 1, nextPair: 1
    };
    for (var i = 0; i < b.cols * b.rows; i++) b.cells.push(fresh(b));
    if (cfg.core) b.cells[Math.floor(b.rand() * b.cols)] = { k: 'core', c: -1, e: 0, id: b.nextId++ }; // top row
    keepSpecials(b, allIdx(b)); // seed specials anywhere at the start
    ensureMove(b);
    return b;
  }
  function fresh(b) { return { k: 'n', c: Math.floor(b.rand() * b.n), e: 0, id: b.nextId++ }; }
  function allIdx(b) { var a = []; for (var i = 0; i < b.cells.length; i++) a.push(i); return a; }
  function count(b, f) { var n = 0; b.cells.forEach(function (c) { if (c && f(c)) n++; }); return n; }

  /* top the board back up to the wanted number of each special, converting only the given (new) cells */
  function keepSpecials(b, pool) {
    var cand = pool.filter(function (i) { var c = b.cells[i]; return c && c.k === 'n' && !c.e; });
    function take() { if (!cand.length) return -1; var j = Math.floor(b.rand() * cand.length); return cand.splice(j, 1)[0]; }
    var need = b.want.sup - count(b, function (c) { return c.k === 'sup'; }), i;
    while (need-- > 0 && (i = take()) >= 0) { var c = b.cells[i], c2 = (c.c + 1 + Math.floor(b.rand() * (b.n - 1))) % b.n; b.cells[i] = { k: 'sup', c: Math.min(c.c, c2), c2: Math.max(c.c, c2), e: 0, id: c.id }; }
    need = b.want.obs - count(b, function (c) { return c.k === 'obs'; });
    while (need-- > 0 && (i = take()) >= 0) b.cells[i] = { k: 'obs', c: -1, e: 0, id: b.cells[i].id };
    var pairs = count(b, function (c) { return c.e > 0; }) / 2;
    need = b.want.ent - pairs;
    while (need-- > 0 && cand.length >= 2) {
      var x = take(), y = -1, tries = 0;
      do { y = take(); if (y >= 0 && adjacent(b, x, y)) { cand.push(y); y = -1; } } while (y < 0 && cand.length && ++tries < 8);
      if (y < 0) break;
      var p = b.nextPair++; b.cells[x].e = p; b.cells[y].e = p;
    }
  }

  function rc(b, i) { return { r: Math.floor(i / b.cols), c: i % b.cols }; }
  function adjacent(b, i, j) { var a = rc(b, i), z = rc(b, j); return i !== j && Math.abs(a.r - z.r) <= 1 && Math.abs(a.c - z.c) <= 1; }
  function neighbours(b, i, diag) {
    var p = rc(b, i), out = [];
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      if (!diag && dr && dc) continue;
      var r = p.r + dr, c = p.c + dc;
      if (r >= 0 && r < b.rows && c >= 0 && c < b.cols) out.push(r * b.cols + c);
    }
    return out;
  }
  /* which colours a cell can stand for, as a bitmask */
  function mask(b, cell) {
    if (!cell) return 0;
    if (cell.k === 'core') return 0;
    if (cell.k === 'obs') return (1 << b.n) - 1;
    if (cell.k === 'sup') return (1 << cell.c) | (1 << cell.c2);
    return 1 << cell.c;
  }
  function pathMask(b, path) { var m = (1 << b.n) - 1; for (var i = 0; i < path.length; i++) m &= mask(b, b.cells[path[i]]); return m; }
  function firstBit(m) { for (var i = 0; i < 8; i++) if (m & (1 << i)) return i; return -1; }
  /* the colour a chain resolves to: the first cell that is not a wildcard decides, else the lowest common colour */
  function chainColor(b, path) {
    var m = pathMask(b, path);
    if (!m) return -1;
    for (var i = 0; i < path.length; i++) { var cell = b.cells[path[i]]; if (cell.k === 'n' && m & (1 << cell.c)) return cell.c; }
    for (i = 0; i < path.length; i++) { cell = b.cells[path[i]]; if (cell.k === 'sup') { if (m & (1 << cell.c)) return cell.c; if (m & (1 << cell.c2)) return cell.c2; } }
    return firstBit(m);
  }
  /* can `i` be appended to `path`? */
  function canExtend(b, path, i) {
    if (path.indexOf(i) >= 0) return false;
    if (!mask(b, b.cells[i])) return false;
    if (path.length && !adjacent(b, path[path.length - 1], i)) return false;
    return !!(pathMask(b, path.concat([i])));
  }
  function valid(b, path) {
    if (!path || path.length < 3) return false;
    for (var k = 0; k < path.length; k++) {
      if (path[k] < 0 || path[k] >= b.cells.length) return false;
      if (path.indexOf(path[k]) !== k) return false;
      if (k && !adjacent(b, path[k - 1], path[k])) return false;
      if (!mask(b, b.cells[path[k]])) return false;
    }
    return !!pathMask(b, path);
  }

  /* apply a chain. Returns what happened, for scoring, effects and missions. */
  function apply(b, path, opts) {
    opts = opts || {};
    if (!valid(b, path)) return null;
    var color = chainColor(b, path), obsMul = opts.obsMul || 2;
    var res = { color: color, len: path.length, cleared: [], energy: [0, 0, 0, 0, 0], sup: 0, obs: 0, ent: 0, core: false, spawnObs: -1, fell: [] };
    var gone = {};
    var obsInChain = 0;
    path.forEach(function (i) { var c = b.cells[i]; if (c.k === 'obs') obsInChain++; if (c.k === 'sup') res.sup++; });
    res.obs = obsInChain;
    var mul = obsInChain ? obsMul : 1;
    path.forEach(function (i) { gone[i] = 1; res.cleared.push({ i: i, c: color, src: 'chain' }); res.energy[color] += mul; });
    // entanglement: each linked block pulls its twin and the twin's same-colour neighbours (one hop, no cascades of cascades)
    var queue = path.slice(), seenPair = {};
    while (queue.length) {
      var i = queue.shift(), cell = b.cells[i];
      if (!cell.e || seenPair[cell.e]) continue;
      seenPair[cell.e] = 1;
      for (var j = 0; j < b.cells.length; j++) {
        if (j === i || gone[j] || b.cells[j].e !== cell.e) continue;
        res.ent++;
        var tw = b.cells[j], twc = tw.k === 'n' || tw.k === 'sup' ? tw.c : color;
        gone[j] = 1; res.cleared.push({ i: j, c: twc, src: 'ent' }); res.energy[twc] += 1;
        neighbours(b, j, false).forEach(function (k) {
          var nb = b.cells[k];
          if (gone[k] || nb.k === 'core') return;
          if (mask(b, nb) & (1 << twc)) { gone[k] = 1; res.cleared.push({ i: k, c: twc, src: 'ent' }); res.energy[twc] += 1; if (nb.e) queue.push(k); }
        });
      }
    }
    // a hidden core next to anything cleared is collected
    Object.keys(gone).forEach(function (k) {
      neighbours(b, +k, false).forEach(function (n) { if (!gone[n] && b.cells[n].k === 'core') { gone[n] = 1; res.core = true; res.cleared.push({ i: n, c: -1, src: 'core' }); } });
    });
    var keepObs = path.length >= 6 ? path[path.length - 1] : -1;
    Object.keys(gone).forEach(function (k) { b.cells[+k] = null; });
    if (keepObs >= 0) { b.cells[keepObs] = { k: 'obs', c: -1, e: 0, id: b.nextId++ }; res.spawnObs = keepObs; }
    // unpaired twins (their partner left in the same move) lose the link
    var pc = {}; b.cells.forEach(function (c) { if (c && c.e) pc[c.e] = (pc[c.e] || 0) + 1; });
    b.cells.forEach(function (c) { if (c && c.e && pc[c.e] < 2) c.e = 0; });
    res.fell = gravity(b);
    var refilled = [];
    for (var x = 0; x < b.cells.length; x++) if (!b.cells[x]) { b.cells[x] = fresh(b); refilled.push(x); }
    if (opts.supBoost) b.want.sup = Math.max(b.want.sup, 6);
    keepSpecials(b, refilled);
    res.refilled = refilled;
    res.shuffled = ensureMove(b);
    return res;
  }

  /* blocks fall straight down. Returns [{from,to}] for the animation. */
  function gravity(b) {
    var moves = [];
    for (var c = 0; c < b.cols; c++) {
      var write = b.rows - 1;
      for (var r = b.rows - 1; r >= 0; r--) {
        var i = r * b.cols + c;
        if (b.cells[i]) {
          var to = write * b.cols + c;
          if (to !== i) { b.cells[to] = b.cells[i]; b.cells[i] = null; moves.push({ from: i, to: to }); }
          write--;
        }
      }
    }
    return moves;
  }

  function hasMove(b) {
    for (var i = 0; i < b.cells.length; i++) {
      var mi = mask(b, b.cells[i]); if (!mi) continue;
      var n1 = neighbours(b, i, true);
      for (var x = 0; x < n1.length; x++) {
        var m2 = mi & mask(b, b.cells[n1[x]]); if (!m2) continue;
        var n2 = neighbours(b, n1[x], true);
        for (var y = 0; y < n2.length; y++) if (n2[y] !== i && (m2 & mask(b, b.cells[n2[y]]))) return true;
      }
    }
    return false;
  }
  /* reshuffle plain colours (specials stay) until there is a move. Returns true if it had to. */
  function ensureMove(b) {
    if (hasMove(b)) return false;
    for (var t = 0; t < 50; t++) {
      b.cells.forEach(function (c) { if (c && c.k === 'n') c.c = Math.floor(b.rand() * b.n); });
      if (hasMove(b)) return true;
    }
    // last resort: paint a straight line of three
    var i0 = (b.rows - 1) * b.cols;
    for (var k = 0; k < 3; k++) b.cells[i0 + k] = { k: 'n', c: 0, e: 0, id: b.nextId++ };
    return true;
  }

  /* longest chain search (for hints and the test bot) with a node budget so it never stalls */
  function best(b, budget) {
    budget = budget || 6000;
    var bestPath = null, bestScore = -1, used = 0;
    function score(path) {
      var s = path.length, m = pathMask(b, path);
      path.forEach(function (i) { var c = b.cells[i]; if (c.k === 'obs') s += 1.5; if (c.e) s += 2; });
      path.forEach(function (i) { neighbours(b, i, false).forEach(function (n) { if (b.cells[n] && b.cells[n].k === 'core' && m) s += 0.4; }); });
      return s;
    }
    function dfs(path, m) {
      if (++used > budget) return;
      if (path.length >= 3) { var sc = score(path); if (sc > bestScore) { bestScore = sc; bestPath = path.slice(); } }
      if (path.length >= 14) return;
      var last = path[path.length - 1], nb = neighbours(b, last, true);
      for (var k = 0; k < nb.length; k++) {
        var j = nb[k]; if (path.indexOf(j) >= 0) continue;
        var m2 = m & mask(b, b.cells[j]); if (!m2) continue;
        path.push(j); dfs(path, m2); path.pop();
        if (used > budget) return;
      }
    }
    var order = allIdx(b);
    for (var s = 0; s < order.length && used <= budget; s++) { var m0 = mask(b, b.cells[order[s]]); if (m0) dfs([order[s]], m0); }
    return bestPath;
  }

  /* ---- a puzzle round: moves, energy, combo (time-based), mission counters ---- */
  function startRound(cfg) {
    return {
      board: create(cfg), movesLeft: cfg.moves, movesMax: cfg.moves, target: cfg.target,
      energy: [0, 0, 0, 0, 0], combo: 0, maxCombo: 0, lastT: -1e9, comboWin: cfg.comboWin || 3,
      obsMul: cfg.obsMul || 2, supBoost: !!cfg.supBoost,
      stats: { chains: 0, longest: 0, sup: 0, obs: 0, ent: 0, core: false, shuffles: 0 }
    };
  }
  /* t = seconds since the round started. A chain inside comboWin of the last one keeps the combo going. */
  function play(round, path, t) {
    if (round.movesLeft <= 0) return null;
    var res = apply(round.board, path, { obsMul: round.obsMul, supBoost: round.supBoost });
    if (!res) return null;
    round.movesLeft--;
    round.combo = (t - round.lastT <= round.comboWin) ? round.combo + 1 : 1;
    round.lastT = t;
    round.maxCombo = Math.max(round.maxCombo, round.combo);
    var bonus = 1 + Math.min(round.combo - 1, 20) * 0.08; // combo raises energy a little (up to +160 %)
    res.gain = [0, 0, 0, 0, 0];
    for (var c = 0; c < 5; c++) { var g = Math.round(res.energy[c] * bonus); res.gain[c] = g; round.energy[c] += g; }
    var s = round.stats;
    s.chains++; s.longest = Math.max(s.longest, res.len); s.sup += res.sup; s.obs += res.obs; s.ent += res.ent; if (res.core) s.core = true; if (res.shuffled) s.shuffles++;
    res.combo = round.combo;
    return res;
  }
  function total(e) { return e.reduce(function (a, x) { return a + x; }, 0); }
  /* the combo you end a puzzle with becomes a battle buff (spec page 2 §2: higher combo, stronger shooting part) */
  function comboBuff(maxCombo) { return maxCombo >= 15 ? 0.4 : maxCombo >= 10 ? 0.25 : maxCombo >= 5 ? 0.1 : 0; }

  root.QP_PUZZLE = {
    rng: rng, hashSeed: hashSeed, COLS: COLS, ROWS: ROWS, create: create, mask: mask, chainColor: chainColor, canExtend: canExtend,
    valid: valid, apply: apply, hasMove: hasMove, best: best, neighbours: neighbours, adjacent: adjacent,
    startRound: startRound, play: play, total: total, comboBuff: comboBuff
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
