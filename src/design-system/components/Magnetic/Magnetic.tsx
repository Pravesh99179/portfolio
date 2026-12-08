import { useRef, type PointerEvent, type ReactNode } from "react";
import { useFinePointer } from "../../hooks/useFinePointer";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { cx } from "../../utils";
import "./Magnetic.css";

type Props = {
  children: ReactNode;
  /** How far the content follows the pointer, as a share of the pointer's offset from center. */
  strength?: number;
  className?: string;
};

/**
 * Magnetic pull: the wrapped content leans toward the pointer and springs back on leave.
 * Only runs with a mouse or trackpad and without reduced motion.
 */
export function Magnetic({ children, strength = 0.25, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const active = fine && !reduced;

  const move = (e: PointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!el || !active) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    el.dataset.pulling = "";
  };

  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--mx", "0px");
    el.style.setProperty("--my", "0px");
    delete el.dataset.pulling;
  };

  return (
    <span ref={ref} className={cx("ds-magnetic", className)} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </span>
  );
}
