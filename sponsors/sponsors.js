/* Sponsors: plays the entrance once. Without this script, or with reduced motion, the finished card simply shows. */
(()=>{
const root=document.querySelector('#sponsors');
if(!root||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const grid=root.querySelector('.sp-grid');
[...grid.children].forEach((li,i)=>li.style.setProperty('--i',i));
/* the card and its grid wait separately, so the logos don't play before you reach them */
root.classList.add('sp-wait','sp-logos');
const play=(el,run,at)=>new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){run();o.disconnect()}}),{rootMargin:`0px 0px -${at}% 0px`}).observe(el);
const style=root.classList;
play(root,()=>{style.remove('sp-wait');style.add('sp-go')},18);
play(grid,()=>style.remove('sp-logos'),8);
})();
