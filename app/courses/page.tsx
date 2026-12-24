// The same reset and `.ds-home` rules as the home page, so the shared
// HomeNav/HomeFooter lay out correctly.
import "@/app/reset.css";
import "@/app/home.css";
import type { Metadata } from "next";
import { HomeNav } from "../_components/home/HomeNav";
import { HomeFooter } from "../_components/home/HomeFooter";
import { JsonLd } from "../_components/JsonLd";
import { getCourseCatalog } from "@/lib/courseCatalog";
import { pageMetadata } from "@/lib/pageMetadata";
import { absUrl, breadcrumbLd, courseListLd } from "@/lib/structuredData";
import { CoursesCatalog } from "./_components/CoursesCatalog";
import styles from "./page.module.css";

const PAGE_TITLE = "Free Python, SQL and Coding Courses";
const PAGE_DESCRIPTION =
  "Hands-on, browser-based tracks across data and engineering. Every lesson runs live, no setup, no sign-up.";

export const metadata: Metadata = pageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/courses",
});

export default async function CoursesPage() {
  const courses = await getCourseCatalog();
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([{ name: "Courses", url: absUrl("/courses") }]),
          courseListLd(courses.map((c) => absUrl(`/courses/${c.slug}`))),
        ]}
      />
      <div
        style={{ fontFamily: "var(--font-sans, Inter, system-ui, sans-serif)" }}
        className={`ds-home ${styles.page}`}
      >
        <HomeNav />

        <main className={styles.main}>
          {/* Centered heading, matching the /pricing page's title block. */}
          <div className={styles.header}>
            <h1 className={styles.heading}>Free Courses</h1>
            <p className={styles.lead}>
              Hands-on, browser-based tracks across data and engineering. Every
              lesson runs live, no setup, no sign-up.
            </p>
          </div>

          <CoursesCatalog courses={courses} />
        </main>

        <HomeFooter />
      </div>
    </>
  );
}
