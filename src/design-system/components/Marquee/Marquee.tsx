import type { CSSProperties, ReactNode } from "react";
import { cx } from "../../utils";
import "./Marquee.css";

type Props = {
  items: ReactNode[];
  /** Seconds for one full loop. Larger is slower. */
  duration?: number;
  reverse?: boolean;
  /** Rendered between items. Defaults to the brand diamond. */
  separator?: ReactNode;
  className?: string;
  "aria-label"?: string;
};

/**
 * Infinite ticker. The track is rendered twice and slid by half its width, so the loop is
 * seamless. Hover pauses it. With reduced motion it becomes a static, wrapping row.
 */
export function Marquee({ items, duration = 40, reverse, separator = "◆", className, ...rest }: Props) {
  const track = (copy: number) => (
    <ul className="ds-marquee-track" aria-hidden={copy > 0 || undefined}>
      {items.map((item, i) => (
        <li key={i} className="ds-marquee-item">
          <span>{item}</span>
          <span className="ds-marquee-sep" aria-hidden="true">{separator}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className={cx("ds-marquee", className)}
      data-reverse={reverse || undefined}
      style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
      role="region"
      {...rest}
    >
      <div className="ds-marquee-inner">
        {track(0)}
        {track(1)}
      </div>
    </div>
  );
}
