/**
 * What every playground route adds around its client-only page: the metadata,
 * a breadcrumb for search results, and the "About this playground" dialog.
 *
 * The dialog is a native `<dialog>` rendered here, on the server, so what the
 * playground is and where to go next are part of the page's HTML. It stays
 * closed until the playground's own menu opens it (`openPlaygroundAbout`).
 */
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { JsonLd } from "@/app/_components/JsonLd";
import Link from "@/app/_components/Link";
import { PLAYGROUND_ABOUT_ID, PLAYGROUNDS } from "@/app/_components/playgrounds";
import catalog from "@/lib/generated/course-catalog";
import { pageMetadata } from "@/lib/pageMetadata";
import { PLAYGROUND_PAGES } from "@/lib/playgroundPages";
import { absUrl, breadcrumbLd } from "@/lib/structuredData";
import styles from "./PlaygroundRoute.module.css";

export function playgroundMetadata(id: string): Metadata {
  const { title, description } = PLAYGROUND_PAGES[id];
  return pageMetadata({ title, description, path: `/playground/${id}` });
}

interface PlaygroundRouteProps {
  id: string;
  /** Shown in the dialog between the notes and the links. */
  details?: ReactNode;
  children: ReactNode;
}

export function PlaygroundRoute({ id, details, children }: PlaygroundRouteProps) {
  const page = PLAYGROUND_PAGES[id];
  const label = PLAYGROUNDS.find((p) => p.id === id)?.label ?? id;
  const courses = page.courses.map((slug) => ({
    slug,
    title: catalog.find((c) => c.slug === slug)?.title ?? slug,
  }));

  return (
    <>
      {children}
      <JsonLd
        data={breadcrumbLd([
          { name: "Playground", url: absUrl("/playground") },
          { name: label, url: absUrl(`/playground/${id}`) },
        ])}
      />
      <dialog
        id={PLAYGROUND_ABOUT_ID}
        className={styles.dialog}
        aria-labelledby="playground-about-title"
        closedby="any"
      >
        <h2 id="playground-about-title" className={styles.title}>
          About the {label} playground
        </h2>
        <p className={styles.intro}>{page.intro}</p>
        <ul className={styles.notes}>
          {page.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
        {details}
        <h3 className={styles.heading}>Keep learning</h3>
        <ul className={styles.links}>
          {courses.map((course) => (
            <li key={course.slug}>
              <Link href={`/courses/${course.slug}`} prefetch={false}>
                {course.title}
              </Link>
            </li>
          ))}
          {page.challenges && (
            <li>
              <Link href={`/challenges?lang=${page.challenges}`} prefetch={false}>
                {label} challenges
              </Link>
            </li>
          )}
          <li>
            <Link href="/playground" prefetch={false}>
              All playgrounds
            </Link>
          </li>
        </ul>
        <form method="dialog" className={styles.actions}>
          <button className={styles.close}>Close</button>
        </form>
      </dialog>
    </>
  );
}
