// Aftershoot Galleries cover: a small print-order press.
// A gallery of framed photos on the shelf, a paper tray feeding a rail, a press that stamps the
// print, and a coin chute that pays out into a drawer. Every static path is built once at module
// load; only the sheet, the platen, the coin and the needle move (see model.ts and Figure.tsx).
import * as k from "../../iso/iso-kit";
import type { Plan } from "../../iso/iso-kit";

export const WIDTH = 600;
export const HEIGHT = 420;

// ---- World layout (units are roughly px; x and y on the floor, z up) ----------------------
const PLATE: Plan = { x: -150, y: -72, w: 320, d: 110, r: 8 };
const PLATE_H = 10;
const FOOT_H = 5;

export const FRAMES = 5;
const FRAME_Y = -62;
const FRAME_Z = 4;
const FRAME_H = 30;
const FRAME_W = 26;
const FRAME_X = (index: number) => -124 + index * 36;

const RAIL_Z = 3;
const RAIL_FROM = -88;
const RAIL_TO = 118;

const TRAY: Plan = { x: -140, y: -26, w: 52, d: 52, r: 3 };
const TRAY_H = 14;
export const TRAY_FACE = TRAY.x + TRAY.w;

export const SHEET = { w: 34, d: 26, h: 1.4 };
export const SHEET_Y = -SHEET.d / 2;
export const SHEET_CX_START = -116;
export const PRESS_X = -5;
export const SHEET_CX_PRESS = PRESS_X;
export const SHEET_CX_END = 142;

const POST: [number, number] = [PRESS_X, -38];
const ARM_Z = 56;
const ARM_H = 10;
export const PLATEN_H = 6;
export const PLATEN_UP = 22;
export const PLATEN_DOWN = RAIL_Z + SHEET.h + 1;
const STEM_LEN = 34;

const DIAL: [number, number] = [74, -46];
const DIAL_R = 14;
const DIAL_Z = 18;
const DIAL_H = 8;
export const DIAL_TOP = DIAL_Z + DIAL_H;
export const DIAL_CENTRE = DIAL;

const DRAWER: Plan = { x: 108, y: -26, w: 52, d: 52, r: 3 };
const DRAWER_H = 16;
export const COIN_AT: [number, number] = [134, -16];
export const COIN_R = 7;
export const COIN_H = 1.8;
export const COINS_MAX = 8;
export const COIN_BASE = DRAWER_H;
export const COIN_DROP_FROM = 36;
const HOPPER_POST: [number, number] = [134, -40];
const HOPPER_Z = 44;

export const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    [FRAME_X(0), FRAME_Y, FRAME_Z + FRAME_H],
    [FRAME_X(FRAMES - 1) + FRAME_W, FRAME_Y, FRAME_Z + FRAME_H],
    [POST[0], POST[1], ARM_Z + ARM_H + 14],
    [HOPPER_POST[0], HOPPER_POST[1], HOPPER_Z + 8],
  ],
  WIDTH,
  HEIGHT,
  { pad: 30, azimuth: 42 },
);

const at = (point: k.Point3) => k.iso(point, P);
const S = (paths: k.SolidPaths, style?: k.SolidStyle) => k.solidSvg(paths, style);
const L = (d: string, style?: Parameters<typeof k.lineSvg>[1]) => k.lineSvg(d, style);
const D = (points: k.Flat[], style?: { size?: number; tone?: k.Tone }) => k.dotsSvg(points, style);
const seg = (a: k.Point3, b: k.Point3) => k.segment(a, b, P);

// ---- Helpers -------------------------------------------------------------------------------

// A polyline of 3D points drawn as one path.
const poly = (points: k.Point3[], closed = false) => {
  const flat = points.map((point) => at(point));
  return k.pathOf(flat, closed);
};

