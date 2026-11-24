// ---------- intro: the logo reveal plays when the app opens and whenever the logo is clicked. Click, Esc or Skip to jump to the app.
const GLYPHS=({"glyphs":[{"ch":"F","d":"M14-128L215.60-128L215.60-90L64-90L64-73L188-73L188-39L64-39L64 0L14 0","x":0,"adv":225.59999999999997,"bb":{"x1":14,"y1":-128,"x2":215.60000000000002,"y2":0}},{"ch":"l","d":"M233.60 0L233.60-138L281.60-138L281.60 0","x":221.59999999999997,"adv":72,"bb":{"x1":233.59999999999997,"y1":-138,"x2":281.59999999999997,"y2":0}},{"ch":"o","d":"M391.60 3Q359.80 3 338.70-2.20Q317.60-7.40 307.10-18.80Q296.60-30.20 296.60-48.80Q296.60-67.40 307.10-78.90Q317.60-90.40 338.70-95.70Q359.80-101 391.60-101Q423.20-101 444.10-95.70Q465-90.40 475.40-78.90Q485.80-67.40 485.80-48.80Q485.80-30.20 475.40-18.80Q465-7.40 444.10-2.20Q423.20 3 391.60 3M391.60-26Q406.40-26 416.40-28.50Q426.40-31 431.60-36.10Q436.80-41.20 436.80-48.80Q436.80-56.40 431.70-61.60Q426.60-66.80 416.60-69.40Q406.60-72 391.60-72Q376.80-72 366.50-69.40Q356.20-66.80 350.90-61.70Q345.60-56.60 345.60-48.80Q345.60-41.20 350.80-36.10Q356-31 366.30-28.50Q376.60-26 391.60-26","x":289.59999999999997,"adv":203.2,"bb":{"x1":296.59999999999997,"y1":-101,"x2":485.79999999999995,"y2":3}},{"ch":"c","d":"M636.60-42.60L680.60-42.60Q680.60-28.20 671.60-18Q662.60-7.80 643.20-2.40Q623.80 3 592.80 3Q561.80 3 540.10-2Q518.40-7 507.10-18.40Q495.80-29.80 495.80-48.80Q495.80-67.80 507.10-79.30Q518.40-90.80 540.10-95.90Q561.80-101 592.80-101Q623.80-101 643-95.60Q662.20-90.20 671.20-80Q680.20-69.80 680.40-55.60L636.40-55.60Q633.20-63.40 622-67.70Q610.80-72 592.80-72Q578.20-72 567.40-69.90Q556.60-67.80 550.70-62.80Q544.80-57.80 544.80-48.80Q544.80-40 550.60-35Q556.40-30 567.20-28Q578-26 592.80-26Q610.80-26 622.10-30.30Q633.40-34.60 636.60-42.60","x":488.79999999999995,"adv":198.8,"bb":{"x1":495.79999999999995,"y1":-101,"x2":680.5999999999999,"y2":3}},{"ch":"k","d":"M694.60 0L694.60-138L742.60-138L742.60 0L694.60 0M800.60-98L864.20-98L802.80-55.40L871 0L810.20 0L743.40-55.80","x":683.5999999999999,"adv":188.39999999999998,"bb":{"x1":694.5999999999999,"y1":-138,"x2":870.9999999999999,"y2":0}},{"ch":"·","d":"M878-69.60L928.80-69.60L928.80-39.40L878-39.40","x":867.9999999999999,"adv":70.8,"bb":{"x1":877.9999999999999,"y1":-69.60000000000001,"x2":928.7999999999998,"y2":-39.400000000000006}},{"ch":"P","d":"M1087.20-33L998.40-33L998.40 0L948.40 0L948.40-128L1087.20-128Q1102.20-128 1115.30-125.90Q1128.40-123.80 1138.20-118.40Q1148-113 1153.60-103.20Q1159.20-93.40 1159.20-78Q1159.20-62.60 1153.60-53.60Q1148-44.60 1138.20-40.20Q1128.40-35.80 1115.30-34.40Q1102.20-33 1087.20-33M998.40-88L998.40-68L1095-68Q1101-68 1105.10-69.90Q1109.20-71.80 1109.20-78Q1109.20-84.40 1105.10-86.20Q1101-88 1095-88","x":934.7999999999998,"adv":235.4,"bb":{"x1":948.3999999999999,"y1":-128,"x2":1159.1999999999998,"y2":0}},{"ch":"l","d":"M1178.20 0L1178.20-138L1226.20-138L1226.20 0","x":1166.1999999999998,"adv":72,"bb":{"x1":1178.1999999999998,"y1":-138,"x2":1226.1999999999998,"y2":0}},{"ch":"o","d":"M1336.20 3Q1304.40 3 1283.30-2.20Q1262.20-7.40 1251.70-18.80Q1241.20-30.20 1241.20-48.80Q1241.20-67.40 1251.70-78.90Q1262.20-90.40 1283.30-95.70Q1304.40-101 1336.20-101Q1367.80-101 1388.70-95.70Q1409.60-90.40 1420-78.90Q1430.40-67.40 1430.40-48.80Q1430.40-30.20 1420-18.80Q1409.60-7.40 1388.70-2.20Q1367.80 3 1336.20 3M1336.20-26Q1351-26 1361-28.50Q1371-31 1376.20-36.10Q1381.40-41.20 1381.40-48.80Q1381.40-56.40 1376.30-61.60Q1371.20-66.80 1361.20-69.40Q1351.20-72 1336.20-72Q1321.40-72 1311.10-69.40Q1300.80-66.80 1295.50-61.70Q1290.20-56.60 1290.20-48.80Q1290.20-41.20 1295.40-36.10Q1300.60-31 1310.90-28.50Q1321.20-26 1336.20-26","x":1234.1999999999998,"adv":203.2,"bb":{"x1":1241.1999999999998,"y1":-101,"x2":1430.3999999999999,"y2":3}},{"ch":"t","d":"M1437.40-68L1437.40-98L1472.20-98L1472.20-128L1520.20-128L1520.20-98L1555-98L1555-68L1520.20-68L1520.20 0L1472.20 0L1472.20-68","x":1433.3999999999999,"adv":125.6,"bb":{"x1":1437.3999999999999,"y1":-128,"x2":1554.9999999999998,"y2":0}},{"ch":"t","d":"M1559-68L1559-98L1593.80-98L1593.80-128L1641.80-128L1641.80-98L1676.60-98L1676.60-68L1641.80-68L1641.80 0L1593.80 0L1593.80-68","x":1554.9999999999998,"adv":125.6,"bb":{"x1":1558.9999999999998,"y1":-128,"x2":1676.5999999999997,"y2":0}},{"ch":"e","d":"M1820.80-35.20L1868-35.20Q1866.20-23.60 1856.50-15Q1846.80-6.40 1828.30-1.70Q1809.80 3 1781.20 3Q1751 3 1729.10-1.80Q1707.20-6.60 1695.40-18Q1683.60-29.40 1683.60-48.80Q1683.60-68 1695.10-79.50Q1706.60-91 1728.40-96Q1750.20-101 1781.20-101Q1811.60-101 1831-95.60Q1850.40-90.20 1859.60-78.10Q1868.80-66 1868.40-45.40L1732.40-45.40Q1733.40-40.20 1738.10-35.80Q1742.80-31.40 1752.70-28.70Q1762.60-26 1779.20-26Q1796.40-26 1807.50-28.40Q1818.60-30.80 1820.80-35.20M1779.20-72Q1758-72 1746.90-67.40Q1735.80-62.80 1733.80-58.20L1821.80-58.20Q1820.40-63.40 1810.60-67.70Q1800.80-72 1779.20-72","x":1676.5999999999997,"adv":198.8,"bb":{"x1":1683.5999999999997,"y1":-101,"x2":1868.4166656494137,"y2":3}},{"ch":"r","d":"M1880.40 0L1880.40-98L1928.40-98L1928.40-64Q1928.80-65 1929.20-66Q1931.80-71.60 1936.20-77.70Q1940.60-83.80 1947-89.10Q1953.40-94.40 1961.70-97.70Q1970-101 1980-101L1980-61Q1967-61 1956.20-58.60Q1945.40-56.20 1937.80-53Q1932-50.40 1928.40-48L1928.40 0","x":1871.3999999999996,"adv":112.6,"bb":{"x1":1880.3999999999996,"y1":-101,"x2":1979.9999999999995,"y2":0}}],"width":1983.9999999999995,"cap":130,"asc":185});
const INTRO={on:false,wind:0,t0:0,raf:0,R:null,last:{}};
(()=>{const ov=document.createElement('div');ov.id='intro';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Flock Plotter');
  ov.innerHTML=`<svg id="iv-s" class="ivsvg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <pattern id="iv-dots" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="16" cy="16" r="1.5" fill="#c4cbce"/></pattern>
    <radialGradient id="iv-vig" cx="50%" cy="48%" r="75%"><stop offset="60%" stop-color="#e9eced" stop-opacity="0"/><stop offset="100%" stop-color="#d7dcde" stop-opacity=".9"/></radialGradient>
    <g id="iv-glyphDefs"></g>
  </defs>
  <rect id="iv-bg0" width="1920" height="1080" fill="#e9eced"/>
  <rect id="iv-bed" width="1920" height="1080" fill="url(#iv-dots)"/>
  <rect id="iv-vig2" width="1920" height="1080" fill="url(#iv-vig)"/>
  <g id="iv-reg" fill="none" stroke="#0c0d0e" stroke-width="1.2"></g>
  <g id="iv-caps"></g>
  <g id="iv-word"></g>
  <g id="iv-mark">
    <path id="iv-loop" d="M5 30 C 9 8, 31 5, 33 18 S 17 36, 12 24 S 25 8, 35 11" fill="none" stroke="#2537ff" stroke-width="1.7" stroke-linecap="round"/>
    <g id="iv-flock" fill="none" stroke="#0c0d0e" stroke-linecap="round" stroke-linejoin="round"></g>
    <g id="iv-ms" fill="none" stroke="#0c0d0e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10.5 12.5 Q12.3 9.8 14 12 Q15.7 9.8 17.5 12.5"/>
      <path d="M20 6.5 Q21.4 4.4 22.8 6.2 Q24.2 4.4 25.6 6.5"/>
      <path d="M25.5 15 Q26.6 13.4 27.7 14.8 Q28.8 13.4 29.9 15"/>
    </g>
  </g>
  <g id="iv-nibG"><circle id="iv-nibShadow" r="9" fill="#0c0d0e" opacity=".12"/><circle id="iv-nibHalo" r="15" fill="none" stroke="#ff3d1f" stroke-width="2"/><circle id="iv-nib" r="9" fill="#ff3d1f"/></g>
  <text id="iv-tag" class="tag"></text>
  <text id="iv-credit" class="tag"></text>
  <text id="iv-url" class="tag"></text>
</svg><div class="ivgate" aria-hidden="true"><span class="ivdot"></span><span>Click anywhere to begin</span></div><button type="button" class="ivskip" id="ivSkip">Skip</button>`;document.body.appendChild(ov)})();
function buildIntro(){
// ---------- helpers
const $=id=>document.getElementById('iv-'+id),NS='http://www.w3.org/2000/svg',mk=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e};
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,u)=>a+(b-a)*u,seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const easeIO=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,easeO=u=>1-Math.pow(1-u,3),easeI=u=>u*u*u,smooth=u=>u*u*(3-2*u);
function bez(x1,y1,x2,y2){return x=>{let lo=0,hi=1;for(let i=0;i<30;i++){const m=(lo+hi)/2,bx=3*x1*m*(1-m)**2+3*x2*m*m*(1-m)+m**3;if(bx<x)lo=m;else hi=m}const m=(lo+hi)/2;return 3*y1*m*(1-m)**2+3*y2*m*m*(1-m)+m**3}}
const penEase=bez(.6,.1,.3,1);
const HI=false;
const CREDIT='by Abhik Hasnain',OUTRO=false;const T_END=4.8;
// ---------- static pieces
const loop=$('loop'),L=loop.getTotalLength();
const MS=[...$('ms').children];
const MS_C=[[14,11.6],[22.8,5.9],[27.7,14.4]],MS_W=[7,5.6,4.4];
// wordmark from Syne 800 glyph outlines
const G=GLYPHS,TW=1180,GS=TW/G.width,CAP=128*GS;
const LOCK={mark:330,gap:72};LOCK.x0=(1920-(LOCK.mark+LOCK.gap+TW))/2;LOCK.tx=LOCK.x0+LOCK.mark+LOCK.gap;LOCK.base=540+CAP/2;
const word=$('word');word.setAttribute('transform',`translate(${LOCK.tx} ${LOCK.base}) scale(${GS})`);
const glyphs=G.glyphs.map((g,i)=>{const id='gl'+i,dot=g.ch==='·';
  const cp=mk('clipPath',{id:'ivcp'+i},$('glyphDefs'));mk('path',{d:g.d},cp);
  const grp=mk('g',{},word);
  const hatch=mk('g',{'clip-path':`url(#ivcp${i})`,stroke:dot?'#2537ff':'#0c0d0e','stroke-width':2.6/GS*.55,fill:'none'},grp);
  const bb=g.bb,hl=[];const sp=9,ang=.62,dx=Math.cos(ang),dy=Math.sin(ang);
  for(let k=-40;k<60;k++){const c=bb.x1-60+k*sp;const l=mk('line',{x1:c,y1:bb.y2+20,x2:c+(bb.y2-bb.y1+40)/Math.tan(ang+.3),y2:bb.y1-20},hatch);hl.push(l)}
  const fill=mk('path',{d:g.d,fill:dot?'#2537ff':'#0c0d0e',opacity:0},grp);
  const out=mk('path',{d:g.d,fill:'none',stroke:dot?'#2537ff':'#0c0d0e','stroke-width':2.2/GS*.55,'stroke-linejoin':'round'},grp);
  const len=out.getTotalLength();out.style.strokeDasharray=len;out.style.strokeDashoffset=len;
  return{g,grp,hatch,hl,fill,out,len,dot,bb}});
