/* LUCKY STACK — between runs: levels (which charms the shop may offer), achievements (which bags open),
 * records, the daily challenge and its streak. Pure functions over the save's `profile`; no DOM, no clock
 * (callers pass today's date key). */
(function (root) {
  'use strict';
  var D = root.LS_DATA;

  function freshProfile() {
    return {
      xp: 0, level: 1, runs: 0, wins: 0, bestScore: 0, bestRound: 0, achievements: [], seen: [],
      life: { lines: 0, flushes: 0, perfect: 0, gold: 0, best: 0 },
      daily: { date: '', best: 0, tries: 0, done: false }, streak: { last: '', n: 0, best: 0 }, history: []
    };
  }
  function pool(p) { return D.CHARMS.filter(function (c) { return c.lv <= p.level; }).map(function (c) { return c.id; }); }
  function bagOpen(p, id) { var b = D.BAG[id]; return !!b && (!b.unlock || p.achievements.indexOf(b.unlock.ach) >= 0); }
  function charmsAt(level) { return D.CHARMS.filter(function (c) { return c.lv === level; }).map(function (c) { return c.id; }); }

  /* xp for one finished run */
  function xpOf(run) { return 10 + 15 * run.stats.rounds + (run.stats.rounds >= D.ROUNDS_TO_WIN ? 40 : 0); }
  function addXp(p, xp) {
    var ups = [];
    p.xp += xp;
    while (p.level < D.MAX_LEVEL && p.xp >= D.xpFor(p.level)) { p.xp -= D.xpFor(p.level); p.level++; ups.push({ level: p.level, charms: charmsAt(p.level) }); }
    if (p.level >= D.MAX_LEVEL) p.xp = Math.min(p.xp, D.xpFor(p.level));
    return ups;
  }

  /* achievements reachable from the run so far (called after every move, so they pop the moment they happen) */
  function liveAch(p, run) {
    var s = run.stats, got = [];
    if (!run.got) run.got = [];
    function give(id, cond) { if (cond && p.achievements.indexOf(id) < 0) { p.achievements.push(id); got.push(id); run.got.push(id); } }
    give('first', s.lines >= 1);
    give('double', s.maxLines >= 2);
    give('quad', s.maxLines >= 4);
    give('combo5', s.maxCombo >= 5);
    give('flush', s.flushes >= 1);
    give('flush10', p.life.flushes + s.flushes >= 10);
    give('perfect', s.perfect >= 1);
    give('ante2', run.round >= 4);
    give('boss', s.rounds >= 3);
    give('win', s.rounds >= D.ROUNDS_TO_WIN);
    give('big10k', s.best >= 10000);
    give('full5', run.charms.length >= D.MAX_CHARMS);
    give('endless12', run.round >= 12);
    run.charms.forEach(function (c) { if (p.seen.indexOf(c.id) < 0) p.seen.push(c.id); });
    return got;
  }

  function prevDay(key) {
    var a = key.split('-').map(Number), d = new Date(Date.UTC(a[0], a[1] - 1, a[2]) - 86400000);
    return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2);
  }
  function dailyState(p, today) {
    if (p.daily.date !== today) return { date: today, best: 0, tries: 0, done: false };
    return p.daily;
  }

  /* a run ended (lost, quit, or won and stopped). Records it once; returns what changed for the result screen. */
  function finishRun(p, run) {
    if (run.recorded) return run.recorded;
    liveAch(p, run);
    var out = { xp: xpOf(run), ups: [], ach: run.got.slice(), newBest: false, bags: [], daily: null };
    p.runs++; if (run.stats.rounds >= D.ROUNDS_TO_WIN) p.wins++;
    var s = run.stats;
    p.life.lines += s.lines; p.life.flushes += s.flushes; p.life.perfect += s.perfect; p.life.gold += s.gold; p.life.best = Math.max(p.life.best, s.best);
    if (run.daily) {
      var d = p.daily = dailyState(p, run.daily);
      d.tries++; d.done = true;
      if (run.total > d.best) { d.best = run.total; out.newBest = true; }
      if (p.streak.last !== run.daily) { p.streak.n = p.streak.last === prevDay(run.daily) ? p.streak.n + 1 : 1; p.streak.last = run.daily; p.streak.best = Math.max(p.streak.best, p.streak.n); }
      out.daily = { best: d.best, streak: p.streak.n };
      ['daily', p.streak.n >= 3 ? 'streak3' : null].forEach(function (id) { if (id && p.achievements.indexOf(id) < 0) { p.achievements.push(id); out.ach.push(id); } });
    } else {
      if (run.total > p.bestScore) { p.bestScore = run.total; out.newBest = true; }
    }
    p.bestRound = Math.max(p.bestRound, run.round);
    out.ups = addXp(p, out.xp);
    D.BAGS.forEach(function (b) { if (b.unlock && out.ach.indexOf(b.unlock.ach) >= 0) out.bags.push(b.id); });
    p.history.unshift({ score: run.total, round: run.round, bag: run.bag, daily: run.daily || null, charms: run.charms.map(function (c) { return c.id; }) });
    p.history = p.history.slice(0, 10);
    run.recorded = out;
    return out;
  }

  root.LS_META = { freshProfile: freshProfile, pool: pool, bagOpen: bagOpen, charmsAt: charmsAt, xpOf: xpOf, addXp: addXp,
    liveAch: liveAch, finishRun: finishRun, dailyState: dailyState, prevDay: prevDay };
})(typeof globalThis !== 'undefined' ? globalThis : this);
