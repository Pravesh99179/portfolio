# Interactions

Every interaction and animation on the site: what it does, where it is used, how it is built, and how it behaves with reduced motion. The direction is **minimal but playful**: monochrome, typographic, and quiet at rest, with small rewards on hover and on scroll.

All timings come from the motion tokens in `src/design-system/foundations/tokens.css`:

| Token | Value | Used for |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entrances, hovers. The default. |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Small overshoots: arrows, tags, magnetic return |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Theme reveal, wave |
| `--dur-fast` / `--dur` / `--dur-slow` / `--dur-reveal` | 160 / 320 / 600 / 900 ms | Color changes / hovers / larger moves / scroll reveals |
| `--stagger` | 60 ms | Delay between list items in `Reveal` |

## Principles

1. **Motion explains or rewards; it never blocks.** Content is never hidden behind an animation the visitor has to wait for.
2. **Transform and opacity only**, so animations stay on the compositor and don't cause layout work.
3. **Reduced motion is a first-class path.** Each primitive has a CSS fallback, JS-driven motion checks `useReducedMotion`, and `utilities.css` shortens anything left over.
4. **Pointer effects are mouse-only.** `useFinePointer` keeps them off touch devices.
5. **Screen readers get plain text.** Split or rolled text keeps one visually hidden copy and hides the decorative copy.

## Design-system motion primitives

