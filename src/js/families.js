'use strict';
/* Dedicated pages: one for each particle family, forces and the Standard Model, a front page for each subject, and the reference room */
{
const PATH=[['atlas','Particle atlas'],['quarks','Quarks'],['leptons','Leptons'],['bosons','Bosons'],['hadrons','Hadrons'],['forces','Forces'],['standard-model','Standard Model']];
const link=(h,t,d)=>`<li><a href="#${h}"><b>${t}</b><br><span class="sm mut">${d}</span></a></li>`;
const eq=(tex,note)=>`<figure class="eqf"><div class="eq" tabindex="0" data-tex="${tex.replace(/"/g,'&quot;')}"></div><figcaption class="sm mut">${note}</figcaption></figure>`;
/* [question, correct, wrong, wrong, explanation] */
const QUIZ={
quarks:[['What are the valence quarks of a neutron?','One up and two down','Two up and one down','Three down','Udd gives charge 2/3 − 1/3 − 1/3 = 0.'],['What happens if you pull a quark far from its partner?','New quark and antiquark pairs appear and you get hadrons','The quark comes out alone','The force falls to zero like gravity','The field stores energy until making a pair costs less.'],['What is colour charge?','A quantum charge of the strong force, named after colours by convention','The visible colour of a quark','A kind of electric charge','Nothing about it is visible.']],
leptons:[['Which is a correct muon decay?','Electron, electron antineutrino and muon neutrino','Electron and photon only','Electron and electron neutrino only','Charge and both lepton family numbers must balance.'],['Why do neutrinos oscillate?','Each flavour is a superposition of mass states whose phases drift apart','They bounce off matter and change shape','They decay into one another','Oscillation needs neutrinos to have different masses.'],['What does "no known internal structure" mean for the electron?','Experiments so far have found nothing smaller inside','It is proved to be a mathematical point','It is made of three quarks','Experiments set limits; they cannot prove there is nothing.']],
bosons:[['Which boson changes one quark flavour into another?','The W boson','The Z boson','The photon','Only the charged weak current changes flavour.'],['Where does most of a proton’s mass come from?','Energy of quarks and gluons held by the strong force','The Higgs field directly','The mass of the three valence quarks','The valence quark masses are about 1% of the proton.'],['Which pair are massless in the Standard Model?','Photon and gluon','W and Z','Higgs and photon','Unbroken symmetries keep them massless.']],
hadrons:[['A meson is made of','A quark and an antiquark','Three quarks','Two leptons','Three quarks make a baryon.'],['Why are there no top hadrons?','The top decays before it can bind','The top has no colour','The top is too light','Its lifetime is shorter than the time hadrons take to form.'],['Charge of the combination u u s is','+1','0','+2','2/3 + 2/3 − 1/3 = 1. This is the Sigma plus.']],
forces:[['Which force has no confirmed carrier particle?','Gravity','Weak','Strong','A graviton has been proposed but not observed.'],['The weak force is short-ranged because','Its carriers, W and Z, are very heavy','It has no carriers','It acts only on protons','A heavy carrier means a range of about 0.002 femtometres.']],
'standard-model':[['Which is NOT explained by the Standard Model?','Dark matter','The W boson mass relation','Beta decay','No Standard Model particle fits dark matter.'],['How many generations of matter particles are known?','Three','Two','Four','LEP data on the Z show three light neutrino kinds.']]};
const related=list=>`<h3>Keep exploring</h3><ul class="list">${list.map(x=>link(...x)).join('')}</ul>`;
const pager=id=>{const i=PATH.findIndex(p=>p[0]==id),a=PATH[i-1],b=PATH[i+1];return`<nav class="pager" aria-label="Previous and next page">${a?`<a href="#${a[0]}">← ${a[1]}</a>`:'<span></span>'}${b?`<a href="#${b[0]}">${b[1]} →</a>`:''}</nav>`};
const crumbs=(list)=>`<nav class="crumbs" aria-label="Breadcrumb">${[['home','Home'],...list.slice(0,-1)].map(([h,t])=>`<a href="#${h}">${t}</a> / `).join('')}<span aria-current="page">${list.at(-1)[1]}</span></nav>`;
/* the shared page: sections = [id, title, html] */
function page(el,id,{title,lead,aim,sections,parent=[['atlas','Particle atlas']],ready,sid}){
  const all=[...sections,...(QUIZ[id]?[['check','Check yourself','<div id="qz" class="sheet"></div>']]:[])];
  el.innerHTML=`${crumbs([...parent,[id,title]])}<h2>${title}</h2><p class="lead">${lead}</p><p class="note"><b>After this page you can:</b> ${aim}</p>
<div class="withside"><nav class="side" aria-label="On this page">${all.map(s=>`<button data-jump="${s[0]}">${s[1]}</button>`).join('')}</nav><div>${all.map(([k,t,h])=>`<section id="s-${k}" tabindex="-1"><h3>${t}</h3>${h}</section>`).join('')}${pager(id)}</div></div>`;
  $$('[data-jump]',el).forEach(b=>b.onclick=()=>{const s=$('#s-'+b.dataset.jump,el);s.scrollIntoView({behavior:RM?'auto':'smooth'});s.focus({preventScroll:true})});
  if(QUIZ[id])quizRun($('#qz',el),QUIZ[id].map((q,i)=>({id:'page-'+id+':'+i,q})),()=>{});
  ready&&ready(el)}
/* one animation at a time: only one 3D view exists, whatever the page offers */
const picker=(id,keys)=>`<div class="row picker" role="group" aria-label="Choose an animation">${keys.map(([k,t])=>`<button data-scene="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div class="vizhost"></div>`;
function mount(el,id,keys,sid){const host=$('.vizhost',el);
  const show=(k,jump)=>{$$('[data-scene]',el).forEach(b=>b.setAttribute('aria-pressed',b.dataset.scene==k));/* the address changes first: a 3D view gives up if the address changes while it loads */
    if(jump){history.replaceState(null,'',`#${id}-${k}`);lastHash=location.hash}
    host.innerHTML='';viz(host,k);typeset(host)};
  $$('[data-scene]',el).forEach(b=>b.onclick=()=>show(b.dataset.scene,true));
  const asked=keys.some(k=>k[0]==sid);show(asked?sid:keys[0][0]);
  if(asked)setTimeout(()=>host.isConnected&&host.scrollIntoView(),120)}
const facts=(head,rows)=>`<div class="scroll" tabindex="0" role="region" aria-label="Table"><table><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</table></div>`;
const who=name=>`<a href="#particle-${byName(name)}">${name}</a>`;

/* ---------- quarks ---------- */
const QS=[['confinement','Confinement'],['baryon','Proton and neutron'],['meson','Mesons'],['colour','Gluon exchange'],['beta','Flavour change'],['jets','Jets']];
ROUTES.quarks=(el,sid)=>page(el,'quarks',{title:'Quarks',lead:'The particles that build protons, neutrons and every other hadron. Six flavours, three generations, never found alone.',aim:'name the six quarks, read a hadron’s charge from its quarks, and explain why no quark is seen by itself.',
sections:[
['family','The six quarks',facts(['Quark','Generation','Charge','Spin','Mass'],[['Up','1','+2/3','1/2','2.16 ± 0.07 MeV'],['Down','1','−1/3','1/2','4.70 ± 0.07 MeV'],['Charm','2','+2/3','1/2','1.2729 ± 0.0045 GeV'],['Strange','2','−1/3','1/2','92.9 ± 0.7 MeV'],['Top','3','+2/3','1/2','about 172.6 GeV'],['Bottom','3','−1/3','1/2','about 4.18 GeV']].map(r=>[who(r[0]),...r.slice(1)]))+'<p class="sm mut">Particle Data Group. Light quark masses depend on the scheme and energy used to define them (MS-bar at 2 GeV for u, d and s). Each quark has an antiquark with the opposite charge.</p>'],
['watch','Watch it happen',picker('quarks',QS)],
['strong','Colour, gluons and confinement','<p>Each quark carries one of three colour charges. “Red”, “green” and “blue” are names for a mathematical property; quarks have no visible colour. Gluons carry the strong force and carry colour themselves, so they interact with each other.</p><p>Particles seen on their own are always colour neutral: a quark with an antiquark, or three quarks with one of each colour. Pulling a quark away stores energy in the field until new quarks are made. No free quark has ever been observed. This behaviour is called confinement. It is well supported by experiment and by computer calculations (lattice QCD), but a mathematical proof from the theory’s equations is still missing.</p>'],
['sea','Valence quarks, sea quarks and gluons','<p>A proton is often written <b>uud</b>. These <em>valence</em> quarks fix its charge and other quantum numbers. A real proton is busier: gluons and short-lived quark and antiquark pairs (the <em>sea</em>) carry a large share of its momentum, and none of it is standing still.</p>'],
['flavour','How a quark changes flavour','<p>Only the weak interaction’s W boson turns one flavour into another: an up-type quark becomes a down-type quark or the reverse. The CKM matrix gives how likely each change is; changes within one generation are the most likely.</p>'],
['maths','The equations',eq('Q=\\tfrac23 N_{u,c,t}-\\tfrac13 N_{d,s,b}','Charge of a hadron from its quarks. Antiquarks count with the opposite sign.')+eq('\\mathcal L=\\sum_f\\bar q_f\\,(i\\gamma^\\mu D_\\mu-m_f)\\,q_f-\\tfrac14 G^a_{\\mu\\nu}G^{a\\,\\mu\\nu}','The Lagrangian of quantum chromodynamics: quarks, their masses, and the gluon field.')],
['more','Related',related([['hadrons','Hadrons','Build composite particles from quarks'],['lab-collider','Collider','Collision energy and what it can make'],['forces','Forces','How the strong force compares']])]],
ready:el=>mount(el,'quarks',QS,sid)});

/* ---------- leptons ---------- */
const LS=[['muon','Muon decay'],['tau','Tau decay'],['photon','Electromagnetic'],['neutral','Weak, Z'],['beta','Weak, W'],['annihilation','Antiparticles']];
ROUTES.leptons=(el,sid)=>page(el,'leptons',{title:'Leptons',lead:'Six particles with no known internal structure and no colour charge: three charged, three neutral.',aim:'compare the three families, balance a lepton decay and say what neutrino oscillation is.',
sections:[
['family','The six leptons',facts(['Lepton','Generation','Charge','Mass','Mean life'],[['Electron','1','−1','0.51099895 MeV','stable'],['Electron neutrino','1','0','see note','does not decay (none observed)'],['Muon','2','−1','105.658 MeV','2.197 µs'],['Muon neutrino','2','0','see note','does not decay (none observed)'],['Tau','3','−1','1776.93 ± 0.09 MeV','290.3 fs'],['Tau neutrino','3','0','see note','does not decay (none observed)']].map(r=>[who(r[0]),...r.slice(1)]))+'<p class="sm">All have spin 1/2. Each has an antilepton. <b>Neutrino mass:</b> oscillations show that at least two of the three mass states are not zero. A flavour such as “electron neutrino” has no single mass; KATRIN limits its effective mass to below 0.45 eV.</p>'],
['watch','Watch it happen',picker('leptons',LS)],
['oscillation','Neutrino oscillation experiment','<p>A neutrino is made in a flavour state: electron, muon or tau. Each flavour is a quantum superposition of three states with definite mass. Their phases change at different rates along the way, so the chance of detecting each flavour changes with distance. Nothing is swapped by a collision, and the total probability stays 1.</p><div id="osc"></div>'],
['atoms','Electrons in atoms','<p>Electrons in an atom do not circle the nucleus like planets. An orbital gives the probability of finding the electron at each place. <a href="#atoms">See hydrogen orbitals in three dimensions</a>.</p>'],
['maths','The equations',eq('\\nu_\\alpha=\\sum_i U^*_{\\alpha i}\\,\\nu_i','Flavour states are mixtures of mass states. U is the PMNS matrix.')+eq('P(\\nu_\\alpha\\to\\nu_\\beta)=\\Big|\\sum_i U^*_{\\alpha i}U_{\\beta i}\\,e^{-im_i^2L/2E}\\Big|^2','Vacuum oscillation probability, natural units.')+eq('P\\approx\\sin^22\\theta\\,\\sin^2\\!\\Big(1.27\\,\\frac{\\Delta m^2[\\mathrm{eV^2}]\\,L[\\mathrm{km}]}{E[\\mathrm{GeV}]}\\Big)','The two-flavour approximation, useful for estimates.')],
['more','Related',related([['bosons','Bosons','The W and Z behind these decays'],['lab-reactions','Reaction checker','Test lepton-number conservation'],['particle-muon','The muon','Full profile']])]],
ready:el=>{oscillation($('#osc',el));mount(el,'leptons',LS,sid)}});

/* three-flavour oscillation in vacuum, drawn from the full mixing matrix */
function oscillation(root){const NAMES=['electron','muon','tau'],DASH=[[],[9,5],[2,5]],COLS=['#5ad1ee','#3fcf8e','#ff7ab8'];
  /* id, name, flavour made, antineutrino, km, GeV */
  const PRE=[['reactor','Reactor, about 1.7 km',0,true,1.65,.004],['far','Reactor, about 180 km',0,true,180,.004],['beam','Accelerator beam, 295 km',1,false,295,.6],['long','Long baseline, 1300 km',1,false,1300,2.5]];
  root.innerHTML=`<div class="sheet"><label class="ctl" for="os-pre">Start from<select id="os-pre">${PRE.map(p=>`<option value="${p[0]}"${p[0]=='beam'?' selected':''}>${p[1]}</option>`).join('')}</select></label>
<div class="row"><label class="sm" for="os-a">Made as <select id="os-a">${NAMES.map((n,i)=>`<option value="${i}">${n} flavour</option>`).join('')}</select></label><label class="sm"><input type="checkbox" id="os-anti"> antineutrino</label></div>
<label class="ctl" for="os-l">Distance <output id="os-lv"></output><input type="range" id="os-l" min="-1" max="4" step="0.005"></label>
<label class="ctl" for="os-e">Energy <output id="os-ev"></output><input type="range" id="os-e" min="-3" max="1.3" step="0.005"></label>
<canvas class="osc" role="img" aria-label="Probability of each flavour against distance. The values at your distance are listed below."></canvas>
<div id="os-bars" aria-live="polite"></div>
<p class="sm mut">Solid line: electron. Long dashes: muon. Dots: tau. NuFIT 6.0 best-fit values, normal mass ordering. Vacuum only: travel through the Earth changes the result (the matter effect), which is not included.</p></div>`;
  const c=$('canvas',root),km=v=>v<1?Math.round(v*1000)+' m':v<100?v.toFixed(2)+' km':Math.round(v)+' km',gev=v=>v<.1?(v*1000).toFixed(1)+' MeV':v.toFixed(2)+' GeV';
  const draw=()=>{const a=+$('#os-a',root).value,anti=$('#os-anti',root).checked,L=10**+$('#os-l',root).value,E=10**+$('#os-e',root).value;$('#os-lv',root).textContent=km(L);$('#os-ev',root).textContent=gev(E);
    const P=NAMES.map((n,b)=>oscillate(a,b,L,E,anti));$('#os-bars',root).innerHTML=NAMES.map((n,b)=>`<p class="obar sm"><span>${n}</span><i style="--w:${(P[b]*100).toFixed(2)}%;--k:${COLS[b]}"></i><b>${(P[b]*100).toFixed(1)}%</b></p>`).join('');
    if(!c.clientWidth)return;const[g,w,h]=cx(c),X=x=>30+x*(w-38),Y=y=>h-20-y*(h-30),ink=css('--mut');g.strokeStyle=css('--ln');g.fillStyle=ink;g.font='12px sans-serif';g.lineWidth=1;g.beginPath();g.moveTo(30,8);g.lineTo(30,h-20);g.lineTo(w-8,h-20);g.stroke();g.fillText('1',18,Y(1)+4);g.fillText('0',18,Y(0)+4);g.textAlign='right';g.fillText(km(2*L),w-8,h-6);g.textAlign='center';g.fillText('distance',w/2,h-6);g.textAlign='left';
    COLS.forEach((col,b)=>{g.strokeStyle=tint(col);g.setLineDash(DASH[b]);g.lineWidth=2.2;g.beginPath();for(let i=0;i<=600;i++){const x=i/600,y=oscillate(a,b,2*L*x,E,anti);i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y))}g.stroke()});g.setLineDash([4,3]);g.strokeStyle=ink;g.lineWidth=1;g.beginPath();g.moveTo(X(.5),8);g.lineTo(X(.5),h-20);g.stroke();g.setLineDash([])};
  const preset=()=>{const p=PRE.find(x=>x[0]==$('#os-pre',root).value);$('#os-a',root).value=p[2];$('#os-anti',root).checked=p[3];$('#os-l',root).value=Math.log10(p[4]);$('#os-e',root).value=Math.log10(p[5]);draw()};
  $('#os-pre',root).onchange=preset;['os-a','os-anti','os-l','os-e'].forEach(i=>$('#'+i,root).oninput=draw);preset();onPaint(draw);
  const ro=new ResizeObserver(draw);ro.observe(c);onLeave(()=>ro.disconnect())}

