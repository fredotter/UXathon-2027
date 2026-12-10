"use client";
import { useRef, type CSSProperties } from "react";
import { ApplyButton } from "../ApplyButton";
import { PhotoCard } from "../PhotoCard";
import { TextLink } from "../TextLink";
import { useHeroEntrance } from "@/hooks/useHeroEntrance";
import { DEADLINE, JUDGE_LOGOS } from "@/lib/content";

/** Each word in its own span so the entrance can bring them into focus one by one. */
function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((w, i) => (!w ? null : /^\s+$/.test(w) ? w : <span key={i} className="w8">{w}</span>))}
    </>
  );
}

export function Hero() {
  const cardRef = useRef<HTMLElement>(null);
  const stmtRef = useRef<HTMLParagraphElement>(null);
  useHeroEntrance(cardRef, stmtRef);

  return (
    <section className="hero" id="top" data-alt="0" data-place="Trailhead" data-name="Overview">
      <PhotoCard
        as="div"
        className="hcard"
        id="hcard"
        ref={cardRef}
        photo={{
          photo: "sky",
          alt: "A grassy hill under a blue sky with white clouds",
          position: "center bottom",
          sizes: "max(100vw, 1100px, calc(183svh - 150px))",
          parallax: 0.05,
          priority: true,
          ripple: true,
          driftClouds: true,
        }}
      >
        <div className="hin">
          <p className="pre">UBC UX Hub presents</p>
          <h1>
            <span>UXathon</span> <span>2027</span>
          </h1>
          <p className="stmt" id="hh" ref={stmtRef}>
            <Words text="Solve a real design brief and pitch it to " />
            <span className="nb">
              <Words text="industry judges " />
              {/* PLACEHOLDER: judge-company logos */}
              <span className="jl" role="img" aria-label="Logos of the judges' companies, announced soon">
                {JUDGE_LOGOS.map((src) => (
                  <span key={src} style={{ "--img": `url(${src})` } as CSSProperties} />
                ))}
              </span>
            </span>
            <Words text=" in 24 hours" />
          </p>
          <div className="hact">
            <ApplyButton />
            <TextLink href="#about" arrow="↓">
              See what you get
            </TextLink>
          </div>
          <p className="lead">{DEADLINE}</p>
        </div>
      </PhotoCard>
    </section>
  );
}
