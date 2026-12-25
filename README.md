# Motion Notes

**움직이는 다이어그램으로 시스템을 배우는 인터랙티브 레슨 스튜디오.**

글과 스크린샷으로는 이해되지 않는 것들이 있습니다. 메시지가 어디서 사라지는지, 지연이 어느 구간에서 늘어나는지, 중복이 왜 생기는지. Motion Notes는 그런 주제를 **한 장면에 하나의 변화**씩 보여주는 애니메이션 다이어그램으로 바꿉니다. 패킷이 엣지를 따라 흐르고, 노드의 상태가 바뀌고, 지연·유실·중복 같은 수치가 스텝마다 실제로 움직입니다.

Designed to Scale 스타일의 3단 레이아웃(레슨 목록 · 애니메이션 스테이지 · 해설)을 쓰며, 레슨은 **JSON 파일 하나**입니다. AI 코딩 에이전트(Claude Code, Codex, Cursor)에게 주제를 주면 이 저장소의 규칙에 맞는 레슨을 만들어 검증까지 통과시키도록 하네스가 갖춰져 있습니다.

[![Motion Notes 라이트 테마 뷰어 화면](docs/preview-light.png)](https://kdkrkwhr.github.io/motion-notes/)

[같은 뷰어의 다크 테마 화면](docs/preview-dark.png)

- **뷰어**: https://kdkrkwhr.github.io/motion-notes/
- **레슨 스키마**: [`schema/lesson.schema.json`](schema/lesson.schema.json)
- **AI 워크플로**: [`skills/interactive-lesson/SKILL.md`](skills/interactive-lesson/SKILL.md)

---

## 레슨 한 편이 화면에서 움직이기까지

```mermaid
flowchart TD
    catalog["카탈로그<br/>data/catalog.json"] -->|선택한 레슨 경로| viewer["브라우저 뷰어<br/>viewer/app.js"]
    lesson["레슨 JSON<br/>노드·연결·단계별 변화"] --> viewer
    glossary["용어 사전<br/>레슨과 스텝별 연결"] --> viewer
    viewer --> full["전체 구조<br/>행선지와 연결을 한눈에"]
    viewer --> step["단계별 구조<br/>패킷·상태·지표 재생"]
    lesson --> export["build_standalone.py"]
    export --> offline["오프라인 단일 HTML"]
```

## 빠르게 열어보기

```bash
git clone https://github.com/kdkrkwhr/motion-notes.git
cd motion-notes
python3 -m http.server 8080
# http://localhost:8080
```

레슨 JSON은 `fetch`로 읽기 때문에 `file://`로 열면 동작하지 않습니다. 위처럼 정적 서버로 열거나,
배포된 Pages 주소를 쓰세요. (오프라인 단일 HTML은 아래 `build_standalone.py` 참고)

2026-12-26 기준 레슨 69개, 데일리 리포트 44회차, 용어 708개가 들어 있습니다.

## 레슨 목록

왼쪽 **시스템 설계**는 요청 흐름, 설계 판단, 운영 사례를 다룹니다. **기술 도감**은 특정 기술이나 패턴의 동작과 사용법을 다룹니다. 같은 주제라도 서비스 설계 사례와 기술 자체를 설명하는 레슨은 구분합니다. 기존 레슨 링크는 그대로 사용할 수 있습니다.

### 시스템 설계

| 단원 | 레슨 | 스텝 |
| --- | --- | --- |
| 01. 시스템 설계 기초 | [How a Request Travels · 웹 요청 흐름](data/lessons/http-request-journey.json) | 6 |
| 01. 시스템 설계 기초 | [Latency & Throughput](data/lessons/latency-throughput.json) | 6 |
| 01. 시스템 설계 기초 | [Napkin Math](data/lessons/napkin-math.json) | 6 |
| 01. 시스템 설계 기초 | [Vertical vs Horizontal](data/lessons/vertical-horizontal.json) | 7 |
| 01. 시스템 설계 기초 | [작은 응답도 큰 파일 뒤에서 기다리는 이유](data/lessons/http-multiplex-routing.json) | 6 |
| 02. 백엔드 설계 · 장애 대응 | [Outbox 패턴과 분산 잠금으로 중복 없는 알림 시스템 만들기](data/lessons/outbox-distributed-lock.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [통합 리뷰 플랫폼 무중단 마이그레이션과 캐시 무효화](data/lessons/review-migration-cache-invalidation.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [S3 업로드는 됐는데 왜 계속 처리 중일까?](data/lessons/s3-upload-stuck.json) | 9 |
| 02. 백엔드 설계 · 장애 대응 | [API 설계와 인증·인가 — JWT · OAuth2 · 멱등 키 · 레이트 리밋](data/lessons/api-auth-idempotency-ratelimit.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [주문을 취소했는데 감사 기록도 사라졌다](data/lessons/spring-transaction-proxy.json) | 6 |
| 02. 백엔드 설계 · 장애 대응 | [GC가 끝나도 힙 사용량이 내려가지 않는다](data/lessons/jvm-retained-heap.json) | 6 |
| 02. 백엔드 설계 · 장애 대응 | [파드는 살아 있는데 요청이 느리고 배포 때 끊긴다](data/lessons/pod-limits-graceful-shutdown.json) | 6 |
| 02. 백엔드 설계 · 장애 대응 | [gRPC와 게이트웨이 — 이진 계약이 만든 빠름과 사고](data/lessons/grpc-protobuf-api-gateway.json) | 9 |
| 02. 백엔드 설계 · 장애 대응 | [결제 PG가 느려진 날 · 서킷 브레이커와 벌크헤드](data/lessons/circuit-breaker-bulkhead.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [STRICT를 켠 순간 배치가 멈췄다 · 서비스 메시 mTLS](data/lessons/service-mesh-mtls-rollout.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [네트워크가 갈라져도 리더는 하나다 · Raft와 Quorum](data/lessons/raft-quorum-consensus.json) | 7 |
| 02. 백엔드 설계 · 장애 대응 | [멀티 리전 아키텍처와 데이터 정합성](data/lessons/multi-region-consistency.json) | 7 |
| 02. 백엔드 설계 · 장애 대응 | [스토리지 엔진과 LSM-Tree·B+Tree](data/lessons/lsm-tree-btree.json) | 7 |
| 02. 백엔드 설계 · 장애 대응 | [배포 버튼을 눌렀는데 옛 파드가 계속 응답할 때](data/lessons/zero-downtime-deployment.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [10GB 파일이 서버를 비켜 가는 길](data/lessons/presigned-multipart-upload.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [같은 메시지가 세 번 오는 이유](data/lessons/worker-queue-dlq-backoff.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [상태를 지우지 않고 이벤트로 쌓는다면](data/lessons/event-sourcing-cqrs.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [연결이 1초 늦게 붙는 이유 — 소켓 큐와 epoll](data/lessons/linux-socket-epoll-tuning.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [테이블이 3배로 커지는 이유 — VACUUM과 21억의 한도](data/lessons/postgres-vacuum-bloat-wraparound.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [InnoDB는 커밋을 어디에 적는가 — Buffer Pool · Redo/Undo · Doublewrite](data/lessons/innodb-buffer-redo-doublewrite.json) | 8 |
| 02. 백엔드 설계 · 장애 대응 | [조인은 어떻게 고르나 — Nested Loop · Hash Join · Merge Join과 큰 IN 목록](data/lessons/postgres-join-algorithms-big-in.json) | 10 |
| 02. 백엔드 설계 · 장애 대응 | [B-Tree가 못 받는 조건 — GIN · GiST · BRIN · Partial · Expression · pg_trgm](data/lessons/postgres-special-indexes.json) | 9 |
| 02. 백엔드 설계 · 장애 대응 | [Redis 한 스레드 — RDB·AOF·Fork COW·만료·Eviction](data/lessons/redis-internals.json) | 10 |
| 03. AI 시스템 설계 | [도메인 하이브리드 RAG와 표준 코드 매핑](data/lessons/domain-hybrid-rag-mapping.json) | 8 |
| 03. AI 시스템 설계 | [RAG: F1은 올랐는데 왜 응답이 느려졌을까?](data/lessons/rag-quality-vs-latency.json) | 7 |
| 03. AI 시스템 설계 | [멀티 AI 에이전트 오케스트레이션과 Git SSoT](data/lessons/multi-agent-ssot-llm-wiki.json) | 7 |
| 04. 데이터 처리 · 동시성 | [이체 도중 서버가 멈추면 잔액은 어디로 갈까?](data/lessons/transfer-transaction-acid.json) | 6 |
| 04. 데이터 처리 · 동시성 | [오래 열린 조회가 붙잡은 행 버전](data/lessons/mvcc-version-retention.json) | 6 |
| 04. 데이터 처리 · 동시성 | [재고 한 개를 두 요청이 동시에 읽었다](data/lessons/stock-row-locks.json) | 6 |
| 04. 데이터 처리 · 동시성 | [지난달 주문만 찾는데 모든 파티션을 읽는다](data/lessons/query-stats-partition-pruning.json) | 6 |
| 04. 데이터 처리 · 동시성 | [락을 풀었는데 마지막 표가 두 번 팔렸다](data/lessons/inventory-lock-lease.json) | 6 |
| 04. 데이터 처리 · 동시성 | [배치가 중단돼도 다음 주문부터 이어 읽기](data/lessons/keyset-batch-checkpoint.json) | 6 |
| 04. 데이터 처리 · 동시성 | [샤드 키와 무중단 리샤딩](data/lessons/shard-key-resharding.json) | 8 |
| 04. 데이터 처리 · 동시성 | [복제본이 낡은 데이터를 줄 때](data/lessons/replication-lag-read-your-writes.json) | 9 |
| 04. 데이터 처리 · 동시성 | [DDL 하나로 서비스가 멈출 때](data/lessons/online-ddl-expand-contract.json) | 8 |

### 기술 도감

기술 도감의 단계별 구조는 기술이 필요한 상황을 보여 주는 도입 장면(`#레슨-id/0`)으로 시작합니다. 도입에서도 전체 구조를 열어 레슨의 모든 구성 요소를 볼 수 있습니다.

| 단원 | 레슨 | 스텝 |
| --- | --- | --- |
| 인프라 · 배포 | [Docker](data/lessons/docker-build-run-data.json) | 6 |
| 인프라 · 배포 | [GHCR](data/lessons/ghcr-image-registry.json) | 6 |
| 인프라 · 배포 | [Terraform](data/lessons/terraform-iac-state.json) | 8 |
| 인프라 · 배포 | [EKS](data/lessons/eks-pod-rollout.json) | 6 |
| 인프라 · 배포 | [CI/CD](data/lessons/cicd-docker-eks-elb.json) | 7 |
| 인프라 · 배포 | [Nginx](data/lessons/nginx.json) | 7 |
| 인프라 · 배포 | [Prometheus & Grafana](data/lessons/prometheus-grafana.json) | 7 |
| 인프라 · 배포 | [OpenTelemetry](data/lessons/opentelemetry.json) | 7 |
| 인프라 · 배포 | [CloudFront](data/lessons/cloudfront.json) | 7 |
| 데이터 · 검색 | [DuckDB](data/lessons/olap-duckdb.json) | 6 |
| 데이터 · 검색 | [동형암호](data/lessons/homomorphic-encryption.json) | 7 |
| 데이터 · 검색 | [Redis](data/lessons/redis-deep-dive.json) | 7 |
| 데이터 · 검색 | [RAG](data/lessons/rag-foundations.json) | 6 |
| 데이터 · 검색 | [Database](data/lessons/database.json) | 7 |
| 데이터 · 검색 | [Airflow](data/lessons/airflow.json) | 7 |
| 데이터 · 검색 | [Elasticsearch](data/lessons/elasticsearch.json) | 7 |
| 데이터 · 검색 | [Debezium](data/lessons/debezium.json) | 8 |
| AI · 모델 | [LLM 모델](data/lessons/llm-models.json) | 8 |
| AI · 모델 | [Local LLM](data/lessons/local-agent-serving.json) | 7 |
| AI · 모델 | [SFT/DPO](data/lessons/sft-dpo-learning.json) | 7 |
| AI · 모델 | [LoRA 학습·서빙](data/lessons/llm-lora-vllm-gpu-serving.json) | 8 |
| AI · 모델 | [F1 검사](data/lessons/model-evaluation-f1.json) | 7 |
| 백엔드 · 분산 처리 | [REST API](data/lessons/rest-api-design-levels.json) | 7 |
| 백엔드 · 분산 처리 | [트랜잭션](data/lessons/transaction-isolation-levels.json) | 7 |
| 백엔드 · 분산 처리 | [MSA](data/lessons/msa-communication-patterns.json) | 8 |
| 백엔드 · 분산 처리 | [EDA (Event Driven Architecture)](data/lessons/async-event-architecture.json) | 7 |
| 백엔드 · 분산 처리 | [Kafka](data/lessons/kafka-deep-dive.json) | 7 |
| 백엔드 · 분산 처리 | [WebSocket](data/lessons/websocket.json) | 7 |
| 백엔드 · 분산 처리 | [Amazon SQS](data/lessons/amazon-sqs.json) | 8 |

## 데일리 리포트

상단의 **📋 데일리 리포트** 버튼이나 `D` 키로 최신 리포트를 엽니다. 버튼은 **📖 용어 사전** 옆에 있습니다.

- 창 상단에서 회차를 선택하면 해당 날짜의 **핵심 요약**과 **면접 예상 질문**을 읽을 수 있습니다.
- **📄 HTML 리포트**로 원문(`reports/day-19.html`부터 `reports/day-44.html`까지 26회차)을 같은 자리에서 열고, **↗ 새 탭**으로 크게 볼 수 있습니다. 첫 회차부터 18일차까지는 요약·질문만 있습니다.
- **▶ 단계별 구조**를 누르면 해당 회차에 연결된 레슨의 3D 장면이 열립니다. 닫기 버튼이나 `Esc`를 누르면 보던 레슨 단계로 돌아갑니다.
- 목록 데이터는 [`data/daily-reports.json`](data/daily-reports.json)이고, `day · date · title · summary · questions · html · lessonId`를 담습니다.

## 용어 사전

레슨을 읽다가 모르는 용어가 나오면 그 자리에서 풀어 볼 수 있습니다. 용어는 레슨 JSON과 분리된
[`data/glossary.json`](data/glossary.json)에 모여 있고, 각 항목이 `{ term, shortDef, detail, lessons: [{lessonId, step}] }`
형태로 어느 레슨의 어느 스텝에서 나오는지를 가리킵니다.

- **오른쪽 패널 · 이 단계의 핵심 용어**: 지금 보고 있는 스텝에 연결된 용어가 칩으로 표시되고, 누르면 한 줄 설명과 조금 더 자세한 설명이 그 자리에서 펼쳐집니다.
- **헤더 · 📖 용어 사전**: 전체 용어를 검색(용어·설명·별칭)하고, 카드의 레슨 배지를 누르면 `#lessonId/step`으로 바로 이동합니다. `G` 키로도 열립니다.
- 짧은 정의(`shortDef`)는 비전공자도 바로 감이 오도록 한 줄로, `detail`은 한두 문장으로 유지합니다.

`python3 scripts/validate.py --strict`는 용어 참조 무결성(없는 레슨·없는 스텝·중복 용어)과
"모든 스텝에 최소 한 개의 용어가 연결됐는지"까지 확인합니다.

## 공개 저장소 원칙

이 저장소는 Public입니다. 레슨은 실무 경험을 옮겨 쓰되 **기업명·사내 제품/프로젝트명·내부 수치는 쓰지 않습니다.**
아키텍처와 트레이드오프만 일반화된 도메인 용어로 남깁니다. 자세한 규칙은 [AGENTS.md](AGENTS.md)의 "보안 · 비식별화" 절에 있습니다.
이 원칙은 레슨 JSON, README, 커밋 메시지에 모두 적용됩니다.

기초 단원의 주제명과 순서는 [Designed to Scale](https://designed-to-scale.vercel.app/#/request-lifecycle/1)을 참고했고, 레슨의 설명과 예시는 Motion Notes용으로 새로 구성했습니다.

## 구조

```
index.html                     뷰어 셸 (3단 레이아웃)
viewer/
  app.js                       스테이지 렌더링 · 패킷 애니메이션 · 메트릭 트윈 · 마지막 스텝 저장
  lesson-map.js                레슨별 구역 배치 · 3D 카메라 · 블록과 패킷의 움직임
  isometric.js                 일부 레슨의 등각 그림과 장면 캡션
  atlas-visuals.js             기술 도감 레슨의 그림과 도형
  styles.css                   다크/라이트 테마, 반응형
data/
  glossary.json                단계별 핵심 용어 사전 (term · shortDef · detail · lessons)
  catalog.json                 단원별 레슨 목록 (뷰어가 읽는 유일한 인덱스)
  daily-reports.json           데일리 리포트 요약·질문 · HTML · 3D 레슨 연결
  lessons/*.json               레슨 본문 (파일명 == 레슨 id)
reports/day-19.html ... day-44.html   데일리 리포트 원문 (19일차부터 44일차까지)
schema/lesson.schema.json      레슨 JSON 스키마 (JSON Schema 2020-12)
scripts/
  validate.py                  카탈로그·레슨·참조 무결성 검증 (exit 1 on error)
  build_standalone.py          레슨 1개를 오프라인 단일 HTML로 변환
  build_glossary.py            data/glossary.json 생성 스크립트 (결과 JSON만 커밋)
skills/interactive-lesson/
  SKILL.md                     AI 에이전트용 레슨 제작 워크플로
AGENTS.md / CLAUDE.md          에이전트 하네스 규칙
```

## 레슨 만들기 (사람이 직접)

1. `data/lessons/<my-lesson-id>.json`을 만들고 `schema/lesson.schema.json`에 맞춰 씁니다.
2. `python3 scripts/validate.py`로 참조 무결성, 스텝 번호, 스테이지 경계까지 검사합니다.
3. `data/catalog.json`의 단원 아래에 등록합니다 (`id`, `title`, `level`, `minutes`, `path`).
4. `python3 -m http.server 8080`으로 열어 스텝을 넘겨보며 확인합니다.
5. 커밋하고 푸시하면 Pages에 배포됩니다.

레슨 하나의 최소 골격:

```json
{
  "id": "my-lesson",
  "title": "제목",
  "subtitle": "한 줄 부제",
  "summary": "이 레슨에서 무엇을 보게 되는지 2~3문장",
  "level": "intermediate",
  "minutes": 10,
  "stage": {
    "width": 1200, "height": 640,
    "nodes": [{ "id": "api", "label": "API", "icon": "server", "x": 80, "y": 260 }],
    "edges": [{ "id": "e1", "from": "api", "to": "db", "label": "INSERT" }]
  },
  "metrics": [{ "id": "latency", "label": "지연", "unit": "ms", "format": "int", "max": 2000, "betterWhen": "lower" }],
  "steps": [
    {
      "n": 1,
      "title": "첫 장면",
      "subtitle": "무엇이 보이는가",
      "narrative": "왜 이 장면이 중요한지 설명하는 문단.",
      "keyIdea": "이 스텝에서 가져갈 한 문장.",
      "learn": ["배울 내용 1", "배울 내용 2"],
      "nodes": { "api": "active", "db": "idle" },
      "edges": { "e1": "active" },
      "packets": [{ "edge": "e1", "count": 1, "duration": 1400, "label": "INSERT" }],
      "metrics": { "latency": 120 },
      "highlights": ["api"]
    }
  ]
}
```

## AI에게 맡기기

```text
skills/interactive-lesson/SKILL.md 를 읽고,
"Kafka 컨슈머 리밸런싱" 주제로 8스텝 레슨을 만들어서
검증 통과 후 카탈로그에 등록해줘.
```

Claude Code에서는 `skills/interactive-lesson` 폴더를 `.claude/skills/`에 복사하면 `/interactive-lesson`으로 바로 호출할 수 있고,
Codex·Cursor는 `AGENTS.md`를 자동으로 읽습니다. 자세한 규칙은 [AGENTS.md](AGENTS.md) 참고.

## 검증

```bash
python3 scripts/validate.py          # 전체 검증
python3 scripts/validate.py --strict # 경고도 실패로 처리
python3 scripts/validate.py data/lessons/outbox-distributed-lock.json
```

검사하는 것: 필수 필드/타입, id와 파일명 일치, 노드·엣지 ID 중복, 엣지 양 끝과 패킷이 가리키는 엣지의 존재,
스텝 번호 1..N 연속성, 상태 값(`idle`/`active`/`warn`/`error`/`ok`), 메트릭 정의와 값, 하이라이트/콜아웃 대상,
스테이지 밖으로 나간 노드, 겹치는 노드, 그리고 "이전 스텝과 노드 상태가 완전히 같은" 스텝(1스텝 1변화 원칙 위반), 용어 사전의 레슨·스텝 참조와 스텝별 용어 누락까지 확인합니다.
`pip install jsonschema`가 되어 있으면 `schema/lesson.schema.json` 검증까지 함께 수행합니다.

## 오프라인 단일 HTML

```bash
python3 scripts/build_standalone.py data/lessons/outbox-distributed-lock.json
python3 scripts/build_standalone.py --all           # dist/에 전부
```

CSS·JS·레슨 데이터를 한 파일에 인라인합니다. 발표, 사내 공유, 이메일 첨부용.

## 뷰어 조작

**전체 구조**는 레슨의 모든 구성 요소와 연결을 고정된 위치에 보여줍니다. 타임라인에서 단계를 선택하면 그 단계의 경로가 강조됩니다. **단계별 구조**에서는 같은 3D 지도 위에서 카메라가 해당 구역으로 이동합니다. 작업에 참여하는 블록이 솟아오르고 패킷이 블록 사이를 이동합니다. 두 보기를 오갈 때 읽던 단계가 유지되고, 마지막으로 선택한 보기 방식은 브라우저에 저장됩니다.

| 키 | 동작 |
| --- | --- |
| `Space` | 자동 재생 / 일시정지 |
| `←` `→` | 이전 / 다음 스텝 |
| `1`–`9` | 해당 스텝으로 이동 |
| `R` | 처음으로 |
| `T` | 다크 / 라이트 테마 |
| `G` | 용어 사전 |
| `D` | 데일리 리포트 (최신 회차) |

마지막으로 본 레슨과 스텝은 `localStorage`에 저장되어 사이트를 다시 열 때 복원됩니다.

## 배포

`main` 브랜치에 푸시하면 GitHub Pages(**Deploy from a branch**, `main / (root)**)가 정적 사이트를 그대로 게시합니다.
빌드 단계가 없으므로 레슨 JSON을 추가하고 푸시하면 곧바로 반영됩니다.

저장소에는 CI 워크플로가 따로 없습니다. 레슨을 바꿨다면 커밋 전에 `python3 scripts/validate.py`를 직접 실행하세요.

## 라이선스

MIT 라이선스. [LICENSE](LICENSE)

[기술 도감 브랜드 출처](docs/brand-assets.md) · [관측·전송 레슨 참고 자료](docs/observability-delivery-lessons.md) · [데이터 레슨 참고 자료](docs/data-lessons.md)
