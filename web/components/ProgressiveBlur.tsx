"use client";
import { useEffect, useRef } from "react";
import { onFrame } from "@/lib/frame";

/**
 * Fixed 4-layer blur at the bottom edge. It steps aside whenever a pinned scene's caption
 * or progress bar, or the footer, reaches the bottom edge, so text is never blurred.
 */
export function ProgressiveBlur() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const footer = document.querySelector("footer")!;
    const stages = ["#mentors .st", "#awards .st"].map((s) => document.querySelector<HTMLElement>(s)!);
    let off = false;
    return onFrame(({ H }) => {
      const bh = el.offsetHeight;
      let next = footer.getBoundingClientRect().top < H;
      if (!next)
        for (const st of stages) {
          const r = st.getBoundingClientRect();
          if (r.top < H - bh && r.bottom > H - bh && r.bottom < H + bh * 1.5) {
            next = true;
            break;
          }
        }
      if (next !== off) {
        off = next;
        el.classList.toggle("off", off);
      }
    });
  }, []);
  return (
    <div className="pblur" ref={ref} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
