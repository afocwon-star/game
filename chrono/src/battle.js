/* CHRONO'S BUTTERFLY DECK — the battle engine (spec A2.2–A2.5 · B3.1–B3.6).
 * Pure and deterministic: integer maths, a seeded RNG kept inside the state, no clock, no DOM. The state is plain JSON,
 * so a snapshot is a string and a rewind is "put the old string back" — the same seed and the same inputs always give
 * the same battle (tests check the hash). The battle never asks what is unlocked: that is the run's job.
 *
 * Turn: TURN_START (block 0, energy, powers & relics, draw) → TIMELINE_RESOLVE (due schedules fire, oldest first)
 *       → PLAYER_ACTION ⇄ RESOLVE_CARD → END_TURN (curses in hand, discard) → ENEMY_ACTION → TURN_START … */
(function (root) {
  'use strict';
  var CARDS = root.CB_CARDS, K = root.CB_CONTENT;
  var CAP = 6, HAND_MAX = 10, SNAP_MAX = 20, TARGETED = { dmg: 1, weak: 1, vuln: 1, rift: 1 };

  /* ---------- rng (mulberry32, state lives in st.rng) ---------- */
  function rnd(st) {
    st.rng = (st.rng + 0x6D2B79F5) | 0;
    var t = st.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function rint(st, n) { return Math.floor(rnd(st) * n); }
  function shuffle(st, a) { for (var i = a.length - 1; i > 0; i--) { var j = rint(st, i + 1), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function hashStr(s) { var h = 0x811C9DC5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); }

  function cv(inst) { return CARDS.view(inst.id, inst.up); }
  function relicDef(id) { return K.RELICS[id]; }
  function hasRelic(st, id) { return st.relics.indexOf(id) >= 0; }
  function passive(st, key) { var s = 0; st.relics.forEach(function (id) { var r = relicDef(id); if (r && r.p && r.p[key]) s += r.p[key]; }); return s; }
  function pw(st, id) { return st.p.powers[id] || 0; }
  function alive(st) { return st.en.filter(function (e) { return e.hp > 0; }); }
  function firstAlive(st) { for (var i = 0; i < st.en.length; i++) if (st.en[i].hp > 0) return i; return -1; }
  function L(st, ev) { st.log.push(ev); }

  /* ---------- create ---------- */
  function enemyInst(st, id, hpOverride) {
    var d = K.ENEMIES[id], hp = hpOverride || Math.ceil(d.hp * st.hpMul);
    var e = { id: id, uid: st.uid++, hp: hp, max: hp, blk: 0, str: 0, weak: 0, vuln: 0, skip: 0, ti: 0, ph: 0 };
    if (d.startRnd) e.ti = rint(st, pattern(e).length);
    return e;
  }
  function pattern(e) { var d = K.ENEMIES[e.id]; return d.phases ? d.phases[e.ph].pat : d.pat; }

  function create(o) {
    var st = {
      v: 1, seed: o.seed >>> 0, rng: (o.seed >>> 0) ^ 0x9E3779B9, turn: 0, phase: 'player', uid: 1,
      hpMul: o.hpMul || 1, preview: o.preview || 2,
      p: { hp: o.hp, max: o.maxHp, blk: 0, str: 0, weak: 0, vuln: 0, nrg: 0, nosched: false, revive: 0, powers: {}, emptyUsed: false, anchoredTurn: false },
      draw: [], hand: [], disc: [], gone: [], en: [], tl: [], seq: 0, capAdd: 0, rule: null,
      relics: (o.relics || []).slice(), cnt: { plays: 0, scheds: 0, firstPlay: false },
      played: [], playedLast: 0, rew: o.rewinds == null ? 1 : o.rewinds, snaps: {}, inputs: [],
      stats: { echoPlayed: 0, maxTl: 0, killsTurn: 0, maxKillsTurn: 0, cardsPlayed: 0, reso: 0, rewUsed: 0, dmgDealt: 0 },
      death: null, addToDeck: [], log: []
    };
    st.rew += passive(st, 'rewind');
    (o.deck || []).forEach(function (c) { st.draw.push({ u: st.uid++, id: c.id, up: !!c.up }); });
    shuffle(st, st.draw);
    (o.enemies || []).forEach(function (id, i) { st.en.push(enemyInst(st, id, o.hpOverride && o.hpOverride[i])); });
    var fin = st.en.filter(function (e) { return K.ENEMIES[e.id].phases; })[0];
    if (fin) st.rule = K.ENEMIES[fin.id].phases[0].rule;
    beginTurn(st);
    return st;
  }

  /* ---------- the timeline ---------- */
  function cap(st) {
    if (st.rule === 'seal') return 2;
    return CAP + st.capAdd + passive(st, 'cap') + pw(st, 'capUp');
  }
  function newestFree(st) { for (var i = st.tl.length - 1; i >= 0; i--) if (!st.tl[i].anc) return st.tl[i]; return null; }
  function bySoon(a, b) { return a.due - b.due || a.seq - b.seq; }
  function removeEntry(st, en) { var i = st.tl.indexOf(en); if (i >= 0) st.tl.splice(i, 1); }

  function schedule(st, e, target, src) {
    var d = e.d;
    if (st.rule === 'delay') d = Math.min(3, d + 1);
    if (!st.cnt.scheds && passive(st, 'firstHaste')) d -= 1;
    st.cnt.scheds++;
    var en = { seq: ++st.seq, due: st.turn + d, op: e.op, v: e.v, n: e.n || 1, tg: e.tg || (TARGETED[e.op] ? 'one' : null), t: target, tag: e.tag || null, anc: false, src: src || null };
    if (pw(st, 'echoAll')) en.tag = 'ECHO';
    if (e.anc || (pw(st, 'anchorFirst') && !st.p.anchoredTurn)) { if (!e.anc) st.p.anchoredTurn = true; en.anc = true; en.v = Math.floor(en.v * 1.5); }
    if (d <= 0) { L(st, { k: 'sched', e: en }); fire(st, en); return en; }
    if (st.tl.length >= cap(st)) {
      var old = null; for (var i = 0; i < st.tl.length; i++) if (!st.tl[i].anc) { old = st.tl[i]; break; }
      if (!old) { L(st, { k: 'tlFull', e: en }); return null; }
      removeEntry(st, old); L(st, { k: 'overflow', e: old });
    }
    st.tl.push(en);
    L(st, { k: 'sched', e: en });
    st.stats.maxTl = Math.max(st.stats.maxTl, st.tl.length);
    if (pw(st, 'blkSched')) gainBlock(st, pw(st, 'blkSched'));
    relicHook(st, 'sched', en);
    return en;
  }
  function fire(st, en) {
    removeEntry(st, en);
    if (st.phase !== 'player') return;
    L(st, { k: 'fire', e: en });
    var e = { op: en.op, v: en.v, n: en.n, tg: en.tg };
    if (en.op === 'dmg') e.v += passive(st, 'fireDmg') + pw(st, 'fireDmg');
    var t = en.t;
    if (en.tg === 'one' && (t == null || !st.en[t] || st.en[t].hp <= 0)) t = firstAlive(st);
    apply(st, e, t, { from: 'sched' });
    if (en.anc) relicHook(st, 'fireAnc');
  }
  function resolveDue(st) {
    var due = st.tl.filter(function (x) { return x.due <= st.turn; }).sort(bySoon);
    due.forEach(function (x) { if (st.tl.indexOf(x) >= 0) fire(st, x); });
  }
  function checkResonance(st) {
    var need = passive(st, 'echoNeed') ? 2 : 3;
    var echoes = st.tl.filter(function (x) { return x.tag === 'ECHO'; });
    if (echoes.length < need) return;
    var oldest = echoes.slice().sort(function (a, b) { return a.seq - b.seq; })[0];
    st.stats.reso++;
    L(st, { k: 'reso', e: oldest });
    fire(st, oldest);
    if (st.phase !== 'player') return;
    if (pw(st, 'wing')) apply(st, { op: 'dmg', v: pw(st, 'wing'), tg: 'all' }, null, { from: 'power' });
    if (pw(st, 'echoDraw')) drawCards(st, pw(st, 'echoDraw'));
    relicHook(st, 'reso');
  }

  /* ---------- damage, block, cards ---------- */
  function gainBlock(st, v) { if (v > 0) { st.p.blk += v; L(st, { k: 'blk', who: 'p', v: v }); } }
  function loseHp(st, v, cause) {
    if (v <= 0) return;
    st.p.hp -= v; L(st, { k: 'hurt', who: 'p', v: v });
    if (st.p.hp <= 0) {
      if (st.p.revive) {
        st.p.hp = st.p.revive; st.p.revive = 0; L(st, { k: 'revive', v: st.p.hp });
        drawCards(st, Math.max(0, 5 - st.hand.length));
      } else { st.p.hp = 0; st.phase = 'lose'; st.death = { turn: st.turn, cause: cause || null }; L(st, { k: 'lose' }); }
    }
  }
  function hitPlayer(st, v, src) {
    var dmg = v;
    if (st.p.vuln > 0) dmg = Math.floor(dmg * 1.5);
    var b = Math.min(st.p.blk, dmg); st.p.blk -= b; dmg -= b;
    L(st, { k: 'hit', who: 'p', v: dmg, blocked: b, by: src && src.uid });
    loseHp(st, dmg, src ? { enemy: src.id, v: v } : null);
  }
  function hitEnemy(st, i, v, from) {
    var e = st.en[i]; if (!e || e.hp <= 0) return;
    var dmg = v;
    if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
    var b = Math.min(e.blk, dmg); e.blk -= b; dmg -= b;
    e.hp -= dmg; st.stats.dmgDealt += Math.max(0, Math.min(dmg, dmg + Math.min(0, e.hp)));
    L(st, { k: 'hit', who: i, v: dmg, blocked: b, from: from });
    if (e.hp <= 0) { e.hp = 0; onKill(st, i); }
    else checkPhase(st, i);
  }
  function onKill(st, i) {
    var e = st.en[i], d = K.ENEMIES[e.id];
    L(st, { k: 'kill', who: i });
    st.stats.killsTurn++; st.stats.maxKillsTurn = Math.max(st.stats.maxKillsTurn, st.stats.killsTurn);
    if (d.onDeath && d.onDeath.curse) for (var n = 0; n < d.onDeath.v; n++) st.addToDeck.push(d.onDeath.curse);
    if (!alive(st).length) { st.phase = 'win'; L(st, { k: 'win' }); return; }
    relicHook(st, 'kill');
  }
  function checkPhase(st, i) {
    var e = st.en[i], d = K.ENEMIES[e.id];
    if (!d.phases) return;
    while (e.ph + 1 < d.phases.length && e.hp * 100 <= e.max * d.phases[e.ph + 1].at) {
      e.ph++; e.ti = 0; st.rule = d.phases[e.ph].rule;
      L(st, { k: 'phase', who: i, ph: e.ph, rule: st.rule });
      if (st.rule === 'seal') while (st.tl.length > 2) { var f = null; for (var j = 0; j < st.tl.length; j++) if (!st.tl[j].anc) { f = st.tl[j]; break; } if (!f) break; removeEntry(st, f); L(st, { k: 'overflow', e: f }); }
      if (st.rule === 'flood') { st.rule = null; st.tl.slice().sort(bySoon).forEach(function (x) { if (st.tl.indexOf(x) >= 0) fire(st, x); }); }
    }
  }
  function drawCards(st, n) {
    for (var k = 0; k < n; k++) {
      if (!st.draw.length) {
        if (!st.disc.length) return;
        st.draw = shuffle(st, st.disc); st.disc = []; L(st, { k: 'reshuffle' });
      }
      var c = st.draw.pop();
      if (st.hand.length >= HAND_MAX) { st.disc.push(c); L(st, { k: 'burn', c: c.id }); continue; }
      st.hand.push(c); L(st, { k: 'draw', c: c.id, u: c.u });
      cv(c).fx.forEach(function (e) { if (e.w === 'draw') apply(st, e, null, { from: 'curse', card: c }); });
      if (st.phase !== 'player') return;
    }
  }
  function targetsOf(st, tg, t) {
    var live = []; st.en.forEach(function (e, i) { if (e.hp > 0) live.push(i); });
    if (!live.length) return [];
    if (tg === 'all') return live;
    if (tg === 'rnd') return [live[rint(st, live.length)]];
    if (t == null || !st.en[t] || st.en[t].hp <= 0) return [live[0]];
    return [t];
  }
  function perCount(st, per) {
    if (per === 'sched') return st.tl.length;
    if (per === 'echo') return st.tl.filter(function (x) { return x.tag === 'ECHO'; }).length;
    if (per === 'played') return st.played.length;
    return 0;
  }
  function playerDmg(st, v) { v += st.p.str; if (st.p.weak > 0) v = Math.floor(v * 0.75); return Math.max(0, v); }

  /* apply one effect atom (cards, schedules, relics, powers) */
  function apply(st, e, t, ctx) {
    if (st.phase !== 'player') return;
    var v = e.v, op = e.op, tg = e.tg || (TARGETED[op] ? 'one' : null);
    if (e.per) v += e.pv * perCount(st, e.per);
    switch (op) {
      case 'dmg':
        targetsOf(st, tg, t).forEach(function (i) { for (var h = 0; h < (e.n || 1) && st.en[i].hp > 0; h++) hitEnemy(st, i, playerDmg(st, v), ctx && ctx.from); });
        break;
      case 'blk': gainBlock(st, v); break;
      case 'heal': { var h0 = st.p.hp; st.p.hp = Math.min(st.p.max, st.p.hp + v); if (st.p.hp > h0) L(st, { k: 'heal', v: st.p.hp - h0 }); break; }
      case 'draw': drawCards(st, v); break;
      case 'nrg': st.p.nrg = Math.max(0, st.p.nrg + v); L(st, { k: 'nrg', v: v }); break;
      case 'str': st.p.str += v; L(st, { k: 'str', v: v }); break;
      case 'weak': case 'vuln': targetsOf(st, tg, t).forEach(function (i) { st.en[i][op] += v; L(st, { k: op, who: i, v: v }); }); break;
      case 'pweak': st.p.weak += v; L(st, { k: 'weak', who: 'p', v: v }); break;
      case 'rift': targetsOf(st, tg, t).forEach(function (i) { st.en[i].skip += 1; L(st, { k: 'rift', who: i }); }); break;
      case 'nosched': st.p.nosched = true; break;
      case 'power':
        st.p.powers[e.id] = (st.p.powers[e.id] || 0) + v; L(st, { k: 'power', id: e.id });
        if (e.id === 'retro') st.rew += 1;
        break;
      case 'cap': st.capAdd += v; break;
      case 'rewindC': st.rew += v; break;
      case 'revive': st.p.revive = Math.max(st.p.revive, v); break;
      case 'selfDmg': loseHp(st, v, ctx && ctx.card ? { card: ctx.card.id } : null); break;
      case 'anchor':
        (e.sel === 'all' ? st.tl.filter(function (x) { return !x.anc; }) : [newestFree(st)]).forEach(function (x) { if (x) { x.anc = true; x.v = Math.floor(x.v * 1.5); L(st, { k: 'anchor', e: x }); } });
        break;
      case 'fold': { var f = newestFree(st); if (f) { removeEntry(st, f); L(st, { k: 'cancel', e: f }); st.p.nrg += v; L(st, { k: 'nrg', v: v }); } break; }
      case 'cancelNew': { var c0 = newestFree(st); if (c0) { removeEntry(st, c0); L(st, { k: 'cancel', e: c0 }); } break; }
      case 'amp':
        (e.sel === 'all' ? st.tl.slice() : st.tl.slice(-1)).forEach(function (x) { x.v = Math.floor(x.v * 1.5); L(st, { k: 'amp', e: x }); });
        break;
      case 'hasten': {
        var hs = e.sel === 'all' ? st.tl.slice() : st.tl.slice().sort(bySoon).slice(0, 1);
        hs.forEach(function (x) { x.due -= v; L(st, { k: 'hasten', e: x }); });
        st.tl.filter(function (x) { return x.due <= st.turn; }).sort(bySoon).forEach(function (x) { if (st.tl.indexOf(x) >= 0) fire(st, x); });
        break;
      }
      case 'fire': {
        var fs = st.tl.slice().sort(bySoon);
        if (e.sel === 'echo') fs = fs.filter(function (x) { return x.tag === 'ECHO'; });
        else if (e.sel !== 'all') fs = fs.slice(0, 1);
        fs.forEach(function (x) { if (st.tl.indexOf(x) >= 0) fire(st, x); });
        break;
      }
      case 'echo': { for (var j = st.tl.length - 1; j >= 0; j--) if (st.tl[j].tag !== 'ECHO') { st.tl[j].tag = 'ECHO'; L(st, { k: 'echo', e: st.tl[j] }); break; } break; }
      case 'copy': case 'again': {
        var src = null;
        for (var q = st.played.length - 1; q >= 0; q--) { var pv = CARDS.view(st.played[q].id, st.played[q].up); if (!pv.fx.some(function (x) { return x.op === 'copy' || x.op === 'again'; })) { src = st.played[q]; break; } }
        if (!src) break;
        CARDS.view(src.id, src.up).fx.forEach(function (x) {
          if (x.w !== 'now' || x.op === 'recall' || x.op === 'power' || x.op === 'nosched' || x.op === 'fold') return;
          if (op === 'copy') schedule(st, { d: v, op: x.op, v: x.v + (x.per ? x.pv * perCount(st, x.per) : 0), n: x.n, tg: x.tg, tag: 'ECHO', sel: x.sel }, src.t, src.id);
          else apply(st, x, src.t, { from: 'card' });
        });
        break;
      }
      case 'recall': {
        for (var r = st.disc.length - 1; r >= 0; r--) {
          if (e.sel === 'atk' && CARDS.BY_ID[st.disc[r].id].type !== 'ATK') continue;
          if (st.hand.length >= HAND_MAX) break;
          var got = st.disc.splice(r, 1)[0]; st.hand.push(got); L(st, { k: 'recall', c: got.id, u: got.u }); break;
        }
        break;
      }
      case 'addCard': for (var a = 0; a < v; a++) { var nc = { u: st.uid++, id: e.id, up: false }; if (st.hand.length < HAND_MAX) st.hand.push(nc); else st.disc.push(nc); L(st, { k: 'add', c: e.id, u: nc.u }); } break;
      case 'discardRnd': if (st.hand.length) { var di = rint(st, st.hand.length), dc = st.hand.splice(di, 1)[0]; st.disc.push(dc); L(st, { k: 'discard', c: dc.id }); } break;
    }
  }

  /* relic hooks: start · turn · play · sched · reso · rewind · kill · eot · fireAnc · emptyHand */
  function relicHook(st, hook, arg) {
    st.relics.forEach(function (id) {
      var r = relicDef(id); if (!r || !r.h || !r.h[hook]) return;
      var h = r.h[hook], fx = h.fx || h;
      if (hook === 'turn' && h.every && st.turn % h.every) return;
      if (hook === 'play') {
        if (h.tag && (!arg || arg.tags.indexOf(h.tag) < 0)) return;
        if (h.every && st.cnt.plays % h.every) return;
      }
      if (hook === 'sched' && h.tag && (!arg || arg.tag !== h.tag)) return;
      L(st, { k: 'relic', id: id });
      fx.forEach(function (e) { if (e.w === 'sch') schedule(st, e, null, id); else apply(st, e, null, { from: 'relic' }); });
    });
  }

  /* ---------- turns ---------- */
  function snapshotOf(st) {
    var s = st.snaps, lg = st.log, inp = st.inputs; st.snaps = null; st.log = null; st.inputs = null;
    var j = JSON.stringify(st);
    st.snaps = s; st.log = lg; st.inputs = inp;
    return j;
  }
  function beginTurn(st) {
    st.turn++; st.played = []; st.stats.killsTurn = 0;
    st.p.blk = 0; st.p.nosched = false; st.p.emptyUsed = false; st.p.anchoredTurn = false;
    st.p.nrg = 3 + passive(st, 'nrgMax') + pw(st, 'nrgTurn');
    L(st, { k: 'turn', n: st.turn });
    if (pw(st, 'turnBlk')) gainBlock(st, pw(st, 'turnBlk'));
    if (pw(st, 'healTurn')) apply(st, { op: 'heal', v: pw(st, 'healTurn') }, null, { from: 'power' });
    if (pw(st, 'tick')) for (var k = 0; k < pw(st, 'tick'); k++) { var o = st.tl.slice().sort(bySoon)[k]; if (o) { o.due -= 1; L(st, { k: 'hasten', e: o }); } }
    relicHook(st, 'turn');
    drawCards(st, 5 + passive(st, 'drawTurn') + pw(st, 'drawTurn'));
    if (st.turn === 1) relicHook(st, 'start');
    if (st.phase === 'player') resolveDue(st);
    if (st.phase === 'player') {
      st.snaps[st.turn] = snapshotOf(st);
      delete st.snaps[st.turn - SNAP_MAX];
    }
  }

  function needsTarget(view) {
    return view.fx.some(function (e) { return (e.w === 'now' || e.w === 'sch') && TARGETED[e.op] && (!e.tg || e.tg === 'one'); });
  }
  function costOf(st, inst) {
    var v = cv(inst);
    if (passive(st, 'firstFree') && !st.cnt.firstPlay) return 0;
    return v.cost;
  }
  /* why a card can't be played now, or null */
  function blockedReason(st, inst) {
    var v = cv(inst);
    if (st.phase !== 'player') return 'over';
    if (v.unplay || v.cost < 0) return 'unplayable';
    if (costOf(st, inst) > st.p.nrg) return 'energy';
    if (st.p.nosched && v.fx.some(function (e) { return e.w === 'sch'; })) return 'nosched';
    return null;
  }

  function playCard(st, hi, target) {
    st.log = [];
    var inst = st.hand[hi];
    if (!inst) return { ok: false, err: 'nocard' };
    var why = blockedReason(st, inst);
    if (why) return { ok: false, err: why };
    var v = cv(inst), live = alive(st);
    if (needsTarget(v)) {
      if (target == null || !st.en[target] || st.en[target].hp <= 0) {
        if (live.length === 1) target = st.en.indexOf(live[0]);
        else return { ok: false, err: 'target' };
      }
    } else target = null;
    st.inputs.push({ op: 'play', hi: hi, t: target });
    st.p.nrg -= costOf(st, inst);
    st.cnt.firstPlay = true;
    st.hand.splice(hi, 1);
    L(st, { k: 'play', c: inst.id, u: inst.u, t: target });
    st.played.push({ id: inst.id, up: inst.up, t: target });
    st.cnt.plays++; st.stats.cardsPlayed++;
    if (v.tags.indexOf('ECHO') >= 0) st.stats.echoPlayed++;
    for (var i = 0; i < v.fx.length && st.phase === 'player'; i++) {
      var e = v.fx[i];
      if (e.w === 'now') apply(st, e, target, { from: 'card', card: inst });
      else if (e.w === 'sch') schedule(st, e, target, inst.id);
    }
    if (v.type === 'PWR' || v.fade) st.gone.push(inst); else st.disc.push(inst);
    if (st.phase === 'player') relicHook(st, 'play', v);
    if (st.phase === 'player') checkResonance(st);
    if (st.phase === 'player' && !st.hand.length && !st.p.emptyUsed) {
      var has = st.relics.some(function (id) { var r = relicDef(id); return r && r.h && r.h.emptyHand; });
      if (has) { st.p.emptyUsed = true; relicHook(st, 'emptyHand'); }
    }
    return { ok: true, log: st.log };
  }

  function endTurn(st) {
    st.log = [];
    if (st.phase !== 'player') return { ok: false, err: 'over' };
    st.inputs.push({ op: 'end' });
    relicHook(st, 'eot');
    st.hand.slice().forEach(function (c) { cv(c).fx.forEach(function (e) { if (e.w === 'eot') apply(st, e, null, { from: 'curse', card: c }); }); });
    if (st.phase !== 'player') return { ok: true, log: st.log };
    st.hand.forEach(function (c) { if (cv(c).eth) st.gone.push(c); else st.disc.push(c); });
    st.hand = [];
    st.playedLast = st.played.length;
    if (st.p.weak > 0) st.p.weak--;
    if (st.p.vuln > 0) st.p.vuln--;
    L(st, { k: 'enemyTurn' });
    for (var i = 0; i < st.en.length && st.phase === 'player'; i++) {
      var e = st.en[i]; if (e.hp <= 0) continue;
      e.blk = 0;
      if (e.skip > 0) { e.skip--; L(st, { k: 'skip', who: i }); }
      else {
        var pat = pattern(e), intent = pat[e.ti % pat.length];
        L(st, { k: 'act', who: i });
        intent.acts.forEach(function (a) { if (st.phase === 'player' && e.hp > 0) enemyAct(st, i, a); });
        e.ti++;
      }
      if (e.weak > 0) e.weak--;
      if (e.vuln > 0) e.vuln--;
    }
    if (st.phase === 'player') beginTurn(st);
    return { ok: true, log: st.log };
  }

  function strongestAttack(st) {
    var best = 0;
    st.draw.concat(st.hand, st.disc).forEach(function (c) {
      var v = cv(c); if (v.type !== 'ATK') return;
      var s = 0; v.fx.forEach(function (e) { if (e.w === 'now' && e.op === 'dmg') s += e.v * (e.n || 1); });
      best = Math.max(best, s);
    });
    return Math.max(6, best);
  }
  function enemyHit(st, e, a) { var v = a.v + e.str; if (e.weak > 0) v = Math.floor(v * 0.75); return Math.max(0, v); }
  function enemyAct(st, i, a) {
    var e = st.en[i];
    switch (a.op) {
      case 'dmg': case 'mirror': case 'copy': {
        var n = a.op === 'mirror' ? st.playedLast : (a.n || 1);
        var base = a.op === 'copy' ? { v: strongestAttack(st) } : a;
        for (var h = 0; h < n && st.phase === 'player' && e.hp > 0; h++) {
          hitPlayer(st, enemyHit(st, e, base), e);
          if (pw(st, 'thorns') && st.phase === 'player') hitEnemy(st, i, pw(st, 'thorns'), 'thorns');
        }
        break;
      }
      case 'blk': e.blk += a.v; L(st, { k: 'blk', who: i, v: a.v }); break;
      case 'str': (a.all ? st.en.filter(function (x) { return x.hp > 0; }) : [e]).forEach(function (x) { x.str += a.v; }); L(st, { k: 'str', who: i, v: a.v }); break;
      case 'weak': case 'vuln': st.p[a.op] += a.v; L(st, { k: a.op, who: 'p', v: a.v }); break;
      case 'eat': {
        var f = newestFree(st);
        if (f) { removeEntry(st, f); L(st, { k: 'eaten', e: f, who: i }); e.hp = Math.min(e.max, e.hp + a.v); L(st, { k: 'heal', who: i, v: a.v }); }
        else { e.blk += a.v; L(st, { k: 'blk', who: i, v: a.v }); }
        break;
      }
      case 'curse': for (var c = 0; c < (a.v || 1); c++) { st.disc.push({ u: st.uid++, id: a.id, up: false }); } L(st, { k: 'curse', c: a.id, v: a.v || 1, who: i }); break;
      case 'summon':
        if (alive(st).length < 3) { var ne = enemyInst(st, a.id); st.en.push(ne); L(st, { k: 'summon', who: st.en.length - 1 }); }
        break;
      case 'heal': e.hp = Math.min(e.max, e.hp + a.v); L(st, { k: 'heal', who: i, v: a.v }); break;
    }
  }

  /* ---------- rewind (spec A2.5 · B3.3) ---------- */
  function rewindTarget(st) { return Math.max(1, st.turn - 1); }
  function canRewind(st) { return st.phase === 'player' && st.rew > 0 && st.turn >= 2 && !!st.snaps[rewindTarget(st)]; }
  function rewind(st) {
    if (!canRewind(st)) return { ok: false, err: 'rewind' };
    var to = rewindTarget(st), keep = { rew: st.rew - 1, stats: st.stats, snaps: st.snaps, inputs: st.inputs };
    var old = JSON.parse(st.snaps[to]);
    Object.keys(st).forEach(function (k) { delete st[k]; });
    for (var k in old) st[k] = old[k];
    st.rew = keep.rew; st.stats = keep.stats; st.stats.rewUsed++;
    st.snaps = keep.snaps; Object.keys(st.snaps).forEach(function (t) { if (+t > to) delete st.snaps[t]; });
    st.inputs = keep.inputs; st.inputs.push({ op: 'rewind' });
    st.log = [{ k: 'rewind', to: to }];
    relicHook(st, 'rewind');
    if (pw(st, 'retro')) drawCards(st, pw(st, 'retro'));
    return { ok: true, log: st.log };
  }

  /* ---------- views ---------- */
  function intents(st, i, k) {
    var e = st.en[i]; if (!e || e.hp <= 0) return [];
    var pat = pattern(e), out = [], s = e.skip, ti = e.ti;
    for (var n = 0; n < (k || Math.min(st.preview, K.ENEMIES[e.id].preview)); n++) {
      if (s > 0) { out.push({ skip: true }); s--; continue; }
      out.push(pat[ti % pat.length]); ti++;
    }
    return out;
  }
  /* the number an intent's attack shows right now */
  function intentDamage(st, i, a) {
    var e = st.en[i];
    var base = a.op === 'copy' ? { v: strongestAttack(st) } : a;
    var v = enemyHit(st, e, base);
    if (st.p.vuln > 0) v = Math.floor(v * 1.5);
    return { v: v, n: a.op === 'mirror' ? st.played.length : (a.n || 1) };
  }
  function previewCardDamage(st, inst, i) {
    var v = cv(inst), tot = 0, e = st.en[i];
    v.fx.forEach(function (x) {
      if (x.w !== 'now' || x.op !== 'dmg') return;
      var d = playerDmg(st, x.v + (x.per ? x.pv * perCount(st, x.per) : 0));
      if (e && e.vuln > 0) d = Math.floor(d * 1.5);
      tot += d * (x.n || 1);
    });
    return tot;
  }
  function core(st) { var s = snapshotOf(st); var o = JSON.parse(s); delete o.rew; delete o.stats; return JSON.stringify(o); }
  function hash(st) { return hashStr(snapshotOf(st)); }
  function coreHash(st) { return hashStr(core(st)); }
  function legal(st) {
    var out = [];
    st.hand.forEach(function (c, hi) {
      if (blockedReason(st, c)) return;
      if (needsTarget(cv(c)) && alive(st).length > 1) st.en.forEach(function (e, t) { if (e.hp > 0) out.push({ hi: hi, t: t }); });
      else out.push({ hi: hi, t: null });
    });
    return out;
  }
  function replay(o, inputs) {
    var st = create(o);
    inputs.forEach(function (x) { if (x.op === 'play') playCard(st, x.hi, x.t); else if (x.op === 'end') endTurn(st); else if (x.op === 'rewind') rewind(st); });
    return st;
  }

  root.CB_BATTLE = {
    CAP: CAP, HAND_MAX: HAND_MAX, create: create, playCard: playCard, endTurn: endTurn, rewind: rewind, canRewind: canRewind,
    rewindTarget: rewindTarget, intents: intents, intentDamage: intentDamage, previewCardDamage: previewCardDamage, cap: cap,
    costOf: costOf, blockedReason: blockedReason, needsTarget: needsTarget, legal: legal, hash: hash, coreHash: coreHash, core: core,
    snapshotOf: snapshotOf, replay: replay, alive: alive, view: cv, pattern: pattern, rnd: rnd, rint: rint, shuffle: shuffle, hashStr: hashStr
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
