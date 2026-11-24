# Flock Plotter wiki

The same guide is built into the app: open it with the **Wiki** button in the top bar, the **?** beside any panel section, or **F1**.

## Contents


**Getting started**

- [The workspace](#the-workspace)
- [Intro and sound](#intro-and-sound)

**Views**

- [Paths view](#paths-view)
- [Altitude view](#altitude-view)
- [Shape view](#shape-view)
- [Camera view](#camera-view)

**Camera**

- [Follow one bird](#follow-one-bird)
- [Fly with a bird](#fly-with-a-bird)
- [Birds only](#birds-only)
- [Timeline and slow motion](#timeline-and-slow-motion)

**Top bar**

- [Presets](#presets)
- [Reset and defaults](#reset-and-defaults)

**Flock**

- [Flocks](#flocks)
- [Rules](#rules)
- [Compared with wild starlings](#compared-with-wild-starlings)
- [Behaviours and the falcon](#behaviours-and-the-falcon)
- [Forming a word or drawing](#forming-a-word-or-drawing)
- [Weather](#weather)
- [Roosts](#roosts)

**Birds**

- [Species](#species)
- [Model, wings and line style](#model-wings-and-line-style)

**Scene**

- [Landscape and sun](#landscape-and-sun)

**Camera settings**

- [Camera modes and views](#camera-modes-and-views)
- [Camera keys](#camera-keys)
- [Frames and lens](#frames-and-lens)
- [Time-lapse](#time-lapse)

**Ink**

- [Pens](#pens)
- [Colouring and painting birds](#colouring-and-painting-birds)

**Output**

- [Paper and paper stock](#paper-and-paper-stock)
- [Export](#export)
- [Editions](#editions)
- [Plot preview and plotting](#plot-preview-and-plotting)
- [Projects and variations](#projects-and-variations)

**Help**

- [Keyboard shortcuts](#keyboard-shortcuts)
- [Troubleshooting](#troubleshooting)

---

# Getting started

## The workspace

*Everything on one screen*

![The workspace](screenshots/overview.png)

Flock Plotter simulates a flock of 3D birds and draws chosen moments as pen lines for a plotter.

The top bar switches between the four views: Paths, Altitude, Shape and Camera. The stage in the middle shows the current view. Below it are the timeline and the strip of frames that will be plotted.

The panel on the right holds every setting, grouped into six tabs: Flock, Birds, Scene, Camera, Ink and Output.

> The white square in the Camera view is the frame. It shows exactly what gets plotted.
>
> Every change is saved in your browser as you work.

## Intro and sound

*Logo in the top bar · speaker button*

![Intro and sound](screenshots/intro.png)

The logo reveal plays when the app opens. Click anywhere, press Esc or choose Skip to go straight to the app. Click the logo at the top left to play it again.

Sound follows what you do: soft wind that grows while the flock flies, small ticks on sliders and a pen scratch while you draw. The speaker button next to Undo turns it on or off, and the app remembers your choice.

> Browsers only allow sound after a click, so the first screen asks you to click to begin.

---

# Views

## Paths view

*Top bar → Paths*

![Paths view](screenshots/paths.png)

Draw where each flock flies, seen from above. Drag across the grid to draw a new path. Start near the hollow dot at the end of a path to extend it instead.

Orange circles are thermals: drag them to move rising air. Square markers set where a flock takes off and lands, and the red triangle is the startle point for a burst take-off.

> Each flock has its own path. Pick the flock in Flock → Flocks first.

## Altitude view

*Top bar → Altitude*

![Altitude view](screenshots/altitude.png)

The current path unrolled from start to end, with height going up. Drag across it to sketch how high the flock flies along the way. The line is smoothed when you let go.

## Shape view

*Top bar → Shape*

![Shape view](screenshots/shapeview.png)

Draw or type what the flock should form. Use the brush to draw, the eraser to take parts away, or type a word and choose Place word.

The dots show the target points the birds will fly to. Turn the shape on in Flock → Shape.

## Camera view

*Top bar → Camera*

![Camera view](screenshots/camera.png)

The live drawing, exactly as the pen will draw it. Drag to orbit, scroll to zoom and double-click a bird to follow it. Every camera move eases in and out.

The camera bar at the top left chooses what the camera follows and has quick switches for flying along and hiding everything but the birds.

---

# Camera

## Follow one bird

*Camera bar → One bird*

![Follow one bird](screenshots/follow.png)

Choose One bird and the camera glides to the bird nearest the middle of the frame. A faint blue ring marks it (the ring is never plotted).

Use ‹ and › to hop to the next bird on the left or right, or Pick and then click any bird. Flock goes back to the whole flock, and Falcon follows the falcon when there is one.

> Keyboard: , and . step between birds. Esc cancels Pick.

## Fly with a bird

*Camera bar → Fly with*

![Fly with a bird](screenshots/flywith.png)

The camera rides just behind the bird you follow, looking where it flies. Orbit to look around it, and slow time down to find angles worth plotting.

Turn it off to go back to the camera you had before.

> Keyboard: F.

## Birds only

*Camera bar → Birds only*

![Birds only](screenshots/birdsonly.png)

Hides the ground grid, the blue path and the scenery in the view so you can judge the birds on their own. It changes only what you see here; exports still follow the Scene settings.

> Keyboard: B.

## Timeline and slow motion

*Below the stage*

![Timeline and slow motion](screenshots/timeline.png)

Play runs the flight. The speed menu goes from 0.1× to 2×, and slow motion stays smooth because the view blends between simulated steps. Drag the timeline to scrub.

Blue ticks mark the steps that become frames. The strip below shows each frame as it will be plotted; click one to jump to it.

> Space plays and pauses. ← and → step (hold Shift for 10). [ and ] jump between frames.

---

# Top bar

## Presets

*Top bar → Presets*

![Presets](screenshots/presets.png)

Starting points, each drawn with the real bird models: murmurations, a falcon attack, birds leaving a wire, geese in a V, a word, and more. Picking one replaces the settings but keeps your paths.

## Reset and defaults

*Top bar → Reset · ↺ beside sliders · Reset in each section*

![Reset and defaults](screenshots/reset.png)

A ↺ appears beside any slider you have moved; click it, or double-click the slider, to put that one value back. Each section header shows a Reset pill once anything in it has changed.

The Reset menu in the top bar either resets all settings (keeping your paths, shape and camera keys) or starts over completely. Defaults are the values of the preset you last picked.

> Every reset can be undone with Ctrl+Z.

---

# Flock

## Flocks

*Flock tab → Flocks*

![Flocks](screenshots/flocks.png)

Each flock has its own path, number of birds, species, pen and behaviour. + Flock adds another; flocks share the sky and can merge.

Mixed in adds a share of another species, for example a few crows in a flock of starlings. Behaviour switches between free flocking and a V formation.

## Rules

*Flock tab → Rules*

![Rules](screenshots/rules.png)

The flocking rules. Cohesion pulls birds together, Alignment makes them match direction and Separation keeps them apart. Neighbours sets how many birds each one watches, and Vision range how far it looks.

Pure flocking removes the path and scripted events, so only the rules shape the flight.

## Compared with wild starlings

*Flock tab → Compared with wild starlings*

![Compared with wild starlings](screenshots/real.png)

Measures the current frame the way field studies measure real flocks: alignment, distance to the nearest neighbour, proportions, how flat the flock is and more.

Green means the value sits inside the range measured on wild birds; amber means it is outside. Each row names its study.

## Behaviours and the falcon

*Flock tab → Behaviours*

![Behaviours and the falcon](screenshots/behaviours.png)

Falcon attacks sends in a hunting falcon. It waits above, picks a bird on the edge and stoops through the flock, which splits around it. The falcon is drawn in the accent pen.

The other sliders add turbulence, waves of agitation, swoops to the ground, scripted splits and stragglers catching up.

## Forming a word or drawing

*Flock tab → Shape*

![Forming a word or drawing](screenshots/shape.png)

Turn on Form the shape and the flock gathers into what you drew or typed in the Shape view, holds it, then breaks apart. Forms at sets when, Holds for sets how long, and Size sets how big.

## Weather

*Flock tab → Weather*

![Weather](screenshots/weather.png)

Wind drifts the whole flock and Gusts make it uneven. Thermals add columns of rising air where birds circle and climb; drag them in the Paths view.

## Roosts

*Flock tab → Roosts*

![Roosts](screenshots/roosts.png)

Birds can start on a roost and take off, or land on one at the end. A roost can be wires, a rooftop or a field. Take-off can ripple along the line or burst away from the startle point.

Birds that stay perched and Fidgeting add life to the roost.

---

# Birds

## Species

*Birds tab → Species*

![Species](screenshots/species.png)

Eight species, each a real 3D model traced into pen lines: starling, goose, swallow, gull, falcon, crow, pigeon and lapwing. Click a card to use it for the current flock.

The large viewer shows the selected bird. Choose a flight state (flapping, gliding, banking, diving, landing or perched) and drag the model to turn it.

## Model, wings and line style

*Birds tab → Model · Wings · Line style*

![Model, wings and line style](screenshots/model.png)

Detail goes from simple strokes to fully shaded birds. Close-ups gain feather lines and eyes. Hide lines behind nearer birds removes lines that a closer bird covers.

Wings sets the wingbeat rate, depth, flap-gliding and banking. Line style chooses hatching or stippling, motion trails, a hand-drawn wobble and how near birds are drawn.

---

# Scene

## Landscape and sun

*Scene tab*

![Landscape and sun](screenshots/scene.png)

Add a horizon with layered hills, trees and houses, and a ground of furrows or grass. Scenery is traced with hidden lines, so birds can pass behind it.

Draw the sun adds a disc with optional sunset streaks, placed by direction and height.

---

# Camera settings

## Camera modes and views

*Camera tab → Camera*

![Camera modes and views](screenshots/camsettings.png)

Follow with auto zoom keeps the flock framed. Chase sits behind it. Manual zoom keeps your distance, and Fixed stays in one place while the flock flies past.

From below, Low, Side, High and Top jump to set angles. Auto zoom keeps every bird in frame and pulls back before the flock spreads.

## Camera keys

*Camera tab → Camera keys*

![Camera keys](screenshots/keys.png)

Add a key at a step to remember the camera there. With keys on, the camera glides from key to key across the flight, and orbiting or zooming edits the nearest key. Red ticks on the timeline mark the keys.

## Frames and lens

*Camera tab → Frames · Lens & drift*

![Frames and lens](screenshots/frames.png)

Choose how many frames, their shape, and which part of the flight they cover. Layout sets a grid, one long row or one column on the sheet.

Lens & drift sets the framing and lens angle, and can orbit, zoom or tilt the camera a little from frame to frame.

## Time-lapse

*Camera tab → Time-lapse*

![Time-lapse](screenshots/timelapse.png)

Draws earlier moments into the same frame, like a chronophotograph. Repeat all birds, only painted ones or only accent birds, and draw the earlier ones dashed, solid or as outlines.

---

# Ink

## Pens

*Ink tab → Pens · Pen roles*

![Pens](screenshots/pens.png)

Each pen has a colour and a real pen model, which sets the line width. Add pens for more colours.

Pen roles decide which pen draws accent birds, painted birds, scenery and depth. Depth in ink draws near, middle and far birds in different pens.

## Colouring and painting birds

*Ink tab → Colouring*

![Colouring and painting birds](screenshots/colouring.png)

Colour each flock in its own pen, give every bird a random pen, or keep the flock in one pen with a share of accent birds.

Paint birds by clicking, then click birds in the Camera view to draw them in the brush pen. Alt-click clears one.

---

# Output

## Paper and paper stock

*Output tab → Paper*

![Paper and paper stock](screenshots/paper.png)

Pick a paper size or fit the sheet to the frames, and add a pen-drawn title block or registration marks.

Paper stock previews how ink sits on smooth Bristol, watercolour, sketch paper, kraft or newsprint, with tooth and a slight bleed for wetter pens. It is a preview only; exported files stay clean lines.

## Export

*Export button · Output tab → Export*

![Export](screenshots/export.png)

Export saves every frame as SVG and PNG, the whole sheet, plotter files and a project file. In Chrome and Edge you pick a folder once and the files are written straight into it. Other browsers get a ZIP.

SVG layers are grouped per pen, and strokes are ordered and joined to cut pen travel. You can also save the current view as one SVG, a flip-book or a Blender script.

## Editions

*Output tab → Editions*

![Editions](screenshots/editions.png)

A numbered set of sheets with the same settings and a new seed for each, signed “n / total” in the title block.

## Plot preview and plotting

*Output tab → Plotting*

![Plot preview and plotting](screenshots/plotting.png)

Plot preview replays the pen’s real path and timing, pen changes included. Estimate gives the ink length and plotting time.

In Chrome or Edge, Plot on a USB plotter sends G-code straight to a GRBL-style plotter and waits for each “ok”, so you can stop at any time.

## Projects and variations

*Output tab → Variations · Project*

![Projects and variations](screenshots/project.png)

Save this look keeps the current settings as a small thumbnail to come back to. Save project downloads everything as a file; Load project opens it again in any copy of the app.

---

# Help

## Keyboard shortcuts

*Anywhere*

![Keyboard shortcuts](screenshots/shortcuts.png)

Space: play or pause. ← →: step (Shift for 10). [ ]: previous or next frame. Ctrl+Z, Ctrl+Shift+Z: undo and redo. In the Camera view: , and . step between birds, F flies with the bird, B shows birds only. F1 opens this wiki. Esc closes it.

## Troubleshooting

**

![Troubleshooting](screenshots/troubleshooting.png)

No sound: click once anywhere, and check the speaker button in the top bar.

Windows won’t open an exported ZIP: right-click the ZIP, choose Properties and tick Unblock, then extract it. Exporting to a folder in Chrome or Edge avoids ZIPs altogether.

Large flocks take a few seconds to simulate; the view updates when they are ready.
