"use client";
import { useEffect } from "react";
import { box, onFrame } from "@/lib/frame";

/** The pinned cards in page order: each section and the stage pinned inside it. */
const STACK = [
  [".uxa", ".uxa-st"],
  [".mentors", ".st"],
  [".ugv", ".ugv-st"],
  [".ujd", ".ujd-st"],
  [".awards", ".st"],
  [".pz", ".pz-stage"],
  [".ucta", ".ucta-st"],
];

/**
 * Once a card is pinned, the one under it is covered but still has to scroll away, and would show
 * through the gap around the nav as it leaves. This hides it from the moment it is fully covered.
 */
export function CardStack() {
  useEffect(() => {
    const cards = STACK.map(([sec, st]) => {
      const section = document.querySelector<HTMLElement>(`main ${sec}`)!;
      return { section, stage: section.querySelector<HTMLElement>(st)! };
    });
    const pin = () => parseFloat(getComputedStyle(cards[1].stage).top) || 0;
    const off = onFrame(({ y, moved }) => {
      if (!moved) return;
      const top = pin();
      cards.forEach(({ stage }, i) => {
        const next = cards[i + 1];
        if (next) stage.classList.toggle("passed", box(next.section).top - y <= top);
      });
    });
    return () => {
      off();
      cards.forEach(({ stage }) => stage.classList.remove("passed"));
    };
  }, []);
  return null;
}
