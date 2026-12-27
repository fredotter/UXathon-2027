"use client";
import { useEffect } from "react";
import "../../public/sections/prizes/prizes.css";

// Sukhraj's Prizes section, used as he built it: plain HTML, CSS and JS in
// public/sections/prizes/. Edit the prize names in prizes.js (STOPS, TOP, POOL).

const PRIZES_HTML = "<div class=\"pz\" id=\"prizes\">\n  <div class=\"pz-stage\">\n    <section class=\"pz-card\" id=\"pzCard\" aria-labelledby=\"pzH\">\n      <div class=\"pz-scene\" id=\"pzScene\">\n        <img class=\"pz-layer\" src=\"/sections/prizes/assets/sky.webp\" alt=\"\">\n        <div class=\"pz-layer pz-clouds\"><img class=\"pz-layer\" id=\"pzCloud\" src=\"/sections/prizes/assets/cloud.webp\" alt=\"\"></div>\n        \n        <img class=\"pz-layer pz-stage-img\" src=\"/sections/prizes/assets/stage-1.webp\" alt=\"\">\n        <img class=\"pz-layer pz-stage-img\" src=\"/sections/prizes/assets/stage-2.webp\" alt=\"\">\n        <img class=\"pz-layer pz-stage-img\" src=\"/sections/prizes/assets/stage-3.webp\" alt=\"\">\n        <div class=\"pz-word\" id=\"pzWord\" aria-hidden=\"true\">Prizes</div>\n        <img class=\"pz-layer\" id=\"pzPeak\" src=\"/sections/prizes/assets/peak.webp\" srcset=\"/sections/prizes/assets/peak-1200.webp 1200w, /sections/prizes/assets/peak.webp 2061w\" sizes=\"(max-width:719px) 1240px, 100vw\" alt=\"A sunlit, snow-covered peak under a clear blue sky\">\n        <svg class=\"pz-trail\" id=\"pzTrail\" aria-hidden=\"true\"><path stroke=\"#14305E\" stroke-opacity=\".7\" stroke-width=\"4.6\"/><path stroke=\"#FAFAFA\" stroke-width=\"2\"/><circle r=\"5\" fill=\"#325DC4\" stroke=\"#FAFAFA\" stroke-width=\"2\"/></svg>\n      </div>\n      \n      <div class=\"pz-scene pz-front\" id=\"pzFront\">\n        <ul class=\"pz-stops\" id=\"pzStops\"></ul>\n        <div class=\"pz-summit\" id=\"pzSummit\">\n          <i class=\"pz-pole\"></i><i class=\"pz-flag\"></i><i class=\"pz-lead\"></i>\n          <div class=\"pz-top\" id=\"pzTop\"></div>\n          <div class=\"pz-hubbo\" aria-hidden=\"true\">Hubbo</div>\n        </div>\n      </div>\n      <div class=\"pz-intro\" id=\"pzIntro\"><h2 id=\"pzH\">The prizes wait at&nbsp;the&nbsp;top.</h2><p id=\"pzCue\">Scroll to climb</p></div>\n      <div class=\"pz-pool\" id=\"pzPool\"></div>\n    </section>\n  </div>\n</div>";

const SCRIPTS = ["/sections/prizes/prizes.js"];

function useSectionScripts() {
  useEffect(() => {
    const w = window as unknown as { __uxaSections?: boolean };
    if (w.__uxaSections) return; // the scripts bind once for the page's lifetime
    w.__uxaSections = true;
    let chain = Promise.resolve();
    for (const src of SCRIPTS)
      chain = chain.then(
        () =>
          new Promise<void>((done) => {
            const s = document.createElement("script");
            s.src = src;
            s.onload = s.onerror = () => done();
            document.body.appendChild(s);
          }),
      );
  }, []);
}

export function Prizes() {
  useSectionScripts();
  return (
    <>
      <div className="pz-host" data-alt="2900" data-place="Summit ridge" data-name="Prizes" dangerouslySetInnerHTML={{ __html: PRIZES_HTML }} />
    </>
  );
}
