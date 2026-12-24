// SQLite engine wrapper for the SQL playground, built on
// @sqlite.org/sqlite-wasm. Initialisation is memoised so navigating away
// and back doesn't re-download the wasm module.

import {
  execAll,
  exportDatabase,
  getRow,
  iterateStatements,
  loadSqlite3,
  openDatabase,
  type Database,
  type PreparedStatement,
  type QueryExecResult,
  type SqlValue,
} from "./sqlite-wasm";
import { generatedColumnsOf, parseCreateTable } from "../sql/utils/createTableSql";
import { OPEN_TRANSACTION } from "../sql/utils/scriptFailure";
import { planSqliteChanges, planSqliteRenames } from "./sqliteAlterPlan";
import { describePartialScriptFailure } from "../sql/utils/scriptFailure";
import {
  findSampleDatabase,
  isSqliteSampleId,
  sqliteDatabaseForId,
  sqliteNonSampleDatabase,
  SQLITE_BLANK_DATABASE_ID,
  type SqliteSampleDatabase,
  type SqliteSampleMetadata,
} from "./sqliteSamples";
import { fetchDatasetBytes, fetchDatasetText } from "./remoteDatasets";
import {
  claimMatchingRow,
  groupUpdatesByRow,
  narrowingCells,
  ROW_NOT_FOUND,
  type CellUpdate,
  type RowSnapshot,
} from "../sql/utils/rowUpdates";
import {
  defaultGeneratesUniqueValue,
  isSqliteRowidAlias,
} from "../sql/utils/duplicateRow";

export type { QueryExecResult } from "./sqlite-wasm";

/** SELECT-like result with per-column declared types. `columnTypes` entries
 *  may be empty for computed columns; the UI falls back to value inference. */
export type QueryExecResultWithTypes = QueryExecResult & {
  columnTypes?: string[];
};

/** Does `sql` name `identifier` as a word? Used to spot the triggers and
 *  views that depend on a column a rebuild is about to drop. Deliberately
 *  simple — it can over-match an identifier inside a string literal or a
 *  comment, which errs toward refusing a rebuild rather than silently
 *  producing a broken table. */
