// ---------- paper stock preview: texture, tooth and ink bleed (preview only; exports stay clean vector lines)
// tile: 512 px = TILE_MM millimetres of real paper, so texture scales with zoom like real paper would
const TILE_MM=32;
const PAPERS={
  smooth:{n:'Smooth Bristol',base:[255,255,255],mott:.006,grain:.010,tooth:0,fib:0,bleed:.012,skip:0},
  hot:{n:'Hot-press watercolour',base:[251,249,243],mott:.014,grain:.016,tooth:.10,toothMm:.9,fib:220,fibA:.05,bleed:.025,skip:.03},
  cold:{n:'Cold-press watercolour',base:[250,247,239],mott:.018,grain:.018,tooth:.36,toothMm:1.5,fib:160,fibA:.05,bleed:.045,skip:.32},
  cream:{n:'Cream sketch paper',base:[244,237,219],mott:.022,grain:.022,tooth:.12,toothMm:.7,fib:420,fibA:.07,bleed:.06,skip:.05},
  kraft:{n:'Kraft',base:[196,163,121],mott:.05,grain:.04,tooth:.08,toothMm:.8,fib:900,fibA:.16,specks:500,bleed:.07,skip:.08},
  news:{n:'Newsprint',base:[232,228,217],mott:.03,grain:.03,tooth:.05,toothMm:.5,fib:700,fibA:.08,specks:900,bleed:.12,skip:.03},
};
// how much a pen's ink spreads (pigment fineliners least, alcohol and brush pens most)
const WET={micron005:.6,micron01:.6,micron02:.6,micron03:.6,micron05:.65,micron08:.7,signo:1,gelly:1.1,stabilo:1.4,sharpie:1.8,pentel:1.5,brush:1.6,custom:1};
const paperOf=()=>PAPERS[S.p.paperTex]||PAPERS.smooth;
const inkReal=()=>S.p.inkLook!=='clean';
const paperHex=()=>{const b=paperOf().base;return`rgb(${b[0]},${b[1]},${b[2]})`};

// periodic value noise for a seamless tile
function vnoise(N,cells,seed){const g=new Float32Array(cells*cells);let s=seed>>>0||1;const r=()=>(s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x297a2d39>>>0,s/4294967296);for(let i=0;i<g.length;i++)g[i]=r();
  const out=new Float32Array(N*N),k=cells/N,sm=t=>t*t*(3-2*t);
  for(let y=0;y<N;y++){const fy=y*k,y0=Math.floor(fy),ty=sm(fy-y0),ya=y0%cells,yb=(y0+1)%cells;
    for(let x=0;x<N;x++){const fx=x*k,x0=Math.floor(fx),tx=sm(fx-x0),xa=x0%cells,xb=(x0+1)%cells;
      const a=g[ya*cells+xa],b=g[ya*cells+xb],c=g[yb*cells+xa],d=g[yb*cells+xb];out[y*N+x]=(a+(b-a)*tx)+((c+(d-c)*tx)-(a+(b-a)*tx))*ty}}
  return out}
