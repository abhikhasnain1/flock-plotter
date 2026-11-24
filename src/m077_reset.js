// ---------- reset to defaults: per slider, per section, per view, and for the whole project
// "Default" means the values of the preset last picked (or the app's own defaults if none was picked).
const DEF_PENS=['#121417','#d23c2a','#2537ff'];
const curPreset=()=>PRESETS[S.preset]||null;
const DEFP=()=>({...BASE,...(curPreset()?.p||{})});
const defFlock=k=>{const pr=curPreset(),o=pr?pr.f[k]||pr.f[pr.f.length-1]:{};return newFlock({count:250,species:'starling',mix:'',mixPct:10,...o,pen:k===0?0:Math.min(k+1,S.pens.length-1)})};
const defCam=()=>{const pr=curPreset();return{mode:'fit',yaw:pr&&pr.yaw!=null?pr.yaw:.7,pitch:pr?pr.pitch:-.55,dist:160,target:[0,50,0],bird:null}};
const defPens=()=>{const pr=curPreset();return pr&&pr.pens?{pens:pr.pens.slice(),penInfo:pr.penInfo.map(x=>({...x}))}:{pens:DEF_PENS.slice(),penInfo:DEF_PENS.map(()=>({m:'micron03'}))}};
const same=(a,b)=>typeof a==='number'&&typeof b==='number'?Math.abs(a-b)<1e-9:JSON.stringify(a)===JSON.stringify(b);
const defName=()=>curPreset()?`the “${curPreset().name}” preset`:'the defaults';
function defAlt(f,k){const n=f.ground.length;return f.ground.map((_,i)=>{const t=i/(n-1||1);return k%2?55+25*Math.sin(t*Math.PI*1.1+1):40+38*Math.sin(t*Math.PI*1.3)})}

// which state each section owns
const SEC_EXTRA={
  'g-flocks':{flock:['count','mix','mixPct']},
  'g-roles':{p:['accentPen','brushPen','scenePen','boldPen','nearPen','midPen','farPen']},
  'g-pens':{pens:1,p:['penW']},
  'g-cam':{cam:1,p:['camFlock']},
  'g-keys':{keys:1},
  'g-paper':{p:['title']},
  'g-plot':{p:['penUp','penDown']},
  'g-roost':{roost:1},
};
function secKeys(sec){const g=sec.id.slice(2),ks=new Set();
  SCHEMA.forEach(s=>{if(s.g===g)ks.add(s.k)});CHECKS.forEach(s=>{if(s.g===g)ks.add(s.k)});
  for(const[id,k]of Object.entries(SELS))if(sec.contains($(id)))ks.add(k);
  (SEC_EXTRA[sec.id]?.p||[]).forEach(k=>ks.add(k));return[...ks]}
const camKeys=['mode','yaw','pitch','dist','target','bird'];
function secDirty(sec){const D=DEFP(),x=SEC_EXTRA[sec.id]||{};
  if(secKeys(sec).some(k=>!same(S.p[k],D[k])))return true;
  if(x.flock){const df=defFlock(S.af);if(x.flock.some(k=>!same(AF()[k],df[k])))return true}
  if(x.pens){const dp=defPens();if(!same(S.pens,dp.pens)||!same(S.penInfo.map(i=>i.m),dp.penInfo.map(i=>i.m)))return true}
  if(x.cam){const dc=defCam();if(camKeys.some(k=>!same(S.cam[k]??null,dc[k]??null)))return true}
  if(x.keys&&S.keys.length)return true;
  if(x.roost&&S.flocks.some(f=>f.sr||f.er||f.dz))return true;
  return false}
function resetSec(sec){const D=DEFP(),x=SEC_EXTRA[sec.id]||{};let simNeeded=false;
  for(const k of secKeys(sec)){S.p[k]=D[k];if(SIMK.has(k))simNeeded=true}
  if(x.flock){const df=defFlock(S.af);x.flock.forEach(k=>AF()[k]=df[k]);S.over={};simNeeded=true}
  if(x.pens){const dp=defPens();S.pens=dp.pens;S.penInfo=dp.penInfo;const n=S.pens.length;for(const r of SEC_EXTRA['g-roles'].p)S.p[r]=Math.min(S.p[r],n-1);for(const f of S.flocks)f.pen=Math.min(f.pen,n-1);for(const i in S.over)if(S.over[i]>=n)delete S.over[i]}
  if(x.cam)Object.assign(S.cam,defCam());
  if(x.keys)S.keys=[];
  if(x.roost){for(const f of S.flocks)f.sr=f.er=f.dz=null;simNeeded=true}
  if(sec.id==='g-weather')autoThermals();
  if(sec.id==='g-shape'||sec.id==='g-frames'||sec.id==='g-paper')fitPaper();
  afterReset(simNeeded,`${sec.closest('details').querySelector('h2').textContent} reset to ${defName()}.`)}
function afterReset(simNeeded,text){R.resetScene();syncAll();commit();if(simNeeded)queueSim();else{renderTicks();dirty();queueThumbs();stat()}toast(text)}

// per-slider reset buttons (↺ next to the value; double-clicking the slider does the same)
const ROWDEF={'f-count':()=>[AF().count,defFlock(S.af).count],'f-mixPct':()=>[AF().mixPct,defFlock(S.af).mixPct]};
function rowState(inp){const id=inp.id;if(ROWDEF[id])return ROWDEF[id]();const k=id.slice(2);if(!(k in S.p))return null;return[S.p[k],DEFP()[k]]}
function resetRow(inp){const id=inp.id,s=SCHEMA.find(x=>'c-'+x.k===id);
  if(id==='f-count'){AF().count=defFlock(S.af).count;S.over={};renderFlocks();commit();queueSim()}
  else if(id==='f-mixPct'){AF().mixPct=defFlock(S.af).mixPct;renderFlocks();commit();queueSim()}
  else{const k=id.slice(2);S.p[k]=DEFP()[k];if(s)syncCtl(k);else if(k==='penW'){renderPens()}if(k==='thermals'||k==='spread')autoThermals();onChange(k);commit()}
  updResets()}
