/* QUANTUM PET RESCUE — everything is drawn with canvas shapes (no image files except the QROOM researcher portraits).
 * Pets, paw blocks with glyphs (colour is never the only cue), particles, bosses, critters and the neon background. */
(function (root) {
  'use strict';
  var D = root.QP_DATA;
  var TAU = Math.PI * 2;
  var cache = {};

  function mk(w, h) { var c = root.document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
  function ellipse(ctx, x, y, rx, ry, fill, rot) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
  function tri(ctx, a, b, c, fill) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }

  /* ---------- glyphs (heart, drop, star, gem, leaf) ---------- */
  function glyph(ctx, kind, x, y, s, fill) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = fill; ctx.beginPath();
    if (kind === 'heart') { ctx.moveTo(0, s * 0.35); ctx.bezierCurveTo(-s * 0.9, -s * 0.2, -s * 0.45, -s * 0.85, 0, -s * 0.35); ctx.bezierCurveTo(s * 0.45, -s * 0.85, s * 0.9, -s * 0.2, 0, s * 0.35); }
    else if (kind === 'drop') { ctx.moveTo(0, -s * 0.6); ctx.bezierCurveTo(s * 0.55, 0, s * 0.45, s * 0.5, 0, s * 0.5); ctx.bezierCurveTo(-s * 0.45, s * 0.5, -s * 0.55, 0, 0, -s * 0.6); }
    else if (kind === 'star') { for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.25 : s * 0.6; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }
    else if (kind === 'gem') { ctx.moveTo(0, -s * 0.55); ctx.lineTo(s * 0.5, -s * 0.1); ctx.lineTo(0, s * 0.55); ctx.lineTo(-s * 0.5, -s * 0.1); ctx.closePath(); }
    else if (kind === 'leaf') { ctx.moveTo(-s * 0.5, s * 0.45); ctx.bezierCurveTo(-s * 0.5, -s * 0.3, s * 0.1, -s * 0.6, s * 0.55, -s * 0.55); ctx.bezierCurveTo(s * 0.5, 0, s * 0.1, s * 0.5, -s * 0.5, s * 0.45); }
    ctx.fill(); ctx.restore();
  }

  /* a paw print: big pad + four toes; the big pad carries the colour's glyph */
  function paw(ctx, x, y, s, fill, gl, glFill) {
    ellipse(ctx, x, y + s * 0.16, s * 0.3, s * 0.25, fill);
    [[-0.32, -0.16], [-0.12, -0.34], [0.12, -0.34], [0.32, -0.16]].forEach(function (p) { ellipse(ctx, x + p[0] * s, y + p[1] * s, s * 0.11, s * 0.13, fill); });
    if (gl) glyph(ctx, gl, x, y + s * 0.17, s * 0.3, glFill || 'rgba(255,255,255,.9)');
  }

  /* ---------- blocks ---------- */
  function blockBase(ctx, x, y, s, col, glow) {
    var g = ctx.createLinearGradient(x, y, x, y + s);
    g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,.04)');
    rr(ctx, x + s * 0.06, y + s * 0.06, s * 0.88, s * 0.88, s * 0.24);
    ctx.fillStyle = 'rgba(30,14,70,.72)'; ctx.fill();
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = Math.max(1.5, s * 0.05); ctx.strokeStyle = col; ctx.shadowColor = glow; ctx.shadowBlur = s * 0.22; ctx.stroke(); ctx.shadowBlur = 0;
  }
  /* sprite for a plain block of colour c at size s (cached) */
  function blockSprite(c, s) {
    var key = 'b' + c + ':' + s; if (cache[key]) return cache[key];
    var pad = Math.ceil(s * 0.25), cv = mk(s + pad * 2, s + pad * 2), ctx = cv.getContext('2d'), C = D.COLORS[c];
    ctx.translate(pad, pad);
    blockBase(ctx, 0, 0, s, C.hex, C.glow);
    ctx.shadowColor = C.glow; ctx.shadowBlur = s * 0.18;
    paw(ctx, s / 2, s / 2 + s * 0.02, s * 0.78, C.hex, C.glyph, 'rgba(255,255,255,.92)');
    ctx.shadowBlur = 0;
    cv.pad = pad; cache[key] = cv; return cv;
  }
  function drawBlock(ctx, cell, x, y, s, t, opts) {
    opts = opts || {};
    if (!cell) return;
    var C;
    if (cell.k === 'n') { var sp = blockSprite(cell.c, Math.round(s)); ctx.drawImage(sp, x - sp.pad, y - sp.pad); }
    else if (cell.k === 'sup') {
      var A = D.COLORS[cell.c], B = D.COLORS[cell.c2], ph = (Math.sin(t * 3) + 1) / 2;
      blockBase(ctx, x, y, s, ph > 0.5 ? A.hex : B.hex, '#FFFFFF');
      ctx.save(); rr(ctx, x + s * 0.1, y + s * 0.1, s * 0.8, s * 0.8, s * 0.2); ctx.clip();
      ctx.globalAlpha = 0.85;
      paw(ctx, x + s * 0.5 - s * 0.08, y + s * 0.5, s * 0.62, A.hex, A.glyph);
      ctx.globalAlpha = 0.55 + ph * 0.3;
      paw(ctx, x + s * 0.5 + s * 0.08, y + s * 0.54, s * 0.62, B.hex, B.glyph);
      ctx.restore(); ctx.globalAlpha = 1;
      // double ring = superposition
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
      rr(ctx, x + s * 0.02, y + s * 0.02, s * 0.96, s * 0.96, s * 0.27); ctx.stroke(); ctx.setLineDash([]);
    } else if (cell.k === 'obs') {
      var hue = (t * 80) % 360;
      blockBase(ctx, x, y, s, 'hsl(' + hue + ',90%,72%)', '#E9DCFF');
      cube(ctx, x + s / 2, y + s / 2, s * 0.3, 'rgba(215,190,255,.9)');
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(s * 0.36) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', x + s / 2, y + s / 2 + s * 0.02);
    } else if (cell.k === 'core') {
      var pulse = 1 + Math.sin(t * 4) * 0.06;
      ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.scale(pulse, pulse);
      ctx.shadowColor = '#fff'; ctx.shadowBlur = s * 0.4;
      var g = ctx.createLinearGradient(-s * 0.3, -s * 0.4, s * 0.3, s * 0.4); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.5, '#C9A8FF'); g.addColorStop(1, '#6E3BFF');
      ctx.beginPath(); ctx.moveTo(0, -s * 0.4); ctx.lineTo(s * 0.32, -s * 0.1); ctx.lineTo(s * 0.2, s * 0.38); ctx.lineTo(-s * 0.2, s * 0.38); ctx.lineTo(-s * 0.32, -s * 0.1); ctx.closePath();
      ctx.fillStyle = g; ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }
    if (cell.e) {
      // entangled: a ring badge with the pair number, pulsing together
      var bx = x + s * 0.8, by = y + s * 0.2, pr = s * 0.17, pulse2 = 0.6 + 0.4 * Math.sin(t * 5 + cell.e);
      circle(ctx, bx, by, pr + 2, 'rgba(20,8,50,.9)');
      ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,240,140,' + pulse2 + ')';
      ctx.beginPath(); ctx.ellipse(bx - pr * 0.3, by, pr * 0.55, pr * 0.38, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(bx + pr * 0.3, by, pr * 0.55, pr * 0.38, 0, 0, TAU); ctx.stroke();
    }
    if (opts.sel) { ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; rr(ctx, x + s * 0.04, y + s * 0.04, s * 0.92, s * 0.92, s * 0.25); ctx.stroke(); ctx.shadowBlur = 0; }
    if (opts.dim) { rr(ctx, x + s * 0.06, y + s * 0.06, s * 0.88, s * 0.88, s * 0.24); ctx.fillStyle = 'rgba(10,4,30,.55)'; ctx.fill(); }
  }
  function cube(ctx, x, y, r, stroke) {
    ctx.save(); ctx.strokeStyle = stroke; ctx.lineWidth = 1.6;
    var a = [[0, -r], [r * 0.87, -r * 0.5], [r * 0.87, r * 0.5], [0, r], [-r * 0.87, r * 0.5], [-r * 0.87, -r * 0.5]];
    ctx.beginPath(); a.forEach(function (p, i) { if (i) ctx.lineTo(x + p[0], y + p[1]); else ctx.moveTo(x + p[0], y + p[1]); }); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + a[1][0], y + a[1][1]); ctx.moveTo(x, y); ctx.lineTo(x + a[3][0], y + a[3][1]); ctx.moveTo(x, y); ctx.lineTo(x + a[5][0], y + a[5][1]); ctx.stroke();
    ctx.restore();
  }

  /* ---------- pets ---------- */
  var LOOK = {
    nyang: { fur: '#F7A24B', dark: '#D9792A', inner: '#FFC2C8', muzzle: '#FFF3E4', eye: 'happy', ears: 'cat', stripes: true, gear: 'goggles' },
    meong: { fur: '#FFF8F0', dark: '#E8DCCF', inner: '#F6D6D6', muzzle: '#FFFFFF', eye: 'round', ears: 'fluff', fluffy: true, gear: 'goggles' },
    tabi: { fur: '#9BA4AE', dark: '#5F6770', inner: '#E6B9C2', muzzle: '#E9ECEF', eye: 'green', ears: 'cat', stripes: true, gear: 'headset' },
    coco: { fur: '#EE974B', dark: '#C46E28', inner: '#FFE2C2', muzzle: '#FFFFFF', eye: 'happy', ears: 'corgi', corgi: true, gear: 'goggles', scarf: true }
  };
  /* draw a pet's head (and a little harness body if body=true) centred at x,y with head radius r */
  function pet(ctx, id, x, y, r, o) {
    o = o || {};
    var L = LOOK[id]; if (!L) return;
    ctx.save(); ctx.translate(x, y);
    if (o.body) {
      ellipse(ctx, 0, r * 1.05, r * 0.72, r * 0.6, L.fur);
      ctx.fillStyle = '#26305A'; rr(ctx, -r * 0.62, r * 0.78, r * 1.24, r * 0.26, r * 0.12); ctx.fill();
      circle(ctx, 0, r * 0.92, r * 0.2, '#1B2A55'); ctx.shadowColor = '#5FE7FF'; ctx.shadowBlur = r * 0.4; paw(ctx, 0, r * 0.92, r * 0.28, '#7FEFFF'); ctx.shadowBlur = 0;
      if (L.scarf) { ctx.fillStyle = '#E5484D'; rr(ctx, -r * 0.7, r * 0.55, r * 1.4, r * 0.24, r * 0.12); ctx.fill(); tri(ctx, [r * 0.3, r * 0.7], [r * 0.75, r * 1.25], [r * 0.5, r * 0.65], '#C93338'); }
    }
    // ears
    if (L.ears === 'cat') {
      tri(ctx, [-r * 0.85, -r * 0.2], [-r * 0.62, -r * 1.05], [-r * 0.15, -r * 0.62], L.fur);
      tri(ctx, [r * 0.85, -r * 0.2], [r * 0.62, -r * 1.05], [r * 0.15, -r * 0.62], L.fur);
      tri(ctx, [-r * 0.7, -r * 0.35], [-r * 0.6, -r * 0.85], [-r * 0.3, -r * 0.6], L.inner);
      tri(ctx, [r * 0.7, -r * 0.35], [r * 0.6, -r * 0.85], [r * 0.3, -r * 0.6], L.inner);
    } else if (L.ears === 'corgi') {
      tri(ctx, [-r * 0.9, -r * 0.1], [-r * 0.75, -r * 1.2], [-r * 0.1, -r * 0.62], L.fur);
      tri(ctx, [r * 0.9, -r * 0.1], [r * 0.75, -r * 1.2], [r * 0.1, -r * 0.62], L.fur);
      tri(ctx, [-r * 0.72, -r * 0.3], [-r * 0.68, -r * 0.98], [-r * 0.3, -r * 0.6], L.inner);
      tri(ctx, [r * 0.72, -r * 0.3], [r * 0.68, -r * 0.98], [r * 0.3, -r * 0.6], L.inner);
    } else if (L.ears === 'fluff') {
      [[-0.95, 0.1], [-0.88, 0.45], [0.95, 0.1], [0.88, 0.45]].forEach(function (p) { circle(ctx, p[0] * r, p[1] * r, r * 0.34, L.dark); });
    }
    // head
    if (L.fluffy) {
      for (var i = 0; i < 12; i++) { var a = i / 12 * TAU; circle(ctx, Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.74, r * 0.32, L.fur); }
      ellipse(ctx, 0, 0, r * 0.92, r * 0.84, L.fur);
      for (i = 0; i < 6; i++) { var b = i / 6 * TAU; circle(ctx, Math.cos(b) * r * 0.45 + r * 0.05, Math.sin(b) * r * 0.3 - r * 0.62, r * 0.26, L.fur); }
    } else {
      ellipse(ctx, 0, 0, r, r * 0.88, L.fur);
      if (L.corgi) { ctx.save(); ellipse(ctx, 0, 0, r, r * 0.88); ctx.clip(); ellipse(ctx, 0, r * 0.62, r * 0.78, r * 0.62, L.muzzle); tri(ctx, [-r * 0.12, -r * 0.9], [r * 0.12, -r * 0.9], [0, r * 0.1], L.muzzle); ctx.restore(); }
    }
    if (L.stripes) {
      ctx.strokeStyle = L.dark; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round';
      [[-0.22, -0.78, -0.18, -0.55], [0, -0.85, 0, -0.58], [0.22, -0.78, 0.18, -0.55]].forEach(function (s) { ctx.beginPath(); ctx.moveTo(s[0] * r, s[1] * r); ctx.lineTo(s[2] * r, s[3] * r); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(-r * 0.98, -r * 0.05); ctx.lineTo(-r * 0.72, 0); ctx.moveTo(r * 0.98, -r * 0.05); ctx.lineTo(r * 0.72, 0); ctx.stroke();
    }
    if (!L.corgi) ellipse(ctx, 0, r * 0.38, r * 0.42, r * 0.3, L.muzzle);
    // eyes
    var mood = o.mood || 'happy', ey = r * 0.02, ex = r * 0.38;
    ctx.lineCap = 'round';
    if (mood === 'hurt') {
      ctx.strokeStyle = '#2A1B3D'; ctx.lineWidth = r * 0.1;
      [-1, 1].forEach(function (k) { ctx.beginPath(); ctx.moveTo(k * ex - r * 0.12, ey - r * 0.1); ctx.lineTo(k * ex + r * 0.12, ey + r * 0.1); ctx.moveTo(k * ex + r * 0.12, ey - r * 0.1); ctx.lineTo(k * ex - r * 0.12, ey + r * 0.1); ctx.stroke(); });
    } else if (L.eye === 'green') {
      [-1, 1].forEach(function (k) {
        ellipse(ctx, k * ex, ey, r * 0.2, r * 0.17, '#B8F28C', k * 0.15);
        ellipse(ctx, k * ex, ey, r * 0.06, r * 0.15, '#1B2410');
        circle(ctx, k * ex + r * 0.06, ey - r * 0.06, r * 0.04, '#fff');
      });
      ctx.strokeStyle = '#3A4048'; ctx.lineWidth = r * 0.06;
      [-1, 1].forEach(function (k) { ctx.beginPath(); ctx.moveTo(k * (ex + r * 0.2), ey - r * 0.22); ctx.lineTo(k * (ex - r * 0.16), ey - r * 0.16); ctx.stroke(); });
    } else if (L.eye === 'round' || mood === 'focus') {
      [-1, 1].forEach(function (k) { circle(ctx, k * ex, ey, r * 0.15, '#1E1530'); circle(ctx, k * ex + r * 0.05, ey - r * 0.06, r * 0.05, '#fff'); });
    } else {
      ctx.strokeStyle = '#3A2414'; ctx.lineWidth = r * 0.1;
      [-1, 1].forEach(function (k) { ctx.beginPath(); ctx.arc(k * ex, ey + r * 0.06, r * 0.15, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); });
    }
    // blush, nose, mouth
    ctx.globalAlpha = 0.45; ellipse(ctx, -r * 0.62, r * 0.3, r * 0.14, r * 0.08, '#FF8FA8'); ellipse(ctx, r * 0.62, r * 0.3, r * 0.14, r * 0.08, '#FF8FA8'); ctx.globalAlpha = 1;
    ellipse(ctx, 0, r * 0.26, r * 0.09, r * 0.065, id === 'meong' ? '#1E1530' : '#6B3A3A');
    if (id === 'tabi' && mood !== 'hurt') { ctx.strokeStyle = '#4A3A3A'; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.moveTo(-r * 0.12, r * 0.42); ctx.quadraticCurveTo(0, r * 0.48, r * 0.12, r * 0.42); ctx.stroke(); }
    else {
      ctx.beginPath(); ctx.moveTo(-r * 0.18, r * 0.36); ctx.quadraticCurveTo(0, r * 0.72, r * 0.18, r * 0.36); ctx.closePath(); ctx.fillStyle = '#7A2E3E'; ctx.fill();
      ellipse(ctx, 0, r * 0.53, r * 0.1, r * 0.07, '#FF7F96');
    }
    // whiskers
    if (id !== 'meong') { ctx.strokeStyle = 'rgba(60,40,40,.35)'; ctx.lineWidth = 1; [-1, 1].forEach(function (k) { for (var w = 0; w < 2; w++) { ctx.beginPath(); ctx.moveTo(k * r * 0.45, r * (0.36 + w * 0.08)); ctx.lineTo(k * r * 0.95, r * (0.3 + w * 0.14)); ctx.stroke(); } }); }
    // gear
    if (L.gear === 'goggles') {
      ctx.fillStyle = '#2B2F55'; rr(ctx, -r * 0.92, -r * 0.62, r * 1.84, r * 0.2, r * 0.1); ctx.fill();
      [-1, 1].forEach(function (k) {
        circle(ctx, k * r * 0.33, -r * 0.62, r * 0.26, '#3A3F70');
        var gg = ctx.createRadialGradient(k * r * 0.3, -r * 0.68, 1, k * r * 0.33, -r * 0.62, r * 0.2); gg.addColorStop(0, '#E8FFFF'); gg.addColorStop(1, '#2FB8E8');
        circle(ctx, k * r * 0.33, -r * 0.62, r * 0.19, gg);
      });
    } else if (L.gear === 'headset') {
      ctx.strokeStyle = '#2B2F55'; ctx.lineWidth = r * 0.14; ctx.beginPath(); ctx.arc(0, -r * 0.05, r * 0.98, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      circle(ctx, -r * 0.95, -r * 0.05, r * 0.24, '#2B2F55'); circle(ctx, r * 0.95, -r * 0.05, r * 0.24, '#2B2F55');
      ctx.shadowColor = '#5FE7FF'; ctx.shadowBlur = r * 0.4; circle(ctx, -r * 0.95, -r * 0.05, r * 0.12, '#5FE7FF'); circle(ctx, r * 0.95, -r * 0.05, r * 0.12, '#5FE7FF'); ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
  function petImage(id, size, o) {
    var key = 'p' + id + size + JSON.stringify(o || {}); if (cache[key]) return cache[key];
    var cv = mk(size, size), ctx = cv.getContext('2d');
    pet(ctx, id, size / 2, size * (o && o.body ? 0.4 : 0.52), size * (o && o.body ? 0.3 : 0.36), o);
    cache[key] = cv; return cv;
  }
  function petURL(id, size, o) { var k = 'u' + id + size + JSON.stringify(o || {}); if (!cache[k]) cache[k] = petImage(id, size, o).toDataURL(); return cache[k]; }

  /* ---------- critters ---------- */
  var CR = {
    mong: 'round', bbo: 'beak', som: 'long', dot: 'point', ppu: 'pig', nuri: 'spiky', kong: 'shell', mallang: 'jelly', peng: 'beak', ggul: 'bee',
    ruru: 'point', bam: 'round', chu: 'round', dal: 'beak', bori: 'long2', mumu: 'horn', pyo: 'frog', sol: 'tuft', ddu: 'koala', star: 'point'
  };
  function critter(ctx, c, x, y, r) {
    var k = CR[c.id] || 'round', col = c.color, dark = 'rgba(40,20,50,.85)';
    ctx.save(); ctx.translate(x, y);
    if (k === 'long' || k === 'long2') { ellipse(ctx, -r * 0.35, -r * 1.0, r * 0.18, r * (k === 'long' ? 0.55 : 0.35), col, -0.15); ellipse(ctx, r * 0.35, -r * 1.0, r * 0.18, r * (k === 'long' ? 0.55 : 0.35), col, 0.15); }
    if (k === 'round' || k === 'koala') { circle(ctx, -r * 0.7, -r * 0.6, r * (k === 'koala' ? 0.38 : 0.26), col); circle(ctx, r * 0.7, -r * 0.6, r * (k === 'koala' ? 0.38 : 0.26), col); }
    if (k === 'point' || k === 'pig') { tri(ctx, [-r * 0.8, -r * 0.3], [-r * 0.55, -r * 1.05], [-r * 0.15, -r * 0.7], col); tri(ctx, [r * 0.8, -r * 0.3], [r * 0.55, -r * 1.05], [r * 0.15, -r * 0.7], col); }
    if (k === 'spiky') for (var i = 0; i < 9; i++) { var a = Math.PI + i / 8 * Math.PI; tri(ctx, [Math.cos(a - 0.2) * r * 0.9, Math.sin(a - 0.2) * r * 0.9], [Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35], [Math.cos(a + 0.2) * r * 0.9, Math.sin(a + 0.2) * r * 0.9], '#8A6A52'); }
    if (k === 'horn') { tri(ctx, [-r * 0.6, -r * 0.6], [-r * 0.75, -r * 1.1], [-r * 0.35, -r * 0.75], '#F3D9A0'); tri(ctx, [r * 0.6, -r * 0.6], [r * 0.75, -r * 1.1], [r * 0.35, -r * 0.75], '#F3D9A0'); }
    if (k === 'tuft') { tri(ctx, [-r * 0.75, -r * 0.4], [-r * 0.7, -r * 1.05], [-r * 0.3, -r * 0.75], col); tri(ctx, [r * 0.75, -r * 0.4], [r * 0.7, -r * 1.05], [r * 0.3, -r * 0.75], col); }
    if (k === 'shell') { ellipse(ctx, 0, r * 0.15, r * 1.05, r * 0.75, '#4E9A5A'); ctx.strokeStyle = '#356E3E'; ctx.lineWidth = 2; for (i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(i * r * 0.45, r * 0.15, r * 0.3, 0, TAU); ctx.stroke(); } }
    if (k === 'jelly') { ctx.globalAlpha = 0.75; for (i = -2; i <= 2; i++) { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(i * r * 0.3, r * 0.4); ctx.quadraticCurveTo(i * r * 0.3 + r * 0.2, r * 0.9, i * r * 0.3, r * 1.3); ctx.stroke(); } ctx.globalAlpha = 1; }
    if (k === 'bee') { ellipse(ctx, -r * 0.6, -r * 0.8, r * 0.35, r * 0.22, 'rgba(220,245,255,.85)', -0.5); ellipse(ctx, r * 0.6, -r * 0.8, r * 0.35, r * 0.22, 'rgba(220,245,255,.85)', 0.5); }
    ellipse(ctx, 0, 0, r, r * (k === 'jelly' ? 0.75 : 0.9), col);
    if (k === 'bee') { ctx.save(); ellipse(ctx, 0, 0, r, r * 0.9); ctx.clip(); ctx.fillStyle = '#3B2A14'; ctx.fillRect(-r, -r * 0.05, r * 2, r * 0.22); ctx.fillRect(-r, r * 0.42, r * 2, r * 0.2); ctx.restore(); }
    if (k === 'ruru' || c.id === 'ruru') { ellipse(ctx, -r * 0.4, r * 0.1, r * 0.25, r * 0.2, '#fff'); ellipse(ctx, r * 0.4, r * 0.1, r * 0.25, r * 0.2, '#fff'); }
    if (c.id === 'peng') ellipse(ctx, 0, r * 0.25, r * 0.6, r * 0.55, '#FFFFFF');
    if (c.id === 'star') { ctx.shadowColor = '#E7D9FF'; ctx.shadowBlur = r * 0.6; glyph(ctx, 'star', 0, -r * 0.55, r * 0.5, '#FFFFFF'); ctx.shadowBlur = 0; }
    // face
    var eyeY = k === 'frog' ? -r * 0.55 : -r * 0.05;
    if (k === 'frog') { circle(ctx, -r * 0.42, eyeY, r * 0.3, col); circle(ctx, r * 0.42, eyeY, r * 0.3, col); }
    circle(ctx, -r * 0.38, eyeY, r * 0.12, dark); circle(ctx, r * 0.38, eyeY, r * 0.12, dark);
    circle(ctx, -r * 0.34, eyeY - r * 0.05, r * 0.04, '#fff'); circle(ctx, r * 0.42, eyeY - r * 0.05, r * 0.04, '#fff');
    if (k === 'beak' || k === 'tuft') tri(ctx, [-r * 0.16, r * 0.18], [r * 0.16, r * 0.18], [0, r * 0.42], '#FF9F2E');
    else if (k === 'pig') ellipse(ctx, 0, r * 0.3, r * 0.26, r * 0.18, '#FF8FB0');
    else if (k === 'koala') ellipse(ctx, 0, r * 0.2, r * 0.16, r * 0.22, '#3B3B48');
    else { ctx.strokeStyle = dark; ctx.lineWidth = Math.max(1, r * 0.07); ctx.beginPath(); ctx.arc(-r * 0.09, r * 0.25, r * 0.09, 0, Math.PI); ctx.arc(r * 0.09, r * 0.25, r * 0.09, 0, Math.PI); ctx.stroke(); }
    ctx.globalAlpha = 0.4; ellipse(ctx, -r * 0.62, r * 0.22, r * 0.14, r * 0.08, '#FF6F91'); ellipse(ctx, r * 0.62, r * 0.22, r * 0.14, r * 0.08, '#FF6F91'); ctx.globalAlpha = 1;
    ctx.restore();
  }
  function critterURL(c, size, locked) {
    var k = 'c' + c.id + size + (locked ? 'L' : ''); if (cache[k]) return cache[k];
    var cv = mk(size, size), ctx = cv.getContext('2d');
    critter(ctx, c, size / 2, size * 0.56, size * 0.3);
    if (locked) { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = '#2A1E4A'; ctx.fillRect(0, 0, size, size); }
    cache[k] = cv.toDataURL(); return cache[k];
  }

  /* ---------- enemies ---------- */
  function enemy(ctx, f, t) {
    var C = f.color >= 0 ? D.COLORS[f.color] : null, col = C ? C.hex : '#fff', r = f.r, flash = f.hitFlash > 0;
    ctx.save(); ctx.translate(f.x, f.y);
    if (f.kind === 'spin') ctx.rotate(t * 1.5);
    // body: dark wobbling particle with a coloured rim
    ctx.shadowColor = col; ctx.shadowBlur = r * 0.8;
    ctx.beginPath();
    var n = f.kind === 'spin' ? 8 : 12;
    for (var i = 0; i <= n * 2; i++) {
      var a = i / (n * 2) * TAU, rad = r * (f.kind === 'spin' ? (i % 2 ? 0.72 : 1.08) : 1 + Math.sin(a * 3 + t * 4 + f.phase) * 0.06);
      if (f.kind === 'dash') rad = r * (Math.abs(Math.cos(a / 2)) * 0.4 + 0.75);
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = flash ? '#FFFFFF' : '#1E0B3D'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = col; ctx.stroke(); ctx.shadowBlur = 0;
    if (f.kind === 'spin') ctx.rotate(-t * 1.5);
    if (f.kind === 'split' && !f.gen) { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(0, -r * 0.9); ctx.lineTo(0, r * 0.9); ctx.stroke(); ctx.setLineDash([]); }
    // angry glowing eyes in the attribute colour, plus the glyph
    var ex = r * 0.36, ey = -r * 0.12;
    ctx.fillStyle = col;
    [-1, 1].forEach(function (k) { ctx.beginPath(); ctx.moveTo(k * ex - r * 0.16, ey - r * 0.12 * (k > 0 ? 1 : 0.2)); ctx.lineTo(k * ex + r * 0.16, ey - r * 0.12 * (k > 0 ? 0.2 : 1)); ctx.lineTo(k * ex + r * 0.12 * k, ey + r * 0.14); ctx.lineTo(k * ex - r * 0.12 * k, ey + r * 0.14); ctx.closePath(); ctx.fill(); });
    if (C && r >= 12) glyph(ctx, C.glyph, 0, r * 0.42, r * 0.32, col);
    if (f.kind === 'dash' && f.state === 'aim') { ctx.strokeStyle = 'rgba(255,80,120,.8)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo((f.ax - f.x) * 3, (f.ay - f.y) * 3); ctx.stroke(); ctx.setLineDash([]); }
    // health ring for sturdier ones
    if (f.max > 12 && f.hp < f.max) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r + 5, -Math.PI / 2, -Math.PI / 2 + TAU * f.hp / f.max); ctx.stroke(); }
    ctx.restore();
  }
  function wall(ctx, f, W, t) {
    var y = f.y - f.h / 2;
    ctx.save(); ctx.shadowColor = '#FF4FD8'; ctx.shadowBlur = 14;
    var g = ctx.createLinearGradient(0, y, 0, y + f.h); g.addColorStop(0, '#FF7BE5'); g.addColorStop(1, '#7B2BFF');
    ctx.fillStyle = g;
    rr(ctx, -4, y, f.gx + 4, f.h, 6); ctx.fill();
    rr(ctx, f.gx + f.gw, y, W - f.gx - f.gw + 4, f.h, 6); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.5)';
    for (var x = (t * 60) % 24 - 24; x < W; x += 24) { if (x > f.gx - 10 && x < f.gx + f.gw) continue; ctx.fillRect(x, y + 4, 10, 3); }
    ctx.restore();
  }
  function boss(ctx, f, t, ghost) {
    var C = D.COLORS[f.color], r = f.r, flash = f.hitFlash > 0, sil = f.state === 'enter';
    ctx.save(); ctx.translate(f.x, f.y);
    if (ghost) ctx.globalAlpha = 0.38 + Math.sin(t * 6) * 0.08;
    ctx.shadowColor = sil ? '#000' : C.hex; ctx.shadowBlur = r * 0.7;
    var body = sil ? '#05010F' : flash ? '#FFFFFF' : '#170733';
    if (f.boss === 'cat') {
      tri(ctx, [-r * 0.95, -r * 0.2], [-r * 0.7, -r * 1.25], [-r * 0.1, -r * 0.72], body);
      tri(ctx, [r * 0.95, -r * 0.2], [r * 0.7, -r * 1.25], [r * 0.1, -r * 0.72], body);
      ellipse(ctx, 0, 0, r * 1.05, r * 0.9, body);
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(r * 0.9, r * 0.5); ctx.quadraticCurveTo(r * 1.6, r * 0.2 + Math.sin(t * 2) * 10, r * 1.4, -r * 0.6); ctx.stroke();
    } else if (f.boss === 'storm') {
      for (var i = 0; i < 3; i++) { ctx.save(); ctx.rotate(t * (1 + i * 0.4) * (i % 2 ? -1 : 1)); ctx.strokeStyle = C.hex; ctx.globalAlpha *= 0.5; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, r * (1.15 + i * 0.18), r * (0.5 + i * 0.1), i, 0, TAU); ctx.stroke(); ctx.restore(); }
      circle(ctx, 0, 0, r, body);
    } else {
      circle(ctx, 0, 0, r, body);
      ctx.strokeStyle = C.hex; ctx.lineWidth = 2; for (i = 0; i < 6; i++) { var a = t * 2 + i; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2, r * 0.9, a, a + 0.6); ctx.stroke(); }
    }
    ctx.shadowBlur = 0;
    if (!sil || Math.sin(t * 10) > 0) {
      var ec = sil ? '#FF3B6B' : C.hex;
      ctx.shadowColor = ec; ctx.shadowBlur = 16; ctx.fillStyle = ec;
      [-1, 1].forEach(function (k) { ctx.beginPath(); ctx.ellipse(k * r * 0.36, -r * 0.08, r * 0.2, r * 0.13, k * 0.35, 0, TAU); ctx.fill(); });
      ctx.shadowBlur = 0;
      if (!sil) { ctx.fillStyle = '#fff'; [-1, 1].forEach(function (k) { circle(ctx, k * r * 0.32, -r * 0.12, r * 0.05, '#fff'); }); }
    }
    if (!sil && f.boss === 'cat') { ctx.strokeStyle = C.hex; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 0.25, r * 0.35); ctx.lineTo(-r * 0.1, r * 0.45); ctx.lineTo(0, r * 0.35); ctx.lineTo(r * 0.1, r * 0.45); ctx.lineTo(r * 0.25, r * 0.35); ctx.stroke(); }
    if (ghost) { ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(r * 0.7) + 'px system-ui'; ctx.textAlign = 'center'; ctx.fillText('?', 0, r * 0.25); }
    ctx.restore();
  }

  /* ---------- background ---------- */
  var stars = null;
  function background(ctx, w, h, hue, t, speed, rm) {
    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'hsl(' + hue + ',62%,16%)'); g.addColorStop(0.55, 'hsl(' + ((hue + 20) % 360) + ',55%,24%)'); g.addColorStop(1, 'hsl(' + ((hue + 40) % 360) + ',60%,30%)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    if (!stars) { stars = []; var s = 99; for (var i = 0; i < 90; i++) { s = (s * 16807) % 2147483647; var a = s / 2147483647; s = (s * 16807) % 2147483647; var b = s / 2147483647; s = (s * 16807) % 2147483647; stars.push([a, b, s / 2147483647]); } }
    var mv = rm ? 0 : t * (speed || 12);
    stars.forEach(function (p, i) {
      var x = p[0] * w, y = (p[1] * h + mv * (0.3 + p[2])) % h, tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.5 + p[2]) + i));
      ctx.globalAlpha = tw * 0.8; ctx.fillStyle = i % 7 ? '#fff' : '#C9B3FF'; ctx.fillRect(x, y, 1.6 + p[2], 1.6 + p[2]);
    });
    ctx.globalAlpha = 1;
    for (var k = 0; k < 6; k++) {
      var cx = ((k * 0.19 + 0.08) % 1) * w, cy = ((k * 0.37 + 0.1) % 1) * h + (rm ? 0 : Math.sin(t * 0.4 + k) * 12), rr2 = 10 + (k % 3) * 8;
      ctx.globalAlpha = 0.18; cube(ctx, cx, (cy + mv * 0.15 * (k % 2 + 1)) % (h + 40) - 20, rr2, 'hsl(' + ((hue + k * 30) % 360) + ',90%,80%)');
    }
    ctx.globalAlpha = 1;
  }

  root.QP_ART = { rr: rr, circle: circle, ellipse: ellipse, glyph: glyph, paw: paw, drawBlock: drawBlock, blockSprite: blockSprite, cube: cube, pet: pet, petImage: petImage, petURL: petURL, critter: critter, critterURL: critterURL, enemy: enemy, wall: wall, boss: boss, background: background, clear: function () { cache = {}; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
