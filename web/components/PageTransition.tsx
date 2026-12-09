"use client";
import { useEffect, useRef } from "react";
import { snapScroll } from "@/lib/frame";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { cl } from "@/lib/spring";
import { scheduler } from "@/lib/scheduler";

/**
 * In-page links behave like a page change: a veil fades in, the page jumps, and the target
 * section pushes up from below, blurred by its own speed, overshoots a touch and settles.
 * Renders the veil and handles every `a[href^="#"]` click on the page.
 */
export function PageTransition() {
  const veilRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const veil = veilRef.current!;
    const reduce = prefersReducedMotion();
    const s = scheduler();
    let going = false;

    const go = (id: string) => {
      const tgt = document.getElementById(id);
      if (!tgt) return;
      const isCard = tgt.classList.contains("card");
      const land = () => {
        const y = id === "top" ? 0 : tgt.getBoundingClientRect().top + scrollY - (isCard ? (innerWidth >= 1100 ? 92 : 84) : 72);
        scrollTo({ top: y, behavior: "instant" });
        snapScroll();
        history.replaceState(null, "", "#" + id);
      };
      const focus = () => {
        tgt.setAttribute("tabindex", "-1");
        tgt.focus({ preventScroll: true });
      };
      if (reduce) {
        land();
        focus();
        return;
      }
      if (going) return;
      going = true;
      // 1. the page you are on leaves quickly
      veil.style.background = isCard ? "#1b1f19" : "var(--bg)";
      const stopIn = s.spring(0, 1, (p) => (veil.style.opacity = cl(p).toFixed(3)), { k: 600, c: 50 });
      s.after(170, () => {
        land();
        // 2. the next card pushes up from below
        tgt.classList.add("rising");
        tgt.style.transform = "translateY(55vh)";
        tgt.style.filter = "blur(10px)";
        s.spring(
          1,
          0,
          (p) => {
            tgt.style.transform = `translateY(${(p * 55).toFixed(2)}vh)`;
            tgt.style.filter = `blur(${Math.max(0, p * 10).toFixed(1)}px)`;
          },
          { k: 150, c: 19 },
        );
        // 3. once it has landed, the rest of the page comes back around it
        s.after(560, () => {
          stopIn(); // never let the fade-in fight the fade-out
          if (!isCard) veil.style.background = "var(--bg)";
          s.spring(1, 0, (p) => (veil.style.opacity = cl(p).toFixed(3)), {
            k: 200,
            c: 28,
            done: () => {
              tgt.classList.remove("rising");
              tgt.style.transform = "";
              tgt.style.filter = "";
              going = false;
            },
          });
        });
        focus();
      });
    };

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!a || a.classList.contains("skip") || e.metaKey || e.ctrlKey) return;
      const id = a.getAttribute("href")!.slice(1);
      if (!id || !document.getElementById(id)) return;
      e.preventDefault();
      go(id);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      s.dispose();
    };
  }, []);

  return <div id="veil" ref={veilRef} aria-hidden="true" />;
}
