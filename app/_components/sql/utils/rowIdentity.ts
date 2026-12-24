/** Recognizing a row by what it holds rather than by where it sits.
 *
 *  The grid keys unsaved edits and ticked rows by position, which is only good
 *  for the rows on screen: a sort, a page change or a refetch puts another row
 *  in the same place. These helpers carry the state across by row. */

/** A tagged string for one cell, equal for two cells exactly when the grid
 *  would show the same value of the same kind (`1` and `'1'` differ). */
export function cellIdentity(v: unknown): string {
  if (v === null || v === undefined) return "-";
  if (typeof v === "string") return `s${v}`;
  if (typeof v === "number") return `n${Object.is(v, -0) ? 0 : v}`;
  if (typeof v === "boolean") return v ? "t" : "f";
  if (typeof v === "bigint") return `n${v}`;
  if (v instanceof Uint8Array) return `x${Array.from(v).join(",")}`;
  if (v instanceof Date) return `d${v.getTime()}`;
  if (Array.isArray(v)) return `a${JSON.stringify(v.map(cellIdentity))}`;
  return `o${JSON.stringify(v, (_k, x) => (typeof x === "bigint" ? `${x}` : x))}`;
}

/** A row's identity: its key columns when the table has a key, otherwise
 *  everything it holds. Two rows alike in every column are interchangeable,
 *  so the second form is as exact as it needs to be. */
export function rowIdentity(
  row: readonly unknown[],
  keyIndexes: readonly number[] | null,
): string {
  const cells = keyIndexes ? keyIndexes.map((i) => row[i]) : row;
  return JSON.stringify(cells.map(cellIdentity));
}

/** The grid state of one result set that belongs to particular rows. A row
 *  that is not among the loaded ones is keyed by a negative number, and
 *  `offPage` holds what it contains. */
export interface RowBoundState {
  /** `${row}:${columnIndex}` → unsaved value. */
  edits: Map<string, unknown>;
  selected: Set<number>;
  offPage: Map<number, readonly unknown[]>;
}

export function rowOfCellKey(cellKey: string): number {
  return Number(cellKey.slice(0, cellKey.indexOf(":")));
}

/** Every row `state` refers to, with its contents. `rowAt` reads a loaded row;
 *  a row found in neither place is left out. */
export function rowsInState(
  state: Pick<RowBoundState, "edits" | "selected">,
  rowAt: (row: number) => readonly unknown[] | undefined,
): Map<number, readonly unknown[]> {
  const rows = new Map<number, readonly unknown[]>();
  const add = (row: number) => {
    if (rows.has(row)) return;
    const values = rowAt(row);
    if (values) rows.set(row, values);
  };
  for (const cellKey of state.edits.keys()) add(rowOfCellKey(cellKey));
  for (const row of state.selected) add(row);
  return rows;
}

/** Move `state` onto newly loaded rows. `rows` says what each row it refers to
 *  held; `loaded` is the new page and `offset` the position of its first row.
 *  A row that is not in `loaded` is kept in `offPage`, unless `allLoaded` says
 *  there is no other page it could be on. */
export function relocateRowState(
  state: Pick<RowBoundState, "edits" | "selected">,
  rows: ReadonlyMap<number, readonly unknown[]>,
  loaded: ReadonlyArray<readonly unknown[]>,
  offset: number,
  keyIndexes: readonly number[] | null,
  allLoaded: boolean,
): RowBoundState {
  const next: RowBoundState = {
    edits: new Map(),
    selected: new Set(),
    offPage: new Map(),
  };
  if (rows.size === 0) return next;

  const wanted = new Map<string, number[]>();
  for (const [row, values] of rows) {
    const id = rowIdentity(values, keyIndexes);
    const same = wanted.get(id);
    if (same) same.push(row);
    else wanted.set(id, [row]);
  }
  const movedTo = new Map<number, number>();
  for (let i = 0; i < loaded.length && wanted.size > 0; i++) {
    const id = rowIdentity(loaded[i], keyIndexes);
    const same = wanted.get(id);
    if (!same) continue;
    movedTo.set(same.shift()!, offset + i);
    if (same.length === 0) wanted.delete(id);
  }
  let parked = 0;
  for (const [row, values] of rows) {
    if (allLoaded || movedTo.has(row)) continue;
    parked -= 1;
    movedTo.set(row, parked);
    next.offPage.set(parked, values);
  }

  for (const [cellKey, value] of state.edits) {
    const row = movedTo.get(rowOfCellKey(cellKey));
    if (row === undefined) continue;
    next.edits.set(`${row}${cellKey.slice(cellKey.indexOf(":"))}`, value);
  }
  for (const row of state.selected) {
    const to = movedTo.get(row);
    if (to !== undefined) next.selected.add(to);
  }
  return next;
}
