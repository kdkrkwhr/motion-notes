---
name: interactive-lesson
description: Motion Notes 레슨을 만든다. 사용자가 시스템·아키텍처·문서·코드/PR 같은 주제를 주면 6~10스텝의 애니메이션 다이어그램 레슨 JSON을 설계하고, 스키마에 맞춰 data/lessons/에 작성하고, python3 scripts/validate.py로 검증한 뒤 data/catalog.json에 등록하고 브라우저에서 렌더링까지 확인한다. "레슨 만들어줘", "이 PR 설명을 애니메이션으로", "다이어그램으로 가르쳐줘" 같은 요청에 사용한다.
---

# Interactive Lesson Skill

Motion Notes의 레슨 하나를 **설계 → 작성 → 검증 → 등록 → 확인**까지 끝내는 표준 절차.
결과물은 `data/lessons/<id>.json` 파일 하나와 `data/catalog.json`의 한 줄이다.

## 비식별화 먼저 (공개 저장소)

이 저장소는 Public이다. 레슨은 실무 경험을 옮겨 쓰지만 **누구의 시스템이었는지는 남기지 않는다.** JSON을 쓰기 전에 입력에서 다음을 먼저 지운다.

| 지울 것 | 바꿀 표현 |
| --- | --- |
| 기업·조직 이름 (전 직장·현 직장·고객사) | `대규모 플랫폼`, `도메인 서비스` |
| 사내 제품·프로젝트·내부 시스템명 | `도메인 솔루션`, `통합 리뷰 시스템`, `에이전트 허브` |
| 정확한 매출·계약·내부 SLA·조직별 사용자 수 | 비율과 순서만, 절대값은 생략 |
| 동료·고객 이름, 사내 주소 | 넣지 않는다 |

- 제목·부제·summary·narrative·keyIdea·learn·callout·`source.title`어디에도 예외 없다.
- 기술 스택 이름(Kafka, Redis, Qdrant, vLLM, LoRA 등)은 공개 용어이므로 그대로 쓴다.
- 스토리는 구체적으로, 주인은 지운다. "대규모 플랫폼의 리뷰 API"는 되고, 회사 이름은 안 된다.

## 0. 입력 이해

사용자가 준 것에서 **"무엇이 어떻게 깨지고, 무엇이 어떻게 고쳐지는가"** 를 먼저 뽑는다.

| 입력 | 뽑을 것 |
| --- | --- |
| 아키텍처 설명 / 회고 | 구성 요소, 실패 지점, 도입한 해결책의 순서 |
| 문서 / 블로그 | 독자가 오해하기 쉬운 지점, 수치로 드러나는 트레이드오프 |
| 코드 / PR | 요청이 지나가는 경로, 상태가 바뀌는 지점, 이전과 달라진 동작 |
| 사용자의 경험담 | 실제 장애 장면, 그때 무엇을 먼저 의심했는지 |

주제가 넓으면("MSA", "캐싱") **한 사건**으로 좁힌다. "MSA에서 결제가 두 번 되는 사건"이 레슨이 되고, "MSA 개론"은 레슨이 되지 않는다.

## 1. 6~10장면 시나리오 설계

스텝은 다음 곡선을 따른다. 이 곡선을 벗어나면 대개 지루해진다.

```
1  가장 단순한 구현 (잘 돌아가는 것처럼 보인다)
2  그 구현이 깨지는 장면 (장애·유실·지연·중복)
3  임시 회피 (빠르지만 다른 문제가 생긴다)
4  구조적 해결 1 (핵심 패턴 도입)
5  구조적 해결 2 (확장·분리)
6  남은 문제 (중복·순서·관찰성)
7  마무리 (격리·복구, 지표가 안정)
8  (선택) 다음에 볼 것
```

각 스텝마다 미리 표로 적는다. 이 표를 채우지 못하면 JSON을 쓰기 시작하지 않는다.

| n | 제목 | 노드 상태 변화 | 흐르는 패킷 | 메트릭 (지연/유실/중복/처리량) | Key Idea |
| --- | --- | --- | --- | --- | --- |
| 1 | … | api active, db ok | api→db INSERT | 480 / 0 / 0 / 140 | … |

체크: **인접한 두 스텝의 노드 상태가 완전히 같지 않은가?** 같으면 그 스텝은 합치거나 지운다.

## 2. JSON 작성

