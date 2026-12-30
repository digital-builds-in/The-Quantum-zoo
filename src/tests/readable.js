/* press every button on every route, on a phone-sized touch screen in both themes, and check that no label becomes unreadable or vanishes */
const{open,launch,R}=require('./t');
const scan=()=>{
 const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 const rgba=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]};
 const over=(t,u)=>[0,1,2].map(i=>t[i]*t[3]+u[i]*(1-t[3])).concat(1);
 const lum=c=>{const f=v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4;return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
 const ground=el=>{const layers=[];for(let e=el;e;e=e.parentElement){layers.push(rgba(getComputedStyle(e).backgroundColor));
   /* the sliding highlight is a sibling drawn behind the selected button */
   if(e===el&&el.matches('[aria-pressed=true]')){const p=el.parentElement.querySelector(':scope>.pill');if(p&&getComputedStyle(p).opacity>.5&&rgba(getComputedStyle(el).backgroundColor)[3]<.5){const a=p.getBoundingClientRect(),q=el.getBoundingClientRect();if(Math.abs(a.left-q.left)<8&&Math.abs(a.top-q.top)<8)layers.push(rgba(getComputedStyle(p).backgroundColor))}}}
   let c=rgba(getComputedStyle(document.documentElement).getPropertyValue('--bg')||'#fff');for(const l of layers.reverse())c=over(l,c);return c};
 const bad=[];
 for(const el of document.querySelectorAll('button,[role=tab],#tabs a,#quick a,#nav a,.btn,summary')){const q=el.getBoundingClientRect(),s=getComputedStyle(el);
  if(!q.width||!q.height||s.visibility=='hidden'||el.disabled||!el.innerText.trim())continue;
  let op=1;for(let e=el;e;e=e.parentElement)op*=+getComputedStyle(e).opacity;
  const bg=ground(el),fg=over(rgba(s.color),bg),[a,b]=[lum(fg),lum(bg)].sort((x,y)=>y-x),ratio=(a+.05)/(b+.05);
  if(ratio<3||op<.5)bad.push(`${el.id?'#'+el.id:el.className||el.tagName} "${el.innerText.trim().slice(0,24)}" ${ratio.toFixed(2)}${op<.5?' faded':''}`)}
 return bad};
(async()=>{const b=await launch();const found=new Map;let presses=0;
for(const theme of['light','dark']){const{p,c,errs}=await open(b,{width:411,height:860});
 await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(t=>localStorage.setItem('qz2-theme-gallery',JSON.stringify(t)),theme);await p.reload();await p.waitForTimeout(500);
 const note=async(r,after)=>{for(const x of await p.evaluate(scan)){const k=theme+' '+r+' '+x;if(!found.has(k))found.set(k,after)}};
 for(const r of R){const go=async()=>{await p.evaluate(h=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(location.hash=='#'+h)dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=h},r);await p.waitForTimeout(250)};
  await go();await note(r,'on load');
  const n=(await p.$$('main button')).length;
  for(let i=0;i<Math.min(n,70);i++){if((await p.evaluate(()=>location.hash.slice(1)||'home'))!=r)await go();const bt=(await p.$$('main button'))[i];if(!bt)break;
   const name=await bt.evaluate(x=>x.textContent.trim().slice(0,20)).catch(()=>'');
   if(await bt.click({timeout:300,force:true}).then(()=>true).catch(()=>false)){presses++;await p.mouse.move(0,0);await p.waitForTimeout(60);await note(r,'after pressing '+name)}
   await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()))}}
 if(errs.length)console.log('errors',[...new Set(errs)]);await c.close()}
console.log(presses,'presses;',found.size,'unreadable');for(const[k,v]of[...found].slice(0,60))console.log(' ',k,'|',v);await b.close()})();
