import { useEffect, useLayoutEffect, useRef } from "react";
import "../iso/iso.css";
import "./figures.css";
import { useFinePointer } from "../../design-system";

// One illustrated cover: static SVG layers plus a pure function from a clock to a state.
// The stage owns everything shared: the idle tour, hover scrubbing, reduced motion, visibility
// and the small readout. A figure only supplies its art and how a state moves its parts.
export interface Layer {
  id: string;
  html: string;
}

export interface CoverSpec<S> {
  width: number;
  height: number;
  cycle: number; // seconds per repeating unit of the tour; hover scrubs within one
  still: number; // clock used for the reduced-motion pose
  defs?: string;
  layers: Layer[];
  at(clock: number): S;
  apply(get: (id: string) => SVGElement | null, state: S): void;
  hud(state: S): [string, string];
}

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));

export default function CoverStage<S>({ spec }: { spec: CoverSpec<S> }) {
  const fine = useFinePointer();
  const root = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const right = useRef<HTMLElement>(null);
  const cache = useRef(new Map<string, SVGElement | null>());

  const paint = (clock: number) => {
    const host = root.current;
    if (!host) return;
    const get = (id: string) => {
      if (!cache.current.has(id)) cache.current.set(id, host.querySelector<SVGElement>(`[data-layer="${id}"]`));
      return cache.current.get(id) ?? null;
    };
    const state = spec.at(clock);
    spec.apply(get, state);
    const [a, b] = spec.hud(state);
    if (left.current && left.current.textContent !== a) left.current.textContent = a;
    if (right.current && right.current.textContent !== b) right.current.textContent = b;
  };

  // First paint shows a real pose, never the build-time geometry.
  useLayoutEffect(() => {
    paint(spec.still);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let clock = spec.still;
    let touring = !calm.matches;
    let scrubbing = false;
    let target = 0;
    let u = 0;
    let visible = false;
    let frame = 0;
    let last = 0;
    let idle = 0;

    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      let moving = false;
      if (scrubbing) {
        u = calm.matches ? target : u + (target - u) * (1 - Math.exp(-dt / 0.16));
        if (Math.abs(target - u) < 0.0008) u = target;
        else moving = true;
        clock = Math.floor(clock / spec.cycle) * spec.cycle + u * spec.cycle;
      } else if (touring) {
        clock += dt;
        moving = true;
      }
      paint(clock);
      frame = visible && moving ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      if (!frame && visible) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible) run();
        else if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { rootMargin: "80px 0px" },
    );
    io.observe(host);

    const move = (event: PointerEvent) => {
      if (!scrubbing) {
        scrubbing = true;
        u = (((clock % spec.cycle) + spec.cycle) % spec.cycle) / spec.cycle;
      }
      const box = host.getBoundingClientRect();
      target = clamp(((event.clientX - box.left) / box.width - 0.16) / 0.68);
      clearTimeout(idle);
      run();
    };
    const leave = () => {
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        scrubbing = false;
        touring = !calm.matches;
        run();
      }, 1600);
    };
    if (fine) {
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", leave);
    }
    const onMotion = () => {
      touring = !calm.matches && !scrubbing;
      if (calm.matches && !scrubbing) {
        clock = spec.still;
        paint(clock);
      }
      run();
    };
    calm.addEventListener("change", onMotion);
    paint(clock);

    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      calm.removeEventListener("change", onMotion);
    };
    // paint reads only refs and the constant spec.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fine]);

  return (
    <div className="cover iso" ref={root}>
      <svg className="iso-svg cover-svg" viewBox={`0 0 ${spec.width} ${spec.height}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
        {spec.defs ? <defs dangerouslySetInnerHTML={{ __html: spec.defs }} /> : null}
        {spec.layers.map((layer) => (
          <g key={layer.id} data-layer={layer.id} dangerouslySetInnerHTML={{ __html: layer.html }} />
        ))}
      </svg>
      <p className="cover-hud" aria-hidden="true">
        <span ref={left} />
        <b ref={right} />
      </p>
    </div>
  );
}
