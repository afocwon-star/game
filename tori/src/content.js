/* TORI'S REPAIR SHOP — story content (ko / en / ja / zh): customers, items, what each customer says, and the memories.
 * A memory = 5 cuts, each at most two sentences, read at the player's pace (spec A3.3). `art` names the picture of each cut
 * (drawn by art.js from shapes). Six of the 32 memories are Tori's and her mother's: spring_03, spring_08, autumn_05,
 * autumn_06, winter_01, winter_08. The hidden two (H1, H2) close the story. */
(function (root) {
  'use strict';
  function T(ko, en, ja, zh) { return [ko, en, ja, zh]; }

  /* ---------- 24 customers (animals, everyday clothes) + Tori ---------- */
  var C = {
    misuk: { animal: 'cat', fur: '#b8b2aa', cloth: '#c98f8f', name: T('미숙 할머니', 'Grandma Misuk', 'ミスクおばあさん', '美淑奶奶'), role: T('정류장 앞 단골', 'a regular from the bus stop', 'バス停の常連さん', '车站旁的老主顾') },
    jun: { animal: 'dog', fur: '#e2b47c', cloth: '#7fb6e0', name: T('준', 'Jun', 'ジュン', '小俊'), role: T('초등학생', 'a schoolboy', '小学生', '小学生') },
    cheolsu: { animal: 'bear', fur: '#8a6a52', cloth: '#e8e2d6', name: T('철수', 'Cheolsu', 'チョルス', '哲洙'), role: T('이발사', 'the barber', '床屋さん', '理发师') },
    florist: { animal: 'rabbit', fur: '#f1e9e1', cloth: '#9ccf8e', name: T('향숙 씨', 'Hyangsuk', 'ヒャンスクさん', '香淑阿姨'), role: T('꽃집 주인', 'the florist', '花屋さん', '花店老板') },
    courier: { animal: 'shiba', fur: '#d9935a', cloth: '#5f7fa8', name: T('민호', 'Minho', 'ミンホ', '民浩'), role: T('택배 기사', 'the courier', '配達員', '快递员') },
    oldcouple: { animal: 'duck', fur: '#f4f1e8', cloth: '#d8b46a', name: T('덕배·순자 부부', 'Deokbae & Sunja', 'トクベとスンジャ', '德培和顺子'), role: T('언덕 위 노부부', 'the old couple up the hill', '丘の上の老夫婦', '山坡上的老夫妇') },
    salon: { animal: 'fox', fur: '#e08a4f', cloth: '#b9a2d6', name: T('지나 원장', 'Jina', 'ジナ院長', '智娜'), role: T('미용실 주인', 'the hair-salon owner', '美容室の店主', '美发店老板') },
    hall: { animal: 'owl', fur: '#a08868', cloth: '#6c7a5a', name: T('부엉 관장', 'Mr. Bueong', 'ブオン館長', '猫头鹰馆长'), role: T('마을회관 관장', 'keeper of the village hall', '公民館の館長', '村会馆馆长') },
    manager: { animal: 'raccoon', fur: '#9a948c', cloth: '#8ad0c0', name: T('수진 점장', 'Sujin', 'スジン店長', '秀珍店长'), role: T('편의점 점장', 'the corner-shop manager', 'コンビニの店長', '便利店店长') },
    student: { animal: 'hamster', fur: '#e6c08e', cloth: '#3f5a8a', name: T('하늘', 'Haneul', 'ハヌル', '小天'), role: T('중학생', 'a middle-schooler', '中学生', '初中生') },
    restaurant: { animal: 'pig', fur: '#f0b9b0', cloth: '#f4f1e8', name: T('복순 사장', 'Boksun', 'ポクスン社長', '福顺老板'), role: T('국밥집 주인', 'the soup-house owner', 'クッパ屋の店主', '汤饭店老板') },
    postman: { animal: 'pelican', fur: '#f4f1ea', cloth: '#c4493f', name: T('펠리', 'Pelly', 'ペリ', '佩丽'), role: T('우체국 직원', 'the post-office clerk', '郵便局員', '邮局职员') },
    pool: { animal: 'seal', fur: '#a9b4bd', cloth: '#3aa3c9', name: T('바다', 'Bada', 'パダ', '大海'), role: T('수영장 관리인', 'the pool keeper', 'プールの管理人', '泳池管理员') },
    icecream: { animal: 'penguin', fur: '#2e3440', cloth: '#f6c1d0', name: T('펭 사장', 'Peng', 'ペン社長', '阿鹏'), role: T('아이스크림 가게', 'the ice-cream shop', 'アイスクリーム屋', '冰淇淋店老板') },
    busdriver: { animal: 'horse', fur: '#9b6b45', cloth: '#4f6f96', name: T('말순', 'Malsun', 'マルスン', '马顺'), role: T('버스 기사', 'the bus driver', 'バスの運転手', '公交司机') },
    cinema: { animal: 'goat', fur: '#ddd6c8', cloth: '#8a3d3d', name: T('염 사장', 'Mr. Yeom', 'ヨム社長', '阎老板'), role: T('영화관 주인', 'the cinema owner', '映画館の館主', '电影院老板') },
    bookstore: { animal: 'badger', fur: '#5b5650', cloth: '#a88c5c', name: T('오소리 할아버지', 'Old Badger', 'アナグマじいさん', '獾爷爷'), role: T('서점 주인', 'the bookseller', '本屋の主人', '书店老板') },
    teacher: { animal: 'deer', fur: '#c9905c', cloth: '#e7d9a6', name: T('사슴 선생님', 'Ms. Deer', 'シカ先生', '鹿老师'), role: T('초등학교 선생님', 'the schoolteacher', '小学校の先生', '小学老师') },
    tower: { animal: 'magpie', fur: '#23262e', cloth: '#5d86b8', name: T('까치', 'Kkachi', 'カササギ', '喜鹊'), role: T('시계탑지기', 'the clock-tower keeper', '時計塔守り', '钟楼看守') },
    neighbor: { animal: 'beaver', fur: '#7d5a3e', cloth: '#d6a64a', name: T('비버', 'Beaver', 'ビーバー', '河狸'), role: T('옆집 정비사', 'the mechanic next door', 'お隣の整備士', '隔壁的修理工') },
    cafe: { animal: 'sheep', fur: '#f2eee6', cloth: '#a5835e', name: T('몽글', 'Monggeul', 'モングル', '团团'), role: T('카페 주인', 'the café owner', 'カフェの店主', '咖啡店老板') },
    dj: { animal: 'bat', fur: '#4b4360', cloth: '#d6a0e0', name: T('DJ 바미', 'DJ Bami', 'DJバミ', 'DJ巴米'), role: T('심야 라디오 DJ', 'the late-night radio DJ', '深夜ラジオのDJ', '深夜电台DJ') },
    library: { animal: 'turtle', fur: '#8fae7c', cloth: '#c8b28e', name: T('거북 사서', 'Mrs. Turtle', 'カメ司書', '乌龟管理员'), role: T('도서관 사서', 'the librarian', '図書館の司書', '图书管理员') },
    broadcast: { animal: 'parrot', fur: '#5cc36b', cloth: '#f3d36b', name: T('앵무', 'Aengmu', 'オウム', '鹦鹉'), role: T('마을 방송 아나운서', 'the village announcer', '村内放送のアナウンサー', '村广播员') },
    tori: { animal: 'otter', fur: '#8b5e3c', cloth: '#d9b48a', name: T('토리', 'Tori', 'トリ', '托莉'), role: T('수달 정비사', 'otter mechanic', 'カワウソの修理屋', '水獭修理师'), self: true }
  };

  /* ---------- 34 items ---------- */
  var I = {
    watch: T('손목시계', 'wristwatch', '腕時計', '手表'),
    train: T('장난감 기차', 'toy train', 'おもちゃの汽車', '玩具火车'),
    radio: T('이발소 라디오', 'barbershop radio', '床屋のラジオ', '理发店收音机'),
    musicbox: T('오르골', 'music box', 'オルゴール', '八音盒'),
    toaster: T('토스터', 'toaster', 'トースター', '烤面包机'),
    fan: T('선풍기', 'electric fan', '扇風機', '电风扇'),
    sewing: T('재봉틀', 'sewing machine', 'ミシン', '缝纫机'),
    hallclock: T('마을회관 괘종시계', 'village-hall clock', '公民館の柱時計', '村会馆的挂钟'),
    cassette: T('카세트 플레이어', 'cassette player', 'カセットプレーヤー', '卡带机'),
    handheld: T('휴대용 게임기', 'handheld game', '携帯ゲーム機', '掌上游戏机'),
    blender: T('믹서기', 'blender', 'ミキサー', '搅拌机'),
    phone: T('다이얼 전화', 'rotary phone', 'ダイヤル電話', '拨盘电话'),
    ballast: T('형광등 안정기', 'lamp ballast', '蛍光灯の安定器', '日光灯镇流器'),
    thermo: T('냉동고 온도계', 'freezer thermometer', '冷凍庫の温度計', '冰柜温度计'),
    transmitter: T('버스 무전기', 'bus radio set', 'バスの無線機', '公交无线电'),
    amp: T('축제 앰프', 'festival amplifier', '祭りのアンプ', '节日功放'),
    projector: T('영사기', 'film projector', '映写機', '电影放映机'),
    phono: T('전축', 'record player', 'レコードプレーヤー', '电唱机'),
    vending: T('자판기', 'vending machine', '自動販売機', '自动售货机'),
    stamp: T('도장 기계', 'stamping machine', 'スタンプ機', '盖章机'),
    towerclock: T('시계탑 부품', 'clock-tower movement', '時計塔の機械', '钟楼机芯'),
    thermostat: T('온도조절기', 'thermostat', 'サーモスタット', '温控器'),
    pa: T('마을 방송 장치', 'village PA set', '村内放送の装置', '村广播设备'),
    pocketwatch: T('축제 회중시계', 'festival pocket watch', '祭りの懐中時計', '节日怀表'),
    fatherwatch: T('아버지의 회중시계', 'father’s pocket watch', '父の懐中時計', '父亲的怀表'),
    blanket: T('전기장판', 'heated mat', '電気カーペット', '电热毯'),
    boiler: T('온수 보일러', 'water boiler', '給湯ボイラー', '热水锅炉'),
    tree: T('트리 조명', 'tree lights', 'ツリーの電飾', '圣诞树彩灯'),
    nightradio: T('야간 라디오', 'night radio', '深夜のラジオ', '夜间电台'),
    alarm: T('알람시계', 'alarm clock', '目覚まし時計', '闹钟'),
    threeclocks: T('도서관 벽시계 셋', 'three library clocks', '図書館の壁時計三つ', '图书馆的三座挂钟'),
    motherclock: T('어머니의 벽시계', 'Mother’s wall clock', '母の壁時計', '母亲的挂钟'),
    toolbox: T('토리의 첫 공구함', 'Tori’s first toolbox', 'トリの最初の道具箱', '托莉的第一个工具箱'),
    lighthouse: T('등대 시계', 'lighthouse clock', '灯台の時計', '灯塔的钟')
  };

  /* ---------- what each customer says (the symptom, in their words) ---------- */
  var SAY = {
    spring_01: T('바늘이 12틱마다 한 칸씩 가야 하는데 꼼짝을 안 해요. 남편이 준 시계라서요.', 'The hand should move one step every 12 ticks, but it won’t budge. My husband gave me this watch.', '針は12ティックごとに一目盛り進むはずなのに、ぴくりとも動かないの。夫がくれた時計なのよ。', '指针应该每12刻走一格，可它一动不动。这是我老伴送的表。'),
    spring_02: T('기차 경적이 안 울려요! 출발하고 3틱 뒤에 뿌— 한 번 울려야 하는데.', 'The train’s horn won’t sound! It should go toot once, 3 ticks after it starts.', '汽車の汽笛が鳴らないの！ 走り出して3ティック後にポーッて一回鳴るはずなんだ。', '火车的汽笛不响了！出发3刻后应该"呜——"地响一声。'),
    spring_03: T('라디오 소리가 찢어지고 뜨거운 냄새가 나요. 그리고 이건… 아버지 회중시계인데, 천천히 봐 주세요.', 'The radio crackles and smells hot. And this… is my father’s pocket watch. No hurry with it.', 'ラジオの音が割れて、焦げた匂いがするんです。それとこれは…父の懐中時計です。ゆっくりで構いません。', '收音机声音发破，还有股焦味。还有这个……是我父亲的怀表，不着急。'),
    spring_04: T('오르골 종은 울리는데 모터가 힘이 없어요. 노래가 늘어져요.', 'The music box still chimes, but the motor is weak. The tune drags.', 'オルゴールの鐘は鳴るけど、モーターに力がないの。曲が間延びしちゃう。', '八音盒的铃还响，可马达没劲儿，曲子都拖长了。'),
    spring_05: T('빵이 안 튀어나와요. 12틱이면 탁 올라와야 하는데 자꾸 늦어요.', 'The toast won’t pop. It should pop at 12 ticks, but it keeps coming late.', 'パンが飛び出さないんです。12ティックでポンと出るはずが、いつも遅れて。', '面包不弹出来。本该12刻就"啪"地弹起，总是晚。'),
    spring_06: T('약풍만 돼요. 그리고 가끔 뜨거운 냄새가 나요.', 'It only blows weakly. And sometimes it smells hot.', '弱風しか出ないの。それに時々焦げた匂いがするのよ。', '只有弱风。而且有时候有股焦味。'),
    spring_07: T('바늘이 8틱마다 내려오긴 하는데 힘이 없어요. 천이 안 뚫려요.', 'The needle comes down every 8 ticks, but with no strength. It won’t go through the cloth.', '針は8ティックごとに下りるけど、力がないの。布が通らないのよ。', '针每8刻落一次，可没力气，布扎不透。'),
    spring_08: T('정오에 종이 세 번 울려야 하는데 박자가 엉망입니다. 마을의 맥박이 흔들려요.', 'At noon the bell should ring three times, but the beat is all wrong. The village’s pulse is unsteady.', '正午に鐘が三回鳴るはずが、拍子がばらばらでして。村の脈が乱れております。', '正午钟该响三下，可节拍全乱了。村子的脉搏乱了。'),
    summer_01: T('재생은 되는데 10틱 뒤에 되감기로 바뀌어야 해요. 되감기 모터가 느려요.', 'It plays, but after 10 ticks it should switch to rewind. The rewind motor is slow.', '再生はできるけど、10ティック後に巻き戻しに切り替わるはずなの。巻き戻しモーターが遅いのよ。', '能播放，但10刻后该切换成倒带。倒带马达太慢了。'),
    summer_02: T('화면 불빛이 10틱에 켜지고 8틱마다 깜빡여야 하는데 박자가 밀려요.', 'The screen light should come on at 10 ticks and blink every 8, but the beat slips.', '画面の光は10ティックで点いて8ティックごとに点滅するはずなのに、拍がずれるんです。', '屏幕灯应该在10刻亮起、每8刻闪一次，可节拍一直往后错。'),
    summer_03: T('믹서기가 안 돌아가요. 콩국수 철인데!', 'The blender won’t spin. It’s cold-noodle season!', 'ミキサーが回らないの。豆乳麺の季節なのに！', '搅拌机不转了。正是卖豆浆面的季节啊！'),
    summer_04: T('다이얼 신호가 4틱마다 일곱 번 나가야 하는데, 하나씩 빠져요.', 'The dial should send seven pulses, one every 4 ticks, but some drop out.', 'ダイヤル信号は4ティックごとに7回出るはずが、ひとつずつ抜けるんです。', '拨号信号应该每4刻发一次、共七次，却总是漏掉。'),
    summer_05: T('스위치를 켜면 2틱 만에 불이 들어와야 하는데 너무 늦어요.', 'The lamp should come on 2 ticks after the switch, but it takes far too long.', 'スイッチを入れたら2ティックで点くはずが、遅すぎるんです。', '开关打开后2刻就该亮，可太慢了。'),
    summer_06: T('온도계 바늘이 딱 가운데(50)에 있어야 하는데 늘 조금 모자라요.', 'The needle should sit right at the middle (50), but it always falls a little short.', '温度計の針はちょうど真ん中(50)にあるはずが、いつも少し足りないんだ。', '温度计指针应该正好指在中间(50)，可总差一点。'),
    summer_07: T('무전기가 지지직거리다가 퓨즈가 계속 나가요. 신호는 50이면 충분해요.', 'The radio crackles and the fuse keeps blowing. A signal of 50 is plenty.', '無線機がザーザー鳴って、ヒューズが何度も飛ぶの。信号は50あれば十分よ。', '无线电沙沙响，保险丝一直烧。信号有50就够了。'),
    summer_08: T('축제 앰프가 소리를 못 냅니다. 6틱에 켜져서 끝까지 이어져야 해요.', 'The festival amp makes no sound. It should come on at 6 ticks and hold to the end.', '祭りのアンプが鳴りません。6ティックで入って最後まで続くはずでして。', '节日功放不出声了。应该在第6刻接通，一直响到最后。'),
    autumn_01: T('셔터가 12틱마다 힘있게 닫혀야 하는데 약해요. 램프는 75면 됩니다.', 'The shutter should snap shut every 12 ticks, but it’s weak. The lamp needs 75.', 'シャッターは12ティックごとに力強く閉じるはずが、弱いんです。ランプは75で十分。', '快门应该每12刻有力地合上，可没劲儿。灯有75就行。'),
    autumn_02: T('전축 바늘이 튀어요. 소리가 끊기지 않고 이어져야 하는데.', 'The needle skips. The sound should run without a break.', 'レコードの針が飛ぶんだ。音は途切れずに続くはずなのに。', '唱针总跳。声音应该连着不断才对。'),
    autumn_03: T('자판기 잔돈이 안 나와요. 5틱 뒤에 짤랑 한 번이면 되는데, 뒤가 뜨거워요.', 'No change comes out. One clink after 5 ticks is all it needs, and the back is hot.', '自販機からおつりが出ないの。5ティック後にチャリンと一回でいいのに、裏が熱いのよ。', '售货机不找零。5刻后"叮"一声就行，可机器背后很烫。'),
    autumn_04: T('도장이 늦게 찍혀요. 6틱에 탁, 한 번만 찍혀야 해요.', 'The stamp comes down late. It should stamp once, at 6 ticks.', 'スタンプが遅れて押されるの。6ティックでトンと一回だけのはずなのに。', '章盖得太晚。应该在第6刻"啪"地只盖一次。'),
    autumn_05: T('분침이 10틱마다 가야 하는데 들쭉날쭉해요. 15분마다 멈칫하죠.', 'The hand should move every 10 ticks, but it stutters. Every quarter hour it falters.', '分針は10ティックごとに進むはずが、ばらばらでね。十五分ごとにつっかえるんだ。', '分针应该每10刻走一下，可时快时慢，每一刻钟都要顿一下。'),
    autumn_06: T('난방이 안 꺼져. 처음 20틱은 켜지고, 그 뒤엔 꺼져야 하는데.', 'The heater won’t switch off. It should run for the first 20 ticks, then stop.', '暖房が切れないんだ。最初の20ティックは点いて、そのあと切れるはずなのに。', '暖气关不掉。前20刻开着，之后就该关上。'),
    autumn_07: T('4틱에 안내 방송이 시작돼서 끝까지 힘있게(100) 나가야 하는데, 소리가 작아요.', 'The announcement should start at 4 ticks and stay strong (100), but it’s faint.', '案内放送は4ティックで始まって最後まで力強く(100)流れるはずが、音が小さいの。', '广播应该在第4刻开始、一直有力地(100)播到最后，可声音太小。'),
    autumn_08: T('축제 시계가 늦어요. 종도 3틱에 울려야 하는데 늦게 울리고요.', 'The festival watch runs slow. And the chime should ring at 3 ticks, but it’s late.', '祭りの時計が遅れるの。鐘も3ティックで鳴るはずが、遅れて鳴るのよ。', '节日的表走慢了。钟也该在第3刻响，结果响晚了。'),
    winter_01: T('아버지 회중시계예요. 2틱 뒤에 뚜껑이 딸깍 열려야 하는데 안 열려요.', 'It’s my father’s pocket watch. The lid should click open after 2 ticks, but it won’t.', '父の懐中時計です。2ティック後にふたがカチッと開くはずが、開かないんです。', '是我父亲的怀表。盖子应该2刻后"咔"地打开，可打不开。'),
    winter_02: T('한쪽만 따뜻해요. 다른 쪽은 너무 뜨겁고요. 양쪽 다 75면 좋겠어요.', 'Only one side is warm, and the other is too hot. I’d like both at 75.', '片側だけ温かくて、もう片方は熱すぎるんです。両方75がいいな。', '只有一边暖和，另一边又太烫。两边都是75就好了。'),
    winter_03: T('물이 미지근해요. 6틱에 히터가 들어오고, 펌프는 10틱마다 돌아야 하는데.', 'The water is lukewarm. The heater should come on at 6 ticks, and the pump turn every 10.', '水がぬるいんだよ。6ティックでヒーターが入って、ポンプは10ティックごとに回るはずなのに。', '水是温的。加热器该在第6刻启动，水泵每10刻转一次。'),
    winter_04: T('트리 조명 절반이 안 켜져요. 꼭대기 별은 4틱마다 깜빡여야 하고요.', 'Half the tree lights are out. And the star on top should blink every 4 ticks.', 'ツリーの電飾が半分つかないの。てっぺんの星は4ティックごとに点滅するはずなのに。', '圣诞树的灯有一半不亮。顶上的星星也该每4刻闪一次。'),
    winter_05: T('새벽마다 잡음이 끼어요. 메인 스피커는 50, 옆 스피커는 조용해야 하는데.', 'Every dawn there’s noise. The main speaker should be at 50, the side one silent.', '明け方になると雑音が入るんだ。メインは50、横のスピーカーは静かなはずなのに。', '每到凌晨就有杂音。主喇叭该是50，旁边的喇叭该安静。'),
    winter_06: T('알람이 안 울려요! 24틱에 따르릉, 힘차게 한 번 울려야 해요.', 'The alarm won’t ring! It should ring once, loud, at 24 ticks.', '目覚ましが鳴らないの！ 24ティックでジリリと力強く一回鳴るはずなんだ。', '闹钟不响了！应该在第24刻"铃——"地响亮响一次。'),
    winter_07: T('시계 세 개가 12틱마다 힘있게 함께 가야 하는데, 셋 다 힘이 빠졌어요.', 'All three clocks should tick firmly together every 12 ticks, but all three have gone weak.', '三つの時計が12ティックごとに力強くそろって進むはずが、三つとも力が抜けてしまって。', '三座钟应该每12刻一起有力地走一格，可三座都没劲了。'),
    winter_08: T('어머니의 벽시계. 모든 것이 멈춰 있다. 이제는 열어 볼 수 있을 것 같다.', 'Mother’s wall clock. Everything in it has stopped. I think I can open it now.', '母の壁時計。すべてが止まっている。今なら開けられる気がする。', '母亲的挂钟。一切都停住了。现在，我想我能打开它了。'),
    hidden_01: T('어머니가 만들어 준 공구함. 손잡이 등불이 켜지지 않는다.', 'The toolbox Mother made me. The little lamp on its handle won’t light.', '母が作ってくれた道具箱。取っ手のランプが点かない。', '母亲给我做的工具箱。提手上的小灯不亮了。'),
    hidden_02: T('등대지기 할아버지가 등대 시계를 보냈다. 불빛과 무적이 어긋난다.', 'The lighthouse keeper sent his lighthouse clock. The beam and the foghorn are out of step.', '灯台守のおじいさんが灯台の時計を送ってきた。光と霧笛がずれている。', '灯塔看守爷爷寄来了灯塔的钟。灯光和雾笛对不上了。')
  };

  /* ---------- 34 memories × 5 cuts ---------- */
  function M(id, title, art, ko, en, ja, zh, tori) { return { id: id, title: title, art: art.split(' '), cuts: [ko, en, ja, zh], tori: !!tori }; }
  var MEM = {
    spring_01: M('watch_01', T('1분 늦은 약속', 'One Minute Late', '一分遅れの約束', '晚一分钟的约定'), 'gift watch laugh chair busstop', [
      '결혼 첫해 봄, 남편이 손목시계를 내밀었다. 포장지는 신문지였다.',
      '시계는 늘 1분 늦게 맞춰져 있었다. 남편이 일부러 그렇게 했다.',
      '"약속엔 늦게 와도 돼. 내가 먼저 가 있을 테니까." 남편은 그렇게 웃었다.',
      '남편이 먼저 떠난 뒤에도 미숙은 시계를 다시 맞추지 않았다.',
      '오늘도 1분 늦은 시계를 차고 정류장에 간다. 누군가 먼저 와 있을 것만 같아서.'
    ], [
      'In the spring of their first year, her husband held out a wristwatch. It was wrapped in newspaper.',
      'The watch was always set one minute slow. He did it on purpose.',
      '“You can be late to our meetings. I’ll always be there first.” He laughed as he said it.',
      'Even after he went first, Misuk never reset the watch.',
      'Today she wears the slow watch to the bus stop again. It feels as if someone is already waiting.'
    ], [
      '結婚して最初の春、夫が腕時計を差し出した。包み紙は新聞紙だった。',
      '時計はいつも一分遅らせてあった。夫がわざとそうしたのだ。',
      '「待ち合わせには遅れていいよ。僕が先に行ってるから」夫はそう笑った。',
      '夫が先に旅立ってからも、ミスクは時計を直さなかった。',
      '今日も一分遅れの時計をつけてバス停へ行く。誰かが先に来ている気がして。'
    ], [
      '结婚第一年的春天，丈夫递来一块手表。包装纸是旧报纸。',
      '那块表总是被调慢一分钟。是他故意的。',
      '"约好的事你可以晚到，我会先到的。"他笑着说。',
      '他先走了以后，美淑也没有把表调准。',
      '今天她依旧戴着慢一分钟的表去车站。总觉得有人已经先到了。'
    ]),
    spring_02: M('train_01', T('종점은 할아버지 무릎', 'The Last Stop Is Grandpa’s Lap', '終点はおじいちゃんのひざ', '终点站是爷爷的膝盖'), 'cake train grandpa wave lap', [
      '준의 일곱 살 생일, 할아버지가 나무 기차를 깎아 주었다.',
      '경적은 할아버지 입으로 냈다. "뿌우— 출발합니다!"',
      '할아버지가 다리를 다친 해, 기차에 진짜 경적을 달았다.',
      '이제 준이 경적을 울리면 할아버지가 마루 끝에서 손을 흔든다.',
      '기차는 거실을 한 바퀴 돈다. 종점은 언제나 할아버지 무릎이다.'
    ], [
      'For Jun’s seventh birthday, Grandpa carved him a wooden train.',
      'Grandpa made the horn sound with his own mouth. “Toot-toot! All aboard!”',
      'The year Grandpa hurt his leg, they fitted the train with a real horn.',
      'Now when Jun sounds the horn, Grandpa waves from the end of the porch.',
      'The train circles the living room. The last stop is always Grandpa’s lap.'
    ], [
      'ジュンの七歳の誕生日、おじいちゃんが木の汽車を彫ってくれた。',
      '汽笛はおじいちゃんの口で鳴らした。「ポーッ、出発しまーす！」',
      'おじいちゃんが足をけがした年、汽車に本物の汽笛をつけた。',
      '今はジュンが汽笛を鳴らすと、おじいちゃんが縁側の端から手を振る。',
      '汽車は居間をひと回りする。終点はいつもおじいちゃんのひざの上。'
    ], [
      '小俊七岁生日那天，爷爷给他削了一辆木头火车。',
      '汽笛是爷爷用嘴吹的。"呜——发车啦！"',
      '爷爷伤了腿的那年，他们给火车装上了真的汽笛。',
      '现在小俊一按汽笛，爷爷就在廊檐尽头朝他挥手。',
      '火车绕着客厅跑一圈。终点站永远是爷爷的膝盖。'
    ]),
    spring_03: M('radio_01', T('같은 해에 만든 물건', 'Made in the Same Year', '同じ年に作られたもの', '同一年做的东西'), 'barber radio waves voice otter', [
      '이발소 라디오는 아버지가 쓰던 것이다. 손님이 없을 땐 둘이 야구 중계를 들었다.',
      '아버지는 한 채널만 들었다. 바닷가 방송국의 새벽 일기예보.',
      '오늘, 라디오에서 아버지의 목소리가 흘러나왔다. 젊은 시절 보낸 사연이었다.',
      '"이 라디오와 회중시계는 바닷가 시계방에서 같은 해에 샀습니다. 주인은 수달 부인이었지요."',
      '토리는 손을 멈췄다. 어머니가 가게를 열던 해였다.'
    ], [
      'The barbershop radio was his father’s. When the shop was empty, the two of them listened to baseball.',
      'His father only ever listened to one station: the seaside broadcaster’s dawn forecast.',
      'Today, his father’s voice came out of the radio. A letter he had sent in when he was young.',
      '“I bought this radio and a pocket watch in the same year, at the clock shop by the sea. The owner was an otter lady.”',
      'Tori’s hands stopped. That was the year Mother opened the shop.'
    ], [
      '床屋のラジオは父が使っていたものだ。客がいないときは二人で野球中継を聞いた。',
      '父はひとつの局しか聞かなかった。海辺の放送局の明け方の天気予報。',
      '今日、ラジオから父の声が流れてきた。若いころに送った投稿だった。',
      '「このラジオと懐中時計は、海辺の時計屋で同じ年に買いました。店主はカワウソの奥さんでした」',
      'トリの手が止まった。母が店を開いた年だった。'
    ], [
      '理发店的收音机是父亲用过的。没客人时，父子俩一起听棒球转播。',
      '父亲只听一个台：海边电台的清晨天气预报。',
      '今天，收音机里传出了父亲的声音。是他年轻时投的稿。',
      '"这台收音机和一块怀表，是同一年在海边的钟表铺买的。老板是位水獭太太。"',
      '托莉的手停住了。那正是母亲开店的那一年。'
    ], true),
    spring_04: M('musicbox_01', T('세 음짜리 노래', 'A Three-Note Song', '三つの音の歌', '三个音的歌'), 'gift flowers city quiet phone', [
      '오르골은 딸이 첫 월급으로 사 온 것이다. 세 음짜리 짧은 노래.',
      '향숙은 가게 문을 열 때마다 태엽을 감았다. 꽃들도 듣는 것 같았다.',
      '딸은 도시로 갔다. 전화는 짧고, 오르골 노래도 짧다.',
      '노래가 늘어지던 날, 가게가 유난히 조용했다.',
      '다시 세 음이 또박또박 울린다. 향숙은 오늘 저녁 딸에게 전화를 걸기로 한다.'
    ], [
      'Her daughter bought the music box with her first pay. A short song of three notes.',
      'Hyangsuk wound it every time she opened the shop. The flowers seemed to listen.',
      'Her daughter moved to the city. The calls are short, and so is the song.',
      'The day the song started dragging, the shop felt especially quiet.',
      'The three notes ring out clearly again. Hyangsuk decides to call her daughter tonight.'
    ], [
      'オルゴールは娘が初任給で買ってきたものだ。三つの音の短い歌。',
      'ヒャンスクは店を開けるたびにねじを巻いた。花たちも聞いているようだった。',
      '娘は都会へ行った。電話は短く、オルゴールの歌も短い。',
      '歌が間延びした日、店はいつになく静かだった。',
      'また三つの音がはっきり鳴る。ヒャンスクは今夜、娘に電話をかけることにする。'
    ], [
      '八音盒是女儿用第一份工资买来的。只有三个音的短曲。',
      '香淑每次开店都会上一次发条。花儿们好像也在听。',
      '女儿去了城里。电话很短，八音盒的歌也很短。',
      '曲子变慢的那天，店里显得格外安静。',
      '三个音又清清楚楚地响起。香淑决定今晚给女儿打个电话。'
    ]),
    spring_05: M('toaster_01', T('두껍게 바른 버터', 'Butter, Spread Thick', '厚く塗ったバター', '抹得厚厚的黄油'), 'dawn toaster rain butter door', [
      '민호의 아침은 늘 토스트 한 장이다. 배달은 해 뜨기 전에 시작된다.',
      '토스터는 첫 월급으로 산 것이다. 빵이 튀어 오르면 하루가 시작된다.',
      '비 오는 날엔 어머니가 버터를 두껍게 발라 주었다. "오늘은 미끄러우니까."',
      '지금은 혼자 버터를 바른다. 두껍게.',
      '빵이 튀어 오른다. 민호는 오늘도 첫 집 문 앞에 서 있다.'
    ], [
      'Minho’s breakfast is always one slice of toast. Deliveries start before sunrise.',
      'He bought the toaster with his first pay. When the bread pops up, the day begins.',
      'On rainy days his mother spread the butter thick. “It’s slippery out today.”',
      'Now he spreads the butter himself. Thick.',
      'The toast pops. Once again, Minho is first at the first door.'
    ], [
      'ミンホの朝ごはんはいつもトースト一枚。配達は日の出前に始まる。',
      'トースターは初任給で買ったものだ。パンが飛び出せば一日が始まる。',
      '雨の日は母がバターを厚く塗ってくれた。「今日は滑るからね」',
      '今は自分でバターを塗る。厚く。',
      'パンが飛び出す。ミンホは今日も最初の家の前に立っている。'
    ], [
      '民浩的早饭总是一片吐司。天还没亮，派送就开始了。',
      '烤面包机是用第一份工资买的。面包一弹起来，一天就开始了。',
      '下雨天，妈妈总会把黄油抹得厚厚的。"今天路滑。"',
      '现在他自己抹黄油。抹得厚厚的。',
      '面包弹了起来。今天，民浩依旧第一个站在第一户人家门前。'
    ]),
    spring_06: M('fan_01', T('가운데로 돌려 놓은 바람', 'Turning the Fan to the Middle', '真ん中に向けた風', '转回中间的风'), 'summer fan night two breeze', [
      '덕배와 순자는 선풍기 하나로 마흔 번의 여름을 났다.',
      '선풍기는 늘 순자 쪽을 향해 있었다. 덕배가 몰래 돌려 놓았다.',
      '순자도 알고 있었다. 그래서 잠들기 전 다시 가운데로 돌려 놓았다.',
      '선풍기가 약해지고 나서, 둘은 자리를 바꿔 가며 잤다.',
      '센 바람이 다시 분다. 이번엔 선풍기가 천천히 좌우로 고개를 젓는다.'
    ], [
      'Deokbae and Sunja got through forty summers with one fan.',
      'The fan always pointed at Sunja. Deokbae turned it when she wasn’t looking.',
      'Sunja knew. So before sleep, she turned it back to the middle.',
      'When the fan grew weak, they took turns on the side nearest it.',
      'The strong breeze blows again. This time the fan slowly shakes its head from side to side.'
    ], [
      'トクベとスンジャは扇風機ひとつで四十回の夏を越した。',
      '扇風機はいつもスンジャの方を向いていた。トクベがこっそり向けていたのだ。',
      'スンジャも知っていた。だから寝る前に真ん中へ戻した。',
      '扇風機が弱くなってから、二人は場所を替わりばんこに寝た。',
      '強い風がまた吹く。今度は扇風機がゆっくり左右に首を振る。'
    ], [
      '德培和顺子靠一台电风扇过了四十个夏天。',
      '风扇总是朝着顺子那边。是德培偷偷转过去的。',
      '顺子也知道。所以睡前她又把它转回中间。',
      '风扇变弱以后，两人轮流睡在离它近的那一边。',
      '强风又吹起来了。这一次，风扇慢慢地左右摇着头。'
    ]),
    spring_07: M('sewing_01', T('비뚤어진 주머니', 'The Crooked Pocket', '曲がったポケット', '缝歪的口袋'), 'salon sewing apron scissors otter', [
      '지나는 미용실 한쪽에서 재봉틀로 앞치마를 만든다. 손님들 것도.',
      '처음 만든 앞치마는 엄마 것이었다. 주머니가 비뚤었다.',
      '엄마는 그 앞치마를 30년 동안 입었다. 주머니엔 늘 가위가 꽂혀 있었다.',
      '이제 그 앞치마는 지나가 입는다. 비뚤어진 주머니도 그대로.',
      '바늘이 힘있게 내려온다. 지나는 토리의 앞치마도 하나 지어 주겠다고 한다.'
    ], [
      'In a corner of her salon, Jina sews aprons. Some for her customers, too.',
      'The first apron she ever made was for her mother. The pocket was crooked.',
      'Her mother wore it for thirty years, scissors always tucked in the pocket.',
      'Now Jina wears it. Crooked pocket and all.',
      'The needle comes down firmly. Jina says she’ll make Tori an apron, too.'
    ], [
      'ジナは美容室の片隅でミシンを踏み、エプロンを縫う。お客さんの分も。',
      '最初に縫ったエプロンは母のものだった。ポケットが曲がっていた。',
      '母はそのエプロンを三十年着た。ポケットにはいつもハサミがさしてあった。',
      '今はそのエプロンをジナが着ている。曲がったポケットもそのままに。',
      '針が力強く下りる。ジナはトリのエプロンも縫ってあげると言う。'
    ], [
      '智娜在美发店一角用缝纫机做围裙。也给客人做。',
      '她做的第一条围裙是给妈妈的。口袋缝歪了。',
      '妈妈那条围裙一穿就是三十年，口袋里总插着剪刀。',
      '现在那条围裙由智娜穿着。歪口袋也原样留着。',
      '针稳稳地落下。智娜说，也要给托莉缝一条围裙。'
    ]),
    spring_08: M('hallclock_01', T('마을의 맥박', 'The Village’s Pulse', '村の脈', '村子的脉搏'), 'hall clock ladder snow bell', [
      '마을회관 괘종시계는 마을이 생길 때부터 있었다. 정오마다 세 번 울린다.',
      '오래전 시계가 멈췄을 때, 수달 정비사가 와서 고쳤다. 젊은 날의 토리 어머니였다.',
      '그녀는 사다리 위에서 말했다. "종소리는 마을의 맥박이에요."',
      '그날 이후 시계는 한 번도 멈추지 않았다. 지난겨울까지는.',
      '종이 다시 세 번 울린다. 관장은 토리의 손에서 어머니의 손을 본다.'
    ], [
      'The village-hall clock has been there since the village began. It rings three times every noon.',
      'Long ago, when it stopped, an otter mechanic came to fix it. It was Tori’s mother, when she was young.',
      'From the top of the ladder she said, “The bell is the village’s pulse.”',
      'After that day the clock never stopped once. Not until last winter.',
      'The bell rings three times again. In Tori’s hands, the old owl sees her mother’s.'
    ], [
      '公民館の柱時計は村ができたときからある。毎日正午に三回鳴る。',
      'ずっと昔、時計が止まったとき、カワウソの修理屋が直しに来た。若き日のトリの母だった。',
      '彼女ははしごの上で言った。「鐘の音は村の脈なんです」',
      'その日から時計は一度も止まらなかった。去年の冬までは。',
      '鐘がまた三回鳴る。館長はトリの手に、母の手を見る。'
    ], [
      '村会馆的挂钟从建村起就在那儿。每天正午响三下。',
      '很久以前钟停了，一位水獭修理师来修好了它。那是年轻时的托莉母亲。',
      '她站在梯子上说："钟声，是村子的脉搏。"',
      '从那天起，钟一次也没停过。直到去年冬天。',
      '钟又响了三下。馆长在托莉的手上，看见了她母亲的手。'
    ], true),
    summer_01: M('cassette_01', T('되감기', 'Rewind', '巻き戻し', '倒带'), 'nightstore cassette friends rain laugh', [
      '수진의 편의점에는 손님 없는 새벽이 있다. 그 시간엔 카세트를 튼다.',
      '테이프는 대학 시절 친구들과 녹음한 것이다. 노래보다 웃음소리가 더 많다.',
      '되감기가 안 되자 마지막 곡만 반복됐다. 다들 헤어지던 날의 노래.',
      '수진은 그 노래를 끝까지 들은 적이 없었다.',
      '테이프가 처음으로 돌아간다. 친구들이 다시 웃기 시작한다.'
    ], [
      'Sujin’s shop has an empty hour before dawn. That’s when she plays the cassette.',
      'She recorded the tape with her college friends. There’s more laughing than singing.',
      'When rewind broke, only the last song played. The song from the day they all parted.',
      'Sujin had never listened to that song all the way through.',
      'The tape winds back to the start. Her friends begin to laugh again.'
    ], [
      'スジンのコンビニには客のいない明け方がある。その時間はカセットをかける。',
      'テープは大学時代の友達と録音したものだ。歌より笑い声のほうが多い。',
      '巻き戻しができなくなると、最後の曲ばかり流れた。みんなが別れた日の歌。',
      'スジンはその歌を最後まで聞いたことがなかった。',
      'テープが最初に戻る。友達がまた笑い始める。'
    ], [
      '秀珍的便利店里，有一段没有客人的凌晨。那时她会放卡带。',
      '那盘磁带是大学时和朋友们录的。笑声比歌声还多。',
      '倒带坏了以后，只能反复放最后一首。大家分别那天的歌。',
      '秀珍从来没有把那首歌听完过。',
      '磁带倒回了开头。朋友们又笑了起来。'
    ]),
    summer_02: M('handheld_01', T('성 앞에서 기다리기', 'Waiting at the Castle Gate', '城の前で待つ', '在城堡前等'), 'handheld castle departure screen waiting', [
      '하늘의 게임기는 형이 물려준 것이다. 세이브 파일도 같이.',
      '형의 세이브는 마지막 성 앞에서 멈춰 있다. 형은 군대에 갔다.',
      '하늘은 형의 파일을 지우지 않았다. 대신 새 파일로 처음부터 시작했다.',
      '화면이 엉뚱하게 깜빡일 때마다 형의 파일이 사라질까 봐 겁이 났다.',
      '불빛이 다시 박자를 맞춘다. 하늘은 성 앞에서 형을 기다리기로 한다.'
    ], [
      'Haneul’s handheld was a hand-me-down from his big brother. The save file came with it.',
      'His brother’s save stops at the gate of the final castle. His brother went off to do his military service.',
      'Haneul didn’t delete it. He started a new file from the beginning instead.',
      'Whenever the screen flickered wrong, he was afraid his brother’s file would vanish.',
      'The light keeps time again. Haneul decides to wait for his brother at the castle gate.'
    ], [
      'ハヌルのゲーム機は兄のお下がりだ。セーブデータも一緒に。',
      '兄のセーブは最後の城の前で止まっている。兄は兵役に行った。',
      'ハヌルは兄のデータを消さなかった。代わりに新しいデータで最初から始めた。',
      '画面がおかしく点滅するたび、兄のデータが消えないかと怖かった。',
      '光がまた拍子をそろえる。ハヌルは城の前で兄を待つことにする。'
    ], [
      '小天的游戏机是哥哥传下来的。存档也一起。',
      '哥哥的存档停在最后一座城堡门前。哥哥去服兵役了。',
      '小天没有删掉哥哥的存档，而是新建了一个，从头开始。',
      '每当屏幕乱闪，他都怕哥哥的存档会消失。',
      '灯光又对上了节拍。小天决定在城堡门前等哥哥回来。'
    ]),
    summer_03: M('blender_01', T('첫 그릇은 이웃 몫', 'The First Bowl Goes to the Neighbors', '最初の一杯はご近所へ', '第一碗给邻居'), 'shop blender neighbors bowls queue', [
      '복순네 국밥집은 여름이면 콩국수를 판다. 콩은 믹서기로 간다.',
      '믹서기는 개업 날 이웃들이 돈을 모아 사 준 것이다.',
      '그해 여름 가게엔 손님이 없었다. 복순은 남은 콩국을 이웃집에 돌렸다.',
      '다음 여름부터 가게 앞에 줄이 생겼다. 다 그 이웃들이었다.',
      '믹서기가 힘차게 돈다. 올해 첫 그릇도 이웃들 몫이다.'
    ], [
      'Every summer, Boksun’s soup house sells cold soy noodles. The beans go through the blender.',
      'The neighbors pooled their money to buy it for her opening day.',
      'That first summer, no one came. Boksun took the leftover soy soup around to the neighbors.',
      'From the next summer on, there was a queue outside. All of them neighbors.',
      'The blender roars back to life. This year, too, the first bowl goes to the neighbors.'
    ], [
      'ポクスンのクッパ屋は夏になると豆乳麺を出す。豆はミキサーでひく。',
      'ミキサーは開店の日に近所の人たちがお金を出し合って贈ってくれた。',
      'その夏、店には客が来なかった。ポクスンは余った豆乳スープを近所に配った。',
      '次の夏から店の前に行列ができた。みんなあの近所の人たちだった。',
      'ミキサーが勢いよく回る。今年の最初の一杯もご近所の分だ。'
    ], [
      '福顺的汤饭店一到夏天就卖豆浆面。豆子用搅拌机打。',
      '搅拌机是开业那天邻居们凑钱买来送她的。',
      '那年夏天店里没有客人。福顺把剩下的豆浆分给了邻居们。',
      '从第二年夏天起，店门口排起了队。全是那些邻居。',
      '搅拌机有力地转起来。今年的第一碗，还是邻居们的。'
    ]),
    summer_04: M('phone_01', T('목요일의 날씨', 'Thursday’s Weather', '木曜日の天気', '星期四的天气'), 'postoffice phone lighthouse hill sea', [
      '우체국 다이얼 전화는 마을에서 가장 오래된 전화다. 7번이 잘 안 걸렸다.',
      '7번은 등대지기 할아버지 번호였다. 할아버지는 편지보다 전화를 좋아했다.',
      '펠리는 매주 목요일 전화를 걸어 날씨를 물었다. 등대에서는 바다가 다 보였다.',
      '전화가 안 되는 동안, 펠리는 직접 언덕을 올랐다.',
      '다이얼이 일곱 번 돌아간다. "여보세요, 오늘 바다는 어떤가요?"'
    ], [
      'The post office’s rotary phone is the oldest in the village. Number 7 hardly ever got through.',
      'Number 7 was the lighthouse keeper. He liked calls better than letters.',
      'Every Thursday Pelly rang to ask about the weather. From the lighthouse you can see the whole sea.',
      'While the phone was broken, Pelly climbed the hill herself.',
      'The dial turns seven times. “Hello? How’s the sea today?”'
    ], [
      '郵便局のダイヤル電話は村でいちばん古い電話だ。7番がなかなかつながらなかった。',
      '7番は灯台守のおじいさんの番号だった。おじいさんは手紙より電話が好きだった。',
      'ペリは毎週木曜に電話して天気を聞いた。灯台からは海がすべて見えた。',
      '電話が使えない間、ペリは自分で丘を登った。',
      'ダイヤルが七回回る。「もしもし、今日の海はどうですか？」'
    ], [
      '邮局的拨盘电话是村里最老的电话。7号总是拨不通。',
      '7号是灯塔看守爷爷的号码。爷爷喜欢打电话胜过写信。',
      '每个星期四，佩丽都会打电话问天气。从灯塔上能看到整片大海。',
      '电话坏了的那阵子，佩丽亲自爬上了山坡。',
      '拨盘转了七下。"喂，今天的海怎么样？"'
    ]),
    summer_05: M('ballast_01', T('불이 켜져 있는 동안', 'While the Light Is On', '明かりがついている間は', '灯亮着的时候'), 'pool lamp father dark child', [
      '수영장 형광등은 밤 수영을 위한 것이다. 바다는 매일 밤 마지막으로 불을 끈다.',
      '어릴 적 바다는 물을 무서워했다. 아버지가 형광등 아래에서 가르쳐 주었다.',
      '"불이 켜져 있는 동안은 아빠가 여기 있어."',
      '불이 늦게 켜지자, 아이들이 물가에서 머뭇거렸다.',
      '불이 바로 켜진다. 바다는 오늘 한 아이에게 물에 뜨는 법을 가르친다.'
    ], [
      'The pool lights are for night swimming. Every night, Bada is the last to switch them off.',
      'As a child, Bada was afraid of water. His father taught him under these lights.',
      '“As long as the light is on, Dad is right here.”',
      'When the lights came on late, the children hung back at the edge.',
      'The lights come on at once. Tonight Bada teaches a child how to float.'
    ], [
      'プールの蛍光灯は夜の水泳のためのもの。パダは毎晩、最後に明かりを消す。',
      '子どものころ、パダは水が怖かった。父が蛍光灯の下で教えてくれた。',
      '「明かりがついている間は、パパがここにいるよ」',
      '明かりがなかなかつかないと、子どもたちはプールサイドでためらった。',
      '明かりがすぐにつく。今夜パダは、ひとりの子に浮き方を教える。'
    ], [
      '泳池的日光灯是为夜泳准备的。大海每晚最后一个关灯。',
      '小时候大海很怕水。是爸爸在这些灯下教会他的。',
      '"只要灯亮着，爸爸就在这儿。"',
      '灯亮得太慢时，孩子们都在池边犹豫。',
      '灯一下子亮了。今晚，大海教一个孩子怎样浮起来。'
    ]),
    summer_06: M('thermo_01', T('할머니 온도', 'Grandma’s Temperature', 'おばあちゃんの温度', '奶奶的温度'), 'icecream thermometer grandma kids recipe', [
      '펭의 아이스크림 가게 온도계는 늘 조금 모자라게 말했다.',
      '펭은 알면서도 그냥 뒀다. 할머니가 "조금 더 차게"라고 하던 숫자였다.',
      '할머니의 레시피는 아주 차갑고 아주 달았다. 마을 아이들이 줄을 섰다.',
      '올여름, 조카가 가게를 돕기로 했다. 정확한 숫자를 알려 줘야 했다.',
      '바늘이 제자리를 찾는다. 펭은 레시피 맨 위에 "할머니 온도: 조금 더 차게"라고 적는다.'
    ], [
      'The thermometer in Peng’s ice-cream shop always read a little short.',
      'Peng knew and left it. It was Grandma’s number: “a little colder.”',
      'Grandma’s recipe was very cold and very sweet. The village kids lined up for it.',
      'This summer Peng’s nephew is helping out. He needs the real numbers.',
      'The needle finds its place. At the top of the recipe Peng writes: “Grandma’s temperature: a little colder.”'
    ], [
      'ペンのアイス屋の温度計は、いつも少し足りない数字を示していた。',
      'ペンは知っていてそのままにした。おばあちゃんの「もう少し冷たく」の数字だった。',
      'おばあちゃんのレシピはとても冷たくて、とても甘かった。村の子どもたちが並んだ。',
      '今年の夏は甥が店を手伝う。正しい数字を教えなければならない。',
      '針が正しい位置に戻る。ペンはレシピのいちばん上に「おばあちゃんの温度：もう少し冷たく」と書く。'
    ], [
      '阿鹏冰淇淋店的温度计，读数总是差一点。',
      '阿鹏明知道也没去管。那是奶奶说的"再冷一点"的数字。',
      '奶奶的配方又冰又甜。村里的孩子们都来排队。',
      '今年夏天，外甥来店里帮忙。得告诉他准确的数字。',
      '指针回到了正确的位置。阿鹏在配方最上面写下："奶奶的温度：再冷一点。"'
    ]),
    summer_07: M('transmitter_01', T('종점 도착', 'Last Stop, Arrived', '終点到着', '终点站到了'), 'bus radio garage kitchen sunset', [
      '말순의 버스에는 무전기가 있다. 종점 정비소와 이어진다.',
      '무전 너머에서는 늘 같은 목소리가 대답했다. 정비소 아저씨, 말순의 남편.',
      '잡음이 심해지자 남편 목소리가 멀게 들렸다. 말순은 그게 싫었다.',
      '남편은 은퇴하고 정비소를 닫았다. 그래도 무전기는 집 부엌에 있다.',
      '"종점 도착." 잡음 없이 대답이 돌아온다. "수고했어, 밥 해 놨어."'
    ], [
      'Malsun’s bus has a radio set that reaches the garage at the end of the line.',
      'The same voice always answered: the garage mechanic, Malsun’s husband.',
      'When the static got bad, his voice sounded far away. Malsun hated that.',
      'He retired and closed the garage. But the other radio still sits in their kitchen.',
      '“Last stop, arrived.” The answer comes back clear. “Good work, dinner’s ready.”'
    ], [
      'マルスンのバスには無線機がある。終点の整備所につながっている。',
      '無線の向こうではいつも同じ声が答えた。整備所のおじさん、マルスンの夫。',
      '雑音がひどくなると、夫の声が遠く聞こえた。マルスンはそれがいやだった。',
      '夫は引退して整備所を閉めた。それでも無線機は家の台所にある。',
      '「終点到着」雑音のない返事が戻ってくる。「おつかれさま、ごはんできてるよ」'
    ], [
      '马顺的公交车上有台无线电，连着终点站的修车铺。',
      '电台那头回答的总是同一个声音：修车铺的师傅，马顺的丈夫。',
      '杂音一大，丈夫的声音就像隔得很远。马顺很不喜欢。',
      '丈夫退休了，修车铺也关了。可那台电台还摆在家里的厨房。',
      '"终点站到了。"没有杂音的回答传了回来："辛苦了，饭做好了。"'
    ]),
    summer_08: M('amp_01', T('마지막 무대', 'The Last Stage', '最後の舞台', '最后的舞台'), 'stage amp choir laugh fireworks', [
      '여름 축제 마지막 밤, 앰프는 바닷가 무대 위에 있다.',
      '올해 무대에 서는 건 마을 합창단이다. 단원 평균 나이 일흔둘.',
      '리허설 때 소리가 계속 끊겼다. 다들 웃었지만 관장은 웃지 못했다.',
      '축제가 끝나면 합창단은 해산한다. 마지막 무대였다.',
      '노래가 한 번도 끊기지 않는다. 불꽃이 바다 위에 피어난다.'
    ], [
      'On the last night of the summer festival, the amplifier stands on the beach stage.',
      'This year it’s the village choir’s turn. Average age: seventy-two.',
      'In rehearsal the sound kept cutting out. Everyone laughed, but the old owl couldn’t.',
      'After the festival the choir would disband. This was their last stage.',
      'The song never breaks once. Fireworks bloom over the sea.'
    ], [
      '夏祭りの最後の夜、アンプは浜辺の舞台の上にある。',
      '今年舞台に立つのは村の合唱団だ。団員の平均年齢は七十二歳。',
      'リハーサルでは音が何度も途切れた。みんな笑ったが、館長は笑えなかった。',
      '祭りが終われば合唱団は解散する。最後の舞台だった。',
      '歌は一度も途切れない。花火が海の上に咲く。'
    ], [
      '夏日祭典的最后一夜，功放摆在海边的舞台上。',
      '今年登台的是村里的合唱团。团员平均年龄七十二岁。',
      '彩排时声音一直断。大家都笑了，馆长却笑不出来。',
      '祭典结束后合唱团就要解散了。这是最后一场演出。',
      '歌声一次也没有中断。烟花在海面上绽放。'
    ]),
    autumn_01: M('projector_01', T('그 장면', 'That Scene', 'あの場面', '那个镜头'), 'cinema projector couple emptyseat tear', [
      '염 사장의 영화관은 스크린이 하나다. 영사기도 하나.',
      '매년 가을, 같은 영화를 하루 상영한다. 아내와 처음 본 영화.',
      '아내는 늘 같은 장면에서 울었다. 염 사장은 그때마다 아내를 봤다.',
      '올해는 객석에 혼자다. 필름이 한 칸씩 밀려 장면이 어긋났다.',
      '필름이 정확히 돈다. 그 장면에서, 염 사장이 처음으로 운다.'
    ], [
      'Mr. Yeom’s cinema has one screen. And one projector.',
      'Every autumn he shows the same film for one day. The first film he saw with his wife.',
      'She always cried at the same scene. And every time, he watched her instead.',
      'This year he sits alone. The film slipped a frame at a time, and the scenes fell out of step.',
      'The film runs true. At that scene, for the first time, Mr. Yeom cries.'
    ], [
      'ヨム社長の映画館はスクリーンがひとつ。映写機もひとつ。',
      '毎年秋、同じ映画を一日だけ上映する。妻と初めて観た映画。',
      '妻はいつも同じ場面で泣いた。ヨム社長はそのたびに妻を見ていた。',
      '今年は客席にひとりだ。フィルムがひとコマずつずれて、場面が合わなかった。',
      'フィルムが正確に回る。あの場面で、ヨム社長が初めて泣く。'
    ], [
      '阎老板的电影院只有一块银幕，也只有一台放映机。',
      '每年秋天，他都放同一部电影，只放一天。那是他和妻子一起看的第一部电影。',
      '妻子总在同一个镜头落泪。而他每次都在看她。',
      '今年，观众席上只有他一个人。胶片一格一格地错位，画面对不上了。',
      '胶片准确地转动着。在那个镜头，阎老板第一次哭了。'
    ]),
    autumn_02: M('phono_01', T('첼로와 수리 책', 'A Cello and a Repair Book', 'チェロと修理の本', '大提琴与修理书'), 'bookshop record sea books gift', [
      '서점 구석 전축은 손님이 없을 때만 돈다. 오소리 할아버지만의 시간.',
      '판은 한 장뿐이다. 젊은 시절 바다 건너에서 사 온 첼로 곡.',
      '할아버지는 그 판을 들으며 책을 고쳤다. 찢어진 책장, 떨어진 표지.',
      '바늘이 튀기 시작하자 책 고치는 손도 자꾸 멈췄다.',
      '첼로가 끝까지 흐른다. 할아버지가 토리에게 낡은 수리 책 한 권을 건넨다.'
    ], [
      'The record player in the corner only turns when the shop is empty. Old Badger’s own hour.',
      'He has one record. A cello piece he bought across the sea when he was young.',
      'He mended books while it played. Torn pages, loose covers.',
      'When the needle started skipping, his mending hands kept stopping, too.',
      'The cello plays to the end. Old Badger hands Tori a worn repair manual.'
    ], [
      '本屋の片隅のレコードは、客のいないときだけ回る。アナグマじいさんだけの時間。',
      'レコードは一枚きり。若いころ海の向こうで買ったチェロの曲。',
      'じいさんはそれを聞きながら本を直した。破れたページ、取れた表紙。',
      '針が飛び始めると、本を直す手もたびたび止まった。',
      'チェロが最後まで流れる。じいさんがトリに古い修理の本を一冊手渡す。'
    ], [
      '书店角落的电唱机只在没有客人时转。那是獾爷爷独有的时光。',
      '唱片只有一张。是年轻时在海那边买的大提琴曲。',
      '爷爷边听边修书。撕破的书页，脱落的封面。',
      '唱针开始跳以后，修书的手也总停下来。',
      '大提琴一直拉到最后。爷爷递给托莉一本旧旧的修理书。'
    ]),
    autumn_03: M('vending_01', T('행운 거스름돈', 'Lucky Change', 'しあわせのおつり', '幸运零钱'), 'vending kids candy coin smile', [
      '편의점 앞 자판기는 수진이 가게를 맡던 날부터 있었다.',
      '잔돈이 안 나오자 아이들이 더는 동전을 넣지 않았다.',
      '사실 그 자판기엔 비밀이 있었다. 수진이 가끔 거스름돈 칸에 사탕을 넣어 두었다.',
      '아이들은 그걸 "행운 거스름돈"이라고 불렀다.',
      '짤랑, 동전이 떨어진다. 오늘은 사탕도 하나.'
    ], [
      'The vending machine outside the shop has been there since Sujin took over.',
      'When the change stopped coming, the children stopped putting in coins.',
      'The machine had a secret. Now and then Sujin slipped a sweet into the change slot.',
      'The children called it “lucky change.”',
      'Clink—a coin drops. And today, a sweet as well.'
    ], [
      'コンビニの前の自販機は、スジンが店を任された日からある。',
      'おつりが出なくなると、子どもたちはもう小銭を入れなくなった。',
      '実はあの自販機には秘密があった。スジンがときどきおつり口に飴を入れておいたのだ。',
      '子どもたちはそれを「しあわせのおつり」と呼んだ。',
      'チャリン、と小銭が落ちる。今日は飴もひとつ。'
    ], [
      '便利店门口的售货机，从秀珍接手店铺那天起就在了。',
      '找不出零钱以后，孩子们就不再往里投硬币了。',
      '其实那台售货机有个秘密：秀珍偶尔会在找零口放一颗糖。',
      '孩子们管那叫"幸运零钱"。',
      '叮当，硬币掉了下来。今天还有一颗糖。'
    ]),
    autumn_04: M('stamp_01', T('참 잘했어요', 'Well Done', 'よくできました', '真棒'), 'classroom stamp kids notebook hug', [
      '사슴 선생님의 도장 기계는 "참 잘했어요"를 찍는다.',
      '도장이 늦게 찍히자 아이들은 공책을 들고 한참을 기다렸다.',
      '선생님은 알았다. 기다리는 동안 아이들의 어깨가 조금씩 내려간다는 걸.',
      '선생님도 어릴 적 받은 도장 한 개를 아직 간직하고 있다.',
      '도장이 제때, 또렷하게 찍힌다. 아이가 공책을 꼭 안는다.'
    ], [
      'Ms. Deer’s stamping machine prints “Well done.”',
      'When the stamp came down late, the children stood waiting with their notebooks.',
      'She knew that while they waited, their shoulders sank a little.',
      'She still keeps the one stamp she got as a child.',
      'The stamp lands on time, crisp and clear. A child hugs the notebook tight.'
    ], [
      'シカ先生のスタンプ機は「よくできました」を押す。',
      'スタンプが遅れると、子どもたちはノートを持ってずっと待っていた。',
      '先生は知っていた。待っている間に、子どもたちの肩が少しずつ下がっていくことを。',
      '先生も子どものころにもらったスタンプをひとつ、今も大事にしている。',
      'スタンプが時間どおり、くっきり押される。子どもがノートをぎゅっと抱きしめる。'
    ], [
      '鹿老师的盖章机印的是"真棒"。',
      '章盖得慢了，孩子们就拿着本子站着等。',
      '老师知道，等着等着，孩子们的肩膀会一点点垂下去。',
      '老师自己也还留着小时候得到的那一个章。',
      '章准时盖下，清清楚楚。孩子把本子紧紧抱在怀里。'
    ]),
    autumn_05: M('towerclock_01', T('다시 흐르게', 'Let It Flow Again', 'もう一度流れるように', '让它重新流动'), 'tower name view gears carve', [
      '시계탑은 마을에서 가장 높은 곳이다. 까치는 매일 계단 이백 칸을 오른다.',
      '시계탑 안쪽 벽에 이름 하나가 새겨져 있다. 토리 어머니의 이름.',
      '까치가 어렸을 때, 수달 정비사가 시계탑 꼭대기에서 마을을 내려다보았다.',
      '"시간은 고치는 게 아니야." 그녀가 말했다. "다시 흐르게 해 주는 거지."',
      '바늘이 멈추지 않고 돈다. 토리는 어머니의 이름 옆에 작게 자기 이름을 새긴다.'
    ], [
      'The clock tower is the highest place in the village. Kkachi climbs its two hundred steps every day.',
      'On the wall inside, a name is carved. Tori’s mother’s name.',
      'When Kkachi was small, an otter mechanic stood at the very top and looked down over the village.',
      '“You don’t fix time,” she said. “You help it flow again.”',
      'The hands turn without a stumble. Beside her mother’s name, Tori carves her own, small.'
    ], [
      '時計塔は村でいちばん高い場所だ。カササギは毎日二百段の階段を上る。',
      '時計塔の内壁に、ひとつの名前が刻まれている。トリの母の名前。',
      'カササギが小さかったころ、カワウソの修理屋が塔のてっぺんから村を見下ろしていた。',
      '「時間は直すものじゃない。もう一度流れるようにしてあげるの」',
      '針が止まらずに回る。トリは母の名前の横に、小さく自分の名前を刻む。'
    ], [
      '钟楼是村里最高的地方。喜鹊每天都要爬两百级台阶。',
      '钟楼内壁上刻着一个名字。托莉母亲的名字。',
      '喜鹊小时候，一位水獭修理师站在钟楼顶上，俯瞰着村子。',
      '"时间不是用来修的。是要让它重新流动起来。"',
      '指针不停地转动。托莉在母亲的名字旁，小小地刻下自己的名字。'
    ], true),
    autumn_06: M('thermostat_01', T('먼저 배운 사람', 'The One Who Learned First', '先に学んだ人', '先学会的人'), 'workshop thermostat grin lesson wrench', [
      '비버는 토리네 옆집 정비사다. 둘은 공구를 빌려주며 산다.',
      '비버의 작업장 온도조절기는 난방이 꺼지지 않았다. 덕분에 겨울 내내 땀을 흘렸다.',
      '"고칠 수 있었는데, 네 솜씨가 보고 싶었어." 비버가 씩 웃는다.',
      '비버는 토리 어머니에게 일을 배웠다. 토리보다 먼저.',
      '난방이 제때 꺼진다. 비버가 어머니의 오래된 렌치를 토리에게 돌려준다.'
    ], [
      'Beaver is the mechanic next door. The two of them live by lending each other tools.',
      'The thermostat in his workshop wouldn’t switch the heat off. He sweated all winter.',
      '“I could’ve fixed it. I wanted to see your work.” Beaver grins.',
      'Beaver learned the trade from Tori’s mother. Before Tori did.',
      'The heat switches off right on time. Beaver gives Tori back her mother’s old wrench.'
    ], [
      'ビーバーはトリの隣の整備士だ。二人は工具を貸し借りして暮らしている。',
      'ビーバーの作業場のサーモスタットは暖房が切れなかった。おかげで冬じゅう汗をかいた。',
      '「直せたんだけどさ、君の腕前が見たかったんだ」ビーバーがにやりと笑う。',
      'ビーバーはトリの母に仕事を習った。トリよりも先に。',
      '暖房が時間どおりに切れる。ビーバーが母の古いレンチをトリに返す。'
    ], [
      '河狸是托莉家隔壁的修理工。两人靠互相借工具过日子。',
      '河狸工作间的温控器关不掉暖气。害他整个冬天都在冒汗。',
      '"我本来能修的，就是想看看你的手艺。"河狸咧嘴一笑。',
      '河狸跟托莉的母亲学过手艺。比托莉还早。',
      '暖气准时关上了。河狸把母亲那把旧扳手还给了托莉。'
    ], true),
    autumn_07: M('pa_01', T('오후에 비', 'Rain This Afternoon', '午後から雨', '午后有雨'), 'speaker village laugh parrot rain', [
      '마을 방송은 아침 여덟 시에 시작한다. 앵무가 안내를 읽는다.',
      '방송 소리가 작아지자 사람들은 창문을 열고 귀를 기울였다.',
      '"오늘 오후 비 소식이 있습니다." 골목마다 "뭐라고?" "비요오!" 하는 소리가 오갔다.',
      '앵무는 사실 그게 조금 즐거웠다.',
      '방송이 또렷하게 나간다. 그리고 오후에 정말 비가 온다.'
    ], [
      'The village broadcast starts at eight in the morning. Aengmu reads the notices.',
      'When the speakers grew faint, people opened their windows to listen.',
      '“Rain this afternoon.” Down every alley went “What?” and “RAIN!”',
      'Secretly, Aengmu rather enjoyed it.',
      'The broadcast goes out loud and clear. And in the afternoon, it really rains.'
    ], [
      '村内放送は朝八時に始まる。オウムがお知らせを読む。',
      '放送の音が小さくなると、人々は窓を開けて耳をすました。',
      '「午後から雨の予報です」路地ごとに「なんだって？」「あーめー！」の声が行き交った。',
      'オウムは実はそれが少し楽しかった。',
      '放送がくっきりと流れる。そして午後、本当に雨が降る。'
    ], [
      '村里的广播早上八点开始。鹦鹉读通知。',
      '广播声音变小后，大家都打开窗户侧耳听。',
      '"今天下午有雨。"每条巷子里都在喊"什么？""下——雨——！"',
      '其实鹦鹉觉得这样还挺好玩。',
      '广播清清楚楚地播了出去。到了下午，真的下起了雨。'
    ]),
    autumn_08: M('pocketwatch_01', T('진짜 기록', 'A Real Record', '本当の記録', '真正的纪录'), 'festival pocketwatch runners granddaughter finish', [
      '가을 축제의 달리기 시간은 미숙이 잰다. 남편이 쓰던 회중시계로.',
      '시계가 늦게 가자, 그해엔 모두가 신기록을 세웠다.',
      '미숙은 웃었다. 남편도 늘 기록을 후하게 쟀다.',
      '올해는 손녀가 처음 달린다.',
      '바늘이 정확히 간다. 손녀의 기록은 진짜 기록이고, 꽤 빠르다.'
    ], [
      'At the autumn festival, Misuk times the races. With her husband’s old pocket watch.',
      'When the watch ran slow, everyone set a new record that year.',
      'Misuk laughed. Her husband always timed generously, too.',
      'This year her granddaughter runs for the first time.',
      'The hands keep true time. Her granddaughter’s record is a real one, and quite fast.'
    ], [
      '秋祭りのかけっこは、ミスクがタイムを計る。夫が使っていた懐中時計で。',
      '時計が遅れた年は、みんなが新記録を出した。',
      'ミスクは笑った。夫もいつも記録を甘く計っていた。',
      '今年は孫娘が初めて走る。',
      '針が正確に進む。孫娘の記録は本当の記録で、なかなか速い。'
    ], [
      '秋日祭典的赛跑由美淑计时。用的是老伴的怀表。',
      '表走慢的那年，大家都创了新纪录。',
      '美淑笑了。老伴计时也总是很宽厚。',
      '今年，孙女第一次参加赛跑。',
      '指针走得准准的。孙女的成绩是真正的纪录，而且还挺快。'
    ]),
    winter_01: M('fatherwatch_01', T('첫 손님', 'The First Customer', '最初のお客さん', '第一位客人'), 'pocketwatch photo shop barber apron', [
      '철수가 맡긴 아버지의 회중시계. 뚜껑이 붙어 열리지 않았다.',
      '뚜껑 안쪽에 작은 사진이 있었다. 젊은 아버지와, 수달 정비사.',
      '아버지는 시계방의 첫 손님이었다. 사진 뒤에 개업 날짜가 적혀 있었다.',
      '철수가 말한다. "아버지는 늘 그랬어요. 그 수달 부인의 시계가 마을에서 제일 정직하다고."',
      '토리는 사진 속 어머니의 앞치마를 본다. 지금 자기가 두른 것과 똑같은 주머니.'
    ], [
      'The pocket watch Cheolsu left behind. Its lid was stuck fast.',
      'Inside the lid was a tiny photo. His father, young, and an otter mechanic.',
      'His father was the clock shop’s first customer. The opening day was written on the back.',
      'Cheolsu says, “Dad always said it. That otter lady’s clocks were the most honest in the village.”',
      'Tori looks at the apron her mother wears in the photo. The same pocket as the one she wears now.'
    ], [
      'チョルスが預けた父の懐中時計。ふたがくっついて開かなかった。',
      'ふたの内側に小さな写真があった。若き日の父と、カワウソの修理屋。',
      '父は時計屋の最初の客だった。写真の裏に開店の日付が書いてあった。',
      'チョルスが言う。「父はいつも言ってました。あのカワウソの奥さんの時計は村でいちばん正直だって」',
      'トリは写真の中の母のエプロンを見る。今自分がつけているのと同じポケット。'
    ], [
      '哲洙托付的父亲的怀表。表盖粘住了，打不开。',
      '表盖内侧有一张小照片。年轻的父亲，和一位水獭修理师。',
      '父亲是这家钟表铺的第一位客人。照片背面写着开业的日期。',
      '哲洙说："父亲总说，那位水獭太太修的表，是村里最诚实的。"',
      '托莉看着照片里母亲的围裙。和她现在系着的，是同样的口袋。'
    ], true),
    winter_02: M('blanket_01', T('창가 자리', 'The Window Seat', '窓際の席', '靠窗的座位'), 'cafe window writer sea manuscript', [
      '몽글의 카페는 겨울이면 의자마다 전기장판을 깐다.',
      '창가 자리엔 매일 같은 손님이 온다. 글을 쓰는 할머니.',
      '장판 한쪽이 식자, 할머니는 자리를 옮기지 않고 담요를 두 겹 덮었다.',
      '"이 자리에서 바다가 제일 잘 보여서요." 할머니가 말했다.',
      '양쪽이 다시 따뜻하다. 할머니의 원고가 마지막 장에 닿는다.'
    ], [
      'In winter, Monggeul’s café lays a heated mat on every chair.',
      'The same customer comes to the window seat every day. An old lady who writes.',
      'When one side of the mat went cold, she didn’t move. She just wrapped up in two blankets.',
      '“This is where you can see the sea best,” she said.',
      'Both sides are warm again. Her manuscript reaches its final page.'
    ], [
      'モングルのカフェは冬になると、椅子ごとに電気カーペットを敷く。',
      '窓際の席には毎日同じ客が来る。物を書くおばあさん。',
      'カーペットの片側が冷えても、おばあさんは席を移らず毛布を二枚かけた。',
      '「この席がいちばん海がよく見えるのよ」とおばあさんは言った。',
      '両側がまた温かい。おばあさんの原稿が最後のページに届く。'
    ], [
      '一到冬天，团团的咖啡店就在每把椅子上铺电热毯。',
      '靠窗的座位每天都坐着同一位客人。一位写东西的老奶奶。',
      '电热毯一边凉了，奶奶也没换座位，只是多盖了一层毯子。',
      '"坐在这儿，海看得最清楚。"奶奶说。',
      '两边又都暖和了。奶奶的稿子写到了最后一页。'
    ]),
    winter_03: M('boiler_01', T('주전자 한 번 더', 'One More Kettle', 'もう一度やかんを', '再烧一壶'), 'hillhouse kettle feet laugh steam', [
      '덕배와 순자의 집은 언덕 위 마지막 집이다. 보일러가 마을에서 제일 늙었다.',
      '물이 미지근해지자, 둘은 주전자로 물을 데워 서로의 발을 씻겨 주었다.',
      '"보일러 고치지 말까?" 덕배가 농담했다. 순자가 등을 찰싹 때렸다.',
      '사실 둘 다 조금 아쉬웠다.',
      '뜨거운 물이 나온다. 그래도 오늘 밤은 주전자를 한 번 더 데운다.'
    ], [
      'Deokbae and Sunja live in the last house up the hill. Their boiler is the oldest in the village.',
      'When the water went lukewarm, they heated it in a kettle and washed each other’s feet.',
      '“Shall we not fix the boiler?” Deokbae joked. Sunja gave his back a smack.',
      'Truth be told, they were both a little sorry.',
      'Hot water runs again. Even so, tonight they put the kettle on once more.'
    ], [
      'トクベとスンジャの家は丘の上の最後の家だ。ボイラーは村でいちばん年寄りだ。',
      'お湯がぬるくなると、二人はやかんでお湯を沸かし、互いの足を洗った。',
      '「ボイラー、直さないでおくか？」トクベが冗談を言った。スンジャが背中をぴしゃりと叩いた。',
      '本当は二人とも、少し名残惜しかった。',
      '熱いお湯が出る。それでも今夜は、もう一度やかんを火にかける。'
    ], [
      '德培和顺子家是山坡上最后一户。他们的锅炉是村里最老的。',
      '水变温以后，两人用水壶烧水，互相给对方洗脚。',
      '"锅炉要不就别修了？"德培开玩笑。顺子"啪"地拍了他的背一下。',
      '其实，两个人都有点舍不得。',
      '热水出来了。可今晚，他们还是又烧了一壶水。'
    ]),
    winter_04: M('tree_01', T('종이 별', 'Paper Stars', '紙の星', '纸星星'), 'square tree paperstars wishes lights', [
      '크리스마스 트리는 광장 한가운데 선다. 장식은 향숙이 맡는다.',
      '조명 절반이 꺼지자, 아이들이 종이 별을 만들어 빈자리에 달았다.',
      '별에는 소원이 적혀 있었다. "엄마 빨리 오기", "눈 많이 오기".',
      '향숙의 딸도 올해는 돌아온다고 했다.',
      '불이 모두 켜진다. 종이 별들도 그대로 매달려 반짝인다.'
    ], [
      'The Christmas tree stands in the middle of the square. Hyangsuk does the decorating.',
      'When half the lights went out, the children made paper stars to fill the gaps.',
      'Wishes were written on them, like “Mom, come home soon” and “Lots of snow.”',
      'Hyangsuk’s daughter says she’s coming home this year, too.',
      'Every light comes on. The paper stars stay up and shine along with them.'
    ], [
      'クリスマスツリーは広場の真ん中に立つ。飾りつけはヒャンスクの担当だ。',
      '電飾が半分消えると、子どもたちが紙の星を作って空いたところに飾った。',
      '星には「ママがはやく帰ってきますように」「雪がたくさん降りますように」と願いごとが書いてあった。',
      'ヒャンスクの娘も今年は帰ってくると言っていた。',
      '明かりがすべてつく。紙の星もそのまま吊られて、きらきら光る。'
    ], [
      '圣诞树立在广场正中央。装饰由香淑负责。',
      '彩灯灭了一半，孩子们就做了纸星星，挂在空着的地方。',
      '星星上写着愿望："妈妈快点回来""下好多好多雪"。',
      '香淑的女儿也说，今年会回来。',
      '所有的灯都亮了。纸星星也还挂着，一起闪闪发光。'
    ]),
    winter_05: M('nightradio_01', T('무사히 돌아왔습니다', 'All Home Safely', '無事に戻りました', '都平安回来了'), 'studio postcard lighthouse boats mic', [
      '바미의 심야 방송은 새벽 두 시에 시작한다. 듣는 사람은 많지 않다.',
      '매일 밤 사연이 하나 온다. 등대지기의 엽서.',
      '새벽마다 잡음이 끼자, 바미는 등대지기가 듣지 못할까 봐 걱정했다.',
      '엽서엔 늘 같은 말이 적혀 있었다. "오늘도 배들이 무사히 돌아왔습니다."',
      '잡음이 사라진다. "등대에서 듣고 계신 분, 오늘도 고맙습니다."'
    ], [
      'Bami’s late-night show starts at two in the morning. Not many people listen.',
      'One letter comes in every night. A postcard from the lighthouse keeper.',
      'When the dawn static started, Bami worried the keeper couldn’t hear.',
      'Every postcard said the same thing. “All the boats came home safely today.”',
      'The static is gone. “To our listener at the lighthouse: thank you, again tonight.”'
    ], [
      'バミの深夜放送は午前二時に始まる。聞いている人は多くない。',
      '毎晩、便りがひとつ届く。灯台守のはがき。',
      '明け方に雑音が入るようになると、バミは灯台守が聞けないのではと心配した。',
      'はがきにはいつも同じ言葉があった。「今日も船はみな無事に戻りました」',
      '雑音が消える。「灯台で聞いてくださっている方、今夜もありがとうございます」'
    ], [
      '巴米的深夜节目凌晨两点开始。听众并不多。',
      '每晚都会来一封信。是灯塔看守寄来的明信片。',
      '凌晨开始有杂音以后，巴米担心灯塔看守会听不清。',
      '明信片上总写着同一句话："今天，船也都平安回来了。"',
      '杂音消失了。"在灯塔收听的您，今晚也谢谢您。"'
    ]),
    winter_06: M('alarm_01', T('늦어도 와 주면 돼', 'Just Come, Even If You’re Late', '遅れても来てくれれば', '晚了也没关系，来就好'), 'alarm school hospital smile busstop', [
      '준의 알람시계는 할아버지가 준 두 번째 선물이다.',
      '알람이 안 울린 날, 준은 늦잠을 잤다. 할아버지 병원에 가는 날이었다.',
      '할아버지는 괜찮았다. "늦어도 와 주면 돼."',
      '그 말은 어딘가 미숙 할머니의 시계 이야기와 닮아 있었다.',
      '알람이 제때 울린다. 준은 오늘 할아버지보다 먼저 정류장에 간다.'
    ], [
      'Jun’s alarm clock is the second present Grandpa gave him.',
      'The day it didn’t ring, Jun overslept. It was the day of Grandpa’s hospital visit.',
      'Grandpa was fine. “It doesn’t matter if you’re late. Just come.”',
      'Somehow it sounded like Grandma Misuk’s story about her watch.',
      'The alarm rings right on time. Today Jun gets to the bus stop before Grandpa.'
    ], [
      'ジュンの目覚まし時計は、おじいちゃんがくれた二つ目の贈り物だ。',
      '目覚ましが鳴らなかった日、ジュンは寝坊した。おじいちゃんの病院の日だった。',
      'おじいちゃんは平気だった。「遅れても、来てくれればいいんだよ」',
      'その言葉は、どこかミスクおばあさんの時計の話に似ていた。',
      '目覚ましが時間どおりに鳴る。今日、ジュンはおじいちゃんより先にバス停へ行く。'
    ], [
      '小俊的闹钟是爷爷送他的第二件礼物。',
      '闹钟没响的那天，小俊睡过了头。那天是去医院看爷爷的日子。',
      '爷爷没事。"晚了也没关系，来就好。"',
      '这句话，有点像美淑奶奶讲的那块表的故事。',
      '闹钟准时响了。今天，小俊比爷爷先到了车站。'
    ]),
    winter_07: M('threeclocks_01', T('같은 시간', 'The Same Time', '同じ時間', '同一个时间'), 'library threeclocks antarctic letters together', [
      '도서관 벽에는 시계가 세 개 걸려 있다. 마을, 바다 건너 도시, 그리고 남극.',
      '남극 시계는 거북 사서의 아들 몫이다. 아들은 남극 기지에서 일한다.',
      '세 시계가 서로 어긋나자, 사서는 아들이 지금 몇 시인지 알 수 없었다.',
      '그래서 매일 아들에게 편지를 썼다. "지금 거기는 몇 시니?"',
      '세 바늘이 함께 움직인다. 사서는 편지 끝에 "우리, 같은 시간을 살고 있구나"라고 적는다.'
    ], [
      'Three clocks hang on the library wall. The village, a city across the sea, and Antarctica.',
      'The Antarctic clock is for Mrs. Turtle’s son. He works at a research station there.',
      'When the three clocks drifted apart, she couldn’t tell what time it was for him.',
      'So every day she wrote him a letter. “What time is it there now?”',
      'The three hands move together. She ends her letter: “We’re living the same hours, you and I.”'
    ], [
      '図書館の壁には時計が三つかかっている。村、海の向こうの街、そして南極。',
      '南極の時計はカメ司書の息子の分だ。息子は南極の基地で働いている。',
      '三つの時計がずれてしまうと、司書は息子が今何時なのかわからなくなった。',
      'だから毎日息子に手紙を書いた。「今そっちは何時？」',
      '三本の針がそろって動く。司書は手紙の最後に「私たち、同じ時間を生きているのね」と書く。'
    ], [
      '图书馆墙上挂着三座钟：村子、海那边的城市，还有南极。',
      '南极那座钟是为乌龟管理员的儿子挂的。他在南极科考站工作。',
      '三座钟走得不一样了，她就不知道儿子那边现在几点。',
      '于是她每天给儿子写信："你那边现在几点？"',
      '三根指针一起走动。她在信的末尾写道："原来我们，过着同样的时间。"'
    ]),
    winter_08: M('motherclock_01', T('어머니의 벽시계', 'Mother’s Wall Clock', '母の壁時計', '母亲的挂钟'), 'stoppedclock note mother pendulum morning', [
      '어머니의 벽시계는 어머니가 떠난 날 밤에 멈췄다. 토리는 그 뒤로 시계를 열지 못했다.',
      '시계 안쪽에 쪽지가 있었다. 어머니의 글씨.',
      '"토리야, 이걸 읽고 있다면 너는 이 시계를 고친 거야. 그럼 이미 다 배운 거란다."',
      '종이 울리고, 진자가 흔들리고, 바늘이 간다. 시계방에 다시 소리가 가득하다.',
      '아침, 시계방 문이 열린다. 오늘의 첫 손님이 문 종을 울린다.'
    ], [
      'Mother’s wall clock stopped the night she passed away. Tori had never been able to open it since.',
      'Inside the clock was a note. Mother’s handwriting.',
      '“Tori, if you’re reading this, you’ve fixed this clock. Then you’ve already learned everything.”',
      'The bell rings, the pendulum swings, the hands move. The shop is full of sound again.',
      'In the morning, the shop door opens. Today’s first customer rings the bell.'
    ], [
      '母の壁時計は、母が旅立った夜に止まった。トリはそれ以来、時計を開けられなかった。',
      '時計の内側にメモがあった。母の字。',
      '「トリ、これを読んでいるなら、あなたはこの時計を直したのね。それなら、もう全部学んだのよ」',
      '鐘が鳴り、振り子が揺れ、針が進む。時計屋がまた音で満ちる。',
      '朝、時計屋の扉が開く。今日最初のお客さんがドアベルを鳴らす。'
    ], [
      '母亲的挂钟，在母亲离开的那个夜里停了。从那以后，托莉一直没能打开它。',
      '钟的里面有一张字条。是母亲的字迹。',
      '"托莉，如果你正在读这张字条，说明你修好了这座钟。那你就已经全都学会了。"',
      '钟声响起，钟摆摇动，指针前行。钟表铺里又充满了声音。',
      '早晨，钟表铺的门打开了。今天的第一位客人摇响了门铃。'
    ], true),
    hidden_01: M('toolbox_01', T('첫 수리', 'The First Repair', '初めての修理', '第一次修理'), 'toolbox child lamp clap light', [
      '토리의 첫 공구함은 어머니가 만들어 준 것이다. 손잡이에 토리의 이름이 새겨져 있다.',
      '여섯 살, 토리는 처음으로 무언가를 고쳤다. 고장 난 장난감 등불.',
      '불이 켜지자 어머니가 박수를 쳤다. 너무 크게 쳐서 둘 다 웃음이 터졌다.',
      '"고친다는 건, 누군가의 하루를 돌려주는 거야."',
      '공구함 바닥에서 그 등불이 나온다. 토리가 스위치를 켠다.'
    ], [
      'Tori’s first toolbox was made by her mother. Tori’s name is carved into the handle.',
      'At six, Tori fixed something for the first time. A broken toy lantern.',
      'When it lit up, Mother clapped. So loudly that they both burst out laughing.',
      '“To fix something is to give someone their day back.”',
      'At the bottom of the toolbox lies that lantern. Tori switches it on.'
    ], [
      'トリの最初の道具箱は母が作ってくれたものだ。取っ手にトリの名前が刻まれている。',
      '六歳のとき、トリは初めて何かを直した。壊れたおもちゃのランタン。',
      '明かりがつくと、母が拍手した。あまりに大きな音で、二人とも吹き出した。',
      '「直すっていうのはね、誰かの一日を返してあげることなの」',
      '道具箱の底から、あのランタンが出てくる。トリがスイッチを入れる。'
    ], [
      '托莉的第一个工具箱是母亲做的。提手上刻着托莉的名字。',
      '六岁那年，托莉第一次修好了东西。一盏坏掉的玩具灯笼。',
      '灯亮起来时，母亲拍起了手。拍得太响，两人都笑出了声。',
      '"修东西，就是把某个人的一天还给他。"',
      '工具箱底下躺着那盏灯笼。托莉按下了开关。'
    ], true),
    hidden_02: M('lighthouse_01', T('어머니의 편지', 'Mother’s Letter', '母の手紙', '母亲的信'), 'lighthouse letter keeper ledger beam', [
      '바닷가 등대 시계는 등대지기 할아버지의 것이다. 매일 밤 엽서를 보내던 그 사람.',
      '할아버지가 토리에게 오래된 편지 한 통을 건넸다. 받는 사람은 토리.',
      '"보내지 못한 편지란다. 네 어머니가 마지막 겨울에 맡겼지."',
      '편지는 가게 장부 같았다. 손님 이름, 고친 물건, 그리고 줄마다 "오늘 토리가 웃음".',
      '등대 불빛이 바다를 쓸고 지나간다. 배들이 모두 무사히 돌아온다.'
    ], [
      'The lighthouse clock belongs to the old keeper. The one who sent a postcard every night.',
      'He handed Tori an old letter. It was addressed to her.',
      '“A letter that was never sent. Your mother left it with me, her last winter.”',
      'It read like a shop ledger. Customers’ names, things repaired, and on every line: “Tori laughed today.”',
      'The beam sweeps across the sea. Every boat comes home safely.'
    ], [
      '海辺の灯台の時計は灯台守のおじいさんのものだ。毎晩はがきを送っていた、あの人。',
      'おじいさんがトリに古い手紙を一通手渡した。宛名はトリ。',
      '「出せなかった手紙だよ。君のお母さんが最後の冬に預けていったんだ」',
      '手紙は店の帳簿のようだった。客の名前、直したもの、そして行ごとに「今日、トリが笑った」。',
      '灯台の光が海をなでていく。船はみな無事に戻ってくる。'
    ], [
      '海边灯塔的钟属于灯塔看守爷爷。就是每晚寄明信片的那个人。',
      '爷爷递给托莉一封旧信。收信人是托莉。',
      '"这是一封没寄出去的信。是你母亲最后那个冬天托我保管的。"',
      '信读起来像店里的账本：客人的名字、修好的东西，每一行都写着"今天托莉笑了"。',
      '灯塔的光扫过海面。船都平安回来了。'
    ], true)
  };

  root.TS_CONTENT = { CUSTOMERS: C, ITEMS: I, SAY: SAY, MEMORIES: MEM };
})(typeof globalThis !== 'undefined' ? globalThis : this);
