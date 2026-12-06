/* QUANTUM PET RESCUE — content: heroes, QROOM researchers, critters, stages, difficulty, MBTI pairs, events.
 * Part of the NEVERENDING QROOM world: the Origin Lab's mascot pets poke Qubi's quantum cube, the lab splits into
 * ten unstable places, and the researchers end up sealed in cubes. Every text is [ko, en]. */
(function (root) {
  'use strict';
  var CONTENT_VERSION = '1.0.1';
  function T(ko, en) { return [ko, en]; }

  /* five attributes. Each paw block also carries a glyph so colour is never the only cue. */
  var COLORS = [
    { id: 'pink', hex: '#FF6FB5', glow: '#FFB3DA', glyph: 'heart', name: T('하트', 'Heart') },
    { id: 'cyan', hex: '#41D7FF', glow: '#A9EEFF', glyph: 'drop', name: T('물방울', 'Drop') },
    { id: 'gold', hex: '#FFC93D', glow: '#FFE7A0', glyph: 'star', name: T('별', 'Star') },
    { id: 'violet', hex: '#A97BFF', glow: '#D6C2FF', glyph: 'gem', name: T('보석', 'Gem') },
    { id: 'mint', hex: '#4FEFA0', glow: '#B4FAD5', glyph: 'leaf', name: T('잎새', 'Leaf') }
  ];

  /* the four playable pets (spec page 1 / page 4). sig = the skill this pet makes stronger. */
  var HEROES = [
    { id: 'nyang', mbti: 'ENFP', color: 2, sig: 'spread', name: T('냥이', 'Nyang'), kind: T('오렌지 고양이', 'Orange cat'),
      role: T('ENFP형 리더', 'ENFP leader'), trait: T('즉흥적, 밝음, 분위기 메이커', 'Spontaneous, bright, mood-maker'),
      line: T('좋아! 지금 바로 가보자~!', 'Okay! Let’s go right now~!'),
      perk: T('콤보 유지 시간 +1.5초 · 범위샷 강화', 'Combo window +1.5 s · stronger Spread Shot') },
    { id: 'meong', mbti: 'ESFJ', color: 1, sig: 'shield', name: T('멍이', 'Meong'), kind: T('화이트 비숑', 'White bichon'),
      role: T('ESFJ형 서포터', 'ESFJ supporter'), trait: T('친화적, 보호 본능, 응원형', 'Friendly, protective, cheerleader'),
      line: T('걱정 마! 내가 지켜줄게!', 'Don’t worry! I’ll protect you!'),
      perk: T('최대 체력 +1 · 보호막 강화(회복 포함)', 'Max HP +1 · stronger Shield (heals too)') },
    { id: 'tabi', mbti: 'INTJ', color: 4, sig: 'charge', name: T('타비', 'Tabi'), kind: T('그레이 태비', 'Grey tabby'),
      role: T('INTJ형 전략가', 'INTJ strategist'), trait: T('분석적, 냉정, 패턴 파악', 'Analytical, calm, reads patterns'),
      line: T('잠깐, 데이터부터 확인하자.', 'Wait. Data first.'),
      perk: T('퍼즐 힌트 언제나 · 차지샷 강화 · 보스 피해 +20%', 'Hints any time · stronger Charge Shot · +20% vs bosses') },
    { id: 'coco', mbti: 'ESTP', color: 0, sig: 'all', name: T('코코', 'Coco'), kind: T('코기', 'Corgi'),
      role: T('ESTP형 돌진러', 'ESTP charger'), trait: T('행동파, 스피드형, 대담함', 'Action-first, fast, bold'),
      line: T('좋아! 바로 돌파다!', 'Alright! Break through!'),
      perk: T('이동 +25% · 연사 +20% · 스킬 비용 -20%', 'Move +25% · fire rate +20% · skills cost 20% less') }
  ];

  /* NEVERENDING QROOM researchers — sealed in the cubes, rescued one per stage. perk = a small permanent help after rescue. */
  var RESEARCHERS = [
    { id: 'lumi', img: 'assets/qroom/lumi.jpg', name: T('루미', 'Lumi'), role: T('파동 탐험가', 'Wave explorer'),
      line: T('파동이 겹쳐서 길이 두 개가 됐었어. 덕분에 하나로 돌아왔네!', 'The waves overlapped into two paths. You brought them back to one!'),
      perk: T('콤보 유지 시간 +0.4초', 'Combo window +0.4 s') },
    { id: 'tori', img: 'assets/qroom/tori.jpg', name: T('토리', 'Tori'), role: T('장치 설계자', 'Device engineer'),
      line: T('너희 고글이랑 하네스, 내가 만든 거야! 잘 버텨 줬구나.', 'I built those goggles and harnesses! Glad they held up.'),
      perk: T('스킬 비용 -2', 'Skills cost 2 less') },
    { id: 'orbi', img: 'assets/qroom/orbi.jpg', name: T('오르비', 'Orbi'), role: T('별빛 관측자', 'Starlight observer'),
      line: T('누군가 바라봐 줘야 결과가 정해지지. 너희가 나를 관측해 줬어.', 'Someone has to look for a result to be real. You observed me.'),
      perk: T('관측 블록 에너지 ×3', 'Observation blocks give ×3 energy') },
    { id: 'zero', img: 'assets/qroom/zero.jpg', name: T('제로', 'Zero'), role: T('논리 분석가', 'Logic analyst'),
      line: T('입자 폭풍 확률 계산 완료. 구조 성공률 100%였습니다.', 'Particle storm odds computed. Rescue chance: 100%.'),
      perk: T('적 처치 시 코인 +1', '+1 coin per enemy') },
    { id: 'nexi', img: 'assets/qroom/nexi.jpg', name: T('넥시', 'Nexi'), role: T('공간 개척자', 'Space pioneer'),
      line: T('미로는 다른 길을 생각하면 풀려. 너희가 그 길이었어!', 'A maze opens when you think of another way. You were that way!'),
      perk: T('퍼즐 이동 +1', '+1 puzzle move') },
    { id: 'chrono', img: 'assets/qroom/chrono.jpg', name: T('크로노', 'Chrono'), role: T('시간 여행자', 'Time traveler'),
      line: T('터널 안은 시간이 무너지고 있었어. 딱 맞춰 왔네!', 'Time was collapsing in that tunnel. Right on time!'),
      perk: T('피격 후 무적 +0.3초', '+0.3 s invulnerability after a hit') },
    { id: 'nova', img: 'assets/qroom/nova.jpg', name: T('노바', 'Nova'), role: T('차원 발견자', 'Dimension seeker'),
      line: T('심연 너머에 차원이 하나 더 있어. 큐비가… 거기 있어.', 'There is one more dimension past the abyss. Qubi is… there.'),
      perk: T('전투 시작 게이지 +15', 'Battles start with +15 gauge') },
    { id: 'qubi', img: 'assets/qroom/qubi.jpg', name: T('큐비', 'Qubi'), role: T('양자 연구원', 'Quantum researcher'),
      line: T('사실 큐브 가장 깊은 곳에서 무전을 보내고 있었어. 끝까지 와 줘서 고마워!', 'I was radioing from the deepest part of the cube all along. Thank you for coming!'),
      perk: T('모든 보상 코인 +20%', '+20% coins from every reward') }
  ];

  /* little lab critters — two per stage: one on clear, one for the stage mission */
  var CRITTERS = [
    ['mong', '몽글', 'Monggle', '햄스터', 'Hamster', '#F5C48A'], ['bbo', '뽀짝', 'Bbojjak', '병아리', 'Chick', '#FFE066'],
    ['som', '솜솜', 'Somsom', '아기 토끼', 'Bunny', '#F3EEF8'], ['dot', '도토', 'Doto', '다람쥐', 'Squirrel', '#C98A5A'],
    ['ppu', '뿌뿌', 'Pupu', '아기 돼지', 'Piglet', '#FFB3C7'], ['nuri', '누리', 'Nuri', '고슴도치', 'Hedgehog', '#B9967A'],
    ['kong', '콩이', 'Kongi', '거북이', 'Turtle', '#8FD694'], ['mallang', '말랑', 'Mallang', '해파리', 'Jellyfish', '#C9B8FF'],
    ['peng', '펭', 'Peng', '아기 펭귄', 'Penguin', '#9DB7D6'], ['ggul', '꿀떡', 'Ggultteok', '꿀벌', 'Bee', '#FFD23F'],
    ['ruru', '루루', 'Ruru', '레서판다', 'Red panda', '#E07A45'], ['bam', '밤톨', 'Bamtol', '두더지', 'Mole', '#8C6E5D'],
    ['chu', '츄', 'Chu', '친칠라', 'Chinchilla', '#C8CCD4'], ['dal', '달콩', 'Dalkong', '아기 오리', 'Duckling', '#FFE58A'],
    ['bori', '보리', 'Bori', '알파카', 'Alpaca', '#F2E4CF'], ['mumu', '무무', 'Mumu', '아기 소', 'Calf', '#F4F4F4'],
    ['pyo', '표롱', 'Pyorong', '개구리', 'Frog', '#7FDB7F'], ['sol', '솔방', 'Solbang', '부엉이', 'Owlet', '#B89A7C'],
    ['ddu', '뚜뚜', 'Dduddu', '코알라', 'Koala', '#A7AEB8'], ['star', '별콩', 'Byeolkong', '양자 고양이', 'Quantum kitten', '#BCA7FF']
  ].map(function (c, i) { return { id: c[0], name: T(c[1], c[2]), kind: T(c[3], c[4]), color: c[5], stage: Math.floor(i / 2) + 1, slot: i % 2 }; });

  /* five difficulty levels (spec page 3 §3). Lv4 opens after stage 10; Lv5 after stage 10 on Lv4. */
  var DIFFS = [
    { id: 1, name: T('산책', 'Stroll'), note: T('입문자용, 힌트 많음', 'For beginners, lots of hints'), hp: 0.7, espd: 0.8, bspd: 0.72, fire: 0.6, moves: 14, colors: 4, density: 0.8, events: 1, autoHint: 4, coin: 1 },
    { id: 2, name: T('장난', 'Playful'), note: T('기본 템포', 'Standard tempo'), hp: 1, espd: 0.9, bspd: 0.85, fire: 0.8, moves: 13, colors: 4, density: 1, events: 1, autoHint: 7, coin: 1.2 },
    { id: 3, name: T('도전', 'Challenge'), note: T('콤보와 회피 요구', 'Needs combos and dodging'), hp: 1.3, espd: 1, bspd: 1, fire: 1, moves: 12, colors: 5, density: 1.15, events: 2, autoHint: 0, coin: 1.5 },
    { id: 4, name: T('혼돈', 'Chaos'), note: T('패턴 복합화', 'Mixed patterns'), hp: 1.6, espd: 1.1, bspd: 1.12, fire: 1.25, moves: 11, colors: 5, density: 1.3, events: 2, autoHint: 0, coin: 1.9 },
    { id: 5, name: T('양자폭주', 'Quantum Rush'), note: T('숙련자용, 최고 난도', 'For experts, hardest'), hp: 2, espd: 1.2, bspd: 1.25, fire: 1.5, moves: 10, colors: 5, density: 1.5, events: 3, autoHint: 0, coin: 2.5 }
  ];

  /* ten task stages (spec page 3 §2). rounds: [puzzle → (event) → battle] × n.
   * waves: groups 'kind*count:formation'; 'boss:<id>' is a boss. pz: specials kept on the board. */
  var STAGES = [
    { n: 1, id: 'cube', name: T('큐브 각성', 'Cube Awakening'), mech: T('기본 퍼즐 튜토리얼', 'Basic puzzle tutorial'), mins: 10, hue: 265, rescue: null,
      pz: {}, core: 1, mission: { k: 'maxCombo', n: 3 },
      rounds: [[['blob*4:line'], ['blob*5:v']],
               [['blob*5:line'], ['blob*3:line', 'spin*1'], ['blob*6:v']]] },
    { n: 2, id: 'garden', name: T('중첩 정원', 'Superposition Garden'), mech: T('두 갈래 선택 퍼즐', 'Two-path choice puzzle'), mins: 10, hue: 300, rescue: 'lumi',
      pz: { sup: 3 }, core: 1, branch: 1, mission: { k: 'sup', n: 5 },
      rounds: [[['blob*5:v'], ['spin*2', 'blob*3:line']],
               [['blob*6:line'], ['spin*2'], ['blob*6:v']],
               [['spin*2', 'blob*4:line'], ['blob*6:circle'], ['spin*3']]] },
    { n: 3, id: 'alley', name: T('얽힘 골목', 'Entangled Alley'), mech: T('연결 기믹 이해', 'Learn linked blocks'), mins: 12, hue: 200, rescue: 'tori',
      pz: { ent: 2, sup: 1 }, core: 2, mission: { k: 'ent', n: 3 },
      rounds: [[['blob*5:line'], ['dash*2', 'blob*3:line']],
               [['dash*3'], ['blob*6:v', 'spin*1']],
               [['spin*2', 'dash*2'], ['blob*8:circle'], ['dash*4']]] },
    { n: 4, id: 'tower', name: T('관측 타워', 'Observation Tower'), mech: T('결과 확정 퍼즐', 'Collapse-the-result puzzle'), mins: 12, hue: 185, rescue: 'orbi',
      pz: { obs: 2, ent: 1 }, core: 0, mission: { k: 'obs', n: 4 },
      rounds: [[['blob*6:v'], ['spin*2', 'dash*2']],
               [['blob*8:circle'], ['spin*3']],
               [['dash*3', 'blob*4:line'], ['spin*2', 'blob*6:v'], ['dash*4', 'spin*1']]] },
    { n: 5, id: 'storm', name: T('입자 폭풍', 'Particle Storm'), mech: T('첫 미니보스 슈팅', 'First mini-boss'), mins: 10, hue: 280, rescue: 'zero',
      pz: { sup: 2, obs: 1, ent: 1 }, core: 1, mission: { k: 'bossHits', max: 1 },
      rounds: [[['blob*6:line'], ['spin*2', 'dash*2']],
               [['blob*8:circle'], ['dash*3', 'spin*2']],
               [['blob*5:v'], ['boss:storm']]] },
    { n: 6, id: 'maze', name: T('확률 미로', 'Probability Maze'), mech: T('랜덤 이벤트 대응', 'Random events'), mins: 12, hue: 320, rescue: 'nexi',
      pz: { sup: 2, obs: 2, ent: 1 }, core: 2, cards: true, mission: { k: 'maxCombo', n: 7 },
      rounds: [[['blob*6:v', 'spin*1'], ['dash*3']],
               [['spin*3'], ['blob*8:circle', 'dash*2']],
               [['dash*4'], ['spin*2', 'blob*6:line'], ['spin*3', 'dash*2']]] },
    { n: 7, id: 'lab', name: T('복제 연구소', 'Clone Lab'), mech: T('분신 적 패턴', 'Splitting enemies'), mins: 12, hue: 165, rescue: null,
      pz: { sup: 2, ent: 2, obs: 1 }, core: 0, mission: { k: 'clones', n: 20 },
      rounds: [[['split*3:line'], ['split*4:v']],
               [['split*4:line', 'spin*1'], ['dash*3', 'split*2']],
               [['split*5:circle'], ['spin*2', 'split*3'], ['split*6:v']]] },
    { n: 8, id: 'tunnel', name: T('붕괴 터널', 'Collapse Tunnel'), mech: T('고속 회피 슈팅', 'High-speed dodging'), mins: 10, hue: 230, rescue: 'chrono',
      pz: { obs: 2, ent: 1, sup: 1 }, core: 1, tunnel: true, mission: { k: 'cleanRound', n: 1 },
      rounds: [[['wall*5'], ['blob*5:line', 'wall*3']],
               [['wall*6'], ['dash*3', 'wall*4']],
               [['wall*8'], ['spin*2', 'wall*4'], ['wall*8']]] },
    { n: 9, id: 'abyss', name: T('얽힌 심연', 'Entangled Abyss'), mech: T('복합 퍼즐 + 연속 전투', 'Mixed puzzle + back-to-back battles'), mins: 14, hue: 255, rescue: 'nova',
      pz: { sup: 3, obs: 2, ent: 2 }, core: 1, mission: { k: 'maxCombo', n: 10 },
      rounds: [[['split*3', 'dash*2'], ['spin*3', 'blob*4:v']],
               [['wall*4', 'blob*5:line'], ['dash*4', 'spin*2']],
               [['split*4:circle', 'spin*2'], ['boss:twins']]] },
    { n: 10, id: 'gate', name: T('슈뢰딩거 게이트', 'Schrödinger Gate'), mech: T('최종 보스전', 'Final boss'), mins: 18, hue: 290, rescue: 'qubi',
      pz: { sup: 3, obs: 2, ent: 2 }, core: 0, mission: { k: 'bossHits', max: 2 },
      rounds: [[['blob*8:circle', 'spin*2'], ['dash*4', 'split*3']],
               [['wall*5', 'spin*2'], ['split*4', 'dash*3', 'blob*4:line']],
               [['spin*3', 'dash*2'], ['boss:cat']]] }
  ];
  // eight researchers over ten stages: 2 Lumi · 3 Tori · 4 Orbi · 5 Zero · 6 Nexi · 8 Chrono · 9 Nova · 10 Qubi.
  // Stage 1 and the Clone Lab (7) free critters only. `core` = the round (0-based) whose board hides the quantum core.

  var MISSIONS = {
    maxCombo: T('최대 콤보 {n} 이상', 'Reach a {n} combo'),
    sup: T('중첩 블록 {n}개 사용', 'Use {n} superposition blocks'),
    ent: T('얽힘 연쇄 {n}회', 'Trigger {n} entanglement chains'),
    obs: T('관측 블록 {n}개 사용', 'Use {n} observation blocks'),
    bossHits: T('보스전 피격 {max}회 이하', 'Take at most {max} hit(s) in the boss fight'),
    clones: T('복제체 {n}마리 정화', 'Purify {n} clones'),
    cleanRound: T('피격 없이 전투 {n}회 통과', 'Finish {n} battle(s) without a hit')
  };

  /* the stage briefings — Qubi on the radio (the twist: she is inside the cube the whole time) */
  var BRIEF = {
    cube: T('여기는 오리진 랩, 큐비야! 너희가 건드린 양자 큐브가 깨어나서 연구소가 열 갈래로 쪼개졌어. 먼저 같은 색 발바닥을 이어서 에너지를 모아 봐!', 'Qubi here, Origin Lab! The quantum cube you poked woke up and split the lab ten ways. First, link paws of the same colour to gather energy!'),
    garden: T('정원이 두 겹으로 겹쳐 있어. 두 색을 가진 중첩 블록은 어느 쪽 사슬에도 이어져. 루미가 그 안에 있어!', 'The garden is overlapping itself. A superposition block has two colours and joins either chain. Lumi is in there!'),
    alley: T('얽힌 블록은 짝이 있어. 하나를 지우면 멀리 있는 짝도 같이 터져! 토리의 신호가 골목 끝에서 잡혀.', 'Entangled blocks come in pairs. Clear one and its far-away twin pops too! Tori’s signal is at the end of the alley.'),
    tower: T('물음표 블록은 관측하기 전까지 무슨 색인지 몰라. 사슬에 넣는 순간 그 색으로 정해지고 에너지가 두 배야. 오르비가 탑 꼭대기에 있어.', 'A ? block has no colour until you observe it. Put it in a chain and it becomes that colour — double energy. Orbi is at the top of the tower.'),
    storm: T('입자 폭풍 한가운데에 커다란 핵이 있어. 첫 보스야! 패턴을 잘 보고 피해. 제로의 신호가 폭풍 안에서 깜빡여.', 'There is a big core in the middle of the particle storm. First boss! Watch its pattern and dodge. Zero’s signal is blinking inside.'),
    maze: T('여기는 확률로 움직이는 미로야. 뒤집힌 카드 중 하나를 고르면 그 순간 결과가 정해져. 넥시가 출구를 찾고 있어!', 'This maze runs on probability. Pick a face-down card and its result is decided the moment you look. Nexi is looking for the exit!'),
    lab: T('복제 연구소의 입자는 맞으면 둘로 갈라져. 작은 것까지 모두 정화해야 해. 꼬마 펫들이 잔뜩 갇혀 있어!', 'Particles in the Clone Lab split in two when hit. Purify the little ones too. Lots of tiny pets are trapped here!'),
    tunnel: T('터널이 무너지고 있어! 떨어지는 벽 사이 틈으로 빠져나가. 크로노가 시간을 붙잡고 버티는 중이야.', 'The tunnel is collapsing! Slip through the gaps in the falling walls. Chrono is holding time together for you.'),
    abyss: T('심연에는 서로 얽힌 쌍둥이 입자가 살아. 하나를 때리면 다른 하나도 아파해. 노바가… 이상한 걸 봤대.', 'Entangled twins live in the abyss. Hit one and the other feels it too. Nova saw… something strange down there.'),
    gate: T('…들려? 사실 나는 처음부터 큐브 가장 깊은 곳에 있었어. 슈뢰딩거 게이트를 지키는 그림자 고양이를 정화하면, 모두 집에 갈 수 있어!', '…Can you hear me? I have been in the deepest part of the cube all along. Purify the shadow cat guarding the Schrödinger Gate, and everyone can go home!')
  };

  var BOSSES = {
    storm: { name: T('폭풍핵', 'Storm Core'), hp: 600, color: 3, r: 46 },
    twins: { name: T('얽힌 쌍둥이', 'Entangled Twins'), hp: 420, color: 1, r: 36 },
    cat: { name: T('슈뢰딩거', 'Schrödinger'), hp: 950, color: 3, r: 54 }
  };

  /* MBTI pairs (spec page 4 §2). Choosing one option applies `fx` to the next battle (or puzzle). */
  var PAIRS = {
    'nyang+tabi': { title: T('즉흥 vs 계획', 'Impulse vs plan'), icon: 'shuffle',
      a: { who: 'nyang', say: T('일단 해보자! 재밌을 것 같아!', 'Let’s just try! It looks fun!') },
      b: { who: 'tabi', say: T('잠깐! 계획부터 세우자고!', 'Wait! Plan first!') },
      opts: [{ label: T('바로 출발 — 공격력 +30%, 적 탄속 +15%', 'Go now — attack +30%, enemy shots +15% faster'), fx: { atk: 0.3, ebspd: 0.15 } },
             { label: T('작전 회의 — 약한 색 에너지 +10씩', 'Plan it — +10 energy to your two weakest colours'), fx: { lowEnergy: 10 } }],
      secret: { stage: 4, say: T('타비: …네 즉흥이 관측보다 빨랐어. 인정할게. / 냥이: 헤헤, 계획 덕분이야!', 'Tabi: …your impulse beat the observation. I admit it. / Nyang: Hehe, thanks to the plan!') } },
    'coco+meong': { title: T('구조 우선 vs 돌파 우선', 'Rescue first vs break through'), icon: 'split',
      a: { who: 'meong', say: T('우선 안전하게 구조부터!', 'Safety and rescue first!') },
      b: { who: 'coco', say: T('아니야! 지금이야! 바로 돌파하자!', 'No! Now! Break through!') },
      opts: [{ label: T('구조 우선 — 체력 +2 회복', 'Rescue first — heal 2'), fx: { heal: 2 } },
             { label: T('돌파 우선 — 보너스 루트, 코인 ×2, 적 +1웨이브', 'Break through — bonus route, coins ×2, +1 wave'), fx: { bonusWave: 1, coinMul: 1 } }],
      secret: { stage: 5, say: T('코코: 폭풍 속에서도 네가 뒤에 있으니까 달릴 수 있었어. / 멍이: 그러니까 다음엔 천천히 가자?', 'Coco: I could run through the storm because you were behind me. / Meong: So next time, slower?') } },
    'meong+nyang': { title: T('팀 시너지', 'Team synergy'), icon: 'plus',
      a: { who: 'nyang', say: T('함께라면 더 멀리 갈 수 있어!', 'Together we can go further!') },
      b: { who: 'meong', say: T('맞아! 우리 팀 최고!', 'Yes! Best team ever!') },
      opts: [{ label: T('응원 — 체력 +1, 시작 보호막', 'Cheer — +1 HP, start with a shield'), fx: { heal: 1, shieldStart: 1 } },
             { label: T('노래 — 스킬 게이지 +35', 'Sing — +35 skill gauge'), fx: { gauge: 35 } }],
      secret: { stage: 2, say: T('멍이: 정원이 두 겹이어도, 너는 하나뿐이야. / 냥이: 으앗, 갑자기 감동이잖아!', 'Meong: Even when the garden doubles, there is only one of you. / Nyang: Whoa, that got emotional!') } },
    'coco+tabi': { title: T('위험 감수 이벤트', 'High-risk event'), icon: 'warn',
      a: { who: 'tabi', say: T('위험하지만… 성공 확률은 충분해.', 'Risky… but the odds are good enough.') },
      b: { who: 'coco', say: T('좋아! 하이리스크 하이리턴이지!', 'Yes! High risk, high return!') },
      opts: [{ label: T('고위험 — 적 체력 +40%, 코인 ×2', 'High risk — enemies +40% HP, coins ×2'), fx: { ehp: 0.4, coinMul: 1 } },
             { label: T('신중하게 — 스킬 게이지 +20', 'Careful — +20 skill gauge'), fx: { gauge: 20 } }],
      secret: { stage: 8, say: T('타비: 무너지는 벽의 틈, 네가 먼저 봤지? / 코코: 계산은 네가 했잖아. 반반이야!', 'Tabi: You saw the gap in the falling wall first, didn’t you? / Coco: You did the math. Fifty-fifty!') } },
    'coco+nyang': { title: T('누가 먼저 가나', 'Who goes first'), icon: 'bolt',
      a: { who: 'nyang', say: T('내가 먼저 갈래!', 'Me first!') },
      b: { who: 'coco', say: T('무슨 소리! 내가 더 빨라!', 'No way! I’m faster!') },
      opts: [{ label: T('달리기 시합 — 이동 +20%, 연사 +20%', 'Race — move +20%, fire rate +20%'), fx: { speed: 0.2, fire: 0.2 } },
             { label: T('하이파이브 — 다음 퍼즐 콤보 시간 +2초', 'High five — +2 s combo window next puzzle'), fx: { comboWin: 2 } }],
      secret: { stage: 6, say: T('코코: 확률 미로에서도 우리 둘이 동시에 도착했네. / 냥이: 무승부! 다음 판 또 하자!', 'Coco: Even in the probability maze we arrived at the same time. / Nyang: A tie! Rematch next round!') } },
    'meong+tabi': { title: T('꼼꼼한 준비', 'Careful prep'), icon: 'shield',
      a: { who: 'meong', say: T('다들 다친 데 없지? 하나씩 챙기자.', 'Everyone okay? Let’s check one by one.') },
      b: { who: 'tabi', say: T('좋아. 패턴은 내가 정리해 둘게.', 'Good. I’ll sort out the patterns.') },
      opts: [{ label: T('방어 준비 — 시작 보호막, 체력 +1', 'Defence — start shielded, +1 HP'), fx: { shieldStart: 1, heal: 1 } },
             { label: T('분석 — 다음 퍼즐 이동 +2', 'Analyse — +2 moves next puzzle'), fx: { moves: 2 } }],
      secret: { stage: 7, say: T('타비: 복제체가 아무리 많아도, 진짜 멍이는 알아볼 수 있어. / 멍이: …그거 칭찬이지?', 'Tabi: However many clones there are, I can tell the real Meong. / Meong: …that was a compliment, right?') } }
  };
  function pairKey(a, b) { return [a, b].sort().join('+'); }

  /* stage 2 — the two-path choice (superposition garden) */
  var BRANCH = {
    title: T('정원이 두 갈래로 겹쳐 있어요', 'The garden splits into two paths'),
    opts: [{ label: T('꽃길 — 다음 퍼즐 이동 +2', 'Flower path — +2 moves next puzzle'), fx: { moves: 2 } },
           { label: T('별빛길 — 중첩 블록 두 배, 코인 +30%', 'Starlit path — double superposition blocks, coins +30%'), fx: { supBoost: 1, coinMul: 0.3 } }]
  };

  /* stage 6 (and chance later) — probability cards: the result is fixed only when the card is turned */
  var CARDS = [
    { id: 'heal', fx: { heal: 1 }, label: T('회복 +1', 'Heal +1') },
    { id: 'gauge', fx: { gauge: 40 }, label: T('스킬 게이지 +40', 'Gauge +40') },
    { id: 'energy', fx: { allEnergy: 8 }, label: T('모든 색 에너지 +8', '+8 energy, every colour') },
    { id: 'shield', fx: { shieldStart: 1 }, label: T('시작 보호막', 'Start shielded') },
    { id: 'quake', fx: { ehp: 0.25, coinMul: 0.5 }, label: T('양자 요동 — 적 체력 +25%, 코인 +50%', 'Quantum jitter — enemies +25% HP, coins +50%') },
    { id: 'coins', fx: { coins: 40 }, label: T('코인 +40', '+40 coins') },
    { id: 'atk', fx: { atk: 0.25 }, label: T('공격력 +25%', 'Attack +25%') }
  ];

  var ACHIEVEMENTS = [
    { id: 'FIRST', name: T('첫 구조', 'First rescue'), desc: T('스테이지 1 클리어', 'Clear stage 1') },
    { id: 'LAB8', name: T('오리진 랩 귀환', 'Back to the Origin Lab'), desc: T('QROOM 연구원 8명 모두 구조', 'Rescue all 8 QROOM researchers') },
    { id: 'CORES', name: T('양자 코어 수집가', 'Core collector'), desc: T('숨겨진 양자 코어 10개', 'Find all 10 hidden quantum cores') },
    { id: 'COMBO10', name: T('콤보 x10', 'Combo ×10'), desc: T('한 퍼즐에서 10콤보', '10 combo in one puzzle') },
    { id: 'COMBO20', name: T('콤보 x20', 'Combo ×20'), desc: T('한 퍼즐에서 20콤보', '20 combo in one puzzle') },
    { id: 'CHAIN12', name: T('긴 사슬', 'Long chain'), desc: T('한 번에 12칸 연결', 'Link 12 blocks at once') },
    { id: 'PAIRS', name: T('케미 마스터', 'Chemistry master'), desc: T('여섯 조합의 상황 이벤트 모두 보기', 'See events for all six pairs') },
    { id: 'SECRETS', name: T('히든 대사', 'Secret lines'), desc: T('케미 기록 6개 모두 해금', 'Unlock all six chemistry notes') },
    { id: 'NOHIT', name: T('완벽한 회피', 'Untouchable'), desc: T('보스를 피격 없이 정화', 'Beat a boss without a hit') },
    { id: 'STARS30', name: T('별 30개', '30 stars'), desc: T('한 난이도에서 별 30개', '30 stars on one difficulty') },
    { id: 'RUSH', name: T('양자폭주 정복', 'Rush conqueror'), desc: T('양자폭주로 스테이지 10 클리어', 'Clear stage 10 on Quantum Rush') },
    { id: 'CRITTERS', name: T('꼬마 펫 친구들', 'Tiny friends'), desc: T('꼬마 펫 20마리 모두 구조', 'Rescue all 20 critters') }
  ];

  var LEVEL_COST = [null, { coins: 80, shards: 3 }, { coins: 160, shards: 5 }, { coins: 280, shards: 8 }, { coins: 420, shards: 12 }]; // to reach Lv2..Lv5

  root.QP_DATA = {
    CONTENT_VERSION: CONTENT_VERSION, T: T, COLORS: COLORS, HEROES: HEROES, RESEARCHERS: RESEARCHERS, CRITTERS: CRITTERS,
    DIFFS: DIFFS, STAGES: STAGES, MISSIONS: MISSIONS, BRIEF: BRIEF, BOSSES: BOSSES, PAIRS: PAIRS, pairKey: pairKey,
    BRANCH: BRANCH, CARDS: CARDS, ACHIEVEMENTS: ACHIEVEMENTS, LEVEL_COST: LEVEL_COST,
    hero: function (id) { return HEROES.filter(function (h) { return h.id === id; })[0]; },
    researcher: function (id) { return RESEARCHERS.filter(function (r) { return r.id === id; })[0]; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