/* ---------- bosons ---------- */
const BS=[['photon','Photon'],['colour','Gluon'],['beta','W boson'],['neutral','Z boson'],['higgs','Higgs field']];
ROUTES.bosons=(el,sid)=>page(el,'bosons',{title:'Bosons',lead:'Particles with whole-number spin. In the Standard Model, four kinds carry forces and one, the Higgs, belongs to the field behind elementary masses.',aim:'match each boson to what it does and say where mass comes from.',
sections:[
['family','The bosons',facts(['Boson','Charge','Spin','Mass','Acts through'],[['Photon','0','1','zero (limit 1 × 10⁻¹⁸ eV)','electromagnetism'],['Gluon','0, carries colour; 8 kinds','1','zero in theory','strong interaction'],['W boson','+1 and −1','1','80.3625 ± 0.0077 GeV','charged weak interaction'],['Z boson','0','1','91.1879 ± 0.0020 GeV','neutral weak interaction'],['Higgs boson','0','0','125.13 ± 0.11 GeV','Higgs field']].map(r=>[who(r[0]),...r.slice(1)]))],
['watch','Watch it happen',picker('bosons',BS)],
['self','Which bosons act on each other','<p>Gluons carry colour, so they interact with gluons. The W bosons are electrically charged, so they couple to the photon and Z. The photon has no charge and does not couple directly to another photon; two photons can still scatter through a loop of charged particles, which has been seen at the LHC.</p>'],
['mass','Where mass comes from','<p>It is not right to say that the Higgs boson gives everything its mass.</p><ul><li><b>W and Z:</b> get mass because the Higgs field breaks the electroweak symmetry.</li><li><b>Quarks and charged leptons:</b> get mass through Yukawa couplings to the same field.</li><li><b>Protons, neutrons and so most of ordinary matter:</b> mostly from the energy of quarks and gluons confined by the strong force.</li><li><b>Neutrinos:</b> the origin of their mass is not yet known.</li></ul>'],
['maths','The equations',eq('m_W=\\tfrac12 g v,\\qquad m_Z=\\frac{m_W}{\\cos\\theta_W},\\qquad m_f=\\frac{y_f v}{\\sqrt2}','Tree-level relations. v ≈ 246 GeV.')],
['more','Related',related([['forces','Forces','Compare the interactions'],['lab-feynman','Feynman diagrams','Which vertices are allowed'],['particle-higgs','The Higgs boson','Full profile']])]],
ready:el=>mount(el,'bosons',BS,sid)});

