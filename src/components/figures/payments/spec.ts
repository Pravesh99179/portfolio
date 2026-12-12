// Razorpay website and brand cover: a counter payment terminal. A card is swiped across the
// top, the terminal reads and authorises it, the lamps go through their states, a tick shows
// on the display and the receipt rises out of the slot.
import { HEIGHT, WIDTH, ease, k, mix, plateArt, span, tools, wrap, type Plan } from "../draw";
import type { CoverSpec } from "../CoverStage";

const PLATE: Plan = { x: -116, y: -66, w: 236, d: 130, r: 8 };
const DOCK: Plan = { x: -46, y: -42, w: 118, d: 86, r: 5 };
const DOCK_H = 5;
const BODY: Plan = { x: -36, y: -34, w: 98, d: 66, r: 7 };
const BODY_Z = DOCK_H;
const BODY_H = 24;
const TOP = BODY_Z + BODY_H;
const SCREEN: Plan = { x: -26, y: -27, w: 56, d: 28, r: 3 };
const CHANNEL_X = 46; // centre line of the card channel
const CARD = { w: 18, d: 28, h: 1.4 };
const CARD_OUT = 54;
const CARD_IN = -12;
const SLOT_Y = -29;
const CYCLE = 7;

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -15, 0), [BODY.x, SLOT_Y, TOP + 34], [CHANNEL_X, CARD_OUT + 14, TOP + 2]],
  WIDTH,
  HEIGHT,
  { pad: 34, azimuth: 42 },
);
const { S, L, D, at, seg } = tools(P);

function plate() {
  const out: string[] = [plateArt(P, PLATE)];
  return out.join("");
}

function dock() {
  const out: string[] = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(DOCK, 0, DOCK_H, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(DOCK, 0, DOCK_H, P, 5, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(DOCK, 3), DOCK_H, P, 4), { tone: "faint" }));
  out.push(D(k.corners(DOCK, 5).map(([x, y]) => at([x, y, DOCK_H])), { size: 0.45 }));
  // Label plate with three rules on the dock's front edge.
  const label: Plan = { x: -30, y: DOCK.y + DOCK.d - 11, w: 50, d: 7, r: 1.2 };
  out.push(S(k.slabOf(label, DOCK_H, 0.6, P, 3), { tone: "lo", crease: "none" }));
  out.push(
    L(k.lineOnTop([label.x + 4, label.y + 2.2], [label.x + label.w - 4, label.y + 2.2], DOCK_H + 0.6, P), { tone: "faint", free: true }),
    L(k.lineOnTop([label.x + 4, label.y + 4.2], [label.x + label.w - 12, label.y + 4.2], DOCK_H + 0.6, P), { tone: "faint", free: true }),
  );
  return out.join("");
}

// The receipt strip stands behind the body, so the body's top face covers its lower end.
const STRIP = { x: -18, w: 26, h: 34 };
function receipt() {
  const out: string[] = [];
  out.push(S(k.slabOf({ x: STRIP.x, y: SLOT_Y - 0.4, w: STRIP.w, d: 0.9, r: 0.3 }, TOP - 2, STRIP.h, P, 2), { tone: "hi", crease: "lo", lit: true }));
  const face = SLOT_Y + 0.5;
  for (let row = 0; row < 5; row++) {
    const z = TOP + 6 + row * 5.4;
    const length = [18, 12, 20, 9, 15][row];
    out.push(L(seg([STRIP.x + 3, face, z], [STRIP.x + 3 + length, face, z]), { tone: row === 0 ? "mid" : "lo", free: true }));
  }
  out.push(L(seg([STRIP.x, face, TOP + 2], [STRIP.x + STRIP.w, face, TOP + 2]), { tone: "faint" }));
  return out.join("");
}

function body() {
  const out: string[] = [];
  out.push(S(k.slabOf(BODY, BODY_Z, BODY_H, P, 6, 0.9), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BODY, 3), TOP, P, 5), { tone: "faint" }));
  // Receipt slot and paper-edge cutter at the back.
  out.push(S(k.slabOf({ x: STRIP.x - 3, y: SLOT_Y - 3, w: STRIP.w + 6, d: 5, r: 1.2 }, TOP, 0.8, P, 2), { tone: "lo", crease: "none" }));
  // Display recess with the amount.
  out.push(S(k.slabOf(SCREEN, TOP, 0.8, P, 4), { tone: "lo", crease: "faint" }));
  out.push(L(k.planOutline(k.insetPlan(SCREEN, 2.4), TOP + 0.8, P, 3), { tone: "faint" }));
  out.push(k.faceTextSvg(k.topMatrix([SCREEN.x + 6, SCREEN.y + 12], TOP + 0.8, P, "x"), "1,499", { size: 8, tone: "hi" }));
  out.push(L(k.lineOnTop([SCREEN.x + 6, SCREEN.y + 19], [SCREEN.x + 30, SCREEN.y + 19], TOP + 0.8, P), { tone: "lo", free: true }));
  // Keypad: twelve keys in a 3 x 4 grid.
  const keys: string[] = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      keys.push(S(k.slabOf({ x: -26 + col * 11, y: 9.4 + row * 5.6, w: 8.6, d: 4.2, r: 1 }, TOP, 1.8, P, 2, 0.2), { tone: "mid", crease: "faint" }));
    }
  }
  out.push(keys.join(""));
  // Card channel: two rails and a floor line, plus the rest the card waits on.
  for (const dx of [-11, 11]) {
    out.push(S(k.slabOf({ x: CHANNEL_X + dx - 1.4, y: -22, w: 2.8, d: 50, r: 0.8 }, TOP, 2, P, 2, 0.2), { tone: "mid", crease: "none" }));
  }
  out.push(S(k.slabOf({ x: CHANNEL_X - 10, y: 28, w: 20, d: 30, r: 2 }, TOP - 2, 2, P, 3, 0.3), { tone: "mid" }));
  out.push(L(k.lineOnTop([CHANNEL_X - 9, 40], [CHANNEL_X + 9, 40], TOP, P), { tone: "faint" }));
  // Vent slots on the +x face and feet under the front corners.
  const slots = k.sideTicks(BODY.y + 12, BODY.y + BODY.d - 12, 5, 99, BODY.x + BODY.w, BODY_Z + 18, [7, 7], P, "y");
  out.push(L(slots.minor, { tone: "faint" }));
  return out.join("");
}

