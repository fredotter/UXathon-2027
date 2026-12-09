import math, random
random.seed(4)
def f(v): return f"{v:.1f}"
def P(p): return " ".join(f"{f(x)},{f(y)}" for x,y in p)
X='<path d="M123.659 0H4.93344C4.93344 0 -6.1668 82.6547 4.93344 121.277C19.3814 171.547 123.659 187.885 123.659 187.885L4.93344 255.122V372H123.659L184.592 255.122L251.808 372H373.046V255.122L251.808 187.885C251.808 187.885 367.433 175.019 373.046 121.277C377.443 79.1757 373.046 0 373.046 0H251.808C251.808 0 232.5 121.277 184.592 121.277C136.685 121.277 123.659 0 123.659 0Z"/>'
HZ=414  # shared horizon line on every card

def lines(y0,y1,gap,w0,w1,x0=0,x1=500,mult=1):
    out="";y=y0
    while y<y1:
        t=(y-y0)/(y1-y0)
        out+=f'<path d="M{x0} {f(y)}H{x1}" stroke-width="{f((w0+(w1-w0)*t*t)*mult)}"/>'
        y+=gap
    return out

def overall(ink,paper):
    # the summit, built from the same engraved lines as the sun: thin and light at the snowy top, heavy at the foot. A cloud drifts across it
    sil=[(-10,HZ),(120,250),(170,290),(262,92),(330,200),(372,168),(510,HZ)]
    shade=[(262,92),(300,HZ),(510,HZ),(372,168),(330,200)]
    s=f'<defs><clipPath id="oM"><polygon points="{P(sil)}"/></clipPath><clipPath id="oD"><polygon points="{P(shade)}"/></clipPath></defs>'
    s+=f'<g stroke="{ink}" fill="none">'
    s+=f'<g clip-path="url(#oM)">{lines(92,HZ,8,0.5,6.2)}</g>'
    s+=f'<g clip-path="url(#oD)">{lines(96,HZ,8,1.2,7.6)}</g>'
    s+=f'<path d="M0 {HZ}H500" stroke-width="1.3"/>'
    # cloud: paper-coloured band with a few fine lines, drifting slowly across the face
    cl=f'<g class="drift"><path d="M-160 236c20-26 70-30 96-14c16-28 74-34 100-6c26-10 62 0 70 20H-160Z" fill="{paper}" stroke="none"/>'
    cl+=f'<path d="M-150 228H96M-130 220H66M-104 212H40M-60 204H8" stroke-width=".9"/></g>'
    s+=cl+'</g>'
    return s

def research(ink):
    # contour lines of one summit; a hiker's dot walks one of the lines
    cx,cy=258,206
    ph=[random.uniform(0,6.28) for _ in range(6)]
    s=f'<g stroke="{ink}" fill="none"><g class="breathe">';walk=None
    for k in range(1,21):
        R=10+k*15
        pts=[]
        for i in range(121):
            t=i/120*2*math.pi
            r=R*(1+0.10*math.sin(2*t+ph[0]+k*.05)+0.07*math.sin(3*t+ph[1]+k*.12)+0.04*math.sin(5*t+ph[2]+k*.2)+0.025*math.sin(7*t+ph[3]))
            pts.append((cx+r*math.cos(t)*1.05,cy+r*math.sin(t)*.9))
        d="M"+"L".join(f"{f(x)} {f(y)}" for x,y in pts)+"Z"
        if k==6: walk=d
        s+=f'<path d="{d}" stroke-width="{2.4 if k%5==0 else 1.05}"/>'
    s+=f'<path d="M{cx-7} {cy}H{cx+7}M{cx} {cy-7}V{cy+7}" stroke-width="1.6"/></g>'
    s+=f'<circle r="5" fill="{ink}" stroke="none"><animateMotion dur="18s" repeatCount="indefinite" path="{walk}"/></circle>'
    s+='</g>'
    return s

def visual(ink):
    # a sun made of engraved lines, thin at the top and heavy at the horizon, slowly rising
    cx,cy,r=250,222,168
    s=f'<defs><clipPath id="vS"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath><clipPath id="vH"><rect x="0" y="-40" width="500" height="{HZ+40}"/></clipPath></defs>'
    s+=f'<g stroke="{ink}" fill="none"><g clip-path="url(#vH)"><g class="rise"><g clip-path="url(#vS)">{lines(cy-r,cy+r,9.5,0.8,8)}</g></g></g>'
    s+=f'<path d="M0 {HZ}H500" stroke-width="1.3"/></g>'
    return s

