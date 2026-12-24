import { test, expect, type Page } from "@playwright/test";

// Unsaved edits belong to a row, not to a place in the grid: a sort, a filter
// or a page change must not move them to another row, and saving must write to
// the row that was edited, with or without a primary key, and undoing a save
// must put it back. Also what the grid shows for repeated column names, big
// integers, quotes, a LIMIT and WITH ... INSERT.
// All three engines share the grid and each has its own update path.

const ENGINES = [
  { id: "SQLite", route: "/playground/sqlite", ready: "users" },
  { id: "PostgreSQL", route: "/playground/postgres", ready: "users" },
  { id: "DuckDB", route: "/playground/duckdb", ready: "customers" },
] as const;

async function open(page: Page, route: string, ready: string) {
  await page.goto(route);
  await page
    .locator(".sql-tree-item-name", { hasText: new RegExp(`^${ready}$`) })
    .first()
    .waitFor({ state: "visible", timeout: 150_000 });
}

async function runSql(page: Page, sql: string) {
  // Focused, not clicked: the last query's completion list can be in the way.
  await page.locator(".cm-content").first().focus();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Delete");
  await page.keyboard.insertText(sql);
  await page.locator("button.run-btn-split-main, button.run-btn").first().click();
}

let setUps = 0;
/** Run set-up statements, ended by a SELECT whose value says they are done.
 *  The grid is editable for tables the sidebar knows, so wait for `table`. */
async function setUp(page: Page, table: string, sql: string) {
  setUps += 1;
  await runSql(page, `${sql}\nSELECT 'ready ${setUps}' AS state;`);
  await expect(rows(page)).toHaveText([`ready ${setUps}`], { timeout: 20_000 });
  await expect(
    page.locator(".sql-tree-item-name", { hasText: new RegExp(`^\\s*${table}\\s*$`) }).first(),
  ).toBeAttached({ timeout: 20_000 });
}

const rows = (page: Page) => page.locator(".sql-result-table tbody tr");

/** The grid's rows as `a|b|c`, without the checkbox and row-action cells. */
async function expectRows(page: Page, expected: string[]) {
  await expect
    .poll(
      () =>
        rows(page).evaluateAll((trs, n) =>
          trs.slice(0, n).map((tr) =>
            [...tr.querySelectorAll("td")]
              .map((td) => (td.textContent ?? "").replace(/[✓×]$/, "").trim())
              .filter(Boolean)
              .join("|"),
          ), expected.length),
      { timeout: 20_000 },
    )
    .toEqual(expected);
}

async function edit(page: Page, row: string, from: string, to: string) {
  const cell = rows(page)
    .filter({ hasText: row })
    .first()
    .locator("td")
    .filter({ hasText: new RegExp(`^${from}$`) })
    .first();
  await cell.dblclick();
  const input = page.locator(".sql-cell-input").first();
  await expect(input).toBeVisible();
  await input.fill(to);
  await input.press("Enter");
}

async function save(page: Page, count: string) {
  await page.locator(".sql-edit-commit-btn").click();
  await expect(page.locator(".toast-title", { hasText: `Updated ${count}` }).first()).toBeVisible({
    timeout: 20_000,
  });
}

const sortBy = (page: Page, column: string) =>
  page.locator(".sql-result-table thead th").filter({ hasText: column }).first().click();

async function deleteRow(page: Page, row: string) {
  await rows(page).filter({ hasText: row }).first().getByRole("checkbox").click();
  await page.locator(".sql-result-selection-delete").click();
  await page.getByRole("button", { name: /^Delete rows?$/ }).last().click();
  await expect(page.locator(".toast-title", { hasText: "Deleted 1 row" }).first()).toBeVisible({
    timeout: 20_000,
  });
}

