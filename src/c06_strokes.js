// ---------- colour
function flockPen(i){const f=S.flocks[sim.fk[i]]||S.flocks[0];return Math.min(f.pen|0,S.pens.length-1)}
function penOf(i){const p=S.p,np=S.pens.length;if(i===-1)return Math.min(p.accentPen,np-1);if(i<-1)return Math.min(p.scenePen,np-1);if(S.over[i]!=null&&S.over[i]<np)return S.over[i];
  const fp=flockPen(i);
  if(p.cmode==='random')return Math.floor(hash(i,p.seed)*np)%np;
  if(p.cmode==='accent'&&hash(i,p.seed+101)*100<p.accentPct){
    if(p.accentMix&&np>1){let k=Math.floor(hash(i,p.seed+303)*(np-1));return k>=fp?k+1:k}
    return Math.min(p.accentPen,np-1)}
  return fp}

// ---------- hidden-line removal (rings = closed silhouette loops of a nearer bird)
function rbb(p){if(!p._bb){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const q of p){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]}p._bb=[x0,y0,x1,y1]}return p._bb}
function pipR(x,y,rings){let c=false;for(const poly of rings){const bb=rbb(poly);if(x<bb[0]||x>bb[2]||y<bb[1]||y>bb[3])continue;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}}return c}
function cutPoly(pl,rings){const out=[];let cur=null;
  for(let k=1;k<pl.length;k++){const a=pl[k-1],b=pl[k],dx=b[0]-a[0],dy=b[1]-a[1],ts=[0,1],sx0=Math.min(a[0],b[0]),sx1=Math.max(a[0],b[0]),sy0=Math.min(a[1],b[1]),sy1=Math.max(a[1],b[1]);
    let near=false;for(const poly of rings){const bb=rbb(poly);if(sx1<bb[0]||sx0>bb[2]||sy1<bb[1]||sy0>bb[3])continue;near=true;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const c=poly[j],d=poly[i],ex=d[0]-c[0],ey=d[1]-c[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-14)continue;
      const t=((c[0]-a[0])*ey-(c[1]-a[1])*ex)/den,u=((c[0]-a[0])*dy-(c[1]-a[1])*dx)/den;if(t>0&&t<1&&u>=0&&u<=1)ts.push(t)}}
    if(!near){if(!cur||Math.abs(cur[cur.length-1][0]-a[0])+Math.abs(cur[cur.length-1][1]-a[1])>1e-9){cur=[a];out.push(cur)}cur.push(b);continue}
    ts.sort((x,y)=>x-y);
    for(let m=1;m<ts.length;m++){const t0=ts[m-1],t1=ts[m];if(t1-t0<1e-9)continue;const tm=(t0+t1)/2;
      if(pipR(a[0]+dx*tm,a[1]+dy*tm,rings)){cur=null;continue}
      const A=[a[0]+dx*t0,a[1]+dy*t0],B=[a[0]+dx*t1,a[1]+dy*t1];
      if(!cur||Math.abs(cur[cur.length-1][0]-A[0])+Math.abs(cur[cur.length-1][1]-A[1])>1e-9){cur=[A];out.push(cur)}
      cur.push(B)}}
  return out.filter(l=>l.length>1)}
const bbox=ls=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const l of ls)for(const q of l){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]}return[x0,y0,x1,y1]};

// ---------- line post-processing
function dashLine(pl,dash,gap){const out=[];let on=true,left=dash,cur=[pl[0]];
  for(let k=1;k<pl.length;k++){let a=pl[k-1];const b=pl[k];let d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    while(d>left){const t=left/d,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];if(on){cur.push(q);out.push(cur)}else cur=[q];on=!on;d-=left;left=on?dash:gap;a=q}
    left-=d;if(on)cur.push(b)}
  if(on&&cur.length>1)out.push(cur);return out}
