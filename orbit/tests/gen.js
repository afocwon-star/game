/* NEXI'S MARBLE ORBIT — generates hidden stars and proofs for one stage (used by tests/gen-proofs.sh).
 * a: the cheapest route the solver finds within budget − 2 (★2) · b: another route, as far from a as it can get,
 * that the three hidden stars are put on (★3) · c: a route for the mirrored challenge version, and its tight budget. */
(function (root) {
  'use strict';
  var S = root.ORB_SIM, V = root.ORB_SOLVER, ST = root.ORB_STAGES;
  function bestGoal(stage, budget, seeds, iters, restarts) {
    var best = null;
    for (var k = 0; k < seeds.length; k++) {
      var r = V.solve(stage, { budget: budget, mode: 'goal', seed: seeds[k], iters: iters, restarts: restarts });
      if (r.res.outcome === 'goal' && (!best || S.cost(r.pl) < S.cost(best.pl))) best = r;
    }
    return best;
  }
  function trim(stage, pl) { // drop devices the route does not need
    var cur = pl.slice();
    for (var i = cur.length - 1; i >= 0; i--) {
      var t = cur.slice(0, i).concat(cur.slice(i + 1));
      if (S.run(stage, t).outcome === 'goal') cur = t;
    }
    return cur;
  }
  function genStage(stage, effort) {
    effort = effort || 1;
    var it = Math.round(2500 * effort), rs = 6, out = { id: stage.id };
    // A — cheapest within budget − 2, then try to go cheaper
    var a = bestGoal(stage, stage.budget - 2, [11, 23, 37], it, rs);
    if (!a) { a = bestGoal(stage, stage.budget - 2, [51, 63, 77, 91], it * 2, rs); }
    if (!a) return { id: stage.id, error: 'no route within budget - 2' };
    var aPl = trim(stage, a.pl);
    for (var tries = 0; tries < 2 && S.cost(aPl) > 1; tries++) {
      var c = bestGoal(stage, S.cost(aPl) - 1, [101 + tries, 211 + tries], it, rs);
      if (c) aPl = trim(stage, c.pl);
    }
    var ra = S.run(stage, aPl);
    out.a = aPl; out.min = S.cost(aPl);
    // B — a far-away route, full budget; stars go on it
    var bestB = null;
    [5, 17, 29, 41].forEach(function (seed) {
      var b = V.solve(stage, { budget: stage.budget, mode: 'diverse', avoid: ra.frames, seed: seed, iters: it, restarts: rs });
      if (b.res.outcome !== 'goal') return;
      var f = V.far(b.res.frames, ra.frames);
      if (!bestB || f > bestB.f) bestB = { pl: b.pl, f: f, frames: b.res.frames };
    });
    if (!bestB) bestB = { pl: aPl, f: 0, frames: ra.frames };
    var bPl = trim(stage, bestB.pl), rb = S.run(stage, bPl);
    var stars = V.pickStars(stage, ra.frames, rb.frames, 3);
    var test = { id: stage.id, start: stage.start, goal: stage.goal, terrain: stage.terrain, fixed: stage.fixed, stars: stars, budget: stage.budget, allowed: stage.allowed };
    var gotB = S.run(test, bPl), gotA = S.run(test, aPl);
    out.b = bPl; out.stars = stars; out.far = bestB.f; out.gotA = gotA.got; out.gotB = gotB.got; out.bOk = gotB.outcome === 'goal' && gotB.got === 3;
    // C — the mirrored challenge: a route and a tight budget (its cost + 1)
    var m = ST.mirrorStage(stage, 'C-' + stage.id);
    var cm = bestGoal(m, stage.budget, [7, 19], it, rs);
    if (cm) { var cPl = trim(m, cm.pl); out.c = cPl; out.cBudget = S.cost(cPl) + 1; }
    return out;
  }
  root.ORB_GEN = { genStage: genStage, trim: trim };
})(typeof globalThis !== 'undefined' ? globalThis : this);
