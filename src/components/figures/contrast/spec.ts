// Avalara accessibility audit cover: a contrast test bench. Slide the text colour along the
// rail and the dial reads the real WCAG contrast ratio against the white card; the three
// towers light as the ratio clears 3:1, 4.5:1 and 7:1.
import { HEIGHT, WIDTH, ease, k, plateArt, tools, wrap, type Plan } from "../draw";
import type { CoverSpec } from "../CoverStage";

const PLATE: Plan = { x: -122, y: -64, w: 252, d: 128, r: 8 };
const CHIP: Plan = { x: -104, y: -38, w: 74, d: 62, r: 4 };
const CHIP_H = 4;
const RAIL: Plan = { x: -86, y: 38, w: 130, d: 9, r: 2 };
const RAIL_Z = 3;
const KNOB_Y = RAIL.y + RAIL.d / 2;
const X0 = RAIL.x + 8;
const X1 = RAIL.x + RAIL.w - 8;
const DIAL: [number, number] = [36, -14];
const DIAL_R = 17;
const DIAL_Z = 18;
const DIAL_H = 8;
const DIAL_TOP = DIAL_Z + DIAL_H;
const RATIO_MAX = 21;
const GRAY_MAX = 225; // the lightest text colour the slider reaches
const TOWERS = [
  { ratio: 3, label: "3", name: "AA large", y: -36 },
  { ratio: 4.5, label: "4.5", name: "AA", y: -10 },
  { ratio: 7, label: "7", name: "AAA", y: 16 },
];
const TOWER_X = 92;
const CYCLE = 10;

// WCAG 2.x relative luminance and contrast ratio for a grey on white.
const luminance = (gray: number) => {
  const c = gray / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const grayAt = (share: number) => GRAY_MAX * (1 - share);
const ratioAt = (share: number) => 1.05 / (luminance(grayAt(share)) + 0.05);
const shareFor = (ratio: number) => {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (ratioAt(mid) < ratio) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
};
const xOf = (share: number) => X0 + (X1 - X0) * share;

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -15, 0), [DIAL[0], DIAL[1], DIAL_TOP + 4], [TOWER_X, TOWERS[0].y, 34]],
  WIDTH,
  HEIGHT,
  { pad: 34, azimuth: 42 },
);
const { S, L, D, at } = tools(P);

const paper = (html: string) => html.replace('class="iso-fill"', 'class="iso-fill" style="fill:#fff"').replace('class="iso-top"', 'class="iso-top" style="fill:#fff"');

function chip() {
  const out: string[] = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(CHIP, 0, CHIP_H, P)}" style="filter:blur(4px)"/>`);
  out.push(paper(S(k.slabOf(CHIP, 0, CHIP_H, P, 5, 0.6), { tone: "mid" })));
  out.push(L(k.planOutline(k.insetPlan(CHIP, 3), CHIP_H, P, 4), { tone: "faint" }));
  out.push(D(k.corners(CHIP, 4.6).map(([x, y]) => at([x, y, CHIP_H])), { size: 0.45 }));
  return out.join("");
}
// The sample text, lying on the card. Its fill is written live.
function sample() {
  const z = CHIP_H + 0.1;
  const out: string[] = [];
  out.push(`<g data-ink>${k.faceTextSvg(k.topMatrix([CHIP.x + 8, CHIP.y + 30], z, P, "x"), "Aa", { size: 26, tone: "hi" })}${k.faceTextSvg(k.topMatrix([CHIP.x + 8, CHIP.y + 43], z, P, "x"), "Pay tax now", { size: 6, tone: "hi" })}${k.faceTextSvg(k.topMatrix([CHIP.x + 8, CHIP.y + 52], z, P, "x"), "WCAG contrast", { size: 4.4, tone: "hi" })}</g>`);
  return out.join("");
}