function wobbleLine(pl,amp,stepN,seed){const r=mulberry(seed),p1=r()*9,p2=r()*9,k1=.7+r()*.6,k2=1.9+r()*.8,out=[];let s=0;
  const pts=[pl[0]];for(let k=1;k<pl.length;k++){const a=pl[k-1],b=pl[k],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/stepN));for(let j=1;j<=n;j++)pts.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}
  for(let k=0;k<pts.length;k++){const a=pts[Math.max(0,k-1)],b=pts[Math.min(pts.length-1,k+1)],tx=b[0]-a[0],ty=b[1]-a[1],tl=Math.hypot(tx,ty)||1;if(k)s+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);
    const sm=s/stepN,o=amp*(.6*Math.sin(sm*k1+p1)+.4*Math.sin(sm*k2+p2));out.push([pts[k][0]-ty/tl*o,pts[k][1]+tx/tl*o])}
  return out}
function offsetRing(pl,d){let A=0;for(let k=1;k<pl.length;k++)A+=pl[k-1][0]*pl[k][1]-pl[k][0]*pl[k-1][1];const s=A>0?-1:1;
  return pl.map((q,k)=>{const a=pl[Math.max(0,k-1)],b=pl[Math.min(pl.length-1,k+1)],tx=b[0]-a[0],ty=b[1]-a[1],tl=Math.hypot(tx,ty)||1;return[q[0]+ty/tl*d*s,q[1]-tx/tl*d*s]})}

function chaikin(pl,closed,n){let a=pl;for(let it=0;it<n;it++){const b=[],L=a.length;if(L<3)return a;
  if(!closed)b.push(a[0]);for(let k=0;k<(closed?L:L-1);k++){const p=a[k],q=a[(k+1)%L];b.push([p[0]*.75+q[0]*.25,p[1]*.75+q[1]*.25],[p[0]*.25+q[0]*.75,p[1]*.25+q[1]*.75])}if(!closed)b.push(a[L-1]);else b.push(b[0]);a=b}return a}
