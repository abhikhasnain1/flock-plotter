// ---------- compared with wild starlings: measures the current frame the way field studies measure real flocks
const RROWS=[
 {k:'pol',l:'Alignment (polarization)',lo:.5,hi:1,fmt:v=>v.toFixed(3),ref:'Real starling flocks: 0.96 ± 0.03 (Cavagna et al. 2010)'},
 {k:'nnd',l:'Nearest-neighbour distance',lo:0,hi:6,fmt:v=>v.toFixed(2)+' wingspans',ref:'Real: 0.68–1.51 m with a 0.4 m wingspan, so about 1.7–3.8 (Ballerini et al. 2008)'},
 {k:'w',l:'Width ÷ thickness',lo:1,hi:6,fmt:v=>v.toFixed(1)+'×',ref:'Real flocks are thin: 2.8 ± 0.4 (Ballerini et al. 2008)'},
 {k:'l',l:'Length ÷ thickness',lo:1,hi:12,fmt:v=>v.toFixed(1)+'×',ref:'Real: 5.6 ± 1.0'},
 {k:'vert',l:'Thin axis points up',lo:0,hi:1,fmt:v=>v.toFixed(2),ref:'Real flocks slide parallel to the ground: 0.93 ± 0.04'},
 {k:'border',l:'Edge spacing ÷ centre spacing',lo:.6,hi:1.4,fmt:v=>v.toFixed(2),ref:'Below 1 means denser at the edge, as measured in real flocks. A uniform blob gives about 1 or more.'},
 {k:'axial',l:'Nearest neighbour straight ahead or behind',lo:0,hi:.4,fmt:v=>Math.round(v*100)+'%',ref:'Random would be 20%. Real starlings sit beside each other far more than in line.'},
];
const XROWS={
 rank:{k:'rank',l:'Front-to-back order follows rank',lo:-.2,hi:1,fmt:v=>'r = '+v.toFixed(2),ref:'GPS-tracked homing pigeons: r = 0.86 between a bird’s rank and how far forward it flies (Nagy et al. 2010)'},
 vlap:{k:'vlap',l:'Wingtip overlap with the bird ahead',lo:-.4,hi:.4,fmt:v=>v.toFixed(3)+' wingspans',ref:'Ibis in V-formation: 0.115 m on a 1.2 m wingspan; aerodynamic theory allows 0 to 0.13 m (Portugal et al. 2014)'}};
const SPREF={starling:{title:'Compared with wild starlings',rows:'starling'},
 pigeon:{title:'Compared with homing pigeons',rows:['rank','pol'],note:'Pigeons follow a pecking order in the air: leaders’ turns are copied about 0.3 s later (Nagy et al. 2010). Here each bird has a rank and leans on higher-ranked neighbours.'},
 goose:{title:'Compared with V-formation birds',rows:['vlap'],note:'Field data come from northern bald ibis, the best-measured V-formation flier. Compare with Behaviour set to V formation.'},
 crow:{title:'Compared with jackdaws (a close relative)',rows:['pol'],note:'Jackdaws change rules with the situation: mobbing a predator they react to everyone within about 5 m (≈14 body lengths); travelling, they track about 7 neighbours (Ling et al. 2019). The flock here switches the same way.',mode:1},
 swallow:{title:'Compared with chimney swifts (a close relative)',rows:['pol','nnd'],note:'Roosting swift flocks pick neighbours by distance, not by count (Evangelista et al. 2017), so these birds do the same. Starling ranges shown for scale.'},
 gull:{title:'Gulls: no flock field data yet',rows:'starling',note:'Showing the starling benchmarks for scale.'},falcon:{title:'Falcons: no flock field data yet',rows:'starling',note:'Showing the starling benchmarks for scale.'},lapwing:{title:'Lapwings: no flock field data yet',rows:'starling',note:'Showing the starling benchmarks for scale.'}};
