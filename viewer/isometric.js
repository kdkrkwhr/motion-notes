/* Isometric artwork and authored lesson captions. */
(function () {
"use strict";
// Each shot lists visible actors in reading order. “/” starts another depth row.
// The teaching content, packet directions and states still come from the lesson JSON.
const storyboards={
 "transfer-transaction-acid":{
   "accent":"#93c7ff","shots":[
     ["api debit","100점 중 30점이 먼저 빠진다"],
     ["api debit / credit","재시작 후에도 합계는 70점"],
     ["debit db","중단된 이체의 결과는 100점과 0점"],
     ["api db / debit credit","조회 세션에는 이체 전 잔액이 보인다"],
     ["db log / debit credit","커밋 뒤에는 70점과 30점"],
     ["log db / api","복구 후에도 합계 100점"]
   ]
 },
 "mvcc-version-retention":{
   "accent":"#75dbbf","shots":[
     ["reader pg / mysql","시작점에는 과거 버전이 없다"],
     ["writer pg / reader","같은 상품에 100원과 110원 버전"],
     ["writer mysql / undo","현재 레코드에서 Undo로 한 단계"],
     ["reader mysql undo","InnoDB에서 Undo 네 단계를 따라간다"],
     ["reader mysql / undo","새 문장의 가격은 140원"],
     ["pg clean undo","재사용 가능한 공간이 늘어난다"]
   ]
 },
 "stock-row-locks":{
   "accent":"#f0bb88","shots":[
     ["first seat second","A와 B의 조회 결과는 모두 1석"],
     ["first seat second","잔고는 0인데 승인 기록은 두 건"],
     ["second seat","B의 갱신 결과는 0행"],
     ["first seat / locks second","B는 A의 커밋까지 기다린다"],
     ["first pair / second seat","A는 좌석 2, B는 좌석 1을 기다린다"],
     ["first seat pair / second","대기는 남고 이 순서의 순환은 사라진다"]
   ]
 },
 "spring-transaction-proxy":{
   "accent":"#b7a8ff","shots":[
     ["client proxy service / pool","주문 요청 한 건에 연결 하나"],
     ["service db","메서드 두 개가 연결 하나를 공유"],
     ["service proxy / audit db","안쪽 커밋 후 바깥 롤백"],
     ["service proxy pool","외부 거래가 풀의 연결을 모두 점유"],
     ["proxy service db","풀 여유를 확보한 뒤 실패 조건을 바꾼다"],
     ["service proxy / audit db","감사 기록 하나만 확정"]
   ]
 },
 "query-stats-partition-pruning":{
   "accent":"#83cdd6","shots":[
     ["query plan stats / actual","예상 1천 행, 실제 8만 행"],
     ["stats plan parts","예상치가 7만 8천 행으로 바뀐다"],
     ["query plan stats / parts","같은 열에서 조건값만 바꿨다"],
     ["query plan / parts actual","날짜 없는 조건은 12개 월을 방문"],
     ["query plan parts","시작일 포함, 다음 달 시작일 제외"],
     ["parts actual plan","질문의 범위가 바뀌면 좋은 계획도 바뀐다"]
   ]
 },
 "inventory-lock-lease":{
   "accent":"#93c7ff","shots":[
     ["seller stock other","성공 1행과 매진 0행"],
     ["seller other / gate","A와 B가 동시에 예약 구간에 들어간다"],
     ["seller lease other / stock","B가 읽은 재고에는 A의 변경이 없다"],
     ["seller stock lease / other","B는 커밋된 0장을 읽는다"],
     ["seller lease other / gate","새 소유자가 예약한 뒤 옛 쓰기가 도착"],
     ["other gate seller","42번 처리 뒤 도착한 41번은 거절"]
   ]
 },
 "keyset-batch-checkpoint":{
   "accent":"#75dbbf","shots":[
     ["job index buffer","100건을 가져오려고 10,100개를 지난다"],
     ["job index","읽기는 짧아졌지만 같은 시각 3건이 빠진다"],
     ["job index buffer","마지막 시각과 ID를 함께 저장"],
     ["buffer sink","취소된 한 청크만 다시 처리"],
     ["buffer sink mark","100건과 마지막 키가 함께 커밋"],
     ["mark job index / buffer","재시작해도 이번 회차의 끝은 같다"]
   ]
 },
 "jvm-retained-heap":{
   "accent":"#f0bb88","shots":[
     ["thread heap / gc","기준선은 GC 후 180 MiB"],
     ["thread cache heap","GC 후 바닥선이 180에서 460 MiB로 상승"],
     ["gc heap cache","정지 시간 목표는 상한 보장이 아니다"],
     ["gc heap / cache","정지는 짧아졌지만 생존량은 그대로"],
     ["heap dump cache","캐시에서 완료된 주문까지 경로가 이어진다"],
     ["cache heap gc thread","반복 실행 후 바닥선이 안정된다"]
   ]
 },
 "http-multiplex-routing":{
   "accent":"#b7a8ff","shots":[
     ["app lb price","TCP와 TLS 연결 비용이 첫 응답에 포함"],
     ["image lb app / price","큰 이미지 전송 중에도 가격표를 받는다"],
     ["lb net app","각 스트림의 뒤쪽 데이터는 이미 도착"],
     ["lb net app / price","같은 유실이 이미지에만 걸린 경우"],
     ["app lb image","같은 연결의 URL별 분기는 못 한다"],
     ["app lb / price image","가격과 이미지를 다른 백엔드로 전달"]
   ]
 },
 "pod-limits-graceful-shutdown":{
   "accent":"#83cdd6","shots":[
     ["lb pod cpu","평소 부하에서는 지연 80ms"],
     ["lb pod cpu","파드는 Running인데 응답 꼬리가 길어진다"],
     ["pod mem / kube","종료 사유 OOMKilled, 재시작 1회"],
     ["mem pod cpu","같은 부하에서 메모리 종료가 사라진다"],
     ["control lb / kube pod","라우팅 반영과 프로세스 종료는 비동기"],
     ["control lb / kube pod","새 유입이 줄고 기존 연결이 응답한다"]
   ]
 },
 "database":{"accent":"#9cc8ff","shots":[["shopper api orders / sorter","찾는 건 주문 10건 · 후보 확인은 100,000건"],["planner root branch / leaf orders","Root → Branch → Leaf · 범위 시작점부터 읽기"],["api composite orders / result","고객 42의 최신 주문부터 읽고 10건에서 멈춰요"],["api reversed orders / result","날짜부터 읽으면 다른 고객 항목도 많이 지나쳐요"],["planner composite / orders result","대부분을 읽어야 한다면 순차 스캔이 더 나을 수 있어요"],["api planner / plan orders","일반 EXPLAIN은 예상 접근 방식과 비용을 보여줘요"],["api plan orders / result","같은 조건에서 실행계획과 실제 처리량을 함께 확인해요"]]},
 "airflow":{"accent":"#81e1cf","shots":[["scheduler window / task","실행은 4/13, 처리할 주문의 날짜는 4/12"],["raw window task","자정 경계는 다음 날로 · 시작 포함, 종료 제외"],["scheduler task report","Retry는 실패한 태스크를 같은 구간에서 다시 수행"],["late raw / report","늦은 주문이 들어와도 이미 공개된 리포트는 그대로"],["scheduler window / raw task","영향받은 4/12 하루만 Backfill"],["raw task report","날짜 키 단위로 결과 940 → 1,000 교체"],["raw task report","같은 입력으로 다시 실행해도 1,000 유지"]]},
 "elasticsearch":{"accent":"#cdb7ff","shots":[["writer db / viewer search","DB 저장 성공과 검색 색인 도착은 별개"],["writer buffer / viewer search lookup","Index ACK가 와도 Refresh 전 검색에는 아직 안 보여요"],["viewer search / buffer segments","Refresh 이후 새 문서가 검색에 보여요"],["viewer search / analyzer tokens","문장 그대로가 아니라 분석된 토큰으로 찾아요"],["tokens postings / search docs","무선과 마우스 목록의 교집합은 D1"],["viewer search / rank docs","문서가 후보에 포함되는 것과 먼저 나오는 것은 달라요"],["writer search / buffer segments","wait_for는 새 문서가 검색에 보일 때까지 응답을 기다려요"]]},
 "debezium":{"accent":"#ffcf87","shots":[["db cdc binlog","Snapshot 기준과 Binlog 위치 P를 맞춰요"],["db cdc topic","Snapshot의 상품 v1을 READ 이벤트로 내보내요"],["api db binlog","DB는 v2로 커밋됐지만 검색에는 v1이 남아요"],["binlog cdc topic","Binlog UPDATE를 Debezium이 캡처해 Kafka로"],["topic sink index","토픽 도착은 검색 반영 완료가 아니에요"],["topic sink index","상품 ID 기준 upsert로 검색을 v2로 변경"],["binlog cdc topic / offset","저장한 소스 위치에서 재개하면 같은 변경이 다시 나갈 수 있어요"],["topic sink index","저장된 v2와 같거나 오래된 변경은 건너뛰어요"]]},
 "opentelemetry":{"accent":"#a6c3ff","shots":[["checkout monitor / shopper","p95가 높은 건 알지만, 느린 하위 호출은 보이지 않아요"],["shopper checkout / spans","주문 처리에 시작·종료 시간이 붙어요"],["checkout inventory / pay spans","결제 Span은 만들어져도 같은 Trace에 묶이지 않아요"],["checkout pay / inventory spans","같은 Trace ID로 재고와 결제의 부모 관계를 잇습니다"],["checkout pay inventory / collector backend","OTLP로 관측 데이터를 모아 저장·조회 백엔드로 전달"],["monitor backend / waterfall","병렬 호출 중 결제가 먼저 볼 구간 · 원인은 추가 조사"],["collector backend / waterfall","보관한 Trace는 볼 수 있지만 버린 Span은 되돌리지 못해요"]]},
 "cloudfront":{"accent":"#8fdfd0","shots":[["viewer edge origin","첫 요청이 원본까지 가서 해당 엣지의 캐시를 채워요"],["viewer edge","같은 키로 들어온 요청은 엣지 사본으로 응답해요"],["viewer edge / key origin","같은 이미지인데 키가 다르면 사본을 따로 가져와요"],["viewer edge key","응답이 바뀌지 않는 쿼리만 키에서 제외해요"],["viewer edge origin","원본은 변경 여부만 답하고 이미지 본문은 다시 보내지 않아요"],["deploy origin / viewer edge","바뀐 이미지에 새 URL을 주면 이전 사본과 함께 살 수 있어요"],["deploy edge origin / viewer","고정 URL을 무효화하면 다음 요청이 새 사본을 채워요"]]},
 "websocket":{"accent":"#dcc4ff","shots":[["alice gateway-a","HTTP/1.1에서 101 응답 뒤 양방향 연결이 열려요"],["alice gateway-a bob","새 요청을 보내지 않아도 상대 메시지가 와요"],["alice gateway-a / gateway-b bob","연결이 나뉘면 같은 서버의 세션만 찾아서는 전달이 안 돼요"],["alice gateway-a relay / other gateway-b bob","방 이벤트를 공유하되 각 서버는 방에 속한 세션에만 전송해요"],["alice gateway-a / gateway-b bob","살아 있는 세션과 응답이 끊긴 세션을 분리해요"],["alice gateway-a history / gateway-b bob","새 연결만으로 접속이 끊긴 동안의 메시지는 복구되지 않아요"],["history gateway-b bob","마지막으로 본 ID 뒤의 메시지만 다시 받아요"]]},
 "amazon-sqs":{"accent":"#ffd089","shots":[["client api queue","작업을 큐에 넣고 API는 접수 결과를 먼저 응답해요"],["queue worker-a","수신하면 메시지가 잠시 보이지 않고 새 Receipt Handle이 붙어요"],["queue worker-a","작업자가 꺼져도 타이머가 끝나기 전에는 다시 보이지 않아요"],["worker-a queue / worker-b","삭제되지 않은 메시지는 타이머가 끝나면 다시 받을 수 있어요"],["queue worker-b result","다른 작업자가 같은 작업을 받아 결과를 저장해요"],["queue worker-b","결과 저장 후 현재 Receipt Handle로 삭제해요"],["queue worker-b result","중복 전달돼도 같은 작업 ID의 결과는 한 번만 남겨요"],["worker-a queue dlq","반복 실패는 DLQ로 분리해 원인을 확인해요"]]},
 "llm-models":{"accent":"#a998ef","shots":[["task format","질문 하나에서 필요한 출력 정의"],["task classify route","요청에 라벨을 붙여 검색 범위를 선택"],["embed index pool","검색 벡터로 관련 후보를 모은다"],["pool rank ordered","문서 집합은 그대로, 정렬 순서만 변경"],["ordered extract span","조항에서 제출 기한 표현만 표시"],["ordered generate answer","근거를 붙이고 검증한 답변을 표시"],["index pool rank / answer","검색에서 빠진 문서는 재정렬로 복구할 수 없다"],["format eval / answer","출력 계약과 응답을 같은 평가셋으로 검증"]]},
 "nginx":{"accent":"#8fe2ac","shots":[["browser gateway","브라우저 → Nginx · 요청의 입구"],["files gateway / browser","정적 파일 → Nginx → 브라우저"],["browser gateway a","/api/orders → 백엔드 A → 브라우저"],["browser gateway / a b","예시 요청 두 건 → 백엔드 A와 B"],["browser gateway / cert a","브라우저 ↔ HTTPS ↔ Nginx / 별도 Upstream 연결"],["browser gateway / a logs","연결 거절 · 대체 대상 없음 → 502"],["browser gateway / a clock","연결 성공 · 응답 헤더 대기 초과 → 504"]]},
 "prometheus-grafana":{"accent":"#ffaf6f","shots":[["user a","요청 → 앱 · /metrics로 누적 수 노출"],["prom a / b","Prometheus가 두 타깃에 /metrics 요청"],["a b / prom series","API A · API B의 샘플은 라벨별로 저장"],["series query","누적 카운터 → 평균 100 req/s"],["prom dash / operator","전체 100 req/s 중 5xx 5 req/s → 5%"],["prom rule / alerts operator","2% 초과가 5분 지속 → Firing → 담당 채널"],["a prom / b dash","B: up=0 · 트래픽이 0이라는 뜻은 아님"]]},
 "ghcr-image-registry":{"accent":"#79c8ef","shots":[["build registry","빌드 작업 → GHCR: 이미지 A 게시",{"registry":1.12}],["registry tag / a","첫 Pull: 서버 A는 이미지 A",{"a":1.12}],["build tag b / a","같은 이름, A와 B 두 버전",{"b":1.12}],["identity b registry","비공개 Pull에는 실행 쪽 인증 필요",{"identity":1.12}],["registry digest / a b","같은 Digest로 검증한 B 배포",{"b":1.12}],["registry digest / b a","직전 Digest A로 순차 교체 중",{"b":1.12}]]},
 "docker-build-run-data":{"accent":"#7fbdff","shots":[["recipe build","Dockerfile은 실행 프로세스가 아니라 레시피",{"build":1.12}],["build image / recipe","이미지가 준비돼도 앱은 아직 실행 전",{"image":1.12}],["image app client","이미지 실행과 호스트 포트 연결은 다른 설정",{"client":1.12}],["app layer / image","컨테이너를 지우면 이 파일도 함께 사라짐",{"layer":1.12}],["app volume / layer","같은 경로처럼 보여도 저장 위치는 볼륨",{"volume":1.12}],["volume newapp image / client","재생성 뒤 파일과 사용자 응답을 모두 확인",{"client":1.12}]]},
 "eks-pod-rollout":{"accent":"#84cdbf","shots":[["client plane","원하는 상태만 등록된 시점",{"plane":1.12}],["plane node / two","조건에 맞는 노드를 골라 Pod 배치",{"node":1.12}],["registry node one","이미지를 받은 뒤 프로세스가 시작됨",{"one":1.12}],["svc one / probe","Ready가 된 A부터 사용자 요청 수신",{"svc":1.12}],["svc one two / probe","준비된 A와 B 모두 트래픽 후보",{"one":1.12}],["svc one / probe two","신규 B는 제외, 준비된 기존 A가 응답",{"one":1.12}]]},
 "olap-duckdb":{"accent":"#4dc6a0","shots":[["api tx","OLTP의 초점은 빠르고 안전한 한 건 처리",{"tx":1.1}],["sql file","OLAP 예시: 행을 훑어 합계를 구한다",{"file":1.1}],["file sql","Projection: 8열 대신 2열을 읽는다",{"file":1.1}],["file prune / sql","Pruning: 조건이 불가능한 그룹은 읽지 않는다",{"prune":1.1}],["prune batch / file","벡터 실행: 예시 8개 값을 한 묶음으로 넘긴다",{"batch":1.1}],["result batch / file","스캔 최적화와 결과 정확성은 따로 검증한다",{"result":1.1}]]},
 "homomorphic-encryption":{"accent":"#c292ee","shots":[["a host b","기준 비교: 서버가 평문 두 개를 본다",{"host":1.1}],["a key b / host","입력 제공자는 암호화, 키 보유자는 복호화",{"b":1.1}],["a host b","신뢰 경계를 넘는 것은 암호문 두 개",{"host":1.1}],["host key / a b","중간 서버는 12도 평문으로 읽지 않는다",{"key":1.1}],["key out / host","복호화 권한은 계산 서버에 없다",{"out":1.1}],["key host / a b","CKKS: 실수 계산의 결과는 근삿값",{"key":1.1}],["out gate key","작은 집단의 반복 질의는 제한한다",{"gate":1.1}]]},
 "rag-foundations":{"accent":"#6aaef2","shots":[["user llm","서비스 규정은 외부 자료에서 가져와야 한다",{"llm":1.1}],["doc chunk / idx","기준일과 문서 위치를 잃지 않는다",{"chunk":1.1}],["idx chunk / doc","색인: 근거 원문과 연결된 검색용 표현",{"idx":1.1}],["user search idx","검색기: 질문 → 후보 청크",{"search":1.1}],["search llm guard","원문에 있는 조건과 기한으로만 답한다",{"guard":1.1}],["search guard user","문서에 없는 조건에는 답을 만들어내지 않는다",{"user":1.1}]]},
 "local-agent-serving":{"accent":"#55c5ad","shots":[["person client model","같은 머신 안에서 추론 요청",{"model":1.14}],["model agent","모델은 제안하고 에이전트가 판단",{"agent":1.14}],["agent policy tool","승인된 문서만 읽는 경로",{"tool":1.14}],["model agent client","부분 응답이 화면까지 흐른다",{"client":1.14}],["client queue model","앞의 실행이 끝날 때까지 대기",{"model":1.14}],["agent clock model","시간 초과를 실행 경로에 전달",{"model":1.14}],["policy agent client","승인·종료 상태까지 사용자에게",{"client":1.14}]]},
 "sft-dpo-learning":{"accent":"#9c9afa","shots":[["base outputs","같은 질문에서 여러 응답 후보",{"outputs":1.14}],["examples sft","정답 예시가 SFT 입력으로 이동",{"sft":1.14}],["base sft outputs","기준 모델에 목표 답변 학습",{"outputs":1.14}],["outputs label prefs","채점 기준을 적용해 선호 쌍 제작",{"prefs":1.14}],["prefs dpo / ref","선호 쌍과 고정 참조를 함께 사용",{"dpo":1.14}],["dpo test","튜닝 데이터 밖에서 품질 재측정",{"test":1.14}],["sft dpo test","두 학습 목표를 같은 평가로 비교",{"test":1.14}]]},
 "model-evaluation-f1":{"accent":"#e5ac61","shots":[["gold scores","같은 20개 후보에 점수 부여",{"scores":1.14}],["scores cutoff counts","임곗값으로 여섯 정답과 한 오답 선택",{"counts":1.14}],["counts precision recall","예측 양성과 전체 정답으로 갈라진다",{"recall":1.14}],["precision recall / f1","두 값이 조화평균으로 합쳐진다",{"f1":1.14}],["cutoff match counts","더 넣은 네 건의 정답 여부 확인",{"counts":1.14}],["counts group f1","유형을 합할지, 점수를 평균할지 선택",{"f1":1.14}],["cutoff test","선택된 임곗값을 독립 평가에 전달",{"test":1.14}]]},
 "async-event-architecture":{"accent":"#52d9aa","shots":[["client order worker","알림이 끝나야 주문 응답"],["order client / worker","응답과 실행의 시점을 분리"],["order queue worker","알림 보내기 명령을 큐에"],["order topic / report","누가 쓸지보다 무슨 일이 있었는지"],["topic worker / report","알림과 통계가 각자 받는다"],["topic worker status","ACK 유실 뒤 같은 ID 재배달"],["worker status / dead","접수·처리 완료·격리를 따로"]]},
 "rest-api-design-levels":{"accent":"#5abaff","shots":[["client rpc","단일 주소에 모든 명령"],["booking client / rpc","예약마다 주소를 붙인다"],["client booking","조회 GET, 생성 POST"],["client booking / actions","응답이 다음 행동을 안내"],["client gateway booking","레벨 점수에 없는 제약"],["booking client / status","접수 202는 완료가 아니다"],["client gateway booking / store","같은 의도에 같은 키를 재사용"]]},
 "transaction-isolation-levels":{"accent":"#cc9cff","shots":[["ta row tb","요청한 레벨과 실제 동작 확인"],["ta view row / tb","SELECT마다 스냅샷이 갱신"],["ta row tb","10을 본 두 요청이 모두 9를 쓴다"],["ta sql row / tb","현재 행 기준 차감, 결과 행 수 확인"],["ta view / tb row","A의 두 조회는 같은 스냅샷"],["ta duty tb","다른 행을 바꿔도 공통 제약은 깨진다"],["ta ssi duty / tb retry","한쪽 중단, 새 스냅샷에서 재판단"]]},
 "vertical-horizontal":{"accent":"#83dec8","shots":[["client a db","한 대 · 60 rps 한계"],["client a db","유입 90 rps > 서버 한계 60 rps"],["client a db","서버 A의 처리 능력 증가",{"a":1.3}],["client a db","단일 서버 장애 · 이 구성의 처리 한계 0",{"a":1.3}],["client lb / a b db","서버 A + B · 요청을 나눠 처리"],["client lb / b a db","장애 서버 제외 · 살아 있는 서버만 처리"],["client lb db / a b c","앱 합산 180 rps · 시스템은 DB의 120 rps까지"]]},
 "latency-throughput":{"accent":"#9ed4fb","shots":[["client one exit / queue","지연은 요청 하나의 출발부터 완료까지"],["client queue one exit","처리량은 1초 동안 끝낸 요청 수"],["client queue one / exit","유입 30 rps > 최대 약 20 rps"],["client queue / one two exit","서로 독립적인 작업이라면 병렬 처리 가능"],["queue one two / db exit","작업 슬롯을 늘려도 DB 한계를 넘지는 못한다"],["queue one two / db exit","공유 DB 개선 뒤 같은 부하로 재검증"]]},
 "napkin-math":{"accent":"#eac78c","shots":[["day rate / logs","864만 ÷ 86,400 = 평균 100 rps"],["day rate peak","평균 100 rps × 피크 배수 3 = 300 rps"],["peak api network","300 rps × 40 KB = 12 MB/s = 96 Mbps"],["day logs retention","864만 건 × 2 KB = 하루 17.28 GB"],["day logs retention","17.28 GB × 30일 = 518.4 GB"],["rate peak api network","피크가 6배라면 600 rps · 24 MB/s"]]},
 "s3-upload-stuck":{accent:"#81cef8",shots:[
  ["browser source","파일은 도착했지만 아직 처리에 접수되지 않았다"],
  ["browser api / source","완료 API에서 접수 여부 확인"],
  ["browser api / db outbox","같은 fileId로 업무 상태와 Outbox를 대조"],
  ["outbox relay kafka","Outbox에 있지만 브로커에는 없는 경우"],
  ["outbox kafka worker","발행 이후 소비가 밀리는 경우"],
  ["worker result / api db","결과 객체 저장과 완료 보고는 별개의 작업"],
  ["browser api cache / db","DB는 완료, 조회 응답만 오래된 경우"],
  ["browser api db / cache","다음 폴링에서 최신 상태를 다시 읽는다"],
  ["result browser","사용자의 다운로드까지 확인"]
 ]},
 "review-migration-cache-invalidation":{accent:"#f4c681",shots:[
  ["client api legacy","지금은 하나의 DB가 모든 읽기를 처리"],
  ["client api legacy","읽기 트래픽이 같은 연결 풀에 몰린다"],
  ["client api reviews / legacy projector bus","새 저장소에 쓰고 이벤트로 기존 읽기 경로를 유지"],
  ["client api / legacy reviews","기존 저장소와 신규 저장소로 읽기를 분기"],
  ["client api / reviews legacy","신규 읽기 비율을 올리자 인기 항목에 요청 집중"],
  ["client api redis reviews","Redis와 요청 병합으로 원본 읽기를 줄인다"],
  ["client api redis / reviews bus","캐시 무효화는 데이터 변경 순서와 맞춰야 한다"],
  ["client api redis reviews","신규 경로로 전환하고 기존 읽기는 제거"]
 ]},
 "rag-quality-vs-latency":{accent:"#b4a3ff",shots:[
  ["query retrieve context / queue decode result","Top-4 · 품질과 완료시간의 가상 기준선"],
  ["retrieve context queue / decode result","Top-12 · F1은 올랐지만 완료가 늦어졌다"],
  ["query retrieve context","검색과 컨텍스트 조립 시간을 분리"],
  ["context queue prefill","GPU 연산 전에 대기열 체류시간부터 확인"],
  ["queue prefill decode","입력 증가와 Prefill 지연을 같은 요청에서 비교"],
  ["prefill decode result","첫 토큰 이후부터 사용자 완료까지 추적"],
  ["retrieve rerank context","넓게 찾고 좁게 넘긴 뒤 다시 측정"]
 ]},
 "outbox-distributed-lock":{accent:"#7ee2c4",shots:[
  ["client api push / orders","DB 저장과 외부 발송이 한 경로에 묶여 있다"],
  ["client api push / orders","발송 지연이 요청과 트랜잭션에 전파된다"],
  ["client api orders / push","DB 커밋과 발송 사이에 유실 구간이 생긴다"],
  ["client api / orders outbox","업무 데이터와 발송할 메시지를 함께 커밋"],
  ["outbox relay kafka","Relay가 저장된 메시지를 브로커로 보낸다"],
  ["outbox relay kafka / worker push","발행과 소비를 분리하지만 재전송은 가능"],
  ["kafka worker push / redis","워커의 선점과 멱등 처리로 중복 영향을 줄인다"],
  ["relay kafka worker / dlq push","재시도해도 실패한 메시지는 DLQ로 격리"]
 ]},
 "multi-agent-ssot-llm-wiki":{accent:"#90b8fe",shots:[
  ["dev / toola toolb toolc","각 도구가 별도 복사본을 읽는다"],
  ["toola dev toolc / toolb","공유 규칙의 버전이 서로 달라진다"],
  ["toola toolb toolc / hub","여러 도구의 규칙 입구를 허브로 모은다"],
  ["hub git code","Git에 검증 가능한 명세 원본을 둔다"],
  ["git ci code","CI가 명세와 구현의 차이를 찾는다"],
  ["git wiki","검색용 문서는 원본에서 다시 만든다"],
  ["toolb hub git / ci code","생성된 문서가 오래되어도 검증은 명세 원본을 기준으로"]
 ]},
 "llm-lora-vllm-gpu-serving":{accent:"#b8adff",shots:[
  ["client api vllm / parser","프롬프트로 원하는 구조를 요청한다"],
  ["client api vllm / parser","형식 오류는 모델 응답 경계에서 확인"],
  ["client api / dataset trainer","학습용 정답 포맷을 고정한다"],
  ["dataset trainer adapter / base vllm","베이스는 고정하고 어댑터만 학습"],
  ["api vllm parser","여러 요청을 vLLM에서 연속 배칭"],
  ["api vllm / registry adapter","이름으로 어댑터를 불러 키를 확인"],
  ["vllm parser api","Thinking과 사용자 응답을 서로 분리"],
  ["trainer adapter / parser eval api","독립 평가 결과로 회귀를 판단"]
 ]},
 "domain-hybrid-rag-mapping":{accent:"#83dec8",shots:[
  ["docs parser embed vec","오프라인: 문서를 쪼개고 벡터로 저장"],
  ["user api search / kw","키워드만 쓰면 표현이 다른 후보를 놓칠 수 있다"],
  ["api search / kw vec","검색 입력은 같아도 두 경로에서 다른 후보가 온다"],
  ["kw vec / api search","점수가 아니라 순위로 두 검색 결과를 합친다"],
  ["terms embed vec / api search","용어 인덱스가 넓어지면 후보 범위도 달라진다"],
  ["api search rerank llm","검색과 재순위는 별도 단계"],
  ["rerank llm guard","모델이 후보 밖 코드를 내놓는지 검사"],
  ["user api / llm guard","후보 안에서만 채택하고 벗어나면 보류"]
 ]},
 "redis-deep-dive":{accent:"#ff9e9e",shots:[
  ["client api db","캐시 없이 매 조회가 DB로"],
  ["client api redis / db","먼저 캐시, 없을 때만 DB에서 채운다"],
  ["client api redis / db","인기 키가 만료된 순간 · 요청이 한꺼번에 DB로"],
  ["client api lock / redis db","재계산은 한 요청만, 나머지는 결과를 기다린다"],
  ["client api redis / db","만료 시각을 흩뿌려 동시 만료를 피한다"],
  ["writer api / redis db","쓰기는 DB 먼저, 캐시는 삭제"],
  ["client api redis / db","메모리가 차면 LRU가 오래된 키를 밀어낸다"]
 ]},
 "kafka-deep-dive":{accent:"#9fb4ff",shots:[
  ["producer topic group","컨슈머 하나가 순서대로 읽는다"],
  ["producer topic group","3 파티션 · 컨슈머 3대가 나눠 읽는다"],
  ["producer topic group","같은 key는 같은 파티션으로 간다"],
  ["producer topic group","핫 키 하나가 파티션 하나를 막는다"],
  ["producer topic group / offset monitor","컨슈머가 바뀌면 그룹이 다시 나눈다"],
  ["producer topic group / offset","처리한 뒤에 오프셋을 커밋한다"],
  ["producer topic group / monitor dlq","랙은 알람, 실패는 DLQ로 격리"]
 ]},
 "cicd-docker-eks-elb":{accent:"#8fd8ff",shots:[
  ["dev ci","푸시하면 CI가 테스트와 빌드를 시작한다"],
  ["ci image","docker build · 결과를 이미지로 고정"],
  ["ci image","multi-stage로 1.15GB → 180MB"],
  ["image registry","커밋 SHA를 태그로 GHCR에 푸시"],
  ["registry cluster / alb users","새 Pod는 Readiness를 통과해야 트래픽을 받는다"],
  ["registry cluster / alb users","Readiness 실패 · 기존 Pod가 계속 받는다"],
  ["cluster alb / users","준비된 Pod부터 차례로 트래픽 전환"]
 ]},
 "terraform-iac-state":{accent:"#c3a7ff",shots:[
  ["eng manual aws","콘솔에서 손으로 만든 인프라"],
  ["eng hcl / tf","원하는 상태를 HCL로 선언한다"],
  ["tf state / lock","S3에 state 저장 · .tflock으로 잠금"],
  ["hcl tf / state aws","plan이 코드와 실제의 차이를 보여 준다"],
  ["tf state / aws lock","apply는 리소스를 만든 뒤 state를 쓴다"],
  ["manual aws / tf","콘솔에서 고치면 다음 plan이 알려준다"],
  ["tf state / aws","import로 실제 리소스를 코드 아래로"],
  ["eng hcl / tf aws","PR마다 plan, 승인 후 apply"]
 ]},
 "msa-communication-patterns":{accent:"#86e3c8",shots:[
  ["user mono","모든 기능이 한 프로세스 안에 있다"],
  ["user gw / order pay stock","서비스별 배포 단위로 나눈다"],
  ["user gw / order pay stock","동기 호출은 지연이 합해진다"],
  ["user gw / order pay stock","결제 지연이 앞단을 막는다"],
  ["user gw / order pay stock","타임아웃을 줄이고 재시도를 제한한다"],
  ["user gw / breaker order pay","서킷을 열어 즉시 실패시킨다"],
  ["gw order / broker stock","재고 차감은 이벤트로 넘긴다"],
  ["gw order / broker stock","같은 이벤트가 두 번 와도 한 번만 처리"]
 ]},
 "replication-lag-read-your-writes":{accent:"#8fbfe8",shots:[
  ["app router / primary replica","조회는 복제본으로, 쓰기는 원본으로"],
  ["app router / replica primary","방금 쓴 주문을 복제본이 아직 못 받았다"],
  ["app router / primary replica","모든 읽기를 원본으로 돌려 404만 막는다"],
  ["app router / primary replica","쓰기 후 1~2초만 원본, lag 앞에서는 무너진다"],
  ["app router / replica primary","위치를 넘은 복제본에서만 읽는다"],
  ["app primary replica2 / replica","ACK를 받고 나서야 커밋한다"],
  ["app primary replica2 / replica","10초 동안 커밋이 멈추고 그 뒤 async로"],
  ["app replica2 / primary replica","가장 앞선 복제본이 승격, 1.4초는 사라졌다"],
  ["app router replica2 / replica","펜싱 뒤 승격, 읽기는 위치로 확인"]
 ]},
 "online-ddl-expand-contract":{accent:"#c8b6ff",shots:[
  ["ddl db / app shadow","3,000행이면 ALTER는 그냥 문장 하나"],
  ["ddl db / app replica","X 락을 기다리는 동안 조회도 함께 멈춘다"],
  ["ddl / app db","알고리즘 미지정 → COPY로 45분 재작성"],
  ["ddl db shadow / app mon","섀도 테이블에 1,000건씩 복사하며 따라 붙인다"],
  ["ddl shadow / db","RENAME 스왑에도 X 락, 값 변환은 별도"],
  ["app db / ddl shadow","INSTANT로 컬럼 추가, 구·신 컬럼에 같이 쓴다"],
  ["job db / app repl","1,000건 배치 · lag 넘으면 sleep"],
  ["app db / ddl job","읽기 전환 → 검증 → 구 컬럼 DROP"]
 ]},
 "worker-queue-dlq-backoff":{accent:"#8fc7ff",shots:[
  ["api queue worker / db","받기 → 처리 → Delete, 세 동작은 한 덩어리가 아니다"],
  ["queue worker / db","커밋 뒤 삭제 전에 죽으면 30초 뒤 같은 메시지가 다시 온다"],
  ["queue worker / db","FixedBackOff(0, 9) — 간격 0ms로 10번 시도"],
  ["queue worker / retry","재시도 큐에서 기다렸다 다시 — Full Jitter로 흩뿌린다"],
  ["queue / dlq worker","maxReceiveCount를 넘으면 DLQ로 격리"],
  ["dlq mon / worker","적체 0이 아니면 경보, 원문·예외·시도 횟수를 티켓으로"],
  ["worker db / queue","processed_message PK + 상태 전이로 중복 부작용 0"],
  ["api queue worker / db","lease 시간 · 제한된 백오프 · 멱등 소비"]
 ]},
 "event-sourcing-cqrs":{accent:"#e3b97e",shots:[
  ["cmd store","상태는 이벤트를 접어(fold) 만든다 — append만 한다"],
  ["cmd store","(aggregate_id, version) UNIQUE가 같은 버전의 두 번째 append를 막는다"],
  ["cmd store proj","커밋 전 100이 빈칸 — 체크포인트 101 뒤로 누락"],
  ["cmd store proj view / query","CQRS: 프로젝터가 읽기 모델을 upsert, 조회는 테이블만 읽는다"],
  ["cmd store proj view / query","지연 2.4초 — 방금 쓴 주문이 PENDING으로 보인다"],
  ["cmd store proj view / query","체크포인트와 upsert를 한 트랜잭션에 — 재전달도 한 번만"],
  ["cmd store proj view / snap query","매 50개 스냅샷 — 1,200개 복원이 32개로"],
  ["cmd store proj view snap / replay query","position 0부터 리플레이 → 따라잡으면 원자적으로 전환"]
 ]},
 "linux-socket-epoll-tuning":{accent:"#8fd3e8",shots:[
  ["client synq acceptq boss","SYN → SYN 큐(SYN_RECV) → SYN-ACK·ACK → accept 큐 → accept()"],
  ["client synq acceptq boss / mon","accept 큐 가득 → ACK 버림 → 1초·3초 재전송"],
  ["client synq acceptq boss / worker","스레드 1,000개 · select는 1,024개·O(N) 스캔"],
  ["client synq acceptq boss / epoll worker","epoll_ctl로 한 번 등록, epoll_wait은 준비된 fd만"],
  ["client synq acceptq boss / epoll worker","EPOLLET: EAGAIN까지 읽어야 연결이 안 굶는다"],
  ["client / tw","능동 종료는 60초 TIME_WAIT · 임시 포트 28,232개"],
  ["client synq acceptq boss / epoll worker","Boss는 accept, Worker EventLoop은 selector를 돌린다"],
  ["client synq acceptq boss / epoll worker mon","SO_REUSEPORT·지표로 accept 큐와 TIME_WAIT를 본다"]
 ]},
 "postgres-vacuum-bloat-wraparound":{accent:"#9cc8ff",shots:[
  ["heap dead","UPDATE는 옛 버전을 남긴다 — dead tuple과 line pointer"],
  ["heap dead","인덱스 컬럼을 바꾸면 비HOT — fillfactor 100 → 90"],
  ["heap dead vacuum vm","VACUUM이 회수하고 Visibility Map(all-visible)을 세운다"],
  ["autovac vacuum / bloat","50 + 0.2 × 행 — 1,000만 행이면 2,000,050 dead"],
  ["autovac vacuum / bloat","테이블별 0.02·1,000 — 201,000개로 10배 일찍"],
  ["cost autovac vacuum / bloat","비용 200마다 2ms — 조이면 vacuum이 밀린다"],
  ["vacuum bloat","VACUUM FULL은 ACCESS EXCLUSIVE, pg_repack은 온라인"],
  ["vacuum wrap / bloat","freeze를 놓치면 21억에서 쓰기가 멈춘다"]
 ]},
 "innodb-buffer-redo-doublewrite":{accent:"#9cc8ff",shots:[
  ["buf data","16KB 페이지를 Buffer Pool에 — 기본 128MB"],
  ["lru buf / data","풀 스캔은 old 37% 머리 · 1000ms 안엔 young 아님"],
  ["cbuf buf / lru","Change Buffer 8.0 all → 8.4 none · AHI ON → OFF"],
  ["logbuf buf / redo","커밋 → log buffer → redo fsync · flush=1 · sync_binlog=1"],
  ["redo cleaner / dblwr","redo 100MB가 차면 checkpoint가 dirty를 내린다"],
  ["dblwr cleaner / data","doublewrite 먼저 → 데이터 파일 · torn page 사본"],
  ["undo buf / dblwr","UPDATE는 제자리 수정, 옛 값은 undo에 · Read View"],
  ["undo buf / data","긴 트랜잭션이 Read View를 붙잡으면 HLL ↑ · purge 지연"]
 ]},
 "postgres-join-algorithms-big-in":{accent:"#9cc8ff",shots:[
  ["nl orders / cust","10건은 outer 10행 × PK 인덱스 한 번씩 — loops=10"],
  ["nl orders","100만 행이면 인덱스를 100만 번 탐색 — N×M 비용"],
  ["cust hash orders","작은 쪽 Build → 큰 쪽 Probe · 예산 8MB"],
  ["hash tmp","8MB를 넘으면 Batches 4 · temp로 spill"],
  ["sort cust / orders","이미 정렬돼 있으면 투 포인터 · 아니면 Sort"],
  ["semi sub","EXISTS는 Semi · NOT IN에 NULL이 있으면 0행"],
  ["sub orders","OR로 묶이면 Semi Join·인덱스 모두 막힌다"],
  ["inl orders","상수 1만 개 → 9개↑ 해시 SAOP · Bitmap ANY"],
  ["sub hash","$1 배열은 해시가 아니다 → unnest 조인"],
  ["plan hash / semi","Batches·Buffers·Rows Removed를 숫자로 읽는다"]
 ]},
 "postgres-special-indexes":{accent:"#9cc8ff",shots:[
  ["query btree","B-Tree는 앵커드 'foo%'만 — LIKE '%refund%'는 Seq Scan"],
  ["query trgm plan","trigram 3글자 · gin_trgm_ops로 '%refund%' 후보 좁힘"],
  ["jsonb gin","GIN (key, posting list) — jsonb @>를 키 교집합으로"],
  ["jsonb gin","jsonb_path_ops 값+경로 해시 1개 — 작고 특정적, ? 불가"],
  ["gin pending","fastupdate pending list 4MB — 넘치면 즉시 merge 스파이크"],
  ["query gist plan","GiST lossy recheck · EXCLUDE (room =, during &&)"],
  ["query brin plan","BRIN 128페이지 요약 · lossy recheck · 상관도"],
  ["query partial plan","Partial WHERE 함의 · Expression lower(email) 일치"],
  ["plan gin / brin","Index Cond · Recheck · Heap Blocks exact/lossy"]
 ]}
};
/* Isometric illustration set for the Motion Notes 3D view.
   Local coordinates: (0,0) is the centre of the platform top face, -y is up.
   Every object is anchored to the ground (bottom ≈ BASE) or stacks on the part
   below it, so nothing floats. The state colour `c` is used only for emissive
   details (LEDs, screens, cores, rims), so an object keeps the same steel
   material in every state while its glow tells the state. */

const AC = { edge: "#a8c6ea", rim: "#eaf5ff", deep: "#0c1624" };
const BASE = 4;

function r1(n) { return Math.round(n * 10) / 10; }
function pg(pts, fill, extra) { return '<polygon points="' + pts + '" fill="' + fill + '"' + (extra ? " " + extra : "") + "/>"; }
function st(c, o, w) { return 'stroke="' + (c || AC.edge) + '" stroke-opacity="' + (o == null ? .5 : o) + '" stroke-width="' + (w || 1) + '" stroke-linejoin="round"'; }
function sr(c, o, w) { return 'stroke="' + (c || AC.edge) + '" stroke-opacity="' + (o == null ? .5 : o) + '" stroke-width="' + (w || 1) + '" fill="none" stroke-linecap="round"'; }

function artDefs() {
  return '<linearGradient id="isoTop" x1=".08" y1="0" x2=".6" y2="1">' +
      '<stop offset="0" stop-color="#c2d8f4"/><stop offset=".45" stop-color="#84a3cb"/><stop offset="1" stop-color="#5b7ca4"/></linearGradient>' +
    '<linearGradient id="isoLeft" x1="0" y1="0" x2=".45" y2="1">' +
      '<stop offset="0" stop-color="#54739a"/><stop offset="1" stop-color="#2c4462"/></linearGradient>' +
    '<linearGradient id="isoRight" x1="0" y1="0" x2=".4" y2="1">' +
      '<stop offset="0" stop-color="#3a5878"/><stop offset="1" stop-color="#1a2c42"/></linearGradient>' +
    '<linearGradient id="isoMetal" x1="0" y1="0" x2=".3" y2="1">' +
      '<stop offset="0" stop-color="#e6f1fd"/><stop offset=".5" stop-color="#93aed0"/><stop offset="1" stop-color="#4b6683"/></linearGradient>' +
    '<linearGradient id="isoGlass" x1=".15" y1="0" x2=".55" y2="1">' +
      '<stop offset="0" stop-color="#e9f4ff"/><stop offset=".4" stop-color="#a2c7ec"/><stop offset="1" stop-color="#40688c"/></linearGradient>' +
    '<linearGradient id="isoGlassDark" x1=".15" y1="0" x2=".55" y2="1">' +
      '<stop offset="0" stop-color="#c3ddf8"/><stop offset=".55" stop-color="#4d7298"/><stop offset="1" stop-color="#1c2f47"/></linearGradient>' +
    '<linearGradient id="isoDeep" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#1d3149"/><stop offset="1" stop-color="#0b1624"/></linearGradient>' +
    '<linearGradient id="isoPlate" x1=".2" y1="0" x2=".55" y2="1">' +
      '<stop offset="0" stop-color="#4f6f98"/><stop offset="1" stop-color="#27394f"/></linearGradient>' +
    '<linearGradient id="isoPlateSide" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#21334b"/><stop offset="1" stop-color="#0d1927"/></linearGradient>' +
    '<linearGradient id="isoPaper" x1="0" y1="0" x2=".4" y2="1">' +
      '<stop offset="0" stop-color="#f4f9ff"/><stop offset="1" stop-color="#acc6e2"/></linearGradient>' +
    '<radialGradient id="isoSphere" cx=".34" cy=".26" r=".9">' +
      '<stop offset="0" stop-color="#ecf6ff"/><stop offset=".4" stop-color="#93b6dc"/><stop offset="1" stop-color="#1e3451"/></radialGradient>' +
    '<radialGradient id="isoDome" cx=".38" cy=".2" r=".95">' +
      '<stop offset="0" stop-color="#e0effe"/><stop offset=".5" stop-color="#8badcf"/><stop offset="1" stop-color="#2d4766"/></radialGradient>' +
    '<filter id="isoGlow" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="4.5"/></filter>' +
    '<filter id="isoGlowL" x="-90%" y="-90%" width="280%" height="280%"><feGaussianBlur stdDeviation="9"/></filter>';
}

/* --- primitives ------------------------------------------------------- */

function bx(w, d, y, h, o) {
  o = o || {};
  const s = st(o.edge || AC.edge, o.so == null ? .45 : o.so, o.sw || 1);
  return pg("0," + r1(y - d) + " " + r1(w) + "," + r1(y) + " 0," + r1(y + d) + " " + r1(-w) + "," + r1(y), o.top || "url(#isoTop)", s) +
    pg(r1(-w) + "," + r1(y) + " 0," + r1(y + d) + " 0," + r1(y + d + h) + " " + r1(-w) + "," + r1(y + h), o.left || "url(#isoLeft)", s) +
    pg("0," + r1(y + d) + " " + r1(w) + "," + r1(y) + " " + r1(w) + "," + r1(y + h) + " 0," + r1(y + d + h), o.right || "url(#isoRight)", s);
}

/* a box standing on the ground: bottom edge sits at `bottom` */
function bxg(w, d, h, bottom, o) { return bx(w, d, (bottom == null ? BASE : bottom) - d - h, h, o); }

function rim(w, d, y, op) {
  return '<path d="M' + r1(-w) + " " + r1(y) + " L0 " + r1(y - d) + '" ' + sr(AC.rim, op == null ? .5 : op, 1.15) + "/>";
}

/* thin lines on the right face, parallel to its top edge */
function slots(w, d, y, h, n, c, op) {
  let s = "", a = Math.max(4, w * .16);
  for (let i = 1; i <= n; i++) {
    const k = h * i / (n + 1);
    s += '<path d="M' + r1(a) + " " + r1(y + d - d * a / w + k) + " L" + r1(w - a) + " " + r1(y + d * a / w + k) + '" ' + sr(c || AC.edge, op || .3, 1.1) + "/>";
  }
  return s;
}

/* a line on the top face at a fixed x */
function topLine(w, d, y, x, c, op, inset) {
  const t = Math.min(Math.abs(x), w), k = d * t / w, i = inset || 0;
  return '<path d="M' + r1(x) + " " + r1(y - k + i) + " L" + r1(x) + " " + r1(y + k - i) + '" ' + sr(c || AC.edge, op || .22, 1) + "/>";
}

function led(x, y, c, r) {
  return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + (r || 2) + '" fill="' + c + '"/>' +
    '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + (r || 2) * 2.6 + '" fill="' + c + '" opacity=".38" filter="url(#isoGlow)"/>';
}

/* vertical panel standing on a point: bottom-left (x,y) */
function panel(x, y, w, h, fill, edge, op) {
  return pg(r1(x) + "," + r1(y) + " " + r1(x + w) + "," + r1(y - w * .5) + " " + r1(x + w) + "," + r1(y - w * .5 - h) + " " + r1(x) + "," + r1(y - h),
    fill, st(edge || AC.edge, op == null ? .55 : op, 1));
}

function cubeAt(x, y, w, d, h, o) {
  return '<g transform="translate(' + r1(x) + "," + r1(y) + ')">' + bx(w, d, -d - h, h, o) + rim(w, d, -d - h, .35) + "</g>";
}

/* soft shadow + warm contact glow under the object */
function ground(c, rx, ry, cy) {
  return '<g class="iso-contact"><ellipse cx="0" cy="' + r1(cy == null ? BASE - 2 : cy) + '" rx="' + r1(rx || 24) + '" ry="' + r1(ry || 9) + '" fill="#070d16" opacity=".55"/>' +
    '<ellipse cx="0" cy="' + r1(cy == null ? BASE - 2 : cy) + '" rx="' + r1((rx || 24) * 1.5) + '" ry="' + r1((ry || 9) * 2.1) + '" fill="' + c + '" opacity=".12" filter="url(#isoGlow)"/></g>';
}

function platform(c) {
  const R = 50, D = 25, T = 7;
  return '<ellipse cy="11" rx="54" ry="16" fill="#060b13" opacity=".6"/>' +
    pg("0," + (-D) + " " + R + ",0 0," + D + " " + (-R) + ",0", "url(#isoPlate)", st("#b6d2f2", .34, 1)) +
    pg((-R) + ",0 0," + D + " 0," + (D + T) + " " + (-R) + "," + T, "url(#isoPlateSide)", st("#b6d2f2", .2, 1)) +
    pg("0," + D + " " + R + ",0 " + R + "," + T + " 0," + (D + T), "#0e1a28", st("#b6d2f2", .13, 1)) +
    '<path d="M' + (-R + 11) + " 3 L0 " + (-D + 4) + " L" + (R - 11) + " 3\" " + sr(c, .32, 1.1) + "/>" +
    '<ellipse cy="0" rx="20" ry="8" fill="' + c + '" opacity=".16" filter="url(#isoGlow)"/>';
}

/* --- object illustrations --------------------------------------------- */

function artServer(c) {
  const w = 31, d = 13, h = 54, y = BASE - d - h;
  let s = '';
  s += ground(c, 26, 8);
  s += bx(w, d, y, h);
  s += rim(w, d, y, .55);
  s += '<path d="M' + (-w) + " " + (y + 3) + " L" + (-w) + " " + (y + h) + '" ' + sr(c, .55, 2) + "/>";
  s += '<path d="M' + (-w) + " " + y + " L" + (-w) + " " + (y + h) + '" ' + sr("#dbeaff", .2, 1) + "/>";
  for (let i = 0; i < 3; i++) {
    const y0 = y + 5 + i * 16, bh = 12, a = 6;
    s += pg(r1(a) + "," + r1(y0 + d - d * a / w) + " " + r1(w - a) + "," + r1(y0 + d * a / w) + " " + r1(w - a) + "," + r1(y0 + bh + d * a / w) + " " + r1(a) + "," + r1(y0 + d - d * a / w + bh),
      "url(#isoDeep)", 'opacity=".6" stroke="' + c + '" stroke-opacity=".26" stroke-width="1"');
    s += '<path d="M' + (a + 3) + " " + r1(y0 + d - d * a / w + 4) + " L" + (w - a - 8) + " " + r1(y0 + d * a / w + 4) + '" ' + sr("#cfe4ff", .22, 1) + "/>";
    s += '<path d="M' + (a + 3) + " " + r1(y0 + d - d * a / w + 7) + " L" + (w - a - 12) + " " + r1(y0 + d * a / w + 7) + '" ' + sr("#cfe4ff", .15, 1) + "/>";
    s += led(w - a - 2.5, y0 + d * a / w + 4.5, c, 1.9);
  }
  s += topLine(w, d, y, -12, "#e6f2ff", .3, 3) + topLine(w, d, y, 9, "#e6f2ff", .22, 3);
  return s;
}

function artDatabase(c) {
  const rx = 25, ry = 10, h = 17, ys = [-13, -34, -55];
  let s = '';
  s += ground(c, 26, 9);
  ys.forEach(function (y) {
    s += '<path d="M' + (-rx) + " " + y + " L" + (-rx) + " " + (y + h) + " A" + rx + " " + ry + " 0 0 0 " + rx + " " + (y + h) + " L" + rx + " " + y + ' Z" fill="url(#isoLeft)" ' + st(AC.edge, .45) + "/>";
    s += '<path d="M' + rx + " " + y + " L" + rx + " " + (y + h) + " A" + rx + " " + ry + " 0 0 1 0 " + (y + h) + ' Z" fill="url(#isoRight)" opacity=".62"/>';
    s += '<path d="M' + (-rx) + " " + y + " L" + (-rx) + " " + (y + h) + '" ' + sr("#cbe2ff", .2, 1) + "/>";
    s += '<ellipse cx="0" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="url(#isoTop)" ' + st(AC.edge, .55) + "/>";
    s += '<ellipse cx="0" cy="' + y + '" rx="' + (rx - 6) + '" ry="' + (ry - 2.5) + '" ' + sr(c, .5, 1.2) + "/>";
    s += '<ellipse cx="0" cy="' + (y + h) + '" rx="' + rx + '" ry="' + ry + '" ' + sr("#cbe2ff", .1, 1) + "/>";
    s += '<path d="M' + (-rx + 1) + " " + (y + 7) + " A" + rx + " " + ry + " 0 0 0 " + (rx - 1) + " " + (y + 7) + '" ' + sr(c, .28, 2) + "/>";
  });
  return s;
}

function artCache(c) {
  let s = '';
  s += ground(c, 27, 9);
  const w = 30, d = 15, h = 6, y = BASE - d - h;
  s += bx(w, d, y, h, { top: "url(#isoDeep)", so: .4 });
  s += rim(w, d, y, .4);
  s += slots(w, d, y, h, 1, AC.edge, .18);
  const mw = 22, md = 11, mh = 17, my = y - md - mh;
  s += bx(mw, md, my, mh);
  s += rim(mw, md, my, .55);
  s += '<path d="M' + (-mw) + " " + (my + 3) + " L" + (-mw) + " " + (my + mh) + '" ' + sr(c, .5, 1.8) + "/>";
  s += slots(mw, md, my, mh, 2, c, .22);
  s += topLine(mw, md, my, -8, "#e6f2ff", .3, 2) + topLine(mw, md, my, 8, "#e6f2ff", .22, 2);
  // bolt badge on the front face
  const by = my + 4;
  s += pg("0," + (by - 1) + " " + (mw - 4) + "," + (by + md * .78) + " 0," + (by + md * 1.55) + " 4," + (by + md * .78), c, 'opacity=".12"');
  s += '<path d="M' + (mw * .62) + " " + (by + 3) + " L" + (mw * .3) + " " + (by + 8) + " L" + (mw * .5) + " " + (by + 8) + " L" + (mw * .36) + " " + (by + 13) +
    " L" + (mw * .68) + " " + (by + 6.5) + " L" + (mw * .48) + " " + (by + 6.5) + ' Z" fill="' + c + '" opacity=".95"/>';
  s += '<path d="M' + (mw * .62) + " " + (by + 3) + " L" + (mw * .3) + " " + (by + 8) + " L" + (mw * .5) + " " + (by + 8) + " L" + (mw * .36) + " " + (by + 13) +
    " L" + (mw * .68) + " " + (by + 6.5) + " L" + (mw * .48) + " " + (by + 6.5) + ' Z" fill="' + c + '" opacity=".5" filter="url(#isoGlow)"/>';
  s += led(w - 6, y + 3, c, 1.7);
  return s;
}

function artChip(c) {
  let s = '';
  s += ground(c, 25, 8);
  const w = 27, d = 14, h = 6, y = BASE - d - h;
  s += bx(w, d, y, h, { top: "url(#isoDeep)", so: .4 });         // board
  s += rim(w, d, y, .35);
  const pw = 22, pd = 11, ph = 13, py = y - pd - ph;
  for (let i = -2; i <= 2; i++) {                                  // pins
    const px = i * 8.4, k = pd * Math.min(Math.abs(px), pw) / pw;
    s += '<path d="M' + px + " " + r1(py + pd + ph - 1 - k + 2) + " L" + px + " " + r1(y + d * Math.abs(px) / w) + '" ' + sr("#cfe4ff", .33, 1.8) + "/>";
  }
  s += bx(pw, pd, py, ph);                                         // package
  s += rim(pw, pd, py, .55);
  s += '<path d="M' + (-pw) + " " + (py + 3) + " L" + (-pw) + " " + (py + ph) + '" ' + sr(c, .45, 1.8) + "/>";
  s += slots(pw, pd, py, ph, 2, AC.edge, .16);
  [[-15, py + 5], [-15, py + 9], [15, py + 5], [15, py + 9], [-7, py - 3], [7, py - 3]].forEach(function (p) {
    s += '<circle cx="' + p[0] + '" cy="' + r1(p[1]) + '" r="1.4" fill="' + c + '" opacity=".7"/>';
  });
  const dw = 11, dd = 5.5, dh = 4, dy = py - dd - dh;              // die
  s += bx(dw, dd, dy, dh, { top: "url(#isoMetal)", so: .55 });
  s += '<ellipse cx="0" cy="' + r1(dy) + '" rx="10" ry="5" fill="' + c + '" opacity=".38" filter="url(#isoGlow)"/>';
  s += '<ellipse cx="0" cy="' + r1(dy) + '" rx="6" ry="2.8" ' + sr(c, .9, 1.5) + "/>";
  s += '<path d="M-6 ' + r1(dy + 1) + " L-14 " + r1(py + 2) + '" ' + sr(c, .5, 1) + "/>";
  s += '<path d="M6 ' + r1(dy + 1) + " L14 " + r1(py + 2) + '" ' + sr(c, .5, 1) + "/>";
  return s;
}

function artTable(c) {
  let s = '';
  s += ground(c, 28, 9);
  const layers = [[4, 30], [-3, 27], [-10, 24]];   // [bottom, half width]
  const d = 13, th = 6;
  layers.forEach(function (l, i) {
    const w = l[1], bt = l[0], y = bt - d - th;
    s += '<ellipse cx="0" cy="' + r1(bt + 1) + '" rx="' + r1(w * .9) + '" ry="' + r1(d * .5) + '" fill="#060d16" opacity=".4"/>';
    s += bx(w, d, y, th, { top: i === 2 ? "url(#isoTop)" : "url(#isoLeft)", so: i === 2 ? .55 : .4 });
    s += '<path d="M' + (-w) + " " + y + " L0 " + (y - d) + " L" + w + " " + y + '" ' + sr(i === 2 ? AC.rim : "#cbe2ff", i === 2 ? .55 : .25, 1.1) + "/>";
    s += '<path d="M' + (-w) + " " + y + " L" + (-w) + " " + (y + th) + '" ' + sr(c, .35, 1.4) + "/>";
  });
  const w = 24, bt = -10, y = bt - d - th;
  s += topLine(w, d, y, -w * .58, "#f0f8ff", .35, 3) + topLine(w, d, y, -w * .1, "#f0f8ff", .22, 3) + topLine(w, d, y, w * .38, "#f0f8ff", .22, 3);
  s += '<path d="M' + (-w + 5) + " " + r1(y - d + 6) + " L" + (w - 6) + " " + r1(y + 1) + '" ' + sr(c, .9, 2.6) + "/>";
  s += '<path d="M' + (-w + 5) + " " + r1(y - d + 9) + " L" + (-2) + " " + r1(y + 5) + '" ' + sr("#e6f2ff", .3, 1.2) + "/>";
  return s;
}

function artQueue(c) {
  const w = 34, d = 11, h = 7, y = BASE - d - h;
  let s = '';
  s += ground(c, 34, 8);
  s += bx(w, d, y, h, { top: "url(#isoDeep)" });
  for (let i = -3; i <= 3; i++) s += topLine(w, d, y, i * 8.5, "#cfe4ff", .2, 3);
  s += rim(w, d, y, .4);
  s += '<ellipse cx="' + (w - 6) + '" cy="' + (y + 4) + '" rx="4" ry="3.4" fill="url(#isoMetal)" ' + st(AC.edge, .4) + "/>";
  s += '<ellipse cx="' + (-w + 6) + '" cy="' + (y + d - 1) + '" rx="3.4" ry="2.8" fill="url(#isoMetal)" ' + st(AC.edge, .3) + "/>";
  s += slots(w, d, y, h, 2, AC.edge, .2);
  [[-18, 6.5], [-2, 6], [15, 6.5]].forEach(function (b, i) {
    s += cubeAt(b[0], y, b[1], 4, b[1], { top: i === 1 ? "url(#isoMetal)" : "url(#isoTop)" });
    s += '<circle cx="' + b[0] + '" cy="' + r1(y - b[1] * 1.5) + '" r="1.6" fill="' + c + '" opacity=".85"/>';
  });
  s += '<path d="M-26 -46 L12 -46" ' + sr(c, .85, 2.4) + "/>";
  s += '<path d="M8 -51 L17 -46 L8 -41" ' + sr(c, .85, 2.4) + "/>";
  s += '<path d="M-24 -46 L10 -46" ' + sr(c, .3, 7) + "/>";
  return s;
}

function artGlobe(c) {
  let s = '';
  s += ground(c, 20, 7);
  s += bxg(15, 8, 5, BASE, { top: "url(#isoDeep)" });
  s += '<path d="M-4 -9 L-4 -19 L4 -19 L4 -9" fill="url(#isoMetal)" ' + st(AC.edge, .3) + "/>";
  s += '<circle cx="0" cy="-40" r="21" fill="url(#isoSphere)" ' + st("#cfe6ff", .5) + "/>";
  s += '<ellipse cx="0" cy="-40" rx="7.5" ry="21" ' + sr("#dceeff", .32, 1) + "/>";
  s += '<ellipse cx="0" cy="-40" rx="15" ry="21" ' + sr("#dceeff", .2, 1) + "/>";
  s += '<path d="M-20.5 -46 L20.5 -46" ' + sr("#dceeff", .26, 1) + "/>";
  s += '<path d="M-21 -40 L21 -40" ' + sr("#dceeff", .18, 1) + "/>";
  s += '<path d="M-13 -53 A21 21 0 0 1 11 -56" ' + sr("#ffffff", .55, 1.4) + "/>";
  s += '<ellipse cx="0" cy="-40" rx="29" ry="8.5" transform="rotate(-18 0 -40)" ' + sr(c, .5, 1.3) + "/>";
  s += '<circle cx="23" cy="-46.5" r="2.4" fill="' + c + '"/><circle cx="-23" cy="-33.5" r="1.8" fill="' + c + '" opacity=".8"/>';
  return s;
}

function artCloud(c) {
  let s = '';
  s += ground(c, 26, 8);
  const w = 29, d = 15, h = 6, y = BASE - d - h;
  s += bx(w, d, y, h);
  s += rim(w, d, y, .4);
  s += slots(w, d, y, h, 1, AC.edge, .2);
  s += led(23, y + 3.5, c, 1.8);
  s += '<path d="M' + (-w) + " " + y + " L" + (-w) + " " + (y + h) + '" ' + sr(c, .5, 1.6) + "/>";
  // data pool on the bay, then the cloud resting over it
  s += '<ellipse cx="0" cy="' + y + '" rx="17" ry="7" fill="' + c + '" opacity=".3" filter="url(#isoGlow)"/>';
  s += '<ellipse cx="0" cy="' + y + '" rx="13" ry="5" ' + sr(c, .55, 1) + "/>";
  s += '<circle cx="-13" cy="-38" r="11" fill="url(#isoDome)" ' + st("#d5e8ff", .45) + "/>";
  s += '<circle cx="2" cy="-46" r="15" fill="url(#isoDome)" ' + st("#d5e8ff", .45) + "/>";
  s += '<circle cx="17" cy="-37" r="10" fill="url(#isoDome)" ' + st("#d5e8ff", .45) + "/>";
  s += '<path d="M-24 -30 C-24 -22 -12 -19 -6 -23 L14 -23 C20 -19 28 -23 27 -30 Z" fill="url(#isoDome)" ' + st("#d5e8ff", .4) + "/>";
  s += '<path d="M-21 -34 C-15 -43 -5 -40 -1 -35" ' + sr("#ffffff", .45, 1.6) + "/>";
  s += '<path d="M6 -42 C12 -49 20 -45 21 -39" ' + sr("#ffffff", .35, 1.4) + "/>";
  s += '<path d="M-14 -26 L-14 -21" ' + sr(c, .5, 1.8) + "/>" + '<path d="M2 -26 L2 -18" ' + sr(c, .8, 2.2) + "/>" + '<path d="M14 -26 L14 -21" ' + sr(c, .5, 1.8) + "/>";
  return s;
}

function artShield(c) {
  let s = '';
  s += ground(c, 28, 9);
  const w = 30, d = 16, h = 12, y = BASE - d - h;
  s += bx(w, d, y, h);
  s += rim(w, d, y, .4);
  s += slots(w, d, y, h, 2, AC.edge, .2);
  for (let i = 0; i < 4; i++) {
    s += '<rect x="' + r1(-19 + i * 9.5) + '" y="' + r1(y + 3 + i * 3.9) + '" width="5.5" height="2.2" rx="1" fill="#0b1624" ' + st(c, .4) + "/>";
  }
  s += led(24, y + 3.5, c, 1.8);
  s += '<path d="M20 ' + (y - 6) + " L26 " + (y - 20) + '" ' + sr("#cfe4ff", .38, 1.6) + "/>" + '<circle cx="26" cy="' + (y - 21) + '" r="2" fill="' + c + '"/>';
  // shield badge floating above the router
  s += '<path d="M0 -70 C6 -66 13 -64 19 -62 C19 -49 12 -40 0 -34 C-12 -40 -19 -49 -19 -62 C-13 -64 -6 -66 0 -70 Z" fill="url(#isoGlass)" ' + st("#e2f0ff", .6, 1.2) + "/>";
  s += '<path d="M0 -70 C6 -66 13 -64 19 -62 C19 -49 12 -40 0 -34 L0 -70 Z" fill="#1d3350" opacity=".22"/>';
  s += '<path d="M-8 -55 L-2 -48 L9 -60" ' + sr("#0e2033", .5, 3.4) + "/>";
  s += '<path d="M-8 -55 L-2 -48 L9 -60" ' + sr("#f2f9ff", .95, 1.9) + "/>";
  s += '<path d="M13 -30 L19 -24" ' + sr(c, .6, 1.8) + "/><path d=\"M-13 -30 L-19 -24\" " + sr(c, .6, 1.8) + "/>";
  return s;
}

function artLock(c) {
  let s = '';
  s += ground(c, 22, 8);
  s += bxg(19, 10, 5, BASE);
  const w = 14, d = 8.5, h = 24, y = -38;
  s += '<path d="M-8 ' + (y - 1) + " L-8 " + (y - 12) + " A8 8 0 0 1 8 " + (y - 12) + " L8 " + (y - 1) + '" ' + sr("#31465f", .9, 6.5) + "/>";
  s += '<path d="M-8 ' + (y - 1) + " L-8 " + (y - 12) + " A8 8 0 0 1 8 " + (y - 12) + " L8 " + (y - 1) + '" ' + sr("url(#isoMetal)", .95, 3) + "/>";
  s += bx(w, d, y, h);
  s += rim(w, d, y, .55);
  s += '<path d="M' + (-w) + " " + (y + 2) + " L" + (-w) + " " + (y + h) + '" ' + sr("#dcecff", .2, 1) + "/>";
  s += slots(w, d, y, h, 2, AC.edge, .14);
  s += '<circle cx="0" cy="' + (y + 9) + '" r="4" fill="' + c + '"/>';
  s += '<path d="M0 ' + (y + 12) + " L0 " + (y + 18) + '" ' + sr(c, .9, 2.4) + "/>";
  s += '<circle cx="0" cy="' + (y + 9) + '" r="8" fill="' + c + '" opacity=".42" filter="url(#isoGlow)"/>';
  return s;
}

function artBell(c) {
  let s = '';
  s += ground(c, 20, 7);
  s += bxg(20, 11, 5, BASE);
  s += '<path d="M-17 -15 C-17 -35 -9 -49 0 -49 C9 -49 17 -35 17 -15 Z" fill="url(#isoDome)" ' + st("#d5e8ff", .5) + "/>";
  s += '<path d="M0 -49 C9 -49 17 -35 17 -15 L0 -15 Z" fill="#1d3350" opacity=".18"/>';
  s += '<ellipse cx="0" cy="-15" rx="17" ry="6" fill="url(#isoTop)" ' + st("#d5e8ff", .5) + "/>";
  s += '<path d="M-15 -19 C-10 -25 10 -25 15 -19" ' + sr(c, .8, 2) + "/>";
  s += '<circle cx="0" cy="-8" r="3.2" fill="url(#isoMetal)" ' + st(AC.edge, .5) + "/>";
  s += '<path d="M-24 -44 C-28 -38 -28 -30 -24 -24" ' + sr(c, .55, 2) + "/>";
  s += '<path d="M24 -44 C28 -38 28 -30 24 -24" ' + sr(c, .55, 2) + "/>";
  s += '<circle cx="0" cy="-55" r="2.2" fill="' + c + '"/>';
  return s;
}

function artTray(c) {
  let s = '';
  s += ground(c, 26, 8);
  const w = 29, d = 15, h = 9, y = BASE - d - h;
  s += bx(w, d, y, h);
  s += rim(w, d, y, .45);
  s += pg("0," + r1(y - d + 4) + " " + (w - 5) + "," + r1(y) + " 0," + r1(y + d - 4) + " " + (-w + 5) + "," + r1(y),
    "#08121e", 'opacity=".85" stroke="' + c + '" stroke-opacity=".3" stroke-width="1"');
  s += slots(w, d, y, h, 2, AC.edge, .22);
  s += panel(-11, y - 1, 19, 21, "url(#isoPaper)", "#ffffff", .6);
  s += '<path d="M-6 ' + (y - 8) + " L5 " + (y - 13) + '" ' + sr("#48668c", .5, 1.2) + "/>" + '<path d="M-6 ' + (y - 4) + " L7 " + (y - 10) + '" ' + sr("#48668c", .36, 1.2) + "/>" + '<path d="M-6 ' + y + " L1 " + (y - 3) + '" ' + sr("#48668c", .28, 1.2) + "/>";
  s += '<path d="M2 -50 L2 -60" ' + sr(c, .9, 2.4) + "/>" + '<path d="M-3 -56 L2 -63 L7 -56" ' + sr(c, .9, 2.4) + "/>";
  return s;
}

function artRefresh(c) {
  let s = '';
  s += ground(c, 20, 7);
  s += bxg(17, 10, 7, BASE, { top: "url(#isoDeep)" });
  s += '<path d="M-5 -14 L-5 -25 L5 -25 L5 -14" fill="url(#isoMetal)" ' + st(AC.edge, .35) + "/>";
  s += '<ellipse cx="0" cy="-40" rx="21" ry="12.5" ' + sr("#31465f", .9, 6) + "/>";
  s += '<ellipse cx="0" cy="-40" rx="21" ry="12.5" ' + sr("url(#isoMetal)", .85, 1.8) + "/>";
  s += '<path d="M-19 -46 A21 12.5 0 0 1 6 -52.3" ' + sr(c, .95, 3) + "/>";
  s += '<path d="M19 -34 A21 12.5 0 0 1 -6 -27.7" ' + sr(c, .95, 3) + "/>";
  s += '<path d="M10 -55 L5 -52 L8 -46" ' + sr(c, .95, 2.4) + "/>";
  s += '<path d="M-10 -25 L-5 -28 L-8 -34" ' + sr(c, .95, 2.4) + "/>";
  s += '<circle cx="0" cy="-40" r="5" fill="' + c + '" opacity=".32" filter="url(#isoGlow)"/>';
  s += '<circle cx="0" cy="-40" r="2.4" fill="' + c + '"/>';
  return s;
}

function personFigure(jacket) {
  const edge=' stroke="#e5ecf8" stroke-width="1.3" stroke-linejoin="round"';
  return '<ellipse cy="-3" rx="19" ry="6" fill="#07111f" opacity=".63"/>'+
    '<path class="person-legs" d="M-11 -25H12L11 -7Q10 -3 14 -2V1H4Q1 1 1 -3L0 -18 -3 -4Q-4 1 -7 1H-16v-3l4 -5Z" fill="#445570"'+edge+'/>'+
    '<path d="M-17 -40q3 -5 11 -6h13q9 0 12 7l5 16q0 4 -5 5l-5 -2 -3 -12 2 14h-26l1 -14 -3 12q-7 4 -10 -2Z" fill="'+jacket+'"'+edge+'/>'+
    '<path d="M-23 -24q-3 7 2 8l4 -2 2 -6m33 0 1 6q6 3 6 -4l-1 -3" fill="#e4b99b" stroke="#f5decc" stroke-width="1.1"/>'+
    '<rect x="-5" y="-48" width="10" height="7" rx="3" fill="#d9ac93"/>'+
    '<circle cx="0" cy="-55" r="10.5" fill="#e8bfa4" stroke="#f8e6d0" stroke-width="1.45"/>'+
    '<path d="M-10 -55q-3 -9 6 -11q7 -2 12 4l2 4q-6 -1 -13 -4q-3 4 -7 7Z" fill="#374256"/>'+
    '<path d="M3 -54h.6m4 0h.6" stroke="#504052" stroke-width="1.7" stroke-linecap="round"/>'+
    '<path d="M0 -43v16m-9 -7h4" fill="none" stroke="#e7fff8" opacity=".45" stroke-width="1.4"/>';
}
function artUser() { return personFigure("#58b9a4"); }
function artPeople() {
  return '<g transform="translate(-21,-12) scale(.64)">'+personFigure("#96a9ea")+'</g>'+
    '<g transform="translate(22,-10) scale(.66)">'+personFigure("#dc9d6b")+'</g>'+
    '<g transform="scale(.84)">'+personFigure("#5cbcad")+'</g>';
}
function artCustodian() {
  return '<g transform="translate(-8,0) scale(.86)">'+personFigure("#7797cc")+'</g>'+
    '<g transform="translate(21,-22) scale(.64)"><path d="M-7 -6h29v7h-6v5h-5v-5h-18" fill="#e9b964" stroke="#ffe4a5" stroke-width="2"/>'+
    '<circle cx="-10" cy="-3" r="9" fill="#e9b964" stroke="#ffe4a5" stroke-width="2"/><circle cx="-11" cy="-3" r="3.4" fill="#443323"/></g>';
}
function artBot(c) {
  return ground(c,28,10)+
    '<path d="M-15 -23v13q0 8 14 9 15 0 16-9v-13Z" fill="url(#isoPlate)" stroke="#bddbf2" stroke-width="1.2"/>'+
    '<path d="M-24 -30v11m48 -11v11" stroke="#c2d5eb" stroke-width="6" stroke-linecap="round"/>'+
    '<path d="M-20 -46L-8 -55H16L25 -47 20 -37Z" fill="url(#isoTop)" stroke="#d8edff" stroke-width="1.25"/>'+
    '<path d="M19 -48l7 1v16l-8 7Z" fill="url(#isoRight)" stroke="#b9d6ed" stroke-width="1.25"/>'+
    '<rect x="-23" y="-47" width="44" height="26" rx="8" fill="url(#isoGlassDark)" stroke="#e1f2fb" stroke-width="1.5"/>'+
    '<rect x="-17" y="-42" width="31" height="15" rx="6" fill="#10263a"/>'+
    '<circle cx="-10" cy="-35" r="3" fill="#a1f4d4"/><circle cx="6" cy="-35" r="3" fill="#a1f4d4"/>'+
    '<path d="M-4 -30h4M2 -55v-7" fill="none" stroke="#b9f5e2" stroke-width="2" stroke-linecap="round"/>'+
    '<circle cx="2" cy="-63" r="3" fill="'+c+'"/><path d="M-4 -12h8" stroke="#9af2dd" stroke-width="2.5" stroke-linecap="round"/>';
}
function artSearch(c) {
  return ground(c,25,8)+
    '<path d="M7 -24l21 23" stroke="#a4c4df" stroke-width="11" stroke-linecap="round"/>'+
    '<path d="M11 -21l16 18" stroke="#e3f1fa" stroke-width="2.5" stroke-linecap="round"/>'+
    '<ellipse cx="-9" cy="-39" rx="20" ry="21" transform="rotate(-18 -9 -39)" fill="#2a6c82" stroke="#e3eff8" stroke-width="5"/>'+
    '<path d="M-23 -39q3 -12 14 -12" fill="none" stroke="#a9f2db" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M-15 -38h14m-14 7h10" stroke="#cbe3ed" stroke-width="2" stroke-linecap="round"/>';
}
function artDocument(c) {
  return ground(c,25,9)+
    '<path d="M-18 4V-58H9l12 13V2l-7 5Z" fill="url(#isoGlassDark)" stroke="#aebed4" stroke-width="1.4"/>'+
    '<path d="M-23 0v-59H5l13 13V0Z" fill="#dce9f5" stroke="#f0f5ff" stroke-width="1.4"/>'+
    '<path d="M5 -59v13h13" fill="#8faccc" stroke="#f0f5ff" stroke-width="1.1"/>'+
    '<path d="M-16 -38h24m-24 8h27m-27 8h19m-19 8h24" stroke="#527197" stroke-width="2.4" stroke-linecap="round"/>'+
    '<path d="M-16 -8h12" stroke="'+c+'" stroke-width="3" stroke-linecap="round"/>';
}
function artIndex(c) {
  return ground(c,29,10)+
    '<path d="M-28 -13V-41H-7l5 -8h20q9 0 9 8v38l-8 6Z" fill="url(#isoGlassDark)" stroke="#d9e5f6" stroke-width="1.4"/>'+
    '<path d="M-19 -21v-21H18v20m-27 1v-26h18v26" fill="#dbe8f4" stroke="#8da7c7" stroke-width="1.2"/>'+
    '<path d="M-33 -8l6 -25h56L22 0-26 2Z" fill="url(#isoTop)" stroke="#deedf9" stroke-width="1.4"/>'+
    '<path d="M-12 -18H9v10h-21Z" fill="#20324b" stroke="#b7cbeb" stroke-width="1.4"/>'+
    '<path d="M-8 -13H5" stroke="'+c+'" stroke-width="2"/>';
}
function artChecklist(c) {
  return ground(c,28,9)+
    '<rect x="-22" y="-54" width="44" height="57" rx="5" fill="#456278" stroke="#cfdeee" stroke-width="1.5"/>'+
    '<rect x="-17" y="-48" width="34" height="45" rx="3" fill="#e3eef9"/>'+
    '<rect x="-8" y="-58" width="16" height="10" rx="3" fill="#8ba5c8" stroke="#f0f5ff" stroke-width="1.35"/>'+
    '<path d="M-12 -34l3 3 5 -6m-8 13 3 3 5 -6m-8 13 3 3 5 -6" fill="none" stroke="#148063" stroke-width="2" stroke-linecap="round"/>'+
    '<path d="M1 -34h10M1 -24h10M1 -14h10" fill="none" stroke="#6783a1" stroke-width="2" stroke-linecap="round"/>';
}
function artSlider(c) {
  return ground(c,27,9)+
    '<rect x="-24" y="-48" width="50" height="49" rx="6" fill="url(#isoRight)" stroke="#d5e6fb" stroke-width="1.4"/>'+
    '<path d="M-16 -36h34m-34 12h34m-34 12h34" stroke="#9dbedb" stroke-width="2"/>'+
    '<circle cx="-4" cy="-36" r="4.8" fill="#f4c780"/><circle cx="10" cy="-24" r="4.8" fill="'+c+'"/><circle cx="-9" cy="-12" r="4.8" fill="#a4d4f4"/>';
}
function artWorker(c) {
  const cog=Array.from({length:32},(_,i)=>{
    const a=i*Math.PI/16,r=i%4===0||i%4===3?18:24;
    return (i?'L':'M')+r1(Math.cos(a)*r)+' '+r1(Math.sin(a)*r);
  }).join(' ')+'Z';
  return ground(c,26,9)+bxg(26,13,8,BASE)+
    '<g transform="translate(0,-32)"><path d="'+cog+'" fill="url(#isoGlassDark)" stroke="#e0edf9" stroke-width="1.7"/>'+
    '<circle r="9" fill="#1a3146" stroke="'+c+'" stroke-width="3"/><circle r="3" fill="'+c+'"/></g>';
}
function artTransaction(c) {
  return '<g transform="translate(-5,-2) scale(.86)">'+artDocument(c)+'</g>'+
    '<rect x="0" y="-22" width="29" height="16" rx="5" fill="#245665" stroke="#c9edef" stroke-width="1.3"/>'+
    '<path d="M6 -14h16m-4 -4 4 4 -4 4" fill="none" stroke="#b1eedc" stroke-width="2" stroke-linecap="round"/>';
}
/* A collector is a sampler; the dashboard is visibly a display. */
function artVector(c){
  return ground(c,27,9)+
    '<path d="M-28 -4V-55l54 -9v51Z" fill="url(#isoRight)" stroke="#bfd3f2" stroke-width="1.4"/>'+
    '<path d="M-21 -47v33l39 -7m-39 -6 38 -8m-38 -3 38 -8" fill="none" stroke="#718ca8" stroke-width="1.1"/>'+
    '<circle cx="-10" cy="-23" r="4" fill="#ffd69f"/><circle cx="-3" cy="-38" r="4" fill="#acd4f9"/>'+
    '<circle cx="10" cy="-31" r="4" fill="#a0eac2"/><circle cx="15" cy="-47" r="3.6" fill="'+c+'"/>';
}
function artRanking(c){
  let out=ground(c,29,9)+bxg(26,12,6,BASE);
  const numbers=["M0 2l2 -2v6","M0 1q4 -3 4 0 0 2-4 5h4","M0 0h4l-2 3q4 0 1 3H0"];
  ["#a3e2bc","#b4b9eb","#efc88d"].forEach((color,i)=>{
    const y=-51+i*15;
    out+='<rect x="-23" y="'+y+'" width="'+(48-i*5)+'" height="12" rx="3" fill="'+color+'" stroke="#e7eef9" stroke-width="1.05"/>'+
      '<g transform="translate(-16 '+(y+3)+')">'+S(numbers[i],"#273750",1.4)+'</g>'+
      '<path d="M-5 '+(y+6)+'h'+(21-i*5)+'" stroke="#536b84" stroke-width="1.9" stroke-linecap="round"/>';
  });
  return out;
}
function artExtract(c){
  return artDocument(c)+'<rect x="-18" y="-32" width="28" height="9" rx="2" fill="#f4cb7c" opacity=".9"/>'+
    '<path d="M-15 -28h20" stroke="#5e4c2d" stroke-width="2" stroke-linecap="round"/>'+
    '<path d="M23 -37h7v17h-7" fill="none" stroke="'+c+'" stroke-width="2"/>';
}

function artGateway(c){
  return ground(c,32,11)+bxg(29,14,6,BASE)+
    '<path d="M-28 -5v-27c0-12 12-22 28-22s28 10 28 22v27h-9v-27c0-7-8-13-19-13s-19 6-19 13v27Z" fill="#367b62" stroke="#b9f3d3" stroke-width="1.6"/>'+
    '<path d="M28 -5l7 -4v-26c0-9-9-18-22-22l-7 3c14 2 22 11 22 22Z" fill="#245342" stroke="#6ba88d" stroke-width="1.2"/>'+
    '<path d="M-13 -23H1l10 -8m-10 8 10 8m-6 -16h6v5m-6 11h6v-5" fill="none" stroke="#ccffe0" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
}
function artFileShelf(c){
  return ground(c,32,10)+bxg(27,13,6,BASE)+
    '<path d="M-26 -20v-26h19l6 5h28v23l-9 19-37 0Z" fill="#aa784d" stroke="#ffe0a9" stroke-width="1.4"/>'+
    '<rect x="-18" y="-52" width="32" height="31" rx="3" fill="#e5edf4" stroke="#f9fbff" stroke-width="1.5"/>'+
    '<circle cx="3" cy="-43" r="3.2" fill="#efb86b"/><path d="M-15 -27l8 -10 6 5 4 -4 7 8Z" fill="#5d9d93"/>'+
    '<path d="M-30 -24h55L18 0h-43Z" fill="#d5a463" stroke="#ffe2a9" stroke-width="1.5"/>'+
    '<path d="M-10 -14H6" stroke="#634c37" stroke-width="2.7" stroke-linecap="round"/>';
}

function artCollector(c) {
  return ground(c,29,10)+bxg(26,13,6,BASE)+
    '<rect x="-27" y="-51" width="53" height="44" rx="6" fill="url(#isoGlassDark)" stroke="#dae8f7" stroke-width="1.5"/>'+
    '<path d="M-18 -31a15 15 0 0 1 30 0" fill="none" stroke="#ffd486" stroke-width="3"/>'+
    '<path d="M-3 -31l9 -12" stroke="#f4feff" stroke-width="2.5" stroke-linecap="round"/>'+
    '<circle cx="-3" cy="-31" r="3.4" fill="#eef8ff"/>'+
    '<path d="M-17 -18h14m7 0h10" stroke="'+c+'" stroke-width="3" stroke-linecap="round"/>';
}
function artMonitor(c) {
  return ground(c,29,10)+bxg(23,11,5,BASE)+
    '<path d="M-5 -25v20h10v-20" fill="url(#isoMetal)" stroke="#b9d0ed" stroke-width="1.2"/>'+
    '<path d="M-29 -49l53 -11 7 6v32l-60 12Z" fill="url(#isoLeft)" stroke="#d8e8fa" stroke-width="1.4"/>'+
    '<path d="M-25 -46l51 -10v31l-51 10Z" fill="#17263d" stroke="#a7b9d3" stroke-width="1.3"/>'+
    '<path d="M-20 -34l10 -1 7 -8 8 3 14 -9" fill="none" stroke="#7cdebb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<path d="M-16 -24v-5m5 4v-7m6 6v-4m6 3v-8" stroke="#f4b674" stroke-width="2"/>';
}

function artTag(c) {
  return ground(c,27,8)+
    '<path d="M-18 -53H5l21 20L6 -13l-24 -24Z" fill="url(#isoGlassDark)" stroke="#d3e3f6" stroke-width="1.6"/>'+
    '<circle cx="-10" cy="-45" r="4" fill="#132238" stroke="#d7eeff" stroke-width="1.4"/>'+
    '<path d="M-2 -40l13 13m-18 -6L3 -23" fill="none" stroke="'+c+'" stroke-width="2.4" stroke-linecap="round"/>';
}


function artPhone(c) {
  let s = '';
  s += ground(c, 20, 7);
  const dy = BASE - 11 - 5;
  s += bx(19, 11, dy, 5);
  s += '<path d="M-4 ' + dy + " L-4 " + (dy - 4) + " L4 " + (dy - 4) + " L4 " + dy + '" fill="url(#isoMetal)" ' + st(AC.edge, .3) + "/>";
  s += panel(-11, dy - 4, 22, 46, "url(#isoDeep)", "#dbeaff", .6);
  s += panel(-8, dy - 8, 16, 38, "url(#isoGlassDark)", c, .75);
  s += '<path d="M-6 ' + (dy - 12) + " L4 " + (dy - 17) + '" ' + sr("#e9f5ff", .8, 2.2) + "/>";
  s += '<path d="M-6 ' + (dy - 17) + " L6 " + (dy - 23) + '" ' + sr("#e9f5ff", .5, 1.8) + "/>";
  s += '<path d="M-6 ' + (dy - 22) + " L2 " + (dy - 26) + '" ' + sr("#e9f5ff", .35, 1.6) + "/>";
  s += '<circle cx="1" cy="' + (dy - 38) + '" r="2.2" fill="' + c + '"/>';
  s += '<circle cx="1" cy="' + (dy - 38) + '" r="6" fill="' + c + '" opacity=".38" filter="url(#isoGlow)"/>';
  s += '<path d="M13 ' + (dy - 4) + " L13 " + (dy - 44) + '" ' + sr("#ffffff", .3, 1.4) + "/>";
  return s;
}

function artBrowser(c) {
  let s = '';
  s += ground(c, 30, 9);
  const dy = BASE - 18 - 5;
  s += bx(37, 18, dy, 5);
  s += rim(37, 18, dy, .45);
  for (let i = -2; i <= 2; i++) s += topLine(37, 18, dy, i * 7, "#cfe4ff", .16, 4);
  s += '<path d="M-30 ' + (dy + 2) + " L-2 " + (dy + 15) + '" ' + sr("#dbeaff", .18, 1) + "/>";
  s += panel(-28, dy - 2, 40, 38, "url(#isoDeep)", "#dbeaff", .6);
  s += panel(-25, dy - 5, 34, 32, "url(#isoGlassDark)", c, .7);
  s += '<path d="M-25 ' + (dy - 32) + " L9 " + (dy - 49) + '" ' + sr("#e9f5ff", .75, 1.6) + "/>";
  s += '<circle cx="-21" cy="' + (dy - 35.5) + '" r="1.5" fill="' + c + '"/><circle cx="-16" cy="' + (dy - 37.5) + '" r="1.5" fill="#9db8d8" opacity=".65"/><circle cx="-11" cy="' + (dy - 39.5) + '" r="1.5" fill="#9db8d8" opacity=".45"/>';
  s += '<path d="M-22 ' + (dy - 29) + " L4 " + (dy - 41) + '" ' + sr("#8fb2d8", .65, 1.2) + "/>";
  s += '<path d="M-22 ' + (dy - 23) + " L0 " + (dy - 33) + '" ' + sr("#8fb2d8", .5, 1.2) + "/>";
  s += '<path d="M-22 ' + (dy - 17) + " L6 " + (dy - 29) + '" ' + sr("#8fb2d8", .38, 1.2) + "/>";
  s += '<path d="M-22 ' + (dy - 11) + " L-4 " + (dy - 19) + '" ' + sr("#8fb2d8", .28, 1.2) + "/>";
  return s;
}

/* --- infrastructure / tech illustrations ------------------------------- */

/* TTL clock: how long a cache entry lives */
function artClock(c) {
  let s = '';
  s += ground(c, 22, 8);
  s += bxg(16, 8, 6, BASE, { top: "url(#isoDeep)" });
  s += '<path d="M-3.5 -10 L-3.5 -19 L3.5 -19 L3.5 -10" fill="url(#isoMetal)" ' + st(AC.edge, .35) + "/>";
  s += '<circle cx="0" cy="-42" r="23" fill="url(#isoGlassDark)" ' + st("#d5e8ff", .55, 1.3) + "/>";
  s += '<circle cx="0" cy="-42" r="18.5" ' + sr(c, .35, 1) + "/>";
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, rr = i % 3 === 0 ? 13 : 15.5;
    s += '<path d="M' + r1(Math.sin(a) * rr) + " " + r1(-42 - Math.cos(a) * rr) + " L" + r1(Math.sin(a) * 17.5) + " " + r1(-42 - Math.cos(a) * 17.5) + '" ' + sr(i % 3 === 0 ? "#e6f2ff" : AC.edge, i % 3 === 0 ? .5 : .26, 1) + "/>";
  }
  s += '<path d="M0 -42 L0 -56" ' + sr("#f2f9ff", .9, 2.2) + "/>" + '<path d="M0 -42 L9 -36" ' + sr(c, .95, 2.6) + "/>";
  s += '<circle cx="0" cy="-42" r="2.4" fill="' + c + '"/>';
  s += '<circle cx="0" cy="-42" r="7" fill="' + c + '" opacity=".28" filter="url(#isoGlow)"/>';
  s += '<path d="M-20 -30 A23 23 0 0 1 8 -61" ' + sr(c, .8, 2) + "/>";
  return s;
}

/* container image: stacked corrugated crates */
function artContainer(c) {
  let s = '';
  s += ground(c, 30, 10);
  const w = 26, d = 12;
  const b1 = BASE, b2 = b1 - 14, b3 = b2 - 13;
  s += bxg(w, d, 14, b1, { top: "url(#isoTop)" });
  s += rim(w, d, b1 - d - 14, .5);
  s += slots(w, d, b1 - d - 14, 14, 5, AC.edge, .2);
  s += bxg(w, d, 13, b2, { top: "url(#isoTop)" });
  s += rim(w, d, b2 - d - 13, .5);
  s += slots(w, d, b2 - d - 13, 13, 5, AC.edge, .2);
  s += bxg(20, 9, 11, b3, { top: "url(#isoMetal)" });
  s += rim(20, 9, b3 - 9 - 11, .55);
  s += slots(20, 9, b3 - 9 - 11, 11, 3, c, .3);
  s += '<path d="M' + (-w + 4) + " " + r1(b2 - d - 13 + 6) + " L" + (w - 4) + " " + r1(b2 - 13 + 6) + '" ' + sr("#e6f2ff", .22, 1) + "/>";
  s += led(w - 6, b2 - 6, c, 1.8);
  s += '<path d="M-' + w + " " + r1(b1 - d - 11) + " L-" + w + " " + r1(b1 - 3) + '" ' + sr(c, .45, 1.8) + "/>";
  const hook = b3 - 9 - 11;
  s += '<path d="M0 ' + r1(hook - 4) + ' L0 ' + r1(hook - 16) + '" ' + sr("#cfe4ff", .35, 1.4) + "/>" +
    '<path d="M-7 ' + r1(hook - 20) + ' A7 7 0 1 0 7 ' + r1(hook - 20) + '" ' + sr(c, .65, 1.6) + "/>";
  return s;
}

/* registry: image layers kept in a pull-through store */
function artRegistry(c) {
  let s = '';
  s += ground(c, 26, 9);
  s += bxg(26, 12, 5, BASE, { top: "url(#isoDeep)" });
  s += rim(26, 12, BASE - 17, .4);
  for (let i = 0; i < 4; i++) {
    const bottom = BASE - 9 - i * 12;
    s += bxg(18, 9, 3.6, bottom, { top: "url(#isoGlass)", left: "url(#isoGlassDark)" });
    s += '<path d="M-18 ' + r1(bottom - 9 - 3.6) + " L0 " + r1(bottom - 3.6) + " L18 " + r1(bottom - 9 - 3.6) + '" ' + sr(i === 3 ? c : "#dbeaff", i === 3 ? .8 : .35, 1.2) + "/>";
  }
  const top = BASE - 9 - 3 * 12 - 12.6 - 8;
  s += '<ellipse cx="0" cy="' + r1(top) + '" rx="19" ry="9.5" ' + sr(c, .4, 1) + "/>";
  s += '<path d="M-19 ' + r1(top) + " L-19 " + (BASE - 7) + '" ' + sr("#dbeaff", .28, 1) + "/>" +
    '<path d="M19 ' + r1(top) + " L19 " + (BASE - 7) + '" ' + sr("#dbeaff", .28, 1) + "/>";
  s += '<g transform="translate(24,4)">' + bxg(7, 4, 9, BASE, { top: "url(#isoPaper)" }) +
    '<path d="M-4 -8 L3 -8" ' + sr("#48668c", .5, 1.2) + "/>" + '<path d="M-4 -5 L2 -5" ' + sr("#48668c", .35, 1.2) + "/></g>";
  return s;
}

/* kubernetes cluster: pods scheduled inside a boundary */
function artCluster(c) {
  let s = '';
  s += ground(c, 34, 11);
  const w = 30, d = 15, h = 42, y = BASE - d - h;
  s += '<ellipse cx="0" cy="' + (BASE - 2) + '" rx="26" ry="12" fill="' + c + '" opacity=".1"/>';
  [-14, 0, 14].forEach(function (dx) {
    s += '<g transform="translate(' + dx + ',' + r1(dx * .5) + ')">' + bxg(6.5, 3.2, 9, BASE - 3, { top: "url(#isoMetal)" }) +
      '<circle cx="0" cy="-12" r="1.6" fill="' + c + '"/>' +
      '<circle cx="0" cy="-12" r="4.6" fill="' + c + '" opacity=".35" filter="url(#isoGlow)"/></g>';
  });
  s += bx(w, d, y, h, { top: "none", left: "none", right: "none", so: .55, sw: 1.25 });
  s += '<path d="M0 ' + r1(y - d) + ' L0 ' + r1(y + d) + '" ' + sr("#dbeaff", .14, 1) + "/>";
  const hy = y - d - 18;
  let hex = '';
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 3 * i - Math.PI / 2;
    hex += r1(Math.cos(a) * 11) + "," + r1(hy + Math.sin(a) * 11) + " ";
  }
  s += pg(hex.trim(), "url(#isoGlass)", st(c, .7, 1.3));
  s += '<circle cx="0" cy="' + r1(hy) + '" r="3" fill="' + c + '"/>';
  s += '<circle cx="0" cy="' + r1(hy) + '" r="8" fill="' + c + '" opacity=".3" filter="url(#isoGlow)"/>';
  return s;
}

/* load balancer: one line in, three lines out */
function artBalancer(c) {
  let s = '';
  s += ground(c, 30, 10);
  s += bxg(24, 11, 10, BASE, { top: "url(#isoDeep)" });
  s += rim(24, 11, BASE - 21, .45);
  s += slots(24, 11, BASE - 21, 10, 2, AC.edge, .2);
  s += led(-16, BASE - 6, c, 1.7);
  const top = BASE - 21;
  s += panel(-16, top - 1, 32, 26, "url(#isoGlassDark)", c, .7);
  s += '<path d="M-16 ' + r1(top - 22) + ' L16 ' + r1(top - 6) + '" ' + sr("#e9f5ff", .5, 1.3) + "/>";
  s += '<path d="M-14 ' + r1(top - 16) + ' L14 ' + r1(top - 1) + '" ' + sr("#e9f5ff", .28, 1.1) + "/>";
  s += '<path d="M-34 ' + r1(top - 20) + ' L-16 ' + r1(top - 20) + '" ' + sr(c, .9, 2.2) + "/>";
  s += '<path d="M-21 ' + r1(top - 24) + ' L-15 ' + r1(top - 20) + ' L-21 ' + r1(top - 16) + '" ' + sr(c, .9, 2.2) + "/>";
  [-13, -9, -5].forEach(function (o) {
    s += '<path d="M16 ' + r1(top - 10) + ' L30 ' + r1(top - 10 + o * .8) + '" ' + sr(c, .6, 1.6) + "/>" +
      '<circle cx="31" cy="' + r1(top - 10 + o * .8) + '" r="2.2" fill="' + c + '"/>';
  });
  s += '<circle cx="0" cy="' + r1(top - 12) + '" r="5" fill="' + c + '" opacity=".28" filter="url(#isoGlow)"/>';
  return s;
}

/* infrastructure as code: blocks joined like a resource graph */
function artInfra(c) {
  let s = '';
  s += ground(c, 30, 10);
  s += bx(28, 14, BASE - 14, 4, { top: "url(#isoPlate)" });
  for (let i = -2; i <= 2; i++) s += topLine(28, 14, BASE - 14, i * 9, "#cfe4ff", .13, 2);
  s += bxg(11, 6, 16, BASE - 3, { top: "url(#isoTop)" });
  s += rim(11, 6, BASE - 19, .55);
  s += slots(11, 6, BASE - 19, 16, 3, AC.edge, .2);
  s += '<path d="M-11 ' + r1(BASE - 16) + " L-11 " + r1(BASE - 6) + '" ' + sr(c, .5, 1.8) + "/>";
  s += '<g transform="translate(17,8)">' + bxg(8, 4.5, 10, BASE - 3, { top: "url(#isoTop)" }) +
    rim(8, 4.5, BASE - 17.5, .5) + slots(8, 4.5, BASE - 17.5, 10, 2, c, .3) + '</g>';
  s += '<g transform="translate(-4,-4)">' + bxg(7, 4, 7, BASE - 19, { top: "url(#isoMetal)" }) +
    '<circle cx="0" cy="-5" r="1.5" fill="' + c + '"/></g>';
  s += '<path d="M0 ' + r1(BASE - 30) + ' L17 ' + r1(BASE - 19) + '" ' + sr(c, .55, 1.2) + "/>";
  s += '<path d="M-4 ' + r1(BASE - 27) + ' L-11 ' + r1(BASE - 14) + '" ' + sr(c, .4, 1.1) + "/>";
  let hex = '';
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 3 * i - Math.PI / 2;
    hex += r1(Math.cos(a) * 10) + "," + r1(-58 + Math.sin(a) * 10) + " ";
  }
  s += pg(hex.trim(), "url(#isoGlass)", st(c, .65, 1.3));
  s += '<path d="M-4 -60 L0 -52 L4 -60" ' + sr(c, .85, 1.8) + "/>";
  s += '<circle cx="0" cy="-58" r="7" fill="' + c + '" opacity=".26" filter="url(#isoGlow)"/>';
  return s;
}

