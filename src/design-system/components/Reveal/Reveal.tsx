import { createElement, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { useInView } from "../../hooks/useInView";
import { cx } from "../../utils";
import "./Reveal.css";

type Props = HTMLAttributes<HTMLElement> & {
  /** The element to render, for example "li" or "section". Defaults to "div". */
  as?: keyof JSX.IntrinsicElements;
  /** Delay in ms. For lists, pass `index` instead and the stagger token is applied. */
  delay?: number;
  /** Position in a list; the delay becomes index × --stagger. */
  index?: number;
  children: ReactNode;
};

/**
 * Scroll reveal: fades and lifts content in the first time it enters the viewport.
 * Use it on sections and list items. Reduced motion shows content immediately.
 */
export function Reveal({ as = "div", delay, index, className, style, children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  const vars = {
    ...style,
    "--reveal-delay": delay != null ? `${delay}ms` : index != null ? `calc(${index} * var(--stagger))` : "0ms",
  } as CSSProperties;

  return createElement(
    as,
    { ref, className: cx("ds-reveal", className), "data-in": inView || undefined, style: vars, ...rest },
    children,
  );
}
