'use strict';
/* Motion and depth layer: impact effects, sound, soft 3D glow and small interface behaviours. Everything respects reduced motion. */
const FINE=matchMedia('(pointer:fine)').matches;
const ptr={x:-999,y:-999,nx:0,ny:0};
addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY;ptr.nx=e.clientX/innerWidth-.5;ptr.ny=e.clientY/innerHeight-.5},{passive:true});
/* sound is off until asked for; two synthesised cues, no files */
let AC,soundOn=store.get('sound',false);
function tone(kind,size=1){if(!soundOn)return;AC??=new AudioContext();AC.resume();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.connect(g).connect(AC.destination);
if(kind=='whoosh'){o.type='sine';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(900,t+.45);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.06,t+.4);g.gain.exponentialRampToValueAtTime(.001,t+.5)}
else{o.type='triangle';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(35,t+.5);g.gain.setValueAtTime(.18*Math.min(1.4,size),t);g.gain.exponentialRampToValueAtTime(.001,t+.6)}o.start(t);o.stop(t+.65)}
/* a collision in layers: charge, core, trail, burst, detector reaction, sound, embers, labels */
function collision(g,w,h,t,ev,hc=''){const X=w/2,Y=h/2,R=h*.47,CH=RM?0:.55,age=ev?(RM?3:t-ev.t):-1,v=age-CH;
if(ev&&!ev.s1){ev.s1=1;tone('whoosh')}
const shake=v>0&&v<.35&&!RM?(1-v/.35)*ev.power*5:0;g.save();g.translate(Math.sin(t*90)*shake,Math.cos(t*77)*shake);
for(let i=1;i<=3;i++){const hit=v>0?Math.max(0,1-Math.abs(v-i*.16)*5):0;g.strokeStyle=hit?tint(`rgba(232,200,114,${.2+hit*.7})`):tint('rgba(169,184,255,.14)');g.lineWidth=1+hit*3;g.beginPath();g.arc(X,Y,R*i/3,0,7);g.stroke()}
g.globalCompositeOperation=additive();
const glow=(x,y,r,c,a=1)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,c.length==4?'#ffffff00':c+'00');g.globalAlpha=a;g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1};
if(!ev||v<0){const f=ev?Math.pow(age/CH,2.2):(Math.sin(t*2)+1)/8;for(const d of[-1,1]){const x=X+d*w*.45*(1-f);if(ev){const tr=g.createLinearGradient(x+d*w*.2,Y,x,Y);tr.addColorStop(0,tint('#e8c872')+'00');tr.addColorStop(1,tint('#e8c872'));g.strokeStyle=tr;g.lineWidth=5;g.beginPath();g.moveTo(x+d*w*.2*f,Y);g.lineTo(x,Y);g.stroke()}glow(x,Y,16+f*16,tint('#e8c872'));glow(x,Y,5,lit()?'#e8650a':'#fff')}}
else{glow(X,Y,18+v*190,tint('#fff3cf'),Math.max(0,.95-v*1.7));
ev.r.forEach((r,i)=>{if(r.nu)return;const bd=(hc=='bend'&&r.s)||(hc=='dash'&&!r.s),L=(1-Math.pow(1-Math.min(1,v/.9),3))*R*r.l;let x=X,y=Y,a=r.a;g.setLineDash(r.s?[]:[4,5]);g.lineCap='round';g.beginPath();g.moveTo(x,y);for(let s=0;s<L;s+=4){a+=r.k;x+=Math.cos(a)*4;y+=Math.sin(a)*4;g.lineTo(x,y)}
g.strokeStyle=tint(r.c);g.globalAlpha=(hc&&!bd?.25:1)*.22;g.lineWidth=bd?11:8;g.stroke();g.globalAlpha=hc&&!bd?.35:1;g.lineWidth=bd?3.5:1.8;g.stroke();g.setLineDash([]);if(v<1.1)glow(x,y,9,tint(r.c))});
if(!RM&&v<1.6)for(let i=0;i<70;i++){const a=i*2.39996,sp=(.35+((i*.618)%1))*R*ev.power,d=sp*(1-Math.exp(-v*2.6));g.globalAlpha=Math.max(0,1-v/1.6);g.fillStyle=i%3?tint('#e8c872'):tint('#ff9a3c');g.fillRect(X+Math.cos(a)*d,Y+Math.sin(a)*d+v*v*16*((i*.31)%1),2,2)}
if(v>.5)for(let i=0;i<14;i++){const u=(v*.35+i/14)%1;g.globalAlpha=(1-u)*Math.max(0,1-(v-.5)/6);glow(X+Math.sin(i*5+t)*22,Y-u*h*.22,4,tint('#ff9a3c'),g.globalAlpha)}}
g.globalAlpha=1;g.globalCompositeOperation='source-over';
if(ev&&v>0){if(!ev.s2){ev.s2=1;tone('boom',ev.power)}g.textAlign='center';ev.tags.forEach((q,i)=>{const u=Math.min(1,Math.max(0,v-.25-i*.14)*3);if(!u)return;const a=i*1.9-1.2,d=R*(.45+i*.09)*u,back=1+Math.sin(u*Math.PI)*.35;g.globalAlpha=u*Math.max(0,1-(v-3)/1.2);g.font=`italic ${Math.round((q.heavy?30:19)*back)}px Spectral,serif`;g.fillStyle=tint(q.c);g.fillText(q.s,X+Math.cos(a)*d,Y+Math.sin(a)*d*.8)});g.globalAlpha=1;g.textAlign='left'}g.restore()}
/* labels that pop out of a hit: the heaviest particles made, drawn bigger */
const collisionTags=(made,colour)=>[...new Map(made.map(p=>[p[0],p])).values()].sort((a,b)=>(LOOK[b[0]][3]??-9)-(LOOK[a[0]][3]??-9)).slice(0,4).map((p,i)=>({s:p[0],c:colour(p),heavy:i==0&&LOOK[p[0]][3]>9}));
function soundButton(after){const b=document.createElement('button');b.className='sw';b.setAttribute('role','switch');const paint=()=>{b.setAttribute('aria-checked',soundOn);b.innerHTML=`<i></i>Sound ${soundOn?'on':'off'}`};b.onclick=()=>{soundOn=!soundOn;store.set('sound',soundOn);paint();tone('boom',.6)};paint();after.after(b)}
/* 3D: one soft sprite gives glowing, fading particles without extra libraries */
let sprite;function glowTex(T){if(sprite)return sprite;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return sprite=new T.CanvasTexture(c)}
const softPoints=(T,o)=>new T.PointsMaterial({map:glowTex(T),transparent:true,depthWrite:false,blending:lit()?T.NormalBlending:T.AdditiveBlending,...o});
/* depth: fog toward the back, and faint dust behind and in front of the subject */
function atmosphere(T,scene,dist){scene.fog=new T.Fog(css('--art'),dist*.8,dist*1.75);const n=260,a=new Float32Array(n*3);for(let i=0;i<n*3;i++)a[i]=(Math.random()-.5)*12;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));const d=new T.Points(g,softPoints(T,{color:tint('#8d9be0'),size:.06,opacity:.35}));scene.add(d);return d}
/* glass sphere with a bright rim (Fresnel) */
const rimSphere=(T,r,col)=>new T.Mesh(new T.SphereGeometry(r,48,32),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:lit()?T.NormalBlending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(tint(col))}},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 c;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.5);gl_FragColor=vec4(c,f*'+(lit()?'.5':'.75')+'+.03);}'}));
/* interface behaviours, applied to each page as it appears */
const scrolls=new Map;let lastHash=location.hash,popped=false;
addEventListener('popstate',()=>popped=true);
function rememberScroll(){scrolls.set(lastHash,scrollY);lastHash=location.hash}
function restoreScroll(){const y=popped?scrolls.get(location.hash):0;popped=false;scrollTo({top:y||0,behavior:'instant'});if(y)setTimeout(()=>scrollTo({top:y,behavior:'instant'}),60)}
/* a pill that glides between choices: the leading edge moves first */
function glide(box){if(!box||box.dataset.glide)return;box.dataset.glide=1;const pill=document.createElement('span');pill.className='pill';pill.setAttribute('aria-hidden','true');box.prepend(pill);let px=0;
const move=()=>{if(pill.parentNode!==box)box.prepend(pill);const b=box.querySelector('[aria-pressed=true]');if(!b){pill.style.opacity=0;return}pill.style.opacity=1;pill.classList.toggle('back',b.offsetLeft<px);px=b.offsetLeft;Object.assign(pill.style,{left:b.offsetLeft+'px',right:box.clientWidth-b.offsetLeft-b.offsetWidth+'px',top:b.offsetTop+'px',height:b.offsetHeight+'px'})};
const mo=new MutationObserver(move);mo.observe(box,{subtree:true,childList:true,attributeFilter:['aria-pressed']});const ro=new ResizeObserver(move);ro.observe(box);onLeave(()=>{mo.disconnect();ro.disconnect()});move()}
/* slider value leans with the speed of the drag */
function velocityTilt(el){$$('input[type=range]',el).forEach(r=>{const o=$('#'+r.id+'o');if(!o)return;let p=+r.value,timer;r.addEventListener('input',()=>{const d=(+r.value-p)/(r.max-r.min);p=+r.value;if(RM)return;o.style.transform=`rotate(${Math.max(-18,Math.min(18,-d*260))}deg) scale(1.18)`;clearTimeout(timer);timer=setTimeout(()=>o.style.transform='',160)})})}
/* cards turn toward the pointer and carry a spotlight; main buttons are slightly magnetic */
function tiltAndMagnet(el){if(!FINE||RM)return;$$('.doors a',el).forEach(a=>{a.onpointermove=e=>{const r=a.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;a.style.setProperty('--mx',x*100+'%');a.style.setProperty('--my',y*100+'%');a.style.transform=`perspective(700px) rotateX(${(.5-y)*8}deg) rotateY(${(x-.5)*8}deg) translateY(-4px)`};a.onpointerleave=()=>a.style.transform=''});
$$('.go',el).forEach(b=>{b.innerHTML=`<span>${b.innerHTML}</span>`;const s=b.firstChild;b.onpointermove=e=>{const r=b.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;b.style.transform=`translate(${x*.14}px,${y*.22}px)`;s.style.transform=`translate(${x*.08}px,${y*.12}px)`};b.onpointerleave=()=>b.style.transform=s.style.transform=''})}
/* press to ripple on anything you can poke */
addEventListener('pointerdown',e=>{const c=e.target.closest('#mc,#col,#pp,.stage,.btn,.go,.chip,.smap a,.doors a');if(!c||RM)return;const d=document.createElement('span');d.className='ripple';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';document.body.append(d);setTimeout(()=>d.remove(),600)});
/* a magnifying glass for the double slit screen, so single detections can be seen */
function lens(canvas){const box=document.createElement('canvas');box.className='lens';box.setAttribute('aria-hidden','true');box.width=box.height=300;document.body.append(box);const g=box.getContext('2d');let on=false,id;
const draw=()=>{if(!on)return;const r=canvas.getBoundingClientRect(),k=canvas.width/r.width,s=40;g.clearRect(0,0,300,300);g.imageSmoothingEnabled=false;g.drawImage(canvas,(ptr.x-r.left-s)*k,(ptr.y-r.top-s)*k,2*s*k,2*s*k,0,0,300,300);box.style.left=ptr.x-75+'px';box.style.top=ptr.y-170+'px';id=requestAnimationFrame(draw)};
canvas.onpointerenter=canvas.onpointerdown=e=>{ptr.x=e.clientX;ptr.y=e.clientY;if(on)return;on=true;box.style.display='block';draw()};canvas.onpointerleave=canvas.onpointerup=e=>{if(e.type=='pointerup'&&e.pointerType=='mouse')return;on=false;box.style.display='none';cancelAnimationFrame(id)};canvas.style.cursor='zoom-in';onLeave(()=>{on=false;cancelAnimationFrame(id);box.remove()})}
/* hold to clear: letting go early drains it */
function holdButton(label,fn){const b=document.createElement('button');b.className='hold';b.innerHTML=`<span>${label}</span>`;let t;const start=()=>{if(t)return;b.classList.add('on');t=setTimeout(()=>{stop();fn()},1200)},stop=()=>{clearTimeout(t);t=0;b.classList.remove('on')};b.onpointerdown=start;b.onpointerup=b.onpointerleave=b.onpointercancel=stop;b.onkeydown=e=>{if(e.key==' '||e.key=='Enter'){e.preventDefault();start()}};b.onkeyup=b.onblur=stop;return b}
function enhance(el,key,id){
glide($('#fam',el));glide($('.stages',el));velocityTilt(el);tiltAndMagnet(el);
/* why is Pause greyed out */
const go=$('#go',el);if(go){const p=document.createElement('p');p.className='cap';p.textContent='Pause works once the experiment is running.';go.parentNode.after(p);const mo=new MutationObserver(()=>p.hidden=go.disabled);mo.observe(go,{attributes:true});onLeave(()=>mo.disconnect())}
if(key=='home'){soundButton($('#sm',el));
const tour=$('#tour',el),n=document.createElement('span');n.className='cap';n.id='nth';tour.parentNode.append(n);const count=()=>{const s=$('.chip[aria-pressed=true] span',el)?.textContent||'H';n.textContent=`Particle ${P.slice().sort((a,b)=>'qlfh'.indexOf(a[2])-'qlfh'.indexOf(b[2])||a[3]-b[3]||a[4]-b[4]).findIndex(p=>p[0]==s)+1} of 17`};const mo=new MutationObserver(count);mo.observe($('#car',el),{subtree:true,childList:true,attributeFilter:['aria-pressed']});onLeave(()=>mo.disconnect());count();
/* rail carousel: cards turn as they leave the middle */
const car=$('#car',el),rail=()=>{if(RM)return;const c=car.scrollLeft+car.clientWidth/2;$$('.chip',car).forEach(x=>{const d=Math.max(-1,Math.min(1,(x.offsetLeft+x.offsetWidth/2-c)/car.clientWidth));x.style.transform=`perspective(600px) rotateY(${-d*34}deg) scale(${1-Math.abs(d)*.12})`})};car.addEventListener('scroll',rail,{passive:true});const mo2=new MutationObserver(rail);mo2.observe(car,{childList:true});onLeave(()=>mo2.disconnect());rail()}
if(key=='lab'&&id=='slit')lens($('#hits2',el));
if(key=='lab'&&id=='collider')soundButton($('#go',el).parentNode);
if(key=='academy'){const pr=$('#pr',el),n=+pr.value,m=+pr.max,l=document.createElement('div');l.className='liquid';l.setAttribute('aria-hidden','true');l.innerHTML=`${n?`<i style="height:${n/m*100}%"></i>`:""}<b>${n}/${m}</b>`;pr.before(l);
const h=holdButton('Hold to clear my progress',()=>{store.set('done',[]);route()});const box=document.createElement('div');box.className='clear';box.append(h);el.append(box)}
if(key=='lesson'){const s=$('.stages',el),c=document.createElement('p');c.className='cap';s.after(c);const set=()=>{const i=$$('[data-n]',s).findIndex(b=>b.getAttribute('aria-pressed')=='true');c.textContent=`Step ${i+1} of 7`};const mo=new MutationObserver(set);mo.observe(s,{subtree:true,attributeFilter:['aria-pressed']});onLeave(()=>mo.disconnect());set()}}
