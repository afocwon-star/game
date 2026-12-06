/* CHRONO'S BUTTERFLY DECK — release gate tests (spec B4.2 · B4.3).
 * card_lint · entitlement_lint · string_lint · determinism · rewind_property · timeline · resonance · intents ·
 * pool_leak · every card playable · save · run flow · balance_bot. Runs in JavaScriptCore (tests/run.sh) and Node. */
(function (g) {
  'use strict';
  var CARDS = g.CB_CARDS, K = g.CB_CONTENT, D = g.CB_DATA, BT = g.CB_BATTLE, R = g.CB_RUN, I = g.CB_I18N, St = g.CB_STORE, G = g.CB_GAME, BOT = g.CB_BOT;
  var log = g.log || function () { };
  var pass = 0, fail = 0, fails = [];
  function ok(cond, msg) { if (cond) pass++; else { fail++; if (fails.length < 80) fails.push(msg); } }
  function section(name, fn) { var f0 = fail; try { fn(); } catch (e) { ok(false, name + ' threw ' + e + (e && e.stack ? '\n' + e.stack : '')); } log((fail === f0 ? '  ok   ' : '  FAIL ') + name); }
  function seeded(seed) { var s = { rng: seed }; return function (n) { return BT.rint(s, n); }; }
  function deckOf(ids) { return ids.map(function (id) { return { id: id, up: false }; }); }
  function sandbox(o) {
    return BT.create({ seed: o.seed || 7, deck: deckOf(o.deck || CARDS.DECKS.standard), hp: o.hp || 60, maxHp: 60, relics: o.relics || [], enemies: o.enemies || ['E_12'], hpOverride: o.hpOverride, rewinds: o.rewinds });
  }
  function handWith(st, ids) { // put exact cards in hand for a unit test
    st.draw = st.draw.concat(st.hand); st.hand = ids.map(function (id) { return { u: st.uid++, id: id, up: false }; });
  }
  function find(st, id) { for (var i = 0; i < st.hand.length; i++) if (st.hand[i].id === id) return i; return -1; }
  var LANGS = ['ko', 'en', 'ja', 'zh'];

  section('card_lint: 120 cards — 45 attack · 40 skill · 15 power · 12 curse · 8 special; ids, costs, delays, names', function () {
    ok(CARDS.LIST.length === 120, '120 cards, got ' + CARDS.LIST.length);
    var by = {}, ids = {};
    CARDS.LIST.forEach(function (c) {
      by[c.type] = (by[c.type] || 0) + 1;
      ok(!ids[c.id], 'duplicate ' + c.id); ids[c.id] = 1;
      ok(c.cost >= -1 && c.cost <= 3, c.id + ' cost range');
      ok((c.cost === -1) === !!c.unplay, c.id + ' unplayable ⇔ cost −1');
      ok(c.acts.length > 0, c.id + ' actAvailability must not be empty');
      ok(c.name.length === 4 && c.name.every(function (s) { return s && s.length; }), c.id + ' four names');
      c.fx.forEach(function (e) {
        ok(['now', 'sch', 'draw', 'eot'].indexOf(e.w) >= 0, c.id + ' when ' + e.w);
        if (e.w === 'sch') ok(e.d >= 1 && e.d <= 3, c.id + ' delay 1–3');
        if (e.tag) ok(['ECHO', 'RIFT', 'ANCHOR'].indexOf(e.tag) >= 0, c.id + ' tag ' + e.tag);
      });
      c.keywords.forEach(function (k) { ok(!!I.KW[k], c.id + ' keyword ' + k + ' exists'); });
      if (c.type !== 'CUR') ok(!!c.upg && (c.upg.cost !== c.cost || JSON.stringify(c.upg.fx) !== JSON.stringify(c.fx)), c.id + ' upgrade changes something');
      else ok(c.upg === null, c.id + ' curses don’t upgrade');
      ok(c.type !== 'CUR' || c.rar === 'K', c.id + ' curse rarity');
      ok(c.type !== 'SPC' || c.rar === 'S', c.id + ' special rarity');
    });
    ok(by.ATK === 45 && by.SKL === 40 && by.PWR === 15 && by.CUR === 12 && by.SPC === 8, 'type split ' + JSON.stringify(by));
    var novel = CARDS.LIST.filter(function (c) { return c.fx.some(function (e) { return ['copy', 'again', 'revive', 'echo'].indexOf(e.op) >= 0; }); });
    ok(novel.length <= 8, 'cards with brand-new rules ≤ 8 (spec A3.3), got ' + novel.length);
    ok(CARDS.DECKS.standard.length === 10 && CARDS.DECKS.stopper.length === 10 && CARDS.DECKS.regressor.length === 10, 'starting decks of 10');
    ok(CARDS.DECKS.standard.filter(function (x) { return x === 'C_ATK_02'; }).length === 5 && CARDS.DECKS.standard.filter(function (x) { return x === 'C_SKL_01'; }).length === 4, 'standard deck: strike 5, defend 4, foreshadow 1');
    var spec = { C_ATK_07: [1, 4, 12], C_ATK_19: [2, 9], C_SKL_03: [1, 6, 6], C_ATK_03: [1, 8] };
    Object.keys(spec).forEach(function (id) { ok(CARDS.BY_ID[id].cost === spec[id][0] && CARDS.BY_ID[id].fx[0].v === spec[id][1], id + ' matches the spec table'); });
  });

  section('entitlement_lint: the free trial = tutorial + act 1 · 40 cards · 12 relics · 8 enemies + 1 boss · 10 events', function () {
    ok(D.ENTITLEMENTS.freeContent.join() === 'g03.tutorial,g03.act.1', 'freeContent');
    ok(D.ENTITLEMENTS.freeCardIds.length === 0, 'no per-card exceptions (cards.js acts is the only line)');
    var freeCards = CARDS.LIST.filter(function (c) { return c.acts.indexOf(1) >= 0; });
    ok(freeCards.length === 40, 'act-1 cards = 40, got ' + freeCards.length);
    var rel = Object.keys(K.RELICS).map(function (k) { return K.RELICS[k]; });
    ok(rel.length === 40, '40 relics');
    var rr = {}; rel.forEach(function (r) { rr[r.rar] = (rr[r.rar] || 0) + 1; });
    ok(rr.C === 20 && rr.R === 12 && rr.X === 6 && rr.V === 2, 'relic split ' + JSON.stringify(rr));
    ok(rel.filter(function (r) { return r.acts.indexOf(1) >= 0; }).length === 12, '12 free relics');
    var en = Object.keys(K.ENEMIES).map(function (k) { return K.ENEMIES[k]; });
    ok(en.length === 24, '24 enemies');
    var ek = {}; en.forEach(function (e) { ek[e.kind] = (ek[e.kind] || 0) + 1; });
    ok(ek.N === 12 && ek.E === 6 && (ek.B + ek.F) === 6, 'enemy split ' + JSON.stringify(ek));
    ok(en.filter(function (e) { return e.act === 1 && (e.kind === 'N' || e.kind === 'E'); }).length === 8, '8 act-1 enemies');
    ok(K.ENC[1].B.length === 1, 'one act-1 boss');
    ok(K.EVENTS.length === 30 && [1, 2, 3].every(function (a) { return K.EVENTS.filter(function (e) { return e.act === a; }).length === 10; }), '30 events, 10 an act');
    ok(D.ACHIEVEMENTS.length === 16, '16 achievements');
    // the free act never names a paid card or relic
    K.EVENTS.filter(function (e) { return e.act === 1; }).forEach(function (e) {
      e.choices.forEach(function (c) { c.fx.forEach(function (x) {
        if (x.op === 'card' || x.op === 'curse') ok(CARDS.BY_ID[x.id].acts.indexOf(1) >= 0, e.id + ' gives a paid card ' + x.id);
        if (x.op === 'relic') ok(K.RELICS[x.id].acts.indexOf(1) >= 0, e.id + ' gives a paid relic ' + x.id);
      }); });
    });
    K.ENC[1].N.concat(K.ENC[1].E, K.ENC[1].B).forEach(function (enc) { enc.forEach(function (id) {
      (K.ENEMIES[id].pat || []).forEach(function (it) { it.acts.forEach(function (a) { if (a.op === 'curse') ok(CARDS.BY_ID[a.id].acts.indexOf(1) >= 0, id + ' adds a paid curse'); if (a.op === 'summon') ok(K.ENEMIES[a.id].act === 1, id + ' summons outside act 1'); }); });
    }); });
  });

  section('string_lint: every string and every card text in 4 languages, no holes', function () {
    Object.keys(I.S).forEach(function (k) { ok(I.S[k].length === 4 && I.S[k].every(function (s) { return typeof s === 'string' && s.length; }), 'S.' + k); });
    Object.keys(I.KW).forEach(function (k) { ok(I.KW[k].name.length === 4 && I.KW[k].desc.length === 4, 'KW.' + k); });
    D.ACHIEVEMENTS.forEach(function (a) { ok(I.ACH[a.id] && I.ACH[a.id].name.length === 4 && I.ACH[a.id].desc.length === 4, 'ACH ' + a.id); });
    var powers = {};
    CARDS.LIST.forEach(function (c) { c.fx.forEach(function (e) { if (e.op === 'power') powers[e.id] = 1; }); });
    Object.keys(powers).forEach(function (p) { ok(!!I.POWER[p], 'power text ' + p); });
    var cur = I.get();
    LANGS.forEach(function (l) {
      I.set(l);
      CARDS.LIST.forEach(function (c) {
        [CARDS.view(c.id, false), c.upg ? CARDS.view(c.id, true) : null].forEach(function (v) {
          if (!v) return;
          var txt = I.cardPlain(v);
          ok(txt.length > 1 && !/undefined|\{|NaN|null/.test(txt), l + ' ' + c.id + ' text: ' + txt);
          ok(I.cardLines(v).length <= 4, l + ' ' + c.id + ' at most 4 lines');
        });
      });
      K.EVENTS.forEach(function (e) { e.choices.forEach(function (ch) { ch.fx.forEach(function (x) { ok(I.opText(x).length > 0, l + ' ' + e.id + ' outcome ' + x.op); }); }); });
      Object.keys(K.RELICS).forEach(function (k) { ok(I.L(K.RELICS[k].name) && I.L(K.RELICS[k].desc), l + ' relic ' + k); });
    });
    I.set(cur);
    Object.keys(K.ENEMIES).forEach(function (k) { ok(K.ENEMIES[k].name.length === 4, 'enemy name ' + k); });
    K.EVENTS.forEach(function (e) { ok(e.title.length === 4 && e.body.length === 4 && e.choices.every(function (c) { return c.label.length === 4; }), 'event text ' + e.id); });
  });

  section('obtainable: every card can turn up somewhere (pools, starting decks, events, enemies, relics, difficulty)', function () {
    var src = {};
    CARDS.LIST.forEach(function (c) { if (c.rar === 'C' || c.rar === 'R' || c.rar === 'X') src[c.id] = 1; });
    Object.keys(CARDS.DECKS).forEach(function (k) { CARDS.DECKS[k].forEach(function (id) { src[id] = 1; }); });
    K.EVENTS.forEach(function (e) { e.choices.forEach(function (c) { c.fx.forEach(function (x) { if (x.id && (x.op === 'card' || x.op === 'curse')) src[x.id] = 1; }); }); });
    Object.keys(K.ENEMIES).forEach(function (k) {
      var en = K.ENEMIES[k], pats = en.pat ? [en.pat] : en.phases.map(function (p) { return p.pat; });
      pats.forEach(function (p) { p.forEach(function (it) { it.acts.forEach(function (a) { if (a.op === 'curse') src[a.id] = 1; }); }); });
      if (en.onDeath) src[en.onDeath.curse] = 1;
    });
    Object.keys(K.RELICS).forEach(function (k) { var h = K.RELICS[k].h; if (h && h.start) h.start.forEach(function (e) { if (e.op === 'addCard') src[e.id] = 1; }); });
    D.DIFF_ORDER.forEach(function (d) { if (D.DIFFS[d].curse) src[D.DIFFS[d].curse] = 1; });
    CARDS.LIST.forEach(function (c) { ok(src[c.id], c.id + ' has no way to appear'); });
    Object.keys(K.ENEMIES).forEach(function (k) {
      var inEnc = [1, 2, 3].some(function (a) { return ['N', 'E', 'B', 'F'].some(function (t) { return (K.ENC[a][t] || []).some(function (e) { return e.indexOf(k) >= 0; }); }); });
      ok(inEnc, k + ' appears in an encounter');
    });
  });

  section('timeline: 6 slots, the 7th cancels the oldest; ANCHOR can’t be canceled (spec B3.4)', function () {
    var st = sandbox({ enemies: ['E_12'], hpOverride: [999] });
    st.p.nrg = 99;
    for (var i = 0; i < 7; i++) { handWith(st, ['C_ATK_14']); BT.playCard(st, 0, 0); }
    ok(st.tl.length === 6, '6 waiting after 7 schedules, got ' + st.tl.length);
    ok(st.tl[0].seq === 2, 'the oldest (seq 1) was canceled');
    // anchor the oldest, then overflow: the next-oldest unanchored goes
    var st2 = sandbox({ enemies: ['E_12'], hpOverride: [999] }); st2.p.nrg = 99;
    handWith(st2, ['C_ATK_14']); BT.playCard(st2, 0, 0); handWith(st2, ['C_SKL_11']); BT.playCard(st2, 0);
    ok(st2.tl[0].anc && st2.tl[0].v === 9, 'ANCHOR: +50% (6 → 9)');
    for (i = 0; i < 6; i++) { handWith(st2, ['C_ATK_14']); BT.playCard(st2, 0, 0); }
    ok(st2.tl.length === 6 && st2.tl[0].anc && st2.tl[0].seq === 1, 'the anchored entry survives overflow');
    handWith(st2, ['C_SKL_16']); var e0 = st2.p.nrg; BT.playCard(st2, 0);
    ok(st2.tl.every(function (x) { return x.seq !== 7; }) && st2.p.nrg === e0 + 1, 'Fold cancels the newest unanchored and gives energy');
    // all anchored + full → the new schedule doesn't fit
    var st3 = sandbox({ enemies: ['E_12'], hpOverride: [999] }); st3.p.nrg = 99;
    for (i = 0; i < 6; i++) { handWith(st3, ['C_ATK_14']); BT.playCard(st3, 0, 0); }
    handWith(st3, ['C_SKL_38']); BT.playCard(st3, 0);
    ok(st3.tl.every(function (x) { return x.anc; }), 'Seal Fate anchors everything');
    handWith(st3, ['C_ATK_14']); BT.playCard(st3, 0, 0);
    ok(st3.tl.length === 6 && st3.log.some(function (l) { return l.k === 'tlFull'; }), 'nothing to cancel → the new one is dropped with a warning');
    handWith(st3, ['C_SKL_16']); var n0 = st3.p.nrg; BT.playCard(st3, 0);
    ok(st3.tl.length === 6 && st3.p.nrg === n0, 'Fold can’t cancel an anchored schedule');
    // R_40 → 8 slots
    var st4 = sandbox({ enemies: ['E_12'], hpOverride: [999], relics: ['R_40'] }); st4.p.nrg = 99;
    for (i = 0; i < 9; i++) { handWith(st4, ['C_ATK_14']); BT.playCard(st4, 0, 0); }
    ok(st4.tl.length === 8, 'Chrono’s Necklace: 8 slots');
  });

  section('timeline: fires at the start of my turn, soonest first, then by play order (spec A2.4)', function () {
    var st = sandbox({ enemies: ['E_12'], hpOverride: [999] }); st.p.nrg = 99;
    handWith(st, ['C_ATK_10', 'C_ATK_14', 'C_SKL_06']);
    BT.playCard(st, 0, 0); BT.playCard(st, 0, 0); BT.playCard(st, 0);
    var hp0 = st.en[0].hp;
    BT.endTurn(st);
    var fired = st.log.filter(function (l) { return l.k === 'fire'; }).map(function (l) { return l.e.op + l.e.v; });
    ok(fired.join() === 'dmg6,blk12', 'turn 2 fires the 1-turn ones in play order, got ' + fired.join());
    ok(st.p.blk === 12, 'scheduled block lands on my turn and protects it');
    BT.endTurn(st); BT.endTurn(st);
    ok(st.log.some(function (l) { return l.k === 'fire' && l.e.v === 28; }), 'the 3-turn one fires on turn 4');
    ok(st.en[0].hp < hp0, 'scheduled damage hit');
    // the target died → hits the first one alive
    var s2 = sandbox({ enemies: ['E_04', 'E_04'], hpOverride: [5, 40] }); s2.p.nrg = 99;
    handWith(s2, ['C_ATK_14', 'C_ATK_01']); BT.playCard(s2, 0, 0); BT.playCard(s2, 0, 0);
    ok(s2.en[0].hp === 0, 'first target dead');
    var h1 = s2.en[1].hp; BT.endTurn(s2);
    ok(s2.en[1].hp < h1 || s2.en[1].blk > 0, 'a schedule whose target died hits the next one instead');
  });

  section('resonance: 3 ECHO → the oldest ECHO fires once, checked once per card (spec B3.5)', function () {
    var st = sandbox({ enemies: ['E_12'], hpOverride: [999] }); st.p.nrg = 99;
    handWith(st, ['C_ATK_30', 'C_ATK_30', 'C_ATK_30']);
    BT.playCard(st, 0, 0); BT.playCard(st, 0, 0);
    ok(st.tl.length === 2 && !st.stats.reso, 'two ECHO: no resonance yet');
    var hp = st.en[0].hp; BT.playCard(st, 0, 0);
    ok(st.stats.reso === 1 && st.tl.length === 2, 'third ECHO: one resonance, one fired');
    ok(st.en[0].hp < hp, 'it hit');
    ok(st.log.filter(function (l) { return l.k === 'reso'; }).length === 1, 'exactly one resonance per card');
    // Old Wounds puts 3 ECHO at once → only one resonance from that card
    var s2 = sandbox({ enemies: ['E_12'], hpOverride: [999] }); s2.p.nrg = 99;
    handWith(s2, ['C_ATK_18']); BT.playCard(s2, 0, 0);
    ok(s2.stats.reso === 1 && s2.tl.length === 2, 'three ECHO from one card → one resonance (no chain)');
    // Backward Clock: 2 is enough
    var s3 = sandbox({ enemies: ['E_12'], hpOverride: [999], relics: ['R_37'] }); s3.p.nrg = 99;
    handWith(s3, ['C_ATK_30', 'C_ATK_30']); BT.playCard(s3, 0, 0); BT.playCard(s3, 0, 0);
    ok(s3.stats.reso === 1, 'Backward Clock: resonance at 2');
    // Butterfly Wings: resonance deals 4 to all
    var s4 = sandbox({ enemies: ['E_04', 'E_04'], hpOverride: [99, 99] }); s4.p.nrg = 99;
    handWith(s4, ['C_PWR_06', 'C_ATK_30', 'C_ATK_30', 'C_ATK_30']); BT.playCard(s4, 0);
    BT.playCard(s4, 0, 0); BT.playCard(s4, 0, 0); var other = s4.en[1].hp; BT.playCard(s4, 0, 0);
    ok(s4.en[1].hp === other - 4, 'Butterfly Wings hits everyone on resonance');
  });

  section('rift: an enemy skips its next action; the preview shows it; the pattern carries on (spec B3.6)', function () {
    var st = sandbox({ enemies: ['E_09'], hpOverride: [999] }); st.p.nrg = 99;
    var before = BT.intents(st, 0, 2), ti = st.en[0].ti;
    handWith(st, ['C_SKL_14']); BT.playCard(st, 0, 0);
    var after = BT.intents(st, 0, 2);
    ok(after[0].skip && JSON.stringify(after[1]) === JSON.stringify(before[0]), 'preview: skip, then what was next');
    BT.endTurn(st);
    ok(st.log.some(function (l) { return l.k === 'skip'; }) && st.en[0].ti === ti, 'the action was skipped and the pattern did not advance');
    ok(JSON.stringify(BT.intents(st, 0, 1)[0]) === JSON.stringify(before[0]), 'it does the delayed action next');
  });

  section('intents: the 2-turn preview is exactly what every enemy does (24 enemies × 12 turns)', function () {
    Object.keys(K.ENEMIES).forEach(function (id) {
      var st = BT.create({ seed: 11, deck: deckOf(['C_SKL_36', 'C_SKL_36', 'C_SKL_36', 'C_SKL_36', 'C_SKL_36']), hp: 9999, maxHp: 9999, enemies: [id], hpOverride: [9999] });
      for (var t = 0; t < 12 && st.phase === 'player'; t++) {
        var pre = BT.intents(st, 0, 2).map(function (x) { return JSON.stringify(x); });
        var pat = BT.pattern(st.en[0]), expect = JSON.stringify(pat[st.en[0].ti % pat.length]);
        ok(pre[0] === expect, id + ' turn ' + t + ' preview[0]');
        BT.endTurn(st);
        if (st.phase !== 'player') break;
        ok(JSON.stringify(BT.intents(st, 0, 1)[0]) === pre[1], id + ' turn ' + t + ' preview[1] came true');
      }
      ok(K.ENEMIES[id].pat ? K.ENEMIES[id].pat.length >= 3 : K.ENEMIES[id].phases.every(function (p) { return p.pat.length >= 3; }), id + ' patterns are 3+ turns long');
    });
  });

  function randomBattle(seed, steps, relics) {
    var r = seeded(seed), enc = [['E_01'], ['E_04', 'E_04'], ['E_10', 'E_14'], ['E_08'], ['E_13'], ['E_24'], ['E_17'], ['E_19']][r(8)];
    var pool = CARDS.LIST.filter(function (c) { return c.type !== 'CUR'; }), deck = [];
    for (var i = 0; i < 14; i++) deck.push({ id: pool[r(pool.length)].id, up: r(3) === 0 });
    deck.push({ id: 'C_CUR_0' + (1 + r(9)), up: false });
    var o = { seed: 1000 + seed, deck: deck, hp: 70, maxHp: 70, enemies: enc, relics: relics || [], rewinds: 3 };
    var st = BT.create(o), inputs = [];
    for (var s = 0; s < steps && st.phase === 'player'; s++) {
      var moves = BT.legal(st);
      if (!moves.length || r(4) === 0) { BT.endTurn(st); continue; }
      var m = moves[r(moves.length)]; BT.playCard(st, m.hi, m.t);
    }
    return { st: st, o: o, r: r };
  }
  section('determinism: same seed + same inputs → same state hash (100 battles, replayed)', function () {
    for (var i = 0; i < 100; i++) {
      var b = randomBattle(i, 80, i % 3 ? [] : ['R_10', 'R_19', 'R_25', 'R_09']);
      var again = BT.replay(b.o, b.st.inputs);
      ok(BT.hash(again) === BT.hash(b.st), 'battle ' + i + ' replays identically');
    }
  });

  section('rewind_property: after Rewind the state equals the snapshot of that turn (1000 random cases)', function () {
    var tried = 0;
    for (var i = 0; i < 1000; i++) {
      var b = randomBattle(5000 + i, 10 + (i % 60)), st = b.st;
      if (!BT.canRewind(st)) continue;
      tried++;
      var to = BT.rewindTarget(st), snap = JSON.parse(st.snaps[to]); delete snap.rew; delete snap.stats;
      if (snap.p.powers.retro) { delete snap.hand; delete snap.draw; delete snap.disc; delete snap.uid; delete snap.rng; }
      var rew0 = st.rew;
      BT.rewind(st);
      var now = JSON.parse(BT.snapshotOf(st)); delete now.rew; delete now.stats;
      if (!('hand' in snap)) { delete now.hand; delete now.draw; delete now.disc; delete now.uid; delete now.rng; }
      ok(JSON.stringify(now) === JSON.stringify(snap), 'case ' + i + ': state = turn ' + to + ' snapshot');
      ok(st.rew === rew0 - 1 && st.turn === to, 'case ' + i + ': one charge spent, back at turn ' + to);
      // play on after a rewind: still a valid battle
      for (var k = 0; k < 30 && st.phase === 'player'; k++) { var mv = BT.legal(st); if (!mv.length || k % 5 === 4) BT.endTurn(st); else BT.playCard(st, mv[0].hi, mv[0].t); }
      ok(st.p.hp >= 0 && st.en.every(function (e) { return e.hp >= 0; }), 'case ' + i + ': sane after rewind');
    }
    ok(tried > 150, 'enough rewindable cases (' + tried + ')');
  });

  section('rewind: hand comes back, charges, win/lose still judged, relics react', function () {
    var st = sandbox({ enemies: ['E_09'], hpOverride: [200] });
    var hand1 = st.hand.map(function (c) { return c.u; }).join();
    BT.endTurn(st);
    ok(!BT.canRewind(st) || st.turn === 2, 'rewind allowed from turn 2');
    var m = BT.legal(st)[0]; BT.playCard(st, m.hi, m.t);
    BT.rewind(st);
    ok(st.turn === 1 && st.hand.map(function (c) { return c.u; }).join() === hand1, 'back at turn 1 with the same hand');
    ok(!BT.canRewind(st), 'no second rewind without a charge');
    var s2 = sandbox({ enemies: ['E_09'], hpOverride: [200], relics: ['R_36', 'R_07'], hp: 30 });
    ok(s2.rew === 2, 'Knot of Time: 2 rewinds');
    BT.endTurn(s2); BT.endTurn(s2);
    var hp = JSON.parse(s2.snaps[2]).p.hp; BT.rewind(s2);
    ok(s2.p.hp === Math.min(60, hp + 8), 'The Rewound Day heals 8 on rewind');
    // win after a rewind
    var s3 = sandbox({ enemies: ['E_04'], hpOverride: [12] }); s3.p.nrg = 99;
    BT.endTurn(s3); BT.rewind(s3); handWith(s3, ['C_ATK_09']); BT.playCard(s3, 0, 0);
    ok(s3.phase === 'win', 'win is judged after a rewind');
    ok(!BT.canRewind(s3), 'no rewind after the battle is over');
  });

  section('every card is playable and does what it says (120 × base/upgraded)', function () {
    CARDS.LIST.forEach(function (c) {
      [false, true].forEach(function (up) {
        if (up && !c.upg) return;
        var st = BT.create({ seed: 3, deck: deckOf(['C_ATK_02', 'C_ATK_08', 'C_SKL_01', 'C_ATK_03', 'C_ATK_02', 'C_ATK_02', 'C_SKL_01', 'C_ATK_07', 'C_ATK_12', 'C_SKL_03']), hp: 50, maxHp: 60, enemies: ['E_12', 'E_04'], hpOverride: [300, 300] });
        st.p.nrg = 9;
        BT.playCard(st, find(st, 'C_ATK_03') >= 0 ? find(st, 'C_ATK_03') : 0, 0);
        handWith(st, st.hand.map(function (x) { return x.id; }).slice(0, 2).concat([c.id]));
        st.hand[2].up = up;
        st.disc.push({ u: st.uid++, id: 'C_ATK_01', up: false });
        var before = BT.coreHash(st), r = BT.playCard(st, 2, 0);
        if (c.unplay) { ok(!r.ok && r.err === 'unplayable', c.id + ' is unplayable'); return; }
        ok(r.ok, c.id + (up ? '+' : '') + ' plays (' + r.err + ')');
        ok(BT.coreHash(st) !== before, c.id + (up ? '+' : '') + ' changes the battle');
      });
    });
  });

  section('card mechanics: per-schedule damage, recall, copy, again, hasten, fire, revive, curses, nosched, first-free', function () {
    function fresh(relics) { var s = sandbox({ enemies: ['E_12'], hpOverride: [999], relics: relics }); s.p.nrg = 99; return s; }
    var s = fresh(); handWith(s, ['C_ATK_14', 'C_ATK_14', 'C_ATK_16']); BT.playCard(s, 0, 0); BT.playCard(s, 0, 0);
    var hp = s.en[0].hp; BT.playCard(s, 0, 0); ok(hp - s.en[0].hp === 9, 'Watch Toss: 3 + 3 × 2 schedules = 9');
    s = fresh(); handWith(s, ['C_ATK_01', 'C_ATK_12']); BT.playCard(s, 0, 0); BT.playCard(s, 0, 0);
    ok(s.hand.some(function (c) { return c.id === 'C_ATK_01'; }), 'Returning Blade brings back the last attack');
    s = fresh(); handWith(s, ['C_ATK_01', 'C_SKL_21']); BT.playCard(s, 0, 0); BT.playCard(s, 0);
    ok(s.tl.length === 1 && s.tl[0].op === 'dmg' && s.tl[0].v === 7 && s.tl[0].tag === 'ECHO' && s.tl[0].due === s.turn + 2, 'Two Afternoons schedules a copy in 2 (ECHO)');
    s = fresh(); handWith(s, ['C_ATK_09', 'C_SPC_05']); BT.playCard(s, 0, 0); hp = s.en[0].hp; BT.playCard(s, 0);
    ok(hp - s.en[0].hp === 15, 'Mirror Shard repeats the last card');
    s = fresh(); handWith(s, ['C_ATK_14', 'C_ATK_40']); BT.playCard(s, 0, 0); hp = s.en[0].hp; BT.playCard(s, 0, 0);
    ok(s.tl.length === 0 && hp - s.en[0].hp === 12, 'Hasty Hand: hastened into now → fires at once');
    s = fresh(); handWith(s, ['C_ATK_10', 'C_ATK_14', 'C_SKL_40']); BT.playCard(s, 0, 0); BT.playCard(s, 0, 0); hp = s.en[0].hp; BT.playCard(s, 0);
    ok(s.tl.length === 0 && hp - s.en[0].hp === 34, 'Final Curtain fires everything');
    s = fresh(); s.en[0].ti = 1; handWith(s, ['C_SPC_01']); BT.playCard(s, 0); s.p.blk = 0;
    s.p.hp = 3; BT.endTurn(s);
    ok(s.phase === 'player' && s.p.hp > 0 && s.log.some(function (l) { return l.k === 'revive'; }), 'The Last Second revives');
    s = fresh(); handWith(s, ['C_CUR_01']); var h0 = s.p.hp; s.en[0].str = -99; BT.endTurn(s);
    ok(h0 - s.p.hp === 2, 'Time Debt: lose 2 at end of turn');
    s = fresh(); handWith(s, ['C_SKL_08', 'C_ATK_03']); BT.playCard(s, 0);
    ok(BT.playCard(s, find(s, 'C_ATK_03'), 0).err === 'nosched', 'Buy Time: no scheduling this turn');
    s = fresh(['R_31']); s.p.nrg = 0; s.cnt.firstPlay = false; handWith(s, ['C_ATK_09']);
    ok(BT.playCard(s, 0, 0).ok, 'The First Afternoon: the first card is free');
    s = fresh(['R_01']); handWith(s, ['C_ATK_03']); BT.playCard(s, 0, 0);
    ok(s.tl[0].due === s.turn + 1, 'Old Pocket Watch: the first schedule comes a turn sooner');
    s = fresh(); handWith(s, ['C_PWR_13', 'C_ATK_14']); BT.playCard(s, 0); BT.playCard(s, 0, 0);
    ok(s.tl[0].tag === 'ECHO', 'Echo Body: new schedules are ECHO');
    s = fresh(); handWith(s, ['C_ATK_14', 'C_SKL_20']); BT.playCard(s, 0, 0); BT.playCard(s, 0);
    ok(s.tl[0].v === 9, 'Amplifier: +50%');
  });

  section('enemies: eat, mirror, copy, curse, summon, the last Chrono’s three phases', function () {
    var st = sandbox({ enemies: ['E_13'], hpOverride: [60] }); st.p.nrg = 99;
    st.en[0].ti = 0; handWith(st, ['C_ATK_10', 'C_SKL_06']); BT.playCard(st, 0, 0); BT.playCard(st, 0);
    st.en[0].hp = 40; BT.endTurn(st);
    ok(st.log.some(function (l) { return l.k === 'eaten'; }) && st.en[0].hp === 50, 'Rift Devourer eats my newest schedule and heals');
    var m = sandbox({ enemies: ['E_05'], hpOverride: [999] }); m.p.nrg = 99; m.en[0].ti = 0;
    handWith(m, ['C_ATK_06', 'C_ATK_06', 'C_ATK_06']); BT.playCard(m, 0, 0); BT.playCard(m, 0, 0); BT.playCard(m, 0, 0);
    ok(BT.intentDamage(m, 0, { op: 'mirror', v: 3 }).n === 3, 'Mirror Hunter shows ×cards played');
    var hp = m.p.hp; BT.endTurn(m); ok(hp - m.p.hp === 9, 'Mirror Hunter hits 3 × 3');
    var c = sandbox({ enemies: ['E_17'], hpOverride: [999], deck: ['C_ATK_09', 'C_SKL_01', 'C_SKL_01', 'C_SKL_01', 'C_SKL_01'] }); c.en[0].ti = 0;
    ok(BT.intentDamage(c, 0, { op: 'copy' }).v === 15, 'Future Self copies my strongest attack (15)');
    var q = sandbox({ enemies: ['E_19'], hpOverride: [999] }); q.en[0].ti = 3; BT.endTurn(q);
    ok(q.disc.concat(q.draw, q.hand).filter(function (x) { return x.id === 'C_CUR_10'; }).length === 2, 'Mirror Queen adds 2 Cracked Clocks');
    var k = sandbox({ enemies: ['E_08'], hpOverride: [999] }); k.en[0].ti = 0; BT.endTurn(k);
    ok(k.en.length === 2 && k.en[1].id === 'E_04', 'the Clockwork King summons');
    var f = BT.create({ seed: 5, deck: deckOf(['C_ATK_14', 'C_ATK_14', 'C_ATK_14', 'C_ATK_14', 'C_ATK_14', 'C_ATK_14']), hp: 999, maxHp: 999, enemies: ['E_24'] });
    f.p.nrg = 99;
    ok(f.rule === 'delay', 'phase 1: schedules come a turn later');
    BT.playCard(f, 0, 0); ok(f.tl[0].due === f.turn + 2, 'a 1-turn schedule waits 2');
    BT.playCard(f, 0, 0); BT.playCard(f, 0, 0);
    f.en[0].hp = Math.floor(f.en[0].max * 0.6) + 1; f.p.str = 0;
    handWith(f, ['C_ATK_02']); BT.playCard(f, 0, 0);
    ok(f.en[0].ph === 1 && f.rule === 'seal' && f.tl.length <= 2, 'phase 2 seals the timeline to 2');
    handWith(f, ['C_ATK_14', 'C_ATK_14']); BT.playCard(f, 0, 0); BT.playCard(f, 0, 0);
    ok(f.tl.length === 2, 'sealed: never more than 2');
    var waiting = f.tl.length; f.en[0].hp = Math.floor(f.en[0].max * 0.3) + 7;
    handWith(f, ['C_ATK_02']); BT.playCard(f, 0, 0);
    ok(f.en[0].ph === 2 && f.tl.length === 0 && waiting > 0, 'phase 3 fires every waiting schedule');
  });

  section('pool_leak: locked → act 1 cards only, in 1000 rewards, shops and events (spec B4.3)', function () {
    var leaks = 0, unlockedLeak = 0;
    for (var i = 0; i < 1000; i++) {
      var run = R.newRun({ seed: 70000 + i });
      var ids = R.rollCards(run, i % 3 === 0 ? 'boss' : i % 3 === 1 ? 'elite' : 'fight', { full: false, unlocked: CARDS.UNLOCK_ORDER });
      var sh = R.makeShop(run, { full: false, unlocked: CARDS.UNLOCK_ORDER }).cards.map(function (x) { return x.id; });
      var tasks = R.applyOps(run, [{ op: 'cardPick', pool: ['any', 'echo', 'rare'][i % 3] }, { op: 'transform', v: 1 }], { full: false, unlocked: CARDS.UNLOCK_ORDER });
      var more = []; tasks.forEach(function (t) { if (t.cards) more = more.concat(t.cards); if (t.to) more.push(t.to); });
      ids.concat(sh, more).forEach(function (id) { if (CARDS.BY_ID[id].acts.indexOf(1) < 0) leaks++; });
      R.rollCards(run, 'fight', { full: true, unlocked: [] }).forEach(function (id) { if (CARDS.UNLOCK_ORDER.indexOf(id) >= 0) unlockedLeak++; });
    }
    ok(leaks === 0, 'paid cards offered while locked: ' + leaks);
    ok(unlockedLeak === 0, 'fragment-locked cards offered before unlocking: ' + unlockedLeak);
    var relLeak = 0;
    for (i = 0; i < 300; i++) R.relicPool(1, false, [], ['C', 'R', 'X'][i % 3]).forEach(function (id) { if (K.RELICS[id].acts.indexOf(1) < 0) relLeak++; });
    ok(relLeak === 0, 'paid relics offered while locked');
  });

  section('run: map of 4 steps × 2 doors + boss (act 3: + the last Chrono), seeds lay out the same run', function () {
    var a = R.newRun({ seed: 42 }), b = R.newRun({ seed: 42 });
    ok(JSON.stringify(a.maps[1]) === JSON.stringify(b.maps[1]), 'same seed → same map');
    ok(a.maps[1].length === 5 && a.maps[1].slice(0, 4).every(function (s) { return s.length === 2; }) && a.maps[1][4][0].kind === 'boss', 'act shape');
    R.genMap(a, 3); ok(a.maps[3].length === 6 && a.maps[3][5][0].kind === 'final', 'act 3 ends with the last Chrono');
    var c = R.newRun({ seed: 42, difficulty: 'challenge' });
    var elites = function (r) { var n = 0; r.maps[1].forEach(function (s) { s.forEach(function (x) { if (x.kind === 'elite') n++; }); }); return n; };
    ok(elites(c) >= elites(a), 'challenge has at least as many elites');
    var x = R.newRun({ seed: 9, difficulty: 'extreme' });
    ok(x.deck.some(function (d) { return d.id === 'C_CUR_12'; }), 'extreme starts with a curse');
    ok(R.dailySeed('2026-12-06') === R.dailySeed('2026-12-06') && R.dailySeed('2026-12-06') !== R.dailySeed('2026-12-07'), 'daily seeds follow the date');
  });

  section('run flow: 40 whole runs by the bot — every node kind, no crash, sane numbers', function () {
    var kinds = {}, shops = 0, rests = 0, events = 0, clears = 0;
    for (var i = 0; i < 40; i++) {
      var out = BOT.playRun({ seed: 9000 + i * 131 });
      out.run.path.forEach(function (p) { var n = out.run.maps[p[0]] && out.run.maps[p[0]][p[1]] && out.run.maps[p[0]][p[1]][p[2]]; if (n) kinds[n.kind] = 1; });
      ok(out.run.over, 'run ' + i + ' ended');
      ok(out.run.hp >= 0 && out.run.hp <= out.run.maxHp && out.run.gold >= 0, 'run ' + i + ' hp/gold in range');
      ok(out.run.deck.every(function (c) { return CARDS.BY_ID[c.id]; }), 'run ' + i + ' deck is valid');
      if (out.run.over && out.run.over.win) clears++;
      out.run.path.forEach(function (p) { var n = out.run.maps[p[0]] && out.run.maps[p[0]][p[1]] && out.run.maps[p[0]][p[1]][p[2]]; if (n && n.kind === 'shop') shops++; if (n && n.kind === 'rest') rests++; if (n && n.kind === 'event') events++; });
      ok(R.score(out.run) >= 0, 'run ' + i + ' score');
    }
    ['fight', 'elite', 'event', 'shop', 'rest', 'boss'].forEach(function (k) { ok(kinds[k], 'visited a ' + k); });
    ok(shops >= 10 && rests >= 10 && events >= 10, 'shops ' + shops + ', rests ' + rests + ', events ' + events + ' (≥ 10 each)');
    log('       bot clears ' + clears + '/40');
  });

  section('rewards, shop, rest, retry, score, fragments', function () {
    var run = R.newRun({ seed: 77 }); var node = R.enter(run, 0, { full: true });
    var st = BT.create(R.battleOpts(run, node)); st.phase = 'win'; st.en.forEach(function (e) { e.hp = 0; });
    var g0 = run.gold, rw = R.winBattle(run, st, { full: true, unlocked: [] });
    ok(rw.gold >= 15 && rw.gold <= 25 && run.gold === g0 + rw.gold, 'a battle pays 15–25 gold');
    ok(rw.cards && rw.cards.length === 3 && new Set(rw.cards).size === 3, 'pick 1 of 3 different cards');
    R.advance(run);
    // retry: back to the node entry with half rewards
    run = R.newRun({ seed: 78 }); node = R.enter(run, 0, { full: true }); run.hp = 30; run.entry.hp = 30;
    ok(R.canRetry(run), 'a retry is available'); R.retry(run);
    ok(!R.canRetry(run) && run.node.attempt === 1 && run.hp === 30, 'retry used, back to the entry state');
    st = BT.create(R.battleOpts(run, run.node)); st.phase = 'win'; st.en.forEach(function (e) { e.hp = 0; });
    rw = R.winBattle(run, st, { full: true });
    ok(rw.half && !rw.cards && rw.gold <= 12, 'retry win: half gold, no card');
    ok(R.canRetry(R.newRun({ seed: 1 })) === false, 'no retry outside a battle');
    var fl = R.newRun({ seed: 3, difficulty: 'flawless' }); R.enter(fl, 0, {}); ok(!R.canRetry(fl), 'flawless: no retry');
    ok(R.canRetry(fl, true), 'practice: always a retry');
    // shop
    run = R.newRun({ seed: 5 }); run.maps[1][0] = [{ kind: 'shop' }, { kind: 'shop' }]; run.gold = 500;
    R.enter(run, 0, { full: true });
    var sh = run.node.shop; ok(sh.cards.length === 3, 'shop shows 3 cards');
    ok(R.buy(run, 0) && !R.buy(run, 1), 'only one card can be bought');
    var n0 = run.deck.length; ok(R.removeCard(run, 0, true) && run.deck.length === n0 - 1 && !R.removeCard(run, 0, true), 'one paid removal');
    // rest
    run.hp = 10; R.rest(run, 'heal'); ok(run.hp === 10 + Math.floor(run.maxHp * 0.3), 'rest heals 30%');
    run.relics.push('R_30'); run.hp = 10; var up = R.upgradable(run)[0]; R.rest(run, 'upgrade', up);
    ok(run.hp > 10 && run.deck[up].up, 'Watchmaker’s Gloves: both');
    // score & fragments
    var sc = R.newRun({ seed: 2 }); sc.score.acts = 100 + 200 + 300 + 500; sc.hp = 40; sc.score.bossBonus = 50; sc.over = { win: true };
    ok(R.score(sc) === 1100 + 120 + 30 + 50 - sc.deck.length, 'score formula (spec A2.7)');
    sc.difficulty = 'challenge'; ok(R.score(sc) === Math.floor((1100 + 120 + 30 + 50 - sc.deck.length) * 1.3), 'difficulty multiplier');
    sc.loop = 2; ok(R.score(sc) === Math.floor((1100 + 120 + 30 + 50 - sc.deck.length) * 1.3 * 1.5), 'endless loop multiplier');
    ok(R.score(sc, true) === 0, 'practice: no score');
    sc.stats.battles = 9; ok(R.fragments(sc) === 4 + 3, 'fragments: 1 per 2 battles + 3 for a clear');
  });

  section('events: every choice applies, gold requirements respected, tasks for the player', function () {
    K.EVENTS.forEach(function (e) {
      e.choices.forEach(function (ch, ci) {
        var run = R.newRun({ seed: 300 + ci }); run.act = e.act; R.genMap(run, e.act); run.gold = 200;
        var hp0 = run.hp, tasks = R.applyOps(run, ch.fx, { full: true, unlocked: CARDS.UNLOCK_ORDER });
        ok(run.hp >= 1 && run.hp <= run.maxHp && run.gold >= 0, e.id + ' choice ' + ci + ' keeps numbers in range');
        tasks.forEach(function (t) { ok(['upgrade', 'remove', 'pick', 'fight', 'transformed'].indexOf(t.task) >= 0, e.id + ' task ' + t.task); });
        void hp0;
        if (ch.need) { var poor = R.newRun({ seed: 1 }); poor.gold = 0; ok(!R.canChoose(poor, ch), e.id + ' needs gold'); }
      });
    });
  });

  section('meta: fragments unlock cards in order; trial achievements wait and are granted later', function () {
    var save = St.fresh('1.0.0');
    save.meta.memoryFragments = 7;
    var got = G.syncUnlocks(save);
    ok(got.length === 2 && got[0] === CARDS.UNLOCK_ORDER[0], 'every 3 fragments opens the next card');
    var r = G.grant(save, 'FIRST_WIN', { full: false });
    ok(r === 'pending' && save.achievements.length === 0 && save.trial.pendingAchievements[0] === 'FIRST_WIN', 'free trial: pending');
    ok(G.grant(save, 'FIRST_WIN', { full: true, practice: true }) === false, 'practice: nothing');
    var adopted = G.adoptPending(save);
    ok(adopted.join() === 'FIRST_WIN' && save.achievements[0] === 'FIRST_WIN' && save.trial.mode === 'full', 'adopted on unlock (spec B3.8)');
    var run = R.newRun({ seed: 4 }); run.over = { win: true }; run.stats.battles = 10; run.stats.playedSec = 600;
    var res = G.finishRun(save, run, { full: true });
    ok(res.ach.indexOf('CLEAR') >= 0 && res.ach.indexOf('NO_REWIND') >= 0 && res.ach.indexOf('SPEEDRUN') >= 0, 'clear achievements');
    ok(save.meta.endlessUnlocked && res.endlessOpened, 'the first clear opens endless');
    ok(G.diffOpen(save, 'challenge') && !G.diffOpen(save, 'extreme'), 'challenge after a clear; extreme after challenge');
    var d = R.newRun({ seed: R.dailySeed('2026-12-06'), daily: '2026-12-06' }); d.over = { win: true, daily: true }; d.score.acts = 100;
    var dr = G.finishRun(save, d, { full: true });
    ok(save.meta.dailies['2026-12-06'] === dr.score && dr.ach.indexOf('CLEAR') < 0, 'daily: a local record, not a clear');
  });

  section('save: v1 → v3 migration (act 2 run → full), validation, backup recovery', function () {
    var v1 = { schemaVersion: 1, gameId: 'qroom.g03', meta: { totalRuns: 3, seenCards: ['C_ATK_02', 'NOPE'] }, run: { act: 2, step: 0, deck: [{ id: 'C_ATK_02' }], relics: [], maps: { 2: [] } } };
    var m = St.migrate(JSON.parse(JSON.stringify(v1)));
    ok(m.schemaVersion === 3 && m.trial.mode === 'full', 'act 2 save → full');
    var v1b = { schemaVersion: 2, run: { act: 1, deck: [], relics: [], maps: {} } };
    ok(St.migrate(v1b).trial.mode === 'demo', 'act 1 save → demo');
    var val = St.validate(St.merge(St.fresh('1.0.0'), m), G.KNOWN);
    ok(val.meta.seenCards.join() === 'C_ATK_02', 'unknown ids dropped');
    var badRun = St.validate(St.merge(St.fresh('1.0.0'), { run: { act: 9, deck: [], relics: [], maps: {} } }), G.KNOWN);
    ok(badRun.run === null, 'an impossible run is dropped');
    St._put(St.KEYS.save, JSON.stringify(St.fresh('1.0.0')));
    St.load({ known: G.KNOWN }); St.get().meta.totalRuns = 5; St.save(); St.save();
    St._put(St.KEYS.save, '{broken');
    var rec = St.load({ known: G.KNOWN });
    ok(St.status() === 'recovered' && rec.meta.totalRuns === 5, 'corrupt save → recovered from .bak');
    ok(St._raw(St.KEYS.corrupt) === '{broken', 'the corrupt file is kept aside');
    St.get().trial.mode = 'full'; var w = St.wipe();
    ok(w.trial.mode === 'full' && w.meta.totalRuns === 0, 'reset keeps ownership');
  });

  section('balance_bot: win rates by kind (spec B3.9 targets, bot is weaker than people)', function () {
    var N = 160, kinds = {}, reach2 = 0, clears = 0;
    for (var i = 0; i < N; i++) {
      var out = BOT.playRun({ seed: 1000 + i * 7919 });
      if (out.run.act >= 2 || (out.run.over && out.run.over.win)) reach2++;
      if (out.run.over && out.run.over.win) clears++;
      out.log.forEach(function (l) { if (l.retry) return; var k = l.act + l.kind; kinds[k] = kinds[k] || { n: 0, w: 0 }; kinds[k].n++; if (l.win) kinds[k].w++; });
    }
    function rate(k) { return kinds[k] ? kinds[k].w / kinds[k].n : null; }
    log('       act-1 fights ' + Math.round(rate('1fight') * 100) + '% · act-1 boss ' + Math.round(rate('1boss') * 100) + '% · act-2 boss ' + Math.round((rate('2boss') || 0) * 100) + '% · reach act 2 ' + Math.round(reach2 * 100 / N) + '% · clears ' + clears + '/' + N);
    ok(rate('1fight') >= 0.85, 'act-1 fights are winnable');
    ok(rate('1boss') >= 0.35 && rate('1boss') <= 0.75, 'act-1 boss 35–75% for the bot');
    ok(rate('2fight') >= 0.75, 'act-2 fights ≥ 75%');
    ok(rate('2boss') >= 0.2 && rate('2boss') <= 0.75, 'act-2 bosses 20–75%');
    ok(reach2 / N >= 0.45, 'the bot reaches act 2 in ≥ 45% of runs');
    ok(clears >= 1, 'the bot can clear a run');
  });

  g.result = { pass: pass, fail: fail, fails: fails };
  log('');
  log(pass + ' passed, ' + fail + ' failed');
  fails.forEach(function (f) { log('  ✗ ' + f); });
})(typeof globalThis !== 'undefined' ? globalThis : this);
