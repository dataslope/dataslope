/**
 * The course row card from the `/courses` catalog, also rendered by the home
 * page's Courses section. `LevelBars` is exported for the catalog's filter
 * sidebar.
 */
import Link from "@/app/_components/Link";
import { LangIcon } from "@/app/_components/languageIcons";
import { formatTagLabel } from "@/lib/tagLabels";
import type { CatalogCourse } from "@/lib/courseCatalog";
import imageManifest from "@/lib/generated/images";
import { imageSrcSet } from "@/lib/imageVariants";
import { CourseGlyph } from "./courseArt";
import styles from "./CourseCard.module.css";

// Hover affordance: no background fill, just glyph + title shifting toward
// brand blue and the description darkening a shade.
const HOVER_TEXT = styles.hoverText;

/** Bar-style level meter: three bars, 1 green / 2 blue / 3 red filled. */
export function LevelBars({ level }: { level: string }) {
  const n = level === "beginner" ? 1 : level === "advanced" ? 3 : 2;
  const fill =
    level === "beginner"
      ? styles.fillBeginner : level === "advanced"
        ? styles.fillAdvanced : styles.fillIntermediate;
  return (
    <span className={styles.levelBars} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`${styles.levelBar} ${i < n ? fill : styles.levelBarEmpty}`}
        />
      ))}
    </span>
  );
}

// Output extension → MIME type, mirroring app/_components/mdx/Figure.tsx.
const THUMB_MIME: Record<string, string> = {
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  avif: "image/avif",
};

/**
 * The course's generated thumbnail, or the mono glyph when it has none (the
 * catalog degrades a row at a time). Cut-outs sit on the row background in
 * both themes and are cropped to the artwork on both axes
 * (`scripts/lib/cutouts.mjs`), so transparent margins don't shrink the painted
 * subject. Width comes from `LAYOUT`, and so does `sizes`, which lets the
 * browser take a downscaled variant (lib/imageVariants.ts) instead of the
 * 1,500px original.
 */
function CourseThumb({
  course,
  thumbClass,
  sizes,
  eager,
}: {
  course: CatalogCourse;
  thumbClass: string;
  sizes: string;
  eager: boolean;
}) {
  const slug = `${course.slug}-thumbnail-cutout`;
  const entry = imageManifest[slug];
  if (!entry) {
    return (
      <CourseGlyph
        slug={course.slug}
        tags={course.tags}
        size={22}
        className={`${styles.glyph} ${styles.hoverGlyph}`}
      />
    );
  }
  const fallback = entry.formats[entry.formats.length - 1];
  const sources = entry.formats.slice(0, -1);
  return (
    // <picture> is inline by default; `block` is needed for the width and
    // auto margins `thumbClass` sets.
    <picture className={`${styles.picture} ${thumbClass}`}>
      {sources.map((ext) => (
        <source key={ext} srcSet={`/images/${slug}.${ext}`} type={THUMB_MIME[ext]} />
      ))}
      <img
        src={`/images/${slug}.${fallback}`}
        srcSet={imageSrcSet(slug, entry)}
        sizes={sizes}
        width={entry.width}
        height={entry.height}
        alt=""
        aria-hidden="true"
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        className={styles.image}
      />
    </picture>
  );
}

/**
 * How much room the row gets. `catalog` (/courses) runs one row per line with
 * larger art; below `sm` it stacks and clamps the description so the list
 * stays scannable on a phone. `preview` (home page) is denser and clamps the
 * description at every width.
 */
export type CourseCardLayout = "catalog" | "preview";

const LAYOUT = {
  catalog: {
    row: styles.catalogRow,
    text: styles.catalogText,
    // 65% centred when stacked on a phone; on desktop `w-full` fills the
    // 104px column and the auto margins do nothing.
    thumb: styles.catalogThumb,
    sizes: "(min-width: 640px) 104px, 65vw",
    title: styles.catalogTitle,
    desc: styles.catalogDescription,
  },
  preview: {
    row: styles.compactRow,
    text: styles.compactText,
    thumb: styles.compactThumb,
    sizes: "84px",
    title: styles.compactTitle,
    desc: styles.compactDescription,
  },
} as const satisfies Record<CourseCardLayout, Record<string, string>>;

export function CourseCard({
  course,
  layout = "preview",
  eager = false,
}: {
  course: CatalogCourse;
  layout?: CourseCardLayout;
  /** Load the thumbnail at once, for the rows on the first screen. */
  eager?: boolean;
}) {
  const lang = course.tags.language?.[0] ?? "python";
  const level = course.tags.level?.[0] ?? "intermediate";
  const l = LAYOUT[layout];
  return (
    <Link
      href={`/courses/${course.slug}`}
      // Don't viewport-prefetch every course row (see app/_components/Link.tsx).
      prefetch={false}
      className={`${styles.card} ${l.row}`}
    >
      <CourseThumb
        course={course}
        thumbClass={l.thumb}
        sizes={l.sizes}
        eager={eager}
      />
      <span className={`${styles.text} ${l.text}`}>
        <span
          className={`${styles.title} ${l.title} ${styles.heading} ${HOVER_TEXT}`}
        >
          {course.title}
        </span>
        <span
          className={`${styles.description} ${l.desc} ${styles.hoverDescription}`}
        >
          {course.description}
        </span>
        {/* The fixed-width difficulty column lines the language icons up
            across rows. */}
        <span className={styles.meta}>
          <span className={styles.level}>
            <LevelBars level={level} />
            <span className={styles.levelName}>{level}</span>
          </span>
          <span className={styles.lessons}>
            <LangIcon id={lang} size={14} />
            {formatTagLabel(lang)}
          </span>
        </span>
      </span>
    </Link>
  );
}
