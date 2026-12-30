'use strict';
/* One player for every particle animation: a 3D stage with labels, play and step controls, a ledger of conserved quantities,
   and the same steps as text so nothing depends on WebGL. A scene gives: options, story(opt) -> {steps,...} and build(kit,opt) -> draw(step,u,time) */
const ANIMS={};
const thirds=n=>{if(!n)return'0';const s=n<0?'−':'+',a=Math.abs(n);return a%3?s+a+'/3':s+a/3};
function ledger(steps,i){const t=totals(steps[i].has),first=totals(steps[0].has),rows=[['Electric charge','Q'],['Baryon number','B'],['Electron number','Le'],['Muon number','Lm'],['Tau number','Lt']].filter(([,k])=>steps.some(s=>totals(s.has)[k]));
  return`<table class="ledger"><caption>Now: ${steps[i].has.map(x=>steps[i].virtual?.includes(x)?x+' (virtual)':x).join(', ')}</caption><tr><th scope="col">Quantity</th><th scope="col">At the start</th><th scope="col">Now</th></tr>${(rows.length?rows:[['Electric charge','Q']]).map(([n,k])=>`<tr><th scope="row">${n}</th><td>${thirds(first[k])}</td><td>${thirds(t[k])}${t[k]==first[k]?' <span class="same">unchanged</span>':''}</td></tr>`).join('')}</table>`}
/* drawing kit, made afresh for each build of the stage */
function makeKit(api,host){const{T,world}=api,tags=[];let layer=$('.tags',host);if(!layer){layer=document.createElement('div');layer.className='tags';layer.setAttribute('aria-hidden','true');host.append(layer)}layer.textContent='';
  const col=c=>new T.Color(tint(c)),mode=()=>lit()?T.NormalBlending:T.AdditiveBlending;
  const tag=(text,cls='')=>{const e=document.createElement('span');e.className='tag '+cls;e.innerHTML=text;layer.append(e);const t={e,at:new T.Vector3(),on:true,set(x,y,z=0){this.at.set(x,y,z);return this},text(s){if(e.innerHTML!==s)e.innerHTML=s;return this},show(v){this.on=v;return this}};tags.push(t);return t};
  /* a soft cloud: particles are never drawn as hard little balls */
  const blob=(c,size=.6,opacity=.9)=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowTex(T),color:col(c),transparent:true,depthWrite:false,opacity,blending:mode()}));s.scale.set(size,size,1);world.add(s);return s};
  const points=(n,c,size,opacity=.95)=>{const g=new T.BufferGeometry(),a=new Float32Array(n*3);g.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(g,softPoints(T,{color:col(c),size,opacity}));p.frustumCulled=false;world.add(p);return{p,a,done(){g.attributes.position.needsUpdate=true}}};
  /* a line from A to B drawn as dots: straight, wavy (photon, W, Z), coiled (gluon) */
  const line=(c,style='straight',size=.11)=>{const n=style=='straight'?70:150,q=points(n,c,size);return{show(v){q.p.visible=v},set(ax,ay,bx,by,frac=1,phase=0){const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;for(let i=0;i<n;i++){const s=i/(n-1)*frac,along=s*L;let o=0,t=0,z=0;if(style=='wave')o=Math.sin(along*11-phase*6)*.11;if(style=='coil'){const w=along*15-phase*6;o=Math.sin(w)*.14;t=Math.cos(w)*.09-.09;z=Math.cos(w)*.14}q.a.set([ax+ux*(along+t)-uy*o,ay+uy*(along+t)+ux*o,z],i*3)}q.done()}}};
  /* a particle: cloud plus name */
  const particle=(name,c,size=.75)=>{const halo=blob(c,size*1.7,.55),core=blob(c,size*.75,1),t=tag(name);return{tag:t,move(x,y,z=0){halo.position.set(x,y,z);core.position.set(x,y,z);t.set(x,y-size*.55,z);return this},show(v){halo.visible=core.visible=v;t.show(v);return this},color(k){halo.material.color=col(k);core.material.color=col(k);return this}}};
  const arrow=c=>{const a=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(),1,tint(c),.22,.13);world.add(a);return{show(v){a.visible=v},set(x,y,dx,dy){const L=Math.hypot(dx,dy);a.visible=L>.05;if(a.visible){a.position.set(x,y,0);a.setDirection(new T.Vector3(dx/L,dy/L,0));a.setLength(L,Math.min(.22,L*.4),Math.min(.13,L*.25))}}}};
  const v=new T.Vector3();
  api.after=()=>{const w=host.clientWidth,h=host.clientHeight;world.updateMatrixWorld();for(const t of tags){v.copy(t.at).applyMatrix4(world.matrixWorld).project(api.cam);const ok=t.on&&v.z<1;t.e.hidden=!ok;if(ok){const x=Math.max(t.e.offsetWidth/2+2,Math.min(w-t.e.offsetWidth/2-2,(v.x+1)/2*w)),y=Math.max(2,Math.min(h-t.e.offsetHeight-2,(1-v.y)/2*h));t.e.style.transform=`translate(${x}px,${y}px) translateX(-50%)`}}};
  return{T,world,col,tag,blob,points,line,particle,arrow}}
/* $$…$$ and $…$ in a string become elements the site's typesetter fills in */
const mathHTML=s=>{const q=t=>t.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');return s.replace(/\$\$([^$]+)\$\$/g,(_,t)=>`<div class="eq" tabindex="0" data-tex="${q(t)}"></div>`).replace(/\$([^$]+)\$/g,(_,t)=>`<span data-inline data-tex="${q(t)}"></span>`)};
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u),mix=(a,b,u)=>a+(b-a)*u;

