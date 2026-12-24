"use client";

/**
 * Building blocks shared by the /admin pages: soft design kit, gating states,
 * and plan/test-user/impersonation helpers. Presentation-only: every action
 * hits a server-authorized endpoint (Better Auth `admin.*` or requireAdmin),
 * so a non-admin can't read or mutate anything from these.
 */
import { useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { CircleAlert, Loader2, LogOut } from "lucide-react";
import Link from "@/app/_components/Link";
import { authClient } from "@/lib/auth/client";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import styles from "./shared.module.css";

// ─── Soft design kit ──────────────────────────────────────────────────────

/** Flat, borderless card surface. */
export function Panel({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn(styles.panel, className)}>
      {children}
    </section>
  );
}

/** Panel title row: heading + optional description, action cluster right. */
export function PanelHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className={styles.panelHeader}>
      <div className={styles.panelHeaderText}>
        <h2 className={styles.panelTitle}>{title}</h2>
        {description && (
          <p className={styles.panelDescription}>{description}</p>
        )}
      </div>
      {action && <div className={styles.panelActions}>{action}</div>}
    </div>
  );
}

export function PanelBody({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn(styles.panelBody, className)}>{children}</div>
  );
}

/** Filled input styling (no border), pass via `className` on ui/Input. */
export const softInputClass = styles.softInput;

/** Column header cells: small caps, muted, no heavy rule. */
export const theadClass = styles.tableHead;

/** Header row: hairline rule only, no hover tint. */
export const headRowClass = styles.tableHeadRow;

/** Body rows: hairline divider + a whisper of hover. */
export const rowClass = styles.tableRow;

/** Body cells: a touch more breathing room than the ui default. */
export const cellClass = styles.tableCell;

/** Quiet row action (neutral): ghost button, muted until hovered. */
export const quietActionClass = styles.quietAction;

/** Quiet row action (destructive): red ghost, no solid fill. */
export const dangerActionClass = styles.dangerAction;

/** Borderless inline error note. */
export function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className={styles.errorNote}
    >
      <CircleAlert className={styles.errorIcon} />
      {children}
    </p>
  );
}

/** Modal "are you sure?" for a row action that changes someone's account.
 *  Focus starts on Cancel, so a stray Enter backs out rather than confirming,
 *  and the dialog can't be dismissed while `busy`: it closes once the caller's
 *  request settles. Uses only root-level tokens, since the popup portals to
 *  `document.body`, outside any dashboard wrapper. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  children,
  confirmLabel,
  onConfirm,
  busy = false,
  danger = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  children: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  busy?: boolean;
  /** Red confirm button, for the changes worth slowing down for. */
  danger?: boolean;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!busy) onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Popup
          role="alertdialog"
          initialFocus={cancelRef}
          className={styles.dialog}
        >
          <Dialog.Title className={styles.panelTitle}>
            {title}
          </Dialog.Title>
          <Dialog.Description
            render={<div />}
            className={styles.dialogText}
          >
            {children}
          </Dialog.Description>
          <div className={styles.dialogActions}>
            <Button
              ref={cancelRef}
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button
              variant={danger ? "destructive" : "default"}
              size="sm"
              onClick={onConfirm}
              disabled={busy}
            >
              {busy && <Loader2 className={styles.spinning} />}
              {confirmLabel}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ─── Page chrome ──────────────────────────────────────────────────────────

/** Reading-width column for the table/form pages. The gallery pages (charts,
 *  illustrations) skip it and use the shell's full column instead. */
export function AdminNarrow({ children }: { children: React.ReactNode }) {
  return <div className={styles.narrow}>{children}</div>;
}

export function AdminPageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header className={styles.pageHeader}>
      <h1 className="ds-h1">{title}</h1>
      <p className={styles.pageDescription}>
        {description}
      </p>
    </header>
  );
}

export function CenteredNote({ children }: { children: React.ReactNode }) {
  return (
    <p className={styles.centeredNote}>
      {children}
    </p>
  );
}

