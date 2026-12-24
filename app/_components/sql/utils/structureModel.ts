// The structure editor's model: what one column of the form is, how the three
// engines differ, and what counts as a change.
//
// All three SQL playgrounds share one structure drawer. Everything about it
// that depends on the engine is a field of `StructureDialect` here, so the
// drawer itself never asks which database it is editing. Pure data and pure
// functions; the SQL that a save runs belongs to each engine module.

import type {
  ColumnSpec,
  ForeignKeyInfo,
  TableColumnInfo,
} from "../../runtime/sqlite";
import type { ModifyColumnDraft, ModifyDialogState } from "../types";
import { COLUMN_TYPES, FK_ACTIONS } from "../constants";
import type { ColumnTypeGroup } from "./columnTypeSelector";

export type StructureHeading =
  | "type"
  | "primary"
  | "notNull"
  | "unique"
  | "identity"
  | "default"
  | "references";

export interface IdentityState {
  checked: boolean;
  disabled: boolean;
  /** Why the box cannot be changed, shown as its tooltip. */
  reason?: string;
}

export interface StructureDialect {
  id: "sqlite" | "postgres" | "duckdb";
  /** How the engine is named in a message. */
  label: string;
  typeGroups: readonly ColumnTypeGroup[];
  typePlaceholder: string;
  /** Whether typed text that is not a listed type is acceptable as one. */
  isValidType: (type: string) => boolean;
  /** Type a new column starts with. */
  newColumnType: string;
  /** Heading of the auto-numbering column. */
  identityLabel: string;
  identity: (col: ModifyColumnDraft) => IdentityState;
  /** Whether a save can move a column that already exists. Postgres cannot,
   *  so its rows have no drag handle: a move that silently does nothing is
   *  worse than none. New tables can be ordered freely everywhere. */
  canReorderExisting: boolean;
  /** Storage kinds a generated column can be switched between. */
  generatedStorage: readonly ("VIRTUAL" | "STORED")[];
  help: Record<StructureHeading, string>;
}

const COMMON_HELP = {
  primary: "Identifies each row. Tick several columns for a composite key.",
  notNull: "Every row needs a value in this column.",
  unique: "No two rows can have the same value in this column.",
  default:
    "Used when a row is added without a value. Written as SQL, so quote text: 'open'.",
  references:
    "A foreign key: the column in another table that this one has to match.",
} as const;

// ─── SQLite ───────────────────────────────────────────────────────────

/** SQLite takes nearly any words as a declared type; this only keeps out
 *  text that would break the CREATE statement (quotes, semicolons, commas
 *  outside a length). */
const SQLITE_TYPE =
  /^[A-Za-z_][A-Za-z0-9_]*(?:\s+[A-Za-z_][A-Za-z0-9_]*)*(?:\s*\(\s*\d+\s*(?:,\s*\d+\s*)?\))?$/;

export const SQLITE_STRUCTURE: StructureDialect = {
  id: "sqlite",
  label: "SQLite",
  typeGroups: [{ label: "", types: COLUMN_TYPES }],
  typePlaceholder: "e.g. TEXT",
  isValidType: (type) => SQLITE_TYPE.test(type.trim()),
  newColumnType: "TEXT",
  identityLabel: "Auto-increment",
  identity: (col) => {
    const allowed = col.primaryKey && /^integer$/i.test(col.type.trim());
    return {
      checked: col.autoIncrement,
      disabled: !allowed && !col.autoIncrement,
      reason: allowed
        ? undefined
        : "Only an INTEGER primary key can auto-increment.",
    };
  },
  canReorderExisting: true,
  generatedStorage: ["VIRTUAL", "STORED"],
  help: {
    ...COMMON_HELP,
    type: "What the column is declared to hold, such as INTEGER, TEXT, REAL or BLOB.",
    identity:
      "SQLite numbers each new row and never reuses a number. Needs an INTEGER primary key.",
  },
};

// ─── PostgreSQL ───────────────────────────────────────────────────────

const PG_SERIAL_TYPES = new Set(["serial", "bigserial", "smallserial"]);
const PG_IDENTITY_TYPE =
  /^(smallint|integer|int|bigint|int2|int4|int8|smallserial|serial|bigserial)$/i;
// Common PostgreSQL type text, including multi-word types, parameterized
// types such as varchar(255), and array suffixes.
const PG_TYPE =
  /^[A-Za-z_][A-Za-z0-9_]*(?:\s+[A-Za-z_][A-Za-z0-9_]*)*(?:\s*\([^()]*\))?(?:\s+[A-Za-z_][A-Za-z0-9_]*)*(?:\s*\[\s*\])*$/;

