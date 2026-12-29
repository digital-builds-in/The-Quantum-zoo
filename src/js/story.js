'use strict';
/* The scrolling story from the first Quantum Zoo: its galaxy, particle pictures, collider and equation drawings. */
const LOOK={u:['#ff9a3c','q',1.4,6.3],c:['#ffb03c','q',1.8,9.1],t:['#ff6a2e','q',2.4,11.237],d:['#ff7a3c','q',1.1,6.7],s:['#ff8f5a','q',1.5,7.97],b:['#ffa24a','q',2,9.62],
e:['#3fcf8e','o',2.2,5.71,3],'μ':['#39d6a6','o',1.3,8.02,1],'τ':['#6fdc6f','o',1.8,9.25,1],'νe':['#7be0b0','n',.35,-.3],'νμ':['#5fd0a0','n',.5,-.3],'ντ':['#8be88f','n',.7,-.3],
g:['#4d8dff','g',1,null],'γ':['#5ab0ff','w',1,null],Z:['#3ec6ff','z',1,10.96],W:['#6f9bff','z',1.6,10.905],H:['#d96bff','h',1,11.097]};
const colourOf=p=>LOOK[p[0]][0];
/* one moving picture per particle */
function picture(canvas){let cur,bump=1;
/* particle picture */
function orb(t){const[g,w,h]=cx(canvas),p=cur,X=w/2,Y=h/2,v=p.v||1,B=bump;bump*=.95;const R=h*.45+B*21,gr=g.createRadialGradient(X,Y,0,X,Y,R);
gr.addColorStop(0,p.c+'aa');gr.addColorStop(1,p.c+'00');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle=g.strokeStyle=p.c;g.lineWidth=2;const k=p.k;
if(k=='w'){g.beginPath();for(let i=0;i<=w;i+=3){const y=Y+Math.sin(i/21-t*5)*(h*.22+B*13)*Math.sin(i/w*3.14);i?g.lineTo(i,y):g.moveTo(i,y)}g.stroke()}
else if(k=='n'){g.globalAlpha=.25;g.fillRect(X-8,13,16,h-26);g.globalAlpha=1;for(let j=0;j<3;j++){const u=((t*v+j/3)%1)*(w+80)-40,y=Y+Math.sin(j*2.1)*h*.2;g.globalAlpha=.3;g.fillRect(u-47,y-1,47,2);g.globalAlpha=1;g.beginPath();g.arc(u,y,4,0,7);g.fill()}
const b=((t*.5)%1)*(X-8);g.fillStyle=tint('#9a9fc0');g.beginPath();g.arc(b<X-21?b:2*(X-21)-b,Y,5,0,7);g.fill()}
else if(k=='h'){for(let i=0;i<21;i++)for(let j=0;j<8;j++){const u=(i+.5)*w/21,y=13+j*(h-26)/7,r=Math.hypot(u-X,y-Y);g.beginPath();g.arc(u,y+Math.sin(r/13-t*4)*(5+B*9)*Math.exp(-r/(h*.7)),2,0,7);g.fill()}}
else if(k=='q'||k=='g'){const r=h*.2+B*13,q=[0,1,2].map(i=>{const a=t*v+i*2.094;return[X+Math.cos(a)*r,Y+Math.sin(a)*r]});g.lineWidth=k=='g'?3:1.5;g.beginPath();
q.forEach((a,i)=>{const b=q[(i+1)%3];if(k=='g'){for(let s=0;s<=20;s++){const f=s/20,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f+Math.sin(f*25-t*9)*5;s?g.lineTo(x,y):g.moveTo(x,y)}}else{g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}});g.stroke();
q.forEach((a,i)=>{g.fillStyle=[tint('#ff4d4d'),tint('#3ee07a'),tint('#4d8dff')][i];g.beginPath();g.arc(a[0],a[1],9,0,7);g.fill()})}
else if(k=='z'){g.beginPath();g.arc(X,Y,8+B*6,0,7);g.fill();for(let i=0;i<4;i++){const u=(t*v*.3+i/4)%1;g.globalAlpha=Math.max(0,.7-u*1.4);g.beginPath();g.arc(X,Y,10+u*h*.34,0,7);g.stroke()}g.globalAlpha=1}
else{g.beginPath();g.arc(X,Y,6+B*6,0,7);g.fill();for(let i=0;i<p.N;i++){const r=h*.2+i*h*.1+B*13,a=t*v*(1-i*.2)+i*6.283/p.N;g.globalAlpha=.25;g.lineWidth=1;g.beginPath();g.ellipse(X,Y,r*1.4,r*.8,0,0,7);g.stroke();g.globalAlpha=1;g.beginPath();g.arc(X+Math.cos(a)*r*1.4,Y+Math.sin(a)*r*.8,5,0,7);g.fill()}}}

canvas.onpointerdown=()=>{bump=2;tone('boom',.5)};
/* layers: dust behind, the particle with its own light and afterimage, dust in front */
const after=document.createElement('canvas');
const dust=(g,w,h,t,n,sz,a)=>{g.fillStyle=cur.c;for(let i=0;i<n;i++){const u=(i*.618+t*.012*(1+i%3)*sz)%1;g.globalAlpha=a*(.4+.6*Math.abs(Math.sin(t+i)));g.beginPath();g.arc(u*w,((i*.7548)%1)*h+Math.sin(t*.6+i)*6,sz,0,7);g.fill()}g.globalAlpha=1};
return{set(p){const[c,k,v,,N]=LOOK[p[0]];cur={c:tint(c),k,v,N};bump=1},draw(t){if(!canvas.clientWidth)return;orb(t);const g=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight,W=canvas.width,H=canvas.height;
if(!RM){if(after.width!=W||after.height!=H){after.width=W;after.height=H}const a=after.getContext('2d');a.globalCompositeOperation='destination-out';a.fillStyle=tint('rgba(0,0,0,.28)');a.fillRect(0,0,W,H);a.globalCompositeOperation='source-over';a.drawImage(canvas,0,0);
g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation=additive();g.globalAlpha=lit()?.22:.35;g.drawImage(after,0,0);g.restore();
g.globalCompositeOperation='destination-over';dust(g,w,h,t,26,1,.45);g.globalCompositeOperation='source-over';dust(g,w,h,t,5,3.2,.16)}}}}
const E=[
['E = hν','Planck–Einstein relation','Planck 1900 · Einstein 1905','A photon’s energy is its frequency ν times Planck’s constant h (6.626×10⁻³⁴ J·s). Wiggle faster, carry more: one ultraviolet photon can break a bond in your skin; a radio photon cannot.'],
['λ = h / p','de Broglie wavelength','de Broglie 1924 · Davisson and Germer 1927','Anything that moves has a wavelength: h over momentum p. An electron sped up by 100 V has λ ≈ 0.12 nm, atom-sized, so it diffracts. A thrown baseball has about 10⁻³⁴ m.'],
['Δx · Δp ≥ ħ/2','Heisenberg uncertainty principle','Heisenberg 1927 · Kennard 1927','Squeeze a wave into less space and its momentum spreads out. It is not clumsy equipment: a short pulse simply has no single wavelength. ħ is h ÷ 2π.'],
['iħ ∂ψ/∂t = Ĥψ','Schrödinger equation','Schrödinger 1926 · Born 1926','The wave function ψ holds everything we can know about a particle; the equation says how it changes in time, steered by total energy Ĥ. |ψ|² is the probability density of finding it at each spot.'],
['(iγ<sup>μ</sup>∂<sub>μ</sub> − m)ψ = 0','Dirac equation (ħ = c = 1)','Dirac 1928 · positron found by Anderson 1932','Quantum mechanics meets relativity for the electron. Spin ½ falls out automatically, and so does a mirror twin: the antielectron, found as the positron.']];
const EC=['The wave is a photon: faster wiggle, taller bar, more energy.','The curve is the electron’s matter wave: the faster it moves, the tighter the ripples.','Top curve: how well the position is known. Bottom: the spread of momentum. Squeeze one and the other widens.','The ripple is ψ travelling as a packet; the shaded hill is |ψ|², the odds of finding it at each spot.','Green and pink dots are an electron and positron, born together, flying apart, then annihilating in a flash.'];
/* equation pictures */
function eq(c,t){const[g,w,h]=cx(c),v=+c.dataset.v,Y=h/2,s=c.u==null?(Math.sin(t*.7)+1)/2:c.u,A=h*.26;g.lineWidth=2;g.strokeStyle=g.fillStyle=tint('#e8c872');g.font='12px Hanken Grotesk';
const wv=(f,a,ph,x1)=>{g.beginPath();for(let x=0;x<=x1;x+=2){const y=Y+Math.sin(x*f-ph)*a;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()};
if(v==0){g.strokeStyle=g.fillStyle=tint(`hsl(${260-s*230},90%,70%)`);wv(.04+s*.12,A,t*6,w*.8);const b=h*(.15+.7*s);g.fillRect(w*.88,h-8-b,w*.06,b);g.fillText('E',w*.88,h-b-14)}
else if(v==1){const f=.03+.13*s;wv(f,A,t*4,w);g.fillText(s>.5?'fast: short wavelength':'slow: long wavelength',13,19)}
else if(v==2){const sg=13+s*55,pg=1300/sg;g.fillText('where: Δx',13,19);g.fillText('how fast: Δp',13,h-8);g.globalAlpha=.8;g.beginPath();for(let x=0;x<=w;x+=2){const y=h*.46-Math.exp(-((x-w/2)**2)/(2*sg*sg))*h*.34;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.strokeStyle=tint('#8fd0ff');g.beginPath();for(let x=0;x<=w;x+=2){const y=h-24-Math.exp(-((x-w/2)**2)/(2*pg*pg))*h*.34;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
else if(v==3){const c0=((t*55)%(w+200))-100;g.beginPath();for(let x=0;x<=w;x+=2){const e=Math.exp(-(((x-c0)/55)**2)),y=Y+Math.cos(x*.25-t*8)*e*h*.3;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.globalAlpha=.3;g.beginPath();g.moveTo(0,h-8);for(let x=0;x<=w;x+=2)g.lineTo(x,h-8-Math.exp(-2*(((x-c0)/55)**2))*h*.3);g.lineTo(w,h-8);g.fill();g.globalAlpha=1;g.fillText('|ψ|²',13,19)}
else{const u=(t%4)/4,r=(u<.5?u:1-u)*2*w*.3,a=t*3;for(const[d,col]of[[1,tint('#3fcf8e')],[-1,tint('#ff7ab8')]]){g.fillStyle=col;g.beginPath();g.arc(w/2+Math.cos(a)*r*d,Y+Math.sin(a)*r*d*.6,6,0,7);g.fill()}if(r<12){g.fillStyle=tint('#fff');g.globalAlpha=1-r/12;g.beginPath();g.arc(w/2,Y,26-r,0,7);g.fill();g.globalAlpha=1}g.fillStyle=tint('#e8c872');g.fillText('electron + positron: born and annihilated',13,19)}}

const EQLINK=['planck','debroglie','heisenberg','schrodinger','dirac'];
const FGL=[['q','Quarks','They feel the strong, electromagnetic and weak forces, and are never seen alone. They build protons and neutrons.'],['l','Leptons','They never feel the strong force: three charged leptons and three neutrinos.'],['f','Force carriers','The photon (electromagnetism), gluon (strong force) and W and Z (weak force) carry the three forces of the Standard Model.'],['h','Higgs','The only known elementary particle with no spin.']];
const RH=[['Bars','bars','Each bar is one slice of mass. Its height is how far the data sits above or below pure background, in σ: one typical noise size.'],['Zero line','zero','Zero means exactly what background alone predicts: no new particle.'],['5σ line','five','The usual bar for a discovery. A fluke this big happens about once in 3.5 million tries.'],['The bump','bump','A real particle piles events into a few neighbouring bars at its mass. The bump grows with more data while the noise stays the same size.']];
const RC=[['Bend','bend','A magnetic field bends charged particles. The bend direction shows the sign of the charge; a gentle bend means a fast particle.'],['Dashed','dash','Neutral particles leave no track in the tracker, so they are drawn dashed and straight. Neutrinos draw nothing: they escape unseen.'],['Colours','col','Colour marks which particle was made. This is a cartoon: real quarks and gluons appear as sprays of ordinary particles.']];
/* mini animations on the hall doors */
const DOOR={
atlas:(g,w,h,t)=>[tint('#ff9a3c'),tint('#3fcf8e'),tint('#5ab0ff'),tint('#d96bff'),tint('#ffb03c'),tint('#7be0b0'),tint('#4d8dff')].forEach((c,i)=>{g.fillStyle=c;g.shadowColor=c;g.shadowBlur=12;g.beginPath();g.arc(w/2+Math.cos(t*(.4+i*.09)+i)*w*(.1+i*.05),h/2+Math.sin(t*(.6+i*.07)+i*2)*h*.3,4+i%3,0,7);g.fill()}),
academy:(g,w,h,t)=>{for(const[c,f,o]of[[tint('#a9b8ff'),.05,0],[tint('#ff7ab8'),.065,1]]){g.strokeStyle=c;g.lineWidth=2;g.beginPath();for(let x=0;x<=w;x+=3)g.lineTo(x,h/2+Math.sin(x*f-t*3+o)*h*.24);g.stroke()}},
lab:(g,w,h,t)=>{for(let i=0;i<420;i++){const u=(i*.618)%1,v=(i*.7548)%1;if(Math.cos((u-.5)*20)**2*Math.exp(-(((u-.5)*3)**2))>(i*.5698)%1){g.fillStyle=tint('#e8c872');g.globalAlpha=(t*60+i)%420/420;g.fillRect(u*w,8+v*(h-16),2.5,2.5)}}},
eq:(g,w,h,t)=>{g.font=`italic 300 ${Math.min(34,w*.13)}px Spectral,serif`;g.textAlign='center';['E = hν','λ = h/p','iħ ∂ψ/∂t = Ĥψ'].forEach((s,i)=>{const u=(t*.25+i/3)%1;g.globalAlpha=Math.sin(u*Math.PI);g.fillStyle=tint('#e8c872');g.fillText(s,w/2,h*(1-u))})},
atoms:(g,w,h,t)=>{g.fillStyle=tint('#fff');g.beginPath();g.arc(w/2,h/2,4,0,7);g.fill();for(let i=0;i<320;i++){const a=i*2.39996+t*.3,r=Math.sqrt(i/320)*h*.46;g.fillStyle=i%2?tint('#a9b8ff'):tint('#ff7ab8');g.globalAlpha=.9-i/420;g.fillRect(w/2+Math.cos(a)*r*(w>h*1.4?1.6:.9),h/2+Math.sin(a)*r*(w>h*1.4?.75:.9),2.2,2.2)}},
library:(g,w,h,t)=>{g.strokeStyle=tint('#e8c872');g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();g.font='12px Hanken Grotesk';g.textAlign='center';TIMELINE.forEach((e,i)=>{const x=((i*70-t*30)%(TIMELINE.length*70)+TIMELINE.length*70)%(TIMELINE.length*70)-35;g.fillStyle=tint('#e8c872');g.beginPath();g.arc(x,h/2,4,0,7);g.fill();g.fillStyle=tint('#e8eaf6');g.fillText(e[0],x,h/2+(i%2?22:-14))})},
pair:(g,w,h,t)=>{const r=Math.min(w,h)*.28,a=t*.8,x=Math.cos(a)*r,y=Math.sin(a)*r*.6;g.strokeStyle=tint('#e8c872');g.lineWidth=1.5;g.beginPath();g.ellipse(w/2,h/2,r,r*.6,0,0,7);g.globalAlpha=.35;g.stroke();g.globalAlpha=1;g.beginPath();g.moveTo(w/2+x,h/2+y);g.lineTo(w/2-x,h/2-y);g.stroke();for(const[d,c]of[[1,tint('#e8c872')],[-1,tint('#e8eaf6')]]){g.fillStyle=c;g.beginPath();g.arc(w/2+x*d,h/2+y*d,7,0,7);g.fill()}}};
const DOORHUE={atlas:'#3fcf8e',academy:'#a9b8ff',lab:'#e8c872',eq:'#ff9a3c',atoms:'#ff7ab8',library:'#5ab0ff'};
const DOORCTA={atlas:['Particles','Open the atlas'],academy:['Lessons','Start learning'],lab:['Experiments','Enter the lab'],eq:['Equations','Work them out'],atoms:['Orbitals','Look inside'],library:['History','Read on']};
const ARROW='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 15 15 5M7 5h8v8"/></svg>';
const doors=()=>`<div class="doors">${HALLS.map(h=>`<a href="#${h[0]}" style="--ac:${DOORHUE[h[0]]}"><canvas data-door="${h[0]}" aria-hidden="true"></canvas><small>${DOORCTA[h[0]][0]}</small><b>${h[1]}</b><p>${h[2]}</p><span class="enter-hall">${DOORCTA[h[0]][1]}</span></a>`).join('')}</div>`;
/* section heading: the stop number of the tour, the title, then two columns of fine print */
const chapter=(n,title,lead,a,b)=>`<div class="chapter"><span class="num" aria-hidden="true">${n}</span><div><h2>${title}</h2><p class="lead">${lead}</p></div><ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul><ul>${b.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
ROUTES.home=el=>{el.classList.add('story');el.innerHTML=`<div class="hero">${hero()}</div>
<section id="zoo" tabindex="-1">${chapter('01','The particles','Everything in the Standard Model, one family at a time.',['6 quarks','6 leptons'],['4 force carriers','1 Higgs'])}<div class="fam" id="fam"></div><p class="lead" id="gl"></p><div class="car" id="car"></div>
<div class="pn" id="pn"><div><canvas id="mc" role="img" aria-label="Animated picture of the selected particle; tap to poke it"></canvas><div class="stat" id="stat"></div><div class="rl"><i id="dot"></i><u style="left:8%">eV</u><u style="left:32%">keV</u><u style="left:56%">MeV</u><u style="left:80%">GeV</u></div><div class="fl">The ruler is logarithmic: each tick is 1,000 times heavier than the last.</div><div class="fl" id="fl"></div></div><div><div class="hd" id="hd"></div><ol class="steps" id="stp"></ol></div></div>
<div class="row"><button class="btn" id="tour" aria-pressed="false">Play tour</button><a class="btn" href="#atlas">Compare all 17</a></div></section>
<section id="how" tabindex="-1">${chapter('02','How we find them','Particles are far too small to see. We smash things together, record the debris and look for what should not be there.',['Collide','Record the tracks'],['Subtract the background','Look for a bump'])}
<div class="bench"><canvas id="col" role="img" aria-label="A collision with particle tracks curving out of the centre"></canvas><div><h3>Smash</h3><p>More energy lets heavier particles appear (E = mc²). Tap a particle to see what it takes, then tap the picture to collide again.</p><label class="ctl" for="en">Collision energy<output id="ev0"></output></label><input id="en" type="range" min="5" max="13.2" step=".05" value="9"><div class="lit" id="lit"></div><button class="btn" id="sm">Smash</button><div class="lit rd" id="rc"></div><p class="fl"></p></div></div>
<div class="bench r"><div><h3>Hunt the bump</h3><p>Every measurement carries random noise. A real particle adds a pile-up at one mass. Record more collisions and watch the Higgs emerge near 125 GeV. This is simulated data.</p><label class="ctl" for="dn">Collisions recorded<output id="dn0"></output></label><input id="dn" type="range" min="2" max="7.5" step=".02" value="3"><p class="fl" id="sg"></p><div class="lit rd" id="rh"></div><p class="fl"></p></div><canvas id="hist" role="img" aria-label="Data minus background by mass, with a bump near 125 GeV"></canvas></div></section>
<section id="eqs5">${chapter('03','Five equations','Drag each picture and watch the symbols take on meaning.',['Planck–Einstein','de Broglie','Heisenberg'],['Schrödinger','Dirac'])}${E.map((e,i)=>`<div class="qrow"><div><canvas class="ev" data-v="${i}" role="img" aria-label="${e[1]}, drawn"></canvas><input class="rg" type="range" min="0" max="1" step=".01" aria-label="Drag to change: ${e[1]}"><small>Drag to explore. ${EC[i]}</small></div><div><h3>${e[1]}</h3><small>${e[2]}</small><div class="fx" tabindex="0">${e[0]}</div><p>${e[3]}</p><a href="#eq-${EQLINK[i]}">Work with this equation</a></div></div>`).join('')}</section>
<a class="feature" href="#lab-two"><span class="thumb"><canvas data-door="pair" aria-hidden="true"></canvas></span><strong>Entangle two qubits</strong><span class="fine">Two-qubit laboratory<br>CNOT, CZ and Bell states</span><span class="go-arrow">${ARROW}</span></a>
<section id="pages"><h2>Start with the pages</h2><p class="lead">Each family and each subject has its own page, with animations, quizzes and sources.</p>${journalPanel()}${MENU.slice(1,3).map(([t,l])=>`<h3>${t}</h3><div class="row">${l.map(([k,n])=>`<a class="btn" href="#${k}">${n}</a>`).join('')}</div>`).join('')}</section>
<section>${chapter('04','Go further','Six halls, each with its own things to play with.',['Atlas','Academy','Laboratory'],['Equations','Atoms','Library'])}${doors()}</section>`;
const q=s=>$(s,el),mc=q('#mc'),pic=picture(mc),colC=q('#col'),hs=q('#hist'),en=q('#en'),dn=q('#dn');
centrepiece(q('#art'));
$$('[data-to]',el).forEach(b=>b.onclick=()=>q('#'+b.dataset.to).scrollIntoView({behavior:RM?'auto':'smooth'}));q('#intro').onclick=intro;
/* particle carousel */
let F='q',I=0,tour=0,tm,swapT;const ORDER=P.slice().sort((a,b)=>'qlfh'.indexOf(a[2])-'qlfh'.indexOf(b[2])||a[3]-b[3]||a[4]-b[4]),fam=()=>ORDER.filter(p=>p[2]==F);
const famTabs=()=>q('#fam').innerHTML=FGL.map(f=>`<button data-f="${f[0]}" aria-pressed="${f[0]==F}">${f[1]}</button>`).join('');
const chips=()=>{const l=fam();q('#gl').textContent=FGL.find(f=>f[0]==F)[2];q('#car').innerHTML=l.length>1?l.map((p,j)=>`<button class="chip" aria-pressed="${j==I}" style="--ac:${colourOf(p)}" data-i="${j}"><span>${p[0]}</span>${p[1]}<small>${p[3]<4?'Generation '+['','I','II','III'][p[3]]:p[6]=='0'?'massless':p[6]}</small></button>`).join(''):''};
const show=()=>{const p=fam()[I];pic.set(p);q('#pn').style.setProperty('--ac',colourOf(p));
q('#hd').innerHTML=`<div><div class="yr">${p[9]}</div><div class="by">${p[10]}</div></div><div class="sy">${p[0]}</div>`;
q('#stat').innerHTML=[['Charge',p[5]],['Mass',p[6].replace('under','<')],['Spin',p[7]]].map(a=>`<div><b>${a[1]}</b><small>${a[0]}</small></div>`).join('');
const e=LOOK[p[0]][3];q('#dot').style.left=(e==null?0:(e+1)/12.5*100)+'%';
q('#fl').textContent=`Interacts with: ${[...p[8]].map(c=>FORCE[c].toLowerCase()).join(', ')}. Antiparticle: ${MORE[slug(p)][0]}`;
q('#stp').innerHTML=[['In plain words',p[11]],['Picture it',p[12]],['Where the simple story breaks',p[13]],[p[1],`<a href="#particle-${slug(p)}">Open its full page, with 3D view and sources</a>`]].map((a,j)=>`<li style="animation-delay:${[130,210,340,450][j]}ms"><h3>${a[0]}</h3><p>${a[1]}</p></li>`).join('')};
const swap=()=>{q('#pn').classList.add('out');clearTimeout(swapT);swapT=setTimeout(()=>{show();q('#pn').classList.remove('out')},RM?0:233)};
const stop=()=>{tour=0;clearInterval(tm);q('#tour').textContent='Play tour';q('#tour').setAttribute('aria-pressed',false)};
const centre=()=>{const c=$('.chip[aria-pressed=true]',el);c&&c.parentNode.scrollTo({left:c.offsetLeft-c.parentNode.clientWidth/2+c.clientWidth/2,behavior:'smooth'})};
q('#fam').onclick=e=>{const b=e.target.closest('button');if(b){stop();F=b.dataset.f;I=0;famTabs();chips();swap()}};
q('#car').onclick=e=>{const b=e.target.closest('.chip');if(b){stop();I=+b.dataset.i;chips();swap();centre()}};
q('#tour').onclick=()=>{if(tour)return stop();tour=1;q('#tour').textContent='Pause tour';q('#tour').setAttribute('aria-pressed',true);tm=setInterval(()=>{const n=ORDER[(ORDER.indexOf(fam()[I])+1)%ORDER.length];F=n[2];I=fam().indexOf(n);famTabs();chips();swap();centre()},RM?9000:6000)};
onLeave(()=>{clearInterval(tm);clearTimeout(swapT)});
/* collider and bump hunt */
const fe=x=>{const v=10**x;return v>=1e12?(v/1e12).toFixed(1)+' TeV':v>=1e9?(v/1e9).toFixed(1)+' GeV':v>=1e6?(v/1e6).toFixed(1)+' MeV':(v/1e3|0)+' keV'};
const th=p=>{const x=LOOK[p[0]][3];return x==null||x<0?-9:'ql'.includes(p[2])?x+.301:x};
const ZR=Array.from({length:24},()=>Math.sqrt(-2*Math.log(Math.random()||.5))*Math.cos(6.283*Math.random()));
let ev=null,T=0,hl='',hc='';
q('#lit').innerHTML=P.map((p,j)=>`<button style="--k:${colourOf(p)}" data-j="${j}" title="${p[1]}" aria-label="${p[0]} ${p[1]}">${p[0]}</button>`).join('');
const lt=()=>{q('#ev0').textContent=fe(+en.value);$$('#lit button',el).forEach((b,j)=>b.classList.toggle('on',th(P[j])<=+en.value))};
const smash=()=>{const E0=+en.value,l=P.filter(p=>th(p)<=E0),n=5+Math.round((E0-5)*3.5);const made=[];ev={t:T,power:.5+(E0-5)/9,r:Array.from({length:n},()=>{const p=l[Math.random()*l.length|0];made.push(p);const c0=p[5][0],s=c0=='0'?0:c0=='+'?1:c0=='±'?(Math.random()<.5?1:-1):-1;return{a:Math.random()*6.283,k:s*(.006+Math.random()*.03),s,l:.45+Math.random()*.55,c:colourOf(p),nu:LOOK[p[0]][1]=='n'}})};ev.tags=collisionTags(made,colourOf)};
en.oninput=lt;q('#sm').onclick=colC.onclick=smash;q('#lit').onclick=e=>{const b=e.target.closest('button');if(b){en.value=Math.max(5,th(P[+b.dataset.j])+.02);lt();smash()}};lt();
const tapl=(id,A,set)=>{const box=q('#'+id),out=box.nextElementSibling,d='Tap a label to see what it means.';out.textContent=d;box.innerHTML=A.map((a,i)=>`<button data-i="${i}" aria-pressed="false">${a[0]}</button>`).join('');box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=A[+b.dataset.i],on=!b.classList.contains('on');$$('button',box).forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed',false)});b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);set(on?a[1]:'');out.textContent=on?a[2]:d}};
tapl('rh',RH,v=>hl=v);tapl('rc',RC,v=>hc=v);
function col(t){const[g,w,h]=cx(colC);collision(g,w,h,t,ev,hc)}
function hist(){const[g,w,h]=cx(hs),N=10**+dn.value,n=24,Y=h/2,k=(h/2-26)/6,bw=w/n;let z2=0;
q('#dn0').textContent=N>=1e6?(N/1e6).toFixed(1)+' million':Math.round(N).toLocaleString('en-IN');
const bars=ZR.map((z,i)=>{const m=105+(i+.5)*55/n,b=N*Math.exp(-(m-105)/32)/11.5,s=N*.00045*Math.exp(-(((m-125)/2)**2)/2);z2+=s*s/b;return[m,s/Math.sqrt(b)+z]}),Z=Math.sqrt(z2);
g.font='12px Hanken Grotesk';g.lineWidth=hl=='zero'?3:1;g.strokeStyle=hl=='zero'?tint('#fff'):tint('rgba(255,255,255,.2)');g.beginPath();g.moveTo(0,Y);g.lineTo(w,Y);g.stroke();
g.setLineDash([4,4]);g.lineWidth=hl=='five'?3:1;g.strokeStyle=hl=='five'?tint('#e8c872'):tint('rgba(232,200,114,.55)');g.beginPath();g.moveTo(0,Y-5*k);g.lineTo(w,Y-5*k);g.stroke();g.setLineDash([]);g.fillStyle=tint('#9a9fc0');g.fillText('5σ: discovery',w-84,Y-5*k-5);
if(hl=='bump'){g.fillStyle=tint('rgba(217,107,255,.16)');g.fillRect(w*15/55,0,w*10/55,h)}
bars.forEach(([m,p],i)=>{p=Math.max(-6,Math.min(6,p));g.fillStyle=Z>=5&&Math.abs(m-125)<3.5?tint('#d96bff'):tint('#e8c872');g.globalAlpha=hl=='bars'?.65+.35*Math.sin(T*6):.85;g.fillRect(i*bw+2,p>0?Y-p*k:Y,bw-4,Math.abs(p)*k||1)});
g.globalAlpha=1;g.fillStyle=tint('#9a9fc0');g.fillText('105',3,h-6);g.fillText('125 GeV',w*.364-22,h-6);g.fillText('160',w-24,h-6);
q('#sg').textContent=`Excess near 125 GeV: ${Z.toFixed(1)}σ. ${Z>=5?'Past 5σ, physicists call it a discovery.':'Not yet a discovery: that takes 5σ.'}`}

/* draw only what is on screen */
const vis=new Set,io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target)));
$$('canvas',el).forEach(c=>io.observe(c));onLeave(()=>io.disconnect());
$$('.rg',el).forEach((r,i)=>r.oninput=()=>$$('.ev',el)[i].u=+r.value);
famTabs();chips();show();
loop((dt,t)=>{T=RM?2:t;vis.forEach(c=>{if(c==mc)pic.draw(T);else if(c==colC)col(T);else if(c==hs)hist();else if(c.classList.contains('ev'))eq(c,T);else if(c.dataset.door){const[g,w,h]=cx(c);DOOR[c.dataset.door](g,w,h,T)}})})};
/* hall doors animate wherever they appear */
function liveDoors(el){const all=$$('[data-door]',el);all.length&&loop((dt,t)=>(!RM||dirty())&&all.forEach(c=>{if(!c.clientWidth)return;const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const[g,w,h]=cx(c);DOOR[c.dataset.door](g,w,h,RM?2:t)}))}
