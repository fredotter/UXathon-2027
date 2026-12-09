"use client";
import { useRef } from "react";
import { GlassCard } from "../GlassCard";
import { PhotoCard } from "../PhotoCard";
import { useDayScale } from "@/hooks/useDayScale";
import { DAY_CARDS } from "@/lib/content";

export function Day() {
  const ref = useRef<HTMLElement>(null);
  useDayScale(ref);
  return (
    <PhotoCard
      className="day"
      id="day"
      ref={ref}
      aria-labelledby="dh"
      data-name="About"
      data-alt="300"
      data-place="Meadow"
      photo={{ photo: "forest", alt: "A forest trail through pines and wildflowers", parallax: 0.08, ripple: true }}
    >
      <div className="g">
        <h2 id="dh">What the day gives you</h2>
        <ul className="gcards">
          {DAY_CARDS.map((c, i) => (
            <GlassCard as="li" key={c.title} reveal={i * 0.06}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </GlassCard>
          ))}
        </ul>
      </div>
    </PhotoCard>
  );
}
