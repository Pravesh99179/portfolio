// Landing pages cover: a gantry lifts page sections from a shelf and stacks them in a window
// frame, one at a time, until the page is complete and the publish lamp lights.
import { HEIGHT, WIDTH, ease, k, mix, plateArt, rulerArt, span, tools, wrap, type Plan } from "../draw";
import type { CoverSpec } from "../CoverStage";

const PLATE: Plan = { x: -146, y: -62, w: 292, d: 112, r: 8 };
const BLOCK = { w: 30, d: 24 };
const HEIGHTS = [12, 8, 8, 7, 5]; // hero, features, proof, call to action, footer
const N = HEIGHTS.length;
const ROW_Y = -14;
const SLOT_X = (index: number) => -104 + index * 36; // block centre on the shelf
const COL_X = 86; // centre of the window frame
const SHELF_Z = 3;
const BASE_Z = 4;
const BEAM_Z = 84;
const POST_X = [-130, 130];
const BEAM_Y = -38;
const CABLE_TOP = 78;
const CARRY_Z = 70; // height of the clamp plate while travelling
const CYCLE = 21;
const WINDOW = 3.2; // seconds per section
const START = 0.6;
const PUBLISH = START + N * WINDOW + 0.4;

const below = (index: number) => HEIGHTS.slice(0, index).reduce((a, b) => a + b, 0);
const topOf = (index: number) => BASE_Z + below(index) + HEIGHTS[index];

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -15, 0), [POST_X[0], BEAM_Y, BEAM_Z + 12], [POST_X[1], BEAM_Y, BEAM_Z + 12], [COL_X, -33, 64]],
  WIDTH,
  HEIGHT,
  { pad: 30, azimuth: 42 },
);
const { S, L, D, at, seg } = tools(P);

