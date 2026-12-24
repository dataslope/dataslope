"use client";

/**
 * The half of a workspace that is not in OPFS.
 *
 * Its files are stored under generated ids, and which id is `main.py` (and
 * which tabs are open) is a manifest in localStorage. A SQL playground keeps
 * its query tabs, and which database it holds, there too. A copy or an import
 * that carries only the OPFS tree therefore opens on the starter code with
 * the reader's own files behind it, unreachable.
 */

import { loadManifest, saveManifest } from "../playgroundTabs";

/** Where `createTabScope` keeps a workspace's keys. */
const tabKeyPrefix = (playground: string, workspaceId: string) =>
  `playground_${playground}_ws_${workspaceId}_`;

/** What `createTabScope` writes under that prefix. */
const TAB_KEY = /^(active_db|db_.+)$/;

/** A SQL workspace's tab keys, by name. Empty for the code playgrounds. */
export function readTabKeys(
  playground: string,
  workspaceId: string,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof window === "undefined") return out;
  const prefix = tabKeyPrefix(playground, workspaceId);
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      const value = window.localStorage.getItem(key);
      if (value !== null) out[key.slice(prefix.length)] = value;
    }
  } catch {
    /* private mode: nothing was stored. */
  }
  return out;
}

/** Give a workspace the tab keys `readTabKeys` returned for another. `keys`
 *  may come out of a file someone else made, so it is checked. */
export function writeTabKeys(
  playground: string,
  workspaceId: string,
  keys: unknown,
): void {
  if (typeof window === "undefined" || !keys || typeof keys !== "object") return;
  const prefix = tabKeyPrefix(playground, workspaceId);
  try {
    for (const [name, value] of Object.entries(keys)) {
      if (!TAB_KEY.test(name) || typeof value !== "string") continue;
      window.localStorage.setItem(`${prefix}${name}`, value);
    }
  } catch {
    // Quota / private mode: the workspace opens on default tabs, which is a
    // smaller loss than failing the copy itself.
  }
}

/** Carry everything a workspace keeps in localStorage onto its copy. */
export function copyWorkspaceKeys(
  playground: string,
  fromWorkspaceId: string,
  toWorkspaceId: string,
): void {
  if (fromWorkspaceId === toWorkspaceId) return;
  const manifest = loadManifest(playground, fromWorkspaceId);
  if (manifest) {
    saveManifest(
      playground,
      toWorkspaceId,
      manifest.files,
      manifest.activeFileId,
      manifest.openTabIds,
    );
  }
  writeTabKeys(playground, toWorkspaceId, readTabKeys(playground, fromWorkspaceId));
}
