// Imported here, not in app/layout.tsx: the lessons and the full-screen
// playgrounds do without it (see app/reset.css).
import "@/app/reset.css";
// Hardening against /learn's global styles leaking in after a client-side
// back-navigation (see app/home.css).
import "@/app/home.css";
import type { Metadata } from "next";
import { HomeClient } from "./_components/home/HomeClient";
import { getCourseCatalog, type CatalogCourse } from "@/lib/courseCatalog";
import generatedStats from "@/lib/generated/home-stats";
import type { HomeStats } from "./_components/home/StatsBento";
import { JsonLd } from "./_components/JsonLd";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import { organizationLd, websiteLd } from "@/lib/structuredData";
import { getChallengeSlugs } from "@/lib/challenges";

const HOME_TITLE = `${SITE_NAME}: Learn Python, SQL, C++ in your browser`;
const HOME_DESCRIPTION =
  "Interactive, no sign-up, free. Browser-based playgrounds and courses for Python, SQL, C++, and more, all running on WebAssembly.";

export const metadata: Metadata = {
  // `absolute` opts out of the root layout's "%s · Dataslope" template.
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

// Figures for the home page's bento grid. Corpus counts come from
// `scripts/build-home-stats.mjs` at build time — keep this path free of
// `node:fs`, which does not exist on Cloudflare Workers. The challenge count
// is the catalog module itself, the same list /challenges renders.
// Flooring is a display choice; the grid appends "+" so the figure stays
// honest.
function getHomeStats(courses: CatalogCourse[]): HomeStats {
  const floorTo = (n: number, step: number) => Math.floor(n / step) * step;

  return {
    runnableCodeBlocks: floorTo(generatedStats.runnableCodeBlocks, 100),
    lessonExercises: floorTo(generatedStats.lessonExercises, 50),
    challenges: floorTo(getChallengeSlugs().length, 50),
    interviewRoles: generatedStats.interviewRoles,
    courses: courses.length,
  };
}

export default async function Home() {
  // Popularity-sorted catalog (shared with /courses).
  const courses = await getCourseCatalog();
  const stats = getHomeStats(courses);
  return (
    <>
      <JsonLd data={[organizationLd(), websiteLd()]} />
      <HomeClient courses={courses} stats={stats} />
    </>
  );
}
