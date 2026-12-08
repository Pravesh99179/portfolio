import { Fragment, useRef, type CSSProperties } from "react";
import { useInView } from "../../hooks/useInView";
import { cx } from "../../utils";
import "./SplitReveal.css";

type Props = {
  text: string;
  className?: string;
  /** Word index to start counting from, so two SplitReveals in one heading stagger as one. */
  offset?: number;
  /** Delay between words, in ms. */
  stagger?: number;
};

/**
 * Word-by-word reveal for headlines: each word rises out of a clipping mask in sequence.
 * Renders inline, so it can sit inside an h1 next to other text. Screen readers read the
 * sentence once from a visually hidden copy.
 */
export function SplitReveal({ text, className, offset = 0, stagger = 32 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { rootMargin: "0px" });
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <span ref={ref} className={cx("ds-split", className)} data-in={inView || undefined}>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="ds-split-mask">
              <span className="ds-split-word" style={{ "--d": `${(offset + i) * stagger}ms` } as CSSProperties}>
                {w}
              </span>
            </span>
            {/* The space sits outside the mask; inside an inline-block it would collapse. */}
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
