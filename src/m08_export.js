// ---------- export
const f2=v=>+v.toFixed(2);
const today=()=>new Date().toISOString().slice(0,10);
function layerSVG(layers,ox,oy,s){return layers.map((ls,k)=>!ls.length?'':`<g inkscape:groupmode="layer" id="pen${k+1}" inkscape:label="${k+1} ${S.pens[k]} ${(PENLIB[(S.penInfo[k]||{}).m]||PENLIB.custom).n}" fill="none" stroke="${S.pens[k]}" stroke-width="${penWidth(k)}" stroke-linecap="round" stroke-linejoin="round">`+
  ls.map(l=>`<path d="M${l.map(q=>f2(ox+q[0]*s)+' '+f2(oy+q[1]*s)).join(' L')}"/>`).join('')+'</g>').join('')}
function svgDoc(w,h,body){return`<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}">${S.p.svgBg?`<rect width="${w}" height="${h}" fill="#fff"/>`:''}${body}</svg>`}
function rectSVG(rects,label,dash){const p=S.p,h=penWidth(0)/2;return`<g inkscape:groupmode="layer" id="${label.replace(/\s/g,'-')}" inkscape:label="${S.pens.length+1} ${label}" fill="none" stroke="${S.pens[0]}" stroke-width="${dash?.2:penWidth(0)}"${dash?' stroke-dasharray="2 2"':''}>`+rects.map(r=>`<rect x="${f2(r[0]+h)}" y="${f2(r[1]+h)}" width="${f2(r[2]-2*h)}" height="${f2(r[3]-2*h)}"/>`).join('')+'</g>'}
const frameSVG=L=>{const p=S.p,fh=f2(p.sqmm*AH());return svgDoc(p.sqmm,fh,layerSVG(L,0,0,p.sqmm)+(p.border?rectSVG([[0,0,p.sqmm,fh]],'border'):''))};
function pngBlob(wmm,hmm,paint){const p=S.p,k=p.dpi/25.4,c=document.createElement('canvas');c.width=Math.round(wmm*k);c.height=Math.round(hmm*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);paint(g,k);return new Promise(r=>c.toBlob(r,'image/png'))}
function drawMM(g,mm,s){g.lineCap='round';g.lineJoin='round';mm.forEach((ls,k)=>{g.strokeStyle=S.pens[k]||'#000';g.lineWidth=penWidth(k)*s;g.beginPath();for(const l of ls)l.forEach((v,j)=>j?g.lineTo(v[0]*s,v[1]*s):g.moveTo(v[0]*s,v[1]*s));g.stroke()})}
async function renderAllFrames(steps,label){steps=steps||frameSteps();return renderJob(steps,{},'export',k=>msg(`${label||'Rendering frame'} ${k+1} of ${steps.length}…`))}
function sheetSVG(mm,sh,pos){const p=S.p;return svgDoc(sh.w,sh.h,layerSVG(mm,0,0,1)+(p.border?rectSVG(pos.map(q=>[q[0],q[1],p.sqmm,sh.fh]),'border'):''))}
async function sheetPNG(mm,sh,pos){const p=S.p;return pngBlob(sh.w,sh.h,(g,s)=>{drawMM(g,mm,s);if(p.border){g.lineWidth=penWidth(0)*s;g.strokeStyle=S.pens[0];for(const q of pos)g.strokeRect(q[0]*s,q[1]*s,p.sqmm*s,sh.fh*s)}})}
const fmtStats=s=>`${(s.down/1000).toFixed(1)} m of ink, ${(s.up/1000).toFixed(1)} m pen-up travel, ${s.lifts.toLocaleString()} pen lifts, ${s.pens} pen${s.pens>1?'s':''} · about ${s.sec>5400?(s.sec/3600).toFixed(1)+' h':Math.round(s.sec/60)+' min'} of plotting`;
// ---------- export targets: files go into a ZIP, or straight into a folder the user picks (no archive to extract or unblock)
function zipSink(){const z=new JSZip();return{file:(n,d)=>z.file(n,d),finish:()=>z.generateAsync({type:'blob'})}}
function listSink(){const files=[];return{file:(n,d)=>files.push([n,d]),finish:async()=>files}}
const canFolder=()=>{try{return typeof window.showDirectoryPicker==='function'&&window.self===window.top}catch(e){return false}};
let exportDir=null;
async function pickDir(){if(exportDir){try{if(await exportDir.queryPermission({mode:'readwrite'})==='granted'||await exportDir.requestPermission({mode:'readwrite'})==='granted')return exportDir}catch(e){}}
  exportDir=await window.showDirectoryPicker({id:'flock-exports',mode:'readwrite',startIn:'documents'});return exportDir}