// ---------- strokes for one frame (normalised coords: x 0..1 across the frame width, y 0..height/width)
const penWidth=k=>{const m=(S.penInfo&&S.penInfo[k]&&PENLIB[S.penInfo[k].m])||PENLIB.custom;return m.w||S.p.penW};
function frameStrokes(t,opt){
  opt=opt||{};LIGHT=sunVec();t=clamp(t,0,sim.T-1);const c=opt.cam||camAt(t),tI=Math.floor(t),p=S.p,out=[],N=sim.N,FW=p.sqmm,fast=!!opt.fast,ah=c.ah;
  const mmK=c.f*.5*FW,res=fast?Math.min(p.res,opt.res||6):(opt.res||p.res),sc=res*FW,maxPx=fast?16000:(opt.maxPx||90000),cm=opt.cull==null?.03:opt.cull;
  const hatchFor=pen=>Math.max(p.hatchMm,p.autoDensity?penWidth(pen)*2.3:0)/FW;
  // fractional steps blend each bird between two simulated steps (smooth slow motion and scrubbing)
  const birdItem=(i,tt,ghost)=>{const t0=Math.floor(tt),f=tt-t0,t1=Math.min(t0+1,sim.T-1),o=(t0*N+i)*3,k=t0*N+i,spx=SPECIES[sim.spk[i]]||SPECIES.starling,W=p.size*sim.traits[i].sm*Math.max(.2,1+p.sizeVar*sim.traits[i].sz);
    if(!f||t1===t0){const P=[sim.pos[o],sim.pos[o+1],sim.pos[o+2]],v=[sim.vel[o],sim.vel[o+1],sim.vel[o+2]];
      const ps={ph:sim.PH[k],gl:sim.GL[k],fd:sim.FD[k],fn:sim.FN[k],pe:sim.PE[k],fl:sim.FL[k],pt:sim.PT?sim.PT[k]:0};return makeItem(i,P,v,sim.BK[k],ps,W,spx,ghost,t0)}
    const o1=(t1*N+i)*3,k1=t1*N+i,L=(A,a,b)=>A[a]+(A[b]-A[a])*f;
    const P=[L(sim.pos,o,o1),L(sim.pos,o+1,o1+1),L(sim.pos,o+2,o1+2)],v=[L(sim.vel,o,o1),L(sim.vel,o+1,o1+1),L(sim.vel,o+2,o1+2)];
    const ps={ph:L(sim.PH,k,k1),gl:L(sim.GL,k,k1),fd:L(sim.FD,k,k1),fn:L(sim.FN,k,k1),pe:L(sim.PE,k,k1),fl:L(sim.FL,k,k1),pt:sim.PT?L(sim.PT,k,k1):0};
    return makeItem(i,P,v,L(sim.BK,k,k1),ps,W,spx,ghost,t0)};
  const makeItem=(i,P,v,b,ps,W,spx,ghost,tt)=>{const pc=proj(c,P);if(!pc)return null;
    // skip birds that are off the frame: this is what keeps close-ups fast
    const rN=W/pc[2]*c.f*.6;if(pc[0]+rN<-cm||pc[0]-rN>1+cm||pc[1]+rN<-cm||pc[1]-rN>ah+cm)return null;
    const mm=W/pc[2]*mmK;let det=p.detail;if(p.lod)det=Math.min(det,mm<1.2?1:mm<2.2?2:5);if(mm*res<6)det=Math.min(det,2);
    if(ghost&&p.chronoStyle==='outline')det=Math.min(det,4);if(fast)det=Math.min(det,4);
    const pen=penOf(i),F=orient(P,v,b*p.bank,(ps.pe||0)*.5+(ps.fl||0)*.55+(ps.pt||0)),lines=[],sil=[];let rings=null;
    if(p.trail>0&&i>=0&&!ghost&&!(ps.pe>.5)){const tl=[];for(let k=tt;k>=Math.max(0,tt-p.trail);k-=2){const o=(k*N+i)*3,q=proj(c,[sim.pos[o],sim.pos[o+1],sim.pos[o+2]]);if(!q)break;tl.push([q[0],q[1]])}if(tl.length>1)lines.push(tl.reverse())}
    const P2=l=>{const q=proj(c,toWorld(F,l));return q&&[q[0],q[1]]};
    if(det<=2){for(const g of strokeGlyph(spx,W,ps,det)){const pl=g.map(P2);if(pl.some(q=>!q))return null;lines.push(pl)}}
    else{const wantDet=!fast&&p.plumage&&det>=4&&mm>=p.plumageMm&&!ghost,m=birdMesh(spx,W,{...ps,detail:wantDet}),WV=m.V.map(l=>toWorld(F,l)),PV=WV.map(q=>proj(c,q));if(PV.some(q=>!q))return null;
      const SH=m.T.map(([a,bb,cc])=>{let n=cross(sub(WV[bb],WV[a]),sub(WV[cc],WV[a]));const l=len(n);if(l<1e-12)return 1;n=mul(n,1/l);if(dot(n,sub(c.eye,WV[a]))<0)n=mul(n,-1);return .15+.85*Math.max(0,dot(n,LIGHT))});
      const mpx=Math.min(Math.max(maxPx,(mm*res*1.4)**2),fast?140000:700000,opt.birdPx||1e9),r=rasterTrace(PV,m.T,SH,sc,{maxPx:mpx,thr:W*Math.min(.06,.3/Math.max(mm,1e-3)),inner:det>=4,fill:det>=5?p.fillStyle:null,hatchN:hatchFor(pen),ang:p.hatchAng*Math.PI/180,shade:p.shade,seed:i*7+tt});
      // close-ups: round off the low-poly facets (Chaikin corner cutting), more passes the bigger the bird is on paper
      const rawRings=r.sil.filter(s=>s.closed).map(s=>s.pts);const sm=mm>60?3:mm>22?2:mm>10?1:0;if(sm){for(const s of r.sil)s.pts=chaikin(s.pts,s.closed,sm);for(const s of r.inner)s.pts=chaikin(s.pts,false,sm)}
      for(const s of r.sil){lines.push(s.pts);sil.push(s.pts)}for(const s of r.inner)lines.push(s.pts);for(const h of r.fill)lines.push(h);
      for(const lg of m.legs){const pl=lg.map(P2);if(!pl.some(q=>!q))lines.push(pl)}
      if(wantDet){const tol=.05*W;for(const dl of m.detail){const pts=[];for(let k=0;k<dl.length;k++){const a=dl[k],b=dl[Math.min(dl.length-1,k+1)];for(let j=0;j<(k<dl.length-1?4:1);j++)pts.push(lerp3(a,b,j/4))}
        let run=[];for(const q3 of pts){const q=proj(c,toWorld(F,q3));if(q&&r.vis(q[0],q[1],q[2],tol)){run.push([q[0],q[1]])}else{if(run.length>1)lines.push(run);run=[]}}if(run.length>1)lines.push(run)}}
      rings=rawRings}
    return{i,pen,z:pc[2],c:[pc[0],pc[1]],lines,rings,sil,ghost:!!ghost,keepPen:i<0||S.over[i]!=null||pen!==(i>=0?flockPen(i):pen)}};
  for(let i=0;i<N;i++){const it=birdItem(i,t,false);if(it)out.push(it)}
  if(p.chrono>0){const who=p.chronoWho==='painted'?Object.keys(S.over).map(Number).filter(i=>i<N):p.chronoWho==='accent'?Array.from({length:N},(_,i)=>i).filter(i=>penOf(i)!==flockPen(i)):Array.from({length:N},(_,i)=>i);
    for(let e=1;e<=p.chrono;e++){const tt=t-e*p.chronoGap;if(tt<0)break;for(const i of who){const it=birdItem(i,tt,true);if(it)out.push(it)}}}
  if(sim.pred&&p.drawPred){const q=tI*3,q1=Math.min(tI+1,sim.T-1)*3,fq=t-tI,PL=(A,j)=>A[q+j]+(A[q1+j]-A[q+j])*fq,P=[PL(sim.pred.PP,0),PL(sim.pred.PP,1),PL(sim.pred.PP,2)],v=[PL(sim.pred.PV,0),PL(sim.pred.PV,1),PL(sim.pred.PV,2)],sv=len(v);
    if(sv>0){const it=makeItem(-1,P,v,0,{ph:t*.35,gl:sv>p.speed*1.9?1:0,fd:sv>p.speed*2?1:0,fn:0},p.size*2.4,SPECIES.falcon,false,t);if(it)out.push(it)}}
  if(p.roostDraw&&sim.roosts&&!opt.birdsOnly)for(const r of sim.roosts){if(r.type!=='wire')continue;const lines=[],seg=pts=>{let cur=[];for(const w of pts){const q=proj(c,w);if(q)cur.push([q[0],q[1]]);else{if(cur.length>1)lines.push(cur);cur=[]}}if(cur.length>1)lines.push(cur)};
    for(const w of r.wires){const pts=[];for(let k=0;k<=24;k++){const u=k/24,q=add(w.a,mul(sub(w.b,w.a),u));q[1]-=w.sag*(1-(2*u-1)**2);pts.push(q)}seg(pts)}
    const top=r.wires[0];for(const e of[top.a,top.b]){seg([[e[0],0,e[2]],[e[0],e[1]+Math.max(2,p.size),e[2]]]);for(const w of r.wires)seg([add([e[0],w.a[1],e[2]],mul(r.lt,-.6)),add([e[0],w.a[1],e[2]],mul(r.lt,.6))])}
    const pc=proj(c,r.c);if(lines.length)out.push({i:-2,pen:penOf(-2),z:(pc?pc[2]:1e6)+p.size*.5,c:pc?[pc[0],pc[1]]:[.5,.5],lines,rings:null,sil:[],keepPen:true})}
  // depth in ink: near, middle and far birds go to different pens (atmospheric perspective)
  const birds=out.filter(b=>b.i>=0).sort((a,b)=>a.z-b.z);
  if(p.depthPens!=='off'&&birds.length){const nb=p.depthPens==='3'?3:2,pens=nb===3?[p.nearPen,p.midPen,p.farPen]:[p.nearPen,p.farPen];
    birds.forEach((b,k)=>{if(!b.keepPen)b.pen=Math.min(pens[Math.min(nb-1,Math.floor(k/birds.length*nb))],S.pens.length-1)})}
  if(p.weight!=='off'){const bs=birds.filter(b=>!b.ghost),n=Math.max(1,Math.round(bs.length*p.nearPct/100));
    for(const b of bs.slice(0,n)){if(p.weight==='bold')b.pen=Math.min(p.boldPen,S.pens.length-1);else for(const s of b.sil)b.lines.push(offsetRing(s,.16/FW))}}
  out.sort((a,b)=>a.z-b.z);
  // scenery first, so birds behind trees, houses or hills get hidden
  const wantScene=!opt.noScene&&!opt.birdsOnly&&(p.horizon||p.hills>0||p.trees>0||p.houses>0||p.sun||sim.roosts.some(r=>r.type==='roof'&&p.roostDraw));
  const scn=wantScene?sceneData(c,Math.min(res,8),fast?40000:(opt.sceneMaxPx||260000)):null;
  const behind=b=>scn&&!scn.empty&&scn.zAt(b.c[0],b.c[1])<b.z*.995;
  const occ=[];
  if(p.occl){const GN=16,cellOf=v=>clamp(Math.floor((v+.25)/1.5*GN),0,GN-1),grid=Array.from({length:GN*GN},()=>[]);let stamp=0;const seen=new Int32Array(out.length+1);
    for(const b of out){if(!b.lines.length)continue;const bb=bbox(b.lines),cand=[];stamp++;
      for(let gx=cellOf(bb[0]);gx<=cellOf(bb[2]);gx++)for(let gy=cellOf(bb[1]);gy<=cellOf(bb[3]);gy++)for(const id of grid[gy*GN+gx]){if(seen[id]===stamp)continue;seen[id]=stamp;const o=occ[id];
        if(o.bb[0]<bb[2]&&o.bb[2]>bb[0]&&o.bb[1]<bb[3]&&o.bb[3]>bb[1])cand.push(o.rings)}
      if(cand.length)b.lines=b.lines.flatMap(l=>{let parts=[l];for(const rg of cand){parts=parts.flatMap(q=>cutPoly(q,rg));if(!parts.length)break}return parts});
      if(b.rings&&b.rings.length){const id=occ.length,pb=bbox(b.rings);occ.push({rings:b.rings,bb:pb,z:b.z,c:b.c});
        for(let gx=cellOf(pb[0]);gx<=cellOf(pb[2]);gx++)for(let gy=cellOf(pb[1]);gy<=cellOf(pb[3]);gy++)grid[gy*GN+gx].push(id)}}}
  if(scn&&!scn.empty){const zA=scn.zAt,step=.35/FW;
    if(!scn.noTris)for(const b of out){if(b.i===-3||!b.lines.length)continue;const z=b.z*.997;
      b.lines=b.lines.flatMap(l=>{const res2=[];let cur=[];for(let k=0;k<l.length;k++){const a=l[k],q=l[k+1];const pts=[a];if(q){const d=Math.hypot(q[0]-a[0],q[1]-a[1]),n=Math.max(1,Math.ceil(d/step));for(let j=1;j<n;j++)pts.push([a[0]+(q[0]-a[0])*j/n,a[1]+(q[1]-a[1])*j/n])}
        for(const pt of pts){if(zA(pt[0],pt[1])>=z)cur.push(pt);else{if(cur.length>1)res2.push(cur);cur=[]}}}if(cur.length>1)res2.push(cur);return res2})}
    let lines=scn.lines;
    // the sun: a disc and optional streaks, drawn only where there is open sky
    if(p.sun){const sp=proj(c,add(c.eye,mul(LIGHT,1e5)));if(sp){const rr=p.sunSize/FW,sky=(x,y)=>zA(x,y)===Infinity,cut=pts=>{const o2=[];let cur=[];for(const q of pts){if(sky(q[0],q[1]))cur.push(q);else{if(cur.length>1)o2.push(cur);cur=[]}}if(cur.length>1)o2.push(cur);return o2};
      const ring=[];for(let k=0;k<=48;k++){const a=k/48*TAU;ring.push([sp[0]+Math.cos(a)*rr,sp[1]+Math.sin(a)*rr])}lines.push(...cut(ring));
      const rs=mulberry(p.seed+77);for(let k=0;k<(p.sunStreaks|0);k++){const y=sp[1]+rr*(.25+k*.42),hl=rr*(1.3+rs()*1.6+k*.35),x0=sp[0]+(rs()-.5)*rr*.8,pts=[];for(let j=0;j<=24;j++)pts.push([x0-hl+2*hl*j/24,y]);lines.push(...cut(pts))}}}
    const front=(occ.length?occ:out.filter(b=>b.rings&&b.rings.length).map(b=>({rings:b.rings,bb:bbox(b.rings),z:b.z,c:b.c}))).filter(o=>!(zA(o.c[0],o.c[1])<o.z*.995));
    for(const o of front){lines=lines.flatMap(l=>{const lb=bbox([l]);return lb[0]<o.bb[2]&&lb[2]>o.bb[0]&&lb[1]<o.bb[3]&&lb[3]>o.bb[1]?cutPoly(l,o.rings):[l]})}
    out.push({i:-3,pen:penOf(-3),z:1e12,c:[.5,.5],lines,rings:null,sil:[]})}
  const dN=.7/FW;
  for(const b of out){if(b.ghost&&p.chronoStyle==='dashed')b.lines=b.lines.flatMap(l=>dashLine(l,dN,dN));
    if(p.wobble>0&&!fast)b.lines=b.lines.map((l,k)=>wobbleLine(l,p.wobble/FW,1.2/FW,(b.i+7)*131+k))}
  return{cam:c,birds:out}}
