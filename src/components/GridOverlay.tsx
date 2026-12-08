import { useEffect, useState } from "react";

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/**
 * Press G to show the layout grid over the page, a small reveal of how the site is built.
 * Ignored while typing in a field or with a modifier key held.
 */
export default function GridOverlay() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "g" || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      setOn((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <div className="grid-overlay" data-on={on || undefined} aria-hidden="true">
        <span />
        <span className="grid-overlay-main">
          {Array.from({ length: 12 }, (_, i) => <span key={i} style={{ transitionDelay: `${i * 30}ms` }} />)}
        </span>
        <span />
      </div>
      <p className="grid-toast" data-on={on || undefined} role="status">
        {on ? "Grid on. Press G to hide it." : ""}
      </p>
    </>
  );
}