async function writeFolder(root,name,files){let dir=name,k=1;while(true){try{await root.getDirectoryHandle(dir);dir=`${name} (${++k})`}catch(e){break}}
  const top=await root.getDirectoryHandle(dir,{create:true});let n=0;
  for(const[path,data]of files){const parts=path.split('/'),fn=parts.pop();let d=top;for(const part of parts)d=await d.getDirectoryHandle(part,{create:true});
    const fh=await d.getFileHandle(fn,{create:true}),w=await fh.createWritable();await w.write(data instanceof Blob?data:new Blob([data]));await w.close();if(++n%8===0)msg(`Writing files… ${n} of ${files.length}`)}
  return dir}
// pick the folder first (it needs the click), then render; falls back to a ZIP where folders aren't available
async function exportTo(name,build){if(canFolder()){let root;try{root=await pickDir()}catch(e){if(e&&e.name==='AbortError'){msg('Export cancelled.');return}root=null}
    if(root){const files=await build(listSink());msg('Writing files…');const dir=await writeFolder(root,name,files);msg(`Saved ${files.length} files to the folder “${dir}”.`);return}}
  if(!zipOK())return;const b=await build(zipSink());msg('Saving…');const ok=await saveFile(name+'.zip',b);msg(ok?'ZIP ready.'+zipTip():'Save cancelled.')}
const zipTip=()=>/Windows/.test(navigator.userAgent)?' On Windows, right-click the ZIP, choose Properties and tick Unblock before extracting it.':'';
async function buildZip(zip){zip=zip||zipSink();const p=S.p,fs=frameSteps(),pad=n=>String(n).padStart(2,'0'),sh=sheetSize(),all=await renderAllFrames(fs);
  for(let k=0;k<fs.length;k++){zip.file(`frames-svg/frame_${pad(k+1)}.svg`,frameSVG(all[k]));
    zip.file(`frames-png/frame_${pad(k+1)}.png`,await pngBlob(p.sqmm,sh.fh,(g,s)=>drawLayers(g,all[k],0,0,p.sqmm*s,s,p.border,AH())))}
  const pos=sheetPos(fs.length),mm=sheetLayers(all,pos,{date:today(),edition:''}),stats=plotStats(mm);
  zip.file('sheet.svg',sheetSVG(mm,sh,pos));msg('Rendering sheet…');zip.file('sheet.png',await sheetPNG(mm,sh,pos));
  if(p.zipPlot){zip.file('plotter/sheet.gcode',gcode(mm,sh.w,sh.h));zip.file('plotter/sheet.hpgl',hpgl(mm,sh.h))}
  if(p.zipFlip){const pages=await flipPages();pages.forEach((pg,k)=>zip.file(`flipbook/page_${pad(k+1)}.svg`,pg))}
  if(p.zipBlend){msg('Writing the Blender script…');zip.file('blender/flock_plotter.py',blenderPy())}
  zip.file('project.json',JSON.stringify(project(),null,1));
  zip.file('README.txt',`Flock Plotter export\nSeed ${p.seed}. ${S.flocks.map((f,k)=>`Flock ${k+1}: ${f.count} ${f.species}${f.mix?' with '+f.mixPct+'% '+f.mix:''}`).join('. ')}.\n${fs.length} frames at steps ${fs.join(', ')}.\nFrame ${p.sqmm} x ${f2(sh.fh)} mm (${p.aspect}). Sheet ${sh.w} x ${sh.h} mm${p.paper!=='free'?' ('+p.paper+' '+p.orient+')':''}.\nPens: ${S.pens.map((c,k)=>`${k+1}=${c} ${(PENLIB[(S.penInfo[k]||{}).m]||PENLIB.custom).n} ${penWidth(k)} mm`).join('; ')}.\nSheet estimate: ${fmtStats(stats)} at ${p.drawSpeed} mm/s down and ${p.travelSpeed} mm/s up.\nSVG layers: one per pen; borders and cut lines in their own last layers.\n${p.zipPlot?'plotter/: G-code (pen up "'+p.penUp+'", pen down "'+p.penDown+'", M0 pauses for each pen change) and HPGL (40 units/mm).\n':''}${p.zipFlip?'flipbook/: A4 pages of numbered cards; cut on the dashed lines, stack in order and bind on the left.\n':''}${p.zipBlend?'blender/flock_plotter.py: run in Blender (Scripting tab) to rebuild the flock as animated 3D birds.\n':''}`);
  $('est').textContent='Sheet: '+fmtStats(stats)+'.';return zip.finish()}
