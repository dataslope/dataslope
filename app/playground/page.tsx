/**
 * The `/playground` landing page: hero, language chooser, and a recent-
 * workspaces preview, wrapped in the shared home chrome. Signed-in state and
 * the recent list are client islands so the shell stays a static prerender;
 * the dashboard page holds the full, paginated workspace view.
 */
import "@/app/reset.css";
import "@/app/home.css";
import type { Metadata } from "next";
import { HomeNav } from "../_components/home/HomeNav";
import { HomeFooter } from "../_components/home/HomeFooter";
import { JsonLd } from "../_components/JsonLd";
import { PLAYGROUNDS } from "../_components/playgrounds";
import { pageMetadata } from "@/lib/pageMetadata";
import { absUrl, breadcrumbLd } from "@/lib/structuredData";
import { LanguageCategories } from "./_components/LanguageCategories";
import { PlaygroundHero } from "./_components/PlaygroundHero";
import { RecentWorkspaces } from "./_components/RecentWorkspaces";
import styles from "./page.module.css";

const PAGE_TITLE = "Online Playgrounds for Python, SQL, C++ and More";
// Named from the registry, like the count on the page, so neither can fall
// behind when a playground is added.
const PLAYGROUND_NAMES = new Intl.ListFormat("en", {
  type: "conjunction",
}).format(PLAYGROUNDS.map((p) => p.label));
const PAGE_DESCRIPTION = `Free online coding playgrounds that run entirely in your browser: ${PLAYGROUND_NAMES}. No sign-up, no install, powered by WebAssembly.`;

export const metadata: Metadata = pageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: "/playground",
});

export default function PlaygroundPage() {
  // BreadcrumbList + an ItemList of the language playgrounds, for the
  // "online <lang> playground" queries these pages target.
  const structuredData = [
    breadcrumbLd([{ name: "Playground", url: absUrl("/playground") }]),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Dataslope playgrounds",
      itemListElement: PLAYGROUNDS.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.label,
        url: absUrl(p.href),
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

        {/* <main> clips, the wrapper caps the width. The hero's full-bleed
            `100vw` escape counts a classic scrollbar the viewport doesn't
            offer, which would scroll the page sideways — the clip must live
            here, one level above the width cap, or it would cut the band back
            to the column. Same shape as /pricing and the home page. */}
        <main className={styles.main}>
          <div className={styles.content}>
            <div className={styles.header}>
              <h1 className={styles.heading}>
                Playground
              </h1>
              <p className={styles.lead}>
                Full code editors for {PLAYGROUNDS.length} languages and
                tools, running entirely in your browser. Free, no setup, no
                sign-up.
              </p>
            </div>

            <PlaygroundHero />

            <LanguageCategories />

            <RecentWorkspaces />
          </div>
        </main>

        <HomeFooter />
      </div>
    </>
  );
}
