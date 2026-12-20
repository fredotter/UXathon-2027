/* Awards: a pinned track. One soft spring follows the scroll and glides the cards sideways. Load awards-art.js first. */
(()=>{
/* scrolling per card, and the pause on the way in and out (as a share of the card's height) */
const PER_CARD=innerWidth<720?800:900,HOLD_IN=.1,HOLD_OUT=.35;
const MARK='M123.659 0H4.93344C4.93344 0 -6.1668 82.6547 4.93344 121.277C19.3814 171.547 123.659 187.885 123.659 187.885L4.93344 255.122V372H123.659L184.592 255.122L251.808 372H373.046V255.122L251.808 187.885C251.808 187.885 367.433 175.019 373.046 121.277C377.443 79.1757 373.046 0 373.046 0H251.808C251.808 0 232.5 121.277 184.592 121.277C136.685 121.277 123.659 0 123.659 0Z';

const $=s=>document.querySelector(s),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=$('#awards'),stage=root.querySelector('.aw-stage'),bg=$('#awBg'),cards=[...$('#awTrack').children],streak=root.querySelector('feGaussianBlur'),N=cards.length;
const arts=cards.map(c=>{
  c.insertAdjacentHTML('afterbegin',`<svg class="aw-art" aria-hidden="true" viewBox="0 0 500 480" preserveAspectRatio="xMidYMid slice">${AW_ART[c.dataset.art]}</svg><svg class="aw-mark" aria-hidden="true" viewBox="0 0 375 372"><path fill="currentColor" d="${MARK}"/></svg>`);
  return c.firstElementChild.lastElementChild});

const run=PER_CARD*(N-1);
let H=0,step=0,pos=0,vel=0,raf=0,last=0;
function build(){
  const W=bg.clientWidth,phone=innerWidth<720;H=bg.clientHeight;
  const u=phone?clamp(Math.min(H/832,W/378),.7,1.4):clamp(Math.min(H/884,W/760),.66,1.25);       /* the whole layout scales together */
  root.style.setProperty('--u',u+'px');step=(phone?300:440)*u;
  root.style.height=run+H*(HOLD_IN+HOLD_OUT)+stage.clientHeight+'px';
}
function paint(){
  const at=pos*(N-1),speed=vel*(N-1),lean=clamp(-speed*1.6,-6,6),blur=Math.min(7,Math.abs(speed)*5),now=clamp(Math.round(at),0,N-1);
  streak.setAttribute('stdDeviation',blur.toFixed(2)+' 0');
  cards.forEach((el,i)=>{
    const d=i-at,far=Math.abs(d),show=far<2.4;
    el.style.visibility=show?'inherit':'hidden';el.classList.toggle('aw-on',i===now);if(!show)return;
    el.style.transform=`translateX(${(d*step).toFixed(1)}px) rotate(${(clamp(d,-1.4,1.4)*9+lean*Math.max(0,1-far)).toFixed(2)}deg) scale(${(1-Math.min(far,2)*.05).toFixed(4)})`;
    el.style.opacity=clamp(2.4-far).toFixed(3);el.style.zIndex=100-Math.round(far*10);
    el.style.setProperty('--d',reduce?1:(1-ease(.12,.7,far)).toFixed(3));
    const f=blur>.3?'url(#awStreak)':'';if(arts[i].style.filter!==f)arts[i].style.filter=f;          /* lines smear sideways only while moving fast */
  });
}
const target=()=>clamp((-root.getBoundingClientRect().top-H*HOLD_IN)/run);
function tick(now){const dt=last?Math.min((now-last)/1000,1/30):1/60;last=now;const t=target(),k=38,c=2*Math.sqrt(k);      /* no overshoot */
  vel+=(k*(t-pos)-c*vel)*dt;pos+=vel*dt;
  if(Math.abs(t-pos)<.0003&&Math.abs(vel)<.0003){pos=t;vel=0;raf=0;paint();return}
  paint();raf=requestAnimationFrame(tick)}
function onScroll(){const t=target();if(t===pos&&!raf)return;if(reduce){pos=t;paint();return}if(!raf){last=0;raf=requestAnimationFrame(tick)}}
const rebuild=()=>{build();pos=target();vel=0;paint()};
addEventListener('resize',rebuild);addEventListener('scroll',onScroll,{passive:true});
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){bg.classList.add('aw-rise');o.disconnect()}}),{threshold:.15}).observe(stage);
new IntersectionObserver(es=>bg.classList.toggle('aw-live',es.some(e=>e.isIntersecting))).observe(root);
rebuild();
})();
