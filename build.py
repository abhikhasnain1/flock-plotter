#!/usr/bin/env python3
"""Builds index.html: one self-contained file (fonts and JSZip inlined), so the app works offline."""
import pathlib, re, subprocess, sys
R = pathlib.Path(__file__).parent; S = R / 'src'
CORE = ['c01_core.js', 'c02_sim.js', 'c03_camera.js', 'c04_model.js', 'c05_scene.js', 'c06_strokes.js', 'c065_metrics.js', 'c066_preview.js', 'c07_output.js']
PAGE = ['m02_state.js', 'm03_path.js', 'm04_camedit.js', 'm05_view.js', 'm06_run.js', 'm07_controls.js', 'm075_real.js', 'm076_species.js', 'm077_reset.js', 'm078_paper.js', 'm079_cambar.js', 'm08_export.js', 'm080_sound.js', 'm0805_introaudio.js', 'm081_intro.js', 'm082_wiki.js', 'm099_end.html']
head = (S/'m01_head.html').read_text()
fonts = (R/'vendor/fonts.css').read_text(); jszip = (R/'vendor/jszip.min.js').read_text()
head = re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">\n', '', head)
head = re.sub(r'<link rel="stylesheet" href="https://fonts.googleapis.com/css2[^"]*">', lambda m: '<style>' + fonts + '</style>', head)
head = head.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>', '<script>' + jszip + '</script>')
out = head + ''.join((S/f).read_text() for f in CORE) + ''.join((S/f).read_text() for f in PAGE)
assert 'fonts.googleapis' not in out and 'cdnjs' not in out
(R/'index.html').write_text(out); print('index.html', len(out)//1024, 'KB')