// A photo drawn on a vertical +y face: a mat, a sun and a ridge line, each different per frame.
function photoOnFace(x: number, y: number, z: number, w: number, h: number, seed: number) {
  const m = 2.6;
  const x0 = x + m;
  const x1 = x + w - m;
  const z0 = z + m;
  const z1 = z + h - m;
  const mat = poly(
    [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    true,
  );
  const mid = z0 + (z1 - z0) * (0.34 + 0.08 * ((seed * 3) % 3));
  const ridge: k.Point3[] = [
    [x0, y, mid],
    [x0 + (x1 - x0) * 0.28, y, mid + 4 + (seed % 3)],
    [x0 + (x1 - x0) * 0.5, y, mid + 1],
    [x0 + (x1 - x0) * 0.72, y, mid + 5 - (seed % 2)],
    [x1, y, mid + 0.5],
  ];
  const sunX = x0 + (x1 - x0) * (0.25 + 0.5 * (((seed * 5) % 7) / 7));
  const sun = k.sideRing([sunX, y, z1 - 4.2], 1.9, "y", P, 14);
  return { mat, ridge: poly(ridge), sun };
}

// The same picture lying flat on a sheet's top face.
function photoOnSheet(cx: number, cy: number, z: number) {
  const w = SHEET.w - 8;
  const d = SHEET.d - 8;
  const x0 = cx - w / 2;
  const y0 = cy - d / 2;
  const frame = k.planOutline({ x: x0, y: y0, w, d, r: 0.8 }, z, P, 3);
  const ridge = k.onTop(
    [
      [x0, y0 + d * 0.62],
      [x0 + w * 0.26, y0 + d * 0.4],
      [x0 + w * 0.48, y0 + d * 0.56],
      [x0 + w * 0.7, y0 + d * 0.34],
      [x0 + w, y0 + d * 0.58],
    ],
    z,
    P,
  );
  const sun = k.ring(x0 + w * 0.7, y0 + d * 0.2, 2, z, P, 14);
  return { frame, ridge, sun };
}

// ---- Parts ---------------------------------------------------------------------------------

function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  const feet = k.corners(PLATE, 22).sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  for (const [x, y] of feet) {
    out.push(S(k.cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));

  // Ruler strip along the front edge, the plate's one measuring detail.
  const strip: Plan = { x: -120, y: PLATE.y + PLATE.d - 15, w: 150, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2, 3.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + 3.5, 0.6]), at([strip.x + strip.w - 2, strip.y + 3.5, 0.6])], { size: 0.45 }));

  // Engraved label plate with three rules and one tiny word.
  const label: Plan = { x: 52, y: PLATE.y + PLATE.d - 20, w: 82, d: 12, r: 1.5 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 3), { tone: "lo", crease: "none" }));
  out.push(
    L(k.lineOnTop([label.x + 5, label.y + 7.4], [label.x + label.w - 5, label.y + 7.4], 0.8, P), { tone: "faint", free: true }),
    L(k.lineOnTop([label.x + 5, label.y + 9.6], [label.x + label.w - 18, label.y + 9.6], 0.8, P), { tone: "faint", free: true }),
  );
  out.push(k.faceTextSvg(k.topMatrix([label.x + 5, label.y + 5.2], 0.8, P, "x"), "ORDER > PAID", { size: 3, tone: "mid" }));
  out.push(D([at([label.x + 2.4, label.y + 3, 0.8]), at([label.x + label.w - 2.4, label.y + 3, 0.8])], { size: 0.4 }));
  return out.join("");
}

