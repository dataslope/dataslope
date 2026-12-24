"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import type {
  ForeignKeyInfo,
  TableColumnInfo,
  TableRebuildSpec,
} from "../../runtime/sqlite";
import type { ModifyColumnDraft, ModifyDialogState } from "../types";
import {
  isStructureDirty,
  structureColumnSpecs,
  structureStateFrom,
  type StructureDialect,
} from "../utils/structureModel";
import type { StructureValidation } from "../utils/structureValidation";
import { StructureDrawer } from "../components/StructureDrawer";
import { useDiscardGuard } from "../components/DiscardGuard";

/** What the structure drawer needs from a playground's database. */
export interface StructureBackend {
  /** A table as the catalog has it now. */
  load: (table: string) => Promise<{
    columns: TableColumnInfo[];
    foreignKeys: ForeignKeyInfo[];
    /** Whether a column numbers itself, where the catalog can't say it in
     *  the column's own default. */
    isAutoIncrement: (column: TableColumnInfo) => boolean;
  }>;
  /** Columns of `table` a foreign key can target, best candidate first. */
  referenceColumns: (table: string) => Promise<string[]>;
  validate: (state: ModifyDialogState) => StructureValidation;
  /** The statement that creates a new table, laid out to be read. */
  createSql: (state: ModifyDialogState) => string;
  create: (state: ModifyDialogState) => Promise<void>;
  /** The statements `rebuild` would run. */
  plan: (spec: TableRebuildSpec) => Promise<string[]>;
  /** Saves an edit and refreshes the schema browser. */
  rebuild: (spec: TableRebuildSpec) => Promise<void>;
}

/** The structure drawer of a SQL playground: one for editing a table and the
 *  same one for making a new table. Holds the form, checks it, asks before
 *  throwing it away, and saves it through `backend`. */
export function useStructureDrawers({
  dialect,
  backend,
  tables,
  theme,
  newTableEyebrow = "New table",
  firstColumn,
  onDropTable,
  showToast,
  renderExtras,
}: {
  dialect: StructureDialect;
  backend: StructureBackend;
  tables: readonly string[];
  theme: string;
  newTableEyebrow?: string;
  /** The key column a new table starts with. */
  firstColumn: () => ModifyColumnDraft;
  onDropTable: (table: string) => void;
  showToast: (message: string, kind?: "info" | "warn") => void;
  /** Shown under the columns of an existing table. */
  renderExtras?: (table: string) => ReactNode;
}): {
  openStructure: (table: string) => void;
  openNewTable: () => void;
  structureDrawers: ReactNode;
} {
  const [state, setState] = useState<ModifyDialogState | null>(null);
  const close = useCallback(() => setState(null), []);
  const isNew = state?.originalName === "";

  const validation = useMemo(
    () => (state ? backend.validate(state) : null),
    [state, backend],
  );
  const guard = useDiscardGuard({
    isDirty: isStructureDirty(state),
    onDiscard: close,
    title: isNew ? "Discard this table?" : undefined,
    description: isNew
      ? "The table you were defining has not been created."
      : "Your edits to this table's structure have not been saved.",
  });

  const openStructure = useCallback(
    (table: string) => {
      backend.load(table).then(
        ({ columns, foreignKeys, isAutoIncrement }) =>
          setState(
            structureStateFrom(table, columns, foreignKeys, isAutoIncrement),
          ),
        (err: unknown) =>
          showToast(`Couldn't load structure: ${messageOf(err)}`, "warn"),
      );
    },
    [backend, showToast],
  );

  const openNewTable = useCallback(() => {
    const initial = { newName: "new_table", columns: [firstColumn()] };
    setState({ originalName: "", ...initial, initial });
  }, [firstColumn]);

  const specOf = (form: ModifyDialogState): TableRebuildSpec => ({
    originalName: form.originalName,
    newName: form.newName.trim(),
    columns: structureColumnSpecs(dialect, form.columns),
  });

  const submit = async () => {
    if (!state || !validation?.isValid) return;
    const name = state.newName.trim();
    try {
      if (isNew) await backend.create(state);
      else await backend.rebuild(specOf(state));
      showToast(
        isNew ? `Created table "${name}".` : `Updated structure of "${name}".`,
      );
      close();
    } catch (err) {
      showToast(
        `${isNew ? "Create" : "Update"} failed: ${messageOf(err)}`,
        "warn",
      );
    }
  };

  return {
    openStructure,
    openNewTable,
    structureDrawers: (
      <>
        <StructureDrawer
          dialect={dialect}
          state={state}
          onChange={setState}
          validation={validation}
          eyebrow={isNew ? newTableEyebrow : "Edit structure"}
          tables={tables}
          getReferenceColumns={backend.referenceColumns}
          theme={theme}
          onSubmit={() => void submit()}
          onRequestClose={guard.requestClose}
          onDropTable={
            state && !isNew
              ? () => {
                  close();
                  onDropTable(state.originalName);
                }
              : undefined
          }
          planSave={isNew ? undefined : (form) => backend.plan(specOf(form))}
          createSql={state && isNew ? backend.createSql(state) : undefined}
        >
          {state && !isNew && renderExtras?.(state.originalName)}
        </StructureDrawer>
        {guard.dialog}
      </>
    ),
  };
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
