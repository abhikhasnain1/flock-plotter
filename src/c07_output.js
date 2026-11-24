// ---------- sheet geometry, paper, registration marks, title block, plotter files, Blender
const PAPER={A4:[210,297],A3:[297,420],A2:[420,594],Letter:[215.9,279.4],Tabloid:[279.4,431.8]};
function gridDims(n){const p=S.p;n=n||p.frames;const c=p.layout==='row'?n:p.layout==='column'?1:Math.min(p.cols,n);return{c,r:Math.ceil(n/c)}}
function fitFrameWidth(){const p=S.p;if(p.paper==='free'||!p.fitPaper)return p.sqmm;let[pw,ph]=PAPER[p.paper];if(p.orient==='landscape')[pw,ph]=[ph,pw];
  const{c,r}=gridDims(),tb=p.titleOn?16:0,m=p.sheetMm,g=p.gapMm,ah=AH();return Math.max(10,Math.floor(Math.min((pw-2*m-(c-1)*g)/c,(ph-2*m-tb-(r-1)*g)/(r*ah))*2)/2)}
function sheetSize(n){const p=S.p,{c,r}=gridDims(n),ah=AH(),fw=p.sqmm,fh=fw*ah,tb=p.titleOn?16:0,m=p.sheetMm,g=p.gapMm,gw=c*fw+(c-1)*g,gh=r*fh+(r-1)*g;
  let w,h;if(p.paper!=='free'){[w,h]=PAPER[p.paper];if(p.orient==='landscape')[w,h]=[h,w]}else{w=gw+2*m;h=gh+2*m+tb}
  const ox=(w-gw)/2,oy=p.paper!=='free'?Math.max(m,(h-tb-gh)/2):m;return{c,r,fw,fh,w:+w.toFixed(1),h:+h.toFixed(1),gw,gh,ox,oy,tb}}
function sheetPos(n){const p=S.p,sh=sheetSize(n);return Array.from({length:n},(_,k)=>[sh.ox+(k%sh.c)*(p.sqmm+p.gapMm),sh.oy+Math.floor(k/sh.c)*(sh.fh+p.gapMm)])}
function regMarks(w,h){const o=[];for(const[x,y]of[[7,7],[w-7,7],[7,h-7],[w-7,h-7]]){o.push([[x-4,y],[x+4,y]],[[x,y-4],[x,y+4]]);const ring=[];for(let k=0;k<=24;k++){const a=k/24*TAU;ring.push([x+Math.cos(a)*2.4,y+Math.sin(a)*2.4])}o.push(ring)}return o}
function titleLines(sh,ed,date){const p=S.p;if(!p.titleOn)return[];const y=sh.oy+sh.gh+5,x=sh.ox,right=sh.ox+sh.gw,o=[];
  o.push(...textLines(p.title||'Flock Plotter',x,y,4.2));
  const sp=[...new Set((sim&&sim.spk)||[])].map(s=>s+'s').join(' + ');o.push(...textLines(`${sp} · seed ${p.seed} · ${date||''}`,x,y+7,2.2));
  if(ed){const tw=textWidth(ed,4.2);o.push(...textLines(ed,right-tw,y,4.2))}o.push([[right-46,y+9.5],[right,y+9.5]]);return o}
// frames placed on the sheet in mm, merged per pen (so each pen is a single pass), plus marks and title
function sheetLayers(all,pos,extra){const p=S.p,m=S.pens.map(()=>[]);all.forEach((L,k)=>L.forEach((ls,j)=>ls.forEach(l=>m[j].push(l.map(q=>[pos[k][0]+q[0]*p.sqmm,pos[k][1]+q[1]*p.sqmm])))));
  const sh=sheetSize(all.length);extra=extra||{};
  if(p.titleOn)m[0].push(...titleLines(sh,extra.edition,extra.date));
  if(p.regMarks){const rm=regMarks(sh.w,sh.h);m.forEach((ls,k)=>{if(ls.length||k===0)ls.push(...rm.map(l=>l.map(q=>q.slice())))})}
  return m}
function plotStats(mm){let down=0,up=0,lifts=0,pens=0,cur=[0,0];
  for(const ls of mm){if(!ls.length)continue;pens++;for(const l of ls){up+=Math.hypot(l[0][0]-cur[0],l[0][1]-cur[1]);lifts++;for(let k=1;k<l.length;k++)down+=Math.hypot(l[k][0]-l[k-1][0],l[k][1]-l[k-1][1]);cur=l[l.length-1]}}
  const p=S.p,sec=down/p.drawSpeed+up/p.travelSpeed+lifts*.3;return{down,up,lifts,pens,sec}}
const f2=v=>+v.toFixed(2);
function gcode(mm,W,H){const p=S.p,used=mm.filter(l=>l.length).length,L=[`; Flock Plotter sheet ${W} x ${H} mm, origin bottom-left`,'G21','G90',p.penUp];
  mm.forEach((ls,k)=>{if(!ls.length)return;L.push(`; ---- pen ${k+1} ${S.pens[k]}`);if(used>1)L.push(`M0 ; load pen ${k+1} (${S.pens[k]}) and resume`);
    for(const l of ls){L.push(`G0 X${f2(l[0][0])} Y${f2(H-l[0][1])} F${p.travelSpeed*60}`,p.penDown);for(let j=1;j<l.length;j++)L.push(`G1 X${f2(l[j][0])} Y${f2(H-l[j][1])} F${p.drawSpeed*60}`);L.push(p.penUp)}});
  L.push('G0 X0 Y0','M2');return L.join('\n')+'\n'}
