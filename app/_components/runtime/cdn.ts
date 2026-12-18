// jsDelivr config for the C# .NET WASM bundle (~35 MB), committed under
// cdn-assets/_dotnet/ but deliberately kept out of public/ so this origin
// never serves it (see the outputFileTracingExcludes note in
// next.config.ts). After changing anything under cdn-assets/, bump
// CDN_ASSETS_TAG and push a matching Git tag on the commit that holds the
// new files, before anything (a preview build included) deploys with it:
//   git tag v1.0.5-cdn-assets <commit> && git push origin v1.0.5-cdn-assets
// jsDelivr caches a tag's files for good, so a mistake takes a new tag,
// never a moved one.

export const CDN_ASSETS_TAG = "v1.0.5-cdn-assets";

export const CDN_BASE_URL = `https://cdn.jsdelivr.net/gh/dataslope/dataslope@${CDN_ASSETS_TAG}/cdn-assets`;

// Pyodide (CPython 3.14 in WASM), loaded by pyodide-worker.ts. The `pyodide`
// npm package is the headless runtime the block-output generator executes
// lessons with, so the two must agree (`wasmCdnPins.test.ts`): a lesson's
// prepopulated output and the reader's own Run come from the same build.
export const PYODIDE_VERSION = "314.0.8";
export const PYODIDE_INDEX_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

// PGlite (PostgreSQL 19 in WASM). npm supplies only the types; the runtime
// is fetched from jsDelivr. Kept equal to the lockfile by `wasmCdnPins.test.ts`.
export const PGLITE_VERSION = "0.6.3";
export const PGLITE_CDN = `https://cdn.jsdelivr.net/npm/@electric-sql/pglite@${PGLITE_VERSION}/dist/index.js`;
export const PGLITE_WORKER_CDN = `https://cdn.jsdelivr.net/npm/@electric-sql/pglite@${PGLITE_VERSION}/dist/worker/index.js`;

// The official SQLite WASM build. As with PGlite, npm supplies only the types
// and the runtime comes from jsDelivr; `wasmCdnPins.test.ts` keeps the two equal.
export const SQLITE_WASM_VERSION = "3.55.0-build1";
export const SQLITE_WASM_CDN = `https://cdn.jsdelivr.net/npm/@sqlite.org/sqlite-wasm@${SQLITE_WASM_VERSION}/dist/index.mjs`;

// Java's tools.jar (~18 MB), published as the `dataslope-tools-jar` npm
// package and fetched from unpkg — jsDelivr returns 403 for .jar files and
// GitHub release assets send no CORS header. To ship a new jar: replace
// tools-jar/tools.jar, bump tools-jar/package.json, run
// `npm run publish:tools-jar`, then bump TOOLS_JAR_VERSION to match.
export const TOOLS_JAR_VERSION = "1.0.0";
export const TOOLS_JAR_CDN = `https://unpkg.com/dataslope-tools-jar@${TOOLS_JAR_VERSION}/tools.jar`;

// Plotly.js (~4.4 MB) loads from jsDelivr on demand so it never lands in
// the client or Worker bundles. Intentionally NOT in package.json; this
// constant is the single version pin.
export const PLOTLY_VERSION = "4.3.1";
export const PLOTLY_CDN = `https://cdn.jsdelivr.net/npm/plotly.js-dist-min@${PLOTLY_VERSION}/+esm`;

// Mermaid likewise loads from jsDelivr on demand (see mdx/mermaid.tsx).
// Intentionally NOT in package.json; this constant is the single pin.
export const MERMAID_VERSION = "11.17.2";
export const MERMAID_CDN = `https://cdn.jsdelivr.net/npm/mermaid@${MERMAID_VERSION}/+esm`;

// TypeScript compiler for JS/TS intellisense (ts-language-worker.ts),
// loaded via importScripts so it stays out of the client chunks. Keep
// TYPESCRIPT_VERSION in sync with `typescript` in package.json, and keep
// it on the 5.x/6.x line: typescript@7 on npm is the native (Go) compiler,
// shipped as platform binaries with no `lib/typescript.js` to import.
export const TYPESCRIPT_VERSION = "6.0.3";
export const TYPESCRIPT_CDN_BASE = `https://cdn.jsdelivr.net/npm/typescript@${TYPESCRIPT_VERSION}`;

// esbuild-wasm powers the React/TSX transform + bundle step (see
// esbuild-worker.ts); pulled via importScripts on first boot. The
// `esbuild-wasm` devDependency is pinned to the same exact version, because
// scripts/build-react-bundles.mjs precompiles lesson previews with it and
// refuses to run on a mismatch.
export const ESBUILD_WASM_VERSION = "0.28.2";
export const ESBUILD_WASM_CDN_BASE = `https://cdn.jsdelivr.net/npm/esbuild-wasm@${ESBUILD_WASM_VERSION}`;

// Tailwind's in-browser compiler, injected into web previews that opt in
// via `previewTailwind`. It's a development-time compiler — don't reuse
// this pin for anything that ships production pages.
export const TAILWIND_BROWSER_VERSION = "4.3.5";
export const TAILWIND_BROWSER_CDN = `https://cdn.jsdelivr.net/npm/@tailwindcss/browser@${TAILWIND_BROWSER_VERSION}`;

// esm.sh serves npm packages as ES modules; the React preview rewrites
// bare imports to pinned esm.sh URLs (see esmResolve.ts).
export const ESM_SH_ORIGIN = "https://esm.sh";

// parquet-wasm's binary (~6.5 MB), fetched on demand by the SQL playgrounds'
// parquet import/export. The npm package supplies the wasm-bindgen JS glue
// that this binary is instantiated with, so the two are one build: a mismatch
// is not a graceful degradation but a LinkError naming a `__wbg_*` symbol, and
// every parquet import and export fails. `parquet-wasm` is therefore pinned
// exactly in package.json, and `wasmCdnPins.test.ts` fails the build if this
// constant and the locked version ever drift apart.
export const PARQUET_WASM_VERSION = "0.9.0";
export const PARQUET_WASM_CDN = `https://cdn.jsdelivr.net/npm/parquet-wasm@${PARQUET_WASM_VERSION}/esm/parquet_wasm_bg.wasm`;

// wasm-xlsxwriter's binary, fetched on demand by the Excel export paths, and
// the same two-halves-of-one-build arrangement as parquet-wasm above: pinned
// exactly, checked by `wasmCdnPins.test.ts`. The URL was left at 0.13.0 while
// npm moved the glue to 0.13.1; that pair happened to still link, which is
// luck rather than a property of patch releases.
export const WASM_XLSXWRITER_VERSION = "0.13.3";
export const WASM_XLSXWRITER_CDN = `https://cdn.jsdelivr.net/npm/wasm-xlsxwriter@${WASM_XLSXWRITER_VERSION}/web/wasm_xlsxwriter_bg.wasm`;

// React type declarations for TSX intellisense, lazily fetched and mounted
// at node_modules paths by the TS language worker. Keep the majors aligned
// with REACT_VERSION in esmResolve.ts.
export const REACT_TYPES_VERSION = "19.3.4";
export const REACT_DOM_TYPES_VERSION = "19.3.0";
export const CSSTYPE_VERSION = "3.2.4";
