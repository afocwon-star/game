/* CHRONO'S BUTTERFLY DECK — interface strings (ko / en / ja / zh) and the card-text generator.
 * Card text is built from a card's effects, so the words can never drift from what the card does (spec B4.2). */
(function (root) {
  'use strict';
  function T(ko, en, ja, zh) { return [ko, en, ja, zh]; }
  var LANGS = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh', '简体中文']];
  var LI = { ko: 0, en: 1, ja: 2, zh: 3 }, lang = 'ko';

  var S = {
    title: T('크로노의 나비효과 카드전', 'Chrono’s Butterfly Deck', 'クロノのバタフライ・デッキ', '克罗诺的蝴蝶效应卡牌战'),
    titleSub: T('지금 낸 카드가 2~3턴 뒤에 터진다', 'The card you play now lands two or three turns later', '今出したカードが2〜3ターン後に炸裂する', '现在打出的牌，会在两三回合后爆发'),
    newRun: T('새로운 런', 'New run', '新しいラン', '新的一局'), cont: T('이어하기', 'Continue', '続きから', '继续'),
    tutorial: T('튜토리얼', 'Tutorial', 'チュートリアル', '教程'), codex: T('도감', 'Codex', '図鑑', '图鉴'),
    achievements: T('업적', 'Achievements', '実績', '成就'), settings: T('설정', 'Settings', '設定', '设置'), guide: T('플레이 방법', 'How to play', '遊び方', '玩法'),
    records: T('기록', 'Records', '記録', '记录'),
    back: T('돌아가기', 'Back', '戻る', '返回'), close: T('닫기', 'Close', '閉じる', '关闭'), cancel: T('취소', 'Cancel', 'キャンセル', '取消'), ok: T('확인', 'OK', 'OK', '确定'),
    skip: T('건너뛰기', 'Skip', 'スキップ', '跳过'), next: T('다음', 'Next', '次へ', '下一步'), toTitle: T('타이틀로', 'Title screen', 'タイトルへ', '返回标题'),
    edition: T('판', 'Edition', '版', '版本'), edFull: T('정식판 (웹)', 'Full game (web)', '製品版 (Web)', '正式版（网页）'), edDemo: T('무료 체험판', 'Free trial', '無料体験版', '免费试玩版'),
    playTime: T('플레이 {t}', 'Played {t}', 'プレイ {t}', '游玩 {t}'),
    runInfo: T('{a}막 · 체력 {hp}/{max} · 골드 {g}', 'Act {a} · HP {hp}/{max} · {g} gold', '第{a}幕 · HP {hp}/{max} · {g}G', '第{a}幕 · 生命 {hp}/{max} · 金币 {g}'),
    abandon: T('이 런 포기', 'Abandon this run', 'このランを放棄', '放弃这一局'), abandonAsk: T('진행 중인 런을 포기할까요? 기억 조각은 받습니다.', 'Abandon the run in progress? You still keep its memory fragments.', '進行中のランを放棄しますか？記憶のかけらは受け取れます。', '放弃进行中的这一局？记忆碎片仍会保留。'),
    battleResume: T('전투 중이었습니다. 마지막 노드부터 시작합니다.', 'You were mid-battle. Starting again from the last node.', '戦闘中でした。最後のノードから始めます。', '你正在战斗中。将从上一个节点重新开始。'),
    tutorialAsk: T('처음이시네요. 3전투짜리 튜토리얼부터 해 볼까요?', 'First time here? Try the three-battle tutorial first?', '初めてですね。3戦のチュートリアルから始めますか？', '第一次来吗？先试试3场战斗的教程吧？'),
    tutorialYes: T('튜토리얼부터', 'Tutorial first', 'チュートリアルから', '先玩教程'), tutorialNo: T('바로 시작', 'Start right away', 'すぐ始める', '直接开始'),

    // run setup
    setupTitle: T('런 준비', 'Prepare a run', 'ランの準備', '准备一局'), difficulty: T('난이도', 'Difficulty', '難易度', '难度'),
    standard: T('표준', 'Standard', '標準', '标准'), challenge: T('도전', 'Challenge', '挑戦', '挑战'), extreme: T('극한', 'Extreme', '極限', '极限'), flawless: T('무결점', 'Flawless', '無欠点', '无瑕'),
    d_standard: T('기본 규칙', 'The basic rules', '基本ルール', '基本规则'),
    d_challenge: T('적 체력 +20%, 정예 더 많이 · 점수 ×1.3', 'Enemy HP +20%, more elites · score ×1.3', '敵HP+20%、精鋭が増える・スコア×1.3', '敌人生命+20%，更多精英 · 分数×1.3'),
    d_extreme: T('적 체력 +35%, 시작 덱에 저주 1장 · 점수 ×1.6', 'Enemy HP +35%, a curse in your starting deck · score ×1.6', '敵HP+35%、初期デッキに呪い1枚・スコア×1.6', '敌人生命+35%，初始牌组有1张诅咒 · 分数×1.6'),
    d_flawless: T('극한 + 되감기 0회, 재도전 없음, 적 의도 1턴만 · 점수 ×2', 'Extreme + no Rewind, no retry, intents 1 turn ahead · score ×2', '極限＋巻き戻し0回、再挑戦なし、敵の意図は1ターン先のみ・スコア×2', '极限＋无回溯、无重试、只能看1回合意图 · 分数×2'),
    diffLocked: T('{d} 클리어 후 열립니다', 'Opens after clearing {d}', '{d}クリア後に解放', '通关{d}后开启'),
    fullOnly: T('본편에서 열립니다', 'Opens in the full game', '製品版で解放されます', '正式版中开启'),
    deck: T('시작 덱', 'Starting deck', '初期デッキ', '初始牌组'),
    deck_standard: T('기본', 'Basic', '基本', '基本'), deck_stopper: T('정지자', 'The Stopper', '停止者', '停止者'), deck_regressor: T('역행자', 'The Regressor', '逆行者', '逆行者'),
    dk_standard: T('타격 5 · 수비 4 · 복선 1', 'Strike 5 · Defend 4 · Foreshadow 1', '打撃5・防御4・伏線1', '打击5 · 防御4 · 伏笔1'),
    dk_stopper: T('예약을 오래 붙잡는 방어형. ANCHOR와 궁합', 'Holds schedules for long; defensive. Works with ANCHOR', '予約を長く保つ守備型。ANCHORと好相性', '长时间保留预约的防守型，与ANCHOR相性好'),
    dk_regressor: T('되감기·회수 중심. 어려움', 'Built around rewinding and recalling. Hard', '巻き戻し・回収中心。難しい', '以回溯与回收为核心。较难'),
    mode: T('모드', 'Mode', 'モード', '模式'), modeNormal: T('일반 런', 'Normal run', '通常ラン', '普通一局'), modeEndless: T('무한 모드', 'Endless', '無限モード', '无尽模式'), modeDaily: T('일일 시드', 'Daily seed', 'デイリーシード', '每日种子'),
    modeEndlessD: T('3막을 넘으면 다시 1막으로. 회차마다 적 체력 +12%, 정예 +1', 'After act 3, back to act 1. Each loop: enemy HP +12%, one more elite', '第3幕の後は第1幕へ。周回ごとに敵HP+12%、精鋭+1', '第3幕后回到第1幕。每轮敌人生命+12%，精英+1'),
    modeDailyD: T('오늘 날짜로 정해진 1막. 기록은 이 기기에만', 'Today’s fixed act 1. Records stay on this device', '今日の日付で決まる第1幕。記録はこの端末だけ', '由今天日期决定的第1幕。记录只保存在本机'),
    endlessLocked: T('3막을 클리어하면 열립니다', 'Opens after you clear act 3', '第3幕クリアで解放', '通关第3幕后开启'),
    seed: T('시드', 'Seed', 'シード', '种子'), seedRandom: T('무작위', 'Random', 'ランダム', '随机'),
    startRun: T('출발', 'Set off', '出発', '出发'), dailyBest: T('오늘 최고 {s}', 'Today’s best {s}', '今日の最高 {s}', '今日最佳 {s}'),

    // map
    actN: T('{a}막', 'Act {a}', '第{a}幕', '第{a}幕'), act1: T('과거', 'The Past', '過去', '过去'), act2: T('현재', 'The Present', '現在', '现在'), act3: T('미래', 'The Future', '未来', '未来'),
    loopN: T('{n}회차', 'Loop {n}', '{n}周目', '第{n}轮'),
    chooseDoor: T('문을 고르세요', 'Choose a door', '扉を選んでください', '选择一扇门'),
    k_fight: T('전투', 'Battle', '戦闘', '战斗'), k_elite: T('정예', 'Elite', '精鋭', '精英'), k_event: T('사건', 'Event', 'イベント', '事件'), k_shop: T('상점', 'Shop', 'ショップ', '商店'),
    k_rest: T('휴식', 'Rest', '休息', '休息'), k_boss: T('보스', 'Boss', 'ボス', '首领'), k_final: T('끝의 크로노', 'The Last Chrono', '終わりのクロノ', '终末克罗诺'),
    kd_fight: T('카드 3택1 · 골드', 'Pick 1 of 3 cards · gold', 'カード3択1・ゴールド', '3选1卡牌 · 金币'), kd_elite: T('강한 적 · 유물', 'A strong foe · a relic', '強敵・遺物', '强敌 · 遗物'), kd_event: T('선택이 있는 장면', 'A scene with a choice', '選択のある場面', '有抉择的场景'),
    kd_shop: T('카드 1장 구매 · 카드 제거', 'Buy a card · remove a card', 'カード1枚購入・カード削除', '购买1张牌 · 移除牌'), kd_rest: T('체력 회복 또는 강화', 'Heal or upgrade', '回復または強化', '回复或升级'),
    kd_boss: T('막의 끝 · 최대 체력 +5 · 유물', 'End of the act · Max HP +5 · a relic', '幕の終わり・最大HP+5・遺物', '一幕的终点 · 最大生命+5 · 遗物'), kd_final: T('마지막 전투', 'The last battle', '最後の戦い', '最终战斗'),
    deckBtn: T('덱 {n}', 'Deck {n}', 'デッキ {n}', '牌组 {n}'), relicsBtn: T('유물 {n}', 'Relics {n}', '遺物 {n}', '遗物 {n}'),
    hp: T('체력', 'HP', 'HP', '生命'), gold: T('골드', 'Gold', 'ゴールド', '金币'),

    // battle
    endTurn: T('턴 종료', 'End turn', 'ターン終了', '结束回合'), rewind: T('되감기 {n}', 'Rewind {n}', '巻き戻し {n}', '回溯 {n}'),
    rewindAsk: T('{t}턴 시작으로 되돌릴까요? 그 사이 낸 카드는 손으로 돌아옵니다.', 'Go back to the start of turn {t}? Cards played since then return to your hand.', '{t}ターン目の開始に戻しますか？その間に使ったカードは手札に戻ります。', '回到第{t}回合开始？期间打出的牌会回到手牌。'),
    rewindNo: T('되감을 턴이 없습니다', 'No earlier turn to rewind to', '巻き戻せるターンがありません', '没有可回溯的回合'),
    turnN: T('{n}턴', 'Turn {n}', '{n}ターン目', '第{n}回合'), energy: T('코스트', 'Energy', 'コスト', '能量'),
    drawPile: T('뽑을 더미 {n}', 'Draw pile {n}', '山札 {n}', '抽牌堆 {n}'), discardPile: T('버림 더미 {n}', 'Discard {n}', '捨て札 {n}', '弃牌堆 {n}'), gonePile: T('소멸 {n}', 'Faded {n}', '消滅 {n}', '消散 {n}'),
    timeline: T('타임라인', 'Timeline', 'タイムライン', '时间线'), tlNow: T('이번 턴', 'This turn', '今ターン', '本回合'),
    tlCap: T('예약 {n}/{m}', 'Schedules {n}/{m}', '予約 {n}/{m}', '预约 {n}/{m}'), tlEmpty: T('걸린 예약 없음', 'Nothing scheduled', '予約なし', '没有预约'),
    tlFired: T('발동함', 'Fired', '発動済み', '已发动'),
    pickTarget: T('대상을 고르세요', 'Choose a target', '対象を選んでください', '选择目标'),
    play: T('사용', 'Play', '使う', '打出'),
    err_energy: T('코스트가 부족합니다', 'Not enough Energy', 'コストが足りません', '能量不足'), err_unplayable: T('사용할 수 없는 카드입니다', 'This card can’t be played', '使えないカードです', '这张牌无法打出'),
    err_nosched: T('이번 턴에는 예약할 수 없습니다', 'You can’t schedule this turn', 'このターンは予約できません', '本回合无法预约'), err_target: T('대상을 고르세요', 'Choose a target', '対象を選んでください', '选择目标'),
    tlOverflow: T('예약이 넘쳐 가장 오래된 예약이 취소됐습니다', 'The timeline overflowed: the oldest schedule was canceled', '予約があふれ、最も古い予約が取り消されました', '预约溢出：最早的预约被取消了'),
    tlFull: T('고정된 예약은 취소할 수 없습니다 — 새 예약이 걸리지 않았습니다', 'Anchored schedules can’t be canceled — the new one didn’t fit', '固定された予約は取り消せません — 新しい予約は入りませんでした', '固定的预约无法取消——新预约没能放入'),
    resonance: T('공명!', 'Resonance!', '共鳴！', '共鸣！'), riftShown: T('미뤄짐', 'Delayed', '遅延', '推迟'),
    phaseN: T('페이즈 {n}', 'Phase {n}', 'フェーズ {n}', '阶段 {n}'), bossRule: T('보스 규칙', 'Boss rule', 'ボスのルール', '首领规则'),
    intentOf: T('{e}의 의도', '{e}’s intent', '{e}の意図', '{e}的意图'), next1: T('다음', 'Next', '次', '下回合'), next2: T('그다음', 'After', 'その次', '再下回合'),
    win: T('승리', 'Victory', '勝利', '胜利'), lose: T('패배', 'Defeat', '敗北', '战败'), revived: T('마지막 1초 — 부활!', 'The last second — revived!', '最後の一秒 — 復活！', '最后一秒——复活！'),
    youFell: T('{t}턴에 쓰러졌습니다', 'You fell on turn {t}', '{t}ターン目に倒れました', '在第{t}回合倒下'),
    causeEnemy: T('원인: {e}의 공격 {v}', 'Cause: {e}’s attack of {v}', '原因：{e}の攻撃 {v}', '原因：{e}的攻击 {v}'), causeCard: T('원인: 「{c}」', 'Cause: “{c}”', '原因：「{c}」', '原因：「{c}」'),
    retryBtn: T('마지막 전투 다시 (런당 1회 · 보상 절반)', 'Retry the last battle (once a run · half rewards)', '最後の戦闘をやり直す（ラン1回・報酬半分）', '重打最后一战（每局1次 · 奖励减半）'),
    retryPractice: T('다시 도전 (연습 모드)', 'Try again (practice mode)', 'もう一度（練習モード）', '再试一次（练习模式）'),
    endRun: T('런 끝내기', 'End the run', 'ランを終える', '结束这一局'),
    deckView: T('덱', 'Deck', 'デッキ', '牌组'),

    // rewards
    rewards: T('보상', 'Rewards', '報酬', '奖励'), takeCard: T('카드 1장을 고르세요', 'Choose a card', 'カードを1枚選んでください', '选择1张牌'), skipCard: T('카드 받지 않기', 'Take no card', 'カードを取らない', '不拿牌'),
    goldGot: T('골드 +{n}', '+{n} gold', 'ゴールド+{n}', '金币+{n}'), maxHpGot: T('최대 체력 +{n}', 'Max HP +{n}', '最大HP+{n}', '最大生命+{n}'), healedN: T('체력 {n} 회복', 'Healed {n}', 'HP {n}回復', '回复{n}生命'),
    relicGot: T('유물: {r}', 'Relic: {r}', '遺物：{r}', '遗物：{r}'), chooseBossRelic: T('보스 유물 1개를 고르세요', 'Choose a boss relic', 'ボス遺物を1つ選んでください', '选择1件首领遗物'),
    halfReward: T('재도전 승리 — 보상 절반, 카드 선택 없음', 'Won on a retry — half rewards, no card pick', '再挑戦で勝利 — 報酬半分、カード選択なし', '重试获胜——奖励减半，不能选牌'),
    cursesAdded: T('저주 {n}장이 덱에 섞였습니다', '{n} curse(s) slipped into your deck', '呪い{n}枚がデッキに混ざりました', '有{n}张诅咒混进了牌组'),
    continueBtn: T('계속', 'Continue', '続ける', '继续'),

    // shop & rest
    shopTitle: T('시간 상점', 'The Time Shop', '時間のショップ', '时间商店'), shopHint: T('카드는 1장만 살 수 있습니다', 'You can buy one card', 'カードは1枚だけ買えます', '只能买1张牌'),
    buy: T('사기 {p}G', 'Buy {p}G', '買う {p}G', '购买 {p}G'), sold: T('구매함', 'Bought', '購入済み', '已购买'), removeCard: T('카드 제거 {p}G', 'Remove a card {p}G', 'カード削除 {p}G', '移除一张牌 {p}G'),
    removed: T('제거함', 'Removed', '削除済み', '已移除'), leave: T('나가기', 'Leave', '出る', '离开'), notEnoughGold: T('골드가 부족합니다', 'Not enough gold', 'ゴールドが足りません', '金币不足'),
    restTitle: T('잠깐 쉬어 가기', 'A short rest', 'ひと休み', '小憩'), restHeal: T('체력 {n} 회복', 'Heal {n}', 'HP {n}回復', '回复{n}生命'), restUp: T('카드 1장 강화', 'Upgrade a card', 'カード1枚を強化', '升级1张牌'),
    restBoth: T('회복과 강화를 둘 다 (시계공의 장갑)', 'Heal and upgrade (Watchmaker’s Gloves)', '回復と強化の両方（時計職人の手袋）', '回复并升级（钟表匠的手套）'),
    chooseUpgrade: T('강화할 카드를 고르세요', 'Choose a card to upgrade', '強化するカードを選んでください', '选择要升级的牌'), chooseRemove: T('제거할 카드를 고르세요', 'Choose a card to remove', '削除するカードを選んでください', '选择要移除的牌'),
    upgraded: T('강화됨', 'Upgraded', '強化済み', '已升级'), before: T('지금', 'Now', '現在', '现在'), after: T('강화 후', 'Upgraded', '強化後', '升级后'),
    transformed: T('「{a}」이(가) 「{b}」(으)로 바뀌었습니다', '“{a}” became “{b}”', '「{a}」が「{b}」に変わりました', '「{a}」变成了「{b}」'),
    needGold: T('골드 {n} 필요', 'Needs {n} gold', 'ゴールド{n}必要', '需要{n}金币'),

    // result
    runClear: T('런 클리어', 'Run cleared', 'ランクリア', '通关'), runOver: T('런 종료', 'Run over', 'ラン終了', '本局结束'), dailyDone: T('오늘의 1막 완료', 'Today’s act 1 done', '今日の第1幕クリア', '今日第1幕完成'),
    score: T('점수', 'Score', 'スコア', '分数'), bestScore: T('최고 {s}', 'Best {s}', '最高 {s}', '最高 {s}'), newBest: T('새 기록!', 'New best!', '新記録！', '新纪录！'),
    reached: T('도달: {a}막 {s}번째 칸', 'Reached: act {a}, step {s}', '到達：第{a}幕 {s}番目', '到达：第{a}幕第{s}格'),
    fragGot: T('기억 조각 +{n} (총 {t})', 'Memory fragments +{n} ({t} in all)', '記憶のかけら+{n}（合計{t}）', '记忆碎片+{n}（共{t}）'), cardUnlocked: T('새 카드가 카드풀에 들어왔습니다: {c}', 'A new card joins the pool: {c}', '新しいカードがカードプールに加わりました：{c}', '新卡牌加入卡池：{c}'),
    statBattles: T('전투 {n}', 'Battles {n}', '戦闘 {n}', '战斗 {n}'), statKills: T('처치 {n}', 'Defeated {n}', '撃破 {n}', '击败 {n}'), statRewinds: T('되감기 {n}', 'Rewinds {n}', '巻き戻し {n}', '回溯 {n}'), statRelics: T('유물 {n}', 'Relics {n}', '遺物 {n}', '遗物 {n}'),
    practiceNote: T('연습 모드: 기록·업적 미반영', 'Practice mode: no records or achievements', '練習モード：記録・実績なし', '练习模式：不计记录与成就'),
    again: T('다시 하기', 'Play again', 'もう一度', '再来一局'), endingTitle: T('엔딩', 'Ending', 'エンディング', '结局'),
    endlessNext: T('{n}회차로', 'On to loop {n}', '{n}周目へ', '进入第{n}轮'), endlessStop: T('여기서 기록하고 끝내기', 'Record and stop here', 'ここで記録して終える', '在此记录并结束'),
    endlessOpened: T('무한 모드가 열렸습니다', 'Endless mode is open', '無限モードが解放されました', '无尽模式已开启'),
    preview2: T('2막: 현재', 'Act 2: The Present', '第2幕：現在', '第2幕：现在'),

    // codex & achievements
    cards: T('카드', 'Cards', 'カード', '卡牌'), relics: T('유물', 'Relics', '遺物', '遗物'), enemies: T('적', 'Enemies', '敵', '敌人'), events: T('사건', 'Events', 'イベント', '事件'),
    codexPct: T('{n}/{m} 발견', '{n}/{m} found', '{n}/{m} 発見', '已发现 {n}/{m}'), unknown: T('???', '???', '???', '???'), lockedCard: T('기억 조각으로 열림', 'Opens with memory fragments', '記憶のかけらで解放', '用记忆碎片开启'),
    fullOnlyShort: T('본편', 'Full game', '製品版', '正式版'), achGot: T('업적: {a}', 'Achievement: {a}', '実績：{a}', '成就：{a}'), pending: T('본편에서 지급', 'Granted in the full game', '製品版で付与', '正式版中发放'),
    totalRuns: T('런 {n}회 · 클리어 {c}회 · 기억 조각 {f}', '{n} runs · {c} clears · {f} memory fragments', 'ラン{n}回・クリア{c}回・記憶のかけら{f}', '{n}局 · 通关{c}次 · 记忆碎片{f}'),
    hpN: T('체력 {n}', 'HP {n}', 'HP {n}', '生命 {n}'), patternN: T('{n}턴 주기', '{n}-turn cycle', '{n}ターン周期', '{n}回合循环'),
    rar_B: T('기본', 'Basic', '基本', '基础'), rar_C: T('일반', 'Common', 'コモン', '普通'), rar_R: T('희귀', 'Rare', 'レア', '稀有'), rar_X: T('보스', 'Boss', 'ボス', '首领'), rar_K: T('저주', 'Curse', '呪い', '诅咒'), rar_S: T('특수', 'Special', '特殊', '特殊'), rar_V: T('사건', 'Event', 'イベント', '事件'),
    ty_ATK: T('공격', 'Attack', '攻撃', '攻击'), ty_SKL: T('기술', 'Skill', 'スキル', '技能'), ty_PWR: T('능력', 'Power', 'パワー', '能力'), ty_CUR: T('저주', 'Curse', '呪い', '诅咒'), ty_SPC: T('특수', 'Special', '特殊', '特殊'),
    k_N: T('일반', 'Normal', '通常', '普通'), k_E: T('정예', 'Elite', '精鋭', '精英'), k_B: T('보스', 'Boss', 'ボス', '首领'), k_F: T('최종 보스', 'Final boss', 'ラスボス', '最终首领'),

    // settings
    language: T('언어', 'Language', '言語', '语言'), textSize: T('글자 크기', 'Text size', '文字サイズ', '文字大小'), motion: T('움직임 줄이기', 'Reduce motion', '動きを減らす', '减少动态效果'),
    sound: T('효과음', 'Sound effects', '効果音', '音效'), music: T('음악', 'Music', '音楽', '音乐'), volume: T('음량', 'Volume', '音量', '音量'),
    practice: T('연습 모드', 'Practice mode', '練習モード', '练习模式'), practiceD: T('전투를 몇 번이든 다시. 기록·업적은 남지 않습니다', 'Retry any battle as often as you like. No records or achievements', '何度でも戦闘をやり直せる。記録・実績は残りません', '战斗可无限重来。不计记录与成就'),
    autoEnd: T('할 일이 없으면 턴 종료 버튼 강조', 'Highlight End turn when nothing is playable', '使えるカードがなければターン終了を強調', '无牌可出时突出显示结束回合'),
    data: T('데이터', 'Data', 'データ', '数据'), saveStatus: T('저장: {s}', 'Saving: {s}', '保存：{s}', '存档：{s}'), stLocal: T('이 기기', 'this device', 'この端末', '本机'), stMemory: T('임시(브라우저 제한)', 'temporary (browser blocked storage)', '一時（ブラウザ制限）', '临时（浏览器限制）'),
    resetSave: T('저장 초기화', 'Reset save', 'セーブを初期化', '重置存档'), resetSaveAsk: T('도감·기록·업적이 모두 지워집니다. 정말 초기화할까요?', 'This erases the codex, records and achievements. Reset?', '図鑑・記録・実績がすべて消えます。本当に初期化しますか？', '图鉴、记录与成就都会被清除。确定重置吗？'),
    recovered: T('저장 파일이 손상되어 백업에서 복구했습니다', 'The save was damaged; restored from the backup', 'セーブが破損していたためバックアップから復旧しました', '存档已损坏，已从备份恢复'), corrupt: T('저장 파일을 읽을 수 없어 새로 시작합니다 (원본은 보관했습니다)', 'The save couldn’t be read, so a new one was started (the original is kept)', 'セーブを読めなかったため新しく始めます（元データは保管しました）', '无法读取存档，已重新开始（原文件已保留）'),
    updateReady: T('새 버전이 준비됐습니다. 다시 열면 적용됩니다', 'A new version is ready. Reopen to update', '新しいバージョンの準備ができました。開き直すと適用されます', '新版本已就绪，重新打开即可更新'), offlineReady: T('이제 오프라인에서도 플레이할 수 있습니다', 'Now playable offline', 'オフラインでも遊べるようになりました', '现在可以离线游玩了'),
    keys: T('키보드: 1~9 카드 · ←→ 대상 · Enter 사용 · Space 턴 종료 · R 되감기 · D 덱 · Esc 취소', 'Keys: 1–9 card · ←→ target · Enter play · Space end turn · R rewind · D deck · Esc cancel', 'キー：1〜9 カード・←→ 対象・Enter 使用・Space ターン終了・R 巻き戻し・D デッキ・Esc 取消', '键盘：1~9 选牌 · ←→ 目标 · Enter 打出 · 空格 结束回合 · R 回溯 · D 牌组 · Esc 取消'),

    // trial gate & store (spec A1.5.2 · A4.6)
    gateHead: T('1막 · 과거 · 클리어', 'Act 1 · The Past · Cleared', '第1幕・過去・クリア', '第1幕 · 过去 · 通关'), gateStats: T('런 점수 {s} · 처치 {k} · 유물 {r}', 'Run score {s} · defeated {k} · relics {r}', 'ランスコア {s}・撃破 {k}・遺物 {r}', '本局分数 {s} · 击败 {k} · 遗物 {r}'),
    gate1: T('여기까지가 무료 체험입니다.', 'This is where the free trial ends.', 'ここまでが無料体験です。', '免费试玩到此为止。'),
    gate2: T('본편에서는 2·3막, 카드 120종, 난이도 4단계, 무한 모드를 플레이할 수 있습니다.', 'The full game has acts 2 and 3, all 120 cards, four difficulties and endless mode.', '製品版では第2・3幕、カード120種、難易度4段階、無限モードを遊べます。', '正式版包含第2、3幕，120种卡牌，4档难度与无尽模式。'),
    gate3: T('한 번 결제하면 계속 플레이할 수 있습니다. 광고와 추가 결제는 없습니다.', 'Pay once and keep playing. No ads, no further purchases.', '一度購入すればずっと遊べます。広告や追加課金はありません。', '一次购买即可一直游玩。没有广告和额外付费。'),
    unlockBtn: T('본편 잠금 해제 {p}', 'Unlock the full game {p}', '製品版を解放 {p}', '解锁正式版 {p}'), againFree: T('1막 다시', 'Act 1 again', '第1幕をもう一度', '再玩第1幕'), later: T('나중에', 'Later', 'あとで', '以后再说'),
    restore: T('구매 복원', 'Restore purchase', '購入を復元', '恢复购买'), restoreAsk: T('이미 구매했다면', 'Already bought it?', 'すでに購入済みなら', '已经购买过？'),
    storeTitle: T('본편', 'The full game', '製品版', '正式版'), storeIncl: T('2·3막 · 카드 120종 · 유물 40종 · 적 24종 · 보스 6종 · 난이도 4단계 · 무한 모드 · 일일 시드', 'Acts 2 & 3 · 120 cards · 40 relics · 24 enemies · 6 bosses · 4 difficulties · endless mode · daily seed', '第2・3幕・カード120種・遺物40種・敵24種・ボス6種・難易度4段階・無限モード・デイリーシード', '第2、3幕 · 120种卡牌 · 40件遗物 · 24种敌人 · 6个首领 · 4档难度 · 无尽模式 · 每日种子'),
    storeNA: T('이 웹 체험판에는 아직 결제가 연결되어 있지 않습니다. 정식판은 웹에서 무료로 플레이할 수 있습니다.', 'Payments aren’t connected to this web trial yet. The full game is free to play on the web.', 'このWeb体験版にはまだ決済がつながっていません。製品版はWebで無料で遊べます。', '此网页试玩版尚未接入支付。正式版可在网页上免费游玩。'),
    notFound: T('구매 기록을 찾지 못했습니다', 'No purchase found', '購入履歴が見つかりませんでした', '未找到购买记录'), restored: T('본편이 열렸습니다', 'The full game is unlocked', '製品版が解放されました', '正式版已解锁'),
    demoHasFull: T('이 런은 2막 대기 중입니다. 본편에서 이어집니다.', 'This run is waiting at act 2. It continues in the full game.', 'このランは第2幕で待機中です。製品版で続きます。', '这一局停在第2幕，可在正式版中继续。'),
    trialBadge: T('무료 체험 · 1막', 'Free trial · act 1', '無料体験・第1幕', '免费试玩 · 第1幕'),

    // tutorial (spec A3.2: a schedule, a resonance, a rewind)
    tutN: T('튜토리얼 {n}/3', 'Tutorial {n}/3', 'チュートリアル {n}/3', '教程 {n}/3'),
    tut1: T('「복선」은 지금이 아니라 2턴 뒤에 터집니다. 내서 타임라인에 예약을 걸어 보세요. 적의 의도는 머리 위에 2턴 앞까지 보입니다.', 'Foreshadow doesn’t hit now — it lands 2 turns later. Play it to put a schedule on the timeline. Enemy intents show 2 turns ahead above their heads.', '「伏線」は今ではなく2ターン後に炸裂します。使ってタイムラインに予約を置いてみましょう。敵の意図は頭上に2ターン先まで表示されます。', '「伏笔」不是现在生效，而是2回合后。打出它，在时间线上放一个预约。敌人的意图会在头顶显示到2回合后。'),
    tut2: T('ECHO 예약이 3개 쌓이면 공명 — 가장 오래된 ECHO가 바로 터집니다. ECHO 카드를 몰아서 내 보세요.', 'With 3 ECHO schedules waiting, they resonate — the oldest ECHO fires at once. Play ECHO cards together.', 'ECHO予約が3つたまると共鳴 — 最も古いECHOがすぐ発動します。ECHOカードをまとめて使ってみましょう。', 'ECHO预约累积到3个就会共鸣——最早的ECHO立即发动。试着连续打出ECHO牌。'),
    tut3: T('일부러 막지 말고 턴을 넘겨 보세요. 강타를 맞은 뒤 「되감기」를 누르면 지난 턴 시작으로 돌아갑니다. 같은 적, 같은 손패 — 이번엔 막아 보세요.', 'Don’t block — end the turn and take the big hit. Then press Rewind to go back to the start of the last turn. Same enemy, same hand — block it this time.', 'わざと防がずにターンを終えてみましょう。強打を受けたら「巻き戻し」で前のターンの開始に戻れます。同じ敵、同じ手札 — 今度は防いでみましょう。', '先别防御，直接结束回合挨一下重击。然后按「回溯」回到上回合开始。同样的敌人、同样的手牌——这次挡住它。'),
    tutDone: T('튜토리얼 완료! 이제 진짜 런입니다.', 'Tutorial done! Now for a real run.', 'チュートリアル完了！ここから本番のランです。', '教程完成！现在开始正式的一局。'),
    tutSkip: T('튜토리얼 건너뛰기', 'Skip the tutorial', 'チュートリアルをスキップ', '跳过教程'),

    howTitle: T('플레이 방법', 'How to play', '遊び方', '玩法'),
    how1: T('매 턴 코스트 3, 카드 5장. 카드를 내고 「턴 종료」.', 'Each turn: 3 Energy, 5 cards. Play cards, then End turn.', '毎ターンコスト3、カード5枚。カードを使って「ターン終了」。', '每回合3点能量、5张牌。出牌后点「结束回合」。'),
    how2: T('시계 표시가 붙은 효과는 「예약」 — 몇 턴 뒤 내 턴이 시작될 때 터집니다. 하단 타임라인에 쌓입니다(최대 6개).', 'Effects with a clock are schedules — they fire at the start of your turn a few turns later. They wait on the timeline (up to 6).', '時計マークの効果は「予約」— 数ターン後、自分のターン開始時に発動します。下のタイムラインにたまります（最大6つ）。', '带时钟标记的效果是「预约」——几回合后在你的回合开始时发动，排在下方时间线上（最多6个）。'),
    how3: T('적의 의도는 2턴 앞까지 보입니다. 지는 건 정보가 없어서가 아니라 판단 실수 때문입니다.', 'Enemy intents show two turns ahead. You never lose for lack of information — only to a misjudgment.', '敵の意図は2ターン先まで見えます。負けるのは情報不足ではなく判断ミスです。', '敌人的意图可见到2回合后。输掉不是因为信息不足，而是判断失误。'),
    how4: T('ECHO 3개 = 공명, RIFT = 적 행동 미룸, ANCHOR = 취소 불가 +50%.', '3 ECHO = resonance, RIFT = delay an enemy action, ANCHOR = can’t be canceled, +50%.', 'ECHO3つ＝共鳴、RIFT＝敵の行動を遅らせる、ANCHOR＝取り消し不可＋50%。', '3个ECHO=共鸣，RIFT=推迟敌人行动，ANCHOR=不可取消且+50%。'),
    how5: T('되감기는 전투당 1회. 지난 턴 시작으로 돌아갑니다 — "아까 그 카드만 안 냈으면"을 시험해 보세요.', 'Rewind once a battle: back to the start of the last turn — try what would have happened if you hadn’t played that card.', '巻き戻しは戦闘ごとに1回。前のターンの開始に戻ります —「あのカードさえ出さなければ」を試せます。', '每场战斗可回溯1次：回到上回合开始——试试“要是没出那张牌会怎样”。'),
    how6: T('1막 과거 → 2막 현재 → 3막 미래 → 끝의 크로노. 각 칸에서 문 2개 중 하나를 고릅니다. 타이머는 없습니다.', 'Act 1 past → act 2 present → act 3 future → the Last Chrono. At each step pick one of two doors. There is no timer.', '第1幕 過去 → 第2幕 現在 → 第3幕 未来 → 終わりのクロノ。各マスで扉2つから1つを選びます。タイマーはありません。', '第1幕过去 → 第2幕现在 → 第3幕未来 → 终末克罗诺。每一步从两扇门中选一扇。没有计时器。'),
    keywords: T('키워드', 'Keywords', 'キーワード', '关键词')
  };

  /* keywords (spec B2.2) — the tooltip text, linked by id */
  var KW = {
    SCHEDULE: { name: T('예약', 'Schedule', '予約', '预约'), desc: T('몇 턴 뒤 내 턴이 시작될 때 발동. 타임라인에 최대 6개, 넘치면 가장 오래된 예약이 취소됩니다.', 'Fires at the start of your turn a few turns later. Up to 6 wait on the timeline; one more cancels the oldest.', '数ターン後、自分のターン開始時に発動。タイムラインに最大6つ、あふれると最も古い予約が取り消されます。', '几回合后在你的回合开始时发动。时间线最多6个，溢出时取消最早的预约。') },
    ECHO: { name: T('ECHO (잔상)', 'ECHO', 'ECHO（残響）', 'ECHO（残响）'), desc: T('ECHO 예약이 3개 쌓이면 공명 — 가장 오래된 ECHO 1개가 즉시 발동합니다. 카드를 낼 때마다 한 번만 확인합니다.', 'When 3 ECHO schedules are waiting they resonate: the oldest ECHO fires at once. Checked once after each card you play.', 'ECHO予約が3つたまると共鳴 — 最も古いECHO1つがすぐ発動。カードを使うたびに1回だけ判定。', 'ECHO预约累积3个时共鸣：最早的1个ECHO立即发动。每打出一张牌只判定一次。') },
    RIFT: { name: T('RIFT (균열)', 'RIFT', 'RIFT（亀裂）', 'RIFT（裂隙）'), desc: T('적의 다음 행동을 1턴 미룹니다. 실제로는 그 행동 1회를 건너뛰고, 다음 패턴으로 이어집니다.', 'Delays an enemy’s next action by a turn — in fact that one action is skipped, and its pattern carries on after.', '敵の次の行動を1ターン遅らせます。実際にはその行動1回を飛ばし、パターンはその後に続きます。', '将敌人的下次行动推迟1回合——实际上是跳过那一次行动，之后按原模式继续。') },
    ANCHOR: { name: T('ANCHOR (고정)', 'ANCHOR', 'ANCHOR（固定）', 'ANCHOR（固定）'), desc: T('취소할 수 없는 예약. 위력 +50% (카드에 적힌 수치에 이미 반영).', 'A schedule that can’t be canceled, with +50% power (already in the number shown).', '取り消せない予約。威力+50%（カードの数値に反映済み）。', '无法被取消的预约，威力+50%（已计入卡面数值）。') },
    FADE: { name: T('소멸', 'Fade', '消滅', '消散'), desc: T('사용하면 이번 전투에서 사라집니다.', 'Gone for the rest of the battle once played.', '使うとこの戦闘から消えます。', '打出后本场战斗中消失。') },
    WEAK: { name: T('약화', 'Weak', '弱体', '虚弱'), desc: T('주는 공격 피해 −25%. 자기 턴이 끝날 때 1씩 줄어듭니다.', 'Deals 25% less attack damage. Drops by 1 at the end of its owner’s turn.', '与える攻撃ダメージ−25%。自分のターン終了時に1減る。', '造成的攻击伤害−25%。在其回合结束时减少1。') },
    VULN: { name: T('취약', 'Vulnerable', '脆弱', '易伤'), desc: T('받는 피해 +50%. 자기 턴이 끝날 때 1씩 줄어듭니다.', 'Takes 50% more damage. Drops by 1 at the end of its owner’s turn.', '受けるダメージ+50%。自分のターン終了時に1減る。', '受到的伤害+50%。在其回合结束时减少1。') },
    STR: { name: T('힘', 'Strength', '筋力', '力量'), desc: T('공격 피해가 힘만큼 늘어납니다. 전투 동안 유지.', 'Attack damage goes up by your Strength. Lasts the battle.', '攻撃ダメージが筋力ぶん増える。戦闘中ずっと続く。', '攻击伤害增加等同于力量的数值，持续整场战斗。') },
    BLOCK: { name: T('방어', 'Block', 'ブロック', '格挡'), desc: T('피해를 먼저 막습니다. 내 턴이 시작되면 사라집니다.', 'Absorbs damage first. Gone when your turn starts.', 'ダメージを先に防ぐ。自分のターン開始時に消える。', '优先抵挡伤害。你的回合开始时消失。') },
    REWIND: { name: T('되감기', 'Rewind', '巻き戻し', '回溯'), desc: T('전투당 1회. 지난 턴 시작으로 돌아가고, 그 사이 낸 카드는 손으로 돌아옵니다. 점수 감점은 없습니다.', 'Once a battle: back to the start of the last turn; cards played since return to your hand. No score penalty.', '戦闘ごとに1回。前のターンの開始に戻り、その間に使ったカードは手札へ。スコア減点なし。', '每场1次：回到上回合开始，期间打出的牌回到手牌。不扣分。') }
  };

  /* enemy intents (spec A3.5: an icon + a number reads without words) */
  var INTENT = {
    dmg: T('공격', 'Attack', '攻撃', '攻击'), blk: T('방어', 'Block', '防御', '防御'), str: T('강화 (힘 +{v})', 'Buff (Strength +{v})', '強化（筋力+{v}）', '强化（力量+{v}）'),
    weak: T('약화 {v}', 'Weak {v}', '弱体 {v}', '虚弱 {v}'), vuln: T('취약 {v}', 'Vulnerable {v}', '脆弱 {v}', '易伤 {v}'),
    eat: T('예약 먹기 — 내 가장 최근 예약을 먹고 체력 {v} 회복 (없으면 방어 {v})', 'Eat a schedule — eats your newest schedule and heals {v} (no schedule: Block {v})', '予約を食べる — 最新の予約を食べてHP{v}回復（なければブロック{v}）', '吞食预约——吃掉你最新的预约并回复{v}生命（没有则格挡{v}）'),
    curse: T('저주 카드 {v}장을 버림 더미에', 'Adds {v} curse card(s) to your discard pile', '呪いカード{v}枚を捨て札へ', '向你的弃牌堆加入{v}张诅咒牌'),
    summon: T('소환', 'Summon', '召喚', '召唤'), heal: T('회복 {v}', 'Heal {v}', '回復 {v}', '回复 {v}'),
    mirror: T('반격 — 내가 이번 턴 낸 카드 1장당 {v}', 'Counter — {v} for each card you play this turn', '反撃 — このターン使ったカード1枚につき{v}', '反击——你本回合每打出1张牌受到{v}'),
    copy: T('복사 — 내 덱에서 가장 강한 공격', 'Copy — your deck’s strongest attack', 'コピー — デッキで最も強い攻撃', '复制——你牌组中最强的攻击'),
    skip: T('미뤄짐 — 이번 행동을 건너뜁니다 (균열)', 'Delayed — this action is skipped (RIFT)', '遅延 — この行動は飛ばされる（亀裂）', '推迟——跳过这次行动（裂隙）')
  };

  /* ---------- achievements (spec B5.2) ---------- */
  var ACH = {
    FIRST_WIN: { name: T('첫 승리', 'First Victory', '初勝利', '首胜'), desc: T('전투 1승', 'Win a battle', '戦闘で1勝', '赢得一场战斗') },
    ACT1: { name: T('과거를 지나', 'Through the Past', '過去を越えて', '穿越过去'), desc: T('1막 클리어', 'Clear act 1', '第1幕クリア', '通关第1幕') },
    ACT2: { name: T('현재를 견디고', 'Enduring the Present', '現在に耐えて', '挺过现在'), desc: T('2막 클리어', 'Clear act 2', '第2幕クリア', '通关第2幕') },
    CLEAR: { name: T('미래의 끝', 'The End of the Future', '未来の果て', '未来的尽头'), desc: T('끝의 크로노 처치', 'Defeat the Last Chrono', '終わりのクロノを倒す', '击败终末克罗诺') },
    NO_REWIND: { name: T('되돌리지 않는다', 'No Going Back', '巻き戻さない', '绝不回头'), desc: T('되감기 없이 클리어', 'Clear a run without rewinding', '巻き戻しなしでクリア', '不使用回溯通关') },
    ECHO_10: { name: T('잔상 수집가', 'Echo Collector', '残響コレクター', '残响收藏家'), desc: T('ECHO 카드 10장 사용', 'Play 10 ECHO cards', 'ECHOカードを10枚使う', '打出10张ECHO牌') },
    TIMELINE_6: { name: T('예약 6개', 'Six in Waiting', '予約6つ', '六个预约'), desc: T('한 전투에서 예약 6개를 동시에', 'Have 6 schedules waiting at once', '一度に予約を6つ置く', '同时挂起6个预约') },
    ONE_TURN: { name: T('한 턴', 'One Turn', '1ターン', '一回合'), desc: T('한 턴에 적 3명 처치', 'Defeat 3 enemies in one turn', '1ターンに敵を3体倒す', '一回合内击败3个敌人') },
    DIFF_2: { name: T('도전자', 'Challenger', '挑戦者', '挑战者'), desc: T('도전 난이도 클리어', 'Clear on Challenge', '挑戦難易度クリア', '通关挑战难度') },
    DIFF_3: { name: T('극한', 'To the Limit', '極限', '极限'), desc: T('극한 난이도 클리어', 'Clear on Extreme', '極限難易度クリア', '通关极限难度') },
    DIFF_4: { name: T('무결점', 'Flawless', '無欠点', '无瑕'), desc: T('무결점 난이도 클리어', 'Clear on Flawless', '無欠点難易度クリア', '通关无瑕难度') },
    ALL_CARDS: { name: T('모든 카드', 'Every Card', 'すべてのカード', '所有卡牌'), desc: T('카드 120종 도감', 'Find all 120 cards', 'カード120種を図鑑に', '图鉴收集120种卡牌') },
    ALL_RELICS: { name: T('모든 유물', 'Every Relic', 'すべての遺物', '所有遗物'), desc: T('유물 40종 도감', 'Find all 40 relics', '遺物40種を図鑑に', '图鉴收集40件遗物') },
    EVENT_30: { name: T('길 위의 이야기', 'Tales on the Road', '道の上の物語', '路上的故事'), desc: T('사건 30종', 'See all 30 events', 'イベント30種', '经历全部30个事件') },
    CURSE_WIN: { name: T('저주를 안고', 'Cursed and Victorious', '呪いを抱えて', '背负诅咒'), desc: T('저주 3장을 가진 채 클리어', 'Clear with 3 curses in your deck', '呪い3枚を持ったままクリア', '牌组中有3张诅咒时通关') },
    SPEEDRUN: { name: T('12분', 'Twelve Minutes', '12分', '十二分钟'), desc: T('12분 안에 클리어 (기록용, 순위 없음)', 'Clear within 12 minutes (a personal badge — no rankings)', '12分以内にクリア（記録用・順位なし）', '12分钟内通关（个人纪录，无排名）') }
  };

  /* ---------- card text ---------- */
  var P = {
    sched: T('예약', 'schedule', '予約', '预约'), echo: T('ECHO 예약', 'ECHO schedule', 'ECHO予約', 'ECHO预约'), played: T('이번 턴 낸 카드', 'card played this turn', 'このターン使ったカード', '本回合打出的牌')
  };
  var POWER = {
    turnBlk: T('매 턴 시작 시 방어 {v}', 'At the start of each turn, gain {v} Block', '毎ターン開始時ブロック{v}', '每回合开始时获得{v}格挡'),
    tick: T('매 턴 시작 시 가장 이른 예약 {v}개를 1턴 앞당김', 'Each turn, your {v} soonest schedule(s) fire 1 turn sooner', '毎ターン開始時、最も早い予約{v}つを1ターン早める', '每回合开始时，最早的{v}个预约提前1回合'),
    echoDraw: T('공명할 때마다 카드 {v}장 드로우', 'Whenever ECHO resonates, draw {v}', '共鳴するたびにカードを{v}枚引く', '每次共鸣时抽{v}张牌'),
    drawTurn: T('매 턴 카드 {v}장 더 드로우', 'Draw {v} more card(s) each turn', '毎ターンカードを{v}枚多く引く', '每回合多抽{v}张牌'),
    wing: T('공명할 때마다 모든 적에게 피해 {v}', 'Whenever ECHO resonates, deal {v} to ALL', '共鳴するたびに敵全体に{v}ダメージ', '每次共鸣时对所有敌人造成{v}伤害'),
    blkSched: T('예약을 걸 때마다 방어 {v}', 'Whenever you schedule, gain {v} Block', '予約するたびにブロック{v}', '每次预约时获得{v}格挡'),
    fireDmg: T('예약 피해 +{v}', 'Scheduled damage +{v}', '予約ダメージ+{v}', '预约伤害+{v}'),
    retro: T('되감기 +1회. 되감기 후 카드 {v}장 드로우', '+1 Rewind. After you Rewind, draw {v}', '巻き戻し+1回。巻き戻し後カードを{v}枚引く', '回溯+1次。回溯后抽{v}张牌'),
    capUp: T('예약 칸 +{v}', '+{v} timeline slot(s)', '予約枠+{v}', '预约栏+{v}'),
    thorns: T('공격받을 때마다 그 적에게 피해 {v}', 'Whenever you’re hit, deal {v} back', '攻撃を受けるたびにその敵に{v}ダメージ', '每次被攻击时对该敌人造成{v}伤害'),
    anchorFirst: T('매 턴 처음 거는 예약에 ANCHOR', 'Your first schedule each turn is ANCHORed', '毎ターン最初の予約にANCHOR', '每回合第一个预约获得ANCHOR'),
    echoAll: T('앞으로 거는 예약은 모두 ECHO', 'All your new schedules are ECHO', '今後の予約はすべてECHO', '之后的预约全部为ECHO'),
    healTurn: T('매 턴 시작 시 체력 {v} 회복', 'At the start of each turn, heal {v}', '毎ターン開始時HP{v}回復', '每回合开始时回复{v}生命'),
    nrgTurn: T('매 턴 코스트 +{v}', '+{v} Energy each turn', '毎ターンコスト+{v}', '每回合能量+{v}')
  };
  function L(a) { if (!a) return ''; var v = a[LI[lang]]; return v == null || v === '' ? a[1] || a[0] : v; }
  function fill(s, vars) { return vars ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }) : s; }
  function t(key, vars) { return fill(L(S[key]) || key, vars); }

  function cardName(id) { var c = root.CB_CARDS.BY_ID[id]; return c ? L(c.name) : id; }
  function numText(e, val) {
    var v = val != null ? val : e.v, n = e.n || 1;
    var base = String(v);
    if (e.per) {
      var pn = L(P[e.per]);
      base = [v + ' + ' + pn + ' 1개당 ' + e.pv, v + ', +' + e.pv + ' per ' + pn, v + '＋' + pn + '1つにつき' + e.pv, v + '，每个' + pn + '+' + e.pv][LI[lang]];
      if (e.per === 'played') base = [v + ' + ' + pn + ' 1장당 ' + e.pv, v + ', +' + e.pv + ' per ' + pn, v + '＋' + pn + '1枚につき' + e.pv, v + '，' + pn + '每张+' + e.pv][LI[lang]];
    }
    return n > 1 ? base + '×' + n : base;
  }
  function phrase(e, val) {
    var v = val != null ? val : e.v, i = LI[lang], tg = e.tg || 'one', x = numText(e, v);
    switch (e.op) {
      case 'dmg':
        if (tg === 'all') return ['모든 적에게 피해 ' + x, 'Deal ' + x + ' to ALL', '敵全体に' + x + 'ダメージ', '对所有敌人造成' + x + '伤害'][i];
        if (tg === 'rnd') return ['무작위 적에게 피해 ' + x, 'Deal ' + x + ' to a random enemy', 'ランダムな敵に' + x + 'ダメージ', '对随机敌人造成' + x + '伤害'][i];
        return ['피해 ' + x, 'Deal ' + x, x + 'ダメージ', '造成' + x + '伤害'][i];
      case 'blk': return ['방어 ' + x, 'Gain ' + x + ' Block', 'ブロック' + x, '获得' + x + '格挡'][i];
      case 'heal': return ['체력 ' + v + ' 회복', 'Heal ' + v, 'HPを' + v + '回復', '回复' + v + '生命'][i];
      case 'draw': return ['카드 ' + v + '장 드로우', 'Draw ' + v, 'カードを' + v + '枚引く', '抽' + v + '张牌'][i];
      case 'nrg': return v >= 0 ? ['코스트 +' + v, 'Gain ' + v + ' Energy', 'コスト+' + v, '能量+' + v][i] : ['코스트 ' + v, 'Lose ' + (-v) + ' Energy', 'コスト' + v, '能量' + v][i];
      case 'str': return ['힘 +' + v, 'Gain ' + v + ' Strength', '筋力+' + v, '力量+' + v][i];
      case 'weak': case 'vuln': {
        var nm = e.op === 'weak' ? ['약화', 'Weak', '弱体', '虚弱'][i] : ['취약', 'Vulnerable', '脆弱', '易伤'][i];
        if (tg === 'all') return ['모든 적에게 ' + nm + ' ' + v, 'Apply ' + v + ' ' + nm + ' to ALL', '敵全体に' + nm + v, '对所有敌人施加' + v + nm][i];
        return [nm + ' ' + v, 'Apply ' + v + ' ' + nm, nm + v, '施加' + v + nm][i];
      }
      case 'pweak': return ['내게 약화 ' + v, 'Gain ' + v + ' Weak', '自分に弱体' + v, '自身获得' + v + '虚弱'][i];
      case 'rift':
        if (tg === 'all') return ['모든 적의 다음 행동 1턴 미룸', 'Delay ALL enemies’ next actions', '敵全体の次の行動を1ターン遅らせる', '所有敌人的下次行动推迟1回合'][i];
        if (tg === 'rnd') return ['무작위 적의 다음 행동 1턴 미룸', 'Delay a random enemy’s next action', 'ランダムな敵の次の行動を1ターン遅らせる', '随机敌人的下次行动推迟1回合'][i];
        return ['적의 다음 행동 1턴 미룸', 'Delay an enemy’s next action', '敵の次の行動を1ターン遅らせる', '敌人的下次行动推迟1回合'][i];
      case 'nosched': return ['이번 턴 예약 불가', 'You can’t schedule this turn', 'このターン予約不可', '本回合无法预约'][i];
      case 'power': return fill(L(POWER[e.id]), { v: v });
      case 'cap': return ['이번 전투 예약 칸 +' + v, '+' + v + ' timeline slot this battle', 'この戦闘の予約枠+' + v, '本场战斗预约栏+' + v][i];
      case 'rewindC': return ['되감기 +' + v + '회', '+' + v + ' Rewind', '巻き戻し+' + v + '回', '回溯+' + v + '次'][i];
      case 'revive': return ['이번 전투에서 쓰러지면 1회 부활 (체력 ' + v + ', 손패 5장)', 'If you fall this battle, revive once with ' + v + ' HP and 5 cards', 'この戦闘で倒れたら1回復活（HP' + v + '、手札5枚）', '本场战斗倒下时复活1次（' + v + '生命，5张手牌）'][i];
      case 'selfDmg': return ['체력 ' + v + ' 잃음', 'Lose ' + v + ' HP', 'HPを' + v + '失う', '失去' + v + '生命'][i];
      case 'anchor': return e.sel === 'all' ? ['모든 예약에 ANCHOR', 'ANCHOR all your schedules', 'すべての予約にANCHOR', '所有预约获得ANCHOR'][i] : ['가장 최근 예약에 ANCHOR', 'ANCHOR your newest schedule', '最新の予約にANCHOR', '最新的预约获得ANCHOR'][i];
      case 'fold': return ['가장 최근 예약을 취소하고 코스트 +' + v, 'Cancel your newest schedule and gain ' + v + ' Energy', '最新の予約を取り消してコスト+' + v, '取消最新的预约并获得' + v + '能量'][i];
      case 'cancelNew': return ['내 가장 최근 예약이 취소됨', 'Your newest schedule is canceled', '最新の予約が取り消される', '你最新的预约被取消'][i];
      case 'amp': return e.sel === 'all' ? ['모든 예약 위력 +50%', 'All your schedules: +50% power', 'すべての予約の威力+50%', '所有预约威力+50%'][i] : ['가장 최근 예약 위력 +50%', 'Your newest schedule: +50% power', '最新の予約の威力+50%', '最新的预约威力+50%'][i];
      case 'hasten': return e.sel === 'all' ? ['모든 예약을 ' + v + '턴 앞당김', 'All your schedules fire ' + v + ' turn sooner', 'すべての予約を' + v + 'ターン早める', '所有预约提前' + v + '回合'][i] : ['가장 이른 예약을 ' + v + '턴 앞당김', 'Your soonest schedule fires ' + v + ' turn sooner', '最も早い予約を' + v + 'ターン早める', '最早的预约提前' + v + '回合'][i];
      case 'fire': return e.sel === 'all' ? ['모든 예약을 지금 발동', 'Fire all your schedules now', 'すべての予約を今すぐ発動', '立即发动所有预约'][i] : e.sel === 'echo' ? ['모든 ECHO 예약을 지금 발동', 'Fire all your ECHO schedules now', 'すべてのECHO予約を今すぐ発動', '立即发动所有ECHO预约'][i] : ['가장 이른 예약을 지금 발동', 'Fire your soonest schedule now', '最も早い予約を今すぐ発動', '立即发动最早的预约'][i];
      case 'echo': return ['가장 최근 예약에 ECHO 부여', 'Give your newest schedule ECHO', '最新の予約にECHOを付与', '最新的预约获得ECHO'][i];
      case 'copy': return ['이번 턴 낸 카드 1장을 복사해 ' + v + '턴 뒤 예약 (ECHO)', 'Copy the last card you played this turn; it fires again in ' + v + ' (ECHO)', 'このターン使ったカード1枚を複製し' + v + 'ターン後に予約（ECHO）', '复制本回合打出的上一张牌，' + v + '回合后再次发动（ECHO）'][i];
      case 'again': return ['이번 턴 마지막으로 낸 카드의 즉시 효과를 한 번 더', 'Repeat the instant effects of the last card you played this turn', 'このターン最後に使ったカードの即時効果をもう一度', '再次发动本回合上一张牌的即时效果'][i];
      case 'recall': return e.sel === 'atk' ? ['버림 더미의 공격 카드 1장(가장 최근)을 손으로', 'Return the latest Attack in your discard pile to your hand', '捨て札の攻撃カード1枚（最新）を手札へ', '将弃牌堆中最近的1张攻击牌返回手牌'][i] : ['버림 더미의 카드 1장(가장 최근)을 손으로', 'Return the latest card in your discard pile to your hand', '捨て札のカード1枚（最新）を手札へ', '将弃牌堆中最近的1张牌返回手牌'][i];
      case 'addCard': return ['「' + cardName(e.id) + '」 ' + v + '장을 손에', 'Add ' + v + ' “' + cardName(e.id) + '” to your hand', '「' + cardName(e.id) + '」' + v + '枚を手札に', '将' + v + '张「' + cardName(e.id) + '」加入手牌'][i];
      case 'discardRnd': return ['무작위 카드 ' + v + '장 버림', 'Discard ' + v + ' random card', 'ランダムなカード' + v + '枚を捨てる', '随机弃掉' + v + '张牌'][i];
    }
    return e.op;
  }
  function inTurns(d) { return [d + '턴 뒤', 'In ' + d, d + 'ターン後', d + '回合后'][LI[lang]]; }
  /* lines: [{ k: 'now' | 'sch' | 'draw' | 'eot' | 'flag', d, tag, anc, text }] */
  function cardLines(view) {
    var lines = [], now = [];
    function flushNow() { if (now.length) { lines.push({ k: 'now', text: now.join(lang === 'en' ? '. ' : ', ') }); now = []; } }
    if (view.unplay) lines.push({ k: 'flag', text: ['사용 불가', 'Unplayable', '使用不可', '无法打出'][LI[lang]] });
    view.fx.forEach(function (e) {
      if (e.w === 'now') now.push(phrase(e));
      else {
        flushNow();
        if (e.w === 'sch') lines.push({ k: 'sch', d: e.d, tag: e.tag || null, anc: !!e.anc, text: phrase(e, e.anc ? Math.floor(e.v * 1.5) : e.v) });
        else if (e.w === 'draw') lines.push({ k: 'draw', text: ['뽑을 때: ', 'When drawn: ', '引いた時：', '抽到时：'][LI[lang]] + phrase(e) });
        else if (e.w === 'eot') lines.push({ k: 'eot', text: ['턴 종료 시 손에 있으면: ', 'End of turn, if in hand: ', 'ターン終了時に手札にあれば：', '回合结束时若在手牌中：'][LI[lang]] + phrase(e) });
      }
    });
    flushNow();
    if (view.fade) lines.push({ k: 'flag', text: L(KW.FADE.name) });
    if (view.eth) lines.push({ k: 'flag', text: ['덧없음 — 턴이 끝날 때 손에 있으면 소멸', 'Fleeting — fades if still in hand at end of turn', '儚い — ターン終了時に手札にあれば消滅', '短暂——回合结束时若在手牌中则消散'][LI[lang]] });
    if (!lines.length) lines.push({ k: 'flag', text: ['아무 효과 없음', 'No effect', '効果なし', '没有效果'][LI[lang]] });
    return lines;
  }
  function cardPlain(view) { return cardLines(view).map(function (l) { return (l.k === 'sch' ? inTurns(l.d) + ': ' : '') + l.text + (l.tag ? ' (' + l.tag + ')' : '') + (l.anc ? ' (ANCHOR)' : ''); }).join(' / '); }
  /* run-level op text (event outcomes) */
  function opText(x) {
    var i = LI[lang];
    switch (x.op) {
      case 'gold': return x.v >= 0 ? ['골드 +' + x.v, '+' + x.v + ' gold', 'ゴールド+' + x.v, '金币+' + x.v][i] : ['골드 ' + x.v, x.v + ' gold', 'ゴールド' + x.v, '金币' + x.v][i];
      case 'hp': return x.v >= 0 ? ['체력 +' + x.v, '+' + x.v + ' HP', 'HP+' + x.v, '生命+' + x.v][i] : ['체력 ' + x.v, x.v + ' HP', 'HP' + x.v, '生命' + x.v][i];
      case 'heal': return ['체력 ' + x.v + ' 회복', 'Heal ' + x.v, 'HP' + x.v + '回復', '回复' + x.v + '生命'][i];
      case 'healPct': return ['체력 ' + x.v + '% 회복', 'Heal ' + x.v + '%', 'HPを' + x.v + '%回復', '回复' + x.v + '%生命'][i];
      case 'maxhp': return ['최대 체력 +' + x.v, 'Max HP +' + x.v, '最大HP+' + x.v, '最大生命+' + x.v][i];
      case 'card': return ['카드 「' + cardName(x.id) + '」', 'Card: “' + cardName(x.id) + '”', 'カード「' + cardName(x.id) + '」', '卡牌「' + cardName(x.id) + '」'][i];
      case 'curse': return ['저주 「' + cardName(x.id) + '」', 'Curse: “' + cardName(x.id) + '”', '呪い「' + cardName(x.id) + '」', '诅咒「' + cardName(x.id) + '」'][i];
      case 'relic': { var r = root.CB_CONTENT.RELICS[x.id]; return ['유물 「' + L(r.name) + '」', 'Relic: “' + L(r.name) + '”', '遺物「' + L(r.name) + '」', '遗物「' + L(r.name) + '」'][i]; }
      case 'relicRnd': return x.rar === 'R' ? ['무작위 희귀 유물', 'A random rare relic', 'ランダムなレア遺物', '随机稀有遗物'][i] : ['무작위 유물', 'A random relic', 'ランダムな遺物', '随机遗物'][i];
      case 'upgrade': return x.mode === 'choose' ? ['카드 ' + x.v + '장 강화 (선택)', 'Upgrade ' + x.v + ' card (your pick)', 'カード' + x.v + '枚を強化（選択）', '升级' + x.v + '张牌（自选）'][i] : x.mode === 'rndAtk' ? ['무작위 공격 카드 ' + x.v + '장 강화', 'Upgrade ' + x.v + ' random attacks', 'ランダムな攻撃カード' + x.v + '枚を強化', '随机升级' + x.v + '张攻击牌'][i] : ['무작위 카드 ' + x.v + '장 강화', 'Upgrade ' + x.v + ' random cards', 'ランダムなカード' + x.v + '枚を強化', '随机升级' + x.v + '张牌'][i];
      case 'remove': return ['카드 ' + x.v + '장 제거', 'Remove ' + x.v + ' card', 'カード' + x.v + '枚を削除', '移除' + x.v + '张牌'][i];
      case 'transform': return ['무작위 카드 1장이 다른 카드로 바뀜', 'A random card turns into another', 'ランダムなカード1枚が別のカードに変わる', '随机1张牌变成另一张'][i];
      case 'cardPick': return x.pool === 'echo' ? ['ECHO 카드 3택1', 'Pick 1 of 3 ECHO cards', 'ECHOカード3択1', 'ECHO牌3选1'][i] : x.pool === 'rare' ? ['희귀 카드 3택1', 'Pick 1 of 3 rare cards', 'レアカード3択1', '稀有牌3选1'][i] : ['카드 3택1', 'Pick 1 of 3 cards', 'カード3択1', '卡牌3选1'][i];
      case 'fight': return ['전투 후 카드 2장', 'A battle, then 2 cards', '戦闘の後カード2枚', '战斗后获得2张牌'][i];
    }
    return '';
  }

  function detect() {
    var nav = ((root.navigator && root.navigator.language) || '').toLowerCase();
    if (nav.indexOf('ko') === 0) return 'ko';
    if (nav.indexOf('ja') === 0) return 'ja';
    if (nav.indexOf('zh') === 0) return 'zh';
    return nav ? 'en' : 'ko';
  }

  root.CB_I18N = {
    LANGS: LANGS, S: S, KW: KW, INTENT: INTENT, ACH: ACH, POWER: POWER,
    t: t, L: L, fill: fill, detect: detect, cardLines: cardLines, cardPlain: cardPlain, phrase: phrase, opText: opText, inTurns: inTurns, cardName: cardName,
    set: function (l) { if (LI[l] != null) lang = l; if (root.document) root.document.documentElement.lang = l === 'zh' ? 'zh-CN' : l; },
    get: function () { return lang; }, index: function () { return LI[lang]; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
