# The Quantum Zoo

An interactive museum and laboratory of quantum physics, by Digital Builds.

## Run it
Build one self-contained file that works offline, then open it in a browser:

    python3 build.py ../index.html

Run this inside `src/`. It writes `../index.html`, with fonts, three.js and KaTeX inside (licences in `vendor/`).

## Publishing
GitHub Pages serves `main` from the repository root. After changing anything in `src/`, run `python3 src/build.py ../index.html` and commit `index.html` and `assets/`. CI fails if they do not match the source. For one self-contained file, add `--single` and choose another output path.

## Languages
JavaScript (the site), CSS (styles), HTML (page shell) and Python (the build script and the reference tests).

## Files
    index.html            page shell, navigation, search dialog
    build.py              builds index.html and assets/ (--single: one file)
    css/base.css          dark and light themes, responsive layout, motion
    css/gallery.css       top bar and opening screen
    js/data*.js           particles, lessons, glossary, videos, advanced lessons
    js/quantum.js         state vectors, gates, entanglement measures (no page code)
    js/physics.js         conservation checks, couplings, rates (no page code)
    js/flavour.js         neutrino mixing, string energy, decay numbers (no page code)
    js/viz.js, scenes.js  animation player and the particle scenes
    js/families.js        particle and subject pages
    js/journal.js         bookmarks, recent pages, streak
    js/numerics.js        Schrödinger solver, Fourier transform, 2×2 matrices (no page code)
    js/practice.js        adaptive numerical problems (no page code)
    js/core.js            helpers, plots, sliders, progress, theme colours
    js/stage3d.js         3D view and hydrogen orbitals
    js/atlas.js           particle atlas, detail pages, atoms
    js/labs.js, tools.js, qlab.js, deep.js   the experiments
    js/equations.js       nine equations
    js/skin.js, centre.js opening screen and its 3D ornament
    js/story.js, fx.js    home story, particle pictures, effects
    js/learn.js           lessons, revision, progress, knowledge map
    js/pages.js           introduction, lessons, router, search
    js/dock.js            light or dark, pause and picture quality buttons
    tools/gen_hadrons.py  rebuilds the hadron table from PDG data (pip install particle)
    tests/                unit, reference, browser and accessibility tests
    vendor/               three.js, KaTeX, fonts and their licences

## Tests
    node --test tests/unit.test.js tests/flavour.test.js
    python3 tests/reference.py          # needs numpy and scipy
    node tests/all.js                   # needs playwright; also every.js, labs.js, readable.js, keeps.js
    node tests/ax.js                    # needs axe-core

The browser tests read the built file; set `QZ=path/to/file.html` to test another copy.

## More
See SOURCES.md, CHANGELOG.md, KNOWN_LIMITATIONS.md and TEST_REPORT.md.

## Not built yet
A full quantum field theory course, quantum technology, nuclear physics, cosmology, open collider data, molecules and multi-electron atoms.