function shelf() {
  const out: string[] = [];
  const rail: Plan = { x: FRAME_X(0) - 8, y: FRAME_Y - 4, w: FRAME_X(FRAMES - 1) + FRAME_W + 8 - (FRAME_X(0) - 8) + 8, d: 9, r: 2 };
  out.push(`<path class="iso-halo" d="${k.haloOf(rail, 0, FRAME_Z, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(rail, 0, FRAME_Z, P, 4, 0.5), { tone: "mid" }));
  out.push(L(k.lineOnTop([rail.x + 3, rail.y + rail.d - 2.6], [rail.x + rail.w - 3, rail.y + rail.d - 2.6], FRAME_Z, P), { tone: "faint" }));
  out.push(D([at([rail.x + 3.4, rail.y + rail.d - 4.4, FRAME_Z]), at([rail.x + rail.w - 3.4, rail.y + rail.d - 4.4, FRAME_Z])], { size: 0.45 }));
  return out.join("");
}

// Returned one by one so the live code can light the frame an order was picked from.
export function frames(): string[] {
  return Array.from({ length: FRAMES }, (_, index) => {
    const x = FRAME_X(index);
    const out: string[] = [];
    // Two small feet keep each frame on the rail.
    for (const fx of [x + 4, x + FRAME_W - 7]) {
      out.push(S(k.slabOf({ x: fx, y: FRAME_Y - 1, w: 3, d: 5.4, r: 0.6 }, FRAME_Z - 0.2, 1.2, P, 2), { tone: "lo", crease: "none" }));
    }
    const plan: Plan = { x, y: FRAME_Y, w: FRAME_W, d: 2.6, r: 0.6 };
    out.push(S(k.slabOf(plan, FRAME_Z, FRAME_H, P, 2, 0.4), { tone: "mid", crease: "lo", className: "gal-frame" }));
    const photo = photoOnFace(x, FRAME_Y + plan.d, FRAME_Z, FRAME_W, FRAME_H, index + 1);
    out.push(L(photo.mat, { tone: "lo" }), L(photo.ridge, { tone: "mid" }), L(photo.sun, { tone: "mid" }));
    // Hanging wire dots at the top corners.
    out.push(D([at([x + 4, FRAME_Y + plan.d, FRAME_Z + FRAME_H - 1.6]), at([x + FRAME_W - 4, FRAME_Y + plan.d, FRAME_Z + FRAME_H - 1.6])], { size: 0.4 }));
    return `<g data-frame="${index}">${out.join("")}</g>`;
  });
}

function rails() {
  const out: string[] = [];
  for (const y of [-17, 12]) {
    out.push(S(k.slabOf({ x: RAIL_FROM, y, w: RAIL_TO - RAIL_FROM, d: 5, r: 1 }, 0, RAIL_Z, P, 3, 0.4), { tone: "mid" }));
    out.push(D([RAIL_FROM + 8, RAIL_FROM + 70, RAIL_TO - 8].map((x) => at([x, y + 2.5, RAIL_Z])), { size: 0.4 }));
    out.push(L(k.lineOnTop([RAIL_FROM + 2, y + 2.5], [RAIL_TO - 2, y + 2.5], RAIL_Z, P), { tone: "faint" }));
  }
  // Cross ties under the rails, and an end stop at the drawer.
  for (const x of [RAIL_FROM + 22, 44]) {
    out.push(S(k.slabOf({ x, y: -17, w: 6, d: 34, r: 1 }, 0, 1.4, P, 2), { tone: "lo", crease: "none" }));
  }
  return out.join("");
}

function tray() {
  const out: string[] = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(TRAY, 0, 0.1, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(TRAY, 0, TRAY_H, P, 6, 0.8), { tone: "mid" }));
  out.push(S(k.slabOf(k.insetPlan(TRAY, 1), TRAY_H, 3, P, 6, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(TRAY, 5), TRAY_H + 3, P), { tone: "faint" }));
  // The feed slit on the +x face: sheets leave through it, one at a time.
  const slitLo = RAIL_Z - 0.2;
  const slitHi = RAIL_Z + SHEET.h + 1.4;
  out.push(L(seg([TRAY_FACE, -15, slitLo], [TRAY_FACE, 15, slitLo]) + seg([TRAY_FACE, -15, slitHi], [TRAY_FACE, 15, slitHi]), { tone: "lo" }));
  out.push(L(seg([TRAY_FACE, -15, slitLo], [TRAY_FACE, -15, slitHi]) + seg([TRAY_FACE, 15, slitLo], [TRAY_FACE, 15, slitHi]), { tone: "lo" }));
  // Front (+y) face: a stack-level window with a scale, two screws and a seam, plus rubber feet.
  const front = TRAY.y + TRAY.d;
  out.push(L(seg([TRAY.x + 5, front, 8], [TRAY.x + TRAY.w - 5, front, 8]), { tone: "faint" }));
  out.push(S(k.slabOf({ x: TRAY.x + 10, y: front - 0.2, w: 22, d: 1.4, r: 0.6 }, 3, 3.6, P, 2), { tone: "lo", crease: "none" }));
  const scale = k.sideTicks(TRAY.x + 12, TRAY.x + 30, 3, 3, front + 1.2, 6.6, [1.6, 2.8], P);
  out.push(L(scale.minor, { tone: "lo" }), L(scale.major, { tone: "mid" }));
  out.push(D([at([TRAY.x + TRAY.w - 8, front, 10.6]), at([TRAY.x + TRAY.w - 8, front, 4.4])], { size: 0.45 }));
  // Lid detail: a thumb knob, a scale of ticks on the +y edge and screws.
  const lid = k.insetPlan(TRAY, 1);
  const ticks = k.topTicks(TRAY.x + 6, TRAY.x + TRAY.w - 6, 4, 5, lid.y + lid.d - 6.4, TRAY_H + 3, [1.8, 3], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([TRAY.x + 5, TRAY.y + 5, TRAY_H + 3]), at([TRAY.x + 5, TRAY.y + TRAY.d - 5, TRAY_H + 3]), at([TRAY.x + TRAY.w - 5, TRAY.y + 5, TRAY_H + 3])], { size: 0.45 }));
  const knob: [number, number] = [TRAY.x + 22, TRAY.y + 20];
  out.push(S(k.cylinder(knob[0], knob[1], 5, TRAY_H + 3, 4, P, 28), { tone: "mid" }));
  out.push(L(k.knurl(knob[0], knob[1], 5, TRAY_H + 3, TRAY_H + 7, 30, P), { tone: "lo" }));
  out.push(L(k.lineOnTop([knob[0], knob[1]], [knob[0] + 5, knob[1]], TRAY_H + 7, P), { tone: "hi" }));
  return out.join("");
}

// The press: a back post on a foot, the arm over the rail, and a pressure dial on top.
function postFoot() {
  const out: string[] = [];
  const foot: Plan = { x: POST[0] - 13, y: POST[1] - 13, w: 26, d: 26, r: 3 };
  out.push(`<path class="iso-halo" d="${k.haloOf(foot, 0, 0.1, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(foot, 0, 5, P, 4, 0.6), { tone: "mid" }));
  out.push(D(k.corners(foot, 3.4).map(([x, y]) => at([x, y, 5])), { size: 0.45 }));
  out.push(S(k.cylinder(POST[0], POST[1], 6.6, 5, 3, P, 28), { tone: "mid" }));
  out.push(S(k.cylinder(POST[0], POST[1], 4.4, 8, ARM_Z - 8, P, 24), { tone: "mid", crease: "none" }));
  out.push(L([20, 38].map((z) => k.sideArc(POST[0], POST[1], 4.4, z, P, 14)).join(""), { tone: "faint" }));
  return out.join("");
}

function arm() {
  const out: string[] = [];
  const plan: Plan = { x: POST[0] - 8, y: POST[1] - 6, w: 16, d: 0 - (POST[1] - 6) + 8, r: 3 };
  out.push(S(k.slabOf(plan, ARM_Z, ARM_H, P, 5, 0.7), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 2.6), ARM_Z + ARM_H, P, 4), { tone: "faint" }));
  // Collar where the stem passes through the arm.
  out.push(S(k.cylinder(PRESS_X, 0, 4.6, ARM_Z + ARM_H, 2, P, 24), { tone: "mid" }));
  out.push(L(k.ring(PRESS_X, 0, 2.6, ARM_Z + ARM_H + 2, P, 16), { tone: "lo" }));
  out.push(D([at([POST[0] - 3, POST[1] + 1, ARM_Z + ARM_H]), at([PRESS_X, 18, ARM_Z + ARM_H])], { size: 0.45 }));
  // Thumb screw on the +x side of the arm clamp.
  const thumb: [number, number] = [POST[0] + 11, POST[1] + 4];
  out.push(S(k.slabOf({ x: POST[0] + 7.4, y: thumb[1] - 1.4, w: 3, d: 2.8, r: 0.8 }, ARM_Z + 3, 4, P, 2), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(thumb[0] + 1.6, thumb[1], 2.6, ARM_Z + 2, 6, P, 20), { tone: "mid" }));
  out.push(L(k.knurl(thumb[0] + 1.6, thumb[1], 2.6, ARM_Z + 2, ARM_Z + 8, 18, P), { tone: "lo" }));
  return out.join("");
}

