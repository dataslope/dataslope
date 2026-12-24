"use client";

/**
 * Cloud storage management: every cloud-saved workspace and share link on the
 * account, across all playgrounds. The quota is account-wide, and revoking a
 * share link is only possible here.
 */

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { PLAYGROUNDS } from "@/app/_components/playgrounds";
import {
  fetchCloudWorkspaceBundle,
  deleteCloudWorkspace,
  listCloudWorkspaces,
  listShares,
  revokeShare,
  CloudApiError,
} from "@/app/_components/cloud/cloudApi";
import {
  materializeCodeWorkspace,
  setPendingBundleRef,
} from "@/app/_components/cloud/materialize";
import { getWorkspaceRegistry } from "@/app/_components/opfs/workspace";
import {
  isSqlPlayground,
  type CloudUsage,
  type CloudWorkspaceMeta,
  type ShareMeta,
} from "@/lib/workspaces/types";
import { INACTIVITY_EXPIRY_DAYS } from "@/lib/workspaces/policy";
import styles from "./CloudStorageSection.module.css";

function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDate(iso: string): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso;
  return new Date(t).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function playgroundLabel(id: string): string {
  return PLAYGROUNDS.find((p) => p.id === id)?.label ?? id;
}

export function CloudStorageSection() {
  const router = useRouter();
  const [workspaces, setWorkspaces] = useState<CloudWorkspaceMeta[] | null>(
    null,
  );
  const [shares, setShares] = useState<ShareMeta[] | null>(null);
  const [usage, setUsage] = useState<CloudUsage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [ws, sh] = await Promise.all([listCloudWorkspaces(), listShares()]);
      setWorkspaces(ws.workspaces);
      setShares(sh.shares);
      setUsage(ws.usage);
      setError(null);
    } catch (err) {
      // 503 = the deployment hasn't configured the bucket; hide the section
      // instead of rendering a permanently-broken card.
      if (err instanceof CloudApiError && err.status === 503) {
        setUnavailable(true);
        return;
      }
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state lands asynchronously after the fetch, not in the effect body
    void refresh();
  }, [refresh]);

  const handleOpen = useCallback(
    async (meta: CloudWorkspaceMeta) => {
      setBusy(meta.id);
      setError(null);
      try {
        if (isSqlPlayground(meta.playground)) {
          setPendingBundleRef(meta.playground, {
            source: "cloud",
            id: meta.id,
          });
          router.push(`/playground/${meta.playground}`);
          return;
        }
        const local = getWorkspaceRegistry().find((e) => e.id === meta.id);
        if (
          local &&
          local.lastUsedAt > Date.parse(meta.updatedAt) &&
          !window.confirm(
            `The copy of "${meta.name}" in this browser was used more recently than the cloud save. Replace the local copy?`,
          )
        ) {
          setBusy(null);
          return;
        }
        const bundle = await fetchCloudWorkspaceBundle(meta.id);
        await materializeCodeWorkspace(bundle, { id: meta.id });
        router.push(`/playground/${meta.playground}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        setBusy(null);
      }
    },
    [router],
  );

  const handleDeleteWorkspace = useCallback(
    async (meta: CloudWorkspaceMeta) => {
      // Same confirm idiom as handleOpen's local-overwrite guard: deletion is
      // irreversible and one mis-tap away from the harmless "Open" button.
      if (
        !window.confirm(
          `Delete the cloud backup of "${meta.name}"? This can't be undone. The copy in this browser (if any) is not affected.`,
        )
      ) {
        return;
      }
      setBusy(meta.id);
      setError(null);
      try {
        await deleteCloudWorkspace(meta.id);
        await refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setBusy(null);
      }
    },
    [refresh],
  );

  const handleCopyShare = useCallback(async (share: ShareMeta) => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/s/${share.id}`,
      );
      setCopiedId(share.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard unavailable (e.g. denied permission): surface it instead
      // of letting the button appear to silently succeed.
      setError(
        "Couldn't copy the link: your browser blocked clipboard access.",
      );
    }
  }, []);

  const handleRevokeShare = useCallback(
    async (share: ShareMeta) => {
      if (
        !window.confirm(
          `Revoke the share link for "${share.name}"? Anyone who has the link will lose access immediately, and it can't be re-enabled.`,
        )
      ) {
        return;
      }
      setBusy(share.id);
      setError(null);
      try {
        await revokeShare(share.id);
        await refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setBusy(null);
      }
    },
    [refresh],
  );

  if (unavailable) return null;

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.heading}>
          Cloud storage
        </h2>
        {usage && (
          <span className={styles.usage}>
            {formatBytes(usage.bytesUsed)} of {formatBytes(usage.bytesLimit)}{" "}
            used
          </span>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className={styles.error}
        >
          {error}
        </p>
      )}

      <h3 className={styles.subheading}>
        Saved workspaces
      </h3>
      {workspaces === null ? (
        <p className={styles.message}>Loading…</p>
      ) : workspaces.length === 0 ? (
        <p className={styles.message}>
          No cloud saves yet, use Back up in a playground&rsquo;s workspace
          menu.
        </p>
      ) : (
        <ul className={styles.list}>
          {workspaces.map((meta) => (
            <li key={meta.id} className={styles.row}>
              <div className={styles.details}>
                <div className={styles.name}>
                  {meta.name}
                </div>
                <div className={styles.meta}>
                  {playgroundLabel(meta.playground)} ·{" "}
                  {formatBytes(meta.sizeBytes)} · saved{" "}
                  {formatDate(meta.updatedAt)}
                </div>
              </div>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.action}
                  disabled={busy !== null}
                  onClick={() => void handleOpen(meta)}
                >
                  {busy === meta.id ? "Opening…" : "Open"}
                </button>
                <button
                  type="button"
                  className={styles.dangerAction}
                  disabled={busy !== null}
                  onClick={() => void handleDeleteWorkspace(meta)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h3 className={styles.laterSubheading}>
        Share links
      </h3>
      {shares === null ? (
        <p className={styles.message}>Loading…</p>
      ) : shares.length === 0 ? (
        <p className={styles.message}>
          No share links yet. Use the Share button in any playground to create one.
        </p>
      ) : (
        <ul className={styles.list}>
          {shares.map((share) => (
            <li key={share.id} className={styles.row}>
              <div className={styles.details}>
                <div className={styles.name}>
                  {share.name}
                </div>
                <div className={styles.meta}>
                  {playgroundLabel(share.playground)} ·{" "}
                  {formatBytes(share.sizeBytes)} · shared{" "}
                  {formatDate(share.createdAt)}
                </div>
              </div>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.action}
                  onClick={() => void handleCopyShare(share)}
                >
                  {copiedId === share.id ? "Copied!" : "Copy link"}
                </button>
                <button
                  type="button"
                  className={styles.dangerAction}
                  disabled={busy !== null}
                  onClick={() => void handleRevokeShare(share)}
                >
                  Revoke
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {usage?.plan === "free" && (
        <p className={styles.footnote}>
          On the Free plan, cloud saves and share links are removed after{" "}
          {INACTIVITY_EXPIRY_DAYS} days of inactivity (opening a save or a
          link being viewed resets its clock). Pro storage doesn&rsquo;t
          expire.
        </p>
      )}
    </div>
  );
}
