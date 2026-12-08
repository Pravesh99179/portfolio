# Pravesh Agrawal, portfolio

Vite + React + TypeScript. Static, about 67 kB of gzipped JS, self-hosted Geist font, light and dark from the system setting.

## Docs

- [Architecture.md](Architecture.md): folders, routes, layout, styling layers
- [DesignSystem.md](DesignSystem.md): tokens and components in `src/design-system/` (live at `/system`)
- [Interactions.md](Interactions.md): every animation and interaction
- [CLAUDE.md](CLAUDE.md): working rules for AI-assisted changes

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## Edit content

Pages: `/` home, `/work`, `/work/<slug>`, `/experience`, `/about`, `/contact`, and `/system` (design-system reference, not in the nav), in `src/pages/`.

- `src/content/site.ts`: intro facts, principles, bio, specialties, roles with highlights, education.
- `src/content/caseStudies.ts`: case studies. An entry with `blocks` gets its own page at `/work/<slug>`
  and appears under Selected work. An entry without `blocks` shows as a row under More work.
  Block types: `text`, `list`, `sequence`, `timeline`, `image`, `video`. Put images in `public/work/<slug>/` (WebP preferred).

## Photo and covers

- Portrait: `photo` (light theme, `public/me.png`) and `photoDark` (dark theme, `public/me-dark.png`) in `src/content/site.ts`. The visible one follows the theme through the `--show-on-light` and `--show-on-dark` tokens. Leave `photoDark` unset to use one image for both. It appears in the right column.
- Favicon: built from the portrait. `public/favicon.svg` embeds the light and dark art and switches with the browser theme; `favicon-32.png` (Safari) and `apple-touch-icon.png` (iOS home screen) use the dark art. Regenerate all three if the portrait changes.
- Work card covers: add `cover: "/work/<slug>/cover.webp"` to a case study. Without one, the card shows a typographic cover.

## Deploy on Vercel

Import the repo in Vercel. It detects Vite (build `npm run build`, output `dist`).
`vercel.json` routes deep links like `/work/aftershoot-galleries` to the app and caches hashed assets.
