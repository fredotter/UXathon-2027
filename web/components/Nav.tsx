"use client";
import { memo, useEffect, useLayoutEffect, useRef, useState, type Ref } from "react";
import { ApplyButton } from "./ApplyButton";
import { Logo } from "./Logo";
import { SECTIONS } from "@/lib/content";
import { onFrame } from "@/lib/frame";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { cl } from "@/lib/spring";
import { scheduler } from "@/lib/scheduler";
import { onHeroEntrance } from "@/lib/entrance";

const FIRST = SECTIONS[0].name;

/** Rendered once and never re-rendered: the letters are swapped imperatively as they roll. */
const CrumbLabel = memo(function CrumbLabel({ ref }: { ref: Ref<HTMLSpanElement> }) {
  return (
    <span id="crumbt" ref={ref}>
      {[...FIRST].map((c, i) => (
        <span key={i}>{c}</span>
      ))}
    </span>
  );
});

const fillLetters = (el: HTMLElement, text: string) =>
  el.replaceChildren(
    ...[...text].map((c) => {
      const s = document.createElement("span");
      s.textContent = c;
      return s;
    }),
  );

export function Nav() {
  const navRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const crumbRef = useRef<HTMLButtonElement>(null);
  const applyRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string>(FIRST);
  const [showApply, setShowApply] = useState(false);

  useLayoutEffect(() => {
    const hero = document.getElementById("top");
    if (!hero) return;
    let pastHero = false;
    const update = () => {
      const next = hero.getBoundingClientRect().bottom <= 0;
      if (next === pastHero) return;
      pastHero = next;
      if (!next && applyRef.current?.contains(document.activeElement)) {
        crumbRef.current?.focus({ preventScroll: true });
      }
      setShowApply(next);
    };
    update();
    return onFrame(update);
  }, []);

  // entrance, breadcrumb roll and pill width
  useEffect(() => {
    const nav = navRef.current!,
      label = labelRef.current!;
    const reduce = prefersReducedMotion();
    const s = scheduler();
    let ready = false,
      cur: string = FIRST,
      stopW: (() => void) | null = null;

    // the pill springs to its new width
    const resizeTo = (fn: () => void) => {
      const w0 = nav.getBoundingClientRect().width;
      fn();
      nav.style.width = "";
      const w1 = nav.getBoundingClientRect().width;
      if (reduce || !ready || Math.abs(w1 - w0) < 1) return;
      stopW?.();
      nav.style.width = w0 + "px";
      stopW = s.spring(w0, w1, (x) => (nav.style.width = x + "px"), { k: 320, c: 26, done: () => (nav.style.width = "") });
    };

    // letters roll out upward, the new name rolls in from below
    let rollGen = 0;
    const setCrumb = (name: string) => {
      if (name === cur) return;
      cur = name;
      setCurrent(name);
      const gen = ++rollGen;
      if (reduce || !ready) {
        fillLetters(label, name);
        resizeTo(() => {});
        return;
      }
      const old = [...label.children] as HTMLElement[];
      old.forEach((c, i) =>
        s.after(i * 12, () => s.spring(0, -110, (v) => c.style.setProperty("--ry", v.toFixed(1) + "%"), { k: 500, c: 34 })),
      );
      s.after(Math.min(160, old.length * 12 + 70), () => {
        if (gen !== rollGen) return;
        resizeTo(() => fillLetters(label, name));
        ([...label.children] as HTMLElement[]).forEach((c, i) => {
          c.style.setProperty("--ry", "110%");
          s.after(i * 22, () => s.spring(110, 0, (v) => c.style.setProperty("--ry", v.toFixed(1) + "%"), { k: 300, c: 20 }));
        });
      });
    };

    // nav comes in after the hero has started: the pill forms around the items
    const navIn = () => {
      nav.classList.remove("pre");
      if (reduce) {
        ready = true;
        return;
      }
      nav.style.setProperty("--po", "0");
      s.spring(
        0,
        1,
        (p) => {
          nav.style.setProperty("--po", cl(p * 1.5).toFixed(3));
          nav.style.setProperty("--px", (0.55 + 0.45 * p).toFixed(4));
          nav.style.setProperty("--py", (0.7 + 0.3 * p).toFixed(4));
        },
        {
          k: 180,
          c: 15,
          done: () => {
            ["--po", "--px", "--py"].forEach((v) => nav.style.removeProperty(v));
            ready = true;
          },
        },
      );
    };
    // prototype: navIn 500ms after the hero starts, then the pill forms 220ms later
    const offHero = reduce
      ? (navIn(), () => {})
      : onHeroEntrance((t0) => s.after(Math.max(0, 500 + 220 - (performance.now() - t0)), navIn));

    const named = [...document.querySelectorAll<HTMLElement>("main section[data-name]")];
    const unsub = onFrame(({ H }) => {
      if (!ready) return;
      let nm: string = FIRST;
      for (const sec of named) if (sec.getBoundingClientRect().top < H * 0.4) nm = sec.dataset.name!;
      setCrumb(nm);
    });

    return () => {
      offHero();
      unsub();
      s.dispose();
    };
  }, []);

  // dropdown: springs open from the crumb
  const stopMenu = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    const menu = menuRef.current!;
    stopMenu.current?.();
    if (!open) {
      menu.style.transform = "translateX(-50%)";
      return;
    }
    if (prefersReducedMotion()) return;
    const s = scheduler();
    s.spring(
      0,
      1,
      (p) => {
        menu.style.opacity = String(cl(p * 1.4));
        menu.style.transform = `translateX(-50%) translateY(${(1 - p) * -10}px) scale(${0.92 + 0.08 * p})`;
      },
      { k: 420, c: 26 },
    );
    stopMenu.current = () => s.dispose();
  }, [open]);

  // close on Escape or a press outside
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        crumbRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false);
    };
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onDown);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <nav className="top pre" id="nav" aria-label="Main" ref={navRef}>
      <a className="brand" href="#top" aria-label="UX Hub, back to top">
        <Logo />
      </a>
      <svg className="sep" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M6 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <button
        className="crumb"
        id="crumb"
        ref={crumbRef}
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="sr">Current section: </span>
        <CrumbLabel ref={labelRef} />
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {showApply && <span className="nav-apply" ref={applyRef}><ApplyButton /></span>}
      <div className="menu" id="menu" ref={menuRef} hidden={!open}>
        {SECTIONS.map((sec) => (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            aria-current={sec.name === current ? "true" : undefined}
            onClick={() => setOpen(false)}
          >
            {sec.name}
            <small>{sec.alt}</small>
          </a>
        ))}
      </div>
    </nav>
  );
}