function hpgl(mm,H){const u=v=>Math.round(v*40),o=['IN;'];mm.forEach((ls,k)=>{if(!ls.length)return;o.push(`SP${k+1};`);for(const l of ls)o.push(`PU${u(l[0][0])},${u(H-l[0][1])};PD${l.slice(1).map(q=>u(q[0])+','+u(H-q[1])).join(',')};`)});o.push('PU;SP0;');return o.join('\n')+'\n'}
// flip-book: numbered cards on A4 pages, cut lines in their own layer
function flipLayout(frames){const p=S.p,ah=AH(),iw=p.flipW,ih=iw*ah,bind=15,cw=bind+iw+5,ch=ih+11,cols=Math.max(1,Math.floor(194/cw)),rows=Math.max(1,Math.floor(281/ch)),per=cols*rows,pages=[];
  frames.forEach((L,k)=>{const pg=Math.floor(k/per),j=k%per;if(!pages[pg])pages[pg]={mm:S.pens.map(()=>[]),cuts:[]};const x=8+(j%cols)*cw,y=8+Math.floor(j/cols)*ch,P=pages[pg];
    L.forEach((ls,q)=>ls.forEach(l=>P.mm[q].push(l.map(v=>[x+bind+v[0]*iw,y+3+v[1]*iw]))));P.mm[0].push(...textLines(String(k+1),x+bind+iw-textWidth(String(k+1),3),y+ih+5,3));P.cuts.push([x,y,cw,ch])});
  return pages}
function quatFromM(m){const t=m[0]+m[4]+m[8];let w,x,y,z;
  if(t>0){const s=Math.sqrt(t+1)*2;w=.25*s;x=(m[7]-m[5])/s;y=(m[2]-m[6])/s;z=(m[3]-m[1])/s}
  else if(m[0]>m[4]&&m[0]>m[8]){const s=Math.sqrt(1+m[0]-m[4]-m[8])*2;w=(m[7]-m[5])/s;x=.25*s;y=(m[1]+m[3])/s;z=(m[2]+m[6])/s}
  else if(m[4]>m[8]){const s=Math.sqrt(1+m[4]-m[0]-m[8])*2;w=(m[2]-m[6])/s;x=(m[1]+m[3])/s;y=.25*s;z=(m[5]+m[7])/s}
  else{const s=Math.sqrt(1+m[8]-m[0]-m[4])*2;w=(m[3]-m[1])/s;x=(m[2]+m[6])/s;y=(m[5]+m[7])/s;z=.25*s}return[w,x,y,z]}
// Blender: data for a script that rebuilds the flock as animated, flapping birds
function blenderData(opt){opt=opt||{};const p=S.p,[a,b]=frameRange(),st=Math.max(1,opt.stride||p.blendStride|0),steps=[];for(let t=a;t<=b;t+=st)steps.push(t);if(opt.maxFrames)steps.length=Math.min(steps.length,opt.maxFrames);
  const B=v=>[v[0],-v[2],v[1]],r4=v=>+v.toFixed(4),meshes={},nB=Math.min(sim.N,opt.maxBirds||sim.N);
  for(const k of new Set(sim.spk.slice(0,nB))){const sp=SPECIES[k],m0=birdMesh(sp,1,{ph:0,gl:1,fd:0,fn:0}),mu=birdMesh(sp,1,{ph:0,gl:0,fd:0,fn:0}),md=birdMesh(sp,1,{ph:sp.down*TAU,gl:0,fd:0,fn:0});
    meshes[k]={v:m0.V.map(v=>B(v).map(r4)),f:m0.T,up:mu.V.map(v=>B(v).map(r4)),down:md.V.map(v=>B(v).map(r4))}}
  const birds=[];for(let i=0;i<nB;i++){const sp=SPECIES[sim.spk[i]],K=[];
    for(const t of steps){const o=(t*sim.N+i)*3,k=t*sim.N+i,P=[sim.pos[o],sim.pos[o+1],sim.pos[o+2]],F=orient(P,[sim.vel[o],sim.vel[o+1],sim.vel[o+2]],sim.BK[k]*p.bank,sim.PE[k]*.5+sim.FL[k]*.55+(sim.PT?sim.PT[k]:0));
      const c=[B(F.r),B(F.u),B(F.f)],m=[c[0][0],c[1][0],c[2][0],c[0][1],c[1][1],c[2][1],c[0][2],c[1][2],c[2][2]],q=quatFromM(m),s=strokeAt(sim.PH[k],sp.down)[0]*(1-sim.GL[k])*(1-sim.PE[k]);
      K.push([...B(P),...q,s].map(v=>+v.toFixed(3)))}
    birds.push({i,sp:sim.spk[i],w:+(p.size*Math.max(.2,1+p.sizeVar*sim.traits[i].sz)).toFixed(3),k:K})}
  return{frames:steps.map(t=>1+t-a),meshes,birds}}
return{setS:x=>{S=x},setSim:x=>{sim=x},getSim:()=>sim,resetScene:()=>{sceneCache.key=''},
  SPECIES,SPNAMES,AR,PENLIB,PAPER,TAU,sub,add,mul,dot,len,norm,cross,clamp,lerp,mulberry,hash,smooth1,
  simulate,flockStats,REF,birdPreview,PREVIEW_STATES,frameRange,keyView,baseView,camAt,proj,AH,sunVec,strokeAt,wingPose,strokeGlyph,birdMesh,rasterTrace,orient,toWorld,
  penOf,flockPen,penWidth,frameStrokes,clippedLayers,frameSteps,sceneData,gridDims,fitFrameWidth,sheetSize,sheetPos,sheetLayers,plotStats,gcode,hpgl,flipLayout,blenderData,textLines,textWidth};
}