// registration marks and plotter captions
const reg=$('reg'),regs=[];
// (corner registration marks removed)
regs.forEach(e=>{const l=e.getTotalLength();e.style.strokeDasharray=l;e.style.strokeDashoffset=l;e._l=l});
const CAPS=[[96,101,'FLOCK·PLOTTER','start'],[1824,101,'PEN 1 · COBALT 0.5 MM','end'],[96,990,'SHEET 01 · 3840 × 2160','start'],[1824,990,'SEED 0007 · 18 STARLINGS','end']].map(([x,y,s,a])=>{const e=mk('text',{x,y,class:'cap','text-anchor':a},$('caps'));e._s=s;return e});
const TAG='procedural bird flocks for pen plotters',tag=$('tag');tag.setAttribute('x',LOCK.tx+6);tag.setAttribute('y',LOCK.base+92);const credit=$('credit');credit.setAttribute('y',LOCK.base+92);credit.textContent=CREDIT;const CW=credit.getComputedTextLength();credit.setAttribute('x',LOCK.tx+TW-CW);credit.textContent='';const URL_T='abhikhasnain1.github.io/flock-plotter',url=$('url');url.setAttribute('x',LOCK.tx+6);url.setAttribute('y',LOCK.base-CAP-66);
// ---------- the flock that trails the pen, then becomes the mark
const NB=18,rnd=R.mulberry(11),BIRDS=Array.from({length:NB},(_,b)=>({lag:.05+b*.032+rnd()*.02,off:(rnd()-.5)*9,bob:rnd()*6.28,ph:rnd()*6.28,rate:1+rnd()*.25,size:.9+rnd()*.25,exitA:-.9+rnd()*.5,exitV:1+rnd()*.6}));
// birds 0..2 become the three strokes of the mark
BIRDS[0].lag=.05;BIRDS[1].lag=.11;BIRDS[2].lag=.17;
const flock=$('flock'),bPaths=BIRDS.map(()=>mk('path',{},flock));
const P=s=>{if(s<0){const a=loop.getPointAtLength(0),b=loop.getPointAtLength(4),d=Math.hypot(b.x-a.x,b.y-a.y);return{x:a.x+(b.x-a.x)/d*s,y:a.y+(b.y-a.y)/d*s}}
  if(s>L){const a=loop.getPointAtLength(L-4),b=loop.getPointAtLength(L),d=Math.hypot(b.x-a.x,b.y-a.y);return{x:b.x+(b.x-a.x)/d*(s-L),y:b.y+(b.y-a.y)/d*(s-L)}}
  const q=loop.getPointAtLength(s);return{x:q.x,y:q.y}};
