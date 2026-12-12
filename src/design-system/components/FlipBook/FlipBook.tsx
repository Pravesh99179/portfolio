import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useFinePointer } from "../../hooks/useFinePointer";
import { useInView } from "../../hooks/useInView";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { cx } from "../../utils";
import { IconButton } from "../IconButton/IconButton";
import "./FlipBook.css";

type Props = {
  /** Accessible name for the book, for example "Pravesh's selected work". */
  label: string;
  /** Front of the hard cover. The whole cover is a button that opens the book. */
  cover: ReactNode;
  /**
   * Inside pages in reading order: left, right, left, right… (index 0 is the inside of the cover).
   * On narrow screens the book shows one page at a time and only right-hand pages (odd indexes)
   * appear, so make those work on their own.
   */
  pages: ReactNode[];
  /** Controlled spread: 0 is the closed cover, 1 the first opening, and so on. */
  spread?: number;
  /** Starting spread when uncontrolled. */
  defaultSpread?: number;
  onSpreadChange?: (spread: number) => void;
  /** Text for the status between the arrows. Defaults to "2 / 5". */
  describe?: (spread: number, last: number) => string;
  /** Short instruction under the book. Defaults differ for mouse and touch. */
  hint?: ReactNode;
  /**
   * Turn pages with the page scroll: the book pins in view while scrolling through it advances
   * one spread per step. Arrows, keys, edges and drags still work and move the scroll to match.
   */
  scroll?: boolean;
  className?: string;
};

// Narrower than this, the book shows a single page instead of a two-page spread.
const SPREAD_MIN = 520;
// A drag must travel this far sideways before it turns a page instead of being a click.
const DRAG_START = 8;
// Fraction of a page a drag must cover to complete the turn on release.
const COMMIT = 0.3;
// Keep in step with --dur-reveal and the stagger multiplier in FlipBook.css.
const FLIP_MS = 900;
const STAGGER_MS = 120;

const inert = (on: boolean) => (on ? ({ inert: "" } as Record<string, string>) : {});

/**
 * A book whose pages turn in 3D. Pages turn with the arrows, the arrow keys, by clicking a page
 * edge, or by dragging or swiping a page. On wide containers it shows two-page spreads; on narrow
 * ones a single page. Reduced motion turns pages instantly.
 */
