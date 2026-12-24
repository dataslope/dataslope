/**
 * Every challenge by name, in one collapsed list under the catalog.
 *
 * The catalog shows a page at a time and its pager is buttons, so the page's
 * HTML linked to only the first 50 challenges and a crawler had to walk from
 * one challenge to the next to find the others. This is rendered on the
 * server, so all of them are one link away, and it doubles as an index for a
 * reader who knows the name they want.
 */
import Link from "@/app/_components/Link";
import type { ChallengeIndexEntry } from "@/lib/challenges/types";
import styles from "./AllChallenges.module.css";

const SQL_LANGS = new Set<string>(["postgres", "sqlite", "duckdb"]);

export function AllChallenges({ entries }: { entries: ChallengeIndexEntry[] }) {
  const byTitle = [...entries].sort((a, b) => a.title.localeCompare(b.title));
  const isSql = (entry: ChallengeIndexEntry) => entry.langs.some((l) => SQL_LANGS.has(l));
  const groups = [
    { label: "SQL", items: byTitle.filter(isSql) },
    { label: "Python and JavaScript", items: byTitle.filter((e) => !isSql(e)) },
  ];

  return (
    <details className={styles.all}>
      <summary className={styles.summary}>All {entries.length} challenges by name</summary>
      {groups.map((group) => (
        <section key={group.label}>
          <h2 className={styles.heading}>{group.label}</h2>
          <ul className={styles.list}>
            {group.items.map((entry) => (
              <li key={entry.slug}>
                <Link href={`/challenges/${entry.slug}`} prefetch={false}>
                  {entry.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </details>
  );
}
