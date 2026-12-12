// The truth behind the figure, as a pure function: which order is in flight (n) and how far
// along its path it is (u, 0 to 1) decide every part's position and every number it shows.
import {
  COINS_MAX,
  COIN_BASE,
  COIN_DROP_FROM,
  COIN_H,
  FRAMES,
  PLATEN_DOWN,
  PLATEN_UP,
  SHEET_CX_END,
  SHEET_CX_PRESS,
  SHEET_CX_START,
} from "./geometry";

export const ORDERS = COINS_MAX; // one coin per order, so the drawer fills after this many
export const CYCLE = 6; // seconds for one order on the idle tour
export const REST = 1.8; // seconds the full drawer is held before it empties
export const ROUND = ORDERS * CYCLE + REST;

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const span = (u: number, from: number, to: number) => clamp((u - from) / (to - from));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Phase boundaries along one order, in u.
const FEED = [0.06, 0.38] as const;
const PRESS_DOWN = [0.38, 0.44] as const;
const PRESS_UP = [0.5, 0.58] as const;
const DELIVER = [0.58, 0.84] as const;
const DROP = [0.84, 0.97] as const;

export interface Pose {
  sheetX: number;
  platenZ: number;
  gauge: number; // 0 to 1, how hard the press is leaning
  stamped: boolean;
  coinZ: number;
  coinAlpha: number;
  coins: number; // coins standing in the drawer
  needle: number; // counter turn, 0 to 1
  frame: number; // lit gallery frame, -1 for none
  stage: string;
  paid: number;
}

export function poseOf(n: number, u: number): Pose {
  const full = n >= ORDERS;
  const feed = ease(span(u, FEED[0], FEED[1]));
  const deliver = ease(span(u, DELIVER[0], DELIVER[1]));
  const sheetX = u < DELIVER[0] ? mix(SHEET_CX_START, SHEET_CX_PRESS, feed) : mix(SHEET_CX_PRESS, SHEET_CX_END, deliver);

  const down = ease(span(u, PRESS_DOWN[0], PRESS_DOWN[1]));
  const up = ease(span(u, PRESS_UP[0], PRESS_UP[1]));
  const lean = down * (1 - up);
  const platenZ = mix(PLATEN_UP, PLATEN_DOWN, lean);

  const fall = span(u, DROP[0], DROP[1]);
  const land = COIN_BASE + 0.8 + n * COIN_H;
  const coinZ = mix(COIN_DROP_FROM, land, fall * fall);
  const coinAlpha = u >= DROP[0] - 0.02 && u < DROP[1] ? ease(span(u, DROP[0] - 0.02, DROP[0] + 0.02)) : 0;

  const landed = u >= DROP[1];
  const coins = Math.min(ORDERS, n + (landed ? 1 : 0));
  const needle = Math.min(1, (n + ease(span(u, 0.94, 1))) / ORDERS);

  let stage = "picked";
  if (u >= FEED[0]) stage = "feeding";
  if (u >= PRESS_DOWN[0]) stage = "pressing";
  if (u >= PRESS_UP[1]) stage = "delivered";
  if (u >= DROP[0]) stage = "paying";
  if (landed) stage = "paid";

  return {
    sheetX: full ? SHEET_CX_START : sheetX,
    platenZ: full ? PLATEN_UP : platenZ,
    gauge: full ? 0 : lean,
    stamped: !full && u >= PRESS_UP[0],
    coinZ,
    coinAlpha: full ? 0 : coinAlpha,
    coins: full ? ORDERS : coins,
    needle: full ? 1 : needle,
    frame: full ? -1 : n % FRAMES,
    stage: full ? "drawer full" : stage,
    paid: full ? ORDERS : coins,
  };
}

// The idle tour: a clock in seconds turns into an order number, its progress and a fade for
// the moment the full drawer empties.
export function tourAt(clock: number) {
  const t = ((clock % ROUND) + ROUND) % ROUND;
  if (t >= ORDERS * CYCLE) {
    const held = t - ORDERS * CYCLE;
    return { n: ORDERS, u: 0, fade: 1 - span(held, REST - 0.8, REST) };
  }
  return { n: Math.floor(t / CYCLE), u: (t % CYCLE) / CYCLE, fade: 1 };
}

export const clockOf = (n: number, u: number) => n * CYCLE + u * CYCLE;
export { clamp };
