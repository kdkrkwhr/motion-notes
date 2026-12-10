/* Fixed isometric floor plans for the interactive lessons. */
(function lessonMap() {
  "use strict";

  // Each island uses two projected floor axes. Actor offsets never depend on the step.
  const groups = {
    airflow: {"스케줄":"scheduler window","배치 실행":"task late","집계 데이터":"raw report"},
    "amazon-sqs": {"업로드":"client api","메시지 보관":"queue dlq","변환 작업":"worker-a worker-b converter","결과":"result"},
    "api-auth-idempotency-ratelimit": {"호출자":"client thief","접근 제어":"gateway auth","결제":"payment ledger","요청 기록":"redis"},
    "async-event-architecture": {"주문":"client order","이벤트 전달":"queue topic","구독 작업":"worker report mail","처리 결과":"status dead"},
    "cicd-docker-eks-elb": {"빌드":"dev ci","이미지":"image registry","배포 환경":"cluster host","서비스 접속":"users alb"},
    "circuit-breaker-bulkhead": {"요청":"client api","장애 격리":"breaker fallback","하위 서비스":"pg notify"},
    cloudfront: {"클라이언트":"viewer other","엣지 캐시":"edge key","원본 및 배포":"origin deploy"},
    database: {"주문 조회":"shopper api orders","실행 계획":"planner sorter plan","B+Tree":"root branch leaf","인덱스 비교":"composite reversed","결과":"result"},
    debezium: {"원본 쓰기":"api db binlog","변경 수집":"cdc offset","이벤트 전달":"topic","검색 반영":"sink index"},
    "docker-build-run-data": {"빌드 환경":"recipe build devpc","이미지":"image layer","실행 환경":"app newapp host","접속 및 저장":"client volume"},
    "domain-hybrid-rag-mapping": {"문서 준비":"docs parser embed","색인":"vec terms kw","검색 요청":"user api search","응답 생성":"rerank llm guard"},
    "eks-pod-rollout": {"접속 경로":"client svc","배포 제어":"plane probe","노드와 파드":"node one two worker","이미지":"registry"},
    elasticsearch: {"입력":"writer db","조회":"viewer search lookup","색인 생성":"analyzer tokens postings","저장":"buffer segments","검색 결과":"docs rank"},
    "ghcr-image-registry": {"이미지 생성":"build revision","레지스트리":"registry tag digest","배포 대상":"a b","접근 권한":"identity"},
    "grpc-protobuf-api-gateway": {"호출자":"app partner stale","요청 분배":"lb gw","주문 파드":"pod-a pod-b pod-c","저장소":"db"},
    "homomorphic-encryption": {"입력 데이터":"a b","키 관리":"key owner","암호문 계산":"host compute","결과 공개":"gate out"},
    "http-multiplex-routing": {"클라이언트":"app","네트워크":"net lb","서비스":"image price"},
    "http-request-journey": {"접속":"browser dns","엣지":"cdn lb","애플리케이션":"app","데이터":"cache db"},
    "inventory-lock-lease": {"예약 요청":"seller other","동시성 제어":"lease","예약 확정":"stock gate"},
    "jvm-retained-heap": {"애플리케이션":"thread cache","메모리":"heap gc","진단":"dump"},
    "kafka-deep-dive": {"이벤트 발행":"producer","이벤트 로그":"topic offset","소비":"group notify stats","운영":"monitor dlq"},
    "keyset-batch-checkpoint": {"배치 실행":"job buffer","원본 탐색":"index","결과 및 재시작":"sink mark"},
    "latency-throughput": {"요청 진입":"client queue","처리 작업":"one two","저장 및 응답":"db exit"},
    "llm-lora-vllm-gpu-serving": {"요청":"client api","추론":"vllm base","어댑터":"registry adapter","결과 확인":"parser eval","학습":"dataset trainer"},
    "llm-models": {"작업 선택":"task format classify route","후보 검색":"embed index pool","순서 결정":"rank ordered","정보 추출":"extract span","답변 생성":"generate answer eval draft"},
    "local-agent-serving": {"사용자":"person client","에이전트":"agent policy boundary","모델 실행":"model queue clock","도구 호출":"tool remote"},
    "model-evaluation-f1": {"평가 데이터":"gold scores cutoff","정답 대조":"match counts correct missed","평가 지표":"precision recall f1","검증":"group test"},
    "msa-communication-patterns": {"요청 진입":"user gw","호출 제어":"mono breaker","업무 서비스":"order pay stock replica","이벤트":"broker"},
    "multi-agent-ssot-llm-wiki": {"개발 도구":"dev toola toolb toolc","공유 기준":"hub git","검증과 배포":"ci wiki code"},
    "multi-region-consistency": {"한국 리전":"kr-user kr-api kr-db","미국 리전":"us-user us-api us-db","데이터 조정":"merge repair"},
    "mvcc-version-retention": {"트랜잭션":"reader writer","저장 엔진":"pg mysql","버전 관리":"undo clean"},
    "napkin-math": {"요청 추정":"day rate peak","전송량":"api network","보관 용량":"logs retention"},
    nginx: {"접속":"browser cert","프록시":"gateway files","업스트림":"a b","진단":"logs clock"},
    "olap-duckdb": {"업무 처리":"api tx","분석 계획":"sql prune","데이터 처리":"file batch","집계 결과":"result"},
    opentelemetry: {"주문 요청":"shopper checkout","하위 서비스":"pay inventory","관측 데이터":"spans monitor","수집과 분석":"collector backend waterfall"},
    "outbox-distributed-lock": {"요청":"client api","원자적 기록":"orders outbox","이벤트 전달":"relay kafka","소비와 잠금":"worker redis","알림 결과":"push dlq"},
    "pod-limits-graceful-shutdown": {"요청 경로":"lb pod","자원 한도":"cpu mem","종료 제어":"kube control"},
    "prometheus-grafana": {"서비스":"user a b","메트릭 수집":"prom series","분석":"query dash","경보":"rule alerts operator"},
    "query-stats-partition-pruning": {"조회":"query","실행 계획":"plan stats","데이터 읽기":"parts actual"},
    "raft-quorum-consensus": {"요청":"client","합의 노드":"n1 n2 n3","영속화":"storage"},
    "rag-foundations": {"문서 처리":"doc chunk idx","요청과 검색":"user search","응답":"llm guard answer"},
    "rag-quality-vs-latency": {"질문":"query","문맥 검색":"retrieve rerank context","추론":"queue prefill decode","응답":"result"},
    "redis-deep-dive": {"요청":"client api shopper","캐시 제어":"redis lock","원본 데이터":"db writer"},
    "rest-api-design-levels": {"클라이언트":"client web app-client","API 진입":"rpc gateway booking-api","예약 자원":"booking actions","요청 처리":"status store"},
    "review-migration-cache-invalidation": {"요청":"client api","데이터 조회":"legacy reviews redis","변경 동기화":"bus projector"},
    "s3-upload-stuck": {"업로드":"browser source","상태 관리":"api cache db","이벤트 발행":"outbox relay kafka","변환 결과":"worker result"},
    "service-mesh-mtls-rollout": {"호출":"batch gw","정책 제어":"istiod","대상 서비스":"pay other"},
    "sft-dpo-learning": {"학습 입력":"base examples","지도 학습":"sft outputs structured","선호 데이터":"label prefs","선호 학습":"dpo ref","평가":"test"},
    "spring-transaction-proxy": {"요청 경계":"client proxy","업무 로직":"service audit","DB 연결":"pool db"},
    "stock-row-locks": {"예약 요청":"first second","좌석 행":"seat pair","잠금":"locks"},
    "terraform-iac-state": {"변경 입력":"eng hcl manual","실행과 상태":"tf state lock","인프라":"aws dev-env prod-env"},
    "transaction-isolation-levels": {"동시 거래":"ta tb","데이터 버전":"row view","쿼리와 제약":"sql duty","충돌 처리":"ssi retry"},
    "transfer-transaction-acid": {"이체 요청":"api","지갑":"debit credit","기록과 복구":"db log"},
    "vertical-horizontal": {"클라이언트":"client","부하 분산":"lb","서버 풀":"a b c","저장소":"db"},
    websocket: {"대화 참여자":"alice bob other","연결 관리":"gateway-a gateway-b poll","메시지 전달":"relay history"}
  };

  const storageIslands = [
    { label:"요청", center:[90,220], narrow:[96,145], a:64, b:58, actors:[["client",0,0]] },
    { label:"페이지 인덱스", center:[322,92], narrow:[364,102], a:78, b:60, actors:[["btree",0,0]] },
    { label:"쓰기 버퍼", center:[365,352], narrow:[145,350], a:141, b:62, actors:[["wal",-62,0],["memtable",62,0]] },
    { label:"정렬 파일", center:[694,210], narrow:[440,301], a:67, b:137, actors:[["bloom",0,57],["sstable",0,-57]] },
    { label:"파일 병합", center:[935,345], narrow:[346,524], a:72, b:60, actors:[["compaction",0,0]] }
  ];
  const storageCaptions = [
    "리프 페이지에 자리가 없으면 페이지를 나눈다",
    "WAL에 기록한 뒤 MemTable에 반영한다",
    "동결된 MemTable을 디스크의 정렬 파일로 쓴다",
    "키 42가 없는 파일 A를 건너뛰고 파일 B를 읽는다",
    "40~45를 읽어도 삭제된 키 42는 결과에서 빠진다",
    "이전 버전이 필요 없어지면 42의 옛값을 정리한다",
    "읽기 중심과 쓰기 중심의 경로를 비교한다"
  ];
  const palette = {active:"#9bbffb", ok:"#7ddab9", warn:"#f2bd82", error:"#f494a0", idle:"#79899f"};
  const svgNS = "http://www.w3.org/2000/svg";
  function element(parent, name, attrs, text) {
    const el = document.createElementNS(svgNS,name);
    for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    if (text !== undefined) el.textContent = text;
    parent.append(el);
    return el;
  }
  function floorPoint(center,u,v) {
    return [center[0]+u-v,center[1]+.48*(u+v)];
  }
  function surface(parent, points, depth, color) {
    const [back,right,front,left]=points;
    const lower=p=>[p[0],p[1]+depth];
    const face=(vertices,attrs)=>element(parent,"polygon",{points:vertices.join(" "),...attrs});
    face([left,front,lower(front),lower(left)],{fill:"#1c293c"});
    face([front,right,lower(right),lower(front)],{fill:"#121c2a"});
    return face([back,right,front,left],{fill:color,stroke:"#42516a","stroke-width":1});
  }
  function label(parent, text, attrs) {
    return element(parent,"text",{"text-anchor":"middle",fill:"#e9f0fa","font-weight":680,
      stroke:"#18212e","stroke-width":3.2,"stroke-linejoin":"round","paint-order":"stroke",...attrs},text);
  }
  function floorPlan(lesson, narrow) {
    if (lesson.id === "lsm-tree-btree") return storageIslands;
    const stages = [lesson.stage, lesson.opening?.stage].filter(Boolean);
    const actors = new Map(stages.flatMap(stage => stage.nodes.map(n => [n.id, n])));
    const memberships = new Map();
    const assigned = new Set();
    for (const [name, list] of Object.entries(groups[lesson.id] || {})) {
      const ids = list.split(" ").filter(id => actors.has(id));
      if (ids.length) memberships.set(name, ids);
      ids.forEach(id => assigned.add(id));
    }
    // New lessons and newly added components also get stable positions.
    const roles = {user:"이용자", phone:"이용자", database:"저장소", table:"저장소", queue:"전달", globe:"전달", lock:"제어", shield:"제어"};
    for (const [id, node] of actors) {
      if (assigned.has(id)) continue;
      const name = roles[node.icon] || "처리";
      if (!memberships.has(name)) memberships.set(name, []);
      memberships.get(name).push(id);
    }
    const zones = [];
    for (const [label, ids] of memberships) {
      for (let offset = 0; offset < ids.length; offset += 4) {
        const part = ids.slice(offset, offset + 4);
        const slots = part.length === 1 ? [[0,0]] : part.length === 2 ? [[-74,0],[74,0]]
          : [[-74,-74],[74,-74],[-74,74],[74,74]];
        zones.push({label, a:part.length > 1 ? 136 : 70, b:part.length > 2 ? 136 : 65,
          actors:part.map((id, j) => [id, ...slots[j]])});
      }
    }
    const columns = Math.min(narrow || zones.length === 4 ? 2 : 3, zones.length);
    let top = 0;
    for (let i = 0; i < zones.length; i += columns) {
      const row = zones.slice(i, i + columns);
      const span = zone => zone.a + zone.b;
      const halfHeight = Math.max(...row.map(span)) * .48;
      const totalWidth = row.reduce((sum, z) => sum + 2 * span(z), 0) + (row.length-1)*28;
      let left = -totalWidth/2;
      for (const zone of row) {
        zone.center = [left + span(zone), top + halfHeight];
        left += span(zone)*2 + 28;
      }
      top += halfHeight*2 + 94;
    }
    return zones;
  }

  function detailPanel(svg, lesson, step, index, width, height, esc) {
    const atlas = window.MotionNotesAtlas;
    const theme = atlas?.theme(lesson.id);
    if (!theme || index < 0) return 0;
    const narrow = width < 520;
    const art = atlas.details(theme,index,560,180,narrow,step,esc);
    if (!art) return 0;
    const panel = element(svg,"svg",{class:"lesson-detail",width,overflow:"visible"});
    panel.innerHTML = art;
    const box = panel.firstElementChild.getBBox();
    const scale = Math.min(1,(width-16)/Math.max(1,box.width),height*.28/Math.max(1,box.height));
    const fitted = Math.ceil(box.height*scale)+8;
    panel.setAttribute("viewBox",[box.x-3,box.y-3,box.width+6,box.height+6].join(" "));
    panel.setAttribute("height",fitted);
    panel.setAttribute("y",height-36-fitted);
    return fitted;
  }

  function create(svg, reduced, esc, captionFor, installModels) {
    let world, current, start, target, started, origin, width, height, compact;
    let lesson, step, index, opening, drawHeight, routes=[], dots=[], nodes=[], plates=[];
    const observer = new ResizeObserver(()=>{
      if (world && (width!==svg.clientWidth || height!==svg.clientHeight)) render(lesson,step,index,false,opening);
    });
    function render(les, st, i, transition, intro) {
      width=Math.max(1,svg.clientWidth); height=Math.max(1,svg.clientHeight);
      const narrow=width<520;
      const move=transition && current && lesson===les && compact===narrow && !reduced.matches;
      lesson=les; step=st; index=i; compact=narrow; opening=intro;
      const stage=intro?.stage || les.stage;
      const packetData=st.packets || [];
      const activeEdges=new Set(packetData.map(packet=>packet.edge));
      const traffic=stage.edges.filter(edge=>activeEdges.has(edge.id));
      const focus=new Set(traffic.flatMap(edge=>[edge.from,edge.to]));
      if (les.id!=="lsm-tree-btree") {
        for (const node of st.highlights || []) focus.add(node);
        for (const [id,state] of Object.entries(st.nodes || {})) {
          if (["active","warn","error"].includes(state)) focus.add(id);
        }
      }
      const visibleNodes=new Map(les.stage.nodes.map(n=>[n.id,n]));
      for (const n of stage.nodes) visibleNodes.set(n.id,n);
      if (!focus.size) stage.nodes.forEach(n=>focus.add(n.id));
      svg.replaceChildren();
      svg.setAttribute("viewBox",`0 0 ${width} ${height}`);
      element(svg,"title",{},st.title);
      drawHeight=Math.max(1,height-36-detailPanel(svg,les,st,i,width,height,esc));
      world=element(svg,"svg",{class:"lesson-world","data-lesson":les.id,"data-step":st.n,width,height:drawHeight,overflow:"hidden"});
      const defs=element(world,"defs",{});
      const modelFor=installModels(defs);
      const arrow=element(defs,"marker",{id:"lesson-arrow",viewBox:"0 0 8 8",
        refX:7,refY:4,markerWidth:4,markerHeight:4,orient:"auto-start-reverse"});
      element(arrow,"path",{d:"M0 0L8 4L0 8Z",fill:"context-stroke"});
      const ground=element(world,"g",{}), blocks=element(world,"g",{}), lines=element(world,"g",{}),
        flow=element(world,"g",{id:"packets"}), names=element(world,"g",{}), signs=element(world,"g",{});
      const coords=new Map(), focusPoints=[];
      plates=floorPlan(les,narrow).filter(zone=>zone.actors.some(([id])=>visibleNodes.has(id))).map(zone=>{
        const c=narrow && zone.narrow ? zone.narrow : zone.center;
        const corners=[[-zone.a,-zone.b],[zone.a,-zone.b],[zone.a,zone.b],[-zone.a,zone.b]].map(([u,v])=>floorPoint(c,u,v));
        const on=zone.actors.some(([id])=>focus.has(id));
        const face=surface(ground,corners,7,on?"#2b3e56":"#202c3e");
        face.setAttribute("stroke",on?"#708aae":"#364355");
        const [lx,ly]=floorPoint(c,-zone.a+10,zone.b+6);
        const name=label(ground,zone.label,{transform:`translate(${lx},${ly+14}) rotate(25.6)`,"text-anchor":"start",fill:on?"#a3c6f0":"#8493a9","font-weight":600});
        for (const [id,u,v] of zone.actors) coords.set(id,floorPoint(c,u,v));
        if (on && les.id==="lsm-tree-btree") focusPoints.push(...corners);
        return name;
      });
      const goals={};
      nodes=Array.from(visibleNodes.values(),n=>({n,at:coords.get(n.id)})).sort((a,b)=>a.at[1]-b.at[1]).map(({n,at:[x,y]})=>{
        const on=focus.has(n.id), state=st.nodes?.[n.id]||"idle", color=on?(palette[state==="idle"?"active":state]||palette.active):palette.idle;
        if (on && les.id!=="lsm-tree-btree") focusPoints.push([x-85,y-36],[x+85,y+48]);
        const g=element(blocks,"g",{"data-node":n.id,transform:`translate(${x},${y})`,fill:color});
        const note=st.callouts?.find(c=>c.node===n.id)?.text;
        element(g,"title",{},[n.label,n.sub,note].filter(Boolean).join(" · "));
        const model=modelFor(n,les.id);
        element(g,"ellipse",{cx:0,cy:9,rx:36,ry:12,fill:"#0a111b",opacity:.55});
        const pedestal=element(g,"path",{fill:"#26374b",stroke:"#496178","stroke-width":1});
        const deck=element(g,"g",{});
        element(deck,"path",{d:"M-39 -2L-4 -17Q0 -19 4 -17L39 -2 4 14Q0 16 -4 14Z",
          fill:"#233246",stroke:on?color:"#61748b","stroke-width":on?1.8:1});
        element(deck,"path",{d:"M-30 2L-5 13Q0 16 5 13L26 4",fill:"none",
          stroke:color,"stroke-width":2.4,"stroke-linecap":"round"});
        const object=element(deck,"use",{href:model.href,"data-model":model.kind});
        const size=on?(compact?12:14):10;
        const name=label(names,n.label,{x,y:y+40,"data-node-label":n.id,"data-focus":on,"font-size":size,fill:on?"#f0f5fd":"#a5b2c6","font-weight":on?730:540});
        goals["node:"+n.id]=on?54:state==="idle"?13:24;
        return {id:n.id,x,y,g,pedestal,deck,object,model,name,on,size,span:name.getComputedTextLength()};
      });
      const byId=new Map(nodes.map(n=>[n.id,n]));
      routes=traffic.map(edge=>{
        const state=st.edges?.[edge.id];
        const color=palette[state==="idle"?"active":state]||palette.active;
        const streams=packetData.filter(p=>p.edge===edge.id);
        const forward=streams.some(p=>p.direction!=="reverse"), reverse=streams.some(p=>p.direction==="reverse");
        const path=element(lines,"path",{"data-route":edge.id,fill:"none",stroke:color,"stroke-width":2.1,
          "vector-effect":"non-scaling-stroke","marker-end":forward?"url(#lesson-arrow)":"none",
          "marker-start":reverse?"url(#lesson-arrow)":"none","stroke-dasharray":edge.kind==="async"?"6 5":"none"});
        const group=element(signs,"g",{"data-label":edge.id});
        const leader=element(lines,"path",{fill:"none",stroke:color,"stroke-opacity":.6,"vector-effect":"non-scaling-stroke","stroke-width":1});
        const pill=element(group,"rect",{rx:4,fill:"#101925","fill-opacity":.96,stroke:color,"stroke-opacity":.55});
        const title=edge.label || streams.find(p=>p.label)?.label || "";
        const text=label(group,title,{y:4,"font-size":12,stroke:"none"});
        const span=text.getComputedTextLength() || title.length*12;
        if (!title) group.setAttribute("display","none");
        pill.setAttribute("x",-span/2-6);pill.setAttribute("y",-10);
        pill.setAttribute("width",span+12);pill.setAttribute("height",20);
        const peers=traffic.filter(e=>(e.from===edge.from && e.to===edge.to) || (e.from===edge.to && e.to===edge.from));
        const lane=peers.indexOf(edge)-(peers.length-1)/2;
        return {id:edge.id,source:byId.get(edge.from),dest:byId.get(edge.to),path,leader,group,span:span+12,lane};
      });
      dots=packetData.flatMap(p=>{
        const route=routes.find(r=>r.id===p.edge);
        return Array.from({length:p.count||1},(_,j)=>({p,j,route,el:element(flow,"circle",{r:4.7,fill:palette[p.color]||palette.active,stroke:"#102034","stroke-width":1.4})}));
      });
      element(svg,"rect",{x:0,y:height-36,width,height:36,fill:"#111925","fill-opacity":.94});
      const caption=intro?.signal || (les.id==="lsm-tree-btree" && storageCaptions[i]) || captionFor(les,i) || st.subtitle || st.title;
      const footer=label(svg,caption,{class:"iso-caption",x:width/2,y:height-13,fill:"#b1d8ee","font-size":width<430?12:15,stroke:"none"});
      if (footer.getComputedTextLength()>width-16) {
        footer.setAttribute("textLength",width-16);footer.setAttribute("lengthAdjust","spacingAndGlyphs");
      }
      const xs=focusPoints.map(p=>p[0]),ys=focusPoints.map(p=>p[1]);
      const left=Math.min(...xs)-16,right=Math.max(...xs)+16;
      const arcPeaks=routes.map(r=>{
        const a=r.source,b=r.dest, ay=a.y-portHeight(a,54),by=b.y-portHeight(b,54);
        return (ay+by+2*controlY(r,ay,by))/4-40;
      });
      const ceiling=Math.min(Math.min(...ys)-75,...arcPeaks),bottom=Math.max(...ys)+34;
      const scale=Math.max((right-left)/width,(bottom-ceiling)/drawHeight,.68);
      target={cx:(left+right)/2,cy:(ceiling+bottom)/2,scale,...goals};
      start=move?{...current}:target;
      current={...target,...start}; origin=performance.now();started=move?origin:null;
      paint();packets(origin); observer.observe(svg);
    }
    function controlY(route,ay,by) {
      return Math.min(ay,by)-32-Math.abs(route.dest.x-route.source.x)*.18+route.lane*55;
    }
    function lift(z) { return 4+(z-13)*.46; }
    function modelScale(z) { return .78+.22*(z-13)/41; }
    function portHeight(n,z) { return lift(z)-3+n.model.height*modelScale(z)*.91; }
    function paint() {
      const k=current.scale,w=width*k,h=drawHeight*k;
      world.setAttribute("viewBox",`${current.cx-w/2} ${current.cy-h/2} ${w} ${h}`);
      for (const p of plates) p.setAttribute("font-size",Math.min(20,12*k));
      for (const n of nodes) {
        const z=current["node:"+n.id];
        const rise=lift(z);
        n.g.setAttribute("opacity",.43+.57*z/54);
        n.pedestal.setAttribute("d",`M-39 ${-2-rise}L0 ${16-rise} 39 ${-2-rise}V-2L0 16 -39 -2Z`);
        n.deck.setAttribute("transform",`translate(0,${-rise})`);
        n.object.setAttribute("transform",`translate(0,3) scale(${modelScale(z)})`);
        n.name.setAttribute("font-size",n.size*k);
      }
      const obstacles=nodes.map(n=>{
        const z=current["node:"+n.id],top=lift(z)+n.model.height*modelScale(z);
        return {x:n.x-40,y:n.y-top,w:80,h:top+17};
      });
      const overlaps=(a,b)=>a.x<b.x+b.w && b.x<a.x+a.w && a.y<b.y+b.h && b.y<a.y+a.h;
      for (const n of [...nodes].sort((a,b)=>Number(b.on)-Number(a.on))) {
        const box={w:(n.span+4)*k,h:(n.size+4)*k};
        let fits=false;
        nodeLabel: for (const dy of [0,12,26,-14,40,-32]) {
          for (const dx of [0,-16,16,-32,32]) {
            box.x=n.x-box.w/2+dx*k;
            box.y=n.y+40-n.size*k+dy*k;
            if (n.on) {
              box.x=Math.max(current.cx-w/2+2*k,Math.min(current.cx+w/2-box.w-2*k,box.x));
              box.y=Math.max(current.cy-h/2+2*k,Math.min(current.cy+h/2-box.h-2*k,box.y));
            }
            if (!obstacles.some(o=>overlaps(o,box))) {fits=true;break nodeLabel;}
          }
        }
        const hide=!n.on && !fits;
        n.name.setAttribute("visibility",hide?"hidden":"visible");
        n.name.setAttribute("x",box.x+box.w/2);
        n.name.setAttribute("y",box.y+n.size*k);
        if (!hide) obstacles.push(box);
      }
      for (const r of routes) {
        const a=r.source,b=r.dest;
        r.ay=a.y-portHeight(a,current["node:"+a.id]);r.by=b.y-portHeight(b,current["node:"+b.id]);
        const vertical=Math.abs(b.x-a.x)<.25*Math.abs(a.y-b.y);
        r.mx=(a.x+b.x)/2+(vertical?Math.min(95,Math.abs(a.y-b.y)*.42):0)+r.lane*36;
        r.my=controlY(r,r.ay,r.by);
        r.path.setAttribute("d",`M${a.x} ${r.ay} Q${r.mx} ${r.my} ${b.x} ${r.by}`);
        const half=r.span*k/2, left=current.cx-w/2+half+3*k, right=current.cx+w/2-half-3*k;
        const top=current.cy-h/2+13*k, bottom=current.cy+h/2-13*k;
        let pos,placed=false;
        search: for (const dx of [0,-32,32,-64,64]) {
          for (const offset of [-14,14,-34,34,-55,55,-76,76,-100,100]) {
           for (const u of [.5,.32,.68,.19,.81]) {
            const v=1-u;
            const ax=v*v*a.x+2*v*u*r.mx+u*u*b.x,ay=v*v*r.ay+2*v*u*r.my+u*u*r.by;
            const x=Math.max(left,Math.min(right,ax+dx*k));
            const y=Math.max(top,Math.min(bottom,ay+offset*k));
            const box={x:x-half-2*k,y:y-12*k,w:2*half+4*k,h:24*k};
            if (!pos) pos={x,y,ax,ay,box};
            if (!obstacles.some(o=>overlaps(o,box))) {pos={x,y,ax,ay,box};placed=true;break search;}
           }
          }
        }
        // In a dense fan-in, place the remaining label in the nearest clear
        // part of the viewport and connect it back to the arc.
        if (!placed) {
          let best=Infinity;
          const {ax,ay}=pos;
          for (let y=top;y<=bottom;y+=12*k) {
            for (let x=left;x<=right;x+=16*k) {
              const distance=Math.hypot(x-ax,y-ay);
              if (distance>=best) continue;
              const box={x:x-half-2*k,y:y-12*k,w:2*half+4*k,h:24*k};
              if (obstacles.some(o=>overlaps(o,box))) continue;
              pos={x,y,ax,ay,box};best=distance;
            }
          }
        }
        obstacles.push(pos.box);
        r.leader.setAttribute("d",Math.hypot(pos.x-pos.ax,pos.y-pos.ay)>24*k?`M${pos.ax} ${pos.ay} L${pos.x} ${pos.y}`:"");
        r.group.setAttribute("transform",`translate(${pos.x},${pos.y}) scale(${k})`);
      }
    }
    function packets(t) {
      for (const {p,j,route:r,el} of dots) {
        const dur=p.duration||1400;
        const phase=reduced.matches ? .5 : ((Math.max(0,t-origin)+j*(p.stagger||250))%dur)/dur;
        const u=.03+.94*(p.direction==="reverse"?1-phase:phase), v=1-u;
        el.setAttribute("cx",v*v*r.source.x+2*v*u*r.mx+u*u*r.dest.x);
        el.setAttribute("cy",v*v*r.ay+2*v*u*r.my+u*u*r.by);
        el.setAttribute("r",4.6*current.scale);
      }
    }
    function frame(t) {
      if (!world) return;
      if (started!==null) {
        const time=Math.max(0,Math.min(1,(t-started)/900));
        const mix=1-(1-time)**3;
        for (const key of Object.keys(target)) {
          const initial=start[key] ?? target[key];
          current[key]=initial+(target[key]-initial)*mix;
        }
        paint();
        if (time===1) started=null;
      }
      if (!reduced.matches) packets(t);
    }
    function clear() {
      observer.disconnect(); world=null;current=null;lesson=null;routes=[];dots=[];nodes=[];plates=[];
    }
    return {render,frame,clear};
  }
  window.MotionNotesLessonMap={create};
})();
