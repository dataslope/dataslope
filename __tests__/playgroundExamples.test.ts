/**
 * Loading an example on every playground that has them.
 *
 * An example with no files of its own used to replace the open editor's text
 * and leave the rest of the workspace alone, so five of the web playground's
 * seven opened under an error from the starter's `script.js`.
 */
import { describe, expect, it } from "vitest";

import { planExample } from "../app/_components/playgroundExamples";
import {
  defaultFiles,
  primaryEntryFilename,
  type PlaygroundFile,
} from "../app/_components/playgroundTabs";
import { cAdapter } from "../app/_components/runtime/c";
import { cppAdapter } from "../app/_components/runtime/cpp";
import { csharpAdapter } from "../app/_components/runtime/csharp";
import { javaAdapter } from "../app/_components/runtime/java";
import { javascriptAdapter } from "../app/_components/runtime/javascript";
import { phpAdapter } from "../app/_components/runtime/php";
import { pythonAdapter } from "../app/_components/runtime/python";
import { rAdapter } from "../app/_components/runtime/r";
import { reactAdapter } from "../app/_components/runtime/react";
import { typescriptAdapter } from "../app/_components/runtime/typescript";
import { webAdapter } from "../app/_components/runtime/web";
import type { ExampleSnippet, LanguageAdapter } from "../app/_components/types";

const ADAPTERS = [
  cAdapter,
  cppAdapter,
  csharpAdapter,
  javaAdapter,
  javascriptAdapter,
  phpAdapter,
  pythonAdapter,
  rAdapter,
  reactAdapter,
  typescriptAdapter,
  webAdapter,
];

/** A workspace as filename → text, and which file is open. */
interface Workspace {
  files: Record<string, string>;
  active: string;
}

const file = (filename: string): PlaygroundFile => ({
  id: `id:${filename}`,
  filename,
  pristineFilename: filename,
});

function plan(adapter: LanguageAdapter, example: ExampleSnippet, workspace: Workspace) {
  return planExample(
    adapter,
    example,
    Object.keys(workspace.files).map(file),
    file(workspace.active).id,
    (f) => workspace.files[f.filename],
  );
}

/** The workspace an example leaves behind, as the playground applies it. */
function load(adapter: LanguageAdapter, example: ExampleSnippet, workspace: Workspace): Workspace {
  if (example.files?.length) {
    const entry = example.entryFilename ?? primaryEntryFilename(adapter);
    const extra = example.files.map((f) => [f.filename, f.content]);
    return { files: { [entry]: example.code, ...Object.fromEntries(extra) }, active: entry };
  }
  const { target, remove, blank } = plan(adapter, example, workspace);
  const files = { ...workspace.files, [target!.filename]: example.code };
  for (const f of remove) delete files[f.filename];
  for (const f of blank) files[f.filename] = "";
  return { files, active: target!.filename };
}

function starter(adapter: LanguageAdapter): Workspace {
  const files = defaultFiles(adapter).map((f) => [
    f.filename,
    adapter.defaultWorkspace?.find((d) => d.filename === f.filename)?.content ??
      adapter.examples[0].code,
  ]);
  return { files: Object.fromEntries(files), active: files[0][0] };
}

const byTitle = (adapter: LanguageAdapter, title: string) =>
  adapter.examples.find((ex) => ex.title === title)!;

describe.each(ADAPTERS.map((adapter) => [adapter.id, adapter] as const))("%s", (_id, adapter) => {
  const singles = adapter.examples.filter((ex) => !ex.files?.length);
  const sets = adapter.examples.filter((ex) => ex.files?.length);

  it("runs an example without files of its own next to nothing else", () => {
    const entry = primaryEntryFilename(adapter);
    const before = [starter(adapter), ...sets.map((ex) => load(adapter, ex, starter(adapter)))];
    expect(singles.length).toBeGreaterThan(0);
    for (const workspace of before) {
      for (const active of Object.keys(workspace.files)) {
        for (const ex of singles) {
          const { files } = load(adapter, ex, { ...workspace, active });
          const left = Object.entries(files).filter(([, text]) => text !== "");
          expect(left).toEqual([[entry, ex.code]]);
        }
      }
    }
  });

  it("asks before it overwrites the program in the editor, and not to load it again", () => {
    const [first, second] = singles;
    const entry = primaryEntryFilename(adapter);
    const loaded = load(adapter, first, starter(adapter));
    expect(plan(adapter, first, loaded).overwrites).toEqual([]);
    if (second) expect(plan(adapter, second, loaded).overwrites).toEqual([entry]);
    for (const ex of sets) expect(plan(adapter, ex, loaded).overwrites).toEqual([entry]);
  });
});

describe("files the user made", () => {
  const single = byTitle(pythonAdapter, pythonAdapter.examples[0].title);
  const set = pythonAdapter.examples.find((ex) => ex.files?.length)!;
  const [helper] = set.files!;

  it("stay beside an example that has none of its own", () => {
    const workspace = { files: { "main.py": "", "notes.py": "x = 1" }, active: "main.py" };
    expect(plan(pythonAdapter, single, workspace).overwrites).toEqual([]);
    expect(load(pythonAdapter, single, workspace).files).toEqual({
      "main.py": single.code,
      "notes.py": "x = 1",
    });
  });

  it("include an example's file once it has been edited", () => {
    const edited = `${helper.content}\n# mine`;
    const workspace = {
      files: { "main.py": "", [helper.filename]: edited },
      active: "main.py",
    };
    expect(load(pythonAdapter, single, workspace).files[helper.filename]).toBe(edited);
  });

  it("are where the example goes when one of them is open, once agreed to", () => {
    const workspace = { files: { "main.py": "print(1)", "notes.py": "x = 1" }, active: "notes.py" };
    expect(plan(pythonAdapter, single, workspace).overwrites).toEqual(["notes.py"]);
    expect(load(pythonAdapter, single, workspace).files).toEqual({
      "main.py": "print(1)",
      "notes.py": single.code,
    });
  });

  it("are all named before a multi-file example replaces them", () => {
    const workspace = {
      files: { "main.py": "", "a.py": "a = 1", "empty.py": " \n", "b.py": "b = 2" },
      active: "main.py",
    };
    expect(plan(pythonAdapter, set, workspace).overwrites).toEqual(["a.py", "b.py"]);
  });

  it("are named before the web playground, which cannot keep them, empties them", () => {
    const { files } = starter(webAdapter);
    const workspace = { files: { ...files, "script.js": "alert(1)" }, active: "script.js" };
    const flexbox = byTitle(webAdapter, "Flexbox Layout");
    expect(plan(webAdapter, flexbox, workspace).overwrites).toEqual(["index.html", "script.js"]);
    expect(load(webAdapter, flexbox, workspace).files).toEqual({
      "index.html": flexbox.code,
      "styles.css": "",
      "script.js": "",
    });
  });

  it("do not get a second main() in a playground that compiles every file", () => {
    const workspace = {
      files: { "main.c": "int main(void) { return 0; }", "util.c": "int two(void) { return 2; }" },
      active: "util.c",
    };
    const hello = cAdapter.examples.find((ex) => !ex.files?.length)!;
    expect(plan(cAdapter, hello, workspace).overwrites).toEqual(["main.c"]);
    expect(load(cAdapter, hello, workspace).files["util.c"]).toBe(workspace.files["util.c"]);
  });
});
