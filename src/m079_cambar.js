// ---------- camera bar (top-left of the Camera view): what the camera follows, single-bird controls, fly with, birds only
let pickMode=false,flySaved=null;
function setPickMode(on){pickMode=on;$('cbPick').classList.toggle('on',on);view.classList.toggle('picking',on);dirty()}
const frameCentre=()=>{const B=frBox();return[B.x+B.s/2,B.y+B.h/2]};
function birdNearCentre(){const[cx,cy]=frameCentre();let best=null,bd=1e18;for(const c of lastCenters){const d=(c[0]-cx)**2+(c[1]-cy)**2;if(d<bd){bd=d;best=c[2]}}
  return best!=null?best:(sim?Math.floor(sim.N/2):0)}
function stepBird(dir){if(!sim)return;const cur=S.cam.bird!=null&&S.cam.bird>=0?lastCenters.find(c=>c[2]===S.cam.bird):null;
  if(!cur){setFollow(birdNearCentre());return}
  let best=null,bs=1e18;for(const c of lastCenters){if(c[2]===cur[2])continue;const dx=(c[0]-cur[0])*dir;if(dx<=2)continue;const sc=dx+Math.abs(c[1]-cur[1])*.6;if(sc<bs){bs=sc;best=c[2]}}
  if(best==null){/* nothing further that way: wrap to the far side */let far=null,fx=dir>0?1e9:-1e9;for(const c of lastCenters){if(dir>0?c[0]<fx:c[0]>fx){fx=c[0];far=c[2]}}best=far}
  if(best!=null)setFollow(best)}
function setFly(on){if(!sim)return;camGlide(900);
  if(on){flySaved={mode:S.cam.mode,framing:S.p.framing,pitch:S.cam.pitch};if(!(S.cam.bird!=null&&(S.cam.bird>=0||S.cam.bird===-2&&sim.pred)))S.cam.bird=birdNearCentre();
    S.cam.mode='chase';S.cam.yaw=0;S.p.framing=.32;S.cam.pitch=.1}
  else{const f=flySaved||{mode:'fit',framing:1,pitch:-.55};S.cam.mode=f.mode==='chase'?'fit':f.mode;S.p.framing=f.framing;S.cam.pitch=f.pitch;flySaved=null}
  syncCtl('framing');$('cammode').value=S.cam.mode;commit();queueThumbs();syncCamBar()}
const flying=()=>!!flySaved&&S.cam.mode==='chase';
function syncCamBar(){const cb=$('cambar');if(!cb)return;cb.classList.toggle('show',S.view==='cam'&&!!sim);
  const b=S.cam.bird,who=b===-2&&sim&&sim.pred?'falcon':b!=null&&b>=0?'bird':'flock';
  cb.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x.dataset.f===who));
  const hasF=!!(sim&&sim.pred&&S.p.predator>0);$('cbFalcon').disabled=!hasF;$('cbFalcon').title=hasF?'Follow the falcon':'Add a falcon in Flock → Behaviours first';
  $('cbBird').classList.toggle('show',who==='bird'||pickMode);$('cbName').textContent=who==='bird'?`Bird ${b+1}`:'Pick a bird';
  $('cbFly').classList.toggle('on',flying());$('cbFly').disabled=S.cam.mode==='fixed';$('cbOnly').classList.toggle('on',birdsOnly);
  if(flySaved&&S.cam.mode!=='chase')flySaved=null}
document.querySelectorAll('#cambar [data-f]').forEach(x=>x.onclick=()=>{const f=x.dataset.f;setPickMode(false);
  if(f==='flock'){if(flying())setFly(false);setFollow(null)}
  else if(f==='falcon'){setFollow(-2)}
  else{if(S.cam.bird!=null&&S.cam.bird>=0)return;setFollow(birdNearCentre())}
  syncCamBar()});
$('cbPrev').onclick=()=>stepBird(-1);$('cbNext').onclick=()=>stepBird(1);
$('cbPick').onclick=()=>{setPickMode(!pickMode);syncCamBar()};
$('cbFly').onclick=()=>setFly(!flying());
$('cbOnly').onclick=()=>{birdsOnly=!birdsOnly;syncCamBar();dirty()};
$('cbReset').onclick=()=>{camGlide(800);if(flySaved)flySaved=null;Object.assign(S.cam,defCam());$('cammode').value=S.cam.mode;setPickMode(false);commit();queueThumbs();syncCamBar();toast('Camera reset.')};
$('cambar').addEventListener('pointerdown',e=>e.stopPropagation());$('cambar').addEventListener('dblclick',e=>e.stopPropagation());$('cambar').addEventListener('wheel',e=>e.stopPropagation());
document.addEventListener('keydown',e=>{const el=document.activeElement;if(/INPUT|SELECT|TEXTAREA/.test(el.tagName)&&el.type!=='range')return;if(e.ctrlKey||e.metaKey||e.altKey||S.view!=='cam')return;
  if(e.key===','||e.key==='<')stepBird(-1);else if(e.key==='.'||e.key==='>')stepBird(1);else if(e.key==='b'||e.key==='B'){birdsOnly=!birdsOnly;syncCamBar();dirty()}
  else if(e.key==='f'||e.key==='F')setFly(!flying());else if(e.key==='Escape'&&pickMode){setPickMode(false);syncCamBar()}});
