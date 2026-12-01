/* Fixed-view isometric renderer: shared stage data, optional hand-directed scenes. */
(function () {
"use strict";
const id="http-request-journey";
const actorIds=["browser","dns","cdn","lb","app","cache","db"];
const colors={active:"#a6c7ff",ok:"#75e4bf",warn:"#ffc781",error:"#ffa4a4",idle:"#8594aa"};
// Each shot lists visible actors in reading order. “/” starts another depth row.
// The teaching content, packet directions and states still come from the lesson JSON.
const storyboards={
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
  return '<ellipse cx="0" cy="' + r1(cy == null ? BASE - 2 : cy) + '" rx="' + r1(rx || 24) + '" ry="' + r1(ry || 9) + '" fill="#070d16" opacity=".55"/>' +
    '<ellipse cx="0" cy="' + r1(cy == null ? BASE - 2 : cy) + '" rx="' + r1((rx || 24) * 1.5) + '" ry="' + r1((ry || 9) * 2.1) + '" fill="' + c + '" opacity=".1" filter="url(#isoGlowL)"/>';
}

function platform(c) {
  const R = 54, D = 27, T = 8;
  return '<ellipse cy="12" rx="58" ry="17" fill="#060b13" opacity=".6"/>' +
    pg("0," + (-D) + " " + R + ",0 0," + D + " " + (-R) + ",0", "url(#isoPlate)", st("#b6d2f2", .32, 1)) +
    pg((-R) + ",0 0," + D + " 0," + (D + T) + " " + (-R) + "," + T, "url(#isoPlateSide)", st("#b6d2f2", .18, 1)) +
    pg("0," + D + " " + R + ",0 " + R + "," + T + " 0," + (D + T), "#0e1a28", st("#b6d2f2", .12, 1)) +
    '<path d="M' + (-R + 12) + " 3 L0 " + (-D + 5) + " L" + (R - 12) + " 3\" " + sr(c, .35, 1.1) + "/>" +
    '<ellipse cy="0" rx="26" ry="11" fill="' + c + '" opacity=".12" filter="url(#isoGlowL)"/>';
}

/* --- object illustrations --------------------------------------------- */

function artServer(c) {
  const w = 31, d = 13, h = 54, y = BASE - d - h;
  let s = '<ellipse cx="0" cy="-30" rx="34" ry="28" fill="' + c + '" opacity=".08" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-30" rx="32" ry="26" fill="' + c + '" opacity=".09" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-28" rx="30" ry="24" fill="' + c + '" opacity=".14" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-32" rx="28" ry="22" fill="' + c + '" opacity=".13" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-26" rx="30" ry="16" fill="' + c + '" opacity=".09" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-16" rx="36" ry="14" fill="' + c + '" opacity=".1" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-38" rx="28" ry="24" fill="' + c + '" opacity=".13" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-40" rx="32" ry="22" fill="' + c + '" opacity=".09" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-28" rx="30" ry="22" fill="' + c + '" opacity=".1" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-26" rx="24" ry="18" fill="' + c + '" opacity=".12" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-24" rx="26" ry="18" fill="' + c + '" opacity=".12" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-22" rx="28" ry="16" fill="' + c + '" opacity=".1" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-34" rx="26" ry="20" fill="' + c + '" opacity=".12" filter="url(#isoGlowL)"/>';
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

function artUser(c) {
  let s = '<ellipse cx="0" cy="-38" rx="22" ry="26" fill="' + c + '" opacity=".14" filter="url(#isoGlowL)"/>';
  s += ground(c, 18, 7);
  s += bxg(17, 9, 5, BASE);
  s += '<path d="M-14 -11 C-14 -23 -7 -30 0 -30 C7 -30 14 -23 14 -11 Z" fill="url(#isoLeft)" ' + st(AC.edge, .45) + "/>";
  s += '<path d="M0 -30 C7 -30 14 -23 14 -11 L0 -11 Z" fill="url(#isoRight)" opacity=".55"/>';
  s += '<circle cx="0" cy="-44" r="10.5" fill="url(#isoSphere)" ' + st("#e2f0ff", .5) + "/>";
  s += '<path d="M-7 -49 A10.5 10.5 0 0 1 4 -53" ' + sr("#ffffff", .5, 1.4) + "/>";
  s += '<ellipse cx="0" cy="-11" rx="14" ry="4.5" fill="#0d1a29" opacity=".5"/>';
  s += '<path d="M-10 -21 L-5 -21" ' + sr(c, .8, 1.6) + "/>" + '<path d="M5 -21 L10 -21" ' + sr(c, .8, 1.6) + "/>";
  return s;
}

function artPhone(c) {
  let s = '<ellipse cx="0" cy="-34" rx="24" ry="22" fill="' + c + '" opacity=".14" filter="url(#isoGlowL)"/>';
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
  let s = '<ellipse cx="0" cy="-32" rx="32" ry="24" fill="' + c + '" opacity=".12" filter="url(#isoGlowL)"/>';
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

/* --- node kind resolution --------------------------------------------- */

const ART = {
  server: artServer, database: artDatabase, cache: artCache, chip: artChip, table: artTable,
  queue: artQueue, globe: artGlobe, cloud: artCloud, shield: artShield, lock: artLock,
  bell: artBell, tray: artTray, refresh: artRefresh, user: artUser, phone: artPhone, browser: artBrowser
};

function kindOf(id, icon, custom) {
  if (custom) {
    if (id === "browser") return "browser";
    if (id === "db") return "database";
    if (id === "cache") return "cache";
    if (id === "dns") return "globe";
    if (id === "cdn") return "cloud";
    if (id === "lb") return "shield";
    return "server";
  }
  return ART[icon] ? icon : "server";
}

function node3(id, c, icon, custom) {
  const kind = kindOf(id, icon, custom);
  return platform(c) + ART[kind](c);
}

function supports(lesson){
  const stage=lesson && lesson.stage;
  return Boolean(stage && Array.isArray(stage.nodes) && stage.nodes.length &&
    Array.isArray(stage.edges) && Array.isArray(lesson.steps) && lesson.steps.length);
}
function usesUrlScenes(lesson){
  return lesson.id===id && lesson.steps.length===6 && lesson.stage.nodes.length===actorIds.length &&
    actorIds.every(actor=>lesson.stage.nodes.some(node=>node.id===actor));
}
function create(svg, esc, helpers){
const mobile=matchMedia("(max-width: 690px)"), reduce=matchMedia("(prefers-reduced-motion: reduce)");
let anim=[], origin=0;
// Stage direction: position the actors for each teaching beat, not the whole network.
const scenes=[
 {browser:[295,250],dns:[565,181]},
 {browser:[257,284],dns:[309,121],lb:[580,232]},
 {browser:[151,270],dns:[230,123],lb:[398,237],app:[671,253]},
 {browser:[126,272],lb:[335,245],app:[550,270],cache:[710,142]},
 {browser:[105,282],lb:[271,258],app:[454,270],cache:[537,149],db:[730,255]},
 {browser:[125,279],lb:[328,251],app:[541,268],cache:[704,147]}
];
const compactScenes=[
 {browser:[145,315],dns:[408,200]},
 {browser:[136,315],dns:[185,116],lb:[388,274]},
 {browser:[110,264],dns:[185,104],lb:[366,232],app:[382,443]},
 {browser:[110,216],lb:[353,198],app:[361,377],cache:[145,492]},
 {browser:[110,203],lb:[346,159],app:[318,343],cache:[133,492],db:[472,474]},
 {browser:[110,216],lb:[353,198],app:[361,365],cache:[164,478]}
];
let projected={}, tween=null, edgesView=[], nodesView=[], sceneCompact=null, lessonId=null, custom=false, anchors=null, directed=false, shotWidth=0, shotHeight=0;
function point(x,y,a=1,scale=1){return {x,y,a,scale}}
function stateColor(s){return colors[s]||colors.idle}
// opaque pill behind an edge label so dashes and packets never cut through the text
function placePill(o,x,ty){
  if(!o.pill) return;
  const fs=mobile.matches?17:12,w=o.labelW||(String(o.edge.label||'').length*fs*.9),px=fs*.55,py=fs*.34;
  o.pill.setAttribute('x',(x-w/2-px).toFixed(1));
  o.pill.setAttribute('y',(ty-fs*.78-py).toFixed(1));
  o.pill.setAttribute('width',(w+px*2).toFixed(1));
  o.pill.setAttribute('height',(fs*.96+py*2).toFixed(1));
}
function drawGeometry(){
 const byId=Object.create(null), labelBoxes=Object.create(null);
 for(const o of nodesView){
   const v=projected[o.id];
   o.group.setAttribute('transform','translate('+v.x+','+v.y+') scale('+v.scale+')');
   o.group.setAttribute('opacity',v.a);
   if(!custom){
     const w=88*v.scale,h=42*v.scale;
     byId[o.id]={x:v.x-w/2,y:v.y-h/2,w,h};
     if(v.a>.25) labelBoxes[o.id]={x:v.x-61*v.scale,y:v.y-68*v.scale,w:122*v.scale,h:117*v.scale};
   }
 }
 for(const o of edgesView){
   const f=projected[o.edge.from], t=projected[o.edge.to];
   if(!custom){
     const e=o.edge, a=anchors[e.from], b=anchors[e.to];
     const curve=!directed && e.curve && {
       c1:[e.curve.c1[0]+f.x-a[0],e.curve.c1[1]+f.y-a[1]],
       c2:[e.curve.c2[0]+t.x-b[0],e.curve.c2[1]+t.y-b[1]]
     };
     o.geo=helpers.edgeGeometry({...e,curve},byId);
     o.path.setAttribute('d',o.geo.d);
     o.group.setAttribute('opacity',Math.min(f.a,t.a));
     if(o.label){
       const label=helpers.placeEdgeLabel(o.geo,e.label,directed?labelBoxes:byId,shotWidth,shotHeight);
       const ty=label.y-(directed?2:9);
       o.label.setAttribute('x',label.x);o.label.setAttribute('y',ty);
       placePill(o,label.x,ty);
     }
     continue;
   }
   const dx=t.x-f.x,dy=t.y-f.y,len=Math.hypot(dx,dy)||1;
   const edgePad=34, pad=Math.min(edgePad,len*.34);
   const x=f.x+dx/len*pad,y=f.y+dy/len*pad,u=t.x-dx/len*pad,v=t.y-dy/len*pad;
   o.geo=[x,y,u,v];
   o.path.setAttribute('d','M'+x+' '+y+' L'+u+' '+v);
   o.group.setAttribute('opacity',Math.min(f.a,t.a));
   if(o.label){
      const lx=(x+u)/2,ly=(y+v)/2+((o.edge.id==='e-app-cache'&&!mobile.matches)?13:-10);
      o.label.setAttribute('x',lx);o.label.setAttribute('y',ly);
      placePill(o,lx,ly);
   }
 }
}
function layoutShot(shot, compact){
 const width=compact?560:850, height=compact?660:480, rowLimit=compact?3:5;
 const rows=shot[0].split(" / ").flatMap(row=>{
   const ids=row.split(" ");
   return ids.length<=rowLimit?[ids]:[ids.slice(0,Math.ceil(ids.length/2)),ids.slice(Math.ceil(ids.length/2))];
 });
 const byId=Object.create(null);
 rows.forEach((row,r)=>{
   const y=rows.length===1?height*.53:height*.29+r*(height*.47/(rows.length-1));
   const space=Math.min(compact?171:176,(width-(compact?84:100))/row.length);
   row.forEach((id,i)=>{byId[id]=[width/2+(i-(row.length-1)/2)*space,y+(i%2)*12]});
 });
 return {width,height,byId};
}

function render(lesson, step, idx, playTransition){
 const compact=mobile.matches;
 custom=usesUrlScenes(lesson);
 const board=storyboards[lesson.id];
 const shot=board?.shots.length===lesson.steps.length?board.shots[idx]:null;
 const layout=shot?layoutShot(shot,compact):null;
 directed=Boolean(layout);
 const W=layout?.width??(custom?(compact?560:850):lesson.stage.width);
 const H=layout?.height??(custom?(compact?610:432):lesson.stage.height);
 const groupLayout=layout?.byId??(custom?(compact?compactScenes:scenes)[idx]:null);
 shotWidth=W;shotHeight=H;
 const old=sceneCompact===compact&&lessonId===lesson.id?projected:Object.create(null);
 projected=Object.create(null);
 const to=Object.create(null),from=Object.create(null),now=performance.now(), moving=playTransition&&!reduce.matches&&lessonId===lesson.id;
 const packetEdges=new Set((step.packets||[]).map(packet=>packet.edge));
 const traffic=new Set(lesson.stage.edges.filter(e=>packetEdges.has(e.id)).flatMap(e=>[e.from,e.to]));
 anchors=Object.create(null);
 for(const n of lesson.stage.nodes){
   const state=(step.nodes||{})[n.id]||'idle', center=helpers.nodeCenter(n);
   const baseScale=Math.max(.56,Math.min(1.12,center.w/150,center.h/84));
   const focus=traffic.has(n.id)||state==='active'||state==='warn'||state==='error';
   anchors[n.id]=[center.x,center.y+12];
   const shown=(custom||directed)?groupLayout[n.id]:[center.x,center.y+(focus?-13:state==='idle'?27:12)];
   const oldPt=old[n.id];
   const anchor=shown && directed?[shown[0],shown[1]+(state==='error'?-22:state==='warn'?-13:focus?-7:7)]:shown||[oldPt?.x??W/2,oldPt?.y??H/2];
   let opacity=shown?(state==='idle'?.40:1):0;
   let ratio=shown?1:.82;
   if(directed){
     opacity=shown?(focus?1:.65):0;
     ratio=shown?(shot[2]?.[n.id]??(focus?1.04:.88)):.80;
   }else if(!custom){
     opacity=focus?1:state==='idle'?.26:.88;
     ratio=baseScale*(focus?1.08:state==='idle'?.82:1);
   }
   to[n.id]=point(...anchor,opacity,ratio);
   if(moving){
      if(!custom && !directed && !oldPt) from[n.id]=point(anchor[0],anchor[1]+24,0,ratio*.84);
      else if(shown&&(!oldPt||oldPt.a<.02)){
          // New actor slides toward the stage while rising out of the grid.
          const x=Math.max(68,Math.min(W-68,anchor[0]+(anchor[0]<W/2?-52:52)));
          from[n.id]=point(x,Math.max(76,anchor[1]+38),0,.79);
      }else if(!shown&&oldPt&&oldPt.a>.02){
          from[n.id]={...oldPt};
          to[n.id]=point(anchor[0]+(anchor[0]<W/2?-40:40),anchor[1]+27,0,.82);
      }else from[n.id]=oldPt?{...oldPt}:{...to[n.id]};
   }else from[n.id]={...to[n.id]};
   projected[n.id]={...from[n.id]};
 }
 sceneCompact=compact;lessonId=lesson.id;
 tween=moving?{from,to,start:now,duration:720}:null;
 svg.setAttribute('viewBox',(custom||directed)?'0 0 '+W+' '+H:'-30 -38 '+(W+60)+' '+(H+86));
 let out='<title>'+esc(step.title)+' · 입체 요청 흐름</title><defs>'+artDefs()+'<pattern id="iso-grid-pattern" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0 11L22 0 44 11 22 22Z" fill="none" stroke="#92add7" stroke-opacity=".15"/></pattern></defs><rect class="iso-grid" x="-30" y="-38" width="'+(W+60)+'" height="'+(H+86)+'" fill="url(#iso-grid-pattern)"/>';
 if(shot){
   out+='<ellipse cx="'+(W/2)+'" cy="'+(H*.58)+'" rx="'+(W*.36)+'" ry="'+(H*.29)+'" fill="'+board.accent+'" opacity=".045"/>'+
   '<text x="'+(W/2)+'" y="'+(H-25)+'" text-anchor="middle" font-size="'+(compact?16:15)+'" font-weight="650" fill="'+board.accent+'">'+esc(shot[1])+'</text>';
 }
 out+=lesson.stage.edges.map(e=>{
   const st=(step.edges||{})[e.id]||'idle',active=packetEdges.has(e.id);
   return '<g data-route="'+esc(e.id)+'"><path class="route" fill="none" stroke="'+(shot&&active&&st!=='warn'&&st!=='error'?board.accent:stateColor(st))+'" stroke-opacity="'+(active?'.95':st==='idle'?'.28':'.64')+'" stroke-width="'+(active?'3':'1.6')+'" stroke-linecap="round" '+(st==='idle'||e.dashed?'stroke-dasharray="5 7"':'')+'/>'+
    (active?'<rect class="route-pill" rx="7" fill="#0e1a29" fill-opacity=".94" stroke="'+(shot&&st!=='warn'&&st!=='error'?board.accent:stateColor(st))+'" stroke-opacity=".5" stroke-width="1" width="0" height="0"/>'+'<text font-size="'+(compact?17:12)+'" text-anchor="middle" fill="#e4eeff" stroke="#0e1a29" stroke-width="4" paint-order="stroke">'+esc(e.label)+'</text>':'')+'</g>';
 }).join('');
 out+=lesson.stage.nodes.map(n=>{
   const st=(step.nodes||{})[n.id]||'idle',c=stateColor(st);
   const lines=custom?[n.label]:helpers.labelLines(n.label);
   return '<g data-node="'+esc(n.id)+'">'+
   node3(n.id,c,n.icon,custom)+
   '<text x="0" y="48" text-anchor="middle" font-size="'+(custom?(compact?19:15):18)+'" font-weight="720" fill="'+(st==='idle'?'#d0daea':c)+'" stroke="#172130" stroke-width="5" paint-order="stroke">'+
   lines.map((label,i)=>'<tspan x="0" dy="'+(i?19:0)+'">'+esc(label)+'</tspan>').join('')+'</text></g>';
 }).join('');
 svg.innerHTML=out+'<g id="packets"></g>';
 nodesView=Array.from(svg.querySelectorAll('[data-node]'),group=>({id:group.dataset.node,group}));
 edgesView=Array.from(svg.querySelectorAll('[data-route]'),(group,i)=>{
   const o={edge:lesson.stage.edges[i],group,path:group.querySelector('path'),label:group.querySelector('text'),pill:group.querySelector('rect')};
   if(o.label){try{const bb=o.label.getBBox();o.labelW=bb.width||0;}catch(err){o.labelW=0;}}
   return o;
 });
 const routes=new Map(edgesView.map(o=>[o.edge.id,o]));
 anim=[];origin=now;drawGeometry();
 for(const p of (step.packets||[])){
   const route=routes.get(p.edge);
   if(!route) continue;
   const color={ok:colors.ok,warn:colors.warn,error:colors.error,muted:colors.idle}[p.color]||colors.active;
   for(let i=0;i<(p.count||1);i++){
     const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
     dot.setAttribute('r',compact?7:5.8);dot.setAttribute('fill',color);dot.setAttribute('stroke','#182337');dot.setAttribute('stroke-width','1.5');
     svg.querySelector('#packets').append(dot);anim.push({dot,route,p,i});
   }
 }
 drawPackets(now+150);
}
function drawPackets(t){
 for(const {dot,route,p,i} of anim){
   const f=projected[route.edge.from],g=projected[route.edge.to];
   const phase=((Math.max(0,t-origin)+(i*(p.stagger||250)))%(p.duration||1400))/(p.duration||1400);
   const q=.06+.88*(p.direction==='reverse'?1-phase:phase);
   if(custom){
     const [x,y,u,v]=route.geo;
     dot.setAttribute('cx',x+(u-x)*q);dot.setAttribute('cy',y+(v-y)*q);
   }else{
     const xy=helpers.bezierPoint(route.geo,q);
     dot.setAttribute('cx',xy.x);dot.setAttribute('cy',xy.y);
   }
   dot.setAttribute('opacity',Math.min(f.a,g.a));
 }
}
function frame(t){
 if(tween){
   const progress=Math.min(1,Math.max(0,(t-tween.start)/tween.duration));
   const k=1-Math.pow(1-progress,3);
   for(const {id} of nodesView){
      const a=tween.from[id],z=tween.to[id];
      projected[id]=point(a.x+(z.x-a.x)*k,a.y+(z.y-a.y)*k,a.a+(z.a-a.a)*k,a.scale+(z.scale-a.scale)*k);
   }
   drawGeometry();if(progress===1)tween=null;
 }
 if(!reduce.matches)drawPackets(t);
}

function clear(){
  projected=Object.create(null);tween=null;edgesView=[];nodesView=[];anim=[];sceneCompact=null;lessonId=null;
}
return {render,frame,clear,mobile,reduce};
}
window.MotionNotesIso={supports,create,art:{defs:artDefs,node:node3,kind:kindOf,types:Object.keys(ART)}};
})();
