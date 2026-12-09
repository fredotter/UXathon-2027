import { APPLY_URL } from "@/lib/content";

/**
 * The one Apply button. Every instance is identical (light frosted glass, dark Geist 500 16px,
 * 12px radius, "Apply now →"), except in the nav, where CSS makes it a white chip sized like
 * the other nav items so it belongs to the bar.
 */
export function ApplyButton() {
  return (
    <a className="btn" href={APPLY_URL}>
      Apply now <i aria-hidden="true">→</i>
    </a>
  );
}
