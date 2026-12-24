"use client";

import { useState } from "react";
import {
  Briefcase,
  Check,
  CloudUpload,
  Database,
  GraduationCap,
  HardDrive,
  Play,
  Share2,
  SquareTerminal,
  X,
  type LucideIcon,
} from "lucide-react";

import { fadedbar } from "tabbied/patterns";

import Link from "../Link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/client";
import { effectivePlan, type PlanUser } from "@/lib/plan";
import { Highlighter } from "@/components/ui/highlighter";
import { PatternBackdrop } from "../PatternBackdrop";
import { stashCheckoutPeriod, startProCheckout } from "../billing/proCheckout";
import styles from "./PricingSection.module.css";

/** A capability line. `included: false` renders a not-available row (red ✕),
 *  kept in place so rows line up across plans. */
type Feature = {
  text: string;
  icon?: LucideIcon;
  note?: string;
  included?: boolean;
  /** Substring of `text` to wrap in a Magic UI underline highlight. */
  highlight?: string;
};

interface Plan {
  name: string;
  /** Illustration slug shown at the right end of the column's title line. */
  iconSlug: string;
  description: string;
  /** Price + sub-line per billing period. The free tiers ignore the toggle
   *  (both periods are identical). */
  priceMonthly: string;
  priceAnnual: string;
  noteMonthly: string;
  noteAnnual: string;
  /** Exactly FEATURE_COUNT entries, in the same order across every plan so the
   *  rows align horizontally (enforced by the subgrid layout). */
  features: Feature[];
  cta: string;
  href: string;
  /** Label + destination for a signed-in visitor, when they differ from the
   *  signed-out `cta`/`href` (a member has no use for "Sign up"). */
  memberCta?: { label: string; href: string };
  /** The promoted tier, green CTA + inline badge (no border/shadow). */
  highlighted?: boolean;
  badge?: string;
  /** CTA starts a Polar checkout (signed-in users) instead of navigating. */
  checkout?: boolean;
}

// Feature rows per plan. If you change this, also update the subgrid row
// counts in PricingSection.module.css (FEATURE_COUNT + 3: the header, price
// and button rows come first).
const FEATURE_COUNT = 7;

const PLANS: Plan[] = [
  {
    name: "Guest",
    iconSlug: "pricing-guest",
    description: "Jump straight in, sign-in optional.",
    priceMonthly: "$0",
    priceAnnual: "$0",
    noteMonthly: "No account needed",
    noteAnnual: "No account needed",
    features: [
      { icon: GraduationCap, text: "Full access to courses" },
      { icon: Briefcase, text: "Full access to interview prep" },
      { icon: SquareTerminal, text: "Full access to playgrounds" },
      { icon: Play, text: "Unlimited code executions" },
      {
        icon: HardDrive,
        text: "Save workspaces locally",
        note: "Browser only, no cloud persistence",
      },
      { text: "No cloud storage", included: false },
      {
        icon: Share2,
        text: "Share playgrounds",
        note: "Share links expire 30 days after creation",
      },
    ],
    cta: "Get started",
    href: "/courses",
  },
  {
    name: "Free Member",
    iconSlug: "pricing-free-member",
    description: "Register for free to save and share in the cloud.",
    priceMonthly: "$0",
    priceAnnual: "$0",
    noteMonthly: "Free forever",
    noteAnnual: "Free forever",
    features: [
      { icon: GraduationCap, text: "Full access to courses" },
      { icon: Briefcase, text: "Full access to interview prep" },
      { icon: SquareTerminal, text: "Full access to playgrounds" },
      { icon: Play, text: "Unlimited code executions" },
      {
        icon: CloudUpload,
        text: "Save workspaces locally and in the cloud",
        note: "Cloud saves auto-deleted after a month of inactivity",
      },
      {
        icon: Database,
        text: "100 MB of cloud storage",
        note: "Total across all playgrounds",
      },
      {
        icon: Share2,
        text: "Share playgrounds",
        note: "Shared playgrounds deleted after a month of inactivity",
      },
    ],
    cta: "Sign up for free",
    href: "/sign-up",
    memberCta: { label: "Go to your account", href: "/dashboard/account" },
    // Promoted tier: green CTA, green icon, and a "Recommended" badge.
    highlighted: true,
    badge: "Recommended",
  },
  // Pro is intentionally hidden (SHOW_PRO_PLAN below) but its plan object and
  // all billing wiring (ProCheckoutCta, startProCheckout, Polar checkout) are
  // deliberately left in place — do not delete. To restore: flip
  // SHOW_PRO_PLAN and widen the grid (see grid-cols / subgrid-row comments).
  {
    name: "Pro",
    iconSlug: "pricing-pro",
    description: "For people who live in their playgrounds.",
    priceMonthly: "$4.99",
    priceAnnual: "$40",
    noteMonthly: "per month",
    noteAnnual: "per year · about $3.33/mo",
    features: [
      { icon: GraduationCap, text: "Full access to courses" },
      { icon: Briefcase, text: "Full access to interview prep" },
      { icon: SquareTerminal, text: "Full access to playgrounds" },
      { icon: Play, text: "Unlimited code executions" },
      {
        icon: CloudUpload,
        text: "Save workspaces locally and in the cloud",
        note: "Kept forever while your membership is active",
      },
      {
        icon: Database,
        text: "10 GB of cloud storage",
        note: "Total across all playgrounds",
        highlight: "10 GB",
      },
      {
        icon: Share2,
        text: "Share playgrounds",
        note: "Shared playgrounds never deleted while subscribed",
      },
    ],
    cta: "Go Pro",
    href: "/courses",
    highlighted: true,
    badge: "10 GB storage",
    checkout: true,
  },
];

