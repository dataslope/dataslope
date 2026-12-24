"use client";

/**
 * Manage connected sign-in methods via Better Auth's listAccounts /
 * linkSocial / unlinkAccount (all served by the auth catch-all route).
 * Lockout guard: Better Auth refuses to unlink the *only* method, so the
 * Remove button is disabled with an explanation instead of firing a 400.
 */

import { useCallback, useEffect, useState } from "react";

import { GitHubIcon, GoogleIcon } from "@/app/_components/home/icons";
import { linkSocial, listAccounts, unlinkAccount } from "@/lib/auth/client";
import styles from "./ConnectedAccountsSection.module.css";

/** The subset of a Better Auth account row this section reads. */
interface LinkedAccount {
  /** The account row's own id, which is what `unlinkAccount` takes. */
  id: string;
  providerId: string;
  accountId?: string;
  createdAt?: string | Date;
}

/** Social providers offered, in display order. `credential` is intentionally
 *  not listed: it counts toward the lockout guard but is managed via the
 *  password/reset flow. */
const PROVIDERS: {
  id: string;
  label: string;
  Icon: ({ size }: { size?: number }) => React.ReactElement;
}[] = [
  { id: "google", label: "Google", Icon: GoogleIcon },
  { id: "github", label: "GitHub", Icon: GitHubIcon },
];

export function ConnectedAccountsSection() {
  const [accounts, setAccounts] = useState<LinkedAccount[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const { data, error: apiError } = await listAccounts();
      if (apiError) {
        setError(apiError.message ?? "Couldn't load your sign-in methods.");
        return;
      }
      setAccounts((data ?? []) as LinkedAccount[]);
      setError(null);
    } catch {
      setError("Couldn't load your sign-in methods. Please try again.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state lands asynchronously after the fetch, not in the effect body
    void refresh();
  }, [refresh]);

  const handleConnect = useCallback(async (id: string, label: string) => {
    setBusy(id);
    setError(null);
    // Success is a full-page OAuth redirect (button stays "busy"). A server-
    // side failure resolves with {error} — it does NOT reject — and must
    // re-enable the button; a rejection is a network failure and must too.
    try {
      const { error: apiError } = await linkSocial({
        provider: id,
        callbackURL: "/dashboard/account",
      });
      if (apiError) {
        setError(apiError.message ?? `Couldn't connect ${label}.`);
        setBusy(null);
      }
    } catch {
      setError(
        "Couldn't reach the server. Please check your connection and try again.",
      );
      setBusy(null);
    }
  }, []);

  const handleRemove = useCallback(
    async (id: string, label: string) => {
      if (
        !window.confirm(
          `Disconnect ${label} from your account? You'll no longer be able ` +
            `to sign in with ${label}. This doesn't delete your account or ` +
            `your saved work.`,
        )
      ) {
        return;
      }
      // Better Auth unlinks by the account row's id, not by provider.
      const account = accounts?.find((a) => a.providerId === id);
      if (!account) return;
      setBusy(id);
      setError(null);
      try {
        const { error: apiError } = await unlinkAccount({ accountId: account.id });
        if (apiError) {
          setError(apiError.message ?? `Couldn't disconnect ${label}.`);
        } else {
          await refresh();
        }
      } catch {
        setError(
          "Couldn't reach the server. Please check your connection and try again.",
        );
      } finally {
        setBusy(null);
      }
    },
    [accounts, refresh],
  );

  // Total sign-in methods, including "credential" (for the lockout guard).
  const methodCount = accounts?.length ?? 0;
  const hasPassword = accounts?.some((a) => a.providerId === "credential");

  return (
    <div className={styles.section}>
      <h2 className={styles.heading}>
        Sign-in methods
      </h2>
      <p className={styles.lead}>
        Connect Google or GitHub to sign in with one tap. Removing a method
        doesn&rsquo;t delete your account or your saved work.
      </p>

      {error && (
        <p
          role="alert"
          className={styles.error}
        >
          {error}
        </p>
      )}

      {accounts === null ? (
        <p className={styles.message}>Loading…</p>
      ) : (
        <ul className={styles.list}>
          {PROVIDERS.map(({ id, label, Icon }) => {
            const linked = accounts.some((a) => a.providerId === id);
            const isOnlyMethod = linked && methodCount <= 1;
            return (
              <li
                key={id}
                className={styles.row}
              >
                <div className={styles.provider}>
                  <span className={styles.providerIcon}>
                    <Icon size={18} />
                  </span>
                  <div className={styles.details}>
                    <div className={styles.name}>
                      {label}
                    </div>
                    <div className={styles.meta}>
                      {linked ? "Connected" : "Not connected"}
                    </div>
                  </div>
                </div>
                <div className={styles.actions}>
                  {isOnlyMethod && (
                    <span className={styles.meta}>
                      Only sign-in method
                    </span>
                  )}
                  {linked ? (
                    <button
                      type="button"
                      className={styles.dangerAction}
                      disabled={busy !== null || isOnlyMethod}
                      title={
                        isOnlyMethod
                          ? "Add another sign-in method before removing this one."
                          : undefined
                      }
                      onClick={() => void handleRemove(id, label)}
                    >
                      {busy === id ? "Removing…" : "Remove"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={styles.action}
                      disabled={busy !== null}
                      onClick={() => void handleConnect(id, label)}
                    >
                      {busy === id ? "Redirecting…" : "Connect"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {accounts !== null && !hasPassword && (
        <p className={styles.footnote}>
          You sign in with a social provider only. To add an email &amp;
          password, use{" "}
          <span className={styles.emphasis}>Forgot password?</span> on the sign-in
          page to set one for your email address.
        </p>
      )}
    </div>
  );
}
