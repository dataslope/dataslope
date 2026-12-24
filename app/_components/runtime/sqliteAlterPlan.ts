// Plans the statements that take a SQLite table from its current shape to the
// one the structure editor describes.
//
// SQLite's ALTER TABLE can rename and append; every other change means
// building a new table and copying the rows. The editor used to do that for
// every save, rendering the new table from its own form, so whatever the form
// does not show was lost without a word: collations, STRICT and WITHOUT
// ROWID, foreign keys over several columns, the auto-increment counter. And a
// rename was a search-and-replace through the text of every view and trigger,
// which also hit same-named columns of other tables and missed the foreign
// keys other tables held against this one.
//
// So the plan has two halves. Renames are SQLite's own ALTER statements,
// which rewrite every reference correctly. If anything else changed, the new
// table is the *current* CREATE statement with only the edited clauses
// replaced.
//
// Pure on purpose: the engine reads the catalog, this turns descriptions into
// SQL, and `__tests__/sqliteStructureSave.test.ts` runs the result.

import type {
  ColumnSpec,
  ForeignKeyInfo,
  TableColumnInfo,
  TableRebuildSpec,
} from "./sqlite-core";
import {
  isParenthesized,
  renameIdentifiers,
  type ColumnClause,
  type ColumnClauseKind,
  type ParsedColumn,
  type ParsedCreateTable,
  type ParsedTableConstraint,
} from "../sql/utils/createTableSql";

export interface SqliteCurrentTable {
  name: string;
  columns: readonly TableColumnInfo[];
  /** Including the members of keys over several columns. */
  foreignKeys: readonly ForeignKeyInfo[];
  /** The primary key is declared AUTOINCREMENT. */
  autoIncrement: boolean;
}

/** What the catalog says once the renames have run. */
export interface SqliteRenamedTable {
  definition: ParsedCreateTable;
  indexes: readonly string[];
  /** Triggers on this table; dropping the table drops them. */
  triggers: readonly string[];
  /** `sqlite_sequence` holds a counter for the table. */
  hasSequence: boolean;
}

const quoteIdent = (name: string) => `"${name.replace(/"/g, '""')}"`;
const key = (name: string) => name.toLowerCase();

const FK_ACTIONS = ["RESTRICT", "SET NULL", "SET DEFAULT", "CASCADE"];

// The comma is for a precision and scale, as in DECIMAL(10,2). It is only
// allowed inside the parentheses, where it cannot start another column.
const SAFE_TYPE =
  /^[A-Za-z_][A-Za-z0-9_ ]*(?:\([A-Za-z0-9_ ,+-]*\)[A-Za-z0-9_ ]*)?$/;

function typeText(col: ColumnSpec): string {
  const type = (col.type ?? "").trim();
  if (type && !SAFE_TYPE.test(type)) {
    throw new Error(`"${type}" is not a valid type for column "${col.name}".`);
  }
  return type;
}

const LITERAL =
  /^(?:[+-]?\s*(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[+-]?0x[0-9a-f]+|x?'(?:[^']|'')*'|"(?:[^"]|"")*")$/i;
const BARE_WORD = /^[A-Za-z_]\w*$/;

/** The `DEFAULT` clause for a value typed into the form. SQLite wants an
 *  expression in parentheses, and its catalog reports one without them, so
 *  `datetime('now')` read back and written out as it stands is a syntax
 *  error. */
export function sqliteDefaultClause(value: string): string {
  const text = value.trim();
  return LITERAL.test(text) || BARE_WORD.test(text) || isParenthesized(text)
    ? `DEFAULT ${text}`
    : `DEFAULT (${text})`;
}

