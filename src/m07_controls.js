// ---------- undo / redo across everything
let undoS=[],redoS=[],lastSnap='',cmT=0;
const snap=()=>JSON.stringify(project());
function commit(){if(RS_ON)updResets();const s=snap();if(s===lastSnap)return;if(lastSnap){undoS.push(lastSnap);if(undoS.length>80)undoS.shift()}redoS=[];lastSnap=s;save();updUndo()}
const commitSoon=()=>{clearTimeout(cmT);cmT=setTimeout(commit,400)};
function undo(){clearTimeout(cmT);const cur=snap();if(cur!==lastSnap){undoS.push(lastSnap);lastSnap=cur}if(!undoS.length)return;redoS.push(lastSnap);lastSnap=undoS.pop();applyProject(JSON.parse(lastSnap));queueSim();updUndo()}
function redo(){if(!redoS.length)return;undoS.push(lastSnap);lastSnap=redoS.pop();applyProject(JSON.parse(lastSnap));queueSim();updUndo()}
function updUndo(){$('undo').disabled=!undoS.length;$('redo').disabled=!redoS.length}
$('undo').onclick=undo;$('redo').onclick=redo;

// ---------- control tabs
document.querySelectorAll('.ptabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.ptabs button').forEach(x=>x.setAttribute('aria-selected',x===b));
  document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.dataset.pane===b.dataset.p))});

// ---------- generated controls
const SIMK=new Set(SCHEMA.filter(s=>s.sim).map(s=>s.k).concat(CHECKS.filter(s=>s.sim).map(s=>s.k),['form','seed','roostType','takeoffMode']));
const FITK=new Set(['paper','orient','fitPaper','titleOn','cols','frames','layout','aspect','gapMm','sheetMm']);
const fmtv=(s,v)=>s.fmt?s.fmt(v):(s.st<1?(+v).toFixed(2):v);
const mkCheck=(s,before)=>{const w=document.createElement('label');w.className='chk';w.innerHTML=`<input type="checkbox" id="c-${s.k}"> ${s.l}`;const g=$('g-'+s.g);if(before)g.insertBefore(w,before);else g.appendChild(w);$('c-'+s.k).onchange=e=>{S.p[s.k]=e.target.checked;onChange(s.k)}};
CHECKS.filter(c=>c.first).forEach(c=>mkCheck(c,$('g-'+c.g).querySelector('.row,.pair,p,.btns')?.nextSibling||null));
SCHEMA.forEach(s=>{const w=document.createElement('div');w.className='row';
  w.innerHTML=`<label for="c-${s.k}">${s.l}</label><output id="o-${s.k}"></output><input type="range" id="c-${s.k}" min="${s.min}" max="${s.max}" step="${s.st}">`;
  $('g-'+s.g).appendChild(w);$('c-'+s.k).oninput=e=>{S.p[s.k]=+e.target.value;$('o-'+s.k).textContent=fmtv(s,S.p[s.k]);onChange(s.k)};
  CHECKS.filter(c=>c.after===s.k).forEach(c=>mkCheck(c))});
CHECKS.filter(c=>!c.after&&!c.first).forEach(c=>mkCheck(c));
for(const[id,k]of Object.entries(SELS))$(id).onchange=e=>{S.p[k]=e.target.value;onChange(k)};
$('camflock').onchange=e=>{S.p.camFlock=+e.target.value;onChange('camFlock')};
$('penup').onchange=e=>{S.p.penUp=e.target.value;onChange('penUp')};$('pendown').onchange=e=>{S.p.penDown=e.target.value;onChange('penDown')};
$('title').oninput=e=>{S.p.title=e.target.value;onChange('title')};
function syncCtl(k){const s=SCHEMA.find(x=>x.k===k);if(s){$('c-'+k).value=S.p[k];$('o-'+k).textContent=fmtv(s,S.p[k])}const c=CHECKS.find(x=>x.k===k);if(c)$('c-'+k).checked=!!S.p[k]}
function syncAll(){SCHEMA.forEach(s=>syncCtl(s.k));CHECKS.forEach(s=>syncCtl(s.k));for(const[id,k]of Object.entries(SELS))$(id).value=S.p[k];
  $('cammode').value=S.cam.mode;$('penup').value=S.p.penUp;$('pendown').value=S.p.penDown;$('title').value=S.p.title;$('padText').value=S.shape.text||'';renderFlocks();renderPens();renderKeys();if(RS_ON)syncVT()}
