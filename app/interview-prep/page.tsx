/**
 * The `/interview-prep` landing page: a centered header over the role-track
 * catalog, structured like `/courses`. The role/topic docs pages live under
 * `app/interview-prep/[...slug]/` with docs chrome; this catalog route is not.
 */
import "@/app/reset.css";
import "@/app/home.css";
import type { Metadata } from "next";
import { HomeNav } from "../_components/home/HomeNav";
import { HomeFooter } from "../_components/home/HomeFooter";
import { JsonLd } from "../_components/JsonLd";
import { getInterviewTracks } from "@/lib/interviewCatalog";
import { pageMetadata } from "@/lib/pageMetadata";
import { absUrl, breadcrumbLd } from "@/lib/structuredData";
import { InterviewCatalog } from "./_components/InterviewCatalog";
import styles from "./page.module.css";

const PAGE_TITLE = "Data and Software Engineering Interview Prep";
const PAGE_DESCRIPTION =
  "Free, hands-on interview prep for six data and software roles. Every SQL, coding, and concept question runs live in your browser, no setup, no sign-up.";

export const metadata: Metadata = pageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/interview-prep",
});

export default async function InterviewPrepPage() {
  const tracks = await getInterviewTracks();

  // BreadcrumbList + an ItemList of the role tracks.
  const structuredData = [
    breadcrumbLd([{ name: "Interview Prep", url: absUrl("/interview-prep") }]),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Interview Prep tracks",
      itemListElement: tracks.map((track, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: track.title,
        url: absUrl(track.url),
      })),
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <div
        style={{ fontFamily: "var(--font-sans, Inter, system-ui, sans-serif)" }}
        className={`ds-home ${styles.page}`}
      >
        <HomeNav />

        <main className={styles.main}>
          {/* Centered heading, matching the /courses + /pricing title block. */}
          <div className={styles.header}>
            <h1 className={styles.heading}>Interview Prep</h1>
            <p className={styles.lead}>
              Six role tracks where every question executes. Free, in your
              browser, no sign-up. Stop recognizing answers and start producing
              them.
            </p>
          </div>

          <InterviewCatalog tracks={tracks} />
        </main>

        <HomeFooter />
      </div>
    </>
  );
}