// Platen and stem as one moving piece, built at the raised position.
export function platen() {
  const out: string[] = [];
  const plan: Plan = { x: PRESS_X - 12, y: -9, w: 24, d: 18, r: 2.5 };
  out.push(S(k.cylinder(PRESS_X, 0, 2.4, PLATEN_UP + PLATEN_H, STEM_LEN, P, 18), { tone: "hi", crease: "none" }));
  out.push(S(k.slabOf(plan, PLATEN_UP, PLATEN_H, P, 4, 0.6), { tone: "hi", crease: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 3), PLATEN_UP + PLATEN_H, P, 3), { tone: "faint" }));
  out.push(L(k.ring(PRESS_X, 0, 4, PLATEN_UP + PLATEN_H, P, 20), { tone: "mid" }));
  out.push(D(k.corners(plan, 2.4).map(([x, y]) => at([x, y, PLATEN_UP + PLATEN_H])), { size: 0.4, tone: "hi" }));
  return out.join("");
}

// The sheet as drawn lying on the rails, built centred on x = 0 at rest.
export function sheet() {
  const out: string[] = [];
  const plan: Plan = { x: -SHEET.w / 2, y: SHEET_Y, w: SHEET.w, d: SHEET.d, r: 1.2 };
  out.push(S(k.slabOf(plan, RAIL_Z, SHEET.h, P, 3, 0.3), { tone: "hi", crease: "lo", lit: true }));
  const z = RAIL_Z + SHEET.h;
  const photo = photoOnSheet(0, 0, z);
  out.push(L(photo.frame, { tone: "lo" }), L(photo.ridge, { tone: "mid" }), L(photo.sun, { tone: "mid" }));
  // The paid stamp: a lit ring and tick that appears once the platen lifts.
  const stamp = `<g data-stamp>${L(k.ring(-SHEET.w / 2 + 6.4, SHEET.d / 2 - 6, 3.2, z, P, 20), { tone: "lit" })}${L(k.onTop([[-SHEET.w / 2 + 4.8, SHEET.d / 2 - 6], [-SHEET.w / 2 + 6, SHEET.d / 2 - 4.8], [-SHEET.w / 2 + 8.2, SHEET.d / 2 - 7.4]], z, P), { tone: "lit" })}</g>`;
  out.push(stamp);
  return out.join("");
}

