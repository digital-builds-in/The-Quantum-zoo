'use strict';
/* node --test tests/ */
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('vm');
const Q=require('../js/quantum.js'),P=require('../js/physics.js'),{sandbox,cut}=require('./load.js');
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,`${a} vs ${b}`);
const seeded=(n=1)=>()=>(n=(n*48271)%2147483647)/2147483647;

test('Bell states are maximally entangled and reach 2√2',()=>{for(const k in Q.BELL){const s=Q.run(Q.BELL[k],2);near(Q.concurrence(s),1);near(Q.maxCHSH(s),2*Math.SQRT2);near(Q.entropyOf(Q.reduced(s,0)),1);near(Math.hypot(...Q.blochOf(Q.reduced(s,0))),0)}});
test('the four Bell states are orthogonal',()=>{const s=Object.values(Q.BELL).map(o=>Q.run(o,2));s.forEach((a,i)=>s.forEach((b,j)=>near(Q.fidelity(a,b),i==j?1:0)))});
test('product states are not entangled',()=>{const s=Q.run([{g:'H',t:0},{g:'T',t:0},{g:'R',axis:'x',angle:1.1,t:1}],2);near(Q.concurrence(s),0);near(Q.maxCHSH(s),2)});
test('teleportation returns the message for every outcome, and Bob learns nothing before the bits',()=>{const r=seeded(5);
  for(let i=0;i<40;i++){const th=r()*Math.PI,ph=r()*6.28,msg=Q.run(Q.prepare(th,ph),1),before=Q.run([...Q.prepare(th,ph),...Q.TELEPORT],3);
    near(Math.hypot(...Q.blochOf(Q.reduced(before,2))),0);
    for(const m0 of[0,1])for(const m1 of[0,1]){let s=before;for(const[q,bit]of[[0,m0],[1,m1]]){const m=Q.measure(s,q,()=>bit?0:.999999);assert.equal(m.bit,bit);near(m.p,.5);s=m.state}
      s=Q.correction(m0,m1).reduce(Q.applyOp,s);const b=Q.blochOf(Q.reduced(s,2)),t=Q.bloch(msg);b.forEach((x,k)=>near(x,t[k]))}}});
test('Deutsch decides constant or balanced with certainty',()=>{for(const f in Q.DEUTSCH_F){const p=Q.probs(Q.run(Q.deutsch(f).flat(),2));near(p[2]+p[3],/x$/.test(f)&&!f.endsWith('= 0')&&!f.endsWith('= 1')?1:0)}});
test('Grover finds each of four items in one step',()=>{for(let i=0;i<4;i++)near(Q.probs(Q.run(Q.grover(i).flat(),2))[i],1)});
test('Bernstein–Vazirani reads the hidden string',()=>{for(let i=0;i<4;i++)near(Q.probs(Q.run(Q.vazirani(i).flat(),2))[i],1)});
test('sampling follows the probabilities',()=>{const s=Q.run([{g:'R',axis:'y',angle:1.2,t:0},{g:'CNOT',c:0,t:1}],2),p=Q.probs(s),r=seeded(99),n=200000,c=[0,0,0,0];for(let i=0;i<n;i++)c[Q.sample(s,r)]++;
  c.forEach((k,i)=>assert.ok(Math.abs(k/n-p[i])<=4*Math.sqrt(p[i]*(1-p[i])/n)+1e-12,`bin ${i}`))});

const react=(a,b,rs=1)=>P.checkReaction(a.split(' '),b.split(' '),rs).verdict;
test('conservation playground verdicts',()=>{const cases=[['n','p e- ave','open'],['p','e+ pi0','forbidden'],['mu-','e- g','forbidden'],['mu-','e- ave vm','open'],['pi0','g g','open'],['pi0','g g g','excluded'],['Z','g g','excluded'],['H','g g','open'],
  ['L0','p pi-','open'],['pi+','mu+ vm','open'],['pi+','mu+ avm','forbidden'],['K+','pi+ pi0','open'],['n','p e-','forbidden'],['e-','g ve','forbidden'],['e-','ve ave vm','forbidden']];
  for(const[a,b,v]of cases)assert.equal(react(a,b),v,`${a} -> ${b}`)});
