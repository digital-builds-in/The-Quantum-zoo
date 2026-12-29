'use strict';
/* Three controls that are always within reach, drawn as doodles: light or dark, pause motion, picture quality */
{
const dock=$('#dock');
/* a ring drawn by hand: two passes of the pen that do not quite meet */
const RING='<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><path pathLength="100" d="M33 4C51 3 61 17 60 33 59 50 47 61 31 60 15 59 3 48 4 31 5 16 16 5 36 5"/><path pathLength="100" d="M14 11C25 3 45 4 54 15"/></svg>';
const ico=d=>`<svg class="ico" viewBox="0 0 32 32" aria-hidden="true">${d}</svg>`;
const SUN=ico('<path d="M16 10.5c3.400-.200 5.700 2.400 5.500 5.600-.200 3.100-2.600 5.300-5.700 5.300-3.200 0-5.400-2.500-5.300-5.600.1-3 2.400-5.100 5.500-5.300Z"/><path class="rays" d="M16 2.5v4M16 25.500v4M2.500 16h4M25.500 16.500l4-.5M6.500 6.500l3 2.700M23 22.500l2.800 3M25.500 6.500l-2.700 3M9.500 22.500l-3 3"/>');
const MOON=ico('<path d="M20.500 4.500c-7 .5-12 5.500-12 12s5.200 11.500 12 11c2.300-.2 4.300-.9 6-2.200-7.300.2-12-4.300-12-10.300 0-4.500 2.300-8.400 6-10.500Z"/><path class="rays" d="M25 8v5M22.500 10.500h5"/>');
const PAUSE=ico('<path d="M11.500 7c-.5 6 .3 12 0 18M20.500 7.500c.4 5.500-.3 11.500.2 17.500"/>');
const PLAY=ico('<path d="M10 6.500c5.500 3 11 6 15.500 9.800C21 20 15.500 23 10.300 25.800 10.800 19.500 9.600 13 10 6.500Z"/>');
/* a little picture; the dots under it say how fine it is drawn */
const PIC=n=>ico(`<path d="M5 6.500c7.5-.8 15-.3 22 0 .6 4.800.5 9.700.2 14.500-7.600.5-14.800.3-22.400.1C4.500 16.300 4.600 11.400 5 6.500ZM6 19l6.500-7 5 5.5 3.500-3 5 4.800"/>${Array.from({length:n},(_,i)=>`<circle cx="${16+(i-(n-1)/2)*5}" cy="27" r="1.3"/>`).join('')}`);
const Q={auto:['Auto',2],high:['High',3],low:['Low',1]};
const paint=()=>{const dark=document.documentElement.dataset.theme=='dark',held=store.get('still',false),q=Q[store.get('quality','auto')]?store.get('quality','auto'):'auto';
  const set=(id,icon,word,label)=>{const b=$('#'+id,dock);$('.art-i',b).innerHTML=icon;$('small',b).textContent=word;b.setAttribute('aria-label',label);b.title=label};
  set('dk-theme',dark?SUN:MOON,dark?'Light':'Dark',dark?'Light mode':'Dark mode');
  set('dk-still',held?PLAY:PAUSE,held?'Play':'Pause',held?'Play decorative motion':'Pause decorative motion');$('#dk-still').setAttribute('aria-pressed',held);
  set('dk-qual',PIC(Q[q][1]),Q[q][0],`Picture quality: ${Q[q][0]}. Press to change`)};
dock.innerHTML=['dk-theme','dk-still','dk-qual'].map(id=>`<button id="${id}">${RING}<span class="art-i"></span><small></small></button>`).join('')+'<span class="say" role="status"></span>';
let t;const say=m=>{const s=$('.say',dock);s.textContent=m;s.classList.add('on');clearTimeout(t);t=setTimeout(()=>s.classList.remove('on'),1800)};
const pop=b=>{b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')};
$('#dk-theme').onclick=e=>{pop(e.currentTarget);const r=e.currentTarget.getBoundingClientRect(),go=()=>$('#theme').click();
  if(RM||!document.startViewTransition)return go();
  const s=document.documentElement.style;s.setProperty('--vx',r.left+r.width/2+'px');s.setProperty('--vy',r.top+r.height/2+'px');document.startViewTransition(go)};
$('#dk-still').onclick=e=>{pop(e.currentTarget);store.set('still',!store.get('still',false));prefs();stir();paint();say(store.get('still',false)?'Decorative motion paused':'Decorative motion playing')};
$('#dk-qual').onclick=e=>{pop(e.currentTarget);const order=['auto','high','low'],q=order[(order.indexOf(store.get('quality','auto'))+1)%3];store.set('quality',q);slow=false;prefs();repaint();paint();say('Picture quality: '+Q[q][0])};
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});paint();
}
