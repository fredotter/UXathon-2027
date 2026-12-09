"use client";
import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { scheduler } from "@/lib/scheduler";

/** Cards below the fold start 120px low and spring up into place when they enter view. */
export function useSpringUp(ref: RefObject<HTMLElement | null>, delayMs = 0) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (el.getBoundingClientRect().top <= innerHeight) return;
    const s = scheduler();
    el.style.transform = "translateY(120px) scale(.96)";
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        s.after(delayMs, () =>
          s.spring(
            1,
            0,
            (p) => {
              el.style.transform = `translateY(${(p * 120).toFixed(1)}px) scale(${(1 - p * 0.04).toFixed(4)})`;
            },
            { k: 130, c: 18, done: () => (el.style.transform = "") },
          ),
        );
      },
      { threshold: 0 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      s.dispose();
      el.style.transform = "";
    };
  }, [ref, delayMs]);
}
