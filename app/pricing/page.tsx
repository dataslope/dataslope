// The same reset and `.ds-home` rules as the home page, so the shared
// HomeNav/HomeFooter lay out correctly.
import "@/app/reset.css";
import "@/app/home.css";
import type { Metadata } from "next";
import Link from "../_components/Link";
import { HomeNav } from "../_components/home/HomeNav";
import { PricingSection } from "../_components/home/PricingSection";
import { HomeFooter } from "../_components/home/HomeFooter";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import { PLAYGROUNDS } from "../_components/playgrounds";
import styles from "./page.module.css";

const PAGE_TITLE = "Pricing, Dataslope";
const PAGE_DESCRIPTION =
  "Dataslope pricing in detail. Every course, interview track, and playground is free. Compare the Guest and Free Member plans, with footnotes covering cloud storage, sharing, and capacity.";

export const metadata: Metadata = {
  // A bare string here lets the root layout's "%s · Dataslope" template render
  // the tab title as "Pricing · Dataslope".
  title: "Pricing",
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/pricing" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/pricing`,
    siteName: SITE_NAME,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

/** One numbered note. `lead` names the exact table row (or topic) it clarifies
 *  so the footnote reads as an annotation of the pricing table above it. */
function Footnote({
  n,
  lead,
  children,
}: {
  n: number;
  lead: string;
  children: React.ReactNode;
}) {
  return (
    <li id={`note-${n}`} className={styles.note}>
      <span
        className={styles.noteNumber}
        aria-hidden="true"
      >
        {n}
      </span>
      <p className={styles.noteText}>
        <span className={styles.noteTerm}>
          {lead}
        </span>{" "}
        {children}
      </p>
    </li>
  );
}

export default function PricingPage() {
  return (
    <>
      <div
        style={{ fontFamily: "var(--font-sans, Inter, system-ui, sans-serif)" }}
        className={`ds-home ${styles.page}`}
      >
        <HomeNav />

        <main className={styles.main}>
          {/* ── Page heading ── */}
          <section className={styles.hero}>
            <div className={styles.heroInner}>
              <h1 className={styles.heading}>
                Pricing
              </h1>
              <p className={styles.lead}>
                Every course, interview track, and playground is free to use,
                sign-in optional, and anyone can share a playground with a link.
                Create a free account to save and share your work in the cloud.
                The detailed notes below the table explain exactly what each row
                means.
              </p>
            </div>
          </section>

          {/* ── Pricing table (reused from the home page) ── */}
          <section className={styles.plans}>
            <PricingSection showHeading={false} />
          </section>

          {/* ── Footnotes & extended explanations ── */}
          <section className={styles.details}>
            <div className={styles.detailsInner}>
              <h2 className={styles.detailsHeading}>
                Plan details &amp; fine print
              </h2>
              <p className={styles.detailsLead}>
                The footnotes below expand on the rows in the table above so
                there are no surprises about what&apos;s included at each tier.
              </p>

              {/* NOTE: The paid "Pro" tier is currently hidden from the table
                  (see SHOW_PRO_PLAN in PricingSection). These footnotes have
                  been trimmed to describe only the Guest and Free Member plans,
                  everything is free today. When Pro is restored, re-add the
                  Pro-specific notes (monthly/annual billing, cancelling a
                  plan) and the 10 GB / "Upgrade to Pro" clauses removed
                  below. */}
              <ol className={styles.notes}>
                <Footnote n={1} lead="Free to learn, always.">
                  Courses, interview prep, and the playgrounds, including
                  unlimited code executions across all {PLAYGROUNDS.length}{" "}
                  playgrounds, are completely free on every tier, including as
                  a guest with no sign-in. Creating a free account only adds cloud storage and
                  sharing; it never puts learning content behind a paywall.
                </Footnote>

                <Footnote n={2} lead="“Save workspaces locally.”">
                  Local saves live in your browser&apos;s own storage on the
                  device you&apos;re using. They&apos;re private to that
                  browser, never uploaded, and persist until you clear your site
                  data. Because they aren&apos;t synced, they won&apos;t follow
                  you to another device or browser, that&apos;s what cloud saves
                  are for.
                </Footnote>

                <Footnote
                  n={3}
                  lead="“Save workspaces locally and in the cloud.”"
                >
                  Cloud saves sync your workspaces to your account so you can
                  pick them up on any device you sign in to. Free Members get
                  cloud saves with a retention limit (see note 4).
                </Footnote>

                <Footnote
                  n={4}
                  lead="“Cloud saves auto-deleted after a month of inactivity” (Free Member)."
                >
                  A cloud workspace counts as inactive once it hasn&apos;t been
                  opened or edited for about 30 days. After that it may be
                  removed from the cloud to free up space, your local copy, if
                  you have one, is untouched. Opening or editing a workspace
                  resets its clock.
                </Footnote>

                <Footnote n={5} lead="“100 MB of cloud storage.”">
                  Your quota is the combined size of everything you keep in the
                  cloud, saved workspaces, databases, and any files you upload,
                  totaled across all playgrounds, not measured per playground.
                  If you reach the limit you can still open and export existing
                  work; you&apos;ll just need to free up space before saving
                  more.
                </Footnote>

                <Footnote n={6} lead="“Share playgrounds.”">
                  Sharing creates a link to a snapshot of your playground, the
                  files, and for SQL playgrounds the database and queries ,
                  taken at the moment you share. Anyone who opens the link gets
                  their own private copy to run and edit; nobody can change your
                  original through a link, and later edits aren&apos;t shared
                  until you create a new link.{" "}
                  <strong>Everyone can share, including guests</strong> with no
                  account: guest links simply expire 30 days after they&apos;re
                  created and can&apos;t be managed afterwards. Links created
                  while signed in can be copied or revoked anytime from your
                  account page, and they follow the same one-month inactivity
                  cleanup as your other cloud saves (see note 4) and count
                  toward your storage quota (note 5).
                </Footnote>

                <Footnote n={7} lead="Free plans depend on available capacity.">
                  Everything above is free because it runs on a limited pool of
                  shared capacity, and it is provided on that basis. Where
                  capacity requires it we may, at any time and without notice,
                  withdraw or restrict features, lower quotas such as cloud
                  storage, and remove cloud workspaces or share links,
                  including before the one-month inactivity window in note 4.
                  The learning content itself stays free, that commitment is in
                  note 1 and in the terms. Local saves in your browser
                  aren&apos;t affected, and you can export your work from any
                  playground at any time, so keep your own copy of anything
                  you&apos;d be sorry to lose.
                  The{" "}
                  <Link
                    href="/terms"
                    className={styles.link}
                  >
                    Terms of Service
                  </Link>{" "}
                  set this out in full.
                </Footnote>
              </ol>

              <p className={styles.questions}>
                Still have questions? Browse the{" "}
                <Link
                  href="/#faq"
                  className={styles.link}
                >
                  FAQ
                </Link>{" "}
                or reach out on our{" "}
                <a
                  href="https://github.com/dataslope/dataslope/discussions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.link}
                >
                  GitHub discussions
                </a>
                .
              </p>
            </div>
          </section>
        </main>

        <HomeFooter />
      </div>
    </>
  );
}
