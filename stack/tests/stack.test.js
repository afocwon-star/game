/* LUCKY STACK — release tests.
 * content lint · board rules · scoring maths · every charm · spells · bosses · shop accounting · dealing fairness ·
 * determinism and save round trip mid-run · balance (greedy vs random bots) · endless · meta (levels, bags, daily streak).
 * Runs in JavaScriptCore (tests/run.sh) and Node (tests/node-run.js). Expects the LS_* globals to be loaded. */
(function (g) {
  'use strict';
  var D = g.LS_DATA, E = g.LS_ENGINE, M = g.LS_META, ST = g.LS_STORE, B = g.LS_BOT, log = g.log || function () { };
  var pass = 0, fail = 0, fails = [], notes = [];
  var QUICK = !!g.LS_QUICK, N = D.N;
  function ok(cond, msg) { if (cond) pass++; else { fail++; if (fails.length < 60) fails.push(msg); } }
  function eq(a, b, msg) { ok(a === b, msg + ' (got ' + a + ', want ' + b + ')'); }
  function section(name, fn) { var f0 = fail; try { fn(); } catch (e) { ok(false, name + ' threw ' + e + (e && e.stack ? '\n' + e.stack : '')); } log((fail === f0 ? '  ok   ' : '  FAIL ') + name); }
  function pct(x) { return Math.round(x * 100) + '%'; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* a run on an empty board with a chosen hand — for exact rule checks */
  function lab(charms, hand, opts) {
    var r = E.newRun(Object.assign({ seed: 42, charms: charms || [] }, opts || {}));
    for (var i = 0; i < N * N; i++) { r.board[i] = 0; r.gold[i] = 0; }
    r.boss = null; r.moves = 99; r.target = 1e12;
    r.hand = (hand || ['dot', 'dot', 'dot']).map(function (s) { return s ? { shape: s, color: 1, gold: -1 } : null; });
    return r;
  }
  function fillRow(r, row, color, skip) { for (var c = 0; c < N; c++) if (c !== skip) r.board[row * N + c] = typeof color === 'function' ? color(c) : color; }
  function fillCol(r, col, color, skip) { for (var k = 0; k < N; k++) if (k !== skip) r.board[k * N + col] = color; }
  function clearEv(ev) { return ev && ev.filter(function (e) { return e.t === 'clear'; })[0]; }

  section('content: shapes', function () {
    ok(D.SHAPES.length >= 30, 'at least 30 dealt shapes, got ' + D.SHAPES.length);
    var ids = {};
    D.SHAPES.forEach(function (s) {
      ok(!ids[s.id], 'unique shape ' + s.id); ids[s.id] = 1;
      ok(s.n === s.cells.length && s.n >= 1 && s.n <= 9, 'cell count ' + s.id);
      ok(s.h <= 5 && s.w <= 5 && s.weight > 0, 'size/weight ' + s.id);
      s.cells.forEach(function (c) { ok(c[0] >= 0 && c[1] >= 0 && c[0] < s.h && c[1] < s.w, 'cell in box ' + s.id); });
      var t = s.id; for (var i = 0; i < 4; i++) t = D.turned(t);
      eq(t, s.id, 'four quarter turns come back: ' + s.id);
      eq(D.SHAPE[D.turned(s.id)].n, s.n, 'turning keeps size ' + s.id);
    });
  });

  section('content: charms, spells, bosses, bags, achievements', function () {
    var ids = {};
    D.CHARMS.forEach(function (c) {
      ok(!ids[c.id], 'unique charm ' + c.id); ids[c.id] = 1;
      ok(c.icon && c.name[0] && c.name[1] && c.desc[0] && c.desc[1], 'charm text ' + c.id);
      ok(D.RARITY[c.rar], 'rarity ' + c.id);
      ok(c.lv >= 1 && c.lv <= D.MAX_LEVEL, 'level ' + c.id);
    });
    ok(D.CHARMS.length >= 30, '30 charms');
    for (var lv = 2; lv <= D.MAX_LEVEL; lv++) ok(M.charmsAt(lv).length >= 1, 'level ' + lv + ' unlocks a charm');
    ok(M.charmsAt(1).length >= 12, 'a healthy starting pool');
    D.SPELLS.forEach(function (s) { ok(s.icon && s.name[1] && s.desc[1], 'spell ' + s.id); });
    D.BOSSES.forEach(function (b) { ok(b.icon && b.name[1] && b.desc[1], 'boss ' + b.id); });
    D.BAGS.forEach(function (b) { ok(!b.unlock || D.ACH[b.unlock.ach], 'bag unlock names an achievement ' + b.id); });
    D.ACHIEVEMENTS.forEach(function (a) { ok(a.icon && a.name[0] && a.desc[1], 'achievement ' + a.id); });
    for (var r = 2; r <= 30; r++) ok(D.target(r) > D.target(r - 1), 'targets rise ' + r);
    ok(/^\d+\.\d+\.\d+$/.test(D.CONTENT_VERSION), 'content version');
  });

  section('rules: placing, fitting, full lines', function () {
    var r = lab([], ['sq2', 'dot', 'dot']);
    ok(E.fits(r.board, 'sq2', 6, 6), 'fits in the corner');
    ok(!E.fits(r.board, 'sq2', 7, 6), 'not past the edge');
    ok(!E.fits(r.board, 'sq2', -1, 0), 'not before the edge');
    var ev = E.place(r, 0, 0, 0);
    ok(ev && ev[0].t === 'place' && ev[0].cells.length === 4, 'placed four cells');
    eq(r.score, 4, 'one point per placed cell');
    ok(E.place(r, 1, 0, 0) === null, 'cannot place on a filled cell');
    ok(r.hand[0] === null && r.hand[1], 'used piece leaves the hand');
    eq(r.moves, 98, 'a placement uses a piece');
    fillRow(r, 3, 2); var f = E.fullLines(r.board); eq(f.rows.join(), '3', 'full row found'); eq(f.cols.length, 0, 'no full col');
  });

  section('scoring: single, double, cross, combo, one-colour, perfect', function () {
    var r = lab([], ['dot', 'dot', 'dot']);
    fillRow(r, 0, function (c) { return 1 + c % 5; }, 7);
    var ev = E.place(r, 0, 0, 7), c = clearEv(ev);
    ok(c, 'single line clears');
    ok(r.board.every(function (v) { return !v; }) && c.perfect, 'emptied board counts as perfect');
    eq(c.chips, 180, 'perfect: 8 cells × 10 chips + 100'); eq(c.x, 3, 'perfect ×3'); eq(c.gain, 540, 'perfect gain');
    eq(r.score, 541, 'score = placement + clear');
    // a stone left behind: a plain single, 8 cells × 10 chips × mult 1
    r = lab([], ['dot', 'dot', 'dot']); r.board[63] = D.STONE;
    fillRow(r, 0, function (c) { return 1 + c % 5; }, 7);
    c = clearEv(E.place(r, 0, 0, 7)); eq(c.gain, 80, 'not perfect with a stone left');
    // double: row 0 and col 0 crossing at (0,0) → 15 cells, mult 1+2 = 3
    r = lab([], ['dot', 'dot', 'dot']); r.board[63] = D.STONE;
    fillRow(r, 0, function (c) { return 1 + c % 5; }, 0); fillCol(r, 0, function (k) { return 1 + k % 5; }, 0);
    for (var k = 1; k < N; k++) r.board[k * N] = 1 + (k + 1) % 5;
    c = clearEv(E.place(r, 0, 0, 0));
    eq(c.L, 2, 'two lines'); eq(c.chips, 150, 'double: 15 cells'); eq(c.mult, 3, 'double mult 1+2'); eq(c.gain, 450, 'double gain');
    // combo: two clears in a row → +1 mult on the second
    r = lab([], ['dot', 'dot', 'dot']); r.board[63] = D.STONE;
    fillRow(r, 0, function (c) { return 1 + c % 5; }, 7); fillRow(r, 1, function (c) { return 1 + (c + 2) % 5; }, 7);
    E.place(r, 0, 0, 7); c = clearEv(E.place(r, 1, 1, 7));
    eq(c.combo, 2, 'combo 2'); eq(c.mult, 2, 'combo adds +1 mult'); eq(c.gain, 160, 'combo gain');
    // the combo survives two quiet placements and breaks on the third
    E.place(r, 2, 5, 0); eq(r.streak, 2, 'one quiet placement keeps the combo');
    r.hand = [{ shape: 'dot', color: 1, gold: -1 }, { shape: 'dot', color: 1, gold: -1 }, null];
    E.place(r, 0, 5, 2); eq(r.streak, 2, 'two quiet placements keep the combo');
    E.place(r, 1, 5, 4); eq(r.streak, 0, 'the third breaks it');
    // one colour: ×2
    r = lab([], ['dot', 'dot', 'dot']); r.board[63] = D.STONE;
    fillRow(r, 2, 4, 3); r.hand[0].color = 4;
    c = clearEv(E.place(r, 0, 2, 3)); eq(c.flushes, 1, 'one-colour line'); eq(c.gain, 160, 'one-colour ×2');
    eq(r.stats.flushes, 1, 'counted in stats');
    // gold: +10 chips and a coin
    r = lab([], ['dot', 'dot', 'dot']); r.board[63] = D.STONE;
    fillRow(r, 0, function (c) { return 1 + c % 5; }, 7); r.gold[2] = 1; var coins = r.coins;
    c = clearEv(E.place(r, 0, 0, 7)); eq(c.chips, 90, 'gold cell +10 chips'); eq(r.coins, coins + 1, 'gold cell pays a coin');
    // stones fill a line but score no chips
    r = lab([], ['dot', 'dot', 'dot']); r.board[63] = D.STONE;
    fillRow(r, 0, function (c) { return c < 2 ? D.STONE : 1 + c % 5; }, 7);
    c = clearEv(E.place(r, 0, 0, 7)); eq(c.chips, 60, 'stones score nothing');
  });

  /* a plain single clear of row 0 with chosen charms; returns the clear event */
  function single(charms, setup) {
    var r = lab(charms, ['dot', 'dot', 'dot']); r.board[63] = D.STONE;
    fillRow(r, 0, function (c) { return 1 + c % 5; }, 7);
    if (setup) setup(r);
    return { ev: clearEv(E.place(r, 0, 0, 7)), run: r };
  }
  section('charms: each one does what it says', function () {
    eq(single(['clover']).ev.gain, 80 * 5, 'clover +4 mult');
    eq(single(['bell']).ev.gain, 130, 'bell +50 chips');
    eq(single(['gem1']).ev.chips, 80 + 12 * 3, 'ruby: red at c=0, 5 and the placed red dot');
    eq(single(['gem3']).ev.chips, 80 + 12, 'emerald: one green cell');
    eq(single(['dice']).ev.mult, 3, 'dice +2 per line');
    eq(single(['frame']).ev.mult, 9, 'frame: row 0 is an edge');
    eq(single(['target']).ev.mult, 1, 'bullseye: row 0 is not a middle line');
    eq(single(['ant']).ev.mult, 11, 'ant: a dot is small');
    eq(single(['elephant']).ev.gain, 80, 'elephant: a dot is not big');
    eq(single(['crown']).ev.gain, 120, 'crown ×1.5');
    eq(single(['cat']).ev.gain, 160, 'cat ×2');
    eq(single(['echo']).ev.gain, 160, 'echo doubles the first clear');
    eq(single(['cross']).ev.gain, 80, 'cross needs a row and a column');
    eq(single(['rainbow']).ev.gain, 160, 'rainbow: the row holds all five colours');
    eq(single(['prism'], function (r) { fillRow(r, 0, 1, 7); }).ev.gain, 240, 'prism makes one-colour ×3');
    eq(single([], function (r) { r.boss = 'grey'; fillRow(r, 0, 1, 7); }).ev.gain, 80, 'grey fog: no one-colour bonus');
    // broom: after clearing row 0 with one stone left, 7 empty rows + 7 empty cols
    eq(single(['broom']).ev.mult, 1 + 14, 'broom counts empty lines');
    // snowball grows on a double and pays from then on
    var r = lab(['snowball'], ['dot', 'dot', 'dot']); r.board[63] = D.STONE;
    fillRow(r, 0, function (c) { return 1 + c % 5; }, 0); for (var k = 1; k < N; k++) r.board[k * N] = 1 + k % 5;
    E.place(r, 0, 0, 0); eq(r.charms[0].m, 1, 'snowball grew');
    fillRow(r, 4, function (c) { return 1 + c % 5; }, 7); r.hand[1] = { shape: 'dot', color: 2, gold: -1 };
    var c = clearEv(E.place(r, 1, 4, 7)); ok(c.parts.some(function (p) { return p.id === 'snowball' && p.mult === 1; }), 'snowball pays +1');
    // gear: x4 on the 4th clear only
    r = lab(['gear'], ['dot', 'dot', 'dot']); r.board[63] = D.STONE; var xs = [];
    for (var i = 0; i < 5; i++) { fillRow(r, i, function (c) { return 1 + (c + i) % 5; }, 7); r.hand[0] = { shape: 'dot', color: 1, gold: -1 }; r.streak = 0; xs.push(clearEv(E.place(r, 0, i, 7)).x); }
    eq(xs.join(), '1,1,1,4,1', 'gear fires on the 4th clear');
    // honey learns from gold
    r = lab(['honey'], ['dot', 'dot', 'dot']); r.board[63] = D.STONE; fillRow(r, 0, function (c) { return 1 + c % 5; }, 7); r.gold[1] = 1; r.gold[2] = 1;
    E.place(r, 0, 0, 7); eq(r.charms[0].c, 20, 'honey +10 per gold');
    // fire doubles the combo bonus; rocket multiplies
    r = lab(['fire', 'rocket'], ['dot', 'dot', 'dot']); r.board[63] = D.STONE; r.streak = 2;
    fillRow(r, 0, function (c) { return 1 + c % 5; }, 7);
    c = clearEv(E.place(r, 0, 0, 7)); eq(c.mult, 1 + 4, 'fire: combo 3 → +4'); eq(c.x, 2, 'rocket: combo 3 → ×2');
    // magpie: gold pays two
    var s = single(['magpie'], function (r) { r.gold[3] = 1; r.coins = 0; }); eq(s.run.coins, 2, 'magpie gold pays 2');
    // seal sleeps the leftmost charm
    eq(single(['crown', 'clover'], function (r) { r.boss = 'seal'; }).ev.gain, 400, 'seal: crown sleeps, clover works');
    // hourglass / cat move counts
    eq(E.newRun({ seed: 3, charms: ['hourglass'] }).movesMax, D.MOVES + 3, 'hourglass +3 pieces');
    eq(E.newRun({ seed: 3, charms: ['cat'] }).movesMax, D.MOVES - 3, 'cat −3 pieces');
    // midas: every dealt piece is gold
    r = E.newRun({ seed: 9, charms: ['midas'] }); ok(r.hand.every(function (p) { return p.gold >= 0; }), 'midas gilds the hand');
    // wrench
    r = lab(['wrench'], ['quad_0', 'dot', 'dot']); var before = r.hand[0].shape;
    ok(E.turnPiece(r, 0) && r.hand[0].shape !== before, 'wrench turns a piece');
    ok(!E.turnPiece(lab([], ['quad_0']), 0), 'no wrench, no turning');
  });

  section('feather saves a lost round once', function () {
    var r = lab(['feather'], ['dot', 'dot', 'dot']); r.moves = 1; r.target = 1000;
    var ev = E.place(r, 0, 5, 5);
    ok(ev.some(function (e) { return e.t === 'feather'; }) && r.phase === 'play', 'feather used');
    eq(r.moves, 6, '+6 pieces'); ok(!E.owns(r, 'feather'), 'feather is gone');
    ok(r.board.every(function (v) { return !v; }), 'board emptied');
  });

  section('spells', function () {
    var r = lab([], ['dot', 'dot', 'dot']); r.spells = ['bomb', 'time'];
    for (var k = 0; k < 20; k++) r.board[k] = 2;
    var ev = E.cast(r, 0, 9); eq(ev[0].cells.length, 9, 'bomb clears 3×3'); eq(r.score, 90, '10 per cell');
    ok(E.cast(r, 0) && r.moves === 102, 'time +3'); eq(r.spells.length, 0, 'spells are used up');
    r = lab([], ['quad_0', 'dot', null]); r.spells = ['turn']; E.cast(r, 0); eq(r.hand[0].shape, D.turned('quad_0'), 'turn turns the hand');
    r = lab([], ['dot', 'dot', 'dot']); r.spells = ['paint']; for (k = 0; k < 10; k++) r.board[k] = 3; r.board[20] = 5;
    E.cast(r, 0); ok(r.hand.every(function (p) { return p.color === 3; }), 'paint uses the commonest colour');
    r = lab([], ['sq3', 'sq3', 'sq3']); r.spells = ['shrink']; E.cast(r, 0); eq(r.hand.map(function (p) { return D.SHAPE[p.shape].n; }).join(), '1,2,3', 'shrink');
    r = lab([], ['sq3', null, 'sq3']); r.spells = ['redeal']; E.cast(r, 0); ok(r.hand[1] === null && r.hand[0] && r.hand[2], 'redeal keeps used slots empty');
    // stuck → a spell gets you out, otherwise the round is lost
    // every row and column keeps two holes (i,i) and (i,i+1), so nothing clears and no 3×3 fits
    r = lab([], ['dot', 'sq3', null]); r.target = 1e9; r.spells = ['shrink'];
    for (k = 0; k < N * N; k++) r.board[k] = 2;
    for (k = 0; k < N; k++) { r.board[k * N + k] = 0; r.board[k * N + (k + 1) % N] = 0; }
    ev = E.place(r, 0, 0, 0); ok(r.stuck === 'stuck' && r.phase === 'play', 'stuck with a spell in hand');
    E.cast(r, 0); ok(r.phase === 'play' && !r.stuck, 'shrink unsticks: ' + r.phase + ' ' + r.stuck);
    r.spells = []; r.hand = [{ shape: 'sq3', color: 1, gold: -1 }, null, null];
    var f = E.giveUp(r); ok(f && r.phase === 'over', 'give up ends the run');
  });

  section('bosses', function () {
    var seen = {};
    for (var s = 1; s < 400 && Object.keys(seen).length < D.BOSSES.length; s++) {
      var r = E.newRun({ seed: s }); E.startRound(r, 3); seen[r.boss] = 1;
      var stones = r.board.filter(function (v) { return v === D.STONE; }).length;
      if (r.boss === 'stones') { eq(stones, 8, 'rockfall: 8 stones'); var f = E.fullLines(r.board); ok(!f.rows.length && !f.cols.length, 'no free line'); }
      if (r.boss === 'core') eq([27, 28, 35, 36].filter(function (k) { return r.board[k] === D.STONE; }).length, 4, 'blocked heart');
      if (r.boss === 'short') eq(r.movesMax, D.MOVES - 4, 'in a hurry');
      if (r.boss === 'heavy') for (var i = 0; i < 40; i++) { E.deal(r); ok(r.hand.every(function (p) { return D.SHAPE[p.shape].n > 2; }), 'heavy: no small pieces'); }
      if (r.boss !== 'stones' && r.boss !== 'core') eq(stones, 0, 'clean board for ' + r.boss);
    }
    eq(Object.keys(seen).length, D.BOSSES.length, 'every boss appears');
    var r2 = E.newRun({ seed: 5 }); E.startRound(r2, 1); eq(r2.boss, null, 'round 1 is not a boss'); E.startRound(r2, 6); ok(!!r2.boss, 'round 6 is a boss');
  });

  section('dealing: a new hand always has a move', function () {
    var r = E.newRun({ seed: 77 }), bad = 0;
    for (var t = 0; t < (QUICK ? 300 : 2000); t++) {
      for (var k = 0; k < N * N; k++) r.board[k] = E.rnd(r) < 0.55 ? 2 : 0;
      var fl = E.fullLines(r.board); fl.rows.forEach(function (x) { r.board[x * N] = 0; }); fl.cols.forEach(function (x) { r.board[x] = 0; });
      if (!D.SHAPES.some(function (s) { return E.fitsAnywhere(r.board, s.id); })) continue;
      E.deal(r); if (!E.anyFit(r)) bad++;
    }
    eq(bad, 0, 'dead hands dealt');
    var counts = {}; for (t = 0; t < 3000; t++) { var p = E.newRun({ seed: 1 + t }).hand[0]; counts[D.SHAPE[p.shape].base] = 1; }
    eq(Object.keys(counts).length, 16, 'every shape family gets dealt');
  });

  section('shop: coins in, coins out', function () {
    var r = E.newRun({ seed: 11 }); r.score = r.target; var ev = []; r.coins = 12;
    r.moves = 9; E.place(r, 0, 0, 0) || 0; // may or may not place; force a win instead
    r.phase = 'play'; r.score = r.target + 1; r.moves = 9; r.coins = 12;
    r.hand = [{ shape: 'dot', color: 1, gold: -1 }, null, null];
    E.place(r, 0, 7, 7);
    eq(r.phase, 'shop', 'round won → shop');
    eq(r.reward.base, 3, 'small round pays 3'); eq(r.reward.moves, 4, '8 pieces left → 4'); eq(r.reward.interest, 2, '12 coins → interest 2');
    eq(r.coins, 12 + 3 + 4 + 2, 'coins paid');
    eq(r.shop.charms.length, 3, 'three charms on offer'); eq(r.shop.spells.length, 2, 'two spells on offer');
    var c0 = r.coins, it = r.shop.charms[0];
    ok(E.buy(r, 'charm', 0) && r.coins === c0 - it.cost && E.owns(r, it.id), 'buying pays and adds');
    ok(!E.buy(r, 'charm', 0), 'cannot buy a sold slot');
    var c1 = r.coins; ok(E.sell(r, 0) && r.coins === c1 + E.sellPrice(it.id), 'selling refunds half');
    r.coins = 100; var rr = r.shop.reroll; ok(E.reroll(r) && r.coins === 100 - rr && r.shop.reroll === rr + 1, 'reroll gets dearer');
    r.charms = []; for (var i = 0; i < 5; i++) r.charms.push({ id: D.CHARMS[i].id, m: 0, c: 0, n: 0 });
    r.shop.charms = [{ id: 'crown', cost: 8, sold: false }]; ok(!E.buy(r, 'charm', 0), 'five charms is the most');
    r.spells = ['bomb', 'time']; r.shop.spells[0].sold = false; ok(!E.buy(r, 'spell', 0), 'two spells is the most');
    ok(E.moveCharm(r, 0, 4) && r.charms[4].id === D.CHARMS[0].id, 'charms can be reordered');
    ok(E.nextRound(r) && r.round === 2 && r.kind === 'big' && r.phase === 'play', 'next round');
    // the shop never offers a charm you own or one outside the pool
    for (var s = 0; s < 200; s++) {
      var q = E.newRun({ seed: 500 + s, pool: ['clover', 'bell', 'dice', 'crown'], charms: ['clover'] }); q.phase = 'play'; q.score = q.target;
      var e2 = []; q.hand = [{ shape: 'dot', color: 1, gold: -1 }, null, null]; E.place(q, 0, 0, 0);
      q.shop.charms.forEach(function (o) { ok(o.id !== 'clover' && ['bell', 'dice', 'crown'].indexOf(o.id) >= 0, 'shop pool ' + o.id); });
    }
  });

  section('determinism and saving mid-run', function () {
    var a = B.play({ seed: 1234 }, 'greedy'), b = B.play({ seed: 1234 }, 'greedy');
    eq(JSON.stringify(a), JSON.stringify(b), 'same seed, same run');
    var c = B.play({ seed: 1235 }, 'greedy'); ok(JSON.stringify(a) !== JSON.stringify(c), 'another seed, another run');
    // stop mid-run, round-trip through JSON, carry on: identical to never stopping
    var r1 = E.newRun({ seed: 99 }), r2 = E.newRun({ seed: 99 });
    for (var i = 0; i < 6; i++) { var m = B.greedyPick(r1); E.place(r1, m.hi, m.r, m.c); var m2 = B.greedyPick(r2); E.place(r2, m2.hi, m2.r, m2.c); }
    r2 = clone(r2);
    for (i = 0; i < 6 && r1.phase === 'play' && !r1.stuck; i++) { m = B.greedyPick(r1); E.place(r1, m.hi, m.r, m.c); m2 = B.greedyPick(r2); E.place(r2, m2.hi, m2.r, m2.c); }
    eq(JSON.stringify(r1), JSON.stringify(r2), 'resumed run matches');
    ok(ST.validRun(clone(r1)), 'a live run passes the save check');
    var bad = clone(r1); bad.hand[0] = { shape: 'nope', color: 1, gold: -1 }; ok(!ST.validRun(bad), 'a broken run is dropped');
  });

  section('balance: bots', function () {
    var n = QUICK ? 24 : 120, pool = M.pool({ level: 1 }), reach = [], wins = 0, r1 = 0, total = 0, stuck = 0;
    for (var i = 0; i < n; i++) {
      var r = B.play({ seed: 9000 + i * 7919, pool: pool }, 'greedy');
      if (r.stats.rounds >= 1) r1++; if (r.stats.rounds >= 9) wins++; if (r.lost === 'stuck') stuck++;
      reach[r.stats.rounds] = (reach[r.stats.rounds] || 0) + 1; total += r.total;
    }
    var rn = 0, randR1 = 0, randR3 = 0;
    for (i = 0; i < n; i++) { var q = B.play({ seed: 9000 + i * 7919, pool: pool }, 'random'); if (q.stats.rounds >= 1) randR1++; if (q.stats.rounds >= 3) randR3++; rn += q.total; }
    notes.push('greedy bot (level-1 charms): round 1 ' + pct(r1 / n) + ', win ' + pct(wins / n) + ', avg score ' + Math.round(total / n) + ', board-locked ' + pct(stuck / n) +
      ' · random bot: round 1 ' + pct(randR1 / n) + ', round 3 ' + pct(randR3 / n));
    ok(r1 / n >= 0.93, 'greedy clears round 1 almost always: ' + pct(r1 / n));
    ok(wins / n >= 0.05 && wins / n <= 0.6, 'greedy wins sometimes, not always: ' + pct(wins / n));
    ok(randR3 / n <= 0.1, 'random play does not get far: ' + pct(randR3 / n));
    ok(total > rn * 5, 'skill pays: greedy scores far more than random');
  });

  section('endless keeps going', function () {
    var r = B.play({ seed: 4242, charms: ['crown', 'cat', 'snowball', 'clover', 'hourglass'] }, 'greedy', 13);
    ok(r.round >= 10 || r.phase === 'over', 'endless reached or ended cleanly: round ' + r.round + ' ' + r.phase);
    ok(r.endless || r.stats.rounds < 9, 'endless flag after round 9');
    eq(E.targetFor({ bag: 'classic' }, 10) > E.targetFor({ bag: 'classic' }, 9), true, 'round 10 target is higher');
    eq(E.targetFor({ bag: 'tool' }, 1), 250, 'tool bag +25%');
  });

  section('meta: levels, unlocks, bags, daily', function () {
    var p = M.freshProfile(), lv1 = M.pool(p).length;
    var ups = M.addXp(p, D.xpFor(1)); eq(p.level, 2, 'level 2'); ok(ups[0].charms.length >= 1, 'level 2 shows its new charms');
    ok(M.pool(p).length > lv1, 'the shop pool grows');
    M.addXp(p, 1e6); eq(p.level, D.MAX_LEVEL, 'level caps'); eq(M.pool(p).length, D.CHARMS.length, 'all charms at max level');
    p = M.freshProfile(); ok(M.bagOpen(p, 'classic') && !M.bagOpen(p, 'gold'), 'bags start locked');
    var run = B.play({ seed: 31 }, 'greedy');
    var out = M.finishRun(p, run); ok(out.xp > 0 && p.runs === 1, 'a run gives xp');
    ok(M.finishRun(p, run) === out && p.runs === 1, 'recording twice counts once');
    if (run.round >= 4) ok(M.bagOpen(p, 'gold') && out.bags.indexOf('gold') >= 0, 'reaching round 4 opens the gold bag');
    eq(M.prevDay('2026-03-01'), '2026-02-28', 'day before 1 March'); eq(M.prevDay('2027-01-01'), '2026-12-31', 'day before new year');
    p = M.freshProfile();
    ['2026-12-05', '2026-12-06', '2026-12-07'].forEach(function (d) { var r = E.newRun(E.dailyOpts(d)); E.giveUp(r); M.finishRun(p, r); });
    eq(p.streak.n, 3, 'three days running'); ok(p.achievements.indexOf('streak3') >= 0, 'streak achievement');
    var r9 = E.newRun(E.dailyOpts('2026-12-09')); E.giveUp(r9); M.finishRun(p, r9); eq(p.streak.n, 1, 'a missed day restarts the streak');
    var d1 = E.dailyOpts('2026-12-07'), d2 = E.dailyOpts('2026-12-07'), d3 = E.dailyOpts('2026-12-08');
    eq(JSON.stringify(d1), JSON.stringify(d2), 'daily is the same for everyone'); ok(d1.seed !== d3.seed, 'daily changes each day');
    var dr = E.newRun(d1); dr.phase = 'play'; dr.round = 9; dr.score = dr.target; dr.hand = [{ shape: 'dot', color: 1, gold: -1 }, null, null]; E.place(dr, 0, 0, 0);
    eq(dr.phase, 'over', 'the daily ends at round 9');
  });

  section('save: round trip, bad data, corrupt slot', function () {
    var s = ST.reset(); s.profile.level = 4; s.profile.achievements = ['first', 'nope', 'first']; s.run = E.newRun({ seed: 5 }); ST.save(); ST.save();
    var l = ST.load(); eq(l.profile.level, 4, 'level kept'); eq(l.profile.achievements.join(), 'first', 'achievements cleaned'); ok(l.run && l.run.seed === 5, 'run kept');
    ST._put(ST.KEY, '{broken'); l = ST.load(); eq(ST.status(), 'restored', 'falls back to the .bak'); eq(l.profile.level, 4, 'bak has the level');
    ST._put(ST.KEY, JSON.stringify({ gameId: 'qroom.stack', schemaVersion: 1, profile: { level: 99, xp: -5 }, settings: { lang: 'xx' }, run: { v: 1 } }));
    l = ST.load(); eq(l.profile.level, D.MAX_LEVEL, 'level clamped'); eq(l.profile.xp, 0, 'xp clamped'); eq(l.settings.lang, null, 'unknown language dropped'); eq(l.run, null, 'broken run dropped');
    ST.reset();
  });

  g.result = { pass: pass, fail: fail };
  notes.forEach(function (n) { log('  · ' + n); });
  if (fails.length) log(fails.map(function (f) { return '    ✗ ' + f; }).join('\n'));
  log('  ' + pass + ' passed, ' + fail + ' failed');
})(typeof globalThis !== 'undefined' ? globalThis : this);
