// One requestAnimationFrame loop for every scroll-driven effect, with the prototype's
// smoothed scroll position (`sy` eases toward scrollY). Hooks subscribe with onFrame()
// and write styles straight to the DOM, so React never re-renders per frame.
import { lerp } from "./spring";
import { prefersReducedMotion } from "./reduced-motion";

export type Frame = {
  now: number;
  /** seconds since last frame, capped at 33ms */
  dt: number;
  /** real scrollY */
  y: number;
  /** smoothed scrollY */
  sy: number;
  H: number;
  W: number;
  reduce: boolean;
};

type Sub = (f: Frame) => void;
const subs = new Set<Sub>();
let running = false;
let sy = 0;
let lastT = 0;
let reduce = false;

function tick(now: number) {
  const H = innerHeight,
    W = innerWidth,
    y = scrollY,
    dt = Math.min(0.033, (now - lastT) / 1000);
  lastT = now;
  sy = reduce ? y : lerp(sy, y, 0.14);
  if (Math.abs(sy - y) < 0.3) sy = y;
  const frame: Frame = { now, dt, y, sy, H, W, reduce };
  subs.forEach((fn) => fn(frame));
  requestAnimationFrame(tick);
}

export function onFrame(fn: Sub) {
  subs.add(fn);
  if (!running) {
    running = true;
    reduce = prefersReducedMotion();
    sy = scrollY;
    lastT = performance.now();
    requestAnimationFrame(tick);
  }
  return () => {
    subs.delete(fn);
  };
}

/** After a jump (page-change transition), stop the smoothed position from gliding. */
export function snapScroll() {
  sy = scrollY;
}