/* ---------- hadrons ---------- */
const HS=[['meson','Build a meson'],['baryon','Proton and neutron'],['confinement','Confinement']];
const QNAME=[['u','Up'],['d','Down'],['s','Strange'],['c','Charm'],['b','Bottom']];
const life=h=>h.life===0?'stable (no decay observed)':h.life==null?'a mixture of states':h.life>.1?h.life.toFixed(0)+' s':h.life.toExponential(1).replace(/e(.*)/,' × 10<sup>$1</sup> s');
const baryonsOf=qs=>{const key=[...qs].sort().join('');return HADRONS.filter(h=>h.kind=='baryon'&&[...h.q].sort().join('')==key)};
const DECAYS={2112:'proton + electron + antineutrino',3122:'proton + π⁻ or neutron + π⁰',3222:'proton + π⁰ or neutron + π⁺',3212:'Λ + photon',3112:'neutron + π⁻',3322:'Λ + π⁰',3312:'Λ + π⁻',3334:'Λ + K⁻ or Ξ + π',2224:'proton + π⁺',1114:'neutron + π⁻',211:'μ⁺ + muon neutrino (almost always)',111:'two photons (almost always)',321:'μ⁺ + neutrino, or pions',311:'as K-short or K-long, mainly to pions',221:'two photons or three pions'};
ROUTES.hadrons=(el,sid)=>page(el,'hadrons',{title:'Hadrons',lead:'Composite particles held together by the strong force. Baryons have three valence quarks; mesons have a quark and an antiquark.',aim:'compose a baryon or meson, find its charge and tell established particles from mere combinations.',
sections:[
['build','Composition explorer',`<div class="sheet"><div class="row" role="group" aria-label="Kind"><button data-kind="baryon" aria-pressed="true">Three quarks</button><button data-kind="meson" aria-pressed="false">Quark and antiquark</button></div><div class="row">${[0,1,2].map(i=>`<label class="sm" data-slot="${i}" for="hq${i}"><span>Quark ${i+1}</span> <select id="hq${i}">${QNAME.map(([v,n],j)=>`<option value="${v}"${j==(i==2?1:0)?' selected':''}>${n}</option>`).join('')}</select></label>`).join('')}</div><div id="hres" aria-live="polite"></div><p class="sm mut">The top quark is left out: it decays before it can form a hadron.</p></div>`],
['watch','Watch it happen',picker('hadrons',HS)],
['table','Representative hadrons',facts(['Particle','Quarks','Charge','Spin','Mass (MeV)','Mean life','Main decay'],HADRONS.map(h=>[`${h.name} (${h.sym})`,h.q.replace(/[A-Z]/g,c=>c.toLowerCase()+'̄'),thirds(h.charge*3),h.spin,h.mass,life(h),DECAYS[h.id]||(h.life===0?'none':'many channels')]))+`<p class="sm mut">Generated from the Particle Data Group table (${PDG_TABLE.replace('particle','')} edition). “uū dd̄” means a quantum mixture.</p>`],
['exotic','Beyond two and three','<p>Not every combination you can write down is a particle that exists, and not every hadron is a simple pair or triple. LHCb and other experiments have established states that need at least four or five valence quarks. Their inner structure is still being studied.</p>'],
['jets','Hadronisation','<p>A quark or gluon knocked out of a collision cannot travel alone. It turns into a narrow spray of hadrons, a jet. <a href="#quarks-jets">Watch a jet form</a>.</p>'],
['more','Related',related([['quarks','Quarks','The building blocks'],['lab-kinematics','Kinematics','Energies in particle decays'],['lab-reactions','Reaction checker','Which processes conserve what']])]],
ready:el=>{let kind='baryon';const res=$('#hres',el);
  const show=()=>{const v=[0,1,2].map(i=>$('#hq'+i,el).value),m=kind=='meson';$('[data-slot="2"]',el).hidden=m;$('[data-slot="1"] span',el).textContent=m?'Antiquark':'Quark 2';
    const q3=x=>'uc'.includes(x)?2:-1,Q=m?q3(v[0])-q3(v[1]):v.reduce((s,x)=>s+q3(x),0),found=m?mesonNames(v[0],v[1]):baryonsOf(v.join(''));
    res.innerHTML=`<p><b>${m?v[0]+' '+v[1]+'̄':v.join(' ')}</b>: electric charge ${thirds(Q)}, baryon number ${m?0:1}.</p>`+(found.length?`<ul>${found.map(h=>`<li>${h.name}${h.label&&h.label!=h.sym?', antiparticle':''} (${h.label||h.sym}): ${h.mass} MeV, spin ${h.spin}</li>`).join('')}</ul>`:'<p>No state with this content is in the table on this site. It may be known and simply not listed, or not yet observed.</p>')};
  $$('[data-kind]',el).forEach(b=>b.onclick=()=>{kind=b.dataset.kind;$$('[data-kind]',el).forEach(x=>x.setAttribute('aria-pressed',x==b));show()});[0,1,2].forEach(i=>$('#hq'+i,el).onchange=show);show();mount(el,'hadrons',HS,sid)}});

