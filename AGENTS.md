# AGENTS.md

Vue 3 + Vite + TypeScript portfolio SPA. Deployed on Netlify.

## Commands

- Use **pnpm**, not npm (repo is pnpm-locked).
- `pnpm run dev` — dev server
- `pnpm run type-check` — `vue-tsc --build` (incremental; run before lint if the tsbuildinfo is stale)
- `pnpm run lint` — `oxlint && eslint . --cache` (no auto-fix)
- `pnpm run lint:fix` — `oxlint --fix && eslint . --fix --cache`
- `pnpm test` — Vitest unit tests for profile integrity, CV, dates, blog consistency and sitemap
- `pnpm run build` — type-check, regenera el CV y ejecuta `vite build`
- `pnpm run format` — prettier on code files under `src/`, `tests/`, `scripts/` and `vite/`
- `pnpm run cv` — regenera `public/cv.pdf` desde `src/features/profile/profile.json` (Typst vía `@flukxr/typst-cli`)
- `pnpm opportunity:cv <carpeta>` — genera un CV de una página y verifica su texto en una carpeta de oportunidad privada; requiere `typst`, `pdfinfo` y `pdftotext`
- `pnpm opportunity:track` — lista y gestiona oportunidades en `.private/oportunidades.csv` (`--help` muestra el uso; `OPPORTUNITY_TRACKER_FILE` es solo para tests)

## Architecture

- `@` alias → `src` (vite.config.ts + tsconfig).
- Route components live in `src/views`; components used only by the home live in `src/components/home`; shared UI components live in `src/components/ui`. Tests live in `tests/`, grouped by domain.
- Tailwind CSS 4 via `@tailwindcss/vite`; config is CSS-first in `src/assets/main.css`, which imports tokens, base, components and blog styles (no `tailwind.config`).
- Dark mode: `src/composables/useTheme.ts` toggles the `.dark` class on `document.documentElement`; `src/assets/tokens.css` inverts the `--color-*` tokens under `.dark`, so every utility follows automatically. Use semantic tokens (e.g. `bg-paper-white`, `text-carbon`), not `dark:` variants (Tailwind v4 has no `@custom-variant dark`; `dark:` follows the OS preference and ignores the toggle).
- SEO/meta via `@unhead/vue` — `src/lib/page-meta.ts` builds page metadata; use `src/composables/usePageMeta.ts` in views (accepts a `PageMeta` ref/getter). Site metadata is derived from `src/features/profile/profile.json` in `src/features/profile/data.ts`; the static head and JSON-LD values in `index.html` are injected from it by `vite/plugins/html-meta.ts`.
- `sitemap.xml` and `robots.txt` are generated at build time from the frontmatter of `src/features/blog/posts/*.md` (plugin in `vite/plugins/sitemap.ts`); the build fails if a post's frontmatter is missing or invalid. Don't edit them by hand.
- `vite/plugins/prerender.ts` emits `blog.html`, one `blog/<slug>.html` per post, `404.html` and `_redirects` from the built index using the same page metadata. Known routes get per-route static head for non-JS crawlers; the SPA still updates head tags in the browser.
- Router uses `createWebHistory`; Netlify serves the generated `.html` files and uses `404.html` for unknown paths (no catch-all rewrite).
- Private opportunity tooling: `scripts/tracker.ts` (model, CSV, validation, sort, table), `scripts/opportunity-cv.ts`, `scripts/opportunity-track.ts`, and OpenCode commands in `.opencode/commands/oportunidad.md` and `.opencode/commands/entrevista.md`.

## Content gotchas

- **Public professional data has one source:** `src/features/profile/profile.json` (person, links, languages, skills, experience, education, projects and site config). Don't duplicate its facts in components, SEO or the CV: About Me facts, periods, site metadata, JSON-LD and `public/cv.pdf` are derived from it. Icons and UI-only mappings live in `src/features/profile/index.ts`; types, validation and derivations live in `src/features/profile/model.ts`.
- **The CV is generated:** edit `src/features/profile/cv.ts` for layout changes or `src/features/profile/profile.json` for content; `pnpm run cv` (and the build) regenerates `public/cv.pdf`. Don't add a separate Typst source with profile data.
- **A blog post is one file:** `src/features/blog/posts/<slug>.md`, where the filename is the slug. Metadata lives in strict `key: value` frontmatter (no YAML): `title`, `date` (YYYY-MM-DD), `tags` (comma-separated) and `excerpt` are all required, one per line, between `---` lines. Unknown or missing fields fail the tests and the build (`src/features/blog/frontmatter.ts`).
- Blog copy and most site copy are in **Spanish**; write new content in Spanish.
- Content images often hotlink from GitHub raw URLs; keep that pattern.
- **Private data stays in `.private/`:** offers, tailored CVs/letters, the tracker CSV, interview notes and the story bank belong there. `.private/` is git-ignored and outside `src/`, `public/` and `dist/`; never copy it into the app, commit it or force-add it. Keep files owner-only on Unix (`chmod -R go-rwx .private`) and use fake data in tests.
