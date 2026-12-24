import Link from "../Link";
import styles from "./LegalShell.module.css";

/** Minimal, readable chrome for the static legal pages (Terms, Privacy).
 *  Inter throughout; prose elements are styled via arbitrary child variants
 *  so each page can just write semantic markup. */
export function LegalShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <div
        style={{ fontFamily: "var(--font-sans, Inter, system-ui, sans-serif)" }}
        className={styles.page}
      >
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <Link
              href="/"
              aria-label="Dataslope home"
              className={`ds-logo-hover ${styles.brand}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/dataslope-logo-blue.svg"
                alt=""
                aria-hidden="true"
                className={`ds-logo-mark ${styles.brandMark}`}
              />
              <span className={`ds-logo-word ${styles.brandName}`}>
                Dataslope
              </span>
            </Link>
          </div>
        </header>

        <main className={styles.main}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.updated}>Last updated: {updated}</p>

          {/* `h3`/`pre`/`table` are for the License page. Tables keep a
              `min-w`; wrap each in an `overflow-x-auto` div at the call site
              so wide rows scroll instead of widening the page. */}
          <div className={styles.body}>{children}</div>

          <div className={styles.footer}>
            <Link href="/" className={styles.homeLink}>
              ← Back to home
            </Link>
          </div>
        </main>
      </div>
    </>
  );
}
