'use strict';
/* State-vector arithmetic for one to three qubits. No page code here, so it can be tested on its own
   (tests/unit.test.js) and against a separate NumPy reference (tests/reference.py).
   Numbers are [real, imaginary]. Qubit 0 is the left-hand bit: |q0 q1⟩. */
const C=(re,im=0)=>[re,im],cadd=(a,b)=>[a[0]+b[0],a[1]+b[1]],cmul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],abs2=a=>a[0]*a[0]+a[1]*a[1],conj=a=>[a[0],-a[1]];
const R2=Math.SQRT1_2;
const GATES={X:[[C(0),C(1)],[C(1),C(0)]],Y:[[C(0),C(0,-1)],[C(0,1),C(0)]],Z:[[C(1),C(0)],[C(0),C(-1)]],H:[[C(R2),C(R2)],[C(R2),C(-R2)]],S:[[C(1),C(0)],[C(0),C(0,1)]],T:[[C(1),C(0)],[C(0),C(R2,R2)]]};
const rotation=(axis,t)=>{const c=Math.cos(t/2),s=Math.sin(t/2);return axis=='x'?[[C(c),C(0,-s)],[C(0,-s),C(c)]]:axis=='y'?[[C(c),C(-s)],[C(s),C(c)]]:[[C(c,-s),C(0)],[C(0),C(c,s)]]};
const applyGate=(m,q)=>[cadd(cmul(m[0][0],q[0]),cmul(m[0][1],q[1])),cadd(cmul(m[1][0],q[0]),cmul(m[1][1],q[1]))];
/* Bloch vector: x = 2 Re(a*b), y = 2 Im(a*b), z = |a|² − |b|² */
const bloch=([a,b])=>[2*(a[0]*b[0]+a[1]*b[1]),2*(a[0]*b[1]-a[1]*b[0]),abs2(a)-abs2(b)];
const ket=()=>[C(1),C(0)];

/* ---------- registers ---------- */
const zeros=n=>Array.from({length:1<<n},(_,i)=>C(i?0:1));
const bitOf=(i,q,n)=>(i>>(n-1-q))&1;
const label=(i,n)=>i.toString(2).padStart(n,'0');
/* a one-qubit gate on qubit t, applied only where every qubit in `controls` is 1 */
function applyOn(state,m,t,controls=[]){const n=Math.log2(state.length),mask=1<<(n-1-t),out=state.map(a=>a.slice());
  for(let i=0;i<state.length;i++){if(i&mask||!controls.every(c=>bitOf(i,c,n)))continue;const j=i|mask,[a,b]=applyGate(m,[state[i],state[j]]);out[i]=a;out[j]=b}
  return out}
const cnot=(s,c,t)=>applyOn(s,GATES.X,t,[c]);
const cz=(s,c,t)=>applyOn(s,GATES.Z,t,[c]);
/* an operation is {g:'H',t:0}, {g:'CNOT',c:0,t:1}, {g:'CZ',c:0,t:1}, {g:'CCNOT',c:0,c2:1,t:2} (Toffoli) or {g:'R',axis,angle,t};
   any one-qubit gate may also carry controls:[...], and then acts only where all of them are 1 */
const gateOf=o=>o.g=='R'?rotation(o.axis,o.angle):GATES[o.g=='CNOT'||o.g=='CCNOT'?'X':o.g=='CZ'?'Z':o.g];
const controlsOf=o=>o.g=='CCNOT'?[o.c,o.c2]:o.g=='CNOT'||o.g=='CZ'?[o.c]:o.controls||[];
const applyOp=(state,o)=>applyOn(state,gateOf(o),o.t,controlsOf(o));
const run=(ops,n)=>ops.reduce(applyOp,zeros(n));
/* the full matrix of one operation, column by column */
function matrixOf(o,n){const d=1<<n,cols=Array.from({length:d},(_,j)=>applyOp(Array.from({length:d},(_,i)=>C(i==j?1:0)),o));
  return Array.from({length:d},(_,i)=>cols.map(c=>c[i]))}
