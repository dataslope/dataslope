// DuckDB engine wrapper for the DuckDB Playground. DuckDB-Wasm is loaded
// from jsDelivr at runtime (not npm) because the npm package is flagged by
// an overly broad GitHub advisory (GHSA-w62p-hx95-gf2c; 1.30.0+ are clean).
// A minimal local type shim covers the API surface the engine touches.
"use client";

import type { QueryExecResult, SqlValue } from "./sqlite-wasm";
import type {
  ColumnSpec,
  ColumnConstraintInfo,
  ForeignKeyInfo,
  TableRebuildSpec,
  TableColumnInfo,
} from "./sqlite";
import {
  findDuckDbSampleDatabase,
  DUCKDB_BLANK_DATABASE,
  type DuckDbSampleDatabase,
} from "./duckdbSamples";
import { datasetFileName, fetchDatasetBytes, fetchDatasetText } from "./remoteDatasets";
import { constraintInfoFromColumns } from "../sql/utils/duplicateRow";
import { topoSortByForeignKeys } from "../sql/utils/exportOrder";
import {
  describePartialScriptFailure,
  dropRepeatedErrorBlocks,
} from "../sql/utils/scriptFailure";
import {
  generatedColumnsOf,
  indexKeyList,
  isParenthesized,
  parseCreateTable,
  renameIdentifiers,
} from "../sql/utils/createTableSql";
import {
  claimMatchingRow,
  groupUpdatesByRow,
  narrowingCells,
  ROW_NOT_FOUND,
  type CellUpdate,
  type RowSnapshot,
} from "../sql/utils/rowUpdates";
import { OPEN_TRANSACTION } from "../sql/utils/scriptFailure";
import {
  toDateOnlyString,
  toTimestampString,
  arrowTimeToString,
  arrowIntervalToString,
  unscaledDecimalToString,
  unscaledIntegerFrom,
} from "./valueFormat";

// ─── Local type shim for @duckdb/duckdb-wasm (1.30+ API) ────────────

interface DuckDbBundle {
  mainModule: string;
  mainWorker?: string | null;
  pthreadWorker?: string | null;
}

interface DuckDbBundles {
  mvp: DuckDbBundle;
  eh?: DuckDbBundle;
  coi?: DuckDbBundle;
}

interface DuckDbArrowField {
  name: string;
  /** Arrow DataType, Decimal fields additionally expose `scale` (integer). */
  type: { toString(): string; scale?: number };
}
interface DuckDbArrowSchema {
  fields: DuckDbArrowField[];
}
interface DuckDbArrowVector {
  get(index: number): unknown;
}
interface DuckDbArrowTable {
  schema: DuckDbArrowSchema;
  numRows: number;
  getChildAt(index: number): DuckDbArrowVector | null;
}

interface DuckDbPreparedStatement {
  query(...params: unknown[]): Promise<DuckDbArrowTable>;
  close(): Promise<void>;
}

interface DuckDbConnection {
  query(sql: string): Promise<DuckDbArrowTable>;
  prepare(sql: string): Promise<DuckDbPreparedStatement>;
  close(): Promise<void>;
}

interface AsyncDuckDB {
  instantiate(
    mainModule: string,
    pthreadWorker?: string | null,
    progress?: (p: { bytesLoaded: number; bytesTotal: number }) => void,
  ): Promise<void>;
  connect(): Promise<DuckDbConnection>;
  open?(config: { path: string; accessMode?: number }): Promise<void>;
  registerFileBuffer(name: string, buffer: Uint8Array): Promise<void>;
  registerFileText?(name: string, text: string): Promise<void>;
  copyFileToBuffer?(name: string): Promise<Uint8Array>;
  globFiles?(pattern: string): Promise<{ fileName: string }[]>;
  dropFile?(name: string): Promise<void>;
  terminate(): Promise<void>;
}

interface DuckDbModule {
  AsyncDuckDB: new (logger: unknown, worker: Worker) => AsyncDuckDB;
  ConsoleLogger: new (level?: number) => unknown;
  VoidLogger: new () => unknown;
  selectBundle(bundles: DuckDbBundles): Promise<DuckDbBundle>;
  getJsDelivrBundles(): DuckDbBundles;
  DuckDBAccessMode?: { READ_WRITE: number };
}

// ─── Module-level lazy initializer ──────────────────────────────────
// The ~5–10 MB bundle is fetched once; the promise is memoized so
// navigating away and back doesn't re-fetch.

export const DUCKDB_VERSION = "1.32.0";
const DUCKDB_CDN = `https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@${DUCKDB_VERSION}/+esm`;

let _duckdbModulePromise: Promise<DuckDbModule> | null = null;

async function loadDuckDbModule(): Promise<DuckDbModule> {
  if (!_duckdbModulePromise) {
    _duckdbModulePromise = (async () => {
      // Magic comments keep webpack/turbopack from resolving the URL at build time.
      const mod = (await import(
        /* webpackIgnore: true */ /* turbopackIgnore: true */ DUCKDB_CDN
      )) as DuckDbModule;
      return mod;
    })();
  }
  return _duckdbModulePromise;
}

/** Scratch directory for an OPFS snapshot's `EXPORT DATABASE` (numbered per
 *  snapshot); the worker prelude in `instantiateDuckDb` keys on it. */
const SNAPSHOT_DIR_PREFIX = "_playground_snapshot_";

async function instantiateDuckDb(
  onProgress?: (fraction: number) => void,
): Promise<{
  db: AsyncDuckDB;
  bundle: DuckDbBundle;
}> {
  const duckdb = await loadDuckDbModule();
  const bundles = duckdb.getJsDelivrBundles();
  const bundle = await duckdb.selectBundle(bundles);
  // Standard duckdb-wasm pattern: wrap the worker script in a Blob.
  //
  // The prelude drops one warning. Every OPFS snapshot runs `EXPORT DATABASE`
  // into a scratch directory the worker has never seen, and the worker warns
  // "Buffering missing file: _playground_snapshot_N/<table>.parquet" for each
  // file it writes there, which is how it is meant to work. That was about
  // thirty console warnings per session, all saying nothing. Only that
  // message, for that directory, is dropped.
  const workerPrelude = `(() => {
    const warn = console.warn.bind(console);
    console.warn = (...args) => {
      if (
        typeof args[0] === "string" &&
        args[0].startsWith("Buffering missing file: ${SNAPSHOT_DIR_PREFIX}")
      ) {
        return;
      }
      warn(...args);
    };
  })();`;
  const workerUrl = URL.createObjectURL(
    new Blob([`${workerPrelude}\nimportScripts("${bundle.mainWorker}");`], {
      type: "text/javascript",
    }),
  );
  const worker = new Worker(workerUrl);
  const logger = new duckdb.VoidLogger();
  const db = new duckdb.AsyncDuckDB(logger, worker);
  // duckdb-wasm reports real download progress for the .wasm bundle.
  await db.instantiate(
    bundle.mainModule,
    bundle.pthreadWorker,
    onProgress
      ? (p) => {
          if (p.bytesTotal > 0) onProgress(p.bytesLoaded / p.bytesTotal);
        }
      : undefined,
  );
  URL.revokeObjectURL(workerUrl);
  return { db, bundle };
}

let _dbPromise: Promise<{ db: AsyncDuckDB; bundle: DuckDbBundle }> | null =
  null;

// DuckDB-Wasm shares one catalog across every connection to an instance, so
// /learn blocks (which each seed their own tables) must pass `isolated` for a
// fresh instance; the caller must terminate it (see destroy()). The shared
// singleton is only safe for the one-engine-per-page playground.
function getDuckDbInstance(
  isolated = false,
  onProgress?: (fraction: number) => void,
): Promise<{ db: AsyncDuckDB; bundle: DuckDbBundle }> {
  if (isolated) return instantiateDuckDb(onProgress);
  // Progress only fires during the singleton's first instantiation.
  if (!_dbPromise) _dbPromise = instantiateDuckDb(onProgress);
  return _dbPromise;
}

// ─── Helpers ────────────────────────────────────────────────────────

function quoteIdent(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

const FK_ACTIONS = new Set([
  "NO ACTION",
  "RESTRICT",
  "CASCADE",
  "SET NULL",
  "SET DEFAULT",
]);

function normalizeFkAction(action: string | undefined): string {
  const normalized = (action || "NO ACTION").trim().toUpperCase();
  return FK_ACTIONS.has(normalized) ? normalized : "NO ACTION";
}

/** Best-effort coercion from Arrow's heterogenous JS values into the
 *  flat `SqlValue` shape the playground UI expects. BigInts (common in
 *  DuckDB BIGINT/HUGEINT columns) are converted to a number when safe
 *  and to a string otherwise to avoid silent precision loss. */
function toSqlValue(value: unknown): SqlValue {
  if (value === null || value === undefined) return null;
  if (typeof value === "bigint") {
    if (
      value <= BigInt(Number.MAX_SAFE_INTEGER) &&
      value >= BigInt(Number.MIN_SAFE_INTEGER)
    ) {
      return Number(value);
    }
    return value.toString();
  }
  if (value instanceof Uint8Array) return value;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "number" || typeof value === "string") return value;
  // Arrow DECIMALs are `Decimal` objects whose toString() is the numeric
  // string; without this branch JSON.stringify would add literal quotes
  // that leak into the table and break re-inserts.
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    const proto = Object.getPrototypeOf(value) as { toString?: () => string } | null;
    if (
      proto &&
      proto.toString &&
      proto.toString !== Object.prototype.toString
    ) {
      const s = String(value);
      if (/^-?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(s)) {
        return s;
      }
    }
  }
  // STRUCT/LIST/MAP arrive as plain objects/arrays; serialize to text.
  try {
    return JSON.stringify(value, (_k, v) =>
      typeof v === "bigint" ? v.toString() : v,
    );
  } catch {
    return String(value);
  }
}

/** Normalize a JS value for binding as a DuckDB prepared-statement
 *  parameter. Scalars and bigint bind directly; `Date` becomes an ISO string
 *  DuckDB casts to a timestamp; other objects fall back to string form. */
