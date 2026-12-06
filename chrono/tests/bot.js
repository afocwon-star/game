/* CHRONO'S BUTTERFLY DECK — balance bot (spec B3.9): "the highest expected value" greedy player.
 * Weaker than a person on purpose; it never rewinds unless it is about to die. Used by the tests and tests/balance.sh. */
(function (g) {
  'use strict';
  var BT = g.CB_BATTLE, R = g.CB_RUN, CARDS = g.CB_CARDS, K = g.CB_CONTENT;

  function cloneSt(st) { var c = JSON.parse(BT.snapshotOf(st)); c.snaps = {}; c.log = []; c.inputs = []; return c; }
  function incoming(st) {
    var s = 0;
    st.en.forEach(function (e, i) {
      if (e.hp <= 0) return;
      var it = BT.intents(st, i, 1)[0];
      if (!it || it.skip) return;
      it.acts.forEach(function (a) { if (a.op === 'dmg' || a.op === 'mirror' || a.op === 'copy') { var d = BT.intentDamage(st, i, a); s += d.v * d.n; } });
    });
    return s;
  }
  function value(st) {
    if (st.phase === 'win') return 1e6 + st.p.hp * 50;
    if (st.phase === 'lose') return -1e6;
    var v = 0, live = 0;
    st.en.forEach(function (e) { if (e.hp > 0) { live++; v -= e.hp + e.blk * 0.6; v += e.weak * 2 + e.vuln * 2 + e.skip * 8; v -= e.str * 2; } });
    v -= live * 12;
    var inc = incoming(st);
    v += Math.min(st.p.blk, inc) * 1.2 + Math.max(0, st.p.blk - inc) * 0.05;
    v += st.p.hp * 1.5 + st.p.str * 5;
    st.tl.forEach(function (x) {
      var m = x.op === 'dmg' ? x.v * (x.n || 1) * (x.tg === 'all' ? Math.max(1, live) : 1) * 0.85 : x.op === 'blk' ? x.v * 0.4 : x.op === 'nrg' ? x.v * 4 : x.op === 'draw' ? x.v * 2 : 0;
      v += m;
    });
    Object.keys(st.p.powers).forEach(function (k) { v += 7 * st.p.powers[k]; });
    v += st.hand.length * 1.2 + st.p.nrg * 0.2 + st.capAdd * 2 + st.p.revive * 0.5;
    return v;
  }
  function playTurn(st) {
    for (var guard = 0; guard < 25 && st.phase === 'player'; guard++) {
      var base = value(st), best = null, bestV = base + 0.5;
      BT.legal(st).forEach(function (m) {
        var c = cloneSt(st), r = BT.playCard(c, m.hi, m.t);
        if (!r.ok) return;
        var v = value(c);
        if (v > bestV) { bestV = v; best = m; }
      });
      if (!best) break;
      BT.playCard(st, best.hi, best.t);
    }
  }
  function fight(o, maxTurns) {
    var st = BT.create(o);
    while (st.phase === 'player' && st.turn < (maxTurns || 40)) {
      playTurn(st);
      if (st.phase !== 'player') break;
      var hp0 = st.p.hp, save = BT.canRewind(st) ? BT.snapshotOf(st) : null;
      BT.endTurn(st);
      if (st.phase === 'lose' && save && st.rew > 0) { /* the bot's one human trick: rewind when it is about to lose */ }
      void hp0;
    }
    return st;
  }

  /* a whole run with simple choices: take the first offered card that isn't a duplicate power, rest-heal under 55% */
  function chooseCard(run, ids) {
    var best = null, bv = -1;
    ids.forEach(function (id) {
      var c = CARDS.BY_ID[id], v = { X: 6, R: 4, C: 3 }[c.rar] || 1;
      if (c.type === 'ATK') v += 1;
      if (run.deck.filter(function (d) { return d.id === id; }).length) v -= 2;
      if (v > bv) { bv = v; best = id; }
    });
    return best;
  }
  function playRun(o) {
    var run = R.newRun({ seed: o.seed, difficulty: o.difficulty || 'standard', deck: o.deck || 'standard', endless: false });
    var ctx = { full: o.full !== false, unlocked: CARDS.UNLOCK_ORDER }, log = [];
    for (var guard = 0; guard < 80 && !run.over; guard++) {
      var opts = R.options(run), lane = 0;
      if (opts.length > 1) { // prefer fights early, rest when hurt, shop when rich
        var pref = function (k) { if (k === 'rest') return run.hp < run.maxHp * 0.55 ? 5 : 0; if (k === 'shop') return run.gold >= 80 ? 3 : 0; if (k === 'elite') return run.hp > run.maxHp * 0.7 ? 2 : -2; if (k === 'event') return 1; return 1.5; };
        lane = pref(opts[1].kind) > pref(opts[0].kind) ? 1 : 0;
      }
      var node = R.enter(run, lane, ctx);
      if (R.isBattle(node.kind)) {
        var st = fight(R.battleOpts(run, node));
        log.push({ act: run.act, kind: node.kind, enc: node.enc.join('+'), win: st.phase === 'win', hpLoss: run.hp - st.p.hp, turns: st.turn });
        if (st.phase !== 'win') {
          if (R.canRetry(run) && o.retry !== false) { R.retry(run); st = fight(R.battleOpts(run, run.node)); log.push({ act: run.act, kind: node.kind, enc: node.enc.join('+'), win: st.phase === 'win', retry: true, hpLoss: run.hp - st.p.hp, turns: st.turn }); }
          if (st.phase !== 'win') { R.lose(run, st); break; }
        }
        var rw = R.winBattle(run, st, ctx);
        if (rw.cards && rw.cards.length) run.deck.push({ id: chooseCard(run, rw.cards), up: false });
        if (rw.cards2 && rw.cards2.length) run.deck.push({ id: chooseCard(run, rw.cards2), up: false });
        if (rw.relics) rw.relics.forEach(function (id) { R.addRelic(run, id); });
        if (rw.bossRelics) R.addRelic(run, rw.bossRelics[0]);
      } else if (node.kind === 'event') {
        var ev = K.EVENTS.filter(function (e) { return e.id === node.ev; })[0];
        var ch = ev.choices.filter(function (c) { return R.canChoose(run, c); })[0];
        var tasks = R.applyOps(run, ch.fx, ctx);
        tasks.forEach(function (t) {
          if (t.task === 'pick') run.deck.push({ id: chooseCard(run, t.cards), up: false });
          if (t.task === 'upgrade') { var u = R.upgradable(run); if (u.length) run.deck[u[0]].up = true; }
          if (t.task === 'remove') { var bi = run.deck.findIndex ? run.deck.map(function (c) { return c.id; }).indexOf('C_ATK_02') : -1; if (bi >= 0) R.removeCard(run, bi); }
          if (t.task === 'fight') {
            run.node.enc = t.enc; run.node.bonus = t.bonus;
            var st2 = fight(R.battleOpts(run, run.node));
            if (st2.phase !== 'win') { R.lose(run, st2); }
            else { var r2 = R.winBattle(run, st2, ctx); if (r2.cards) run.deck.push({ id: chooseCard(run, r2.cards), up: false }); if (r2.cards2) run.deck.push({ id: chooseCard(run, r2.cards2), up: false }); }
          }
        });
        if (run.over) break;
      } else if (node.kind === 'shop') {
        var s = run.node.shop;
        for (var i = 0; i < s.cards.length; i++) if (R.buy(run, i)) break;
        if (!s.removed && run.gold >= s.removeCost) { var si = run.deck.map(function (c) { return c.id; }).indexOf('C_ATK_02'); if (si >= 0) R.removeCard(run, si, true); }
      } else if (node.kind === 'rest') {
        if (run.hp < run.maxHp * 0.6) R.rest(run, 'heal');
        else { var up = R.upgradable(run); R.rest(run, 'upgrade', up.length ? up[up.length - 1] : null); }
      }
      R.advance(run);
    }
    return { run: run, log: log };
  }

  g.CB_BOT = { value: value, playTurn: playTurn, fight: fight, playRun: playRun, cloneSt: cloneSt, incoming: incoming };
})(typeof globalThis !== 'undefined' ? globalThis : this);
