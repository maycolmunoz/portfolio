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

Node `^22.18.0 || ^24.0.0 || >=26.0.0`, pnpm y, para generar CV a medida, `pdfinfo` y `pdftotext` (Poppler).

```sh
pnpm install
pnpm run dev
```

## Comandos

| Comando | Descripción |
| --- | --- |
| `pnpm run dev` | Servidor de desarrollo |
| `pnpm run build` | Type-check, regeneración del CV y build de producción |
| `pnpm run preview` | Previsualiza el build |
| `pnpm run type-check` | `vue-tsc --build` |
| `pnpm run lint` | oxlint y ESLint sin corregir |
| `pnpm run lint:fix` | Ambos linters con `--fix` |
| `pnpm test` | Suite de Vitest |
| `pnpm run format` | Formatea el código con Prettier |
| `pnpm run format:check` | Comprueba el formato |
| `pnpm run cv` | Regenera `public/cv.pdf` desde `src/features/profile/profile.json` |
| `pnpm opportunity:cv <carpeta>` | Genera y verifica un CV de una página dentro de una oportunidad privada |
| `pnpm opportunity:track` | Lista y gestiona las oportunidades privadas de `.private/oportunidades.csv` |

## Contenido

- `src/features/profile/profile.json`: única fuente de verdad de los datos públicos del perfil (persona, contacto, idiomas, stack, experiencia, educación, proyectos y configuración del sitio).
- `src/features/profile/index.ts`: adaptadores de presentación (iconos, datos derivados para la web y metadatos SEO).
- `src/features/blog/posts/<slug>.md`: un archivo por artículo. El nombre del archivo es el slug y el frontmatter es estricto:

```md
---
title: Título del artículo
date: 2026-01-31
tags: Laravel, Vue
excerpt: Resumen corto.
---
```

- `src/features/profile/cv.ts`: plantilla del CV en Typst. `scripts/generate-cv.ts` la compila a `public/cv.pdf` usando `profile.json`.

## Herramientas privadas

- Todo lo privado vive en `.private/` (ignorado por git y fuera del build y de `dist/`): ofertas, CV y cartas a medida, tracker y notas de entrevistas. No lo copies a `src/` ni a `public/` ni lo añadas a git.
- `/oportunidad <empleo|cliente> <URL o texto>` evalúa una oferta o brief y crea los documentos privados en `.private/oportunidades/<fecha>-<slug>/`.
- `/entrevista preparar|practicar|registrar <id> [etapa]` prepara, simula o registra entrevistas y mantiene el banco de historias en `.private/entrevistas/historias.md`.
- `pnpm opportunity:track --help` muestra el uso del tracker; `pnpm opportunity:track` lista las oportunidades abiertas y `list --todas` incluye las cerradas.
- En sistemas Unix, restringe los permisos de esos archivos con `chmod -R go-rwx .private`.

## Estructura

```text
src/
  assets/          Tokens, base, componentes y estilos del blog
  components/      Componentes de la home y UI compartida
  composables/     usePageMeta y useTheme
  features/
    profile/       Perfil canónico, modelo, adaptadores y CV
    blog/          Posts, frontmatter y carga de artículos
  lib/             Utilidades puras (fechas)
  views/           Páginas de Vue Router
  router/          Definición de rutas
tests/             Tests de Vitest por dominio
scripts/           Generación del CV, tracker y scripts de oportunidades privadas
.opencode/commands/ Comandos de OpenCode para oportunidades y entrevistas
vite/plugins/      Plugins de build (metadatos y sitemap)
_docs/             Referencia visual y captura
```

Las instrucciones para agentes y las particularidades del contenido están en `AGENTS.md`. La referencia visual está en `_docs/design.md`.

## Deploy

Netlify ejecuta `pnpm run build` y publica `dist/`. El build genera HTML estático por ruta para el blog (`blog.html`, `blog/<slug>.html`, `404.html`) y las reglas de `_redirects`; el sitemap y `robots.txt` también se generan en el build.