export function isPgSerialType(type: string): boolean {
  return PG_SERIAL_TYPES.has(type.trim().toLowerCase());
}

export const POSTGRES_STRUCTURE: StructureDialect = {
  id: "postgres",
  label: "PostgreSQL",
  typeGroups: [
    {
      label: "Numbers",
      types: [
        "smallint",
        "integer",
        "bigint",
        "serial",
        "bigserial",
        "numeric",
        "decimal",
        "real",
        "double precision",
      ],
    },
    {
      label: "Text",
      types: ["text", "varchar", "varchar(255)", "char", "char(1)"],
    },
    { label: "Boolean / identifiers", types: ["boolean", "uuid"] },
    { label: "JSON", types: ["json", "jsonb"] },
    {
      label: "Date / time",
      types: ["date", "time", "timestamp", "timestamptz", "interval"],
    },
    { label: "Binary", types: ["bytea"] },
    {
      label: "Arrays / extensions",
      types: ["text[]", "integer[]", "uuid[]", "geometry", "geography"],
    },
  ],
  typePlaceholder: "e.g. varchar(255)",
  isValidType: (type) => PG_TYPE.test(type.trim()),
  newColumnType: "text",
  identityLabel: "Identity",
  identity: (col) => {
    if (isPgSerialType(col.type)) {
      return {
        checked: true,
        disabled: true,
        reason: "A serial column always numbers itself.",
      };
    }
    const allowed = PG_IDENTITY_TYPE.test(col.type.trim());
    return {
      checked: col.autoIncrement,
      disabled: !allowed && !col.autoIncrement,
      reason: allowed ? undefined : "Only an integer column can number itself.",
    };
  },
  canReorderExisting: false,
  generatedStorage: [],
  help: {
    ...COMMON_HELP,
    type: "What the column holds. Pick one or type your own, such as numeric(10,2).",
    identity: "PostgreSQL numbers each new row that does not bring its own value.",
  },
};

// ─── DuckDB ───────────────────────────────────────────────────────────

// DuckDB has no serial pseudo-types and no working IDENTITY clause (it
// parses `GENERATED BY DEFAULT AS IDENTITY` and then fails with "Constraint
// not implemented!"). The form's "Identity" box therefore means a sequence
// plus a `nextval` default, which the engine sets up on any integer-family
// type and which the catalog reports back as that default.
const DUCKDB_IDENTITY_TYPE =
  /^(tinyint|smallint|integer|int|bigint|hugeint|utinyint|usmallint|uinteger|ubigint)$/i;
// Parameterized types (`DECIMAL(10,2)`), array suffixes (`INTEGER[]`), and
// nested types (`STRUCT(...)`, `MAP(K, V)`, `LIST(T)`).
const DUCKDB_TYPE =
  /^[A-Za-z_][A-Za-z0-9_]*(?:\s+[A-Za-z_][A-Za-z0-9_]*)*(?:\s*\([^()]*(?:\([^()]*\)[^()]*)*\))?(?:\s*\[\s*\])*$/;

export const DUCKDB_STRUCTURE: StructureDialect = {
  id: "duckdb",
  label: "DuckDB",
  typeGroups: [
    {
      label: "Numbers",
      types: [
        "TINYINT",
        "SMALLINT",
        "INTEGER",
        "BIGINT",
        "HUGEINT",
        "UTINYINT",
        "USMALLINT",
        "UINTEGER",
        "UBIGINT",
        "DECIMAL(18,3)",
        "REAL",
        "DOUBLE",
      ],
    },
    { label: "Text", types: ["VARCHAR", "VARCHAR(255)", "TEXT", "CHAR(1)"] },
    { label: "Boolean / identifiers", types: ["BOOLEAN", "UUID"] },
    { label: "JSON", types: ["JSON"] },
    {
      label: "Date / time",
      types: ["DATE", "TIME", "TIMESTAMP", "TIMESTAMPTZ", "INTERVAL"],
    },
    { label: "Binary", types: ["BLOB"] },
    {
      label: "Nested",
      // The field still accepts arbitrary composite expressions like
      // `STRUCT(name VARCHAR, value DOUBLE)`.
      types: ["INTEGER[]", "VARCHAR[]", "MAP(VARCHAR, INTEGER)"],
    },
  ],
  typePlaceholder: "e.g. VARCHAR(255)",
  isValidType: (type) => DUCKDB_TYPE.test(type.trim()),
  newColumnType: "VARCHAR",
  identityLabel: "Identity",
  // Only an eligibility test on the type: it says nothing about whether the
  // column *is* auto-numbered. It used to be read that way, which ticked the
  // box on every INTEGER column and could not be unticked.
  identity: (col) => {
    const allowed = DUCKDB_IDENTITY_TYPE.test(col.type.trim());
    return {
      checked: col.autoIncrement,
      disabled: !allowed && !col.autoIncrement,
      reason: allowed ? undefined : "Only an integer column can number itself.",
    };
  },
  canReorderExisting: true,
  generatedStorage: [],
  help: {
    ...COMMON_HELP,
    type: "What the column holds. Pick one or type your own, such as DECIMAL(10,2).",
    identity:
      "Numbers each new row that does not bring its own value, from a sequence made for the column.",
  },
};

