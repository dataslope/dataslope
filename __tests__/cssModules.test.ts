import { describe, it, expect } from "vitest";
import { globSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * Every `styles.name` a component reads must exist in the CSS module it
 * imports. A missing one is `undefined` at run time: nothing fails to build,
 * and the element renders unstyled.
 */
const ROOT = path.resolve(__dirname, "..");
const FILES = globSync("{app,components}/**/*.tsx", { cwd: ROOT });

function missingClasses(file: string): string[] {
  const source = readFileSync(path.join(ROOT, file), "utf8");
  const missing: string[] = [];
  for (const [, name, target] of source.matchAll(
    /^import (\w+) from "([^"]+\.module\.css)";$/gm,
  )) {
    const css = target.startsWith("@/")
      ? path.join(ROOT, target.slice(2))
      : path.join(ROOT, path.dirname(file), target);
    const classes = new Set(
      [...readFileSync(css, "utf8").matchAll(/\.([A-Za-z_][\w-]*)/g)].map((m) => m[1]),
    );
    for (const [, used] of source.matchAll(new RegExp(`\\b${name}\\.([A-Za-z_]\\w*)`, "g"))) {
      if (!classes.has(used)) missing.push(`${name}.${used}`);
    }
  }
  return missing;
}

describe("CSS modules", () => {
  it("define every class the components use", () => {
    const missing = Object.fromEntries(
      FILES.map((file) => [file, missingClasses(file)] as const).filter(([, m]) => m.length),
    );
    expect(FILES.length).toBeGreaterThan(100);
    expect(missing).toEqual({});
  });
});