async function flipPages(){const fs=frameSteps(S.p.flipN),all=await renderAllFrames(fs,'Flip-book frame');return flipLayout(all).map(P=>svgDoc(210,297,layerSVG(P.mm,0,0,1)+rectSVG(P.cuts,'cut lines',true)))}
function blenderPy(opt){const data=JSON.stringify(blenderData(opt));
  return`# Flock Plotter -> Blender. Open the Scripting tab, open this file and press Run Script.
# Builds one animated bird per flock member (location, rotation and wingbeat shape keys) in a new collection; one Blender frame per simulation step.
import bpy, json
DATA = r'''${data}'''
D = json.loads(DATA)
frames = D['frames']
col = bpy.data.collections.new('Flock Plotter')
bpy.context.scene.collection.children.link(col)
def fcurve_set(action, path, index, values):
    fc = action.fcurves.new(path, index=index)
    fc.keyframe_points.add(len(values))
    co = []
    for f, v in zip(frames, values):
        co += [f, v]
    fc.keyframe_points.foreach_set('co', co)
    for kp in fc.keyframe_points:
        kp.interpolation = 'LINEAR'
    fc.update()
for b in D['birds']:
    m = D['meshes'][b['sp']]
    me = bpy.data.meshes.new('bird_%d' % b['i'])
    me.from_pydata([tuple(v) for v in m['v']], [], [tuple(f) for f in m['f']])
    me.update()
    ob = bpy.data.objects.new('bird_%d' % b['i'], me)
    col.objects.link(ob)
    ob.shape_key_add(name='Basis', from_mix=False)
    for name in ('up', 'down'):
        sk = ob.shape_key_add(name=name, from_mix=False)
        for j, v in enumerate(m[name]):
            sk.data[j].co = v
    ob.scale = (b['w'], b['w'], b['w'])
    ob.rotation_mode = 'QUATERNION'
    K = b['k']
    try:
        ob.animation_data_create()
        act = bpy.data.actions.new('bird_%d' % b['i'])
        ob.animation_data.action = act
        for i in range(3):
            fcurve_set(act, 'location', i, [k[i] for k in K])
        for i in range(4):
            fcurve_set(act, 'rotation_quaternion', i, [k[3 + i] for k in K])
        keys = ob.data.shape_keys
        keys.animation_data_create()
        ka = bpy.data.actions.new('wings_%d' % b['i'])
        keys.animation_data.action = ka
        fcurve_set(ka, 'key_blocks["up"].value', 0, [max(0.0, k[7]) for k in K])
        fcurve_set(ka, 'key_blocks["down"].value', 0, [max(0.0, -k[7]) for k in K])
    except Exception:
        ob.animation_data_clear()
        ob.data.shape_keys.animation_data_clear()
        up = ob.data.shape_keys.key_blocks['up']
        dn = ob.data.shape_keys.key_blocks['down']
        for f, k in zip(frames, K):
            ob.location = k[0:3]
            ob.keyframe_insert('location', frame=f)
            ob.rotation_quaternion = k[3:7]
            ob.keyframe_insert('rotation_quaternion', frame=f)
            up.value = max(0.0, k[7])
            up.keyframe_insert('value', frame=f)
            dn.value = max(0.0, -k[7])
            dn.keyframe_insert('value', frame=f)
sc = bpy.context.scene
sc.frame_start = frames[0]
sc.frame_end = frames[-1]
print('Flock Plotter: created %d birds over %d frames' % (len(D['birds']), frames[-1] - frames[0] + 1))
`}
// a numbered edition: same settings, new seed per sheet
async function exportEditions(zip){zip=zip||zipSink();const p=S.p,n=p.editions|0,base=p.seed,cur=sim,titleWas=p.titleOn,pad=k=>String(k).padStart(2,'0');p.titleOn=true;fitPaper();
  try{for(let e=0;e<n;e++){msg(`Edition ${e+1} of ${n}: simulating…`);const pe={...p,seed:base+e},r=await simJob(simArgs(pe));pushSim(r);R.setSim(r);
      const fs=frameSteps(),pS=p.seed;p.seed=base+e;const all=await renderAllFrames(fs,`Edition ${e+1} of ${n}: frame`);const sh=sheetSize(),pos=sheetPos(fs.length),mm=sheetLayers(all,pos,{date:today(),edition:`${e+1}/${n}`});
      zip.file(`edition_${pad(e+1)}_of_${pad(n)}.svg`,sheetSVG(mm,sh,pos));zip.file(`png/edition_${pad(e+1)}_of_${pad(n)}.png`,await sheetPNG(mm,sh,pos));if(p.zipPlot)zip.file(`plotter/edition_${pad(e+1)}.gcode`,gcode(mm,sh.w,sh.h));p.seed=pS}}
  finally{p.titleOn=titleWas;fitPaper();R.setSim(cur);pushSim(cur)}
  zip.file('project.json',JSON.stringify(project(),null,1));return zip.finish()}
