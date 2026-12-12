// Small helpers shared by the figures' geometry modules. Each figure owns its projection, so
// everything here takes it as an argument.
import * as k from "../iso/iso-kit";
import type { Plan, Point3, Projection, SolidPaths, SolidStyle, Tone } from "../iso/iso-kit";

export { k };
export type { Plan, Point3, Projection };

export const WIDTH = 600;
export const HEIGHT = 420;

export function tools(P: Projection) {
  const at = (point: Point3) => k.iso(point, P);
  return {
    at,
    S: (paths: SolidPaths, style?: SolidStyle) => k.solidSvg(paths, style),
    L: (d: string, style?: Parameters<typeof k.lineSvg>[1]) => k.lineSvg(d, style),
    D: (points: k.Flat[], style?: { size?: number; tone?: Tone }) => k.dotsSvg(points, style),
    seg: (a: Point3, b: Point3) => k.segment(a, b, P),
    // A polyline of 3D points as one path.
    poly: (points: Point3[], closed = false) => k.pathOf(points.map(at), closed),
  };
}

export const PLATE_H = 10;
export const FOOT_H = 5;

// The surface plate every figure stands on: halo, four feet, slab, groove and corner screws.
export function plateArt(P: Projection, plate: Plan) {
  const { S, L, D, at } = tools(P);
  const out = [`<path class="iso-halo" d="${k.haloOf(plate, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  const feet = k.corners(plate, 22).sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  for (const [x, y] of feet) {
    out.push(S(k.cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(plate, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plate, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(plate, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  return out.join("");
}

// A ruler strip lying on the plate, with end dots.
export function rulerArt(P: Projection, strip: Plan) {
  const { S, L, D, at } = tools(P);
  const out = [S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" })];
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2, 3.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + strip.d / 2, 0.6]), at([strip.x + strip.w - 2, strip.y + strip.d / 2, 0.6])], { size: 0.45 }));
  return out.join("");
}

export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const span = (u: number, from: number, to: number) => clamp((u - from) / (to - from));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const wrap = (clock: number, length: number) => ((clock % length) + length) % length;
