// ---------- canvas drawing
const cv=$('cv'),ctx=cv.getContext('2d'),view=$('view');let VW=0,VH=0,DPR=1;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);VW=view.clientWidth;VH=view.clientHeight;cv.width=VW*DPR;cv.height=VH*DPR;dirty()}
const ro=new ResizeObserver(resize);ro.observe(view);
let need=false;function dirty(){if(!need){need=true;requestAnimationFrame(draw)}}
function frBox(){const ah=AH(),s=Math.min(VW-40,(VH-40)/ah);return{x:(VW-s)/2,y:(VH-s*ah)/2,s,h:s*ah}}
function topMap(){const s=Math.min(VW,VH)-40,ox=(VW-s)/2,oy=(VH-s)/2;return{s,ox,oy,w:q=>[ox+(q[0]+WORLD)/(2*WORLD)*s,oy+(q[1]+WORLD)/(2*WORLD)*s],inv:(x,y)=>[((x-ox)/s)*2*WORLD-WORLD,((y-oy)/s)*2*WORLD-WORLD]}}
function altMap(){const pad=44,maxA=200,f=AF();const w=VW-pad*2,h=VH-pad*2;
  return{pad,w,h,x:i=>pad+i/(Math.max(1,f.alt.length-1))*w,y:a=>pad+h-a/maxA*h,ia:x=>Math.round(clamp((x-pad)/w,0,1)*(f.alt.length-1)),av:y=>clamp((pad+h-y)/h*maxA,4,maxA)}}
let rawStroke=null,lastCenters=[];
const css=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim()||'#d6dcde';
function interact(){dirty()}
// ---------- the displayed camera: discrete changes (follow a bird, switch mode, jump to a view) glide over ~0.7 s instead of cutting
let camTrans=null,lastCam=null;const easeIO=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function camGlide(dur){if(typeof sndGust==='function')sndGust(.7);if(lastCam)camTrans={from:lastCam,t0:performance.now(),dur:dur||700};anim()}
function dispCam(t){const c=camAt(t);if(!camTrans)return c;const k=clamp((performance.now()-camTrans.t0)/camTrans.dur,0,1);if(k>=1){camTrans=null;return c}
  const e=easeIO(k),a=camTrans.from,L3=(x,y)=>[x[0]+(y[0]-x[0])*e,x[1]+(y[1]-x[1])*e,x[2]+(y[2]-x[2])*e];
  // glide the look-at point and the eye's offset from it separately, so the camera arcs around the subject instead of cutting through it
  const tg=L3(a.tg,c.tg),oa=sub(a.eye,a.tg),oc=sub(c.eye,c.tg),la=len(oa)||1,lc=len(oc)||1,dir=norm(L3(mul(oa,1/la),mul(oc,1/lc))),dl=Math.exp(Math.log(la)+(Math.log(lc)-Math.log(la))*e);
  const eye=add(tg,mul(dir,dl)),fwd=norm(sub(tg,eye)),upG=norm(L3(a.up,c.up));let right=norm(cross(fwd,upG));const up=cross(right,fwd);
  return{...c,eye,fwd,right,up,tg,f:Math.exp(Math.log(a.f)+(Math.log(c.f)-Math.log(a.f))*e),dist:dl}}
// eased zoom and orbit inertia
let zoomAcc=0,spin=[0,0],animOn=false;
function anim(){if(animOn)return;animOn=true;requestAnimationFrame(animStep)}
function animStep(){animOn=false;let more=!!camTrans;
  if(Math.abs(zoomAcc)>1e-4){const d=zoomAcc*.12;camZoom(Math.exp(d));zoomAcc-=d;more=true;if(Math.abs(zoomAcc)<=1e-4){zoomAcc=0;commitSoon();queueThumbs()}}
  if(Math.hypot(spin[0],spin[1])>.05&&!drag){camOrbit(spin[0],spin[1]);spin=[spin[0]*.86,spin[1]*.86];more=true;if(Math.hypot(spin[0],spin[1])<=.05){spin=[0,0];commitSoon();queueThumbs()}}
  dirty();if(more)anim()}
function draw(){need=false;if(!VW)return;ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,VW,VH);$('padtools').classList.toggle('show',S.view==='shape');
  if(S.view==='top')drawTop();else if(S.view==='alt')drawAlt();else if(S.view==='shape')drawShape();else drawCam();
  updRead()}
