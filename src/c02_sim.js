// ---------- simulation (all flocks share one sky; birds react to any neighbour, so flocks can merge)
// F: [{pts,count,species,mix,mixPct,sr,er,dz}]  TH: [{x,z,r}]
function simulate(p,F,TH,X){X=X||{};
  const spd=p.speed,R=p.radius,K=Math.max(1,p.topo|0),spread=p.spread,NF=F.length;
  const gap=p.size*1.3,sepR=p.form==='v'?gap*.5:Math.max(1.2,p.size*1.1,R*.3)*1.5;
  const horiz=d=>norm([d[0],0,d[2]]);
  const rnd=mulberry(p.seed*9973+17);
  // paths
  const PA=F.map(f=>{const pts=f.pts,cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+len(sub(pts[i],pts[i-1])));
    const total=cum[cum.length-1]||1,endT=norm(sub(pts[pts.length-1],pts[Math.max(0,pts.length-4)])),st=norm(sub(pts[Math.min(6,pts.length-1)],pts[0]));
    const at=s=>{if(s>=total)return add(pts[pts.length-1],mul(endT,s-total));if(s<=0)return pts[0];
      let lo=0,hi=cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m}
      const t=(s-cum[lo])/((cum[hi]-cum[lo])||1);return add(pts[lo],mul(sub(pts[hi],pts[lo]),t))};
    return{pts,total,endT,st,at}});
  // birds
  let N=0;const fs=[];for(const f of F){fs.push(N);N+=Math.max(1,f.count|0)}
  const fk=new Uint8Array(N),lk=new Int32Array(N),spk=new Array(N),SPI=new Array(N);
  const cruise=new Float64Array(N),fm=new Float64Array(N),phase=new Float64Array(N),nb=new Int32Array(N),traits=[];
  for(let k=0;k<NF;k++)for(let j=0;j<Math.max(1,F[k].count|0);j++){const i=fs[k]+j;fk[i]=k;lk[i]=j;
    const s=F[k].mix&&rnd()*100<F[k].mixPct?F[k].mix:F[k].species;spk[i]=SPECIES[s]?s:'starling';SPI[i]=SPECIES[spk[i]]}
  for(let i=0;i<N;i++){const sm=1;cruise[i]=spd*(.93+rnd()*.14);fm[i]=.88+rnd()*.24;phase[i]=rnd()*TAU;nb[i]=1+Math.floor(rnd()*5);traits.push({sz:rnd()*2-1,sm})}
  const Wb=i=>p.size*traits[i].sm*Math.max(.2,1+p.sizeVar*traits[i].sz);
  // interaction rule per species, from field data: starlings topological (Ballerini 2008); swifts/swallows metric (Evangelista 2017);
  // jackdaws/crows switch to metric when mobbing a predator (Ling 2019); homing pigeons follow a leadership hierarchy (Nagy 2010)
  const RULE={starling:'topo',swallow:'metric',crow:'switch',pigeon:'hier'},rule=new Uint8Array(N),rank=new Float64Array(N);
  for(let i=0;i<N;i++){const r=RULE[spk[i]]||'topo';rule[i]=r==='metric'?1:r==='switch'?2:r==='hier'?3:0;rank[i]=rnd();if(rule[i]===3)cruise[i]*=1+.22*(rank[i]-.5);traits[i].rank=rank[i]}
  // roosts: wires (rows of sagging wires), a rooftop ridge, or a patch of ground
  const spacing=Math.max(p.size*.75,.8),wgap=Math.max(p.size*1.3,3);
  // perches are irregular: uneven gaps, little clusters, birds facing different ways
  const xsFor=m=>{const xs=[];let x=0;for(let k=0;k<m;k++){x+=spacing*(.55+rnd()*.9)+(k&&rnd()<.13?spacing*(1.2+rnd()*2.2):0);xs.push(x)}const c0=x/2;return xs.map(v=>v-c0)};
  const makeRoost=(c,d,n)=>{const fh=horiz(d),lt=norm(cross(fh,[0,1,0])),type=p.roostType,spots=[];
    if(type==='wire'){const perWire=Math.max(4,Math.floor(Math.max(spread*2.5,spacing*10)/spacing)),nWire=Math.ceil(n/perWire),wires=[];let ext=0;const rowsX=[];
      for(let w=0;w<nWire;w++){const xs=xsFor(Math.min(perWire,n-w*perWire));rowsX.push(xs);ext=Math.max(ext,...xs.map(Math.abs))}ext+=spacing*3;
      for(let w=0;w<nWire;w++){const base=[c[0],Math.max(4,c[1]-w*wgap),c[2]],sag=2*ext*.035;wires.push({a:add(base,mul(lt,-ext)),b:add(base,mul(lt,ext)),sag});
        for(const x of rowsX[w]){const ue=(x+ext)/(2*ext);spots.push({pos:[base[0]+lt[0]*x,base[1]-sag*(1-(2*ue-1)**2),base[2]+lt[2]*x],lat:x,w,yo:(rnd()<.22?Math.PI:0)+(rnd()-.5)*.6})}}
      return{type,c,fh,lt,wires,spots}}
    if(type==='roof'){const perRow=Math.max(6,Math.floor(Math.max(spread*1.6,30)/spacing)),nRow=Math.ceil(n/perRow),ry=Math.max(c[1],10),slope=.9,rg=Math.max(p.size*.9,2),rowsX=[];let half=0;
      for(let r=0;r<nRow;r++){const xs=xsFor(Math.min(perRow,n-r*perRow));rowsX.push(xs);half=Math.max(half,...xs.map(Math.abs))}
      const L=half*2+6,width=clamp(L*.4,12,36);
      rowsX.forEach((xs,r)=>{for(const x of xs){const dz=r?(r%2?1:-1)*(Math.ceil(r/2)*rg+(rnd()-.5)*rg*.5):0;
        spots.push({pos:[c[0]+lt[0]*x+fh[0]*dz,ry-Math.abs(dz)*slope,c[2]+lt[2]*x+fh[2]*dz],lat:x,w:r,yo:rnd()<.6?(rnd()<.5?0:Math.PI)+(rnd()-.5)*.8:rnd()*TAU})}});
      return{type,c:[c[0],ry,c[2]],fh,lt,len:L,ry,width,spots}}
    const nC=Math.max(1,Math.round(n/9)),cl=[];for(let k=0;k<nC;k++)cl.push([(rnd()-.5)*spacing*Math.sqrt(n)*2.2,(rnd()-.5)*spacing*Math.sqrt(n)*1.6]);
    for(let k=0;k<n;k++){const q=cl[Math.floor(rnd()*nC)],g=()=>(rnd()+rnd()+rnd()-1.5)*spacing*2.2,x=q[0]+g(),z=q[1]+g();spots.push({pos:[c[0]+lt[0]*x+fh[0]*z,0,c[2]+lt[2]*x+fh[2]*z],lat:x,w:0,yo:rnd()*TAU})}
    return{type:'ground',c:[c[0],0,c[2]],fh,lt,spots}};
  const cAt=(k,end)=>{const f=F[k],pa=PA[k],q=end?pa.pts[pa.pts.length-1]:pa.pts[0],o=end?f.er:f.sr;return o?[o.x,q[1],o.z]:q};
  const R0=F.map((f,k)=>p.takeoff?makeRoost(cAt(k,0),PA[k].st,Math.max(1,f.count|0)):null),R1=F.map(()=>null);
  const tk=new Float64Array(N).fill(-1),tMid=new Float64Array(NF),flee=new Float64Array(N*3);
  for(let k=0;k<NF;k++){const r=R0[k];if(!r)continue;const n=Math.max(1,F[k].count|0);
    const dz=F[k].dz?[F[k].dz.x,r.c[1],F[k].dz.z]:sub(r.c,mul(r.fh,spread*.8));
    const span=Math.max(...r.spots.map(s=>Math.abs(s.lat)))||1,u0=(rnd()*2-1)*span;
    for(let j=0;j<n;j++){const i=fs[k]+j,s=r.spots[j];
      if(p.takeoffMode==='burst'){const d=Math.hypot(s.pos[0]-dz[0],s.pos[2]-dz[2]);tk[i]=4+d/(spd*6)+rnd()*1.5;const aw=horiz(sub(s.pos,dz));flee[i*3]=aw[0];flee[i*3+2]=aw[2]}
      else tk[i]=6+Math.abs(s.lat-u0)/spacing*.35+s.w*4+rnd()*5;
      if(rnd()<(p.stay||0))tk[i]=-1}
    const so=Array.from(tk.slice(fs[k],fs[k]+n)).sort((a,b)=>a-b);tMid[k]=so[Math.floor(n/2)]}
  const T0=Math.max(60,Math.ceil((Math.max(...PA.map(a=>a.total))+spread*1.5)/spd)+(p.takeoff?Math.ceil(Math.max(...tMid))+20:0)+(p.land?Math.ceil(spread*4/spd)+100:0));
  const pure=!!p.pure,SH=!pure&&X.shape&&X.shape.tg&&X.shape.tg.length?X.shape:null,shRin=70,shRout=60,shH=SH?Math.max(0,SH.hold|0):0,tS=SH?clamp(Math.round(SH.at*T0),shRin+5,T0-10):-1,T=T0+(SH?shH+50:0);
  const wd=[-Math.sin(p.windDir*Math.PI/180),0,Math.cos(p.windDir*Math.PI/180)],wb=p.wind*spd*.3;
  const gustAt=(x,z,t)=>p.gusts>0?p.gusts*Math.pow(Math.max(0,Math.sin((x*wd[0]+z*wd[2])*.035-t*.05*(1+p.wind))),6)*2:0;
  const P=new Float64Array(N*3),V=new Float64Array(N*3),A=new Float64Array(N*3);
  // pure mode: no shared target; each flock is only drawn back towards the area above its roost (centre of the drawn path) and a preferred height
  const RC=PA.map(pa=>{let x=0,y=0,z=0;for(const q of pa.pts){x+=q[0];y+=q[1];z+=q[2]}const n=pa.pts.length||1;return[x/n,Math.max(8,y/n),z/n]});
  const pos=new Float32Array(T*N*3),vel=new Float32Array(T*N*3),PH=new Float32Array(T*N),GL=new Float32Array(T*N),BK=new Float32Array(T*N),FD=new Float32Array(T*N),FN=new Float32Array(T*N),PE=new Float32Array(T*N),FL=new Float32Array(T*N);
  const NG=NF+1,cen=new Float32Array(T*3*NG),rad=new Float32Array(T*NG),radA=new Float32Array(T*NG),hd=new Float32Array(T*3*NG),PP=new Float32Array(T*3),PV=new Float32Array(T*3);
  const md=new Uint8Array(N),pe=new Float64Array(N),fl=new Float64Array(N),lift=new Float64Array(N),land=new Array(N);
  const PT=new Float32Array(T*N),yaw0=new Float64Array(N),yawT=new Float64Array(N),rfh=new Float64Array(N*3),rlt=new Float64Array(N*3),flick=new Int32Array(N),shuf=new Int32Array(N),shd=new Float64Array(N),peck=new Int32Array(N),pt=new Float64Array(N),rground=new Uint8Array(N);
  const nz=new Float64Array(N*3),strag=new Uint8Array(N),sw=new Int32Array(N),swg=new Float64Array(N*3),side=new Int8Array(N),shT=new Float64Array(N*3),shOn=new Uint8Array(N),shw=new Float64Array(N);let splitT=0;
  const rotY=(v,a)=>[v[0]*Math.cos(a)+v[2]*Math.sin(a),0,-v[0]*Math.sin(a)+v[2]*Math.cos(a)];
  const perch=(i,r,s)=>{yaw0[i]=yawT[i]=s.yo||0;rfh[i*3]=r.fh[0];rfh[i*3+2]=r.fh[2];rlt[i*3]=r.lt[0];rlt[i*3+2]=r.lt[2];rground[i]=r.type==='ground'?1:0};
  for(let i=0;i<N;i++){const o=i*3,k=fk[i],pa=PA[k];
    if(R0[k]){const sp0=R0[k].spots[lk[i]],s=sp0.pos;P[o]=s[0];P[o+1]=s[1]+Wb(i)*.1;P[o+2]=s[2];perch(i,R0[k],sp0);const fv=rotY(R0[k].fh,yaw0[i]);V[o]=fv[0]*.01*spd;V[o+2]=fv[2]*.01*spd;md[i]=1;pe[i]=1;continue}
    let x,y,z;do{x=rnd()*2-1;y=rnd()*2-1;z=rnd()*2-1}while(x*x+y*y+z*z>1);
    const p0=pa.pts[0],st=pa.st;P[o]=p0[0]-st[0]*spread*1.2+x*spread;P[o+1]=p0[1]-st[1]*spread*1.2+y*spread*.6;P[o+2]=p0[2]-st[2]*spread*1.2+z*spread;
    V[o]=st[0]*spd+(rnd()-.5)*.3*spd;V[o+1]=st[1]*spd+(rnd()-.5)*.3*spd;V[o+2]=st[2]*spd+(rnd()-.5)*.3*spd}
  if(!p.takeoff)for(let k=0;k<Math.min(p.stragglers|0,Math.max(1,F[0].count|0)-1);k++){const i=fs[0]+Math.max(1,F[0].count|0)-1-k,o=i*3,st=PA[0].st,b=spread*(3+rnd()*2.5);P[o]-=st[0]*b;P[o+1]-=st[1]*b-(rnd()-.5)*spread*.6;P[o+2]-=st[2]*b;cruise[i]*=1.3;strag[i]=1}
  const ph=[rnd()*9,rnd()*9,rnd()*9,rnd()*9,rnd()*9,rnd()*9],kf=2.4/spread;
  const gl=new Float64Array(N),gs=new Uint8Array(N),tmr=new Float64Array(N),beats=new Int32Array(N);
  const bank=new Float64Array(N),fold=new Float64Array(N),fan=new Float64Array(N),alarm=new Float64Array(N),alarm2=new Float64Array(N),dodge=new Float64Array(N*3),dodge2=new Float64Array(N*3);
  const cell=Math.max(4.5,sepR*.8),rings=Math.ceil(Math.max(R,sepR)/cell)+1,HB=1<<15,HM=HB-1,hStart=new Int32Array(HB+1),hCnt=new Int32Array(HB),hIdx=new Int32Array(N),hOf=new Int32Array(N),key=(a,b,c)=>(((a*73856093)^(b*19349663)^(c*83492791))>>>0)&HM;
  const fleeR=spread*.6,G=.03*spd,dists=new Float32Array(N),KM=Math.max(K,24),nk=new Int32Array(KM),nd=new Float64Array(KM),sNk=new Int32Array(8),sdd=new Float64Array(8),mob=new Uint8Array(N),NBK=new Int32Array(N*KM),NBc=new Uint8Array(N),SBK=new Int32Array(N*8),SBc=new Uint8Array(N);
  const sCar=new Float64Array(NF),inTh=new Float64Array(NF),naF=new Float64Array(NF),landT0=new Float64Array(NF),cars=new Array(NF);
  let pp=null,pv=[0,0,0],pm='soar',ptm=0,pwait=0,ptg=-1,patk='stoop';const pstat={attacks:0};
  for(let t=0;t<T;t++){
    const off=t*N*3,o1=t*N;
    for(let k=0;k<N*3;k++){pos[off+k]=P[k];vel[off+k]=V[k]}
    const gs3=new Float64Array(NG*7);
    for(let i=0;i<N;i++){PH[o1+i]=phase[i];GL[o1+i]=gl[i];BK[o1+i]=bank[i];FD[o1+i]=fold[i];FN[o1+i]=fan[i];PE[o1+i]=pe[i];FL[o1+i]=fl[i];PT[o1+i]=pt[i];
      for(const g of[0,fk[i]+1]){const b=g*7;gs3[b]+=P[i*3];gs3[b+1]+=P[i*3+1];gs3[b+2]+=P[i*3+2];gs3[b+6]++;if(md[i]!==1){gs3[b+3]+=V[i*3];gs3[b+4]+=V[i*3+1];gs3[b+5]+=V[i*3+2]}}}
    for(let g=0;g<NG;g++){const b=g*7,n=gs3[b+6]||1,cx=gs3[b]/n,cy=gs3[b+1]/n,cz=gs3[b+2]/n,q=(t*NG+g)*3;cen[q]=cx;cen[q+1]=cy;cen[q+2]=cz;
      const hv=len([gs3[b+3],0,gs3[b+5]])>1e-6?norm([gs3[b+3],gs3[b+4]*.3,gs3[b+5]]):horiz(PA[Math.max(0,g-1)].st);hd[q]=hv[0];hd[q+1]=hv[1];hd[q+2]=hv[2];
      let m=0;const stp=Math.max(1,Math.floor(N/600));for(let i=0;i<N;i+=stp)if(g===0||fk[i]===g-1)dists[m++]=Math.hypot(P[i*3]-cx,P[i*3+1]-cy,P[i*3+2]-cz);
      const sd=Array.from(dists.subarray(0,m)).sort((a,b)=>a-b);rad[t*NG+g]=Math.max((sd[Math.min(m-1,Math.floor(m*.88))]||0)+p.size,spread*.9);radA[t*NG+g]=Math.max((sd[Math.min(m-1,Math.floor(m*.985))]||0)+p.size*1.5,spread*.9)}
    const cx=cen[t*NG*3],cy=cen[t*NG*3+1],cz=cen[t*NG*3+2],fw=[hd[t*NG*3],hd[t*NG*3+1],hd[t*NG*3+2]],rw=norm(cross(fw,[0,1,0]));
    // spatial hash rebuilt each step with a counting sort into flat arrays (no per-step allocation)
    naF.fill(0);hCnt.fill(0);
    for(let i=0;i<N;i++){if(md[i]===1){hOf[i]=-1;continue}naF[fk[i]]++;const k=key(Math.floor(P[i*3]/cell),Math.floor(P[i*3+1]/cell),Math.floor(P[i*3+2]/cell));hOf[i]=k;hCnt[k]++}
    {let acc=0;for(let k=0;k<HB;k++){hStart[k]=acc;acc+=hCnt[k]}hStart[HB]=acc;hCnt.fill(0);for(let i=0;i<N;i++){const k=hOf[i];if(k<0)continue;hIdx[hStart[k]+hCnt[k]++]=i}}
    const na=naF.reduce((a,b)=>a+b,0);
    if(p.predator>0&&na){
      // falcon: waits high above, picks a bird at the edge of the flock (or a straggler), then either stoops from above at high speed
      // or chases level; it turns less sharply than a starling, overshoots, climbs back and repeats
      if(!pp){pp=[cx-fw[0]*spread*4,cy+spread*2.5,cz-fw[2]*spread*4];pv=mul(fw,spd*1.1);pm='soar';ptm=0;pwait=(110+rnd()*90)/(p.predator+.1)}
      ptm++;let tg,vs,tr;
      if(pm==='soar'){const w=t*.012;tg=[cx+Math.cos(w)*spread*3,cy+spread*2.2,cz+Math.sin(w)*spread*3];vs=spd*1.2;tr=.05;
        if(ptm>pwait){let best=-1,bs=-1;for(let s2=0;s2<80;s2++){const j=Math.floor(rnd()*N);if(md[j]!==0)continue;const q=(t*NG+fk[j]+1)*3,d=Math.hypot(P[j*3]-cen[q],P[j*3+1]-cen[q+1],P[j*3+2]-cen[q+2])*(strag[j]?3:1);if(d>bs){bs=d;best=j}}
          if(best>=0){ptg=best;patk=rnd()<.55?'stoop':'chase';pm='attack';ptm=0;pstat.attacks++}}}
      else if(pm==='attack'){const q=ptg*3,dd=Math.hypot(P[q]-pp[0],P[q+1]-pp[1],P[q+2]-pp[2]);vs=patk==='stoop'?spd*2.8:spd*1.7;tr=patk==='stoop'?.07:.11;
        const lead=Math.min(dd/vs,25);tg=[P[q]+V[q]*lead,Math.max(3,P[q+1]+V[q+1]*lead),P[q+2]+V[q+2]*lead];
        if(dd<Math.max(2,p.size*1.2)||ptm>260||md[ptg]!==0){pm='rise';ptm=0}}
      else{const h=horiz(pv);tg=[pp[0]+h[0]*40,cy+spread*2.5,pp[2]+h[2]*40];vs=spd*1.1;tr=.04;if(ptm>90){pm='soar';ptm=0;pwait=(110+rnd()*90)/(p.predator+.1)}}
      const dv=norm(sub(tg,pp)),cap=tr*spd*2;let ex=dv[0]*vs-pv[0],ey=dv[1]*vs-pv[1],ez=dv[2]*vs-pv[2];const el=Math.hypot(ex,ey,ez);if(el>cap){ex*=cap/el;ey*=cap/el;ez*=cap/el}
      pv[0]+=ex;pv[1]+=ey;pv[2]+=ez;for(let k=0;k<3;k++)pp[k]+=pv[k];if(pp[1]<2){pp[1]=2;pv[1]=Math.max(0,pv[1])}}
    const pS=pp?len(pv)/spd:0;
    if(pp){PP[t*3]=pp[0];PP[t*3+1]=pp[1];PP[t*3+2]=pp[2];PV[t*3]=pv[0];PV[t*3+1]=pv[1];PV[t*3+2]=pv[2]}
    if(!pure&&p.waves>0&&na&&rnd()<p.waves*.015){const i0=Math.floor(rnd()*N);if(md[i0]===0){const sg=rnd()<.5?-1:1,dv=norm([rw[0]*sg,(rnd()-.5)*.8,rw[2]*sg]);alarm[i0]=1;dodge[i0*3]=dv[0];dodge[i0*3+1]=dv[1];dodge[i0*3+2]=dv[2]}}
    if(!pure&&p.splits>0&&na){if(!splitT&&rnd()<p.splits*.004){splitT=180;for(let i=0;i<N;i++){const q=(t*NG+fk[i]+1)*3;side[i]=((P[i*3]-cen[q])*rw[0]+(P[i*3+2]-cen[q+2])*rw[2])>0?1:-1}}else if(splitT)splitT--}
    const spl=splitT?Math.sin(Math.PI*(1-splitT/180)):0;
    if(!pure&&p.swoops>0&&na&&rnd()<p.swoops*.02){const i0=Math.floor(rnd()*N),o=i0*3;if(md[i0]===0&&!sw[i0]&&!shOn[i0]){sw[i0]=70;swg[o]=P[o]+V[o]*28;swg[o+1]=1.5+rnd()*2;swg[o+2]=P[o+2]+V[o+2]*28}}
    for(let i=0;i<N;i++)if(strag[i]){const q=(t*NG+fk[i]+1)*3;if(Math.hypot(P[i*3]-cen[q],P[i*3+1]-cen[q+1],P[i*3+2]-cen[q+2])<spread*.8){strag[i]=0;cruise[i]/=1.3}}
    // flock forms a drawn shape on a plane facing the camera
    if(SH&&t===tS-shRin){const air=[];for(let i=0;i<N;i++)if(md[i]===0)air.push(i);
      if(air.length){let C=[0,0,0];for(const i of air)C=add(C,[P[i*3],P[i*3+1],P[i*3+2]]);C=mul(C,1/air.length);C=add(C,mul(fw,spread*.6));
        const yaw=SH.cam.yaw+(SH.cam.mode==='chase'?Math.atan2(-fw[0],-fw[2]):0),e=[Math.cos(SH.cam.pitch)*Math.sin(yaw),Math.sin(SH.cam.pitch),Math.cos(SH.cam.pitch)*Math.cos(yaw)],fC=mul(e,-1),Rr=norm(cross(fC,[0,1,0])),Uu=cross(Rr,fC),sc=SH.size*spread;
        const hil=(x,y)=>{let d=0,n=1024;x=clamp(Math.floor(x*1023),0,1023);y=clamp(Math.floor(y*1023),0,1023);for(let s=n/2;s>0;s=Math.floor(s/2)){const rx=(x&s)>0?1:0,ry=(y&s)>0?1:0;d+=s*s*((3*rx)^ry);if(ry===0){if(rx===1){x=s-1-x;y=s-1-y}const tt=x;x=y;y=tt}}return d};
        const bp=air.map(i=>{const d=[P[i*3]-C[0],P[i*3+1]-C[1],P[i*3+2]-C[2]];return[i,dot(d,Rr),dot(d,Uu)]});
        let mx=1e-6;for(const b of bp)mx=Math.max(mx,Math.abs(b[1]),Math.abs(b[2]));
        bp.sort((a,b)=>hil(a[1]/mx/2+.5,a[2]/mx/2+.5)-hil(b[1]/mx/2+.5,b[2]/mx/2+.5));
        const K=SH.tg.length,tp=Array.from({length:air.length},(_,j)=>SH.tg[Math.floor(j*K/air.length)]).sort((a,b)=>hil(a[0]+.5,a[1]+.5)-hil(b[0]+.5,b[1]+.5));
        bp.forEach((b,j)=>{const q=tp[j],w=add(C,add(mul(Rr,q[0]*sc),mul(Uu,q[1]*sc))),o=b[0]*3;shT[o]=w[0];shT[o+1]=Math.max(3,w[1]);shT[o+2]=w[2];shOn[b[0]]=1})}}
    const shW=!SH||t<tS-shRin?0:t<tS?sstep((t-tS+shRin)/shRin):t<tS+shH?1:t<tS+shH+shRout?1-sstep((t-tS-shH)/shRout):0;
    for(let k=0;k<NF;k++){const pa=PA[k];let cf=R0[k]&&t<tMid[k]?0:1;cf*=1-shW;if(inTh[k]>naF[k]*.3)cf*=.35;sCar[k]+=spd*cf;if(p.land)sCar[k]=Math.min(sCar[k],pa.total);cars[k]=pa.at(sCar[k]);
      if(p.land&&!R1[k]&&sCar[k]>=pa.total-spread*.5){const fl2=[];for(let i=fs[k];i<fs[k]+Math.max(1,F[k].count|0);i++)if(md[i]!==1)fl2.push(i);
        if(fl2.length){const r=makeRoost(cAt(k,1),pa.endT,fl2.length);R1[k]=r;landT0[k]=t;
          fl2.sort((a,b)=>((P[a*3]-r.c[0])*r.lt[0]+(P[a*3+2]-r.c[2])*r.lt[2])-((P[b*3]-r.c[0])*r.lt[0]+(P[b*3+2]-r.c[2])*r.lt[2]));
          const sp2=r.spots.slice().sort((a,b)=>a.lat-b.lat||a.w-b.w);fl2.forEach((i,j)=>{land[i]=sp2[j];md[i]=2;shOn[i]=0;sw[i]=0})}}}
    inTh.fill(0);
    for(let i=0;i<N;i++){
      const o=i*3;A[o]=A[o+1]=A[o+2]=0;lift[i]=0;alarm2[i]=0;if(md[i]!==0)continue;
      const px=P[o],py=P[o+1],pz=P[o+2],vx=V[o],vy=V[o+1],vz=V[o+2],vl=Math.hypot(vx,vy,vz)||1,k0=fk[i],car=cars[k0];
      let ax=0,ay=0,az=0,sx=0,sy=0,sz=0,kc=0;
      const gx=Math.floor(px/cell),gy=Math.floor(py/cell),gz=Math.floor(pz/cell);
      // neighbours: k nearest in view (topological), or everyone within a radius (metric), found by growing shells of grid cells
      let Ki=K,Ri=R;const ru=rule[i];if(ru===1||(ru===2&&mob[i])){Ki=KM;Ri=ru===1?R:Math.min(R*1.5,Wb(i)*7)}
      let ks=0;
      // big flocks refresh each bird's neighbour list every other step; in between the same birds are re-measured
      const fresh=N<900||((i+t)&1)===0;
      if(!fresh){const nb=i*KM,sb=i*8;for(let m=0;m<NBc[i];m++){const j=NBK[nb+m],q=j*3,d=Math.hypot(P[q]-px,P[q+1]-py,P[q+2]-pz);if(d>0){let m2=kc++;while(m2>0&&nd[m2-1]>d){nd[m2]=nd[m2-1];nk[m2]=nk[m2-1];m2--}nd[m2]=d;nk[m2]=j}}
        for(let m=0;m<SBc[i];m++){const j=SBK[sb+m],q=j*3,d=Math.hypot(P[q]-px,P[q+1]-py,P[q+2]-pz);if(d>0&&d<sepR){sdd[ks]=d;sNk[ks++]=j}}}
      else for(let rg=1;rg<=rings;rg++){const near=(rg-1)*cell;if(rg>1&&(kc>=Ki?near>nd[Ki-1]:near>Ri)&&(ks>=8?near>sdd[7]:near>sepR))break;
      for(let a=-rg;a<=rg;a++)for(let b=-rg;b<=rg;b++)for(let c=-rg;c<=rg;c++){if(rg>1&&Math.abs(a)<rg&&Math.abs(b)<rg&&Math.abs(c)<rg)continue;const hk=key(gx+a,gy+b,gz+c),h0=hStart[hk],h1=h0+hCnt[hk];
        for(let hh=h0;hh<h1;hh++){const j=hIdx[hh];if(j===i)continue;const q=j*3,dx=P[q]-px,dy=P[q+1]-py,dz=P[q+2]-pz,d=Math.hypot(dx,dy,dz);if(d===0)continue;
          if(d<sepR){if(ks<8){let m=ks++;while(m>0&&sdd[m-1]>d){sdd[m]=sdd[m-1];sNk[m]=sNk[m-1];m--}sdd[m]=d;sNk[m]=j}else if(d<sdd[7]){let m=7;while(m>0&&sdd[m-1]>d){sdd[m]=sdd[m-1];sNk[m]=sNk[m-1];m--}sdd[m]=d;sNk[m]=j}}
          if(d>Ri||(dx*vx+dy*vy+dz*vz)/(vl*d)<-.8)continue;
          if(kc<Ki){let m=kc++;while(m>0&&nd[m-1]>d){nd[m]=nd[m-1];nk[m]=nk[m-1];m--}nd[m]=d;nk[m]=j}
          else if(d<nd[Ki-1]){let m=Ki-1;while(m>0&&nd[m-1]>d){nd[m]=nd[m-1];nk[m]=nk[m-1];m--}nd[m]=d;nk[m]=j}}}}
      if(fresh){NBc[i]=kc;SBc[i]=ks;for(let m=0;m<kc;m++)NBK[i*KM+m]=nk[m];for(let m=0;m<ks;m++)SBK[i*8+m]=sNk[m]}
      for(let m=0;m<ks;m++){const q=sNk[m]*3,dx=P[q]-px,dy=P[q+1]-py,dz=P[q+2]-pz,d=sdd[m],f=(1-d/sepR)/d;sx-=dx*f;sy-=dy*f;sz-=dz*f}
      let al=alarm[i]*.92,dj=-1;for(let m=0;m<kc;m++){const j=nk[m];if(alarm[j]>.2&&alarm[j]*.88>al){al=alarm[j]*.88;dj=j}}
      alarm2[i]=al<.02?0:al;const ds=dj>=0?dj*3:o;dodge2[o]=dodge[ds];dodge2[o+1]=dodge[ds+1];dodge2[o+2]=dodge[ds+2];
      const sk=.1*p.separation*spd;ax+=sx*sk;ay+=sy*sk;az+=sz*sk;
      let pullW=p.pull,carOff=null;
      if(p.form==='v'){
        const n0=Math.max(1,F[k0].count|0),gsz=Math.min(n0,25),NGv=Math.ceil(n0/gsz),g=Math.floor(lk[i]/gsz),li=fs[k0]+g*gsz,kk=lk[i]-g*gsz;
        if(kk>0&&md[li]===0){const q=li*3,fj=norm([V[q],V[q+1]*.3,V[q+2]]),rj=norm(cross(fj,[0,1,0])),side=kk%2?1:-1,dp=Math.ceil(kk/2),wob=Math.sin(t*.05+i)*gap*.08;
          const lat=Wb(i)*.904,tx=P[q]-fj[0]*dp*gap*.8+rj[0]*side*(dp*lat+wob),ty=P[q+1]-fj[1]*dp*gap*.8,tz=P[q+2]-fj[2]*dp*gap*.8+rj[2]*side*(dp*lat+wob);
          ax+=((tx-px)*.2+V[q]-vx)*.35*p.align;ay+=((ty-py)*.2+V[q+1]-vy)*.35*p.align;az+=((tz-pz)*.2+V[q+2]-vz)*.35*p.align;pullW*=.05}
        else if(NGv>1){const o2=(g-(NGv-1)/2)*gsz*gap*.5;carOff=[rw[0]*o2-fw[0]*(g%2)*gap*4,0,rw[2]*o2-fw[2]*(g%2)*gap*4]}
      }else if(kc>0){let avx=0,avy=0,avz=0,apx=0,apy=0,apz=0;
        let wsum=0;for(let m=0;m<kc;m++){const j=nk[m],q=j*3,w=ru===3?.25+6*Math.max(0,rank[j]-rank[i]):1;wsum+=w;avx+=V[q]*w;avy+=V[q+1]*w;avz+=V[q+2]*w;apx+=P[q]*w;apy+=P[q+1]*w;apz+=P[q+2]*w}
        ax+=(avx/wsum-vx)*.06*p.align;ay+=(avy/wsum-vy)*.06*p.align;az+=(avz/wsum-vz)*.06*p.align;
        let ux=0,uy=0,uz=0;for(let m=0;m<kc;m++){const q=nk[m]*3,d=nd[m]||1;ux+=(P[q]-px)/d;uy+=(P[q+1]-py)/d;uz+=(P[q+2]-pz)/d}const cent=Math.hypot(ux,uy,uz)/kc;
        const ch=.04*p.cohesion*(1+1.6*alarm2[i])*(1+(p.edgePull==null?4:p.edgePull)*cent*cent);ax+=(apx/wsum-px)*ch;ay+=(apy/wsum-py)*ch;az+=(apz/wsum-pz)*ch}
      {const q=(t*NG+k0+1)*3,gc=(pure?(p.farSight==null?.0004:p.farSight*.0004):.001)*p.cohesion*(1-.8*spl);ax+=(cen[q]-px)*gc;ay+=(cen[q+1]-py)*gc;az+=(cen[q+2]-pz)*gc}
      if(spl>0){const o2=side[i]*spread*1.6*spl;carOff=carOff?[carOff[0]+rw[0]*o2,0,carOff[2]+rw[2]*o2]:[rw[0]*o2,0,rw[2]*o2]}
      if(sw[i]>0){sw[i]--;if(sw[i]>32){const dx=swg[o]-px,dy=swg[o+1]-py,dz=swg[o+2]-pz,d=Math.hypot(dx,dy,dz)||1;ax+=(dx/d*spd*1.4-vx)*.12;ay+=(dy/d*spd*1.4-vy)*.12;az+=(dz/d*spd*1.4-vz)*.12;pullW*=.15;if(py<swg[o+1]+1.5)sw[i]=Math.min(sw[i],32)}}
      if(pure){const rc=RC[k0],dx=rc[0]-px,dz=rc[2]-pz,dh=Math.hypot(dx,dz)||1,rr=spread*1.8,w=clamp((dh-rr)/rr,0,1.5)*.03*p.pull;
        ax+=(dx/dh*spd-vx)*w;az+=(dz/dh*spd-vz)*w;ay+=clamp(rc[1]-py,-30,30)*.004}
      else{const cx2=car[0]+(carOff?carOff[0]:0),cz2=car[2]+(carOff?carOff[2]:0),dx=cx2-px,dy=car[1]-py,dz=cz2-pz,d=Math.hypot(dx,dy,dz)||1,g=clamp(d/spread,.3,2)*.025*pullW;
        ax+=(dx/d*spd*1.1-vx)*g;ay+=(dy/d*spd*1.1-vy)*g;az+=(dz/d*spd*1.1-vz)*g}
      {const nzs=(p.noise==null?.5:p.noise)*.05*spd*(p.form==='v'?.25:1);for(let a=0;a<3;a++)nz[o+a]=nz[o+a]*.9+(rnd()-.5)*.6*nzs;ax+=nz[o];ay+=nz[o+1]*.5;az+=nz[o+2]}
      if(!(sw[i]>0))ay-=vy*.07*(p.level==null?1:p.level)*(1-.7*alarm2[i]);
      if(p.turb>0){const tt=t*.03,s=.07*p.turb*spd;
        ax+=s*(Math.sin(kf*py+tt+ph[0])+Math.sin(kf*pz*.8-tt*.7+ph[1]));
        ay+=s*.6*(Math.sin(kf*pz+tt*.9+ph[2])+Math.sin(kf*px*.7+tt*.6+ph[3]));
        az+=s*(Math.sin(kf*px+tt*.8+ph[4])+Math.sin(kf*py*.9-tt+ph[0]))}
      for(const th of TH){const dx=px-th.x,dz=pz-th.z,d=Math.hypot(dx,dz)||1;if(d<th.r){const f=(1-d/th.r)*p.thermalStr;lift[i]+=f;
        ay+=.035*spd*f;ax+=(-dz/d)*.05*spd*f;az+=(dx/d)*.05*spd*f;const rr=(d-th.r*.45)/th.r;ax-=dx/d*rr*.04*spd*f;az-=dz/d*rr*.04*spd*f}}
      if(lift[i]>.05)inTh[k0]++;
      if(ru===2)mob[i]=pp&&Math.hypot(px-pp[0],py-pp[1],pz-pp[2])<spread*2.5?1:0;
      if(pp){const dx=px-pp[0],dy=py-pp[1],dz=pz-pp[2],d=Math.hypot(dx,dy,dz)||1,dR=fleeR*(.7+.25*pS);
        if(d<dR){const th=1-d/dR,pn=norm(pv),al2=(dx*pn[0]+dy*pn[1]+dz*pn[2]);
          // get out of the falcon's line of flight: mostly sideways, partly straight away; a fast stoop makes the escape radial (flash expansion)
          let lx=dx-pn[0]*al2,ly=dy-pn[1]*al2,lz=dz-pn[2]*al2;const ln=Math.hypot(lx,ly,lz)||1,rad=clamp(pS/2.8,0,1);
          let ex=lx/ln*(1-rad*.5)+dx/d*(.4+rad),ey=ly/ln*(1-rad*.5)+dy/d*(.4+rad)-(pp[1]>py&&py>15?.25:0),ez=lz/ln*(1-rad*.5)+dz/d*(.4+rad);const en=Math.hypot(ex,ey,ez)||1;ex/=en;ey/=en;ez/=en;
          const f=th*(.25+.2*pS)*p.predator*spd;ax+=ex*f;ay+=ey*f;az+=ez*f;
          const a3=.6+.4*th;if(a3>alarm2[i]){alarm2[i]=a3;dodge2[o]=ex;dodge2[o+1]=ey;dodge2[o+2]=ez}}}
      const gu=gustAt(px,pz,t);if(gu>.3&&alarm2[i]<gu*.3)alarm2[i]=gu*.3;
      if(alarm2[i]>0){const f=alarm2[i]*.12*spd;ax+=dodge2[o]*f;ay+=dodge2[o+1]*f;az+=dodge2[o+2]*f}
      if(py<4&&!(sw[i]>32))ay+=(4-py)*.05;
      shw[i]=shOn[i]?shW:0;
      if(shw[i]>0){const w=shw[i],k2=1-.92*w;ax*=k2;ay*=k2;az*=k2;const dx=shT[o]-px,dy=shT[o+1]-py,dz=shT[o+2]-pz,d=Math.hypot(dx,dy,dz)||1,sp1=Math.min(d*.14,cruise[i]*1.4);
        let tx=dx/d*sp1,ty=dy/d*sp1,tz=dz/d*sp1;const sv=.06*spd*clamp(1-d/(p.size*4),0,1);tx+=-dz/d*sv;tz+=dx/d*sv;ax+=(tx-vx)*.3*w;ay+=(ty-vy)*.3*w;az+=(tz-vz)*.3*w}
      A[o]=ax;A[o+1]=ay;A[o+2]=az}
    for(let i=0;i<N;i++){const o=i*3,sp=SPI[i],k0=fk[i];
      if(md[i]===1){
        if(tk[i]>=0&&t>=tk[i]){md[i]=0;tk[i]=-1;const f=R0[k0].fh;
          if(p.takeoffMode==='burst'){V[o]=(flee[o]*.7+f[0]*.2)*spd;V[o+1]=spd*.8;V[o+2]=(flee[o+2]*.7+f[2]*.2)*spd;alarm[i]=1;dodge[o]=flee[o];dodge[o+1]=.3;dodge[o+2]=flee[o+2]}
          else{const fv=rotY(f,yaw0[i]*.3);V[o]=fv[0]*spd*.6;V[o+1]=spd*.55;V[o+2]=fv[2]*spd*.6}gs[i]=0;phase[i]=0;pt[i]=0}
        else{ // idle life on the perch: wing flicks, turning round, shuffling along, pecking
          const lv=p.idle==null?1:p.idle;if(lv>0&&!flick[i]&&!shuf[i]&&!peck[i]){const r=rnd();
            if(r<.004*lv)flick[i]=8+Math.floor(rnd()*10);else if(r<.012*lv)yawT[i]=yaw0[i]+(rnd()-.5)*1.8;
            else if(r<.016*lv){shuf[i]=7;shd[i]=(rnd()<.5?-1:1)*spacing*(.25+rnd()*.45)}else if(r<(.016+(rground[i]?.014:.004))*lv)peck[i]=12}
          yaw0[i]+=(yawT[i]-yaw0[i])*.15;
          if(flick[i]>0){flick[i]--;pe[i]+=(.32-pe[i])*.4;phase[i]+=p.flap*sp.flapMul*1.3}else pe[i]=Math.min(1,pe[i]+.12);
          if(shuf[i]>0){shuf[i]--;const k=shd[i]/7,hp=Math.sin(Math.PI*shuf[i]/7)*Wb(i)*.08;if(rground[i]){const fv=rotY([rfh[o],0,rfh[o+2]],yaw0[i]);P[o]+=fv[0]*Math.abs(k);P[o+2]+=fv[2]*Math.abs(k)}else{P[o]+=rlt[o]*k;P[o+2]+=rlt[o+2]*k}P[o+1]+=shuf[i]>3?hp*.3:-hp*.3}
          pt[i]=peck[i]>0?-.9*Math.sin(Math.PI*(12-peck[i]--)/12):0;
          const fv=rotY([rfh[o],0,rfh[o+2]],yaw0[i]);V[o]=fv[0]*.01*spd;V[o+1]=0;V[o+2]=fv[2]*.01*spd;
          fl[i]=Math.max(0,fl[i]-.15);bank[i]*=.8;continue}}
      if(md[i]===2){
        const L=land[i],r=R1[k0],tp=[L.pos[0],L.pos[1]+Wb(i)*.1,L.pos[2]],dx=tp[0]-P[o],dy=tp[1]-P[o+1],dz=tp[2]-P[o+2],d=Math.hypot(dx,dy,dz),f=r.fh;
        const back=Math.min(d*.25,spread*.4),up=Math.min(d*.18,spread*.25),aim=[tp[0]-f[0]*back,tp[1]+up,tp[2]-f[2]*back];
        const ex=aim[0]-P[o],ey=aim[1]-P[o+1],ez=aim[2]-P[o+2],ed=Math.hypot(ex,ey,ez)||1,dsp=clamp(ed*.06,.1*spd,cruise[i]*1.05);
        let ax=(ex/ed*dsp-V[o])*.15,ay=(ey/ed*dsp-V[o+1])*.15,az=(ez/ed*dsp-V[o+2])*.15;const al=Math.hypot(ax,ay,az),mx=.15*spd;if(al>mx){ax*=mx/al;ay*=mx/al;az*=mx/al}
        V[o]+=ax;V[o+1]+=ay;V[o+2]+=az;const wf=clamp(d/spread,0,1)*wb;P[o]+=V[o]+wd[0]*wf;P[o+1]+=V[o+1];P[o+2]+=V[o+2]+wd[2]*wf;
        fl[i]=clamp(1-d/(Wb(i)*7),0,1);bank[i]*=.9;gs[i]=0;gl[i]=Math.max(0,gl[i]-.2);phase[i]+=p.flap*sp.flapMul*fm[i]*(.8+fl[i]*.7);fold[i]=0;fan[i]+=(fl[i]-fan[i])*.2;
        if(d<Wb(i)*.45||t-landT0[k0]>700){md[i]=1;P[o]=tp[0];P[o+1]=tp[1];P[o+2]=tp[2];perch(i,r,L);yawT[i]=yaw0[i];yaw0[i]=yaw0[i]*.3;const fv=rotY(f,yaw0[i]);V[o]=fv[0]*.01*spd;V[o+1]=0;V[o+2]=fv[2]*.01*spd}
        continue}
      const vx=V[o],vy=V[o+1],vz=V[o+2],s=Math.hypot(vx,vy,vz)||1,f0=vx/s,f1=vy/s,f2=vz/s;
      const ax=A[o],ay=A[o+1],az=A[o+2],ap=ax*f0+ay*f1+az*f2;let lx=ax-f0*ap,ly=ay-f1*ap,lz=az-f2*ap;
      const ml=.1*spd*p.agility*(1+alarm2[i]*1.2+shw[i]*3),ll=Math.hypot(lx,ly,lz);if(ll>ml){lx*=ml/ll;ly*=ml/ll;lz*=ml/ll}
      const flp=1-gl[i];
      let along=clamp(ap,-.03*spd*(1+3*shw[i]),.03*spd)+(cruise[i]-s)*.05*(.35+.65*flp)*(1-shw[i])-G*f1*(1-shw[i])-.003*spd*gl[i];
      along=clamp(along,-.06*spd*(1+2*shw[i]),.06*spd);
      let nx=vx+f0*along+lx,ny=vy+f1*along+ly-.004*spd*gl[i],nz=vz+f2*along+lz;
      const ns=Math.hypot(nx,ny,nz)||1,cs=clamp(ns,spd*(.45-.37*shw[i]),spd*2);nx*=cs/ns;ny*=cs/ns;nz*=cs/ns;
      const rh=norm(cross([f0,f1,f2],[0,1,0])),latR=lx*rh[0]+ly*rh[1]+lz*rh[2],tb=clamp(Math.atan2(latR,.035*spd),-1.3,1.3),rr=.1+.15*alarm2[i];
      bank[i]+=clamp(tb-bank[i],-rr,rr);
      const gu=gustAt(P[o],P[o+2],t);if(gu>0)bank[i]+=gu*.08*Math.sin(t*.7+i*1.7);
      const effort=clamp(.45+(cruise[i]-s)/cruise[i]*4+f1*2.5+alarm2[i]*.9-lift[i]*.7+gu*.3,0,1.8);
      if(gs[i]===0){const prev=phase[i];phase[i]+=p.flap*sp.flapMul*fm[i]*(.7+.5*effort);gl[i]=Math.max(0,gl[i]-.25);
        if(Math.floor(phase[i]/TAU)>Math.floor(prev/TAU)){beats[i]++;
          if(beats[i]>=nb[i]){beats[i]=0;nb[i]=1+Math.floor(rnd()*5);const ch=effort<1.1?clamp(p.glide*sp.glideMul*(1-f1*3)+lift[i]*.5,0,.97):0;
            if(rnd()<ch){gs[i]=1;tmr[i]=(6+rnd()*26)*(.4+p.glide*sp.glideMul)*(1+lift[i])}}}}
      else{tmr[i]--;gl[i]=Math.min(1,gl[i]+.18);if(tmr[i]<=0||effort>1.25){gs[i]=0;phase[i]=Math.ceil(phase[i]/TAU)*TAU}}
      fold[i]=clamp((-f1-.25)*2.5,0,1)*gl[i];
      fan[i]+=(clamp(-ap/(.02*spd)*.5+Math.abs(bank[i])*.5,0,1)-fan[i])*.2;
      pe[i]=Math.max(0,pe[i]-.15);fl[i]=Math.max(0,fl[i]-.1);
      const wv=wb*(1+gu)+gu*spd*.25;
      V[o]=nx;V[o+1]=ny;V[o+2]=nz;P[o]+=nx+wd[0]*wv;P[o+1]+=ny;P[o+2]+=nz+wd[2]*wv;if(P[o+1]<1.2&&!(sw[i]>0)){P[o+1]=1.2;if(V[o+1]<0)V[o+1]*=-.3}}
    alarm.set(alarm2);dodge.set(dodge2);
  }
  // smoothed camera helpers per group (0 = all flocks, k+1 = flock k)
  // the radius used for auto zoom looks ahead (rolling max) so the camera starts pulling back before the flock spreads
  const rmax=(a,w)=>a.map((_,i)=>{let m=0;for(let k=Math.max(0,i-w);k<=Math.min(a.length-1,i+w);k++)if(a[k]>m)m=a[k];return m});
  const cenS=[],hdS=[],radS=[],radAS=[];
  for(let g=0;g<NG;g++){cenS.push([0,1,2].map(a=>smooth1(Array.from({length:T},(_,t)=>cen[(t*NG+g)*3+a]),14,2)));
    hdS.push([0,2].map(a=>smooth1(Array.from({length:T},(_,t)=>hd[(t*NG+g)*3+a]),24,2)));
    radS.push(smooth1(rmax(Array.from({length:T},(_,t)=>rad[t*NG+g]),10),16,2));radAS.push(smooth1(rmax(Array.from({length:T},(_,t)=>radA[t*NG+g]),30),20,2))}
  const roosts=[...R0,...R1].filter(Boolean).map(r=>({type:r.type,wires:r.wires,c:r.c,lt:r.lt,fh:r.fh,len:r.len,ry:r.ry,width:r.width}));
  return{N,T,pos,vel,PH,GL,BK,FD,FN,PE,FL,PT,shape:SH?{tS,shH}:null,cen:cenS,hd:hdS,rad:radS,radA:radAS,traits,spk,fk:Array.from(fk),total:Math.max(...PA.map(a=>a.total)),pred:p.predator>0&&pp?{PP,PV,attacks:pstat.attacks}:null,pure,roosts,thermals:TH,wind:{d:wd,s:p.wind}}
}

