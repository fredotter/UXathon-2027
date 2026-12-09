import type { CSSProperties, ReactNode } from "react";
import { Logo } from "../Logo";

type Props = {
  /** a-o | a-r | a-v | a-p: selects the art's CSS motion */
  variant: string;
  paper: string;
  ink: string;
  art: ReactNode;
  children: ReactNode;
};

/** Printed-paper award card: one paper colour, one ink, one engraved image that moves slowly, the name set big at the foot. */
export function AwardCard({ variant, paper, ink, art, children }: Props) {
  return (
    <div className={`acard ${variant}`} style={{ "--paper-c": paper, "--ink": ink } as CSSProperties}>
      {art}
      <Logo className="amark" />
      <h3>{children}</h3>
    </div>
  );
}
