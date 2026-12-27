// Page motion that needs no 3D: intro, lights, hero, portal, timeline, contact, project pages.
const $=i=>document.getElementById(i),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
export const through=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
const near=el=>{const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0};
const mouse={x:0,y:0};addEventListener('pointermove',e=>{mouse.x=e.clientX/innerWidth*2-1;mouse.y=e.clientY/innerHeight*2-1});

// Intro: eyes open, look around, blink, then the view flies through the lens
const intro=$('intro');let done=false;
function finish(){if(done)return;done=true;intro.classList.add('gone');root.classList.remove('lock');setTimeout(()=>intro.remove(),500)}
if(calm||location.hash.length>1)finish();
else{const at=(t,f)=>setTimeout(()=>done||f(),t),lid=s=>intro.classList.toggle('shut',s);
  const look=(x,y)=>document.querySelectorAll('.pupil').forEach(p=>{p.style.transition='transform .22s';p.style.transform=`translate(${x}px,${y}px)`});
  at(500,()=>lid(false));at(950,()=>look(-17,2));at(1400,()=>look(17,-1));at(1800,()=>look(0,0));at(2050,()=>lid(true));at(2190,()=>lid(false));at(2500,()=>intro.classList.add('through'));at(3330,finish);
  intro.onclick=finish}

// Split-flap board
const ROLES=['Backend developer','AI builder','Hackathon regular','NeuroSpark founder'],flap=$('flap');let role=0;
const half=(c,t)=>`<i class="${c}"><span>${t}</span></i>`;
function flip(){const a=ROLES[role],b=ROLES[role=(role+1)%ROLES.length];flap.classList.remove('go');
  flap.innerHTML=half('t',b)+half('b',a)+half('t drop',a)+half('b rise',b);void flap.offsetWidth;flap.classList.add('go')}
flap.innerHTML=half('t',ROLES[0])+half('b',ROLES[0]);if(!calm)setInterval(()=>near(flap)&&flip(),2300);

// Pull cord: drag it or press it. The rope is a damped spring.
const cord=$('cord'),rope=$('rope'),knob=$('knob');let held=null,cx=0,cy=0,vx=0,vy=0,moved=0;
const toggle=()=>root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
cord.onpointerdown=e=>{held=[e.clientX-cx,e.clientY-cy];moved=0;cord.setPointerCapture(e.pointerId)};
cord.onpointermove=e=>{if(held){cx=clamp(e.clientX-held[0],-90,40);cy=clamp(e.clientY-held[1],-30,110);moved=Math.max(moved,cy)}};
cord.onpointerup=cord.onpointercancel=()=>{if(held){held=null;if(moved>28)toggle()}};
cord.onclick=()=>{if(moved<=28){vy=11;vx=-3;toggle()}moved=0};

// Colour returns under the pointer; on touch screens it drifts by itself
const me=$('me'),hand=$('hand'),face=me.firstElementChild,tints=[me.lastElementChild,hand.lastElementChild],scene=$('scene');[me.lastElementChild,...hand.children].forEach(i=>i.src=face.src);
// The hand rests on a letter: fit the photo so the fingertips meet the top edge of that letter
const FIG=1200,TIP=14,REST=861,CAP=.686;
function place(){const n=$('name'),w=innerWidth,h=$('hero').clientHeight,tall=w/h<.95,L=[...n.children],fs=parseFloat(getComputedStyle(n).fontSize);n.style.top='0px';
  const base=n.lastElementChild.offsetTop+n.lastElementChild.offsetHeight,cap=fs*CAP,at=i=>L[i].offsetLeft+fs*.055;
  let s,top,x=at(tall?0:2);if(tall){const low=document.querySelector('.hello').getBoundingClientRect().bottom-$('hero').getBoundingClientRect().top+10;s=Math.min((w*1.03-x)/FIG,(h-low)/(1532-(1532-REST)*.02));top=h-(1532-REST)*s*.98;if(at(1)+FIG*s<w*1.05)x=at(1)}
  else{top=h-cap-Math.max(12,h*.035);s=Math.min((top-Math.min(70,h*.09))/REST,(w*.985-x)/FIG)}
  n.style.top=top+cap-base+'px';[me,hand].forEach(e=>{e.style.width=FIG*s+'px';e.style.transform=`translate(${x-TIP*s}px,${top-REST*s}px)`})}
place();document.fonts.ready.then(place);document.fonts.load('850 100px Archivo').then(place).catch(()=>{});addEventListener('resize',place);
let over=false,R=0,lx=50,ly=16,tx=50,ty=16;
$('hero').addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=me.getBoundingClientRect();over=true;tx=(e.clientX-b.left)/b.width*100;ty=(e.clientY-b.top)/b.height*100});
$('hero').addEventListener('pointerleave',()=>over=false);

