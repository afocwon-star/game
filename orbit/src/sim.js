/* NEXI'S MARBLE ORBIT — the physics (spec A2.2 · B3.2–B3.5).
 * One marble (a circle, no spin) against thick line segments, a few force fields and portals.
 * Fixed step 1/120 s, semi-implicit Euler, swept (continuous) collision, at most 3 contacts a step.
 * Deterministic on every engine: only + − × ÷ and Math.sqrt (both exactly rounded by IEEE 754), no Math.sin/cos/hypot/pow
 * (angles come from a table of literal constants), no randomness, fixed iteration order. The whole 30-second run is
 * computed at once; the screen only plays the stored frames back (spec B1.3). The sim never asks what is unlocked. */
(function (root) {
  'use strict';
  var D = root.ORB_DATA;
  var W = 1920, H = 1080;
  var DT = 1 / 120, G = 980, R = 12, MAXV = 1400, STEPS = 3600, STILL_STEPS = 240, STILL_DIST = 4;
  var FRICTION = 0.995, SKIN = 0.001, EPS = 1e-7; // spec: 0.98 a step — at 120 steps a second marbles crawled and stopped, so rolling friction is lighter
  var FLIP_STEPS = 360, SLOW_STEPS = 240, SLOW_CAP = 450, PORTAL_CD = 6;
  var SPRING_MIN = 700, FAN_A = 1300, FAN_LEN = 280, FAN_HALF = 50;
  var WELL_A = [800, 1500, 2200], MAG_K = 80000, MAG_MAX = 2600;
  var STAR_R = 16, GOAL_R = 40, GOAL_MAXV = 900, GOAL_REJECT_E = 0.6, PORTAL_KEEP = 220, FIELD_KEEP = 170;

  /* sin/cos of 0°, 15°, … 345° — literal doubles, the same bits everywhere. Angles grow clockwise on screen (y points down). */
  var S15 = 0.25881904510252074, S30 = 0.5, S45 = 0.7071067811865476, S60 = 0.8660254037844386, S75 = 0.9659258262890683;
  var SIN = [0, S15, S30, S45, S60, S75, 1, S75, S60, S45, S30, S15, 0, -S15, -S30, -S45, -S60, -S75, -1, -S75, -S60, -S45, -S30, -S15];
  var COS = SIN.map(function (_, i) { return SIN[(i + 6) % 24]; });
  function rot24(r) { r = r | 0; return ((r % 24) + 24) % 24; }

  /* ---------- building the world ---------- */
  function seg(list, ax, ay, bx, by, th, o) {
    var dx = bx - ax, dy = by - ay, len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1e-9) { dx = 1; dy = 0; len = 0; } else { dx /= len; dy /= len; }
    var rr = R + th / 2;
    var c = {
      ax: ax, ay: ay, bx: bx, by: by, ux: dx, uy: dy, nx: -dy, ny: dx, len: len, rr: rr, th: th,
      e: o.e != null ? o.e : 0.35, f: o.f != null ? o.f : FRICTION, dev: o.dev != null ? o.dev : -1, kind: o.kind || 'metal',
      spring: !!o.spring, flip: !!o.flip, fnx: o.fnx || 0, fny: o.fny || 0,
      x0: Math.min(ax, bx) - rr, x1: Math.max(ax, bx) + rr, y0: Math.min(ay, by) - rr, y1: Math.max(ay, by) + rr
    };
    list.push(c);
    return c;
  }

  /* placements: { d: device id, x, y, r: rotation 0..23, p: parameter }. Fixed ones (stage.fixed) come first. */
  function build(stage, placements) {
    var w = {
      cols: [], wells: [], magnets: [], fans: [], slows: [], portals: [],
      goal: stage.goal ? { x: stage.goal.x, y: stage.goal.y, r: stage.goal.r || GOAL_R, maxV: stage.goal.maxSpeed || GOAL_MAXV } : null,
      stars: (stage.stars || []).map(function (s) { return { x: s[0], y: s[1] }; }),
      start: { x: stage.start.x, y: stage.start.y, vx: stage.start.vx || 0, vy: stage.start.vy || 0 },
      items: []
    };
    (stage.terrain || []).forEach(function (t) { seg(w.cols, t[0], t[1], t[2], t[3], t[4] || 16, { kind: t[5] || 'metal' }); });
    var all = (stage.fixed || []).map(function (p) { return { p: p, fixed: true }; })
      .concat((placements || []).map(function (p) { return { p: p, fixed: false }; }));
    all.forEach(function (it, i) {
      var p = it.p, d = D.DEV[p.d];
      if (!d) return;
      var r = d.rot ? rot24(p.r) : 0, c = COS[r], s = SIN[r], x = +p.x, y = +p.y;
      w.items.push({ d: p.d, x: x, y: y, r: r, p: p.p | 0, fixed: it.fixed, idx: i });
      if (d.kind === 'bar') {
        var hl = d.len / 2;
        seg(w.cols, x - c * hl, y - s * hl, x + c * hl, y + s * hl, d.th, {
          e: d.e, f: d.f, dev: i, kind: d.id, spring: d.spring, flip: d.flip, fnx: s, fny: -c
        });
      } else if (d.kind === 'field') {
        var wp = D.wellParam(p.p);
        w.wells.push({ x: x, y: y, rad: d.radius, a: WELL_A[wp.level], repel: wp.repel, dev: i });
      } else if (d.kind === 'magnet') {
        w.magnets.push({ x: x, y: y, rad: d.radius, dev: i });
      } else if (d.kind === 'fan') {
        w.fans.push({ x: x, y: y, c: c, s: s, dev: i });
      } else if (d.kind === 'area') {
        w.slows.push({ x0: x - d.w / 2, y0: y - d.h / 2, x1: x + d.w / 2, y1: y + d.h / 2, dev: i });
      } else if (d.kind === 'portal') {
        w.portals.push({ x: x, y: y, r: r, rad: d.radius, dev: i, pair: -1 });
      }
    });
    /* portals pair up in order: 1st with 2nd, 3rd with 4th… (fixed ones first). An odd one out stays dark. */
    for (var k = 0; k + 1 < w.portals.length; k += 2) { w.portals[k].pair = k + 1; w.portals[k + 1].pair = k; }
    return w;
  }

  /* ---------- swept circle vs. capsule (the marble's centre against the segment grown by R + half its thickness) ---------- */
  var HIT = { t: 0, nx: 0, ny: 0, c: null };
  function sweep(cols, px, py, dx, dy) {
    var best = 2, bnx = 0, bny = 0, bc = null;
    var mx0 = Math.min(px, px + dx), mx1 = Math.max(px, px + dx), my0 = Math.min(py, py + dy), my1 = Math.max(py, py + dy);
    for (var i = 0; i < cols.length; i++) {
      var c = cols[i];
      if (mx1 < c.x0 || mx0 > c.x1 || my1 < c.y0 || my0 > c.y1) continue;
      var rx = px - c.ax, ry = py - c.ay, rr = c.rr;
      var along = rx * c.ux + ry * c.uy, q = along < 0 ? 0 : (along > c.len ? c.len : along);
      var qx = rx - q * c.ux, qy = ry - q * c.uy, d2 = qx * qx + qy * qy;
      if (d2 < (rr - EPS) * (rr - EPS)) { // already touching / inside: block motion into it, allow motion out
        var dd = Math.sqrt(d2), inx, iny;
        if (dd > 1e-9) { inx = qx / dd; iny = qy / dd; } else { var sd = rx * c.nx + ry * c.ny; inx = sd >= 0 ? c.nx : -c.nx; iny = sd >= 0 ? c.ny : -c.ny; }
        if (dx * inx + dy * iny < 0 && 0 < best) { best = 0; bnx = inx; bny = iny; bc = c; }
        continue;
      }
      var side = rx * c.nx + ry * c.ny, dn = dx * c.nx + dy * c.ny, du = dx * c.ux + dy * c.uy, t, a2;
      if (side >= rr && dn < 0) {
        t = (side - rr) / -dn;
        if (t <= 1) { a2 = along + t * du; if (a2 >= 0 && a2 <= c.len && t < best) { best = t; bnx = c.nx; bny = c.ny; bc = c; } }
      } else if (side <= -rr && dn > 0) {
        t = (-side - rr) / dn;
        if (t <= 1) { a2 = along + t * du; if (a2 >= 0 && a2 <= c.len && t < best) { best = t; bnx = -c.nx; bny = -c.ny; bc = c; } }
      }
      // the two rounded ends
      var a = dx * dx + dy * dy;
      if (a > 0) {
        for (var e = 0; e < 2; e++) {
          var fx = e ? px - c.bx : rx, fy = e ? py - c.by : ry;
          var b = fx * dx + fy * dy; // half of the usual b
          if (b >= 0) continue;      // moving away from this end
          var cc = fx * fx + fy * fy - rr * rr, disc = b * b - a * cc;
          if (disc < 0) continue;
          t = (-b - Math.sqrt(disc)) / a;
          if (t >= 0 && t <= 1 && t < best) { best = t; bnx = (fx + t * dx) / rr; bny = (fy + t * dy) / rr; bc = c; }
        }
      }
    }
    if (!bc) return null;
    HIT.t = best; HIT.nx = bnx; HIT.ny = bny; HIT.c = bc;
    return HIT;
  }

  /* ---------- one run ---------- */
  /* opts.frames: keep every position (for playback); default true. Returns
   * { outcome: goal | out | stuck | timeout, steps, frames, events, stars: [bool], got, off: {x,y}, timeMs, cells } */
  function run(stage, placements, opts) {
    opts = opts || {};
    var w = build(stage, placements);
    var keep = opts.frames !== false;
    var frames = new Float64Array(2 * (STEPS + 1));
    var events = [];
    var x = w.start.x, y = w.start.y, vx = w.start.vx, vy = w.start.vy;
    var gs = 1, flipT = 0, slowT = 0, inSlow = -1, portalCd = 0, inGoal = false;
    var starGot = w.stars.map(function () { return false; }), got = 0;
    var lastHitX = x, lastHitY = y, hitAny = false;
    var outcome = 'timeout', step = 0;
    var cols = w.cols, starR2 = (R + STAR_R) * (R + STAR_R);
    var minGoal = Infinity;
    frames[0] = x; frames[1] = y;

    for (step = 1; step <= STEPS; step++) {
      // 1. forces
      var ax = 0, ay = gs * G, i, dx, dy, d2, d;
      for (i = 0; i < w.wells.length; i++) {
        var wl = w.wells[i]; dx = x - wl.x; dy = y - wl.y; d2 = dx * dx + dy * dy;
        if (d2 < wl.rad * wl.rad) {
          d = Math.sqrt(d2); if (d < 1) d = 1;
          var mag = wl.a * (1 - d / wl.rad); if (!wl.repel) mag = -mag; // linear fall-off (spec B3.3)
          ax += dx / d * mag; ay += dy / d * mag;
        }
      }
      for (i = 0; i < w.magnets.length; i++) {
        var mg = w.magnets[i]; dx = x - mg.x; dy = y - mg.y; d2 = dx * dx + dy * dy;
        if (d2 < mg.rad * mg.rad) {
          d = Math.sqrt(d2); if (d < 1) d = 1;
          var ma = MAG_K / d; if (ma > MAG_MAX) ma = MAG_MAX;
          ax -= dx / d * ma; ay -= dy / d * ma;
        }
      }
      for (i = 0; i < w.fans.length; i++) {
        var fn = w.fans[i], rx = x - fn.x, ry = y - fn.y, al = rx * fn.c + ry * fn.s, pp = -rx * fn.s + ry * fn.c;
        if (al >= -30 && al <= FAN_LEN && pp >= -FAN_HALF && pp <= FAN_HALF) { ax += fn.c * FAN_A; ay += fn.s * FAN_A; }
      }
      // 2. velocity first (semi-implicit Euler)
      vx += ax * DT; vy += ay * DT;
      // 3. speed limit
      var cap = slowT > 0 ? SLOW_CAP : MAXV, sp2 = vx * vx + vy * vy;
      if (sp2 > cap * cap) { var k = cap / Math.sqrt(sp2); vx *= k; vy *= k; }
      // 4. move, colliding continuously (at most 3 contacts)
      var rem = 1;
      for (var hits = 0; hits < 3; hits++) {
        var mx = vx * DT * rem, my = vy * DT * rem;
        var h = sweep(cols, x, y, mx, my);
        if (!h) { x += mx; y += my; rem = 0; break; }
        var c = h.c, nx = h.nx, ny = h.ny;
        x += mx * h.t + nx * SKIN; y += my * h.t + ny * SKIN;
        var vn = vx * nx + vy * ny;
        if (vn < 0) {
          var tx = vx - vn * nx, ty = vy - vn * ny, out = -vn * c.e;
          if (c.spring && nx * c.fnx + ny * c.fny > 0.5) { if (out < SPRING_MIN) out = SPRING_MIN; } // launches along its face
          vx = tx * c.f + out * nx; vy = ty * c.f + out * ny;
          if (-vn > 60) events.push({ s: step, k: 'hit', c: c.kind, v: -vn, dev: c.dev });
        }
        if (c.flip) {
          if (gs === 1) events.push({ s: step, k: 'flip', dev: c.dev });
          gs = -1; flipT = FLIP_STEPS;
        }
        lastHitX = x; lastHitY = y; hitAny = true;
        rem *= 1 - h.t;
        if (rem < 1e-4) break;
      }
      // 5. timers and zones
      if (flipT > 0) { flipT--; if (flipT === 0) { gs = 1; events.push({ s: step, k: 'unflip' }); } }
      if (slowT > 0) slowT--;
      var inS = -1;
      for (i = 0; i < w.slows.length; i++) { var sl = w.slows[i]; if (x >= sl.x0 && x <= sl.x1 && y >= sl.y0 && y <= sl.y1) { inS = i; break; } }
      if (inS >= 0 && inSlow < 0) { vx *= 0.5; vy *= 0.5; slowT = SLOW_STEPS; events.push({ s: step, k: 'slow', dev: w.slows[inS].dev }); }
      inSlow = inS;
      if (portalCd > 0) portalCd--;
      else {
        for (i = 0; i < w.portals.length; i++) {
          var po = w.portals[i];
          if (po.pair < 0) continue;
          dx = x - po.x; dy = y - po.y;
          if (dx * dx + dy * dy < po.rad * po.rad) {
            var ex = w.portals[po.pair], dr = rot24(ex.r - po.r), rc = COS[dr], rs = SIN[dr];
            var nvx = vx * rc - vy * rs, nvy = vx * rs + vy * rc, sp = Math.sqrt(nvx * nvx + nvy * nvy);
            var ux = sp > 1e-9 ? nvx / sp : COS[ex.r], uy = sp > 1e-9 ? nvy / sp : SIN[ex.r];
            x = ex.x + ux * (ex.rad + R + 1); y = ex.y + uy * (ex.rad + R + 1); vx = nvx; vy = nvy;
            portalCd = PORTAL_CD;
            events.push({ s: step, k: 'portal', from: po.dev, to: ex.dev });
            break;
          }
        }
      }
      for (i = 0; i < w.stars.length; i++) {
        if (starGot[i]) continue;
        dx = x - w.stars[i].x; dy = y - w.stars[i].y;
        if (dx * dx + dy * dy <= starR2) { starGot[i] = true; got++; events.push({ s: step, k: 'star', i: i }); }
      }
      frames[2 * step] = x; frames[2 * step + 1] = y;
      // 6. the exit
      if (w.goal) {
        dx = x - w.goal.x; dy = y - w.goal.y; d2 = dx * dx + dy * dy;
        if (d2 < minGoal) minGoal = d2;
        if (d2 < w.goal.r * w.goal.r) {
          if (vx * vx + vy * vy <= w.goal.maxV * w.goal.maxV) { outcome = 'goal'; events.push({ s: step, k: 'goal' }); break; }
          if (!inGoal) { // too fast: the exit throws it back out
            d = Math.sqrt(d2); if (d < 1e-9) { dx = 0; dy = -1; d = 1; }
            var gnx = dx / d, gny = dy / d, gv = vx * gnx + vy * gny;
            if (gv < 0) { vx -= (1 + GOAL_REJECT_E) * gv * gnx; vy -= (1 + GOAL_REJECT_E) * gv * gny; }
            else { vx = -vx * GOAL_REJECT_E; vy = -vy * GOAL_REJECT_E; }
            events.push({ s: step, k: 'reject' });
          }
          inGoal = true;
        } else inGoal = false;
      }
      // 7. failure checks
      if (x < -2 * R || x > W + 2 * R || y < -2 * R || y > H + 2 * R) { outcome = 'out'; events.push({ s: step, k: 'out' }); break; }
      if (step >= STILL_STEPS) {
        var ox = frames[2 * (step - STILL_STEPS)] - x, oy = frames[2 * (step - STILL_STEPS) + 1] - y;
        if (ox * ox + oy * oy < STILL_DIST * STILL_DIST) { outcome = 'stuck'; events.push({ s: step, k: 'stuck' }); break; }
      }
    }
    if (step > STEPS) step = STEPS;
    var off = outcome === 'goal' ? null : (outcome === 'out' ? (hitAny ? { x: lastHitX, y: lastHitY } : { x: w.start.x, y: w.start.y }) : { x: x, y: y });
    var res = {
      outcome: outcome, steps: step, events: events, stars: starGot, got: got, off: off, timeMs: Math.round(step * 1000 / 120),
      minGoal: Math.sqrt(minGoal), end: { x: x, y: y }
    };
    res.frames = keep ? frames.subarray(0, 2 * (step + 1)) : frames.subarray(0, 2 * (step + 1));
    return res;
  }

  /* ---------- path hash (spec A2.6 · B3.5): the visited 25 px cells in order → FNV-1a 64 → hex ---------- */
  function cells(frames) {
    var out = [], lx = -99999, ly = -99999;
    for (var i = 0; i + 1 < frames.length; i += 2) {
      var cx = Math.floor(frames[i] / 25), cy = Math.floor(frames[i + 1] / 25);
      if (cx !== lx || cy !== ly) { out.push(cx + ',' + cy + ';'); lx = cx; ly = cy; }
    }
    return out.join('');
  }
  function fnv1a64(text) {
    // 64-bit FNV-1a in four 16-bit limbs (no BigInt needed). offset 0xcbf29ce484222325, prime 0x100000001b3.
    var h0 = 0x2325, h1 = 0x8422, h2 = 0x9ce4, h3 = 0xcbf2;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charCodeAt(i);
      var bytes = ch < 0x80 ? [ch] : unescape(encodeURIComponent(text.charAt(i))).split('').map(function (q) { return q.charCodeAt(0); });
      for (var b = 0; b < bytes.length; b++) {
        h0 ^= bytes[b];
        // × 0x1b3 and + (h << 40)
        var t0 = h0 * 0x1b3, t1 = h1 * 0x1b3, t2 = h2 * 0x1b3, t3 = h3 * 0x1b3;
        t2 += h0 << 8; t3 += h1 << 8;           // h << 40 = limbs shifted by 2 and 8 bits
        t1 += t0 >>> 16; h0 = t0 & 0xffff;
        t2 += t1 >>> 16; h1 = t1 & 0xffff;
        t3 += t2 >>> 16; h2 = t2 & 0xffff;
        h3 = t3 & 0xffff;
      }
    }
    function hx(n) { return ('000' + n.toString(16)).slice(-4); }
    return hx(h3) + hx(h2) + hx(h1) + hx(h0);
  }
  function pathHash(frames) { return fnv1a64(cells(frames)); }

  /* ---------- cost ---------- */
  function cost(placements) {
    return (placements || []).reduce(function (s, p) { var d = D.DEV[p.d]; return s + (d ? d.cost : 0); }, 0);
  }

  /* ---------- may a device go here? inside the room and not on top of the marble's start or the exit ---------- */
  function canPlace(stage, p) {
    var d = D.DEV[p.d];
    if (!d || !(p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H)) return false;
    var sx = stage.start.x, sy = stage.start.y, r = d.rot ? rot24(p.r) : 0;
    if (d.kind === 'bar') {
      var hl = d.len / 2, ax = p.x - COS[r] * hl, ay = p.y - SIN[r] * hl, ux = COS[r], uy = SIN[r];
      var keep = function (cx, cy, rad) {
        var along = (cx - ax) * ux + (cy - ay) * uy; along = along < 0 ? 0 : (along > d.len ? d.len : along);
        var qx = cx - ax - along * ux, qy = cy - ay - along * uy;
        return qx * qx + qy * qy > rad * rad;
      };
      if (!keep(sx, sy, R + d.th / 2 + 4)) return false;
      if (stage.goal && !keep(stage.goal.x, stage.goal.y, d.th / 2 + 10)) return false;
      return true;
    }
    var dx = p.x - sx, dy = p.y - sy, gx = stage.goal ? p.x - stage.goal.x : 9999, gy = stage.goal ? p.y - stage.goal.y : 9999;
    if (d.kind === 'area') return !(Math.abs(dx) <= d.w / 2 + R && Math.abs(dy) <= d.h / 2 + R);
    /* a portal may not sit right at the start or the exit (it would only be a shortcut), nor a pull right on the exit */
    if (d.kind === 'portal') return dx * dx + dy * dy > PORTAL_KEEP * PORTAL_KEEP && gx * gx + gy * gy > PORTAL_KEEP * PORTAL_KEEP;
    if (d.kind === 'field' || d.kind === 'magnet') return gx * gx + gy * gy > FIELD_KEEP * FIELD_KEEP;
    return true;
  }

  /* ---------- share codes (spec A2.6 · B2.3): placements only, never records ----------
   * N04-<payload>-<crc4>. payload = "1" (format) + stage id + ":" + 9 chars a device: code, x (3 base-36), y (3), rotation, parameter. */
  var CRC_T = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t.push(c >>> 0); } return t; })();
  function crc32(s) { var c = 0xFFFFFFFF; for (var i = 0; i < s.length; i++) c = CRC_T[(c ^ s.charCodeAt(i)) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function b36(n, w) { var s = Math.max(0, Math.min(Math.pow(36, w) - 1, Math.round(n))).toString(36); while (s.length < w) s = '0' + s; return s; }
  function encode(stageId, placements) {
    var body = '1' + stageId + ':' + (placements || []).map(function (p) {
      var d = D.DEV[p.d]; if (!d) return '';
      return d.code + b36(p.x, 3) + b36(p.y, 3) + rot24(p.r).toString(36) + ((p.p | 0) % 36).toString(36);
    }).join('');
    return 'N04-' + body + '-' + ('0000000' + crc32(body).toString(16)).slice(-8).slice(0, 4);
  }
  /* → { ok, stageId, placements, dropped } or { ok:false, reason: format | checksum } */
  function decode(code) {
    code = String(code || '').replace(/\s+/g, '');
    var m = /^N04-(1)([0-9A-Za-z-]+?):([0-9a-zA-Z]*)-([0-9a-f]{4})$/.exec(code);
    if (!m) return { ok: false, reason: 'format' };
    var body = m[1] + m[2] + ':' + m[3];
    if (('0000000' + crc32(body).toString(16)).slice(-8).slice(0, 4) !== m[4]) return { ok: false, reason: 'checksum' };
    if (m[3].length % 9) return { ok: false, reason: 'format' };
    var out = [], dropped = 0;
    for (var i = 0; i < m[3].length; i += 9) {
      var ch = m[3].substr(i, 9), d = D.BY_CODE[ch[0]];
      if (!d) { dropped++; continue; }
      var x = parseInt(ch.substr(1, 3), 36), y = parseInt(ch.substr(4, 3), 36);
      if (!(x >= 0 && x <= W && y >= 0 && y <= H)) { dropped++; continue; }
      out.push({ d: d.id, x: x, y: y, r: d.rot ? parseInt(ch[7], 36) % 24 : 0, p: parseInt(ch[8], 36) });
    }
    return { ok: true, stageId: m[2], placements: out, dropped: dropped };
  }

  root.ORB_SIM = {
    W: W, H: H, DT: DT, G: G, R: R, MAXV: MAXV, STEPS: STEPS, STAR_R: STAR_R, GOAL_R: GOAL_R, FAN_LEN: FAN_LEN, FAN_HALF: FAN_HALF, PORTAL_KEEP: PORTAL_KEEP, FIELD_KEEP: FIELD_KEEP,
    SIN: SIN, COS: COS, rot24: rot24, build: build, run: run, sweep: sweep, cells: cells, fnv1a64: fnv1a64, pathHash: pathHash,
    cost: cost, canPlace: canPlace, encode: encode, decode: decode, crc32: crc32
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
