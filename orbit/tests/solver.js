/* NEXI'S MARBLE ORBIT — build-time solver (spec B3.6). Not shipped.
 * Hill climbing with restarts over device placements; new devices are dropped near where the marble already goes.
 * Used by tests/gen-proofs.sh to find, for every stage, a cheap solution (★2) and a second route the hidden stars sit on (★3). */
(function (root) {
  'use strict';
  var S = root.ORB_SIM, D = root.ORB_DATA;
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function score(stage, res, mode, ctx) {
    var cost = ctx.cost;
    if (mode === 'goal') return res.outcome === 'goal' ? 1e9 - cost * 1e6 - res.steps : -res.minGoal - (res.outcome === 'stuck' ? 50 : 0);
    if (mode === 'stars') { // reach the goal collecting every star
      var miss = 0;
      for (var i = 0; i < stage.stars.length; i++) if (!res.stars[i]) miss += nearest(res.frames, stage.stars[i][0], stage.stars[i][1]);
      return (res.outcome === 'goal' ? 1e8 : -res.minGoal) - miss * 3 + res.got * 1e6 - cost;
    }
    if (mode === 'diverse') { // reach the goal far from another route
      if (res.outcome !== 'goal') return -res.minGoal;
      return 1e9 + far(res.frames, ctx.avoid) * 100 - cost;
    }
    return 0;
  }
  function nearest(fr, x, y) {
    var best = Infinity;
    for (var i = 0; i < fr.length; i += 4) { var dx = fr[i] - x, dy = fr[i + 1] - y, d = dx * dx + dy * dy; if (d < best) best = d; }
    return Math.sqrt(best);
  }
  /* how many sampled points of fr lie over 110 px from every point of avoid */
  /* frame offsets spaced ~25 px apart along the route (a marble at rest would otherwise get most of the picks) */
  var spacedCache = { fr: null, out: null };
  function spaced(fr) {
    if (spacedCache.fr === fr) return spacedCache.out;
    var out = [0], lx = fr[0], ly = fr[1];
    for (var i = 2; i + 1 < fr.length; i += 2) { var dx = fr[i] - lx, dy = fr[i + 1] - ly; if (dx * dx + dy * dy > 625) { out.push(i); lx = fr[i]; ly = fr[i + 1]; } }
    spacedCache.fr = fr; spacedCache.out = out;
    return out;
  }
  function far(fr, avoid) {
    var n = 0;
    for (var i = 0; i < fr.length; i += 12) if (nearest(avoid, fr[i], fr[i + 1]) > 110) n++;
    return n;
  }

  function solve(stage, opts) {
    opts = opts || {};
    var rnd = rng(opts.seed || 1), budget = opts.budget != null ? opts.budget : stage.budget, mode = opts.mode || 'goal';
    var allowed = (stage.allowed || []).filter(function (id) { return D.DEV[id] && D.DEV[id].cost <= budget; });
    var maxN = stage.maxDevices || 99, fixedPortals = (stage.fixed || []).filter(function (p) { return p.d === 'D_PORTAL'; }).length;
    var iters = opts.iters || 3000, restarts = opts.restarts || 6, best = null;
    function pick(a) { return a[Math.floor(rnd() * a.length)]; }
    function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
    function randRot(d) { if (!d.rot) return 0; if (d.id === 'D_FAN') return pick([0, 12, 18, 18, 18, 15, 21, 6]); return ri(0, 23); }
    function newDev(id, fr) {
      var d = D.DEV[id], x, y;
      var pts = fr && fr.length > 8 ? spaced(fr) : null;
      if (pts && pts.length && rnd() < 0.75) {
        var k = pts[Math.floor(rnd() * pts.length)];
        x = fr[k] + ri(-80, 80); y = fr[k + 1] + ri(-20, 90);
      } else { x = ri(40, 1880); y = ri(40, 1040); }
      return clampP({ d: id, x: Math.round(x), y: Math.round(y), r: randRot(d), p: d.params ? ri(0, d.params - 1) : 0 });
    }
    function clampP(p) { p.x = Math.max(10, Math.min(1910, p.x)); p.y = Math.max(10, Math.min(1070, p.y)); return p; }
    function valid(pl) {
      if (S.cost(pl) > budget || pl.length > maxN) return false;
      for (var i = 0; i < pl.length; i++) if (!S.canPlace(stage, pl[i])) return false;
      return true;
    }
    function addDev(pl, fr) {
      var id = pick(allowed), out = pl.slice();
      out.push(newDev(id, fr));
      if (id === 'D_PORTAL' && (fixedPortals + countP(out)) % 2 === 1 && rnd() < 0.85) out.push(newDev(id, null));
      return out;
    }
    function countP(pl) { return pl.filter(function (p) { return p.d === 'D_PORTAL'; }).length; }
    function mutate(pl, fr) {
      var out = pl.map(function (p) { return { d: p.d, x: p.x, y: p.y, r: p.r, p: p.p }; }), op = rnd();
      if (!allowed.length && !out.length) return out;
      if (allowed.length && (!out.length || (op < 0.14 && S.cost(out) < budget))) return addDev(out, fr);
      if (!out.length) return out;
      var i = Math.floor(rnd() * out.length), p = out[i], d = D.DEV[p.d];
      if (op < 0.24) { out.splice(i, 1); return out; }
      if (op < 0.32 && allowed.length) { var id = pick(allowed); out[i] = newDev(id, fr); out[i].x = p.x; out[i].y = p.y; return out; }
      if (op < 0.48 && d.rot) { p.r = S.rot24(p.r + pick([-1, 1, -2, 2, 12])); return out; }
      if (op < 0.53 && d.params) { p.p = ri(0, d.params - 1); return out; }
      var big = rnd() < 0.3 ? 220 : (rnd() < 0.5 ? 40 : 8);
      p.x += ri(-big, big); p.y += ri(-big, big); clampP(p);
      return out;
    }
    var evals = 0;
    function evalP(pl) {
      evals++;
      var res = S.run(stage, pl, {});
      return { pl: pl, res: res, sc: score(stage, res, mode, { cost: S.cost(pl), avoid: opts.avoid }) };
    }
    for (var rs = 0; rs < restarts; rs++) {
      var base = evalP([]), cur = base;
      if (opts.init && rs === 0) { cur = evalP(opts.init); }
      else {
        var pl = [];
        var n0 = ri(1, Math.max(1, Math.min(maxN, Math.ceil(budget / 2))));
        for (var j = 0; j < n0 && allowed.length && S.cost(pl) < budget; j++) pl = addDev(pl, base.res.frames);
        if (valid(pl)) cur = evalP(pl);
      }
      var since = 0, patience = opts.patience || 500;
      for (var it = 0; it < iters; it++) {
        var cand = mutate(cur.pl, cur.res.frames);
        if (!valid(cand)) continue;
        var e = evalP(cand);
        if (e.sc > cur.sc) since = 0; else since++;
        if (e.sc >= cur.sc) cur = e;
        if (opts.stopAt != null && cur.sc >= opts.stopAt) break;
        if (cur.res.outcome === 'goal' && since > patience) break; // reached the exit and stopped improving
      }
      if (!best || cur.sc > best.sc) best = cur;
      if (opts.stopAt != null && best.sc >= opts.stopAt) break;
      if (best.res.outcome === 'goal' && rs >= 1) break; // two restarts are enough once one route works
    }
    best.evals = evals;
    return best;
  }

  /* choose hidden-star spots on route b, away from route a; spread along the route */
  function pickStars(stage, frA, frB, n) {
    n = n || 3;
    var pts = [];
    var total = frB.length / 2;
    for (var i = 30; i < total - 20; i += 3) {
      var x = frB[2 * i], y = frB[2 * i + 1];
      if (x < 40 || x > 1880 || y < 40 || y > 1040) continue;
      var dA = nearest(frA, x, y), dG = stage.goal ? Math.sqrt(Math.pow(x - stage.goal.x, 2) + Math.pow(y - stage.goal.y, 2)) : 999;
      var dS = Math.sqrt(Math.pow(x - stage.start.x, 2) + Math.pow(y - stage.start.y, 2));
      if (dG < 90 || dS < 90) continue;
      pts.push({ i: i, x: x, y: y, dA: dA });
    }
    if (!pts.length) return null;
    var chosen = [];
    // prefer points far from route A, spread by index
    for (var s = 0; s < n; s++) {
      var lo = Math.floor(pts.length * s / n), hi = Math.floor(pts.length * (s + 1) / n), bestP = null;
      for (var k = lo; k < hi; k++) if (!bestP || pts[k].dA > bestP.dA) bestP = pts[k];
      if (bestP) chosen.push([Math.round(bestP.x), Math.round(bestP.y)]);
    }
    return chosen;
  }

  root.ORB_SOLVER = { solve: solve, pickStars: pickStars, far: far, nearest: nearest, rng: rng };
})(typeof globalThis !== 'undefined' ? globalThis : this);
