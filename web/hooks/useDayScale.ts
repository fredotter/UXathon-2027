"use client";
import { useEffect, type RefObject } from "react";
import { box, onFrame } from "@/lib/frame";
import { cl, ss } from "@/lib/spring";

/** The day card grows from .86 to full size (and its corners tighten) as it scrolls in. */
export function useDayScale(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let last = "";
    return onFrame(({ H, y, reduce, moved }) => {
      if (reduce || !moved) return;
      // scales from its top edge, so its layout top is also its on-screen top
      const g = ss(cl((H - (box(el).top - y)) / (H * 0.85)));
      const key = g.toFixed(4);
      if (key === last) return; // fully in (or far away): nothing changes, write nothing
      last = key;
      el.style.transform = g < 1 ? `scale(${(0.86 + 0.14 * g).toFixed(4)})` : "";
      el.style.borderRadius = `${(28 - 12 * g).toFixed(1)}px`;
    });
  }, [ref]);
}