export function SignInPrompt() {
  return (
    <div className={styles.signInPrompt}>
      <p className={styles.signInText}>
        Sign in to access the admin dashboard.
      </p>
      <Link
        href="/sign-in"
        className={styles.signInLink}
      >
        Sign in
      </Link>
    </div>
  );
}

/** "You don't have admin access" panel. Impersonation sessions get a
 *  "stop impersonating" way out so the admin isn't locked out. */
export function AccessDeniedCard({
  email,
  impersonated,
}: {
  email: string;
  impersonated: boolean;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Panel>
      <div className={styles.accessDenied}>
        <CircleAlert className={styles.accessDeniedIcon} />
        <div>
          <p className={styles.accessDeniedTitle}>You don&apos;t have admin access</p>
          <p className={styles.accessDeniedText}>
            {impersonated
              ? `You're currently impersonating ${email}.`
              : `Signed in as ${email}. Ask an existing admin to grant you access.`}
          </p>
        </div>
        {impersonated && (
          <Button
            onClick={() => {
              setBusy(true);
              void authClient.admin.stopImpersonating().finally(() => {
                window.location.reload();
              });
            }}
            disabled={busy}
          >
            {busy ? <Loader2 className={styles.spinning} /> : <LogOut />}
            Stop impersonating
          </Button>
        )}
      </div>
    </Panel>
  );
}

/** Whether the session record was created by admin impersonation. The admin
 *  plugin adds `impersonatedBy`, which isn't on the base session type. */
export function isImpersonatedSession(session: unknown): boolean {
  return Boolean(
    (session as { session?: { impersonatedBy?: string | null } })?.session
      ?.impersonatedBy,
  );
}

// ─── Plans + test users ───────────────────────────────────────────────────

/** Domain for admin-created test accounts. `.test` is RFC 6761 reserved (can
 *  never resolve or receive mail); test users are recognized purely by this
 *  suffix. */
export const TEST_EMAIL_DOMAIN = "dataslope.test";

export function isTestEmail(email: string): boolean {
  return email.toLowerCase().endsWith(`@${TEST_EMAIL_DOMAIN}`);
}

export function PlanBadge({ plan }: { plan: string | null | undefined }) {
  const isPro = (plan ?? "").toLowerCase() === "pro";
  return isPro ? (
    <Badge className={styles.proBadge}>
      Pro
    </Badge>
  ) : (
    <Badge variant="secondary">Free</Badge>
  );
}

/** Soft status badge, state is carried by tint AND the label, never color
 *  alone. */
export function StatusBadge({ banned }: { banned: boolean | null | undefined }) {
  return banned ? (
    <Badge className={styles.bannedBadge}>
      Banned
    </Badge>
  ) : (
    <Badge className={styles.activeBadge}>
      Active
    </Badge>
  );
}

/** Flip a user's plan via Better Auth's admin update endpoint. Returns an
 *  error message, or null on success. An already-signed-in session may keep
 *  the old plan for up to five minutes (session cookie cache). */
export async function setUserPlan(
  userId: string,
  plan: "free" | "pro",
): Promise<string | null> {
  // Server-side failures resolve with {error}; a network failure rejects.
  try {
    const { error } = await authClient.admin.updateUser({
      userId,
      data: { plan },
    });
    return error
      ? (error.message ?? "Couldn't update that user's plan.")
      : null;
  } catch {
    return "Couldn't reach the server. Please try again.";
  }
}

/** Become `userId` in this browser (Better Auth impersonation; refuses admin
 *  targets). Hard-navigates to the site root on success, else returns an
 *  error message. */
export async function impersonateUser(userId: string): Promise<string | null> {
  try {
    const { error } = await authClient.admin.impersonateUser({ userId });
    if (error) return error.message ?? "Couldn't impersonate that user.";
  } catch {
    return "Couldn't reach the server. Please try again.";
  }
  window.location.assign("/");
  return null;
}

export function formatJoined(value: string | Date): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}