/* circuit breaker: the switch that opens a call path */
function artBreaker(c) {
  let s = '';
  s += ground(c, 24, 8);
  const w = 20, d = 10, h = 30, y = BASE - d - h;
  s += bx(w, d, y, h, { top: "url(#isoTop)" });
  s += rim(w, d, y, .5);
  s += slots(w, d, y, h, 4, AC.edge, .14);
  s += '<circle cx="-9" cy="' + r1(y + 10) + '" r="2.6" fill="url(#isoMetal)" ' + st(c, .7) + "/>";
  s += '<circle cx="9" cy="' + r1(y + 10) + '" r="2.6" fill="url(#isoMetal)" ' + st(c, .7) + "/>";
  s += '<path d="M-9 ' + r1(y + 10) + ' L10 ' + r1(y + 1) + '" ' + sr("#263a52", .9, 5) + "/>";
  s += '<path d="M-9 ' + r1(y + 10) + ' L10 ' + r1(y + 1) + '" ' + sr("url(#isoMetal)", .95, 2.4) + "/>";
  s += '<circle cx="10" cy="' + r1(y + 1) + '" r="3.4" fill="' + c + '"/>';
  s += '<path d="M-4 ' + r1(y + 8) + ' L-1 ' + r1(y + 12) + ' L2 ' + r1(y + 7) + '" ' + sr(c, .9, 1.6) + "/>";
  s += '<circle cx="0" cy="' + r1(y + 9) + '" r="7" fill="' + c + '" opacity=".3" filter="url(#isoGlow)"/>';
  s += '<path d="M-' + w + " " + r1(y + 3) + " L-" + w + " " + r1(BASE - 4) + '" ' + sr(c, .45, 1.8) + "/>";
  return s;
}

