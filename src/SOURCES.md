# Scientific sources and data

Checked for version 7.0, 29 December 2026. No physicist has reviewed the text.

## Data

| Data | Source and version | Units and uncertainty | Kind |
|---|---|---|---|
| Hadron table (35 entries, `js/data-hadrons.js`) | Particle Data Group table `particle2026`, read through the Python package `particle` 1.1.2 by `tools/gen_hadrons.py` | mass and mass error in MeV, charge in e, lifetime in s | measured |
| Elementary particle values | Particle Data Group, rounded (https://pdg.lbl.gov) | shown with units; uncertainty where the page gives one | measured. Light quark masses are MS-bar at 2 GeV |
| Constants c, h, e, k | SI definitions, NIST (https://physics.nist.gov/cuu/Constants/) | exact | definition |
| α, electron and proton mass | CODATA 2022, NIST | SI and MeV | measured |
| Neutrino mixing | NuFIT 6.0, normal ordering with Super-Kamiokande atmospheric data (arXiv:2410.05380) | angles as sin², Δm² in eV² | fit to measurements. Ordering and the CP phase are not settled |
| Tau branching fractions | Particle Data Group 2025 | percent | measured |
| Colour string breaking distance, about 1.25 fm | Bali et al., lattice QCD (arXiv:hep-lat/0505012) | fm. Extrapolated value 1.13 ± 0.10 fm | calculated on a lattice at unphysical quark mass |
| String tension about 0.91 GeV/fm, κ about 0.4 | Cornell potential, standard textbook values | GeV/fm | model fit |

## Models and what they leave out

- **Particle animations** are schematics. Positions, sizes, shapes of paths and timing carry no measured meaning. Colour names stand for the strong-force charge.
- **Confinement energy plot** uses V(r) = −κħc/r + σr. It is a model for heavy quark pairs, shown for intuition.
- **Neutrino oscillation** uses the three-flavour mixing matrix in vacuum. It ignores matter effects, which matter for long baselines through the Earth, and the spread of beam energies.
- **Yukawa couplings** are computed as y = √2 m / v with v = 246.22 GeV.
- **Quantum circuits** are exact state-vector simulations; noise models are idealised.
- **Schrödinger solver** is a finite-difference method, checked against analytic cases.
- **Collider** data is simulated and labelled as such.

## Further reading
CERN, The Standard Model: https://home.cern/science/physics/standard-model