test('collisions need enough energy',()=>{assert.equal(react('e- e+','mu- mu+',.2),'forbidden');assert.equal(react('e- e+','mu- mu+',.22),'open');assert.equal(react('e- e+','H',125.13),'open');assert.equal(react('e- e+','H',90),'forbidden');assert.equal(react('p p','p p pi0',2.02),'open');assert.equal(react('p p','p p pi0',2.0),'forbidden')});
test('every Standard Model vertex conserves charge, baryon and lepton number, and has a coupling',()=>{
  const q={e:-1,mu:-1,tau:-1,u:2/3,c:2/3,t:2/3,d:-1/3,s:-1/3,b:-1/3,'W+':1,'W-':-1};
  const num=k=>{const anti=k.endsWith('~'),b=k.replace('~',''),sg=anti?-1:1;return{Q:sg*(q[b]||0),B:'uctdsb'.includes(b)&&b.length==1?sg/3:0,Le:b=='e'||b=='ve'?sg:0,Lm:b=='mu'||b=='vm'?sg:0,Lt:b=='tau'||b=='vt'?sg:0}};
  assert.ok(P.VERTICES.size>=70);for(const v of P.VERTICES){const l=v.split(' ');for(const k of['Q','B','Le','Lm','Lt'])near(l.reduce((s,x)=>s+num(x)[k],0),0);const c=P.vertexCoupling(l);assert.ok(c&&c.value>=0&&Number.isFinite(c.value),v)}});
test('coupling values',()=>{near(P.K.e,.302822,1e-6);near(P.K.gs,1.2177,1e-4);near(P.K.v,246.22,.01);near(P.K.g,.6528,1e-3);near(P.vertexCoupling(['t','t~','H']).value,172.6/246.22,.001)});
test('single products, kaon mixing and the Z coupling',()=>{assert.equal(react('g e-','e-',.000511+.001),'forbidden');assert.equal(react('g p','p',1),'forbidden');assert.equal(react('e- e+','H',123),'forbidden');
  assert.equal(react('e- e+','H',125.13),'open');assert.equal(react('e- e+','Z',91.188),'open');assert.equal(react('K0','aK0'),'open');near(P.vertexCoupling(['e','e~','Z']).value,.370,.001)});
test('rate results',()=>{near(P.sigmaMuMu(10).sigma,.8685,2e-3);assert.equal(P.sigmaMuMu(.2).sigma,0);near(P.muonLifetime(true)/P.K.tauMu,1,1e-4);near(P.muonLifetime()/P.K.tauMu,1,5e-3);near(P.tauFromMuon()/P.K.tauTau,1,.01)});

test('hydrogen samples match the exact mean radius and angle',()=>{const c={Math,Float32Array,Int8Array};vm.createContext(c);
  vm.runInContext(cut('stage3d','const fact=','function cloud(')+';this.s=sampleOrbital',c);
  for(const[n,l,m]of[[1,0,0],[2,0,0],[2,1,0],[3,2,0],[4,3,1]]){const N=40000,{pos}=c.s(n,l,m,N);let r=0,min=1e9;for(let i=0;i<N;i++){const d=Math.hypot(pos[3*i],pos[3*i+1],pos[3*i+2]);r+=d;min=Math.min(min,d)}
    const exact=(3*n*n-l*(l+1))/2;assert.ok(Math.abs(r/N/exact-1)<.02,`<r> ${n}${l}${m}: ${r/N} vs ${exact}`);assert.ok(min>=0)}});

test('lessons are complete and questions have distinct answers',()=>{const c=sandbox(['data-particles','data','data-learn','data-video','data-adv']);
  const out=vm.runInContext('LESSONS.map(l=>({id:l.id,q:l.quiz.concat(MORE_Q[l.id]),d:!!DERIVE[l.id],w:l.work[1].length,u:l.u.length,lv:l.level}))',c);
  assert.equal(out.length,16);for(const l of out){assert.equal(l.q.length,6,l.id);assert.ok(l.d&&l.w>=3&&l.u==2,l.id);for(const q of l.q){assert.equal(q.length,5,l.id);assert.equal(new Set(q.slice(1,4)).size,3,l.id+': '+q[0])}}});
test('video list entries are well formed and every mapping exists',()=>{const c=sandbox(['data-video']);const{V,W}=vm.runInContext('({V:VIDEOS,W:WATCH})',c);
  for(const[k,[id,t,ch]]of Object.entries(V)){assert.match(id,/^[\w-]{11}$/,k);assert.ok(t&&ch)}for(const ids of Object.values(W))for(const k of ids)assert.ok(V[k],k)});