// Flip to `true` to restore Pro (see the checklist above).
const SHOW_PRO_PLAN = false;
const VISIBLE_PLANS = PLANS.filter((p) => SHOW_PRO_PLAN || p.name !== "Pro");

// Shown above the table in place of the billing toggle while Pro is hidden.
const NO_CATCH = ["No credit card", "No trial period", "No expiry"];

// Explicit column placement keeps each plan in its own column while spanning
// all of the subgrid's rows.
const COL_START = [styles.column1, styles.column2, styles.column3];

/** Two features are "the same" (so the row can be collapsed on mobile) when
 *  their text, note, and availability all match. */
function sameFeature(a: Feature, b: Feature): boolean {
  return (
    a.text === b.text &&
    (a.note ?? "") === (b.note ?? "") &&
    (a.included !== false) === (b.included !== false)
  );
}

/** Render the feature text, wrapping `feature.highlight` (if present) in a
 *  Magic UI underline highlight. */
function FeatureText({ feature }: { feature: Feature }) {
  const at = feature.highlight ? feature.text.indexOf(feature.highlight) : -1;
  if (!feature.highlight || at === -1) return <>{feature.text}</>;
  return (
    <>
      {feature.text.slice(0, at)}
      <Highlighter action="underline" color="#20C621" padding={-2} isView>
        <span className={styles.strong}>{feature.highlight}</span>
      </Highlighter>
      {feature.text.slice(at + feature.highlight.length)}
    </>
  );
}

function FeatureRow({
  feature,
  last,
  mobileHidden = false,
}: {
  feature: Feature;
  last: boolean;
  /** Hide on mobile: identical to the previous plan's row, replaced there by
   *  the "Everything in <plan>, plus" line. */
  mobileHidden?: boolean;
}) {
  const included = feature.included !== false;
  const Icon = included ? (feature.icon ?? Check) : X;
  return (
    <div
      className={`${styles.row} ${mobileHidden ? styles.rowDesktop : styles.rowAlways} ${last ? styles.rowLast : ""}`}
    >
      <span
        className={`${styles.mark} ${included ? styles.markIncluded : styles.markExcluded}`}
        aria-hidden="true"
      >
        <Icon size={12} strokeWidth={2.5} className={styles.markIcon} />
      </span>
      {/* leading-relaxed so the Magic UI underline under a highlighted word
          clears the wrapped continuation line. Applied to every column for
          vertical consistency. */}
      <span className={styles.featureText}>
        <FeatureText feature={feature} />
        {feature.note && (
          <span className={styles.featureNote}>
            {feature.note}
          </span>
        )}
      </span>
    </div>
  );
}

/**
 * Pro CTA: signed out → /sign-in (the Polar customer is keyed to the user
 * id); already Pro → /account; signed-in free member → Polar hosted checkout
 * for the selected period. If billing isn't configured the button says so.
 */
