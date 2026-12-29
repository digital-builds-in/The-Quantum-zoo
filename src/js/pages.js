'use strict';
/* captioned walkthrough */
const SCENES=[['Zoom into anything and you reach atoms: a tiny nucleus with electrons around it.',(g,w,h,t)=>{for(let i=0;i<500;i++){const r=Math.abs(Math.sin(i*91.7))**1.6*h*.38,a=i*2.4+t*.1;g.fillRect(w/2+r*Math.cos(a),h/2+r*Math.sin(a),2,2)}g.fillRect(w/2-3,h/2-3,7,7)}],
['Go further and you find particles that are not known to be made of anything smaller. There are 17 kinds.',(g,w,h,t)=>{g.font=`${Math.round(h*.11)}px Spectral,serif`;g.textAlign='center';P.forEach((p,i)=>{if(i<t*5)g.fillText(p[0],w*((p[3]>3?p[3]-1:p[3])-.5)/5,h*(p[4]-1.25)/4)})}],
['They do not behave like tiny balls. Their motion is described by waves of probability.',(g,w,h,t)=>{g.beginPath();for(let x=0;x<w;x+=2){const u=(x-w/2)/w*6;g.lineTo(x,h/2-Math.exp(-u*u)*Math.cos(u*12-t*5)*h*.35)}g.stroke()}],
['Yet each one is detected in a single spot. Many spots together reveal the wave.',(g,w,h,t)=>{for(let i=0;i<Math.min(2500,t*380);i++){let x,k=i;do{x=(Math.sin(k*12.9898)*43758.5453%1+1)%1;k+=7777}while((Math.sin(k*78.233)*12543.1%1+1)%1>Math.cos((x-.5)*22)**2*Math.exp(-(((x-.5)*3)**2)));g.fillRect(x*w,(i*.618%1)*h,2,2)}}],
['Two particles can share one state, so their results are linked however far apart they are.',(g,w,h,t)=>{for(const[x,s]of[[w*.25,1],[w*.75,-1]]){g.beginPath();g.arc(x,h/2,h*.18,0,7);g.stroke();const a=Math.floor(t)%2?s:-s;g.beginPath();g.moveTo(x,h/2+a*h*.13);g.lineTo(x,h/2-a*h*.13);g.lineTo(x-7,h/2-a*(h*.13-11));g.moveTo(x,h/2-a*h*.13);g.lineTo(x+7,h/2-a*(h*.13-11));g.stroke()}}],
['The zoo is open. Meet the particles, discover the rules and run the experiments.',(g,w,h)=>{g.font=`${Math.round(h*.16)}px Spectral,serif`;g.textAlign='center';g.fillText('The Quantum Zoo',w/2,h*.55)}]];
function intro(){const d=document.createElement('dialog');d.setAttribute('aria-label','Introduction');d.innerHTML=`<canvas id="iv" style="aspect-ratio:1.7" aria-hidden="true"></canvas><p id="it" aria-live="polite" style="min-height:3.4em;margin-top:12px"></p><div class="dots" aria-hidden="true">${SCENES.map((_,n)=>`<i>${n+1}</i>`).join('')}</div><div class="row"><button id="ib">Back</button><button class="main" id="ip">Pause</button><button id="in">Next</button><button id="ix">Close</button></div>`;document.body.append(d);d.showModal();
let i=0,t=0,play=!RM,id,last;const show=()=>{$('#it').textContent=`${i+1} of ${SCENES.length}. ${SCENES[i][0]}`;$('#ip').textContent=play?'Pause':'Play';$$('.dots i',d).forEach((x,n)=>x.className=n<i?'done':n==i?'now':'')};
const go=n=>{i=Math.max(0,Math.min(SCENES.length-1,n));t=RM?8:0;show()};
const f=now=>{const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(play){t+=dt;if(t>8){if(i<SCENES.length-1)go(i+1);else{play=false;t=8;show()}}}const[g,w,h]=cx($('#iv'));g.fillStyle=g.strokeStyle=css('--cy');g.lineWidth=2;SCENES[i][1](g,w,h,t);id=requestAnimationFrame(f)};
const close=()=>{cancelAnimationFrame(id);d.remove()};d.onclose=close;$('#ix').onclick=()=>d.close();$('#ib').onclick=()=>go(i-1);$('#in').onclick=()=>go(i+1);$('#ip').onclick=()=>{if(!play&&i==SCENES.length-1&&t>=8)go(0);play=!play;show()};go(0);id=requestAnimationFrame(f);onLeave(()=>d.isConnected&&d.close())}
/* lesson visuals: one small live drawing per idea */
const wave=(g,w,y,A,k,ph,col,env=()=>1)=>{g.strokeStyle=css(col);g.lineWidth=2;g.beginPath();for(let x=0;x<=w;x+=2)g.lineTo(x,y-A*env(x/w)*Math.sin(k*x+ph));g.stroke()};
const VIZ={
duality:['Wavelength',(g,w,h,t,v)=>wave(g,w,h/2,h*.3,.02+v*.1,-t*4,'--cy',u=>Math.exp(-(((u-.5)*4)**2)))],
superposition:['Share of the second wave',(g,w,h,t,v)=>{wave(g,w,h*.2,h*.1*(1-v),.04,-t*3,'--vi');wave(g,w,h*.45,h*.1*v,.07,-t*3,'--mg');g.strokeStyle=css('--cy');g.beginPath();for(let x=0;x<=w;x+=2)g.lineTo(x,h*.77-h*.14*((1-v)*Math.sin(.04*x-t*3)+v*Math.sin(.07*x-t*3)));g.stroke()}],
interference:['Phase difference',(g,w,h,t,v)=>{const p=v*2*Math.PI;wave(g,w,h*.2,h*.1,.05,-t*3,'--vi');wave(g,w,h*.45,h*.1,.05,-t*3+p,'--mg');wave(g,w,h*.77,h*.2*Math.abs(Math.cos(p/2)),.05,-t*3+p/2,'--cy')}],
uncertainty:['Position spread',(g,w,h,t,v)=>{const s=.02+v*.25;wave(g,w,h*.32,h*.2,.15,0,'--cy',u=>Math.exp(-((u-.5)**2)/(4*s*s)));g.strokeStyle=css('--mg');g.beginPath();for(let x=0;x<=w;x+=2){const q=(x/w-.5)*s*14;g.lineTo(x,h*.9-h*.3*Math.exp(-q*q))}g.stroke();g.fillStyle=css('--mut');g.fillText('wave in position',8,14);g.fillText('spread in momentum',8,h*.58)}],
tunnel:['Barrier width',(g,w,h,t,v)=>{const a=w*.45,b=a+10+v*w*.25,k=.09,d=Math.exp(-(b-a)*.02);g.fillStyle=css('--mg');g.globalAlpha=.25;g.fillRect(a,h*.15,b-a,h*.7);g.globalAlpha=1;g.strokeStyle=css('--cy');g.lineWidth=2;g.beginPath();for(let x=0;x<=w;x+=2){const A=h*.25*(x<a?1:x<b?Math.exp(-(x-a)*.02):d),ph=x<a?k*x:x<b?k*a:k*(x-b+a);g.lineTo(x,h/2-A*Math.sin(ph-t*3))}g.stroke()}],
measurement:['Chance of the upper result',(g,w,h,t,v)=>{for(let i=0;i<120;i++){const up=((Math.sin((i+Math.floor(t))*12.9898)*43758.5453)%1+1)%1<v;g.fillStyle=css(up?'--cy':'--mg');g.beginPath();g.arc((i%20+.5)*w/20,(Math.floor(i/20)+.5)*h/6,5,0,7);g.fill()}}],
spin:['Turns of the particle, up to two',(g,w,h,t,v)=>{const a=v*4*Math.PI,y=h/2,r=h*.32;for(const[cx0,ang,col,lab]of[[w*.28,a,'--vi','direction in space'],[w*.72,a/2,'--cy','phase of the state']]){g.strokeStyle=g.fillStyle=css(col);g.lineWidth=2;g.beginPath();g.arc(cx0,y,r,0,7);g.stroke();g.beginPath();g.moveTo(cx0,y);g.lineTo(cx0+r*Math.sin(ang),y-r*Math.cos(ang));g.stroke();g.textAlign='center';g.fillText(lab,cx0,h-6)}}],
entangle:['Angle between the two detectors',(g,w,h,t,v)=>{const d=v*Math.PI,q=Math.sin(d/2)**2,line=Math.min(1,v);g.fillStyle=css('--cy');g.fillRect(w*.2,h*.82-q*h*.65,w*.2,q*h*.65);g.fillStyle=css('--mg');g.fillRect(w*.6,h*.82-line*h*.65,w*.2,line*h*.65);g.fillStyle=css('--mut');g.textAlign='center';g.fillText('entangled pairs',w*.3,h-6);g.fillText('simple hidden plan',w*.7,h-6);g.fillText('chance both sides agree',w/2,14)}],
atoms:['Energy level',(g,w,h,t,v)=>{const n=1+Math.round(v*3);wave(g,w,h/2,h*.32*Math.cos(t*(1+n)),n*Math.PI/w,0,'--cy')}]};
Object.assign(VIZ,ADVVIZ);
ROUTES.academy=el=>{const d=done(),got=LESSONS.filter(l=>d.includes('lesson-'+l.id)).length,rec=[...LESSONS].sort((a,b)=>a.level-b.level).find(l=>!d.includes('lesson-'+l.id));
el.innerHTML=`<h2>Quantum academy</h2><p class="mut">Each lesson has seven steps: intuition, picture, experiment, derivation, worked example, check, then explaining it in your own words.</p><div class="row"><a class="btn" href="#revise">Revision${revisionSet(99).length?` (${revisionSet(99).length} due)`:''}</a><a class="btn" href="#practice">Numerical practice</a><a class="btn" href="#progress">Your progress</a><a class="btn" href="#graph">Knowledge map</a></div><label class="sm" for="pr">${got} of ${LESSONS.length} lessons finished on this device</label><progress id="pr" max="${LESSONS.length}" value="${got}"></progress>${rec?`<div class="row"><a class="btn main" href="#lesson-${rec.id}">${got?'Continue':'Begin'}: ${rec.name}</a></div>`:'<p>You have finished every lesson. Revisit any one below.</p>'}
${LEVELS.map(v=>`<h3>${v[0]}</h3><p class="mut sm">${v[1]}</p><ul class="list">${LESSONS.filter(l=>l.level==v[2]).map(l=>`<li><a href="#lesson-${l.id}" class="${d.includes('lesson-'+l.id)?'done':''}">${l.name}</a></li>`).join('')}</ul>`).join('')}
<h3>How the ideas connect</h3><ul class="mut"><li>Waves that arrive as dots leads to superposition, then interference.</li><li>Waves also lead to the uncertainty principle and to tunnelling.</li><li>Superposition and measurement lead to spin, then entanglement.</li></ul><p class="sm mut">A researcher level, with field theory and operator methods, is planned and not yet written.</p>`};
ROUTES.library=el=>{el.innerHTML=`<h2>Discoveries and reference</h2><div class="row"><a class="btn" href="#library" data-j="tl">Timeline</a><a class="btn" href="#library" data-j="gl">Glossary</a><a class="btn" href="#library" data-j="my">Myths</a><a class="btn" href="#library" data-j="fq">Questions</a><a class="btn" href="#eq">Formulas</a></div>
<h3 id="tl" tabindex="-1">Timeline</h3><dl class="spec">${TIMELINE.map(t=>`<dt>${t[0]}</dt><dd><b>${t[1]}</b> ${t[2]}</dd>`).join('')}</dl>
<h3 id="gl" tabindex="-1">Glossary</h3><dl class="spec">${GLOSSARY.map(t=>`<dt>${t[0]}</dt><dd>${t[1]}</dd>`).join('')}</dl>
<h3 id="my" tabindex="-1">Myth and what is actually so</h3>${MYTHS.map(m=>`<details><summary>“${m[0]}”</summary><p>${m[1]}</p></details>`).join('')}
<h3 id="fq" tabindex="-1">Questions</h3>${FAQ.map(m=>`<details><summary>${m[0]}</summary><p>${m[1]}</p></details>`).join('')}
<h3>Sources to read next</h3>${refList([['Particle Data Group','https://pdg.lbl.gov'],['NIST fundamental constants (CODATA)','https://physics.nist.gov/cuu/Constants/'],['KATRIN neutrino mass limit, Max Planck Institute for Nuclear Physics','https://www.mpi-hd.mpg.de/mpi/en/public-relations/news/news-item/katrin-sets-new-limit-for-neutrino-mass'],['Feynman Lectures on Physics, volume III','https://www.feynmanlectures.caltech.edu/III_toc.html'],['Bell, “On the Einstein Podolsky Rosen paradox” (1964)','https://doi.org/10.1103/PhysicsPhysiqueFizika.1.195'],['CERN science pages','https://home.cern/science'],['Nobel Prize in Physics','https://www.nobelprize.org/prizes/physics/']])}`;
$$('[data-j]').forEach(a=>a.onclick=e=>{e.preventDefault();const t=$('#'+a.dataset.j);t.scrollIntoView();t.focus({preventScroll:true})})};
ROUTES.about=el=>{el.innerHTML=`<h2>About this zoo</h2><p>A free place to explore quantum physics, made by Digital Builds. Experiments calculate what the theory predicts. Drawings that are only pictures are labelled as pictures.</p><p>Nothing you type or click is sent anywhere by this site. Progress is kept in your browser. The fonts and libraries are packed inside the single-file version, so it works offline.</p><p>It includes three.js and KaTeX (MIT licence) and open typefaces under the SIL Open Font Licence.</p><p><a href="https://github.com/digital-builds-in/The-Quantum-zoo/issues" target="_blank" rel="noopener">Report a mistake</a></p><h3>Still being built</h3><ul>${LATER.map(x=>`<li>${x}</li>`).join('')}</ul><h3>Every hall</h3>${doors()}`;liveDoors(el)};
/* typesetting: KaTeX to MathML, so no stylesheet or fonts are needed */
let katexP;const loadKatex=()=>katexP||(katexP=new Promise((ok,no)=>{if(window.katex||inlineLib('lib-katex'))return window.katex?ok():no();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js';s.onload=ok;s.onerror=()=>{katexP=null;s.remove();no()};document.head.append(s)}));
function typeset(el){const n=$$('[data-tex]',el);if(!n.length)return;n.forEach(e=>e.textContent=e.dataset.tex);loadKatex().then(()=>n.forEach(e=>katex.render(e.dataset.tex,e,{output:'mathml',displayMode:!e.hasAttribute('data-inline'),throwOnError:false}))).catch(()=>{})}
/* each page takes a colour; graphs read it */
const HUE={'lab-slit':'#e8c872','lab-tunnel':'#ff7ab8','lab-oscillator':'#3fcf8e','lab-spin':'#5ab0ff','lab-entangle':'#d96bff','lab-collider':'#ff9a3c',atoms:'#ff7ab8','lab-gates':'#5ad1ee','lab-reactions':'#ff9a3c','lab-feynman':'#d96bff',academy:'#a9b8ff',revise:'#a9b8ff',progress:'#a9b8ff',practice:'#a9b8ff','lab-ghz':'#d96bff','lab-noise':'#5ab0ff','lab-solver':'#3fcf8e','lab-kinematics':'#ff9a3c','lab-math':'#a9b8ff',graph:'#a9b8ff',lesson:'#a9b8ff',eq:'#ff9a3c'};
function paint(key,id){const r=document.documentElement,p=key=='particle'&&P.find(x=>slug(x)==id),c=p?colourOf(p):HUE[key+'-'+id]||HUE[key];r.dataset.theme!='light'&&c&&key=='particle'?r.style.setProperty('--cy',c):r.style.removeProperty('--cy')}
/* router */
const MENU=[['',[['home','Home']]],
['Particles',[['atlas','Particle atlas'],['quarks','Quarks'],['leptons','Leptons'],['bosons','Bosons'],['hadrons','Hadrons'],['forces','Forces'],['standard-model','Standard Model']]],
['Subjects',[['quantum-mechanics','Quantum mechanics'],['quantum-computing','Quantum computing'],['particle-physics','Particle physics'],['mathematics','Mathematics']]],
['Do and learn',[['lab','Experiments'],['eq','Equations'],['atoms','Atoms'],['academy','Academy'],['reference','Reference'],['library','Glossary and history']]]];
const QUICK=[['atlas','Particles'],['quantum-mechanics','Mechanics'],['quantum-computing','Computing'],['lab','Experiments'],['academy','Academy']];
const TABS=[['home','Home'],['atlas','Particles'],['lab','Lab'],['academy','Learn'],['about','More']];
/* where each page belongs, for the highlighted link and the breadcrumb */
const SECTION={particle:'atlas',quarks:'atlas',leptons:'atlas',bosons:'atlas',hadrons:'atlas',forces:'atlas','standard-model':'atlas',lesson:'academy',revise:'academy',progress:'academy',practice:'academy',graph:'academy','quantum-mechanics':'academy','quantum-computing':'lab','particle-physics':'lab',mathematics:'academy',library:'reference'};
const TITLES=Object.fromEntries([...MENU.flatMap(g=>g[1]),['lab','Experiments'],['about','About']]);
function route(){rememberScroll();prefs();stir();const raw=location.hash.slice(1)||'home';
/* whole names first ('standard-model'), then name and detail ('quarks-beta', 'particle-electron-neutrino') */
let name=raw,id='';if(!Object.hasOwn(ROUTES,raw)){const whole=Object.keys(ROUTES).filter(k=>raw.startsWith(k+'-')).sort((a,b)=>b.length-a.length)[0];name=whole||raw;id=whole?raw.slice(whole.length+1):''}
live.forEach(f=>f());live=[];$('#search').open&&$('#search').close();const main=$('#main'),fn=Object.hasOwn(ROUTES,name)?ROUTES[name]:ROUTES.home,key=Object.hasOwn(ROUTES,name)?name:'home';
const el=document.createElement('div');el.className='enter';main.replaceChildren(el);paint(key,id);onPaint(()=>paint(key,id));fn(el,id);typeset(el);
el.insertAdjacentHTML('beforeend',`<footer><p>The Quantum Zoo, by Digital Builds. <a href="#about">About, privacy and what is coming</a></p></footer>`);
const link=(x,cur)=>`<a href="#${x[0]}"${x[0]==cur?' aria-current="page"':''}>${x[1]}</a>`,pick=list=>{let k=key;for(let n=0;n<3&&k;n++){if(list.some(x=>x[0]==k))return k;k=SECTION[k]}};
$('#nav').innerHTML=MENU.map(([t,l])=>`${t?`<p class="navh">${t}</p>`:''}${l.map(x=>link(x,pick(MENU.flatMap(g=>g[1])))).join('')}`).join('');
$('#quick').innerHTML=QUICK.map(x=>link(x,pick(QUICK))).join('');$('#tabs').innerHTML=TABS.map(x=>link(x,pick(TABS)||'about')).join('');
$('#menu').matches(':popover-open')&&$('#menu').hidePopover();
/* one level-one heading per page, for screen readers */
if(!$('h1',el)){const h2=$('h2',el);if(h2){const h1=document.createElement('h1');h1.className='page';h1.innerHTML=h2.innerHTML;h2.replaceWith(h1)}}
/* keep heading levels in order without changing how they look */
if(!$('h2',el))$$('h3',el).forEach(x=>x.setAttribute('aria-level','2'));
/* breadcrumb for pages that did not draw their own */
if(key!='home'&&!$('.crumbs',el)){const up=[];for(let k=id&&TITLES[key]?key:SECTION[key];k&&up.length<2;k=SECTION[k])TITLES[k]&&up.unshift(k);const own=$('h1',el);
own&&own.insertAdjacentHTML('beforebegin',`<nav class="crumbs" aria-label="Breadcrumb">${['home',...up].map(k=>`<a href="#${k}">${TITLES[k]}</a> / `).join('')}<span aria-current="page">${own.textContent}</span></nav>`)}
watch(el,key,id);
const h=$('h1',el);document.title=key=='home'?'The Quantum Zoo':(h?h.textContent+' | ':'')+'The Quantum Zoo';if(h&&key!='home'){const at=location.hash.slice(1),name=h.textContent;visit(at,name);key!='progress'&&markButton(el,at,name)}
enhance(el,key,id);restoreScroll()}
SYSRM.addEventListener('change',()=>route());
addEventListener('hashchange',()=>{route();$('#main').focus({preventScroll:true})});
/* search */
const INDEX=()=>[...MENU.flatMap(g=>g[1]).filter(x=>x[0]!='home').map(x=>[x[1],'Page','',x[0]]),...HADRONS.map(h=>[h.name,'Hadron',h.sym,'hadrons']),...P.map(p=>[p[1],'Particle',p[0]+' '+p[11],'particle-'+slug(p)]),...LESSONS.map(l=>[l.name,'Lesson',l.u.join(' '),'lesson-'+l.id]),...LABS.map(l=>[l[1],'Experiment',l[2],'lab-'+l[0]]),...EQS.map(e=>[e.name,'Equation',e.mean,'eq-'+e.id]),['Revision','Academy','Questions you should see again','revise'],['Numerical practice','Academy','Adaptive problems with misconception feedback','practice'],['Your progress','Academy','Lessons, accuracy and mastery','progress'],['Knowledge map','Academy','How the ideas connect','graph'],...GLOSSARY.map(g=>[g[0],'Glossary',g[1],'library']),...MYTHS.map(m=>[m[0],'Myth',m[1],'library'])];
function find(){const q=$('#q').value.trim().toLowerCase(),r=q?INDEX().map(x=>[x[0].toLowerCase().startsWith(q)?3:x[0].toLowerCase().includes(q)?2:q.length>2&&x[2].toLowerCase().includes(q)?1:0,x]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,12):[];
$('#hits').innerHTML=r.map(([,x])=>`<li><a href="#${x[3]}">${x[0]}<small>${x[1]}${x[3]=='library'?': '+x[2]:''}</small></a></li>`).join('')||(q?'<li>No match. Try a particle name or a word such as “spin”.</li>':'')}
$('#q').addEventListener('input',find);$('#searchBtn').onclick=()=>{const s=$('#search'),r=$('#searchBtn').getBoundingClientRect();s.showModal();const b=s.getBoundingClientRect();s.style.transformOrigin=`${r.left+r.width/2-b.left}px ${r.top+r.height/2-b.top}px`;$('#q').select();find()};
$('#search').addEventListener('click',e=>{if(e.target.closest('a'))$('#search').close()});
addEventListener('keydown',e=>{if(e.key=='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&!$('dialog[open]')){e.preventDefault();$('#searchBtn').click()}});
/* theme: follows the device until the reader chooses */
const dark=matchMedia('(prefers-color-scheme: dark)');
const theme=()=>{const c=store.get('theme-choice'),t=c=='light'||c=='dark'?c:dark.matches?'dark':'light';document.documentElement.dataset.theme=t;$('#theme').textContent=t=='light'?'Dark mode':'Light mode';$('#theme-sys').hidden=!c};
theme();$('#theme').onclick=()=>{store.set('theme-choice',document.documentElement.dataset.theme=='light'?'dark':'light');theme();repaint()};
$('#theme-sys').onclick=()=>{store.set('theme-choice',null);theme();repaint()};
dark.addEventListener('change',()=>{theme();repaint()});
$('[data-skip]').onclick=e=>{e.preventDefault();$('#main').focus()};
route();