/* ---------- 5.0 ---------- */
const Num=require('../js/numerics.js'),Pr=require('../js/practice.js');
const same=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
test('every gate is unitary on every qubit, and its inverse undoes it',()=>{const ops=[];for(let t=0;t<3;t++){for(const g of Object.keys(Q.GATES))ops.push({g,t},{g,t,controls:[(t+1)%3]},{g,t,controls:[(t+1)%3,(t+2)%3]});for(const axis of'xyz')ops.push({g:'R',axis,angle:1.234,t});ops.push({g:'CNOT',c:(t+1)%3,t},{g:'CZ',c:(t+1)%3,t},{g:'CCNOT',c:(t+1)%3,c2:(t+2)%3,t})}
  for(const o of ops){const M=Q.matrixOf(o,3);for(let i=0;i<8;i++)for(let j=0;j<8;j++){let re=0,im=0;for(let k=0;k<8;k++){const x=Q.cmul(Q.conj(M[k][i]),M[k][j]);re+=x[0];im+=x[1]}same(re,i==j?1:0);same(im,0)}}});
test('Toffoli truth table',()=>{for(let i=0;i<8;i++){const s=Q.zeros(3).map((_,k)=>Q.C(k==i?1:0)),out=Q.applyOp(s,{g:'CCNOT',c:0,c2:1,t:2});same(Q.probs(out)[(i&6)==6?i^1:i],1)}});
test('GHZ state and Mermin value',()=>{const s=Q.run(Q.GHZ,3),p=Q.probs(s);same(p[0],.5);same(p[7],.5);same(Q.mermin(s),4);for(let q=0;q<3;q++)same(Math.hypot(...Q.blochOf(Q.reduced(s,q))),0);assert.ok(Math.abs(Q.mermin(Q.zeros(3)))<=2)});
test('noise channels keep probability, and act on the Bloch vector as expected',()=>{const s=Q.run(Q.prepare(1.1,.7),1),b=Q.blochOf(Q.reduced(s,0)),p=.2;
  const want={'bit flip':[b[0],b[1]*(1-2*p),b[2]*(1-2*p)],'phase flip':[b[0]*(1-2*p),b[1]*(1-2*p),b[2]],'depolarising':b.map(x=>x*(1-4*p/3)),'amplitude damping':[b[0]*Math.sqrt(1-p),b[1]*Math.sqrt(1-p),p+(1-p)*b[2]]};
  for(const[k,w]of Object.entries(want)){const r=Q.noise(Q.rhoOf(s),k,p,0);same(r[0][0][0]+r[1][1][0],1);Q.blochOf(r).forEach((x,i)=>same(x,w[i]))}});
test('three-qubit codes remove any single flip and fail as 3p²−2p³',()=>{for(const[code,kind,g]of[['bit','bit flip','X'],['phase','phase flip','Z']])for(const p of[0,.05,.3,.5,1])for(const[th,ph]of[[0,0],[1,.3],[2.2,4]]){
  const r=Q.correctedQubit(th,ph,kind,p,code),b=Q.blochOf(Q.reduced(Q.run(Q.prepare(th,ph),1),0)),m=g=='X'?b[0]:b[2];/* in both codes two or more errors leave a logical X behind */same(r.corrected,1-(3*p*p-2*p**3)*(1-b[0]*b[0]));same(r.unprotected,1-p*(1-m*m));same(r.syndromes.reduce((a,c)=>a+c),1)}
  /* the wrong code does not help */const w=Q.correctedQubit(Math.PI/2,0,'phase flip',.1,'bit');assert.ok(w.corrected<w.unprotected)});
test('teleportation: all four branches, conditional and unconditional',()=>{for(const[th,ph]of[[0,0],[Math.PI,0],[1.2,.7],[2.5,5]]){const T=Q.teleportBranches(th,ph);assert.equal(T.branches.length,4);
  for(const b of T.branches){same(b.p,.25);same(b.fidelityAfter,1);b.after.forEach((x,i)=>same(x,T.target[i]))}
  T.unconditional.forEach(x=>same(x,0));same(T.unconditionalFidelity,.5);
  for(let i=0;i<3;i++)same(T.branches.reduce((s,b)=>s+b.p*b.before[i],0),0)}});
