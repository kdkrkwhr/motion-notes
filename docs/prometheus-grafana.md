# Prometheus & Grafana: 참고 자료와 예시의 범위

- [Prometheus 개요](https://prometheus.io/docs/introduction/overview/): 지표 수집, 시계열 저장, 질의와 알림.
- [Jobs and instances](https://prometheus.io/docs/concepts/jobs_instances/): `job`, `instance`, 수집 성공 여부를 나타내는 `up`.
- [PromQL 함수](https://prometheus.io/docs/prometheus/latest/querying/functions/#rate): 카운터 증가율, 재시작으로 생긴 카운터 리셋 보정.
- [Grafana Prometheus 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/prometheus/): 시간 범위에 맞춰 조회하고 시각화하는 경로.
- [Prometheus 알림 규칙](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/): 평가, Pending/Firing, 지속 조건.
- [Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/): 그룹화, 중복 제거와 라우팅.

레이블 값 A/B와 요청·오류율·샘플 수치는 동작을 설명하기 위한 가상 예시입니다. 알림 예시는 Prometheus가 조건을 평가하고 Alertmanager가 전달하는 한 구성만 다룹니다. 장면에 나오는 모니터와 수집기 SVG는 설명용 창작 그림입니다.