/* broker rack: log segments with commit points */
function artBroker(c) {
  let s = '';
  s += ground(c, 26, 9);
  const w = 22, d = 11, h = 46, y = BASE - d - h;
  s += bx(w, d, y, h);
  s += rim(w, d, y, .55);
  s += slots(w, d, y, h, 7, AC.edge, .13);
  for (let i = 0; i < 3; i++) {
    const y0 = y + 7 + i * 13, a = 5, bh = 8;
    s += pg(r1(a) + "," + r1(y0 + d - d * a / w) + " " + r1(w - a) + "," + r1(y0 + d * a / w) + " " + r1(w - a) + "," + r1(y0 + bh + d * a / w) + " " + r1(a) + "," + r1(y0 + d - d * a / w + bh),
      "url(#isoDeep)", 'opacity=".7" stroke="' + c + '" stroke-opacity=".3" stroke-width="1"');
    for (let t = 1; t <= 3; t++) {
      const k = bh * t / 4;
      s += '<path d="M' + (a + 2) + " " + r1(y0 + d - d * a / w + k) + " L" + (w - a - 4) + " " + r1(y0 + d * a / w + k) + '" ' + sr(t === 3 ? c : "#cfe4ff", t === 3 ? .8 : .2, 1) + "/>";
    }
    s += led(w - a - 2, y0 + d * a / w + 3, c, 1.7);
  }
  s += topLine(w, d, y, -10, "#e6f2ff", .28, 3) + topLine(w, d, y, 7, "#e6f2ff", .2, 3);
  return s;
}

