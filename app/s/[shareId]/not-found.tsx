// Branded not-found for expired, revoked, or mistyped /s/ share links.
import "@/app/reset.css";
import "@/app/home.css";
import Link from "next/link";

import { HomeNav } from "@/app/_components/home/HomeNav";
import { HomeFooter } from "@/app/_components/home/HomeFooter";
import styles from "./not-found.module.css";

export default function ShareNotFound() {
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
              <p className={styles.eyebrow}>
                Shared playground
              </p>
              <h1 className={styles.heading}>
                This shared playground isn&apos;t available
              </h1>
              <p className={styles.detail}>
                The link may have expired, been revoked by the person who
                shared it, or the address may be mistyped. Guest share links
                last about 30 days; members can revoke theirs at any time.
              </p>
              <div className={styles.actions}>
                <Link
                  href="/playground"
                  className={styles.primary}
                >
                  Start your own playground
                </Link>
                <Link
                  href="/"
                  className={styles.secondary}
                >
                  Go to the home page
                </Link>
              </div>
              <p className={styles.note}>
                Have your own work to share? Any playground can be shared as a
                link, recipients open their own copy, and no one can edit
                yours.
              </p>
            </div>
          </section>
        </main>
        <HomeFooter />
      </div>
    </>
  );
}
