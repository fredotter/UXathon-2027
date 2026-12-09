// award card art drawn live: the summit as a slowly turning engraved mesh, the sun as lines that rise and thin out
const NS="http://www.w3.org/2000/svg";
function mk(g,n,attrs){const a=[];for(let i=0;i<n;i++){const p=document.createElementNS(NS,"path");for(const k in attrs)p.setAttribute(k,typeof attrs[k]=="function"?attrs[k](i):attrs[k]);g.append(p);a.push(p)}return a}
function sunArt(svg){
 const g=svg.querySelector(".sun"),cx=250,cy=226,r=170,N=36,gap=2*r/N,ps=mk(g,N,{});
 return t=>{const lift=Math.sin(t*.35)*6,sc=1+.025*Math.sin(t*.5);
  for(let k=0;k<N;k++){let u=((k*gap+t*11)%(2*r))/(2*r);u=1-u;// 0 at top, 1 at bottom; lines travel upward
   const y=cy-r+u*2*r+lift,w=.7+7.6*u*u,dy=y-cy-lift,half=Math.sqrt(Math.max(0,r*r-dy*dy))*sc;
   ps[k].setAttribute("d",half>1?`M${(cx-half).toFixed(1)} ${y.toFixed(1)}H${(cx+half).toFixed(1)}`:"");ps[k].setAttribute("stroke-width",w.toFixed(2))}}}
function peakArt(svg,paper){
 const g=svg.querySelector(".mesh"),N=40,F=560,Yh=118,cam=2.6,zN=4.2,zF=17;
 const rows=[...Array(N)].map((_,i)=>{const s=i/(N-1),z=1/(1/zF+(1/zN-1/zF)*s);return{z,s}});
 const ps=mk(g,N,{fill:paper,"stroke-width":i=>(.7+3.4*Math.pow(i/(N-1),2)).toFixed(2)});
 const H=(u,v)=>{const r=Math.hypot(u,v),th=Math.atan2(v,u);
  const R=1.5*(1+.2*Math.cos(2*th-.5)+.18*Math.cos(3*th+1.2));
  let h=3.5*Math.exp(-Math.pow(r/R,1.25));
  h+=1.9*Math.exp(-((u-2.5)**2+(v+1.3)**2)/1.5)+1.3*Math.exp(-((u+3)**2+(v-.7)**2)/1.8);
  h+=.13*Math.sin(1.3*u+.7*v)*Math.sin(.9*v-1.1*u+2)+.06*Math.sin(2.7*u-1.9*v);
  return h};
 return t=>{const a=t*2*Math.PI/80,ca=Math.cos(a),sa=Math.sin(a);
  for(let i=0;i<N;i++){const {z}=rows[i],vp=z-10;let d="";
   for(let x=-24;x<=524;x+=6){const up=(x-250)*z/F,u=up*ca-vp*sa,v=up*sa+vp*ca,y=Yh+F*(cam-H(u,v))/z;d+=(d?"L":"M")+x+" "+y.toFixed(1)}
   ps[i].setAttribute("d",d+"L524 620L-24 620Z")}}}
