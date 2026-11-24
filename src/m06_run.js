// ---------- background workers: one simulates, one renders thumbnails and exports
const WSRC=`${CORE.toString()}
const R=CORE();let latestThumbs=0;
onmessage=e=>{const d=e.data;
  if(d.type==='sim'){const r=R.simulate(d.p,d.F,d.TH,d.X);r.id=d.id;r.type='sim';const tr=[r.pos.buffer,r.vel.buffer,r.PH.buffer,r.GL.buffer,r.BK.buffer,r.FD.buffer,r.FN.buffer,r.PE.buffer,r.FL.buffer,r.PT.buffer];if(r.pred)tr.push(r.pred.PP.buffer,r.pred.PV.buffer);postMessage(r,tr)}
  else if(d.type==='setSim')R.setSim(d.sim);
  else if(d.type==='view'){if(d.S)R.setS(d.S);const fr=R.frameStrokes(d.t,d.opt);let nP=0,nL=0;for(const b of fr.birds){nL+=b.lines.length;for(const l of b.lines)nP+=l.length}
    const xy=new Float32Array(nP*2),ll=new Int32Array(nL),bm=new Float32Array(fr.birds.length*6);let pi=0,li=0;
    fr.birds.forEach((b,k)=>{bm.set([b.i,b.pen,b.c[0],b.c[1],b.ghost?1:0,b.lines.length],k*6);for(const l of b.lines){ll[li++]=l.length;for(const q of l){xy[pi++]=q[0];xy[pi++]=q[1]}}});
    postMessage({type:'view',id:d.id,t:d.t,cam:fr.cam,xy,ll,bm},[xy.buffer,ll.buffer,bm.buffer])}
  else if(d.type==='render'){if(d.kind==='thumbs')latestThumbs=d.id;let k=0;
    const one=()=>{if(d.kind==='thumbs'&&d.id!==latestThumbs)return;if(k>=d.steps.length){postMessage({type:'done',id:d.id});return}
      R.setS(d.S);const L=R.clippedLayers(d.steps[k],d.opt);postMessage({type:'frame',id:d.id,k,L});k++;setTimeout(one,0)};one()}};`;
let simW=null,renW=null,jobId=0,WURL=null;const jobs=new Map();
try{const url=WURL=URL.createObjectURL(new Blob([WSRC],{type:'text/javascript'}));simW=new Worker(url);renW=new Worker(url);
  const onMsg=e=>{const d=e.data,j=jobs.get(d.id);if(!j)return;if(d.type==='sim'){jobs.delete(d.id);j.res(d)}else if(d.type==='frame'){j.out[d.k]=d.L;j.onFrame&&j.onFrame(d.k,d.L)}else if(d.type==='done'){jobs.delete(d.id);j.res(j.out)}};
  simW.onmessage=onMsg;renW.onmessage=onMsg;simW.onerror=renW.onerror=e=>{console.warn('worker error',e.message);simW=renW=null}}catch(e){simW=renW=null}
const snapS=()=>JSON.parse(JSON.stringify({...S,view:'',p:S.p}));
function simJob(args){if(!simW)return Promise.resolve(R.simulate(args.p,args.F,args.TH,args.X));const id=++jobId;return new Promise(res=>{jobs.set(id,{res});simW.postMessage({type:'sim',id,...args})})}
function renderJob(steps,opt,kind,onFrame){
  if(!renW){return new Promise(res=>{const out=[];let k=0;const one=()=>{if(k>=steps.length){res(out);return}out[k]=clippedLayers(steps[k],opt);onFrame&&onFrame(k,out[k]);k++;setTimeout(one,0)};one()})}
  const id=++jobId;return new Promise(res=>{jobs.set(id,{res,out:[],onFrame});renW.postMessage({type:'render',id,kind,steps,opt,S:snapS()})})}
const pushSim=r=>{if(renW)renW.postMessage({type:'setSim',sim:r});viewPoolSim(r)};

