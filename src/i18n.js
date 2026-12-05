/* NEVERENDING QROOM — strings (ko / en / ja / zh-Hans).
 * Keys are shared across UI, share text and store copy. Native-speaker review is required before release
 * (see docs/LAUNCH_CHECKLIST.md). `{x}` placeholders are filled by QI18N.t(key, {x: ...}). */
(function (root) {
  'use strict';

  var S = {};

  S.ko = {
    lang_name: '한국어',
    tagline: '10개의 방. 끝없는 가능성. 출구는 언제나 존재한다.',
    subtitle: '시공간의 역설',
    hero_title: '문을 열고 탈출하세요',
    hero_body: '앞에서 한 선택이 뒤의 문을 바꿉니다. 시간 제한은 없습니다. 실패해도 배운 것은 남습니다.',
    start: '바로 시작', continue_run: '이어하기', continue_sub: '{lab} · {tier} · {room}번 방', new_run: '새로 시작',
    lab: '실험실', lab_origin: '오리진 랩', lab_origin_d: '모든 것이 시작된 10개의 방',
    lab_mirror: '미러 시프트', lab_mirror_d: '같은 방, 뒤집힌 규칙', lab_locked: '오리진 랩을 한 번 탈출하면 열립니다',
    mode: '도전 방식', mode_standard: '일반 도전', mode_standard_d: '매번 새로운 시드', mode_daily: '오늘의 도전', mode_daily_d: '모두가 같은 문제 · UTC 날짜 기준',
    tier: '난이도', tier_locked: '잠김', earned: '획득 등급',
    tiers: ['브론즈', '실버', '골드', '다이아', '퀀텀'],
    tier_sub: ['입문', '탐험', '연구', '전문가', '마스터'],
    tier_rules: ['쉬운 단서 · 힌트 3회', '쉬운 단서 · 힌트 1회', '압축 단서 · 지정 위상 · 힌트 없음', '압축 단서 · 지정 위상 · 지정 경로', '압축 단서 · 과거 수정과 워프 모두 필요'],
    tier_goal: ['탈출하면 승급', '힌트 없이 탈출하면 승급', '지정 위상으로 탈출하면 승급', '지정 경로로 탈출하면 승급', '과거 수정 + 워프로 탈출하면 마스터'],
    character: '캐릭터', records: '기록 · 순위', settings: '설정', howto: '플레이 방법', about: '정보', code_entry: '도전 코드', install: '앱으로 설치',
    note_science: '양자 원리는 게임을 위해 단순화했습니다. 시간 이동과 워프는 SF 설정입니다.',
    no_time: '시간은 점수와 순위에 반영되지 않습니다.',

    room: '방', present: '현재', past_edit: '과거 수정 중', hint: '힌트', hint_left: '힌트 {n}', hint_none: '힌트 없음',
    hint_used_up: '힌트를 모두 사용했습니다', map: '지도', menu: '메뉴', confirm: '선택 확정', pick_prompt: '장치를 누르거나 아래에서 골라 미리 보세요',
    preview: '미리보기', not_counted: '미리보기는 행동 수에 포함되지 않습니다', restart: '처음부터', home: '홈으로',
    quit_title: '실험을 중단할까요?', quit_body: '진행 상황은 저장되어 홈에서 이어할 수 있습니다.',
    restart_title: '같은 문제를 처음부터 다시 할까요?', restart_body: '시드는 그대로이며 도전 횟수가 1 늘어납니다.',
    need_phase: '지정 위상: {v}', need_route: '지정 경로: {v}', route_walk: '걸어서 이동', route_jump: '워프',
    vault_note: '기록 메모 · A = {a} · B = {b}', past_banner: '과거의 {room}번 방입니다. 바꾼 뒤 현재로 돌아갑니다.',
    actions_n: '행동 {n}', attempt_n: '도전 {n}', assisted: '하향 이동권 사용 중',

    pred_title: '먼저 예측해 보세요 (선택)', pred_body: '빛의 전력은 어느 문으로 모일까요?', pred_L: '왼쪽 L', pred_R: '오른쪽 R',
    pred_unstable: '불안정', pred_skip: '예측 건너뛰기', pred_saved: '예측 기록: {v}',

    ev_pair: '열쇠 쌍: {v}', ev_measureA: '첫 번째 열쇠 측정 · A = {v}', ev_measureB: '두 번째 열쇠 측정 · B = {v}',
    ev_slip: '시간 균열 → 과거의 {room}번 방', ev_repaired: '과거를 바꿨습니다 · 현재로 복귀', ev_unchanged: '과거는 그대로 · 현재로 복귀',
    ev_warp: '워프! 8번 방 원격 측정 · B = {v}', ev_warp_fail: '워프 실패 · 회로가 불안정합니다', ev_set: '{room}번 방 · {v}',

    map_title: '인과관계 지도', log_title: '실험 기록', log_empty: '아직 기록이 없습니다.', last_cause: '직전 실패 원인 · {room}번 방',
    map_legend: '선은 앞 방의 선택이 영향을 주는 방향입니다.',
    chk: ['열쇠', '관측', '전력', '장벽', '거울', '금고'],

    fail_title: '1번 방으로 돌아왔습니다', fail_sub: '문은 열렸지만 인과가 어긋났습니다.', fail_cause: '원인이 된 방',
    fail_category: '원인 범주', cat_keys: '열쇠 · 기억', cat_light: '빛 · 관측', cat_spacetime: '시공간',
    fail_review: '실험 기록과 인과관계 지도를 비교해 원인을 찾아보세요.',
    retry_same: '같은 문제 다시 도전', retry_note: '같은 시드 · 배운 것은 남습니다',
    downgrade: '하향 이동권 사용', downgrade_d: '무료 · 세션당 1회 · 한 등급 낮춰 1번 방부터 · 이번 세션은 승급·순위 제외',
    downgrade_title: '한 등급 낮춰 다시 시작할까요?', downgrade_body: '획득한 등급은 유지됩니다. 이번 도전 세션은 승급과 순위에 반영되지 않습니다.',

    win_title: '탈출 성공', win_sub: '모든 인과관계가 일치했습니다.', score: '실력 점수', score_escape: '탈출', score_eff: '행동 효율',
    score_hint: '무힌트', actions: '행동', min_actions: '최소 {n}', prediction: '예측', route: '경로',
    pred_ok: '적중', pred_bad: '빗나감', pred_none: '미참여',
    routes: { NS: '정석 경로', NT: '복구 경로', WS: '워프 경로', WT: '패러독스 경로' },
    routes_d: { NS: '걸어서, 과거 수정 없이', NT: '걸어서, 과거를 고쳐서', WS: '워프로, 과거 수정 없이', WT: '워프와 과거 수정을 모두' },
    promoted: '{tier} 등급 해제!', master: '퀀텀 마스터 달성!', not_promoted: '연습 기록 · 승급 조건 미충족',
    promo_blocked_down: '하향 이동권을 사용해 이번 세션은 승급되지 않습니다.',
    next_tier: '{tier} 도전', new_run: '새 도전', save_card: '기록 카드 저장', saved: '저장했습니다', save_fail: '이 화면에서는 저장할 수 없습니다. 도전 코드를 복사해 두세요.', share: '공유', copy_code: '도전 코드 복사',
    copied: '복사했습니다', copy_failed: '복사가 제한되었습니다. 아래 문구를 직접 복사하세요.', export_json: '실험 기록 JSON',
    verify: '독립 재생 검증', verify_ok: '규칙 재생 일치 · 상태 해시 {h}', verify_bad: '재생 불일치', local_note: '기기 기록 · 서버 인증 아님',
    new_route: '새 경로 발견!', lab_unlocked: '새 실험실 해제: {lab}', share_text: 'NEVERENDING QROOM · {lab} · {tier}\n{score}/100 · {route} · 행동 {actions}\n같은 문제에 도전: {code}',

    tab_rank: '순위', tab_ach: '업적', tab_codex: '경로 도감', tab_stats: '통계',
    metric: '평가 항목', m_score: '실력 점수', m_actions: '최소 행동', m_pred: '예측 성공', m_space: '시공간 활용',
    rank_note: '이 기기의 기록 · 같은 실험실·난이도·방식끼리 비교 · 시간 미반영', no_records: '아직 기록이 없습니다. 첫 탈출에 도전해 보세요!',
    st_escapes: '탈출', st_attempts: '도전', st_best: '최고 점수', st_routes: '발견한 경로', st_master: '마스터',
    codex_note: '실험실마다 4가지 탈출 경로가 있습니다.', codex_hidden: '???',

    ach: {
      first: ['첫 탈출', '처음으로 출구를 열었습니다'],
      nohint: ['스스로 찾은 길', '힌트 없이 탈출'],
      warp: ['공간 지배자', '워프로 탈출'],
      repair: ['시간 지배자', '과거를 고쳐 탈출'],
      perfect: ['완벽주의자', '최소 행동으로 탈출'],
      prophet: ['예언자', '5번 방 예측 적중 후 탈출'],
      comeback: ['극복자', '같은 문제에서 3번째 이상 도전에 탈출'],
      daily: ['오늘의 실험체', '오늘의 도전 탈출'],
      silver: ['실버 승급', '실버 등급 해제'],
      gold: ['골드 승급', '골드 등급 해제'],
      diamond: ['다이아 승급', '다이아 등급 해제'],
      quantum: ['퀀텀 승급', '퀀텀 등급 해제'],
      master: ['마스터', '퀀텀 등급 탈출'],
      mirror: ['거울 너머', '미러 시프트 탈출'],
      codex: ['탐험가', '한 실험실의 4가지 경로 모두 발견']
    },

    settings_title: '설정', language: '언어', text_size: '글자 크기', text_normal: '보통', text_large: '크게',
    motion: '움직임 줄이기', sound: '효과음', music: '배경음', volume: '음량', haptics: '진동', view: '공간 보기',
    view_3d: '입체 공간', view_2d: '평면 회로도', contrast: '고대비', reset: '모든 기록 지우기',
    reset_title: '모든 기록을 지울까요?', reset_body: '등급, 기록, 업적, 설정이 이 기기에서 삭제되며 되돌릴 수 없습니다.',
    on: '켜짐', off: '꺼짐', done: '완료',

    character_title: '함께할 캐릭터', character_note: '외형과 응원 메시지만 달라집니다. 규칙과 점수는 모두 같습니다.',
    nickname: '닉네임 (선택)', nickname_ph: '기록 카드에 표시됩니다', style: '플레이 스타일 (선택)', style_note: '자기 선택형 · 응원 메시지에만 쓰이며 점수에 영향이 없습니다.',
    styles: ['선택 안 함', '분석가', '발견가', '설계자', '탐험가'],
    style_lines: ['', '근거를 찾으면 길이 보입니다.', '의외의 연결이 지름길일지도 몰라요.', '기록을 쌓아 실수를 하나씩 지워 봐요.', '아무도 가지 않은 경로를 찾아봐요.'],

    howto_title: '플레이 방법', full_guide: '한 페이지 가이드 보기 (한국어)',
    howto_steps: [
      ['관찰', '방마다 장치를 눌러 보세요. 결과가 미리 보입니다. 미리보기는 행동으로 세지 않습니다.'],
      ['확정', '마음을 정했다면 선택 확정. 앞의 선택이 뒤의 방에 영향을 줍니다.'],
      ['기록', '측정한 숫자와 선택은 지도·기록에 남습니다. 9번 금고에서 필요합니다.'],
      ['재도전', '틀리면 1번 방으로. 같은 문제로 바로 다시 도전하고, 원인 방을 확인하세요.']
    ],
    past3_door: '5번 방에서 고른 문({door})은 바꿀 수 없습니다. 빛 방향을 이 문에 맞춰야 출구가 열립니다.', past3_mismatch: '이 빛 방향은 5번 방 문({door})과 어긋납니다. 확정하면 실패로 끝납니다.', update_ready: '새 버전이 준비됐습니다. 홈으로 나갔다가 다시 열면 적용됩니다.', steps_note: '방은 10개, 판단 단계는 12개입니다. 6T(시간 균열)와 7W(공간 워프)는 방 사이의 추가 단계라 화면에 "방 6T / 10"처럼 표시됩니다.',
    play_time: '걸린 시간', fails_n: '실패 {n}회', time_s: '{n}초', time_m: '{n}분', time_hm: '{h}시간 {m}분', time_title: '플레이 시간', master_in: '마스터까지 {v} · 실패 {n}회', full_clear: '완파 (두 랩 마스터)', time_note: '실제로 화면을 보고 있던 시간만 셉니다. 탭을 닫거나 다른 앱으로 가면 멈추고, 한 번에 5분 넘게 멈춰 있으면 5분까지만 셉니다. 이 기기에만 저장되며 점수와 순위에는 반영되지 않습니다.',
    keys_help: '키보드: 1–4 선택 · Enter 확정 · H 힌트 · M 지도 · Esc 메뉴 · 결과 화면에서 R 다시 도전 · N 새 도전', lab_mirror_rules: '미러 규칙 · 출구는 같은 두 숫자 · X 측정만 인정 · 0°는 R, 180°는 L · 거울은 같은 쪽', cause_past3: '3번 방의 빛 방향을 고친 뒤 5번 방 문과 어긋났습니다. 다음에는 빛 방향을 이미 고른 문에 맞추거나 현재를 유지하세요.',

    about_title: '정보', version: '버전 {v} · 규칙 {r}',
    privacy: '이 게임은 오프라인에서 동작하며 개인정보를 수집하거나 서버로 전송하지 않습니다. 기록과 설정은 이 기기의 브라우저 저장소에만 저장됩니다.',
    disclaimer: '양자역학에서 영감을 받은 게임입니다. 얽힘·간섭·터널링은 단순화되었고 시간 이동·워프·차원 전환은 SF 설정입니다. 캐릭터와 로고는 시안이며 상표 검토 전입니다.',
    credits: '기획 · 디자인 · 개발: NEVERENDING QROOM 팀',

    code_title: '도전 코드로 시작', code_body: '친구에게 받은 코드를 입력하면 같은 문제에 도전합니다.', code_ph: '예: QO2S1A2B', code_play: '도전 시작', code_invalid: '올바른 코드가 아닙니다.', code_locked: '아직 잠긴 실험실 또는 등급입니다. 연습으로 플레이되며 승급되지 않습니다.',

    yes: '예', cancel: '취소', close: '닫기', ok: '확인', skip: '건너뛰기', tap_start: '화면을 눌러 시작',
    comp: {
      start: '천천히 관찰해 봐요. 시간 제한은 없어요!', measure: '숫자가 나왔어요! 꼭 기억해 둬요.', slip: '과거로 간다…! 무엇을 바꿀까요?',
      repaired: '과거가 바뀌었어요. 현재도 달라졌을까요?', warp: '공간을 건너뛰었어요!', fail: '괜찮아요. 이제 원인을 알잖아요.',
      win: '해냈어요! 출구는 언제나 있었어요.', exit: '모든 조건을 확인합니다…'
    }
  };

  S.ko.rooms = {
    '1': { t: '쌍둥이 열쇠', c: '두 열쇠는 보이지 않는 끈으로 이어져 있습니다. 마지막 출구는 서로 다른 두 숫자를 요구합니다.', h: '반대 결과 쌍을 고르세요.' },
    '2': { t: '첫 번째 관측', c: '첫 번째 열쇠를 읽을 측정기를 고르세요. 출구는 Z 표시 측정만 인정합니다. 나온 숫자는 기록됩니다.', h: 'Z 측정기를 고르세요. 어떤 숫자가 나와도 괜찮습니다.' },
    '3': { t: '빛의 방향', c: '빛의 방향을 고르세요. 같은 방향(0°)은 왼쪽 L, 반대 방향(180°)은 오른쪽 R 문에 전력을 모읍니다.', h: '고른 방향을 기억하세요. 5번 방의 문과 맞춰야 합니다.' },
    '4': { t: '감시실', c: '감시 장치가 빛이 어느 길로 갔는지 기록하면 간섭 무늬가 사라지고 전력이 흩어집니다.', h: '감시 장치를 끄세요.' },
    '5': { t: '간섭의 문', c: '전력이 모이는 문을 고르세요. 0°는 L, 180°는 R. 감시 장치가 켜져 있으면 전력이 불안정합니다.', h: '3번 방의 빛 방향과 4번 방의 감시 장치를 떠올려 보세요.' },
    '6t': { t: '시간 균열', c: '과거를 단 한 번 고칠 수 있습니다. 3번 또는 4번 방으로 돌아가거나 현재를 유지하세요. 5번 방에서 고른 문은 바꿀 수 없으니, 3번 방의 빛 방향을 고친다면 그 문에 맞춰야 합니다.', h: '실수가 없었다면 현재 유지. 감시를 켰다면 4번 방으로. 5번 방 문이 빛 방향과 어긋났을 때만 3번 방에서 빛 방향을 그 문에 맞추세요.' },
    '6': { t: '터널링 장벽', c: '게임 속 통과 기준은 20%입니다. 얇은 벽은 35%, 두꺼운 벽은 3%가 통과합니다.', h: '얇은 벽이 기준을 넘습니다.' },
    '7': { t: '거울 회로', c: '전력선을 거울로 반대편에 이어야 합니다. L 전력은 R 거울, R 전력은 L 거울.', h: '5번 방에서 고른 문의 반대쪽 거울입니다.' },
    '7w': { t: '공간 워프', c: '전력·장벽·거울이 모두 맞으면 워프로 8번 방을 원격 측정하고 9번 방으로 건너뜁니다. 확실하지 않다면 걸어가세요.', h: '모든 장치가 맞다고 확신할 때만 워프하세요.' },
    '8': { t: '두 번째 열쇠', c: '두 번째 열쇠를 읽으세요. 첫 번째와 같은 Z 측정기를 써야 인증됩니다.', h: 'Z를 고르세요.' },
    '9': { t: '기억의 금고', c: '기록해 둔 A와 B를 순서대로 입력하세요.', h: '실험 기록의 A, B가 비밀번호입니다.' },
    '10': { t: '시공간 출구', c: '열쇠·관측·전력·장벽·거울·금고. 모든 조건을 한 번에 확인합니다.', h: '준비됐다면 문을 여세요.' }
  };
  S.ko.mirrorRooms = {
    '1': { c: '미러 시프트: 이번 출구는 같은 두 숫자를 요구합니다.', h: '같은 결과 쌍을 고르세요.' },
    '2': { c: '이 실험실의 출구는 X 표시 측정만 인정합니다. 나온 숫자는 기록됩니다.', h: 'X 측정기를 고르세요.' },
    '3': { c: '규칙이 뒤집혔습니다. 0°는 오른쪽 R, 180°는 왼쪽 L 문에 전력을 모읍니다.' },
    '5': { c: '전력이 모이는 문을 고르세요. 0°는 R, 180°는 L. 감시 장치가 켜져 있으면 불안정합니다.' },
    '7': { c: '거울 회로도 뒤집혔습니다. 같은 쪽으로 이으세요. L 전력은 L 거울, R 전력은 R 거울.', h: '5번 방에서 고른 문과 같은 쪽 거울입니다.' },
    '8': { c: '두 번째 열쇠를 읽으세요. 첫 번째와 같은 X 측정기를 써야 인증됩니다.', h: 'X를 고르세요.' }
  };
  S.ko.opts = {
    '1': { same: '같은 결과 쌍', opp: '반대 결과 쌍' }, '2': { Z: 'Z 측정기', X: 'X 측정기' }, '3': { '0': '같은 방향 0°', pi: '반대 방향 180°' },
    '4': { on: '감시 켜기', off: '감시 끄기' }, '5': { L: '왼쪽 문 L', R: '오른쪽 문 R' }, '6t': { stay: '현재 유지', past3: '3번 방 과거로', past4: '4번 방 과거로' },
    '6': { thin: '얇은 벽 35%', thick: '두꺼운 벽 3%' }, '7': { L: '거울 L', R: '거울 R' }, '7w': { walk: '8번 방으로 걷기', jump: '9번 방으로 워프' },
    '8': { Z: 'Z 측정기', X: 'X 측정기' }, '9': { '00': '0 0', '01': '0 1', '10': '1 0', '11': '1 1' }, '10': { exit: '문 열기' }
  };

  S.en = {
    lang_name: 'English',
    tagline: 'Ten rooms. Infinite ways. The exit always exists.',
    subtitle: 'A spacetime paradox',
    hero_title: 'Open the door. Escape.',
    hero_body: 'What you do early changes the doors ahead. No timer. Fail, and what you learned stays with you.',
    start: 'Play', continue_run: 'Continue', continue_sub: '{lab} · {tier} · Room {room}', new_run: 'New run',
    lab: 'Lab', lab_origin: 'Origin Lab', lab_origin_d: 'The ten rooms where it all began',
    lab_mirror: 'Mirror Shift', lab_mirror_d: 'Same rooms. Inverted rules.', lab_locked: 'Escape the Origin Lab once to unlock',
    mode: 'Mode', mode_standard: 'Classic', mode_standard_d: 'A fresh seed every run', mode_daily: 'Daily', mode_daily_d: 'Same puzzle for everyone · UTC date',
    tier: 'Difficulty', tier_locked: 'Locked', earned: 'Earned rank',
    tiers: ['Bronze', 'Silver', 'Gold', 'Diamond', 'Quantum'],
    tier_sub: ['Beginner', 'Explorer', 'Researcher', 'Expert', 'Master'],
    tier_rules: ['Plain clues · 3 hints', 'Plain clues · 1 hint', 'Terse clues · required phase · no hints', 'Terse clues · required phase & route', 'Terse clues · past repair and warp required'],
    tier_goal: ['Escape to rank up', 'Escape hint-free to rank up', 'Escape with the required phase', 'Escape by the required route', 'Repair the past and warp to master'],
    character: 'Character', records: 'Records', settings: 'Settings', howto: 'How to play', about: 'About', code_entry: 'Challenge code', install: 'Install app',
    note_science: 'Quantum ideas are simplified for play. Time travel and warping are science fiction.',
    no_time: 'Time never counts toward score or rank.',

    room: 'Room', present: 'Present', past_edit: 'Editing the past', hint: 'Hint', hint_left: 'Hint {n}', hint_none: 'No hints',
    hint_used_up: 'No hints left', map: 'Map', menu: 'Menu', confirm: 'Confirm', pick_prompt: 'Tap a device or pick below to preview',
    preview: 'Preview', not_counted: 'Previews never count as actions', restart: 'Restart', home: 'Home',
    quit_title: 'Pause this experiment?', quit_body: 'Your progress is saved. Continue from the home screen.',
    restart_title: 'Restart the same puzzle?', restart_body: 'Same seed. Attempt count goes up by one.',
    need_phase: 'Required phase: {v}', need_route: 'Required route: {v}', route_walk: 'Walk', route_jump: 'Warp',
    vault_note: 'Log note · A = {a} · B = {b}', past_banner: 'This is Room {room} in the past. Change it, then return.',
    actions_n: '{n} actions', attempt_n: 'Attempt {n}', assisted: 'Downgrade pass active',

    pred_title: 'Predict first (optional)', pred_body: 'Which door will the light power?', pred_L: 'Left L', pred_R: 'Right R',
    pred_unstable: 'Unstable', pred_skip: 'Skip prediction', pred_saved: 'Prediction: {v}',

    ev_pair: 'Key pair: {v}', ev_measureA: 'First key measured · A = {v}', ev_measureB: 'Second key measured · B = {v}',
    ev_slip: 'Time fracture → Room {room}, in the past', ev_repaired: 'The past changed · back to the present', ev_unchanged: 'Past left as it was · back to the present',
    ev_warp: 'Warp! Room 8 measured remotely · B = {v}', ev_warp_fail: 'Warp failed · the circuit is unstable', ev_set: 'Room {room} · {v}',

    map_title: 'Causal map', log_title: 'Experiment log', log_empty: 'Nothing logged yet.', last_cause: 'Last failure cause · Room {room}',
    map_legend: 'Lines show where an earlier choice has an effect.',
    chk: ['Keys', 'Observation', 'Power', 'Barrier', 'Mirror', 'Vault'],

    fail_title: 'Back to Room 1', fail_sub: 'The door opened, but cause and effect did not line up.', fail_cause: 'Cause room',
    fail_category: 'Cause category', cat_keys: 'Keys · memory', cat_light: 'Light · observation', cat_spacetime: 'Spacetime',
    fail_review: 'Compare your log with the causal map to find the cause.',
    retry_same: 'Retry the same puzzle', retry_note: 'Same seed · what you learned stays',
    downgrade: 'Use downgrade pass', downgrade_d: 'Free · once per session · one tier lower from Room 1 · no rank-up or ranking this session',
    downgrade_title: 'Restart one tier lower?', downgrade_body: 'Your earned rank stays. This session will not count for promotion or rankings.',

    win_title: 'Escaped', win_sub: 'Every causal condition lined up.', score: 'Skill score', score_escape: 'Escape', score_eff: 'Efficiency',
    score_hint: 'Hint-free', actions: 'Actions', min_actions: 'min {n}', prediction: 'Prediction', route: 'Route',
    pred_ok: 'Correct', pred_bad: 'Missed', pred_none: 'Skipped',
    routes: { NS: 'Classic route', NT: 'Repair route', WS: 'Warp route', WT: 'Paradox route' },
    routes_d: { NS: 'On foot, past untouched', NT: 'On foot, past repaired', WS: 'By warp, past untouched', WT: 'Warp and a repaired past' },
    promoted: '{tier} unlocked!', master: 'Quantum Master!', not_promoted: 'Practice run · promotion goal not met',
    promo_blocked_down: 'Downgrade pass used — no promotion this session.',
    next_tier: 'Try {tier}', new_run: 'New run', save_card: 'Save card', saved: 'Saved', save_fail: 'Saving isn’t available here. Copy the challenge code instead.', share: 'Share', copy_code: 'Copy challenge code',
    copied: 'Copied', copy_failed: 'Copying is blocked. Select the text below.', export_json: 'Run log JSON',
    verify: 'Independent replay', verify_ok: 'Rules replay matched · state hash {h}', verify_bad: 'Replay mismatch', local_note: 'Device record · not server-verified',
    new_route: 'New route discovered!', lab_unlocked: 'New lab unlocked: {lab}', share_text: 'NEVERENDING QROOM · {lab} · {tier}\n{score}/100 · {route} · {actions} actions\nSame puzzle: {code}',

    tab_rank: 'Ranking', tab_ach: 'Achievements', tab_codex: 'Route codex', tab_stats: 'Stats',
    metric: 'Category', m_score: 'Skill score', m_actions: 'Fewest actions', m_pred: 'Predictions', m_space: 'Spacetime',
    rank_note: 'Records on this device · same lab, tier and mode · time excluded', no_records: 'No records yet. Go for your first escape!',
    st_escapes: 'Escapes', st_attempts: 'Attempts', st_best: 'Best score', st_routes: 'Routes found', st_master: 'Master',
    codex_note: 'Each lab hides four ways out.', codex_hidden: '???',

    ach: {
      first: ['First escape', 'Opened the exit for the first time'], nohint: ['Found it myself', 'Escaped without hints'],
      warp: ['Space bender', 'Escaped by warp'], repair: ['Time keeper', 'Escaped after repairing the past'],
      perfect: ['Perfectionist', 'Escaped in the fewest actions'], prophet: ['Prophet', 'Escaped after a correct Room 5 prediction'],
      comeback: ['Overcomer', 'Escaped on the 3rd+ attempt of a puzzle'], daily: ['Subject of the day', 'Escaped the daily'],
      silver: ['Silver', 'Unlocked Silver'], gold: ['Gold', 'Unlocked Gold'], diamond: ['Diamond', 'Unlocked Diamond'], quantum: ['Quantum', 'Unlocked Quantum'],
      master: ['Master', 'Escaped at Quantum'], mirror: ['Through the looking glass', 'Escaped Mirror Shift'], codex: ['Explorer', 'Found all four routes in a lab']
    },

    settings_title: 'Settings', language: 'Language', text_size: 'Text size', text_normal: 'Normal', text_large: 'Large',
    motion: 'Reduce motion', sound: 'Sound effects', music: 'Music', volume: 'Volume', haptics: 'Vibration', view: 'Room view',
    view_3d: '3D room', view_2d: '2D schematic', contrast: 'High contrast', reset: 'Erase all data',
    reset_title: 'Erase everything?', reset_body: 'Ranks, records, achievements and settings will be deleted from this device. This cannot be undone.',
    on: 'On', off: 'Off', done: 'Done',

    character_title: 'Your companion', character_note: 'Only looks and encouragement change. Rules and scores are identical.',
    nickname: 'Nickname (optional)', nickname_ph: 'Shown on your record card', style: 'Play style (optional)', style_note: 'Self-chosen · only changes encouragement, never scores.',
    styles: ['None', 'Analyst', 'Discoverer', 'Architect', 'Explorer'],
    style_lines: ['', 'Find the reason and the path appears.', 'An odd connection may be the shortcut.', 'Build your log and erase mistakes one by one.', 'Look for the route nobody took.'],

    howto_title: 'How to play', full_guide: 'One-page guide (Korean)',
    howto_steps: [
      ['Observe', 'Tap the devices in each room. You will see a preview. Previews are free.'],
      ['Commit', 'Decided? Confirm. Earlier choices shape later rooms.'],
      ['Record', 'Measured digits and choices go to the map & log. The Room 9 vault needs them.'],
      ['Retry', 'Wrong? Back to Room 1. Retry the same puzzle instantly and check the cause room.']
    ],
    past3_door: 'The Room 5 door is fixed at {door}. Turn the light to match it, or the exit stays shut.', past3_mismatch: 'This light direction does not match the Room 5 door ({door}). Confirming it ends the run.', update_ready: 'A new version is ready. Go home and reopen the game to apply it.', steps_note: 'There are 10 rooms and 12 decision steps. 6T (Time fracture) and 7W (Space warp) are extra steps between rooms, shown as "Room 6T / 10".',
    play_time: 'Time taken', fails_n: '{n} fails', time_s: '{n}s', time_m: '{n} min', time_hm: '{h} h {m} min', time_title: 'Play time', master_in: 'Mastered in {v} · {n} fails', full_clear: 'Full clear (both labs mastered)', time_note: 'Only time with the game on screen counts. It pauses when you leave the tab or app, and any single idle stretch counts for at most 5 minutes. Stored on this device only; never part of score or rank.',
    keys_help: 'Keyboard: 1–4 pick · Enter confirm · H hint · M map · Esc menu · on the result screen R retry · N new run', lab_mirror_rules: 'Mirror rules · exit wants two equal digits · only X measurements count · 0° → R, 180° → L · mirror on the same side', cause_past3: 'After fixing the light in Room 3 it no longer matched the Room 5 door. Next time turn the light to match the door you chose, or stay in the present.',

    about_title: 'About', version: 'Version {v} · rules {r}',
    privacy: 'This game works offline. It collects no personal data and sends nothing to any server. Records and settings stay in this browser on this device.',
    disclaimer: 'Inspired by quantum mechanics. Entanglement, interference and tunnelling are simplified; time travel, warps and dimension shifts are science fiction. Characters and logo are drafts pending trademark review.',
    credits: 'Design & development: the NEVERENDING QROOM team',

    code_title: 'Play a challenge code', code_body: 'Enter a code from a friend to play the very same puzzle.', code_ph: 'e.g. QO2S1A2B', code_play: 'Start', code_invalid: 'That is not a valid code.', code_locked: 'That lab or tier is still locked. It will run as practice, without promotion.',

    yes: 'Yes', cancel: 'Cancel', close: 'Close', ok: 'OK', skip: 'Skip', tap_start: 'Tap to begin',
    comp: {
      start: 'Take your time and look around. There is no timer!', measure: 'A digit appeared! Remember it.', slip: 'Into the past…! What will you change?',
      repaired: 'The past changed. Did the present change too?', warp: 'We skipped through space!', fail: 'It is fine. Now we know the cause.',
      win: 'We did it! The exit was always there.', exit: 'Checking every condition…'
    }
  };
  S.en.rooms = {
    '1': { t: 'Twin keys', c: 'The two keys are tied by an invisible thread. The final exit needs two different digits.', h: 'Choose the opposite pair.' },
    '2': { t: 'First observation', c: 'Pick a meter to read the first key. The exit only accepts Z-marked measurements. The digit is logged.', h: 'Choose the Z meter. Either digit is fine.' },
    '3': { t: 'Direction of light', c: 'Set the light. Same direction (0°) powers the left door L; opposite (180°) powers the right door R.', h: 'Remember your choice. Room 5’s door must match it.' },
    '4': { t: 'Watch room', c: 'If the watcher records which path the light took, the interference fades and the power scatters.', h: 'Switch the watcher off.' },
    '5': { t: 'Interference gate', c: 'Pick the powered door. 0° → L, 180° → R. If the watcher is on, power is unstable.', h: 'Recall Room 3’s light and Room 4’s watcher.' },
    '6t': { t: 'Time fracture', c: 'You may fix the past exactly once: return to Room 3 or 4, or stay. The door you chose in Room 5 cannot change, so if you fix the light in Room 3 it must match that door.', h: 'No mistakes? Stay. Watcher left on? Go to Room 4. Only if the Room 5 door does not match the light, go to Room 3 and turn the light to match the door.' },
    '6': { t: 'Tunnelling barrier', c: 'The game’s pass threshold is 20%. A thin wall lets 35% through; a thick wall 3%.', h: 'The thin wall clears the threshold.' },
    '7': { t: 'Mirror circuit', c: 'Route the power line to the opposite side. L power needs mirror R; R power needs mirror L.', h: 'The mirror opposite to Room 5’s door.' },
    '7w': { t: 'Space warp', c: 'If power, barrier and mirror are all right, warp measures Room 8 remotely and lands in Room 9. Unsure? Walk.', h: 'Warp only when you are sure every device is right.' },
    '8': { t: 'Second key', c: 'Read the second key. It authenticates only with the same Z meter as the first.', h: 'Choose Z.' },
    '9': { t: 'Memory vault', c: 'Enter the logged A and B, in that order.', h: 'Your log’s A and B are the code.' },
    '10': { t: 'Spacetime exit', c: 'Keys, observation, power, barrier, mirror, vault — every condition is checked at once.', h: 'Ready? Open the door.' }
  };
  S.en.mirrorRooms = {
    '1': { c: 'Mirror Shift: this exit needs two identical digits.', h: 'Choose the matching pair.' },
    '2': { c: 'This lab’s exit only accepts X-marked measurements. The digit is logged.', h: 'Choose the X meter.' },
    '3': { c: 'The rules are inverted. 0° powers the right door R; 180° powers the left door L.' },
    '5': { c: 'Pick the powered door. 0° → R, 180° → L. If the watcher is on, power is unstable.' },
    '7': { c: 'The mirror circuit is inverted too: same side. L power needs mirror L; R power needs mirror R.', h: 'The mirror on the same side as Room 5’s door.' },
    '8': { c: 'Read the second key with the same X meter as the first.', h: 'Choose X.' }
  };
  S.en.opts = {
    '1': { same: 'Matching pair', opp: 'Opposite pair' }, '2': { Z: 'Z meter', X: 'X meter' }, '3': { '0': 'Same way 0°', pi: 'Opposite 180°' },
    '4': { on: 'Watcher on', off: 'Watcher off' }, '5': { L: 'Left door L', R: 'Right door R' }, '6t': { stay: 'Stay in present', past3: 'Back to Room 3', past4: 'Back to Room 4' },
    '6': { thin: 'Thin wall 35%', thick: 'Thick wall 3%' }, '7': { L: 'Mirror L', R: 'Mirror R' }, '7w': { walk: 'Walk to Room 8', jump: 'Warp to Room 9' },
    '8': { Z: 'Z meter', X: 'X meter' }, '9': { '00': '0 0', '01': '0 1', '10': '1 0', '11': '1 1' }, '10': { exit: 'Open the door' }
  };

  S.ja = {
    lang_name: '日本語',
    tagline: '10の部屋。無限の道。出口はいつもそこにある。',
    subtitle: '時空のパラドックス',
    hero_title: '扉を開けて脱出しよう',
    hero_body: '前の部屋での選択が、先の扉を変えます。制限時間はありません。失敗しても、学んだことは残ります。',
    start: 'すぐにプレイ', continue_run: '続きから', continue_sub: '{lab}・{tier}・部屋{room}', new_run: '最初から',
    lab: 'ラボ', lab_origin: 'オリジン・ラボ', lab_origin_d: 'すべてが始まった10の部屋',
    lab_mirror: 'ミラー・シフト', lab_mirror_d: '同じ部屋、反転したルール', lab_locked: 'オリジン・ラボを一度脱出すると解放',
    mode: 'モード', mode_standard: '通常', mode_standard_d: '毎回新しいシード', mode_daily: '今日の挑戦', mode_daily_d: '全員が同じ問題・UTC日付',
    tier: '難易度', tier_locked: 'ロック中', earned: '獲得ランク',
    tiers: ['ブロンズ', 'シルバー', 'ゴールド', 'ダイヤ', 'クオンタム'],
    tier_sub: ['入門', '探索', '研究', '上級', '達人'],
    tier_rules: ['やさしい手がかり・ヒント3回', 'やさしい手がかり・ヒント1回', '簡潔な手がかり・指定位相・ヒントなし', '簡潔な手がかり・指定位相と指定経路', '簡潔な手がかり・過去修正とワープが必須'],
    tier_goal: ['脱出で昇格', 'ヒントなしで脱出して昇格', '指定位相で脱出して昇格', '指定経路で脱出して昇格', '過去修正＋ワープで脱出して達人'],
    character: 'キャラクター', records: '記録', settings: '設定', howto: '遊び方', about: '情報', code_entry: '挑戦コード', install: 'アプリをインストール',
    note_science: '量子の原理はゲーム用に単純化しています。時間移動とワープはSF設定です。',
    no_time: '時間はスコアや順位に影響しません。',

    room: '部屋', present: '現在', past_edit: '過去を修正中', hint: 'ヒント', hint_left: 'ヒント {n}', hint_none: 'ヒントなし',
    hint_used_up: 'ヒントを使い切りました', map: 'マップ', menu: 'メニュー', confirm: '決定', pick_prompt: '装置をタップするか下から選んでプレビュー',
    preview: 'プレビュー', not_counted: 'プレビューは行動数に数えません', restart: '最初から', home: 'ホーム',
    quit_title: '実験を中断しますか？', quit_body: '進行状況は保存され、ホームから続けられます。',
    restart_title: '同じ問題を最初からやり直しますか？', restart_body: 'シードはそのまま、挑戦回数が1増えます。',
    need_phase: '指定位相：{v}', need_route: '指定経路：{v}', route_walk: '徒歩', route_jump: 'ワープ',
    vault_note: '記録メモ・A = {a}・B = {b}', past_banner: '過去の部屋{room}です。変えたら現在に戻ります。',
    actions_n: '行動 {n}', attempt_n: '挑戦 {n}', assisted: '降格パス使用中',

    pred_title: 'まず予測（任意）', pred_body: '光の電力はどちらの扉に集まる？', pred_L: '左 L', pred_R: '右 R',
    pred_unstable: '不安定', pred_skip: '予測しない', pred_saved: '予測：{v}',

    ev_pair: '鍵のペア：{v}', ev_measureA: '1つ目の鍵を測定・A = {v}', ev_measureB: '2つ目の鍵を測定・B = {v}',
    ev_slip: '時間の裂け目 → 過去の部屋{room}', ev_repaired: '過去が変わった・現在へ戻る', ev_unchanged: '過去はそのまま・現在へ戻る',
    ev_warp: 'ワープ！部屋8を遠隔測定・B = {v}', ev_warp_fail: 'ワープ失敗・回路が不安定', ev_set: '部屋{room}・{v}',

    map_title: '因果マップ', log_title: '実験記録', log_empty: 'まだ記録がありません。', last_cause: '直前の失敗原因・部屋{room}',
    map_legend: '線は前の部屋の選択が影響する方向です。',
    chk: ['鍵', '観測', '電力', '障壁', '鏡', '金庫'],

    fail_title: '部屋1に戻りました', fail_sub: '扉は開いたのに、因果がずれていました。', fail_cause: '原因の部屋',
    fail_category: '原因の分類', cat_keys: '鍵・記憶', cat_light: '光・観測', cat_spacetime: '時空',
    fail_review: '実験記録と因果マップを見比べて原因を探しましょう。',
    retry_same: '同じ問題に再挑戦', retry_note: '同じシード・学んだことは残ります',
    downgrade: '降格パスを使う', downgrade_d: '無料・セッションに1回・1段階下げて部屋1から・このセッションは昇格と順位の対象外',
    downgrade_title: '1段階下げてやり直しますか？', downgrade_body: '獲得ランクはそのままです。このセッションは昇格と順位に反映されません。',

    win_title: '脱出成功', win_sub: 'すべての因果条件が一致しました。', score: '実力スコア', score_escape: '脱出', score_eff: '行動効率',
    score_hint: 'ヒントなし', actions: '行動', min_actions: '最少 {n}', prediction: '予測', route: '経路',
    pred_ok: '的中', pred_bad: '外れ', pred_none: '未参加',
    routes: { NS: '正攻法ルート', NT: '修復ルート', WS: 'ワープルート', WT: 'パラドックスルート' },
    routes_d: { NS: '徒歩で、過去は変えずに', NT: '徒歩で、過去を直して', WS: 'ワープで、過去は変えずに', WT: 'ワープと過去修正の両方' },
    promoted: '{tier} 解放！', master: 'クオンタム・マスター達成！', not_promoted: '練習記録・昇格条件未達',
    promo_blocked_down: '降格パスを使ったため、このセッションは昇格しません。',
    next_tier: '{tier}に挑戦', new_run: '新しい挑戦', save_card: '記録カード保存', saved: '保存しました', save_fail: 'この画面では保存できません。挑戦コードをコピーしてください。', share: '共有', copy_code: '挑戦コードをコピー',
    copied: 'コピーしました', copy_failed: 'コピーが制限されています。下の文を直接コピーしてください。', export_json: '実験記録JSON',
    verify: '独立リプレイ検証', verify_ok: 'ルール再生一致・状態ハッシュ {h}', verify_bad: '再生不一致', local_note: '端末記録・サーバー認証ではありません',
    new_route: '新しい経路を発見！', lab_unlocked: '新しいラボ解放：{lab}', share_text: 'NEVERENDING QROOM・{lab}・{tier}\n{score}/100・{route}・行動 {actions}\n同じ問題に挑戦：{code}',

    tab_rank: '順位', tab_ach: '実績', tab_codex: '経路図鑑', tab_stats: '統計',
    metric: '評価項目', m_score: '実力スコア', m_actions: '最少行動', m_pred: '予測成功', m_space: '時空活用',
    rank_note: 'この端末の記録・同じラボ・難易度・モード同士で比較・時間は対象外', no_records: 'まだ記録がありません。最初の脱出に挑戦しよう！',
    st_escapes: '脱出', st_attempts: '挑戦', st_best: '最高スコア', st_routes: '発見した経路', st_master: 'マスター',
    codex_note: 'ラボごとに4つの脱出経路があります。', codex_hidden: '？？？',

    ach: {
      first: ['初脱出', '初めて出口を開いた'], nohint: ['自分で見つけた道', 'ヒントなしで脱出'],
      warp: ['空間の支配者', 'ワープで脱出'], repair: ['時間の支配者', '過去を直して脱出'],
      perfect: ['完璧主義者', '最少行動で脱出'], prophet: ['予言者', '部屋5の予測を的中させて脱出'],
      comeback: ['克服者', '同じ問題の3回目以降で脱出'], daily: ['今日の被験者', '今日の挑戦を脱出'],
      silver: ['シルバー昇格', 'シルバー解放'], gold: ['ゴールド昇格', 'ゴールド解放'], diamond: ['ダイヤ昇格', 'ダイヤ解放'], quantum: ['クオンタム昇格', 'クオンタム解放'],
      master: ['マスター', 'クオンタムで脱出'], mirror: ['鏡の向こう', 'ミラー・シフトを脱出'], codex: ['探検家', '1つのラボの4経路をすべて発見']
    },

    settings_title: '設定', language: '言語', text_size: '文字サイズ', text_normal: '標準', text_large: '大きく',
    motion: '動きを減らす', sound: '効果音', music: 'BGM', volume: '音量', haptics: '振動', view: '部屋の表示',
    view_3d: '立体', view_2d: '平面回路図', contrast: 'ハイコントラスト', reset: 'すべてのデータを消去',
    reset_title: 'すべて消去しますか？', reset_body: 'ランク・記録・実績・設定がこの端末から削除されます。元に戻せません。',
    on: 'オン', off: 'オフ', done: '完了',

    character_title: '一緒に挑む仲間', character_note: '見た目と応援メッセージだけが変わります。ルールとスコアは同じです。',
    nickname: 'ニックネーム（任意）', nickname_ph: '記録カードに表示されます', style: 'プレイスタイル（任意）', style_note: '自己選択・応援メッセージのみに使い、スコアには影響しません。',
    styles: ['選択しない', 'アナリスト', 'ディスカバラー', 'アーキテクト', 'エクスプローラー'],
    style_lines: ['', '根拠を見つければ道が見える。', '意外なつながりが近道かも。', '記録を重ねてミスを一つずつ消そう。', '誰も通らなかった経路を探そう。'],

    howto_title: '遊び方', full_guide: '1ページガイド（韓国語）',
    howto_steps: [
      ['観察', '部屋の装置をタップするとプレビューが見えます。プレビューは無料です。'],
      ['決定', '決めたら「決定」。前の選択が後の部屋に影響します。'],
      ['記録', '測定した数字と選択はマップと記録に残ります。部屋9の金庫で必要です。'],
      ['再挑戦', '間違えたら部屋1へ。同じ問題にすぐ再挑戦し、原因の部屋を確認しよう。']
    ],
    past3_door: '部屋5の扉は{door}で固定です。光の向きをこの扉に合わせないと出口は開きません。', past3_mismatch: 'この光の向きは部屋5の扉（{door}）と合いません。決定すると失敗になります。', update_ready: '新しいバージョンの準備ができました。ホームに戻って開き直すと適用されます。', steps_note: '部屋は10、判断ステップは12です。6Tと7Wは部屋の間の追加ステップで、「部屋 6T / 10」のように表示されます。',
    play_time: 'かかった時間', fails_n: '失敗 {n}回', time_s: '{n}秒', time_m: '{n}分', time_hm: '{h}時間{m}分', time_title: 'プレイ時間', master_in: 'マスターまで {v}・失敗 {n}回', full_clear: '完全クリア（2つのラボをマスター）', time_note: '画面を見ていた時間だけを数えます。タブやアプリを離れると止まり、5分以上操作がないときは5分までしか数えません。この端末にだけ保存され、スコアや順位には影響しません。',
    keys_help: 'キーボード：1–4 選択・Enter 決定・H ヒント・M マップ・Esc メニュー・結果画面で R 再挑戦・N 新しい挑戦', lab_mirror_rules: 'ミラー規則・出口は同じ数字2つ・X測定のみ有効・0°はR、180°はL・鏡は同じ側', cause_past3: '部屋3の光の向きを直したあと、部屋5の扉と合わなくなりました。次は光の向きを選んだ扉に合わせるか、現在のままにしてください。',

    about_title: '情報', version: 'バージョン {v}・ルール {r}',
    privacy: 'このゲームはオフラインで動作し、個人情報を収集・送信しません。記録と設定はこの端末のブラウザにのみ保存されます。',
    disclaimer: '量子力学に着想を得たゲームです。もつれ・干渉・トンネル効果は単純化しています。時間移動・ワープ・次元転換はSF設定です。キャラクターとロゴは商標確認前の案です。',
    credits: '企画・デザイン・開発：NEVERENDING QROOM チーム',

    code_title: '挑戦コードで開始', code_body: '友だちのコードを入力すると同じ問題に挑戦できます。', code_ph: '例：QO2S1A2B', code_play: '開始', code_invalid: '正しいコードではありません。', code_locked: 'まだロック中のラボまたは難易度です。練習として遊べますが昇格しません。',

    yes: 'はい', cancel: 'キャンセル', close: '閉じる', ok: 'OK', skip: 'スキップ', tap_start: 'タップしてスタート',
    comp: {
      start: 'ゆっくり観察しよう。制限時間はないよ！', measure: '数字が出た！覚えておこう。', slip: '過去へ…！何を変える？',
      repaired: '過去が変わった。現在も変わったかな？', warp: '空間を飛び越えた！', fail: '大丈夫。もう原因はわかるよ。',
      win: 'やった！出口はずっとそこにあったんだ。', exit: 'すべての条件を確認中…'
    }
  };
  S.ja.rooms = {
    '1': { t: '双子の鍵', c: '2つの鍵は見えない糸でつながっています。最後の出口は異なる2つの数字を求めます。', h: '反対の結果ペアを選ぼう。' },
    '2': { t: '最初の観測', c: '1つ目の鍵を読む測定器を選ぼう。出口はZ表示の測定だけを認めます。数字は記録されます。', h: 'Z測定器を選ぼう。どの数字が出ても大丈夫。' },
    '3': { t: '光の向き', c: '光の向きを選ぼう。同じ向き(0°)は左の扉L、反対向き(180°)は右の扉Rに電力を集めます。', h: '選んだ向きを覚えておこう。部屋5の扉と合わせます。' },
    '4': { t: '監視室', c: '監視装置が光の通り道を記録すると、干渉が消えて電力が散らばります。', h: '監視装置を切ろう。' },
    '5': { t: '干渉の扉', c: '電力が集まる扉を選ぼう。0°はL、180°はR。監視装置がオンなら電力は不安定です。', h: '部屋3の光の向きと部屋4の監視装置を思い出そう。' },
    '6t': { t: '時間の裂け目', c: '過去を一度だけ直せます。部屋3か4に戻るか、現在のままに。部屋5で選んだ扉は変えられないので、部屋3の光の向きを直すならその扉に合わせてください。', h: 'ミスがなければ現在のまま。監視をオンにしたなら部屋4へ。部屋5の扉が光の向きと合わないときだけ、部屋3で光をその扉に合わせます。' },
    '6': { t: 'トンネル障壁', c: 'ゲーム内の通過基準は20%。薄い壁は35%、厚い壁は3%が通り抜けます。', h: '薄い壁が基準を超えます。' },
    '7': { t: '鏡の回路', c: '電力線を鏡で反対側につなごう。L電力は鏡R、R電力は鏡L。', h: '部屋5で選んだ扉の反対側の鏡です。' },
    '7w': { t: '空間ワープ', c: '電力・障壁・鏡がすべて正しければ、ワープで部屋8を遠隔測定し部屋9へ。不安なら歩こう。', h: 'すべての装置が正しいと確信したときだけワープ。' },
    '8': { t: '2つ目の鍵', c: '2つ目の鍵を読もう。1つ目と同じZ測定器でないと認証されません。', h: 'Zを選ぼう。' },
    '9': { t: '記憶の金庫', c: '記録したAとBを順番に入力しよう。', h: '実験記録のA、Bが暗証番号です。' },
    '10': { t: '時空の出口', c: '鍵・観測・電力・障壁・鏡・金庫。すべての条件を一度に確認します。', h: '準備ができたら扉を開けよう。' }
  };
  S.ja.mirrorRooms = {
    '1': { c: 'ミラー・シフト：この出口は同じ2つの数字を求めます。', h: '同じ結果ペアを選ぼう。' },
    '2': { c: 'このラボの出口はX表示の測定だけを認めます。数字は記録されます。', h: 'X測定器を選ぼう。' },
    '3': { c: 'ルールが反転しました。0°は右の扉R、180°は左の扉Lに電力を集めます。' },
    '5': { c: '電力が集まる扉を選ぼう。0°はR、180°はL。監視装置がオンなら不安定です。' },
    '7': { c: '鏡の回路も反転。同じ側につなごう。L電力は鏡L、R電力は鏡R。', h: '部屋5で選んだ扉と同じ側の鏡です。' },
    '8': { c: '1つ目と同じX測定器で2つ目の鍵を読もう。', h: 'Xを選ぼう。' }
  };
  S.ja.opts = {
    '1': { same: '同じ結果ペア', opp: '反対の結果ペア' }, '2': { Z: 'Z測定器', X: 'X測定器' }, '3': { '0': '同じ向き 0°', pi: '反対向き 180°' },
    '4': { on: '監視オン', off: '監視オフ' }, '5': { L: '左の扉 L', R: '右の扉 R' }, '6t': { stay: '現在のまま', past3: '部屋3の過去へ', past4: '部屋4の過去へ' },
    '6': { thin: '薄い壁 35%', thick: '厚い壁 3%' }, '7': { L: '鏡 L', R: '鏡 R' }, '7w': { walk: '部屋8へ歩く', jump: '部屋9へワープ' },
    '8': { Z: 'Z測定器', X: 'X測定器' }, '9': { '00': '0 0', '01': '0 1', '10': '1 0', '11': '1 1' }, '10': { exit: '扉を開ける' }
  };

  S.zh = {
    lang_name: '简体中文',
    tagline: '十个房间。无限可能。出口始终存在。',
    subtitle: '时空悖论',
    hero_title: '打开门，逃出去',
    hero_body: '前面的选择会改变后面的门。没有时间限制。失败了，学到的东西也会留下。',
    start: '立即开始', continue_run: '继续', continue_sub: '{lab} · {tier} · 第{room}号房', new_run: '重新开始',
    lab: '实验室', lab_origin: '起源实验室', lab_origin_d: '一切开始的十个房间',
    lab_mirror: '镜像反转', lab_mirror_d: '同样的房间，颠倒的规则', lab_locked: '逃出起源实验室一次后解锁',
    mode: '挑战方式', mode_standard: '普通挑战', mode_standard_d: '每次都是新的种子', mode_daily: '每日挑战', mode_daily_d: '所有人同一题 · 以UTC日期为准',
    tier: '难度', tier_locked: '未解锁', earned: '已获段位',
    tiers: ['青铜', '白银', '黄金', '钻石', '量子'],
    tier_sub: ['入门', '探索', '研究', '专家', '大师'],
    tier_rules: ['简单线索 · 提示3次', '简单线索 · 提示1次', '精简线索 · 指定相位 · 无提示', '精简线索 · 指定相位与路线', '精简线索 · 必须修正过去并跃迁'],
    tier_goal: ['逃脱即晋级', '无提示逃脱即晋级', '以指定相位逃脱即晋级', '按指定路线逃脱即晋级', '修正过去并跃迁逃脱成为大师'],
    character: '角色', records: '记录', settings: '设置', howto: '玩法', about: '关于', code_entry: '挑战码', install: '安装应用',
    note_science: '量子原理为游戏而简化。时间旅行和跃迁属于科幻设定。',
    no_time: '时间不计入分数和排名。',

    room: '房间', present: '现在', past_edit: '正在修改过去', hint: '提示', hint_left: '提示 {n}', hint_none: '无提示',
    hint_used_up: '提示已用完', map: '地图', menu: '菜单', confirm: '确认选择', pick_prompt: '点击装置或在下方选择以预览',
    preview: '预览', not_counted: '预览不计入操作数', restart: '从头开始', home: '主页',
    quit_title: '暂停实验？', quit_body: '进度已保存，可在主页继续。',
    restart_title: '从头重玩同一题？', restart_body: '种子不变，挑战次数加1。',
    need_phase: '指定相位：{v}', need_route: '指定路线：{v}', route_walk: '步行', route_jump: '跃迁',
    vault_note: '记录便签 · A = {a} · B = {b}', past_banner: '这是过去的第{room}号房。修改后回到现在。',
    actions_n: '操作 {n}', attempt_n: '挑战 {n}', assisted: '已使用降级券',

    pred_title: '先预测一下（可选）', pred_body: '光的能量会汇聚到哪扇门？', pred_L: '左 L', pred_R: '右 R',
    pred_unstable: '不稳定', pred_skip: '跳过预测', pred_saved: '预测：{v}',

    ev_pair: '钥匙配对：{v}', ev_measureA: '测量第一把钥匙 · A = {v}', ev_measureB: '测量第二把钥匙 · B = {v}',
    ev_slip: '时间裂缝 → 过去的第{room}号房', ev_repaired: '过去改变了 · 回到现在', ev_unchanged: '过去保持不变 · 回到现在',
    ev_warp: '跃迁！远程测量第8号房 · B = {v}', ev_warp_fail: '跃迁失败 · 回路不稳定', ev_set: '第{room}号房 · {v}',

    map_title: '因果地图', log_title: '实验记录', log_empty: '还没有记录。', last_cause: '上次失败原因 · 第{room}号房',
    map_legend: '连线表示前面房间的选择会影响到哪里。',
    chk: ['钥匙', '观测', '能量', '屏障', '镜子', '保险库'],

    fail_title: '回到了第1号房', fail_sub: '门打开了，但因果没有对上。', fail_cause: '原因所在房间',
    fail_category: '原因类别', cat_keys: '钥匙 · 记忆', cat_light: '光 · 观测', cat_spacetime: '时空',
    fail_review: '对照实验记录和因果地图找找原因吧。',
    retry_same: '再次挑战同一题', retry_note: '同一种子 · 学到的都会保留',
    downgrade: '使用降级券', downgrade_d: '免费 · 每局一次 · 降一级从第1号房开始 · 本局不计晋级与排名',
    downgrade_title: '降一级重新开始？', downgrade_body: '已获得的段位会保留。本次挑战不计入晋级和排名。',

    win_title: '逃脱成功', win_sub: '所有因果条件都对上了。', score: '实力分', score_escape: '逃脱', score_eff: '操作效率',
    score_hint: '无提示', actions: '操作', min_actions: '最少 {n}', prediction: '预测', route: '路线',
    pred_ok: '命中', pred_bad: '未中', pred_none: '未参与',
    routes: { NS: '正统路线', NT: '修复路线', WS: '跃迁路线', WT: '悖论路线' },
    routes_d: { NS: '步行，不改过去', NT: '步行，修正过去', WS: '跃迁，不改过去', WT: '跃迁并修正过去' },
    promoted: '{tier} 已解锁！', master: '成为量子大师！', not_promoted: '练习记录 · 未满足晋级条件',
    promo_blocked_down: '使用了降级券，本局不晋级。',
    next_tier: '挑战{tier}', new_run: '新挑战', save_card: '保存记录卡', saved: '已保存', save_fail: '此处无法保存，请复制挑战码。', share: '分享', copy_code: '复制挑战码',
    copied: '已复制', copy_failed: '复制受限，请手动复制下方文字。', export_json: '实验记录 JSON',
    verify: '独立回放验证', verify_ok: '规则回放一致 · 状态哈希 {h}', verify_bad: '回放不一致', local_note: '本机记录 · 未经服务器认证',
    new_route: '发现新路线！', lab_unlocked: '解锁新实验室：{lab}', share_text: 'NEVERENDING QROOM · {lab} · {tier}\n{score}/100 · {route} · 操作 {actions}\n挑战同一题：{code}',

    tab_rank: '排名', tab_ach: '成就', tab_codex: '路线图鉴', tab_stats: '统计',
    metric: '评价项目', m_score: '实力分', m_actions: '最少操作', m_pred: '预测成功', m_space: '时空运用',
    rank_note: '本机记录 · 同一实验室、难度、方式比较 · 不计时间', no_records: '还没有记录。去完成第一次逃脱吧！',
    st_escapes: '逃脱', st_attempts: '挑战', st_best: '最高分', st_routes: '已发现路线', st_master: '大师',
    codex_note: '每个实验室都藏着4条逃脱路线。', codex_hidden: '？？？',

    ach: {
      first: ['首次逃脱', '第一次打开出口'], nohint: ['自己找到的路', '无提示逃脱'],
      warp: ['空间掌控者', '通过跃迁逃脱'], repair: ['时间掌控者', '修正过去后逃脱'],
      perfect: ['完美主义者', '以最少操作逃脱'], prophet: ['预言家', '第5号房预测命中后逃脱'],
      comeback: ['克服者', '同一题第3次及以上挑战时逃脱'], daily: ['今日实验体', '完成每日挑战'],
      silver: ['晋级白银', '解锁白银'], gold: ['晋级黄金', '解锁黄金'], diamond: ['晋级钻石', '解锁钻石'], quantum: ['晋级量子', '解锁量子'],
      master: ['大师', '在量子难度逃脱'], mirror: ['镜子的另一边', '逃出镜像反转'], codex: ['探险家', '发现一个实验室的全部4条路线']
    },

    settings_title: '设置', language: '语言', text_size: '字号', text_normal: '标准', text_large: '大',
    motion: '减少动态效果', sound: '音效', music: '背景音乐', volume: '音量', haptics: '振动', view: '房间显示',
    view_3d: '立体空间', view_2d: '平面电路图', contrast: '高对比度', reset: '清除所有数据',
    reset_title: '清除全部数据？', reset_body: '段位、记录、成就和设置将从本机删除，且无法恢复。',
    on: '开', off: '关', done: '完成',

    character_title: '同行伙伴', character_note: '只改变外观和鼓励语，规则和分数完全相同。',
    nickname: '昵称（可选）', nickname_ph: '显示在记录卡上', style: '游戏风格（可选）', style_note: '自主选择 · 仅用于鼓励语，不影响分数。',
    styles: ['不选择', '分析者', '发现者', '设计者', '探险者'],
    style_lines: ['', '找到依据，路就会出现。', '意外的联系也许就是捷径。', '积累记录，一点点消除失误。', '去找没人走过的路线。'],

    howto_title: '玩法', full_guide: '单页指南（韩语）',
    howto_steps: [
      ['观察', '点击房间里的装置即可预览结果。预览不算操作。'],
      ['确认', '想好了就确认。前面的选择会影响后面的房间。'],
      ['记录', '测得的数字和选择都会留在地图和记录里，第9号房的保险库需要它们。'],
      ['再挑战', '答错就回到第1号房。立即挑战同一题，并查看原因房间。']
    ],
    past3_door: '5号房间的门已固定为{door}。光的方向要与这扇门一致，出口才会打开。', past3_mismatch: '这个光的方向与5号房间的门（{door}）不一致。确认后本局将失败。', update_ready: '新版本已就绪。回到主页后重新打开即可应用。', steps_note: '共有10个房间、12个决策步骤。6T和7W是房间之间的额外步骤，显示为“房间 6T / 10”。',
    play_time: '用时', fails_n: '失败 {n} 次', time_s: '{n} 秒', time_m: '{n} 分钟', time_hm: '{h} 小时 {m} 分钟', time_title: '游戏时间', master_in: '精通用时 {v} · 失败 {n} 次', full_clear: '完全通关（两个实验室均精通）', time_note: '只计算游戏显示在屏幕上的时间。离开标签页或应用时暂停，单次闲置最多计 5 分钟。仅保存在本设备上，不计入分数和排名。',
    keys_help: '键盘：1–4 选择 · Enter 确认 · H 提示 · M 地图 · Esc 菜单 · 结果画面中 R 再次挑战 · N 新挑战', lab_mirror_rules: '镜像规则 · 出口需要两个相同数字 · 只认X测量 · 0°对应R，180°对应L · 镜子在同一侧', cause_past3: '修改第3号房的光的方向后，它与第5号房的门不再一致。下次请让光的方向对准已选的门，或保持现在。',

    about_title: '关于', version: '版本 {v} · 规则 {r}',
    privacy: '本游戏可离线运行，不收集也不向任何服务器发送个人信息。记录和设置只保存在本机浏览器中。',
    disclaimer: '受量子力学启发的游戏。纠缠、干涉、隧穿均为简化表现；时间旅行、跃迁与维度转换属于科幻设定。角色与标志为尚未完成商标审查的方案。',
    credits: '策划 · 设计 · 开发：NEVERENDING QROOM 团队',

    code_title: '用挑战码开始', code_body: '输入朋友给的挑战码，挑战同一道题。', code_ph: '例：QO2S1A2B', code_play: '开始挑战', code_invalid: '挑战码无效。', code_locked: '该实验室或难度尚未解锁，将以练习方式进行，不会晋级。',

    yes: '是', cancel: '取消', close: '关闭', ok: '确定', skip: '跳过', tap_start: '点击开始',
    comp: {
      start: '慢慢观察吧，没有时间限制！', measure: '出现数字了！记住它。', slip: '回到过去…！要改变什么？',
      repaired: '过去改变了。现在也变了吗？', warp: '我们穿越了空间！', fail: '没关系，现在我们知道原因了。',
      win: '成功了！出口一直都在。', exit: '正在检查所有条件…'
    }
  };
  S.zh.rooms = {
    '1': { t: '双子钥匙', c: '两把钥匙由看不见的线相连。最后的出口需要两个不同的数字。', h: '选择相反的结果配对。' },
    '2': { t: '第一次观测', c: '选择读取第一把钥匙的测量器。出口只认可标有Z的测量。数字会被记录。', h: '选择Z测量器。出现哪个数字都可以。' },
    '3': { t: '光的方向', c: '选择光的方向。同向(0°)把能量汇聚到左门L，反向(180°)汇聚到右门R。', h: '记住你的选择，第5号房的门要与之对应。' },
    '4': { t: '监视室', c: '如果监视装置记录了光走哪条路，干涉就会消失，能量随之分散。', h: '关闭监视装置。' },
    '5': { t: '干涉之门', c: '选择能量汇聚的门。0°对应L，180°对应R。监视装置开着时能量不稳定。', h: '回想第3号房的光和第4号房的监视装置。' },
    '6t': { t: '时间裂缝', c: '你只能修改一次过去：回到第3或第4号房，或保持现在。第5号房选的门无法更改，所以如果修改第3号房的光的方向，必须与那扇门一致。', h: '没有失误就保持现在。开着监视装置就去第4号房。只有当第5号房的门与光的方向不一致时，才去第3号房把光的方向对准那扇门。' },
    '6': { t: '隧穿屏障', c: '游戏中的通过标准是20%。薄墙通过35%，厚墙只有3%。', h: '薄墙超过了标准。' },
    '7': { t: '镜子回路', c: '用镜子把能量线接到另一侧。L能量对应镜子R，R能量对应镜子L。', h: '与第5号房所选门相反一侧的镜子。' },
    '7w': { t: '空间跃迁', c: '如果能量、屏障和镜子都正确，跃迁会远程测量第8号房并直达第9号房。不确定就步行。', h: '只有确信所有装置都正确时才跃迁。' },
    '8': { t: '第二把钥匙', c: '读取第二把钥匙。必须使用与第一次相同的Z测量器才能认证。', h: '选择Z。' },
    '9': { t: '记忆保险库', c: '按顺序输入记录下的A和B。', h: '实验记录里的A、B就是密码。' },
    '10': { t: '时空出口', c: '钥匙、观测、能量、屏障、镜子、保险库——所有条件一次性检查。', h: '准备好了就开门吧。' }
  };
  S.zh.mirrorRooms = {
    '1': { c: '镜像反转：这个出口需要两个相同的数字。', h: '选择相同的结果配对。' },
    '2': { c: '本实验室的出口只认可标有X的测量。数字会被记录。', h: '选择X测量器。' },
    '3': { c: '规则颠倒了。0°把能量汇聚到右门R，180°汇聚到左门L。' },
    '5': { c: '选择能量汇聚的门。0°对应R，180°对应L。监视装置开着时不稳定。' },
    '7': { c: '镜子回路也颠倒了：接到同一侧。L能量对应镜子L，R能量对应镜子R。', h: '与第5号房所选门同一侧的镜子。' },
    '8': { c: '用与第一次相同的X测量器读取第二把钥匙。', h: '选择X。' }
  };
  S.zh.opts = {
    '1': { same: '相同结果配对', opp: '相反结果配对' }, '2': { Z: 'Z测量器', X: 'X测量器' }, '3': { '0': '同向 0°', pi: '反向 180°' },
    '4': { on: '开启监视', off: '关闭监视' }, '5': { L: '左门 L', R: '右门 R' }, '6t': { stay: '保持现在', past3: '回到第3号房', past4: '回到第4号房' },
    '6': { thin: '薄墙 35%', thick: '厚墙 3%' }, '7': { L: '镜子 L', R: '镜子 R' }, '7w': { walk: '步行到第8号房', jump: '跃迁到第9号房' },
    '8': { Z: 'Z测量器', X: 'X测量器' }, '9': { '00': '0 0', '01': '0 1', '10': '1 0', '11': '1 1' }, '10': { exit: '开门' }
  };

  /* Terse clues for GOLD and above (symbols, language-neutral). */
  var TERSE = {
    origin: { '1': 'A ≠ B', '2': 'Z', '3': '0° → L · 180° → R', '4': 'ON ✕ 〰 · OFF ✓ 〰', '5': '3 + 4 → L | R', '6t': '↺ ×1', '6': '≥ 20%', '7': 'L → R · R → L', '7w': '5 + 6 + 7 ✓ → 9', '8': 'Z = Z', '9': 'A → B', '10': '✓ × 6' },
    mirror: { '1': 'A = B', '2': 'X', '3': '0° → R · 180° → L', '4': 'ON ✕ 〰 · OFF ✓ 〰', '5': '3 + 4 → L | R', '6t': '↺ ×1', '6': '≥ 20%', '7': 'L → L · R → R', '7w': '5 + 6 + 7 ✓ → 9', '8': 'X = X', '9': 'A → B', '10': '✓ × 6' }
  };

  var LANGS = ['ko', 'en', 'ja', 'zh'];
  var current = 'ko';

  function get(obj, path) {
    var parts = path.split('.'), o = obj;
    for (var i = 0; i < parts.length; i++) { if (o == null) return undefined; o = o[parts[i]]; }
    return o;
  }
  function fill(str, vars) {
    if (typeof str !== 'string' || !vars) return str;
    return str.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
  }
  function t(key, vars) {
    var v = get(S[current], key);
    if (v === undefined) v = get(S.en, key);
    if (v === undefined) v = get(S.ko, key);
    if (v === undefined) return key;
    return fill(v, vars);
  }
  function room(step, field, labId) {
    if (labId === 'mirror') {
      var m = S[current].mirrorRooms[step];
      if (m && m[field]) return m[field];
    }
    var r = S[current].rooms[step];
    return r ? r[field] : '';
  }
  function opt(step, value) {
    var o = S[current].opts[step];
    return (o && o[value]) || value;
  }
  function terse(step, labId) { return (TERSE[labId] || TERSE.origin)[step] || ''; }
  function detect() {
    var nav = (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || [];
    for (var i = 0; i < nav.length; i++) {
      var l = String(nav[i] || '').toLowerCase();
      if (l.indexOf('ko') === 0) return 'ko';
      if (l.indexOf('ja') === 0) return 'ja';
      if (l.indexOf('zh') === 0) return 'zh';
      if (l.indexOf('en') === 0) return 'en';
    }
    return 'en';
  }

  root.QI18N = {
    LANGS: LANGS, strings: S, t: t, room: room, opt: opt, terse: terse, detect: detect,
    set: function (l) { current = S[l] ? l : 'en'; return current; },
    get lang() { return current; },
    htmlLang: function () { return current === 'zh' ? 'zh-Hans' : current; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
