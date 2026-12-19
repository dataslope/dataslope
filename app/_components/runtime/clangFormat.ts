// Shared clang-format WASM loader (C/C++/Java/C# playgrounds); singleton
// so the ~2 MB WASM compiles once per page. The JS glue comes from the npm package and
// this binary from jsDelivr, so the two are one build: the package is pinned
// exactly and `wasmCdnPins.test.ts` keeps this constant equal to it.
export const CLANG_FORMAT_VERSION = "23.1.7";

let clangFormatInitPromise: Promise<{
  format: (src: string, fname: string, style?: string) => string;
}> | null = null;

export function getClangFormat() {
  if (!clangFormatInitPromise) {
    clangFormatInitPromise = (async () => {
      const mod = await import("@wasm-fmt/clang-format/web");
      await mod.default(
        `https://cdn.jsdelivr.net/npm/@wasm-fmt/clang-format@${CLANG_FORMAT_VERSION}/clang-format.wasm`,
      );
      return { format: mod.format };
    })();
  }
  return clangFormatInitPromise;
}
