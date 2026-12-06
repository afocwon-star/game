/* CHRONO'S BUTTERFLY DECK — enemies (24), encounters, relics (40), events (30) and the short story between battles.
 * Enemy actions are atoms too (spec B2.3): dmg · blk · str · weak · vuln · eat (my newest schedule) · curse · summon ·
 * mirror (per card I played) · copy (my strongest attack) · heal · idle. Patterns loop; every enemy shows its next 2 turns. */
(function (root) {
  'use strict';
  function T(ko, en, ja, zh) { return [ko, en, ja, zh]; }

  /* ---------- enemies ---------- */
  function I() { return { acts: Array.prototype.slice.call(arguments) }; }
  function dmg(v, n) { return n > 1 ? { op: 'dmg', v: v, n: n } : { op: 'dmg', v: v }; }
  function blk(v) { return { op: 'blk', v: v }; }
  function str(v, all) { return all ? { op: 'str', v: v, all: true } : { op: 'str', v: v }; }
  function weak(v) { return { op: 'weak', v: v }; }
  function vuln(v) { return { op: 'vuln', v: v }; }
  function eat(v) { return { op: 'eat', v: v }; }
  function curse(id, v) { return { op: 'curse', id: id, v: v || 1 }; }
  function summon(id) { return { op: 'summon', id: id }; }
  function mirror(v) { return { op: 'mirror', v: v }; }
  function copy() { return { op: 'copy', v: 0 }; }
  function heal(v) { return { op: 'heal', v: v }; }

  var ENEMIES = {};
  function EN(id, kind, act, hp, pat, name, o) {
    var e = { id: id, kind: kind, act: act, hp: hp, pat: pat, name: name, preview: 2 };
    for (var k in o || {}) e[k] = o[k];
    ENEMIES[id] = e;
  }
  // act 1 · the past
  EN('E_01', 'N', 1, 24, [I(dmg(6)), I(dmg(6)), I(blk(8))], T('시간의 쥐', 'Time Rat', '時間のネズミ', '时间之鼠'));
  EN('E_02', 'N', 1, 18, [I(blk(5), dmg(4)), I(dmg(3, 2)), I(dmg(8))], T('태엽 벌레', 'Clockwork Beetle', 'ゼンマイ虫', '发条甲虫'), { startRnd: true });
  EN('E_03', 'N', 1, 32, [I(dmg(10)), I(weak(2), dmg(4)), I(str(2))], T('녹슨 종', 'Rusty Bell', '錆びた鐘', '生锈的钟'));
  EN('E_04', 'N', 1, 16, [I(dmg(5)), I(dmg(5)), I(str(1), blk(4))], T('모래 정령', 'Sand Wisp', '砂の精', '沙之精灵'), { startRnd: true });
  EN('E_06', 'N', 1, 28, [I(dmg(4, 2)), I(vuln(1), dmg(6)), I(blk(8))], T('길 잃은 초침', 'Lost Hand', '迷子の秒針', '迷路的秒针'));
  EN('E_05', 'E', 1, 48, [I(mirror(3)), I(dmg(9)), I(blk(10), str(1))], T('거울 사냥꾼', 'Mirror Hunter', '鏡の狩人', '镜之猎手'));
  EN('E_07', 'E', 1, 58, [I(blk(14)), I(dmg(10, 2)), I(str(2), weak(1)), I(dmg(14))], T('시계탑 파수꾼', 'Clocktower Sentinel', '時計塔の番人', '钟楼守卫'));
  EN('E_09', 'E', 1, 66, [I(blk(12)), I(dmg(18)), I(dmg(8)), I(weak(2))], T('굳은 시계병', 'Stiff Clock Soldier', 'こわばった時計兵', '僵硬的钟表兵'));
  EN('E_08', 'B', 1, 92, [I(summon('E_04'), blk(8)), I(dmg(10)), I(dmg(4, 3)), I(str(1), blk(8)), I(dmg(15))], T('태엽 왕', 'The Clockwork King', 'ゼンマイ王', '发条国王'));
  // act 2 · the present
  EN('E_10', 'N', 2, 24, [I(dmg(5, 2)), I(eat(6)), I(dmg(9), curse('C_CUR_05'))], T('균열 박쥐', 'Rift Bat', '亀裂コウモリ', '裂隙蝙蝠'), { startRnd: true });
  EN('E_11', 'N', 2, 40, [I(weak(2), curse('C_CUR_08')), I(dmg(14)), I(blk(12), dmg(6))], T('그림자 시계', 'Shadow Clock', '影の時計', '影之钟'));
  EN('E_12', 'N', 2, 58, [I(blk(10)), I(dmg(16)), I(str(3)), I(dmg(10), blk(6))], T('모래 골렘', 'Sand Golem', '砂ゴーレム', '沙之魔像'));
  EN('E_14', 'N', 2, 18, [I(dmg(4), weak(1)), I(dmg(7)), I(curse('C_CUR_02'))], T('정전기 나방', 'Static Moth', '静電気の蛾', '静电飞蛾'), { startRnd: true });
  EN('E_13', 'E', 2, 78, [I(eat(10)), I(dmg(12)), I(dmg(6, 2)), I(str(2), blk(10))], T('균열 포식자', 'Rift Devourer', '亀裂の捕食者', '裂隙吞噬者'), { preview: 3 });
  EN('E_15', 'E', 2, 72, [I(dmg(8, 2)), I(blk(15)), I(dmg(20)), I(vuln(2), dmg(6))], T('쌍둥이 진자', 'Twin Pendulums', '双子の振り子', '双子钟摆'));
  EN('E_19', 'B', 2, 130, [I(mirror(3)), I(blk(14), str(2)), I(dmg(8, 2)), I(curse('C_CUR_10', 2), dmg(5)), I(dmg(20))], T('거울 여왕', 'The Mirror Queen', '鏡の女王', '镜之女王'));
  EN('E_21', 'B', 2, 140, [I(blk(12)), I(str(2), blk(10)), I(dmg(22)), I(curse('C_CUR_03'), blk(8)), I(dmg(7, 2))], T('정지된 자', 'The Still One', '止まった者', '静止者'), { preview: 3 });
  // act 3 · the future
  EN('E_16', 'N', 3, 44, [I(dmg(11)), I(vuln(2), dmg(8)), I(blk(14), str(2)), I(curse('C_CUR_06'))], T('미래의 그림자', 'Future Shade', '未来の影', '未来之影'));
  EN('E_18', 'N', 3, 36, [I(dmg(4, 3)), I(weak(2), blk(10)), I(eat(8), dmg(5)), I(curse('C_CUR_07'))], T('시간 해파리', 'Time Jelly', '時間クラゲ', '时间水母'), { startRnd: true });
  EN('E_20', 'N', 3, 66, [I(blk(18)), I(dmg(22)), I(dmg(9, 2)), I(str(3))], T('녹슨 기사', 'Rusted Knight', '錆びた騎士', '生锈骑士'));
  EN('E_17', 'E', 3, 100, [I(copy()), I(blk(15), str(2)), I(dmg(8, 2)), I(copy())], T('미래의 나', 'Future Self', '未来の自分', '未来的自己'));
  EN('E_22', 'B', 3, 165, [I(dmg(12), blk(10)), I(vuln(2), weak(2)), I(dmg(24)), I(str(2), blk(16)), I(dmg(6, 3))], T('시간의 문지기', 'Gatekeeper of Hours', '時の門番', '时之守门人'));
  EN('E_23', 'B', 3, 160, [I(curse('C_CUR_09'), dmg(7)), I(dmg(10, 2)), I(blk(16), str(2)), I(dmg(22))], T('나비 수집가', 'The Butterfly Collector', '蝶の収集家', '蝴蝶收藏家'), { onDeath: { curse: 'C_CUR_04', v: 2 } });
  EN('E_24', 'F', 3, 200, null, T('끝의 크로노', 'The Last Chrono', '終わりのクロノ', '终末克罗诺'), {
    phases: [
      { at: 100, rule: 'delay', pat: [I(dmg(13)), I(blk(14), str(1)), I(dmg(6, 3))] },
      { at: 66, rule: 'seal', pat: [I(dmg(17)), I(weak(2), vuln(1)), I(dmg(8, 2), blk(10)), I(curse('C_CUR_11'))] },
      { at: 33, rule: 'flood', pat: [I(dmg(10, 2)), I(str(2), blk(14)), I(dmg(28))] }
    ]
  });
  /* the final boss's rules on my timeline, one per phase (spec A3.5) */
  var BOSS_RULES = {
    delay: T('새 예약이 1턴 늦게 발동합니다', 'New schedules fire 1 turn later', '新しい予約は1ターン遅れて発動', '新的预约晚1回合发动'),
    seal: T('예약은 2개까지만 걸 수 있습니다', 'Only 2 schedules can wait at once', '予約は2つまでしか置けない', '预约最多只能有2个'),
    flood: T('걸어 둔 예약이 전부 지금 발동합니다', 'Every waiting schedule fires now', '置いた予約がすべて今発動する', '所有等待中的预约立即发动')
  };

  /* ---------- encounters ---------- */
  var ENC = {
    1: { N: [['E_01'], ['E_04', 'E_04'], ['E_02', 'E_02'], ['E_03'], ['E_06'], ['E_01', 'E_04']], E: [['E_05'], ['E_07'], ['E_09']], B: [['E_08']] },
    2: { N: [['E_10', 'E_10'], ['E_11'], ['E_12'], ['E_14', 'E_14', 'E_14'], ['E_10', 'E_14']], E: [['E_13'], ['E_15']], B: [['E_19'], ['E_21']] },
    3: { N: [['E_16'], ['E_18', 'E_18'], ['E_20'], ['E_16', 'E_18']], E: [['E_17'], ['E_17', 'E_18']], B: [['E_22'], ['E_23']], F: [['E_24']] }
  };
  /* the tutorial (spec A3.2): three short fights — a schedule, a resonance, a rewind */
  var TUTORIAL = [
    { enc: ['E_01'], hp: [16], deck: ['C_ATK_02', 'C_ATK_02', 'C_ATK_02', 'C_SKL_01', 'C_SKL_01', 'C_ATK_03', 'C_ATK_03', 'C_ATK_02', 'C_SKL_01', 'C_ATK_03'], tip: 'tut1' },
    { enc: ['E_04', 'E_04'], hp: [14, 14], deck: ['C_ATK_08', 'C_ATK_08', 'C_ATK_03', 'C_ATK_03', 'C_SKL_03', 'C_SKL_03', 'C_ATK_02', 'C_ATK_02', 'C_SKL_01', 'C_ATK_08'], tip: 'tut2' },
    { enc: ['E_09'], hp: [34], deck: ['C_ATK_02', 'C_ATK_02', 'C_ATK_02', 'C_ATK_02', 'C_SKL_01', 'C_SKL_01', 'C_SKL_01', 'C_ATK_07', 'C_ATK_03', 'C_SKL_10'], tip: 'tut3' }
  ];

  /* ---------- relics (40): common 20 · rare 12 · boss 6 · event 2 ---------- */
  var RELICS = {};
  function RL(id, rar, a, name, desc, o) {
    var r = { id: id, rar: rar, acts: a === 1 ? [1, 2, 3] : a === 2 ? [2, 3] : [3], name: name, desc: desc };
    for (var k in o || {}) r[k] = o[k];
    RELICS[id] = r;
  }
  function N(op, v, o) { var e = { w: 'now', op: op, v: v }; for (var k in o || {}) e[k] = o[k]; return e; }
  // common
  RL('R_01', 'C', 1, T('낡은 회중시계', 'Old Pocket Watch', '古い懐中時計', '旧怀表'), T('전투에서 처음 거는 예약이 1턴 빨리 발동', 'The first schedule you make each battle fires 1 turn sooner', '戦闘で最初の予約が1ターン早く発動', '每场战斗第一个预约提前1回合发动'), { p: { firstHaste: 1 } });
  RL('R_02', 'C', 1, T('모래주머니', 'Sand Pouch', '砂袋', '沙袋'), T('전투 시작 시 방어 8', 'Start each battle with 8 Block', '戦闘開始時ブロック8', '战斗开始时获得8格挡'), { h: { start: [N('blk', 8)] } });
  RL('R_03', 'C', 1, T('여우 방울', 'Fox Bell', '狐の鈴', '狐狸铃铛'), T('전투 시작 시 카드 2장 드로우', 'Draw 2 extra cards at the start of each battle', '戦闘開始時カードを2枚引く', '战斗开始时抽2张牌'), { h: { start: [N('draw', 2)] } });
  RL('R_04', 'C', 1, T('금박 톱니', 'Gilded Cog', '金箔の歯車', '镀金齿轮'), T('얻을 때 최대 체력 +8', 'On pickup: Max HP +8', '入手時、最大HP+8', '获得时最大生命+8'), { run: { pickup: [{ op: 'maxhp', v: 8 }] } });
  RL('R_05', 'C', 1, T('따뜻한 차', 'Warm Tea', '温かいお茶', '热茶'), T('전투 승리 후 체력 5 회복', 'Heal 5 after each battle you win', '戦闘勝利後HPを5回復', '战斗胜利后回复5生命'), { run: { win: [{ op: 'heal', v: 5 }] } });
  RL('R_06', 'C', 1, T('날카로운 바늘', 'Sharp Needle', '鋭い針', '锐利的针'), T('전투 시작 시 힘 +1', 'Start each battle with 1 Strength', '戦闘開始時筋力+1', '战斗开始时力量+1'), { h: { start: [N('str', 1)] } });
  RL('R_08', 'C', 1, T('구리 동전', 'Copper Coin', '銅貨', '铜币'), T('얻을 때 골드 +60', 'On pickup: +60 gold', '入手時、ゴールド+60', '获得时金币+60'), { run: { pickup: [{ op: 'gold', v: 60 }] } });
  RL('R_09', 'C', 2, T('세 번째 종', 'Third Chime', '三度目の鐘', '第三声钟响'), T('3턴마다 턴 시작 시 코스트 +1', 'Every 3rd turn, gain 1 Energy', '3ターンごとにコスト+1', '每第3回合获得1点能量'), { h: { turn: { every: 3, fx: [N('nrg', 1)] } } });
  RL('R_10', 'C', 2, T('작은 나비', 'Little Butterfly', '小さな蝶', '小蝴蝶'), T('전투 시작 시 "1턴 뒤 모든 적에게 피해 5 (ECHO)" 예약', 'At battle start, schedule: in 1, deal 5 to ALL (ECHO)', '戦闘開始時「1ターン後全体に5ダメージ(ECHO)」を予約', '战斗开始时预约：1回合后对全体造成5伤害(ECHO)'), { h: { start: [{ w: 'sch', d: 1, op: 'dmg', v: 5, tg: 'all', tag: 'ECHO' }] } });
  RL('R_11', 'C', 2, T('은빛 실', 'Silver Thread', '銀の糸', '银线'), T('예약을 걸 때마다 방어 2', 'Gain 2 Block whenever you schedule', '予約するたびにブロック2', '每次预约时获得2格挡'), { h: { sched: { fx: [N('blk', 2)] } } });
  RL('R_12', 'C', 2, T('균열 조각', 'Rift Fragment', '亀裂の欠片', '裂隙残片'), T('RIFT 카드를 낼 때 무작위 적의 다음 행동 1턴 미룸', 'When you play a RIFT card, delay a random enemy’s next action', 'RIFTカードを使うと、ランダムな敵の次の行動を1ターン遅らせる', '打出RIFT牌时，随机敌人的下次行动推迟1回合'), { h: { play: { tag: 'RIFT', fx: [N('rift', 1, { tg: 'rnd' })] } } });
  RL('R_13', 'C', 2, T('찻잔', 'Teacup', 'ティーカップ', '茶杯'), T('휴식에서 체력을 15% 더 회복', 'Resting heals 15% more', '休息で回復量+15%', '休息时多回复15%'), { p: { restBonus: 15 } });
  RL('R_14', 'C', 2, T('돋보기', 'Magnifier', '虫眼鏡', '放大镜'), T('전투 시작 시 모든 적에게 취약 1', 'At battle start, apply 1 Vulnerable to ALL', '戦闘開始時、全体に脆弱1', '战斗开始时对全体施加1易伤'), { h: { start: [N('vuln', 1, { tg: 'all' })] } });
  RL('R_15', 'C', 2, T('낡은 지도', 'Old Map', '古い地図', '旧地图'), T('얻을 때 무작위 카드 2장 강화', 'On pickup: upgrade 2 random cards', '入手時、ランダムなカード2枚を強化', '获得时随机升级2张牌'), { run: { pickup: [{ op: 'upgrade', v: 2, mode: 'rnd' }] } });
  RL('R_16', 'C', 3, T('숫돌', 'Whetstone', '砥石', '磨刀石'), T('얻을 때 무작위 공격 카드 2장 강화', 'On pickup: upgrade 2 random attacks', '入手時、ランダムな攻撃カード2枚を強化', '获得时随机升级2张攻击牌'), { run: { pickup: [{ op: 'upgrade', v: 2, mode: 'rndAtk' }] } });
  RL('R_17', 'C', 3, T('갑옷 조각', 'Armor Shard', '鎧の欠片', '盔甲碎片'), T('턴 종료 시 방어 3', 'At the end of your turn, gain 3 Block', 'ターン終了時ブロック3', '回合结束时获得3格挡'), { h: { eot: [N('blk', 3)] } });
  RL('R_18', 'C', 3, T('동전 지갑', 'Coin Purse', '小銭入れ', '零钱包'), T('전투 승리 후 골드 +12', '+12 gold after each battle you win', '戦闘勝利後ゴールド+12', '战斗胜利后金币+12'), { run: { win: [{ op: 'gold', v: 12 }] } });
  RL('R_20', 'C', 2, T('은방울', 'Silver Bell', '銀の鈴', '银铃'), T('적을 처치할 때 카드 1장 드로우', 'Draw 1 card whenever you defeat an enemy', '敵を倒すとカードを1枚引く', '击败敌人时抽1张牌'), { h: { kill: [N('draw', 1)] } });
  RL('R_21', 'C', 3, T('안개 병', 'Fog Jar', '霧の瓶', '雾之瓶'), T('전투 시작 시 모든 적에게 약화 1', 'At battle start, apply 1 Weak to ALL', '戦闘開始時、全体に弱体1', '战斗开始时对全体施加1虚弱'), { h: { start: [N('weak', 1, { tg: 'all' })] } });
  RL('R_24', 'C', 2, T('멈춘 모래시계', 'Stopped Hourglass', '止まった砂時計', '停止的沙漏'), T('턴 중 손패가 비면 카드 1장 드로우 (턴당 1회)', 'When your hand empties, draw 1 card (once a turn)', '手札が空になるとカードを1枚引く（1ターン1回）', '手牌打空时抽1张牌（每回合1次）'), { h: { emptyHand: [N('draw', 1)] } });
  // rare
  RL('R_07', 'R', 1, T('시간의 매듭', 'Knot of Time', '時の結び目', '时间之结'), T('전투마다 되감기 +1회', '+1 Rewind each battle', '戦闘ごとに巻き戻し+1回', '每场战斗回溯+1次'), { p: { rewind: 1 } });
  RL('R_19', 'R', 1, T('나비 표본', 'Butterfly Specimen', '蝶の標本', '蝴蝶标本'), T('공명할 때 카드 1장 드로우', 'Draw 1 card whenever ECHO resonates', '共鳴するとカードを1枚引く', '共鸣时抽1张牌'), { h: { reso: [N('draw', 1)] } });
  RL('R_22', 'R', 2, T('오래된 일기', 'Old Diary', '古い日記', '旧日记'), T('카드 보상 선택지 +1', 'Card rewards offer 1 more choice', 'カード報酬の選択肢+1', '卡牌奖励多1个选项'), { p: { rewardPlus: 1 } });
  RL('R_25', 'R', 2, T('거울 파편', 'Mirror Fragment', '鏡の破片', '镜子残片'), T('전투에서 카드 4장을 낼 때마다 코스트 +1', 'Every 4th card you play in a battle, gain 1 Energy', '戦闘中カードを4枚使うたびにコスト+1', '战斗中每打出4张牌获得1点能量'), { h: { play: { every: 4, fx: [N('nrg', 1)] } } });
  RL('R_26', 'R', 2, T('쌍둥이 시계', 'Twin Clocks', '双子の時計', '双子钟'), T('ECHO 예약을 걸 때마다 방어 3', 'Gain 3 Block whenever you schedule an ECHO', 'ECHO予約をするたびにブロック3', '每次预约ECHO时获得3格挡'), { h: { sched: { tag: 'ECHO', fx: [N('blk', 3)] } } });
  RL('R_27', 'R', 2, T('균열 나침반', 'Rift Compass', '亀裂の羅針盤', '裂隙罗盘'), T('전투 시작 시 무작위 적의 다음 행동 1턴 미룸', 'At battle start, delay a random enemy’s next action', '戦闘開始時、ランダムな敵の次の行動を1ターン遅らせる', '战斗开始时，随机敌人的下次行动推迟1回合'), { h: { start: [N('rift', 1, { tg: 'rnd' })] } });
  RL('R_28', 'R', 3, T('영원의 모래', 'Eternal Sand', '永遠の砂', '永恒之沙'), T('예약 피해 +2', 'Scheduled damage deals 2 more', '予約ダメージ+2', '预约伤害+2'), { p: { fireDmg: 2 } });
  RL('R_29', 'R', 3, T('닻 부적', 'Anchor Charm', '錨のお守り', '锚之护符'), T('ANCHOR 예약이 발동할 때 카드 1장 드로우', 'Draw 1 card when an ANCHOR schedule fires', 'ANCHOR予約が発動するとカードを1枚引く', 'ANCHOR预约发动时抽1张牌'), { h: { fireAnc: [N('draw', 1)] } });
  RL('R_30', 'R', 3, T('시계공의 장갑', 'Watchmaker’s Gloves', '時計職人の手袋', '钟表匠的手套'), T('휴식에서 회복과 강화를 둘 다', 'Resting both heals and upgrades', '休息で回復と強化の両方', '休息时可同时回复与升级'), { p: { restBoth: 1 } });
  RL('R_32', 'R', 2, T('빛나는 톱니', 'Shining Gear', '輝く歯車', '闪亮齿轮'), T('전투 시작 시 「시간 벌기」 1장을 손에', 'Start each battle with a Buy Time in hand', '戦闘開始時「時間稼ぎ」1枚を手札に', '战斗开始时将1张「争取时间」加入手牌'), { h: { start: [N('addCard', 1, { id: 'C_SKL_08' })] } });
  RL('R_33', 'R', 2, T('오래된 사진', 'Old Photo', '古い写真', '旧照片'), T('적을 처치할 때 체력 3 회복', 'Heal 3 whenever you defeat an enemy', '敵を倒すとHPを3回復', '击败敌人时回复3生命'), { h: { kill: [N('heal', 3)] } });
  RL('R_34', 'R', 3, T('별 조각', 'Star Fragment', '星のかけら', '星之碎片'), T('되감기 후 코스트 +1', 'Gain 1 Energy after you Rewind', '巻き戻し後コスト+1', '回溯后获得1点能量'), { h: { rewind: [N('nrg', 1)] } });
  // boss
  RL('R_31', 'X', 1, T('첫 번째 오후', 'The First Afternoon', '最初の午後', '第一个午后'), T('매 전투 처음 내는 카드는 코스트 0', 'The first card you play each battle costs 0', '各戦闘で最初に使うカードはコスト0', '每场战斗打出的第一张牌费用为0'), { p: { firstFree: 1 } });
  RL('R_36', 'X', 1, T('되감긴 하루', 'The Rewound Day', '巻き戻された一日', '被回溯的一天'), T('되감기 할 때 체력 8 회복', 'Heal 8 when you Rewind', '巻き戻すとHPを8回復', '回溯时回复8生命'), { h: { rewind: [N('heal', 8)] } });
  RL('R_35', 'X', 2, T('크로노 망토', 'Chrono Cloak', 'クロノのマント', '克罗诺斗篷'), T('매 턴 코스트 +1 (최대 4)', 'Gain 1 extra Energy every turn (4 in all)', '毎ターンコスト+1（最大4）', '每回合能量+1（共4点）'), { p: { nrgMax: 1 } });
  RL('R_37', 'X', 2, T('거꾸로 가는 시계', 'Backward Clock', '逆回りの時計', '倒转的钟'), T('ECHO 2개로도 공명', 'ECHO resonates at 2 instead of 3', 'ECHOが2つでも共鳴', 'ECHO只需2个即可共鸣'), { p: { echoNeed: 2 } });
  RL('R_38', 'X', 3, T('시간의 왕관', 'Crown of Time', '時の王冠', '时间之冠'), T('매 턴 카드 1장 더 드로우', 'Draw 1 more card every turn', '毎ターンカードを1枚多く引く', '每回合多抽1张牌'), { p: { drawTurn: 1 } });
  RL('R_40', 'X', 3, T('크로노의 목걸이', 'Chrono’s Necklace', 'クロノの首飾り', '克罗诺的项链'), T('예약 최대 8개', 'Up to 8 schedules can wait at once', '予約は最大8つ', '预约最多8个'), { p: { cap: 2 } });
  // event
  RL('R_39', 'V', 1, T('편지의 재', 'Letter Ashes', '手紙の灰', '信的灰烬'), T('전투 시작 시 방어 4, 힘 +1', 'At battle start, gain 4 Block and 1 Strength', '戦闘開始時ブロック4、筋力+1', '战斗开始时获得4格挡和1力量'), { h: { start: [N('blk', 4), N('str', 1)] } });
  RL('R_23', 'V', 2, T('나비 그물', 'Butterfly Net', '蝶の網', '捕蝶网'), T('공명할 때 체력 2 회복', 'Heal 2 whenever ECHO resonates', '共鳴するとHPを2回復', '共鸣时回复2生命'), { h: { reso: [N('heal', 2)] } });

  /* ---------- events (30, 10 per act) ---------- */
  var EVENTS = [];
  function EV(id, act, title, body, choices) { EVENTS.push({ id: id, act: act, title: title, body: body, choices: choices }); }
  function ch(label, fx, need) { var c = { label: label, fx: fx }; if (need) c.need = need; return c; }
  var LEAVE = T('지나간다', 'Walk on', '通り過ぎる', '走过去');
  // act 1 · the past
  EV('EV_01', 1, T('멈춘 시계탑', 'The Stopped Clocktower', '止まった時計塔', '停摆的钟楼'), T('바늘이 정오에서 멈춘 시계탑. 태엽 손잡이가 아직 따뜻하다.', 'A clocktower stopped at noon. The winding handle is still warm.', '正午で止まった時計塔。ゼンマイの取っ手がまだ温かい。', '指针停在正午的钟楼。上发条的把手还是温的。'), [
    ch(T('태엽을 감는다', 'Wind it', 'ゼンマイを巻く', '上发条'), [{ op: 'maxhp', v: 5 }]), ch(T('그냥 지나간다', 'Just walk on', 'そのまま通り過ぎる', '直接走过'), [{ op: 'gold', v: 30 }])]);
  EV('EV_02', 1, T('먼지 쌓인 서재', 'The Dusty Study', 'ほこりだらけの書斎', '积灰的书房'), T('책상 위에 펼쳐진 연구 일지와, 누군가에게 부치지 못한 편지.', 'An open lab journal on the desk, and a letter that was never sent.', '机の上に開いた研究日誌と、出せなかった手紙。', '桌上摊开的研究日志，还有一封没寄出的信。'), [
    ch(T('일지를 읽는다', 'Read the journal', '日誌を読む', '读日志'), [{ op: 'upgrade', v: 1, mode: 'choose' }]), ch(T('편지를 챙긴다', 'Take the letter', '手紙を持っていく', '带走信'), [{ op: 'card', id: 'C_SPC_03' }]), ch(LEAVE, [])]);
  EV('EV_03', 1, T('쥐의 보물', 'The Rat’s Hoard', 'ネズミの宝物', '老鼠的宝藏'), T('시간의 쥐들이 반짝이는 것을 모아 둔 구멍. 이빨 자국이 많다.', 'A hole where time rats keep shiny things. Lots of tooth marks.', '時間のネズミが光るものを集めた穴。歯形だらけだ。', '时间之鼠收集闪亮东西的洞。到处是牙印。'), [
    ch(T('뒤진다', 'Dig through it', '探る', '翻找'), [{ op: 'gold', v: 45 }, { op: 'hp', v: -6 }]), ch(T('두고 간다', 'Leave it be', '置いていく', '放着不管'), [{ op: 'heal', v: 8 }])]);
  EV('EV_04', 1, T('과거의 편지', 'A Letter from the Past', '過去の手紙', '来自过去的信'), T('봉투에 내 이름이 적혀 있다. 아직 쓰지 않은 글씨체로.', 'The envelope bears your name, in handwriting you haven’t written yet.', '封筒に自分の名前。まだ書いていない筆跡で。', '信封上写着我的名字，用的是我还没写过的笔迹。'), [
    ch(T('읽는다', 'Read it', '読む', '读信'), [{ op: 'upgrade', v: 1, mode: 'choose' }]), ch(T('태운다', 'Burn it', '燃やす', '烧掉'), [{ op: 'curse', id: 'C_CUR_01' }, { op: 'relic', id: 'R_39' }])]);
  EV('EV_05', 1, T('고장 난 오르골', 'The Broken Music Box', '壊れたオルゴール', '坏掉的八音盒'), T('같은 소절만 되풀이하는 오르골. 핀 하나가 휘었다.', 'A music box stuck on one bar. One pin is bent.', '同じ小節ばかり繰り返すオルゴール。ピンが一本曲がっている。', '只重复同一小节的八音盒。有一根针弯了。'), [
    ch(T('핀을 고친다', 'Fix the pin', 'ピンを直す', '修好针'), [{ op: 'remove', v: 1 }]), ch(T('끝까지 듣는다', 'Listen to the end', '最後まで聴く', '听到最后'), [{ op: 'heal', v: 12 }])]);
  EV('EV_06', 1, T('시간 상인', 'The Time Peddler', '時間商人', '时间商人'), T('"하루치 물건 팝니다. 어제 것도, 내일 것도."', '“Selling a day’s worth of things. Yesterday’s, tomorrow’s.”', '「一日分の品、売ります。昨日のも、明日のも。」', '“出售一天份的东西。昨天的、明天的都有。”'), [
    ch(T('물건을 산다', 'Buy something', '品物を買う', '买东西'), [{ op: 'gold', v: -40 }, { op: 'relicRnd', rar: 'C' }], { gold: 40 }), ch(T('흥정한다', 'Haggle', '値切る', '讨价还价'), [{ op: 'gold', v: -15 }, { op: 'cardPick', pool: 'any' }], { gold: 15 }), ch(LEAVE, [])]);
  EV('EV_07', 1, T('낡은 거울', 'The Old Mirror', '古い鏡', '旧镜子'), T('거울 속의 여우가 한 박자 늦게 움직인다.', 'The fox in the mirror moves half a beat late.', '鏡の中の狐が半拍遅れて動く。', '镜中的狐狸慢半拍地动着。'), [
    ch(T('들여다본다', 'Look closer', 'のぞき込む', '凑近看'), [{ op: 'transform', v: 1 }]), ch(T('깬다', 'Break it', '割る', '打碎'), [{ op: 'gold', v: 40 }, { op: 'curse', id: 'C_CUR_02' }])]);
  EV('EV_08', 1, T('모래 웅덩이', 'The Sand Pit', '砂のくぼみ', '沙坑'), T('흐르는 모래 한가운데 무언가 빛난다.', 'Something glints in the middle of the running sand.', '流れる砂の真ん中で何かが光る。', '流沙中间有东西在闪光。'), [
    ch(T('건너간다', 'Wade in', '渡る', '走进去'), [{ op: 'hp', v: -8 }, { op: 'relicRnd', rar: 'C' }]), ch(T('돌아간다', 'Go around', '回り道する', '绕过去'), [])]);
  EV('EV_09', 1, T('두 개의 문', 'Two Doors', '二つの扉', '两扇门'), T('왼쪽 문은 조용하고, 오른쪽 문 너머에서는 무언가 긁는 소리가 난다.', 'The left door is quiet. Something scratches behind the right one.', '左の扉は静かで、右の扉の向こうで何かがひっかく音。', '左边的门很安静，右边门后传来抓挠声。'), [
    ch(T('왼쪽', 'Left', '左', '左边'), [{ op: 'relicRnd', rar: 'C' }]), ch(T('오른쪽', 'Right', '右', '右边'), [{ op: 'fight', kind: 'N', bonus: 'cards2' }])]);
  EV('EV_10', 1, T('여우의 꿈', 'The Fox’s Dream', '狐の夢', '狐狸的梦'), T('잠깐 눈을 감았을 뿐인데, 나비가 꿈속으로 날아든다.', 'You only closed your eyes for a moment, and a butterfly flew into the dream.', 'ほんの少し目を閉じただけなのに、蝶が夢の中へ飛び込んでくる。', '只是闭眼一会儿，蝴蝶就飞进了梦里。'), [
    ch(T('나비를 따라간다', 'Follow the butterfly', '蝶を追う', '追着蝴蝶'), [{ op: 'cardPick', pool: 'echo' }]), ch(T('깨어난다', 'Wake up', '目を覚ます', '醒过来'), [{ op: 'maxhp', v: 3 }, { op: 'heal', v: 5 }])]);
  // act 2 · the present
  EV('EV_11', 2, T('깜빡이는 복도', 'The Flickering Corridor', '点滅する廊下', '闪烁的走廊'), T('불이 꺼질 때마다 복도가 한 칸씩 길어진다. 끝에는 종이 하나.', 'Each time the lights go out, the corridor grows a step. A bell hangs at the end.', '明かりが消えるたびに廊下が一歩ずつ伸びる。突き当たりに鐘がひとつ。', '每次灯灭，走廊就长出一截。尽头挂着一口钟。'), [
    ch(T('달린다', 'Run', '走る', '跑过去'), [{ op: 'hp', v: -5 }, { op: 'gold', v: 60 }]), ch(T('종을 친다', 'Ring the bell', '鐘を鳴らす', '敲钟'), [{ op: 'card', id: 'C_SPC_04' }])]);
  EV('EV_12', 2, T('연구 노트', 'Research Notes', '研究ノート', '研究笔记'), T('"나비 한 마리가 3턴 뒤의 폭풍을 만든다." 밑줄이 세 번 그어져 있다.', '“One butterfly makes the storm three turns later.” Underlined three times.', '「一匹の蝶が3ターン後の嵐を生む。」三回も下線が引かれている。', '“一只蝴蝶会造成3回合后的风暴。”下面划了三道线。'), [
    ch(T('베껴 쓴다', 'Copy them', '書き写す', '抄下来'), [{ op: 'upgrade', v: 2, mode: 'rnd' }]), ch(T('불태운다', 'Burn them', '燃やす', '烧掉'), [{ op: 'remove', v: 1 }])]);
  EV('EV_13', 2, T('시간의 틈새', 'A Crack in Time', '時の割れ目', '时间裂缝'), T('벽의 금 사이로 어제의 바람이 새어 나온다.', 'Yesterday’s wind leaks through a crack in the wall.', '壁のひびから昨日の風が漏れてくる。', '墙缝里漏出了昨天的风。'), [
    ch(T('손을 넣는다', 'Reach in', '手を入れる', '把手伸进去'), [{ op: 'card', id: 'C_SPC_06' }, { op: 'hp', v: -4 }]), ch(T('봉인한다', 'Seal it', '封じる', '封住'), [{ op: 'maxhp', v: 4 }])]);
  EV('EV_14', 2, T('나비 한 마리', 'A Single Butterfly', '一匹の蝶', '一只蝴蝶'), T('보랏빛 나비가 회중시계 위에 앉았다.', 'A violet butterfly lands on your pocket watch.', '紫の蝶が懐中時計に止まった。', '一只紫色蝴蝶停在了怀表上。'), [
    ch(T('잡는다', 'Catch it', '捕まえる', '抓住它'), [{ op: 'card', id: 'C_SPC_02' }]), ch(T('놓아준다', 'Let it go', '放してやる', '放走它'), [{ op: 'heal', v: 20 }])]);
  EV('EV_15', 2, T('고장 난 자판기', 'The Broken Vending Machine', '壊れた自販機', '坏掉的自动贩卖机'), T('"내일 음료 판매 중." 버튼 하나만 불이 들어와 있다.', '“Now selling tomorrow’s drinks.” Only one button is lit.', '「明日の飲み物、販売中。」ボタンがひとつだけ光っている。', '“正在出售明天的饮料。”只有一个按钮亮着。'), [
    ch(T('동전을 넣는다', 'Insert a coin', '硬貨を入れる', '投币'), [{ op: 'gold', v: -20 }, { op: 'cardPick', pool: 'any' }], { gold: 20 }), ch(T('두드린다', 'Thump it', '叩く', '拍打'), [{ op: 'hp', v: -4 }, { op: 'gold', v: 30 }])]);
  EV('EV_16', 2, T('시계공의 작업대', 'The Watchmaker’s Bench', '時計職人の作業台', '钟表匠的工作台'), T('공구가 가지런하다. 주인은 방금 나간 것 같다.', 'The tools are neatly laid out. The owner seems to have just stepped out.', '道具がきちんと並んでいる。持ち主はさっき出ていったようだ。', '工具摆得整整齐齐。主人好像刚出去。'), [
    ch(T('잠깐 빌려 쓴다', 'Borrow it a moment', '少し借りる', '借用一下'), [{ op: 'upgrade', v: 1, mode: 'choose' }]), ch(T('부품을 챙긴다', 'Pocket some parts', '部品を持っていく', '拿些零件'), [{ op: 'gold', v: 35 }])]);
  EV('EV_17', 2, T('나비 정원', 'The Butterfly Garden', '蝶の庭', '蝴蝶花园'), T('연구소 한가운데 시간이 멈춘 정원. 나비들이 같은 자리를 맴돈다.', 'A garden where time stopped, right in the middle of the lab. Butterflies circle the same spot.', '研究所の真ん中、時間の止まった庭。蝶が同じ場所を回っている。', '研究所中央一座时间停止的花园。蝴蝶在同一处盘旋。'), [
    ch(T('쉬어 간다', 'Rest a while', '休んでいく', '歇一会儿'), [{ op: 'heal', v: 15 }]), ch(T('그물을 든다', 'Pick up the net', '網を手に取る', '拿起网'), [{ op: 'relic', id: 'R_23' }])]);
  EV('EV_18', 2, T('거울 미로', 'The Mirror Maze', '鏡の迷路', '镜子迷宫'), T('모든 거울에 다른 시간의 내가 비친다. 하나는 웃고 있다.', 'Every mirror shows you at another time. One of them is smiling.', 'どの鏡にも別の時間の自分が映る。ひとりは笑っている。', '每面镜子都映着另一个时间的我。有一个在笑。'), [
    ch(T('웃는 거울로 들어간다', 'Step into the smiling one', '笑っている鏡に入る', '走进那面笑着的镜子'), [{ op: 'hp', v: -10 }, { op: 'cardPick', pool: 'rare' }]), ch(T('돌아 나온다', 'Turn back', '引き返す', '退出来'), [])]);
  EV('EV_19', 2, T('멈춘 연구원', 'The Frozen Researcher', '止まった研究員', '静止的研究员'), T('커피를 쏟기 직전에 멈춘 사람. 손에 메모가 쥐어져 있다.', 'Someone frozen just before spilling their coffee, a note in hand.', 'コーヒーをこぼす直前で止まった人。手にメモを握っている。', '一个在打翻咖啡前一刻静止的人，手里攥着便条。'), [
    ch(T('컵을 바로 세운다', 'Right the cup', 'カップを立て直す', '扶正杯子'), [{ op: 'remove', v: 1 }, { op: 'hp', v: -5 }]), ch(T('메모를 읽는다', 'Read the note', 'メモを読む', '读便条'), [{ op: 'cardPick', pool: 'rare' }])]);
  EV('EV_20', 2, T('시간 도서관', 'The Library of Hours', '時の図書館', '时之图书馆'), T('책마다 한 시간이 들어 있다. 대출 기한은 영원.', 'Each book holds one hour. The loan period is forever.', '本ごとに一時間が入っている。貸出期限は永遠。', '每本书里装着一个小时。借阅期限是永远。'), [
    ch(T('한 권 빌린다', 'Borrow a book', '一冊借りる', '借一本'), [{ op: 'cardPick', pool: 'any' }]), ch(T('책 사이에서 잔다', 'Nap between the shelves', '本棚の間で眠る', '在书架间睡一觉'), [{ op: 'healPct', v: 25 }])]);
  // act 3 · the future
  EV('EV_21', 3, T('빛나는 균열', 'The Glowing Rift', '光る亀裂', '发光的裂隙'), T('균열 너머로 다음 주가 보인다. 꽤 시끄러운 주다.', 'Next week is visible through the rift. It’s a noisy week.', '亀裂の向こうに来週が見える。かなり騒がしい週だ。', '裂隙对面能看到下周。是很吵的一周。'), [
    ch(T('통과한다', 'Go through', '通り抜ける', '穿过去'), [{ op: 'card', id: 'C_SPC_07' }, { op: 'hp', v: -6 }]), ch(T('우회한다', 'Go around', '迂回する', '绕路'), [{ op: 'gold', v: 40 }])]);
  EV('EV_22', 3, T('거울 앞의 나', 'Myself in the Mirror', '鏡の前の自分', '镜前的自己'), T('거울 속의 크로노가 먼저 입을 연다. "오후는 아직 첫 번째야."', 'The Chrono in the mirror speaks first. “It’s still the first afternoon.”', '鏡の中のクロノが先に口を開く。「午後はまだ一度目だよ。」', '镜中的克罗诺先开口：“现在还是第一个午后。”'), [
    ch(T('말을 건다', 'Talk to it', '話しかける', '搭话'), [{ op: 'relic', id: 'R_31' }]), ch(T('돌아선다', 'Turn away', '背を向ける', '转身离开'), [{ op: 'gold', v: 50 }])]);
  EV('EV_23', 3, T('미래의 시장', 'The Future Market', '未来の市場', '未来市场'), T('물건 대신 "아직 일어나지 않은 일"을 사고판다.', 'Instead of goods, they trade in things that haven’t happened yet.', '品物ではなく「まだ起きていないこと」を売り買いする。', '这里买卖的不是商品，而是“还没发生的事”。'), [
    ch(T('카드를 판다', 'Sell a card', 'カードを売る', '卖一张牌'), [{ op: 'remove', v: 1 }, { op: 'gold', v: 50 }]), ch(T('희귀품을 산다', 'Buy a rarity', '珍品を買う', '买稀有品'), [{ op: 'gold', v: -60 }, { op: 'relicRnd', rar: 'R' }], { gold: 60 }), ch(LEAVE, [])]);
  EV('EV_24', 3, T('녹슨 로봇', 'The Rusted Robot', '錆びたロボット', '生锈的机器人'), T('미래에 버려진 청소 로봇. 내 발치를 계속 닦는다.', 'A cleaning robot abandoned in the future. It keeps polishing around your feet.', '未来に捨てられた掃除ロボット。足元をずっと磨いている。', '被丢弃在未来的清洁机器人，一直在擦我脚边。'), [
    ch(T('고쳐 준다', 'Fix it', '直してやる', '修好它'), [{ op: 'upgrade', v: 2, mode: 'rnd' }]), ch(T('부품을 떼어 간다', 'Strip it for parts', '部品を取っていく', '拆零件'), [{ op: 'gold', v: 45 }])]);
  EV('EV_25', 3, T('시간의 샘', 'The Spring of Time', '時の泉', '时之泉'), T('물이 아래에서 위로 흐른다. 마시면 조금 어려진다.', 'The water runs upward. A sip makes you a little younger.', '水が下から上へ流れる。飲むと少し若返る。', '水从下往上流。喝一口会变年轻一点。'), [
    ch(T('마신다', 'Drink', '飲む', '喝'), [{ op: 'heal', v: 30 }]), ch(T('병에 담는다', 'Fill a bottle', '瓶に詰める', '装一瓶'), [{ op: 'card', id: 'C_SPC_08' }])]);
  EV('EV_26', 3, T('나비 떼', 'The Swarm', '蝶の群れ', '蝶群'), T('수천 마리의 나비가 한 방향으로 난다. 3턴 뒤의 어딘가로.', 'Thousands of butterflies fly one way — toward somewhere three turns away.', '何千もの蝶が一方向へ飛ぶ。3ターン後のどこかへ。', '成千上万的蝴蝶朝一个方向飞去——飞向3回合后的某处。'), [
    ch(T('따라간다', 'Follow them', 'ついていく', '跟上去'), [{ op: 'cardPick', pool: 'echo' }]), ch(T('쫓아낸다', 'Shoo them away', '追い払う', '赶走它们'), [{ op: 'hp', v: -4 }, { op: 'gold', v: 30 }])]);
  EV('EV_27', 3, T('갈림길의 시계', 'The Clock at the Crossroads', '分かれ道の時計', '岔路口的钟'), T('바늘을 돌릴 수 있다. 앞으로든, 뒤로든.', 'You can turn its hands — forward or back.', '針を回せる。前にも、後ろにも。', '指针可以拨动——向前或向后。'), [
    ch(T('앞당긴다', 'Turn it forward', '進める', '往前拨'), [{ op: 'upgrade', v: 1, mode: 'choose' }]), ch(T('늦춘다', 'Turn it back', '遅らせる', '往后拨'), [{ op: 'maxhp', v: 5 }])]);
  EV('EV_28', 3, T('마지막 1초', 'The Last Second', '最後の一秒', '最后一秒'), T('모든 시계가 59초에서 멈춰 있다. 손을 뻗으면 닿을 것 같다.', 'Every clock is stopped at 59 seconds. It feels close enough to touch.', 'すべての時計が59秒で止まっている。手を伸ばせば届きそうだ。', '所有的钟都停在59秒。好像伸手就能碰到。'), [
    ch(T('손을 뻗는다', 'Reach out', '手を伸ばす', '伸出手'), [{ op: 'card', id: 'C_SPC_01' }]), ch(T('기다린다', 'Wait', '待つ', '等待'), [{ op: 'maxhp', v: 8 }])]);
  EV('EV_29', 3, T('깨진 거울 조각', 'Shattered Mirror', '割れた鏡のかけら', '破碎的镜片'), T('바닥 가득 거울 조각. 조각마다 같은 순간이 한 번 더 비친다.', 'Mirror shards cover the floor. Each one shows the same moment once more.', '床一面の鏡のかけら。どれにも同じ瞬間がもう一度映る。', '满地镜片，每一片都把同一瞬间再映一次。'), [
    ch(T('한 조각 줍는다', 'Pick up a shard', 'ひとつ拾う', '捡一片'), [{ op: 'card', id: 'C_SPC_05' }, { op: 'hp', v: -3 }]), ch(T('조심히 지나간다', 'Step carefully past', 'そっと通り過ぎる', '小心走过'), [{ op: 'gold', v: 20 }])]);
  EV('EV_30', 3, T('마지막 문', 'The Last Door', '最後の扉', '最后的门'), T('문패에 아무것도 적혀 있지 않다. 아직은.', 'The nameplate is blank. For now.', '表札には何も書かれていない。まだ。', '门牌上什么也没写。暂时还没有。'), [
    ch(T('연다', 'Open it', '開ける', '打开'), [{ op: 'relicRnd', rar: 'R' }]), ch(T('두드리고 기다린다', 'Knock and wait', 'ノックして待つ', '敲门等待'), [{ op: 'heal', v: 15 }, { op: 'upgrade', v: 1, mode: 'rnd' }])]);

  /* ---------- story: 3–5 lines between battles, no cutscenes (spec A1.1) ---------- */
  var STORY = {
    intro: T('크로노랩의 시간이 고장 났다.\n복도마다 다른 시대가 겹쳐 있다.\n이미 일어난 일은 고칠 수 없다. 하지만 아직 일어나지 않은 일의 조건은 바꿀 수 있다.', 'Time is broken in Chrono Lab.\nEvery corridor overlaps a different era.\nWhat has happened can’t be undone — but the conditions of what hasn’t happened yet can be changed.', 'クロノラボの時間が壊れた。\n廊下ごとに違う時代が重なっている。\n起きたことは直せない。でも、まだ起きていないことの条件は変えられる。', '克罗诺实验室的时间坏掉了。\n每条走廊都重叠着不同的年代。\n已经发生的事无法修正，但还没发生的事，条件可以改变。'),
    act1: T('1막 · 과거\n먼지 냄새가 나는 복도. 시계들이 모두 거꾸로 걷는다.\n균열의 시작은 이쪽 어딘가에 있다.', 'Act 1 · The Past\nA corridor that smells of dust. Every clock walks backward.\nThe rift began somewhere around here.', '第1幕・過去\nほこりの匂いがする廊下。時計はみな逆に歩く。\n亀裂の始まりはこのあたりのどこかにある。', '第1幕 · 过去\n散发着灰尘气味的走廊，所有的钟都在倒着走。\n裂隙的起点就在这附近。'),
    act2: T('2막 · 현재\n불이 켜진 연구소. 사람들은 모두 한순간에 멈춰 있다.\n누군가 "지금"을 붙잡아 두었다.', 'Act 2 · The Present\nThe lab with its lights on. Everyone is frozen mid-moment.\nSomeone is holding “now” in place.', '第2幕・現在\n明かりのついた研究所。人々はみな一瞬のまま止まっている。\n誰かが「今」をつかまえている。', '第2幕 · 现在\n灯火通明的研究所，所有人都停在某一瞬间。\n有人把“现在”攥住了。'),
    act3: T('3막 · 미래\n아직 오지 않은 복도. 발밑의 바닥이 한 박자 늦게 생겨난다.\n끝에서 누군가 나와 같은 목소리로 부른다.', 'Act 3 · The Future\nA corridor that hasn’t arrived yet. The floor forms half a beat behind your step.\nAt the end, someone calls out in your own voice.', '第3幕・未来\nまだ来ていない廊下。足元の床が半拍遅れて生まれる。\n奥で誰かが自分と同じ声で呼んでいる。', '第3幕 · 未来\n尚未到来的走廊。脚下的地板慢半拍才出现。\n尽头有人用和我一样的声音呼唤。'),
    final: T('끝의 크로노가 시계를 내민다. 바늘이 없는 시계를.\n"네가 바꾼 조건들이 여기까지 왔어."', 'The Last Chrono holds out a watch — one with no hands.\n“All the conditions you changed led here.”', '終わりのクロノが時計を差し出す。針のない時計を。\n「君が変えた条件が、ここまで来たんだ。」', '终末克罗诺递出一只怀表——一只没有指针的表。\n“你改变的条件，一路走到了这里。”'),
    ending: T('바늘 없는 시계에 바늘을 달자, 복도의 시대들이 하나씩 제자리로 돌아간다.\n과거는 과거로, 현재는 현재로.\n크로노는 회중시계를 닫는다. 째깍. 시간이 다시 앞으로 걷는다.', 'You fit hands to the handless watch, and the eras in the corridors slip back into place one by one.\nThe past to the past, the present to the present.\nChrono closes the pocket watch. Tick. Time walks forward again.', '針のない時計に針をつけると、廊下の時代がひとつずつ元の場所へ戻っていく。\n過去は過去へ、現在は現在へ。\nクロノは懐中時計を閉じる。カチリ。時間がまた前へ歩き出す。', '给没有指针的表装上指针，走廊里的年代一个个回到原位。\n过去归于过去，现在归于现在。\n克罗诺合上怀表。嘀嗒。时间又向前走了。'),
    loop: T('시간이 한 바퀴 돌아 다시 과거의 복도. 이번엔 균열이 조금 더 깊다.', 'Time comes full circle — back to the corridor of the past. The rift runs a little deeper this time.', '時間がひと回りして、また過去の廊下へ。今度は亀裂が少し深い。', '时间转了一圈，又回到过去的走廊。这次裂隙更深了一些。')
  };

  root.CB_CONTENT = { ENEMIES: ENEMIES, ENC: ENC, TUTORIAL: TUTORIAL, RELICS: RELICS, EVENTS: EVENTS, STORY: STORY, BOSS_RULES: BOSS_RULES };
})(typeof globalThis !== 'undefined' ? globalThis : this);
