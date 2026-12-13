# AGENTS.md

Vue 3 + Vite + TypeScript portfolio SPA. Deployed on Netlify.

## Commands

- Use **pnpm**, not npm (repo is pnpm-locked).
- `pnpm run dev` — dev server
- `pnpm run type-check` — `vue-tsc --build` (incremental; run before lint if the tsbuildinfo is stale)
- `pnpm run lint` — `oxlint && eslint . --cache` (no auto-fix)
- `pnpm run lint:fix` — `oxlint --fix && eslint . --fix --cache`
- `pnpm test` — Vitest unit tests for dates, blog consistency and sitemap
- `pnpm run build` — type-check then `vite build` (already covers the check)
- `pnpm run format` — prettier on code files under `src/`
- `pnpm run cv` — regenera `public/cv.pdf` desde `_docs/cv.typ` (Typst vía `@flukxr/typst-cli`)

## Architecture

- `@` alias → `src` (vite.config.ts + tsconfig).
- Route components live in `src/views`; components used only by the home live in `src/components/home`.
- Tailwind CSS 4 via `@tailwindcss/vite`; config is CSS-first in `src/assets/main.css`, which imports tokens, base, components and blog styles (no `tailwind.config`).
- Dark mode: `src/composables/useTheme.ts` toggles the `.dark` class on `document.documentElement`; use `dark:` variants.
- SEO/meta via `@unhead/vue` — use `src/composables/usePageMeta.ts` in views (accepts refs/getters). Site metadata lives in `src/content/site.ts`; the static head and JSON-LD values in `index.html` are injected from it by `vite/plugins/html-meta.ts`.
- `sitemap.xml` and `robots.txt` are generated at build time from the frontmatter of `src/content/blog/*.md` (plugin in `vite/plugins/sitemap.ts`); the build fails if a post's frontmatter is missing or invalid. Don't edit them by hand.
- Per-route static head for non-JS crawlers requires prerender/SSG, which is not implemented; the SPA updates head tags in the browser.
- Router uses `createWebHistory`; Netlify SPA fallback lives in `public/_redirects` (`/* /index.html 200`).

## Content gotchas

- **All site content is code.** Edit `src/content/portfolio.ts` (personal info, stack, projects, education, contacts) to change the site — no CMS or data files.
- **A blog post is one file:** `src/content/blog/<slug>.md`, where the filename is the slug. Metadata lives in strict `key: value` frontmatter (no YAML): `title`, `date` (YYYY-MM-DD), `tags` (comma-separated) and `excerpt` are all required, one per line, between `---` lines. Unknown or missing fields fail the tests and the build (`src/lib/blog-frontmatter.ts`).
- Blog copy and most site copy are in **Spanish**; write new content in Spanish.
- Content images often hotlink from GitHub raw URLs; keep that pattern.
