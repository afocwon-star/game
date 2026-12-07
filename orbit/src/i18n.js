/* NEXI'S MARBLE ORBIT — interface strings (ko / en / ja / zh). Stage names and Nexi's stage lines live in stages.js. */
(function (root) {
  'use strict';
  function T(ko, en, ja, zh) { return [ko, en, ja, zh]; }
  var LANGS = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh', '简体中文']];
  var LI = { ko: 0, en: 1, ja: 2, zh: 3 }, lang = 'ko';

  var S = {
    title: T('넥시의 구슬 궤도', 'Nexi’s Marble Orbit', 'ネクシのビー玉オービット', '妮希的弹珠轨道'),
    titleSub: T('장치를 놓고, 구슬을 굴려, 출구까지', 'Place devices, roll the marble, reach the exit', '装置を置いて、ビー玉を転がし、出口まで', '摆放装置，滚动弹珠，抵达出口'),
    play: T('시작', 'Play', 'はじめる', '开始'), cont: T('이어하기', 'Continue', '続きから', '继续'),
    sandbox: T('샌드박스', 'Sandbox', 'サンドボックス', '沙盒'), challenge: T('주간 도전', 'Weekly challenge', '週間チャレンジ', '每周挑战'), editor: T('에디터', 'Editor', 'エディター', '编辑器'),
    settings: T('설정', 'Settings', '設定', '设置'), achievements: T('업적', 'Achievements', '実績', '成就'), records: T('기록', 'Records', '記録', '记录'), guide: T('플레이 방법', 'How to play', '遊び方', '玩法'),
    back: T('돌아가기', 'Back', '戻る', '返回'), close: T('닫기', 'Close', '閉じる', '关闭'), cancel: T('취소', 'Cancel', 'キャンセル', '取消'), ok: T('확인', 'OK', 'OK', '确定'),
    toTitle: T('타이틀로', 'Title screen', 'タイトルへ', '返回标题'),
    edition: T('판', 'Edition', '版', '版本'), edFull: T('정식판 (웹)', 'Full game (web)', '製品版 (Web)', '正式版（网页）'), edDemo: T('무료 체험판', 'Free trial', '無料体験版', '免费试玩版'),
    playTime: T('플레이 {t}', 'Played {t}', 'プレイ {t}', '游玩 {t}'),
    starsN: T('별 {n} / {m}', '{n} / {m} stars', '星 {n} / {m}', '星 {n} / {m}'),

    // zones
    zoneN: T('{n}구역', 'Zone {n}', '{n}区', '第{n}区'),
    zone1: T('입문 실험실', 'The Beginner Lab', '入門ラボ', '入门实验室'), zone2: T('중력 구역', 'The Gravity Wing', '重力区画', '重力区'),
    zone3: T('포털 구역', 'The Portal Wing', 'ポータル区画', '传送门区'), zone4: T('기계 구역', 'The Machine Wing', '機械区画', '机械区'),
    zoneNew: T('새 장치: {d}', 'New: {d}', '新装置：{d}', '新装置：{d}'),
    zoneLock: T('{z} 스테이지 8개를 깨면 열려요', 'Clear 8 stages of {z} to open', '{z}を8ステージクリアで解放', '通关{z}的8个关卡后开启'),
    stageLock: T('앞 스테이지를 깨면 열려요', 'Clear the one before to open', '前のステージをクリアで解放', '通关前一关后开启'),
    fullOnly: T('본편에서 열립니다', 'Opens in the full game', '製品版で解放されます', '正式版中开启'),
    chooseZone: T('구역 선택', 'Choose a zone', 'エリア選択', '选择区域'), chooseStage: T('스테이지 선택', 'Choose a stage', 'ステージ選択', '选择关卡'),

    // play
    budget: T('예산', 'Budget', '予算', '预算'), used: T('사용', 'Used', '使用', '已用'),
    budgetLine: T('예산 {b} · 사용 {u}', 'Budget {b} · used {u}', '予算 {b}・使用 {u}', '预算 {b} · 已用 {u}'),
    starsLine: T('별 {n}·3', 'Stars {n}/3', '星 {n}/3', '星 {n}/3'),
    run: T('실행', 'Run', '実行', '运行'), stop: T('정지', 'Stop', '停止', '停止'), undo: T('되돌리기', 'Undo', '元に戻す', '撤销'), clearAll: T('전체 지우기', 'Clear all', '全部消す', '全部清除'),
    speed: T('속도 {s}x', 'Speed {s}x', '速度 {s}x', '速度 {s}x'), skip: T('끝으로', 'To the end', '最後まで', '跳到最后'),
    rotL: T('왼쪽으로 돌리기', 'Turn left', '左に回す', '向左转'), rotR: T('오른쪽으로 돌리기', 'Turn right', '右に回す', '向右转'), remove: T('치우기', 'Remove', '取り除く', '移除'),
    strength: T('세기', 'Strength', '強さ', '强度'), polarity: T('당김/밀어냄', 'Pull / push', '引く／押す', '吸引／推开'),
    sLow: T('약', 'Low', '弱', '弱'), sMid: T('중', 'Mid', '中', '中'), sHigh: T('강', 'High', '強', '强'), attract: T('당김', 'Pull', '引く', '吸引'), repel: T('밀어냄', 'Push', '押す', '推开'),
    zoom: T('확대', 'Zoom', '拡大', '放大'), gridT: T('격자', 'Grid', 'グリッド', '网格'),
    overBudget: T('예산을 넘어서 더 놓을 수 없어요', 'That would go over budget', '予算を超えるので置けない', '会超出预算，无法放置'),
    maxDev: T('이 스테이지는 장치를 {n}개만 놓을 수 있어요', 'This stage allows only {n} device', 'このステージは装置を{n}個だけ置ける', '本关只能放{n}个装置'),
    cantHere: T('여기에는 놓을 수 없어요', 'Can’t go here', 'ここには置けない', '这里不能放'),
    pickDevice: T('장치를 고르고 화면을 눌러 놓으세요', 'Pick a device, then tap the room to place it', '装置を選んで、部屋をタップして置こう', '选择装置后点击房间放置'),
    placing: T('{d} — 놓을 곳을 누르세요', '{d} — tap where it goes', '{d} — 置く場所をタップ', '{d} — 点击要放的位置'),
    fixedDev: T('고정된 장치예요', 'This one is fixed', '固定された装置です', '这是固定装置'),
    portalOdd: T('포털은 두 개가 한 쌍이에요. 짝이 없는 포털은 꺼져 있어요', 'Portals work in pairs. A portal without a twin stays dark', 'ポータルはふたつで一組。相手のいないポータルは消えたまま', '传送门成对使用。没有配对的传送门不会亮'),
    runningLock: T('실행 중에는 배치할 수 없어요. 정지를 누르세요', 'You can’t build while it runs. Press Stop', '実行中は置けない。停止を押して', '运行中无法摆放，请按停止'),
    failOut: T('구슬이 밖으로 나갔습니다', 'The marble left the room', 'ビー玉が外に出た', '弹珠飞出了房间'),
    failStuck: T('구슬이 멈췄습니다', 'The marble stopped', 'ビー玉が止まった', '弹珠停住了'),
    failTimeout: T('궤도가 끝나지 않았습니다', 'The orbit never ended', '軌道が終わらなかった', '轨道没有结束'),
    tooFast: T('너무 빨라서 출구가 튕겨 냈어요', 'Too fast — the exit threw it back', '速すぎて出口がはじいた', '太快了，出口把它弹了回去'),
    starGot: T('별!', 'Star!', '星！', '星！'),

    // result
    cleared: T('출구 도착!', 'Exit reached!', '出口に到着！', '抵达出口！'),
    r1: T('출구 도달', 'Reach the exit', '出口に到達', '抵达出口'), r2: T('장치 비용 {n} 이하', 'Device cost {n} or less', '装置コスト{n}以下', '装置花费不超过{n}'), r3: T('숨은 별 3개', 'All 3 hidden stars', '隠れ星3つ', '3颗隐藏星'),
    costN: T('비용 {n}', 'Cost {n}', 'コスト {n}', '花费 {n}'), timeN: T('{s}초', '{s} s', '{s}秒', '{s}秒'),
    best: T('최소 비용 {c} · 최단 {s}초', 'Lowest cost {c} · fastest {s} s', '最小コスト {c}・最短 {s}秒', '最低花费 {c} · 最快 {s}秒'),
    pathHash: T('경로 해시', 'Path hash', '経路ハッシュ', '路径哈希'),
    sameRoute: T('예전에 낸 길과 같은 경로예요', 'Same route as one of yours before', '前に通った道と同じ経路', '与你以前的路线相同'),
    newRoute: T('새로운 경로!', 'A new route!', '新しい経路！', '新路线！'),
    shareCode: T('공유 코드', 'Share code', '共有コード', '分享码'), copy: T('복사', 'Copy', 'コピー', '复制'), copied: T('복사했어요', 'Copied', 'コピーしました', '已复制'),
    next: T('다음', 'Next', '次へ', '下一关'), retry: T('다시 고치기', 'Back to building', '組み立てに戻る', '回去修改'), stageList: T('스테이지 목록', 'Stage list', 'ステージ一覧', '关卡列表'),
    keepStars: T('별은 본편에서도 그대로 이어집니다', 'Your stars carry over to the full game', '集めた星は製品版にそのまま引き継がれます', '收集的星星会延续到正式版'),

    // share code import
    importCode: T('코드 가져오기', 'Import a code', 'コードを読み込む', '导入代码'), importPh: T('N04-… 코드를 붙여 넣으세요', 'Paste an N04-… code', 'N04-…のコードを貼りつけて', '粘贴 N04-… 代码'),
    importBad: T('코드를 읽을 수 없어요', 'That code can’t be read', 'コードを読めません', '无法读取此代码'),
    importOther: T('다른 스테이지의 코드예요: {s}', 'That code is for stage {s}', '別のステージのコードです：{s}', '这是关卡{s}的代码'),
    importDropped: T('{n}개는 이 스테이지에서 쓸 수 없어 빼고 불러왔어요', '{n} device(s) can’t be used here and were left out', '{n}個はここで使えないので除いて読み込みました', '有{n}个装置在此无法使用，已略过'),
    importTrial: T('본편에서 열리는 장치는 빼고 불러왔어요', 'Devices from the full game were left out', '製品版の装置は除いて読み込みました', '已略过正式版的装置'),
    importOk: T('불러왔어요', 'Loaded', '読み込みました', '已载入'),

    // sandbox · challenge · editor
    sandboxSub: T('예산 없이 마음껏. 기록은 남지 않아요', 'No budget, no records — just play', '予算なし、記録なし。好きなだけ', '无预算、无记录，尽情玩'),
    challengeSub: T('이번 주 도전 5개. 정해진 비용 안에서 출구까지', 'This week’s five. Reach the exit within the cost limit', '今週の5問。決められたコスト内で出口へ', '本周五题。在限定花费内抵达出口'),
    challengeWeek: T('{w} 주', 'Week {w}', '{w}週', '第{w}周'), challengeLimit: T('비용 {n} 이하', 'Cost ≤ {n}', 'コスト{n}以下', '花费≤{n}'),
    challengeDone: T('도전 성공', 'Challenge cleared', 'チャレンジ成功', '挑战成功'),
    mine: T('내 스테이지', 'My stages', 'マイステージ', '我的关卡'), newStage: T('새 스테이지', 'New stage', '新しいステージ', '新关卡'),
    edTerrain: T('지형', 'Terrain', '地形', '地形'), edDevices: T('장치', 'Devices', '装置', '装置'), edWall: T('벽', 'Wall', '壁', '墙'), edStart: T('시작점', 'Start', 'スタート', '起点'),
    edExit: T('출구', 'Exit', '出口', '出口'), edStar: T('별', 'Star', '星', '星'), edErase: T('지우기', 'Erase', '消す', '擦除'), edTest: T('테스트 실행', 'Test run', 'テスト実行', '测试运行'),
    edBudget: T('예산 {n}', 'Budget {n}', '予算 {n}', '预算 {n}'), edSave: T('저장', 'Save', '保存', '保存'), edSaved: T('저장했어요', 'Saved', '保存しました', '已保存'),
    edName: T('이름', 'Name', '名前', '名称'), edDelete: T('삭제', 'Delete', '削除', '删除'), edDeleteAsk: T('이 스테이지를 지울까요?', 'Delete this stage?', 'このステージを消しますか？', '删除此关卡？'),
    edSlots: T('슬롯 {n} / {m}', 'Slots {n} / {m}', 'スロット {n} / {m}', '栏位 {n} / {m}'), edFull: T('슬롯이 가득 찼어요', 'All slots are full', 'スロットがいっぱいです', '栏位已满'),
    edExport: T('스테이지 코드 내보내기', 'Export stage code', 'ステージコードを書き出す', '导出关卡代码'), edImport: T('스테이지 코드 가져오기', 'Import stage code', 'ステージコードを読み込む', '导入关卡代码'),
    edWallHelp: T('누른 곳에서 끌어서 벽을 그려요', 'Press and drag to draw a wall', '押したままドラッグで壁を描く', '按住拖动来画墙'),
    edNeedExit: T('출구를 놓아야 저장할 수 있어요', 'Place an exit before saving', '保存するには出口を置いてください', '放置出口后才能保存'),
    edMaxStars: T('별은 {n}개까지예요', 'Up to {n} stars', '星は{n}個まで', '最多{n}颗星'),
    untitled: T('이름 없는 스테이지', 'Untitled stage', '名前のないステージ', '未命名关卡'),

    // gate (spec A1.5.2 — three fixed lines)
    gateTitle: T('{z} · {n}', '{z} · {n}', '{z}・{n}', '{z} · {n}'),
    gateCleared: T('1-10 클리어 · 별 {s} / 30', '1-10 cleared · {s} / 30 stars', '1-10 クリア・星 {s} / 30', '1-10 通关 · 星 {s} / 30'),
    gateL1: T('여기까지가 무료 체험입니다.', 'This is where the free trial ends.', 'ここまでが無料体験です。', '免费试玩到此为止。'),
    gateL2: T('본편에서는 스테이지 38개와 스프링·포털·중력 등 장치 7종, 에디터를 사용할 수 있습니다.', 'The full game adds 38 stages, 7 more devices such as springs, portals and gravity, and the editor.', '製品版では、ステージ38個とバネ・ポータル・重力など装置7種、エディターが使えます。', '正式版可使用38个关卡、弹簧·传送门·重力等7种装置以及编辑器。'),
    gateL3: T('한 번 결제하면 계속 플레이할 수 있습니다. 광고와 추가 결제는 없습니다.', 'Pay once and keep playing. No ads, no extra purchases.', '一度の購入でずっと遊べます。広告や追加課金はありません。', '一次购买即可一直玩。没有广告，也没有额外付费。'),
    gateBuy: T('본편 잠금 해제 {p}', 'Unlock the full game {p}', '製品版を解放 {p}', '解锁正式版 {p}'),
    gateReplay: T('1구역 다시', 'Zone 1 again', '1区をもう一度', '重玩第1区'), gateLater: T('나중에', 'Later', 'あとで', '以后再说'),
    gateRestore: T('이미 구매했다면 구매 복원', 'Already bought it? Restore purchase', '購入済みなら購入を復元', '已购买？恢复购买'),
    storeTitle: T('본편 잠금 해제', 'Unlock the full game', '製品版を解放', '解锁正式版'),
    storeIncl: T('스테이지 48 · 장치 10종 · 샌드박스 10 · 에디터 · 주간 도전 5 · 별 144', '48 stages · 10 devices · 10 sandbox rooms · editor · 5 weekly challenges · 144 stars', 'ステージ48・装置10種・サンドボックス10・エディター・週間チャレンジ5・星144', '48个关卡 · 10种装置 · 10个沙盒 · 编辑器 · 5个每周挑战 · 144颗星'),
    storeBuy: T('구매 {p}', 'Buy {p}', '購入 {p}', '购买 {p}'), storeRestore: T('구매 복원', 'Restore purchase', '購入を復元', '恢复购买'),
    storeNA: T('이 체험판에는 아직 결제가 연결되어 있지 않아요. 정식판은 웹에서 무료로 열려 있어요.', 'No store is connected to this trial yet. The full web edition is free to play.', 'この体験版にはまだ決済がありません。製品版はWebで無料で遊べます。', '此试玩版尚未接入支付。完整网页版可免费游玩。'),
    storeOpenFull: T('정식판 열기', 'Open the full edition', '製品版を開く', '打开正式版'),
    restoreNone: T('복원할 구매가 없어요', 'No purchase to restore', '復元できる購入がありません', '没有可恢复的购买'), restoreOk: T('본편이 열렸어요!', 'The full game is open!', '製品版が開きました！', '正式版已开启！'),
    demoHasFull: T('이 저장에는 본편 기록이 있어요. 정식판에서 이어서 할 수 있어요.', 'This save has full-game progress. Continue it in the full edition.', 'このセーブには製品版の記録があります。製品版で続けられます。', '此存档含有正式版进度，可在正式版中继续。'),
    pendingAch: T('본편에서 받을 업적 {n}개', '{n} achievement(s) waiting for the full game', '製品版で受け取る実績 {n}個', '{n}个成就将在正式版发放'),
    achAdopted: T('체험판에서 달성한 업적 {n}개를 받았어요', 'Granted {n} achievement(s) earned in the trial', '体験版で達成した実績を{n}個受け取りました', '已发放试玩版达成的{n}个成就'),

    // settings
    language: T('언어', 'Language', '言語', '语言'), textSize: T('글자 크기', 'Text size', '文字サイズ', '文字大小'),
    playSpeed: T('재생 속도', 'Playback speed', '再生速度', '回放速度'), trailCount: T('궤적 잔상', 'Trail after-images', '軌跡の残像', '轨迹残影'),
    reduceMotion: T('모션 줄이기 (기본 재생 0.25배)', 'Reduce motion (playback 0.25× by default)', 'モーションを減らす（再生0.25倍）', '减少动态（默认0.25倍回放）'),
    grid: T('격자 보기', 'Show grid', 'グリッド表示', '显示网格'), sound: T('효과음', 'Sound effects', '効果音', '音效'), music: T('음악', 'Music', '音楽', '音乐'), volume: T('음량', 'Volume', '音量', '音量'),
    on: T('켜기', 'On', 'オン', '开'), off: T('끄기', 'Off', 'オフ', '关'),
    resetSave: T('기록 지우기', 'Reset progress', '記録を消す', '清除记录'), resetAsk: T('모든 기록과 별을 지울까요? 되돌릴 수 없어요. (구매는 그대로)', 'Erase all records and stars? This can’t be undone. (Purchases stay.)', 'すべての記録と星を消しますか？元に戻せません。（購入はそのまま）', '清除所有记录和星星？无法恢复。（购买保留）'),
    resetDone: T('기록을 지웠어요', 'Progress reset', '記録を消しました', '记录已清除'),
    saveWarn: T('이 브라우저는 저장을 막고 있어요. 창을 닫으면 기록이 사라져요.', 'This browser blocks saving. Records vanish when you close it.', 'このブラウザは保存できません。閉じると記録が消えます。', '此浏览器禁止保存，关闭后记录会消失。'),
    saveRecovered: T('저장 파일이 손상되어 백업에서 복구했어요', 'The save was damaged; restored from the backup', 'セーブが壊れていたのでバックアップから復元しました', '存档损坏，已从备份恢复'),
    saveCorrupt: T('저장 파일이 손상되어 새로 시작해요 (손상된 파일은 따로 보관)', 'The save was damaged; starting fresh (the damaged copy is kept)', 'セーブが壊れていたので新しく始めます（壊れたファイルは保管）', '存档损坏，重新开始（损坏文件已另存）'),

    // how to play
    how1: T('장치함에서 장치를 고르고, 방을 눌러 놓아요. 놓은 장치를 누르면 돌리거나 치울 수 있어요.', 'Pick a device from the tray, then tap the room to place it. Tap a placed device to turn or remove it.', '装置箱から装置を選び、部屋をタップして置こう。置いた装置をタップすると回したり外したりできる。', '从装置箱选择装置，点击房间放置。点一下已放的装置可以旋转或移除。'),
    how2: T('실행을 누르면 구슬이 굴러가요. 같은 배치면 언제나 같은 궤도가 나와요.', 'Press Run and the marble rolls. The same layout always gives the same orbit.', '実行を押すとビー玉が転がる。同じ配置なら、いつも同じ軌道になる。', '按运行，弹珠就会滚动。同样的摆法永远得到同样的轨道。'),
    how3: T('실패하면 구슬이 처음 벗어난 곳에 점이 찍혀요. 그 근처를 고쳐 보세요. 횟수 제한도, 시간 제한도 없어요.', 'If it fails, a dot marks where the marble first went astray. Fix things near it. No limit on tries or time.', '失敗すると、ビー玉が最初にそれた場所に点がつく。その近くを直してみよう。回数も時間も制限なし。', '失败时，弹珠最初偏离的地方会标一个点。在附近修改吧。不限次数，也不限时间。'),
    how4: T('★1 출구 도착 · ★2 예산보다 2 이상 아끼기 · ★3 숨은 별 3개를 모으고 도착', '★1 reach the exit · ★2 spend at least 2 under budget · ★3 collect the 3 hidden stars on the way', '★1 出口に到着・★2 予算より2以上節約・★3 隠れ星を3つ集めて到着', '★1 抵达出口 · ★2 比预算至少省2 · ★3 收集3颗隐藏星后抵达'),
    how5: T('출구는 너무 빠른 구슬을 튕겨 내요. 공유 코드로 친구와 같은 스테이지의 다른 해법을 비교해 보세요.', 'The exit throws back marbles that are too fast. Trade share codes to compare other solutions to the same stage.', '出口は速すぎるビー玉をはじく。共有コードで、同じステージの別の解き方を友だちと比べよう。', '出口会弹回太快的弹珠。用分享码和朋友比较同一关的不同解法。'),
    keys: T('키보드: 1~9 장치 · Q/E 돌리기 · 방향키 1px 이동 · Delete 치우기 · Space 실행/정지 · Ctrl+Z 되돌리기 · Esc 선택 해제', 'Keys: 1–9 device · Q/E turn · arrows move 1 px · Delete remove · Space run/stop · Ctrl+Z undo · Esc deselect', 'キー：1〜9 装置・Q/E 回転・矢印 1px移動・Delete 外す・Space 実行/停止・Ctrl+Z 元に戻す・Esc 選択解除', '按键：1~9 装置 · Q/E 旋转 · 方向键 移动1像素 · Delete 移除 · Space 运行/停止 · Ctrl+Z 撤销 · Esc 取消选择'),

    // records
    recStars: T('모은 별', 'Stars', '集めた星', '已收集的星'), recCleared: T('클리어한 스테이지', 'Stages cleared', 'クリアしたステージ', '已通关关卡'),
    recMin: T('최소 비용 기록', 'Lowest-cost records', '最小コスト記録', '最低花费记录'), recRuns: T('실행 횟수', 'Runs', '実行回数', '运行次数'),
    recChallenges: T('도전 성공', 'Challenges cleared', 'チャレンジ成功', '挑战成功'),
    achHidden: T('숨겨진 업적', 'Hidden achievement', '隠し実績', '隐藏成就'), achGot: T('업적 달성', 'Achievement', '実績達成', '达成成就'),
    newBest: T('새 기록!', 'New best!', '新記録！', '新纪录！'),

    // misc
    nexiName: T('넥시', 'Nexi', 'ネクシ', '妮希'),
    rotateHint: T('기기를 가로로 돌리면 방이 더 크게 보여요', 'Turn your device sideways for a bigger room', '端末を横にすると部屋が大きく見えます', '横过设备，房间会显示得更大'),
    zoneProgress: T('클리어 {n} / 12', 'Cleared {n} / 12', 'クリア {n} / 12', '通关 {n} / 12'),
    unlimited: T('무제한', 'Unlimited', '無制限', '无限'),
    noRecord: T('아직 기록이 없어요', 'No records yet', 'まだ記録がありません', '还没有记录'),
    challengeNone: T('이번 주 도전을 준비하지 못했어요', 'No challenges this week', '今週のチャレンジはありません', '本周没有挑战'),
    challengeBest: T('최소 비용 {c}', 'Best cost {c}', '最小コスト {c}', '最低花费 {c}'),
    overLimit: T('도착했지만 비용 {n} 이하여야 성공이에요', 'You made it, but the cost must be {n} or less', '到着したけど、コスト{n}以下で成功です', '到达了，但花费需不超过{n}才算成功'),
    edVel: T('발사 속도', 'Launch', '発射速度', '发射速度'),
    edTestHint: T('테스트에서 출구에 도착해야 공유할 수 있어요', 'Reach the exit in a test run before sharing', 'テストで出口に着いたら共有できます', '测试中抵达出口后才能分享'),
    copyFail: T('복사하지 못했어요. 직접 선택해 복사하세요', 'Couldn’t copy — select it and copy', 'コピーできませんでした。選択してコピーしてください', '复制失败，请手动选择复制'),
    updateReady: T('새 버전이 준비됐어요. 다시 열면 적용돼요', 'An update is ready — reopen to apply it', '新しいバージョンの準備ができました。開き直すと反映されます', '新版本已就绪，重新打开即可应用'),
    offlineReady: T('이제 오프라인에서도 플레이할 수 있어요', 'Ready to play offline', 'オフラインでも遊べます', '现在可以离线游玩')
  };

  /* the 10 devices: name + one line (spec A2.3) */
  var DEV = {
    D_RAMP: { name: T('경사로', 'Ramp', 'スロープ', '斜坡'), d: T('기울일 수 있는 고정 경사면', 'A fixed slope you can tilt', '傾けられる固定の斜面', '可倾斜的固定斜面') },
    D_PLATFORM: { name: T('받침대', 'Platform', '台', '平台'), d: T('수평으로만 놓이는 받침', 'A flat support that stays level', '水平にだけ置ける台', '只能水平放置的平台') },
    D_MIRROR: { name: T('반사판', 'Mirror', '反射板', '反射板'), d: T('속도를 잃지 않고 튕겨 냄 (반발 1.0)', 'Bounces without losing speed (restitution 1.0)', '速さを失わずに跳ね返す（反発1.0）', '反弹且不减速（反弹系数1.0）') },
    D_GRAV_FLIP: { name: T('중력 반전 패드', 'Flip Pad', '重力反転パッド', '重力反转垫'), d: T('닿으면 3초 동안 중력이 위로', 'Touch it and gravity points up for 3 s', '触れると3秒間、重力が上向きに', '碰到后3秒内重力朝上') },
    D_GRAV_WELL: { name: T('중력장', 'Gravity Well', '重力場', '重力场'), d: T('반경 140 안에서 당기거나 밀어냄. 세기 3단계', 'Pulls or pushes within 140. Three strengths', '半径140内で引くか押す。強さ3段階', '在半径140内吸引或推开，强度3级') },
    D_PORTAL: { name: T('포털', 'Portal', 'ポータル', '传送门'), d: T('두 개가 한 쌍. 속도는 그대로, 방향은 나오는 포털 쪽으로', 'Work in pairs. Speed kept, direction follows the exit portal', 'ふたつで一組。速さはそのまま、向きは出口側へ', '成对使用。速度不变，方向随出口') },
    D_SLOW: { name: T('감속 타일', 'Slow Tile', '減速タイル', '减速块'), d: T('들어가면 속도 절반, 2초 동안 느리게', 'Halves the speed on entry, slow for 2 s', '入ると速さ半分、2秒間ゆっくり', '进入时速度减半，2秒内保持缓慢') },
    D_FAN: { name: T('송풍기', 'Fan', '送風機', '送风机'), d: T('바람이 닿는 동안 한 방향으로 밀어냄', 'Pushes one way while you’re in its wind', '風の中にいるあいだ一方向に押す', '在风中时朝一个方向推') },
    D_MAGNET: { name: T('자석', 'Magnet', '磁石', '磁铁'), d: T('반경 100 안에서 가까울수록 세게 끌어당김', 'Pulls within 100, harder up close', '半径100内で近いほど強く引く', '在半径100内越近吸得越强') },
    D_SPRING: { name: T('스프링', 'Spring', 'バネ', '弹簧'), d: T('앞면에 닿으면 힘껏 튕겨 냄 (반발 1.4)', 'Hit its face and it throws you hard (restitution 1.4)', '表側に当たると強く跳ね返す（反発1.4）', '撞到正面会被用力弹开（反弹系数1.4）') }
  };

  var ACH = {
    FIRST_CLEAR: { name: T('첫 궤도', 'First Orbit', 'はじめての軌道', '第一条轨道'), d: T('1-01 클리어', 'Clear 1-01', '1-01クリア', '通关1-01') },
    ZONE1: { name: T('입문 실험실', 'Beginner Lab', '入門ラボ', '入门实验室'), d: T('1구역 12스테이지 클리어', 'Clear all 12 stages of zone 1', '1区の12ステージをクリア', '通关第1区全部12关') },
    ZONE2: { name: T('중력 구역', 'Gravity Wing', '重力区画', '重力区'), d: T('2구역 12스테이지 클리어', 'Clear all 12 stages of zone 2', '2区の12ステージをクリア', '通关第2区全部12关') },
    ZONE3: { name: T('포털 구역', 'Portal Wing', 'ポータル区画', '传送门区'), d: T('3구역 12스테이지 클리어', 'Clear all 12 stages of zone 3', '3区の12ステージをクリア', '通关第3区全部12关') },
    ZONE4: { name: T('기계 구역', 'Machine Wing', '機械区画', '机械区'), d: T('4구역 12스테이지 클리어', 'Clear all 12 stages of zone 4', '4区の12ステージをクリア', '通关第4区全部12关') },
    STARS_48: { name: T('별 사냥꾼', 'Star Hunter', '星ハンター', '猎星人'), d: T('별 48개', 'Collect 48 stars', '星を48個', '收集48颗星') },
    STARS_144: { name: T('모든 별', 'Every Star', 'すべての星', '所有星星'), d: T('별 144개', 'Collect all 144 stars', '星を144個', '收集全部144颗星') },
    MIN_10: { name: T('최소한으로', 'Bare Minimum', '最小限で', '极简主义'), d: T('10스테이지를 해법 기준 최소 비용 이하로 클리어', 'Clear 10 stages at or under the known lowest cost', '10ステージを既知の最小コスト以下でクリア', '以不超过已知最低花费通关10关') },
    EDITOR: { name: T('발명가', 'Inventor', '発明家', '发明家'), d: T('내 스테이지 5개 저장', 'Save 5 stages of your own', 'マイステージを5個保存', '保存5个自制关卡') },
    SHARE: { name: T('공유', 'Sharing', '共有', '分享'), d: T('공유 코드 내보내기 1회', 'Export a share code', '共有コードを書き出す', '导出一次分享码') },
    CHALLENGE_5: { name: T('도전자', 'Challenger', '挑戦者', '挑战者'), d: T('주간 도전 5개 성공', 'Clear 5 weekly challenges', '週間チャレンジを5つ成功', '成功完成5个每周挑战') },
    ONE_DEVICE: { name: T('장치 하나로', 'With One Device', '装置ひとつで', '一个装置'), d: T('장치 1개로 클리어 (장치 하나 스테이지 제외)', 'Clear with a single device (not on one-device stages)', '装置1つでクリア（装置ひとつのステージを除く）', '仅用1个装置通关（单装置关卡除外）') },
    NO_MIRROR: { name: T('반사 없이', 'No Mirrors', '反射なし', '不用反射'), d: T('반사판 없이 12스테이지 클리어', 'Clear 12 stages without a mirror', '反射板なしで12ステージクリア', '不用反射板通关12关') },
    LONG_TRAIL: { name: T('20초 비행', '20-Second Flight', '20秒の飛行', '20秒飞行'), d: T('한 번 실행에 20초 이상 굴러서 도착', 'Reach the exit after rolling 20 s or more', '一度の実行で20秒以上転がって到着', '一次运行滚动20秒以上后抵达') }
  };

  /* Nexi's reactions (with the 48 stage lines in stages.js: 60 lines, spec A3.1) */
  var NEXI = {
    clear: [T('해냈어요! 이 궤도, 마음에 들어요.', 'You did it! I like this orbit.', 'やったね！この軌道、好き。', '成功了！我喜欢这条轨道。'), T('같은 배치면 몇 번이고 똑같이 굴러요. 신기하죠?', 'Same layout, same roll, every time. Neat, right?', '同じ配置なら何度でも同じ。ふしぎでしょ？', '同样的摆法，每次都一样滚。很神奇吧？'), T('출구가 반가워하네요.', 'The exit looks happy to see you.', '出口がうれしそう。', '出口好像很高兴见到你。'), T('다음 방은 조금 더 어려워요.', 'The next room is a little harder.', '次の部屋はもう少しむずかしいよ。', '下一个房间会更难一点。')],
    fail: [T('괜찮아요. 점이 찍힌 곳부터 다시 봐요.', 'It’s fine. Start from where the dot is.', '大丈夫。点のところから見直そう。', '没关系，从标点的地方重新看看。'), T('구슬이 다른 길을 원했나 봐요.', 'The marble wanted another road.', 'ビー玉は別の道に行きたかったみたい。', '弹珠好像想走别的路。'), T('실패는 정보예요. 벌은 없어요.', 'A miss is just information. No penalty.', '失敗は情報。罰はないよ。', '失败只是信息，没有惩罚。'), T('조금만 옮겨 볼까요?', 'Maybe nudge something a little?', 'ちょっとだけ動かしてみる？', '稍微挪一挪？')],
    wow: [T('우와, 이렇게까지 튕길 줄은 몰랐어요!', 'Whoa, I never thought it would bounce like that!', 'わあ、こんなに跳ねるなんて！', '哇，没想到会这样弹！'), T('별을 다 모았어요!', 'Every star!', '星を全部集めた！', '星星全收集了！'), T('이건 처음 보는 경로예요.', 'I’ve never seen this route before.', 'これははじめて見る経路だよ。', '这条路线我从没见过。'), T('장치를 이렇게 적게 쓰다니!', 'So few devices!', 'こんなに少ない装置で！', '居然用这么少的装置！')]
  };

  function L(a) { if (!a) return ''; var v = a[LI[lang]]; return v == null || v === '' ? a[1] || a[0] : v; }
  function fill(s, vars) { return vars ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }) : s; }
  function t(key, vars) { return fill(L(S[key]) || key, vars); }
  function devName(id) { return DEV[id] ? L(DEV[id].name) : id; }
  function detect() {
    var nav = ((root.navigator && root.navigator.language) || '').toLowerCase();
    if (nav.indexOf('ko') === 0) return 'ko';
    if (nav.indexOf('ja') === 0) return 'ja';
    if (nav.indexOf('zh') === 0) return 'zh';
    return nav ? 'en' : 'ko';
  }

  root.ORB_I18N = {
    LANGS: LANGS, S: S, DEV: DEV, ACH: ACH, NEXI: NEXI, t: t, L: L, fill: fill, devName: devName, detect: detect,
    set: function (l) { if (LI[l] != null) lang = l; if (root.document) root.document.documentElement.lang = l === 'zh' ? 'zh-CN' : l; },
    get: function () { return lang; }, index: function () { return LI[lang]; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