const probs=s=>s.map(abs2);
const norm=s=>probs(s).reduce((a,b)=>a+b,0);
/* measure qubit q: returns the bit and the collapsed, renormalised state */
function measure(state,q,rand=Math.random){const n=Math.log2(state.length),p1=state.reduce((s,a,i)=>s+(bitOf(i,q,n)?abs2(a):0),0),bit=rand()<p1?1:0,p=bit?p1:1-p1,k=1/Math.sqrt(p);
  return{bit,p,state:state.map((a,i)=>bitOf(i,q,n)==bit?[a[0]*k,a[1]*k]:C(0))}}
/* draw a basis state from the probabilities */
function sample(state,rand=Math.random){let u=rand()*norm(state);for(let i=0;i<state.length;i++){u-=abs2(state[i]);if(u<0)return i}return state.length-1}
/* 2×2 density matrix of one qubit, with the others traced out */
function reduced(state,q){const n=Math.log2(state.length),mask=1<<(n-1-q),r=[[C(0),C(0)],[C(0),C(0)]];
  for(let i=0;i<state.length;i++){if(i&mask)continue;const v=[state[i],state[i|mask]];for(let a=0;a<2;a++)for(let b=0;b<2;b++)r[a][b]=cadd(r[a][b],cmul(v[a],conj(v[b])))}
  return r}
const blochOf=r=>[2*r[1][0][0],2*r[1][0][1],r[0][0][0]-r[1][1][0]];
/* von Neumann entropy in bits of a qubit whose Bloch vector has length |r|: eigenvalues (1 ± |r|)/2 */
function entropyOf(r){const len=Math.min(1,Math.hypot(...blochOf(r)));return[(1+len)/2,(1-len)/2].reduce((s,p)=>p>1e-12?s-p*Math.log2(p):s,0)}
/* concurrence of a pure two-qubit state a|00⟩+b|01⟩+c|10⟩+d|11⟩ is 2|ad − bc| */
function concurrence(s){const[a,b,c,d]=s,x=cmul(a,d),y=cmul(b,c);return Math.min(1,2*Math.hypot(x[0]-y[0],x[1]-y[1]))}
/* largest CHSH value that any choice of measurement directions can reach for a pure pair */
const maxCHSH=s=>2*Math.sqrt(1+concurrence(s)**2);
/* ⟨σ(a) ⊗ σ(b)⟩ for directions at angles a, b from z in the x–z plane */
function correlation(state,a,b){const sig=t=>[[C(Math.cos(t)),C(Math.sin(t))],[C(Math.sin(t)),C(-Math.cos(t))]],phi=applyOn(applyOn(state,sig(a),0),sig(b),1);
  return state.reduce((s,v,i)=>s+cmul(conj(v),phi[i])[0],0)}
/* |⟨a|b⟩|² */
const fidelity=(a,b)=>abs2(a.reduce((s,v,i)=>cadd(s,cmul(conj(v),b[i])),C(0)));

/* ---------- circuits used by the lab ---------- */
const BELL={'Φ+':[{g:'H',t:0},{g:'CNOT',c:0,t:1}],'Φ−':[{g:'X',t:0},{g:'H',t:0},{g:'CNOT',c:0,t:1}],'Ψ+':[{g:'X',t:1},{g:'H',t:0},{g:'CNOT',c:0,t:1}],'Ψ−':[{g:'X',t:1},{g:'X',t:0},{g:'H',t:0},{g:'CNOT',c:0,t:1}]};
/* teleportation: qubit 0 holds the message, 1 is Alice's half of the pair, 2 is Bob's */
const prepare=(theta,phi)=>[{g:'R',axis:'y',angle:theta,t:0},{g:'R',axis:'z',angle:phi,t:0}];
const TELEPORT=[{g:'H',t:1},{g:'CNOT',c:1,t:2},{g:'CNOT',c:0,t:1},{g:'H',t:0}];
const correction=(m0,m1)=>[...(m1?[{g:'X',t:2}]:[]),...(m0?[{g:'Z',t:2}]:[])];
/* keep the part of a state in which the listed qubits read the listed bits, and renormalise: returns its probability too */
function project(state,qubits,bits){const n=Math.log2(state.length),keep=i=>qubits.every((q,k)=>bitOf(i,q,n)==bits[k]),p=state.reduce((s,a,i)=>s+(keep(i)?abs2(a):0),0),k=p>1e-15?1/Math.sqrt(p):0;
  return{p,state:state.map((a,i)=>keep(i)?[a[0]*k,a[1]*k]:C(0))}}