const pNib=t=>penEase(seg(t,.7,3.4));
function birdPos(b,t){const B=BIRDS[b],s=(pNib(t)-B.lag)*L-6;
  const a=P(s),c=P(s+.8),dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,o=B.off*smooth(seg(t,.4,1.6))+Math.sin(t*2.1+B.bob)*.8;
  let x=a.x+nx*o,y=a.y+ny*o+Math.sin(t*3+B.bob)*.35,sc=B.size,op=1;
  // flying in from off-frame at the start
  const fin=1-easeO(seg(t,.2,1.5));x-=fin*30;y+=fin*22;
  if(b<3){const u=easeIO(seg(t,3.05,4.15)),[mx,my]=MS_C[b];x=lerp(x,mx,u);y=lerp(y,my,u);sc=lerp(sc,MS_W[b]/7,u)}
  else{const u=seg(t,3.0+b*.03,5.2),e=easeI(u);x+=e*(60+30*B.exitV)*Math.cos(B.exitA)+e*10;y+=e*(60+30*B.exitV)*Math.sin(B.exitA);sc*=1-.55*e;op=1-seg(u,.6,1)}
  return{x,y,sc,op}}
const BASE_YAW=Math.PI/2-.55;
function drawBird(b,t){const B=BIRDS[b],p0=birdPos(b,t-.02),p1=birdPos(b,t+.02),vx=p1.x-p0.x,vy=p1.y-p0.y,pp=birdPos(b,t);
  const morph=b<3?seg(t,3.8+b*.05,3.98+b*.05):0;const op=pp.op*(1-morph);
  if(op<=.002){bPaths[b].setAttribute('d','');return}
  const flip=vx<0,ang=Math.atan2(vy,Math.abs(vx)||1e-6)*(flip?-1:1)*.85;
  const gl=b>=3&&t>3.2?smooth(seg(t,3.2,3.6))*(.5+.5*Math.sin(t*1.7+b)):0;
  const bank=clamp(Math.atan2(vy,Math.abs(vx)+1e-6)*.0,-1,1);
  const lines=R.birdPreview('starling',{ph:t*B.rate*15+B.ph,gl,fd:0,fn:.2,pe:0,fl:0,pt:0},{yaw:BASE_YAW,elev:-.5,px:HI?420:200,detail:4,zoom:2.2,bank:.25*Math.sin(t*1.3+B.bob)});
  const W=5.4*pp.sc,ca=Math.cos(ang),sa=Math.sin(ang);let d='';
  for(const l of lines){l.forEach((q,k)=>{let x=(q[0]-.5)*W*1.35,y=(q[1]-.5)*W*1.35;if(!flip)x=-x;const X=pp.x+x*ca-y*sa,Y=pp.y+x*sa+y*ca;d+=(k?'L':'M')+X.toFixed(3)+' '+Y.toFixed(3)});}
  bPaths[b].setAttribute('d',d);bPaths[b].setAttribute('opacity',op.toFixed(3));bPaths[b].setAttribute('stroke-width',(.3*Math.max(.6,pp.sc)).toFixed(3))}