/* ---------- forces ---------- */
const FS=[['photon','Electromagnetic'],['colour','Strong'],['beta','Weak, W'],['neutral','Weak, Z']];
ROUTES.forces=(el,sid)=>page(el,'forces',{title:'Fundamental forces',lead:'Four interactions are known. The Standard Model describes three of them. They do not behave alike.',aim:'say what each interaction acts on, how far it reaches and what carries it.',
sections:[
['compare','Side by side',facts(['Interaction','Acts on','Carrier','Range','Rough strength'],[['Strong','colour charge: quarks and gluons','gluons','about 10⁻¹⁵ m between hadrons','1'],['Electromagnetic','electric charge','photon','unlimited','1/137'],['Weak','all quarks and leptons','W⁺, W⁻, Z','about 2 × 10⁻¹⁸ m','10⁻⁶'],['Gravity','everything with energy','none confirmed; a graviton is hypothetical','unlimited','10⁻³⁹']])+'<p class="sm mut">Strength depends on energy and distance, so the numbers are only orders of magnitude for two protons close together.</p>'],
['watch','Watch three of them',picker('forces',FS)],
['gravity','Why gravity is different','<p>General relativity describes gravity as the curvature of spacetime, and it passes every test so far. It is not part of the Standard Model. A quantum theory of gravity that has been confirmed by experiment does not exist, and no graviton has been observed, so no animation of one is shown here.</p>'],
['unify','Electroweak unification','<p>Above energies of about 100 GeV, electromagnetism and the weak force are two parts of one electroweak interaction. Whether the strong force joins them at far higher energy is an open question.</p>'],
['more','Related',related([['bosons','Bosons','The carriers'],['standard-model','Standard Model','The whole picture'],['lab-feynman','Feynman diagrams','Vertices of each interaction']])]],
ready:el=>mount(el,'forces',FS,sid)});

