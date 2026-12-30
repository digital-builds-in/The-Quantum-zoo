/* YouTube videos for each concept. Titles and channels were read from YouTube's own listing data on 2026-12-26.
   Nothing loads or plays until the viewer follows a link. */
const VIDEOS={
waves:['Hk3fgjHNQ2Q','Particles and waves: The central mystery of quantum mechanics','TED-Ed'],
slit:['Ikq9u1JQsTU','Double Slit Experiment in Quantum Mechanics','For the Love of Physics'],
light:['MzRCDLre1b4','Some light quantum mechanics (with minutephysics)','3Blue1Brown'],
cat:['UjaAxUO6-Uw','Schrödinger’s cat: A thought experiment in quantum mechanics','TED-Ed'],
heis:['TQKELOE9eY4','What is the Heisenberg Uncertainty Principle?','TED-Ed'],
fourier:['MBnnXbOM5S4','The more general uncertainty principle, regarding Fourier transforms','3Blue1Brown'],
tunnel:['-IfmgyXs7z8','Is Quantum Tunneling Faster than Light?','PBS Space Time'],
spin:['pcGIBacW-q0','Quantum Spin Isn’t What You Think - See Why with Stern-Gerlach','Qiskit'],
spooky:['ZuvK-od647c','Quantum Entanglement & Spooky Action at a Distance','Veritasium'],
bell:['zcqZHYo7ONs','Bell’s Theorem: The Quantum Venn Diagram Paradox','minutephysics'],
numbers:['WTIWEIp48XI','What Are Quantum Numbers? | Professor Dave & Chegg Explain','Chegg'],
model:['XYcw8nV_GTs','The Standard Model','Fermilab'],
higgs:['IElHgJG5Fe4','The basics of the Higgs boson','TED-Ed'],
gates:['jkns7_fezk0','Quantum Gates Are Rotations on the Bloch Sphere','The Quantum Explainer'],
feynman:['RKbbMF4DkPQ','Feynman Diagrams','Cowen Physics'],
conserve:['k76d4c6MZG0','Conservation of Lepton Number and Baryon Number','Advanced Physics'],
oscillator:['pVpqjVuN8M0','Quantum Harmonic Oscillator Part 1','Dr. Underwood’s Physics YouTube Page'],
planck:['fd9HNwKF7tw','The Birth of Quantum Mechanics: Max Planck and the Ultraviolet Catastrophe','Scientists In 60 seconds']};
/* page address -> videos */
const WATCH={'lesson-duality':['waves','slit'],'lesson-superposition':['light','cat'],'lesson-interference':['slit','waves'],'lesson-uncertainty':['heis','fourier'],'lesson-tunnel':['tunnel'],'lesson-measurement':['cat'],'lesson-spin':['spin'],'lesson-entangle':['spooky','bell'],'lesson-atoms':['numbers'],
'lab-slit':['slit','waves'],'lab-tunnel':['tunnel'],'lab-spin':['spin'],'lab-oscillator':['oscillator'],'lab-entangle':['bell','spooky'],'lab-collider':['higgs','model'],'lab-gates':['gates'],'lab-two':['bell','spooky'],'lesson-qft':['feynman'],'lab-reactions':['conserve'],'lab-feynman':['feynman'],
'eq-born':['light'],'eq-heisenberg':['heis','fourier'],'eq-debroglie':['waves'],'eq-planck':['planck'],
atoms:['numbers'],atlas:['model'],particle:['model'],'particle-higgs':['higgs','model']};
const videoList=ids=>`<ul class="videos">${ids.map(k=>{const[v,t,c]=VIDEOS[k];return`<li><a href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener noreferrer"><span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.5 6 19 12 8.5 18Z"/></svg></span><span class="vt"><b>${t}</b><small>${c} · Watch on YouTube</small></span><span class="go-out" aria-hidden="true">↗</span></a></li>`}).join('')}</ul>`;
/* adds the section to whichever page has just been drawn; the reference page lists them all */
function watch(el,key,id){const page=id?key+'-'+id:key,all=page=='library',ids=all?Object.keys(VIDEOS):WATCH[page]||(key=='particle'?WATCH.particle:null);
if(ids)$(':scope>footer',el).insertAdjacentHTML('beforebegin',`<section class="watch"><h2>${all?'All videos':'Watch to understand it'}</h2><p class="mut sm">Opens YouTube in a new tab. Needs an internet connection.</p>${videoList(ids)}</section>`)}