// Statement lights up word by word
const big=$('big'),words=[];[...big.childNodes].forEach(n=>{if(n.nodeType===3){const f=document.createDocumentFragment();n.data.split(/(\s+)/).forEach(w=>{if(w.trim()){const s=document.createElement('span');s.textContent=w;words.push(s);f.append(s)}else f.append(w)});n.replaceWith(f)}});

// Timeline
$('mon').innerHTML=['DEC','NOV','OCT','SEP','AUG','JUL','JUN'].map(m=>`<b>${m}</b>`).join('');$('yr').innerHTML='<b>2026</b><b>2025</b>';
const tape=$('tape'),items=[...tape.children],GLOW=['#7a4516','#5a2436','#1c3f6b','#4d5a17','#175246','#1f3f8a','#6b2f12'];let month=-1;

const hole=$('hole'),pic=$('pic'),touch=$('touch'),t0=performance.now();
function frame(now){
  const t=(now-t0)/1000,s=scrollY,h=innerHeight;
  if(!held){vx+=-cx*.09;vy+=-cy*.11;vx*=.9;vy*=.86;cx+=vx;cy+=vy}
  const sway=calm?0:Math.sin(t*1.3)*2,kx=cx+sway;rope.setAttribute('d',`M24 -20Q${24+kx*.25} ${90+cy*.4} ${24+kx} ${190+cy}`);knob.setAttribute('transform',`translate(${kx} ${cy}) rotate(${-kx*.35} 24 190)`);
  if(s<h*1.2){const m=calm?0:1,k=s/h;
    scene.style.transform=`translate3d(${mouse.x*10*m}px,${-k*5}vh,0) rotateY(${mouse.x*4*m}deg) rotateX(${-mouse.y*2*m}deg)`;
    $('fade').style.setProperty('--f',Math.min(1,k*1.15)*h+'px');$('fade').style.opacity=1-clamp((k-.45)/.4);
    if(!over){tx=56+Math.sin(t*.8)*24;ty=20+Math.sin(t*1.1)*16}
    R=mix(R,over?150:95,.08);lx=mix(lx,tx,.14);ly=mix(ly,ty,.14);tints.forEach(e=>{e.style.setProperty('--r',(R+Math.sin(t*3)*8)+'px');e.style.setProperty('--x',lx+'%');e.style.setProperty('--y',ly+'%')})}
  const po=$('portal');if(near(po)){const p=through(po),g=ease(clamp(p/.86)),w=mix(Math.min(120,innerWidth*.24),Math.max(innerWidth,h)*1.1,g**3),hh=mix(Math.min(52,innerWidth*.11),Math.max(innerWidth,h)*1.1,g**3);
    hole.style.clipPath=`inset(calc(50% - ${hh}px) calc(50% - ${w/1}px) round ${w}px)`;hole.firstElementChild.style.opacity=1-clamp(p*2.6);hole.firstElementChild.style.transform=`scale(${1+g*3})`}
  if(near(big)){const r=big.getBoundingClientRect(),p=clamp((h*.82-r.top)/(r.height+h*.32));words.forEach((w,i)=>w.classList.toggle('lit',i/words.length<p))}
  if(near($('time'))){const r=tape.getBoundingClientRect(),mid=h*.52;tape.style.setProperty('--p',clamp((mid-r.top)/r.height));$('time').style.setProperty('--gy',clamp((mid-$('time').getBoundingClientRect().top)/$('time').offsetHeight)*100+'%');
    let a=0;items.forEach((li,i)=>{if(li.getBoundingClientRect().top<mid+30)a=i});if(a!==month){month=a;$('mon').style.transform=`translateY(-${a}em)`;$('yr').style.transform=`translateY(-${a>4?1:0}em)`;$('time').style.setProperty('--glow',GLOW[a]);items.forEach((li,i)=>li.classList.toggle('on',i===a))}}
  const co=$('contact');if(near(co)){const p=through(co),g=ease(clamp(p/.62)),z=mix(innerWidth<760?.46:.34,1,g),gap=innerWidth*z/2+innerWidth*.03,f=clamp((p-.6)/.2),up=innerWidth<760;
    pic.style.transform=`scale(${z*(1+f*.05)})`;pic.style.filter=f?`blur(${f*9}px)`:'';pic.style.setProperty('--o',f*.66);touch.style.opacity=f;touch.style.visibility=f>.05?'visible':'hidden';touch.style.transform=`translateY(${(1-f)*60}px)`;
    const fade=1-clamp((g-.35)/.35);[[ 'w1',-1],['w2',1]].forEach(([i,d])=>{const e=$(i);e.style.opacity=fade;e.style.left='50%';e.style.transform=up?`translate(-50%,${d*(h*z/2+44)}px)`:d<0?`translateX(calc(-100% - ${gap}px))`:`translateX(${gap}px)`})}
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);