for (const { id, route, ready } of ENGINES) {
  test(`${id}: an unsaved edit stays on its row through a sort, a page and a filter`, async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await open(page, route, ready);
    const series =
      id === "SQLite"
        ? "WITH RECURSIVE s(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM s WHERE n < 130)"
        : "WITH s AS (SELECT * FROM generate_series(1, 130) AS g(n))";
    await setUp(page, "items", "CREATE TABLE items (id INTEGER PRIMARY KEY, label TEXT);");
    // Paging used to cut this INSERT to the first page of rows.
    await runSql(page, `${series} INSERT INTO items SELECT n, 'item ' || n FROM s`);
    await setUp(page, "items", "");
    await runSql(page, "SELECT * FROM items");
    await expectRows(page, ["1|item 1", "2|item 2"]);
    await expect(page.locator(".sql-result-pagers")).toContainText("130");

    await edit(page, "item 1", "item 1", "EDITED");
    await rows(page).nth(1).getByRole("checkbox").click();
    await page.getByRole("button", { name: "Next page" }).click();
    await expectRows(page, ["51|item 51", "52|item 52"]);
    await expect(page.locator(".sql-edit-commit-btn")).toContainText("1 cell");

    await page.getByRole("button", { name: "Previous page" }).click();
    await expectRows(page, ["1|EDITED", "2|item 2"]);
    await expect(rows(page).nth(1).getByRole("checkbox")).toBeChecked();
    await expect(rows(page).nth(0).getByRole("checkbox")).not.toBeChecked();

    // Two quick clicks: the second sort is asked for while the first is loading.
    await sortBy(page, "id");
    await sortBy(page, "id");
    await expectRows(page, ["130|item 130", "129|item 129"]);
    await expect(page.locator(".sql-edit-commit-btn")).toContainText("1 cell");
    await page.locator(".sql-result-filter-input").first().fill("item 77");
    await expectRows(page, ["77|item 77"]);

    // Saved from a view that does not even show the row.
    await save(page, "1 cell");
    await runSql(page, "SELECT * FROM items WHERE id < 3 OR id > 129 ORDER BY id");
    await expectRows(page, ["1|EDITED", "2|item 2", "130|item 130"]);
  });

  test(`${id}: deleting or saving a row keeps the sort and the filter`, async ({ page }) => {
    test.setTimeout(180_000);
    await open(page, route, ready);
    const series =
      id === "SQLite"
        ? "WITH RECURSIVE s(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM s WHERE n < 130)"
        : "WITH s AS (SELECT * FROM generate_series(1, 130) AS g(n))";
    await setUp(page, "items", "CREATE TABLE items (id INTEGER PRIMARY KEY, label TEXT);");
    await runSql(page, `${series} INSERT INTO items SELECT n, 'item ' || n FROM s`);
    await setUp(page, "items", "");
    await runSql(page, "SELECT * FROM items");
    await expectRows(page, ["1|item 1", "2|item 2"]);

    const idHeader = page.locator(".sql-result-table thead th").filter({ hasText: "id" }).first();
    await sortBy(page, "id");
    await expect(idHeader).toHaveAttribute("aria-sort", "ascending");
    await sortBy(page, "id");
    await expectRows(page, ["130|item 130", "129|item 129"]);
    await deleteRow(page, "item 129");
    await expectRows(page, ["130|item 130", "128|item 128"]);
    await expect(idHeader).toHaveAttribute("aria-sort", "descending");

    // The rows the filter hides used to come back under a filter still on show.
    const filter = page.locator(".sql-result-filter-input").first();
    const pager = page.locator(".sql-result-pagers");
    await filter.fill("item 7");
    await expectRows(page, ["79|item 79", "78|item 78", "77|item 77"]);
    await expect(pager).toContainText("filtered from 129");
    await deleteRow(page, "item 78");
    await expectRows(page, ["79|item 79", "77|item 77", "76|item 76"]);
    await expect(pager).toContainText("of 10 · filtered from 128");
    await expect(filter).toHaveValue("item 7");
    await edit(page, "item 77", "item 77", "item 77 b");
    await save(page, "1 cell");
    await expectRows(page, ["79|item 79", "77|item 77 b", "76|item 76"]);
    await expect(pager).toContainText("of 10 · filtered from 128");
    // So does undoing the save, in the order the rows are in by then.
    await sortBy(page, "label");
    await expectRows(page, ["7|item 7", "70|item 70"]);
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    await expect(rows(page).filter({ hasText: "item 77 b" })).toHaveCount(0, { timeout: 20_000 });
    await expectRows(page, ["7|item 7", "70|item 70"]);
    await expect(pager).toContainText("of 10 · filtered from 128");
    await expect(
      page.locator(".sql-result-table thead th").filter({ hasText: "label" }).first(),
    ).toHaveAttribute("aria-sort", "ascending");
    await filter.fill("");
    await expect(pager).toContainText("of 128");
  });

  test(`${id}: a table without a primary key saves and undoes the row that was edited`, async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await open(page, route, ready);
    await setUp(
      page,
      "loose",
      `CREATE TABLE loose (name TEXT, qty INTEGER, note TEXT);
       INSERT INTO loose VALUES ('ant', 9, NULL), ('bee', 7, 'it''s'), ('bee', 7, 'it''s'), ('dog', 3, NULL);`,
    );
    await runSql(page, "SELECT * FROM loose");
    await expectRows(page, ["ant|9|NULL"]);
    await sortBy(page, "qty");
    await expectRows(page, ["dog|3|NULL", "bee|7|it's", "bee|7|it's", "ant|9|NULL"]);
    await edit(page, "dog", "dog", "DOG");
    await edit(page, "DOG", "3", "4");
    // Two edits to two rows that are alike go to two rows.
    await edit(page, "bee", "bee", "b1");
    await edit(page, "bee", "bee", "b2");
    await save(page, "4 cells");
    const sorted = "SELECT * FROM (SELECT * FROM loose) AS x ORDER BY qty, name";
    await page.locator(".sql-edit-undo-btn").waitFor();
    await expectRows(page, ["DOG|4|NULL", "b1|7|it's", "b2|7|it's", "ant|9|NULL"]);
    await page.locator(".sql-edit-undo-btn").click();
    await expectRows(page, ["dog|3|NULL", "bee|7|it's", "bee|7|it's", "ant|9|NULL"]);
    await expect(page.locator(".sql-edit-undo-bar")).toBeHidden();
    await runSql(page, sorted);
    await expectRows(page, ["dog|3|NULL", "bee|7|it's", "bee|7|it's", "ant|9|NULL"]);
  });

  test(`${id}: editing a key and another cell of the same row saves both`, async ({ page }) => {
    test.setTimeout(180_000);
    await open(page, route, ready);
    await setUp(
      page,
      "keyed",
      "CREATE TABLE keyed (id INTEGER PRIMARY KEY, name TEXT); INSERT INTO keyed VALUES (1, 'one'), (2, 'two');",
    );
    await runSql(page, "SELECT * FROM keyed");
    await expectRows(page, ["1|one", "2|two"]);
    await edit(page, "one", "1", "9");
    await edit(page, "one", "one", "nine");
    await save(page, "2 cells");
    await expectRows(page, ["2|two", "9|nine"]);
    await page.locator(".sql-edit-undo-btn").click();
    await expectRows(page, ["1|one", "2|two"]);

    // Quotes are stored as typed, and a LIMIT is still there after the reload
    // that follows a save or an undo: it used to bring back the whole table.
    await runSql(page, "SELECT * FROM keyed ORDER BY id LIMIT 1");
    await expect(rows(page)).toHaveCount(1);
    await edit(page, "one", "one", `O'Brien & "Sons"`);
    await save(page, "1 cell");
    await runSql(page, "SELECT name, id FROM keyed ORDER BY id");
    await expectRows(page, [`O'Brien & "Sons"|1`, "two|2"]);
    await runSql(page, "SELECT * FROM keyed ORDER BY id LIMIT 1");
    await expectRows(page, [`1|O'Brien & "Sons"`]);
    await edit(page, "Brien", `O'Brien & "Sons"`, "uno");
    await save(page, "1 cell");
    await page.locator(".sql-edit-undo-btn").click();
    await expectRows(page, [`1|O'Brien & "Sons"`]);
    await expect(rows(page)).toHaveCount(1);
  });

  test(`${id}: repeated column names and big integers are shown as they are`, async ({ page }) => {
    test.setTimeout(180_000);
    await open(page, route, ready);
    await setUp(
      page,
      "big",
      `CREATE TABLE big (id INTEGER PRIMARY KEY, n BIGINT);
       INSERT INTO big VALUES (1, 9007199254740993), (2, 5);`,
    );
    await runSql(page, "SELECT 1 AS id, 2 AS id UNION ALL SELECT 3, 1");
    await expectRows(page, ["1|2", "3|1"]);
    await page.locator(".sql-result-table thead th").filter({ hasText: "id" }).nth(1).click();
    await expectRows(page, ["3|1", "1|2"]);

    await runSql(page, "SELECT * FROM big ORDER BY id");
    await expectRows(page, ["1|9007199254740993", "2|5"]);
    await edit(page, "9007199254740993", "9007199254740993", "9007199254740995");
    await save(page, "1 cell");
    await runSql(page, "SELECT id, n FROM big ORDER BY id DESC");
    await expectRows(page, ["2|5", "1|9007199254740995"]);
  });
}
