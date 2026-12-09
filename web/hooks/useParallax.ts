"use client";
import { useEffect, type RefObject } from "react";
import { onFrame } from "@/lib/frame";

/** Photo layer drifts against scroll, relative to its card. `speed` = prototype's data-par. */
export function useParallax(ref: RefObject<HTMLElement | null>, speed: number | undefined) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !speed) return;
    return onFrame(({ H, reduce }) => {
      if (reduce) return;
      const r = el.parentElement!.getBoundingClientRect();
      if (r.bottom < 0 || r.top > H) return;
      el.style.transform = `translate3d(0,${((r.top + r.height / 2 - H / 2) * -speed).toFixed(1)}px,0)`;
    });
  }, [ref, speed]);
}
