'use strict';
/* reads cases from stdin, answers with what the site's code computes */
const Q=require('../js/quantum.js'),P=require('../js/physics.js'),N=require('../js/numerics.js'),{cut}=require('./load.js'),vm=require('vm');
const x=JSON.parse(require('fs').readFileSync(0,'utf8'));
const out={};
out.circuits=x.circuits.map(c=>{const s=Q.run(c.ops,c.n),r={state:s};
for(let q=0;q<c.n;q++){(r.bloch??=[]).push(Q.blochOf(Q.reduced(s,q)));(r.entropy??=[]).push(Q.entropyOf(Q.reduced(s,q)))}
if(c.n==2){r.concurrence=Q.concurrence(s);r.chsh=Q.maxCHSH(s);r.corr=Q.correlation(s,c.a,c.b)}return r});
const ctx={Math,Float64Array};vm.createContext(ctx);
vm.runInContext(cut('labs','function crankNicolson','const planeT')+cut('labs','const planeT','EXP.tunnel')+cut('stage3d','const fact=','/* sample points')+';this.cn=crankNicolson;this.pt=planeT;this.radial=radial;this.legendre=legendre',ctx);
{const{N,dx,dt,V,re,im,steps}=x.cn,a=Float64Array.from(re),b=Float64Array.from(im),step=ctx.cn(N,dx,dt,Float64Array.from(V));for(let i=0;i<steps;i++)step(a,b);out.cn={re:[...a],im:[...b]}}
out.planeT=x.planeT.map(([E,V,a])=>ctx.pt(E,V,a));
out.orbital=x.orbital.map(([n,l,m,r,c])=>[ctx.radial(n,l,r),ctx.legendre(l,m,c)]);
out.sigma=x.rs.map(rs=>P.sigmaMuMu(rs).sigma);out.dsigma=x.rs.map(rs=>x.cos.map(c=>P.dsigmaMuMu(rs,c)));
out.width=[P.fermiWidth(P.K.mmu,P.K.me),P.fermiWidth(P.K.mtau,P.K.mmu)];out.K=P.K;
out.tri=x.tri.map(([kind,o,n])=>N.solve(kind,o,n,3).levels.map(l=>l.E));
out.finite=x.finite.map(([V,a])=>N.finiteExact(V,a));
out.barrier=x.barrier.map(([E,V,a])=>[N.barrierNumeric(E,V,a,600),N.barrierExact(E,V,a)]);
out.fft=N.dft(x.fft.re,x.fft.im);for(const k of['re','im'])out.fft[k]=[...out.fft[k]];
out.eig=x.eig.map(A=>N.eig2(A));
out.noise=x.noise.map(c=>{let r=Q.rhoOf(Q.run(c.ops,3));for(const[kind,p,q]of c.ch)r=Q.noise(r,kind,p,q);return r});
out.two=x.kin.map(([M,a,b])=>Q&&P.twoBody(M,a,b));
out.dec=x.kin.map(([M,a,b,p,th])=>P.decayInFlight(M,a,b,p,th));
process.stdout.write(JSON.stringify(out));