const TEX={};
function paperTex(key){if(TEX[key])return TEX[key];const P=PAPERS[key],N=512,ppm=N/TILE_MM;
  const mott=vnoise(N,8,11),mott2=vnoise(N,24,12),grain=vnoise(N,Math.round(TILE_MM/.25),13);
  let h=null;if(P.tooth){const c=Math.max(4,Math.round(TILE_MM/P.toothMm));const a=vnoise(N,c,21),b=vnoise(N,c*2,22),d=vnoise(N,c*4,23);h=new Float32Array(N*N);for(let i=0;i<h.length;i++)h[i]=a[i]*.6+b[i]*.28+d[i]*.12}
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N),D=im.data;
  const mask=document.createElement('canvas');mask.width=mask.height=N;const mg=mask.getContext('2d'),mi=mg.createImageData(N,N),MD=mi.data;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;let v=1+(mott[i]-.5)*2*P.mott+(mott2[i]-.5)*P.mott+(grain[i]-.5)*2*P.grain;
    if(h){const xr=(x+1)%N,yd=(y+1)%N,dx=h[y*N+xr]-h[i],dy=h[yd*N+x]-h[i];v+=(-dx-dy)*P.tooth*5.5+(h[i]-.5)*P.tooth*.05;
      const valley=Math.min(1,Math.max(0,(.42-h[i])/.12));MD[i*4+3]=Math.round(valley*255)}
    const o=i*4;D[o]=Math.min(255,P.base[0]*v);D[o+1]=Math.min(255,P.base[1]*v);D[o+2]=Math.min(255,P.base[2]*v);D[o+3]=255}
  g.putImageData(im,0,0);if(h)mg.putImageData(mi,0,0);
  // fibres and specks, drawn wrapped so the tile stays seamless
  let s=97;const r=()=>(s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x297a2d39>>>0,s/4294967296);
  const wrap=f=>{for(const ox of[-N,0,N])for(const oy of[-N,0,N]){g.save();g.translate(ox,oy);f();g.restore()}};
  for(let k=0;k<(P.fib||0);k++){const x=r()*N,y=r()*N,L=(1+r()*3.5)*ppm,a=r()*Math.PI*2,bend=(r()-.5)*.8,dark=key==='kraft'?r()<.6:r()<.45,al=P.fibA*(.4+r()*.6);
    wrap(()=>{g.strokeStyle=dark?`rgba(60,45,30,${al})`:`rgba(255,255,255,${al*1.4})`;g.lineWidth=.6+r()*.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+bend)*L/2,y+Math.sin(a+bend)*L/2,x+Math.cos(a)*L,y+Math.sin(a)*L);g.stroke()})}
  for(let k=0;k<(P.specks||0);k++){const x=r()*N,y=r()*N,rr=.3+r()*1.1,al=.15+r()*.35;wrap(()=>{g.fillStyle=key==='kraft'?`rgba(70,48,28,${al})`:`rgba(40,40,40,${al*.6})`;g.beginPath();g.arc(x,y,rr,0,7);g.fill()})}
  return TEX[key]={cv,mask:h?mask:null}}

// fill a sheet rectangle with paper; ppm = screen px per paper mm
function paperFill(g,x,y,w,h,ppm){const P=paperOf();g.fillStyle=paperHex();g.fillRect(x,y,w,h);if(!inkReal()&&S.p.paperTex==='smooth')return;
  const t=paperTex(S.p.paperTex),k=ppm*TILE_MM/512;if(k<.02)return;const pat=g.createPattern(t.cv,'repeat');pat.setTransform(new DOMMatrix([k,0,0,k,x,y]));g.save();g.fillStyle=pat;g.fillRect(x,y,w,h);g.restore()}
// draw a list of polylines in one pen, with a soft bleed halo when the ink look is on
function inkStroke(g,path,col,lw,ppm,pen,fast){if(inkReal()&&!fast){const P=paperOf(),m=(S.penInfo[pen]||{m:'micron03'}).m,sp=P.bleed*(WET[m]??1)*ppm;
    if(sp>.25){g.strokeStyle=col;const a0=g.globalAlpha;g.globalAlpha=a0*.16;g.lineWidth=lw+sp*2.2;path();g.stroke();g.globalAlpha=a0*.28;g.lineWidth=lw+sp*1.1;path();g.stroke();g.globalAlpha=a0}}
  g.strokeStyle=col;g.lineWidth=lw;path();g.stroke()}
// knock ink out of the paper's valleys (dry-brush skipping on toothy paper), then lay the ink onto the paper
function inkComposite(dst,ink,x,y,ppm,sheet){const P=paperOf(),t=paperTex(S.p.paperTex);
  if(inkReal()&&t.mask&&P.skip){const g=ink.getContext('2d'),k=ppm*TILE_MM/512*(sheet||1);g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';g.globalAlpha=P.skip;const pat=g.createPattern(t.mask,'repeat');pat.setTransform(new DOMMatrix([k,0,0,k,x*(sheet||1),y*(sheet||1)]));g.fillStyle=pat;g.fillRect(0,0,ink.width,ink.height);g.restore()}
  dst.save();dst.setTransform(1,0,0,1,0,0);dst.globalCompositeOperation='multiply';dst.drawImage(ink,0,0);dst.restore()}
let INK=null;function inkLayer(w,h){if(!INK)INK=document.createElement('canvas');if(INK.width!==w||INK.height!==h){INK.width=w;INK.height=h}const g=INK.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);return INK}