// ---------- mark placement: large and centred first, then into the lockup
const BOX_BIG={x:(1920-660)/2,y:(1080-660)/2-10,s:660},BOX_LOCK={x:LOCK.x0,y:540-LOCK.mark/2,s:LOCK.mark};
function boxAt(t){const u=easeIO(seg(t,4.3,5.6));return{x:lerp(BOX_BIG.x,BOX_LOCK.x,u),y:lerp(BOX_BIG.y,BOX_LOCK.y,u),s:lerp(BOX_BIG.s,BOX_LOCK.s,u)}}
const toScreen=(bx,q)=>({x:bx.x+q.x/40*bx.s,y:bx.y+q.y/40*bx.s});
// the middle dot of the wordmark, placed by the pen
const DOT=glyphs.find(g=>g.dot),DOTC={x:LOCK.tx+(DOT.bb.x1+DOT.bb.x2)/2*GS,y:LOCK.base+(DOT.bb.y1+DOT.bb.y2)/2*GS};
// glyph plotting schedule (the dot is left for the pen)
const GD=.17,GH=.055;glyphs.forEach((g,k)=>{g.t0=5.2+k*(GD+GH);g.t1=g.t0+GD});const WEND=glyphs[glyphs.length-1].t1;
const wpt=(g,u)=>{const q=g.out.getPointAtLength(g.len*clamp(u,0,1));return{x:LOCK.tx+q.x*GS,y:LOCK.base+q.y*GS}};
DOT.t1=DOT.t0+.12;
// ---------- one frame
function render(t){const tOut=t-(WEND+.15);
  const bed=seg(t,0,.9);$('bed').setAttribute('opacity',(.25+.75*bed).toFixed(3));
  regs.forEach((e,k)=>{e.style.strokeDashoffset=e._l*(1-easeIO(seg(t,.15+k*.05,.85+k*.05)))});
  CAPS.forEach((e,k)=>{const n=Math.floor(e._s.length*seg(t,.4+k*.15,1.3+k*.15));e.textContent=e._s.slice(0,n)});
  const bx=boxAt(t);$('mark').setAttribute('transform',`translate(${bx.x} ${bx.y}) scale(${bx.s/40})`);
  // the loop, drawn by the pen
  const pn=pNib(t);loop.style.strokeDasharray=L;loop.style.strokeDashoffset=L*(1-pn);
  // nib: hovers in, draws the loop, lifts, travels to the dot, places it, then rests at the end of the loop
  let nx,ny,lift=0,show=1;const end=toScreen(bx,P(L));
  if(t<.7){const q=toScreen(bx,P(0)),u=easeO(seg(t,.1,.7));nx=q.x-(1-u)*120;ny=q.y+(1-u)*90;lift=1-u;show=seg(t,.1,.35)}
  else if(t<3.4){const q=toScreen(bx,P(pn*L));nx=q.x;ny=q.y}
  else if(t<4.9){nx=end.x;ny=end.y;lift=smooth(seg(t,3.4,3.8))}
  else if(t<glyphs[0].t0){const u=easeIO(seg(t,4.9,glyphs[0].t0)),a=toScreen(boxAt(4.9),P(L)),b=wpt(glyphs[0],0);nx=lerp(a.x,b.x,u);ny=lerp(a.y,b.y,u)-Math.sin(Math.PI*u)*90;lift=1-smooth(seg(t,glyphs[0].t0-.08,glyphs[0].t0))}
  else if(t<WEND){let k=0;while(k<glyphs.length-1&&t>=glyphs[k+1].t0)k++;const g=glyphs[k];
    if(t<=g.t1){const q=g.dot?{x:DOTC.x,y:DOTC.y}:wpt(g,easeIO(seg(t,g.t0,g.t1)));nx=q.x;ny=q.y;lift=g.dot?Math.abs(Math.sin(Math.PI*seg(t,g.t0,g.t1)))*.0:0}
    else{const n=glyphs[k+1],a=g.dot?DOTC:wpt(g,1),b=n.dot?DOTC:wpt(n,0),u=easeIO(seg(t,g.t1,n.t0));nx=lerp(a.x,b.x,u);ny=lerp(a.y,b.y,u)-Math.sin(Math.PI*u)*24;lift=Math.sin(Math.PI*u)}}
  else{const u=easeIO(seg(t,WEND+.1,WEND+.75)),g=glyphs[glyphs.length-1],a=wpt(g,1),fin=toScreen(bx,P(L));nx=lerp(a.x,fin.x,u);ny=lerp(a.y,fin.y,u)-Math.sin(Math.PI*u)*120;lift=smooth(seg(t,WEND,WEND+.15))*(1-smooth(seg(t,WEND+.7,WEND+.95)))}
  if(OUTRO){const e2=toScreen(bx,P(L));nx=e2.x;ny=e2.y;lift=0;show=1}
  const nibR=lerp(9,6.2,seg(t,4.3,5.6));
  $('nib').setAttribute('cx',nx);$('nib').setAttribute('cy',ny-lift*10);$('nib').setAttribute('r',nibR);
  $('nibShadow').setAttribute('cx',nx+lift*7);$('nibShadow').setAttribute('cy',ny+lift*9);$('nibShadow').setAttribute('r',nibR*(1+lift*.25));$('nibShadow').setAttribute('opacity',(.14*(1-lift*.4)).toFixed(3));
  const pulse=t<1.2?seg(t,.62,1.15):t>DOT.t0&&t<DOT.t0+.55?seg(t,DOT.t0+.03,DOT.t0+.55):1;$('nibHalo').setAttribute('cx',nx);$('nibHalo').setAttribute('cy',ny-lift*10);$('nibHalo').setAttribute('r',nibR+4+pulse*22);$('nibHalo').setAttribute('opacity',((1-pulse)*.7).toFixed(3));
  $('nibG').setAttribute('opacity',show.toFixed(3));
  // the flock
  for(let b=0;b<NB;b++)drawBird(b,t);
  // the three strokes of the mark, flapping
  MS.forEach((m,k)=>{const op=seg(t,3.8+k*.05,4.1+k*.05),ph=(t+[0,.2,.38][k])/.55,w=ph%2<1?ph%1:1-ph%1,e=.5-.5*Math.cos(Math.PI*w),sy=lerp(1,-.55,e);
    const bb=[[10.5,9.8,17.5,12.5],[20,4.4,25.6,6.5],[25.5,13.4,29.9,15]][k],cx=(bb[0]+bb[2])/2,by=bb[3];
    if(!m._d)m._d=m.getAttribute('d');m.setAttribute('d',m._d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(z,x,y)=>x+' '+(by+(+y-by)*sy).toFixed(3)));const ml=m.getTotalLength();m.style.strokeDasharray=ml;m.style.strokeDashoffset=ml*(1-easeIO(op));m.setAttribute('opacity',op>.06?1:0)});
  // wordmark: outline, hatching, then ink
  for(const g of glyphs){const u=seg(t,g.t0,g.t1);g.out.style.strokeDashoffset=g.len*(1-easeIO(u));g.out.setAttribute('opacity',g.dot?0:1);
    const hu=seg(t,g.t0+.35,g.t1+.55);g.hl.forEach((l,k)=>{const f=clamp(hu*1.4-k/g.hl.length*.4,0,1);l.setAttribute('opacity',f>0?1:0);l.style.strokeDasharray=400;l.style.strokeDashoffset=400*(1-f)});
    const fu=easeIO(seg(t,g.t1+.25,g.t1+.85));g.fill.setAttribute('opacity',fu.toFixed(3));g.hatch.setAttribute('opacity',(1-fu*.85).toFixed(3));
    if(g.dot){const pop=seg(t,g.t0+.04,g.t0+.3),s=pop<1?easeO(pop)*(1+.25*Math.sin(Math.PI*pop)):1,cx=(g.bb.x1+g.bb.x2)/2,cy=(g.bb.y1+g.bb.y2)/2;g.grp.setAttribute('transform',`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`);g.fill.setAttribute('opacity',pop>0?1:0)}}
  // tagline, typed
  const n=Math.floor(TAG.length*seg(tOut,.45,1.65)),blink=Math.floor(tOut*2.4)%2===0,CS=WEND+2.3;
  if(!CREDIT)tag.textContent=TAG.slice(0,n)+(t>WEND+.5&&t<T_END-.3&&blink?'▍':'');
  else{tag.textContent=TAG.slice(0,n)+(tOut>.35&&t<CS-.05&&blink?'▍':'');const m=Math.floor(CREDIT.length*seg(t,CS,CS+.9));credit.textContent=CREDIT.slice(0,m)+(t>=CS-.05&&tOut<T_END-.3&&blink&&m<CREDIT.length?'▍':'');const mu=Math.floor(URL_T.length*seg(t,CS,CS+.9));url.textContent=URL_T.slice(0,mu)+(t>=CS-.05&&blink&&mu<URL_T.length?'▍':'')}
}
const TOT=WEND+.15+T_END;
function measureCredit(){credit.textContent=CREDIT;const w=credit.getComputedTextLength();if(w>0)credit.setAttribute('x',LOCK.tx+TW-w);credit.textContent=''}
// fill any screen: widen (ultrawide) or heighten the canvas around the centred lockup, and keep the captions in the corners
function layout(){const a=innerWidth/Math.max(1,innerHeight);let vx=0,vy=0,vw=1920,vh=1080;if(a>16/9){vw=1080*a;vx=-(vw-1920)/2}else{vh=1920/a;vy=-(vh-1080)/2}
  $('s').setAttribute('viewBox',`${vx} ${vy} ${vw} ${vh}`);for(const id of['bg0','bed','vig2']){const r=$(id);r.setAttribute('x',vx);r.setAttribute('y',vy);r.setAttribute('width',vw);r.setAttribute('height',vh)}
  const m=Math.min(96,vw*.05);CAPS.forEach((e,k)=>{e.setAttribute('x',k%2?vx+vw-m:vx+m);e.setAttribute('y',k<2?vy+101:vy+vh-90)})}
