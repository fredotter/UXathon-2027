"use client";
import { useEffect, useRef } from "react";
import { snapScroll } from "@/lib/frame";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { cl, NAVIGATION_SPRING, ss } from "@/lib/spring";
import { scheduler } from "@/lib/scheduler";

/**
 * In-page jumps, as in the reference: the nav and the page cut to one solid colour. The
 * destination section's card slides up over it on a spring, exactly as it looks at rest (its
 * photo and colours are never hidden or faded from white). As it lands the cover clears, and once
 * it's nearly gone the nav re-forms over the finished page.
 */
export function PageTransition() {
  const coverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cover = coverRef.current!;
    let motion: ReturnType<typeof scheduler> | undefined;
    let rising: HTMLElement | undefined;

    const paintCover = (o: number) => {
      const v = cl(o);
      cover.style.opacity = v.toFixed(3);
      cover.toggleAttribute("data-active", v > 0);
    };
    // Strip the slide styles so the section renders exactly as it does at rest.
    const release = () => {
      if (!rising) return;
      rising.classList.remove("rising");
      rising.style.removeProperty("translate");
      rising.style.removeProperty("opacity");
      rising = undefined;
    };
    const cancel = () => {
      motion?.dispose();
      motion = undefined;
      release();
    };

    const go = (id: string) => {
      const tgt = document.getElementById(id);
      if (!tgt) return;
      const coverStart = Number(cover.style.opacity) || 0;
      cancel();
      const isCard = tgt.classList.contains("card");
      const isAnchor = tgt.classList.contains("uanchor");
      const destination = () => {
        if (id === "top") return 0;
        const offset = isAnchor ? 0 : isCard ? (innerWidth >= 1100 ? 92 : 84) : 72;
        const targetTop = tgt.getBoundingClientRect().top + scrollY - offset;
        // The first chapter has room above its heading for the nav. Clear the hero on arrival.
        const hero = id === "about" ? document.getElementById("top") : null;
        const y = hero ? Math.max(targetTop, Math.ceil(hero.getBoundingClientRect().bottom + scrollY)) : targetTop;
        return cl(y, 0, document.documentElement.scrollHeight - innerHeight);
      };
      const land = (y: number) => {
        scrollTo({ top: y, behavior: "instant" });
        snapScroll();
        history.replaceState(null, "", "#" + id);
        tgt.setAttribute("tabindex", "-1");
        tgt.focus({ preventScroll: true });
      };
      const initialY = destination();
      if (prefersReducedMotion() || Math.abs(initialY - scrollY) < 1) {
        paintCover(0);
        land(initialY);
        return;
      }

      const seq = scheduler();
      motion = seq;
      dispatchEvent(new Event("nav:hide"));

      // 1. Cut: the page goes to one solid colour almost at once.
      const stopFrost = seq.spring(
        coverStart,
        1,
        (o) => {
          paintCover(o);
          if (o < 0.995) return;
          stopFrost();
          paintCover(1);
          land(destination());

          // 2. The section's card slides up over it, as it looks at rest.
          const travel = Math.min(260, innerHeight * 0.32);
          rising = tgt;
          tgt.classList.add("rising");
          let clearing = false;
          // hand the section back only when both the slide and the cover are done
          let pending = 2;
          const finish = () => {
            if (--pending) return;
            release();
            motion = undefined;
          };
          const slide = (p: number) => {
            if (rising !== tgt) return;
            tgt.style.translate = `0 ${((1 - p) * travel).toFixed(2)}px`;
            tgt.style.opacity = ss(cl(p * 3)).toFixed(3);
            if (clearing || p < 0.9) return;
            clearing = true;
            // 3. As it lands the cover clears; the nav forms once it's nearly gone, so the
            //    frosted nav picks up the final page behind it and never shifts tone.
            let navShown = false;
            seq.spring(
              1,
              0,
              (o) => {
                paintCover(o);
                if (!navShown && o < 0.08) {
                  navShown = true;
                  dispatchEvent(new Event("nav:show"));
                }
              },
              {
                k: 500,
                c: 46,
                done: () => {
                  paintCover(0);
                  if (!navShown) dispatchEvent(new Event("nav:show"));
                  finish();
                },
              },
            );
          };
          slide(0);
          seq.spring(0, 1, slide, {
            ...NAVIGATION_SPRING,
            done: () => {
              slide(1);
              finish();
            },
          });
        },
        { k: 1400, c: 75 },
      );
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.altKey || e.shiftKey || e.metaKey || e.ctrlKey) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!a || a.classList.contains("skip")) return;
      const id = a.getAttribute("href")!.slice(1);
      if (!id || !document.getElementById(id)) return;
      e.preventDefault();
      go(id);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      cancel();
      paintCover(0);
      dispatchEvent(new Event("nav:show"));
    };
  }, []);

  return <div id="veil" ref={coverRef} aria-hidden="true" />;
}
