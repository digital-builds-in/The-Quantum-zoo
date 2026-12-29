'use strict';
/* 5.0 pages: three qubits, noise and error correction, the Schrödinger solver, kinematics, the mathematics playground and
   adaptive practice. The arithmetic is in quantum.js, numerics.js, physics.js and practice.js. */
LABS.push(['ghz','Three qubits','GHZ states, the Toffoli gate, controlled gates and repeated measurement'],['noise','Noise and error correction','Bit flips, phase flips and the three-qubit code'],['solver','Schrödinger solver','Energy levels computed numerically and checked against exact results'],['kinematics','Relativistic kinematics','Two-body decays, decay spreads and threshold energies'],['math','Mathematics playground','Matrices, eigenvectors, Fourier transforms, tensor products and commutators']);
Object.assign(LESSON_FOR,{ghz:'entangle',noise:'measurement',solver:'eigen',math:'operators'});
const R_NC=['Nielsen and Chuang, Quantum Computation and Quantum Information (Cambridge, 2010)','https://doi.org/10.1017/CBO9780511976667'];
/* canvases are redrawn only after something changes */
function redraw(draw){let need=2;loop(()=>{if(need>0||dirty()){draw();need--}});return()=>{need=2}}
const dropdown=(id,label,options,val)=>`<label class="ctl" for="${id}">${label}<select id="${id}">${options.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];return`<option value="${v}"${v==val?' selected':''}>${t}</option>`}).join('')}</select></label>`;
const table=(caption,head,rows)=>`<div class="scroll" tabindex="0" role="region" aria-label="${caption}"><table class="qt"><caption class="sm mut">${caption}</caption><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th>${c}</th>`).join('')}</tr>`).join('')}</table></div>`;
const g4=x=>Math.abs(x)<1e-12?'0':(+x.toPrecision(4)).toString();

/* ---------- three qubits ---------- */
EXP.ghz={first:1,how:'Make the GHZ state, read the Mermin value, then run many shots and compare the counts with the prediction.',
see:'Three qubits need eight amplitudes. The GHZ state has all three reading 0 or all three reading 1. Each qubit alone looks completely random. A controlled gate acts only where its control qubits read 1; the Toffoli gate has two controls, so it computes AND reversibly. Every gate is an 8×8 unitary matrix built from a 2×2 one.',
tex:'|\\mathrm{GHZ}\\rangle=\\frac{|000\\rangle+|111\\rangle}{\\sqrt2},\\quad \\mathrm{CC}U=(1-P_1\\!\\otimes P_1)\\otimes I+P_1\\!\\otimes P_1\\otimes U,\\quad M=\\langle XXX\\rangle-\\langle XYY\\rangle-\\langle YXY\\rangle-\\langle YYX\\rangle',
limit:'Ideal gates and measurements. The bound |M| ≤ 2 applies to local hidden-variable descriptions; showing it in a real experiment also needs care with detector and locality loopholes. The shots here are drawn from the computed probabilities with a pseudo-random generator.',
refs:[R_NC,['Mermin, “Extreme quantum entanglement in a superposition of macroscopically distinct states”, Phys. Rev. Lett. 65, 1838 (1990)','https://doi.org/10.1103/PhysRevLett.65.1838']],
run(v,c){let ops=GHZ.map(o=>({...o}));
c.innerHTML=`${dropdown('g3','Gate',['H','X','Y','Z','S','T'],'X')}${dropdown('t3','Target',[[0,'q0'],[1,'q1'],[2,'q2']],2)}<fieldset class="row"><legend class="sm mut">Act only when these read 1</legend>${[0,1,2].map(q=>`<label><input type="checkbox" data-ctl="${q}"> q${q}</label>`).join('')}</fieldset>
<div class="row"><button class="main" id="add3">Add gate</button><button id="undo3">Undo</button><button id="clear3">Clear</button></div><div class="row"><button id="ghz3">GHZ state</button><button id="tof3">Toffoli on |110⟩</button></div>
${slider('ns','Number of shots',100,10000,100,1000)}<div class="row"><button id="shot3">Run the shots</button></div><p class="sm mut" id="msg3" aria-live="polite"></p>`;
const paint=()=>{const s=run(ops,3),M=mermin(s),last=ops.at(-1);$('#shotout')&&($('#shotout').innerHTML='');
v.innerHTML=circuitSVG(ops,3)+`<p class="out" aria-live="polite">State: ${ketText(s)}</p>`+stateTable(s,'Amplitudes and probabilities')+
`<dl class="spec"><dt>Mermin value M</dt><dd>${M.toFixed(3)} (local hidden instructions allow at most 2 in size)</dd>${[0,1,2].map(q=>`<dt>Bloch length of q${q}</dt><dd>${Math.hypot(...blochOf(reduced(s,q))).toFixed(3)}${Math.hypot(...blochOf(reduced(s,q)))<.999?' (entangled with the rest)':''}</dd>`).join('')}</dl><div id="shotout" aria-live="polite"></div>`+
(last?`<details><summary>The 8×8 matrix of the last gate, ${opName(last)}</summary>${matrixTable(last,3)}</details>`:'')};
$('#add3').onclick=()=>{const t=+$('#t3').value,g=$('#g3').value,controls=$$('[data-ctl]',c).filter(x=>x.checked).map(x=>+x.dataset.ctl);
if(controls.includes(t)){$('#msg3').textContent='A qubit cannot control itself. Untick the target or choose another target.';return}$('#msg3').textContent='';
if(ops.length<24)ops.push(g=='X'&&controls.length==2?{g:'CCNOT',c:controls[0],c2:controls[1],t}:g=='X'&&controls.length==1?{g:'CNOT',c:controls[0],t}:g=='Z'&&controls.length==1?{g:'CZ',c:controls[0],t}:{g,t,controls});paint()};
$('#undo3').onclick=()=>{ops.pop();paint()};$('#clear3').onclick=()=>{ops=[];paint()};$('#ghz3').onclick=()=>{ops=GHZ.map(o=>({...o}));paint()};
$('#tof3').onclick=()=>{ops=[{g:'X',t:0},{g:'X',t:1},{g:'CCNOT',c:0,c2:1,t:2}];paint()};
$('#shot3').onclick=()=>{const p=probs(run(ops,3)),N=+$('#ns').value,r=shots(p,N);$('#shotout').innerHTML=table(`${N} shots: each count is typically within one or two σ of the expected value, with σ = √(Np(1−p))`,['Result','Counted','Expected','σ'],r.map((x,i)=>[label(i,3),x.count,x.expected.toFixed(1),x.sigma.toFixed(1)]).filter(x=>+x[2]>0||x[1]))};
bind(['ns'],()=>{});paint()}};

