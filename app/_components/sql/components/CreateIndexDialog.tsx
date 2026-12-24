"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { buildCreateIndexSql, suggestIndexName } from "../utils/ddl";
import { DrawerSelect } from "./DrawerSelect";
import { SideDrawer } from "./SideDrawer";

/**
 * Shared "New index" drawer: the syntax is standard SQL across all three
 * engines, so only the `getColumns` / `onSubmit` callbacks are per-dialect.
 */
export interface CreateIndexDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Tables the index can target. */
  tables: readonly string[];
  /** Pre-selected table (e.g. the one currently previewed). */
  defaultTable?: string;
  /** Fetch the column names of a table (dialect-specific). */
  getColumns: (table: string) => Promise<string[]>;
  /** Run the built SQL; resolve `true` on success (closes the dialog). */
  onSubmit: (sql: string, successMessage: string) => Promise<boolean>;
}

const TABLE_FIELD_ID = "sql-create-index-table";

export function CreateIndexDialog({
  open,
  onOpenChange,
  tables,
  defaultTable,
  getColumns,
  onSubmit,
}: CreateIndexDialogProps) {
  const [table, setTable] = useState("");
  const [columns, setColumns] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [unique, setUnique] = useState(false);
  const [ifNotExists, setIfNotExists] = useState(true);
  const [indexName, setIndexName] = useState("");
  const [nameEdited, setNameEdited] = useState(false);
  const [loadingCols, setLoadingCols] = useState(false);
  const [colError, setColError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Reset the form during the render that flips `open` to true (the
  // "adjust state when a prop changes" pattern — in render, not an effect).
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      const initial =
        defaultTable && tables.includes(defaultTable)
          ? defaultTable
          : (tables[0] ?? "");
      setTable(initial);
      setColumns([]);
      setSelected([]);
      setUnique(false);
      setIfNotExists(true);
      setIndexName("");
      setNameEdited(false);
      setColError(null);
      setLoadingCols(!!initial);
    }
  }

  // Fetch the selected table's columns. setState happens only in the
  // promise callbacks (never synchronously in the effect body), and a
  // `cancelled` guard makes the latest selected table win.
  useEffect(() => {
    if (!open || !table) return;
    let cancelled = false;
    getColumns(table).then(
      (cols) => {
        if (cancelled) return;
        setColumns(cols);
        setLoadingCols(false);
      },
      (err: unknown) => {
        if (cancelled) return;
        setColumns([]);
        setColError(err instanceof Error ? err.message : String(err));
        setLoadingCols(false);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [open, table, getColumns]);

  const suggestedName = useMemo(
    () => suggestIndexName(table, selected, unique),
    [table, selected, unique],
  );
  const effectiveName = nameEdited ? indexName : suggestedName;

  const previewSql = useMemo(() => {
    try {
      return buildCreateIndexSql({
        indexName: effectiveName,
        table,
        columns: selected,
        unique,
        ifNotExists,
      });
    } catch {
      return "";
    }
  }, [effectiveName, table, selected, unique, ifNotExists]);

  function toggleColumn(col: string) {
    setSelected((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col],
    );
  }

  const canSubmit =
    !!table && selected.length > 0 && !!effectiveName.trim() && !submitting;

  async function handleSubmit() {
    if (!previewSql || !canSubmit) return;
    setSubmitting(true);
    const ok = await onSubmit(
      previewSql,
      `Created index "${effectiveName.trim()}".`,
    );
    setSubmitting(false);
    if (ok) onOpenChange(false);
  }

  const pickTable = (next: string) => {
    if (next === table) return;
    setTable(next);
    setSelected([]);
    setNameEdited(false);
    setColumns([]);
    setColError(null);
    setLoadingCols(!!next);
  };

  return (
    <SideDrawer
      open={open}
      onOpenChange={onOpenChange}
      size="form"
      eyebrow="New index"
      title={
        <input
          className="sql-drawer-title-input is-long"
          value={effectiveName}
          onChange={(e) => {
            setNameEdited(true);
            setIndexName(e.target.value);
          }}
          placeholder={suggestedName}
          spellCheck={false}
          autoComplete="off"
          aria-label="Index name"
        />
      }
      onSubmit={() => void handleSubmit()}
      // The name fills itself in from the columns, so start with the table.
      initialFocus={() =>
        document.getElementById(TABLE_FIELD_ID) ?? true
      }
      footer={
        <>
          <span className="sql-drawer-spacer" />
          <button
            type="button"
            className="sql-drawer-btn"
            onClick={() => onOpenChange(false)}
          >
            <X size={15} aria-hidden="true" />
            Cancel
          </button>
          <button
            type="submit"
            className="sql-drawer-btn is-primary"
            disabled={!canSubmit || !previewSql}
          >
            <Plus size={15} aria-hidden="true" />
            {submitting ? "Creating…" : "Create index"}
          </button>
        </>
      }
    >
      {tables.length === 0 ? (
        <p className="sql-drawer-hint">
          There are no tables to index yet. Create a table first.
        </p>
      ) : (
        <div className="sql-drawer-rows">
          <div className="sql-drawer-row">
            <label htmlFor={TABLE_FIELD_ID}>Table</label>
            <DrawerSelect
              id={TABLE_FIELD_ID}
              value={table}
              onChange={pickTable}
              options={tables.map((t) => ({ value: t, label: t }))}
              ariaLabel="Table to index"
            />
          </div>

          <div className="sql-drawer-row is-tall">
            <span>Columns</span>
            <div className="sql-drawer-stack">
              {loadingCols ? (
                <p className="sql-drawer-hint">Loading columns…</p>
              ) : colError ? (
                <p className="sql-drawer-errors">{colError}</p>
              ) : columns.length === 0 ? (
                <p className="sql-drawer-hint">This table has no columns.</p>
              ) : (
                <>
                  <div
                    className="sql-drawer-chips"
                    role="group"
                    aria-label="Columns to index"
                  >
                    {columns.map((col) => {
                      const position = selected.indexOf(col);
                      return (
                        <button
                          key={col}
                          type="button"
                          className="sql-drawer-chip"
                          aria-pressed={position >= 0}
                          onClick={() => toggleColumn(col)}
                        >
                          {position >= 0 && <b>{position + 1}</b>}
                          {col}
                        </button>
                      );
                    })}
                  </div>
                  <p className="sql-drawer-hint">
                    Click in the order the index should sort by.
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="sql-drawer-row">
            <span>Options</span>
            <div className="sql-drawer-inline">
              <label className="sql-drawer-check">
                <input
                  type="checkbox"
                  checked={unique}
                  onChange={(e) => setUnique(e.target.checked)}
                />
                Unique
              </label>
              <label className="sql-drawer-check">
                <input
                  type="checkbox"
                  checked={ifNotExists}
                  onChange={(e) => setIfNotExists(e.target.checked)}
                />
                Only if it does not exist
              </label>
            </div>
          </div>

          <pre className={`sql-drawer-code${previewSql ? "" : " is-empty"}`}>
            {previewSql || "-- Pick at least one column."}
          </pre>
        </div>
      )}
    </SideDrawer>
  );
}
