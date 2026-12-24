// Reads a `CREATE TABLE` statement back into its parts.
//
// SQLite and DuckDB change most things about a table by building a new one,
// and the structure editor knows only what its form shows: columns, keys,
// defaults. Everything else a table can declare (a collation, a CHECK, a key
// over several columns, STRICT) exists only in the original text, so a save
// that rendered the new table from the form alone would drop it without a
// word. This is the reader that lets the save keep it.
//
// Not a SQL parser. It understands quoting, comments and nesting, and the
// handful of clauses a column can carry; anything else stays attached to the
// clause before it, as written.

export type ColumnClauseKind =
  | "primary key"
  | "not null"
  | "null"
  | "unique"
  | "check"
  | "default"
  | "collate"
  | "references"
  | "generated"
  | "other";

export interface ColumnClause {
  kind: ColumnClauseKind;
  /** The clause as written, including its `CONSTRAINT name`. */
  text: string;
  /** Inside the parentheses of a CHECK or a generated column. */
  expression?: string;
  /** A generated column's storage; the engine's default when not written. */
  storage?: "STORED" | "VIRTUAL";
}

export interface ParsedColumn {
  name: string;
  /** The declared type as written, "" when there is none. */
  type: string;
  clauses: ColumnClause[];
}

export interface ParsedTableConstraint {
  kind: "primary key" | "unique" | "check" | "foreign key";
  /** The table's own columns it covers; empty for a CHECK. */
  columns: string[];
  text: string;
  expression?: string;
}

export interface ParsedCreateTable {
  columns: ParsedColumn[];
  constraints: ParsedTableConstraint[];
  /** What follows the column list: `STRICT`, `WITHOUT ROWID`. */
  options: string;
}

/** Index just past the quoted token starting at `i`, or `i` if none starts
 *  there. Handles 'string', "ident", `ident` and [ident]. */
function skipQuoted(sql: string, i: number): number {
  const open = sql[i];
  const close = open === "[" ? "]" : open;
  if (open !== "'" && open !== '"' && open !== "`" && open !== "[") return i;
  let j = i + 1;
  while (j < sql.length) {
    if (sql[j] === close) {
      // A doubled quote is an escaped quote, except in [brackets].
      if (open !== "[" && sql[j + 1] === close) {
        j += 2;
        continue;
      }
      return j + 1;
    }
    j += 1;
  }
  return sql.length;
}

/** Index just past the comment starting at `i`, or `i` if none starts there. */
function skipComment(sql: string, i: number): number {
  if (sql.startsWith("--", i)) {
    const end = sql.indexOf("\n", i);
    return end === -1 ? sql.length : end + 1;
  }
  if (sql.startsWith("/*", i)) {
    const end = sql.indexOf("*/", i + 2);
    return end === -1 ? sql.length : end + 2;
  }
  return i;
}

