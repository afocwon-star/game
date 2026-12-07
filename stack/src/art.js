/* LUCKY STACK — canvas drawing: glossy candy blocks, gold cells, stones, the board, pieces, particles. No image files. */
(function (root) {
  'use strict';
  var D = root.LS_DATA, N = D.N;
  var shade = {};
  function mix(hex, amt) { // amt > 0 lighter, < 0 darker
    var k = hex + amt; if (shade[k]) return shade[k];
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return (shade[k] = 'rgb(' + r + ',' + g + ',' + b + ')');
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function colorOf(v) { return v === D.STONE ? '#6E6A86' : (D.COLORS[v] ? D.COLORS[v].hex : '#888'); }
  /* one block. o: { gold, alpha, ghost, glow } */
  function block(ctx, v, x, y, s, o) {
    o = o || {};
    var c = colorOf(v), pad = Math.max(1, s * 0.05), w = s - pad * 2, r = s * 0.2;
    ctx.save(); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    x += pad; y += pad;
    if (o.ghost) { rr(ctx, x, y, w, w, r); ctx.fillStyle = c; ctx.globalAlpha *= 0.35; ctx.fill(); ctx.restore(); return; }
    if (v === D.STONE) {
      rr(ctx, x, y, w, w, r * 0.7); ctx.fillStyle = '#4A4760'; ctx.fill();
      rr(ctx, x + w * 0.08, y + w * 0.06, w * 0.84, w * 0.8, r * 0.6); ctx.fillStyle = '#6E6A86'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(x + w * 0.32, y + w * 0.34, w * 0.12, 0, 6.3); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.arc(x + w * 0.66, y + w * 0.6, w * 0.09, 0, 6.3); ctx.fill();
      ctx.restore(); return;
    }
    if (o.glow) { ctx.shadowColor = c; ctx.shadowBlur = s * 0.5; }
    rr(ctx, x, y, w, w, r); ctx.fillStyle = mix(c, -0.28); ctx.fill();
    ctx.shadowBlur = 0;
    var gr = ctx.createLinearGradient(x, y, x, y + w); gr.addColorStop(0, mix(c, 0.28)); gr.addColorStop(1, c);
    rr(ctx, x, y, w, w * 0.9, r); ctx.fillStyle = gr; ctx.fill();
    rr(ctx, x + w * 0.14, y + w * 0.1, w * 0.72, w * 0.22, w * 0.11); ctx.fillStyle = 'rgba(255,255,255,.38)'; ctx.fill();
    if (o.gold) {
      ctx.lineWidth = Math.max(2, s * 0.08); ctx.strokeStyle = '#FFE27A'; rr(ctx, x + ctx.lineWidth / 2, y + ctx.lineWidth / 2, w - ctx.lineWidth, w - ctx.lineWidth, r * 0.8); ctx.stroke();
      star(ctx, x + w / 2, y + w * 0.52, w * 0.24, '#FFF3B0');
    }
    ctx.restore();
  }
  function star(ctx, cx, cy, R, fill) {
    ctx.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 - Math.PI / 2, rad = i % 2 ? R * 0.38 : R; ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  /* the empty board: a dark tray with soft wells */
  function boardBg(ctx, x, y, size, cell) {
    rr(ctx, x - 6, y - 6, size + 12, size + 12, 18); ctx.fillStyle = 'rgba(10,6,34,.78)'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(190,170,255,.22)'; ctx.stroke();
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      var p = cell * 0.08; rr(ctx, x + c * cell + p, y + r * cell + p, cell - p * 2, cell - p * 2, cell * 0.18);
      ctx.fillStyle = (r + c) % 2 ? 'rgba(120,100,210,.13)' : 'rgba(120,100,210,.18)'; ctx.fill();
    }
  }
  /* a piece { shape, color, gold } with its top-left at x, y */
  function piece(ctx, p, x, y, cell, o) {
    var s = D.SHAPE[p.shape];
    s.cells.forEach(function (q, j) { block(ctx, p.color, x + q[1] * cell, y + q[0] * cell, cell, { gold: j === p.gold, alpha: o && o.alpha, ghost: o && o.ghost, glow: o && o.glow }); });
  }
  root.LS_ART = { block: block, boardBg: boardBg, piece: piece, colorOf: colorOf, mix: mix, rr: rr, star: star };
})(typeof globalThis !== 'undefined' ? globalThis : this);