/* ---------- the Standard Model ---------- */
ROUTES['standard-model']=el=>page(el,'standard-model',{title:'The Standard Model',lead:'The theory of the known elementary particles and three of their interactions. Choose any square for its profile.',aim:'read the map, say what the theory gets right and name what it leaves open.',
sections:[
['map','The map',`<div class="smap" aria-label="Standard Model map">${P.map(p=>`<a class="${p[2]}" style="grid-column:${p[3]>3?p[3]-1:p[3]};grid-row:${p[4]-1}" href="#particle-${slug(p)}"><b>${p[0]}</b><small>${p[1].replace(/ (quark|boson)$/,'')}</small></a>`).join('')}</div><p class="sm mut">Columns one to three: the three generations of quarks (top two rows) and leptons (bottom two). Then the force carriers and the Higgs boson. Every quark and lepton also has an antiparticle; the Z, photon and Higgs are their own.</p>`],
['works','What it gets right','<ul><li>It predicted the W, Z, top quark, tau neutrino and Higgs boson before each was observed.</li><li>The electron’s magnetism agrees with calculation to better than one part in a billion.</li><li>Decay rates and collision rates agree with measurements over a huge range of energies.</li></ul>'],
['open','What it does not explain','<ul><li><b>Neutrino masses:</b> oscillations require them; the original model has none, and how to add them is unsettled.</li><li><b>Dark matter:</b> no Standard Model particle accounts for it.</li><li><b>Dark energy:</b> the accelerating expansion of the universe has no explanation in it.</li><li><b>Gravity:</b> not included.</li><li><b>Matter over antimatter:</b> the known asymmetry is far too small to explain why matter is left over.</li><li><b>Why this pattern:</b> the three generations and the particle masses are measured inputs.</li><li><b>Strong CP problem:</b> why the strong force seems to treat matter and antimatter alike so precisely.</li></ul>'],
['maths','The symmetry',eq('SU(3)_C\\times SU(2)_L\\times U(1)_Y','The gauge symmetry. The Higgs field breaks SU(2)×U(1) down to the U(1) of electromagnetism.')],
['more','Related',related([['quarks','Quarks','Six flavours'],['leptons','Leptons','Six particles'],['bosons','Bosons','Carriers and the Higgs'],['graph','Knowledge map','How the ideas connect']])]]});