function counter() {
  const out: string[] = [];
  const [x, y] = DIAL;
  out.push(`<path class="iso-halo" d="${k.haloOf({ x: x - 9, y: y - 9, w: 18, d: 18, r: 4 }, 0, 0.1, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.cylinder(x, y, 9, 0, 3, P, 28), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, 3.2, 3, DIAL_Z - 3, P, 20), { tone: "mid", crease: "none" }));
  out.push(L(k.sideArc(x, y, 3.2, 10, P, 12), { tone: "faint" }));
  out.push(S(k.cylinder(x, y, DIAL_R, DIAL_Z, DIAL_H, P, 56, 0.8), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, DIAL_R, DIAL_TOP - 3, DIAL_TOP, 72, P, 0.3), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, DIAL_R, DIAL_TOP - 3, P, 36), { tone: "faint" }));
  out.push(L(k.ring(x, y, DIAL_R - 2, DIAL_TOP, P, 56), { tone: "lo" }));
  const ticks = k.radialTicks(x, y, DIAL_R - 2.8, COINS_MAX * 5, 5, DIAL_TOP, [1.1, 2.4], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(L(k.ring(x, y, 1.4, DIAL_TOP, P, 14), { tone: "mid" }));
  return out.join("");
}

export function needleAt(turn: number) {
  const angle = turn * Math.PI * 2;
  const [x, y] = DIAL;
  const r = DIAL_R - 4;
  return k.lineOnTop([x - Math.sin(angle) * 3, y + Math.cos(angle) * 3], [x + Math.sin(angle) * r, y - Math.cos(angle) * r], DIAL_TOP + 0.2, P);
}

// The press's pressure gauge: a small dial on the arm whose needle rides the platen.
const GAUGE: [number, number] = [PRESS_X, POST[1] + 12];
const GAUGE_R = 6;
const GAUGE_Z = ARM_Z + ARM_H;
function gauge() {
  const out: string[] = [];
  out.push(S(k.cylinder(GAUGE[0], GAUGE[1], GAUGE_R, GAUGE_Z, 3, P, 32, 0.4), { tone: "hi", crease: "lo" }));
  out.push(L(k.ring(GAUGE[0], GAUGE[1], GAUGE_R - 1.2, GAUGE_Z + 3, P, 32), { tone: "lo" }));
  const ticks = k.radialTicks(GAUGE[0], GAUGE[1], GAUGE_R - 1.6, 8, 4, GAUGE_Z + 3, [0.8, 1.6], P, -Math.PI * 0.75, Math.PI * 1.5);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(L(k.ring(GAUGE[0], GAUGE[1], 0.8, GAUGE_Z + 3, P, 10), { tone: "mid" }));
  return out.join("");
}

// turn is 0..1 over the gauge's 270° sweep.
export function gaugeNeedle(turn: number) {
  const angle = -Math.PI * 0.75 + turn * Math.PI * 1.5;
  const [x, y] = GAUGE;
  const r = GAUGE_R - 1.8;
  return k.lineOnTop([x, y], [x + Math.sin(angle) * r, y - Math.cos(angle) * r], GAUGE_Z + 3.2, P);
}

function hopperPost() {
  const out: string[] = [];
  const [x, y] = HOPPER_POST;
  const foot: Plan = { x: x - 9, y: y - 9, w: 18, d: 18, r: 2.5 };
  out.push(`<path class="iso-halo" d="${k.haloOf(foot, 0, 0.1, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(foot, 0, 4, P, 4, 0.5), { tone: "mid" }));
  out.push(D(k.corners(foot, 2.6).map(([cx, cy]) => at([cx, cy, 4])), { size: 0.4 }));
  out.push(S(k.cylinder(x, y, 3.6, 4, HOPPER_Z - 4, P, 20), { tone: "mid", crease: "none" }));
  out.push(L([14, 28].map((z) => k.sideArc(x, y, 3.6, z, P, 12)).join(""), { tone: "faint" }));
  return out.join("");
}

function hopperArm() {
  const out: string[] = [];
  const [x, y] = HOPPER_POST;
  const plan: Plan = { x: x - 6, y: y - 5, w: 12, d: COIN_AT[1] - (y - 5) + 6, r: 2.5 };
  out.push(S(k.slabOf(plan, HOPPER_Z, 7, P, 4, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 2.2), HOPPER_Z + 7, P, 3), { tone: "faint" }));
  // Nozzle hanging over the stack, with a flared lip.
  out.push(S(k.cylinder(COIN_AT[0], COIN_AT[1], 4.4, HOPPER_Z - 4, 4, P, 24), { tone: "mid", crease: "lo" }));
  out.push(S(k.cylinder(COIN_AT[0], COIN_AT[1], 5.6, HOPPER_Z - 5.2, 1.4, P, 28), { tone: "mid" }));
  out.push(L(k.ring(COIN_AT[0], COIN_AT[1], 2.6, HOPPER_Z + 7, P, 16), { tone: "lo" }));
  out.push(D([at([x, y + 2, HOPPER_Z + 7]), at([COIN_AT[0], COIN_AT[1] + 6.6 - 0.2, HOPPER_Z + 7])].slice(0, 1), { size: 0.45 }));
  return out.join("");
}

