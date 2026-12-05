# NEVERENDING QROOM : ASCENSION

> 10개의 방. 끝없는 가능성. 출구는 언제나 존재한다.
> *Ten rooms. Infinite ways. The exit always exists.*

인과관계 · 타임슬립 · 공간 워프를 다루는 방탈출 퍼즐입니다. 앞 방에서 한 선택이 뒤 방의 문을 바꿉니다.
시간 제한도 없고, 시간은 점수에 반영되지 않습니다. 실패하면 1번 방으로 돌아가고 **원인이 된 방**을 알려줍니다.

v1.4 초안을 바탕으로 처음부터 다시 만든 출시 빌드입니다.

## 플레이

**https://afocwon-star.github.io/game/** — 설치형 웹앱(PWA)이라 홈 화면에 추가하면 오프라인에서도 됩니다.
처음 하는 사람용 한 페이지 가이드: <https://afocwon-star.github.io/game/guide.html>

## 로컬 실행

```bash
python3 -m http.server 5173 --bind 127.0.0.1
```

브라우저에서 <http://localhost:5173> 을 엽니다. 설치는 필요 없습니다.
로컬에서는 오프라인 캐시가 꺼져 있습니다. 확인하려면 `?sw=1` 을 붙여 여세요.

## 빌드 · 테스트

```bash
python3 tools/build.py
```

- `dist/web/` — PWA. 어떤 정적 호스팅에 올려도 됩니다 (GitHub Pages, Netlify, Cloudflare Pages).
- `dist/qroom-single.html` — 파일 하나로 된 오프라인 버전. 모든 리소스가 들어 있습니다.

```bash
tools/test.sh
```

엔진 테스트는 macOS JavaScriptCore로 돌아가며 Node가 필요 없습니다.
CI에서는 `node tests/node-run.js` 로 돌립니다.
v1.4 `Proof_Core.js` 와 규칙이 하나도 빠짐없이 같은지, 모든 랩·등급·시드를 풀 수 있는지 약 165만 건으로 확인합니다.

## 구성

| 경로 | 역할 |
|---|---|
| `src/core/engine.js` | 결정론적 순수 엔진. 상태는 `(ctx, actions[])` 만으로 결정되고, 리플레이와 해시로 검증할 수 있습니다 |
| `src/i18n.js` | 한국어 · English · 日本語 · 中文 |
| `src/audio.js` | WebAudio로 실시간 합성한 효과음과 방마다 바뀌는 앰비언트. 샘플 파일이 없어 음원 권리 문제가 없습니다 |
| `src/store.js` | localStorage 저장, 이어하기, v1 데이터 이전 |
| `src/scenes.js` | 방별 SVG 3D 디오라마와 2D 회로도, 인과관계 지도 |
| `src/card.js` | 1080×1350 기록 카드 PNG |
| `src/app.js` | 화면, 진행, 등급 승급, 업적, 경로 도감, 공유 |
| `sw.js`, `manifest.webmanifest` | 설치형 PWA, 오프라인 |
| `tools/build.py` | 릴리스 빌드 |

## 게임 구조

- **랩**: 오리진 랩과 미러 시프트. 미러 시프트는 규칙이 반전되며, 오리진을 처음 탈출하면 열립니다.
- **방식**: 일반 도전(매번 새 시드)과 오늘의 도전(UTC 날짜 기준으로 모두 같은 문제).
- **등급**: 브론즈 → 실버 → 골드 → 다이아 → 퀀텀. 등급이 오를수록 힌트가 줄고, 단서는 기호만 남고, 필수 조건(위상 · 경로 · 과거 수정 + 워프)이 늘어납니다.
- **점수**: 탈출 60, 행동 효율 20, 힌트 미사용 20. 시간은 반영하지 않습니다.
- **도전 코드**: `QO2S1A2B` 같은 형식으로 같은 문제를 친구와 공유합니다.

## 접근성

- 키보드만으로 전부 플레이할 수 있습니다: 1–4 선택, Enter 확정, H 힌트, M 지도, Esc 메뉴, R 재도전, N 새 도전.
- 스크린리더용 라이브 영역이 있습니다.
- 큰 글씨, 고대비, 움직임 줄이기(OS 설정을 따름), 2D 회로도 보기, 진동 끄기를 지원합니다.
- 화면 너비 280px까지 레이아웃이 깨지지 않습니다.
