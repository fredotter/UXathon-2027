"use client";
import { useEffect, type RefObject } from "react";
import { onFrame } from "@/lib/frame";
import { cl, ss } from "@/lib/spring";

/** The day card grows from .86 to full size (and its corners tighten) as it scrolls in. */
export function useDayScale(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return onFrame(({ H, reduce }) => {
      if (reduce) return;
      const g = ss(cl((H - el.getBoundingClientRect().top) / (H * 0.85)));
      el.style.transform = g < 1 ? `scale(${(0.86 + 0.14 * g).toFixed(4)})` : "";
      el.style.borderRadius = `${(28 - 12 * g).toFixed(1)}px`;
    });
  }, [ref]);
}
