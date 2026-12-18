// Shared mago_fmt WASM loader (PHP playground); singleton so the WASM
// compiles once per page. The JS glue comes from the npm package and
// this binary from jsDelivr, so the two are one build: the package is pinned
// exactly and `wasmCdnPins.test.ts` keeps this constant equal to it.
const MAGO_FMT_VERSION = "1.66.2";

let magoFmtInitPromise: Promise<{
  format: (code: string, filename?: string) => string;
}> | null = null;

export function getMagoFmt() {
  if (!magoFmtInitPromise) {
    magoFmtInitPromise = (async () => {
      const mod = await import("@wasm-fmt/mago_fmt/web");
      await mod.default(
        `https://cdn.jsdelivr.net/npm/@wasm-fmt/mago_fmt@${MAGO_FMT_VERSION}/mago_fmt_bg.wasm`,
      );
      return { format: mod.format };
    })();
  }
  return magoFmtInitPromise;
}
