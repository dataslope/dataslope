/**
 * The `/interview-prep` catalog body: role-track rows plus a footer with
 * totals and a pointer to /courses; the page header lives in the server page.
 * Track data comes from `getInterviewTracks` (lib/interviewCatalog.ts); the
 * per-role presentation lives in `PRESENTATION`, keyed by role slug — a role
 * with no entry still renders, so adding a track in content never breaks the
 * page. Hover affordances are pure CSS, keeping this a server component.
 */
import { Layers } from "lucide-react";
import Link from "@/app/_components/Link";
import imageManifest from "@/lib/generated/images";
import { imageSrcSet } from "@/lib/imageVariants";
import type { InterviewTrack } from "@/lib/interviewCatalog";
import styles from "./InterviewCatalog.module.css";

interface Presentation {
  /** Short paragraph under the role name. Clamped to three lines, so the
   *  useful detail belongs in the first sentence. */
  description: string;
  /** Image slug for the 3:2 card banner. */
  banner: string;
  /** Alt text describing the banner illustration. */
  bannerAlt: string;
}

const PRESENTATION: Record<string, Presentation> = {
  "data-analyst": {
    description:
      "SQL from joins to window functions, plus pandas, spreadsheets, and the statistics behind an A/B test. Ends on turning a result into a chart and an argument, and on checking what an AI assistant wrote.",
    banner: "interview-data-analyst-thumbnail-cutout",
    bannerAlt: "The Dataslope marmot holding a magnifying lens over an isometric dashboard of small charts",
  },
  "data-scientist": {
    description:
      "Statistics, probability, and experiment design, then machine learning and deep learning. Python, pandas, and SQL throughout, with product-sense metrics and LLM evaluation questions.",
    banner: "interview-data-scientist-thumbnail-cutout",
    bannerAlt: "The Dataslope marmot holding a flask beside an isometric scatter plane with a fitted curve",
  },
  "data-engineer": {
    description:
      "SQL and data modeling at depth, then the systems around them: batch pipelines, distributed processing, streaming, warehousing, orchestration, and the pipelines that feed AI systems.",
    banner: "interview-data-engineer-thumbnail-cutout",
    bannerAlt: "The Dataslope marmot guiding colored cubes along an isometric pipeline into a storage silo",
  },
  "analytics-engineer": {
    description:
      "The dbt and warehouse layer between engineering and analytics: dimensional modeling, advanced SQL, data-quality testing, and metrics in a semantic layer that AI assistants can trust.",
    banner: "interview-analytics-engineer-thumbnail-cutout",
    bannerAlt: "The Dataslope marmot feeding raw tiles into an isometric pipeline that returns tidy modelled tables",
  },
  "machine-learning-engineer": {
    description:
      "ML fundamentals, coding, and the statistics under them, then deep learning and LLMs. Closes on ML system design, shipping a model to production, and serving and evaluating LLM systems.",
    banner: "interview-machine-learning-engineer-thumbnail-cutout",
    bannerAlt: "The Dataslope marmot placing an isometric trained-model block into a deployment container",
  },
  "backend-engineer": {
    description:
      "Data structures and algorithms, Python fundamentals, and object-oriented design, plus concurrency, databases, API design, system design, and AI-assisted coding rounds.",
    banner: "interview-backend-engineer-thumbnail-cutout",
    bannerAlt: "The Dataslope marmot beside an isometric server rack linked to an API gateway block and a database disc",
  },
};

const MIME: Record<string, string> = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  avif: "image/avif",
};

/** Track illustration, WebP-first with a raster fallback from the build-time
 *  image manifest. `scripts/trim-cutouts.mjs` crops transparent margins, so
 *  banners arrive at arbitrary aspect ratios: `object-contain` in a fixed 3:2
 *  box keeps the whole artwork visible and all rows the same height
 *  (`object-cover` would crop the subject). `sizes` matches the painted
 *  width, about two thirds of the row. */
function TrackThumb({ slug, alt, eager }: { slug: string; alt: string; eager: boolean }) {
  const entry = imageManifest[slug];
  if (!entry) return null;
  const fallback = entry.formats[entry.formats.length - 1];
  const sources = entry.formats.slice(0, -1);
  return (
    // 65% so the banner doesn't outweigh the copy; <picture> is inline by
    // default, so `block` is stated explicitly.
    <picture className={styles.thumb}>
      {sources.map((ext) => (
        <source key={ext} srcSet={`/images/${slug}.${ext}`} type={MIME[ext]} sizes="(min-width: 640px) 30vw, 65vw" />
      ))}
      <img
        src={`/images/${slug}.${fallback}`}
        // Downscaled variants first (lib/imageVariants.ts), so a phone is not
        // sent the 1,500px original.
        srcSet={imageSrcSet(slug, entry)}
        alt={alt}
        width={entry.width}
        height={entry.height}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        sizes="(min-width: 640px) 30vw, 65vw"
        // Hover matched to the /courses thumbnail; a transform (not a width)
        // so the art grows without shifting any copy.
        className={styles.thumbImage}
      />
    </picture>
  );
}

/**
 * One track row: thumbnail, name, description, topic count, link. No surface
 * at rest or on hover — the content answers the pointer. The negative
 * margin and matching padding widen the click target past the text.
 */
function TrackRow({ track, eager }: { track: InterviewTrack; eager: boolean }) {
  const p = PRESENTATION[track.slug];
  return (
    <Link
      href={track.url}
      // Don't viewport-prefetch every track (same opt-out as the courses grid).
      prefetch={false}
      className={styles.track}
    >
      {p ? <TrackThumb slug={p.banner} alt={p.bannerAlt} eager={eager} /> : null}

      {/* Type matched to a `/courses` catalog row so the two lists read as
          one design. */}
      <span className={styles.trackText}>
        <span className={styles.trackTitle}>
          {track.title}
        </span>

        {/* `line-clamp-3` guards against a long entry making one row taller
            than the rest of its grid line. */}
        {p ? (
          <span className={styles.trackDescription}>
            {p.description}
          </span>
        ) : null}

        {/* The glyph carries its own green so the count reads as a labelled
            quantity rather than one grey run. */}
        <span className={styles.trackMeta}>
          <Layers
            size={14}
            aria-hidden="true"
            className={styles.trackMetaIcon}
          />
          {track.topics.length} topics
        </span>

        <span className={styles.trackAction}>
          <span className={styles.trackStart}>
            Start track
          </span>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={styles.trackArrow}
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </span>
      </span>
    </Link>
  );
}

export function InterviewCatalog({ tracks }: { tracks: InterviewTrack[] }) {
  const topicCount = tracks.reduce((n, t) => n + t.topics.length, 0);

  return (
    <>
      {/* Two columns at most — a third would leave descriptions too narrow. */}
      <div className={styles.grid}>
        {tracks.map((track, i) => (
          <TrackRow key={track.slug} track={track} eager={i === 0} />
        ))}
      </div>

      {/* ── Footer line: totals + a pointer to the courses catalog ── */}
      <div className={styles.footer}>
        <span className={styles.summary}>
          {tracks.length} tracks · {topicCount} topics · all free
        </span>
        <Link
          href="/courses"
          className={styles.fundamentals}
        >
          Need fundamentals first? Browse courses
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={styles.fundamentalsArrow}
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </Link>
      </div>
    </>
  );
}
