/**
 * Reopening a DuckDB workspace, run against a real DuckDB. The database is
 * saved with `EXPORT DATABASE` and used to be read back with `IMPORT
 * DATABASE`, which stops at the first statement that fails. One view was
 * enough to lose every table: the sample was opened instead, and then saved
 * over the reader's own database.
 */

import { beforeAll, describe, expect, it, vi } from "vitest";
import { describeLeftOut, leftOutScript } from "../app/_components/duckdb/leftOut";
import { setUpDuckDbNode } from "./duckdbNode";
import { makeOpfsRoot } from "./opfsMock";

vi.mock(
  "https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.32.0/+esm",
  async () => (await import("./duckdbNode")).duckDbNode(),
);
setUpDuckDbNode();
const root = makeOpfsRoot() as FileSystemDirectoryHandle;
vi.stubGlobal("navigator", {
  storage: { getDirectory: () => Promise.resolve(root) },
});

const { createDuckDbEngine, packDuckDbArchive, unpackDuckDbArchive } =
  await import("../app/_components/runtime/duckdb");
const { flushDatabaseWrites, readDatabase, writeDatabase } = await import(
  "../app/_components/opfs/databaseStorage"
);
const { writeDataFile } = await import("../app/_components/files/opfsDataStorage");

type Engine = Awaited<ReturnType<typeof createDuckDbEngine>>;
const DB = "duckdb.db";

// Every workspace in a page shares one DuckDB, so this one is only here to
// pay for the boot.
beforeAll(async () => {
  await createDuckDbEngine("blank", "warm-up");
}, 60_000);

const rows = async (engine: Engine, sql: string) =>
  (await engine.exec(sql)).flatMap((result) => result?.values ?? []);

let count = 0;
/** Build a database, save it, and open its workspace again. */
async function reopen(
  statements: string[],
  prepare?: (workspaceId: string) => Promise<void>,
): Promise<{ engine: Engine; id: string }> {
  const id = `ws_${++count}`;
  await prepare?.(id);
  const before = await createDuckDbEngine("blank", id);
  for (const sql of statements) await before.exec(sql);
  const saved = await before.exportCatalogArchive();
  await before.destroy();
  writeDatabase(id, DB, saved);
  await flushDatabaseWrites();
  // Booting loads a sample first, which the saved database then replaces.
  return { engine: await createDuckDbEngine("ecommerce", id), id };
}

