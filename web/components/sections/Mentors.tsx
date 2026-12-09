"use client";
import { useMemo, useRef } from "react";
import { Photo } from "../Photo";
import { useMentorTrail, trailPoints } from "@/hooks/useMentorTrail";
import { useSpringUp } from "@/hooks/useSpringUp";
import { useRipple } from "@/hooks/useRipple";
import { MENTOR_PHOTOS, MENTOR_ROLES } from "@/lib/content";

const POINTS = trailPoints(MENTOR_ROLES.length);

export function Mentors() {
  const section = useRef<HTMLElement>(null);
  const space = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLParagraphElement>(null);
  const role = useRef<HTMLHeadingElement>(null);
  const progress = useRef<HTMLElement>(null);
  // stable object so the trail effect subscribes once
  const refs = useMemo(() => ({ section, space, count, role, progress }), []);
  useMentorTrail(refs, POINTS, MENTOR_ROLES);
  useSpringUp(section);
  const ridge = useRef<HTMLDivElement>(null);
  useRipple(ridge, true, section);

  return (
    <section
      className="card mentors"
      id="mentors"
      ref={section}
      data-alt="1400"
      data-place="Treeline"
      data-name="Mentors"
      aria-labelledby="mh"
    >
      <div className="st">
        <div className="mph" ref={ridge}>
          <Photo name="ridge" alt="A ridge above the treeline" />
        </div>
        <div className="mhead">
          <div className="g">
            <p className="chap">Treeline, 1,400 m</p>
            <h2 id="mh">Mentors on the trail with you.</h2>
          </div>
        </div>
        {/* PLACEHOLDER mentor portraits */}
        <div className="space" id="space" ref={space} aria-hidden="true">
          {POINTS.map((_, i) => (
            <div className="mc face" key={i}>
              <Photo name={MENTOR_PHOTOS[i]} alt="" position="center 20%" sizes="(min-width: 706px) 240px, 34vw" />
            </div>
          ))}
        </div>
        <div className="mfoot" aria-hidden="true">
          <div className="g">
            <div className="cap">
              <p id="mcount" ref={count}>
                1 of {MENTOR_ROLES.length}
              </p>
              <h3 id="mrole" ref={role}>
                {MENTOR_ROLES[0]}
              </h3>
            </div>
            <div className="mprog">
              <i id="mprog" ref={progress} />
            </div>
          </div>
        </div>
        <ul className="sr" id="mlist">
          {MENTOR_ROLES.map((r) => (
            <li key={r}>{r}, name announced soon</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
