'use strict';
/* Numerical quantum mechanics and small linear algebra. No page code, so it can be tested on its own
   (tests/unit.test.js) and against NumPy/SciPy (tests/reference.py). Units here: ħ = m = 1. */

/* ---------- bound states by finite differences ----------
   −½ψ'' + Vψ = Eψ on [a, b] with ψ = 0 at both ends, N interior points. The second difference turns this into a
   symmetric tridiagonal matrix. Its error shrinks like h², h being the grid spacing. */
function hamiltonian(V,a,b,N){const h=(b-a)/(N+1),x=new Float64Array(N),d=new Float64Array(N);for(let i=0;i<N;i++){x[i]=a+(i+1)*h;d[i]=1/(h*h)+V(x[i],h)}return{h,x,d,off:-.5/(h*h)}}
/* Sturm sequence: the number of eigenvalues below E */
function countBelow({d,off},E){let n=0,q=1;for(let i=0;i<d.length;i++){q=d[i]-E-(i?off*off/q:0);if(q==0)q=1e-30;if(q<0)n++}return n}
/* k-th eigenvalue (k = 0 is the ground state) by bisection */
function eigenvalue(H,k){let lo=Infinity,hi=-Infinity;for(const v of H.d){lo=Math.min(lo,v+2*H.off);hi=Math.max(hi,v-2*H.off)}
  for(let i=0;i<100&&hi-lo>1e-11*Math.max(1,Math.abs(lo));i++){const mid=(lo+hi)/2;countBelow(H,mid)>k?hi=mid:lo=mid}return(lo+hi)/2}
/* its eigenvector by inverse iteration, normalised so that Σ ψ² h = 1 */
function eigenvector(H,E){const{d,off,h}=H,n=d.length,shift=E+1e-9*Math.max(1,Math.abs(E));let v=Float64Array.from({length:n},(_,i)=>1+Math.sin(i*1.7)*.3);
  for(let it=0;it<4;it++){const c=new Float64Array(n),y=new Float64Array(n);let den=d[0]-shift;c[0]=off/den;y[0]=v[0]/den;
    for(let i=1;i<n;i++){den=d[i]-shift-off*c[i-1];if(Math.abs(den)<1e-300)den=1e-300;c[i]=off/den;y[i]=(v[i]-off*y[i-1])/den}
    for(let i=n-2;i>=0;i--)y[i]-=c[i]*y[i+1];const norm=Math.sqrt(y.reduce((s,a)=>s+a*a,0)*h);v=y.map(a=>a/norm)}
  const first=v.find(a=>Math.abs(a)>.02);return first<0?v.map(a=>-a):v}

/* exact results to compare with */
const wellExact=(n,L)=>(n+1)**2*Math.PI**2/(2*L*L);
const oscillatorExact=(n,w)=>w*(n+.5);
/* finite square well of depth V0 and half-width a: energies measured from the bottom of the well.
   With z = a√(2E) and z0 = a√(2V0): z tan z = √(z0² − z²) for even states, −z cot z = the same for odd ones. */
function finiteExact(V0,a){const z0=a*Math.sqrt(2*V0),out=[];
  for(let n=0;n*Math.PI/2<z0;n++){let lo=n*Math.PI/2+1e-12,hi=Math.min((n+1)*Math.PI/2,z0)-1e-12;
    const f=z=>(n%2?-z/Math.tan(z):z*Math.tan(z))-Math.sqrt(Math.max(0,z0*z0-z*z));
    for(let i=0;i<100;i++){const mid=(lo+hi)/2;f(mid)>0?hi=mid:lo=mid}out.push(((lo+hi)/2/a)**2/2)}
  return out}
/* the potential averaged over one grid cell, so that a wall falling between points is still placed correctly */
const finiteWell=(V0,a)=>(x,h)=>V0*(1-Math.max(0,Math.min(x+h/2,a)-Math.max(x-h/2,-a))/h);

