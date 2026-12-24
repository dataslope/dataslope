import { test, expect, type Page } from "@playwright/test";

// The structure drawer, end to end on each engine: edit a table, see what the
// save will run, save it, and find the change in the reopened drawer. What a
// save keeps is covered in `__tests__/*StructureSave.test.ts`.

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
  await expect(page.locator(".run-btn-spinner")).toHaveCount(0, {
    timeout: 60_000,
  });
}

async function openStructure(page: Page, table: string) {
  const row = page
    .locator(".sql-tree-item")
    .filter({
      has: page.locator(".sql-tree-item-name", {
        hasText: new RegExp(`^${table}$`),
      }),
    })
    .first();
  await row.waitFor({ state: "visible", timeout: 40_000 });
  await row.click({ button: "right" });
  await page.locator(".example-item", { hasText: "View/Edit Structure" }).click();
  const drawer = page.locator(".sql-drawer");
  await expect(drawer).toBeVisible();
  return drawer;
}

const ENGINES = [
  { id: "SQLite", route: "/playground/sqlite" },
  { id: "PostgreSQL", route: "/playground/postgres" },
  { id: "DuckDB", route: "/playground/duckdb" },
];

for (const { id, route } of ENGINES) {
  test(`${id}: edit a table in the structure drawer`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto(route);
    await page
      .locator("button.run-btn-split-main, button.run-btn")
      .first()
      .waitFor({ state: "visible", timeout: 150_000 });
    await runSql(
      page,
      "CREATE TABLE gadgets (id INTEGER PRIMARY KEY, label TEXT);",
    );

    const drawer = await openStructure(page, "gadgets");
    // Nothing to save until something changes.
    await expect(drawer.getByRole("button", { name: "Save" })).toBeDisabled();
    await expect(drawer.getByRole("button", { name: "Show SQL" })).toHaveCount(0);

    const names = drawer.getByRole("textbox", { name: /name$/i });
    await drawer.locator(".sql-structure-row input").first().waitFor();
    await drawer.locator(".sql-structure-row").nth(1).locator("input").first().fill("title");
    await drawer.getByRole("button", { name: "Add column" }).click();
    // The new column's name has the keyboard.
    await page.keyboard.type("price");
    await expect(names.first()).toHaveValue("gadgets");

    await drawer.getByRole("button", { name: "Show SQL" }).click();
    await expect(drawer.locator(".sql-drawer-code")).toContainText("title");
    await expect(drawer.locator(".sql-drawer-code")).toBeInViewport();

    // Escape asks before throwing the edits away.
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Keep editing" }).click();

    await drawer.getByRole("button", { name: "Save 2 changes" }).click();
    await expect(drawer).toHaveCount(0);

    const reopened = await openStructure(page, "gadgets");
    await expect(reopened.locator(".sql-structure-row")).toHaveCount(3);
    for (const [i, name] of ["id", "title", "price"].entries()) {
      await expect(
        reopened.locator(".sql-structure-row").nth(i).locator("input").first(),
      ).toHaveValue(name);
    }
    // Unchanged, so it closes without asking.
    await page.keyboard.press("Escape");
    await expect(reopened).toHaveCount(0);
  });
}
