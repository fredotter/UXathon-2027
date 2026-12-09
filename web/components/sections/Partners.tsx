"use client";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { PhotoLayer } from "../PhotoCard";
import { useReveal } from "@/hooks/useReveal";
import { useSpringUp } from "@/hooks/useSpringUp";

/** PLACEHOLDER partner wordmarks, drawn to look like a varied set of real logos. */
const PARTNERS: { name: string; mark?: ReactNode; word: CSSProperties }[] = [
  {
    name: "Northline",
    mark: (<><path d="M12 3 22 21H2Z" /><path d="M7 14h10" /></>),
    word: { fontWeight: 600, letterSpacing: "-.03em", textTransform: "lowercase" },
  },
  {
    name: "Fernwood",
    mark: (<><circle cx="12" cy="12" r="10" /><path d="M12 21c0-8 3-12 6-14M12 21c0-5-3-9-6-10" /></>),
    word: { fontWeight: 500, letterSpacing: "-.02em" },
  },
  {
    name: "Cascade Labs",
    mark: <path d="M3 5l9 5 9-5M3 11l9 5 9-5M3 17l9 5 9-5" />,
    word: { fontWeight: 600, fontSize: 14, letterSpacing: ".16em" },
  },
  {
    name: "Alder & Co",
    word: { fontWeight: 300, fontSize: 22, letterSpacing: "-.05em" },
  },
  {
    name: "Pinecrest",
    mark: (<><path className="f" d="M12 1 18 9H6Z" /><path className="f" d="M12 6l7 10H5Z" /><path d="M12 16v6" /></>),
    word: { fontWeight: 700, fontSize: 15, letterSpacing: ".08em" },
  },
  {
    name: "Ridgeway",
    mark: <path d="M1 19l6-9 4 5 5-10 7 14" />,
    word: { fontFamily: "var(--font-geist-mono),monospace", fontWeight: 500, fontSize: 16, textTransform: "lowercase" },
  },
  {
    name: "Bluebell",
    mark: (<><circle className="f" cx="7" cy="8" r="4" /><circle className="f" cx="17" cy="8" r="4" /><circle className="f" cx="12" cy="17" r="4" /></>),
    word: { fontWeight: 500, letterSpacing: "-.03em", textTransform: "lowercase" },
  },
  {
    name: "Switchback",
    mark: <path d="M4 3h13a4 4 0 0 1 0 8H7a4 4 0 0 0 0 8h13" />,
    word: { fontWeight: 600, fontStyle: "italic", letterSpacing: "-.03em" },
  },
];

function PartnerLogo({ name, mark, word, index }: (typeof PARTNERS)[number] & { index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  useReveal(ref);
  return (
    <li ref={ref} className="rv" style={{ "--d": `${(index * 0.06).toFixed(2)}s` } as CSSProperties} aria-label={`${name} (placeholder)`}>
      <span className="lg">
        {mark && (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {mark}
          </svg>
        )}
        <span style={word}>{name}</span>
      </span>
    </li>
  );
}

function LeadPartner() {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref);
  useSpringUp(ref);
  return (
    // PLACEHOLDER lead partner
    <div className="leadp rv" ref={ref} aria-label="Lead partner: Basecamp (placeholder)">
      <PhotoLayer photo="glacier" alt="" parallax={0.08} sizes="(min-width: 1100px) 1152px, 100vw" />
      <p className="lab">Lead partner</p>
      <span className="lg">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 21 12 4l10 17Z" />
          <path d="M9 21l3-5 3 5" />
        </svg>
        <span style={{ fontWeight: 600, letterSpacing: ".2em" }}>Basecamp</span>
      </span>
    </div>
  );
}

export function Partners() {
  return (
    <section className="sec partners" data-name="Partners" id="partners" data-alt="2200" data-place="Glacier" aria-labelledby="ph">
      <div className="g">
        <p className="chap">Glacier, 2,200 m</p>
        <h2 id="ph">Partners</h2>
        <LeadPartner />
        <ul className="logos" aria-label="Partners">
          {PARTNERS.map((p, i) => (
            <PartnerLogo key={p.name} {...p} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
