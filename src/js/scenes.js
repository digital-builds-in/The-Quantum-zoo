'use strict';
/* The particle animations. Every one is a schematic: the story, the charges and the numbers are physics, the shapes are teaching pictures. */
{
const RED='#ff5a5a',GREEN='#3fcf8e',BLUE='#4d8dff',E='#5ad1ee',NU='#8fa2ff',WB='#d96bff',PH='#ffb03c',GL='#ff9a3c',MU='#3fcf8e',TAU='#ff7ab8';
const COL=[[RED,'r'],[GREEN,'g'],[BLUE,'b']],QC={u:'#ff9a3c',d:'#4d8dff',s:'#3fcf8e',c:'#ff7ab8',b:'#d96bff'};
const steps=list=>({steps:list.map(([t,has,virtual])=>({t,has,virtual}))});
const L_CC=['#d96bff','W boson (wavy line), virtual'],L_Q=['#ff9a3c','Up-type quark'],L_D=['#4d8dff','Down-type quark'];
const jit=(t,k)=>[Math.sin(t*1.7+k*2.1)*.13+Math.sin(t*2.9+k)*.07,Math.cos(t*1.3+k*4.2)*.13+Math.sin(t*2.3+k*3)*.07];
const cloud=(kit,n,c,size,op)=>kit.points(n,c,size,op);
/* a fuzzy tube of field between two points */
const tube=kit=>{const q=cloud(kit,420,GL,.13,.5);return{set(ax,ay,bx,by,width,t,show=true){q.p.visible=show;const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1;for(let i=0;i<420;i++){const s=(i*.618+t*.07)%1,a=i*2.39996+t,r=width*Math.sqrt((i*.7548)%1);q.a.set([ax+dx*s-dy/L*Math.cos(a)*r,ay+dy*s+dx/L*Math.cos(a)*r,Math.sin(a)*r],i*3)}q.done()}}};

ANIMS.confinement={title:'Confinement: why a quark never comes out alone',about:'Pull a quark away from an antiquark and watch where the energy goes.',
limit:'The tube stands for the colour field. It is not a photograph, and real breaking is a quantum process without a sharp instant.',
legend:[L_Q,L_D,['#ff9a3c','Flux tube: the energy held in the gluon field']],
math:`<p>A widely used model of the energy between a heavy quark and antiquark a distance r apart is the Cornell potential:</p>$$V(r)=-\\frac{\\kappa\\hbar c}{r}+\\sigma r,\\qquad \\kappa\\approx0.4,\\ \\ \\sigma\\approx0.91\\ \\text{GeV/fm}$$<p>At large r the force is the constant σ. Lattice QCD finds that the string breaks near r ≈ 1.25 fm (computed with sea quarks somewhat heavier than real ones; extrapolated to real masses, about 1.13 fm).</p>`,
story:()=>steps([['A quark and an antiquark close together. The colour field between them is squeezed into a narrow tube.',['u','ū']],
 ['Pull them apart. The force stays roughly constant, about 15 tonnes-weight, so the stored energy keeps rising with distance.',['u','ū']],
 ['Near 1.25 femtometres it costs less energy to make a new quark and antiquark than to stretch further. The tube breaks.',['u','ū','d','d̄']],
 ['Now there are two mesons, each a quark with an antiquark. The energy you put in became matter. No lone quark appears.',['u','d̄','d','ū']]]),
extra(el,o,i,u){const r=i==0?mix(.3,.5,u):i==1?mix(.5,R_BREAK,u):R_BREAK,X=x=>36+(x-.2)/1.4*270,Y=v=>112-(v-cornell(.2))/(cornell(R_BREAK)-cornell(.2))*92;
 if(!el.firstChild){let d='';for(let x=.2;x<=1.601;x+=.02)d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(stringEnergy(x)).toFixed(1);el.innerHTML=`<svg class="vplot" viewBox="0 0 320 140" role="img" aria-label="Energy against separation: it rises steadily, then stays level after the string breaks at 1.25 femtometres"><path class="ax" d="M36 8V118H312"/><path class="ax dash" d="M${X(R_BREAK)} 8V118"/><path class="curve" d="${d}"/><circle r="5"/><text x="40" y="16">energy</text><text x="312" y="133" text-anchor="end">separation r (fm)</text><text x="${X(.5)}" y="133" text-anchor="middle">0.5</text><text x="${X(1.25)}" y="133" text-anchor="middle">1.25</text></svg><p class="sm" id="vz-r"></p>`}
 const c=$('circle',el);c.setAttribute('cx',X(r));c.setAttribute('cy',Y(stringEnergy(r)));$('#vz-r',el).textContent=`Separation ${r.toFixed(2)} fm. Energy gained since 0.5 fm: ${Math.round(stringEnergy(r)-cornell(.5))} MeV.`},
build(kit){const a=kit.particle('u',QC.u),b=kit.particle('ū',QC.u),c=kit.particle('d',QC.d),d=kit.particle('d̄',QC.d),t1=tube(kit),t2=tube(kit);
 return(i,u,t)=>{const half=i==0?mix(.55,.85,ease(u)):i==1?mix(.85,2.35,ease(u)):2.35,born=i>=2,sp=i==3?ease(u):0;
  const ax=-half-sp*.45,bx=half+sp*.45,m=i==2?ease((u-.25)/.75):i==3?1:0,cx=mix(0,half-1.35,m)+sp*.45,dx=mix(0,-half+1.35,m)-sp*.45,y=sp*.5;
  a.move(ax,y);b.move(bx,-y);c.show(born).move(dx,y);d.show(born).move(cx,-y);
  if(i<2||(i==2&&u<.25)){t1.set(ax,0,bx,0,.3-.1*(half-.55)/1.8,t);t2.set(0,0,0,0,0,t,false)}else{t1.set(ax,y,dx,y,.17,t);t2.set(cx,-y,bx,-y,.17,t)}}}};

ANIMS.baryon={title:'Inside a proton and a neutron',about:'Three valence quarks give the particle its identity. The inside never holds still.',loop:true,
limit:'Quarks are spread-out quantum states, not balls on tracks. Colour is a mathematical charge; red, green and blue are only labels.',
options:[{id:'who',label:'Particle',values:[['p','Proton (u u d)'],['n','Neutron (u d d)']]}],
legend:[[RED,'Colour charge r'],[GREEN,'Colour charge g'],[BLUE,'Colour charge b'],[GL,'Gluon (coiled line)']],
math:'<p>Valence content: proton $uud$, neutron $udd$. Charges add to $+1$ and $0$:</p>$$\\tfrac23+\\tfrac23-\\tfrac13=+1,\\qquad \\tfrac23-\\tfrac13-\\tfrac13=0$$<p>The rest masses of the three valence quarks add to about 9 MeV (proton) or 12 MeV (neutron), around 1% of 938 to 940 MeV. The rest is the energy of the moving quarks and the gluon field.</p>',
story:o=>{const q=o.who=='p'?['u','u','d']:['u','d','d'],n=o.who=='p'?'proton':'neutron';return steps([[`A ${n} has ${o.who=='p'?'two up quarks and one down quark':'one up quark and two down quarks'} as its valence quarks. The clouds drift because nothing here sits still.`,q],
 ['Quarks keep exchanging gluons. Each exchange swaps colour charge, and the three together always stay colourless overall.',q],
 ['The gluon field also makes short-lived quark and antiquark pairs, called sea quarks. They come and go and cancel out in charge.',[...q,'s','s̄']],
 [`Valence quarks, gluons and sea quarks together make the ${n}. Most of its mass is the energy of this motion, not the quarks' own mass.`,q]])},
build(kit,o){const names=o.who=='p'?['u','u','d']:['u','d','d'],home=[[0,1.15],[-1.2,-.75],[1.2,-.75]],shell=cloud(kit,500,GL,.09,.22);
 for(let i=0;i<500;i++){const c=(i+.5)/500*2-1,f=i*2.39996,s=Math.sqrt(1-c*c);shell.a.set([2.15*s*Math.cos(f),2.15*c,2.15*s*Math.sin(f)],i*3)}shell.done();
 const q=names.map(n=>kit.particle(n,QC[n],.8)),gl=[0,1,2].map(()=>kit.line(GL,'coil',.08)),ex=kit.line(GL,'coil',.14),sea=[kit.particle('s',QC.s,.35),kit.particle('s̄',QC.s,.35)],gtag=kit.tag('gluon');
 return(i,u,t)=>{const at=home.map((h,k)=>{const[x,y]=jit(t,k);return[h[0]+x,h[1]+y]}),jx=(at[0][0]+at[1][0]+at[2][0])/3,jy=(at[0][1]+at[1][1]+at[2][1])/3;
  at.forEach(([x,y],k)=>gl[k].set(x,y,jx,jy,1,t));
  /* one exchange every three seconds between a pair; the two colour labels swap when the gluon arrives */
  const n=Math.floor(t/3),f=(t/3)%1,pairOf=m=>[[0,1],[1,2],[2,0]][m%3],c=[0,1,2];for(let m=0;m<n%3+(f>.6?1:0);m++){const[x,y]=pairOf(m);[c[x],c[y]]=[c[y],c[x]]}
  const[x,y]=pairOf(n%3),on=f<.6;ex.show(on);if(on)ex.set(...at[x],...at[y],ease(f/.6),t);
  gtag.show(on&&i>=1).text(`gluon ${COL[c[x]][1]}${COL[c[y]][1]}̄`).set((at[x][0]+at[y][0])/2,(at[x][1]+at[y][1])/2+.45);
  q.forEach((p,k)=>p.color(COL[c[k]][0]).move(...at[k]).tag.text(`${names[k]} <b>${COL[c[k]][1]}</b>`));
  const born=i==2?Math.sin(Math.PI*Math.min(1,(u*2)%1)):0;sea.forEach((s,k)=>s.show(born>.15).move((k?1:-1)*born*.45,-.05))}}};

const MQ=[['u','Up'],['d','Down'],['s','Strange'],['c','Charm'],['b','Bottom']];
const charge3=q=>'uc'.includes(q)?2:-1;
const ANTI_SYM={'π⁺':'π⁻','K⁺':'K⁻','K⁰':'K̄⁰','D⁰':'D̄⁰','D⁺':'D⁻','Ds⁺':'Ds⁻','B⁺':'B⁻','B⁰':'B̄⁰','Bs⁰':'B̄s⁰','Bc⁺':'Bc⁻','ρ⁺':'ρ⁻'};
/* mesons of the generated table with this quark and antiquark, including charge conjugates */
function mesonNames(q,a){const has=(x,y)=>HADRONS.filter(h=>h.kind=='meson'&&h.q.split(' ').includes(x+y.toUpperCase()));
  const direct=has(q,a);if(direct.length)return direct.map(h=>({...h,label:h.sym}));return has(a,q).map(h=>({...h,label:ANTI_SYM[h.sym]||h.sym,charge:-h.charge}))}
globalThis.mesonNames=mesonNames; // the hadron page uses the same lookup
ANIMS.meson={title:'Build a meson',about:'A meson is a quark with an antiquark. Choose the pair and see which known particles carry it.',loop:true,
limit:'The picture is a pair joined by the colour field. Real mesons also hold gluons and sea quarks.',
options:[{id:'q',label:'Quark',values:MQ},{id:'a',label:'Antiquark',values:MQ.map(([v,n])=>[v,'Anti-'+n.toLowerCase()]),start:1}],
legend:MQ.map(([v,n])=>[QC[v],n]),
story:o=>steps([[`${o.q} with ${o.a}̄: total charge ${thirds(charge3(o.q)-charge3(o.a))}. `+(mesonNames(o.q,o.a).length?'Known states with this content: '+mesonNames(o.q,o.a).map(h=>`${h.label} (spin ${h.spin}, ${h.mass} MeV)`).join(', ')+'.':'This pair is not in the table on this site. That does not mean it cannot exist.')+(o.q==o.a?' Matching flavours can mix with each other, so these states are not always a pure single pair.':''),[o.q,o.a+'̄']]]),
build(kit,o){const a=kit.particle(o.q,QC[o.q],.9),b=kit.particle(o.a+'̄',QC[o.a],.9),f=tube(kit),name=kit.tag('','big');
 return(i,u,t)=>{const[x1,y1]=jit(t,0),[x2,y2]=jit(t,3);a.move(-1.15+x1,y1);b.move(1.15+x2,y2);f.set(-1.15+x1,y1,1.15+x2,y2,.24,t);name.text(mesonNames(o.q,o.a).map(h=>h.label).join(' or ')||'not listed').set(0,1.45)}}};

ANIMS.colour={title:'Gluon exchange and self-interaction',about:'Follow the colour charge from one quark to another.',
limit:'A virtual gluon is a term in the calculation, not a little ball thrown across. Colour here is a label.',
legend:[[RED,'Colour charge r'],[GREEN,'Colour charge g'],[GL,'Gluon (coiled line)']],
math:'<p>Quantum chromodynamics has the symmetry group SU(3), which gives 3 colours and 8 gluons. The gluon field strength contains a term with two gluon fields:</p>$$G^a_{\\mu\\nu}=\\partial_\\mu A^a_\\nu-\\partial_\\nu A^a_\\mu+g_s f^{abc}A^b_\\mu A^c_\\nu$$<p>The last term is why gluons act on each other.</p>',
story:()=>{const s=['Two quarks with different colour charge: the left one is r, the right one is g.','The left quark gives off a gluon carrying r and anti-g. It is left with g.','The right quark absorbs the gluon and becomes r. Colour moved across; the total never changed.','Gluons carry colour themselves, so one gluon can split into two. A photon has no electric charge and cannot do this directly.'];
 return{steps:s.map(t=>({t,has:['u','d']})),ledger:i=>`<p class="sm"><b>Colour in the system:</b> one r and one g${i==1?' (the gluon carries r ḡ, the left quark g, the right quark g)':''}. Unchanged.</p>`}},
build(kit){const a=kit.particle('u',RED),b=kit.particle('d',GREEN),g=kit.line(GL,'coil',.13),g1=kit.line(GL,'coil',.11),g2=kit.line(GL,'coil',.11),tag=kit.tag('gluon r ḡ');
 return(i,u,t)=>{const left=i==1||i==2?GREEN:i==3?GREEN:RED,right=(i==2&&u>.7)||i==3?RED:GREEN;a.color(left).move(-2,0).tag.text('u <b>'+(left==RED?'r':'g')+'</b>');b.color(right).move(2,0).tag.text('d <b>'+(right==RED?'r':'g')+'</b>');
  const reach=i==1?ease(u)*.5:i==2?mix(.5,1,ease(u/.7)):0;g.show(i==1||(i==2&&u<.75));if(reach)g.set(-2,0,2,0,reach,t);tag.show(i==1||(i==2&&u<.75)).set(-2+4*reach,.75);
  const s=i==3?ease(u):0;g1.show(i==3);g2.show(i==3);if(i==3){g.show(true);g.set(-1.6,0,-.1,0,Math.min(1,s*2),t);tag.show(true).text('gluon').set(-.9,.55);g1.set(-.1,0,1.4,1.25,Math.max(0,s*2-1),t);g2.set(-.1,0,1.4,-1.25,Math.max(0,s*2-1),t)}else tag.text('gluon r ḡ')}}};

ANIMS.beta={title:'Flavour change: a neutron becomes a proton',about:'The weak force turns a down quark into an up quark through a W boson.',
limit:'The W is virtual: at about 80 GeV it is far heavier than the energy available, about 1.3 MeV.',legend:[L_Q,L_D,L_CC,[E,'Electron'],[NU,'Antineutrino']],
math:'<p>$$n\\to p+e^-+\\bar\\nu_e,\\qquad d\\to u+W^{-*},\\quad W^{-*}\\to e^-+\\bar\\nu_e$$</p><p>Energy shared by the products: $m_n-m_p-m_e\\approx0.782$ MeV. A free neutron has a mean life of about 878 s.</p>',
story:()=>steps([['A free neutron: one up quark and two down quarks.',['u','d','d']],['One down quark becomes an up quark and gives off a W⁻ boson. The neutron is now a proton.',['u','u','d','W⁻'],['W⁻']],
 ['Almost at once the W⁻ turns into an electron and an electron antineutrino.',['u','u','d','e⁻','ν̄e']],['The proton, electron and antineutrino move apart. This is beta decay, the source of the electrons in many radioactive sources.',['u','u','d','e⁻','ν̄e']]]),
build(kit){const q=[kit.particle('u',QC.u,.6),kit.particle('d',QC.d,.6),kit.particle('d',QC.d,.6)],w=kit.line(WB,'wave',.12),wt=kit.tag('W⁻'),e=kit.particle('e⁻',E,.55),n=kit.particle('ν̄e',NU,.45),name=kit.tag('neutron','big'),le=kit.line(E),ln=kit.line(NU);
 return(i,u,t)=>{const cx=-1.7;[[0,.55],[-.55,-.35],[.55,-.35]].forEach(([x,y],k)=>{const[a,b]=jit(t,k);q[k].move(cx+x+a*.5,y+b*.5)});
  const changed=i>0&&(i>1||u>.3);q[2].color(changed?QC.u:QC.d).tag.text(changed?'u':'d');name.text(changed?'proton':'neutron').set(cx,1.6);
  const s=i==1?ease((u-.3)/.7):i>1?1:0;w.show(s>0);if(s>0)w.set(cx+.8,-.35,mix(cx+.8,.45,s),-.35*(1-s),1,t);wt.show(s>.4&&i<3).set(-.25,.25);
  const go=i==2?ease(u)*.6:i==3?.6+ease(u)*.4:0;e.show(go>0).move(.45+go*2.2,go*1.8);n.show(go>0).move(.45+go*2.2,-go*1.8);le.show(go>0);ln.show(go>0);if(go){le.set(.45,0,.45+go*2,go*1.64);ln.set(.45,0,.45+go*2,-go*1.64)}}}};

ANIMS.jets={title:'Quarks made in a collision become jets',about:'An electron and a positron collide. The quarks they make arrive at a detector as sprays of hadrons.',
limit:'One simple example. Real events have many more particles, and a detector records reconstructed tracks and energy, not the quarks.',
legend:[[E,'Electron and positron'],[PH,'Virtual photon or Z (wavy line)'],L_Q,[GREEN,'Hadrons']],
story:()=>steps([['An electron and a positron fly towards each other with equal and opposite momentum.',['e⁻','e⁺']],['They annihilate into a very short-lived virtual photon or Z boson.',['γ'],['γ']],['It turns into a quark and an antiquark that fly apart back to back, with a colour field stretched between them.',['u','ū']],['The field breaks again and again. Two narrow sprays of hadrons, called jets, fly out. This is hadronisation.',['π⁺','π⁻','π⁰','π⁰']]]),
build(kit){const a=kit.particle('e⁻',E,.55),b=kit.particle('e⁺',E,.55),v=kit.line(PH,'wave',.12),vt=kit.tag('γ or Z'),q=kit.particle('u',QC.u,.65),qb=kit.particle('ū',QC.u,.65),f=tube(kit),
 H=[['π⁺',1,.62],['π⁰',1,-.1],['π⁻',-1,-.62],['π⁰',-1,.1]].map(([n,sx,sy])=>({p:kit.particle(n,GREEN,.5),l:kit.line(GREEN,'straight',.07),sx,sy}));
 return(i,u,t)=>{a.show(i==0).move(mix(-3,-.2,u),0);b.show(i==0).move(mix(3,.2,u),0);v.show(i==1);vt.show(i==1).set(0,.45);if(i==1)v.set(-.8,0,.8,0,1,t);
  const s=i==2?ease(u):0;q.show(i==2).move(-s*2.2,0);qb.show(i==2).move(s*2.2,0);f.set(-s*2.2,0,s*2.2,0,.2,t,i==2);
  H.forEach(h=>{const g=i==3?ease(u):0;h.p.show(i==3).move(h.sx*(.4+g*2.4),h.sy*(.3+g*1.7));h.l.show(i==3);if(i==3)h.l.set(0,0,h.sx*(.3+g*2.2),h.sy*(.22+g*1.55))})}}};

/* one heavy lepton decaying: lepton -> its neutrino + virtual W -> two products */
function decayScene(kit,parent,pc,nu,pair){const P0=kit.particle(parent,pc,.9),n=kit.particle(nu,NU,.45),w=kit.line(WB,'wave',.12),wt=kit.tag('W⁻'),out=pair.map(([s,c])=>kit.particle(s,c,.55)),lines=[kit.line(NU),kit.line(pair[0][1]),kit.line(pair[1][1])],arrows=[kit.arrow(NU),kit.arrow(pair[0][1]),kit.arrow(pair[1][1])];
 const dir=[[-1,0],[.5,.866],[.5,-.866]];
 return(i,u,t)=>{P0.show(i==0).move(jit(t,1)[0]*.3,0);const s=i==1?ease(u):i>1?1:0;n.show(i>0).move(-s*1.9-(i==3?ease(u)*.5:0),0);lines[0].show(i>0);if(i>0)lines[0].set(0,0,-s*1.7,0);
  w.show(i==1||(i==2&&u<.3));wt.show(i==1||(i==2&&u<.3)).set(s*.6,.5);if(i==1||(i==2&&u<.3))w.set(0,0,s*1.2,0,1,t);
  const g=i==2?ease(u):i==3?1:0,bx=1.2*(i==3?1-ease(u):1);out.forEach((p,k)=>{const d=dir[k+1],R=g*1.5+(i==3?ease(u)*.6:0);p.show(g>0).move(bx*(g>0)+d[0]*R,d[1]*R);lines[k+1].show(g>0);if(g>0)lines[k+1].set(bx,0,bx+d[0]*R*.88,d[1]*R*.88)});
  arrows.forEach((a,k)=>{if(i==3){const d=dir[k];a.set(d[0]*.35,d[1]*.35,d[0]*u*.8,d[1]*u*.8)}else a.show(false)})}}
ANIMS.muon={title:'Muon decay',about:'A muon at rest turns into an electron and two neutrinos.',
limit:'Directions are one possible case. In general the three share the energy in many ways, and the arrows always add to zero.',
legend:[[MU,'Muon'],[E,'Electron'],[NU,'Neutrinos'],L_CC],
math:'<p>$$\\mu^-\\to e^-+\\bar\\nu_e+\\nu_\\mu$$</p><p>Mean life 2.197 µs. Rest energy 105.66 MeV becomes 0.511 MeV of electron mass plus motion; the electron can carry at most about 52.8 MeV. To leading order the decay rate is $\\Gamma=G_F^2m_\\mu^5/192\\pi^3$.</p>',
story:()=>steps([['A muon at rest. It is a heavier relative of the electron, with mean life 2.2 millionths of a second.',['μ⁻']],['It turns into a muon neutrino and gives off a virtual W⁻ boson.',['νμ','W⁻'],['W⁻']],['The W⁻ turns into an electron and an electron antineutrino.',['νμ','e⁻','ν̄e']],['The three fly apart. Their momenta add to zero, because the muon was at rest.',['νμ','e⁻','ν̄e']]]),
build:kit=>decayScene(kit,'μ⁻',MU,'νμ',[['e⁻',E],['ν̄e',NU]])};
ANIMS.tau={title:'Tau decay: many possible ways',about:'The tau is heavy enough to decay into quarks, so it has many channels. Pick one.',
limit:'Only the six largest or simplest channels are listed. The percentages are measured, not calculated here.',
options:[{id:'m',label:'Decay channel',values:TAU_MODES.map(m=>[m.id,`${m.name}: ${m.br}%`])}],legend:[[TAU,'Tau'],[NU,'Neutrinos'],[E,'Charged lepton'],[GREEN,'Quarks or pions'],L_CC],
story:o=>{const m=TAU_MODES.find(x=>x.id==o.m),quarks=m.w[0]=='d';return steps([['A tau lepton at rest. Its mean life is 290 millionths of a billionth of a second.',['τ⁻']],['It turns into a tau neutrino and a virtual W⁻ boson.',['ντ','W⁻'],['W⁻']],
 [quarks?'The W⁻ makes a down quark and an anti-up quark.':`The W⁻ makes ${m.w.join(' and ')}.`,['ντ',...m.w]],
 [(quarks?'Quarks cannot travel alone, so they come out as pions. ':'')+`Final particles: ${m.out.join(', ')}. About ${m.br} in every 100 tau decays go this way.`,m.out]])},
build(kit,o){const m=TAU_MODES.find(x=>x.id==o.m),quarks=m.w[0]=='d',draw=decayScene(kit,'τ⁻',TAU,'ντ',quarks?[['d',GREEN],['ū',GREEN]]:[[m.w[0],E],[m.w[1],NU]]);
 const had=quarks?m.out.slice(1).map(s=>kit.particle(s,GREEN,.55)):[],products=quarks?kit.tag(''):null;
 return(i,u,t)=>{draw(i,u,t);if(!quarks)return;const g=i==3?ease(u):0;had.forEach((p,k)=>p.show(g>.5).move(1.2+g*1.1,(k-(had.length-1)/2)*1.05));products.show(g>.5).text('hadrons').set(2.1,-2)}}};

ANIMS.annihilation={title:'Matter meets antimatter',about:'An electron and a positron at rest turn into two photons.',
limit:'Slow pairs most often give two photons; three photons also happen for one of the two spin states.',legend:[[E,'Electron and positron'],[PH,'Photons (wavy lines)']],
math:'<p>$$e^-+e^+\\to\\gamma+\\gamma,\\qquad E_\\gamma=m_ec^2\\approx511\\ \\text{keV each}$$</p><p>PET scanners in hospitals detect exactly these back-to-back photons.</p>',
story:()=>steps([['An electron and its antiparticle, the positron: same mass, opposite charge.',['e⁻','e⁺']],['They meet.',['e⁻','e⁺']],['Both vanish. Two photons of 511 keV leave in opposite directions, so momentum stays zero.',['γ','γ']]]),
build(kit){const a=kit.particle('e⁻',E,.7),b=kit.particle('e⁺',TAU,.7),g=[kit.line(PH,'wave',.11),kit.line(PH,'wave',.11)],gt=[kit.tag('γ 511 keV'),kit.tag('γ 511 keV')];
 return(i,u,t)=>{const x=i==0?2:i==1?mix(2,.1,ease(u)):0;a.show(i<2).move(-x,0);b.show(i<2).move(x,0);const s=i==2?ease(u):0;[-1,1].forEach((d,k)=>{g[k].show(s>0);if(s)g[k].set(d*s*1.4,0,d*(s*1.4+1.3),0,1,t);gt[k].show(s>.5).set(d*(s*1.4+.65),.55)})}}};

/* two particles come in, exchange a boson, and leave */
function exchange(kit,left,lc,right,rc,boson,bc){const a=kit.particle(left,lc,.65),b=kit.particle(right,rc,.65),w=kit.line(bc,'wave',.12),wt=kit.tag(boson),pa=kit.line(lc),pb=kit.line(rc),qa=kit.line(lc),qb=kit.line(rc);
 return(i,u,t)=>{const s=i==0?ease(u):1,o=i==2?ease(u):0;const ax=i<2?mix(-3,-1,s):-1-o*2,ay=i<2?mix(1.7,.55,s):.55+o*1.3,bx=i<2?mix(-3,-1,s):-1+o*4,by=-(i<2?mix(1.7,.55,s):.55+o*1.3);
  const px=i<2?ax:-1+o*3.6,py=ay;a.move(px,py);b.move(i<2?bx:-1+o*3.6,by);
  pa.set(-3,1.7,Math.min(px,-1),i<2?py:.55);pb.set(-3,-1.7,Math.min(i<2?bx:-1,-1),i<2?by:-.55);
  qa.show(i==2);qb.show(i==2);if(i==2){qa.set(-1,.55,px,py);qb.set(-1,-.55,-1+o*3.6,by)}
  w.show(i==1);wt.show(i==1).set(-.55,0);if(i==1)w.set(-1,.55,-1,-.55,ease(u*1.5),t)}}
ANIMS.photon={title:'Electromagnetism: two electrons push apart',about:'Like charges repel. In the calculation this is the exchange of a virtual photon.',
limit:'The virtual photon is not a ball thrown between them, and the paths are drawn sharper than quantum paths are.',legend:[[E,'Electrons'],[PH,'Virtual photon (wavy line)']],
math:'<p>At low energy this gives Coulomb’s law:</p>$$F=\\frac{e^2}{4\\pi\\varepsilon_0 r^2},\\qquad \\alpha=\\frac{e^2}{4\\pi\\varepsilon_0\\hbar c}\\approx\\frac1{137}$$',
story:()=>steps([['Two electrons approach each other.',['e⁻','e⁻']],['They interact electromagnetically: a virtual photon carries momentum from one to the other.',['e⁻','e⁻','γ'],['γ']],['Each leaves on a changed path. The photon has no charge, so each electron stays an electron.',['e⁻','e⁻']]]),
build:kit=>exchange(kit,'e⁻',E,'e⁻',E,'γ',PH)};
ANIMS.neutral={title:'Neutral current: a neutrino nudges an electron',about:'The Z boson lets a neutrino push an electron without either changing identity.',
limit:'Schematic paths. Such events are rare because the weak force acts only at very short range.',legend:[[NU,'Muon neutrino'],[E,'Electron'],[WB,'Virtual Z boson (wavy line)']],
math:'<p>$$\\nu_\\mu+e^-\\to\\nu_\\mu+e^-$$</p><p>This process was first seen by the Gargamelle experiment at CERN in 1973, evidence for neutral currents before the Z itself was observed in 1983.</p>',
story:()=>steps([['A muon neutrino approaches an electron.',['νμ','e⁻']],['They exchange a virtual Z boson, which carries energy and momentum but no charge.',['νμ','e⁻','Z'],['Z']],['Both leave with their identities unchanged, and the electron has been set moving.',['νμ','e⁻']]]),
build:kit=>exchange(kit,'νμ',NU,'e⁻',E,'Z',WB)};

ANIMS.higgs={title:'The Higgs field and elementary masses',about:'The field has a non-zero value everywhere. How strongly a particle couples to it sets that particle’s mass.',
limit:'This is not drag or friction: a moving particle does not slow down. Neutrino masses may arise differently, and this is not yet known.',
legend:[['#8fa2ff','Higgs field, the same everywhere'],[PH,'Photon: no coupling'],[E,'Electron: very weak coupling'],[QC.u,'Top quark: strong coupling']],
math:'<p>For a fermion the mass comes from a Yukawa coupling to the field’s value $v\\approx246$ GeV:</p>$$m_f=\\frac{y_f\\,v}{\\sqrt2}$$<p>The W and Z get mass through their gauge couplings to the same field. The Higgs boson is a ripple in the field.</p>',
story:()=>{const y=m=>yukawa(m).toPrecision(2),s=['The Higgs field fills all of space with the same non-zero value.','The photon does not couple to it and has no mass.',`The electron couples very weakly, y about ${y(.000511)}, so it is very light.`,`The top quark couples strongly, y about ${y(172.6)}, so it is as heavy as a whole atom of tungsten.`,'Most of the mass of everyday matter does not come from this. It comes from the energy inside protons and neutrons, held by the strong force.'];
 return{steps:s.map(t=>({t,has:[]})),ledger:()=>''}},
build(kit){const f=kit.points(360,'#8fa2ff',.09,.6);for(let i=0;i<360;i++)f.a.set([((i%24)-11.5)*.3,((i/24|0)-7)*.3,-.4],i*3);f.done();
 const P0=[['γ photon',PH,1.45,0,0],['e⁻ electron',E,0,1,1],['t top quark',QC.u,-1.45,26,3]].map(([n,c,y,k,from])=>({p:kit.particle(n,c,.6),y,k,from,l:Array.from({length:k},()=>kit.line('#8fa2ff','straight',.05))}));
 return(i,u,t)=>{P0.forEach((o,n)=>{const on=i>=(n==0?1:n==1?2:3),x=((t*(n==0?1.2:.55)+n)%1)*4.6-2.3;o.p.show(on).move(x,o.y);o.l.forEach((l,j)=>{l.show(on);if(on){const a=j/o.k*Math.PI*2+t,r=o.k==1?.45:.62;l.set(x,o.y,x+Math.cos(a)*r,o.y+Math.sin(a)*r*.8,o.k==1?.5+.5*Math.sin(t*3):1)}})})}}};
}
