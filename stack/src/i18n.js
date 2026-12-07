/* LUCKY STACK — interface strings (ko / en). Game data carries its own [ko, en] text; tx() reads it. */
(function (root) {
  'use strict';
  function T(ko, en) { return [ko, en]; }
  var LANGS = [['ko', '한국어'], ['en', 'English']], LI = { ko: 0, en: 1 }, lang = 'ko';
  var S = {
    title: T('럭키 스택', 'Lucky Stack'), kicker: T('NEVERENDING QROOM 캐주얼 컬렉션', 'A NEVERENDING QROOM casual game'),
    tagline: T('블록을 놓아 줄을 지우고, 부적을 모아 점수를 터뜨리세요.', 'Drop blocks, clear lines, stack charms — and watch the score explode.'),
    play: T('플레이', 'Play'), cont: T('이어하기', 'Continue'), newRun: T('새 게임', 'New run'),
    daily: T('오늘의 도전', 'Daily challenge'), dailyInfo: T('모두 같은 판 · 오늘 최고 {b}', 'Same board for everyone · today’s best {b}'),
    dailyNone: T('모두 같은 판 · 아직 기록 없음', 'Same board for everyone · no score yet'),
    streak: T('🔥 {n}일 연속', '🔥 {n}-day streak'), nextDaily: T('다음 도전까지 {t}', 'Next challenge in {t}'),
    collection: T('도감', 'Collection'), settings: T('설정', 'Settings'), howto: T('플레이 방법', 'How to play'),
    level: T('Lv.{n}', 'Lv.{n}'), xpTo: T('다음 레벨까지 {n} XP', '{n} XP to next level'), maxLevel: T('최고 레벨', 'Max level'),
    nextUnlock: T('다음 레벨에 새 부적', 'New charms at the next level'),
    best: T('최고 {s}', 'Best {s}'), version: T('버전 {v}', 'Version {v}'),
    back: T('돌아가기', 'Back'), close: T('닫기', 'Close'), cancel: T('취소', 'Cancel'), ok: T('확인', 'OK'), next: T('다음', 'Next'), skip: T('건너뛰기', 'Skip'),
    chooseBag: T('가방 고르기', 'Choose a bag'), start: T('시작', 'Start'), locked: T('잠김', 'Locked'),
    unlockBy: T('조건: {a}', 'Unlock: {a}'),
    abandonAsk: T('진행 중인 게임을 그만두고 새로 시작할까요? 지금까지의 기록과 XP는 받습니다.', 'Leave the run in progress and start a new one? You keep its score and XP.'),
    abandon: T('그만두기', 'Leave run'),

    round: T('라운드 {n}', 'Round {n}'), small: T('작은 판', 'Small'), big: T('큰 판', 'Big'), boss: T('보스', 'Boss'),
    pieces: T('조각', 'pieces'), target: T('목표', 'Target'), score: T('점수', 'Score'),
    chips: T('칩', 'Chips'), mult: T('배수', 'Mult'),
    dragHint: T('조각을 끌어다 판에 놓으세요', 'Drag a piece onto the board'),
    turnHint: T('렌치: 조각을 눌러 돌리기', 'Wrench: tap a piece to turn it'),
    combo: T('콤보 ×{n}', 'Combo ×{n}'), lines: T('{n}줄!', '{n} lines!'), oneColor: T('한 색 줄!', 'One colour!'), perfect: T('깨끗한 판!', 'Spotless!'),
    feather: T('깃털이 판을 살렸어요!', 'The feather saved the round!'),
    stuck: T('놓을 곳이 없어요', 'Nowhere to place'), outMoves: T('조각을 다 썼어요', 'Out of pieces'),
    stuckHelp: T('마법을 쓰거나 이번 판을 끝내세요', 'Use a spell, or end the run'), stuckTurn: T('렌치로 조각을 돌려 보세요', 'Try turning a piece with the wrench'),
    giveUp: T('끝내기', 'End run'), bombAim: T('폭탄을 터뜨릴 칸을 누르세요', 'Tap a cell for the bomb'),
    use: T('사용', 'Use'), sell: T('팔기 +{c}🪙', 'Sell +{c}🪙'), sleeping: T('봉인되어 잠듦', 'Sealed (asleep)'),
    moveL: T('◀ 왼쪽으로', '◀ Left'), moveR: T('오른쪽으로 ▶', 'Right ▶'), orderHint: T('부적은 왼쪽부터 차례로 발동해요', 'Charms trigger left to right'),

    pause: T('일시정지', 'Paused'), resume: T('계속하기', 'Resume'), toTitle: T('타이틀로', 'Title screen'),
    roundClear: T('라운드 클리어!', 'Round clear!'), rewardBase: T('라운드 보상', 'Round reward'), rewardMoves: T('남은 조각 ({n})', 'Pieces left ({n})'),
    rewardInterest: T('이자 (코인 5개당 1)', 'Interest (1 per 5 coins)'), rewardPiggy: T('돼지 저금통', 'Piggy bank'), toShop: T('상점으로', 'To the shop'), rewardSum: T('합계', 'Total'),
    shop: T('상점', 'Shop'), shopNext: T('다음: {r} · 목표 {t}', 'Next: {r} · target {t}'), bossNext: T('보스 라운드! 특수 규칙이 붙어요', 'Boss round! A special rule applies'),
    charmsTitle: T('부적', 'Charms'), spellsTitle: T('마법', 'Spells'), yourCharms: T('내 부적 {n}/5', 'Your charms {n}/5'), yourSpells: T('내 마법 {n}/2', 'Your spells {n}/2'),
    reroll: T('새로고침 {c}🪙', 'Reroll {c}🪙'), buy: T('{c}🪙', '{c}🪙'), sold: T('판매됨', 'Sold'), full: T('가득 참', 'Full'),
    nextRound: T('다음 라운드 ▶', 'Next round ▶'), empty: T('빈 칸', 'Empty'), noCoins: T('코인이 모자라요', 'Not enough coins'),
    charmsFull: T('부적은 5개까지예요. 하나를 팔아 자리를 만드세요', 'Five charms at most. Sell one to make room'),
    spellsFull: T('마법은 2개까지예요', 'Two spells at most'),

    over: T('게임 오버', 'Game over'), reached: T('라운드 {n} 도달', 'Reached round {n}'), totalScore: T('총점', 'Total score'),
    newBest: T('최고 기록!', 'New best!'), oneMore: T('한 판 더!', 'One more run!'), xpGain: T('+{n} XP', '+{n} XP'),
    levelUp: T('레벨 업! Lv.{n}', 'Level up! Lv.{n}'), newCharms: T('새 부적이 상점에 나와요', 'New charms join the shop'),
    newAch: T('업적 달성', 'Achievement'), newBag: T('새 가방 열림: {b}', 'New bag: {b}'),
    win: T('럭키 스택!', 'Lucky Stack!'), winSub: T('9라운드를 모두 넘었어요', 'You beat all nine rounds'),
    endless: T('무한 모드로 계속', 'Keep going (endless)'), finish: T('여기서 끝내기', 'Finish here'),
    dailyDone: T('오늘의 도전 완료', 'Daily challenge done'), dailyBest: T('오늘 최고 {s}', 'Today’s best {s}'),
    share: T('결과 복사', 'Copy result'), copied: T('복사했어요', 'Copied'),
    shareText: T('럭키 스택 {d} · 라운드 {r} · {s}점', 'Lucky Stack {d} · round {r} · {s} pts'),

    tabCharms: T('부적', 'Charms'), tabAch: T('업적', 'Achievements'), tabBags: T('가방', 'Bags'), tabRecords: T('기록', 'Records'),
    unlockLv: T('Lv.{n}에 열림', 'Opens at Lv.{n}'), rarity: T('등급', 'Rarity'),
    runs: T('플레이 {n}판', '{n} runs'), wins: T('클리어 {n}번', '{n} wins'), bestRound: T('최고 라운드 {n}', 'Best round {n}'),
    lifeLines: T('지운 줄 {n}', '{n} lines cleared'), lifeBest: T('한 방 최고 {n}', 'Best single clear {n}'), lifeFlush: T('한 색 줄 {n}', '{n} one-colour lines'),
    history: T('최근 기록', 'Recent runs'), noHistory: T('아직 기록이 없어요', 'No runs yet'), dailyTag: T('일일', 'Daily'),

    sound: T('효과음', 'Sound effects'), music: T('음악', 'Music'), volume: T('음량', 'Volume'), vibrate: T('진동', 'Vibration'),
    motion: T('화면 흔들림 줄이기', 'Reduce motion'), language: T('언어', 'Language'), on: T('켬', 'On'), off: T('끔', 'Off'), auto: T('자동', 'Auto'),
    resetData: T('모든 기록 지우기', 'Erase all progress'), resetAsk: T('레벨, 기록, 진행 중인 게임이 모두 지워집니다. 되돌릴 수 없어요.', 'Levels, records and the run in progress will be erased. This cannot be undone.'),
    erase: T('지우기', 'Erase'), saveWarn: T('이 브라우저는 저장을 막고 있어요. 창을 닫으면 기록이 사라집니다.', 'This browser blocks saving. Progress is lost when the page closes.'),

    how1T: T('끌어서 놓기', 'Drag and drop'), how1B: T('아래 조각 3개를 판에 놓으세요. 가로나 세로 한 줄을 꽉 채우면 지워지며 점수가 납니다. 조각은 돌릴 수 없어요.', 'Drop the three pieces onto the board. Fill a whole row or column to clear it and score. Pieces don’t turn.'),
    how2T: T('칩 × 배수', 'Chips × Mult'), how2B: T('지운 칸마다 칩 10. 한 번에 여러 줄(1·3·6·10), 연속 콤보, 한 색 줄(×2), 판 비우기(×3)가 배수를 키웁니다.', 'Each cleared cell is 10 chips. Several lines at once (1·3·6·10), combos, one-colour lines (×2) and emptying the board (×3) raise the multiplier.'),
    how3T: T('목표와 조각 수', 'Target and pieces'), how3B: T('라운드마다 정해진 조각 안에 목표 점수를 넘기세요. 놓을 곳이 없거나 조각이 떨어지면 끝. 3라운드마다 보스 규칙이 붙어요.', 'Beat the target within the round’s pieces. No room left, or no pieces left, ends the run. Every third round a boss rule applies.'),
    how4T: T('부적과 상점', 'Charms and the shop'), how4B: T('라운드를 넘기면 코인을 받아 상점에서 부적(최대 5)과 마법(최대 2)을 사요. 부적끼리의 조합이 점수를 폭발시킵니다. 9라운드를 넘기면 승리!', 'Clear a round for coins and buy charms (up to 5) and spells (up to 2). Charm combos make scores explode. Beat round 9 to win!'),
    how5T: T('매일, 한 판 더', 'Every day, one more run'), how5B: T('판이 끝날 때마다 XP로 레벨이 올라 새 부적이 열립니다. 오늘의 도전은 모두에게 같은 판이에요.', 'Every run earns XP; levels open new charms. The daily challenge is the same board for everyone.'),

    rotate: T('세로로 돌려 주세요', 'Please turn your phone upright'),
    rarity1: T('흔함', 'Common'), rarity2: T('귀함', 'Uncommon'), rarity3: T('전설', 'Rare')
  };
  function t(key, vars) {
    var e = S[key], s = e ? (e[LI[lang]] || e[0]) : key;
    if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }
  function tx(pair, vars) { var s = Array.isArray(pair) ? (pair[LI[lang]] || pair[0]) : String(pair); if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k]); return s; }
  function detect() { var n = (root.navigator && (root.navigator.language || '')) || ''; return /^ko/i.test(n) ? 'ko' : 'en'; }
  root.LS_I18N = { t: t, tx: tx, S: S, LANGS: LANGS, set: function (l) { lang = LI[l] !== undefined ? l : 'ko'; if (root.document) root.document.documentElement.lang = lang; }, get: function () { return lang; }, detect: detect };
})(typeof globalThis !== 'undefined' ? globalThis : this);