function shelf() {
  const out: string[] = [];
  const plan: Plan = { x: -124, y: -32, w: 150, d: 36, r: 3 };
  out.push(`<path class="iso-halo" d="${k.haloOf(plan, 0, SHELF_Z, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(plan, 0, SHELF_Z, P, 5, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 3), SHELF_Z, P, 4), { tone: "faint" }));
  // Slot marks the blocks rest on.
  for (let index = 0; index < N; index++) {
    out.push(L(k.planOutline({ x: SLOT_X(index) - BLOCK.w / 2 - 1, y: ROW_Y - BLOCK.d / 2 - 1, w: BLOCK.w + 2, d: BLOCK.d + 2, r: 2 }, SHELF_Z, P, 3), { tone: "lo" }));
  }
  out.push(D(k.corners(plan, 3.4).map(([x, y]) => at([x, y, SHELF_Z])), { size: 0.45 }));
  return out.join("");
}

// The window frame: a base, a back panel and a title bar with three dots and a publish lamp.
function frameBack() {
  const out: string[] = [];
  const base: Plan = { x: COL_X - 24, y: -33, w: 48, d: 38, r: 3 };
  out.push(`<path class="iso-halo" d="${k.haloOf(base, 0, BASE_Z, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(base, 0, BASE_Z, P, 4, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(base, 3), BASE_Z, P, 3), { tone: "faint" }));
  const panel: Plan = { x: COL_X - 24, y: -33, w: 48, d: 3, r: 1 };
  out.push(S(k.slabOf(panel, BASE_Z, 62, P, 2, 0.5), { tone: "mid" }));
  const face = panel.y + panel.d;
  out.push(L(seg([panel.x, face, BASE_Z + 54], [panel.x + panel.w, face, BASE_Z + 54]), { tone: "faint" }));
  out.push(D([5, 9, 13].map((dx) => at([panel.x + dx, face, BASE_Z + 58])), { size: 0.7, tone: "hi" }));
  out.push(L(seg([panel.x + 20, face, BASE_Z + 58], [panel.x + panel.w - 12, face, BASE_Z + 58]), { tone: "lo" }));
  return out.join("");
}
function lamp() {
  return S(k.cylinder(COL_X + 16, -29.6, 2.4, BASE_Z + 56, 1.6, P, 16, 0.2), { tone: "hi", crease: "lo" });
}

// A section block built at the origin, resting on the shelf.
function block(index: number) {
  const h = HEIGHTS[index];
  const top = SHELF_Z + h;
  const out: string[] = [];
  const plan: Plan = { x: -BLOCK.w / 2, y: -BLOCK.d / 2, w: BLOCK.w, d: BLOCK.d, r: 1.6 };
  out.push(S(k.slabOf(plan, SHELF_Z, h, P, 3, 0.4), { tone: "hi", crease: "lo", className: "block" }));
  const bar = (x0: number, y0: number, x1: number, tone: "lo" | "mid" = "lo") => L(k.lineOnTop([x0, y0], [x1, y0], top, P), { tone });
  const box = (x: number, y: number, w: number, d: number, r = 1) => L(k.planOutline({ x, y, w, d, r }, top, P, 2), { tone: "mid" });
  if (index === 0) {
    // Hero: headline, two text lines and a button.
    out.push(bar(-12, -8, 10, "mid"), bar(-12, -5, 12), bar(-12, -2.6, 6), box(-12, 3, 9, 4.4, 2), box(3, -9, 9, 9, 1));
  } else if (index === 1) {
    // Features: three cards.
    for (const x of [-12, -3.6, 4.8]) out.push(box(x, -6, 7, 11, 1), bar(x + 1.4, -3, x + 5.6));
  } else if (index === 2) {
    // Proof: a row of avatar dots with a quote line.
    out.push(D([-10, -5, 0, 5, 10].map((x) => at([x, -3, top])), { size: 1.2, tone: "mid" }), bar(-11, 4, 11), bar(-11, 7, 4));
  } else if (index === 3) {
    // Call to action: a headline and a wide button.
    out.push(bar(-10, -5, 10, "mid"), box(-7, 0, 14, 5.4, 2.6));
  } else {
    // Footer: link columns.
    for (const x of [-12, -3, 6]) out.push(bar(x, -3, x + 6), bar(x, 0, x + 5), bar(x, 3, x + 6));
  }
  return out.join("");
}

function posts() {
  const out: string[] = [];
  for (const x of POST_X) {
    const foot: Plan = { x: x - 8, y: BEAM_Y - 8, w: 16, d: 16, r: 2.5 };
    out.push(S(k.slabOf(foot, 0, 4, P, 4, 0.5), { tone: "mid" }));
    out.push(D(k.corners(foot, 2.6).map(([cx, cy]) => at([cx, cy, 4])), { size: 0.4 }));
    out.push(S(k.cylinder(x, BEAM_Y, 4, 4, BEAM_Z - 4, P, 20), { tone: "mid", crease: "none" }));
    out.push(L([20, 44, 66].map((z) => k.sideArc(x, BEAM_Y, 4, z, P, 12)).join(""), { tone: "faint" }));
  }
  return out.join("");
}
function beam() {
  const out: string[] = [];
  const plan: Plan = { x: POST_X[0] - 7, y: BEAM_Y - 4, w: POST_X[1] - POST_X[0] + 14, d: 8, r: 2 };
  out.push(S(k.slabOf(plan, BEAM_Z, 8, P, 3, 0.5), { tone: "mid" }));
  const ticks = k.topTicks(plan.x + 8, plan.x + plan.w - 8, 8, 5, plan.y + 1.2, BEAM_Z + 8, [1.8, 3], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  return out.join("");
}
// Trolley and arm, built at x = 0.
function trolley() {
  const out: string[] = [];
  out.push(S(k.slabOf({ x: -9, y: BEAM_Y - 6, w: 18, d: 12, r: 2 }, BEAM_Z - 6, 18, P, 3, 0.5), { tone: "hi", crease: "lo", lit: true }));
  out.push(S(k.slabOf({ x: -5, y: BEAM_Y + 4, w: 10, d: ROW_Y - BEAM_Y - 4 + 5, r: 1.6 }, CABLE_TOP - 4, 6, P, 3, 0.4), { tone: "hi", crease: "lo", lit: true }));
  out.push(D([at([0, BEAM_Y, BEAM_Z + 12]), at([0, ROW_Y, CABLE_TOP + 2])], { size: 0.45, tone: "hi" }));
  return out.join("");
}
// Clamp plate: thin top plate with two jaws that fall either side of a block.
function hook() {
  const out: string[] = [];
  out.push(S(k.slabOf({ x: -8, y: ROW_Y - 7, w: 16, d: 14, r: 1.6 }, 0, 2.4, P, 3, 0.3), { tone: "hi", crease: "lo", lit: true }));
  out.push(D([at([-4, ROW_Y, 2.4]), at([4, ROW_Y, 2.4])], { size: 0.4, tone: "hi" }));
  return out.join("");
}
const cable = (hookZ: number) => k.segment([0, ROW_Y, CABLE_TOP - 4], [0, ROW_Y, hookZ + 2.4], P);

interface Piece {
  dx: number;
  dz: number;
  alpha: number;
}
interface State {
  trolley: number;
  hookZ: number;
  carrying: number; // index of the carried block, or -1
  pieces: Piece[];
  placed: number;
  live: boolean;
  fade: number;
}

function at_(clock: number): State {
  const t = wrap(clock, CYCLE);
  let trolley = COL_X;
  let hookZ = CARRY_Z;
  let carrying = -1;
  let placed = 0;
  const pieces: Piece[] = [];
  const fade = 1 - ease(span(t, CYCLE - 1.4, CYCLE - 0.2));
  for (let index = 0; index < N; index++) {
    const u = (t - (START + index * WINDOW)) / WINDOW;
    const slot = SLOT_X(index);
    const shelfTop = SHELF_Z + HEIGHTS[index];
    const carryHook = CARRY_Z;
    const stackTop = topOf(index);
    let dx = 0;
    let dz = 0;
    if (u >= 1) {
      placed++;
      dx = COL_X - slot;
      dz = BASE_Z + below(index) - SHELF_Z;
    } else if (u >= 0) {
      if (u < 0.26) {
        trolley = mix(COL_X, slot, ease(span(u, 0, 0.26)));
        hookZ = carryHook;
      } else if (u < 0.4) {
        trolley = slot;
        hookZ = mix(carryHook, shelfTop, ease(span(u, 0.26, 0.4)));
      } else if (u < 0.54) {
        trolley = slot;
        hookZ = mix(shelfTop, carryHook, ease(span(u, 0.4, 0.54)));
        carrying = index;
      } else if (u < 0.8) {
        trolley = mix(slot, COL_X, ease(span(u, 0.54, 0.8)));
        hookZ = carryHook;
        carrying = index;
      } else if (u < 0.92) {
        trolley = COL_X;
        hookZ = mix(carryHook, stackTop, ease(span(u, 0.8, 0.92)));
        carrying = index;
      } else {
        trolley = COL_X;
        hookZ = mix(stackTop, carryHook, ease(span(u, 0.92, 1)));
      }
      if (carrying === index) {
        dx = trolley - slot;
        dz = hookZ - shelfTop;
      } else if (u >= 0.92) {
        dx = COL_X - slot;
        dz = BASE_Z + below(index) - SHELF_Z;
        if (u >= 0.92) placed = Math.max(placed, index + 1);
      }
    }
    pieces.push({ dx, dz, alpha: fade });
  }
  if (t >= START + N * WINDOW) {
    trolley = COL_X;
    hookZ = CARRY_Z;
  }
  return { trolley, hookZ, carrying, pieces, placed: Math.min(N, placed), live: t >= PUBLISH && t < CYCLE - 1.2, fade };
}

const move = (x: number, z = 0) => k.translateAlong(P, [x, 0, z]);

export const spec: CoverSpec<State> = {
  width: WIDTH,
  height: HEIGHT,
  cycle: CYCLE,
  still: START + 2 * WINDOW + 1.9,
  layers: [
    { id: "plate", html: plateArt(P, PLATE) + rulerArt(P, { x: -110, y: 34, w: 150, d: 7, r: 1 }) },
    { id: "shelf", html: shelf() },
    { id: "frameBack", html: frameBack() },
    { id: "lamp", html: lamp() },
    ...Array.from({ length: N }, (_, index) => ({ id: `block${index}`, html: block(index) })),
    { id: "posts", html: posts() },
    { id: "beam", html: beam() },
    { id: "trolley", html: trolley() },
    { id: "cable", html: `<path class="iso-line" data-tone="mid" d="${cable(CARRY_Z)}"/>` },
    { id: "hook", html: hook() },
  ],
  at: at_,
  apply(get, s) {
    s.pieces.forEach((piece, index) => {
      const el = get(`block${index}`);
      if (!el) return;
      el.setAttribute("transform", k.translateAlong(P, [SLOT_X(index) + piece.dx, ROW_Y, piece.dz]));
      el.setAttribute("opacity", String(piece.alpha));
      el.querySelector(".block")?.toggleAttribute("data-lit", s.carrying === index);
    });
    get("trolley")?.setAttribute("transform", move(s.trolley));
    get("hook")?.setAttribute("transform", move(s.trolley, s.hookZ));
    get("cable")?.querySelector("path")?.setAttribute("d", k.segment([s.trolley, ROW_Y, CABLE_TOP - 4], [s.trolley, ROW_Y, s.hookZ + 2.4], P));
    get("lamp")?.querySelector(".iso-solid")?.toggleAttribute("data-lit", s.live);
  },
  hud: (s) => [`${s.placed} / ${N} sections`, s.live ? "published" : "assembling"],
};