/* the four bound-state problems offered by the solver: potential, box and exact energies */
function boundProblem(kind,{V0=10,a=1,L=1,w=1}={}){
  if(kind=='well')return{V:()=>0,a:0,b:L,exact:n=>wellExact(n,L),count:Infinity};
  if(kind=='finite'){const e=finiteExact(V0,a),kappa=Math.sqrt(2*Math.max(1e-3,V0-e[Math.min(3,e.length-1)])),pad=Math.min(40,Math.max(4*a,12/kappa));return{V:finiteWell(V0,a),a:-a-pad,b:a+pad,exact:n=>e[n],count:e.length}}
  const R=9/Math.sqrt(w);return{V:x=>w*w*x*x/2,a:-R,b:R,exact:n=>oscillatorExact(n,w),count:Infinity}}
function solve(kind,opts,N,levels){const p=boundProblem(kind,opts),H=hamiltonian(p.V,p.a,p.b,N);
  return{problem:p,H,levels:Array.from({length:Math.min(levels,p.count)},(_,n)=>{const E=eigenvalue(H,n),exact=p.exact(n);return{n,E,exact,error:Math.abs(E-exact)/exact}})}}

/* ---------- tunnelling through a rectangular barrier ---------- */
/* exact transmission probability */
function barrierExact(E,V0,a){if(Math.abs(E-V0)<1e-9)return 1/(1+V0*a*a/2);const q=Math.sqrt(2*Math.abs(V0-E)),s=E<V0?Math.sinh(q*a):Math.sin(q*a);return 1/(1+V0*V0*s*s/(4*E*Math.abs(V0-E)))}
/* numerical: integrate ψ'' = 2(V0 − E)ψ backwards across the barrier with fourth-order Runge-Kutta, starting from a pure
   outgoing wave, then read off the incoming amplitude */
function barrierNumeric(E,V0,a,steps){const k=Math.sqrt(2*E),g=2*(V0-E),h=-a/steps;
  /* state [Re ψ, Im ψ, Re ψ', Im ψ'] */
  let y=[1,0,0,k];const f=s=>[s[2],s[3],g*s[0],g*s[1]],add=(s,d,t)=>s.map((v,i)=>v+d[i]*t);
  for(let i=0;i<steps;i++){const k1=f(y),k2=f(add(y,k1,h/2)),k3=f(add(y,k2,h/2)),k4=f(add(y,k3,h));y=y.map((v,j)=>v+h/6*(k1[j]+2*k2[j]+2*k3[j]+k4[j]))}
  const re=(y[0]+y[3]/k)/2,im=(y[1]-y[2]/k)/2;return 1/(re*re+im*im)}

/* ---------- Fourier transform ---------- */
/* a packet sampled on N points of spacing dx; returns the probability in each wave number, lowest first */
function dft(re,im){const N=re.length,outR=new Float64Array(N),outI=new Float64Array(N);
  for(let m=0;m<N;m++){const k=m-N/2;let r=0,i=0;for(let j=0;j<N;j++){const t=-2*Math.PI*k*j/N,c=Math.cos(t),s=Math.sin(t);r+=re[j]*c-im[j]*s;i+=re[j]*s+im[j]*c}outR[m]=r/Math.sqrt(N);outI[m]=i/Math.sqrt(N)}
  return{re:outR,im:outI}}
const spread=(x,p)=>{const t=p.reduce((s,v)=>s+v,0),mean=p.reduce((s,v,i)=>s+v*x[i],0)/t;return Math.sqrt(p.reduce((s,v,i)=>s+v*(x[i]-mean)**2,0)/t)};
/* position and wave-number spreads of a packet of a chosen shape */
function packet(shape,width,k0,N=256,L=40){const dx=L/N,x=Array.from({length:N},(_,i)=>(i-N/2)*dx),
  f={gaussian:u=>Math.exp(-u*u/(4*width*width)),triangle:u=>Math.max(0,1-Math.abs(u)/(2.5*width)),'two humps':u=>Math.exp(-((u-2*width)**2)/(2*width*width))+Math.exp(-((u+2*width)**2)/(2*width*width))}[shape],
  re=x.map(u=>f(u)*Math.cos(k0*u)),im=x.map(u=>f(u)*Math.sin(k0*u)),F=dft(re,im),k=x.map((_,i)=>(i-N/2)*2*Math.PI/L),
  px=re.map((r,i)=>r*r+im[i]*im[i]),pk=Array.from(F.re,(r,i)=>r*r+F.im[i]**2),nx=px.reduce((s,v)=>s+v,0),nk=pk.reduce((s,v)=>s+v,0),dX=spread(x,px),dK=spread(k,pk);
  return{x,k,px:px.map(v=>v/nx/dx),pk:pk.map(v=>v/nk/(2*Math.PI/L)),dx:dX,dk:dK,product:dX*dK}}

