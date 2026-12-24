/** Saves from the structure drawer, run against a real SQLite. */

import { describe, expect, it, vi } from "vitest";
import { SQLITE_STRUCTURE } from "../app/_components/sql/utils/structureModel";
import { structureSpec, type StructureEdit } from "./structureSave";

vi.mock("../app/_components/runtime/sqlite-wasm", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("../app/_components/runtime/sqlite-wasm")>();
  return {
    ...original,
    // The browser build is fetched from a CDN; Node has its own.
    loadSqlite3: async () => {
      const mod = await import("@sqlite.org/sqlite-wasm");
      const init = mod.default as unknown as (opts: {
        print: () => void;
        printErr: () => void;
      }) => ReturnType<typeof original.loadSqlite3>;
      return init({ print: () => {}, printErr: () => {} });
    },
  };
});

const { createSqliteEngineInProcess } = await import(
  "../app/_components/runtime/sqlite-core"
);

async function open(...statements: string[]) {
  const engine = await createSqliteEngineInProcess("__blank__");
  for (const sql of statements) await engine.exec(sql);

  const rows = async (sql: string) =>
    (await engine.exec(sql)).flatMap((result) => result.values);
  const spec = async (table: string, edit: StructureEdit) => {
    const ddl = await engine.getDDL(table);
    return structureSpec(
      SQLITE_STRUCTURE,
      table,
      await engine.listColumns(table),
      await engine.listForeignKeys(table),
      (c) => /\bautoincrement\b/i.test(ddl) && c.pk === 1 && /^integer$/i.test(c.type),
      edit,
    );
  };
  return {
    engine,
    rows,
    plan: async (table: string, edit: StructureEdit) =>
      engine.previewRebuild(await spec(table, edit)),
    save: async (table: string, edit: StructureEdit) =>
      engine.rebuildTable(await spec(table, edit)),
    ddl: async (name: string) =>
      String(
        (await rows(`SELECT sql FROM sqlite_master WHERE name = '${name}'`))[0]?.[0],
      ),
  };
}