function ProCheckoutCta({ plan, annual }: { plan: Plan; annual: boolean }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Admins count as Pro (lib/plan.ts): route to account, not into a
  // checkout for a plan they effectively have.
  const isPro = effectivePlan(session?.user as PlanUser | undefined) === "pro";

  async function handleClick() {
    setError(null);
    // Ignore clicks while the session fetch is in flight — a signed-in user
    // would otherwise be misrouted to /sign-in.
    if (isPending) return;
    if (!session) {
      // Remember the billing period across the sign-in detour; /account's
      // Upgrade button honors it (otherwise annual silently becomes monthly).
      // ?next= pins the destination.
      stashCheckoutPeriod(annual ? "annual" : "monthly");
      router.push("/sign-in?next=/dashboard/account");
      return;
    }
    if (isPro) {
      router.push("/dashboard/account");
      return;
    }
    setBusy(true);
    const checkoutError = await startProCheckout(annual ? "annual" : "monthly");
    // On success the browser navigates to Polar; we only get here on failure.
    if (checkoutError) setError(checkoutError);
    setBusy(false);
  }

  return (
    <div className={styles.checkout}>
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={busy}
        className={styles.checkoutButton}
      >
        {busy ? "Opening checkout…" : isPro ? "Manage your plan" : plan.cta}
      </button>
      {error && (
        <p role="alert" className={styles.checkoutError}>
          {error}
        </p>
      )}
    </div>
  );
}

/** The free tiers' link button: solid green on the promoted tier, tinted
 *  otherwise. */
function linkCtaClass(plan: Plan): string {
  return `${styles.linkCta} ${plan.highlighted ? styles.linkCtaPrimary : styles.linkCtaSoft}`;
}

/**
 * Link CTA for a plan that reads differently to a signed-in visitor: "Sign up
 * for free" is the wrong offer to someone who already has the account. Until
 * the session resolves a size-matched skeleton holds the button's place, so
 * neither label flashes before the other.
 */
function MemberAwareCta({
  plan,
  memberCta,
}: {
  plan: Plan;
  memberCta: { label: string; href: string };
}) {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <span
        aria-hidden="true"
        className={styles.ctaPlaceholder}
      >
        {/* Invisible text sizes the skeleton exactly like the real button. */}
        <span className={styles.ctaPlaceholderText}>{plan.cta}</span>
      </span>
    );
  }

  return (
    <Link
      href={session ? memberCta.href : plan.href}
      className={linkCtaClass(plan)}
    >
      {session ? memberCta.label : plan.cta}
    </Link>
  );
}

function PlanColumn({
  plan,
  annual,
  colClass,
  prevPlan,
}: {
  plan: Plan;
  annual: boolean;
  colClass: string;
  /** The plan one tier down (undefined for Guest); its repeated rows collapse
   *  on mobile behind an "Everything in <plan>, plus" line. */
  prevPlan?: Plan;
}) {
  const price = annual ? plan.priceAnnual : plan.priceMonthly;
  const note = annual ? plan.noteAnnual : plan.noteMonthly;

  return (
    // Each plan is a row-subgrid spanning FEATURE_COUNT + 3 rows so rows
    // align across plans. Vertical padding stays off the subgrid container
    // (it would offset the shared row tracks).
    <div className={`${styles.plan} ${colClass}`}>
      {/* `relative` so the marmot is lifted out of flow below — in flow a
          120px image would set the row height and break column alignment. */}
      <div className={styles.planHead}>
        <div className={styles.planTitleRow}>
          <h3 className={styles.planName}>
            {plan.name}
          </h3>
          {plan.badge && (
            <span className={styles.planBadge}>
              {plan.badge}
            </span>
          )}
        </div>
        {/* Decorative (aria-hidden: the plan name already names the tier).
            Deliberately overhangs the card's top edge; -40% rather than -50%
            so it reads as resting on the edge. Below `lg` the values change
            because the column becomes a full-width row: `-right-6`
            compensates for the cut-out's transparent margin so the drawing
            sits flush with the card edge; `-translate-y-[60%]` compensates
            for the missing desktop header padding; `size-24` keeps the art
            clear of the "Recommended" badge on narrow phones. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/images/${plan.iconSlug}-cutout.webp`}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className={styles.planArt}
        />
      </div>

      <div>
        <span className={styles.price}>
          {price}
        </span>
        {/* Billing-period suffix, moved by the toggle when there is one
            (always "/ month" while Pro is hidden). */}
        <span className={styles.priceUnit}>
          {annual ? "/ year" : "/ month"}
        </span>
        <p className={styles.planTagline}>
          {note}
        </p>
      </div>

      {/* Extra breathing room above and below the button. */}
      {plan.checkout ? (
        <ProCheckoutCta plan={plan} annual={annual} />
      ) : plan.memberCta ? (
        <MemberAwareCta plan={plan} memberCta={plan.memberCta} />
      ) : (
        <Link href={plan.href} className={linkCtaClass(plan)}>
          {plan.cta}
        </Link>
      )}

      {/* Mobile only: stacked columns lead with "Everything in <plan>, plus"
          and show only the differing rows; desktop renders every row. */}
      {prevPlan && (
        <div className={styles.inherits}>
          <span
            className={styles.inheritsMark}
            aria-hidden="true"
          >
            <Check size={12} strokeWidth={2.5} className={styles.markIcon} />
          </span>
          <span className={styles.inheritsText}>
            Everything in {prevPlan.name}, plus:
          </span>
        </div>
      )}

      {plan.features.map((feature, i) => (
        <FeatureRow
          key={feature.text}
          feature={feature}
          last={i === FEATURE_COUNT - 1}
          mobileHidden={
            prevPlan !== undefined &&
            prevPlan.features[i] !== undefined &&
            sameFeature(feature, prevPlan.features[i])
          }
        />
      ))}
    </div>
  );
}

