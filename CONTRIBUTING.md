# Contributing to Say Yes Studio

Thank you for wanting to contribute! Say Yes Studio is a zero-backend, client-side
proposal builder. Keep changes dependency-light, accessible, and safe to run
entirely in the browser.

## How to contribute

1. **Fork the repo** and create a branch: `git checkout -b your-feature`
2. **Install**: `npm ci`
3. **Run dev**: `npm dev` (opens `http://localhost:5173`)
4. **Make changes**, then verify:
   - `npm run typecheck` — TypeScript must pass
   - `npm run lint` — ESLint/Oxlint clean
   - `npm test` — Vitest suite green
   - `npm run build` — Vite production build with relative assets
5. **Commit** with a clear message and open a pull request.

## Conventions

- **No personal data** anywhere in the repo. Use the demo couple "Alex & Sam" for defaults.
- **No `alert`/`confirm`/`prompt`** — use in-UI toasts and cards instead.
- **RTL-safe**: use CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`) so Arabic mirrors cleanly.
- **Reduced motion**: respect `prefers-reduced-motion` — swap intense motion for instant state changes.
- **No backend**: all logic stays client-side (`localStorage`, `lz-string` URL hashes, canvas exports).

## Adding a feature

- New config field? Add it to `src/config/schema.ts` (Zod), `defaultConfig.ts`, `presets.ts`, the JSON Schema, and the Creator Studio step.
- New act? Add a component under `src/components/acts/`, wire it into `App.tsx`'s act sequence, and add a toggle in `StepStory`.
- New translation? Add a file in `src/config/i18n/` and register it in `index.ts`.

## Deploy

Push to `main` and GitHub Actions deploys to GitHub Pages automatically (see `.github/workflows/deploy.yml`).

Before pushing, update the single `REPO_URL` constant in `src/config/constants.ts` to point at your real repository.