async function saveFile(name,data){
  const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));a.download=name;document.body.appendChild(a);a.click();a.remove();return true}
function msg(s){$('msg').textContent=s;const st=$('est');if(s&&/…$/.test(s))st.textContent=s}
const busyBtn=async(id,fn)=>{if(!sim)return;$(id).disabled=true;try{await fn()}catch(e){msg('Export failed: '+(e.message||e.code||e))}$(id).disabled=false};
const zipOK=()=>{if(typeof JSZip==='undefined'){msg('The ZIP library did not load. Reload the page and try again.');return false}return true};
$('export').onclick=()=>busyBtn('export',()=>exportTo(`flock_seed${S.p.seed}_${S.p.frames}f`,buildZip));
$('exportZip').onclick=()=>busyBtn('exportZip',async()=>{if(!zipOK())return;const b=await buildZip(zipSink());msg('Saving…');const ok=await saveFile(`flock_seed${S.p.seed}_${S.p.frames}f.zip`,b);msg(ok?'ZIP ready.'+zipTip():'Save cancelled.')});
$('estimate').onclick=()=>busyBtn('estimate',async()=>{const all=await renderAllFrames(),s=plotStats(sheetLayers(all,sheetPos(all.length),{date:today()}));$('est').textContent='Sheet: '+fmtStats(s)+'.';msg('')});
$('savecur').onclick=()=>busyBtn('savecur',async()=>{const ok=await saveFile(`flock_step${S.step}.svg`,frameSVG(clippedLayers(S.step)));msg(ok?'SVG saved.':'Save cancelled.')});
$('saveflip').onclick=()=>busyBtn('saveflip',()=>exportTo(`flock_flipbook_${S.p.flipN}f`,async z=>{const pages=await flipPages();pages.forEach((pg,k)=>z.file(`page_${String(k+1).padStart(2,'0')}.svg`,pg));return z.finish()}));
$('saveblend').onclick=()=>busyBtn('saveblend',async()=>{msg('Writing the Blender script…');await new Promise(r=>setTimeout(r));const ok=await saveFile('flock_plotter.py',blenderPy());msg(ok?'Blender script saved. Run it from Blender’s Scripting tab.':'Save cancelled.')});
$('saveEd').onclick=()=>busyBtn('saveEd',()=>exportTo(`flock_edition_of_${S.p.editions}`,exportEditions));

