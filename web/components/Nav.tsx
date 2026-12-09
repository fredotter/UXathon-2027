"use client";
import { memo, useEffect, useLayoutEffect, useRef, useState, type Ref } from "react";
import { ApplyButton } from "./ApplyButton";
import { Logo } from "./Logo";
import { SECTIONS } from "@/lib/content";
import { onFrame } from "@/lib/frame";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { cl, NAVIGATION_SPRING, spring } from "@/lib/spring";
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
  const applyMotion = useRef({ position: 0, velocity: 0 });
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

  useLayoutEffect(() => {
    const slot = applyRef.current!;
    const buttonWidth = (slot.firstElementChild as HTMLElement).offsetWidth;
    const motion = applyMotion.current;
    const target = Number(showApply);
    const draw = (position: number, velocity: number) => {
      motion.position = position;
      motion.velocity = velocity;
      slot.style.width = `${Math.max(0, position) * buttonWidth}px`;
      slot.style.setProperty("--apply-x", `${(position - 1) * 10}px`);
      slot.style.setProperty("--apply-opacity", String(cl(position * 1.4)));
    };
    const settle = () => {
      slot.style.removeProperty("width");
      slot.style.removeProperty("--apply-x");
      slot.style.removeProperty("--apply-opacity");
    };
    if (prefersReducedMotion() || motion.position === target) {
      draw(target, 0);
      settle();
      return;
    }
    draw(motion.position, motion.velocity);
    return spring(motion.position, target, draw, {
      ...NAVIGATION_SPRING,
      velocity: motion.velocity,
      done: settle,
    });
  }, [showApply]);

  // Entrance and breadcrumb motion share the same spring as the Apply slot.
  useEffect(() => {
    const nav = navRef.current!,
      crumb = crumbRef.current!,
      label = labelRef.current!;
    const reduce = prefersReducedMotion();
    const s = scheduler();
    let ready = false,
      cur: string = FIRST,
      stopW: (() => void) | null = null;

    // Resize the crumb itself, so it can move alongside the independent Apply slot.
    const resizeTo = (fn: () => void) => {
      const w0 = crumb.getBoundingClientRect().width;
      stopW?.();
      fn();
      crumb.style.width = "";
      const w1 = crumb.getBoundingClientRect().width;
      if (reduce || !ready || Math.abs(w1 - w0) < 1) return;
      crumb.style.width = w0 + "px";
      stopW = s.spring(w0, w1, (x) => (crumb.style.width = x + "px"), {
        ...NAVIGATION_SPRING,
        done: () => (crumb.style.width = ""),
      });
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
          s.after(i * 22, () => s.spring(110, 0, (v) => c.style.setProperty("--ry", v.toFixed(1) + "%"), NAVIGATION_SPRING));
        });
      });
    };

    // nav comes in after the hero has started: the pill forms around the items
    const navIn = () => {
      const draw = (p: number) => {
        nav.style.setProperty("--nav-opacity", String(cl(p * 1.5)));
        nav.style.setProperty("--nav-y", `${(p - 1) * 14}px`);
      };
      if (!reduce) draw(0);
      nav.classList.remove("pre");
      if (reduce) {
        ready = true;
        return;
      }
      s.spring(0, 1, draw, {
        ...NAVIGATION_SPRING,
        done: () => {
          nav.style.removeProperty("--nav-y");
          nav.style.removeProperty("--nav-opacity");
          ready = true;
        },
      });
    };
    const offHero = reduce
      ? (navIn(), () => {})
      : onHeroEntrance((t0) => s.after(Math.max(0, 620 - (performance.now() - t0)), navIn));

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
  useLayoutEffect(() => {
    const menu = menuRef.current!;
    if (!open || prefersReducedMotion()) {
      menu.style.removeProperty("transform");
      menu.style.removeProperty("opacity");
      return;
    }
    const draw = (p: number) => {
      menu.style.opacity = String(cl(p * 1.4));
      menu.style.transform = `translateX(-50%) translateY(${(p - 1) * 10}px) scale(${0.94 + 0.06 * p})`;
    };
    draw(0);
    return spring(0, 1, draw, NAVIGATION_SPRING);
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
      <span className="nav-apply" ref={applyRef} inert={!showApply}>
        <span className="nav-apply-inner"><ApplyButton /></span>
      </span>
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
