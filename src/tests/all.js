const{open,launch,R}=require('./t');
(async()=>{const b=await launch();
for(const vp of[{width:320,height:568},{width:360,height:740},{width:768,height:1024},{width:1366,height:768},{width:1920,height:1080}]){const{p,c,errs,net}=await open(b,vp);const bad=[];
for(const r of R){await p.evaluate(h=>location.hash=h,r);await p.waitForTimeout(280);const o=await p.evaluate(()=>{const m=document.querySelector('main');return{sw:document.documentElement.scrollWidth,iw:innerWidth,len:m.innerText.length,und:/\bundefined\b|\bNaN\b|\[object/.test(m.innerText),h1:document.querySelectorAll('h1').length}});if(o.sw>o.iw)bad.push(r+' overflow '+o.sw);if(o.len<200)bad.push(r+' short '+o.len);if(o.und)bad.push(r+' undefined/NaN');if(o.h1!=1)bad.push(r+' h1='+o.h1)}
console.log(vp.width,R.length,'routes, bad:',JSON.stringify(bad),'errors:',JSON.stringify([...new Set(errs)]),'network:',JSON.stringify([...new Set(net)]));await c.close()}
await b.close()})();