export function PricingSection({
  /** Render the section's own "Pricing" title + blurb; /pricing turns this
   *  off because it has its own page-level heading. */
  showHeading = true,
}: {
  showHeading?: boolean;
} = {}) {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const annual = billing === "annual";

  return (
    <section id="pricing" className={styles.section}>
      {showHeading && (
        <div className={styles.header}>
          <h2 className={styles.heading}>
            Pricing
          </h2>
          <p className={styles.lead}>
            Every course, interview track, and playground is free to use, and
            anyone can share a playground with a link. Create a free account to
            save and share your work in the cloud.
          </p>
        </div>
      )}

      {/* Billing toggle when there is something to bill for; the "no catch"
          strip while Pro is hidden (a toggle over all-$0 columns was a dead
          control). Restoring Pro is one flag: SHOW_PRO_PLAN. */}
      {SHOW_PRO_PLAN ? (
      <div className={styles.periodRow}>
        <div className={styles.periodToggle}>
          {(["monthly", "annual"] as const).map((option) => {
            const active = billing === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setBilling(option)}
                aria-pressed={active}
                className={`${styles.periodButton} ${active ? styles.periodActive : styles.periodIdle}`}
              >
                {option === "monthly" ? "Monthly" : "Annual"}
                {option === "annual" && (
                  <span
                    className={`${styles.saving} ${active ? styles.savingActive : styles.savingIdle}`}
                  >
                    Best value
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      ) : (
        <ul className={styles.perks}>
          {NO_CATCH.map((assurance) => (
            <li
              key={assurance}
              className={styles.perk}
            >
              <span
                className={styles.perkMark}
                aria-hidden="true"
              >
                <Check size={12} strokeWidth={2.5} className={styles.markIcon} />
              </span>
              {assurance}
            </li>
          ))}
        </ul>
      )}

      {/* Comparison table: feature rows aligned via subgrid; the striped
          shell sits behind an opaque surface so it only shows in the offset
          sliver. */}
      {/* Fadedbar backdrop (same pattern as the /playground hero band); only
          visible where it extends past the opaque table. The last 96px fade
          out so the tail doesn't read as a band, and the trailing margin
          clears the 120px overhang before the next section. */}
      <PatternBackdrop
        pattern={fadedbar}
        insetTop={72}
        insetBottom={-120}
        fullWidth
        fadeBottom={96}
        inks={[
          "rgba(128,128,128,0.24)",
          "rgba(20,140,255,0.18)",
          "rgba(32,198,33,0.20)",
        ]}
        cellSize={54}
        className={styles.backdrop}
      >
        <div className={`ds-striped-shell ${styles.shell}`}>
          <div className={styles.card}>
            <div
              className={`${styles.columns} ${SHOW_PRO_PLAN ? styles.columnsThree : styles.columnsTwo}`}
            >
              {VISIBLE_PLANS.map((plan, i) => (
                <PlanColumn
                  key={plan.name}
                  plan={plan}
                  annual={annual}
                  colClass={COL_START[i]}
                  prevPlan={i > 0 ? VISIBLE_PLANS[i - 1] : undefined}
                />
              ))}
            </div>
          </div>
        </div>
      </PatternBackdrop>
    </section>
  );
}
