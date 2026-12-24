"use client";

/**
 * The `/courses` catalog: filter sidebar (search, language, level) next to
 * the course list. Filtering/sorting is client-side over the build-time
 * course array; sidebar counts are totals over the whole catalog.
 */
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Select } from "@base-ui/react/select";
import {
  ArrowDownAZ,
  BarChart3,
  ChevronDown,
  Code2,
  GraduationCap,
  Search,
  Star,
  type LucideIcon,
} from "lucide-react";
import { formatTagLabel } from "@/lib/tagLabels";
import type { CatalogCourse } from "@/lib/courseCatalog";
import { LangIcon } from "@/app/_components/languageIcons";
import { CourseCard, LevelBars } from "./CourseCard";
import { COURSE_LANGUAGES, readFilters, writeFilters } from "./catalogFilters";
import { catalogStickyOffset, scrollTopRevealingList } from "./catalogScroll";
import styles from "./CoursesCatalog.module.css";

const LEVELS = ["beginner", "intermediate", "advanced"] as const;
type Level = (typeof LEVELS)[number];
const LEVEL_RANK: Record<string, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};

type Sort = "popular" | "az" | "level";

const SORT_OPTIONS: { value: Sort; label: string; icon: LucideIcon }[] = [
  { value: "popular", label: "Featured", icon: Star },
  { value: "az", label: "A to Z", icon: ArrowDownAZ },
  { value: "level", label: "By level", icon: BarChart3 },
];

// Theme-follower shorthands (the mockup's CSS variables → brand tokens).
const HAIRLINE = styles.hairline;

// The store behind `useSyncExternalStore` below: the page's own query string.
// `history.replaceState` fires no event, so writes announce themselves with
// this one; `popstate` covers the browser's back and forward buttons.
const URL_FILTERS_CHANGED = "courses:filters";

function subscribeToUrl(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_FILTERS_CHANGED, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_FILTERS_CHANGED, onChange);
  };
}
// A string snapshot, so an unchanged URL cannot loop.
const getSearch = () => window.location.search;
// Prerendering has no URL; "" makes the static HTML the unfiltered catalog.
const getServerSearch = () => "";

/** One sidebar filter row: leading glyph, label, trailing count. */
function SideRow({
  active,
  onClick,
  glyph,
  label,
  count,
  capitalize,
}: {
  active: boolean;
  onClick: () => void;
  glyph: React.ReactNode;
  label: string;
  count: number;
  capitalize?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`${styles.sideRow} ${active ? `${styles.sideRowActive} ${styles.accent}` : styles.sideRowIdle}`}
    >
      {glyph}
      <span className={`${styles.sideLabel} ${capitalize ? styles.capitalize : ""}`}>
        {label}
      </span>
      <span className={`${styles.sideCount} ${active ? styles.accent : styles.faint}`}>
        {count}
      </span>
    </button>
  );
}

/** A native `<select>` styled as a filter dropdown for the mobile filter bar
 *  (single-select: the sidebar's multi-select rows are desktop-only). */
function MobileFilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className={styles.selectWrap}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className={`${styles.select} ${HAIRLINE}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        aria-hidden="true"
        className={`${styles.selectChevron} ${styles.faint}`}
      />
    </div>
  );
}

/** Sort dropdown, a Base UI Select styled as a borderless chip (subtle
 *  filled background, body-colored text) with a lucide icon per option. */
function SortSelect({
  value,
  onChange,
}: {
  value: Sort;
  onChange: (value: Sort) => void;
}) {
  const active = SORT_OPTIONS.find((o) => o.value === value) ?? SORT_OPTIONS[0];
  const ActiveIcon = active.icon;
  return (
    <Select.Root
      value={value}
      onValueChange={(next) => {
        if (next != null) onChange(next as Sort);
      }}
    >
      <Select.Trigger
        aria-label="Sort courses"
        className={styles.sortTrigger}
      >
        <ActiveIcon size={14} aria-hidden="true" />
        <Select.Value className={styles.sortValue}>{active.label}</Select.Value>
        <Select.Icon className={styles.faint}>
          <ChevronDown size={14} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          sideOffset={6}
          alignItemWithTrigger={false}
          className={styles.sortPositioner}
        >
          <Select.Popup className={styles.sortPopup}>
            {SORT_OPTIONS.map((o) => {
              const Icon = o.icon;
              return (
                <Select.Item
                  key={o.value}
                  value={o.value}
                  className={styles.sortItem}
                >
                  <Icon size={14} aria-hidden="true" />
                  <Select.ItemText>{o.label}</Select.ItemText>
                </Select.Item>
              );
            })}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}

function courseSearchText(c: CatalogCourse): string {
  const tags = Object.values(c.tags).flat().map(formatTagLabel);
  return `${c.title} ${c.description} ${tags.join(" ")}`.toLowerCase();
}

export function CoursesCatalog({ courses }: { courses: CatalogCourse[] }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("popular");

  // Single-select per category: clicking the active row clears it. Kept as a
  // 0-or-1-element array so the filter logic and mobile dropdowns share it.
  const selectOne = (arr: string[], v: string) =>
    arr[0] === v ? [] : [v];

  // Sidebar rows: COURSE_LANGUAGES order, restricted to languages that occur;
  // unknown languages append alphabetically.
  const languages = useMemo(() => {
    const present = new Set(
      courses.map((c) => c.tags.language?.[0]).filter(Boolean) as string[],
    );
    const ordered = COURSE_LANGUAGES.filter((l) => present.has(l));
    const extras = [...present]
      .filter((l) => !COURSE_LANGUAGES.includes(l))
      .sort();
    return [...ordered, ...extras];
  }, [courses]);

  // The language/level selection lives in the URL, not React state, so
  // /courses?lang=python is a link and there is one source of truth.
  // `useSyncExternalStore` rather than `useSearchParams`: the latter would opt
  // this statically prerendered route out (or force a Suspense fallback). The
  // server snapshot is "", so prerendered HTML is the unfiltered catalog and
  // hydration matches it.
  const search = useSyncExternalStore(subscribeToUrl, getSearch, getServerSearch);
  const { langs, levels } = useMemo(
    () => readFilters(search, languages, LEVELS),
    [search, languages],
  );

  // Writes go through the URL too. `replaceState` (not a router push): nothing
  // needs re-fetching, and an entry per click would bury the referring page.
  // It fires no event itself, hence the wake event above.
  const setFilters = (nextLangs: string[], nextLevels: string[]) => {
    const query = writeFilters(window.location.search, nextLangs, nextLevels);
    const { pathname } = window.location;
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
    window.dispatchEvent(new Event(URL_FILTERS_CHANGED));
  };
  // A filter click can come from any scroll depth and usually shortens the
  // list, so the results have to be brought back under the sticky header
  // afterwards; see catalogScroll.ts. The counter defers that to an effect,
  // which runs once React has committed the filtered list and the browser has
  // clamped the scroll position to the shorter document, so the measurement
  // below is of where things actually ended up.
  const mobileFiltersRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [revealTick, setRevealTick] = useState(0);
  const setLangs = (next: string[]) => {
    setFilters(next, levels);
    setRevealTick((n) => n + 1);
  };
  const setLevels = (next: string[]) => {
    setFilters(langs, next);
    setRevealTick((n) => n + 1);
  };

  useEffect(() => {
    // 0 is the first render, where the reader has clicked nothing: a
    // `?lang=` deep link should land on the top of the page as usual.
    if (revealTick === 0 || !listRef.current) return;
    const top = scrollTopRevealingList(
      listRef.current.getBoundingClientRect().top,
      window.scrollY,
      // Hidden from 768px up, so this measures 0 on desktop and the sidebar's
      // offset is used instead.
      catalogStickyOffset(mobileFiltersRef.current?.offsetHeight ?? 0),
    );
    if (top === null) return;
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }, [revealTick]);

  const langCount = (l: string) =>
    courses.filter((c) => c.tags.language?.[0] === l).length;
  const levelCount = (l: Level) =>
    courses.filter((c) => c.tags.level?.[0] === l).length;

  const searchText = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of courses) m.set(c.slug, courseSearchText(c));
    return m;
  }, [courses]);

  const list = useMemo(() => {
    let out = courses.slice();
    if (langs.length) {
      out = out.filter((c) => langs.includes(c.tags.language?.[0] ?? ""));
    }
    if (levels.length) {
      out = out.filter((c) => levels.includes(c.tags.level?.[0] ?? ""));
    }
    const needle = q.trim().toLowerCase();
    if (needle) {
      out = out.filter((c) => searchText.get(c.slug)?.includes(needle));
    }
    if (sort === "az") {
      out.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sort === "level") {
      out.sort(
        (a, b) =>
          (LEVEL_RANK[a.tags.level?.[0] ?? "intermediate"] ?? 1) -
            (LEVEL_RANK[b.tags.level?.[0] ?? "intermediate"] ?? 1) ||
          a.popularity - b.popularity,
      );
    } else {
      out.sort((a, b) => a.popularity - b.popularity);
    }
    return out;
  }, [courses, langs, levels, q, sort, searchText]);

  const hasFilters = Boolean(q || langs.length || levels.length);
  const reset = () => {
    setQ("");
    // Both at once: setLangs then setLevels each write the whole query string
    // from values this render closed over, so the second would undo the first.
    setFilters([], []);
  };
  const countText = list.length === 1 ? "1 course" : `${list.length} courses`;

  return (
    <>
      {/* Mobile filter bar: the sidebar is desktop-only, so filters collapse
          to sticky dropdowns here. Full-bleed background so scrolled rows
          never show through. */}
      <div
        ref={mobileFiltersRef}
        className={styles.mobileFilters}
      >
        <label className={`${styles.mobileSearch} ${HAIRLINE}`}>
          <Search size={15} className={styles.faint} aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search courses…"
            aria-label="Search courses"
            className={styles.searchInput}
          />
        </label>
        <div className={styles.mobileSelects}>
          <MobileFilterSelect
            label="Filter by language"
            value={langs[0] ?? ""}
            onChange={(v) => setLangs(v ? [v] : [])}
            options={[
              { value: "", label: "All languages" },
              ...languages.map((l) => ({
                value: l,
                label: `${formatTagLabel(l)} (${langCount(l)})`,
              })),
            ]}
          />
          <MobileFilterSelect
            label="Filter by difficulty"
            value={levels[0] ?? ""}
            onChange={(v) => setLevels(v ? [v] : [])}
            options={[
              { value: "", label: "All difficulties" },
              ...LEVELS.map((l) => ({
                value: l,
                label: `${formatTagLabel(l)} (${levelCount(l)})`,
              })),
            ]}
          />
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={reset}
            className={`${styles.mobileReset} ${styles.accent}`}
          >
            Reset filters
          </button>
        )}
      </div>

      <div className={styles.layout}>
        {/* Desktop-only sticky sidebar. `top-[68px]` clears the compacted
            header plus its fade (see HomeNav); `max-h` + `overflow-y-auto`
            keep the list reachable on short viewports; `pr-2 -mr-2` gives the
            rows' hover nudge room and parks the scrollbar in the column gap. */}
        <aside className={styles.sidebar}>
        <label className={`${styles.search} ${HAIRLINE}`}>
          <Search size={15} className={styles.faint} aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search courses…"
            aria-label="Search courses"
            className={styles.searchInput}
          />
        </label>

        <div className={styles.filterGroup}>
          <h3
            className={`${styles.filterHeading} ${styles.faint}`}
            // Inline (not `tracking-*`) to beat the unlayered global
            // `h1…h6 { letter-spacing: -0.02em }` in docs.css.
            style={{ letterSpacing: "0.01em" }}
          >
            <Code2 size={13} aria-hidden="true" />
            Language
          </h3>
          {languages.map((l) => (
            <SideRow
              key={l}
              active={langs.includes(l)}
              onClick={() => setLangs(selectOne(langs, l))}
              glyph={<LangIcon id={l} size={16} />}
              label={formatTagLabel(l)}
              count={langCount(l)}
            />
          ))}
        </div>

        <div className={styles.filterGroup}>
          <h3
            className={`${styles.filterHeading} ${styles.faint}`}
            // Inline (not `tracking-*`) to beat the unlayered global
            // `h1…h6 { letter-spacing: -0.02em }` in docs.css.
            style={{ letterSpacing: "0.01em" }}
          >
            <BarChart3 size={13} aria-hidden="true" />
            Level
          </h3>
          {LEVELS.map((l) => (
            <SideRow
              key={l}
              active={levels.includes(l)}
              onClick={() => setLevels(selectOne(levels, l))}
              glyph={<LevelBars level={l} />}
              label={l}
              count={levelCount(l)}
              capitalize
            />
          ))}
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={reset}
            className={`${styles.reset} ${styles.accent}`}
          >
            Reset filters
          </button>
        )}
      </aside>

      {/* ── Course list ── */}
      <div ref={listRef} className={styles.results}>
        <div className={`${styles.toolbar} ${HAIRLINE}`}>
          <span className={styles.resultCount}>
            <GraduationCap size={15} aria-hidden="true" />
            {countText}
          </span>
          <span className={styles.sideLabel} />
          <SortSelect value={sort} onChange={setSort} />
        </div>

        {list.map((course, i) => (
          <CourseCard
            key={course.slug}
            course={course}
            layout="catalog"
            eager={i < 3}
          />
        ))}

        {list.length === 0 &&
          (courses.length > 0 ? (
            <div className={styles.empty}>
              <p className={`${styles.emptyTitle} ${styles.heading}`}>
                No courses match
              </p>
              <p className={`${styles.emptyText} ${styles.muted}`}>
                Try a different search, or{" "}
                <button
                  type="button"
                  onClick={reset}
                  className={`${styles.emptyReset} ${styles.accent}`}
                >
                  reset the filters
                </button>
                .
              </p>
            </div>
          ) : (
            <div className={styles.empty}>
              <p className={`${styles.emptyTitle} ${styles.heading}`}>
                No courses available yet
              </p>
              <p className={`${styles.emptyText} ${styles.muted}`}>
                Check back soon, new courses are on the way.
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