/* ---------- noise and error correction ---------- */
EXP.noise={first:1,how:'Choose bit flips and the bit-flip code and raise the error probability. Then switch to phase flips and watch the same code fail.',
see:'Noise turns a pure state into a mixture, described by a density matrix ρ. The code copies the basis states (not the unknown state itself) across three qubits. After the noise, decoding leaves the error written on qubits 1 and 2, and a Toffoli gate uses that syndrome to repair qubit 0. One flip is repaired; two or three are not. P_fail = 3p² − 2p³ is the chance of two or more flips, for bit or phase flips with the matching code. The fidelity lost is P_fail times (1 − |⟨ψ|X|ψ⟩|²), and the formula does not cover the other two noise types.',
tex:'\\rho\\to\\sum_k K_k\\,\\rho\\,K_k^\\dagger,\\quad a|0\\rangle+b|1\\rangle\\to a|000\\rangle+b|111\\rangle,\\quad F=\\langle\\psi|\\rho|\\psi\\rangle,\\quad P_{\\mathrm{fail}}=3p^2-2p^3',
limit:'Errors are independent, identical on each qubit and happen only while the information is stored. Encoding, decoding and the Toffoli gate are perfect, which real hardware is not. This code handles one kind of Pauli error; protecting against all single-qubit errors needs longer codes, such as Shor’s nine-qubit code.',
refs:[R_NC,['Shor, “Scheme for reducing decoherence in quantum computer memory”, Phys. Rev. A 52, R2493 (1995)','https://doi.org/10.1103/PhysRevA.52.R2493']],
run(v,c){v.innerHTML='<canvas id="nz" style="aspect-ratio:1.8" role="img" aria-label="Fidelity against error probability, with and without correction"></canvas><p class="cap">Pink line: one unprotected qubit. The other line: corrected with three qubits. Dots: your setting.</p><div id="nzo"></div>';
c.innerHTML=`${dropdown('nk','Error type',Object.keys(CHANNELS),'bit flip')}${dropdown('nc','Code',[['bit','Bit-flip code'],['phase','Phase-flip code']],'bit')}${slider('np','Error probability p per qubit',0,1,.01,.1)}${slider('nt','State angle θ',0,180,5,60,'°')}${slider('nf','State phase φ',0,355,5,30,'°')}<div class="row"><button id="ntr">Try it 1000 times</button></div><p class="sm" id="ntro" aria-live="polite"></p>`;
let curve=[],now,key='';
const calc=()=>{const kind=$('#nk').value,code=$('#nc').value,th=+$('#nt').value*Math.PI/180,ph=+$('#nf').value*Math.PI/180,p=+$('#np').value,k=[kind,code,th,ph].join();
if(k!=key){key=k;curve=Array.from({length:41},(_,i)=>correctedQubit(th,ph,kind,i/40,code))}now={...correctedQubit(th,ph,kind,p,code),p};
const{encode,decode}=codeCircuit(code),b=blochOf(now.out);$('#ntro').textContent='';
$('#nzo').innerHTML=`<dl class="spec"><dt>Fidelity, unprotected</dt><dd>${now.unprotected.toFixed(4)}</dd><dt>Fidelity, corrected</dt><dd>${now.corrected.toFixed(4)}</dd><dt>Corrected Bloch vector</dt><dd>${vecText(b)}</dd></dl>`+table('Syndrome on q1 q2 after decoding',['q1 q2','Probability','Meaning for bit flips in the bit-flip code'],now.syndromes.map((x,i)=>[label(i,2),(x*100).toFixed(1)+'%',['Most likely no flip. All three flipping looks the same','Most likely q2 flipped. q0 and q1 both flipping looks the same','Most likely q1 flipped. q0 and q2 both flipping looks the same','Most likely q0 flipped, and the Toffoli flips it back. If instead q1 and q2 flipped, that repair does harm'][i]]))+
`<p class="sm mut">The circuit: prepare q0, then these gates, with the noise acting between the two halves.</p>`+circuitSVG([...encode,...decode],3);go()};
const go=redraw(()=>{if(now)plot($('#nz'),{x0:0,x1:1,y0:0,y1:1.05,xlabel:'error probability p',ylabel:'fidelity',series:[{data:curve.map(x=>x.unprotected),color:'--mg'},{data:curve.map(x=>x.corrected),color:'--cy'}],marks:[{x:now.p,y:now.corrected,color:'--cy'},{x:now.p,y:now.unprotected,color:'--mg'}]})});
$$('select',c).forEach(s=>s.onchange=calc);bind(['np','nt','nf'],calc);
$('#ntr').onclick=()=>{const r=[now.unprotected,now.corrected].map(f=>shots([f,1-f],1000)[0]);$('#ntro').textContent=`Asking “is it still the state I sent?” 1000 times: unprotected ${r[0].count} yes (expected ${r[0].expected.toFixed(0)} ± ${r[0].sigma.toFixed(0)}), corrected ${r[1].count} yes (expected ${r[1].expected.toFixed(0)} ± ${r[1].sigma.toFixed(0)}).`}}};