function clipPoly(pl,m,mh){
  const lo=m,hx=1-m,hy=mh,res=[];let cur=null;
  for(let k=1;k<pl.length;k++){const a=pl[k-1],b=pl[k];let t0=0,t1=1;const dx=b[0]-a[0],dy=b[1]-a[1];let ok=true;
    for(const[pp,qq]of[[-dx,a[0]-lo],[dx,hx-a[0]],[-dy,a[1]-lo],[dy,hy-a[1]]]){if(pp===0){if(qq<0){ok=false;break}}else{const r=qq/pp;if(pp<0){if(r>t1){ok=false;break}if(r>t0)t0=r}else{if(r<t0){ok=false;break}if(r<t1)t1=r}}}
    if(!ok){cur=null;continue}
    const A=[a[0]+dx*t0,a[1]+dy*t0],B=[a[0]+dx*t1,a[1]+dy*t1];
    if(!cur||t0>0){cur=[A];res.push(cur)}cur.push(B);if(t1<1)cur=null}
  return res.filter(l=>l.length>1)}
// clip to the frame, order strokes to cut pen-up travel (greedy, lines may be reversed) and join touching ends
function clippedLayers(t,opt){
  const fr=frameStrokes(t,opt),p=S.p,m=p.innerMm/p.sqmm,mh=AH()-m,layers=S.pens.map(()=>[]),join=.06/p.sqmm;
  const byPen=S.pens.map(()=>[]);for(const b of fr.birds)if(byPen[b.pen])byPen[b.pen].push(b);
  byPen.forEach((bs,k)=>{let cur=[0,0];const left=bs.slice(),L=layers[k];
    while(left.length){let bi=0,bd=1e18;for(let j=0;j<left.length;j++){const d=(left[j].c[0]-cur[0])**2+(left[j].c[1]-cur[1])**2;if(d<bd){bd=d;bi=j}}
      const b=left.splice(bi,1)[0],ls=[];for(const l of b.lines)for(const q of clipPoly(l,m,mh))ls.push(q);
      while(ls.length){let li=0,lr=false,ld=1e18;for(let j=0;j<ls.length;j++){const a=ls[j][0],z=ls[j][ls[j].length-1],da=(a[0]-cur[0])**2+(a[1]-cur[1])**2,dz=(z[0]-cur[0])**2+(z[1]-cur[1])**2;if(da<ld){ld=da;li=j;lr=false}if(dz<ld){ld=dz;li=j;lr=true}}
        let l=ls.splice(li,1)[0];if(lr)l=l.slice().reverse();const prev=L[L.length-1];
        if(prev&&Math.hypot(prev[prev.length-1][0]-l[0][0],prev[prev.length-1][1]-l[0][1])<join){for(let j=1;j<l.length;j++)prev.push(l[j])}else L.push(l);cur=l[l.length-1]}}});
  return layers}
function frameSteps(n){n=n||S.p.frames;const[a,b]=frameRange();return Array.from({length:n},(_,k)=>Math.round(lerp(a,b,n>1?k/(n-1):0)))}

