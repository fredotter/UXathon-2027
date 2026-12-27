/* Prizes: a pinned climb. One damped spring follows the scroll; it tilts the view up the mountain and draws the trail. */
(()=>{
/* ---------- PLACEHOLDERS: fill in names and prizes, in climbing order (lowest first). ---------- */
const STOPS=[
 {name:'Best use of sponsor tech',prize:'[Prize]'},
 {name:'Best advanced-stream team',prize:'[Prize]'},
 {name:'Best beginner-stream team',prize:'[Prize]'},
 {name:'Best pitch',prize:'[Prize]'},
 {name:'People’s choice',prize:'[Prize]'},
 {name:'Best visual design',prize:'[Prize]'},
 {name:'Best research',prize:'[Prize]'},
 {name:'3rd place',prize:'$50 CAD, each stream'},
 {name:'2nd place',prize:'$100 CAD, each stream'}];
/* Best overall is 1st place. Place prizes are from the Figma prize post. */
const TOP={label:'Top prize',name:'1st place',prize:'$200 CAD, each stream'};
const POOL={label:'Total prize pool',amount:'[$X,XXX]'};

/* ---------- The scene, in photo units. Each path runs from the trailhead, past one point per stop, to the summit.
   wide: tags point outwards. narrow: tags point inwards, so they fit a phone. ---------- */
const WIDE={w:1424,h:1782,run:2000,path:[[762,1321],[940,1219],[381,1092],[965,965],[419,838],[914,737],[508,635],[762,546],[648,277]],mid:673,out:1,from:1361,start:.78,end:.28,word:89,wordSize:.1685,hide:.88};
const NARROW={w:1233,h:1543,run:1800,path:[[572,1177],[692,1100],[432,1012],[692,924],[440,836],[682,748],[451,660],[638,550],[561,240]],mid:561,out:0,from:1217,start:.72,end:.216,word:150,wordSize:.275,hide:.72};

/* extra scrolling before the climb starts and after the summit, as a share of the card's height */
const HOLD_IN=.35,HOLD_OUT=1.5;   /* on the site the Apply card slides over the last screen */

const $=s=>document.querySelector(s),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=$('#prizes'),stage=root.querySelector('.pz-stage'),card=$('#pzCard'),scene=$('#pzScene'),front=$('#pzFront'),word=$('#pzWord'),trail=$('#pzTrail'),lines=[...trail.querySelectorAll('path')],tip=trail.querySelector('circle'),stages=[...root.querySelectorAll('.pz-stage-img')],peak=$('#pzPeak'),cloud=$('#pzCloud'),summit=$('#pzSummit'),intro=$('#pzIntro'),cue=$('#pzCue');
$('#pzStops').innerHTML=STOPS.map(s=>`<li class="pz-stop"><div class="pz-tag"><b>${s.name}</b><span>${s.prize}</span></div></li>`).join('');
$('#pzTop').innerHTML=`${TOP.label}<b>${TOP.name}</b>${TOP.prize}`;
$('#pzPool').innerHTML=`${POOL.label}<b>${POOL.amount}</b>`;
const stops=[...$('#pzStops').children];

/* with more or fewer stops than the drawn path, spread them evenly along it */
function along(path){const body=path.slice(1,-1),n=STOPS.length;if(n===body.length)return body;
  return STOPS.map((_,i)=>{const t=n<2?0:i/(n-1)*(body.length-1),k=Math.min(body.length-2,Math.floor(t)),f=t-k;return [mix(body[k][0],body[k+1][0],f),mix(body[k][1],body[k+1][1],f)]})}

let C=WIDE,s=1,W=0,H=0,ox=0,offA=0,offB=0,pts=[],keys=[],pos=0,vel=0,raf=0,last=0;
function build(){
  W=card.clientWidth;H=card.clientHeight;
  s=Math.max(W/WIDE.w,H*1.6/WIDE.h);C=584*s+2*190<=W?WIDE:NARROW;             /* wide only if its tags fit on both sides */
  if(C===NARROW)s=Math.max(H/832,Math.min(W/378,1.35),W/NARROW.w);
  const w=C.w*s,h=C.h*s,[tx,ty]=C.path[C.path.length-1];
  [scene,front].forEach(e=>{e.style.width=w+'px';e.style.height=h+'px'});card.classList.toggle('pz-narrow',C===NARROW);
  ox=clamp(W/2-C.mid*s,W-w,0);offA=clamp(Math.min(C.start*H,H-250)-C.path[1][1]*s,H-h,0);offB=clamp(C.end*H-ty*s,H-h,0);
  pts=along(C.path);
  trail.setAttribute('viewBox',`0 0 ${w} ${h}`);drawPath(ty);
  stops.forEach((el,i)=>{const [x,y]=pts[i];el.style.left=x*s+'px';el.style.top=y*s+'px';el.classList.toggle('pz-left',(x<C.mid)===!!C.out)});
  summit.style.left=tx*s+'px';summit.style.top=ty*s+'px';
  summit.style.setProperty('--lead',Math.min(600*s,W-(tx*s+ox)-10-(C===WIDE?56:20))+'px');
  Object.assign(word.style,{left:-ox+'px',width:W+'px',top:C.word*s+'px',fontSize:Math.min(W*C.wordSize,C===NARROW?105*s:1e4)+'px'});
  root.style.height=C.run+H*(HOLD_IN+HOLD_OUT)+stage.clientHeight+'px';
}
/* The trail: one smooth line of switchbacks. Every turn is upright at its stop, so the curves join without corners.
   keys pairs each stop's place on the climb (p) with the length of line that reaches it. */
function drawPath(ty){
  const all=[C.path[0],...pts,C.path[C.path.length-1]],at=y=>(C.from-y)/(C.from-ty+40)/1.15,L=lines[1];let d='';
  keys=all.map(([x,y],i)=>{const X=x*s,Y=y*s;
    if(!i)d=`M${X} ${Y}`;else{const [a,b]=all[i-1],m=(b*s+Y)/2;d+=`C${a*s} ${m} ${X} ${m} ${X} ${Y}`}
    L.setAttribute('d',d);return {p:i?at(y):0,len:i?L.getTotalLength():0}});
  lines[0].setAttribute('d',d);const end=keys[keys.length-1].len;lines.forEach(l=>l.setAttribute('stroke-dasharray',end+' '+(end+20)));
  /* a speed at each stop that keeps the line moving steadily through the turn */
  const v=keys.slice(1).map((k,i)=>(k.len-keys[i].len)/(k.p-keys[i].p));
  keys.forEach((k,i)=>{const q=v[i-1],r=v[i];k.v=q&&r?2*q*r/(q+r):q||r});
}
function lengthAt(p){
  const n=keys.length-1;if(p<=0)return 0;if(p>=keys[n].p)return keys[n].len;
  let i=0;while(p>keys[i+1].p)i++;
  const a=keys[i],b=keys[i+1],h=b.p-a.p,t=(p-a.p)/h,u=1-t;
  return u*u*(1+2*t)*a.len+t*u*u*h*a.v+t*t*(3-2*t)*b.len-t*t*u*h*b.v;
}
function paint(){
  const p=pos,off=mix(offA,offB,p),len=lengthAt(p),end=keys[keys.length-1],won=len>=end.len-2;
  scene.style.transform=front.style.transform=`translate3d(${ox}px,${off.toFixed(1)}px,0)`;
  lines.forEach(l=>{l.setAttribute('stroke-dashoffset',(end.len-len).toFixed(1));l.style.opacity=len>1?1:0});
  const dot=lines[1].getPointAtLength(len);tip.setAttribute('transform',`translate(${dot.x.toFixed(1)} ${dot.y.toFixed(1)})`);tip.style.opacity=len>1&&!won?1:0;
  /* a tag shows once the trail reaches it, and fades before the bottom edge can cut it off */
  stops.forEach((el,i)=>{const sy=pts[i][1];el.classList.toggle('pz-on',len>=keys[i+1].len-8&&sy*s+off<H-48&&!(won&&sy*s+off>C.hide*H))});
  card.classList.toggle('pz-won',won);clear(p);
  word.style.opacity=clamp((p-.58)/.27);word.style.transform=`translateY(${(1-p)*160}px)`;
  const f=C===NARROW?11:6;                                                      /* the headline clears before a tag reaches it */
  intro.style.opacity=clamp(1-p*f);intro.style.transform=`translateY(${-p*80}px)`;cue.style.opacity=clamp(1-p*f*2);
}
/* un-streaking: each clearer photo fades in over the streakier one, then the sharp peak, then the streaks go and leave the clean sky */
const CLEAR=[[-1,0],[.04,.24],[.24,.44]],SHARP=[.42,.6],GONE=[.6,.7];
const part=(p,[a,b])=>clamp((p-a)/(b-a)),show=(el,o)=>{el.style.opacity=o.toFixed(3);el.style.visibility=o<.003?'hidden':'inherit'};
function clear(p){
  const gone=1-part(p,GONE),away=part(p,[.6,1]);
  stages.forEach((el,i)=>{const next=CLEAR[i+1];show(el,next&&p>=next[1]?0:i===2?part(p,CLEAR[i])*gone:part(p,CLEAR[i]))});
  show(peak,part(p,SHARP));
  cloud.style.opacity=mix(1,.35,away).toFixed(3);cloud.style.transform=`translateX(${-away*16}%)`;   /* the cloud blows off the summit */
}
const target=()=>clamp((-root.getBoundingClientRect().top-H*HOLD_IN)/C.run);
function tick(now){const dt=last?Math.min((now-last)/1000,1/30):1/60;last=now;const t=target(),k=90,c=2*Math.sqrt(k)*.7;
  vel+=(k*(t-pos)-c*vel)*dt;pos+=vel*dt;
  if(Math.abs(t-pos)<.0004&&Math.abs(vel)<.0004){pos=t;vel=0;raf=0;paint();return}
  paint();raf=requestAnimationFrame(tick)}
function onScroll(){const t=target();if(t===pos&&!raf)return;if(reduce){pos=t;paint();return}if(!raf){last=0;raf=requestAnimationFrame(tick)}}
const rebuild=()=>{build();pos=target();vel=0;paint()};
addEventListener('resize',rebuild);addEventListener('scroll',onScroll,{passive:true});
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){card.classList.add('pz-rise');o.disconnect()}}),{threshold:.15}).observe(stage);
new IntersectionObserver(es=>card.classList.toggle('pz-live',es.some(e=>e.isIntersecting))).observe(root);
rebuild();
})();
