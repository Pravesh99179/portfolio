// One-click cull and edit cover: a shoot of photo cards rides a belt. One press of the big
// button starts it; a pusher culls the rejects into a bin and an edit gate finishes the rest.
import { HEIGHT, WIDTH, ease, k, mix, plateArt, span, tools, wrap, type Plan } from "../draw";
import type { CoverSpec } from "../CoverStage";

const PLATE: Plan = { x: -140, y: -62, w: 292, d: 124, r: 8 };
const BELT: Plan = { x: -122, y: -16, w: 232, d: 32, r: 3 };
const BELT_Z = 5;
const CARD = { w: 14, d: 18, h: 1.2 };
const GATE_X = 5;
const EDIT_X = 64;
const TRAY: Plan = { x: 112, y: -21, w: 40, d: 42, r: 3 };
const BIN: Plan = { x: -14, y: 25, w: 38, d: 28, r: 3 };
const START_X = -112;
const SPEED = 30; // belt speed, units per second
const SHOOT = 6; // cards in the shoot
const GAP = 1.5; // seconds between cards
const FIRST = 1.1; // seconds after the click before the first card
const CYCLE = 19;
const REJECTS = (index: number) => index % 3 === 1; // two of six are culled
const PUSH = 36;

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -15, 0), [GATE_X, 22, 42], [EDIT_X, -22, 36], [TRAY.x + TRAY.w, 0, 12]],
  WIDTH,
  HEIGHT,
  { pad: 34, azimuth: 42 },
);
const { S, L, D, at, seg } = tools(P);

function belt() {
  const out: string[] = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(BELT, 0, 5, P)}" style="filter:blur(4px)"/>`);
  // Rollers at both ends, then the belt body with cross ribs.
  for (const x of [BELT.x - 5, BELT.x + BELT.w - 3]) {
    out.push(S(k.slabOf({ x, y: BELT.y - 2, w: 8, d: BELT.d + 4, r: 3.4 }, 0, 6.6, P, 5, 0.5), { tone: "lo" }));
  }
  out.push(S(k.slabOf(BELT, 0, BELT_Z, P, 5, 0.5), { tone: "mid" }));
  const ribs = k.topTicks(BELT.x + 6, BELT.x + BELT.w - 6, 8, 99, BELT.y + 3, BELT_Z, [BELT.d - 6, BELT.d - 6], P);
  out.push(L(ribs.minor, { tone: "faint" }));
  out.push(L(k.lineOnTop([BELT.x + 2, 0], [BELT.x + BELT.w - 2, 0], BELT_Z, P), { tone: "faint" }));
  return out.join("");
}

// Guide walls: the back one is whole, the front one stops short of the cull gate.
function guideBack() {
  const wall: Plan = { x: BELT.x, y: BELT.y - 4, w: BELT.w, d: 4, r: 1 };
  return S(k.slabOf(wall, 0, 12, P, 3, 0.4), { tone: "mid" }) + D([-100, 0, 100].map((x) => at([x, wall.y + 2, 12])), { size: 0.4 });
}
function guideFront() {
  const out: string[] = [];
  for (const [from, to] of [[BELT.x, -22], [32, BELT.x + BELT.w]]) {
    out.push(S(k.slabOf({ x: from, y: BELT.y + BELT.d, w: to - from, d: 4, r: 1 }, 0, 12, P, 3, 0.4), { tone: "mid" }));
    out.push(D([from + 6, to - 6].map((x) => at([x, BELT.y + BELT.d + 2, 12])), { size: 0.4 }));
  }
  return out.join("");
}

// An arch over the belt: two posts and a cross bar.
function post(x: number, y: number, top: number) {
  return S(k.cylinder(x, y, 3.4, 0, top, P, 18), { tone: "mid", crease: "none" }) + L(k.sideArc(x, y, 3.4, top * 0.45, P, 10), { tone: "faint" });
}
const gateBar: Plan = { x: GATE_X - 6, y: -26, w: 12, d: 52, r: 2 };
const editBar: Plan = { x: EDIT_X - 8, y: -26, w: 16, d: 52, r: 2 };

function archBack() {
  return post(GATE_X, -22, 38) + post(EDIT_X, -22, 32);
}
function archFront() {
  const out: string[] = [post(GATE_X, 22, 38), post(EDIT_X, 22, 32)];
  out.push(S(k.slabOf(gateBar, 38, 6, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(gateBar, 2.2), 44, P, 2), { tone: "faint" }));
  out.push(S(k.slabOf(editBar, 32, 6, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(editBar, 2.2), 38, P, 2), { tone: "faint" }));
  // Sensor eye under the gate bar, and an edit lamp bar under the edit bar.
  out.push(S(k.cylinder(GATE_X, 0, 3, 34, 4, P, 18), { tone: "mid" }));
  out.push(D([at([GATE_X, -18, 44]), at([GATE_X, 18, 44]), at([EDIT_X, -18, 38]), at([EDIT_X, 18, 38])], { size: 0.45 }));
  return out.join("");
}
function editLamp() {
  return S(k.slabOf({ x: EDIT_X - 5, y: -16, w: 10, d: 32, r: 2 }, 29.4, 2.2, P, 3), { tone: "hi", crease: "lo" });
}

