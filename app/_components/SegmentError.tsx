"use client";

// Shared card for segment-level error boundaries (s/[shareId], dashboard).
// Mirrors app/error.tsx's self-contained styling (the fewer dependencies an
// error surface has, the less likely it is to crash while reporting a crash)
// but lets each segment supply copy that fits its content instead of the root
// boundary's playground-centric message.
import "@/app/reset.css";
import { useEffect, useSyncExternalStore } from "react";

import {
  isStaleBuildCrash,
  neverStale,
  recoverFromStaleBuild,
  subscribeToStaleBuild,
} from "@/app/_components/staleBuild";
import styles from "./SegmentError.module.css";

export default function SegmentError({
  error,
  reset,
  title,
  message,
  fullScreen = true,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title: string;
  message: string;
  /** Full-viewport centering for standalone segments; false when the
      boundary renders inside persistent chrome (the dashboard shell). */
  fullScreen?: boolean;
}) {
  // See app/_components/staleBuild.ts: a chunk this deploy no longer serves
  // crashes the segment, and `reset()` cannot clear it.
  const stale = useSyncExternalStore(
    subscribeToStaleBuild,
    () => isStaleBuildCrash(error),
    neverStale,
  );

  useEffect(() => {
    console.error("segment error boundary:", error);
    recoverFromStaleBuild(error);
  }, [error]);

  return (
    <>
      <div
        style={{ fontFamily: "var(--font-sans, Inter, system-ui, sans-serif)" }}
        className={`${styles.root} ${fullScreen ? styles.fullPage : styles.inline}`}
      >
        <div className={styles.content}>
          <p className={styles.eyebrow}>Dataslope</p>
          <h1 className={styles.heading}>{title}</h1>
          <p className={styles.detail}>
            {stale
              ? "This page was left open across an update and could not finish loading. Reloading picks up the new version."
              : message}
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
      </div>
    </>
  );
}