// ---------- live view: frames are drawn in a small pool of workers so orbiting, zooming and playback stay smooth at any zoom.
// Every frame is drawn at full quality (no draft pass), so nothing pops when you let go.
const VP=[];let vpSimVer=0,vpSVer=0,vpSKey='',vpReq=0,vpShown=0,VR=null,vpLastKey='';
function viewPoolSim(r){vpSimVer++;VR=null;if(!WURL)return;
  const bytes=r.N*r.T*56,cores=Math.max(1,(navigator.hardwareConcurrency||4)-2),want=Math.max(1,Math.min(4,cores,Math.floor(400e6/Math.max(1,bytes))));
  while(VP.length>want){VP.pop().w.terminate()}
  while(VP.length<want){const w=new Worker(WURL),o={w,busy:false,sv:-1};w.onmessage=e=>vpDone(o,e.data);w.onerror=()=>{o.dead=true};VP.push(o)}
  for(const o of VP){o.w.postMessage({type:'setSim',sim:r});o.simVer=vpSimVer;o.sv=-1;o.busy=false}}
function vpState(){const k=JSON.stringify({...S,view:'',cam:null});if(k!==vpSKey){vpSKey=k;vpSVer++}return vpSVer}
function viewRequest(t,cam,opt){if(!VP.length||VP.every(o=>o.dead))return false;const sv=vpState(),key=t+'|'+JSON.stringify(cam)+'|'+sv+'|'+JSON.stringify(opt)+'|'+vpSimVer;
  if(key===vpLastKey)return true;const o=VP.find(o=>!o.busy&&!o.dead);if(!o)return true;
  vpLastKey=key;o.busy=true;const id=++vpReq;o.w.postMessage({type:'view',id,t,opt:{...opt,cam},S:o.sv===sv?null:JSON.parse(vpSKey)});o.sv=sv;o.reqSim=vpSimVer;return true}
function vpDone(o,d){o.busy=false;if(d.type!=='view')return;if(o.reqSim===vpSimVer&&d.id>vpShown){vpShown=d.id;VR=unpackView(d)}dirty()}
function unpackView(d){const birds=[];let pi=0,li=0;for(let k=0;k<d.bm.length/6;k++){const b=d.bm.subarray(k*6,k*6+6),lines=[];for(let j=0;j<b[5];j++){const n=d.ll[li++],l=new Array(n);for(let q=0;q<n;q++){l[q]=[d.xy[pi],d.xy[pi+1]];pi+=2}lines.push(l)}
  birds.push({i:b[0],pen:b[1],c:[b[2],b[3]],ghost:!!b[4],lines})}return{cam:d.cam,birds,t:d.t}}
function simArgs(p){p=p||S.p;const sc=p.shapeOn?shapeTargets():null;
  return{p:JSON.parse(JSON.stringify(p)),F:S.flocks.map(f=>({pts:path3(f),count:f.count,species:f.species,mix:f.mix,mixPct:f.mixPct,sr:f.sr,er:f.er,dz:f.dz})),TH:S.thermals.map(t=>({...t})),
    X:sc&&sc.tg.length?{shape:{tg:sc.tg,at:p.shapeAt/100,hold:p.shapeHold,size:p.shapeSize,cam:{yaw:S.cam.yaw,pitch:S.cam.pitch,mode:S.cam.mode}}}:{}}}
let simTimer=0,simSeq=0;
function queueSim(){clearTimeout(simTimer);$('busy').classList.add('show');simTimer=setTimeout(runSim,150)}
async function runSim(){const my=++simSeq,r=await simJob(simArgs());if(my!==simSeq)return;acceptSim(r)}
function acceptSim(r){const first=!sim,f=sim?S.step/(sim.T-1):0;sim=r;TF=0;R.setSim(r);pushSim(r);
  $('step').max=sim.T-1;S.step=first?frameSteps()[0]:Math.round(f*(sim.T-1));if(S.step>=sim.T)S.step=0;$('step').value=S.step;
  for(const k of S.keys)k.t=Math.min(k.t,sim.T-1);
  $('busy').classList.remove('show');save();stat();renderThumbs();renderKeys();dirty()}
let thTimer=0;function queueThumbs(){clearTimeout(thTimer);thTimer=setTimeout(renderThumbs,260)}
function stat(){if(!sim)return;const p=S.p,sh=sheetSize(),sp=[...new Set(sim.spk)].map(s=>SPNAMES[s].toLowerCase()+'s').join(' + ');
  $('stat').innerHTML=`${S.flocks.length>1?S.flocks.length+' flocks · ':''}${sim.N} ${sp} · ${p.frames} frames · <span class="mono">${sh.w} × ${sh.h} mm</span>${p.paper!=='free'?' '+p.paper:''} · ${Object.keys(S.over).length} painted`}

