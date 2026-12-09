"use client";
import { useEffect, useRef } from "react";
import { Photo } from "../Photo";
import { AwardCard } from "../awards/AwardCard";
import { ContourArt, MeshMountainArt, RisingSunArt, RopesArt } from "../awards/art";
import { useAwardArt } from "@/hooks/useAwardArt";
import { useAwardsScene } from "@/hooks/useAwardsScene";
import { useRipple } from "@/hooks/useRipple";

const OVERALL = { paper: "#ecebe5", ink: "#1f2a5c" };
const RESEARCH = { paper: "#c9c9c3", ink: "#2346b4" };
const VISUAL = { paper: "#de5a2a", ink: "#16140f" };
const PEOPLE = { paper: "#232a5b", ink: "#e9e7f1" };

export function Awards() {
  const ref = useRef<HTMLElement>(null);
  useAwardsScene(ref);
  useAwardArt(ref, OVERALL.paper);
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
    <section className="card awards" id="awards" ref={ref} data-alt="3000" data-place="Summit" data-name="Awards" aria-labelledby="ah">
      <div className="st">
        <div className="ridge" id="ridge" ref={ridge}>
          <Photo name="summit" alt="Snowy summit ridge at sunrise" position="center 60%" />
        </div>
        <div className="shade" />
        <div className="atrack" id="atrack">
          <div className="pane aintro">
            <p className="chap">Summit, 3,000 m</p>
            <h2 id="ah">The summit.</h2>
            {/* PLACEHOLDER: prizes */}
            <p>Four awards, prizes announced soon.</p>
          </div>
          <div className="pane aw">
            <AwardCard variant="a-o" {...OVERALL} art={<MeshMountainArt ink={OVERALL.ink} />}>
              Best
              <br />
              overall
            </AwardCard>
          </div>
          <div className="pane aw">
            <AwardCard variant="a-r" {...RESEARCH} art={<ContourArt />}>
              Best
              <br />
              research
            </AwardCard>
          </div>
          <div className="pane aw">
            <AwardCard variant="a-v" {...VISUAL} art={<RisingSunArt ink={VISUAL.ink} />}>
              Best visual
              <br />
              design
            </AwardCard>
          </div>
          <div className="pane aw">
            <AwardCard variant="a-p" {...PEOPLE} art={<RopesArt />}>
              People’s
              <br />
              choice
            </AwardCard>
          </div>
        </div>
        <div className="dim" id="adim" />
        <div className="aticks" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <i key={i}>
              <b />
            </i>
          ))}
        </div>
      </div>
    </section>
  );
}
