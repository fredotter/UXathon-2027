import { ApplyButton } from "../ApplyButton";
import { Logo } from "../Logo";
import { PhotoCard } from "../PhotoCard";
import { DEADLINE } from "@/lib/content";

/** Slides up over the pinned climb (negative margin in CSS; the climb's reaction is in AboutClimb). */
export function Apply() {
  return (
    <PhotoCard
      className="fin"
      id="apply"
      aria-labelledby="ch"
      data-name="Apply"
      data-alt="3000"
      data-place="Summit"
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
