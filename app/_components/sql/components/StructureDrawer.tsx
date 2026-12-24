"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Code, Plus, Save, Trash2, X } from "lucide-react";
import type { ModifyColumnDraft, ModifyDialogState } from "../types";
import {
  columnDraft,
  structureChanges,
  type StructureDialect,
} from "../utils/structureModel";
import {
  BLANK_NAME_ERROR,
  type StructureValidation,
} from "../utils/structureValidation";
import { useMediaQuery } from "../../useMediaQuery";
import { GenExprEditor } from "./GenExprEditor";
import { SideDrawer, useLastShown } from "./SideDrawer";
import { StructureList, StructureTable } from "./StructureColumns";

/** Below this the column table no longer fits, and each column becomes one
 *  line that opens. Matches the breakpoint in sqlDrawers.css. */
const NARROW = "(max-width: 1000px)";

export interface StructureDrawerProps {
  dialect: StructureDialect;
  /** The form, or `null` when the drawer is closed. */
  state: ModifyDialogState | null;
  onChange: (next: ModifyDialogState) => void;
  validation: StructureValidation | null;
  /** Said above the table name: "Edit structure", "New table in public". */
  eyebrow: string;
  tables: readonly string[];
  /** Columns of a table a foreign key can target, best candidate first. */
  getReferenceColumns: (table: string) => Promise<string[]>;
  /** Editor theme, for a generated column's expression. */
  theme: string;
  onSubmit: () => void;
  /** Escape, a click outside, the X and Cancel all arrive here. */
  onRequestClose: () => void;
  /** Existing tables only. */
  onDropTable?: () => void;
  /** Existing tables only: the statements a save would run, in order. */
  planSave?: (state: ModifyDialogState) => Promise<string[]>;
  /** New tables only: the statement that creates it. */
  createSql?: string;
  /** Shown under the columns (SQLite lists the table's indexes there). */
  children?: ReactNode;
}

/** The structure editor of all three SQL playgrounds, for an existing table
 *  and for a new one. What differs per engine comes in through `dialect`. */
export function StructureDrawer(props: StructureDrawerProps) {
  const { state } = props;
  const current = useLastShown(state);
  if (!current) return null;
  return (
    <StructureDrawerContent
      // A fresh form starts with nothing touched and nothing expanded.
      key={current.initial.columns[0]?.id ?? "empty"}
      {...props}
      open={state !== null}
      state={current}
    />
  );
}

