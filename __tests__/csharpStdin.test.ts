import { afterEach, describe, expect, it, vi } from "vitest";

import { stdinScript } from "../app/_components/runtime/csharpBuild";
import type { LanguageRuntime, OutputCell } from "../app/_components/types";

/** Every script handed to the .NET host, in order. */
const scripts: string[] = [];

vi.mock("../app/_components/runtime/dotnet", async (original) => ({
  ...(await original<typeof import("../app/_components/runtime/dotnet")>()),
  loadDotnet: async () => ({
    runScript: async (code: string) => {
      scripts.push(code);
      return { stdout: "ok\n", stderr: "", exitCode: 0 };
    },
    isWarm: () => true,
    whenWarm: async () => {},
  }),
}));

const { csharpAdapter } = await import("../app/_components/runtime/csharp");

const PROGRAM = "Console.WriteLine(Console.ReadLine());";
const files = (entries: Record<string, string>) =>
  new Map(
    Object.entries(entries).map(([name, text]) => [
      name,
      new TextEncoder().encode(text),
    ]),
  );

async function run(runtime: LanguageRuntime): Promise<string[]> {
  scripts.length = 0;
  const cells: Array<Partial<OutputCell>> = [];
  await runtime.run(PROGRAM, (cell) => void cells.push(cell));
  expect(cells).toEqual([{ type: "stdout", content: "ok" }]);
  return [...scripts];
}

afterEach(() => {
  scripts.length = 0;
});

describe("the C# runtime's standard input", () => {
  it("is set before every program, from stdin.txt or to nothing", async () => {
    const runtime = await csharpAdapter.init(() => {});

    await runtime.prepareFileSystem?.(files({ "stdin.txt": "Ada\n" }));
    let [input, program] = await run(runtime);
    expect(input).toBe(stdinScript("Ada\n"));
    expect(program).toContain(PROGRAM);

    // The file has been deleted since, and the host still holds its reader.
    await runtime.prepareFileSystem?.(files({ "Program.cs": PROGRAM }));
    [input, program] = await run(runtime);
    expect(input).toBe(stdinScript(null));
    expect(program).toContain(PROGRAM);
  });

  it("adds nothing to the program itself", async () => {
    const runtime = await csharpAdapter.init(() => {});
    await runtime.prepareFileSystem?.(files({ "stdin.txt": "Ada\n" }));
    const [, program] = await run(runtime);
    expect(program).toBe(`#line 1 "Program.cs"\n${PROGRAM}`);
  });
});
