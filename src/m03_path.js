// ---------- paths (one per flock)
const WORLD=230, DS=3;
function resample(pts,ds){
  if(pts.length<2)return pts.slice();
  const out=[pts[0].slice()];let acc=0;
  for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i];let d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    while(acc+d>=ds){const t=(ds-acc)/d;const q=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];out.push(q);a=q;d=Math.hypot(b[0]-a[0],b[1]-a[1]);acc=0}
    acc+=d}
  const last=pts[pts.length-1];if(Math.hypot(last[0]-out[out.length-1][0],last[1]-out[out.length-1][1])>ds*.3)out.push(last.slice());
  return out}
function setGround(f,raw,keepAlt){
  let g=resample(raw,DS);
  const xs=smooth1(g.map(p=>p[0]),3,2),zs=smooth1(g.map(p=>p[1]),3,2);
  g=g.map((_,i)=>[xs[i],zs[i]]);
  const old=f.alt.slice(),n=g.length;
  f.alt=new Array(n).fill(0).map((_,i)=>{if(!keepAlt||!old.length)return 45;const q=i/(n-1||1)*(old.length-1);const a=Math.floor(q),b=Math.min(a+1,old.length-1);return lerp(old[a],old[b],q-a)});
  f.ground=g}
function defaultPath(f,k){
  const raw=[];for(let i=0;i<=120;i++){const t=i/120;
    const q=k%2?[-120+300*t*.9,170-330*t+40*Math.sin(t*Math.PI*2)]:[-170+340*t,-90*Math.sin(t*Math.PI*1.6)+40*t];raw.push(k>=2?[q[0],-q[1]]:q)}
  setGround(f,raw,false);const n=f.alt.length;f.alt=f.alt.map((_,i)=>{const t=i/(n-1);return k%2?55+25*Math.sin(t*Math.PI*1.1+1):40+38*Math.sin(t*Math.PI*1.3)})}
const path3=f=>f.ground.map((g,i)=>[g[0],f.alt[i],g[1]]);
function pathLen(f){let L=0;for(let i=1;i<f.ground.length;i++)L+=Math.hypot(f.ground[i][0]-f.ground[i-1][0],f.ground[i][1]-f.ground[i-1][1]);return L}
function autoThermals(){const n=S.p.thermals|0,f=AF(),g=f.ground,L=pathLen(f),out=[];
  for(let k=0;k<n;k++){let s=(k+.5)/n*L,i=1,acc=0;for(;i<g.length;i++){const d=Math.hypot(g[i][0]-g[i-1][0],g[i][1]-g[i-1][1]);if(acc+d>=s)break;acc+=d}
    i=Math.min(i,g.length-1);const a=g[i-1]||g[0],b=g[i],tx=b[0]-a[0],tz=b[1]-a[1],tl=Math.hypot(tx,tz)||1,sd=k%2?1:-1;
    out.push({x:b[0]-tz/tl*S.p.spread*.4*sd,z:b[1]+tx/tl*S.p.spread*.4*sd,r:S.p.spread*1.3})}
  S.thermals=out}

