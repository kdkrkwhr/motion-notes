/* Fixed-view isometric renderer: shared stage data, optional hand-directed scenes. */
(function () {
"use strict";
const id="http-request-journey";
const actorIds=["browser","dns","cdn","lb","app","cache","db"];
const colors={active:"#a6c7ff",ok:"#75e4bf",warn:"#ffc781",error:"#ffa4a4",idle:"#8594aa"};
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
  if(custom ? id==='browser' : icon==='phone'){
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
let projected={}, tween=null, edgesView=[], nodesView=[], sceneCompact=null, lessonId=null, custom=false, anchors=null;
function point(x,y,a=1,scale=1){return {x,y,a,scale}}
function stateColor(s){return colors[s]||colors.idle}
function drawGeometry(){
 const byId=Object.create(null);
 for(const o of nodesView){
   const v=projected[o.id];
   o.group.setAttribute('transform','translate('+v.x+','+v.y+') scale('+v.scale+')');
   o.group.setAttribute('opacity',v.a);
   if(!custom){
     const w=88*v.scale,h=42*v.scale;
     byId[o.id]={x:v.x-w/2,y:v.y-h/2,w,h};
   }
 }
 for(const o of edgesView){
   const f=projected[o.edge.from], t=projected[o.edge.to];
   if(!custom){
     const e=o.edge, a=anchors[e.from], b=anchors[e.to];
     const curve=e.curve && {
       c1:[e.curve.c1[0]+f.x-a[0],e.curve.c1[1]+f.y-a[1]],
       c2:[e.curve.c2[0]+t.x-b[0],e.curve.c2[1]+t.y-b[1]]
     };
     o.geo=helpers.edgeGeometry(curve?{...e,curve}:e,byId);
     o.path.setAttribute('d',o.geo.d);
     o.group.setAttribute('opacity',Math.min(f.a,t.a));
     if(o.label){
       const label=helpers.placeEdgeLabel(o.geo,e.label,byId,anchors.width,anchors.height);
       o.label.setAttribute('x',label.x);o.label.setAttribute('y',label.y-9);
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
function render(lesson, step, idx, playTransition){
 const compact=mobile.matches;
 custom=usesUrlScenes(lesson);
 const W=custom?(compact?560:850):lesson.stage.width,H=custom?(compact?610:432):lesson.stage.height;
 const groupLayout=custom?(compact?compactScenes:scenes)[idx]:null;
 const old=sceneCompact===compact&&lessonId===lesson.id?projected:Object.create(null);
 projected=Object.create(null);
 const to=Object.create(null),from=Object.create(null),now=performance.now(), moving=playTransition&&!reduce.matches&&lessonId===lesson.id;
 const packetEdges=new Set((step.packets||[]).map(packet=>packet.edge));
 const traffic=new Set(lesson.stage.edges.filter(e=>packetEdges.has(e.id)).flatMap(e=>[e.from,e.to]));
 anchors=Object.assign(Object.create(null),{width:W,height:H});
 for(const n of lesson.stage.nodes){
   const state=(step.nodes||{})[n.id]||'idle', center=helpers.nodeCenter(n);
   const baseScale=Math.max(.56,Math.min(1.12,center.w/150,center.h/84));
   const focus=traffic.has(n.id)||state==='active'||state==='warn'||state==='error';
   anchors[n.id]=[center.x,center.y+12];
   const shown=custom?groupLayout[n.id]:[center.x,center.y+(focus?-13:state==='idle'?27:12)];
   const oldPt=old[n.id];
   const anchor=shown||[oldPt?.x??W/2,oldPt?.y??H/2];
   let opacity=shown?(state==='idle'?.40:1):0;
   let ratio=shown?1:.82;
   if(!custom){
     opacity=focus?1:state==='idle'?.26:.88;
     ratio=baseScale*(focus?1.08:state==='idle'?.82:1);
   }
   to[n.id]=point(...anchor,opacity,ratio);
   if(moving){
      if(!custom && !oldPt) from[n.id]=point(anchor[0],anchor[1]+24,0,ratio*.84);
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
 svg.setAttribute('viewBox',custom?'0 0 '+W+' '+H:'-30 -38 '+(W+60)+' '+(H+86));
 let out='<title>'+esc(step.title)+' · 입체 요청 흐름</title><defs><pattern id="iso-grid-pattern" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0 11L22 0 44 11 22 22Z" fill="none" stroke="#92add7" stroke-opacity=".15"/></pattern></defs><rect class="iso-grid" x="-30" y="-38" width="'+(W+60)+'" height="'+(H+86)+'" fill="url(#iso-grid-pattern)"/>';
 out+=lesson.stage.edges.map(e=>{
   const st=(step.edges||{})[e.id]||'idle',active=packetEdges.has(e.id);
   return '<g data-route="'+esc(e.id)+'"><path class="route" stroke="'+stateColor(st)+'" stroke-opacity="'+(active?'.95':st==='idle'?'.28':'.64')+'" stroke-width="'+(active?'3':'1.6')+'" stroke-linecap="round" '+(st==='idle'||e.dashed?'stroke-dasharray="5 7"':'')+'/>'+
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