test('algorithms give the right answer for every input',()=>{const last=(st,n=2)=>Q.probs(Q.run(st.flat(),n));
  for(const f of Object.keys(Q.DEUTSCH_F)){const p=last(Q.deutsch(f));same(p[2]+p[3],/x$|not x/.test(f)?1:0)}
  for(let m=0;m<4;m++){same(last(Q.grover(m))[m],1);same(last(Q.vazirani(m))[m],1)}});
test('measurement statistics stay within five standard deviations',()=>{let s=99;const rand=()=>(s=(s*48271)%2147483647)/2147483647;for(const x of Q.shots([.5,.3,.2,0],100000,rand))assert.ok(Math.abs(x.count-x.expected)<=5*x.sigma+1e-9,JSON.stringify(x))});
test('solver agrees with exact energies and converges',()=>{for(const k of['well','harmonic','finite']){const a=Num.solve(k,{},200,3).levels,b=Num.solve(k,{},1600,3).levels;b.forEach((l,i)=>{assert.ok(l.error<1e-4,k+i+' '+l.error);assert.ok(l.error<a[i].error,k+' converges')})}
  for(const k of['well','harmonic']){const r=Num.solve(k,{},200,3).levels[2].error/Num.solve(k,{},401,3).levels[2].error;near(r,4,.1)}
  assert.equal(Num.finiteExact(10,1).length,3)});
test('eigenvectors are normalised, orthogonal and have n nodes',()=>{const r=Num.solve('harmonic',{},600,4),vs=r.levels.map(l=>Num.eigenvector(r.H,l.E));vs.forEach((v,i)=>{for(let j=0;j<=i;j++)same(v.reduce((s,x,k)=>s+x*vs[j][k],0)*r.H.h,i==j?1:0,1e-6);
  const big=[...v].filter(x=>Math.abs(x)>1e-6);assert.equal(big.filter((x,k)=>k&&x*big[k-1]<0).length,i)})});
test('barrier: Runge-Kutta matches the exact transmission',()=>{for(const[E,V,a]of[[.8,1,1.5],[1,1,2],[3,1,2],[8,10,.5],[35,10,1]])same(Num.barrierNumeric(E,V,a,400),Num.barrierExact(E,V,a),1e-5)});
test('Fourier spread: Gaussian saturates Δx·Δk = ½, other shapes exceed it',()=>{for(const w of[.6,1,2])near(Num.packet('gaussian',w,2).product,.5,1e-4);near(Num.packet('triangle',1,0).product,Math.sqrt(.3),.03);assert.ok(Num.packet('two humps',1,0).product>1)});
test('2×2 eigenvalues, Hermitian and unitary tests',()=>{const z=Num.z,Y=[[z(0),z(0,-1)],[z(0,1),z(0)]],e=Num.eig2(Y);assert.ok(Num.isHermitian(Y)&&Num.isUnitary(Y)&&!e.defective);near(e.values[0][0],1,1e-9);near(e.values[1][0],-1,1e-9);assert.ok(Num.eig2([[z(1),z(1)],[z(0),z(1)]]).defective);assert.ok(!Num.eig2([[z(2),z(0)],[z(0),z(2)]]).defective)});
test('two-body decay conserves four-momentum in every frame',()=>{for(const[M,a,b]of[[139.57,105.66,0],[497.6,139.57,139.57],[91187.9,.511,.511],[1115.683,938.27,139.57]])for(const P0 of[0,M,7*M])for(const th of[0,1,2.5,Math.PI]){const d=P.decayInFlight(M,a,b,P0,th),t=1e-6*Math.max(1,d.parent[0]);for(let i=0;i<3;i++)same(d.one[i]+d.two[i],d.parent[i],t);near(P.invariantMass([d.one,d.two]),M,1e-6*M);const[lo,hi]=P.labRange(M,a,b,P0);assert.ok(d.one[0]>=lo-t&&d.one[0]<=hi+t)}
  assert.equal(P.twoBody(100,60,60),null);near(P.twoBody(139.57039,105.6583755,0).p,29.792,.001)});
test('thresholds and cross-section checks',()=>{near(P.thresholdBeam(938.272,938.272,[938.272,938.272,134.977]),279.66,.02);near(P.thresholdBeam(938.272,938.272,[938.272,938.272,938.272,938.272]),6*938.272,1e-6);near(P.thresholdBeam(0,938.272,[938.272,134.977]),144.69,.02);
  for(const E of[.25,1,10,40])near(P.sigmaFromAngles(E)/P.sigmaMuMu(E).sigma,1,1e-6);assert.equal(P.naiveR(2).R,2);near(P.naiveR(5).R,10/3,1e-9);near(P.naiveR(20).R,11/3,1e-9)});
