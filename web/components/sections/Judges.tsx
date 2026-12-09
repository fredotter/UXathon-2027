"use client";
import { useRef } from "react";
import { GlassCard } from "../GlassCard";
import { Photo } from "../Photo";
import { useSpringUp } from "@/hooks/useSpringUp";
import { JUDGES } from "@/lib/content";
import type { PhotoName } from "@/lib/images";

function JudgeCard({ role, photo, index }: { role: string; photo: PhotoName; index: number }) {
  const ref = useRef<HTMLElement>(null);
  useSpringUp(ref, index * 70);
  return (
    <figure ref={ref}>
      <div className="face">
        <Photo name={photo} alt="Placeholder portrait" position="center 20%" sizes="(min-width: 720px) 25vw, 50vw" />
      </div>
      <GlassCard as="figcaption">
        <h3>{role}</h3>
        <p>Name announced soon</p>
      </GlassCard>
    </figure>
  );
}

export function Judges() {
  return (
    <section className="sec judges" id="judges" data-alt="800" data-place="Forest" data-name="Judges">
      <div className="g">
        <p className="chap">Forest, 800 m</p>
        <h2>Judges</h2>
        <div className="grid" id="jgrid">
          {/* PLACEHOLDER judges */}
          {JUDGES.map((j, i) => (
            <JudgeCard key={j.role} role={j.role} photo={j.photo} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