/* ---------- subject front pages ---------- */
const hub=(id,title,lead,groups,extra)=>{ROUTES[id]=el=>{el.innerHTML=`${crumbs([[id,title]])}<h2>${title}</h2><p class="lead">${lead}</p>${groups.map(([t,l])=>`<h3>${t}</h3><ul class="list">${l.map(x=>link(...x)).join('')}</ul>`).join('')}<div id="extra"></div>`;extra&&extra($('#extra',el))}};
hub('quantum-mechanics','Quantum mechanics','From one wave to entangled pairs. Each topic leads to a lesson, an equation or an experiment.',[
['Foundations',[['lesson-duality','Wavefunctions and duality','Lesson'],['lesson-superposition','Superposition','Lesson'],['lesson-measurement','Measurement','Lesson'],['eq-born','Probability','The Born rule'],['lesson-uncertainty','Uncertainty principle','Lesson'],['lesson-spin','Spin','Lesson'],['lesson-entangle','Entanglement','Lesson']]],
['Waves in potentials',[['eq-schrodinger','Schrödinger equation','Equation'],['lab-solver','Infinite and finite wells','Numerical solver with exact comparisons'],['lab-oscillator','Harmonic oscillator','Experiment'],['lab-tunnel','Tunnelling','Experiment'],['lab-slit','Double slit','Experiment']]],
['Atoms and pairs',[['atoms','Atomic orbitals','3D probability clouds'],['lab-spin','Stern and Gerlach','Measure spin'],['lab-entangle','Bell test','Experiment']]]]);
const superdense=root=>{const M=['00','01','10','11'],enc={'00':'nothing','01':'X','10':'Z','11':'X then Z'};
  root.innerHTML=`<h3>Superdense coding</h3><div class="sheet"><p>Alice and Bob share the Bell pair (|00⟩ + |11⟩)/√2. By acting on her one qubit and sending it to Bob, Alice can pass two classical bits.</p><div class="row" role="group" aria-label="Message">${M.map((m,i)=>`<button data-m="${m}" aria-pressed="${!i}">Send ${m}</button>`).join('')}</div><p class="sm mono" id="sd-c" aria-live="polite"></p><p id="sd-r" aria-live="polite"></p><p class="sm mut">It does not send information faster than light: Alice’s qubit has to reach Bob, and the shared pair had to be handed out before.</p></div>`;
  const send=m=>{const code=[...(m[1]=='1'?[{g:'X',t:0}]:[]),...(m[0]=='1'?[{g:'Z',t:0}]:[])],s=run([{g:'H',t:0},{g:'CNOT',c:0,t:1},...code,{g:'CNOT',c:0,t:1},{g:'H',t:0}],2),p=probs(s),k=p.indexOf(Math.max(...p));
    $$('[data-m]',root).forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==m));$('#sd-c',root).textContent=`Alice applies ${enc[m]}. Bob applies CNOT, then H on the first qubit, then measures both.`;$('#sd-r',root).innerHTML=`Bob reads <b>${label(k,2)}</b> with probability ${(p[k]*100).toFixed(1)}%.`};
  $$('[data-m]',root).forEach(b=>b.onclick=()=>send(b.dataset.m));send('00')};
