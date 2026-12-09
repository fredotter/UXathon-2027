import { APPLY_URL } from "@/lib/content";

/**
 * The one Apply button. Every instance is identical (dark glass, Geist 500 16px, 12px radius,
 * "Apply now →"); only the nav tightens its height through CSS, as in the prototype.
 */
export function ApplyButton() {
  return (
    <a className="btn" href={APPLY_URL}>
      Apply now <i aria-hidden="true">→</i>
    </a>
  );
}