let realSp=null;
function realBuild(sp){realSp=sp;const cfg=SPREF[sp]||SPREF.starling,rows=cfg.rows==='starling'?RROWS:cfg.rows.map(k=>XROWS[k]||RROWS.find(r=>r.k===k));
  document.querySelector('#realDet summary h2').textContent=cfg.title;$('realNote').textContent=cfg.note||'';$('realNote').style.display=cfg.note?'':'none';
  $('realRows').innerHTML=rows.map(r=>{const[a,b]=REF[r.k],x=v=>clamp((v-r.lo)/(r.hi-r.lo),0,1)*100;
  return`<div class="rl" data-k="${r.k}"><b>${r.l}</b><output><span>–</span><i></i></output><div class="rtrack"><div class="band" style="left:${x(a)}%;width:${x(b)-x(a)}%"></div><div class="mk" style="left:0"></div></div><small>${r.ref}</small></div>`}).join('')}
(function(){const box=$('realRows');box.innerHTML=RROWS.map(r=>{const[a,b]=REF[r.k],x=v=>clamp((v-r.lo)/(r.hi-r.lo),0,1)*100;
  return`<div class="rl" data-k="${r.k}"><b>${r.l}</b><output><span>–</span><i></i></output><div class="rtrack"><div class="band" style="left:${x(a)}%;width:${x(b)-x(a)}%"></div><div class="mk" style="left:0"></div></div><small>${r.ref}</small></div>`}).join('')})();
let realT=0,realQ=0;
function realTick(){if(!$('realDet').open||!sim)return;const now=performance.now();if(now-realT<140){clearTimeout(realQ);realQ=setTimeout(realTick,150);return}realT=now;
  const m=flockStats(S.step,S.flocks.length>1&&S.p.camFlock>0?S.p.camFlock-1:null),p=S.p;
  const art=[];if(!p.pure){if(p.pull>0)art.push('path target');if(p.waves>0)art.push('random waves');if(p.splits>0)art.push('scripted splits');if(p.swoops>0)art.push('swoops');if(p.shapeOn)art.push('shape');}
  if(p.turb>0)art.push('air turbulence');if(p.form==='v')art.push('V slots');
  $('realMode').innerHTML=(p.pure?'<b>Pure flocking.</b> ':'')+(art.length?'Artistic forces on: '+art.join(', ')+'.':'Only neighbour rules'+(p.predator>0?', the roost and the falcon':' and the roost')+' are steering the birds.');
  const g=S.flocks.length>1&&S.p.camFlock>0?S.p.camFlock-1:0,sp=(S.flocks[g]||S.flocks[0]).species;if(sp!==realSp)realBuild(sp);const cfg=SPREF[sp]||SPREF.starling;
  if(cfg.mode&&sim.pred){const t=S.step,c=sim.cen[0],d=Math.hypot(sim.pred.PP[t*3]-c[0][t],sim.pred.PP[t*3+1]-c[1][t],sim.pred.PP[t*3+2]-c[2][t]);$('realNote').textContent=(d<p.spread*2.5?'Now mobbing: reacting to every bird within ~14 body lengths. ':'Now travelling: tracking the 7 nearest neighbours. ')+cfg.note}
  for(const r of[...RROWS,...Object.values(XROWS)]){const el=document.querySelector(`.rl[data-k="${r.k}"]`);if(!el)continue;const v=m[r.k];
    if(!m.n||v==null||!isFinite(v)){el.querySelector('span').textContent='–';el.querySelector('i').className='';continue}
    const[a,b]=REF[r.k],tol=(b-a)*.5+(r.hi-r.lo)*.04,cls=v>=a&&v<=b?'ok':v>=a-tol&&v<=b+tol?'near':'off';
    el.querySelector('span').textContent=r.fmt(v);el.querySelector('i').className=cls;el.querySelector('.mk').style.left=clamp((v-r.lo)/(r.hi-r.lo),0,1)*100+'%'}
  $('realFoot').textContent=m.n?`Measured on ${m.n} birds in flight at step ${S.step}. Green band = range measured on wild birds; values swing during turns and attacks, as real ones do.`+(sim.pred?` Falcon attacks in this run: ${sim.pred.attacks}.`:''):'Not enough birds in the air at this step to measure.'}
$('realDet').addEventListener('toggle',realTick);
