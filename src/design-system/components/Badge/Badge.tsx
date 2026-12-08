import type { ReactNode } from "react";
import { cx } from "../../utils";
import "./Badge.css";

type Props = {
  children: ReactNode;
  /** "live" adds a pulsing dot, for status such as availability. */
  tone?: "neutral" | "live";
  className?: string;
};

/** Small pill for status. Not interactive. */
export function Badge({ children, tone = "neutral", className }: Props) {
  return (
    <span className={cx("ds-badge", `ds-badge--${tone}`, className)}>
      {tone === "live" && <span className="ds-badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
