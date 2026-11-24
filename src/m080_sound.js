// ---------- sound: a soft wind bed that follows the flock and the camera, slider ticks, pen scratch, and the intro's cues.
// Everything is synthesised with Web Audio (no files). Off switch in the top bar; the choice is remembered.
const SND={on:true,ctx:null,master:null,wind:null,scr:null,lastTick:0,act:0};
try{SND.on=localStorage.getItem('flockplotter_sound')!=='0'}catch(e){}
function sndInit(){if(SND.ctx||!(window.AudioContext||window.webkitAudioContext))return SND.ctx;
  const C=new (window.AudioContext||window.webkitAudioContext)(),M=C.createGain();M.gain.value=SND.on?1:0;
  const comp=C.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;M.connect(comp);comp.connect(C.destination);
  SND.ctx=C;SND.master=M;
  // brown noise, looped: the same air as the film
  const n=C.sampleRate*6,buf=C.createBuffer(2,n,C.sampleRate);for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);let v=0;for(let i=0;i<n;i++){v=(v+.02*(Math.random()*2-1))/1.02;d[i]=v*3.2}
    const fade=2000;for(let i=0;i<fade;i++){const k=i/fade;d[i]=d[i]*k+d[n-fade+i]*(1-k)}}
  const src=C.createBufferSource();src.buffer=buf;src.loop=true;
  const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=.7;
  const lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;
  const g=C.createGain();g.gain.value=0;src.connect(bp);bp.connect(lp);lp.connect(g);g.connect(M);src.start();
  // a slow drift in the band, so the air moves
  const lfo=C.createOscillator(),lg=C.createGain();lfo.frequency.value=.07;lg.gain.value=140;lfo.connect(lg);lg.connect(bp.frequency);lfo.start();
  SND.wind={bp,g};
  // pen scratch: white noise through a bright band, gain follows the pen's speed
  const wn=C.createBuffer(1,C.sampleRate*2,C.sampleRate),wd=wn.getChannelData(0);for(let i=0;i<wd.length;i++)wd[i]=Math.random()*2-1;
  const s2=C.createBufferSource();s2.buffer=wn;s2.loop=true;const f1=C.createBiquadFilter();f1.type='bandpass';f1.frequency.value=3600;f1.Q.value=.9;
  const f2=C.createBiquadFilter();f2.type='highpass';f2.frequency.value=1200;const sg=C.createGain();sg.gain.value=0;s2.connect(f1);f1.connect(f2);f2.connect(sg);sg.connect(M);s2.start();
  SND.scr={g:sg,f:f1};SND.noise=wn;
  return C}
function sndResume(){const C=sndInit();if(C&&C.state==='suspended')C.resume().catch(()=>{})}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,sndResume,{capture:true}));
function sndSet(on,boot){SND.on=on;if(!boot){try{localStorage.setItem('flockplotter_sound',on?'1':'0')}catch(e){}sndInit()}if(SND.ctx){SND.master.gain.setTargetAtTime(on?1:0,SND.ctx.currentTime,.08);if(on)sndResume()}
  const b=$('sound');if(b){b.setAttribute('aria-pressed',on);b.title=on?'Sound on (click to mute)':'Sound off (click to turn on)';b.classList.toggle('off',!on)}}
const sndOK=()=>SND.on&&SND.ctx&&SND.ctx.state==='running';
// one-shots
function sndTick(level){if(!sndOK())return;const C=SND.ctx,t=C.currentTime;if(t-SND.lastTick<.03)return;SND.lastTick=t;
  const o=C.createOscillator(),g=C.createGain();o.frequency.value=2300+Math.random()*500;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.022*(level||1),t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.035);o.connect(g);g.connect(SND.master);o.start(t);o.stop(t+.05);
  const s=C.createBufferSource(),f=C.createBiquadFilter(),g2=C.createGain();s.buffer=SND.noise;f.type='highpass';f.frequency.value=4000;g2.gain.setValueAtTime(.018*(level||1),t);g2.gain.exponentialRampToValueAtTime(.0001,t+.02);s.connect(f);f.connect(g2);g2.connect(SND.master);s.start(t,Math.random());s.stop(t+.03)}
function sndGust(k){SND.act=Math.min(1.4,SND.act+(k||.5))}
function sndBell(m,when,gain){if(!sndOK())return;const C=SND.ctx,t=C.currentTime+(when||0),f=440*Math.pow(2,(m-69)/12);
  for(const[r,a,d]of[[1,1,2.2],[2,.35,1.2],[2.76,.22,.8],[5.4,.1,.3]]){const o=C.createOscillator(),g=C.createGain();o.frequency.value=f*r;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((gain||.05)*a,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(SND.master);o.start(t);o.stop(t+d+.05)}}
let scrT=0;function sndScratch(speed){if(!sndOK()||!SND.scr)return;const C=SND.ctx,t=C.currentTime,v=Math.min(1,speed/14);SND.scr.g.gain.setTargetAtTime(.045*v,t,.02);SND.scr.f.frequency.setTargetAtTime(2600+2400*v,t,.05);
  clearTimeout(scrT);scrT=setTimeout(()=>sndScratch0(),90)}
function sndScratch0(){if(SND.scr&&SND.ctx)SND.scr.g.gain.setTargetAtTime(0,SND.ctx.currentTime,.04)}
// the wind bed: quiet while idle, fuller while the flock flies (more with the simulation's wind), swelling with camera moves
setInterval(()=>{if(!SND.ctx||!SND.wind)return;const C=SND.ctx,t=C.currentTime,fly=(typeof playing!=='undefined'&&playing)?1:0,w=S.p.wind||0;
  SND.act*=.86;const a=Math.min(1,SND.act),introOn=typeof INTRO!=='undefined'&&INTRO.on;
  const lvl=introOn?INTRO.wind:.03+fly*(.05+.04*Math.min(1,w))+a*.07;
  SND.wind.g.gain.setTargetAtTime(lvl,t,.25);SND.wind.bp.frequency.setTargetAtTime(300+fly*120+w*120+a*420,t,.3)},80);
document.addEventListener('input',e=>{const el=e.target;if(el.type!=='range')return;sndTick(el.id==='step'?.5:1)},true);
$('sound').onclick=()=>sndSet(!SND.on);sndSet(SND.on,true);
