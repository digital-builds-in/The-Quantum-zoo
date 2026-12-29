'use strict';
/* Particle-physics rules and numbers, with no page code, so they can be tested on their own.
   Masses: Particle Data Group (https://pdg.lbl.gov) and CODATA (https://physics.nist.gov/cuu/Constants/). */
/* ---------- conservation laws ---------- */
/* mass in MeV, charge, baryon number, lepton numbers e/μ/τ, strangeness, spin-half flag. Particle Data Group values, rounded. */
const HADRON=(key,sym,name,m,q,B,S,half,anti)=>({key,sym,name,m,q,B,L:[0,0,0],S,half,anti});
const BASE=[
{key:'e-',sym:'e⁻',name:'electron',m:.51099895,q:-1,B:0,L:[1,0,0],S:0,half:1,anti:['e+','e⁺','positron']},
{key:'mu-',sym:'μ⁻',name:'muon',m:105.6583755,q:-1,B:0,L:[0,1,0],S:0,half:1,anti:['mu+','μ⁺','antimuon']},
{key:'tau-',sym:'τ⁻',name:'tau',m:1776.93,q:-1,B:0,L:[0,0,1],S:0,half:1,anti:['tau+','τ⁺','antitau']},
{key:'ve',sym:'νe',name:'electron neutrino',m:0,q:0,B:0,L:[1,0,0],S:0,half:1,anti:['ave','ν̄e','electron antineutrino']},
{key:'vm',sym:'νμ',name:'muon neutrino',m:0,q:0,B:0,L:[0,1,0],S:0,half:1,anti:['avm','ν̄μ','muon antineutrino']},
{key:'vt',sym:'ντ',name:'tau neutrino',m:0,q:0,B:0,L:[0,0,1],S:0,half:1,anti:['avt','ν̄τ','tau antineutrino']},
HADRON('g','γ','photon',0,0,0,0,0),HADRON('Z','Z','Z boson',91187.9,0,0,0,0),HADRON('H','H','Higgs boson',125130,0,0,0,0),
HADRON('W+','W⁺','W plus boson',80362.5,1,0,0,0,['W-','W⁻','W minus boson']),
HADRON('p','p','proton',938.2720882,1,1,0,1,['ap','p̄','antiproton']),HADRON('n','n','neutron',939.5654205,0,1,0,1,['an','n̄','antineutron']),
HADRON('L0','Λ','lambda',1115.683,0,1,-1,1,['aL0','Λ̄','antilambda']),
HADRON('pi+','π⁺','pion plus',139.57039,1,0,0,0,['pi-','π⁻','pion minus']),HADRON('pi0','π⁰','neutral pion',134.9768,0,0,0,0),
HADRON('K+','K⁺','kaon plus',493.677,1,0,1,0,['K-','K⁻','kaon minus']),HADRON('K0','K⁰','neutral kaon',497.611,0,0,1,0,['aK0','K̄⁰','neutral antikaon'])];
const PART={};BASE.forEach(p=>{PART[p.key]=p;if(p.anti)PART[p.anti[0]]={key:p.anti[0],sym:p.anti[1],name:p.anti[2],m:p.m,q:-p.q,B:-p.B,L:p.L.map(x=>-x),S:-p.S,half:p.half}});
/* total widths in MeV */
const WIDTH={Z:2495.5,'W+':2140,'W-':2140,H:4.1};
const mev=m=>m>=1000?+(m/1000).toFixed(3)+' GeV':+m.toFixed(3)+' MeV';
/* returns one row per rule: [name, before, after, ok, note] */
function checkReaction(before,after,root){const A=before.map(k=>PART[k]),B=after.map(k=>PART[k]),sum=(l,f)=>l.reduce((s,p)=>s+f(p),0),rows=[],decay=A.length==1;
const num=(name,f)=>{const a=sum(A,f),b=sum(B,f);rows.push([name,a,b,Math.abs(a-b)<1e-9])};
num('Electric charge',p=>p.q);num('Baryon number',p=>p.B);num('Electron number',p=>p.L[0]);num('Muon number',p=>p.L[1]);num('Tau number',p=>p.L[2]);
const h=sum(A,p=>p.half),k=sum(B,p=>p.half);rows.push(['Fermion parity (odd or even number of spin-½ particles)',h%2?'odd':'even',k%2?'odd':'even',h%2==k%2]);
const mi=sum(A,p=>p.m),mf=sum(B,p=>p.m),E=decay?A[0].m:root*1000;
let ok,note;
if(decay&&B.length==1){const same=before[0]==after[0],kaons=!same&&[before[0],after[0]].sort().join()=='K0,aK0';ok=same||kaons;note=same?'Nothing happens.':kaons?'The two have equal masses, and neutral kaons do turn into their antiparticles and back (kaon mixing).':'One particle cannot turn into a different single particle and keep both energy and momentum.'}
else if(decay){ok=E>mf;note=ok?`${mev(E-mf)} is left over as motion.`:'The products are heavier than the parent.'}
else if(E<mi){ok=false;note='The collision energy is less than the mass of the two particles you start with.'}
else if(B.length==1){/* one particle made in a collision: it must be heavier than what went in, and the energy must sit on its mass
   within three widths (Z, W: PDG; H: Standard Model prediction of 4.1 MeV), or within rounding for long-lived ones. */
  const gap=Math.max(.5,3*(WIDTH[after[0]]||0)),absorb=before.includes(after[0]);ok=!absorb&&mf>mi&&Math.abs(E-mf)<=gap;
  note=ok?'The collision energy sits on the particle’s mass, within its width.':absorb||mf<=mi?'A free particle cannot simply absorb another: energy and momentum cannot both balance.':'A single product needs the collision energy to equal its mass, to within its width.'}
else{ok=E>=mf;note=ok?`${mev(E-mf)} above the sum of the product masses. Enough energy does not mean the process happens, or says how often.`:`The centre-of-mass energy must be at least the sum of the product masses, ${mev(mf)}.`}
rows.push(['Energy and momentum',mev(E),mev(mf),ok,note]);
const sa=sum(A,p=>p.S),sb=sum(B,p=>p.S),ds=Math.abs(sa-sb);
const passes=rows.every(r=>r[3]);const extra=[];
/* laws that the counting above cannot see, for the two cases this page knows about */
let known='';
if(decay&&before[0]=='Z'&&after.length==2&&after.every(x=>x=='g'))known='A spin-1 particle cannot decay into two photons (Landau–Yang theorem).';
if(decay&&before[0]=='pi0'&&after.length%2==1&&after.every(x=>x=='g'))known='The neutral pion cannot decay into an odd number of photons: charge-conjugation parity forbids it.';
const verdict=!passes?'forbidden':known?'excluded':'open';
if(passes&&ds==1)extra.push('Strangeness changes by one, so only the weak force can do this, and comparatively slowly.');
if(passes&&ds>1)extra.push('Strangeness changes by two or more. That needs two weak interactions at once and is extremely rare.');
if(known&&passes)extra.push(known);
if(verdict=='open'&&[...before,...after].some(x=>/^a?v[emt]$/.test(x)))extra.push('Neutrinos are involved, so this goes through the weak force.');
return{rows,passes,verdict,allowed:verdict=='open',extra}}
/* ---------- Feynman diagrams ---------- */
/* Lines carry a particle from one point to another. At each vertex every line is read as an incoming particle
   (an outgoing one counts as an incoming antiparticle), and the set must be a Standard Model vertex. */
