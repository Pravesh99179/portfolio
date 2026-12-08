import type { ReactNode } from "react";
import { cx } from "../../utils";
import "./Tag.css";

/** Small outlined label for skills, tools, and categories. Lifts slightly on hover. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx("ds-tag", className)}>{children}</span>;
}

/** A wrapping row of tags, rendered as a list. */
export function TagList({ items, className, "aria-label": label }: { items: string[]; className?: string; "aria-label"?: string }) {
  return (
    <ul className={cx("ds-tag-list", className)} aria-label={label}>
      {items.map((t) => (
        <li key={t}><Tag>{t}</Tag></li>
      ))}
    </ul>
  );
}
