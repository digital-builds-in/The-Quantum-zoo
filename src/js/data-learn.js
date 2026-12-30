'use strict';
/* Derivation steps [words, LaTeX] and extra questions [question, right, wrong, wrong, why] for each lesson. */
const DERIVE={
duality:{note:'Planck and de Broglie’s relations are the starting assumptions, confirmed by experiment.',steps:[
['Start from the de Broglie relation between momentum and wavelength.','p=\\frac{h}{\\lambda}\\;\\Rightarrow\\;\\lambda=\\frac{h}{p}'],
['For a slow particle (much slower than light) the kinetic energy fixes the momentum.','K=\\frac{p^2}{2m}\\;\\Rightarrow\\;p=\\sqrt{2mK}'],
['Put the two together.','\\lambda=\\frac{h}{\\sqrt{2mK}}'],
['Two slits a distance d apart give paths that differ by d sin θ, so their waves differ in phase by δ.','\\delta=\\frac{2\\pi d\\sin\\theta}{\\lambda}']]},
superposition:{note:'The Born rule is a postulate of quantum theory.',steps:[
['Write a general two-level state.','|\\psi\\rangle=\\alpha|0\\rangle+\\beta|1\\rangle'],
['The chances of the two outcomes are the squared sizes of the amplitudes, and they must add to one.','|\\alpha|^2+|\\beta|^2=1'],
['Ask a different question: the chance of the equal mixture |+⟩. Its amplitude is a sum.','\\langle+|\\psi\\rangle=\\frac{\\alpha+\\beta}{\\sqrt2}'],
['Squaring it gives a cross term. That term is interference, and ordinary probabilities do not have it.','P(+)=\\tfrac12+\\mathrm{Re}(\\alpha^*\\beta)']]},
interference:{note:'Small angles and a distant screen are assumed in the last step.',steps:[
['Two equal paths contribute amplitudes a and a turned by the phase δ.','A=a\\left(1+e^{i\\delta}\\right)'],
['Square the size of the total.','|A|^2=2|a|^2(1+\\cos\\delta)=4|a|^2\\cos^2\\frac{\\delta}{2}'],
['Bright stripes come where the path difference is a whole number of wavelengths.','d\\sin\\theta=m\\lambda'],
['On a screen a distance L away, neighbouring stripes are separated by Δy.','\\Delta y\\approx\\frac{\\lambda L}{d}'],
['If the path is recorded, probabilities add instead and the cosine term disappears.','P=|a|^2+|a|^2=2|a|^2']]},
uncertainty:{note:'This is Robertson’s general form of the relation.',steps:[
['Take two measurable quantities A and B, and define how far each acts from its average.','f=(\\hat A-\\langle A\\rangle)\\psi,\\quad g=(\\hat B-\\langle B\\rangle)\\psi'],
['The Cauchy–Schwarz inequality for vectors says:','\\sigma_A^2\\sigma_B^2=\\langle f|f\\rangle\\langle g|g\\rangle\\ge|\\langle f|g\\rangle|^2'],
['A complex number is at least as large as its imaginary part, which involves the commutator.','\\sigma_A\\sigma_B\\ge\\tfrac12\\left|\\langle[\\hat A,\\hat B]\\rangle\\right|'],
['For position and momentum the commutator is iħ.','[\\hat x,\\hat p]=i\\hbar\\;\\Rightarrow\\;\\sigma_x\\sigma_p\\ge\\frac{\\hbar}{2}']]},
tunnel:{note:'One dimension, a rectangular barrier of height V₀ and width a, and E below V₀.',steps:[
['Inside the barrier the Schrödinger equation has growing and decaying solutions, not waves.','\\psi\\propto e^{\\pm\\kappa x},\\quad\\kappa=\\frac{\\sqrt{2m(V_0-E)}}{\\hbar}'],
['Outside the barrier the solutions are waves.','\\psi\\propto e^{\\pm ikx},\\quad k=\\frac{\\sqrt{2mE}}{\\hbar}'],
['Require ψ and its slope to be continuous at both faces, then take the ratio of transmitted to incoming intensity.','T=\\left[1+\\frac{V_0^2\\sinh^2\\kappa a}{4E(V_0-E)}\\right]^{-1}'],
['For a thick barrier the passing chance falls exponentially with width.','T\\approx 16\\frac{E}{V_0}\\left(1-\\frac{E}{V_0}\\right)e^{-2\\kappa a}']]},
measurement:{note:'These are the standard rules for an ideal measurement. They are postulates, not derived from the Schrödinger equation.',steps:[
['The chance of a result is the squared overlap of the state with that result’s state.','P(a)=|\\langle a|\\psi\\rangle|^2'],
['After the result a, the state is the matching one, so repeating at once gives certainty.','|\\psi\\rangle\\to|a\\rangle,\\quad|\\langle a|a\\rangle|^2=1'],
['A spin pointing at angle θ from vertical is this mixture.','|\\theta\\rangle=\\cos\\tfrac{\\theta}{2}|{\\uparrow}\\rangle+\\sin\\tfrac{\\theta}{2}|{\\downarrow}\\rangle'],
['So a vertical measurement gives “up” with this chance.','P(\\uparrow)=\\cos^2\\tfrac{\\theta}{2}']]},
spin:{note:'n is a unit direction and σ stands for the three Pauli matrices.',steps:[
['Spin along the direction n is half of ħ times a 2 × 2 matrix.','\\hat S_n=\\frac{\\hbar}{2}\\,\\hat n\\cdot\\vec\\sigma'],
['That matrix squares to one and has zero trace, so its eigenvalues are +1 and −1.','(\\hat n\\cdot\\vec\\sigma)^2=I\\;\\Rightarrow\\;S_n=\\pm\\frac{\\hbar}{2}'],
['A rotation by angle θ about n acts on the state like this.','U(\\theta)=\\cos\\tfrac{\\theta}{2}\\,I-i\\sin\\tfrac{\\theta}{2}\\,\\hat n\\cdot\\vec\\sigma'],
['One full turn flips the sign. Two full turns restore it.','U(2\\pi)=-I,\\quad U(4\\pi)=I']]},
entangle:{note:'The first two steps assume only local, pre-agreed answers. The last uses quantum theory.',steps:[
['Suppose each particle carries answers ±1 for both of its possible settings. Combine them.','S=A(B-B\')+A\'(B+B\')'],
['One bracket is zero and the other is ±2, so every pair gives ±2 and the average cannot exceed 2.','|\\langle S\\rangle|\\le 2'],
['Quantum theory gives this correlation for the singlet state at angles a and b.','E(a,b)=-\\cos(a-b)'],
['Choosing a = 0°, a′ = 90°, b = 45°, b′ = 135° breaks the limit.','|S|=2\\sqrt2\\approx 2.83']]},
atoms:{note:'This standing-wave argument is Bohr’s older model. It gives the right hydrogen energies, but the Schrödinger equation shows there are no circular orbits.',steps:[
['Fit a whole number of wavelengths around a circle of radius r.','2\\pi r=n\\lambda=\\frac{nh}{p}\\;\\Rightarrow\\;pr=n\\hbar'],
['Balance the electric pull with the force needed for the circle.','\\frac{p^2}{mr}=\\frac{e^2}{4\\pi\\varepsilon_0 r^2}'],
['Solve for the radius.','r_n=n^2a_0,\\quad a_0\\approx 0.0529\\ \\text{nm}'],
['Add kinetic and electric energy.','E_n\\approx-\\frac{13.6\\ \\text{eV}}{n^2}']]}};
const MORE_Q={
duality:[['A heavier particle moving at the same speed has a wavelength that is','shorter','longer','the same','More mass means more momentum, and λ = h / p.'],['Which observation shows electrons behaving as waves?','Diffraction from a crystal','Deflection by a magnet','Leaving a track in a detector','Davisson and Germer saw electron diffraction in 1927.'],['The stripes in a one-electron-at-a-time experiment appear','only after many detections','with the very first electron','only if two electrons collide','Each electron lands once; the pattern is in the statistics.']],
superposition:[['The state (|0⟩ − |1⟩)/√2 gives 0 with chance','one half','zero','one quarter','The sign does not change the size of each amplitude.'],['|0⟩ + |1⟩ must be divided by what to be a valid state?','√2','2','4','The squared sizes must add to 1.'],['Two states that differ only by an overall sign','give the same predictions','give opposite probabilities','cannot both exist','A common phase cancels in every |amplitude|².']],
interference:[['Using a longer wavelength makes the stripes','wider apart','closer together','vanish','Δy = λL/d.'],['Where the path difference is half a wavelength there is','a dark stripe','a bright stripe','no change','The two amplitudes cancel.'],['Moving the screen farther away makes the stripes','wider apart','closer together','brighter','Δy grows with L.']],
uncertainty:[['A state with one exact momentum has a position that is','completely spread out','also exact','always zero','A single wavelength extends everywhere.'],['The least product Δx Δp equals','ħ/2','h','zero','Gaussian states reach this minimum.'],['An electron squeezed into a smaller box has a ground energy that is','higher','lower','unchanged','Tighter confinement means a larger momentum spread.']],
tunnel:[['Which tunnels through the same barrier more easily?','A lighter particle','A heavier particle','Both equally','κ grows with the square root of the mass.'],['Raising the barrier height makes the passing chance','smaller','larger','unchanged','The wave decays faster inside.'],['Inside the barrier the wavefunction','decays','stops exactly at the face','oscillates faster','It is a decaying exponential.']],
measurement:[['A spin at 90° from vertical, measured vertically, gives “up” with chance','one half','one','zero','cos² 45° = 0.5.'],['One single measurement of an unknown qubit can reveal','one of two answers only','both amplitudes','the full Bloch direction','Many copies are needed to estimate a state.'],['A spin at 180° from vertical gives “up” with chance','zero','one half','one','cos² 90° = 0.']],
spin:[['The electron’s spin quantum number is','one half','one','zero','Electrons are spin-½ fermions.'],['Measuring x-spin and then z-spin, compared with z then x,','can give different statistics','always gives identical results','is impossible','The two spin components do not commute.'],['The Pauli exclusion principle applies to','identical fermions','identical bosons','all particles','Bosons can share a state.']],
entangle:[['For the singlet state measured along the same direction, the two results are','always opposite','always equal','unrelated','E(a,a) = −1.'],['A violation of the CHSH limit rules out','local hidden-variable explanations','quantum theory','all signals','It excludes pre-agreed local answers.'],['To compare the two sides’ results you need','an ordinary communication channel','nothing at all','faster-than-light signals','The correlation appears only after comparison.']],
atoms:[['The n = 1 state of hydrogen has how many radial nodes?','0','1','2','Radial nodes number n − l − 1.'],['A p orbital has angular momentum quantum number','l = 1','l = 0','l = 2','s, p, d, f mean l = 0, 1, 2, 3.'],['A drop from a higher to a lower level','emits a photon','absorbs a photon','changes nothing','The energy difference leaves as light.']]};
