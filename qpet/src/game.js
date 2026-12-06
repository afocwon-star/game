/* QUANTUM PET RESCUE — the run (one stage attempt) and progression. Pure: no DOM, no clock, no storage.
 * A stage is rounds of  puzzle → (branch / MBTI pair event / probability cards) → battle.  Losing a battle offers a retry
 * of that battle with full health (★3 needs no retries). The result writes stars, rescues, cores, coins and shards to the save. */
(function (root) {
  'use strict';
  var D = root.QP_DATA, P = root.QP_PUZZLE;
  var HERO_IDS = D.HEROES.map(function (h) { return h.id; });

  function perks(save) { var o = {}; (save.progress.researchers || []).forEach(function (id) { o[id] = true; }); return o; }
  function heroLevel(save, id) { return Math.max(1, Math.min(5, (save.heroes && save.heroes[id]) | 0 || 1)); }
  function maxHp(hero, level) { return 5 + (hero === 'meong' ? 1 : 0) + (level >= 3 ? 1 : 0); }
  function stageRec(save, n) { var p = save.progress.stages; if (!p[n]) p[n] = { stars: [0, 0, 0, 0, 0], cleared: false, mission: [false, false, false, false, false] }; return p[n]; }
  function cleared(save, n) { var r = save.progress.stages[n]; return !!(r && r.cleared); }
  function stageOpen(save, n) { return n === 1 || cleared(save, n - 1); }
  function diffOpen(save, id) {
    if (id <= 3) return true;
    var r = save.progress.stages[10];
    if (id === 4) return !!(r && r.cleared);
    return !!(r && r.stars[3] > 0);
  }

  function newRun(o) {
    var st = D.STAGES[o.stage - 1], diff = D.DIFFS[o.diff - 1];
    var r = {
      stage: o.stage, diff: o.diff, leader: o.leader, partner: o.partner, seed: o.seed >>> 0, attempt: 0,
      round: 0, rounds: st.rounds.length, phase: 'brief', hp: 0, maxHp: 0, level: o.level || 1,
      nextPuzzle: {}, nextBattle: {}, coinMul: 0, coinBonus: 0, fails: 0,
      puzzle: null, energy: [0, 0, 0, 0, 0], goalMet: false, comboBuff: 0,
      c: { maxCombo: 0, sup: 0, obs: 0, ent: 0, clones: 0, bossHits: 0, bossDone: false, cleanRounds: 0, kills: 0, core: false, longest: 0, bossNoHit: false },
      pairSeen: false, events: plan(st, diff, o.seed >>> 0)
    };
    r.maxHp = maxHp(o.leader, r.level); r.hp = r.maxHp;
    return r;
  }
  /* which rounds get an event after their puzzle. Higher difficulty → more personality events (spec page 4 §3). */
  function plan(st, diff, seed) {
    var rand = P.rng(P.hashSeed('events', st.n, diff.id, seed)), ev = {}, i;
    for (i = 0; i < st.rounds.length; i++) ev[i] = null;
    if (st.branch) ev[0] = 'branch'; // stage 2: the garden splits after the first puzzle
    var slots = []; for (i = st.n === 1 ? 1 : 0; i < st.rounds.length; i++) if (!ev[i]) slots.push(i);
    var n = Math.min(slots.length, diff.events);
    while (n-- > 0 && slots.length) { var k = Math.floor(rand() * slots.length); ev[slots.splice(k, 1)[0]] = 'pair'; }
    if (st.cards) for (i = 0; i < st.rounds.length; i++) if (!ev[i]) ev[i] = 'cards';
    return ev;
  }

  function roundSeed(r, what) { return P.hashSeed(what, r.seed, r.stage, r.diff, r.round, r.attempt); }

  function puzzleCfg(r, save) {
    var st = D.STAGES[r.stage - 1], diff = D.DIFFS[r.diff - 1], pk = perks(save), np = r.nextPuzzle;
    var cores = save.progress.cores || [];
    return {
      seed: roundSeed(r, 'pz'), colors: diff.colors,
      moves: diff.moves + (pk.nexi ? 1 : 0) + (np.moves || 0),
      target: target(r.stage, r.round, diff.moves),
      sup: (st.pz.sup || 0) * (np.supBoost ? 2 : 1), obs: st.pz.obs || 0, ent: st.pz.ent || 0,
      core: st.core === r.round && cores.indexOf(r.stage) < 0,
      comboWin: 3 + (r.leader === 'nyang' ? 1.5 : 0) + (pk.lumi ? 0.4 : 0) + (np.comboWin || 0),
      obsMul: pk.orbi ? 3 : 2, supBoost: !!np.supBoost, autoHint: diff.autoHint, hintAlways: r.leader === 'tabi'
    };
  }
  /* the energy goal: about 3.3–4.9 energy per move — a casual 4–5 block chain each move gets there */
  function target(stage, round, moves) { return Math.round((moves || 14) * (3.2 + stage * 0.12 + round * 0.25)); }

  function startPuzzle(r, save) { r.phase = 'puzzle'; r.puzzle = P.startRound(puzzleCfg(r, save)); return r.puzzle; }
  function finishPuzzle(r) {
    var pz = r.puzzle, s = pz.stats;
    r.energy = pz.energy.slice();
    r.goalMet = P.total(pz.energy) >= pz.target;
    r.comboBuff = P.comboBuff(pz.maxCombo);
    r.c.maxCombo = Math.max(r.c.maxCombo, pz.maxCombo);
    r.c.sup += s.sup; r.c.obs += s.obs; r.c.ent += s.ent; r.c.longest = Math.max(r.c.longest, s.longest);
    if (s.core) r.c.core = true;
    r.nextPuzzle = {};
    r.phase = r.events[r.round] ? 'event' : 'battle';
    return r.phase;
  }

  /* the event shown after this round's puzzle */
  function eventFor(r) {
    var kind = r.events[r.round];
    if (kind === 'branch') return { kind: 'branch', data: D.BRANCH };
    if (kind === 'cards') {
      var rand = P.rng(roundSeed(r, 'cards')), pool = D.CARDS.slice(), pick = [];
      for (var i = 0; i < 3; i++) pick.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
      return { kind: 'cards', cards: pick };
    }
    if (kind === 'pair') { var key = D.pairKey(r.leader, r.partner); return { kind: 'pair', key: key, data: D.PAIRS[key] }; }
    return null;
  }
  /* apply one chosen effect. heal/coins happen now; the rest wait for the next battle or puzzle. */
  function applyFx(r, fx) {
    var nb = r.nextBattle;
    Object.keys(fx).forEach(function (k) {
      var v = fx[k];
      if (k === 'heal') r.hp = Math.min(r.maxHp, r.hp + v);
      else if (k === 'coins') r.coinBonus += v;
      else if (k === 'coinMul') r.coinMul += v;
      else if (k === 'moves' || k === 'comboWin' || k === 'supBoost') r.nextPuzzle[k] = (r.nextPuzzle[k] || 0) + v;
      else if (k === 'allEnergy') for (var c = 0; c < 5; c++) r.energy[c] += v;
      else if (k === 'lowEnergy') {
        var order = [0, 1, 2, 3, 4].sort(function (a, b) { return r.energy[a] - r.energy[b]; });
        r.energy[order[0]] += v; r.energy[order[1]] += v;
      } else nb[k] = (nb[k] || 0) + v;
    });
    r.phase = 'battle';
  }

  function battleCfg(r, save) {
    var st = D.STAGES[r.stage - 1], diff = D.DIFFS[r.diff - 1], pk = perks(save), nb = r.nextBattle;
    var d = {}; for (var k in diff) d[k] = diff[k];
    d.bspd = diff.bspd * (1 + (nb.ebspd || 0));
    return {
      seed: roundSeed(r, 'bt'), diff: d, mods: nb, hero: r.leader, partner: r.partner, level: r.level,
      energy: r.energy, hp: r.hp, maxHp: r.maxHp, waves: st.rounds[r.round], tunnel: !!st.tunnel, perks: pk, comboBuff: r.comboBuff,
      gauge: Math.min(100, Math.round(P.total(r.energy) * 0.25) + (r.goalMet ? 30 : 0) + (pk.nova ? 15 : 0) + (nb.gauge || 0))
    };
  }
  function isBossRound(r) { var st = D.STAGES[r.stage - 1], w = st.rounds[r.round]; return w.some(function (g) { return g.some(function (x) { return /^boss:/.test(x); }); }); }

  /* s = the finished QP_SHOOT state */
  function finishBattle(r, s) {
    r.c.kills += s.stats.kills;
    if (!s.won) { r.fails++; r.phase = 'retry'; return 'retry'; }
    r.c.clones += s.stats.clones;
    if (s.stats.hits === 0) r.c.cleanRounds++;
    if (isBossRound(r)) { r.c.bossHits += s.stats.bossHits; r.c.bossDone = true; r.c.bossNoHit = s.stats.bossNoHit; }
    r.hp = s.player.hp; r.energy = s.energy.slice();
    r.nextBattle = {};
    r.round++;
    r.phase = r.round >= r.rounds ? 'result' : 'puzzle';
    return r.phase;
  }
  /* retry the lost battle: full health, the energy you brought, a new seed */
  function retry(r) { r.hp = r.maxHp; r.attempt++; r.phase = 'battle'; }

  function missionMet(r) {
    var m = D.STAGES[r.stage - 1].mission, c = r.c;
    if (m.k === 'maxCombo') return c.maxCombo >= m.n;
    if (m.k === 'sup') return c.sup >= m.n;
    if (m.k === 'ent') return c.ent >= m.n;
    if (m.k === 'obs') return c.obs >= m.n;
    if (m.k === 'bossHits') return c.bossDone && c.bossHits <= m.max;
    if (m.k === 'clones') return c.clones >= m.n;
    if (m.k === 'cleanRound') return c.cleanRounds >= m.n;
    return false;
  }
  /* ★ clear · ★ mission · ★ no retries and at least half health left */
  function stars(r) {
    var m = missionMet(r), clean = r.fails === 0 && r.hp * 2 >= r.maxHp;
    return { list: [true, m, clean], n: 1 + (m ? 1 : 0) + (clean ? 1 : 0), mission: m, clean: clean };
  }

  /* write the result into the save; returns what is new (for the result screen) */
  function finish(r, save) {
    var st = D.STAGES[r.stage - 1], diff = D.DIFFS[r.diff - 1], pk = perks(save), pr = save.progress;
    var sr = stars(r), rec = stageRec(save, r.stage), out = { stars: sr, newRescue: null, critters: [], core: false, coins: 0, shards: {}, secret: null, achievements: [], firstClear: !rec.cleared, best: false };
    out.best = sr.n > rec.stars[r.diff - 1];
    rec.stars[r.diff - 1] = Math.max(rec.stars[r.diff - 1], sr.n);
    if (sr.mission) rec.mission[r.diff - 1] = true;
    rec.cleared = true;
    // QROOM researcher
    if (st.rescue && pr.researchers.indexOf(st.rescue) < 0) { pr.researchers.push(st.rescue); out.newRescue = st.rescue; }
    // critters: one for clearing, one for the mission
    D.CRITTERS.forEach(function (cr) {
      if (cr.stage !== r.stage) return;
      if ((cr.slot === 0 || sr.mission) && pr.critters.indexOf(cr.id) < 0) { pr.critters.push(cr.id); out.critters.push(cr.id); }
    });
    if (r.c.core && pr.cores.indexOf(r.stage) < 0) { pr.cores.push(r.stage); out.core = true; }
    // pair secret line
    var key = D.pairKey(r.leader, r.partner), pair = D.PAIRS[key];
    if (pair && pair.secret.stage === r.stage && pr.secrets.indexOf(key) < 0) { pr.secrets.push(key); out.secret = key; r.coinBonus += 50; }
    // coins and shards
    var coins = (30 + 10 * sr.n + (pk.zero ? r.c.kills : 0)) * diff.coin * (1 + r.coinMul) * (pk.qubi ? 1.2 : 1) + r.coinBonus;
    out.coins = Math.round(coins); save.wallet.coins += out.coins;
    var boss = st.rounds.some(function (w) { return w.some(function (g) { return /^boss:/.test(g); }); }) ? 1 : 0;
    out.shards[r.leader] = 2 + boss; out.shards[r.partner] = 1 + boss;
    Object.keys(out.shards).forEach(function (h) { save.wallet.shards[h] = (save.wallet.shards[h] || 0) + out.shards[h]; });
    // records
    var hs = pr.heroStars[r.leader] || (pr.heroStars[r.leader] = {});
    hs[r.stage] = Math.max(hs[r.stage] || 0, sr.n);
    pr.bestCombo = Math.max(pr.bestCombo || 0, r.c.maxCombo);
    pr.longest = Math.max(pr.longest || 0, r.c.longest);
    if (r.pairSeen && pr.pairsSeen.indexOf(key) < 0) pr.pairsSeen.push(key);
    out.achievements = checkAchievements(save, r);
    return out;
  }
  /* mark a pair event as seen even if the run is abandoned later */
  function notePair(r, save) { r.pairSeen = true; var key = D.pairKey(r.leader, r.partner), pr = save.progress; if (pr.pairsSeen.indexOf(key) < 0) pr.pairsSeen.push(key); }

  function totalStars(save, diffIdx) { var n = 0; for (var i = 1; i <= 10; i++) { var r = save.progress.stages[i]; if (r) n += r.stars[diffIdx]; } return n; }
  function checkAchievements(save, r) {
    var pr = save.progress, have = save.achievements, got = [];
    function give(id, cond) { if (cond && have.indexOf(id) < 0) { have.push(id); got.push(id); } }
    give('FIRST', cleared(save, 1));
    give('LAB8', pr.researchers.length >= 8);
    give('CORES', pr.cores.length >= 10);
    give('COMBO10', pr.bestCombo >= 10);
    give('COMBO20', pr.bestCombo >= 20);
    give('CHAIN12', pr.longest >= 12);
    give('PAIRS', pr.pairsSeen.length >= 6);
    give('SECRETS', pr.secrets.length >= 6);
    give('NOHIT', r && r.c.bossDone && r.c.bossNoHit);
    give('STARS30', [0, 1, 2, 3, 4].some(function (d) { return totalStars(save, d) >= 30; }));
    give('RUSH', save.progress.stages[10] && save.progress.stages[10].stars[4] > 0);
    give('CRITTERS', pr.critters.length >= 20);
    return got;
  }

  function levelCost(save, hero) { var lv = heroLevel(save, hero); return lv >= 5 ? null : D.LEVEL_COST[lv]; }
  function canLevel(save, hero) { var c = levelCost(save, hero); return !!c && save.wallet.coins >= c.coins && (save.wallet.shards[hero] || 0) >= c.shards; }
  function levelUp(save, hero) {
    if (!canLevel(save, hero)) return false;
    var c = levelCost(save, hero);
    save.wallet.coins -= c.coins; save.wallet.shards[hero] -= c.shards; save.heroes[hero] = heroLevel(save, hero) + 1;
    return true;
  }

  root.QP_GAME = {
    HERO_IDS: HERO_IDS, perks: perks, heroLevel: heroLevel, maxHp: maxHp, stageOpen: stageOpen, diffOpen: diffOpen, cleared: cleared, stageRec: stageRec,
    newRun: newRun, puzzleCfg: puzzleCfg, target: target, startPuzzle: startPuzzle, finishPuzzle: finishPuzzle, eventFor: eventFor, applyFx: applyFx,
    battleCfg: battleCfg, isBossRound: isBossRound, finishBattle: finishBattle, retry: retry, missionMet: missionMet, stars: stars, finish: finish,
    notePair: notePair, totalStars: totalStars, checkAchievements: checkAchievements, levelCost: levelCost, canLevel: canLevel, levelUp: levelUp
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
