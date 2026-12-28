"use client";
import { useEffect, type RefObject } from "react";
import { box, onFrame } from "@/lib/frame";
import { cl, ss } from "@/lib/spring";
import type { Person } from "@/lib/content";

export type TrailPoint = { x: number; y: number; z: number };

/** Gap in px between portraits along the z-axis. */
export const TRAIL_GAP = 560;

/** Deterministic trail positions (seeded), so server and client agree. */
export function trailPoints(n: number): TrailPoint[] {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, (_, i) => {
    const a = i * 2.4 + rnd() * 0.5,
      rad = 0.2 + rnd() * 0.14;
    return { x: Math.cos(a) * rad, y: Math.sin(a) * rad * 0.55, z: -i * TRAIL_GAP };
  });
}

type Refs = {
  section: RefObject<HTMLElement | null>;
  space: RefObject<HTMLElement | null>;
  count: RefObject<HTMLElement | null>;
  name: RefObject<HTMLElement | null>;
  role: RefObject<HTMLElement | null>;
  progress: RefObject<HTMLElement | null>;
};

/**
 * Pinned 3D trail: portraits fly toward you as you scroll. The caption ("3 of 10", name, role)
 * follows the portrait nearest the viewer (name, then role and company) and the bar shows progress through the scene.
 */
export function useMentorTrail(refs: Refs, points: TrailPoint[], people: Person[]) {
  useEffect(() => {
    const sec = refs.section.current!,
      cards = [...refs.space.current!.children] as HTMLElement[],
      count = refs.count.current!,
      name = refs.name.current!,
      role = refs.role.current!,
      bar = refs.progress.current!;
    let shownBest = -1;
    return onFrame(({ sy, H, W, moved }) => {
      if (!moved) return;
      const b = box(sec);
      if (!(sy + H > b.top && sy < b.top + b.height)) return;
      const mp = cl((sy - b.top) / (b.height - 2 * H)), // the next card slides over during the last screen
        cm = mp * (points.length - 1) * TRAIL_GAP + 200,
        out = 1 - ss(cl((mp - 0.86) / 0.12));
      let best = 0,
        bd = 1e9;
      points.forEach((m, i) => {
        const z = m.z + cm,
          el = cards[i],
          far = cl(-z / 2200),
          gone = z > 620;
        el.style.transform = `translate3d(${(m.x * W).toFixed(0)}px,${(m.y * H).toFixed(0)}px,${z.toFixed(0)}px)`;
        el.style.opacity = gone ? "0" : ((1 - cl((z - 320) / 300)) * (1 - cl((-z - 3400) / 800)) * out).toFixed(3);
        // Depth blur in quarter-pixel steps: every change re-blurs the portrait, so tiny
        // per-frame differences are skipped (the style string stays identical).
        const blur = Math.round(far * 5 * 4) / 4;
        el.style.filter = blur > 0 ? `blur(${blur}px) brightness(${(1 - far * 0.45).toFixed(2)})` : "none";
        const d = Math.abs(z - 120);
        if (d < bd && !gone) {
          bd = d;
          best = i;
        }
      });
      if (best !== shownBest) {
        shownBest = best;
        count.textContent = `${best + 1} of ${points.length}`;
        name.textContent = people[best].name;
        role.textContent = `${people[best].role}, ${people[best].company}`;
      }
      bar.style.transform = `scaleX(${mp.toFixed(3)})`;
    });
  }, [refs, points, people]);
}
