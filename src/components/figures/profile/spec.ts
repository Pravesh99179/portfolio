// Profile versioning cover: a rack of AI-profile cartridges and a picker that rolls the active
// slot back to an earlier one. Each cartridge is a version; the lifted one is in use.
import { HEIGHT, WIDTH, ease, k, mix, plateArt, rulerArt, span, tools, wrap, type Plan } from "../draw";
import type { CoverSpec } from "../CoverStage";

const PLATE: Plan = { x: -130, y: -62, w: 260, d: 124, r: 8 };
const N = 5;
const CART = { w: 24, d: 34, h: 40, z: 4 };
const CART_X = (index: number) => -88 + index * 38; // left edge
const RAISE = 14;
const RAIL_Y = 31;
const TARGETS = [2, 4, 1, 3, 0]; // the tour restores these versions in turn
const CYCLE = 7;

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -15, 0), [CART_X(0), -17, CART.z + CART.h + RAISE], [CART_X(N - 1) + CART.w, 17, CART.z + CART.h + RAISE]],
  WIDTH,
  HEIGHT,
  { pad: 34, azimuth: 42 },
);
const { S, L, D, at, seg } = tools(P);

function rack() {
  const out: string[] = [];
  const base: Plan = { x: -102, y: -26, w: 204, d: 52, r: 4 };
  out.push(`<path class="iso-halo" d="${k.haloOf(base, 0, 4, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(base, 0, CART.z, P, 5, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(base, 3), CART.z, P, 4), { tone: "faint" }));
  out.push(D(k.corners(base, 4).map(([x, y]) => at([x, y, CART.z])), { size: 0.45 }));
  // Back wall with a row of vent slots and a rail along its top.
  const wall: Plan = { x: -102, y: -30, w: 204, d: 5, r: 1.5 };
  out.push(S(k.slabOf(wall, 0, 56, P, 3, 0.5), { tone: "mid" }));
  const slots = k.topTicks(wall.x + 8, wall.x + wall.w - 8, 6, 99, wall.y + 1.2, 56, [2.6, 2.6], P);
  out.push(L(slots.minor, { tone: "lo" }));
  out.push(D([at([wall.x + 3, wall.y + 2.5, 56]), at([wall.x + wall.w - 3, wall.y + 2.5, 56])], { size: 0.45 }));
  // Front lip with five status lamps.
  const lip: Plan = { x: -102, y: 19, w: 204, d: 7, r: 2 };
  out.push(S(k.slabOf(lip, 0, 8, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.lineOnTop([lip.x + 3, lip.y + 1.6], [lip.x + lip.w - 3, lip.y + 1.6], 8, P), { tone: "faint" }));
  return out.join("");
}

function lamps() {
  return Array.from({ length: N }, (_, index) => S(k.cylinder(CART_X(index) + CART.w / 2, 22.6, 2.4, 8, 1.8, P, 16, 0.2), { tone: "hi", crease: "lo" })).join("");
}

// Cartridge i, built at rest and lifted by translate.
function cartridge(index: number) {
  const x = CART_X(index);
  const y = -CART.d / 2;
  const out: string[] = [];
  const plan: Plan = { x, y, w: CART.w, d: CART.d, r: 2.4 };
  out.push(S(k.slabOf(plan, CART.z, CART.h, P, 4, 0.7), { tone: "hi", crease: "lo", className: "cart" }));
  // Top face: version number, grip notch and screws.
  const top = CART.z + CART.h;
  out.push(k.faceTextSvg(k.topMatrix([x + 5, y + 10], top, P, "x"), `v${index + 1}`, { size: 7, tone: "mid" }));
  out.push(L(k.planOutline({ x: x + 4, y: y + 18, w: CART.w - 8, d: 9, r: 2 }, top, P, 3), { tone: "faint" }));
  out.push(D([at([x + 3.2, y + 3.2, top]), at([x + CART.w - 3.2, y + 3.2, top]), at([x + 3.2, y + CART.d - 3.2, top]), at([x + CART.w - 3.2, y + CART.d - 3.2, top])], { size: 0.45 }));
  // +y face: a data window with three bars of different lengths, and a grip bar the claw hooks.
  const face = y + CART.d;
  const z0 = CART.z;
  out.push(L(k.sideTicks(x + 4, x + CART.w - 4, 4, 99, face, z0 + 30, [2, 2], P).minor, { tone: "lo" }));
  const bars = [0.9, 0.62, 0.38].map((share, row) => seg([x + 4, face, z0 + 24 - row * 5], [x + 4 + (CART.w - 8) * share, face, z0 + 24 - row * 5]));
  out.push(L(bars.join(""), { tone: "mid" }));
  out.push(S(k.slabOf({ x: x + 5, y: face - 0.2, w: CART.w - 10, d: 2.2, r: 0.6 }, z0 + 31, 3, P, 2), { tone: "mid", crease: "lo" }));
  out.push(L(seg([x, face, z0 + 8], [x + CART.w, face, z0 + 8]), { tone: "faint" }));
  out.push(D([at([x + CART.w / 2, face, z0 + 4])], { size: 0.6, tone: "hi" }));
  return out.join("");
}

function rail() {
  const out: string[] = [];
  const bar: Plan = { x: -110, y: RAIL_Y - 3, w: 220, d: 6, r: 1.5 };
  out.push(S(k.slabOf(bar, 0, 3, P, 3, 0.4), { tone: "mid" }));
  out.push(L(k.lineOnTop([bar.x + 3, RAIL_Y], [bar.x + bar.w - 3, RAIL_Y], 3, P), { tone: "faint" }));
  out.push(D([at([bar.x + 5, RAIL_Y, 3]), at([bar.x + bar.w - 5, RAIL_Y, 3])], { size: 0.45 }));
  out.push(rulerArt(P, { x: -100, y: 46, w: 200, d: 7, r: 1 }));
  return out.join("");
}

// Carriage built centred on x = 0, and a claw that hooks under the grip bar.
function carriage() {
  const out: string[] = [];
  const plan: Plan = { x: -12, y: RAIL_Y - 5, w: 24, d: 10, r: 2 };
  out.push(`<path class="iso-halo" d="${k.haloOf(k.insetPlan(plan, 2), 3, 0.1, P)}" style="filter:blur(3px)"/>`);
  out.push(S(k.slabOf(plan, 3, 8, P, 3, 0.5), { tone: "hi", crease: "lo", lit: true }));
  out.push(D([-8, 8].map((x) => at([x, RAIL_Y, 11])), { size: 0.45, tone: "hi" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 2.4), 11, P, 2), { tone: "faint" }));
  return out.join("");
}

const CLAW_Z = CART.z + 27;
function claw() {
  const out: string[] = [];
  out.push(S(k.slabOf({ x: -3, y: 20.4, w: 6, d: RAIL_Y - 5 - 20.4 + 1, r: 1 }, CLAW_Z - 2.4, 2.4, P, 2), { tone: "hi", crease: "lo", lit: true }));
  out.push(S(k.slabOf({ x: -8, y: 19.2, w: 16, d: 2.6, r: 0.8 }, CLAW_Z - 2.4, 5.4, P, 2), { tone: "hi", crease: "lo", lit: true }));
  out.push(S(k.slabOf({ x: -3, y: RAIL_Y - 5, w: 6, d: 2.4, r: 0.6 }, CLAW_Z - 2.4, CART.z + 38 - CLAW_Z + 2.4, P, 2), { tone: "hi", crease: "lo", lit: true }));
  return out.join("");
}

const centre = (index: number) => CART_X(index) + CART.w / 2;

interface State {
  carriage: number;
  claw: number;
  lifts: number[];
  active: number;
  left: string;
}

function at_(clock: number): State {
  const t = wrap(clock, CYCLE * N) / CYCLE;
  const m = Math.floor(t) % N;
  const u = t - Math.floor(t);
  const to = TARGETS[m];
  const from = TARGETS[(m + N - 1) % N];
  const travel = ease(span(u, 0, 0.36));
  const swap = ease(span(u, 0.42, 0.68));
  const release = ease(span(u, 0.74, 0.9));
  const lifts = Array.from({ length: N }, (_, index) => (index === to ? RAISE * swap : index === from ? RAISE * (1 - swap) : 0));
  const claw = RAISE * swap * (1 - release);
  const left = u < 0.4 ? `seeking v${to + 1}` : u < 0.7 ? `restoring v${to + 1}` : "rolled back";
  return { carriage: mix(centre(from), centre(to), travel), claw, lifts, active: u >= 0.55 ? to : from, left };
}

const move = (z: number) => k.translateAlong(P, [0, 0, z]);
const slide = (x: number, z = 0) => k.translateAlong(P, [x, 0, z]);

export const spec: CoverSpec<State> = {
  width: WIDTH,
  height: HEIGHT,
  cycle: CYCLE,
  still: CYCLE * 0.58,
  layers: [
    { id: "plate", html: plateArt(P, PLATE) },
    { id: "rack", html: rack() },
    ...Array.from({ length: N }, (_, index) => ({ id: `cart${index}`, html: cartridge(index) })),
    { id: "lamps", html: lamps() },
    { id: "rail", html: rail() },
    { id: "carriage", html: carriage() },
    { id: "claw", html: claw() },
  ],
  at: at_,
  apply(get, s) {
    get("carriage")?.setAttribute("transform", slide(s.carriage));
    get("claw")?.setAttribute("transform", slide(s.carriage, s.claw));
    s.lifts.forEach((z, index) => {
      get(`cart${index}`)?.setAttribute("transform", move(z));
      get(`cart${index}`)?.querySelector(".cart")?.toggleAttribute("data-lit", index === s.active);
    });
    get("lamps")?.querySelectorAll(".iso-solid").forEach((lamp, index) => lamp.toggleAttribute("data-lit", index === s.active));
  },
  hud: (s) => [s.left, `v${s.active + 1} active`],
};