function toBindParam(value: unknown): unknown {
  if (value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (value !== null && typeof value === "object") return String(value);
  return value;
}

/** Serialize a JS array as a DuckDB list literal (`[1, 2, 'a']`). Needed
 *  because DuckDB-Wasm can't bind a JS array as a LIST parameter; strings
 *  are single-quote-escaped, nested arrays recurse. */
export function toDuckDbListLiteral(arr: readonly unknown[]): string {
  const elem = (v: unknown): string => {
    if (v === null || v === undefined) return "NULL";
    if (typeof v === "number") return Number.isFinite(v) ? String(v) : "NULL";
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (typeof v === "bigint") return v.toString();
    if (Array.isArray(v)) return toDuckDbListLiteral(v);
    return `'${String(v).replace(/'/g, "''")}'`;
  };
  return `[${arr.map(elem).join(", ")}]`;
}

/** Normalise `duckdb_constraints().constraint_column_names` (VARCHAR[]),
 *  which may arrive as a JS array, an Arrow Vector (iterable, but not
 *  `Array.isArray`), or a stringified list with quoted elements. */
export function parseConstraintColumnNames(value: unknown): string[] {
  let raw: unknown[] = [];
  if (Array.isArray(value)) raw = value;
  else if (typeof value === "string")
    raw = value.replace(/^\[|\]$/g, "").split(/,\s*/);
  else if (
    value != null &&
    typeof (value as { [Symbol.iterator]?: unknown })[Symbol.iterator] ===
      "function"
  )
    raw = Array.from(value as Iterable<unknown>);
  return raw
    .map((x) => String(x).trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

/** Parse the labels out of a DuckDB enum `data_type` string, e.g.
 *  `ENUM('sad', 'ok', 'happy')` (labels single-quoted, `''` escapes).
 *  Returns null when the string isn't an enum definition. */
export function parseDuckDbEnumValues(
  dataType: string | null | undefined,
): string[] | null {
  if (!dataType) return null;
  const m = /^enum\s*\((.*)\)\s*$/is.exec(dataType.trim());
  if (!m) return null;
  const body = m[1];
  const values: string[] = [];
  let i = 0;
  while (i < body.length) {
    while (i < body.length && /[\s,]/.test(body[i])) i++; // skip separators
    if (i >= body.length) break;
    if (body[i] !== "'") return null; // malformed, bail rather than guess
    i++; // opening quote
    let label = "";
    while (i < body.length) {
      if (body[i] === "'") {
        if (body[i + 1] === "'") {
          label += "'";
          i += 2;
          continue;
        }
        i++; // closing quote
        break;
      }
      label += body[i];
      i++;
    }
    values.push(label);
  }
  return values.length > 0 ? values : null;
}

/** Map an Arrow type string to the DuckDB SQL type name (`Decimal[38e+2]` →
 *  `DECIMAL(38,2)`, `Int64` → `BIGINT`). Unknown notations pass through
 *  unchanged rather than becoming an empty label. */
export function arrowTypeToSqlName(arrowType: string): string {
  const t = arrowType.trim();
  const lower = t.toLowerCase();
  const scalar: Record<string, string> = {
    int8: "TINYINT",
    int16: "SMALLINT",
    int32: "INTEGER",
    int64: "BIGINT",
    uint8: "UTINYINT",
    uint16: "USMALLINT",
    uint32: "UINTEGER",
    uint64: "UBIGINT",
    float16: "FLOAT",
    float32: "FLOAT",
    float64: "DOUBLE",
    utf8: "VARCHAR",
    largeutf8: "VARCHAR",
    bool: "BOOLEAN",
    binary: "BLOB",
    largebinary: "BLOB",
  };
  if (scalar[lower]) return scalar[lower];
  // List<Int32> / FixedSizeList[4]<Int32> → INTEGER[]
  let m =
    lower.match(/^(?:large)?list<(.+)>$/) ??
    lower.match(/^fixedsizelist\[\d+\]<(.+)>$/);
  if (m) return `${arrowTypeToSqlName(m[1])}[]`;
  // Decimal[38e+2] → DECIMAL(38,2); the exponent part is the scale.
  m = lower.match(/^decimal\[(\d+)e([+-]?\d+)\]/);
  if (m) {
    // DuckDB sends HUGEINT over Arrow as a 128-bit decimal with scale 0, so
    // labelling it `DECIMAL(38,0)` named a type the user never wrote. 38 is
    // also DuckDB's maximum DECIMAL precision, so nothing else lands here.
    if (m[1] === "38" && Number(m[2]) === 0) return "HUGEINT";
    return `DECIMAL(${m[1]},${Number(m[2])})`;
  }
  // Timestamp<MICROSECOND> → TIMESTAMP; a trailing ", <tz>" marks TIMESTAMPTZ.
  if (lower.startsWith("timestamp")) {
    return lower.includes(",")
      ? "TIMESTAMP WITH TIME ZONE"
      : "TIMESTAMP";
  }
  if (lower.startsWith("date")) return "DATE";
  if (lower.startsWith("time")) return "TIME";
  if (lower.startsWith("interval") || lower.startsWith("duration")) {
    return "INTERVAL";
  }
  if (lower.startsWith("fixedsizebinary")) return "BLOB";
  // DuckDB ENUM columns arrive as an Arrow dictionary of their labels.
  if (lower.startsWith("dictionary<")) return "ENUM";
  if (lower.startsWith("struct")) return "STRUCT";
  if (lower.startsWith("map<")) return "MAP";
  return t;
}


/** Read an `Interval<MONTH_DAY_NANO>` cell straight from the Arrow buffer.
 *
 *  apache-arrow's `.get()` dispatches this unit to the YEAR_MONTH getter, so
 *  it hands back `[years, months]` and silently drops the day and time
 *  components: `INTERVAL '3 days'` arrives as `[0, 0]`. The buffer itself is
 *  correct — 4 int32s per row, `[months, days, nanosLow, nanosHigh]` — so the
 *  value is read from there instead. Returns null when the layout is not what
 *  we expect, leaving the caller on its normal path. */
function readMonthDayNano(
  vec: { data?: ReadonlyArray<{ length: number; offset: number; values: Int32Array }> },
  rowIndex: number,
): Int32Array | null {
  const chunks = vec.data;
  if (!chunks) return null;
  let idx = rowIndex;
  for (const chunk of chunks) {
    if (idx < chunk.length) {
      const start = (chunk.offset + idx) * 4;
      const slice = chunk.values.subarray(start, start + 4);
      return slice.length === 4 ? slice : null;
    }
    idx -= chunk.length;
  }
  return null;
}

function arrowToQueryExecResult(
  table: DuckDbArrowTable,
): (QueryExecResult & { columnTypes?: string[] }) | null {
  const fields = table.schema.fields;
  if (fields.length === 0) return null;
  const columns = fields.map((f) => f.name);
  const columnTypes = fields.map((f) => {
    try {
      return arrowTypeToSqlName(String(f.type));
    } catch {
      return "";
    }
  });
  // Decimal scales: unscaled 2999 with scale=2 must render as "29.99", not
  // the raw integer (which would round-trip to the wrong magnitude on edit).
  const columnScales: (number | null)[] = fields.map((f) => {
    if (typeof f.type.scale === "number" && f.type.scale > 0) {
      return f.type.scale;
    }
    return null;
  });
  // DATE columns arrive as an epoch number; render as `YYYY-MM-DD`.
  const columnIsDate: boolean[] = fields.map((f) =>
    /^date/i.test(String(f.type)),
  );
  // The other time-like Arrow types had no branch at all, so a TIMESTAMP came
  // through as epoch millis, a TIME as a bare microsecond count, and an
  // INTERVAL as an index-keyed dump of its Int32Array — on screen *and* in
  // every export.
  const columnTemporal = fields.map((f) => {
    const type = String(f.type);
    // apache-arrow normalizes every timestamp unit to epoch milliseconds on
    // the way out, so the unit only matters for TIME and INTERVAL.
    const ts = /^timestamp/i.test(type);
    if (ts) return { kind: "timestamp" as const, unit: "", withZone: type.includes(",") };
    // DuckDB sends TIME as `Time64<MICROSECOND>`, so the digits matter.
    const time = /^time\d*</i.exec(type);
    if (time) {
      return {
        kind: "time" as const,
        unit: type.slice(type.indexOf("<") + 1, type.lastIndexOf(">")),
        withZone: false,
      };
    }
    const interval = /^interval</i.exec(type);
    if (interval) {
      return {
        kind: "interval" as const,
        unit: type.slice(type.indexOf("<") + 1, type.lastIndexOf(">")),
        withZone: false,
      };
    }
    return null;
  });
  const vectors = fields.map((_f, i) => table.getChildAt(i));
  const values: SqlValue[][] = [];
  for (let r = 0; r < table.numRows; r++) {
    const row: SqlValue[] = new Array(fields.length);
    for (let c = 0; c < fields.length; c++) {
      const vec = vectors[c];
      const raw = vec ? vec.get(r) : null;
      const scale = columnScales[c];
      if (raw === null || raw === undefined) {
        row[c] = null;
      } else if (columnIsDate[c]) {
        row[c] = toDateOnlyString(raw) ?? toSqlValue(raw);
      } else if (columnTemporal[c] !== null) {
        const spec = columnTemporal[c]!;
        const formatted =
          spec.kind === "timestamp"
            ? toTimestampString(
                typeof raw === "bigint" ? Number(raw) : raw,
                spec.withZone,
              )
            : spec.kind === "time"
              ? arrowTimeToString(raw, spec.unit)
              : arrowIntervalToString(
                  spec.unit.toUpperCase() === "MONTH_DAY_NANO"
                    ? ((vec &&
                        readMonthDayNano(
                          vec as unknown as Parameters<typeof readMonthDayNano>[0],
                          r,
                        )) ??
                      raw)
                    : raw,
                  spec.unit,
                );
        row[c] = formatted ?? toSqlValue(raw);
      } else if (scale !== null) {
        // Arrow stores DECIMAL(p,s) as the unscaled integer (BigInt or
        // Decimal object depending on build); re-apply the scale.
        const unscaled = unscaledIntegerFrom(raw);
        row[c] =
          unscaled !== null
            ? unscaledDecimalToString(unscaled, scale)
            : toSqlValue(raw);
      } else {
        row[c] = toSqlValue(raw);
      }
    }
    values.push(row);
  }
  return { columns, columnTypes, values };
}

/** Split a multi-statement SQL string — DuckDB-Wasm's `conn.query()` only
 *  accepts one statement. Tracks string/identifier quotes, line and block
 *  comments, and dollar-quoted bodies so semicolons inside them don't split. */
function splitDuckDbStatements(sql: string): string[] {
  const out: string[] = [];
  let buf = "";
  const len = sql.length;
  let i = 0;
  while (i < len) {
    const ch = sql[i];
    const next = i + 1 < len ? sql[i + 1] : "";
    // Line comment.
    if (ch === "-" && next === "-") {
      const eol = sql.indexOf("\n", i);
      const stop = eol === -1 ? len : eol;
      buf += sql.slice(i, stop);
      i = stop;
      continue;
    }
    // Block comment.
    if (ch === "/" && next === "*") {
      const end = sql.indexOf("*/", i + 2);
      const stop = end === -1 ? len : end + 2;
      buf += sql.slice(i, stop);
      i = stop;
      continue;
    }
    // Single-quoted string with `''` escape.
    if (ch === "'") {
      buf += ch;
      i += 1;
      while (i < len) {
        const c = sql[i];
        buf += c;
        if (c === "'") {
          if (sql[i + 1] === "'") {
            buf += sql[i + 1];
            i += 2;
            continue;
          }
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    // Double-quoted identifier with `""` escape.
    if (ch === '"') {
      buf += ch;
      i += 1;
      while (i < len) {
        const c = sql[i];
        buf += c;
        if (c === '"') {
          if (sql[i + 1] === '"') {
            buf += sql[i + 1];
            i += 2;
            continue;
          }
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    // Dollar-quoted string body: $tag$ … $tag$ (tag may be empty).
    if (ch === "$") {
      const m = /^\$([A-Za-z_][A-Za-z0-9_]*)?\$/.exec(sql.slice(i));
      if (m) {
        const tag = m[0];
        const end = sql.indexOf(tag, i + tag.length);
        const stop = end === -1 ? len : end + tag.length;
        buf += sql.slice(i, stop);
        i = stop;
        continue;
      }
    }
    if (ch === ";") {
      const trimmed = buf.trim();
      if (trimmed) out.push(trimmed);
      buf = "";
      i += 1;
      continue;
    }
    buf += ch;
    i += 1;
  }
  const tail = buf.trim();
  if (tail) out.push(tail);
  return out;
}

// ─── DDL rendering for createTable / rebuildTable ───────────────────

const IDENTITY_TYPES = new Set([
  "tinyint",
  "smallint",
  "integer",
  "int",
  "bigint",
  "ubigint",
  "uinteger",
  "usmallint",
  "utinyint",
  "hugeint",
]);

function renderDuckDbType(col: ColumnSpec): string {
  return (col.type || "INTEGER").trim();
}

interface DuckDbColumnExtras {
  /** Default expression of each auto-numbered column, by column name. DuckDB
   *  has no `GENERATED … AS IDENTITY` (it parses the clause and then fails
   *  with "Constraint not implemented!"), so auto-numbering is a sequence
   *  plus a `nextval` default, which is also how the catalog reports it. */
  sequenceDefaults?: ReadonlyMap<string, string>;
  /** `COLLATE …` of the columns that have one, by column name. */
  collations?: ReadonlyMap<string, string>;
}

function renderDuckDbColumnDef(
  col: ColumnSpec,
  { sequenceDefaults, collations }: DuckDbColumnExtras = {},
): string {
  const name = quoteIdent(col.name);
  const type = renderDuckDbType(col);
  if (col.generated) {
    // Always VIRTUAL: this build refuses STORED.
    return `${name} ${type} GENERATED ALWAYS AS (${col.generated.expression})`;
  }
  const parts = [name, type];
  const collation = collations?.get(col.name);
  if (collation) parts.push(collation);
  const sequenceDefault = col.autoIncrement
    ? sequenceDefaults?.get(col.name)
    : undefined;
  if (sequenceDefault) {
    parts.push(`DEFAULT ${sequenceDefault}`);
  } else if (col.defaultValue && !col.autoIncrement) {
    parts.push(`DEFAULT ${col.defaultValue}`);
  }
  if (col.notNull) parts.push("NOT NULL");
  if (col.unique && !col.primaryKey) parts.push("UNIQUE");
  return parts.join(" ");
}

/** Sequence backing an auto-numbered column, named the way Postgres names
 *  a serial's. */
export function duckDbSequenceName(table: string, column: string): string {
  return `${table}_${column}_seq`;
}

/** `"schema"."name"`. Every statement the structure drawer runs is qualified:
 *  the drawer can be open on any schema, and an unqualified name means
 *  whichever one the session happens to be in. */
function duckDbName(schema: string, name: string): string {
  return `${quoteIdent(schema)}.${quoteIdent(name)}`;
}

function nextvalOf(schema: string, sequence: string): string {
  return `nextval('${duckDbName(schema, sequence).replace(/'/g, "''")}')`;
}

function renderDuckDbCreateTable(
  schema: string,
  name: string,
  columns: ColumnSpec[],
  options: DuckDbColumnExtras & {
    /** Table-level constraints the form does not model, ready to declare. */
    extraConstraints?: readonly string[];
  } = {},
): string {
  const defs = columns.map((col) => `  ${renderDuckDbColumnDef(col, options)}`);
  const pk = columns.filter((col) => col.primaryKey);
  if (pk.length > 0) {
    defs.push(
      `  PRIMARY KEY (${pk.map((col) => quoteIdent(col.name)).join(", ")})`,
    );
  }
  for (const col of columns) {
    if (!col.foreignKey?.table || !col.foreignKey.column) continue;
    // DuckDB silently ignores ON DELETE / ON UPDATE; still emitted so the
    // DDL round-trips through SQLite/Postgres without losing intent.
    defs.push(
      [
        `  FOREIGN KEY (${quoteIdent(col.name)}) REFERENCES ${duckDbName(schema, col.foreignKey.table)}(${quoteIdent(col.foreignKey.column)})`,
        `ON DELETE ${normalizeFkAction(col.foreignKey.onDelete)}`,
        `ON UPDATE ${normalizeFkAction(col.foreignKey.onUpdate)}`,
      ].join(" "),
    );
  }
  for (const constraint of options.extraConstraints ?? []) {
    defs.push(`  ${constraint}`);
  }
  return `CREATE TABLE ${duckDbName(schema, name)} (\n${defs.join(",\n")}\n)`;
}

/** The statements the Add Table drawer will run, for its live preview:
 *  the sequence behind each auto-numbered column, then the table. */
export function previewDuckDbCreateTable(
  schema: string,
  name: string,
  columns: ColumnSpec[],
): string {
  const finalName = name.trim() || "new_table";
  const named = columns
    .filter((col) => col.name.trim())
    .map((col) => ({ ...col, name: col.name.trim(), type: (col.type || "INTEGER").trim() }));
  const sequenceDefaults = new Map<string, string>();
  const statements: string[] = [];
  for (const col of named) {
    if (!col.autoIncrement || col.generated) continue;
    const seq = duckDbSequenceName(finalName, col.name);
    statements.push(`CREATE SEQUENCE ${duckDbName(schema, seq)} START 1;`);
    sequenceDefaults.set(col.name, nextvalOf(schema, seq));
  }
  statements.push(
    `${renderDuckDbCreateTable(schema, finalName, named, { sequenceDefaults })};`,
  );
  return statements.join("\n");
}

let duckRebuildCounter = 0;

/** Copy every schema object and row from one attached database to another.
 *
 *  `COPY FROM DATABASE a TO b` is the obvious way and does not survive
 *  foreign keys: it loads tables in catalog order, so a child table can be
 *  filled before its parent and the copy dies on the constraint ("key …
 *  does not exist in the referenced table"). The default sample database
 *  has foreign keys, so the workspace snapshot, the restore after a reload
 *  and the `.duckdb` export all failed on it, quietly, since snapshots are
 *  best-effort.
 *
 *  So the schema is copied first (which also carries views, indexes and
 *  each sequence's position) and the rows after, parents before children.
 *  Generated columns are left out of the row copy: DuckDB computes them and
 *  rejects an INSERT that names one. */
async function copyDuckDbCatalog(
  query: (sql: string) => Promise<DuckDbArrowTable>,
  from: string,
  to: string,
): Promise<void> {
  const rows = async (sql: string): Promise<unknown[][]> =>
    arrowToQueryExecResult(await query(sql))?.values ?? [];
  const lit = (value: string) => `'${value.replace(/'/g, "''")}'`;
  await query(
    `COPY FROM DATABASE ${quoteIdent(from)} TO ${quoteIdent(to)} (SCHEMA)`,
  );
  const tableRows = await rows(
    `SELECT schema_name, table_name, sql FROM duckdb_tables()
     WHERE database_name = ${lit(from)} AND NOT internal AND NOT temporary
     ORDER BY schema_name, table_name`,
  );
  const fkRows = await rows(
    `SELECT schema_name, table_name, referenced_table FROM duckdb_constraints()
     WHERE database_name = ${lit(from)} AND constraint_type = 'FOREIGN KEY'`,
  );
  const keyOf = (schema: unknown, table: unknown) => `${String(schema)}\u0000${String(table)}`;
  const parents = new Map<string, string[]>();
  for (const [schema, table, referenced] of fkRows) {
    const key = keyOf(schema, table);
    parents.set(key, [...(parents.get(key) ?? []), keyOf(schema, referenced)]);
  }
  const byKey = new Map(tableRows.map((row) => [keyOf(row[0], row[1]), row]));
  const order = topoSortByForeignKeys([...byKey.keys()], (key) => parents.get(key) ?? []);
  for (const key of order) {
    const [schema, table, createSql] = byKey.get(key)!;
    const qualified = (db: string) =>
      `${quoteIdent(db)}.${quoteIdent(String(schema))}.${quoteIdent(String(table))}`;
    const generated = [...generatedColumnsOf(String(createSql ?? "")).keys()];
    await query(
      generated.length > 0
        ? `INSERT INTO ${qualified(to)} BY NAME SELECT * EXCLUDE (${generated.map(quoteIdent).join(", ")}) FROM ${qualified(from)}`
        : `INSERT INTO ${qualified(to)} SELECT * FROM ${qualified(from)}`,
    );
  }
}

// ─── Catalog archive ────────────────────────────────────────────────
// How a workspace's database is kept between visits, and how a cloud or
// share bundle carries it: the files `EXPORT DATABASE` writes (schema.sql,
// load.sql, one data file per table) packed into a single blob.
//
// It replaces a native `.duckdb` image for those two jobs because this
// DuckDB build can no longer produce one: a database file written through
// ATTACH stays locked after DETACH, so its bytes cannot be read back out of
// the virtual filesystem. Every snapshot failed on that, the failure was
// swallowed (snapshots are best-effort), and a reload brought back the
// sample database while the header said "All changes saved".
//
// `EXPORT DATABASE` also gets right the things a hand-rolled copy has to
// work at: tables are loaded parents-first, generated columns are skipped,
// and each sequence resumes where it stopped.

const ARCHIVE_MAGIC = "DSDUCKAR";

export interface DuckDbArchiveFile {
  /** File name inside the export directory, without the directory. */
  name: string;
  bytes: Uint8Array;
}

/** `[8-byte magic][u32 LE manifest length][manifest JSON][file bytes…]`. */
export function packDuckDbArchive(files: DuckDbArchiveFile[]): Uint8Array {
  const encoder = new TextEncoder();
  const manifest = encoder.encode(
    JSON.stringify(files.map((f) => ({ name: f.name, size: f.bytes.byteLength }))),
  );
  const total =
    ARCHIVE_MAGIC.length +
    4 +
    manifest.byteLength +
    files.reduce((sum, f) => sum + f.bytes.byteLength, 0);
  const out = new Uint8Array(total);
  out.set(encoder.encode(ARCHIVE_MAGIC), 0);
  new DataView(out.buffer).setUint32(ARCHIVE_MAGIC.length, manifest.byteLength, true);
  let offset = ARCHIVE_MAGIC.length + 4;
  out.set(manifest, offset);
  offset += manifest.byteLength;
  for (const file of files) {
    out.set(file.bytes, offset);
    offset += file.bytes.byteLength;
  }
  return out;
}

/** The files in an archive, or null when the bytes are something else (a
 *  native `.duckdb` image, which older snapshots and real exports are). */
export function unpackDuckDbArchive(bytes: Uint8Array): DuckDbArchiveFile[] | null {
  const headerLength = ARCHIVE_MAGIC.length + 4;
  if (bytes.byteLength < headerLength) return null;
  const decoder = new TextDecoder();
  if (decoder.decode(bytes.subarray(0, ARCHIVE_MAGIC.length)) !== ARCHIVE_MAGIC) {
    return null;
  }
  try {
    const manifestLength = new DataView(
      bytes.buffer,
      bytes.byteOffset,
      bytes.byteLength,
    ).getUint32(ARCHIVE_MAGIC.length, true);
    const manifestEnd = headerLength + manifestLength;
    const manifest = JSON.parse(
      decoder.decode(bytes.subarray(headerLength, manifestEnd)),
    ) as { name: string; size: number }[];
    const files: DuckDbArchiveFile[] = [];
    let offset = manifestEnd;
    for (const entry of manifest) {
      if (offset + entry.size > bytes.byteLength) return null;
      files.push({ name: entry.name, bytes: bytes.slice(offset, offset + entry.size) });
      offset += entry.size;
    }
    return files;
  } catch {
    return null;
  }
}

/** A view or macro a saved database defines that could not be created again:
 *  a column it reads was renamed, a table was dropped. */
export interface DuckDbLeftOut {
  /** Its `CREATE` statement. */
  statement: string;
  /** What DuckDB said. */
  reason: string;
}

/** A native `.duckdb` file, and what it had to go without. */
export interface DuckDbExport {
  image: Uint8Array;
  leftOut: DuckDbLeftOut[];
}

/** The scripts of a catalog archive, read here rather than by DuckDB. */
const isArchiveScript = (name: string) =>
  name === "schema.sql" || name === "load.sql";

/** Recreate a database from a catalog archive whose data files are registered
 *  under `dir`. The rows are always all there or it throws; a view or macro
 *  that no longer runs is left out and returned instead.
 *
 *  This is `IMPORT DATABASE`, which runs the same two scripts, minus its habit
 *  of giving up on the first statement that fails. `EXPORT DATABASE` lists
 *  views by name rather than by what they read, so a view on a later-named
 *  view fails in a perfectly sound database, and one view broken by a renamed
 *  column fails too. Either one used to cost the reader every table. */
async function loadCatalogArchive(
  query: (sql: string) => Promise<unknown>,
  files: DuckDbArchiveFile[],
  dir: string,
): Promise<DuckDbLeftOut[]> {
  const script = (name: string) => {
    const file = files.find((f) => f.name === name);
    if (!file) return [];
    const sql = new TextDecoder().decode(file.bytes);
    return splitDuckDbStatements(sql.split("'{{dir}}/").join(`'${dir}/`));
  };

  // Round after round, until one gets nothing further: whatever a view reads
  // has been created by the time its turn comes again.
  let waiting = script("schema.sql");
  let failed: DuckDbLeftOut[] = [];
  while (waiting.length > 0) {
    failed = [];
    for (const statement of waiting) {
      try {
        await query(statement);
      } catch (err) {
        failed.push({
          statement,
          reason: err instanceof Error ? err.message : String(err),
        });
      }
    }
    if (failed.length === waiting.length) break;
    waiting = failed.map((f) => f.statement);
  }
  const lost = failed.find(
    (f) => !/^CREATE\s+(VIEW|MACRO)\b/i.test(f.statement.trim()),
  );
  if (lost) throw new Error(lost.reason);

  for (const statement of script("load.sql")) await query(statement);
  return failed;
}

/** Write a real `.duckdb` file holding the contents of a catalog archive.
 *
 *  The obvious route does not work in this build: ATTACH a registered
 *  buffer, copy the catalog into it, DETACH, read the buffer back. DuckDB
 *  1.4 keeps the file open after DETACH (and after re-opening the instance
 *  on `:memory:`), and duckdb-wasm refuses to copy a buffer that is still
 *  open, so the export failed every time with an empty error.
 *
 *  What does work is letting DuckDB write to a file it does not own: a
 *  second, throwaway instance opens an OPFS file as its database, loads
 *  the archive, checkpoints and is terminated, which is the one thing that
 *  reliably releases the file. The bytes are then read from OPFS like any
 *  other file and the scratch file is removed. The reader's own instance is
 *  never touched, so a failure here cannot disturb their session. */
async function writeNativeDuckDbImage(
  files: DuckDbArchiveFile[],
): Promise<DuckDbExport> {
  const storage = typeof navigator === "undefined" ? undefined : navigator.storage;
  if (!storage?.getDirectory) {
    throw new Error(
      "This browser has no private file storage (OPFS), which writing a .duckdb file needs. Export a SQL dump instead.",
    );
  }
  const root = await storage.getDirectory();
  const name = `_dataslope_export_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}.duckdb`;
  const duckdb = await loadDuckDbModule();
  const { db: scratch } = await instantiateDuckDb();
  let leftOut: DuckDbLeftOut[] = [];
  try {
    try {
      if (!scratch.open) throw new Error("no file-backed databases");
      await scratch.open({
        path: `opfs://${name}`,
        accessMode: duckdb.DuckDBAccessMode?.READ_WRITE ?? 3,
      });
      const scratchConn = await scratch.connect();
      const dir = "_archive";
      for (const file of files) {
        if (isArchiveScript(file.name)) continue;
        await scratch.registerFileBuffer(`${dir}/${file.name}`, file.bytes);
      }
      leftOut = await loadCatalogArchive(
        (sql) => scratchConn.query(sql),
        files,
        dir,
      );
      await scratchConn.query("CHECKPOINT");
      await scratchConn.close();
    } finally {
      // Terminating the worker is what releases the file.
      await scratch.terminate();
    }
    const handle = await root.getFileHandle(name);
    const image = new Uint8Array(await (await handle.getFile()).arrayBuffer());
    return { image, leftOut };
  } catch (err) {
    const detail = err instanceof Error ? err.message.trim() : "";
    throw new Error(
      `Could not write the .duckdb file${detail ? ` (${detail})` : ""}. Export a SQL dump instead.`,
    );
  } finally {
    for (const leftover of [name, `${name}.wal`]) {
      try {
        await root.removeEntry(leftover);
      } catch {
        /* never created, or already gone */
      }
    }
  }
}

// ─── Engine interface ───────────────────────────────────────────────

export interface DuckDbEngine {
  loadSampleDatabase: (id: string) => Promise<DuckDbSampleDatabase>;
  loadBlankDatabase: () => Promise<DuckDbSampleDatabase>;
  exec: (sql: string) => Promise<(QueryExecResult | null)[]>;
  execParams: (sql: string, params: unknown[]) => Promise<QueryExecResult[]>;
  execPaged: (
    sql: string,
    pageSize: number,
    offset: number,
  ) => Promise<{ result: QueryExecResult[]; totalCount: number }>;
  listSchemas: (includeSystem?: boolean) => Promise<string[]>;
  createSchema: (name: string) => Promise<void>;
  listTables: (schema?: string) => Promise<string[]>;
  listViews: (schema?: string) => Promise<string[]>;
  listIndexes: (schema?: string) => Promise<string[]>;
  /** DuckDB has no triggers; always empty. Kept so schema-refresh code can
   *  call either engine unconditionally. */
  listTriggers: () => Promise<string[]>;
  listSequences: (schema?: string) => Promise<string[]>;
  listColumns: (name: string, schema?: string) => Promise<TableColumnInfo[]>;
  listForeignKeys: (name: string, schema?: string) => Promise<ForeignKeyInfo[]>;
  getColumnConstraintInfo: (tableName: string, schema?: string) => Promise<ColumnConstraintInfo[]>;
  createTable: (name: string, columns: ColumnSpec[], schema?: string) => Promise<void>;
  /** The statements `rebuildTable` would run for `spec`, in order, without
   *  running them. */
  previewRebuild: (spec: TableRebuildSpec, schema?: string) => Promise<string[]>;
  rebuildTable: (spec: TableRebuildSpec, schema?: string) => Promise<void>;
  dropEntity: (
    name: string,
    kind: "table" | "view" | "index" | "trigger" | "sequence",
    schema?: string,
  ) => Promise<void>;
  truncateTable: (name: string, schema?: string) => Promise<void>;
  getDDL: (name: string, schema?: string) => Promise<string>;
  deleteRows: (
    tableName: string,
    pkColumns: string[],
    pkRows: ReadonlyArray<ReadonlyArray<unknown>>,
    schema?: string,
  ) => Promise<number>;
  /** Update individual cells, one UPDATE per row. Returns the number of
   *  cells. */
  updateRows: (
    tableName: string,
    updates: readonly CellUpdate[],
    schema?: string,
  ) => Promise<number>;
  insertRow: (
    tableName: string,
    columnNames: string[],
    values: unknown[],
    schema?: string,
  ) => Promise<void>;
  /** Register a file's bytes with DuckDB's virtual filesystem
   *  (queryable via `read_csv_auto`, `read_parquet`, …). */
  registerFileBuffer: (name: string, buffer: Uint8Array) => Promise<void>;
  /** Bytes of a previously registered file, or null if unregistered or
   *  the WASM build lacks `copyFileToBuffer`. */
  readFileBuffer: (name: string) => Promise<Uint8Array | null>;
  /** Remove a file from the virtual filesystem. Safe on unregistered names. */
  dropFile: (name: string) => Promise<void>;
  /** Import a SQL dump as a new blank database. On failure the previous
   *  sample is restored, then the SQL error is rethrown. */
  importSqlDump: (sql: string) => Promise<DuckDbSampleDatabase>;
  /** A native `.duckdb` file of the whole catalog, for downloading. Can
   *  fail on a DuckDB build that cannot read back a file it attached. */
  exportBinaryImage: () => Promise<DuckDbExport>;
  /** The whole catalog as a catalog archive: what the workspace snapshot
   *  stores and what cloud and share bundles carry. `importBinaryImage`
   *  reads it back. */
  exportCatalogArchive: () => Promise<Uint8Array>;
  /** Replace the catalog from a catalog archive or a native `.duckdb`
   *  image. On failure the previous sample is restored, mirroring
   *  importSqlDump. */
  importBinaryImage: (bytes: Uint8Array) => Promise<DuckDbSampleDatabase>;
  /** The views and macros the last restore or import had to leave out. They
   *  are handed over once: the next saved copy does not have them. */
  takeLeftOut: () => DuckDbLeftOut[];
  /** Why this workspace's saved database could not be opened, null when it
   *  was, or when there was none. An engine with a reason saves nothing, so
   *  the file stays as it was. */
  restoreFailure: () => string | null;
  /** Keep the file that would not open under another name. The next engine
   *  opened on the workspace starts from the sample. */
  setSavedDatabaseAside: () => Promise<void>;
  /** Whole-database export as a portable SQL script (CREATE TABLE / INSERT). */
  exportDatabase: () => Promise<{ data: Uint8Array; mimeType: string; suggestedExtension: string }>;
  activeSample: () => DuckDbSampleDatabase;
  runtimeVersion: () => string;
  /** Close the engine's connection. The shared module stays alive across
   *  navigations on purpose; only the per-engine connection is released so
   *  its schema work can't interleave with a freshly created engine. */
  destroy: () => Promise<void>;
}

/** Drop everything the user made before loading a sample or a saved database,
 *  so revisits/switches never hit "already exists" errors. Other schemas go
 *  whole; in main, views first, then
 *  tables in iterative passes (CASCADE first, plain DROP for older builds
 *  that reject it) — avoids computing a topological FK order. */
async function cleanDuckDbSchema(conn: DuckDbConnection): Promise<void> {
  async function listNames(sql: string): Promise<string[]> {
    const t = await conn.query(sql);
    const out: string[] = [];
    for (let r = 0; r < t.numRows; r++) {
      const v = t.getChildAt(0)?.get(r);
      if (v != null) out.push(String(v));
    }
    return out;
  }

  async function remainingTables(): Promise<string[]> {
    return listNames(
      `SELECT table_name FROM duckdb_tables() WHERE schema_name = 'main' AND NOT internal`,
    );
  }

  const schemas = await listNames(
    `SELECT schema_name FROM duckdb_schemas() WHERE database_name = current_database() AND NOT internal`,
  );
  for (const schema of schemas) {
    await conn.query(`DROP SCHEMA IF EXISTS ${quoteIdent(schema)} CASCADE`);
  }

  const views = await listNames(
    `SELECT view_name FROM duckdb_views() WHERE schema_name = 'main' AND NOT internal`,
  );
  for (const v of views) {
    try {
      await conn.query(`DROP VIEW IF EXISTS ${quoteIdent(v)} CASCADE`);
    } catch {
      try {
        await conn.query(`DROP VIEW IF EXISTS ${quoteIdent(v)}`);
      } catch {
        /* surface as a remaining-table error below if it matters */
      }
    }
  }

  let remaining = await remainingTables();
  while (remaining.length > 0) {
    const before = remaining.length;
    for (const t of remaining) {
      try {
        await conn.query(`DROP TABLE IF EXISTS ${quoteIdent(t)} CASCADE`);
      } catch {
        try {
          await conn.query(`DROP TABLE IF EXISTS ${quoteIdent(t)}`);
        } catch {
          // Still has dependents, leave it for the next pass.
        }
      }
    }
    remaining = await remainingTables();
    if (remaining.length >= before) {
      // No progress (circular FKs or silent DROP failures): drop each
      // table's FK constraints individually and retry once.
      for (const t of remaining) {
        const safe = t.replace(/'/g, "''");
        const fks = await listNames(
          `SELECT constraint_name FROM duckdb_constraints() WHERE schema_name = 'main' AND table_name = '${safe}' AND constraint_type = 'FOREIGN KEY' AND constraint_name IS NOT NULL`,
        );
        for (const fk of fks) {
          try {
            await conn.query(
              `ALTER TABLE ${quoteIdent(t)} DROP CONSTRAINT ${quoteIdent(fk)}`,
            );
          } catch {
            /* ignore, final DROP TABLE will surface a useful error */
          }
        }
      }
      for (const t of remaining) {
        try {
          await conn.query(`DROP TABLE IF EXISTS ${quoteIdent(t)}`);
        } catch {
          /* will be reported below */
        }
      }
      remaining = await remainingTables();
      if (remaining.length > 0) {
        throw new Error(
          `Failed to clear DuckDB catalog: tables still present after cleanup: ${remaining.join(", ")}`,
        );
      }
      break;
    }
  }

  const seqs = await listNames(
    `SELECT sequence_name FROM duckdb_sequences() WHERE schema_name = 'main'`,
  );
  for (const s of seqs) {
    try {
      await conn.query(`DROP SEQUENCE IF EXISTS ${quoteIdent(s)}`);
    } catch {
      /* ignore, sample SQL would re-create any name conflicts explicitly */
    }
  }

  // Last, because a table's column can use a type and a view a macro.
  const leftovers = await listNames(
    `SELECT 'TYPE "' || replace(type_name, '"', '""') || '"' FROM duckdb_types()
      WHERE database_name = current_database() AND schema_name = 'main' AND NOT internal
     UNION ALL
     SELECT DISTINCT CASE function_type WHEN 'table_macro' THEN 'MACRO TABLE "' ELSE 'MACRO "' END
            || replace(function_name, '"', '""') || '"' FROM duckdb_functions()
      WHERE database_name = current_database() AND schema_name = 'main' AND NOT internal
        AND function_type IN ('macro', 'table_macro')`,
  );
  for (const leftover of leftovers) {
    await conn.query(`DROP ${leftover}`);
  }
}

// Every workspace engine shares one module-level catalog, and a page left and
// reopened (or StrictMode's double effects) has two of them for a moment. So
// whatever fills or empties the catalog waits its turn here: opening an
// engine, switching its database, and the last save of one being closed.
let _catalogChain: Promise<unknown> = Promise.resolve();

function inCatalogTurn<T>(run: () => Promise<T>): Promise<T> {
  const next = _catalogChain.then(run, run);
  // Swallow rejection on the chain so one failure doesn't poison subsequent
  // calls; the error still reaches the caller via `next`.
  _catalogChain = next.catch(() => undefined);
  return next;
}

/** The newest workspace engine asked for. An older one still winding down
 *  must not save: the catalog it would read belongs to this one. */
let _catalogOwner = 0;

const bootstrapDatabase = (sample: DuckDbSampleDatabase, db: AsyncDuckDB) =>
  inCatalogTurn(() => seedDatabase(sample, db));

async function seedDatabase(
  sample: DuckDbSampleDatabase,
  db: AsyncDuckDB,
): Promise<DuckDbConnection> {
  // Download remote payloads before the cleanup step so a failed
  // download leaves the current catalog intact.
  const seedSql = sample.remoteSql
    ? await fetchDatasetText(sample.remoteSql)
    : sample.sql;
  const remoteFiles = await Promise.all(
    (sample.remoteFiles ?? []).map(async (file) => ({
      name: file.registerAs ?? datasetFileName(file.path),
      bytes: await fetchDatasetBytes(file.path),
    })),
  );
  const conn = await db.connect();
  // Force consistent timestamp formatting for reproducible output.
  await conn.query("SET TimeZone='UTC'");
  await cleanDuckDbSchema(conn);
  for (const { name, bytes } of remoteFiles) {
    // Drop any same-named file first (re-register throws). Hand DuckDB a
    // copy: the buffer is transferred to its worker, which would detach
    // the module-level bytes cache.
    try {
      await db.dropFile?.(name);
    } catch {
      /* not registered yet */
    }
    await db.registerFileBuffer(name, bytes.slice());
  }
  if (seedSql && seedSql.trim()) {
    const stmts = splitDuckDbStatements(seedSql);
    for (const stmt of stmts) {
      await conn.query(stmt);
    }
  }
  return conn;
}

export function createDuckDbEngine(
  initialSampleId: string,
  workspaceId?: string | null,
  onProgress?: (fraction: number) => void,
): Promise<DuckDbEngine> {
  if (!workspaceId) return openEngine(initialSampleId, null, 0, onProgress);
  const turn = ++_catalogOwner;
  return inCatalogTurn(() =>
    openEngine(initialSampleId, workspaceId, turn, onProgress),
  );
}

async function openEngine(
  initialSampleId: string,
  workspaceId: string | null,
  turn: number,
  onProgress?: (fraction: number) => void,
): Promise<DuckDbEngine> {
  let sample = findDuckDbSampleDatabase(initialSampleId);
  // Learn blocks (no workspaceId) get an isolated instance so they can't
  // clobber each other's catalog; the Playground keeps the singleton.
  const isolated = !workspaceId;
  const { db } = await getDuckDbInstance(isolated, onProgress);
  // A workspace engine is opened in its turn already.
  let conn = await (isolated ? bootstrapDatabase : seedDatabase)(sample, db);
  let destroyed = false;

  // ─── OPFS persistence ───────────────────────────────────────────────
  // DuckDB-Wasm has no native OPFS VFS, so persistence is periodic
  // snapshot-and-restore against the workspace's OPFS `db/duckdb.db`;
  // databaseStorage.writeDatabase debounces and flushes on pagehide.
  const DUCKDB_FILE = "duckdb.db";
  let snapshotTimer: ReturnType<typeof setTimeout> | null = null;
  let snapshotRun: Promise<void> | null = null;
  let snapshotPending = false;
  /** Why the saved database could not be opened. Set, it also stops the
   *  snapshots, which would write the sample over it. */
  let restoreFailure: string | null = null;
  /** What the last import or restore left out, until the caller takes it. */
  let leftOut: DuckDbLeftOut[] = [];

  const canSave = () =>
    !!workspaceId && !destroyed && restoreFailure === null && turn === _catalogOwner;

  /** Resolves once the catalog as it is now has been handed to storage. */
  function takeSnapshot(): Promise<void> {
    if (!canSave()) return Promise.resolve();
    return saveCatalog(workspaceId!);
  }

  function saveCatalog(id: string): Promise<void> {
    // Asked for during a save, it runs again after: that one may already have
    // read past the change.
    snapshotPending = true;
    snapshotRun ??= (async () => {
      try {
        const { writeDatabase } = await import("../opfs/databaseStorage");
        while (snapshotPending) {
          snapshotPending = false;
          writeDatabase(id, DUCKDB_FILE, await exportCatalogArchive());
        }
      } catch {
        // Snapshots are best-effort; the in-memory DB is still intact.
        snapshotPending = false;
      } finally {
        snapshotRun = null;
      }
    })();
    return snapshotRun;
  }

  function scheduleSnapshot(delayMs = 1500): void {
    if (!workspaceId) return;
    if (snapshotTimer) clearTimeout(snapshotTimer);
    snapshotTimer = setTimeout(() => {
      snapshotTimer = null;
      void takeSnapshot();
    }, delayMs);
  }

  /** Run a pending snapshot now instead of waiting out its debounce.
   *
   *  Without this the database was simply not persisted: `writeDatabase`
   *  flushes on pagehide, but a snapshot taken 1.5s after the statement had
   *  not called it yet, so a reload within that window found nothing to
   *  restore and silently dropped every user-created table. Uploaded files go
   *  straight to `writeDatabase`, which is why those survived and made the
   *  loss look arbitrary. */
  function flushPendingSnapshot(): void {
    if (!workspaceId || destroyed) return;
    if (snapshotTimer) {
      clearTimeout(snapshotTimer);
      snapshotTimer = null;
    }
    void takeSnapshot().then(async () => {
      const { flushDatabaseWrites } = await import("../opfs/databaseStorage");
      await flushDatabaseWrites();
    });
  }

  // `visibilitychange` fires before `pagehide` on a reload, which buys the
  // snapshot the most time; both are registered because neither is reliable
  // alone across browsers.
  const onHide = () => {
    if (typeof document === "undefined" || document.visibilityState === "hidden") {
      flushPendingSnapshot();
    }
  };
  if (typeof window !== "undefined" && workspaceId) {
    window.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
  }

  /** A native `.duckdb` file of the whole catalog, for the "Export as
   *  .duckdb" menu item. Attempted the documented way (ATTACH a file, copy
   *  the catalog in, DETACH, read the file); whether the last step works
   *  depends on the DuckDB build, so a failure there is reported plainly. */
  /** A native `.duckdb` file of the current catalog. */
  async function exportAsBinaryInternal(): Promise<DuckDbExport> {
    const files = unpackDuckDbArchive(await exportCatalogArchive());
    if (!files) throw new Error("The database export produced no archive.");
    return writeNativeDuckDbImage(files);
  }

  const dropArchiveFiles = async (names: readonly string[]) => {
    for (const name of names) {
      try {
        await db.dropFile?.(name);
      } catch {
        /* never registered, or already gone */
      }
    }
  };

  /** The whole catalog as a catalog archive (see above). Parquet keeps
   *  types exactly; CSV is the fallback for a build where the Parquet
   *  extension cannot load (it is fetched on first use). */
  async function exportCatalogArchive(): Promise<Uint8Array> {
    if (!db.copyFileToBuffer || !db.globFiles) {
      throw new Error("This DuckDB-Wasm build cannot read back exported files.");
    }
    const dir = `${SNAPSHOT_DIR_PREFIX}${++duckRebuildCounter}`;
    const listed = async () => (await db.globFiles!(`${dir}/*`)).map((f) => f.fileName);
    try {
      try {
        await conn.query(`EXPORT DATABASE '${dir}' (FORMAT PARQUET)`);
      } catch {
        await dropArchiveFiles(await listed());
        await conn.query(`EXPORT DATABASE '${dir}' (FORMAT CSV)`);
      }
      const files: DuckDbArchiveFile[] = [];
      for (const path of await listed()) {
        files.push({
          name: path.slice(dir.length + 1),
          bytes: await db.copyFileToBuffer(path),
        });
      }
      if (!files.some((f) => f.name === "schema.sql")) {
        throw new Error("The database export produced no schema.");
      }
      // `load.sql` names its data files by the export directory; the
      // import side puts them under a directory of its own.
      const decoder = new TextDecoder();
      const encoder = new TextEncoder();
      return packDuckDbArchive(
        files.map((f) =>
          f.name === "load.sql"
            ? {
                name: f.name,
                bytes: encoder.encode(
                  decoder.decode(f.bytes).split(`'${dir}/`).join("'{{dir}}/"),
                ),
              }
            : f,
        ),
      );
    } finally {
      await dropArchiveFiles(await listed().catch(() => []));
    }
  }

  /** Load a catalog archive into the (already emptied) current catalog of
   *  `target`. Runs in one transaction, so a failed import leaves nothing
   *  half-loaded. */
  async function importCatalogArchive(
    target: DuckDbConnection,
    files: DuckDbArchiveFile[],
    prepare?: () => Promise<void>,
  ): Promise<void> {
    const dir = `_playground_restore_${++duckRebuildCounter}`;
    const paths: string[] = [];
    try {
      for (const file of files) {
        if (isArchiveScript(file.name)) continue;
        const path = `${dir}/${file.name}`;
        paths.push(path);
        await db.registerFileBuffer(path, file.bytes);
      }
      await target.query("BEGIN TRANSACTION");
      try {
        await prepare?.();
        const missing = await loadCatalogArchive(
          (sql) => target.query(sql),
          files,
          dir,
        );
        await target.query("COMMIT");
        leftOut = missing;
      } catch (err) {
        try {
          await target.query("ROLLBACK");
        } catch {
          /* ignore */
        }
        throw err;
      }
    } finally {
      await dropArchiveFiles(paths);
    }
  }

  /** Load a native `.duckdb` image (a real exported file, or a snapshot
   *  from before the archive format) into the current catalog of `target`. */
  async function importDuckDbImage(
    target: DuckDbConnection,
    bytes: Uint8Array,
    prepare?: () => Promise<void>,
  ): Promise<void> {
    const importFile = `_playground_import_${++duckRebuildCounter}.duckdb`;
    const alias = "_playground_import_alias";
    await db.registerFileBuffer(importFile, bytes);
    try {
      // Opened before anything is cleared for it: most files that will not
      // load fail here.
      await target.query(
        `ATTACH '${importFile}' AS ${quoteIdent(alias)} (READ_ONLY)`,
      );
      await prepare?.();
      await copyDuckDbCatalog((sql) => target.query(sql), alias, "memory");
      await target.query(`DETACH ${quoteIdent(alias)}`);
    } finally {
      try {
        await target.query(`DETACH ${quoteIdent(alias)}`);
      } catch {
        /* already detached */
      }
      await dropArchiveFiles([importFile]);
    }
  }

  /** Either format, told apart by its first bytes. */
  async function importCatalogBytes(
    target: DuckDbConnection,
    bytes: Uint8Array,
    prepare?: () => Promise<void>,
  ): Promise<void> {
    const archive = unpackDuckDbArchive(bytes);
    if (archive) await importCatalogArchive(target, archive, prepare);
    else await importDuckDbImage(target, bytes, prepare);
  }

  /** Put the workspace's uploaded files back in DuckDB's virtual filesystem,
   *  which starts out empty. */
  async function registerWorkspaceFiles(id: string): Promise<void> {
    try {
      const { loadDataFiles, readDataFile } = await import(
        "../files/opfsDataStorage"
      );
      for (const entry of await loadDataFiles(id)) {
        if (entry.isFolder) continue;
        const bytes = await readDataFile(id, entry.path);
        if (!bytes) continue;
        try {
          await db.registerFileBuffer(entry.path, bytes);
        } catch {
          /* one unreadable file; the Files panel still lists it. */
        }
      }
    } catch {
      /* no OPFS: nothing was uploaded either. */
    }
  }

  /** Restore a saved snapshot, replacing the freshly-bootstrapped sample
   *  data. False when nothing was saved. A snapshot that will not open sets
   *  `restoreFailure` and leaves the sample data as it was. */
  async function restoreFromOpfs(id: string): Promise<boolean> {
    try {
      const { readDatabase } = await import("../opfs/databaseStorage");
      const bytes = await readDatabase(id, DUCKDB_FILE);
      if (!bytes || bytes.byteLength === 0) return false;
      // The sample is cleared inside the import's own transaction where the
      // format allows it, so a snapshot that will not load leaves it alone.
      await importCatalogBytes(conn, bytes, () => cleanDuckDbSchema(conn));
    } catch (err) {
      restoreFailure = err instanceof Error ? err.message : String(err);
    }
    return true;
  }

  if (workspaceId) {
    // First, because a saved view may read one of them.
    await registerWorkspaceFiles(workspaceId);
    const restored = await restoreFromOpfs(workspaceId);
    if (!restored) {
      // First visit: take an initial snapshot so the file exists next time.
      scheduleSnapshot(0);
    }
  }

  /** True inside a transaction the user began: only there do two queries
   *  share a transaction id. */
  async function inOpenTransaction(): Promise<boolean> {
    const before = await rowsFor("SELECT txid_current()");
    const after = await rowsFor("SELECT txid_current()");
    return String(before[0]?.[0]) === String(after[0]?.[0]);
  }

  async function rowsFor(sql: string, params?: unknown[]): Promise<unknown[][]> {
    let prepared = sql;
    if (params && params.length > 0) {
      // Inlining literals is acceptable here: every call site passes
      // trusted identifiers from the catalog.
      let out = "";
      let pIdx = 0;
      for (let i = 0; i < sql.length; i++) {
        const c = sql[i];
        if (c === "?" && pIdx < params.length) {
          const v = params[pIdx++];
          if (v === null || v === undefined) {
            out += "NULL";
          } else if (typeof v === "number" || typeof v === "bigint") {
            out += String(v);
          } else {
            out += `'${String(v).replace(/'/g, "''")}'`;
          }
        } else {
          out += c;
        }
      }
      prepared = out;
    }
    const table = await conn.query(prepared);
    const fields = table.schema.fields;
    const vectors = fields.map((_f, i) => table.getChildAt(i));
    const result: unknown[][] = [];
    for (let r = 0; r < table.numRows; r++) {
      const row: unknown[] = new Array(fields.length);
      for (let c = 0; c < fields.length; c++) {
        const vec = vectors[c];
        row[c] = vec ? vec.get(r) : null;
      }
      result.push(row);
    }
    return result;
  }

  // Run a statement with positional `?` parameters so user values reach
  // DuckDB as typed params, never hand-built literals. Closes the statement.
  async function runParams(
    sql: string,
    params: unknown[],
  ): Promise<DuckDbArrowTable> {
    const stmt = await conn.prepare(sql);
    try {
      return await stmt.query(...params.map(toBindParam));
    } finally {
      try {
        await stmt.close();
      } catch {
        /* ignore */
      }
    }
  }

  /** Reads the table as it is now and works out the statements that turn it
   *  into `spec`. They belong in one transaction. */
  async function planRebuild(
    spec: TableRebuildSpec,
    schema: string,
  ): Promise<string[]> {
    const finalName = spec.newName.trim();
    if (!finalName) throw new Error("Table name cannot be empty.");
    const columns = spec.columns
      .filter((col) => col.name.trim())
      .map((col) => ({
        ...col,
        name: col.name.trim(),
        type: (col.type || "INTEGER").trim(),
      }));
    if (columns.length === 0)
      throw new Error("A table must have at least one column.");
    for (const col of columns) {
      if (
        col.autoIncrement &&
        !col.generated &&
        !IDENTITY_TYPES.has(col.type.toLowerCase().split("(")[0].trim())
      ) {
        throw new Error(
          `Column "${col.name}" must use an integer type for IDENTITY.`,
        );
      }
    }

    const original = spec.originalName;
    const lit = (value: string) => `'${value.replace(/'/g, "''")}'`;
    const ofTable = `schema_name = ${lit(schema)} AND table_name = ${lit(original)}`;
    const [
      currentCols,
      currentFks,
      constraintRows,
      indexRows,
      inboundRows,
      definitionRows,
    ] = await Promise.all([
      engine.listColumns(original, schema),
      engine.listForeignKeys(original, schema),
      rowsFor(
        `SELECT constraint_type, constraint_text, constraint_column_names,
                referenced_table, referenced_column_names
         FROM duckdb_constraints()
         WHERE ${ofTable}
           AND constraint_type IN ('CHECK', 'UNIQUE', 'FOREIGN KEY')`,
      ),
      rowsFor(
        `SELECT index_name, is_unique, sql FROM duckdb_indexes()
         WHERE ${ofTable} AND sql IS NOT NULL
         ORDER BY index_name`,
      ),
      rowsFor(
        `SELECT DISTINCT table_name FROM duckdb_constraints()
         WHERE constraint_type = 'FOREIGN KEY'
           AND schema_name = ${lit(schema)}
           AND referenced_table = ${lit(original)}
           AND table_name <> ${lit(original)}`,
      ),
      rowsFor(`SELECT sql FROM duckdb_tables() WHERE ${ofTable}`),
    ]);
    const currentByName = new Map(currentCols.map((c) => [c.name, c]));
    const fkByCol = new Map(
      currentFks.filter((fk) => !fk.composite).map((fk) => [fk.from, fk]),
    );
    const isSequenceDefault = (expr: string | null | undefined) =>
      /^nextval\s*\(/i.test((expr ?? "").trim());

    // ── The cheap, lossless path: nothing existing changed, and every new
    //    column is one `ALTER TABLE … ADD COLUMN` can express. DuckDB
    //    allows that even on a table other tables reference, which a
    //    rebuild never can. ──
    const kept = columns.filter(
      (col) => col.originalName && currentByName.has(col.originalName),
    );
    const added = columns.filter(
      (col) => !col.originalName || !currentByName.has(col.originalName),
    );
    const norm = (value: string | null | undefined) =>
      (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
    const untouched =
      finalName === original &&
      kept.length === currentCols.length &&
      kept.every((col, i) => {
        const was = currentCols[i];
        if (col.originalName !== was.name || col.name !== was.name) return false;
        const wasAuto = isSequenceDefault(was.defaultValue);
        const fk = fkByCol.get(was.name);
        const wantFk = col.foreignKey;
        return (
          norm(col.type) === norm(was.type) &&
          Boolean(col.notNull) === Boolean(was.notNull) &&
          Boolean(col.primaryKey) === was.pk > 0 &&
          Boolean(col.unique) === Boolean(was.unique) &&
          Boolean(col.autoIncrement) === wasAuto &&
          (wasAuto || norm(col.defaultValue) === norm(was.defaultValue)) &&
          (col.generated?.expression.trim() ?? null) ===
            (was.generated?.expression.trim() ?? null) &&
          (wantFk?.table ?? "") === (fk?.table ?? "") &&
          (wantFk?.column ?? "") === (fk?.to ?? "")
        );
      });
    const addable = added.every(
      (col) =>
        !col.primaryKey &&
        !col.unique &&
        !col.notNull &&
        !col.autoIncrement &&
        !col.generated &&
        !col.foreignKey,
    );
    // New columns have to follow every existing one, since that is where
    // ADD COLUMN puts them.
    const addedLast = columns
      .slice(0, kept.length)
      .every((col) => col.originalName && currentByName.has(col.originalName));
    if (untouched && addable && addedLast) {
      return added.map(
        (col) =>
          `ALTER TABLE ${duckDbName(schema, original)} ADD COLUMN ${renderDuckDbColumnDef(col)}`,
      );
    }

    // ── Everything else is a rebuild: DuckDB refuses most ALTERs on a
    //    table that has an index, and cannot change keys in place. ──
    if (inboundRows.length > 0) {
      const tables = inboundRows.map((r) => `"${String(r[0])}"`).join(", ");
      throw new Error(
        `DuckDB cannot change "${original}" while ${tables} ${inboundRows.length === 1 ? "references" : "reference"} it with a foreign key. ` +
          `Adding plain columns works; for anything else, drop that foreign key first.`,
      );
    }

    const renameMap = new Map<string, string>();
    for (const col of columns) {
      if (col.originalName && col.originalName !== col.name) {
        renameMap.set(col.originalName, col.name);
      }
    }
    const keptSources = new Set(kept.map((col) => col.originalName!.toLowerCase()));
    const droppedNames = currentCols
      .map((c) => c.name)
      .filter((name) => !keptSources.has(name.toLowerCase()));
    const mentions = (sql: string, name: string) =>
      new RegExp(
        `(?<![\\w"])"?${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"?(?![\\w"])`,
        "i",
      ).test(sql);

    // The form names this table and its columns as they were, in a generated
    // column's expression and in a foreign key back to the table itself.
    const patched = columns.map((col) => ({
      ...col,
      generated: col.generated && {
        ...col.generated,
        expression: renameIdentifiers(col.generated.expression, renameMap),
      },
      foreignKey:
        col.foreignKey?.table === original
          ? {
              ...col.foreignKey,
              table: finalName,
              column: renameMap.get(col.foreignKey.column) ?? col.foreignKey.column,
            }
          : col.foreignKey,
    }));

    // What the form does not model is read from the catalog and declared
    // again: CHECKs, and keys over several columns. Each goes when a column
    // it uses does, as it would under any ALTER.
    const keyList = (names: readonly string[]) =>
      names.map((name) => quoteIdent(renameMap.get(name) ?? name)).join(", ");
    const extraConstraints: string[] = [];
    for (const [type, text, names, parent, parentNames] of constraintRows) {
      if (type === "CHECK") {
        const check = String(text ?? "").trim();
        if (!check || droppedNames.some((name) => mentions(check, name))) continue;
        extraConstraints.push(renameIdentifiers(check, renameMap));
        continue;
      }
      const members = parseConstraintColumnNames(names);
      if (members.length < 2) continue;
      if (members.some((name) => droppedNames.includes(name))) continue;
      if (type === "UNIQUE") {
        extraConstraints.push(`UNIQUE (${keyList(members)})`);
        continue;
      }
      const targets = parseConstraintColumnNames(parentNames);
      const self = String(parent) === original;
      if (self && targets.some((name) => droppedNames.includes(name))) continue;
      extraConstraints.push(
        `FOREIGN KEY (${keyList(members)}) REFERENCES ${duckDbName(schema, self ? finalName : String(parent))}(${
          self ? keyList(targets) : targets.map(quoteIdent).join(", ")
        })`,
      );
    }
    const collations = new Map<string, string>();
    for (const parsed of parseCreateTable(String(definitionRows[0]?.[0] ?? ""))
      ?.columns ?? []) {
      const collate = parsed.clauses.find((c) => c.kind === "collate");
      const col = patched.find((c) => c.originalName === parsed.name);
      // Only text has one, so it goes with a change to another type.
      if (collate && col && /char|text|string/i.test(col.type)) {
        collations.set(col.name, collate.text);
      }
    }

    // Sequence defaults: an existing one is reused verbatim so numbering
    // carries on; a newly auto-numbered column gets a sequence that starts
    // past the values already in it.
    const sequenceDefaults = new Map<string, string>();
    const newSequences: { name: string; column: string; source: string | null }[] = [];
    for (const col of patched) {
      if (!col.autoIncrement || col.generated) continue;
      const was = col.originalName ? currentByName.get(col.originalName) : undefined;
      if (was && isSequenceDefault(was.defaultValue)) {
        sequenceDefaults.set(col.name, String(was.defaultValue).trim());
        continue;
      }
      const seq = duckDbSequenceName(finalName, col.name);
      newSequences.push({ name: seq, column: col.name, source: was?.name ?? null });
      sequenceDefaults.set(col.name, nextvalOf(schema, seq));
    }

    const copyable = patched.filter(
      (col) =>
        col.originalName && currentByName.has(col.originalName) && !col.generated,
    );
    const targetCols = copyable.map((col) => quoteIdent(col.name)).join(", ");
    const stageCols = copyable
      .map((col) => `${quoteIdent(col.originalName!)} AS ${quoteIdent(col.name)}`)
      .join(", ");
    const indexSqls = indexRows.flatMap(([name, isUnique, sql]) => {
      const index = indexKeyList(String(sql));
      if (!index || droppedNames.some((col) => mentions(index.keys, col))) {
        return [];
      }
      return [
        `CREATE ${isUnique ? "UNIQUE " : ""}INDEX ${quoteIdent(String(name))} ON ${duckDbName(schema, finalName)} (${renameIdentifiers(index.keys, renameMap)})${index.tail ? ` ${index.tail}` : ""}`,
      ];
    });

    // The rows wait in a plain staging table while the real one is dropped
    // and recreated under its own name, so a failed constraint reports
    // the table the reader knows, not an internal one.
    const stage = duckDbName(
      schema,
      `${original}__tmp_rebuild_${duckRebuildCounter + 1}`,
    );
    const statements: string[] = [];
    for (const seq of newSequences) {
      let start = 1;
      if (seq.source) {
        const rows = await rowsFor(
          `SELECT COALESCE(MAX(${quoteIdent(seq.source)}), 0) + 1 FROM ${duckDbName(schema, original)}`,
        );
        start = Math.max(1, Number(rows[0]?.[0] ?? 1));
      }
      statements.push(
        `CREATE SEQUENCE IF NOT EXISTS ${duckDbName(schema, seq.name)} START ${start}`,
      );
    }
    if (copyable.length > 0) {
      statements.push(
        `CREATE TABLE ${stage} AS SELECT ${stageCols} FROM ${duckDbName(schema, original)}`,
      );
    }
    statements.push(
      `DROP TABLE ${duckDbName(schema, original)}`,
      renderDuckDbCreateTable(schema, finalName, patched, {
        sequenceDefaults,
        collations,
        extraConstraints,
      }),
    );
    if (copyable.length > 0) {
      statements.push(
        `INSERT INTO ${duckDbName(schema, finalName)} (${targetCols}) SELECT ${targetCols} FROM ${stage}`,
        `DROP TABLE ${stage}`,
      );
    }
    return [...statements, ...indexSqls];
  }

  /** Names of the views that work right now, qualified. DuckDB keeps a view as
   *  text and only finds out that a column it reads is gone when the view is
   *  next used. */
  async function workingViews(): Promise<string[]> {
    const rows = await rowsFor(
      `SELECT schema_name, view_name FROM duckdb_views()
       WHERE NOT internal AND database_name = current_database()
       ORDER BY schema_name, view_name`,
    );
    const names: string[] = [];
    for (const [schema, view] of rows) {
      const name = duckDbName(String(schema), String(view));
      try {
        await conn.query(`DESCRIBE SELECT * FROM ${name}`);
        names.push(name);
      } catch {
        // Broken already: not this change's doing.
      }
    }
    return names;
  }

  const engine: DuckDbEngine = {
    async loadSampleDatabase(id) {
      const target = findDuckDbSampleDatabase(id);
      const next = await bootstrapDatabase(target, db);
      if (destroyed) {
        // Unmounted mid-switch: close the orphaned connection, don't adopt it.
        try {
          await next.close();
        } catch {
          /* ignore */
        }
        return sample;
      }
      sample = target;
      try {
        await conn.close();
      } catch {
        /* ignore */
      }
      conn = next;
      return sample;
    },

    async loadBlankDatabase() {
      const next = await bootstrapDatabase(DUCKDB_BLANK_DATABASE, db);
      if (destroyed) {
        try {
          await next.close();
        } catch {
          /* ignore */
        }
        return sample;
      }
      sample = DUCKDB_BLANK_DATABASE;
      try {
        await conn.close();
      } catch {
        /* ignore */
      }
      conn = next;
      return sample;
    },

    async importSqlDump(sql) {
      // The import can't be sandboxed (connections share one instance):
      // bootstrap a blank schema, try the SQL, restore the sample on failure.
      const previousSample = sample;
      const next = await bootstrapDatabase(DUCKDB_BLANK_DATABASE, db);
      try {
        const stmts = splitDuckDbStatements(sql);
        for (const stmt of stmts) {
          await next.query(stmt);
        }
      } catch (err) {
        try {
          await next.close();
        } catch {
          /* ignore */
        }
        const restored = await bootstrapDatabase(previousSample, db);
        try {
          await conn.close();
        } catch {
          /* ignore */
        }
        conn = restored;
        sample = previousSample;
        throw err;
      }
      try {
        await conn.close();
      } catch {
        /* ignore */
      }
      conn = next;
      sample = DUCKDB_BLANK_DATABASE;
      return sample;
    },

    async exportBinaryImage() {
      return exportAsBinaryInternal();
    },

    async exportCatalogArchive() {
      return exportCatalogArchive();
    },

    takeLeftOut() {
      const taken = leftOut;
      leftOut = [];
      // The caller has the definitions, so the saved copy can go without.
      if (taken.length > 0) scheduleSnapshot(0);
      return taken;
    },

    restoreFailure: () => restoreFailure,

    async setSavedDatabaseAside() {
      if (!workspaceId || restoreFailure === null) return;
      const { renameDatabase } = await import("../opfs/databaseStorage");
      await renameDatabase(
        workspaceId,
        DUCKDB_FILE,
        `duckdb-unopened-${Date.now()}.db`,
      );
    },

    async importBinaryImage(bytes) {
      // Same sandboxing caveat as importSqlDump.
      const previousSample = sample;
      const next = await bootstrapDatabase(DUCKDB_BLANK_DATABASE, db);
      try {
        await importCatalogBytes(next, bytes);
      } catch (err) {
        try {
          await next.close();
        } catch {
          /* ignore */
        }
        const restored = await bootstrapDatabase(previousSample, db);
        try {
          await conn.close();
        } catch {
          /* ignore */
        }
        conn = restored;
        sample = previousSample;
        throw err;
      }
      try {
        await conn.close();
      } catch {
        /* ignore */
      }
      conn = next;
      sample = DUCKDB_BLANK_DATABASE;
      // Persist now so a reload doesn't resurrect the pre-restore snapshot.
      scheduleSnapshot(0);
      return sample;
    },

    async exec(sql) {
      const stmts = splitDuckDbStatements(sql);
      const out: (QueryExecResult | null)[] = [];
      for (let i = 0; i < stmts.length; i++) {
        try {
          const table = await conn.query(stmts[i]);
          out.push(arrowToQueryExecResult(table));
        } catch (err) {
          // Statements run one at a time, so the ones before this already
          // took effect: snapshot those, and say so in the error.
          if (i > 0) scheduleSnapshot();
          if (err instanceof Error) {
            err.message = dropRepeatedErrorBlocks(err.message);
            if (stmts.length > 1) {
              err.message = describePartialScriptFailure(err.message, i + 1, i);
            }
          }
          throw err;
        }
      }
      // Queue an OPFS snapshot (debounced) after every user-driven exec.
      scheduleSnapshot();
      return out;
    },

    async execParams(sql, params) {
      const rows = await rowsFor(sql, params);
      // Re-run via plain query to capture columns/types (0 rows for pure DML).
      const table = await conn.query(sql.replace(/\?/g, "NULL"));
      const result = arrowToQueryExecResult(table);
      if (!result) return [];
      return [
        {
          columns: result.columns,
          values: rows.map((row) => row.map((v) => toSqlValue(v))),
        },
      ];
    },

    async execPaged(sql, pageSize, offset) {
      const base = sql.replace(/\s*;+\s*$/, "");
      let totalCount = 0;
      try {
        const countRows = await rowsFor(
          `SELECT COUNT(*) FROM (${base}) AS __dataslope_count`,
        );
        const raw = countRows[0]?.[0];
        totalCount =
          typeof raw === "bigint" ? Number(raw) : Number(raw ?? 0);
      } catch {
        totalCount = 0;
      }
      const safePageSize = Math.max(1, pageSize);
      const safeOffset = Math.max(0, offset);
      let pageStmts: (QueryExecResult | null)[];
      try {
        pageStmts = await engine.exec(
          `${base} LIMIT ${safePageSize} OFFSET ${safeOffset}`,
        );
      } catch {
        // DuckDB quotes the failing line back ("LINE 1: SELECT … LIMIT 50
        // OFFSET 0" with a caret under it), so the reader was shown a query
        // they never wrote. Run their SQL as written instead: if it fails, that
        // error is about their text; if it succeeds, the paging clause was
        // the problem and the rows come back unpaged.
        pageStmts = await engine.exec(base);
        totalCount = 0;
      }
      const result = pageStmts.filter(
        (r): r is QueryExecResult => r !== null,
      );
      if (totalCount === 0) totalCount = result[0]?.values.length ?? 0;
      return { result, totalCount };
    },

    async listSchemas(includeSystem = false) {
      // No NOT internal filter: in DuckDB-WASM the default "main" schema has
      // internal = TRUE and would be silently excluded.
      const rows = await rowsFor(
        `SELECT schema_name FROM duckdb_schemas()
         WHERE database_name = current_database()
         ORDER BY schema_name`,
      );
      const found = rows.map((r) => String(r[0]));
      // Virtual schemas have no catalog row in the WASM build; add explicitly.
      const virtualSystemSchemas = ["information_schema", "pg_catalog"];
      if (includeSystem) {
        for (const sys of virtualSystemSchemas) {
          if (!found.includes(sys)) found.push(sys);
        }
        found.sort();
        return found;
      }
      const systemSet = new Set(virtualSystemSchemas);
      return found.filter((s) => !systemSet.has(s) && !s.startsWith("pg_"));
    },

    async createSchema(name) {
      await conn.query(`CREATE SCHEMA ${quoteIdent(name)}`);
    },

    async listTables(schema = "main") {
      const safe = schema.replace(/'/g, "''");
      const rows = await rowsFor(
        `SELECT table_name FROM duckdb_tables() WHERE schema_name = '${safe}' AND NOT internal ORDER BY table_name`,
      );
      return rows.map((r) => String(r[0]));
    },

    async listViews(schema = "main") {
      const safe = schema.replace(/'/g, "''");
      // System-schema views are all internal = TRUE; drop the filter there.
      const isSystemSchema =
        schema === "information_schema" || schema.startsWith("pg_");
      const rows = await rowsFor(
        `SELECT view_name FROM duckdb_views() WHERE schema_name = '${safe}'${isSystemSchema ? "" : " AND NOT internal"} ORDER BY view_name`,
      );
      return rows.map((r) => String(r[0]));
    },

    async listIndexes(schema = "main") {
      const safe = schema.replace(/'/g, "''");
      const rows = await rowsFor(
        `SELECT index_name FROM duckdb_indexes() WHERE schema_name = '${safe}' ORDER BY index_name`,
      );
      return rows.map((r) => String(r[0]));
    },

    async listTriggers() {
      // DuckDB has no triggers.
      return [];
    },

    async listSequences(schema = "main") {
      const safe = schema.replace(/'/g, "''");
      const rows = await rowsFor(
        `SELECT sequence_name FROM duckdb_sequences() WHERE schema_name = '${safe}' ORDER BY sequence_name`,
      );
      return rows.map((r) => String(r[0]));
    },

    async listColumns(name, schema = "main") {
      const safe = name.replace(/'/g, "''");
      const safeSch = schema.replace(/'/g, "''");
      const rows = await rowsFor(
        `SELECT
           column_index,
           column_name,
           data_type,
           is_nullable,
           column_default
         FROM duckdb_columns()
         WHERE schema_name = '${safeSch}' AND table_name = '${safe}'
         ORDER BY column_index`,
      );
      // PK and UNIQUE columns come from duckdb_constraints, not per-column
      // flags. One query covers both, so `unique` costs no extra round trip.
      const constraintRows = await rowsFor(
        `SELECT constraint_type, constraint_column_names
         FROM duckdb_constraints()
         WHERE schema_name = '${safeSch}'
           AND table_name = '${safe}'
           AND constraint_type IN ('PRIMARY KEY', 'UNIQUE')`,
      );
      const pkRow = constraintRows.find(
        (row) => String(row[0]).toUpperCase() === "PRIMARY KEY",
      );
      const pkCols = parseConstraintColumnNames(pkRow?.[1]);
      const uniqueKeys = constraintRows
        .filter((row) => String(row[0]).toUpperCase() === "UNIQUE")
        .map((row) => parseConstraintColumnNames(row[1]));
      const uniqueCols = new Set(
        uniqueKeys.filter((key) => key.length === 1).flat(),
      );
      const compositeUniqueCols = new Set(
        uniqueKeys.filter((key) => key.length > 1).flat(),
      );
      // `duckdb_columns()` reports a generated column's expression as if it
      // were a default, so the CREATE statement is what tells them apart.
      const [definition] = await rowsFor(
        `SELECT sql FROM duckdb_tables() WHERE schema_name = '${safeSch}' AND table_name = '${safe}'`,
      );
      const generated = generatedColumnsOf(String(definition?.[0] ?? ""));
      return rows.map((row) => {
        const colName = String(row[1]);
        const pkIndex = pkCols.indexOf(colName);
        const def = row[4];
        const computed = generated.get(colName)?.expression;
        const defStr = def == null || computed !== undefined ? null : String(def);
        const dataType = String(row[2] ?? "");
        return {
          cid: Number(row[0]),
          name: colName,
          type: dataType,
          notNull: String(row[3]).toLowerCase() === "false",
          defaultValue: defStr,
          pk: pkIndex >= 0 ? pkIndex + 1 : 0,
          generated:
            computed === undefined
              ? null
              : {
                  // The catalog adds a pair of parentheses of its own.
                  expression: isParenthesized(computed)
                    ? computed.slice(1, -1).trim()
                    : computed,
                  storageType: "VIRTUAL" as const,
                },
          enumValues: parseDuckDbEnumValues(dataType),
          unique: uniqueCols.has(colName),
          compositeUnique: compositeUniqueCols.has(colName),
        };
      });
    },

    async listForeignKeys(name, schema = "main") {
      const safe = name.replace(/'/g, "''");
      const safeSch = schema.replace(/'/g, "''");
      const rows = await rowsFor(
        `SELECT
           constraint_column_names,
           referenced_table,
           referenced_column_names
         FROM duckdb_constraints()
         WHERE schema_name = '${safeSch}'
           AND table_name = '${safe}'
           AND constraint_type = 'FOREIGN KEY'`,
      );
      const out: ForeignKeyInfo[] = [];
      for (const row of rows) {
        // These arrive as an Arrow Vector or a stringified list (`[order_id]`)
        // depending on the build, never reliably as a JS array. Stringifying
        // one kept the brackets, so every consumer saw a column literally
        // named `[order_id]`: the structure editor matched no column and
        // dropped the key on save, and the JOIN suggestion inserted
        // `o."[order_id]"`.
        const fromCols = parseConstraintColumnNames(row[0]);
        const toCols = parseConstraintColumnNames(row[2]);
        const refTable = String(row[1] ?? "");
        for (let i = 0; i < fromCols.length; i++) {
          out.push({
            from: fromCols[i],
            table: refTable,
            to: toCols[i] ?? toCols[0] ?? "",
            // DuckDB exposes no action info; NO ACTION matches its runtime.
            onDelete: "NO ACTION",
            onUpdate: "NO ACTION",
            composite: fromCols.length > 1,
          });
        }
      }
      return out;
    },

    async getColumnConstraintInfo(tableName, schema = "main") {
      // `listColumns` already resolves PK and UNIQUE membership from
      // duckdb_constraints, so the shared column→constraint mapping (also
      // used by the playground's in-memory path) is all this needs — one
      // implementation, no drift between the two.
      return constraintInfoFromColumns(
        await engine.listColumns(tableName, schema),
      );
    },

    async createTable(name, columns, schema = "main") {
      const finalName = name.trim();
      if (!finalName) throw new Error("Table name cannot be empty.");
      const filtered = columns
        .filter((col) => col.name.trim())
        .map((col) => ({
          ...col,
          name: col.name.trim(),
          type: (col.type || "INTEGER").trim(),
        }));
      if (filtered.length === 0)
        throw new Error("A table must have at least one column.");
      // Validate identity columns sit on integer-family types.
      for (const col of filtered) {
        if (
          col.autoIncrement &&
          !IDENTITY_TYPES.has(col.type.toLowerCase().split("(")[0].trim())
        ) {
          throw new Error(
            `Column "${col.name}" must use an integer type for IDENTITY.`,
          );
        }
      }
      // One fresh sequence per auto-numbered column. A leftover sequence of
      // the same name (its table was dropped; DuckDB keeps the sequence)
      // would resume mid-count, so it is replaced when nothing uses it.
      const sequenceDefaults = new Map<string, string>();
      const createdSequences: string[] = [];
      try {
        await conn.query("BEGIN TRANSACTION");
        for (const col of filtered) {
          if (!col.autoIncrement || col.generated) continue;
          const seq = duckDbSequenceName(finalName, col.name);
          try {
            await conn.query(`DROP SEQUENCE IF EXISTS ${duckDbName(schema, seq)}`);
          } catch {
            // Still backing another table's column: share it.
          }
          await conn.query(
            `CREATE SEQUENCE IF NOT EXISTS ${duckDbName(schema, seq)} START 1`,
          );
          createdSequences.push(seq);
          sequenceDefaults.set(col.name, nextvalOf(schema, seq));
        }
        await conn.query(
          renderDuckDbCreateTable(schema, finalName, filtered, { sequenceDefaults }),
        );
        await conn.query("COMMIT");
      } catch (err) {
        try {
          await conn.query("ROLLBACK");
        } catch {
          /* ignore */
        }
        throw err;
      }
    },

    async previewRebuild(spec, schema = "main") {
      const statements = await planRebuild(spec, schema);
      return statements.length > 0
        ? ["BEGIN TRANSACTION", ...statements, "COMMIT"]
        : [];
    },

    async rebuildTable(spec, schema = "main") {
      const statements = await planRebuild(spec, schema);
      if (statements.length === 0) return;
      // A BEGIN inside the user's own transaction fails, and DuckDB then
      // discards everything they had in it.
      if (await inOpenTransaction()) throw new Error(OPEN_TRANSACTION);
      const views = await workingViews();
      duckRebuildCounter += 1;
      try {
        await conn.query("BEGIN TRANSACTION");
        for (const statement of statements) await conn.query(statement);
        for (const view of views) {
          try {
            await conn.query(`DESCRIBE SELECT * FROM ${view}`);
          } catch (err) {
            const [reason] = (err instanceof Error ? err.message : String(err)).split("\n");
            throw new Error(
              `The view ${view} would stop working. Drop or rewrite it first. (${reason})`,
            );
          }
        }
        await conn.query("COMMIT");
      } catch (err) {
        try {
          await conn.query("ROLLBACK");
        } catch {
          /* ignore */
        }
        throw err;
      }
    },

    async dropEntity(name, kind, schema = "main") {
      if (kind === "trigger") {
        // No-op rather than generating bad DDL (UI never offers this).
        return;
      }
      const keyword =
        kind === "table"
          ? "TABLE"
          : kind === "view"
            ? "VIEW"
            : kind === "index"
              ? "INDEX"
              : "SEQUENCE";
      await conn.query(`DROP ${keyword} IF EXISTS ${quoteIdent(schema)}.${quoteIdent(name)}`);
    },

    async truncateTable(name, schema = "main") {
      await conn.query(`DELETE FROM ${quoteIdent(schema)}.${quoteIdent(name)}`);
    },

    async getDDL(name, schema = "main") {
      // Prefer the catalog's own DDL; it round-trips generated columns,
      // defaults, and constraints faithfully.
      const safe = name.replace(/'/g, "''");
      const safeSch = schema.replace(/'/g, "''");
      try {
        const tableRows = await rowsFor(
          `SELECT sql FROM duckdb_tables() WHERE schema_name = '${safeSch}' AND table_name = '${safe}' AND sql IS NOT NULL`,
        );
        if (tableRows.length > 0 && tableRows[0][0]) {
          return `${String(tableRows[0][0]).replace(/;\s*$/, "")};`;
        }
      } catch {
        /* fall through */
      }
      try {
        const viewRows = await rowsFor(
          `SELECT sql FROM duckdb_views() WHERE schema_name = '${safeSch}' AND view_name = '${safe}' AND sql IS NOT NULL`,
        );
        if (viewRows.length > 0 && viewRows[0][0]) {
          return `${String(viewRows[0][0]).replace(/;\s*$/, "")};`;
        }
      } catch {
        /* fall through */
      }
      try {
        const indexRows = await rowsFor(
          `SELECT sql FROM duckdb_indexes() WHERE schema_name = '${safeSch}' AND index_name = '${safe}' AND sql IS NOT NULL`,
        );
        if (indexRows.length > 0 && indexRows[0][0]) {
          return `${String(indexRows[0][0]).replace(/;\s*$/, "")};`;
        }
      } catch {
        /* fall through */
      }
      // Reconstruct from columns + FKs as a fallback.
      const [cols, fks] = await Promise.all([
        engine.listColumns(name, schema),
        engine.listForeignKeys(name, schema),
      ]);
      if (cols.length === 0) return "";
      const lines = cols.map((col) => {
        if (col.generated) {
          return `  ${quoteIdent(col.name)} ${col.type} GENERATED ALWAYS AS (${col.generated.expression})`;
        }
        const parts = [quoteIdent(col.name), col.type];
        if (col.notNull) parts.push("NOT NULL");
        if (col.defaultValue) parts.push(`DEFAULT ${col.defaultValue}`);
        return `  ${parts.join(" ")}`;
      });
      const pk = cols.filter((c) => c.pk > 0).sort((a, b) => a.pk - b.pk);
      if (pk.length > 0) {
        lines.push(
          `  PRIMARY KEY (${pk.map((c) => quoteIdent(c.name)).join(", ")})`,
        );
      }
      for (const fk of fks) {
        lines.push(
          `  FOREIGN KEY (${quoteIdent(fk.from)}) REFERENCES ${quoteIdent(fk.table)}(${quoteIdent(fk.to)})`,
        );
      }
      return `CREATE TABLE ${quoteIdent(name)} (\n${lines.join(",\n")}\n);`;
    },

    async deleteRows(tableName, pkColumns, pkRows, schema = "main") {
      const qualifiedTable = `${quoteIdent(schema)}.${quoteIdent(tableName)}`;
      let deleted = 0;
      for (const row of pkRows) {
        const params: unknown[] = [];
        const where = pkColumns
          .map((col, i) => {
            const v = row[i];
            if (v === null || v === undefined) {
              return `${quoteIdent(col)} IS NULL`;
            }
            params.push(v);
            return `${quoteIdent(col)} = ?`;
          })
          .join(" AND ");
        const before = await runParams(
          `SELECT COUNT(*) FROM ${qualifiedTable} WHERE ${where}`,
          params,
        );
        const matched = Number(before.getChildAt(0)?.get(0) ?? 0);
        await runParams(`DELETE FROM ${qualifiedTable} WHERE ${where}`, params);
        deleted += matched;
      }
      return deleted;
    },

    async updateRows(tableName, updates, schema = "main") {
      if (updates.length === 0) return 0;
      const table = `${quoteIdent(schema)}.${quoteIdent(tableName)}`;

      /** The rowid of a row in a table without a primary key. */
      const claimed = new Set<SqlValue>();
      const findRowid = async (original: RowSnapshot): Promise<SqlValue> => {
        const cols = original.columns.map(quoteIdent).join(", ");
        const search = async (narrow: ReturnType<typeof narrowingCells>) => {
          const params: unknown[] = [];
          const where = narrow.map(({ column, value }) => {
            const col = quoteIdent(column);
            if (value === null) return `${col} IS NULL`;
            params.push(value);
            return typeof value === "string"
              ? `CAST(${col} AS VARCHAR) = ?`
              : `TRY_CAST(${col} AS DOUBLE) = ?`;
          });
          const found = arrowToQueryExecResult(
            await runParams(
              `SELECT rowid, ${cols} FROM ${table}` +
                (where.length > 0 ? ` WHERE ${where.join(" AND ")}` : ""),
              params,
            ),
          );
          const rows = (found?.values ?? []).map(([id, ...values]) => ({ id, values }));
          return claimMatchingRow(original, rows, claimed);
        };
        const id = (await search(narrowingCells(original))) ?? (await search([]));
        if (id === null) throw new Error(ROW_NOT_FOUND);
        return id;
      };

      // Every row is found before any is changed, so one edit cannot turn a
      // row into what another is looking for.
      const rows = groupUpdatesByRow(updates);
      const addresses: { where: string; params: unknown[] }[] = [];
      for (const { pk, original } of rows) {
        if (pk) {
          addresses.push({
            where: pk.map((p) => `${quoteIdent(p.column)} = ?`).join(" AND "),
            params: pk.map((p) => p.value),
          });
        } else if (original) {
          addresses.push({ where: "rowid = ?", params: [await findRowid(original)] });
        } else {
          throw new Error(ROW_NOT_FOUND);
        }
      }
      const apply = async () => {
        for (let i = 0; i < rows.length; i++) {
          const params: unknown[] = [];
          const set = rows[i].cells.map(({ column, value }) => {
            // A LIST/array value can't be bound in DuckDB-Wasm; inline it as
            // a list literal. Everything else is bound, and DuckDB casts it
            // to the column's type.
            if (Array.isArray(value)) {
              return `${quoteIdent(column)} = ${toDuckDbListLiteral(value)}`;
            }
            params.push(value);
            return `${quoteIdent(column)} = ?`;
          });
          await runParams(
            `UPDATE ${table} SET ${set.join(", ")} WHERE ${addresses[i].where}`,
            [...params, ...addresses[i].params],
          );
        }
      };
      // The user's own transaction, if there is one, is theirs to end.
      if (rows.length === 1 || (await inOpenTransaction())) {
        await apply();
        return updates.length;
      }
      await conn.query("BEGIN TRANSACTION");
      try {
        await apply();
        await conn.query("COMMIT");
      } catch (err) {
        try {
          await conn.query("ROLLBACK");
        } catch {
          /* ignore */
        }
        throw err;
      }
      return updates.length;
    },

    async insertRow(tableName, columnNames, values, schema = "main") {
      const qualified = `${quoteIdent(schema)}.${quoteIdent(tableName)}`;
      if (columnNames.length === 0) {
        await conn.query(`INSERT INTO ${qualified} DEFAULT VALUES`);
        return;
      }
      const cols = columnNames.map(quoteIdent).join(", ");
      // Bound parameters: DuckDB casts each to its column type.
      const placeholders = values.map(() => "?").join(", ");
      await runParams(
        `INSERT INTO ${qualified} (${cols}) VALUES (${placeholders})`,
        values,
      );
    },

    async registerFileBuffer(name, buffer) {
      await db.registerFileBuffer(name, buffer);
    },

    async readFileBuffer(name) {
      if (!db.copyFileToBuffer) return null;
      try {
        return await db.copyFileToBuffer(name);
      } catch {
        return null;
      }
    },

    async dropFile(name) {
      try {
        await db.dropFile?.(name);
      } catch {
        /* unregistered already, ignore */
      }
    },

    async exportDatabase() {
      // In-memory builds have no binary dump that round-trips via OPEN;
      // emit a portable CREATE TABLE / INSERT script instead.
      const out: string[] = [];
      const tables = await engine.listTables();
      for (const tbl of tables) {
        const ddl = await engine.getDDL(tbl);
        if (ddl) out.push(`-- Table: ${tbl}\n${ddl}\n`);
        const rowsTable = await conn.query(
          `SELECT * FROM ${quoteIdent(tbl)}`,
        );
        const cols = rowsTable.schema.fields.map((f) => f.name);
        const colList = cols.map(quoteIdent).join(", ");
        const vectors = rowsTable.schema.fields.map((_f, i) =>
          rowsTable.getChildAt(i),
        );
        for (let r = 0; r < rowsTable.numRows; r++) {
          const literals = vectors
            .map((vec) => {
              const v = vec ? vec.get(r) : null;
              if (v === null || v === undefined) return "NULL";
              if (typeof v === "number") return String(v);
              if (typeof v === "bigint") return v.toString();
              if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
              if (v instanceof Date) return `'${v.toISOString()}'`;
              return `'${String(v).replace(/'/g, "''")}'`;
            })
            .join(", ");
          out.push(
            `INSERT INTO ${quoteIdent(tbl)} (${colList}) VALUES (${literals});`,
          );
        }
        out.push("");
      }
      const views = await engine.listViews();
      for (const v of views) {
        const ddl = await engine.getDDL(v);
        if (ddl) out.push(`-- View: ${v}\n${ddl}\n`);
      }
      const text = out.join("\n");
      const encoder = new TextEncoder();
      return {
        data: encoder.encode(text),
        mimeType: "application/sql",
        suggestedExtension: ".duckdb.sql",
      };
    },

    activeSample() {
      return sample;
    },

    runtimeVersion() {
      return DUCKDB_VERSION;
    },

    async destroy() {
      if (destroyed) return;
      if (typeof window !== "undefined" && workspaceId) {
        window.removeEventListener("visibilitychange", onHide);
        window.removeEventListener("pagehide", onHide);
      }
      const unsaved = snapshotTimer !== null;
      if (snapshotTimer) clearTimeout(snapshotTimer);
      snapshotTimer = null;
      const saving = canSave();
      destroyed = true;
      const close = async () => {
        // The user's most recent work, saved before the connection goes. Its
        // turn comes before that of an engine opened from here on.
        if (saving && unsaved) await saveCatalog(workspaceId!);
        else await snapshotRun;
        if (saving) {
          // On disk, not only queued: the next engine may read it at once.
          const { flushDatabaseWrites } = await import("../opfs/databaseStorage");
          await flushDatabaseWrites();
        }
        try {
          await conn.close();
        } catch {
          /* ignore */
        }
      };
      await (workspaceId ? inCatalogTurn(close) : close());
      // Isolated learn instances own their worker; terminate it so a page
      // of SQL blocks doesn't leak a worker + WASM heap per block.
      if (isolated) {
        try {
          await db.terminate();
        } catch {
          /* ignore */
        }
      }
    },
  };

  // Wrap catalog-mutating methods to queue an OPFS snapshot on completion
  // (`exec` already does this inline), keeping the policy in one place.
  if (workspaceId) {
    const MUTATING_METHODS: readonly (keyof DuckDbEngine)[] = [
      "loadSampleDatabase",
      "loadBlankDatabase",
      "importSqlDump",
      "createSchema",
      "createTable",
      "rebuildTable",
      "dropEntity",
      "truncateTable",
      "deleteRows",
      "updateRows",
      "insertRow",
    ];
    for (const key of MUTATING_METHODS) {
      const original = engine[key] as unknown as (
        ...args: unknown[]
      ) => Promise<unknown>;
      (engine as unknown as Record<string, unknown>)[key as string] = async (
        ...args: unknown[]
      ): Promise<unknown> => {
        const result = await original.apply(engine, args);
        scheduleSnapshot();
        return result;
      };
    }
  }

  return engine;
}

export { splitDuckDbStatements };
