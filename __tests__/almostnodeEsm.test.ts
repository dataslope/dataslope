/**
 * `import` and `export` in the JavaScript and TypeScript playgrounds, run
 * through the real almostnode runtime.
 *
 * The entry file is wrapped in an async function before almostnode sees it,
 * and almostnode's own transform gave up on an import in there: only two
 * forms worked, and `import * as path from 'path'` was reported as "Cannot
 * use import statement outside a module".
 */
import { describe, expect, it } from "vitest";

import { AlmostNodeRunner } from "../app/_components/runtime/almostnode-worker-shared";
import { esmToCjs } from "../app/_components/runtime/esmToCjs";
import { isTsPath, transpileTs, tsToJsPath } from "../app/_components/runtime/tsTranspile";

const encode = (text: string) => new TextEncoder().encode(text);

/** Run a workspace the way the workers do, TypeScript files included. */
async function run(
  files: Record<string, string>,
  entry = "index.js",
): Promise<{ stdout: string; error: string | null }> {
  const compile = (path: string, source: string) =>
    isTsPath(path) ? transpileTs(source, path).outputText : source;
  const runner = new AlmostNodeRunner();
  runner.stage(
    Object.entries(files).map(([path, source]) => [path, encode(source)]),
    (path, bytes) => [
      [tsToJsPath(path), encode(compile(path, new TextDecoder().decode(bytes)))],
    ],
  );
  let stdout = "";
  const { error } = await runner.run(
    `/${tsToJsPath(entry)}`,
    () => compile(entry, files[entry]),
    { write: (_channel, text) => { stdout += text; } },
  );
  return { stdout, error };
}

/** Run one file and expect it to finish without an error. */
async function print(source: string, others: Record<string, string> = {}): Promise<string> {
  const { stdout, error } = await run({ "index.js": source, ...others });
  expect(error).toBeNull();
  return stdout.trimEnd();
}

const MATH = `export const PI = 3;
export function area(r) { return PI * r * r; }
export let hits = 0;
export const hit = () => { hits += 1; };
export default class Circle { size() { return area(2); } }
`;