function fitPaper(){if(S.p.paper!=='free'&&S.p.fitPaper){S.p.sqmm=fitFrameWidth();syncCtl('sqmm')}}
function onChange(k){commitSoon();if(FITK.has(k))fitPaper();
  if(SIMK.has(k)){if(k==='thermals'||k==='spread'&&S.thermals.length)autoThermals();queueSim()}
  else{if(k==='aspect'||k==='paper')R.resetScene();renderTicks();dirty();queueThumbs();stat()}}
$('cammode').onchange=e=>{const m=e.target.value;camGlide(800);if(sim){const c=camAt(S.step);if(m==='fixed'){S.cam.target=c.tg;S.cam.dist=c.dist}else if(S.cam.mode==='chase')S.cam.yaw=c.yaw}
  if(m==='chase')S.cam.yaw=0;S.cam.mode=m;onChange('cam')};
$('reroll').onclick=()=>{S.p.seed=Math.floor(Math.random()*1e6);onChange('seed')};

// ---------- flocks
const spOpts=(sel,none)=>(none?`<option value="">${none}</option>`:'')+Object.keys(SPNAMES).filter(k=>k!=='falcon').map(k=>`<option value="${k}" ${k===sel?'selected':''}>${SPNAMES[k]}</option>`).join('');
const penOpts=sel=>S.pens.map((c,k)=>`<option value="${k}" ${k===sel?'selected':''}>Pen ${k+1} · ${(PENLIB[(S.penInfo[k]||{}).m]||PENLIB.custom).n}</option>`).join('');
function renderFlocks(){if(typeof syncSpecies==='function'&&$('spGrid').children.length)syncSpecies();const f=AF();
  $('flockchips').innerHTML=S.flocks.map((g,k)=>`<button class="btn" data-f="${k}" aria-pressed="${k===S.af}">${k+1} · ${g.count} ${SPNAMES[g.species].toLowerCase()}s${g.mix?' + '+SPNAMES[g.mix].toLowerCase()+'s':''}</button>`).join('')+
    (S.flocks.length<4?'<button class="btn" data-add="1">+ Flock</button>':'')+(S.flocks.length>1?'<button class="btn" data-del="1">Remove</button>':'');
  $('f-count').value=f.count;$('fo-count').textContent=f.count;$('f-species').innerHTML=spOpts(f.species);$('f-mix').innerHTML=spOpts(f.mix,'None');$('f-mixPct').value=f.mixPct;$('fo-mixPct').textContent=f.mixPct+'%';
  $('f-pen').innerHTML=penOpts(Math.min(f.pen,S.pens.length-1));
  $('camflock').innerHTML='<option value="0">All flocks</option>'+S.flocks.map((_,k)=>`<option value="${k+1}">Flock ${k+1}</option>`).join('');$('camflock').value=Math.min(S.p.camFlock,S.flocks.length)}
$('flockchips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.f!=null){S.af=+b.dataset.f;renderFlocks();dirty();return}
  if(b.dataset.add){const f=newFlock({count:Math.min(150,AF().count),species:AF().species,pen:Math.min(S.flocks.length+1,S.pens.length-1)});defaultPath(f,S.flocks.length);S.flocks.push(f);S.af=S.flocks.length-1}
  if(b.dataset.del){S.flocks.splice(S.af,1);S.af=Math.max(0,S.af-1);S.p.camFlock=0;S.over={}}
  renderFlocks();commit();queueSim()});
$('f-count').oninput=e=>{AF().count=+e.target.value;$('fo-count').textContent=AF().count;S.over={};renderFlocks();commitSoon();queueSim()};
$('f-species').onchange=e=>{AF().species=e.target.value;renderFlocks();commit();queueSim()};
$('f-mix').onchange=e=>{AF().mix=e.target.value;renderFlocks();commit();queueSim()};
$('f-mixPct').oninput=e=>{AF().mixPct=+e.target.value;$('fo-mixPct').textContent=AF().mixPct+'%';commitSoon();queueSim()};
$('f-pen').onchange=e=>{AF().pen=+e.target.value;onChange('pens')};
{const b=document.createElement('div');b.className='btns';b.innerHTML='<button class="btn" id="resetroost">Reset roost positions</button>';$('g-roost').appendChild(b);
  $('resetroost').onclick=()=>{for(const f of S.flocks){f.sr=f.er=f.dz=null}commit();queueSim()}}
