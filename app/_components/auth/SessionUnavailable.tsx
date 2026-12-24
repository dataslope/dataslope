"use client";

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { useSession } from "@/lib/auth/client";
import styles from "./SessionUnavailable.module.css";

/**
 * What a session-dependent page shows when the session read failed, as
 * opposed to coming back empty (see `isSessionUnavailable`). Before this the
 * page either sat on its loading note or told a signed-in user to sign in.
 * Retry refetches the shared session atom, so every consumer on the page
 * recovers together and no reload is needed.
 */
export function SessionUnavailable({ compact = false }: { compact?: boolean }) {
  const { refetch } = useSession();
  const [busy, setBusy] = useState(false);

  const retry = async () => {
    setBusy(true);
    try {
      await refetch();
    } finally {
      setBusy(false);
    }
  };

  const button = (
    <button
      type="button"
      onClick={() => void retry()}
      disabled={busy}
      className={compact ? styles.retryCompact : styles.retry}
    >
      <RotateCw size={compact ? 13 : 15} className={busy ? styles.spinning : undefined} aria-hidden="true" />
      {busy ? "Retrying…" : "Retry"}
    </button>
  );

  if (compact) {
    return (
      <div role="alert" className={styles.compact}>
        <span>Couldn&apos;t load your account.</span>
        {button}
      </div>
    );
  }

  return (
    <div role="alert" className={styles.notice}>
      <p className={styles.title}>
        We couldn&apos;t check whether you&apos;re signed in.
      </p>
      <p className={styles.detail}>
        This is usually a brief server hiccup. Retrying normally fixes it.
      </p>
      {button}
    </div>
  );
}