return{render,TOT,WEND,layout,CS:WEND+2.3,glyphs,TAG,CREDIT,URL_T,measureCredit}
}
function introFrame(now){if(!INTRO.on)return;const I=INTRO.R,t=(now-INTRO.t0)/1000;I.render(Math.min(t,I.TOT));introSound(t);
  const ov=$('intro');if(t>I.TOT+1.0){const u=Math.min(1,(t-I.TOT-1.0)/.7);ov.style.opacity=1-u;if(u>=1){endIntro();return}}
  INTRO.raf=requestAnimationFrame(introFrame)}
function introSound(t){const I=INTRO.R,L=INTRO.last;INTRO.wind=0;
  const m=Math.floor(I.CREDIT.length*Math.min(1,Math.max(0,(t-I.CS)/.9)));if(m>(L.m||0)){L.m=m;if(INTRO.track)sndTick(.7)}}
let introBuf=null;
(async()=>{try{const b=await (await fetch(INTRO_AUDIO)).arrayBuffer();const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;introBuf=await new OC(2,44100,44100).decodeAudioData(b)}catch(e){}})();
function introTrack(){if(!SND.on||!introBuf)return null;sndInit();const C=SND.ctx;if(!C||C.state!=='running')return null;const s=C.createBufferSource(),g=C.createGain();s.buffer=introBuf;g.gain.value=1;s.connect(g);g.connect(SND.master);s.start();return{s,g}}
function stopTrack(fade){const k=INTRO.track;INTRO.track=null;if(!k||!SND.ctx)return;const t=SND.ctx.currentTime;k.g.gain.setTargetAtTime(0,t,fade||.12);k.s.stop(t+(fade||.12)*6)}
function playIntro(){if(INTRO.on)return;if(!INTRO.R)INTRO.R=buildIntro();const ov=$('intro');ov.style.opacity=1;ov.classList.add('show');ov.classList.remove('gate');INTRO.R.layout();INTRO.on=true;INTRO.last={};
  document.fonts.ready.then(()=>INTRO.R.measureCredit());INTRO.R.measureCredit();INTRO.track=introTrack();INTRO.t0=performance.now();INTRO.raf=requestAnimationFrame(introFrame)}
