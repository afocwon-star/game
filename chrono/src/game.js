/* CHRONO'S BUTTERFLY DECK — meta progress: the codex, memory fragments → card unlocks, records, achievements.
 * No DOM. Achievements earned in the free trial wait in trial.pendingAchievements and are granted when the
 * full game opens (spec A1.5.4 · B3.8). Practice mode leaves records and achievements alone (spec A2.6). */
(function (root) {
  'use strict';
  var CARDS = root.CB_CARDS, K = root.CB_CONTENT, D = root.CB_DATA, R = root.CB_RUN;

  var KNOWN = { cards: {}, relics: {}, enemies: {}, events: {} };
  CARDS.LIST.forEach(function (c) { KNOWN.cards[c.id] = 1; });
  Object.keys(K.RELICS).forEach(function (k) { KNOWN.relics[k] = 1; });
  Object.keys(K.ENEMIES).forEach(function (k) { KNOWN.enemies[k] = 1; });
  K.EVENTS.forEach(function (e) { KNOWN.events[e.id] = 1; });
  var TOTAL = { cards: CARDS.LIST.length, relics: Object.keys(K.RELICS).length, enemies: Object.keys(K.ENEMIES).length, events: K.EVENTS.length };

  function see(save, kind, id) {
    var list = save.meta[{ card: 'seenCards', relic: 'seenRelics', enemy: 'seenEnemies', event: 'seenEvents' }[kind]];
    if (list.indexOf(id) < 0) { list.push(id); return true; }
    return false;
  }
  function seeDeck(save, deck) { deck.forEach(function (c) { see(save, 'card', c.id); }); }

  /* memory fragments open cards in a fixed order, one every FRAG_PER */
  function syncUnlocks(save) {
    var n = Math.min(CARDS.UNLOCK_ORDER.length, Math.floor(save.meta.memoryFragments / CARDS.FRAG_PER));
    var had = save.meta.unlockedCards.slice(), now = CARDS.UNLOCK_ORDER.slice(0, n);
    save.meta.unlockedCards = now;
    return now.filter(function (id) { return had.indexOf(id) < 0; });
  }

  function grant(save, id, o) {
    o = o || {};
    if (o.practice) return false;
    if (save.achievements.indexOf(id) >= 0) return false;
    if (!o.full) { // the free trial: remember it, grant it in the full game
      if (save.trial.pendingAchievements.indexOf(id) < 0) { save.trial.pendingAchievements.push(id); return 'pending'; }
      return false;
    }
    save.achievements.push(id);
    return true;
  }
  function adoptPending(save) {
    var got = [];
    save.trial.mode = 'full';
    save.trial.pendingAchievements.forEach(function (id) { if (save.achievements.indexOf(id) < 0) { save.achievements.push(id); got.push(id); } });
    save.trial.pendingAchievements = [];
    return got;
  }
  function codexAch(save, o) {
    var out = [];
    if (save.meta.seenCards.length >= TOTAL.cards && grant(save, 'ALL_CARDS', o)) out.push('ALL_CARDS');
    if (save.meta.seenRelics.length >= TOTAL.relics && grant(save, 'ALL_RELICS', o)) out.push('ALL_RELICS');
    if (save.meta.seenEvents.length >= TOTAL.events && grant(save, 'EVENT_30', o)) out.push('EVENT_30');
    return out;
  }

  /* after a won battle: lifetime counters and battle achievements */
  function afterBattle(save, st, o) {
    var out = [];
    if (o.practice) return out;
    save.meta.battlesWon++;
    save.meta.echoPlayed += st.stats.echoPlayed;
    function g(id) { var r = grant(save, id, o); if (r) out.push(id); }
    if (save.meta.battlesWon >= 1) g('FIRST_WIN');
    if (save.meta.echoPlayed >= 10) g('ECHO_10');
    if (st.stats.maxTl >= 6) g('TIMELINE_6');
    if (st.stats.maxKillsTurn >= 3) g('ONE_TURN');
    return out;
  }
  function afterAct(save, act, o) {
    var out = [];
    if (act === 1 && grant(save, 'ACT1', o)) out.push('ACT1');
    if (act === 2 && grant(save, 'ACT2', o)) out.push('ACT2');
    return out;
  }

  /* the end of a run: score, records, fragments, unlocks, achievements */
  function finishRun(save, run, o) {
    o = o || {};
    var m = save.meta, res = { score: R.score(run, o.practice), frags: 0, unlocked: [], ach: [], newBest: false, endlessOpened: false };
    m.totalRuns++;
    res.frags = R.fragments(run);
    m.memoryFragments += res.frags;
    res.unlocked = syncUnlocks(save);
    var win = run.over && run.over.win;
    if (o.practice) return res;
    function g(id) { var r = grant(save, id, o); if (r) res.ach.push(id); }
    if (win && !run.over.daily) {
      m.clears++;
      g('CLEAR');
      if (!run.stats.rewinds) g('NO_REWIND');
      if (run.difficulty === 'challenge') g('DIFF_2');
      if (run.difficulty === 'extreme') { g('DIFF_2'); g('DIFF_3'); }
      if (run.difficulty === 'flawless') { g('DIFF_2'); g('DIFF_3'); g('DIFF_4'); }
      if (R.curseCount(run) >= 3) g('CURSE_WIN');
      if (run.stats.playedSec > 0 && run.stats.playedSec <= 720) g('SPEEDRUN');
      if (m.diffCleared.indexOf(run.difficulty) < 0) m.diffCleared.push(run.difficulty);
      if (!m.endlessUnlocked) { m.endlessUnlocked = true; res.endlessOpened = true; }
    }
    if (run.endless && run.loop > 0) { if (res.score > m.bestEndless) { m.bestEndless = res.score; res.newBest = true; } }
    else if (run.daily) {
      var prev = m.dailies[run.daily] || 0;
      if (res.score > prev) { m.dailies[run.daily] = res.score; res.newBest = true; }
      var keys = Object.keys(m.dailies).sort(); while (keys.length > 30) delete m.dailies[keys.shift()];
    } else if (res.score > m.best) { m.best = res.score; res.newBest = true; }
    m.history.push({ at: new Date().toISOString().slice(0, 10), score: res.score, win: !!win, act: run.act, diff: run.difficulty, loop: run.loop, daily: run.daily || null });
    m.history = m.history.slice(-10);
    return res;
  }
  function diffOpen(save, d) {
    var need = D.DIFFS[d].need;
    return !need || save.meta.diffCleared.indexOf(need) >= 0 || (need === 'standard' && save.meta.clears > 0);
  }
  function codexCount(save) {
    var m = save.meta;
    return { cards: m.seenCards.length, relics: m.seenRelics.length, enemies: m.seenEnemies.length, events: m.seenEvents.length, total: TOTAL };
  }

  root.CB_GAME = {
    KNOWN: KNOWN, TOTAL: TOTAL, see: see, seeDeck: seeDeck, syncUnlocks: syncUnlocks, grant: grant, adoptPending: adoptPending,
    codexAch: codexAch, afterBattle: afterBattle, afterAct: afterAct, finishRun: finishRun, diffOpen: diffOpen, codexCount: codexCount
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