// ─── Columns ──────────────────────────────────────────────────────────

let draftCounter = 0;
export function newColumnDraftId(): string {
  draftCounter += 1;
  return `col_${draftCounter}`;
}

/** A column for the form, blank except for what `patch` sets. */
export function columnDraft(
  patch: Partial<ModifyColumnDraft> & Pick<ModifyColumnDraft, "type">,
): ModifyColumnDraft {
  return {
    id: newColumnDraftId(),
    originalName: null,
    name: "",
    notNull: false,
    primaryKey: false,
    autoIncrement: false,
    unique: false,
    defaultValue: "",
    fkTable: "",
    fkColumn: "",
    fkOnDelete: "NO ACTION",
    fkOnUpdate: "NO ACTION",
    generated: null,
    ...patch,
  };
}

export function normalizeFkAction(action: string | undefined | null): string {
  const normalized = (action || "NO ACTION").trim().toUpperCase();
  return (FK_ACTIONS as readonly string[]).includes(normalized)
    ? normalized
    : "NO ACTION";
}

/** The form for a table as the catalog describes it. */
export function structureStateFrom(
  table: string,
  columns: readonly TableColumnInfo[],
  foreignKeys: readonly ForeignKeyInfo[],
  isAutoIncrement: (column: TableColumnInfo) => boolean,
): ModifyDialogState {
  // The form shows one reference per column. A key over several columns is
  // not that, and saving leaves it alone.
  const fkByColumn = new Map(
    foreignKeys.filter((fk) => !fk.composite).map((fk) => [fk.from, fk]),
  );
  const drafts = columns.map((c) => {
    const fk = fkByColumn.get(c.name);
    const autoIncrement = isAutoIncrement(c);
    return columnDraft({
      originalName: c.name,
      name: c.name,
      type: c.type,
      notNull: c.notNull,
      primaryKey: c.pk > 0,
      autoIncrement,
      unique: c.unique === true,
      // An auto-numbered column's default is the sequence behind it.
      defaultValue: autoIncrement ? "" : (c.defaultValue ?? ""),
      fkTable: fk?.table ?? "",
      fkColumn: fk?.to ?? "",
      fkOnDelete: normalizeFkAction(fk?.onDelete),
      fkOnUpdate: normalizeFkAction(fk?.onUpdate),
      // Trimmed, or an expression the catalog prints with a leading line
      // break opens with a blank first line.
      generated: c.generated
        ? { ...c.generated, expression: c.generated.expression.trim() }
        : null,
    });
  });
  return {
    originalName: table,
    newName: table,
    columns: drafts,
    initial: { newName: table, columns: drafts },
  };
}

/** A type change, plus what it implies: a column that can no longer be
 *  auto-numbered stops being. */
export function withType(
  dialect: StructureDialect,
  col: ModifyColumnDraft,
  type: string,
): Partial<ModifyColumnDraft> {
  if (!col.autoIncrement) return { type };
  const next = dialect.identity({ ...col, type, autoIncrement: false });
  return next.disabled && !next.checked ? { type, autoIncrement: false } : { type };
}

/** The primary-key box, plus what it implies: SQLite's AUTOINCREMENT exists
 *  only on a primary key. */
export function withPrimaryKey(
  dialect: StructureDialect,
  col: ModifyColumnDraft,
  primaryKey: boolean,
): Partial<ModifyColumnDraft> {
  return !primaryKey && dialect.id === "sqlite" && col.autoIncrement
    ? { primaryKey, autoIncrement: false }
    : { primaryKey };
}