function applyPreset(key){const pr=PRESETS[key];if(!pr)return;camGlide(900);S.preset=key;S.cam.bird=null;Object.assign(S.p,pr.p);S.cam.pitch=pr.pitch;if(pr.yaw!=null)S.cam.yaw=pr.yaw;if(pr.pens){S.pens=pr.pens.slice();S.penInfo=pr.penInfo.map(x=>({...x}))}S.over={};
  S.flocks=pr.f.map((o,k)=>{const old=S.flocks[k],f=newFlock({...o,pen:k===0?0:Math.min(k+1,S.pens.length-1)});if(old&&old.ground.length){f.ground=old.ground;f.alt=old.alt}else defaultPath(f,k);return f});
  if(pr.shapeText!=null)S.shape={strokes:[],text:pr.shapeText};
  S.af=0;if(S.p.thermals)autoThermals();else S.thermals=[];fitPaper();syncAll();commit();queueSim()}

// ---------- pens: colour + real pen model (sets the line width everywhere)
function renderPens(){$('pens').innerHTML=S.pens.map((c,k)=>{const m=(S.penInfo[k]||{m:'micron03'}).m;return`<div class="pen"><b>${k+1}</b><input type="color" value="${c}" data-k="${k}" aria-label="Pen ${k+1} colour">
  <select data-m="${k}" aria-label="Pen ${k+1} model">${Object.entries(PENLIB).map(([id,v])=>`<option value="${id}" ${id===m?'selected':''}>${v.n}</option>`).join('')}</select>
  <output>${penWidth(k).toFixed(2)} mm</output>${S.pens.length>1?`<button class="btn" data-del="${k}" aria-label="Remove pen ${k+1}">×</button>`:'<span></span>'}</div>`}).join('')+
  (S.penInfo.some(i=>i.m==='custom')?'':'')+`<div class="row"><label for="c-penW">Custom width</label><output id="o-penW">${S.p.penW.toFixed(2)} mm</output><input type="range" id="c-penW" min=".1" max="2" step=".05" value="${S.p.penW}"></div>`;
  $('c-penW').oninput=e=>{S.p.penW=+e.target.value;$('o-penW').textContent=S.p.penW.toFixed(2)+' mm';renderPensWidths();onChange('penW')};
  const ROLES=[['accentPen','Accent birds'],['brushPen','Paint brush'],['scenePen','Scenery & wires'],['boldPen','Bold (near birds)'],['nearPen','Depth: near'],['midPen','Depth: middle'],['farPen','Depth: far']];
  $('roles').innerHTML=ROLES.map(([k,l])=>`<div><label for="r-${k}">${l}</label><select id="r-${k}" data-role="${k}">${S.pens.map((c,j)=>`<option value="${j}" ${S.p[k]===j?'selected':''}>Pen ${j+1}</option>`).join('')}</select></div>`).join('');
  renderFlocks()}
const renderPensWidths=()=>document.querySelectorAll('.pen output').forEach((o,k)=>o.textContent=penWidth(k).toFixed(2)+' mm');
$('pens').addEventListener('input',e=>{const k=e.target.dataset.k;if(e.target.type==='color'){S.pens[k]=e.target.value;onChange('pens')}});
$('pens').addEventListener('change',e=>{const k=e.target.dataset.m;if(k!=null){S.penInfo[k]={m:e.target.value};renderPensWidths();renderFlocks();onChange('pens')}});
$('roles').addEventListener('change',e=>{const k=e.target.dataset.role;if(k){S.p[k]=+e.target.value;onChange('pens')}});
$('pens').addEventListener('click',e=>{const d=e.target.dataset.del;if(d==null)return;const k=+d;S.pens.splice(k,1);S.penInfo.splice(k,1);
  const fix=v=>v===k?0:v>k?v-1:v;for(const r of['accentPen','brushPen','scenePen','boldPen','nearPen','midPen','farPen'])S.p[r]=fix(S.p[r]);for(const f of S.flocks)f.pen=fix(f.pen);
  for(const i in S.over){if(S.over[i]===k)delete S.over[i];else if(S.over[i]>k)S.over[i]--}renderPens();onChange('pens')});
