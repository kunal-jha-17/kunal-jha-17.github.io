// The two 3D rooms: a curved reel of project screens, and the hackathon wall with three gates.
import * as T from '../lib/three.module.min.js';
import {SCREENS,DOORS} from './data.js';
import {unzlibSync} from '../lib/inflate.min.js';
let META,BIN;
const $=i=>document.getElementById(i);
export function start({through,near,mouse,clamp,mix,ease,openProject,calm}){
  const gl=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});gl.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.5:1.75));gl.toneMapping=T.NoToneMapping;
  const load=new T.TextureLoader(),tex=n=>{const t=load.load(`img/${n}.webp`);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  // Decode and upload one picture at a time while idle, so scrolling never has to wait for them
  const idle=()=>new Promise(r=>window.requestIdleCallback?requestIdleCallback(r,{timeout:400}):setTimeout(r,60));
  async function warm(scene,cam){const set=new Set;scene.traverse(o=>[].concat(o.material||[]).forEach(m=>m.map&&set.add(m.map)));for(const t of set){for(let i=0;i<200&&!(t.image&&(t.image.complete??true));i++)await new Promise(r=>setTimeout(r,50));if(!t.image)continue;try{await t.image.decode?.()}catch{}await idle();gl.initTexture(t)}await idle();gl.compile(scene,cam)}
  let W=0,H=0;const cams=[];const size=()=>{W=innerWidth;H=$('reel').clientHeight;gl.setSize(W,H,false);cams.forEach(c=>{c.aspect=W/H;c.updateProjectionMatrix()})};

  // Reel: each screen is bent onto the inside of one big drum that turns as you scroll
  const reel=new T.Scene,rc=new T.PerspectiveCamera(50,1,.1,60);reel.background=new T.Color('#070908');rc.position.z=.6;cams.push(rc);
  const RAD=5.5,SW=6.2,SH=3.88,STEP=.75,drum=new T.Group;reel.add(drum);
  const mats=SCREENS.map((s,i)=>{const g=new T.PlaneGeometry(SW,SH,12,40),p=g.attributes.position;
    for(let k=0;k<p.count;k++){const a=p.getY(k)/RAD-i*STEP,x=p.getX(k);p.setXYZ(k,x,RAD*Math.sin(a),-RAD*Math.cos(a)+x*x*.028)}
    const m=new T.MeshBasicMaterial({map:tex(s.img),side:T.DoubleSide});drum.add(Object.assign(new T.Mesh(g,m),{name:'s'+i}));return m});
  let turn=0,last=0,active=-1;const title=$('pname'),parts=[...title.children];
  function showReel(){
    const goal=through($('work'))*(SCREENS.length-1);turn=calm?goal:mix(turn,goal,.11);const v=turn-last;last=turn;
    const dist=6.1,see=2*dist*Math.tan(rc.fov*Math.PI/360)*rc.aspect,k=Math.min(1.06,see*.93/SW);drum.scale.setScalar(k);drum.position.z=rc.position.z-dist+RAD*k;
    drum.rotation.x=turn*STEP;drum.rotation.z=calm?0:mouse.x*-.02+v*.35;rc.position.x=calm?0:mouse.x*.45;rc.position.y=calm?0:-mouse.y*.25;rc.lookAt(0,0,-6);
    mats.forEach((m,i)=>m.color.setScalar(clamp(1.12-Math.abs(turn-i)*.75,.1,1)));drum.children.forEach((c,i)=>c.visible=Math.abs(turn-i)<1.95);
    parts[1].style.transform=`translateY(${clamp(v*900,-70,70)}px)`;parts[2].style.transform=`translateY(${clamp(v*1800,-140,140)}px)`;
    const a=Math.round(turn);if(a!==active){active=a;parts.forEach(p=>p.textContent=SCREENS[a].name);$('pline').textContent=SCREENS[a].line}
    gl.render(reel,rc)}
  $('popen').onclick=()=>openProject(SCREENS[active].id);$('reel').addEventListener('click',e=>{if(e.target.tagName==='CANVAS')openProject(SCREENS[active].id)});

  // Hackathon wall: modelled in Blender. The light and shadow are baked into the textures; the brass and the glow are live.
  const hall=new T.Scene,hc=new T.PerspectiveCamera(42,1,.05,60);cams.push(hc);hall.background=new T.Color('#14110f');
  const xs=[-4.3,0,4.3],FACE=-3.72,baked=(n,o={})=>new T.MeshBasicMaterial({map:tex(n),toneMapped:false,...o});
  const doors=[],hit=[];
  function geo(n){const m=META[n],raw=k=>{const [at,n,w]=m[k],c=n*w,o=k==='n'?new Int8Array(c):new Uint16Array(c);for(let j=0;j<w;j++){let v=0;for(let i=0;i<n;i++){const s=j*n+i;v+=k==='n'?BIN[at+s]:BIN[at+s]|BIN[at+c+s]<<8;o[i*w+j]=v}}return o},g=new T.BufferGeometry,q=raw('p'),p=new Float32Array(q.length);
    for(let i=0;i<q.length;i++)p[i]=m.lo[i%3]+q[i]/65535*(m.hi[i%3]-m.lo[i%3]);
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(raw('uv'),2,true));if(m.n)g.setAttribute('normal',new T.BufferAttribute(raw('n'),3,true));g.setIndex(new T.BufferAttribute(raw('i'),1));return g}
  // warm lamps for the brass to reflect
  function lamps(){const s=new T.Scene,b=(c,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(...c),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};s.background=new T.Color(.05,.04,.035);
    b([9,6,3.2],-4,3,4,2,3);b([9,6,3.2],4,3,4,2,3);b([5,4,3],0,6,3,6,1.5);b([.6,.8,1.2],-7,2,7,4,6);b([.25,.16,.1],0,-4,3,12,8);const pm=new T.PMREMGenerator(gl),t=pm.fromScene(s,.03).texture;pm.dispose();return t}
  const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
  const glow=(c,s,o)=>{const m=new T.Sprite(new T.SpriteMaterial({map:soft,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:o,toneMapped:false}));m.scale.setScalar(s);return m};
  let shine,dust;const flames=[];
  function build(){
    for(const n of['wall','stone','floor','transom','lantern'])hall.add(new T.Mesh(n==='floor'?new T.PlaneGeometry(24,9.4).rotateX(-Math.PI/2).translate(.5,0,4.5):geo(n),baked('bk-'+n)));
    hall.add(new T.Mesh(geo('glass'),new T.MeshBasicMaterial({color:'#ffe9bd'})));for(const x of[-6.45,-2.15,2.15,6.45]){const f=glow('#ff9d45',1.9,.5);f.position.set(x,2.86,.5);hall.add(f);flames.push(f)}
    const env=lamps(),brass=new T.MeshStandardMaterial({color:'#d9a03c',metalness:1,roughness:.3,envMap:env,envMapIntensity:.62}),L=geo('leafL'),R=geo('leafR'),BL=geo('brassL'),BR=geo('brassR'),room=geo('room'),rm=baked('bk-room',{side:T.DoubleSide});
    // the plates are baked from real raised letters; a band of light slides over the metal as you move
    shine={value:0};const pm=baked('bk-plates');pm.onBeforeCompile=s=>{s.uniforms.shine=shine;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float shine;').replace('#include <map_fragment>','#include <map_fragment>\nfloat b=vMapUv.x+vMapUv.y*.45-shine;diffuseColor.rgb*=1.+1.1*exp(-b*b*26.);')};
    const r=.07,w=2.91,h=.88,sh=new T.Shape();sh.moveTo(-w/2+r,-h/2);sh.lineTo(w/2-r,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);sh.lineTo(w/2,h/2-r);sh.quadraticCurveTo(w/2,h/2,w/2-r,h/2);sh.lineTo(-w/2+r,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);sh.lineTo(-w/2,-h/2+r);sh.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
    DOORS.forEach((d,i)=>{const g=new T.Group;g.position.x=xs[i];hall.add(g);const lm=baked('bk-leaf'+i),leaves=[[L,BL,META.leafL.o],[R,BR,META.leafR.o]].map(([a,b,o])=>{const p=new T.Group;p.position.set(...o);p.add(new T.Mesh(a,lm),new T.Mesh(b,brass));g.add(p);return p});
      const pg=new T.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:false,curveSegments:6}),P=pg.attributes.position,U=pg.attributes.uv;for(let k=0;k<P.count;k++)U.setXY(k,(P.getX(k)+1.48)/2.96,(i+(P.getY(k)+4.62-4.16)/.92)/3);
      const plate=new T.Mesh(pg,[pm,new T.MeshBasicMaterial({color:'#24170d'})]);plate.position.set(0,4.62,.012);g.add(plate);
      const inner=new T.Group;inner.visible=false;g.add(inner);inner.add(new T.Mesh(room,rm));
      const frames=d.imgs.map(n=>{const f=new T.Group,fw=d.imgs.length>1?1.62:2.3,fh=fw*.708,wood=new T.MeshStandardMaterial({color:'#4a2c16',roughness:.42,envMap:env,envMapIntensity:.8}),bar=(w,h,x,y)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,.07),wood);m.position.set(x,y,.02);f.add(m)};
        const pic=new T.Mesh(new T.PlaneGeometry(fw,fh),baked(n)),mat=new T.Mesh(new T.PlaneGeometry(fw+.16,fh+.16),new T.MeshBasicMaterial({color:'#d9cfbb'})),lip=new T.Mesh(new T.PlaneGeometry(fw+.2,fh+.2),brass),sha=new T.Mesh(new T.PlaneGeometry(fw+.95,fh+.95),new T.MeshBasicMaterial({map:soft,color:'#000',transparent:true,opacity:.6,depthWrite:false}));
        pic.position.z=.012;mat.position.z=.006;sha.position.set(0,-.1,-.012);f.add(sha,lip,mat,pic);const e=.09,W2=fw+.2+e,H2=fh+.2+e;bar(W2+e,e,0,H2/2);bar(W2+e,e,0,-H2/2);bar(e,H2,-W2/2,0);bar(e,H2,W2/2,0);inner.add(f);return f});
      const spill=new T.Mesh(new T.PlaneGeometry(7.2,6.6),new T.MeshBasicMaterial({map:tex('bk-spill'),blending:T.AdditiveBlending,transparent:true,opacity:0,depthWrite:false}));spill.rotation.x=-Math.PI/2;spill.position.set(0,.004,3.4);g.add(spill);
      const halo=glow('#ffb35c',4.4,0);halo.position.set(0,1.5,.35);g.add(halo);
      const area=new T.Mesh(new T.PlaneGeometry(3,5.2),new T.MeshBasicMaterial({visible:false}));area.position.set(0,2.55,.45);area.userData.i=i;g.add(area);hit.push(area);doors.push({g,leaves,inner,frames,lm,spill,halo,a:0,b:0})});
    const n=innerWidth<760?40:90,dp=new Float32Array(n*3);for(let i=0;i<n;i++){dp[i*3]=(Math.random()-.5)*14;dp[i*3+1]=Math.random()*5;dp[i*3+2]=.6+Math.random()*4}
    const dg=new T.BufferGeometry;dg.setAttribute('position',new T.BufferAttribute(dp,3));dust=new T.Points(dg,new T.PointsMaterial({map:soft,color:'#ffcf90',size:.035,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}));if(!calm)hall.add(dust)}
  let inside=-1,hot=-1,key=-1,ptr=null,at=0,from=null,back=0;const cam=new T.Vector3(0,2.6,13),eye=new T.Vector3(0,2.6,0),stage=$('hall'),knock=$('knock'),ray=new T.Raycaster;
  DOORS.forEach((d,i)=>{const b=document.createElement('button');b.type='button';b.textContent='Open the gate: '+d.big+', '+d.name;b.onclick=()=>enter(i);b.onfocus=()=>key=i;b.onblur=()=>key=-1;knock.append(b)});
  // One quiet sound, and only after a tap: latch, creak, soft stop
  const creak=new Audio(window.GATE||'audio/gate.mp3');creak.preload='auto';creak.volume=.5;let hush;
  const sound=()=>{clearInterval(hush);creak.volume=.5;creak.currentTime=0;creak.play().catch(()=>{})},quiet=()=>{clearInterval(hush);hush=setInterval(()=>{creak.volume=Math.max(0,creak.volume-.05);if(!creak.volume){creak.pause();clearInterval(hush)}},25)};
  function enter(i){if(inside>=0||!ready||doors[i].a>.6)return;inside=i;if(!calm)sound();at=performance.now();from=[cam.clone(),eye.clone(),doors[i].a];const r=$('room');r.querySelector('h3').textContent=DOORS[i].big;r.querySelector('p').textContent=(DOORS[i].imgs.length<2?DOORS[i].name+'. ':'')+DOORS[i].text;document.documentElement.classList.add('lock');stage.classList.add('busy');
    const top=stage.getBoundingClientRect().top;if(Math.abs(top)>2)scrollBy({top,behavior:'instant'});setTimeout(()=>{if(inside===i){stage.classList.add('inside');$('back').focus({preventScroll:true})}},calm?0:3300)}
  function leave(){if(inside<0)return;quiet();const i=inside;inside=-1;back=performance.now();from=[cam.clone(),eye.clone(),doors[i].a];stage.classList.remove('inside','busy');document.documentElement.classList.remove('lock');knock.children[i].focus({preventScroll:true});key=-1}
  $('back').onclick=leave;addEventListener('keydown',e=>e.key==='Escape'&&leave());
  const aim=e=>new T.Vector2(e.clientX/W*2-1,1-(e.clientY-stage.getBoundingClientRect().top)/H*2);
  stage.addEventListener('pointermove',e=>{ptr=e.pointerType!=='touch'&&e.target.tagName==='CANVAS'?aim(e):null});stage.addEventListener('pointerleave',()=>ptr=null);
  stage.addEventListener('click',e=>{if(e.target.tagName!=='CANVAS')return;if(inside>=0){if(performance.now()-at>3300)leave();return}ray.setFromCamera(aim(e),hc);const h=ray.intersectObjects(hit)[0];if(h)enter(h.object.userData.i)});
  // A heavy gate: the latch gives, it cracks open, hangs for a moment, then swings and settles
  const smooth=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10)},WIDE=1.78;
  const swing=(t,a0,lag)=>{t-=lag;if(t<.28)return a0+Math.sin(clamp(t/.28)*Math.PI*3)*.012;const crack=mix(a0,Math.max(a0,.15),smooth((t-.28)/.5)),main=smooth((t-1)/1.9);let a=mix(crack,WIDE,main);if(t>2.6)a+=Math.sin((t-2.6)*5)*.035*Math.exp(-(t-2.6)*2.4)*clamp((t-2.6)*4);return a};
  let ready=false;
  function showHall(){
    if(!ready){gl.render(hall,hc);return}
    const now=performance.now(),p=through($('doors')),ar=W/H,narrow=ar<1.25,tan=Math.tan(hc.fov*Math.PI/360),T0=now/1000;hot=key;
    if(inside<0&&ptr&&hot<0){ray.setFromCamera(ptr,hc);const h=ray.intersectObjects(hit)[0];hot=h?h.object.userData.i:-1}
    const step=clamp((p-.1)/.8)*2,slide=narrow?mix(xs[0],xs[2],calm?Math.round(step)/2:(Math.floor(step)+smooth((step%1-.2)/.6))/2):0;if(narrow&&hot<0&&!ptr&&p>.02)hot=clamp(Math.round((slide-xs[0])/4.3),0,2);
    stage.style.cursor=hot>=0||inside>=0?'pointer':'';
    const far=narrow?Math.max(3.55/(2*tan*ar),7.1/(2*tan)):Math.max(12.9/(2*tan*ar),6.3/(2*tan)),two=inside>=0&&DOORS[inside].imgs.length>1,stack=two&&ar<1.05;
    const home=[slide+(narrow||calm?0:mouse.x*.6),2.55-(calm?0:mouse.y*.2),far+(calm?0:(1-ease(clamp(p*6)))*2.2)],look=[slide,narrow?2.35:2.58,0];
    if(inside>=0){const t=calm?99:(now-at)/1000,k=smooth((t-.75)/2.7),fw=stack?2.15:two?4.15:2.8,fh=stack?3.0:two?1.7:2.1,room=H<520?.62:stack?(H<720?.5:.61):.72,z=Math.min(FACE+Math.max(fw/(2*tan*ar),fh/(2*tan*room)),stack||ar<.8?3.4:1.4),mid=stack?1.86:1.8,drop=fh/room*(1-room)*.42;
      const tall=(z-FACE)*tan*2,ty=mid-(tall*(1-room))*.42;cam.lerpVectors(from[0],new T.Vector3(xs[inside],Math.min(1.75,ty+.25),z),k);cam.x=mix(from[0].x,xs[inside],smooth((t-.3)/1.9));if(!calm){cam.x+=mouse.x*.07*k;cam.y+=Math.sin(T0*.9)*.008*k}
      eye.lerpVectors(from[1],new T.Vector3(xs[inside],ty,FACE),smooth((t-.3)/2.2))}
    else if(back&&now-back<1500&&!calm){const k=smooth((now-back)/1500);cam.lerpVectors(from[0],new T.Vector3(...home),k);eye.lerpVectors(from[1],new T.Vector3(...look),k)}
    else{cam.lerp(new T.Vector3(...home),calm?1:.08);eye.lerp(new T.Vector3(...look),calm?1:.08)}
    hc.position.copy(cam);hc.lookAt(eye);
    doors.forEach((d,i)=>{if(inside===i){const t=calm?99:(now-at)/1000;d.a=swing(t,from[2],0);d.b=swing(t,from[2],.09)}else{const want=inside<0&&hot===i?.13:0,e=calm?1:d.a>.3?.045:.085;d.a=mix(d.a,want,e);d.b=mix(d.b,want,e*.94)}
      const o=clamp(d.a/1.5);d.leaves[0].rotation.y=d.a;d.leaves[1].rotation.y=-d.b;d.inner.visible=d.a>.004;d.lm.color.setScalar(1-.12*o);d.spill.material.opacity=clamp(d.a*1.1);d.halo.material.opacity=.3*clamp(d.a*3)*(1-clamp(((now-at)/1000-1.6)/1)*(inside===i?1:0));
      const st=DOORS[i].imgs.length>1&&ar<1.05;d.frames.forEach((f,k)=>{if(d.frames.length<2)f.position.set(0,1.8,FACE);else if(st){f.position.set(0,k?1.13:2.58,FACE);f.scale.setScalar(1)}else{f.position.set(k?.96:-.96,1.8,FACE);f.scale.setScalar(1)}})});
    flames.forEach((f,i)=>f.material.opacity=.46+(calm?0:Math.sin(T0*7+i*2)*.02+Math.sin(T0*13.7+i)*.02));shine.value=.7+cam.x*.12+(calm?0:mouse.x*.45+Math.sin(T0*.35)*.25);
    if(!calm){const a=dust.geometry.attributes.position;for(let i=0;i<a.count;i++){a.array[i*3+1]=(a.array[i*3+1]+.0012+(i%5)*.0002)%5;a.array[i*3]+=Math.sin(T0*.4+i)*.0006}a.needsUpdate=true}
    gl.render(hall,hc)}

  const canvas=gl.domElement;addEventListener('resize',size);
  function loop(){requestAnimationFrame(loop);if(document.querySelector('dialog[open]'))return;const a=near($('work')),b=near($('doors')),host=b&&(!a||$('doors').getBoundingClientRect().top<innerHeight*.5)?stage:a?$('reel'):null;if(!host){if(inside>=0)leave();return}if(canvas.parentElement!==host){host.prepend(canvas)}if(innerWidth!==W||host.clientHeight!==H)size();host===stage?showHall():showReel()}
  size();loop();
  warm(reel,rc).catch(()=>{}).then(()=>import('./gates.js')).then(async g=>{META=g.META;await idle();BIN=unzlibSync(Uint8Array.from(atob(g.B64),c=>c.charCodeAt(0)));await idle();build();ready=true;await warm(hall,hc)}).catch(e=>console.warn('The wall could not load',e));
}