| Primitive | What it does | Where | Reduced motion |
| --- | --- | --- | --- |
| `RollText` | Letter-roll hover: letters slide up and a copy rolls in from below, staggered 14ms per letter. Triggered by the closest `a`, `button` or `.ds-roll-trigger`. | Nav links, identity, all `Button` labels, "Let's talk" | No movement |
| `SplitReveal` | Words rise out of a mask one by one (default 32ms stagger) when on screen. `offset` lets two in one heading stagger as one. | Home statement, every `PageIntro` title, case study titles | Shown at once |
| `Reveal` | Fade plus an 18px lift the first time it enters the viewport. `index` staggers lists. | The selected-work book, rows, principles, roles, tools, contact rows, case-study sections | Shown at once |
| `Marquee` | Infinite ticker; the track is rendered twice and slid -50%. Pauses on hover, with faded edges. | Home skills ticker, About companies strip | Static wrapping row |
| `CountUp` | Counts 0 → value with an ease-out cubic over 1.4s when on screen. Only for real, derived numbers. | Home stats | Final value |
| `Magnetic` | Content leans toward the pointer (strength × offset) and springs back on leave. | Closing CTA arrow | Off |
| `CursorFollower` | A pill trails the pointer over an area with a 0.2 lerp per frame, and scales in with a spring. | `/system` specimen (not used on the site pages now) | Follows without lag; off on touch |
| `ScrollProgress` | A 2px bar that fills with page scroll. Uses CSS `animation-timeline: scroll()` with a JS fallback. | Case study pages | Still works (it reports position, it isn't decoration) |
| `FlipBook` | Leaves turn around the spine with `rotateY` (`--dur-reveal`, `--ease-in-out`). Turn with the arrow buttons, ← → keys, a click on a page edge, or by dragging/swiping a page: the leaf follows the pointer and completes past 30% of a page, otherwise falls back. Hovering an edge with a mouse lifts the page 16° (`--dur-slow`). Turning several leaves at once staggers them 2 × `--stagger` apart. Closed, the cover is centered and slides over as the book opens; the cover nudges open once (26°) when first scrolled into view. A drag never opens the link under it. With `scroll` (on for Selected work), the book and its controls pin under the top bar (`position: sticky`) and each 60svh of page scroll turns one spread; turning by hand jumps the scroll to that spread (smoothly if the book is not pinned yet) so scroll and book stay in step. | Selected work on Home and Work (`WorkList.tsx`), `/system` | Pages switch instantly; no hint or lift. Dragging still works since it is direct manipulation |

## Atom-level micro-interactions

| Interaction | Where | Detail |
| --- | --- | --- |
| Arrow nudge | `Button iconEnd`, `ArrowLink` | Arrow moves 3px in its direction (↗ moves diagonally, ← moves left) with `--ease-spring` |
| Underline draw | `ArrowLink` | The underline grows from the left via `background-size` |
| Press | `Button` | `scale(0.97)` on `:active` |
| Icon spin | `IconButton` | -20° on hover, -90° on press. Off with `spin={false}` |
| Menu row | `ArrowLink size="lg"` | 2px underline draws in on hover and stays on the current page; the → slides 6px and darkens on hover or press |
| Tag lift | `Tag` | 2px up and -1.5° tilt on hover |
| Field underline fill | `Input`, `Textarea` | The bottom border fills with `--text` from the left on focus |
| Live dot | `Badge tone="live"` | The dot pulses outward every 2s |
| Copy confirm | `CopyButton` | The label swaps to "Copied ✓" for 2s, announced through a live region |

## Site-level interactions

| Interaction | File | Detail |
| --- | --- | --- |
| Sliding nav pill | `components/Header.tsx`, `.nav-pill` | One pill sits under the current page and slides to hovered or focused links, then returns on leave. Positions are written to CSS variables (`--pill-x/y/w/h`). |
| Phone menu | `components/Header.tsx`, `.menu-toggle`, `.mobile-menu` | 560px and below, the nav is replaced by a hamburger. Its two lines rotate into an X (`--dur`) and a full-screen panel fades in under the top bar (`--dur`); the big links rise 16px and fade in one `--stagger` apart (`--dur-slow`). Closes on link tap, Escape (focus returns to the toggle), route change or widening past 560px; page scroll is locked while open. Reduced motion: no line morph transition or rise, only the panel fade. |
| Illustrated covers | `components/figures/CoverStage.tsx` and `<name>/spec.ts` | Live isometric figures, one per case study, shown on the selected-work plate page and as a thumbnail on each More work row. Case-study pages do not show them. An idle tour loops a short story (Galleries: sheet pressed and a coin paid; Profile versioning: a picker restores an earlier cartridge; Cull and edit: one press runs a belt that culls and edits; Landing pages: a gantry stacks sections into a page; Razorpay: a card is approved and a receipt rises; Avalara: a contrast ratio sweeps through the 3, 4.5 and 7 lamps). Hovering with a fine pointer scrubs the current cycle (0.16s ease) and the tour resumes 1.6s after the pointer leaves. Parts move by `transform`, `opacity` and path data through refs, no React renders per frame; the loop runs only while on screen. Reduced motion: a still pose, hover scrub still works directly. Light and dark come from `iso/iso.css`. |
| Theme reveal | `components/ThemeToggle.tsx` | The new theme grows as a circle from the toggle, using the View Transitions API and a `clip-path` animation (600ms). Falls back to an instant switch. |
| Page enter | `App.tsx`, `.page-enter` | The main column fades and rises 12px on every route change (keyed by path). |
| Grid overlay | `components/GridOverlay.tsx` | Press **G** to show the two-column layout and a 12-column grid in the main column, with columns dropping in 30ms apart and a toast. Ignored while typing or with modifier keys. |
| Wave | `AsideLeft.tsx`, `.hello .wave` | The "!" in "Hello!" wiggles once on load and again on hover. |
| Focus list slide | `AsideLeft.tsx`, `.focus-mark` | Hovering a focus area reveals a spinning ◆ that pushes the text right. |
| Portrait tilt | `AsideLeft.tsx`, `.portrait-frame` | On hover the frame rotates 2.5°, rounds its corners and the photo zooms slightly. |
| Book page hovers | `WorkList.tsx`, `.book-*` in `styles.css` | Pages themselves are not links: each study's "View in detail" and the last page's "Get in touch" are `Button`s with the usual arrow nudge and press. Contents rows slide 4px. The cover's "Open →" arrow nudges 3px. A drag that starts on a button still turns the page and doesn't follow the link. |
| Book position memory | `WorkList.tsx` | The open spread is kept in `sessionStorage`, so returning from a case study reopens the same page. |
| Row sweep | `WorkList.tsx`, `.row::before` | A `--bg-2` fill sweeps in from the left and the index number nudges right. |
| Timeline grow | `Timeline.tsx` | Bars grow from their start date with `scaleX`, 90ms apart, when the chart scrolls in. Hovering a row darkens its bar. |
| Tool slide | `About.tsx`, `.tools li` | Toolkit cards slide 6px right with a spring. |
| Closing CTA | `Contact.tsx` | "Let's talk" letter-rolls, and the circular arrow fills, rotates to ↗ and is magnetic. |

## Reference sources

These patterns were adapted from the Framer reference sites:

- Letter-roll hover and infinite marquee: Loop agency template.
- Count-up stats and the live clock: Kima and Owen.
- Grid overlay on **G**, scroll progress and the numbered index: Bellatrix.
- Numbered work lists with hover states, the cursor-following label, magnetic CTA and stacked statement typography: TD Alexfolio, Portavia, Mara Ellis.

## Adding an interaction

1. If it's reusable, build it as a design-system primitive (see [DesignSystem.md](DesignSystem.md)). If it's specific to one place, keep it in that component's CSS in `styles.css`.
2. Use motion tokens, animate only `transform` and `opacity` where possible, and add a reduced-motion fallback.
3. Add a row to the right table above with where it is used.