파일: `data/lessons/<kebab-case-id>.json` (파일명 = `id` = 카탈로그 id)

```json
{
  "id": "my-lesson",
  "title": "제목 (40자 이내)",
  "subtitle": "한 줄 부제",
  "summary": "2~3문장. 이 레슨에서 무엇이 움직이는지.",
  "level": "beginner | intermediate | advanced",
  "minutes": 12,
  "tags": ["kafka", "idempotency"],
  "stage": {
    "width": 1400,
    "height": 760,
    "nodes": [
      { "id": "api", "label": "주문 API", "sub": "Spring Boot", "icon": "server", "x": 260, "y": 320 },
      { "id": "db", "label": "DB", "sub": "PostgreSQL", "icon": "database", "x": 500, "y": 320 }
    ],
    "edges": [
      { "id": "e-api-db", "from": "api", "to": "db", "label": "INSERT", "kind": "data" }
    ]
  },
  "metrics": [
    { "id": "latency", "label": "지연", "unit": "ms", "format": "int", "max": 6000, "betterWhen": "lower" },
    { "id": "loss", "label": "유실률", "unit": "%", "format": "float1", "max": 15, "betterWhen": "lower" }
  ],
  "steps": [
    {
      "n": 1,
      "title": "저장하고 바로 호출한다",
      "subtitle": "가장 단순한 구현",
      "narrative": "2~4문장. 왜 이 장면이 존재하는지, 무엇이 문제인지.",
      "keyIdea": "한 문장. 다 잊어도 남아야 하는 것.",
      "learn": ["배울 내용 1", "배울 내용 2"],
      "nodes": { "api": "active", "db": "ok" },
      "edges": { "e-api-db": "active" },
      "packets": [
        { "edge": "e-api-db", "count": 1, "duration": 1200, "label": "INSERT", "color": "ok" }
      ],
      "metrics": { "latency": 480, "loss": 0 },
      "highlights": ["api"],
      "callouts": [{ "node": "db", "text": "커밋이 끝나야 응답", "tone": "accent" }],
      "dwell": 8000
    }
  ]
}
```

### 필드 규칙

**opening** (기술 도감 필수, 시스템 설계에는 기본적으로 생략): 기술 도입 전에 문제를 겪는 가상의 장면. `stage`에 의미가 읽히는 노드 2~4개와 경로를 놓고, `scene`에 상태 및 패킷 움직임을 지정한다(`n`·`metrics` 제외). `signal`은 장면의 결과를 무대 위에 한 줄로 나타낸다. `#레슨-id/0`에서 시작하며 기존 단계 번호와 용어 사전은 유지한다.

**nodes**
- `icon`: `phone, server, database, table, queue, chip, lock, bell, tray, refresh, cloud, user, shield, globe` 중 하나.
- `x, y`는 좌상단. 기본 크기 `170 × 92`(`w`, `h`로 조정 가능).
- 스테이지 밖으로 나가면 검증 실패.

**edges**
- `from`/`to`는 노드 id. `kind`: `sync`(실선), `async`, `data`, `error`(점선 강조).
- `label`은 12자 이내 권장.
- 다이어그램을 가로지르는 엣지는 `curve: { "c1": [x, y], "c2": [x, y] }`로 제어점을 직접 지정.

**steps**
- `nodes` / `edges`: **바뀐 것만 쓰지 말고 모든 노드의 상태를 매 스텝 명시**한다. (생략하면 이전 값 유지 — 의도가 흐려진다)
- 상태: `idle`(아직 등장 전, 흐림) · `active`(지금 주인공, 펄스) · `ok`(정상 동작) · `warn`(주의) · `error`(장애).
- `packets`: `edge` 필수. `direction`(`forward`/`reverse`), `count`(1~10), `duration`(ms, 한 바퀴), `stagger`, `label`, `color`(`accent/warn/error/ok/muted`).
  - 요청과 응답을 같이 보여주려면 같은 엣지에 `direction: "reverse"` 패킷을 하나 더 둔다.
  - 느린 구간은 `duration`을 크게, 빠른 구간은 작게. 이 속도 차이가 설명의 절반이다.
- `metrics`: 정의된 모든 메트릭에 값을 준다. **이전 스텝과 같으면 안 된다.** (0으로 떨어뜨리기 어려운 값은 작게 유지)
- `highlights`: 지금 봐야 할 노드 1~2개. 점선 링이 돈다.
- `callouts`: 최대 2개. 노드 위에 붙는 짧은 말풍선(20자 이내).
- `dwell`: 자동 재생 시 이 스텝에 머무는 시간(기본 7500ms). 설명이 길면 9000~10000.

