/* Motion Notes · technology atlas. These plates and shapes are original artwork.
   Vendor marks, when present, are separate, unaltered reference links. */
(function () {
"use strict";

const sets = {
  "lsm-tree-btree": ["스토리지 엔진", "B+Tree · LSM-Tree", "#121722", "#83d8ee", "#91dfc8", "#ffd095", "sheet", "", ["wal","sstable"]],
  "database": ["Database","INDEX · QUERY PLAN","#17263c","#9cc8ff","#77dfbf","#ffcf94","column","DULRSFD",["root","branch","composite","plan"]],
  "airflow": ["Airflow","SCHEDULE · DATA INTERVAL","#172c2c","#81e1cf","#aac4ff","#ffd283","sheet","DRSLUFR",["scheduler","window","report","late"]],
  "elasticsearch": ["Elasticsearch","SEARCH · REFRESH","#242039","#cdb7ff","#8ce0c5","#ffcf82","choice","DFRSULD",["analyzer","postings","rank","segments"]],
  "debezium": ["Debezium","CHANGE DATA CAPTURE","#2c2419","#ffcf87","#a1e1c0","#a7c7ff","event","DUSFRLDU",["binlog","cdc","topic","offset"]],
  "opentelemetry": ["OpenTelemetry","DISTRIBUTED TRACING","#172337","#a6c3ff","#6ce0ba","#ffc987","signal","DFULRSD",["checkout","collector","waterfall"]],
  "cloudfront": ["CloudFront","EDGE CACHE","#122c33","#8fdfd0","#9cc9ff","#ffbf88","crate","DULSFRL",["edge","key","origin"]],
  "websocket": ["WebSocket","PERSISTENT CONNECTION","#261d35","#dcc4ff","#83e1bd","#ffb5a0","http","ULRDFSU",["alice","bob","relay","history"]],
  "amazon-sqs": ["Amazon SQS","MANAGED WORK QUEUE","#2b2218","#ffd089","#8be2c4","#a9c6ff","event","DUSFRLDU",["queue","worker-b","dlq"]],
  "llm-models": ["LLM 모델","MODEL ROLES","#201a34","#c3a8f6","#a1dfc8","#ffd091","choice","DFULRSFR",["generate","embed","rank","extract"]],
  "nginx": ["Nginx","WEB SERVER · REVERSE PROXY","#132921","#89dfaa","#a9ceef","#efb580","http","DLURFSD",["gateway","files","cert","a"]],
  "prometheus-grafana": ["Prometheus & Grafana","SCRAPE · QUERY · ALERT","#2b211e","#ffc285","#8bdeda","#a7b6ef","sheet","DRFLUSR",["prom","dash","rule","alerts"]],
  "ghcr-image-registry": ["GHCR","IMAGE REGISTRY","#101328","#b99cff","#48ddbc","#f4bf73","crate","DRULFS",["registry","digest","identity"]],
  "docker-build-run-data": ["Docker","CONTAINER LIFECYCLE","#0a203c","#4bacfc","#54e4dd","#f5bc78","crate","ULDRSF",["app","image","newapp"]],
  "eks-pod-rollout": ["EKS","KUBERNETES ROLLOUT","#26182a","#ff9b53","#83b0ff","#6fe7b9","pod","RSDUFL",["plane","one","two","svc"]],
  "terraform-iac-state": ["Terraform","DESIRED STATE","#1c1534","#c1a2ff","#6edcc9","#ffc278","sheet","UDSRLFUR",["hcl","tf","state","lock"]],
  "msa-communication-patterns": ["MSA","SERVICE BOUNDARIES","#112a33","#6edac8","#83aaff","#ffb7a1","signal","DRULFSRU",["gw","order","breaker","broker"]],
  "olap-duckdb": ["DuckDB","COLUMNAR ANALYTICS","#282318","#ffdd63","#fba381","#a2dbc1","column","DULFRS",["file","prune","batch","result"]],
  "homomorphic-encryption": ["동형암호","ENCRYPTED COMPUTE","#1c1738","#d797ff","#81cbff","#7be2b3","cipher","FDULSRD",["host","key","gate"]],
  "rag-foundations": ["RAG","RETRIEVAL + GENERATION","#102a2d","#62debb","#a6cbff","#ffcc85","sheet","URDFLS",["doc","chunk","idx","guard"]],
  "local-agent-serving": ["Local LLM","MODEL + RUNTIME","#0c2637","#63ddd9","#91a7ff","#ffb981","signal","ULFDRSU",["agent","model","queue","policy"]],
  "sft-dpo-learning": ["SFT/DPO","TRAINING OBJECTIVES","#2c1838","#f0a2ec","#91bcff","#fcd27f","choice","URDLSFR",["sft","dpo","prefs","test"]],
  "model-evaluation-f1": ["F1 검사","CLASSIFICATION SCORECARD","#142733","#77e4a7","#6dcaff","#ffae97","score","DLFRUSL",["counts","precision","recall","f1"]],
  "redis-deep-dive": ["Redis","CACHE PATH","#2d161f","#ff777f","#f3be72","#73d9cc","column","UDSFRLU",["redis","db"]],
  "kafka-deep-dive": ["Kafka","PARTITIONED LOG","#272039","#f0e9fb","#b9a4ff","#ffc17c","event","LRUFDSL",["topic","producer","broker"]],
  "async-event-architecture": ["EDA","ASYNCHRONOUS DELIVERY","#2b2317","#ffbe64","#7ce3bc","#a7b9ff","event","USDLFRU",["queue","topic","worker","dead"]],
  "rest-api-design-levels": ["REST API","RESOURCE CONTRACT","#10263b","#72c5ff","#a8e6a3","#f5acdf","http","DUFLSDR",["booking","actions","status","store"]],
  "transaction-isolation-levels": ["트랜잭션","CONCURRENT SNAPSHOTS","#261e36","#c9acff","#f7bd76","#83e1bf","snapshot","LSUDRFL",["row","view","duty","ssi"]]
};
const marks = {
  "eks-pod-rollout": {
    "url": "https://aws.amazon.com/eks/",
    "alt": "Amazon EKS 공식 페이지",
    "bg": "#101725",
    "data": "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyB3aWR0aD0iODBweCIgaGVpZ2h0PSI4MHB4IiB2aWV3Qm94PSIwIDAgODAgODAiIHZlcnNpb249IjEuMSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayI+CiAgICA8dGl0bGU+SWNvbi1BcmNoaXRlY3R1cmUvNjQvQXJjaF9BbWF6b24tRWxhc3RpYy1LdWJlcm5ldGVzLVNlcnZpY2VfNjQ8L3RpdGxlPgogICAgPGcgaWQ9Ikljb24tQXJjaGl0ZWN0dXJlLzY0L0FyY2hfQW1hem9uLUVsYXN0aWMtS3ViZXJuZXRlcy1TZXJ2aWNlXzY0IiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMSIgZmlsbD0ibm9uZSIgZmlsbC1ydWxlPSJldmVub2RkIj4KICAgICAgICA8ZyBpZD0iSWNvbi1BcmNoaXRlY3R1cmUtQkcvNjQvQ29tcHV0ZSIgZmlsbD0iI0VENzEwMCI+CiAgICAgICAgICAgIDxyZWN0IGlkPSJSZWN0YW5nbGUiIHg9IjAiIHk9IjAiIHdpZHRoPSI4MCIgaGVpZ2h0PSI4MCI+PC9yZWN0PgogICAgICAgIDwvZz4KICAgICAgICA8cGF0aCBkPSJNNDYuODQyLDMyLjE5OTAxNjggTDQwLjAxMyw0MC4xMjAwMTMyIEw0Ny40NDEsNDguNzg0MDA5MiBMNDQuNjY5LDQ4Ljc4NDAwOTIgTDM4LDQxLjAwMDAxNjkgTDM4LDQ5LjAwMDAxNjkgTDM2LDQ5LjAwMDAxNjkgTDM2LDMyLjAwMDAxNjkgTDM4LDMyLjAwMDAxNjkgTDM4LDM5LjAwMDAxNjkgTDQ0LjE4MSwzMi4xOTkwMTY4IEw0Ni44NDIsMzIuMTk5MDE2OCBaIE02NCw0OC4yMzQwMDk1IEw1Niw0My40MzMwMTE3IEw1NiwzMi4wMDAwMTY5IEM1NiwzMS42NDQwMTcxIDU1LjgxMiwzMS4zMTUwMTcyIDU1LjUwNCwzMS4xMzYwMTczIEw0NCwyNC40MjYwMjA0IEw0NCwxNC43NTIwMjQ4IEw2NCwyNi41NzEwMTk0IEw2NCw0OC4yMzQwMDk1IFogTTY1LjUwOSwyNS4xMzkwMiBMNDMuNTA5LDEyLjEzOTAyNiBDNDMuMTk5LDExLjk1NjAyNjEgNDIuODE4LDExLjk1NDAyNjEgNDIuNTA0LDEyLjEzMTAyNiBDNDIuMTkzLDEyLjMwOTAyNTkgNDIsMTIuNjQxMDI1NyA0MiwxMy4wMDAwMjU2IEw0MiwyNS4wMDAwMjAxIEM0MiwyNS4zNTUwMTk5IDQyLjE4OSwyNS42ODQwMTk4IDQyLjQ5NiwyNS44NjQwMTk3IEw1NCwzMi41NzQwMTY2IEw1NCw0NC4wMDAwMTE0IEM1NCw0NC4zNTEwMTEzIDU0LjE4NSw0NC42NzcwMTExIDU0LjQ4Niw0NC44NTcwMTEgTDY0LjQ4Niw1MC44NTcwMDgzIEM2NC42NDQsNTAuOTUyMDA4MiA2NC44MjIsNTEgNjUsNTEgQzY1LjE3LDUxIDY1LjM0LDUwLjk1NzAwODIgNjUuNDkzLDUwLjg3MDAwODMgQzY1LjgwNyw1MC42OTMwMDg0IDY2LDUwLjM2MDAwODUgNjYsNTAgTDY2LDI2LjAwMDAxOTYgQzY2LDI1LjY0NjAxOTggNjUuODE0LDI1LjMxOTAyIDY1LjUwOSwyNS4xMzkwMiBMNjUuNTA5LDI1LjEzOTAyIFogTTQwLjQ0NSw2Ni44NjMwMDEgTDE3LDU0LjM5OTAwNjcgTDE3LDI2LjU3MTAxOTQgTDM3LDE0Ljc1MjAyNDggTDM3LDI0LjQ1MTAyMDQgTDI2LjQ2MywzMS4xNTYwMTczIEMyNi4xNzUsMzEuMzQwMDE3MiAyNiwzMS42NTgwMTcxIDI2LDMyLjAwMDAxNjkgTDI2LDQ5LjAwMDAwOTEgQzI2LDQ5LjM3MzAwOSAyNi4yMDgsNDkuNzE1MDA4OCAyNi41MzgsNDkuODg3MDA4NyBMMzkuOTkxLDU2Ljg4NzAwNTUgQzQwLjI4LDU3LjAzNzAwNTUgNDAuNjI0LDU3LjAzODAwNTUgNDAuOTEyLDU2Ljg4ODAwNTUgTDUzLjk2NCw1MC4xNDQwMDg2IEw2MS45OTYsNTQuOTY0MDA2NCBMNDAuNDQ1LDY2Ljg2MzAwMSBaIE02NC41MTUsNTQuMTQyMDA2OCBMNTQuNTE1LDQ4LjE0MjAwOTUgQzU0LjIxNyw0Ny45NjQwMDk2IDUzLjg0OSw0Ny45NTIwMDk2IDUzLjU0MSw0OC4xMTIwMDk1IEw0MC40NTUsNTQuODczMDA2NSBMMjgsNDguMzkzMDA5NCBMMjgsMzIuNTQ5MDE2NyBMMzguNTM3LDI1Ljg0NDAxOTcgQzM4LjgyNSwyNS42NjAwMTk4IDM5LDI1LjM0MjAxOTkgMzksMjUuMDAwMDIwMSBMMzksMTMuMDAwMDI1NiBDMzksMTIuNjQxMDI1NyAzOC44MDgsMTIuMzA5MDI1OSAzOC40OTYsMTIuMTMxMDI2IEMzOC4xODQsMTEuOTU0MDI2MSAzNy44MDIsMTEuOTU2MDI2MSAzNy40OTEsMTIuMTM5MDI2IEwxNS40OTEsMjUuMTM5MDIgQzE1LjE4NywyNS4zMTkwMiAxNSwyNS42NDYwMTk4IDE1LDI2LjAwMDAxOTYgTDE1LDU1IEMxNSw1NS4zNjkwMDYyIDE1LjIwNCw1NS43MDkwMDYxIDE1LjUzLDU1Ljg4MzAwNiBMMzkuOTg0LDY4Ljg4MzAwMDEgQzQwLjEzMSw2OC45NjEgNDAuMjkyLDY5IDQwLjQ1Myw2OSBDNDAuNjIsNjkgNDAuNzg2LDY4Ljk1OCA0MC45MzcsNjguODc1MDAwMSBMNjQuNDg0LDU1Ljg3NTAwNiBDNjQuNzk3LDU1LjcwMjAwNjEgNjQuOTkzLDU1LjM3NTAwNjIgNjUuMDAwMTQxNiw1NS4wMTgwMDY0IEM2NS4wMDYsNTQuNjYwMDA2NiA2NC44MjEsNTQuMzI2MDA2NyA2NC41MTUsNTQuMTQyMDA2OCBMNjQuNTE1LDU0LjE0MjAwNjggWiIgaWQ9IkFtYXpvbi1FbGFzdGljLUt1YmVybmV0ZXMtU2VydmljZV9JY29uXzY0X1NxdWlkIiBmaWxsPSIjRkZGRkZGIj48L3BhdGg+CiAgICA8L2c+Cjwvc3ZnPg=="
  },
  "olap-duckdb": {
    "url": "https://duckdb.org/",
    "alt": "DuckDB 공식 페이지",
    "bg": "#f5f4ed",
    "data": "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyBpZD0iRWJlbmVfMSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB2ZXJzaW9uPSIxLjEiIHZpZXdCb3g9IjAgMCA1MDAgNTAwIj4KICA8IS0tIEdlbmVyYXRvcjogQWRvYmUgSWxsdXN0cmF0b3IgMjkuMC4wLCBTVkcgRXhwb3J0IFBsdWctSW4gLiBTVkcgVmVyc2lvbjogMi4xLjAgQnVpbGQgMTg2KSAgLS0+CiAgPGRlZnM+CiAgICA8c3R5bGU+CiAgICAgIC5zdDAgewogICAgICAgIGZpbGw6ICNmZmYxMDA7CiAgICAgIH0KCiAgICAgIC5zdDEgewogICAgICAgIGZpbGw6ICMxYTFhMWE7CiAgICAgIH0KICAgIDwvc3R5bGU+CiAgPC9kZWZzPgogIDxwYXRoIGNsYXNzPSJzdDEiIGQ9Ik0yNDkuOTk5NjczNyw1MDBDMTExLjkzMjAyNjcsNTAwLDAsMzg4LjA2ODQyNSwwLDI1MC4wMDAwMjUxLDAsMTExLjkzMTgyNTksMTExLjM2MzczNzIsMCwyNDkuOTk5NjczNywwLDM4OC42MzY3MTQ1LDAsNTAwLDExMS45MzE4MjU5LDUwMCwyNTAuMDAwMDI1MWMwLDEzOC4wNjgzOTk5LTExMS45MzE3NTA2LDI0OS45OTk5NzQ5LTI1MC4wMDAzMjYzLDI0OS45OTk5NzQ5WiIvPgogIDxnPgogICAgPHBhdGggY2xhc3M9InN0MCIgZD0iTTE5MC4wNTQ1MDQ1LDE0Ni41OTA3NzI0Yy01Ni44MTg0NzI3LDAtMTAzLjQwODk4MjksNDYuNTkwODQyNy0xMDMuNDA4OTgyOSwxMDMuNDA5MjI3NiwwLDU3LjM4Njg1MDEsNDYuNTkwNTEwMiwxMDMuNDA5MjQwMSwxMDMuNDA4OTgyOSwxMDMuNDA5MjQwMSw1Ni44MTgzOTc0LDAsMTAzLjQwOTE1MjMtNDYuNTkwODU1MiwxMDMuNDA5MTUyMy0xMDMuNDA5MjQwMXMtNDYuNTkwNzU0OS0xMDMuNDA5MjQwMS0xMDMuNDA5MTUyMy0xMDMuNDA5MjI3NloiLz4KICAgIDxwYXRoIGNsYXNzPSJzdDAiIGQ9Ik0zNzYuMTM4MDU5NywyMTIuNzgzNTg3NmgtNDkuMTQ2Nzc3N3Y3NC40MzI4NzVoNDkuMTQ2Nzc3N2MyMC41NTQwMTU1LDAsMzcuMjE2NDM3NS0xNi42NjIzNDY3LDM3LjIxNjQzNzUtMzcuMjE2NDM3NXYtLjAwMDA3NTNjMC0yMC41NTQwMTU1LTE2LjY2MjQyMi0zNy4yMTYzNjIyLTM3LjIxNjQzNzUtMzcuMjE2MzYyMloiLz4KICA8L2c+Cjwvc3ZnPg=="
  },
  "terraform-iac-state": {
    "url": "https://developer.hashicorp.com/terraform",
    "alt": "Terraform 공식 페이지",
    "bg": "#f5f1ff",
    "data": "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyBpZD0iTG9nb3MiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgdmlld0JveD0iMCAwIDUwIDcyIj4KICA8ZGVmcz4KICAgIDxzdHlsZT4KICAgICAgLmNscy0xIHsKICAgICAgICBmaWxsOiAjN2I0MmJjOwogICAgICAgIGZpbGwtcnVsZTogZXZlbm9kZDsKICAgICAgICBzdHJva2Utd2lkdGg6IDBweDsKICAgICAgfQogICAgPC9zdHlsZT4KICA8L2RlZnM+CiAgPHBhdGggY2xhc3M9ImNscy0xIiBkPSJtMTcuMywxNy41bDE1LjUsOXYxOGwtMTUuNS05di0xOFoiLz4KICA8cGF0aCBjbGFzcz0iY2xzLTEiIGQ9Im0zNC41LDI2LjV2MThsMTUuNS05di0xOGwtMTUuNSw5WiIvPgogIDxwYXRoIGNsYXNzPSJjbHMtMSIgZD0ibTAsNy41djE4bDE1LjUsOXYtMThMMCw3LjVaIi8+CiAgPHBhdGggY2xhc3M9ImNscy0xIiBkPSJtMTcuMyw1NS41bDE1LjUsOXYtMThsLTE1LjUtOXYxOFoiLz4KPC9zdmc+"
  },
  "kafka-deep-dive": {
    "url": "https://kafka.apache.org/",
    "alt": "Apache Kafka 공식 페이지",
    "bg": "#f5f3f9",
    "data": "data:image/png;base64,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"
  }
};
const common = [[.25,.32],[.74,.30],[.49,.53],[.23,.71],[.75,.70],[.51,.75]];
const positions = {
  D: {2:[[.24,.32],[.74,.64]],3:[[.21,.33],[.5,.50],[.78,.67]],4:[[.22,.29],[.67,.32],[.34,.62],[.77,.70]]},
  U: {2:[[.25,.61],[.75,.32]],3:[[.21,.66],[.5,.48],[.78,.30]],4:[[.23,.68],[.71,.64],[.33,.31],[.77,.31]]},
  L: {2:[[.23,.37],[.76,.58]],3:[[.22,.33],[.75,.33],[.52,.68]],4:[[.22,.30],[.75,.34],[.23,.68],[.73,.63]]},
  R: {2:[[.23,.59],[.76,.44]],3:[[.51,.32],[.22,.66],[.77,.65]],4:[[.25,.65],[.75,.67],[.25,.35],[.75,.29]]},
  F: {2:[[.25,.33],[.75,.69]],3:[[.22,.49],[.75,.31],[.75,.70]],4:[[.22,.33],[.75,.28],[.46,.55],[.75,.73]]},
  S: {2:[[.25,.68],[.75,.31]],3:[[.24,.28],[.74,.48],[.26,.68]],4:[[.22,.29],[.73,.30],[.75,.66],[.24,.64]]}
};

function theme(id) {
  if(!Object.hasOwn(sets,id))return;
  const [name,eyebrow,bg,primary,secondary,tertiary,payload,poses,focus]=sets[id];
  return {id,name,eyebrow,bg,colors:[primary,secondary,tertiary,"#a3bbd3"],payload,poses,focus};
}

const technicalStories = {
  "lsm-tree-btree": new Set([3, 4, 5]),
  database: new Set([2, 6]),
  airflow: new Set([3, 4, 6]),
  elasticsearch: new Set([1, 4, 6]),
  debezium: new Set([0, 3, 6, 7]),
  opentelemetry: new Set([5]),
  cloudfront: new Set([0, 1, 4]),
  websocket: new Set([0, 4]),
  "amazon-sqs": new Set([1, 2, 3, 5, 7])
};

function technicalLayout(shot, width, height, docked, mobile) {
  const used = Object.create(null);
  const rows = shot[0].split(" / ").flatMap(row => {
    const ids = row.split(" ");
    return ids.length > 3 ? [ids.slice(0, Math.ceil(ids.length / 2)), ids.slice(Math.ceil(ids.length / 2))] : [ids];
  });
  rows.forEach((row, r) => {
    const y = rows.length === 1 ? (docked ? .46 : .49) :
      r === 0 ? (mobile ? .34 : .445) : (docked ? .59 : (mobile ? .72 : .745));
    const gap = width * (row.length === 2 ? .47 : .30);
    row.forEach((id, j) => {
      const columns = row.length === 1 ? 0 : j - (row.length - 1) / 2;
      let x = width / 2 + columns * gap;
      if (!mobile && rows.length === 2 && row.length === 2) {
        if (rows[0].length === 2 && rows[1].length === 2) x = width * (r === 0 ? [.18,.60][j] : [.40,.82][j]);
        else if (rows[1-r].length === 3) x = width * [.34,.66][j];
      }
      used[id] = [Math.round(x), Math.round(height * y + (j % 2) * 8)];
    });
  });
  return {width, height, byId:used, scale: rows.length === 1 ? 1 : .87};
}
function layout(shot, mobile, t, i) {
  const width=mobile?560:850, height=mobile?628:480;
  if (t.id === "lsm-tree-btree") {
    const actors = shot[0].split(" ");
    if (!mobile && actors.length === 2) return technicalLayout(shot, width, height, technicalStories[t.id].has(i), false);
    // Leave room between stops for route names and the data strip below them.
    const stops = !mobile ? [[.15,.52],[.50,.40],[.85,.52]]
      : actors.length === 2 ? [[.23,.38],[.77,.63]] : [[.18,.37],[.50,.63],[.82,.37]];
    const byId = Object.fromEntries(actors.map((id, j) => [id, [width * stops[j][0], height * stops[j][1]]]));
    return {width, height, byId, scale:mobile ? .90 : 1};
  }
  if (Object.hasOwn(technicalStories, t.id)) return technicalLayout(shot, width, height, technicalStories[t.id].has(i), mobile);
  const actors=shot[0].replaceAll("/", " ").trim().split(/\s+/);
  const p=t.poses[i]||"D";
  const order={D:[0,1,2,3,4,5],U:[3,4,2,0,1,5],L:[0,2,1,3,4,5],R:[1,3,0,4,2,5],F:[2,0,1,3,4,5],S:[0,4,1,3,2,5]}[p];
  // The control-plane enclosure is taller than ordinary nodes; keep it below the heading.
  const pattern=t.id==="eks-pod-rollout"&&i===1
    ? [[.23,.46],[.75,.32],[.71,.69]]
    : positions[p][actors.length]||order.map(j=>common[j]);
  const byId=Object.create(null);
  actors.forEach((id,n)=>{
    const [x,y]=pattern[n];
    const room=t.payload==="score"||t.id==="olap-duckdb"||(t.id==="prometheus-grafana" && (i===3 || i===4))||(t.id==="nginx"&&i>=5)||(t.id==="llm-models"&&i===3);
    const nginx=t.id==="nginx";
    const beats={3:[[.22,.48],[.50,.37],[.81,.31],[.62,.68]],
      5:[[.22,.46],[.70,.32],[.50,.60],[.82,.65]],
      6:[[.23,.46],[.67,.30],[.50,.60],[.82,.65]]};
    const spot=nginx?beats[i]?.[n]:null;
    const px=spot?spot[0]:x, xx=mobile?px:.5+(px-.5)*1.21;
    let yy=spot?spot[1]:room?.27+(y-.27)*.78:y;
    // Keep new actors' silhouettes clear of the title at the upper-left.
    if((nginx||t.id==="llm-models")&&xx<.48)yy=Math.max(nginx&&id==="browser"?.46:.40,yy);
    byId[id]=[Math.round(width*xx),Math.round(height*yy)];
  });
  return {width,height,byId};
}
function mix(hex,other,ratio){
  const one=(str,i)=>parseInt(str.slice(i,i+2),16);
  return "#"+[1,3,5].map(i=>Math.round(one(hex,i)*(1-ratio)+one(other,i)*ratio).toString(16).padStart(2,"0")).join("");
}
function grad(id,a,b){
  return '<linearGradient id="'+id+'" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
}
const surfaces={
  Top:[["#ffffff",.42],["#111729",.14]], Left:[["#111729",.17],["#111729",.58]],
  Right:[["#111729",.28],["#111729",.75]], Plate:[["#111729",.35],["#111729",.65]],
  GlassDark:[["#ffffff",.19],["#111729",.62]], Glass:[["#ffffff",.57],["#111729",.20]],
  Metal:[["#ffffff",.63],["#111729",.24]], Paper:[["#ffffff",.8],["#ffffff",.36]]
};
function defs(t) {
  return t.colors.map((c,i)=>Object.entries(surfaces).map(([k,ab])=>grad("atlas"+i+k,mix(c,...ab[0]),mix(c,...ab[1]))).join("")).join("")+
    grad("atlasFloor",mix(t.bg,t.colors[0],.15),t.bg);
}
function colorIndex(t,id,icon) {
  if(t.id==="prometheus-grafana"&&id==="alerts")return 2;

  if(t.id==="eks-pod-rollout"&&id==="two")return 2;
  if(t.id==="ghcr-image-registry"&&/^[ab]$/.test(id))return id==="a"?1:2;
  if(t.focus.includes(id)) {
    if(/lock|guard|policy|breaker|probe|digest|key|audit/.test(id))return 2;
    return t.focus[0]===id?0:1;
  }
  return /user|phone|globe/.test(icon)?3:/lock|shield/.test(icon)?2:icon==="database"||icon==="queue"?1:3;
}
function paint(art,t,n){
  const i=colorIndex(t,n.id,n.icon);
  return art.replace(/url\(#iso(GlassDark|Glass|Metal|Paper|Plate|Top|Left|Right)\)/g,(_,name)=>"url(#atlas"+i+name+")");
}
function panel(t,w,h){
  const a=t.colors[0], b=t.colors[1];
  return '<rect class="atlas-floor" width="'+w+'" height="'+h+'" fill="url(#atlasFloor)"/>'+
    '<path d="M0 '+(h*.32)+' L'+w+' '+(h*.13)+' V'+(h*.5)+' L0 '+(h*.76)+'Z" fill="'+a+'" opacity=".07"/>'+
    '<path d="M0 '+(h*.33)+' L'+w+' '+(h*.14)+' M0 '+(h*.77)+' L'+w+' '+(h*.51)+'" fill="none" stroke="'+b+'" stroke-width="1.5" opacity=".24"/>';
}
function heading(t,i,mobile,esc){
  const brand=marks[t.id];
  const start=brand?102:27;
  let out='<g class="atlas-heading">';
  if(brand)out+='<a href="'+brand.url+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(brand.alt)+'">'+
    '<rect x="22" y="19" rx="8" width="64" height="47" fill="'+brand.bg+'"/>'+
    '<image class="atlas-brand" href="'+brand.data+'" x="27" y="24" width="54" height="37" preserveAspectRatio="xMidYMid meet"/></a>';
  return out+'<text x="'+start+'" y="35" fill="'+t.colors[0]+'" font-size="'+(mobile?13:11)+'" font-weight="700" letter-spacing="1.6">'+esc(t.eyebrow)+'</text>'+
    '<text x="'+start+'" y="62" fill="#f2f7ff" font-size="'+(t.id==="prometheus-grafana"?(mobile?22:23):(mobile?26:24))+'" font-weight="790">'+esc(t.name)+'</text>'+
    '<text x="28" y="87" fill="#b8cce2" font-size="'+(mobile?12:10)+'" letter-spacing="2">SCENE '+String(i+1).padStart(2,"0")+'</text></g>';
}
function payload(t,c) {
  const outlined=' stroke="#101526" stroke-width="1.2"';
  if(t.payload==="crate"||t.payload==="pod")return '<path d="M-10 -1 0 -7 10 -1 0 5Z" fill="'+mix(c,"#fffFFF",.3)+'"'+outlined+'/>'+
    '<path d="M-10 -1 0 5 10 -1V6L0 12-10 6Z" fill="'+c+'"'+outlined+'/><path d="M0 5v7"'+outlined+'/>';
  if(t.payload==="cipher")return '<rect x="-9" y="-7" width="18" height="15" rx="3" fill="'+c+'"'+outlined+'/><path d="M-4 -7v-3a4 4 0 0 1 8 0v3m-4 6v5" fill="none" stroke="'+c+'" stroke-width="2.5"/><circle r="2.1" fill="#352246"/>';
  if(t.payload==="sheet"||t.payload==="choice"||t.payload==="http"||t.payload==="event")return '<rect x="-10" y="-7" width="20" height="15" rx="3" fill="'+c+'"'+outlined+'/><path d="'+(t.payload==="event"?"M-8 -4 0 2 8 -4":"M-6 -3H6 M-6 1H3 M-6 5H1")+'" fill="none" stroke="#203149" stroke-width="1.7"/>';
  if(t.payload==="column"||t.payload==="score"||t.payload==="snapshot")return '<path d="M0 -9 10 0 0 9 -10 0Z" fill="'+c+'"'+outlined+'/><path d="M-4 0H4M0 -4V4" stroke="#1e334c" stroke-width="1.4"/>';
  return '<path d="M-12 0h5l4 -7 5 14 4 -7h6" fill="none" stroke="'+c+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
}
const dataStoryTitles = {
  "lsm-tree-btree": ["단일 키 조회 · 예시", "같은 키를 삭제한 뒤 · 예시", "파일 병합 · 예시"],
  database: ["키 순서와 읽는 범위", "같은 조회 비교 · 가상 예시"],
  airflow: ["지연 도착 · KST", "Backfill 범위 · KST", "같은 입력을 다시 처리"],
  elasticsearch: ["색인 응답과 검색은 별개", "토큰별 Postings와 교집합", "검색 가능해질 때까지 대기"],
  debezium: ["Snapshot 기준점", "변경 로그에서 이벤트로", "재시작과 재전송", "이미 반영된 버전 처리"]
};

function dataStory(t,i,width,esc) {
  const [main,good,warn]=t.colors;
  const ids=[...technicalStories[t.id]];
  const title=dataStoryTitles[t.id][ids.indexOf(i)];
  const lab=(x,y,text,fill,size=14)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+fill+'" font-size="'+size+'" font-weight="650">'+esc(text)+'</text>';
  const arrow=(x,y)=>'<path d="M'+x+' '+y+' h20 m-5 -5 5 5-5 5" fill="none" stroke="'+main+'" stroke-width="1.8" stroke-linejoin="round"/>';
  const tile=(x,y,w,label,tone)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="25" rx="5" fill="'+tone+'" fill-opacity=".19" stroke="'+tone+'" stroke-opacity=".75"/>'+lab(x+w/2,y+17,label,tone);
  const slots=(labels,tones)=>{const gap=26,w=(width-28-gap*(labels.length-1))/labels.length;
    return labels.map((label,k)=>{const x=14+k*(w+gap);return tile(x,32,w,label,tones[k]||main)+(k<labels.length-1?arrow(x+w+3,44):'');}).join("");};
  let art="";
  if(t.id==="lsm-tree-btree"){
    if(i===3) art=slots(["키 42 조회","파일 A 건너뜀","파일 B에서 42 확인"],[main,main,good]);
    if(i===4) art=slots(["옛 파일에 42","새 파일에 삭제 표시","결과에서 42 제외"],[main,warn,good]);
    if(i===5) art=slots(["키 42의 옛값","삭제 표시와 병합","옛값 정리"],[main,warn,good]);
  }else if(t.id==="database"&&i===2){
    const w=(width-62)/5;
    art=["고객 17","42 · 최신","42 · …","42 · 10번째","고객 87"].map((label,k)=>tile(15+k*(w+8),30,w,label,k>0&&k<4?good:main)).join("")+
      lab(width/2,70,"같은 고객 구간 안에서 최신순으로 읽고 LIMIT 10", "#c3d7ec",12);
  }else if(t.id==="database"){
    art=slots(["후보 100,000 → 10","정렬 입력 120 → 0"],[main,good])+lab(width/2,70,"동일 주문 조회 · 처리 시간 벤치마크 아님","#c3d7ec",12);
  }else if(t.id==="airflow"&&i===3){
    const l=31,r=width-31,p=width*.68;
    art='<path d="M'+l+' 43 H'+p+'" stroke="'+main+'" stroke-width="6" stroke-linecap="round"/>'+
      '<path d="M'+p+' 43 H'+r+'" stroke="'+warn+'" stroke-width="2" stroke-dasharray="5 5"/>'+
      '<circle cx="'+(p-36)+'" cy="43" r="5" fill="'+good+'"/><circle cx="'+(r-10)+'" cy="43" r="5" fill="'+warn+'"/>'+
      lab(p-49,68,"발생 4/12 23:55",good,11)+lab(r-40,68,"도착 4/13 00:20",warn,11)+lab(l+70,36,"4/12 00:00부터",main,11)+lab(p,36,"4/13 00:00",main,11);
  }else if(t.id==="airflow"){
    art=i===4?slots(["4/11 유지","4/12만 재처리","4/13 유지"],[main,good,main]):slots(["4/12 결과 1,000","같은 입력 재실행","결과 1,000 유지"],[main,main,good]);
  }else if(t.id==="elasticsearch"){
    art=i===4?slots(["무선: D1 · D2","마우스: D1 · D3","AND → D1"],[main,main,good]):
      i===1?slots(["색인 ACK","문서 ID GET 가능","검색에는 아직 안 보임"],[good,good,warn]):
      slots(["쓰기 요청","Refresh 대기","응답 · 검색 가능"],[main,warn,good]);
  }else if(t.id==="debezium"){
    art=i===0?slots(["이미 있는 상품","일관된 Snapshot","Binlog 위치 P"],[main,good,main]):
      i===3?slots(["Binlog UPDATE","Debezium","Kafka · v2"],[warn,main,good]):
      i===6?slots(["소스 위치 재개","같은 v2 다시 송신","Kafka 위치는 새 값"],[main,warn,good]):
      slots(["수신 v2","색인에 이미 v2","중복 변경 건너뜀"],[main,warn,good]);
  }
  return {title,art};
}

function technicalDetail(t,i,w,h,mobile,step,esc) {
  if (!technicalStories[t.id]?.has(i)) return "";
  const panelW=mobile?450:490,x=(w-panelW)/2,y=h-119;
  const [accent,good,warn]=t.colors;
  const tx=(text,l,top,sz=14,fill="#edf4ff")=>'<text x="'+l+'" y="'+top+'" fill="'+fill+'" font-size="'+sz+'" font-weight="660">'+esc(text)+'</text>';
  let art="", title="";
  if(Object.hasOwn(dataStoryTitles,t.id)){
    ({title,art}=dataStory(t,i,panelW,esc));
  }else if(t.id==="opentelemetry"){
    title="요청 하나의 Trace · 예시";
    // The lesson's illustrated trace spans are distinct from its p95 population metric.
    const bars=[["주문",0,900,accent],["결제",50,780,warn],["재고",60,55,good]];
    const max=Math.max(1,...bars.map(row=>row[1]+row[2]));
    art=bars.map(([label,start,amount,color],j)=>{
      const top=28+16*j, scale=(panelW-153)/max;
      return tx(label,15,top+8,11)+
        '<rect x="'+(90+start*scale)+'" y="'+top+'" width="'+(amount*scale)+'" height="10" rx="4" fill="'+color+'"/>'+
        tx(amount+" ms",panelW-54,top+8,11,color);
    }).join("");
  }else{
    const states=t.id==="cloudfront"
      ? {0:["캐시가 비어 있음","MISS","원본 조회",warn],1:["저장된 이미지","HIT","엣지에서 응답",good],4:["만료된 이미지","재검증","원본 304",accent]}
      : t.id==="websocket"
        ? {0:["HTTP 요청","101","연결 유지",good],4:["서버 Ping","응답 없음","끊긴 연결 정리",accent]}
        : {1:["메시지 수신","숨김","다른 작업자에 비노출",accent],2:["작업자 종료","대기","타임아웃 진행",warn],
           3:["타임아웃 경과","재노출","다른 작업자 수신 가능",good],5:["작업 성공","삭제","재노출하지 않음",good],7:["실패 반복","격리","DLQ로 이동",warn]};
    const [left,code,right,color]=states[i];
    title=t.id==="cloudfront"?"엣지 캐시 상태":t.id==="websocket"?"연결 상태":"메시지 상태";
    const mid=panelW/2;
    art=tx(left,15,54,15)+
      '<rect x="'+(mid-47)+'" y="32" width="94" height="32" rx="16" fill="#172436" stroke="'+color+'" stroke-opacity=".65"/>'+
      '<path d="M'+(mid-65)+' 48 H'+(mid-53)+' m-5 -4 l5 4 -5 4 M'+(mid+52)+' 48 H'+(mid+65)+' m-5 -4 l5 4 -5 4" fill="none" stroke="'+color+'" stroke-width="1.7"/>'+
      '<text x="'+mid+'" y="53" text-anchor="middle" fill="'+color+'" font-size="15" font-weight="790">'+esc(code)+'</text>'+
      tx(right,mid+74,54,15);
  }
  return '<g class="atlas-scorecard" data-technical-story="'+t.id+'"><g transform="translate('+x+','+y+')">'+
    '<rect width="'+panelW+'" height="78" rx="12" fill="#131d2c" stroke="'+accent+'" stroke-opacity=".50"/>'+
    tx(title,15,20,13,accent)+art+'</g></g>';
}
function details(t,i,w,h,mobile,step,esc) {
  if (Object.hasOwn(technicalStories, t.id)) return technicalDetail(t,i,w,h,mobile,step,esc);
  const y=h-(mobile?115:101);
  if(t.id==="llm-models"&&i===3){
    const width=mobile?420:455,left=(w-width)/2,top=h-121;
    const make=(x,y,rank,label,accent)=>'<rect x="'+x+'" y="'+y+'" width="136" height="21" rx="5" fill="'+accent+'" opacity=".23"/>'+
      '<text x="'+(x+7)+'" y="'+(y+15)+'" fill="#f1ecfb" font-size="14">'+rank+' · '+label+'</text>';
    return '<g class="atlas-scorecard"><g transform="translate('+left+' '+top+')"><rect width="'+width+'" height="84" rx="10" fill="#1e2033" stroke="#b4a0dd" stroke-opacity=".66"/>'+
      '<text x="19" y="21" fill="#cbb5ec" font-size="14">검색 순서</text><text x="'+(width-155)+'" y="21" fill="#b6ead1" font-size="14">재정렬 후</text>'+
      make(17,29,1,"출장 안내","#adbbeb")+make(17,55,2,"정산 조항","#9cd9b1")+
      make(width-155,29,1,"정산 조항","#9cd9b1")+make(width-155,55,2,"출장 안내","#adbbeb")+
      '<path d="M'+(width/2-19)+' 53h37m-8 -8 8 8-8 8" fill="none" stroke="#dac5f4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g></g>';
  }
  if(t.id==="nginx"&&i>=5){
    const w0=mobile?391:418, x=(w-w0)/2, y0=h-102, refused=i===5;
    const c=refused?"#ff9d9d":"#ffd092";
    return '<g class="atlas-scorecard"><g transform="translate('+x+' '+y0+')"><rect width="'+w0+'" height="61" rx="11" fill="#1c222b" stroke="'+c+'" stroke-opacity=".65"/>'+
      '<text x="17" y="39" fill="'+c+'" font-size="28" font-weight="800">'+(refused?"502":"504")+'</text>'+
      '<text x="92" y="25" fill="#f1f5fb" font-size="17" font-weight="720">'+(refused?"연결 거절":"응답 대기 초과")+'</text>'+
      '<text x="92" y="46" fill="#b9c7d8" font-size="14">'+(refused?"TCP 연결을 못 열었어요":"연결은 됐지만 헤더가 오지 않았어요")+'</text></g></g>';
  }
  if(t.id==="prometheus-grafana"&&(i===3||i===4)){
    const x=w/2, width=mobile?428:452, y0=h-132, g=i===4;
    const ink=g?t.colors[0]:t.colors[1], l=-width/2;
    const line=g?"M0 32 L47 30 91 18 141 21 185 8":"M0 33 L46 28 87 18 129 14 185 3";
    return '<g class="atlas-scorecard"><g transform="translate('+x+','+y0+')">'+
      '<rect x="'+l+'" y="0" width="'+width+'" height="92" rx="12" fill="#181d2a" stroke="'+ink+'" stroke-opacity=".58"/>'+
      '<g transform="translate('+(l+20)+',35)"><path d="M0 0V40H185 M0 17H185 M0 32H185" stroke="#526176" stroke-width="1" fill="none"/>'+
      '<path d="'+line+'" stroke="'+ink+'" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'+
      '<text x="'+(l+20)+'" y="25" fill="#e1eafa" font-size="16">'+(g?"5xx 오류율":"누적 요청 수")+' · 예시</text>'+
      '<text x="'+(width/2-18)+'" y="55" text-anchor="end" fill="'+ink+'" font-size="26" font-weight="760">'+(g?"5%":"100 req/s")+'</text>'+
      '<text x="'+(width/2-18)+'" y="75" text-anchor="end" fill="#c9d2e1" font-size="13">'+(g?"5 / 100 요청/s":"A 40 + B 60")+'</text></g></g>';
  }
  if(t.payload==="score"&&i>=1&&i<=4){
    const values=i===4?[8,3,2,7]:[6,1,4,9];
    const hues=["#79e2a8","#ff9c91","#f6c77d","#8bcdee"];
    const names=["TP","FP","FN","TN"];
    const gap=mobile?104:100,x=w/2-gap*1.5;
    return '<g class="atlas-scorecard">'+values.map((n,k)=>'<g transform="translate('+(x+k*gap)+','+y+')">'+
      '<rect x="-46" width="92" height="64" rx="9" fill="#132336" stroke="'+hues[k]+'" stroke-opacity=".68"/>'+
      '<text x="-33" y="22" font-size="15" font-weight="740" fill="'+hues[k]+'">'+names[k]+'</text>'+
      '<text x="31" y="47" text-anchor="end" font-size="28" font-weight="760" fill="#f2f6fc">'+n+'</text></g>').join("")+'</g>';
  }
  if(t.id==="olap-duckdb"&&i>=1){
    const spacing=32,total=8,count=i===1?8:2,left=w/2-(total-1)*spacing/2;
    return '<g class="atlas-columns">'+Array.from({length:total},(_,k)=>'<rect x="'+(left+k*spacing-12)+'" y="'+(y+12)+'" width="24" height="45" rx="4" fill="'+(k<count?t.colors[0]:"#48536a")+'" opacity="'+(k<count?.93:.52)+'"/>').join("")+
      '<text x="'+(w/2)+'" y="'+(y+2)+'" text-anchor="middle" font-size="15" fill="'+t.colors[0]+'">읽는 열 '+count+' / '+total+'</text></g>';
  }
  return "";
}
window.MotionNotesAtlas={theme,layout,defs,paint,panel,heading,payload,details};
})();