function referencesClause(fk: NonNullable<ColumnSpec["foreignKey"]>): string {
  const action = (on: string, value: string | undefined) => {
    const normalized = (value ?? "").trim().toUpperCase();
    return FK_ACTIONS.includes(normalized) ? ` ${on} ${normalized}` : "";
  };
  return (
    `REFERENCES ${quoteIdent(fk.table)}(${quoteIdent(fk.column)})` +
    action("ON DELETE", fk.onDelete) +
    action("ON UPDATE", fk.onUpdate)
  );
}

const generatedClause = (generated: NonNullable<ColumnSpec["generated"]>) =>
  `GENERATED ALWAYS AS (${generated.expression}) ${generated.storageType === "STORED" ? "STORED" : "VIRTUAL"}`;

/** Definition of a column the table does not have yet, without its key. */
function newColumn(col: ColumnSpec): ParsedColumn {
  const clauses: ColumnClause[] = [];
  const add = (kind: ColumnClauseKind, text: string) =>
    clauses.push({ kind, text });
  if (col.generated) {
    add("generated", generatedClause(col.generated));
  } else {
    if (col.notNull) add("not null", "NOT NULL");
    if (col.unique) add("unique", "UNIQUE");
    if (col.defaultValue?.trim()) {
      add("default", sqliteDefaultClause(col.defaultValue));
    }
    if (col.foreignKey?.table && col.foreignKey.column) {
      add("references", referencesClause(col.foreignKey));
    }
  }
  return { name: col.name, type: typeText(col), clauses };
}

const renderColumn = (col: ParsedColumn) =>
  [quoteIdent(col.name), col.type, ...col.clauses.map((c) => c.text)]
    .filter(Boolean)
    .join(" ");

// ─── What changed ─────────────────────────────────────────────────────

type ColumnEdit =
  | "type"
  | "not null"
  | "unique"
  | "default"
  | "references"
  | "generated";

const fkAction = (action: string | undefined) => {
  const normalized = (action ?? "").trim().toUpperCase();
  return FK_ACTIONS.includes(normalized) ? normalized : "NO ACTION";
};

function sameReference(
  was: ForeignKeyInfo | undefined,
  want: ColumnSpec["foreignKey"],
): boolean {
  const wanted = want?.table && want.column ? want : undefined;
  // A key whose target column cannot be worked out (its table is missing)
  // cannot be shown in the form, so its absence there says nothing.
  if (!was || !was.to) return !wanted;
  return (
    wanted !== undefined &&
    was.table === wanted.table &&
    was.to === wanted.column &&
    fkAction(was.onDelete) === fkAction(wanted.onDelete) &&
    fkAction(was.onUpdate) === fkAction(wanted.onUpdate)
  );
}

function columnEdits(
  was: TableColumnInfo,
  fk: ForeignKeyInfo | undefined,
  col: ColumnSpec,
): Set<ColumnEdit> {
  const edits = new Set<ColumnEdit>();
  if ((col.type ?? "").trim() !== was.type.trim()) edits.add("type");
  if (was.generated || col.generated) {
    if (
      was.generated?.expression.trim() !== col.generated?.expression.trim() ||
      was.generated?.storageType !== col.generated?.storageType
    ) {
      edits.add("generated");
    }
    return edits;
  }
  if (Boolean(col.notNull) !== was.notNull) edits.add("not null");
  if (Boolean(col.unique) !== (was.unique === true)) edits.add("unique");
  if ((col.defaultValue ?? "").trim() !== (was.defaultValue ?? "").trim()) {
    edits.add("default");
  }
  if (!sameReference(fk, col.foreignKey)) edits.add("references");
  return edits;
}

// ─── Renames ──────────────────────────────────────────────────────────

export interface SqliteRenamePlan {
  statements: string[];
  /** The name each current column has once they have run. Dropped columns are
   *  in it too: one gets a stopover name when another column takes its. */
  liveNames: Map<string, string>;
}