export function referencesIdentifier(sql: string, identifier: string): boolean {
  const escaped = identifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\w"'\`\\[])${escaped}($|[^\\w"'\`\\]])`, "i").test(
    // Quoted forms (`"col"`, `[col]`, `` `col` ``) are unwrapped first so the
    // word-boundary test sees the bare identifier.
    sql.replace(/["`\[\]]/g, " "),
  );
}

/** One multi-statement run: a result (or null) per statement, plus the rows
 *  each one changed. */
export interface SqliteRunDetail {
  sets: (QueryExecResultWithTypes | null)[];
  /** Rows affected per statement, aligned with `sets`; null for a statement
   *  that changed nothing (a SELECT, or DDL). */
  affectedRows: (number | null)[];
}

/** Column description derived from `PRAGMA table_info(...)`. */
export interface TableColumnInfo {
  cid: number;
  name: string;
  /** Declared type; may be empty for type-less columns. */
  type: string;
  notNull: boolean;
  defaultValue: string | null;
  /** Position within the primary key (1-indexed); 0 = not part of the PK. */
  pk: number;
  /** Generation expression/storage for generated columns; null otherwise. */
  generated: { expression: string; storageType: "VIRTUAL" | "STORED" } | null;
  /** Allowed labels for enum-typed columns (Postgres/DuckDB); null/absent for
   *  SQLite, which has no native enum type. Drives the grid's enum dropdown. */
  enumValues?: string[] | null;
  /** Covered by a single-column UNIQUE constraint (separate from the primary
   *  key). Absent where the engine doesn't supply it. The structure editor's
   *  Unique box, and how it filters foreign-key targets, since one can only
   *  reference a PK or unique column. */
  unique?: boolean;
  /** Part of a UNIQUE constraint over several columns, where the engine
   *  reports it. */
  compositeUnique?: boolean;
  /** Postgres `GENERATED ... AS IDENTITY` column. The database assigns the
   *  value, so an INSERT that omits the column still succeeds — which is
   *  what lets a row with an identity primary key be duplicated. */
  identity?: boolean;
}

/** Per-column unique/PK constraint info, used to decide whether a row can
 *  be safely duplicated. */
export interface ColumnConstraintInfo {
  name: string;
  isPrimaryKey: boolean;
  /** INTEGER PRIMARY KEY AUTOINCREMENT columns can be omitted from an
   *  INSERT when duplicating a row. */
  isAutoIncrement: boolean;
  /** Explicit UNIQUE constraint (separate from the primary key). */
  isUnique: boolean;
  /** The database mints a fresh, distinct value whenever an INSERT leaves
   *  this column out: AUTOINCREMENT, a SQLite rowid alias, a serial /
   *  IDENTITY column, or a UUID-generating DEFAULT. A superset of
   *  `isAutoIncrement`, and the flag that decides whether a unique column
   *  blocks a row duplicate at all. */
  autoPopulated?: boolean;
  /** Declared type, when the engine reports one. Lets the duplicate-row
   *  dialog pick a sensible generated value (a number vs a UUID). */
  type?: string;
  /** True when the column rejects NULL, so the dialog knows whether "Set to
   *  NULL" is a legal way out of a unique conflict. */
  notNull?: boolean;
  /** Column default as the engine reports it, when it reports one. */
  defaultValue?: string | null;
}

/** One column-level foreign key, from `PRAGMA foreign_key_list(...)`. */
export interface ForeignKeyInfo {
  /** Source column on this table. */
  from: string;
  /** Referenced table. */
  table: string;
  /** Referenced column. */
  to: string;
  /** e.g. "CASCADE", "SET NULL", "NO ACTION". */
  onDelete: string;
  onUpdate: string;
  /** One column of a key that spans several. */
  composite?: boolean;
}

/** Specification of a single column passed to `rebuildTable`. */
export interface ColumnSpec {
  name: string;
  /** SQLite type affinity (INTEGER / REAL / TEXT / BLOB / NUMERIC). */
  type: string;
  notNull?: boolean;
  primaryKey?: boolean;
  /** Only valid for a single-column INTEGER PRIMARY KEY. */
  autoIncrement?: boolean;
  unique?: boolean;
  /** Raw SQL literal (e.g. `'foo'`, `42`); empty/undefined = no default. */
  defaultValue?: string;
  foreignKey?: { table: string; column: string; onDelete?: string; onUpdate?: string };
  /** Generated column (expression without surrounding parens). When present,
   *  other modifiers (NOT NULL, UNIQUE, DEFAULT, FK) are ignored. */
  generated?: { expression: string; storageType: "VIRTUAL" | "STORED" };
  /** Prior name of the column, so `rebuildTable` copies data across a rename. */
  originalName?: string;
}

/** Desired post-rebuild shape of a table, passed to `rebuildTable`. */
export interface TableRebuildSpec {
  originalName: string;
  /** May equal `originalName`. */
  newName: string;
  columns: ColumnSpec[];
}

/** Run every statement in `sql`, collecting a result (or null) and an
 *  affected-row count per statement. Shared by `execAll` and
 *  `execAllDetailed`.
 *
 *  Execution is deliberately non-transactional (psql behaves the same way),
 *  which makes it important that a failure says *which* statement failed:
 *  the statements before it have already been applied and the ones after it
 *  never ran, and a bare engine message hides both facts. */
function runStatements(db: Database, sql: string): SqliteRunDetail {
  const sets: (QueryExecResultWithTypes | null)[] = [];
  const affectedRows: (number | null)[] = [];
  let index = 0;
  const iterator = iterateStatements(db, sql);
  for (;;) {
    let next: IteratorResult<PreparedStatement>;
    try {
      next = iterator.next();
    } catch (err) {
      throw statementError(err, index + 1, sets.length);
    }
    if (next.done) break;
    const stmt = next.value;
    index += 1;
    try {
      // sqlite-wasm's `getColumnNames()` throws on a zero-column statement
      // ("Column index 0 is out of range"), so check columnCount first.
      if (stmt.columnCount === 0) {
        // Non-SELECT statement (INSERT, UPDATE, CREATE TABLE, …)
        const before = Number(db.changes(true));
        while (stmt.step()) {
          // execute fully, discard any rows
        }
        sets.push(null);
        // `changes()` counts the rows the *last* INSERT, UPDATE or DELETE
        // modified, so it is read here rather than once at the end, and only
        // when the running total moved: a COMMIT or a CREATE TABLE leaves the
        // count of the statement before it in place.
        const changed = Number(db.changes(true)) > before ? Number(db.changes()) : 0;
        affectedRows.push(changed > 0 ? changed : null);
      } else {
        const columns = stmt.getColumnNames();
        // Resolve declared types so the UI shows real types even for
        // zero-row results. `iteratedSql` is the slice of input that
        // produced this statement.
        const iteratedSql =
          typeof (stmt as unknown as { getSQL?: () => string }).getSQL ===
          "function"
            ? (stmt as unknown as { getSQL: () => string }).getSQL()
            : sql;
        const columnTypes = resolveDeclaredColumnTypes(db, iteratedSql, columns);
        const values: QueryExecResult["values"] = [];
        while (stmt.step()) {
          values.push(getRow(stmt) as QueryExecResult["values"][number]);
        }
        sets.push({ columns, columnTypes, values });
        affectedRows.push(null);
      }
    } catch (err) {
      throw statementError(err, index, sets.length);
    } finally {
      stmt.finalize();
    }
  }
  return { sets, affectedRows };
}

/** Prefix an engine error with the failing statement's position, and say how
 *  many statements before it were applied. Single-statement scripts are left
 *  alone: there the prefix would be noise. The wording is shared with the
 *  DuckDB engine, which runs scripts the same way. */
function statementError(err: unknown, index: number, applied: number): Error {
  const message = err instanceof Error ? err.message : String(err);
  if (index <= 1) return err instanceof Error ? err : new Error(message);
  return new Error(describePartialScriptFailure(message, index, applied));
}

export interface SqliteEngine {
  /** Release resources. Implemented by the worker-backed engine (terminates
   *  the worker, closing its OPFS handles); the in-process engine has none. */
  dispose?: () => void;
  /** Replace the active database with a fresh build of the given sample. */
  loadSampleDatabase: (id: string) => Promise<SqliteSampleMetadata>;
  /** Execute a (potentially multi-statement) SQL string. Throws on errors. */
  exec: (sql: string) => Promise<QueryExecResult[]>;
  /** Like `exec`, but one entry per statement: a result for SELECT-like
   *  statements (zero-row SELECTs keep column names), null for statements
   *  with no result set. */
  execAll: (sql: string) => Promise<(QueryExecResultWithTypes | null)[]>;
  /** `execAll` plus each statement's affected-row count (null where the
   *  statement changed nothing, e.g. a SELECT or DDL). A failure names the
   *  statement that failed, since a multi-statement script is not atomic and
   *  an anonymous error makes partial application easy to miss. */
  execAllDetailed: (sql: string) => Promise<SqliteRunDetail>;
  listTables: () => Promise<string[]>;
  listViews: () => Promise<string[]>;
  /** User-defined indexes only; auto-indexes from PRIMARY KEY / UNIQUE
   *  are excluded. */
  listIndexes: () => Promise<string[]>;
  listTriggers: () => Promise<string[]>;
  /** `SELECT * FROM "<name>" LIMIT <limit>`. Identifier is quoted;
   *  sqlite-wasm has no parameter binding for identifiers. */
  previewTable: (name: string, limit?: number) => Promise<QueryExecResult[]>;
  /** `PRAGMA table_info(<name>)`, for the sidebar "View Structure" action. */
  describeTable: (name: string) => Promise<QueryExecResult[]>;
  /** `SELECT COUNT(*) FROM <name>`, for the sidebar "Count Rows" action. */
  countRows: (name: string) => Promise<QueryExecResult[]>;
  /** DROP the given entity. `kind` is a fixed allowlist so the statement
   *  can never be coerced into something else. */
  dropEntity: (
    name: string,
    kind: "table" | "view" | "index" | "trigger",
  ) => Promise<void>;
  /** `DELETE FROM <name>` (SQLite has no TRUNCATE keyword). */
  truncateTable: (name: string) => Promise<void>;
  /** Structured form of `PRAGMA table_info(<name>)`. */
  listColumns: (name: string) => Promise<TableColumnInfo[]>;
  /** Structured form of `PRAGMA foreign_key_list(<name>)`. */
  listForeignKeys: (name: string) => Promise<ForeignKeyInfo[]>;
  /** SQLite rebuild-table pattern: create `<name>__new`, copy rows whose
   *  source column still exists, drop the old table, rename. One transaction
   *  with foreign-key enforcement disabled. */
  rebuildTable: (spec: TableRebuildSpec) => Promise<void>;
  /** The statements `rebuildTable` would run for `spec`, in order, without
   *  running them. */
  previewRebuild: (spec: TableRebuildSpec) => Promise<string[]>;
  /** DDL recorded in `sqlite_master.sql` plus the entity's CREATE INDEX
   *  statements; empty string when no DDL is recorded. */
  getDDL: (name: string) => Promise<string>;
  /** The sample database currently loaded into memory. */
  activeSample: () => Promise<SqliteSampleMetadata>;
  /** Serialise the active database to a standard `.sqlite` file image. */
  exportDatabase: () => Promise<Uint8Array>;
  /** Delete rows identified by primary-key values (each `pkRows` entry is
   *  ordered like `pkColumns`). Values are bound via prepared statements. */
  deleteRows: (
    tableName: string,
    pkColumns: string[],
    pkRows: ReadonlyArray<ReadonlyArray<unknown>>,
  ) => Promise<number>;
  /** Update individual cells, one UPDATE per row in one transaction; a
   *  failure rolls back the whole batch. Returns the number of cells. */
  updateRows: (
    tableName: string,
    updates: readonly CellUpdate[],
  ) => Promise<number>;
  /** Replace the active database with a fresh empty one. */
  loadBlankDatabase: () => Promise<SqliteSampleMetadata>;
  /** Replace the active database with one loaded from bytes (e.g. an
   *  uploaded .sqlite file). `filename` is display-only. */
  loadFromBytes: (bytes: Uint8Array, filename: string) => Promise<SqliteSampleMetadata>;
  /** Per-column constraint info (PK from table_info, UNIQUE from index
   *  pragmas, AUTOINCREMENT from a DDL scan). */
  getColumnConstraintInfo: (tableName: string) => Promise<ColumnConstraintInfo[]>;
  /** Insert one row; values are bound via the parameter API. Omitting
   *  auto-increment columns lets SQLite assign them. */
  insertRow: (
    tableName: string,
    columnNames: string[],
    values: unknown[],
  ) => Promise<void>;
  /** User-defined indexes on one table (auto-indexes excluded). */
  listTableIndexes: (tableName: string) => Promise<string[]>;
  /** Triggers defined on one table. */
  listTableTriggers: (tableName: string) => Promise<string[]>;
  /** Run one SELECT with `LIMIT <pageSize> OFFSET <offset>` plus a
   *  `SELECT COUNT(*)` wrapper for the total; falls back to the page row
   *  count when the count query fails. Trailing semicolons are stripped. */
  execPaged: (
    sql: string,
    pageSize: number,
    offset: number,
  ) => Promise<{ result: QueryExecResultWithTypes[]; totalCount: number }>;
}

/** Options for opening the engine's database. When `vfs` is set
 *  (e.g. `"opfs-sahpool"`), `filename` becomes the OPFS-relative path. */
export interface SqliteEngineOpenOptions {
  /** Defaults to `":memory:"`. */
  filename?: string;
  /** sqlite-wasm OO1 flags (`c` create, `w` write, `r` read-only,
   *  `t` trace). Defaults to `"c"`. */
  flags?: string;
  /** SQLite VFS name. When set, the DB is OPFS-backed. */
  vfs?: string;
  /** Skip seeding the sample's schema/data (on-disk DB already exists). */
  skipSeed?: boolean;
}


/** Quote an identifier, escaping embedded double-quotes — defensive, since
 *  these names are concatenated into SQL. */
function quoteIdent(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

/** The columns of each UNIQUE constraint declared on a table. A unique index
 *  made with CREATE INDEX is not one: it is listed, and dropped, as an
 *  index. */
function uniqueKeysOf(db: Database, table: string): string[][] {
  const list = execAll(db, `PRAGMA index_list(${quoteIdent(table)})`);
  if (list.length === 0) return [];
  // index_list columns: seq, name, unique, origin, partial. Origin "u" is a
  // UNIQUE clause; index_info columns: seqno, cid, name.
  return list[0].values
    .filter((row) => Number(row[2]) === 1 && String(row[3]) === "u")
    .map((row) =>
      execAll(db, `PRAGMA index_info(${quoteIdent(String(row[1]))})`).flatMap(
        (info) => info.values.map((col) => String(col[2])),
      ),
    );
}

function listColumnsOf(db: Database, name: string): TableColumnInfo[] {
  // table_xinfo adds `hidden` (2 = virtual generated, 3 = stored generated).
  const rows = execAll(db, `PRAGMA table_xinfo(${quoteIdent(name)})`);
  if (rows.length === 0) return [];
  const uniqueKeys = uniqueKeysOf(db, name);
  const unique = new Set(uniqueKeys.filter((key) => key.length === 1).flat());
  const compositeUnique = new Set(
    uniqueKeys.filter((key) => key.length > 1).flat(),
  );
  // The pragma flags a generated column without saying what it computes.
  const generated = generatedColumnsOf(
    firstColumn(
      db,
      `SELECT sql FROM sqlite_master WHERE type = 'table' AND lower(name) = lower(${quoteLiteral(name)})`,
    )[0] ?? "",
  );
  return rows[0].values.map((row) => {
    const colName = String(row[1]);
    const hidden = Number(row[6]);
    const isGenerated = hidden === 2 || hidden === 3;
    return {
      cid: Number(row[0]),
      name: colName,
      type: String(row[2] ?? ""),
      notNull: Number(row[3]) !== 0,
      // Generated columns never have a user-visible default value.
      defaultValue:
        isGenerated || row[4] === null || row[4] === undefined
          ? null
          : String(row[4]),
      pk: Number(row[5]),
      generated: isGenerated
        ? {
            expression: generated.get(colName)?.expression ?? "",
            storageType: hidden === 3 ? ("STORED" as const) : ("VIRTUAL" as const),
          }
        : null,
      unique: unique.has(colName),
      compositeUnique: compositeUnique.has(colName),
    };
  });
}

function listForeignKeysOf(db: Database, name: string): ForeignKeyInfo[] {
  // Columns: id, seq, table, from, to, on_update, on_delete, match
  const rows = execAll(
    db,
    `PRAGMA foreign_key_list(${quoteIdent(name)})`,
  ).flatMap((result) => result.values);
  return rows.map(([id, seq, table, from, to, onUpdate, onDelete]) => ({
    from: String(from),
    table: String(table),
    // `REFERENCES parent` without a column means the parent's primary key.
    to:
      to === null || to === undefined
        ? (firstColumn(
            db,
            `SELECT name FROM pragma_table_info(${quoteLiteral(String(table))}) WHERE pk = ${Number(seq) + 1}`,
          )[0] ?? "")
        : String(to),
    onUpdate: String(onUpdate ?? "NO ACTION"),
    onDelete: String(onDelete ?? "NO ACTION"),
    composite: rows.filter((other) => other[0] === id).length > 1,
  }));
}

/** Resolve declared column types for a result set. sqlite-wasm does NOT
 *  export `sqlite3_column_decltype`, so we parse FROM/JOIN tables out of the
 *  SQL and consult `PRAGMA table_info` instead. Unknown columns (expressions,
 *  CTE columns) come back as "" so the consumer falls back to value-based
 *  inference. */
function resolveDeclaredColumnTypes(
  db: Database,
  sql: string,
  columns: string[],
): string[] {
  const referenced = extractReferencedTables(sql);
  // First referenced table wins on column-name conflicts.
  const byColumn = new Map<string, string>();
  for (const table of referenced) {
    let info: QueryExecResult[];
    try {
      info = execAll(db, `PRAGMA table_info(${quoteIdent(table)})`);
    } catch {
      continue;
    }
    if (info.length === 0) continue;
    const cols = info[0];
    const nameIdx = cols.columns.indexOf("name");
    const typeIdx = cols.columns.indexOf("type");
    if (nameIdx < 0 || typeIdx < 0) continue;
    for (const row of cols.values) {
      const name = String(row[nameIdx] ?? "");
      const type = String(row[typeIdx] ?? "");
      if (name && !byColumn.has(name)) byColumn.set(name, type);
    }
  }
  return columns.map((c) => byColumn.get(c) ?? "");
}

/** Extract table names from FROM/JOIN clauses. Strips comments and string
 *  literals first so identifiers inside them aren't misread; not a full SQL
 *  parser, good enough for the playground's single-statement SELECTs. */
function extractReferencedTables(sql: string): string[] {
  const stripped = sql
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/--[^\n]*/g, " ")
    .replace(/'(?:''|[^'])*'/g, "''")
    .replace(/"(?:""|[^"])*"/g, (m) => m)
    .replace(/`(?:``|[^`])*`/g, (m) => m);
  const pattern =
    /\b(?:FROM|JOIN)\s+(?:"([^"]+)"|`([^`]+)`|\[([^\]]+)\]|([A-Za-z_][\w]*))/gi;
  const tables: string[] = [];
  const seen = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(stripped)) !== null) {
    const name = match[1] || match[2] || match[3] || match[4];
    if (!name) continue;
    // Skip keywords that can follow JOIN (e.g. "JOIN LATERAL …").
    const upper = name.toUpperCase();
    if (upper === "LATERAL" || upper === "SELECT") continue;
    if (seen.has(name)) continue;
    seen.add(name);
    tables.push(name);
  }
  return tables;
}

