# AGENTS.md — Motion Notes 하네스 규칙

이 저장소는 **인터랙티브 레슨 뷰어**와 **레슨 JSON**으로 이루어져 있습니다.
Claude Code, Codex, Cursor, Gemini CLI 등 어떤 코딩 에이전트든 이 파일을 먼저 읽고 아래 규칙을 지킵니다.
레슨을 만드는 전체 절차는 [`skills/interactive-lesson/SKILL.md`](skills/interactive-lesson/SKILL.md)에 있습니다.

## 한 줄 정의

> 사용자가 준 주제·문서·코드/PR을, **패킷이 흐르고 수치가 변하는 6~10스텝 애니메이션 레슨 JSON**으로 바꾸고,
> 검증을 통과시켜 `data/catalog.json`에 등록한다.

## MUST

1. **한국어 기본.** 제목·본문·Key Idea·learn은 한국어로 쓴다. 코드 식별자·기술 용어(Outbox, at-least-once 등)는 원어를 유지한다.
2. **파일명 = 레슨 id.** `data/lessons/<kebab-case-id>.json`, 파일 안의 `"id"`와 카탈로그의 `"id"`가 모두 같아야 한다.
3. **스텝 6~10개.** 각 스텝은 `n`이 1부터 연속이어야 한다.
4. **1스텝 1변화.** 한 스텝에서는 하나의 개념 변화만 보여준다. 노드 상태·패킷·메트릭이 이전 스텝과 똑같으면 그 스텝은 존재 이유가 없다.
5. **패킷과 메트릭은 필수.** 모든 스텝에 최소 1개의 `packets`와, 이전 스텝과 값이 달라지는 메트릭이 있어야 한다.
6. **검증 통과 필수.** 작업을 끝내기 전에 반드시 실행한다:
   ```bash
   python3 scripts/validate.py
   ```
   exit code 0이 아니면 끝난 것이 아니다. (`--strict`는 경고까지 실패로 본다)
7. **카탈로그 등록.** 레슨 파일만 만들고 끝내지 않는다. `data/catalog.json`의 알맞은 단원 `lessons` 배열에 `id, title, subtitle, level, minutes, path`를 추가한다.
8. **스테이지 경계 준수.** 노드는 `x >= 0`, `y >= 0`, `x + w <= stage.width`, `y + h <= stage.height`. 기본 노드 크기는 `170 × 92`.
9. **커밋 메시지**: `lesson: <id> 추가` / `fix: <id> 스텝 3 메트릭 수정` 처럼 무엇을 바꿨는지 남긴다.

## MUST NOT

- 빌드 도구·프레임워크·`node_modules`·CDN을 도입하지 않는다. 뷰어는 **의존성 없는 정적 파일**이다.
- `viewer/app.js`의 렌더링 계약(`stage`, `steps`, `nodes`, `edges`, `packets`, `metrics` 필드 의미)을 바꾸지 않는다. 바꿔야 하면 `schema/lesson.schema.json`과 `scripts/validate.py`를 함께 고치고 기존 레슨 2개가 계속 통과하는지 확인한다.
- 레슨 JSON 안에 HTML/스크립트를 넣지 않는다. 뷰어는 모든 문자열을 이스케이프해서 그린다.
- 검증을 통과시키려고 `validate.py`를 느슨하게 만들지 않는다.
- 사용자가 명시하지 않은 레슨을 지우거나 카탈로그에서 빼지 않는다.

## 좌표 가이드 (1400 × 760 기준)

- 노드: `170 × 92`, 모서리 반경 15, 아이콘 26px
- 열 간격: 240px (x: 40 → 280 → 520 → 760 → 1000 → 1240)
- 행 간격: 180px (y: 100 → 280 → 460)
- 라벨은 8자 이하일 때 한 줄, 넘으면 뷰어가 자동으로 두 줄로 나눈다. `·`가 있으면 그 지점에서 나눈다.
- 엣지는 자동 라우팅(가로/세로 우세 판단)을 쓴다. 다이어그램을 가로지르는 엣지는 `curve: { c1: [x, y], c2: [x, y] }`로 제어점을 직접 준다.
- 노드는 서로 겹치지 않게. 검증기가 경고한다.

## 메트릭 규칙

- 2~4개. `max`는 "나쁜 쪽 끝"을 기준으로 잡는다 (예: 지연 max 6000ms).
- `betterWhen`을 정확히: 지연·유실·중복은 `lower`, 처리량·적중률은 `higher`.
- 값은 스토리와 일치해야 한다. 단순 구현에서 지연이 480ms인데 Outbox 도입 후 40ms가 되면 거짓말이다. 실제 트레이드오프를 숫자로 보여준다.
- 0으로 떨어뜨릴 수 없는 값(예: at-least-once의 중복)은 0이 아니라 "충분히 작은 값"으로.

## 스텝 서술 톤

- `narrative`는 2~4문장. **왜 이 장면이 존재하는지**, 무엇이 깨지는지, 무엇을 얻는지.
- `keyIdea`는 한 문장. 스텝을 다 잊어도 남아야 하는 문장.
- `learn`은 1~3개. "~하는 법", "~의 차이"처럼 확인 가능한 항목.
- 과장 금지. "완벽하게 해결"보다 "유실은 막았지만 중복이 남는다"가 이 저장소의 문체다.
- 실제 사건(장애, 배포, 타임아웃)을 장면으로 쓰면 훨씬 좋다.

## 작업 순서

```
1) 주제 분해     사용자 자료에서 "깨지는 지점 → 고치는 지점" 순서로 6~10장면 설계
2) JSON 작성     data/lessons/<id>.json
3) 검증          python3 scripts/validate.py
4) 등록          data/catalog.json
5) 확인          python3 -m http.server 8080 → 스텝을 끝까지 넘겨보고, 패킷이 실제로 움직이는지 확인
```

수정 요청을 받으면 **지적된 부분만** 고친다. 전체를 다시 쓰지 않는다.

## 참고 파일

- 스키마: [`schema/lesson.schema.json`](schema/lesson.schema.json)
- 예시: [`data/lessons/outbox-distributed-lock.json`](data/lessons/outbox-distributed-lock.json) (8스텝, 실전)
- 워크플로: [`skills/interactive-lesson/SKILL.md`](skills/interactive-lesson/SKILL.md)