/* append-only log: records standing in order */
function artLog(c) {
  let s = '';
  s += ground(c, 32, 9);
  const w = 32, d = 11, h = 7, y = BASE - d - h;
  s += bx(w, d, y, h, { top: "url(#isoDeep)" });
  s += rim(w, d, y, .45);
  s += slots(w, d, y, h, 1, AC.edge, .2);
  for (let i = 0; i < 6; i++) {
    const x = -24 + i * 9.5, t = Math.min(Math.abs(x), w), k = d * t / w, hh = 11 + (i % 3) * 5;
    s += '<path d="M' + r1(x) + " " + r1(y - k) + " L" + r1(x) + " " + r1(y - k - hh) + '" ' + sr(i === 5 ? c : "#cfe4ff", i === 5 ? .95 : .34, i === 5 ? 3 : 2) + "/>";
  }
  s += '<path d="M-26 ' + r1(y - d - 24) + ' L16 ' + r1(y - d - 24) + '" ' + sr(c, .7, 1.5) + "/>";
  s += '<path d="M11 ' + r1(y - d - 28) + ' L19 ' + r1(y - d - 24) + ' L11 ' + r1(y - d - 20) + '" ' + sr(c, .7, 1.5) + "/>";
  s += led(w - 6, y + 3, c, 1.7);
  return s;
}

