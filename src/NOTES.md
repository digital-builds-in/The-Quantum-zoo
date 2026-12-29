# Notes: decisions, testing and scientific checks

## Audit of the earlier site and what carried over
A colour and moving picture for each particle comes from the first site. Navigation, detail pages, 3D, experiments and lessons are new. The old site stays live until this one is approved.

## Choices
- Plain scripts, hash routes, no framework.
- Graphs are drawn on canvas; Plotly and D3 are not used. No Web Worker: the solver is light enough for the main thread.
- KaTeX renders to MathML, so no KaTeX stylesheet is needed.
- Atoms are shown as calculated probability clouds, not circular orbits.

## Numerical checks run
| Check | Result | Expected |
|---|---|---|
| Mean radius of sampled orbitals 1s, 2p, 3d, 4f (Bohr radii) | 1.50, 4.99, 10.52, 17.99 | 1.5, 5, 10.5, 18 |
| Oscillator states normalised and orthogonal | 1, 1, 1, 0 | same |
| Tunnelling, wide packet, E=0.8, V=1, a=1.5 | 0.339 | 0.347 |
| Tunnelling, E=1.3, V=1, a=2 | 0.580 | 0.609 |
| Solver total probability | 1.00000 | 1 |
| Bell test, entangled / hidden instructions | 2.85 / 1.97 (random samples) | 2.83 / at most 2 |
| Spin at 60 degrees, 1000 copies | 751 up | about 750 |

The tunnelling differences come from the packet's remaining spread of energies.

## Sources and limits
Particle values: Particle Data Group, rounded. Constants: exact SI values and CODATA. Quark masses depend on the definition used. The collider is simulated data and says so. Each experiment page states what its model leaves out. The text has not been reviewed by a physicist.

## Version 3.0 changes
Fixed: orbital sampling could give a negative radius; Bloch vector was mirrored; argon mass, top mass and several discovery references; a right answer repeated at once counted as spaced practice. Added measured values with sources, WebGL recovery, offline build, adaptive revision and the new tools.

## Testing
Headless Chromium with all network blocked: 57 routes at 320, 360, 768, 1366 and 1920 px with no errors or page-level sideways scrolling. 370 buttons, 42 sliders, 72 selects and 1100 links exercised. Orbital averages match the analytic values for 10 states; gates are unitary; the 74 Feynman vertices conserve charge, baryon and lepton number. axe WCAG 2.0/2.1 A and AA in both themes: one "skip-link" report on the knowledge map when it is scrolled sideways, a false alarm (gone when unscrolled).

## Not verified
Real phones, Safari, Firefox, a person using a screen reader. 3D used software rendering. Not every external source link was opened, and the replaced discovery DOIs were not fetched. Lepton values are from the 2025 PDG table. History and explanations were not all checked against fetched sources, and no physicist has reviewed the text.

## Version 4.0 changes
Added: one to three qubit state vectors, CNOT and CZ, Bell states, entanglement measures, teleportation, Deutsch, Bernstein-Vazirani and Grover, couplings and propagators, two tree-level results, seven advanced lessons. New home page layer from six design references (floating bar, wide title, capsule hall cards, numbered chapters).
Fixed after an independent AI review: the teleportation identity was missing its gates; the Z coupling was twice too large; a single particle could be "made" by impossible collisions; K0 to anti-K0 was called forbidden; several lesson sentences were wrong or misleading.

## 4.0 tests performed
- `node --test tests/*.test.js`: 17 pass.
- `python3 tests/reference.py`: 8049 comparisons against NumPy and SciPy, 0 failures.
- `tests/labs.js` 80 behaviour and navigation-race checks; `tests/all.js` 68 routes at 5 widths; `tests/every.js` 458 buttons, 45 sliders, 86 selects, 1319 links; no errors or network requests (headless Chromium).
- `tests/webkit.py`: 68 routes at two widths in WebKitGTK 2.52, a few clicks, no problems.
- `tests/ax.js`: axe in both themes, only the knowledge-map false positive.

## Not verified in 4.0
Real phones, real Safari, Firefox, screen reader use. No physicist has reviewed the text; the review was by an AI. Textbook chapter numbers are cited from memory and some links were not opened. W, Z, H, quark masses, alpha_s and sin2 theta_W were not re-checked against PDG in this pass. The videos were not watched. The Higgs width used (4.1 MeV) is the Standard Model prediction.

## Final version (6.0)
One design (Gallery). The two alternative designs, their pictures, fonts and unused licence files were removed.

Fixed in the last review:
- The selected button in the particle family and lesson step rows turned invisible: redrawing the row deleted the highlight behind it.
- The dock's theme button shared the id `th` with a slider in the spin lab.
- Changing theme or quality rebuilt the page and reset experiments. It now repaints the drawings in place.
- The accessibility test was checking the light theme twice.

Tests on the final file: unit 35, reference 9670 comparisons, labs 144, 74 routes at 5 widths, all controls, 776 button presses checked for readable labels, state kept across theme and quality changes, no duplicate ids, no growth in listeners after repeated navigation, axe in both themes (one known false positive), WebKitGTK.

Not tried: real phones, real Safari, Firefox, screen reader. No physicist has reviewed the text. The separate AI reviewer stopped at a usage limit, so this review was not independent.
