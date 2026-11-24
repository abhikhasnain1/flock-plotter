// ---------- scenery: ground, layered hills, trees, houses, ground marks — traced with hidden lines from one depth buffer
let sceneCache={key:'',tris:[],det:[]};
function sceneTris(){
  const p=S.p,roofs=(sim&&sim.roosts||[]).filter(r=>r.type==='roof'&&p.roostDraw);
  const key=JSON.stringify([p.seed,p.hills,p.trees,p.houses,p.groundMarks,p.horizon,roofs.map(r=>[r.c,r.len,r.width]),(S.flocks||[]).map(f=>f.ground.length+':'+(f.ground[0]||[]).join())]);
  if(sceneCache.key===key)return sceneCache;
  const tris=[],det=[],r=mulberry(p.seed*31+5),tri=(a,b,c,lab)=>tris.push([a,b,c,lab]),quad=(a,b,c,d,lab)=>{tri(a,b,c,lab);tri(a,c,d,lab)};
  // hills in two layered bands, so nearer ridges overlap the far ones
  if(p.hills>0)for(const[R1,R2,hk,ns]of[[480,760,.55,3],[820,1300,1,5]]){const A=110,rows=[0,.2,.4,.6,.8,1],ph=[r()*9,r()*9,r()*9,r()*9];
    const H=(a,u)=>p.hills*hk*(.45+.3*Math.sin(a*ns+ph[0])+.15*Math.sin(a*ns*2.3+ph[1])+.1*Math.sin(a*ns*4.7+ph[2]))*Math.pow(Math.sin(Math.PI*u),1.1)*(.8+.2*Math.sin(u*9+a*5+ph[3]));
    const P=(a,u)=>{const rr=lerp(R1,R2,u)+40*Math.sin(a*5+ph[1]);return[Math.cos(a)*rr,Math.max(0,H(a,u)),Math.sin(a)*rr]};
    for(let i=0;i<A;i++)for(let j=0;j<rows.length-1;j++){const a0=i/A*TAU,a1=(i+1)/A*TAU;quad(P(a0,rows[j]),P(a1,rows[j]),P(a1,rows[j+1]),P(a0,rows[j+1]),2)}}
  const box=(x,y0,z,hw,hd,y1,lab)=>{quad([x-hw,y0,z-hd],[x+hw,y0,z-hd],[x+hw,y1,z-hd],[x-hw,y1,z-hd],lab);quad([x-hw,y0,z+hd],[x-hw,y0,z-hd],[x-hw,y1,z-hd],[x-hw,y1,z+hd],lab);
    quad([x+hw,y0,z-hd],[x+hw,y0,z+hd],[x+hw,y1,z+hd],[x+hw,y1,z-hd],lab);quad([x+hw,y0,z+hd],[x-hw,y0,z+hd],[x-hw,y1,z+hd],[x+hw,y1,z+hd],lab);quad([x-hw,y1,z-hd],[x+hw,y1,z-hd],[x+hw,y1,z+hd],[x-hw,y1,z+hd],lab)};
  const cone=(x,y0,z,br,y1,n,lab)=>{for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU;tri([x+Math.cos(a0)*br,y0,z+Math.sin(a0)*br],[x+Math.cos(a1)*br,y0,z+Math.sin(a1)*br],[x,y1,z],lab);
    tri([x+Math.cos(a0)*br,y0,z+Math.sin(a0)*br],[x,y0+(y1-y0)*.12,z],[x+Math.cos(a1)*br,y0,z+Math.sin(a1)*br],lab)}};
  const blob=(cx,cy,cz,cr)=>{const la=6,lo=10,jit=[];for(let i=0;i<=la;i++){jit.push([]);for(let j=0;j<lo;j++)jit[i].push(1+(r()-.5)*.4)}
    const V=(i,j)=>{const th=i/la*Math.PI,phh=j/lo*TAU,rr=cr*jit[i][j%lo];return[cx+Math.sin(th)*Math.cos(phh)*rr,cy+Math.cos(th)*rr*.8,cz+Math.sin(th)*Math.sin(phh)*rr]};
    for(let i=0;i<la;i++)for(let j=0;j<lo;j++)quad(V(i,j),V(i,j+1),V(i+1,j+1),V(i+1,j),3)};
  const near=(x,z,d)=>(S.flocks||[]).some(f=>f.ground.some(g=>Math.hypot(g[0]-x,g[1]-z)<d));
  for(let k=0;k<(p.trees|0);k++){const an=r()*TAU,rr=lerp(150,560,Math.sqrt(r())),x=Math.cos(an)*rr,z=Math.sin(an)*rr,h=lerp(14,36,r()),tw=h*.03;if(near(x,z,55))continue;
    if(r()<.45){box(x,0,z,tw,tw,h*.22,3);const tiers=3;for(let t=0;t<tiers;t++){const y0=h*(.16+t*.24),br=h*(.32-t*.07);cone(x,y0,z,br,y0+h*(.42-t*.04),11,3)}}
    else{box(x,0,z,tw*1.3,tw*1.3,h*.5,3);const n=3+Math.floor(r()*2);for(let b=0;b<n;b++){const a=r()*TAU,o=b?h*.17:0;blob(x+Math.cos(a)*o,h*(.62+(b?r()*.15:.05)),z+Math.sin(a)*o,h*(b?.24:.3))}}}
  // houses: walls, gable roof with overhang, chimney, plus windows, a door and roof-tile courses as surface detail
  const house=(cx,cz,ang,w,d,wall,rh,ry,chim)=>{const ca=Math.cos(ang),sa=Math.sin(ang),Pt=(u,y,v)=>[cx+ca*u-sa*v,y,cz+sa*u+ca*v],hw=w/2,hd=d/2,top=ry!=null?ry:wall+rh;wall=top-rh;
    quad(Pt(-hw,0,-hd),Pt(hw,0,-hd),Pt(hw,wall,-hd),Pt(-hw,wall,-hd),4);quad(Pt(hw,0,hd),Pt(-hw,0,hd),Pt(-hw,wall,hd),Pt(hw,wall,hd),4);
    quad(Pt(hw,0,-hd),Pt(hw,0,hd),Pt(hw,wall,hd),Pt(hw,wall,-hd),4);quad(Pt(-hw,0,hd),Pt(-hw,0,-hd),Pt(-hw,wall,-hd),Pt(-hw,wall,hd),4);
    tri(Pt(-hw,wall,-hd),Pt(hw,wall,-hd),Pt(0,top,-hd),4);tri(Pt(hw,wall,hd),Pt(-hw,wall,hd),Pt(0,top,hd),4);
    const e=w*.07,s=rh/hw;quad(Pt(-hw-e,wall-e*s,-hd-e),Pt(0,top,-hd-e),Pt(0,top,hd+e),Pt(-hw-e,wall-e*s,hd+e),4);quad(Pt(hw+e,wall-e*s,hd+e),Pt(0,top,hd+e),Pt(0,top,-hd-e),Pt(hw+e,wall-e*s,-hd-e),4);
    if(chim){const cu=hw*.45,cv=hd*(r()-.5)*1.2,cs=w*.07,y0=wall+rh*(1-cu/hw)-1,y1=top+rh*.35,C=(u,y,v)=>Pt(cu+u,y,cv+v);
      quad(C(-cs,y0,-cs),C(cs,y0,-cs),C(cs,y1,-cs),C(-cs,y1,-cs),4);quad(C(cs,y0,cs),C(-cs,y0,cs),C(-cs,y1,cs),C(cs,y1,cs),4);quad(C(cs,y0,-cs),C(cs,y0,cs),C(cs,y1,cs),C(cs,y1,-cs),4);quad(C(-cs,y0,cs),C(-cs,y0,-cs),C(-cs,y1,-cs),C(-cs,y1,cs),4);quad(C(-cs,y1,-cs),C(cs,y1,-cs),C(cs,y1,cs),C(-cs,y1,cs),4)}
    const o=.06;
    for(const sd of[-1,1]){const nW=Math.max(1,Math.floor(d/9));for(let k=0;k<nW;k++){const v=-hd+(k+.5)/nW*d,u=sd*(hw+o),ww=Math.min(2.4,d/nW*.3),wh=wall*.28,y=wall*.42;
        det.push([Pt(u,y,v-ww),Pt(u,y,v+ww),Pt(u,y+wh,v+ww),Pt(u,y+wh,v-ww),Pt(u,y,v-ww)],[Pt(u,y,v),Pt(u,y+wh,v)])}
      for(let k=1;k<5;k++){const f=k/5,u=sd*(hw+e)*(1-f),y=lerp(wall-e*s,top,f)+o;det.push([Pt(u,y,-hd-e),Pt(u,y,hd+e)])}}
    det.push([Pt(-1.3,0,-hd-o),Pt(-1.3,wall*.55,-hd-o),Pt(1.3,wall*.55,-hd-o),Pt(1.3,0,-hd-o)])};
  for(let k=0;k<(p.houses|0);k++){const an=r()*TAU,rr=lerp(130,430,r()),w=lerp(12,24,r());if(near(Math.cos(an)*rr,Math.sin(an)*rr,60)){r();r();r();r();r();continue}house(Math.cos(an)*rr,Math.sin(an)*rr,r()*Math.PI,w,w*lerp(1.2,2.1,r()),w*lerp(.45,.65,r()),w*lerp(.32,.48,r()),null,r()<.7)}
  for(const rf of roofs){const ang=Math.atan2(rf.fh[2],rf.fh[0]),rh=rf.width*.45;house(rf.c[0],rf.c[2],ang,rf.width,rf.len+6,Math.max(3,rf.ry-rh),rh,rf.ry,false)}
  // ground marks: ploughed furrows or tufts of grass
  if(p.horizon&&p.groundMarks==='furrows'){const ang=r()*Math.PI,ca=Math.cos(ang),sa=Math.sin(ang),H=260;for(let v=-H;v<=H;v+=8){const l=[[ca*-H-sa*v,.05,sa*-H+ca*v],[ca*H-sa*v,.05,sa*H+ca*v]];l.far=170;det.push(l)}}
  if(p.horizon&&p.groundMarks==='grass')for(let k=0;k<700;k++){const an=r()*TAU,rr=lerp(10,320,Math.sqrt(r())),x=Math.cos(an)*rr,z=Math.sin(an)*rr,h=lerp(1,2.6,r());
    for(let j=-1;j<=1;j++){const lean=j*.5+(r()-.5)*.3,l=[[x+j*.2,0,z],[x+j*.2+Math.cos(an)*lean,h*(1-Math.abs(j)*.25),z+Math.sin(an)*lean]];l.far=110;det.push(l)}}
  sceneCache={key,tris,det};return sceneCache}