function dial() {
  const out: string[] = [];
  const [x, y] = DIAL;
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: x - 10, y: y - 10, w: 20, d: 20, r: 5 }, 0, 0.1, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.cylinder(x, y, 10, 0, 3, P, 28), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, 3.4, 3, DIAL_Z - 3, P, 20), { tone: "mid", crease: "none" }));
  out.push(L(k.sideArc(x, y, 3.4, 10, P, 12), { tone: "faint" }));
  out.push(S(k.cylinder(x, y, DIAL_R, DIAL_Z, DIAL_H, P, 56, 0.8), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, DIAL_R, DIAL_TOP - 3, DIAL_TOP, 72, P, 0.3), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, DIAL_R, DIAL_TOP - 3, P, 36), { tone: "faint" }));
  out.push(L(k.ring(x, y, DIAL_R - 2, DIAL_TOP, P, 56), { tone: "lo" }));
  // 21 divisions over a 270 degree sweep, a long one every 7.
  const ticks = k.radialTicks(x, y, DIAL_R - 2.8, RATIO_MAX, 7, DIAL_TOP, [1.2, 2.6], P, -Math.PI * 0.75, Math.PI * 1.5);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  // The three thresholds as short lit marks.
  for (const tower of TOWERS) {
    const angle = -Math.PI * 0.75 + (tower.ratio / RATIO_MAX) * Math.PI * 1.5;
    out.push(L(k.lineOnTop([x + Math.sin(angle) * (DIAL_R - 5.4), y - Math.cos(angle) * (DIAL_R - 5.4)], [x + Math.sin(angle) * (DIAL_R - 2.8), y - Math.cos(angle) * (DIAL_R - 2.8)], DIAL_TOP, P), { tone: "hi" }));
  }
  out.push(L(k.ring(x, y, 1.6, DIAL_TOP, P, 14), { tone: "mid" }));
  return out.join("");
}
const needleAt = (ratio: number) => {
  const angle = -Math.PI * 0.75 + (ratio / RATIO_MAX) * Math.PI * 1.5;
  const [x, y] = DIAL;
  const r = DIAL_R - 4;
  return k.lineOnTop([x - Math.sin(angle) * 3, y + Math.cos(angle) * 3], [x + Math.sin(angle) * r, y - Math.cos(angle) * r], DIAL_TOP + 0.2, P);
};

