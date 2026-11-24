<p align="center">
  <img src="docs/media/hero.gif" width="100%" alt="Flock Plotter logo reveal: a flock of starlings draws the logo in cobalt ink">
</p>

<h3 align="center">Procedural bird flocks for pen plotters.</h3>

<p align="center">
  <a href="https://abhikhasnain1.github.io/flock-plotter/"><b>Open Flock Plotter</b></a>
  &nbsp;·&nbsp;
  <a href="docs/WIKI.md"><b>Read the wiki</b></a>
  &nbsp;·&nbsp;
  <a href="#running-it"><b>Run it offline</b></a>
</p>

<br>

Draw a flight path. A flock of real 3D bird models flies it. Frame the moments you like, and export every frame as clean pen lines, ready for an AxiDraw, an iDraw or any G-code plotter.

Everything runs in the browser, in a single file, with nothing to install.

<br>

## Draw where it flies

Sketch the route from above, then shape how high the flock flies along it. The flock takes off and follows.

<p align="center"><img src="docs/media/draw.gif" width="100%" alt="Drawing a flight path, shaping its altitude, and the flock flying it"></p>

## Real flocking

Start from a preset, then tune the rules while the flock is in the air. Starlings copy their nearest neighbours, swallows react within a set distance, crows mob a falcon, pigeons follow leaders and geese hold a V. A panel compares your flock with published measurements of wild starlings.

<p align="center"><img src="docs/media/tune.gif" width="100%" alt="Choosing a preset and tuning cohesion and separation while the flock flies"></p>

## A camera you can fly

Orbit and zoom with easing, and let auto-frame keep the whole flock in shot. Follow one bird, hop to the next, or fly along behind it. Then slow time right down and hide everything but the birds.

<table>
  <tr>
    <td width="50%"><img src="docs/media/follow.gif" width="100%" alt="Following one bird, hopping to the next and flying with it"></td>
    <td width="50%"><img src="docs/media/slowmo.gif" width="100%" alt="Slow motion with only the birds showing"></td>
  </tr>
  <tr>
    <td><b>Follow one bird.</b> A faint ring marks it. Fly with it through the flock.</td>
    <td><b>Slow it right down.</b> Playback blends between steps, so slow motion stays smooth.</td>
  </tr>
</table>

## Send in a falcon

A falcon dives into the flock, and the starlings split around it.

<p align="center"><img src="docs/media/falcon.gif" width="100%" alt="A falcon diving into the flock, which splits around it"></p>

## Set the scene

Add hills, trees and houses, set a low sun, and look up at the flock from below.

<p align="center"><img src="docs/media/scene.gif" width="100%" alt="Adding hills, trees, houses and a low sun"></p>

## Ink and paper

Ink birds by depth in several greys and add a few cobalt accents. Then pick a paper stock and zoom in to see the ink sit on its tooth.

<table>
  <tr>
    <td width="50%"><img src="docs/media/ink.gif" width="100%" alt="Inking by depth with cobalt accent birds"></td>
    <td width="50%"><img src="docs/media/paper.gif" width="100%" alt="Previewing the ink on a textured paper stock"></td>
  </tr>
  <tr>
    <td><b>Ink by depth.</b> Near birds dark, far birds light.</td>
    <td><b>Paper.</b> Preview the drawing on different stocks.</td>
  </tr>
</table>

## Type a word

The flock gathers into any word or drawing you give it.

<p align="center"><img src="docs/media/word.gif" width="100%" alt="The flock spelling out the word FLOCK"></p>

## Ready for the plotter

Preview every pen stroke in the order it will be drawn. Lay the chosen frames out on a sheet and export them as SVG, G-code, HPGL or PNG, or save every frame straight into a folder. Chrome and Edge can send G-code straight to a USB plotter.

<table>
  <tr>
    <td width="50%"><img src="docs/media/preview.gif" width="100%" alt="Previewing pen strokes"></td>
    <td width="50%"><img src="docs/media/sheet.gif" width="100%" alt="Exporting a sheet of frames"></td>
  </tr>
  <tr>
    <td><b>Plot preview.</b> Watch the pen draw each frame.</td>
    <td><b>Sheets.</b> Every frame, laid out on one sheet.</td>
  </tr>
</table>

<br>

## Everything else

- **Eight species.** Starling, goose, swallow, gull, falcon, crow, pigeon and lapwing, each traced from a 3D model into pen lines.
- **Weather and roosts.** Wind drifts the flock, gusts make it uneven and thermals lift it into circles. Birds can take off from wires, a rooftop or a field, or land there at the end.
- **Editions.** Export a numbered set of sheets: the same settings with a new seed for each, signed "n / total".
- **Sound.** A soft wind follows the flock and the camera, sliders tick, and the pen scratches as you draw. One switch turns it off.
- **A built-in wiki.** Every panel has a guide page with a screenshot. Open it from the Wiki button, the **?** beside any section, or F1. The same guide is in [docs/WIKI.md](docs/WIKI.md).

<p align="center"><img src="docs/screenshots/overview.png" width="100%" alt="The Flock Plotter workspace"></p>

## Running it

Open **[abhikhasnain1.github.io/flock-plotter](https://abhikhasnain1.github.io/flock-plotter/)**, or download this repository and open `index.html`. The app is one file, and the wiki's pictures live in `wiki/` beside it. It works offline.

It's built for desktop browsers. Chrome or Edge is recommended, and USB plotting needs one of them.

## Building

The app is written as small parts in `src/`. `python3 build.py` joins them, inlines the fonts and JSZip from `vendor/`, and writes `index.html`.

<br>

<p align="center">Made by Abhik Hasnain.</p>
