"use client";
import { useEffect, useRef } from "react";
import { snapScroll } from "@/lib/frame";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { cl, NAVIGATION_SPRING, ss } from "@/lib/spring";
import { scheduler } from "@/lib/scheduler";

/**
 * Keep chapter jumps short even across pinned scenes. A spring reveals the destination from
 * the direction of travel, using the same damping as the navigation above it.
 */
export function PageTransition() {
  const veilRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const veil = veilRef.current!;
    const backdrop = paperRef.current!;
    let motion: ReturnType<typeof scheduler> | undefined;
    let rising: HTMLElement | undefined;
    const paintVeil = (coverage: number) => {
      const opacity = cl(coverage);
      const paper = ss(cl((opacity - 0.24) / 0.72));
      veil.style.opacity = String(opacity);
      veil.style.setProperty("--veil-paper", String(paper));
      veil.toggleAttribute("data-active", opacity > 0);
    };
    const cancel = () => {
      motion?.dispose();
      motion = undefined;
      backdrop.style.opacity = "0";
      if (rising) {
        rising.classList.remove("rising");
        rising.style.removeProperty("translate");
        rising = undefined;
      }
    };

    const go = (id: string) => {
      const tgt = document.getElementById(id);
      if (!tgt) return;
      const coverStart = Number(veil.style.opacity);
      cancel();
      const isCard = tgt.classList.contains("card");
      const destination = () => {
        if (id === "top") return 0;
        const offset = isCard ? (innerWidth >= 1100 ? 92 : 84) : 72;
        const targetTop = tgt.getBoundingClientRect().top + scrollY - offset;
        // The first chapter has room above its heading for the nav. Clear the hero on arrival.
        const hero = id === "day" ? document.getElementById("top") : null;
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
        paintVeil(0);
        land(initialY);
        return;
      }

      const sequence = scheduler();
      motion = sequence;
      const stopCover = sequence.spring(coverStart, 1, (opacity) => {
        paintVeil(opacity);
        if (opacity < 0.98) return;
        stopCover();
        const y = destination();
        const distance = y - scrollY;
        const travel = Math.sign(distance) * Math.min(84, innerHeight * 0.12, Math.abs(distance) * 0.25);
        land(y);
        rising = tgt;
        tgt.classList.add("rising");
        const reveal = (progress: number) => {
          tgt.style.translate = `0 ${(1 - progress) * travel}px`;
          paintVeil(1 - progress * 1.13);
          // Hold the light canvas behind the moving card until it is close to rest.
          backdrop.style.opacity = String(1 - ss(cl((progress - 0.76) / 0.24)));
        };
        reveal(0);
        // Individual translate composes with the section's own scroll transforms.
        sequence.spring(0, 1, reveal, {
          ...NAVIGATION_SPRING,
          done: cancel,
        });
      }, NAVIGATION_SPRING);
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
      paintVeil(0);
    };
  }, []);

  return (
    <>
      <div id="transition-paper" ref={paperRef} aria-hidden="true" />
      <div id="veil" ref={veilRef} aria-hidden="true" />
    </>
  );
}
