const{open,launch,R}=require('./t');
(async()=>{const b=await launch();
for(const th of['dark','light']){const{p,c}=await open(b,{width:390,height:844},{reducedMotion:'reduce'});await p.evaluate(t=>localStorage.setItem('qz2-theme-choice',JSON.stringify(t)),th);await p.reload();await p.addScriptTag({path:process.env.AXE||require.resolve('axe-core/axe.min.js')});
const out={};const run=async r=>{const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']})).violations.map(v=>v.id+': '+v.nodes.slice(0,2).map(n=>n.target.join(' ')).join(', ')));v.forEach(x=>(out[x]??=[]).push(r))};
for(const r of R){await p.evaluate(h=>location.hash=h,r);await p.waitForTimeout(350);await run(r)}
for(const id of['lesson-spin','lesson-qft']){await p.evaluate(h=>location.hash=h,id);for(const n of[1,3,4,5,6]){await p.click(`[data-n="${n}"]`);await p.waitForTimeout(400);await run(id+' stage '+n)}}
console.log(th,out);await c.close()}await b.close()})();
