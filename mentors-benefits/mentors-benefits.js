/* Mentors → What UXathon gives you: one pinned scene on one damped spring.
   1. Scrolling flies you through the mentor cards.
   2. The last card glides to the centre, flips over into the forest photo and grows to fill the section.
   3. That photo becomes the first of four benefit panels; each next photo wipes up over the last.
   4. The last photo closes to a small card and the page scrolls on. */
(()=>{
/* ---------- SAMPLE mentors: replace names, roles, descriptions and photos. x and y place each card on the trail (desktop, phone). ---------- */
const MENTORS=[
 {name:'Lena Park',role:'Product designer',desc:'Designs onboarding for a health app used by thousands of patients.',img:'m1',d:[310,70],m:[72,154]},
 {name:'Kevin Wu',role:'UX researcher',desc:'Turns interviews and usability tests into product decisions.',img:'m2',d:[-422,-52],m:[-108,-134]},
 {name:'Rohan Desai',role:'Product manager',desc:'Ships features with designers and engineers at a fintech startup.',img:'m3',d:[383,-119],m:[76,-160]},
 {name:'Luca Moretti',role:'Design systems lead',desc:'Keeps one component library consistent across five product teams.',img:'m4',d:[-219,152],m:[-52,144]},
 {name:'Graham Ellis',role:'Content designer',desc:'Writes the words that guide people through tricky flows.',img:'m5',d:[212,135],m:[85,205]},
 {name:'Sophie Laurent',role:'Interaction designer',desc:'Prototypes the small moments that make an app feel alive.',img:'m6',d:[-223,-56],m:[-45,-99]},
 {name:'Maya Torres',role:'Service designer',desc:'Maps journeys across apps, call centres and front desks.',img:'m7',d:[344,-225],m:[45,-208]},
 {name:'Priya Nair',role:'UX engineer',desc:'Builds the coded prototypes designers test with real users.',img:'m8',d:[-242,87],m:[-90,42]},
 {name:'Hannah Berg',role:'Brand designer',desc:'Shapes how a product looks and sounds, from logo to launch.',img:'m9',d:[414,253],m:[112,242]},
 {name:'Ana Silva',role:'Accessibility specialist',desc:'Makes sure products work for screen readers and keyboards.',img:'m1',d:[-397,-127],m:[-87,-166]},
 {name:'Daniel Cho',role:'Design manager',desc:'Leads a team of designers and helps them grow.',img:'m2',d:[533,-46],m:[50,-37]},
 {name:'Claire Dubois',role:'Motion designer',desc:'Animates interfaces so every transition has a purpose.',img:'m6',d:[-493,102],m:[-78,46]},
 {name:'Noah Kim',role:'Product designer',desc:'Designs tools for teachers at an education company.',img:'m3',d:[249,62],m:[52,86]},
 {name:'Elena Rossi',role:'UX researcher',desc:'Runs field studies to learn how people really work.',img:'m7',d:[-305,-223],m:[-40,-134]},
 {name:'Marcus Lee',role:'Product manager',desc:'Prioritizes the roadmap for a marketplace app.',img:'m4',d:[261,-169],m:[71,-216]},
 {name:'Tom Becker',role:'Interaction designer',desc:'Designs voice and touch experiences for smart devices.',img:'m5',d:[-418,121],m:[-77,172]},
 {name:'Isla Martin',role:'Service designer',desc:'Redesigns public services with the people who use them.',img:'m8',d:[387,50],m:[76,177]},
 {name:'Zoe Clarke',role:'Brand designer',desc:'Builds visual identities for early-stage startups.',img:'m9',d:[-220,-83],m:[-72,-93]}];
const N=MENTORS.length;

/* ---------- pace ---------- */
const SPLIT=.8;                                   /* share of the mentor scroll spent on the trail; the rest is the flip */
const DESK={run:6800,sp:420,far:-4600,cfar:-2300,gone:700,persp:900,cw:250,ch:320,auto:null};
const PHONE={run:5800,sp:380,far:-4200,cfar:-2100,gone:650,persp:600,cw:150,ch:192,auto:[-700,150]};   /* auto: cards show their details by themselves this close */
const LEAD=.5,PANEL=.97,CLOSE=.3;                 /* benefits, in screen heights: title hold, each panel, closing */
const Z0=-150,NEAR=-250,FOLLOW=.75,OY=46;

const ASSETS=new URL('assets/',document.currentScript.src).href;
const $=s=>document.querySelector(s);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const sm=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const ez=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=$('#mb'),stage=root.querySelector('.mb-stage'),men=$('#mbMentors'),cam=$('#mbCam'),ui=$('#mbUi'),fin=$('#mbFin'),finIn=fin.firstElementChild,finLead=fin.querySelector('.mb-lead'),back=$('#mbBack');
const giv=$('#mbGives'),lead=$('#mbLead'),prog=$('#mbProg'),layers=[...giv.querySelectorAll('.mb-layer')];

/* ---------- mentor cards ---------- */
cam.innerHTML=MENTORS.map(m=>`<button type="button" class="mb-card" aria-label="${m.name}, ${m.role}. ${m.desc}"><img src="${ASSETS}people/${m.img}.webp" alt=""><span class="mb-info"><small>${m.role}</small><b>${m.name}</b><span>${m.desc}</span></span></button>`).join('');
const cards=[...cam.children],pics=cards.map(c=>c.firstElementChild);
$('#mbLast').src=`${ASSETS}people/${MENTORS[N-1].img}.webp`;
let flipped=-1;
cards.forEach((c,i)=>c.addEventListener('click',()=>{flipped=flipped===i?-1:i;paint()}));

/* ---------- sizes ---------- */
let C=DESK,W=0,H=0,SH=0,pts=[];
/* at = the spot in the photo (0 to 1) that should sit at `to` in the frame; to(portrait) */
const SHOTS=[{at:[.6,.5],to:()=>[.6,.46]},{at:[.55,.69],to:p=>[.5,p?.52:.46]},{at:[.5,0],to:()=>[.5,0]},{at:[.5,.655],to:p=>[.5,p?.43:.42]}];
function frameShot(im,i,w,h){const iw=im.naturalWidth||928,ih=im.naturalHeight||1152,{at,to}=SHOTS[i],[fx,fy]=to(w<h);
  const k=Math.max(w/iw,h/ih,(1-fy)*h/((1-at[1])*ih)),ox=clamp(fx*w-at[0]*iw*k,w-iw*k,0),oy=clamp(fy*h-at[1]*ih*k,h-ih*k,0);
  Object.assign(im.style,{left:ox+'px',top:oy+'px',width:iw*k+'px',height:ih*k+'px'});return (x,y)=>[ox+x*iw*k,oy+y*ih*k]}

/* ---------- line graphics, drawn in real pixels so labels stay readable on phones. Each part has a window [from,to] of the panel's scroll. ---------- */
const ctx=document.createElement('canvas').getContext('2d');
const win=(a,b)=>`data-w="${a},${b}"`;
const line=(x1,y1,x2,y2,a,b)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#FAFAFA" stroke-opacity=".9" stroke-width="1.2" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" data-draw ${win(a,b)}/>`;
const dot=(x,y,a,b,R=6)=>`<circle cx="${x}" cy="${y}" r="${R}" fill="#FAFAFA" data-pop ${win(a,b)}/>`;
const orbit=(x,y,R)=>`<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="#FAFAFA" stroke-opacity=".4" stroke-dasharray="2 6" data-pop ${win(0,.12)}/>`;
const tagW=t=>{ctx.font='500 13px Geist,system-ui,sans-serif';return Math.ceil(ctx.measureText(t).width)+26};
const tag=(x,y,t,a,b,ghost)=>{const w=tagW(t);return `<g data-pop ${win(a,b)}><rect x="${x-w/2}" y="${y-15}" width="${w}" height="30" rx="12" fill="${ghost?'rgba(19,32,26,.5)':'#FAFAFA'}" ${ghost?'stroke="rgba(250,250,250,.5)"':''}/><text x="${x}" y="${y+.5}" fill="${ghost?'#FAFAFA':'#13201A'}">${t}</text></g>`};
const DRAW=[
 /* mentors: three kinds of mentor reach in to your team */
 (w,h)=>{const x=w/2,y=h*.4,R=Math.min(150,h*.2,w*.36);
  return orbit(x,y,R)+[['Designers',-90],['Researchers',150],['Product managers',30]].map(([t,d],i)=>{const q=d*Math.PI/180,px=x+Math.cos(q)*R,py=y+Math.sin(q)*R,a=.14+i*.2;
   return dot(px,py,a,a+.08)+line(px,py,x,y,a+.04,a+.26)+tag(clamp(px,tagW(t)/2+12,w-tagW(t)/2-24),py+(d<0?-28:28),t,a+.02,a+.14,1)}).join('')+tag(x,y,'Your team',.02,.12)},
 /* team: one label, four lines, four hikers */
 (w,h,at)=>{const p=[[460,782],[486,783],[525,785],[570,790]].map(([x,y])=>at(x/928,y/1152)).map(([x,y])=>[x,y-13]);
  const x=(p[0][0]+p[3][0])/2,y=Math.max(110,p[0][1]-Math.min(150,h*.2));
  return p.map(([px,py],i)=>line(x,y,px,py,.14+i*.15,.36+i*.15)+dot(px,py,.32+i*.15,.42+i*.15,w<600?4:5)).join('')+tag(x,y,'Teams of 4',.02,.14)},
 /* judges: idea to pitch, then pitch to feedback */
 (w,h)=>{const B=Math.min(460,w-64),x=(w-B)/2,y=Math.max(h*.31,160),g=Math.min(104,h*.15);
  const row=(Y,cap,f,t,a)=>{const x1=x+14+tagW(f)/2,x2=x+B-14-tagW(t)/2;return `<g data-pop ${win(a,a+.08)}><rect x="${x}" y="${Y-30}" width="${B}" height="60" rx="12" fill="none" stroke="#FAFAFA" stroke-opacity=".5" stroke-dasharray="4 6"/><text class="mb-cap" x="${x+2}" y="${Y-43}">${cap}</text></g>`+line(x1+tagW(f)/2,Y,x2-tagW(t)/2,Y,a+.08,a+.36)+tag(x1,Y,f,a+.02,a+.1,1)+tag(x2,Y,t,a+.32,a+.42)};
  return row(y,'Your team','First idea','Final pitch',0)+row(y+g,'Industry judges','Your pitch','Feedback',.5)},
 /* takeaways: the ring closes around the hiker and picks up one thing at each stop */
 (w,h,at)=>{const [x,y]=at(.5,.655),R=Math.min(150,h*.21,w*.32);
  return orbit(x,y,R)+`<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="#FAFAFA" stroke-width="1.6" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" transform="rotate(-90 ${x} ${y})" data-draw ${win(.06,.9)}/>`
  +[['Portfolio piece',45],['Connections',135],['UX skills',225],['Prizes',315]].map(([t,d])=>{const q=(d-90)*Math.PI/180,px=x+Math.cos(q)*R,py=y+Math.sin(q)*R,a=.06+.84*d/360,s=w<600?0:Math.sign(Math.cos(q));
   return dot(px,py,a-.02,a+.05)+tag(px+s*(tagW(t)/2+16),py+(s?0:(Math.sin(q)<0?-26:26)),t,a,a+.1)}).join('')+`<circle r="4" fill="#325DC4" stroke="#FAFAFA" stroke-width="1.5" data-run="${x},${y},${R}" ${win(.06,.9)}/>`}];
let parts=[];
function build(){
  SH=stage.clientHeight;W=giv.clientWidth;H=giv.clientHeight;C=innerWidth<720?PHONE:DESK;
  const fx=C===DESK?clamp(W/1424,.5,1.25):clamp(W/378,.8,1.6),fy=C===DESK?clamp(H/884,.6,1.15):clamp(H/832,.7,1.15);
  pts=MENTORS.map(m=>{const [x,y]=C===DESK?m.d:m.m;return [x*fx,y*fy]});
  root.style.height=C.run+(LEAD+4*PANEL+CLOSE+1)*SH+'px';
  $('#benefits').style.top=C.run+'px';
  parts=layers.map((l,i)=>{const at=frameShot(l.querySelector('img'),i,W,H),v=l.querySelector('svg');v.innerHTML=DRAW[i](W,H,at);
    return [...v.querySelectorAll('[data-w]')].map(e=>({e,w:e.dataset.w.split(',').map(Number),run:e.dataset.run&&e.dataset.run.split(',').map(Number)}))});
}
function scrub(i,t){parts[i].forEach(({e,w:[a,b],run})=>{const k=clamp((t-a)/(b-a));
  if(run){const q=k*2*Math.PI-Math.PI/2;e.setAttribute('cx',run[0]+Math.cos(q)*run[2]);e.setAttribute('cy',run[1]+Math.sin(q)*run[2]);e.style.opacity=k>0&&k<1?1:0}
  else if('draw' in e.dataset){e.setAttribute('stroke-dashoffset',1-k);e.style.opacity=k?1:0}
  else{const z=1-Math.pow(1-k,3);e.style.opacity=z;e.style.transform=`scale(${.8+.2*z})`}})}

/* ---------- paint ---------- */
let pos=0,vel=0,raf=0,last=0;
function paintMentors(p){
  let q=clamp((p-SPLIT)/(1-SPLIT));if(reduce)q=q<.5?0:1;           /* reduced motion: cut straight to the photo, no flip */
  const travel=clamp(p/SPLIT)*(N-1)*C.sp,others=1-sm(0,.25,q),on=q>0;
  const f=clamp(travel/C.sp,0,N-1);let sw=0,cx=0,cy=0;
  pts.forEach(([x,y],j)=>{const w=Math.exp(-Math.pow(j-f,2)/(2*1.3*1.3));sw+=w;cx+=x*w;cy+=y*w});cx=cx/sw*FOLLOW;cy=cy/sw*FOLLOW;
  cam.style.transform=`translate3d(${-cx}px,${-cy}px,0)`;
  cards.forEach((c,i)=>{const z=Z0-i*C.sp+travel;let op=clamp((z-C.far+900)/900)*clamp((C.gone-z)/320)*(i===N-1?+!on:others);
    c.style.visibility=op>.004?'inherit':'hidden';if(op<=.004)return;
    const k=clamp((z+150)/650),d=clamp((z-C.cfar)/(NEAR-C.cfar)),g=Math.pow(1-d,.85);
    c.style.transform=`translate3d(${pts[i][0]}px,${pts[i][1]}px,${z.toFixed(1)}px)`;c.style.opacity=op.toFixed(3);c.style.pointerEvents=op>.4?'auto':'none';c.tabIndex=op>.4&&z>-1200?0:-1;
    c.style.boxShadow=k?`${-12*k}px 0 ${22*k}px rgba(90,200,255,${.38*k}),${12*k}px 0 ${22*k}px rgba(255,110,70,${.32*k})`:'none';
    pics[i].style.filter=`grayscale(${g.toFixed(3)}) blur(${Math.max(0,g*8-.3).toFixed(2)}px) brightness(${(.5+.5*d).toFixed(3)}) saturate(${(.9+.25*d).toFixed(3)})`;
    c.classList.toggle('mb-on',flipped===i||!!(C.auto&&z>C.auto[0]&&z<C.auto[1]&&i!==N-1))});
  fin.style.visibility=on?'inherit':'hidden';
  if(on){const zl=Z0-(N-1)*C.sp+travel,s=C.persp/(C.persp-zl),m1=sm(0,.32,q),fl=sm(.14,.46,q),ex=sm(.5,1,q);
    const w0=C.cw*s,h0=C.ch*s,fw=w0+(W-w0)*ex,fh=h0+(H-h0)*ex,[lx,ly]=pts[N-1];
    Object.assign(fin.style,{left:`calc(50% + ${(lx-cx)*s*(1-m1)}px)`,top:`calc(${OY+(50-OY)*ex}% + ${(ly-cy)*s*(1-m1)}px)`,width:fw+'px',height:fh+'px'});
    finIn.style.transform=`rotateY(${fl*180}deg)`;finIn.style.borderRadius=12+4*ex+'px';
    frameShot(back,0,fw,fh);finLead.style.opacity=sm(.72,.95,q);finLead.firstElementChild.style.transform=`translateY(${(1-sm(.72,.95,q))*24}px)`}
  ui.style.opacity=1-sm(.45,.8,q);$('#mbBar').style.transform=`scaleX(${clamp(p)})`;
}
function paintGives(g){
  const on=g>0;giv.style.visibility=on?'visible':'hidden';men.style.visibility=on?'hidden':'visible';if(!on)return;
  const hand=sm(.2,LEAD,g),shrink=reduce?0:clamp((g-LEAD-4*PANEL)/CLOSE),s=ez(shrink),sw=Math.min(420,W*.6),sh=260;
  giv.style.clipPath=`inset(${(H-sh)/2*s}px ${(W-sw)/2*s}px round 16px)`;
  lead.style.opacity=1-hand;
  const mp=clamp((g-LEAD*.8)/(4*PANEL+LEAD*.2))*4,live=g>LEAD*.8&&shrink<.05;
  layers.forEach((l,i)=>{const t=mp-i,raw=i?clamp(t/.3):1,wipe=reduce?+(raw>.5):ez(raw);
    l.style.clipPath=wipe<1?`inset(${(1-wipe)*100}% 0 0 0)`:'none';l.style.visibility=wipe>0?'inherit':'hidden';
    l.firstElementChild.style.transform=wipe<1?`translateY(${(1-wipe)*12}%)`:'none';
    l.style.setProperty('--veil',i?1-shrink:hand);
    l.classList.toggle('mb-on',live&&t>(i?.2:0)&&t<1.22);
    l.querySelector('svg').style.opacity=1-clamp(shrink*8);
    scrub(i,reduce?+(i||hand>.5):clamp((t-(i?.24:.06))/.56))});
  prog.style.opacity=live?1:0;prog.firstElementChild.style.transform=`scaleY(${mp/4})`;
}
function paint(){const g=(pos-C.run)/SH;if(g<=0)paintMentors(pos/C.run);paintGives(g)}

/* ---------- one damped spring follows the scroll ---------- */
const target=()=>clamp(-root.getBoundingClientRect().top,0,root.offsetHeight-SH);
function tick(now){const dt=last?Math.min((now-last)/1000,1/30):1/60;last=now;const t=target(),k=70,c=2*Math.sqrt(k)*.72;
  vel+=(k*(t-pos)-c*vel)*dt;pos+=vel*dt;
  if(Math.abs(t-pos)<.5&&Math.abs(vel)<4){pos=t;vel=0;raf=0;paint();return}
  paint();raf=requestAnimationFrame(tick)}
function onScroll(){const t=target();if(t===pos&&!raf)return;
  if(reduce||Math.abs(t-pos)>3*SH){pos=t;vel=0;paint();return}        /* long jumps (menu links) land straight away */
  if(!raf){last=0;raf=requestAnimationFrame(tick)}}
const rebuild=()=>{build();pos=target();vel=0;paint()};
[...layers.map(l=>l.querySelector('img')),back].forEach(im=>im.complete||im.addEventListener('load',rebuild));
document.fonts&&document.fonts.ready.then(rebuild);
addEventListener('resize',rebuild);addEventListener('scroll',onScroll,{passive:true});
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){men.classList.add('mb-rise');o.disconnect()}}),{threshold:.15}).observe(stage);
rebuild();
})();
