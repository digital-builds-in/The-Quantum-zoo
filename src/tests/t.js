const{chromium}=require('playwright'),fs=require('fs');
/* QZ=path/to/built.html; default is the file build.py writes */
const FILE=process.env.QZ||require('path').join(__dirname,'..','..','quantum-zoo-7.html');
async function open(b,vp,opts={}){const c=await b.newContext({viewport:vp,...opts});const p=await c.newPage();const errs=[],net=[];
p.on('pageerror',e=>errs.push((p.url().split('#')[1]||'')+' '+e.message));p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|GroupMarker/.test(m.text())&&errs.push((p.url().split('#')[1]||'')+' '+m.type()+' '+m.text().slice(0,160)));
await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith('http://q/')){const n=decodeURIComponent(new URL(u).pathname.slice(1)),dir=require('path').dirname(FILE);
if(n==='z.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(FILE)});
const f=require('path').join(dir,n);if(!fs.existsSync(f)){net.push(u);return r.abort()}return r.fulfill({contentType:n.endsWith('.js')?'text/javascript':n.endsWith('.woff2')?'font/woff2':'text/plain',body:fs.readFileSync(f),headers:{'access-control-allow-origin':'*'}})}net.push(u);return r.abort()});
await p.goto('http://q/z.html');return{p,c,errs,net}}
const launch=()=>chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const R=['home','atlas','quarks','leptons','bosons','hadrons','forces','standard-model','quantum-mechanics','quantum-computing','particle-physics','mathematics','reference','quarks-confinement','quarks-baryon','quarks-meson','quarks-colour','quarks-jets','leptons-muon','leptons-photon','leptons-neutral','leptons-beta','leptons-annihilation','bosons-higgs','quarks-beta','leptons-tau','atoms','lab','eq','academy','library','about','revise','progress','practice','graph','bogus','particle-nothing',
...['up','down','charm','strange','top','bottom','electron','muon','tau','electron-neutrino','muon-neutrino','tau-neutrino','photon','gluon','w','z','higgs'].map(x=>'particle-'+x),
...['slit','tunnel','oscillator','spin','entangle','collider','gates','reactions','feynman','two','teleport','algorithms','amplitude','ghz','noise','solver','kinematics','math'].map(x=>'lab-'+x),
...['schrodinger','born','heisenberg','debroglie','planck','energy','dirac','hamiltonian','commutator'].map(x=>'eq-'+x),
...['duality','superposition','interference','uncertainty','tunnel','measurement','spin','entangle','atoms','hilbert','operators','commutators','eigen','lagrangian','qft','advanced'].map(x=>'lesson-'+x)];
module.exports={open,launch,R};
