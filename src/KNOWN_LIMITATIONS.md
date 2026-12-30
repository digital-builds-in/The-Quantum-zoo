# Known limitations

**Not built to the letter of the 7.0 brief**
- Quantum mechanics topics do not each have their own new page. The hub leads to the existing lessons, equations and experiments; infinite and finite wells share the numerical solver.
- There is no new detector-style event display or momentum-vector scene. The jets animation and the collider lab cover part of this.
- 3D objects have labels but no hover tooltips.
- No adaptive recommendation engine beyond due revision, weak ideas and mastery meters.
- Visual modules are built into one file, so nothing is downloaded per page. 3D scenes start only when their page is opened.

**Science**
- Animations are schematic. They are not QCD or field-theory simulations.
- Neutrino oscillation is computed in vacuum only.
- Not reviewed by a physicist.

**Testing**
- Not tried on real phones, real Safari, Firefox or with a screen reader.
- No frame-rate or memory measurement on low-end hardware.
- The page is one 1.5 MB file with a 3D home scene, so it starts more slowly than a small page. Lighthouse performance was 51 on a machine without a graphics chip.
- YouTube links were taken from YouTube listing data on 26 December 2026 and could not be reopened from the test machine.
- The knowledge map's in-page skip links are reported by the accessibility checker; they work and are a known false positive.
- Muted text uses the secondary colour: the brief's muted shades are too faint to meet WCAG AA for small text.
