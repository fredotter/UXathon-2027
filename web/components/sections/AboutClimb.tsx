"use client";
import { useEffect, useRef } from "react";
import { box, onFrame } from "@/lib/frame";

const lines = (
  <>
    <i style={{ top: 0, bottom: 0, left: "25%", width: 1 }} />
    <i style={{ top: 0, bottom: 0, left: "50%", width: 1 }} />
    <i style={{ top: 0, bottom: 0, left: "75%", width: 1 }} />
    <i style={{ left: 0, right: 0, top: "50%", height: 1 }} />
  </>
);

const ROWS: [string, string][] = [
  ["Format", "24-hour design competition"],
  ["When", "January 9–10, 2027"],
  ["Who", "80 participants · teams of 4"],
  ["Apply by", "December 26, 2026 · 11:59 PM PT"],
];

/** Cells close in a checkerboard order. */
const ORDER = [0, 5, 2, 7, 4, 1, 6, 3];

const cl = (v: number) => Math.min(1, Math.max(0, v));
const ez = (t: number) => 1 - Math.pow(1 - cl(t), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Rect = { x: number; y: number; w: number; h: number };

/**
 * About + "Your climb", one pinned scene. The About grid forms as it arrives (lines draw, two
 * photos grow out of their cells, the words settle in). Then the grid closes again: lines draw
 * back in and eight cells drop into place, each carrying a slice of the snowfield, until the
 * climb is whole. The Apply card then slides over it, and the climb steps back and darkens.
 */
export function AboutClimb() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = ref.current!;
    const q = <T extends Element>(s: string) => [...sec.querySelectorAll<T>(s)];
    const st = sec.querySelector<HTMLElement>(".uxa-st")!;
    const al = sec.querySelector<HTMLElement>(".al")!;
    const txs = q<HTMLElement>(".al .tx");
    const photos = q<HTMLElement>(".uph");
    const aLines = q<HTMLElement>(".agl i");
    const cells = q<HTMLElement>(".cc");
    const cLines = q<HTMLElement>(".cgl i");
    const wrap = sec.querySelector<HTMLElement>(".ctaw")!;
    const climb = sec.querySelector<HTMLElement>(".ctac")!;
    const heads = q<HTMLElement>(".ctac h2 .l");
    const metas = q<HTMLElement>(".ctac .ctm, .ctac .stage-lab");
    const dim = sec.querySelector<HTMLElement>(".udim")!;

    let targets: Rect[] | null = null;
    const setK = () => {
      sec.style.setProperty("--k", Math.max(1, Math.min(innerWidth / 1440, innerHeight / 860, 1.8)).toFixed(3));
      targets = null;
    };
    const measure = (): Rect[] => {
      const sr = st.getBoundingClientRect();
      return [al.children[0], al.children[3]].map((el) => {
        const b = el.getBoundingClientRect();
        return { x: b.left - sr.left, y: b.top - sr.top, w: b.width, h: b.height };
      });
    };
    setK();
    addEventListener("resize", setK);
    document.fonts?.ready.then(() => (targets = null));

    const off = onFrame(({ y, H, moved, reduce }) => {
      if (!moved) return;
      const b = box(sec);
      const s = y - b.top;
      const total = b.height;
      if (s < -H || s > total) return;
      const W = st.clientWidth;
      const SH = st.clientHeight;
      if (!targets) targets = measure();

      // 1. the About grid forms
      const e = reduce ? 1 : cl((s + H * 0.5) / H);
      aLines.forEach((l, i) => {
        const d = ez((e - i * 0.04) / 0.3);
        l.style.transform = i < 3 ? `scaleY(${d})` : `scaleX(${d})`;
        l.style.opacity = String(1 - cl((e - 0.82) / 0.16));
      });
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

      // 2. the grid closes again into the climb
      const c = reduce ? (s > H * 1.6 ? 1 : 0) : cl((s - H * 0.9) / (H * 2.7));
      wrap.classList.toggle("live", c > 0.9);
      climb.style.visibility = c > 0.7 ? "visible" : "hidden";
      cLines.forEach((l, i) => {
        const d = ez((c - i * 0.03) / 0.16);
        l.style.transform = i < 3 ? `scaleY(${d})` : `scaleX(${d})`;
        l.style.opacity = String(1 - cl((c - 0.74) / 0.08));
      });
      cells.forEach((cell, k) => {
        const o = ORDER.indexOf(k);
        const d = cl((c - 0.14 - o * 0.07) / 0.1);
        const col = k % 4;
        const row = Math.floor(k / 4);
        Object.assign(cell.style, {
          left: `${(col * W) / 4}px`,
          top: `${(row * SH) / 2}px`,
          width: `${W / 4 + 1}px`,
          height: `${SH / 2 + 1}px`,
          opacity: String(d),
          transform: `translateY(${(1 - ez(d)) * -28}px)`,
        });
        Object.assign((cell.firstElementChild as HTMLElement).style, {
          left: `${(-col * W) / 4}px`,
          top: `${(-row * SH) / 2}px`,
          width: `${W}px`,
          height: `${SH}px`,
        });
      });
      heads.forEach((l, i) => {
        const d = ez((c - 0.78 - i * 0.04) / 0.12);
        l.style.opacity = String(d);
        l.style.transform = `translateY(${(1 - d) * 40}px)`;
      });
      metas.forEach((m, i) => (m.style.opacity = String(ez((c - 0.86 - i * 0.02) / 0.1))));

      // 3. the Apply card slides over; the climb steps back and darkens underneath it
      const cp = reduce ? 0 : cl((s - (total - 2 * H)) / H);
      st.style.transform = cp > 0 ? `scale(${(1 - 0.08 * cp).toFixed(4)})` : "";
      dim.style.opacity = (cp * 0.6).toFixed(3);
    });
    return () => {
      off();
      removeEventListener("resize", setK);
    };
  }, []);

  return (
    <section className="uxa" id="uxa" ref={ref} data-name="About" data-alt="300" data-place="Meadow" aria-labelledby="uxa-h">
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
        <div className="agl" aria-hidden="true">{lines}</div>
        <div className="ctaw">
          <div aria-hidden="true">
            {ORDER.map((_, k) => (
              <div className="cc" key={k}>
                <div className="ccs" />
              </div>
            ))}
          </div>
          <div className="cgl" aria-hidden="true">{lines}</div>
          <div className="ctac" role="img" aria-label="A lone hiker crossing a snowfield under a pale sky">
            <span className="stage-lab mono">Mountains · 2,610 m +</span>
            <h2>
              <span className="l">Your climb</span>
              <span className="l l2">starts</span>
              <span className="l l3">January 9.</span>
            </h2>
            <div className="mono ctm cmeta">
              <span>Elev:</span>
              <span>2,610 m</span>
              <span>Conditions:</span>
              <span>Clear</span>
              <span>Trail 001:</span>
              <span>Complete</span>
            </div>
            <div className="act ctm">
              <span className="mono" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <i className="sq" />
                Applications close
              </span>
              <b>December 26, 2026 · 11:59 PM PT</b>
              <a className="ubtn" href="#apply" style={{ alignSelf: "flex-start" }}>
                Apply now <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
        <div className="udim" />
      </div>
      <div className="uanchor" id="about" style={{ top: "50vh" }} />
      <div className="uanchor" id="climb" data-name="Your climb" style={{ top: "380vh" }} />
    </section>
  );
}
