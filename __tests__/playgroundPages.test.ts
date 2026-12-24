// The words in lib/playgroundPages.ts are claims about each playground, read
// by people deciding whether to open it. These hold the ones a program can
// check: coverage, lengths, links, versions, and the packages it names.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PLAYGROUNDS } from "../app/_components/playgrounds";
import { getChallengeIndex } from "../lib/challenges";
import { documentTitle } from "../lib/pageMetadata";
import { PLAYGROUND_PAGES } from "../lib/playgroundPages";

const ROOT = process.cwd();
const read = (rel: string) => readFileSync(path.join(ROOT, rel), "utf-8");
const ids = PLAYGROUNDS.map((p) => p.id);
const textOf = (id: string) => {
  const { title, description, intro, notes } = PLAYGROUND_PAGES[id];
  return [title, description, intro, ...notes].join(" ");
};

describe("playground pages", () => {
  it("describe every playground and nothing else", () => {
    expect(Object.keys(PLAYGROUND_PAGES).sort()).toEqual([...ids].sort());
  });

  it("each route takes its metadata and dialog from here", () => {
    const missing = ids.filter((id) => {
      const layout = read(`app/playground/${id}/layout.tsx`);
      return !(
        layout.includes(`playgroundMetadata("${id}")`) && /<PlaygroundRoute\s+id="/.test(layout)
      );
    });
    expect(missing).toEqual([]);
  });

  it("titles and descriptions fit a search result and are unique", () => {
    const pages = Object.values(PLAYGROUND_PAGES);
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
    for (const page of pages) {
      expect(documentTitle(page.title).length, page.title).toBeLessThanOrEqual(60);
      expect(page.description.length, page.title).toBeGreaterThanOrEqual(100);
      expect(page.description.length, page.title).toBeLessThanOrEqual(160);
    }
  });

  it("link only to courses and challenge filters that exist", () => {
    const languages = new Set<string>(getChallengeIndex().flatMap((c) => c.langs));
    for (const [id, page] of Object.entries(PLAYGROUND_PAGES)) {
      for (const slug of page.courses) {
        expect(existsSync(path.join(ROOT, "content/courses", slug, "index.mdx")), `${id}: ${slug}`).toBe(true);
      }
      if (page.challenges) expect(languages.has(page.challenges), `${id}: ${page.challenges}`).toBe(true);
    }
  });

  it("name the versions the runtimes report", () => {
    const version = (id: string) =>
      /runtimeInfo:\s*\{[^}]*?version:\s*"([^"]+)"/s.exec(read(`app/_components/runtime/${id}.tsx`))![1];
    expect(textOf("php")).toContain(`PHP ${version("php")}`);
    expect(textOf("c")).toContain(`C${version("c").split(" ")[0]}`);
    expect(textOf("cpp")).toContain(`C++${version("cpp").split(" ")[0]}`);
    expect(textOf("java")).toContain(`Java ${version("java").split(" ")[0]}`);
  });

  it("name only packages the playground lists", () => {
    const names: Record<string, string[]> = {
      python: ["NumPy", "pandas", "Matplotlib", "Seaborn", "Plotly", "scikit-learn", "SciPy", "statsmodels"],
      r: ["ggplot2", "dplyr", "tidyr", "data.table"],
      react: ["zustand", "motion", "dayjs"],
    };
    for (const [id, packages] of Object.entries(names)) {
      const adapter = read(`app/_components/runtime/${id}.tsx`);
      for (const name of packages) {
        expect(textOf(id), `${id} text`).toContain(name);
        expect(adapter, `${id} packages`).toContain(`name: "${name.toLowerCase()}"`);
      }
    }
  });

  it("offer standard input only where the runtime reads it", () => {
    for (const id of ids) {
      const file = `app/_components/runtime/${id}.tsx`;
      const supported = existsSync(path.join(ROOT, file)) && /supportsStdin: true/.test(read(file));
      expect(textOf(id).includes("stdin.txt"), id).toBe(supported);
    }
  });
});
