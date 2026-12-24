"use client";

import { useRef } from "react";
import { Plus, X } from "lucide-react";
import type { TableColumnInfo } from "../../runtime/sqlite";
import type { AddRowDialogState } from "../types";
import { DrawerSelect } from "./DrawerSelect";
import { SideDrawer, useLastShown } from "./SideDrawer";

/**
 * Shared "Add Row" drawer for the three SQL playgrounds; only the
 * dialect-specific `submitAddRow()` lives in the per-playground module.
 */
export type AddRowDialect = "sqlite" | "postgres" | "duckdb";

export interface AddRowDialogProps {
  /** Decides what a blank primary key means and how a boolean is written. */
  dialect: AddRowDialect;
  /** Current dialog state, or `null` when the drawer is closed. */
  state: AddRowDialogState | null;
  /** State setter; the drawer uses the functional form to update
   *  per-column input values and the "keep open" checkbox. */
  setState: React.Dispatch<React.SetStateAction<AddRowDialogState | null>>;
  /** Called when the user clicks the primary "Add row" button and every
   *  required field has a value. */
  onSubmit: () => void;
}

export type BlankMeaning = "rowid" | "identity" | "default" | "required" | "null";

/** What a blank input does for this column.
 *
 *  Only SQLite numbers a row by itself: a lone `INTEGER PRIMARY KEY` is an
 *  alias for the rowid, so NULL there means "the next id". Postgres and
 *  DuckDB give a plain integer key nothing; there only an identity column or
 *  a column with a default (`nextval(…)`, `now()`, …) fills itself in, and
 *  a NOT NULL key without one is required. Treating every integer key as
 *  SQLite's rowid is what made a blank Postgres or DuckDB id fail. */
export function blankMeaning(
  c: TableColumnInfo,
  dialect: AddRowDialect,
  columns: readonly TableColumnInfo[],
): BlankMeaning {
  if (
    dialect === "sqlite" &&
    c.pk > 0 &&
    columns.filter((col) => col.pk > 0).length === 1 &&
    /^integer$/i.test((c.type || "").trim())
  ) {
    return "rowid";
  }
  if (c.identity) return "identity";
  if (c.defaultValue !== null) return "default";
  if (c.notNull) return "required";
  return "null";
}

/** Blank required fields: what the submit button checks before sending. */
export function missingRequired(
  state: AddRowDialogState,
  dialect: AddRowDialect,
): string[] {
  return state.columns
    .filter(
      (c) =>
        !c.generated &&
        blankMeaning(c, dialect, state.columns) === "required" &&
        (state.values[c.name] ?? "") === "",
    )
    .map((c) => c.name);
}

/** Can this column hold the empty string at all? Only text does: `''` is
 *  not an integer, a date or a boolean in Postgres or DuckDB, so offering
 *  it there only sets up an error. SQLite stores anything anywhere, but
 *  only a column with text affinity (or no declared type) means it. */
export function acceptsEmptyString(
  c: TableColumnInfo,
  dialect: AddRowDialect,
): boolean {
  const type = (c.type || "").trim();
  if (dialect === "sqlite" && type === "") return true;
  return /char|text|clob|string|citext/i.test(type);
}

/** SQLite has no boolean type and stores 1 / 0; the others take the
 *  literals. */
function booleanOptions(dialect: AddRowDialect) {
  return dialect === "sqlite"
    ? [
        { value: "1", label: "true (1)" },
        { value: "0", label: "false (0)" },
      ]
    : [
        { value: "true", label: "true" },
        { value: "false", label: "false" },
      ];
}

/** What leaving a field blank does, in the two or three words that fit
 *  beside it. */
