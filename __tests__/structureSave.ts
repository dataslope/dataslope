/** Shared by the three `*StructureSave` suites: edits a table the way the
 *  structure drawer does, from what the engine reports about it through the
 *  form's own model, so the specs the engines get are the ones they get in
 *  the app. */

import type {
  ForeignKeyInfo,
  TableColumnInfo,
  TableRebuildSpec,
} from "../app/_components/runtime/sqlite-core";
import {
  columnDraft,
  structureColumnSpecs,
  structureStateFrom,
  type StructureDialect,
} from "../app/_components/sql/utils/structureModel";
import type { ModifyColumnDraft } from "../app/_components/sql/types";

export interface StructureEdit {
  /** New table name. */
  rename?: string;
  /** Changes to existing columns, by current name. `null` drops one. */
  columns?: Record<string, Partial<ModifyColumnDraft> | null>;
  /** Columns to append. */
  add?: Parameters<typeof columnDraft>[0][];
  /** The order to leave the columns in, by new name. */
  order?: string[];
}

export function structureSpec(
  dialect: StructureDialect,
  table: string,
  columns: readonly TableColumnInfo[],
  foreignKeys: readonly ForeignKeyInfo[],
  isAutoIncrement: (column: TableColumnInfo) => boolean,
  edit: StructureEdit,
): TableRebuildSpec {
  const state = structureStateFrom(table, columns, foreignKeys, isAutoIncrement);
  let drafts = state.columns.flatMap((col) => {
    const change = edit.columns?.[col.originalName ?? ""];
    return change === null ? [] : [{ ...col, ...change }];
  });
  drafts.push(...(edit.add ?? []).map((patch) => columnDraft(patch)));
  if (edit.order) {
    drafts = edit.order.map((name) => drafts.find((col) => col.name === name)!);
  }
  return {
    originalName: table,
    newName: edit.rename ?? table,
    columns: structureColumnSpecs(dialect, drafts),
  };
}
