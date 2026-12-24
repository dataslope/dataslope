"use client";

// Branded error boundary for uncaught server/render errors, which previously
// surfaced as Next's unstyled "Application error" page with no recovery path.
// Deliberately self-contained (no HomeNav/HomeFooter): the less this page
// depends on, the less likely it is to crash while reporting a crash.
import "@/app/reset.css";
import { useEffect, useSyncExternalStore } from "react";

import {
  isStaleBuildCrash,
  neverStale,
  recoverFromStaleBuild,
  subscribeToStaleBuild,
} from "@/app/_components/staleBuild";
import styles from "./error.module.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // A crash caused by a chunk this deploy no longer serves is not the user's
  // to act on, and neither button below can clear it: `reset()` re-renders
  // against the same missing module. See staleBuild.ts. Read through
  // useSyncExternalStore because the flag lives on `window`, which a server
  // render cannot see.
  const stale = useSyncExternalStore(
    subscribeToStaleBuild,
    () => isStaleBuildCrash(error),
    neverStale,
  );

  useEffect(() => {
    console.error("app error boundary:", error);
    // Reloads when the crash is a stale build, so the card below is on
    // screen only until that reload commits.
    recoverFromStaleBuild(error);
  }, [error]);

  return (
    <>
      <main
        style={{ fontFamily: "var(--font-sans, Inter, system-ui, sans-serif)" }}
        className={styles.page}
      >
        <div className={styles.content}>
          <p className={styles.eyebrow}>Dataslope</p>
          <h1 className={styles.heading}>Something went wrong</h1>
          <p className={styles.detail}>
            {stale
              ? "This page was left open across an update and could not finish loading. Reloading picks up the new version."
              : "An unexpected error interrupted this page. Your playground work is stored in this browser and is not affected."}
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              onClick={() => (stale ? window.location.reload() : reset())}
              className={styles.retry}
            >
              {stale ? "Reload" : "Try again"}
            </button>
            {/* Plain <a>, not next/link: a client-side navigation re-enters
                the router that just crashed, and on a stale build it would
                ask for the very chunks that 404'd. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className={styles.home}>
              Home
            </a>
          </div>
          {error?.digest && (
            <p className={styles.reference}>Error reference: {error.digest}</p>
          )}
        </div>
      </main>
    </>
  );
}