function pusher() {
  const out: string[] = [];
  const plan: Plan = { x: GATE_X - 5, y: -18.6, w: 10, d: 2.8, r: 0.8 };
  out.push(S(k.slabOf(plan, BELT_Z, 7, P, 2, 0.3), { tone: "hi", crease: "lo" }));
  out.push(S(k.slabOf({ x: GATE_X - 1.6, y: -24, w: 3.2, d: 6, r: 0.8 }, BELT_Z + 2, 3, P, 2), { tone: "mid", crease: "none" }));
  return out.join("");
}

function bin() {
  const out: string[] = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(BIN, 0, 0.1, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(BIN, 0, 8, P, 5, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline({ x: BIN.x + 4, y: BIN.y + 4, w: BIN.w - 8, d: 7, r: 1.5 }, 8, P, 3), { tone: "lo" }));
  out.push(L(k.lineOnTop([BIN.x + 6, BIN.y + 4 + 3.5], [BIN.x + BIN.w - 6, BIN.y + 4 + 3.5], 8, P), { tone: "faint" }));
  out.push(D(k.corners(BIN, 3.4).map(([x, y]) => at([x, y, 8])), { size: 0.45 }));
  out.push(L(seg([BIN.x + 6, BIN.y + BIN.d, 3.4], [BIN.x + BIN.w - 6, BIN.y + BIN.d, 3.4]), { tone: "faint" }));
  return out.join("");
}

function tray() {
  const out: string[] = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(TRAY, 0, 0.1, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(TRAY, 0, 10, P, 5, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(TRAY, 4), 10, P, 4), { tone: "faint" }));
  out.push(D(k.corners(TRAY, 3.4).map(([x, y]) => at([x, y, 10])), { size: 0.45 }));
  const ticks = k.sideTicks(TRAY.x + 6, TRAY.x + TRAY.w - 6, 4, 5, TRAY.y + TRAY.d, 8, [1.6, 3], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  return out.join("");
}

// The big button on its plate. The cap is its own layer so it can be pressed.
const BTN: [number, number] = [-100, 42];
function buttonBase() {
  const out: string[] = [];
  const plan: Plan = { x: -126, y: 24, w: 52, d: 36, r: 5 };
  out.push(`<path class="iso-halo" d="${k.haloOf(plan, 0, 0.1, P)}" style="filter:blur(4px)"/>`);
  out.push(S(k.slabOf(plan, 0, 6, P, 5, 0.7), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 3), 6, P, 4), { tone: "faint" }));
  out.push(D(k.corners(plan, 4.4).map(([x, y]) => at([x, y, 6])), { size: 0.45 }));
  out.push(S(k.cylinder(BTN[0], BTN[1], 13, 6, 3, P, 40, 0.4), { tone: "lo" }));
  out.push(L(k.ring(BTN[0], BTN[1], 13, 9, P, 40), { tone: "mid" }));
  return out.join("");
}
function buttonCap() {
  const out: string[] = [];
  out.push(S(k.cylinder(BTN[0], BTN[1], 10, 9, 7, P, 40, 0.6), { tone: "hi", crease: "lo", lit: true, className: "cap" }));
  out.push(L(k.ring(BTN[0], BTN[1], 6.6, 16, P, 32), { tone: "lit" }));
  out.push(k.faceTextSvg(k.topMatrix([BTN[0] - 4.4, BTN[1] + 1.6], 16, P, "x"), "RUN", { size: 4.4, tone: "hi" }));
  return out.join("");
}

