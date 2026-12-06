/* TORI'S REPAIR SHOP — interface strings (ko / en / ja / zh). Story text lives in content.js. */
(function (root) {
  'use strict';
  function T(ko, en, ja, zh) { return [ko, en, ja, zh]; }
  var LANGS = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh', '简体中文']];

  var S = {
    title: T('토리의 시계방', 'Tori’s Repair Shop', 'トリの時計屋', '托莉的钟表铺'),
    titleSub: T('시계 · 라디오 · 장난감 · 그 밖의 모든 것', 'Clocks · Radios · Toys · Everything Else', '時計・ラジオ・おもちゃ・そのほか何でも', '钟表 · 收音机 · 玩具 · 其他一切'),
    tagline: T('고장 난 물건을 열고, 원인을 찾아 고치고, 물건에 남은 기억을 듣습니다.', 'Open broken things, find the cause, fix them — and hear the memory each one keeps.', '壊れたものを開けて、原因を見つけて直し、ものに残った記憶を聞く。', '打开坏掉的东西，找出原因，修好它——再听听它留下的记忆。'),
    start: T('가게 열기', 'Open the shop', '店を開ける', '开店'),
    cont: T('이어하기', 'Continue', '続きから', '继续'),
    codex: T('도감', 'Codex', '図鑑', '图鉴'),
    achievements: T('업적', 'Achievements', '実績', '成就'),
    settings: T('설정', 'Settings', '設定', '设置'),
    guide: T('플레이 방법', 'How to play', '遊び方', '玩法'),
    back: T('돌아가기', 'Back', '戻る', '返回'),
    close: T('닫기', 'Close', '閉じる', '关闭'),
    cancel: T('취소', 'Cancel', 'キャンセル', '取消'),
    ok: T('확인', 'OK', 'OK', '确定'),
    yes: T('네', 'Yes', 'はい', '是'),
    no: T('아니요', 'No', 'いいえ', '否'),
    toTitle: T('타이틀로', 'Title screen', 'タイトルへ', '返回标题'),
    toShop: T('가게로', 'Back to the shop', '店へ', '回到店里'),
    menu: T('메뉴', 'Menu', 'メニュー', '菜单'),
    edition: T('판', 'Edition', '版', '版本'),
    edFull: T('정식판 (웹)', 'Full game (web)', '製品版 (Web)', '正式版（网页）'),
    edDemo: T('무료 체험판', 'Free trial', '無料体験版', '免费试玩版'),
    playTime: T('플레이 {t}', 'Played {t}', 'プレイ {t}', '游玩 {t}'),

    // seasons & shop
    spring: T('봄', 'Spring', '春', '春'), summer: T('여름', 'Summer', '夏', '夏'), autumn: T('가을', 'Autumn', '秋', '秋'), winter: T('겨울', 'Winter', '冬', '冬'), hidden: T('비밀 의뢰', 'Secret jobs', 'ひみつの依頼', '秘密委托'),
    morning: T('{s}의 아침', 'A {s} morning', '{s}の朝', '{s}日的早晨'),
    todayJobs: T('오늘의 의뢰', 'Today’s jobs', '今日の依頼', '今天的委托'),
    seasonProgress: T('{n}/8 수리 · 6건이면 다음 계절', '{n}/8 repaired · 6 opens the next season', '{n}/8 修理 · 6件で次の季節', '已修 {n}/8 · 修好6件开启下个季节'),
    seasonLocked: T('{s} 의뢰 6건을 마치면 열립니다', 'Opens after 6 {s} repairs', '{s}の依頼を6件終えると開きます', '完成{s}季6件委托后开启'),
    finalLocked: T('겨울 의뢰 6건을 마치면, 어머니의 벽시계를 열어 볼 수 있습니다', 'After 6 winter repairs, you can open Mother’s clock', '冬の依頼を6件終えたら、母の壁時計を開けられます', '完成冬季6件委托后，就能打开母亲的挂钟'),
    hiddenLocked: T('아직 비밀입니다', 'Still a secret', 'まだひみつです', '还是秘密'),
    h1Hint: T('봄·여름 마스터피스를 ★★★로', 'Spring & summer masterpieces at ★★★', '春・夏のマスターピースを★★★で', '春夏两件杰作都拿到★★★'),
    h2Hint: T('도감 90% 채우기', 'Fill 90% of the codex', '図鑑を90%うめる', '图鉴收集90%'),
    master: T('마스터피스', 'Masterpiece', 'マスターピース', '杰作'),
    finalJob: T('마지막 수리', 'The last repair', '最後の修理', '最后的修理'),
    free: T('무료', 'Free', '無料', '免费'),
    done: T('완료', 'Done', '完了', '完成'),
    new_: T('새 의뢰', 'New', '新しい依頼', '新委托'),
    locked: T('잠김', 'Locked', 'ロック', '未解锁'),
    motherClock: T('어머니의 벽시계 — 멈춰 있습니다', 'Mother’s wall clock — stopped', '母の壁時計 — 止まっています', '母亲的挂钟——停着'),

    // brief
    brief: T('의뢰 접수', 'New job', '依頼の受付', '接受委托'),
    goals: T('목표', 'Goals', '目標', '目标'),
    safety: T('안전: 과열 0회 · 퓨즈 0회', 'Safety: 0 overheats · 0 fuse blows', '安全：過熱0回・ヒューズ0回', '安全：过热0次 · 熔断0次'),
    budgetLine: T('부품 예산 {n}개', 'Part budget: {n}', '部品の予算 {n}個', '零件预算 {n} 个'),
    toBench: T('작업대로', 'To the workbench', '作業台へ', '去工作台'),
    leaveIt: T('나중에 할게요', 'Later', 'あとで', '稍后再说'),
    replay: T('다시 고치기', 'Repair again', 'もう一度直す', '再修一次'),
    bestStars: T('최고 별점', 'Best', '最高評価', '最佳'),
    reread: T('기억 다시 보기', 'Read the memory again', '記憶をもう一度見る', '再看一次记忆'),

    // goals
    gSteady: T('{o}: {v}을 계속 유지', '{o}: hold at {v}', '{o}: {v}を保つ', '{o}: 保持 {v}'),
    gSilent: T('{o}: 조용히 (0)', '{o}: stay silent (0)', '{o}: 静かに (0)', '{o}: 保持安静 (0)'),
    gEdges: T('{o}: {n}번', '{o}: {n} times', '{o}: {n}回', '{o}: {n} 次'),
    gEdge1: T('{o}: 1번', '{o}: once', '{o}: 1回', '{o}: 1 次'),
    gAt: T('{t}틱에 시작', 'starting at tick {t}', '{t}ティックで開始', '从第{t}刻开始'),
    gPer: T('{p}틱 간격', 'every {p} ticks', '{p}ティック間隔', '每隔{p}刻'),
    gMin: T('세기 {m} 이상', 'strength ≥ {m}', '強さ{m}以上', '强度≥{m}'),
    gFrom: T('{a}틱부터', 'from tick {a}', '{a}ティックから', '从第{a}刻起'),
    gRange: T('{a}~{b}틱', 'ticks {a}–{b}', '{a}〜{b}ティック', '第{a}–{b}刻'),
    tick: T('틱', 'ticks', 'ティック', '刻'),
    tickNote: T('10틱 = 1초', '10 ticks = 1 second', '10ティック＝1秒', '10刻＝1秒'),

    // bench
    bench: T('작업대', 'Workbench', '作業台', '工作台'),
    viewItem: T('겉모습', 'Outside', '外観', '外观'),
    viewBoard: T('속 (회로·기계)', 'Inside (board)', '中身 (回路・機械)', '内部（电路·机械）'),
    tray: T('부품함', 'Parts', '部品箱', '零件箱'),
    trayHint: T('부품을 고르고 빈 슬롯을 누르세요', 'Pick a part, then tap an empty slot', '部品を選んで空きスロットを押す', '选一个零件，再点空槽位'),
    notes: T('진단 노트', 'Diagnosis notes', '診断ノート', '诊断笔记'),
    symptom: T('증상', 'Symptom', '症状', '症状'),
    records: T('측정 기록', 'Measurements', '測定記録', '测量记录'),
    noRecords: T('아직 측정하지 않았습니다', 'Nothing measured yet', 'まだ測っていません', '还没有测量'),
    cause: T('원인 기록', 'Cause', '原因の記録', '记录原因'),
    causeHint: T('찾은 원인을 눌러 기록하세요 (★3 조건)', 'Tap the causes you found (needed for ★3)', '見つけた原因を押して記録 (★3の条件)', '点选找到的原因（★3条件）'),
    memo: T('메모', 'Memo', 'メモ', '备忘'),
    memoPh: T('60자까지', 'Up to 60 characters', '60字まで', '最多60字'),
    tools: T('측정 도구', 'Tools', '測定道具', '测量工具'),
    test: T('시험 작동', 'Test run', '試運転', '试运行'),
    undo: T('되돌리기', 'Undo', '元に戻す', '撤销'),
    redo: T('다시 하기', 'Redo', 'やり直す', '重做'),
    reset: T('처음부터', 'Start over', '最初から', '从头开始'),
    resetAsk: T('처음 상태로 돌릴까요? 노트는 남고, 되돌리기로 다시 올 수 있습니다.', 'Go back to how it came in? Your notes stay, and Undo brings this back.', '最初の状態に戻しますか？ ノートは残り、元に戻すで戻れます。', '要回到最初的状态吗？笔记会保留，也能用撤销回来。'),
    partsUsed: T('부품 {n}/{b}', 'Parts {n}/{b}', '部品 {n}/{b}', '零件 {n}/{b}'),
    overBudget: T('예산을 넘었어요. 부품을 하나 빼 주세요', 'Over budget — remove a part first', '予算オーバーです。部品をひとつ外してください', '超出预算了，先拆掉一个零件'),
    slotEmpty: T('빈 슬롯', 'Empty slot', '空きスロット', '空槽位'),
    fits: T('맞는 부품', 'Fits', '入る部品', '可装零件'),
    notFit: T('이 슬롯엔 {p}이(가) 맞지 않아요', '{p} doesn’t fit this slot', 'このスロットに{p}は入りません', '这个槽位装不了{p}'),
    remove: T('빼기', 'Remove', '外す', '拆下'),
    param: T('설정', 'Setting', '設定', '设置'),
    steerBy: T('A 입력 (제어)', 'A input (control)', 'A入力 (制御)', 'A输入（控制）'),
    wireHint: T('홈을 누르면 배선이 이어지고, 다시 누르면 끊어집니다', 'Tap a groove to wire it; tap again to cut', '溝を押すと配線、もう一度押すと外れます', '点线槽接线，再点一次断开'),
    wireNo: T('그 사이엔 배선 자리가 없어요', 'There’s no trace between those', 'その間に配線の道がありません', '这两点之间没有线路'),
    wireCut: T('배선 끊음', 'Wire removed', '配線を外した', '已拆线'),
    wireAdd: T('배선 연결', 'Wire connected', '配線をつないだ', '已接线'),
    shortRemoved: T('엉뚱한 배선을 떼어 냈습니다', 'Removed the stray wire', '余計な配線を外しました', '拆掉了多余的线'),
    resume: T('작업 중이던 수리가 있습니다. 이어서 할까요?', 'You have a repair in progress. Pick it up again?', '作業中の修理があります。続けますか？', '有一件修到一半的东西，要继续吗？'),
    resumeYes: T('이어서 하기', 'Continue it', '続ける', '继续'),
    resumeNo: T('새로 시작', 'Start fresh', '新しく始める', '重新开始'),
    hint: T('확인해 볼 지점', 'Somewhere to check', '確かめてみる場所', '可以检查的地方'),
    hintText: T('{n}을(를) {tool}(으)로 살펴보세요.', 'Try the {tool} on {n}.', '{n}を{tool}で調べてみましょう。', '用{tool}看看{n}。'),
    assistOn: T('보조 모드 (예산 +2, 최대 ★2)', 'Assist mode (budget +2, up to ★2)', '補助モード (予算+2・最大★2)', '辅助模式（预算+2，最多★2）'),

    // tools
    meter: T('멀티미터', 'Multimeter', 'テスター', '万用表'),
    steth: T('청진기', 'Stethoscope', '聴診器', '听诊器'),
    lens: T('돋보기', 'Magnifier', 'ルーペ', '放大镜'),
    magnet: T('자석', 'Magnet', '磁石', '磁铁'),
    meterD: T('노드의 값(0~100)과 최근 흐름', 'A node’s value (0–100) and its recent trace', 'ノードの値 (0〜100) と最近の流れ', '节点的数值（0~100）和最近的波形'),
    stethD: T('기어·태엽의 회전과 걸림 주기', 'How a gear or spring turns, and where it catches', '歯車・ぜんまいの回転とひっかかり', '齿轮、发条的转速与卡顿'),
    lensD: T('접점의 산화, 끊긴 선, 그을음', 'Oxidised contacts, cut wires, scorch marks', '接点の酸化・切れた線・焦げ跡', '触点氧化、断线、烧痕'),
    magnetD: T('나사와 배선의 체결 상태', 'Whether screws and wires are seated', 'ねじや配線の締まり具合', '螺丝和线路是否接牢'),
    toolOn: T('{tool}: 노드를 누르세요', '{tool}: tap a node', '{tool}: ノードを押してください', '{tool}：点一个节点'),
    toolOff: T('도구 내려놓기', 'Put the tool down', '道具を置く', '放下工具'),
    rNow: T('지금 {v}', 'now {v}', '現在 {v}', '当前 {v}'),
    rIn: T('들어온 최대 {v}', 'max in {v}', '入力の最大 {v}', '最大输入 {v}'),
    rDelay: T('지연 {d}틱', 'delay {d} ticks', '遅れ {d}ティック', '延迟 {d} 刻'),
    rDrops: T('7틱마다 0으로 떨어짐', 'drops to 0 every 7 ticks', '7ティックごとに0に落ちる', '每7刻掉到0'),
    rHot: T('과열! 입력이 100을 넘음', 'Overheating! Input above 100', '過熱！ 入力が100を超えている', '过热！输入超过100'),
    rSpeed: T('회전 {v}%', 'turning at {v}%', '回転 {v}%', '转速 {v}%'),
    rCatch: T('주기적으로 걸리는 소리', 'a catch on every turn', '周期的にひっかかる音', '有周期性的卡顿声'),
    rGaps: T('간격 {g}', 'gaps {g}', '間隔 {g}', '间隔 {g}'),
    rSmooth: T('매끄럽게 돎', 'turns smoothly', 'なめらかに回る', '转得很顺'),
    rNoMech: T('기계 부품이 아닙니다', 'Not a mechanical part', '機械部品ではありません', '不是机械零件'),
    rOxOk: T('접점 깨끗함', 'contacts clean', '接点はきれい', '触点干净'),
    rOxBad: T('접점이 변색됨 (산화)', 'contacts discoloured (oxidised)', '接点が変色 (酸化)', '触点变色（氧化）'),
    rCut: T('끊긴 배선 {w}', 'cut wire {w}', '切れた配線 {w}', '断线 {w}'),
    rScorch: T('그을린 엉뚱한 배선 {w}', 'scorched stray wire {w}', '焦げた余計な配線 {w}', '烧焦的多余线路 {w}'),
    rLoose: T('풀린 배선 {w}', 'loose wire {w}', 'ゆるんだ配線 {w}', '松动的线 {w}'),
    rTight: T('체결 정상', 'all seated', '締まりは正常', '接得很牢'),
    rNone: T('부품 없음', 'no part', '部品なし', '没有零件'),

    // bench extras
    nodePower: T('전원', 'Power', '電源', '电源'), nodeJ: T('분기점', 'Junction', '分岐点', '分支点'),
    wireFrom: T('{n}에서 배선 시작 · 이어질 지점을 누르세요', 'Wiring from {n} — tap where it goes', '{n}から配線 · つなぐ先を押してください', '从{n}开始接线——点要接到的地方'),
    grooveOn: T('배선 있음', 'wired', '配線あり', '已接线'), grooveOff: T('빈 홈', 'empty groove', '空の溝', '空线槽'),
    replaceWith: T('다른 부품으로 바꾸기', 'Swap for another part', '別の部品に替える', '换成别的零件'),
    placed: T('{p} 장착', '{p} fitted', '{p}を取り付け', '已装上{p}'),
    removed: T('{p} 뺌', '{p} removed', '{p}を外した', '已拆下{p}'),
    selPart: T('{p} 선택됨 · 슬롯을 누르세요', '{p} selected — tap a slot', '{p}を選択中 · スロットを押してください', '已选{p}——点一个槽位'),
    readMemory: T('기억 보기', 'Read the memory', '記憶を見る', '看看记忆'),
    codexPct: T('{p}% 수집', '{p}% collected', '{p}% 収集', '已收集{p}%'),
    pending: T('본편에서 지급', 'granted with the full game', '製品版で付与', '正式版中发放'),
    wireLegend: T('배선 보는 법', 'Reading the wires', '配線の見かた', '怎么看线路'),
    wPow: T('전원 배선 (노랑 실선)', 'Power wire (solid yellow)', '電源の配線（黄色の実線）', '电源线（黄色实线）'),
    wSig: T('신호 배선 (청록 점선)', 'Signal wire (dashed teal)', '信号の配線（青緑の点線）', '信号线（青绿虚线）'),
    wMech: T('기계 연결 (회색 이중선)', 'Mechanical link (grey double line)', '機械の連結（灰色の二重線）', '机械连接（灰色双线）'),
    wCutL: T('끊긴 배선', 'Cut wire', '切れた配線', '断开的线'),
    wShortL: T('홈을 벗어난 엉뚱한 배선', 'Stray wire off the grooves', '溝から外れた余計な配線', '偏离线槽的多余线路'),

    // test
    testing: T('시험 작동 중…', 'Testing…', '試運転中…', '试运行中…'),
    stop: T('정지', 'Stop', '停止', '停止'),
    result: T('결과', 'Result', '結果', '结果'),
    expected: T('기대 {e} / 실제 {a}', 'expected {e} / got {a}', '期待 {e} / 実際 {a}', '期望 {e} / 实际 {a}'),
    safeOk: T('안전: 과열·퓨즈 없음', 'Safe: no overheating, no fuse blown', '安全：過熱・ヒューズなし', '安全：无过热、无熔断'),
    safeBad: T('안전: 과열 {h}회 · 퓨즈 {f}회', 'Safety: {h} overheats · {f} fuse blows', '安全：過熱{h}回・ヒューズ{f}回', '安全：过热{h}次 · 熔断{f}次'),
    again: T('한 번 더', 'Run again', 'もう一度', '再来一次'),
    toEdit: T('편집으로', 'Back to editing', '編集へ', '回去修改'),
    deliver: T('손님에게 전달', 'Hand it back', 'お客さんに渡す', '交给客人'),
    allMet: T('모든 목표 충족!', 'Every goal met!', 'すべての目標達成！', '所有目标达成！'),
    notYet: T('아직이에요. 물건은 멀쩡하니 다시 해 봐요', 'Not yet. Nothing broke — try again', 'まだです。ものは無事なので、もう一度', '还不行。东西没坏，再试试'),
    edgesW: T('{n}번', '{n}×', '{n}回', '{n}次'),
    atW: T('{t}틱', 'tick {t}', '{t}ティック', '第{t}刻'),
    gapW: T('간격 {g}', 'gap {g}', '間隔 {g}', '间隔 {g}'),
    peakW: T('세기 {p}', 'strength {p}', '強さ {p}', '强度 {p}'),
    valW: T('{t}틱에 {v}', '{v} at tick {t}', '{t}ティックで{v}', '第{t}刻为{v}'),

    // deliver & stars
    thanks: T('고맙습니다!', 'Thank you!', 'ありがとう！', '谢谢！'),
    memory: T('기억', 'Memory', '記憶', '记忆'),
    nextCut: T('다음', 'Next', '次へ', '下一页'),
    skip: T('건너뛰기', 'Skip', 'スキップ', '跳过'),
    stars: T('별점', 'Stars', '評価', '评星'),
    s1: T('★ 목표를 안전하게 충족', '★ Goals met safely', '★ 目標を安全に達成', '★ 安全地达成目标'),
    s2: T('★★ 예산보다 1개 이상 적게, 교체 없이 ({n}/{b}개, 교체 {r}회)', '★★ At least one under budget, no swaps ({n}/{b} parts, {r} swaps)', '★★ 予算より1個以上少なく・交換なし ({n}/{b}個・交換{r}回)', '★★ 比预算少至少1个且未更换（{n}/{b}个，更换{r}次）'),
    s3: T('★★★ 가장 적은 부품 ({m}개) + 원인 기록', '★★★ The fewest parts ({m}) + a cause noted', '★★★ 最少の部品 ({m}個) ＋原因の記録', '★★★ 最少零件（{m}个）＋记录原因'),
    s3m: T('가장 적은 부품 수는 {m}개였습니다', 'The fewest possible was {m}', '最少の部品数は{m}個でした', '最少需要{m}个零件'),
    assistCap: T('보조 모드 — 최대 ★★', 'Assist mode — up to ★★', '補助モード — 最大★★', '辅助模式——最多★★'),
    starsNote: T('별점은 기록일 뿐, 진행을 막지 않습니다', 'Stars are only a record — they never block you', '評価は記録だけ。先へ進むのを妨げません', '星级只是记录，不会妨碍进度'),
    newSeason: T('{s}이 왔습니다', '{s} has come', '{s}が来ました', '{s}天来了'),
    unlockPart: T('새 부품: {p}', 'New part: {p}', '新しい部品: {p}', '新零件：{p}'),
    hiddenOpen: T('비밀 의뢰가 들어왔습니다', 'A secret job has arrived', 'ひみつの依頼が届きました', '来了一件秘密委托'),
    ending: T('그리고, 아침', 'And then, morning', 'そして、朝', '然后，早晨'),
    endingText: T('시계방의 모든 시계가 같은 시간을 가리킵니다. 수리는 계속됩니다.', 'Every clock in the shop shows the same time. The repairs go on.', '時計屋のすべての時計が同じ時刻を指しています。修理はまだまだ続きます。', '店里所有的钟都指向同一个时间。修理还在继续。'),

    // codex
    cItems: T('물건', 'Items', 'もの', '物品'),
    cCust: T('손님', 'Customers', 'お客さん', '客人'),
    cMem: T('기억', 'Memories', '記憶', '记忆'),
    cParts: T('부품·고장', 'Parts & faults', '部品・故障', '零件与故障'),
    unknown: T('???', '???', '???', '???'),
    fromCust: T('{c}의 물건', 'from {c}', '{c}のもの', '{c}的东西'),

    // settings
    language: T('언어', 'Language', '言語', '语言'),
    textSize: T('글자 크기', 'Text size', '文字の大きさ', '文字大小'),
    motion: T('모션 줄이기', 'Reduce motion', '動きを減らす', '减少动态'),
    palette: T('배선 색', 'Wire colours', '配線の色', '线路颜色'),
    palDefault: T('기본', 'Default', '標準', '默认'), palCvd: T('색각 보정', 'Colour-blind safe', '色覚配慮', '色觉友好'), palMono: T('흑백', 'Monochrome', 'モノクロ', '黑白'),
    sound: T('소리', 'Sound', 'サウンド', '声音'), music: T('음악', 'Music', '音楽', '音乐'), volume: T('음량', 'Volume', '音量', '音量'),
    assist: T('부품 예산 +2 (보조)', 'Part budget +2 (assist)', '部品予算+2 (補助)', '零件预算+2（辅助）'),
    assistD: T('켜면 별점은 최대 ★★로 기록됩니다', 'With it on, stars are recorded up to ★★', 'オンにすると評価は最大★★で記録されます', '开启后星级最多记为★★'),
    on: T('켬', 'On', 'オン', '开'), off: T('끔', 'Off', 'オフ', '关'),
    data: T('데이터', 'Data', 'データ', '数据'),
    saveStatus: T('저장: {s}', 'Saving: {s}', '保存: {s}', '存档：{s}'),
    stLocal: T('이 기기에 자동 저장', 'automatic, on this device', 'この端末に自動保存', '自动保存在本设备'),
    stMemory: T('저장 불가 (사생활 보호 모드?)', 'not available (private mode?)', '保存できません (プライベートモード?)', '无法保存（隐私模式？）'),
    resetSave: T('처음부터 다시 하기', 'Erase progress', '最初からやり直す', '清除进度'),
    resetSaveAsk: T('모든 진행을 지울까요? 되돌릴 수 없습니다.', 'Erase all progress? This can’t be undone.', 'すべての進行を消しますか？ 元に戻せません。', '要清除所有进度吗？此操作无法撤销。'),
    recovered: T('저장이 손상되어 백업에서 복구했습니다', 'Your save was damaged; restored from the backup', 'セーブが壊れていたのでバックアップから復元しました', '存档损坏，已从备份恢复'),
    corrupt: T('저장을 읽을 수 없어 새로 시작합니다 (원본은 보관)', 'Couldn’t read the save; starting fresh (the old one is kept)', 'セーブを読めないため新しく始めます (元データは保管)', '无法读取存档，已重新开始（旧档已保留）'),
    updateReady: T('새 버전이 있습니다. 다시 열면 적용됩니다', 'An update is ready — reopen to apply', '新しいバージョンがあります。開き直すと反映されます', '有新版本，重新打开即可更新'),
    offlineReady: T('이제 오프라인에서도 열 수 있습니다', 'Now works offline', 'オフラインでも開けるようになりました', '现在可以离线打开了'),
    achGot: T('업적: {a}', 'Achievement: {a}', '実績: {a}', '成就：{a}'),

    // gate (spec A4.6) — three fixed lines
    gateHead: T('토리의 시계방 · 봄', 'Tori’s Repair Shop · Spring', 'トリの時計屋・春', '托莉的钟表铺 · 春'),
    gateStats: T('수리 {n} / 2 · 기억 {m}편 · ★ {s}', 'Repairs {n} / 2 · Memories {m} · ★ {s}', '修理 {n} / 2・記憶 {m}編・★ {s}', '修理 {n} / 2 · 记忆 {m} 篇 · ★ {s}'),
    gate1: T('여기까지가 무료 체험입니다.', 'This is the end of the free trial.', '無料体験はここまでです。', '免费试玩到此为止。'),
    gate2: T('본편에서는 4계절 수리 30건과 기억 30편을 더 플레이할 수 있습니다.', 'The full game has 30 more repairs and 30 more memories across four seasons.', '製品版では四季の修理30件と記憶30編をさらに遊べます。', '正式版还有四季共30件修理和30篇记忆。'),
    gate3: T('한 번 결제하면 계속 플레이할 수 있습니다. 광고와 추가 결제는 없습니다.', 'Pay once and keep playing. No ads, no extra purchases.', '一度の購入でずっと遊べます。広告も追加課金もありません。', '一次付费即可一直玩。没有广告，也没有额外付费。'),
    unlockBtn: T('본편 잠금 해제 {p}', 'Unlock the full game {p}', '製品版をアンロック {p}', '解锁正式版 {p}'),
    againFree: T('무료 구간 다시', 'Replay the free part', '無料部分をもう一度', '重玩免费部分'),
    later: T('나중에', 'Later', 'あとで', '以后再说'),
    restore: T('구매 복원', 'Restore purchase', '購入を復元', '恢复购买'),
    restoreAsk: T('이미 구매했다면', 'Already bought it?', '購入済みなら', '已经买过？'),
    storeTitle: T('본편', 'Full game', '製品版', '正式版'),
    storeIncl: T('4계절 수리 32건 · 기억 32편 · 비밀 의뢰 2건 · 부품 12종 · 도감', '32 repairs over four seasons · 32 memories · 2 secret jobs · 12 parts · codex', '四季の修理32件・記憶32編・ひみつの依頼2件・部品12種・図鑑', '四季32件修理 · 32篇记忆 · 2件秘密委托 · 12种零件 · 图鉴'),
    storeNA: T('이 웹 체험판에는 아직 상점이 연결되어 있지 않습니다', 'No store is connected to this web trial yet', 'このWeb体験版にはまだストアがつながっていません', '这个网页试玩版尚未接入商店'),
    restored: T('구매 기록을 확인했습니다', 'Purchase confirmed', '購入を確認しました', '已确认购买记录'),
    notFound: T('구매 기록이 없습니다', 'No purchase found', '購入記録がありません', '没有找到购买记录'),
    lockedJob: T('본편에서 열리는 의뢰입니다', 'This job opens in the full game', '製品版で開く依頼です', '此委托在正式版中开放'),

    // how to play
    howTitle: T('플레이 방법', 'How to play', '遊び方', '玩法'),
    how1: T('손님이 증상을 말하면 목표가 정해집니다. 서두를 필요는 없어요.', 'A customer describes the problem, and that sets your goals. There’s no rush.', 'お客さんが症状を話すと目標が決まります。急ぐ必要はありません。', '客人描述症状后，目标就定下来了。不用着急。'),
    how2: T('작업대에서 물건 속을 엽니다. 부품함에서 부품을 고르고 빈 슬롯을 누르면 끼워집니다.', 'Open it up on the workbench. Pick a part from the tray, then tap an empty slot.', '作業台でものの中を開けます。部品箱から部品を選び、空きスロットを押すとはまります。', '在工作台上打开它。从零件箱选零件，点空槽位就能装上。'),
    how3: T('보드의 홈(배선 자리)을 누르면 배선이 이어지고, 다시 누르면 끊어집니다. 두 지점을 차례로 눌러도 됩니다.', 'Tap a groove on the board to lay a wire there; tap it again to take it off. Tapping two points in turn works too.', '基板の溝（配線の道）を押すと配線がつながり、もう一度押すと外れます。二つの点を順に押してもつながります。', '点板上的线槽即可接线，再点一次就拆掉。依次点两个点也可以接线。'),
    how4: T('측정 도구로 원인을 찾고, 진단 노트에 원인을 기록하세요.', 'Find the cause with the tools, and note it in the diagnosis notes.', '測定道具で原因を見つけ、診断ノートに記録しましょう。', '用测量工具找出原因，并记在诊断笔记里。'),
    how5: T('시험 작동은 언제든 할 수 있습니다. 실패해도 물건은 망가지지 않아요.', 'Test as often as you like. Nothing ever breaks.', '試運転はいつでもできます。失敗してもものは壊れません。', '随时都能试运行。失败了东西也不会坏。'),
    how6: T('신호는 0~100, 10틱이 1초입니다. 한 노드에 두 입력이 모여 100을 넘으면 과열됩니다.', 'Signals run 0–100, and 10 ticks make a second. Two inputs adding up past 100 overheat a part.', '信号は0〜100、10ティックで1秒。ひとつのノードに入力が集まって100を超えると過熱します。', '信号范围0~100，10刻为1秒。一个节点的输入加起来超过100就会过热。'),
    keys: T('키보드: Tab 이동 · Space 선택 · Enter 시험 작동 · Ctrl+Z 되돌리기', 'Keyboard: Tab to move · Space to select · Enter to test · Ctrl+Z to undo', 'キーボード：Tab 移動・Space 選択・Enter 試運転・Ctrl+Z 元に戻す', '键盘：Tab 移动 · Space 选择 · Enter 试运行 · Ctrl+Z 撤销')
  };

  /* parts (spec A2.2) */
  var PARTS = {
    PWR: { sym: '⚡', name: T('전지', 'Battery', '電池', '电池'), desc: T('늘 100을 냅니다.', 'Always puts out 100.', 'いつも100を出します。', '始终输出100。') },
    RES: { sym: '▭', name: T('저항', 'Resistor', '抵抗', '电阻'), desc: T('입력의 절반을 냅니다. 전압을 낮추고 과열을 막습니다.', 'Puts out half its input. Lowers voltage, prevents overheating.', '入力の半分を出します。電圧を下げ、過熱を防ぎます。', '输出输入的一半。降低电压，防止过热。') },
    CAP: { sym: '⊣⊢', name: T('축전기', 'Capacitor', 'コンデンサー', '电容'), desc: T('입력을 정한 틱만큼 늦게 냅니다 (1~8).', 'Passes its input on a set number of ticks later (1–8).', '入力を決めたティック数だけ遅れて出します (1〜8)。', '把输入延后设定的刻数再输出（1~8）。'), param: T('지연', 'Delay', '遅れ', '延迟') },
    GEAR: { sym: '⚙', name: T('기어', 'Gear', '歯車', '齿轮'), desc: T('회전량을 바꿉니다. 1:2는 절반, 2:1은 두 배, 3:1은 세 배 (최대 100).', 'Changes the turn: 1:2 halves, 2:1 doubles, 3:1 triples (up to 100).', '回転量を変えます。1:2で半分、2:1で2倍、3:1で3倍 (最大100)。', '改变转动量：1:2减半，2:1翻倍，3:1三倍（最高100）。'), param: T('기어비', 'Ratio', 'ギア比', '齿比') },
    SPR: { sym: '↻', name: T('태엽', 'Spring', 'ぜんまい', '发条'), desc: T('입력을 받는 동안 N틱마다 한 번씩 짧게 칩니다 (1~12).', 'While powered, strikes once every N ticks (1–12).', '入力がある間、Nティックごとに一回短く打ちます (1〜12)。', '通电期间每N刻短促地敲一次（1~12）。'), param: T('간격', 'Interval', '間隔', '间隔') },
    TUBE: { sym: '⌒', name: T('진공관', 'Vacuum tube', '真空管', '电子管'), desc: T('입력을 두 배로 키웁니다 (최대 100).', 'Doubles its input (up to 100).', '入力を2倍にします (最大100)。', '把输入放大两倍（最高100）。') },
    SW: { sym: '⌇', name: T('스위치', 'Switch', 'スイッチ', '开关'), desc: T('A로 정한 노드가 1 이상일 때만 신호를 통과시킵니다.', 'Lets the signal through only while the node chosen as A is at least 1.', 'Aに選んだノードが1以上のときだけ信号を通します。', '只有当选作A的节点≥1时才让信号通过。'), param: T('A 입력', 'A input', 'A入力', 'A输入') },
    REL: { sym: '¬', name: T('계전기', 'Relay', 'リレー', '继电器'), desc: T('반대로 냅니다: 100 − 입력. 입력이 없으면 100.', 'Inverts: 100 − input. With no input it puts out 100.', '逆にします：100 − 入力。入力がなければ100。', '反向输出：100 − 输入。没有输入时输出100。') },
    GAUGE: { sym: '◔', name: T('지시계', 'Gauge', 'メーター', '指示表'), desc: T('바늘로 보여 줄 뿐, 신호는 그대로 지나갑니다.', 'Shows the value with a needle; the signal passes unchanged.', '針で見せるだけで、信号はそのまま通ります。', '只用指针显示，信号原样通过。') },
    FUSE: { sym: '≋', name: T('퓨즈', 'Fuse', 'ヒューズ', '保险丝'), desc: T('100을 넘는 입력이 오면 끊고 3틱 뒤 복구합니다. 끊어지면 안전 기록에 남습니다.', 'Cuts out when input goes over 100 and recovers 3 ticks later. A blow is counted against safety.', '100を超える入力で切れ、3ティック後に戻ります。切れると安全記録に残ります。', '输入超过100就断开，3刻后恢复。熔断会记入安全记录。') },
    MIX: { sym: '⊕', name: T('합산기', 'Mixer', 'ミキサー', '合流器'), desc: T('두 입력을 더합니다 (최대 100). 넘쳐도 과열되지 않습니다.', 'Adds two inputs (up to 100). It never overheats.', '二つの入力を足します (最大100)。あふれても過熱しません。', '把两路输入相加（最高100）。超出也不会过热。') },
    TUNE: { sym: '✳', name: T('조율 나사', 'Tuning screw', '調律ねじ', '调校螺丝'), desc: T('1틱 지연을 ±1 조절합니다 (0~2틱).', 'A one-tick delay you can trim by ±1 (0–2 ticks).', '1ティックの遅れを±1調整します (0〜2ティック)。', '1刻延迟，可±1微调（0~2刻）。'), param: T('조율', 'Trim', '調律', '微调') }
  };

  /* faults (spec A2.3) */
  var FAULTS = {
    F1: { name: T('단선', 'Broken wire', '断線', '断线'), clue: T('멀티미터 0, 끊긴 배선. 겉으론 멀쩡해도 자석으로 풀림을 찾을 수 있습니다.', 'Meter reads 0; a wire is cut. If it looks fine, the magnet finds a loose one.', 'テスターが0、配線が切れている。見た目が無事でも、磁石でゆるみが見つかります。', '万用表读数为0，有断线。外表正常时，可以用磁铁找出松动。'), fix: T('배선을 다시 잇습니다 (풀린 선은 떼었다 다시 연결).', 'Reconnect the wire (unhook a loose one and connect it again).', '配線をつなぎ直す (ゆるんだ線は外してつなぎ直す)。', '重新接线（松动的线先拆下再接上）。') },
    F2: { name: T('합선', 'Short circuit', 'ショート', '短路'), clue: T('특정 노드가 100을 넘어 과열, 그을린 엉뚱한 배선.', 'A node goes over 100 and overheats; a scorched stray wire.', 'あるノードが100を超えて過熱、焦げた余計な配線。', '某个节点超过100而过热，有烧焦的多余线路。'), fix: T('엉뚱한 배선을 떼어 냅니다.', 'Remove the stray wire.', '余計な配線を外す。', '拆掉多余的线。') },
    F3: { name: T('기어 마모', 'Worn gear', '歯車の摩耗', '齿轮磨损'), clue: T('청진기에서 걸림음, 회전 −12%.', 'The stethoscope hears a catch; turning at −12%.', '聴診器でひっかかる音、回転−12%。', '听诊器能听到卡顿，转速−12%。'), fix: T('기어를 새것으로 바꿉니다.', 'Fit a new gear.', '歯車を新しいものに替える。', '换一个新齿轮。') },
    F4: { name: T('축전기 누전', 'Leaky capacitor', 'コンデンサーの漏れ', '电容漏电'), clue: T('지연이 2틱 늘어남.', 'Its delay is 2 ticks too long.', '遅れが2ティック長くなる。', '延迟多了2刻。'), fix: T('축전기를 새것으로 바꿉니다.', 'Fit a new capacitor.', 'コンデンサーを新しいものに替える。', '换一个新电容。') },
    F5: { name: T('접점 산화', 'Oxidised contact', '接点の酸化', '触点氧化'), clue: T('돋보기로 변색, 7틱마다 0으로 끊김.', 'Discoloured under the magnifier; drops to 0 every 7 ticks.', 'ルーペで変色、7ティックごとに0に切れる。', '放大镜下变色，每7刻断成0。'), fix: T('부품을 빼고 다시 끼우면 접점이 닦입니다.', 'Take the part out and put one back in — that cleans the contact.', '部品を外してはめ直すと接点がきれいになります。', '拆下零件再装上，触点就擦干净了。') },
    F6: { name: T('태엽 뒤틀림', 'Twisted spring', 'ぜんまいのねじれ', '发条扭曲'), clue: T('간격이 ±2틱씩 불규칙.', 'Its intervals wobble by ±2 ticks.', '間隔が±2ティックずつ不規則。', '间隔不规则，相差±2刻。'), fix: T('태엽을 새것으로 바꿉니다.', 'Fit a new spring.', 'ぜんまいを新しいものに替える。', '换一个新发条。') }
  };

  /* how an output shows itself on the item */
  var SHOWS = {
    hand: T('바늘', 'Hand', '針', '指针'), horn: T('경적', 'Horn', '汽笛', '汽笛'), speaker: T('스피커', 'Speaker', 'スピーカー', '喇叭'),
    bell: T('종', 'Bell', '鐘', '铃'), motor: T('모터', 'Motor', 'モーター', '马达'), pop: T('튀어오름', 'Pop-up', '飛び出し', '弹起'),
    needle: T('바늘', 'Needle', '針', '针'), lamp: T('등', 'Lamp', 'ランプ', '灯'), shutter: T('셔터', 'Shutter', 'シャッター', '快门'),
    coin: T('동전', 'Coin', '硬貨', '硬币'), stamp: T('도장', 'Stamp', 'スタンプ', '印章'), heater: T('히터', 'Heater', 'ヒーター', '加热器'),
    pump: T('펌프', 'Pump', 'ポンプ', '水泵'), pendulum: T('진자', 'Pendulum', '振り子', '钟摆'), lid: T('뚜껑', 'Lid', 'ふた', '盖子')
  };

  var ACH = {
    FIRST_FIX: { name: T('첫 수리', 'First Fix', '初めての修理', '第一次修理'), desc: T('물건을 처음으로 고쳐 돌려주었다', 'Hand back your first repair', '初めてものを直して返した', '第一次把修好的东西交还'), },
    SPRING: { name: T('봄의 공구', 'Spring Tools', '春の道具', '春之工具'), desc: T('봄 의뢰 8건 완료', 'Finish all 8 spring jobs', '春の依頼8件を完了', '完成春季全部8件委托') },
    SUMMER: { name: T('여름의 공구', 'Summer Tools', '夏の道具', '夏之工具'), desc: T('여름 의뢰 8건 완료', 'Finish all 8 summer jobs', '夏の依頼8件を完了', '完成夏季全部8件委托') },
    AUTUMN: { name: T('가을의 공구', 'Autumn Tools', '秋の道具', '秋之工具'), desc: T('가을 의뢰 8건 완료', 'Finish all 8 autumn jobs', '秋の依頼8件を完了', '完成秋季全部8件委托') },
    WINTER: { name: T('겨울의 공구', 'Winter Tools', '冬の道具', '冬之工具'), desc: T('겨울 의뢰 8건 완료', 'Finish all 8 winter jobs', '冬の依頼8件を完了', '完成冬季全部8件委托') },
    ALL_STARS: { name: T('장인', 'Master Craftsman', '名工', '工匠'), desc: T('32건 모두 ★★★', 'All 32 repairs at ★★★', '32件すべて★★★', '32件全部★★★') },
    MEMORY_16: { name: T('기억 수집가', 'Memory Keeper', '記憶の収集家', '记忆收藏家'), desc: T('기억 16편', 'Collect 16 memories', '記憶を16編', '收集16篇记忆') },
    MEMORY_32: { name: T('마을의 기억', 'The Village’s Memory', '村の記憶', '村庄的记忆'), desc: T('기억 32편', 'Collect 32 memories', '記憶を32編', '收集32篇记忆') },
    NO_REPLACE_10: { name: T('한 번에 딱', 'Right the First Time', '一発で', '一次到位'), desc: T('부품 교체 없이 10건 수리', 'Finish 10 repairs without swapping a part you placed', '部品交換なしで10件修理', '不更换零件完成10件修理') },
    MEASURE_FIRST: { name: T('두 번 재고 한 번 자르기', 'Measure Twice, Cut Once', '二度測って一度切る', '量两次，切一次'), desc: T('측정만으로 원인을 찾아, 첫 시험 작동에 성공', 'Measure first, then pass on your very first test run', '測るだけで原因を見つけ、最初の試運転で成功', '先测量找原因，第一次试运行就成功') },
    HIDDEN_1: { name: T('첫 공구함', 'The First Toolbox', '最初の道具箱', '第一个工具箱'), desc: T('비밀 의뢰 H1 완료', 'Finish secret job H1', 'ひみつの依頼H1を完了', '完成秘密委托H1') },
    HIDDEN_2: { name: T('등대의 편지', 'The Lighthouse Letter', '灯台の手紙', '灯塔的信'), desc: T('비밀 의뢰 H2 완료', 'Finish secret job H2', 'ひみつの依頼H2を完了', '完成秘密委托H2') },
    MOTHER: { name: T('다시 흐르는 시간', 'Time Flows Again', 'ふたたび流れる時間', '时间再次流动'), desc: T('어머니의 벽시계를 고쳤다', 'Fix Mother’s wall clock', '母の壁時計を直した', '修好了母亲的挂钟') },
    ASSIST: { name: T('함께 고치기', 'Fixing Together', 'いっしょに直す', '一起修'), desc: T('보조 모드로 한 건 수리', 'Finish a repair with the assist budget', '補助モードで1件修理', '用辅助模式完成一件修理') }
  };

  var LI = { ko: 0, en: 1, ja: 2, zh: 3 };
  var lang = 'ko';
  function detect() {
    var nav = (root.navigator && (root.navigator.language || '')) || '';
    nav = nav.toLowerCase();
    if (nav.indexOf('ko') === 0) return 'ko';
    if (nav.indexOf('ja') === 0) return 'ja';
    if (nav.indexOf('zh') === 0) return 'zh';
    return nav ? 'en' : 'ko';
  }
  function pick(arr) { if (!arr) return ''; var v = arr[LI[lang]]; return v == null || v === '' && lang !== 'ko' ? arr[1] || arr[0] : v; }
  function fill(s, vars) { return vars ? s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }) : s; }
  function t(key, vars) { return fill(pick(S[key]) || key, vars); }

  root.TS_I18N = {
    LANGS: LANGS, S: S, PARTS: PARTS, FAULTS: FAULTS, SHOWS: SHOWS, ACH: ACH,
    t: t, pick: pick, fill: fill, detect: detect,
    set: function (l) { if (LI[l] != null) lang = l; if (root.document) root.document.documentElement.lang = l === 'zh' ? 'zh-CN' : l; },
    get: function () { return lang; }, index: function () { return LI[lang]; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