function StructureDrawerContent({
  open,
  dialect,
  state,
  onChange,
  validation,
  eyebrow,
  tables,
  getReferenceColumns,
  theme,
  onSubmit,
  onRequestClose,
  onDropTable,
  planSave,
  createSql,
  children,
}: Omit<StructureDrawerProps, "state"> & {
  open: boolean;
  state: ModifyDialogState;
}) {
  const isNew = state.originalName === "";
  const narrow = useMediaQuery(NARROW);
  const bodyRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set());
  const [showAll, setShowAll] = useState(false);
  const [showSql, setShowSql] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [pendingFocusId, setPendingFocusId] = useState<string | null>(null);

  const changes = useMemo(() => structureChanges(state), [state]);
  const regular = useMemo(
    () => state.columns.filter((c) => !c.generated),
    [state.columns],
  );
  const generated = useMemo(
    () => state.columns.filter((c) => c.generated !== null),
    [state.columns],
  );

  // A column that was only just added has no name yet. Saying so before the
  // reader has had a chance to type is noise, so it waits until they leave
  // the field or press Save. Every other problem shows as soon as it exists.
  const isUntouchedBlank = (id: string) =>
    !showAll &&
    !touched.has(id) &&
    state.columns.some((c) => c.id === id && !c.name.trim());
  const invalidIds = new Set(
    [...(validation?.invalidColumnIds ?? [])].filter(
      (id) => !isUntouchedBlank(id),
    ),
  );
  const blankIsShown = state.columns.some(
    (c) => !c.name.trim() && !isUntouchedBlank(c.id),
  );
  const errors = (validation?.errors ?? []).filter(
    (message) => message !== BLANK_NAME_ERROR || blankIsShown,
  );

  const setColumns = (columns: ModifyColumnDraft[]) =>
    onChange({ ...state, columns });
  const patchColumn = (id: string, patch: Partial<ModifyColumnDraft>) =>
    setColumns(state.columns.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const removeColumn = (id: string) =>
    setColumns(state.columns.filter((c) => c.id !== id));
  // Generated columns are shown apart, but keep their place in the table.
  const reorder = (next: ModifyColumnDraft[]) => {
    const queue = [...next];
    setColumns(state.columns.map((c) => (c.generated ? c : queue.shift()!)));
  };
  const addColumn = () => {
    const col = columnDraft({ type: dialect.newColumnType });
    setColumns([...state.columns, col]);
    setOpenId(col.id);
    setPendingFocusId(col.id);
  };

  useEffect(() => {
    if (!pendingFocusId) return;
    const input = bodyRef.current?.querySelector<HTMLElement>(
      `[data-col-id="${pendingFocusId}"]`,
    );
    if (!input) return;
    input.focus();
    setPendingFocusId(null);
  }, [pendingFocusId]);

  const submit = () => {
    if (validation && !validation.isValid) {
      setShowAll(true);
      const [firstId] = validation.invalidColumnIds;
      if (firstId) {
        setOpenId(firstId);
        setPendingFocusId(firstId);
      } else {
        nameRef.current?.focus();
      }
      return;
    }
    onSubmit();
  };

  const canSubmit = isNew || changes.count > 0;
  const canShowSql = Boolean(planSave) && changes.count > 0;
  const sqlToggle = canShowSql && (
    <button
      type="button"
      className="sql-drawer-btn is-muted"
      aria-expanded={showSql}
      onClick={() => setShowSql((prev) => !prev)}
    >
      <Code size={15} aria-hidden="true" />
      {showSql ? "Hide SQL" : "Show SQL"}
    </button>
  );

  const columnProps = {
    dialect,
    columns: regular,
    onPatch: patchColumn,
    onRemove: removeColumn,
    onReorder: reorder,
    onNameBlur: (id: string) => setTouched((prev) => new Set([...prev, id])),
    canReorder: (isNew || dialect.canReorderExisting) && regular.length > 1,
    // Everything in a new table is new; marking every row says nothing.
    changedIds: isNew ? new Set<string>() : changes.changedIds,
    invalidIds,
    tables,
    getReferenceColumns,
  };

  return (
    <SideDrawer
      open={open}
      onOpenChange={(next) => {
        if (!next) onRequestClose();
      }}
      size="table"
      eyebrow={eyebrow}
      title={
        <input
          ref={nameRef}
          className="sql-drawer-title-input"
          value={state.newName}
          onChange={(e) => onChange({ ...state, newName: e.target.value })}
          onFocus={(e) => {
            if (isNew) e.currentTarget.select();
          }}
          placeholder="table_name"
          aria-label="Table name"
          aria-invalid={state.newName.trim() === "" || undefined}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
        />
      }
      // A new table starts at its name. An existing one is opened to be read
      // as often as edited, so nothing in it takes the keyboard.
      initialFocus={isNew ? nameRef : bodyRef}
      footer={
        <>
          {onDropTable && (
            <button
              type="button"
              className="sql-drawer-btn is-danger"
              onClick={onDropTable}
            >
              <Trash2 size={15} aria-hidden="true" />
              Drop table
            </button>
          )}
          <span className="sql-drawer-spacer" />
          {!narrow && sqlToggle}
          <button
            type="button"
            className="sql-drawer-btn sql-drawer-cancel"
            onClick={onRequestClose}
          >
            <X size={15} aria-hidden="true" />
            Cancel
          </button>
          <button
            type="button"
            className="sql-drawer-btn is-primary"
            onClick={submit}
            disabled={!canSubmit}
          >
            {isNew ? <Plus size={15} aria-hidden="true" /> : <Save size={15} aria-hidden="true" />}
            {isNew
              ? "Create table"
              : changes.count === 0
                ? "Save"
                : `Save ${changes.count} ${changes.count === 1 ? "change" : "changes"}`}
          </button>
        </>
      }
    >
      <div className="sql-structure" ref={bodyRef} tabIndex={-1}>
        {narrow ? (
          <StructureList
            {...columnProps}
            openId={openId}
            onOpenChange={setOpenId}
          />
        ) : (
          regular.length > 0 && <StructureTable {...columnProps} />
        )}
        <button
          type="button"
          className="sql-drawer-btn is-ink sql-structure-add"
          onClick={addColumn}
        >
          <Plus size={16} aria-hidden="true" /> Add column
        </button>

        {errors.length > 0 && (
          <div className="sql-drawer-errors" role="alert">
            {errors.map((message) => (
              <p key={message}>{message}</p>
            ))}
          </div>
        )}

        {generated.map((col) => (
          <GeneratedColumn
            key={col.id}
            col={col}
            dialect={dialect}
            theme={theme}
            changed={changes.changedIds.has(col.id)}
            onPatch={(patch) => patchColumn(col.id, patch)}
            onRemove={() => removeColumn(col.id)}
          />
        ))}

        {children}

        {createSql !== undefined && (
          <SqlSection title="SQL preview" sql={createSql} />
        )}
        {narrow && sqlToggle}
        {canShowSql && showSql && planSave && (
          <SavePlan
            state={state}
            valid={validation?.isValid ?? true}
            planSave={planSave}
          />
        )}
      </div>
    </SideDrawer>
  );
}

