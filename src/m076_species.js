// ---------- species picker: animated square previews of every bird model, plus a large viewer for the selected one
const SPDESC={starling:'Short, pointed, triangular wings and a short square tail. Fast, buzzy wingbeats broken by short glides.',
 goose:'Long neck, broad wings and slow, deep beats. Flies in lines and V-shapes.',
 swallow:'Narrow swept-back wings and a deeply forked tail. Long glides between quick flicks.',
 gull:'Long wings bent at the wrist into a shallow M. Glides and soars more than it flaps.',
 falcon:'Pointed wings and a longer tail. Folds its wings tight to stoop at high speed.',
 crow:'Broad wings with separated "finger" primaries at the tips. Steady, rowing beats.',
 pigeon:'Pointed wings, a stocky body and fast clipped beats. Claps its wings on take-off.',
 lapwing:'Broad, rounded wingtips and a loose, floppy, tumbling flight.'};
const SPV={lastBig:0,state:'auto',yaw:.65,elev:.32,drag:null,t0:performance.now(),cache:{},cachePen:'',lastSmall:0,autoIx:0};
const spKeys=()=>Object.keys(SPECIES);
function spPen(){return S.pens[Math.min(AF().pen|0,S.pens.length-1)]||'#121417'}
function drawLinesOn(g,lines,W,H,col,lw){g.fillStyle='#fff';g.fillRect(0,0,W,H);g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';g.lineJoin='round';g.beginPath();
  for(const l of lines)l.forEach((q,k)=>k?g.lineTo(q[0]*W,q[1]*H):g.moveTo(q[0]*W,q[1]*H));g.stroke()}
function buildSpeciesUI(){
  $('spGrid').innerHTML=spKeys().map(k=>`<button class="spcard" role="option" data-sp="${k}" aria-selected="false"><canvas width="168" height="168"></canvas><span>${SPNAMES[k]}</span></button>`).join('');
  $('spGrid').onclick=e=>{const b=e.target.closest('.spcard');if(!b)return;const k=b.dataset.sp;if(AF().species!==k){AF().species=k;renderFlocks();commit();queueSim()}syncSpecies()};
  $('spStates').innerHTML=[['auto','Auto'],...Object.entries(PREVIEW_STATES).map(([k,v])=>[k,v.l])].map(([k,l])=>`<button data-st="${k}" aria-pressed="${k===SPV.state}">${l}</button>`).join('');
  $('spStates').onclick=e=>{const b=e.target.closest('button');if(!b)return;SPV.state=b.dataset.st;SPV.t0=performance.now();[...$('spStates').children].forEach(x=>x.setAttribute('aria-pressed',x===b))};
  const cv=$('spBig');
  cv.addEventListener('pointerdown',e=>{SPV.drag=[e.clientX,e.clientY,SPV.yaw,SPV.elev];cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!SPV.drag)return;const d=SPV.drag;SPV.yaw=d[2]-(e.clientX-d[0])*.012;SPV.elev=clamp(d[3]+(e.clientY-d[1])*.01,-1.3,1.3)});
  cv.addEventListener('pointerup',()=>{SPV.drag=null});cv.addEventListener('pointercancel',()=>{SPV.drag=null});
  syncSpecies();requestAnimationFrame(speciesLoop)}
function syncSpecies(){const k=AF().species;[...$('spGrid').children].forEach(b=>b.setAttribute('aria-selected',b.dataset.sp===k));
  $('spName').textContent=SPNAMES[k];$('spFor').textContent=`flock ${S.af+1} · ${AF().count} birds`+(AF().mix?` · with ${SPNAMES[AF().mix].toLowerCase()}s`:'');
  $('spInfo').textContent=SPDESC[k]+' Wingbeats are shown slowed down. Drag the model to turn it.'}
// small cards: one wingbeat cycle per species, traced once and replayed
function smallFrames(k){const pen=spPen();if(SPV.cachePen!==pen){SPV.cache={};SPV.cachePen=pen}
  if(!SPV.cache[k]){const n=14,fr=[];for(let j=0;j<n;j++)fr.push(birdPreview(k,{ph:j/n*TAU,gl:0,fd:0,fn:0,pe:0,fl:0,pt:0},{yaw:.55,elev:.45,px:168,detail:4}));SPV.cache[k]=fr}
  return SPV.cache[k]}
function speciesLoop(now){requestAnimationFrame(speciesLoop);
  const pane=document.querySelector('[data-pane="birds"]');if(!pane||!pane.classList.contains('on')||document.hidden||!$('g-species').offsetParent)return;
  const k=SPV.sp||AF().species,sp=SPECIES[k],t=(now-SPV.t0)/1000;
  // big viewer (about 30 fps)
  if(now-(SPV.lastBig||0)>32){SPV.lastBig=now;
  let st=SPV.state;if(st==='auto'){const order=['flap','glide','bank','dive','flap','land','perch'];st=order[Math.floor(t/3.2)%order.length]}
  const S2=PREVIEW_STATES[st].f(t,sp),autoYaw=SPV.drag?0:t*.12;
  const cv=$('spBig'),g=cv.getContext('2d'),lines=birdPreview(k,S2.ps,{yaw:SPV.yaw+autoYaw,elev:SPV.elev,bank:S2.bank||0,pitch:S2.pitch||0,px:600,detail:Math.max(4,S.p.detail),fill:S.p.fillStyle,plumage:S.p.plumage,hatch:.012});
  drawLinesOn(g,lines,cv.width,cv.height,spPen(),2.2);
  g.fillStyle='#5b6369';g.font="500 20px 'JetBrains Mono',monospace";g.textAlign='right';g.fillText(PREVIEW_STATES[st].l.toLowerCase(),cv.width-20,36);g.textAlign='left';
  }
  // small cards at ~14 fps
  if(now-SPV.lastSmall>70){SPV.lastSmall=now;let budget=2;
    for(const b of $('spGrid').children){const kk=b.dataset.sp;if(!SPV.cache[kk]||SPV.cachePen!==spPen()){if(budget--<=0)continue}
      const fr=smallFrames(kk),j=Math.floor(now/1000*14*(SPECIES[kk].flapMul||1)*.55)%fr.length,c=b.querySelector('canvas');drawLinesOn(c.getContext('2d'),fr[j],c.width,c.height,spPen(),1.6)}}}
buildSpeciesUI();