/** Index of the `)` matching the `(` at `open`, or -1. */
function matchParen(sql: string, open: number): number {
  let depth = 0;
  let i = open;
  while (i < sql.length) {
    const skipped = skipComment(sql, skipQuoted(sql, i));
    if (skipped !== i) {
      i = skipped;
      continue;
    }
    if (sql[i] === "(") depth += 1;
    else if (sql[i] === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
    i += 1;
  }
  return -1;
}

/** Split the body of a column list on its top-level commas. */
function splitTopLevel(body: string): string[] {
  const items: string[] = [];
  let depth = 0;
  let start = 0;
  let i = 0;
  while (i < body.length) {
    const skipped = skipComment(body, skipQuoted(body, i));
    if (skipped !== i) {
      i = skipped;
      continue;
    }
    if (body[i] === "(") depth += 1;
    else if (body[i] === ")") depth -= 1;
    else if (body[i] === "," && depth === 0) {
      items.push(body.slice(start, i));
      start = i + 1;
    }
    i += 1;
  }
  items.push(body.slice(start));
  return items.map((item) => item.trim()).filter(Boolean);
}

function unquote(token: string): string {
  const first = token[0];
  if (first === '"' || first === "`") {
    return token.slice(1, -1).split(first + first).join(first);
  }
  if (first === "[") return token.slice(1, -1);
  return token;
}

/** The statement with each comment replaced by a space. */
function stripComments(sql: string): string {
  let out = "";
  for (let i = 0; i < sql.length; ) {
    const quoted = skipQuoted(sql, i);
    if (quoted !== i) {
      out += sql.slice(i, quoted);
      i = quoted;
      continue;
    }
    const comment = skipComment(sql, i);
    if (comment !== i) {
      out += " ";
      i = comment;
      continue;
    }
    out += sql[i];
    i += 1;
  }
  return out;
}

interface Token {
  /** Upper-cased for a bare word, "" for anything else. */
  word: string;
  text: string;
  start: number;
  end: number;
}

const WORD = /^[A-Za-z_\u0080-\uffff][\w$\u0080-\uffff]*/;

/** Words, quoted tokens and whole parenthesised groups; any other character
 *  is a token of its own. Expects text without comments. */
function tokenize(sql: string): Token[] {
  const tokens: Token[] = [];
  for (let i = 0; i < sql.length; ) {
    if (/\s/.test(sql[i])) {
      i += 1;
      continue;
    }
    let end = skipQuoted(sql, i);
    let word = "";
    if (end === i && sql[i] === "(") {
      const close = matchParen(sql, i);
      end = close === -1 ? sql.length : close + 1;
    }
    if (end === i) {
      const match = WORD.exec(sql.slice(i)) ?? /^\d[\w.]*/.exec(sql.slice(i));
      if (match && /^\D/.test(match[0])) word = match[0].toUpperCase();
      end = i + (match ? match[0].length : 1);
    }
    tokens.push({ word, text: sql.slice(i, end), start: i, end });
    i = end;
  }
  return tokens;
}

const isGroup = (token: Token | undefined) => token?.text[0] === "(";
const inside = (token: Token) => token.text.slice(1, -1).trim();

/** The columns named in a key's `(a, "b" DESC)`. */
function keyColumns(group: Token): string[] {
  return splitTopLevel(inside(group)).flatMap((item) => {
    const [first] = tokenize(item);
    return first ? [unquote(first.text)] : [];
  });
}

const CLAUSE_START = new Set([
  "CONSTRAINT",
  "PRIMARY",
  "NOT",
  "NULL",
  "UNIQUE",
  "CHECK",
  "DEFAULT",
  "COLLATE",
  "REFERENCES",
  "GENERATED",
  "AS",
]);

/** Index of the token after a `REFERENCES …` whose table is at `i`. Its
 *  actions contain words that start clauses elsewhere (SET NULL, SET DEFAULT,
 *  NOT DEFERRABLE), so they are stepped over here. */
function skipReference(tokens: readonly Token[], i: number): number {
  i += 1;
  if (isGroup(tokens[i])) i += 1;
  for (;;) {
    const word = tokens[i]?.word;
    if (word === "ON") {
      // ON DELETE | UPDATE, then one word, or two for SET … and NO ACTION.
      i += 2;
      i += tokens[i]?.word === "SET" || tokens[i]?.word === "NO" ? 2 : 1;
    } else if (word === "MATCH") i += 2;
    else if (word === "NOT" && tokens[i + 1]?.word === "DEFERRABLE") i += 2;
    else if (word === "DEFERRABLE") i += 1;
    else if (word === "INITIALLY") i += 2;
    else return i;
  }
}

/** `ON CONFLICT ROLLBACK`, SQLite's suffix on most constraints. */
function skipConflict(tokens: readonly Token[], i: number): number {
  return tokens[i]?.word === "ON" && tokens[i + 1]?.word === "CONFLICT"
    ? i + 3
    : i;
}

function parseColumn(item: string, tokens: readonly Token[]): ParsedColumn {
  const [first] = tokens;
  let i = 1;
  while (i < tokens.length && !CLAUSE_START.has(tokens[i].word)) i += 1;
  const type = i > 1 ? item.slice(tokens[1].start, tokens[i - 1].end) : "";

  const clauses: ColumnClause[] = [];
  while (i < tokens.length) {
    const from = i;
    if (tokens[i].word === "CONSTRAINT") i += 2;
    const clause: ColumnClause = { kind: "other", text: "" };
    const word = tokens[i]?.word;
    if (word === "PRIMARY") {
      clause.kind = "primary key";
      i += 2;
      if (/^(ASC|DESC)$/.test(tokens[i]?.word ?? "")) i += 1;
      i = skipConflict(tokens, i);
      if (tokens[i]?.word === "AUTOINCREMENT") i += 1;
    } else if (word === "NOT" || word === "NULL") {
      clause.kind = word === "NOT" ? "not null" : "null";
      i = skipConflict(tokens, i + (word === "NOT" ? 2 : 1));
    } else if (word === "UNIQUE") {
      clause.kind = "unique";
      i = skipConflict(tokens, i + 1);
    } else if (word === "CHECK" && isGroup(tokens[i + 1])) {
      clause.kind = "check";
      clause.expression = inside(tokens[i + 1]);
      i = skipConflict(tokens, i + 2);
    } else if (word === "DEFAULT") {
      clause.kind = "default";
      // The value can itself be NULL, so its first token is taken unread.
      i += 2;
      while (i < tokens.length && !CLAUSE_START.has(tokens[i].word)) i += 1;
    } else if (word === "COLLATE") {
      clause.kind = "collate";
      i += 2;
    } else if (word === "REFERENCES") {
      clause.kind = "references";
      i = skipReference(tokens, i + 1);
    } else if (word === "GENERATED" || word === "AS") {
      clause.kind = "generated";
      while (i < tokens.length && !isGroup(tokens[i])) i += 1;
      if (tokens[i]) clause.expression = inside(tokens[i]);
      i += 1;
      const storage = tokens[i]?.word;
      if (storage === "STORED" || storage === "VIRTUAL") {
        clause.storage = storage;
        i += 1;
      }
    } else {
      i += 1;
    }
    const last = tokens[Math.min(i, tokens.length) - 1];
    clause.text = item.slice(tokens[from].start, last.end);
    const previous = clauses[clauses.length - 1];
    if (clause.kind === "other" && previous) previous.text += ` ${clause.text}`;
    else clauses.push(clause);
  }
  return { name: unquote(first.text), type, clauses };
}

const TABLE_CONSTRAINT_START = new Set([
  "CONSTRAINT",
  "PRIMARY",
  "UNIQUE",
  "CHECK",
  "FOREIGN",
]);

/** Table-level constraints. SQLite lets several follow each other without a
 *  comma, so one item can hold more than one. */
function parseConstraints(
  item: string,
  tokens: readonly Token[],
): ParsedTableConstraint[] {
  const out: ParsedTableConstraint[] = [];
  let i = 0;
  while (i < tokens.length) {
    const from = i;
    if (tokens[i].word === "CONSTRAINT") i += 2;
    const word = tokens[i]?.word;
    while (i < tokens.length && !isGroup(tokens[i])) i += 1;
    const group = tokens[i];
    if (!group) break;
    i += 1;
    if (word === "FOREIGN" && tokens[i]?.word === "REFERENCES") {
      i = skipReference(tokens, i + 1);
    }
    i = skipConflict(tokens, i);
    const last = tokens[Math.min(i, tokens.length) - 1];
    const text = item.slice(tokens[from].start, last.end);
    if (word === "CHECK") {
      out.push({ kind: "check", columns: [], text, expression: inside(group) });
    } else {
      out.push({
        kind:
          word === "PRIMARY"
            ? "primary key"
            : word === "FOREIGN"
              ? "foreign key"
              : "unique",
        columns: keyColumns(group),
        text,
      });
    }
  }
  return out;
}

/** The parts of a `CREATE TABLE`, or null for text it cannot make sense of
 *  (a virtual table, `CREATE TABLE … AS SELECT`) rather than a guess. */
export function parseCreateTable(createSql: string): ParsedCreateTable | null {
  const sql = stripComments(createSql);
  if (!/^\s*CREATE\s+(?:TEMP(?:ORARY)?\s+)?TABLE\b/i.test(sql)) return null;
  const tokens = tokenize(sql);
  const list = tokens.findIndex((token) => isGroup(token));
  if (list === -1 || tokens.slice(0, list).some((t) => t.word === "AS")) {
    return null;
  }
  const columns: ParsedColumn[] = [];
  const constraints: ParsedTableConstraint[] = [];
  for (const item of splitTopLevel(tokens[list].text.slice(1, -1))) {
    const parts = tokenize(item);
    if (TABLE_CONSTRAINT_START.has(parts[0].word)) {
      constraints.push(...parseConstraints(item, parts));
    } else {
      columns.push(parseColumn(item, parts));
    }
  }
  return {
    columns,
    constraints,
    options: sql
      .slice(tokens[list].end)
      .replace(/;\s*$/, "")
      .trim(),
  };
}

/** Whether an expression is one group in parentheses, start to end. */
export function isParenthesized(expression: string): boolean {
  const tokens = tokenize(stripComments(expression));
  return tokens.length === 1 && isGroup(tokens[0]);
}

/** An expression with column names replaced, all at once so that a swap works.
 *  String literals and function names are left alone. */
export function renameIdentifiers(
  expression: string,
  renames: ReadonlyMap<string, string>,
): string {
  if (renames.size === 0) return expression;
  const byName = new Map(
    [...renames].map(([from, to]) => [from.toLowerCase(), to]),
  );
  let out = "";
  for (let i = 0; i < expression.length; ) {
    let end = skipComment(expression, i);
    if (end === i) end = skipQuoted(expression, i);
    const quoted = end !== i;
    if (!quoted) end = i + (WORD.exec(expression.slice(i))?.[0].length ?? 0);
    if (end === i) {
      // A number is taken whole, so the `e` of `1e5` is not a name.
      end = i + (/^\d[\w.]*/.exec(expression.slice(i))?.[0].length ?? 1);
      out += expression.slice(i, end);
      i = end;
      continue;
    }
    const text = expression.slice(i, end);
    const isName = !quoted || /^["`[]/.test(text);
    const isCall = !quoted && /^\s*\(/.test(expression.slice(end));
    const to =
      isName && !isCall ? byName.get(unquote(text).toLowerCase()) : undefined;
    out += to === undefined ? text : `"${to.replace(/"/g, '""')}"`;
    i = end;
  }
  return out;
}

/** A `CREATE INDEX` statement's key list, and what follows it. */
export function indexKeyList(createSql: string): { keys: string; tail: string } | null {
  const sql = stripComments(createSql);
  const group = tokenize(sql).find((token) => isGroup(token));
  return group
    ? { keys: inside(group), tail: sql.slice(group.end).replace(/;\s*$/, "").trim() }
    : null;
}

/** The generated columns a `CREATE TABLE` declares, by name. Neither SQLite's
 *  nor DuckDB's column catalog reports the expression, and DuckDB's does not
 *  even flag the column. */
export function generatedColumnsOf(
  createSql: string,
): Map<string, { expression: string; storage: "STORED" | "VIRTUAL" }> {
  const out = new Map<
    string,
    { expression: string; storage: "STORED" | "VIRTUAL" }
  >();
  for (const column of parseCreateTable(createSql)?.columns ?? []) {
    const clause = column.clauses.find((c) => c.kind === "generated");
    if (clause?.expression === undefined) continue;
    out.set(column.name, {
      expression: clause.expression,
      storage: clause.storage ?? "VIRTUAL",
    });
  }
  return out;
}