$('addpen').onclick=()=>{if(S.pens.length>=8)return;const pal=['#8a8f94','#c4c8cc','#e0a100','#1f8a5b','#8a3fd1'];S.pens.push(pal[(S.pens.length-3+pal.length)%pal.length]);S.penInfo.push({m:'micron01'});renderPens();onChange('pens')};
{const b=document.createElement('div');b.className='btns';b.innerHTML='<button class="btn" id="brush">Paint birds by clicking</button><button class="btn" id="clearpaint">Clear painted</button>';$('g-col').appendChild(b);
  $('brush').onclick=()=>{painting=!painting;$('brush').classList.toggle('on',painting);if(painting)setView('cam');dirty()};
  $('clearpaint').onclick=()=>{S.over={};onChange('over')}}

// ---------- camera keys
const deg=r=>Math.round(r*180/Math.PI);
function renderKeys(){if(!$('keys'))return;$('keys').innerHTML=S.keys.map((k,j)=>`<div class="item"><span class="mono">#${k.t} · ${deg(k.yaw)}° · ${deg(k.pitch)}° · ${S.cam.mode==='fit'||S.cam.mode==='chase'?'×'+k.framing.toFixed(2):Math.round(k.dist)}</span>
  <button class="btn" data-go="${j}">Go</button><button class="btn" data-up="${j}" title="Replace with the base view">Set</button><button class="btn" data-rm="${j}" aria-label="Remove key">×</button></div>`).join('')||'<p class="note">No keys yet.</p>';renderTicks()}
$('addkey').onclick=()=>{if(!sim)return;const v=keyView(S.step),k={t:S.step,yaw:v.yaw,pitch:v.pitch,dist:v.dist,framing:v.framing,roll:v.roll,fov:v.fov};
  S.keys=S.keys.filter(x=>x.t!==k.t);S.keys.push(k);S.keys.sort((a,b)=>a.t-b.t);if(!S.p.useKeys){S.p.useKeys=true;syncCtl('useKeys')}renderKeys();commit();dirty();queueThumbs()};
$('clearkeys').onclick=()=>{S.keys=[];renderKeys();commit();dirty();queueThumbs()};
$('keys').addEventListener('click',e=>{const d=e.target.dataset;
  if(d.go!=null)goStep(S.keys[+d.go].t);
  else if(d.up!=null){const k=S.keys[+d.up],v=baseView();Object.assign(k,{yaw:v.yaw,pitch:v.pitch,dist:v.dist,framing:v.framing,roll:v.roll,fov:v.fov});renderKeys();commit();dirty();queueThumbs()}
  else if(d.rm!=null){S.keys.splice(+d.rm,1);renderKeys();commit();dirty();queueThumbs()}});

// ---------- variations
let VARS=[];try{VARS=JSON.parse(localStorage.getItem('flockplotter_vars')||'[]')}catch(e){}
const saveVars=()=>{try{localStorage.setItem('flockplotter_vars',JSON.stringify(VARS))}catch(e){msg('Variations could not be stored in this browser.')}};
function renderVars(){$('vars').innerHTML=VARS.map((v,j)=>`<div class="item"><img alt="" src="${v.thumb}"><span>${v.name}</span><button class="btn" data-load="${j}">Load</button><button class="btn" data-rm="${j}" aria-label="Delete variation">×</button></div>`).join('')||'<p class="note">Saved looks appear here side by side.</p>'}
$('savevar').onclick=()=>{if(!sim)return;const ah=AH(),w=ah>1?Math.round(120/ah):120,h=Math.round(w*ah),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);
  drawLayers(g,clippedLayers(S.step,{res:3,maxPx:4000,sceneMaxPx:20000}),0,0,w,w/S.p.sqmm,S.p.border,ah);VARS.push({name:`Look ${VARS.length+1} · ${S.flocks.map(f=>SPNAMES[f.species]).join(', ')} · step ${S.step}`,thumb:c.toDataURL(),proj:project(),step:S.step});saveVars();renderVars()};
$('vars').addEventListener('click',e=>{const d=e.target.dataset;if(d.load!=null){const v=VARS[+d.load];applyProject(v.proj);S.step=v.step||0;commit();queueSim()}else if(d.rm!=null){VARS.splice(+d.rm,1);saveVars();renderVars()}});

