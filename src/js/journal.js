'use strict';
/* the reader's own trail: recently viewed pages, bookmarks and a streak of practice days. All of it stays on this device. */
const SCHEMA=1;
/* versioned storage: a later release can read this number and convert old records instead of dropping them */
if(store.get('schema',0)<SCHEMA)store.set('schema',SCHEMA);
const trail=k=>{const v=store.get(k,[]);return Array.isArray(v)?v.filter(x=>Array.isArray(x)&&typeof x[0]=='string'):[]};
function visit(hash,title){if(['home','progress'].includes(hash)||!title)return;store.set('recent',[[hash,title],...trail('recent').filter(x=>x[0]!=hash)].slice(0,6))}
const saved=hash=>trail('marks').some(x=>x[0]==hash);
function markButton(el,hash,title){const at=$('.crumbs',el);if(!at)return;const b=document.createElement('button');b.className='mark';at.append(b);
  const draw=()=>{const on=saved(hash);b.setAttribute('aria-pressed',on);b.textContent=on?'✓ Bookmarked':'Bookmark this page'};
  b.onclick=()=>{const rest=trail('marks').filter(x=>x[0]!=hash);store.set('marks',saved(hash)?rest:[[hash,title],...rest]);draw()};draw()}
/* days in a row with at least one answer; today still counts as open if yesterday had one */
function streakDays(days,now=Date.now()){const d=new Date(now),key=()=>d.toLocaleDateString('en-CA');if(!days[key()])d.setDate(d.getDate()-1);let n=0;while(days[key()]){n++;d.setDate(d.getDate()-1)}return n}
function journalPanel(){const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`),row=(t,l)=>l.length?`<h3>${t}</h3><div class="row">${l.map(([h,n])=>`<a class="btn" href="#${esc(h)}">${esc(n)}</a>`).join('')}</div>`:'';
  const n=streakDays(store.get('log',{}));return`<div class="journal">${n?`<p><b>${n} day${n>1?'s':''} in a row</b> with practice.</p>`:''}${row('Continue where you were',trail('recent'))}${row('Your bookmarks',trail('marks'))}</div>`}
