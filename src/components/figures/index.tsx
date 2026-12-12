import { lazy, type ComponentType } from "react";

// Illustrated covers for case studies, keyed by slug. Each is its own chunk, loaded when the
// study's plate page first renders. A study with no entry here falls back to its cover image,
// then to the typographic plate.
export const coverFigures: Record<string, ComponentType> = {
  "profile-versioning": lazy(() => import("./profile/Figure")),
  "one-click-cull-edit": lazy(() => import("./cull/Figure")),
  "aftershoot-landing-pages": lazy(() => import("./landing/Figure")),
  "razorpay-website": lazy(() => import("./payments/Figure")),
  "avalara-accessibility": lazy(() => import("./contrast/Figure")),
  "aftershoot-galleries": lazy(() => import("./galleries/Figure")),
};
