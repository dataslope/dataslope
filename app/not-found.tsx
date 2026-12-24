// Branded site-wide 404 for every unmatched URL and notFound() call that has
// no closer boundary.
import "@/app/reset.css";
import "@/app/home.css";
import Link from "next/link";

import {
  BriefcaseBusiness,
  Code2,
  GraduationCap,
  SquareTerminal,
} from "lucide-react";

import imageManifest from "@/lib/generated/images";
import { HomeNav } from "@/app/_components/home/HomeNav";
import { HomeFooter } from "@/app/_components/home/HomeFooter";
import styles from "./not-found.module.css";

const ART_SLUG = "error-404-cutout";

/** The outlined buttons; the primary one (courses) is filled green. */
const SECONDARY = styles.secondary;

/** Renders nothing when the slug has no manifest entry, so a tree without the
 *  asset shows the page without art. The cutout carries symmetric transparent
 *  padding (~21.6% per side), so the nudges are transforms — they resolve
 *  against the element's own box and hold the inset at any size — and
 *  `left-1/2` centres the visible art, not merely the box.
 *
 *  `fetchPriority="low"` is what keeps this image off every other page. This
 *  component is the root not-found boundary, so the server renders it into
 *  every route's payload, and React turns any `<img>` it renders there into a
 *  `<link rel="preload">` in the document head unless the image is lazy or
 *  low priority. Low rather than lazy: on the 404 itself it is in view at
 *  once and should not wait for layout. */
function NotFoundArt() {
  const entry = imageManifest[ART_SLUG];
  if (!entry) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/${ART_SLUG}.${entry.formats[entry.formats.length - 1]}`}
      width={entry.width}
      height={entry.height}
      alt=""
      aria-hidden="true"
      decoding="async"
      fetchPriority="low"
      className={styles.art}
    />
  );
}

export default function NotFound() {
  return (
    <>
      <div
        style={{ fontFamily: "var(--font-sans, Inter, system-ui, sans-serif)" }}
        className={`ds-home ${styles.page}`}
      >
        <HomeNav />
        <main className={styles.main}>
          <section className={styles.section}>
            <div className={styles.inner}>
              {/* The composition switches at `md` (art beside the number vs.
                  on its centre) — a change of arrangement, not size. The
                  overhang is bought back as padding, not margin, which would
                  collapse with the heading's `mt-6`; the inner `w-fit` box
                  shrink-wraps the digits so the art's offsets read against
                  the number, not the column. */}
              <div className={styles.figure}>
                <div className={styles.figureInner}>
                  <p className={styles.code}>404</p>
                  <NotFoundArt />
                </div>
              </div>
              <h1 className={styles.heading}>
                No page here.
                {/* Break on phones so "Just" doesn't orphan the payoff word. */}
                <br className={styles.lineBreak} /> Just acorns.
              </h1>
              <p className={styles.detail}>
                The address may be mistyped, or the page may have moved.
                Everything on Dataslope can be reached from one of these.
              </p>
              <div className={styles.actions}>
                <Link href="/courses" className={styles.primary}>
                  {/* The nav's sections, with its labels and icons. Home is
                      the logo above, as on every page. */}
                  <GraduationCap size={16} aria-hidden="true" />
                  Courses
                </Link>
                <Link href="/challenges" className={SECONDARY}>
                  <Code2 size={16} aria-hidden="true" />
                  Challenges
                </Link>
                <Link href="/interview-prep" className={SECONDARY}>
                  <BriefcaseBusiness size={16} aria-hidden="true" />
                  Interview Prep
                </Link>
                <Link href="/playground" className={SECONDARY}>
                  <SquareTerminal size={16} aria-hidden="true" />
                  Playground
                </Link>
              </div>
            </div>
          </section>
        </main>
        <HomeFooter />
      </div>
    </>
  );
}