function drawer() {
  const out: string[] = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(DRAWER, 0, 0.1, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(DRAWER, 0, DRAWER_H, P, 6, 0.8), { tone: "mid" }));
  // Lid with a coin well: a rounded ring where the stack stands.
  out.push(S(k.slabOf(k.insetPlan(DRAWER, 1), DRAWER_H, 0.8, P, 6), { tone: "mid", crease: "faint" }));
  out.push(L(k.planOutline(k.insetPlan(DRAWER, 5), DRAWER_H + 0.8, P), { tone: "faint" }));
  out.push(L(k.ring(COIN_AT[0], COIN_AT[1], COIN_R + 2.4, DRAWER_H + 0.8, P, 40), { tone: "lo" }));
  out.push(D(k.corners(DRAWER, 4).map(([x, y]) => at([x, y, DRAWER_H + 0.8])), { size: 0.45 }));
  // Pull handle and a seam on the +y face, a vent pair on the +x face.
  const face = DRAWER.y + DRAWER.d;
  out.push(L(seg([DRAWER.x + 6, face, 6], [DRAWER.x + DRAWER.w - 6, face, 6]), { tone: "faint" }));
  out.push(S(k.slabOf({ x: DRAWER.x + DRAWER.w / 2 - 8, y: face - 0.2, w: 16, d: 2.6, r: 1 }, 7.6, 2.4, P, 3), { tone: "hi", crease: "lo" }));
  out.push(L(seg([DRAWER.x + DRAWER.w, DRAWER.y + 8, 5], [DRAWER.x + DRAWER.w, DRAWER.y + DRAWER.d - 8, 5]) + seg([DRAWER.x + DRAWER.w, DRAWER.y + 8, 8.4], [DRAWER.x + DRAWER.w, DRAWER.y + DRAWER.d - 8, 8.4]), { tone: "faint" }));
  // Lid and drawer feet.
  return out.join("");
}

