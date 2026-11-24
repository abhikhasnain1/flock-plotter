// ---------- realism metrics: the numbers field studies measure on real starling flocks
// polarization: Cavagna et al. 2010 (0.96 ± 0.03); nearest-neighbour distance, proportions, orientation, border density:
// Ballerini et al. 2008 (r1 0.68–1.51 m with a 0.4 m wingspan; I1:I2:I3 = 1 : 2.8 : 5.6; thin axis near vertical, |I1·g| = 0.93)
const REF={rank:[.7,.95],vlap:[0,.108],pol:[.93,.99],nnd:[1.7,3.8],w:[2.4,3.2],l:[4.6,6.6],vert:[.89,.97],border:[0,.95],axial:[0,.15],topo:[6,7]};
function eig3(C){ // Jacobi eigen-decomposition of a symmetric 3x3; returns [values, vectors as columns]
  const a=C.map(r=>r.slice()),v=[[1,0,0],[0,1,0],[0,0,1]];
  for(let sw=0;sw<30;sw++){let off=Math.abs(a[0][1])+Math.abs(a[0][2])+Math.abs(a[1][2]);if(off<1e-12)break;
    for(const[p,q]of[[0,1],[0,2],[1,2]]){if(Math.abs(a[p][q])<1e-15)continue;
      const th=(a[q][q]-a[p][p])/(2*a[p][q]),t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),s=t*c;
      for(let k=0;k<3;k++){const akp=a[k][p],akq=a[k][q];a[k][p]=c*akp-s*akq;a[k][q]=s*akp+c*akq}
      for(let k=0;k<3;k++){const apk=a[p][k],aqk=a[q][k];a[p][k]=c*apk-s*aqk;a[q][k]=s*apk+c*aqk}
      for(let k=0;k<3;k++){const vkp=v[k][p],vkq=v[k][q];v[k][p]=c*vkp-s*vkq;v[k][q]=s*vkp+c*vkq}}}
  return[[a[0][0],a[1][1],a[2][2]],v]}