/* remote state: the state file kept in shared storage */
function artState(c) {
  let s = '';
  s += ground(c, 26, 9);
  const w = 24, d = 12, h = 30, y = BASE - d - h;
  s += '<ellipse cx="0" cy="' + (BASE - 2) + '" rx="21" ry="9" fill="' + c + '" opacity=".12"/>';
  s += panel(-9, BASE - 6, 17, 22, "url(#isoPaper)", "#ffffff", .55);
  for (let i = 0; i < 3; i++) {
    s += '<path d="M-5 ' + r1(BASE - 12 - i * 4) + ' L5 ' + r1(BASE - 16.5 - i * 4) + '" ' + sr("#48668c", .4 - i * .08, 1.2) + "/>";
  }
  s += bx(w, d, y, h, { top: "none", left: "none", right: "none", so: .5, sw: 1.1 });
  s += '<path d="M' + w + " " + r1(y + 4) + " L" + w + " " + r1(BASE - 2) + '" ' + sr(c, .55, 1.6) + "/>";
  s += '<g transform="translate(26,6)">' + bxg(6, 3.4, 7, BASE, { top: "url(#isoMetal)" }) +
    '<circle cx="0" cy="-2" r="1.4" fill="' + c + '"/></g>';
  s += '<path d="M0 ' + r1(y - d - 6) + ' L0 ' + r1(y - d - 14) + '" ' + sr(c, .6, 1.6) + "/>" +
    '<circle cx="0" cy="' + r1(y - d - 17) + '" r="2.6" fill="' + c + '"/>' +
    '<circle cx="0" cy="' + r1(y - d - 17) + '" r="7" fill="' + c + '" opacity=".3" filter="url(#isoGlow)"/>';
  return s;
}

/* Technology atlas motifs: columns, sealed payloads, evidence, and state. */
function artColumnScan(c) {
  let s=ground(c,31,10)+bxg(29,13,5,BASE);
  for(let i=0;i<4;i++){
    const x=-24+i*14, chosen=i===0||i===2;
    s+='<g opacity="'+(chosen?1:.49)+'">'+cubeAt(x,BASE-9,7,4,27-i%2*8,
        {top:chosen?"url(#isoGlass)":"url(#isoTop)"})+
       '<path d="M'+x+' -22 v10" '+sr(chosen?c:"#9bb3d1",.82,1.6)+'/></g>';
  }
  return s+'<path d="M-27 -43 H29" '+sr(c,.9,2)+'/>'+led(29,-43,c,2.4);
}

function artSealedValue(c) {
  return ground(c,28,10)+bxg(30,14,6,BASE)+
    bxg(22,11,20,BASE-7,{top:"url(#isoGlass)",left:"url(#isoPlate)",right:"url(#isoDeep)"})+
    '<path d="M-20 -13 L0 -4 L20 -13 M-20 -23 L0 -13 L20 -23" '+sr(c,.58,1.5)+'/>'+
    '<rect x="-9" y="-31" width="18" height="16" rx="3" fill="url(#isoMetal)" '+st(c,.75)+'/>'+
    '<path d="M-5 -31 v-6 a5 5 0 0 1 10 0 v6" '+sr(c,.93,2.3)+'/>'+led(0,-23,c,1.9);
}

function artEvidence(c) {
  let s=ground(c,31,10)+bxg(27,13,6,BASE);
  for(let i=2;i>=0;i--){
    const x=-22+i*11, y=BASE-7-i*7;
    s+=panel(x,y,32,31,i?"url(#isoGlassDark)":"url(#isoPaper)",c,.63);
    if(i===0) s+='<path d="M-16 -13 l18 -9 M-16 -20 l23 -11 M-16 -27 l16 -8" '+sr("#375778",.83,2)+'/>';
  }
  return s+'<circle cx="18" cy="-13" r="8" fill="url(#isoDeep)" '+st(c,.8)+'/>'+
    '<path d="M14 -13 l3 3 5 -7" '+sr(c,.94,2)+'/>';
}

function artScoreGrid(c) {
  let s=ground(c,30,10)+bxg(27,13,5,BASE)+panel(-24,BASE-8,49,42,"url(#isoDeep)",c,.7);
  for(let row=0;row<2;row++)for(let col=0;col<2;col++){
    const x=-17+col*20,y=-16-row*17-col*10;
    s+=panel(x,y,15,12,(row===col)?"url(#isoGlass)":"url(#isoPlate)",c,row===col?.78:.35);
    s+=led(x+8,y-8,row===col?c:"#ffc781",1.6);
  }
  return s;
}

function artChoice(c) {
  return ground(c,33,10)+bxg(27,13,5,BASE)+
    panel(-29,BASE-7,25,28,"url(#isoGlassDark)",c,.6)+
    panel(3,BASE-7,25,28,"url(#isoPaper)",c,.8)+
    '<path d="M-24 -19 l12 -6 M-24 -12 l12 -6" '+sr("#afc8e9",.65,1.8)+'/>'+
    '<path d="M8 -19 l4 4 9 -12" '+sr("#2b5973",1,2.4)+'/>'+led(18,-46,c,2.3);
}

function artHyperlinks(c) {
  return ground(c,33,9)+bxg(29,13,5,BASE)+
    panel(-26,BASE-4,44,36,"url(#isoDeep)",c,.6)+
    panel(0,BASE-1,28,25,"url(#isoGlassDark)",c,.52)+
    '<path d="M-20 -29 l24 -12 M-20 -22 l15 -7 M-20 -15 l19 -9 M6 -13 h13 m-5 -5 5 5 -5 5" '+sr(c,.86,2)+'/>';
}

function artSnapshot(c) {
  let s=ground(c,29,10)+bxg(26,13,6,BASE);
  for(let i=0;i<3;i++){
    const y=BASE-8-i*10;
    s+=bxg(21,10,4,y,{top:i===2?"url(#isoGlass)":"url(#isoPlate)"});
    s+=led(12,y-7,i===2?c:"#8197b1",1.4);
  }
  return s+'<path d="M-27 -13 v-35 h10 M25 -13 v-35 h-9" '+sr(c,.65,1.8)+'/>';
}

function artEventFork(c) {
  let s=ground(c,34,10)+bxg(30,14,5,BASE);
  s+='<path d="M0 -43 V-25 M0 -27 L-21 -13 M0 -27 L21 -13" '+sr(c,.92,2.6)+'/>';
  s+=cubeAt(0,-40,10,5,10)+cubeAt(-22,BASE-7,8,4,10)+cubeAt(22,BASE-7,8,4,10);
  return s+led(0,-26,c,2.5);
}

function artAgentConsole(c) {
  return ground(c,32,10)+bxg(30,14,6,BASE)+
    panel(-26,BASE-8,50,39,"url(#isoDeep)",c,.72)+
    '<path d="M-16 -25 l9 2 -9 7 M-3 -16 l13 -6" '+sr(c,.94,2.3)+'/>'+
    led(15,-44,c,2)+cubeAt(25,BASE-6,7,3,8);
}

/* --- node kind resolution --------------------------------------------- */

// Map objects share a floor origin. Their silhouettes carry the meaning even at small zoom levels.
function artTreePages(c) {
  const page=(x,y,w)=>'<g transform="translate('+x+' '+y+')">'+
    bx(w,5,0,7,{top:"#fff0c1",left:"#ca985d",right:"#906446",edge:"#ffe9bf"})+
    S('M-5 -1l4 -2m2 3 4 -2','#93663c',1.6)+'</g>';
  return S('M0 -47v12M-24 -13v-12l24 -10 24 10v12M0 -35v20',c,3)+
    S('M-23 -7l22 8 24 -8','#7ebdb6',2)+page(0,-50,16)+
    page(-25,-11,11)+page(0,-3,11)+page(25,-11,11);
}
function artBloom(c) {
  let bits="";
  for(let row=0;row<3;row++) for(let col=0;col<5;col++) {
    const on=[1,4,7,10,13].includes(5*row+col);
    bits+=R(-22+col*10,-42+row*10,7,7,1.7,on?c:"#35465c");
  }
  return bxg(28,10,5,4)+P('M-27 -48l7 -5h48l5 5v38l-6 6h-54Z','#6f83a3')+
    R(-28,-48,56,41,4,'#142635',' stroke="#b4d1dc" stroke-width="1.7"')+bits+
    S('M-15 -59v7m14 -10v10m14 -7v7',c,2.6);
}
function artSortedFiles(c) {
  return [0,1,2].map(i=>{
    const y=-8-i*12, x=(i-1)*4;
    return '<g transform="translate('+x+' '+y+')">'+bx(29,10,0,7,{top:"#fae9c5",left:"#9f7150",right:"#bd8d5b"})+
      pg('-22,-2 -14,-5 -4,0 -12,3',c)+S('M0 -6l16 6m-21 -3 15 6','#9c7f62',1.7)+'</g>';
  }).join('');
}
function artMemory(c) {
  let pins="",chips="";
  for(let j=0;j<8;j++) pins+=R(-26+j*7,-7,4,9,1,'#e9c67b');
  for(let j=0;j<3;j++) chips+=R(-24+j*17,-34,13,17,2,'#183c40',' stroke="#8fc1ad" stroke-width="1.2"');
  return pins+P('M-34 -42l6 -5h59l4 5v32l-5 5h-64Z','#85ae97')+
    R(-34,-42,64,37,3,'#307767',' stroke="#a1d1b7" stroke-width="1.5"')+chips+
    S('M-24 -11h22m4 0h19',c,2.2)+C(23,-36,1.8,'#fff0b6');
}
function artAccelerator(c) {
  let contacts="", blades="";
  for(let i=0;i<8;i++) contacts+=R(-21+i*6,-10,4,10,1,'#ebc783');
  for(let i=0;i<6;i++) blades+='<path transform="rotate('+i*60+' 7 -29)" d="M7 -26q-1 -11 8 -12 2 6-4 10Z" fill="#93b0b8"/>';
  return contacts+P('M-33 -50l6 -4h57l5 5v34l-6 5h-62Z','#708d93')+
    R(-34,-49,64,39,4,'#263c4c',' stroke="#c2d7d6" stroke-width="1.6"')+
    R(-38,-51,4,47,1,'#c9d6cf')+S('M-28 -39h11m-11 6h11m-11 6h11m-11 6h11',c,2.7)+
    C(7,-29,16,'#122532',' stroke="#c2cdd3" stroke-width="1.8"')+blades+C(7,-29,4.5,c);
}
function artModel(c) {
  const points=[[-27,-30],[-12,-52],[1,-25],[12,-62],[28,-38],[16,-10],[-13,-11]];
  const links=[[0,1],[0,2],[0,6],[1,2],[1,3],[2,3],[2,4],[2,5],[2,6],[3,4],[4,5],[5,6]];
  return bxg(23,9,4,5)+P('M-27 -30l15 -22 24 -10 16 24-12 28-29 -1Z','#393652')+
    links.map(([a,b])=>S('M'+points[a].join(' ')+'L'+points[b].join(' '),'#aca4dd',1.9)).join('')+
    points.map(([x,y],i)=>C(x,y,i===2?6:4.1,i===2?'#fff0c4':c,' stroke="#514970" stroke-width="1.1"')).join('');
}
function artObjectBucket(c) {
  return P('M-27 -44Q0 -57 27 -44L20 -4Q0 7 -20 -4Z','#558e9b',' stroke="#b4d5d6" stroke-width="1.8"')+
    '<ellipse cy="-44" rx="27" ry="10" fill="#234a5c" stroke="#c0e3e5" stroke-width="2"/>'+
    '<g transform="translate(0,-44)">'+bx(12,5,-4,8,{top:"#ffe5a6",left:"#e0b16e",right:"#b5875c"})+'</g>'+
    S('M-25 -34q25 12 50 0M-20 -10q19 8 39 0','#94c3c7',2)+
    pg('-6,-26 1,-29 8,-26 7,-19 0,-16 -6,-19',c);
}
function artReplica(c) {
  return artServer(c)+'<g transform="translate(22,2)">'+[0,-7,-14].map(y=>bx(13,5,y,4,{top:"#d7e9e5",left:"#538882",right:"#346562"})).join("")+'</g>';
}
function artDeadLetter(c) {
  return artQueue(c)+P('M17 -58q2 -4 5 0l12 23q1 3-3 3H7q-4 0-2-4Z','#efc181',' stroke="#584436" stroke-width="1.5"')+
    S('M19 -52v9','#563c31',3)+C(19,-38,1.8,'#563c31');
}
function artAdapter(c) {
  // Two low-rank matrices sit above the frozen base weights.
  const matrix=(x,y,w,d)=>'<g transform="translate('+x+' '+y+')">'+
    bx(w,d,0,3,{top:c,left:"#665a8c",right:"#8573a1"})+
    S('M'+(-w/2)+' '+(-d/2)+'l'+w+' '+d+'M'+(-w/2)+' '+(d/2)+'l'+w+' '+(-d),'#fbecff',1.5)+'</g>';
  return bxg(30,13,10,5,{top:"#7187a4",left:"#364b65",right:"#495f79"})+
    S('M-18 -17v-9m34 11v-13','#b7c3df',1.6)+matrix(-12,-34,20,6)+matrix(12,-44,12,11);
}
function artCalendar(c) {
  return P('M-28 -44l7 -5h51l4 5v40l-6 5h-56Z','#69808f')+
    R(-28,-44,56,46,4,'#dde5df')+R(-28,-44,56,12,3,c)+
    S('M-16 -51v11m31 -11v11','#e3e8ef',3)+
    [-23,-12].map(y=>[-18,-4,10].map((x,i)=>R(x,y,8,7,1.3,i===1&&y===-12?'#b06c4a':'#819794')).join('')).join('');
}
function artWallet(c) {
  return P('M-30 -31l8 -11 43 -7q5 -1 6 4l2 13Z','#865b47')+
    P('M-24 -34l10 -14 33 2 -6 15Z','#b5d4b6',' stroke="#e0ecd3" stroke-width="1.7"')+
    P('M-30 -32l52 -6 8 4v31l-7 5 -53 -3Z','#895c45')+
    P('M-30 -32l52 -2v36l-48 -2q-4 0-4-4Z','#b7845e',' stroke="#e1bc95" stroke-width="1.5"')+
    R(6,-23,24,13,4,'#76523f')+C(13,-17,3,c);
}
/* event store: append-only event plates stacked by global position */
function artEventStore(c) {
  let s = ground(c, 32, 9) + bxg(29, 12, 6, BASE);
  for (let i = 0; i < 5; i++) {
    const bottom = BASE - 8 - i * 8;
    s += bxg(22, 9, 4, bottom, { top: i === 4 ? "url(#isoGlass)" : "url(#isoPlate)" });
    s += led(-14, bottom - 13, i === 4 ? c : "#8197b1", 1.3);
  }
  s += '<path d="M-32 -38 H-16 M-20 -42 L-16 -38 L-20 -34" ' + sr(c, .9, 2.2) + "/>";
  s += '<path d="M18 -40 V-20 M14 -24 L18 -19 L22 -24" ' + sr(c, .72, 1.8) + "/>";
  return s;
}
/* read model: a folded view whose rows are derived from events */
function artReadModel(c) {
  let s = ground(c, 30, 9) + bxg(28, 12, 6, BASE);
  for (let i = 0; i < 3; i++) {
    const bottom = BASE - 9 - i * 9;
    s += bxg(22, 8, 3, bottom, { top: i === 0 ? "url(#isoGlass)" : "url(#isoPlate)" });
    s += led(13, bottom - 11, i === 0 ? c : "#8197b1", 1.3);
  }
  s += '<path d="M0 -46 V-30 M-5 -35 L0 -29 L5 -35" ' + sr(c, .82, 2) + "/>";
  s += '<path d="M-14 -30 H14" ' + sr(c, .5, 1.6) + "/>";
  return s;
}