function towers() {
  const out: string[] = [];
  const base: Plan = { x: TOWER_X - 12, y: TOWERS[0].y - 12, w: 24, d: TOWERS[2].y - TOWERS[0].y + 24, r: 3 };
  out.push(`<path class="iso-halo" d="${k.haloOf(base, 0, 4, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(base, 0, 4, P, 4, 0.6), { tone: "mid" }));
  out.push(D(k.corners(base, 3).map(([x, y]) => at([x, y, 4])), { size: 0.45 }));
  for (const tower of TOWERS) {
    out.push(S(k.cylinder(TOWER_X, tower.y, 5.4, 4, 3, P, 24), { tone: "mid" }));
    out.push(S(k.cylinder(TOWER_X, tower.y, 3.4, 7, 18, P, 20), { tone: "mid", crease: "none" }));
    out.push(L(k.sideArc(TOWER_X, tower.y, 3.4, 15, P, 12), { tone: "faint" }));
    out.push(S(k.cylinder(TOWER_X, tower.y, 5, 25, 7, P, 28, 0.5), { tone: "hi", crease: "lo", className: "lamp" }));
    out.push(L(k.ring(TOWER_X, tower.y, 3, 32, P, 20), { tone: "lo" }));
    out.push(k.faceTextSvg(k.topMatrix([TOWER_X + 7, tower.y + 2.4], 4, P, "x"), tower.label, { size: 4.4, tone: "mid" }));
  }
  return out.join("");
}

function rail() {
  const out: string[] = [];
  out.push(S(k.slabOf(RAIL, 0, RAIL_Z, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.lineOnTop([RAIL.x + 3, KNOB_Y], [RAIL.x + RAIL.w - 3, KNOB_Y], RAIL_Z, P), { tone: "faint" }));
  // A tick every 0.1 of the slide, long at 0.5 and at each threshold.
  const minor: string[] = [];
  for (let i = 0; i <= 20; i++) minor.push(k.lineOnTop([xOf(i / 20), RAIL.y + 1], [xOf(i / 20), RAIL.y + (i % 10 === 0 ? 3.6 : 2.2)], RAIL_Z, P));
  out.push(L(minor.join(""), { tone: "lo" }));
  for (const tower of TOWERS) {
    const x = xOf(shareFor(tower.ratio));
    out.push(L(k.lineOnTop([x, RAIL.y + 1], [x, RAIL.y + 6.4], RAIL_Z, P), { tone: "hi" }));
    out.push(k.faceTextSvg(k.topMatrix([x - 1.2, RAIL.y + RAIL.d + 5], RAIL_Z, P, "x"), tower.label, { size: 4.2, tone: "mid" }));
  }
  out.push(D([at([RAIL.x + 3, KNOB_Y, RAIL_Z]), at([RAIL.x + RAIL.w - 3, KNOB_Y, RAIL_Z])], { size: 0.45 }));
  return out.join("");
}
// The knob and the carriage under it, built at x = 0; the cap shows the live text colour.
function knob() {
  const out: string[] = [];
  out.push(S(k.slabOf({ x: -6, y: RAIL.y - 1.6, w: 12, d: RAIL.d + 3.2, r: 2 }, RAIL_Z, 4, P, 3, 0.4), { tone: "hi", crease: "lo", lit: true }));
  out.push(S(k.cylinder(0, KNOB_Y, 4.6, RAIL_Z + 4, 5, P, 28, 0.4), { tone: "hi", crease: "lo", lit: true, className: "cap" }));
  out.push(L(k.knurl(0, KNOB_Y, 4.6, RAIL_Z + 4, RAIL_Z + 9, 22, P), { tone: "lit" }));
  return out.join("");
}

interface State {
  share: number;
  ratio: number;
  gray: number;
  verdict: string;
}

function at_(clock: number): State {
  const t = wrap(clock, CYCLE) / CYCLE;
  // Out and back, easing at each end so the needle lingers at the extremes.
  const share = ease(t < 0.5 ? t * 2 : 2 - t * 2);
  const ratio = ratioAt(share);
  const verdict = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA large" : "fails";
  return { share, ratio, gray: grayAt(share), verdict };
}

export const spec: CoverSpec<State> = {
  width: WIDTH,
  height: HEIGHT,
  cycle: CYCLE,
  still: CYCLE * 0.3,
  layers: [
    { id: "plate", html: plateArt(P, PLATE) },
    { id: "chip", html: chip() },
    { id: "sample", html: sample() },
    { id: "dial", html: dial() },
    { id: "needle", html: `<path class="iso-line" data-tone="lit" data-free="start" d="${needleAt(1)}" style="stroke-width:1.1"/>` },
    { id: "towers", html: towers() },
    { id: "rail", html: rail() },
    { id: "knob", html: knob() },
  ],
  at: at_,
  apply(get, s) {
    const ink = `rgb(${Math.round(s.gray)} ${Math.round(s.gray)} ${Math.round(s.gray)})`;
    get("sample")?.querySelectorAll<SVGElement>("text").forEach((text) => text.style.setProperty("fill", ink));
    get("knob")?.setAttribute("transform", k.translateAlong(P, [xOf(s.share), 0, 0]));
    get("knob")?.querySelector<SVGElement>(".cap .iso-top")?.style.setProperty("fill", ink);
    get("needle")?.querySelector("path")?.setAttribute("d", needleAt(s.ratio));
    get("towers")?.querySelectorAll(".lamp").forEach((lamp, index) => lamp.toggleAttribute("data-lit", s.ratio >= TOWERS[index].ratio));
  },
  hud: (s) => [`${s.ratio.toFixed(1)}:1`, s.verdict],
};
