/**
 * Copying, exporting and leaving a workspace. Its files are stored under
 * generated ids; which id is `main.py`, and a SQL playground's query tabs,
 * are in localStorage. Anything that carried only the stored files gave back
 * the starter code instead of the reader's.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeOpfsRoot } from "./opfsMock";

const ACTIVE = "../app/_components/opfs/activeWorkspace";
const ARCHIVE = "../app/_components/opfs/workspaceArchive";
const FILES = "../app/_components/opfs/fileStorage";
const TABS = "../app/_components/playgroundTabs";
const WORKSPACE = "../app/_components/opfs/workspace";

function makeStorageStub() {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, String(v));
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
    clear: () => map.clear(),
  };
}

let local: ReturnType<typeof makeStorageStub>;
let session: ReturnType<typeof makeStorageStub>;

beforeEach(() => {
  local = makeStorageStub();
  session = makeStorageStub();
  const root = makeOpfsRoot();
  vi.stubGlobal("navigator", {
    storage: { getDirectory: () => Promise.resolve(root) },
    locks: undefined,
  });
  vi.stubGlobal("localStorage", local);
  vi.stubGlobal("sessionStorage", session);
  vi.stubGlobal("window", {
    addEventListener: () => {},
    removeEventListener: () => {},
    localStorage: local,
    sessionStorage: session,
    location: { reload: () => {} },
  });
  vi.resetModules();
});

/** A Python workspace with two files, the second one open and in use. */
async function pythonWorkspace(): Promise<string> {
  const { createWorkspace } = await import(WORKSPACE);
  const { writeFile, flushFileWrites } = await import(FILES);
  const { saveManifest } = await import(TABS);
  const ws = await createWorkspace("Mine", "python");
  writeFile(ws.id, "f_1", "import helpers");
  writeFile(ws.id, "f_2", "x = 1");
  await flushFileWrites();
  saveManifest(
    "python",
    ws.id,
    [
      { id: "f_1", filename: "main.py", pristineFilename: "main.py" },
      { id: "f_2", filename: "lib/helpers.py", pristineFilename: "untitled.py" },
    ],
    "f_2",
    ["f_2"],
  );
  return ws.id;
}

const names = (manifest: { files: { filename: string }[] } | null) =>
  manifest?.files.map((f) => f.filename);

describe("a workspace's files", () => {
  it("come back from an exported ZIP under their names", async () => {
    const id = await pythonWorkspace();
    const { exportWorkspaceToZip, importWorkspaceFromZip } = await import(ARCHIVE);
    const { entry } = await importWorkspaceFromZip(await exportWorkspaceToZip(id));

    const { loadManifest } = await import(TABS);
    const { readFile } = await import(FILES);
    const manifest = loadManifest("python", entry.id);
    expect(names(manifest)).toEqual(["main.py", "lib/helpers.py"]);
    expect(manifest.activeFileId).toBe("f_2");
    expect(manifest.openTabIds).toEqual(["f_2"]);
    expect(await readFile(entry.id, "f_2")).toBe("x = 1");
  });

  it("come back from a ZIP made before the open tabs were recorded", async () => {
    const id = await pythonWorkspace();
    const { exportWorkspaceToZip, importWorkspaceFromZip } = await import(ARCHIVE);
    const JSZip = (await import("jszip")).default;
    const zip = await JSZip.loadAsync(await exportWorkspaceToZip(id));
    const header = JSON.parse(await zip.file("workspace.json")!.async("string"));
    delete header.activeFileId;
    delete header.openTabIds;
    // And a file the archive names but does not hold.
    header.files.push({ id: "f_gone", path: "gone.py" });
    zip.file("workspace.json", JSON.stringify(header));

    const { entry } = await importWorkspaceFromZip(
      await zip.generateAsync({ type: "blob" }),
    );
    const { loadManifest } = await import(TABS);
    const manifest = loadManifest("python", entry.id);
    expect(names(manifest)).toEqual(["main.py", "lib/helpers.py"]);
    expect(manifest.openTabIds).toEqual(["f_1", "f_2"]);
  });

  it("go with a duplicate", async () => {
    const id = await pythonWorkspace();
    const { duplicateWorkspace } = await import(WORKSPACE);
    const copy = await duplicateWorkspace(id, "Mine (copy)");
    const { loadManifest } = await import(TABS);
    expect(loadManifest("python", copy.id)).toEqual(loadManifest("python", id));
  });
});