### 메트릭 설계

- 2~4개. 많으면 산만해진다.
- `max`는 "나쁜 끝" 기준. `betterWhen`을 정확히.
- 숫자는 스토리와 모순되지 않아야 한다: 해결책을 도입하면 좋아지고, 대가(지연 증가, 복잡도)는 다른 지표로 드러난다.

## 3. 검증

```bash
python3 scripts/validate.py
```

- exit 0이 될 때까지 고친다. 오류 메시지가 파일·스텝·필드 위치를 알려준다.
- 경고(노드 겹침, 1스텝 1변화 위반, 권장 스텝 수 이탈)도 가능하면 없앤다.
- jsonschema가 설치돼 있으면 스키마 검증까지 자동 수행된다.

자주 나오는 오류:

| 메시지 | 고치는 법 |
| --- | --- |
| `스텝 번호가 연속적이지 않습니다` | `n`을 1..N으로 다시 매긴다 |
| `존재하지 않는 엣지 상태` | `edges` 키가 `stage.edges[].id`와 같은지 확인 |
| `노드가 스테이지 밖으로 나갑니다` | `x/y` 줄이거나 `stage.width/height` 늘리기 (권장: 노드 재배치) |
| `카탈로그 id와 파일명이 다릅니다` | 셋 중 하나를 맞춘다 |
| `정의되지 않은 메트릭` | `steps[].metrics` 키를 `metrics[].id`와 일치 |

## 4. 카탈로그 등록

`data/catalog.json`:

```json
{
  "id": "backend-architecture",
  "title": "백엔드 아키텍처",
  "lessons": [
    {
      "id": "my-lesson",
      "title": "제목",
      "subtitle": "한 줄 부제",
      "level": "intermediate",
      "minutes": 12,
      "path": "data/lessons/my-lesson.json"
    }
  ]
}
```

- 새 단원이 필요하면 `chapters`에 추가한다 (`id`, `title`, `description`).
- 등록 후 다시 `python3 scripts/validate.py` — 카탈로그 경로·id 일치를 검사한다.

## 5. 렌더링 확인

```bash
python3 -m http.server 8080
# http://localhost:8080
```

확인 목록:
- [ ] 왼쪽 목록에 새 레슨이 보이고 클릭하면 열린다
- [ ] 1스텝부터 마지막까지 `→`로 넘길 때 오류가 없다
- [ ] 각 스텝에서 패킷이 실제로 움직인다 (정지해 있으면 `edge` id 오타)
- [ ] 메트릭 숫자가 이전 스텝과 다르게 animates 된다
- [ ] 노드·엣지 라벨이 겹치거나 스테이지 밖으로 잘리지 않는다
- [ ] 모바일 폭(≤860px)에서 스테이지와 해설이 세로로 쌓인다
- [ ] `Space` 자동 재생이 마지막 스텝에서 멈추고 완료 표시가 된다

브라우저 자동화가 가능한 환경이면 스크린샷을 남기고 사용자에게 경로를 알려준다.

## 6. 오프라인 배포(요청 시)

```bash
python3 scripts/build_standalone.py data/lessons/my-lesson.json
# → dist/my-lesson.html (CSS/JS/데이터 인라인, 오프라인에서 열림)
```

## 완료 보고 형식

```text
레슨: <제목> (<id>)
스텝: 8개 · 메트릭: 지연/유실/중복/처리량
검증: python3 scripts/validate.py → 통과 (경고 0)
등록: data/catalog.json → 백엔드 아키텍처
확인: http://localhost:8080/#<id>/1 에서 스텝 전환·패킷 애니메이션 확인
파일: data/lessons/<id>.json
```

## 하지 말 것

- 기업명·사내 프로젝트명·내부 수치를 레슨에 넣는 것 (공개 저장소 — 위 "비식별화 먼저" 참고)
- 1스텝에 개념 두 개를 넣기 (설명이 길어지고 애니메이션이 산만해진다)
- 메트릭 값을 전부 0으로 만들어 "해결됨"만 보여주기 (트레이드오프가 사라진다)
- 검증을 우회하기 위해 스크립트를 수정하기
- 레슨 파일만 만들고 카탈로그를 잊기
