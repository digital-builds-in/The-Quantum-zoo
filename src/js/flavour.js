'use strict';
/* Physics behind the particle pages. No page code here, so the tests can run it directly. Sources are listed in SOURCES.md. */

/* NuFIT 6.0 (2024), normal ordering, with Super-Kamiokande atmospheric data. dm in eV² */
const NUFIT={s12:.308,s23:.470,s13:.02215,delta:212,dm21:7.49e-5,dm31:2.513e-3};
/* complex numbers as [re, im] */
function pmns(p=NUFIT){const s12=Math.sqrt(p.s12),c12=Math.sqrt(1-p.s12),s23=Math.sqrt(p.s23),c23=Math.sqrt(1-p.s23),s13=Math.sqrt(p.s13),c13=Math.sqrt(1-p.s13),d=p.delta*Math.PI/180,cd=Math.cos(d),sd=Math.sin(d);
  const r=x=>[x,0],e=(a,k)=>[a*cd,k*a*sd]; /* a·e^{ikδ} */
  const add=(x,y)=>[x[0]+y[0],x[1]+y[1]];
  return[[r(c12*c13),r(s12*c13),e(s13,-1)],
    [add(r(-s12*c23),e(-c12*s23*s13,1)),add(r(c12*c23),e(-s12*s23*s13,1)),r(s23*c13)],
    [add(r(s12*s23),e(-c12*c23*s13,1)),add(r(-c12*s23),e(-s12*c23*s13,1)),r(c23*c13)]]}
/* Vacuum probability that a neutrino made as flavour a is detected as flavour b (0 e, 1 mu, 2 tau) after L km at E GeV.
   Amplitude: sum over mass states i of U*_ai U_bi exp(-i m_i² L / 2E); m² L / 2E = 2.534 m²[eV²] L[km] / E[GeV]. */
function oscillate(a,b,L,E,anti=false,p=NUFIT){const U=pmns(p),m2=[0,p.dm21,p.dm31];let re=0,im=0;
  for(let i=0;i<3;i++){const x=U[a][i],y=U[b][i],s=anti?-1:1;
    /* conj(U_ai) U_bi; for antineutrinos U is replaced by its conjugate */
    const cr=x[0]*y[0]+x[1]*y[1],ci=s*(x[0]*y[1]-x[1]*y[0]),ph=-2*1.26693268*m2[i]*L/E;
    re+=cr*Math.cos(ph)-ci*Math.sin(ph);im+=cr*Math.sin(ph)+ci*Math.cos(ph)}
  return re*re+im*im}

/* Static quark and antiquark: the Cornell form V(r) = -κħc/r + σr. Typical values, not a fit. r in fm, V in MeV */
const HBARC=197.3269804,KAPPA=.4,SIGMA=910,R_BREAK=1.25;
const cornell=r=>-KAPPA*HBARC/r+SIGMA*r;
/* beyond the breaking distance the lowest state is two separate mesons, so the energy stops rising */
const stringEnergy=r=>cornell(Math.min(r,R_BREAK));
const tonnesForce=SIGMA*1e6*1.602176634e-19/1e-15/9806.65;

/* bookkeeping for animations: charge in thirds of e, baryon number in thirds, lepton numbers per family */
const QN={u:{Q:2,B:1},d:{Q:-1,B:1},s:{Q:-1,B:1},c:{Q:2,B:1},b:{Q:-1,B:1},t:{Q:2,B:1},
  'e⁻':{Q:-3,Le:1},'e⁺':{Q:3,Le:-1},'νe':{Le:1},'ν̄e':{Le:-1},'μ⁻':{Q:-3,Lm:1},'μ⁺':{Q:3,Lm:-1},'νμ':{Lm:1},'ν̄μ':{Lm:-1},'τ⁻':{Q:-3,Lt:1},'ντ':{Lt:1},'ν̄τ':{Lt:-1},
  'W⁻':{Q:-3},'W⁺':{Q:3},'Z':{},'γ':{},'p':{Q:3,B:3},'n':{B:3},'π⁻':{Q:-3},'π⁺':{Q:3},'π⁰':{}};
for(const q of'udscbt')QN[q+'\u0304']={Q:-QN[q].Q,B:-QN[q].B};
function totals(list){const t={Q:0,B:0,Le:0,Lm:0,Lt:0};for(const s of list){/* ū may be typed as one character or as u plus a bar */const n=QN[s]||QN[s.normalize('NFD')];if(!n)throw Error('unknown particle '+s);for(const k in t)t[k]+=n[k]||0}return t}

/* measured tau branching fractions, PDG 2025, percent. left = what the virtual W turns into */
const TAU_MODES=[
  {id:'e',name:'Electron and two neutrinos',br:17.85,out:['ντ','e⁻','ν̄e'],w:['e⁻','ν̄e']},
  {id:'mu',name:'Muon and two neutrinos',br:17.37,out:['ντ','μ⁻','ν̄μ'],w:['μ⁻','ν̄μ']},
  {id:'pi',name:'One pion',br:10.82,out:['ντ','π⁻'],w:['d','ū']},
  {id:'pi2',name:'Two pions',br:25.49,out:['ντ','π⁻','π⁰'],w:['d','ū']},
  {id:'pi3',name:'Three charged pions',br:9.02,out:['ντ','π⁻','π⁺','π⁻'],w:['d','ū']},
  {id:'pi2n',name:'One charged and two neutral pions',br:9.26,out:['ντ','π⁻','π⁰','π⁰'],w:['d','ū']}];

/* Higgs coupling to a fermion: y = √2 m / v, with v = 246.22 GeV */
const HIGGS_V=246.22,yukawa=massGeV=>Math.SQRT2*massGeV/HIGGS_V;

if(typeof module!='undefined')module.exports={NUFIT,pmns,oscillate,cornell,stringEnergy,R_BREAK,SIGMA,tonnesForce,QN,totals,TAU_MODES,yukawa};