/* ---------- Schrödinger solver ---------- */
const hermiteH=(n,x)=>{let a=1,b=2*x;if(!n)return a;for(let k=1;k<n;k++)[a,b]=[b,2*x*b-2*k*a];return b};
/* exact eigenfunction sampled on the grid and normalised the same way as the numerical one */
function exactState(kind,o,n,E,x,h){const f=kind=='well'?u=>Math.sin((n+1)*Math.PI*u/o.L):kind=='harmonic'?u=>hermiteH(n,Math.sqrt(o.w)*u)*Math.exp(-o.w*u*u/2):u=>{const k=Math.sqrt(2*E),q=Math.sqrt(2*(o.V0-E)),inside=n%2?Math.sin:Math.cos;return Math.abs(u)<=o.a?inside(k*u):inside(k*o.a)*Math.exp(-q*(Math.abs(u)-o.a))*(n%2&&u<0?-1:1)};
  const y=x.map(f),norm=Math.sqrt(y.reduce((s,a)=>s+a*a,0)*h),sign=y.find(a=>Math.abs(a/norm)>.02)<0?-1:1;return y.map(a=>sign*a/norm)}
EXP.solver={first:1,how:'Pick a problem and a level. Then lower the number of grid points and watch the error grow.',
see:'The line is cut into N points and the second derivative becomes a difference between neighbours. The Schrödinger equation then becomes a matrix, and its eigenvalues are the allowed energies. Halving the grid spacing should cut the error in a level by about four. For the barrier, of full width a, the wave is integrated step by step with a fourth-order method, so halving the step cuts that error by about sixteen.',
tex:'-\\tfrac12\\,\\frac{\\psi_{i+1}-2\\psi_i+\\psi_{i-1}}{h^2}+V_i\\psi_i=E\\psi_i,\\qquad \\text{error}_{\\text{levels}}\\propto h^2,\\;\\text{error}_{\\text{barrier}}\\propto h^4,\\qquad \\kappa=\\sqrt{2(V_0-E)},\\qquad T_{E<V_0}=\\Big[1+\\frac{V_0^2\\sinh^2\\kappa a}{4E(V_0-E)}\\Big]^{-1}',
limit:'Units with ħ = m = 1, one dimension, one particle. The finite well and oscillator are computed inside a large box with hard walls, so very weakly bound states come out too high. For the finite well the wall is averaged over one grid cell, so its error shrinks unevenly. “Exact” means the analytic formula, or for the finite well its transcendental equation solved to machine precision.',
refs:[['Griffiths and Schroeter, Introduction to Quantum Mechanics, 3rd ed. (2018), chapter 2','https://doi.org/10.1017/9781316995433']],
run(v,c){v.innerHTML='<canvas id="sv" style="aspect-ratio:1.8" role="img" aria-label="Wavefunction: numerical and exact"></canvas><p class="cap" id="svc"></p><div id="svo" aria-live="polite"></div>';
c.innerHTML=`${dropdown('sk','Problem',[['well','Infinite well'],['finite','Finite well'],['harmonic','Harmonic oscillator'],['tunnel','Tunnelling through a barrier']],'well')}<div data-for="well finite harmonic">${slider('sn','Level n (0 is the lowest)',0,5,1,0)}${dropdown('sq','Show',[['p','Probability density |ψ|²'],['w','Wavefunction ψ']],'p')}${slider('sg','Grid points N',50,1600,50,400)}</div>
<div data-for="well">${slider('sL','Well width L',.5,3,.1,1)}</div><div data-for="finite tunnel">${slider('sV','Height or depth V₀',1,30,.5,10)}</div><div data-for="finite">${slider('sa','Half-width a',.3,2,.1,1)}</div><div data-for="harmonic">${slider('sw','Frequency ω',.5,3,.1,1)}</div><div data-for="tunnel">${slider('sE','Particle energy E',.1,40,.1,8)}${slider('sb','Barrier width',.1,2,.05,.5)}${slider('ss','Integration steps',4,400,4,40)}</div>`;
let pic;
const calc=()=>{const kind=$('#sk').value,o={V0:+$('#sV').value,a:+$('#sa').value,L:+$('#sL').value,w:+$('#sw').value};$$('[data-for]',c).forEach(d=>d.hidden=!d.dataset.for.split(' ').includes(kind));
if(kind=='tunnel'){const E=+$('#sE').value,a=+$('#sb').value,steps=+$('#ss').value,ex=barrierExact(E,o.V0,a),nu=barrierNumeric(E,o.V0,a,steps),xs=Array.from({length:200},(_,i)=>.1+i*(2.5*o.V0-.1)/199);
pic={x0:.1,x1:2.5*o.V0,y0:0,y1:1.08,xlabel:'energy E',ylabel:'transmission T',series:[{data:xs.map(e=>barrierNumeric(e,o.V0,a,steps)),color:'--cy',fill:true},{data:xs.map(e=>barrierExact(e,o.V0,a)),color:'--mg'}],marks:E<=2.5*o.V0?[{x:E,y:ex}]:[]};
$('#svc').textContent='Filled area: numerical. Pink line: exact. Dot: your energy.';
$('#svo').innerHTML=`<dl class="spec"><dt>Transmission, exact</dt><dd>${g4(ex)}</dd><dt>Transmission, numerical</dt><dd>${g4(nu)}</dd><dt>Relative error</dt><dd>${(Math.abs(nu-ex)/ex).toExponential(2)}</dd><dt>Classically</dt><dd>${E<o.V0?'the particle would always bounce back':'the particle would always pass'}</dd></dl>`;go();return}
const want=+$('#sn').value,N=+$('#sg').value,r=solve(kind,o,N,6),count=r.levels.length,n=Math.min(want,count-1),lev=r.levels[n],{x,h}=r.H,psi=eigenvector(r.H,lev.E),ref=exactState(kind,o,n,lev.exact,x,h),square=$('#sq').value=='p',f=a=>square?a*a:a;
/* show the interesting part of the box */
const half=kind=='well'?0:kind=='finite'?o.a+Math.min(6,6/Math.sqrt(Math.max(.05,2*(o.V0-lev.exact)))):Math.sqrt((2*n+1)/o.w)+3/Math.sqrt(o.w),x0=kind=='well'?0:-half,x1=kind=='well'?o.L:half;
const at=(y,u)=>{const t=(u-r.problem.a)/h-1,i=Math.floor(t);const yv=k=>k<0||k>=y.length?0:y[k];return yv(i)+(yv(i+1)-yv(i))*(t-i)},xs=Array.from({length:300},(_,i)=>x0+(x1-x0)*i/299),A=xs.map(u=>f(at(psi,u))),B=xs.map(u=>f(at(ref,u))),top=Math.max(...A.map(Math.abs),...B.map(Math.abs))*1.15;
pic={x0,x1,y0:square?0:-top,y1:top,xlabel:'position x',series:[{data:A,color:'--cy',fill:true},{data:B,color:'--mg'}]};
$('#svc').textContent=`Filled area: numerical. Pink line: exact.${kind=='finite'?` The well edges are at x = ±${o.a}; the wave leaks past them.`:''}`;
const conv=[100,200,400,800].map(m=>{const e=solve(kind,o,m,n+1).levels[n];return[m,g4(e.E),e.error.toExponential(2)]});
$('#svo').innerHTML=(want>=count?`<p class="note">This well holds only ${count} bound state${count>1?'s':''}, so level ${n} is shown.</p>`:'')+table('Energy levels',['n','Numerical','Exact','Relative error'],r.levels.map(l=>[l.n,g4(l.E),g4(l.exact),l.error.toExponential(2)]))+table(`Level ${n} on finer grids`,['Grid points','Energy','Relative error'],conv);go()};
const go=redraw(()=>{if(pic)plot($('#sv'),pic)});
$$('select',c).forEach(s=>s.onchange=calc);bind(['sn','sg','sL','sV','sa','sw','sE','sb','ss'],calc)}};