export function planSqliteRenames(
  current: SqliteCurrentTable,
  spec: TableRebuildSpec,
): SqliteRenamePlan {
  const statements: string[] = [];
  const table = quoteIdent(current.name);
  const target = new Map(
    spec.columns.flatMap((c) =>
      c.originalName ? [[c.originalName, c.name] as const] : [],
    ),
  );
  const wantedNames = new Set(spec.columns.map((c) => key(c.name)));
  const liveNames = new Map(current.columns.map((c) => [c.name, c.name]));
  const taken = new Set([
    ...wantedNames,
    ...current.columns.map((c) => key(c.name)),
  ]);
  const rename = (column: string, to: string) => {
    statements.push(
      `ALTER TABLE ${table} RENAME COLUMN ${quoteIdent(liveNames.get(column)!)} TO ${quoteIdent(to)}`,
    );
    liveNames.set(column, to);
  };

  // A name still in use by another column has to be freed first, which is
  // also how two columns swap names.
  const wantedBy = new Map([...target].map(([from, to]) => [key(to), from]));
  for (const { name } of current.columns) {
    const claimant = wantedBy.get(key(name)) ??
      (wantedNames.has(key(name)) ? "" : undefined);
    const moves = target.has(name) && target.get(name) !== name;
    const goes = !target.has(name);
    if (claimant === undefined || claimant === name || !(moves || goes)) continue;
    let stopover = `${name}__old`;
    while (taken.has(key(stopover))) stopover += "_";
    taken.add(key(stopover));
    rename(name, stopover);
  }
  for (const [from, to] of target) {
    if (liveNames.has(from) && liveNames.get(from) !== to) rename(from, to);
  }

  const newName = spec.newName;
  if (newName !== current.name) {
    let from = table;
    if (key(newName) === key(current.name)) {
      // SQLite compares table names without case, so `users` to `Users`
      // reads as a table that already exists.
      const stopover = quoteIdent(`${newName}__old`);
      statements.push(`ALTER TABLE ${from} RENAME TO ${stopover}`);
      from = stopover;
    }
    statements.push(`ALTER TABLE ${from} RENAME TO ${quoteIdent(newName)}`);
  }
  return { statements, liveNames };
}

// ─── Everything else ──────────────────────────────────────────────────

export interface SqliteChangePlan {
  statements: string[];
  /** The statements replace the table rather than alter it. */
  rebuilds: boolean;
  /** Working name of the replacement, for error messages. */
  workingName: string;
}