// draggable handles in the Paths view: thermals, roost positions, the startle point
function handles(){const p=S.p,hs=[];
  S.thermals.forEach((th,k)=>hs.push({kind:'th',k,x:th.x,z:th.z}));
  S.flocks.forEach((f,k)=>{if(!f.ground.length)return;const a=f.ground[0],b=f.ground[f.ground.length-1];
    if(p.takeoff)hs.push({kind:'sr',k,x:f.sr?f.sr.x:a[0],z:f.sr?f.sr.z:a[1]});
    if(p.land)hs.push({kind:'er',k,x:f.er?f.er.x:b[0],z:f.er?f.er.z:b[1]});
    if(p.takeoff&&p.takeoffMode==='burst'){const s=f.sr||{x:a[0],z:a[1]},g=f.ground,d=[g[Math.min(4,g.length-1)][0]-a[0],g[Math.min(4,g.length-1)][1]-a[1]],dl=Math.hypot(d[0],d[1])||1;
      hs.push({kind:'dz',k,x:f.dz?f.dz.x:s.x-d[0]/dl*p.spread*.8,z:f.dz?f.dz.z:s.z-d[1]/dl*p.spread*.8})}});
  return hs}
function drawTop(){const M=topMap(),p=S.p;ctx.fillStyle='#fff';ctx.fillRect(M.ox,M.oy,M.s,M.s);
  ctx.strokeStyle='#eef0f2';ctx.lineWidth=1;for(let g=-WORLD;g<=WORLD;g+=20){let a=M.w([g,-WORLD]),b=M.w([g,WORLD]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();a=M.w([-WORLD,g]);b=M.w([WORLD,g]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
  S.flocks.forEach((f,k)=>{const act=k===S.af,g=act&&rawStroke?rawStroke:f.ground;if(g.length<2)return;const col=act?'#2346d8':'#9aa2ab';
    ctx.strokeStyle=col;ctx.lineWidth=act?2.5:2;ctx.lineJoin='round';ctx.beginPath();g.forEach((q,i)=>{const w=M.w(q);i?ctx.lineTo(w[0],w[1]):ctx.moveTo(w[0],w[1])});ctx.stroke();
    const s=M.w(g[0]),e=M.w(g[g.length-1]);ctx.fillStyle=col;ctx.beginPath();ctx.arc(s[0],s[1],6,0,7);ctx.fill();ctx.strokeStyle=col;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(e[0],e[1],6,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle=col;ctx.font='600 12px Inter,sans-serif';ctx.fillText(String(k+1),s[0]+9,s[1]-8)});
  if(sim&&!rawStroke){const t=S.step;ctx.fillStyle='#16181b';for(let i=0;i<sim.N;i++){const o=(t*sim.N+i)*3;const w=M.w([sim.pos[o],sim.pos[o+2]]);ctx.fillRect(w[0]-1,w[1]-1,2,2)}
    if(sim.pred&&(sim.pred.PV[t*3]||sim.pred.PV[t*3+2])){const w=M.w([sim.pred.PP[t*3],sim.pred.PP[t*3+2]]);ctx.fillStyle='#d23c2a';ctx.beginPath();ctx.arc(w[0],w[1],4,0,7);ctx.fill()}
    ctx.strokeStyle='#16181b';ctx.lineWidth=1.5;for(const r of sim.roosts){if(r.wires)for(const w of r.wires){const a=M.w([w.a[0],w.a[2]]),b=M.w([w.b[0],w.b[2]]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
      else if(r.type==='roof'){const a=M.w([r.c[0]-r.lt[0]*r.len/2,r.c[2]-r.lt[2]*r.len/2]),b=M.w([r.c[0]+r.lt[0]*r.len/2,r.c[2]+r.lt[2]*r.len/2]);ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.lineWidth=1.5}}
    if(S.cam.mode==='fixed'){const c=camAt(t),e=M.w([c.eye[0],c.eye[2]]),tg=M.w([c.tg[0],c.tg[2]]);ctx.strokeStyle='#5d646c';ctx.setLineDash([4,4]);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(e[0],e[1]);ctx.lineTo(tg[0],tg[1]);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#5d646c';ctx.fillRect(e[0]-4,e[1]-4,8,8)}
    if(sim.wind.s>0){const d=sim.wind.d,x=M.ox+M.s-46,y=M.oy+40,L=26;ctx.strokeStyle='#2346d8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-d[0]*L,y-d[2]*L);ctx.lineTo(x+d[0]*L,y+d[2]*L);ctx.stroke();
      const hx=x+d[0]*L,hy=y+d[2]*L,an=Math.atan2(d[2],d[0]);ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx-9*Math.cos(an-.5),hy-9*Math.sin(an-.5));ctx.moveTo(hx,hy);ctx.lineTo(hx-9*Math.cos(an+.5),hy-9*Math.sin(an+.5));ctx.stroke();ctx.fillStyle='#2346d8';ctx.font='11px Inter,sans-serif';ctx.fillText('wind',x-12,y+L+14)}}
  for(const h of handles()){const w=M.w([h.x,h.z]);ctx.lineWidth=1.5;
    if(h.kind==='th'){const th=S.thermals[h.k];ctx.strokeStyle='#c98a00';ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(w[0],w[1],th.r/(2*WORLD)*M.s,0,7);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#c98a00';ctx.beginPath();ctx.arc(w[0],w[1],5,0,7);ctx.fill()}
    else if(h.kind==='dz'){ctx.fillStyle='#d23c2a';ctx.beginPath();ctx.moveTo(w[0],w[1]-8);ctx.lineTo(w[0]+7,w[1]+5);ctx.lineTo(w[0]-7,w[1]+5);ctx.closePath();ctx.fill()}
    else{ctx.fillStyle=h.kind==='sr'?'#16181b':'#fff';ctx.strokeStyle='#16181b';ctx.fillRect(w[0]-5,w[1]-5,10,10);ctx.strokeRect(w[0]-5,w[1]-5,10,10)}}
  hint(`Draw flock ${S.af+1}'s path from above (start near its hollow end dot to extend it). Drag the orange thermals, the square roost markers and the red startle point.`)}
function drawAlt(){const M=altMap(),f=AF();ctx.fillStyle='#fff';ctx.fillRect(M.pad,M.pad,M.w,M.h);
  ctx.strokeStyle='#eef0f2';ctx.fillStyle='#5d646c';ctx.font='11px Inter,sans-serif';ctx.lineWidth=1;
  for(let a=0;a<=200;a+=20){const y=M.y(a);ctx.beginPath();ctx.moveTo(M.pad,y);ctx.lineTo(M.pad+M.w,y);ctx.stroke();ctx.fillText(a,M.pad-26,y+4)}
  if(f.alt.length>1){ctx.beginPath();f.alt.forEach((a,i)=>{const x=M.x(i),y=M.y(a);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});
    ctx.lineTo(M.x(f.alt.length-1),M.y(0));ctx.lineTo(M.x(0),M.y(0));ctx.closePath();ctx.fillStyle='rgba(35,70,216,.08)';ctx.fill();
    ctx.beginPath();f.alt.forEach((a,i)=>{const x=M.x(i),y=M.y(a);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle='#2346d8';ctx.lineWidth=2.5;ctx.stroke()}
  ctx.fillStyle='#5d646c';ctx.fillText('start',M.pad,M.pad+M.h+16);ctx.fillText('end',M.pad+M.w-20,M.pad+M.h+16);
  hint(`Flock ${S.af+1}'s path unrolled left to right. Drag across to sketch its altitude.`)}
let birdsOnly=false;
function drawCam(){if(!sim)return;const B=frBox(),p=S.p,t=tView(),cam=dispCam(t);lastCam=cam;
  const vopt={cull:.25,birdPx:40000,birdsOnly};
  let fr=null;if(viewRequest(t,cam,vopt)){fr=VR}else{fr=frameStrokes(t,{...vopt,cam})}
  if(!fr){ctx.fillStyle=paperHex();ctx.fillRect(B.x,B.y,B.s,B.h);return}
  const c=fr.cam,ppm=B.s/p.sqmm;paperFill(ctx,B.x,B.y,B.s,B.h,ppm);
  const X=q=>B.x+q[0]*B.s,Y=q=>B.y+q[1]*B.s;
  if(p.guides&&!birdsOnly){ctx.lineWidth=1;ctx.strokeStyle=c.eye[1]>0?'#eceef0':'rgba(0,0,0,0)';
    const seg=(a,b)=>{const A=proj(c,a),Bq=proj(c,b);if(!A||!Bq)return;ctx.beginPath();ctx.moveTo(X(A),Y(A));ctx.lineTo(X(Bq),Y(Bq));ctx.stroke()};
    for(let g=-WORLD;g<=WORLD;g+=20){for(let h=-WORLD;h<WORLD;h+=20){seg([g,0,h],[g,0,h+20]);seg([h,0,g],[h+20,0,g])}}
    ctx.strokeStyle='rgba(35,70,216,.3)';ctx.lineWidth=1.5;for(const f of S.flocks){const P3=path3(f);for(let k=1;k<P3.length;k++)seg(P3[k-1],P3[k])}}
  const lwOf=k=>Math.max(.6,penWidth(k)/p.sqmm*B.s),lw=lwOf(0);ctx.lineCap='round';ctx.lineJoin='round';
  lastCenters=[];
  const layered=inkReal()||p.paperTex!=='smooth';let g=ctx;
  if(layered){g=inkLayer(cv.width,cv.height).getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);g.save();g.beginPath();g.rect(B.x,B.y,B.s,B.h);g.clip()}
  g.lineCap='round';g.lineJoin='round';
  for(const b of fr.birds){const path=()=>{g.beginPath();for(const l of b.lines){l.forEach((q,k)=>k?g.lineTo(X(q),Y(q)):g.moveTo(X(q),Y(q)))}};g.globalAlpha=b.ghost?.75:1;
    if(layered)inkStroke(g,path,S.pens[b.pen]||'#000',lwOf(b.pen),ppm,b.pen,false);else{g.strokeStyle=S.pens[b.pen]||'#000';g.lineWidth=lwOf(b.pen);path();g.stroke()}
    if(b.i>=0&&!b.ghost)lastCenters.push([X(b.c),Y(b.c),b.i])}
  g.globalAlpha=1;if(layered){g.restore();inkComposite(ctx,INK,B.x,B.y,ppm,DPR)}
  ctx.globalAlpha=1;
  // the bird being followed gets a faint blue ring in the editor (never plotted)
  if(S.cam.bird!=null&&S.cam.bird>=0&&!flying()){const fb=fr.birds.find(b=>b.i===S.cam.bird&&!b.ghost);if(fb&&fb.lines.length){let bb=[1e9,1e9,-1e9,-1e9];for(const l of fb.lines)for(const q of l){if(q[0]<bb[0])bb[0]=q[0];if(q[0]>bb[2])bb[2]=q[0];if(q[1]<bb[1])bb[1]=q[1];if(q[1]>bb[3])bb[3]=q[1]}const cx=X([(bb[0]+bb[2])/2,0]),cy=Y([0,(bb[1]+bb[3])/2]),r=Math.max(14,Math.hypot((bb[2]-bb[0])*B.s,(bb[3]-bb[1])*B.s)/2+8);
    ctx.save();ctx.strokeStyle='rgba(37,55,255,.55)';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.stroke();ctx.restore()}}
  ctx.fillStyle=css('--bed');ctx.globalAlpha=.86;ctx.beginPath();ctx.rect(0,0,VW,VH);ctx.rect(B.x,B.y+B.h,B.s,-B.h);ctx.fill('evenodd');ctx.globalAlpha=1;
  const m=p.innerMm/p.sqmm*B.s;ctx.strokeStyle='#9aa2ab';ctx.lineWidth=1;ctx.setLineDash([3,4]);ctx.strokeRect(B.x+m,B.y+m,B.s-2*m,B.h-2*m);ctx.setLineDash([]);
  if(p.border){ctx.strokeStyle=S.pens[0];ctx.lineWidth=lw;ctx.strokeRect(B.x,B.y,B.s,B.h)}
  if(sim.shape&&p.shapeOn&&t>=sim.shape.tS-70&&t<=sim.shape.tS+sim.shape.shH+60){ctx.fillStyle='#2537ff';ctx.font='600 11px Inter,sans-serif';ctx.fillText('shape forming',B.x+6,B.y-6)}
  const ek=editTarget();
  hint(painting?'Brush on: click a bird to paint it with the brush pen. Alt-click clears it.':ek?`Camera keys on: orbiting and zooming edit the key at step ${ek.t}.`:pickMode?'Click any bird to follow it. Esc to cancel.':'Drag to orbit · scroll to zoom · double-click a bird to follow it · , and . step to the next bird · F flies with it'+(S.cam.mode==='fixed'?' · shift-drag to pan':'')+'.')}
function hint(s){$('hint').textContent=s}
function updRead(){if(!sim)return;syncFollow();if(typeof realTick==='function')realTick();const fs=frameSteps(),k=fs.indexOf(S.step);$('read').textContent=`Step ${S.step} / ${sim.T-1}`+(k>=0?` · frame ${k+1}`:'');
  document.querySelectorAll('#strip button').forEach((b,j)=>b.classList.toggle('cur',fs[j]===S.step))}
function renderTicks(){if(!sim)return;$('ticks').innerHTML=frameSteps().map(s=>`<i style="left:${(s/(sim.T-1)*100).toFixed(2)}%"></i>`).join('')+(S.p.useKeys?S.keys.map(k=>`<i style="left:${(k.t/(sim.T-1)*100).toFixed(2)}%;background:#d23c2a;height:9px;top:-5px"></i>`).join(''):'')}

// ---------- pointer (draw, drag handles, orbit, pinch, paint)
let drag=null,pinch=null;const ptrs=new Map();
const pdist=()=>{const a=[...ptrs.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};
view.addEventListener('pointerdown',e=>{const r=view.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;try{view.setPointerCapture(e.pointerId)}catch(_){}ptrs.set(e.pointerId,{x,y});
  if(ptrs.size===2&&S.view==='cam'){pinch={d:pdist()};drag=null;return}
  if(ptrs.size>1)return;
  if(S.view==='top'){const M=topMap();
    for(const h of handles()){const w=M.w([h.x,h.z]);if(Math.hypot(w[0]-x,w[1]-y)<12){drag={k:'handle',h};return}}
    const w=M.inv(x,y),f=AF();let ext=false;if(f.ground.length){const e2=M.w(f.ground[f.ground.length-1]);ext=Math.hypot(e2[0]-x,e2[1]-y)<16}
    rawStroke=ext?f.ground.slice():[];rawStroke.push(w);drag={k:'top',ext}}
  else if(S.view==='alt'){const M=altMap(),f=AF(),i=M.ia(x);f.alt[i]=M.av(y);drag={k:'alt',li:i};dirty()}
  else if(S.view==='shape'){const P=padMap(),u=P.inv(x,y);const st={pts:[u],w:+$('padBrush').value/100,erase:padErase};S.shape.strokes.push(st);drag={k:'shape',st};shapeDirty()}
  else drag={k:'cam',x,y,sx:x,sy:y,moved:false,shift:e.shiftKey,alt:e.altKey}});
view.addEventListener('pointermove',e=>{const r=view.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(drag&&/top|alt|shape/.test(drag.k)){if(drag.px!=null)sndScratch(Math.hypot(x-drag.px,y-drag.py));drag.px=x;drag.py=y}if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x,y});
  if(pinch&&ptrs.size===2){const d=pdist();if(d>0){camZoom(pinch.d/d);pinch.d=d;interact();queueThumbs()}return}
  if(!drag)return;
  if(drag.k==='handle'){const M=topMap(),w=M.inv(x,y).map(v=>clamp(v,-WORLD,WORLD)),h=drag.h;
    if(h.kind==='th'){S.thermals[h.k].x=w[0];S.thermals[h.k].z=w[1]}else S.flocks[h.k][h.kind]={x:w[0],z:w[1]};drag.moved=true;dirty()}
  else if(drag.k==='top'){const M=topMap(),w=M.inv(x,y).map(v=>clamp(v,-WORLD,WORLD)),l=rawStroke[rawStroke.length-1];if(Math.hypot(w[0]-l[0],w[1]-l[1])>1.5)rawStroke.push(w);dirty()}
  else if(drag.k==='shape'){const u=padMap().inv(x,y),l=drag.st.pts[drag.st.pts.length-1];if(Math.hypot(u[0]-l[0],u[1]-l[1])>.004)drag.st.pts.push(u);shapeDirty()}
  else if(drag.k==='alt'){const M=altMap(),f=AF(),i=M.ia(x),a=M.av(y),li=drag.li,la=f.alt[li];const s=Math.sign(i-li)||1;for(let j=li;j!==i+s;j+=s){f.alt[j]=i===li?a:lerp(la,a,(j-li)/(i-li))}drag.li=i;dirty()}
  else{const dx=x-drag.x,dy=y-drag.y;if(Math.hypot(x-drag.sx,y-drag.sy)>4)drag.moved=true;drag.x=x;drag.y=y;if(!drag.moved)return;
    if(drag.shift&&S.cam.mode==='fixed'){const c=camAt(S.step),k=c.dist/frBox().s*1.1/c.f;S.cam.target=add(S.cam.target,add(mul(c.right,-dx*k),mul(c.up,dy*k)))}
    else{camOrbit(dx,dy);sndGust(Math.min(.12,(Math.abs(dx)+Math.abs(dy))*.004));drag.v=[dx,dy];drag.vt=performance.now()}interact();queueThumbs()}});
function endPtr(e){sndScratch0();ptrs.delete(e.pointerId);if(pinch){if(ptrs.size<2)pinch=null;drag=null;commit();return}
  if(!drag)return;const d=drag;drag=null;
  if(d.k==='handle'){if(d.moved){commit();queueSim()}}
  else if(d.k==='top'){const raw=rawStroke;rawStroke=null;let L=0;for(let k=1;k<raw.length;k++)L+=Math.hypot(raw[k][0]-raw[k-1][0],raw[k][1]-raw[k-1][1]);
    if(L>25){setGround(AF(),raw,true);commit();queueSim()}dirty()}
  else if(d.k==='alt'){smooth1(AF().alt,2,1);commit();queueSim();dirty()}
  else if(d.k==='shape'){commit();shapeDirty(true)}
  else if(!d.moved&&pickMode&&e.type==='pointerup'){let best=null,bd=30*30;for(const c of lastCenters){const q=(c[0]-d.x)**2+(c[1]-d.y)**2;if(q<bd){bd=q;best=c[2]}}if(best!=null){setPickMode(false);setFollow(best)}}
  else if(!d.moved&&painting&&e.type==='pointerup'){let best=null,bd=18*18;for(const c of lastCenters){const q=(c[0]-d.x)**2+(c[1]-d.y)**2;if(q<bd){bd=q;best=c[2]}}
    if(best!=null){if(d.alt)delete S.over[best];else S.over[best]=S.p.brushPen;commit();dirty();queueThumbs();stat()}}
  else if(d.moved){if(d.v&&performance.now()-d.vt<70&&!d.shift){spin=[d.v[0]*.6,d.v[1]*.6];anim()}commit()}}
view.addEventListener('pointerup',endPtr);view.addEventListener('pointercancel',endPtr);
view.addEventListener('wheel',e=>{if(S.view!=='cam')return;e.preventDefault();const d=e.deltaMode===1?e.deltaY*16:e.deltaY;zoomAcc=clamp(zoomAcc+d*.0016,-2.5,2.5);sndGust(Math.min(.3,Math.abs(d)*.002));anim()},{passive:false});

// ---------- views
function setView(v){S.view=v;if(RS_ON)syncVT();if(v!=='cam')setPickMode(false);document.querySelectorAll('.views button').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===v));dirty()}
document.querySelectorAll('.views button').forEach(b=>b.onclick=()=>setView(b.dataset.v));
$('views').addEventListener('click',e=>{const pt=e.target.dataset.p;interact();if(pt==null)return;camGlide(800);const k=editTarget();if(k){k.pitch=+pt;renderKeys()}else S.cam.pitch=+pt;setView('cam');commit();dirty();queueThumbs()});


// ---------- shape pad: draw or type what the flock should form
let padErase=false,shapeCache={key:'',tg:[],mask:null};
function padMap(){const s=Math.min(VW,VH)-70,ox=(VW-s)/2,oy=(VH-s)/2+16;return{s,ox,oy,inv:(x,y)=>[clamp((x-ox)/s,0,1),clamp((y-oy)/s,0,1)]}}
function shapeTargets(){const key=JSON.stringify(S.shape);if(shapeCache.key===key)return shapeCache;
  const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';
  if(S.shape.text){let fs=N*.5;g.font=`800 ${fs}px Syne, Inter, sans-serif`;const w=g.measureText(S.shape.text).width;fs=Math.min(fs,fs*N*.92/w);g.font=`800 ${fs}px Syne, Inter, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(S.shape.text,N/2,N/2)}
  for(const st of S.shape.strokes){g.globalCompositeOperation=st.erase?'destination-out':'source-over';g.strokeStyle='#000';g.lineWidth=st.w*N;g.beginPath();st.pts.forEach((q,k)=>k?g.lineTo(q[0]*N,q[1]*N):g.moveTo(q[0]*N,q[1]*N));if(st.pts.length===1)g.lineTo(st.pts[0][0]*N+.1,st.pts[0][1]*N);g.stroke()}
  g.globalCompositeOperation='source-over';const d=g.getImageData(0,0,N,N).data;let A=0;for(let i=3;i<d.length;i+=4)if(d[i]>128)A++;
  const tg=[];if(A>0){const step=Math.max(1,Math.sqrt(A/1600)),r=mulberry(7);for(let y=step/2;y<N;y+=step)for(let x=step/2;x<N;x+=step){const px=x+(r()-.5)*step*.8,py=y+(r()-.5)*step*.8,i=(Math.floor(py)*N+Math.floor(px))*4+3;if(d[i]>128)tg.push([px/N-.5,.5-py/N])}}
  shapeCache={key,tg,mask:c};return shapeCache}
let shT=0;function shapeDirty(final){dirty();if(final&&S.p.shapeOn){clearTimeout(shT);shT=setTimeout(queueSim,120)}}
function drawShape(){const P=padMap(),sc=shapeTargets();ctx.fillStyle='#fff';ctx.fillRect(P.ox,P.oy,P.s,P.s);
  ctx.strokeStyle='#eceef0';ctx.lineWidth=1;for(let k=1;k<8;k++){const v=P.ox+k/8*P.s,w=P.oy+k/8*P.s;ctx.beginPath();ctx.moveTo(v,P.oy);ctx.lineTo(v,P.oy+P.s);ctx.moveTo(P.ox,w);ctx.lineTo(P.ox+P.s,w);ctx.stroke()}
  ctx.globalAlpha=.13;ctx.drawImage(sc.mask,P.ox,P.oy,P.s,P.s);ctx.globalAlpha=1;
  ctx.fillStyle='#121417';for(const q of sc.tg)ctx.fillRect(P.ox+(q[0]+.5)*P.s-1,P.oy+(.5-q[1])*P.s-1,2,2);
  hint(S.p.shapeOn?`${sc.tg.length} target points. The flock forms this at ${S.p.shapeAt}% of its flight, facing the camera's current view.`:'Draw or type a shape, then switch on “Form the shape” in Flock → Shape.')}
$('padErase').onclick=()=>{padErase=!padErase;$('padErase').classList.toggle('on',padErase)};
$('padClear').onclick=()=>{S.shape={strokes:[],text:''};commit();shapeDirty(true)};
$('padStamp').onclick=()=>{S.shape.text=$('padText').value.trim().slice(0,14);commit();shapeDirty(true)};
$('goShape').onclick=()=>setView('shape');
$('padtools').addEventListener('pointerdown',e=>e.stopPropagation());

// double-click a bird or the falcon to follow it (the camera centres on it and can zoom right in); double-click empty sky or the badge to let go
function setFollow(i){camGlide(800);S.cam.bird=i;if(i!=null&&(S.cam.mode==='fit'||S.cam.mode==='chase'))S.p.framing=Math.max(S.p.framing,.6);syncCtl('framing');commit();dirty();queueThumbs();syncFollow()}
function syncFollow(){syncCamBar();const fal=S.cam.bird===-2&&sim&&sim.pred,on=(fal||S.cam.bird!=null&&S.cam.bird>=0&&sim&&S.cam.bird<sim.N)&&S.cam.mode!=='fixed';$('follow').classList.toggle('show',!!on);if(on)$('follow').textContent=fal?'Following the falcon  ✕':`Following bird ${S.cam.bird+1}  ✕`}
view.addEventListener('dblclick',e=>{if(S.view!=='cam'||painting)return;const r=view.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,bd=26*26;
  for(const c of lastCenters){const q=(c[0]-x)**2+(c[1]-y)**2;if(q<bd){bd=q;best=c[2]}}
  if(sim&&sim.pred&&S.p.predator>0){const c=camAt(S.step),q=S.step*3,pc=proj(c,[sim.pred.PP[q],sim.pred.PP[q+1],sim.pred.PP[q+2]]);if(pc){const B=frBox(),fx=B.x+pc[0]*B.s,fy=B.y+pc[1]*B.s,d2=(fx-x)**2+(fy-y)**2;if(d2<Math.min(bd,30*30)){best=-2}}}
  if(best!=null)setFollow(best);else if(S.cam.bird!=null)setFollow(null)});
$('follow').addEventListener('click',()=>setFollow(null));$('follow').addEventListener('pointerdown',e=>e.stopPropagation());
