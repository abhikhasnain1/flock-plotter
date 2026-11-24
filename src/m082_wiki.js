// ---------- wiki: a guide to every part of the app, with a screenshot for each page. Opens from the top bar, from the ? beside each section, or with F1.
const WIKI=[
 {g:'Getting started',id:'overview',t:'The workspace',where:'Everything on one screen',
  p:['Flock Plotter simulates a flock of 3D birds and draws chosen moments as pen lines for a plotter.',
     'The top bar switches between the four views: Paths, Altitude, Shape and Camera. The stage in the middle shows the current view. Below it are the timeline and the strip of frames that will be plotted.',
     'The panel on the right holds every setting, grouped into six tabs: Flock, Birds, Scene, Camera, Ink and Output.'],
  tips:['The white square in the Camera view is the frame. It shows exactly what gets plotted.','Every change is saved in your browser as you work.']},
 {g:'Getting started',id:'intro',t:'Intro and sound',where:'Logo in the top bar · speaker button',
  p:['The logo reveal plays when the app opens. Click anywhere, press Esc or choose Skip to go straight to the app. Click the logo at the top left to play it again.',
     'Sound follows what you do: soft wind that grows while the flock flies, small ticks on sliders and a pen scratch while you draw. The speaker button next to Undo turns it on or off, and the app remembers your choice.'],
  tips:['Browsers only allow sound after a click, so the first screen asks you to click to begin.']},
 {g:'Views',id:'paths',t:'Paths view',where:'Top bar → Paths',
  p:['Draw where each flock flies, seen from above. Drag across the grid to draw a new path. Start near the hollow dot at the end of a path to extend it instead.',
     'Orange circles are thermals: drag them to move rising air. Square markers set where a flock takes off and lands, and the red triangle is the startle point for a burst take-off.'],
  tips:['Each flock has its own path. Pick the flock in Flock → Flocks first.']},
 {g:'Views',id:'altitude',t:'Altitude view',where:'Top bar → Altitude',
  p:['The current path unrolled from start to end, with height going up. Drag across it to sketch how high the flock flies along the way. The line is smoothed when you let go.']},
 {g:'Views',id:'shapeview',t:'Shape view',where:'Top bar → Shape',
  p:['Draw or type what the flock should form. Use the brush to draw, the eraser to take parts away, or type a word and choose Place word.',
     'The dots show the target points the birds will fly to. Turn the shape on in Flock → Shape.']},
 {g:'Views',id:'camera',t:'Camera view',where:'Top bar → Camera',
  p:['The live drawing, exactly as the pen will draw it. Drag to orbit, scroll to zoom and double-click a bird to follow it. Every camera move eases in and out.',
     'The camera bar at the top left chooses what the camera follows and has quick switches for flying along and hiding everything but the birds.']},
 {g:'Camera',id:'follow',t:'Follow one bird',where:'Camera bar → One bird',
  p:['Choose One bird and the camera glides to the bird nearest the middle of the frame. A faint blue ring marks it (the ring is never plotted).',
     'Use ‹ and › to hop to the next bird on the left or right, or Pick and then click any bird. Flock goes back to the whole flock, and Falcon follows the falcon when there is one.'],
  tips:['Keyboard: , and . step between birds. Esc cancels Pick.']},
 {g:'Camera',id:'flywith',t:'Fly with a bird',where:'Camera bar → Fly with',
  p:['The camera rides just behind the bird you follow, looking where it flies. Orbit to look around it, and slow time down to find angles worth plotting.',
     'Turn it off to go back to the camera you had before.'],
  tips:['Keyboard: F.']},
 {g:'Camera',id:'birdsonly',t:'Birds only',where:'Camera bar → Birds only',
  p:['Hides the ground grid, the blue path and the scenery in the view so you can judge the birds on their own. It changes only what you see here; exports still follow the Scene settings.'],
  tips:['Keyboard: B.']},
 {g:'Camera',id:'timeline',t:'Timeline and slow motion',where:'Below the stage',
  p:['Play runs the flight. The speed menu goes from 0.1× to 2×, and slow motion stays smooth because the view blends between simulated steps. Drag the timeline to scrub.',
     'Blue ticks mark the steps that become frames. The strip below shows each frame as it will be plotted; click one to jump to it.'],
  tips:['Space plays and pauses. ← and → step (hold Shift for 10). [ and ] jump between frames.']},
 {g:'Top bar',id:'presets',t:'Presets',where:'Top bar → Presets',
  p:['Starting points, each drawn with the real bird models: murmurations, a falcon attack, birds leaving a wire, geese in a V, a word, and more. Picking one replaces the settings but keeps your paths.']},
 {g:'Top bar',id:'reset',t:'Reset and defaults',where:'Top bar → Reset · ↺ beside sliders · Reset in each section',
  p:['A ↺ appears beside any slider you have moved; click it, or double-click the slider, to put that one value back. Each section header shows a Reset pill once anything in it has changed.',
     'The Reset menu in the top bar either resets all settings (keeping your paths, shape and camera keys) or starts over completely. Defaults are the values of the preset you last picked.'],
  tips:['Every reset can be undone with Ctrl+Z.']},
 {g:'Flock',id:'flocks',t:'Flocks',where:'Flock tab → Flocks',
  p:['Each flock has its own path, number of birds, species, pen and behaviour. + Flock adds another; flocks share the sky and can merge.',
     'Mixed in adds a share of another species, for example a few crows in a flock of starlings. Behaviour switches between free flocking and a V formation.']},
 {g:'Flock',id:'rules',t:'Rules',where:'Flock tab → Rules',
  p:['The flocking rules. Cohesion pulls birds together, Alignment makes them match direction and Separation keeps them apart. Neighbours sets how many birds each one watches, and Vision range how far it looks.',
     'Pure flocking removes the path and scripted events, so only the rules shape the flight.']},
 {g:'Flock',id:'real',t:'Compared with wild starlings',where:'Flock tab → Compared with wild starlings',
  p:['Measures the current frame the way field studies measure real flocks: alignment, distance to the nearest neighbour, proportions, how flat the flock is and more.',
     'Green means the value sits inside the range measured on wild birds; amber means it is outside. Each row names its study.']},
 {g:'Flock',id:'behaviours',t:'Behaviours and the falcon',where:'Flock tab → Behaviours',
  p:['Falcon attacks sends in a hunting falcon. It waits above, picks a bird on the edge and stoops through the flock, which splits around it. The falcon is drawn in the accent pen.',
     'The other sliders add turbulence, waves of agitation, swoops to the ground, scripted splits and stragglers catching up.']},
 {g:'Flock',id:'shape',t:'Forming a word or drawing',where:'Flock tab → Shape',
  p:['Turn on Form the shape and the flock gathers into what you drew or typed in the Shape view, holds it, then breaks apart. Forms at sets when, Holds for sets how long, and Size sets how big.']},
 {g:'Flock',id:'weather',t:'Weather',where:'Flock tab → Weather',
  p:['Wind drifts the whole flock and Gusts make it uneven. Thermals add columns of rising air where birds circle and climb; drag them in the Paths view.']},
 {g:'Flock',id:'roosts',t:'Roosts',where:'Flock tab → Roosts',
  p:['Birds can start on a roost and take off, or land on one at the end. A roost can be wires, a rooftop or a field. Take-off can ripple along the line or burst away from the startle point.',
     'Birds that stay perched and Fidgeting add life to the roost.']},
 {g:'Birds',id:'species',t:'Species',where:'Birds tab → Species',
  p:['Eight species, each a real 3D model traced into pen lines: starling, goose, swallow, gull, falcon, crow, pigeon and lapwing. Click a card to use it for the current flock.',
     'The large viewer shows the selected bird. Choose a flight state (flapping, gliding, banking, diving, landing or perched) and drag the model to turn it.']},
 {g:'Birds',id:'model',t:'Model, wings and line style',where:'Birds tab → Model · Wings · Line style',
  p:['Detail goes from simple strokes to fully shaded birds. Close-ups gain feather lines and eyes. Hide lines behind nearer birds removes lines that a closer bird covers.',
     'Wings sets the wingbeat rate, depth, flap-gliding and banking. Line style chooses hatching or stippling, motion trails, a hand-drawn wobble and how near birds are drawn.']},
 {g:'Scene',id:'scene',t:'Landscape and sun',where:'Scene tab',
  p:['Add a horizon with layered hills, trees and houses, and a ground of furrows or grass. Scenery is traced with hidden lines, so birds can pass behind it.',
     'Draw the sun adds a disc with optional sunset streaks, placed by direction and height.']},
 {g:'Camera settings',id:'camsettings',t:'Camera modes and views',where:'Camera tab → Camera',
  p:['Follow with auto zoom keeps the flock framed. Chase sits behind it. Manual zoom keeps your distance, and Fixed stays in one place while the flock flies past.',
     'From below, Low, Side, High and Top jump to set angles. Auto zoom keeps every bird in frame and pulls back before the flock spreads.']},
 {g:'Camera settings',id:'keys',t:'Camera keys',where:'Camera tab → Camera keys',
  p:['Add a key at a step to remember the camera there. With keys on, the camera glides from key to key across the flight, and orbiting or zooming edits the nearest key. Red ticks on the timeline mark the keys.']},
 {g:'Camera settings',id:'frames',t:'Frames and lens',where:'Camera tab → Frames · Lens & drift',
  p:['Choose how many frames, their shape, and which part of the flight they cover. Layout sets a grid, one long row or one column on the sheet.',
     'Lens & drift sets the framing and lens angle, and can orbit, zoom or tilt the camera a little from frame to frame.']},
 {g:'Camera settings',id:'timelapse',t:'Time-lapse',where:'Camera tab → Time-lapse',
  p:['Draws earlier moments into the same frame, like a chronophotograph. Repeat all birds, only painted ones or only accent birds, and draw the earlier ones dashed, solid or as outlines.']},
 {g:'Ink',id:'pens',t:'Pens',where:'Ink tab → Pens · Pen roles',
  p:['Each pen has a colour and a real pen model, which sets the line width. Add pens for more colours.',
     'Pen roles decide which pen draws accent birds, painted birds, scenery and depth. Depth in ink draws near, middle and far birds in different pens.']},
 {g:'Ink',id:'colouring',t:'Colouring and painting birds',where:'Ink tab → Colouring',
  p:['Colour each flock in its own pen, give every bird a random pen, or keep the flock in one pen with a share of accent birds.',
     'Paint birds by clicking, then click birds in the Camera view to draw them in the brush pen. Alt-click clears one.']},
 {g:'Output',id:'paper',t:'Paper and paper stock',where:'Output tab → Paper',
  p:['Pick a paper size or fit the sheet to the frames, and add a pen-drawn title block or registration marks.',
     'Paper stock previews how ink sits on smooth Bristol, watercolour, sketch paper, kraft or newsprint, with tooth and a slight bleed for wetter pens. It is a preview only; exported files stay clean lines.']},
 {g:'Output',id:'export',t:'Export',where:'Export button · Output tab → Export',
  p:['Export saves every frame as SVG and PNG, the whole sheet, plotter files and a project file. In Chrome and Edge you pick a folder once and the files are written straight into it. Other browsers get a ZIP.',
     'SVG layers are grouped per pen, and strokes are ordered and joined to cut pen travel. You can also save the current view as one SVG, a flip-book or a Blender script.']},
 {g:'Output',id:'editions',t:'Editions',where:'Output tab → Editions',
  p:['A numbered set of sheets with the same settings and a new seed for each, signed “n / total” in the title block.']},
 {g:'Output',id:'plotting',t:'Plot preview and plotting',where:'Output tab → Plotting',
  p:['Plot preview replays the pen’s real path and timing, pen changes included. Estimate gives the ink length and plotting time.',
     'In Chrome or Edge, Plot on a USB plotter sends G-code straight to a GRBL-style plotter and waits for each “ok”, so you can stop at any time.']},
 {g:'Output',id:'project',t:'Projects and variations',where:'Output tab → Variations · Project',
  p:['Save this look keeps the current settings as a small thumbnail to come back to. Save project downloads everything as a file; Load project opens it again in any copy of the app.']},
 {g:'Help',id:'shortcuts',t:'Keyboard shortcuts',where:'Anywhere',
  p:['Space: play or pause. ← →: step (Shift for 10). [ ]: previous or next frame. Ctrl+Z, Ctrl+Shift+Z: undo and redo. In the Camera view: , and . step between birds, F flies with the bird, B shows birds only. F1 opens this wiki. Esc closes it.']},
 {g:'Help',id:'troubleshooting',t:'Troubleshooting',where:'',
  p:['No sound: click once anywhere, and check the speaker button in the top bar.',
     'Windows won’t open an exported ZIP: right-click the ZIP, choose Properties and tick Unblock, then extract it. Exporting to a folder in Chrome or Edge avoids ZIPs altogether.',
     'Large flocks take a few seconds to simulate; the view updates when they are ready.']},
];
const WIKI_SEC={'g-flocks':'flocks','g-rules':'rules','g-real':'real','g-behav':'behaviours','g-shape':'shape','g-weather':'weather','g-roost':'roosts','g-species':'species','g-model':'model','g-wings':'model','g-style':'model',
  'g-land':'scene','g-sun':'scene','g-cam':'camsettings','g-keys':'keys','g-lens':'frames','g-frames':'frames','g-chrono':'timelapse','g-pens':'pens','g-roles':'pens','g-col':'colouring',
  'g-paper':'paper','g-exp':'export','g-ed':'editions','g-plot':'plotting','g-vars':'project','g-proj':'project'};
