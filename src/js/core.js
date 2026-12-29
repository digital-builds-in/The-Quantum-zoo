'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem('qz2-'+k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem('qz2-'+k,JSON.stringify(v))}catch{}}};
/* motion: the system setting, or the visitor's own switch */
const SYSRM=matchMedia('(prefers-reduced-motion:reduce)');let RM;
/* picture quality: small or modest devices start low; a slow frame rate also drops it */
const MODEST=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4||matchMedia('(max-width:600px)').matches;
let LOW,slow=false,HELD=false;
function prefs(){HELD=store.get('still',false);RM=SYSRM.matches||HELD;const q=store.get('quality','auto');LOW=q=='low'||(q=='auto'&&(MODEST||slow));document.documentElement.classList.toggle('still',RM)}
prefs();
/* true for a moment after the visitor does something */
let until=0;const stir=()=>{until=performance.now()+250},dirty=()=>performance.now()<until;stir();['input','change','click','keydown','pointerup'].forEach(e=>addEventListener(e,stir,true));addEventListener('resize',stir);
/* colours for drawings: lines and fills may be brighter than the orange used for small text */
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n=='--cy'?'--gfx':n).trim();
const ROUTES={};let live=[];               // cleanup functions for the page on screen
const onLeave=f=>live.push(f);
/* most drawings repaint by themselves after any tap. The rest leave a way to do it here, for theme and quality changes */
const painters=new Set,onPaint=f=>{painters.add(f);onLeave(()=>painters.delete(f))},repaint=()=>{stir();painters.forEach(f=>f())};
/* animation loop that dies with the page */
function loop(fn){let id,last,off;const step=t=>{const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;fn(dt,t/1000);if(!off)id=requestAnimationFrame(step)};id=requestAnimationFrame(step);const stop=()=>{off=1;cancelAnimationFrame(id)};onLeave(stop);return stop}
function cx(c){const d=Math.min(LOW?1.5:2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!=Math.round(w*d)||c.height!=Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return[g,w,h]}
/* line plot: series=[{y:fn or array,color,fill}] over [x0,x1] */
function plot(c,{x0,x1,y0=0,y1,series,xlabel='',ylabel='',marks=[]}){const[g,w,h]=cx(c),L=8,B=h-24,T=22,X=x=>L+(x-x0)/(x1-x0)*(w-2*L),Y=y=>B-(y-y0)/(y1-y0||1)*(B-T);
g.strokeStyle=css('--ln');g.fillStyle=css('--mut');g.font='12px sans-serif';g.lineWidth=1;g.beginPath();g.moveTo(L,Y(0));g.lineTo(w-L,Y(0));g.stroke();
g.textAlign='left';g.fillText(ylabel,L,13);g.fillText(+x0.toPrecision(3),L,h-7);g.textAlign='right';g.fillText(+x1.toPrecision(3),w-L,h-7);g.textAlign='center';g.fillText(xlabel,w/2,h-7);
for(const s of series){const n=s.data?s.data.length:240;g.beginPath();for(let i=0;i<n;i++){const x=x0+(x1-x0)*i/(n-1),y=s.data?s.data[i]:s.y(x);i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y))}g.strokeStyle=css(s.color);g.lineWidth=2;g.stroke();if(s.fill){g.lineTo(X(x1),Y(0));g.lineTo(X(x0),Y(0));g.globalAlpha=.22;g.fillStyle=css(s.color);g.fill();g.globalAlpha=1}}
for(const m of marks){g.fillStyle=css(m.color||'--mg');g.beginPath();g.arc(X(m.x),Y(m.y),5,0,7);g.fill()}return{X,Y,g}}
/* drawings are made for the theme on screen. On the light one, pale colours are made richer, never muddy: same hue, full strength */
const lit=()=>document.documentElement.dataset.theme!='dark';
const TINTS={'#fff':'#111111','#ffffff':'#111111','#e8c872':'#e8650a','#e8eaf6':'#111111','#9a9fc0':'#5c5e69','#fff3cf':'#ffb27a','#38437a':'#9aa0bd','#263060':'#c5c9dc','#5ad1ee':'#0a84ff','#e58ac9':'#e0308f','#ffe9b0':'#ffb27a','#8fa2ff':'#4f6dff'};
function richer(h){const[r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;
  if(!d)return'#'+h;const H=60*(mx==r?((g-b)/d+6)%6:mx==g?(b-r)/d+2:(r-g)/d+4),S=Math.max(.85,d/(1-Math.abs(2*l-1))),L=Math.min(l,H>35&&H<190?.43:.53);
  return'#'+[0,8,4].map(n=>{const k=(n+H/30)%12,v=L-S*Math.min(L,1-L)*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(v*255).toString(16).padStart(2,'0')}).join('')}
function tint(c){if(!lit())return c;const k=c.toLowerCase();if(TINTS[k])return TINTS[k];
  if(k[0]=='#')return richer(k.length==4?[...k.slice(1)].map(x=>x+x).join(''):k.slice(1,7));
  if(k.startsWith('hsl(')){const h=parseFloat(k.slice(4));return k.replace(/(\d+(\.\d+)?)%\)$/,(m,v)=>`${Math.min(+v,h>35&&h<190?40:52)}%)`)}
  return k.replace(/^rgba\(255, ?255, ?255,/,'rgba(17,17,17,').replace(/^rgba\(232,200,114,/,'rgba(232,101,10,').replace(/^rgba\(169,184,255,/,'rgba(79,109,255,').replace(/^rgba\(217,107,255,/,'rgba(160,60,230,')}
/* adding light only shows on a dark ground */
const additive=()=>lit()?'source-over':'lighter';
/* labelled slider that reports its value */
const slider=(id,label,min,max,step,val,unit='')=>`<label class="ctl" for="${id}">${label}<output id="${id}o">${val}${unit}</output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-unit="${unit}"></label>`;
function bind(ids,fn){const run=()=>{const v={};ids.forEach(i=>{const e=$('#'+i);v[i]=+e.value;$('#'+i+'o').textContent=e.value+e.dataset.unit});fn(v)};ids.forEach(i=>$('#'+i).addEventListener('input',run));run();return run}
/* for sliders whose handler only draws, so it is safe to run again */
const draws=(ids,fn)=>{const run=bind(ids,fn);onPaint(run);return run};
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const done=()=>store.get('done',[]);const markDone=id=>{const d=done();if(!d.includes(id)){d.push(id);store.set('done',d)}};
