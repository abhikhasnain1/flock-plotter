const AH=()=>1/(AR[S.p.aspect]||1);
const sunVec=()=>{const a=(S.p.sunAz||0)*Math.PI/180,e=(S.p.sunEl==null?60:S.p.sunEl)*Math.PI/180;return norm([Math.cos(e)*Math.sin(a),Math.sin(e),-Math.cos(e)*Math.cos(a)])};
// ---------- camera: base view or keyframes, plus drift across the frame range
function frameRange(){const p=S.p,a=Math.round(p.startPct/100*(sim.T-1)),b=Math.round(Math.max(p.startPct,p.endPct)/100*(sim.T-1));return[a,b]}
const sstep=x=>x*x*(3-2*x);
function baseView(){return{yaw:S.cam.yaw,pitch:S.cam.pitch,dist:S.cam.dist,framing:S.p.framing,roll:S.p.roll,fov:S.p.fov}}
function keyView(t){const ks=S.keys;if(!S.p.useKeys||!ks.length)return baseView();
  if(t<=ks[0].t)return{...ks[0]};if(t>=ks[ks.length-1].t)return{...ks[ks.length-1]};
  let i=0;while(ks[i+1].t<t)i++;const a=ks[i],b=ks[i+1],u=sstep((t-a.t)/((b.t-a.t)||1)),o={};
  for(const k of['pitch','dist','framing','roll','fov'])o[k]=lerp(a[k],b[k],u);
  let dy=b.yaw-a.yaw;dy=((dy+Math.PI)%TAU+TAU)%TAU-Math.PI;o.yaw=a.yaw+dy*u;return o}
function camAt(t){
  const c=S.cam,p=S.p,g=clamp(p.camFlock|0,0,sim.cen.length-1);t=clamp(t,0,sim.T-1);
  // fractional steps: everything the camera reads is interpolated, so slow motion and scrubbing stay smooth
  const t0=Math.floor(t),fr=t-t0,t1=Math.min(t0+1,sim.T-1),L=(a,b)=>a+(b-a)*fr,A=arr=>L(arr[t0],arr[t1]);
  const v=keyView(t),[a,b]=frameRange(),u=clamp((t-a)/((b-a)||1),0,1),zd=lerp(1,p.zoomDrift,u);
  let tg=c.target,yaw=v.yaw+p.sweep*Math.PI/180*u,dist=v.dist/zd;const roll=v.roll+p.rollDrift*u,fov=v.fov;
  // zooming: the camera dollies in until it is just inside the flock, then the lens narrows (telephoto), so there is no closest point
  let lens=1;
  if(c.mode!=='fixed'){const bi=c.bird!=null&&c.bird>=0&&c.bird<sim.N?c.bird:null;let rad=A((p.frameAll!==false&&sim.radA?sim.radA:sim.rad)[g]),hx=A(sim.hd[g][0]),hz=A(sim.hd[g][1]);
    if(c.bird===-2&&sim.pred){const PP=sim.pred.PP,PV=sim.pred.PV,q0=t0*3,q1=t1*3;tg=[L(PP[q0],PP[q1]),L(PP[q0+1],PP[q1+1]),L(PP[q0+2],PP[q1+2])];rad=p.size*4;
      // falcon heading smoothed over a short window
      const w0=clamp(t0-6,0,sim.T-1)*3,w1=clamp(t0+6,0,sim.T-1)*3;hx=PP[w1]-PP[w0];hz=PP[w1+2]-PP[w0+2];const hl=Math.hypot(hx,hz)||1;hx/=hl;hz/=hl}
    else if(bi!=null){const P=sim.pos,N=sim.N,o0=(t0*N+bi)*3,o1=(t1*N+bi)*3;tg=[L(P[o0],P[o1]),L(P[o0+1],P[o1+1]),L(P[o0+2],P[o1+2])];rad=p.size*2.5;
      const w0=(clamp(t0-10,0,sim.T-1)*N+bi)*3,w1=(clamp(t0+10,0,sim.T-1)*N+bi)*3;hx=P[w1]-P[w0];hz=P[w1+2]-P[w0+2];const hl=Math.hypot(hx,hz)||1;hx/=hl;hz/=hl}
    else tg=[A(sim.cen[g][0]),A(sim.cen[g][1]),A(sim.cen[g][2])];
    if(c.mode==='fit'||c.mode==='chase'){let fr2=v.framing;if(fr2<.25){lens=fr2/.25;fr2=.25}dist=(rad/Math.tan(fov*Math.PI/360)*fr2+rad*Math.min(1,fr2))/zd}
    if(c.mode==='chase')yaw+=Math.atan2(-hx,-hz)}
  const cp=Math.cos(v.pitch),eye=[tg[0]+dist*cp*Math.sin(yaw),Math.max(1.6,tg[1]+dist*Math.sin(v.pitch)),tg[2]+dist*cp*Math.cos(yaw)];
  const fwd=norm(sub(tg,eye));let right=norm(cross(fwd,[0,1,0])),up=cross(right,fwd);
  if(roll){const r=roll*Math.PI/180,cr=Math.cos(r),sr=Math.sin(r),r2=add(mul(right,cr),mul(up,sr));up=sub(mul(up,cr),mul(right,sr));right=r2}
  return{eye,fwd,right,up,f:1/(Math.tan(fov*Math.PI/360)*lens),tg,dist,yaw,ah:AH()}}
function proj(c,q){const d=sub(q,c.eye),z=dot(d,c.fwd);if(z<.08)return null;return[.5+dot(d,c.right)/z*c.f*.5,c.ah/2-dot(d,c.up)/z*c.f*.5,z]}