// ---------- preset gallery: each card drawn with the real bird models
function iconBird(g,sp,x,y,s,ps,yaw,view,col){const W=1,F=orient([0,0,0],[Math.sin(yaw),0,Math.cos(yaw)],ps.bank||0,(ps.pe||0)*.5+(ps.fl||0)*.55),tw=l=>[F.r[0]*l[0]+F.u[0]*l[1]+F.f[0]*l[2],F.r[1]*l[0]+F.u[1]*l[1]+F.f[1]*l[2],F.r[2]*l[0]+F.u[2]*l[1]+F.f[2]*l[2]];
  const P=q=>view==='side'?[x+q[2]*s,y-q[1]*s,q[0]+10]:[x+q[0]*s,y-q[2]*s,q[1]+10];
  g.strokeStyle=col||'#121417';g.lineWidth=1.1;g.lineCap='round';g.lineJoin='round';g.beginPath();
  if(s<9){for(const pl of strokeGlyph(SPECIES[sp],W,ps,s<5?1:2)){pl.map(q=>P(tw(q))).forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]))}g.stroke();return}
  const m=birdMesh(SPECIES[sp],W,ps),PV=m.V.map(v=>P(tw(v))),r=rasterTrace(PV,m.T,m.T.map(()=>.5),2,{maxPx:20000,thr:.05,inner:true});
  for(const c of[...r.sil,...r.inner])c.pts.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));for(const lg of m.legs)lg.map(q=>P(tw(q))).forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}