$('copy').onclick=async()=>{const b=$('copy');try{await navigator.clipboard.writeText('kunalnarayan2731@gmail.com');b.textContent='Copied'}catch{b.textContent='Select the address above'}setTimeout(()=>b.textContent='Copy the address',2000)};

// Project pages
document.querySelectorAll('[data-cv]').forEach(b=>b.onclick=()=>openProject('cv'));
export function openProject(id){$('d-'+id).showModal();$('d-'+id).scrollTop=0;root.classList.add('lock')}
document.querySelectorAll('dialog').forEach(d=>{d.onclose=()=>root.classList.remove('lock');d.querySelector('.x').onclick=()=>d.close();const im=d.querySelector('.tilt img');
  if(im&&!calm)d.addEventListener('pointermove',e=>{im.style.setProperty('--a',(.5-e.clientY/innerHeight)*18+'deg');im.style.setProperty('--b',(e.clientX/innerWidth-.5)*22+'deg')})});

// The trail check. Two drawing units are one metre. Limits match TRAILMARK's src/lib/limits.js
const M=2,PATH=[[60,350],[60,230],[250,230],[250,110],[450,110],[450,50],[580,50]],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const even=(p,s)=>{const o=[p[0]];let need=s;for(let i=1;i<p.length;i++){let a=p[i-1],d=dist(a,p[i]);while(d>=need){const t=need/d;a=[a[0]+(p[i][0]-a[0])*t,a[1]+(p[i][1]-a[1])*t];o.push(a);d=dist(a,p[i]);need=s}need-=d}return o};
const toLine=(q,p)=>{let m=1e9;for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]],x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y||1,t=clamp(((q[0]-a[0])*x+(q[1]-a[1])*y)/l);m=Math.min(m,dist(q,[a[0]+x*t,a[1]+y*t]))}return m};
const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),say=t=>$('verdict').textContent=t,draw=p=>$('walk').setAttribute('points',p.map(q=>q.map(n=>n.toFixed(1)).join()).join(' '));
function judge(walk){if(walk.length<2||even(walk,3*M).length<6)return say('Too short to count as a walk. Drag from the gate to the tower.');
  const spots=even(PATH,4*M),pct=Math.round(spots.filter(s=>toLine(s,walk)<=20*M).length/spots.length*100),steps=even(walk,3*M),heads=[];
  for(let i=5;i<steps.length;i++)heads.push({at:steps[i-2],dir:angle(steps[i-5],steps[i])});
  const went=(c,d)=>heads.some(h=>dist(h.at,c)<=20*M&&Math.abs(Math.atan2(Math.sin(h.dir-d),Math.cos(h.dir-d)))<=Math.PI/6);
  let miss=0;for(let i=1;i<PATH.length-1;i++)if(!went(PATH[i],angle(PATH[i-1],PATH[i]))||!went(PATH[i],angle(PATH[i],PATH[i+1])))miss++;
  if(dist(walk[0],PATH[0])>30*M)return say('Not checked. Start at the gate.');if(dist(walk.at(-1),PATH.at(-1))>25*M)return say('Not checked. You stopped before the tower.');
  if(pct<80)return say(`Not checked. You covered only ${pct}% of the path.`);if(miss)return say(`Not checked. You covered ${pct}% of the path but skipped ${miss} turn${miss>1?'s':''}.`);
  say(`Checked. You covered ${pct}% of the path and made every turn.`)}
let pts=null,run=0;const board=$('board'),spot=e=>{const b=board.getBoundingClientRect();return[(e.clientX-b.left)*640/b.width,(e.clientY-b.top)*400/b.height]};
board.onpointerdown=e=>{run++;pts=[spot(e)];try{board.setPointerCapture(e.pointerId)}catch{}say('Walking…');draw(pts)};board.onpointermove=e=>{if(pts){pts.push(spot(e));draw(pts)}};board.onpointerup=board.onpointercancel=()=>{if(pts){const w=pts;pts=null;judge(w)}};
function auto(p){const id=++run,all=even(p,6);all.push(p.at(-1));if(calm){draw(all);return judge(all)}say('Walking…');let i=1;const step=()=>{if(id!==run)return;i=Math.min(all.length,i+2);draw(all.slice(0,i));i<all.length?requestAnimationFrame(step):judge(all)};step()}
$('good').onclick=()=>auto(PATH.map(([x,y],i)=>[x+(i%2?5:-4),y+(i%3?-4:5)]));$('cut').onclick=()=>auto([[60,350],[250,170],[450,80],[580,50]]);

import('./world.js').then(w=>w.start({through,near,mouse,clamp,mix,ease,openProject,calm})).catch(e=>{console.warn('3D is not available here',e);import('./plain.js').then(p=>p.start({openProject}))});