/* ---------- relativistic kinematics ---------- */
const M_P=938.27209,M_PI=139.57039,M_PI0=134.9768,M_MU=105.65838,M_EL=.51099895;
const DECAYS={'π⁺ → μ⁺ ν':[M_PI,M_MU,0,'μ⁺',7.8045],'K⁺ → μ⁺ ν':[493.677,M_MU,0,'μ⁺',3.711],'π⁰ → γ γ':[M_PI0,0,0,'γ'],'Λ → p π⁻':[1115.683,M_P,M_PI,'p'],'Z → μ⁺ μ⁻':[91187.9,M_MU,M_MU,'μ⁻'],'H → γ γ':[125130,0,0,'γ']};
const THRESH={'p p → p p π⁰':[M_P,M_P,[M_P,M_P,M_PI0]],'p p → p p p p̄':[M_P,M_P,[M_P,M_P,M_P,M_P]],'γ p → p π⁰':[0,M_P,[M_P,M_PI0]],'π⁻ p → K⁰ Λ':[M_PI,M_P,[497.611,1115.683]],'e⁺ e⁻(at rest) → μ⁺ μ⁻':[M_EL,M_EL,[M_MU,M_MU]]};
const unit=v=>Math.abs(v)>=1000?g4(v/1000)+' GeV':g4(v)+' MeV';
EXP.kinematics={first:1,how:'Choose a decay, give the parent some momentum and turn the decay angle. Check that energy and momentum add up every time.',
see:'Energy and momentum form one four-vector. Its “length”, the invariant mass, is the same for every observer. In the parent’s rest frame a two-body decay always gives the same momentum; motion of the parent then stretches the energies into a flat spread, if the parent has no preferred direction.',
tex:'E^2=p^2+m^2,\\quad p^*=\\frac{\\sqrt{(M^2-(m_1+m_2)^2)(M^2-(m_1-m_2)^2)}}{2M},\\quad T_{\\text{thr}}=\\frac{(\\sum m_f)^2-(m_a+m_b)^2}{2m_b}',
limit:'Exact special relativity for two bodies, in units with c = 1. It gives where energy can go, not how often: that needs the dynamics. The flat energy spread assumes decays with no preferred direction (right for spin-0 parents such as π and K, and for unpolarised samples of others). Detector resolution and energy loss are ignored. Masses: Particle Data Group, rounded.',
refs:[['Particle Data Group, review “Kinematics”','https://pdg.lbl.gov/2025/reviews/rpp2025-rev-kinematics.pdf']],
run(v,c){v.innerHTML='<canvas id="kv" style="aspect-ratio:2" role="img" aria-label="Momentum arrows in the rest frame and in the laboratory"></canvas><p class="cap">Left: parent at rest. Right: in the laboratory. Arrow length is momentum, on a separate scale in each half. Pink arrow: second particle. The other: first.</p><div id="kvo" aria-live="polite"></div><canvas id="kh" style="aspect-ratio:2.4" role="img" aria-label="Spread of laboratory energies"></canvas><p class="cap">Bars: 4000 simulated decays. Line: the flat prediction.</p><div id="kto"></div>';
c.innerHTML=`${dropdown('kd','Decay',Object.keys(DECAYS),'π⁺ → μ⁺ ν')}${slider('kp','Parent momentum, in parent masses',0,5,.1,1)}${slider('ka','Decay angle in the rest frame',0,180,1,60,'°')}<h3>Threshold energy</h3>${dropdown('kt','Reaction',Object.keys(THRESH),'p p → p p π⁰')}<div id="ktc"></div>`;
let d,hist=[],expect=0;
const calc=()=>{const[M,m1,m2,name,ctau]=DECAYS[$('#kd').value],P=+$('#kp').value*M,th=+$('#ka').value*Math.PI/180;d=decayInFlight(M,m1,m2,P,th);
const sum=d.one.map((x,i)=>x+d.two[i]),[lo,hi]=labRange(M,m1,m2,P);
$('#kvo').innerHTML=table('Four-momenta in the laboratory (MeV)',['Particle','Energy','pₓ','p_y','Invariant mass'],[['Parent',...d.parent.map(g4),g4(invariantMass([d.parent]))],['First ('+name+')',...d.one.map(g4),g4(m1)],['Second',...d.two.map(g4),g4(m2)],['Sum of the two',...sum.map(g4),g4(invariantMass([d.one,d.two]))]])+
`<dl class="spec"><dt>Momentum in the rest frame</dt><dd>${unit(d.p)}, the same for both</dd><dt>Energies in the rest frame</dt><dd>${unit(d.E1)} and ${unit(d.E2)}</dd><dt>γ of the parent</dt><dd>${g4(d.gamma)}</dd>${ctau?`<dt>Mean distance before decaying</dt><dd>${g4(decayLength(P,M,ctau))} m (cτ = ${ctau} m)</dd>`:''}<dt>Range of ${name} energies</dt><dd>${unit(lo)} to ${unit(hi)}</dd></dl>`;
/* fixed seed so the picture does not jump while the angle moves */
let s=12345;const rand=()=>(s=(s*48271)%2147483647)/2147483647,bins=new Array(24).fill(0),w=hi-lo;
if(w>1e-9)for(let i=0;i<4000;i++){const x=decayInFlight(M,m1,m2,P,Math.acos(2*rand()-1)).one[0];bins[Math.min(23,Math.max(0,Math.floor((x-lo)/w*24)))]++}
hist=bins;expect=4000/24;
const[ma,mb,fin]=THRESH[$('#kt').value],T=thresholdBeam(ma,mb,fin),need=fin.reduce((a,b)=>a+b,0);
$('#kto').innerHTML=`<dl class="spec"><dt>Total rest mass to make</dt><dd>${unit(need)}</dd><dt>Least beam kinetic energy, target at rest</dt><dd>${unit(T)}</dd><dt>Check: centre-of-mass energy there</dt><dd>${unit(rootS(ma,mb,T))}</dd><dt>Two beams head on, if equal masses</dt><dd>${ma==mb?unit(need/2-ma)+' of kinetic energy each':'not equal masses in this reaction'}</dd></dl>`;go()};
const go=redraw(()=>{if(!d)return;const[g,w,h]=cx($('#kv')),arrow=(ox,x,y,k,col)=>{const X=ox+x*k,Y=h/2-y*k,a=Math.atan2(Y-h/2,X-ox);g.strokeStyle=g.fillStyle=css(col);g.lineWidth=3;g.beginPath();g.moveTo(ox,h/2);g.lineTo(X,Y);g.stroke();g.beginPath();g.moveTo(X,Y);g.lineTo(X-9*Math.cos(a-.4),Y-9*Math.sin(a-.4));g.lineTo(X-9*Math.cos(a+.4),Y-9*Math.sin(a+.4));g.fill()};
const th=+$('#ka').value*Math.PI/180,R=Math.min(w/4,h/2)*.85,c1=[Math.cos(th),Math.sin(th)];arrow(w/4,c1[0],c1[1],R,'--cy');arrow(w/4,-c1[0],-c1[1],R,'--mg');
const big=Math.max(Math.hypot(d.one[1],d.one[2]),Math.hypot(d.two[1],d.two[2]),1e-9),ox=d.parent[1]>0?w*.56:w*.75,k=Math.min(R/big,(w-12-ox)/big);arrow(ox,d.one[1],d.one[2],k,'--cy');arrow(ox,d.two[1],d.two[2],k,'--mg');
g.strokeStyle=css('--ln');g.lineWidth=1;g.beginPath();g.moveTo(w/2,8);g.lineTo(w/2,h-8);g.stroke();
const M=DECAYS[$('#kd').value],[lo,hi]=labRange(M[0],M[1],M[2],+$('#kp').value*M[0]),H=$('#kh');
if(hi-lo>1e-9){const step=[];for(const b of hist)for(let i=0;i<10;i++)step.push(b);plot(H,{x0:lo,x1:hi,y1:expect*1.6,xlabel:`energy of ${M[3]} (MeV)`,series:[{data:step,color:'--vi',fill:true},{data:[expect,expect],color:'--cy'}]})}
else{const[q,a,b]=cx(H);q.fillStyle=css('--mut');q.textAlign='center';q.font='13px sans-serif';q.fillText('A parent at rest gives one single energy. Give it some momentum.',a/2,b/2)}});
$$('select',c).forEach(s=>s.onchange=calc);bind(['kp','ka'],calc)}};

