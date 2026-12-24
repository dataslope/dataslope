/** Scripts of several statements, run against a real SQLite. */

import { describe, expect, it, vi } from "vitest";
import { splitSqlStatements } from "../app/_components/runtime/sqlite-wasm";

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

const split = (sql: string) => splitSqlStatements(sql).map((s) => s.trim());

describe("splitting a SQLite script", () => {
  it("counts BEGIN, COMMIT and END as statements", () => {
    expect(split("BEGIN; INSERT INTO t VALUES (1); COMMIT;")).toEqual([
      "BEGIN;",
      "INSERT INTO t VALUES (1);",
      "COMMIT;",
    ]);
    expect(split("begin immediate transaction; select 1; end transaction; select 2")).toEqual([
      "begin immediate transaction;",
      "select 1;",
      "end transaction;",
      "select 2",
    ]);
  });

  it.each([
    "CREATE TRIGGER x AFTER INSERT ON t BEGIN UPDATE t SET a = 1; DELETE FROM u; END;",
    "create temp trigger if not exists x after insert on t begin select 1; end;",
    "/* note; */ CREATE /* ; */ TEMPORARY TRIGGER x AFTER INSERT ON t BEGIN SELECT 'END;'; END -- done\n;",
    "CREATE TRIGGER x AFTER INSERT ON t BEGIN UPDATE t SET a = CASE WHEN a > 1 THEN 2 ELSE 3 END; SELECT 1; END;",
    'CREATE TRIGGER x AFTER INSERT ON t BEGIN SELECT "end"; SELECT [end]; END;',
  ])("keeps a trigger whole: %s", (trigger) => {
    expect(split(`SELECT 1; ${trigger} SELECT 2;`)).toEqual(["SELECT 1;", trigger, "SELECT 2;"]);
  });

  it("is not thrown by the words in names, strings and CASE", () => {
    expect(split(`SELECT begin_at, "begin" FROM "trigger;s"; SELECT CASE WHEN 1 THEN 'BEGIN;' END; SELECT 'it''s; fine'`)).toEqual([
      `SELECT begin_at, "begin" FROM "trigger;s";`,
      "SELECT CASE WHEN 1 THEN 'BEGIN;' END;",
      "SELECT 'it''s; fine'",
    ]);
    expect(split("CREATE TABLE trigger_log (a); SELECT 1;")).toHaveLength(2);
    expect(split("  \n ")).toEqual([]);
  });
});

describe("running a SQLite script", () => {
  const open = async () => {
    const engine = await createSqliteEngineInProcess("__blank__");
    await engine.exec("CREATE TABLE t (a INTEGER); CREATE TABLE log (a INTEGER);");
    const all = async (table: string) =>
      (await engine.exec(`SELECT a FROM ${table}`)).flatMap((r) => r.values.flat());
    return { engine, all };
  };

  it("commits a transaction, and undoes one that rolls back", async () => {
    const { engine, all } = await open();
    const run = await engine.execAllDetailed("BEGIN; INSERT INTO t VALUES (1), (2); COMMIT;");
    expect(run.affectedRows).toEqual([null, 2, null]);
    expect(await all("t")).toEqual([1, 2]);

    await engine.execAll("BEGIN TRANSACTION; DELETE FROM t; ROLLBACK;");
    expect(await all("t")).toEqual([1, 2]);
    // Nothing was left open for the next run to trip over.
    await engine.execAll("BEGIN; INSERT INTO t VALUES (3); END;");
    expect(await all("t")).toEqual([1, 2, 3]);
  });

  it("creates a trigger and runs what follows it", async () => {
    const { engine, all } = await open();
    await engine.execAll(
      "CREATE TRIGGER x AFTER INSERT ON t BEGIN INSERT INTO log VALUES (CASE WHEN new.a > 1 THEN 10 ELSE 0 END); INSERT INTO log VALUES (new.a); END; INSERT INTO t VALUES (5);",
    );
    expect(await all("log")).toEqual([10, 5]);
  });

  it("counts affected rows only for the statement that changed them", async () => {
    const { engine } = await open();
    const run = await engine.execAllDetailed(
      "INSERT INTO t VALUES (1), (2), (3); CREATE TABLE u (b); UPDATE t SET a = 0 WHERE a > 1; DELETE FROM t WHERE a = 9;",
    );
    expect(run.affectedRows).toEqual([3, null, 2, null]);
  });
});
