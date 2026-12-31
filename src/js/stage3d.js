'use strict';
/* A small 3D stage on three.js with drag to rotate, wheel or pinch to zoom, and reset. three.js is only downloaded when a stage is first shown. */
const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
/* Where each library comes from: inside the page (single-file build), in assets/ (the website), or a CDN (running src/) */
let threeP;
const inlineLib=id=>{const t=document.getElementById(id);if(!t)return false;const s=document.createElement('script');s.textContent=t.textContent;document.head.append(s);t.remove();return true};
const addScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('could not load '+src))};document.head.append(s)});
const loadThree=()=>threeP||(threeP=(window.THREE||inlineLib('lib-three')?Promise.resolve():window.QZ_LIBS?addScript(QZ_LIBS+'three.js'):import(THREE_URL).then(m=>{window.THREE=m})).then(()=>window.THREE).catch(e=>{threeP=null;throw e}));
async function stage3d(host,build,{dist=6,auto=true,fallback,tilt=.35,yaw=.6,dust:motes=true,fit=0}={}){
  host.innerHTML='<div class="skel"><p class="cap">Loading the 3D view…</p></div>';
  const fail=()=>{host.innerHTML='';if(fallback)fallback(host);else host.innerHTML='<p style="padding:16px">3D is not available on this device. The text beside this view explains the same idea.</p>'};
  let T,R;const route=location.hash;
  try{T=await loadThree();R=new T.WebGLRenderer({antialias:!LOW,alpha:true,powerPreference:'low-power'})}catch{if(host.isConnected)fail();return null}
  if(!host.isConnected||location.hash!==route){R.dispose();return null}
  host.innerHTML='';host.append(R.domElement);R.domElement.setAttribute('aria-hidden','true');
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,200),world=new T.Group();scene.add(world);
  let rx=tilt,ry=yaw,d=dist,spin=auto&&!RM,need=3,lost=0,seen=true,ratio=Math.min(LOW?1.25:2,devicePixelRatio||1),acc=0,frames=0;const api={T,world,cam,after:null,tick:null,redraw(){need=2},reset(){rx=tilt;ry=yaw;d=dist;need=2},zoom(k){d=Math.max(dist*.35,Math.min(dist*2.5,d*k));need=2},pause(){spin=!spin;return spin}};
  const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setPixelRatio(ratio);need=2;R.setSize(w,h,false);R.domElement.style.width='100%';cam.aspect=w/h;cam.updateProjectionMatrix()};size();
  const ro=new ResizeObserver(size);ro.observe(host);
  const pts=new Map();let gap=0;
  host.onpointerdown=e=>{pts.set(e.pointerId,e);host.setPointerCapture(e.pointerId);spin=false};
  host.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;need=2;if(pts.size==1){ry+=(e.clientX-p.clientX)*.008;rx=Math.max(-1.4,Math.min(1.4,rx+(e.clientY-p.clientY)*.008))}pts.set(e.pointerId,e);if(pts.size==2){const[a,b]=[...pts.values()],g=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(gap)api.zoom(gap/g);gap=g}};
  host.onpointerup=host.onpointercancel=e=>{pts.delete(e.pointerId);gap=0};
  host.addEventListener('wheel',e=>{if(!e.ctrlKey&&document.activeElement!==host)return;e.preventDefault();api.zoom(e.deltaY>0?1.1:.9)},{passive:false});
  host.tabIndex=0;host.setAttribute('role','group');host.setAttribute('aria-label','3D view. Arrow keys rotate, plus and minus zoom.');
  host.onkeydown=e=>{const k={ArrowLeft:()=>ry-=.15,ArrowRight:()=>ry+=.15,ArrowUp:()=>rx-=.15,ArrowDown:()=>rx+=.15,'+':()=>api.zoom(.9),'=':()=>api.zoom(.9),'-':()=>api.zoom(1.1)}[e.key];if(k){e.preventDefault();spin=false;k();need=2}};
  let dust=atmosphere(T,scene,dist);dust.visible=motes&&!LOW;build(api);
  /* new theme or quality: make the objects again, keep the angle and zoom */
  const free=root=>root.traverse(o=>{o.geometry&&o.geometry.dispose();if(o.material){o.material.map&&o.material.map.dispose();o.material.dispose()}});
  onPaint(()=>{if(gone)return;free(world);world.clear();free(dust);scene.remove(dust);api.tick=null;ratio=Math.min(LOW?1.25:2,devicePixelRatio||1);dust=atmosphere(T,scene,dist);dust.visible=motes&&!LOW;build(api);size()});
  /* the graphics context can be taken away (memory pressure, a sleeping phone). Ask for it back, and offer the flat view if it does not come */
  const cv=R.domElement;let note,wait;
  const onLost=e=>{e.preventDefault();lost=1;note=document.createElement('div');note.className='lost';note.setAttribute('role','status');note.innerHTML='<p>The 3D view was interrupted by the graphics system. Trying to restore it.</p>';host.append(note);wait=setTimeout(()=>{if(lost){drop();fail()}},4000)};
  const onBack=()=>{lost=0;clearTimeout(wait);note&&note.remove();need=3};
  cv.addEventListener('webglcontextlost',onLost);cv.addEventListener('webglcontextrestored',onBack);
  const io=new IntersectionObserver(es=>{seen=es[0].isIntersecting;if(seen)need=2});io.observe(host);
  let gone=0;const drop=()=>{if(gone)return;gone=1;clearTimeout(wait);ro.disconnect();io.disconnect();cv.removeEventListener('webglcontextlost',onLost);cv.removeEventListener('webglcontextrestored',onBack);free(scene);R.dispose();if(!R.getContext().isContextLost())R.forceContextLoss()};
  /* draw only when something can have changed */
  const stop=loop((dt,t)=>{/* a view replaced within the same page frees its graphics context at once */if(!gone&&!host.isConnected){drop();stop();return}if(gone||lost||!seen)return;const moving=(spin&&!HELD)||(api.tick&&!RM);if(!moving&&need<=0&&!dirty())return;need--;
    if(spin&&!HELD)ry+=dt*.25;api.tick&&api.tick(RM?0:t);world.rotation.set(rx,ry,0);dust.rotation.set(rx*.35,ry*.35+(RM?0:t*.01),0);const z=d*Math.max(1,fit/cam.aspect);cam.position.set(0,0,z);scene.fog.near=z*.8;scene.fog.far=z*1.75;R.render(scene,cam);api.after&&api.after();
    if(moving){acc+=dt;if(++frames==90){if(acc/frames>.034&&ratio>1){ratio=1;dust.visible=false;slow=true;prefs();size()}acc=frames=0}}});
  onLeave(drop);
  return api}
