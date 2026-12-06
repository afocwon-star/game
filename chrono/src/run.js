/* CHRONO'S BUTTERFLY DECK — the run director (spec A2.1 · A2.6 · A2.7 · B3.7).
 * A run: act 1 (past) → act 2 (present) → act 3 (future) → the last Chrono. Each act is four steps with two doors each,
 * then the boss. Rewards, the shop, rest, events and the score live here; the battle itself is battle.js.
 * Pure and seeded like the battle: the run keeps its own rng, so a seed (and a daily date) always lays out the same run.
 * The one thing this file asks the outside is `full` — whether the paid acts and cards are open (passed in, never looked up). */
(function (root) {
  'use strict';
  var CARDS = root.CB_CARDS, K = root.CB_CONTENT, D = root.CB_DATA, BT = root.CB_BATTLE;
  function rnd(run) { return BT.rnd(run); }
  function rint(run, n) { return BT.rint(run, n); }
  function pick(run, a) { return a[rint(run, a.length)]; }
  function range(run, r) { return r[0] + rint(run, r[1] - r[0] + 1); }
  function mix(a, b) { return (Math.imul(a ^ 0x5bd1e995, 0x01000193) ^ Math.imul(b + 0x9e3779b9, 0x85ebca6b)) >>> 0; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- the card pool (spec B3.7: one function, used by rewards, the shop and events) ---------- */
  function cardPool(act, full, unlocked, filter) {
    var limit = full ? 99 : 1;
    return CARDS.LIST.filter(function (c) {
      if (c.rar === 'B' || c.rar === 'K' || c.rar === 'S') return false;
      if (Math.min.apply(null, c.acts) > limit) return false;
      if (c.acts.indexOf(Math.min(act, 3)) < 0) return false;
      if (CARDS.UNLOCK_ORDER.indexOf(c.id) >= 0 && (unlocked || []).indexOf(c.id) < 0) return false;
      return !filter || filter(c);
    });
  }
  function relicPool(act, full, owned, rar) {
    var limit = full ? 99 : 1;
    return Object.keys(K.RELICS).map(function (k) { return K.RELICS[k]; }).filter(function (r) {
      return r.rar === rar && Math.min.apply(null, r.acts) <= limit && r.acts.indexOf(Math.min(act, 3)) >= 0 && owned.indexOf(r.id) < 0;
    }).map(function (r) { return r.id; });
  }

  /* ---------- a new run ---------- */
  function newRun(o) {
    var diff = D.DIFFS[o.difficulty] ? o.difficulty : 'standard';
    var seed = (o.seed >>> 0) || 1;
    var deck = (CARDS.DECKS[o.deck] || CARDS.DECKS.standard).map(function (id) { return { id: id, up: false }; });
    if (D.DIFFS[diff].curse) deck.push({ id: D.DIFFS[diff].curse, up: false });
    var run = {
      v: 1, seed: seed, rng: seed ^ 0xA5A5A5A5, difficulty: diff, deckType: CARDS.DECKS[o.deck] ? o.deck : 'standard',
      daily: o.daily || null, endless: !!o.endless, loop: 0, act: 1, step: 0,
      hp: D.PLAYER.hp, maxHp: D.PLAYER.hp, gold: D.PLAYER.gold, deck: deck, relics: [], maps: {}, path: [],
      retryUsed: false, node: null, entry: null, pending: null, seenEvents: [], usedEnc: [],
      score: { acts: 0, bossBonus: 0 },
      stats: { battles: 0, elites: 0, bosses: 0, kills: 0, rewinds: 0, cardsPlayed: 0, echoPlayed: 0, maxTl: 0, maxKillsTurn: 0, playedSec: 0, retries: 0 },
      over: null
    };
    genMap(run, 1);
    return run;
  }

  /* ---------- the map: 4 steps × 2 doors, then the boss (act 3: then the last Chrono) ---------- */
  var STEPS = [
    [['fight', 'fight'], ['fight', 'event']],
    [['event', 'elite'], ['event', 'fight']],
    [['fight', 'shop'], ['elite', 'shop']],
    [['rest', 'event'], ['rest', 'fight']]
  ];
  function genMap(run, act) {
    var r = { rng: mix(run.seed, act * 31 + run.loop * 977) };
    var diff = D.DIFFS[run.difficulty], steps = [], usedEv = run.seenEvents.slice(), usedN = [];
    STEPS.forEach(function (variants, si) {
      var lanes = pick(r, variants).slice();
      if (rint(r, 2)) lanes.reverse();
      if (si === 2 && diff.elites && lanes.indexOf('fight') >= 0) lanes[lanes.indexOf('fight')] = 'elite';   // challenge+: more elites
      if (si === 0 && run.loop > 0) lanes[1] = 'elite';                                                    // endless: +1 elite a loop
      steps.push(lanes.map(function (kind) { return makeNode(r, run, act, kind, usedEv, usedN); }));
    });
    var bosses = K.ENC[act].B;
    steps.push([makeNode(r, run, act, 'boss', usedEv, usedN, pick(r, bosses))]);
    if (act === 3) steps.push([makeNode(r, run, act, 'final', usedEv, usedN, K.ENC[3].F[0])]);
    run.maps[act] = steps;
    return steps;
  }
  function makeNode(r, run, act, kind, usedEv, usedN, enc) {
    var n = { kind: kind };
    if (kind === 'fight') {
      var pool = K.ENC[act].N.filter(function (e) { return usedN.indexOf(e.join()) < 0; });
      if (!pool.length) pool = K.ENC[act].N;
      if (act === 1 && !usedN.length) pool = [['E_01'], ['E_04', 'E_04']];   // a gentle first fight
      n.enc = pick(r, pool); usedN.push(n.enc.join());
    } else if (kind === 'elite') n.enc = pick(r, K.ENC[act].E);
    else if (kind === 'boss' || kind === 'final') n.enc = enc;
    else if (kind === 'event') {
      var evs = K.EVENTS.filter(function (e) { return e.act === act && usedEv.indexOf(e.id) < 0; });
      if (!evs.length) evs = K.EVENTS.filter(function (e) { return e.act === act; });
      n.ev = pick(r, evs).id; usedEv.push(n.ev);
    }
    return n;
  }
  function options(run) { return (run.maps[run.act] || [])[run.step] || []; }
  function lastStep(run) { return run.maps[run.act].length - 1; }

  /* entering a node: the save point (spec B2.4) */
  function enter(run, lane, o) {
    var opts = options(run), node = opts[lane] || opts[0];
    run.node = clone(node); run.node.act = run.act; run.node.step = run.step; run.node.lane = opts[lane] ? lane : 0; run.node.attempt = 0;
    run.path.push([run.act, run.step, run.node.lane]);
    run.entry = { hp: run.hp, maxHp: run.maxHp, gold: run.gold, deck: clone(run.deck), relics: run.relics.slice() };
    if (node.kind === 'shop') run.node.shop = makeShop(run, o);
    return run.node;
  }
  function isBattle(kind) { return kind === 'fight' || kind === 'elite' || kind === 'boss' || kind === 'final'; }
  function encKind(kind) { return kind === 'elite' ? 'E' : kind === 'boss' ? 'B' : kind === 'final' ? 'F' : 'N'; }

  function battleOpts(run, node, o) {
    o = o || {};
    var diff = D.DIFFS[run.difficulty];
    return {
      seed: mix(mix(run.seed, run.act * 100 + run.step * 10 + (node.lane || 0)), run.loop * 7 + (node.attempt || 0)),
      deck: run.deck, hp: run.hp, maxHp: run.maxHp, relics: run.relics, enemies: node.enc,
      hpMul: diff.hpMul * (1 + D.LOOP_HP * run.loop), rewinds: diff.rewinds, preview: diff.preview
    };
  }

  /* ---------- after a battle ---------- */
  function absorbStats(run, st) {
    var s = run.stats;
    s.cardsPlayed += st.stats.cardsPlayed; s.echoPlayed += st.stats.echoPlayed; s.rewinds += st.stats.rewUsed;
    s.maxTl = Math.max(s.maxTl, st.stats.maxTl); s.maxKillsTurn = Math.max(s.maxKillsTurn, st.stats.maxKillsTurn);
    s.kills += st.en.filter(function (e) { return e.hp <= 0; }).length;
  }
  /* returns the rewards to offer; nothing is taken until claim() */
  function winBattle(run, st, o) {
    o = o || {};
    var node = run.node, kind = encKind(node.kind), half = node.attempt > 0;
    absorbStats(run, st);
    run.hp = Math.max(1, st.p.hp);
    st.addToDeck.forEach(function (id) { run.deck.push({ id: id, up: false }); });
    run.stats.battles++;
    if (kind === 'E') run.stats.elites++;
    if (kind === 'B' || kind === 'F') {
      run.stats.bosses++;
      run.score.bossBonus += Math.max(0, D.BOSS_PAR[kind] - st.turn) * 10;
    }
    var rw = { gold: 0, cards: null, relics: null, bossRelics: null, maxHp: 0, healed: 0, addCards: st.addToDeck.slice(), half: half };
    var g = D.GOLD[kind]; rw.gold = g[1] ? range(run, g) : 0;
    if (half) rw.gold = Math.floor(rw.gold / 2);
    if (!half && kind !== 'F') rw.cards = rollCards(run, kind === 'B' ? 'boss' : kind === 'E' ? 'elite' : 'fight', o);
    if (node.bonus === 'cards2' && !half) rw.cards2 = rollCards(run, 'fight', o);
    if (kind === 'E') { var rr = rnd(run) < 0.7 ? 'C' : 'R', p = relicPool(run.act, o.full, run.relics, rr); if (!p.length) p = relicPool(run.act, o.full, run.relics, rr === 'C' ? 'R' : 'C'); if (p.length) rw.relics = [pick(run, p)]; }
    if (kind === 'B') {
      var bp = relicPool(run.act, o.full, run.relics, 'X'), choice = [];
      while (bp.length && choice.length < 2) choice.push(bp.splice(rint(run, bp.length), 1)[0]);
      if (choice.length) rw.bossRelics = choice;
      rw.maxHp = D.BOSS_BONUS.maxHp;
    }
    run.gold += rw.gold;
    if (rw.maxHp) { run.maxHp += rw.maxHp; run.hp += rw.maxHp; }
    if (kind === 'B') { var h = Math.floor(run.maxHp * D.BOSS_BONUS.healPct / 100); rw.healed = Math.min(h, run.maxHp - run.hp); run.hp += rw.healed; }
    winHooks(run);
    run.pending = rw;
    return rw;
  }
  function winHooks(run) {
    run.relics.forEach(function (id) { var r = K.RELICS[id]; if (r.run && r.run.win) applyOps(run, r.run.win, {}); });
  }
  function rollCards(run, kind, o) {
    var n = 3 + relicPassive(run, 'rewardPlus'), out = [];
    var weights = kind === 'boss' ? { R: 70, X: 30 } : kind === 'elite' ? { C: 55, R: 45 } : { C: 75, R: 25 };
    var tries = 0;
    while (out.length < n && tries++ < 60) {
      var roll = rint(run, 100), rar = null, acc = 0;
      Object.keys(weights).forEach(function (k) { acc += weights[k]; if (rar == null && roll < acc) rar = k; });
      var pool = cardPool(run.act, o.full, o.unlocked, function (c) { return c.rar === rar && out.indexOf(c.id) < 0; });
      if (!pool.length) pool = cardPool(run.act, o.full, o.unlocked, function (c) { return out.indexOf(c.id) < 0; });
      if (pool.length) out.push(pick(run, pool).id);
    }
    return out;
  }
  function relicPassive(run, key) { var s = 0; run.relics.forEach(function (id) { var r = K.RELICS[id]; if (r && r.p && r.p[key]) s += r.p[key]; }); return s; }

  function addRelic(run, id) {
    if (run.relics.indexOf(id) >= 0) return false;
    run.relics.push(id);
    var r = K.RELICS[id];
    if (r && r.run && r.run.pickup) applyOps(run, r.run.pickup, {});
    return true;
  }

  /* ---------- run-level ops (events, relic pickups) — returns the choices the player still has to make ---------- */
  function upgradable(run, mode) {
    var out = [];
    run.deck.forEach(function (c, i) { var d = CARDS.BY_ID[c.id]; if (!c.up && d.upg && (mode !== 'rndAtk' || d.type === 'ATK')) out.push(i); });
    return out;
  }
  function applyOps(run, ops, o) {
    o = o || {};
    var tasks = [];
    ops.forEach(function (x) {
      switch (x.op) {
        case 'gold': run.gold = Math.max(0, run.gold + x.v); break;
        case 'hp': run.hp = Math.max(1, Math.min(run.maxHp, run.hp + x.v)); break;
        case 'heal': run.hp = Math.min(run.maxHp, run.hp + x.v); break;
        case 'healPct': run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * x.v / 100)); break;
        case 'maxhp': run.maxHp += x.v; run.hp += x.v; break;
        case 'card': run.deck.push({ id: x.id, up: false }); break;
        case 'curse': run.deck.push({ id: x.id, up: false }); break;
        case 'relic': if (!addRelic(run, x.id)) run.gold += 50; break;
        case 'relicRnd': {
          var p = relicPool(run.act, o.full, run.relics, x.rar);
          if (p.length) addRelic(run, pick(run, p)); else run.gold += 50;
          break;
        }
        case 'upgrade':
          if (x.mode === 'choose') tasks.push({ task: 'upgrade', v: x.v });
          else for (var k = 0; k < x.v; k++) { var u = upgradable(run, x.mode); if (u.length) run.deck[pick(run, u)].up = true; }
          break;
        case 'remove': tasks.push({ task: 'remove', v: x.v }); break;
        case 'transform': {
          var cand = []; run.deck.forEach(function (c, i) { if (CARDS.BY_ID[c.id].type !== 'CUR') cand.push(i); });
          if (cand.length) {
            var at = pick(run, cand), pool = cardPool(run.act, o.full, o.unlocked, function (c) { return c.rar !== 'X' && c.id !== run.deck[at].id; });
            if (pool.length) { var was = run.deck[at].id; run.deck[at] = { id: pick(run, pool).id, up: false }; tasks.push({ task: 'transformed', from: was, to: run.deck[at].id }); }
          }
          break;
        }
        case 'cardPick': {
          var f = x.pool === 'echo' ? function (c) { return c.tags.indexOf('ECHO') >= 0 && c.rar !== 'X'; } : x.pool === 'rare' ? function (c) { return c.rar === 'R'; } : function (c) { return c.rar !== 'X'; };
          var pl = cardPool(run.act, o.full, o.unlocked, f), ch = [];
          while (pl.length && ch.length < 3) ch.push(pl.splice(rint(run, pl.length), 1)[0].id);
          if (ch.length) tasks.push({ task: 'pick', cards: ch });
          break;
        }
        case 'fight': {
          var enc = pick(run, K.ENC[run.act][x.kind || 'N']);
          tasks.push({ task: 'fight', enc: enc, bonus: x.bonus || null });
          break;
        }
      }
    });
    return tasks;
  }
  function canChoose(run, choice) { return !choice.need || !choice.need.gold || run.gold >= choice.need.gold; }

  /* ---------- shop · rest ---------- */
  function makeShop(run, o) {
    o = o || {};
    var cards = [];
    var pools = [['C', 'C'], ['R', 'R'], [rnd(run) < 0.25 ? 'X' : 'R', 'R']];
    pools.forEach(function (rs) {
      var pool = cardPool(run.act, o.full, o.unlocked, function (c) { return (c.rar === rs[0] || c.rar === rs[1]) && cards.every(function (x) { return x.id !== c.id; }); });
      if (!pool.length) pool = cardPool(run.act, o.full, o.unlocked, function (c) { return c.rar !== 'X' && cards.every(function (x) { return x.id !== c.id; }); });
      if (pool.length) { var c = pick(run, pool); cards.push({ id: c.id, price: D.PRICES[c.rar] + rint(run, 11) - 5 }); }
    });
    return { cards: cards, bought: false, removed: false, removeCost: D.PRICES.remove };
  }
  function buy(run, i) {
    var s = run.node.shop, c = s && s.cards[i];
    if (!c || s.bought || run.gold < c.price) return false;
    run.gold -= c.price; s.bought = i + 1; run.deck.push({ id: c.id, up: false }); return true;
  }
  function removeCard(run, deckIndex, paid) {
    if (deckIndex < 0 || deckIndex >= run.deck.length) return false;
    if (paid) { var s = run.node.shop; if (!s || s.removed || run.gold < s.removeCost) return false; run.gold -= s.removeCost; s.removed = true; }
    run.deck.splice(deckIndex, 1); return true;
  }
  function restHeal(run) { return Math.floor(run.maxHp * (D.REST_HEAL + relicPassive(run, 'restBonus')) / 100); }
  function rest(run, what, deckIndex) {
    var both = relicPassive(run, 'restBoth');
    if (what === 'heal' || both) run.hp = Math.min(run.maxHp, run.hp + restHeal(run));
    if ((what === 'upgrade' || both) && deckIndex != null && run.deck[deckIndex] && CARDS.BY_ID[run.deck[deckIndex].id].upg) run.deck[deckIndex].up = true;
    return true;
  }

  /* ---------- moving on ---------- */
  /* finish the current node and move to the next step; returns what happened */
  function advance(run) {
    var node = run.node;
    run.node = null; run.pending = null; run.entry = null;
    if (!node) return { what: 'none' };
    if (node.kind === 'final') {
      run.score.acts += 500;
      if (run.endless) { run.loop++; run.act = 1; run.step = 0; run.maps = {}; genMap(run, 1); return { what: 'loop', loop: run.loop }; }
      run.over = { win: true }; return { what: 'clear' };
    }
    if (run.step < lastStep(run)) { run.step++; return { what: 'step' }; }
    // boss beaten: the act is over
    run.score.acts += run.act * 100;
    if (run.daily) { run.over = { win: true, daily: true }; return { what: 'dailyDone' }; }
    run.act++; run.step = 0; genMap(run, run.act);
    return { what: 'act', act: run.act };
  }
  /* defeat → the run ends, unless the one retry is spent on the battle that was lost (spec A2.6) */
  function canRetry(run, practice) {
    if (!run.node || !(isBattle(run.node.kind) || run.node.enc)) return false;
    if (practice) return true;
    return !run.retryUsed && D.DIFFS[run.difficulty].retry && !run.daily;
  }
  function retry(run, practice) {
    if (!canRetry(run, practice)) return false;
    if (!practice) run.retryUsed = true;
    run.stats.retries++;
    var e = run.entry; run.hp = e.hp; run.maxHp = e.maxHp; run.gold = e.gold; run.deck = clone(e.deck); run.relics = e.relics.slice();
    run.node.attempt = (run.node.attempt || 0) + 1;
    return true;
  }
  function lose(run, st) { absorbStats(run, st); run.hp = 0; run.over = { win: false, act: run.act, step: run.step, death: st.death, enemies: run.node && run.node.enc }; }

  /* ---------- score (spec A2.7) & memory fragments ---------- */
  function score(run, practice) {
    if (practice) return 0;
    var unusedRetry = run.retryUsed || !D.DIFFS[run.difficulty].retry ? 0 : 1;
    var raw = run.score.acts + Math.max(0, run.hp) * 3 + unusedRetry * 30 + run.score.bossBonus - run.deck.length;
    raw = Math.max(0, raw);
    return Math.floor(raw * D.DIFFS[run.difficulty].mult * (1 + 0.25 * run.loop));
  }
  function fragments(run) {
    var f = Math.floor(run.stats.battles / 2);
    if (run.over && !run.over.win) f += 2;
    if (run.over && run.over.win && !run.over.daily) f += 3;
    return f;
  }
  function curseCount(run) { return run.deck.filter(function (c) { return CARDS.BY_ID[c.id].type === 'CUR'; }).length; }

  function dailySeed(dateStr) { var h = 0; for (var i = 0; i < dateStr.length; i++) h = Math.imul(h ^ dateStr.charCodeAt(i), 0x01000193) >>> 0; return (h % 900000) + 100000; }

  root.CB_RUN = {
    cardPool: cardPool, relicPool: relicPool, newRun: newRun, genMap: genMap, options: options, enter: enter, isBattle: isBattle, encKind: encKind,
    battleOpts: battleOpts, winBattle: winBattle, rollCards: rollCards, addRelic: addRelic, applyOps: applyOps, canChoose: canChoose,
    makeShop: makeShop, buy: buy, removeCard: removeCard, rest: rest, restHeal: restHeal, upgradable: upgradable, advance: advance,
    canRetry: canRetry, retry: retry, lose: lose, score: score, fragments: fragments, curseCount: curseCount, relicPassive: relicPassive,
    dailySeed: dailySeed, lastStep: lastStep, mix: mix
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
