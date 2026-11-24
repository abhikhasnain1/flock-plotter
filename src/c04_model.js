// ---------- bird model: wing kinematics, 3D mesh, silhouette tracing
function crv(pts,n){
  const out=[];const P=[pts[0],...pts,pts[pts.length-1]];
  for(let s=1;s<P.length-2;s++)for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;const a=P[s-1],b=P[s],c=P[s+1],d=P[s+2];
    out.push([0,1,2].map(i=>.5*(2*b[i]+(-a[i]+c[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t2+(-a[i]+3*b[i]-3*c[i]+d[i])*t3)))}
  out.push(pts[pts.length-1]);return out}
// stroke position: +1 wings up, -1 down. Downstroke is the faster part; on the upstroke the hand folds.
function strokeAt(th,d){let x=th/TAU;x-=Math.floor(x);if(x<d)return[Math.cos(Math.PI*x/d),0];const u=(x-d)/(1-d);return[-Math.cos(Math.PI*u),Math.sin(Math.PI*u)]}
function wingPose(sp,W,ps){
  const st=strokeAt(ps.ph,sp.down),sl=strokeAt(ps.ph-.55,sp.down),amp=sp.amp*S.p.ampMul,pe=ps.pe||0,fl=ps.fl||0;
  let a1=sp.dih+amp*.8*st[0],a2=sp.dih+sp.handDih+amp*1.15*sl[0],fo=st[1]*sp.fold;
  a1=lerp(a1,sp.glideDih,ps.gl);a2=lerp(a2,sp.glideDih+sp.handDih*.8+sp.glideHand,ps.gl);fo=lerp(fo,ps.fd*.75,ps.gl);
  a1=lerp(a1,.55+.3*st[0],fl);a2=lerp(a2,.35+.4*sl[0],fl);fo=lerp(fo,0,fl); // landing flare: deep beats, wings high and forward
  let w1=sp.sw1+.25*fo-.35*fl,w2=sp.sw2+.8*fo-.3*fl;
  const hs=W/2;let armL=hs*sp.arm*(1-.12*fo),handL=hs*sp.hand*(1-.5*fo);
  a1=lerp(a1,-.45,pe);a2=lerp(a2,-.12,pe);w1=lerp(w1,1.3,pe);w2=lerp(w2,1.52,pe);armL=lerp(armL,hs*sp.arm*.55,pe);handL=lerp(handL,hs*sp.hand*.62,pe); // perched: folded along the body
  const ch=(1-.25*fo)*(1-.6*pe),cd=norm([0,pe*.9,1-pe*.9]);
  const dir=(s,a,w)=>[s*Math.cos(a)*Math.cos(w),Math.sin(a),-Math.cos(a)*Math.sin(w)];
  const wing=s=>{const S0=[s*sp.bw*W*.8,sp.wy*W,sp.sz*W],d1=dir(s,a1,w1),Wr=add(S0,mul(d1,armL)),d2=dir(s,a2,w2),Tp=add(Wr,mul(d2,handL));
    const lead=[],trail=[];
    for(const[seg,u,l,tr]of sp.st){const b=seg?add(Wr,mul(d2,handL*u)):add(S0,mul(d1,armL*u)),c=(seg?ch:Math.max(ch,.5))*W;lead.push(add(b,mul(cd,l*c)));trail.push(add(b,mul(cd,tr*c)))}
    return{S0,Wr,Tp,d2,cd,lead:crv(lead,3),trail:crv(trail,3)}};
  return{L:wing(-1),R:wing(1),C:[0,sp.wy*W,sp.sz*W]}}
function strokeGlyph(sp,W,ps,det){const w=wingPose(sp,W,ps),L=w.L,R=w.R;
  const tip=x=>sp.prim?add(x.Wr,mul(x.d2,W*.5*sp.hand*1.15)):x.Tp;
  return det<=1?[[tip(L),w.C,tip(R)]]:[[tip(L),L.Wr,w.C,R.Wr,tip(R)]]}
function birdMesh(sp,W,ps){
  const V=[],T=[],pv=q=>(V.push(q),V.length-1),pe=ps.pe||0,fl=ps.fl||0;
  // body: lofted elliptical sections, tail end to beak
  const RG=8,rows=sp.body.map(([z,hw,hh,yc])=>{const r=[];for(let k=0;k<RG;k++){const a=k/RG*TAU;r.push(pv([Math.cos(a)*hw*W,(yc+Math.sin(a)*hh)*W,z*W]))}return r});
  for(let i=0;i<rows.length-1;i++)for(let k=0;k<RG;k++){const a=rows[i][k],b=rows[i][(k+1)%RG],c=rows[i+1][k],d=rows[i+1][(k+1)%RG];T.push([a,b,c],[b,d,c])}
  {const b0=sp.body[0],c0=pv([0,b0[3]*W,b0[0]*W]);for(let k=0;k<RG;k++)T.push([c0,rows[0][(k+1)%RG],rows[0][k]])}
  // wings, with separated primaries ("fingers") where the species has them
  const wp=wingPose(sp,W,ps);
  for(const w of[wp.L,wp.R]){const n=w.lead.length,li=w.lead.map(pv),ti=w.trail.map(pv);
    for(let i=0;i<n-1;i++)T.push([li[i],ti[i],li[i+1]],[ti[i],ti[i+1],li[i+1]]);
    if(sp.prim&&pe<.7){const pr=sp.prim,Le=w.lead[n-1],Te=w.trail[n-1],cv=sub(Le,Te),cl=len(cv)||1e-6,back=mul(cv,-1/cl);
      for(let k=0;k<pr.n;k++){const f=(k+.5)/pr.n,base=add(Te,mul(cv,1-f)),hw=cl/pr.n*.48,ang=pr.spread*(f-.15)*(1-pe),dk=norm(add(mul(w.d2,Math.cos(ang)),mul(back,Math.sin(ang)))),fln=pr.len*W*(1-.4*Math.abs(f-.3))*(1-.5*pe);
        const pw=mul(cv,hw/cl),m=add(base,mul(dk,fln*.6)),tip=add(add(base,mul(dk,fln)),[0,-.012*W*(1-ps.gl),0]);
        const b1=pv(add(base,pw)),b2=pv(sub(base,pw)),m1=pv(add(m,mul(pw,.7))),m2=pv(sub(m,mul(pw,.7))),tt=pv(tip);T.push([b1,b2,m1],[b2,m2,m1],[m1,m2,tt])}}}
  // tail: a fan of feathers that spreads when braking or turning, droops when flaring
  {const b1=sp.body[1],zr=sp.tail[0][1]*W,yr=b1[3]*W-.004*W,fn=1+(ps.fn||0)*sp.fanAmt+fl*.6,tilt=.06+fl*.35+pe*.15,c0=pv([0,yr,zr]);
    const half=sp.tail.map(([x,z])=>[x*W*fn,yr+(z*W-zr)*Math.tan(tilt),z*W]),R=half.map(pv),L=half.map(q=>pv([-q[0],q[1],q[2]]));
    for(let k=0;k<half.length-1;k++){T.push([c0,R[k],R[k+1]],[c0,L[k+1],L[k]])}}
  // legs: tucked in flight, down when flaring or perched
  const legs=[],le=Math.max(pe,fl*.8);
  if(le>.15){const yb=(sp.body[3][3]-sp.body[3][2]*.7)*W;for(const s of[-1,1]){const hip=[s*.014*W,yb,-.01*W],knee=add(hip,[0,-.045*W*le,.025*W*le]),foot=add(hip,[0,-.1*W*le,.005*W]);legs.push([hip,knee,foot],[add(foot,[0,0,-.015*W]),add(foot,[0,0,.025*W])])}}
  // plumage lines on close-ups: covert line, primary and secondary feather edges, tail feathers, eyes
  const detail=[];
  if(ps.detail){for(const w of[wp.L,wp.R]){const n=w.lead.length,ns=sp.st.filter(s=>!s[0]).length,wi=(ns-1)*3;
      detail.push(w.lead.slice(0,Math.max(2,Math.round(n*.75))).map((q,j)=>lerp3(q,w.trail[j],.36)));
      for(let j=1;j<wi;j++)detail.push([w.trail[j],lerp3(w.trail[j],w.lead[j],.22)]);
      if(sp.np&&pe<.5)for(let k=1;k<sp.np;k++){const u=wi+(n-1-wi)*k/sp.np,j=Math.floor(u),j2=Math.min(n-1,j+1),f=u-j,tq=lerp3(w.trail[j],w.trail[j2],f),lq=lerp3(w.lead[j],w.lead[j2],f),j3=Math.min(n-1,j+2);
        detail.push([tq,lerp3(lerp3(tq,lq,.55),w.lead[j3],.25)])}}
    {const b1=sp.body[1],zr=sp.tail[0][1]*W,yr=b1[3]*W-.004*W,fn=1+(ps.fn||0)*sp.fanAmt+fl*.6,tilt=.06+fl*.35+pe*.15,half=sp.tail.map(([x,z])=>[x*W*fn,yr+(z*W-zr)*Math.tan(tilt),z*W]);
      const tip=half[half.length-2]||half[0];for(let k=1;k<=3;k++){const f=k/4,q=lerp3([0,yr,zr],lerp3([0,tip[1],tip[2]],tip,f),1);detail.push([lerp3([0,yr,zr],q,.35),q],[lerp3([0,yr,zr],[-q[0],q[1],q[2]],.35),[-q[0],q[1],q[2]]])}}
    for(const s of[-1,1]){const e=sp.eye,r=.0075*W,c=[s*e[0]*W,e[1]*W,e[2]*W],ring=[];for(let k=0;k<=10;k++){const a=k/10*TAU;ring.push([c[0],c[1]+Math.cos(a)*r,c[2]+Math.sin(a)*r])}detail.push(ring)}}
  return{V,T,legs,detail}}
const lerp3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// Pen lines from a small depth buffer: outer silhouette, inner edges where depth jumps,
// and a fill (hatching or stippling) that gets denser where the surface faces away from the light.
function chainSegs(sg,W1,toN,smoothPasses,eps){const ns=sg.length/2;if(!ns)return[];const adj=new Map();
  for(let s=0;s<ns;s++)for(const c of[sg[2*s],sg[2*s+1]]){let l=adj.get(c);if(!l)adj.set(c,l=[]);l.push(s)}
  const used=new Uint8Array(ns),out=[];
  const step=c=>{const l=adj.get(c);for(const s of l)if(!used[s]){used[s]=1;return sg[2*s]===c?sg[2*s+1]:sg[2*s]}return -1};
  for(let s=0;s<ns;s++){if(used[s])continue;used[s]=1;const ch=[sg[2*s],sg[2*s+1]];
    for(let c=step(ch[1]);c>=0;c=step(c)){ch.push(c);if(c===ch[0])break}
    if(ch[ch.length-1]!==ch[0])for(let c=step(ch[0]);c>=0;c=step(c))ch.unshift(c);
    out.push(ch)}
  return out.map(ch=>{const closed=ch[0]===ch[ch.length-1]&&ch.length>3;let pts=ch.map(c=>[c%W1,Math.floor(c/W1)]);if(closed)pts.pop();
    for(let pass=0;pass<smoothPasses;pass++){const n=pts.length,q=pts.map(a=>a.slice());for(let i=0;i<n;i++){if(!closed&&(i===0||i===n-1))continue;const a=pts[(i-1+n)%n],b=pts[(i+1)%n];q[i]=[(a[0]+2*pts[i][0]+b[0])/4,(a[1]+2*pts[i][1]+b[1])/4]}pts=q}
    pts=simplify(pts,eps,closed);if(closed)pts.push(pts[0]);return{pts:pts.map(q=>toN(q[0],q[1])),closed}})}
function rasterTrace(PV,T,SH,sc,o){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of PV){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]}
  const pad=2;let w=Math.ceil((x1-x0)*sc)+pad*2+1,h=Math.ceil((y1-y0)*sc)+pad*2+1;
  if(w*h>o.maxPx){sc*=Math.sqrt(o.maxPx/(w*h));w=Math.ceil((x1-x0)*sc)+pad*2+1;h=Math.ceil((y1-y0)*sc)+pad*2+1}
  const Z=new Float32Array(w*h).fill(Infinity),SB=new Float32Array(w*h);
  const X=PV.map(q=>(q[0]-x0)*sc+pad),Y=PV.map(q=>(q[1]-y0)*sc+pad);
  for(let t=0;t<T.length;t++){const[a,b,c]=T[t],ax=X[a],ay=Y[a],bx=X[b],by=Y[b],cx=X[c],cy=Y[c];
    const ar=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    // thin slivers (wings seen edge-on) are drawn as 1-px lines too, so they stay connected instead of breaking into dots
    {const e1=Math.hypot(bx-ax,by-ay),e2=Math.hypot(cx-bx,cy-by),e3=Math.hypot(ax-cx,ay-cy),mx=Math.max(e1,e2,e3,1e-9);
      if(Math.abs(ar)/mx<1.4){const za=PV[a][2],zb=PV[b][2],zc=PV[c][2],sh=SH[t];
        for(const[x0l,y0l,z0,x1l,y1l,z1]of[[ax,ay,za,bx,by,zb],[bx,by,zb,cx,cy,zc],[cx,cy,zc,ax,ay,za]]){const n=Math.ceil(Math.hypot(x1l-x0l,y1l-y0l)*1.5)+1;
          for(let j=0;j<=n;j++){const u=j/n,xi=Math.floor(x0l+(x1l-x0l)*u),yi=Math.floor(y0l+(y1l-y0l)*u);if(xi<0||yi<0||xi>=w||yi>=h)continue;const z=z0+(z1-z0)*u,ii=yi*w+xi;if(z<Z[ii]){Z[ii]=z;SB[ii]=sh}}}}}
    if(Math.abs(ar)<1e-9)continue;
    const mnx=Math.max(0,Math.floor(Math.min(ax,bx,cx))),mxx=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),mny=Math.max(0,Math.floor(Math.min(ay,by,cy))),mxy=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
    const za=PV[a][2],zb=PV[b][2],zc=PV[c][2],sh=SH[t];
    for(let y=mny;y<=mxy;y++){const py=y+.5;for(let x=mnx;x<=mxx;x++){const px=x+.5;
      const w0=((bx-px)*(cy-py)-(by-py)*(cx-px))/ar,w1=((cx-px)*(ay-py)-(cy-py)*(ax-px))/ar,w2=1-w0-w1;
      if(w0<-1e-6||w1<-1e-6||w2<-1e-6)continue;const z=w0*za+w1*zb+w2*zc,i=y*w+x;if(z<Z[i]){Z[i]=z;SB[i]=sh}}}}
  const toN=(cx,cy)=>[x0+(cx-pad)/sc,y0+(cy-pad)/sc],thr=o.thr,W1=w+1;
  const segA=[[],[]];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,ci=Z[i]<Infinity;
    if(x+1<w){const j=i+1,cj=Z[j]<Infinity;if(ci!==cj)segA[0].push(y*W1+x+1,(y+1)*W1+x+1);else if(ci&&o.inner&&Math.abs(Z[i]-Z[j])>thr)segA[1].push(y*W1+x+1,(y+1)*W1+x+1)}
    if(y+1<h){const j=i+w,cj=Z[j]<Infinity;if(ci!==cj)segA[0].push((y+1)*W1+x,(y+1)*W1+x+1);else if(ci&&o.inner&&Math.abs(Z[i]-Z[j])>thr)segA[1].push((y+1)*W1+x,(y+1)*W1+x+1)}}
  const sil=chainSegs(segA[0],W1,toN,3,.3),inner=o.inner?chainSegs(segA[1],W1,toN,3,.3).filter(c=>c.pts.length>2):[];
  const fill=[],inside=(xi,yi)=>xi>0&&yi>0&&xi<w-1&&yi<h-1&&Z[yi*w+xi]<Infinity&&Z[yi*w+xi-1]<Infinity&&Z[yi*w+xi+1]<Infinity&&Z[(yi-1)*w+xi]<Infinity&&Z[(yi+1)*w+xi]<Infinity;
  if(o.fill==='hatch'){const sp=Math.max(1,o.hatchN*sc),cxm=w/2,cym=h/2,Rr=Math.hypot(w,h)/2;
    const layer=(ang,th,spc)=>{const dx=Math.cos(ang),dy=Math.sin(ang),nx=-dy,ny=dx;
      for(let of=-Rr+spc/2;of<=Rr;of+=spc){let run=null;
        for(let t=-Rr;t<=Rr+.6;t+=.6){const px=cxm+nx*of+dx*t,py=cym+ny*of+dy*t,xi=Math.floor(px),yi=Math.floor(py);
          const ins=inside(xi,yi)&&SB[yi*w+xi]<th;
          if(ins){if(!run)run=[[px,py],[px,py]];else run[1]=[px,py]}else if(run){if(Math.hypot(run[1][0]-run[0][0],run[1][1]-run[0][1])>1.2)fill.push(run.map(q=>toN(q[0],q[1])));run=null}}}};
    layer(o.ang,o.shade?.92:2,sp);if(o.shade){layer(o.ang+Math.PI/2,.55,sp);layer(o.ang+Math.PI/4,.3,sp*1.2)}}
  else if(o.fill==='stipple'){const sp=Math.max(2,o.hatchN*sc*1.8),r=mulberry(o.seed||1),dl=Math.max(.15,sc*.00004);
    for(let y=sp/2;y<h;y+=sp)for(let x=sp/2;x<w;x+=sp){const px=x+(r()-.5)*sp*.9,py=y+(r()-.5)*sp*.9,xi=Math.floor(px),yi=Math.floor(py);
      if(!inside(xi,yi))continue;const dk=o.shade?1-SB[yi*w+xi]:.6;if(r()<.08+dk*.85)fill.push([toN(px,py),toN(px+dl,py)])}}
  const vis=(xn,yn,z,tol)=>{const xi=Math.floor((xn-x0)*sc+pad),yi=Math.floor((yn-y0)*sc+pad);if(xi<0||yi<0||xi>=w||yi>=h)return false;return Z[yi*w+xi]+tol>=z};
  return{sil,inner,fill,vis}}