describe("saving a SQLite structure", () => {
  it("runs nothing when nothing changed", async () => {
    const db = await open(
      `CREATE TABLE parent (id INTEGER PRIMARY KEY)`,
      `CREATE TABLE t (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        price DECIMAL(10,2) NOT NULL DEFAULT 1.5,
        made_at TEXT DEFAULT (datetime('now')),
        parent_id INTEGER REFERENCES parent,
        code TEXT UNIQUE COLLATE NOCASE,
        doubled REAL AS (price * 2)
      )`,
    );
    expect(await db.plan("t", {})).toEqual([]);
  });

  it("adds a plain column without rebuilding", async () => {
    const db = await open(`CREATE TABLE t (id INTEGER PRIMARY KEY)`);
    expect(await db.plan("t", { add: [{ name: "note", type: "TEXT" }] })).toEqual([
      `ALTER TABLE "t" ADD COLUMN "note" TEXT`,
    ]);
  });

  it("changes one column and keeps everything the form does not show", async () => {
    const db = await open(
      `CREATE TABLE regions (country TEXT, code TEXT, PRIMARY KEY (country, code))`,
      `CREATE TABLE shops (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT COLLATE NOCASE NOT NULL,
        price DECIMAL(10,2) CHECK (price > 0),
        country TEXT,
        code TEXT,
        opened TEXT DEFAULT (datetime('now')),
        label TEXT GENERATED ALWAYS AS (upper(name)) STORED,
        UNIQUE (name, country),
        CONSTRAINT short_name CHECK (length(name) < 40),
        FOREIGN KEY (country, code) REFERENCES regions (country, code) ON DELETE SET NULL
      )`,
      `CREATE INDEX shops_price ON shops (price)`,
      `CREATE VIEW cheap AS SELECT name FROM shops WHERE price < 5`,
      `CREATE TABLE log (note TEXT)`,
      `CREATE TRIGGER shops_added AFTER INSERT ON shops BEGIN INSERT INTO log VALUES (new.name); END`,
      `INSERT INTO shops (name, price) VALUES ('Ada', 2), ('Bo', 3), ('Cy', 4)`,
      `DELETE FROM shops WHERE name = 'Cy'`,
    );
    await db.save("shops", { columns: { price: { type: "REAL", notNull: true } } });

    const ddl = await db.ddl("shops");
    expect(ddl).toContain(`"price" REAL CHECK (price > 0) NOT NULL`);
    for (const kept of [
      "COLLATE NOCASE NOT NULL",
      "DEFAULT (datetime('now'))",
      "GENERATED ALWAYS AS (upper(name)) STORED",
      "UNIQUE (name, country)",
      "CONSTRAINT short_name CHECK (length(name) < 40)",
      "FOREIGN KEY (country, code) REFERENCES regions (country, code) ON DELETE SET NULL",
      "PRIMARY KEY AUTOINCREMENT",
    ]) {
      expect(ddl).toContain(kept);
    }
    expect(await db.rows("SELECT id, name, price, label FROM shops")).toEqual([
      [1, "Ada", 2, "ADA"],
      [2, "Bo", 3, "BO"],
    ]);
    expect(await db.rows("SELECT * FROM cheap")).toEqual([["Ada"], ["Bo"]]);
    expect(await db.engine.listIndexes()).toEqual(["shops_price"]);
    // The number of the deleted row is not handed out again, and the trigger
    // still fires.
    await db.engine.exec("INSERT INTO shops (name, price) VALUES ('Di', 1)");
    expect(await db.rows("SELECT max(id) FROM shops")).toEqual([[4]]);
    expect(await db.rows("SELECT count(*) FROM log")).toEqual([[4]]);
    expect(await db.rows("PRAGMA foreign_keys")).toEqual([[1]]);
  });

  it("keeps STRICT and WITHOUT ROWID", async () => {
    const db = await open(
      `CREATE TABLE t (id TEXT PRIMARY KEY, n INTEGER) STRICT, WITHOUT ROWID`,
      `INSERT INTO t VALUES ('a', 1)`,
    );
    await db.save("t", { columns: { n: { notNull: true } } });
    expect(await db.ddl("t")).toMatch(/\) STRICT, WITHOUT ROWID$/);
    expect(await db.rows("SELECT * FROM t")).toEqual([["a", 1]]);
  });

  it("renames through views, triggers and other tables' foreign keys", async () => {
    const db = await open(
      `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)`,
      `CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, owner INTEGER REFERENCES users (id))`,
      `CREATE VIEW owners AS SELECT u.name AS owner, p.name AS pet FROM users u JOIN pets p ON p.owner = u.id`,
      `CREATE VIEW pet_names AS SELECT name FROM pets`,
      `INSERT INTO users VALUES (1, 'Ada')`,
      `INSERT INTO pets VALUES (1, 'Rex', 1)`,
    );
    const edit: StructureEdit = {
      rename: "people",
      columns: { name: { name: "full_name" }, id: { name: "person_id" } },
    };
    expect(await db.plan("users", edit)).toEqual([
      "BEGIN",
      `ALTER TABLE "users" RENAME COLUMN "id" TO "person_id"`,
      `ALTER TABLE "users" RENAME COLUMN "name" TO "full_name"`,
      `ALTER TABLE "users" RENAME TO "people"`,
      "COMMIT",
    ]);
    await db.save("users", edit);
    expect(await db.rows("SELECT * FROM owners")).toEqual([["Ada", "Rex"]]);
    // Same column name, other table: not this rename's business.
    expect(await db.ddl("pet_names")).toBe(
      "CREATE VIEW pet_names AS SELECT name FROM pets",
    );
    expect(await db.engine.listForeignKeys("pets")).toMatchObject([
      { from: "owner", table: "people", to: "person_id" },
    ]);
  });

  it("renames and rebuilds in one save", async () => {
    const db = await open(
      `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT CHECK (name <> ''), boss INTEGER REFERENCES users (id))`,
      `CREATE TABLE pets (owner INTEGER REFERENCES users (id) ON DELETE CASCADE)`,
      `CREATE INDEX by_name ON users (name)`,
      `CREATE VIEW names AS SELECT name FROM users`,
      `INSERT INTO users VALUES (1, 'Ada', NULL), (2, 'Bo', 1)`,
      `INSERT INTO pets VALUES (1)`,
    );
    await db.save("users", {
      rename: "people",
      columns: { name: { name: "full_name", notNull: true }, id: { name: "pid" } },
    });
    expect(await db.rows("SELECT pid, full_name, boss FROM people")).toEqual([
      [1, "Ada", null],
      [2, "Bo", 1],
    ]);
    expect(await db.rows("SELECT * FROM names")).toEqual([["Ada"], ["Bo"]]);
    expect(await db.rows("SELECT owner FROM pets")).toEqual([[1]]);
    expect(await db.ddl("by_name")).toContain("full_name");
    expect(await db.engine.listForeignKeys("people")).toMatchObject([
      { from: "boss", table: "people", to: "pid" },
    ]);
    expect(await db.engine.listForeignKeys("pets")).toMatchObject([
      { from: "owner", table: "people", to: "pid", onDelete: "CASCADE" },
    ]);
    expect(await db.rows("PRAGMA foreign_key_check")).toEqual([]);
  });

  it("swaps two names, and gives a dropped column's name to another", async () => {
    const db = await open(
      `CREATE TABLE t (a TEXT, b TEXT, c TEXT)`,
      `INSERT INTO t VALUES ('a', 'b', 'c')`,
    );
    await db.save("t", { columns: { a: { name: "b" }, b: { name: "a" } } });
    expect(await db.rows("SELECT a, b, c FROM t")).toEqual([["b", "a", "c"]]);
    await db.save("t", { columns: { a: null, c: { name: "a" } } });
    expect(await db.rows("SELECT a, b FROM t")).toEqual([["c", "a"]]);
  });

  it("adds a new column under a name that was just renamed away", async () => {
    const db = await open(
      `CREATE TABLE t (a TEXT)`,
      `INSERT INTO t VALUES ('was a')`,
    );
    await db.save("t", {
      columns: { a: { name: "b" } },
      add: [{ name: "a", type: "TEXT", defaultValue: "'new'" }],
    });
    expect(await db.rows("SELECT a, b FROM t")).toEqual([["new", "was a"]]);
  });

  it("changes only the case of a name", async () => {
    const db = await open(`CREATE TABLE users (name TEXT)`, `INSERT INTO users VALUES ('Ada')`);
    await db.save("users", { rename: "Users", columns: { name: { name: "Name" } } });
    expect(await db.engine.listTables()).toEqual(["Users"]);
    expect((await db.engine.listColumns("Users")).map((c) => c.name)).toEqual(["Name"]);
  });

  it("changes the key, the order and the references", async () => {
    const db = await open(
      `CREATE TABLE parent (id INTEGER PRIMARY KEY)`,
      `INSERT INTO parent VALUES (7)`,
      `CREATE TABLE t (a INTEGER PRIMARY KEY, b INTEGER, c INTEGER UNIQUE)`,
      `INSERT INTO t VALUES (1, 7, 3)`,
    );
    await db.save("t", {
      columns: {
        a: { primaryKey: true },
        b: { primaryKey: true, fkTable: "parent", fkColumn: "id", fkOnDelete: "CASCADE" },
        c: { unique: false, defaultValue: "abs(-4)" },
      },
      order: ["c", "a", "b"],
    });
    const columns = await db.engine.listColumns("t");
    expect(columns.map((c) => [c.name, c.pk, c.unique, c.defaultValue])).toEqual([
      ["c", 0, false, "abs(-4)"],
      ["a", 1, false, null],
      ["b", 2, false, null],
    ]);
    expect(await db.engine.listForeignKeys("t")).toMatchObject([
      { from: "b", table: "parent", to: "id", onDelete: "CASCADE" },
    ]);
    expect(await db.rows("SELECT a, b, c FROM t")).toEqual([[1, 7, 3]]);
  });

  it("leaves a key over several columns out of the form", async () => {
    const db = await open(
      `CREATE TABLE p (a INTEGER, b INTEGER, PRIMARY KEY (a, b))`,
      `CREATE TABLE t (x INTEGER, y INTEGER, FOREIGN KEY (x, y) REFERENCES p)`,
    );
    expect(await db.engine.listForeignKeys("t")).toMatchObject([
      { from: "x", table: "p", to: "a", composite: true },
      { from: "y", table: "p", to: "b", composite: true },
    ]);
    await db.save("t", { columns: { x: { notNull: true } } });
    expect(await db.ddl("t")).toContain("FOREIGN KEY (x, y) REFERENCES p");
  });

  it("refuses to drop a column something still uses", async () => {
    const db = await open(
      `CREATE TABLE t (a INTEGER, b INTEGER, c INTEGER, CHECK (b > 0))`,
      `CREATE VIEW v AS SELECT a FROM t`,
    );
    await expect(async () => db.save("t", { columns: { a: null } })).rejects.toThrow(
      `Cannot drop column "a": still referenced by view "v" (uses a).`,
    );
    await expect(async () => db.save("t", { columns: { b: null } })).rejects.toThrow(
      `Cannot drop column "b": a CHECK constraint still uses it (b > 0).`,
    );
    await db.save("t", { columns: { c: null } });
    expect((await db.engine.listColumns("t")).map((c) => c.name)).toEqual(["a", "b"]);
  });

  it("changes nothing when a row does not fit, and names the real table", async () => {
    const db = await open(
      `CREATE TABLE t (id INTEGER PRIMARY KEY, note TEXT)`,
      `INSERT INTO t VALUES (1, NULL)`,
    );
    const before = await db.ddl("t");
    await expect(async () =>
      db.save("t", { rename: "u", columns: { note: { notNull: true } } }),
    ).rejects.toThrow("NOT NULL constraint failed: u.note");
    expect(await db.ddl("t")).toBe(before);
    expect(await db.engine.listTables()).toEqual(["t"]);
    expect(await db.rows("PRAGMA foreign_keys")).toEqual([[1]]);
    expect(await db.rows("PRAGMA legacy_alter_table")).toEqual([[0]]);
  });

  it("leaves an open transaction alone", async () => {
    const db = await open(
      `CREATE TABLE t (id INTEGER)`,
      `BEGIN`,
      `INSERT INTO t VALUES (1)`,
    );
    await expect(async () =>
      db.save("t", { columns: { id: { notNull: true } } }),
    ).rejects.toThrow("A transaction is open.");
    await db.engine.exec("COMMIT");
    expect(await db.rows("SELECT * FROM t")).toEqual([[1]]);
  });

  it("shows the statements it runs", async () => {
    const seed = [
      `CREATE TABLE t (id INTEGER PRIMARY KEY, a TEXT)`,
      `INSERT INTO t VALUES (1, 'x')`,
    ];
    const edit: StructureEdit = { columns: { a: { name: "b", notNull: true } } };
    const [shown, run] = [await open(...seed), await open(...seed)];
    for (const sql of await shown.plan("t", edit)) await shown.engine.exec(sql);
    await run.save("t", edit);
    expect(await shown.ddl("t")).toBe(await run.ddl("t"));
    expect(await shown.rows("SELECT * FROM t")).toEqual([[1, "x"]]);
  });
});