describe("a SQL workspace's query tabs", () => {
  it("go with an export, but nothing else the file says does", async () => {
    const { createWorkspace } = await import(WORKSPACE);
    const { exportWorkspaceToZip, importWorkspaceFromZip } = await import(ARCHIVE);
    const ws = await createWorkspace("Q", "sqlite");
    const key = (id: string, k: string) => `playground_sqlite_ws_${id}_${k}`;
    local.setItem(key(ws.id, "active_db"), "chinook");
    local.setItem(key(ws.id, "db_chinook_tabs"), '[{"id":"t1"}]');
    local.setItem(key("ws_other", "db_chinook_tabs"), "[]");

    const JSZip = (await import("jszip")).default;
    const zip = await JSZip.loadAsync(await exportWorkspaceToZip(ws.id));
    const header = JSON.parse(await zip.file("workspace.json")!.async("string"));
    expect(Object.keys(header.tabs)).toEqual(["active_db", "db_chinook_tabs"]);
    header.tabs.theme = "x";
    zip.file("workspace.json", JSON.stringify(header));

    const { entry } = await importWorkspaceFromZip(
      await zip.generateAsync({ type: "blob" }),
    );
    expect(local.getItem(key(entry.id, "active_db"))).toBe("chinook");
    expect(local.getItem(key(entry.id, "db_chinook_tabs"))).toBe('[{"id":"t1"}]');
    expect(local.getItem(key(entry.id, "theme"))).toBeNull();
  });
});

describe("leaving a workspace that was never saved", () => {
  async function leave(playground: string, change: boolean): Promise<string[]> {
    const { ensureActiveWorkspace, markWorkspaceDirty, switchActiveWorkspace } =
      await import(ACTIVE);
    const { createWorkspace, getWorkspaceRegistry } = await import(WORKSPACE);
    const draft = await ensureActiveWorkspace(playground);
    expect(draft.saved).toBe(false);
    if (change) markWorkspaceDirty(draft.id);
    const other = await createWorkspace("Other", playground);
    switchActiveWorkspace(playground, other.id);
    expect(session.getItem(`playground_active_ws_${playground}`)).toBe(other.id);
    return getWorkspaceRegistry().map((e: { id: string }) =>
      e.id === draft.id ? "draft" : "other",
    );
  }

  it("keeps one with changes in the saved list", async () => {
    expect(await leave("python", true)).toEqual(["other", "draft"]);
  });

  it("drops one that only holds the starter files", async () => {
    expect(await leave("python", false)).toEqual(["other"]);
  });

  it("keeps a SQL one, whose database may have changed", async () => {
    expect(await leave("sqlite", false)).toEqual(["other", "draft"]);
  });

  it("keeps an untouched one when the reader was told it would be", async () => {
    const { ensureActiveWorkspace, keepDraft } = await import(ACTIVE);
    const { getWorkspaceRegistry } = await import(WORKSPACE);
    const draft = await ensureActiveWorkspace("python");
    keepDraft("python", { evenUnchanged: true });
    expect(getWorkspaceRegistry().map((e: { id: string }) => e.id)).toEqual([
      draft.id,
    ]);
  });

  it("does not bring back a draft left behind earlier", async () => {
    const { ensureActiveWorkspace, keepDraft, switchActiveWorkspace } =
      await import(ACTIVE);
    const { createWorkspace, getWorkspaceRegistry } = await import(WORKSPACE);
    await ensureActiveWorkspace("python");
    const other = await createWorkspace("Other", "python");
    switchActiveWorkspace("python", other.id);
    keepDraft("python", { evenUnchanged: true });
    expect(getWorkspaceRegistry().map((e: { id: string }) => e.id)).toEqual([
      other.id,
    ]);
  });
});