/* SYN queue: half-open request sockets waiting for the third ACK */
function artSynQueue(c) {
  const w = 32, d = 11, h = 6, y = BASE - d - h;
  let s = ground(c, 32, 8) + bx(w, d, y, h, { top: "url(#isoDeep)" });
  for (let i = -3; i <= 3; i++) s += topLine(w, d, y, i * 8.5, "#cfe4ff", .18, 3);
  s += rim(w, d, y, .4);
  [[-17, 6, 0], [0, 7, 1], [16, 6, 0]].forEach(function (b) {
    s += cubeAt(b[0], y, b[1], 4, b[1], { top: b[2] ? "url(#isoGlass)" : "url(#isoPlate)" });
    s += led(b[0], y - b[1] * 1.5 - 1, b[2] ? c : "#8197b1", 1.3);
  });
  s += '<path d="M-32 -42 H-10 M-15 -47 L-9 -42 L-15 -37" ' + sr(c, .85, 2.2) + "/>";
  s += '<path d="M22 -44 V-26" ' + sr(c, .3, 1.6) + "/>";
  return s;
}
/* accept queue: complete sockets stacked, one being pulled out by accept() */
function artAcceptQueue(c) {
  const w = 32, d = 11, h = 6, y = BASE - d - h;
  let s = ground(c, 32, 8) + bx(w, d, y, h, { top: "url(#isoDeep)" });
  for (let i = -3; i <= 3; i++) s += topLine(w, d, y, i * 8.5, "#cfe4ff", .18, 3);
  s += rim(w, d, y, .4);
  [[-18, 6], [-4, 7], [10, 8]].forEach(function (b, i) {
    s += cubeAt(b[0], y, b[1], 4, b[1], { top: i === 2 ? "url(#isoGlass)" : "url(#isoTop)" });
    s += led(b[0], y - b[1] * 1.5 - 1, i === 2 ? c : "#9fb6d0", 1.3);
  });
  s += '<path d="M8 -52 H26 M21 -57 L27 -52 L21 -47" ' + sr(c, .9, 2.3) + "/>";
  s += '<path d="M26 -16 q8 4 3 9" ' + sr(c, .35, 1.5) + "/>";
  return s;
}
/* epoll: interest tree (RB) above the instance, a short ready list below */
function artEpollSet(c) {
  let s = ground(c, 32, 10) + bxg(28, 12, 6, BASE);
  const nodes = [[0, -50], [-13, -38], [13, -38], [-20, -27], [-6, -27], [6, -27], [20, -27]];
  s += '<path d="M0 -47 V-16" ' + sr("#cfe4ff", .4, 1.4) + "/>";
  [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].forEach(function (e) {
    const a = nodes[e[0]], b = nodes[e[1]];
    s += '<path d="M' + a[0] + " " + a[1] + " L" + b[0] + " " + b[1] + '" ' + sr("#cfe4ff", .45, 1.4) + "/>";
  });
  nodes.forEach(function (n, i) {
    s += '<circle cx="' + n[0] + '" cy="' + n[1] + '" r="3.2" fill="' + (i >= 4 ? c : "#8fa9c7") + '" ' + st(AC.edge, .4) + "/>";
  });
  for (let i = 0; i < 3; i++) s += led(22, BASE - 10 + i * 3, c, 1.1);
  return s;
}
/* event loop: one thread spinning select -> ready keys -> queued tasks */
function artEventLoop(c) {
  let s = ground(c, 26, 9) + bxg(20, 10, 6, BASE);
  s += '<path d="M0 -14 V-22" ' + sr("#cfe4ff", .35, 1.6) + "/>";
  s += '<circle cx="0" cy="-38" r="21" fill="none" stroke="#4b6683" stroke-width="7"/>';
  s += '<circle cx="0" cy="-38" r="24" ' + sr("#cfe4ff", .35, 1.1) + "/>";
  s += '<path d="M0 -59 A21 21 0 0 1 19 -48" ' + sr(c, .95, 2.6) + "/>";
  s += '<path d="M19 -48 l-1 -7 M19 -48 l-8 1" ' + sr(c, .95, 2.4) + "/>";
  s += '<path d="M0 -17 A21 21 0 0 1 -19 -28" ' + sr(c, .55, 2.0) + "/>";
  s += '<path d="M-19 -28 l1 7 M-19 -28 l8 -1" ' + sr(c, .55, 1.8) + "/>";
  s += '<circle cx="0" cy="-38" r="5" fill="' + c + '"/>';
  s += '<circle cx="0" cy="-38" r="11" fill="' + c + '" opacity=".28" filter="url(#isoGlow)"/>';
  return s;
}
/* TIME_WAIT: a 60-second hold on one ephemeral port among the range */
function artTimeWait(c) {
  let s = ground(c, 24, 9) + bxg(18, 9, 6, BASE, { top: "url(#isoDeep)" });
  s += '<path d="M0 -12 V-22" ' + sr("#cfe4ff", .35, 1.5) + "/>";
  s += '<circle cx="0" cy="-42" r="20" fill="url(#isoGlassDark)" ' + st("#d5e8ff", .55, 1.3) + "/>";
  s += '<circle cx="0" cy="-42" r="15" ' + sr(c, .35, 1) + "/>";
  s += '<path d="M0 -42 L0 -55" ' + sr("#f2f9ff", .9, 2) + "/>";
  s += '<path d="M0 -42 L9 -47" ' + sr(c, .95, 2.4) + "/>";
  s += '<path d="M0 -62 A20 20 0 1 1 -17 -30" ' + sr(c, .75, 2.2) + "/>";
  s += '<circle cx="0" cy="-42" r="2.2" fill="' + c + '"/>';
  s += '<circle cx="0" cy="-42" r="7" fill="' + c + '" opacity=".26" filter="url(#isoGlow)"/>';
  for (let i = 0; i < 6; i++) s += led(-13 + i * 5.2, -8, i < 2 ? c : "#5d7896", 1.1);
  return s;
}

/* PostgreSQL heap pages: 8KB page plate, live tuples and one greyed dead tuple */
function artPgHeap(c) {
  const w = 32, d = 12, h = 7, y = BASE - d - h;
  let s = ground(c, 32, 8) + bx(w, d, y, h, { top: "url(#isoDeep)" });
  for (let i = -3; i <= 3; i++) s += topLine(w, d, y, i * 8.5, "#cfe4ff", .18, 3);
  [[-18, 5], [-6, 5], [6, 5], [18, 5]].forEach(function (b, i) {
    s += cubeAt(b[0], y, b[1], 4, b[1], { top: i === 1 ? "url(#isoPlate)" : "url(#isoTop)" });
    s += led(b[0], y - b[1] * 1.5 - 1, i === 1 ? "#8197b1" : c, 1.2);
  });
  s += '<path d="M-30 -40 H-12 M-17 -45 L-11 -40 L-17 -35" ' + sr(c, .85, 2.2) + "/>";
  return s;
}
/* dead tuple: dark cube with an x mark and a stack of line pointers */
function artPgDead(c) {
  let s = ground(c, 24, 8) + bxg(17, 9, 6, BASE, { top: "url(#isoDeep)" });
  s += cubeAt(0, BASE - 9 - 6, 9, 4, 6, { top: "url(#isoPlate)" });
  s += '<path d="M-9 -30 L9 -12 M9 -30 L-9 -12" ' + sr(c, .9, 2.2) + "/>";
  for (let i = 0; i < 4; i++) s += led(-12 + i * 8, -8, i < 3 ? "#8197b1" : c, 1.2);
  return s;
}
/* visibility map: a thin plate with a grid of all-visible / all-frozen bits */
function artPgVisMap(c) {
  let s = ground(c, 30, 9) + bxg(26, 11, 5, BASE, { top: "url(#isoDeep)" });
  s += '<path d="M0 -12 V-24" ' + sr("#cfe4ff", .35, 1.4) + "/>";
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
    const on = (r === 0) || (i % 2 === 0);
    s += '<rect x="' + (-22 + i * 7.4) + '" y="' + (-46 + r * 10) + '" width="5" height="5" rx="1" fill="' + (on ? c : "#41587a") + '" opacity="' + (on ? .9 : .6) + '"/>';
  }
  s += led(-22, -46, c, 1.1);
  return s;
}
/* cost gauge: a dial for the 200-cost budget with a pause bar */
function artPgCost(c) {
  let s = ground(c, 24, 9) + bxg(18, 9, 6, BASE, { top: "url(#isoDeep)" });
  s += '<path d="M0 -12 V-24" ' + sr("#cfe4ff", .35, 1.5) + "/>";
  s += '<circle cx="0" cy="-44" r="20" fill="url(#isoGlassDark)" ' + st("#d5e8ff", .55, 1.3) + "/>";
  s += '<path d="M-14 -36 A20 20 0 0 1 14 -36" ' + sr(c, .8, 2.2) + "/>";
  s += '<path d="M0 -44 L10 -54" ' + sr(c, .95, 2.4) + "/>";
  s += '<circle cx="0" cy="-44" r="2.4" fill="' + c + '"/>';
  s += '<circle cx="0" cy="-44" r="8" fill="' + c + '" opacity=".24" filter="url(#isoGlow)"/>';
  s += '<rect x="19" y="-58" width="4" height="10" rx="1" fill="' + c + '" opacity=".85"/>';
  s += '<rect x="25" y="-58" width="4" height="10" rx="1" fill="' + c + '" opacity=".55"/>';
  return s;
}
/* bloat: a table pushing out at the sides as dead space accumulates */
function artPgBloat(c) {
  let s = ground(c, 30, 9) + bxg(24, 11, 6, BASE, { top: "url(#isoDeep)" });
  [[-14, 5], [0, 5], [14, 5]].forEach(function (b) {
    s += cubeAt(b[0], -14, b[1], 4, 4, { top: "url(#isoPlate)" });
  });
  s += '<path d="M-31 -34 H-19 M-24 -39 L-18 -34 L-24 -29" ' + sr(c, .85, 2.1) + "/>";
  s += '<path d="M31 -34 H19 M24 -39 L18 -34 L24 -29" ' + sr(c, .85, 2.1) + "/>";
  s += '<path d="M0 -30 V-18" ' + sr(c, .6, 1.8) + "/>";
  return s;
}
/* XID wraparound: a ring ticking toward the 2^31 limit */
function artPgWrap(c) {
  let s = ground(c, 24, 9) + bxg(18, 9, 6, BASE, { top: "url(#isoDeep)" });
  s += '<path d="M0 -12 V-24" ' + sr("#cfe4ff", .35, 1.5) + "/>";
  s += '<circle cx="0" cy="-46" r="20" fill="url(#isoGlassDark)" ' + st("#d5e8ff", .55, 1.3) + "/>";
  s += '<path d="M0 -66 A20 20 0 1 1 -19 -52" ' + sr(c, .9, 2.6) + "/>";
  s += '<path d="M-19 -52 l1 -7 M-19 -52 l8 -1" ' + sr(c, .9, 2.4) + "/>";
  s += '<circle cx="0" cy="-46" r="3" fill="' + c + '"/>';
  s += '<circle cx="0" cy="-46" r="9" fill="' + c + '" opacity=".26" filter="url(#isoGlow)"/>';
  s += '<path d="M-6 -40 h12 M-6 -36 h12" ' + sr(c, .7, 1.4) + "/>";
  return s;
}
/* InnoDB buffer pool: 16KB page cards inside a memory pool plate */
function artInnoBuf(c) {
  const w = 32, d = 12, h = 6, y = BASE - d - h;
  let s = ground(c, 32, 8) + bx(w, d, y, h, { top: "url(#isoDeep)" });
  for (let i = -3; i <= 3; i++) s += topLine(w, d, y, i * 8.5, "#cfe4ff", .16, 3);
  [[-19, 7], [-6, 10], [7, 7], [19, 10]].forEach(function (b, i) {
    s += cubeAt(b[0], y, 5, 3.5, b[1], { top: i === 1 ? "url(#isoPlate)" : "url(#isoTop)" });
    s += led(b[0], y - 3.5 - b[1] - 3, i === 1 ? "#8197b1" : c, 1.1);
  });
  return s;
}
/* Midpoint LRU: a bar with the 3/8 old segment and a midpoint arrow */
function artInnoLru(c) {
  let s = ground(c, 30, 9) + bxg(28, 10, 6, BASE, { top: "url(#isoDeep)" });
  s += '<path d="M-26 -18 H26" ' + sr("#cfe4ff", .35, 1.2) + "/>";
  [-22, -15, -8, -1].forEach(function (x) { s += cubeAt(x, -12, 3, 2.2, 4, { top: "url(#isoTop)" }); });
  [6, 13, 20].forEach(function (x, i) { s += cubeAt(x, -12, 3, 2.2, 4, { top: i === 0 ? "url(#isoPlate)" : "url(#isoDeep)" }); });
  s += '<path d="M2 -46 V-24 M-3 -30 L2 -24 L7 -30" ' + sr(c, .95, 2.2) + "/>";
  s += led(2, -46, c, 1.2);
  return s;
}
/* Change Buffer: secondary-index deltas waiting to be merged */
function artInnoCbuf(c) {
  let s = ground(c, 28, 9) + bxg(22, 11, 6, BASE, { top: "url(#isoDeep)" });
  [[-9, -18], [4, -24], [-3, -38]].forEach(function (b, i) {
    s += cubeAt(b[0], b[1], 7, 4, 4, { top: i === 1 ? "url(#isoPlate)" : "url(#isoTop)" });
    s += led(b[0] + 2, b[1] - 4 - 4 - 3, i === 1 ? "#8197b1" : c, 1.1);
  });
  s += '<path d="M22 -44 H9 M15 -48 L9 -44 L15 -40" ' + sr(c, .85, 2.0) + "/>";
  return s;
}
/* Log Buffer: redo records waiting to be written to the log files */
function artInnoLogbuf(c) {
  let s = ground(c, 28, 9) + bxg(22, 11, 6, BASE, { top: "url(#isoDeep)" });
  [[-12, 4], [-4, 8], [4, 6], [12, 9]].forEach(function (b, i) {
    s += cubeAt(b[0], -12, 2.6, 2.6, b[1] + 3, { top: i === 2 ? "url(#isoPlate)" : "url(#isoTop)" });
  });
  s += '<path d="M-22 -44 H22" ' + sr(c, .45, 1.3) + "/>";
  for (let i = -3; i <= 3; i++) s += led(i * 6.5, -44, c, 1.0);
  return s;
}
/* Redo Log: an LSN cylinder with checkpoint ticks */
function artInnoRedo(c) {
  const rx = 17, ry = 8, h = 24, y = -48;
  let s = ground(c, 26, 9) + bxg(20, 10, 6, BASE, { top: "url(#isoDeep)" });
  s += '<path d="M' + (-rx) + " " + y + " L" + (-rx) + " " + (y + h) + " A" + rx + " " + ry + " 0 0 0 " + rx + " " + (y + h) + " L" + rx + " " + y + ' Z" fill="url(#isoLeft)" ' + st(AC.edge, .45) + "/>";
  s += '<ellipse cx="0" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="url(#isoTop)" ' + st(AC.edge, .55) + "/>";
  s += '<ellipse cx="0" cy="' + y + '" rx="' + (rx - 5) + '" ry="' + (ry - 2) + '" ' + sr(c, .6, 1.3) + "/>";
  for (let i = -2; i <= 2; i++) s += led(i * 6.2, y + h - 6 - Math.abs(i) * 0.4, c, 1.0);
  s += '<path d="M22 -62 V-32 M18 -38 L22 -32 L26 -38" ' + sr(c, .9, 2.0) + "/>";
  return s;
}
/* Undo Log: old-version cards stacked behind the current row with a back arrow */
function artInnoUndo(c) {
  let s = ground(c, 28, 9) + bxg(22, 11, 6, BASE, { top: "url(#isoDeep)" });
  [[-2, -14], [-6, -22], [-10, -30]].forEach(function (b, i) {
    s += cubeAt(b[0], b[1], 8, 4, 4, { top: i === 2 ? "url(#isoPlate)" : "url(#isoTop)" });
  });
  s += '<path d="M15 -48 A14 14 0 1 0 15 -22" ' + sr(c, .9, 2.2) + "/>";
  s += '<path d="M15 -48 l6 -5 M15 -48 l-7 -3" ' + sr(c, .9, 2.0) + "/>";
  s += led(-8, -44, c, 1.2);
  return s;
}
/* Doublewrite: the page copy and the data page as two staggered plates */
function artInnoDblwr(c) {
  let s = ground(c, 30, 9) + bxg(22, 11, 6, BASE, { top: "url(#isoDeep)" });
  s += cubeAt(-11, -12, 8, 4, 5, { top: "url(#isoPlate)" });
  s += cubeAt(9, -18, 8, 4, 5, { top: "url(#isoTop)" });
  s += '<path d="M2 -48 V-32 M-2 -37 L2 -31 L6 -37" ' + sr(c, .85, 2.0) + "/>";
  s += led(9, -46, c, 1.2);
  return s;
}

/* Hash table: bucket columns on a plate with a probe arrow */
function artPgHash(c) {
  const w = 32, d = 12, h = 5, y = BASE - d - h;
  let s = ground(c, 32, 9) + bx(w, d, y, h, { top: "url(#isoDeep)" });
  for (let i = -3; i <= 3; i++) s += topLine(w, d, y, i * 8.5, "#cfe4ff", .14, 3);
  [-20, -10, 0, 10, 20].forEach(function (x, i) {
    s += cubeAt(x, y, 3.4, 3.4, i === 2 ? 9 : 7, { top: i === 2 ? "url(#isoPlate)" : "url(#isoTop)" });
  });
  s += '<path d="M-24 -58 H8 M0 -63 L8 -58 L0 -53" ' + sr(c, .9, 2.0) + "/>";
  s += led(14, -58, c, 1.2);
  return s;
}
/* Hash batches: batch 0 stays in memory and the others spill to temp */
function artPgBatch(c) {
  let s = ground(c, 30, 9) + bxg(24, 11, 6, BASE, { top: "url(#isoDeep)" });
  [-18, -6, 6, 18].forEach(function (x, i) {
    s += cubeAt(x, -12, 3.8, 3.2, i === 0 ? 7 : 5, { top: i === 0 ? "url(#isoPlate)" : "url(#isoTop)" });
    s += led(x, -12 - (i === 0 ? 7 : 5) - 6, i === 0 ? c : "#8197b1", 1.1);
  });
  s += '<path d="M-26 -38 H26" ' + sr("#cfe4ff", .3, 1.2) + "/>";
  s += '<path d="M10 -48 H22 M17 -52 L23 -48 L17 -44" ' + sr(c, .85, 2.0) + "/>";
  return s;
}
/* Merge join: two sorted stacks joined by a two-pointer arrow */
function artPgSort(c) {
  let s = ground(c, 30, 9) + bxg(24, 11, 6, BASE, { top: "url(#isoDeep)" });
  [-18, -11.5, -5].forEach(function (x, i) {
    s += cubeAt(x, -12, 2.2, 2.6, 4 + i * 2, { top: "url(#isoTop)" });
  });
  [5, 11.5, 18].forEach(function (x, i) {
    s += cubeAt(x, -12, 2.2, 2.6, 8 - i * 2, { top: "url(#isoTop)" });
  });
  s += '<path d="M-3 -34 H3 M0 -38 V-24" ' + sr(c, .85, 1.8) + "/>";
  s += led(0, -42, c, 1.2);
  return s;
}
/* IN list: stacked constant chips */
function artPgList(c) {
  let s = ground(c, 26, 9) + bxg(18, 10, 6, BASE, { top: "url(#isoDeep)" });
  [[-8, -16], [6, -24], [-6, -32], [8, -40], [-2, -48]].forEach(function (b, i) {
    s += cubeAt(b[0], b[1], 5.5, 3.2, 3.2, { top: i === 4 ? "url(#isoPlate)" : "url(#isoTop)" });
    s += led(b[0] + 4.2, b[1] - 3.2 - 4, i === 4 ? "#8197b1" : c, 1.0);
  });
  return s;
}
/* Nested loop: one outer row entering repeated inner lookups */
function artPgLoop(c) {
  let s = ground(c, 30, 9) + bxg(24, 11, 6, BASE, { top: "url(#isoDeep)" });
  s += cubeAt(-12, -14, 4.4, 3.2, 6, { top: "url(#isoPlate)" });
  [-4, 4, 12].forEach(function (x, i) {
    s += cubeAt(x, -14, 3.2, 2.6, 4, { top: i === 1 ? "url(#isoTop)" : "url(#isoDeep)" });
  });
  s += '<path d="M-18 -40 A16 16 0 1 1 16 -38" ' + sr(c, .9, 2.2) + "/>";
  s += '<path d="M16 -38 l-1 -6 M16 -38 l6 -2" ' + sr(c, .9, 2.0) + "/>";
  s += led(-18, -40, c, 1.2);
  return s;
}

