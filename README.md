# Portfolio — Maycol Muñoz

![Screenshot](./_docs/Screenshot.png)

Portafolio personal y blog de Maycol Muñoz, desarrollador full stack. SPA en Vue 3, Vite y TypeScript, desplegada en Netlify.

## Stack

- Vue 3 + Vue Router
- Vite + TypeScript
- Tailwind CSS 4 (configuración CSS-first en `src/assets/`)
- `@unhead/vue` para metadatos y `marked` para el blog
- Vitest, ESLint + oxlint y Prettier

## Requisitos

Node `^22.12.0 || ^24.0.0 || >=26.0.0` y pnpm.

```sh
pnpm install
pnpm run dev
```

## Comandos

| Comando | Descripción |
| --- | --- |
| `pnpm run dev` | Servidor de desarrollo |
| `pnpm run build` | Type-check y build de producción |
| `pnpm run preview` | Previsualiza el build |
| `pnpm run type-check` | `vue-tsc --build` |
| `pnpm run lint` | oxlint y ESLint sin corregir |
| `pnpm run lint:fix` | Ambos linters con `--fix` |
| `pnpm test` | Suite de Vitest |
| `pnpm run format` | Formatea el código con Prettier |
| `pnpm run format:check` | Comprueba el formato |
| `pnpm run cv` | Regenera `public/cv.pdf` desde `_docs/cv.typ` |

## Contenido

- `src/content/portfolio.ts`: perfil, contacto, stack, experiencia, educación y proyectos.
- `src/content/site.ts`: nombre, URL, descripción y redes para SEO.
- `src/content/blog/<slug>.md`: un archivo por artículo. El nombre del archivo es el slug y el frontmatter es estricto:

```md
---
title: Título del artículo
date: 2026-01-31
tags: Laravel, Vue
excerpt: Resumen corto.
---
```

- `_docs/cv.typ`: fuente del CV en Typst.

## Estructura

```text
src/
  assets/          Tokens, base, componentes y estilos del blog
  components/      Componentes globales y de la home
  composables/     usePageMeta y useTheme
  content/         Datos del portafolio y posts del blog
  lib/             Utilidades puras (fechas, sitemap, frontmatter)
  views/           Páginas de Vue Router
  router/          Definición de rutas
vite/plugins/      Plugins de build (metadatos y sitemap)
```

Las instrucciones para agentes y las particularidades del contenido están en `AGENTS.md`. La referencia visual está en `_docs/design.md`.

## Deploy

Netlify ejecuta `pnpm run build` y publica `dist/`. El fallback de la SPA está en `public/_redirects`; el sitemap y `robots.txt` se generan en el build.
