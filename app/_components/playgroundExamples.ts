import { primaryEntryFilename, type PlaygroundFile } from "./playgroundTabs";
import type { ExampleSnippet, LanguageAdapter } from "./types";

/** What loading an example does to the files of a workspace. */
export interface ExamplePlan {
  /** The file the example's `code` goes in. Undefined only for a workspace
   *  that has no files yet. */
  target: PlaygroundFile | undefined;
  /** Files left over from another example, to take out of the workspace. */
  remove: PlaygroundFile[];
  /** Files to empty, where the workspace does not let them be removed. */
  blank: PlaygroundFile[];
  /** Files whose text would be lost, for the user to agree to first. */
  overwrites: string[];
}

/**
 * Work out how an example fits the workspace it is loaded into.
 *
 * An example with files of its own replaces the whole file set. One without
 * used to replace the open editor's text and nothing else, so it ran next to
 * whatever the example before it had left: on the web playground that was the
 * starter's `script.js`, looking for a button that the new page didn't have.
 *
 * Files the user wrote are another matter. They stay where the workspace can
 * hold them, and are named in `overwrites` where it can't.
 */
export function planExample(
  adapter: LanguageAdapter,
  example: ExampleSnippet,
  files: PlaygroundFile[],
  activeFileId: string | null,
  contentOf: (file: PlaygroundFile) => string,
): ExamplePlan {
  const shipped = new Set(
    [
      ...(adapter.defaultWorkspace ?? []),
      ...adapter.examples.flatMap((ex) => ex.files ?? []),
    ].map((f) => shippedKey(f.filename, f.content)),
  );
  /** Still exactly as an example or the starter workspace wrote it. */
  const isShipped = (file: PlaygroundFile) =>
    shipped.has(shippedKey(file.filename, contentOf(file)));

  const active = files.find((f) => f.id === activeFileId) ?? files[0];
  const entry = files.find((f) => f.filename === primaryEntryFilename(adapter));
  // An example is a program, so where the workspace has one entry point that
  // is where it goes. Elsewhere it goes where the user is looking, unless
  // that is a helper file about to be removed.
  const runsFromEntry = Boolean(adapter.defaultWorkspace || adapter.projectWideRuns);
  const target =
    entry && active && (runsFromEntry || isShipped(active)) ? entry : active;

  const others = files.filter((f) => f !== target);
  const replacesAll = Boolean(example.files?.length);
  const locked = Boolean(adapter.lockWorkspaceFiles);
  const remove = replacesAll ? others : locked ? [] : others.filter(isShipped);
  const blank = !replacesAll && locked ? others : [];

  const incoming = new Map((example.files ?? []).map((f) => [f.filename, f.content]));
  const overwrites = [...remove, ...blank]
    .filter((f) => !isShipped(f) && losesText(contentOf(f), incoming.get(f.filename)))
    .map((f) => f.filename);
  if (target && losesText(contentOf(target), example.code)) {
    overwrites.unshift(target.filename);
  }
  return { target, remove, blank, overwrites };
}

function shippedKey(filename: string, content: string): string {
  return JSON.stringify([filename, content]);
}

function losesText(before: string, after = ""): boolean {
  return before.trim() !== "" && before.trim() !== after.trim();
}
