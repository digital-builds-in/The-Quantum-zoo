'use strict';
/* Quantum gates on the Bloch sphere, a conservation-law playground and a Feynman diagram builder. */
/* ---------- one qubit (the arithmetic is in quantum.js) ---------- */
const show2=z=>{const[re,im]=z.map(v=>Math.abs(v)<5e-4?0:v);return im==0?re.toFixed(3):re==0?im.toFixed(3)+'i':`${re.toFixed(3)} ${im<0?'−':'+'} ${Math.abs(im).toFixed(3)}i`};
/* runs a circuit once from |0⟩; 'M' is a measurement that collapses the state */
function runCircuit(ops,rand=Math.random){let q=ket(),results=[];for(const o of ops){if(o.g=='M'){const one=rand()<abs2(q[1]);q=one?[C(0),C(1)]:ket();results.push(one?1:0)}else q=applyGate(o.m,q)}return{q,results}}
LABS.push(['gates','Quantum gates','Build a one-qubit circuit and watch the Bloch sphere'],['reactions','Conservation playground','Which collisions and decays are allowed?'],['feynman','Feynman diagram builder','Join particles at Standard Model vertices']);
EXP.gates={how:'Press H, then Z, then H, and compare with pressing X. Add a measurement and run 1000 shots.',
see:'Every gate is a rotation of the Bloch sphere, so it can be undone. A measurement is different: it forces one of two answers and discards the rest of the state. Interference between gates is why H, Z, H does the same as X.',
tex:'|\\psi\'\\rangle=U|\\psi\\rangle,\\quad U^\\dagger U=I,\\qquad \\vec r=\\left(2\\,\\mathrm{Re}\\,\\alpha^*\\beta,\\;2\\,\\mathrm{Im}\\,\\alpha^*\\beta,\\;|\\alpha|^2-|\\beta|^2\\right)',
limit:'One ideal qubit with perfect gates and no noise. Entanglement needs two qubits: see the two-qubit laboratory.',
run(v,c){v.innerHTML='<div class="stage" id="st"></div><div class="stagebar" id="bar"></div><p class="cap">Bloch sphere. Top is |0⟩, bottom is |1⟩. The arrow is the current state.</p>';
c.innerHTML=`<div class="row" role="group" aria-label="Gates">${Object.keys(GATES).map(g=>`<button data-g="${g}">${g}</button>`).join('')}</div>${slider('angle','Rotation angle',-180,180,15,90,'°')}<div class="row" role="group" aria-label="Rotations">${['x','y','z'].map(a=>`<button data-rot="${a}">R${a}</button>`).join('')}</div>
<div class="row"><button class="main" id="meas">Measure</button><button id="undo">Undo</button><button id="reset">Reset</button></div><p class="sm" id="circ" aria-live="polite"></p><div class="out" id="o" aria-live="polite"></div><div class="row"><button id="shots">Run 1000 shots</button></div><div class="out" id="hist1"></div>`;
let ops=[],q=ket(),api,arrow;
const paint=()=>{const r=bloch(q),p0=abs2(q[0]);$('#circ').textContent='Circuit from |0⟩: '+(ops.map(o=>o.name).join(' → ')||'empty');
$('#o').innerHTML=`Amplitude of |0⟩: ${show2(q[0])}<br>Amplitude of |1⟩: ${show2(q[1])}<br>Chance of 0: ${(p0*100).toFixed(1)}%. Chance of 1: ${((1-p0)*100).toFixed(1)}%.<br>Bloch vector (${r.map(x=>(Math.abs(x)<5e-4?0:x).toFixed(3)).join(', ')})`;
if(api){arrow.setDirection(new api.T.Vector3(r[0],r[2],-r[1]).normalize());api.redraw()}else{const f=$('#flat');if(f)flat(f,r)}};
const flat=(cv,r)=>{const[g,w,h]=cx(cv),R=Math.min(w,h)*.38,X=w/2,Y=h/2;g.strokeStyle=css('--mut');g.beginPath();g.arc(X,Y,R,0,7);g.stroke();g.beginPath();g.ellipse(X,Y,R,R*.32,0,0,7);g.stroke();const px=X+R*(r[1]-r[0]*.45),py=Y-R*(r[2]-r[0]*.28);g.strokeStyle=g.fillStyle=css('--cy');g.lineWidth=3;g.beginPath();g.moveTo(X,Y);g.lineTo(px,py);g.stroke();g.beginPath();g.arc(px,py,6,0,7);g.fill();g.fillStyle=css('--ink');g.textAlign='center';g.fillText('|0⟩',X,Y-R-8);g.fillText('|1⟩',X,Y+R+18)};
const push=o=>{if(ops.length>=30)ops.shift();ops.push(o)};
const rebuild=()=>{q=ket();for(const o of ops)q=o.g=='M'?(o.res?[C(0),C(1)]:ket()):applyGate(o.m,q);$('#hist1').textContent='';paint()};
$$('[data-g]',c).forEach(b=>b.onclick=()=>{push({g:b.dataset.g,name:b.dataset.g,m:GATES[b.dataset.g]});q=applyGate(GATES[b.dataset.g],q);$('#hist1').textContent='';paint()});
bind(['angle'],()=>{});
$$('[data-rot]',c).forEach(b=>b.onclick=()=>{const a=+$('#angle').value,m=rotation(b.dataset.rot,a*Math.PI/180);push({g:'R',name:`R${b.dataset.rot}(${a}°)`,m});q=applyGate(m,q);$('#hist1').textContent='';paint()});
$('#meas').onclick=()=>{const one=Math.random()<abs2(q[1]);push({g:'M',res:one?1:0,name:`measure (got ${one?1:0})`});q=one?[C(0),C(1)]:ket();paint()};
$('#undo').onclick=()=>{ops.pop();rebuild()};$('#reset').onclick=()=>{ops=[];rebuild()};
$('#shots').onclick=()=>{let ones=0;for(let i=0;i<1000;i++){const{q:f}=runCircuit(ops);ones+=Math.random()<abs2(f[1])}$('#hist1').textContent=`1000 fresh runs, measured at the end: ${1000-ones} gave 0 and ${ones} gave 1.`};
paint();
stage3d($('#st'),a=>{api=a;const{T,world}=a;world.add(rimSphere(T,1.5,'#8fa2ff'));world.add(new T.LineSegments(new T.WireframeGeometry(new T.SphereGeometry(1.5,16,10)),new T.LineBasicMaterial({color:tint('#263060')})));axes(a,1.8);arrow=new T.ArrowHelper(new T.Vector3(0,1,0),new T.Vector3(),1.5,tint('#5ad1ee'),.25,.14);world.add(arrow);paint()},{dist:5.6,auto:false,fallback:h=>{h.innerHTML='<canvas id="flat" style="height:100%;border:0" role="img" aria-label="Flat drawing of the Bloch sphere"></canvas>';paint();onPaint(paint)}}).then(a=>{if(a){stagebar($('#bar'),a);paint()}})}};
const PRESETS=[['Neutron decay',['n'],['p','e-','ave']],['Proton decay',['p'],['e+','pi0']],['Muon to electron and light',['mu-'],['e-','g']],['Ordinary muon decay',['mu-'],['e-','ave','vm']],['Neutral pion to light',['pi0'],['g','g']],['Electrons to muons',['e-','e+'],['mu-','mu+'],1],['Make a Higgs',['e-','e+'],['H'],125.13],['Lambda decay',['L0'],['p','pi-']],['Make a pion',['p','p'],['p','p','pi0'],2.1],['Counts balance, still forbidden',['pi0'],['g','g','g']]];
EXP.reactions={how:'Pick an example, or choose your own particles before and after. One starting particle is a decay; two is a collision.',
see:'Each rule here is a necessary condition: break one and the process does not happen. Keeping all of them is not enough to prove that it does. Other laws, and the strength of the forces, still have a say.',
tex:'\\sum Q_{\\text{before}}=\\sum Q_{\\text{after}},\\qquad \\sqrt{s}\\ge\\sum m_{\\text{products}}c^2',
limit:'Checks charge, baryon number, the three lepton numbers, fermion parity (which follows from angular momentum conservation but does not replace it), energy and strangeness. The energy test compares the centre-of-mass energy, or the parent’s rest energy, with the sum of the product rest masses. That is a necessary condition only: it is not the beam energy needed on a fixed target (see the kinematics laboratory), it says nothing about how often the process happens, and just above threshold it is usually very rare, and broad resonances blur the edge. It does not check parity, charge conjugation, colour or how likely a process is. Neutrino oscillations do change individual lepton numbers over long distances; no such change has been seen in decays such as muon to electron and photon. No decay of the proton has ever been observed. Particle masses: Particle Data Group and CODATA, listed on the reference page.',
run(v,c){const opts=(sel,empty)=>(empty?'<option value="">(none)</option>':'')+Object.values(PART).map(p=>`<option value="${p.key}" ${p.key==sel?'selected':''}>${p.sym} ${p.name}</option>`).join('');
let before=['n'],after=['p','e-','ave'],root=1;
v.innerHTML='<div class="out" id="rx"></div><div class="scroll" tabindex="0" role="region" aria-label="Conservation checks"><table id="rt"></table></div>';
/* energy-momentum figures that go with the chosen reaction */
const kinematics=r=>{const A=before.map(k=>PART[k]),B=after.map(k=>PART[k]),fin=B.map(p=>p.m),e=x=>x>=1000?+(x/1000).toPrecision(4)+' GeV':+x.toPrecision(4)+' MeV',
  lead=r.verdict=='open'?'':'This process is not allowed. Energy and momentum on their own would give: ';
if(A.length==1&&B.length==2){const d=twoBody(A[0].m,fin[0],fin[1]);return d&&d.p>0?`<p class="sm">${lead}Two-body decay at rest: each product leaves with momentum ${e(d.p)}. Their energies, ${e(d.E1)} and ${e(d.E2)}, add to the parent’s ${e(A[0].m)}. The momenta point opposite ways, so the total stays zero. <a href="#lab-kinematics">Put the parent in motion</a></p>`:''}
if(A.length==1&&B.length>2&&r.verdict=='open')return`<p class="sm">With ${B.length} products the energy is shared in a continuous range, not fixed values.</p>`;
if(A.length==2&&B.length>1){/* the target must be something that can sit at rest */
  const[beam,target]=A[1].m>0?A:[A[1],A[0]],need=fin.reduce((a,b)=>a+b,0);
  if(!(target.m>0))return need>0?`<p class="sm">${lead}Neither incoming particle can be at rest. The centre-of-mass energy must be at least ${e(need)}.</p>`:'';
  const T=thresholdBeam(beam.m,target.m,fin);return T>0?`<p class="sm">${lead}Relativistic threshold: with the ${target.name} at rest, the ${beam.name} beam needs at least ${e(T)} of ${beam.m>0?'kinetic ':''}energy (centre-of-mass energy ${e(rootS(beam.m,target.m,T))}).</p>`:''}
return''};
const paint=()=>{const r=checkReaction(before,after,root);$('#rx').innerHTML=`<p class="fx">${before.map(k=>PART[k].sym).join(' + ')} → ${after.map(k=>PART[k].sym).join(' + ')}</p><p><b>${r.verdict=='open'?'Not ruled out by these checks.':r.verdict=='excluded'?'Passes these checks, yet forbidden by another law.':'Forbidden: a necessary condition fails.'}</b> ${r.extra.join(' ')}</p>`+kinematics(r);
$('#rt').innerHTML='<tr><th>Rule</th><th>Before</th><th>After</th><th>Result</th></tr>'+r.rows.map(x=>`<tr class="${x[3]?'':'bad'}"><th>${x[0]}</th><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]?'✓ kept':'✗ broken'}${x[4]?`<br><span class="sm mut">${x[4]}</span>`:''}</td></tr>`).join('')};
const controls=()=>{const col=(label,list,id,min,max)=>Array.from({length:max},(_,i)=>`<label class="ctl" for="${id}${i}">${label} ${i+1}<select id="${id}${i}">${opts(list[i],i>=min)}</select></label>`).join('');
c.innerHTML=`<label class="ctl" for="preset">Example<select id="preset"><option value="">Choose…</option>${PRESETS.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('')}</select></label>${col('Before',before,'b',1,2)}${col('After',after,'a',1,4)}<div id="rootw">${slider('root','Collision energy (centre of mass)',0,300,.001,root,' GeV')}</div>`;
$('#rootw').hidden=before.length==1;$('#root').oninput=e=>{root=+e.target.value;$('#rooto').textContent=root.toFixed(3)+' GeV';paint()};
$('#preset').onchange=e=>{const p=PRESETS[e.target.value];if(!p)return;before=[...p[1]];after=[...p[2]];root=p[3]||root;controls();paint();$('#preset').focus()};
$$('select:not(#preset)',c).forEach(s=>s.onchange=()=>{const read=(id,n)=>Array.from({length:n},(_,i)=>$('#'+id+i).value).filter(Boolean);before=read('b',2);after=read('a',4);$('#rootw').hidden=before.length==1;paint()})};
controls();paint()}};
/* ---------- Feynman diagrams (vertex rules are in physics.js) ---------- */
const DIAGRAMS=[['Electrons to muons',[['i1','v1','e'],['i2','v1','e~'],['v1','v2','a'],['v2','o1','mu'],['v2','o2','mu~']]],['Muon decay',[['i1','v1','mu'],['v1','o1','vm'],['v1','v2','W-'],['v2','o2','e'],['v2','o3','ve~']]],['Beta decay of a quark',[['i1','v1','d'],['v1','o1','u'],['v1','v2','W-'],['v2','o2','e'],['v2','o3','ve~']]],['Light scattering off an electron',[['i1','v1','e'],['i2','v1','a'],['v1','v2','e'],['v2','o1','e'],['v2','o2','a']]],['Higgs to light through a top loop',[['i1','v1','H'],['v1','v2','t'],['v2','v3','t'],['v3','v1','t'],['v2','o1','a'],['v3','o2','a']]],['A forbidden one: light meeting neutrinos',[['i1','v1','ve'],['i2','v1','ve~'],['v1','v2','a'],['v2','o1','e'],['v2','o2','e~']]]];
function place(lines){const names=[...new Set(lines.flatMap(l=>[l[0],l[1]]))],p={},col=t=>names.filter(n=>n[0]==t).sort();
for(const[t,x]of[['i',60],['o',540]])col(t).forEach((n,i,a)=>p[n]=[x,40+(i+.5)*280/a.length]);
const vs=col('v');vs.forEach((n,i)=>p[n]=[200+200*(vs.length<2?.5:i/(vs.length-1)),180+(vs.length>2?Math.sin(i*2.6)*90:0)]);
for(let s=0;s<60;s++)for(const v of vs){const near=lines.filter(l=>l[0]==v||l[1]==v).map(l=>p[l[0]==v?l[1]:l[0]]);if(!near.length)continue;const other=vs.filter(w=>w!=v);let x=near.reduce((a,b)=>a+b[0],0)/near.length,y=near.reduce((a,b)=>a+b[1],0)/near.length;for(const w of other){const dx=p[v][0]-p[w][0],dy=p[v][1]-p[w][1],d=Math.hypot(dx,dy)||1;if(d<110){x+=dx/d*(110-d)+(d<2?30:0);y+=dy/d*(110-d)}}p[v]=[Math.max(150,Math.min(450,(p[v][0]+x)/2)),Math.max(40,Math.min(320,(p[v][1]+y)/2))]}
return p}
function drawDiagram(lines){const p=place(lines),used={};let out='';
for(const[a,b,f]of lines){const F=FIELD[f],k=[a,b].sort().join(),n=used[k]=(used[k]??-1)+1,A=p[a],B=p[b],dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1,bend=n?(n%2?1:-1)*Math.ceil(n/2)*46:0,sx=-dy/len,sy=dx/len,side=a<b?1:-1;
const at=t=>[A[0]+dx*t+sx*side*bend*Math.sin(Math.PI*t),A[1]+dy*t+sy*side*bend*Math.sin(Math.PI*t)],steps=F.style=='solid'||F.style=='dash'?24:Math.round(len/2);let d='';
for(let i=0;i<=steps;i++){const t=i/steps,[x,y]=at(t),w=F.style=='wave'?Math.sin(t*len/22*6.283)*6:F.style=='coil'?Math.sin(t*len/16*6.283)*8:0,u=F.style=='coil'?(Math.cos(t*len/16*6.283)-1)*6:0;d+=(i?'L':'M')+(x+sx*w+dx/len*u).toFixed(1)+' '+(y+sy*w+dy/len*u).toFixed(1)}
out+=`<path d="${d}" class="${F.style}"/>`;
if(F.style=='solid'){const m=at(.55),q=at(F.isAnti?.45:.65),ux=q[0]-m[0],uy=q[1]-m[1],l=Math.hypot(ux,uy)||1;out+=`<path class="arrow" d="M${m[0]+ux/l*9} ${m[1]+uy/l*9}L${m[0]-uy/l*7} ${m[1]+ux/l*7}L${m[0]+uy/l*7} ${m[1]-ux/l*7}Z"/>`}
const m=at(.5);out+=`<text x="${m[0]+sx*19}" y="${m[1]+sy*19+5}">${F.sym}</text>`}
for(const n in p)out+=n[0]=='v'?`<circle cx="${p[n][0]}" cy="${p[n][1]}" r="6"/><text class="pt" x="${p[n][0]}" y="${p[n][1]+22}">${n.toUpperCase()}</text>`:`<text class="pt" x="${p[n][0]+(n[0]=='i'?-28:28)}" y="${p[n][1]+4}">${n[0]=='i'?'In':'Out'} ${n.slice(1)}</text>`;
return out}
/* the ingredients of the drawn diagram. This lists factors; it does not calculate an amplitude. */
function ingredients(lines){const pts={};for(const[a,b,f]of lines){(pts[a]??=[]).push(FIELD[f].bar);(pts[b]??=[]).push(f)}
const vs=Object.keys(pts).filter(n=>n[0]=='v').sort(),rows=vs.map(n=>[n,pts[n],vertexCoupling(pts[n])]),inner=lines.filter(l=>l[0][0]=='v'&&l[1][0]=='v'),order=vs.reduce((s,n)=>s+pts[n].length-2,0),loops=lines.length-Object.keys(pts).length+1;
return`<h3>Couplings at each vertex</h3><dl class="spec">${rows.map(([n,l,k])=>`<dt>${n.toUpperCase()}: ${l.map(x=>FIELD[x].sym).join(' ')}</dt><dd>${k?`${k.formula} ≈ ${k.value}${k.note?`<br><span class="sm mut">${k.note}</span>`:''}`:'Not tabulated'}</dd>`).join('')}</dl>
<h3>Propagators for internal lines</h3>${inner.length?`<ul class="list">${inner.map(([a,b,f])=>{const p=propagator(f);return`<li>${FIELD[f].sym} from ${a.toUpperCase()} to ${b.toUpperCase()}: ${p.name} propagator<div class="eq" tabindex="0" data-tex="${p.tex}"></div><span class="sm mut">${p.text}</span></li>`}).join('')}</ul>`:'<p class="sm mut">No internal lines.</p>'}
<p class="note">Coupling order: the amplitude carries ${order} power${order>1?'s':''} of coupling strength, so a rate carries ${2*order}. ${loops>0?`With ${loops} loop${loops>1?'s':''}, the momentum going round must also be integrated over.`:''} This is bookkeeping, not an amplitude calculation.</p>`}
EXP.feynman={how:'Load an example, check each vertex, then remove a line or add your own. Time runs from left to right.',
see:'Each line is a particle and each dot an interaction. Only certain sets of particles can meet at a dot. A diagram is one term in a calculation, not a picture of paths through space.',
tex:'\\mathcal{M}\\;\\propto\\;\\prod_{\\text{vertices}}(\\text{coupling})\\times\\prod_{\\text{internal lines}}(\\text{propagator})',
limit:'Checks each vertex against the Standard Model list, whether the drawing is connected, and counts its loops. It does not check whether there is enough energy, compute any amplitude or probability, or include ghost fields used in real calculations. The couplings and propagators listed are the ingredients only; momenta, spins and loop integrals are missing. Neutrino masses are ignored.',
run(v,c){let lines=DIAGRAMS[0][1].map(l=>[...l]);
v.innerHTML='<svg id="fd" viewBox="0 0 600 360" role="img" aria-label="Feynman diagram"></svg><div class="out" id="o" aria-live="polite"></div><div id="ing"></div><p><a class="btn" href="#lab-amplitude">See two worked rate calculations</a></p>';
const POINTS=(t,n)=>Array.from({length:n},(_,i)=>`<option value="${t}${i+1}">${t=='i'?'In':t=='o'?'Out':'Vertex'} ${i+1}</option>`).join('');
c.innerHTML=`<label class="ctl" for="ex1">Example<select id="ex1">${DIAGRAMS.map((d,i)=>`<option value="${i}">${d[0]}</option>`).join('')}</select></label><label class="ctl" for="pf">Particle<select id="pf">${Object.values(FIELD).map(f=>`<option value="${f.k}">${f.sym}</option>`).join('')}</select></label><label class="ctl" for="pa">From<select id="pa">${POINTS('i',4)}${POINTS('v',6)}</select></label><label class="ctl" for="pb">To<select id="pb">${POINTS('v',6)}${POINTS('o',4)}</select></label><div class="row"><button class="main" id="add">Add line</button><button id="clr">Clear</button></div><ul class="lines" id="ll" aria-label="Lines in the diagram"></ul>`;
const paint=msg=>{const r=checkDiagram(lines);$('#fd').innerHTML=drawDiagram(lines);$('#fd').setAttribute('aria-label',`Feynman diagram with ${lines.length} lines`);
$('#ll').innerHTML=lines.map((l,i)=>`<li><span>${FIELD[l[2]].sym}: ${l[0].toUpperCase()} → ${l[1].toUpperCase()}</span><button data-del="${i}" aria-label="Remove line ${i+1}">Remove</button></li>`).join('');
$('#o').innerHTML=(msg?`<p>${msg}</p>`:'')+(lines.length?`<p><b>${r.ok?'Every vertex is allowed.':'Not a valid diagram yet.'}</b> ${r.connected?`${r.loops?r.loops+' loop'+(r.loops>1?'s':''):'Tree level (no loops)'}.`:'The pieces are not all connected.'}</p><ul>${r.rows.map(x=>`<li>${x[2]?'✓':'✗'} ${x[0].toUpperCase()}${x[1]?' ('+x[1]+' incoming)':''}: ${x[3]}</li>`).join('')}</ul>`:'<p>Add a line to begin.</p>');
$('#ing').innerHTML=lines.length&&r.ok?ingredients(lines):'<p class="sm mut">Couplings and propagators appear when every vertex is allowed.</p>';
typeset($('#ing'));
$$('[data-del]').forEach(b=>b.onclick=()=>{lines.splice(+b.dataset.del,1);paint();$('#add').focus()})};
$('#ex1').onchange=e=>{lines=DIAGRAMS[e.target.value][1].map(l=>[...l]);paint()};
$('#add').onclick=()=>{const a=$('#pa').value,b=$('#pb').value;if(a==b)return paint('Choose two different points.');if(lines.length>=14)return paint('That is enough lines for this builder.');if(lines.some(l=>[l[0],l[1]].includes(a)&&a[0]!='v')||lines.some(l=>[l[0],l[1]].includes(b)&&b[0]!='v'))return paint('An outside point can hold only one line.');lines.push([a,b,$('#pf').value]);paint()};
$('#clr').onclick=()=>{lines=[];paint()};paint()}};
