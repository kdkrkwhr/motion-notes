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
function node3(id,c,icon,custom){
  const line='#b4cfff', fill='#334d71', light='#55749b', dark='#21334d';
  const poly=(pts,col)=>'<polygon points="'+pts+'" fill="'+col+'" stroke="'+line+'" stroke-opacity=".76" stroke-width="1.4" stroke-linejoin="round"/>';
  const box=(w,d,h,fillColor=fill)=>poly('0,'+(-h-d)+' '+w+','+(-h)+' 0,'+(-h+d)+' '+(-w)+','+(-h),light)+poly((-w)+','+(-h)+' 0,'+(-h+d)+' 0,'+d+' '+(-w)+',0',fillColor)+poly('0,'+(-h+d)+' '+w+','+(-h)+' '+w+',0 0,'+d,dark);
  const platform=poly('0,-19 56,0 0,19 -56,0','#3e5675')+poly('-56,0 0,19 0,28 -56,9','#283a56')+poly('0,19 56,0 56,9 0,28','#1e2c45');
  let shape='';
  if(custom ? id==='browser' : id==='browser'||icon==='phone'){
    shape='<g transform="translate(0,-5)">'+poly('0,-20 41,-4 0,13 -40,-3','#7693b8')+poly('-39,-5 1,11 1,16 -39,0','#354f72')+poly('0,11 41,-4 41,1 0,16','#263a58')+poly('-35,-10 9,7 9,-42 -35,-60','#283b59')+poly('-30,-13 4,0 4,-39 -30,-52','#a9c9ff')+'<path d="M-25 -40L-3 -31M-25 -33L-9 -27" stroke="#466386" stroke-width="2"/><path d="M12 -2l10 -4 10 4 -10 4z" fill="#b8d3ff"/></g>';
  }else if(custom ? id==='db'||id==='cache' : icon==='database'){
    const fc=id==='cache'?'#496178':'#36587a';
    shape=[-9,-22,-35].map(y=>'<g transform="translate(0,'+y+')"><path d="M-29 -5v10c0 13 58 13 58 0V-5Z" fill="'+fc+'" stroke="'+line+'" stroke-width="1.3"/><ellipse cx="0" cy="-5" rx="29" ry="10" fill="#6f8db2" stroke="'+line+'" stroke-width="1.3"/></g>').join('');
  }else if(custom ? id==='dns' : icon==='globe'){
    shape='<circle cy="-32" r="25" fill="#385879" stroke="'+line+'" stroke-width="2"/><ellipse cy="-32" rx="10" ry="25" fill="none" stroke="'+line+'"/><path d="M-24 -32h48M-20 -43c11 5 29 5 40 0M-20 -21c11-5 29-5 40 0" fill="none" stroke="'+line+'"/>';
  }else if(custom ? id==='lb' : icon==='shield'){
    shape='<g transform="translate(0,-6)">'+box(29,11,24)+'</g><path d="M0 -58c8 7 16 9 24 11 0 14-6 25-24 32-18-7-24-18-24-32 8-2 16-4 24-11z" fill="#6b8bb7" stroke="'+line+'" stroke-width="1.5"/><path d="M-9 -37l6 6 13-14" fill="none" stroke="#e9f4ff" stroke-width="2.5"/>';
  }else if(custom ? id==='cdn' : icon==='cloud'){
    shape='<path d="M-25 -12c-22 0-24-28-5-33 5-20 37-19 43 1 23-4 31 32 7 32z" fill="#526f98" stroke="'+line+'" stroke-width="1.5"/><path d="M-15 -22h30" stroke="#d7e9ff"/>';
  }else if(!custom && icon==='queue'){
    shape=[-2,-16,-30].map(y=>'<g transform="translate(0,'+y+')">'+box(34,12,13)+
      '<path d="M-27 -5l18 6" stroke="#91b3df" stroke-width="2"/><circle cx="18" cy="-5" r="2.3" fill="'+c+'"/></g>').join('');
  }else if(!custom && icon==='table'){
    shape=poly('0,-55 38,-41 3,-26 -34,-41','#7c98bd')+
      poly('-34,-41 3,-26 3,-11 -34,-26','#355375')+poly('3,-26 38,-41 38,-26 3,-11','#263d59')+
      '<path d="M-21 -40 L5 -30 M-12 -45 L15 -35 M-1 -49 L26 -39" fill="none" stroke="#e1eeff" stroke-width="2"/>';
  }else if(!custom && icon==='chip'){
    shape='<g transform="translate(0,-9)">'+box(33,14,28)+
      '<path d="M-20 -28 0 -36 20 -28 0 -20Z" fill="#9db5e0" stroke="'+c+'" stroke-width="2"/>'+
      '<path d="M-29 -21l9 4m-5-9 10 4m29 1 9-4m-15 0 10-5" fill="none" stroke="#ecf3ff" stroke-width="1.5"/></g>';
  }else if (!custom && icon !== 'server'){
    shape=box(32,13,42)+'<g transform="translate(-11,-47) scale(.88) skewY(13)" fill="none" stroke="'+c+'" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+
       (helpers.icons[icon] || helpers.icons.server)+'</g>';
  }else{
    shape='<g transform="translate(0,-8)">'+box(34,11,47)+'<path d="M-27 -37l21 8m-21 2l21 8m-21 2l21 8" stroke="'+line+'" stroke-width="1.6"/><circle cx="19" cy="-24" r="2.8" fill="'+c+'"/><circle cx="19" cy="-15" r="2.8" fill="'+c+'"/></g>';
  }
  return '<ellipse cy="13" rx="58" ry="17" fill="#0a111a" opacity=".55"/>'+platform+shape;
}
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
       o.label.setAttribute('x',label.x);o.label.setAttribute('y',label.y-(directed?2:9));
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
 let out='<title>'+esc(step.title)+' · 입체 요청 흐름</title><defs><pattern id="iso-grid-pattern" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0 11L22 0 44 11 22 22Z" fill="none" stroke="#92add7" stroke-opacity=".15"/></pattern></defs><rect class="iso-grid" x="-30" y="-38" width="'+(W+60)+'" height="'+(H+86)+'" fill="url(#iso-grid-pattern)"/>';
 if(shot){
   out+='<ellipse cx="'+(W/2)+'" cy="'+(H*.58)+'" rx="'+(W*.36)+'" ry="'+(H*.29)+'" fill="'+board.accent+'" opacity=".045"/>'+
   '<text x="'+(W/2)+'" y="'+(H-25)+'" text-anchor="middle" font-size="'+(compact?16:15)+'" font-weight="650" fill="'+board.accent+'">'+esc(shot[1])+'</text>';
 }
 out+=lesson.stage.edges.map(e=>{
   const st=(step.edges||{})[e.id]||'idle',active=packetEdges.has(e.id);
   return '<g data-route="'+esc(e.id)+'"><path class="route" fill="none" stroke="'+(shot&&active&&st!=='warn'&&st!=='error'?board.accent:stateColor(st))+'" stroke-opacity="'+(active?'.95':st==='idle'?'.28':'.64')+'" stroke-width="'+(active?'3':'1.6')+'" stroke-linecap="round" '+(st==='idle'||e.dashed?'stroke-dasharray="5 7"':'')+'/>'+
    (active?'<text font-size="'+(compact?17:12)+'" text-anchor="middle" fill="#dce9ff" stroke="#182437" stroke-width="4" paint-order="stroke">'+esc(e.label)+'</text>':'')+'</g>';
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
 edgesView=Array.from(svg.querySelectorAll('[data-route]'),(group,i)=>
   ({edge:lesson.stage.edges[i],group,path:group.querySelector('path'),label:group.querySelector('text')}));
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
window.MotionNotesIso={supports,create};
})();
