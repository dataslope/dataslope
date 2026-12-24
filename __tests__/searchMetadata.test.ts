// What search engines are told: page titles and descriptions, which pages
// they may read, and the sitemap's dates. Every failure here is silent on the
// site itself, since nothing a reader sees changes.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import robots from "../app/robots";
import { getChallenge, getChallengeSlugs } from "../lib/challenges";
import { challengeMetadata } from "../lib/challenges/metadata";
import lessonDates from "../lib/generated/lesson-dates";
import { documentTitle, pageMetadata, plainDescription } from "../lib/pageMetadata";

const ROOT = process.cwd();
const absoluteTitle = (metadata: { title?: unknown }) =>
  (metadata.title as { absolute: string }).absolute;

describe("documentTitle", () => {
  it("adds the brand only while the whole title fits a search result", () => {
    expect(documentTitle("Loops · Python Basics")).toBe("Loops · Python Basics · Dataslope");
    const long = "Choosing the Right Chart · Introduction to Data Visualization";
    expect(documentTitle(long)).toBe(long);
  });
});

describe("plainDescription", () => {
  it("drops the Markdown a search result would print as typed", () => {
    expect(plainDescription("Use `merge()` and *left* joins, see [docs](/x)")).toBe(
      "Use merge() and left joins, see docs",
    );
  });

  it("leaves arithmetic and snake_case alone", () => {
    expect(plainDescription("Why 2 * 3 * 4 and my_var_name work")).toBe(
      "Why 2 * 3 * 4 and my_var_name work",
    );
  });

  it("adds context to a short description and not to a full one", () => {
    expect(plainDescription("Short", "A free lesson.")).toBe("Short. A free lesson.");
    const full = "x".repeat(95);
    expect(plainDescription(full, "A free lesson.")).toBe(full);
  });
});

describe("pageMetadata", () => {
  it("gives the share card the page's own title and URL", () => {
    const metadata = pageMetadata({ title: "T", description: "D", path: "/p" });
    expect(metadata.alternates?.canonical).toBe("/p");
    expect(metadata.openGraph).toMatchObject({ url: "/p", title: "T", description: "D" });
    expect(metadata.twitter).toMatchObject({ title: "T", description: "D" });
  });
});

describe("challenge pages", () => {
  const pages = getChallengeSlugs().map((slug) => {
    const metadata = challengeMetadata(getChallenge(slug)!);
    return { slug, title: absoluteTitle(metadata), description: metadata.description ?? "" };
  });

  it("have a unique title that names the language", () => {
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(pages.filter((p) => !/(SQL|Python|JavaScript) Challenge/.test(p.title))).toEqual([]);
  });

  it("have a description long enough to say something", () => {
    expect(pages.filter((p) => p.description.length < 70 || p.description.length > 200)).toEqual([]);
  });
});

describe("robots.txt", () => {
  const { rules } = robots();
  const blocked = (Array.isArray(rules) ? rules : [rules]).flatMap((r) => r.disallow ?? []);
  const isBlocked = (route: string) =>
    blocked.some((rule) => rule.endsWith("/") && `${route}/`.startsWith(rule)) ||
    blocked.includes(route);

  /** Page routes whose metadata opts out of search. */
  const noindex: string[] = [];
  for (const file of readdirSync(path.join(ROOT, "app"), { recursive: true }).map(String)) {
    if (!/(^|\/)(page|layout)\.tsx$/.test(file)) continue;
    if (/index: false/.test(readFileSync(path.join(ROOT, "app", file), "utf-8"))) {
      noindex.push(`/${path.dirname(file)}`);
    }
  }

  it("does not hide a page's own noindex from the crawler that has to read it", () => {
    expect(noindex.length).toBeGreaterThan(5);
    // Shared playgrounds are people's own work; app/robots.ts says why they
    // are blocked as well.
    expect(noindex.filter((route) => isBlocked(route) && !route.startsWith("/s/"))).toEqual([]);
  });
});

describe("lesson dates for the sitemap", () => {
  it("date every lesson, and only lessons that exist", () => {
    const lessons = ["courses", "interview"].flatMap((section) =>
      readdirSync(path.join(ROOT, "content", section), { recursive: true })
        .map((file) => `${section}/${String(file).replaceAll("\\", "/")}`)
        .filter((file) => file.endsWith(".mdx")),
    );
    expect(Object.keys(lessonDates).filter((f) => !existsSync(path.join(ROOT, "content", f)))).toEqual([]);
    expect(lessons.filter((f) => !/^\d{4}-\d{2}-\d{2}$/.test(lessonDates[f] ?? ""))).toEqual([]);
  });
});