const FIELD={};
const addField=(k,sym,style,bar)=>{FIELD[k]={k,sym,style,bar:bar||k}};
const pair=(k,sym,ak,asym,style)=>{addField(k,sym,style,ak);addField(ak,asym,style,k);FIELD[ak].isAnti=true};
[['e','e⁻','e~','e⁺'],['mu','μ⁻','mu~','μ⁺'],['tau','τ⁻','tau~','τ⁺'],['ve','νe','ve~','ν̄e'],['vm','νμ','vm~','ν̄μ'],['vt','ντ','vt~','ν̄τ'],['u','u','u~','ū'],['d','d','d~','d̄'],['c','c','c~','c̄'],['s','s','s~','s̄'],['t','t','t~','t̄'],['b','b','b~','b̄']].forEach(a=>pair(...a,'solid'));
addField('a','γ','wave');addField('Z','Z','wave');pair('W+','W⁺','W-','W⁻','wave');FIELD['W-'].isAnti=false;addField('g','g','coil');addField('H','H','dash');
const vkey=l=>[...l].sort().join(' ');
const VERTICES=new Set();
(()=>{const add=(...l)=>{VERTICES.add(vkey(l));VERTICES.add(vkey(l.map(k=>FIELD[k].bar)))};
const lept=['e','mu','tau'],nu=['ve','vm','vt'],up=['u','c','t'],down=['d','s','b'];
for(const f of[...lept,...up,...down]){add(f,f+'~','a');add(f,f+'~','H')}
for(const f of[...lept,...nu,...up,...down])add(f,f+'~','Z');
for(const q of[...up,...down])add(q,q+'~','g');
lept.forEach((l,i)=>add('W+',l,nu[i]+'~'));
for(const u of up)for(const d of down)add('W+',d,u+'~');
[['W+','W-','a'],['W+','W-','Z'],['g','g','g'],['g','g','g','g'],['W+','W-','H'],['Z','Z','H'],['H','H','H'],['H','H','H','H'],['W+','W-','a','a'],['W+','W-','Z','Z'],['W+','W-','Z','a'],['W+','W+','W-','W-'],['W+','W-','H','H'],['Z','Z','H','H']].forEach(v=>add(...v))})();
/* lines: [from, to, field]. Points are named i1.., o1.. (outside) and v1.. (vertices). */
function checkDiagram(lines){const pts={};for(const[a,b,f]of lines){(pts[a]??=[]).push(FIELD[f].bar);(pts[b]??=[]).push(f)}
const names=Object.keys(pts),vs=names.filter(n=>n[0]=='v'),ext=names.filter(n=>n[0]!='v'),rows=[];let ok=lines.length>0&&vs.length>0;
for(const v of vs.sort()){const list=pts[v],good=VERTICES.has(vkey(list));ok&&=good;rows.push([v,list.map(k=>FIELD[k].sym).join(', '),good,good?'A Standard Model vertex.':list.length<3?'A vertex needs three or four lines.':list.length>4?'No vertex joins more than four lines.':'The Standard Model has no vertex joining these.'])}
for(const e of ext)if(pts[e].length!=1){ok=false;rows.push([e,'',false,'An outside point has exactly one line.'])}
const seen=new Set(),walk=n=>{if(seen.has(n))return;seen.add(n);for(const[a,b]of lines){if(a==n)walk(b);if(b==n)walk(a)}};if(names.length)walk(names[0]);
const connected=seen.size==names.length;ok&&=connected;
return{ok,rows,connected,loops:connected?lines.length-names.length+1:0,external:ext.length}}

