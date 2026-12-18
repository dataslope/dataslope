# ScriptRunner (C# WASM Script Runner)

This directory contains the source for the .NET 11 WebAssembly ScriptRunner
that powers the `/csharp` playground. The compiled output lives in
`cdn-assets/_dotnet/` (served via jsDelivr, see `app/_components/runtime/cdn.ts`).

## Building

Requires the .NET 11 SDK with the `wasm-tools` workload. Without the workload
the publish fails with NETSDK1147.

```bash
dotnet workload install wasm-tools
```

Publish into `bin/` (gitignored), not into `cdn-assets/`: a publish writes
about 250 files and 75 MB (native `.a` and `.c` sources, symbols, ICU data,
satellite assemblies), and the bundle is only the assemblies and the runtime's
own five files. Then write the boot config from the publish's `deps.json`:

```bash
cd script-runner-src
dotnet publish -c Release -o bin/publish
rm -rf ../cdn-assets/_dotnet && mkdir ../cdn-assets/_dotnet
cp bin/publish/*.dll bin/publish/dotnet.js bin/publish/dotnet.native.js bin/publish/dotnet.native.wasm bin/publish/dotnet.runtime.js bin/publish/dotnet.d.ts ../cdn-assets/_dotnet/
python3 generate_boot.py
```

That is 190 files and about 37 MB on .NET 11.0.1 with Roslyn 5.13.

Three settings in `ScriptRunner.csproj` look redundant and are not:

- **`UseMonoRuntime` and `SelfContained`.** The .NET 11 SDK no longer makes a
  `browser-wasm` library self-contained on Mono by default: without either,
  the publish holds five assemblies and no runtime, and with only
  `SelfContained` it silently switches to the CoreCLR runtime pack, which is
  bigger and slower to compile the first program.
- **The project is a library**, so `WasmBuildNative` and
  `WasmGenerateAppBundle` do nothing: there is no relink, no webcil and no
  fingerprinting, and the file names stay plain. `generate_boot.py` writes the
  boot config the SDK would otherwise have generated.

`dotnet.ts` imports `dotnet.boot.js` and passes it to `withConfig`. .NET 11's
`dotnet.js` keeps `withConfigSrc` only as a no-op, so the URL form boots with
no resources at all.

## Architecture

- `Runner.cs`, exposes `[JSExport] RunScript(string code)`, which compiles
  the program with `CSharpCompilation` (top-level statements, C# 15 pinned
  with `LanguageVersion.CSharp15` so the playground's label stays true when
  Roslyn moves) and runs the emitted assembly, and
  `[JSExport] Complete(string code, int position, string otherFilesJson)`,
  which answers the editor's completion popup from the semantic model
  (`SemanticModel.LookupSymbols`, no Workspaces/Features assemblies) over
  the same cached reference assemblies.
- `ScriptRunner.csproj`, targets `browser-wasm` (Mono interpreter mode,
  no AOT) with `Microsoft.CodeAnalysis.CSharp`.
- `main.mjs`, required WasmMainJSPath entry point (no-op; API is via JSExport).

## Shipping a change

The editor discovers `Complete` at boot (`dotnet.ts` looks the export up)
and keeps its static completion tier when the published bundle predates
it. Shipping a change therefore means republishing the bundle: run the
build above, commit the new `cdn-assets/_dotnet/` output, bump
`CDN_ASSETS_TAG` in `app/_components/runtime/cdn.ts`, and push the
matching Git tag on that commit **before anything deploys with it**, a
preview build included, as that file describes. jsDelivr caches a tag's
files for good, so a mistake takes a new tag, never a moved one.

Moving the language version means changing `LanguageVersion` in both places
in `Runner.cs`, `CSHARP_VERSION` in `dotnet.ts`, the labels
`csharpBuild.test.ts` checks, and the feature that test compiles to prove the
version is real.

Each republish adds roughly 14 MB to the repository's history for good,
since nearly every file in the bundle changes.