// ---------- plot preview: replays the pen's real path and timing
let PVS=null,pvRaf=0;const pvc=$('pvc'),pvx=pvc.getContext('2d');
async function openPlot(){if(!sim)return;$('plotview').classList.add('show');$('pvInfo').textContent='Rendering the sheet…';
  const all=await renderAllFrames(),pos=sheetPos(all.length),mm=sheetLayers(all,pos,{date:today()}),sh=sheetSize(all.length),p=S.p,ops=[];let t=0,cur=[0,0],pens=0;
  mm.forEach((ls,k)=>{if(!ls.length)return;if(pens++)t+=25;for(const l of ls){const tu=Math.hypot(l[0][0]-cur[0],l[0][1]-cur[1])/p.travelSpeed+.3,cl=[0];for(let j=1;j<l.length;j++)cl.push(cl[j-1]+Math.hypot(l[j][0]-l[j-1][0],l[j][1]-l[j-1][1]));
    const op={k,l,cl,from:cur,t0:t+tu};t=op.t0+cl[cl.length-1]/p.drawSpeed;op.t1=t;ops.push(op);cur=l[l.length-1]}});
  PVS={mm,sh,ops,T:t,time:0,shown:0,playing:false,base:null};sizePV();pvDraw();$('pvInfo').textContent=`${ops.length.toLocaleString()} strokes · ${pens} pen${pens>1?'s':''} · pen changes pause 25 s`}
function sizePV(){const w=pvc.parentElement,d=Math.min(2,devicePixelRatio||1);pvc.width=w.clientWidth*d;pvc.height=w.clientHeight*d;if(PVS){PVS.base=document.createElement('canvas');PVS.base.width=pvc.width;PVS.base.height=pvc.height;PVS.ink=document.createElement('canvas');PVS.ink.width=pvc.width;PVS.ink.height=pvc.height;PVS.shown=0;PVS.drawnTo=-1}}
const fmtT=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
function pvDraw(){const P=PVS;if(!P||!P.base)return;const W=pvc.width,H=pvc.height,sc=Math.min((W-40)/P.sh.w,(H-40)/P.sh.h),ox=(W-P.sh.w*sc)/2,oy=(H-P.sh.h*sc)/2,b=P.base.getContext('2d'),X=q=>ox+q[0]*sc,Y=q=>oy+q[1]*sc;
  const ik=P.ink.getContext('2d');
  if(P.time<P.drawnTo||P.shown===0){b.clearRect(0,0,W,H);paperFill(b,ox,oy,P.sh.w*sc,P.sh.h*sc,sc);ik.clearRect(0,0,W,H);P.shown=0}
  ik.lineCap='round';ik.lineJoin='round';
  while(P.shown<P.ops.length&&P.ops[P.shown].t1<=P.time){const o=P.ops[P.shown++];inkStroke(ik,()=>{ik.beginPath();o.l.forEach((q,j)=>j?ik.lineTo(X(q),Y(q)):ik.moveTo(X(q),Y(q)))},S.pens[o.k],Math.max(.7,penWidth(o.k)*sc),sc,o.k,false)}
  P.drawnTo=P.time;pvx.clearRect(0,0,W,H);pvx.drawImage(P.base,0,0);
  if(!P.comp){P.comp=document.createElement('canvas')}if(P.comp.width!==W||P.comp.height!==H){P.comp.width=W;P.comp.height=H}
  const cg=P.comp.getContext('2d');cg.clearRect(0,0,W,H);cg.drawImage(P.ink,0,0);inkComposite(pvx,P.comp,ox,oy,sc,1);pvx.globalCompositeOperation='multiply';
  const o=P.ops[P.shown];let head=o?o.from:null;
  if(o&&P.time>=o.t0){const d=(P.time-o.t0)*S.p.drawSpeed;pvx.strokeStyle=S.pens[o.k];pvx.lineWidth=Math.max(.7,penWidth(o.k)*sc);pvx.beginPath();pvx.moveTo(X(o.l[0]),Y(o.l[0]));let j=1;for(;j<o.l.length&&o.cl[j]<=d;j++)pvx.lineTo(X(o.l[j]),Y(o.l[j]));
    if(j<o.l.length){const f=(d-o.cl[j-1])/((o.cl[j]-o.cl[j-1])||1),q=[lerp(o.l[j-1][0],o.l[j][0],f),lerp(o.l[j-1][1],o.l[j][1],f)];pvx.lineTo(X(q),Y(q));head=q}else head=o.l[o.l.length-1];pvx.stroke()}
  else if(o){pvx.globalCompositeOperation='source-over';const f=clamp(1-(o.t0-P.time)/Math.max(.01,o.t0-(P.shown?P.ops[P.shown-1].t1:0)),0,1);head=[lerp(o.from[0],o.l[0][0],f),lerp(o.from[1],o.l[0][1],f)];pvx.setLineDash([4,4]);pvx.strokeStyle='rgba(255,61,31,.7)';pvx.lineWidth=1.2;pvx.beginPath();pvx.moveTo(X(o.from),Y(o.from));pvx.lineTo(X(o.l[0]),Y(o.l[0]));pvx.stroke();pvx.setLineDash([])}
  pvx.globalCompositeOperation='source-over';if(head){pvx.fillStyle='#ff3d1f';pvx.beginPath();pvx.arc(X(head),Y(head),5*(devicePixelRatio||1),0,7);pvx.fill()}
  $('pvTime').textContent=`${fmtT(P.time)} / ${fmtT(P.T)}${o?' · pen '+(o.k+1):''}`;$('pvScrub').value=Math.round(P.time/P.T*1000)}