(()=>{const ov=document.createElement('div');ov.className='overlay';ov.id='wiki';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Wiki');
  ov.innerHTML=`<div class="sheet wsheet"><header><h2>Wiki</h2><input type="search" id="wikiQ" placeholder="Search the wiki" aria-label="Search the wiki"><button class="btn" id="closeWiki">Close</button></header>
    <div class="wbody"><nav class="wnav" id="wikiNav" aria-label="Wiki pages"></nav><article class="wart" id="wikiArt" tabindex="-1"></article></div></div>`;document.body.appendChild(ov)})();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function wikiNav(q){q=(q||'').trim().toLowerCase();let html='',last='';
  for(const w of WIKI){if(q&&!(w.t+' '+w.p.join(' ')+' '+(w.tips||[]).join(' ')+' '+w.where).toLowerCase().includes(q))continue;
    if(w.g!==last){html+=`<h3>${esc(w.g)}</h3>`;last=w.g}html+=`<button type="button" data-w="${w.id}">${esc(w.t)}</button>`}
  $('wikiNav').innerHTML=html||'<p class="note">Nothing matches.</p>';$('wikiNav').querySelectorAll('button').forEach(b=>{b.onclick=()=>wikiShow(b.dataset.w);b.classList.toggle('on',b.dataset.w===wikiCur)})}