/* ---------- mathematics playground ---------- */
/* accepts 2, -0.5, i, -i, 3i, 1+2i, 1 - i, and a comma as decimal point; returns null if it cannot read it */
function parseC(text){const s=String(text).replace(/\s+/g,'').replace(/−/g,'-').replace(/,/g,'.').replace(/j/g,'i');if(!s)return null;
  const terms=s.match(/[+-]?[^+-]+/g);if(!terms||terms.join('')!=s)return null;let re=0,im=0;
  for(const t of terms){const isI=t.endsWith('i'),body=isI?t.slice(0,-1):t,num=isI&&/^[+-]?$/.test(body)?Number(body+'1'):/^[+-]?(\d+\.?\d*|\.\d+)$/.test(body)?Number(body):NaN;if(!Number.isFinite(num))return null;isI?im+=num:re+=num}
  return[re,im]}
const showM=(A,cap)=>`<div class="scroll" tabindex="0" role="region" aria-label="${cap}"><table class="mx"><caption class="sm mut">${cap}</caption>${A.map(r=>`<tr>${r.map(a=>`<td>${show2(a)}</td>`).join('')}</tr>`).join('')}</table></div>`;
const vec=v=>`(${v.map(show2).join(', ')})`;
const MATS={'Pauli X':['0','1','1','0'],'Pauli Y':['0','-i','i','0'],'Pauli Z':['1','0','0','-1'],'Hadamard':['0.707107','0.707107','0.707107','-0.707107'],'Rotation by 45°':['0.707107','-0.707107','0.707107','0.707107'],'Not Hermitian':['1','2','0','3'],'Only one eigenvector':['1','1','0','1']};
const toM=t=>[[parseC(t[0]),parseC(t[1])],[parseC(t[2]),parseC(t[3])]];
const TOPIC_LAB={matrix:['lab-gates','Quantum gates are unitary matrices'],eigen:['lab-oscillator','Energy levels are eigenvalues'],hermitian:['lab-spin','Spin measurements use Hermitian operators'],fourier:['lab-slit','The slit pattern is a Fourier transform of the slits'],amplitude:['lab-slit','The double slit adds two amplitudes'],tensor:['lab-two','Two qubits live in a tensor product'],commutator:['lab-spin','Spin along different axes does not commute']};
EXP.math={first:1,how:'Pick a topic. Type your own numbers, such as 1+2i, or choose a ready-made matrix.',
see:'These are the tools underneath every experiment here. A state is a list of complex numbers, an operation is a matrix, a measurable quantity is a Hermitian matrix whose eigenvalues are the possible results, and two systems combine by a tensor product.',
tex:'A v=\\lambda v,\\quad A^\\dagger=A,\\quad (a\\otimes b)_{ij}=a_ib_j,\\quad [A,B]=AB-BA,\\quad \\Delta A\\,\\Delta B\\ge\\tfrac12|\\langle[A,B]\\rangle|',
limit:'Matrices here are 2×2. The Fourier transform uses 256 samples on a finite line, so very narrow or very wide packets are cut off or coarsely sampled, and a shape with a sharp jump would not give a settled spread.',
refs:[R_NC,['Griffiths and Schroeter, Introduction to Quantum Mechanics, 3rd ed. (2018), chapter 3 and appendix','https://doi.org/10.1017/9781316995433']],
run(v,c){const TOPICS_M=[['matrix','Complex matrices'],['eigen','Eigenvalues and eigenvectors'],['hermitian','Hermitian operators'],['fourier','Fourier transforms'],['amplitude','Probability amplitudes'],['tensor','Tensor products'],['commutator','Commutators']];
c.innerHTML=`${dropdown('mt','Topic',TOPICS_M,'matrix')}<div data-for="matrix eigen hermitian">${dropdown('mp','Ready-made matrix',Object.keys(MATS),'Pauli Y')}<div class="mgrid" role="group" aria-label="Matrix entries">${[0,1,2,3].map(i=>`<input type="text" id="m${i}" aria-label="Row ${(i>>1)+1}, column ${(i&1)+1}">`).join('')}</div></div>
<div data-for="matrix hermitian">${slider('mth','Vector angle θ',0,180,5,60,'°')}${slider('mph','Vector phase φ',0,355,5,0,'°')}</div>
<div data-for="fourier">${dropdown('fs','Shape',['gaussian','triangle','two humps'],'gaussian')}${slider('fw','Width',.4,2.5,.1,1)}${slider('fk','Average wave number k₀',0,8,.5,3)}</div>
<div data-for="amplitude">${slider('a1','Size of amplitude 1',0,1,.05,.6)}${slider('a2','Size of amplitude 2',0,1,.05,.6)}${slider('ap','Phase difference',0,360,5,0,'°')}</div>
<div data-for="tensor">${slider('t1','Angle of qubit a',0,180,5,90,'°')}${slider('t2','Angle of qubit b',0,180,5,0,'°')}<label class="ctl"><input type="checkbox" id="tc"> Then apply CNOT</label></div>
<div data-for="commutator">${dropdown('ca','A',['X','Y','Z','H'],'X')}${dropdown('cb','B',['X','Y','Z','H'],'Y')}${slider('cth','State angle θ',0,180,5,30,'°')}${slider('cph','State phase φ',0,355,5,0,'°')}</div>`;
let pics=[];
const calc=()=>{const t=$('#mt').value;$$('[data-for]',c).forEach(d=>d.hidden=!d.dataset.for.split(' ').includes(t));pics=[];
const link=`<p><a class="btn" href="#${TOPIC_LAB[t][0]}">${TOPIC_LAB[t][1]}</a></p>`;let h='';
const ang=(a,b)=>run(prepare(+$(a).value*Math.PI/180,b?+$(b).value*Math.PI/180:0),1);
if(['matrix','eigen','hermitian'].includes(t)){const A=toM([0,1,2,3].map(i=>$('#m'+i).value));
if(A.flat().some(x=>!x)){v.innerHTML='<p class="note">One entry cannot be read. Use forms such as 2, -0.5, i, 3i or 1+2i.</p>';return}
if(t=='matrix'){const s=ang('#mth','#mph'),w=mvec(A,s),len=Math.hypot(...w.map(zabs));h=showM(A,'Matrix A')+`<dl class="spec"><dt>Vector v</dt><dd>${vec(s)}</dd><dt>A v</dt><dd>${vec(w)}</dd><dt>Length of A v</dt><dd>${g4(len)}</dd><dt>Unitary (keeps every length)?</dt><dd>${isUnitary(A)?'Yes: it could be a quantum gate':'No: it cannot be a gate on its own'}</dd></dl>`}
else if(t=='eigen'){const e=eig2(A);h=showM(A,'Matrix A')+(e.defective?'<p class="note">The two eigenvalues coincide and there is only one eigenvector, so this matrix cannot be diagonalised.</p>':'')+table('Eigenvalues λ and unit eigenvectors v',['λ','v','Largest part of A v − λv'],e.values.slice(0,e.defective?1:2).map((l,i)=>{const w=mvec(A,e.vectors[i]);return[show2(l),vec(e.vectors[i]),Math.max(...w.map((x,k)=>zabs(zsub(x,zmul(l,e.vectors[i][k]))))).toExponential(1)]}))}
else{const H=isHermitian(A),e=eig2(A),s=ang('#mth','#mph'),mean=mvec(A,s).reduce((a,x,i)=>zadd(a,zmul(zconj(s[i]),x)),[0,0]),inner=e.vectors[0].reduce((a,x,i)=>zadd(a,zmul(zconj(x),e.vectors[1][i])),[0,0]);
h=showM(A,'Matrix A')+`<dl class="spec"><dt>Equal to its conjugate transpose?</dt><dd>${H?'Yes, Hermitian':'No, not Hermitian'}</dd><dt>Eigenvalues</dt><dd>${e.values.map(show2).join(' and ')}${H?', both real':''}</dd><dt>Overlap of the two eigenvectors</dt><dd>${g4(zabs(inner))}${H&&zabs(zsub(e.values[0],e.values[1]))>1e-9?' (orthogonal)':''}</dd><dt>⟨v|A|v⟩</dt><dd>${show2(mean)}${H?', a real average of measurement results':', which need not be real'}</dd></dl>`}}
else if(t=='fourier'){const f=packet($('#fs').value,+$('#fw').value,+$('#fk').value);h=`<canvas id="f1" style="aspect-ratio:2.6" role="img" aria-label="Probability in position"></canvas><p class="cap">Position: |ψ(x)|²</p><canvas id="f2" style="aspect-ratio:2.6" role="img" aria-label="Probability in wave number"></canvas><p class="cap">Wave number: |φ(k)|²</p><dl class="spec"><dt>Spread Δx</dt><dd>${g4(f.dx)}</dd><dt>Spread Δk</dt><dd>${g4(f.dk)}</dd><dt>Product Δx·Δk</dt><dd>${f.product.toFixed(3)} (never below 0.5; the Gaussian reaches it)</dd></dl>`;
pics=[['#f1',{x0:-10,x1:10,y1:Math.max(...f.px)*1.15,xlabel:'x',series:[{data:f.px.slice(64,193),color:'--cy',fill:true}]}],['#f2',{x0:-12,x1:12,y1:Math.max(...f.pk)*1.15,xlabel:'k',series:[{data:f.pk.filter((_,i)=>Math.abs(f.k[i])<=12.1),color:'--vi',fill:true}]}]]}
else if(t=='amplitude'){const a=+$('#a1').value,b=+$('#a2').value,p=+$('#ap').value,r=twoPaths(a,b,p*Math.PI/180),top=Math.max((a+b)**2,.1)*1.15;h=`<canvas id="f1" style="aspect-ratio:2.2" role="img" aria-label="Probability against phase difference"></canvas><p class="cap">Pink line: probabilities added. The other line: amplitudes added, then squared.</p><dl class="spec"><dt>a₁ + a₂</dt><dd>${show2(r.sum)}</dd><dt>|a₁ + a₂|²</dt><dd>${g4(r.coherent)}</dd><dt>|a₁|² + |a₂|²</dt><dd>${g4(r.incoherent)}</dd><dt>Interference term</dt><dd>${g4(r.coherent-r.incoherent)}</dd></dl><p class="sm mut">These are relative weights. A real experiment normalises them over all places the particle can arrive.</p>`;
pics=[['#f1',{x0:0,x1:360,y1:top,xlabel:'phase difference in degrees',series:[{y:x=>twoPaths(a,b,x*Math.PI/180).coherent,color:'--cy'},{y:()=>r.incoherent,color:'--mg'}],marks:[{x:p,y:r.coherent}]}]]}
else if(t=='tensor'){const a=ang('#t1'),b=ang('#t2');let s=tensor(a,b);if($('#tc').checked)s=cnot(s,0,1);const C2=concurrence(s);h=`<dl class="spec"><dt>Qubit a</dt><dd>${vec(a)}</dd><dt>Qubit b</dt><dd>${vec(b)}</dd></dl>`+stateTable(s,$('#tc').checked?'a ⊗ b after CNOT':'a ⊗ b: each amplitude is a product')+`<p class="out">Concurrence ${C2.toFixed(3)}: ${C2>1e-6?'no longer a product of two separate qubits, so entangled':'still a product state'}.</p>`}
else{const A=GATES[$('#ca').value],B=GATES[$('#cb').value],K=commutator(A,B),s=ang('#cth','#cph'),mean=M=>mvec(M,s).reduce((q,x,i)=>zadd(q,zmul(zconj(s[i]),x)),[0,0]),dev=M=>Math.sqrt(Math.max(0,mean(mmul(M,M))[0]-mean(M)[0]**2)),lhs=dev(A)*dev(B),rhs=zabs(mean(K))/2;
h=showM(K,'[A, B] = AB − BA')+`<dl class="spec"><dt>Do they commute?</dt><dd>${K.flat().every(x=>zabs(x)<1e-9)?'Yes: the order does not matter':'No: the order matters'}</dd><dt>ΔA ΔB in this state</dt><dd>${lhs.toFixed(3)}</dd><dt>½|⟨[A, B]⟩|</dt><dd>${rhs.toFixed(3)}</dd><dt>Uncertainty relation</dt><dd>${lhs>=rhs-1e-9?'holds':'violated'}${rhs<1e-9?' (the bound is zero for this state)':''}</dd></dl>`}
v.innerHTML=h+link;go()};
const go=redraw(()=>pics.forEach(([id,o])=>$(id)&&plot($(id),o)));
const preset=()=>MATS[$('#mp').value].forEach((x,i)=>$('#m'+i).value=x);preset();
$('#mt').onchange=calc;$('#mp').onchange=()=>{preset();calc()};['fs','ca','cb'].forEach(i=>$('#'+i).onchange=calc);$('#tc').onchange=calc;$$('.mgrid input',c).forEach(i=>i.oninput=calc);
bind(['mth','mph','fw','fk','a1','a2','ap','t1','t2','cth','cph'],calc)}};