test('adaptive levels, mastery and practice problems',()=>{let s;s=Pr.adapt(s,true);assert.equal(s.level,1);s=Pr.adapt(s,true);assert.equal(s.level,2);s=Pr.adapt(s,false);assert.equal(s.level,1);assert.equal(Pr.conceptMastery(),0);for(let i=0;i<12;i++)s=Pr.adapt(s,true);assert.equal(s.level,3);assert.equal(Pr.conceptMastery(s),1);
  let k=7;const rand=()=>(k=(k*48271)%2147483647)/2147483647;for(const t in Pr.TOPICS)for(const l of[1,2,3])for(let i=0;i<60;i++){const p=Pr.problem(t,l,rand);assert.equal(p.choices.filter(c=>c[1]).length,1);assert.equal(new Set(p.choices.map(c=>c[0])).size,p.choices.length);assert.equal(p.choices.length,4,t+l);for(const c of p.choices){assert.doesNotMatch(c[0],/NaN|undefined|Infinity/);assert.ok(!c[2]||Pr.MISTAKES[c[2]])}}});
test('a missed question cannot be promoted by an immediate retry',()=>{let now=1e12,db={};const c=vm.createContext({Date:Object.assign(function(){return{toLocaleDateString:()=>'d'}},{now:()=>now}),store:{get:(k,d)=>db[k]??d,set:(k,v)=>db[k]=v}});
  vm.runInContext(cut('learn','const DAY=','const items=')+cut('learn','const isDue=','/* due questions')+';this.record=record',c);
  c.record('q',false);assert.equal(db.qs.q.box,1);c.record('q',true);assert.equal(db.qs.q.box,1,'instant retry');now+=11*60e3;c.record('q',true);assert.equal(db.qs.q.box,2);c.record('q',true);assert.equal(db.qs.q.box,2,'not due yet');
  for(const days of[1,3,7,14,30]){now+=days*86400000+1;c.record('q',true)}assert.equal(db.qs.q.box,6)});
test('the ready-made matrices in the playground are classified correctly',()=>{const c=vm.createContext({});vm.runInContext(cut('deep','function parseC','const showM=')+cut('deep','const MATS=','const toM=')+';this.parseC=parseC;this.MATS=MATS',c);
  const unitary=['Pauli X','Pauli Y','Pauli Z','Hadamard','Rotation by 45°'];for(const[k,t]of Object.entries(c.MATS)){const m=[...t].map(x=>[...c.parseC(x)]),A=[[m[0],m[1]],[m[2],m[3]]];assert.equal(Num.isUnitary(A),unitary.includes(k),k)}
  assert.equal(c.parseC('abc'),null);assert.deepEqual([...c.parseC(' 1 + 2i ')],[1,2])});

test('spaced repetition: an immediate retry cannot move a question up a box',()=>{const mem={},DAY=86400000;let now=1.8e12;
  const c=vm.createContext({store:{get:(k,d)=>k in mem?JSON.parse(mem[k]):d,set:(k,v)=>mem[k]=JSON.stringify(v)},Date:class extends Date{static now(){return now}}});
  vm.runInContext(cut('learn','const DAY=','const items=')+cut('learn','const isDue=','/* due questions first')+';globalThis.record=record',c);
  const box=()=>JSON.parse(mem.qs).q.box,go=ok=>c.record('q',ok);
  go(true);assert.equal(box(),2);go(true);assert.equal(box(),2);/* right again at once: nothing earned */
  now+=2*DAY;go(true);assert.equal(box(),3);go(false);assert.equal(box(),1);go(true);assert.equal(box(),1);/* just missed: must wait */
  now+=DAY/100;go(true);assert.equal(box(),2)});

test('streak counts days in a row, and today stays open',()=>{const c=vm.createContext({Date});
  vm.runInContext(cut('journal','function streakDays','function journalPanel')+';globalThis.f=streakDays',c);
  const at=d=>new Date(2026,11,d,12).getTime(),k=d=>new Date(at(d)).toLocaleDateString('en-CA'),log={[k(27)]:[1,1],[k(28)]:[2,1],[k(29)]:[1,0]};
  assert.equal(c.f(log,at(29)),3);assert.equal(c.f(log,at(30)),3);assert.equal(c.f(log,at(31)),0);assert.equal(c.f({},at(29)),0)});
