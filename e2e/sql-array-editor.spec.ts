import { test, expect, type Page } from "@playwright/test";

// Inline array/LIST editor, Postgres + DuckDB: an array column renders and
// edits in the form its engine writes one, `{1,2}` in Postgres and JSON in
// DuckDB, and is stored as a real array on commit. SQLite has no native array
// type, so it's excluded.

async function runSql(page: Page, sql: string) {
  const editor = page.locator(".cm-content");
  await editor.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Delete");
  await page.keyboard.insertText(sql);
  await page
    .locator("button.run-btn-split-main, button.run-btn")
    .first()
    .click();
}

async function waitIdle(page: Page) {
  await expect(page.locator(".run-btn-spinner")).toHaveCount(0, {
    timeout: 60_000,
  });
}

const ENGINES = [
  {
    id: "PostgreSQL",
    route: "/playground/postgres",
    insert: "INSERT INTO arr VALUES (1, ARRAY[10,20,30]);",
    before: "{10,20,30}",
    after: "{40,50}",
    length: "array_length(nums, 1)",
  },
  {
    id: "DuckDB",
    route: "/playground/duckdb",
    insert: "INSERT INTO arr VALUES (1, [10,20,30]);",
    before: "[10,20,30]",
    after: "[40,50]",
    length: "len(nums)",
  },
];

for (const { id, route, insert, before, after, length } of ENGINES) {
  test(`${id}: an array column edits in place and round-trips`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto(route);
    await page
      .locator("button.run-btn-split-main, button.run-btn")
      .first()
      .waitFor({ state: "visible", timeout: 150_000 });

    await runSql(
      page,
      `CREATE TABLE arr (id INTEGER PRIMARY KEY, nums INTEGER[]);\n${insert}`,
    );
    await waitIdle(page);

    // Wait for the table to register so the bare SELECT is flagged editable.
    await page
      .locator(".sql-tree-item-name", { hasText: /^arr$/ })
      .first()
      .waitFor({ state: "visible", timeout: 40_000 });

    await runSql(page, "SELECT * FROM arr;");
    await expect(page.locator(".sql-result-table tbody tr")).toHaveCount(1, {
      timeout: 40_000,
    });
    await waitIdle(page);

    const cell = page
      .locator(".sql-result-table tbody td", { hasText: before })
      .first();
    await expect(cell).toBeVisible();
    await cell.dblclick();

    const input = page.locator(".sql-cell-input").first();
    await expect(input).toBeVisible();
    await input.fill(after);
    await input.press("Enter");

    const commit = page.locator(".sql-edit-commit-btn");
    await expect(commit).toBeVisible();
    await commit.click();

    await expect(
      page.locator(".toast-title", { hasText: "Updated 1 cell" }),
    ).toBeVisible({ timeout: 40_000 });

    // The re-fetched row shows the new array. The last cell of each row is
    // the width-absorbing filler, so skip it.
    const lastCell = page
      .locator(".sql-result-table tbody tr")
      .first()
      .locator("td:not(.sql-result-td-filler)")
      .last();
    await expect(lastCell).toHaveText(after, { timeout: 40_000 });

    // And it is an array to the engine, not text that looks like one.
    await runSql(page, `SELECT ${length} AS n FROM arr;`);
    await expect(lastCell).toHaveText("2", { timeout: 40_000 });
  });
}
