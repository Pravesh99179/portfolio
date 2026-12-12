# Architecture

How the portfolio is built and where things live. Keep this file current: see "Keeping docs current" in [CLAUDE.md](CLAUDE.md).

## Stack

- **Vite 5 + React 18 + TypeScript**, client-rendered single-page app.
- **react-router-dom 6** for routes. Every page except Home is lazy-loaded.
- **Plain CSS** with custom properties. There is no CSS framework, no CSS-in-JS and no animation library: all motion is CSS transitions plus a few small hooks.
- **Geist Variable**, self-hosted through `@fontsource-variable/geist`.
- Deployed on **Vercel**. `vercel.json` rewrites deep links to `index.html` and caches hashed assets.

## Folder map

```
index.html                  Shell, meta tags, and the inline script that restores the saved theme before paint
src/
  main.tsx                  Entry: font, design system (tokens first), site CSS, router
  App.tsx                   Layout shell: Header, side panel + main column, routes, GridOverlay
  styles.css                Site-level CSS: layout, page sections, responsive rules
  design-system/            Single source of truth for atomic UI and motion (see DesignSystem.md)
    index.ts                The only import path pages use: import { Button } from "../design-system"
    foundations/            tokens.css (color, type, space, radius, motion), utilities.css
    components/<Name>/      One folder per component: <Name>.tsx plus <Name>.css
    hooks/                  useInView, useReducedMotion, useFinePointer
    utils.ts                cx(), pad()
  components/               Site components that compose design-system parts with site content
    Header.tsx              Nav with sliding pill, letter-roll labels, theme toggle, email button; phone hamburger menu
    AsideLeft.tsx           Side panel: portrait, greeting, icon links (LinkedIn, Behance, email), focus areas, © and grid hint
    WorkList.tsx            FeaturedWork (selected work as a FlipBook), MoreWork rows, WorkHeading
    Contact.tsx             Closing "Let's talk" link used at the end of pages
    GridOverlay.tsx         Press G to show the layout grid
    PageIntro.tsx           Page title (word reveal) and lede, and it sets document.title
    Timeline.tsx            Gantt-style chart; CareerTimeline.tsx feeds it the roles
    Sequence.tsx            Vertical step list used in case studies
    ThemeToggle.tsx         Light/dark switch with a circular view-transition reveal
    Clock.tsx               Live Delhi time in the top bar
    iso/                    Isometric illustration kit (from the `anatomy` skill): iso-kit.ts (camera, solids, SVG strings) and iso.css (tokens; dark by default, light via the site theme)
    figures/                Illustrated case-study covers. index.tsx maps a case-study slug to a lazy figure; CoverArt.tsx renders it (book plate page, work rows); CoverStage.tsx is the shared stage (idle tour, hover scrub, reduced motion); draw.ts holds shared geometry helpers. One folder per figure with spec.ts (geometry and state) and Figure.tsx: galleries/, profile/, cull/, landing/, payments/, contrast/
  content/
    site.ts                 Profile, principles, bio, skills, roles, education, tools
    caseStudies.ts          Case studies as typed data (blocks render the case study page)
  pages/                    One file per route
public/                     Static files: portrait (me.png light, me-dark.png dark), favicon.svg + favicon-32.png + apple-touch-icon.png, /work/<slug>/ media
```

## Routes

| Path | File | Notes |
| --- | --- | --- |
| `/` | `pages/Home.tsx` | Statement, stats, skills ticker, selected work, more work, principles |
| `/work` | `pages/Work.tsx` | Case studies and more work |
| `/work/:slug` | `pages/CaseStudy.tsx` | Renders `blocks` from `caseStudies.ts`; scroll progress bar |
| `/experience` | `pages/Experience.tsx` | Animated career timeline, roles, education |
| `/about` | `pages/About.tsx` | Bio, specialties as tags, companies marquee, principles, toolkit |
| `/contact` | `pages/Contact.tsx` | Contact list with copy email, and a form that composes a mailto |
| `/system` | `pages/System.tsx` | Living design-system reference. Not linked in the nav |
| `*` | `pages/NotFound.tsx` | |

## Layout

- Desktop (above 1100px): a sticky top bar over two columns in a `22fr / 78fr` grid, with the side panel never narrower than 320px. The side panel (`.aside`) is sticky and fills the viewport; only the main column (`.main`) scrolls. On every page the main column has a 40px side margin (`--page-x`) and a 60px top and bottom margin (`--page-y`), set in `styles.css`; full-bleed parts (ticker, row hover, About marquee) cancel `--page-x`. At 1100px and below, `--page-x` drops to 16px. The top bar keeps the identity over the side panel and puts the nav and actions over the main column.
- 1100px and below: the columns stack. The side panel shows only on Home, above the page. The clock hides and the nav moves to a second row.
- 560px and below: the nav row is replaced by a hamburger that opens a full-screen menu (`.mobile-menu`), fact grids go to one column and the timeline switches to stacked bars.
- `App.tsx` wraps the routes in `<div key={pathname} className="page-enter">`, so every route change replays the page-enter animation. It also scrolls to the top on route change.

## Data flow

Content is plain typed data in `src/content/`. Pages read it directly; there is no state management and there are no network requests. Numbers shown on the site (the stats row, for example) are derived from that data rather than typed by hand, so they stay accurate.

## Styling layers

CSS loads in this order (set in `main.tsx`):

1. `design-system/foundations/tokens.css`: every color, space, radius, type weight and motion value.
2. `design-system/foundations/utilities.css`: `.visually-hidden` and the global reduced-motion rule.
3. Each design-system component's CSS, imported by its `.tsx` file. Classes are prefixed `ds-`.
4. `src/styles.css`: site layout and page sections. It may reference tokens and wrap `ds-` components (`.about-strip .ds-marquee`), but it must not restyle a component's internals. Change the component instead.

Theming: dark values apply from `prefers-color-scheme` unless `data-theme="light"` is set on `<html>`, or when `data-theme="dark"` is set. `index.html` restores the saved choice before first paint to avoid a flash.

## Accessibility baseline

- A skip link, landmarks, and `aria-labelledby` sections.
- Motion respects `prefers-reduced-motion` both in CSS (the global rule plus per-component fallbacks) and in JS (`useReducedMotion`).
- Pointer-only effects (CursorFollower, Magnetic) check `useFinePointer` and do nothing on touch.
- Split and animated text always keeps a single, visually hidden plain copy for screen readers.

## Build

```bash
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build, outputs dist/
npm run preview  # serve dist/
```

There is no test runner. `npm run build` is the check: it runs the TypeScript compiler in strict mode before bundling.