function simplify(pts,eps,closed){if(pts.length<4)return pts;
  const keep=new Uint8Array(pts.length);keep[0]=1;keep[pts.length-1]=1;if(closed)keep[Math.floor(pts.length/2)]=1;
  const rec=(a,b)=>{let md=0,mi=-1;const[ax,ay]=pts[a],[bx,by]=pts[b],dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1e-9;
    for(let i=a+1;i<b;i++){const d=Math.abs((pts[i][0]-ax)*dy-(pts[i][1]-ay)*dx)/l;if(d>md){md=d;mi=i}}
    if(md>eps){keep[mi]=1;rec(a,mi);rec(mi,b)}};
  if(closed){const m=Math.floor(pts.length/2);rec(0,m);rec(m,pts.length-1)}else rec(0,pts.length-1);
  return pts.filter((_,i)=>keep[i])}
function orient(P,v,b,pitch){let f=norm(v);let u0=sub([0,1,0],mul(f,f[1]));if(len(u0)<.05)u0=[1,0,0];u0=norm(u0);
  if(pitch){const c=Math.cos(pitch),s=Math.sin(pitch),f2=add(mul(f,c),mul(u0,s));u0=sub(mul(u0,c),mul(f,s));f=f2}
  const r0=cross(f,u0);
  const u=add(mul(u0,Math.cos(b)),mul(r0,Math.sin(b))),r=sub(mul(r0,Math.cos(b)),mul(u0,Math.sin(b)));return{P,r,u,f}}
const toWorld=(F,l)=>[F.P[0]+F.r[0]*l[0]+F.u[0]*l[1]+F.f[0]*l[2],F.P[1]+F.r[1]*l[0]+F.u[1]*l[1]+F.f[1]*l[2],F.P[2]+F.r[2]*l[0]+F.u[2]*l[1]+F.f[2]*l[2]];

