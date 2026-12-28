"use client";
import { useEffect, useRef } from "react";
import { box, onFrame } from "@/lib/frame";
import { prefersReducedMotion } from "@/lib/reduced-motion";

// What UXathon gives you: one pinned card, three photos. Each photo wipes up over the last and
// its line graphic draws itself as you scroll. Ported from Sukhraj's mentors-benefits section.

const PANELS = [
  {
    src: "/img/gives/team.webp",
    alt: "A line of hikers crossing a snowfield",
    tint: "#8C9DC6",
    viz: "Four hikers picked out as one team of 4",
    lead: "A team",
    rest: " to climb with",
    body: "Take on one design challenge together, from first idea to final pitch.",
  },
  {
    src: "/img/gives/feedback.webp",
    alt: "A frozen lake below snowy peaks under a wide blue sky",
    tint: "#9DB0D2",
    viz: "Your team goes from first idea to final pitch, then the judges go from your pitch to feedback",
    lead: "Feedback",
    rest: " from industry judges",
    body: "Pitch your work and hear what stood out.",
  },
  {
    src: "/img/gives/carry.webp",
    alt: "A lone hiker on a wide snowfield at sunset",
    tint: "#9FA8D0",
    viz: "A ring around one hiker, marked with portfolio piece, connections, UX skills, and prizes",
    lead: "What you",
    rest: " carry back down",
    body: "A portfolio piece, new connections, sharper UX skills, and a chance at prizes.",
  },
];

/** at = the spot in the photo (0 to 1) that should sit at `to` in the frame */
const SHOTS: { at: [number, number]; to: (portrait: boolean) => [number, number] }[] = [
  { at: [0.55, 0.69], to: (p) => [0.5, p ? 0.52 : 0.46] },
  { at: [0.5, 0.45], to: () => [0.5, 0.45] },
  { at: [0.5, 0.655], to: (p) => [0.5, p ? 0.43 : 0.42] },
];

type At = (x: number, y: number) => [number, number];
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ez = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function frameShot(im: HTMLImageElement, i: number, w: number, h: number): At {
  const iw = im.naturalWidth || 928,
    ih = im.naturalHeight || 1152,
    { at, to } = SHOTS[i],
    [fx, fy] = to(w < h);
  const k = Math.max(w / iw, h / ih, ((1 - fy) * h) / ((1 - at[1]) * ih)),
    ox = cl(fx * w - at[0] * iw * k, w - iw * k, 0),
    oy = cl(fy * h - at[1] * ih * k, h - ih * k, 0);
  Object.assign(im.style, { left: ox + "px", top: oy + "px", width: iw * k + "px", height: ih * k + "px" });
  return (x, y) => [ox + x * iw * k, oy + y * ih * k];
}