function endIntro(){INTRO.on=false;cancelAnimationFrame(INTRO.raf);stopTrack(.4);const ov=$('intro');ov.classList.remove('show');ov.style.opacity=0}
function skipIntro(){const ov=$('intro');if(ov.classList.contains('gate')){ov.classList.remove('gate','show');return}if(!INTRO.on)return;ov.style.transition='opacity .45s';ov.style.opacity=0;stopTrack(.15);setTimeout(()=>{ov.style.transition='';endIntro()},460);INTRO.on=false;cancelAnimationFrame(INTRO.raf)}
$('intro').addEventListener('click',e=>{if($('intro').classList.contains('gate')){goIntro();return}skipIntro()});
window.addEventListener('resize',()=>{if(INTRO.R)INTRO.R.layout()});$('ivSkip').addEventListener('click',e=>{e.stopPropagation();skipIntro()});
document.addEventListener('keydown',e=>{const g=$('intro').classList.contains('gate');if(g&&(e.key===' '||e.key==='Enter')){e.preventDefault();e.stopImmediatePropagation();goIntro();return}if((INTRO.on||g)&&(e.key==='Escape'||e.key===' '||e.key==='Enter')){e.preventDefault();e.stopImmediatePropagation();skipIntro()}},true);
document.querySelector('.brand').addEventListener('click',goIntro);document.querySelector('.brand').setAttribute('title','Play the intro');
function goIntro(){sndResume();const C=SND.ctx;if(SND.on&&C&&C.state!=='running')C.resume().then(playIntro,playIntro);else playIntro()}
function startIntro(){if(!INTRO.R)INTRO.R=buildIntro();INTRO.R.layout();INTRO.R.render(0);
  let allowed=false;if(SND.on){try{sndInit();allowed=SND.ctx&&SND.ctx.state==='running'}catch(e){}}
  if(!SND.on||allowed){const go=()=>introBuf||!SND.on?playIntro():setTimeout(go,80);go();return}
  const ov=$('intro');ov.classList.add('show','gate')}
startIntro();
