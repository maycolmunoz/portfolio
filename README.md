# Portfolio

![Screenshot](./_docs/Screenshot.png)

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

Requires Node `^22.12.0 || ^24.0.0 || >=26.0.0` and pnpm.

```sh
pnpm install
pnpm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm run dev` | Development server |
| `pnpm run build` | Type-check and production build |
| `pnpm run preview` | Preview the production build |
| `pnpm run type-check` | `vue-tsc --build` |
| `pnpm run lint` | Run oxlint and ESLint without fixing |
| `pnpm run lint:fix` | Run both linters with `--fix` |
| `pnpm test` | Run the Vitest suite |
| `pnpm run format` | Format code files with Prettier |
| `pnpm run format:check` | Check formatting without writing |
| `pnpm run cv` | Regenerate `public/cv.pdf` from `_docs/cv.typ` |
