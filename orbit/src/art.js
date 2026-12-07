/* NEXI'S MARBLE ORBIT — every picture is drawn here (no image files).
 * Canvas: the lab backdrop (grid, rulers), terrain, the 10 devices, marble, trails, stars, the exit.
 * SVG: Nexi the white rabbit, device icons for the palette, UI glyphs.
 * Devices differ by shape and icon first; colour only helps (spec A4.3). */
(function (root) {
  'use strict';
  var D = root.ORB_DATA, S = root.ORB_SIM;
  var PAL = { bg: '#090E1B', panel: '#121B2D', trail: '#8AF4D9', grav: '#FFD18E', portal: '#BCA7FF', ink: '#E8F0FF', dim: '#5B6B8C', rock: '#26324D', rockHi: '#3B4C73', star: '#FFE08A', off: '#FF9BA8' };
  var TAU = Math.PI * 2, RAD = Math.PI / 12;

  /* ---------- canvas ---------- */
  function backdrop(ctx, zone, opts) {
    opts = opts || {};
    var z = D.ZONES[(zone || 1) - 1] || D.ZONES[0];
    ctx.fillStyle = PAL.bg; ctx.fillRect(0, 0, S.W, S.H);
    var g = ctx.createRadialGradient(S.W * 0.7, S.H * 0.25, 60, S.W * 0.7, S.H * 0.25, S.W * 0.8);
    g.addColorStop(0, hexA(z.color, 0.10)); g.addColorStop(1, hexA(z.color, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, S.W, S.H);
    if (opts.grid !== false) {
      ctx.lineWidth = 1;
      for (var x = 0; x <= S.W; x += 40) { ctx.strokeStyle = x % 200 ? 'rgba(138,244,217,0.035)' : 'rgba(138,244,217,0.07)'; ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, S.H); ctx.stroke(); }
      for (var y = 0; y <= S.H; y += 40) { ctx.strokeStyle = y % 200 ? 'rgba(138,244,217,0.035)' : 'rgba(138,244,217,0.07)'; ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(S.W, y + 0.5); ctx.stroke(); }
    }
    // rulers along the top and left edge
    ctx.strokeStyle = 'rgba(232,240,255,0.18)'; ctx.lineWidth = 2;
    for (x = 0; x <= S.W; x += 20) { var l = x % 100 ? 6 : 14; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, l); ctx.stroke(); }
    for (y = 0; y <= S.H; y += 20) { l = y % 100 ? 6 : 14; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(l, y); ctx.stroke(); }
    // a few lab props by zone, very faint
    ctx.save(); ctx.globalAlpha = 0.035; ctx.strokeStyle = z.color; ctx.lineWidth = 2;
    var seed = (zone || 1) * 7;
    for (var i = 0; i < 5; i++) {
      var cx = 200 + ((seed * (i + 3) * 397) % 1500), cy = 160 + ((seed * (i + 5) * 211) % 760);
      ctx.beginPath(); ctx.arc(cx, cy, 30 + (i * 23 % 60), 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }

  function terrain(ctx, list) {
    (list || []).forEach(function (t) {
      var th = t[4] || 16;
      ctx.lineCap = 'round';
      ctx.strokeStyle = PAL.rock; ctx.lineWidth = th;
      ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(t[2], t[3]); ctx.stroke();
      ctx.strokeStyle = PAL.rockHi; ctx.lineWidth = Math.max(2, th * 0.25);
      ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(t[2], t[3]); ctx.stroke();
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r); ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r); ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r); ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
  }

  /* one device. it: { d, x, y, r, p, fixed }. o: { sel, ghost, bad, dark (unpaired portal), t (seconds, for motion) } */
  function device(ctx, it, o) {
    o = o || {};
    var d = D.DEV[it.d]; if (!d) return;
    var r = d.rot ? S.rot24(it.r) : 0, t = o.t || 0;
    ctx.save();
    ctx.translate(it.x, it.y);
    if (o.ghost) ctx.globalAlpha = 0.55;
    var col = o.bad ? '#FF8A8A' : d.color;
    if (d.kind === 'bar') {
      ctx.rotate(r * RAD);
      var w = d.len, h = d.th;
      ctx.fillStyle = it.fixed ? '#2F3B58' : '#1A2338'; roundRect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.5;
      if (d.id === 'D_RAMP') { for (var k = -w / 2 + 14; k < w / 2 - 6; k += 14) { ctx.beginPath(); ctx.moveTo(k, h / 2 - 4); ctx.lineTo(k + 8, -h / 2 + 4); ctx.stroke(); } }
      else if (d.id === 'D_PLATFORM') { ctx.beginPath(); ctx.arc(-w / 2 + 14, 0, 3, 0, TAU); ctx.arc(w / 2 - 14, 0, 3, 0, TAU); ctx.fill(); ctx.fillRect(-w / 2 + 22, -1.5, w - 44, 3); }
      else if (d.id === 'D_MIRROR') { ctx.strokeStyle = '#FFFFFF'; ctx.globalAlpha *= 0.9; ctx.beginPath(); ctx.moveTo(-w / 2 + 8, -2); ctx.lineTo(w / 2 - 8, -2); ctx.stroke(); ctx.globalAlpha = o.ghost ? 0.55 : 1; arrowH(ctx, 0, -h / 2 - 9, 14, col); }
      else if (d.id === 'D_GRAV_FLIP') { arrowV(ctx, -18, 0, 6, col); arrowV(ctx, 18, 0, -6, col); ctx.fillRect(-4, -1.5, 8, 3); }
      else if (d.id === 'D_SPRING') {
        ctx.beginPath(); ctx.moveTo(-w / 2 + 6, 0);
        for (var z = 0; z < 6; z++) ctx.lineTo(-w / 2 + 10 + z * 8, z % 2 ? 6 : -6);
        ctx.lineTo(w / 2 - 6, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -h / 2 - 4); ctx.lineTo(-7, -h / 2 - 12); ctx.moveTo(0, -h / 2 - 4); ctx.lineTo(7, -h / 2 - 12); ctx.stroke();
      }
    } else if (d.kind === 'field') {
      var wp = D.wellParam(it.p);
      ctx.setLineDash([10, 10]); ctx.strokeStyle = hexA(col, 0.45); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, d.radius, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      for (var q = 0; q <= wp.level; q++) { ctx.strokeStyle = hexA(col, 0.9 - q * 0.2); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 16 + q * 14 + (o.t ? (t * 20 % 14) * (wp.repel ? 1 : -1) * 0.3 : 0), 0, TAU); ctx.stroke(); }
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
      for (var a = 0; a < 4; a++) {
        ctx.save(); ctx.rotate(a * Math.PI / 2 + Math.PI / 4); ctx.strokeStyle = col; ctx.lineWidth = 3;
        var r0 = 78, r1 = 104;
        ctx.beginPath(); ctx.moveTo(r0, 0); ctx.lineTo(r1, 0);
        if (wp.repel) { ctx.moveTo(r1, 0); ctx.lineTo(r1 - 9, -7); ctx.moveTo(r1, 0); ctx.lineTo(r1 - 9, 7); }
        else { ctx.moveTo(r0, 0); ctx.lineTo(r0 + 9, -7); ctx.moveTo(r0, 0); ctx.lineTo(r0 + 9, 7); }
        ctx.stroke(); ctx.restore();
      }
    } else if (d.kind === 'portal') {
      var pc = o.dark ? '#6B6585' : col;
      ctx.rotate(r * RAD);
      var glow = ctx.createRadialGradient(0, 0, 4, 0, 0, d.radius + 10);
      glow.addColorStop(0, hexA(pc, o.dark ? 0.1 : 0.45)); glow.addColorStop(1, hexA(pc, 0));
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, d.radius + 10, 0, TAU); ctx.fill();
      ctx.strokeStyle = pc; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, d.radius, 0, TAU); ctx.stroke();
      ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, d.radius - 11, t * 3, t * 3 + 4.4); ctx.stroke();
      ctx.fillStyle = pc; ctx.beginPath(); ctx.moveTo(d.radius + 16, 0); ctx.lineTo(d.radius + 4, -8); ctx.lineTo(d.radius + 4, 8); ctx.closePath(); ctx.fill();
    } else if (d.kind === 'area') {
      ctx.fillStyle = hexA(col, 0.12); ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
      ctx.setLineDash([8, 6]); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.strokeRect(-d.w / 2, -d.h / 2, d.w, d.h); ctx.setLineDash([]);
      ctx.strokeStyle = hexA(col, 0.6); ctx.lineWidth = 2;
      for (var gx = -d.w / 2 + 16; gx < d.w / 2; gx += 16) { ctx.beginPath(); ctx.moveTo(gx, -d.h / 2 + 6); ctx.lineTo(gx, d.h / 2 - 6); ctx.stroke(); }
      for (var gy = -d.h / 2 + 16; gy < d.h / 2; gy += 16) { ctx.beginPath(); ctx.moveTo(-d.w / 2 + 6, gy); ctx.lineTo(d.w / 2 - 6, gy); ctx.stroke(); }
    } else if (d.kind === 'fan') {
      ctx.rotate(r * RAD);
      ctx.fillStyle = hexA(col, 0.07); ctx.fillRect(-30, -S.FAN_HALF, S.FAN_LEN + 30, S.FAN_HALF * 2);
      ctx.strokeStyle = hexA(col, 0.35); ctx.lineWidth = 2;
      for (var s = 0; s < 3; s++) {
        var off = ((t * 160) + s * 90) % (S.FAN_LEN - 30);
        ctx.beginPath(); ctx.moveTo(40 + off, -24 + s * 24); ctx.quadraticCurveTo(55 + off, -32 + s * 24, 70 + off, -24 + s * 24); ctx.quadraticCurveTo(85 + off, -16 + s * 24, 100 + off, -24 + s * 24); ctx.stroke();
      }
      ctx.fillStyle = '#1A2338'; roundRect(ctx, -30, -d.w / 2, d.h, d.w, 10); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.translate(0, 0); ctx.rotate(t * 12);
      ctx.fillStyle = col;
      for (var b = 0; b < 3; b++) { ctx.rotate(TAU / 3); ctx.beginPath(); ctx.ellipse(0, -13, 6, 13, 0, 0, TAU); ctx.fill(); }
      ctx.restore();
    } else if (d.kind === 'magnet') {
      ctx.setLineDash([6, 10]); ctx.strokeStyle = hexA(col, 0.45); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, d.radius, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.lineWidth = 12; ctx.lineCap = 'butt'; ctx.strokeStyle = col;
      ctx.beginPath(); ctx.arc(0, 4, 18, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#E9EEF8'; ctx.fillRect(-24, 4, 12, 12); ctx.fillRect(12, 4, 12, 12);
      ctx.fillStyle = '#0B1222'; ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('N', -18, 11); ctx.fillText('S', 18, 11);
    }
    ctx.restore();
    if (o.sel) {
      ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
      var rad = d.kind === 'bar' ? d.len / 2 + 14 : (d.kind === 'area' ? d.w * 0.72 : (d.kind === 'fan' ? 60 : (d.kind === 'portal' ? d.radius + 14 : 34)));
      ctx.beginPath(); ctx.arc(it.x, it.y, rad, 0, TAU); ctx.stroke(); ctx.restore();
    }
    if (it.fixed && !o.ghost) { // fixed devices carry a small lock rivet
      ctx.save(); ctx.fillStyle = '#9AA6C4'; ctx.beginPath(); ctx.arc(it.x, it.y, 4, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
  function arrowH(ctx, x, y, w, col) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.moveTo(x - w + 5, y - 4); ctx.lineTo(x - w, y); ctx.lineTo(x - w + 5, y + 4); ctx.moveTo(x + w - 5, y - 4); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 5, y + 4); ctx.stroke(); ctx.restore(); }
  function arrowV(ctx, x, y, dy, col) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y - dy); ctx.lineTo(x, y + dy); ctx.lineTo(x - 4, y + dy - 4 * Math.sign(dy)); ctx.moveTo(x, y + dy); ctx.lineTo(x + 4, y + dy - 4 * Math.sign(dy)); ctx.stroke(); ctx.restore(); }

  function portalLinks(ctx, items) {
    var ps = items.filter(function (it) { return it.d === 'D_PORTAL'; });
    ctx.save(); ctx.setLineDash([3, 9]); ctx.strokeStyle = 'rgba(188,167,255,0.28)'; ctx.lineWidth = 2;
    for (var k = 0; k + 1 < ps.length; k += 2) { ctx.beginPath(); ctx.moveTo(ps[k].x, ps[k].y); ctx.lineTo(ps[k + 1].x, ps[k + 1].y); ctx.stroke(); }
    ctx.restore();
  }

  function start(ctx, st) {
    ctx.save(); ctx.translate(st.x, st.y);
    var a = Math.atan2(st.vy || 0, st.vx || 0.0001);
    ctx.rotate(a);
    ctx.fillStyle = '#1A2338'; ctx.strokeStyle = PAL.trail; ctx.lineWidth = 3;
    roundRect(ctx, -58, -20, 46, 40, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PAL.trail; ctx.fillRect(-16, -14, 6, 28);
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(138,244,217,0.35)'; ctx.setLineDash([4, 6]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(st.x, st.y, S.R + 4, 0, TAU); ctx.stroke(); ctx.restore();
  }

  function goal(ctx, g, t) {
    if (!g) return;
    t = t || 0;
    var r = g.r || S.GOAL_R;
    ctx.save(); ctx.translate(g.x, g.y);
    var glow = ctx.createRadialGradient(0, 0, 4, 0, 0, r + 26);
    glow.addColorStop(0, 'rgba(138,244,217,0.35)'); glow.addColorStop(1, 'rgba(138,244,217,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, r + 26, 0, TAU); ctx.fill();
    ctx.strokeStyle = PAL.trail; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = PAL.portal; ctx.lineWidth = 3;
    for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, r - 8 - i * 7, t * (1.5 + i) + i * 2, t * (1.5 + i) + i * 2 + 3.6); ctx.stroke(); }
    // "exit" chevrons
    ctx.fillStyle = PAL.trail;
    ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(2, 0); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function starShape(ctx, x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
  }
  /* hidden stars are always visible as silhouettes (spec A4.5) */
  function stars(ctx, list, got, t) {
    (list || []).forEach(function (s, i) {
      var on = got && got[i];
      ctx.save();
      if (on) { ctx.shadowColor = PAL.star; ctx.shadowBlur = 18; ctx.fillStyle = PAL.star; starShape(ctx, s[0], s[1], 20); ctx.fill(); }
      else { ctx.strokeStyle = 'rgba(255,224,138,0.75)'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); starShape(ctx, s[0], s[1], 18 + Math.sin((t || 0) * 2 + i) * 1.5); ctx.stroke(); }
      ctx.restore();
    });
  }

  /* frames: Float64Array of x,y. upto: how many steps to draw. alpha for older runs (spec: 30 % for after-images) */
  function trail(ctx, frames, upto, alpha, color) {
    if (!frames || frames.length < 4) return;
    var n = Math.min(frames.length / 2, upto == null ? frames.length / 2 : upto + 1);
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.strokeStyle = color || PAL.trail; ctx.lineWidth = alpha != null && alpha < 1 ? 3 : 4;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (alpha != null && alpha < 1) ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(frames[0], frames[1]);
    for (var i = 1; i < n; i++) ctx.lineTo(frames[2 * i], frames[2 * i + 1]);
    ctx.stroke(); ctx.restore();
  }

  function ball(ctx, x, y) {
    ctx.save();
    var g = ctx.createRadialGradient(x - 4, y - 5, 1, x, y, S.R + 2);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.45, '#D9F7FF'); g.addColorStop(1, '#5DBFD6');
    ctx.shadowColor = 'rgba(138,244,217,0.8)'; ctx.shadowBlur = 14;
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, S.R, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* where the marble first left the course: a dot (spec A2.4). No words. */
  function offMark(ctx, p, t) {
    if (!p) return;
    ctx.save(); ctx.strokeStyle = PAL.off; ctx.fillStyle = PAL.off; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(p.x, p.y, 18 + ((t || 0) * 18 % 14), 0, TAU); ctx.stroke();
    ctx.restore();
  }

  /* the whole stage, for previews and thumbnails */
  function stage(ctx, st, placements, o) {
    o = o || {};
    backdrop(ctx, st.zone, { grid: o.grid });
    terrain(ctx, st.terrain);
    var items = (st.fixed || []).map(function (p) { return { d: p.d, x: p.x, y: p.y, r: p.r, p: p.p, fixed: true }; })
      .concat((placements || []).map(function (p) { return { d: p.d, x: p.x, y: p.y, r: p.r, p: p.p }; }));
    var dark = portalDark(items);
    portalLinks(ctx, items);
    items.forEach(function (it, i) { device(ctx, it, { dark: dark[i], t: o.t, sel: o.sel === i - (st.fixed || []).length && !it.fixed }); });
    goal(ctx, st.goal, o.t);
    start(ctx, st.start);
    stars(ctx, st.stars, o.got, o.t);
  }
  function portalDark(items) {
    var idx = [], out = items.map(function () { return false; });
    items.forEach(function (it, i) { if (it.d === 'D_PORTAL') idx.push(i); });
    if (idx.length % 2) out[idx[idx.length - 1]] = true;
    return out;
  }

  /* ---------- SVG ---------- */
  function svg(vb, body, cls) { return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + body + '</svg>'; }

  /* Nexi: a white rabbit, futuristic goggles, a teal portal device on her back. mood: idle · happy · sad · wow */
  function nexi(mood) {
    mood = mood || 'idle';
    var eyes;
    if (mood === 'happy') eyes = '<path d="M50 74 q6 -7 12 0 M78 74 q6 -7 12 0" stroke="#0B1222" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    else if (mood === 'sad') eyes = '<path d="M50 72 q6 6 12 0 M78 72 q6 6 12 0" stroke="#0B1222" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M92 80 q3 6 0 9" stroke="#7FD8FF" stroke-width="3" fill="none" stroke-linecap="round"/>';
    else if (mood === 'wow') eyes = '<circle cx="56" cy="72" r="6" fill="#0B1222"/><circle cx="84" cy="72" r="6" fill="#0B1222"/><circle cx="58" cy="70" r="2" fill="#fff"/><circle cx="86" cy="70" r="2" fill="#fff"/>';
    else eyes = '<circle cx="56" cy="73" r="4.5" fill="#0B1222"/><circle cx="84" cy="73" r="4.5" fill="#0B1222"/><circle cx="57.5" cy="71.5" r="1.5" fill="#fff"/><circle cx="85.5" cy="71.5" r="1.5" fill="#fff"/>';
    var mouth = mood === 'happy' ? '<path d="M64 90 q6 7 12 0" stroke="#0B1222" stroke-width="3" fill="#FF9BA8" stroke-linecap="round"/>' :
      mood === 'sad' ? '<path d="M64 93 q6 -5 12 0" stroke="#0B1222" stroke-width="3" fill="none" stroke-linecap="round"/>' :
        mood === 'wow' ? '<ellipse cx="70" cy="92" rx="5" ry="6" fill="#0B1222"/>' :
          '<path d="M66 89 q4 4 8 0" stroke="#0B1222" stroke-width="3" fill="none" stroke-linecap="round"/>';
    return svg('0 0 140 160',
      // portal device on the back
      '<circle cx="104" cy="118" r="24" fill="#0F2A2E" stroke="#3FD6C6" stroke-width="4"/><circle cx="104" cy="118" r="14" fill="none" stroke="#8AF4D9" stroke-width="3" stroke-dasharray="14 8"/>' +
      // ears
      '<path d="M44 52 C30 8 40 -2 52 6 C60 14 60 34 58 50 Z" fill="#F6F8FF" stroke="#C9D2EA" stroke-width="2"/><path d="M48 44 C42 20 46 12 51 14 C55 18 55 32 54 44 Z" fill="#FFC9D3"/>' +
      '<path d="M96 50 C102 14 116 6 122 16 C126 26 114 40 102 54 Z" fill="#F6F8FF" stroke="#C9D2EA" stroke-width="2"/><path d="M101 46 C106 24 114 18 117 22 C119 28 111 38 104 48 Z" fill="#FFC9D3"/>' +
      // body + head
      '<ellipse cx="70" cy="128" rx="34" ry="26" fill="#F6F8FF" stroke="#C9D2EA" stroke-width="2"/>' +
      '<circle cx="70" cy="78" r="38" fill="#F6F8FF" stroke="#C9D2EA" stroke-width="2"/>' +
      // goggles on the forehead
      '<path d="M34 58 Q70 44 106 58" stroke="#3B4C73" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<circle cx="54" cy="55" r="11" fill="#7FD8FF" stroke="#3B4C73" stroke-width="4"/><circle cx="86" cy="55" r="11" fill="#7FD8FF" stroke="#3B4C73" stroke-width="4"/>' +
      '<path d="M49 51 l5 -3 M81 51 l5 -3" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
      eyes + '<ellipse cx="44" cy="86" rx="7" ry="4" fill="#FFC9D3" opacity=".8"/><ellipse cx="96" cy="86" rx="7" ry="4" fill="#FFC9D3" opacity=".8"/>' +
      '<path d="M67 82 l3 3 l3 -3 Z" fill="#FF9BA8"/>' + mouth +
      // paws + marble
      '<circle cx="52" cy="124" r="8" fill="#F6F8FF" stroke="#C9D2EA" stroke-width="2"/><circle cx="88" cy="124" r="8" fill="#F6F8FF" stroke="#C9D2EA" stroke-width="2"/>' +
      '<circle cx="70" cy="128" r="9" fill="#BFF6EC" stroke="#3FD6C6" stroke-width="2"/><circle cx="67" cy="125" r="2.5" fill="#fff"/>', 'nexi nexi-' + mood);
  }

  /* palette icons: the same shapes as on the canvas, small */
  function deviceIcon(id) {
    var d = D.DEV[id], c = d ? d.color : '#fff', b;
    switch (id) {
      case 'D_RAMP': b = '<rect x="4" y="20" width="40" height="9" rx="4.5" transform="rotate(-30 24 24)" fill="none" stroke="' + c + '" stroke-width="3"/><path d="M14 33 L34 15" stroke="' + c + '" stroke-width="2" stroke-dasharray="3 3"/>'; break;
      case 'D_PLATFORM': b = '<rect x="4" y="20" width="40" height="9" rx="4.5" fill="none" stroke="' + c + '" stroke-width="3"/><circle cx="11" cy="24.5" r="2" fill="' + c + '"/><circle cx="37" cy="24.5" r="2" fill="' + c + '"/>'; break;
      case 'D_MIRROR': b = '<rect x="8" y="26" width="32" height="5" rx="2.5" fill="' + c + '"/><path d="M12 16 h24 M12 16 l4 -3 M12 16 l4 3 M36 16 l-4 -3 M36 16 l-4 3" stroke="' + c + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; break;
      case 'D_GRAV_FLIP': b = '<rect x="5" y="30" width="38" height="8" rx="4" fill="none" stroke="' + c + '" stroke-width="3"/><path d="M17 26 V8 M12 13 l5 -5 l5 5 M31 8 V26 M26 21 l5 5 l5 -5" stroke="' + c + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; break;
      case 'D_GRAV_WELL': b = '<circle cx="24" cy="24" r="19" fill="none" stroke="' + c + '" stroke-width="2" stroke-dasharray="4 4"/><circle cx="24" cy="24" r="11" fill="none" stroke="' + c + '" stroke-width="3"/><circle cx="24" cy="24" r="4" fill="' + c + '"/>'; break;
      case 'D_PORTAL': b = '<circle cx="17" cy="26" r="10" fill="none" stroke="' + c + '" stroke-width="3.5"/><circle cx="33" cy="20" r="10" fill="none" stroke="' + c + '" stroke-width="3.5" opacity=".75"/>'; break;
      case 'D_SLOW': b = '<rect x="7" y="7" width="34" height="34" fill="none" stroke="' + c + '" stroke-width="3" stroke-dasharray="5 4"/><path d="M18 9 V39 M30 9 V39 M9 18 H39 M9 30 H39" stroke="' + c + '" stroke-width="1.6" opacity=".7"/>'; break;
      case 'D_FAN': b = '<rect x="5" y="12" width="13" height="26" rx="4" fill="none" stroke="' + c + '" stroke-width="3"/><path d="M23 17 q5 -4 9 0 t9 0 M23 25 q5 -4 9 0 t9 0 M23 33 q5 -4 9 0 t9 0" stroke="' + c + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; break;
      case 'D_MAGNET': b = '<path d="M12 30 V22 a12 12 0 0 1 24 0 V30" fill="none" stroke="' + c + '" stroke-width="7"/><rect x="8.5" y="30" width="7" height="8" fill="#E9EEF8"/><rect x="32.5" y="30" width="7" height="8" fill="#E9EEF8"/>'; break;
      case 'D_SPRING': b = '<path d="M5 30 L11 24 L17 36 L23 24 L29 36 L35 24 L43 30" stroke="' + c + '" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M24 17 V5 M19 10 l5 -5 l5 5" stroke="' + c + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; break;
      default: b = '';
    }
    return svg('0 0 48 48', b, 'dev-icon');
  }

  var G = {
    play: '<path d="M8 5 L19 12 L8 19 Z" fill="currentColor"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
    undo: '<path d="M9 7 L4 12 L9 17 M4 12 H14 a5 5 0 0 1 0 10 H10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -4)"/>',
    trash: '<path d="M5 7 H19 M9 7 V5 H15 V7 M7 7 L8 20 H16 L17 7 M10 11 V17 M14 11 V17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    speed: '<path d="M4 17 a8 8 0 1 1 16 0 M12 17 L16 10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    star: '<path d="M12 3 L14.6 9 L21 9.4 L16 13.6 L17.6 20 L12 16.4 L6.4 20 L8 13.6 L3 9.4 L9.4 9 Z" fill="currentColor"/>',
    starO: '<path d="M12 3 L14.6 9 L21 9.4 L16 13.6 L17.6 20 L12 16.4 L6.4 20 L8 13.6 L3 9.4 L9.4 9 Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    gear: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5 V5.5 M12 18.5 V21.5 M2.5 12 H5.5 M18.5 12 H21.5 M5.3 5.3 L7.4 7.4 M16.6 16.6 L18.7 18.7 M5.3 18.7 L7.4 16.6 M16.6 7.4 L18.7 5.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/>',
    back: '<path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5 V7.5 a4 4 0 0 1 8 0 V10.5" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    share: '<circle cx="6" cy="12" r="2.6" fill="currentColor"/><circle cx="18" cy="6" r="2.6" fill="currentColor"/><circle cx="18" cy="18" r="2.6" fill="currentColor"/><path d="M8 11 L16 7 M8 13 L16 17" stroke="currentColor" stroke-width="2"/>',
    copy: '<rect x="8" y="8" width="11" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 15 V5 a1 1 0 0 1 1 -1 H14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    rotL: '<path d="M7 7 a7 7 0 1 1 -1.5 7.5 M7 3 V7 H11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    rotR: '<path d="M17 7 a7 7 0 1 0 1.5 7.5 M17 3 V7 H13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    zoom: '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15 15 L20 20 M8 10.5 H13 M10.5 8 V13" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    grid: '<path d="M4 9 H20 M4 15 H20 M9 4 V20 M15 4 V20" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    help: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 9.5 a2.5 2.5 0 1 1 3.5 2.3 c-.8 .4 -1 1 -1 1.9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.8" r="1.2" fill="currentColor"/>',
    trophy: '<path d="M7 4 H17 V9 a5 5 0 0 1 -10 0 Z M7 6 H4 a3 3 0 0 0 3 4 M17 6 H20 a3 3 0 0 1 -3 4 M12 14 V17 M8 20 H16 L15 17 H9 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    edit: '<path d="M4 20 L5 15 L15 5 L19 9 L9 19 Z M13 7 L17 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    sandbox: '<circle cx="8" cy="15" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 19 L20 12 M14 6 h6 v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    flag: '<path d="M6 21 V4 M6 4 H17 L14.5 8 L17 12 H6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
    sound: '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z M16 9 a4 4 0 0 1 0 6 M18.5 6.5 a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
    mute: '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z M16 9 L21 15 M21 9 L16 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
    home: '<path d="M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    orbit: '<ellipse cx="12" cy="12" rx="9" ry="4.5" fill="none" stroke="currentColor" stroke-width="2" transform="rotate(-25 12 12)"/><circle cx="12" cy="12" r="3" fill="currentColor"/><circle cx="19" cy="8.6" r="1.8" fill="currentColor"/>',
    end: '<path d="M6 5 L15 12 L6 19 Z M17 5 V19" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
    plus: '<path d="M12 5 V19 M5 12 H19" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    wall: '<path d="M4 18 L20 6" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    start: '<rect x="3" y="8" width="9" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="12" r="3.5" fill="currentColor"/>',
    exit: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/>',
    cursor: '<path d="M6 4 L18 12 L12.5 13 L15.5 19.5 L13 20.5 L10 14 L6 18 Z" fill="currentColor"/>'
  };
  function glyph(name) { return svg('0 0 24 24', G[name] || '', 'glyph'); }

  /* the title logo: a marble on an orbit, with the exit ring */
  function logo() {
    return svg('0 0 220 120',
      '<ellipse cx="110" cy="62" rx="96" ry="34" fill="none" stroke="#8AF4D9" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" transform="rotate(-12 110 62)"/>' +
      '<ellipse cx="110" cy="62" rx="70" ry="22" fill="none" stroke="#BCA7FF" stroke-width="2.5" opacity=".7" transform="rotate(-12 110 62)"/>' +
      '<circle cx="110" cy="62" r="16" fill="none" stroke="#8AF4D9" stroke-width="4"/><circle cx="110" cy="62" r="7" fill="#BCA7FF"/>' +
      '<circle cx="196" cy="40" r="9" fill="#D9F7FF" stroke="#5DBFD6" stroke-width="2"/><circle cx="193" cy="37" r="3" fill="#fff"/>', 'logo');
  }

  root.ORB_ART = {
    PAL: PAL, backdrop: backdrop, terrain: terrain, device: device, portalLinks: portalLinks, portalDark: portalDark, start: start, goal: goal,
    stars: stars, starShape: starShape, trail: trail, ball: ball, offMark: offMark, stage: stage, nexi: nexi, deviceIcon: deviceIcon, glyph: glyph, logo: logo, svg: svg
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
