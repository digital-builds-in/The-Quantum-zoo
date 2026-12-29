/* operate every control on every route: buttons, sliders, selects, checkboxes, in-page links */
const{open,launch,R}=require('./t');
(async()=>{const b=await launch();const{p,c,errs,net}=await open(b,{width:1100,height:800});let tot={button:0,range:0,select:0,check:0,summary:0,link:0};const broken=new Set();
for(const r of R){const go=()=>p.evaluate(h=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(location.hash=='#'+h)dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=h},r);await go();await p.waitForTimeout(400);
for(const h of await p.$$eval('a[href^="#"]',a=>a.map(x=>x.getAttribute('href').slice(1)))){tot.link++;if(!R.includes(h)&&!['main','library'].includes(h))broken.add(h)}
for(const e of await p.$$('main input[type=range]')){await e.evaluate(x=>{for(const v of[x.min,x.max,(+x.min+ +x.max)/2]){x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))}}).catch(()=>{});tot.range++}
for(const e of await p.$$('main select')){const vals=await e.$$eval('option',o=>o.map(x=>x.value)).catch(()=>[]);for(const v of vals.slice(0,45)){await e.selectOption(v,{timeout:500}).catch(()=>{});}tot.select++}
for(const e of await p.$$('main input[type=checkbox]')){await e.click({timeout:500}).catch(()=>{});await e.click({timeout:500}).catch(()=>{});tot.check++}
for(const e of await p.$$('main summary')){await e.click({timeout:500}).catch(()=>{});tot.summary++}
const n=(await p.$$('main button')).length;
for(let i=0;i<Math.min(n,60);i++){if((await p.evaluate(()=>location.hash.slice(1)||'home'))!=r){await go();await p.waitForTimeout(200)}const bt=(await p.$$('main button'))[i];if(!bt)break;await bt.click({timeout:400,force:true}).then(()=>tot.button++).catch(()=>{});await p.evaluate(()=>document.querySelectorAll('dialog[open]:not(#search)').forEach(d=>d.close()))}
const und=await p.evaluate(()=>/\bundefined\b|\bNaN\b|\[object|Infinity/.test(document.querySelector('main').innerText));if(und)errs.push(r+' shows undefined/NaN after use')}
console.log(tot,'broken links',[...broken],'errors',[...new Set(errs)],'network',[...new Set(net)]);await b.close()})();
