/* changing theme or picture quality must keep what the visitor was doing, and repaint every drawing in the new colours */
const{open,launch,R}=require('./t');
(async()=>{const b=await launch();const{p,c,errs}=await open(b,{width:411,height:860});let bad=0;
const check=(name,a,z)=>{const ok=JSON.stringify(a)===JSON.stringify(z);if(!ok)bad++;console.log(ok?'kept':'LOST',name,ok?'':JSON.stringify(a)+' -> '+JSON.stringify(z))};
const go=async r=>{await p.evaluate(h=>location.hash=h,r);await p.waitForTimeout(700)};
const text=s=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>e.innerText.trim()+(e.getAttribute('aria-pressed')||'')),s);
const both=async(name,state)=>{const a=await state();await p.evaluate(()=>window.__el=document.querySelector('#main>div'));
 for(const id of['dk-theme','dk-qual','dk-qual','dk-qual','dk-theme']){await p.click('#'+id);await p.waitForTimeout(450)}
 check(name,a,await state());if(!await p.evaluate(()=>window.__el===document.querySelector('#main>div'))){bad++;console.log('LOST page was rebuilt on',name)}};
await go('home');await p.click('#fam button:nth-of-type(2)');await p.waitForTimeout(300);await both('family choice',()=>text('#fam button'));
await go('lab-gates');await p.click('[data-g="H"]');await p.click('[data-g="Z"]');await both('gate sequence',()=>text('#o'));
await go('lab-slit');await p.click('#go');await p.waitForTimeout(900);await p.click('#pause');await both('detections',()=>text('#o'));
await go('lab-entangle');await p.click('#go');await p.waitForTimeout(900);await p.click('#pause');await both('Bell trials',()=>text('#o'));
await go('lab-spin');await p.click('#many');await both('spin measurements',()=>text('#o'));
await go('lab-teleport');await p.click('#next');await p.click('#next');await both('teleport step',()=>text('main .out'));
await go('atlas');await p.click('[data-f="q"]');await both('atlas filter',()=>text('[data-f]'));
/* every canvas on screen should differ between the light and dark themes */
const ink=()=>p.evaluate(()=>[...document.querySelectorAll('#main canvas')].filter(c=>c.clientWidth&&!c.closest('.stage')).map(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v)?c.toDataURL():null));
for(const r of['eq-schrodinger','eq-born','eq-heisenberg','eq-debroglie','eq-planck','eq-energy','eq-dirac','eq-hamiltonian','eq-commutator','atoms','lab-slit','lab-tunnel','lab-oscillator','lab-reactions','lab-amplitude','lab-noise','lab-solver','lab-kinematics','lab-math','lab-collider','lab-entangle']){
 await go(r);const a=await ink();if(!a.length)continue;await p.click('#dk-theme');await p.waitForTimeout(700);const z=await ink(),stale=a.filter((x,i)=>x&&x===z[i]).length;if(stale){bad++;console.log('STALE',r,stale,'of',a.length)}await p.click('#dk-theme');await p.waitForTimeout(500)}
for(const r of R){await go(r);const d=await p.evaluate(()=>{const n={};for(const e of document.querySelectorAll('[id]'))n[e.id]=(n[e.id]||0)+1;return Object.keys(n).filter(k=>n[k]>1)});if(d.length){bad++;console.log('SAME ID TWICE',r,d)}}
console.log('problems',bad,'errors',[...new Set(errs)]);await b.close()})();