function lamps() {
  return [0, 1, 2]
    .map((index) => S(k.cylinder(-22 + index * 9, 4.6, 2.2, TOP, 2, P, 16, 0.2), { tone: "hi", crease: "lo", className: "lamp" }))
    .join("");
}

// Tick and dots on the display, toggled by state.
function check() {
  const z = TOP + 0.8;
  return L(k.onTop([[SCREEN.x + 38, SCREEN.y + 14], [SCREEN.x + 42, SCREEN.y + 19], [SCREEN.x + 50, SCREEN.y + 8]], z, P), { tone: "lit" });
}
function dots() {
  const z = TOP + 0.8;
  return D([0, 1, 2].map((i) => at([SCREEN.x + 40 + i * 4, SCREEN.y + 15, z])), { size: 1.1, tone: "hi" });
}

// The card, built centred on the channel at its start.
function card() {
  const out: string[] = [];
  const plan: Plan = { x: CHANNEL_X - CARD.w / 2, y: -CARD.d / 2, w: CARD.w, d: CARD.d, r: 2 };
  out.push(S(k.slabOf(plan, TOP, CARD.h, P, 3, 0.2), { tone: "hi", crease: "lo", lit: true }));
  const z = TOP + CARD.h;
  out.push(L(k.lineOnTop([CHANNEL_X - 7, -CARD.d / 2 + 6], [CHANNEL_X + 7, -CARD.d / 2 + 6], z, P), { tone: "mid" }));
  out.push(L(k.planOutline({ x: CHANNEL_X - 6.4, y: CARD.d / 2 - 11, w: 6, d: 5, r: 1 }, z, P, 2), { tone: "mid" }));
  out.push(L(k.lineOnTop([CHANNEL_X + 1, CARD.d / 2 - 8.4], [CHANNEL_X + 6.4, CARD.d / 2 - 8.4], z, P), { tone: "lo", free: true }));
  return out.join("");
}

interface State {
  card: number;
  lamps: [boolean, boolean, boolean];
  dots: number;
  check: boolean;
  receipt: number;
  stage: string;
}

function at_(clock: number): State {
  const u = wrap(clock, CYCLE) / CYCLE;
  const insert = ease(span(u, 0.12, 0.38));
  const withdraw = ease(span(u, 0.86, 0.98));
  const cardY = mix(CARD_OUT, CARD_IN, insert);
  const y = u < 0.86 ? cardY : mix(CARD_IN, CARD_OUT, withdraw);
  const reading = u >= 0.38 && u < 0.5;
  const authorising = u >= 0.5 && u < 0.66;
  const approved = u >= 0.66 && u < 0.97;
  const rise = ease(span(u, 0.7, 0.86)) * (1 - ease(span(u, 0.94, 1)));
  const stage = u < 0.12 ? "ready" : u < 0.38 ? "swipe" : reading ? "reading" : authorising ? "authorising" : approved ? "approved" : "ready";
  return {
    card: y,
    lamps: [u >= 0.3 && u < 0.97, authorising || (u >= 0.4 && u < 0.5), approved],
    dots: authorising ? 1 : reading ? 0.4 : 0,
    check: approved,
    receipt: rise,
    stage,
  };
}

export const spec: CoverSpec<State> = {
  width: WIDTH,
  height: HEIGHT,
  cycle: CYCLE,
  still: CYCLE * 0.78,
  layers: [
    { id: "plate", html: plate() },
    { id: "dock", html: dock() },
    { id: "receipt", html: receipt() },
    { id: "body", html: body() },
    { id: "lamps", html: lamps() },
    { id: "check", html: check() },
    { id: "dots", html: dots() },
    { id: "card", html: card() },
  ],
  at: at_,
  apply(get, s) {
    get("card")?.setAttribute("transform", k.translateAlong(P, [0, s.card, 0]));
    get("receipt")?.setAttribute("transform", k.translateAlong(P, [0, 0, -STRIP.h + 6 + (STRIP.h - 6) * s.receipt]));
    get("check")?.setAttribute("opacity", s.check ? "1" : "0");
    get("dots")?.setAttribute("opacity", String(s.dots));
    get("lamps")?.querySelectorAll(".lamp").forEach((lamp, index) => lamp.toggleAttribute("data-lit", s.lamps[index]));
  },
  hud: (s) => [s.stage, s.receipt > 0.05 ? "receipt" : "terminal"],
};
