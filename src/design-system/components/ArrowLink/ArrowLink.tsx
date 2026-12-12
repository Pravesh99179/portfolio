import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cx } from "../../utils";
import "./ArrowLink.css";

type Props = {
  children: ReactNode;
  /** Internal route. */
  to?: string;
  /** External URL. Opens in a new tab and uses a diagonal arrow. */
  href?: string;
  /** "muted" starts in secondary text color. */
  tone?: "default" | "muted";
  /** Put the arrow before the text and point it back, for "← All work". */
  back?: boolean;
  /** "lg" is a full-width row in large type with the arrow pushed to the far end, for menus. */
  size?: "md" | "lg";
  /** Marks the link as the current page (aria-current="page"). */
  current?: boolean;
  onClick?: () => void;
  className?: string;
};

/** Inline text link with an arrow that nudges in its direction on hover. */
export function ArrowLink({ children, to, href, tone = "default", back, size = "md", current, onClick, className }: Props) {
  const external = href != null;
  const arrow = back ? "←" : external ? "↗" : "→";
  const classes = cx("ds-arrow-link", tone === "muted" && "ds-arrow-link--muted", back && "ds-arrow-link--back", external && "ds-arrow-link--ext", size === "lg" && "ds-arrow-link--lg", className);
  const inner = (
    <>
      {back && <span className="ds-arrow-link-icon" aria-hidden="true">{arrow}</span>}
      <span className="ds-arrow-link-text">{children}</span>
      {!back && <span className="ds-arrow-link-icon" aria-hidden="true">{arrow}</span>}
    </>
  );

  if (external) {
    return <a href={href} target="_blank" rel="noreferrer" className={classes} onClick={onClick}>{inner}</a>;
  }
  return <Link to={to ?? "/"} className={classes} aria-current={current ? "page" : undefined} onClick={onClick}>{inner}</Link>;
}
