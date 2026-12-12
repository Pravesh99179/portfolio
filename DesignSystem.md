# Design system

`src/design-system/` is the single source of truth for atomic UI on this site: tokens, buttons, inputs, links, badges, tags and the motion primitives. Pages and site components only compose these parts; they never re-create them.

A live reference of everything below is at **`/system`** (`src/pages/System.tsx`).

## Rules

1. **Import from the barrel only.** Write `import { Button } from "../design-system"`, never a path into `components/`.
2. **Never hard-code a token value.** Colors, spacing, radii, weights, durations and easings come from `foundations/tokens.css`.
3. **Keep the color tokens unchanged** unless the owner asks for a palette change. The values follow Geist and are tuned for both themes.
4. **One component, one folder:** `components/<Name>/<Name>.tsx` and `<Name>.css`. Classes use the `ds-` prefix (`ds-button`, `ds-button--primary`, `ds-button-icon`).
5. **Variants are props, not new components.** A new look for a button is a new `variant`, not a `FancyButton`.
6. **Accessible by default.** Visible labels on fields, a `label` on icon-only buttons, and a reduced-motion path for every animation.

## Tokens (`foundations/tokens.css`)

| Group | Tokens |
| --- | --- |
| Color | `--bg`, `--bg-2`, `--text`, `--text-2`, `--border`, `--border-strong`, `--bar-muted`, `--focus`, `--contrast-bg`, `--contrast-text`, `--contrast-text-2`, `--contrast-border` |
| Paper | `--paper` (a sheet: white in light, raised grey in dark), `--paper-inset` (a recessed area on a sheet), `--shade` (fold shading, always a darkening), `--shadow` (drop shadow), `--cover` (hard cover). Used by `FlipBook`; each has its own light and dark value so the book reads as a lifted object on both backgrounds. |
| Theme art | `--show-on-light`, `--show-on-dark`: `block` or `none` by theme. Use them as `display` values on art that has light and dark versions (the portrait). |
| Type | `--font-sans`, `--font-mono`, `--weight-regular` 400, `--weight-heading` 450, `--weight-medium` 500, `--weight-semibold` 600 |
| Space | `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-6` 24 · `-8` 32 · `-12` 48 · `-16` 64 · `-24` 96 (px) |
| Radius | `--radius-small` 6px, `--radius` 8px, `--radius-pill` 999px |
| Motion | `--ease-out`, `--ease-in-out`, `--ease-spring`, `--dur-fast` 160ms, `--dur` 320ms, `--dur-slow` 600ms, `--dur-reveal` 900ms, `--stagger` 60ms |

Dark values are set twice, under `@media (prefers-color-scheme: dark)` (guarded by `:root:not([data-theme="light"])`) and under `:root[data-theme="dark"]`. Change both when you change one.

## Atoms

| Component | Use it for | Key props |
| --- | --- | --- |
| `Button` | Every button and button-styled link | `variant` primary / secondary / ghost · `size` sm / md / lg · `iconEnd` · `roll` · and one of `to` (route), `href` (anchor), or neither (`<button>`) |
| `IconButton` | Icon-only actions (theme toggle, book arrows) and icon links (side panel LinkedIn, Behance, email) | `label` (required, becomes aria-label and title) · `href` renders an `<a>` instead of a `<button>`; http(s) links open in a new tab · `disabled` fades it to 40% · `spin={false}` stops the hover/press spin, for icons that animate themselves (menu toggle) · forwards `ref` |
| `ArrowLink` | Inline text links with an arrow | `to` or `href` (external gets ↗ and a new tab) · `tone` default / muted · `back` · `size` md / lg (lg is a full-width row in large type with the arrow at the far end, used in the phone menu) · `current` sets `aria-current="page"` · `onClick` |
| `Input`, `Textarea` | Form fields | `label` (required) · `hint` · all native input props |
| `Badge` | Non-interactive status pills | `tone` neutral / live (pulsing dot) |
| `Tag`, `TagList` | Skills, tools, categories | `TagList items={string[]}` |
| `CopyButton` | Copy a value with inline confirmation | `value` · `label` · `copiedLabel` |
| `SectionHeader` | Section h2 with optional count and action | `id` · `title` · `count` · `action` |

## Motion primitives

These are documented in detail, with where each one is used, in [Interactions.md](Interactions.md).

`RollText`, `Reveal`, `SplitReveal`, `Marquee`, `CountUp`, `Magnetic`, `CursorFollower`, `ScrollProgress`, `FlipBook`.

### FlipBook

A book whose pages turn in 3D. Two-page spreads when the book is 520px wide or more, one page at a time below that.

| Prop | Notes |
| --- | --- |
| `label` | Accessible name of the book region |
| `cover` | Front of the hard cover (`--cover` background, `--contrast-text` type). The whole cover is a button that opens the book |
| `pages` | Inside pages in reading order: left, right, left, right… Index 0 is the inside of the cover. With an even count the last page is the static back page. In single-page mode only right-hand (odd) pages show, so make them work alone |
| `spread` · `onSpreadChange` | Controlled spread: 0 is the cover, 1 the first opening. Or pass `defaultSpread` |
| `describe` | `(spread, last) => string` for the status between the arrows |
| `hint` | Instruction under the book; defaults differ for mouse and touch |
| `scroll` | Turn pages with the page scroll. The root becomes a tall track (one `--book-step`, default `60svh`, per turn) and the book and its controls pin inside it at `--book-pin-top` (default `0`; set it to a sticky header's height). Arrows, keys, edges and drags still turn pages and move the scroll to match |

Every page face is an inline-size container named `page`, so page content can size type with `cqi` units. Hidden faces are `inert`, so only the visible pages take focus. At rest, turned-away faces are also `visibility: hidden`, so snapshots (such as the theme's view transition) never show them mirrored.

```tsx
<FlipBook label="Selected work" cover={<Cover />} pages={pages} spread={spread} onSpreadChange={setSpread} />
<FlipBook label="Selected work" cover={<Cover />} pages={pages} scroll /> {/* turns with the page scroll */}
```

## Hooks and helpers

- `useInView(ref, { once, rootMargin, threshold })`: true once the element is on screen.
- `useReducedMotion()`: true when the visitor prefers reduced motion.
- `useFinePointer()`: true for mouse or trackpad.
- `cx(...classes)`: joins class names. `pad(n)`: formats 1 as "01".

## Examples

```tsx
import { ArrowLink, Button, Input, Reveal, SectionHeader } from "../design-system";

<SectionHeader id="work-title" title="Selected work" count={3} action={<ArrowLink to="/work" tone="muted">All work</ArrowLink>} />

<Button to="/contact" iconEnd="→">Let's talk</Button>
<Button variant="secondary" size="sm" href="https://example.com">Open</Button>
<Button type="submit" size="lg">Send</Button>

<Input label="Your name" name="name" autoComplete="name" />

<ul>{items.map((it, i) => <Reveal as="li" index={i} key={it.id}>{it.title}</Reveal>)}</ul>
```

## Adding a component

1. Check this file and `/system` first. Extend an existing component with a prop if you can.
2. Create `src/design-system/components/<Name>/<Name>.tsx` and `<Name>.css`. Import the CSS from the `.tsx`.
3. Use tokens only, a `ds-<name>` class prefix, and include a `prefers-reduced-motion` fallback if it moves.
4. Export it from `src/design-system/index.ts`.
5. Add a specimen to `src/pages/System.tsx`.
6. Document it in this file (and in Interactions.md if it moves).
7. Run `npm run build`.
