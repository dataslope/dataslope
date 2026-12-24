/**
 * OPFS storage for workspace database files, at
 * `workspaces/{workspaceId}/db/{name}`. Writes are debounced (newer writes
 * per key supersede older ones), flushed on idle and eagerly on
 * pagehide/visibilitychange. Uses the async OPFS API, so the full byte array
 * is serialized on each write — slow for large databases.
 */

import { isOpfsSupported } from "./featureDetect";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface PendingDbWrite {
  workspaceId: string;
  name: string;
  data: Uint8Array;
}

// ---------------------------------------------------------------------------
// Async write queue (module-level singleton)
// ---------------------------------------------------------------------------

/** Map key: `${workspaceId}/${name}`, newer writes overwrite older ones. */
const pending = new Map<string, PendingDbWrite>();
let scheduled = false;

type IdleCallback = (deadline: {
  didTimeout: boolean;
  timeRemaining: () => number;
}) => void;
interface IdleWindow {
  requestIdleCallback?: (
    cb: IdleCallback,
    opts?: { timeout?: number },
  ) => number;
}

let writing: Promise<void> = Promise.resolve();

/** Resolves once everything queued so far is on disk, including what an
 *  earlier flush is still writing. */
function flush(): Promise<void> {
  scheduled = false;
  const writes = [...pending.values()];
  pending.clear();
  if (writes.length > 0 && isOpfsSupported()) {
    writing = writing.then(() => write(writes)).catch(() => {});
  }
  return writing;
}

async function write(writes: PendingDbWrite[]): Promise<void> {
  const root = await navigator.storage.getDirectory();
  for (const w of writes) {
    try {
      const wsDir = await root.getDirectoryHandle("workspaces", {
        create: true,
      });
      const wDir = await wsDir.getDirectoryHandle(w.workspaceId, {
        create: true,
      });
      const dbDir = await wDir.getDirectoryHandle("db", { create: true });
      const fh = await dbDir.getFileHandle(w.name, { create: true });
      const writable = await fh.createWritable();
      await writable.write(w.data as unknown as ArrayBufferView<ArrayBuffer>);
      await writable.close();
    } catch {
      // OPFS write failed; the in-memory copy is still intact in the engine.
    }
  }
}

function schedule(): void {
  if (scheduled) return;
  scheduled = true;
  const w = (typeof window !== "undefined" ? window : undefined) as
    | (Window & IdleWindow)
    | undefined;
  if (w?.requestIdleCallback) {
    w.requestIdleCallback(() => void flush(), { timeout: 500 });
  } else if (typeof setTimeout !== "undefined") {
    setTimeout(() => void flush(), 100);
  } else {
    void flush();
  }
}

// Install unload listeners once so queued writes survive tab close.
if (typeof window !== "undefined") {
  const handler = () => void flush();
  window.addEventListener("pagehide", handler);
  window.addEventListener("visibilitychange", handler);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Queues an async write; I/O happens on the next idle callback or pagehide.
 * Silently dropped when OPFS is unavailable (database stays in-memory only).
 */
export function writeDatabase(
  workspaceId: string,
  name: string,
  data: Uint8Array,
): void {
  pending.set(`${workspaceId}/${name}`, { workspaceId, name, data });
  schedule();
}

/** Reads a database file's raw bytes; null when there is none. Throws when
 *  there is one and it cannot be read, which is not the same thing: a caller
 *  told "none" goes on to save over it. */
export async function readDatabase(
  workspaceId: string,
  name: string,
): Promise<Uint8Array | null> {
  if (!isOpfsSupported()) return null;
  try {
    const root = await navigator.storage.getDirectory();
    const wsDir = await root.getDirectoryHandle("workspaces", {
      create: false,
    });
    const wDir = await wsDir.getDirectoryHandle(workspaceId, { create: false });
    const dbDir = await wDir.getDirectoryHandle("db", { create: false });
    const fh = await dbDir.getFileHandle(name, { create: false });
    const file = await fh.getFile();
    const buf = await file.arrayBuffer();
    return new Uint8Array(buf);
  } catch (err) {
    if (err instanceof DOMException && err.name === "NotFoundError") return null;
    throw err;
  }
}

/** Moves a database file to another name in the same workspace. The original
 *  goes only once the copy is written. */
export async function renameDatabase(
  workspaceId: string,
  from: string,
  to: string,
): Promise<void> {
  const root = await navigator.storage.getDirectory();
  const workspaces = await root.getDirectoryHandle("workspaces");
  const dir = await (
    await workspaces.getDirectoryHandle(workspaceId)
  ).getDirectoryHandle("db");
  const source = await (await dir.getFileHandle(from)).getFile();
  const writable = await (
    await dir.getFileHandle(to, { create: true })
  ).createWritable();
  await writable.write(await source.arrayBuffer());
  await writable.close();
  await dir.removeEntry(from);
}

/** Force-flushes all pending database writes. */
export async function flushDatabaseWrites(): Promise<void> {
  await flush();
}