hub('quantum-computing','Quantum computing','Every probability on these pages is computed from the simulated state.',[
['Circuits',[['lab-gates','One qubit and the Bloch sphere','Gates and measurement'],['lab-two','Two qubits','CNOT, CZ and Bell states'],['lab-ghz','Three qubits','GHZ and Toffoli'],['lesson-hilbert','State vectors','Advanced lesson']]],
['Protocols and algorithms',[['lab-teleport','Teleportation','Step through it'],['lab-algorithms','Deutsch, Bernstein–Vazirani, Grover','Run them'],['lab-noise','Noise and error correction','What breaks a qubit']]]],superdense);
hub('particle-physics','Particle physics','Energy, momentum and the rules a process must obey. Allowed by kinematics is not the same as allowed by conservation laws, and neither is a computed rate.',[
['Laboratory',[['lab-kinematics','Relativistic kinematics','Energy, momentum, invariant mass, decays, lifetimes'],['lab-collider','Collider','Collision energy and thresholds'],['lab-reactions','Reaction checker','Conservation laws'],['lab-feynman','Feynman diagrams','Allowed interactions'],['lab-amplitude','Cross sections','One calculated amplitude']]],
['Ideas',[['eq-energy','Energy and momentum','E² = (pc)² + (mc²)²'],['eq-dirac','Dirac equation','Antimatter'],['lesson-qft','Quantum field theory','Advanced lesson']]]]);
hub('mathematics','Mathematics','The tools behind the physics, each tied to something you can run.',[
['Workspace',[['lab-math','Mathematics laboratory','Complex numbers, matrices, Fourier transforms'],['practice','Practice problems','New numbers every time']]],
['Lessons',[['lesson-hilbert','Vectors and Hilbert space','Linear algebra'],['lesson-operators','Operators','Hermitian and unitary'],['lesson-eigen','Eigenvalues','Measured values'],['lesson-commutators','Commutators','Why order matters'],['lesson-lagrangian','Lagrangians','Differential equations of motion']]]]);

