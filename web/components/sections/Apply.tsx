import { ApplyButton } from "../ApplyButton";
import { Logo } from "../Logo";
import { PhotoCard } from "../PhotoCard";
import { DEADLINE } from "@/lib/content";

/** Slides up over the pinned summit (negative margin in CSS; the summit's reaction is in useAwardsScene). */
export function Apply() {
  return (
    <PhotoCard
      className="fin"
      id="apply"
      aria-labelledby="ch"
      data-name="Apply"
      photo={{
        photo: "trail",
        alt: "Footprints in the snow leading to the summit at dawn",
        position: "center 70%",
        parallax: 0.06,
        ripple: true,
      }}
    >
      <div className="g">
        <div className="all">
          <Logo />
          <h2 id="ch">Up for the challenge?</h2>
          <p>{DEADLINE} Date and venue announced soon.</p>
          <ApplyButton />
        </div>
      </div>
    </PhotoCard>
  );
}