/** The first column of every row a catalog query returns. */
function firstColumn(db: Database, sql: string): string[] {
  return execAll(db, sql).flatMap((result) =>
    result.values.map((row) => String(row[0] ?? "")),
  );
}

const quoteLiteral = (value: string) => `'${value.replace(/'/g, "''")}'`;

/** A dropped column that a trigger or view still names would let the save
 *  succeed and leave the table un-insertable: every INSERT then fails with
 *  "no such column", naming something invisible in the UI. SQLite's own
 *  `ALTER TABLE … DROP COLUMN` does not catch this either. */
function refuseDropsInUse(
  db: Database,
  table: string,
  dropped: readonly string[],
): void {
  if (dropped.length === 0) return;
  const rows = execAll(
    db,
    `SELECT type, name, sql FROM sqlite_master WHERE type IN ('trigger', 'view') AND sql IS NOT NULL ORDER BY type, name`,
  ).flatMap((result) => result.values);
  const dependents = rows.flatMap(([type, name, sql]) => {
    // Only objects that mention this table are candidates, so an unrelated
    // object with a same-named column is not flagged.
    if (!referencesIdentifier(String(sql), table)) return [];
    const hit = dropped.find((col) => referencesIdentifier(String(sql), col));
    return hit ? [`${type} "${name}" (uses ${hit})`] : [];
  });
  if (dependents.length === 0) return;
  throw new Error(
    `Cannot drop ${dropped.length === 1 ? "column" : "columns"} ${dropped
      .map((c) => `"${c}"`)
      .join(", ")}: still referenced by ${dependents.join(", ")}. ` +
      `Drop or rewrite the dependent object first.`,
  );
}

