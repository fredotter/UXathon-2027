"use client";
import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";

const NS = "http://www.w3.org/2000/svg";

function paths(g: SVGGElement, n: number, attrs: Record<string, string | ((i: number) => string)> = {}) {
  g.replaceChildren();
  return Array.from({ length: n }, (_, i) => {
    const p = document.createElementNS(NS, "path");
    for (const k in attrs) {
      const v = attrs[k];
      p.setAttribute(k, typeof v === "function" ? v(i) : v);
    }
    g.append(p);
    return p;
  });
}

/** Best visual design: the sun as horizontal lines that rise and thin out as they climb. */
function sunArt(g: SVGGElement) {
  const cx = 250,
    cy = 226,
    r = 170,
    N = 36,
    gap = (2 * r) / N,
    ps = paths(g, N);
  return (t: number) => {
    const lift = Math.sin(t * 0.35) * 6,
      sc = 1 + 0.025 * Math.sin(t * 0.5);
    for (let k = 0; k < N; k++) {
      let u = ((k * gap + t * 11) % (2 * r)) / (2 * r);
      u = 1 - u; // 0 at top, 1 at bottom; lines travel upward
      const y = cy - r + u * 2 * r + lift,
        w = 0.7 + 7.6 * u * u,
        dy = y - cy - lift,
        half = Math.sqrt(Math.max(0, r * r - dy * dy)) * sc;
      ps[k].setAttribute("d", half > 1 ? `M${(cx - half).toFixed(1)} ${y.toFixed(1)}H${(cx + half).toFixed(1)}` : "");
      ps[k].setAttribute("stroke-width", w.toFixed(2));
    }
  };
}

/** Best overall: the summit as an engraved mesh that turns slowly (80s per turn). */
function peakArt(g: SVGGElement, paper: string) {
  const N = 40,
    F = 560,
    Yh = 118,
    cam = 2.6,
    zN = 4.2,
    zF = 17;
  const rows = Array.from({ length: N }, (_, i) => {
    const s = i / (N - 1);
    return { z: 1 / (1 / zF + (1 / zN - 1 / zF) * s) };
  });
  const ps = paths(g, N, { fill: paper, "stroke-width": (i) => (0.7 + 3.4 * Math.pow(i / (N - 1), 2)).toFixed(2) });
  const H = (u: number, v: number) => {
    const r = Math.hypot(u, v),
      th = Math.atan2(v, u);
    const R = 1.5 * (1 + 0.2 * Math.cos(2 * th - 0.5) + 0.18 * Math.cos(3 * th + 1.2));
    let h = 3.5 * Math.exp(-Math.pow(r / R, 1.25));
    h += 1.9 * Math.exp(-((u - 2.5) ** 2 + (v + 1.3) ** 2) / 1.5) + 1.3 * Math.exp(-((u + 3) ** 2 + (v - 0.7) ** 2) / 1.8);
    h += 0.13 * Math.sin(1.3 * u + 0.7 * v) * Math.sin(0.9 * v - 1.1 * u + 2) + 0.06 * Math.sin(2.7 * u - 1.9 * v);
    return h;
  };
  return (t: number) => {
    const a = (t * 2 * Math.PI) / 80,
      ca = Math.cos(a),
      sa = Math.sin(a);
    for (let i = 0; i < N; i++) {
      const { z } = rows[i],
        vp = z - 10;
      let d = "";
      for (let x = -24; x <= 524; x += 6) {
        const up = ((x - 250) * z) / F,
          u = up * ca - vp * sa,
          v = up * sa + vp * ca,
          y = Yh + (F * (cam - H(u, v))) / z;
        d += (d ? "L" : "M") + x + " " + y.toFixed(1);
      }
      ps[i].setAttribute("d", d + "L524 620L-24 620Z");
    }
  };
}

/**
 * Draws the two live award arts. Each advances only while its own card is on screen (the cards
 * step sideways, so usually only one is), never with reduced motion, and at a rate matched to
 * how fast it moves: the mesh turns 4.5° a second, so 20 redraws a second look the same as 60
 * and cost a third; the sun's lines travel faster, so they get 30. With neither card visible
 * the loop stops entirely.
 */
export function useAwardArt(section: RefObject<HTMLElement | null>, meshPaper: string) {
  useEffect(() => {
    const sec = section.current!;
    if (prefersReducedMotion()) {
      peakArt(sec.querySelector<SVGGElement>(".a-o .mesh")!, meshPaper)(0);
      sunArt(sec.querySelector<SVGGElement>(".a-v .sun")!)(0);
      return;
    }
    const arts = [
      { card: sec.querySelector<HTMLElement>(".a-o")!, paint: peakArt(sec.querySelector<SVGGElement>(".a-o .mesh")!, meshPaper), every: 1 / 20 },
      { card: sec.querySelector<HTMLElement>(".a-v")!, paint: sunArt(sec.querySelector<SVGGElement>(".a-v .sun")!), every: 1 / 30 },
    ].map((a) => ({ ...a, visible: false, due: 0 }));
    arts.forEach((a) => a.paint(0));

    let t = 0,
      last = 0,
      raf = 0;
    const loop = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      t += dt;
      let any = false;
      for (const a of arts) {
        if (!a.visible) continue;
        any = true;
        if (t >= a.due) {
          a.due = t + a.every;
          a.paint(t);
        }
      }
      if (any) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const a = arts.find((x) => x.card === e.target);
        if (a) a.visible = e.isIntersecting;
      }
      if (!raf && arts.some((a) => a.visible)) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    arts.forEach((a) => io.observe(a.card));
    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [section, meshPaper]);
}
