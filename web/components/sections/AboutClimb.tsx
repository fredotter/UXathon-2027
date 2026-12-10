"use client";
import { useEffect, useRef } from "react";
import { box, onFrame } from "@/lib/frame";
import { ApplyButton } from "../ApplyButton";
import { useClimbReadouts } from "@/hooks/useClimbReadouts";
import { useDecodeIn } from "@/hooks/useDecodeIn";
import { Photo } from "../Photo";

// From the UXathon 2027 posters. The date, the deadline, the 24 hours and the judges are already
// in the hero and on the Apply card, so About only adds what's new: how it works and what you gain.
const EXPECT: [string, string][] = [
  ["Teams", "Collaborate with passionate peers on the design challenge."],
  ["Mentorship", "Designers, researchers and PMs from industry guide you as you work."],
  ["What you gain", "Build your portfolio, grow your network, sharpen your UX/UI skills and compete for prizes."],
];

/** A mono label that decodes in: screen readers get the plain text, the moving copy is visual only. */
function Dec({ children }: { children: string }) {
  return (
    <span className="mono lab">
      <span className="sr-only">{children}</span>
      <span className="dec" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

const cl = (v: number) => Math.min(1, Math.max(0, v));
const ez = (t: number) => 1 - Math.pow(1 - cl(t), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Rect = { x: number; y: number; w: number; h: number };

/** Scale everything up a little on screens bigger than a laptop. */
function useScale(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current!;
    const set = () => el.style.setProperty("--k", Math.max(1, Math.min(innerWidth / 1440, innerHeight / 860, 1.8)).toFixed(3));
    set();
    addEventListener("resize", set);
    return () => removeEventListener("resize", set);
  }, [ref]);
}

/** The next card (`cover` px tall) slides over this pinned one: it steps back and darkens underneath. */
function stepBack(st: HTMLElement, dim: HTMLElement, s: number, total: number, H: number, cover: number, reduce: boolean) {
  const cp = reduce ? 0 : cl((s - (total - H - cover)) / cover);
  st.style.transform = cp > 0 ? `scale(${(1 - 0.08 * cp).toFixed(4)})` : "";
  dim.style.opacity = (cp * 0.6).toFixed(3);
}

/**
 * About, a pinned card. As it arrives the two photos grow out of their corner cells into the
 * grid and the words settle in. The "Your climb" card then slides over it.
 */
export function About() {
  const ref = useRef<HTMLElement>(null);
  useScale(ref);
  useDecodeIn(ref, ".al .dec", ".al .tx2");

  useEffect(() => {
    const sec = ref.current!;
    const st = sec.querySelector<HTMLElement>(".uxa-st")!;
    const al = sec.querySelector<HTMLElement>(".al")!;
    const txs = [...sec.querySelectorAll<HTMLElement>(".al .tx")];
    const photos = [...sec.querySelectorAll<HTMLElement>(".uph")];
    const dim = sec.querySelector<HTMLElement>(".udim")!;
    const hero = document.getElementById("hcard");
    // a dark sheet over the hero; fading it is far cheaper than a CSS filter on the whole card
    const shade = hero ? document.createElement("div") : null;
    if (hero && shade) {
      shade.className = "hshade";
      hero.appendChild(shade);
    }
    const imgs = photos.map((p) => p.firstElementChild as HTMLElement);

    let targets: Rect[] | null = null;
    const reset = () => (targets = null);
    const measure = (): Rect[] => {
      const sr = st.getBoundingClientRect();
      // the stage may be scaled while the next card covers it; measure in its own pixels
      const k = sr.width / st.offsetWidth || 1;
      return [al.children[0], al.children[3]].map((el) => {
        const b = el.getBoundingClientRect();
        return { x: (b.left - sr.left) / k, y: (b.top - sr.top) / k, w: b.width / k, h: b.height / k };
      });
    };
    addEventListener("resize", reset);
    document.fonts?.ready.then(reset);

    const off = onFrame(({ y, H, moved, reduce }) => {
      if (!moved) return;
      const b = box(sec);
      const s = y - b.top;
      // About slides up over the pinned hero like a card; the hero steps back and darkens
      if (hero && shade && !reduce) {
        const hp = cl((s + H) / H);
        hero.style.scale = hp > 0 ? (1 - 0.08 * hp).toFixed(4) : "";
        shade.style.opacity = (hp * 0.45).toFixed(3);
        // once About fully covers it, stop painting the hero (its moving sky is the costliest layer)
        hero.style.visibility = s >= 0 ? "hidden" : "";
      }
      if (s < -H || s > b.height) return;
      const W = st.offsetWidth;
      const SH = st.offsetHeight;
      if (!targets) {
        targets = measure();
        // each photo sits at its final place; motion is transform-only (no layout per frame)
        photos.forEach((p, k) => {
          const T = targets![k];
          Object.assign(p.style, { left: `${T.x}px`, top: `${T.y}px`, width: `${T.w}px`, height: `${T.h}px` });
        });
      }

      const e = reduce ? 1 : cl((s + H * 0.85) / H);
      photos.forEach((p, k) => {
        const c0 = k ? { x: W * 0.75, y: SH * 0.5, w: W * 0.25, h: SH * 0.5 } : { x: 0, y: 0, w: W * 0.25, h: SH * 0.5 };
        const T = targets![k];
        const m = ez((e - 0.12) / 0.66);
        // fade in as they start to slide, so they never pop in at one spot
        const drop = ez((e - 0.02 - k * 0.06) / 0.5);
        // the photo's box goes from its corner cell to its quadrant; the image inside is counter-scaled
        // so it never stretches, which makes the growth a clean reveal
        const sx = lerp(c0.w, T.w, m) / T.w;
        const sy = lerp(c0.h, T.h, m) / T.h;
        const tx = lerp(c0.x, T.x, m) - T.x;
        const ty = lerp(c0.y, T.y, m) - T.y + (1 - drop) * 18;
        p.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
        p.style.opacity = drop.toFixed(3);
        imgs[k].style.transform = `scale(${(1 / sx).toFixed(4)},${(1 / sy).toFixed(4)})`;
      });
      txs.forEach((t, i) => {
        const d = ez((e - 0.62 - i * 0.08) / 0.3);
        t.style.opacity = String(d);
        t.style.transform = `translateY(${(1 - d) * 16}px)`;
      });
      const next = document.querySelector<HTMLElement>(".ucta");
      stepBack(st, dim, s, b.height, H, next?.offsetHeight || H, reduce);
    });
    return () => {
      off();
      removeEventListener("resize", reset);
      shade?.remove();
    };
  }, []);

  return (
    <section className="uxa" ref={ref} data-name="About" data-alt="300" data-place="Meadow" aria-labelledby="uxa-h">
      <div className="uxa-st">
        <div className="al">
          <div />
          <div className="tx tx1">
            <div className="t1">
              <Dec>What is UXathon?</Dec>
              <h2 id="uxa-h">Team up and take one design challenge from first idea to final pitch.</h2>
            </div>
            <div className="partner">
              <Dec>In partnership with</Dec>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/logos/thinkingbox.png" alt="Thinkingbox" width={319} height={64} />
            </div>
          </div>
          <div className="tx tx2">
            <Dec>What to expect</Dec>
            <dl className="expect">
              {EXPECT.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div />
        </div>
        {/* sharp, high-resolution photos that drift slowly; the second one's sky moves too */}
        <div className="uph">
          <div className="uimg">
            <div className="ulayer">
              <Photo name="about-1" alt="Snowy peaks above a rocky glacial valley in the sun" position="center 55%" sizes="(max-width: 760px) 100vw, 55vw" />
            </div>
          </div>
        </div>
        <div className="uph">
          <div className="uimg">
            <div className="ulayer">
              <Photo name="about-2" alt="A snowy mountain face above a glacial lake" position="center 18%" sizes="(max-width: 760px) 100vw, 55vw" />
              {/* wisps of cloud drifting across the sky only (masked off above the ridge) */}
              <div className="usky" aria-hidden="true">
                <i />
                <i />
              </div>
            </div>
          </div>
        </div>
        <div className="udim" />
      </div>
      <div className="uanchor" id="about" style={{ top: "50vh" }} />
    </section>
  );
}

/** The Apply card: slides up over About, then the footer. */
export function Climb() {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useScale(ref);
  useClimbReadouts(stage);

  // On phones the card is only as tall as its content; it overlaps About by exactly its own height.
  useEffect(() => {
    const sec = ref.current!;
    const st = sec.querySelector<HTMLElement>(".ucta-st")!;
    const ro = new ResizeObserver(() => sec.style.setProperty("--h", `${st.offsetHeight}px`));
    ro.observe(st);
    return () => ro.disconnect();
  }, []);

  return (
    <section className="ucta" ref={ref} data-name="Apply" data-alt="3000" data-place="Summit" aria-labelledby="ucta-h">
      <div className="ucta-st" ref={stage}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/img/uxa/summit-1920.webp"
          srcSet="/img/uxa/summit-1280.webp 1280w, /img/uxa/summit-1920.webp 1920w, /img/uxa/summit-2250.webp 2250w"
          sizes="100vw"
          alt="Footprints in the snow leading up a ridge to the summit at dawn"
          loading="lazy"
        />
        {/* a thin strip of trail readouts; their values roll in (aria-hidden: decoration) */}
        <div className="ctop mono" aria-hidden="true">
          <span className="cplace" data-roll="Mountains">
            Mountains
          </span>
          <span className="cstats">
            <span>
              <i>Elev</i>
              <span data-roll="2,610 m">2,610 m</span>
            </span>
            <span>
              <i>Conditions</i>
              <span data-roll="Clear">Clear</span>
            </span>
            <span>
              <i>Trail 001</i>
              <span data-roll="Complete">Complete</span>
            </span>
          </span>
        </div>
        <div className="cbody">
          <h2 id="ucta-h">Your climb starts January 9.</h2>
          <p className="cdead">Applications close December 26, 2026 at 11:59 PM PT.</p>
          <div className="crow">
            <ApplyButton />
            <span className="ccount mono" aria-hidden="true">
              <i className="sq" />
              <span data-countdown="" />
            </span>
          </div>
        </div>
      </div>
      <div className="uanchor" id="apply" style={{ top: 0 }} />
    </section>
  );
}