function pvLoop(ts){if(!PVS||!PVS.playing)return;const dt=PVS.last?Math.min(.1,(ts-PVS.last)/1000):0;PVS.last=ts;PVS.time=Math.min(PVS.T,PVS.time+dt*+$('pvSpeed').value);pvDraw();if(PVS.time>=PVS.T){PVS.playing=false;$('pvPlay').textContent='Play';return}pvRaf=requestAnimationFrame(pvLoop)}
$('pvPlay').onclick=()=>{if(!PVS)return;PVS.playing=!PVS.playing;$('pvPlay').textContent=PVS.playing?'Pause':'Play';if(PVS.playing){if(PVS.time>=PVS.T){PVS.time=0}PVS.last=0;pvRaf=requestAnimationFrame(pvLoop)}};
$('pvScrub').oninput=e=>{if(!PVS)return;PVS.time=+e.target.value/1000*PVS.T;pvDraw()};
function closePlot(){$('plotview').classList.remove('show');if(PVS)PVS.playing=false;cancelAnimationFrame(pvRaf)}
$('openPlot').onclick=openPlot;$('closePlot').onclick=closePlot;new ResizeObserver(()=>{if(PVS&&$('plotview').classList.contains('show')){sizePV();pvDraw()}}).observe(pvc.parentElement);

// ---------- project
const project=()=>({v:4,preset:S.preset||null,p:S.p,pens:S.pens,penInfo:S.penInfo,over:S.over,flocks:S.flocks,thermals:S.thermals,keys:S.keys,shape:S.shape,cam:S.cam});
function applyProject(o){if(!o)throw new Error('empty');S.preset=o.preset||null;const p0=o.p||{};Object.assign(S.p,BASE,p0);S.pens=o.pens||S.pens;S.penInfo=(o.penInfo||S.pens.map(()=>({m:'micron03'}))).slice(0,S.pens.length);while(S.penInfo.length<S.pens.length)S.penInfo.push({m:'micron03'});S.over=o.over||{};
  if(o.flocks&&o.flocks.length)S.flocks=o.flocks.map(f=>newFlock(f));
  else if(o.ground)S.flocks=[newFlock({ground:o.ground,alt:o.alt,count:p0.count||250,species:p0.species||'starling',pen:p0.flockPen||0})];
  else throw new Error('not a project file');
  if(!o.penInfo&&p0.penW)S.penInfo=S.pens.map(()=>({m:'custom'}));
  S.af=Math.min(S.af,S.flocks.length-1);S.thermals=o.thermals||[];S.keys=o.keys||[];S.shape=o.shape||{strokes:[],text:''};Object.assign(S.cam,o.cam||{});R.resetScene();syncAll()}
