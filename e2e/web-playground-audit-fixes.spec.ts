/**
 * Regression cover for the HTML/React playground audit fixes: console
 * fidelity, error locations in the reader's own files, the in-preview
 * error overlay, an honest timeout, Stop, run boundaries, the storage
 * shim and a resizable console.
 *
 * Everything here runs against the web playground, which needs no CDN at
 * all: the browser is its runtime. The React playground's own fixes (its
 * source-mapped locations, module preflight and type checking) are covered
 * by `__tests__/reactPreviewFixes.test.ts` instead, because esbuild-wasm
 * and esm.sh are both CDN downloads an end-to-end test should not take.
 */
import { test, expect, type Page } from "@playwright/test";

test.describe.configure({ mode: "serial" });

/** Replace one split pane's contents. `insertText` rather than typing:
 *  CodeMirror's auto-closing would mangle markup entered character by
 *  character. */
async function setFile(page: Page, filename: string, code: string) {
  const pane = page.locator(`section[aria-label="${filename} editor"]`);
  await pane.locator(".cm-content").first().click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Delete");
  await page.evaluate(
    ({ label, source }) => {
      const el = document
        .querySelector(`section[aria-label="${label} editor"]`)
        ?.querySelector(".cm-content") as HTMLElement | null;
      el?.focus();
      document.execCommand("insertText", false, source);
    },
    { label: filename, source: code },
  );
}

/** Check the console once it has caught up with the page.
 *
 *  Lines reach it one message at a time, so the first is on screen before the
 *  last has arrived and a single read can land in between. Every check is made
 *  on one reading, and made again on a fresh one until they all hold.
 *
 *  textContent, not innerText: the console strip scrolls, and innerText
 *  reports only what is laid out. */
async function expectConsole(page: Page, check: (text: string) => void) {
  await expect(async () => {
    const text = await page.locator(".web-console-content").textContent();
    check(text ?? "");
  }).toPass({ timeout: 30_000 });
}

/** Auto-run is off here. It runs the page again shortly after every edit,
 *  which empties the console under a test that is reading it, and turns the
 *  Run button it is about to click into Stop. */
async function openWeb(page: Page) {
  await page.addInitScript(() => {
    // Not in the preview's frame, whose storage a test counts the keys of.
    if (window === window.top) localStorage.setItem("playground_web_autorun", "false");
  });
  await page.goto("/playground/web");
  await expect(page.locator(".run-btn").first()).toBeEnabled({
    timeout: 120_000,
  });
}

/** The same button is Stop until the run before has finished. */
async function pressRun(page: Page) {
  await page.locator(".run-btn:not(.stop)").first().click();
}

async function runScript(page: Page, script: string) {
  await setFile(page, "script.js", script);
  await pressRun(page);
}

/** Pick an entry of the Examples menu, without answering the prompt. */
async function pickExample(page: Page, title: string) {
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByText("Examples", { exact: true }).first().click();
  await page
    .locator(".example-item")
    .filter({ has: page.locator(".ex-title", { hasText: title }) })
    .click();
}

test("console methods that used to be silent produce output", async ({ page }) => {
  await openWeb(page);
  await runScript(
    page,
    `console.group("GROUP LABEL");
console.log("inside the group");
console.groupEnd();
console.count("tally");
console.count("tally");
console.time("t");
console.timeEnd("t");
console.assert(false, "assertion message");
console.table([{ a: 1, b: 2 }]);
console.dir({ deep: { nested: 1 } });
`,
  );
  await expectConsole(page, (text) => {
    // The group's label, and its contents indented under it.
    expect(text).toContain("GROUP LABEL");
    expect(text).toContain("  inside the group");
    expect(text).toContain("tally: 1");
    expect(text).toContain("tally: 2");
    expect(text).toMatch(/t: [\d.]+m?s/);
    expect(text).toContain("Assertion failed: assertion message");
    // console.table draws the box Node draws.
    expect(text).toContain("(index)");
    expect(text).toContain("┌");
    expect(text).toContain("{ deep: { nested: 1 } }");
  });
});