/** Line graphics in real pixels, so labels stay readable on phones. Each part draws in its window [a,b] of the panel. */
function drawings(font: string) {
  const ctx = document.createElement("canvas").getContext("2d")!;
  const tagW = (t: string) => {
    ctx.font = `500 13px ${font}`;
    return Math.ceil(ctx.measureText(t).width) + 26;
  };
  const win = (a: number, b: number) => `data-w="${a},${b}"`;
  const line = (x1: number, y1: number, x2: number, y2: number, a: number, b: number) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#FAFAFA" stroke-opacity=".9" stroke-width="1.2" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" data-draw ${win(a, b)}/>`;
  const dot = (x: number, y: number, a: number, b: number, R = 6) => `<circle cx="${x}" cy="${y}" r="${R}" fill="#FAFAFA" data-pop ${win(a, b)}/>`;
  const orbit = (x: number, y: number, R: number) =>
    `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="#FAFAFA" stroke-opacity=".4" stroke-dasharray="2 6" data-pop ${win(0, 0.12)}/>`;
  const tag = (x: number, y: number, t: string, a: number, b: number, ghost = false) => {
    const w = tagW(t);
    return `<g data-pop ${win(a, b)}><rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="12" fill="${ghost ? "rgba(19,32,26,.5)" : "#FAFAFA"}" ${ghost ? 'stroke="rgba(250,250,250,.5)"' : ""}/><text x="${x}" y="${y + 0.5}" fill="${ghost ? "#FAFAFA" : "#13201A"}">${t}</text></g>`;
  };
  return [
    // team: one label, four lines, four hikers
    (w: number, h: number, at: At) => {
      const p = [
        [460, 782],
        [486, 783],
        [525, 785],
        [570, 790],
      ]
        .map(([x, y]) => at(x / 928, y / 1152))
        .map(([x, y]) => [x, y - 13]);
      const x = (p[0][0] + p[3][0]) / 2,
        y = Math.max(110, p[0][1] - Math.min(150, h * 0.2));
      return (
        p.map(([px, py], i) => line(x, y, px, py, 0.14 + i * 0.15, 0.36 + i * 0.15) + dot(px, py, 0.32 + i * 0.15, 0.42 + i * 0.15, w < 600 ? 4 : 5)).join("") +
        tag(x, y, "Teams of 4", 0.02, 0.14)
      );
    },
    // judges: idea to pitch, then pitch to feedback
    (w: number, h: number) => {
      const B = Math.min(460, w - 64),
        x = (w - B) / 2,
        y = Math.max(h * 0.31, 160),
        g = Math.min(104, h * 0.15);
      const row = (Y: number, cap: string, f: string, t: string, a: number) => {
        const x1 = x + 14 + tagW(f) / 2,
          x2 = x + B - 14 - tagW(t) / 2;
        return (
          `<g data-pop ${win(a, a + 0.08)}><rect x="${x}" y="${Y - 30}" width="${B}" height="60" rx="12" fill="none" stroke="#FAFAFA" stroke-opacity=".5" stroke-dasharray="4 6"/><text class="gcap" x="${x + 2}" y="${Y - 43}">${cap}</text></g>` +
          line(x1 + tagW(f) / 2, Y, x2 - tagW(t) / 2, Y, a + 0.08, a + 0.36) +
          tag(x1, Y, f, a + 0.02, a + 0.1, true) +
          tag(x2, Y, t, a + 0.32, a + 0.42)
        );
      };
      return row(y, "Your team", "First idea", "Final pitch", 0) + row(y + g, "Industry judges", "Your pitch", "Feedback", 0.5);
    },
    // takeaways: the ring closes around the hiker and picks up one thing at each stop
    (w: number, h: number, at: At) => {
      const [x, y] = at(0.5, 0.655),
        R = Math.min(150, h * 0.21, w * 0.32);
      return (
        orbit(x, y, R) +
        `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="#FAFAFA" stroke-width="1.6" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" transform="rotate(-90 ${x} ${y})" data-draw ${win(0.06, 0.9)}/>` +
        (
          [
            ["Portfolio piece", 45],
            ["Connections", 135],
            ["UX skills", 225],
            ["Prizes", 315],
          ] as const
        )
          .map(([t, d]) => {
            const q = ((d - 90) * Math.PI) / 180,
              px = x + Math.cos(q) * R,
              py = y + Math.sin(q) * R,
              a = 0.06 + (0.84 * d) / 360,
              s = w < 600 ? 0 : Math.sign(Math.cos(q));
            return dot(px, py, a - 0.02, a + 0.05) + tag(px + s * (tagW(t) / 2 + 16), py + (s ? 0 : Math.sin(q) < 0 ? -26 : 26), t, a, a + 0.1);
          })
          .join("") +
        `<circle r="4" fill="#325DC4" stroke="#FAFAFA" stroke-width="1.5" data-run="${x},${y},${R}" ${win(0.06, 0.9)}/>`
      );
    },
  ];
}

type Part = { e: SVGElement; w: number[]; run?: number[] };

