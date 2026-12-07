/* LUCKY STACK — rules data: version, the 8×8 board, block shapes, charms, spells, bosses, bags, targets, levels, achievements.
 * Everything the rules read lives here; engine.js turns it into play and app.js only shows it. Text is [ko, en]. */
(function (root) {
  'use strict';
  var CONTENT_VERSION = '1.0.0';
  function T(ko, en) { return [ko, en]; }

  var N = 8;                       // board is N × N
  var STONE = 6;                   // cell value of a stone (fills a cell, scores no chips)
  var COLORS = [                   // 1..5 — index 0 unused
    null,
    { id: 'red', hex: '#FF5A6E', name: T('빨강', 'red') },
    { id: 'yellow', hex: '#FFC93D', name: T('노랑', 'yellow') },
    { id: 'green', hex: '#3FDB86', name: T('초록', 'green') },
    { id: 'blue', hex: '#4FA8FF', name: T('파랑', 'blue') },
    { id: 'purple', hex: '#B47BFF', name: T('보라', 'purple') }
  ];

  /* ---------- shapes: base patterns; every distinct rotation becomes its own dealt piece (pieces don't turn unless a charm/spell says so) ---------- */
  var BASE_SHAPES = [
    { id: 'dot', w: 2, rows: ['#'] },
    { id: 'duo', w: 3, rows: ['##'] },
    { id: 'tri', w: 3, rows: ['###'] },
    { id: 'quad', w: 2.2, rows: ['####'] },
    { id: 'penta', w: 1.1, rows: ['#####'] },
    { id: 'sq2', w: 3, rows: ['##', '##'] },
    { id: 'sq3', w: 1, rows: ['###', '###', '###'] },
    { id: 'rect', w: 1.4, rows: ['###', '###'] },
    { id: 'corner', w: 3, rows: ['##', '#.'] },
    { id: 'ell', w: 2.4, rows: ['#.', '#.', '##'] },
    { id: 'jay', w: 2.4, rows: ['.#', '.#', '##'] },
    { id: 'tee', w: 2.2, rows: ['###', '.#.'] },
    { id: 'ess', w: 1.6, rows: ['.##', '##.'] },
    { id: 'zed', w: 1.6, rows: ['##.', '.##'] },
    { id: 'bigL', w: 1, rows: ['#..', '#..', '###'] },
    { id: 'diag', w: 0.8, rows: ['#.', '.#'] }
  ];
  function cellsOf(rows) { var out = []; rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] === '#') out.push([y, x]); }); return out; }
  function norm(cells) {
    var my = 99, mx = 99; cells.forEach(function (c) { my = Math.min(my, c[0]); mx = Math.min(mx, c[1]); });
    return cells.map(function (c) { return [c[0] - my, c[1] - mx]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  }
  function rot(cells) { return norm(cells.map(function (c) { return [c[1], -c[0]]; })); }
  function key(cells) { return cells.map(function (c) { return c[0] + ',' + c[1]; }).join(';'); }
  var SHAPES = [], SHAPE = {};
  BASE_SHAPES.forEach(function (b) {
    var seen = {}, list = [], c = norm(cellsOf(b.rows));
    for (var i = 0; i < 4; i++) { var k = key(c); if (!seen[k]) { seen[k] = 1; list.push(c); } c = rot(c); }
    list.forEach(function (cells, i) {
      var h = 0, w = 0; cells.forEach(function (p) { h = Math.max(h, p[0] + 1); w = Math.max(w, p[1] + 1); });
      var s = { id: b.id + (list.length > 1 ? '_' + i : ''), base: b.id, cells: cells, h: h, w: w, n: cells.length, weight: b.w / list.length };
      SHAPES.push(s); SHAPE[s.id] = s;
    });
  });
  /* the shape you get by turning `id` a quarter turn clockwise */
  function turned(id) { var k = key(rot(SHAPE[id].cells)); for (var i = 0; i < SHAPES.length; i++) if (key(SHAPES[i].cells) === k) return SHAPES[i].id; return id; }

  /* ---------- charms (max 5 held). Effects are implemented in engine.js by id; `lv` is the player level that adds it to the shop pool ---------- */
  var CHARMS = [
    { id: 'clover', icon: '🍀', rar: 1, lv: 1, name: T('네잎클로버', 'Four-leaf Clover'), desc: T('줄을 지울 때마다 배수 +4', '+4 Mult on every clear') },
    { id: 'bell', icon: '🔔', rar: 1, lv: 1, name: T('행운의 종', 'Lucky Bell'), desc: T('줄을 지울 때마다 칩 +50', '+50 Chips on every clear') },
    { id: 'gem1', icon: '🟥', rar: 1, lv: 1, color: 1, name: T('루비 조각', 'Ruby Shard'), desc: T('지운 빨강 칸마다 칩 +12', '+12 Chips per red cell cleared') },
    { id: 'gem2', icon: '🟨', rar: 1, lv: 1, color: 2, name: T('토파즈 조각', 'Topaz Shard'), desc: T('지운 노랑 칸마다 칩 +12', '+12 Chips per yellow cell cleared') },
    { id: 'gem3', icon: '🟩', rar: 1, lv: 1, color: 3, name: T('에메랄드 조각', 'Emerald Shard'), desc: T('지운 초록 칸마다 칩 +12', '+12 Chips per green cell cleared') },
    { id: 'gem4', icon: '🟦', rar: 1, lv: 1, color: 4, name: T('사파이어 조각', 'Sapphire Shard'), desc: T('지운 파랑 칸마다 칩 +12', '+12 Chips per blue cell cleared') },
    { id: 'gem5', icon: '🟪', rar: 1, lv: 1, color: 5, name: T('자수정 조각', 'Amethyst Shard'), desc: T('지운 보라 칸마다 칩 +12', '+12 Chips per purple cell cleared') },
    { id: 'dice', icon: '🎲', rar: 1, lv: 1, name: T('쌍주사위', 'Twin Dice'), desc: T('지운 줄 하나마다 배수 +2', '+2 Mult per line cleared') },
    { id: 'frame', icon: '🖼️', rar: 1, lv: 1, name: T('황금 액자', 'Gold Frame'), desc: T('가장자리 줄을 지우면 배수 +8', '+8 Mult when an edge line clears') },
    { id: 'target', icon: '🎯', rar: 1, lv: 1, name: T('한가운데', 'Bullseye'), desc: T('가운데 두 줄 중 하나를 지우면 배수 +6', '+6 Mult when one of the two middle lines clears') },
    { id: 'hourglass', icon: '⏳', rar: 1, lv: 1, name: T('모래시계', 'Hourglass'), desc: T('라운드마다 조각 +3', '+3 pieces every round') },
    { id: 'piggy', icon: '🐷', rar: 1, lv: 1, name: T('돼지 저금통', 'Piggy Bank'), desc: T('이자 한도 5 → 10, 라운드 보상 +1 코인', 'Interest cap 5 → 10, +1 coin per round') },
    { id: 'ant', icon: '🐜', rar: 1, lv: 1, name: T('일개미', 'Worker Ant'), desc: T('1~2칸 조각으로 줄을 지우면 배수 +10', '+10 Mult when a 1–2 cell piece clears') },
    { id: 'elephant', icon: '🐘', rar: 1, lv: 1, name: T('코끼리', 'Elephant'), desc: T('5칸 이상 조각으로 줄을 지우면 ×1.5', '×1.5 when a piece of 5+ cells clears') },
    { id: 'snowball', icon: '☃️', rar: 2, lv: 2, grows: 'mult', name: T('눈덩이', 'Snowball'), desc: T('한 번에 2줄 이상 지울 때마다 영구 배수 +1 (현재 +{m})', 'Gains +1 Mult for good each time you clear 2+ lines at once (now +{m})') },
    { id: 'cross', icon: '➕', rar: 2, lv: 2, name: T('십자 부적', 'Cross Charm'), desc: T('가로줄과 세로줄을 함께 지우면 ×2', '×2 when a row and a column clear together') },
    { id: 'wrench', icon: '🔧', rar: 3, lv: 2, name: T('만능 렌치', 'Turn Wrench'), desc: T('손에 든 조각을 눌러 돌릴 수 있음', 'Tap a piece in your hand to turn it') },
    { id: 'fire', icon: '🔥', rar: 2, lv: 3, name: T('불꽃 심지', 'Fire Wick'), desc: T('콤보 보너스 두 배 (콤보당 배수 +2)', 'Combo bonus doubled (+2 Mult per combo step)') },
    { id: 'rainbow', icon: '🌈', rar: 2, lv: 3, name: T('무지개', 'Rainbow'), desc: T('다섯 색이 모두 든 줄을 지우면 ×2', '×2 when a cleared line holds all five colours') },
    { id: 'prism', icon: '💎', rar: 2, lv: 4, name: T('프리즘', 'Prism'), desc: T('한 색 줄 보너스 ×2 → ×3', 'One-colour line bonus ×2 → ×3') },
    { id: 'magpie', icon: '🐦', rar: 2, lv: 4, name: T('까치', 'Magpie'), desc: T('황금 칸이 두 배로 자주 나오고, 지울 때 코인 +1 더', 'Gold cells twice as often, +1 more coin each') },
    { id: 'echo', icon: '📣', rar: 2, lv: 5, name: T('메아리', 'Echo'), desc: T('라운드의 첫 지우기는 점수가 두 번 들어옴', 'The first clear of each round scores twice') },
    { id: 'broom', icon: '🧹', rar: 2, lv: 5, name: T('빗자루', 'Broom'), desc: T('지운 뒤 완전히 빈 줄마다 배수 +1', '+1 Mult per completely empty line after the clear') },
    { id: 'honey', icon: '🍯', rar: 2, lv: 6, grows: 'chips', name: T('꿀단지', 'Honey Jar'), desc: T('황금 칸을 지울 때마다 영구 칩 +10 (현재 +{c})', 'Gains +10 Chips for good per gold cell cleared (now +{c})') },
    { id: 'gear', icon: '⚙️', rar: 2, lv: 6, count: 4, name: T('태엽', 'Clockwork'), desc: T('네 번째 지우기마다 ×4 ({n}/4)', 'Every 4th clear ×4 ({n}/4)') },
    { id: 'crown', icon: '👑', rar: 3, lv: 7, name: T('작은 왕관', 'Little Crown'), desc: T('모든 지우기 ×1.5', '×1.5 on every clear') },
    { id: 'feather', icon: '🪶', rar: 3, lv: 7, name: T('불사조 깃털', 'Phoenix Feather'), desc: T('라운드에 실패하면 한 번 되살아남: 판을 비우고 조각 +6 (깃털은 사라짐)', 'Once, a failed round lives on: the board empties and you get +6 pieces (the feather is used up)') },
    { id: 'midas', icon: '🪙', rar: 3, lv: 8, name: T('미다스의 손', 'Midas Touch'), desc: T('새 조각마다 황금 칸이 하나씩', 'Every new piece has a gold cell') },
    { id: 'rocket', icon: '🚀', rar: 3, lv: 8, name: T('로켓', 'Rocket'), desc: T('콤보 단계마다 ×0.5 더 (콤보 3 → ×2)', '×0.5 more per combo step (combo 3 → ×2)') },
    { id: 'cat', icon: '🐈‍⬛', rar: 3, lv: 9, name: T('검은 고양이', 'Black Cat'), desc: T('모든 지우기 ×2, 라운드마다 조각 -3', '×2 on every clear, −3 pieces every round') }
  ];
  var CHARM = {}; CHARMS.forEach(function (c) { CHARM[c.id] = c; });
  var RARITY = [null, { cost: 4, weight: 70, name: T('흔함', 'Common') }, { cost: 6, weight: 25, name: T('귀함', 'Uncommon') }, { cost: 8, weight: 8, name: T('전설', 'Rare') }];

  /* ---------- spells: one-shot, max 2 held, cost 3 ---------- */
  var SPELLS = [
    { id: 'bomb', icon: '💣', target: true, name: T('폭탄', 'Bomb'), desc: T('고른 칸 둘레 3×3을 비움 (칸마다 10점)', 'Empties the 3×3 around a cell (10 points per cell)') },
    { id: 'redeal', icon: '🔄', name: T('다시 뽑기', 'Redeal'), desc: T('손에 남은 조각을 새로 뽑음', 'Redraws the pieces left in your hand') },
    { id: 'turn', icon: '↩️', name: T('회전', 'Turn'), desc: T('손의 모든 조각을 시계 방향으로 돌림', 'Turns every piece in your hand clockwise') },
    { id: 'paint', icon: '🎨', name: T('물감', 'Paint'), desc: T('손의 모든 조각을 판에 가장 많은 색으로 칠함', 'Paints your hand the most common colour on the board') },
    { id: 'time', icon: '⌛', name: T('덤', 'Bonus Time'), desc: T('이번 라운드 조각 +3', '+3 pieces this round') },
    { id: 'shrink', icon: '🔹', name: T('축소', 'Shrink'), desc: T('손을 1칸 · 2칸 · 3칸 조각으로 바꿈', 'Turns your hand into a 1, 2 and 3 cell piece') }
  ];
  var SPELL = {}; SPELLS.forEach(function (s) { SPELL[s.id] = s; });
  var SPELL_COST = 3, MAX_CHARMS = 5, MAX_SPELLS = 2, HAND = 3;

  /* ---------- bosses: every third round ---------- */
  var BOSSES = [
    { id: 'stones', icon: '🪨', name: T('돌무더기', 'Rockfall'), desc: T('판에 돌 8개가 깔린 채 시작', 'Starts with 8 stones on the board') },
    { id: 'short', icon: '⏱️', name: T('급한 손님', 'In a Hurry'), desc: T('조각 -4', '−4 pieces') },
    { id: 'grey', icon: '🌫️', name: T('잿빛 안개', 'Grey Fog'), desc: T('한 색 줄 보너스 없음', 'No one-colour line bonus') },
    { id: 'heavy', icon: '🧱', name: T('무거운 짐', 'Heavy Load'), desc: T('1~2칸 조각이 나오지 않음', 'No 1–2 cell pieces') },
    { id: 'core', icon: '🕳️', name: T('막힌 심장', 'Blocked Heart'), desc: T('가운데 2×2가 돌로 막힘', 'The middle 2×2 is stone') },
    { id: 'seal', icon: '🔒', name: T('봉인', 'Seal'), desc: T('맨 왼쪽 부적이 잠듦', 'Your leftmost charm sleeps') }
  ];
  var BOSS = {}; BOSSES.forEach(function (b) { BOSS[b.id] = b; });

  /* ---------- bags: how a run starts ---------- */
  var BAGS = [
    { id: 'classic', icon: '👜', name: T('기본 가방', 'Classic Bag'), desc: T('코인 4개로 시작', 'Start with 4 coins'), unlock: null },
    { id: 'gold', icon: '💰', name: T('황금 가방', 'Gold Bag'), desc: T('코인 10개로 시작, 황금 칸 두 배', 'Start with 10 coins, gold cells twice as often'), unlock: { ach: 'ante2' } },
    { id: 'prism', icon: '🔮', name: T('네 빛 가방', 'Four-Light Bag'), desc: T('색이 넷뿐이라 한 색 줄이 잘 나옴. 목표 +20%', 'Only four colours, so one-colour lines come easier. Targets +20%'), unlock: { ach: 'flush10' } },
    { id: 'tool', icon: '🧰', name: T('공구 가방', 'Tool Bag'), desc: T('만능 렌치를 들고 시작. 목표 +25%', 'Start with the Turn Wrench. Targets +25%'), unlock: { ach: 'win' } }
  ];
  var BAG = {}; BAGS.forEach(function (b) { BAG[b.id] = b; });

  /* ---------- run shape: 3 antes × (small, big, boss) = 9 rounds to win; then endless ---------- */
  var ROUNDS_TO_WIN = 9;
  var MOVES = 16;                                         // pieces per round
  var TARGETS = [200, 380, 650, 1100, 1700, 2600, 3800, 5400, 7400];
  function target(round) {                                // round is 1-based
    if (round <= TARGETS.length) return TARGETS[round - 1];
    var t = TARGETS[TARGETS.length - 1] * Math.pow(1.55, round - TARGETS.length);
    var p = Math.pow(10, Math.floor(Math.log(t) / Math.LN10) - 1);
    return Math.round(t / p) * p;
  }
  var ROUND_KIND = ['small', 'big', 'boss'];
  var REWARD = { small: 3, big: 4, boss: 5 };
  var SCORE = { cell: 10, place: 1, gold: 10 };          // chips per cleared cell, points per placed cell
  var GOLD_CHANCE = 0.12;                                 // chance a dealt piece carries one gold cell

  /* ---------- meta: levels (unlock charms), achievements (unlock bags) ---------- */
  function xpFor(level) { return 50 + 40 * (level - 1); } // xp needed to go from `level` to `level + 1`
  var MAX_LEVEL = 9;
  var ACHIEVEMENTS = [
    { id: 'first', icon: '🌱', name: T('첫 줄', 'First Line'), desc: T('처음으로 줄을 지움', 'Clear your first line') },
    { id: 'double', icon: '✌️', name: T('더블', 'Double'), desc: T('한 번에 2줄 지우기', 'Clear 2 lines at once') },
    { id: 'quad', icon: '💥', name: T('쿼드', 'Quad'), desc: T('한 번에 4줄 지우기', 'Clear 4 lines at once') },
    { id: 'combo5', icon: '🔥', name: T('불붙음', 'On Fire'), desc: T('콤보 5 달성', 'Reach combo 5') },
    { id: 'flush', icon: '🎨', name: T('한 색 줄', 'One Colour'), desc: T('한 색으로만 된 줄 지우기', 'Clear a line of one colour') },
    { id: 'flush10', icon: '🌈', name: T('색 수집가', 'Colourist'), desc: T('한 색 줄 누적 10개', 'Clear 10 one-colour lines in all') },
    { id: 'perfect', icon: '✨', name: T('깨끗한 판', 'Spotless'), desc: T('판을 완전히 비우기', 'Empty the whole board') },
    { id: 'ante2', icon: '🚪', name: T('두 번째 문', 'Second Door'), desc: T('4라운드에 도착', 'Reach round 4') },
    { id: 'boss', icon: '🗝️', name: T('보스 사냥', 'Boss Hunter'), desc: T('보스 라운드 클리어', 'Clear a boss round') },
    { id: 'win', icon: '🏆', name: T('럭키 스택', 'Lucky Stack'), desc: T('9라운드 클리어', 'Clear round 9') },
    { id: 'big10k', icon: '💯', name: T('한 방', 'One Shot'), desc: T('한 번에 10,000점', 'Score 10,000 in one clear') },
    { id: 'full5', icon: '🧿', name: T('부적 다섯', 'Full Hand of Charms'), desc: T('부적 5개를 모두 채움', 'Hold five charms') },
    { id: 'daily', icon: '📅', name: T('오늘의 도전', 'Daily'), desc: T('일일 도전 완료', 'Finish a daily challenge') },
    { id: 'streak3', icon: '📆', name: T('3일 연속', 'Three in a Row'), desc: T('일일 도전 3일 연속', 'Daily challenge 3 days running') },
    { id: 'endless12', icon: '♾️', name: T('끝없이', 'Endless'), desc: T('12라운드 도착', 'Reach round 12') }
  ];
  var ACH = {}; ACHIEVEMENTS.forEach(function (a) { ACH[a.id] = a; });

  root.LS_DATA = {
    CONTENT_VERSION: CONTENT_VERSION, T: T, N: N, STONE: STONE, COLORS: COLORS,
    SHAPES: SHAPES, SHAPE: SHAPE, turned: turned,
    CHARMS: CHARMS, CHARM: CHARM, RARITY: RARITY, SPELLS: SPELLS, SPELL: SPELL, SPELL_COST: SPELL_COST,
    MAX_CHARMS: MAX_CHARMS, MAX_SPELLS: MAX_SPELLS, HAND: HAND,
    BOSSES: BOSSES, BOSS: BOSS, BAGS: BAGS, BAG: BAG,
    ROUNDS_TO_WIN: ROUNDS_TO_WIN, MOVES: MOVES, target: target, ROUND_KIND: ROUND_KIND, REWARD: REWARD, SCORE: SCORE, GOLD_CHANCE: GOLD_CHANCE,
    xpFor: xpFor, MAX_LEVEL: MAX_LEVEL, ACHIEVEMENTS: ACHIEVEMENTS, ACH: ACH
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