export function planSqliteChanges(input: {
  current: SqliteCurrentTable;
  renamed: SqliteRenamedTable;
  liveNames: ReadonlyMap<string, string>;
  spec: TableRebuildSpec;
  /** Every table, view and index name, for picking a free working name. */
  takenNames: readonly string[];
  /** Whether a piece of SQL names an identifier. */
  mentions: (sql: string, identifier: string) => boolean;
}): SqliteChangePlan {
  const { current, renamed, liveNames, spec, mentions } = input;
  const { definition } = renamed;
  const table = quoteIdent(spec.newName);
  const wasByName = new Map(current.columns.map((c) => [c.name, c]));
  const fkByColumn = new Map(
    current.foreignKeys.filter((fk) => !fk.composite).map((fk) => [fk.from, fk]),
  );
  const parsedByName = new Map(
    definition.columns.map((c) => [key(c.name), c]),
  );

  const kept = spec.columns.flatMap((col) => {
    const was = col.originalName ? wasByName.get(col.originalName) : undefined;
    return was
      ? [{ col, was, edits: columnEdits(was, fkByColumn.get(was.name), col) }]
      : [];
  });
  const keptNames = new Set(kept.map(({ was }) => was.name));
  const added = spec.columns.filter(
    (col) => !col.originalName || !wasByName.has(col.originalName),
  );
  const dropped = current.columns.filter((c) => !keptNames.has(c.name));

  const keyNames = (names: string[]) => names.map(key).sort().join("\u0000");
  const wantedKey = spec.columns.filter((c) => c.primaryKey);
  const wantsAutoIncrement = wantedKey.some((c) => c.autoIncrement);
  const keyChanged =
    keyNames(
      current.columns.filter((c) => c.pk > 0).map((c) => liveNames.get(c.name)!),
    ) !== keyNames(wantedKey.map((c) => c.name)) ||
    current.autoIncrement !== wantsAutoIncrement;

  const currentOrder = current.columns.filter((c) => keptNames.has(c.name));
  const existingUntouched =
    !keyChanged &&
    dropped.length === 0 &&
    kept.every(
      ({ was, edits }, i) => edits.size === 0 && currentOrder[i] === was,
    );
  const appended = spec.columns
    .slice(0, kept.length)
    .every((col, i) => col === kept[i].col);

  if (existingUntouched && added.length === 0) {
    return { statements: [], rebuilds: false, workingName: "" };
  }
  // What ADD COLUMN takes: no key, no UNIQUE, nothing that has to be computed
  // for the rows already there.
  const canAppend = (col: ColumnSpec) => {
    const value = (col.defaultValue ?? "").trim();
    if (col.generated) return col.generated.storageType !== "STORED";
    return (
      !col.primaryKey &&
      !col.unique &&
      (value === "" || LITERAL.test(value)) &&
      (!col.notNull || value !== "") &&
      !(col.foreignKey?.table && value !== "")
    );
  };
  if (existingUntouched && appended && added.every(canAppend)) {
    return {
      statements: added.map(
        (col) =>
          `ALTER TABLE ${table} ADD COLUMN ${renderColumn(newColumn(col))}`,
      ),
      rebuilds: false,
      workingName: "",
    };
  }

  // ── The new table ──
  const originalOf = new Map([...liveNames].map(([from, to]) => [key(to), from]));
  const droppedLive = dropped.map((c) => liveNames.get(c.name)!);
  const isDropped = (name: string) =>
    droppedLive.some((other) => key(other) === key(name));
  const refuseIfNeeded = (expression: string) => {
    const blocker = droppedLive.find((name) => mentions(expression, name));
    if (blocker === undefined) return;
    throw new Error(
      `Cannot drop column "${originalOf.get(key(blocker))}": a CHECK constraint still uses it (${expression}). ` +
        `Remove the constraint first.`,
    );
  };
  // The form still names this table, and its columns, as they were.
  const throughRenames = (
    fk: NonNullable<ColumnSpec["foreignKey"]>,
  ): NonNullable<ColumnSpec["foreignKey"]> =>
    key(fk.table) === key(current.name)
      ? {
          ...fk,
          table: spec.newName,
          column: liveNames.get(fk.column) ?? fk.column,
        }
      : fk;

  const editsByName = new Map(kept.map(({ col, edits }) => [key(col.name), edits]));
  const columns = spec.columns.map((col): ParsedColumn => {
    const match = kept.find((pair) => pair.col === col);
    const parsed = match && parsedByName.get(key(liveNames.get(match.was.name)!));
    if (!match || !parsed) {
      return newColumn({
        ...col,
        foreignKey: col.foreignKey && throughRenames(col.foreignKey),
      });
    }
    const { edits } = match;
    let clauses = parsed.clauses;
    const replace = (kinds: ColumnClauseKind[], text: string | null) => {
      const at = clauses.findIndex((c) => kinds.includes(c.kind));
      const rest = clauses.filter((c) => !kinds.includes(c.kind));
      if (text !== null) {
        rest.splice(at === -1 ? rest.length : at, 0, { kind: kinds[0], text });
      }
      clauses = rest;
    };
    if (keyChanged) replace(["primary key"], null);
    if (edits.has("not null")) {
      replace(["not null", "null"], col.notNull ? "NOT NULL" : null);
    }
    if (edits.has("unique")) replace(["unique"], col.unique ? "UNIQUE" : null);
    if (edits.has("default")) {
      const value = (col.defaultValue ?? "").trim();
      replace(["default"], value ? sqliteDefaultClause(value) : null);
    }
    if (edits.has("references")) {
      const fk = col.foreignKey;
      replace(
        ["references"],
        fk?.table && fk.column ? referencesClause(throughRenames(fk)) : null,
      );
    }
    if (edits.has("generated") && col.generated) {
      // Written against the names in the form, which are the old ones for
      // any column renamed in the same save.
      const renames = new Map([...liveNames].filter(([from, to]) => from !== to));
      replace(
        ["generated"],
        generatedClause({
          ...col.generated,
          expression: renameIdentifiers(col.generated.expression, renames),
        }),
      );
    }
    for (const clause of clauses) {
      if (clause.kind === "check") refuseIfNeeded(clause.expression ?? "");
    }
    return {
      name: col.name,
      type: edits.has("type") ? typeText(col) : parsed.type,
      clauses,
    };
  });

  const keepsConstraint = (constraint: ParsedTableConstraint): boolean => {
    if (constraint.kind === "check") {
      refuseIfNeeded(constraint.expression ?? "");
      return true;
    }
    if (constraint.kind === "primary key") return !keyChanged;
    // A key over several columns goes when one of them does.
    if (constraint.columns.some(isDropped)) return false;
    if (constraint.columns.length > 1) return true;
    const edits = editsByName.get(key(constraint.columns[0] ?? ""));
    return !edits?.has(
      constraint.kind === "unique" ? "unique" : "references",
    );
  };
  const constraints = definition.constraints
    .filter(keepsConstraint)
    .map((constraint) => constraint.text);

  if (keyChanged && wantedKey.length === 1) {
    const column = columns.find((c) => c.name === wantedKey[0].name)!;
    column.clauses = [
      {
        kind: "primary key",
        text: `PRIMARY KEY${wantsAutoIncrement ? " AUTOINCREMENT" : ""}`,
      },
      ...column.clauses,
    ];
  } else if (keyChanged && wantedKey.length > 1) {
    constraints.unshift(
      `PRIMARY KEY (${wantedKey.map((c) => quoteIdent(c.name)).join(", ")})`,
    );
  }

  const taken = new Set(input.takenNames.map(key));
  let workingName = `${spec.newName}__new`;
  while (taken.has(key(workingName))) workingName += "_";
  const working = quoteIdent(workingName);
  const body = [...columns.map(renderColumn), ...constraints]
    .map((line) => `  ${line}`)
    .join(",\n");
  const statements = [
    `CREATE TABLE ${working} (\n${body}\n)${definition.options ? ` ${definition.options}` : ""}`,
  ];

  const copied = kept.filter(({ col, was }) => !col.generated && !was.generated);
  if (copied.length > 0) {
    const names = copied.map(({ col }) => quoteIdent(col.name)).join(", ");
    statements.push(`INSERT INTO ${working} (${names}) SELECT ${names} FROM ${table}`);
  }
  if (current.autoIncrement && wantsAutoIncrement && renamed.hasSequence) {
    // The counter outlives the rows that used it; copying the rows alone
    // would hand a deleted row's id to the next one.
    const literal = (name: string) => `'${name.replace(/'/g, "''")}'`;
    statements.push(
      `DELETE FROM sqlite_sequence WHERE name = ${literal(workingName)}`,
      `INSERT INTO sqlite_sequence (name, seq) SELECT ${literal(workingName)}, seq FROM sqlite_sequence WHERE name = ${literal(spec.newName)}`,
    );
  }
  statements.push(
    `DROP TABLE ${table}`,
    `ALTER TABLE ${working} RENAME TO ${table}`,
    // An index on a dropped column goes with it.
    ...renamed.indexes.filter(
      (sql) => !droppedLive.some((name) => mentions(sql, name)),
    ),
    ...renamed.triggers,
  );
  return { statements, rebuilds: true, workingName };
}