/* every measurement branch of teleportation. `unconditional` is Bob's state when the two bits are unknown to him. */
function teleportBranches(theta,phi){const message=run(prepare(theta,phi),1),target=blochOf(reduced(message,0)),full=run([...prepare(theta,phi),...TELEPORT],3),fid=r=>(1+r[0]*target[0]+r[1]*target[1]+r[2]*target[2])/2;
  const branches=[[0,0],[0,1],[1,0],[1,1]].map(([m0,m1])=>{const b=project(full,[0,1],[m0,m1]),before=blochOf(reduced(b.state,2)),after=blochOf(reduced(correction(m0,m1).reduce(applyOp,b.state),2));
    return{m0,m1,p:b.p,before,after,fidelityBefore:fid(before),fidelityAfter:fid(after)}});
  const unconditional=blochOf(reduced(full,2));return{target,branches,unconditional,unconditionalFidelity:fid(unconditional)}}
/* Deutsch: is a one-bit function constant or balanced? Uses one oracle call. Qubit 1 is the helper. */
const DEUTSCH_F={'f(x) = 0':[],'f(x) = 1':[{g:'X',t:1}],'f(x) = x':[{g:'CNOT',c:0,t:1}],'f(x) = not x':[{g:'CNOT',c:0,t:1},{g:'X',t:1}]};
const deutsch=f=>[[{g:'X',t:1}],[{g:'H',t:0},{g:'H',t:1}],DEUTSCH_F[f],[{g:'H',t:0}]];
/* Grover on two qubits: the oracle flips the sign of one item, then "inversion about the mean" */
const phaseMark=i=>{const flip=[...(i&2?[]:[{g:'X',t:0}]),...(i&1?[]:[{g:'X',t:1}])];return[...flip,{g:'CZ',c:0,t:1},...flip]};
const HH=[{g:'H',t:0},{g:'H',t:1}];
const grover=marked=>[HH,phaseMark(marked),[...HH,...phaseMark(0),...HH]];
/* Bernstein–Vazirani: find a hidden 2-bit string s from the phase oracle (−1)^(s·x) */
const vazirani=s=>[HH,[...(s&2?[{g:'Z',t:0}]:[]),...(s&1?[{g:'Z',t:1}]:[])],HH];

/* ---------- three qubits ---------- */
const GHZ=[{g:'H',t:0},{g:'CNOT',c:0,t:1},{g:'CNOT',c:1,t:2}];
/* ⟨P0 P1 P2⟩ for a string of Pauli letters such as 'XYY' */
const pauliMean=(state,word)=>{const phi=[...word].reduce((s,g,q)=>g=='I'?s:applyOn(s,GATES[g],q),state);return state.reduce((t,v,i)=>t+cmul(conj(v),phi[i])[0],0)};
/* Mermin's combination: at most 2 in size for any local hidden instructions, 4 for this GHZ state */
const mermin=s=>pauliMean(s,'XXX')-pauliMean(s,'XYY')-pauliMean(s,'YXY')-pauliMean(s,'YYX');

/* ---------- density matrices and noise ---------- */
const rhoOf=s=>s.map(a=>s.map(b=>cmul(a,conj(b))));
const dagger=m=>m[0].map((_,j)=>m.map(r=>conj(r[j])));
/* K ρ K† for a one-qubit matrix K (need not be unitary) on qubit t with optional controls (unitary case only) */
function sandwich(rho,K,t,controls=[]){const left=m=>{const cols=m[0].map((_,j)=>applyOn(m.map(r=>r[j]),K,t,controls));return m.map((_,i)=>cols.map(c=>c[i]))};
  return dagger(left(dagger(left(rho))))}
