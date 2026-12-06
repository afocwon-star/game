/* QUANTUM PET RESCUE — release tests.
 * content lint · puzzle rules · puzzle balance (greedy bot) · battle balance (dodge bot) on every stage × difficulty ·
 * determinism · a full ten-stage run through QP_GAME · save round trip.
 * Runs in JavaScriptCore (tests/run.sh) and Node (tests/node-run.js). Expects QP_* globals to be loaded. */
(function (g) {
  'use strict';
  var D = g.QP_DATA, P = g.QP_PUZZLE, S = g.QP_SHOOT, G = g.QP_GAME, ST = g.QP_STORE, log = g.log || function () { };
  var pass = 0, fail = 0, fails = [], notes = [];
  var QUICK = !!g.QP_QUICK;
  function ok(cond, msg) { if (cond) pass++; else { fail++; if (fails.length < 60) fails.push(msg); } }
  function section(name, fn) { var f0 = fail; try { fn(); } catch (e) { ok(false, name + ' threw ' + e + (e && e.stack ? '\n' + e.stack : '')); } log((fail === f0 ? '  ok   ' : '  FAIL ') + name); }
  function pct(x) { return Math.round(x * 100) + '%'; }

  /* ---------- bots ---------- */
  function puzzleBot(round, gap) {
    var t = 0;
    while (round.movesLeft > 0) { var path = P.best(round.board, 1500); if (!path) break; t += gap; P.play(round, path, t); }
    return round;
  }
  var DIRS = []; for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) DIRS.push([dx, dy]);
  function dodgeBot(s) {
    var p = s.player, best = null, bs = -1e9, look = 0.14, step = s.speed * look;
    var tg = null, td = 1e9;
    s.foes.forEach(function (f) { if (f.kind !== 'wall' && f.kind !== 'ghost' && f.r) { var d = Math.abs(f.x - p.x) + f.y * 0.2; if (d < td) { td = d; tg = f; } } });
    var danger = 0;
    for (var k = 0; k < DIRS.length; k++) {
      var nx = Math.max(14, Math.min(S.W - 14, p.x + DIRS[k][0] * step)), ny = Math.max(S.H * 0.3, Math.min(S.H - 24, p.y + DIRS[k][1] * step)), sc = 0;
      for (var i = 0; i < s.eb.length; i++) {
        var b = s.eb[i]; if (Math.abs(b.x - nx) > 90 || Math.abs(b.y - ny) > 90) continue;
        for (var tt = 0; tt <= 2; tt++) { var q = look * tt * 0.5 + look * 0.5, bx = b.x + b.vx * q, by = b.y + b.vy * q, d = Math.hypot(bx - nx, by - ny); if (d < 26) sc -= (26 - d) * 40; }
      }
      s.foes.forEach(function (f) {
        if (f.kind === 'wall') {
          if (f.y > ny - 140 && f.y < ny + 30) { var cx = f.gx + f.gw / 2; if (nx < f.gx + 12 || nx > f.gx + f.gw - 12) sc -= 400 * (1 - Math.abs(f.y - ny) / 170); sc -= Math.abs(nx - cx) * 0.8; }
          return;
        }
        if (f.kind === 'ghost' || !f.r) return;
        var d = Math.hypot(f.x - nx, f.y - ny); if (d < f.r + 40) sc -= (f.r + 40 - d) * 30;
        if (f.kind === 'dash' && (f.state === 'aim' || f.state === 'dash')) { var ax = f.state === 'aim' ? f.ax : nx, dd = Math.abs(nx - (f.state === 'aim' ? f.ax : f.x)); if (dd < 40) sc -= (40 - dd) * 12; }
      });
      s.lasers.forEach(function (L) { if (Math.abs(nx - L.x) < L.w / 2 + 16) sc -= L.warn > 0 ? 300 : 900; });
      if (tg) sc -= Math.abs(nx - tg.x) * 0.25;
      sc -= Math.abs(ny - (S.H - 110)) * 0.15;
      if (k === 4) danger = -sc;
      if (sc > bs) { bs = sc; best = DIRS[k]; }
    }
    var skill = null;
    if (danger > 200 && s.gauge >= S.cost(s, 'shield') && s.player.shield <= 0) skill = 'shield';
    else if (s.bossLive && s.gauge >= S.cost(s, 'charge')) skill = 'charge';
    else if (s.foes.length >= 5 && s.gauge >= S.cost(s, 'spread') + 30) skill = 'spread';
    return { dx: best[0], dy: best[1], skill: skill };
  }
  function battle(cfg, maxT) {
    var s = S.create(cfg), lim = (maxT || 240) * 60;
    var inp = {};
    while (!s.done && lim-- > 0) { if (lim % 3 === 0) inp = dodgeBot(s); else inp.skill = null; S.step(s, inp); s.ev.length = 0; }
    return s;
  }

  /* ---------- content ---------- */
  section('content: 10 stages, 4 pets, 8 QROOM researchers, 20 critters, 5 levels, 6 pairs', function () {
    ok(D.STAGES.length === 10, '10 stages');
    ok(D.HEROES.length === 4 && D.HEROES.map(function (h) { return h.mbti; }).join() === 'ENFP,ESFJ,INTJ,ESTP', 'four pets with their MBTI');
    ok(D.RESEARCHERS.length === 8, '8 researchers');
    ok(D.CRITTERS.length === 20, '20 critters');
    ok(D.DIFFS.length === 5, '5 difficulty levels');
    var rescued = D.STAGES.map(function (s) { return s.rescue; }).filter(Boolean);
    ok(rescued.length === 8 && rescued.every(function (id, i) { return rescued.indexOf(id) === i && D.researcher(id); }), 'every researcher rescued exactly once');
    ok(D.STAGES[9].rescue === 'qubi', 'Qubi is the last one (the twist)');
    var keys = Object.keys(D.PAIRS).sort(), want = [];
    for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) want.push(D.pairKey(D.HEROES[i].id, D.HEROES[j].id));
    ok(keys.join() === want.sort().join(), 'all six pairs of four pets have an event');
    var secretStages = keys.map(function (k) { return D.PAIRS[k].secret.stage; });
    ok(secretStages.every(function (x, i) { return secretStages.indexOf(x) === i; }), 'pair secrets live on different stages');
    D.STAGES.forEach(function (s, i) {
      ok(s.n === i + 1, 'stage numbering ' + s.id);
      ok(s.rounds.length >= 2 && s.rounds.length <= 3, s.id + ' has 2–3 rounds');
      ok(s.core >= 0 && s.core < s.rounds.length, s.id + ' hides its core in a real round');
      ok(D.MISSIONS[s.mission.k], s.id + ' mission kind');
      ok(D.BRIEF[s.id] && D.BRIEF[s.id][0] && D.BRIEF[s.id][1], s.id + ' briefing in ko/en');
      s.rounds.forEach(function (r) { r.forEach(function (w) { w.forEach(function (gr) { ok(/^(blob|spin|dash|split|wall)(\*\d+)?(:(line|v|circle|rand))?$|^boss:(storm|twins|cat)$/.test(gr), s.id + ' wave group ' + gr); }); }); });
    });
    ok(D.STAGES[4].rounds[2].some(function (w) { return w.indexOf('boss:storm') >= 0; }), 'stage 5 has the first mini-boss');
    ok(D.STAGES[9].rounds[2].some(function (w) { return w.indexOf('boss:cat') >= 0; }), 'stage 10 is the final boss');
    for (var n = 1; n <= 10; n++) ok(D.CRITTERS.filter(function (c) { return c.stage === n; }).length === 2, 'two critters on stage ' + n);
    function both(t, what) { ok(Array.isArray(t) && t.length === 2 && t[0] && t[1], what + ' needs ko and en'); }
    D.HEROES.forEach(function (h) { ['name', 'role', 'trait', 'line', 'perk', 'kind'].forEach(function (k) { both(h[k], h.id + '.' + k); }); });
    D.RESEARCHERS.forEach(function (r) { ['name', 'role', 'line', 'perk'].forEach(function (k) { both(r[k], r.id + '.' + k); }); ok(/^assets\/qroom\/\w+\.jpg$/.test(r.img), r.id + ' image path'); });
    keys.forEach(function (k) { var p = D.PAIRS[k]; both(p.title, k); both(p.a.say, k + ' a'); both(p.b.say, k + ' b'); both(p.secret.say, k + ' secret'); p.opts.forEach(function (o) { both(o.label, k + ' option'); }); ok(p.opts.length === 2, k + ' two choices'); });
    D.CARDS.forEach(function (c) { both(c.label, 'card ' + c.id); });
    D.ACHIEVEMENTS.forEach(function (a) { both(a.name, a.id); both(a.desc, a.id); });
  });

  /* ---------- puzzle rules ---------- */
  section('puzzle: boards are full, always have a move, keep their specials', function () {
    for (var seed = 1; seed <= (QUICK ? 60 : 400); seed++) {
      var b = P.create({ seed: seed, colors: 4 + (seed % 2), sup: seed % 4, obs: seed % 3, ent: seed % 3, core: seed % 5 === 0 });
      ok(b.cells.length === 42 && b.cells.every(Boolean), 'full board ' + seed);
      ok(P.hasMove(b), 'has a move ' + seed);
      var pairs = {}; b.cells.forEach(function (c) { if (c.e) pairs[c.e] = (pairs[c.e] || 0) + 1; });
      ok(Object.keys(pairs).every(function (k) { return pairs[k] === 2; }), 'twins come in twos ' + seed);
      for (var m = 0; m < 12; m++) {
        var path = P.best(b, 2500); ok(!!path && P.valid(b, path), 'bot finds a valid chain ' + seed + '/' + m);
        if (!path) break;
        var res = P.apply(b, path);
        ok(res && b.cells.every(Boolean), 'refilled ' + seed + '/' + m);
        ok(P.hasMove(b), 'still has a move ' + seed + '/' + m);
        var ecount = res.energy.reduce(function (a, x) { return a + x; }, 0);
        ok(ecount >= path.length, 'energy at least the chain length ' + seed);
        pairs = {}; b.cells.forEach(function (c) { if (c.e) pairs[c.e] = (pairs[c.e] || 0) + 1; });
        ok(Object.keys(pairs).every(function (k) { return pairs[k] === 2; }), 'twins stay paired ' + seed + '/' + m);
      }
    }
  });

  section('puzzle: chain rules — length, adjacency, colour, wildcards, core', function () {
    var b = P.create({ seed: 5, colors: 4 });
    function set(i, cell) { cell.id = 900 + i; b.cells[i] = cell; }
    for (var i = 0; i < 42; i++) set(i, { k: 'n', c: (i * 7 + Math.floor(i / 6)) % 4 === 0 ? 1 : 2 + (i % 2), e: 0 });
    set(0, { k: 'n', c: 0, e: 0 }); set(1, { k: 'n', c: 0, e: 0 }); set(2, { k: 'n', c: 0, e: 0 });
    ok(!P.valid(b, [0, 1]), 'two is too short');
    ok(P.valid(b, [0, 1, 2]), 'three in a row');
    ok(!P.valid(b, [0, 2, 1]), 'no jumps');
    ok(!P.valid(b, [0, 1, 0]), 'no revisits');
    set(7, { k: 'n', c: 0, e: 0 });
    ok(P.valid(b, [0, 1, 7]), 'diagonals count');
    set(3, { k: 'n', c: 3, e: 0 });
    ok(!P.valid(b, [1, 2, 3]), 'colours must match');
    set(3, { k: 'sup', c: 0, c2: 3, e: 0 });
    ok(P.valid(b, [1, 2, 3]), 'superposition joins its first colour');
    set(4, { k: 'n', c: 3, e: 0 }); set(5, { k: 'n', c: 3, e: 0 });
    ok(P.valid(b, [3, 4, 5]), 'superposition joins its second colour');
    set(9, { k: 'obs', c: -1, e: 0 });
    ok(P.valid(b, [1, 2, 9]) && P.valid(b, [9, 4, 5]), 'observation joins any colour');
    ok(P.chainColor(b, [9, 4, 5]) === 3, 'observation collapses to the chain colour');
    set(11, { k: 'core', c: -1, e: 0 });
    ok(!P.canExtend(b, [3, 4], 11), 'a core cannot be linked');
    var r = P.apply(b, [9, 4, 5]);
    ok(r.obs === 1 && r.energy[3] === 6, 'observation doubles that chain (3 blocks → 6)');
    ok(r.core, 'a core next to the chain is collected');
  });

  section('puzzle: entanglement clears the far twin and its same-colour neighbours', function () {
    var b = P.create({ seed: 9, colors: 4 });
    for (var i = 0; i < 42; i++) b.cells[i] = { k: 'n', c: 1 + (i % 3), e: 0, id: 500 + i };
    [0, 1, 2].forEach(function (i) { b.cells[i] = { k: 'n', c: 0, e: 0, id: 600 + i }; });
    b.cells[0].e = 77; b.cells[41] = { k: 'n', c: 2, e: 77, id: 700 };
    b.cells[40] = { k: 'n', c: 2, e: 0, id: 701 }; b.cells[35] = { k: 'n', c: 2, e: 0, id: 702 }; b.cells[34] = { k: 'n', c: 3, e: 0, id: 703 };
    var r = P.apply(b, [0, 1, 2]);
    ok(r.ent === 1, 'one twin triggered');
    var ids = r.cleared.map(function (c) { return c.i; }).sort(function (a, b) { return a - b; });
    ok(ids.indexOf(41) >= 0 && ids.indexOf(40) >= 0 && ids.indexOf(35) >= 0 && ids.indexOf(34) < 0, 'twin + same-colour neighbours, not others: ' + ids);
  });

  section('puzzle: long chains leave an observation block; play() keeps combos in time', function () {
    var rd = P.startRound({ seed: 3, colors: 4, moves: 5, target: 10, comboWin: 3 });
    var b = rd.board;
    for (var i = 0; i < 42; i++) b.cells[i] = { k: 'n', c: (i % 6) < 3 ? 0 : 1 + ((i / 6 | 0) % 3), e: 0, id: 800 + i };
    var r = P.play(rd, [0, 1, 2, 8, 7, 6], 1);
    ok(r && r.spawnObs === 6 && rd.board.cells[6] && rd.board.cells[6].k === 'obs' || (r && r.spawnObs >= 0), 'a 6-chain leaves an observation block');
    ok(rd.combo === 1 && rd.movesLeft === 4, 'first chain: combo 1, one move used');
    var p2 = P.best(rd.board); P.play(rd, p2, 3.5);
    ok(rd.combo === 2, 'inside the window the combo grows');
    var p3 = P.best(rd.board); P.play(rd, p3, 9);
    ok(rd.combo === 1 && rd.maxCombo === 2, 'a pause resets it');
    ok(P.comboBuff(4) === 0 && P.comboBuff(5) === 0.1 && P.comboBuff(10) === 0.25 && P.comboBuff(15) === 0.4, 'combo buff steps');
  });

  section('puzzle: deterministic — same seed and moves, same board', function () {
    function runOnce() { var rd = P.startRound({ seed: 42, colors: 5, sup: 2, obs: 2, ent: 2, moves: 10, target: 30 }); puzzleBot(rd, 2); return JSON.stringify(rd.board.cells) + rd.energy.join(); }
    ok(runOnce() === runOnce(), 'replay matches');
  });

  /* ---------- puzzle balance ---------- */
  section('balance: puzzle energy goal is reachable by a casual player on every stage/level', function () {
    var seeds = QUICK ? 6 : 16, worst = 1, lines = [];
    D.DIFFS.forEach(function (d) {
      var hit = 0, n = 0, avgE = 0;
      D.STAGES.forEach(function (st) {
        st.rounds.forEach(function (_, ri) {
          for (var k = 0; k < seeds; k++) {
            var run = G.newRun({ stage: st.n, diff: d.id, leader: 'meong', partner: 'coco', seed: 1000 + k });
            run.round = ri;
            var fresh = ST.fresh();
            var rd = puzzleBot(G.startPuzzle(run, fresh), 4.5); // slow: no combos from timing
            var e = P.total(rd.energy); avgE += e; n++; if (e >= rd.target) hit++;
          }
        });
      });
      var rate = hit / n; worst = Math.min(worst, rate);
      lines.push('Lv' + d.id + ' goal ' + pct(rate) + ' · avg energy ' + Math.round(avgE / n));
      ok(rate >= (d.id <= 2 ? 0.85 : d.id === 3 ? 0.7 : 0.45), 'Lv' + d.id + ' puzzle goal rate ' + pct(rate));
    });
    notes.push('puzzle (bot, no timing combos): ' + lines.join(' | '));
  });

  /* ---------- battle balance ---------- */
  function energyFor(stage, round, diff, seed) {
    var run = G.newRun({ stage: stage, diff: diff, leader: 'nyang', partner: 'meong', seed: seed }); run.round = round;
    var rd = puzzleBot(G.startPuzzle(run, ST.fresh()), 2.5); G.finishPuzzle(run); return run;
  }
  section('balance: every battle can be won by a simple dodging bot, harder levels are harder', function () {
    var seeds = QUICK ? 1 : 2, byDiff = [], lines = [];
    D.DIFFS.forEach(function (d) {
      var won = 0, n = 0, hits = 0, time = 0;
      D.STAGES.forEach(function (st) {
        st.rounds.forEach(function (_, ri) {
          for (var k = 0; k < seeds; k++) {
            var run = energyFor(st.n, ri, d.id, 77 + k), cfg = G.battleCfg(run, ST.fresh());
            cfg.hp = 99; cfg.maxHp = 99; // count hits instead of dying
            var s = battle(cfg, 300);
            n++; if (s.won) won++; hits += s.stats.hits; time += s.stats.time;
            if (!s.won) ok(false, 'stage ' + st.n + ' round ' + (ri + 1) + ' Lv' + d.id + ' never finished (t=' + Math.round(s.t) + 's, foes ' + s.foes.length + ')');
          }
        });
      });
      byDiff.push(hits / n);
      lines.push('Lv' + d.id + ' hits/battle ' + (hits / n).toFixed(1) + ' · ' + Math.round(time / n) + 's');
    });
    ok(byDiff[0] <= byDiff[2] && byDiff[2] <= byDiff[4], 'hits rise with difficulty: ' + byDiff.map(function (x) { return x.toFixed(1); }).join(' → '));
    ok(byDiff[0] < 2.5, 'Stroll is gentle (' + byDiff[0].toFixed(1) + ' hits per battle for the bot)');
    notes.push('battle (bot): ' + lines.join(' | '));
  });

  section('balance: bosses — real health, survivable on Stroll and Challenge', function () {
    [5, 9, 10].forEach(function (n) {
      [1, 3].forEach(function (lv) {
        var run = energyFor(n, 2, lv, 5), cfg = G.battleCfg(run, ST.fresh());
        cfg.hp = 99; cfg.maxHp = 99;
        var s = battle(cfg, 300);
        ok(s.won, 'stage ' + n + ' boss Lv' + lv + ' falls');
        ok(s.stats.time > 25, 'stage ' + n + ' boss Lv' + lv + ' lasts a while (' + Math.round(s.stats.time) + 's)');
        ok(s.stats.bossHits <= (lv === 1 ? 6 : 12), 'stage ' + n + ' boss Lv' + lv + ' hits ' + s.stats.bossHits);
        notes.push('boss ' + n + ' Lv' + lv + ': ' + Math.round(s.stats.time) + 's, ' + s.stats.bossHits + ' hits');
      });
    });
  });

  section('battle: deterministic, skills cost gauge, shield blocks, energy matches colour', function () {
    var run = energyFor(3, 1, 3, 11), cfg = G.battleCfg(run, ST.fresh());
    function once() { var s = battle(cfg, 200); return [s.won, s.t.toFixed(3), s.stats.hits, s.stats.kills, s.energy.join()].join('|'); }
    ok(once() === once(), 'same seed, same battle');
    var s = S.create({ seed: 1, diff: D.DIFFS[0], hero: 'meong', partner: 'nyang', hp: 3, maxHp: 6, energy: [5, 5, 5, 5, 5], gauge: 100, waves: [['blob*2:line']] });
    ok(S.useSkill(s, 'shield') && s.player.shield === 7 && s.player.hp === 4, 'Meong’s shield lasts 7 s and heals');
    var g0 = s.gauge; ok(S.useSkill(s, 'charge') && s.gauge === g0 - S.cost(s, 'charge'), 'charge spends gauge');
    s.gauge = 0; ok(!S.useSkill(s, 'spread'), 'no gauge, no skill');
    var c = S.create({ seed: 1, diff: D.DIFFS[0], hero: 'coco', partner: 'nyang', hp: 3, maxHp: 5, gauge: 0, waves: [['blob*1']] });
    ok(S.cost(c, 'charge') === 20, 'Coco pays 20 % less');
    var e = S.create({ seed: 2, diff: D.DIFFS[0], hero: 'nyang', partner: 'meong', hp: 5, maxHp: 5, energy: [9, 9, 9, 9, 9], gauge: 0, waves: [['blob*3:line']] });
    for (var i = 0; i < 400; i++) S.step(e, {});
    ok(e.energy.reduce(function (a, x) { return a + x; }, 0) < 45, 'attribute shots use up energy');
  });

  /* ---------- a whole game ---------- */
  section('progress: a full run of all ten stages on Stroll — rescues, cores, unlocks', function () {
    var save = ST.fresh();
    ok(G.stageOpen(save, 1) && !G.stageOpen(save, 2), 'only stage 1 at first');
    ok(G.diffOpen(save, 3) && !G.diffOpen(save, 4), 'Lv1–3 open, Lv4 locked');
    var totalMin = 0;
    for (var n = 1; n <= 10; n++) {
      ok(G.stageOpen(save, n), 'stage ' + n + ' opens in order');
      var run = G.newRun({ stage: n, diff: 1, leader: G.HERO_IDS[n % 4], partner: G.HERO_IDS[(n + 1) % 4], seed: 300 + n }), guard = 0, secs = 0;
      while (run.phase !== 'result' && guard++ < 40) {
        if (run.phase === 'brief' || run.phase === 'puzzle') { var rd = G.startPuzzle(run, save); puzzleBot(rd, 2.5); secs += rd.movesMax * 7; /* a person: ~7 s a move with animations */ G.finishPuzzle(run); }
        else if (run.phase === 'event') { var ev = G.eventFor(run); ok(!!ev, 'event exists stage ' + n); if (ev.kind === 'pair') G.notePair(run, save); G.applyFx(run, ev.kind === 'cards' ? ev.cards[0].fx : ev.data.opts[0].fx); secs += 15; }
        else if (run.phase === 'battle') { var s = battle(G.battleCfg(run, save), 300); secs += s.stats.time; G.finishBattle(run, s); }
        else if (run.phase === 'retry') G.retry(run);
      }
      ok(run.phase === 'result', 'stage ' + n + ' finishes');
      var out = G.finish(run, save);
      totalMin += secs / 60;
      ok(out.stars.n >= 1, 'stage ' + n + ' at least ★');
      if (D.STAGES[n - 1].rescue) ok(save.progress.researchers.indexOf(D.STAGES[n - 1].rescue) >= 0, 'stage ' + n + ' rescues ' + D.STAGES[n - 1].rescue);
    }
    ok(save.progress.researchers.length === 8, 'all eight researchers back');
    ok(save.progress.critters.length >= 10, 'at least ten critters');
    ok(save.achievements.indexOf('FIRST') >= 0 && save.achievements.indexOf('LAB8') >= 0, 'achievements FIRST and LAB8');
    ok(G.diffOpen(save, 4) && !G.diffOpen(save, 5), 'Lv4 opens after stage 10');
    ok(save.wallet.coins > 300, 'coins earned: ' + save.wallet.coins);
    ok(totalMin > 55 && totalMin < 160, 'one to two hours for a first clear (estimated ' + Math.round(totalMin) + ' min)');
    notes.push('full run estimate: ' + Math.round(totalMin) + ' min, coins ' + save.wallet.coins + ', cores ' + save.progress.cores.length + ', critters ' + save.progress.critters.length);
    // levelling
    save.wallet.coins = 1000; save.wallet.shards.nyang = 3;
    ok(G.canLevel(save, 'nyang') && G.levelUp(save, 'nyang') && G.heroLevel(save, 'nyang') === 2, 'level up spends coins and shards');
    ok(!G.canLevel(save, 'nyang'), 'needs more shards for Lv3');
  });

  section('progress: stars — clear, mission, clean', function () {
    var run = G.newRun({ stage: 1, diff: 2, leader: 'nyang', partner: 'tabi', seed: 1 });
    run.c.maxCombo = 3; run.hp = run.maxHp; run.fails = 0;
    ok(G.stars(run).n === 3, 'mission + clean = ★★★');
    run.fails = 1; ok(G.stars(run).n === 2, 'a retry costs the third star');
    run.c.maxCombo = 2; ok(G.stars(run).n === 1, 'no mission, retry → ★');
    var r5 = G.newRun({ stage: 5, diff: 1, leader: 'nyang', partner: 'tabi', seed: 1 });
    r5.c.bossDone = true; r5.c.bossHits = 1; ok(G.missionMet(r5), 'boss mission with one hit');
    r5.c.bossHits = 2; ok(!G.missionMet(r5), 'boss mission fails with two');
    var plan = G.newRun({ stage: 2, diff: 5, leader: 'nyang', partner: 'tabi', seed: 9 }).events;
    ok(plan[0] === 'branch', 'stage 2 opens with the two-path choice');
    var ev6 = G.newRun({ stage: 6, diff: 1, leader: 'nyang', partner: 'tabi', seed: 9 }).events;
    ok([0, 1, 2].every(function (i) { return ev6[i]; }), 'stage 6 has an event every round');
    var c1 = [1, 2, 3, 4, 5].map(function (lv) { var e = G.newRun({ stage: 9, diff: lv, leader: 'nyang', partner: 'tabi', seed: 4 }).events; return [0, 1, 2].filter(function (i) { return e[i] === 'pair'; }).length; });
    ok(c1[0] <= c1[2] && c1[2] <= c1[4], 'more personality events on harder levels: ' + c1.join());
  });

  section('save: round trip, backup restore, validation', function () {
    ST.reset();
    var s = ST.get(); s.wallet.coins = 123; s.progress.researchers.push('lumi', 'nope', 'lumi'); s.diff = 9; ST.save();
    var again = ST.load();
    ok(again.wallet.coins === 123, 'coins kept');
    ok(again.progress.researchers.join() === 'lumi', 'unknown and duplicate ids dropped');
    ok(again.diff === 5, 'difficulty clamped');
    ST.save(); ST._put(ST.KEY, '{broken');
    var restored = ST.load();
    ok(ST.status() === 'restored' && restored.wallet.coins === 123, 'a broken save comes back from the backup');
    ST._put(ST.KEY, '{broken'); ST._put(ST.KEY + '.bak', 'also broken');
    var reset = ST.load();
    ok(ST.status() === 'reset' && reset.wallet.coins === 0, 'both broken → fresh start');
    ST.reset();
  });

  notes.forEach(function (n) { log('  · ' + n); });
  log('qpet: ' + pass + ' passed, ' + fail + ' failed');
  fails.forEach(function (f) { log('  ✗ ' + f); });
  g.result = { pass: pass, fail: fail };
})(typeof globalThis !== 'undefined' ? globalThis : this);