/** A generated column. It takes its value from an expression, so none of the
 *  table's constraint columns apply to it: a line for what it is, and the
 *  expression to edit. */
function GeneratedColumn({
  col,
  dialect,
  theme,
  changed,
  onPatch,
  onRemove,
}: {
  col: ModifyColumnDraft;
  dialect: StructureDialect;
  theme: string;
  changed: boolean;
  onPatch: (patch: Partial<ModifyColumnDraft>) => void;
  onRemove: () => void;
}) {
  const gen = col.generated!;
  return (
    <section className="sql-structure-generated">
      <header>
        {changed && (
          <span className="sql-structure-dot" role="img" aria-label="Changed" />
        )}
        <span className="is-name">{col.name}</span>
        <span className="is-type">{col.type}</span>
        {dialect.generatedStorage.length > 1 ? (
          <label className="sql-structure-storage">
            generated,
            <select
              value={gen.storageType}
              onChange={(e) =>
                onPatch({
                  generated: {
                    ...gen,
                    storageType: e.target.value as "VIRTUAL" | "STORED",
                  },
                })
              }
              aria-label={`Storage of ${col.name}`}
            >
              {dialect.generatedStorage.map((kind) => (
                <option key={kind} value={kind}>
                  {kind.toLowerCase()}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <span>generated, {gen.storageType.toLowerCase()}</span>
        )}
        <button
          type="button"
          className="sql-structure-remove sql-structure-quiet"
          onClick={onRemove}
          aria-label={`Remove ${col.name}`}
          title="Remove column"
        >
          <Trash2 size={14} aria-hidden="true" />
        </button>
      </header>
      <GenExprEditor
        value={gen.expression}
        onChange={(expression) => onPatch({ generated: { ...gen, expression } })}
        placeholder="price * quantity"
        ariaLabel={`Expression for ${col.name}`}
        isPostgres={dialect.id !== "sqlite"}
        theme={theme}
      />
    </section>
  );
}

function SqlSection({
  title,
  sql,
  error,
}: {
  title: string;
  sql?: string;
  error?: string;
}) {
  return (
    <section className="sql-structure-sql">
      <h3>{title}</h3>
      {error ? (
        <p className="sql-drawer-errors" role="alert">
          {error}
        </p>
      ) : (
        <pre className="sql-drawer-code">{sql}</pre>
      )}
    </section>
  );
}

/** The statements a save would run, read back from the engine rather than
 *  described here, so what is shown is what happens. */
function SavePlan({
  state,
  valid,
  planSave,
}: {
  state: ModifyDialogState;
  valid: boolean;
  planSave: (state: ModifyDialogState) => Promise<string[]>;
}) {
  const [plan, setPlan] = useState<{ sql?: string; error?: string }>({});
  const sectionRef = useRef<HTMLDivElement>(null);
  const planRef = useRef(planSave);
  useEffect(() => {
    planRef.current = planSave;
  });
  // The button that opens this sits in the footer, and the statements go
  // below everything else: on a long table that is off the screen.
  const ready = plan.sql !== undefined || plan.error !== undefined;
  useEffect(() => {
    if (ready) sectionRef.current?.scrollIntoView({ block: "start" });
  }, [ready]);
  useEffect(() => {
    if (!valid) return;
    let cancelled = false;
    // Asked again after each edit, but not after each keystroke.
    const timer = setTimeout(() => {
      planRef.current(state).then(
        (statements) => {
          if (!cancelled) {
            setPlan({
              sql:
                statements.length > 0
                  ? statements.map((s) => `${s};`).join("\n")
                  : "-- Nothing changes in the database.",
            });
          }
        },
        (err: unknown) => {
          if (!cancelled) {
            setPlan({ error: err instanceof Error ? err.message : String(err) });
          }
        },
      );
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [state, valid]);

  return (
    <div ref={sectionRef}>
      <SqlSection
        title="Saving runs"
        sql={valid ? (plan.sql ?? "") : "-- Fix the problems above first."}
        error={valid ? plan.error : undefined}
      />
    </div>
  );
}
