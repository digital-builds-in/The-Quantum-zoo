'use strict';
/* The picture on the opening screen. three.js is fetched out of its inert block only now, after the words are on screen. */
/* camera distance, and the width that must stay in view */
const FRAMING=[6,3.9];
function softDot(T,core){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(core,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
/* translucent bell, frilled rim and trailing threads, tinted peach, rose and sky by viewing angle */
function jellyfish(T,group){const u={t:{value:0}};
  const skin=(alpha)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:u.t,a:{value:alpha}},
    vertexShader:'uniform float t;varying vec3 n,v;varying float h,g;void main(){vec3 p=position;float ang=atan(p.z,p.x);h=p.y;g=ang;float rim=smoothstep(.9,-.15,p.y);float s=1.+.07*sin(t*1.6-p.y*2.6)*rim+.045*sin(ang*10.+t)*rim*rim;p.xz*=s;p.y+=.03*sin(ang*10.+t*1.4)*rim*rim;vec4 m=modelViewMatrix*vec4(p,1.);n=normalize(normalMatrix*normal);v=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform float t,a;varying vec3 n,v;varying float h,g;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));vec3 peach=vec3(1.,.64,.42),rose=vec3(.95,.52,.70),sky=vec3(.45,.72,1.);vec3 c=mix(peach,rose,smoothstep(-.2,.9,sin(g*2.+t*.35)*.5+h));c=mix(c,sky,smoothstep(.25,.85,f));float vein=pow(abs(sin(g*14.)),24.)*.22;float edge=smoothstep(-.5,-.05,h);float al=(a*(.1+.8*pow(f,1.7))+vein*a)*(.35+.65*edge);gl_FragColor=vec4(c+vein*.25,al);}'});
  const bell=(r,a,y,s)=>{const geo=new T.SphereGeometry(r,96,56,0,Math.PI*2,0,Math.PI*.6);const m=new T.Mesh(geo,skin(a));m.position.y=y;m.scale.y=s;group.add(m)};
  bell(1.5,.8,.32,.9);bell(1.2,.22,.36,.86);
  /* inside the bell: a probability cloud of soft peach, rose and sky puffs */
  const dot=softDot(T,.2),cloud=new T.Group();group.add(cloud);
  [['#ff9f6b',-.42,.62,.3,1.05],['#f27ca8',.4,.7,.1,1.15],['#ffc08a',.06,1.06,.2,.9],['#8ec3ff',-.66,.28,-.1,.95],['#c59bf2',.62,.3,-.15,.9],['#ff8f7c',0,.42,.55,.8]].forEach(([c,x,y,z,r],i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:dot,color:c,transparent:true,opacity:.62,depthWrite:false}));m.position.set(x,y,z);m.scale.set(r,r,1);m.userData={x,y,i};cloud.add(m)});
  const N=LOW?260:700,pos=new Float32Array(N*3),col=new Float32Array(N*3),hues=['#e8733a','#d9548a','#4d8fe0'].map(c=>new T.Color(c));
  for(let i=0;i<N;i++){const c=(i+.5)/N*2-1,f=i*2.39996,r=1.12*Math.cbrt((i*.618)%1),q=Math.sqrt(1-c*c);pos.set([r*q*Math.cos(f),.55+Math.abs(r*c)*.7,r*q*Math.sin(f)],i*3);hues[i%3].toArray(col,i*3)}
  const grains=new T.BufferGeometry();grains.setAttribute('position',new T.BufferAttribute(pos,3));grains.setAttribute('color',new T.BufferAttribute(col,3));cloud.add(new T.Points(grains,new T.PointsMaterial({map:softDot(T,.5),size:.045,vertexColors:true,transparent:true,opacity:.75,depthWrite:false})));
  /* frilled ribbons hanging from the middle */
  const ribbons=[0,1,2,3,4].map(i=>{const geo=new T.PlaneGeometry(.3,1.6,6,40),base=geo.attributes.position.array.slice(),m=new T.Mesh(geo,new T.MeshBasicMaterial({color:['#ffb088','#f493b4','#9cc7ff','#ffc29b','#d9a8ef'][i],transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false}));m.position.y=-.3;group.add(m);return{geo,base,a:i*1.257}});
  const tints=['#f08a4b','#e4719e','#5f9fe8','#f3a878','#8fb8f0'],threads=[];
  for(let i=0;i<34;i++){const a=i/34*Math.PI*2,r=i%3?1.33:.5,N=46,pos=new Float32Array(N*3),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));
    const line=new T.Line(geo,new T.LineBasicMaterial({color:tints[i%5],transparent:true,opacity:i%3?.55:.8}));group.add(line);threads.push({a,r,N,pos,geo,len:.9+((i*.618)%1)*.7,ph:i*1.7})}
  return t=>{u.t.value=t;for(const m of cloud.children)if(m.isSprite){const d=m.userData;m.position.x=d.x+Math.sin(t*.7+d.i*1.9)*.07;m.position.y=d.y+Math.cos(t*.6+d.i)*.05}for(const r of ribbons){const p=r.geo.attributes.position;for(let i=0;i<p.count;i++){const x=r.base[i*3],y=r.base[i*3+1],f=(.8-y)/1.6,w=Math.sin(t*1.5+r.a+f*7)*.2*f,fr=Math.sin(f*34+t*2+x*20)*.06;p.setXYZ(i,Math.cos(r.a)*.34+x*(1-f*.7)+w,y,Math.sin(r.a)*.34+fr+w*.5)}p.needsUpdate=true}for(const d of threads){for(let k=0;k<d.N;k++){const f=k/(d.N-1),w=Math.sin(t*1.3+d.ph-f*6)*.16*f,r=d.r*(1-.35*f);d.pos.set([Math.cos(d.a)*r+w,.1-f*d.len,Math.sin(d.a)*r+w*.6],k*3)}d.geo.attributes.position.needsUpdate=true}group.position.y=-.06+Math.sin(t*.8)*.06;group.rotation.y=t*.07}}
async function centrepiece(host){const route=location.hash;let T,R;
  try{T=await loadThree();if(!host.isConnected||location.hash!==route)return;R=new T.WebGLRenderer({antialias:!LOW,alpha:true,powerPreference:'low-power'})}catch{return}
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,50),group=new T.Group();scene.add(group);
  const frame=jellyfish(T,group);R.domElement.setAttribute('aria-hidden','true');host.append(R.domElement);host.classList.add('live');
  let seen=true,drawn=false;
  const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setPixelRatio(Math.min(LOW?1.25:2,devicePixelRatio||1));R.setSize(w,h,false);cam.aspect=w/h;const[z,wide]=FRAMING;cam.position.set(0,0,Math.max(z,wide/.65/cam.aspect));cam.lookAt(0,.12,0);cam.updateProjectionMatrix();drawn=false};size();
  onPaint(size);
  const ro=new ResizeObserver(size);ro.observe(host);const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;drawn=false});io.observe(host);
  let gone=false;loop((dt,t)=>{if(gone||!seen||(RM&&drawn&&!dirty()))return;frame(RM?2.4:t);R.render(scene,cam);drawn=true});
  onLeave(()=>{gone=true;ro.disconnect();io.disconnect();scene.traverse(o=>{o.geometry&&o.geometry.dispose();if(o.material){o.material.map&&o.material.map.dispose();o.material.dispose()}});R.dispose();R.forceContextLoss()})}
