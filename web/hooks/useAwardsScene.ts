"use client";
import { useEffect, type RefObject } from "react";
import { box, onFrame } from "@/lib/frame";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { cl, lerp, ss } from "@/lib/spring";

/**
 * Pinned awards scene. Award cards step sideways one per screen (each step eased, holding
 * in between), swing with scroll speed, and fill the progress ticks. At the end the Prizes
 * card slides over: the pinned summit scales down and darkens underneath it.
 * Also toggles `.live` so card art only moves while the section is on screen.
 */
export function useAwardsScene(section: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const sec = section.current!;
    const stage = sec.querySelector<HTMLElement>(".st")!,
      track = sec.querySelector<HTMLElement>(".atrack")!,
      ridge = sec.querySelector<HTMLElement>(".ridge")!,
      dim = sec.querySelector<HTMLElement>(".dim")!,
      ticks = [...sec.querySelectorAll<HTMLElement>(".aticks b")],
      cards = [...sec.querySelectorAll<HTMLElement>(".acard")],
      svgs = [...sec.querySelectorAll<SVGSVGElement>(".acard svg.art")];
    const reduce = prefersReducedMotion();

    // CSS animations pause via :not(.live); SMIL (the walking dot) pauses here
    const pauseSmil = (on: boolean) => svgs.forEach((v) => (on ? v.pauseAnimations() : v.unpauseAnimations()));
    const liveIO = new IntersectionObserver((es) => es.forEach((e) => sec.classList.toggle("live", e.isIntersecting)), {
      rootMargin: "100px 0px",
    });
    const smilIO = new IntersectionObserver((es) => es.forEach((e) => pauseSmil(reduce || !e.isIntersecting)));
    liveIO.observe(sec);
    smilIO.observe(sec);
    if (reduce) pauseSmil(true);

    let stPrev = 0,
      tilt = 0,
      trackW = 0,
      trackFor = "";
    const unsub = onFrame(({ sy, H, W, dt, moved }) => {
      // still page and the cards have swung back upright: nothing to update
      if (!moved && Math.abs(tilt) < 0.005) return;
      const b = box(sec);
      if (!(sy + H > b.top && sy < b.top + b.height)) return;
      if (trackFor !== `${W}x${H}`) {
        trackFor = `${W}x${H}`; // card widths depend only on the viewport
        trackW = track.scrollWidth;
      }
      // one step per award; the Prizes card slides over the last screen
      const n = cards.length,
        run = b.height - 2 * H,
        ap = cl((sy - b.top) / run),
        span = Math.max(0, trackW - stage.clientWidth);
      const seg = ap * n,
        si = Math.min(n - 1, Math.floor(seg)),
        st = reduce ? seg : si + ss(cl((seg - si - 0.3) / 0.4));
      track.style.transform = `translate3d(${((-st / n) * span).toFixed(1)}px,0,0)`;
      ridge.style.transform = `scale(1.06) translate3d(${(-ap * 2.5).toFixed(2)}%,0,0)`;
      ticks.forEach((b, i) => (b.style.transform = `scaleX(${cl(st - i).toFixed(3)})`));
      // the cards swing a little as they move, like something carried, then settle upright
      const vel = dt > 0 ? (st - stPrev) / dt : 0;
      stPrev = st;
      tilt = lerp(tilt, reduce ? 0 : cl(vel * -5, -7, 7), 0.12);
      cards.forEach((c) => (c.style.transform = `rotate(${tilt.toFixed(2)}deg)`));
      // the sign-up card slides over the summit; the summit steps back and darkens underneath
      const cp = reduce ? 0 : cl((sy - b.top - run) / H);
      stage.style.transform = cp > 0 ? `scale(${(1 - 0.08 * cp).toFixed(4)})` : "";
      dim.style.opacity = (cp * 0.6).toFixed(3);
    });

    return () => {
      unsub();
      liveIO.disconnect();
      smilIO.disconnect();
    };
  }, [section]);
}
