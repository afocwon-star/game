/* TORI'S REPAIR SHOP — QROOM Core 1.0: the deterministic repair simulation (spec B1.3 / B3).
 * Fixed 10 Hz ticks, integers only, no randomness inside a step (faults that wobble use a seeded LCG).
 * A board is a set of nodes (fixed: power PWR, outputs OUT, junctions J; slots that hold one part) and wires.
 * Wires have no direction for the player; the signal flows left → right (by column, then top → bottom),
 * so a board never loops and the same build always gives the same history. Rendering only reads results. */
(function (root) {
  'use strict';

  /* ---------- parts (behaviour = code; data only picks among these) ---------- */
  var PARTS = ['PWR', 'RES', 'CAP', 'GEAR', 'SPR', 'TUBE', 'SW', 'REL', 'GAUGE', 'FUSE', 'MIX', 'TUNE'];
  var RATIOS = ['1:2', '1:1', '2:1', '3:1'];                 // GEAR p = index; output × num/den of "den:num"… see ratioOut
  var RATIO_MUL = [[1, 2], [1, 1], [2, 1], [3, 1]];          // [mul, div]: 1:2 → ×½, 2:1 → ×2, 3:1 → ×3
  var PARAM = {                                              // the single parameter each part has (or none)
    CAP: { key: 'chargeTicks', min: 1, max: 8, def: 3 },
    GEAR: { key: 'ratio', min: 0, max: 3, def: 1, labels: RATIOS },
    SPR: { key: 'delayTicks', min: 1, max: 12, def: 6 },
    SW: { key: 'ctrl', node: true },
    TUNE: { key: 'offset', min: -1, max: 1, def: 0 }
  };
  var MECH = { GEAR: 1, SPR: 1 };                            // mechanical parts (stethoscope, brass wires)

  function hash(str) { var h = 2166136261 >>> 0; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s; }; }
  function clamp(v) { return v < 0 ? 0 : v > 100 ? 100 : v; }

  /* ---------- board geometry & flow order ---------- */
  function allNodes(item) { return item.nodes.concat(item.slots.map(function (s) { return { id: s.id, type: 'SLOT', x: s.x, y: s.y, allowed: s.allowed }; })); }
  function orderOf(item) {
    if (item._order) return item._order;
    var ns = allNodes(item).slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; });
    var idx = {}; ns.forEach(function (n, i) { idx[n.id] = i; });
    item._order = { nodes: ns, idx: idx };
    return item._order;
  }
  function wkey(item, a, b) { var o = orderOf(item).idx; return o[a] < o[b] ? a + '|' + b : b + '|' + a; }
  function isTrace(item, a, b) { var k = wkey(item, a, b); return item.traces.some(function (t) { return wkey(item, t[0], t[1]) === k; }); }

  /* ---------- one run: cfg = { parts:{slot:{id,p,f}}, wires:['a|b'], ox:{node:phase}, loose:{'a|b':1} } ---------- */
  function simulate(item, cfg, T, seedStr) {
    var O = orderOf(item), ns = O.nodes, N = ns.length, idx = O.idx;
    var kind = new Array(N), part = new Array(N), up = [];
    for (var i = 0; i < N; i++) {
      up.push([]);
      var n = ns[i];
      if (n.type === 'SLOT') { var pp = cfg.parts[n.id]; kind[i] = pp ? pp.id : 'EMPTY'; part[i] = pp || null; }
      else kind[i] = n.type; // PWR / OUT / J
    }
    (cfg.wires || []).forEach(function (k) {
      if (cfg.loose && cfg.loose[k]) return;                 // a loose (hidden F1) wire carries nothing
      var ab = k.split('|'), a = idx[ab[0]], b = idx[ab[1]];
      if (a == null || b == null || a === b) return;
      if (a < b) up[b].push(a); else up[a].push(b);
    });
    var out = [], inn = [], events = [], st = [];
    for (i = 0; i < N; i++) { out.push(new Array(T)); inn.push(new Array(T)); st.push({ c: 0, target: 0, k: 0, blown: 0, rnd: null }); }
    var seed = hash((seedStr || item.id) + '');
    for (var t = 0; t < T; t++) {
      for (i = 0; i < N; i++) {
        var u = up[i], raw = 0;
        for (var j = 0; j < u.length; j++) raw += out[u[j]][t];
        var kd = kind[i], v = 0, x = raw > 100 ? 100 : raw, P = part[i], s = st[i];
        inn[i][t] = raw;
        if (raw > 100 && kd !== 'FUSE' && kd !== 'MIX' && kd !== 'EMPTY' && kd !== 'PWR') events.push({ t: t, type: 'heat', node: ns[i].id });
        switch (kd) {
          case 'PWR': v = 100; break;
          case 'OUT': case 'J': case 'GAUGE': case 'MIX': v = x; break;
          case 'EMPTY': v = 0; break;
          case 'RES': v = x >> 1; break;
          case 'TUBE': v = clamp(x * 2); break;
          case 'REL': v = 100 - x; break;
          case 'GEAR': { var r = RATIO_MUL[P.p == null ? 1 : P.p]; v = clamp(Math.floor(x * r[0] / r[1])); if (P.f === 'F3') v = Math.floor(v * 88 / 100); break; }
          case 'CAP': { var d = (P.p || 1) + (P.f === 'F4' ? 2 : 0); v = t - d >= 0 ? clampIn(inn[i][t - d]) : 0; break; }
          case 'TUNE': { var d2 = 1 + (P.p || 0); v = d2 === 0 ? x : (t - d2 >= 0 ? clampIn(inn[i][t - d2]) : 0); break; }
          case 'SPR': {
            var Np = P.p || 1;
            if (!s.target) s.target = sprPeriod(P, s, seed + i);
            if (x >= 1) { if (s.c >= s.target) { v = x; s.c = 1; s.target = sprPeriod(P, s, seed + i); } else { s.c += 1; v = 0; } }
            else { s.c = 0; v = 0; }
            break;
          }
          case 'SW': { var ci = idx[P.p]; v = (ci != null && t > 0 && out[ci][t - 1] >= 1) ? x : 0; break; }
          case 'FUSE':
            if (s.blown > 0) { s.blown -= 1; v = 0; }
            else if (raw > 100) { s.blown = 2; v = 0; events.push({ t: t, type: 'fuse', node: ns[i].id }); }
            else v = x;
            break;
          default: v = 0;
        }
        if (cfg.ox && cfg.ox[ns[i].id] != null && (t + cfg.ox[ns[i].id]) % 7 === 6) v = 0; // F5: an oxidised contact drops every 7th tick
        out[i][t] = v;
      }
    }
    var series = {}, input = {};
    ns.forEach(function (n, k) { series[n.id] = out[k]; input[n.id] = inn[k]; });
    return { T: T, series: series, input: input, events: events };
  }
  function clampIn(v) { return v > 100 ? 100 : v; }
  function sprPeriod(P, s, seed) {
    var N = P.p || 1;
    if (P.f !== 'F6') return N;
    if (!s.rnd) s.rnd = lcg(seed);
    var j = (s.rnd() >>> 8) % 5 - 2; s.k += 1;     // ±2 ticks, the same every run
    return Math.max(1, N + j);
  }

  /* ---------- goals (spec A2.4) ---------- */
  function edgesOf(a, from, to) {
    var e = [], prev = from > 0 ? a[from - 1] : 0;
    for (var t = from; t < to; t++) { if (a[t] > 0 && prev === 0) e.push(t); prev = a[t]; }
    return e;
  }
  function peakAfter(a, t0) { var m = 0; for (var t = t0; t < a.length && (t === t0 || a[t] > 0); t++) m = Math.max(m, a[t]); return m; }
  function evalGoal(g, sim) {
    var a = sim.series[g.n], T = sim.T, tol = g.tol || 0;
    if (!a) return { ok: false, measured: null };
    if (g.type === 'steady') {
      var bad = null;
      for (var t = g.from || 0; t < (g.to || T); t++) if (Math.abs(a[t] - g.v) > tol) { bad = { t: t, v: a[t] }; break; }
      return { ok: !bad, measured: bad ? bad.v : a[T - 1], at: bad ? bad.t : null };
    }
    if (g.type === 'silent') {
      var mx = 0, mt = null; for (t = g.from || 0; t < (g.to || T); t++) if (a[t] > mx) { mx = a[t]; mt = t; }
      return { ok: mx === 0, measured: mx, at: mt };
    }
    if (g.type === 'edges') {
      var e = edgesOf(a, g.from || 0, g.to || T), ok = e.length === g.count, why = ok ? null : 'count';
      if (ok && g.at != null && Math.abs(e[0] - g.at) > tol) { ok = false; why = 'at'; }
      var gaps = []; for (var i = 1; i < e.length; i++) gaps.push(e[i] - e[i - 1]);
      if (ok && g.period != null && gaps.some(function (d) { return Math.abs(d - g.period) > tol; })) { ok = false; why = 'period'; }
      var peaks = e.map(function (t0) { return peakAfter(a, t0); });
      if (ok && g.min != null && peaks.some(function (p) { return p < g.min; })) { ok = false; why = 'min'; }
      return { ok: ok, measured: e.length, edges: e, gaps: gaps, peaks: peaks, why: why };
    }
    if (g.type === 'seq') {
      var got = [];
      for (i = 0; i < g.pat.length; i++) got.push(a[g.start + i]);
      return { ok: got.every(function (v, k) { return Math.abs(v - g.pat[k]) <= tol; }), measured: got };
    }
    return { ok: false, measured: null };
  }
  function evaluate(repair, sim) {
    var res = repair.goals.map(function (g) { var r = evalGoal(g, sim); r.goal = g; return r; });
    var heat = sim.events.filter(function (e) { return e.type === 'heat'; }).length, fuse = sim.events.filter(function (e) { return e.type === 'fuse'; }).length;
    var safe = heat === 0 && fuse === 0;
    return { goals: res, safe: safe, heat: heat, fuse: fuse, ok: safe && res.every(function (r) { return r.ok; }) };
  }

  /* ---------- the repair's starting state: the original build with its faults injected (spec B3.3) ---------- */
  function startConfig(item, repair) {
    var cfg = { parts: {}, wires: [], ox: {}, loose: {}, shorts: {}, broken: {} };
    Object.keys(repair.def.parts).forEach(function (s) { var p = repair.def.parts[s]; cfg.parts[s] = { id: p.id, p: p.p, orig: true }; });
    repair.def.wires.forEach(function (w) { cfg.wires.push(wkey(item, w[0], w[1])); });
    (repair.faults || []).forEach(function (f) {
      if (f.code === 'F1') {
        var k = wkey(item, f.a, f.b);
        if (f.hidden) cfg.loose[k] = 1;                                     // looks connected, carries nothing
        else { cfg.wires = cfg.wires.filter(function (x) { return x !== k; }); cfg.broken[k] = 1; } // visibly cut
      } else if (f.code === 'F2') { var k2 = wkey(item, f.a, f.b); if (cfg.wires.indexOf(k2) < 0) cfg.wires.push(k2); cfg.shorts[k2] = 1; }
      else if (f.code === 'F5') cfg.ox[f.node] = hash(repair.id + f.node) % 7;
      else if (cfg.parts[f.node]) cfg.parts[f.node].f = f.code;             // F3 gear, F4 capacitor, F6 spring
    });
    return cfg;
  }
  /* the original build before anything broke (proof that a repair always exists) */
  function originalConfig(item, repair) {
    var cfg = { parts: {}, wires: [], ox: {}, loose: {} };
    Object.keys(repair.def.parts).forEach(function (s) { var p = repair.def.parts[s]; cfg.parts[s] = { id: p.id, p: p.p }; });
    repair.def.wires.forEach(function (w) { cfg.wires.push(wkey(item, w[0], w[1])); });
    return cfg;
  }
  function partsUsed(cfg) { return Object.keys(cfg.parts).length; }

  /* ---------- stars (spec B3.6) ---------- */
  function stars(repair, r, proof) {
    if (!r.ok) return 0;
    var s = 1;
    if (r.partsUsed <= repair.budget - 1 && r.replacements === 0) s = 2;
    if (proof && proof.min != null && r.partsUsed === proof.min && r.causeNoted) s = 3;   // proof = TS_PROOFS[id]
    if (r.assist) s = Math.min(s, 2);
    return s;
  }

  /* ---------- solver (spec B3.5): the fewest parts that meet every goal safely ---------- */
  function paramOptions(pid, activeIds, self) {
    var P = PARAM[pid];
    if (!P) return [null];
    if (P.node) return activeIds.filter(function (x) { return x !== self; });
    var o = []; for (var v = P.min; v <= P.max; v++) o.push(v); return o;
  }
  /* Wire sets worth trying for one choice of slots. A wire that no signal can reach, or whose signal can reach no
   * output, never changes an output (it can only add heat), so a build with it is never needed: dropping it keeps
   * every goal and the part count. Sources are power and any slot that may hold a relay (100 − 0 = 100); when a slot
   * may hold a switch, any node can steer it, so the backward check is skipped. Every chosen slot must be in use. */
  function usefulMasks(item, chosen, traces) {
    var srcs = { P: 1 }, relaxed = false;
    item.nodes.forEach(function (n) { if (n.type === 'PWR') srcs[n.id] = 1; });
    chosen.forEach(function (s) { if (s.allowed.indexOf('REL') >= 0) srcs[s.id] = 1; if (s.allowed.indexOf('SW') >= 0) relaxed = true; });
    var outs = {}; item.nodes.forEach(function (n) { if (n.type === 'OUT') outs[n.id] = 1; });
    var pairs = traces.map(function (k) { return k.split('|'); }), masks = [];
    for (var m = 0; m < (1 << traces.length); m++) {
      var fw = {}, bw = {}, ch = true, b, x;
      for (x in srcs) fw[x] = 1;
      for (b = 0; b < pairs.length; b++) if ((m & (1 << b)) && fw[pairs[b][0]]) fw[pairs[b][1]] = 1; // traces are in flow order
      for (x in outs) bw[x] = 1;
      for (b = pairs.length - 1; b >= 0; b--) if ((m & (1 << b)) && bw[pairs[b][1]]) bw[pairs[b][0]] = 1;
      for (b = 0; b < pairs.length && ch; b++) if (m & (1 << b)) { if (!fw[pairs[b][0]] || (!relaxed && !bw[pairs[b][1]])) ch = false; }
      if (!ch) continue;
      if (!chosen.every(function (s) { return fw[s.id] && (relaxed || bw[s.id]); })) continue;
      var w = []; for (b = 0; b < pairs.length; b++) if (m & (1 << b)) w.push(traces[b]);
      masks.push(w);
    }
    return masks;
  }
  function solve(item, repair, opts) {
    opts = opts || {};
    var avail = opts.parts || PARTS, cap = opts.maxSims || 3000000, sims = 0, from = opts.from || 0;
    var slots = item.slots, fixedIds = item.nodes.map(function (n) { return n.id; }), O = orderOf(item).idx;
    var maxK = Math.min(opts.upTo != null ? opts.upTo : repair.budget, slots.length);
    function combos(arr, k, start, acc, outArr) {
      if (acc.length === k) { outArr.push(acc.slice()); return; }
      for (var i = start; i < arr.length; i++) { acc.push(arr[i]); combos(arr, k, i + 1, acc, outArr); acc.pop(); }
    }
    for (var k = from; k <= maxK; k++) {
      var cs = []; combos(slots, k, 0, [], cs);
      for (var c = 0; c < cs.length; c++) {
        var chosen = cs[c], active = fixedIds.concat(chosen.map(function (s) { return s.id; }));
        var act = {}; active.forEach(function (x) { act[x] = 1; });
        var traces = item.traces.filter(function (tr) { return act[tr[0]] && act[tr[1]]; }).map(function (tr) { return wkey(item, tr[0], tr[1]); });
        traces.sort(function (a, b) { var A = a.split('|'), B = b.split('|'); return O[A[0]] - O[B[0]] || O[A[1]] - O[B[1]]; });
        var masks = usefulMasks(item, chosen, traces);
        if (!masks.length) continue;
        var choiceLists = chosen.map(function (s) {
          var l = [];
          s.allowed.filter(function (p) { return avail.indexOf(p) >= 0; }).forEach(function (pid) {
            paramOptions(pid, active, s.id).forEach(function (pv) { l.push({ id: pid, p: pv }); });
          });
          return l;
        });
        if (choiceLists.some(function (l) { return !l.length; })) continue;
        var idxs = chosen.map(function () { return 0; });
        while (true) {
          var parts = {}; chosen.forEach(function (s, i) { parts[s.id] = choiceLists[i][idxs[i]]; });
          for (var m = 0; m < masks.length; m++) {
            sims += 1;
            if (sims > cap) return { minParts: null, exhaustive: false, searched: sims };
            var cfg = { parts: parts, wires: masks[m] };
            if (evaluate(repair, simulate(item, cfg, repair.run, repair.id)).ok)
              return { minParts: k, exhaustive: true, searched: sims, solution: { parts: JSON.parse(JSON.stringify(parts)), wires: masks[m].slice() } };
          }
          var q = 0; while (q < idxs.length) { idxs[q] += 1; if (idxs[q] < choiceLists[q].length) break; idxs[q] = 0; q += 1; }
          if (q >= idxs.length) break;
        }
      }
    }
    return { minParts: null, exhaustive: true, searched: sims };
  }

  /* ---------- measuring tools (spec A4.3): what a tool reads from a probe run ---------- */
  function measure(tool, item, cfg, sim, node) {
    var n = orderOf(item).nodes.filter(function (x) { return x.id === node; })[0]; if (!n) return null;
    var P = n.type === 'SLOT' ? cfg.parts[node] : null, out = sim.series[node], inn = sim.input[node];
    var r = { tool: tool, node: node, cause: null };
    if (tool === 'meter') {
      r.values = out.slice(0, Math.min(sim.T, 24)); r.now = out[Math.min(sim.T - 1, 12)];
      r.inMax = Math.max.apply(null, inn); r.outMax = Math.max.apply(null, out);
      var heat = sim.events.some(function (e) { return e.node === node; });
      if (heat) r.cause = 'F2';
      if (P && P.id === 'CAP') { r.delay = firstRise(out) - firstRise(inn.map(clampIn)); if (P.f === 'F4') r.cause = 'F4'; }
      if (cfg.ox && cfg.ox[node] != null) { r.drops = true; r.cause = 'F5'; }
      if (n.type !== 'SLOT' || P) { // a cut wire next to this node
        Object.keys(cfg.broken || {}).forEach(function (k) { if (k.split('|').indexOf(node) >= 0 && cfg.wires.indexOf(k) < 0) r.cause = r.cause || 'F1'; });
      }
    } else if (tool === 'steth') {
      if (!P || !MECH[P.id]) { r.none = true; return r; }
      if (P.id === 'GEAR') { r.speed = P.f === 'F3' ? 88 : 100; if (P.f === 'F3') r.cause = 'F3'; }
      if (P.id === 'SPR') { r.edges = edgesOf(out, 0, sim.T); r.gaps = []; for (var i = 1; i < r.edges.length; i++) r.gaps.push(r.edges[i] - r.edges[i - 1]); if (P.f === 'F6') r.cause = 'F6'; }
    } else if (tool === 'lens') {
      r.ox = cfg.ox && cfg.ox[node] != null ? 'bad' : 'ok'; if (r.ox === 'bad') r.cause = 'F5';
      Object.keys(cfg.broken || {}).forEach(function (k) { if (k.split('|').indexOf(node) >= 0 && cfg.wires.indexOf(k) < 0) { r.cut = k; r.cause = r.cause || 'F1'; } });
      Object.keys(cfg.shorts || {}).forEach(function (k) { if (k.split('|').indexOf(node) >= 0 && cfg.wires.indexOf(k) >= 0) { r.scorch = k; r.cause = r.cause || 'F2'; } });
    } else if (tool === 'magnet') {
      r.loose = Object.keys(cfg.loose || {}).filter(function (k) { return k.split('|').indexOf(node) >= 0; });
      r.screw = P ? 'ok' : n.type === 'SLOT' ? 'none' : 'ok';
      if (r.loose.length) r.cause = 'F1';
    }
    return r;
  }
  function firstRise(a) { for (var t = 0; t < a.length; t++) if (a[t] > 0) return t; return -1; }

  root.TS_SIM = {
    PARTS: PARTS, PARAM: PARAM, RATIOS: RATIOS, MECH: MECH,
    hash: hash, wkey: wkey, isTrace: isTrace, orderOf: orderOf, allNodes: allNodes,
    simulate: simulate, evaluate: evaluate, evalGoal: evalGoal, edgesOf: edgesOf,
    startConfig: startConfig, originalConfig: originalConfig, partsUsed: partsUsed,
    stars: stars, solve: solve, measure: measure
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