test("values print as values, not as empty objects", async ({ page }) => {
  await openWeb(page);
  await runScript(
    page,
    `console.log("map", new Map([["k", 1]]));
console.log("set", new Set([1, 2]));
console.log("regexp", /ab+c/gi);
console.log("error", new TypeError("boom"));
console.log("fmt %s and %d", "str", 42);
`,
  );
  await expectConsole(page, (text) => {
    expect(text).toContain("Map(1) { 'k' => 1 }");
    expect(text).toContain("Set(2) { 1, 2 }");
    expect(text).toContain("/ab+c/gi");
    expect(text).toContain("TypeError: boom");
    expect(text).toContain("fmt str and 42");
  });
});

test("an error names the file and line the reader wrote", async ({ page }) => {
  await openWeb(page);
  await runScript(page, `const ok = 1;\nboomOnLineTwo();\n`);
  await expectConsole(page, (text) => {
    expect(text).toContain("script.js:2");
    expect(text).toContain("boomOnLineTwo is not defined");
  });
});

test("the reported line does not move when another file grows", async ({ page }) => {
  await openWeb(page);
  await setFile(page, "index.html", "<h1>short</h1>\n");
  await runScript(page, `boomOnLineOne();\n`);
  await expectConsole(page, (text) => {
    expect(text).toContain("script.js:1");
  });

  // The new page says it ran: the first run's error reads the same, and is
  // still on screen when the second starts.
  await setFile(
    page,
    "index.html",
    '<h1>taller</h1>\n<p>one</p>\n<p>two</p>\n<p>three</p>\n<script>console.log("taller page")</script>\n',
  );
  await pressRun(page);
  await expectConsole(page, (text) => {
    expect(text).toContain("taller page");
    expect(text).toContain("script.js:1");
  });
});

test("a stack trace reads in the reader's files", async ({ page }) => {
  await openWeb(page);
  await runScript(
    page,
    `function inner() { throw new TypeError("from inner"); }
try { inner(); } catch (e) { console.log("caught", e); }
`,
  );
  await expectConsole(page, (text) => {
    expect(text).toContain("at inner (script.js:1");
    expect(text).not.toContain("about:srcdoc");
  });
});

test("an inline script in the entry maps to the entry", async ({ page }) => {
  await openWeb(page);
  await setFile(page, "script.js", "");
  await setFile(page, "index.html", "<h1>x</h1>\n<script>\nboomInline();\n</script>\n");
  await pressRun(page);
  await expectConsole(page, (text) => {
    expect(text).toContain("index.html:3");
  });
});

test("an uncaught error paints an overlay instead of a blank page", async ({ page }) => {
  await openWeb(page);
  await setFile(page, "script.js", "");
  await setFile(page, "index.html", "<h1>x</h1>\n<script>\nboomInline();\n</script>\n");
  await pressRun(page);
  const overlay = page
    .frameLocator(".web-preview-slot iframe")
    .locator("[data-ds-preview-error]");
  await expect(overlay).toBeVisible({ timeout: 30_000 });
  await expect(overlay).toContainText("boomInline is not defined");
});

test("an unhandled rejection says it is one", async ({ page }) => {
  await openWeb(page);
  await runScript(page, `Promise.reject(new Error("no catch here"));\n`);
  await expectConsole(page, (text) => {
    expect(text).toContain("Uncaught (in promise) Error: no catch here");
  });
});

test("localStorage works instead of throwing SecurityError", async ({ page }) => {
  await openWeb(page);
  await runScript(
    page,
    `try {
  localStorage.setItem("todo", "buy milk");
  sessionStorage.setItem("s", "1");
  console.log("storage ok:", localStorage.getItem("todo"), localStorage.length, sessionStorage.getItem("s"));
} catch (e) {
  console.log("storage FAILED: " + e.name);
}
`,
  );
  await expectConsole(page, (text) => {
    expect(text).toContain("storage ok: buy milk 1 1");
  });
});