/* controls that every stage shares */
function stagebar(el,api,extra=''){el.innerHTML=`<button data-z=".8">Zoom in</button><button data-z="1.25">Zoom out</button><button data-r>Reset view</button><button data-s>Start or stop turning</button>${extra}`;$$('[data-z]',el).forEach(b=>b.onclick=()=>api.zoom(+b.dataset.z));$('[data-r]',el).onclick=()=>api.reset();$('[data-s]',el).onclick=()=>api.pause()}
/* hydrogen: |ψ|² from the Schrödinger equation, lengths in Bohr radii */
const fact=n=>n<2?1:n*fact(n-1);
function laguerre(k,a,x){let p=1,q=1+a-x;if(!k)return p;for(let i=1;i<k;i++)[p,q]=[q,((2*i+1+a-x)*q-(i+a)*p)/(i+1)];return q}
function legendre(l,m,x){let p=1;const s=Math.sqrt(Math.max(0,1-x*x));for(let i=1;i<=m;i++)p*=(2*i-1)*s;if(l==m)return p;let q=x*(2*m+1)*p;for(let k=m+2;k<=l;k++)[p,q]=[q,((2*k-1)*x*q-(k+m-1)*p)/(k-m)];return q}
const radial=(n,l,r)=>{const rho=2*r/n;return Math.pow(rho,l)*Math.exp(-rho/2)*laguerre(n-l-1,2*l+1,rho)};
/* sample points with probability |ψ|²: radius from r²R², direction from the angular part */
function sampleOrbital(n,l,m,count){const rmax=4*n*n+12,N=600,cdf=[0];for(let i=1;i<=N;i++){const r=(i-.5)*rmax/N;cdf.push(cdf[i-1]+r*r*radial(n,l,r)**2)}
let amax=0;for(let i=0;i<=2000;i++)amax=Math.max(amax,legendre(l,m,-1+i/1000)**2);
const out=new Float32Array(count*3),signs=new Int8Array(count);for(let k=0;k<count;k++){const u=Math.random()*cdf[N];let lo=1,hi=N;while(lo<hi){const md=(lo+hi)>>1;cdf[md]<u?lo=md+1:hi=md}/* place r inside its own shell; lo starts at 1 so r can never be negative */const r=(lo-1+Math.random())*rmax/N;let c,A;do{c=2*Math.random()-1;A=legendre(l,m,c)}while(Math.random()*amax>A*A);
/* real orbital with azimuth cos(mφ) */let f;do{f=Math.random()*2*Math.PI}while(m&&Math.random()>Math.cos(m*f)**2);const s=Math.sqrt(1-c*c);out.set([r*s*Math.cos(f),r*c,r*s*Math.sin(f)],k*3);signs[k]=Math.sign(radial(n,l,r)*A*(m?Math.cos(m*f):1))||1}return{pos:out,signs,rmax}}
function cloud(api,n,l,m,count=LOW?4500:11000){const{T,world}=api,s=sampleOrbital(n,l,m,count);const sorted=[];for(let i=0;i<count;i++)sorted.push(Math.hypot(s.pos[i*3],s.pos[i*3+1],s.pos[i*3+2]));sorted.sort((a,b)=>a-b);const k=2.1/sorted[Math.floor(count*.95)],col=new Float32Array(count*3),a=new T.Color(tint('#5ad1ee')),b=new T.Color(tint('#e58ac9'));for(let i=0;i<count;i++){(s.signs[i]>0?a:b).toArray(col,i*3);for(let j=0;j<3;j++)s.pos[i*3+j]*=k}
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(s.pos,3));geo.setAttribute('color',new T.BufferAttribute(col,3));const p=new T.Points(geo,softPoints(T,{size:.075,vertexColors:true,opacity:lit()?.7:.55}));world.add(p);
const nuc=new T.Mesh(new T.SphereGeometry(.045,12,12),new T.MeshBasicMaterial({color:tint('#ffffff')}));world.add(nuc);const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex(T),color:tint('#ffe9b0'),transparent:true,depthWrite:false,opacity:lit()?.6:1,blending:lit()?T.NormalBlending:T.AdditiveBlending}));halo.scale.set(.55,.55,1);world.add(halo);return[p,nuc,halo]}
function axes(api,len=2.4){const{T,world}=api,g=new T.Group(),mat=new T.LineBasicMaterial({color:tint('#38437a')});for(const v of[[1,0,0],[0,1,0],[0,0,1]])g.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(...v).multiplyScalar(-len),new T.Vector3(...v).multiplyScalar(len)]),mat));world.add(g);return g}
