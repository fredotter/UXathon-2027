"use client";
import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { cl } from "@/lib/spring";
import { scheduler } from "@/lib/scheduler";
import { markHeroEntrance } from "@/lib/entrance";

/**
 * Hero entrance: the card slides up blurred and settles, each word of the statement comes
 * into focus in turn, then the judge logo circles spring apart from a stack.
 * The start state is painted by `html.entering` (inline script in layout) before hydration;
 * this hook copies it onto inline styles, drops the class, and runs the springs.
 */
export function useHeroEntrance(cardRef: RefObject<HTMLElement | null>, stmtRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const html = document.documentElement;
    const card = cardRef.current!,
      stmt = stmtRef.current!;
    if (prefersReducedMotion()) {
      html.classList.remove("entering");
      return;
    }
    const s = scheduler();
    const pre0 = stmt.previousElementSibling!.previousElementSibling as HTMLElement; // "UBC UX Hub presents"
    const h1 = stmt.previousElementSibling as HTMLElement;
    const hact = stmt.nextElementSibling as HTMLElement;
    const lead = hact.nextElementSibling as HTMLElement;
    const ws = [...stmt.querySelectorAll<HTMLElement>(".w8")];
    const jl = [...stmt.querySelectorAll<HTMLElement>(".jl span")];

    ws.forEach((w) => {
      w.style.opacity = "0";
      w.style.filter = "blur(8px)";
    });
    [pre0, h1, hact, lead, ...jl].forEach((el) => (el.style.opacity = "0"));
    card.style.transform = "translateY(70vh)";
    card.style.filter = "blur(10px)";
    html.classList.remove("entering");
    markHeroEntrance(); // the nav rolls in after

    // text resolves out of a blur, like a camera finding focus
    const blurIn = (el: HTMLElement, d: number) =>
      s.after(d, () =>
        s.spring(
          0,
          1,
          (p) => {
            const q = cl(p);
            el.style.opacity = cl(p * 1.2).toFixed(3);
            el.style.filter = q < 0.995 ? `blur(${((1 - q) * 10).toFixed(1)}px)` : "";
            el.style.transform = `translateY(${((1 - p) * 12).toFixed(1)}px)`;
          },
          {
            k: 120,
            c: 18,
            done: () => {
              el.style.opacity = "";
              el.style.filter = "";
              el.style.transform = "";
            },
          },
        ),
      );

    const raf = requestAnimationFrame(() =>
      s.spring(
        1,
        0,
        (p) => {
          card.style.transform = `translateY(${(p * 70).toFixed(2)}vh)`;
          card.style.filter = p > 0.01 ? `blur(${Math.max(0, p * 10).toFixed(1)}px)` : "";
        },
        {
          k: 120,
          c: 17,
          done: () => {
            card.style.transform = "";
            card.style.filter = "";
          },
        },
      ),
    );

    blurIn(pre0, 250);
    blurIn(h1, 350);
    ws.forEach((w, i) => blurIn(w, 550 + i * 40));
    blurIn(hact, 650 + ws.length * 40);
    blurIn(lead, 750 + ws.length * 40);

    // the logo circles arrive last: stacked together, they slide apart and rise into place
    const t1 = 550 + ws.length * 40 + 260;
    jl.forEach((c, i) =>
      s.after(t1 + i * 70, () =>
        s.spring(
          0,
          1,
          (p) => {
            const q = cl(p);
            c.style.opacity = cl(p * 1.6).toFixed(3);
            c.style.transform = `translate(${(-i * (1 - p) * 0.9).toFixed(3)}em,${((1 - p) * 0.5).toFixed(3)}em) scale(${(0.6 + 0.4 * p).toFixed(4)})`;
            c.style.filter = q < 0.99 ? `blur(${((1 - q) * 4).toFixed(1)}px)` : "";
          },
          {
            k: 170,
            c: 16,
            done: () => {
              c.style.transform = "";
              c.style.opacity = "";
              c.style.filter = "";
            },
          },
        ),
      ),
    );

    return () => {
      cancelAnimationFrame(raf);
      s.dispose();
    };
  }, [cardRef, stmtRef]);
}
