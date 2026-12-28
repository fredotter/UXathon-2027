"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Photo } from "../Photo";
import { AwardCard } from "../awards/AwardCard";
import { ContourArt, LiveArt, MeshMountainArt, RisingSunArt, RopesArt } from "../awards/art";
import { cairnArt, carabinerArt, fallsArt, featherArt, streamArt, tentArt } from "../awards/live-art";
import { useAwardArt, type LiveCard } from "@/hooks/useAwardArt";
import { useAwardsScene } from "@/hooks/useAwardsScene";
import { useRipple } from "@/hooks/useRipple";

// One paper colour and one ink per award.
const FIRST = { paper: "#ecebe5", ink: "#1f2a5c" };
const SECOND = { paper: "#1f3a30", ink: "#ebe8d8" };
const THIRD = { paper: "#d9c4a1", ink: "#38231a" };
const PITCH = { paper: "#e6b53d", ink: "#1b1710" };
const BEGINNER = { paper: "#b7cfdb", ink: "#16395c" };
const ADVANCED = { paper: "#171a1c", ink: "#e8ecec" };
const TECH = { paper: "#d8d3e4", ink: "#35256b" };

/** Arts drawn live (see live-art.ts), by card. */
const LIVE: LiveCard[] = [
  { card: ".a-2", paper: SECOND.paper, art: featherArt },
  { card: ".a-3", paper: THIRD.paper, art: cairnArt },
  { card: ".a-k", paper: PITCH.paper, art: tentArt },
  { card: ".a-b", paper: BEGINNER.paper, art: streamArt },
  { card: ".a-a", paper: ADVANCED.paper, art: fallsArt },
  { card: ".a-s", paper: TECH.paper, art: carabinerArt },
];

type Award = { variant: string; paper: string; ink: string; art: ReactNode; name: ReactNode };
const br = (a: string, b: string) => (
  <>
    {a}
    <br />
    {b}
  </>
);

// 1st place is the "Best overall" award.
const AWARDS: Award[] = [
  { variant: "a-o", ...FIRST, art: <MeshMountainArt ink={FIRST.ink} />, name: br("1st", "place") },
  { variant: "a-2", ...SECOND, art: <LiveArt ink={SECOND.ink} />, name: br("2nd", "place") },
  { variant: "a-3", ...THIRD, art: <LiveArt ink={THIRD.ink} />, name: br("3rd", "place") },
  { variant: "a-r", paper: "#c9c9c3", ink: "#2346b4", art: <ContourArt />, name: br("Best", "research") },
  { variant: "a-v", paper: "#de5a2a", ink: "#16140f", art: <RisingSunArt ink="#16140f" />, name: br("Best visual", "design") },
  { variant: "a-p", paper: "#232a5b", ink: "#e9e7f1", art: <RopesArt />, name: br("People’s", "choice") },
  { variant: "a-k", ...PITCH, art: <LiveArt ink={PITCH.ink} />, name: br("Best", "pitch") },
  { variant: "a-b long", ...BEGINNER, art: <LiveArt ink={BEGINNER.ink} />, name: br("Best beginner-", "stream team") },
  { variant: "a-a long", ...ADVANCED, art: <LiveArt ink={ADVANCED.ink} />, name: br("Best advanced-", "stream team") },
  { variant: "a-s long", ...TECH, art: <LiveArt ink={TECH.ink} />, name: br("Best use of", "sponsor tech") },
];

export function Awards() {
  const ref = useRef<HTMLElement>(null);
  useAwardsScene(ref);
  useAwardArt(ref, FIRST.paper, LIVE);
  const ridge = useRef<HTMLDivElement>(null);
  useRipple(ridge, true, ref);

  useEffect(() => {
    const section = ref.current;
    const photo = ridge.current?.querySelector("img");
    if (!section || !photo) return;
    const showPhoto = () => {
      if (photo.naturalWidth) section.classList.add("photo-ready");
    };
    photo.addEventListener("load", showPhoto);
    if (photo.complete) showPhoto();
    return () => photo.removeEventListener("load", showPhoto);
  }, []);

  return (
    <section
      className="awards"
      ref={ref}
      data-alt="2700"
      data-place="Upper ridge"
      data-name="Awards"
      aria-labelledby="ah"
      style={{ "--n": AWARDS.length } as CSSProperties}
    >
      <div className="st">
        <div className="ridge" ref={ridge}>
          <Photo name="sunrise-ridge" alt="The sun rising behind a dark, snowy ridge above a frozen lake" position="42% 100%" sizes="max(100vw, 150vh)" />
        </div>
        <div className="shade" />
        <div className="atrack">
          <div className="pane aintro">
            <p className="chap">Upper ridge, 2,700 m</p>
            <h2 id="ah">Awards</h2>
            <p>Ten awards, with the prizes waiting at the summit.</p>
          </div>
          {AWARDS.map((a) => (
            <div className="pane apane" key={a.variant}>
              <AwardCard variant={a.variant} paper={a.paper} ink={a.ink} art={a.art}>
                {a.name}
              </AwardCard>
            </div>
          ))}
        </div>
        <div className="dim" />
        <div className="aticks" aria-hidden="true">
          {AWARDS.map((a) => (
            <i key={a.variant}>
              <b />
            </i>
          ))}
        </div>
      </div>
      <div className="uanchor" id="awards" style={{ top: 0 }} />
    </section>
  );
}