function sceneData(c,res,maxPx){
  const p=S.p,{tris:t0,det}=sceneTris(),tris=t0.slice();
  if(p.horizon){const ex=c.eye[0],ez=c.eye[2],R=[1,6,25,100,400,1600,6400],A=36;
    for(let i=0;i<A;i++)for(let j=0;j<R.length-1;j++){const a0=i/A*TAU,a1=(i+1)/A*TAU,P=(a,r)=>[ex+Math.cos(a)*r,0,ez+Math.sin(a)*r];
      tris.push([P(a0,R[j]),P(a1,R[j]),P(a1,R[j+1]),1],[P(a0,R[j]),P(a1,R[j+1]),P(a0,R[j+1]),1])}}
  if(!tris.length)return{lines:[],zAt:()=>Infinity,empty:!p.sun,noTris:true};
  const ah=c.ah,near=1,toC=q=>{const d=sub(q,c.eye);return[dot(d,c.right),dot(d,c.up),dot(d,c.fwd)]};
  let sc=res*p.sqmm;const x0=-.02,y0=-.02;let w=Math.ceil(1.04*sc),h=Math.ceil((ah+.04)*sc);
  if(w*h>maxPx){sc*=Math.sqrt(maxPx/(w*h));w=Math.ceil(1.04*sc);h=Math.ceil((ah+.04)*sc)}
  const Z=new Float32Array(w*h).fill(Infinity),SB=new Float32Array(w*h),LB=new Uint8Array(w*h);
  const pr=q=>[((.5+q[0]/q[2]*c.f*.5)-x0)*sc,((ah/2-q[1]/q[2]*c.f*.5)-y0)*sc,q[2]];
  const rast=(A,B,C,sh,lab)=>{const ax=A[0],ay=A[1],bx=B[0],by=B[1],cx=C[0],cy=C[1],ar=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(ar)<1e-9)return;
    const mnx=Math.max(0,Math.floor(Math.min(ax,bx,cx))),mxx=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),mny=Math.max(0,Math.floor(Math.min(ay,by,cy))),mxy=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
    for(let y=mny;y<=mxy;y++){const py=y+.5;for(let x=mnx;x<=mxx;x++){const px=x+.5,w0=((bx-px)*(cy-py)-(by-py)*(cx-px))/ar,w1=((cx-px)*(ay-py)-(cy-py)*(ax-px))/ar,w2=1-w0-w1;
      if(w0<-1e-6||w1<-1e-6||w2<-1e-6)continue;const z=1/(w0/A[2]+w1/B[2]+w2/C[2]),i=y*w+x;if(z<Z[i]){Z[i]=z;SB[i]=sh;LB[i]=lab}}}};
  for(const[a,b,cc,lab]of tris){let n=cross(sub(b,a),sub(cc,a));const nl=len(n);if(nl<1e-9)continue;n=mul(n,1/nl);if(dot(n,sub(c.eye,a))<0)n=mul(n,-1);const sh=.15+.85*Math.max(0,dot(n,LIGHT));
    const poly=[toC(a),toC(b),toC(cc)],out=[];for(let i=0;i<3;i++){const P=poly[i],Q=poly[(i+1)%3],pi=P[2]>=near,qi=Q[2]>=near;if(pi)out.push(P);if(pi!==qi){const t=(near-P[2])/(Q[2]-P[2]);out.push([P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t,near])}}
    if(out.length<3)continue;const pp=out.map(pr);for(let i=1;i<pp.length-1;i++)rast(pp[0],pp[i],pp[i+1],sh,lab)}
  const W1=w+1,sg=[],edge=(i,j)=>{const ci=LB[i]>0,cj=LB[j]>0;if(ci!==cj)return true;if(!ci)return false;if(LB[i]===1&&LB[j]===1)return false;
    if(Math.abs(Z[i]-Z[j])>.08*Math.min(Z[i],Z[j]))return true;return LB[i]===4&&LB[j]===4&&Math.abs(SB[i]-SB[j])>.1};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(x+1<w&&edge(i,i+1))sg.push(y*W1+x+1,(y+1)*W1+x+1);if(y+1<h&&edge(i,i+w))sg.push((y+1)*W1+x,(y+1)*W1+x+1)}
  const lines=chainSegs(sg,W1,(cx,cy)=>[x0+cx/sc,y0+cy/sc],2,.35).filter(c=>c.pts.length>1).map(c=>c.pts);
  const zAt=(xn,yn)=>{const xi=Math.floor((xn-x0)*sc),yi=Math.floor((yn-y0)*sc);if(xi<0||yi<0||xi>=w||yi>=h)return Infinity;return Z[yi*w+xi]};
  // surface detail (windows, tiles, furrows, grass) only where it is not hidden
  const visRun=(pts3,far)=>{let run=[];const out=[];for(const q3 of pts3){const q=toC(q3);if(q[2]<near||q[2]>far){if(run.length>1)out.push(run);run=[];continue}const P=pr(q),xi=Math.floor(P[0]),yi=Math.floor(P[1]);
    const ok=xi>=0&&yi>=0&&xi<w&&yi<h&&Z[yi*w+xi]*(1.012)+.15>=q[2];const n=[x0+P[0]/sc,y0+P[1]/sc];if(ok)run.push(n);else{if(run.length>1)out.push(run);run=[]}}if(run.length>1)out.push(run);return out};
  for(const d of det){const pts=[];for(let k=0;k<d.length-1;k++){const a=d[k],b=d[k+1],L=len(sub(b,a)),n=Math.max(1,Math.ceil(L/1.5));for(let j=0;j<n;j++)pts.push(lerp3(a,b,j/n))}pts.push(d[d.length-1]);for(const r of visRun(pts,d.far||1e9))lines.push(r)}
  return{lines,zAt}}

