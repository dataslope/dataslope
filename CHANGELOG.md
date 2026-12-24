# Changelog

Changes that reach readers or contributors, newest first. Routine content and
dependency bumps are left to the git history; an entry here is for anything
that deletes data, changes what a contributor has to install, or needs a step
run by hand.

## 2026-12-24

### Tailwind is gone

- Every component now has a plain `.module.css` file beside it, and the shared
  ones in `components/ui/` are documented in `components/ui/README.md`. Tailwind
  classes in a `className` no longer do anything.
- `app/reset.css` (the base reset) replaces `app/tailwind.css`, and the lessons
  load Fumadocs' ready-made stylesheet. `tailwindcss`, `@tailwindcss/postcss`,
  `tailwind-merge`, `class-variance-authority` and `@radix-ui/react-slot` are no
  longer direct dependencies, and `postcss.config.mjs` and `components.json`
  are removed. Run `npm install` after pulling.
- The Tailwind option for web previews in lessons is unchanged: it loads
  Tailwind's browser build inside the preview.

## 2026-12-19

### Node 26 is required

- `.node-version` says `26`, and `engines` in `package.json` (and in `video/`
  and `cloudflare-cors-proxy/`) says `>=26`. Node 26 has been the active LTS
  line since 2026-10-28; Node 24 moved to maintenance on 2026-10-20. Every
  workflow reads its version from `.node-version`, as does Workers Builds,
  which installs 26 at the start of each build because its image only
  preinstalls 22 and 24.
- npm is unchanged: Node 26.15 bundles the same npm 11.21 as Node 24.24, so
  the `allowScripts` approvals below still apply as they are.
- **Node 25 and later define `localStorage` and `sessionStorage` on the
  server**, where Node 24 had neither. `localStorage` is `undefined` but
  present on `globalThis`, and reading it without `--localstorage-file`
  prints an `ExperimentalWarning`; `sessionStorage` is a working in-memory
  store. Production runs on Workers and is unaffected; the build's prerender
  and the generators run on Node. Nothing here detects the browser by testing
  for either global, and every `sessionStorage` write sits in an effect or an
  event handler, so prerendering never writes one; the one prerendered read
  of `localStorage` (`readSavedCode`) now returns early on the server, as its
  neighbours already did. Use `typeof window === "undefined"` to detect the
  server, never the storage globals.
- `@types/node` follows the runtime, at `^26`.

### Orphaned Postgres drafts are no longer deleted

The playgrounds sweep up workspaces that no list refers to, and delete one
unprompted only when it is empty. "Empty" meant nothing in `files/` or `db/`,
but a Postgres workspace keeps its database in `postgres-19/`, so an orphaned
Postgres draft full of tables was deleted as if it held nothing. A workspace
now counts as empty only when it holds no file besides its `meta.json`, not
counting a retired PostgreSQL 18 cluster.

## 2026-12-18

### PostgreSQL 19, and every saved Postgres database is deleted

The Postgres playground and the Postgres SQL cards now run **PostgreSQL 19.0
on PGlite 0.6.3**, up from PostgreSQL 18.7 on PGlite 0.5.17.

A PostgreSQL data directory only opens on the major version that wrote it, so
nothing saved under 18 can be opened by 19. Those databases are deleted, not
converted:

- **In the browser.** A workspace's database now lives in OPFS under
  `workspaces/<id>/postgres-19`. The old `workspaces/<id>/postgres` folder is
  deleted the first time the workspace opens on the new build, and the
  workspace starts again from its sample database. Query tabs survive, because
  they are kept in `localStorage` rather than in the database; the tables they
  query do not.
- **Cloud saves and share links.** A Postgres save or share carries the raw
  data directory, so every one made before the deploy is deleted, its D1 row
  and its R2 object both, by the one-off step below.

Not affected: a database downloaded with **Export database** is a `.sql` dump
and imports into PostgreSQL 19 as before, and SQLite and DuckDB workspaces,
saves and shares are untouched.

**Step to run after the deploy.** Take the time the deployment went live from
the Cloudflare dashboard, in UTC, and pass it as `--before`. Saves updated
after it were written by PostgreSQL 19 and are kept. Until this runs, opening
an old save fails with "PGlite failed to initialize properly".

