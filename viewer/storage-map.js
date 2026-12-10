/* Fixed isometric floor plan for the storage engine lesson. */
(function storageMap() {
  "use strict";

  // Each island uses two projected floor axes. Actor offsets never depend on the step.
  const islands = [
    { label:"요청", center:[90,220], narrow:[96,145], a:64, b:58, actors:[["client",0,0]] },
    { label:"페이지 인덱스", center:[322,92], narrow:[364,102], a:78, b:60, actors:[["btree",0,0]] },
    { label:"쓰기 버퍼", center:[365,352], narrow:[145,350], a:141, b:62, actors:[["wal",-62,0],["memtable",62,0]] },
    { label:"정렬 파일", center:[694,210], narrow:[440,301], a:67, b:137, actors:[["bloom",0,57],["sstable",0,-57]] },
    { label:"파일 병합", center:[935,345], narrow:[346,524], a:72, b:60, actors:[["compaction",0,0]] }
  ];
  const captions = [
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
  function create(svg, reduced) {
    let world, current, start, target, started, origin, width, height, compact;
    let lesson, step, index, routes=[], dots=[], nodes=[], plates=[];
    const observer = new ResizeObserver(()=>{
      if (world && (width!==svg.clientWidth || height!==svg.clientHeight)) render(lesson,step,index,false);
    });
    function render(les, st, i, transition) {
      width=Math.max(1,svg.clientWidth); height=Math.max(1,svg.clientHeight);
      const narrow=width<520;
      const move=transition && current && lesson===les && compact===narrow && !reduced.matches;
      lesson=les; step=st; index=i; compact=narrow;
      const activeEdges=new Set(st.packets.map(packet=>packet.edge));
      const traffic=les.stage.edges.filter(edge=>activeEdges.has(edge.id));
      const focus=new Set(traffic.flatMap(edge=>[edge.from,edge.to]));
      svg.replaceChildren();
      svg.setAttribute("viewBox",`0 0 ${width} ${height}`);
      element(svg,"title",{},st.title);
      const drawHeight=Math.max(1,height-36);
      world=element(svg,"svg",{class:"storage-world",width,height:drawHeight,overflow:"hidden"});
      const arrow=element(element(world,"defs",{}),"marker",{id:"storage-arrow",viewBox:"0 0 8 8",
        refX:7,refY:4,markerWidth:4,markerHeight:4,orient:"auto"});
      element(arrow,"path",{d:"M0 0L8 4L0 8Z",fill:"context-stroke"});
      const ground=element(world,"g",{}), blocks=element(world,"g",{}), lines=element(world,"g",{}),
        flow=element(world,"g",{id:"packets"}), names=element(world,"g",{}), signs=element(world,"g",{});
      const coords=new Map(), focusPoints=[];
      plates=islands.map(zone=>{
        const c=narrow?zone.narrow:zone.center;
        const corners=[[-zone.a,-zone.b],[zone.a,-zone.b],[zone.a,zone.b],[-zone.a,zone.b]].map(([u,v])=>floorPoint(c,u,v));
        const on=zone.actors.some(([id])=>focus.has(id));
        const face=surface(ground,corners,7,on?"#2b3e56":"#202c3e");
        face.setAttribute("stroke",on?"#708aae":"#364355");
        const [lx,ly]=floorPoint(c,-zone.a+10,zone.b+6);
        const name=label(ground,zone.label,{transform:`translate(${lx},${ly+14}) rotate(25.6)`,"text-anchor":"start",fill:on?"#a3c6f0":"#8493a9","font-weight":600});
        for (const [id,u,v] of zone.actors) coords.set(id,floorPoint(c,u,v));
        if (on) focusPoints.push(...corners);
        return name;
      });
      const goals={};
      nodes=les.stage.nodes.map(n=>({n,at:coords.get(n.id)})).sort((a,b)=>a.at[1]-b.at[1]).map(({n,at:[x,y]})=>{
        const on=focus.has(n.id), state=st.nodes[n.id]||"idle", color=on?(palette[state]||palette.active):palette.idle;
        const g=element(blocks,"g",{"data-node":n.id,transform:`translate(${x},${y})`,fill:color});
        const shape=n.id==="client"?"pawn":n.id==="sstable" || n.id==="wal"?"cylinder":"block";
        const body=element(g,"path",{}), shade=shape==="block"?element(g,"path",{fill:"#101925",opacity:.27}):null;
        let top;
        if (shape==="pawn") top=element(g,"circle",{r:11});
        else if (shape==="cylinder") top=element(g,"ellipse",{rx:26,ry:12});
        else top=element(g,"polygon",{points:"0,-21 37,-3 0,15 -37,-3"});
        body.setAttribute("fill",color); body.setAttribute("filter","brightness(.70)");
        const name=label(names,n.label,{x,y:y+40,fill:on?"#f0f5fd":"#a5b2c6","font-weight":on?730:540});
        goals[n.id]=on?54:state==="idle"?13:24;
        return {id:n.id,x,y,shape,g,body,shade,top,name,on};
      });
      const byId=new Map(nodes.map(n=>[n.id,n]));
      routes=traffic.map(edge=>{
        const color=palette[st.edges[edge.id]]||palette.active;
        const path=element(lines,"path",{"data-route":edge.id,fill:"none",stroke:color,"stroke-width":2.1,
          "vector-effect":"non-scaling-stroke","marker-end":"url(#storage-arrow)","stroke-dasharray":edge.kind==="async"?"6 5":"none"});
        const group=element(signs,"g",{"data-label":edge.id});
        const pill=element(group,"rect",{rx:4,fill:"#101925","fill-opacity":.96,stroke:color,"stroke-opacity":.55});
        const text=label(group,edge.label,{y:4,"font-size":12,stroke:"none"});
        const span=text.getComputedTextLength() || edge.label.length*12;
        pill.setAttribute("x",-span/2-6);pill.setAttribute("y",-10);
        pill.setAttribute("width",span+12);pill.setAttribute("height",20);
        return {id:edge.id,source:byId.get(edge.from),dest:byId.get(edge.to),path,group};
      });
      dots=st.packets.flatMap(p=>{
        const route=routes.find(r=>r.id===p.edge);
        return Array.from({length:p.count||1},(_,j)=>({p,j,route,el:element(flow,"circle",{r:4.7,fill:palette[p.color]||palette.active,stroke:"#102034","stroke-width":1.4})}));
      });
      element(svg,"rect",{x:0,y:drawHeight,width,height:36,fill:"#111925","fill-opacity":.94});
      const footer=label(svg,captions[i]||st.shortTitle,{class:"iso-caption",x:width/2,y:height-13,fill:"#b1d8ee","font-size":width<430?12:15,stroke:"none"});
      if (footer.getComputedTextLength()>width-16) {
        footer.setAttribute("textLength",width-16);footer.setAttribute("lengthAdjust","spacingAndGlyphs");
      }
      const xs=focusPoints.map(p=>p[0]),ys=focusPoints.map(p=>p[1]);
      const left=Math.min(...xs)-16,right=Math.max(...xs)+16;
      const ceiling=Math.min(...ys)-75,bottom=Math.max(...ys)+34;
      const scale=Math.max((right-left)/width,(bottom-ceiling)/drawHeight,.68);
      target={cx:(left+right)/2,cy:(ceiling+bottom)/2,scale,...goals};
      start=move?{...current}:target;
      current={...start}; origin=performance.now();started=move?origin:null;
      paint();packets(origin); observer.observe(svg);
    }
    function paint() {
      const k=current.scale,w=width*k,h=(height-36)*k;
      world.setAttribute("viewBox",`${current.cx-w/2} ${current.cy-h/2} ${w} ${h}`);
      for (const p of plates) p.setAttribute("font-size",Math.min(20,12*k));
      for (const n of nodes) {
        const z=current[n.id];
        n.g.setAttribute("opacity",.48+.52*z/54);
        if (n.shape==="pawn") {
          n.body.setAttribute("d",`M-21 0Q-17 ${-z*.55} -8 ${-z+12}H8Q17 ${-z*.55} 21 0A21 10 0 0 1 -21 0Z`);
          n.top.setAttribute("cy",-z+5);
        } else if (n.shape==="cylinder") {
          n.body.setAttribute("d",`M-26 ${-z}v${z}a26 12 0 0 0 52 0v${-z}Z`);
          n.top.setAttribute("cy",-z);
        } else {
          n.body.setAttribute("d",`M-37 ${-3-z}l37 18 37 -18v${z}l-37 18 -37 -18Z`);
          n.shade.setAttribute("d",`M0 ${15-z}l37 -18v${z}l-37 18Z`);
          n.top.setAttribute("transform",`translate(0,${-z})`);
        }
        n.name.setAttribute("font-size",(n.on?(compact?12:14):10)*k);
      }
      for (const r of routes) {
        const a=r.source,b=r.dest;
        r.ay=a.y-current[a.id];r.by=b.y-current[b.id];
        r.mx=(a.x+b.x)/2;r.my=Math.min(r.ay,r.by)-32-Math.abs(b.x-a.x)*.18;
        r.path.setAttribute("d",`M${a.x} ${r.ay} Q${r.mx} ${r.my} ${b.x} ${r.by}`);
        r.group.setAttribute("transform",`translate(${r.mx},${(r.ay+2*r.my+r.by)/4-14*k}) scale(${k})`);
      }
    }
    function packets(t) {
      for (const {p,j,route:r,el} of dots) {
        const dur=p.duration||1400;
        const phase=reduced.matches ? .5 : ((t-origin+j*(p.stagger||250))%dur)/dur;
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
        for (const key of Object.keys(target)) current[key]=start[key]+(target[key]-start[key])*mix;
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
  window.MotionNotesStorageMap={create};
})();
