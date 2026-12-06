/* QUANTUM PET RESCUE — battle core (pure, fixed 60 Hz step, deterministic, no DOM).
 * A 360×640 field. The pet moves where you drag and fires on its own at the nearest particle.
 * Energy from the puzzle turns into attribute shots: a shot that matches the target's colour hits ×1.8.
 * Three skills spend the gauge: charge (piercing), spread (fan), shield. Enemies: blob, spin, dash, split, wall; bosses: storm, twins, cat. */
(function (root) {
  'use strict';
  var D = root.QP_DATA, P = root.QP_PUZZLE;
  var W = 360, H = 640, DT = 1 / 60;
  var COST = { charge: 25, spread: 30, shield: 35 };

  function create(cfg) {
    var d = cfg.diff, m = cfg.mods || {}, hero = cfg.hero, lv = cfg.level || 1;
    var s = {
      t: 0, rand: P.rng(cfg.seed || 7), diff: d, mods: m, hero: hero, partner: cfg.partner, perks: cfg.perks || {},
      player: { x: W / 2, y: H - 120, r: 6, hp: cfg.hp, maxHp: cfg.maxHp, inv: 0, shield: m.shieldStart ? 4 : 0, fireCd: 0, droneCd: 0.3, aim: -Math.PI / 2 },
      speed: 250 * (hero === 'coco' ? 1.25 : 1) * (1 + (m.speed || 0)),
      fireGap: (1 / 5) / ((hero === 'coco' ? 1.2 : 1) * (1 + (m.fire || 0))),
      dmg: (1 + 0.06 * (lv - 1)) * (1 + (m.atk || 0)) * (1 + (cfg.comboBuff || 0)),
      bossMul: hero === 'tabi' ? 1.2 : 1,
      energy: (cfg.energy || [0, 0, 0, 0, 0]).slice(), eFrac: 0,
      gauge: Math.min(100, cfg.gauge || 0), costMul: (hero === 'coco' ? 0.8 : 1), costCut: cfg.perks && cfg.perks.tori ? 2 : 0,
      pb: [], eb: [], foes: [], lasers: [], pending: [], bursts: [], ev: [],
      waves: buildWaves(cfg.waves, d, m), wave: -1, waveT: 0,
      nextId: 1, done: false, won: false, tunnel: !!cfg.tunnel, bossLive: null,
      stats: { hits: 0, bossHits: 0, kills: 0, clones: 0, skills: { charge: 0, spread: 0, shield: 0 }, time: 0, bossNoHit: true, bossSeen: false, ghostHits: 0 }
    };
    s.invTime = 1.4 + (cfg.perks && cfg.perks.chrono ? 0.3 : 0);
    nextWave(s);
    return s;
  }

  function buildWaves(list, d, m) {
    var out = list.map(function (w) { return w.slice(); });
    if (m.bonusWave) out.splice(out.length - (hasBoss(out) ? 1 : 0), 0, ['blob*5:v', 'spin*1']);
    return out.map(function (groups) {
      return groups.map(function (g) {
        var mm = /^(\w+)(?:\*(\d+))?(?::(\w+))?$/.exec(g), boss = /^boss:(\w+)$/.exec(g);
        if (boss) return { kind: 'boss', id: boss[1], n: 1 };
        var n = +(mm[2] || 1); n = Math.max(1, Math.round(n * (mm[1] === 'wall' ? 1 : d.density)));
        return { kind: mm[1], n: n, form: mm[3] || 'rand' };
      });
    });
  }
  function hasBoss(list) { var last = list[list.length - 1]; return last && last.some(function (g) { return /^boss:/.test(g); }); }

  function nextWave(s) {
    s.wave++; s.waveT = 0;
    if (s.wave >= s.waves.length) return;
    s.ev.push({ t: 'wave', n: s.wave + 1, of: s.waves.length });
    s.waves[s.wave].forEach(function (g) {
      if (g.kind === 'boss') { spawnBoss(s, g.id); return; }
      if (g.kind === 'wall') { for (var k = 0; k < g.n; k++) s.pending.push({ at: k * (1.9 / s.diff.espd), kind: 'wall' }); return; }
      for (var i = 0; i < g.n; i++) {
        var pos = formation(s, g.form, i, g.n);
        s.pending.push({ at: i * 0.18, kind: g.kind, tx: pos.x, ty: pos.y });
      }
    });
  }
  function formation(s, f, i, n) {
    if (f === 'line') return { x: 40 + (W - 80) * (n === 1 ? 0.5 : i / (n - 1)), y: 110 + (i % 2) * 26 };
    if (f === 'v') { var k = i - (n - 1) / 2; return { x: W / 2 + k * (W - 90) / Math.max(1, n - 1), y: 90 + Math.abs(k) * 28 }; }
    if (f === 'circle') { var a = i / n * Math.PI * 2; return { x: W / 2 + Math.cos(a) * 120, y: 190 + Math.sin(a) * 80 }; }
    return { x: 40 + s.rand() * (W - 80), y: 80 + s.rand() * 170 };
  }

  function colorFor(s) { return Math.floor(s.rand() * s.diff.colors); }
  function foe(s, o) { o.id = s.nextId++; o.t = 0; o.hitFlash = 0; o.phase = s.rand() * 6.28; s.foes.push(o); return o; }
  function spawn(s, p) {
    var hp = s.diff.hp * (1 + (s.mods.ehp || 0)), c = colorFor(s), x0 = p.tx, y0 = -30;
    if (p.kind === 'blob') foe(s, { kind: 'blob', x: x0, y: y0, tx: p.tx, ty: p.ty, hp: 10 * hp, max: 10 * hp, r: 15, color: c, fireCd: 1.2 + s.rand() * 2.4, state: 'enter' });
    else if (p.kind === 'spin') foe(s, { kind: 'spin', x: x0, y: y0, tx: p.tx, ty: p.ty * 0.8 + 20, hp: 22 * hp, max: 22 * hp, r: 18, color: c, fireCd: 2 + s.rand() * 1.5, rot: 0, state: 'enter' });
    else if (p.kind === 'dash') foe(s, { kind: 'dash', x: x0, y: y0, tx: p.tx, ty: p.ty, hp: 14 * hp, max: 14 * hp, r: 14, color: c, wait: 1.4 + s.rand() * 1.4, state: 'enter' });
    else if (p.kind === 'split') foe(s, { kind: 'split', x: x0, y: y0, tx: p.tx, ty: p.ty, hp: 16 * hp, max: 16 * hp, r: 17, color: c, fireCd: 2 + s.rand() * 2, gen: 0, state: 'enter' });
    else if (p.kind === 'wall') {
      var gw = 132 - 10 * (s.diff.id - 1), gx = 20 + s.rand() * (W - 40 - gw);
      foe(s, { kind: 'wall', x: W / 2, y: -20, gx: gx, gw: gw, h: 20, vy: 120 * s.diff.espd * (s.tunnel ? 1.15 : 1), hp: 1e9, max: 1e9, r: 0, color: -1, state: 'fall', solid: true });
    }
  }
  function spawnBoss(s, id) {
    var B = D.BOSSES[id], hp = B.hp * s.diff.hp * (1 + (s.mods.ehp || 0));
    s.stats.bossSeen = true;
    s.ev.push({ t: 'boss', id: id });
    if (id === 'twins') {
      var a = foe(s, { kind: 'boss', boss: id, x: W / 2 - 80, y: -90, tx: W / 2 - 80, ty: 150, hp: hp, max: hp, r: B.r, color: 1, state: 'enter', enter: 2.2, fireCd: 1.5, side: -1 });
      var b = foe(s, { kind: 'boss', boss: id, x: W / 2 + 80, y: -90, tx: W / 2 + 80, ty: 150, hp: hp, max: hp, r: B.r, color: 0, state: 'enter', enter: 2.2, fireCd: 2.2, side: 1 });
      a.twin = b.id; b.twin = a.id; s.bossLive = [a.id, b.id];
    } else {
      var f = foe(s, { kind: 'boss', boss: id, x: W / 2, y: -100, tx: W / 2, ty: 150, hp: hp, max: hp, r: B.r, color: B.color, state: 'enter', enter: 2.4, fireCd: 1.6, ring: 3, summon: 7, stage: 1, ghostT: 0, laser: 6 });
      s.bossLive = [f.id];
    }
  }

  function shoot(s, x, y, ang, spd, r, kind) {
    var b = s.diff.bspd;
    s.eb.push({ x: x, y: y, vx: Math.cos(ang) * spd * b, vy: Math.sin(ang) * spd * b, r: r || 5, kind: kind || 'dot' });
  }
  function aimAt(s, f) { return Math.atan2(s.player.y - f.y, s.player.x - f.x); }
  function fan(s, f, n, spread, spd) { var a = aimAt(s, f); for (var i = 0; i < n; i++) shoot(s, f.x, f.y, a + (n === 1 ? 0 : (i / (n - 1) - 0.5) * spread), spd); }
  function ring(s, f, n, spd, off) { for (var i = 0; i < n; i++) shoot(s, f.x, f.y, (off || 0) + i / n * Math.PI * 2, spd); }

  /* ---- enemy behaviour ---- */
  function think(s, f, dt) {
    var d = s.diff, fire = d.fire;
    f.t += dt; if (f.hitFlash > 0) f.hitFlash -= dt;
    if (f.kind === 'wall') { f.y += f.vy * dt; if (f.y > H + 30) f.dead = 'gone'; return; }
    if (f.state === 'enter') {
      var sp = (f.kind === 'boss' ? 70 : 150) * d.espd, dx = f.tx - f.x, dy = f.ty - f.y, L = Math.hypot(dx, dy);
      if (f.kind === 'boss') { f.enter -= dt; f.y = Math.min(f.ty, f.y + sp * dt); if (f.enter <= 0 && f.y >= f.ty - 1) { f.state = 'fight'; s.ev.push({ t: 'phase', n: 1 }); } return; }
      if (L < sp * dt + 1) { f.x = f.tx; f.y = f.ty; f.state = 'hover'; f.t = 0; } else { f.x += dx / L * sp * dt; f.y += dy / L * sp * dt; }
      return;
    }
    if (f.kind === 'blob' || f.kind === 'split') {
      f.x = f.tx + Math.sin(f.t * 1.3 + f.phase) * 22; f.y = f.ty + Math.sin(f.t * 0.9 + f.phase) * 10;
      if (f.vx) { f.tx += f.vx * dt; f.vx *= 0.96; f.tx = Math.max(20, Math.min(W - 20, f.tx)); }
      f.fireCd -= dt * fire;
      if (f.fireCd <= 0) { f.fireCd = (f.gen ? 3.6 : 3) + s.rand() * 1.6; fan(s, f, d.id >= 4 ? 2 : 1, 0.25, 130); }
    } else if (f.kind === 'spin') {
      f.x = f.tx + Math.sin(f.t * 0.7 + f.phase) * 70; f.x = Math.max(24, Math.min(W - 24, f.x)); f.y = f.ty;
      f.rot += dt * 0.8; f.fireCd -= dt * fire;
      if (f.fireCd <= 0) { f.fireCd = 3.4 + s.rand(); ring(s, f, d.id <= 1 ? 6 : d.id >= 4 ? 10 : 8, 110, f.rot); }
    } else if (f.kind === 'dash') {
      if (f.state === 'hover') { f.x = f.tx + Math.sin(f.t * 2 + f.phase) * 10; f.wait -= dt * d.espd; if (f.wait <= 0) { f.state = 'aim'; f.aimT = 0.75; f.ax = s.player.x; f.ay = s.player.y; } }
      else if (f.state === 'aim') { f.aimT -= dt; if (f.aimT <= 0) { var a = Math.atan2(f.ay - f.y, f.ax - f.x); f.vx = Math.cos(a) * 320 * d.espd; f.vy = Math.sin(a) * 320 * d.espd; f.state = 'dash'; if (d.id >= 3) fan(s, f, 3, 0.6, 120); } }
      else if (f.state === 'dash') {
        f.x += f.vx * dt; f.y += f.vy * dt;
        if (f.y > H + 30 || f.x < -30 || f.x > W + 30 || f.y < -40) { f.x = 30 + s.rand() * (W - 60); f.y = -24; f.tx = f.x; f.ty = 80 + s.rand() * 140; f.state = 'enter'; f.wait = 1.4 + s.rand() * 1.2; }
      }
    } else if (f.kind === 'boss') bossThink(s, f, dt);
  }

  function bossThink(s, f, dt) {
    var d = s.diff, fire = d.fire, frac = f.hp / f.max;
    if (f.boss === 'storm') {
      f.x = W / 2 + Math.sin(f.t * 0.6) * 90;
      var st = frac > 0.6 ? 1 : frac > 0.25 ? 2 : 3;
      if (st !== f.stage) { f.stage = st; s.ev.push({ t: 'phase', n: st }); }
      f.spin = (f.spin || 0) + dt * (st === 3 ? 2.6 : 2);
      f.fireCd -= dt * fire;
      if (f.fireCd <= 0) { f.fireCd = st === 1 ? 0.24 : 0.2; var arms = st === 3 ? 3 : 2; for (var i = 0; i < arms; i++) shoot(s, f.x, f.y, f.spin + i * Math.PI * 2 / arms, 105); }
      f.ring -= dt * fire;
      if (f.ring <= 0) { f.ring = st === 1 ? 3.4 : 2.4; if (st === 1) fan(s, f, 5, 0.9, 130); else ring(s, f, 12, 95, f.t); }
      if (st >= 2) { f.summon -= dt; if (f.summon <= 0) { f.summon = 9; for (var k = 0; k < 2; k++) spawn(s, { kind: 'blob', tx: 60 + k * 240, ty: 240 }); } }
    } else if (f.boss === 'twins') {
      var other = byId(s, f.twin), alone = !other;
      f.x = W / 2 + f.side * (88 + Math.sin(f.t * 0.8) * 34); f.y = 150 + Math.cos(f.t * 0.8) * 40 * f.side;
      f.fireCd -= dt * fire * (alone ? 1.6 : 1);
      if (f.fireCd <= 0) {
        if (f.side < 0) { f.fireCd = 2.2; ring(s, f, 10, 100, f.t); } else { f.fireCd = 1.7; fan(s, f, 3, 0.5, 140); }
      }
    } else if (f.boss === 'cat') {
      var stg = frac > 0.66 ? 1 : frac > 0.33 ? 2 : 3;
      if (stg !== f.stage) { f.stage = stg; s.ev.push({ t: 'phase', n: stg }); if (stg === 2) makeGhost(s, f); if (stg === 3) clearGhost(s, f); }
      // in superposition the real one and its illusion stay well apart (mirrored around the centre)
      f.x = stg === 2 ? W / 2 + (80 + Math.sin(f.t * 0.5) * 30) * (f.mirror ? -1 : 1) : W / 2 + Math.sin(f.t * 0.5) * 100;
      if (f.ghost) { var g = byId(s, f.ghost); if (g) { g.x = W - f.x; g.y = f.y; } }
      if (stg === 2) {
        f.ghostT += dt;
        if (f.ghostT > 5 && f.ghost) { f.ghostT = 0; if (s.rand() < 0.5) f.mirror = !f.mirror; s.ev.push({ t: 'swap' }); } // the real one may trade places with its ghost
        if (!f.ghost && f.ghostT > 4) { f.ghostT = 0; makeGhost(s, f); }
      }
      f.fireCd -= dt * fire;
      if (f.fireCd <= 0) { f.fireCd = stg === 3 ? 1.1 : 1.5; fan(s, f, stg === 3 ? 7 : 5, 1, 135); }
      f.ring -= dt * fire;
      if (f.ring <= 0) { f.ring = stg === 1 ? 3.6 : 2.6; ring(s, f, stg === 3 ? 16 : 12, 90, f.t); }
      if (stg >= 2) {
        f.laser -= dt;
        if (f.laser <= 0) { f.laser = stg === 3 ? 4.2 : 5.5; s.lasers.push({ x: s.player.x, warn: 1.1, on: 0.55, w: 34 }); s.ev.push({ t: 'laser' }); }
      }
      if (stg === 3) { f.summon -= dt; if (f.summon <= 0) { f.summon = 8; spawn(s, { kind: 'dash', tx: 60, ty: 220 }); spawn(s, { kind: 'dash', tx: W - 60, ty: 220 }); } }
    }
  }
  function makeGhost(s, f) {
    var g = foe(s, { kind: 'ghost', x: W - f.x, y: f.y, hp: 1e9, max: 1e9, r: f.r, color: f.color, state: 'fight', of: f.id, fireCd: 2 });
    f.ghost = g.id; s.ev.push({ t: 'ghost' });
  }
  function clearGhost(s, f) { var g = byId(s, f.ghost); if (g) g.dead = 'gone'; f.ghost = 0; }
  function byId(s, id) { for (var i = 0; i < s.foes.length; i++) if (s.foes[i].id === id && !s.foes[i].dead) return s.foes[i]; return null; }

  /* ---- the player ---- */
  function target(s) {
    var p = s.player, best = null, bd = 1e9;
    s.foes.forEach(function (f) {
      if (f.dead || f.kind === 'wall' || f.kind === 'ghost' || f.y < -10 || (f.kind === 'boss' && f.state === 'enter')) return;
      var dd = (f.x - p.x) * (f.x - p.x) + (f.y - p.y) * (f.y - p.y) * 0.6;
      if (f.y < p.y + 20 && dd < bd) { bd = dd; best = f; }
    });
    return best;
  }
  function firePlayer(s, dt) {
    var p = s.player;
    p.fireCd -= dt;
    if (p.fireCd > 0) return;
    p.fireCd += s.fireGap;
    var tg = target(s), ang = -Math.PI / 2;
    if (tg) { ang = Math.atan2(tg.y - p.y, tg.x - p.x); ang = Math.max(-Math.PI / 2 - 1.05, Math.min(-Math.PI / 2 + 1.05, ang)); }
    p.aim = ang;
    var col = -1, mul = 1;
    if (tg && tg.color >= 0 && s.energy[tg.color] >= 1) { col = tg.color; mul = 1.8; s.eFrac += 0.25; if (s.eFrac >= 1) { s.eFrac -= 1; s.energy[col] -= 1; } }
    for (var k = -1; k <= 1; k += 2) {
      var ox = Math.cos(ang + Math.PI / 2) * 6 * k, oy = Math.sin(ang + Math.PI / 2) * 6 * k;
      s.pb.push({ x: p.x + ox, y: p.y + oy, vx: Math.cos(ang) * 560, vy: Math.sin(ang) * 560, r: 4, dmg: s.dmg * mul, color: col, kind: 'shot' });
    }
    p.droneCd -= s.fireGap;
    if (p.droneCd <= 0 && s.partner) {
      p.droneCd = 0.45;
      var dxp = p.x - 26, dyp = p.y + 12, a2 = tg ? Math.atan2(tg.y - dyp, tg.x - dxp) : -Math.PI / 2;
      s.pb.push({ x: dxp, y: dyp, vx: Math.cos(a2) * 480, vy: Math.sin(a2) * 480, r: 3, dmg: s.dmg * 0.6, color: -2, kind: 'drone' });
    }
  }
  function cost(s, k) { return Math.max(5, Math.round(COST[k] * s.costMul) - s.costCut); }
  function useSkill(s, k) {
    if (!COST[k] || s.gauge < cost(s, k)) return false;
    s.gauge -= cost(s, k); s.stats.skills[k]++;
    var p = s.player, sig = s.hero === 'nyang' ? 'spread' : s.hero === 'meong' ? 'shield' : s.hero === 'tabi' ? 'charge' : '';
    if (k === 'charge') {
      var big = sig === 'charge';
      s.pb.push({ x: p.x, y: p.y - 20, vx: 0, vy: -540, r: big ? 26 : 17, dmg: (big ? 24 : 14) * s.dmg, color: -3, kind: 'charge', pierce: {} });
    } else if (k === 'spread') {
      var n = sig === 'spread' ? 13 : 9, bursts = sig === 'spread' ? 3 : 2;
      for (var b = 0; b < bursts; b++) s.bursts.push({ at: s.t + b * 0.16, n: n });
    } else if (k === 'shield') {
      p.shield = sig === 'shield' ? 7 : 4;
      if (sig === 'shield' && p.hp < p.maxHp) p.hp++;
    }
    s.ev.push({ t: 'skill', k: k });
    return true;
  }
  function spreadBurst(s, n) {
    var p = s.player;
    for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.1; s.pb.push({ x: p.x, y: p.y - 8, vx: Math.cos(a) * 470, vy: Math.sin(a) * 470, r: 5, dmg: 1.6 * s.dmg, color: -4, kind: 'spread' }); }
  }

  function hurt(s, why) {
    var p = s.player;
    if (p.inv > 0) return;
    if (p.shield > 0) { s.ev.push({ t: 'block' }); p.inv = 0.4; return; }
    p.hp--; p.inv = s.invTime; s.stats.hits++;
    if (s.bossLive) { s.stats.bossHits++; s.stats.bossNoHit = false; }
    s.ev.push({ t: 'hurt', why: why });
    if (p.hp <= 0) { s.done = true; s.won = false; s.ev.push({ t: 'down' }); }
  }

  function damage(s, f, amount, shot) {
    if (f.kind === 'wall') return false;
    if (f.kind === 'ghost') {
      s.stats.ghostHits++;
      if (shot.kind === 'charge') { var o = byId(s, f.of); if (o) { o.ghost = 0; o.ghostT = 0; } f.dead = 'gone'; s.ev.push({ t: 'observe', x: f.x, y: f.y }); }
      return true;
    }
    if (f.kind === 'boss' && f.state === 'enter') return true;
    if (f.kind === 'boss') amount *= s.bossMul;
    f.hp -= amount; f.hitFlash = 0.08;
    if (f.kind === 'boss' && f.twin) { var tw = byId(s, f.twin); if (tw && tw.state !== 'enter') { tw.hp -= amount * 0.5; tw.hitFlash = 0.08; if (tw.hp <= 0) kill(s, tw); } }
    if (f.hp <= 0) kill(s, f);
    return true;
  }
  function kill(s, f) {
    if (f.dead) return;
    f.dead = 'kill';
    s.stats.kills++; s.gauge = Math.min(100, s.gauge + (f.kind === 'boss' ? 30 : 2));
    if (f.gen) s.stats.clones++;
    s.ev.push({ t: 'kill', x: f.x, y: f.y, c: f.color, big: f.kind === 'boss', kind: f.kind });
    if (f.kind === 'split' && !f.gen) {
      for (var k = -1; k <= 1; k += 2) foe(s, { kind: 'split', x: f.x + k * 8, y: f.y, tx: f.x + k * 8, ty: f.y, vx: k * 120, hp: 6 * s.diff.hp, max: 6 * s.diff.hp, r: 11, color: f.color, fireCd: 2.5 + s.rand() * 2, gen: 1, state: 'hover' });
    }
    if (f.kind === 'boss') {
      if (f.ghost) clearGhost(s, f);
      if (s.bossLive) s.bossLive = s.bossLive.filter(function (id) { return id !== f.id; });
      if (s.bossLive && !s.bossLive.length) {
        s.bossLive = null; s.eb.length = 0; s.lasers.length = 0;
        s.foes.forEach(function (o) { if (!o.dead && o.kind !== 'wall') { o.dead = 'kill'; s.ev.push({ t: 'kill', x: o.x, y: o.y, c: o.color, kind: o.kind }); } });
        s.ev.push({ t: 'bossDown', id: f.boss });
      }
    }
  }

  function hitCircle(ax, ay, ar, bx, by, br) { var dx = ax - bx, dy = ay - by, r = ar + br; return dx * dx + dy * dy < r * r; }
  function wallHits(f, x, y, r) { return y + r > f.y - f.h / 2 && y - r < f.y + f.h / 2 && !(x - r > f.gx && x + r < f.gx + f.gw); }

  /* input: { tx, ty } (where to go) or { dx, dy } (a direction, −1..1); skill: 'charge' | 'spread' | 'shield' */
  function step(s, input) {
    if (s.done) return s;
    var dt = DT, p = s.player;
    s.t += dt; s.stats.time += dt; s.waveT += dt;
    input = input || {};
    if (input.skill) useSkill(s, input.skill);
    // move
    var vx = 0, vy = 0;
    if (input.tx != null) { var dx = input.tx - p.x, dy = input.ty - p.y, L = Math.hypot(dx, dy), mv = s.speed * dt; if (L > 0.5) { var k = Math.min(1, mv / L); vx = dx * k; vy = dy * k; } }
    else if (input.dx || input.dy) { var l2 = Math.hypot(input.dx, input.dy) || 1; vx = input.dx / l2 * s.speed * dt; vy = input.dy / l2 * s.speed * dt; }
    p.x = Math.max(14, Math.min(W - 14, p.x + vx)); p.y = Math.max(H * 0.3, Math.min(H - 24, p.y + vy));
    if (p.inv > 0) p.inv -= dt;
    if (p.shield > 0) p.shield -= dt;
    // spawns
    for (var i = s.pending.length - 1; i >= 0; i--) {
      var q = s.pending[i];
      if (q.at <= s.waveT) { s.pending.splice(i, 1); spawn(s, q); }
    }
    s.bursts = s.bursts.filter(function (q) { if (q.at <= s.t) { spreadBurst(s, q.n); return false; } return true; });
    firePlayer(s, dt);
    s.foes.forEach(function (f) { if (!f.dead) think(s, f, dt); });
    // lasers
    s.lasers.forEach(function (L) {
      if (L.warn > 0) { L.warn -= dt; return; }
      L.on -= dt; if (Math.abs(p.x - L.x) < L.w / 2 + p.r) hurt(s, 'laser');
    });
    s.lasers = s.lasers.filter(function (L) { return L.warn > 0 || L.on > 0; });
    // player shots
    s.pb.forEach(function (b) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < -40 || b.x < -30 || b.x > W + 30 || b.y > H + 30) { b.dead = 1; return; }
      for (var j = 0; j < s.foes.length; j++) {
        var f = s.foes[j];
        if (f.dead || f.kind === 'wall' || !f.r) continue;
        if (b.pierce && b.pierce[f.id]) continue;
        if (hitCircle(b.x, b.y, b.r, f.x, f.y, f.r)) {
          if (damage(s, f, b.dmg, b)) { s.ev.push({ t: 'hit', x: b.x, y: b.y, c: b.color }); if (b.pierce) b.pierce[f.id] = 1; else { b.dead = 1; break; } }
        }
      }
    });
    s.pb = s.pb.filter(function (b) { return !b.dead; });
    // enemy shots and bodies
    s.eb.forEach(function (b) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < -30 || b.y > H + 30 || b.x < -30 || b.x > W + 30) { b.dead = 1; return; }
      if (hitCircle(b.x, b.y, b.r, p.x, p.y, p.r)) { b.dead = 1; hurt(s, 'shot'); }
    });
    s.eb = s.eb.filter(function (b) { return !b.dead; });
    s.foes.forEach(function (f) {
      if (f.dead) return;
      if (f.kind === 'wall') { if (wallHits(f, p.x, p.y, p.r)) hurt(s, 'wall'); return; }
      if (f.kind === 'ghost' || (f.kind === 'boss' && f.state === 'enter')) return;
      if (hitCircle(f.x, f.y, f.r * 0.8, p.x, p.y, p.r)) hurt(s, 'body');
    });
    s.foes = s.foes.filter(function (f) { return !f.dead; });
    // wave flow: next wave when the field is clear (or after a while), win when every wave is done
    var live = s.foes.filter(function (f) { return f.kind !== 'ghost'; }).length;
    var anyPending = s.pending.length > 0;
    if (!s.done && s.wave < s.waves.length && ((!live && !anyPending) || (s.waveT > 24 && !s.bossLive && !anyPending))) nextWave(s);
    if (!s.done && s.wave >= s.waves.length && !live && !anyPending) { s.done = true; s.won = true; s.ev.push({ t: 'clear' }); }
    return s;
  }

  root.QP_SHOOT = { W: W, H: H, DT: DT, COST: COST, create: create, step: step, cost: cost, useSkill: useSkill };
})(typeof globalThis !== 'undefined' ? globalThis : this);