/* pg_trgm: three adjacent 3-gram chips with a match span */
function artPgTrgm(c) {
  let s = ground(c, 28, 9) + bxg(22, 10, 6, BASE, { top: "url(#isoDeep)" });
  [-9, 0, 9].forEach(function (x, i) {
    s += cubeAt(x, -14, 5.2, 4.2, 6, { top: i === 1 ? "url(#isoPlate)" : "url(#isoTop)" });
    s += led(x, -14 - 6 - 4, i === 1 ? "#8197b1" : c, 1.0);
  });
  s += '<path d="M-18 -46 H18" ' + sr(c, .7, 1.8) + "/>";
  s += '<path d="M-14 -50 L-18 -46 L-14 -42 M14 -50 L18 -46 L14 -42" ' + sr(c, .7, 1.8) + "/>";
  return s;
}
/* GIN: one key card pointing at a posting list of rows */
function artPgGin(c) {
  let s = ground(c, 30, 9) + bxg(24, 11, 6, BASE, { top: "url(#isoDeep)" });
  s += cubeAt(-13, -14, 5.5, 3.8, 6, { top: "url(#isoPlate)" });
  [0, 5, 10, 15].forEach(function (x, i) {
    s += cubeAt(x, -14, 2.6, 2.4, i === 1 ? 5 : 3, { top: "url(#isoTop)" });
  });
  s += '<path d="M-17 -44 H-5 M-8 -48 L-5 -44 L-8 -40" ' + sr(c, .9, 2.0) + "/>";
  s += '<path d="M0 -44 H20" ' + sr("#cfe4ff", .45, 1.3) + "/>";
  s += led(-13, -30, c, 1.1);
  return s;
}
/* pending list: queued entries merging into the main GIN structure */
function artPgPending(c) {
  let s = ground(c, 30, 9) + bxg(24, 10, 6, BASE, { top: "url(#isoDeep)" });
  [-19, -13, -7].forEach(function (x) {
    s += cubeAt(x, -12, 3.2, 2.6, 3.2, { top: "url(#isoTop)" });
  });
  s += cubeAt(11, -14, 9, 4.2, 5, { top: "url(#isoPlate)" });
  s += '<path d="M-2 -24 H6 M3 -28 L7 -24 L3 -20" ' + sr(c, .9, 2.0) + "/>";
  s += '<path d="M11 -44 V-30 M7 -35 L11 -29 L15 -35" ' + sr(c, .85, 2.0) + "/>";
  for (let i = -1; i <= 1; i++) s += led(i * 7.5, -26, i === 1 ? "#8197b1" : c, 1.0);
  return s;
}
/* GiST: overlapping shapes enclosed by a bounding box that gets rechecked */
function artPgGist(c) {
  let s = ground(c, 28, 9) + bxg(22, 10, 6, BASE, { top: "url(#isoDeep)" });
  s += cubeAt(-10, -14, 9, 5, 4, { top: "url(#isoTop)" });
  s += cubeAt(2, -18, 9, 5, 4, { top: "url(#isoPlate)" });
  s += '<path d="M-20 -22 H18 V-44 H-20 Z" ' + sr(c, .8, 1.8) + "/>";
  s += '<path d="M-20 -44 L18 -22" ' + sr("#cfe4ff", .3, 1.2) + "/>";
  s += led(2, -44, c, 1.2);
  return s;
}
/* BRIN: page slabs with one small summary marker per range */
function artPgBrin(c) {
  let s = ground(c, 32, 9) + bxg(26, 10, 5, BASE, { top: "url(#isoDeep)" });
  for (let i = -3; i <= 3; i++) s += topLine(26, 10, BASE - 10 - 5, i * 7.5, "#cfe4ff", .14, 3);
  [-18, -9, 0, 9, 18].forEach(function (x, i) {
    s += cubeAt(x, -14, 3.2, 2.6, i === 2 ? 5 : 4, { top: i === 2 ? "url(#isoPlate)" : "url(#isoTop)" });
  });
  s += '<path d="M-22 -44 H22" ' + sr(c, .75, 1.8) + "/>";
  [-18, 0, 18].forEach(function (x) { s += led(x, -44, c, 1.1); });
  return s;
}
/* Partial index: a long row of bars with only the matching few tall */
function artPgPartial(c) {
  let s = ground(c, 30, 9) + bxg(24, 10, 6, BASE, { top: "url(#isoDeep)" });
  [-20, -14, -8, -2, 4, 10, 16].forEach(function (x, i) {
    const hot = i === 1 || i === 4;
    s += cubeAt(x, -13, 3.2, 2.4, hot ? 7 : 3, { top: hot ? "url(#isoPlate)" : "url(#isoTop)" });
  });
  s += '<path d="M-14 -42 H4" ' + sr(c, .8, 1.8) + "/>";
  s += led(-14, -42, c, 1.2);
  return s;
}

const ART = {
  treePages:artTreePages, bloom:artBloom, sortedFiles:artSortedFiles, memory:artMemory,
  gpu:artAccelerator, model:artModel, bucket:artObjectBucket, replica:artReplica, deadLetter:artDeadLetter,
  adapter:artAdapter, calendar:artCalendar, wallet:artWallet,
  eventStore:artEventStore, readModel:artReadModel,
  synQueue:artSynQueue, acceptQueue:artAcceptQueue, epollSet:artEpollSet, eventLoop:artEventLoop, timeWait:artTimeWait,
  pgHeap:artPgHeap, pgDead:artPgDead, pgVisMap:artPgVisMap, pgCost:artPgCost, pgBloat:artPgBloat, pgWrap:artPgWrap,
  innoBuf:artInnoBuf, innoLru:artInnoLru, innoCbuf:artInnoCbuf, innoLogbuf:artInnoLogbuf, innoRedo:artInnoRedo, innoUndo:artInnoUndo, innoDblwr:artInnoDblwr,
  pgHash:artPgHash, pgBatch:artPgBatch, pgSort:artPgSort, pgList:artPgList, pgLoop:artPgLoop,
  pgTrgm:artPgTrgm, pgGin:artPgGin, pgPending:artPgPending, pgGist:artPgGist, pgBrin:artPgBrin, pgPartial:artPgPartial,
  server: artServer, database: artDatabase, cache: artCache, chip: artChip, table: artTable,
  queue: artQueue, globe: artGlobe, cloud: artCloud, shield: artShield, lock: artLock,
  bell: artBell, tray: artTray, refresh: artRefresh, user: artUser, phone: artPhone, browser: artBrowser,
  clock: artClock, container: artContainer, registry: artRegistry, cluster: artCluster,
  balancer: artBalancer, infra: artInfra, breaker: artBreaker, broker: artBroker,
  log: artLog, state: artState, columns: artColumnScan, sealed: artSealedValue,
  evidence: artEvidence, score: artScoreGrid, choice: artChoice, links: artHyperlinks,
  snapshot: artSnapshot, event: artEventFork, console: artAgentConsole,
  people: artPeople, custodian: artCustodian, bot: artBot, search: artSearch, document: artDocument,
  index: artIndex, checklist: artChecklist, slider: artSlider, worker: artWorker,
  transaction: artTransaction, tag: artTag, collector: artCollector, monitor: artMonitor, gateway: artGateway, fileShelf: artFileShelf, vector: artVector, ranking: artRanking, extract: artExtract
};

/* Per-lesson detail: a node id can pick a sharper illustration than its icon. */
const ART_OVERRIDE = {
 "database":{"shopper":"person","orders":"database","sorter":"ranking","planner":"worker","root":"treePages","branch":"treePages","leaf":"sortedFiles","composite":"index","reversed":"index","plan":"checklist","result":"tray"},
 "airflow":{"scheduler":"clock","window":"calendar","task":"worker","raw":"database","report":"monitor","late":"document"},
 "elasticsearch":{"writer":"server","viewer":"person","db":"database","search":"search","lookup":"search","buffer":"tray","segments":"index","analyzer":"worker","tokens":"extract","postings":"table","docs":"fileShelf","rank":"ranking"},
 "debezium":{"db":"database","binlog":"log","cdc":"collector","topic":"log","sink":"worker","index":"index","offset":"tag"},

 "online-ddl-expand-contract":{"ddl":"console","app":"server","db":"database","shadow":"replica","job":"worker","repl":"replica","mon":"monitor"},
 "opentelemetry":{"shopper":"user","collector":"collector","backend":"log","monitor":"monitor","spans":"document","waterfall":"monitor","pay":"server","inventory":"server"},
 "cloudfront":{"viewer":"user","other":"person","edge":"cache","key":"tag","origin":"server","deploy":"document"},
 "websocket":{"alice":"person","bob":"person","other":"person","relay":"broker","history":"log","gateway-a":"gateway","gateway-b":"gateway"},
 "amazon-sqs":{"client":"person","queue":"queue","worker-a":"worker","worker-b":"worker","result":"database","dlq":"deadLetter","converter":"worker"},
 "llm-models":{"format":"document","classify":"balancer","route":"index","embed":"vector","index":"vector","pool":"fileShelf","rank":"ranking","ordered":"ranking","extract":"extract","span":"document","generate":"model","eval":"checklist","task":"document","answer":"document","draft":"document"},
 "nginx":{"browser":"browser","gateway":"gateway","files":"fileShelf","cert":"checklist","logs":"log","clock":"clock"},
 "prometheus-grafana":{"prom":"collector","series":"log","query":"slider","dash":"monitor","rule":"checklist","alerts":"bell"},
 "ghcr-image-registry":{"registry":"registry","build":"worker","digest":"sealed","tag":"tag","identity":"shield","revision":"tag"},
 "docker-build-run-data":{"image":"registry","app":"container","newapp":"container","recipe":"document","client":"user","devpc":"console","build":"worker","layer":"sortedFiles"},
 "eks-pod-rollout":{"plane":"cluster","one":"container","two":"container","svc":"balancer","registry":"registry","probe":"checklist"},
 "olap-duckdb":{"file":"columns","prune":"search","result":"score"},
 "homomorphic-encryption":{"a":"document","b":"document","host":"sealed","key":"custodian","gate":"shield","out":"document"},
 "rag-foundations":{"doc":"document","chunk":"evidence","idx":"index","guard":"checklist","search":"search","llm":"model","answer":"document"},
 "domain-hybrid-rag-mapping":{"docs":"index","parser":"document","vec":"vector","kw":"search","search":"search","llm":"model","guard":"checklist","embed":"vector","rerank":"ranking"},
 "rag-quality-vs-latency":{"query":"document","retrieve":"search","result":"document","rerank":"ranking","context":"fileShelf","prefill":"gpu","decode":"model"},
 "local-agent-serving":{"agent":"bot","model":"model","policy":"shield","clock":"clock","tool":"worker","remote":"model"},
 "llm-lora-vllm-gpu-serving":{"base":"model","vllm":"gpu","registry":"registry","parser":"document","eval":"checklist","trainer":"gpu","adapter":"adapter"},
 "sft-dpo-learning":{"prefs":"choice","examples":"evidence","test":"checklist","base":"model","ref":"model","label":"checklist","outputs":"document","sft":"gpu","dpo":"gpu","structured":"document"},
 "model-evaluation-f1":{"scores":"score","cutoff":"slider","match":"checklist","counts":"score","test":"checklist","f1":"score","group":"score","precision":"score","recall":"score","correct":"checklist","missed":"evidence"},
 "async-event-architecture":{"topic":"event","queue":"queue","worker":"worker","dead":"deadLetter","status":"log","report":"monitor"},
 "rest-api-design-levels":{"client":"browser","actions":"links","booking":"document","store":"tag","web":"browser","gateway":"slider"},
 "transaction-isolation-levels":{"ta":"transaction","tb":"transaction","view":"snapshot","ssi":"checklist","duty":"table","sql":"transaction"},
 "redis-deep-dive":{"redis":"cache","client":"browser"},
 "kafka-deep-dive":{"topic":"log","dlq":"deadLetter","group":"cluster","offset":"tag","monitor":"monitor"},
 "cicd-docker-eks-elb":{"ci":"worker","image":"container","registry":"registry","cluster":"cluster","alb":"balancer","users":"people"},
 "terraform-iac-state":{"hcl":"document","state":"state","aws":"infra","manual":"console","tf":"console"},
 "msa-communication-patterns":{"user":"user","gw":"gateway","breaker":"breaker","broker":"broker"},
 "multi-agent-ssot-llm-wiki":{"toola":"bot","toolb":"bot","toolc":"bot","hub":"console","wiki":"index","code":"index","ci":"checklist"},
 "s3-upload-stuck":{"browser":"browser","worker":"worker","cache":"cache","kafka":"log","source":"bucket","result":"bucket","relay":"worker"},
 "outbox-distributed-lock":{"worker":"worker","kafka":"log","relay":"worker","dlq":"deadLetter"},
 "review-migration-cache-invalidation":{"redis":"cache","projector":"worker","bus":"broker"},
 "vertical-horizontal":{"lb":"balancer"},
 "napkin-math":{"logs":"log","day":"calendar","rate":"score","peak":"monitor"},
 "api-auth-idempotency-ratelimit":{"gateway":"gateway","ledger":"log","auth":"shield","thief":"user","redis":"cache"},
 "circuit-breaker-bulkhead":{"breaker":"breaker","pg":"gateway","fallback":"document"},
 "grpc-protobuf-api-gateway":{"app":"phone","lb":"balancer","pod-a":"container","pod-b":"container","pod-c":"container","db":"database","gw":"gateway","partner":"infra","stale":"phone"},
 "http-multiplex-routing":{"app":"browser","lb":"balancer","image":"server","net":"globe"},
 "inventory-lock-lease":{"seller":"user","other":"user","gate":"log"},
 "jvm-retained-heap":{"thread":"worker","heap":"memory","cache":"cache","dump":"snapshot"},
 "keyset-batch-checkpoint":{"job":"worker","index":"treePages","buffer":"tray","mark":"tag"},
 "latency-throughput":{"one":"worker","two":"worker"},
 "lsm-tree-btree":{"btree":"treePages","wal":"log","memtable":"memory","bloom":"bloom","sstable":"sortedFiles","compaction":"worker"},
 "multi-region-consistency":{"merge":"worker","repair":"refresh"},
 "mvcc-version-retention":{"pg":"sortedFiles","mysql":"database","undo":"log","clean":"worker","writer":"user"},
 "pod-limits-graceful-shutdown":{"lb":"balancer","pod":"container","mem":"memory","kube":"worker","control":"cluster"},
 "query-stats-partition-pruning":{"query":"document","plan":"worker","parts":"columns","actual":"score"},
 "raft-quorum-consensus":{"client":"console","n1":"replica","n2":"replica","n3":"replica","storage":"database"},
 "replication-lag-read-your-writes":{"app":"server","router":"gateway","primary":"database","replica":"replica","replica2":"replica","alert":"monitor"},
 "service-mesh-mtls-rollout":{"batch":"worker","gw":"gateway","istiod":"cluster","pay":"server","other":"server"},
 "spring-transaction-proxy":{"proxy":"gateway","audit":"log"},
 "transfer-transaction-acid":{"api":"document","db":"transaction","log":"log","debit":"wallet","credit":"wallet"},
 "worker-queue-dlq-backoff":{"api":"server","queue":"queue","worker":"worker","db":"database","retry":"refresh","dlq":"deadLetter","mon":"bell"},
 "event-sourcing-cqrs":{"cmd":"server","store":"eventStore","proj":"worker","view":"readModel","query":"gateway","snap":"snapshot","replay":"refresh"},
 "linux-socket-epoll-tuning":{"client":"user","synq":"synQueue","acceptq":"acceptQueue","boss":"server","epoll":"epollSet","worker":"eventLoop","tw":"timeWait","mon":"monitor"},
 "postgres-vacuum-bloat-wraparound":{"heap":"pgHeap","dead":"pgDead","vm":"pgVisMap","vacuum":"refresh","autovac":"bell","cost":"pgCost","bloat":"pgBloat","wrap":"pgWrap"},
 "innodb-buffer-redo-doublewrite":{"buf":"innoBuf","lru":"innoLru","cbuf":"innoCbuf","cleaner":"refresh","redo":"innoRedo","logbuf":"innoLogbuf","undo":"innoUndo","dblwr":"innoDblwr","data":"database"},
 "postgres-join-algorithms-big-in":{"cust":"table","hash":"pgHash","orders":"table","semi":"shield","plan":"server","nl":"pgLoop","tmp":"pgBatch","sort":"pgSort","inl":"pgList","sub":"bell"},
 "postgres-special-indexes":{"query":"browser","btree":"table","trgm":"pgTrgm","gin":"pgGin","jsonb":"database","pending":"pgPending","gist":"pgGist","brin":"pgBrin","partial":"pgPartial","plan":"server"}
};
function kindOf(id, icon, custom, lessonId) {
  const ov = ART_OVERRIDE[lessonId];
  if (ov && ov[id]) return ov[id];
  if (custom) {
    if (id === "browser") return "browser";
    if (id === "db") return "database";
    if (id === "cache") return "cache";
    if (id === "dns") return "globe";
    if (id === "cdn") return "cloud";
    if (id === "lb") return "balancer";
    return "server";
  }
  return ART[icon] ? icon : "server";
}

/* --- flat character icons: every kind has its own shape and colour --- */
const FC = { blue: "#4f8cff", navy: "#3e5f9e", teal: "#2bb3a3", green: "#3cc49a", violet: "#8a5cf6", amber: "#f5b13d",
  orange: "#f08a5d", red: "#e5484d", pink: "#ef6f8e", cyan: "#41b8d5", paper: "#ffffff", line: "#c9d3e3", ink: "#2a2f45" };
