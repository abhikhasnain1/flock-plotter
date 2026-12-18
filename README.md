# Flock Plotter

![Flock Plotter logo animation](docs/media/hero.gif)

Flock Plotter is a browser app that simulates 3D bird flocks and exports the animation frames as vector line drawings for pen plotters.

The simulation builds on the boids flocking algorithm. For an introduction to boids, see Sebastian Lague's [Coding Adventure: Boids](https://www.youtube.com/watch?v=bqtqltqcQhw).

**Live version:** [abhikhasnain1.github.io/flock-plotter](https://abhikhasnain1.github.io/flock-plotter/)

![Drawing a flight path and the flock flying it](docs/media/draw.gif)

## Features

- **Flight paths.** Draw a route in top view and set the flock's altitude along it.
- **Flocking models.** Presets for starlings, swallows, crows, pigeons and geese, with adjustable cohesion, alignment and separation. Each species uses an interaction rule from field studies (see [References](#references)). A metrics panel compares the simulated flock with published measurements of starling flocks.
- **Bird models.** Eight species (starling, goose, swallow, gull, falcon, crow, pigeon, lapwing), built as 3D meshes with flapping wings and rendered as pen lines with hidden lines removed.
- **Behaviours.** Predator attacks, word and shape formation, wind, gusts, thermals, and take-off from or landing on roosts.
- **Scene.** Optional terrain, trees, houses and sun direction.
- **Camera.** Orbit and zoom, auto-framing, following a single bird, slow motion, and a birds-only view.
- **Ink and paper.** Pen colours by depth, accent birds, and a paper preview.
- **Frames and sheets.** Select frames and lay them out on a sheet, with plot preview.
- **Export.** SVG, G-code, HPGL and PNG. Frames can be saved to a folder or a ZIP file. Numbered editions use a new seed per sheet.
- **Plotting.** Chrome and Edge can send G-code directly to a USB plotter.
- **Help.** A built-in wiki (F1). The same guide is in [docs/WIKI.md](docs/WIKI.md).

## Screenshots

| Predator attack | Shape formation |
|---|---|
| ![A falcon diving into the flock, which splits around it](docs/media/falcon.gif) | ![The flock forming the word FLOCK](docs/media/word.gif) |

**Comparison with field data.** The simulated flock is measured against published values for wild starling flocks.

![Metrics panel comparing the simulated flock with measurements of wild starlings](docs/screenshots/real.png)

## Usage

Open the [live version](https://abhikhasnain1.github.io/flock-plotter/), or download the repository and open `index.html` in a browser. Keep the `wiki/` folder next to `index.html` so the wiki images load.

### Requirements

- A desktop browser. Chrome or Edge is recommended.
- USB plotting requires Chrome or Edge.

## Building

The source is split into parts in `src/`. To rebuild `index.html`:

```
python3 build.py
```

The build script joins the parts in order and inlines the fonts and JSZip from `vendor/`.

## Project structure

```
index.html      built app (single file)
src/            source parts, joined by build.py
vendor/         fonts and JSZip, inlined at build time
wiki/           images for the built-in wiki
docs/           WIKI.md, screenshots and README media
assets/         logo
```

## References

The interaction rules and comparison metrics are based on:

- Ballerini, M. et al. (2008). [Interaction ruling animal collective behavior depends on topological rather than metric distance: Evidence from a field study](https://doi.org/10.1073/pnas.0711437105). *PNAS*, 105(4), 1232–1237.
- Cavagna, A. et al. (2010). [Scale-free correlations in starling flocks](https://doi.org/10.1073/pnas.1005766107). *PNAS*, 107(26), 11865–11870.
- Evangelista, D. J. et al. (2017). [Three-dimensional trajectories and network analyses of group behaviour within chimney swift flocks during approaches to the roost](https://doi.org/10.1098/rspb.2016.2602). *Proceedings of the Royal Society B*, 284(1849), 20162602.
- Ling, H. et al. (2019). [Behavioural plasticity and the transition to order in jackdaw flocks](https://doi.org/10.1038/s41467-019-13281-4). *Nature Communications*, 10, 5174.
- Nagy, M. et al. (2010). [Hierarchical group dynamics in pigeon flocks](https://doi.org/10.1038/nature08891). *Nature*, 464, 890–893.
- Portugal, S. J. et al. (2014). [Upwash exploitation and downwash avoidance by flap phasing in ibis formation flight](https://doi.org/10.1038/nature12939). *Nature*, 505, 399–402.

## Third-party

- [JSZip](https://stuk.github.io/jszip/) (MIT or GPLv3)
- Fonts: Inter, Syne and JetBrains Mono (SIL Open Font License 1.1)

## License

Copyright © 2026 Abhik Hasnain

Flock Plotter is licensed under the [GNU Affero General Public License v3.0](LICENSE). You can use, study, change and share it. If you distribute a modified version, or run one for others over a network, you must release its full source code under the same license.
