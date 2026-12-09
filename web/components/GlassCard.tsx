"use client";
import { useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { useReveal } from "@/hooks/useReveal";

type Props = {
  as?: "div" | "li" | "figcaption";
  className?: string;
  /** reveal on scroll with this stagger, in seconds (prototype's --d) */
  reveal?: number;
  children: ReactNode;
};

/** The one glass style: dark translucent, blurred, 1px light border, 12px radius. */
export function GlassCard({ as = "div", className, reveal, children }: Props) {
  const Tag = as as ElementType;
  const ref = useRef<HTMLElement>(null);
  const revealing = reveal !== undefined;
  useReveal(ref, revealing);
  const cls = ["glass", revealing && "rv", className].filter(Boolean).join(" ");
  const style = revealing && reveal ? ({ "--d": `${reveal}s` } as CSSProperties) : undefined;
  return (
    <Tag ref={ref} className={cls} style={style}>
      {children}
    </Tag>
  );
}
