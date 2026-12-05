/* NEVERENDING QROOM — room scenes (inline SVG, no image assets).
 * Each scene draws the room shell (3D diorama or 2D schematic) plus the room's devices.
 * Interactive devices are <g class="hs" data-pick="value" role="button"> hotspots; picking one only
 * previews (UI state), confirming submits the engine action. */
(function (root) {
  'use strict';
  var C = { q: '#8AF4D9', t: '#BCA7FF', d: '#FFD18E', e: '#FFB3BA', ink: '#0B1222', line: '#3A5170', dim: '#6B7F9E', text: '#E8EEFA' };
  var W = 400, H = 250;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" fill="' + (o.fill || C.text) + '" font-size="' + (o.size || 13) + '" font-weight="' + (o.weight || 600) +
      '" text-anchor="' + (o.anchor || 'middle') + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + (o.op ? ' opacity="' + o.op + '"' : '') +
      ' font-family="var(--font-display)">' + esc(s) + '</text>';
  }
  function hs(value, label, sel, inner, box) {
    return '<g class="hs' + (sel ? ' sel' : '') + '" data-pick="' + esc(value) + '" data-label="' + esc(label) + '"><rect class="hs-hit" x="' + box[0] + '" y="' + box[1] + '" width="' + box[2] + '" height="' + box[3] + '" rx="12"/>' +
      inner + '<rect class="hs-ring" x="' + box[0] + '" y="' + box[1] + '" width="' + box[2] + '" height="' + box[3] + '" rx="12"/></g>';
  }
  function plate(x, y, w, h, label, sub, sel, color) {
    color = color || C.q;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + (sel ? 'url(#q-plateOn)' : 'url(#q-plate)') +
      '" stroke="' + (sel ? C.d : color) + '" stroke-opacity="' + (sel ? 1 : 0.55) + '" stroke-width="' + (sel ? 2.5 : 1.4) + '"/>' +
      txt(x + w / 2, y + h / 2 + (sub ? -1 : 5), label, { size: sub ? 15 : 16, weight: 800, fill: sel ? C.d : C.text }) +
      (sub ? txt(x + w / 2, y + h / 2 + 15, sub, { size: 10, weight: 600, fill: C.dim }) : '');
  }
  function orb(x, y, r, color, inner) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 10) + '" fill="' + color + '" opacity=".12" class="pulse"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#q-orb)" stroke="' + color + '" stroke-width="2.2"/>' + (inner || '');
  }
  function arrow(x, y, up, color) {
    var d = up ? 'M' + x + ' ' + (y + 11) + 'V' + (y - 9) + 'M' + (x - 6) + ' ' + (y - 3) + 'L' + x + ' ' + (y - 10) + 'L' + (x + 6) + ' ' + (y - 3)
      : 'M' + x + ' ' + (y - 11) + 'V' + (y + 9) + 'M' + (x - 6) + ' ' + (y + 3) + 'L' + x + ' ' + (y + 10) + 'L' + (x + 6) + ' ' + (y + 3);
    return '<path d="' + d + '" stroke="' + color + '" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function wave(x1, x2, y, amp, inv, color, cls) {
    var d = 'M' + x1 + ' ' + y, seg = 12, n = Math.floor((x2 - x1) / seg);
    for (var i = 0; i < n; i++) d += ' q' + seg / 2 + ' ' + ((i % 2 ? 1 : -1) * (inv ? -1 : 1) * amp) + ' ' + seg + ' 0';
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.2" stroke-linecap="round"' + (cls ? ' class="' + cls + '"' : '') + '/>';
  }

  var DEFS = '<defs>' +
    '<linearGradient id="q-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C2A47"/><stop offset="1" stop-color="#111B30"/></linearGradient>' +
    '<linearGradient id="q-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15223B"/><stop offset="1" stop-color="#0A1120"/></linearGradient>' +
    '<linearGradient id="q-sideL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0B1324"/><stop offset="1" stop-color="#17233D"/></linearGradient>' +
    '<linearGradient id="q-sideR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#0B1324"/><stop offset="1" stop-color="#17233D"/></linearGradient>' +
    '<linearGradient id="q-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22324F"/><stop offset="1" stop-color="#141F35"/></linearGradient>' +
    '<linearGradient id="q-plateOn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3524"/><stop offset="1" stop-color="#211E16"/></linearGradient>' +
    '<radialGradient id="q-orb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset=".35" stop-color="#5E7BB0" stop-opacity=".35"/><stop offset="1" stop-color="#0B1222" stop-opacity=".9"/></radialGradient>' +
    '<radialGradient id="q-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8AF4D9" stop-opacity=".55"/><stop offset="1" stop-color="#8AF4D9" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="q-glowT" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#BCA7FF" stop-opacity=".6"/><stop offset="1" stop-color="#BCA7FF" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="q-glowD" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFD18E" stop-opacity=".7"/><stop offset="1" stop-color="#FFD18E" stop-opacity="0"/></radialGradient>' +
    '<filter id="q-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>' +
    '<pattern id="q-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#2A3B5C" stroke-width=".7"/></pattern>' +
    '</defs>';

  /** Display label for a decision step: 01–10, plus 6T (time fracture) and 7W (warp) inside rooms 6 and 7. */
  function stepNo(step) {
    if (step === '6t') return '6T';
    if (step === '7w') return '7W';
    var n = parseInt(step, 10); return (n < 10 ? '0' : '') + n;
  }
  function shell(no, flat, past) {
    if (flat) {
      return '<rect width="' + W + '" height="' + H + '" fill="#0C1425"/><rect width="' + W + '" height="' + H + '" fill="url(#q-grid)"/>' +
        txt(16, 28, 'R' + no, { size: 14, anchor: 'start', fill: past ? C.t : C.dim, weight: 800 });
    }
    var g = '<polygon points="0,0 400,0 330,24 70,24" fill="#0E172B"/>' +
      '<polygon points="0,0 70,24 70,174 0,250" fill="url(#q-sideL)"/>' +
      '<polygon points="400,0 330,24 330,174 400,250" fill="url(#q-sideR)"/>' +
      '<rect x="70" y="24" width="260" height="150" fill="url(#q-back)"/>' +
      '<polygon points="70,174 330,174 400,250 0,250" fill="url(#q-floor)"/>';
    var lines = '';
    for (var i = 0; i <= 8; i++) { var bx = 70 + i * 32.5, fx = i * 50; lines += '<line x1="' + bx + '" y1="174" x2="' + fx + '" y2="250"/>'; }
    [186, 202, 224].forEach(function (y) { var k = (y - 174) / 76; lines += '<line x1="' + (70 - 70 * k) + '" y1="' + y + '" x2="' + (330 + 70 * k) + '" y2="' + y + '"/>'; });
    for (var j = 1; j < 5; j++) { lines += '<line x1="70" y1="' + (24 + j * 30) + '" x2="330" y2="' + (24 + j * 30) + '" opacity=".35"/>'; }
    g += '<g stroke="#2B3D60" stroke-width=".8" opacity=".9">' + lines + '</g>';
    g += '<rect x="120" y="5" width="160" height="6" rx="3" fill="' + (past ? C.t : C.q) + '" opacity=".85"/>' +
      '<ellipse cx="200" cy="16" rx="120" ry="18" fill="url(#' + (past ? 'q-glowT' : 'q-glow') + ')" opacity=".55"/>';
    g += txt(84, 48, no, { size: 26, weight: 800, anchor: 'start', fill: past ? C.t : C.q, op: 0.22 });
    g += '<rect x="70" y="24" width="260" height="150" fill="none" stroke="#2F4569" stroke-width="1"/>';
    return g;
  }

  /* ---------- rooms ---------- */
  function r1(o) {
    var p = o.pick, up2 = p === 'same';
    var link = '<path d="M176 92 C 192 62, 208 122, 224 92" fill="none" stroke="' + C.d + '" stroke-width="2" stroke-dasharray="4 5" class="flow"/>';
    var aIn = p ? arrow(150, 92, true, C.q) : txt(150, 98, 'A', { size: 18, weight: 800 });
    var bIn = p ? arrow(250, 92, up2, C.t) : txt(250, 98, 'B', { size: 18, weight: 800 });
    var g = orb(150, 92, 26, C.q, aIn) + orb(250, 92, 26, C.t, bIn) + link;
    g += txt(150, 136, 'A', { size: 11, fill: C.dim }) + txt(250, 136, 'B', { size: 11, fill: C.dim });
    g += hs('same', o.label('same'), p === 'same', plate(78, 184, 112, 46, '= ', o.label('same'), p === 'same'), [74, 180, 120, 54]);
    g += hs('opp', o.label('opp'), p === 'opp', plate(210, 184, 112, 46, '≠', o.label('opp'), p === 'opp'), [206, 180, 120, 54]);
    return g;
  }

  function meter(cx, cy, axis, color) {
    var needle = axis === 'Z' ? 'M' + cx + ' ' + (cy + 30) + 'V' + (cy - 30) : axis === 'X' ? 'M' + (cx - 30) + ' ' + cy + 'H' + (cx + 30) : '';
    var g = '<circle cx="' + cx + '" cy="' + cy + '" r="44" fill="#0C1527" stroke="' + C.line + '" stroke-width="2"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="36" fill="none" stroke="' + color + '" stroke-opacity=".35" stroke-dasharray="2 4"/>' +
      txt(cx, cy - 47 + 0, 'Z', { size: 10, fill: C.dim }) + txt(cx + 52, cy + 4, 'X', { size: 10, fill: C.dim });
    if (needle) g += '<path d="' + needle + '" stroke="' + C.d + '" stroke-width="4" stroke-linecap="round" class="needle"/><circle cx="' + cx + '" cy="' + cy + '" r="5" fill="' + C.d + '"/>';
    else g += txt(cx, cy + 6, '?', { size: 20, fill: C.dim });
    return g;
  }
  function rMeasure(o, which) {
    var p = o.pick, s = o.state;
    var g = meter(200, 96, p, which === 'A' ? C.q : C.t);
    g += orb(110, 96, 18, C.q, txt(110, 101, which === 'B' ? String(s.a) : '?', { size: 15, weight: 800, fill: which === 'B' ? C.q : C.dim }));
    g += txt(110, 132, 'A', { size: 11, fill: C.dim });
    if (which === 'B') { g += orb(290, 96, 18, C.t, txt(290, 101, '?', { size: 15, weight: 800, fill: C.dim })) + txt(290, 132, 'B', { size: 11, fill: C.dim }); }
    else { g += '<path d="M132 96H154" stroke="' + C.q + '" stroke-dasharray="3 4" class="flow"/>'; }
    g += hs('Z', o.label('Z'), p === 'Z', plate(84, 184, 104, 46, 'Z ↕', o.label('Z'), p === 'Z'), [80, 180, 112, 54]);
    g += hs('X', o.label('X'), p === 'X', plate(212, 184, 104, 46, 'X ↔', o.label('X'), p === 'X'), [208, 180, 112, 54]);
    return g;
  }

  /* Interferometer: source → split → two arms → combine → lamps L (top) / R (bottom). */
  function interferometer(o, opts) {
    var ph = opts.phase, det = opts.detector, out = opts.out;
    var g = '<path d="M86 104H118" stroke="' + C.q + '" stroke-width="3"/>' +
      '<rect x="78" y="94" width="14" height="20" rx="3" fill="' + C.q + '"/>' +
      '<path d="M118 104L160 62H244L286 104 M118 104L160 146H244L286 104" fill="none" stroke="' + C.line + '" stroke-width="2"/>' +
      '<rect x="112" y="98" width="12" height="12" transform="rotate(45 118 104)" fill="#22324F" stroke="' + C.q + '"/>' +
      '<rect x="280" y="98" width="12" height="12" transform="rotate(45 286 104)" fill="#22324F" stroke="' + C.q + '"/>';
    g += wave(166, 238, 62, 7, false, C.t, 'flow');
    g += ph ? wave(166, 238, 146, 7, ph === 'pi', C.t, 'flow') : '<path d="M166 146H238" stroke="' + C.t + '" stroke-width="2" stroke-dasharray="2 5"/>';
    if (det) {
      g += '<rect x="190" y="30" width="24" height="18" rx="4" fill="' + (det === 'on' ? C.e : '#22324F') + '" stroke="' + C.e + '"/>' +
        '<circle cx="202" cy="39" r="4" fill="' + C.ink + '"/>';
      if (det === 'on') g += '<path d="M194 48L178 62H226L210 48Z" fill="' + C.e + '" opacity=".28" class="pulse"/>';
    }
    var lampL = out === 'L' ? C.d : out === 'unstable' ? C.e : null, lampR = out === 'R' ? C.d : out === 'unstable' ? C.e : null;
    g += '<path d="M286 104L312 78 M286 104L312 130" stroke="' + C.line + '" stroke-width="2"/>';
    g += lamp(322, 70, 'L', lampL, out === undefined) + lamp(322, 138, 'R', lampR, out === undefined);
    return g;
  }
  function lamp(x, y, label, color, unknown) {
    return (color ? '<circle cx="' + x + '" cy="' + y + '" r="24" fill="url(#q-glowD)" class="pulse"/>' : '') +
      '<circle cx="' + x + '" cy="' + y + '" r="12" fill="' + (color || '#18243C') + '" stroke="' + (color || C.line) + '" stroke-width="2"/>' +
      txt(x, y + 4, unknown ? '?' : label, { size: 11, weight: 800, fill: color ? C.ink : C.dim });
  }

  function r3(o) {
    var p = o.pick || null, L = o.lab;
    var out = o.assist && p ? L.portFor(p) : (o.assist ? null : undefined);
    var g = interferometer(o, { phase: p, out: out });
    g += hs('0', o.label('0'), p === '0', plate(84, 184, 104, 46, '0°', o.label('0'), p === '0', C.t), [80, 180, 112, 54]);
    g += hs('pi', o.label('pi'), p === 'pi', plate(212, 184, 104, 46, '180°', o.label('pi'), p === 'pi', C.t), [208, 180, 112, 54]);
    return g;
  }

  function fringes(x, y, on) {
    var g = '<rect x="' + x + '" y="' + y + '" width="46" height="64" rx="6" fill="#0A1120" stroke="' + C.line + '"/>';
    if (on === 'off') for (var i = 0; i < 6; i++) g += '<rect x="' + (x + 5 + i * 6.5) + '" y="' + (y + 6) + '" width="3.4" height="52" rx="1.7" fill="' + C.q + '" opacity="' + (0.35 + (i % 2) * 0.5) + '"/>';
    else if (on === 'on') g += '<ellipse cx="' + (x + 14) + '" cy="' + (y + 32) + '" rx="9" ry="22" fill="' + C.e + '" opacity=".55" filter="url(#q-blur)"/><ellipse cx="' + (x + 32) + '" cy="' + (y + 32) + '" rx="9" ry="22" fill="' + C.e + '" opacity=".55" filter="url(#q-blur)"/>';
    else g += txt(x + 23, y + 37, '?', { size: 16, fill: C.dim });
    return g;
  }
  function r4(o) {
    var p = o.pick || null, s = o.state;
    var g = interferometer(o, { phase: s.phase, detector: p || 'idle', out: null });
    g = g.replace(/<path d="M286 104L312 78[\s\S]*$/, '');
    g += '<path d="M286 104H300" stroke="' + C.line + '" stroke-width="2"/>' + fringes(300, 72, p);
    g += hs('on', o.label('on'), p === 'on', plate(84, 184, 104, 46, '◉ ON', o.label('on'), p === 'on', C.e), [80, 180, 112, 54]);
    g += hs('off', o.label('off'), p === 'off', plate(212, 184, 104, 46, '○ OFF', o.label('off'), p === 'off', C.q), [208, 180, 112, 54]);
    return g;
  }

  function door(x, y, w, h, label, sel, powered, open) {
    var g = '';
    if (powered) g += '<ellipse cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" rx="' + w + '" ry="' + (h * 0.8) + '" fill="url(#q-glowD)" class="pulse"/>';
    g += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="#0D1628" stroke="' + (sel ? C.d : C.line) + '" stroke-width="' + (sel ? 3 : 2) + '"/>';
    g += '<rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="' + (w - 12) + '" height="' + (h - 12) + '" rx="3" fill="' + (open ? '#2B2A1E' : '#16233B') + '" stroke="#2C3E60"/>';
    if (open) g += '<path d="M' + (x + 6) + ' ' + (y + 6) + 'L' + (x + w * 0.62) + ' ' + (y + 14) + 'V' + (y + h - 14) + 'L' + (x + 6) + ' ' + (y + h - 6) + 'Z" fill="#22324F" stroke="' + C.d + '" stroke-opacity=".6"/>';
    g += '<circle cx="' + (x + w - 14) + '" cy="' + (y + h / 2) + '" r="3.5" fill="' + (sel ? C.d : C.dim) + '"/>';
    g += txt(x + w / 2, y + h + 18, label, { size: 15, weight: 800, fill: sel ? C.d : C.text });
    return g;
  }
  function r5(o) {
    var p = o.pick || null, s = o.state, L = o.lab;
    var reveal = o.assist && o.predicted;
    var target = s.detector !== 'off' ? 'unstable' : L.portFor(s.phase);
    var g = '<path d="M200 24V58" stroke="' + C.q + '" stroke-width="3" class="flow" stroke-dasharray="6 6"/><circle cx="200" cy="62" r="6" fill="' + C.q + '"/>';
    g += '<path d="M200 62L130 86 M200 62L270 86" stroke="' + C.line + '" stroke-width="2"/>';
    var meterL = reveal ? (target === 'L' ? '▮▮▮' : target === 'unstable' ? '▮▯▮' : '▯▯▯') : '? ? ?';
    var meterR = reveal ? (target === 'R' ? '▮▮▮' : target === 'unstable' ? '▮▯▮' : '▯▯▯') : '? ? ?';
    g += txt(130, 80, meterL, { size: 11, fill: reveal && target !== 'R' ? (target === 'unstable' ? C.e : C.d) : C.dim });
    g += txt(270, 80, meterR, { size: 11, fill: reveal && target !== 'L' ? (target === 'unstable' ? C.e : C.d) : C.dim });
    g += hs('L', o.label('L'), p === 'L', door(98, 88, 64, 92, 'L', p === 'L', reveal && target === 'L', p === 'L'), [88, 84, 84, 124]);
    g += hs('R', o.label('R'), p === 'R', door(238, 88, 64, 92, 'R', p === 'R', reveal && target === 'R', p === 'R'), [228, 84, 84, 124]);
    return g;
  }

  function r6t(o) {
    var p = o.pick || null, s = o.state;
    var g = '<circle cx="200" cy="66" r="34" fill="url(#q-glowT)" class="pulse"/><circle cx="200" cy="66" r="22" fill="#151E36" stroke="' + C.t + '" stroke-width="2"/>' +
      '<path d="M200 66V52 M200 66L190 72" stroke="' + C.t + '" stroke-width="2.4" stroke-linecap="round" class="spin-rev" style="transform-origin:200px 66px"/>' +
      '<path d="M150 20L162 44L152 52L170 80" fill="none" stroke="' + C.t + '" stroke-width="1.6" opacity=".7"/>';
    g += '<path d="M64 150H336" stroke="' + C.t + '" stroke-width="2" stroke-dasharray="5 6" opacity=".6"/>';
    var nodes = [['past3', 108, '03', s.phase === 'pi' ? '180°' : s.phase === '0' ? '0°' : '—'], ['past4', 200, '04', s.detector ? s.detector.toUpperCase() : '—'], ['stay', 292, 'NOW', '06']];
    nodes.forEach(function (n) {
      var sel = p === n[0], col = n[0] === 'stay' ? C.q : C.t;
      var inner = '<circle cx="' + n[1] + '" cy="150" r="' + (sel ? 24 : 20) + '" fill="' + (sel ? '#2B2550' : '#151E36') + '" stroke="' + (sel ? C.d : col) + '" stroke-width="' + (sel ? 3 : 2) + '"/>' +
        txt(n[1], 155, n[2], { size: n[2] === 'NOW' ? 11 : 14, weight: 800, fill: sel ? C.d : col }) +
        txt(n[1], 194, n[3], { size: 12, fill: C.dim });
      g += hs(n[0], o.label(n[0]), sel, inner, [n[1] - 44, 118, 88, 86]);
    });
    if (p && p !== 'stay') { var x = p === 'past3' ? 108 : 200; g += '<path d="M292 124 C 260 96, ' + (x + 30) + ' 96, ' + x + ' 124" fill="none" stroke="' + C.d + '" stroke-width="2" stroke-dasharray="4 4" class="flow"/>'; }
    return g;
  }

  function r6(o) {
    var p = o.pick || null;
    var g = '<rect x="60" y="66" width="18" height="40" rx="4" fill="#22324F" stroke="' + C.q + '"/>' + txt(69, 124, 'e⁻', { size: 12, fill: C.q });
    g += '<path d="M78 86H322" stroke="' + C.q + '" stroke-width="1.6" stroke-dasharray="3 7" class="flow" opacity=".7"/>';
    g += '<rect x="172" y="44" width="8" height="84" fill="' + (p === 'thin' ? C.d : '#4A628A') + '" opacity="' + (p === 'thick' ? 0.35 : 0.95) + '"/>';
    g += '<rect x="232" y="44" width="30" height="84" fill="' + (p === 'thick' ? C.d : '#4A628A') + '" opacity="' + (p === 'thin' ? 0.35 : 0.95) + '"/>';
    if (p) { var through = p === 'thin'; g += '<circle cx="' + (through ? 312 : 222) + '" cy="86" r="6" fill="' + (through ? C.q : C.e) + '" class="pulse"/>'; }
    function card(v, x, pct, w) {
      var sel = p === v, bar = Math.round(pct / 40 * 84);
      var inner = '<rect x="' + x + '" y="148" width="132" height="84" rx="10" fill="' + (sel ? 'url(#q-plateOn)' : 'url(#q-plate)') + '" stroke="' + (sel ? C.d : C.line) + '" stroke-width="' + (sel ? 2.5 : 1.4) + '"/>' +
        '<rect x="' + (x + 14) + '" y="160" width="' + w + '" height="44" fill="#4A628A"/>' +
        '<rect x="' + (x + 44) + '" y="' + (204 - Math.min(44, bar * 44 / 84)) + '" width="14" height="' + Math.min(44, bar * 44 / 84) + '" rx="2" fill="' + (pct >= 20 ? C.q : C.e) + '"/>' +
        '<path d="M' + (x + 38) + ' ' + (204 - 20 / 40 * 44) + 'H' + (x + 64) + '" stroke="' + C.d + '" stroke-dasharray="3 2"/>' +
        txt(x + 98, 186, pct + '%', { size: 20, weight: 800, fill: sel ? C.d : C.text }) +
        txt(x + 66, 224, o.label(v), { size: 11, fill: C.dim });
      return hs(v, o.label(v), sel, inner, [x - 2, 144, 136, 92]);
    }
    g += card('thin', 60, 35, 4) + card('thick', 208, 3, 18);
    g += txt(200, 140, '20%', { size: 10, fill: C.d, op: 0.8 });
    return g;
  }

  function r7(o) {
    var p = o.pick || null, s = o.state, L = o.lab;
    var port = s.port || 'L';
    var sx = port === 'L' ? 82 : 318;
    var g = '<circle cx="' + sx + '" cy="44" r="12" fill="' + C.d + '" opacity=".9"/>' + txt(sx, 48, port, { size: 12, weight: 800, fill: C.ink }) +
      txt(sx, 72, '⚡ 05', { size: 10, fill: C.dim });
    g += '<rect x="176" y="146" width="48" height="24" rx="6" fill="#151E36" stroke="' + C.q + '"/>' + txt(200, 162, 'RX', { size: 11, fill: C.q });
    function mirror(v, x) {
      var sel = p === v;
      var inner = '<rect x="' + (x - 34) + '" y="76" width="68" height="64" rx="10" fill="' + (sel ? 'url(#q-plateOn)' : 'url(#q-plate)') + '" stroke="' + (sel ? C.d : C.line) + '" stroke-width="' + (sel ? 2.5 : 1.4) + '"/>' +
        '<path d="M' + (x - 18) + ' ' + (v === 'L' ? 124 : 92) + 'L' + (x + 18) + ' ' + (v === 'L' ? 92 : 124) + '" stroke="' + (sel ? C.d : '#9FB6DA') + '" stroke-width="6" stroke-linecap="round"/>' +
        txt(x, 156, v, { size: 15, weight: 800, fill: sel ? C.d : C.text });
      return hs(v, o.label(v), sel, inner, [x - 38, 72, 76, 92]);
    }
    if (p) {
      var mx = p === 'L' ? 120 : 280, good = L.mirrorOk(p, port);
      var col = o.assist ? (good ? C.q : C.e) : C.d;
      g += '<path d="M' + sx + ' 56L' + mx + ' 108L200 146" fill="none" stroke="' + col + '" stroke-width="3"' + (o.assist && !good ? ' stroke-dasharray="6 6"' : ' class="flow" stroke-dasharray="8 4"') + '/>';
      if (o.assist) g += txt(200, 196, good ? '✓' : '✕', { size: 18, weight: 800, fill: col });
    }
    g += mirror('L', 120) + mirror('R', 280);
    return g;
  }

  function r7w(o) {
    var p = o.pick || null, s = o.state, ctx = o.ctx;
    var g = '';
    var walkIn = door(84, 64, 72, 104, '→ 08', p === 'walk', false, p === 'walk');
    g += hs('walk', o.label('walk'), p === 'walk', walkIn, [74, 58, 92, 136]);
    var px = 280, py = 112, portal = '';
    for (var i = 0; i < 4; i++) portal += '<ellipse cx="' + px + '" cy="' + py + '" rx="' + (22 + i * 11) + '" ry="' + (30 + i * 12) + '" fill="none" stroke="' + (p === 'jump' ? C.d : C.q) + '" stroke-width="2" opacity="' + (1 - i * 0.2) + '" class="spin" style="transform-origin:' + px + 'px ' + py + 'px;animation-duration:' + (6 + i * 3) + 's"/>';
    portal += '<ellipse cx="' + px + '" cy="' + py + '" rx="18" ry="26" fill="url(#q-glow)"/>' + txt(px, py + 5, '09', { size: 16, weight: 800 });
    portal += txt(px, 196, '⟿ 09', { size: 15, weight: 800, fill: p === 'jump' ? C.d : C.text });
    g += hs('jump', o.label('jump'), p === 'jump', portal, [222, 50, 116, 158]);
    if (o.assist && ctx) {
      var E = root.QRoomEngine, pw = E.power(s, ctx);
      var checks = [['5', pw !== 4 && pw !== 3], ['6', s.barrier === 'thin'], ['7', o.lab.mirrorOk(s.mirror, s.port)]];
      checks.forEach(function (c, i) { g += '<circle cx="' + (176 + i * 24) + '" cy="40" r="9" fill="' + (c[1] ? C.q : C.e) + '" opacity=".85"/>' + txt(176 + i * 24, 44, c[0], { size: 9, weight: 800, fill: C.ink }); });
    }
    return g;
  }

  function r9(o) {
    var p = o.pick || null, s = o.state;
    var g = '<rect x="96" y="34" width="132" height="140" rx="12" fill="#1A2740" stroke="#516A93" stroke-width="2"/>' +
      '<rect x="112" y="50" width="100" height="36" rx="6" fill="#070D19" stroke="' + C.line + '"/>' +
      txt(162, 76, p ? p.split('').join(' ') : '_ _', { size: 22, weight: 800, fill: p ? C.d : C.q }) +
      '<circle cx="162" cy="128" r="26" fill="none" stroke="' + C.d + '" stroke-width="3"/><path d="M162 108V148M142 128H182" stroke="' + C.d + '" stroke-width="3" class="spin" style="transform-origin:162px 128px;animation-duration:14s"/>';
    if (o.assist) g += '<g transform="rotate(-6 300 40)"><rect x="262" y="22" width="78" height="40" rx="3" fill="' + C.d + '"/>' + txt(301, 46, 'A' + s.a + ' · B' + s.b, { size: 12, weight: 800, fill: C.ink }) + '</g>';
    ['00', '01', '10', '11'].forEach(function (v, i) {
      var x = 250 + (i % 2) * 60, y = 76 + Math.floor(i / 2) * 56, sel = p === v;
      var inner = '<rect x="' + x + '" y="' + y + '" width="52" height="46" rx="10" fill="' + (sel ? 'url(#q-plateOn)' : 'url(#q-plate)') + '" stroke="' + (sel ? C.d : C.line) + '" stroke-width="' + (sel ? 2.5 : 1.4) + '"/>' +
        txt(x + 26, y + 29, v.split('').join(' '), { size: 16, weight: 800, fill: sel ? C.d : C.text });
      g += hs(v, o.label(v), sel, inner, [x - 3, y - 3, 58, 52]);
    });
    return g;
  }

  function r10(o) {
    var p = o.pick || null, lit = o.lit || [];
    var g = '<ellipse cx="200" cy="104" rx="110" ry="86" fill="url(#q-glow)" opacity="' + (p ? 0.9 : 0.4) + '"/>';
    var inner = '<rect x="150" y="34" width="100" height="140" rx="8" fill="#0D1628" stroke="' + (p ? C.d : C.q) + '" stroke-width="3"/>' +
      '<rect x="160" y="44" width="80" height="120" rx="4" fill="#14213A" stroke="#2C3E60"/>' +
      txt(200, 104, '10', { size: 38, weight: 800, fill: C.q, op: 0.9 }) + txt(200, 128, 'EXIT', { size: 12, weight: 800, fill: C.dim }) +
      '<circle cx="234" cy="108" r="4.5" fill="' + (p ? C.d : C.dim) + '"/>';
    g += hs('exit', o.label('exit'), p === 'exit', inner, [140, 28, 120, 152]);
    var pos = [[118, 52], [104, 104], [118, 156], [282, 52], [296, 104], [282, 156]];
    pos.forEach(function (q, i) {
      var st = lit[i];
      g += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="10" fill="' + (st === true ? C.q : st === false ? C.e : '#18243C') + '" stroke="' + C.line + '"/>' +
        txt(q[0], q[1] + 4, st === true ? '✓' : st === false ? '✕' : String(i + 1), { size: 10, weight: 800, fill: st == null ? C.dim : C.ink });
    });
    return g;
  }

  var ROOMS = { '1': r1, '2': function (o) { return rMeasure(o, 'A'); }, '3': r3, '4': r4, '5': r5, '6t': r6t, '6': r6, '7': r7, '7w': r7w, '8': function (o) { return rMeasure(o, 'B'); }, '9': r9, '10': r10 };

  /**
   * o: { step, state, pick, ctx, lab (rule table), assist, past, flat, predicted, lit[], label(v) }
   */
  function render(o) {
    var body = (ROOMS[o.step] || r10)(o);
    var cls = 'scene-svg' + (o.past ? ' is-past' : '') + (o.flat ? ' is-flat' : '');
    return '<svg class="' + cls + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">' +
      DEFS + shell(stepNo(o.step), o.flat, o.past) + '<g class="devices">' + body + '</g>' +
      (o.past ? '<rect width="' + W + '" height="' + H + '" fill="#BCA7FF" opacity=".07" pointer-events="none"/>' : '') + '</svg>';
  }

  /* ---------- causal map ---------- */
  var EDGES = [[1, 8], [1, 9], [2, 8], [2, 9], [3, 5], [3, 7], [4, 5], [5, 7], [6, 3], [6, 4], [7, 8], [7, 9], [8, 9], [9, 10], [3, 10], [5, 10], [1, 10]];
  function causalMap(o) {
    // o: { current (room), visited:Set-like array, skipped:[8], values: {room: text}, cause, past }
    var pos = {};
    for (var i = 1; i <= 10; i++) { var row = i <= 5 ? 0 : 1, col = row ? 10 - i : i - 1; pos[i] = [44 + col * 78, row ? 156 : 54]; }
    var g = '<svg class="map-svg" viewBox="0 0 400 210" role="img" aria-label="' + esc(o.title || '') + '">' + DEFS;
    EDGES.forEach(function (e) {
      var a = pos[e[0]], b = pos[e[1]], active = o.visited.indexOf(e[0]) >= 0;
      var col = e[0] === 6 ? C.t : C.q;
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + (a[1] === b[1] ? (a[1] < 100 ? -26 : 26) : 0);
      g += '<path d="M' + a[0] + ' ' + a[1] + 'Q' + mx + ' ' + my + ' ' + b[0] + ' ' + b[1] + '" fill="none" stroke="' + col + '" stroke-opacity="' + (active ? 0.6 : 0.14) + '" stroke-width="' + (active ? 1.6 : 1) + '"' + (e[0] === 6 ? ' stroke-dasharray="4 3"' : '') + '/>';
    });
    for (var n = 1; n <= 10; n++) {
      var p = pos[n], cur = o.current === n, vis = o.visited.indexOf(n) >= 0, skip = o.skipped.indexOf(n) >= 0, cause = o.cause === n;
      var stroke = cause ? C.e : cur ? C.d : skip ? C.t : vis ? C.q : C.line;
      g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (cur ? 19 : 16) + '" fill="' + (vis ? '#173033' : '#121B2D') + '" stroke="' + stroke + '" stroke-width="' + (cur || cause ? 3 : 2) + '"' + (skip ? ' stroke-dasharray="3 3"' : '') + '/>' +
        txt(p[0], p[1] + 5, String(n), { size: 13, weight: 800, fill: cur ? C.d : vis ? C.q : C.dim });
      if (o.values[n]) g += txt(p[0], p[1] + (n <= 5 ? 34 : -26), o.values[n], { size: 10, weight: 700, fill: C.d });
    }
    // 6T / 7W decision stages ride on rooms 6 and 7 as small badges
    [['T', 6, (o.sub || {}).T], ['W', 7, (o.sub || {}).W]].forEach(function (b) {
      var p = pos[b[1]], x = p[0] + 15, y = p[1] + 14, state = b[2];
      var col = state === 'cur' ? C.d : state === 'vis' ? (b[0] === 'T' ? C.t : C.q) : C.line;
      g += '<circle cx="' + x + '" cy="' + y + '" r="8.5" fill="#0E172B" stroke="' + col + '" stroke-width="' + (state === 'cur' ? 2.4 : 1.6) + '"/>' +
        txt(x, y + 3.5, b[0], { size: 9, weight: 800, fill: state ? col : C.dim });
    });
    return g + '</svg>';
  }

  root.QScenes = { render: render, causalMap: causalMap, stepNo: stepNo, COLORS: C };
})(typeof globalThis !== 'undefined' ? globalThis : this);
