"use client";
import { useEffect, type RefObject } from "react";
import { registerRipple } from "@/lib/ripple";

/**
 * Taps on `host` ripple the photo in `layer` like still water (see lib/ripple.ts).
 * `host` defaults to the layer's parent card.
 */
export function useRipple(layer: RefObject<HTMLElement | null>, enabled = true, host?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = layer.current;
    const h = host?.current ?? el?.parentElement;
    if (!enabled || !el || !h) return;
    return registerRipple(el, h);
  }, [layer, host, enabled]);
}
