/**
 * The playground landing page's language chooser: three categories, each a
 * label + blurb beside a grid of language tiles. Server component, static
 * data. Tiles tint their glyph on hover with the language's brand color
 * (`LANGUAGE_ICON_COLORS`) via the `--tile-c` custom property.
 */
import type { CSSProperties } from "react";
import Link from "@/app/_components/Link";
import {
  LANGUAGE_ICONS,
  LANGUAGE_ICON_COLORS,
  LANGUAGE_ICON_SIZE_FACTOR,
} from "@/app/_components/languageIcons";
import styles from "./LanguageCategories.module.css";

interface LanguageItem {
  /** Playground id / route segment, e.g. "python". */
  id: string;
  label: string;
  /** Version / dialect caption shown under the name, e.g. "3.12". */
  version: string;
}

interface Category {
  name: string;
  description: string;
  items: LanguageItem[];
}

// Category → language mapping, mirroring the handoff mock. Ids match the
// `/playground/<id>` routes and the shared `LANGUAGE_ICONS` registry.
const CATEGORIES: Category[] = [
  {
    name: "Code Editors",
    description:
      "General-purpose languages for writing, running, and debugging real programs without leaving the tab.",
    items: [
      { id: "python", label: "Python", version: "3.14" },
      { id: "r", label: "R", version: "4.6" },
      { id: "javascript", label: "JavaScript", version: "ES2023+" },
      { id: "typescript", label: "TypeScript", version: "6.0" },
      { id: "php", label: "PHP", version: "8.4" },
      { id: "c", label: "C", version: "C17" },
      { id: "cpp", label: "C++", version: "C++20" },
      { id: "java", label: "Java", version: "8" },
      { id: "csharp", label: "C#", version: "15 · .NET 11" },
    ],
  },
  {
    name: "Web Sandboxes",
    description:
      "A live HTML, CSS, and JavaScript preview, plus React with instant in-browser JSX transpilation.",
    items: [
      { id: "web", label: "HTML", version: "HTML5 · CSS3" },
      { id: "react", label: "React", version: "19.3" },
    ],
  },
  {
    name: "Command Line",
    description:
      "A real shell and a real repository in the tab: split terminals that share one filesystem, and Git commands that move the working tree, index, and commit graph as you watch.",
    items: [
      { id: "bash", label: "Bash", version: "5.1" },
      { id: "git", label: "Git", version: "2.43" },
    ],
  },
  {
    name: "SQL Workbench",
    description:
      "Load data, run queries, and inspect results against embedded or remote engines, all in the browser.",
    items: [
      // Same order as `PLAYGROUNDS`: PostgreSQL · SQLite · DuckDB.
      { id: "postgres", label: "PostgreSQL", version: "19" },
      { id: "sqlite", label: "SQLite", version: "3.55" },
      { id: "duckdb", label: "DuckDB", version: "1.32" },
    ],
  },
];

function LanguageTile({ item }: { item: LanguageItem }) {
  const Icon = LANGUAGE_ICONS[item.id];
  const factor = LANGUAGE_ICON_SIZE_FACTOR[item.id] ?? 1;
  const color = LANGUAGE_ICON_COLORS[item.id] ?? "currentColor";
  return (
    // Don't viewport-prefetch every language route (see app/_components/Link.tsx).
    <Link
      href={`/playground/${item.id}`}
      prefetch={false}
      style={{ "--tile-c": color } as CSSProperties}
      className={styles.tile}
    >
      <span className={styles.tileIcon} aria-hidden="true">
        {Icon ? <Icon size={Math.round(32 * factor)} /> : null}
      </span>
      <span className={styles.tileText}>
        <span className={styles.tileName}>{item.label}</span>
        <span className={styles.tileVersion}>{item.version}</span>
      </span>
    </Link>
  );
}

export function LanguageCategories() {
  return (
    <div className={styles.categories}>
      {CATEGORIES.map((cat) => (
        <div key={cat.name} className={styles.category}>
          {/* The top padding mirrors the tile's own, so the heading aligns with
              the first glyph rather than the tile's empty padding; only from
              768px, where the two sit side by side. */}
          <div className={styles.categoryIntro}>
            <h2 className={styles.categoryHeading}>{cat.name}</h2>
            <p className={styles.categoryText}>{cat.description}</p>
          </div>
          <div className={styles.tiles}>
            {cat.items.map((item) => (
              <LanguageTile key={item.id} item={item} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
