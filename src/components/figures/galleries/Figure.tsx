import { useEffect, useId, useLayoutEffect, useRef } from "react";
import "../../iso/iso.css";
import "./galleries.css";
import { useFinePointer } from "../../../design-system";
import { translateAlong } from "../../iso/iso-kit";
import { ART, HEIGHT, WIDTH, P, coinAt, gaugeNeedle, needleAt, platenAt, sheetAt } from "./geometry";
import { ORDERS, clamp, clockOf, poseOf, tourAt, type Pose } from "./model";

// Static art is a string of SVG made once at module load, so React never diffs the hundreds of
// paths. Everything that moves is a ref written to directly; there is no per-frame render.
const Static = ({ html }: { html: string }) => <g dangerouslySetInnerHTML={{ __html: html }} />;

const STILL = { n: 3, u: 0.46 }; // the pose reduced-motion visitors see

export default function GalleriesCover() {
  const fine = useFinePointer();
  const clipId = `gal-clip-${useId().replace(/:/g, "")}`;
  const stage = useRef<HTMLDivElement>(null);
  const sheet = useRef<SVGGElement>(null);
  const platen = useRef<SVGGElement>(null);
  const coinFall = useRef<SVGGElement>(null);
  const coinStack = useRef<SVGGElement>(null);
  const needle = useRef<SVGPathElement>(null);
  const gauge = useRef<SVGPathElement>(null);
  const hudStage = useRef<HTMLSpanElement>(null);
  const hudPaid = useRef<HTMLElement>(null);

  // First paint shows a real pose, never the build-time rest geometry.
  useLayoutEffect(() => {
    paint(poseOf(STILL.n, STILL.u), 1);
  }, []);

  function paint(pose: Pose, fade: number) {
    const root = stage.current;
    if (!root || !sheet.current || !platen.current || !coinFall.current || !coinStack.current || !needle.current || !gauge.current) return;
    sheet.current.setAttribute("transform", sheetAt(pose.sheetX));
    sheet.current.querySelector<SVGElement>("[data-stamp]")?.setAttribute("opacity", pose.stamped ? "1" : "0");
    platen.current.setAttribute("transform", platenAt(pose.platenZ));
    coinFall.current.setAttribute("transform", coinAt(pose.coinZ));
    coinFall.current.setAttribute("opacity", String(pose.coinAlpha));
    needle.current.setAttribute("d", needleAt(pose.needle));
    gauge.current.setAttribute("d", gaugeNeedle(pose.gauge));
    coinStack.current.setAttribute("opacity", String(fade));
    coinStack.current.querySelectorAll("[data-coin]").forEach((coin, index) => coin.setAttribute("visibility", index < pose.coins ? "visible" : "hidden"));
    root.querySelectorAll("[data-frame] .gal-frame").forEach((frame, index) => {
      if (index === pose.frame) frame.setAttribute("data-lit", "");
      else frame.removeAttribute("data-lit");
    });
    if (hudStage.current) hudStage.current.textContent = pose.stage;
    if (hudPaid.current) hudPaid.current.textContent = `${pose.paid} / ${ORDERS} paid`;
  }

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let n: number = STILL.n;
    let u: number = STILL.u;
    let fade = 1;
    let clock = 0;
    let touring = !calm.matches;
    let scrubbing = false;
    let target = u;
    let visible = false;
    let frame = 0;
    let last = 0;
    let idle = 0;

    const draw = () => paint(poseOf(n, u), fade);

    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      let moving = false;
      if (scrubbing) {
        u = calm.matches ? target : u + (target - u) * (1 - Math.exp(-dt / 0.16));
        if (Math.abs(target - u) < 0.0008) u = target;
        else moving = true;
      } else if (touring) {
        clock += dt;
        ({ n, u, fade } = tourAt(clock));
        moving = true;
      }
      draw();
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
    io.observe(root);

    // Hover slides the order along its path; leaving hands control back to the idle tour.
    const move = (event: PointerEvent) => {
      if (!scrubbing) {
        scrubbing = true;
        if (n >= ORDERS) {
          n = 0;
          u = 0;
          fade = 1;
        }
      }
      const box = root.getBoundingClientRect();
      target = clamp(((event.clientX - box.left) / box.width - 0.16) / 0.68);
      clearTimeout(idle);
      run();
    };
    const leave = () => {
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        scrubbing = false;
        touring = !calm.matches;
        clock = clockOf(n, u);
        run();
      }, 1600);
    };
    if (fine) {
      root.addEventListener("pointermove", move);
      root.addEventListener("pointerleave", leave);
    }

    const onMotion = () => {
      touring = !calm.matches && !scrubbing;
      if (calm.matches && !scrubbing) {
        n = STILL.n;
        u = STILL.u;
        fade = 1;
        draw();
      }
      run();
    };
    calm.addEventListener("change", onMotion);
    draw();

    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      calm.removeEventListener("change", onMotion);
    };
    // paint reads only refs; the effect re-runs only if the pointer type changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fine]);

  return (
    <div className="gal iso" ref={stage}>
      <svg className="iso-svg gal-svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId}>
            <path d={ART.clip} />
          </clipPath>
        </defs>
        <Static html={ART.plate} />
        <Static html={ART.shelf} />
        {ART.frames.map((html, index) => (
          <Static key={index} html={html} />
        ))}
        <Static html={ART.counter} />
        <path ref={needle} className="iso-line" data-tone="lit" data-free="start" d={ART.needle} style={{ strokeWidth: 1.1 }} />
        <Static html={ART.hopperPost} />
        <Static html={ART.rails} />
        <Static html={ART.tray} />
        <Static html={ART.postFoot} />
        <g clipPath={`url(#${clipId})`}>
          <g ref={sheet} transform={sheetAt(0)}>
            <Static html={ART.sheet} />
          </g>
        </g>
        <g ref={platen} transform={platenAt(0)}>
          <Static html={ART.platen} />
        </g>
        <Static html={ART.arm} />
        <Static html={ART.gauge} />
        <path ref={gauge} className="iso-line" data-tone="lit" data-free="start" d={ART.gaugeNeedle} style={{ strokeWidth: 0.9 }} />
        <Static html={ART.drawer} />
        <g ref={coinStack}>
          {ART.coins.map((html, index) => (
            <g key={index} data-coin visibility="hidden" dangerouslySetInnerHTML={{ __html: html }} />
          ))}
        </g>
        <g ref={coinFall} opacity="0" transform={translateAlong(P, [0, 0, 0])}>
          <Static html={ART.fallingCoin} />
        </g>
        <Static html={ART.hopperArm} />
      </svg>
      <p className="gal-hud" aria-hidden="true">
        <span ref={hudStage} />
        <b ref={hudPaid} />
      </p>
    </div>
  );
}
