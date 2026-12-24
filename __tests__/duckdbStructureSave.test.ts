/** Saves from the structure drawer, run against a real DuckDB. */

import { createRequire } from "node:module";
import path from "node:path";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { DUCKDB_STRUCTURE } from "../app/_components/sql/utils/structureModel";
import { structureSpec, type StructureEdit } from "./structureSave";

interface BlockingConnection {
  query: (sql: string) => unknown;
  prepare: (sql: string) => {
    query: (...params: unknown[]) => unknown;
    close: () => void;
  };
  close: () => void;
}
interface BlockingDuckDb {
  instantiate: (onProgress: () => void) => Promise<unknown>;
  connect: () => BlockingConnection;
}

// The browser build is a worker fetched from a CDN; Node has a blocking one
// in the same package, wrapped here to look asynchronous.
vi.mock("https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.32.0/+esm", () => {
  const require = createRequire(import.meta.url);
  const entry = require.resolve("@duckdb/duckdb-wasm/dist/duckdb-node-blocking.cjs");
  const duckdb = require(entry);
  const bundle = {
    mainModule: path.join(path.dirname(entry), "duckdb-eh.wasm"),
    mainWorker: "",
  };
  class VoidLogger {
    log() {}
  }
  class AsyncDuckDB {
    private db!: BlockingDuckDb;
    async instantiate() {
      this.db = await duckdb.createDuckDB(
        { mvp: bundle, eh: bundle },
        new VoidLogger(),
        duckdb.NODE_RUNTIME,
      );
      await this.db.instantiate(() => {});
    }
    async connect() {
      const conn = this.db.connect();
      return {
        query: async (sql: string) => conn.query(sql),
        prepare: async (sql: string) => {
          const statement = conn.prepare(sql);
          return {
            query: async (...params: unknown[]) => statement.query(...params),
            close: async () => statement.close(),
          };
        },
        close: async () => conn.close(),
      };
    }
    async terminate() {}
  }
  return {
    AsyncDuckDB,
    VoidLogger,
    getJsDelivrBundles: () => ({ mvp: bundle, eh: bundle }),
    selectBundle: async () => bundle,
  };
});
vi.stubGlobal("Worker", class {});
vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test");
vi.spyOn(URL, "revokeObjectURL").mockReturnValue();

const { createDuckDbEngine } = await import("../app/_components/runtime/duckdb");

// Booting takes a second or more, so the tests share one and empty it.
let engine: Awaited<ReturnType<typeof createDuckDbEngine>>;
beforeAll(async () => {
  engine = await createDuckDbEngine("__blank__");
}, 60_000);

