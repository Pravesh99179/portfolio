import type { ReactNode } from "react";
import { cx, pad } from "../../utils";
import "./SectionHeader.css";

type Props = {
  /** Used as the h2 id so the section can be labelled with aria-labelledby. */
  id: string;
  title: string;
  /** Optional item count, shown as a small superscript like "(03)". */
  count?: number;
  /** Optional right-aligned action, usually an ArrowLink. */
  action?: ReactNode;
  className?: string;
};

/** Section title on a hairline rule, with an optional count and action. */
export function SectionHeader({ id, title, count, action, className }: Props) {
  return (
    <div className={cx("ds-section-header", className)}>
      <h2 id={id}>
        {title}
        {count != null && <sup className="ds-section-count">({pad(count)})</sup>}
      </h2>
      {action}
    </div>
  );
}