let wikiCur='overview';
function wikiShow(id){const w=WIKI.find(x=>x.id===id)||WIKI[0];wikiCur=w.id;
  $('wikiArt').innerHTML=`<p class="wwhere">${esc(w.where)}</p><h1>${esc(w.t)}</h1><figure><img src="wiki/${w.id}.webp" alt="${esc(w.t)}" loading="lazy" onerror="this.closest('figure').style.display='none'"></figure>`+
    w.p.map(x=>`<p>${esc(x)}</p>`).join('')+(w.tips?`<ul class="wtips">${w.tips.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'')+
    `<div class="wpager">${(()=>{const i=WIKI.indexOf(w),a=WIKI[i-1],b=WIKI[i+1];return(a?`<button type="button" class="btn" data-w="${a.id}">‹ ${esc(a.t)}</button>`:'<span></span>')+(b?`<button type="button" class="btn" data-w="${b.id}">${esc(b.t)} ›</button>`:'')})()}</div>`;
  $('wikiArt').querySelectorAll('.wpager button').forEach(b=>b.onclick=()=>wikiShow(b.dataset.w));$('wikiArt').scrollTop=0;
  $('wikiNav').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.w===wikiCur))}
function openWiki(id){wikiNav($('wikiQ').value);wikiShow(id||wikiCur);$('wiki').classList.add('show');$('wikiQ').focus({preventScroll:true})}
function closeWiki(){$('wiki').classList.remove('show')}
$('openWiki').onclick=()=>openWiki();$('closeWiki').onclick=closeWiki;$('wikiQ').oninput=e=>{wikiNav(e.target.value);const f=$('wikiNav').querySelector('button');if(f)wikiShow(f.dataset.w)};
$('wiki').addEventListener('click',e=>{if(e.target.id==='wiki')closeWiki()});
document.addEventListener('keydown',e=>{if(e.key==='F1'){e.preventDefault();openWiki()}else if(e.key==='Escape'&&$('wiki').classList.contains('show')){e.stopPropagation();closeWiki()}},true);
// a ? in each section header opens its page
document.querySelectorAll('aside details').forEach(d=>{const sec=d.querySelector('.sec[id]');const id=sec&&WIKI_SEC[sec.id];if(!id)return;
  const b=document.createElement('button');b.type='button';b.className='whelp';b.textContent='?';b.title='Open this in the wiki';b.setAttribute('aria-label','Help: '+d.querySelector('summary h2').textContent);
  b.onclick=e=>{e.preventDefault();e.stopPropagation();openWiki(id)};d.querySelector('summary h2').after(b)});
