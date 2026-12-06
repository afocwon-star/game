/* TORI'S REPAIR SHOP — all pictures, drawn from shapes (spec A5: the board is drawn from data, not painted).
 * Customers (24 animals + Tori), items, output widgets, part icons, the shop through four seasons, and watercolour
 * memory vignettes (a different hand from the bench — spec A5.4). Every function returns an SVG string. */
(function (root) {
  'use strict';
  var BRASS = '#FFD18E', MINT = '#8AF4D9', ROSE = '#FFB3BA', INK = '#090E1B', PANEL = '#121B2D';
  var uid = 0;
  function id(p) { uid += 1; return p + uid; }
  function svg(vb, body, cls, label) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"' + (cls ? ' class="' + cls + '"' : '') +
      (label ? ' role="img" aria-label="' + String(label).replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"') + '>' + body + '</svg>';
  }
  function c(x, y, r, f, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (extra || '') + '/>'; }
  function e(x, y, rx, ry, f, extra) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (extra || '') + '/>'; }
  function r(x, y, w, h, f, rr, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (rr ? ' rx="' + rr + '"' : '') + ' fill="' + f + '"' + (extra || '') + '/>'; }
  function p(d, f, extra) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (extra || '') + '/>'; }
  function ln(x1, y1, x2, y2, s, w, extra) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + s + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"' + (extra || '') + '/>'; }
  function st(s, w) { return ' stroke="' + s + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"'; }
  function shade(hex, k) { // k < 0 darker, k > 0 lighter
    var n = parseInt(hex.slice(1), 16), R = n >> 16, G = (n >> 8) & 255, B = n & 255;
    function f(v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); }
    return '#' + ((1 << 24) + (f(R) << 16) + (f(G) << 8) + f(B)).toString(16).slice(1);
  }

  /* ================= customers ================= */
  var EARS = {
    cat: 'pointy', fox: 'pointy', shiba: 'pointy', bat: 'bat', dog: 'floppy', rabbit: 'long', bear: 'round', raccoon: 'round', hamster: 'round',
    badger: 'small', otter: 'small', beaver: 'small', pig: 'pig', sheep: 'wool', deer: 'deer', goat: 'goat', horse: 'horse', seal: 'none', turtle: 'none',
    duck: 'bird', pelican: 'bird', penguin: 'bird', owl: 'owl', magpie: 'bird', parrot: 'bird'
  };
  var ACC = { misuk: 'glasses', bookstore: 'glasses', teacher: 'glasses', library: 'glasses', courier: 'cap', busdriver: 'cap', postman: 'cap', manager: 'cap', dj: 'phones', hall: 'bowtie', tori: 'monocle', cinema: 'scarf', florist: 'flower', jun: 'none', oldcouple: 'scarf' };
  function face(a, fur, mood, cx, cy) {
    var dark = shade(fur, -0.45), light = shade(fur, 0.55), o = '', ears = EARS[a] || 'round', bird = ears === 'bird' || ears === 'owl';
    // ears behind the head
    if (ears === 'pointy') o += p('M' + (cx - 30) + ' ' + (cy - 12) + ' L' + (cx - 24) + ' ' + (cy - 44) + ' L' + (cx - 6) + ' ' + (cy - 26) + 'Z', fur) + p('M' + (cx + 30) + ' ' + (cy - 12) + ' L' + (cx + 24) + ' ' + (cy - 44) + ' L' + (cx + 6) + ' ' + (cy - 26) + 'Z', fur) +
      p('M' + (cx - 25) + ' ' + (cy - 20) + ' L' + (cx - 22) + ' ' + (cy - 36) + ' L' + (cx - 12) + ' ' + (cy - 26) + 'Z', ROSE, ' opacity=".6"') + p('M' + (cx + 25) + ' ' + (cy - 20) + ' L' + (cx + 22) + ' ' + (cy - 36) + ' L' + (cx + 12) + ' ' + (cy - 26) + 'Z', ROSE, ' opacity=".6"');
    if (ears === 'bat') o += p('M' + (cx - 26) + ' ' + (cy - 10) + ' L' + (cx - 40) + ' ' + (cy - 50) + ' L' + (cx - 6) + ' ' + (cy - 28) + 'Z', fur) + p('M' + (cx + 26) + ' ' + (cy - 10) + ' L' + (cx + 40) + ' ' + (cy - 50) + ' L' + (cx + 6) + ' ' + (cy - 28) + 'Z', fur);
    if (ears === 'round') o += c(cx - 25, cy - 24, 11, fur) + c(cx + 25, cy - 24, 11, fur) + c(cx - 25, cy - 24, 6, dark, ' opacity=".5"') + c(cx + 25, cy - 24, 6, dark, ' opacity=".5"');
    if (ears === 'small') o += c(cx - 26, cy - 18, 7, fur) + c(cx + 26, cy - 18, 7, fur);
    if (ears === 'long') o += e(cx - 13, cy - 46, 8, 24, fur, ' transform="rotate(-8 ' + (cx - 13) + ' ' + (cy - 46) + ')"') + e(cx + 13, cy - 46, 8, 24, fur, ' transform="rotate(8 ' + (cx + 13) + ' ' + (cy - 46) + ')"') + e(cx - 13, cy - 44, 4, 17, ROSE, ' opacity=".6"') + e(cx + 13, cy - 44, 4, 17, ROSE, ' opacity=".6"');
    if (ears === 'pig') o += p('M' + (cx - 28) + ' ' + (cy - 14) + ' L' + (cx - 30) + ' ' + (cy - 38) + ' L' + (cx - 10) + ' ' + (cy - 28) + 'Z', shade(fur, -0.1)) + p('M' + (cx + 28) + ' ' + (cy - 14) + ' L' + (cx + 30) + ' ' + (cy - 38) + ' L' + (cx + 10) + ' ' + (cy - 28) + 'Z', shade(fur, -0.1));
    if (ears === 'deer' || ears === 'goat') o += e(cx - 34, cy - 14, 13, 6, fur, ' transform="rotate(-25 ' + (cx - 34) + ' ' + (cy - 14) + ')"') + e(cx + 34, cy - 14, 13, 6, fur, ' transform="rotate(25 ' + (cx + 34) + ' ' + (cy - 14) + ')"');
    if (ears === 'goat') o += p('M' + (cx - 12) + ' ' + (cy - 28) + ' C' + (cx - 20) + ' ' + (cy - 56) + ' ' + (cx - 40) + ' ' + (cy - 48) + ' ' + (cx - 34) + ' ' + (cy - 34), 'none', st('#cdbf9f', 6)) + p('M' + (cx + 12) + ' ' + (cy - 28) + ' C' + (cx + 20) + ' ' + (cy - 56) + ' ' + (cx + 40) + ' ' + (cy - 48) + ' ' + (cx + 34) + ' ' + (cy - 34), 'none', st('#cdbf9f', 6));
    if (ears === 'horse') o += p('M' + (cx - 16) + ' ' + (cy - 30) + ' L' + (cx - 14) + ' ' + (cy - 50) + ' L' + (cx - 4) + ' ' + (cy - 34) + 'Z', fur) + p('M' + (cx + 16) + ' ' + (cy - 30) + ' L' + (cx + 14) + ' ' + (cy - 50) + ' L' + (cx + 4) + ' ' + (cy - 34) + 'Z', fur);
    if (ears === 'owl') o += p('M' + (cx - 30) + ' ' + (cy - 16) + ' L' + (cx - 32) + ' ' + (cy - 42) + ' L' + (cx - 14) + ' ' + (cy - 28) + 'Z', dark) + p('M' + (cx + 30) + ' ' + (cy - 16) + ' L' + (cx + 32) + ' ' + (cy - 42) + ' L' + (cx + 14) + ' ' + (cy - 28) + 'Z', dark);
    // head
    var hw = ears === 'horse' ? 26 : 33, hh = ears === 'horse' ? 38 : 31;
    if (a === 'sheep') o += [-26, -13, 0, 13, 26].map(function (dx, i) { return c(cx + dx, cy - 28 + (i % 2) * 4, 12, '#ffffff'); }).join('') + c(cx - 32, cy - 8, 10, '#ffffff') + c(cx + 32, cy - 8, 10, '#ffffff');
    o += e(cx, cy, hw, hh, fur);
    if (a === 'horse') o += p('M' + (cx - 6) + ' ' + (cy - 40) + ' Q' + (cx + 10) + ' ' + (cy - 30) + ' ' + (cx + 4) + ' ' + (cy - 14), dark, '') + e(cx, cy + 20, 18, 14, light);
    // markings
    if (a === 'raccoon') o += e(cx - 13, cy - 2, 12, 8, dark) + e(cx + 13, cy - 2, 12, 8, dark);
    if (a === 'badger') o += p('M' + (cx - 5) + ' ' + (cy - 31) + ' L' + (cx + 5) + ' ' + (cy - 31) + ' L' + (cx + 4) + ' ' + (cy + 6) + ' L' + (cx - 4) + ' ' + (cy + 6) + 'Z', '#f2efe9') + e(cx - 18, cy + 4, 9, 13, '#f2efe9', ' opacity=".9"') + e(cx + 18, cy + 4, 9, 13, '#f2efe9', ' opacity=".9"');
    if (a === 'fox' || a === 'shiba') o += p('M' + (cx - 32) + ' ' + (cy + 2) + ' Q' + cx + ' ' + (cy + 40) + ' ' + (cx + 32) + ' ' + (cy + 2) + ' Q' + cx + ' ' + (cy + 14) + ' ' + (cx - 32) + ' ' + (cy + 2) + 'Z', '#fff7ee');
    if (a === 'penguin') o += e(cx, cy + 6, 22, 22, '#f6f2ea');
    if (a === 'magpie') o += e(cx, cy + 22, 18, 9, '#f6f2ea');
    if (a === 'owl') o += c(cx - 14, cy - 4, 13, light) + c(cx + 14, cy - 4, 13, light);
    if (a === 'deer') o += c(cx - 18, cy - 14, 2.4, light) + c(cx + 20, cy - 16, 2.4, light) + c(cx + 12, cy - 22, 2, light);
    if (a === 'turtle') o += c(cx - 12, cy - 14, 3, shade(fur, -0.2)) + c(cx + 10, cy - 18, 2.5, shade(fur, -0.2));
    if (['cat', 'dog', 'bear', 'hamster', 'otter', 'beaver', 'seal', 'rabbit', 'sheep', 'goat', 'deer', 'pig', 'bat', 'raccoon'].indexOf(a) >= 0 && a !== 'pig') o += e(cx, cy + 12, 15, 11, light);
    if (a === 'hamster') o += c(cx - 22, cy + 10, 10, light) + c(cx + 22, cy + 10, 10, light);
    // eyes
    var ey = cy - 3, ex = 13;
    if (mood === 'happy') o += p('M' + (cx - ex - 5) + ' ' + ey + ' Q' + (cx - ex) + ' ' + (ey - 6) + ' ' + (cx - ex + 5) + ' ' + ey, 'none', st('#1b1b24', 2.6)) + p('M' + (cx + ex - 5) + ' ' + ey + ' Q' + (cx + ex) + ' ' + (ey - 6) + ' ' + (cx + ex + 5) + ' ' + ey, 'none', st('#1b1b24', 2.6));
    else {
      o += c(cx - ex, ey, 4.2, '#1b1b24') + c(cx + ex, ey, 4.2, '#1b1b24') + c(cx - ex + 1.4, ey - 1.4, 1.3, '#fff') + c(cx + ex + 1.4, ey - 1.4, 1.3, '#fff');
      if (mood === 'worried') o += ln(cx - ex - 6, ey - 11, cx - ex + 4, ey - 8, '#1b1b24', 2) + ln(cx + ex + 6, ey - 11, cx + ex - 4, ey - 8, '#1b1b24', 2);
    }
    // nose / beak / mouth
    if (a === 'duck') o += e(cx, cy + 12, 16, 7, '#f2a33a');
    else if (a === 'pelican') o += p('M' + (cx - 6) + ' ' + (cy + 4) + ' L' + (cx + 34) + ' ' + (cy + 14) + ' Q' + (cx + 10) + ' ' + (cy + 34) + ' ' + (cx - 6) + ' ' + (cy + 14) + 'Z', '#f2b34a');
    else if (a === 'parrot') o += p('M' + (cx - 8) + ' ' + (cy + 4) + ' Q' + (cx + 4) + ' ' + (cy - 2) + ' ' + (cx + 10) + ' ' + (cy + 8) + ' Q' + (cx + 8) + ' ' + (cy + 20) + ' ' + (cx - 2) + ' ' + (cy + 16) + 'Z', '#f3d36b');
    else if (bird) o += p('M' + (cx - 6) + ' ' + (cy + 6) + ' L' + (cx + 6) + ' ' + (cy + 6) + ' L' + cx + ' ' + (cy + 15) + 'Z', '#f2b34a');
    else if (a === 'pig') o += e(cx, cy + 10, 12, 8, shade(fur, -0.12)) + c(cx - 4, cy + 10, 2, dark) + c(cx + 4, cy + 10, 2, dark);
    else {
      o += e(cx, cy + 7, 4.5, 3.2, '#2a2228');
      o += mood === 'worried' ? p('M' + (cx - 5) + ' ' + (cy + 17) + ' Q' + cx + ' ' + (cy + 13) + ' ' + (cx + 5) + ' ' + (cy + 17), 'none', st('#2a2228', 1.8))
        : p('M' + (cx - 7) + ' ' + (cy + 12) + ' Q' + (cx - 3) + ' ' + (cy + 17) + ' ' + cx + ' ' + (cy + 11) + ' Q' + (cx + 3) + ' ' + (cy + 17) + ' ' + (cx + 7) + ' ' + (cy + 12), 'none', st('#2a2228', 1.8));
      if (a === 'beaver') o += r(cx - 4, cy + 15, 8, 7, '#fff', 1.5);
      if (['cat', 'otter', 'seal', 'raccoon', 'hamster', 'rabbit'].indexOf(a) >= 0) o += ln(cx - 12, cy + 9, cx - 28, cy + 6, dark, 1.2) + ln(cx - 12, cy + 12, cx - 28, cy + 14, dark, 1.2) + ln(cx + 12, cy + 9, cx + 28, cy + 6, dark, 1.2) + ln(cx + 12, cy + 12, cx + 28, cy + 14, dark, 1.2);
      if (a === 'goat') o += p('M' + (cx - 5) + ' ' + (cy + 24) + ' L' + cx + ' ' + (cy + 40) + ' L' + (cx + 5) + ' ' + (cy + 24) + 'Z', '#e9e3d6');
    }
    o += c(cx - 22, cy + 8, 5, ROSE, ' opacity=".45"') + c(cx + 22, cy + 8, 5, ROSE, ' opacity=".45"');
    return o;
  }
  function accessory(kind, cx, cy, cloth) {
    switch (kind) {
      case 'glasses': return c(cx - 13, cy - 3, 8, 'none', st('#3a3340', 2)) + c(cx + 13, cy - 3, 8, 'none', st('#3a3340', 2)) + ln(cx - 5, cy - 3, cx + 5, cy - 3, '#3a3340', 2);
      case 'cap': return p('M' + (cx - 30) + ' ' + (cy - 18) + ' Q' + cx + ' ' + (cy - 50) + ' ' + (cx + 30) + ' ' + (cy - 18) + 'Z', cloth) + p('M' + (cx + 4) + ' ' + (cy - 20) + ' L' + (cx + 42) + ' ' + (cy - 16) + ' L' + (cx + 30) + ' ' + (cy - 22) + 'Z', shade(cloth, -0.3));
      case 'phones': return p('M' + (cx - 34) + ' ' + cy + ' Q' + cx + ' ' + (cy - 62) + ' ' + (cx + 34) + ' ' + cy, 'none', st('#2b2b38', 4)) + r(cx - 40, cy - 8, 10, 18, '#2b2b38', 4) + r(cx + 30, cy - 8, 10, 18, '#2b2b38', 4);
      case 'bowtie': return p('M' + cx + ' ' + (cy + 40) + ' L' + (cx - 12) + ' ' + (cy + 34) + ' L' + (cx - 12) + ' ' + (cy + 46) + 'Z M' + cx + ' ' + (cy + 40) + ' L' + (cx + 12) + ' ' + (cy + 34) + ' L' + (cx + 12) + ' ' + (cy + 46) + 'Z', '#a8423e');
      case 'monocle': return c(cx + 13, cy - 3, 9, 'rgba(180,230,255,.25)', st(BRASS, 2.4)) + ln(cx + 21, cy + 2, cx + 26, cy + 22, BRASS, 1.4);
      case 'scarf': return p('M' + (cx - 26) + ' ' + (cy + 30) + ' Q' + cx + ' ' + (cy + 42) + ' ' + (cx + 26) + ' ' + (cy + 30) + ' L' + (cx + 24) + ' ' + (cy + 40) + ' Q' + cx + ' ' + (cy + 52) + ' ' + (cx - 24) + ' ' + (cy + 40) + 'Z', shade(cloth, -0.15));
      case 'flower': return c(cx + 22, cy - 26, 5, '#f6a3b8') + c(cx + 28, cy - 22, 5, '#f6a3b8') + c(cx + 24, cy - 16, 5, '#f6a3b8') + c(cx + 18, cy - 19, 5, '#f6a3b8') + c(cx + 23, cy - 21, 3.4, '#ffe07a');
      default: return '';
    }
  }
  /* a customer portrait. mood: '' | 'happy' | 'worried' */
  function customer(cid, mood, label) {
    var C = root.TS_CONTENT.CUSTOMERS[cid] || root.TS_CONTENT.CUSTOMERS.tori, a = C.animal, cx = 60, cy = 62, o = '';
    if (cid === 'oldcouple') { // two ducks, side by side
      o += e(38, 128, 30, 22, C.cloth) + e(84, 128, 30, 22, shade(C.cloth, -0.2));
      o += '<g transform="translate(-20 6) scale(.86)">' + face('duck', '#f4f1e8', mood, 60, 70) + accessory('glasses', 60, 70) + '</g>';
      o += '<g transform="translate(30 10) scale(.82)">' + face('duck', '#ece7da', mood, 60, 70) + accessory('scarf', 60, 70, '#c98f8f') + '</g>';
      return svg('0 0 120 140', o, 'portrait', label);
    }
    if (a === 'turtle') o += e(cx, 132, 46, 26, '#5f7d52') + e(cx, 132, 34, 18, '#7d9a6a');
    o += e(cx, 134, 42, 26, C.cloth);
    if (cid === 'tori') o += p('M38 122 L82 122 L86 140 L34 140Z', '#a3774f') + r(52, 126, 16, 10, '#8b6240', 2); // apron + pocket
    o += face(a, C.fur, mood, cx, cy) + accessory(ACC[cid] || 'none', cx, cy, C.cloth);
    return svg('0 0 120 140', o, 'portrait', label);
  }

  /* ================= items (outside view) ================= */
  function clockFace(cx, cy, R, hh, mm, rim, stopped) {
    var o = c(cx, cy, R, '#fbf6ea', st(rim || BRASS, R / 8));
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; o += ln(cx + Math.sin(a) * R * 0.78, cy - Math.cos(a) * R * 0.78, cx + Math.sin(a) * R * 0.9, cy - Math.cos(a) * R * 0.9, '#4a3f35', 1.5); }
    var ha = (hh % 12 + mm / 60) * Math.PI / 6, ma = mm * Math.PI / 30;
    o += ln(cx, cy, cx + Math.sin(ha) * R * 0.5, cy - Math.cos(ha) * R * 0.5, '#2a2228', R / 10) + ln(cx, cy, cx + Math.sin(ma) * R * 0.75, cy - Math.cos(ma) * R * 0.75, stopped ? '#8a7f74' : '#2a2228', R / 16) + c(cx, cy, R / 12, BRASS);
    return o;
  }
  var ITEM = {
    watch: function () { return r(48, 10, 24, 100, '#8b5e3c', 8) + clockFace(60, 60, 26, 10, 9); },
    pocketwatch: function () { return p('M60 26 Q40 6 30 20', 'none', st(BRASS, 3)) + c(60, 30, 6, 'none', st(BRASS, 3)) + clockFace(60, 68, 32, 3, 0, '#e2b66a'); },
    fatherwatch: function () { return p('M60 24 Q84 4 92 22', 'none', st('#c9a25a', 3)) + c(60, 28, 6, 'none', st('#c9a25a', 3)) + c(60, 68, 34, '#c9a25a') + c(60, 68, 28, '#b38b44') + c(60, 68, 12, 'none', st('#e6c98a', 2)) + ln(28, 80, 92, 56, '#e6c98a', 1); },
    hallclock: function () { return r(34, 6, 52, 108, '#6b4a33', 6) + clockFace(60, 34, 20, 12, 0) + r(46, 62, 28, 44, '#2a1d14', 4) + ln(60, 64, 60, 94, BRASS, 2) + c(60, 96, 6, BRASS); },
    towerclock: function () { return p('M30 114 L36 34 L60 10 L84 34 L90 114Z', '#8a7a6a') + clockFace(60, 52, 18, 9, 45) + r(52, 84, 16, 30, '#5a4a3a', 8); },
    threeclocks: function () { return clockFace(26, 60, 18, 3, 0) + clockFace(60, 60, 18, 7, 0) + clockFace(94, 60, 18, 11, 30, '#8AF4D9'); },
    alarm: function () { return c(36, 26, 10, BRASS) + c(84, 26, 10, BRASS) + clockFace(60, 64, 34, 7, 0, '#e46f6f') + ln(40, 98, 32, 110, '#4a3f35', 4) + ln(80, 98, 88, 110, '#4a3f35', 4); },
    motherclock: function (s) { return p('M24 22 Q60 -6 96 22 L96 112 L24 112Z', '#5a3b28') + p('M30 26 Q60 4 90 26', 'none', st(BRASS, 2)) + clockFace(60, 44, 22, 4, 48, BRASS, s && s.stopped) + r(44, 72, 32, 36, '#24170f', 4) + ln(60, 74, 60, 98, BRASS, 2) + c(60, 100, 7, BRASS); },
    lighthouse: function () { return p('M44 114 L50 34 L70 34 L76 114Z', '#f3efe6') + r(47, 56, 26, 10, '#e46f6f') + r(45, 86, 30, 10, '#e46f6f') + r(46, 18, 28, 16, '#ffe9a8', 3) + p('M42 18 L60 6 L78 18Z', '#e46f6f') + p('M74 24 L118 10 L118 40Z', '#ffe9a8', ' opacity=".5"'); },
    radio: function () { return r(14, 30, 92, 64, '#9a6a45', 12) + r(22, 40, 42, 44, '#5a3b28', 6) + [46, 54, 62, 70, 78].map(function (y) { return ln(26, y, 60, y, '#7a5a40', 2); }).join('') + c(84, 52, 10, '#f3e3c3') + c(84, 78, 6, BRASS) + ln(84, 52, 90, 46, '#a33', 1.5); },
    nightradio: function () { return r(14, 34, 92, 60, '#2e3a55', 12) + r(22, 44, 50, 16, '#ffe9a8', 3) + ln(30, 52, 64, 52, '#a33', 1.5) + c(88, 70, 10, '#8AF4D9') + ln(96, 34, 110, 8, '#c9c9d6', 2); },
    transmitter: function () { return r(16, 40, 88, 56, '#47566e', 8) + ln(80, 40, 96, 6, '#c9c9d6', 3) + c(96, 6, 3, '#e46f6f') + r(24, 50, 40, 14, '#1d2433', 3) + c(84, 70, 8, '#d6d6e0') + p('M30 84 L40 76 L50 84 L60 76', 'none', st('#8AF4D9', 2)); },
    amp: function () { return r(20, 16, 80, 96, '#2b2b38', 8) + c(60, 48, 22, '#1b1b24', st('#555', 3)) + c(60, 48, 8, '#444') + c(60, 92, 12, '#1b1b24', st('#555', 3)) + c(32, 24, 3, '#e46f6f'); },
    pa: function () { return p('M26 50 L70 30 L70 90 L26 70Z', '#c9c9d6') + r(14, 50, 14, 20, '#9a9aaa', 2) + p('M80 44 Q92 60 80 76 M90 36 Q108 60 90 84', 'none', st('#8AF4D9', 3)); },
    cassette: function () { return r(12, 34, 96, 60, '#d6d1c4', 8) + r(26, 44, 68, 30, '#3a3340', 4) + c(44, 59, 8, '#f3efe6') + c(76, 59, 8, '#f3efe6') + r(30, 80, 60, 8, '#9a948c', 2); },
    phono: function () { return r(16, 74, 88, 30, '#7a4e30', 6) + e(54, 74, 34, 8, '#1b1b24') + c(54, 74, 4, '#e46f6f') + p('M84 70 L92 40 Q96 14 116 8', 'none', st(BRASS, 4)) + p('M100 4 Q124 10 112 28 Z', BRASS); },
    handheld: function () { return r(32, 10, 56, 100, '#7fa6d6', 12) + r(40, 20, 40, 34, '#c8e7a8', 3) + c(50, 74, 7, '#3a3a50') + c(74, 70, 5, '#e46f6f') + c(80, 80, 5, '#e46f6f'); },
    phone: function () { return p('M16 96 L28 50 L92 50 L104 96Z', '#1f1f28') + p('M14 40 Q60 10 106 40 L98 50 L22 50Z', '#2b2b38') + c(60, 76, 18, '#f3efe6') + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = i * 0.7 + 0.6; return c(60 + Math.cos(a) * 12, 76 + Math.sin(a) * 12, 2.4, '#2b2b38'); }).join(''); },
    toaster: function () { return r(16, 46, 88, 58, '#cfd6de', 16) + r(32, 36, 22, 14, '#e9b46a', 3) + r(62, 36, 22, 14, '#e9b46a', 3) + r(98, 64, 10, 6, '#555', 2) + ln(28, 92, 92, 92, '#aab3bd', 2); },
    fan: function () { return c(60, 46, 34, 'none', st('#9ab', 3)) + [0, 120, 240].map(function (d) { return e(60, 30, 9, 16, '#8AF4D9', ' transform="rotate(' + d + ' 60 46)"'); }).join('') + c(60, 46, 6, '#456') + r(56, 80, 8, 24, '#456') + e(60, 106, 24, 6, '#456'); },
    blender: function () { return p('M38 14 L82 14 L76 74 L44 74Z', 'rgba(170,220,230,.55)', st('#cfe', 2)) + r(34, 8, 52, 8, '#555', 3) + r(36, 74, 48, 36, '#e46f6f', 8) + c(60, 92, 6, '#fff'); },
    boiler: function () { return r(30, 10, 60, 100, '#e6e1d6', 12) + c(60, 40, 14, '#fff', st('#b55', 3)) + ln(60, 40, 68, 34, '#b55', 2) + r(44, 64, 32, 6, '#bbb', 2) + p('M50 112 L50 118 M70 112 L70 118', 'none', st('#777', 4)); },
    blanket: function () { return r(10, 40, 100, 58, '#d68f6b', 10) + [24, 40, 56, 72, 88].map(function (x) { return ln(x, 46, x, 92, '#c27a58', 2); }).join('') + r(84, 92, 22, 12, '#555', 3); },
    vending: function () { return r(24, 6, 72, 108, '#e46f6f', 8) + r(32, 14, 40, 60, '#f3efe6', 3) + [22, 36, 50, 64].map(function (y) { return r(36, y, 32, 8, '#8AF4D9', 2); }).join('') + r(78, 30, 12, 20, '#2b2b38', 2) + r(34, 86, 52, 14, '#2b2b38', 3); },
    thermostat: function () { return r(26, 20, 68, 80, '#f3efe6', 14) + c(60, 56, 24, '#fff', st('#d68f6b', 4)) + ln(60, 56, 72, 44, '#d33', 3) + r(42, 88, 36, 6, '#d68f6b', 3); },
    thermo: function () { return r(50, 8, 20, 90, '#fff', 10, st('#9ab', 2)) + c(60, 98, 14, '#e46f6f') + r(56, 40, 8, 58, '#e46f6f', 4) + [20, 32, 44, 56, 68].map(function (y) { return ln(72, y, 80, y, '#677', 1.5); }).join(''); },
    ballast: function () { return r(10, 40, 100, 16, '#f6f8e6', 8) + r(10, 40, 100, 16, 'none', 8, st('#cfd6de', 2)) + r(26, 70, 68, 30, '#7a8696', 6) + ln(60, 56, 60, 70, '#555', 3); },
    projector: function () { return c(36, 30, 18, '#2b2b38', st('#777', 3)) + c(80, 30, 18, '#2b2b38', st('#777', 3)) + r(20, 54, 80, 40, '#555b66', 8) + r(96, 64, 16, 18, '#777', 3) + p('M112 66 L120 56 L120 92 L112 80Z', '#ffe9a8', ' opacity=".6"'); },
    stamp: function () { return r(40, 10, 40, 20, '#8b5e3c', 6) + r(54, 30, 12, 40, '#aa8a6a') + r(30, 70, 60, 18, '#e46f6f', 4) + r(24, 96, 72, 12, '#f3efe6', 2) + p('M44 102 L52 98 L60 104 L70 98', 'none', st('#e46f6f', 2)); },
    sewing: function () { return p('M14 100 L14 30 Q14 18 26 18 L94 18 Q104 18 104 30 L104 60 L84 60 L84 40 L34 40 L34 100Z', '#2b2b38') + r(8, 100, 104, 12, '#8b5e3c', 3) + ln(92, 60, 92, 84, '#c9c9d6', 3) + c(30, 30, 7, BRASS) + ln(50, 28, 76, 28, BRASS, 2); },
    train: function () { return r(16, 46, 60, 40, '#e46f6f', 6) + r(70, 30, 30, 56, '#3a6ea5', 6) + r(76, 38, 18, 14, '#cfe8ff', 2) + r(24, 30, 12, 18, '#2b2b38') + c(32, 92, 11, '#2b2b38') + c(62, 92, 11, '#2b2b38') + c(88, 92, 11, '#2b2b38') + c(32, 92, 4, BRASS) + c(62, 92, 4, BRASS) + c(88, 92, 4, BRASS); },
    musicbox: function () { return r(16, 54, 88, 52, '#b77b52', 6) + p('M16 54 L30 20 L104 20 L104 54Z', '#c98d62') + c(60, 70, 4, BRASS) + e(60, 46, 10, 4, '#f6c1d0') + c(60, 38, 7, '#f6c1d0') + p('M104 76 L116 76 M112 70 L112 82', 'none', st(BRASS, 3)); },
    tree: function () { return p('M60 6 L96 52 L80 52 L106 90 L14 90 L40 52 L24 52Z', '#2e7d4f') + r(52, 90, 16, 20, '#6b4a33') + [[48, 40], [70, 46], [40, 70], [62, 74], [84, 70]].map(function (q, i) { return c(q[0], q[1], 4, ['#ffe07a', '#e46f6f', '#8AF4D9'][i % 3]); }).join('') + p('M60 0 L63 8 L72 8 L65 13 L68 22 L60 16 L52 22 L55 13 L48 8 L57 8Z', '#ffe07a'); },
    toolbox: function () { return r(12, 46, 96, 60, '#c0473b', 6) + r(12, 46, 96, 16, '#a33b31', 6) + p('M40 46 L40 30 L80 30 L80 46', 'none', st('#777', 5)) + c(60, 28, 6, '#ffe9a8') + r(54, 70, 12, 10, BRASS, 2); }
  };
  function item(itemId, s, label) { return svg('0 0 120 120', (ITEM[itemId] || ITEM.radio)(s || {}), 'item-art', label); }

  /* ================= output widgets (live during a test run) ================= */
  // v: value now (0–100), hit: a rising edge this tick, n: edges so far
  function widget(kind, v, hit, n) {
    var on = v > 0, o = '', k = Math.max(0, Math.min(100, v)) / 100, glow = on ? ' filter="url(#tsGlow)"' : '';
    switch (kind) {
      case 'hand': case 'pendulum':
        if (kind === 'pendulum') { var sw = on ? ((n % 2) ? 18 : -18) * k : 0; o = c(30, 10, 3, BRASS) + '<g transform="rotate(' + sw + ' 30 10)">' + ln(30, 10, 30, 42, BRASS, 2) + c(30, 46, 7, BRASS) + '</g>'; break; }
        o = c(30, 30, 24, '#fbf6ea', st(BRASS, 3)) + '<g transform="rotate(' + ((n || 0) * 30) + ' 30 30)">' + ln(30, 30, 30, 12, '#2a2228', 3) + '</g>' + c(30, 30, 3, BRASS) + (hit ? c(30, 30, 27, 'none', st(MINT, 2)) : ''); break;
      case 'bell': o = '<g transform="rotate(' + (hit ? 16 : 0) + ' 30 10)">' + p('M14 40 Q14 14 30 12 Q46 14 46 40Z', on ? BRASS : '#8a7a5a') + c(30, 44, 4, BRASS) + '</g>' + (hit ? p('M6 20 Q2 30 6 40 M54 20 Q58 30 54 40', 'none', st(MINT, 2)) : ''); break;
      case 'horn': o = p('M8 36 L36 22 L36 50Z', on ? BRASS : '#8a7a5a') + r(36, 26, 14, 20, '#7a6a4a', 3) + (on ? p('M44 18 Q54 36 44 54', 'none', st(MINT, 2)) : ''); break;
      case 'speaker': o = r(10, 12, 40, 48, '#2b2b38', 6) + c(30, 36, 14 + (on ? 2 * k : 0), '#1b1b24', st(on ? MINT : '#555', 3)) + c(30, 36, 4, '#555'); break;
      case 'motor': case 'pump': o = c(30, 30, 22, '#3a4a5e') + '<g class="' + (on ? 'spin' : '') + '" style="--spd:' + (on ? (1.6 - k * 1.2).toFixed(2) + 's' : '0s') + '">' + [0, 90, 180, 270].map(function (d) { return r(27, 10, 6, 16, on ? MINT : '#6a7a8e', 3, ' transform="rotate(' + d + ' 30 30)"'); }).join('') + '</g>' + c(30, 30, 5, BRASS); break;
      case 'lamp': case 'heater':
        var col = kind === 'heater' ? '#ff8a5c' : '#ffe9a8';
        o = (on ? c(30, 28, 26, col, ' opacity="' + (0.15 + 0.4 * k).toFixed(2) + '"') : '') + c(30, 28, 15, on ? col : '#4a4a58', glow) + r(24, 42, 12, 12, '#777', 2); break;
      case 'needle': o = p('M6 46 A24 24 0 0 1 54 46', 'none', st('#fbf6ea', 6)) + '<g transform="rotate(' + (-90 + 180 * k) + ' 30 46)">' + ln(30, 46, 30, 24, '#e46f6f', 3) + '</g>' + c(30, 46, 4, BRASS); break;
      case 'pop': o = r(10, 34, 40, 22, '#cfd6de', 6) + r(18, on ? 10 : 26, 24, 14, '#e9b46a', 3); break;
      case 'shutter': o = r(8, 12, 44, 36, '#2b2b38', 4) + r(8, 12, on ? 44 : 22, 36, on ? BRASS : '#555', 4); break;
      case 'coin': o = r(8, 8, 44, 30, '#e46f6f', 4) + r(20, 38, 20, 10, '#2b2b38', 2) + (hit || on ? c(30, 50, 7, BRASS, glow) : ''); break;
      case 'stamp': o = r(20, on ? 22 : 6, 20, 22, '#8b5e3c', 3) + r(8, 46, 44, 10, '#f3efe6', 2) + ((n || 0) > 0 ? c(30, 51, 4, '#e46f6f') : ''); break;
      case 'lid': o = c(30, 38, 18, '#c9a25a') + '<g transform="rotate(' + (on ? -70 : 0) + ' 12 30)">' + e(30, 30, 18, 6, '#e6c98a') + '</g>'; break;
      default: o = c(30, 30, 16, on ? MINT : '#444');
    }
    return svg('0 0 60 60', o, 'widget');
  }
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<filter id="tsGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    '<filter id="tsWash" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9"/><feGaussianBlur stdDeviation=".6"/></filter>' +
    '<filter id="tsPaper"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .08 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
    '</defs></svg>';

  /* ================= part icons ================= */
  var PART_ICON = {
    PWR: r(10, 12, 20, 22, BRASS, 3) + r(15, 8, 10, 5, BRASS, 1) + p('M22 15 L16 24 L21 24 L18 31 L25 21 L20 21Z', INK),
    RES: r(6, 16, 28, 10, '#d8c39a', 4) + ln(2, 21, 6, 21, '#aaa', 2) + ln(34, 21, 38, 21, '#aaa', 2) + [12, 18, 24].map(function (x, i) { return r(x, 16, 3, 10, ['#b44', '#333', '#c80'][i]); }).join(''),
    CAP: ln(4, 20, 16, 20, '#aaa', 2) + ln(24, 20, 36, 20, '#aaa', 2) + ln(16, 9, 16, 31, MINT, 3) + ln(24, 9, 24, 31, MINT, 3),
    GEAR: c(20, 20, 11, BRASS) + [0, 45, 90, 135, 180, 225, 270, 315].map(function (d) { return r(18, 4, 4, 7, BRASS, 1, ' transform="rotate(' + d + ' 20 20)"'); }).join('') + c(20, 20, 4, INK),
    SPR: p('M8 30 C8 14 32 14 32 22 C32 30 14 30 14 22 C14 16 26 16 26 22 C26 26 20 26 20 22', 'none', st(BRASS, 2.4)),
    TUBE: p('M12 32 L12 16 Q12 6 20 6 Q28 6 28 16 L28 32Z', 'rgba(255,210,150,.35)', st('#f0c98a', 2)) + ln(20, 14, 20, 28, '#ff9a5c', 2) + r(10, 32, 20, 4, '#777', 1),
    SW: ln(4, 26, 14, 26, '#aaa', 2) + ln(26, 26, 36, 26, '#aaa', 2) + c(14, 26, 2.5, '#ddd') + c(26, 26, 2.5, '#ddd') + ln(14, 26, 25, 15, MINT, 3),
    REL: r(8, 8, 24, 24, '#3a4a5e', 4) + p('M14 14 L26 14 L26 26', 'none', st(ROSE, 2.4)) + ln(14, 26, 20, 20, ROSE, 2.4),
    GAUGE: p('M6 28 A14 14 0 0 1 34 28', 'none', st('#fbf6ea', 4)) + ln(20, 28, 28, 16, '#e46f6f', 2.4) + c(20, 28, 2.5, BRASS),
    FUSE: r(6, 15, 28, 10, 'rgba(200,230,255,.3)', 5, st('#cde', 1.6)) + p('M8 20 Q12 14 16 20 Q20 26 24 20 Q28 14 32 20', 'none', st('#f0c98a', 1.6)),
    MIX: c(20, 20, 13, '#3a4a5e') + ln(20, 12, 20, 28, MINT, 3) + ln(12, 20, 28, 20, MINT, 3),
    TUNE: c(20, 20, 11, '#c0c4cc') + ln(13, 13, 27, 27, '#555', 3) + c(20, 20, 3, '#555')
  };
  function partIcon(pid, label) { return svg('0 0 40 40', PART_ICON[pid] || '', 'part-icon', label); }

  /* ================= the shop (S01), four seasons ================= */
  var SEASON_SKY = {
    spring: ['#f7d9e3', '#cfe9d6', '#f6a3b8'], summer: ['#bfe8f2', '#e9f6d0', '#4fb3c9'],
    autumn: ['#f6d2a9', '#e9c18f', '#d77a3d'], winter: ['#d9e4f2', '#f3f6fb', '#9fb6d6'], hidden: ['#2b3350', '#3e4a70', '#ffd18e']
  };
  function windowView(season, x, y, w, h) {
    var s = SEASON_SKY[season] || SEASON_SKY.spring, gid = id('sky'), o = '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s[0] + '"/><stop offset="1" stop-color="' + s[1] + '"/></linearGradient></defs>';
    o += r(x, y, w, h, 'url(#' + gid + ')');
    o += p('M' + x + ' ' + (y + h * 0.72) + ' Q' + (x + w * 0.3) + ' ' + (y + h * 0.6) + ' ' + (x + w * 0.6) + ' ' + (y + h * 0.7) + ' T' + (x + w) + ' ' + (y + h * 0.66) + ' L' + (x + w) + ' ' + (y + h) + ' L' + x + ' ' + (y + h) + 'Z', season === 'winter' ? '#ffffff' : season === 'autumn' ? '#c98a4a' : season === 'summer' ? '#5cb8cf' : '#9fd39a');
    var dots = '';
    for (var i = 0; i < 14; i++) {
      var dx = x + ((i * 37) % w), dy = y + ((i * 53) % (h * 0.7));
      if (season === 'spring') dots += e(dx, dy, 3, 2, '#f6a3b8', ' opacity=".85" class="drift" style="--d:' + (i % 5) + 's"');
      if (season === 'autumn') dots += p('M' + dx + ' ' + dy + ' l4 -3 l1 4 l4 1 l-4 2 l1 4 l-4 -2 l-3 3 l0 -4 l-4 -1 l4 -2Z', ['#d77a3d', '#e9b04a', '#b5552e'][i % 3], ' class="drift" style="--d:' + (i % 5) + 's"');
      if (season === 'winter') dots += c(dx, dy, 2.2, '#ffffff', ' class="drift" style="--d:' + (i % 5) + 's"');
    }
    if (season === 'summer') dots += c(x + w * 0.8, y + h * 0.2, h * 0.1, '#fff3b0') + p('M' + (x + w * 0.2) + ' ' + (y + h * 0.66) + ' l10 -12 l10 12Z', '#ffffff');
    return o + dots + r(x, y, w, h, 'none', 0, st('#6b4a33', 6)) + ln(x + w / 2, y, x + w / 2, y + h, '#6b4a33', 4) + ln(x, y + h / 2, x + w, y + h / 2, '#6b4a33', 4);
  }
  function shop(season, opts) {
    opts = opts || {};
    var o = r(0, 0, 640, 360, '#2a1f1a') + r(0, 0, 640, 250, '#3a2a20') + r(0, 250, 640, 110, '#4a3426');
    for (var i = 0; i < 8; i++) o += ln(i * 90, 250, i * 90 - 40, 360, '#3f2d22', 2);
    o += windowView(season, 40, 40, 200, 150);
    // shelves of clocks and radios
    o += r(280, 70, 220, 8, '#6b4a33') + r(280, 150, 220, 8, '#6b4a33');
    o += '<g transform="translate(286 22) scale(.4)">' + ITEM.alarm() + '</g><g transform="translate(340 30) scale(.36)">' + ITEM.radio() + '</g><g transform="translate(396 18) scale(.42)">' + ITEM.musicbox() + '</g><g transform="translate(450 24) scale(.4)">' + ITEM.pocketwatch() + '</g>';
    o += '<g transform="translate(290 104) scale(.38)">' + ITEM.phono() + '</g><g transform="translate(346 102) scale(.4)">' + ITEM.toaster() + '</g><g transform="translate(400 98) scale(.44)">' + ITEM.train() + '</g><g transform="translate(456 100) scale(.4)">' + ITEM.fan() + '</g>';
    // mother's clock on the wall (stopped until the end)
    o += '<g transform="translate(528 30) scale(.8)" class="' + (opts.fixed ? 'mclock-on' : 'mclock-off') + '">' + ITEM.motherclock({ stopped: !opts.fixed }) + '</g>';
    // counter and Tori
    o += '<g transform="translate(250 160) scale(.95)">' + customerInner('tori', opts.mood || 'happy') + '</g>';
    o += r(150, 240, 360, 26, '#8b5e3c', 4) + r(160, 266, 340, 70, '#6b4a33');
    o += '<g transform="translate(176 216) scale(.3)">' + ITEM.toolbox() + '</g>';
    o += c(470, 236, 6, BRASS) + r(452, 228, 36, 10, '#c9a25a', 3);
    return svg('0 0 640 360', o, 'shop-art', opts.label);
  }
  function customerInner(cid, mood) { var s = customer(cid, mood); return s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''); }

  /* ================= memory vignettes (watercolour) ================= */
  var MPAL = {
    spring: { sky: '#f6e3e8', ground: '#d9ead2', a: '#e89bb0', b: '#8cc49a', ink: '#6a5560' },
    summer: { sky: '#dcf0f3', ground: '#f3ecd0', a: '#5fb4c8', b: '#f0c75e', ink: '#4f6570' },
    autumn: { sky: '#f5e3cf', ground: '#e7cfae', a: '#d98a4e', b: '#a8693f', ink: '#6a5040' },
    winter: { sky: '#e6edf5', ground: '#f6f7fa', a: '#9fb6d6', b: '#c98f8f', ink: '#56627a' },
    hidden: { sky: '#e9e3f2', ground: '#efe6d6', a: '#c9a25a', b: '#7d8fc0', ink: '#5a5070' }
  };
  function fig(x, y, s, col, kind) { // a soft animal silhouette
    var o = e(x, y + 22 * s, 16 * s, 20 * s, col) + c(x, y, 13 * s, col);
    if (kind === 'otter') o += c(x - 9 * s, y - 9 * s, 4 * s, col) + c(x + 9 * s, y - 9 * s, 4 * s, col) + p('M' + (x + 12 * s) + ' ' + (y + 34 * s) + ' q' + (16 * s) + ' ' + (4 * s) + ' ' + (22 * s) + ' ' + (-8 * s), 'none', st(col, 5 * s));
    else if (kind === 'cat') o += p('M' + (x - 11 * s) + ' ' + (y - 6 * s) + ' l' + (2 * s) + ' ' + (-12 * s) + ' l' + (7 * s) + ' ' + (7 * s) + 'Z M' + (x + 11 * s) + ' ' + (y - 6 * s) + ' l' + (-2 * s) + ' ' + (-12 * s) + ' l' + (-7 * s) + ' ' + (7 * s) + 'Z', col);
    else if (kind === 'bird') o += p('M' + (x + 11 * s) + ' ' + y + ' l' + (8 * s) + ' ' + (3 * s) + ' l' + (-8 * s) + ' ' + (3 * s) + 'Z', '#e9a64a');
    else if (kind === 'rabbit') o += e(x - 5 * s, y - 18 * s, 3.5 * s, 10 * s, col) + e(x + 5 * s, y - 18 * s, 3.5 * s, 10 * s, col);
    else o += c(x - 9 * s, y - 9 * s, 4.5 * s, col) + c(x + 9 * s, y - 9 * s, 4.5 * s, col);
    return o;
  }
  function wash(P, k) {
    var g1 = id('w');
    return '<defs><radialGradient id="' + g1 + '" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="' + P.sky + '"/></radialGradient></defs>' +
      r(0, 0, 320, 180, 'url(#' + g1 + ')') +
      '<g filter="url(#tsWash)" opacity=".85">' + e(60 + k * 13 % 200, 40, 90, 34, P.a, ' opacity=".18"') + e(250 - k * 7 % 120, 60, 80, 30, P.b, ' opacity=".16"') + '</g>';
  }
  function ground(P, kind) {
    if (kind === 'sea') return '<g filter="url(#tsWash)">' + r(-10, 112, 340, 80, '#9cc7d6', 0, ' opacity=".75"') + p('M-10 118 Q40 110 90 118 T190 118 T330 116', 'none', st('#ffffff', 2)) + '</g>';
    if (kind === 'room') return '<g filter="url(#tsWash)">' + r(-10, 128, 340, 60, P.ground, 0, ' opacity=".9"') + r(-10, 0, 340, 128, P.sky, 0, ' opacity=".35"') + '</g>' + ln(0, 128, 320, 128, P.ink, 1, ' opacity=".25"');
    return '<g filter="url(#tsWash)">' + p('M-10 130 Q80 112 170 126 T330 120 L330 190 L-10 190Z', P.ground) + '</g>';
  }
  function windowSmall(P, x, y) { return r(x, y, 56, 44, '#fffaf0', 2, st(P.ink, 1.5) + ' opacity=".7"') + ln(x + 28, y, x + 28, y + 44, P.ink, 1, ' opacity=".5"') + ln(x, y + 22, x + 56, y + 22, P.ink, 1, ' opacity=".5"'); }
  function sky(P, kind) {
    if (kind === 'night' || kind === 'dark') return r(0, 0, 320, 180, '#2d3550', 0, ' opacity=".55"') + c(260, 34, 12, '#fff6d8', ' opacity=".8"');
    if (kind === 'dawn' || kind === 'morning') return e(160, 128, 120, 40, '#ffd9a8', ' opacity=".55"') + c(160, 122, 18, '#ffe7b8', ' opacity=".9"');
    if (kind === 'sunset') return e(160, 120, 180, 60, '#f4a27a', ' opacity=".45"') + c(220, 108, 16, '#f7c08a');
    return '';
  }
  function particles(kind, n) {
    var o = '';
    for (var i = 0; i < (n || 22); i++) {
      var x = (i * 47) % 320, y = (i * 31) % 120;
      if (kind === 'rain') o += ln(x, y, x - 4, y + 10, '#7d9fc0', 1.2, ' opacity=".55"');
      if (kind === 'snow') o += c(x, y, 1.8, '#ffffff', ' opacity=".95"');
      if (kind === 'petal') o += e(x, y, 2.4, 1.5, '#f2a7bb', ' opacity=".8"');
      if (kind === 'leaf') o += e(x, y, 2.6, 1.6, '#d98a4e', ' opacity=".8"');
    }
    return o;
  }
  /* each memory picture: a setting + a subject; unknown keys fall back to a quiet object */
  var SET = {
    sea: 'sea', waves: 'sea', lighthouse: 'sea', boats: 'sea', beam: 'sea', stage: 'sea', fireworks: 'sea', antarctic: 'sea', pool: 'sea',
    kitchen: 'room', cafe: 'room', salon: 'room', barber: 'room', bookshop: 'room', classroom: 'room', library: 'room', studio: 'room', workshop: 'room',
    hall: 'room', shop: 'room', nightstore: 'room', postoffice: 'room', cinema: 'room', hospital: 'room', school: 'room', garage: 'room', window: 'room',
    emptyseat: 'room', chair: 'room', door: 'room', quiet: 'room', lap: 'room', lesson: 'room', writer: 'room', feet: 'room', clap: 'room', hug: 'room', fan: 'room', night: 'room'
  };
  var SUBJ = {
    // places
    busstop: function (P) { return ln(220, 60, 220, 130, P.ink, 3) + r(206, 50, 28, 16, P.a, 3) + fig(150, 98, 0.9, P.b, 'cat'); },
    hall: function (P) { return p('M70 128 L70 70 L160 40 L250 70 L250 128Z', '#efe4d4', st(P.ink, 1.5)) + c(160, 76, 14, '#fffaf0', st(P.a, 3)); },
    tower: function (P) { return p('M140 130 L146 40 L160 24 L174 40 L180 130Z', '#e6dccb', st(P.ink, 1.5)) + c(160, 56, 9, '#fffaf0', st(P.a, 2)); },
    view: function (P) { return p('M0 130 Q60 100 120 120 T240 110 T320 120', 'none', st(P.b, 3)) + [40, 90, 150, 210, 270].map(function (x) { return r(x, 104, 14, 16, '#efe4d4', 1, st(P.ink, 1)); }).join('') + fig(160, 60, 0.8, P.ink, 'otter'); },
    sea: function (P) { return SUBJ.boats(P) + p('M0 140 q40 -8 80 0 t80 0 t80 0 t80 0', 'none', st('#ffffff', 2)) + c(250, 40, 14, '#fff2b8', ' opacity=".8"'); },
    waves: function (P) { return [118, 132, 146].map(function (y, i) { return p('M-10 ' + y + ' q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0', 'none', st(i ? '#ffffff' : P.a, 2.4)); }).join('') + fig(160, 88, 0.7, '#8b5e3c', 'otter'); },
    lighthouse: function (P) { return p('M196 112 L202 40 L218 40 L224 112Z', '#fffaf0', st(P.ink, 1.5)) + r(200, 60, 22, 8, '#e48a8a') + p('M220 46 L320 20 L320 70Z', '#fff2b8', ' opacity=".6"'); },
    hill: function (P) { return p('M0 140 Q120 60 320 120 L320 190 L0 190Z', P.b, ' opacity=".5"') + p('M180 86 l12 -10 l12 10 v14 h-24Z', '#efe4d4', st(P.ink, 1)); },
    hillhouse: function (P) { return p('M0 140 Q140 70 320 128 L320 190 L0 190Z', P.b, ' opacity=".45"') + p('M140 88 l22 -18 l22 18 v24 h-44Z', '#efe4d4', st(P.ink, 1)) + r(156, 98, 10, 14, P.a); },
    square: function (P) { return ITEMG('tree', 120, 30, 0.8) + fig(90, 104, 0.6, P.a) + fig(236, 104, 0.6, P.b, 'rabbit'); },
    city: function (P) { return [30, 70, 110, 150, 190, 230, 270].map(function (x, i) { return r(x, 70 - (i % 3) * 18, 30, 60 + (i % 3) * 18, '#cfd6e2', 1, ' opacity=".8"'); }).join(''); },
    festival: function (P) { return [40, 100, 160, 220, 280].map(function (x, i) { return c(x, 40 + (i % 2) * 6, 7, [P.a, P.b, '#ffe07a'][i % 3]); }).join('') + p('M20 36 Q160 70 300 36', 'none', st(P.ink, 1)) + fig(120, 100, 0.7, P.b, 'cat') + fig(200, 100, 0.7, P.a); },
    pool: function (P) { return r(40, 120, 240, 40, '#9cd6e6', 4) + ITEMG('ballast', 120, 20, 0.6); },
    nightstore: function (P) { return r(80, 56, 160, 72, '#fff8d8', 3, st(P.ink, 1.5)) + [96, 130, 164, 198].map(function (x) { return r(x, 72, 24, 40, P.a, 2, ' opacity=".5"'); }).join(''); },
    postoffice: function (P) { return r(90, 60, 140, 68, '#efe4d4', 3, st(P.ink, 1.5)) + r(150, 84, 20, 44, P.a) + p('M110 70 l14 10 l14 -10Z', 'none', st('#c0473b', 2)); },
    garage: function (P) { return r(70, 60, 180, 68, '#e6dccb', 3, st(P.ink, 1.5)) + ITEMG('bus', 110, 66, 0.9); },
    bus: function (P) { return r(80, 80, 150, 44, '#f0c75e', 8, st(P.ink, 1.2)) + [96, 126, 156, 186].map(function (x) { return r(x, 88, 22, 14, '#e6f4ff', 2); }).join('') + c(110, 126, 9, P.ink) + c(200, 126, 9, P.ink); },
    stage: function (P) { return r(60, 100, 200, 16, '#a8693f') + [100, 140, 180, 220].map(function (x) { return fig(x, 70, 0.55, P.ink, x % 80 ? 'bird' : ''); }).join(''); },
    cinema: function (P) { return r(60, 30, 200, 80, '#fffaf0', 2, ' opacity=".8"') + [70, 110, 150, 190, 230].map(function (x) { return r(x, 124, 26, 18, '#b5552e', 4, ' opacity=".7"'); }).join(''); },
    antarctic: function (P) { return p('M40 120 L90 70 L140 120Z M150 120 L210 56 L270 120Z', '#ffffff', st('#9fb6d6', 1.5)) + fig(220, 112, 0.5, '#2e3440', 'bird'); },
    library: function (P) { return [70, 110, 150, 190, 230].map(function (x, i) { return r(x, 50, 30, 78, '#efe4d4', 1, st(P.ink, 1)) + r(x + 4, 56 + (i % 3) * 8, 6, 30, P.a, 1); }).join(''); },
    classroom: function (P) { return r(70, 34, 180, 70, '#58745e', 3) + ln(90, 60, 170, 60, '#ffffff', 2, ' opacity=".7"') + fig(110, 116, 0.5, P.a) + fig(160, 116, 0.5, P.b, 'rabbit'); },
    school: function (P) { return r(80, 56, 160, 72, '#efe4d4', 2, st(P.ink, 1.2)) + c(160, 72, 8, '#fffaf0', st(P.a, 2)) + fig(120, 112, 0.6, P.a); },
    hospital: function (P) { return r(90, 60, 140, 70, '#ffffff', 3, st(P.ink, 1.2)) + r(152, 70, 16, 40, '#e48a8a') + r(140, 82, 40, 16, '#e48a8a'); },
    studio: function (P) { return r(110, 60, 100, 50, '#3a3f55', 4) + c(140, 72, 6, '#e48a8a') + ITEMG('mic', 180, 30, 0.6); },
    cafe: function (P) { return windowSmall(P, 132, 34) + r(110, 104, 100, 8, '#a8693f') + e(150, 100, 8, 5, '#ffffff'); },
    salon: function (P) { return r(120, 30, 60, 76, '#e6f4ff', 30, st(P.ink, 1.5)) + fig(150, 92, 0.7, P.b, 'cat'); },
    barber: function (P) { return r(70, 30, 12, 70, '#ffffff', 6, st(P.ink, 1)) + p('M70 40 L82 52 M70 56 L82 68 M70 72 L82 84', 'none', st('#e48a8a', 3)) + ITEMG('radio', 150, 50, 0.7); },
    bookshop: function (P) { return [90, 120, 150, 180, 210].map(function (x, i) { return r(x, 70 - i % 2 * 6, 22, 58 + i % 2 * 6, [P.a, P.b, '#efe4d4'][i % 3], 1, ' opacity=".8"'); }).join(''); },
    workshop: function (P) { return r(80, 100, 160, 10, '#a8693f') + ITEMG('wrench', 110, 60, 0.6) + ITEMG('gears', 180, 52, 0.6); },
    kitchen: function (P) { return r(90, 92, 140, 36, '#efe4d4', 3, st(P.ink, 1)) + ITEMG('kettle', 140, 52, 0.7); },
    shop: function (P) { return r(70, 70, 180, 58, '#efe4d4', 3, st(P.ink, 1.2)) + [96, 140, 184].map(function (x) { return e(x, 92, 16, 10, '#ffffff', st(P.ink, 1)); }).join(''); },
    window: function (P) { return windowSmall(P, 132, 40); },
    door: function (P) { return r(140, 40, 50, 88, '#a8693f', 3) + c(182, 86, 3, '#ffd18e') + ITEMG('bell', 136, 22, 0.4); },
    emptyseat: function (P) { return [90, 130, 170, 210].map(function (x) { return r(x, 104, 30, 24, '#b5552e', 5, ' opacity=".7"'); }).join('') + fig(150, 86, 0.6, P.ink); },
    chair: function (P) { return r(140, 92, 40, 8, '#a8693f') + r(140, 60, 6, 70, '#a8693f') + r(176, 100, 4, 30, '#a8693f'); },
    // people
    two: function (P) { return fig(140, 86, 0.9, P.a, 'cat') + fig(186, 86, 0.9, P.b); },
    couple: function (P) { return fig(140, 86, 0.9, P.a) + fig(184, 86, 0.9, P.b, 'cat'); },
    laugh: function (P) { return fig(130, 86, 0.9, P.a) + fig(190, 86, 0.9, P.b, 'cat') + p('M110 50 q6 -8 12 0 M200 50 q6 -8 12 0', 'none', st(P.ink, 1.5)); },
    smile: function (P) { return fig(160, 84, 1, P.a, 'cat') + p('M150 78 q10 8 20 0', 'none', st('#fffaf0', 2)); },
    grin: function (P) { return fig(160, 84, 1, '#a8693f') + r(156, 88, 8, 6, '#ffffff'); },
    kids: function (P) { return [110, 150, 190, 230].map(function (x, i) { return fig(x, 100, 0.55, [P.a, P.b, '#9fb6d6', '#e9b04a'][i], i % 2 ? 'rabbit' : ''); }).join(''); },
    child: function (P) { return fig(170, 100, 0.6, P.a) + fig(130, 86, 0.9, P.b); },
    friends: function (P) { return [120, 160, 200].map(function (x, i) { return fig(x, 90, 0.75, [P.a, P.b, '#9fb6d6'][i], i === 1 ? 'cat' : ''); }).join(''); },
    choir: function (P) { return [90, 130, 170, 210, 250].map(function (x, i) { return fig(x, 92, 0.55, ['#d8d0c4', '#c9c0b4'][i % 2], i % 2 ? 'bird' : ''); }).join(''); },
    neighbors: function (P) { return [100, 150, 200, 250].map(function (x, i) { return fig(x, 94, 0.6, [P.a, P.b, '#9fb6d6', '#e9b04a'][i]); }).join(''); },
    queue: function (P) { return [70, 110, 150, 190, 230, 270].map(function (x, i) { return fig(x, 96, 0.5, [P.a, P.b][i % 2]); }).join(''); },
    grandpa: function (P) { return fig(150, 82, 1, '#c9c0b4') + ln(176, 80, 182, 128, P.ink, 2); },
    grandma: function (P) { return fig(160, 82, 1, '#c9c0b4', 'cat') + c(156, 82, 5, 'none', st(P.ink, 1)) + c(168, 82, 5, 'none', st(P.ink, 1)); },
    granddaughter: function (P) { return fig(130, 84, 0.9, '#c9c0b4', 'cat') + fig(190, 100, 0.6, P.a, 'cat'); },
    father: function (P) { return fig(130, 80, 1, P.ink) + fig(180, 104, 0.5, P.a); },
    mother: function (P) { return fig(160, 80, 1, '#8b5e3c', 'otter') + p('M144 104 L176 104 L180 130 L140 130Z', '#a3774f'); },
    otter: function (P) { return fig(160, 82, 1, '#8b5e3c', 'otter'); },
    keeper: function (P) { return fig(150, 82, 1, '#c9c0b4') + r(134, 64, 32, 8, '#3a3f55', 2); },
    parrot: function (P) { return fig(160, 82, 0.9, '#5cc36b', 'bird'); },
    writer: function (P) { return fig(140, 84, 0.9, '#efe8dc') + r(170, 104, 50, 6, '#a8693f') + r(176, 96, 26, 8, '#ffffff'); },
    hug: function (P) { return fig(150, 86, 0.9, P.a, 'rabbit') + r(140, 98, 22, 16, '#fffaf0', 2); },
    clap: function (P) { return fig(130, 84, 1, '#8b5e3c', 'otter') + fig(196, 100, 0.6, '#a3774f', 'otter') + p('M110 60 l-6 -6 M114 56 l-2 -8 M106 66 l-8 -2', 'none', st(P.ink, 1.5)); },
    lap: function (P) { return fig(150, 80, 1, '#c9c0b4') + ITEMG('train', 150, 96, 0.4); },
    wave: function (P) { return fig(220, 86, 0.9, '#c9c0b4') + p('M236 70 l12 -16', 'none', st('#c9c0b4', 5)); },
    tear: function (P) { return fig(160, 80, 1, '#ddd6c8') + e(170, 84, 2, 3.5, '#9cc7d6'); },
    feet: function (P) { return ITEMG('kettle', 120, 70, 0.5) + e(170, 120, 40, 8, '#9cc7d6', ' opacity=".7"') + fig(150, 80, 0.7, '#f4f1e8', 'bird') + fig(200, 80, 0.7, '#ece7da', 'bird'); },
    together: function (P) { return ITEMG('threeclocks', 100, 40, 0.8); },
    voice: function (P) { return ITEMG('radio', 120, 46, 0.8) + p('M230 70 q10 14 0 28 M244 62 q16 22 0 44', 'none', st(P.a, 2)); },
    lesson: function (P) { return fig(130, 84, 0.9, '#7d5a3e') + fig(190, 90, 0.8, '#8b5e3c', 'otter') + ITEMG('gears', 150, 100, 0.3); },
    quiet: function (P) { return ITEMG('flowers', 130, 60, 0.8); },
    waiting: function (P) { return ITEMG('castle', 170, 30, 0.7) + fig(130, 104, 0.5, '#e6c08e'); },
    departure: function (P) { return ITEMG('bus', 140, 70, 0.7) + fig(100, 100, 0.5, '#e6c08e'); },
    runners: function (P) { return [100, 150, 200].map(function (x, i) { return fig(x, 96, 0.55, [P.a, P.b, '#9fb6d6'][i]); }).join('') + ln(40, 128, 280, 128, P.ink, 1); },
    finish: function (P) { return r(250, 50, 4, 80, P.ink) + r(254, 50, 30, 16, '#fffaf0', 0, st(P.ink, 1)) + fig(200, 96, 0.6, P.a, 'cat'); },
    village: function (P) { return [60, 120, 180, 240].map(function (x) { return p('M' + x + ' 120 l18 -16 l18 16 v12 h-36Z', '#efe4d4', st(P.ink, 1)); }).join('') + ITEMG('pa', 140, 30, 0.4); },
    name: function (P) { return r(80, 40, 160, 90, '#e6dccb', 2) + p('M120 80 q10 -14 20 0 t20 0 M170 96 q6 -8 12 0', 'none', st(P.ink, 2)); },
    carve: function (P) { return r(80, 40, 160, 90, '#e6dccb', 2) + p('M110 76 q10 -14 20 0 t20 0', 'none', st(P.ink, 2)) + p('M170 100 q5 -6 10 0', 'none', st(P.a, 2)) + ln(190, 110, 206, 92, '#777', 3); },
    wishes: function (P) { return ITEMG('paperstars', 100, 30, 0.9); },
    steam: function (P) { return ITEMG('kettle', 130, 60, 0.8) + p('M160 50 q-8 -10 0 -20 q8 -10 0 -20', 'none', st('#ffffff', 3)); },
    breeze: function (P) { return p('M60 60 q40 -10 80 0 t80 0 M80 90 q40 -10 80 0 t80 0', 'none', st(P.a, 2)) + ITEMG('fan', 130, 40, 0.6); },
    boats: function (P) { return [90, 170, 240].map(function (x) { return p('M' + x + ' 118 l30 0 l-6 8 l-18 0Z', '#a8693f') + p('M' + (x + 15) + ' 116 l0 -26 l14 22Z', '#fffaf0'); }).join(''); },
    beam: function (P) { return SUBJ.lighthouse(P) + p('M210 48 L0 10 L0 70Z', '#fff2b8', ' opacity=".5"'); },
    fireworks: function (P) { return [[90, 40, P.a], [170, 30, P.b], [240, 46, '#ffe07a']].map(function (q) { var o = ''; for (var k = 0; k < 10; k++) { var a = k * Math.PI / 5; o += ln(q[0], q[1], q[0] + Math.cos(a) * 18, q[1] + Math.sin(a) * 18, q[2], 2); } return o; }).join(''); },
    dawn: function (P) { return ITEMG('toaster', 150, 60, 0.6); },
    morning: function (P) { return ITEMG('door', 140, 30, 1) + fig(110, 96, 0.6, P.a); },
    sunset: function (P) { return ITEMG('bus', 120, 74, 0.6); },
    night: function (P) { return ITEMG('fan', 150, 46, 0.6) + fig(120, 100, 0.6, '#f4f1e8', 'bird') + fig(200, 100, 0.6, '#ece7da', 'bird'); },
    dark: function (P) { return r(40, 120, 240, 40, '#5b7d8e', 4) + fig(170, 104, 0.5, P.a); },
    rain: function (P) { return ITEMG('door', 140, 40, 0.8); },
    snow: function (P) { return ITEMG('hallclock', 140, 26, 0.8); },
    summer: function (P) { return c(250, 40, 18, '#ffe9a8') + ITEMG('fan', 130, 40, 0.7); },
    screen: function (P) { return ITEMG('handheld', 140, 30, 0.8); },
    castle: function (P) { return p('M110 128 L110 70 L130 70 L130 60 L150 60 L150 70 L170 70 L170 60 L190 60 L190 70 L210 70 L210 128Z', '#efe4d4', st(P.ink, 1.5)) + r(150, 96, 20, 32, P.a, 10); },
    flowers: function (P) { return [100, 130, 160, 190, 220].map(function (x, i) { return ln(x, 128, x, 92 - i % 2 * 10, '#6aa06a', 2) + c(x, 90 - i % 2 * 10, 8, ['#f6a3b8', '#ffe07a', '#e48a8a'][i % 3]); }).join(''); },
    paperstars: function (P) { return SUBJ.square(P) + [[110, 70], [150, 54], [190, 76]].map(function (q) { return p('M' + q[0] + ' ' + (q[1] - 8) + ' l3 6 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1Z', '#fffaf0', st(P.ink, 0.8)); }).join(''); },
    lights: function (P) { return ITEMG('tree', 120, 20, 0.9) + [96, 140, 184].map(function (x) { return c(x + 20, 80, 14, '#fff2b8', ' opacity=".5"'); }).join(''); },
    light: function (P) { return c(160, 80, 40, '#fff2b8', ' opacity=".6"') + ITEMG('lamp', 144, 60, 0.6); },
    stoppedclock: function (P) { return ITEMG('motherclock', 120, 10, 1.2, { stopped: true }); },
    note: function (P) { return r(110, 40, 100, 80, '#fffaf0', 3, st(P.ink, 1)) + [56, 70, 84, 98].map(function (y) { return ln(122, y, 196, y, P.ink, 1, ' opacity=".5"'); }).join(''); },
    gift: function (P) { return r(130, 70, 60, 46, P.a, 3) + r(156, 70, 8, 46, P.b) + r(130, 86, 60, 8, P.b) + p('M160 70 q-16 -16 -20 0 M160 70 q16 -16 20 0', 'none', st(P.b, 3)); },
    cake: function (P) { return r(120, 80, 80, 40, '#fff3e6', 6, st(P.ink, 1)) + r(120, 80, 80, 10, P.a, 4) + [140, 160, 180].map(function (x) { return r(x - 2, 64, 4, 16, '#9fb6d6') + e(x, 60, 3, 5, '#ffcf6b'); }).join(''); },
    butter: function (P) { return e(160, 104, 60, 14, '#ffffff', st(P.ink, 1)) + r(128, 84, 60, 20, '#f1d39a', 4) + r(140, 78, 26, 8, '#ffe9a8', 2); },
    candy: function (P) { return [[130, 90, P.a], [170, 84, P.b], [200, 96, '#ffe07a']].map(function (q) { return c(q[0], q[1], 10, q[2]) + p('M' + (q[0] - 10) + ' ' + q[1] + ' l-8 -6 l0 12Z M' + (q[0] + 10) + ' ' + q[1] + ' l8 -6 l0 12Z', q[2]); }).join(''); },
    coin: function (P) { return c(160, 90, 22, '#f0c75e', st('#c9a25a', 3)) + c(160, 90, 12, 'none', st('#c9a25a', 1.5)); },
    bowls: function (P) { return [120, 160, 200].map(function (x) { return p('M' + (x - 18) + ' 96 q18 26 36 0Z', '#fffaf0', st(P.ink, 1)) + e(x, 96, 16, 4, '#f3ecd0'); }).join(''); },
    recipe: function (P) { return SUBJ.note(P) + c(186, 54, 8, P.a); },
    letter: function (P) { return r(110, 56, 100, 64, '#fffaf0', 2, st(P.ink, 1)) + p('M110 56 l50 34 l50 -34', 'none', st(P.ink, 1)); },
    letters: function (P) { return SUBJ.letter(P) + r(126, 44, 100, 64, '#fffaf0', 2, st(P.ink, 0.8) + ' opacity=".6"'); },
    postcard: function (P) { return r(100, 50, 120, 76, '#fffaf0', 2, st(P.ink, 1)) + r(190, 56, 22, 26, P.a, 1) + ITEMG('lighthouse', 104, 60, 0.4); },
    ledger: function (P) { return r(90, 40, 140, 90, '#fffaf0', 2, st(P.ink, 1)) + ln(160, 40, 160, 130, P.ink, 1) + [56, 70, 84, 98, 112].map(function (y) { return ln(100, y, 150, y, P.ink, 1, ' opacity=".4"') + ln(170, y, 220, y, P.ink, 1, ' opacity=".4"'); }).join('') + p('M196 110 q6 6 12 0', 'none', st(P.a, 2)); },
    manuscript: function (P) { return SUBJ.note(P) + r(116, 46, 100, 80, '#fffaf0', 3, st(P.ink, 0.6) + ' opacity=".5"'); },
    notebook: function (P) { return r(110, 44, 100, 80, '#fffaf0', 3, st(P.ink, 1)) + c(180, 70, 12, 'none', st('#e48a8a', 2)); },
    photo: function (P) { return r(116, 40, 90, 80, '#fffaf0', 2, st(P.ink, 1)) + r(124, 48, 74, 54, '#d9c9b0') + fig(146, 70, 0.5, '#8a6a52') + fig(176, 70, 0.5, '#8b5e3c', 'otter'); },
    books: function (P) { return [110, 140, 170].map(function (x, i) { return r(x, 70 + i * 6, 26, 50 - i * 6, [P.a, P.b, '#efe4d4'][i], 2, st(P.ink, 1)); }).join(''); },
    scissors: function (P) { return c(140, 100, 9, 'none', st(P.ink, 2.5)) + c(170, 100, 9, 'none', st(P.ink, 2.5)) + ln(146, 94, 190, 50, '#9aa2ad', 4) + ln(164, 94, 120, 50, '#9aa2ad', 4); },
    apron: function (P) { return p('M130 40 L190 40 L200 130 L120 130Z', '#a3774f') + r(140, 90, 26, 20, '#8b6240', 2) + p('M130 40 q30 -20 60 0', 'none', st('#8b6240', 3)); },
    wrench: function (P) { return ln(120, 120, 196, 54, '#9aa2ad', 8) + c(200, 50, 12, 'none', st('#9aa2ad', 7)); },
    gears: function (P) { return ITEMG('gear', 120, 50, 1) + ITEMG('gear', 166, 66, 0.7); },
    mic: function (P) { return r(152, 40, 16, 34, '#3a3f55', 8) + ln(160, 74, 160, 120, P.ink, 3) + e(160, 122, 20, 4, P.ink); },
    otter_: null
  };
  // objects the memories share with the shop: draw the item art small, centred
  var ALIAS = {
    watch: 'watch', clock: 'hallclock', train: 'train', radio: 'radio', cassette: 'cassette', phone: 'phone', lamp: 'ballast', fan: 'fan', toaster: 'toaster',
    blender: 'blender', sewing: 'sewing', stamp: 'stamp', record: 'phono', pocketwatch: 'pocketwatch', kettle: 'kettle', toolbox: 'toolbox', thermometer: 'thermo',
    thermostat: 'thermostat', icecream: 'icecream', vending: 'vending', tree: 'tree', bell: 'bell', speaker: 'pa', amp: 'amp', projector: 'projector',
    handheld: 'handheld', alarm: 'alarm', threeclocks: 'threeclocks', pendulum: 'motherclock', ladder: 'ladder'
  };
  var EXTRA = { // a few objects that are not repair items
    kettle: function () { return p('M30 90 Q30 50 60 50 Q90 50 90 90Z', '#c0c4cc') + p('M88 66 L110 52', 'none', st('#c0c4cc', 6)) + p('M40 50 Q60 34 80 50', 'none', st('#777', 4)); },
    icecream: function () { return p('M44 64 L60 112 L76 64Z', '#e9b46a') + c(52, 56, 14, '#f6c1d0') + c(68, 56, 14, '#cfe9d6') + c(60, 42, 13, '#fff3e6'); },
    bell: function () { return p('M30 90 Q30 40 60 36 Q90 40 90 90Z', BRASS) + c(60, 96, 8, BRASS); },
    gear: function () { return PART_ICON.GEAR.replace(/(\d+(\.\d+)?)/g, function (m) { return String(+m * 2); }); },
    ladder: function () { return ln(40, 10, 30, 116, '#a8693f', 5) + ln(80, 10, 90, 116, '#a8693f', 5) + [24, 44, 64, 84, 104].map(function (y) { return ln(38 - y / 12, y, 82 + y / 12, y, '#a8693f', 4); }).join(''); },
    bus: function () { return r(10, 40, 100, 50, '#f0c75e', 10) + [18, 42, 66, 90].map(function (x) { return r(x, 48, 16, 16, '#e6f4ff', 2); }).join('') + c(30, 94, 9, '#3a3f55') + c(90, 94, 9, '#3a3f55'); },
    door: function () { return r(30, 10, 60, 106, '#a8693f', 4) + c(80, 64, 4, BRASS) + r(40, 20, 40, 30, '#fff2b8', 2, ' opacity=".7"'); },
    flowers: function () { return [30, 50, 70, 90].map(function (x, i) { return ln(x, 116, x, 70, '#6aa06a', 3) + c(x, 66, 10, ['#f6a3b8', '#ffe07a', '#e48a8a', '#f6a3b8'][i]); }).join(''); },
    castle: function () { return r(20, 50, 80, 60, '#efe4d4') + r(20, 36, 16, 20, '#efe4d4') + r(84, 36, 16, 20, '#efe4d4') + r(50, 76, 20, 34, '#a8693f', 10); },
    mic: function () { return r(50, 10, 20, 44, '#3a3f55', 10) + ln(60, 54, 60, 100, '#555', 4) + e(60, 104, 24, 6, '#555'); },
    lamp: function () { return c(60, 50, 26, '#fff2b8') + r(52, 76, 16, 24, '#c0473b', 3); },
    paperstars: function () { return ITEM.tree(); }
  };
  function ITEMG(key, x, y, s, st_) {
    var f = EXTRA[key] || ITEM[key] || ITEM[ALIAS[key]] || EXTRA[ALIAS[key]];
    if (!f) return '';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + f(st_ || {}) + '</g>';
  }
  function memory(key, season, k, label) {
    var P = MPAL[season] || MPAL.spring, set = SET[key] || 'land', o = wash(P, k || 0);
    o += sky(P, key);
    o += ground(P, set === 'sea' ? 'sea' : set === 'room' ? 'room' : 'land');
    if (SUBJ[key]) o += '<g filter="url(#tsWash)">' + SUBJ[key](P) + '</g>';
    else if (ITEM[ALIAS[key]] || EXTRA[key] || EXTRA[ALIAS[key]] || ITEM[key]) o += '<g filter="url(#tsWash)">' + ITEMG(key, 116, 18, 0.9) + '</g>';
    else o += '<g filter="url(#tsWash)">' + fig(160, 84, 0.9, P.a) + '</g>';
    if (key === 'rain' || (season === 'summer' && k === 3 && key === 'rain')) o += particles('rain');
    else if (season === 'winter' || key === 'snow') o += particles('snow', 14);
    else if (season === 'spring' && k % 2 === 0) o += particles('petal', 10);
    else if (season === 'autumn' && k % 2 === 1) o += particles('leaf', 10);
    o += r(0, 0, 320, 180, '#fff', 0, ' filter="url(#tsPaper)"') + r(0, 0, 320, 180, 'none', 0, st('#fffaf0', 6));
    return svg('0 0 320 180', o, 'memory-art', label);
  }

  root.TS_ART = { DEFS: DEFS, customer: customer, item: item, widget: widget, partIcon: partIcon, shop: shop, memory: memory, windowView: windowView, clockFace: clockFace, ITEM_KEYS: Object.keys(ITEM), SUBJ_KEYS: Object.keys(SUBJ), hasArt: function (key) { return !!(SUBJ[key] || ITEM[ALIAS[key]] || EXTRA[key] || EXTRA[ALIAS[key]] || ITEM[key]); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
