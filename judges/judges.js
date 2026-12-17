/* Judges: a list where one row is always open. Hover a row with a mouse, or tap or press Enter, to open it.
   The list keeps the same total height, so nothing below it moves. */
(()=>{
/* ---------- SAMPLE judges: replace names, roles, descriptions and photos. Add or remove entries freely. ---------- */
const JUDGES=[
 {name:'Daniel Lau',role:'Design director',desc:'Leads design for a consumer app used across Canada, from first research to launch.',img:'j1'},
 {name:'Marco Rossi',role:'UX research lead',desc:'Runs the research program that decides what the product team builds next.',img:'j2'},
 {name:'Peter Hale',role:'Senior product designer',desc:'Designs end-to-end flows for a fintech platform and mentors junior designers.',img:'j3'},
 {name:'Arjun Mehta',role:'Head of design',desc:'Built the design practice at a growing startup and hires its designers.',img:'j4'}];
const FIRST=0;                                    /* the row that starts open */

const ASSETS=new URL('assets/',document.currentScript.src).href;
const list=document.querySelector('#jdRows');
list.innerHTML=JUDGES.map((j,i)=>`<div class="jd-row" style="--i:${i}"><div class="jd-inner">
<h3 class="jd-name" id="jdN${i}">${j.name}</h3>
<div class="jd-about"><p class="jd-role">${j.role}</p><p class="jd-desc" id="jdD${i}">${j.desc}</p></div>
<div class="jd-photo"><img src="${ASSETS}${j.img}.webp" alt=""></div>
<button type="button" aria-labelledby="jdN${i}" aria-controls="jdD${i}"></button></div></div>`).join('');
const rows=[...list.children];
const open=i=>rows.forEach((r,k)=>{r.classList.toggle('jd-on',k===i);r.querySelector('button').setAttribute('aria-expanded',k===i)});
rows.forEach((r,i)=>{const b=r.querySelector('button');b.addEventListener('click',()=>open(i));
  b.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!r.classList.contains('jd-on'))open(i)})});   /* pointermove, so scrolling past doesn't open rows */
open(FIRST);
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){list.classList.add('jd-in');o.disconnect()}}),{rootMargin:'0px 0px -15% 0px'}).observe(list);
})();
