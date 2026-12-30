/* independent checks of js/flavour.js and the generated hadron table: conservation laws, analytic limits and a separate matrix calculation */
const test=require('node:test'),assert=require('node:assert'),{execFileSync}=require('child_process');
const F=require('../js/flavour.js'),{HADRONS}=require('../js/data-hadrons.js');
const near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e,`${a} vs ${b}`);
test('PMNS matrix is unitary',()=>{const U=F.pmns();for(let a=0;a<3;a++)for(let b=0;b<3;b++){let re=0,im=0;for(let i=0;i<3;i++){const x=U[a][i],y=U[b][i];re+=x[0]*y[0]+x[1]*y[1];im+=x[1]*y[0]-x[0]*y[1]}near(re,a==b?1:0);near(im,0)}});
test('oscillation probabilities: add to one, start pure, CPT symmetric',()=>{for(const[L,E]of[[0,1],[1.7,.004],[295,.6],[180,.003],[12000,5]])for(const anti of[false,true])for(let a=0;a<3;a++){let s=0;for(let b=0;b<3;b++){const p=F.oscillate(a,b,L,E,anti);s+=p;if(!L)near(p,a==b?1:0);near(p,F.oscillate(b,a,L,E,!anti))}near(s,1)}});
test('oscillation matches the two-flavour formula when the third mixing is switched off',()=>{const p={s12:.3,s23:0,s13:0,delta:0,dm21:7.5e-5,dm31:2.5e-3};for(const[L,E]of[[50,.003],[180,.004],[1000,.02]])near(F.oscillate(0,0,L,E,false,p),1-4*.3*.7*Math.sin(1.26693268*p.dm21*L/E)**2,1e-8)});
test('oscillation agrees with a matrix exponential computed separately in NumPy',()=>{const py=`
import numpy as np,json
s12,s23,s13,d=.308,.470,.02215,np.radians(212)
a,b,c=np.arcsin(np.sqrt([s12,s23,s13]))
R23=np.array([[1,0,0],[0,np.cos(b),np.sin(b)],[0,-np.sin(b),np.cos(b)]])
R13=np.array([[np.cos(c),0,np.sin(c)*np.exp(-1j*d)],[0,1,0],[-np.sin(c)*np.exp(1j*d),0,np.cos(c)]])
R12=np.array([[np.cos(a),np.sin(a),0],[-np.sin(a),np.cos(a),0],[0,0,1]])
U=R23@R13@R12
hbarc=197.3269804e-9  # eV m
out=[]
for L,E,anti in [(295,.6,False),(295,.6,True),(1300,2.5,False),(1.7,.004,True)]:
    V=U.conj() if anti else U
    H=V@np.diag([0,7.49e-5,2.513e-3])@V.conj().T/(2*E*1e9)   # eV
    w,v=np.linalg.eigh(H); S=v@np.diag(np.exp(-1j*w*L*1000/hbarc))@v.conj().T
    out.append([L,E,anti,(np.abs(S)**2).T.tolist()])
print(json.dumps(out))`;
  for(const[L,E,anti,P]of JSON.parse(execFileSync('python3',['-c',py])))for(let a=0;a<3;a++)for(let b=0;b<3;b++)near(F.oscillate(a,b,L,E,anti),P[a][b],2e-6)});
test('every tau channel conserves charge and each lepton number',()=>{for(const m of F.TAU_MODES){assert.deepStrictEqual(F.totals(m.out),F.totals(['τ⁻']),m.id);assert.deepStrictEqual(F.totals(['ντ',...m.w]),F.totals(['τ⁻']),m.id)}assert.ok(F.TAU_MODES.reduce((s,m)=>s+m.br,0)<100)});
test('muon decay, beta decay and annihilation conserve quantum numbers',()=>{for(const[a,b]of[[['μ⁻'],['νμ','e⁻','ν̄e']],[['μ⁻'],['νμ','W⁻']],[['u','d','d'],['u','u','d','e⁻','ν̄e']],[['d'],['u','W⁻']],[['e⁻','e⁺'],['γ','γ']],[['e⁻','e⁺'],['u','ū']],[['νμ','e⁻'],['νμ','e⁻']]])assert.deepStrictEqual(F.totals(a),F.totals(b),a+' -> '+b)});
test('quark string: force tends to the string tension, energy stops rising at breaking',()=>{near((F.cornell(10.001)-F.cornell(10))/.001,910,1);assert.ok(F.stringEnergy(1)>F.stringEnergy(.5));near(F.stringEnergy(1.3),F.stringEnergy(3));assert.ok(F.tonnesForce>14&&F.tonnesForce<16)});
test('every hadron charge equals the sum of its quark charges',()=>{const q={u:2,c:2,d:-1,s:-1,b:-1,U:-2,C:-2,D:1,S:1,B:1};for(const h of HADRONS){const parts=h.q.split(' ');for(const p of parts){assert.strictEqual(p.length,h.kind=='baryon'?3:2,h.name);near([...p].reduce((s,c)=>s+q[c],0)/3,h.charge)}assert.ok(h.mass>100&&h.mass<10000)}});