test("a wedged page can be stopped, and says what it cost", async ({ page }) => {
  await openWeb(page);
  await runScript(page, `console.log("before");\nwhile (true) ;\n`);
  const stop = page.locator(".run-btn.stop");
  await expect(stop).toBeVisible({ timeout: 30_000 });
  await stop.click();
  await expectConsole(page, (text) => {
    expect(text).toContain("Run stopped.");
  });
  // The frozen document is gone, not left claiming to be live.
  await expect(page.locator(".web-preview-slot iframe")).toHaveCount(0);
});

test("the console names the run its output belongs to", async ({ page }) => {
  await openWeb(page);
  await runScript(page, `console.log("first run");\n`);
  await expectConsole(page, (text) => {
    expect(text).toContain("first run");
  });
  await expect(page.locator(".web-console-bar")).toContainText(/Run \d+/);
  // A finished run shows its duration; the label is the boundary that says
  // which run the text below belongs to.
  await expect(page.locator(".web-console-ms")).toContainText(/s$/);
});

test("the console can be resized", async ({ page }) => {
  await openWeb(page);
  // Enough output to fill past the default cap, so the strip is actually
  // being clipped and a taller cap has something to reveal.
  await runScript(
    page,
    "for (let i = 1; i <= 40; i++) console.log('line ' + i);\n",
  );
  await expectConsole(page, (text) => {
    expect(text).toContain("line 40");
  });
  const console_ = page.locator(".web-console");
  const handle = page.locator(".web-console-resizer");

  /** Drag the handle by `dy` (negative grows the console) and report the
   *  strip's height afterwards. */
  const drag = async (dy: number): Promise<number> => {
    const box = await handle.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + dy, { steps: 8 });
    await page.mouse.up();
    return (await console_.boundingBox())?.height ?? 0;
  };

  // Shrinking always has room; growing is capped so the preview keeps its
  // own, which is why this measures from the shrunk state rather than from
  // whatever height the strip happened to open at.
  const before = (await console_.boundingBox())?.height ?? 0;
  const shrunk = await drag(80);
  expect(shrunk).toBeLessThan(before);
  const grown = await drag(-60);
  expect(grown).toBeGreaterThan(shrunk);
});

test("an example without a script does not run the script before it", async ({ page }) => {
  await openWeb(page);
  // The starter's script.js looks for a button that this page has not got.
  await pickExample(page, "Flexbox Layout");
  await page.locator(".confirm-btn-danger").click();
  await expect(page.locator('section[aria-label="index.html editor"] .cm-content')).toContainText(
    "display: flex",
  );
  const script = page.locator('section[aria-label="script.js editor"] .cm-content');
  await expect(script).toHaveText("");

  await pressRun(page);
  const preview = page.frameLocator(".web-preview-slot iframe");
  await expect(preview.locator("body")).not.toBeEmpty({ timeout: 30_000 });
  // Stop is up while the page loads, so its errors are in once it is gone.
  await expect(page.locator(".run-btn.stop")).toHaveCount(0);
  await expect(preview.locator("[data-ds-preview-error]")).toHaveCount(0);

  // An empty file is a choice, not a file that was never written.
  await page.reload();
  await expect(page.locator(".run-btn").first()).toBeEnabled({ timeout: 120_000 });
  await expect(page.locator('section[aria-label="index.html editor"] .cm-content')).toContainText(
    "display: flex",
  );
  await expect(script).toHaveText("");
});

test("an example asks before it empties a file the reader wrote", async ({ page }) => {
  await openWeb(page);
  await setFile(page, "script.js", 'console.log("mine");');
  await pickExample(page, "Flexbox Layout");
  const prompt = page.locator(".confirm-popup");
  await expect(prompt).toContainText("index.html, script.js");
  await prompt.getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator('section[aria-label="script.js editor"] .cm-content')).toHaveText(
    'console.log("mine");',
  );
});