function viz(root,key){const S=ANIMS[key],opt={};for(const o of S.options||[])opt[o.id]=o.values[o.start||0][0];
  root.innerHTML=`<section class="viz" aria-labelledby="vz-h"><h3 id="vz-h">${S.title}</h3><p class="mut">${S.about}</p><p class="badge-line"><span class="schem">Schematic model</span> ${S.limit}</p>
  ${(S.options||[]).map(o=>`<label class="ctl" for="vz-${o.id}">${o.label}<select id="vz-${o.id}">${o.values.map((v,i)=>`<option value="${v[0]}"${i==(o.start||0)?' selected':''}>${v[1]}</option>`).join('')}</select></label>`).join('')}
  <div class="stage vstage" id="vz-st"></div>
  <div class="transport" role="group" aria-label="Animation controls"><button id="vz-play" class="main">Play</button><button id="vz-prev">Previous step</button><button id="vz-next">Next step</button><button id="vz-reset">Reset</button></div>
  <label class="ctl" for="vz-scrub">Timeline <output id="vz-at"></output><input type="range" id="vz-scrub" min="0" max="1000" step="1" value="0"></label>
  <div class="row"><label class="sm" for="vz-speed">Speed <select id="vz-speed"><option value=".5">Half</option><option value="1" selected>Normal</option><option value="2">Double</option></select></label><button data-z=".8">Zoom in</button><button data-z="1.25">Zoom out</button><button data-home>Reset view</button></div>
  <p class="step" id="vz-cap" aria-live="polite"></p><div id="vz-extra"></div><div id="vz-ledger"></div>
  <ul class="legend">${S.legend.map(([c,t])=>`<li><i style="--k:${c}"></i>${t}</li>`).join('')}</ul>
  <details><summary>Read it without the animation</summary><ol id="vz-text"></ol></details>${S.math?`<details><summary>The mathematics</summary>${mathHTML(S.math)}</details>`:''}</section>`;
  let story,p=0,playing=false,speed=1,time=0,last=0,api=null,draw=null,shown=-1;const st=$('#vz-st',root);
  const N=()=>story.steps.length,index=()=>Math.min(N()-1,Math.floor(p));
  const paintText=()=>{const i=index(),u=Math.min(1,p-i);$('#vz-scrub',root).value=p/N()*1000;$('#vz-at',root).textContent=`step ${i+1} of ${N()}`;$('#vz-scrub',root).setAttribute('aria-valuetext',`step ${i+1} of ${N()}`);
    if(i!==shown){shown=i;$('#vz-cap',root).textContent=story.steps[i].t;$('#vz-ledger',root).innerHTML=story.ledger?story.ledger(i):ledger(story.steps,i)}
    S.extra&&S.extra($('#vz-extra',root),opt,i,u)};
  const render=()=>{paintText();if(draw){draw(index(),Math.min(1,p-index()),time);api.redraw()}};
  const tick=()=>{const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;time+=dt*speed;p+=dt*speed/(S.seconds||4);if(p>=N()){if(S.loop)p=0;else{p=N()-.001;setPlaying(false);return}}paintText();draw(index(),Math.min(1,p-index()),time)};
  function setPlaying(v){playing=v&&!RM;if(playing&&p>=N()-.01)p=0;last=performance.now();const b=$('#vz-play',root);b.textContent=playing?'Pause':'Play';b.disabled=RM;b.title=RM?'Motion is reduced. Use the step buttons.':'';if(api)api.tick=playing?tick:null;render()}
  const restart=()=>{story=S.story(opt);shown=-1;p=RM?.999:0;$('#vz-text',root).innerHTML=story.steps.map(s=>`<li>${s.t}</li>`).join('')};
  const go=i=>{p=Math.max(0,Math.min(N()-1,i))+.999;setPlaying(false)};
  restart();
  $('#vz-play',root).onclick=()=>setPlaying(!playing);$('#vz-prev',root).onclick=()=>go(index()-1);$('#vz-next',root).onclick=()=>go(p-index()<.9?index():index()+1);$('#vz-reset',root).onclick=()=>{p=RM?.999:0;shown=-1;api&&api.reset();setPlaying(false)};
  $('#vz-scrub',root).oninput=e=>{p=Math.min(N()-.001,e.target.value/1000*N());setPlaying(false)};$('#vz-speed',root).onchange=e=>speed=+e.target.value;
  $$('[data-z]',root).forEach(b=>b.onclick=()=>api&&api.zoom(+b.dataset.z));$('[data-home]',root).onclick=()=>api&&api.reset();
  const rebuild=()=>{if(!api)return;api.world.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()});api.world.clear();draw=S.build(makeKit(api,st),opt)};
  for(const o of S.options||[])$('#vz-'+o.id,root).onchange=e=>{opt[o.id]=e.target.value;restart();rebuild();setPlaying(!RM)};
  render();
  stage3d(st,a=>{api=a;draw=S.build(makeKit(a,st),opt);a.tick=playing?tick:null;render()},{dist:6.6,fit:1.25,auto:false,tilt:0,yaw:0,dust:false,fallback:h=>{h.innerHTML='<p style="padding:16px">3D is not available on this device. Every step is written out below, and the step buttons still work.</p>';$('#vz-text',root).parentElement.open=true}});
  setPlaying(!RM);
  onLeave(()=>{playing=false})}