function drawIcon(key,c){const g=c.getContext('2d'),W=c.width,H=c.height,r=mulberry(key.length*97+3),fl=(o)=>({ph:r()*6.28,gl:0,fd:0,fn:0,...o}),ink='#121417',red='#d23c2a';
  g.fillStyle='#fff';g.fillRect(0,0,W,H);g.strokeStyle=ink;g.lineWidth=1;const line=(pts)=>{g.beginPath();pts.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
  const blob=(cx,cy,rx,ry,n,hole)=>{for(let k=0;k<n;k++){let a=r()*6.28,d=Math.sqrt(r());if(hole&&d<.45)d=.45+r()*.55;const x=cx+Math.cos(a)*rx*d*(1+.25*Math.sin(a*3)),y=cy+Math.sin(a)*ry*d;iconBird(g,'starling',x,y,3+r()*2.5,fl(),r()*6.28,'below')}};
  const hills=(y)=>line(Array.from({length:41},(_,k)=>[k/40*W,y-10*Math.sin(k/40*7)-6*Math.sin(k/40*17)]));
  if(key==='murm')blob(W/2,H/2,W*.36,H*.3,110);
  if(key==='dusk'){line([[0,H*.78],[W,H*.78]]);hills(H*.78);g.beginPath();g.arc(W*.78,H*.72,9,Math.PI,0);g.stroke();for(let k=0;k<4;k++)line([[W*.6-k*8,H*.68+k*4],[W*.95+k*4,H*.68+k*4]]);blob(W*.4,H*.38,W*.28,H*.18,110)}
  if(key==='pure'){g.setLineDash([2,4]);g.beginPath();g.ellipse(W*.5,H*.86,W*.3,H*.06,0,0,6.28);g.stroke();g.setLineDash([]);blob(W*.32,H*.45,W*.16,H*.12,60);blob(W*.62,H*.5,W*.13,H*.1,45);iconBird(g,'falcon',W*.5,H*.28,26,fl({gl:1,fd:.6}),2.8,'below',red);
    g.strokeStyle=red;g.setLineDash([3,3]);line([[W*.62,H*.08],[W*.5,H*.28]]);g.setLineDash([]);g.strokeStyle=ink}
  if(key==='ball'){blob(W*.45,H*.52,W*.3,H*.32,130,true);iconBird(g,'falcon',W*.83,H*.25,30,fl({gl:1,fd:1}),2.3,'below',red)}
  if(key==='word'){const mc=document.createElement('canvas');mc.width=W;mc.height=H;const mg=mc.getContext('2d');mg.font=`800 ${H*.55}px Syne, Inter, sans-serif`;mg.textAlign='center';mg.textBaseline='middle';mg.fillText('FLOCK',W/2,H/2);const d=mg.getImageData(0,0,W,H).data;
    for(let k=0;k<1400;k++){const x=r()*W,y=r()*H;if(d[(Math.floor(y)*W+Math.floor(x))*4+3]>128)iconBird(g,'starling',x,y,3.2,fl(),r()*6.28,'below')}}
  if(key==='wire'){const wy=x=>H*.6+((x/W-.5)**2)*30;line(Array.from({length:21},(_,k)=>[k/20*W,wy(k/20*W)]));line(Array.from({length:21},(_,k)=>[k/20*W,wy(k/20*W)+14]));
    for(const x of[30,44,51,78,92,131,140,166])iconBird(g,'starling',x,wy(x)-7,16,fl({pe:1,gl:0}),r()<.25?-1.57:1.57,'side');for(let k=0;k<5;k++)iconBird(g,'starling',110+k*14,H*.2+r()*20,15,fl(),1.57+(r()-.5),'side')}
  if(key==='roof'){line([[W*.12,H*.92],[W*.12,H*.62],[W*.5,H*.42],[W*.88,H*.62],[W*.88,H*.92]]);line([[W*.8,H*.5],[W*.8,H*.38],[W*.84,H*.38],[W*.84,H*.58]]);
    for(const x of[.3,.38,.47,.6])iconBird(g,'pigeon',W*x,H*.42+Math.abs(x-.5)*H*.5-8,18,fl({pe:1,gl:0}),r()<.5?1.57:-1.57,'side');for(let k=0;k<5;k++)iconBird(g,'pigeon',W*(.2+k*.15),H*(.12+r()*.18),16,fl(),1.57+(r()-.5),'side')}
  if(key==='field'){line([[0,H*.62],[W,H*.62]]);hills(H*.62);for(let k=0;k<9;k++)line([[W*.5,H*.62],[W*(k/8*2-.5),H]]);for(let k=0;k<7;k++)iconBird(g,'lapwing',W*(.1+k*.13),H*(.25+r()*.2),18,fl(),1.57+(r()-.5)*.6,'side')}
  if(key==='v'){for(let k=0;k<9;k++){const s=k%2?1:-1,dd=Math.ceil(k/2);iconBird(g,'goose',W*.5+s*dd*18,H*.2+dd*16,24,fl({gl:k%3?0:1}),0,'below')}}
  if(key==='swal'){for(let k=0;k<6;k++){const x=W*(.12+k*.15),y=H*(.3+r()*.4),a=r()*6.28;g.setLineDash([2,3]);line([[x,y],[x-Math.sin(a)*24,y+Math.cos(a)*24]]);g.setLineDash([]);iconBird(g,'swallow',x,y,22,fl(),a,'below')}}
  if(key==='kettle'){for(let k=0;k<10;k++){const a=k*.9,rr=12+k*3.5;iconBird(g,'gull',W/2+Math.cos(a)*rr*1.6,H/2+Math.sin(a)*rr*.7,26,fl({gl:1}),a+1.57,'below')}}
  if(key==='two'){g.setLineDash([3,4]);line([[0,H*.85],[W,H*.15]]);line([[0,H*.15],[W,H*.85]]);g.setLineDash([]);blob(W*.3,H*.62,W*.14,H*.14,50);blob(W*.68,H*.62,W*.12,H*.13,40)}
  if(key==='mixed'){for(let k=0;k<9;k++)iconBird(g,k%4===1?'crow':'gull',W*(.12+(k%5)*.19),H*(.28+Math.floor(k/5)*.42)+r()*10,26,fl({gl:r()<.5?1:0}),r()*.6-.3,'below',k%4===1?red:ink)}}
function openGallery(){const gal=$('gal');if(!gal.children.length){gal.innerHTML=Object.entries(PRESETS).map(([k,v])=>`<button class="card" data-k="${k}"><canvas width="320" height="200"></canvas><div><strong>${v.name}</strong><small>${v.d}</small></div></button>`).join('');
    document.fonts.load('800 40px Syne').finally(()=>[...gal.children].forEach(b=>drawIcon(b.dataset.k,b.querySelector('canvas'))));
    gal.addEventListener('click',e=>{const b=e.target.closest('.card');if(!b)return;applyPreset(b.dataset.k);closeOverlays()})}
  $('gallery').classList.add('show');$('closeGallery').focus()}
function closeOverlays(){$('gallery').classList.remove('show');if($('plotview').classList.contains('show'))closePlot()}
$('openGallery').onclick=openGallery;$('closeGallery').onclick=closeOverlays;
$('gallery').addEventListener('click',e=>{if(e.target.id==='gallery')closeOverlays()});