const SHIRTS = ["#f08a5d", "#4f8cff", "#3cc49a", "#b57bff", "#f2b84b", "#ef6f8e", "#41b8d5"];
const HAIR = ["#3a2a22", "#1f1d2b", "#5b3a29", "#2b2b2b"];
function hashId(id) { let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
const R = (x, y, w, h, r, f, extra) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + (extra || '') + '/>';
const C = (x, y, r, f, extra) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (extra || '') + '/>';
const P = (d, f, extra) => '<path d="' + d + '" fill="' + (f || 'none') + '"' + (extra || '') + '/>';
const S = (d, c, w) => P(d, 'none', ' stroke="' + c + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"');
const T = (x, y, s, f, t) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + s + '" font-weight="800" fill="' + f + '">' + t + '</text>';

function fPerson(id, x, y, s) {
  const h = hashId(id), shirt = SHIRTS[h % SHIRTS.length], hair = HAIR[(h >> 3) % HAIR.length];
  return '<g transform="translate(' + (x || 0) + ',' + (y || 0) + ') scale(' + (s || 1) + ')">' +
    P('M-30 30 C-30 6 -18 -4 0 -4 C18 -4 30 6 30 30 Z', shirt) + P('M-9 -4 L0 9 L9 -4 Z', '#fff', ' opacity=".9"') +
    R(-6, -12, 12, 10, 4, '#e9b48f') + C(0, -27, 17, '#f6cba8') +
    P('M-17 -27 C-18 -43 -6 -48 2 -47 C13 -46 19 -38 17 -28 C12 -35 4 -38 -3 -36 C-9 -34 -14 -31 -17 -27 Z', hair) +
    C(-6, -24, 2, '#2a2230') + C(6, -24, 2, '#2a2230') + S('M-5 -17 Q0 -13 5 -17', '#b8664a', 2) +
    C(-11, -19, 3, '#f39a8a', ' opacity=".45"') + C(11, -19, 3, '#f39a8a', ' opacity=".45"') + '</g>';
}
const fTeam = (id) => fPerson(id + "b", -24, 8, .72) + fPerson(id + "c", 24, 8, .72) + fPerson(id, 0, 14, .86);
function fCustodian(id) { return fPerson(id, -8, 0, 1) + C(24, 4, 9, FC.amber) + R(22, 10, 5, 18, 2, FC.amber) + R(26, 20, 6, 4, 1, FC.amber) + C(24, 4, 3.5, '#7a4e0b'); }
function fBot() {
  return S('M0 -54 V-64', '#9aa6b8', 3) + C(0, -66, 5, FC.red) + R(-30, -54, 60, 44, 12, '#dfe8f7') + R(-22, -46, 44, 28, 8, FC.ink) +
    C(-10, -32, 5, '#5ef0d0') + C(10, -32, 5, '#5ef0d0') + R(-24, -6, 48, 36, 10, FC.cyan) + R(-10, 4, 20, 6, 3, '#d8fbff') + R(-38, -40, 8, 18, 4, '#9aa6b8') + R(30, -40, 8, 18, 4, '#9aa6b8');
}
function fOrg() {
  let w = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) w += R(-20 + c * 15, -34 + r * 16, 9, 10, 2, '#e9e4ff');
  return R(-30, -48, 60, 78, 6, '#7c6cf0') + w + R(-8, 14, 16, 16, 2, '#4b3fb8') + S('M-2 -48 L-2 -70', '#4b3fb8', 3) + P('M-2 -70 L16 -64 L-2 -58 Z', FC.amber);
}
function fHospital() {
  let w = ''; for (const [x, y] of [[-25, -26], [13, -26], [-25, -8], [13, -8]]) w += R(x, y, 12, 10, 2, '#9cc2ff');
  return R(-34, -40, 68, 70, 6, '#f4f7fb') + R(-34, -46, 68, 12, 5, FC.blue) + R(-12, -72, 24, 24, 5, '#fff', ' stroke="' + FC.red + '" stroke-width="2"') +
    S('M0 -67 V-53 M-7 -60 H7', FC.red, 5) + w + R(-9, 8, 18, 22, 3, FC.blue);
}
function fDatabase(id, col) {
  const c = col || FC.teal, band = (y) => S('M-28 ' + y + ' C-28 ' + (y + 10) + ' 28 ' + (y + 10) + ' 28 ' + y, 'rgba(0,0,0,.25)', 2.5);
  return P('M-28 -50 V20 C-28 32 28 32 28 20 V-50 Z', c) + '<ellipse cx="0" cy="-50" rx="28" ry="10" fill="#ffffff" opacity=".55"/>' +
    '<ellipse cx="0" cy="-50" rx="28" ry="10" fill="' + c + '" opacity=".55"/>' + band(-26) + band(-2) + C(18, -12, 3, '#fff') + C(18, 12, 3, '#fff');
}
function fCache() { return fDatabase('', FC.red) + P('M4 -44 L-8 -22 H2 L-4 -2 L12 -28 H2 Z', FC.amber, ' stroke="#fff" stroke-width="1.5"'); }
function fServer() {
  let s = ''; for (let i = 0; i < 3; i++) { const y = -56 + i * 28;
    s += R(-30, y, 60, 24, 5, FC.navy) + R(-22, y + 9, 26, 5, 2.5, '#9fb8e8') + C(16, y + 12, 3, '#5ef0a6') + C(24, y + 12, 3, '#ffd166'); }
  return s;
}
function fChip() {
  let p = ''; for (let i = -1; i <= 1; i++) { const o = i * 14;
    p += R(o - 3, -62, 6, 12, 2, '#c7b2ff') + R(o - 3, 18, 6, 12, 2, '#c7b2ff') + R(-42, o - 19, 12, 6, 2, '#c7b2ff') + R(30, o - 19, 12, 6, 2, '#c7b2ff'); }
  return p + R(-32, -52, 64, 72, 10, FC.violet) + R(-20, -38, 40, 44, 6, '#6d3fe0') + T(0, -9, 18, '#f3ecff', 'AI');
}
function fDoc(id, tab, lines) {
  let l = ''; for (let r = 0; r < 5; r++) l += R(-18, -30 + r * 10, r % 2 ? 26 : 36, 4, 2, FC.line);
  return P('M-28 -60 H14 L28 -46 V30 H-28 Z', '#fff') + P('M14 -60 V-46 H28 Z', '#dfe6f1') + R(-28, -60, 8, 90, 0, tab || FC.amber) + (lines || l);
}
function fTable() {
  let l = ''; for (let r = 0; r < 4; r++) l += R(-20, -34 + r * 13, 40, 8, 2, r ? '#d9f3e6' : FC.green);
  return fDoc('', FC.green, l);
}
function fEvidence() { return fDoc('', FC.blue, R(-18, -30, 36, 4, 2, FC.line) + R(-18, -20, 30, 4, 2, FC.line) + R(-20, -10, 40, 14, 3, '#fff2b3') + R(-18, -6, 34, 5, 2, FC.amber) + R(-18, 12, 26, 4, 2, FC.line)); }
function fExtract() { return fDoc('', FC.pink, R(-18, -30, 36, 4, 2, FC.line) + R(-18, -16, 36, 4, 2, FC.line) + R(-20, -6, 30, 12, 3, 'none', ' stroke="' + FC.pink + '" stroke-width="2.5" stroke-dasharray="4 3"') + R(-18, 14, 30, 4, 2, FC.line)) + S('M14 0 H32', FC.pink, 3) + P('M30 -6 L38 0 L30 6 Z', FC.pink); }
function fChecklist() {
  let l = ''; for (let r = 0; r < 3; r++) { const y = -32 + r * 18; l += R(-18, y, 10, 10, 2, r < 2 ? FC.green : '#fff', ' stroke="' + FC.green + '" stroke-width="2"') + (r < 2 ? S('M-16 ' + (y + 5) + ' l3 3 l5 -6', '#fff', 2) : '') + R(-4, y + 3, 22, 4, 2, FC.line); }
  return R(-28, -56, 56, 86, 6, '#fff') + R(-12, -62, 24, 12, 4, FC.navy) + l;
}
function fTray() {
  return P('M-36 -40 H-10 L-2 -32 H36 V30 H-36 Z', '#e89a2c') + R(-24, -48, 44, 36, 3, '#fff') + R(-18, -40, 30, 4, 2, FC.line) + R(-18, -32, 22, 4, 2, FC.line) +
    P('M-36 -22 H36 V30 H-36 Z', FC.amber) + R(-12, -6, 24, 6, 3, '#ffe2a8');
}
function fFileShelf() {
  let s = R(-38, -60, 76, 90, 6, '#8a6a4a') + R(-32, -54, 64, 84, 3, '#5b4330');
  const cols = [FC.blue, FC.amber, FC.green, FC.pink, FC.cyan, FC.violet];
  for (let r = 0; r < 2; r++) { s += R(-32, -14 + r * 42, 64, 4, 1, '#8a6a4a'); for (let i = 0; i < 5; i++) s += R(-28 + i * 12, -48 + r * 42, 9, 34, 2, cols[(i + r) % 6]); }
  return s;
}
function fLock() { return S('M-18 -16 V-34 A18 18 0 0 1 18 -34 V-16', '#9aa6b8', 9) + R(-30, -20, 60, 50, 9, FC.amber) + C(0, 0, 7, '#7a4e0b') + R(-3, 2, 6, 14, 3, '#7a4e0b'); }
function fSealed() { return R(-34, -44, 68, 60, 8, FC.violet) + P('M-34 -40 L0 -10 L34 -40', 'none', ' stroke="#d9c8ff" stroke-width="3"') + C(0, 8, 14, FC.red) + T(0, 13, 13, '#fff', '#'); }
function fCloud() {
  return P('M-30 24 C-46 24 -48 0 -32 -4 C-34 -26 -8 -36 4 -22 C12 -40 40 -34 38 -12 C54 -10 52 24 34 24 Z', '#e8f3ff', ' stroke="#7fb4f5" stroke-width="3"') +
    S('M-14 6 H18', FC.blue, 4) + S('M-8 -6 H10', '#9cc2ff', 4);
}
function fInfra() { return fCloud() + R(-20, -4, 14, 16, 3, FC.navy) + R(-2, -10, 14, 22, 3, FC.blue) + R(16, 0, 10, 12, 3, FC.teal); }
function fGlobe() {
  return C(0, -16, 38, '#d9e8ff', ' stroke="' + FC.blue + '" stroke-width="4"') +
    S('M-38 -16 H38 M0 -54 C-16 -36 -16 4 0 22 M0 -54 C16 -36 16 4 0 22 M-32 -36 H32 M-32 4 H32', FC.blue, 3);
}
function fBrowser() {
  return R(-40, -56, 80, 80, 8, '#fff') + R(-40, -56, 80, 14, 7, FC.blue) + C(-31, -49, 2.5, '#fff') + C(-23, -49, 2.5, '#fff') +
    R(-30, -34, 60, 10, 3, '#d9e8ff') + R(-30, -18, 28, 30, 4, '#9cc2ff') + R(4, -18, 26, 6, 3, FC.line) + R(4, -6, 20, 6, 3, FC.line);
}
function fLinks() { return fBrowser() + S('M10 -4 a7 7 0 0 1 10 -10 l6 -6 a7 7 0 0 1 10 10 l-6 6', FC.orange, 4) + S('M22 4 a7 7 0 0 1 -10 10', FC.orange, 4); }
function fPhone() { return R(-22, -62, 44, 92, 9, '#2c3a52') + R(-17, -52, 34, 70, 4, '#9cc2ff') + C(0, 24, 3, '#9aa6b8'); }
function fRefresh() {
  return C(0, -14, 38, FC.green) + S('M-20 -14 A20 20 0 0 1 14 -28', '#fff', 6) + P('M8 -38 L18 -27 L4 -22', '#fff') +
    S('M20 -14 A20 20 0 0 1 -14 0', '#fff', 6) + P('M-8 10 L-18 -1 L-4 -6', '#fff');
}
function fShield() {
  return P('M0 -66 L34 -54 V-18 C34 6 18 22 0 30 C-18 22 -34 6 -34 -18 V-54 Z', '#2f9e6f') + P('M0 -56 L26 -47 V-18 C26 0 14 13 0 20 Z', FC.green) +
    S('M-14 -18 L-3 -7 L16 -30', '#fff', 7);
}
function fBreaker() {
  return R(-30, -60, 60, 90, 8, '#d7dde8') + R(-22, -50, 44, 70, 5, '#2c3a52') + C(-8, -32, 6, FC.red) + C(8, -32, 6, '#4a5568') +
    R(-6, -16, 12, 30, 4, FC.amber) + S('M-14 22 L14 22', '#9aa6b8', 3) + P('M-2 -12 L6 -2 H0 L4 8', 'none', ' stroke="#2c3a52" stroke-width="2"');
}
function fQueue() { let s = ''; for (let i = 0; i < 4; i++) s += R(-34, -54 + i * 20, 68, 15, 5, ['#41b8d5', '#5fc8e0', '#8ad9ea', '#bfeaf3'][i]); return s + P('M40 -50 V18 L46 10 M40 18 L34 10', 'none', ' stroke="#41b8d5" stroke-width="3" stroke-linecap="round"'); }
function fLog() {
  let s = R(-40, -40, 80, 40, 8, '#2c3a52'); const c = [FC.cyan, FC.cyan, FC.green, FC.green, FC.amber, FC.violet];
  for (let i = 0; i < 6; i++) s += R(-34 + i * 12, -34, 9, 28, 2, c[i]);
  return s + P('M40 -24 L52 -20 L40 -16 Z', FC.cyan);
}
function fBroker() { return C(0, -14, 20, FC.orange) + C(0, -14, 9, '#fff') + [[-34, -44], [34, -44], [-34, 16], [34, 16]].map(([x, y]) => S('M0 -14 L' + x + ' ' + y, FC.orange, 3) + R(x - 9, y - 7, 18, 14, 4, '#ffd0b8')).join(''); }
function fEvent() { return C(-28, -14, 12, FC.amber) + S('M-16 -14 H0 M0 -14 L22 -40 M0 -14 L22 -14 M0 -14 L22 12', FC.amber, 3.5) + [-40, -14, 12].map(y => C(30, y, 8, '#ffe2a8', ' stroke="' + FC.amber + '" stroke-width="3"')).join(''); }
function fBell() { return P('M-26 10 C-22 4 -22 -6 -22 -18 C-22 -36 -12 -48 0 -48 C12 -48 22 -36 22 -18 C22 -6 22 4 26 10 Z', FC.amber) + R(-30, 8, 60, 8, 4, '#d9952a') + C(0, 22, 7, '#d9952a') + C(20, -42, 7, FC.red); }
function fClock() {
  return C(0, -14, 38, '#fff', ' stroke="' + FC.orange + '" stroke-width="6"') + [0, 90, 180, 270].map(a => '<rect x="-2" y="-48" width="4" height="8" rx="2" fill="' + FC.ink + '" transform="rotate(' + a + ' 0 -14)"/>').join('') +
    S('M0 -14 V-38', FC.ink, 4) + S('M0 -14 L16 -4', FC.orange, 4) + C(0, -14, 4, FC.ink);
}
function fContainer() {
  return R(-40, -46, 80, 56, 4, FC.blue) + [-30, -18, -6, 6, 18, 30].map(x => R(x - 2, -40, 4, 44, 2, '#2f6fd6')).join('') + R(-40, 10, 80, 8, 2, '#2c5bb0') + R(-44, -50, 88, 6, 3, '#7fb0ff');
}
function fRegistry() {
  let s = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s += R(-36 + c * 25, -58 + r * 30, 22, 24, 3, [FC.blue, FC.teal, FC.violet][(r + c) % 3]) + R(-33 + c * 25, -54 + r * 30, 16, 3, 1.5, '#ffffff', ' opacity=".6"');
  return R(-42, -64, 84, 98, 8, '#2c3a52') + s;
}
function fCluster() {
  return '<polygon points="0,-66 36,-46 36,-6 0,14 -36,-6 -36,-46" fill="' + FC.blue + '"/>' + C(0, -26, 16, '#fff') +
    [0, 72, 144, 216, 288].map(a => '<rect x="-2" y="-42" width="4" height="14" rx="2" fill="#fff" transform="rotate(' + a + ' 0 -26)"/>').join('') + C(0, -26, 6, FC.blue) +
    [[-30, 24], [0, 30], [30, 24]].map(([x, y]) => R(x - 9, y - 7, 18, 14, 4, FC.teal)).join('');
}
function fBalancer() {
  return C(0, -30, 18, FC.cyan) + S('M-9 -30 H9 M3 -36 L9 -30 L3 -24', '#fff', 3) + S('M0 -12 V0 M0 0 L-28 18 M0 0 L28 18 M0 0 V18', FC.cyan, 3) +
    [-28, 0, 28].map(x => R(x - 10, 18, 20, 14, 4, FC.navy)).join('') + S('M0 -64 V-48', FC.cyan, 3);
}
function fGateway() {
  return R(-40, -56, 12, 86, 4, FC.violet) + R(28, -56, 12, 86, 4, FC.violet) + R(-40, -62, 80, 14, 6, '#6d3fe0') +
    S('M-20 -14 H16 M8 -22 L18 -14 L8 -6', FC.green, 5) + R(-22, 8, 44, 6, 3, '#c7b2ff');
}
function fState() { return fDoc('', FC.violet, T(0, -16, 13, FC.violet, '{ }') + R(-18, -6, 36, 4, 2, FC.line) + R(-18, 4, 26, 4, 2, FC.line) + R(-18, 14, 32, 4, 2, FC.line)); }
function fColumns() { const c = [FC.amber, '#ffd98a', FC.amber, '#ffd98a', FC.amber]; return R(-40, -60, 80, 90, 6, '#2c3a52') + c.map((f, i) => R(-34 + i * 14, -54, 11, 78, 3, f)).join('') + R(-36, -58, 32, 82, 4, 'none', ' stroke="#fff" stroke-width="2.5"'); }
function fScore() {
  let s = R(-36, -60, 72, 90, 8, '#fff'); const v = [.9, .55, .75, .35];
  v.forEach((x, i) => { s += R(-28, -50 + i * 20, 56, 12, 4, '#e6ecf5') + R(-28, -50 + i * 20, 56 * x, 12, 4, [FC.green, FC.amber, FC.green, FC.red][i]); });
  return s;
}
function fChoice() { return R(-40, -50, 34, 54, 6, '#fff', ' stroke="' + FC.green + '" stroke-width="4"') + R(6, -50, 34, 54, 6, '#fff', ' stroke="#c9d3e3" stroke-width="3"') + S('M-32 -22 l7 7 l12 -14', FC.green, 4) + S('M15 -28 l14 14 M29 -28 l-14 14', FC.red, 4) + R(-34, 12, 68, 10, 5, FC.line); }
function fSnapshot() { return R(-40, -48, 80, 60, 10, FC.ink) + R(-18, -58, 26, 14, 4, FC.ink) + C(0, -18, 20, '#9cc2ff', ' stroke="#fff" stroke-width="4"') + C(0, -18, 8, FC.blue) + C(28, -38, 4, FC.amber); }
function fConsole() { return R(-42, -56, 84, 70, 8, FC.ink) + R(-42, -56, 84, 12, 6, '#4a5568') + S('M-30 -30 l10 8 l-10 8', FC.green, 4) + R(-14, -18, 30, 5, 2.5, FC.green) + R(-10, 22, 20, 8, 2, '#4a5568') + R(-24, 28, 48, 4, 2, '#4a5568'); }
function fSearch() { return C(-6, -24, 26, '#d9e8ff', ' stroke="' + FC.blue + '" stroke-width="8"') + S('M12 -6 L34 18', FC.navy, 12) + P('M-18 -34 A14 14 0 0 1 -2 -40', 'none', ' stroke="#fff" stroke-width="4" stroke-linecap="round"'); }
function fIndex() {
  let s = ''; for (let i = 0; i < 4; i++) s += R(-30, -54 + i * 20, 60, 16, 4, '#fff') + R(-26, -50 + i * 20, 8, 8, 2, [FC.blue, FC.teal, FC.violet, FC.amber][i]) + R(-12, -48 + i * 20, 34, 4, 2, FC.line);
  return R(-38, -62, 76, 94, 8, FC.navy) + s;
}
function fSlider() {
  return R(-40, -56, 80, 80, 10, '#fff') + [-36, -14, 8].map((y, i) => R(-30, y, 60, 6, 3, '#e6ecf5') + R(-30, y, [40, 20, 50][i], 6, 3, FC.orange) + C(-30 + [40, 20, 50][i], y + 3, 7, '#fff', ' stroke="' + FC.orange + '" stroke-width="3"')).join('');
}
function fWorker() {
  const gear = (cx, cy, r, f) => [0, 45, 90, 135].map(a => '<rect x="' + (cx - 3.5) + '" y="' + (cy - r - 5) + '" width="7" height="' + (2 * r + 10) + '" rx="2" fill="' + f + '" transform="rotate(' + a + ' ' + cx + ' ' + cy + ')"/>').join('') + C(cx, cy, r, f) + C(cx, cy, r * .4, '#fff');
  return gear(-10, -26, 20, FC.navy) + gear(20, 4, 13, FC.orange);
}
function fTransaction() { return R(-36, -56, 72, 84, 8, '#fff') + R(-36, -56, 72, 16, 8, FC.violet) + T(0, -44, 10, '#fff', 'BEGIN') + R(-26, -28, 52, 6, 3, FC.line) + R(-26, -16, 40, 6, 3, FC.line) + R(-26, -4, 46, 6, 3, FC.line) + R(-26, 10, 52, 13, 6, FC.green) + T(0, 20, 9, '#fff', 'COMMIT'); }
function fTag() { return P('M-36 -40 H6 L36 -10 L6 20 H-36 Z', FC.pink) + C(-22, -10, 6, '#fff') + R(-8, -14, 26, 8, 4, '#ffd0dc'); }
function fCollector() { return C(0, 2, 26, FC.orange) + C(0, 2, 12, '#fff') + [[-30, -48], [0, -60], [30, -48]].map(([x, y]) => S('M' + x + ' ' + y + ' L0 -18', '#ffb98a', 3) + C(x, y, 7, FC.orange)).join(''); }
function fMonitor() { return R(-42, -60, 84, 60, 8, FC.ink) + S('M-32 -16 L-16 -30 L-2 -22 L14 -44 L32 -36', FC.green, 4) + R(-6, 0, 12, 18, 2, '#4a5568') + R(-24, 16, 48, 8, 4, '#4a5568'); }
function fVector() { return C(0, -14, 36, '#efe7ff') + [[-14, -30], [6, -36], [18, -20], [-20, -4], [4, -2], [22, 6], [-8, 12]].map(([x, y], i) => C(x, y, 6, i < 3 ? FC.violet : FC.cyan)).join('') + S('M-14 -30 L6 -36 L18 -20', FC.violet, 2); }
function fRanking() { return [[-28, 26, FC.line, 3], [0, 40, FC.amber, 1], [28, 32, FC.line, 2]].map(([x, h, f, n]) => R(x - 12, 26 - h, 24, h, 3, f) + T(x, 22, 12, n === 1 ? '#7a4e0b' : '#4a5568', n)).join('') + P('M0 -40 l5 10 l11 1 l-8 7 l3 11 l-11 -6 l-11 6 l3 -11 l-8 -7 l11 -1 Z', FC.amber); }

const FLAT = {
  user: fPerson, person: fPerson, people: fTeam, team: fTeam, custodian: fCustodian, bot: fBot, org: fOrg, hospital: fHospital,
  database: fDatabase, cache: fCache, server: fServer, chip: fChip, table: fTable, doc: fDoc, document: fDoc, evidence: fEvidence, extract: fExtract,
  checklist: fChecklist, tray: fTray, fileShelf: fFileShelf, lock: fLock, sealed: fSealed, cloud: fCloud, infra: fInfra, globe: fGlobe,
  browser: fBrowser, links: fLinks, phone: fPhone, refresh: fRefresh, shield: fShield, breaker: fBreaker, queue: fQueue, log: fLog,
  broker: fBroker, event: fEvent, bell: fBell, clock: fClock, container: fContainer, registry: fRegistry, cluster: fCluster,
  balancer: fBalancer, gateway: fGateway, state: fState, columns: fColumns, score: fScore, choice: fChoice, snapshot: fSnapshot,
  console: fConsole, search: fSearch, index: fIndex, slider: fSlider, worker: fWorker, transaction: fTransaction, tag: fTag,
  collector: fCollector, monitor: fMonitor, vector: fVector, ranking: fRanking
};
function flatNode(id, c, kind, state) {
  const art = FLAT[kind] || fServer, on = state && state !== "idle";
  return '<g transform="translate(0,-14)"><ellipse cx="0" cy="32" rx="44" ry="11" fill="#060b13" opacity=".55"/>' +
    '<ellipse cx="0" cy="32" rx="44" ry="10" fill="none" stroke="' + c + '" stroke-width="' + (on ? 3 : 1.5) + '" stroke-opacity="' + (on ? .95 : .35) + '"/>' +
    (on ? '<ellipse cx="0" cy="32" rx="52" ry="15" fill="' + c + '" opacity=".18" filter="url(#isoGlow)"/>' : '') +
    '<g data-art-kind="' + kind + '" opacity="' + (state === "idle" ? .8 : 1) + '">' + art(id) + '</g></g>';
}

function node3(id, c, icon, custom, lessonId, state) {
  const kind = kindOf(id, icon, custom, lessonId);
  if (FLAT[kind]) return flatNode(id, c, kind, state);
  return platform(c) + '<g data-art-kind="' + kind + '" transform="translate(0,3) scale(1.26)">' + ART[kind](c) + '</g>';
}

// Object materials describe roles. The platform and packets carry the live step state.
const finishes = [
  ["#8dbbe7","server replica cluster infra container registry monitor console clock pgLoop pgGist"],
  ["#e3b97e","database table log document index evidence sortedFiles treePages fileShelf columns tray bucket snapshot wallet eventStore readModel pgHeap pgDead pgVisMap innoBuf innoRedo pgBatch pgSort pgList pgBrin pgPartial"],
  ["#78d3c0","queue cache memory globe cloud broker event balancer gateway collector links synQueue acceptQueue pgBloat innoCbuf innoLogbuf pgHash pgTrgm pgGin pgPending"],
  ["#c9adf0","model gpu chip bot vector score ranking extract search worker slider adapter epollSet eventLoop pgCost"],
  ["#f1ae8d","lock shield sealed breaker custodian deadLetter pgWrap innoUndo innoDblwr"],
  ["#b6d59e","user people browser phone checklist transaction state tag choice refresh bell bloom calendar timeWait innoLru"]
];
const finishOf = new Map(finishes.flatMap(([, kinds],i)=>kinds.split(" ").map(kind=>[kind,i])));
function installMapModels(defs) {
  const atlas=window.MotionNotesAtlas;
  const colors=finishes.map(([color])=>color);
  const ns=defs.namespaceURI;
  defs.innerHTML=artDefs()+atlas.defs({colors,bg:"#182536"});
  const models=new Map();
  return function modelFor(n,lessonId) {
    const selected=kindOf(n.id,n.icon,lessonId==="http-request-journey",lessonId);
    const kind=selected==="person" ? "user" : selected;
    if (models.has(kind)) return models.get(kind);
    const finish=finishOf.get(kind) ?? 0;
    const symbol=document.createElementNS(ns,"g");
    const drawing=document.createElementNS(ns,"g");
    symbol.id="lesson-model-"+kind;
    drawing.innerHTML=atlas.material(ART[kind](colors[finish]),finish);
    // On the map the contact shadow belongs to the lifting pedestal.
    drawing.querySelectorAll(".iso-contact").forEach(shadow=>shadow.remove());
    symbol.append(drawing);
    defs.append(symbol);
    const box=drawing.getBBox();
    const scale=Math.min(76/box.width,64/box.height);
    const cx=box.x+box.width/2, bottom=box.y+box.height;
    drawing.setAttribute("transform",`scale(${scale}) translate(${-cx} ${-bottom})`);
    const model={kind,href:"#"+symbol.id,width:box.width*scale,height:box.height*scale};
    models.set(kind,model);
    return model;
  };
}

function supports(lesson){
  const stage=lesson && lesson.stage;
  return Boolean(stage && Array.isArray(stage.nodes) && stage.nodes.length &&
    Array.isArray(stage.edges) && Array.isArray(lesson.steps) && lesson.steps.length);
}
function create(svg, esc) {
  const mobile = matchMedia("(max-width: 690px)");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const captionFor = (lesson, i) => {
    const shots = storyboards[lesson.id]?.shots;
    return shots?.length === lesson.steps.length ? shots[i]?.[1] : null;
  };
  return {mobile, reduce, ...window.MotionNotesLessonMap.create(svg, reduce, esc, captionFor, installMapModels)};
}
window.MotionNotesIso={supports,create,art:{defs:artDefs,node:node3,kind:kindOf,types:Object.keys(ART)}};
})();