// ---------- thumbnails (rendered in the worker, one frame at a time)
function drawLayers(g,layers,x0,y0,s,mmToPx,border,ah){g.lineCap='round';g.lineJoin='round';
  layers.forEach((ls,k)=>{g.strokeStyle=S.pens[k]||'#000';g.lineWidth=Math.max(.6,penWidth(k)*mmToPx);g.beginPath();for(const l of ls)l.forEach((q,j)=>j?g.lineTo(x0+q[0]*s,y0+q[1]*s):g.moveTo(x0+q[0]*s,y0+q[1]*s));g.stroke()});
  if(border){const lw=Math.max(.6,penWidth(0)*mmToPx);g.lineWidth=lw;g.strokeStyle=S.pens[0];g.strokeRect(x0+lw/2,y0+lw/2,s-lw,s*(ah||1)-lw)}}
function renderThumbs(){if(!sim)return;const st=$('strip'),fs=frameSteps(),ah=AH(),cw=Math.round(ah>1?176/ah:176),ch=Math.round(cw*ah);
  if(st.children.length!==fs.length||st.dataset.ah!==String(ah)){st.dataset.ah=ah;st.innerHTML=fs.map((_,k)=>`<button aria-label="Frame ${k+1}"><canvas width="${cw}" height="${ch}" style="width:${cw/2}px;height:${ch/2}px"></canvas><span>${k+1}</span></button>`).join('');
    [...st.children].forEach((b,k)=>b.onclick=()=>goStep(frameSteps()[k]))}
  renderTicks();updRead();
  renderJob(fs,{res:Math.min(S.p.res,4),maxPx:6000,sceneMaxPx:30000},'thumbs',(k,L)=>{const c=st.children[k]&&st.children[k].querySelector('canvas');if(!c)return;const g=c.getContext('2d');g.globalCompositeOperation='source-over';g.fillStyle=paperHex();g.fillRect(0,0,cw,ch);g.globalCompositeOperation='multiply';drawLayers(g,L,0,0,cw,cw/S.p.sqmm,S.p.border,ah);g.globalCompositeOperation='source-over'})}

// ---------- timeline
// time runs continuously: the view blends between simulated steps, so playback and scrubbing never snap
let TF=0;const tView=()=>S.step+TF;
function goTime(x){if(!sim)return;x=clamp(x,0,sim.T-1);S.step=Math.floor(x);TF=x-S.step;if(S.step>=sim.T-1){S.step=sim.T-1;TF=0}$('step').value=x;dirty()}
function goStep(s){goTime(Math.round(s))}
$('step').oninput=e=>{goTime(+e.target.value)};
$('step').onchange=()=>{queueThumbs()};
let playing=false,lastTick=0;const STEPS_PER_S=60;
function setPlay(on){playing=on;$('play').textContent=on?'Pause':'Play';$('play').classList.toggle('on',on);lastTick=0;if(on)requestAnimationFrame(tick);else dirty()}
$('play').onclick=()=>setPlay(!playing);
function tick(now){if(!playing||!sim)return;const dt=lastTick?Math.min(.1,(now-lastTick)/1000):0;lastTick=now;let x=tView()+dt*STEPS_PER_S*+$('pspeed').value;if(x>=sim.T-1)x=0;goTime(x);requestAnimationFrame(tick)}
document.addEventListener('keydown',e=>{const el=document.activeElement,tag=el.tagName;if((/INPUT|SELECT|TEXTAREA/.test(tag)&&el.type!=='range'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();return}
  if(e.key==='Escape'){closeOverlays();return}
  if(e.key===' '){e.preventDefault();setPlay(!playing)}
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(el.type==='range')return;e.preventDefault();goStep(S.step+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?10:1))}
  else if(e.key===']'||e.key==='['){const fs=frameSteps();const nx=e.key===']'?fs.find(s=>s>S.step):[...fs].reverse().find(s=>s<S.step);if(nx!=null)goStep(nx)}});

