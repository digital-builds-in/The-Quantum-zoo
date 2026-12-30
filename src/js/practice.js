'use strict';
/* Numerical practice whose difficulty follows the learner. Most wrong choices are the answer a particular
   mistake produces, so choosing it says which idea to revisit. No page code here. */
const MISTAKES={
'square':['Probability is the amplitude’s size squared','An amplitude is not a probability. Square its size.'],
'half-angle':['Spin uses half the angle','For spin ½ the probability of up is cos²(θ/2), not cos²θ.'],
'add-first':['Add amplitudes first, then square','When the paths cannot be told apart, amplitudes add and then you square. Adding probabilities loses interference.'],
'linear-n':['Well energies grow as n²','In an infinite well the energy goes as n², not as n.'],
'inverse-square':['Well energies go as 1/L²','Widening an infinite well lowers its energies as one over the width squared, not one over the width.'],
'zero-point':['The oscillator has a zero-point energy','Oscillator levels are (n + ½)ħω. The half never goes away.'],
'inverse':['Momentum and wavelength are inversely related','λ = h/p: more momentum means a shorter wavelength.'],
'sqrt':['Kinetic energy goes as momentum squared','Without relativity p = √(2mE), so the wavelength falls as 1/√E, not 1/E.'],
'independent':['Independent errors multiply','The chance of two particular errors together is the product of their chances. Correction fails when two or three qubits flip.'],
'rest-energy':['Mass and momentum add in squares','E² = p² + m² (with c = 1). Energy is not the plain sum p + m.'],
'equal-split':['Momentum is shared, energy is not','In a two-body decay the two momenta are equal and opposite, but unequal masses get unequal energies.'],
'sum-mass':['A fixed target wastes energy on motion','On a fixed target part of the beam energy must stay as motion of the products, so the threshold exceeds the extra rest mass.'],
'sum-state':['Tensor products multiply amplitudes','The amplitude of |ab⟩ is the product of the two amplitudes, not their sum.'],
'sign':['Order matters in a commutator','[A, B] = AB − BA. Swapping the order changes the sign.'],
'commute':['These operators do not commute','AB and BA differ for different Pauli matrices, so their difference is not zero.']};
const rnd=(r,list)=>list[Math.floor(r()*list.length)];
const fmt=x=>(+x.toPrecision(3)).toString();
/* each generator: level 1–3 and a random source in [0, 1) give {q, right, wrong:[[text, mistake]], steps} */
const TOPICS={
probability:{name:'Amplitudes and probability',lab:'slit',ref:'born',make(l,r){
  if(l==1){const a=rnd(r,[.6,.8,.3,.7]);return{q:`A state has amplitude ${a} for “up”. What is the probability of measuring up?`,right:fmt(a*a),wrong:[[fmt(a),'square'],[fmt(1-a*a),null],[fmt(2*a),'square']],steps:[`P = |amplitude|² = ${a}² = ${fmt(a*a)}.`]}}
  if(l==2){const t=rnd(r,[60,70,100]),p=Math.cos(t*Math.PI/360)**2;return{q:`An electron’s spin points at ${t}° from the z axis. What is the probability of measuring “up” along z?`,right:fmt(p),wrong:[[fmt(Math.cos(t*Math.PI/180)**2),'half-angle'],[fmt(Math.cos(t*Math.PI/360)),'square'],[fmt(t/180),null]],steps:[`P = cos²(θ/2) = cos²(${t/2}°) = ${fmt(p)}.`]}}
  const a=rnd(r,[.3,.4,.45]);return{q:`Two indistinguishable paths each carry amplitude ${a}, exactly in step. What is the relative probability at the detector?`,right:fmt(4*a*a),wrong:[[fmt(2*a*a),'add-first'],[fmt(2*a),'square'],[fmt(a*a),null]],steps:[`Add first: ${a} + ${a} = ${fmt(2*a)}.`,`Then square: ${fmt(2*a)}² = ${fmt(4*a*a)}.`]}}},
levels:{name:'Energy levels',lab:'solver',ref:'schrodinger',make(l,r){
  if(l==1){const n=rnd(r,[2,3,4]);return{q:`In an infinite well the ground state has energy E₁. What is the energy of level n = ${n}?`,right:`${n*n} E₁`,wrong:[[`${n} E₁`,'linear-n'],[`${2*n-1} E₁`,null],[`E₁ / ${n*n}`,null]],steps:[`E_n = n²E₁ = ${n*n} E₁.`]}}
  if(l==2){const n=rnd(r,[0,2,3]),w=rnd(r,[2,4]);return{q:`A harmonic oscillator has ħω = ${w} units. What is the energy of level n = ${n}?`,right:`${fmt((n+.5)*w)}`,wrong:[[`${n*w}`,'zero-point'],[`${(n+1)*w}`,null],[`${fmt((n+.5)*w/2)}`,null]],steps:[`E = (n + ½)ħω = ${n+.5} × ${w} = ${fmt((n+.5)*w)}.`]}}
  const k=rnd(r,[2,3]);return{q:`A well is made ${k} times wider. The ground-state energy becomes:`,right:`1/${k*k} as large`,wrong:[[`1/${k} as large`,'inverse-square'],[`${k*k} times larger`,'inverse'],[`${k} times larger`,null]],steps:[`E₁ = π²ħ²/(2mL²), so it scales as 1/L² = 1/${k*k}.`]}}},
waves:{name:'Matter waves',lab:'slit',ref:'debroglie',make(l,r){
  if(l==1){const k=rnd(r,[2,3,4]);return{q:`A particle’s momentum becomes ${k} times larger. Its de Broglie wavelength becomes:`,right:`1/${k} as long`,wrong:[[`${k} times longer`,'inverse'],[`1/${k*k} as long`,null],['unchanged',null]],steps:[`λ = h/p, so ${k} × p gives λ/${k}.`]}}
  if(l==2){const k=rnd(r,[4,9]),s=Math.sqrt(k);return{q:`A slow electron’s kinetic energy becomes ${k} times larger. Its wavelength becomes:`,right:`1/${s} as long`,wrong:[[`1/${k} as long`,'sqrt'],[`${s} times longer`,'inverse'],[`${k} times longer`,'inverse']],steps:[`p = √(2mE) grows ${s} times, so λ = h/p shrinks to 1/${s}.`]}}
  const V=rnd(r,[100,400]),nm=1.2264/Math.sqrt(V);return{q:`An electron is accelerated through ${V} V. Using λ ≈ 1.226 nm / √V, what is its wavelength?`,right:`${fmt(nm)} nm`,wrong:[[`${fmt(1.2264/V)} nm`,'sqrt'],[`${fmt(1.2264*Math.sqrt(V))} nm`,'inverse'],[`${fmt(nm*2)} nm`,null]],steps:[`√${V} = ${Math.sqrt(V)}.`,`λ = 1.2264 / ${Math.sqrt(V)} = ${fmt(nm)} nm.`]}}},
qubits:{name:'Several qubits',lab:'ghz',ref:'',make(l,r){
  if(l==1){const a=rnd(r,[.6,.8]),b=rnd(r,[.6,.8]);return{q:`Qubit A has amplitude ${a} for |0⟩ and qubit B has ${b} for |0⟩, with no entanglement. What is the amplitude of |00⟩?`,right:fmt(a*b),wrong:[[fmt(a+b),'sum-state'],[fmt((a*b)**2),null],[fmt((a+b)/2),'sum-state']],steps:[`Amplitudes multiply: ${a} × ${b} = ${fmt(a*b)}.`]}}
  if(l==2){const p=rnd(r,[.1,.2]);return{q:`Each of two qubits flips independently with probability ${p}. What is the chance that both flip?`,right:fmt(p*p),wrong:[[fmt(2*p),'independent'],[fmt(p),'independent'],[fmt(2*p*(1-p)),null]],steps:[`${p} × ${p} = ${fmt(p*p)}.`]}}
  const p=rnd(r,[.1,.2]),f=3*p*p-2*p*p*p;return{q:`Three qubits each flip with probability ${p}, and a majority vote corrects them. What is the chance the vote is wrong?`,right:fmt(f),wrong:[[fmt(p*p*p),null],[fmt(3*p),'independent'],[fmt(p),null]],steps:[`Wrong means two or three flip: 3p²(1−p) + p³.`,`= 3p² − 2p³ = ${fmt(f)}.`]}}},
relativity:{name:'Relativistic collisions',lab:'kinematics',ref:'',make(l,r){
  if(l==1){const[p,m,E]=rnd(r,[[3,4,5],[5,12,13],[8,6,10]]);return{q:`A particle of mass ${m} GeV has momentum ${p} GeV (c = 1). What is its total energy?`,right:`${E} GeV`,wrong:[[`${p+m} GeV`,'rest-energy'],[`${p*p+m*m} GeV`,'rest-energy'],[`${fmt(p*p/(2*m))} GeV`,null]],steps:[`E = √(p² + m²) = √(${p*p} + ${m*m}) = ${E} GeV.`]}}
  if(l==2){const M=rnd(r,[10,20]),m=M*3/5,E1=(M*M+m*m)/(2*M);return{q:`A ${M} GeV particle at rest decays into a ${m} GeV particle and a massless one. What energy does the massive one get?`,right:`${fmt(E1)} GeV`,wrong:[[`${fmt(M/2)} GeV`,'equal-split'],[`${m} GeV`,null],[`${M-m} GeV`,null]],steps:[`E₁ = (M² + m₁² − m₂²)/(2M) = (${M*M} + ${m*m})/${2*M} = ${fmt(E1)} GeV.`]}}
  const m=938.3,x=rnd(r,[135,1876.6]),T=((2*m+x)**2-(2*m)**2)/(2*m);return{q:`A proton beam hits protons at rest. To make two protons plus ${x} MeV of new rest mass, the least beam kinetic energy (proton mass ${m} MeV) is, to three figures:`,right:`${fmt(T)} MeV`,wrong:[[`${fmt(x)} MeV`,'sum-mass'],[`${fmt(4*x)} MeV`,null],[`${fmt(x/2)} MeV`,'sum-mass']],steps:[`T = ((Σm_final)² − (2m)²) / (2m).`,`= ((${fmt(2*m+x)})² − (${fmt(2*m)})²) / ${fmt(2*m)} = ${fmt(T)} MeV.`]}}},
operators:{name:'Operators and commutators',lab:'math',ref:'commutator',make(l,r){
  const[a,b,c]=rnd(r,[['x','y','z'],['y','z','x'],['z','x','y']]);
  if(l==1)return{q:`For Pauli matrices, what is σ_${a} σ_${b}?`,right:`i σ_${c}`,wrong:[[`−i σ_${c}`,'sign'],['0',null],[`σ_${c}`,null]],steps:[`σ_${a}σ_${b} = i σ_${c} (cyclic order).`]};
  if(l==2)return{q:`What is the commutator [σ_${a}, σ_${b}]?`,right:`2i σ_${c}`,wrong:[[`−2i σ_${c}`,'sign'],['0','commute'],[`i σ_${c}`,null]],steps:[`σ_${a}σ_${b} = i σ_${c} and σ_${b}σ_${a} = −i σ_${c}.`,`Difference: 2i σ_${c}.`]};
  return{q:`What is the commutator [σ_${b}, σ_${a}]?`,right:`−2i σ_${c}`,wrong:[[`2i σ_${c}`,'sign'],['0','commute'],[`−i σ_${c}`,null]],steps:[`[B, A] = −[A, B] = −2i σ_${c}.`]}}}};
/* up a level after two right answers in a row, down after a miss */
function adapt(s={level:1,streak:0,n:0,ok:0},right){const t={...s,n:s.n+1,ok:s.ok+(right?1:0),streak:right?s.streak+1:0};
  if(right&&t.streak>=2&&t.level<3){t.level++;t.streak=0}else if(!right&&t.level>1)t.level--;
  if(right&&s.level==3)t.top=(s.top||0)+1;else if(!right)t.top=0;return t}
/* 0–1: levels passed, plus up to three correct answers in a row at the top level */
const conceptMastery=s=>!s?0:Math.min(1,(s.level-1)/3+Math.min(3,s.top||0)/9);
function problem(topic,level,r=Math.random){const p=TOPICS[topic].make(level,r),seen=new Set([p.right]),wrong=p.wrong.filter(w=>!seen.has(w[0])&&seen.add(w[0]));return{...p,wrong,choices:[[p.right,true,null],...wrong.map(w=>[w[0],false,w[1]])]}}
if(typeof module!='undefined')module.exports={MISTAKES,TOPICS,adapt,conceptMastery,problem};