export function Gives() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = ref.current!;
    const st = sec.querySelector<HTMLElement>(".ugv-st")!;
    const layers = [...sec.querySelectorAll<HTMLElement>(".glayer")];
    const prog = sec.querySelector<HTMLElement>(".gprog i")!;
    const reduce = prefersReducedMotion();
    let parts: Part[][] = [];

    const build = () => {
      const W = st.clientWidth,
        H = st.clientHeight,
        draw = drawings(getComputedStyle(sec).fontFamily);
      parts = layers.map((l, i) => {
        const at = frameShot(l.querySelector("img")!, i, W, H),
          v = l.querySelector("svg")!;
        v.innerHTML = draw[i](W, H, at);
        return [...v.querySelectorAll<SVGElement>("[data-w]")].map((e) => ({
          e,
          w: e.dataset.w!.split(",").map(Number),
          run: e.dataset.run?.split(",").map(Number),
        }));
      });
    };
    const scrub = (i: number, t: number) =>
      parts[i]?.forEach(({ e, w: [a, b], run }) => {
        const k = cl((t - a) / (b - a));
        if (run) {
          const q = k * 2 * Math.PI - Math.PI / 2;
          e.setAttribute("cx", String(run[0] + Math.cos(q) * run[2]));
          e.setAttribute("cy", String(run[1] + Math.sin(q) * run[2]));
          e.style.opacity = k > 0 && k < 1 ? "1" : "0";
        } else if ("draw" in e.dataset) {
          e.setAttribute("stroke-dashoffset", String(1 - k));
          e.style.opacity = k ? "1" : "0";
        } else {
          const z = 1 - Math.pow(1 - k, 3);
          e.style.opacity = String(z);
          e.style.transform = `scale(${0.8 + 0.2 * z})`;
        }
      });

    let lastSy = scrollY;
    const paint = (sy: number) => {
      lastSy = sy;
      const b = box(sec),
        H = innerHeight;
      if (!(sy + H > b.top && sy < b.top + b.height)) return;
      // the panels run while the card is pinned; the Judges card slides over the last screen
      const run = Math.max(1, b.height - H - H * 0.9);
      const mp = cl((sy - b.top) / run) * PANELS.length;
      layers.forEach((l, i) => {
        const t = mp - i,
          raw = i ? cl(t / 0.3) : 1,
          wipe = reduce ? +(raw > 0.5) : ez(raw);
        l.style.clipPath = wipe < 1 ? `inset(${(1 - wipe) * 100}% 0 0 0)` : "none";
        l.style.visibility = wipe > 0 ? "inherit" : "hidden";
        (l.firstElementChild as HTMLElement).style.transform = wipe < 1 ? `translateY(${(1 - wipe) * 12}%)` : "none";
        l.classList.toggle("on", t > (i ? 0.2 : -1) && (i === PANELS.length - 1 || t < 1.22));
        scrub(i, reduce ? 1 : cl((t - (i ? 0.24 : 0.02)) / 0.56));
      });
      prog.style.transform = `scaleY(${(mp / PANELS.length).toFixed(3)})`;
    };

    build();
    const ro = new ResizeObserver(() => {
      build();
      paint(lastSy);
    });
    ro.observe(st);
    layers.forEach((l) => {
      const im = l.querySelector("img")!;
      if (!im.complete) im.addEventListener("load", () => (build(), paint(lastSy)), { once: true });
    });
    document.fonts?.ready.then(() => (build(), paint(lastSy)));
    const off = onFrame(({ sy, moved }) => {
      if (moved) paint(sy);
    });
    return () => {
      off();
      ro.disconnect();
    };
  }, []);

  return (
    <section className="ugv" ref={ref} data-alt="1900" data-place="Snowfield" data-name="What you get" aria-labelledby="ugv-h">
      <div className="ugv-st">
        <h2 className="sr" id="ugv-h">
          What UXathon gives you
        </h2>
        {PANELS.map((p) => (
          <div className="glayer" key={p.src} style={{ ["--tint" as string]: p.tint }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} loading="lazy" decoding="async" />
            <svg className="gviz" role="img" aria-label={p.viz} />
            <div className="gtext">
              <h3>
                <span>
                  <b>{p.lead}</b>
                  {p.rest}
                </span>
              </h3>
              <p>{p.body}</p>
            </div>
          </div>
        ))}
        <div className="gprog" aria-hidden="true">
          <i />
        </div>
      </div>
      <div className="uanchor" id="gives" style={{ top: 0 }} />
    </section>
  );
}
