import type { CSSProperties } from "react";
import { cx } from "../../utils";
import "./RollText.css";

type Props = {
  children: string;
  className?: string;
  /** Delay between letters, in ms. */
  stagger?: number;
};

/**
 * Letter-roll hover: each letter slides up and an identical copy rolls in from below.
 * It plays when the closest link, button, or `.ds-roll-trigger` ancestor is hovered or focused,
 * so it can sit inside any interactive element. Screen readers get the plain text once.
 */
export function RollText({ children, className, stagger = 14 }: Props) {
  return (
    <span className={cx("ds-roll", className)}>
      <span className="visually-hidden">{children}</span>
      <span className="ds-roll-chars" aria-hidden="true">
        {Array.from(children).map((ch, i) => (
          <span key={i} className="ds-roll-char" style={{ "--i": i, "--roll-stagger": `${stagger}ms` } as CSSProperties}>
            {ch === " " ? " " : ch}
          </span>
        ))}
      </span>
    </span>
  );
}