function blankNote(blank: BlankMeaning, c: TableColumnInfo): string {
  if (blank === "required") return "required";
  if (blank === "null") return "NULL";
  if (blank === "default" && !/^nextval\s*\(/i.test(c.defaultValue ?? "")) {
    return `default ${c.defaultValue}`;
  }
  return "numbers itself";
}

export function AddRowDialog({
  dialect,
  state,
  setState,
  onSubmit,
}: AddRowDialogProps) {
  const fieldsRef = useRef<HTMLDivElement>(null);
  const shown = useLastShown(state);
  const fieldId = (name: string) => `sql-add-row-${name}`;
  const missing =
    shown?.showMissing === true ? missingRequired(shown, dialect) : [];

  const setValue = (name: string, value: string) =>
    setState((prev) =>
      prev ? { ...prev, values: { ...prev.values, [name]: value } } : null,
    );

  const submit = () => {
    if (!state) return;
    const [first] = missingRequired(state, dialect);
    if (first !== undefined) {
      setState((prev) => (prev ? { ...prev, showMissing: true } : null));
      document.getElementById(fieldId(first))?.focus();
      return;
    }
    onSubmit();
  };

  return (
    <SideDrawer
      open={state !== null}
      onOpenChange={(next) => {
        if (!next) setState(null);
      }}
      size="form"
      eyebrow="Add row"
      title={<p className="sql-drawer-title">{shown?.tableName}</p>}
      onSubmit={submit}
      // Start in the first field, not on the close button: the drawer opens
      // to be filled in.
      initialFocus={() =>
        fieldsRef.current?.querySelector<HTMLElement>(
          "input, .sql-drawer-select",
        ) ?? true
      }
      footer={
        <>
          <label className="sql-add-row-another">
            <input
              type="checkbox"
              checked={shown?.addAnother ?? false}
              onChange={(e) =>
                setState((prev) =>
                  prev ? { ...prev, addAnother: e.target.checked } : null,
                )
              }
            />
            Add another
          </label>
          <button
            type="button"
            className="sql-drawer-btn"
            onClick={() => setState(null)}
          >
            <X size={15} aria-hidden="true" />
            Cancel
          </button>
          <button type="submit" className="sql-drawer-btn is-primary">
            <Plus size={15} aria-hidden="true" />
            Add row
          </button>
        </>
      }
    >
      <div className="sql-add-row" ref={fieldsRef}>
        {shown?.columns.map((c) => {
          const blank = blankMeaning(c, dialect, shown.columns);
          const emptyAsText = shown.emptyAsText?.[c.name] ?? false;
          const value = shown.values[c.name] ?? "";
          const invalid = missing.includes(c.name) || undefined;
          const note = (
            <span
              className={`sql-drawer-note${blank === "required" ? " is-required" : ""}`}
              title={blankNote(blank, c)}
            >
              {blankNote(blank, c)}
            </span>
          );
          // A blank text input is ambiguous: it would become NULL or the
          // default, and the empty string is a value too. There the note is
          // a button that switches between them.
          const canBeEmptyString =
            !c.generated &&
            (blank === "default" || blank === "null") &&
            acceptsEmptyString(c, dialect);
          return (
            <div key={c.name} className="sql-add-row-field">
              <label htmlFor={fieldId(c.name)} title={c.name}>
                {c.name}
              </label>
              {/^bool(ean)?$/i.test((c.type || "").trim()) ? (
                // A boolean is a choice of three, not free text.
                <DrawerSelect
                  id={fieldId(c.name)}
                  value={value}
                  onChange={(next) => setValue(c.name, next)}
                  options={[
                    { value: "", label: blankNote(blank, c) },
                    ...booleanOptions(dialect),
                  ]}
                  placeholder={c.type}
                  invalid={invalid}
                  note={note}
                />
              ) : (
                <div className="sql-drawer-field" aria-invalid={invalid}>
                  <input
                    id={fieldId(c.name)}
                    value={value}
                    onChange={(e) => setValue(c.name, e.target.value)}
                    placeholder={c.type}
                    aria-invalid={invalid}
                    spellCheck={false}
                    autoComplete="off"
                  />
                  {value === "" &&
                    (canBeEmptyString ? (
                      <button
                        type="button"
                        className="sql-drawer-toggle"
                        aria-pressed={emptyAsText}
                        aria-label={`Save ${c.name} as an empty string when blank`}
                        title={
                          emptyAsText
                            ? `Left blank, this saves an empty string. Click for ${blankNote(blank, c)}.`
                            : `Left blank, this saves ${blankNote(blank, c)}. Click for an empty string.`
                        }
                        onClick={() =>
                          setState((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  emptyAsText: {
                                    ...prev.emptyAsText,
                                    [c.name]: !emptyAsText,
                                  },
                                }
                              : null,
                          )
                        }
                      >
                        {emptyAsText ? "empty string" : blankNote(blank, c)}
                      </button>
                    ) : (
                      note
                    ))}
                </div>
              )}
            </div>
          );
        })}
        {missing.length > 0 && (
          <p className="sql-drawer-errors" role="alert">
            {missing.length === 1
              ? `${missing[0]} needs a value.`
              : `${missing.slice(0, -1).join(", ")} and ${missing[missing.length - 1]} need a value.`}
          </p>
        )}
      </div>
    </SideDrawer>
  );
}