/* ---------- couplings and propagators ---------- */
/* Constants: PDG 2025 "Physical Constants" review; lifetimes and tau branching fraction: PDG 2025 lepton summary table;
   CKM magnitudes: PDG 2026 CKM review, eq. 12.27; W, Z and H masses agree with the PDG 2026 tables. */
const K={alpha:1/137.035999177,GF:1.1663785e-5,s2w:.23122,alphaS:.1180,hbar:6.582119569e-25,/* GeV s */hc2:389379.3721,/* GeV² nb */
me:.00051099895,mmu:.1056583755,mtau:1.77693,MW:80.3625,MZ:91.1879,MH:125.13,
tauMu:2.1969811e-6,tauTau:290.3e-15,BtauE:.1785,
ckm:{ud:.97431,us:.22517,ub:.003763,cd:.22503,cs:.97345,cb:.04189,td:.00863,ts:.04117,tb:.999115}};
K.e=Math.sqrt(4*Math.PI*K.alpha);K.gs=Math.sqrt(4*Math.PI*K.alphaS);K.g=Math.sqrt(8*K.MW**2*K.GF/Math.SQRT2);K.v=1/Math.sqrt(Math.SQRT2*K.GF);K.cw=K.MW/K.MZ;
const FMASS={e:K.me,mu:K.mmu,tau:K.mtau,u:.00216,d:.0047,s:.0929,c:1.273,b:4.186,t:172.6};
const CHARGE={e:-1,mu:-1,tau:-1,ve:0,vm:0,vt:0,u:2/3,c:2/3,t:2/3,d:-1/3,s:-1/3,b:-1/3};
const sig=x=>+x.toPrecision(3);
/* size of the coupling at a vertex, leaving out factors of i, signs and colour or Lorentz structure */
function vertexCoupling(list){const has=k=>list.filter(x=>x==k).length,base=list.map(k=>k.replace('~','')),f=base.find(k=>k in CHARGE),n=list.length;
  const W=has('W+')+has('W-'),Z=has('Z'),a=has('a'),g=has('g'),H=has('H');
  const out=(formula,value,note='')=>({formula,value:sig(value),note});
  if(f){if(a)return out('e |Q|',K.e*Math.abs(CHARGE[f]),'electromagnetic');
    if(g)return out('g_s',K.gs,'strong, times a colour matrix; value at the Z mass');
    if(Z){const up=['ve','vm','vt','u','c','t'].includes(f),T3=up?.5:-.5,gV=T3-2*CHARGE[f]*K.s2w;return out('g / 2cos θW',K.g/(2*K.cw),`neutral weak, with vector part ${sig(gV)} and axial part ${sig(T3)}. Two conventions are mixed on purpose: cos θW here is M_W/M_Z, while the vector part uses sin² θW = 0.23122 measured at the Z mass`)}
    if(H)return out('m_f / v',(FMASS[f]||0)/K.v,'b'==f||'c'==f?'Higgs: proportional to mass. This uses the quark mass at its own scale; at the Higgs mass it runs lower, so the true value is smaller':'Higgs: proportional to the fermion’s mass');
    if(W){const q=base.filter(k=>k in CHARGE);const up=q.find(k=>'uct'.includes(k)&&k.length==1),dn=q.find(k=>'dsb'.includes(k)&&k.length==1);
      if(up&&dn)return out('g |V| / 2√2',K.g/(2*Math.SQRT2)*K.ckm[up+dn],`charged weak, CKM |V${up}${dn}| = ${K.ckm[up+dn]}`);
      return out('g / 2√2',K.g/(2*Math.SQRT2),'charged weak, left-handed only')}}
  if(n==3){if(g==3)return out('g_s',K.gs,'gluon self-coupling');if(H==3)return out('3 m_H² / v (GeV)',3*K.MH**2/K.v,'Higgs self-coupling; predicted, not yet measured');
    if(W==2&&a)return out('e',K.e);if(W==2&&Z)return out('g cos θW',K.g*K.cw);if(W==2&&H)return out('g M_W (GeV)',K.g*K.MW);if(Z==2&&H)return out('g M_Z / cos θW (GeV)',K.g*K.MZ/K.cw)}
  if(n==4){if(g==4)return out('g_s²',K.gs**2);if(H==4)return out('3 m_H² / v²',3*K.MH**2/K.v**2,'predicted, not yet measured');
    if(W==4)return out('g²',K.g**2);if(W==2&&a==2)return out('e²',K.e**2);if(W==2&&Z==2)return out('g² cos² θW',(K.g*K.cw)**2);if(W==2&&Z&&a)return out('e g cos θW',K.e*K.g*K.cw);
    if(W==2&&H==2)return out('g² / 2',K.g**2/2);if(Z==2&&H==2)return out('g² / 2cos² θW',(K.g/K.cw)**2/2)}
  return null}