function decorate(){document.querySelectorAll('aside .row').forEach(row=>{const inp=row.querySelector('input[type=range]');if(!inp||row.querySelector('.rs')||!rowState(inp))return;
  const b=document.createElement('button');b.type='button';b.className='rs';b.textContent='↺';
  const lab=row.querySelector('label')?.textContent||'this';b.title=`Reset ${lab.toLowerCase()} to its default`;b.setAttribute('aria-label',b.title);
  b.onclick=()=>resetRow(inp);row.querySelector('output').after(b);inp.addEventListener('dblclick',()=>resetRow(inp));row.classList.add('hasrs')})}
// per-section reset buttons in the section headers
document.querySelectorAll('aside details').forEach(d=>{const sec=d.querySelector('.sec[id]');if(!sec||['g-real','g-species','g-vars','g-proj'].includes(sec.id))return;
  const b=document.createElement('button');b.type='button';b.className='sreset';b.textContent='Reset';b.title='Reset this section to its default values';
  b.onclick=e=>{e.preventDefault();e.stopPropagation();resetSec(sec)};d.querySelector('summary h2').after(b);d._rs=b;d._sec=sec});
let rsT=0;function updResets(){cancelAnimationFrame(rsT);rsT=requestAnimationFrame(()=>{decorate();
  document.querySelectorAll('aside .rs').forEach(b=>{const st=rowState(b.parentElement.querySelector('input[type=range]'));b.classList.toggle('on',!!st&&!same(+st[0],+st[1]))});
  document.querySelectorAll('aside details').forEach(d=>{if(d._rs)d._rs.classList.toggle('on',secDirty(d._sec))});
  $('vtReset').classList.toggle('vis',vtDirty())})}
document.querySelector('aside').addEventListener('input',updResets);document.querySelector('aside').addEventListener('change',updResets);document.querySelector('aside').addEventListener('click',()=>setTimeout(updResets,0));

// view tools: reset the path, the altitude profile or the camera
function vtDirty(){return S.view==='top'||S.view==='alt'}
function syncVT(){const lab={top:`Reset flock ${S.af+1}'s path`,alt:`Reset flock ${S.af+1}'s altitude`}[S.view];$('vtReset').textContent=lab||'';$('viewtools').classList.toggle('show',!!lab);updResets()}
$('vtReset').onclick=()=>{const f=AF(),k=S.af;
  if(S.view==='top'){defaultPath(f,k);f.sr=f.er=f.dz=null;if(S.p.thermals)autoThermals();afterReset(true,`Flock ${k+1}'s path reset.`)}
  else if(S.view==='alt'){f.alt=defAlt(f,k);afterReset(true,`Flock ${k+1}'s altitude reset.`)}
  else{Object.assign(S.cam,defCam());afterReset(false,'Camera reset.')}};
$('viewtools').addEventListener('pointerdown',e=>e.stopPropagation());
document.querySelectorAll('.views button').forEach(b=>b.addEventListener('click',syncVT));

// whole project: header menu
function projDirty(){const D=DEFP();return Object.keys(D).some(k=>!same(S.p[k],D[k]))||[...document.querySelectorAll('aside details')].some(d=>d._sec&&secDirty(d._sec))||S.flocks.length!==(curPreset()?curPreset().f.length:1)}
function resetSettings(){const keep=S.p.seed;Object.assign(S.p,DEFP());S.p.seed=keep;const dp=defPens();S.pens=dp.pens;S.penInfo=dp.penInfo;S.over={};
  S.flocks.forEach((f,k)=>{const df=defFlock(k);f.count=df.count;f.species=df.species;f.mix=df.mix;f.mixPct=df.mixPct;f.pen=df.pen});
  Object.assign(S.cam,defCam());if(S.p.thermals)autoThermals();else S.thermals=[];fitPaper();afterReset(true,`Settings reset to ${defName()}.`)}
function startOver(){S.preset=null;Object.assign(S.p,BASE);const dp=defPens();S.pens=dp.pens;S.penInfo=dp.penInfo;S.over={};S.flocks=[newFlock({})];defaultPath(S.flocks[0],0);S.af=0;
  S.thermals=[];S.keys=[];S.shape={strokes:[],text:''};Object.assign(S.cam,defCam());afterReset(true,'Started over.')}
$('resetAll').onclick=e=>{e.stopPropagation();const m=$('resetMenu');m.classList.toggle('show');if(m.classList.contains('show')){const r=$('resetAll').getBoundingClientRect(),w=Math.min(290,innerWidth-24);m.style.width=w+'px';m.style.top=(r.bottom+6)+'px';m.style.left=Math.max(12,Math.min(r.right-w,innerWidth-w-12))+'px';$('rmSet').querySelector('small').textContent=`Back to ${defName()}. Keeps your paths, shape and camera keys.`;$('rmSet').focus()}};
$('rmSet').onclick=()=>{$('resetMenu').classList.remove('show');resetSettings()};
$('rmAll').onclick=()=>{$('resetMenu').classList.remove('show');startOver()};
document.addEventListener('click',e=>{if(!e.target.closest('#resetMenu'))$('resetMenu').classList.remove('show')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('resetMenu').classList.remove('show')});

let toastT=0;function toast(s){const t=$('toast');t.innerHTML=`${s} <b>Ctrl+Z</b> to undo.`;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),3200)}
var RS_ON=true;syncVT();