describe("every form of static import", () => {
  it.each([
    ["namespace", `import * as path from 'path';\nconsole.log(path.join("a", "b"));`],
    ["default", `import path from 'path'\nconsole.log(path.join("a", "b"))`],
    ["named", `import { join } from 'path';\nconsole.log(join("a", "b"));`],
    ["renamed", `import { join as glue } from "path";\nconsole.log(glue("a", "b"));`],
    ["default and named", `import path, { join } from 'path';\nconsole.log(join("a", "b"), path.sep);`],
    ["default and namespace", `import path, * as ns from 'path';\nconsole.log(ns.join("a", "b"), path.sep);`],
    ["several lines", `import {\n  join,\n  sep,\n} from 'path';\nconsole.log(join("a", "b"), sep);`],
    ["default by name", `import { default as path } from 'path';\nconsole.log(path.join("a", "b"));`],
    ["below the code", `console.log(join("a", "b"));\nimport { join } from 'path';`],
  ])("%s", async (_name, source) => {
    expect(await print(source)).toMatch(/^a\/b( \/)?$/);
    // `node:` names the same module.
    expect(await print(source.replace(/(['"])path\1/, "'node:path'"))).toMatch(/^a\/b( \/)?$/);
  });

  it("side effect only", async () => {
    const others = { "setup.js": `console.log("setup ran");` };
    expect(await print(`import './setup.js';\nconsole.log("then main");`, others)).toBe(
      "setup ran\nthen main",
    );
  });

  it("a built-in that is a function, with its own named exports", async () => {
    const source = `import EventEmitter, { once } from 'node:events';
import assert, { strictEqual } from 'node:assert';
const e = new EventEmitter();
e.on("x", (v) => console.log("got", v));
e.emit("x", 1);
assert(true);
strictEqual(1, 1);
console.log(typeof once);`;
    expect(await print(source)).toBe("got 1\nfunction");
  });
});

describe("imports of other files in the workspace", () => {
  it("reads named, default and namespace exports", async () => {
    const source = `import Circle, { PI, area } from './math.js';
import * as math from './math';
console.log(PI, area(1), new Circle().size(), math.area === area);`;
    expect(await print(source, { "math.js": MATH })).toBe("3 3 12 true");
  });

  it("sees a live value, not a copy", async () => {
    const source = `import { hits, hit } from './math.js';
hit();
hit();
console.log(hits);`;
    expect(await print(source, { "math.js": MATH })).toBe("2");
  });

  it("follows re-exports", async () => {
    const source = `import total, { a, sum, bee } from './all.js';
console.log(total, a, sum(1, 2), bee.add(3, 4));`;
    const others = {
      "a.js": `export const a = 1;\nexport default "not re-exported by a star";`,
      "b.js": `export function add(x, y) { return x + y; }`,
      "all.js": `export * from './a.js'
export * as bee from './b.js'
export { add as sum } from './b.js'
const total = 9
export { total as default }`,
    };
    expect(await print(source, others)).toBe("9 1 3 7");
  });

  it("takes every kind of default export", async () => {
    const source = `import f from './f.js';
import arrow from './arrow.js';
import C from './c.js';
import value from './value.js';
console.log(f.name, f(), arrow.name, arrow(), C.name, value);`;
    const others = {
      "f.js": `export default function () { return 1 }`,
      "arrow.js": `export default () => 2`,
      "c.js": `export default class {}`,
      "value.js": `export default (1, 3)\n;[1].forEach((x) => x)`,
    };
    expect(await print(source, others)).toBe("default 1 default 2 default 3");
  });

  it("lets two files import each other", async () => {
    const others = {
      "even.js": `import { odd } from './odd.js';\nexport function even(n) { return n === 0 || odd(n - 1); }`,
      "odd.js": `import { even } from './even.js';\nexport const odd = (n) => n !== 0 && even(n - 1);`,
    };
    expect(await print(`import { even } from './even.js';\nconsole.log(even(10), even(7));`, others)).toBe(
      "true false",
    );
  });

  it("mixes with CommonJS in both directions", async () => {
    const others = {
      "math.js": MATH,
      "lib.js": `const { PI } = require('./math.js');\nmodule.exports = { twice: () => PI * 2 };`,
    };
    expect(
      await print(`import lib, { twice } from './lib.js';\nconsole.log(lib.twice(), twice());`, others),
    ).toBe("6 6");
  });

  it("prints a namespace the way Node does", async () => {
    const others = { "m.js": `export const one = 1;\nexport default "d";` };
    expect(await print(`import * as m from './m.js';\nconsole.log(m);`, others)).toBe(
      "[Module: null prototype] { default: 'd', one: 1 }",
    );
  });

  it("says which name a module does not export", async () => {
    const { error } = await run({
      "index.js": `import { nope } from './math.js';\nconsole.log(nope);`,
      "math.js": MATH,
    });
    expect(error).toContain(
      "The requested module './math.js' does not provide an export named 'nope'",
    );
  });
});

describe("the rest of the file", () => {
  it("leaves import and export alone inside strings, templates and comments", async () => {
    const text = [
      "const t = `import x from 'y'",
      "export default 1`;",
      `console.log("import { a } from 'b'", 'export {}');`,
      "// import z from 'q'",
      "/* export const k = 1 */",
      "console.log(t);",
    ].join("\n");
    const printed = "import { a } from 'b' export {}\nimport x from 'y'\nexport default 1";
    expect(esmToCjs(text)).toEqual({ code: text, error: null });
    expect(await print(text)).toBe(printed);
    // And next to an import that does have to be rewritten.
    expect(await print(`import { sep } from 'path';\n${text}\nconsole.log(sep);`)).toBe(
      `${printed}\n/`,
    );
  });

  it("only rewrites the uses that mean the import", async () => {
    const source = `import { join, sep } from 'path';
function param(join) { return join + 1; }
{ const join = 5; console.log("block", join); }
for (const join of [6]) console.log("loop", join);
try { throw 7; } catch (join) { console.log("catch", join); }
class Path { join() { return join("m", "n"); } }
function hoisted() { return typeof sep; if (0) { var sep; } }
console.log(param(1), { join: 1, sep }, { join: join("x", "y") }, new Path().join(), hoisted());
console.log(\`\${join("t", "u")}\`, ((a = join("d", "e")) => a)());`;
    expect(await print(source)).toBe(
      "block 5\nloop 6\ncatch 7\n2 { join: 1, sep: '/' } { join: 'x/y' } m/n undefined\nt/u d/e",
    );
  });

  it("does not join a rewritten call to a line that has no semicolon", async () => {
    const source = `import { join } from 'path'
const a = 1
join("a")
const b = [2]
join("b")
if (a) join("c")
else join("d")
console.log(a, b)`;
    expect(await print(source)).toBe("1 [ 2 ]");
  });

  it("still reads import(), import.meta and createRequire", async () => {
    const source = `import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { PI } = await import('./math.js');
console.log(PI, require('./math.js').PI, import.meta.url);`;
    expect(await print(source, { "math.js": MATH })).toBe("3 3 file:///index.js");
  });

  it("keeps every line where it was", () => {
    const source = `#!/usr/bin/env node
import {
  join,
} from 'path';
export { join };
export default {
  a: 1,
};
run();
import 'fs';`;
    const { code } = esmToCjs(source);
    expect(code.split("\n")).toHaveLength(source.split("\n").length);
    expect(code.split("\n")[8]).toContain("run();");
  });
});

describe("errors in a file that uses imports", () => {
  it("names the line in the entry and in an imported file", async () => {
    const { error } = await run({
      "index.js": `import { fail } from './lib.js';\n\nfail();`,
      "lib.js": `import { join } from 'path';\n\nexport function fail() {\n  throw new Error(join("a", "b"));\n}`,
    });
    expect(error).toContain("Error: a/b");
    expect(error).toContain("/lib.js:4:");
    expect(error).toContain("/index.js:3:");
  });

  it("names the line of an error that is logged, whatever ran before", async () => {
    await run({ "index.js": `console.log(new Error("first run").stack);` });
    const { stdout } = await run({
      "app.js": `import { make } from './lib.js';\n\nconsole.log(make());`,
      "lib.js": `export const n = 1;\nexport const make = () => new Error("logged");`,
    }, "app.js");
    expect(stdout).toContain("/lib.js:2:");
    expect(stdout).toContain("/app.js:3:");
  });

  it("calls a function by its own name, and an import a constant", async () => {
    const call = await run({
      "index.js": `import { PI } from './math.js';\nPI();`,
      "math.js": MATH,
    });
    expect(call.error).toContain("TypeError: PI is not a function");
    const assign = await run({
      "index.js": `import { PI } from './math.js';\nPI = 4;`,
      "math.js": MATH,
    });
    expect(assign.error).toContain("TypeError: Assignment to constant variable.");
  });

  it("reports the real mistake, not the import above it", async () => {
    const { error } = await run({
      "index.js": `import * as path from 'path';\nconst x = ;`,
    });
    expect(error).toContain("SyntaxError: Unexpected token");
    expect(error).not.toContain("outside a module");
  });
});

describe("TypeScript", () => {
  it("runs the same forms, across .ts and .js files", async () => {
    const { stdout, error } = await run(
      {
        "index.ts": `import * as path from 'node:path';
import greet, { type Options, PI } from './greet';
import type { Options as O } from './greet.ts';
import { PI as same } from './greet.ts';
import plain, { other } from './plain.js';
const options: Options = { n: 1 };
const again: O = options;
console.log(path.join("a", "b"), greet(again), PI, same, plain, other);`,
        "greet.ts": `export interface Options { n: number }
export const PI = 3;
export default (o: Options): number => o.n + PI;`,
        "plain.js": `const local = 7;\nexport default local;\nexport const other = local + 1;`,
      },
      "index.ts",
    );
    expect(error).toBeNull();
    expect(stdout).toBe("a/b 4 3 3 7 8\n");
  });
});
