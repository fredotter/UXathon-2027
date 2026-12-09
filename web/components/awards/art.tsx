import { contourArt } from "./contour-art";
import { ropesArt } from "./ropes-art";

const svgProps = { viewBox: "0 0 500 480", preserveAspectRatio: "xMidYMid slice", "aria-hidden": true } as const;

/** Best overall: engraved mesh mountain, drawn live by useAwardArt. */
export const MeshMountainArt = ({ ink }: { ink: string }) => (
  <svg className="art fade" {...svgProps}>
    <g className="mesh" stroke={ink} strokeLinejoin="round" />
  </svg>
);

/** Best research: contour lines breathe (CSS); a dot walks one contour (SMIL). */
export const ContourArt = () => <svg className="art fade" {...svgProps} dangerouslySetInnerHTML={{ __html: contourArt }} />;

/** Best visual design: sun of horizontal lines that rise and thin out, drawn live by useAwardArt. */
export const RisingSunArt = ({ ink }: { ink: string }) => (
  <svg className="art" {...svgProps}>
    <g className="sun" stroke={ink} fill="none" />
  </svg>
);

/** People's choice: three engraved ropes that sway (CSS). */
export const RopesArt = () => <svg className="art fade" {...svgProps} dangerouslySetInnerHTML={{ __html: ropesArt }} />;
