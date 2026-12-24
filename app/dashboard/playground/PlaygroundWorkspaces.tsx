"use client";

/**
 * "Your workspaces" on /dashboard/playground: local workspaces and cloud
 * backups merged by id into one read-and-open list. On-device rows set the
 * active workspace and navigate; cloud-only rows materialize first via the
 * same helpers the in-playground manager uses.
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  Cloud,
  FolderOpen,
  LogIn,
  Loader2,
  Search,
} from "lucide-react";
import { useSession } from "@/lib/auth/client";
import {
  isSqlPlayground,
  type CloudUsage,
  type CloudWorkspaceMeta,
} from "@/lib/workspaces/types";
import Link from "@/app/_components/Link";
import { PERSISTENT_PLAYGROUNDS } from "@/app/_components/playgrounds";
import {
  LANGUAGE_ICONS,
  LANGUAGE_ICON_SIZE_FACTOR,
} from "@/app/_components/languageIcons";
import {
  getWorkspaceRegistry,
  type WorkspaceEntry,
} from "@/app/_components/opfs/workspace";
import { estimateWorkspaceSize } from "@/app/_components/opfs/fileStorage";
import {
  keepDraft,
  setActiveWorkspaceId,
} from "@/app/_components/opfs/activeWorkspace";
import {
  CloudApiError,
  fetchCloudWorkspaceBundle,
  isCloudSupported,
  listCloudWorkspaces,
} from "@/app/_components/cloud/cloudApi";
import {
  materializeCodeWorkspace,
  setPendingBundleRef,
} from "@/app/_components/cloud/materialize";
import {
  backupLocalWorkspaces,
  pendingBackupCandidates,
} from "@/app/_components/cloud/backupLocalWorkspaces";
import { recoverOrphanWorkspaces } from "@/app/_components/opfs/orphanWorkspaces";

const PAGE_SIZE = 8;

const PLAYGROUND_BY_ID: Record<string, { label: string; href: string }> =
  Object.fromEntries(PERSISTENT_PLAYGROUNDS.map((p) => [p.id, p]));

function playgroundLabel(id: string): string {
  return PLAYGROUND_BY_ID[id]?.label ?? id;
}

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

/** Coarse "when" label ("5 min ago", "yesterday"). Client-only (wall clock). */
function formatRelative(ts: number): string {
  if (!ts) return "";
  const diff = Math.max(0, Date.now() - ts);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return "yesterday";
  if (d < 7) return `${d} d ago`;
  if (d < 30) return `${Math.floor(d / 7)} wk ago`;
  return new Date(ts).toLocaleDateString();
}

interface WorkspaceRow {
  id: string;
  name: string;
  playground: string;
  onDevice: boolean;
  backedUp: boolean;
  /** Most recent activity (ms) across the local + cloud copies. */
  when: number;
  /** Bytes, or null while a local estimate is still resolving. */
  sizeBytes: number | null;
}

/** Monochrome language glyph, tinted by the row's `currentColor`. */
function RowIcon({ id }: { id: string }) {
  const Icon = LANGUAGE_ICONS[id];
  if (!Icon) return null;
  const factor = LANGUAGE_ICON_SIZE_FACTOR[id] ?? 1;
  return (
    <span
      className="flex size-[26px] items-center justify-center"
      title={playgroundLabel(id)}
    >
      <Icon size={Math.round(20 * factor)} aria-hidden="true" />
    </span>
  );
}