const applyRho=(rho,o)=>sandwich(rho,gateOf(o),o.t,controlsOf(o));
/* Kraus operators; p is the probability of the error, or of decay for amplitude damping */
const scale=(m,k)=>m.map(r=>r.map(a=>[a[0]*k,a[1]*k]));
const I2=[[C(1),C(0)],[C(0),C(1)]];
const CHANNELS={'bit flip':p=>[scale(I2,Math.sqrt(1-p)),scale(GATES.X,Math.sqrt(p))],
'phase flip':p=>[scale(I2,Math.sqrt(1-p)),scale(GATES.Z,Math.sqrt(p))],
'depolarising':p=>[scale(I2,Math.sqrt(1-p)),...['X','Y','Z'].map(g=>scale(GATES[g],Math.sqrt(p/3)))],
'amplitude damping':p=>[[[C(1),C(0)],[C(0),C(Math.sqrt(1-p))]],[[C(0),C(Math.sqrt(p))],[C(0),C(0)]]]};
function noise(rho,kind,p,t){let out=null;for(const K of CHANNELS[kind](p)){const m=sandwich(rho,K,t);out=out?out.map((r,i)=>r.map((a,j)=>cadd(a,m[i][j]))):m}return out}
const rhoProbs=r=>r.map((row,i)=>row[i][0]);
/* ⟨ψ|ρ|ψ⟩ */
const rhoFidelity=(psi,r)=>r.reduce((s,row,i)=>row.reduce((t,a,j)=>t+cmul(cmul(conj(psi[i]),a),psi[j])[0],s),0);
/* one qubit of a density matrix, the others traced out */
function rhoReduced(rho,q){const n=Math.log2(rho.length),mask=1<<(n-1-q),r=[[C(0),C(0)],[C(0),C(0)]];
  for(let i=0;i<rho.length;i++){if(i&mask)continue;const k=[i,i|mask];for(let a=0;a<2;a++)for(let b=0;b<2;b++)r[a][b]=cadd(r[a][b],rho[k[a]][k[b]])}return r}

/* ---------- the three-qubit repetition code ----------
   encode q0 into q0 q1 q2, let noise act on each, then undo the encoding and let q1 q2 correct q0 by majority (a Toffoli gate).
   code 'bit' protects against X errors; code 'phase' is the same circuit seen through Hadamard gates and protects against Z errors. */
function codeCircuit(code){const h=code=='phase'?[0,1,2].map(t=>({g:'H',t})):[],enc=[{g:'CNOT',c:0,t:1},{g:'CNOT',c:0,t:2}];
  return{encode:[...enc,...h],decode:[...h,...enc,{g:'CCNOT',c:1,c2:2,t:0}]}}
function correctedQubit(theta,phi,kind,p,code){const one=run(prepare(theta,phi),1),{encode,decode}=codeCircuit(code);
  let rho=rhoOf([...prepare(theta,phi),...encode].reduce(applyOp,zeros(3)));
  for(let q=0;q<3;q++)rho=noise(rho,kind,p,q);rho=decode.reduce(applyRho,rho);
  const out=rhoReduced(rho,0),bare=noise(rhoOf(one),kind,p,0);
  return{corrected:rhoFidelity(one,out),unprotected:rhoFidelity(one,bare),out,syndromes:[0,1,2,3].map(s=>rhoProbs(rho).reduce((t,v,i)=>t+((i&3)==s?v:0),0))}}

/* ---------- repeated measurement ---------- */
/* run the same preparation N times and count the outcomes; each count scatters about Np by about √(Np(1−p)) */
function shots(p,N,rand=Math.random){const counts=p.map(()=>0);for(let k=0;k<N;k++){let u=rand(),i=0;while(i<p.length-1&&(u-=p[i])>=0)i++;counts[i]++}
  return counts.map((c,i)=>({count:c,expected:N*p[i],sigma:Math.sqrt(N*p[i]*(1-p[i]))}))}

if(typeof module!='undefined')module.exports={C,cadd,cmul,abs2,conj,GATES,rotation,applyGate,bloch,ket,zeros,bitOf,label,applyOn,cnot,cz,applyOp,run,matrixOf,probs,norm,measure,sample,reduced,blochOf,entropyOf,concurrence,maxCHSH,correlation,fidelity,BELL,prepare,TELEPORT,correction,project,teleportBranches,gateOf,controlsOf,GHZ,pauliMean,mermin,rhoOf,dagger,sandwich,applyRho,CHANNELS,noise,rhoProbs,rhoFidelity,rhoReduced,codeCircuit,correctedQubit,shots,DEUTSCH_F,deutsch,phaseMark,grover,vazirani};
