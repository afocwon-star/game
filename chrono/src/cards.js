/* CHRONO'S BUTTERFLY DECK — the 120 cards (spec A3.1 · B2.1).
 * A card is cost + type + rarity + the acts it can appear in + effects. Tags (ECHO · RIFT · ANCHOR) and keywords are
 * derived from the effects, and the card text is generated from them too (i18n.js), so what a card says is what it does.
 *
 * effect: { w: 'now' | 'sch' (fires d turns later, at the start of your turn) | 'draw' (when drawn) | 'eot' (end of turn, in hand),
 *           op, v, n (hits), tg: 'one' | 'all' | 'rnd', per + pv (v + pv × count), tag: 'ECHO', anc (born anchored), sel, id }
 * rarity: B basic · C common · R rare · X boss · K curse/status · S special (events only)
 * acts: 1 → [1,2,3] (free trial pool), 2 → [2,3], 3 → [3]. The free/paid line is this field and nothing else (spec B2.5). */
(function (root) {
  'use strict';
  function N(op, v, o) { var e = { w: 'now', op: op, v: v }; for (var k in o) e[k] = o[k]; return e; }
  function S(d, op, v, o) { var e = { w: 'sch', d: d, op: op, v: v }; for (var k in o) e[k] = o[k]; return e; }
  function W(w, op, v, o) { var e = { w: w, op: op, v: v }; for (var k in o) e[k] = o[k]; return e; }
  var E = { tag: 'ECHO' };
  function ACTS(a) { return a === 1 ? [1, 2, 3] : a === 2 ? [2, 3] : [3]; }

  var LIST = [];
  function C(id, cost, type, rar, a, fx, name, o) {
    o = o || {};
    var c = { id: id, cost: cost, type: type, rar: rar, acts: ACTS(a), fx: fx, name: name };
    for (var k in o) c[k] = o[k];
    LIST.push(c);
  }

  /* ---------- attacks (45) ---------- */
  C('C_ATK_01', 1, 'ATK', 'C', 1, [N('dmg', 7)], ['빠른 베기', 'Quick Slash', '素早い斬撃', '快斩']);
  C('C_ATK_02', 1, 'ATK', 'B', 1, [N('dmg', 6)], ['타격', 'Strike', '打撃', '打击']);
  C('C_ATK_03', 1, 'ATK', 'B', 1, [S(2, 'dmg', 8, E)], ['복선', 'Foreshadow', '伏線', '伏笔']);
  C('C_ATK_04', 1, 'ATK', 'C', 1, [N('dmg', 4, { n: 2 })], ['연속 찌르기', 'Twin Jab', '連続突き', '连刺']);
  C('C_ATK_05', 1, 'ATK', 'C', 1, [N('dmg', 4, { tg: 'all' })], ['시곗바늘 휘두르기', 'Hand Sweep', '針払い', '指针横扫']);
  C('C_ATK_06', 0, 'ATK', 'C', 1, [N('dmg', 4)], ['초침', 'Second Hand', '秒針', '秒针']);
  C('C_ATK_07', 1, 'ATK', 'C', 1, [N('dmg', 4), S(2, 'dmg', 12, E)], ['늦은 일격', 'Late Blow', '遅れた一撃', '迟来一击'], { up: { fx: [N('dmg', 5), S(2, 'dmg', 15, E)] } });
  C('C_ATK_08', 1, 'ATK', 'C', 1, [N('dmg', 5), S(1, 'dmg', 5, E)], ['메아리 베기', 'Echo Cut', '残響斬り', '回响斩']);
  C('C_ATK_09', 2, 'ATK', 'C', 1, [N('dmg', 15)], ['묵직한 추', 'Heavy Pendulum', '重い振り子', '沉重钟摆']);
  C('C_ATK_10', 2, 'ATK', 'C', 1, [S(3, 'dmg', 28)], ['예고된 낙하', 'Foretold Fall', '予告された落下', '预告坠落']);
  C('C_ATK_11', 1, 'ATK', 'C', 1, [N('dmg', 6), N('vuln', 1)], ['약점 찌르기', 'Weak Point', '弱点突き', '弱点刺']);
  C('C_ATK_12', 2, 'ATK', 'R', 1, [N('dmg', 5), N('recall', 1, { sel: 'atk' })], ['되돌린 칼날', 'Returning Blade', '戻る刃', '回旋之刃']);
  C('C_ATK_13', 1, 'ATK', 'C', 1, [N('dmg', 3, { tg: 'all' }), S(1, 'dmg', 3, { tg: 'all', tag: 'ECHO' })], ['모래 폭풍', 'Sandstorm', '砂嵐', '沙暴']);
  C('C_ATK_14', 0, 'ATK', 'C', 1, [S(1, 'dmg', 6)], ['시간차 공격', 'Delayed Strike', '時間差攻撃', '时间差攻击']);
  C('C_ATK_15', 1, 'ATK', 'C', 1, [N('dmg', 5), N('draw', 1)], ['나비 날갯짓', 'Wingbeat', '羽ばたき', '振翅']);
  C('C_ATK_16', 1, 'ATK', 'C', 2, [N('dmg', 3, { per: 'sched', pv: 3 })], ['회중시계 던지기', 'Watch Toss', '懐中時計投げ', '怀表投掷']);
  C('C_ATK_17', 1, 'ATK', 'C', 2, [N('dmg', 2, { n: 3 })], ['째깍째깍', 'Tick-Tock', 'チクタク', '嘀嗒嘀嗒']);
  C('C_ATK_18', 2, 'ATK', 'R', 2, [S(1, 'dmg', 5, E), S(2, 'dmg', 5, E), S(3, 'dmg', 5, E)], ['과거의 상처', 'Old Wounds', '過去の傷', '旧伤']);
  C('C_ATK_19', 2, 'ATK', 'R', 1, [N('dmg', 9), N('rift', 1)], ['균열 참격', 'Rift Cleave', '亀裂斬', '裂隙斩']);
  C('C_ATK_20', 2, 'ATK', 'C', 1, [N('dmg', 9), S(1, 'blk', 8)], ['무거운 초침', 'Weighted Hand', '重い秒針', '沉重秒针']);
  C('C_ATK_21', 2, 'ATK', 'C', 2, [N('dmg', 8, { tg: 'all' })], ['분침 회전', 'Minute Spin', '分針回転', '分针回旋']);
  C('C_ATK_22', 1, 'ATK', 'R', 1, [N('dmg', 6), S(1, 'nrg', 1)], ['시간 도둑', 'Time Thief', '時間泥棒', '时间窃贼']);
  C('C_ATK_23', 1, 'ATK', 'C', 1, [N('dmg', 6), N('weak', 1)], ['붉은 꼬리', 'Red Tail', '赤い尾', '红尾']);
  C('C_ATK_24', 2, 'ATK', 'R', 2, [N('dmg', 5, { tg: 'all' }), N('weak', 1, { tg: 'all' })], ['여우불', 'Foxfire', '狐火', '狐火']);
  C('C_ATK_25', 0, 'ATK', 'C', 2, [N('dmg', 7)], ['망설임 없이', 'No Hesitation', 'ためらわず', '毫不犹豫'], { fade: true });
  C('C_ATK_26', 1, 'ATK', 'R', 2, [N('dmg', 6), N('fire', 1, { sel: 'soon' })], ['앞당긴 미래', 'Pulled Future', '引き寄せた未来', '提前的未来']);
  C('C_ATK_27', 1, 'ATK', 'C', 2, [N('dmg', 5), N('amp', 1, { sel: 'new' })], ['증폭 베기', 'Amplified Cut', '増幅斬り', '增幅斩']);
  C('C_ATK_28', 2, 'ATK', 'R', 3, [N('dmg', 2, { per: 'echo', pv: 6 })], ['연쇄 반응', 'Chain Reaction', '連鎖反応', '连锁反应']);
  C('C_ATK_29', 2, 'ATK', 'C', 1, [N('dmg', 12), N('vuln', 2)], ['강타', 'Smash', '強打', '重击']);
  C('C_ATK_30', 1, 'ATK', 'C', 2, [S(1, 'dmg', 9, E)], ['낙엽', 'Falling Leaf', '落ち葉', '落叶']);
  C('C_ATK_31', 2, 'ATK', 'R', 2, [N('dmg', 8), S(2, 'dmg', 8, { anc: true })], ['기억의 칼', 'Memory Blade', '記憶の刃', '记忆之刃']);
  C('C_ATK_32', 3, 'ATK', 'X', 2, [S(2, 'dmg', 30, { anc: true })], ['고정된 운명', 'Fixed Fate', '定められた運命', '注定命运']);
  C('C_ATK_33', 2, 'ATK', 'R', 2, [S(3, 'dmg', 20, { tg: 'all' })], ['시간 폭탄', 'Time Bomb', '時限爆弾', '时间炸弹']);
  C('C_ATK_34', 3, 'ATK', 'X', 2, [N('dmg', 20), S(2, 'dmg', 20, E)], ['영원의 일격', 'Eternal Strike', '永遠の一撃', '永恒一击']);
  C('C_ATK_35', 1, 'ATK', 'C', 3, [N('dmg', 4), S(1, 'dmg', 4, E), S(2, 'dmg', 4, E)], ['이중 시간', 'Double Time', '二重時間', '双重时间']);
  C('C_ATK_36', 0, 'ATK', 'R', 2, [N('dmg', 3), N('draw', 1)], ['섬광', 'Flash', '閃光', '闪光']);
  C('C_ATK_37', 2, 'ATK', 'C', 3, [N('dmg', 7, { n: 2 })], ['파열', 'Rupture', '破裂', '破裂']);
  C('C_ATK_38', 1, 'ATK', 'R', 3, [N('dmg', 2, { per: 'played', pv: 3 })], ['역류', 'Backflow', '逆流', '逆流']);
  C('C_ATK_39', 2, 'ATK', 'X', 3, [N('dmg', 6), N('hasten', 1, { sel: 'all' })], ['무한 회랑', 'Endless Corridor', '無限回廊', '无限回廊']);
  C('C_ATK_40', 1, 'ATK', 'C', 1, [N('dmg', 6), N('hasten', 1, { sel: 'old' })], ['서두르는 손', 'Hasty Hand', '急ぐ手', '急促之手']);
  C('C_ATK_41', 1, 'ATK', 'C', 1, [N('dmg', 5), N('blk', 4)], ['사슬 시계', 'Chain Watch', '鎖時計', '链表']);
  C('C_ATK_42', 2, 'ATK', 'R', 3, [N('dmg', 8), N('str', 1)], ['파고들기', 'Dig In', '食い込み', '深入']);
  C('C_ATK_43', 2, 'ATK', 'X', 3, [N('dmg', 8, { tg: 'all' }), N('fire', 1, { sel: 'echo' })], ['마지막 종소리', 'Final Bell', '最後の鐘', '最后的钟声']);
  C('C_ATK_44', 2, 'ATK', 'R', 3, [N('dmg', 4, { tg: 'all' }), N('rift', 1, { tg: 'all' })], ['균열 확장', 'Rift Spread', '亀裂拡大', '裂隙扩张'], { fade: true });
  C('C_ATK_45', 0, 'ATK', 'C', 3, [N('dmg', 4), N('nrg', 1)], ['도둑맞은 1초', 'Stolen Second', '盗まれた一秒', '被偷走的一秒'], { fade: true });

  /* ---------- skills (40) ---------- */
  C('C_SKL_01', 1, 'SKL', 'B', 1, [N('blk', 5)], ['수비', 'Defend', '防御', '防御']);
  C('C_SKL_02', 1, 'SKL', 'C', 1, [N('blk', 8)], ['버티기', 'Brace', '踏ん張り', '支撑']);
  C('C_SKL_03', 1, 'SKL', 'C', 1, [N('blk', 6), S(1, 'blk', 6, E)], ['겹침', 'Overlap', '重なり', '重叠']);
  C('C_SKL_04', 1, 'SKL', 'C', 1, [N('blk', 5), N('draw', 1)], ['회피', 'Sidestep', '回避', '闪避']);
  C('C_SKL_05', 1, 'SKL', 'C', 2, [N('draw', 2)], ['숨 고르기', 'Catch Breath', '息を整える', '调息'], { up: { cost: 0 } });
  C('C_SKL_06', 1, 'SKL', 'C', 1, [S(1, 'blk', 12)], ['미리 쌓은 벽', 'Built Ahead', '先に積んだ壁', '预筑之墙']);
  C('C_SKL_07', 1, 'SKL', 'C', 1, [S(1, 'nrg', 2)], ['태엽 감기', 'Wind Up', 'ゼンマイ巻き', '上发条'], { up: { cost: 0 } });
  C('C_SKL_08', 0, 'SKL', 'C', 1, [N('nrg', 1), N('draw', 1), N('nosched', 1)], ['시간 벌기', 'Buy Time', '時間稼ぎ', '争取时间'], { up: { fx: [N('nrg', 1), N('draw', 2), N('nosched', 1)] } });
  C('C_SKL_09', 2, 'SKL', 'C', 2, [N('blk', 12), N('weak', 1, { tg: 'all' })], ['반사 거울', 'Reflecting Mirror', '反射鏡', '反射镜']);
  C('C_SKL_10', 2, 'SKL', 'C', 1, [N('blk', 13)], ['막아서기', 'Stand Firm', '立ちはだかる', '挺身阻挡']);
  C('C_SKL_11', 1, 'SKL', 'C', 1, [N('anchor', 1, { sel: 'new' })], ['고정', 'Anchor', '固定', '固定'], { up: { cost: 0 } });
  C('C_SKL_12', 1, 'SKL', 'R', 2, [N('blk', 4), N('recall', 1, { sel: 'any' })], ['되돌아보기', 'Look Back', '振り返り', '回顾']);
  C('C_SKL_13', 1, 'SKL', 'C', 2, [S(1, 'draw', 3)], ['예언', 'Prophecy', '予言', '预言'], { up: { cost: 0 } });
  C('C_SKL_14', 1, 'SKL', 'R', 1, [N('rift', 1)], ['균열 봉합', 'Rift Seal', '亀裂封じ', '封闭裂隙'], { fade: true, up: { cost: 0 } });
  C('C_SKL_15', 1, 'SKL', 'C', 2, [N('blk', 7), N('hasten', 1, { sel: 'old' })], ['그림자 걸음', 'Shadow Step', '影歩き', '影步']);
  C('C_SKL_16', 0, 'SKL', 'C', 1, [N('fold', 1)], ['접기', 'Fold', '畳む', '折叠'], { up: { fx: [N('fold', 2)] } });
  C('C_SKL_17', 1, 'SKL', 'C', 2, [N('blk', 2, { per: 'sched', pv: 3 })], ['쌓인 시간', 'Stored Time', '積もった時間', '积蓄的时间']);
  C('C_SKL_18', 1, 'SKL', 'C', 2, [S(1, 'blk', 6, E), S(2, 'blk', 6, E)], ['경계', 'Vigil', '警戒', '警戒']);
  C('C_SKL_19', 1, 'SKL', 'R', 2, [N('hasten', 1, { sel: 'all' })], ['모래시계 뒤집기', 'Flip the Hourglass', '砂時計を返す', '翻转沙漏'], { up: { cost: 0 } });
  C('C_SKL_20', 1, 'SKL', 'R', 2, [N('amp', 1, { sel: 'all' })], ['증폭기', 'Amplifier', '増幅器', '增幅器'], { up: { cost: 0 } });
  C('C_SKL_21', 2, 'SKL', 'R', 2, [N('copy', 2)], ['두 번의 오후', 'Two Afternoons', '二度目の午後', '两个午后'], { up: { cost: 1 } });
  C('C_SKL_22', 1, 'SKL', 'C', 1, [N('weak', 2)], ['안개', 'Fog', '霧', '雾']);
  C('C_SKL_23', 1, 'SKL', 'C', 2, [N('vuln', 3)], ['약점 간파', 'Expose', '弱点看破', '看穿弱点']);
  C('C_SKL_24', 1, 'SKL', 'R', 2, [N('heal', 6)], ['응급 처치', 'First Aid', '応急手当', '急救'], { fade: true });
  C('C_SKL_25', 2, 'SKL', 'C', 3, [S(1, 'blk', 12, { anc: true })], ['미래 방패', 'Future Shield', '未来の盾', '未来之盾']);
  C('C_SKL_26', 0, 'SKL', 'R', 3, [S(2, 'nrg', 2)], ['시간 저축', 'Time Savings', '時間貯金', '时间储蓄'], { up: { fx: [S(2, 'nrg', 3)] } });
  C('C_SKL_27', 1, 'SKL', 'C', 3, [N('draw', 2), N('blk', 3)], ['기억 정리', 'Sort Memories', '記憶整理', '整理记忆']);
  C('C_SKL_28', 1, 'SKL', 'R', 2, [N('blk', 4), N('echo', 1)], ['공명 유도', 'Induce Resonance', '共鳴誘導', '诱发共鸣']);
  C('C_SKL_29', 3, 'SKL', 'X', 3, [N('rift', 1, { tg: 'all' }), N('draw', 2)], ['시간 정지', 'Time Stop', '時間停止', '时间停止'], { fade: true, up: { cost: 2 } });
  C('C_SKL_30', 0, 'SKL', 'C', 3, [N('draw', 1), N('blk', 2)], ['순간 이동', 'Blink', '瞬間移動', '瞬移']);
  C('C_SKL_31', 1, 'SKL', 'R', 3, [N('nrg', 2)], ['각성', 'Awaken', '覚醒', '觉醒'], { fade: true, up: { cost: 0 } });
  C('C_SKL_32', 1, 'SKL', 'C', 2, [N('blk', 6), S(2, 'blk', 6)], ['대비', 'Prepare', '備え', '准备']);
  C('C_SKL_33', 2, 'SKL', 'R', 3, [N('blk', 8), S(1, 'blk', 8, E)], ['메아리 방벽', 'Echo Wall', '残響の壁', '回响壁垒']);
  C('C_SKL_34', 1, 'SKL', 'C', 1, [N('blk', 4), N('weak', 1)], ['시간의 틈', 'Gap in Time', '時の隙間', '时间缝隙']);
  C('C_SKL_35', 0, 'SKL', 'R', 3, [N('recall', 1, { sel: 'any' })], ['회상', 'Recollect', '回想', '回想'], { fade: true, up: { fx: [N('recall', 1, { sel: 'any' }), N('draw', 1)] } });
  C('C_SKL_36', 3, 'SKL', 'X', 2, [N('blk', 30)], ['철벽', 'Iron Hour', '鉄壁', '铁壁']);
  C('C_SKL_37', 1, 'SKL', 'R', 3, [N('cap', 1), N('draw', 1)], ['예약 확장', 'Extended Slot', '予約拡張', '预约扩展'], { up: { cost: 0 } });
  C('C_SKL_38', 2, 'SKL', 'X', 3, [N('anchor', 1, { sel: 'all' })], ['운명 고정', 'Seal Fate', '運命固定', '封印命运'], { up: { cost: 1 } });
  C('C_SKL_39', 1, 'SKL', 'C', 3, [N('heal', 3), N('blk', 4)], ['휴식 시간', 'Breather', '休憩時間', '休息时间']);
  C('C_SKL_40', 2, 'SKL', 'R', 3, [N('fire', 1, { sel: 'all' })], ['마지막 장막', 'Final Curtain', '最後の幕', '最后帷幕'], { fade: true, up: { cost: 1 } });

  /* ---------- powers (15): stay for the battle ---------- */
  C('C_PWR_01', 1, 'PWR', 'C', 1, [N('power', 3, { id: 'turnBlk' })], ['단단한 시간', 'Hardened Time', '固い時間', '坚固时间']);
  C('C_PWR_02', 1, 'PWR', 'R', 2, [N('power', 1, { id: 'tick' })], ['시계 태엽', 'Clockwork', '時計仕掛け', '钟表发条'], { up: { cost: 0 } });
  C('C_PWR_03', 1, 'PWR', 'C', 2, [N('str', 2)], ['기세', 'Momentum', '勢い', '势头']);
  C('C_PWR_04', 1, 'PWR', 'R', 2, [N('power', 1, { id: 'echoDraw' })], ['공명기', 'Resonator', '共鳴器', '共鸣器']);
  C('C_PWR_05', 2, 'PWR', 'R', 2, [N('power', 1, { id: 'drawTurn' })], ['예지', 'Foresight', '予知', '预知'], { up: { cost: 1 } });
  C('C_PWR_06', 2, 'PWR', 'X', 2, [N('power', 4, { id: 'wing' })], ['나비의 날개', 'Butterfly Wings', '蝶の羽', '蝴蝶之翼']);
  C('C_PWR_07', 1, 'PWR', 'C', 1, [N('power', 2, { id: 'blkSched' })], ['시간 방패', 'Time Ward', '時の守り', '时间守护']);
  C('C_PWR_08', 2, 'PWR', 'R', 2, [N('power', 3, { id: 'fireDmg' })], ['날 선 미래', 'Honed Future', '研がれた未来', '锋利的未来']);
  C('C_PWR_09', 2, 'PWR', 'X', 3, [N('power', 1, { id: 'retro' })], ['역행자', 'Regressor', '逆行者', '逆行者'], { up: { cost: 1 } });
  C('C_PWR_10', 1, 'PWR', 'R', 3, [N('power', 2, { id: 'capUp' })], ['넓은 시야', 'Wide View', '広い視野', '宽广视野']);
  C('C_PWR_11', 1, 'PWR', 'C', 3, [N('power', 3, { id: 'thorns' })], ['가시 시계', 'Thorned Clock', '棘の時計', '荆棘钟表']);
  C('C_PWR_12', 1, 'PWR', 'R', 3, [N('power', 1, { id: 'anchorFirst' })], ['닻 내리기', 'Drop Anchor', '錨を下ろす', '抛锚'], { up: { cost: 0 } });
  C('C_PWR_13', 2, 'PWR', 'X', 3, [N('power', 1, { id: 'echoAll' })], ['메아리 몸', 'Echo Body', '残響の体', '回响之躯'], { up: { cost: 1 } });
  C('C_PWR_14', 1, 'PWR', 'C', 2, [N('power', 1, { id: 'healTurn' })], ['끈기', 'Persistence', '粘り', '坚持']);
  C('C_PWR_15', 3, 'PWR', 'R', 3, [N('power', 1, { id: 'nrgTurn' })], ['시간 가속', 'Acceleration', '時間加速', '时间加速'], { up: { cost: 2 } });

  /* ---------- curses & statuses (12): never offered as rewards ---------- */
  C('C_CUR_01', -1, 'CUR', 'K', 1, [W('eot', 'selfDmg', 2)], ['시간 부채', 'Time Debt', '時間の負債', '时间债务'], { unplay: true });
  C('C_CUR_02', -1, 'CUR', 'K', 1, [], ['잔해', 'Debris', 'がれき', '残骸'], { unplay: true, eth: true });
  C('C_CUR_03', -1, 'CUR', 'K', 2, [W('draw', 'nrg', -1)], ['멈춘 초침', 'Stopped Hand', '止まった秒針', '停止的秒针'], { unplay: true });
  C('C_CUR_04', -1, 'CUR', 'K', 2, [], ['녹슨 기억', 'Rusted Memory', '錆びた記憶', '生锈的记忆'], { unplay: true });
  C('C_CUR_05', 1, 'CUR', 'K', 2, [], ['균열 파편', 'Rift Shard', '亀裂の欠片', '裂隙碎片'], { fade: true });
  C('C_CUR_06', -1, 'CUR', 'K', 3, [W('draw', 'discardRnd', 1)], ['망각', 'Oblivion', '忘却', '遗忘'], { unplay: true });
  C('C_CUR_07', -1, 'CUR', 'K', 3, [W('draw', 'selfDmg', 3)], ['되풀이', 'Repetition', '繰り返し', '重复'], { unplay: true });
  C('C_CUR_08', -1, 'CUR', 'K', 3, [W('eot', 'pweak', 1)], ['무거운 그림자', 'Heavy Shadow', '重い影', '沉重阴影'], { unplay: true });
  C('C_CUR_09', -1, 'CUR', 'K', 3, [W('eot', 'selfDmg', 3)], ['나비의 저주', 'Butterfly’s Curse', '蝶の呪い', '蝴蝶诅咒'], { unplay: true });
  C('C_CUR_10', -1, 'CUR', 'K', 2, [W('draw', 'cancelNew', 1)], ['금 간 시계', 'Cracked Clock', 'ひびの時計', '裂开的钟'], { unplay: true });
  C('C_CUR_11', -1, 'CUR', 'K', 3, [W('draw', 'nrg', -1)], ['공허', 'Void', '虚無', '虚无'], { unplay: true, eth: true });
  C('C_CUR_12', -1, 'CUR', 'K', 2, [W('eot', 'selfDmg', 1)], ['과거의 짐', 'Burden of the Past', '過去の重荷', '过去的重担'], { unplay: true });

  /* ---------- special (8): only from events ---------- */
  C('C_SPC_01', 3, 'SPC', 'S', 3, [N('revive', 15)], ['마지막 1초', 'The Last Second', '最後の一秒', '最后一秒'], { fade: true, up: { cost: 2 } });
  C('C_SPC_02', 0, 'SPC', 'S', 2, [S(1, 'dmg', 7, E), N('draw', 1)], ['나비 한 마리', 'A Single Butterfly', '一匹の蝶', '一只蝴蝶']);
  C('C_SPC_03', 0, 'SPC', 'S', 1, [N('draw', 2)], ['편지 조각', 'Letter Fragment', '手紙の欠片', '信件碎片'], { fade: true, up: { fx: [N('draw', 3)] } });
  C('C_SPC_04', 1, 'SPC', 'S', 2, [N('dmg', 10, { tg: 'all' })], ['시계탑 종', 'Clocktower Bell', '時計塔の鐘', '钟楼之钟'], { fade: true });
  C('C_SPC_05', 0, 'SPC', 'S', 3, [N('again', 1)], ['거울 조각', 'Mirror Shard', '鏡の欠片', '镜子碎片'], { fade: true, up: { fx: [N('again', 1), N('draw', 1)] } });
  C('C_SPC_06', 1, 'SPC', 'S', 2, [N('rewindC', 1), N('draw', 1)], ['두 번째 기회', 'Second Chance', '二度目のチャンス', '第二次机会'], { fade: true, up: { cost: 0 } });
  C('C_SPC_07', 0, 'SPC', 'S', 3, [N('rift', 1, { tg: 'all' })], ['균열의 열쇠', 'Rift Key', '亀裂の鍵', '裂隙之钥'], { fade: true, up: { fx: [N('rift', 1, { tg: 'all' }), N('draw', 1)] } });
  C('C_SPC_08', 1, 'SPC', 'S', 3, [N('nrg', 2), N('draw', 2)], ['크로노의 회중시계', 'Chrono’s Watch', 'クロノの懐中時計', '克罗诺的怀表'], { fade: true, up: { cost: 0 } });

  /* ---------- derived fields & upgrades ---------- */
  var BUMP = { dmg: 1, blk: 1, heal: 1 };
  function bumpVal(op, v, n) {
    if (BUMP[op]) return v + Math.max(n > 1 ? 1 : 2, Math.round(v * 0.3));
    return v;
  }
  function autoUp(c) {
    var changed = false;
    var fx = c.fx.map(function (e) {
      var o = {}; for (var k in e) o[k] = e[k];
      if (e.w !== 'now' && e.w !== 'sch') return o;
      if (BUMP[e.op] && !e.per) { o.v = bumpVal(e.op, e.v, e.n || 1); changed = true; }
      else if (e.per) { o.pv = e.pv + 1; changed = true; }
      else if (e.op === 'weak' || e.op === 'vuln' || e.op === 'str') { o.v = e.v + 1; changed = true; }
      else if (e.op === 'power' && (e.id === 'turnBlk' || e.id === 'blkSched' || e.id === 'fireDmg' || e.id === 'wing' || e.id === 'thorns' || e.id === 'capUp')) { o.v = e.v + (e.id === 'capUp' ? 1 : e.id === 'wing' ? 2 : 1); changed = true; }
      return o;
    });
    return changed ? { fx: fx } : { cost: Math.max(0, c.cost - 1) };
  }
  function tagsOf(fx) {
    var t = [];
    fx.forEach(function (e) {
      if (e.tag && t.indexOf(e.tag) < 0) t.push(e.tag);
      if (e.op === 'rift' && t.indexOf('RIFT') < 0) t.push('RIFT');
      if ((e.anc || e.op === 'anchor') && t.indexOf('ANCHOR') < 0) t.push('ANCHOR');
    });
    return t;
  }
  var BY_ID = {};
  LIST.forEach(function (c) {
    c.tags = tagsOf(c.fx);
    c.keywords = (c.fx.some(function (e) { return e.w === 'sch'; }) ? ['SCHEDULE'] : []).concat(c.tags);
    if (c.type !== 'CUR') {
      var u = c.up || autoUp(c);
      c.upg = { cost: u.cost != null ? u.cost : c.cost, fx: u.fx || c.fx, fade: c.fade };
    } else c.upg = null; // curses never upgrade
    BY_ID[c.id] = c;
  });

  /* the view of a card instance: base or upgraded */
  function view(id, up) {
    var c = BY_ID[id];
    if (!c) return null;
    if (up && c.upg) return { id: id, up: true, cost: c.upg.cost, fx: c.upg.fx, type: c.type, rar: c.rar, tags: tagsOf(c.upg.fx), fade: c.fade, unplay: c.unplay, eth: c.eth };
    return { id: id, up: false, cost: c.cost, fx: c.fx, type: c.type, rar: c.rar, tags: c.tags, fade: c.fade, unplay: c.unplay, eth: c.eth };
  }

  /* starting decks (spec A3.2): the basic deck, and two full-game decks made from the same 120 */
  var DECKS = {
    standard: ['C_ATK_02', 'C_ATK_02', 'C_ATK_02', 'C_ATK_02', 'C_ATK_02', 'C_SKL_01', 'C_SKL_01', 'C_SKL_01', 'C_SKL_01', 'C_ATK_03'],
    stopper: ['C_ATK_02', 'C_ATK_02', 'C_ATK_02', 'C_SKL_01', 'C_SKL_01', 'C_SKL_01', 'C_SKL_11', 'C_SKL_11', 'C_SKL_08', 'C_SKL_08'],
    regressor: ['C_ATK_02', 'C_ATK_02', 'C_ATK_02', 'C_ATK_02', 'C_SKL_01', 'C_SKL_01', 'C_ATK_12', 'C_SKL_08', 'C_ATK_03', 'C_ATK_03']
  };

  /* memory fragments open these, one every FRAG_PER (spec A2.8 "what you learn stays") */
  var UNLOCK_ORDER = ['C_ATK_30', 'C_SKL_28', 'C_ATK_18', 'C_PWR_04', 'C_SKL_21', 'C_ATK_31', 'C_PWR_12', 'C_ATK_38',
    'C_SKL_35', 'C_ATK_28', 'C_PWR_13', 'C_SKL_38', 'C_ATK_43', 'C_PWR_09', 'C_PWR_15', 'C_SKL_37'];
  var FRAG_PER = 3;

  root.CB_CARDS = { LIST: LIST, BY_ID: BY_ID, view: view, tagsOf: tagsOf, DECKS: DECKS, UNLOCK_ORDER: UNLOCK_ORDER, FRAG_PER: FRAG_PER };
})(typeof globalThis !== 'undefined' ? globalThis : this);