/* what an internal line contributes; q is the momentum carried by the line */
function propagator(k){const b=k.replace('~','');
  if(b=='a')return{name:'photon',tex:'\\dfrac{-i\\,g_{\\mu\\nu}}{q^2}',text:'Largest when q² is small, which is why the electric force reaches far (Feynman gauge).'};
  if(b=='g')return{name:'gluon',tex:'\\dfrac{-i\\,g_{\\mu\\nu}\\,\\delta^{ab}}{q^2}',text:'Like the photon’s, with a colour label (Feynman gauge).'};
  if(b=='Z'||b=='W+'||b=='W-')return{name:b=='Z'?'Z boson':'W boson',tex:'\\dfrac{-i\\left(g_{\\mu\\nu}-q_\\mu q_\\nu/M^2\\right)}{q^2-M^2}',text:'When q² is far below M² it is roughly constant and small, which makes the weak force weak and short-ranged (unitary gauge).'};
  if(b=='H')return{name:'Higgs',tex:'\\dfrac{i}{q^2-M_H^2}',text:'A spin-zero line.'};
  return{name:'fermion',tex:'\\dfrac{i(\\gamma^\\mu q_\\mu+m)}{q^2-m^2}',text:'A spin-½ line; the arrow gives the direction of particle flow.'}}

