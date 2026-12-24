"use client";

/**
 * Self-service account deletion via Better Auth's `deleteUser`. With a mailer
 * configured the server emails a confirmation link and deletes nothing until
 * clicked; without one deletion is immediate but requires a fresh session
 * (stale → SESSION_EXPIRED, translated to a "sign out and back in" prompt).
 * Deletion cascades to sessions, accounts, saves, shares, and challenge progress;
 * the beforeDelete hook purges the R2 payloads.
 */

import { useState } from "react";

import { deleteUser } from "@/lib/auth/client";
import { forgetProgressOwner } from "@/lib/challenges/progress";
import styles from "./DeleteAccountSection.module.css";

export function DeleteAccountSection({
  email,
  isPaidPro,
}: {
  email: string;
  /** True only for an actually-billed Pro plan (not admins treated as Pro). */
  isPaidPro: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Emailed-confirmation path: the account isn't gone yet, show a notice.
  const [emailSent, setEmailSent] = useState(false);

  const confirmed = confirmText.trim().toLowerCase() === email.toLowerCase();

  async function handleDelete() {
    if (!confirmed) return;
    setBusy(true);
    setError(null);
    try {
      const { data, error: apiError } = await deleteUser({ callbackURL: "/" });
      if (apiError) {
        if (apiError.code === "SESSION_EXPIRED") {
          setError(
            "For your security, deleting your account needs a recent sign-in. " +
              "Please sign out, sign back in, and try again.",
          );
        } else {
          setError(
            apiError.message ??
              "Couldn't delete your account. Please try again.",
          );
        }
        setBusy(false);
        return;
      }
      // An email-ish message means a confirmation link was sent and nothing is
      // deleted yet; anything else means the row is gone, so leave for home.
      if (typeof data?.message === "string" && /email/i.test(data.message)) {
        setEmailSent(true);
        setBusy(false);
        return;
      }
      // The account's challenge progress went with it; drop this browser's
      // cached copy too rather than leave it behind under a dead user id.
      forgetProgressOwner({ purge: true });
      window.location.assign("/");
    } catch {
      setError(
        "Couldn't reach the server. Please check your connection and try again.",
      );
      setBusy(false);
    }
  }

  return (
    <div className={styles.section}>
      <h2 className={styles.heading}>
        Delete account
      </h2>
      <p className={styles.lead}>
        Permanently delete your account and everything tied to it: your
        sign-in methods, cloud saves, share links, and challenge progress.
        This can&rsquo;t be undone.
      </p>

      {isPaidPro && (
        <p className={styles.warning}>
          You have an active Pro subscription. Deleting your account here
          doesn&rsquo;t cancel billing, so cancel it first with{" "}
          <span className={styles.emphasis}>Manage subscription</span> above, or you
          may continue to be charged.
        </p>
      )}

      {emailSent ? (
        <p
          role="status"
          className={styles.notice}
        >
          Check your email: we&rsquo;ve sent a confirmation link. Your account
          stays active until you open it, and the link expires in 24 hours.
        </p>
      ) : !open ? (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setError(null);
          }}
          className={styles.openButton}
        >
          Delete account
        </button>
      ) : (
        <div className={styles.confirm}>
          <label
            htmlFor="delete-confirm"
            className={styles.label}
          >
            Type <span className={styles.confirmEmail}>{email}</span> to confirm.
          </label>
          <input
            id="delete-confirm"
            type="email"
            autoComplete="off"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            disabled={busy}
            className={styles.input}
          />

          {error && (
            <p
              role="alert"
              className={styles.error}
            >
              {error}
            </p>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              onClick={() => void handleDelete()}
              disabled={!confirmed || busy}
              className={styles.deleteButton}
            >
              {busy ? "Deleting…" : "Permanently delete"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setConfirmText("");
                setError(null);
              }}
              disabled={busy}
              className={styles.cancelButton}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