describe("reopening a DuckDB workspace", () => {
  it("restores a view that reads from a later-named one", async () => {
    const { engine } = await reopen([
      `CREATE TABLE sales (n INTEGER)`,
      `INSERT INTO sales VALUES (2), (3)`,
      `CREATE VIEW z_all AS SELECT * FROM sales`,
      `CREATE VIEW a_total AS SELECT sum(n)::INTEGER AS total FROM z_all`,
    ]);
    expect(engine.takeLeftOut()).toEqual([]);
    expect(engine.restoreFailure()).toBeNull();
    expect(await rows(engine, "SELECT total FROM a_total")).toEqual([[5]]);
  });

  it("keeps every table when a view no longer runs, and hands the view back", async () => {
    const { engine, id } = await reopen([
      `CREATE SCHEMA app`,
      `CREATE TABLE app.t (id INTEGER PRIMARY KEY, note VARCHAR DEFAULT 'a;b')`,
      `INSERT INTO app.t VALUES (1, 'it''s; fine')`,
      `CREATE TABLE sales (n INTEGER)`,
      `INSERT INTO sales VALUES (2)`,
      `CREATE VIEW broken AS SELECT n AS amount FROM sales`,
      `CREATE VIEW on_broken AS SELECT * FROM broken`,
      `CREATE VIEW works AS SELECT * FROM sales`,
      `ALTER TABLE sales RENAME COLUMN n TO amount`,
    ]);
    expect(engine.restoreFailure()).toBeNull();
    expect(await rows(engine, "SELECT * FROM app.t")).toEqual([[1, "it's; fine"]]);
    expect(await rows(engine, "SELECT * FROM works")).toEqual([[2]]);
    expect(await engine.listViews()).toEqual(["works"]);

    const leftOut = engine.takeLeftOut();
    expect(describeLeftOut(leftOut)).toBe("the views broken and on_broken");
    expect(leftOutScript(leftOut)).toMatch(
      /^-- .*"n" not found.*\nCREATE VIEW broken AS SELECT n AS amount FROM sales;\n\n-- /,
    );
    // Handed over once, and gone from the copy saved after that.
    expect(engine.takeLeftOut()).toEqual([]);
    await vi.waitFor(async () => {
      await flushDatabaseWrites();
      const files = unpackDuckDbArchive((await readDatabase(id, DB))!)!;
      const schema = files.find((f) => f.name === "schema.sql")!;
      expect(new TextDecoder().decode(schema.bytes)).not.toContain("broken");
    });
  });

  it("restores schemas, types, sequences and macros, twice over", async () => {
    const statements = [
      `CREATE TYPE mood AS ENUM ('ok', 'good')`,
      `CREATE SEQUENCE ids START 7`,
      `CREATE MACRO twice(x) AS x * 2`,
      `CREATE MACRO two() AS TABLE SELECT 2 AS n`,
      `CREATE SCHEMA app`,
      `CREATE TABLE app.t (id INTEGER DEFAULT nextval('ids'), m mood)`,
      `INSERT INTO app.t (m) VALUES ('good')`,
    ];
    // Again on the same page, where the first one's objects are still there.
    for (const run of [1, 2]) {
      const { engine } = await reopen(statements);
      expect(engine.restoreFailure(), `run ${run}`).toBeNull();
      expect(engine.takeLeftOut()).toEqual([]);
      expect(await rows(engine, "SELECT id, m FROM app.t")).toEqual([[7, "good"]]);
      expect(await rows(engine, "SELECT twice(n) FROM two()")).toEqual([[4]]);
    }
  });

  it("restores a view over an uploaded file", async () => {
    const { engine } = await reopen(
      [`CREATE VIEW people AS SELECT * FROM 'people.csv'`],
      (id) =>
        writeDataFile(id, "people.csv", new TextEncoder().encode("name\nAda\n")),
    );
    expect(engine.takeLeftOut()).toEqual([]);
    expect(await rows(engine, "SELECT name FROM people")).toEqual([["Ada"]]);
  });

  it("leaves a saved database it cannot open as it was", async () => {
    const id = "ws_unreadable";
    const saved = packDuckDbArchive([
      {
        name: "schema.sql",
        bytes: new TextEncoder().encode("CREATE TABLE t (x NO_SUCH_TYPE);"),
      },
      { name: "load.sql", bytes: new Uint8Array() },
    ]);
    writeDatabase(id, DB, saved);
    await flushDatabaseWrites();

    const engine = await createDuckDbEngine("blank", id);
    expect(engine.restoreFailure()).toContain("NO_SUCH_TYPE");
    // Work done meanwhile is not saved over it.
    await engine.exec("CREATE TABLE mine (x INTEGER)");
    await new Promise((resolve) => setTimeout(resolve, 1700));
    await flushDatabaseWrites();
    expect(await readDatabase(id, DB)).toEqual(saved);

    await engine.setSavedDatabaseAside();
    expect(await readDatabase(id, DB)).toBeNull();
    const dir = await (
      await (await root.getDirectoryHandle("workspaces")).getDirectoryHandle(id)
    ).getDirectoryHandle("db");
    const names: string[] = [];
    for await (const [name] of dir as unknown as AsyncIterable<[string, unknown]>) {
      names.push(name);
    }
    const aside = names.find((name) => name.startsWith("duckdb-unopened-"));
    expect(await readDatabase(id, aside!)).toEqual(saved);
    await engine.destroy();

    const next = await createDuckDbEngine("ecommerce", id);
    expect(next.restoreFailure()).toBeNull();
    expect(await next.listTables()).toContain("orders");
  }, 10_000);

  it("keeps an edit made just before the page is left and reopened", async () => {
    const id = "ws_hurried";
    const first = await createDuckDbEngine("blank", id);
    await first.exec("CREATE TABLE mine (x INTEGER)");
    // As the page does: the old engine is not waited for.
    void first.destroy();
    const next = await createDuckDbEngine("ecommerce", id);
    expect(await next.listTables()).toEqual(["mine"]);
    await next.destroy();
  });

  it("never saves a half-loaded database when two engines overlap", async () => {
    const { engine, id } = await reopen([
      `CREATE TABLE a (x INTEGER)`,
      `CREATE TABLE b (x INTEGER)`,
    ]);
    await engine.destroy();
    // Left while loading: the first engine is destroyed once it is ready, by
    // which time the second has been asked for.
    const leaving = createDuckDbEngine("ecommerce", id).then((e) => e.destroy());
    const staying = createDuckDbEngine("ecommerce", id);
    await leaving;
    expect(await (await staying).listTables()).toEqual(["a", "b"]);
    await (await staying).destroy();
    const again = await createDuckDbEngine("ecommerce", id);
    expect(await again.listTables()).toEqual(["a", "b"]);

    // And on a first visit, where the sample itself is what gets saved.
    const early = createDuckDbEngine("ecommerce", "ws_first").then((e) => e.destroy());
    const kept = await createDuckDbEngine("ecommerce", "ws_first");
    await early;
    await kept.destroy();
    const names = unpackDuckDbArchive((await readDatabase("ws_first", DB))!)!.map(
      ({ name }) => name,
    );
    expect(names).toContain("orders.parquet");
    expect(names).toContain("customers.parquet");
  });

  it("keeps the sample on screen when an older saved file is damaged", async () => {
    const id = "ws_damaged";
    writeDatabase(id, DB, new TextEncoder().encode("not a database at all"));
    await flushDatabaseWrites();
    const engine = await createDuckDbEngine("ecommerce", id);
    expect(engine.restoreFailure()).not.toBeNull();
    expect(await engine.listTables()).toContain("orders");
  });
});

describe("describeLeftOut", () => {
  const view = (name: string) => ({
    statement: `CREATE VIEW ${name} AS SELECT 1;`,
    reason: "",
  });
  it("names a few and counts many", () => {
    expect(describeLeftOut([view(`"my view"`)])).toBe(`the view "my view"`);
    expect(describeLeftOut([view("a"), view("b"), view("c")])).toBe(
      "the views a, b and c",
    );
    expect(describeLeftOut(["a", "b", "c", "d"].map(view))).toBe("4 views");
    expect(
      describeLeftOut([
        view("a"),
        { statement: "CREATE MACRO f (x) AS (x);", reason: "" },
      ]),
    ).toBe("2 views and macros");
  });
});
