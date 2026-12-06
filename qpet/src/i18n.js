/* QUANTUM PET RESCUE — interface strings (ko / en). Story and content text lives in data.js. */
(function (root) {
  'use strict';
  function T(ko, en) { return [ko, en]; }
  var LANGS = [['ko', '한국어'], ['en', 'English']];
  var S = {
    title: T('양자 펫 레스큐', 'Quantum Pet Rescue'),
    collection: T('NEVERENDING QROOM 캐주얼 컬렉션', 'A NEVERENDING QROOM casual game'),
    tagline: T('양자 세계에 갇힌 친구들을 퍼즐과 슈팅으로 구출하세요!', 'Rescue friends trapped in the quantum world with puzzles and blasters!'),
    start: T('구조 시작', 'Start the rescue'), cont: T('이어하기', 'Continue'),
    codex: T('도감', 'Codex'), achievements: T('업적', 'Achievements'), settings: T('설정', 'Settings'), howto: T('플레이 방법', 'How to play'),
    back: T('돌아가기', 'Back'), close: T('닫기', 'Close'), next: T('다음', 'Next'), skip: T('건너뛰기', 'Skip'), ok: T('알겠어!', 'Got it!'),
    cancel: T('취소', 'Cancel'), yes: T('네', 'Yes'), no: T('아니요', 'No'),
    pause: T('일시정지', 'Pause'), resume: T('계속하기', 'Resume'), quitStage: T('지도로 나가기', 'Leave to the map'),
    quitConfirm: T('지금 나가면 이번 스테이지 진행은 사라져요. 나갈까요?', 'Leaving now loses this stage’s progress. Leave?'),
    coins: T('코인', 'Coins'), shards: T('조각', 'Shards'), level: T('Lv.{n}', 'Lv.{n}'), levelUp: T('레벨 업', 'Level up'), levelMax: T('최대 레벨', 'Max level'),
    needs: T('{c} 코인 · 조각 {s}', '{c} coins · {s} shards'), levelDone: T('{name} Lv.{n}! 공격력이 올랐어요', '{name} Lv.{n}! Attack is up'),
    levelNote: T('레벨마다 공격력 +6% · Lv.3에서 최대 체력 +1', '+6% attack per level · +1 max HP at Lv.3'),

    mapTitle: T('양자 세계 지도', 'Quantum World Map'), diff: T('난이도', 'Difficulty'),
    diffLocked4: T('스테이지 10을 클리어하면 열려요', 'Opens after stage 10'), diffLocked5: T('혼돈으로 스테이지 10을 클리어하면 열려요', 'Opens after stage 10 on Chaos'),
    stage: T('스테이지 {n}', 'Stage {n}'), locked: T('이전 스테이지를 클리어하면 열려요', 'Clear the previous stage to open'),
    minutes: T('약 {n}분', '~{n} min'), rounds: T('{n}라운드', '{n} rounds'), rescueTarget: T('구조 대상', 'To rescue'), unknown: T('???', '???'),
    critterOnly: T('꼬마 펫들', 'Tiny pets'),
    team: T('팀 편성', 'Team'), leader: T('리더 (조종)', 'Leader (you play)'), partner: T('파트너 (지원)', 'Partner (support)'), go: T('출동!', 'Go!'),
    mission: T('미션', 'Mission'), starsRule: T('★ 클리어 · ★ 미션 · ★ 재도전 없이 체력 절반 이상', '★ clear · ★ mission · ★ no retry and half health left'),
    pairPreview: T('이 조합의 상황 이벤트', 'This pair’s event'), qubiRadio: T('큐비의 무전', 'Qubi on the radio'),
    samePet: T('리더와 파트너는 서로 달라야 해요', 'Leader and partner must be different'),
    coreHere: T('숨겨진 양자 코어가 있어요', 'A hidden quantum core is here'), coreGotAlready: T('양자 코어 획득함', 'Core found'),

    round: T('라운드 {r}/{n}', 'Round {r}/{n}'), moves: T('이동', 'Moves'), energy: T('에너지', 'Energy'), goal: T('목표 {n}', 'Goal {n}'),
    combo: T('콤보', 'Combo'), comboX: T('콤보 x{n}!', 'Combo ×{n}!'), hint: T('힌트', 'Hint'),
    obsMade: T('관측 블록 생성!', 'Observation block made!'), entChain: T('얽힘 연쇄!', 'Entangled chain!'), coreGot: T('양자 코어 발견!', 'Quantum core found!'),
    shuffled: T('이을 수 있는 블록이 없어 다시 섞었어요', 'No links left — shuffled'),
    puzzleDone: T('퍼즐 완료!', 'Puzzle done!'), goalMet: T('목표 달성 — 시작 게이지 +30', 'Goal reached — start with +30 gauge'),
    goalMiss: T('목표엔 못 미쳤지만 그래도 출동!', 'Short of the goal, but let’s go anyway!'),
    comboBuff: T('최대 콤보 {n} → 공격력 +{p}%', 'Best combo {n} → attack +{p}%'), comboNone: T('최대 콤보 {n} (5 이상이면 공격력 보너스)', 'Best combo {n} (5+ gives an attack bonus)'),
    toBattle: T('전투 준비!', 'To battle!'),
    dragHelp: T('같은 발바닥을 3개 이상 이어 그리세요 · 대각선도 OK', 'Draw through 3+ matching paws · diagonals count'),
    chainLen: T('{n}개', '{n}'),

    wave: T('웨이브 {n}/{m}', 'Wave {n}/{m}'), charge: T('차지샷', 'Charge'), spread: T('범위샷', 'Spread'), shield: T('보호막', 'Shield'), gauge: T('게이지', 'Gauge'),
    battleHelp: T('드래그로 이동 · 공격은 자동 · 같은 색 에너지가 있으면 강한 속성탄!', 'Drag to move · firing is automatic · matching energy makes stronger shots!'),
    bossIncoming: T('경고! {name} 출현', 'Warning! {name} approaches'), phase: T('패턴 변화!', 'New pattern!'),
    observe: T('관측 성공! 허상이 사라졌다', 'Observed! The illusion vanished'), ghostHint: T('반투명한 쪽은 허상 — 차지샷으로 관측하세요', 'The faint one is an illusion — observe it with Charge'),
    swap: T('중첩 이동!', 'Superposition swap!'),
    clearBattle: T('정화 완료!', 'Purified!'), down: T('쓰러졌어요…', 'Knocked out…'),
    retryTitle: T('조금만 더!', 'Almost!'), retryBody: T('체력을 모두 회복하고 이 전투를 다시 해요. 퍼즐 에너지는 그대로예요. (★3 조건은 사라져요)', 'Heal fully and replay this battle with the same puzzle energy. (No ★3 this time.)'),
    retry: T('다시 도전', 'Try again'), giveUp: T('지도로', 'To the map'),
    shieldBlock: T('막았다!', 'Blocked!'), noGauge: T('게이지가 부족해요', 'Not enough gauge'),

    eventTitle: T('상황 이벤트', 'Situation event'), cardsTitle: T('확률 카드 — 한 장을 골라 관측하세요', 'Probability cards — pick one to observe'),
    cardsNote: T('뒤집는 순간 결과가 정해져요', 'The result is decided the moment you flip it'),
    branchNote: T('중첩 정원 — 두 길 중 하나를 고르면 다른 하나는 사라져요', 'Superposition Garden — choose one path and the other fades'),
    applied: T('{label}', '{label}'), nextPuzzle: T('(다음 퍼즐에 적용)', '(applies to the next puzzle)'),

    stageClear: T('스테이지 클리어!', 'Stage clear!'), rescued: T('{name} 구조!', '{name} rescued!'),
    newCritters: T('꼬마 펫 구조', 'Tiny pets rescued'), coreNew: T('양자 코어 획득', 'Quantum core found'),
    secretTitle: T('히든 대사 해금! (+50 코인)', 'Secret line unlocked! (+50 coins)'), reward: T('보상', 'Rewards'),
    nextStage: T('다음 스테이지', 'Next stage'), again: T('다시 하기', 'Play again'), toMap: T('지도로', 'To the map'),
    starClear: T('클리어', 'Clear'), starMission: T('미션', 'Mission'), starClean: T('재도전 없이 · 체력 절반', 'No retry · half HP'),
    newBest: T('최고 기록!', 'New best!'), achievementGet: T('업적 달성: {name}', 'Achievement: {name}'), unlockDiff: T('새 난이도 해금: {name}', 'New difficulty: {name}'),
    hpLeft: T('남은 체력 {n}/{m}', 'HP left {n}/{m}'),

    endingTitle: T('오리진 랩 귀환', 'Back to the Origin Lab'),
    endingBody: T('슈뢰딩거 게이트가 닫히자 열 갈래로 쪼개졌던 연구소가 하나로 겹쳐졌어요. 루미, 토리, 오르비, 제로, 넥시, 크로노, 노바, 그리고 큐비까지 — 모두 오리진 랩으로 돌아왔어요. 양자 큐브는 이제 조용히 빛나요. 언젠가 또 깨어나겠지만, 괜찮아요. 우리 펫 구조대가 있으니까.', 'When the Schrödinger Gate closed, the lab that had split ten ways folded back into one. Lumi, Tori, Orbi, Zero, Nexi, Chrono, Nova — and Qubi — are all back in the Origin Lab. The quantum cube glows quietly now. It may wake again someday, and that’s fine. The pet rescue team is here.'),
    endingTag: T('10개의 방. 끝없는 가능성. 출구는 언제나 존재한다.', 'Ten rooms. Infinite ways. The exit always exists.'),
    endingNext: T('난이도 혼돈이 열렸어요. 별과 양자 코어를 모아 보세요!', 'Chaos difficulty is open. Go collect stars and quantum cores!'),

    tabHeroes: T('펫', 'Pets'), tabResearchers: T('QROOM 연구원', 'QROOM researchers'), tabCritters: T('꼬마 펫', 'Tiny pets'), tabCores: T('양자 코어', 'Quantum cores'), tabChem: T('케미 기록', 'Chemistry'),
    perk: T('도움', 'Helps with'), notYet: T('아직 구조하지 못했어요', 'Not rescued yet'), heroRecords: T('리더 클리어 기록', 'Leader clears'),
    pairSeen: T('이벤트를 봤어요', 'Event seen'), pairUnseen: T('아직 못 본 조합', 'Not seen yet'),
    secretLocked: T('히든: 이 조합으로 스테이지 {n} 클리어', 'Secret: clear stage {n} with this pair'),
    coreOf: T('스테이지 {n}', 'Stage {n}'), coresNote: T('각 스테이지 퍼즐 판 어딘가에 숨어 있어요. 옆에서 사슬을 지우면 얻어요.', 'One hides in a puzzle board of every stage. Clear a chain next to it.'),
    critterFrom: T('스테이지 {n} · {how}', 'Stage {n} · {how}'), byClear: T('클리어', 'clear'), byMission: T('미션', 'mission'),
    collected: T('{n}/{m}', '{n}/{m}'),

    language: T('언어', 'Language'), music: T('음악', 'Music'), sfx: T('효과음', 'Sound effects'), volume: T('음량', 'Volume'), vibrate: T('진동', 'Vibration'),
    reduceMotion: T('움직임 줄이기', 'Reduce motion'), textSize: T('글자 크기', 'Text size'), on: T('켜기', 'On'), off: T('끄기', 'Off'), auto: T('기기 설정', 'Device'),
    resetSave: T('기록 지우기', 'Erase progress'), resetConfirm: T('모든 별, 구조 기록, 코인이 지워져요. 정말 지울까요?', 'All stars, rescues and coins will be erased. Really erase?'),
    resetDone: T('기록을 지웠어요', 'Progress erased'), version: T('버전 {v}', 'Version {v}'),
    credits: T('양자 펫 레스큐 · NEVERENDING QROOM 캐주얼 컬렉션. 그림은 모두 코드로 그렸고, 소리는 WebAudio로 합성했어요.', 'Quantum Pet Rescue · NEVERENDING QROOM casual collection. Every picture is drawn in code; every sound is synthesised with WebAudio.'),
    keysHelp: T('키보드: 퍼즐은 마우스/터치 · 전투 이동 방향키/WASD · 스킬 1 2 3 · 일시정지 Esc', 'Keyboard: puzzles by mouse/touch · battle move arrows/WASD · skills 1 2 3 · pause Esc'),
    storageWarn: T('이 브라우저에서는 저장이 막혀 있어 기록이 남지 않아요', 'Saving is blocked in this browser, so progress won’t be kept'),
    restored: T('저장 파일이 손상되어 백업에서 복구했어요', 'The save was damaged and was restored from a backup'),
    offlineReady: T('오프라인에서도 플레이할 수 있어요', 'Ready to play offline'), updateReady: T('새 버전이 준비됐어요. 다시 열면 적용돼요', 'An update is ready — reopen to apply'),

    introTitle: T('그날, 오리진 랩에서', 'That day, in the Origin Lab'),
    intro1: T('NEVERENDING QROOM의 오리진 랩. 연구원들이 퇴근한 밤, 마스코트 펫 넷이 큐비의 실험실에 몰래 들어갔어요.', 'The Origin Lab of NEVERENDING QROOM. One night after the researchers left, four mascot pets sneaked into Qubi’s lab.'),
    intro2: T('“이거 눌러 봐도 돼?” 장난꾸러기 앞발이 ‘양자 큐브’를 톡 건드린 순간 — 세계가 겹치고, 쪼개지기 시작했어요.', '“Can I press this?” A curious paw tapped the quantum cube — and the world began to overlap and split.'),
    intro3: T('연구소는 열 갈래 양자 세계가 되었고, 연구원들은 큐브 안에 갇혔어요. 무전기에서 큐비 목소리가 들려요. “얘들아, 우리를 구해 줘!”', 'The lab became ten quantum worlds and the researchers were sealed in cubes. Qubi’s voice crackles on the radio: “Pets, please rescue us!”'),

    how1T: T('① 퍼즐: 이어서 모으기', '① Puzzle: link and collect'), how1B: T('같은 색 발바닥을 3개 이상 손가락으로 이어 그리면 터지면서 에너지가 모여요. 빨리 이어 가면 콤보!', 'Drag through 3+ paws of one colour to pop them and collect energy. Keep linking quickly for combos!'),
    how2T: T('② 전투: 피하고 정화하기', '② Battle: dodge and purify'), how2B: T('드래그로 움직이면 공격은 자동이에요. 모은 에너지와 같은 색 적에게는 강한 속성탄! 게이지로 스킬을 써요.', 'Drag to move — firing is automatic. Matching energy powers stronger shots. Spend gauge on skills.'),
    how3T: T('③ 양자 블록', '③ Quantum blocks'),
    supName: T('중첩', 'Superposition'), supDesc: T('두 색을 동시에 가진 블록. 어느 색 사슬에도 이어져요.', 'Two colours at once. Joins a chain of either colour.'),
    obsName: T('관측', 'Observation'), obsDesc: T('넣는 순간 색이 정해지고 그 사슬 에너지 ×2. 6개 이상 이으면 생겨요.', 'Its colour is decided when you link it; that chain gives ×2. Made by chains of 6+.'),
    entName: T('얽힘', 'Entanglement'), entDesc: T('고리 표시가 같은 두 블록은 짝. 하나를 지우면 멀리 있는 짝과 그 옆 같은 색까지 함께!', 'Two blocks with the same ring are twins. Clear one and the far twin pops with its same-colour neighbours!'),
    coreName: T('양자 코어', 'Quantum core'), coreDesc: T('이을 수 없어요. 바로 옆에서 사슬을 지우면 얻어요.', 'Can’t be linked. Clear a chain right next to it.')
  };
  var lang = 'ko';
  function detect() { try { var l = (root.navigator.language || 'ko').toLowerCase(); return l.indexOf('ko') === 0 ? 'ko' : 'en'; } catch (e) { return 'ko'; } }
  function idx() { return lang === 'en' ? 1 : 0; }
  function fill(s, v) { return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : s; }
  function t(key, v) { var e = S[key]; if (!e) return key; return fill(e[idx()] || e[0], v); }
  function tx(arr, v) { if (!arr) return ''; return fill(arr[idx()] || arr[0], v); }
  root.QP_I18N = {
    LANGS: LANGS, t: t, tx: tx, fill: fill, idx: idx, detect: detect,
    get lang() { return lang; },
    set: function (l) { lang = l === 'en' ? 'en' : 'ko'; try { root.document.documentElement.lang = lang; } catch (e) { } }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