// A photo card built centred on the origin, lying on the belt.
function card() {
  const out: string[] = [];
  const plan: Plan = { x: -CARD.w / 2, y: -CARD.d / 2, w: CARD.w, d: CARD.d, r: 1 };
  out.push(S(k.slabOf(plan, BELT_Z, CARD.h, P, 3, 0.2), { tone: "hi", crease: "lo", className: "card" }));
  const z = BELT_Z + CARD.h;
  out.push(L(k.planOutline({ x: -5, y: -6.4, w: 10, d: 12.8, r: 0.6 }, z, P, 2), { tone: "lo" }));
  out.push(L(k.onTop([[-5, 1.4], [-2.2, -1.4], [0, 0.6], [2.6, -2], [5, 1.4]], z, P), { tone: "mid" }));
  out.push(L(k.ring(2.6, -4.2, 1.2, z, P, 10), { tone: "mid" }));
  // Cull mark and edit mark, shown by state.
  out.push(`<g data-mark="cull">${L(k.lineOnTop([-6, -7.6], [6, 7.6], z, P), { tone: "lit" })}${L(k.lineOnTop([6, -7.6], [-6, 7.6], z, P), { tone: "lit" })}</g>`);
  out.push(`<g data-mark="edit">${L(k.planOutline({ x: -5, y: -6.4, w: 10, d: 12.8, r: 0.6 }, z, P, 2), { tone: "lit" })}${L(k.onTop([[-5, 1.4], [-2.2, -1.4], [0, 0.6], [2.6, -2], [5, 1.4]], z, P), { tone: "lit" })}</g>`);
  return out.join("");
}

interface CardState {
  x: number;
  y: number;
  z: number;
  show: boolean;
  culled: boolean;
  edited: boolean;
}
interface State {
  cards: CardState[];
  push: number;
  button: number;
  editing: boolean;
  shot: number;
  culled: number;
  edited: number;
}

function at_(clock: number): State {
  const t = wrap(clock, CYCLE);
  const cards: CardState[] = [];
  let shot = 0;
  let culled = 0;
  let edited = 0;
  let push = 0;
  let editing = false;
  for (let index = 0; index < SHOOT; index++) {
    const tau = t - (FIRST + index * GAP);
    const reject = REJECTS(index);
    const beltX = START_X + SPEED * tau;
    const arrive = (GATE_X - START_X) / SPEED;
    let x = beltX;
    let y = 0;
    let z = 0;
    let isCulled = false;
    if (reject && tau >= arrive) {
      x = GATE_X;
      const p = ease(span(tau, arrive, arrive + 1.2));
      y = PUSH * p;
      z = -3 * span(y, 16, PUSH);
      isCulled = y > 18;
      push = Math.max(push, p * (1 - ease(span(tau, arrive + 1.2, arrive + 2))));
    }
    const done = !reject && beltX > EDIT_X + 6;
    if (!reject && beltX > EDIT_X - 10 && beltX < EDIT_X + 10) editing = true;
    if (tau >= 0) shot++;
    if (isCulled) culled++;
    if (done) edited++;
    cards.push({ x, y, z, show: tau >= 0 && !(x > TRAY.x - 4) && !(reject && y > 24), culled: reject && tau >= arrive, edited: done });
  }
  const press = 0.2 <= t && t < 1.2 ? Math.sin(Math.PI * span(t, 0.2, 1.2)) : 0;
  return { cards, push, button: Math.min(1, press * 1.6), editing, shot, culled, edited };
}

const slide = (x: number, y: number, z: number) => k.translateAlong(P, [x, y, z]);

export const spec: CoverSpec<State> = {
  width: WIDTH,
  height: HEIGHT,
  cycle: CYCLE,
  still: 7.2,
  layers: [
    { id: "plate", html: plateArt(P, PLATE) },
    { id: "belt", html: belt() },
    { id: "guideBack", html: guideBack() },
    { id: "archBack", html: archBack() },
    { id: "pusher", html: pusher() },
    ...Array.from({ length: SHOOT }, (_, index) => ({ id: `card${index}`, html: card() })),
    { id: "guideFront", html: guideFront() },
    { id: "archFront", html: archFront() },
    { id: "editLamp", html: editLamp() },
    { id: "bin", html: bin() },
    { id: "tray", html: tray() },
    { id: "buttonBase", html: buttonBase() },
    { id: "buttonCap", html: buttonCap() },
  ],
  at: at_,
  apply(get, s) {
    s.cards.forEach((c, index) => {
      const el = get(`card${index}`);
      if (!el) return;
      el.setAttribute("transform", slide(c.x, c.y, c.z));
      el.setAttribute("display", c.show ? "inline" : "none");
      el.querySelector('[data-mark="cull"]')?.setAttribute("display", c.culled ? "inline" : "none");
      el.querySelector('[data-mark="edit"]')?.setAttribute("display", c.edited ? "inline" : "none");
    });
    get("pusher")?.setAttribute("transform", slide(0, mix(0, PUSH - 4, s.push), 0));
    get("buttonCap")?.setAttribute("transform", slide(0, 0, -4.4 * s.button));
    get("editLamp")?.querySelector(".iso-solid")?.toggleAttribute("data-lit", s.editing);
  },
  hud: (s) => [`${s.shot} shot · ${s.culled} culled`, `${s.edited} edited`],
};
