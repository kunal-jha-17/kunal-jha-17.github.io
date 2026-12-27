// Shown when the browser has no WebGL: the same projects and hackathons as flat pictures.
import {PROJECTS,DOORS} from './data.js';
export function start({openProject}){
  document.documentElement.classList.add('nogl');const $=i=>document.getElementById(i),work=$('work'),doors=$('doors');work.style.height=doors.style.height='auto';
  const grid=(list,f)=>{const d=document.createElement('div');d.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:32px;padding:80px 5vw';list.forEach(x=>d.append(f(x)));return d};
  work.replaceChildren(grid(PROJECTS,p=>{const b=document.createElement('button');b.type='button';b.style.cssText='border:0;background:none;padding:0;text-align:left';const i=new Image;i.src=`img/${p.img}.webp`;i.alt='';const h=document.createElement('h2');h.textContent=p.name;h.style.fontSize='40px';h.style.marginTop='14px';b.append(i,h,p.line);b.onclick=()=>openProject(p.id);return b}));
  doors.replaceChildren(grid(DOORS,d=>{const f=document.createElement('figure');d.imgs.forEach(n=>{const i=new Image;i.src=`img/${n}.webp`;i.alt='';i.style.marginBottom='12px';f.append(i)});const h=document.createElement('h3');h.textContent=d.big+', '+d.name;h.style.cssText='font-size:30px;margin:14px 0 6px';f.append(h,d.text);return f}))}
