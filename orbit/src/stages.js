/* NEXI'S MARBLE ORBIT — the 48 stages (4 zones × 12), 10 sandbox rooms, and the weekly challenge pool (spec A3).
 * Terrain is [x1, y1, x2, y2, thickness] in the 1920 × 1080 room. Fixed devices are part of the stage and cost nothing.
 * Hidden stars sit on a second route the build-time solver found (tests/gen-proofs.sh); proofs.js keeps both routes
 * so the tests can show every stage is solvable within budget, with ★2 and with all three stars. */
(function (root) {
  'use strict';
  function T(ko, en, ja, zh) { return [ko, en, ja, zh]; }
  var Z1 = ['D_RAMP', 'D_PLATFORM', 'D_MIRROR'];
  var Z2 = Z1.concat(['D_GRAV_FLIP', 'D_GRAV_WELL']);
  var Z3 = Z2.concat(['D_PORTAL', 'D_SLOW']);
  var Z4 = Z3.concat(['D_FAN', 'D_MAGNET', 'D_SPRING']);
  var Z4M = Z2.concat(['D_SLOW', 'D_FAN', 'D_MAGNET', 'D_SPRING']); // the machine wing without portals
  function F(x1, y1, x2, y2, th) { return [x1, y1, x2, y2, th || 16]; }
  /* the exit in a little room open on one side: up · down · left · right */
  function cup(x, y, open) {
    if (open === 'down') return [F(x - 64, y + 46, x - 64, y - 50), F(x - 64, y - 50, x + 64, y - 50), F(x + 64, y - 50, x + 64, y + 46)];
    if (open === 'left') return [F(x - 46, y - 64, x + 50, y - 64), F(x + 50, y - 64, x + 50, y + 64), F(x + 50, y + 64, x - 46, y + 64)];
    if (open === 'right') return [F(x + 46, y - 64, x - 50, y - 64), F(x - 50, y - 64, x - 50, y + 64), F(x - 50, y + 64, x + 46, y + 64)];
    return [F(x - 64, y - 46, x - 64, y + 50), F(x - 64, y + 50, x + 64, y + 50), F(x + 64, y + 50, x + 64, y - 46)];
  }
  function room() { return [F(0, 0, 1920, 0, 24), F(0, 1080, 1920, 1080, 24), F(0, 0, 0, 1080, 24), F(1920, 0, 1920, 1080, 24)]; }
  function fx(d, x, y, r, p) { return { d: d, x: x, y: y, r: r || 0, p: p || 0 }; }
  function cat() { var out = []; for (var i = 0; i < arguments.length; i++) out = out.concat(Array.isArray(arguments[i][0]) ? arguments[i] : [arguments[i]]); return out; }

  var S = [];
  function st(id, o) {
    var z = +id.charAt(0), idx = +id.slice(2);
    var g = o.goal; if (g && g.length) g = { x: g[0], y: g[1], maxSpeed: g[2] || 900 };
    S.push({
      id: id, zone: z, index: idx, budget: o.budget, allowed: o.allowed, maxDevices: o.maxDevices || 0,
      start: { x: o.start[0], y: o.start[1], vx: o.start[2] || 0, vy: o.start[3] || 0 }, goal: g,
      terrain: o.terrain, fixed: o.fixed || [], stars: o.stars || [], name: o.name, line: o.line
    });
  }

  /* ================= zone 1 · the beginner lab (ramp · platform · mirror) ================= */
  st('1-01', { budget: 4, allowed: Z1, start: [240, 200, 180], goal: [1420, 884],
    terrain: cat(F(560, 600, 1300, 748), cup(1420, 884)),
    name: T('첫 낙하', 'First Drop', 'はじめての落下', '第一次坠落'),
    line: T('구슬 하나를 출구까지. 방법은 정해져 있지 않아요.', 'One marble to the exit. How is up to you.', 'ビー玉ひとつを出口まで。やり方は自由だよ。', '把一颗弹珠送到出口。方法随你。') });
  st('1-02', { budget: 3, maxDevices: 1, allowed: Z1, start: [180, 140, 200], goal: [1680, 780],
    terrain: cat(F(100, 210, 460, 280), F(440, 400, 820, 470), F(800, 590, 1180, 660), cup(1680, 780)),
    name: T('계단', 'Stairs', '階段', '楼梯'),
    line: T('계단 끝에서 한 번만 도와주면 돼요.', 'It only needs one push at the bottom of the stairs.', '階段の下で一度だけ手を貸してあげて。', '只要在楼梯尽头帮它一次。') });
  st('1-03', { budget: 4, allowed: Z1, start: [160, 300, 400], goal: [1720, 420],
    fixed: [fx('D_MIRROR', 600, 800, 3), fx('D_MIRROR', 1150, 300, 21)],
    terrain: cat(F(1300, 540, 1560, 540), cup(1720, 420, 'left')),
    name: T('세 번 튕기기', 'Three Bounces', '三回はねる', '弹三次'),
    line: T('반사판은 속도를 잃지 않아요. 각도만 바꿔요.', 'Mirrors never lose speed. They only change the angle.', '反射板は速さを失わない。角度だけ変えるの。', '反射板不会减速，只改变角度。') });
  st('1-04', { budget: 4, allowed: Z1, start: [180, 300, 160], goal: [1640, 776],
    terrain: [F(100, 380, 720, 546), F(1080, 650, 1840, 854), F(1840, 700, 1840, 854)],
    name: T('다리', 'The Bridge', '橋', '桥'),
    line: T('틈이 있으면 메우면 되죠.', 'If there’s a gap, fill it.', 'すき間があるなら、埋めればいい。', '有缺口，就填上。') });
  st('1-05', { budget: 3, maxDevices: 1, allowed: Z1, start: [220, 180, 260], goal: [1560, 660],
    terrain: [F(100, 700, 1820, 700), F(900, 460, 900, 700, 24), F(1820, 520, 1820, 700)],
    name: T('벽 넘기', 'Over the Wall', '壁を越えて', '翻墙'),
    line: T('벽 너머가 궁금해요. 구슬도 그렇겠죠?', 'I wonder what’s past that wall. So does the marble.', '壁の向こうが気になる。ビー玉もきっとそう。', '好想知道墙后面有什么。弹珠也一样吧？') });
  st('1-06', { budget: 4, allowed: Z1, start: [300, 150, 250], goal: [320, 900],
    terrain: cat(F(200, 300, 1180, 430), F(1260, 120, 1260, 760, 20), F(640, 620, 1000, 620), cup(320, 900)),
    name: T('되돌아가기', 'Turn Back', '引き返す', '折返'),
    line: T('가끔은 왔던 길로 돌아가야 해요.', 'Sometimes the way forward is back.', 'ときには来た道を戻るのも大事。', '有时得原路返回。') });
  st('1-07', { budget: 4, allowed: Z1, start: [200, 200, 200], goal: [1500, 904],
    terrain: cat(F(1000, 0, 1000, 520, 20), F(1000, 610, 1000, 1080, 20), F(1000, 610, 1180, 610), cup(1500, 904)),
    name: T('좁은 문', 'The Narrow Door', '狭い扉', '窄门'),
    line: T('문이 좁아요. 높이를 맞춰 봐요.', 'The door is narrow. Line up the height.', '扉がせまい。高さを合わせてみて。', '门很窄，对准高度试试。') });
  st('1-08', { budget: 3, maxDevices: 1, allowed: ['D_MIRROR'], start: [300, 90], goal: [1560, 560],
    terrain: cat(F(760, 700, 760, 1080, 20), F(1100, 200, 1100, 420, 20), cup(1560, 560, 'left')),
    name: T('거울 하나', 'One Mirror', '鏡ひとつ', '一面镜子'),
    line: T('곧게 떨어지는 구슬. 반사판 하나로 옆으로 보내요.', 'It falls straight down. Send it sideways with one mirror.', 'まっすぐ落ちるビー玉。反射板ひとつで横へ。', '笔直下落的弹珠，用一块反射板送它往旁边去。') });
  st('1-09', { budget: 4, allowed: Z1, start: [160, 300, 200], goal: [1780, 520],
    terrain: [F(100, 400, 600, 460), F(740, 470, 1120, 500), F(1260, 510, 1860, 540), F(1860, 380, 1860, 540)],
    name: T('두 구멍', 'Two Holes', 'ふたつの穴', '两个洞'),
    line: T('바닥에 구멍이 두 개. 하나만 막으면 될까요?', 'Two holes in the floor. Is covering one enough?', '床に穴がふたつ。ひとつ塞げば足りる？', '地上有两个洞。只堵一个够吗？') });
  st('1-10', { budget: 4, allowed: Z1, start: [200, 200, 150], goal: [1660, 884],
    fixed: [fx('D_PLATFORM', 520, 520), fx('D_PLATFORM', 940, 720), fx('D_PLATFORM', 1320, 440)],
    terrain: cat(F(1180, 860, 1180, 1080, 20), cup(1660, 884)),
    name: T('열 번째 궤도', 'The Tenth Orbit', '十番目の軌道', '第十条轨道'),
    line: T('여기까지 왔네요. 받침대 세 개를 어떻게 이어 볼까요?', 'You made it this far. How will you join the three platforms?', 'ここまで来たね。三つの台をどうつなぐ？', '走到这里了。三个平台要怎么连起来？') });
  st('1-11', { budget: 4, allowed: Z1, start: [120, 120, 300], goal: [220, 940],
    terrain: cat(F(200, 260, 1600, 520), F(1820, 200, 1820, 980, 20), F(1500, 640, 330, 860), cup(220, 940)),
    name: T('긴 여행', 'The Long Trip', '長い旅', '漫长旅程'),
    line: T('끝까지 갔다가 다시 돌아와야 해요.', 'All the way across, then all the way back.', '端まで行って、また戻ってくるの。', '要走到尽头，再折回来。') });
  st('1-12', { budget: 4, allowed: Z1, start: [1760, 150, -220], goal: [260, 884],
    terrain: cat(F(600, 500, 1000, 500), F(1000, 500, 1000, 760, 20), F(1300, 300, 1640, 380), cup(260, 884)),
    name: T('첫 번째 별', 'The First Stars', 'はじめての星', '第一颗星'),
    line: T('별 세 개가 보이죠? 다 모으는 길은 따로 있어요.', 'See the three stars? The road that gets them all is a different one.', '星が三つ見える？全部集める道は別にあるよ。', '看到三颗星了吗？能全部收集的路线另有一条。') });

  /* ================= zone 2 · the gravity wing (+ flip pad · gravity well) ================= */
  st('2-01', { budget: 4, allowed: Z2, start: [200, 720, 260], goal: [1300, 154],
    terrain: cat(F(100, 800, 1000, 900), F(1000, 900, 1000, 1080, 20), F(100, 40, 1820, 40), cup(1300, 154, 'down')),
    name: T('위로 떨어지기', 'Falling Up', '上に落ちる', '向上坠落'),
    line: T('여기서는 중력이 가끔 뒤집혀요. 패드를 밟으면 3초 동안.', 'Gravity flips here sometimes. Touch a pad and it flips for three seconds.', 'ここでは重力がときどき逆さま。パッドに触れると3秒間。', '这里的重力有时会颠倒。碰到垫板就颠倒三秒。') });
  st('2-02', { budget: 5, allowed: Z2, start: [200, 700, 250], goal: [1500, 154],
    terrain: cat(F(100, 100, 1820, 100), F(100, 980, 1820, 980), F(900, 100, 900, 520, 20), F(1820, 100, 1820, 980), cup(1500, 154, 'down')),
    name: T('거꾸로 된 방', 'The Upside-Down Room', 'さかさまの部屋', '颠倒的房间'),
    line: T('출구가 천장에 있어요. 거꾸로 생각해 봐요.', 'The exit is on the ceiling. Think upside down.', '出口は天井。さかさまに考えてみて。', '出口在天花板上。倒过来想想。') });
  st('2-03', { budget: 4, maxDevices: 1, allowed: ['D_GRAV_WELL'], start: [200, 400, 800, -650], goal: [1640, 560],
    terrain: cat(F(700, 760, 700, 1080, 20), cup(1640, 560, 'left')),
    name: T('당기는 힘', 'The Pull', '引く力', '引力'),
    line: T('중력장은 가까울수록 세게 당겨요.', 'A gravity well pulls harder the closer you get.', '重力場は近いほど強く引くの。', '重力场越近拉得越强。') });
  st('2-04', { budget: 6, allowed: Z2, start: [200, 160, 300], goal: [1620, 600],
    terrain: cat(F(100, 640, 820, 760), F(820, 760, 820, 1080, 20), F(1240, 700, 1240, 1080, 20), F(1240, 700, 1720, 700), cup(1640, 600, 'up')),
    name: T('밀어내기', 'Push Away', '押し返す', '推开'),
    line: T('당기기만 하는 게 아니에요. 밀어낼 수도 있어요.', 'Wells don’t only pull. They can push too.', '引くだけじゃない。押し返すこともできる。', '重力场不只会拉，也能推。') });
  st('2-05', { budget: 5, allowed: Z2, start: [160, 900, 300], goal: [1720, 520],
    terrain: cat(F(100, 960, 700, 960), F(400, 120, 1400, 120), F(1500, 120, 1800, 120), F(1100, 400, 1100, 960, 20), cup(1720, 520, 'left')),
    name: T('천장 걷기', 'Ceiling Walk', '天井歩き', '天花板漫步'),
    line: T('천장도 길이 될 수 있어요.', 'The ceiling can be a road too.', '天井だって道になる。', '天花板也能当路。') });
  st('2-06', { budget: 7, allowed: Z2, start: [160, 160, 320], goal: [1740, 860],
    terrain: cat(F(100, 260, 400, 260), F(620, 560, 1260, 560), F(1260, 560, 1260, 1080, 20), cup(1740, 860, 'up')),
    name: T('두 개의 중력', 'Two Gravities', 'ふたつの重力', '两个重力'),
    line: T('두 중력장 사이로 지나가면 어떻게 될까요?', 'What happens between two wells?', 'ふたつの重力場のあいだを通ったら？', '从两个重力场之间穿过会怎样？') });
  st('2-07', { budget: 8, allowed: Z2, start: [200, 940, 240], goal: [1700, 280],
    terrain: cat(F(100, 1000, 600, 1000), F(560, 120, 900, 60), F(900, 260, 1240, 200), F(1240, 400, 1580, 340), cup(1700, 280, 'left')),
    name: T('거꾸로 계단', 'Upside-Down Stairs', 'さかさま階段', '倒挂楼梯'),
    line: T('계단이 천장에 붙어 있어요. 올라가는 게 아니라 떨어지는 거예요.', 'The stairs hang from the ceiling. You don’t climb them — you fall along them.', '階段が天井に。登るんじゃなくて、落ちていくの。', '楼梯挂在天花板上。不是往上爬，是顺着它落。') });
  st('2-08', { budget: 7, allowed: Z2, start: [200, 200, 340], goal: [1340, 620],
    terrain: [F(1180, 460, 1500, 460), F(1500, 460, 1500, 780), F(1500, 780, 1180, 780), F(1180, 780, 1180, 660), F(100, 300, 400, 300)],
    name: T('궤도 진입', 'Orbit Entry', '軌道投入', '进入轨道'),
    line: T('입구가 좁은 방. 돌아서 들어가 봐요.', 'A room with a narrow mouth. Curve your way in.', '入り口のせまい部屋。回りこんで入ってみて。', '入口很窄的房间。绕着弯进去吧。') });
  st('2-09', { budget: 4, maxDevices: 1, allowed: Z2, start: [160, 600, 360, -200], goal: [1700, 860],
    terrain: cat(F(100, 60, 1820, 60), F(1000, 300, 1000, 1080, 20), cup(1700, 860)),
    name: T('딱 한 번', 'Just Once', 'たった一度', '仅此一次'),
    line: T('장치는 하나만. 제일 센 걸 고를까요, 제일 알맞은 걸 고를까요?', 'One device only. The strongest one, or the right one?', '装置はひとつだけ。いちばん強いの？いちばん合うの？', '只能放一个装置。选最强的，还是最合适的？') });
  st('2-10', { budget: 3, maxDevices: 1, allowed: Z2, start: [960, 120], goal: [1700, 880],
    terrain: cat(F(560, 520, 1360, 520), F(560, 520, 560, 300), F(1360, 520, 1360, 300), cup(1700, 880), F(300, 880, 300, 1080)),
    name: T('양팔 저울', 'The Balance', '天秤', '天平'),
    line: T('왼쪽일까요, 오른쪽일까요?', 'Left or right?', '左かな、右かな？', '往左，还是往右？') });
  st('2-11', { budget: 11, allowed: Z2, start: [200, 900, 300], goal: [1500, 200],
    terrain: cat(F(100, 960, 1100, 960), F(1100, 240, 1100, 960, 20), F(1100, 240, 1300, 240), cup(1500, 200, 'left'), F(1700, 100, 1700, 900, 20)),
    name: T('벽을 타고', 'Up the Wall', '壁をつたって', '沿墙而上'),
    line: T('벽은 넘는 게 아니라 타는 거예요.', 'A wall isn’t for jumping over. It’s for riding up.', '壁は越えるんじゃなく、つたうもの。', '墙不是用来翻的，是用来爬的。') });
  st('2-12', { budget: 4, allowed: Z2, start: [160, 160, 300], goal: [1760, 940],
    terrain: [F(100, 60, 1820, 60), F(100, 260, 800, 360), F(800, 360, 800, 560, 20), F(300, 560, 1300, 660), F(1300, 420, 1300, 860, 20), F(500, 860, 1300, 900), F(1600, 160, 1600, 760, 20), F(1500, 1000, 1880, 1000)],
    name: T('중력 미로', 'Gravity Maze', '重力迷路', '重力迷宫'),
    line: T('위아래가 바뀌는 미로예요. 길을 잃어도 괜찮아요.', 'A maze where up and down trade places. It’s fine to get lost.', '上下が入れかわる迷路。迷っても大丈夫。', '上下会互换的迷宫。迷路也没关系。') });

  /* ================= zone 3 · the portal wing (+ portal · slow tile) ================= */
  st('3-01', { budget: 6, allowed: Z3, start: [240, 160, 120], goal: [1600, 884],
    terrain: cat(F(120, 700, 600, 700), F(120, 400, 120, 700, 20), F(600, 400, 600, 700, 20), F(1000, 0, 1000, 1080, 24), cup(1600, 884)),
    name: T('첫 포털', 'First Portal', 'はじめてのポータル', '第一个传送门'),
    line: T('포털은 두 개가 한 쌍이에요. 한쪽으로 들어가면 다른 쪽으로 나와요.', 'Portals come in pairs. In one, out the other.', 'ポータルはふたつで一組。片方に入るともう片方から出てくる。', '传送门成对出现。从一边进，从另一边出。') });
  st('3-02', { budget: 4, maxDevices: 1, allowed: ['D_PORTAL'], start: [240, 120, 0, 0], goal: [1560, 884],
    fixed: [fx('D_PORTAL', 240, 620, 6)],
    terrain: cat(F(120, 780, 400, 780), F(1000, 0, 1000, 1080, 24), cup(1560, 884)),
    name: T('건너편', 'The Other Side', '向こう側', '另一边'),
    line: T('한쪽 포털은 이미 있어요. 나머지 하나만 놓으면 돼요.', 'One portal is already here. Just place its twin.', '片方のポータルはもうある。もうひとつ置くだけ。', '一个传送门已经在这里了，只要放另一个。') });
  st('3-03', { budget: 4, allowed: Z3, start: [960, 100], goal: [960, 960, 380],
    terrain: cat(F(700, 1010, 1220, 1010), F(700, 860, 700, 1010, 20), F(1220, 860, 1220, 1010, 20)),
    name: T('천천히', 'Slow Down', 'ゆっくり', '慢一点'),
    line: T('너무 빨리 오면 출구가 튕겨 내요. 감속 타일로 숨을 고르게 해요.', 'Arrive too fast and the exit throws you back. A slow tile helps it catch its breath.', '速すぎると出口ははじき返す。減速タイルで息を整えて。', '来得太快会被出口弹回。用减速块让它喘口气。') });
  st('3-04', { budget: 7, allowed: Z3, start: [200, 200, 220], goal: [1700, 300],
    fixed: [fx('D_PORTAL', 520, 760, 0)],
    terrain: cat(F(100, 900, 900, 900), F(1100, 0, 1100, 1080, 24), cup(1700, 300, 'left')),
    name: T('포털 입문', 'Portal Basics', 'ポータル入門', '传送门入门'),
    line: T('포털을 지나도 속도는 그대로예요. 방향은 포털이 바라보는 쪽으로.', 'Speed survives the portal. Direction follows the way it faces.', 'ポータルを通っても速さはそのまま。向きはポータルの向きに。', '穿过传送门速度不变，方向跟着传送门的朝向。') });
  st('3-05', { budget: 3, maxDevices: 1, allowed: Z3, start: [300, 120, 200], goal: [1620, 420],
    fixed: [fx('D_PORTAL', 460, 640, 6)],
    terrain: cat(F(1300, 520, 1300, 1080, 24), cup(1620, 420, 'up')),
    name: T('위와 아래', 'Up and Down', '上と下', '上与下'),
    line: T('출구는 위에. 포털은 아래에.', 'The exit is up. The portal is down.', '出口は上。ポータルは下。', '出口在上，传送门在下。') });
  st('3-06', { budget: 5, allowed: Z3, start: [200, 160, 250], goal: [300, 880],
    fixed: [fx('D_PORTAL', 1500, 560, 6), fx('D_PORTAL', 1500, 240, 12)],
    terrain: cat(F(100, 300, 1100, 420), F(700, 700, 700, 1080, 20), F(1700, 100, 1700, 1000, 20), cup(300, 880)),
    name: T('도는 포털', 'Turning Portals', '回るポータル', '转向传送门'),
    line: T('나오는 포털이 다른 쪽을 보고 있어요.', 'The exit portal faces another way.', '出口のポータルは別の方を向いている。', '出口传送门朝着另一边。') });
  st('3-07', { budget: 6, allowed: ['D_PORTAL', 'D_SLOW'], start: [160, 200, 280], goal: [1740, 900, 600],
    terrain: cat(F(100, 300, 600, 380), F(800, 0, 800, 700, 24), F(1200, 400, 1200, 1080, 24), cup(1740, 900)),
    name: T('한 쌍', 'One Pair', 'ひと組', '一对'),
    line: T('포털 한 쌍. 어디에 놓을지가 전부예요.', 'One pair of portals. Where they go is everything.', 'ポータルひと組。置き場所がすべて。', '一对传送门，放在哪里就是一切。') });
  st('3-08', { budget: 6, allowed: Z3, start: [140, 200, 600], goal: [1760, 900, 420],
    terrain: cat(F(100, 260, 1600, 260), F(1600, 260, 1600, 1080, 20), F(1100, 560, 1100, 1080, 20), cup(1760, 900)),
    name: T('속도 유지', 'Keep the Speed', '速さを保つ', '保持速度'),
    line: T('긴 직선 끝에서 속도를 어떻게 쓸까요?', 'At the end of a long straight, what will you do with the speed?', '長い直線の先で、この速さをどう使う？', '长直道的尽头，这份速度要怎么用？') });
  st('3-09', { budget: 7, allowed: Z3, start: [200, 200, 200], goal: [1500, 848],
    terrain: [F(1260, 400, 1740, 400), F(1740, 400, 1740, 880), F(1740, 880, 1260, 880), F(1260, 880, 1260, 400), F(100, 600, 900, 700)],
    name: T('닫힌 방', 'The Closed Room', '閉じた部屋', '密室'),
    line: T('문이 없는 방이에요. 그래도 들어갈 수 있어요.', 'A room with no door. You can still get in.', '扉のない部屋。それでも入れる。', '没有门的房间。但还是进得去。') });
  st('3-10', { budget: 7, allowed: Z3, start: [960, 120], goal: [1700, 800, 520],
    terrain: cat(F(1460, 0, 1460, 1080, 24), F(200, 600, 600, 600), cup(1700, 800, 'up')),
    name: T('끝없는 낙하', 'The Endless Fall', '終わらない落下', '无尽坠落'),
    line: T('떨어지는 걸 멈출 수 없다면, 떨어지는 곳을 바꿔요.', 'If you can’t stop the fall, change where it falls.', '落ちるのを止められないなら、落ちる先を変えよう。', '如果停不下坠落，就改变坠落的地方。') });
  st('3-11', { budget: 3, maxDevices: 1, allowed: Z3, start: [300, 120, 200], goal: [1500, 940, 250],
    terrain: cat(F(1300, 1000, 1700, 1000), F(1300, 860, 1300, 1000, 20), F(1700, 860, 1700, 1000, 20), F(200, 300, 800, 500)),
    name: T('느린 출구', 'The Slow Exit', 'ゆっくり出口', '慢速出口'),
    line: T('이 출구는 아주 느린 구슬만 받아 줘요.', 'This exit only takes a very slow marble.', 'この出口は、とてもゆっくりなビー玉しか受け取らない。', '这个出口只接收非常慢的弹珠。') });
  st('3-12', { budget: 7, allowed: Z3, start: [260, 900, 300], goal: [260, 240],
    terrain: cat(F(100, 980, 1400, 980), F(100, 600, 700, 600), F(1400, 600, 1400, 1080, 20), cup(260, 240, 'up')),
    name: T('되돌아오기', 'Coming Back', '戻ってくる', '回到原点'),
    line: T('출구는 시작점 바로 위에 있어요. 한 바퀴 돌아서 와요.', 'The exit is right above the start. Go round and come back.', '出口はスタートの真上。ぐるっと回って戻ってきて。', '出口就在起点正上方。绕一圈回来吧。') });

  /* ================= zone 4 · the machine wing (+ fan · magnet · spring) ================= */
  st('4-01', { budget: 4, allowed: Z4M, start: [200, 760, 200], goal: [1640, 520],
    terrain: cat(F(100, 840, 1200, 840), F(1200, 840, 1200, 1080, 20), F(1400, 640, 1400, 1080, 20), cup(1640, 520, 'up')),
    name: T('바람', 'The Wind', '風', '风'),
    line: T('송풍기는 한 방향으로 계속 밀어요. 중력보다 세게.', 'A fan keeps pushing one way — harder than gravity.', '送風機はずっと同じ向きに押す。重力より強く。', '送风机一直朝一个方向推，比重力还强。') });
  st('4-02', { budget: 3, maxDevices: 1, allowed: Z4M, start: [260, 300, 150], goal: [1500, 424],
    terrain: cat(F(100, 400, 500, 400), F(1300, 460, 1700, 460), F(1300, 460, 1300, 1080, 20)),
    name: T('튀어 오르기', 'Bounce Up', '跳ね上がる', '弹起来'),
    line: T('스프링은 앞면으로 닿으면 힘껏 튕겨 내요.', 'Hit a spring on its face and it throws you hard.', 'バネは表側に当たると思いきり跳ね返す。', '弹簧正面碰上会用力弹开。') });
  st('4-03', { budget: 6, allowed: Z4M, start: [200, 200, 420], goal: [1600, 760],
    terrain: cat(F(100, 300, 500, 300), F(900, 0, 900, 560, 20), F(1200, 500, 1200, 1080, 20), cup(1600, 760, 'up')),
    name: T('끌림', 'Attraction', '引き寄せ', '吸引'),
    line: T('자석은 가까울수록 세게 끌어요. 지나쳐도 다시 불러요.', 'A magnet pulls harder up close. Pass it and it calls you back.', '磁石は近いほど強く引く。通り過ぎても呼び戻す。', '磁铁越近吸得越强，经过了还会把你拉回来。') });
  st('4-04', { budget: 8, allowed: Z4M, start: [160, 900, 250], goal: [1740, 380],
    terrain: cat(F(100, 960, 800, 990), F(900, 420, 900, 1080, 20), F(1200, 0, 1200, 640, 20), F(900, 1000, 1500, 1000), F(1500, 500, 1500, 1080, 20), cup(1740, 380, 'up')),
    name: T('풍동', 'Wind Tunnel', '風洞', '风洞'),
    line: T('바람을 이어 붙이면 길이 돼요.', 'Line up the winds and they make a road.', '風をつなげば、道になる。', '把风连起来，就成了一条路。') });
  st('4-05', { budget: 9, allowed: Z4M, start: [200, 160, 300], goal: [1680, 860],
    fixed: [fx('D_MAGNET', 800, 640)],
    terrain: cat(F(100, 260, 500, 260), F(1100, 300, 1100, 1080, 20), F(1300, 0, 1300, 640, 20), cup(1680, 860)),
    name: T('자석 그네', 'Magnet Swing', '磁石ブランコ', '磁铁秋千'),
    line: T('자석 주위를 한 바퀴. 그네처럼요.', 'Once round the magnet, like a swing.', '磁石のまわりを一周。ブランコみたいに。', '绕磁铁转一圈，像荡秋千。') });
  st('4-06', { budget: 3, maxDevices: 1, allowed: Z4M, start: [200, 200, 200], goal: [1700, 300],
    terrain: cat(F(100, 300, 500, 300), F(800, 900, 1200, 900), F(1400, 400, 1400, 1080, 20), cup(1700, 300, 'up')),
    name: T('스프링 계단', 'Spring Steps', 'バネの階段', '弹簧阶梯'),
    line: T('스프링 하나면 어디까지 갈 수 있을까요?', 'How far can one spring take you?', 'バネひとつでどこまで行ける？', '一个弹簧能带你走多远？') });
  st('4-07', { budget: 5, allowed: Z4M, start: [160, 160, 260], goal: [200, 900],
    terrain: cat(F(100, 260, 700, 340), F(1100, 200, 1100, 700, 20), F(400, 620, 1100, 700), F(1500, 400, 1500, 1080, 20), cup(200, 900)),
    name: T('연쇄', 'Chain Reaction', '連鎖', '连锁'),
    line: T('하나가 다음을 부르고, 그게 또 다음을 불러요.', 'One thing sets off the next, and that sets off the next.', 'ひとつが次を呼び、それがまた次を呼ぶ。', '一个引发下一个，下一个再引发下一个。') });
  st('4-08', { budget: 3, maxDevices: 1, allowed: Z4M, start: [200, 300, 300], goal: [1600, 884],
    terrain: cat(F(1100, 500, 1100, 1080, 24), cup(1600, 884)),
    name: T('장치 하나', 'Single Device', '装置ひとつ', '单个装置'),
    line: T('열 가지 중에 딱 하나. 어느 걸로 할래요?', 'One out of ten. Which will it be?', '十種類からひとつだけ。どれにする？', '十种里只选一个。你选哪个？') });
  st('4-09', { budget: 9, allowed: Z4M, start: [200, 940, 240], goal: [1700, 140],
    terrain: cat(F(100, 1000, 1000, 1000), F(1000, 380, 1000, 1080, 20), F(1000, 380, 1400, 380), F(1400, 120, 1400, 380, 20), cup(1700, 140, 'up')),
    name: T('높은 출구', 'The High Exit', '高い出口', '高处出口'),
    line: T('출구가 아주 높아요. 여러 장치를 이어 봐요.', 'The exit is way up there. Chain a few devices.', '出口はずっと上。いくつか装置をつないでみて。', '出口高高在上。把几个装置串起来吧。') });
  st('4-10', { budget: 7, allowed: Z4M, start: [160, 160, 300], goal: [1760, 900],
    terrain: [F(100, 260, 900, 260), F(900, 260, 900, 700, 20), F(300, 500, 700, 500), F(300, 800, 1500, 800), F(1300, 200, 1300, 800, 20), F(1600, 200, 1600, 960, 20), F(1600, 960, 1880, 960)],
    name: T('기계 미로', 'Machine Maze', '機械の迷路', '机械迷宫'),
    line: T('벽이 많아요. 구슬이 지나갈 틈을 찾아요.', 'So many walls. Find the gaps the marble can slip through.', '壁がいっぱい。ビー玉が通れるすき間を探して。', '墙好多。找找弹珠能穿过的缝。') });
  st('4-11', { budget: 7, allowed: Z4M, start: [160, 160, 300], goal: [1760, 200],
    terrain: cat(F(100, 260, 600, 340), F(900, 600, 1300, 600), F(1300, 600, 1300, 1080, 20), F(1550, 0, 1550, 700, 20), cup(1760, 200, 'up')),
    name: T('골드버그', 'Goldberg', 'ゴールドバーグ', '戈德堡'),
    line: T('복잡할수록 보는 재미가 있어요.', 'The more tangled it gets, the more fun it is to watch.', 'ややこしいほど、見ていて楽しい。', '越复杂，看着越有趣。') });
  st('4-12', { budget: 13, allowed: Z4, start: [160, 900, 300], goal: [1760, 920],
    fixed: [fx('D_PORTAL', 600, 200, 0)],
    terrain: cat(F(100, 980, 500, 980), F(500, 600, 500, 1080, 20), F(800, 0, 800, 800, 20), F(1100, 300, 1100, 1080, 20), F(1400, 0, 1400, 800, 20), F(1580, 760, 1580, 1080, 20), cup(1760, 920)),
    name: T('마지막 궤도', 'The Last Orbit', '最後の軌道', '最后的轨道'),
    line: T('지금까지 만난 모든 장치를 써도 좋아요. 마지막 궤도예요.', 'Use every device you’ve met. This is the last orbit.', '今まで出会った装置を全部使っていい。最後の軌道だよ。', '可以用上至今遇到的所有装置。这是最后的轨道。') });

  /* ================= sandbox rooms (spec A3.4) — open-ended; some still have an exit ================= */
  function sb(id, o) {
    return { id: id, sandbox: true, zone: o.zone || 1, budget: 99, allowed: Z4, maxDevices: 0, start: { x: o.start[0], y: o.start[1], vx: o.start[2] || 0, vy: o.start[3] || 0 },
      goal: o.goal ? { x: o.goal[0], y: o.goal[1], maxSpeed: 900 } : null, terrain: o.terrain || [], fixed: o.fixed || [], stars: o.stars || [], name: o.name, line: o.line };
  }
  var SANDBOX = [
    sb('S01', { start: [200, 160, 200], terrain: [F(100, 1000, 1820, 1000)], name: T('빈 방', 'Empty Room', '空っぽの部屋', '空房间'), line: T('아무것도 없어요. 무엇이든 만들어요.', 'Nothing here. Build anything.', '何もない。なんでも作って。', '什么都没有。随便造吧。') }),
    sb('S02', { start: [160, 160, 260], goal: [1760, 900], terrain: cat(F(100, 260, 500, 300), cup(1760, 900)), fixed: [fx('D_RAMP', 700, 460, 2), fx('D_MIRROR', 1100, 700, 21), fx('D_SPRING', 1400, 900, 0)], name: T('골드버그 기초', 'Goldberg Basics', 'ゴールドバーグ入門', '戈德堡基础'), line: T('하나가 다음을 움직이게 이어 봐요.', 'Make each piece set off the next.', 'ひとつが次を動かすようにつないで。', '让每一件带动下一件。') }),
    sb('S03', { zone: 2, start: [200, 900, 250], terrain: [F(100, 980, 1820, 980), F(100, 100, 1820, 100)], fixed: [fx('D_GRAV_FLIP', 400, 960), fx('D_GRAV_FLIP', 800, 120, 12), fx('D_GRAV_FLIP', 1200, 960), fx('D_GRAV_FLIP', 1600, 120, 12), fx('D_GRAV_FLIP', 1000, 540, 0)], name: T('중력 놀이터', 'Gravity Playground', '重力の遊び場', '重力游乐场'), line: T('반전 패드 다섯 개. 위아래를 마음껏.', 'Five flip pads. Up and down as you like.', '反転パッドが五つ。上も下も思いのまま。', '五块反转垫。上下随心。') }),
    sb('S04', { zone: 3, start: [200, 160, 200], goal: [1700, 900], terrain: cat(F(100, 260, 400, 260), cup(1700, 900)), fixed: [fx('D_PORTAL', 400, 700, 0), fx('D_PORTAL', 1500, 200, 6), fx('D_PORTAL', 900, 900, 18), fx('D_PORTAL', 300, 500, 0), fx('D_PORTAL', 1200, 500, 12), fx('D_PORTAL', 1700, 600, 6)], name: T('포털 미로', 'Portal Maze', 'ポータル迷路', '传送门迷宫'), line: T('포털 세 쌍. 어디로 이어질까요?', 'Three portal pairs. Where do they lead?', 'ポータルが三組。どこへつながる？', '三对传送门。会通往哪里？') }),
    sb('S05', { zone: 4, start: [200, 160, 300], terrain: [F(100, 1000, 1820, 1000)], fixed: [fx('D_MAGNET', 500, 500), fx('D_MAGNET', 900, 300), fx('D_MAGNET', 1300, 600), fx('D_MAGNET', 700, 800), fx('D_MAGNET', 1500, 300), fx('D_MAGNET', 1100, 850)], name: T('자석 정원', 'Magnet Garden', '磁石の庭', '磁铁花园'), line: T('자석 여섯 개 사이를 산책해요.', 'A stroll among six magnets.', '六つの磁石のあいだを散歩。', '在六块磁铁之间散步。') }),
    sb('S06', { zone: 4, start: [200, 900, 200], terrain: [F(100, 980, 1820, 980)], fixed: [fx('D_FAN', 400, 960, 18), fx('D_FAN', 700, 300, 0), fx('D_FAN', 1200, 200, 6), fx('D_FAN', 1500, 900, 18)], name: T('풍동 터널', 'Wind Tunnel Room', '風洞トンネル', '风洞隧道'), line: T('송풍기 네 대가 기다려요.', 'Four fans are waiting.', '送風機が四台、待っている。', '四台送风机在等着。') }),
    sb('S07', { zone: 4, start: [200, 160, 200], terrain: [F(100, 1000, 1820, 1000)], fixed: [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return fx('D_SPRING', 300 + i * 190, 960 - (i % 2) * 300, i % 2 ? 2 : 22); }), name: T('스프링 탑', 'Spring Tower', 'バネの塔', '弹簧塔'), line: T('스프링 여덟 개. 얼마나 높이 갈까요?', 'Eight springs. How high will it go?', 'バネが八つ。どこまで高く？', '八个弹簧，能弹多高？') }),
    sb('S08', { zone: 3, start: [160, 160, 600], terrain: [F(100, 260, 1820, 1000)], fixed: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return fx('D_SLOW', 300 + i * 150, 300 + i * 66); }), name: T('감속 구간', 'Slow Lane', '減速区間', '减速区间'), line: T('감속 타일 열 장. 천천히, 더 천천히.', 'Ten slow tiles. Slow, then slower.', '減速タイルが十枚。ゆっくり、もっとゆっくり。', '十块减速块。慢，再慢一点。') }),
    sb('S09', { zone: 1, start: [160, 160, 300], terrain: [F(100, 1000, 1820, 1000)], stars: (function () { var a = []; for (var i = 0; i < 20; i++) a.push([260 + (i % 5) * 340, 260 + Math.floor(i / 5) * 180]); return a; })(), name: T('별 사냥', 'Star Hunt', '星狩り', '猎星'), line: T('별이 스무 개. 한 번에 몇 개나 모을까요?', 'Twenty stars. How many in one run?', '星が二十個。一回でいくつ集める？', '二十颗星。一次能收集几颗？') }),
    sb('S10', { zone: 2, start: [960, 120], terrain: [], fixed: [fx('D_GRAV_WELL', 700, 540, 1), fx('D_GRAV_WELL', 1220, 540, 1)], name: T('끝없는 낙하', 'Bottomless', '底なし', '无底'), line: T('바닥이 없어요. 중력장만 있어요.', 'No floor. Only gravity wells.', '床がない。重力場だけ。', '没有地面，只有重力场。') })
  ];

  /* weekly challenges (spec A3.5): five a week, picked by the date from a pool of mirrored stages with a tighter budget.
   * The pool (and each budget) is filled in by tests/gen-proofs.sh into proofs.js; here is only the rule. */
  function mirrorStage(s, id) {
    var W = 1920;
    function mr(r) { return ((12 - (r | 0)) % 24 + 24) % 24; }
    return {
      id: id, zone: s.zone, index: 0, challenge: true, base: s.id, budget: s.budget, allowed: s.allowed, maxDevices: s.maxDevices,
      start: { x: W - s.start.x, y: s.start.y, vx: -s.start.vx, vy: s.start.vy }, goal: s.goal ? { x: W - s.goal.x, y: s.goal.y, maxSpeed: s.goal.maxSpeed } : null,
      terrain: s.terrain.map(function (t) { return [W - t[0], t[1], W - t[2], t[3], t[4]]; }),
      fixed: s.fixed.map(function (p) { return { d: p.d, x: W - p.x, y: p.y, r: mr(p.r), p: p.p }; }),
      stars: [], name: s.name, line: s.line
    };
  }

  /* hidden stars, written by tests/gen-proofs.sh */
  /* STARS:BEGIN */
  var STARS = {
    '1-01': [[472, 666], [873, 343], [900, 347]],
    '1-02': [[619, 398], [1420, 758], [1655, 446]],
    '1-03': [[1244, 619], [1861, 856], [1876, 856]],
    '1-04': [[248, 390], [991, 482], [1039, 496]],
    '1-05': [[1042, 679], [1115, 678], [1336, 680]],
    '1-06': [[53, 474], [51, 475], [102, 531]],
    '1-07': [[625, 863], [641, 844], [1600, 339]],
    '1-08': [[300, 661], [460, 687], [813, 483]],
    '1-09': [[786, 530], [1331, 1030], [1751, 955]],
    '1-10': [[671, 508], [758, 473], [1494, 527]],
    '1-11': [[897, 670], [1017, 710], [870, 738]],
    '1-12': [[1595, 348], [1102, 663], [1054, 975]],
    '2-01': [[1004, 62], [834, 170], [846, 166]],
    '2-02': [[564, 664], [877, 131], [1166, 122]],
    '2-03': [[420, 259], [1095, 286], [1458, 490]],
    '2-04': [[976, 219], [1283, 343], [1566, 363]],
    '2-05': [[518, 513], [1455, 137], [1574, 142]],
    '2-06': [[1328, 743], [1756, 348], [1743, 631]],
    '2-07': [[713, 1010], [939, 428], [1028, 394]],
    '2-08': [[1479, 738], [1480, 694], [1218, 760]],
    '2-09': [[529, 902], [803, 288], [1703, 671]],
    '2-10': [[960, 437], [1148, 240], [1687, 739]],
    '2-11': [[259, 183], [259, 183], [840, 115]],
    '2-12': [[1061, 83], [976, 80], [1378, 80]],
    '3-01': [[1722, 142], [1648, 601], [1609, 601]],
    '3-02': [[1135, 84], [1160, 47], [1582, 602]],
    '3-03': [[711, 824], [1197, 985], [1137, 990]],
    '3-04': [[1741, 41], [1126, 311], [1375, 1037]],
    '3-05': [[574, 285], [594, 92], [1203, 356]],
    '3-06': [[121, 282], [71, 318], [294, 543]],
    '3-07': [[619, 364], [1737, 55], [1740, 66]],
    '3-08': [[1000, 40], [929, 93], [1800, 812]],
    '3-09': [[536, 595], [857, 674], [1720, 499]],
    '3-10': [[1845, 104], [1786, 429], [1723, 429]],
    '3-11': [[1063, 667], [1300, 338], [1671, 849]],
    '3-12': [[346, 633], [374, 807], [904, 367]],
    '4-01': [[548, 770], [827, 359], [907, 197]],
    '4-02': [[316, 370], [598, 893], [987, 42]],
    '4-03': [[1150, 868], [1175, 790], [923, 45]],
    '4-04': [[877, 987], [1160, 279], [1163, 281]],
    '4-05': [[782, 728], [1537, 565], [1557, 565]],
    '4-06': [[275, 270], [639, 980], [1021, 469]],
    '4-07': [[45, 353], [50, 357], [137, 484]],
    '4-08': [[584, 1033], [584, 1024], [1158, 121]],
    '4-09': [[427, 930], [975, 670], [1245, 171]],
    '4-10': [[933, 283], [1394, 427], [1877, 980]],
    '4-11': [[1147, 578], [1392, 750], [1586, 231]],
    '4-12': [[1643, 96], [1615, 42], [1659, 62]]
  };
  /* STARS:END */
  S.forEach(function (s) { if (STARS[s.id]) s.stars = STARS[s.id]; });

  var BY_ID = {};
  S.forEach(function (s) { BY_ID[s.id] = s; });
  SANDBOX.forEach(function (s) { BY_ID[s.id] = s; });
  root.ORB_STAGES = { STAGES: S, SANDBOX: SANDBOX, BY_ID: BY_ID, Z1: Z1, Z2: Z2, Z3: Z3, Z4: Z4, mirrorStage: mirrorStage, T: T };
})(typeof globalThis !== 'undefined' ? globalThis : this);