export function coin(index: number) {
  const z = COIN_BASE + 0.8 + index * COIN_H;
  const [x, y] = COIN_AT;
  return (
    S(k.cylinder(x, y, COIN_R, z, COIN_H - 0.2, P, 28, 0.2), { tone: "hi", crease: "lo" }) +
    L(k.ring(x, y, COIN_R - 1.8, z + COIN_H - 0.2, P, 24), { tone: "lo" })
  );
}

// The falling coin: built at its drop height and moved down by translate.
export function fallingCoin() {
  const [x, y] = COIN_AT;
  return (
    S(k.cylinder(x, y, COIN_R, COIN_DROP_FROM, COIN_H - 0.2, P, 28, 0.2), { tone: "hi", crease: "lo", lit: true }) +
    L(k.ring(x, y, COIN_R - 1.8, COIN_DROP_FROM + COIN_H - 0.2, P, 24), { tone: "lit" })
  );
}

// Clip for the tray's feed slit: only the half of the sheet in front of the slit plane is visible.
export function trayClip() {
  const a = at([TRAY_FACE, -20, RAIL_Z + 0.7]);
  const b = at([TRAY_FACE, 20, RAIL_Z + 0.7]);
  const keep = at([TRAY_FACE + 30, 0, RAIL_Z + 0.7]);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  let nx = -uy;
  let ny = ux;
  if ((keep[0] - a[0]) * nx + (keep[1] - a[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  const far = 2400;
  const p = (s: number, t: number) => `${(a[0] + ux * s + nx * t).toFixed(1)} ${(a[1] + uy * s + ny * t).toFixed(1)}`;
  return `M${p(-far, 0)}L${p(far, 0)}L${p(far, far)}L${p(-far, far)}Z`;
}

// Where the sheet sits on screen for a given centre x, as a translate for the pre-built sheet.
export const sheetAt = (cx: number) => k.translateAlong(P, [cx, 0, 0]);
export const platenAt = (z: number) => k.translateAlong(P, [0, 0, z - PLATEN_UP]);
export const coinAt = (z: number) => k.translateAlong(P, [0, 0, z - COIN_DROP_FROM]);

export const ART = {
  plate: plate(),
  shelf: shelf(),
  frames: frames(),
  counter: counter(),
  hopperPost: hopperPost(),
  rails: rails(),
  tray: tray(),
  postFoot: postFoot(),
  sheet: sheet(),
  platen: platen(),
  arm: arm(),
  gauge: gauge(),
  drawer: drawer(),
  coins: Array.from({ length: COINS_MAX }, (_, index) => coin(index)),
  fallingCoin: fallingCoin(),
  hopperArm: hopperArm(),
  clip: trayClip(),
  needle: needleAt(0),
  gaugeNeedle: gaugeNeedle(0),
};
