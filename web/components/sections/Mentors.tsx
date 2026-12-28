"use client";
import { useMemo, useRef } from "react";
import { Photo } from "../Photo";
import { useMentorTrail, trailPoints } from "@/hooks/useMentorTrail";
import { useRipple } from "@/hooks/useRipple";
import { MENTORS } from "@/lib/content";

const POINTS = trailPoints(MENTORS.length);

/** Mentors: a pinned card that slides over About. Scrolling walks you up a trail of mentor portraits. */
export function Mentors() {
  const section = useRef<HTMLElement>(null);
  const space = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLParagraphElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const role = useRef<HTMLParagraphElement>(null);
  const progress = useRef<HTMLElement>(null);
  // stable object so the trail effect subscribes once
  const refs = useMemo(() => ({ section, space, count, name, role, progress }), []);
  useMentorTrail(refs, POINTS, MENTORS);
  const ridge = useRef<HTMLDivElement>(null);
  useRipple(ridge, true, section);
  const first = MENTORS[0];

  return (
    <section className="mentors" ref={section} data-alt="1400" data-place="Frozen lake" data-name="Mentors" aria-labelledby="mh">
      <div className="st">
        <div className="mph" ref={ridge}>
          <Photo name="frozen-lake" tall="frozen-lake-tall" alt="" position="center 60%" sizes="max(100vw, 68vh)" />
        </div>
        <div className="mhead">
          <p className="chap">Frozen lake, 1,400 m</p>
          <h2 id="mh">Mentors on the trail with you.</h2>
        </div>
        <div className="space" ref={space} aria-hidden="true">
          {MENTORS.map((m) => (
            <div className="mc face" key={m.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="fill" src={m.photo} alt="" loading="lazy" decoding="async" width={480} height={480} />
            </div>
          ))}
        </div>
        <div className="mfoot" aria-hidden="true">
          <p className="mcount" ref={count}>
            1 of {MENTORS.length}
          </p>
          <h3 ref={name}>{first.name}</h3>
          <p className="mrole" ref={role}>
            {first.role}, {first.company}
          </p>
          <div className="mprog">
            <i ref={progress} />
          </div>
        </div>
        <ul className="sr">
          {MENTORS.map((m) => (
            <li key={m.name}>
              {m.name}, {m.role}, {m.company}
            </li>
          ))}
        </ul>
      </div>
      <div className="uanchor" id="mentors" style={{ top: 0 }} />
    </section>
  );
}
