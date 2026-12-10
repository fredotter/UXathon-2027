"use client";
import { useEffect, useRef } from "react";
import { box, onFrame } from "@/lib/frame";

const ROWS: [string, string][] = [
  ["Format", "24-hour design competition"],
  ["When", "January 9–10, 2027"],
  ["Who", "80 participants · teams of 4"],
  ["Apply by", "December 26, 2026 · 11:59 PM PT"],
];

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

/** The next card slides over this pinned one: it steps back and darkens underneath, as the summit did. */
function stepBack(st: HTMLElement, dim: HTMLElement, s: number, total: number, H: number, reduce: boolean) {
  const cp = reduce ? 0 : cl((s - (total - 2 * H)) / H);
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

  useEffect(() => {
    const sec = ref.current!;
    const st = sec.querySelector<HTMLElement>(".uxa-st")!;
    const al = sec.querySelector<HTMLElement>(".al")!;
    const txs = [...sec.querySelectorAll<HTMLElement>(".al .tx")];
    const photos = [...sec.querySelectorAll<HTMLElement>(".uph")];
    const dim = sec.querySelector<HTMLElement>(".udim")!;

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
      if (s < -H || s > b.height) return;
      const W = st.offsetWidth;
      const SH = st.offsetHeight;
      if (!targets) targets = measure();

      const e = reduce ? 1 : cl((s + H * 0.5) / H);
      photos.forEach((p, k) => {
        const c0 = k ? { x: W * 0.75, y: SH * 0.5, w: W * 0.25, h: SH * 0.5 } : { x: 0, y: 0, w: W * 0.25, h: SH * 0.5 };
        const T = targets![k];
        const m = ez((e - 0.18) / 0.6);
        const drop = ez((e - 0.04 - k * 0.06) / 0.16);
        Object.assign(p.style, {
          left: `${lerp(c0.x, T.x, m)}px`,
          top: `${lerp(c0.y, T.y, m)}px`,
          width: `${lerp(c0.w, T.w, m)}px`,
          height: `${lerp(c0.h, T.h, m)}px`,
          opacity: String(drop),
          transform: `translateY(${(1 - drop) * -24}px)`,
        });
      });
      txs.forEach((t, i) => {
        const d = ez((e - 0.62 - i * 0.08) / 0.3);
        t.style.opacity = String(d);
        t.style.transform = `translateY(${(1 - d) * 16}px)`;
      });
      stepBack(st, dim, s, b.height, H, reduce);
    });
    return () => {
      off();
      removeEventListener("resize", reset);
    };
  }, []);

  return (
    <section className="uxa" ref={ref} data-name="About" data-alt="300" data-place="Meadow" aria-labelledby="uxa-h">
      <div className="uxa-st">
        <div className="al">
          <div />
          <div className="tx tx1">
            <span className="mono" style={{ color: "var(--mute)" }}>
              Meadow · 610 m
            </span>
            <h2 id="uxa-h">24 hours to take on a real design challenge and build something you’re proud to show.</h2>
          </div>
          <div className="tx tx2">
            <p>Team up, take on a real brief with mentors beside you, and pitch your work to industry judges.</p>
            <div>
              {ROWS.map(([k, v]) => (
                <div className="row" key={k}>
                  <span className="mono" style={{ color: "var(--mute)" }}>
                    {k}
                  </span>
                  <b>{v}</b>
                </div>
              ))}
            </div>
          </div>
          <div />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="uph"><img src="/img/uxa/streak-sky.jpg" alt="A motion-blurred sky over a meadow" /></div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="uph"><img src="/img/uxa/streak-meadow.jpg" alt="Motion-blurred meadow grass" /></div>
        <div className="udim" />
      </div>
      <div className="uanchor" id="about" style={{ top: "50vh" }} />
    </section>
  );
}

/** "Your climb", a pinned card that slides over About. The Apply card then slides over it. */
export function Climb() {
  const ref = useRef<HTMLElement>(null);
  useScale(ref);

  useEffect(() => {
    const sec = ref.current!;
    const st = sec.querySelector<HTMLElement>(".ucta-st")!;
    const dim = sec.querySelector<HTMLElement>(".udim")!;
    return onFrame(({ y, H, moved, reduce }) => {
      if (!moved) return;
      const b = box(sec);
      const s = y - b.top;
      if (s < -H || s > b.height) return;
      stepBack(st, dim, s, b.height, H, reduce);
    });
  }, []);

  return (
    <section className="ucta" ref={ref} data-name="Your climb" data-alt="2610" data-place="Mountains" aria-labelledby="ucta-h">
      <div className="ucta-st">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/uxa/lone-hiker.jpg" alt="A lone hiker crossing a snowfield under a pale sky" />
        <span className="stage-lab mono">Mountains · 2,610 m +</span>
        <h2 id="ucta-h">
          <span className="l">Your climb</span>
          <span className="l l2">starts</span>
          <span className="l l3">January 9.</span>
        </h2>
        <div className="mono cmeta" aria-hidden="true">
          <span>Elev:</span>
          <span>2,610 m</span>
          <span>Conditions:</span>
          <span>Clear</span>
          <span>Trail 001:</span>
          <span>Complete</span>
        </div>
        <div className="act">
          <span className="mono" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <i className="sq" />
            Applications close
          </span>
          <b>December 26, 2026 · 11:59 PM PT</b>
          <a className="ubtn" href="#apply" style={{ alignSelf: "flex-start" }}>
            Apply now <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="udim" />
      </div>
      <div className="uanchor" id="climb" style={{ top: 0 }} />
    </section>
  );
}
