/** Turning the grid's unsaved edits into row updates, and finding the row each
 *  one belongs to. Shared by the three SQL engines. */

import { reversibleCellValue } from "./cellEditing";
import { cellIdentity, rowOfCellKey } from "./rowIdentity";

/** What a row held when it was loaded: the only way to find it again in a
 *  table without a primary key, where the grid's own row number is a position
 *  in whatever sort, filter and page is on screen. */
export interface RowSnapshot {
  columns: readonly string[];
  values: readonly unknown[];
  /** Columns whose value here is what someone typed rather than what the
   *  engine returned, so it may have been stored in another form. */
  typed?: readonly string[];
}

/** One edited cell, as the grid hands it to an engine. */
export interface CellUpdate {
  /** Which edited row this cell belongs to. A label, not an address. */
  rowIndex: number;
  column: string;
  value: unknown;
  /** The row's primary key, when the table has one. */
  pk?: ReadonlyArray<{ column: string; value: unknown }>;
  /** Sent when there is no primary key. */
  original?: RowSnapshot;
}

/** All the edits to one row. Applied as one UPDATE: with a statement per cell,
 *  the first can change the key the next one looks the row up by. */
export interface RowUpdate {
  cells: Array<{ column: string; value: unknown }>;
  pk?: CellUpdate["pk"];
  original?: RowSnapshot;
}

export function groupUpdatesByRow(updates: readonly CellUpdate[]): RowUpdate[] {
  const byRow = new Map<number, RowUpdate>();
  for (const { rowIndex, column, value, pk, original } of updates) {
    let row = byRow.get(rowIndex);
    if (!row) {
      row = { cells: [], pk: pk && pk.length > 0 ? pk : undefined, original };
      byRow.set(rowIndex, row);
    }
    row.cells.push({ column, value });
  }
  return [...byRow.values()];
}

/** The updates that save `edits`, and the ones that take them back. `undo` is
 *  null when a previous value cannot be written back as it was. */
export function buildCellUpdates(
  edits: ReadonlyMap<string, unknown>,
  columns: readonly string[],
  keyIndexes: readonly number[] | null,
  rowAt: (row: number) => readonly unknown[] | undefined,
): { updates: CellUpdate[]; undo: CellUpdate[] | null } {
  const byRow = new Map<number, Map<number, unknown>>();
  for (const [cellKey, value] of edits) {
    const row = rowOfCellKey(cellKey);
    const col = Number(cellKey.slice(cellKey.indexOf(":") + 1));
    if (columns[col] === undefined) continue;
    const cells = byRow.get(row) ?? new Map<number, unknown>();
    cells.set(col, value);
    byRow.set(row, cells);
  }
  const updates: CellUpdate[] = [];
  const undo: CellUpdate[] = [];
  let undoable = true;
  const address = (values: readonly unknown[], typed?: readonly string[]) =>
    keyIndexes
      ? { pk: keyIndexes.map((i) => ({ column: columns[i], value: values[i] })) }
      : { original: { columns, values, ...(typed ? { typed } : {}) } };
  for (const [rowIndex, cells] of byRow) {
    const before = rowAt(rowIndex);
    if (!before) continue;
    const after = before.map((v, i) => (cells.has(i) ? cells.get(i) : v));
    const typed = [...cells.keys()].map((i) => columns[i]);
    for (const [col, value] of cells) {
      const column = columns[col];
      updates.push({ rowIndex, column, value, ...address(before) });
      const previous = reversibleCellValue(before[col]);
      if (previous.ok) {
        undo.push({ rowIndex, column, value: previous.value, ...address(after, typed) });
      } else {
        undoable = false;
      }
    }
  }
  return { updates, undo: undoable ? undo : null };
}

export const ROW_NOT_FOUND =
  "This row is no longer in the table as it was loaded. Refresh the result and edit it again.";

/** The columns an engine can use in a WHERE to narrow the search for a
 *  keyless row. Dates and binary values are left out, because the text on
 *  screen need not be the text the engine compares with. */
export function narrowingCells(
  original: RowSnapshot,
): Array<{ column: string; value: string | number | boolean | null }> {
  const cells: ReturnType<typeof narrowingCells> = [];
  original.columns.forEach((column, i) => {
    if (original.typed?.includes(column)) return;
    const value = original.values[i];
    if (value === null || value === undefined) {
      cells.push({ column, value: null });
    } else if (
      typeof value === "boolean" ||
      (typeof value === "number" && Number.isFinite(value)) ||
      (typeof value === "string" && !/^[[{(]|^\d+[-:]\d\d/.test(value))
    ) {
      cells.push({ column, value });
    }
  });
  return cells;
}

/** The candidate that is this row, skipping any that another edit in the same
 *  save has claimed. Rows alike in every column are interchangeable. A row
 *  whose only difference is in a `typed` column is accepted when there is
 *  exactly one. */
export function claimMatchingRow<Id>(
  original: RowSnapshot,
  candidates: ReadonlyArray<{ id: Id; values: readonly unknown[] }>,
  claimed: Set<Id>,
): Id | null {
  const wanted = original.values.map(cellIdentity);
  const loose = new Set(original.typed);
  const near: Id[] = [];
  for (const { id, values } of candidates) {
    if (claimed.has(id) || values.length !== wanted.length) continue;
    let exact = true;
    const same = values.every((v, i) => {
      if (cellIdentity(v) === wanted[i]) return true;
      exact = false;
      return loose.has(original.columns[i]);
    });
    if (!same) continue;
    if (exact) {
      claimed.add(id);
      return id;
    }
    near.push(id);
  }
  if (near.length !== 1) return null;
  claimed.add(near[0]);
  return near[0];
}