$('savep').onclick=async()=>{try{const ok=await saveFile(`flock_project_seed${S.p.seed}.json`,JSON.stringify({...project(),variations:VARS}));msg(ok?'Project saved.':'Save cancelled.')}catch(e){msg('Save failed.')}};
$('loadp').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());applyProject(o);if(o.variations){VARS=o.variations;saveVars();renderVars()}commit();queueSim();msg('Project loaded.')}catch(err){msg('That file is not a Flock Plotter project.')}e.target.value=''};
function save(){try{localStorage.setItem('flockplotter',JSON.stringify(project()))}catch(e){}}

// ---------- boot
try{const o=JSON.parse(localStorage.getItem('flockplotter'));if(o)applyProject(o)}catch(e){}
S.flocks.forEach((f,k)=>{if(!f.ground.length)defaultPath(f,k)});
syncAll();renderVars();setView('cam');lastSnap=snap();updUndo();runSim();
// ---------- direct USB plotting (Web Serial): streams G-code line by line, waiting for GRBL's "ok" after each
let usb=null;
async function usbPlot(){
  if(usb){usb.stop=true;return}
  if(!('serial' in navigator)){msg('This browser can’t reach USB devices (Web Serial needs desktop Chrome or Edge). Export the G-code instead.');return}
  let port;try{port=await navigator.serial.requestPort()}catch(e){msg(e&&e.name==='SecurityError'?'USB access is blocked in this preview. Open the page in its own tab, or export the G-code.':'No plotter chosen.');return}
  try{await port.open({baudRate:115200})}catch(e){msg('Couldn’t open that port: '+(e.message||e));return}
  usb={stop:false};$('usbPlot').textContent='Stop plotting';
  const enc=new TextEncoder(),dec=new TextDecoder(),w=port.writable.getWriter(),r=port.readable.getReader();let buf='';
  const waitOk=()=>new Promise(async(res,rej)=>{const to=setTimeout(()=>rej(new Error('no reply from the plotter')),15000);
    try{while(true){const{value,done}=await r.read();if(done)break;buf+=dec.decode(value);let k;while((k=buf.indexOf('\n'))>=0){const line=buf.slice(0,k).trim();buf=buf.slice(k+1);if(/^ok/i.test(line)){clearTimeout(to);res();return}if(/^error/i.test(line)){clearTimeout(to);rej(new Error(line));return}}}}catch(e){clearTimeout(to);rej(e)}});
  try{msg('Rendering the sheet…');const fs=frameSteps(),all=await renderAllFrames(fs),pos=sheetPos(fs.length),mm=sheetLayers(all,pos,{date:today()}),sh=sheetSize();
    const lines=gcode(mm,sh.w,sh.h).split('\n').map(l=>l.replace(/;.*$/,'').trim()).filter(Boolean);
    await w.write(enc.encode('\r\n\r\n'));await new Promise(r=>setTimeout(r,1500));buf='';
    for(let k=0;k<lines.length;k++){if(usb.stop){msg(`Stopped after ${k} of ${lines.length} lines.`);break}
      if(/^M0\b/i.test(lines[k])){msg(`Pen change: swap to the next pen, then press OK.`);if(!confirm('Swap to the next pen, then press OK to continue.')){msg('Stopped at a pen change.');break}continue}
      await w.write(enc.encode(lines[k]+'\n'));await waitOk();if(k%25===0)msg(`Plotting… ${k+1} of ${lines.length} lines`)}
    if(!usb.stop)msg('Plot finished.')}
  catch(e){msg('Plotting stopped: '+(e.message||e))}
  finally{try{w.releaseLock();r.cancel().catch(()=>{});r.releaseLock()}catch(e){}try{await port.close()}catch(e){}usb=null;$('usbPlot').textContent='Plot on a USB plotter'}}
$('usbPlot').onclick=usbPlot;
if(!canFolder()){$('exportWhere').textContent='Export downloads everything as one ZIP.';$('exportZip').style.display='none'}
