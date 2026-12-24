"use client";

import { useEffect, useState } from "react";
import { Popover } from "@base-ui/react/popover";
import type { ModifyColumnDraft } from "../types";
import { FK_ACTIONS } from "../constants";
import { normalizeFkAction } from "../utils/structureModel";
import { DrawerSelect } from "./DrawerSelect";

const ACTION_OPTIONS = FK_ACTIONS.map((action) => ({
  value: action,
  label: action,
}));

const NO_REFERENCE = {
  fkTable: "",
  fkColumn: "",
  fkOnDelete: "NO ACTION",
  fkOnUpdate: "NO ACTION",
} as const;

/** A column's foreign key. It takes four answers to describe one, and most
 *  columns have none, so the table shows `users.user_id` and the four fields
 *  open from it. */
export function ReferenceField({
  col,
  tables,
  getReferenceColumns,
  onChange,
}: {
  col: ModifyColumnDraft;
  tables: readonly string[];
  /** Columns of `table` a foreign key can target, best candidate first. */
  getReferenceColumns: (table: string) => Promise<string[]>;
  onChange: (patch: Partial<ModifyColumnDraft>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [targets, setTargets] = useState<{ table: string; columns: string[] }>({
    table: "",
    columns: [],
  });
  const { fkTable, fkColumn } = col;
  const who = col.name.trim() || "the new column";

  useEffect(() => {
    if (!open || !fkTable || targets.table === fkTable) return;
    let cancelled = false;
    getReferenceColumns(fkTable).then(
      (columns) => {
        if (!cancelled) setTargets({ table: fkTable, columns });
      },
      () => {
        if (!cancelled) setTargets({ table: fkTable, columns: [] });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [open, fkTable, targets.table, getReferenceColumns]);

  // The table and its key column arrive together: a foreign key with only
  // half of its target is not something the reader asked for.
  const pickTable = async (table: string) => {
    if (!table) {
      onChange(NO_REFERENCE);
      return;
    }
    const columns = await getReferenceColumns(table).catch(() => []);
    setTargets({ table, columns });
    onChange({ fkTable: table, fkColumn: columns[0] ?? "" });
  };

  const columnNames = targets.table === fkTable ? targets.columns : [];
  const columnOptions = (
    fkColumn && !columnNames.includes(fkColumn)
      ? [fkColumn, ...columnNames]
      : columnNames
  ).map((name) => ({ value: name, label: name }));
  const tableNames =
    fkTable && !tables.includes(fkTable) ? [fkTable, ...tables] : tables;
  const text = fkTable ? `${fkTable}.${fkColumn || "?"}` : "";
  const actions = [
    normalizeFkAction(col.fkOnDelete) !== "NO ACTION" &&
      `on delete ${col.fkOnDelete.toLowerCase()}`,
    normalizeFkAction(col.fkOnUpdate) !== "NO ACTION" &&
      `on update ${col.fkOnUpdate.toLowerCase()}`,
  ].filter(Boolean);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        className={
          fkTable
            ? "sql-structure-ref"
            : "sql-structure-ref is-empty sql-structure-quiet"
        }
        aria-label={
          fkTable ? `${who} references ${text}` : `Add a reference for ${who}`
        }
        title={fkTable ? [text, ...actions].join(", ") : undefined}
      >
        <span>{fkTable ? text : "Add"}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          className="sql-structure-ref-positioner"
          side="bottom"
          align="end"
          sideOffset={4}
        >
          <Popover.Popup className="bui-popup sql-structure-ref-popup">
            <Popover.Title className="sql-structure-ref-title">
              {who} references
            </Popover.Title>
            <div className="sql-structure-ref-row">
              <span>Table</span>
              <DrawerSelect
                value={fkTable}
                onChange={(table) => void pickTable(table)}
                options={[
                  { value: "", label: "None" },
                  ...tableNames.map((name) => ({ value: name, label: name })),
                ]}
                placeholder="None"
                ariaLabel="Referenced table"
              />
            </div>
            {fkTable && (
              <>
                <div className="sql-structure-ref-row">
                  <span>Column</span>
                  <DrawerSelect
                    value={fkColumn}
                    onChange={(column) => onChange({ fkColumn: column })}
                    options={columnOptions}
                    placeholder="Pick one"
                    ariaLabel="Referenced column"
                  />
                </div>
                <div className="sql-structure-ref-row">
                  <span>On delete</span>
                  <DrawerSelect
                    value={normalizeFkAction(col.fkOnDelete)}
                    onChange={(fkOnDelete) => onChange({ fkOnDelete })}
                    options={ACTION_OPTIONS}
                    ariaLabel="On delete"
                  />
                </div>
                <div className="sql-structure-ref-row">
                  <span>On update</span>
                  <DrawerSelect
                    value={normalizeFkAction(col.fkOnUpdate)}
                    onChange={(fkOnUpdate) => onChange({ fkOnUpdate })}
                    options={ACTION_OPTIONS}
                    ariaLabel="On update"
                  />
                </div>
              </>
            )}
            <div className="sql-structure-ref-actions">
              {fkTable && (
                <button
                  type="button"
                  className="sql-drawer-btn is-danger"
                  onClick={() => {
                    onChange(NO_REFERENCE);
                    setOpen(false);
                  }}
                >
                  Remove
                </button>
              )}
              <Popover.Close className="sql-drawer-btn is-soft">
                Done
              </Popover.Close>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
