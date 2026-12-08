import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { useFinePointer } from "../../hooks/useFinePointer";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { cx } from "../../utils";
import "./CursorFollower.css";

type Props = {
  /** Text in the pill that trails the pointer, for example "View case study". */
  label: string;
  children: ReactNode;
  className?: string;
};

/**
 * Wraps an area (usually a card link) and shows a small pill that trails the pointer while
 * it is over the area. Decorative only: the link inside must still have its own text.
 * Hidden on touch devices.
 */
export function CursorFollower({ label, children, className }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const frame = useRef(0);
  const fine = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  if (!fine) return <div className={className}>{children}</div>;

  const loop = () => {
    // Ease toward the pointer each frame so the pill trails slightly behind it.
    const k = reduced ? 1 : 0.2;
    pos.current.x += (target.current.x - pos.current.x) * k;
    pos.current.y += (target.current.y - pos.current.y) * k;
    pill.current?.style.setProperty("transform", `translate(${pos.current.x}px, ${pos.current.y}px)`);
    if (Math.abs(target.current.x - pos.current.x) + Math.abs(target.current.y - pos.current.y) > 0.5) {
      frame.current = requestAnimationFrame(loop);
    } else {
      frame.current = 0;
    }
  };

  const point = (e: PointerEvent<HTMLDivElement>) => {
    const r = wrap.current!.getBoundingClientRect();
    target.current = { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const enter = (e: PointerEvent<HTMLDivElement>) => {
    point(e);
    pos.current = { ...target.current };
    loop();
    wrap.current!.dataset.active = "";
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    point(e);
    if (!frame.current) frame.current = requestAnimationFrame(loop);
  };

  const leave = () => {
    delete wrap.current!.dataset.active;
  };

  return (
    <div ref={wrap} className={cx("ds-follow", className)} onPointerEnter={enter} onPointerMove={move} onPointerLeave={leave}>
      {children}
      <span ref={pill} className="ds-follow-pill" aria-hidden="true">
        <span>{label}</span>
      </span>
    </div>
  );
}