/** Reads a table as it is now and works out the statements that turn it into
 *  `spec`, transaction included. `workingName` is the name the new table has
 *  while it is being filled, if one is needed. */
function planRebuild(
  d: Database,
  spec: TableRebuildSpec,
): { statements: string[]; workingName: string } {
  if (spec.columns.length === 0) {
    throw new Error("A table must have at least one column.");
  }
  // Column names must be non-empty and case-insensitively unique.
  const seen = new Set<string>();
  for (const col of spec.columns) {
    const trimmed = col.name.trim();
    if (!trimmed) throw new Error("Column names cannot be empty.");
    const key = trimmed.toLowerCase();
    if (seen.has(key)) {
      throw new Error(`Duplicate column name: ${trimmed}.`);
    }
    seen.add(key);
  }

  const definitionOf = (table: string) => {
    const [sql] = firstColumn(
      d,
      `SELECT sql FROM sqlite_master WHERE type = 'table' AND lower(name) = lower(${quoteLiteral(table)})`,
    );
    if (sql === undefined) throw new Error(`There is no table "${table}".`);
    const parsed = parseCreateTable(sql);
    if (!parsed) {
      throw new Error(`"${table}" is a virtual table, whose structure cannot be changed.`);
    }
    return parsed;
  };
  const current = {
    name: spec.originalName,
    columns: listColumnsOf(d, spec.originalName),
    foreignKeys: listForeignKeysOf(d, spec.originalName),
    autoIncrement: definitionOf(spec.originalName).columns.some((c) =>
      c.clauses.some(
        (clause) =>
          clause.kind === "primary key" && /\bAUTOINCREMENT$/i.test(clause.text),
      ),
    ),
  };
  const keptSources = new Set(spec.columns.map((c) => c.originalName));
  refuseDropsInUse(
    d,
    spec.originalName,
    current.columns.map((c) => c.name).filter((name) => !keptSources.has(name)),
  );

  const renames = planSqliteRenames(current, spec);
  // The rest is planned from what the catalog says after the renames, so they
  // are tried out here and undone.
  const readRenamed = () => {
    const onTable = `lower(tbl_name) = lower(${quoteLiteral(spec.newName)}) AND sql IS NOT NULL ORDER BY name`;
    const definition = definitionOf(spec.newName);
    return {
      definition,
      indexes: firstColumn(d, `SELECT sql FROM sqlite_master WHERE type = 'index' AND ${onTable}`),
      triggers: firstColumn(d, `SELECT sql FROM sqlite_master WHERE type = 'trigger' AND ${onTable}`),
      hasSequence:
        current.autoIncrement &&
        firstColumn(
          d,
          `SELECT seq FROM sqlite_sequence WHERE name = ${quoteLiteral(spec.newName)}`,
        ).length > 0,
    };
  };
  let renamed: ReturnType<typeof readRenamed>;
  if (renames.statements.length === 0) {
    renamed = readRenamed();
  } else {
    d.exec("SAVEPOINT plan_structure");
    try {
      for (const sql of renames.statements) d.exec(sql);
      renamed = readRenamed();
    } finally {
      d.exec("ROLLBACK TO plan_structure");
      d.exec("RELEASE plan_structure");
    }
  }

  const changes = planSqliteChanges({
    current,
    renamed,
    liveNames: renames.liveNames,
    spec,
    takenNames: firstColumn(d, "SELECT name FROM sqlite_master"),
    mentions: referencesIdentifier,
  });
  const all = [...renames.statements, ...changes.statements];
  if (!changes.rebuilds) {
    return {
      statements: all.length > 1 ? ["BEGIN", ...all, "COMMIT"] : all,
      workingName: "",
    };
  }
  return {
    // Foreign keys are off so that dropping the old table does not cascade.
    // The legacy rename is the one that leaves views and other tables'
    // triggers alone: they name the table being swapped in already.
    statements: [
      "PRAGMA foreign_keys = OFF",
      "BEGIN",
      ...renames.statements,
      "PRAGMA legacy_alter_table = ON",
      ...changes.statements,
      "PRAGMA legacy_alter_table = OFF",
      "COMMIT",
      "PRAGMA foreign_keys = ON",
    ],
    workingName: changes.workingName,
  };
}

/** Drop every user table, view, index, and trigger. Used when loading into
 *  a persistent (OPFS-backed) DB instead of reopening the file. Foreign-key
 *  enforcement is disabled around the drops. */