# ---------- engraved rope ----------
def cr(pts,n=40):
    out=[];Q=[pts[0]]+pts+[pts[-1]]
    for i in range(1,len(Q)-2):
        p0,p1,p2,p3=Q[i-1],Q[i],Q[i+1],Q[i+2]
        for j in range(n):
            t=j/n;t2=t*t;t3=t2*t
            out.append(tuple(.5*((2*p1[a])+(-p0[a]+p2[a])*t+(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*t2+(-p0[a]+3*p1[a]-3*p2[a]+p3[a])*t3) for a in (0,1)))
    out.append(pts[-1]);return out
def resample(pts,step):
    out=[pts[0]];acc=0
    for a,b in zip(pts,pts[1:]):
        d=math.dist(a,b)
        while acc+d>=step:
            t=(step-acc)/d;a=(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);d=math.dist(a,b);acc=0;out.append(a)
        acc+=d
    return out
def rope(knots,w,ink,bg,step=2.6,K=24):
    c=resample(cr(knots),step);n=len(c)
    N=[]
    for i in range(n):
        a=c[max(0,i-1)];b=c[min(n-1,i+1)];tx,ty=b[0]-a[0],b[1]-a[1];l=math.hypot(tx,ty) or 1;N.append((-ty/l,tx/l))
    p=w*1.9  # one twist per ~2 rope widths, like a laid climbing rope
    # pre-compute every helix point once, then draw the rope in short chunks so later parts pass over earlier ones
    lines_meta=[]
    for k in range(K):
        j=k%8
        if j==0: continue  # the groove between strands
        lines_meta.append((2*math.pi*k/K,round(0.55+1.45*math.sin(math.pi*j/8),2)))
    s="";CH=48
    for c0 in range(0,n-1,CH):
        c1=min(n-1,c0+CH)
        body="M"+"L".join(f"{c[i][0]:.1f} {c[i][1]:.1f}" for i in range(c0,c1+1))
        s+=f'<path d="{body}" stroke="{bg}" stroke-width="{w+7}" stroke-linecap="butt"/>'
        groups={}
        for phi,sw in lines_meta:
            cur=[];runs=[]
            for i in range(c0,c1+1):
                th=2*math.pi*(i*step)/p+phi
                if math.cos(th)>0.04:
                    v=math.sin(th)*w/2;x,y=c[i];cur.append(f"{x+N[i][0]*v:.1f} {y+N[i][1]*v:.1f}")
                elif cur:
                    if len(cur)>1: runs.append("M"+"L".join(cur))
                    cur=[]
            if len(cur)>1: runs.append("M"+"L".join(cur))
            groups.setdefault(sw,[]).extend(runs)
        for sw,rs in groups.items():
            if rs: s+=f'<path d="{"".join(rs)}" stroke="{ink}" stroke-width="{sw}"/>'
    return s
def people(ink,bg):
    ropes=[
      [(-80,40),(60,120),(150,60),(260,140),(200,250),(80,230),(110,140),(240,110),(380,40),(560,90)],
      [(560,200),(430,150),(330,240),(400,330),(300,400),(180,330),(250,250),(360,290),(420,420),(380,520)],
      [(-60,330),(60,300),(140,380),(60,450),(-60,420)],
    ]
    s=f'<g class="sway" fill="none" stroke-linecap="round">'
    for i,k in enumerate(ropes):
        s+=rope(k,46 if i<2 else 40,ink,bg)
    s+='</g>'
    return s

cards=[
 dict(k="o",name="Best<br>overall",paper="#ecebe5",ink="#1f2a5c",art=overall("#1f2a5c","#ecebe5")),
 dict(k="r",name="Best<br>research",paper="#c9c9c3",ink="#2346b4",art=research("#2346b4")),
 dict(k="v",name="Best visual<br>design",paper="#de5a2a",ink="#16140f",art=visual("#16140f")),
 dict(k="p",name="People’s<br>choice",paper="#232a5b",ink="#e9e7f1",art=people("#e9e7f1","#232a5b")),
]
html=""
for c in cards:
    html+=(f'      <div class="pane aw"><div class="acard a-{c["k"]}" style="--paper-c:{c["paper"]};--ink:{c["ink"]}">\n'
      f'        <svg class="art{" fade" if c["k"] in "rp" else ""}" viewBox="0 0 500 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{c["art"]}</svg>\n'
      f'        <svg class="amark" viewBox="0 0 375 372" aria-hidden="true">{X}</svg>\n'
      f'        <h3>{c["name"]}</h3></div></div>\n')
open("/tmp/work/cards2/cards.html","w").write(html)
print(len(html), [len(c["art"]) for c in cards])