/* ---------- adaptive practice ---------- */
const PREF={probability:['Born, “Zur Quantenmechanik der Stoßvorgänge” (1926)','https://doi.org/10.1007/BF01397477'],levels:['Griffiths and Schroeter, 3rd ed., chapter 2','https://doi.org/10.1017/9781316995433'],waves:['Davisson and Germer, Phys. Rev. 30, 705 (1927)','https://doi.org/10.1103/PhysRev.30.705'],qubits:R_NC,relativity:['Particle Data Group, “Kinematics”','https://pdg.lbl.gov/2025/reviews/rpp2025-rev-kinematics.pdf'],operators:['Griffiths and Schroeter, 3rd ed., chapters 3 and 4','https://doi.org/10.1017/9781316995433']};
ROUTES.practice=el=>{const state=()=>store.get('practice',{}),names=['','starter','standard','stretch'];let topic=Object.keys(TOPICS).sort((a,b)=>conceptMastery(state()[a])-conceptMastery(state()[b]))[0];
el.innerHTML=`<h2>Practice</h2><p class="mut">Numerical problems that get harder after two right answers in a row and easier after a miss. Most wrong choices are matched to the mistake that would produce them.</p>${dropdown('pt','Concept',Object.entries(TOPICS).map(([k,t])=>[k,t.name]),topic)}<div id="pq"></div><div id="pm"></div><div class="row"><a class="btn" href="#revise">Lesson revision</a><a class="btn" href="#progress">Your progress</a></div>`;
const board=()=>{const s=state();$('#pm').innerHTML=`<h3>Concept mastery</h3><ul class="meters">${Object.entries(TOPICS).map(([k,t])=>{const m=Math.round(conceptMastery(s[k])*100);return`<li><span>${t.name}</span><meter min="0" max="100" value="${m}" aria-label="${t.name} mastery"></meter><span>${m}%</span></li>`}).join('')}</ul>`};
const ask=(focus)=>{const lv=(state()[topic]||{level:1}).level,p=problem(topic,lv),T=TOPICS[topic],choices=shuffle(p.choices.map((x,i)=>i));
$('#pq').innerHTML=`<p class="sm mut">Level: ${names[lv]}</p><p><b>${p.q}</b></p>${choices.map(i=>`<button class="opt" data-k="${i}">${p.choices[i][0]}</button>`).join('')}<div aria-live="polite" class="why"></div>`;
if(focus)$('.opt',$('#pq')).focus();
$$('.opt',$('#pq')).forEach(b=>b.onclick=()=>{const[,ok,miss]=p.choices[+b.dataset.k],s=state();s[topic]=adapt(s[topic],ok);store.set('practice',s);
const found=store.get('mistakes',{});if(!ok&&miss)found[miss]=(found[miss]||0)+1;if(ok)for(const w of p.wrong)if(w[1]&&found[w[1]])found[w[1]]=Math.max(0,found[w[1]]-.5);store.set('mistakes',found);
$$('.opt',$('#pq')).forEach(o=>{o.disabled=true;if(p.choices[+o.dataset.k][1]){o.classList.add('ok');o.setAttribute('aria-label',o.textContent+' (correct answer)')}});if(!ok)b.classList.add('no');
$('.why',$('#pq')).innerHTML=`<p><b>${ok?'Correct.':'Not quite.'}</b> ${!ok&&miss?`${MISTAKES[miss][0]}. ${MISTAKES[miss][1]}`:''}</p><ol class="derive">${p.steps.map(x=>`<li>${x}</li>`).join('')}</ol><p class="sm">Reference: <a href="${PREF[topic][1]}" target="_blank" rel="noopener noreferrer">${PREF[topic][0]}</a></p><div class="row"><button class="main" id="pn2">Next problem</button><a class="btn" href="#lab-${T.lab}">Open the experiment</a></div>`;
board();$('#pn2').onclick=()=>ask(true);$('#pn2').focus()})};
$('#pt').onchange=e=>{topic=e.target.value;ask()};ask();board()};
