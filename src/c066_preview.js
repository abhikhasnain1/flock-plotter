// ---------- single-bird preview (species cards and the model viewer): same mesh, shading and tracing as the plotted frames
// ps: flight state {ph,gl,fd,fn,pe,fl,pt}; o: {yaw,elev,bank,pitch,px,detail,fill,hatch,plumage}
function birdPreview(spKey,ps,o){
  o=o||{};const sp=SPECIES[spKey]||SPECIES.starling,W=1,det=o.detail||4,px=o.px||240;
  const yaw=o.yaw==null?.6:o.yaw,el=o.elev==null?.35:o.elev,D=7;
  const eye=[Math.sin(yaw)*Math.cos(el)*D,Math.sin(el)*D,Math.cos(yaw)*Math.cos(el)*D],fwd=norm(mul(eye,-1)),right=norm(cross(fwd,[0,1,0])),up=cross(right,fwd);
  const c={eye,fwd,right,up,f:(o.zoom||2.2)*D,ah:1};
  const F=orient([0,(ps.pe>.5?-.08:0),0],[0,0,1],o.bank||0,(o.pitch||0)+(ps.pe||0)*.5+(ps.fl||0)*.55+(ps.pt||0)),P2=l=>{const q=proj(c,toWorld(F,l));return q&&[q[0],q[1]]};
  const keepL=LIGHT;LIGHT=norm([.35,.85,.4]);const lines=[];
  try{
    if(det<=2){for(const g of strokeGlyph(sp,W,ps,det)){const pl=g.map(P2);if(!pl.some(q=>!q))lines.push(pl)}return lines}
    const wantDet=!!o.plumage,m=birdMesh(sp,W,{...ps,detail:wantDet}),WV=m.V.map(l=>toWorld(F,l)),PV=WV.map(q=>proj(c,q));if(PV.some(q=>!q))return lines;
    const SH=m.T.map(([a,b,cc])=>{let n=cross(sub(WV[b],WV[a]),sub(WV[cc],WV[a]));const l=len(n);if(l<1e-12)return 1;n=mul(n,1/l);if(dot(n,sub(eye,WV[a]))<0)n=mul(n,-1);return .15+.85*Math.max(0,dot(n,LIGHT))});
    const r=rasterTrace(PV,m.T,SH,px,{maxPx:px*px,thr:.06*W,inner:det>=4,fill:det>=5?(o.fill||'hatch'):null,hatchN:o.hatch||.014,ang:.6,shade:true,seed:3});
    for(const s of r.sil)lines.push(s.pts);for(const s of r.inner)lines.push(s.pts);for(const h of r.fill)lines.push(h);
    for(const lg of m.legs){const pl=lg.map(P2);if(!pl.some(q=>!q))lines.push(pl)}
    if(wantDet){const tol=.05*W;for(const dl of m.detail){const pts=[];for(let k=0;k<dl.length;k++){const a=dl[k],b=dl[Math.min(dl.length-1,k+1)];for(let j=0;j<(k<dl.length-1?4:1);j++)pts.push(lerp3(a,b,j/4))}
      let run=[];for(const q3 of pts){const q=proj(c,toWorld(F,q3));if(q&&r.vis(q[0],q[1],q[2],tol))run.push([q[0],q[1]]);else{if(run.length>1)lines.push(run);run=[]}}if(run.length>1)lines.push(run)}}
  }finally{LIGHT=keepL}
  return lines}
// the flight states the viewer cycles through; each is a function of time (seconds) and the species' own wingbeat rate
const PREVIEW_STATES={
  flap:{l:'Flapping',f:(t,sp)=>({ps:{ph:t*sp.flapMul*10,gl:0,fd:0,fn:0,pe:0,fl:0,pt:0}})},
  glide:{l:'Gliding',f:(t)=>({ps:{ph:0,gl:1,fd:0,fn:0,pe:0,fl:0,pt:0},bank:Math.sin(t*.8)*.12})},
  bank:{l:'Banking turn',f:(t,sp)=>({ps:{ph:t*sp.flapMul*10,gl:.5+.5*Math.sin(t*1.3),fd:0,fn:.4,pe:0,fl:0,pt:0},bank:.85*Math.sin(t*.9)})},
  dive:{l:'Diving',f:(t)=>({ps:{ph:0,gl:1,fd:1,fn:0,pe:0,fl:0,pt:0},pitch:-.55})},
  land:{l:'Landing flare',f:(t,sp)=>{const u=(t*.45)%1;return{ps:{ph:t*sp.flapMul*10*(.6+u*.6),gl:0,fd:0,fn:u,pe:0,fl:u,pt:0}}}},
  perch:{l:'Perched',f:(t)=>{const u=t%4.5;return{ps:{ph:0,gl:0,fd:0,fn:0,pe:1,fl:0,pt:u>3.2&&u<3.9?-.9*Math.sin(Math.PI*(u-3.2)/.7):0}}}}};
