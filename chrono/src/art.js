/* CHRONO'S BUTTERFLY DECK — every picture in the game is SVG drawn here (no image files).
 * Chrono the fox, 24 enemies, card motifs (from what a card does), 40 relic glyphs, intent icons, act backdrops.
 * Everything uses currentColor or the palette below, so the colour-vision palettes in styles.css still apply. */
(function (root) {
  'use strict';
  var PAL = { gold: '#FFD18E', mint: '#8AF4D9', pink: '#FFB3BA', violet: '#B9A7FF', cyan: '#7FD8FF', ink: '#0E0F22', paper: '#F4EEFF', rust: '#D9874E', sand: '#E8C98F', steel: '#A9B2CF' };
  function svg(vb, body, cls) { return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + body + '</svg>'; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<radialGradient id="cbGlow" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#FFD18E" stop-opacity=".55"/><stop offset="1" stop-color="#FFD18E" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="cbVio" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#B9A7FF" stop-opacity=".5"/><stop offset="1" stop-color="#B9A7FF" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="cbFur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB46B"/><stop offset="1" stop-color="#E07A3A"/></linearGradient>' +
    '<linearGradient id="cbMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E6E9F6"/><stop offset="1" stop-color="#8E95B5"/></linearGradient>' +
    '<linearGradient id="cbBrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE2A8"/><stop offset="1" stop-color="#C08A3E"/></linearGradient>' +
    '</defs></svg>';

  /* a clock face — the game's signature shape */
  function clockFace(cx, cy, r, o) {
    o = o || {};
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || 'currentColor') + '" stroke-width="' + (o.sw || 2) + '"/>';
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6, r1 = r * (i % 3 ? .84 : .74), r2 = r * .93;
      s += '<line x1="' + (cx + Math.sin(a) * r1).toFixed(1) + '" y1="' + (cy - Math.cos(a) * r1).toFixed(1) + '" x2="' + (cx + Math.sin(a) * r2).toFixed(1) + '" y2="' + (cy - Math.cos(a) * r2).toFixed(1) + '" stroke="' + (o.stroke || 'currentColor') + '" stroke-width="' + (i % 3 ? 1 : 2) + '" stroke-linecap="round"/>';
    }
    if (!o.noHands) {
      var h = o.h == null ? 10 : o.h, m = o.m == null ? 2 : o.m;
      var ha = h / 12 * Math.PI * 2, ma = m / 12 * Math.PI * 2;
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.sin(ha) * r * .45).toFixed(1) + '" y2="' + (cy - Math.cos(ha) * r * .45).toFixed(1) + '" stroke="' + (o.hand || 'currentColor') + '" stroke-width="' + (o.sw ? o.sw + 1 : 3) + '" stroke-linecap="round"/>';
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.sin(ma) * r * .7).toFixed(1) + '" y2="' + (cy - Math.cos(ma) * r * .7).toFixed(1) + '" stroke="' + (o.hand || 'currentColor') + '" stroke-width="' + (o.sw || 2) + '" stroke-linecap="round"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + Math.max(1.5, r * .07) + '" fill="' + (o.hand || 'currentColor') + '"/>';
    }
    return s;
  }
  function butterfly(cx, cy, s, c1, c2) {
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')">' +
      '<path d="M0 0 C-6 -14 -22 -16 -20 -4 C-19 4 -8 4 0 0Z" fill="' + c1 + '"/><path d="M0 0 C6 -14 22 -16 20 -4 C19 4 8 4 0 0Z" fill="' + c1 + '"/>' +
      '<path d="M0 0 C-5 8 -16 14 -14 6 C-13 1 -6 1 0 0Z" fill="' + (c2 || c1) + '" opacity=".85"/><path d="M0 0 C5 8 16 14 14 6 C13 1 6 1 0 0Z" fill="' + (c2 || c1) + '" opacity=".85"/>' +
      '<rect x="-1" y="-7" width="2" height="14" rx="1" fill="' + PAL.ink + '"/></g>';
  }

  /* ---------- Chrono the fox ---------- */
  function fox(o) {
    o = o || {};
    var mood = o.mood || 'idle', eyes;
    if (mood === 'hurt') eyes = '<path d="M47 56 l7 4 M54 56 l-7 4 M66 56 l7 4 M73 56 l-7 4" stroke="' + PAL.ink + '" stroke-width="2.6" stroke-linecap="round"/>';
    else if (mood === 'happy') eyes = '<path d="M46 59 q4.5 -6 9 0 M65 59 q4.5 -6 9 0" stroke="' + PAL.ink + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    else eyes = '<ellipse cx="50.5" cy="58" rx="3.6" ry="4.6" fill="' + PAL.ink + '"/><ellipse cx="69.5" cy="58" rx="3.6" ry="4.6" fill="' + PAL.ink + '"/><circle cx="51.6" cy="56.4" r="1.2" fill="#fff"/><circle cx="70.6" cy="56.4" r="1.2" fill="#fff"/>';
    return svg('0 0 120 140',
      '<ellipse cx="60" cy="132" rx="34" ry="5" fill="#000" opacity=".3"/>' +
      // tail
      '<path d="M86 112 C112 108 116 80 104 66 C100 86 92 96 80 100Z" fill="url(#cbFur)"/><path d="M104 66 C110 74 110 82 108 88 C102 84 100 76 104 66Z" fill="#FFF4E6"/>' +
      // body + scarf
      '<path d="M38 128 C34 104 40 88 60 86 C80 88 86 104 82 128Z" fill="url(#cbFur)"/>' +
      '<path d="M48 104 C52 118 68 118 72 104 C70 124 50 124 48 104Z" fill="#FFF4E6"/>' +
      '<path d="M40 90 C50 96 70 96 80 90 L82 98 C70 104 50 104 38 98Z" fill="' + PAL.violet + '"/><path d="M70 98 L78 118 L70 116 L66 100Z" fill="#9A86F0"/>' +
      // pocket watch on a chain
      '<path d="M46 102 C40 108 38 112 40 116" stroke="' + PAL.gold + '" stroke-width="1.6" fill="none"/>' +
      '<g color="' + PAL.ink + '"><circle cx="40" cy="120" r="9" fill="url(#cbBrass)"/>' + clockFace(40, 120, 6.4, { sw: 1, h: 10, m: 2, stroke: PAL.ink }) + '</g>' +
      // head
      '<path d="M30 30 L44 44 L40 52Z" fill="url(#cbFur)"/><path d="M90 30 L76 44 L80 52Z" fill="url(#cbFur)"/>' +
      '<path d="M33 35 L42 45 L39 49Z" fill="#5A2A14"/><path d="M87 35 L78 45 L81 49Z" fill="#5A2A14"/>' +
      '<path d="M60 38 C82 38 92 54 88 66 C84 78 72 84 60 84 C48 84 36 78 32 66 C28 54 38 38 60 38Z" fill="url(#cbFur)"/>' +
      '<path d="M60 84 C48 84 38 76 36 66 C44 70 52 68 60 72 C68 68 76 70 84 66 C82 76 72 84 60 84Z" fill="#FFF4E6"/>' +
      eyes +
      '<path d="M57 70 h6 l-3 3.4z" fill="' + PAL.ink + '"/>' +
      (mood === 'happy' ? '<path d="M55 75 q5 4 10 0" stroke="' + PAL.ink + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' : '') +
      '<ellipse cx="42" cy="68" rx="4" ry="2.4" fill="#FF8FA3" opacity=".45"/><ellipse cx="78" cy="68" rx="4" ry="2.4" fill="#FF8FA3" opacity=".45"/>' +
      // goggles on the forehead
      '<path d="M40 46 C50 41 70 41 80 46" stroke="#5A4839" stroke-width="3" fill="none"/>' +
      '<circle cx="51" cy="44" r="5.4" fill="' + PAL.cyan + '" stroke="url(#cbBrass)" stroke-width="2.4" opacity=".95"/><circle cx="69" cy="44" r="5.4" fill="' + PAL.cyan + '" stroke="url(#cbBrass)" stroke-width="2.4" opacity=".95"/>' +
      '<circle cx="49.5" cy="42.5" r="1.4" fill="#fff" opacity=".8"/><circle cx="67.5" cy="42.5" r="1.4" fill="#fff" opacity=".8"/>',
      'fox ' + mood);
  }

  /* ---------- enemies: 24, each a few shapes; colour leans on the act ---------- */
  var ACT_TINT = { 1: PAL.sand, 2: PAL.cyan, 3: PAL.violet };
  function eyes2(x1, x2, y, r, c) { c = c || PAL.pink; return '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/><circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/><circle cx="' + x1 + '" cy="' + y + '" r="' + (r * .45) + '" fill="' + PAL.ink + '"/><circle cx="' + x2 + '" cy="' + y + '" r="' + (r * .45) + '" fill="' + PAL.ink + '"/>'; }
  var EN = {
    E_01: function () { // time rat
      return '<path d="M20 92 C18 70 36 58 60 60 C86 62 98 76 96 92Z" fill="#8E7F86"/><path d="M96 88 C108 86 114 76 110 66" stroke="#C9A2AA" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<circle cx="34" cy="62" r="10" fill="#8E7F86"/><circle cx="34" cy="62" r="5" fill="#E6B8C0"/><path d="M14 82 L24 78 L22 88Z" fill="#E6B8C0"/>' + eyes2(30, 44, 74, 3.2) +
        '<g color="' + PAL.sand + '" transform="translate(66 80)"><circle r="12" fill="#2A2440"/>' + clockFace(0, 0, 10, { sw: 1.4, h: 4, m: 8 }) + '</g>';
    },
    E_02: function () { // clockwork beetle
      return '<ellipse cx="60" cy="78" rx="34" ry="24" fill="url(#cbBrass)"/><path d="M60 54 V102" stroke="#6A4A1A" stroke-width="2"/><circle cx="60" cy="50" r="12" fill="#6A4A1A"/>' + eyes2(54, 66, 48, 3, PAL.gold) +
        '<path d="M28 70 L12 62 M28 84 L10 86 M30 96 L16 106 M92 70 L108 62 M92 84 L110 86 M90 96 L104 106" stroke="#6A4A1A" stroke-width="3" stroke-linecap="round"/>' +
        '<g color="#6A4A1A">' + clockFace(46, 80, 8, { sw: 1.2, h: 3, m: 9 }) + clockFace(74, 80, 8, { sw: 1.2, h: 9, m: 3 }) + '</g>';
    },
    E_03: function () { // rusty bell
      return '<path d="M60 26 C36 26 34 52 32 74 C30 88 22 92 22 98 H98 C98 92 90 88 88 74 C86 52 84 26 60 26Z" fill="' + PAL.rust + '"/><path d="M40 40 C44 34 50 32 54 32" stroke="#FFD3A6" stroke-width="3" fill="none" opacity=".6"/>' +
        '<rect x="54" y="16" width="12" height="12" rx="3" fill="#8A5530"/><circle cx="60" cy="104" r="8" fill="#8A5530"/>' + eyes2(48, 72, 62, 5) + '<path d="M50 80 q10 -6 20 0" stroke="' + PAL.ink + '" stroke-width="3" fill="none"/>' +
        '<path d="M36 52 l6 4 M80 70 l6 -3 M44 84 l4 3" stroke="#6A3A1A" stroke-width="2"/>';
    },
    E_04: function () { // sand wisp
      return '<path d="M60 24 C80 34 86 56 78 74 C74 84 80 92 70 100 C64 104 66 96 60 98 C52 100 50 108 44 100 C36 92 44 84 40 74 C32 56 40 34 60 24Z" fill="' + PAL.sand + '" opacity=".9"/>' +
        '<path d="M48 50 C54 44 66 44 72 50" stroke="#FFF4E6" stroke-width="2" fill="none" opacity=".7"/>' + eyes2(52, 68, 62, 4, '#FFF4E6') +
        '<circle cx="30" cy="40" r="2" fill="' + PAL.sand + '"/><circle cx="92" cy="54" r="2.4" fill="' + PAL.sand + '"/><circle cx="86" cy="30" r="1.6" fill="' + PAL.sand + '"/>';
    },
    E_06: function () { // lost hand (a clock hand with a glove)
      return '<path d="M58 104 L62 104 L66 40 L60 18 L54 40Z" fill="url(#cbMetal)"/><circle cx="60" cy="104" r="7" fill="#8E95B5"/>' +
        '<path d="M40 52 C40 40 50 36 56 42 L56 30 C56 24 64 24 64 30 L64 40 C66 34 74 34 74 40 L74 48 C76 44 84 46 82 52 L78 70 C76 80 66 84 58 82 C46 80 40 68 40 52Z" fill="#F4EEFF"/>' + eyes2(54, 66, 60, 3.2);
    },
    E_05: function () { // mirror hunter
      return '<ellipse cx="60" cy="62" rx="30" ry="40" fill="#2A2C4A" stroke="url(#cbMetal)" stroke-width="5"/><ellipse cx="60" cy="62" rx="24" ry="34" fill="' + PAL.cyan + '" opacity=".25"/>' +
        '<path d="M44 40 L56 52 M68 36 L58 60 L74 78" stroke="#fff" stroke-width="1.6" opacity=".6"/>' + eyes2(50, 70, 58, 4.2) + '<path d="M28 98 L18 112 M92 98 L102 112" stroke="url(#cbMetal)" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M96 40 L112 30 L108 46Z" fill="' + PAL.pink + '"/>';
    },
    E_07: function () { // clocktower sentinel
      return '<path d="M36 108 V44 L60 20 L84 44 V108Z" fill="#5C5577"/><path d="M36 44 L60 20 L84 44Z" fill="#7A6F9C"/>' +
        '<g color="' + PAL.gold + '"><circle cx="60" cy="58" r="15" fill="#1E1B33"/>' + clockFace(60, 58, 13, { sw: 1.4, h: 12, m: 0 }) + '</g>' +
        '<rect x="48" y="80" width="24" height="28" rx="12" fill="#1E1B33"/>' + eyes2(54, 66, 90, 3) + '<path d="M28 74 h8 M84 74 h8" stroke="#7A6F9C" stroke-width="6" stroke-linecap="round"/>';
    },
    E_09: function () { // stiff clock soldier
      return '<rect x="40" y="46" width="40" height="50" rx="6" fill="#B04A4A"/><path d="M40 60 H80 M40 70 H80" stroke="' + PAL.gold + '" stroke-width="2"/>' +
        '<rect x="44" y="20" width="32" height="28" rx="6" fill="#F4EEFF"/><rect x="42" y="12" width="36" height="10" rx="3" fill="#1E1B33"/>' + eyes2(53, 67, 34, 3, PAL.ink) +
        '<path d="M46 96 V112 M74 96 V112" stroke="#1E1B33" stroke-width="7" stroke-linecap="round"/><path d="M86 30 V100" stroke="url(#cbMetal)" stroke-width="4"/><path d="M80 30 L86 16 L92 30Z" fill="url(#cbMetal)"/>' +
        '<circle cx="60" cy="88" r="4" fill="url(#cbBrass)"/><path d="M30 60 L40 56" stroke="#B04A4A" stroke-width="7" stroke-linecap="round"/>';
    },
    E_08: function () { // the clockwork king
      return '<path d="M26 112 C24 80 34 60 60 58 C86 60 96 80 94 112Z" fill="#6A3FA0"/><path d="M60 58 V112" stroke="' + PAL.gold + '" stroke-width="3"/>' +
        '<g color="' + PAL.ink + '"><circle cx="60" cy="40" r="22" fill="url(#cbBrass)"/>' + clockFace(60, 40, 18, { sw: 1.6, h: 11, m: 1, stroke: '#6A4A1A' }) + '</g>' +
        '<path d="M38 22 L44 8 L52 18 L60 4 L68 18 L76 8 L82 22Z" fill="' + PAL.gold + '"/><circle cx="60" cy="10" r="2.6" fill="' + PAL.pink + '"/>' +
        eyes2(52, 68, 44, 3.2) + '<path d="M18 80 C10 70 12 56 20 52" stroke="url(#cbBrass)" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="20" cy="50" r="6" fill="url(#cbBrass)"/>' +
        '<path d="M102 80 C108 70 108 60 104 52" stroke="url(#cbBrass)" stroke-width="5" fill="none"/><path d="M98 48 h12 M104 42 v12" stroke="url(#cbBrass)" stroke-width="3"/>';
    },
    E_10: function () { // rift bat
      return '<path d="M60 58 C40 40 22 44 10 58 C22 58 26 66 24 74 C34 66 42 70 46 76 C50 68 56 66 60 70 C64 66 70 68 74 76 C78 70 86 66 96 74 C94 66 98 58 110 58 C98 44 80 40 60 58Z" fill="#3A2F6A"/>' +
        '<circle cx="60" cy="62" r="14" fill="#4A3E86"/><path d="M50 50 L46 40 L54 48 M70 50 L74 40 L66 48" fill="#4A3E86" stroke="#4A3E86" stroke-width="3"/>' + eyes2(54, 66, 60, 3, PAL.cyan) +
        '<path d="M56 68 l2 4 l2 -4 l2 4 l2 -4" stroke="#fff" stroke-width="1.4" fill="none"/><path d="M60 82 L56 92 L62 96 L58 108" stroke="' + PAL.cyan + '" stroke-width="2" fill="none"/>';
    },
    E_11: function () { // shadow clock
      return '<circle cx="60" cy="62" r="40" fill="#14122A"/><g color="#5B5590">' + clockFace(60, 62, 34, { sw: 2, h: 8, m: 4, hand: PAL.pink }) + '</g>' +
        '<path d="M22 70 C14 86 20 104 34 108 M98 70 C106 86 100 104 86 108" stroke="#14122A" stroke-width="8" fill="none" stroke-linecap="round"/>' + eyes2(48, 72, 46, 3.6);
    },
    E_12: function () { // sand golem
      return '<path d="M30 112 L26 70 C24 50 40 40 60 40 C80 40 96 50 94 70 L90 112Z" fill="#C9A66B"/><rect x="42" y="18" width="36" height="28" rx="8" fill="#D8B87C"/>' +
        '<path d="M32 66 L20 98 L30 100Z M88 66 L100 98 L90 100Z" fill="#B08C55"/>' + eyes2(52, 68, 32, 3.6, PAL.gold) +
        '<path d="M44 72 l8 6 M66 64 l10 4 M54 90 l12 -4" stroke="#8A6A3A" stroke-width="2.4"/><g color="#6A4A1A"><circle cx="60" cy="80" r="8" fill="url(#cbBrass)"/></g>';
    },
    E_14: function () { // static moth
      return butterfly(60, 62, 2.4, '#8C86C8', PAL.cyan) + '<circle cx="60" cy="46" r="6" fill="#2A2440"/>' + eyes2(57, 63, 46, 2, PAL.cyan) +
        '<path d="M56 40 C52 30 48 28 44 30 M64 40 C68 30 72 28 76 30" stroke="#8C86C8" stroke-width="1.6" fill="none"/>' +
        '<path d="M22 40 l6 6 l-4 2 l6 6 M96 88 l-6 -4 l4 -2 l-6 -6" stroke="' + PAL.cyan + '" stroke-width="1.6" fill="none"/>';
    },
    E_13: function () { // rift devourer
      return '<path d="M16 64 C16 34 44 16 64 20 C90 24 106 44 104 66 C102 92 82 108 58 106 C34 104 16 90 16 64Z" fill="#2B2350"/>' +
        '<path d="M28 66 C40 52 80 52 92 66 C80 84 40 84 28 66Z" fill="#0A0818"/><path d="M34 62 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" stroke="#F4EEFF" stroke-width="2" fill="none"/>' +
        eyes2(44, 76, 40, 5, PAL.cyan) + '<path d="M60 82 C58 92 64 96 60 104" stroke="' + PAL.cyan + '" stroke-width="2" fill="none"/>' +
        '<path d="M24 30 L32 38 M96 30 L88 38 M60 14 V22" stroke="' + PAL.cyan + '" stroke-width="2"/>';
    },
    E_15: function () { // twin pendulums
      return '<path d="M20 16 H100" stroke="url(#cbMetal)" stroke-width="5" stroke-linecap="round"/><path d="M40 16 L30 80 M80 16 L90 80" stroke="url(#cbMetal)" stroke-width="3"/>' +
        '<circle cx="30" cy="86" r="16" fill="url(#cbBrass)"/><circle cx="90" cy="86" r="16" fill="url(#cbBrass)"/>' + eyes2(25, 35, 84, 2.8) + eyes2(85, 95, 84, 2.8) +
        '<path d="M14 98 C10 92 10 84 14 78 M106 98 C110 92 110 84 106 78" stroke="' + PAL.gold + '" stroke-width="1.6" fill="none" opacity=".6"/>';
    },
    E_19: function () { // the mirror queen
      return '<path d="M26 112 C28 84 40 72 60 70 C80 72 92 84 94 112Z" fill="#3B3F7A"/>' +
        '<ellipse cx="60" cy="44" rx="22" ry="28" fill="#20224A" stroke="url(#cbMetal)" stroke-width="4"/><ellipse cx="60" cy="44" rx="16" ry="22" fill="' + PAL.cyan + '" opacity=".3"/>' +
        '<path d="M40 18 L46 6 L54 14 L60 2 L66 14 L74 6 L80 18" fill="none" stroke="url(#cbMetal)" stroke-width="3"/>' + eyes2(52, 68, 44, 3.6) +
        '<path d="M18 70 L10 56 L24 60Z M102 70 L110 56 L96 60Z" fill="' + PAL.cyan + '" opacity=".7"/><path d="M48 30 L56 40 M66 26 L62 50" stroke="#fff" stroke-width="1.2" opacity=".6"/>';
    },
    E_21: function () { // the still one
      return '<path d="M30 112 C30 70 38 30 60 22 C82 30 90 70 90 112Z" fill="#4A4A62"/><path d="M42 50 C46 32 74 32 78 50 C76 64 44 64 42 50Z" fill="#16152A"/>' +
        '<circle cx="52" cy="50" r="3" fill="#fff"/><circle cx="68" cy="50" r="3" fill="#fff"/>' +
        '<g color="#C8C8E0"><circle cx="60" cy="86" r="13" fill="#2A2A40"/>' + clockFace(60, 86, 11, { sw: 1.2, h: 12, m: 0 }) + '</g>' +
        '<path d="M26 40 h6 M88 40 h6 M20 60 h4 M96 60 h4" stroke="#C8C8E0" stroke-width="2" stroke-linecap="round" opacity=".5"/>';
    },
    E_16: function () { // future shade
      return '<path d="M60 18 C84 20 92 46 88 70 C86 88 96 100 90 110 C80 104 76 112 68 104 C62 112 56 104 50 110 C44 102 36 110 30 104 C24 98 34 88 32 70 C28 46 36 20 60 18Z" fill="#5B4A9A" opacity=".85"/>' +
        eyes2(50, 70, 52, 4.4, PAL.violet) + '<path d="M48 70 q12 8 24 0" stroke="' + PAL.ink + '" stroke-width="2.6" fill="none"/>' +
        '<circle cx="60" cy="60" r="44" fill="url(#cbVio)"/>';
    },
    E_18: function () { // time jelly
      return '<path d="M24 64 C24 36 44 24 60 24 C76 24 96 36 96 64Z" fill="' + PAL.violet + '" opacity=".75"/>' +
        '<path d="M30 64 C30 80 26 92 30 104 M44 64 C44 84 40 96 46 108 M60 64 C60 82 58 96 62 110 M76 64 C76 84 80 96 74 106 M90 64 C90 80 94 92 90 102" stroke="' + PAL.violet + '" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>' +
        eyes2(50, 70, 48, 3.4, '#fff') + '<g color="#fff" opacity=".7">' + clockFace(60, 40, 6, { sw: 1, h: 2, m: 6 }) + '</g>';
    },
    E_20: function () { // rusted knight
      return '<path d="M34 112 L36 62 C36 50 46 44 60 44 C74 44 84 50 84 62 L86 112Z" fill="#8A6050"/><path d="M42 20 C42 12 78 12 78 20 L80 48 C70 52 50 52 40 48Z" fill="#A07060"/>' +
        '<rect x="46" y="30" width="28" height="5" rx="2" fill="#1E1B33"/><circle cx="54" cy="32.5" r="2" fill="' + PAL.pink + '"/><circle cx="66" cy="32.5" r="2" fill="' + PAL.pink + '"/>' +
        '<path d="M96 22 L96 100" stroke="url(#cbMetal)" stroke-width="5"/><path d="M88 96 h16" stroke="#6A4A3A" stroke-width="5"/>' +
        '<path d="M22 64 C14 74 14 92 22 102 L40 96 L40 66Z" fill="#6A4A3A"/><path d="M50 60 l4 6 M70 78 l-6 4 M48 92 l6 2" stroke="#D9874E" stroke-width="2"/>';
    },
    E_17: function () { // future self: a violet fox silhouette with a cracked watch
      return '<g opacity=".92"><path d="M30 30 L44 44 L40 52Z M90 30 L76 44 L80 52Z" fill="#6E5BC4"/><path d="M60 38 C82 38 92 54 88 66 C84 78 72 84 60 84 C48 84 36 78 32 66 C28 54 38 38 60 38Z" fill="#6E5BC4"/>' +
        '<path d="M38 116 C34 98 42 88 60 86 C78 88 86 98 82 116Z" fill="#5A48A8"/></g>' + eyes2(50, 70, 58, 3.8, PAL.violet) +
        '<g color="' + PAL.violet + '"><circle cx="60" cy="102" r="9" fill="#1E1B33"/>' + clockFace(60, 102, 7, { sw: 1, h: 4, m: 8 }) + '</g><path d="M54 96 L62 104 L58 110" stroke="#fff" stroke-width="1.2" fill="none"/>' +
        '<circle cx="60" cy="64" r="50" fill="url(#cbVio)"/>';
    },
    E_22: function () { // gatekeeper of hours: a door with an eye
      return '<path d="M26 112 V40 C26 18 94 18 94 40 V112Z" fill="#4A3A2A"/><path d="M34 112 V44 C34 28 86 28 86 44 V112Z" fill="#2A2018"/>' +
        '<ellipse cx="60" cy="58" rx="18" ry="11" fill="#F4EEFF"/><circle cx="60" cy="58" r="7" fill="' + PAL.gold + '"/><circle cx="60" cy="58" r="3.4" fill="' + PAL.ink + '"/>' +
        '<g color="' + PAL.gold + '">' + clockFace(60, 30, 8, { sw: 1.2, h: 12, m: 6 }) + '</g><circle cx="78" cy="86" r="3.6" fill="url(#cbBrass)"/>' +
        '<path d="M34 80 H86 M34 96 H86" stroke="#4A3A2A" stroke-width="2"/>';
    },
    E_23: function () { // the butterfly collector
      return '<path d="M32 112 C32 82 42 66 60 64 C78 66 88 82 88 112Z" fill="#2E3A50"/><circle cx="60" cy="44" r="18" fill="#E8DCC8"/>' +
        '<path d="M40 34 C44 18 76 18 80 34 L84 36 H36Z" fill="#1E1B33"/><rect x="40" y="30" width="40" height="5" fill="' + PAL.pink + '"/>' +
        '<circle cx="53" cy="46" r="5" fill="none" stroke="' + PAL.gold + '" stroke-width="1.6"/><circle cx="53" cy="46" r="1.8" fill="' + PAL.ink + '"/><circle cx="67" cy="46" r="2" fill="' + PAL.ink + '"/>' +
        '<path d="M94 110 L100 40" stroke="#8A6A4A" stroke-width="3"/><ellipse cx="102" cy="30" rx="12" ry="14" fill="none" stroke="#F4EEFF" stroke-width="1.4" stroke-dasharray="2 2"/>' +
        butterfly(102, 30, .45, PAL.violet, PAL.pink) + butterfly(20, 40, .5, PAL.cyan) + butterfly(24, 84, .4, PAL.gold);
    },
    E_24: function () { // the last chrono: a tall cloaked fox with a handless watch
      return '<circle cx="60" cy="60" r="58" fill="url(#cbVio)"/>' +
        '<path d="M22 118 C24 76 36 54 60 50 C84 54 96 76 98 118Z" fill="#241E48"/><path d="M60 50 L50 118 M60 50 L70 118" stroke="#3A3270" stroke-width="2"/>' +
        '<path d="M34 14 L46 30 L42 36Z M86 14 L74 30 L78 36Z" fill="#B9A7FF"/><path d="M60 22 C78 22 86 34 84 44 C82 54 72 60 60 60 C48 60 38 54 36 44 C34 34 42 22 60 22Z" fill="#B9A7FF"/>' +
        '<path d="M60 60 C50 60 42 54 40 46 C46 50 54 48 60 52 C66 48 74 50 80 46 C78 54 70 60 60 60Z" fill="#F4EEFF"/>' +
        '<path d="M46 40 l8 2 M66 42 l8 -2" stroke="' + PAL.ink + '" stroke-width="3" stroke-linecap="round"/>' +
        '<g color="' + PAL.paper + '"><circle cx="60" cy="88" r="16" fill="#0E0F22" stroke="' + PAL.gold + '" stroke-width="3"/>' + clockFace(60, 88, 13, { sw: 1.2, noHands: true }) + '</g>' +
        butterfly(22, 30, .5, PAL.gold) + butterfly(100, 40, .45, PAL.mint);
    }
  };
  function enemy(id) {
    var f = EN[id] || EN.E_01;
    return svg('0 0 120 120', '<ellipse cx="60" cy="116" rx="36" ry="4" fill="#000" opacity=".35"/>' + f(), 'enemy-art');
  }

  /* ---------- intent icons ---------- */
  var INT = {
    dmg: '<path d="M5 19 L17 7 M14 4 l6 0 l0 6 M8 14 l3 3 M4 20 l2 -2" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    blk: '<path d="M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6Z" fill="currentColor" opacity=".9"/>',
    str: '<path d="M12 4 L19 12 H15 V20 H9 V12 H5Z" fill="currentColor"/>',
    weak: '<path d="M12 20 L5 12 H9 V4 H15 V12 H19Z" fill="currentColor"/>',
    vuln: '<path d="M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6 L10 11 L14 13 L11 19" stroke="currentColor" stroke-width="2" fill="none"/>',
    eat: '<path d="M3 12 C6 5 18 5 21 12 C18 19 6 19 3 12Z" fill="currentColor"/><path d="M6 11 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2" stroke="#0E0F22" stroke-width="1.6" fill="none"/>',
    curse: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6 V12 L15 15 M7 5 L17 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    summon: '<path d="M12 3 l2.4 6.6 L21 12 l-6.6 2.4 L12 21 l-2.4 -6.6 L3 12 l6.6 -2.4Z" fill="currentColor"/>',
    heal: '<path d="M10 4 h4 v6 h6 v4 h-6 v6 h-4 v-6 h-6 v-4 h6Z" fill="currentColor"/>',
    mirror: '<rect x="6" y="3" width="12" height="18" rx="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 9 L13 13 M11 6 L15 10" stroke="currentColor" stroke-width="1.6"/>',
    copy: '<rect x="4" y="7" width="11" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="9" y="3" width="11" height="13" rx="2" fill="currentColor" opacity=".55"/>',
    skip: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>'
  };
  function intentIcon(op) { return svg('0 0 24 24', INT[op] || INT.summon, 'ico'); }

  /* ---------- small UI glyphs ---------- */
  var GLY = {
    clock: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7 V12 L15.5 14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
    rewind: '<path d="M11 6 L3 12 L11 18Z M20 6 L12 12 L20 18Z" fill="currentColor"/>',
    heart: '<path d="M12 20 C4 14 3 9 6 6.5 C8.5 4.5 11 5.5 12 8 C13 5.5 15.5 4.5 18 6.5 C21 9 20 14 12 20Z" fill="currentColor"/>',
    coin: '<circle cx="12" cy="12" r="8" fill="currentColor"/><path d="M12 7 V17 M9.5 9.5 h4 a2 2 0 0 1 0 4 h-3 a2 2 0 0 0 0 4 h4" stroke="#0E0F22" stroke-width="1.6" fill="none"/>',
    deck: '<rect x="5" y="4" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="9" y="6" width="11" height="15" rx="2" fill="currentColor" opacity=".6"/>',
    gem: '<path d="M12 3 L20 9 L12 21 L4 9Z" fill="currentColor"/><path d="M4 9 H20 M9 9 L12 21 L15 9" stroke="#0E0F22" stroke-width="1" fill="none" opacity=".5"/>',
    bolt: '<path d="M13 2 L5 13 H11 L10 22 L19 10 H13Z" fill="currentColor"/>',
    gear: '<path d="M12 8.5 a3.5 3.5 0 1 0 0.01 0Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2 v3 M12 19 v3 M2 12 h3 M19 12 h3 M5 5 l2 2 M17 17 l2 2 M5 19 l2 -2 M17 7 l2 -2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    book: '<path d="M4 5 C8 4 10 5 12 6 C14 5 16 4 20 5 V19 C16 18 14 19 12 20 C10 19 8 18 4 19Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6 V20" stroke="currentColor" stroke-width="2"/>',
    trophy: '<path d="M7 4 H17 V9 C17 13 14 15 12 15 C10 15 7 13 7 9Z M12 15 V19 M8 20 H16 M7 6 H4 C4 9 5 10 7 10 M17 6 H20 C20 9 19 10 17 10" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
    help: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 9.5 C9.5 7 14.5 7 14.5 9.5 C14.5 11.5 12 11.5 12 14 M12 17 v.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
    flame: '<path d="M12 21 C7 21 5 17 6 13 C7 10 9 9 9 6 C12 8 13 10 13 12 C14 11 15 10 15 8 C18 11 19 14 18 17 C17 19 15 21 12 21Z" fill="currentColor"/>',
    rest: '<path d="M12 21 C7 21 5 17 6 13 C7 10 9 9 9 6 C12 8 13 10 13 12 C14 11 15 10 15 8 C18 11 19 14 18 17 C17 19 15 21 12 21Z" fill="currentColor"/><path d="M5 21 H19" stroke="currentColor" stroke-width="2"/>',
    door: '<path d="M6 21 V5 C6 3 18 3 18 5 V21Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="15" cy="13" r="1.3" fill="currentColor"/>',
    shop: '<path d="M4 9 L6 4 H18 L20 9Z M5 9 V20 H19 V9" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M10 20 V14 H14 V20" stroke="currentColor" stroke-width="2" fill="none"/>',
    event: '<path d="M12 3 C16 3 19 6 19 10 C19 14 15 15 13 17 H11 C9 15 5 14 5 10 C5 6 8 3 12 3Z M10 20 H14" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 7 V11 M12 13.5 v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    sword: INT.dmg, shield: INT.blk, skull: INT.curse, crown: '<path d="M3 18 L5 7 L9.5 11 L12 5 L14.5 11 L19 7 L21 18Z" fill="currentColor"/>',
    infinity: '<path d="M7 9 C3 9 3 15 7 15 C10 15 14 9 17 9 C21 9 21 15 17 15 C14 15 10 9 7 9Z" fill="none" stroke="currentColor" stroke-width="2"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 10 H20 M8 3 V7 M16 3 V7" stroke="currentColor" stroke-width="2"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10 V7 a4 4 0 0 1 8 0 V10" stroke="currentColor" stroke-width="2" fill="none"/>',
    sound: '<path d="M4 9 H8 L13 5 V19 L8 15 H4Z" fill="currentColor"/><path d="M16 9 C17.5 10.5 17.5 13.5 16 15 M18.5 6.5 C21.5 9.5 21.5 14.5 18.5 17.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
    mute: '<path d="M4 9 H8 L13 5 V19 L8 15 H4Z" fill="currentColor"/><path d="M16 9 L21 15 M21 9 L16 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };
  function glyph(name) { return svg('0 0 24 24', GLY[name] || GLY.clock, 'ico'); }

  /* ---------- card art: a motif from what the card does ---------- */
  var TYPE_COL = { ATK: '#FF9C8A', SKL: '#8AF4D9', PWR: '#FFD18E', CUR: '#8C86A8', SPC: '#B9A7FF' };
  function cardArt(view) {
    var h = hash(view.id), col = TYPE_COL[view.type] || PAL.paper, main = view.fx[0] || { op: 'none', w: 'now' };
    var hasSch = view.fx.some(function (e) { return e.w === 'sch'; }), tags = view.tags || [];
    var s = '<rect width="100" height="56" fill="' + col + '" opacity=".1"/>';
    // a faint clock behind everything with a time from the card id
    s += '<g color="' + col + '" opacity=".22">' + clockFace(78, 30, 22, { sw: 1.4, h: h % 12, m: (h >>> 4) % 12 }) + '</g>';
    var op = main.op, cx = 40, cy = 28;
    if (view.type === 'CUR') {
      s += '<g color="#C9C2E6">' + clockFace(cx, cy, 16, { sw: 2, h: 7, m: 11 }) + '</g><path d="M28 14 L36 26 L30 32 L44 44" stroke="#FFB3BA" stroke-width="2.2" fill="none"/>';
    } else if (view.type === 'SPC') {
      s += butterfly(cx, cy, 1.3, PAL.violet, PAL.gold) + '<circle cx="' + cx + '" cy="' + cy + '" r="22" fill="url(#cbVio)"/>';
    } else if (view.type === 'PWR') {
      s += '<path d="M' + cx + ' 6 l5 14 l15 1 l-12 9 l4 15 l-12 -8 l-12 8 l4 -15 l-12 -9 l15 -1Z" fill="' + PAL.gold + '" opacity=".9"/><circle cx="' + cx + '" cy="28" r="26" fill="url(#cbGlow)"/>';
    } else if (op === 'dmg') {
      var n = Math.min(4, (main.n || 1) + (main.tg === 'all' ? 2 : 0));
      for (var i = 0; i < n; i++) s += '<path d="M' + (20 + i * 9) + ' 46 L' + (46 + i * 9) + ' 10" stroke="' + col + '" stroke-width="' + (4 - i * .5) + '" stroke-linecap="round"/>';
      s += '<path d="M' + (44 + (n - 1) * 9) + ' 10 l6 -2 l-2 6" stroke="' + col + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    } else if (op === 'blk') {
      s += '<path d="M' + cx + ' 6 L58 13 V27 C58 38 50 45 ' + cx + ' 49 C30 45 22 38 22 27 V13Z" fill="' + PAL.mint + '" opacity=".85"/><path d="M' + cx + ' 12 V44" stroke="#0E0F22" stroke-width="1.4" opacity=".4"/>';
    } else if (op === 'draw' || op === 'recall' || op === 'addCard') {
      s += '<rect x="22" y="12" width="20" height="30" rx="3" fill="' + col + '" opacity=".5" transform="rotate(-12 32 27)"/><rect x="34" y="10" width="20" height="30" rx="3" fill="' + col + '" opacity=".9" transform="rotate(8 44 25)"/>';
    } else if (op === 'nrg') {
      s += '<path d="M44 4 L28 30 H40 L36 52 L54 22 H42Z" fill="' + PAL.gold + '"/>';
    } else if (op === 'rift' || op === 'weak' || op === 'vuln') {
      s += '<path d="M' + (cx - 4) + ' 4 L' + (cx + 4) + ' 18 L' + (cx - 6) + ' 28 L' + (cx + 6) + ' 40 L' + cx + ' 52" stroke="' + PAL.cyan + '" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M' + (cx - 14) + ' 20 h8 M' + (cx + 8) + ' 34 h8" stroke="' + PAL.cyan + '" stroke-width="2" opacity=".6"/>';
    } else if (op === 'heal') {
      s += '<path d="M36 12 h8 v10 h10 v8 h-10 v10 h-8 v-10 h-10 v-8 h10Z" fill="' + PAL.mint + '"/>';
    } else {
      s += '<g color="' + col + '">' + clockFace(cx, cy, 18, { sw: 2.2, h: (h >>> 3) % 12, m: (h >>> 7) % 12 }) + '</g>';
    }
    if (hasSch) s += '<g color="' + PAL.gold + '"><circle cx="14" cy="14" r="9" fill="#0E0F22" opacity=".8"/>' + clockFace(14, 14, 7, { sw: 1.2, h: 2, m: 0 }) + '</g>';
    if (tags.indexOf('ECHO') >= 0) s += '<circle cx="' + cx + '" cy="' + cy + '" r="20" fill="none" stroke="' + PAL.violet + '" stroke-width="1.4" opacity=".8"/><circle cx="' + cx + '" cy="' + cy + '" r="25" fill="none" stroke="' + PAL.violet + '" stroke-width="1" opacity=".5"/>';
    if (tags.indexOf('ANCHOR') >= 0) s += '<path d="M88 40 V52 M83 44 h10 M82 50 C84 55 92 55 94 50" stroke="' + PAL.gold + '" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="88" cy="38" r="2" fill="none" stroke="' + PAL.gold + '" stroke-width="1.6"/>';
    return svg('0 0 100 56', s, 'card-art');
  }

  /* ---------- relic glyphs (40) ---------- */
  var RELIC_G = {
    R_01: 'watch', R_02: 'pouch', R_03: 'bell', R_04: 'cog', R_05: 'cup', R_06: 'needle', R_07: 'sun', R_08: 'coin', R_09: 'chime', R_10: 'butterfly',
    R_11: 'thread', R_12: 'shard', R_13: 'lens', R_14: 'feather', R_15: 'key', R_16: 'compass', R_17: 'candle', R_18: 'map', R_19: 'hourglass', R_20: 'spring',
    R_21: 'ring', R_22: 'scroll', R_23: 'net', R_24: 'hourglass2', R_25: 'pendulum', R_26: 'mask', R_27: 'gem', R_28: 'crown', R_29: 'eye', R_30: 'glove',
    R_31: 'sun2', R_32: 'anchor', R_33: 'mirror', R_34: 'star', R_35: 'wings', R_36: 'knot', R_37: 'backclock', R_38: 'book', R_39: 'ash', R_40: 'necklace'
  };
  var RG = {
    watch: function () { return '<circle cx="24" cy="27" r="13" fill="url(#cbBrass)"/><g color="#0E0F22">' + clockFace(24, 27, 10, { sw: 1.2, h: 10, m: 2 }) + '</g><rect x="21" y="8" width="6" height="6" rx="2" fill="url(#cbBrass)"/>'; },
    pouch: function () { return '<path d="M12 18 C8 30 10 40 24 40 C38 40 40 30 36 18Z" fill="' + PAL.sand + '"/><path d="M14 18 C18 12 30 12 34 18" stroke="#8A6A3A" stroke-width="3" fill="none"/><circle cx="20" cy="30" r="1.4" fill="#8A6A3A"/><circle cx="28" cy="34" r="1.4" fill="#8A6A3A"/>'; },
    bell: function () { return '<path d="M24 8 C14 8 14 20 13 28 C12 33 9 34 9 37 H39 C39 34 36 33 35 28 C34 20 34 8 24 8Z" fill="url(#cbBrass)"/><circle cx="24" cy="40" r="3.4" fill="#C08A3E"/><path d="M30 12 C34 14 34 18 34 18" stroke="#fff" stroke-width="1.4" opacity=".6" fill="none"/>'; },
    cog: function () { var s = ''; for (var i = 0; i < 8; i++) s += '<rect x="21.5" y="6" width="5" height="8" rx="1" fill="url(#cbBrass)" transform="rotate(' + i * 45 + ' 24 24)"/>'; return s + '<circle cx="24" cy="24" r="12" fill="url(#cbBrass)"/><circle cx="24" cy="24" r="4.4" fill="#0E0F22"/>'; },
    cup: function () { return '<path d="M10 18 H34 V28 C34 36 28 40 22 40 C16 40 10 36 10 28Z" fill="' + PAL.paper + '"/><path d="M34 22 C40 22 40 32 33 32" stroke="' + PAL.paper + '" stroke-width="3" fill="none"/><path d="M17 12 C15 9 19 8 17 5 M24 12 C22 9 26 8 24 5" stroke="' + PAL.paper + '" stroke-width="1.6" fill="none" opacity=".6"/><rect x="12" y="20" width="20" height="4" fill="' + PAL.rust + '" opacity=".6"/>'; },
    needle: function () { return '<path d="M10 38 L36 10" stroke="url(#cbMetal)" stroke-width="3" stroke-linecap="round"/><ellipse cx="34" cy="12" rx="2" ry="4" fill="none" stroke="#0E0F22" stroke-width="1.2" transform="rotate(42 34 12)"/><path d="M8 40 l3 -1" stroke="' + PAL.pink + '" stroke-width="2"/>'; },
    sun: function () { var s = '<circle cx="24" cy="24" r="9" fill="' + PAL.gold + '"/>'; for (var i = 0; i < 8; i++) s += '<rect x="23" y="4" width="2" height="7" rx="1" fill="' + PAL.gold + '" transform="rotate(' + i * 45 + ' 24 24)"/>'; return s; },
    coin: function () { return '<circle cx="24" cy="24" r="14" fill="#D9874E"/><circle cx="24" cy="24" r="10" fill="none" stroke="#FFD3A6" stroke-width="1.4"/><rect x="21" y="21" width="6" height="6" fill="#8A5530"/>'; },
    chime: function () { return '<path d="M8 10 H40" stroke="url(#cbMetal)" stroke-width="3" stroke-linecap="round"/><path d="M14 10 V30 M24 10 V36 M34 10 V26" stroke="url(#cbBrass)" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="40" r="2.4" fill="' + PAL.gold + '"/>'; },
    butterfly: function () { return butterfly(24, 24, .95, PAL.violet, PAL.pink); },
    thread: function () { return '<rect x="14" y="10" width="20" height="28" rx="3" fill="#6A5A9A"/><path d="M14 16 H34 M14 22 H34 M14 28 H34 M14 34 H34" stroke="' + PAL.steel + '" stroke-width="1.6"/><path d="M34 26 C42 28 40 40 30 42" stroke="' + PAL.steel + '" stroke-width="1.4" fill="none"/>'; },
    shard: function () { return '<path d="M24 4 L34 20 L28 44 L14 30 L16 14Z" fill="' + PAL.cyan + '" opacity=".85"/><path d="M24 4 L24 30 L14 30 M24 30 L28 44" stroke="#fff" stroke-width="1" opacity=".6" fill="none"/>'; },
    lens: function () { return '<circle cx="20" cy="20" r="11" fill="' + PAL.cyan + '" opacity=".35" stroke="url(#cbBrass)" stroke-width="3"/><path d="M28 28 L40 40" stroke="url(#cbBrass)" stroke-width="5" stroke-linecap="round"/><path d="M14 16 C15 13 18 11 21 11" stroke="#fff" stroke-width="1.6" fill="none"/>'; },
    feather: function () { return '<path d="M38 8 C22 10 12 22 12 38 C26 36 36 26 38 8Z" fill="' + PAL.paper + '"/><path d="M38 8 L10 40" stroke="#8C86A8" stroke-width="1.6"/>'; },
    key: function () { return '<circle cx="15" cy="17" r="7" fill="none" stroke="url(#cbBrass)" stroke-width="4"/><path d="M20 22 L38 40 M30 32 L34 28 M34 36 L38 32" stroke="url(#cbBrass)" stroke-width="4" stroke-linecap="round"/>'; },
    compass: function () { return '<circle cx="24" cy="24" r="15" fill="#1E1B33" stroke="url(#cbBrass)" stroke-width="3"/><path d="M24 12 L28 24 L24 36 L20 24Z" fill="' + PAL.pink + '"/><path d="M24 24 L28 24 L24 36 L20 24Z" fill="' + PAL.paper + '"/>'; },
    candle: function () { return '<rect x="18" y="20" width="12" height="20" rx="2" fill="' + PAL.paper + '"/><path d="M24 6 C28 10 28 16 24 18 C20 16 20 10 24 6Z" fill="' + PAL.gold + '"/><rect x="12" y="40" width="24" height="3" rx="1.5" fill="url(#cbBrass)"/>'; },
    map: function () { return '<path d="M6 12 L16 8 L32 12 L42 8 V36 L32 40 L16 36 L6 40Z" fill="' + PAL.sand + '"/><path d="M16 8 V36 M32 12 V40" stroke="#8A6A3A" stroke-width="1"/><path d="M12 30 C18 22 26 30 36 18" stroke="' + PAL.pink + '" stroke-width="1.8" stroke-dasharray="2 2" fill="none"/>'; },
    hourglass: function () { return '<path d="M12 6 H36 M12 42 H36" stroke="url(#cbBrass)" stroke-width="3" stroke-linecap="round"/><path d="M14 8 C14 18 22 20 22 24 C22 28 14 30 14 40 H34 C34 30 26 28 26 24 C26 20 34 18 34 8Z" fill="' + PAL.cyan + '" opacity=".35" stroke="' + PAL.paper + '" stroke-width="1.4"/><path d="M18 38 C20 32 28 32 30 38Z" fill="' + PAL.sand + '"/>'; },
    hourglass2: function () { return RG.hourglass() + '<path d="M10 10 L38 38" stroke="' + PAL.pink + '" stroke-width="2"/>'; },
    spring: function () { return '<path d="M14 8 C34 8 34 14 14 14 C34 14 34 20 14 20 C34 20 34 26 14 26 C34 26 34 32 14 32 C34 32 34 38 14 38" stroke="url(#cbMetal)" stroke-width="2.6" fill="none"/>'; },
    ring: function () { return '<circle cx="24" cy="28" r="11" fill="none" stroke="url(#cbBrass)" stroke-width="4"/><path d="M24 6 L30 14 L24 18 L18 14Z" fill="' + PAL.violet + '"/>'; },
    scroll: function () { return '<rect x="12" y="10" width="24" height="28" fill="' + PAL.sand + '"/><circle cx="12" cy="10" r="4" fill="#C9A66B"/><circle cx="36" cy="38" r="4" fill="#C9A66B"/><path d="M17 18 H31 M17 24 H31 M17 30 H27" stroke="#8A6A3A" stroke-width="1.4"/>'; },
    net: function () { return '<ellipse cx="24" cy="18" rx="13" ry="11" fill="none" stroke="' + PAL.paper + '" stroke-width="2"/><path d="M14 12 L34 24 M34 12 L14 24 M24 7 V29" stroke="' + PAL.paper + '" stroke-width="1" opacity=".6"/><path d="M24 29 L24 44" stroke="#8A6A4A" stroke-width="3"/>'; },
    pendulum: function () { return '<path d="M8 6 H40" stroke="url(#cbMetal)" stroke-width="3" stroke-linecap="round"/><path d="M24 6 L32 32" stroke="url(#cbMetal)" stroke-width="2"/><circle cx="33" cy="36" r="7" fill="url(#cbBrass)"/>'; },
    mask: function () { return '<path d="M6 16 C14 12 34 12 42 16 C42 30 34 36 24 30 C14 36 6 30 6 16Z" fill="' + PAL.paper + '"/><ellipse cx="16" cy="21" rx="4" ry="3" fill="#0E0F22"/><ellipse cx="32" cy="21" rx="4" ry="3" fill="#0E0F22"/>'; },
    gem: function () { return '<path d="M24 6 L38 18 L24 42 L10 18Z" fill="' + PAL.mint + '"/><path d="M10 18 H38 M18 18 L24 42 L30 18 L24 6 L18 18" stroke="#0E0F22" stroke-width="1" opacity=".35" fill="none"/>'; },
    crown: function () { return '<path d="M8 36 L10 14 L18 22 L24 10 L30 22 L38 14 L40 36Z" fill="url(#cbBrass)"/><circle cx="24" cy="28" r="3" fill="' + PAL.pink + '"/>'; },
    eye: function () { return '<path d="M4 24 C12 12 36 12 44 24 C36 36 12 36 4 24Z" fill="' + PAL.paper + '"/><circle cx="24" cy="24" r="7" fill="' + PAL.violet + '"/><circle cx="24" cy="24" r="3" fill="#0E0F22"/>'; },
    glove: function () { return '<path d="M14 40 V22 C14 18 18 18 18 22 V12 C18 8 22 8 22 12 V10 C22 6 26 6 26 10 V12 C26 8 30 8 30 12 V20 C32 16 36 18 34 22 L30 36 C29 39 26 40 24 40Z" fill="' + PAL.rust + '"/><path d="M14 34 H30" stroke="url(#cbBrass)" stroke-width="2"/>'; },
    sun2: function () { return RG.sun() + '<g color="#0E0F22">' + clockFace(24, 24, 6.5, { sw: .9, h: 12, m: 3 }) + '</g>'; },
    anchor: function () { return '<circle cx="24" cy="10" r="4" fill="none" stroke="' + PAL.gold + '" stroke-width="2.6"/><path d="M24 14 V40 M16 20 H32 M10 30 C12 40 36 40 38 30" stroke="' + PAL.gold + '" stroke-width="3" fill="none" stroke-linecap="round"/>'; },
    mirror: function () { return '<ellipse cx="24" cy="20" rx="12" ry="15" fill="' + PAL.cyan + '" opacity=".4" stroke="url(#cbMetal)" stroke-width="3"/><path d="M24 35 V44" stroke="url(#cbMetal)" stroke-width="4"/><path d="M18 14 L24 22" stroke="#fff" stroke-width="1.4"/>'; },
    star: function () { return '<path d="M24 4 l5 13 l14 1 l-11 9 l4 14 l-12 -8 l-12 8 l4 -14 l-11 -9 l14 -1Z" fill="' + PAL.gold + '"/>'; },
    wings: function () { return butterfly(24, 24, 1.05, PAL.gold, PAL.mint) + '<circle cx="24" cy="24" r="20" fill="url(#cbGlow)"/>'; },
    knot: function () { return '<path d="M10 24 C10 12 24 12 24 24 C24 36 38 36 38 24 C38 12 24 12 24 24 C24 36 10 36 10 24Z" stroke="' + PAL.violet + '" stroke-width="3.4" fill="none"/>'; },
    backclock: function () { return '<g color="' + PAL.violet + '">' + clockFace(24, 24, 15, { sw: 2, h: 2, m: 10 }) + '</g><path d="M38 10 L40 18 L32 16" stroke="' + PAL.pink + '" stroke-width="2.4" fill="none"/>'; },
    book: function () { return '<path d="M6 10 C14 8 20 10 24 12 C28 10 34 8 42 10 V38 C34 36 28 38 24 40 C20 38 14 36 6 38Z" fill="' + PAL.paper + '"/><path d="M24 12 V40" stroke="#8C86A8" stroke-width="1.4"/><g color="' + PAL.violet + '">' + clockFace(15, 24, 5, { sw: .8, h: 4, m: 0 }) + '</g>'; },
    ash: function () { return '<path d="M10 16 H34 L38 20 V40 H10Z" fill="#8C86A8" opacity=".6"/><path d="M14 40 C16 32 22 36 24 30 C26 36 32 32 34 40Z" fill="' + PAL.rust + '"/><path d="M20 26 h10 M18 22 h14" stroke="#0E0F22" stroke-width="1" opacity=".5"/>'; },
    necklace: function () { return '<path d="M8 8 C10 26 38 26 40 8" stroke="url(#cbBrass)" stroke-width="2" fill="none"/><circle cx="24" cy="31" r="9" fill="url(#cbBrass)"/><g color="#0E0F22">' + clockFace(24, 31, 6.6, { sw: .9, h: 12, m: 0 }) + '</g>'; }
  };
  var RAR_RING = { C: '#A9B2CF', R: '#7FD8FF', X: '#FFD18E', V: '#B9A7FF' };
  function relic(id, rar) {
    var g = RG[RELIC_G[id]] || RG.gem;
    return svg('0 0 48 48', '<circle cx="24" cy="24" r="22.5" fill="#15142C" stroke="' + (RAR_RING[rar] || '#A9B2CF') + '" stroke-width="1.6"/>' + g(), 'relic-art');
  }

  /* ---------- act backdrops ---------- */
  var BG = {
    1: ['#2A1F1A', '#14101A', PAL.sand], 2: ['#10243A', '#0D1020', PAL.cyan], 3: ['#22184A', '#0E0B22', PAL.violet], 0: ['#1A1838', '#0E0F22', PAL.gold]
  };
  function backdrop(act, seed) {
    var c = BG[act] || BG[0], h = hash('bg' + act + (seed || '')), s = '';
    s += '<defs><linearGradient id="bgg' + act + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>';
    s += '<rect width="400" height="300" fill="url(#bgg' + act + ')"/>';
    for (var i = 0; i < 7; i++) {
      var x = (h >>> (i * 3)) % 400, y = ((h >>> (i * 2 + 5)) % 220) + 20, r = 14 + ((h >>> i) % 40);
      s += '<g color="' + c[2] + '" opacity="' + (.05 + (i % 3) * .03) + '">' + clockFace(x, y, r, { sw: 1.2, h: (h >>> i) % 12, m: (h >>> (i + 4)) % 12 }) + '</g>';
    }
    if (act === 1) s += '<path d="M0 260 H400 V300 H0Z" fill="#000" opacity=".25"/><path d="M40 260 V120 L70 100 L100 120 V260 M300 260 V140 L330 116 L360 140 V260" fill="#000" opacity=".18"/>';
    if (act === 2) s += '<path d="M0 250 H400" stroke="' + PAL.cyan + '" stroke-width="1" opacity=".2"/><path d="M60 250 V150 H140 V250 M260 250 V170 H340 V250" fill="none" stroke="' + PAL.cyan + '" stroke-width="1" opacity=".14"/>';
    if (act === 3) for (var j = 0; j < 30; j++) s += '<circle cx="' + ((h * (j + 3)) % 400) + '" cy="' + ((h >>> (j % 16)) % 300) + '" r="' + (.6 + (j % 3) * .5) + '" fill="#fff" opacity="' + (.2 + (j % 4) * .12) + '"/>';
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="backdrop">' + s + '</svg>';
  }

  function logo() {
    return svg('0 0 120 120', '<circle cx="60" cy="60" r="56" fill="#15142C"/><g color="' + PAL.gold + '">' + clockFace(60, 60, 44, { sw: 2.4, h: 10, m: 2 }) + '</g>' + butterfly(60, 60, 1.6, PAL.violet, PAL.mint), 'logo');
  }

  root.CB_ART = { DEFS: DEFS, PAL: PAL, fox: fox, enemy: enemy, intentIcon: intentIcon, glyph: glyph, cardArt: cardArt, relic: relic, backdrop: backdrop, logo: logo, clockFace: clockFace, butterfly: function (x, y, s, a, b) { return svg('0 0 48 48', butterfly(24, 24, s || 1, a || PAL.violet, b)); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
