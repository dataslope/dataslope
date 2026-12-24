/**
 * XML sitemap at `/sitemap.xml`, generated at build time: home, catalog
 * indexes, every prerendered lesson, every challenge, and the playground
 * landing pages. The raw-Markdown mirrors and dev-only `/fumadocs-dev`
 * gallery are intentionally omitted, consistent with `app/robots.ts`.
 *
 * `lastModified` is set only where the build can prove it, which is the
 * lessons (scripts/build-lesson-dates.mjs): search engines stop trusting the
 * dates of a sitemap that stamps everything with the last deploy. They ignore
 * `priority` and `changeFrequency`, so neither is here.
 */
import type { MetadataRoute } from "next";
import { courseSource, interviewSource } from "@/lib/source";
import { SITE_URL } from "@/lib/site";
import { getPlaygroundPaths } from "@/lib/playgrounds";
import { getChallengeSlugs } from "@/lib/challenges";
import lessonDates from "@/lib/generated/lesson-dates";

export default function sitemap(): MetadataRoute.Sitemap {
  // Keyed by path so no entry is ever emitted twice.
  const entries = new Map<string, string | undefined>();

  entries.set("/", undefined);
  entries.set("/pricing", undefined);

  // Catalog index pages are not source pages, so they're added explicitly.
  entries.set("/courses", undefined);
  for (const page of courseSource.getPages()) {
    entries.set(page.url, lessonDates[`courses/${page.path}`]);
  }

  entries.set("/interview-prep", undefined);
  for (const page of interviewSource.getPages()) {
    entries.set(page.url, lessonDates[`interview/${page.path}`]);
  }

  // The challenge catalog and every workspace. Every slug is prerendered, so
  // each entry here is a real page.
  entries.set("/challenges", undefined);
  for (const slug of getChallengeSlugs()) {
    entries.set(`/challenges/${slug}`, undefined);
  }

  // Playground hub + per-language landing pages.
  for (const path of getPlaygroundPaths()) entries.set(path, undefined);

  return [...entries].map(([path, lastModified]) => ({
    url: new URL(path, SITE_URL).toString(),
    ...(lastModified ? { lastModified } : {}),
  }));
}