function dropAllUserObjects(db: Database): void {
  // Drop triggers/views first (they reference tables), then tables, indexes.
  db.exec("PRAGMA foreign_keys = OFF;");
  try {
    for (const kind of ["trigger", "view", "table", "index"] as const) {
      const stmt = db.prepare(
        `SELECT name FROM sqlite_master WHERE type = $t AND name NOT LIKE 'sqlite_%'`,
      );
      const names: string[] = [];
      try {
        stmt.bind({ $t: kind });
        while (stmt.step()) {
          const row = getRow(stmt);
          if (typeof row[0] === "string") names.push(row[0]);
        }
      } finally {
        stmt.finalize();
      }
      const keyword =
        kind === "trigger"
          ? "TRIGGER"
          : kind === "view"
            ? "VIEW"
            : kind === "index"
              ? "INDEX"
              : "TABLE";
      for (const name of names) {
        try {
          db.exec(`DROP ${keyword} IF EXISTS ${quoteIdent(name)}`);
        } catch {
          // Drops can race schema dependencies; a later iteration retries.
        }
      }
    }
  } finally {
    db.exec("PRAGMA foreign_keys = ON;");
  }
}

/** Best-effort full copy src -> dst. Used by `loadFromBytes` in OPFS mode,
 *  where a byte image can't be deserialised into an OPFS-backed file. */
function copyDatabaseContents(src: Database, dst: Database): void {
  // Re-emit every CREATE statement from sqlite_master.
  const schemaRows = execAll(
    src,
    `SELECT type, name, sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'index' THEN 1 WHEN 'view' THEN 2 WHEN 'trigger' THEN 3 ELSE 4 END`,
  );
  dst.exec("PRAGMA foreign_keys = OFF;");
  dst.exec("BEGIN");
  try {
    if (schemaRows.length > 0) {
      for (const row of schemaRows[0].values) {
        const sql = String(row[2] ?? "");
        if (!sql) continue;
        try {
          dst.exec(sql);
        } catch {
          // Skip statements that fail; continue the import.
        }
      }
    }
    // Copy table rows.
    const tableRows = execAll(
      src,
      `SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`,
    );
    if (tableRows.length > 0) {
      for (const row of tableRows[0].values) {
        const name = String(row[0]);
        if (!name) continue;
        const q = quoteIdent(name);
        let data: QueryExecResult[];
        try {
          data = execAll(src, `SELECT * FROM ${q}`);
        } catch {
          continue;
        }
        if (data.length === 0 || data[0].values.length === 0) continue;
        const cols = data[0].columns.map(quoteIdent).join(", ");
        const placeholders = data[0].columns.map(() => "?").join(", ");
        const stmt = dst.prepare(
          `INSERT INTO ${q} (${cols}) VALUES (${placeholders})`,
        );
        try {
          for (const r of data[0].values) {
            stmt.bind(r as unknown as SqlValue[]);
            stmt.step();
            stmt.reset(true);
          }
        } finally {
          stmt.finalize();
        }
      }
    }
    dst.exec("COMMIT");
  } catch (err) {
    try {
      dst.exec("ROLLBACK");
    } catch {
      /* ignore */
    }
    throw err;
  } finally {
    dst.exec("PRAGMA foreign_keys = ON;");
  }
}

/** `SqliteEngine` with promises unwrapped (in-process execution is sync),
 *  except `loadSampleDatabase`, which may download a remote seed script. */
export type InProcessSqliteEngine = Omit<
  {
    [K in keyof SqliteEngine]: Awaited<
      ReturnType<NonNullable<SqliteEngine[K]>>
    > extends infer R
      ? (...args: Parameters<NonNullable<SqliteEngine[K]>>) => R
      : never;
  },
  "loadSampleDatabase"
> & {
  loadSampleDatabase: (id: string) => Promise<SqliteSampleMetadata>;
};

/** Run a seed script inside a transaction (unless it manages its own) so
 *  thousands of single-row INSERTs commit in one journal write. */
function execSeedScript(target: Database, script: string): void {
  if (/^\s*(BEGIN|COMMIT)\b/im.test(script)) {
    target.exec(script);
    return;
  }
  target.exec("BEGIN");
  try {
    target.exec(script);
    target.exec("COMMIT");
  } catch (err) {
    try {
      target.exec("ROLLBACK");
    } catch {
      /* ignore */
    }
    throw err;
  }
}