/* ---------- 2×2 complex matrices. Numbers are [real, imaginary]. ---------- */
const z=(a,b=0)=>[a,b],zadd=(a,b)=>[a[0]+b[0],a[1]+b[1]],zsub=(a,b)=>[a[0]-b[0],a[1]-b[1]],zmul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],zabs=a=>Math.hypot(a[0],a[1]),zconj=a=>[a[0],-a[1]];
const zsqrt=a=>{const r=zabs(a);return[Math.sqrt((r+a[0])/2),(a[1]<0?-1:1)*Math.sqrt(Math.max(0,(r-a[0])/2))]};
const mmul=(A,B)=>A.map(r=>B[0].map((_,j)=>r.reduce((s,v,k)=>zadd(s,zmul(v,B[k][j])),z(0))));
const mvec=(A,v)=>A.map(r=>r.reduce((s,a,k)=>zadd(s,zmul(a,v[k])),z(0)));
const commutator=(A,B)=>{const x=mmul(A,B),y=mmul(B,A);return x.map((r,i)=>r.map((v,j)=>zsub(v,y[i][j])))};
/* tolerance 1e-5, so that entries typed to six figures (0.707107) still count */
const isHermitian=A=>A.every((r,i)=>r.every((v,j)=>zabs(zsub(v,zconj(A[j][i])))<1e-5));
const isUnitary=A=>{const P=mmul(A,A[0].map((_,j)=>A.map(r=>zconj(r[j]))));return P.every((r,i)=>r.every((v,j)=>zabs(zsub(v,z(i==j?1:0)))<1e-5))};
/* eigenvalues λ = tr/2 ± √((tr/2)² − det), with unit eigenvectors. `defective` marks a matrix with only one. */
function eig2([[a,b],[c,d]]){const half=zmul(zadd(a,d),z(.5)),det=zsub(zmul(a,d),zmul(b,c)),root=zsqrt(zsub(zmul(half,half),det)),values=[zadd(half,root),zsub(half,root)];
  const unit=v=>{const n=Math.hypot(zabs(v[0]),zabs(v[1]));return v.map(x=>[x[0]/n,x[1]/n])};
  if(zabs(b)<1e-12&&zabs(c)<1e-12){const first=zabs(zsub(values[0],a))<zabs(zsub(values[1],a));return{values:first?values:[values[1],values[0]],vectors:[[z(1),z(0)],[z(0),z(1)]],defective:false}}
  const vectors=values.map(l=>unit(zabs(b)>1e-12?[b,zsub(l,a)]:[zsub(l,d),c]));
  return{values,vectors,defective:zabs(root)<1e-9}}
/* |a⟩ ⊗ |b⟩ */
const tensor=(a,b)=>a.flatMap(x=>b.map(y=>zmul(x,y)));
/* two paths to one detector: |a₁ + a₂|² against |a₁|² + |a₂|² */
function twoPaths(r1,r2,phase){const sum=zadd([r1,0],[r2*Math.cos(phase),r2*Math.sin(phase)]);return{coherent:zabs(sum)**2,incoherent:r1*r1+r2*r2,sum}}

if(typeof module!='undefined')module.exports={hamiltonian,countBelow,eigenvalue,eigenvector,wellExact,oscillatorExact,finiteExact,finiteWell,boundProblem,solve,barrierExact,barrierNumeric,dft,spread,packet,z,zadd,zsub,zmul,zabs,zconj,zsqrt,mmul,mvec,commutator,isHermitian,isUnitary,eig2,tensor,twoPaths};
