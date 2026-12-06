/* ZERO'S STRANGE MART — the store, drawn as one SVG (1920×1080) from a scene state.
 * Four bays of 960×540: A counter & entrance · B drinks & fridge · C snacks & goods · D stockroom & hallway.
 * Everything a player can point at carries data-k="<zone>.<thing>"; anomalies list those keys as their marks.
 * The renderer never decides what is strange: it only draws the state it is given. */
(function (root) {
  'use strict';
  var D = root.ZM_DATA;
  var li = 0;
  function L(a) { return a == null ? '' : (a[li] != null ? a[li] : a[0]); }
  function h(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function T(ko, en, ja, zh) { return [ko, en, ja, zh]; }

  var TX = {
    logo: T('별빛마트', 'Starlight Mart', '星光マート', '星光便利店'),
    drinks: T('음료 · COLD DRINKS', 'COLD DRINKS', 'ドリンク · COLD DRINKS', '饮料 · COLD DRINKS'),
    snacks: T('과자 · 생활용품', 'SNACKS & GOODS', 'お菓子 · 日用品', '零食 · 日用品'),
    staff: T('창고', 'STOCKROOM', '倉庫', '仓库'),
    restroom: T('화장실 →', 'RESTROOM →', 'トイレ →', '洗手间 →'),
    order: T('발주표', 'ORDER SHEET', '発注表', '订货单'),
    soldout: T('품절', 'SOLD OUT', '品切れ', '售罄'),
    total: T('합계', 'TOTAL', '合計', '合计'),
    discount: T('행사할인', 'Discount', '割引', '折扣'),
    reprint: T('재발행', 'REPRINT', '再発行', '补打'),
    night: T('야간 모드 · 파랑', 'NIGHT MODE · BLUE', '夜間モード · 青', '夜间模式 · 蓝'),
    range: T('적정 1~5℃', 'SAFE 1–5℃', '適正 1〜5℃', '适宜 1~5℃'),
    temp: T('냉장 온도', 'FRIDGE TEMP', '庫内温度', '冷藏温度'),
    defrost: T('제상 중', 'DEFROST', '霜取り中', '除霜中'),
    wet: T('미끄럼 주의', 'WET FLOOR', '足元注意', '小心地滑'),
    newTag: T('신상품 교체 중', 'NEW ITEM SWAP', '新商品入替中', '更换新品中'),
    cleaning: T('청소 중', 'CLEANING', '清掃中', '清洁中'),
    humid: T('가습 중', 'HUMIDIFIER', '加湿中', '加湿中'),
    parcel: T('택배', 'PARCEL', '宅配', '快递'),
    storageNote: [T('22시 이후', 'After 10pm', '22時以降', '22点以后'), T('입고 중', 'restocking', '入荷中', '入货中')],
    clockNote: { battery: [T('배터리', 'Battery', '電池', '电池'), T('교체 중', 'changing', '交換中', '更换中')], repair: [T('시계 수리 중', 'Clock at', '時計修理中', '挂钟维修中'), T('임시 시계', 'the repair shop', '仮の時計', '临时用钟')] },
    flyer: {
      none: [T('오늘도', 'Have a', '今夜も', '今晚也'), T('좋은 밤', 'good night', 'よい夜を', '晚安'), '★'],
      cola: [T('이번 주 행사', 'THIS WEEK', '今週のセール', '本周促销'), T('콜라', 'Cola', 'コーラ', '可乐'), '1,200'],
      bogo: [T('이번 주 행사', 'THIS WEEK', '今週のセール', '本周促销'), T('삼각김밥', 'Rice balls', 'おにぎり', '饭团'), '1+1']
    },
    memo: {
      eco: [T('절전 모드', 'POWER SAVING', '節電モード', '节电模式'), T('형광등 2개 소등', '2 tubes off', '蛍光灯2本消灯', '关闭2根灯管')],
      ledger: [T('외상 장부', 'TAB BOOK', 'ツケ帳', '赊账本'), T('꽃집 — 테이프', 'Florist — tape', '花屋 — テープ', '花店 — 胶带')],
      delivery: [T('택배 입고', 'DELIVERY', '宅配入荷', '快递入货'), T('3상자 → 창고 앞', '3 boxes → stockroom', '3箱 → 倉庫前', '3箱 → 仓库前')]
    },
    maint: [T('점검 중', 'MAINTENANCE', '点検中', '检修中'), T('02:00–05:00', '02:00–05:00', '02:00–05:00', '02:00–05:00')],
    sheetRows: [T('과자', 'Chips', 'お菓子', '薯片'), T('쿠키', 'Cookies', 'クッキー', '饼干'), T('컵라면', 'Noodles', 'カップ麺', '杯面'), T('휴지', 'Tissues', 'ティッシュ', '纸巾')],
    prod: {
      cola: T('콜라', 'Cola', 'コーラ', '可乐'), cider: T('사이다', 'Soda', 'サイダー', '汽水'), water: T('생수', 'Water', '水', '矿泉水'),
      tea: T('보리차', 'Barley tea', '麦茶', '大麦茶'), coffee: T('커피', 'Coffee', 'コーヒー', '咖啡'), milk: T('우유', 'Milk', '牛乳', '牛奶'),
      juice: T('주스', 'Juice', 'ジュース', '果汁'), energy: T('에너지', 'Energy', 'エナジー', '能量饮料')
    }
  };

  var EYE = { q: '#7FF5E0', amber: '#FFB25B' };

  /* ---------- shared pieces ---------- */
  function defs() {
    return '<defs>' +
      '<clipPath id="zbay"><rect width="960" height="540"/></clipPath>' +
      '<clipPath id="zglass"><rect x="48" y="68" width="204" height="394"/></clipPath>' +
      '<clipPath id="zmirror"><rect x="624" y="94" width="272" height="232" rx="6"/></clipPath>' +
      '<clipPath id="zcctv"><rect x="570" y="80" width="190" height="106" rx="3"/></clipPath>' +
      '<clipPath id="zcorr"><path d="M344 108H556V470H344Z"/></clipPath>' +
      '<linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25335A"/><stop offset="1" stop-color="#19233D"/></linearGradient>' +
      '<linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2640"/><stop offset="1" stop-color="#10182B"/></linearGradient>' +
      '<radialGradient id="gTube" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#EAF6FF" stop-opacity=".42"/><stop offset="1" stop-color="#EAF6FF" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="gWarm" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#FFB86B" stop-opacity=".5"/><stop offset="1" stop-color="#FFB86B" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#18305A"/><stop offset="1" stop-color="#0B1528"/></linearGradient>' +
      '<linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A93E6"/><stop offset="1" stop-color="#22457F"/></linearGradient>' +
      '<linearGradient id="gGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FD98A"/><stop offset="1" stop-color="#1D6B47"/></linearGradient>' +
      '<linearGradient id="gMirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#40567F"/><stop offset="1" stop-color="#25355A"/></linearGradient>' +
      '<linearGradient id="gDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE3FF"/><stop offset="1" stop-color="#FFF1D2"/></linearGradient>' +
      '<linearGradient id="gCounter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C3D62"/><stop offset="1" stop-color="#1D2944"/></linearGradient>' +
      '<linearGradient id="gCorr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0F2F35"/><stop offset="1" stop-color="#07151A"/></linearGradient>' +
      '<radialGradient id="gLamp"><stop offset="0" stop-color="#FFD18E" stop-opacity=".35"/><stop offset="1" stop-color="#FFD18E" stop-opacity="0"/></radialGradient>' +
      '<filter id="zglow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>';
  }

  function tube(i, x, state) {
    var on = state !== 'off', warm = state === 'warm';
    var col = !on ? '#36425C' : warm ? '#FFC98A' : '#F3FAFF';
    return '<g data-k="L.' + i + '">' +
      '<rect x="' + (x - 6) + '" y="6" width="252" height="22" rx="5" fill="#1E2A43"/>' +
      '<rect x="' + x + '" y="12" width="240" height="10" rx="5" fill="' + col + '"' + (on ? ' filter="url(#zglow)"' : '') + '/></g>';
  }
  function tubeGlow(x, state) {
    if (state === 'off') return '';
    return '<ellipse cx="' + (x + 120) + '" cy="30" rx="230" ry="150" fill="url(#' + (state === 'warm' ? 'gWarm' : 'gTube') + ')"/>';
  }
  function bayShell(b, st, floorK) {
    var t0 = st.tubes[2 * b], t1 = st.tubes[2 * b + 1];
    var o = '<rect width="960" height="540" fill="url(#gWall)"/>';
    o += '<rect y="466" width="960" height="6" fill="#2D3C5E"/>';
    o += '<g' + (floorK ? ' data-k="' + floorK + '"' : '') + '><rect y="472" width="960" height="68" fill="url(#gFloor)"/>';
    for (var x = 0; x <= 960; x += 80) o += '<path d="M' + x + ' 472 L' + (x + (x - 480) * 0.25) + ' 540" stroke="#26334F" stroke-width="2"/>';
    o += '<path d="M0 500H960" stroke="#26334F" stroke-width="2"/></g>';
    o += tubeGlow(150, t0) + tubeGlow(570, t1);
    o += '<rect width="960" height="34" fill="#0C1324"/>';
    o += tube(2 * b, 150, t0) + tube(2 * b + 1, 570, t1);
    return o;
  }

  /* ---------- Zero (the player). Origin = centre of the counter line. ---------- */
  function zero(x, y, s, opt) {
    opt = opt || {};
    var eye = EYE[opt.eye] || EYE.q;
    var o = '<g transform="translate(' + x + ' ' + y + ') scale(' + (opt.flip ? -s : s) + ' ' + s + ')"' + (opt.opacity != null ? ' opacity="' + opt.opacity + '"' : '') + '>';
    o += '<rect x="-60" y="-64" width="16" height="58" rx="8" fill="#D9E1EE"/>';
    o += opt.wave ? '<rect x="44" y="-158" width="16" height="96" rx="8" fill="#D9E1EE"/><circle cx="52" cy="-162" r="11" fill="#EEF2F8"/>'
      : '<rect x="44" y="-64" width="16" height="58" rx="8" fill="#D9E1EE"/>';
    o += '<rect x="-46" y="-72" width="92" height="84" rx="26" fill="#E6ECF5" stroke="#BFC9DA" stroke-width="2"/>';
    o += '<circle cx="0" cy="-40" r="10" fill="' + eye + '" opacity=".9"/>';
    o += '<rect x="-17" y="-20" width="34" height="13" rx="3" fill="#C9D3E4"/><text x="0" y="-10" font-size="9" text-anchor="middle" fill="#2A3550" font-weight="700">ZR-0</text>';
    o += '<rect x="-13" y="-88" width="26" height="18" fill="#9AA7BE"/>';
    o += '<line x1="24" y1="-196" x2="34" y2="-216" stroke="#C9D2E2" stroke-width="4"/><circle cx="35" cy="-220" r="7" fill="#FFB86B"/>';
    o += '<circle cx="-66" cy="-140" r="15" fill="#DDE4EF" stroke="' + eye + '" stroke-width="3"/><circle cx="66" cy="-140" r="15" fill="#DDE4EF" stroke="' + eye + '" stroke-width="3"/>';
    o += '<rect x="-64" y="-198" width="128" height="114" rx="48" fill="#F2F5FA" stroke="#C9D2E2" stroke-width="2"/>';
    o += '<rect x="-50" y="-182" width="100" height="76" rx="30" fill="#142038"/>';
    o += '<path d="M-31 -136q10 -14 20 0M11 -136q10 -14 20 0" stroke="' + eye + '" stroke-width="6" stroke-linecap="round" fill="none"/>';
    o += '<path d="M-40 -170q20 -10 40 -6" stroke="#fff" stroke-opacity=".14" stroke-width="5" fill="none" stroke-linecap="round"/>';
    return o + '</g>';
  }

  /* ---------- guests. Origin = between the feet. ---------- */
  var LOOK = {
    G01: { top: '#2E3A55', pants: '#262F45', skin: '#F2C9A5', hair: '#1E1E28', shoe: '#14161E' },
    G02: { top: '#24406A', pants: '#1D2C47', skin: '#E3B48B', hair: '#2A2420', shoe: '#14161E' },
    G03: { top: '#7C889C', pants: '#3B4256', skin: '#F0CFB2', hair: '#4A3426', shoe: '#E9ECF2' },
    G04: { top: '#F08A4B', pants: '#2E3550', skin: '#D9A47F', hair: '#2A2420', shoe: '#1A1C25' },
    G05: { top: '#9B7FD1', pants: '#5E5577', skin: '#F0C8A8', hair: '#CFCFD8', shoe: '#6B5A4A' },
    G06: { top: '#FFD54F', pants: '#3E6FB0', skin: '#F6D2B5', hair: '#3A2A20', shoe: '#E04F5F' },
    G07: { top: '#D9E1EE', pants: '#2C3243', skin: '#C99872', hair: '#3B3D45', shoe: '#1A1C25' },
    G08: { top: '#6F8F7A', pants: '#5F7E6A', skin: '#D7A27F', hair: '#2A2420', shoe: '#2A2D33' },
    G09: { top: '#2B3048', pants: '#22263A', skin: '#E8C2A0', hair: '#2B3048', shoe: '#11131B' },
    G10: { top: '#4FB0A5', pants: '#5A6478', skin: '#F3D0B0', hair: '#6A4A2E', shoe: '#F2F2F2' },
    G11: { top: '#F3E9DC', pants: '#4A4F66', skin: '#EBC09A', hair: '#7A4A2E', shoe: '#3A2D24' },
    G12: { top: '#C3CEDF', pants: '#9AA7BE', skin: '#D3DBE8', hair: '#D3DBE8', shoe: '#7D8AA3' }
  };
  function face(g, c) {
    var e = g.expr || 0, o = '<circle cx="-10" cy="-252" r="3.2" fill="#1B2438"/><circle cx="10" cy="-252" r="3.2" fill="#1B2438"/>';
    o += e === 1 ? '<path d="M-8 -240q8 8 16 0" stroke="#1B2438" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      : e === 2 ? '<circle cx="0" cy="-238" r="3.4" fill="#1B2438"/>' : '<path d="M-7 -239h14" stroke="#1B2438" stroke-width="2.6" stroke-linecap="round"/>';
    return o + '<circle cx="-18" cy="-243" r="5" fill="#FF9AA8" opacity=".35"/><circle cx="18" cy="-243" r="5" fill="#FF9AA8" opacity=".35"/>';
  }
  function guestFigure(g, opt) {
    var c = LOOK[g.id] || LOOK.G01, back = g.pose === 'back' && !opt.reflection, id = g.id, o = '';
    // things behind the body
    if (id === 'G04') o += '<rect x="-58" y="-238" width="116" height="92" rx="8" fill="#3B4D6E"/><path d="M-20 -200h40" stroke="#8AF4D9" stroke-width="5"/>';
    if (id === 'G06' || id === 'G10') o += '<rect x="-50" y="-222" width="100" height="86" rx="18" fill="' + (id === 'G06' ? '#64B5F6' : '#8D6E63') + '"/>';
    if (id === 'G03') o += '<circle cx="0" cy="-244" r="38" fill="#69758A"/>';
    if (g.umbrella === 'open') o += '<line x1="0" y1="-282" x2="44" y2="-150" stroke="#3A3F52" stroke-width="4"/>';
    // legs and shoes
    if (id === 'G05') o += '<path d="M-40 -112H40L48 -40H-48Z" fill="' + c.pants + '"/><rect x="-18" y="-44" width="12" height="38" fill="' + c.skin + '"/><rect x="6" y="-44" width="12" height="38" fill="' + c.skin + '"/>';
    else o += '<rect x="-22" y="-114" width="17" height="108" rx="6" fill="' + c.pants + '"/><rect x="5" y="-114" width="17" height="108" rx="6" fill="' + c.pants + '"/>';
    o += '<ellipse cx="-14" cy="-6" rx="15" ry="7" fill="' + c.shoe + '"/><ellipse cx="14" cy="-6" rx="15" ry="7" fill="' + c.shoe + '"/>';
    // arms then torso
    var sleeve = id === 'G07' ? '#D9E1EE' : id === 'G11' ? c.skin : c.top;
    o += '<rect x="-57" y="-206" width="17" height="94" rx="8" fill="' + sleeve + '"/><rect x="40" y="-206" width="17" height="94" rx="8" fill="' + sleeve + '"/>';
    if (id === 'G11') o += '<rect x="-57" y="-206" width="17" height="30" rx="8" fill="#F3E9DC"/><rect x="40" y="-206" width="17" height="30" rx="8" fill="#F3E9DC"/>';
    o += '<circle cx="-48" cy="-110" r="8.5" fill="' + c.skin + '"/><circle cx="48" cy="-110" r="8.5" fill="' + c.skin + '"/>';
    o += '<rect x="-43" y="-214" width="86" height="114" rx="20" fill="' + c.top + '"/>';
    if (!back) {
      if (id === 'G01') o += '<path d="M-13 -214H13L0 -182Z" fill="#EEF2F8"/><path d="M-4 -206h8l3 40-7 9-7-9Z" fill="#2FA39A"/>';
      if (id === 'G02') o += '<circle cx="22" cy="-186" r="6.5" fill="#FFD18E"/><rect x="-36" y="-150" width="72" height="6" fill="#16223A"/>';
      if (id === 'G03') o += '<path d="M-20 -214v50M20 -214v50" stroke="#4E596C" stroke-width="5"/><path d="M-16 -150h32" stroke="#5E6A80" stroke-width="10" stroke-linecap="round"/>';
      if (id === 'G04') o += '<rect x="-30" y="-180" width="60" height="7" fill="#FFF" opacity=".55"/>';
      if (id === 'G07') o += '<path d="M-43 -214H-12V-100H-43ZM12 -214H43V-100H12Z" fill="#5E6E86"/>';
      if (id === 'G08') o += '<rect x="-14" y="-196" width="28" height="18" rx="3" fill="#5A7865"/><path d="M-30 -110h60" stroke="#5A7865" stroke-width="6"/>';
      if (id === 'G10') o += '<path d="M-30 -214L24 -150" stroke="#222" stroke-width="3"/><rect x="12" y="-160" width="24" height="16" rx="3" fill="#2A2A2A"/><circle cx="24" cy="-152" r="5" fill="#6FA8FF"/>';
      if (id === 'G11') o += '<path d="M-30 -196H30V-104H-30Z" fill="#7BC47F"/><circle cx="0" cy="-160" r="5" fill="#FFD18E"/><g fill="#FF9FB0"><circle cx="0" cy="-169" r="5"/><circle cx="9" cy="-160" r="5"/><circle cx="0" cy="-151" r="5"/><circle cx="-9" cy="-160" r="5"/></g><circle cx="0" cy="-160" r="4" fill="#FFD18E"/>';
      if (id === 'G12') o += '<rect x="-26" y="-186" width="52" height="20" rx="4" fill="#EEF2F8" stroke="#8A97AE"/><text x="0" y="-171" font-size="12" font-weight="800" text-anchor="middle" fill="#1A2438" font-family="ui-monospace,Menlo,monospace">ZR-7</text><circle cx="0" cy="-140" r="8" fill="#FFD18E" opacity=".8"/>';
    }
    // neck & head
    o += '<rect x="-8" y="-228" width="16" height="18" fill="' + c.skin + '"/>';
    if (id === 'G12') {
      o += '<rect x="-36" y="-290" width="72" height="64" rx="14" fill="#D3DBE8" stroke="#9AA7BE" stroke-width="2"/>';
      if (!back) o += '<rect x="-27" y="-280" width="54" height="30" rx="9" fill="#1A2438"/><circle cx="-11" cy="-265" r="4" fill="#FFD18E"/><circle cx="11" cy="-265" r="4" fill="#FFD18E"/>';
      o += '<line x1="0" y1="-290" x2="0" y2="-306" stroke="#9AA7BE" stroke-width="4"/><circle cx="0" cy="-308" r="5" fill="#8AF4D9"/>';
    } else {
      o += '<circle cx="0" cy="-250" r="30" fill="' + c.skin + '"/>';
      if (back) o += '<circle cx="0" cy="-252" r="31" fill="' + c.hair + '"/>';
      else {
        // hair
        if (id === 'G01' || id === 'G02' || id === 'G04' || id === 'G07' || id === 'G08') o += '<path d="M-30 -254a30 30 0 0 1 60 0q-8 -14 -30 -14t-30 14Z" fill="' + c.hair + '"/>';
        if (id === 'G03' || id === 'G10' || id === 'G06') o += '<path d="M-31 -250a31 31 0 0 1 62 0q-10 -18 -31 -18t-31 18Z" fill="' + c.hair + '"/>';
        if (id === 'G05') o += '<path d="M-31 -248a31 31 0 0 1 62 0q-6 -20 -31 -20t-31 20Z" fill="' + c.hair + '"/><circle cx="0" cy="-286" r="12" fill="' + c.hair + '"/>';
        if (id === 'G11') o += '<path d="M-31 -248a31 31 0 0 1 62 0q-6 -20 -31 -20t-31 20Z" fill="' + c.hair + '"/><path d="M26 -262q22 10 10 40" stroke="' + c.hair + '" stroke-width="10" fill="none" stroke-linecap="round"/>';
        if (id !== 'G04' && id !== 'G09') o += face(g, c);
        if (id === 'G05') o += '<circle cx="-10" cy="-252" r="7" fill="none" stroke="#6B5A4A" stroke-width="2"/><circle cx="10" cy="-252" r="7" fill="none" stroke="#6B5A4A" stroke-width="2"/><path d="M-3 -252h6" stroke="#6B5A4A" stroke-width="2"/>';
      }
      // headwear
      if (id === 'G02') o += '<rect x="-33" y="-288" width="66" height="22" rx="8" fill="#1C2C48"/><rect x="-38" y="-270" width="76" height="7" rx="3" fill="#16223A"/><circle cx="0" cy="-278" r="5" fill="#FFD18E"/>';
      if (id === 'G03') o += '<path d="M-34 -252a34 34 0 0 1 68 0" stroke="#20242E" stroke-width="7" fill="none"/><rect x="-40" y="-262" width="12" height="22" rx="5" fill="#20242E"/><rect x="28" y="-262" width="12" height="22" rx="5" fill="#20242E"/>';
      if (id === 'G04') o += '<circle cx="0" cy="-254" r="37" fill="#EEF1F6" stroke="#C5CCD9" stroke-width="3"/>' + (back ? '' : '<rect x="-31" y="-266" width="62" height="24" rx="11" fill="#1C2A44"/><path d="M-22 -262h26" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/>');
      if (id === 'G06') o += '<path d="M-31 -262a31 22 0 0 1 62 0Z" fill="#4FC3F7"/><rect x="' + (back ? -40 : 0) + '" y="-264" width="40" height="7" rx="3" fill="#29A0D4"/>';
      if (id === 'G07') o += '<path d="M-32 -264q32 -30 64 0Z" fill="#3B3D45"/><rect x="-6" y="-268" width="44" height="7" rx="3" fill="#2B2D35"/>';
      if (id === 'G08') o += '<path d="M-31 -262a31 20 0 0 1 62 0Z" fill="#4F6E5B"/><rect x="0" y="-266" width="38" height="7" rx="3" fill="#425D4C"/>';
      if (id === 'G09') o += '<path d="M-38 -238a38 46 0 0 1 76 0v40h-76Z" fill="#2B3048"/>' + (back ? '<circle cx="0" cy="-252" r="34" fill="#2B3048"/>' : '<ellipse cx="0" cy="-248" rx="22" ry="26" fill="' + c.skin + '"/><path d="M-22 -262q22 -16 44 0" stroke="#1E2236" stroke-width="10" fill="none"/><circle cx="-8" cy="-252" r="3" fill="#1B2438"/><circle cx="8" cy="-252" r="3" fill="#1B2438"/><rect x="-24" y="-240" width="48" height="16" rx="7" fill="#5B6B8C"/>');
      if (id === 'G10') o += '<path d="M-36 -266h72l-10 -22h-52Z" fill="#C9B48A"/>';
    }
    // things in the hands / in front
    if (id === 'G05') o += '<line x1="56" y1="-110" x2="68" y2="0" stroke="#8B6B4A" stroke-width="5" stroke-linecap="round"/>';
    if (id === 'G07' && !back) o += '<rect x="-60" y="-128" width="15" height="22" rx="3" fill="#8A5A3B"/><rect x="-62" y="-131" width="19" height="5" rx="2" fill="#EEE"/>';
    if (id === 'G08') o += '<line x1="48" y1="-118" x2="66" y2="-4" stroke="#B08B5A" stroke-width="5"/><ellipse cx="68" cy="-6" rx="22" ry="7" fill="#D9D4C4"/>';
    if (id === 'G10' && !back) o += '<rect x="-60" y="-128" width="14" height="22" rx="3" fill="#BDE6FF"/>';
    if (g.takes) o += '<circle cx="50" cy="-112" r="11" fill="none" stroke="#C9D3E4" stroke-width="6"/>';
    if (g.basket) o += '<path d="M36 -150q22 -26 44 0" stroke="#1E7F77" stroke-width="4" fill="none"/><rect x="32" y="-150" width="52" height="34" rx="5" fill="#2FA39A"/><path d="M40 -140h36M40 -128h36" stroke="#1E7F77" stroke-width="3"/>';
    if (g.hold === 'melon') o += '<circle cx="0" cy="-156" r="36" fill="#3FAE5A"/><path d="M-20 -186q-10 30 0 60M0 -192v72M20 -186q10 30 0 60" stroke="#1F6B33" stroke-width="5" fill="none"/><circle cx="-34" cy="-150" r="8.5" fill="' + c.skin + '"/><circle cx="34" cy="-150" r="8.5" fill="' + c.skin + '"/>';
    if (g.umbrella === 'open') o += '<path d="M-86 -276Q0 -372 86 -276Q64 -290 43 -276Q22 -292 0 -276Q-22 -292 -43 -276Q-64 -290 -86 -276Z" fill="#BCA7FF" stroke="#8C76D6" stroke-width="2"/><path d="M0 -330V-276M-43 -310L-43 -276M43 -310L43 -276" stroke="#8C76D6" stroke-width="2"/>';
    if (g.umbrella === 'closed') o += '<path d="M-50 -114q-6 50 -2 104q8 -54 4 -104Z" fill="#5C7DB8" stroke="#3F5F99" stroke-width="2"/><path d="M-50 -118q-10 -10 0 -16" stroke="#3F5F99" stroke-width="3" fill="none"/><circle cx="-54" cy="8" r="2.6" fill="#9FC3FF"/><circle cx="-48" cy="16" r="2" fill="#9FC3FF"/>';
    return o;
  }
  function guestScale(g) { return (g.id === 'G06' ? 0.62 : g.id === 'G05' ? 0.9 : 1) * (g.big ? 1.72 : 1); }
  function guest(g, slot, cx, fy, opt) {
    opt = opt || {};
    var s = guestScale(g) * (opt.scale || 1), lift = g.float ? 40 : 0, o = '';
    if (!opt.noShadow) {
      o += '<ellipse cx="' + cx + '" cy="' + (fy + 2) + '" rx="' + (46 * s * (g.float ? 0.7 : 1)) + '" ry="' + (8 * s) + '" fill="#000" opacity="' + (g.float ? 0.18 : 0.38) + '"/>';
      if (g.shadow2) o += '<ellipse cx="' + (cx + 64 * s) + '" cy="' + (fy + 4) + '" rx="' + (58 * s) + '" ry="' + (7 * s) + '" fill="#000" opacity=".32" transform="skewX(-30)" transform-origin="' + cx + ' ' + fy + '"/>';
    }
    o += '<g transform="translate(' + cx + ' ' + (fy - lift) + ') scale(' + s + ')">' + guestFigure(g, opt) + '</g>';
    if (opt.reflection) return o;
    return '<g data-k="guest.' + slot + '" data-gid="' + g.id + '" class="z-guest">' + o + '</g>';
  }

  /* ---------- bay A: counter & entrance ---------- */
  function clockFace(st) {
    var cx = 420, cy = 128, R = 46, c = st.clock, real = st.time.h * 60 + st.time.m;
    var o = '<g data-k="A.clock">';
    if (c.digital) {
      o += '<rect x="364" y="102" width="112" height="54" rx="10" fill="#0E1626" stroke="#3A4A6A" stroke-width="3"/>';
      o += '<text x="420" y="139" font-size="28" text-anchor="middle" fill="#9CFFB0" font-family="ui-monospace,Menlo,monospace" font-weight="700">' + p2(st.time.h) + ':' + p2(st.time.m) + '</text>';
      return o + '</g>';
    }
    var shown = real + c.offset;
    var n = c.numerals === '13' ? 13 : 12, step = 360 / n, sign = c.numerals === 'rev' ? -1 : 1;
    o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 6) + '" fill="#2B3A58"/><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#EEF2F8"/>';
    for (var i = 1; i <= n; i++) {
      var a = (sign * i * step - 90) * Math.PI / 180;
      o += '<text x="' + (cx + Math.cos(a) * (R - 12)).toFixed(1) + '" y="' + (cy + Math.sin(a) * (R - 12) + 3.6).toFixed(1) + '" font-size="10" text-anchor="middle" fill="#2A3550" font-weight="700">' + i + '</text>';
      var a2 = (i * step - 90) * Math.PI / 180;
      o += '<line x1="' + (cx + Math.cos(a2) * (R - 3)).toFixed(1) + '" y1="' + (cy + Math.sin(a2) * (R - 3)).toFixed(1) + '" x2="' + (cx + Math.cos(a2) * R).toFixed(1) + '" y2="' + (cy + Math.sin(a2) * R).toFixed(1) + '" stroke="#55627E" stroke-width="2"/>';
    }
    var mA = (shown % 60) * 6, hA = ((shown / 60) % 12) * 30;
    o += '<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - 24) + '" stroke="#1B2438" stroke-width="5" stroke-linecap="round" transform="rotate(' + hA.toFixed(1) + ' ' + cx + ' ' + cy + ')"/>';
    o += '<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - 36) + '" stroke="#1B2438" stroke-width="3.5" stroke-linecap="round" transform="rotate(' + mA.toFixed(1) + ' ' + cx + ' ' + cy + ')"/>';
    var sA = c.stopped ? 42 : st.time.s * 6 * c.dir;
    o += '<g class="z-sec" data-dir="' + (c.stopped ? 0 : c.dir) + '" data-cx="' + cx + '" data-cy="' + cy + '" data-a="' + sA + '" transform="rotate(' + sA + ' ' + cx + ' ' + cy + ')"><line x1="' + cx + '" y1="' + (cy + 8) + '" x2="' + cx + '" y2="' + (cy - 40) + '" stroke="#F08A4B" stroke-width="2"/></g>';
    o += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#1B2438"/>';
    return o + '</g>';
  }
  function clockNote(st) {
    if (!st.clockNote) return '';
    var t = TX.clockNote[st.clockNote];
    return '<g data-k="A.clocknote" transform="rotate(5 506 174)"><rect x="480" y="150" width="56" height="50" fill="#FFE58A"/><path d="M480 150h56v6h-56Z" fill="#F2CF5B"/>' +
      '<text x="508" y="172" font-size="9" text-anchor="middle" fill="#4A3A10" font-weight="700">' + h(L(t[0])) + '</text><text x="508" y="186" font-size="9" text-anchor="middle" fill="#4A3A10">' + h(L(t[1])) + '</text></g>';
  }
  function cctvTime(st, extraMin) {
    var total = st.time.h * 60 + st.time.m + (st.cctv.offset || 0) + (extraMin || 0);
    total = (total + 1440) % 1440;
    return p2(Math.floor(total / 60)) + ':' + p2(total % 60);
  }
  function cctv(st) {
    var c = st.cctv, o = '<g data-k="A.cctv"><line x1="665" y1="30" x2="665" y2="72" stroke="#33405A" stroke-width="6"/>';
    o += '<rect x="560" y="70" width="210" height="126" rx="8" fill="#121826" stroke="#33405A" stroke-width="3"/>';
    o += '<g clip-path="url(#zcctv)"><rect x="570" y="80" width="190" height="106" fill="#0A1F1D"/>';
    if (c.mode === 'maint') {
      var r = (st.night * 9301 + 49297) % 233280;
      for (var i = 0; i < 90; i++) { r = (r * 9301 + 49297) % 233280; var x = 570 + (r % 190), y = 80 + ((r >> 3) % 106); o += '<rect x="' + x + '" y="' + y + '" width="' + (3 + r % 9) + '" height="2" fill="#BFD0D8" opacity="' + (0.15 + (r % 5) / 10) + '"/>'; }
      o += '<rect x="586" y="112" width="158" height="40" rx="4" fill="#0A1F1D" opacity=".85"/><text x="665" y="129" font-size="12" text-anchor="middle" fill="#FFD18E" font-weight="700">' + h(L(TX.maint[0])) + '</text><text x="665" y="145" font-size="10" text-anchor="middle" fill="#DFFFF7" font-family="ui-monospace,Menlo,monospace">' + h(L(TX.maint[1])) + '</text>';
    } else if (c.view === 'corridor') {
      o += '<rect x="570" y="80" width="190" height="106" fill="#06191C"/><path d="M570 80L652 124M760 80L678 124M570 186L652 142M760 186L678 142" stroke="#2FA39A" stroke-width="1.5"/><rect x="652" y="124" width="26" height="18" fill="#0C2A2E" stroke="#2FA39A"/>';
      for (var k = 0; k < 4; k++) { var t = k / 4, w = 40 - t * 32, yy = 86 + t * 34; o += '<rect x="' + (665 - w / 2) + '" y="' + yy + '" width="' + w + '" height="3" fill="#8AF4D9" opacity="' + (0.9 - t * 0.5) + '"/>'; }
    } else {
      // the camera looks at the stockroom door (zone D)
      var open = st.cctvShowsOpen || st.storage === 'open';
      o += '<rect x="570" y="166" width="190" height="20" fill="#0F2A27"/><rect x="618" y="96" width="70" height="72" fill="#16302C"/>';
      if (open) o += '<rect x="624" y="100" width="58" height="66" fill="#030807"/><rect x="636" y="140" width="18" height="14" fill="#5A4A33"/><rect x="656" y="130" width="20" height="24" fill="#6A573B"/><path d="M624 100l12 5v58l-12 3Z" fill="#2E4A44"/>';
      else {
        o += '<rect x="624" y="100" width="58" height="66" fill="#2E4A44" stroke="#4E7A70"/><rect x="638" y="110" width="30" height="10" fill="#5E8A80"/><rect x="672" y="130" width="4" height="10" fill="#8ABFB2"/>';
        if (st.storage === 'corridor') o += '<rect x="676" y="100" width="6" height="66" fill="#8AF4D9" opacity=".7"/>';
        if (st.storage === 'door2') o += '<rect x="636" y="134" width="22" height="30" fill="none" stroke="#8ABFB2"/>';
      }
    }
    for (var s2 = 0; s2 < 106; s2 += 4) o += '<rect x="570" y="' + (80 + s2) + '" width="190" height="1" fill="#000" opacity=".18"/>';
    if (c.mode !== 'maint') {
      var dateStr = p2(st.date.m) + '/' + p2(st.date.d);
      var label = c.mode === 'replay' ? c.label : c.label;
      o += '<text x="576" y="93" font-size="10" fill="#CFF7EE" font-family="ui-monospace,Menlo,monospace">' + h(label) + '</text>';
      if (c.mode === 'replay') o += '<text x="754" y="93" font-size="10" text-anchor="end" fill="#FFD18E" font-weight="700" font-family="ui-monospace,Menlo,monospace">▶ REPLAY</text>';
      else o += '<circle cx="748" cy="89" r="3.5" fill="#FF6B6B"/><text x="740" y="93" font-size="9" text-anchor="end" fill="#FF9B9B" font-family="ui-monospace,Menlo,monospace">REC</text>';
      var tm = cctvTime(st, c.mode === 'replay' ? -23 : 0);
      o += '<text class="z-cctv" x="576" y="181" font-size="11" fill="#DFFFF7" font-family="ui-monospace,Menlo,monospace" data-dir="' + (c.mode === 'replay' ? 1 : c.secDir) + '" data-pre="' + dateStr + ' ' + tm + ':" data-s="' + st.time.s + '">' + dateStr + ' ' + tm + ':' + p2(st.time.s) + '</text>';
    }
    o += '</g></g>';
    return o;
  }
  function doorReflection(st) {
    if (st.doorRefl === 'none') return '<rect x="150" y="330" width="102" height="4" fill="#C7D1E4" opacity=".14"/>';
    var o = '<rect x="150" y="330" width="102" height="4" fill="#C7D1E4" opacity=".14"/>';
    var eye = st.zeroEye;
    if (st.doorRefl === 'double') o += zero(186, 334, 0.42, { flip: true, opacity: 0.34, eye: eye }) + zero(232, 334, 0.42, { flip: true, opacity: 0.34, eye: eye });
    else o += zero(214, 334, 0.42, { flip: true, opacity: 0.34, eye: eye, wave: st.doorRefl === 'wave' });
    return o;
  }
  function bayA(st) {
    var o = bayShell(0, st);
    // wall poster
    o += '<rect x="296" y="70" width="56" height="74" rx="4" fill="#121A2E" stroke="#2F4168" stroke-width="2"/><path d="M324 88l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#FFD18E"/><text x="324" y="132" font-size="9" text-anchor="middle" fill="#8AF4D9" font-weight="700">24H</text>';
    // entrance door
    o += '<g data-k="A.door"><rect x="40" y="60" width="220" height="410" rx="4" fill="#0A1120" stroke="#4A5C80" stroke-width="8"/>';
    o += '<g clip-path="url(#zglass)"><rect x="48" y="68" width="204" height="394" fill="url(#gGlass)"/>';
    o += '<circle cx="200" cy="170" r="46" fill="url(#gLamp)"/><rect x="198" y="174" width="4" height="140" fill="#1A2A48"/><circle cx="200" cy="170" r="5" fill="#FFD18E"/>';
    o += '<path d="M48 384h36v-52h30v36h26v-72h40v62h50v110H48Z" fill="#0E1A33"/><g fill="#FFD18E" opacity=".45"><rect x="120" y="318" width="5" height="6"/><rect x="152" y="306" width="5" height="6"/><rect x="164" y="330" width="5" height="6"/></g>';
    o += doorReflection(st);
    if (st.rain) {
      for (var i = 0; i < 26; i++) { var x = 54 + (i * 37) % 196, y = 70 + (i * 53) % 380; o += '<path d="M' + x + ' ' + y + 'l-7 22" stroke="#9FC3FF" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>'; }
      for (var j = 0; j < 12; j++) o += '<circle cx="' + (60 + (j * 61) % 188) + '" cy="' + (90 + (j * 97) % 360) + '" r="2.4" fill="#BFD8FF" opacity=".55"/>';
    }
    o += '<path d="M60 70H104L60 214Z" fill="#fff" opacity=".05"/></g>';
    o += '<rect x="148" y="64" width="4" height="402" fill="#4A5C80"/><rect x="130" y="250" width="7" height="48" rx="3" fill="#8A9BBE"/><rect x="163" y="250" width="7" height="48" rx="3" fill="#8A9BBE"/>';
    o += '<text x="100" y="420" font-size="10" text-anchor="middle" fill="#6E81A8" font-weight="700" letter-spacing="2">AUTO</text></g>';
    // neon OPEN sign hung inside the glass
    o += '<g data-k="A.sign"><rect x="72" y="86" width="156" height="40" rx="8" fill="#0B1426" stroke="#2F4168" stroke-width="2"/>';
    o += '<text x="150" y="114" font-size="21" text-anchor="middle" fill="#8AF4D9" font-weight="800" filter="url(#zglow)" font-family="ui-monospace,Menlo,monospace">' + h(st.openSign) + '</text></g>';
    // umbrella stand
    var cols = ['#FFD18E', '#8AF4D9', '#BCA7FF', '#FF9FB0', '#9FC3FF'];
    o += '<g data-k="A.umbrella">';
    for (var u = 0; u < st.umbrellas; u++) {
      var ux = 280 + u * 11;
      o += '<path d="M' + ux + ' 412V372q0 -10 -8 -10" stroke="' + cols[u % 5] + '" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M' + (ux - 4) + ' 412l4 -38 4 38Z" fill="' + cols[u % 5] + '" opacity=".75"/>';
    }
    o += '<rect x="270" y="404" width="58" height="66" rx="8" fill="#2A3958" stroke="#3F5480" stroke-width="2"/><ellipse cx="299" cy="404" rx="29" ry="6" fill="#33456A"/>';
    if (st.umbrellaWet) o += '<ellipse cx="300" cy="482" rx="44" ry="7" fill="#6F95D6" opacity=".35"/><circle cx="283" cy="448" r="2.4" fill="#BFD8FF"/><circle cx="312" cy="436" r="2" fill="#BFD8FF"/><circle cx="298" cy="460" r="2.2" fill="#BFD8FF"/>';
    o += '</g>';
    o += clockFace(st) + clockNote(st) + cctv(st);
    // a guest standing behind the counter (that is Zero's side)
    if (st.guestA && st.guestA.behind) o += guest(st.guestA, 'A', 560, 470);
    o += '<g data-k="A.zero">' + zero(700, 326, 0.74, { eye: st.zeroEye }) + '</g>';
    // counter
    o += '<g data-k="A.counter"><rect x="328" y="334" width="628" height="138" fill="url(#gCounter)" stroke="#34466A" stroke-width="2"/><rect x="328" y="356" width="628" height="5" fill="#2FA39A" opacity=".6"/>';
    o += '<text x="642" y="420" font-size="30" text-anchor="middle" fill="#8AF4D9" font-weight="800">★ ' + h(L(TX.logo)) + '</text><text x="642" y="444" font-size="11" text-anchor="middle" fill="#6E81A8" letter-spacing="3">STARLIGHT MART · OPEN 24H</text>';
    o += '<rect x="318" y="322" width="644" height="16" rx="3" fill="#C7D1E4"/><rect x="318" y="334" width="644" height="4" fill="#9FAECB"/></g>';
    // flyer standee
    var f = TX.flyer[st.flyer] || TX.flyer.none;
    o += '<g data-k="A.flyer"><path d="M338 322L346 248H408L416 322Z" fill="#2E3A55"/><rect x="342" y="244" width="70" height="76" rx="4" fill="#FFF6DA"/><rect x="342" y="244" width="70" height="17" rx="4" fill="#2FA39A"/>';
    o += '<text x="377" y="256" font-size="8.5" text-anchor="middle" fill="#fff" font-weight="700">' + h(L(f[0])) + '</text><text x="377" y="280" font-size="11" text-anchor="middle" fill="#2A3550" font-weight="700">' + h(L(f[1])) + '</text>';
    o += '<text x="377" y="306" font-size="' + (f[2].length > 4 ? 13 : 17) + '" text-anchor="middle" fill="#D64B5A" font-weight="800">' + h(f[2]) + '</text></g>';
    // memo slot (power-saving sign / tab book / delivery note / radio)
    o += memo(st);
    // coin tray in front of Zero
    o += '<g data-k="A.coins"><ellipse cx="610" cy="318" rx="34" ry="7" fill="#3F5480"/>';
    for (var cn = 0; cn < st.coins; cn++) { var ccx = 588 + (cn % 5) * 11, ccy = 314 - Math.floor(cn / 5) * 5; o += '<ellipse cx="' + ccx + '" cy="' + ccy + '" rx="6" ry="3" fill="#E7C46A" stroke="#B8923B"/>'; }
    o += '</g>';
    // register with the customer display
    o += '<g data-k="A.register"><path d="M772 322H880L870 286H782Z" fill="#2B3956"/><rect x="806" y="274" width="40" height="14" fill="#2B3956"/><rect x="782" y="238" width="90" height="40" rx="5" fill="#0B1A14" stroke="#3D4E6E" stroke-width="2"/>';
    o += '<text x="790" y="252" font-size="9" fill="#7FCF95">' + h(L(TX.total)) + '</text><text x="866" y="271" font-size="17" text-anchor="end" fill="#9CFFB0" font-family="ui-monospace,Menlo,monospace" font-weight="700">' + fmt(st.registerTotal) + '</text>';
    o += '<path d="M760 316l14 -26 8 4-10 22Z" fill="#3A4A6A"/></g>';
    o += receipt(st);
    // guest at the counter
    if (st.guestA && !st.guestA.behind) o += guest(st.guestA, 'A', 455, 506);
    return o;
  }
  function memo(st) {
    if (!st.memo) return '';
    var o = '<g data-k="A.memo">';
    if (st.memo === 'radio') {
      o += '<rect x="516" y="284" width="74" height="38" rx="7" fill="#C98F5A" stroke="#8B5E37" stroke-width="2"/><circle cx="536" cy="303" r="12" fill="#5E3E25"/><g fill="#8B5E37">' +
        '<circle cx="532" cy="299" r="2"/><circle cx="540" cy="299" r="2"/><circle cx="532" cy="307" r="2"/><circle cx="540" cy="307" r="2"/></g><rect x="556" y="294" width="26" height="8" rx="2" fill="#FFE3B8"/><line x1="584" y1="284" x2="600" y2="250" stroke="#8B5E37" stroke-width="2"/>' +
        '<path d="M560 272q4 -10 8 0M572 262q4 -10 8 0" stroke="#FFD18E" stroke-width="2" fill="none"/>';
    } else {
      var t = TX.memo[st.memo];
      if (st.memo === 'eco') o += '<path d="M514 322L524 274H596L606 322Z" fill="#FFD18E"/><path d="M524 274H596" stroke="#B8923B" stroke-width="2"/>';
      else if (st.memo === 'ledger') o += '<path d="M512 322L520 286H560L560 322Z" fill="#F6F1E3" stroke="#BDB49A"/><path d="M560 322L560 286H600L608 322Z" fill="#EFE8D6" stroke="#BDB49A"/>';
      else o += '<rect x="518" y="276" width="84" height="46" fill="#FFF6DA" stroke="#D9C68E" transform="rotate(-3 560 300)"/>';
      o += '<text x="560" y="296" font-size="9.5" text-anchor="middle" fill="#3A2E10" font-weight="800">' + h(L(t[0])) + '</text><text x="560" y="311" font-size="8" text-anchor="middle" fill="#3A2E10">' + h(L(t[1])) + '</text>';
    }
    return o + '</g>';
  }
  function receipt(st) {
    var r = st.receipt, x0 = 886, y0 = 192, o = '<g data-k="A.receipt">';
    var dt = new Date(Date.UTC(st.date.y, st.date.m - 1, st.date.d + (r.dayOffset || 0)));
    var dateStr = dt.getUTCFullYear() + '-' + p2(dt.getUTCMonth() + 1) + '-' + p2(dt.getUTCDate());
    var tm = st.time.h * 60 + st.time.m + (r.reprint ? -41 : r.minOffset);
    tm = (tm + 1440) % 1440;
    var lines = st.receiptItems.length + (r.discount ? 1 : 0);
    var hgt = 98 + lines * 9;
    var top = 322 - hgt;
    o += '<path d="M' + x0 + ' 322V' + (top + 4) + 'l4 -4 4 4 4 -4 4 4 4 -4 4 4 4 -4 4 4 4 -4 4 4 4 -4 4 4 4 -4 4 4 4 -4 4 4V322Z" fill="#F6F3EA" stroke="#CFC8B6"/>';
    var y = top + 16, mono = ' font-family="ui-monospace,Menlo,monospace"';
    o += '<text x="' + (x0 + 32) + '" y="' + y + '" font-size="7.5" text-anchor="middle" fill="#222" font-weight="800">★' + h(L(TX.logo)) + '</text>';
    y += 10; o += '<text x="' + (x0 + 32) + '" y="' + y + '" font-size="6.6" text-anchor="middle" fill="#333"' + mono + '>' + dateStr + '</text>';
    y += 9; o += '<text x="' + (x0 + 32) + '" y="' + y + '" font-size="6.6" text-anchor="middle" fill="#333"' + mono + '>' + p2(Math.floor(tm / 60)) + ':' + p2(tm % 60) + '</text>';
    y += 5; o += '<path d="M' + (x0 + 4) + ' ' + y + 'h56" stroke="#999" stroke-dasharray="2 2"/>';
    st.receiptItems.forEach(function (i) {
      var it = D.ITEMS[i]; y += 9;
      o += '<text x="' + (x0 + 4) + '" y="' + y + '" font-size="6.4" fill="#333">' + h(L(it[0])) + '</text><text x="' + (x0 + 60) + '" y="' + y + '" font-size="6.4" text-anchor="end" fill="#333"' + mono + '>' + fmt(it[1]) + '</text>';
    });
    if (r.discount) { y += 9; o += '<text x="' + (x0 + 4) + '" y="' + y + '" font-size="6.4" fill="#2E7D6E">' + h(L(TX.discount)) + '</text><text x="' + (x0 + 60) + '" y="' + y + '" font-size="6.4" text-anchor="end" fill="#2E7D6E"' + mono + '>-' + fmt(r.discount) + '</text>'; }
    y += 6; o += '<path d="M' + (x0 + 4) + ' ' + y + 'h56" stroke="#999" stroke-dasharray="2 2"/>';
    y += 11; o += '<text x="' + (x0 + 4) + '" y="' + y + '" font-size="7.4" fill="#111" font-weight="800">' + h(L(TX.total)) + '</text><text x="' + (x0 + 60) + '" y="' + y + '" font-size="8" text-anchor="end" fill="#111" font-weight="800"' + mono + '>' + fmt(st.receiptTotal) + '</text>';
    if (r.reprint) o += '<g transform="rotate(-14 ' + (x0 + 32) + ' ' + (top + 50) + ')"><rect x="' + (x0 + 6) + '" y="' + (top + 40) + '" width="52" height="18" rx="3" fill="none" stroke="#C2414F" stroke-width="2"/><text x="' + (x0 + 32) + '" y="' + (top + 53) + '" font-size="9" text-anchor="middle" fill="#C2414F" font-weight="800">' + h(L(TX.reprint)) + '</text></g>';
    return o + '</g>';
  }

  /* ---------- bay B: drinks & fridge ---------- */
  var DOORS = [['cola0', 'cider', 'water0', 'tea'], ['coffee', 'milk0', 'juice0', 'energy'], ['cola1', 'water1', 'milk1', 'juice1']];
  var ROW_Y = [176, 258, 340, 422];
  function prodKind(k) { return k.replace(/\d$/, ''); }
  function product(kind, x, yb) {
    switch (kind) {
      case 'cola': case 'cider': case 'water': case 'tea':
        var body = { cola: '#B8343F', cider: '#4FB874', water: '#9FD0FF', tea: '#D99A45' }[kind], op = kind === 'water' ? ' fill-opacity=".7"' : '';
        return '<path d="M' + (x - 11) + ' ' + yb + 'V' + (yb - 40) + 'q0 -8 6 -12V' + (yb - 58) + 'h10V' + (yb - 52) + 'q6 4 6 12V' + yb + 'Z" fill="' + body + '"' + op + '/>' +
          '<rect x="' + (x - 6) + '" y="' + (yb - 64) + '" width="12" height="7" rx="2" fill="' + (kind === 'cola' ? '#C9D3E4' : '#EEF2F8') + '"/><rect x="' + (x - 11) + '" y="' + (yb - 30) + '" width="22" height="12" fill="#fff" opacity=".85"/>';
      case 'coffee': case 'energy':
        var cb = kind === 'coffee' ? '#7C5134' : '#7E62F0';
        return '<rect x="' + (x - 12) + '" y="' + (yb - 42) + '" width="24" height="42" rx="4" fill="' + cb + '"/><ellipse cx="' + x + '" cy="' + (yb - 42) + '" rx="12" ry="3" fill="#C9D3E4"/><rect x="' + (x - 12) + '" y="' + (yb - 30) + '" width="24" height="8" fill="' + (kind === 'coffee' ? '#E9D3B6' : '#8AF4D9') + '"/>';
      default:
        var cc = kind === 'milk' ? '#F4F7FC' : '#FFA24A', ac = kind === 'milk' ? '#5A93E6' : '#FFD18E';
        return '<path d="M' + (x - 12) + ' ' + yb + 'V' + (yb - 40) + 'l6 -10h12l6 10V' + yb + 'Z" fill="' + cc + '"/><rect x="' + (x - 12) + '" y="' + (yb - 26) + '" width="24" height="10" fill="' + ac + '"/>';
    }
  }
  function label(st, key, x0, yb) {
    var kind = prodKind(key), price = st.labels[key];
    var o = '<g data-k="B.label.' + key + '"><rect x="' + (x0 + 64) + '" y="' + (yb + 3) + '" width="80" height="21" rx="2" fill="#F7F9FC"/>';
    o += '<text x="' + (x0 + 68) + '" y="' + (yb + 12) + '" font-size="7.5" fill="#42526E" font-weight="700">' + h(L(TX.prod[kind])) + '</text>';
    o += '<text x="' + (x0 + 140) + '" y="' + (yb + 21) + '" font-size="12" text-anchor="end" fill="#0B1222" font-weight="800" font-family="ui-monospace,Menlo,monospace">' + h(price) + '</text>';
    if (kind === 'milk') {
      var ex = new Date(Date.UTC(st.date.y, st.date.m - 1, st.date.d + (st.milkExp === 'past' ? -1 : 3)));
      o += '<text x="' + (x0 + 68) + '" y="' + (yb + 21) + '" font-size="6" fill="#6E7C96">~' + p2(ex.getUTCMonth() + 1) + '/' + p2(ex.getUTCDate()) + '</text>';
    }
    if (kind === 'cola' && st.colaSale) {
      o += '<g transform="rotate(-6 ' + (x0 + 118) + ' ' + (yb + 12) + ')"><rect x="' + (x0 + 92) + '" y="' + (yb - 2) + '" width="56" height="27" rx="3" fill="#FFD54F" stroke="#C9A227"/>' +
        '<text x="' + (x0 + 98) + '" y="' + (yb + 8) + '" font-size="7" fill="#7A2E00" font-weight="800">SALE</text><text x="' + (x0 + 144) + '" y="' + (yb + 9) + '" font-size="6" text-anchor="end" fill="#7A2E00">~11/30</text>' +
        '<text x="' + (x0 + 120) + '" y="' + (yb + 21) + '" font-size="11" text-anchor="middle" fill="#7A2E00" font-weight="800" font-family="ui-monospace,Menlo,monospace">1,200</text></g>';
    }
    return o + '</g>';
  }
  function bayB(st) {
    var o = bayShell(1, st);
    o += '<g data-k="B.fridge"><rect x="38" y="46" width="676" height="426" rx="6" fill="#1B2741" stroke="#34476D" stroke-width="3"/>';
    o += '<rect x="46" y="52" width="660" height="38" rx="4" fill="#121A2E"/><text x="376" y="78" font-size="18" text-anchor="middle" fill="#8AF4D9" font-weight="800" letter-spacing="1">' + h(L(TX.drinks)) + '</text>';
    for (var d = 0; d < 3; d++) {
      var x0 = 52 + d * 214, dark = st.fridgeDark === d;
      var fill = dark ? '#0B111D' : st.fridgeLight === 'green' ? 'url(#gGreen)' : 'url(#gBlue)';
      o += '<rect x="' + x0 + '" y="96" width="206" height="366" rx="4" fill="' + fill + '"/>';
      o += '<g' + (dark ? ' opacity=".35"' : '') + '>';
      for (var r = 0; r < 4; r++) {
        var key = DOORS[d][r], yb = ROW_Y[r];
        o += '<rect x="' + (x0 + 6) + '" y="' + yb + '" width="194" height="3" fill="#C9D8F2" opacity=".55"/>';
        for (var k = 0; k < 4; k++) o += product(prodKind(key), x0 + 28 + k * 50, yb);
      }
      o += '</g>';
      o += '<rect x="' + x0 + '" y="96" width="206" height="366" rx="4" fill="none" stroke="#5A6E96" stroke-width="5"/><path d="M' + (x0 + 14) + ' 100L' + (x0 + 60) + ' 100L' + (x0 + 14) + ' 260Z" fill="#fff" opacity=".07"/>';
      o += '<rect x="' + (x0 + 190) + '" y="222" width="8" height="112" rx="3" fill="#C3CFE6"/>';
    }
    o += '<rect x="38" y="462" width="676" height="10" fill="#141D33"/></g>';
    for (var d2 = 0; d2 < 3; d2++) for (var r2 = 0; r2 < 4; r2++) o += label(st, DOORS[d2][r2], 52 + d2 * 214, ROW_Y[r2]);
    if (st.defrostTag) o += '<g data-k="B.defrost" transform="rotate(8 444 300)"><line x1="458" y1="290" x2="450" y2="302" stroke="#C9D3E4" stroke-width="2"/><rect x="420" y="300" width="56" height="24" rx="4" fill="#FFD18E"/><text x="448" y="316" font-size="9" text-anchor="middle" fill="#3A2E10" font-weight="800">' + h(L(TX.defrost)) + '</text></g>';
    // thermometer
    var temp = st.temp;
    o += '<g data-k="B.thermo"><rect x="738" y="104" width="96" height="148" rx="10" fill="#101827" stroke="#3A4A6A" stroke-width="3"/>';
    o += '<text x="786" y="126" font-size="10" text-anchor="middle" fill="#8293B0" font-weight="700">' + h(L(TX.temp)) + '</text>';
    o += '<text x="786" y="180" font-size="40" text-anchor="middle" fill="#8AF4D9" font-family="ui-monospace,Menlo,monospace" font-weight="700">' + h(temp) + '<tspan font-size="16">°C</tspan></text>';
    o += '<rect x="752" y="204" width="68" height="8" rx="4" fill="#22304C"/><rect x="752" y="204" width="' + (temp === '4' ? 54 : 42) + '" height="8" rx="4" fill="#5A93E6"/>';
    o += '<text x="752" y="232" font-size="8" fill="#6E81A8">0</text><text x="820" y="232" font-size="8" text-anchor="end" fill="#6E81A8">6</text></g>';
    o += '<g data-k="B.sticker"><rect x="738" y="264" width="96" height="54" rx="8" fill="#E8F1FF"/><circle cx="752" cy="282" r="6" fill="#5A93E6"/>';
    o += '<text x="762" y="285" font-size="7.5" fill="#22345A" font-weight="700">' + h(L(TX.night)) + '</text><text x="786" y="306" font-size="11" text-anchor="middle" fill="#22345A" font-weight="800">' + h(L(TX.range)) + '</text></g>';
    // ice-cream freezer
    o += '<g data-k="B.freezer"><rect x="736" y="360" width="210" height="112" rx="8" fill="#DCE4F2"/><rect x="744" y="364" width="194" height="30" rx="5" fill="#9FC3FF" opacity=".55"/>';
    var ic = ['#FF9FB0', '#FFD18E', '#8AF4D9', '#BCA7FF', '#FFB86B', '#9FC3FF'];
    for (var c = 0; c < 6; c++) o += '<rect x="' + (752 + c * 30) + '" y="' + (372 + (c % 2) * 4) + '" width="24" height="16" rx="3" fill="' + ic[c] + '"/>';
    o += '<text x="841" y="440" font-size="14" text-anchor="middle" fill="#5A6E96" font-weight="800" letter-spacing="3">ICE</text></g>';
    return o;
  }

  /* ---------- bay C: snacks & goods ---------- */
  var CHIPS = ['#FF8A65', '#FFD54F', '#64B5F6'];
  function chips(x, yb, col) {
    return '<path d="M' + (x - 22) + ' ' + yb + 'q-4 -30 2 -64h40q6 34 2 64Z" fill="' + col + '"/><path d="M' + (x - 20) + ' ' + (yb - 64) + 'h40" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><circle cx="' + x + '" cy="' + (yb - 34) + '" r="9" fill="#fff" opacity=".7"/>';
  }
  function bayC(st) {
    var o = bayShell(2, st, 'C.floor');
    if (st.floorArrow) o += '<path d="M120 486H700V478L800 506L700 534V526H120Z" fill="#8AF4D9" opacity=".22" pointer-events="none"/>';
    o += '<g data-k="C.shelf"><rect x="40" y="62" width="10" height="410" fill="#34466A"/><rect x="610" y="62" width="10" height="410" fill="#34466A"/>';
    o += '<rect x="40" y="62" width="580" height="36" rx="3" fill="#121A2E"/><text x="330" y="87" font-size="17" text-anchor="middle" fill="#FFD18E" font-weight="800">' + h(L(TX.snacks)) + '</text>';
    o += '<rect x="50" y="98" width="560" height="372" fill="#26344F"/>';
    var boards = st.shelfTiers === 4 ? [142, 210, 330, 450] : [210, 330, 450];
    boards.forEach(function (b) { o += '<rect x="46" y="' + b + '" width="568" height="9" fill="#5A6E96"/>'; });
    // price tags on board fronts
    boards.forEach(function (b) { for (var t = 0; t < 7; t++) o += '<rect x="' + (70 + t * 78) + '" y="' + (b + 1) + '" width="30" height="8" fill="#F7F9FC"/>'; });
    o += '</g>';
    if (st.shelfTiers === 4) {
      o += '<g data-k="C.candy">';
      for (var cd = 0; cd < 10; cd++) o += '<rect x="' + (70 + cd * 52) + '" y="112" width="34" height="30" rx="8" fill="' + ['#FF9FB0', '#8AF4D9', '#FFD18E', '#BCA7FF'][cd % 4] + '"/>';
      o += '</g>';
    }
    // top tier: chips
    o += '<g data-k="C.chips">';
    for (var i = 0; i < 7; i++) o += chips(88 + i * 74, 210, CHIPS[i % 3]);
    o += '</g>';
    // middle tier: cup noodles + cookie boxes
    o += '<g data-k="C.ramen">';
    for (var rm = 0; rm < 5; rm++) {
      var rx = 84 + rm * 50, flip = st.ramenFlip && rm === 2;
      var cup = flip ? '<path d="M' + (rx - 21) + ' 330h42l-6 -46h-30Z" fill="#F4F7FC"/><rect x="' + (rx - 22) + '" y="323" width="44" height="7" rx="2" fill="#E04F5F"/><rect x="' + (rx - 18) + '" y="303" width="36" height="9" fill="#FFB86B"/>'
        : '<path d="M' + (rx - 15) + ' 330h30l6 -46h-42Z" fill="#F4F7FC"/><rect x="' + (rx - 22) + '" y="280" width="44" height="7" rx="2" fill="#E04F5F"/><rect x="' + (rx - 18) + '" y="302" width="36" height="9" fill="#FFB86B"/>';
      o += cup;
    }
    o += '</g>';
    var cookieCols = ['#BCA7FF', '#FF9F80', '#8AF4D9'];
    for (var ck = 0; ck < 3; ck++) {
      var cx0 = 352 + ck * 82;
      var key = ck === 1 ? 'C.slot' : ck === 2 ? 'C.alien' : 'C.cookies';
      o += '<g data-k="' + key + '">';
      if (ck === 1 && st.emptySlot) o += '<rect x="' + cx0 + '" y="252" width="66" height="78" fill="#000" fill-opacity="0"/><rect x="' + (cx0 + 4) + '" y="318" width="58" height="12" fill="#1C2740"/>';
      else {
        o += '<rect x="' + cx0 + '" y="252" width="66" height="78" rx="4" fill="' + cookieCols[ck] + '"/><rect x="' + (cx0 + 8) + '" y="262" width="50" height="22" rx="3" fill="#fff" opacity=".85"/>';
        if (ck === 2 && st.alienBox) o += '<path d="M' + (cx0 + 14) + ' 278l6 -12 6 12M' + (cx0 + 30) + ' 266v12h8M' + (cx0 + 44) + ' 266q8 6 0 12" stroke="#2A1E4A" stroke-width="2.4" fill="none"/><circle cx="' + (cx0 + 33) + '" cy="306" r="11" fill="none" stroke="#2A1E4A" stroke-width="2"/><path d="M' + (cx0 + 26) + ' 306h14" stroke="#2A1E4A" stroke-width="2"/>';
        else o += '<text x="' + (cx0 + 33) + '" y="278" font-size="10" text-anchor="middle" fill="#2A3550" font-weight="800">COOKIE</text><circle cx="' + (cx0 + 22) + '" cy="306" r="9" fill="#C68B59"/><circle cx="' + (cx0 + 44) + '" cy="306" r="9" fill="#C68B59"/>';
      }
      o += '</g>';
    }
    // bottom tier: tissues, toothpaste, batteries, the last slot
    o += '<g data-k="C.tissue">';
    for (var ts = 0; ts < 3; ts++) {
      var tx = 66 + ts * 84, up = st.floatBox && ts === 1 ? 26 : 0;
      if (up) o += '<ellipse cx="' + (tx + 36) + '" cy="448" rx="32" ry="4" fill="#000" opacity=".3"/>';
      o += '<g transform="translate(0 ' + (-up) + ')"><rect x="' + tx + '" y="396" width="72" height="54" rx="4" fill="#9FC3FF"/><rect x="' + tx + '" y="396" width="72" height="16" rx="4" fill="#E8F1FF"/><path d="M' + (tx + 26) + ' 396q10 -14 20 0" fill="#fff"/></g>';
    }
    o += '</g>';
    o += '<g data-k="C.goods"><rect x="320" y="420" width="72" height="30" rx="4" fill="#E8F1FF"/><rect x="320" y="420" width="72" height="9" fill="#2FA39A"/><rect x="404" y="394" width="44" height="56" rx="4" fill="#3A4A6A"/><rect x="410" y="402" width="32" height="40" rx="3" fill="#FFD18E"/><text x="426" y="426" font-size="9" text-anchor="middle" fill="#3A2E10" font-weight="800">AA</text></g>';
    if (st.dup) o += '<g data-k="C.dup">' + chips(498, 450, CHIPS[0]) + chips(560, 450, CHIPS[0]) + '</g>';
    else if (st.colaOnShelf) o += '<g data-k="C.cola">' + product('cola', 492, 450) + product('cola', 524, 450) + product('cola', 556, 450) + '</g>';
    else o += '<g data-k="C.cups"><rect x="470" y="404" width="40" height="46" rx="3" fill="#EEF2F8"/><rect x="520" y="404" width="40" height="46" rx="3" fill="#EEF2F8"/><rect x="470" y="404" width="90" height="8" fill="#BCA7FF"/></g>';
    if (st.newTag) o += '<g data-k="C.newtag"><line x1="560" y1="459" x2="560" y2="470" stroke="#C9D3E4"/><rect x="520" y="468" width="84" height="20" rx="4" fill="#BCA7FF"/><text x="562" y="482" font-size="9" text-anchor="middle" fill="#1C1340" font-weight="800">' + h(L(TX.newTag)) + '</text></g>';
    // order sheet
    o += '<g data-k="C.sheet"><rect x="650" y="108" width="112" height="170" rx="6" fill="#7A5A3E"/><rect x="684" y="102" width="44" height="14" rx="3" fill="#C9D3E4"/><rect x="658" y="122" width="96" height="148" fill="#FAFAF5"/>';
    o += '<text x="706" y="140" font-size="11" text-anchor="middle" fill="#222" font-weight="800">' + h(L(TX.order)) + '</text>';
    TX.sheetRows.forEach(function (row, idx) {
      var yy = 166 + idx * 25;
      o += '<text x="664" y="' + yy + '" font-size="9" fill="#333">' + h(L(row)) + '</text><path d="M664 ' + (yy + 6) + 'h86" stroke="#DDD"/>';
      if (idx === 1 && st.soldOut) o += '<rect x="712" y="' + (yy - 11) + '" width="38" height="15" rx="3" fill="none" stroke="#C2414F" stroke-width="1.8"/><text x="731" y="' + (yy) + '" font-size="8" text-anchor="middle" fill="#C2414F" font-weight="800">' + h(L(TX.soldout)) + '</text>';
      else o += '<path d="M730 ' + (yy - 4) + 'l4 4 8 -9" stroke="#2FA39A" stroke-width="2" fill="none"/>';
    });
    o += '</g>';
    if (st.wetSign) o += '<g data-k="C.wet"><path d="M634 470L652 396H684L702 470Z" fill="#FFD54F" stroke="#C9A227" stroke-width="2"/><path d="M668 410l12 22h-24Z" fill="none" stroke="#3A2E10" stroke-width="2.4"/><path d="M668 418v7M668 428v1" stroke="#3A2E10" stroke-width="2.4"/><text x="668" y="452" font-size="7.5" text-anchor="middle" fill="#3A2E10" font-weight="800">' + h(L(TX.wet)) + '</text></g>';
    // end cap with the can pyramid
    o += '<g data-k="C.endcap"><rect x="712" y="402" width="230" height="10" fill="#7A5A3E"/><rect x="722" y="412" width="12" height="58" fill="#5E4530"/><rect x="920" y="412" width="12" height="58" fill="#5E4530"/></g>';
    var rows = st.cans === 4 ? [4, 3, 2, 1] : st.cans === 'inv' ? [1, 2, 3] : [3, 2, 1];
    o += '<g data-k="C.cans">';
    rows.forEach(function (cnt, ri) {
      var y = 402 - (ri + 1) * 40;
      for (var k = 0; k < cnt; k++) {
        var x = 827 - cnt * 21 + k * 42;
        o += '<rect x="' + (x + 1) + '" y="' + y + '" width="40" height="40" rx="4" fill="#AFC1E0" stroke="#7D90B5"/><rect x="' + (x + 1) + '" y="' + (y + 13) + '" width="40" height="14" fill="#2FA39A"/><text x="' + (x + 21) + '" y="' + (y + 24) + '" font-size="8" text-anchor="middle" fill="#fff" font-weight="800">TUNA</text>';
      }
    });
    o += '</g>';
    if (st.guestC) o += guest(st.guestC, 'C', 300, 506);
    return o;
  }

  /* ---------- bay D: stockroom & hallway ---------- */
  function runner(x, dir) {
    var t = 'translate(' + x + ' 57)' + (dir === 'right' ? ' scale(-1 1)' : '');
    return '<g transform="' + t + '" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"><circle cx="-4" cy="-10" r="3.2" fill="#fff" stroke="none"/><path d="M-2 -6L2 3M2 3L-4 10M2 3L8 9M-2 -4L-9 -1M-2 -4L5 -6"/></g>';
  }
  function bayD(st) {
    var o = bayShell(3, st);
    // stockroom door
    o += '<g data-k="D.storage"><rect x="52" y="82" width="236" height="390" fill="#222E47"/>';
    if (st.storage === 'open') {
      o += '<rect x="60" y="90" width="220" height="380" fill="#070B14"/><path d="M100 140h170M100 260h170M100 380h170" stroke="#2A3550" stroke-width="5"/>';
      o += '<g fill="#8B6B4A" stroke="#5E4530"><rect x="116" y="96" width="56" height="44"/><rect x="190" y="104" width="64" height="36"/><rect x="120" y="212" width="70" height="48"/><rect x="206" y="226" width="48" height="34"/><rect x="112" y="330" width="60" height="50"/><rect x="186" y="340" width="72" height="40"/></g>';
      o += '<path d="M60 90L98 104V456L60 470Z" fill="#3A4864" stroke="#51618A" stroke-width="2"/>';
    } else {
      var right = st.storage === 'corridor' ? 248 : 280;
      if (st.storage === 'corridor') {
        o += '<rect x="248" y="90" width="32" height="380" fill="url(#gCorr)"/><path d="M248 90L264 250L280 90M248 470L264 290L280 470" stroke="#2FA39A" stroke-width="1.5" fill="none"/>';
        for (var cl = 0; cl < 5; cl++) o += '<rect x="' + (258 + cl * 0.6) + '" y="' + (110 + cl * 26) + '" width="' + (12 - cl * 2) + '" height="3" fill="#8AF4D9" opacity="' + (0.9 - cl * 0.15) + '"/>';
        o += '<ellipse cx="270" cy="482" rx="50" ry="6" fill="#8AF4D9" opacity=".18"/>';
      }
      o += '<rect x="60" y="90" width="' + (right - 60) + '" height="380" fill="#3A4864" stroke="#51618A" stroke-width="3"/>';
      o += '<rect x="80" y="116" width="' + (right - 100) + '" height="140" rx="4" fill="none" stroke="#4A5A7E" stroke-width="3"/><rect x="80" y="276" width="' + (right - 100) + '" height="150" rx="4" fill="none" stroke="#4A5A7E" stroke-width="3"/>';
      o += '<rect x="106" y="134" width="128" height="50" rx="4" fill="#E8EDF6"/><text x="170" y="152" font-size="9.5" text-anchor="middle" fill="#42526E" font-weight="800" letter-spacing="1">STAFF ONLY</text><text x="170" y="175" font-size="15" text-anchor="middle" fill="#1A2438" font-weight="800">' + h(L(TX.staff)) + '</text>';
      o += '<rect x="' + (right - 30) + '" y="282" width="10" height="42" rx="4" fill="#C3CFE6"/><rect x="60" y="432" width="' + (right - 60) + '" height="38" fill="#2E3A55"/>';
      if (st.storage === 'door2') o += '<rect x="118" y="296" width="80" height="128" rx="3" fill="#2B3754" stroke="#7F93BE" stroke-width="3"/><circle cx="186" cy="362" r="4.5" fill="#C3CFE6"/><rect x="132" y="312" width="52" height="34" rx="2" fill="none" stroke="#5A6E96" stroke-width="2"/>';
    }
    o += '</g>';
    if (st.storageNote) o += '<g data-k="D.storagenote" transform="rotate(-4 316 222)"><rect x="292" y="192" width="50" height="58" fill="#FFF6DA" stroke="#D9C68E"/><text x="317" y="214" font-size="8" text-anchor="middle" fill="#3A2E10" font-weight="800">' + h(L(TX.storageNote[0])) + '</text><text x="317" y="230" font-size="8" text-anchor="middle" fill="#3A2E10">' + h(L(TX.storageNote[1])) + '</text></g>';
    // hallway to the restroom
    o += '<g data-k="D.corridor"><rect x="340" y="104" width="220" height="368" fill="#34466A"/>';
    o += '<g clip-path="url(#zcorr)"><rect x="344" y="108" width="212" height="364" fill="#0A0F1B"/><path d="M344 108L420 212V334L344 472Z" fill="#101829"/><path d="M556 108L480 212V334L556 472Z" fill="#0E1626"/><path d="M344 472L420 334H480L556 472Z" fill="#141D31"/><rect x="420" y="212" width="60" height="122" fill="#18223A"/>';
    for (var k = 0; k < st.corridorLights; k++) {
      var t = (k + 0.5) / st.corridorLights, w = 64 - t * 46, y = 116 + t * 88;
      o += '<rect x="' + (450 - w / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (5 - t * 2.5).toFixed(1) + '" fill="#EAF6FF" opacity="' + (1 - t * 0.45).toFixed(2) + '"/><ellipse cx="450" cy="' + (y + 14).toFixed(1) + '" rx="' + (w * 0.9).toFixed(1) + '" ry="' + (16 - t * 8).toFixed(1) + '" fill="#EAF6FF" opacity=".06"/>';
    }
    o += '<rect x="436" y="244" width="28" height="20" rx="3" fill="#2A3A5C"/><text x="450" y="258" font-size="9" text-anchor="middle" fill="#9FB3D9" font-weight="800">WC</text></g>';
    o += '<rect x="368" y="80" width="164" height="22" rx="4" fill="#E8EDF6"/><text x="450" y="96" font-size="11" text-anchor="middle" fill="#1A2438" font-weight="800">' + h(L(TX.restroom)) + '</text></g>';
    // emergency exit sign (the figure runs toward the door symbol)
    var ex = st.exit.color === 'red' ? '#E3505B' : '#1FA971';
    o += '<g data-k="D.exit"><rect x="390" y="38" width="120" height="36" rx="4" fill="' + ex + '" filter="url(#zglow)"/><rect x="390" y="38" width="120" height="36" rx="4" fill="' + ex + '"/>';
    o += '<path d="M398 69V44H414V69" stroke="#fff" stroke-width="2.6" fill="none"/><rect x="401" y="48" width="10" height="21" fill="#fff" opacity=".35"/>';
    o += st.exit.runner === 'right' ? runner(486, 'right') + '<text x="448" y="62" font-size="10" text-anchor="middle" fill="#fff" font-weight="800">EXIT</text>'
      : runner(430, 'left') + '<text x="476" y="62" font-size="10" text-anchor="middle" fill="#fff" font-weight="800">EXIT</text>';
    o += '</g>';
    // mirror
    o += mirror(st);
    if (st.humid) o += '<g data-k="D.humid"><rect x="566" y="420" width="42" height="50" rx="10" fill="#EEF2F8"/><rect x="574" y="432" width="26" height="6" rx="3" fill="#8AF4D9"/><circle cx="587" cy="404" r="9" fill="#fff" opacity=".25"/><circle cx="596" cy="390" r="7" fill="#fff" opacity=".18"/><circle cx="584" cy="378" r="6" fill="#fff" opacity=".12"/><text x="587" y="460" font-size="6.5" text-anchor="middle" fill="#42526E" font-weight="700">' + h(L(TX.humid)) + '</text></g>';
    if (st.mop) o += '<g data-k="D.mop"><line x1="324" y1="432" x2="350" y2="300" stroke="#B08B5A" stroke-width="5"/><path d="M296 430h56l-6 40h-44Z" fill="#FFC94D" stroke="#C99A2A" stroke-width="2"/><path d="M300 438h48" stroke="#C99A2A" stroke-width="2"/><ellipse cx="320" cy="432" rx="22" ry="6" fill="#D9D4C4"/></g>';
    if (st.boxes) o += '<g data-k="D.boxes" fill="#A47A4E" stroke="#6E4F30" stroke-width="2"><rect x="846" y="420" width="62" height="50"/><rect x="900" y="400" width="46" height="70"/><rect x="858" y="372" width="54" height="48"/><path d="M877 420v50M923 400v70M885 372v48" stroke="#D9B98A" stroke-width="5"/><text x="877" y="452" font-size="9" text-anchor="middle" fill="#3A2E10" stroke="none" font-weight="800">' + h(L(TX.parcel)) + '</text></g>';
    // guest in the hallway
    if (st.guestD) {
      var g = st.guestD;
      if (g.atMirror) o += guest(g, 'D', 704, 506);
      else if (g.fromStorage) o += guest(g, 'D', 172, 506);
      else o += guest(g, 'D', 452, 506);
    }
    return o;
  }
  function mirror(st) {
    var m = st.mirror, o = '<g data-k="D.mirror"><rect x="614" y="84" width="292" height="252" rx="12" fill="#A9B4C8" stroke="#6E7C96" stroke-width="2"/>';
    o += '<g clip-path="url(#zmirror)"><rect x="624" y="94" width="272" height="232" fill="url(#' + (m.day ? 'gDay' : 'gMirror') + ')"/>';
    if (m.day) o += '<rect x="660" y="112" width="96" height="70" fill="#E6F6FF" stroke="#fff" stroke-width="4"/><circle cx="730" cy="136" r="14" fill="#FFE07A"/><path d="M660 147h96M708 112v70" stroke="#fff" stroke-width="3"/>';
    else o += '<rect x="648" y="102" width="224" height="7" rx="3" fill="#EAF6FF" opacity=".55"/>';
    // the opposite wall: a banner that must read back to front
    var banner = '<rect x="676" y="' + (m.day ? 196 : 124) + '" width="170" height="30" rx="4" fill="#121A2E" opacity=".85"/><text x="761" y="' + (m.day ? 217 : 145) + '" font-size="14" text-anchor="middle" fill="#8AF4D9" font-weight="800">★ STARLIGHT</text>';
    o += m.textNormal ? banner : '<g transform="translate(1522 0) scale(-1 1)">' + banner + '</g>';
    var shelf = m.day ? '#9FB3D1' : '#2B3B5C';
    o += '<rect x="636" y="246" width="110" height="80" fill="' + shelf + '"/><rect x="772" y="246" width="110" height="80" fill="' + shelf + '"/>';
    for (var i = 0; i < 6; i++) o += '<rect x="' + (642 + i * 18) + '" y="256" width="12" height="18" fill="' + ['#FF8A65', '#FFD54F', '#64B5F6'][i % 3] + '" opacity="' + (m.day ? 0.9 : 0.6) + '"/><rect x="' + (778 + i * 18) + '" y="256" width="12" height="18" fill="' + ['#64B5F6', '#FFD54F', '#FF8A65'][i % 3] + '" opacity="' + (m.day ? 0.9 : 0.6) + '"/>';
    o += '<path d="M624 300H896" stroke="' + (m.day ? '#B8C7DD' : '#33466C') + '" stroke-width="3"/>';
    if (m.zero) o += zero(684, 330, 0.5, { eye: st.zeroEye });
    if (m.cat) o += '<g fill="#1A2236"><ellipse cx="840" cy="316" rx="22" ry="16"/><circle cx="854" cy="294" r="12"/><path d="M846 286l2 -12 6 8ZM858 284l6 -10 2 12Z"/><path d="M818 318q-16 -2 -14 -18" stroke="#1A2236" stroke-width="5" fill="none" stroke-linecap="round"/></g><circle cx="851" cy="294" r="2" fill="#FFD18E"/><circle cx="859" cy="294" r="2" fill="#FFD18E"/>';
    if (st.guestD && st.guestD.atMirror && !m.noGuest) {
      var rg = JSON.parse(JSON.stringify(st.guestD)); rg.pose = 'front';
      o += guest(rg, 'D', 826, 420, { scale: 0.62, reflection: true, noShadow: true });
    }
    if (m.fog) { o += '<rect x="624" y="94" width="272" height="232" fill="#E8EEF6" opacity=".55"/>'; for (var f = 0; f < 14; f++) o += '<circle cx="' + (640 + (f * 53) % 240) + '" cy="' + (110 + (f * 37) % 200) + '" r="' + (2 + f % 3) + '" fill="#fff" opacity=".6"/>'; }
    o += '<path d="M632 100L690 100L632 200Z" fill="#fff" opacity=".1"/></g>';
    if (m.cover) o += '<path d="M754 92H898V328H760Z" fill="#F4F1E6"/><rect x="748" y="88" width="30" height="12" fill="#E8D9A8" opacity=".9" transform="rotate(-8 763 94)"/><rect x="872" y="318" width="30" height="12" fill="#E8D9A8" opacity=".9" transform="rotate(10 887 324)"/><text x="826" y="214" font-size="16" text-anchor="middle" fill="#6E7C96" font-weight="800" transform="rotate(-6 826 210)">' + h(L(TX.cleaning)) + '</text>';
    if (m.handle) o += '<rect x="896" y="190" width="14" height="44" rx="5" fill="#B8923B"/><circle cx="903" cy="206" r="9" fill="#E7C46A" stroke="#9A7A3A" stroke-width="2"/><rect x="900" y="218" width="6" height="9" rx="2" fill="#5E4530"/>';
    return o + '</g>';
  }

  /* ---------- whole store ---------- */
  var BAYS = { A: [0, 0], B: [960, 0], C: [0, 540], D: [960, 540] };
  function render(st, lang) {
    li = lang || 0;
    var o = '<svg class="z-store" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,BlinkMacSystemFont,\'Apple SD Gothic Neo\',\'Hiragino Sans\',\'PingFang SC\',\'Noto Sans KR\',\'Noto Sans CJK KR\',sans-serif">' + defs();
    var fns = { A: bayA, B: bayB, C: bayC, D: bayD };
    ['A', 'B', 'C', 'D'].forEach(function (z) {
      o += '<g class="z-bay" data-zone="' + z + '" transform="translate(' + BAYS[z][0] + ' ' + BAYS[z][1] + ')"><g clip-path="url(#zbay)">' + fns[z](st) + '</g></g>';
    });
    o += '<path d="M960 0V1080M0 540H1920" stroke="#060A14" stroke-width="10"/>';
    o += '<g class="z-fx"></g></svg>';
    return o;
  }

  /* used by the tests and the codex: every mark key that exists in a rendered state */
  function keysIn(svg) {
    var out = {}, re = /data-k="([^"]+)"/g, m;
    while ((m = re.exec(svg))) out[m[1]] = true;
    return out;
  }

  /* what a key is called, for the accessible object list and pins */
  var NAMES = {
    'A.door': T('유리문', 'Glass door', 'ガラス扉', '玻璃门'), 'A.sign': T('네온 간판', 'Neon sign', 'ネオン看板', '霓虹招牌'), 'A.umbrella': T('우산꽂이', 'Umbrella stand', '傘立て', '伞架'),
    'A.clock': T('벽시계', 'Wall clock', '壁時計', '挂钟'), 'A.clocknote': T('시계 옆 메모', 'Note by the clock', '時計横のメモ', '挂钟旁的便条'), 'A.cctv': T('CCTV 화면', 'CCTV screen', 'CCTV画面', '监控画面'),
    'A.zero': T('제로', 'Zero', 'ゼロ', '零'), 'A.counter': T('계산대', 'Counter', 'レジ台', '收银台'), 'A.flyer': T('행사 전단', 'Sale flyer', 'セールのチラシ', '促销传单'),
    'A.memo': T('계산대 안내판', 'Counter sign', 'レジの案内', '收银台告示'), 'A.coins': T('동전 접시', 'Coin tray', '小銭皿', '硬币盘'), 'A.register': T('계산대 화면', 'Register screen', 'レジ画面', '收银机屏幕'), 'A.receipt': T('영수증', 'Receipt', 'レシート', '小票'),
    'B.fridge': T('냉장고', 'Fridge', '冷蔵庫', '冰柜'), 'B.thermo': T('온도계', 'Thermometer', '温度計', '温度计'), 'B.sticker': T('냉장고 스티커', 'Fridge sticker', '冷蔵庫のシール', '冰柜贴纸'), 'B.freezer': T('아이스크림 냉동고', 'Ice-cream freezer', 'アイス冷凍庫', '冰淇淋冷柜'), 'B.defrost': T('제상 꼬리표', 'Defrost tag', '霜取りの札', '除霜标签'),
    'C.shelf': T('진열대', 'Shelf unit', '陳列棚', '货架'), 'C.chips': T('과자 봉지', 'Chip bags', 'スナック袋', '薯片袋'), 'C.ramen': T('컵라면', 'Cup noodles', 'カップ麺', '杯面'), 'C.cookies': T('쿠키 상자', 'Cookie box', 'クッキー箱', '饼干盒'),
    'C.slot': T('쿠키 칸', 'Cookie slot', 'クッキーの段', '饼干位'), 'C.alien': T('쿠키 상자', 'Cookie box', 'クッキー箱', '饼干盒'), 'C.tissue': T('휴지 상자', 'Tissue boxes', 'ティッシュ箱', '纸巾盒'), 'C.goods': T('치약·건전지', 'Toothpaste & batteries', '歯磨き粉・電池', '牙膏·电池'),
    'C.cups': T('종이컵', 'Paper cups', '紙コップ', '纸杯'), 'C.dup': T('맨 아래 칸 과자', 'Snacks on the bottom shelf', '最下段のお菓子', '最下层的零食'), 'C.cola': T('맨 아래 칸 병', 'Bottles on the bottom shelf', '最下段のボトル', '最下层的瓶子'),
    'C.newtag': T('교체 꼬리표', 'Swap tag', '入替の札', '更换标签'), 'C.sheet': T('발주표', 'Order sheet', '発注表', '订货单'), 'C.wet': T('미끄럼 주의 표지판', 'Wet-floor sign', '足元注意の看板', '小心地滑牌'), 'C.endcap': T('진열 받침대', 'End shelf', '陳列台', '陈列台'),
    'C.cans': T('통조림 탑', 'Can pyramid', '缶詰タワー', '罐头塔'), 'C.floor': T('바닥', 'Floor', '床', '地板'), 'C.candy': T('사탕 칸', 'Candy shelf', '飴の段', '糖果层'),
    'D.storage': T('창고문', 'Stockroom door', '倉庫の扉', '仓库门'), 'D.storagenote': T('입고 안내', 'Restocking notice', '入荷の案内', '入货告示'), 'D.corridor': T('화장실 복도', 'Restroom hallway', 'トイレの廊下', '洗手间走廊'),
    'D.exit': T('비상구 표시', 'Exit sign', '非常口表示', '安全出口标志'), 'D.mirror': T('복도 거울', 'Hallway mirror', '廊下の鏡', '走廊镜子'), 'D.humid': T('가습기', 'Humidifier', '加湿器', '加湿器'), 'D.mop': T('대걸레 통', 'Mop bucket', 'モップのバケツ', '拖把桶'), 'D.boxes': T('택배 상자', 'Parcels', '宅配の箱', '快递箱')
  };
  function nameOf(k, lang) {
    var a = NAMES[k];
    if (!a && /^B\.label\./.test(k)) { var kind = prodKind(k.slice(8)); a = [TX.prod[kind][0] + ' 가격표', TX.prod[kind][1] + ' price label', TX.prod[kind][2] + 'の値札', TX.prod[kind][3] + '价签']; }
    if (!a && /^L\.\d$/.test(k)) a = T('형광등 ' + (+k[2] + 1), 'Ceiling tube ' + (+k[2] + 1), '蛍光灯 ' + (+k[2] + 1), '灯管 ' + (+k[2] + 1));
    if (!a && /^guest\./.test(k)) a = T('손님', 'Guest', 'お客さん', '顾客');
    return a ? (a[lang || 0] || a[0]) : k;
  }

  root.ZM_SCENE = { render: render, keysIn: keysIn, BAYS: BAYS, nameOf: nameOf, zeroSvg: function (s, eye) { return zero(0, 0, s, { eye: eye }); }, guestSvg: function (g) { return guest(g, 'X', 0, 0, { reflection: true, noShadow: true }); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