async function open(...statements: string[]) {
  await engine.loadBlankDatabase();
  await engine.exec("DROP SCHEMA IF EXISTS app CASCADE");
  for (const sql of statements) await engine.exec(sql);

  const rows = async (sql: string) =>
    (await engine.exec(sql)).flatMap((result) => result?.values ?? []);
  const spec = async (table: string, edit: StructureEdit, schema: string) =>
    structureSpec(
      DUCKDB_STRUCTURE,
      table,
      await engine.listColumns(table, schema),
      await engine.listForeignKeys(table, schema),
      (c) => /^nextval\s*\(/i.test(c.defaultValue ?? ""),
      edit,
    );
  return {
    engine,
    rows,
    plan: async (table: string, edit: StructureEdit, schema = "main") =>
      engine.previewRebuild(await spec(table, edit, schema), schema),
    save: async (table: string, edit: StructureEdit, schema = "main") =>
      engine.rebuildTable(await spec(table, edit, schema), schema),
  };
}

describe("saving a DuckDB structure", () => {
  it("edits the table in the schema on screen, not its namesake in main", async () => {
    const db = await open(
      `CREATE SCHEMA app`,
      `CREATE TABLE main.orders (id INTEGER, note VARCHAR)`,
      `CREATE TABLE app.orders (id INTEGER, total INTEGER)`,
      `CREATE INDEX by_total ON app.orders (total)`,
      `INSERT INTO main.orders VALUES (1, 'keep me')`,
      `INSERT INTO app.orders VALUES (2, 20)`,
    );
    await db.save(
      "orders",
      { rename: "sales", columns: { total: { name: "amount", type: "BIGINT" } } },
      "app",
    );
    expect(await db.engine.listTables("app")).toEqual(["sales"]);
    expect(await db.engine.listIndexes("app")).toEqual(["by_total"]);
    expect(await db.rows("SELECT id, amount FROM app.sales")).toEqual([[2, 20]]);
    expect(await db.engine.listTables("main")).toEqual(["orders"]);
    expect(await db.rows("SELECT * FROM main.orders")).toEqual([[1, "keep me"]]);
  });

  it("creates a table, its sequence and its references in that schema", async () => {
    const db = await open(
      `CREATE SCHEMA app`,
      `CREATE TABLE app.customers (id INTEGER PRIMARY KEY)`,
      `INSERT INTO app.customers VALUES (1)`,
    );
    await db.engine.createTable(
      "orders",
      [
        { name: "id", type: "INTEGER", primaryKey: true, autoIncrement: true },
        {
          name: "customer_id",
          type: "INTEGER",
          foreignKey: { table: "customers", column: "id" },
        },
      ],
      "app",
    );
    await db.engine.exec(`INSERT INTO app.orders (customer_id) VALUES (1), (1)`);
    expect(await db.rows("SELECT id FROM app.orders")).toEqual([[1], [2]]);
    expect(await db.engine.listSequences("app")).toEqual(["orders_id_seq"]);
    expect(await db.engine.listTables("main")).toEqual([]);
  });

  it("changes one column and keeps everything the form does not show", async () => {
    const db = await open(
      `CREATE TABLE regions (country VARCHAR, code VARCHAR, PRIMARY KEY (country, code))`,
      `INSERT INTO regions VALUES ('KR', '11')`,
      `CREATE SEQUENCE shop_ids START 5`,
      `CREATE TABLE shops (
        id INTEGER PRIMARY KEY DEFAULT nextval('shop_ids'),
        name VARCHAR COLLATE NOCASE,
        price DECIMAL(10,2) CHECK (price > 0),
        doubled DECIMAL(10,2) AS (price * 2),
        country VARCHAR,
        code VARCHAR,
        UNIQUE (name, country),
        FOREIGN KEY (country, code) REFERENCES regions (country, code)
      )`,
      `CREATE INDEX shops_price ON shops (price)`,
      `INSERT INTO shops (name, price, country, code) VALUES ('Ada', 2, 'KR', '11')`,
    );
    expect(await db.plan("shops", {})).toEqual([]);
    expect(
      (await db.engine.listColumns("shops")).find((c) => c.name === "doubled"),
    ).toMatchObject({
      defaultValue: null,
      generated: { expression: "price * 2", storageType: "VIRTUAL" },
    });

    await db.save("shops", {
      columns: { price: { name: "cost", notNull: true }, country: { name: "nation" } },
    });
    expect(await db.rows("SELECT id, name, cost::DOUBLE, doubled::DOUBLE FROM shops")).toEqual([
      [5, "Ada", 2, 4],
    ]);
    expect(await db.rows("SELECT name FROM shops WHERE name = 'ADA'")).toEqual([["Ada"]]);
    const ddl = await db.engine.getDDL("shops");
    expect(ddl).toMatch(/UNIQUE\s*\("?name"?, nation\)/);
    expect(ddl).toMatch(/FOREIGN KEY \(nation, code\) REFERENCES main\.regions\(country, code\)/);
    expect(ddl).toContain('"cost" > 0');
    expect(await db.engine.listIndexes()).toEqual(["shops_price"]);
    await db.engine.exec(`INSERT INTO shops (name, cost) VALUES ('Bo', 1)`);
    expect(await db.rows("SELECT max(id) FROM shops")).toEqual([[6]]);
  });

  it("renames a table that references itself", async () => {
    const db = await open(
      `CREATE TABLE staff (id INTEGER PRIMARY KEY, boss INTEGER REFERENCES staff (id))`,
    );
    await db.save("staff", { rename: "people", columns: { id: { name: "pid" } } });
    expect(await db.engine.listForeignKeys("people")).toMatchObject([
      { from: "boss", table: "people", to: "pid" },
    ]);
  });

  it("refuses a change that breaks a view, and only then", async () => {
    const db = await open(
      `CREATE TABLE t (a INTEGER, b INTEGER)`,
      `INSERT INTO t VALUES (1, 2)`,
      `CREATE TABLE gone (x INTEGER)`,
      `CREATE VIEW broken AS SELECT x FROM gone`,
      `DROP TABLE gone`,
      `CREATE VIEW v AS SELECT a FROM t`,
    );
    await expect(db.save("t", { columns: { a: { name: "z" } } })).rejects.toThrow(
      `The view "main"."v" would stop working. Drop or rewrite it first.`,
    );
    expect(await db.rows("SELECT a, b FROM t")).toEqual([[1, 2]]);
    await db.save("t", { columns: { b: { name: "z" } } });
    expect(await db.rows("SELECT a, z FROM t")).toEqual([[1, 2]]);
  });

  it("leaves an open transaction alone", async () => {
    const db = await open(`CREATE TABLE t (id INTEGER)`, `BEGIN`, `INSERT INTO t VALUES (1)`);
    await expect(
      db.save("t", { columns: { id: { notNull: true } } }),
    ).rejects.toThrow("A transaction is open.");
    await db.engine.exec("COMMIT");
    expect(await db.rows("SELECT * FROM t")).toEqual([[1]]);
  });
});