export function FlipBook({
  label,
  cover,
  pages,
  spread: controlled,
  defaultSpread = 0,
  onSpreadChange,
  describe,
  hint,
  scroll = false,
  className,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const leafEls = useRef<(HTMLDivElement | null)[]>([]);
  const [inner, setInner] = useState(defaultSpread);
  const [mode, setMode] = useState<"spread" | "single">("spread");
  const [peek, setPeek] = useState<"next" | "prev" | null>(null);
  const [hinted, setHinted] = useState(false);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const inView = useInView(root, { rootMargin: "0px 0px -25% 0px" });

  // Leaf k carries the cover (k = 0) or page 2k-1 on its front, and page 2k on its back.
  // With an even page count the last page has no back: it sits under the stack as the base.
  const leafCount = Math.ceil(pages.length / 2);
  const hasBase = pages.length % 2 === 0;
  const base = hasBase ? pages[pages.length - 1] : null;
  const last = hasBase || mode === "spread" ? leafCount : leafCount - 1;
  const current = Math.min(Math.max(controlled ?? inner, 0), last);

  // Remember where a turn started so turns across several leaves can stagger and stack correctly.
  const [motion, setMotion] = useState({ from: current, to: current });
  if (motion.to !== current) setMotion({ from: motion.to, to: current });
  const moving = motion.from !== motion.to;

  useEffect(() => {
    if (!moving) return;
    const leaves = Math.abs(motion.to - motion.from);
    const t = window.setTimeout(
      () => setMotion((m) => ({ from: m.to, to: m.to })),
      reduced ? 0 : FLIP_MS + (leaves - 1) * STAGGER_MS + 50,
    );
    return () => window.clearTimeout(t);
  }, [motion, moving, reduced]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => setMode(el.clientWidth >= SPREAD_MIN ? "spread" : "single");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // A one-time nudge of the cover when the book first scrolls into view, to show it opens.
  useEffect(() => {
    if (inView && !reduced && current === 0) {
      setHinted(true);
      const t = window.setTimeout(() => setHinted(false), 1400);
      return () => window.clearTimeout(t);
    }
    // Runs only when the book first comes into view.
  }, [inView]);

  const turn = (next: number) => {
    setHinted(false);
    setPeek(null);
    if (controlled == null) setInner(next);
    onSpreadChange?.(next);
  };

  // Scroll mode. The root is a tall track and the book is pinned inside it; how far the track has
  // scrolled picks the spread. Turning a page by hand scrolls the track to that spread's step.
  const scrollStep = useRef<number | null>(null);
  const syncing = useRef<{ top: number; until: number } | null>(null);

  const track = () => {
    const el = root.current;
    const p = pin.current;
    if (!el || !p) return null;
    const pinTop = parseFloat(getComputedStyle(p).top) || 0;
    const rect = el.getBoundingClientRect();
    const range = Math.max(el.offsetHeight - (window.innerHeight - pinTop), 1);
    return { start: window.scrollY + rect.top - pinTop, range, scrolled: pinTop - rect.top };
  };

  const stepFromScroll = () => {
    const t = track();
    if (!t || last === 0) return 0;
    return Math.round(Math.min(Math.max(t.scrolled / t.range, 0), 1) * last);
  };

  const latest = useRef({ last, current, turn });
  latest.current = { last, current, turn };

  useEffect(() => {
    if (!scroll) {
      scrollStep.current = null;
      return;
    }
    scrollStep.current = stepFromScroll();
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const s = syncing.current;
        if (s) {
          if (Math.abs(window.scrollY - s.top) > 2 && performance.now() < s.until) return;
          syncing.current = null;
        }
        const step = stepFromScroll();
        if (step === scrollStep.current) return;
        scrollStep.current = step;
        const { current: now, turn: turnTo } = latest.current;
        if (step !== now) turnTo(step);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scroll, last]);

  const go = (n: number) => {
    const next = Math.min(Math.max(n, 0), last);
    if (next === current) return;
    turn(next);
    if (!scroll || last === 0) return;
    const t = track();
    if (!t) return;
    scrollStep.current = next;
    const top = Math.round(t.start + (next / last) * t.range);
    // While the book is pinned the jump is invisible; from outside the track, glide into it.
    const pinned = t.scrolled >= 0 && t.scrolled <= t.range;
    syncing.current = { top, until: performance.now() + 1200 };
    window.scrollTo({ top, behavior: pinned || reduced ? "instant" : "smooth" } as unknown as ScrollToOptions);
  };

  // Dragging: the leaf follows the pointer and completes or falls back on release.
  const drag = useRef<{ x: number; y: number; id: number; leaf: number; dir: 1 | -1; p: number } | null>(null);
  const dragged = useRef(false);

  const pageWidth = () => (stage.current?.clientWidth ?? 1) / (mode === "spread" ? 2 : 1);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    dragged.current = false;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, leaf: -1, dir: 1, p: 0 };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (d.leaf < 0) {
      if (Math.abs(dx) < DRAG_START || Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
      const dir = dx < 0 ? 1 : -1;
      if ((dir === 1 && current >= last) || (dir === -1 && current <= 0)) {
        drag.current = null;
        return;
      }
      d.dir = dir;
      d.leaf = dir === 1 ? current : current - 1;
      dragged.current = true;
      setHinted(false);
      setPeek(null);
      stage.current?.setPointerCapture(e.pointerId);
      leafEls.current[d.leaf]?.setAttribute("data-dragging", "");
    }
    d.p = Math.min(Math.max((d.dir === 1 ? -dx : dx) / pageWidth(), 0), 1);
    const angle = d.dir === 1 ? -180 * d.p : -180 + 180 * d.p;
    leafEls.current[d.leaf]?.style.setProperty("--drag", `${angle}deg`);
  };

  const endDrag = (commit: boolean) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.leaf < 0) return;
    const el = leafEls.current[d.leaf];
    el?.removeAttribute("data-dragging");
    el?.style.removeProperty("--drag");
    if (commit && d.p > COMMIT) go(current + d.dir);
  };

  // A drag ends in a click on the stage; swallow it so the page's link doesn't open.
  const onClickCapture = (e: MouseEvent) => {
    if (dragged.current) {
      e.preventDefault();
      e.stopPropagation();
      dragged.current = false;
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(current + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(current - 1);
    }
  };

  const peekOn = (side: "next" | "prev") => (e: PointerEvent) => {
    if (e.pointerType === "mouse" && !drag.current) setPeek(side);
  };
  const peekOff = () => setPeek(null);

  const lo = Math.min(motion.from, motion.to);
  const hi = Math.max(motion.from, motion.to);
  const forward = motion.to > motion.from;

  const leaves = Array.from({ length: leafCount }, (_, k) => {
    const flipped = k < current;
    const isMoving = moving && k >= lo && k < hi;
    // Unturned leaves stack with the first on top; turned ones with the latest on top.
    // A leaf in motion rides above both stacks.
    const z = isMoving ? 2 * leafCount + (forward ? k : leafCount - k) : flipped ? k + 1 : leafCount - k;
    const order = isMoving ? (forward ? k - motion.from : motion.from - 1 - k) : 0;
    const peeking = (peek === "next" && k === current && current < last) || (peek === "prev" && k === current - 1);
    const frontShown = k === current;
    const backShown = mode === "spread" && k === current - 1;
    const front = k === 0 ? cover : pages[2 * k - 1];

    return (
      <div
        key={k}
        ref={(el) => (leafEls.current[k] = el)}
        className="ds-book-leaf"
        data-flipped={flipped || undefined}
        data-moving={isMoving || undefined}
        data-peek={peeking ? peek : undefined}
        data-hint={hinted && k === 0 ? "" : undefined}
        style={{ "--z": z, "--order": order } as CSSProperties}
      >
        <div className={cx("ds-book-face", "ds-book-face--front", k === 0 && "ds-book-face--cover")} {...inert(!frontShown)}>
          {k === 0 ? (
            <button
              type="button"
              className="ds-book-cover"
              onClick={() => go(1)}
              onPointerEnter={peekOn("next")}
              onPointerLeave={peekOff}
            >
              {cover}
            </button>
          ) : (
            front
          )}
        </div>
        <div className="ds-book-face ds-book-face--back" {...inert(!backShown)}>
          {pages[2 * k]}
        </div>
      </div>
    );
  });

  const position = mode === "single" ? "open" : current === 0 ? "closed" : current === leafCount && !hasBase ? "end" : "open";
  const status = describe ? describe(current, last) : `${current + 1} / ${last + 1}`;

  return (
    <div
      ref={root}
      className={cx("ds-book", className)}
      data-mode={mode}
      data-scroll={scroll || undefined}
      style={scroll ? ({ "--steps": last } as CSSProperties) : undefined}
      role="region"
      aria-roledescription="book"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      <div ref={pin} className="ds-book-pin">
        <div
          ref={stage}
          className="ds-book-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => endDrag(true)}
          onPointerCancel={() => endDrag(false)}
          onClickCapture={onClickCapture}
          onDragStart={(e) => e.preventDefault()}
        >
          <div className="ds-book-spread" data-pos={position}>
            <div className="ds-book-block ds-book-block--left" data-shown={(mode === "spread" && current > 0) || undefined} />
            <div className="ds-book-block ds-book-block--right" data-shown={current < leafCount || hasBase || undefined} />
            {base != null && (
              <div className="ds-book-face ds-book-face--base" {...inert(current !== leafCount)}>
                {base}
              </div>
            )}
            {leaves}
            {current > 0 && (
              <span
                className="ds-book-edge ds-book-edge--prev"
                aria-hidden="true"
                onClick={() => go(current - 1)}
                onPointerEnter={peekOn("prev")}
                onPointerLeave={peekOff}
              />
            )}
            {current < last && (
              <span
                className="ds-book-edge ds-book-edge--next"
                aria-hidden="true"
                onClick={() => go(current + 1)}
                onPointerEnter={peekOn("next")}
                onPointerLeave={peekOff}
              />
            )}
          </div>
        </div>

        <div className="ds-book-controls">
          <IconButton label="Previous page" onClick={() => go(current - 1)} disabled={current === 0}>
            ←
          </IconButton>
          <span className="ds-book-status" aria-live="polite">
            {status}
          </span>
          <IconButton label="Next page" onClick={() => go(current + 1)} disabled={current === last}>
            →
          </IconButton>
          <span className="ds-book-hint">
            {hint ?? (scroll ? (fine ? "Scroll, drag a page, or use ← →" : "Scroll or swipe to turn the page") : fine ? "Drag a page, click its edge, or use ← →" : "Swipe to turn the page")}
          </span>
        </div>
      </div>
    </div>
  );
}