```bash
node scripts/drop-postgres-18-saves.mjs --before 2026-12-18T12:00:00Z --dry-run
```

```bash
node scripts/drop-postgres-18-saves.mjs --before 2026-12-18T12:00:00Z --remote
```

It goes through `wrangler` and its login, like `npm run db:migrate:remote`,
and is safe to run again.

### Node 24 is required

- `.node-version` says `24`, and `engines` in `package.json` (and in `video/`
  and `cloudflare-cors-proxy/`) says `>=24`. Every workflow reads its Node
  version from `.node-version`, and so does Cloudflare Workers Builds, whose
  default was already 24.
- **npm 11, which Node 24 bundles, runs no dependency install script that
  `allowScripts` in `package.json` has not approved.** `esbuild`, `workerd`
  and `@swc/core` are approved. `node-liblzma` and `@mongodb-js/zstd` are
  denied: they are native optional dependencies of `just-bash` that the site
  never loads. A new dependency with an install script makes `npm install`
  print a warning naming it; review it with `npm install-scripts ls`, then
  `npm install-scripts approve <name>` or `npm install-scripts deny <name>`.
- `@types/node` follows the runtime, at `^24`.

### C# 15 on .NET 11

- The C# playground and the C# blocks in lessons now compile **C# 15** with
  Roslyn 5.13 on **.NET 11.0.1**, up from .NET 10.0.7 and Roslyn 4.14. .NET 11
  is supported until 2028-11-14, the same day as .NET 10.
- **The old label was wrong.** It said C# 14, but Roslyn 4.14 predates C# 14
  and compiled C# 13. `Runner.cs` now pins `LanguageVersion.CSharp15` rather
  than taking Roslyn's latest, and `__tests__/csharpBuild.test.ts` compiles a
  union, which needs both C# 15 and the .NET 11 library, so the label cannot
  drift from the compiler again unnoticed.
- The bundle is served from a new jsDelivr tag, `v1.0.5-cdn-assets`. It is
  190 files and 37.3 MB (14.3 MB gzipped), up from 183 files and 35.5 MB.
- .NET 11's `dotnet.js` keeps `withConfigSrc` only as a no-op, so `dotnet.ts`
  now imports `dotnet.boot.js` and passes it to `withConfig`.
- `script-runner-src/README.md` has build steps that work: the old ones
  published 250 files into `cdn-assets/` and ran `generate_boot.py` against a
  folder that does not exist.

### Dependency upgrades

Every npm package and in-browser runtime moved to its latest release, apart
from the holds listed below. The changes worth knowing about:

- **Polar.** `@polar-sh/better-auth` 3.0.3 and `@polar-sh/sdk` 1.9.0, which
  require Node 24. `lib/billing/polar.ts` uses the SDK's dated `2026-10` API,
  whose fields are snake_case (`external_id`, `active_subscriptions`,
  `product_id`).
- **better-auth 1.7.** Its startup schema check is off
  (`database.validateSchema: false`); `__tests__/authSchema.test.ts` checks the
  D1 migrations against the schema better-auth expects instead.
- **Plotly.js 4 and plotly.py 7.** plotly.py 7 removed the Mapbox functions, so
  the Plotly course now teaches `px.scatter_map` with `map_style`.
- **Runtimes.** Pyodide 314.0.8, SQLite 3.55, CheerpJ 5.0, php-wasm 0.2.0,
  Mermaid 11.17.2, KaTeX 0.19 and the four code formatters (clang-format,
  ruff, mago, web_fmt).
- **Held back.** TypeScript stays on 6.0.3, because TypeScript 7 ships no
  JavaScript API and the in-browser TypeScript runtime
  (`runtime/tsTranspile.ts`, `runtime/ts-language-worker.ts`) is built on it.
  ESLint stays on 9, because `eslint-plugin-react`, `eslint-plugin-import` and
  `eslint-plugin-jsx-a11y`, which `eslint-config-next` brings in, do not
  accept 10 yet. `fumadocs-mdx` is pinned to 15.5.1, because 15.5.2 and later
  import esbuild at runtime, which Turbopack cannot bundle.
