/* LUCKY STACK — bots used by the tests to play whole runs.
 * greedy: looks one placement ahead (points now + how healthy the board is left). random: any legal placement.
 * Both shop with a simple taste for charms. Expects LS_DATA and LS_ENGINE. */
(function (g) {
  'use strict';
  var D = g.LS_DATA, E = g.LS_ENGINE, N = D.N;

  function health(b) {
    var v = 0, r, c, k, empty = 0;
    for (k = 0; k < N * N; k++) if (!b[k]) empty++;
    v += empty * 3;
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
      k = r * N + c; if (b[k]) continue;
      var walls = 0;
      if (r === 0 || b[k - N]) walls++; if (r === N - 1 || b[k + N]) walls++;
      if (c === 0 || b[k - 1]) walls++; if (c === N - 1 || b[k + 1]) walls++;
      if (walls === 4) v -= 14; else if (walls === 3) v -= 3;
      if (c < N - 1 && !!b[k + 1] !== !!b[k]) v -= 0.6;
      if (r < N - 1 && !!b[k + N] !== !!b[k]) v -= 0.6;
    }
    if (E.fitsAnywhere(b, 'sq3')) v += 20;
    if (E.fitsAnywhere(b, 'penta_0')) v += 6;
    if (E.fitsAnywhere(b, 'penta_1')) v += 6;
    return v;
  }
  function moves(run) {
    var out = [];
    for (var hi = 0; hi < 3; hi++) {
      if (!run.hand[hi]) continue;
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        var pv = E.preview(run, hi, r, c); if (pv) out.push({ hi: hi, r: r, c: c, pv: pv });
      }
    }
    return out;
  }
  function greedyPick(run) {
    var best = null, bv = -1e18;
    moves(run).forEach(function (m) {
      var b = m.pv.board;
      if (m.pv.clear) { b = b.slice(); m.pv.clear.cells.forEach(function (k) { b[k] = 0; }); }
      var v = m.pv.gain * 0.5 + health(b) + (m.pv.clear ? 25 * m.pv.clear.L : 0);
      if (v > bv) { bv = v; best = m; }
    });
    return best;
  }
  function randomPick(run) { var m = moves(run); return m.length ? m[Math.floor(E.rnd(run._bot) * m.length)] : null; }

  var TASTE = ['crown', 'cat', 'rocket', 'snowball', 'cross', 'gear', 'echo', 'clover', 'dice', 'prism', 'fire', 'elephant', 'frame', 'target', 'broom', 'hourglass', 'bell', 'ant', 'rainbow',
    'gem1', 'gem2', 'gem3', 'gem4', 'gem5', 'honey', 'midas', 'magpie', 'piggy', 'feather', 'wrench'];
  function shop(run, smart) {
    if (!smart) return;
    var bought = true;
    while (bought) {
      bought = false;
      var offers = run.shop.charms.map(function (o, i) { return { o: o, i: i }; }).filter(function (x) { return !x.o.sold; })
        .sort(function (a, b) { return TASTE.indexOf(a.o.id) - TASTE.indexOf(b.o.id); });
      for (var j = 0; j < offers.length; j++) {
        var o = offers[j];
        if (run.charms.length >= D.MAX_CHARMS) {
          // swap out the least-liked charm if the offer is clearly better
          var worst = 0; run.charms.forEach(function (c, i) { if (TASTE.indexOf(c.id) > TASTE.indexOf(run.charms[worst].id)) worst = i; });
          if (TASTE.indexOf(o.o.id) + 6 < TASTE.indexOf(run.charms[worst].id) && run.coins + E.sellPrice(run.charms[worst].id) >= o.o.cost) E.sell(run, worst);
          else continue;
        }
        if (E.buy(run, 'charm', o.i)) { bought = true; break; }
      }
    }
    run.shop.spells.forEach(function (s, i) { if (run.coins >= 7 && run.spells.length < 1 && (s.id === 'shrink' || s.id === 'redeal' || s.id === 'bomb')) E.buy(run, 'spell', i); });
  }
  function unstick(run) {
    if (!run.stuck) return false;
    if (run.stuck === 'stuck' && E.canTurn(run)) {
      for (var hi = 0; hi < 3; hi++) for (var t = 0; t < 4 && run.hand[hi]; t++) { E.turnPiece(run, hi); if (!run.stuck) return true; }
    }
    if (run.spells.length) {
      var si = run.spells.indexOf('time'); if (run.stuck === 'moves' && si >= 0) { E.cast(run, si); return true; }
      if (run.stuck === 'stuck') {
        var bi = run.spells.indexOf('bomb'), dense = 0, dv = -1;
        for (var k = 0; k < N * N; k++) { var r = Math.floor(k / N), c = k % N, n = 0; for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var rr = r + dr, cc = c + dc; if (rr >= 0 && cc >= 0 && rr < N && cc < N && run.board[rr * N + cc]) n++; } if (n > dv) { dv = n; dense = k; } }
        if (bi >= 0) { E.cast(run, bi, dense); return true; }
        var other = run.spells.findIndex ? run.spells.findIndex(function (s) { return s === 'shrink' || s === 'redeal'; }) : -1;
        if (other >= 0) { E.cast(run, other); return true; }
      }
    }
    E.giveUp(run); return false;
  }
  /* play a whole run. kind: 'greedy' | 'random'. Stops when the run ends or round 9 is won (unless endlessTo). */
  function play(opts, kind, endlessTo) {
    var run = E.newRun(opts), smart = kind !== 'random', guard = 0;
    run._bot = { rng: (opts.seed ^ 0x5bd1e995) >>> 0 };
    while (guard++ < 20000) {
      if (run.phase === 'play') {
        if (run.stuck) { unstick(run); continue; }
        var m = smart ? greedyPick(run) : randomPick(run);
        if (!m) { E.giveUp(run); continue; }
        E.place(run, m.hi, m.r, m.c);
      } else if (run.phase === 'shop') { shop(run, smart); E.nextRound(run); }
      else if (run.phase === 'won' && endlessTo) E.goEndless(run);
      else break;
      if (endlessTo && run.round > endlessTo) break;
    }
    delete run._bot;
    return run;
  }
  g.LS_BOT = { play: play, greedyPick: greedyPick, health: health };
})(typeof globalThis !== 'undefined' ? globalThis : this);