/* ---------- reference room ---------- */
ROUTES.reference=el=>{el.innerHTML=`${crumbs([['reference','Reference']])}<h2>Reference</h2><p class="lead">Constants, tables and the sources behind the numbers.</p>
<h3>Constants</h3>${facts(['Constant','Value','Status'],[['Speed of light c','299 792 458 m/s','exact by definition'],['Planck constant h','6.626 070 15 × 10⁻³⁴ J s','exact'],['Elementary charge e','1.602 176 634 × 10⁻¹⁹ C','exact'],['Boltzmann constant k','1.380 649 × 10⁻²³ J/K','exact'],['Fine-structure constant α','1/137.035 999 177','CODATA 2022'],['Fermi constant G_F/(ħc)³','1.166 378 8 × 10⁻⁵ GeV⁻²','PDG'],['Electron mass','0.510 998 950 MeV','CODATA 2022'],['Proton mass','938.272 089 MeV','CODATA 2022']])}
<h3>Sources</h3><ul>${[['Particle Data Group','https://pdg.lbl.gov'],['CODATA constants, NIST','https://physics.nist.gov/cuu/Constants/'],['NuFIT 6.0 neutrino fit (arXiv:2410.05380)','https://arxiv.org/abs/2410.05380'],['String breaking in lattice QCD (arXiv:hep-lat/0505012)','https://arxiv.org/abs/hep-lat/0505012'],['CERN: the Standard Model','https://home.cern/science/physics/standard-model']].map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a></li>`).join('')}</ul>
<h3>More</h3><ul class="list">${[['library','Glossary, discoveries and further reading','History and references'],['atlas','Particle tables','All 17 elementary particles'],['hadrons','Hadron table','35 composite particles'],['graph','Knowledge map','How ideas connect'],['about','About and accuracy','What is simplified']].map(x=>link(...x)).join('')}</ul>`};
}