/** Cloud-usage donut gauge, mirroring the index design's small dial. */
function UsageDonut({ fraction }: { fraction: number }) {
  const r = 8;
  const circ = 2 * Math.PI * r;
  const used = Math.max(0, Math.min(1, fraction)) * circ;
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 20 20"
      style={{ transform: "rotate(-90deg)" }}
      aria-hidden="true"
    >
      <circle
        cx="10"
        cy="10"
        r={r}
        fill="none"
        stroke="var(--chip-bg)"
        strokeWidth="3.5"
      />
      <circle
        cx="10"
        cy="10"
        r={r}
        fill="none"
        stroke="var(--ds-blue-500)"
        strokeWidth="3.5"
        strokeDasharray={`${used.toFixed(2)} ${(circ - used).toFixed(2)}`}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PlaygroundWorkspaces() {
  const { data: session, isPending } = useSession();

  // Mount latch: registry + cloud list are client-only, so the first render
  // shows a skeleton to avoid a hydration mismatch.
  const [mounted, setMounted] = useState(false);
  const [localEntries, setLocalEntries] = useState<WorkspaceEntry[]>([]);
  const [cloudMetas, setCloudMetas] = useState<CloudWorkspaceMeta[]>([]);
  const [cloudUsage, setCloudUsage] = useState<CloudUsage | null>(null);
  // Gates the post-sign-in bulk backup: it must only run against a real
  // (possibly empty) cloud inventory.
  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [sizes, setSizes] = useState<Map<string, number>>(() => new Map());
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);
  // Post-sign-in bulk backup progress, shown in the footer.
  const [backingUp, setBackingUp] = useState<{
    done: number;
    total: number;
  } | null>(null);
  // True once the orphan sweep has settled — the bulk backup must not start
  // from the pre-recovery entry list (see RecentWorkspaces.tsx).
  const [orphanSweepDone, setOrphanSweepDone] = useState(false);
  const bulkRanRef = useRef(false);

  useEffect(() => {
    // Read the localStorage registry only after mount (undefined on server).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    setLocalEntries(getWorkspaceRegistry());
    // Sweep up drafts that exist in OPFS but in no list, so unsaved work
    // appears here instead of being unreachable.
    let cancelled = false;
    void recoverOrphanWorkspaces(PERSISTENT_PLAYGROUNDS.map((p) => p.id))
      .then((result) => {
        if (cancelled || result.recovered.length === 0) return;
        setLocalEntries(getWorkspaceRegistry());
      })
      .catch(() => {
        // Recovery is best-effort; the backup still runs on what's listed.
      })
      .finally(() => {
        if (!cancelled) setOrphanSweepDone(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keyed on the signed-in USER, not the `session` object. Better Auth hands
  // back a new session object whenever a read extends the session's expiry,
  // and an effect keyed on that identity cancelled its own in-flight list:
  // the response landed after the cleanup and was dropped, so cloud-only
  // workspaces never appeared and backed-up rows showed their local size.
  const userId = session?.user.id ?? null;
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [cloudAttempt, setCloudAttempt] = useState(0);

  // A different account (or none) owns a different cloud inventory; drop
  // the previous one during render rather than after a paint that shows it.
  const [cloudOwner, setCloudOwner] = useState(userId);
  if (cloudOwner !== userId) {
    setCloudOwner(userId);
    setCloudMetas([]);
    setCloudUsage(null);
    setCloudLoaded(false);
    setCloudError(null);
  }

  // Signed-in: pull the account's cloud workspaces + usage. 401 (signed out
  // meanwhile) and 503 (cloud saves not configured) degrade silently to the
  // local-only view; anything else is said, with a retry.
  useEffect(() => {
    if (!userId || !isCloudSupported()) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await listCloudWorkspaces();
        if (cancelled) return;
        setCloudMetas(res.workspaces);
        setCloudUsage(res.usage);
        setCloudLoaded(true);
        setCloudError(null);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof CloudApiError && (err.status === 401 || err.status === 503)) {
          return;
        }
        console.warn("[workspaces] cloud list failed", err);
        setCloudError("Couldn't load your cloud workspaces. Only this device's are listed.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, cloudAttempt]);

  // Post-sign-in bulk backup: browser-saved work uploads to the account
  // automatically. Shared with the /playground index; runs once per page
  // view. Waits for the orphan sweep and, if a dep change cancels it
  // mid-upload, releases the once-latch so the re-run finishes the job.
  useEffect(() => {
    if (!userId || !cloudLoaded || !orphanSweepDone || bulkRanRef.current)
      return;
    const cloudIds = new Set(cloudMetas.map((m) => m.id));
    if (pendingBackupCandidates(localEntries, cloudIds).length === 0) return;
    bulkRanRef.current = true;
    let cancelled = false;
    void (async () => {
      await backupLocalWorkspaces({
        entries: localEntries,
        cloudIds,
        onProgress: setBackingUp,
        onError: setOpenError,
        isCancelled: () => cancelled,
      });
      if (cancelled) {
        bulkRanRef.current = false;
        return;
      }
      // Re-fetch so the freshly-backed-up rows render as synced.
      try {
        const res = await listCloudWorkspaces();
        setCloudMetas(res.workspaces);
        setCloudUsage(res.usage);
      } catch {
        // The rows still show local; the next visit reconciles.
      }
      setBackingUp(null);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, cloudLoaded, orphanSweepDone, cloudMetas, localEntries]);

  // Estimate on-device sizes; backed-up rows already carry a cloud size.
  useEffect(() => {
    if (!mounted || localEntries.length === 0) return;
    const cloudIds = new Set(cloudMetas.map((m) => m.id));
    const ids = localEntries
      .map((e) => e.id)
      .filter((id) => !cloudIds.has(id));
    let cancelled = false;
    void Promise.all(
      ids.map(async (id) => {
        const bytes = await estimateWorkspaceSize(id);
        if (cancelled) return;
        setSizes((prev) => {
          if (prev.get(id) === bytes) return prev;
          const next = new Map(prev);
          next.set(id, bytes);
          return next;
        });
      }),
    );
    return () => {
      cancelled = true;
    };
  }, [mounted, localEntries, cloudMetas]);

  const rows = useMemo<WorkspaceRow[]>(() => {
    const cloudById = new Map(cloudMetas.map((m) => [m.id, m]));
    const localIds = new Set(localEntries.map((e) => e.id));
    const merged: WorkspaceRow[] = [];
    for (const e of localEntries) {
      const cloud = cloudById.get(e.id);
      merged.push({
        id: e.id,
        name: e.name,
        playground: e.playground,
        onDevice: true,
        backedUp: !!cloud,
        when: Math.max(e.lastUsedAt, cloud ? Date.parse(cloud.updatedAt) : 0),
        sizeBytes: cloud ? cloud.sizeBytes : sizes.get(e.id) ?? null,
      });
    }
    for (const m of cloudMetas) {
      if (localIds.has(m.id)) continue;
      merged.push({
        id: m.id,
        name: m.name,
        playground: m.playground,
        onDevice: false,
        backedUp: true,
        when: Date.parse(m.updatedAt),
        sizeBytes: m.sizeBytes,
      });
    }
    merged.sort((a, b) => b.when - a.when);
    return merged;
  }, [localEntries, cloudMetas, sizes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => r.name.toLowerCase().includes(q));
  }, [rows, query]);

  // Pagination over the filtered rows (the search box resets to page 1).
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice(
    (current - 1) * PAGE_SIZE,
    current * PAGE_SIZE,
  );
  const first = filtered.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const last = Math.min(current * PAGE_SIZE, filtered.length);

  const openRow = useCallback(async (row: WorkspaceRow) => {
    setOpenError(null);
    if (row.onDevice) {
      keepDraft(row.playground);
      setActiveWorkspaceId(row.playground, row.id);
      window.location.assign(`/playground/${row.playground}`);
      return;
    }
    // Cloud-only: SQL bundles replay after the engine boots (pending ref);
    // code bundles materialize into a local workspace up front.
    setOpeningId(row.id);
    try {
      if (isSqlPlayground(row.playground)) {
        setPendingBundleRef(row.playground, { source: "cloud", id: row.id });
      } else {
        const bundle = await fetchCloudWorkspaceBundle(row.id);
        await materializeCodeWorkspace(bundle, { id: row.id });
      }
      window.location.assign(`/playground/${row.playground}`);
    } catch (err) {
      setOpenError(err instanceof Error ? err.message : String(err));
      setOpeningId(null);
    }
  }, []);

  const signedOut = !isPending && !session;
  const usageFraction =
    cloudUsage && cloudUsage.bytesLimit > 0
      ? cloudUsage.bytesUsed / cloudUsage.bytesLimit
      : 0;

  return (
    <section className="mt-12">
      <h2
        className="flex items-center gap-2.5 text-[17px] font-semibold"
        style={{ color: "var(--ink)" }}
      >
        <span style={{ color: "var(--green-text)" }}>
          <FolderOpen size={17} />
        </span>
        Your workspaces
      </h2>

      {cloudError && (
        <p
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px]"
          style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
        >
          {cloudError}
          <button
            type="button"
            onClick={() => {
              setCloudError(null);
              setCloudAttempt((n) => n + 1);
            }}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </p>
      )}

      {!mounted ? (
        <WorkspacesSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState signedOut={signedOut} />
      ) : (
        <>
          {/* Name filter. */}
          <div
            className="mt-5 flex items-center gap-2.5 rounded-lg px-3"
            style={{ background: "var(--field)" }}
          >
            <Search
              size={15}
              className="shrink-0"
              style={{ color: "var(--faint)" }}
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search workspaces…"
              aria-label="Search workspaces"
              className="h-10 w-full min-w-0 border-0 bg-transparent text-sm outline-none"
              style={{ color: "var(--ink)" }}
            />
          </div>

          {openError && (
            <p
              role="alert"
              className="mt-3 rounded-lg px-3 py-2 text-[13px]"
              style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
            >
              {openError}
            </p>
          )}

          <div className="mt-4 h-px" style={{ background: "var(--divider)" }} />

          <ul className="flex flex-col">
            {visible.map((row) => {
              const meta = PLAYGROUND_BY_ID[row.playground];
              const busy = openingId === row.id;
              return (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => void openRow(row)}
                    disabled={busy}
                    title={`Open “${row.name}” in the ${playgroundLabel(
                      row.playground,
                    )} playground`}
                    className="group flex w-full items-center gap-3 rounded-[10px] border-none bg-transparent px-2 py-3.5 text-left transition-colors hover:bg-[var(--rail-group)] disabled:opacity-60"
                  >
                    <span className="shrink-0" style={{ color: "var(--ink)" }}>
                      <RowIcon id={row.playground} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span
                        className="truncate text-sm font-medium"
                        style={{ color: "var(--ink)" }}
                      >
                        {row.name}
                      </span>
                      <span
                        className="truncate text-[13px]"
                        style={{ color: "var(--muted)" }}
                      >
                        {meta?.label ?? row.playground}
                        {!row.onDevice && (
                          <span style={{ color: "var(--faint)" }}>
                            {" · not on this device"}
                          </span>
                        )}
                        {/* SQL backups are manual (the dump needs the live
                            engine); code rows sync automatically. */}
                        {row.onDevice &&
                          !row.backedUp &&
                          !signedOut &&
                          cloudLoaded &&
                          isSqlPlayground(row.playground) && (
                            <span
                              style={{ color: "var(--faint)" }}
                              title="Open this workspace and use “Back up” to save it to your account."
                            >
                              {" · not backed up"}
                            </span>
                          )}
                      </span>
                    </span>
                    <span
                      className="hidden w-16 shrink-0 text-right text-[13px] tabular-nums sm:block"
                      style={{ color: "var(--muted)" }}
                    >
                      {row.sizeBytes != null ? formatBytes(row.sizeBytes) : ""}
                    </span>
                    <span
                      className="hidden w-24 shrink-0 text-right text-[13px] sm:block"
                      style={{ color: "var(--muted)" }}
                    >
                      {formatRelative(row.when)}
                    </span>
                    <span
                      className="flex w-5 shrink-0 justify-end"
                      style={{ color: "var(--faint)" }}
                    >
                      {busy ? (
                        <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                      ) : (
                        <ArrowRight
                          size={15}
                          className="opacity-0 transition-opacity group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li
                className="px-2 py-6 text-[13px]"
                style={{ color: "var(--muted)" }}
              >
                No workspaces match “{query}”.
              </li>
            )}
          </ul>

          {/* Pagination, same chrome as the hub tables. */}
          {pageCount > 1 && (
            <div className="mt-3.5 flex items-center gap-1.5 px-1">
              <span className="text-[13px]" style={{ color: "var(--muted)" }}>
                {first}–{last} of {filtered.length}
              </span>
              <div className="ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={current <= 1}
                  onClick={() => setPage(Math.max(1, current - 1))}
                  className="ds-page-btn"
                >
                  Previous
                </button>
                {Array.from({ length: pageCount }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPage(i + 1)}
                    data-active={current === i + 1 || undefined}
                    className="ds-page-num"
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={current >= pageCount}
                  onClick={() => setPage(Math.min(pageCount, current + 1))}
                  className="ds-page-btn"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* Footer: count + (signed-in) cloud usage, or the sign-in nudge. */}
          <div
            className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-2 text-[13px]"
            style={{ color: "var(--muted)" }}
          >
            <span className="inline-flex items-center gap-2">
              {rows.length} {rows.length === 1 ? "workspace" : "workspaces"}
              {backingUp && (
                <span className="inline-flex items-center gap-1.5">
                  <Loader2
                    size={13}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                  Backing up {Math.min(backingUp.done + 1, backingUp.total)} of{" "}
                  {backingUp.total}…
                </span>
              )}
            </span>
            {cloudUsage ? (
              <span className="inline-flex items-center gap-2.5">
                <UsageDonut fraction={usageFraction} />
                {formatBytes(cloudUsage.bytesUsed)} of{" "}
                {formatBytes(cloudUsage.bytesLimit)} in the cloud ·{" "}
                {cloudUsage.plan === "pro" ? "Pro" : "Free"} plan
              </span>
            ) : (
              signedOut && <SignInNudge compact />
            )}
          </div>
        </>
      )}
    </section>
  );
}

/** Loading placeholder shown until the client reads the registry. */
function WorkspacesSkeleton() {
  return (
    <div className="mt-5" aria-hidden="true">
      <div
        className="ds-pulse h-10 w-full rounded-lg"
        style={{ background: "var(--field)" }}
      />
      <div className="mt-4 h-px" style={{ background: "var(--divider)" }} />
      <div className="flex flex-col gap-1 py-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3 px-2 py-3.5">
            <div
              className="ds-pulse size-[26px] shrink-0 rounded"
              style={{ background: "var(--chip-bg)" }}
            />
            <div
              className="ds-pulse h-4 w-40 rounded"
              style={{ background: "var(--chip-bg)" }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Section body when there are no workspaces yet. */
function EmptyState({ signedOut }: { signedOut: boolean }) {
  return (
    <div className="mt-5" style={{ borderTop: "1px solid var(--divider)" }}>
      <div className="px-2 py-10">
        <p className="text-sm" style={{ color: "var(--ink)" }}>
          No workspaces yet.
        </p>
        <p
          className="mt-1.5 max-w-md text-[13px]"
          style={{ color: "var(--muted)" }}
        >
          Pick a language under “Start something new” and your work is saved
          automatically{signedOut ? " in this browser" : " to your account"}.
        </p>
      </div>
      {signedOut && <SignInNudge />}
    </div>
  );
}

/** "Sign in to save to the cloud" upsell for guests. `compact` is the inline
 *  footer variant. */
function SignInNudge({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <Link
        href="/sign-in"
        prefetch={false}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--ds-blue-500)] transition-colors hover:text-[var(--ds-blue-400)]"
      >
        <Cloud size={14} aria-hidden="true" />
        Sign in to save to the cloud
      </Link>
    );
  }
  return (
    <div
      className="flex flex-wrap items-center gap-x-4 gap-y-3 px-2 py-4"
      style={{ borderTop: "1px solid var(--divider)" }}
    >
      <Cloud
        size={20}
        className="shrink-0 text-[var(--ds-blue-500)]"
        aria-hidden="true"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium" style={{ color: "var(--ink)" }}>
          Save to the cloud
        </span>
        <span className="text-[13px]" style={{ color: "var(--muted)" }}>
          Sign in to keep your workspaces safe and open them on any device.
        </span>
      </div>
      <Link
        href="/sign-in"
        prefetch={false}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--ds-blue-500)] px-4 py-2 text-sm font-medium text-white transition-[filter] hover:brightness-110"
      >
        <LogIn size={14} aria-hidden="true" />
        Sign in
      </Link>
    </div>
  );
}
