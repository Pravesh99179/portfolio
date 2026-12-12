# CLAUDE.md

Personal portfolio of a product designer. Vite + React + TypeScript, plain CSS, no UI or animation libraries. Read these first:

- [Architecture.md](Architecture.md): folders, routes, layout, styling layers.
- [DesignSystem.md](DesignSystem.md): tokens and components in `src/design-system/`.
- [Interactions.md](Interactions.md): every animation and interaction, with where it is used.

## Commands

```bash
npm run dev      # dev server on :5173
npm run build    # type-check (strict) and bundle; this is the only automated check
```

Run `npm run build` after every change, and fix any TypeScript error before finishing.

## Using the design system

`src/design-system/` is the single source of truth for atomic UI. Follow these steps whenever you build or change UI:

1. **Look before you build.** Check [DesignSystem.md](DesignSystem.md) and `src/design-system/index.ts` for an existing component. The `/system` page shows them all live.
2. **Import from the barrel only:**
   ```tsx
   import { Button, Input, Reveal } from "../design-system";
   ```
   Never import from `src/design-system/components/...` directly.
3. **Never re-create an atom in a page.** No raw `<button className="...">`, hand-styled inputs, or ad-hoc pill or arrow links. Use `Button`, `IconButton`, `Input`/`Textarea`, `ArrowLink`, `Badge`, `Tag`, `CopyButton` or `SectionHeader`.
4. **Need something new?** First try adding a `variant` or prop to an existing component. If it really is new, add it under `src/design-system/components/<Name>/` (a `.tsx` plus a `.css` with `ds-` classes), export it from `index.ts`, and add a specimen to `src/pages/System.tsx`.
5. **Tokens only.** Use `var(--…)` from `foundations/tokens.css` for color, space, radius, weight and motion. Do not change color token values unless the owner asks.
6. **Motion rules.** Animate `transform` and `opacity`, use the motion tokens, and give every animation a `prefers-reduced-motion` fallback. Gate pointer effects with `useFinePointer`.
7. **Site CSS vs component CSS.** `src/styles.css` handles layout and page sections. It may position or wrap `ds-` components, but must not restyle their internals.

## Moving or renaming files

When you move, rename or delete a file or folder:

1. Update every import (`grep -rn "<old path>" src`) and run `npm run build`.
2. If it's a design-system component, update the export in `src/design-system/index.ts` and the specimen in `src/pages/System.tsx`.
3. Update the folder map in **Architecture.md** and any path mentioned in **DesignSystem.md**, **Interactions.md**, **README.md** and this file.
4. Keep the rule: atoms and motion primitives live in `src/design-system/`; site compositions live in `src/components/`; routes live in `src/pages/`; content lives in `src/content/`.

## Keeping docs current

Docs are part of the change, not a follow-up. In the same change as the code:

| If you… | Update |
| --- | --- |
| Add, move, rename or delete a file, folder, route or page | **Architecture.md** (folder map, routes table) |
| Change the layout, breakpoints, CSS load order or theming | **Architecture.md** |
| Add, change or remove a token, component, prop or variant | **DesignSystem.md** (tables and examples) and `src/pages/System.tsx` |
| Add, change or remove any animation, hover or scroll effect, or change a motion token | **Interactions.md** (the right table, with file and timing) |
| Change setup, commands or content-editing steps | **README.md** |
| Change how work in this repo should be done | **CLAUDE.md** |

Before finishing, re-read the diff and check each row of this table against it.

## Illustrated covers

Case-study covers can be live isometric figures made with the `anatomy` skill (`.claude/skills/anatomy`, installed with `npx skills add https://github.com/wheresryan22/anatomy --skill anatomy`). Keep each figure in `src/components/figures/<name>/` (geometry, model, `Figure.tsx`), register it by slug in `src/components/figures/index.tsx`, and use only the kit in `src/components/iso/`. Both themes come from `iso.css`; do not hard-code colors in a figure.

## Content

- Edit copy in `src/content/site.ts` and `src/content/caseStudies.ts`, not in components.
- Numbers shown on the site should be derived from content data, not typed by hand.
- Case-study media goes in `public/work/<slug>/`.