function flockStats(t,group){
  const p=S.p,N=sim.N,o=t*N*3,ids=[];
  for(let i=0;i<N;i++){if(group!=null&&sim.fk[i]!==group)continue;const q=o+i*3;if(Math.hypot(sim.vel[q],sim.vel[q+1],sim.vel[q+2])>p.speed*.2)ids.push(i)}
  const n=ids.length;if(n<12)return{n};
  // polarization and mean heading
  let sx=0,sy=0,sz=0,cx=0,cy=0,cz=0,wsum=0;
  for(const i of ids){const q=o+i*3,vl=Math.hypot(sim.vel[q],sim.vel[q+1],sim.vel[q+2]);sx+=sim.vel[q]/vl;sy+=sim.vel[q+1]/vl;sz+=sim.vel[q+2]/vl;cx+=sim.pos[q];cy+=sim.pos[q+1];cz+=sim.pos[q+2];
    wsum+=p.size*sim.traits[i].sm*Math.max(.2,1+p.sizeVar*sim.traits[i].sz)}
  const pol=Math.hypot(sx,sy,sz)/n,hv=norm([sx,sy,sz]),W=wsum/n;cx/=n;cy/=n;cz/=n;
  // nearest neighbours through a grid
  let cell=0;{let mx=1e-6;for(const i of ids){const q=o+i*3;mx=Math.max(mx,Math.abs(sim.pos[q]-cx),Math.abs(sim.pos[q+1]-cy),Math.abs(sim.pos[q+2]-cz))}cell=Math.max(W,mx*2/Math.cbrt(n))}
  const G=new Map(),key=(a,b,c)=>a+','+b+','+c;
  for(const i of ids){const q=o+i*3,k=key(Math.floor(sim.pos[q]/cell),Math.floor(sim.pos[q+1]/cell),Math.floor(sim.pos[q+2]/cell));let l=G.get(k);if(!l)G.set(k,l=[]);l.push(i)}
  const r1=new Float64Array(n),axialHit=new Uint8Array(n);
  ids.forEach((i,m)=>{const q=o+i*3,x=sim.pos[q],y=sim.pos[q+1],z=sim.pos[q+2],gx=Math.floor(x/cell),gy=Math.floor(y/cell),gz=Math.floor(z/cell);let bd=1e18,bj=-1;
    for(let rg=1;rg<8&&(bj<0||Math.sqrt(bd)>(rg-1)*cell);rg++)for(let a=-rg;a<=rg;a++)for(let b=-rg;b<=rg;b++)for(let c=-rg;c<=rg;c++){if(rg>1&&Math.abs(a)<rg&&Math.abs(b)<rg&&Math.abs(c)<rg)continue;const l=G.get(key(gx+a,gy+b,gz+c));if(!l)continue;
      for(const j of l){if(j===i)continue;const u=o+j*3,d=(sim.pos[u]-x)**2+(sim.pos[u+1]-y)**2+(sim.pos[u+2]-z)**2;if(d<bd){bd=d;bj=j}}}
    r1[m]=Math.sqrt(bd);if(bj>=0){const u=o+bj*3,d=r1[m]||1;axialHit[m]=Math.abs(((sim.pos[u]-x)*hv[0]+(sim.pos[u+1]-y)*hv[1]+(sim.pos[u+2]-z)*hv[2])/d)>.8?1:0}});
  const sorted=Array.from(r1).sort((a,b)=>a-b),med=sorted[Math.floor(n/2)];
  // inertia ellipsoid: thickness : width : length, and how vertical the thin axis is
  const C=[[0,0,0],[0,0,0],[0,0,0]];for(const i of ids){const q=o+i*3,d=[sim.pos[q]-cx,sim.pos[q+1]-cy,sim.pos[q+2]-cz];for(let a=0;a<3;a++)for(let b=0;b<3;b++)C[a][b]+=d[a]*d[b]/n}
  const[ev,V]=eig3(C),ord=[0,1,2].sort((a,b)=>ev[a]-ev[b]),sd=ord.map(k=>Math.sqrt(Math.max(ev[k],1e-9))),ax=ord.map(k=>[V[0][k],V[1][k],V[2][k]]);
  // border vs centre: ellipsoidal radius in the principal frame; compare nearest-neighbour distance of the outer 20% to the inner 50%
  const er=ids.map((i,m)=>{const q=o+i*3,d=[sim.pos[q]-cx,sim.pos[q+1]-cy,sim.pos[q+2]-cz];let r=0;for(let k=0;k<3;k++)r+=(dot(d,ax[k])/sd[k])**2;return[Math.sqrt(r),r1[m]]}).sort((a,b)=>a[0]-b[0]);
  const mean=a=>a.reduce((s,x)=>s+x[1],0)/(a.length||1),inner=mean(er.slice(0,Math.floor(n*.5))),outer=mean(er.slice(Math.floor(n*.8)));
  // pigeons: does front-to-back order follow the pecking order? (Pearson r between rank and position along the heading)
  let rank=null;{const rs=[],fs=[];for(const i of ids){if(sim.traits[i].rank==null)continue;const q=o+i*3;rs.push(sim.traits[i].rank);fs.push((sim.pos[q]-cx)*hv[0]+(sim.pos[q+1]-cy)*hv[1]+(sim.pos[q+2]-cz)*hv[2])}
    if(rs.length>4){const mr=rs.reduce((a,b)=>a+b)/rs.length,mf=fs.reduce((a,b)=>a+b)/fs.length;let a=0,b=0,c=0;for(let k=0;k<rs.length;k++){a+=(rs[k]-mr)*(fs[k]-mf);b+=(rs[k]-mr)**2;c+=(fs[k]-mf)**2}rank=a/Math.sqrt(b*c||1)}}
  // V-formations: wingtip overlap with the bird ahead, in wingspans (positive = overlapping)
  let vlap=null;{const rh=norm([-hv[2],0,hv[0]]);let sum=0,cnt=0;for(const i of ids){const q=o+i*3;let best=null,bd=1e9;
      for(const j of ids){if(j===i)continue;const u=o+j*3,dx=sim.pos[u]-sim.pos[q],dy=sim.pos[u+1]-sim.pos[q+1],dz=sim.pos[u+2]-sim.pos[q+2],al=dx*hv[0]+dy*hv[1]+dz*hv[2];if(al<=0||al>W*4)continue;const la=Math.abs(dx*rh[0]+dz*rh[2]);if(la<W*.3||la>W*1.6)continue;const d=Math.hypot(dx,dy,dz);if(d<bd){bd=d;best=la}}
      if(best!=null){sum+=(W-best)/W;cnt++}}if(cnt>2)vlap=sum/cnt}
  return{n,rank,vlap,pol,nnd:med/W,w:sd[1]/sd[0],l:sd[2]/sd[0],vert:Math.abs(ax[0][1]),border:outer/(inner||1),axial:axialHit.reduce((a,b)=>a+b,0)/n,topo:p.topo,W}}