export async function createSqliteEngineInProcess(
  initialSampleId: string,
  openOptions: SqliteEngineOpenOptions = {},
): Promise<InProcessSqliteEngine> {
  const sqlite3 = await loadSqlite3();
  let db: Database | null = null;
  // A persisted id that names no sample is a blank or imported database. It
  // used to resolve through `findSampleDatabase`, i.e. to the first sample:
  // every reload relabelled the workspace as that sample (seeding it, if the
  // file was still empty) and the UI then saved its tabs under that sample's
  // keys, so the next reload restored an older set of tabs.
  let active: SqliteSampleDatabase = sqliteDatabaseForId(initialSampleId);

  // With an OPFS-backed VFS the file is opened once and reused; sample
  // switches wipe the schema so the on-disk file tracks the active sample.
  const persistent =
    typeof openOptions.vfs === "string" && openOptions.vfs.length > 0;

  function openFresh(): Database {
    return openDatabase(sqlite3, {
      filename: openOptions.filename,
      flags: openOptions.flags,
      vfs: openOptions.vfs,
    });
  }

  /** True when the OPFS-backed DB already contains user objects, i.e. an
   *  existing workspace to re-attach to rather than reseed. */
  function hasUserObjects(d: Database): boolean {
    try {
      const rows = execAll(
        d,
        `SELECT 1 FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' LIMIT 1`,
      );
      return rows.length > 0 && rows[0].values.length > 0;
    } catch {
      return false;
    }
  }

  /** Replace the active DB contents with the given `.sqlite` image. OPFS
   *  mode copies object-by-object (sqlite3_deserialize can't target an
   *  OPFS-backed DB); in-memory mode deserialises directly. */
  function adoptDatabaseBytes(bytes: Uint8Array): void {
    if (persistent && db) {
      // Validate via a transient in-memory DB, then dump into the on-disk DB.
      const transient = openDatabase(sqlite3, { bytes });
      try {
        transient.exec("PRAGMA foreign_keys = ON;");
        dropAllUserObjects(db);
        copyDatabaseContents(transient, db);
      } finally {
        transient.close();
      }
    } else {
      const next = openDatabase(sqlite3, { bytes });
      try {
        next.exec("PRAGMA foreign_keys = ON;");
      } catch (err) {
        try {
          next.close();
        } catch {
          /* ignore */
        }
        throw err;
      }
      if (db) {
        try {
          db.close();
        } catch {
          // Ignore close errors.
        }
      }
      db = next;
    }
  }

  async function build(
    sample: SqliteSampleDatabase,
    opts: { skipSeed?: boolean } = {},
  ): Promise<void> {
    const firstOpenOfPersistent = persistent && !db;
    // Download remote payloads before touching the current DB so a failed
    // download leaves it intact. Deferred on the first open of a persistent
    // file, which usually re-attaches to an existing workspace and never seeds.
    let remoteSqlText: string | null = null;
    let remoteDbBytes: Uint8Array | null = null;
    if (!opts.skipSeed && !firstOpenOfPersistent) {
      if (sample.remoteSql) {
        remoteSqlText = await fetchDatasetText(sample.remoteSql);
      } else if (sample.remoteDb) {
        remoteDbBytes = await fetchDatasetBytes(sample.remoteDb);
      }
    }
    if (persistent) {
      // Open the file lazily on the first build; wipe the schema after.
      if (!db) {
        db = openFresh();
      } else {
        dropAllUserObjects(db);
      }
    } else {
      if (db) {
        try {
          db.close();
        } catch {
          // Ignore, closing a half-broken db shouldn't block the rebuild.
        }
      }
      db = openFresh();
    }
    // SQLite ships with foreign_keys off by default; opt in per build.
    db.exec("PRAGMA foreign_keys = ON;");
    // Never reseed a persistent DB that already contains user objects —
    // the user is re-attaching to a saved workspace.
    const shouldSkipSeed =
      opts.skipSeed === true ||
      (firstOpenOfPersistent && hasUserObjects(db));
    if (!shouldSkipSeed) {
      if (sample.remoteSql) {
        remoteSqlText ??= await fetchDatasetText(sample.remoteSql);
        execSeedScript(db, remoteSqlText);
      } else if (sample.remoteDb) {
        remoteDbBytes ??= await fetchDatasetBytes(sample.remoteDb);
        adoptDatabaseBytes(remoteDbBytes);
      } else {
        if (sample.schema) db.exec(sample.schema);
        sample.seed?.(db);
      }
    }
    active = sample;
  }

  await build(active, {
    skipSeed: openOptions.skipSeed || !isSqliteSampleId(active.id),
  });

  function require(): Database {
    if (!db) throw new Error("SQLite database is not initialised");
    return db;
  }

  function listFromMaster(
    type: "table" | "view" | "index" | "trigger",
  ): string[] {
    // Defensive allowlist despite the narrowed TS signature.
    const kind =
      type === "view"
        ? "view"
        : type === "index"
          ? "index"
          : type === "trigger"
            ? "trigger"
            : "table";
    // Skip auto-indexes (sql IS NULL): implicit PRIMARY KEY/UNIQUE indexes.
    const extra = kind === "index" ? " AND sql IS NOT NULL" : "";
    const res = execAll(require(), 
      `SELECT name FROM sqlite_master WHERE type = '${kind}' AND name NOT LIKE 'sqlite_%'${extra} ORDER BY name`,
    );
    if (res.length === 0) return [];
    return res[0].values.map((row) => String(row[0]));
  }

  return {
    async loadSampleDatabase(id: string) {
      // An id that names no sample belongs to an imported database (`__blank__`
      // or a filename-derived id). `findSampleDatabase` would fall back to the
      // *first* sample, which on boot relabelled a restored workspace with a
      // database it does not contain. Adopt the blank identity instead and
      // leave the persisted file untouched.
      if (!isSqliteSampleId(id)) {
        active = sqliteNonSampleDatabase(id);
        if (!db) db = openFresh();
        db.exec("PRAGMA foreign_keys = ON;");
        const { seed: _seed, ...meta } = active;
        return meta;
      }
      await build(findSampleDatabase(id));
      const { seed: _seed, ...meta } = active;
      return meta;
    },
    exec(sql: string) {
      return execAll(require(), sql);
    },
    execAll(sql: string): (QueryExecResultWithTypes | null)[] {
      return runStatements(require(), sql).sets;
    },
    execAllDetailed(sql: string): SqliteRunDetail {
      return runStatements(require(), sql);
    },
    listTables() {
      return listFromMaster("table");
    },
    listViews() {
      return listFromMaster("view");
    },
    listIndexes() {
      return listFromMaster("index");
    },
    listTriggers() {
      return listFromMaster("trigger");
    },
    listTableIndexes(tableName: string) {
      const stmt = require().prepare(
        `SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = $n AND sql IS NOT NULL ORDER BY name`,
      );
      const names: string[] = [];
      try {
        stmt.bind({ $n: tableName });
        while (stmt.step()) {
          const row = getRow(stmt);
          if (typeof row[0] === "string") names.push(row[0]);
        }
      } finally {
        stmt.finalize();
      }
      return names;
    },
    listTableTriggers(tableName: string) {
      const stmt = require().prepare(
        `SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = $n ORDER BY name`,
      );
      const names: string[] = [];
      try {
        stmt.bind({ $n: tableName });
        while (stmt.step()) {
          const row = getRow(stmt);
          if (typeof row[0] === "string") names.push(row[0]);
        }
      } finally {
        stmt.finalize();
      }
      return names;
    },
    previewTable(name: string, limit = 200) {
      // Identifier is quoted (no parameter binding for identifiers); limit
      // is clamped to a finite integer so it is safe to interpolate.
      const n = Number(limit);
      const safeLimit = Number.isFinite(n)
        ? Math.max(1, Math.min(10_000, Math.floor(n)))
        : 200;
      return execAll(require(), 
        `SELECT * FROM ${quoteIdent(name)} LIMIT ${safeLimit}`,
      );
    },
    describeTable(name: string) {
      return execAll(require(), `PRAGMA table_info(${quoteIdent(name)})`);
    },
    countRows(name: string) {
      return execAll(require(), 
        `SELECT COUNT(*) AS row_count FROM ${quoteIdent(name)}`,
      );
    },
    dropEntity(name: string, kind: "table" | "view" | "index" | "trigger") {
      // Defensive allowlist despite the narrowed TS signature.
      const k =
        kind === "view"
          ? "VIEW"
          : kind === "index"
            ? "INDEX"
            : kind === "trigger"
              ? "TRIGGER"
              : "TABLE";
      require().exec(`DROP ${k} IF EXISTS ${quoteIdent(name)}`);
    },
    truncateTable(name: string) {
      // SQLite has no TRUNCATE; an unqualified DELETE is the equivalent.
      require().exec(`DELETE FROM ${quoteIdent(name)}`);
    },
    listColumns(name: string) {
      return listColumnsOf(require(), name);
    },
    listForeignKeys(name: string) {
      return listForeignKeysOf(require(), name);
    },
    previewRebuild(spec: TableRebuildSpec) {
      return planRebuild(require(), spec).statements;
    },
    rebuildTable(spec: TableRebuildSpec) {
      const d = require();
      // Foreign keys cannot be switched off inside a transaction, and a
      // failed save would roll back whatever else is in it.
      if (d.pointer && sqlite3.capi.sqlite3_get_autocommit(d.pointer) === 0) {
        throw new Error(OPEN_TRANSACTION);
      }
      const { statements, workingName } = planRebuild(d, spec);
      try {
        for (const sql of statements) d.exec(sql);
      } catch (err) {
        try {
          d.exec("ROLLBACK");
        } catch {
          // Nothing was open: a single statement failed on its own.
        }
        // The failure names the table being filled (`orders__new.note`),
        // which the reader has never seen. Report it against the real one.
        if (err instanceof Error && workingName && err.message.includes(workingName)) {
          throw new Error(err.message.split(workingName).join(spec.newName));
        }
        throw err;
      } finally {
        d.exec("PRAGMA legacy_alter_table = OFF; PRAGMA foreign_keys = ON;");
      }
    },
    getDDL(name: string) {
      // sqlite_master.sql stores the CREATE statement verbatim; the entity
      // name is bound as a value parameter.
      const stmt = require().prepare(
        `SELECT sql FROM sqlite_master WHERE name = $name AND sql IS NOT NULL ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'view' THEN 0 ELSE 1 END, name`,
      );
      const parts: string[] = [];
      try {
        stmt.bind({ $name: name });
        while (stmt.step()) {
          const row = getRow(stmt);
          if (row.length > 0 && typeof row[0] === "string") {
            parts.push(row[0].trim());
          }
        }
      } finally {
        stmt.finalize();
      }
      // Pull the table's indexes in via `tbl_name` so the output matches a
      // `.schema <table>` dump.
      const idxStmt = require().prepare(
        `SELECT sql FROM sqlite_master WHERE type = 'index' AND tbl_name = $name AND sql IS NOT NULL ORDER BY name`,
      );
      try {
        idxStmt.bind({ $name: name });
        while (idxStmt.step()) {
          const row = getRow(idxStmt);
          if (row.length > 0 && typeof row[0] === "string") {
            parts.push(row[0].trim());
          }
        }
      } finally {
        idxStmt.finalize();
      }
      return parts.map((p) => (p.endsWith(";") ? p : `${p};`)).join("\n\n");
    },
    activeSample() {
      const { seed: _seed, ...meta } = active;
      return meta;
    },
    exportDatabase() {
      return exportDatabase(sqlite3, require());
    },
    deleteRows(
      tableName: string,
      pkColumns: string[],
      pkRows: ReadonlyArray<ReadonlyArray<unknown>>,
    ) {
      if (pkColumns.length === 0) {
        throw new Error(
          "Cannot delete rows without primary-key columns to identify them.",
        );
      }
      if (pkRows.length === 0) return 0;
      const d = require();
      // One prepared DELETE reused across rows; values are bound, not inlined.
      const where = pkColumns.map((c) => `${quoteIdent(c)} = ?`).join(" AND ");
      const sql = `DELETE FROM ${quoteIdent(tableName)} WHERE ${where}`;
      const stmt = d.prepare(sql);
      let deleted = 0;
      try {
        d.exec("BEGIN");
        try {
          for (const row of pkRows) {
            if (row.length !== pkColumns.length) {
              throw new Error(
                "Primary-key value count does not match primary-key column count.",
              );
            }
            stmt.bind(row as SqlValue[]);
            stmt.step();
            stmt.reset();
            deleted += 1;
          }
          d.exec("COMMIT");
        } catch (err) {
          try {
            d.exec("ROLLBACK");
          } catch {
            // ignore rollback failure
          }
          throw err;
        }
      } finally {
        stmt.finalize();
      }
      return deleted;
    },
    updateRows(tableName: string, updates: readonly CellUpdate[]) {
      if (updates.length === 0) return 0;
      const d = require();
      const table = quoteIdent(tableName);
      // A JS boolean can't be bound; coerce to 0/1.
      const toBind = (v: unknown): SqlValue =>
        typeof v === "boolean" ? (v ? 1 : 0) : (v as SqlValue);

      /** Address a row in a table without a primary key by its rowid. Such a
       *  table always has one: WITHOUT ROWID requires a key. */
      const claimed = new Set<SqlValue>();
      const locate = (original: RowSnapshot) => {
        const names = new Set(original.columns.map((c) => c.toLowerCase()));
        const rowid = ["rowid", "_rowid_", "oid"].find((n) => !names.has(n));
        if (!rowid) throw new Error(ROW_NOT_FOUND);
        const cols = original.columns.map(quoteIdent).join(", ");
        const search = (narrow: ReturnType<typeof narrowingCells>) => {
          const where = narrow.map((c, i) => `${quoteIdent(c.column)} IS ?${i + 1}`);
          const stmt = d.prepare(
            `SELECT ${rowid}, ${cols} FROM ${table}` +
              (where.length > 0 ? ` WHERE ${where.join(" AND ")}` : ""),
          );
          try {
            if (narrow.length > 0) stmt.bind(narrow.map((c) => toBind(c.value)));
            const rows: { id: SqlValue; values: SqlValue[] }[] = [];
            while (stmt.step()) {
              const [id, ...values] = getRow(stmt);
              rows.push({ id, values });
            }
            return claimMatchingRow(original, rows, claimed);
          } finally {
            stmt.finalize();
          }
        };
        const found = search(narrowingCells(original)) ?? search([]);
        if (found === null) throw new Error(ROW_NOT_FOUND);
        return { where: `${rowid} = ?`, address: [found] };
      };

      // A savepoint, unlike BEGIN, also works inside the user's transaction.
      d.exec("SAVEPOINT grid_update");
      try {
        // Every row is found before any is changed, so one edit cannot turn a
        // row into what another is looking for.
        const rows = groupUpdatesByRow(updates).map(({ cells, pk, original }) => {
          if (!pk && !original) throw new Error(ROW_NOT_FOUND);
          if (!pk) return { cells, ...locate(original!) };
          return {
            cells,
            where: pk.map((p) => `${quoteIdent(p.column)} IS ?`).join(" AND "),
            address: pk.map((p) => toBind(p.value)),
          };
        });
        for (const { cells, where, address } of rows) {
          const set = cells.map((c) => `${quoteIdent(c.column)} = ?`).join(", ");
          const stmt = d.prepare(`UPDATE ${table} SET ${set} WHERE ${where}`);
          try {
            stmt.bind([...cells.map((c) => toBind(c.value)), ...address]);
            stmt.step();
          } finally {
            stmt.finalize();
          }
        }
        d.exec("RELEASE grid_update");
      } catch (err) {
        try {
          d.exec("ROLLBACK TO grid_update; RELEASE grid_update");
        } catch {
          // ignore rollback failure
        }
        throw err;
      }
      return updates.length;
    },
    loadBlankDatabase() {
      if (persistent && db) {
        // Wipe in place so the OPFS VFS keeps tracking the same file.
        dropAllUserObjects(db);
      } else {
        if (db) {
          try {
            db.close();
          } catch {
            // Ignore close errors.
          }
        }
        db = openFresh();
      }
      db!.exec("PRAGMA foreign_keys = ON;");
      active = sqliteNonSampleDatabase(SQLITE_BLANK_DATABASE_ID);
      const { seed: _seed, ...meta } = active;
      return meta;
    },
    loadFromBytes(bytes: Uint8Array, filename: string) {
      adoptDatabaseBytes(bytes);
      // Stable-ish id derived from the filename.
      const basename = filename
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-zA-Z0-9_-]/g, "_")
        .slice(0, 40);
      const id = `__imported_${basename}__`;
      const imported: SqliteSampleDatabase = {
        id,
        label: filename,
        filename,
        description: "Imported database",
        schema: "",
        seed: () => {},
        defaultTabs: [{ title: "Query 1", code: "" }],
      };
      active = imported;
      const { seed: _seed, ...meta } = imported;
      return meta;
    },
    getColumnConstraintInfo(tableName: string): ColumnConstraintInfo[] {
      const d = require();
      // Primary key membership comes from PRAGMA table_info.
      const tableInfoResult = execAll(d, 
        `PRAGMA table_info(${quoteIdent(tableName)})`,
      );
      const cols: Array<{
        name: string;
        type: string;
        notNull: boolean;
        defaultValue: string | null;
        pk: number;
      }> =
        tableInfoResult.length > 0
          ? tableInfoResult[0].values.map((row) => ({
              name: String(row[1]),
              type: row[2] == null ? "" : String(row[2]),
              notNull: Number(row[3]) === 1,
              defaultValue: row[4] == null ? null : String(row[4]),
              pk: Number(row[5]),
            }))
          : [];
      // AUTOINCREMENT is only detectable from the original DDL.
      const ddlStmt = d.prepare(
        `SELECT sql FROM sqlite_master WHERE name = $name AND sql IS NOT NULL ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'view' THEN 0 ELSE 1 END, name`,
      );
      let ddlText = "";
      try {
        ddlStmt.bind({ $name: tableName });
        while (ddlStmt.step()) {
          const row = getRow(ddlStmt);
          if (row.length > 0 && typeof row[0] === "string") {
            ddlText += row[0];
          }
        }
      } finally {
        ddlStmt.finalize();
      }
      const hasAutoIncrement = /\bautoincrement\b/i.test(ddlText);
      // origin = 'u' in index_list means an explicit UNIQUE clause; an
      // origin = 'pk' row means the primary key needed a real index, which a
      // rowid alias never does (see isSqliteRowidAlias).
      const uniqueColNames = new Set<string>();
      let hasPkIndex = false;
      const idxListResult = execAll(d, 
        `PRAGMA index_list(${quoteIdent(tableName)})`,
      );
      if (idxListResult.length > 0) {
        for (const row of idxListResult[0].values) {
          // index_list columns: seq, name, unique, origin, partial
          const isUnique = Number(row[2]) === 1;
          const origin = String(row[3]);
          if (origin === "pk") hasPkIndex = true;
          if (isUnique && origin === "u") {
            const idxName = String(row[1]);
            const idxInfoResult = execAll(d, 
              `PRAGMA index_info(${quoteIdent(idxName)})`,
            );
            if (idxInfoResult.length > 0) {
              for (const iRow of idxInfoResult[0].values) {
                // index_info columns: seqno, cid, name
                uniqueColNames.add(String(iRow[2]));
              }
            }
          }
        }
      }
      // A WITHOUT ROWID table has no rowid to alias, so its INTEGER PRIMARY
      // KEY is an ordinary column the INSERT must supply. The clause can only
      // sit among the table options after the column list's closing paren
      // (the last ')' in the statement), so only that tail is tested — a
      // CHECK or string literal containing the phrase must not count.
      const withoutRowid = /\bwithout\s+rowid\b/i.test(
        ddlText.slice(ddlText.lastIndexOf(")") + 1),
      );
      const singleColumnPk = cols.filter((col) => col.pk > 0).length === 1;
      return cols.map((c) => {
        // SQLite forbids AUTOINCREMENT on composite PKs, so require a
        // single-column PK before flagging.
        const isAutoIncrement =
          hasAutoIncrement && c.pk === 1 && singleColumnPk;
        // A rowid alias is assigned by SQLite when the INSERT omits it,
        // AUTOINCREMENT keyword or not. Treating it as a hard conflict is
        // what used to make "Duplicate row" refuse the most ordinary schema
        // there is.
        const isRowidAlias = isSqliteRowidAlias({
          type: c.type,
          pk: c.pk,
          singleColumnPk,
          withoutRowid,
          hasPkIndex,
        });
        return {
          name: c.name,
          isPrimaryKey: c.pk > 0,
          isAutoIncrement,
          isUnique: uniqueColNames.has(c.name),
          autoPopulated:
            isAutoIncrement ||
            isRowidAlias ||
            defaultGeneratesUniqueValue(c.defaultValue),
          type: c.type,
          notNull: c.notNull,
          defaultValue: c.defaultValue,
        };
      });
    },
    insertRow(
      tableName: string,
      columnNames: string[],
      values: unknown[],
    ): void {
      if (columnNames.length !== values.length) {
        throw new Error("Column count must match value count.");
      }
      const d = require();
      if (columnNames.length === 0) {
        d.exec(`INSERT INTO ${quoteIdent(tableName)} DEFAULT VALUES`);
        return;
      }
      const cols = columnNames.map(quoteIdent).join(", ");
      const placeholders = columnNames
        .map((_, i) => `?${i + 1}`)
        .join(", ");
      const sql = `INSERT INTO ${quoteIdent(tableName)} (${cols}) VALUES (${placeholders})`;
      const stmt = d.prepare(sql);
      try {
        stmt.bind(values as SqlValue[]);
        stmt.step();
      } finally {
        stmt.finalize();
      }
    },
    execPaged(sql: string, pageSize: number, offset: number) {
      const d = require();
      // Strip trailing semicolons so LIMIT/OFFSET and the COUNT(*) wrapper
      // can be appended.
      const stripped = sql.replace(/\s*;+\s*$/, "");
      const safeSize = Math.max(1, Math.floor(pageSize));
      const safeOffset = Math.max(0, Math.floor(offset));
      let totalCount: number | null = null;
      try {
        const countResult = execAll(d, 
          `SELECT COUNT(*) FROM (${stripped})`,
        );
        if (countResult.length > 0 && countResult[0].values.length > 0) {
          totalCount = Number(countResult[0].values[0][0]) || 0;
        }
      } catch {
        // Count failed; totalCount is derived from the page length below.
      }
      // prepare/step (not d.exec) keeps the column header even for empty pages.
      let stmt: ReturnType<Database["prepare"]> | null = null;
      try {
        stmt = d.prepare(
          `${stripped} LIMIT ${safeSize} OFFSET ${safeOffset}`,
        );
        if (stmt.columnCount === 0) {
          // Non-SELECT reached the paged path: drain and report success.
          while (stmt.step()) { /* drain */ }
          return { result: [], totalCount: totalCount ?? safeOffset };
        }
        const columns = stmt.getColumnNames();
        const columnTypes = resolveDeclaredColumnTypes(d, stripped, columns);
        const values: QueryExecResult["values"] = [];
        while (stmt.step()) {
          values.push(getRow(stmt) as QueryExecResult["values"][number]);
        }
        const rowCount =
          totalCount !== null
            ? totalCount
            : values.length + safeOffset;
        return {
          result: [{ columns, columnTypes, values }],
          totalCount: rowCount,
        };
      } finally {
        if (stmt) stmt.finalize();
      }
    },
  };
}
