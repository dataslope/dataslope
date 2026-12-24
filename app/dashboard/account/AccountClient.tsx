"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { isSessionUnavailable, signOut, useSession } from "@/lib/auth/client";
import { SessionUnavailable } from "@/app/_components/auth/SessionUnavailable";
import { effectivePlan, planLabel, type PlanUser } from "@/lib/plan";
import {
  type CheckoutPeriod,
  openBillingPortal,
  startProCheckout,
  takeCheckoutPeriod,
  waitForProActivation,
} from "@/app/_components/billing/proCheckout";
import { CloudStorageSection } from "./CloudStorageSection";
import { ConnectedAccountsSection } from "./ConnectedAccountsSection";
import { DeleteAccountSection } from "./DeleteAccountSection";
import { GuestAccount } from "./GuestAccount";
import styles from "./AccountClient.module.css";

/**
 * Account page, read client-side from the session. Plan comes off
 * `user.plan` (flipped by the Polar webhook): free members get an Upgrade
 * button, Pro members the billing portal. Returning from checkout
 * (`?checkout=success`) polls until the webhook's plan flip is visible.
 */
/** Nothing to subscribe to: the value only differs between server and client. */
const noSubscribe = () => () => {};

export function AccountClient() {
  const { data: session, isPending, error: sessionError } = useSession();
  /**
   * False on the server and during hydration, true after. The session can
   * settle before React hydrates (a fast or failed `get-session`), so the
   * first client render would show the guest or profile card where the
   * server rendered the loading card, and React would throw the markup away.
   * Holding the loading card until hydration has finished keeps the two in
   * step.
   */
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [billingBusy, setBillingBusy] = useState(false);
  const [billingError, setBillingError] = useState<string | null>(null);
  // "idle" → not returning from checkout; "waiting" → polling for the
  // webhook's plan flip; "slow" → gave up polling (it'll show up shortly).
  const [activation, setActivation] = useState<"idle" | "waiting" | "slow">(
    "idle",
  );
  // Billing period stashed on the pricing page while signed out; the Upgrade
  // button must honor the original choice.
  const [period, setPeriod] = useState<CheckoutPeriod>("monthly");

  useEffect(() => {
    const stashed = takeCheckoutPeriod();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage only exists client-side
    if (stashed) setPeriod(stashed);
  }, []);

  // Detect the checkout return via window.location (not useSearchParams, so
  // the page keeps prerendering statically). Require the exact value Polar
  // sends: a hand-typed `?checkout=` must not flash "payment received".
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("checkout");
    if (value !== "success") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- driven by the URL, which only exists client-side
    setActivation("waiting");
    let cancelled = false;
    void waitForProActivation().then((activated) => {
      if (cancelled) return;
      if (activated) {
        // Session cookie now carries the new plan, reload with a clean URL.
        window.location.replace("/dashboard/account");
      } else {
        setActivation("slow");
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // The session resolves on the client, so hold the profile card's place
  // rather than printing "Loading…" and then pushing the page down.
  if (isPending || !hydrated) {
    return (
      <div
        role="status"
        aria-label="Loading your account"
        className={styles.card}
        style={{ background: "var(--panel)" }}
      >
        <div className={`ds-pulse ${styles.profile}`} aria-hidden="true">
          <span className={styles.avatarSkeleton} style={{ background: "var(--panel-hover)" }} />
          <div className={styles.skeletonText}>
            <span className={styles.nameSkeleton} style={{ background: "var(--panel-hover)" }} />
            <span className={styles.emailSkeleton} style={{ background: "var(--panel-hover)" }} />
          </div>
        </div>
      </div>
    );
  }

  // The session read failed: we do not know who this is, so neither the guest
  // pitch nor a sign-in prompt is honest. Offer a retry.
  if (!session && isSessionUnavailable(sessionError)) {
    return (
      <div className={styles.card} style={{ background: "var(--panel)" }}>
        <SessionUnavailable />
      </div>
    );
  }

  // Not signed in: explain what an account adds rather than redirect, so a
  // shared or bookmarked link lands somewhere intelligible.
  if (!session) return <GuestAccount />;

  const { user } = session;
  // `plan` is a server-defined additional field, not on the client's user
  // type. Admins are treated as Pro everywhere (lib/plan.ts).
  const plan = ((user as PlanUser).plan ?? "free").toLowerCase();
  const isPro = effectivePlan(user as PlanUser) === "pro";

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      router.refresh();
    } catch {
      // Network failure, leave the session as-is; the button re-enables.
    }
    setSigningOut(false);
  }

  async function handleUpgrade() {
    setBillingBusy(true);
    setBillingError(null);
    const error = await startProCheckout(period);
    // On success the browser navigates to Polar; we only get here on failure.
    if (error) setBillingError(error);
    setBillingBusy(false);
  }

  async function handlePortal() {
    setBillingBusy(true);
    setBillingError(null);
    const error = await openBillingPortal();
    if (error) setBillingError(error);
    setBillingBusy(false);
  }

  return (
    <>
    <div className={styles.card} style={{ background: "var(--panel)" }}>
      <div className={styles.profile}>
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt=""
            aria-hidden="true"
            className={styles.avatar}
            referrerPolicy="no-referrer"
          />
        ) : (
          <span
            aria-hidden="true"
            className={styles.avatarInitial}
          >
            {(user.name?.trim()?.[0] ?? "?").toUpperCase()}
          </span>
        )}
        <div className={styles.identity}>
          <div className={styles.name}>
            {user.name}
          </div>
          <div className={styles.email}>
            {user.email}
          </div>
        </div>
      </div>

      <dl
        className={styles.facts}
        style={{ borderTop: "1px solid var(--divider)" }}
      >
        <div className={styles.fact}>
          <dt className={styles.term}>Plan</dt>
          <dd className={styles.value}>
            {planLabel(user as PlanUser)}
          </dd>
        </div>
        <div className={styles.fact}>
          <dt className={styles.term}>Email verified</dt>
          <dd className={styles.value}>
            {user.emailVerified ? "Yes" : "No"}
          </dd>
        </div>
      </dl>

      {activation !== "idle" && (
        <p
          role="status"
          className={styles.notice}
        >
          {activation === "waiting"
            ? "Thanks for upgrading! Finalizing your Pro membership…"
            : "Payment received, your Pro membership will be active within a few minutes. Feel free to keep browsing."}
        </p>
      )}

      {billingError && (
        <p
          role="alert"
          className={styles.error}
        >
          {billingError}
        </p>
      )}

      {!isPro && activation === "idle" && (
        <button
          type="button"
          onClick={handleUpgrade}
          disabled={billingBusy}
          className={styles.primaryButton}
        >
          {billingBusy
            ? "Opening checkout…"
            : period === "annual"
              ? "Upgrade to Pro, $40/year"
              : "Upgrade to Pro, $4.99/month"}
        </button>
      )}

      {plan === "pro" && (
        <button
          type="button"
          onClick={handlePortal}
          disabled={billingBusy}
          className={styles.secondaryButton}
        >
          {billingBusy ? "Opening…" : "Manage subscription"}
        </button>
      )}

      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        className={styles.signOutButton}
      >
        {signingOut ? "Signing out…" : "Sign out"}
      </button>
    </div>

    <ConnectedAccountsSection />

    <CloudStorageSection />

    {/* `plan === "pro"` (not admin-as-Pro) is what carries a real Polar
        subscription to warn about. */}
    <DeleteAccountSection email={user.email} isPaidPro={plan === "pro"} />
    </>
  );
}
