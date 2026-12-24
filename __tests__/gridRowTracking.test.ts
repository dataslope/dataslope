import { describe, expect, it } from "vitest";

import { parseCellEditValue, pendingEditsWithoutRows } from "@/app/_components/sql/utils/cellUtils";
import { relocateRowState, rowIdentity, rowsInState } from "@/app/_components/sql/utils/rowIdentity";
import {
  buildCellUpdates,
  claimMatchingRow,
  groupUpdatesByRow,
  narrowingCells,
} from "@/app/_components/sql/utils/rowUpdates";
import { isSingleSelectSql } from "@/app/_components/sql/utils/sqlAnalysis";

const PETS = [
  [1, "ant", 9],
  [2, "bee", 7],
  [3, "cat", 5],
];
const state = (edits: [string, unknown][], selected: number[] = []) => ({
  edits: new Map(edits),
  selected: new Set(selected),
});
const held = (s: ReturnType<typeof state>, rows: unknown[][], offset = 0) =>
  rowsInState(s, (row) => rows[row - offset]);

describe("relocateRowState", () => {
  it.each([["key", [0]], ["no key", null]])("follows rows through a sort (%s)", (_, key) => {
    const s = state([["0:1", "ANT"]], [0, 2]);
    const moved = relocateRowState(s, held(s, PETS), [...PETS].reverse(), 0, key, true);
    expect([...moved.edits]).toEqual([["2:1", "ANT"]]);
    expect([...moved.selected].sort()).toEqual([0, 2]);
  });

  it("parks a row that is on another page and finds it again", () => {
    const s = state([["0:1", "ANT"]], [0]);
    const away = relocateRowState(s, held(s, PETS), [PETS[1], PETS[2]], 50, [0], false);
    expect([...away.edits]).toEqual([["-1:1", "ANT"]]);
    expect(away.offPage.get(-1)).toEqual(PETS[0]);
    const back = relocateRowState(away, away.offPage, [PETS[2], PETS[0]], 100, [0], false);
    expect([...back.edits]).toEqual([["101:1", "ANT"]]);
    expect([...back.selected]).toEqual([101]);
    expect(back.offPage.size).toBe(0);
  });

  it("drops a row that is gone from a fully loaded result", () => {
    const s = state([["0:1", "ANT"], ["1:1", "BEE"]]);
    const moved = relocateRowState(s, held(s, PETS), PETS.slice(1), 0, [0], true);
    expect([...moved.edits]).toEqual([["0:1", "BEE"]]);
  });

  it("keeps edits to identical rows on different rows", () => {
    const twins = [["x", 1], ["x", 1], ["y", 2]];
    const s = state([["0:1", 10], ["1:1", 20]]);
    const moved = relocateRowState(s, held(s, twins), [twins[2], twins[0], twins[1]], 0, null, true);
    expect([...moved.edits]).toEqual([["1:1", 10], ["2:1", 20]]);
  });

  it("tells values of different kinds apart", () => {
    const ids = [1, "1", true, null, "", new Uint8Array([1])].map((v) => rowIdentity([v], null));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("buildCellUpdates", () => {
  const columns = ["id", "name", "age"];
  const edits = new Map<string, unknown>([["0:0", 10], ["0:1", "ANT"]]);

  it("addresses a save by the old key and its undo by the new one", () => {
    const { updates, undo } = buildCellUpdates(edits, columns, [0], (r) => PETS[r]);
    expect(updates.map((u) => u.pk)).toEqual([[{ column: "id", value: 1 }], [{ column: "id", value: 1 }]]);
    expect(undo?.map((u) => [u.column, u.value, u.pk?.[0].value])).toEqual([
      ["id", 1, 10],
      ["name", "ant", 10],
    ]);
    expect(groupUpdatesByRow(updates)).toHaveLength(1);
  });

  it("sends the row itself when there is no key", () => {
    const { updates, undo } = buildCellUpdates(edits, columns, null, (r) => PETS[r]);
    expect(updates[0].pk).toBeUndefined();
    expect(updates[0].original?.values).toEqual([1, "ant", 9]);
    expect(undo?.[0].original).toEqual({ columns, values: [10, "ANT", 9], typed: ["id", "name"] });
  });

  it("offers no undo for a value that cannot be written back", () => {
    const row = [new Uint8Array([1])];
    expect(buildCellUpdates(new Map([["0:0", "x"]]), ["b"], null, () => row).undo).toBeNull();
  });
});

describe("claimMatchingRow", () => {
  const original = { columns: ["a", "b"], values: [1, "x"] };

  it("gives two edits two different rows, and never a near miss", () => {
    const rows = [{ id: 7, values: [1, "y"] }, { id: 8, values: [1, "x"] }, { id: 9, values: [1, "x"] }];
    const claimed = new Set<number>();
    expect(claimMatchingRow(original, rows, claimed)).toBe(8);
    expect(claimMatchingRow(original, rows, claimed)).toBe(9);
    expect(claimMatchingRow(original, rows, claimed)).toBeNull();
  });

  it("accepts another form of a typed value only when one row fits", () => {
    const typed = { ...original, values: ["1", "x"], typed: ["a"] };
    const one = [{ id: 7, values: [1, "x"] }, { id: 8, values: [1, "z"] }];
    expect(claimMatchingRow(typed, one, new Set())).toBe(7);
    expect(claimMatchingRow(typed, [...one, { id: 9, values: [2, "x"] }], new Set())).toBeNull();
    expect(narrowingCells(typed)).toEqual([{ column: "b", value: "x" }]);
  });
});

it("pendingEditsWithoutRows leaves the other rows where they are", () => {
  const next = pendingEditsWithoutRows({ 0: new Map([["0:1", "a"], ["2:1", "c"]]) }, 0, new Set([0]));
  expect([...next[0]]).toEqual([["2:1", "c"]]);
  expect(pendingEditsWithoutRows(next, 0, new Set([2]))).toEqual({});
});

it("parseCellEditValue keeps digits a number would lose", () => {
  expect(parseCellEditValue("9007199254740993", true)).toBe("9007199254740993");
  expect(parseCellEditValue("0.12345678901234567", true)).toBe("0.12345678901234567");
  expect(parseCellEditValue("12.50", true)).toBe(12.5);
  expect(parseCellEditValue("1e3", true)).toBe(1000);
});

describe("isSingleSelectSql", () => {
  it.each([
    "WITH s AS (SELECT 1) INSERT INTO t SELECT * FROM s",
    "WITH s AS (SELECT 1) INSERT OR REPLACE INTO t SELECT * FROM s",
    "WITH s AS (SELECT 1) UPDATE t SET a = 1",
    "WITH s AS (SELECT 1) DELETE FROM t",
    "WITH gone AS (DELETE FROM t RETURNING *) SELECT * FROM gone",
    "with s as (select 1) merge into t using s on true when matched then delete",
  ])("does not page a write: %s", (sql) => expect(isSingleSelectSql(sql)).toBe(false));

  it.each([
    "WITH s AS (SELECT 1 AS n) SELECT * FROM s;",
    "WITH s AS (SELECT replace(a, 'b', 'c') FROM t) SELECT * FROM s",
    "WITH s AS (SELECT 'insert into t' AS a, \"delete from\" FROM t) SELECT * FROM s",
    "WITH s AS (SELECT $q$update t set a$q$) SELECT * FROM s",
    "SELECT * FROM t",
  ])("pages a read: %s", (sql) => expect(isSingleSelectSql(sql)).toBe(true));
});