/** Columns another table can reference, best candidates first. A foreign key
 *  needs a primary-key or UNIQUE target, so when the engine reports which
 *  those are, the rest are left out: offering them only leads to "there is
 *  no unique constraint matching the given keys" at save time. */
export function referenceTargets(
  columns: readonly TableColumnInfo[],
): string[] {
  const keys = columns.filter((c) => c.pk > 0);
  const uniques = columns.filter((c) => c.pk <= 0 && c.unique === true);
  const eligible = [...keys, ...uniques];
  return (eligible.length > 0 ? eligible : columns).map((c) => c.name);
}

/** The form's columns as the engine's `ColumnSpec`s. Shared by the submit
 *  and every preview, so the statement shown is the statement run. */
export function structureColumnSpecs(
  dialect: StructureDialect,
  columns: readonly ModifyColumnDraft[],
): ColumnSpec[] {
  return columns.map((col) => ({
    name: col.name.trim(),
    type: col.type.trim(),
    notNull: col.notNull,
    primaryKey: col.primaryKey,
    unique: col.unique,
    autoIncrement: dialect.identity(col).checked,
    defaultValue: col.defaultValue.trim() || undefined,
    foreignKey:
      col.fkTable && col.fkColumn
        ? {
            table: col.fkTable,
            column: col.fkColumn,
            onDelete: normalizeFkAction(col.fkOnDelete),
            onUpdate: normalizeFkAction(col.fkOnUpdate),
          }
        : undefined,
    originalName: col.originalName ?? undefined,
    generated: col.generated
      ? {
          expression: col.generated.expression.trim(),
          storageType: col.generated.storageType,
        }
      : undefined,
  }));
}

// ─── Changes ──────────────────────────────────────────────────────────

function columnSignature(c: ModifyColumnDraft): string {
  return JSON.stringify([
    c.name.trim(),
    c.type.trim(),
    c.notNull,
    c.primaryKey,
    c.autoIncrement,
    c.unique,
    c.defaultValue.trim(),
    c.fkTable,
    c.fkColumn,
    normalizeFkAction(c.fkOnDelete),
    normalizeFkAction(c.fkOnUpdate),
    c.generated
      ? [c.generated.expression.trim(), c.generated.storageType]
      : null,
  ]);
}

export interface StructureChanges {
  /** Ids of columns that were added or differ from how the form opened. */
  changedIds: Set<string>;
  /** One per column added, removed or edited, one for a new table name, one
   *  for a new order. What the Save button counts. */
  count: number;
}

/** What differs between the form now and the form as it opened. */
export function structureChanges(
  state: Pick<ModifyDialogState, "newName" | "columns" | "initial">,
): StructureChanges {
  const before = new Map(state.initial.columns.map((c) => [c.id, c]));
  const changedIds = new Set<string>();
  const kept: string[] = [];
  for (const col of state.columns) {
    const was = before.get(col.id);
    if (!was || columnSignature(was) !== columnSignature(col)) {
      changedIds.add(col.id);
    }
    if (was) kept.push(col.id);
  }
  const keptSet = new Set(kept);
  const oldOrder = state.initial.columns
    .map((c) => c.id)
    .filter((id) => keptSet.has(id));
  const removed = state.initial.columns.length - oldOrder.length;
  const renamed = state.newName.trim() !== state.initial.newName.trim();
  const reordered = oldOrder.some((id, i) => kept[i] !== id);
  return {
    changedIds,
    count: changedIds.size + removed + Number(renamed) + Number(reordered),
  };
}

export function isStructureDirty(state: ModifyDialogState | null): boolean {
  return state !== null && structureChanges(state).count > 0;
}

// ─── In words ─────────────────────────────────────────────────────────

/** A column's constraints as one line: "Primary, not null, default 0". The
 *  phone layout shows this in place of the table's check columns. */
export function columnSummary(
  dialect: StructureDialect,
  col: ModifyColumnDraft,
): string {
  const parts: string[] = [];
  if (col.primaryKey) parts.push("primary");
  if (col.notNull) parts.push("not null");
  if (col.unique) parts.push("unique");
  if (dialect.identity(col).checked) {
    parts.push(dialect.identityLabel.toLowerCase());
  } else if (col.defaultValue.trim()) {
    parts.push(`default ${col.defaultValue.trim()}`);
  }
  if (col.fkTable) {
    parts.push(`references ${col.fkTable}${col.fkColumn ? `.${col.fkColumn}` : ""}`);
  }
  const line = parts.join(", ");
  return line.charAt(0).toUpperCase() + line.slice(1);
}
