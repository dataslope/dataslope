/** Saves from the structure drawer, run against a real PostgreSQL. */

import { beforeAll, describe, expect, it, vi } from "vitest";
import { POSTGRES_STRUCTURE } from "../app/_components/sql/utils/structureModel";
import { structureSpec, type StructureEdit } from "./structureSave";

// The browser runs PGlite in a worker fetched from a CDN; Node runs the
// package itself. It is asked for by URL, so it is mocked by the same one.
const { PGLITE_WORKER_CDN } = await import("../app/_components/runtime/cdn");
vi.doMock(PGLITE_WORKER_CDN, async () => {
  const { PGlite } = await import("@electric-sql/pglite");
  return {
    PGliteWorker: class {
      constructor() {
        return new PGlite();
      }
    },
  };
});
vi.stubGlobal("Worker", class {});

const { createPostgresEngine } = await import("../app/_components/runtime/postgres");

// Booting takes a second or more, so the tests share one and empty it.
let engine: Awaited<ReturnType<typeof createPostgresEngine>>;
beforeAll(async () => {
  engine = await createPostgresEngine("__blank__");
}, 60_000);

async function open(...statements: string[]) {
  await engine.exec("DROP SCHEMA IF EXISTS app CASCADE");
  await engine.exec("DROP SCHEMA public CASCADE");
  await engine.exec("CREATE SCHEMA public");
  for (const sql of statements) await engine.exec(sql);

  const rows = async (sql: string) =>
    (await engine.exec(sql)).flatMap((result) => result?.values ?? []);
  const spec = async (table: string, edit: StructureEdit, schema: string) =>
    structureSpec(
      POSTGRES_STRUCTURE,
      table,
      await engine.listColumns(table, schema),
      await engine.listForeignKeys(table, schema),
      (c) => c.identity === true || /^nextval\s*\(/i.test(c.defaultValue ?? ""),
      edit,
    );
  return {
    engine,
    rows,
    plan: async (table: string, edit: StructureEdit, schema = "public") =>
      engine.previewRebuild(await spec(table, edit, schema), schema),
    save: async (table: string, edit: StructureEdit, schema = "public") =>
      engine.rebuildTable(await spec(table, edit, schema), schema),
  };
}

describe("saving a PostgreSQL structure", () => {
  it("points a new foreign key at the schema on screen", async () => {
    const db = await open(
      `CREATE SCHEMA app`,
      `CREATE TABLE public.teams (id integer PRIMARY KEY)`,
      `CREATE TABLE app.teams (id integer PRIMARY KEY)`,
      `CREATE TABLE app.users (id integer PRIMARY KEY, team integer)`,
      `INSERT INTO app.teams VALUES (1)`,
      `INSERT INTO app.users VALUES (1, 1)`,
    );
    await db.save(
      "users",
      { columns: { team: { fkTable: "teams", fkColumn: "id" } } },
      "app",
    );
    await db.engine.createTable(
      "badges",
      [{ name: "team", type: "integer", foreignKey: { table: "teams", column: "id" } }],
      "app",
    );
    expect(
      await db.rows(
        `SELECT conrelid::regclass::text, confrelid::regclass::text FROM pg_constraint WHERE contype = 'f' ORDER BY 1`,
      ),
    ).toEqual([
      ["app.badges", "app.teams"],
      ["app.users", "app.teams"],
    ]);
  });

  it("keeps a foreign key into another schema there when its rule changes", async () => {
    const db = await open(
      `CREATE SCHEMA app`,
      `CREATE TABLE public.teams (id integer PRIMARY KEY)`,
      `CREATE TABLE app.users (team integer REFERENCES public.teams (id))`,
    );
    await db.save("users", { columns: { team: { fkOnDelete: "CASCADE" } } }, "app");
    expect(
      await db.rows(
        `SELECT confrelid::regclass::text, confdeltype FROM pg_constraint WHERE contype = 'f'`,
      ),
    ).toEqual([["teams", "c"]]);
  });

  it("leaves a key over several columns alone", async () => {
    const db = await open(
      `CREATE TABLE p (a integer, b integer, PRIMARY KEY (a, b))`,
      `CREATE TABLE t (x integer, y integer, note text, UNIQUE (x, y), FOREIGN KEY (x, y) REFERENCES p (a, b))`,
    );
    expect(await db.engine.listForeignKeys("t")).toEqual([
      { from: "x", table: "p", to: "a", onDelete: "NO ACTION", onUpdate: "NO ACTION", composite: true },
      { from: "y", table: "p", to: "b", onDelete: "NO ACTION", onUpdate: "NO ACTION", composite: true },
    ]);
    expect(await db.plan("t", {})).toEqual([]);
    expect(await db.plan("t", { columns: { note: { notNull: true } } })).toEqual([
      "BEGIN",
      `ALTER TABLE "public"."t" ALTER COLUMN "note" SET NOT NULL`,
      "COMMIT",
    ]);
  });

  it("follows a rename in a key back to the table itself", async () => {
    const db = await open(`CREATE TABLE staff (id integer PRIMARY KEY, boss integer)`);
    await db.save("staff", {
      rename: "people",
      columns: { id: { name: "pid" }, boss: { fkTable: "staff", fkColumn: "id" } },
    });
    expect(await db.engine.listForeignKeys("people")).toMatchObject([
      { from: "boss", table: "people", to: "pid" },
    ]);
  });

  it("clears NOT NULL with the primary key", async () => {
    const db = await open(`CREATE TABLE t (id integer PRIMARY KEY)`);
    await db.save("t", { columns: { id: { primaryKey: false, notNull: false } } });
    expect((await db.engine.listColumns("t"))[0]).toMatchObject({ notNull: false, pk: 0 });
  });

  it("leaves an open transaction alone", async () => {
    const db = await open(`CREATE TABLE t (id integer)`, `BEGIN`, `INSERT INTO t VALUES (1)`);
    await expect(
      db.save("t", { columns: { id: { notNull: true } } }),
    ).rejects.toThrow("A transaction is open.");
    await db.engine.exec("COMMIT");
    expect(await db.rows("SELECT * FROM t")).toEqual([[1]]);
  });
});