/* ---------- two tree-level results ---------- */
/* e⁻e⁺ → μ⁻μ⁺ through one photon, electron mass neglected */
function sigmaMuMu(rs){const s=rs*rs,x=4*K.mmu**2/s;if(x>=1)return{sigma:0,beta:0};const beta=Math.sqrt(1-x);return{sigma:4*Math.PI*K.alpha**2/(3*s)*beta*(3-beta*beta)/2*K.hc2,beta}}
/* dσ/dΩ in nb per steradian */
function dsigmaMuMu(rs,cos){const{beta}=sigmaMuMu(rs);return K.alpha**2/(4*rs*rs)*beta*(1+cos*cos+(1-beta*beta)*(1-cos*cos))*K.hc2}
/* ℓ → ℓ' ν ν̄ in the four-fermion (Fermi) theory */
const phase=x=>x?1-8*x+8*x**3-x**4-12*x*x*Math.log(x):1;
const fermiWidth=(M,m)=>K.GF**2*M**5/(192*Math.PI**3)*phase((m/M)**2);
const muonLifetime=(qed=false)=>K.hbar/(fermiWidth(K.mmu,K.me)*(qed?1+K.alpha/(2*Math.PI)*(25/4-Math.PI**2):1));
/* if the weak force treats the tau like the muon, its lifetime follows from the muon's */
const tauFromMuon=()=>K.tauMu*(K.mmu/K.mtau)**5*phase((K.me/K.mmu)**2)/phase((K.me/K.mtau)**2)*K.BtauE;
/* ---------- relativistic kinematics (c = 1: energy, momentum and mass in the same unit) ---------- */
const energyOf=(p,m)=>Math.hypot(p,m);
const invariantMass=list=>{const[E,x,y]=list.reduce((s,v)=>[s[0]+v[0],s[1]+v[1],s[2]+v[2]],[0,0,0]);return Math.sqrt(Math.max(0,E*E-x*x-y*y))};
/* M → m1 + m2 in the parent's rest frame; null when it cannot happen */
function twoBody(M,m1,m2){if(!(M>0)||M<m1+m2)return null;const p=Math.sqrt(Math.max(0,(M*M-(m1+m2)**2)*(M*M-(m1-m2)**2)))/(2*M);return{p,E1:(M*M+m1*m1-m2*m2)/(2*M),E2:(M*M+m2*m2-m1*m1)/(2*M)}}
/* the same decay with the parent moving along x with momentum P; theta is the daughter 1 angle in the rest frame. Vectors are [E, px, py]. */
function decayInFlight(M,m1,m2,P,theta){const r=twoBody(M,m1,m2);if(!r)return null;const E=energyOf(P,M),g=E/M,b=P/E,boost=([e,x,y])=>[g*(e+b*x),g*(x+b*e),y],c=r.p*Math.cos(theta),s=r.p*Math.sin(theta);
  return{parent:[E,P,0],one:boost([r.E1,c,s]),two:boost([r.E2,-c,-s]),gamma:g,beta:b,...r}}
/* for a parent with no preferred direction, the daughter's lab energy is spread evenly between these two values */
const labRange=(M,m1,m2,P)=>{const r=twoBody(M,m1,m2),E=energyOf(P,M),g=E/M,b=P/E;return[g*(r.E1-b*r.p),g*(r.E1+b*r.p)]};
/* mean distance flown before decaying: (p/M) c τ, with cτ in metres */
const decayLength=(P,M,ctau)=>P/M*ctau;
/* least kinetic energy of a beam particle a on a target b at rest to make particles of total rest mass sum(finals) */
const thresholdBeam=(ma,mb,finals)=>{const S=finals.reduce((s,m)=>s+m,0);return Math.max(0,(S*S-(ma+mb)**2)/(2*mb))};
const rootS=(ma,mb,T)=>Math.sqrt(ma*ma+mb*mb+2*mb*(T+ma));

/* ---------- cross sections ---------- */
/* total rate obtained by adding up the angular distribution (Simpson's rule in cos θ), as a check on the formula */
function sigmaFromAngles(rs,n=200){let s=0;for(let i=0;i<=n;i++){const c=-1+2*i/n;s+=(i==0||i==n?1:i%2?4:2)*dsigmaMuMu(rs,c)}return 2*Math.PI*s*(2/n)/3}
/* expected events for a cross section in nb and an integrated luminosity in inverse picobarns, with Poisson scatter */
const events=(nb,invpb)=>{const n=nb*1000*invpb;return{n,sigma:Math.sqrt(n)}};
/* naive ratio σ(hadrons)/σ(μμ) = 3 Σ Q²: three colours, only quarks light enough to be made, no resonances */
function naiveR(rs){const open=[['u',2/3,0],['d',1/3,0],['s',1/3,0],['c',2/3,3.73],['b',1/3,10.56]].filter(q=>rs>q[2]);
  return{quarks:open.map(q=>q[0]),R:3*open.reduce((s,q)=>s+q[1]**2,0),qcd:1+K.alphaS/Math.PI}}

if(typeof module!='undefined')module.exports={energyOf,invariantMass,twoBody,decayInFlight,labRange,decayLength,thresholdBeam,rootS,sigmaFromAngles,events,naiveR,PART,BASE,checkReaction,FIELD,VERTICES,vkey,checkDiagram,K,vertexCoupling,propagator,sigmaMuMu,dsigmaMuMu,muonLifetime,tauFromMuon,fermiWidth,phase};
