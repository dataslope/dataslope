/** What to tell the reader about views and macros that could not be recreated
 *  when a DuckDB database was opened. */

import type { DuckDbLeftOut } from "../runtime/duckdb";

/** "the view sales" / "the views a and b" / "5 views and macros". */
export function describeLeftOut(leftOut: readonly DuckDbLeftOut[]): string {
  const found = leftOut.map(({ statement }) =>
    /^\s*CREATE\s+(VIEW|MACRO)\s+((?:"(?:[^"]|"")*"|[^\s"(])+)/i.exec(statement),
  );
  const kinds = [...new Set(found.map((m) => (m?.[1] ?? "view").toLowerCase()))];
  const plural = leftOut.length > 1 ? "s" : "";
  const kind = kinds.map((k) => `${k}${plural}`).join(" and ");
  const names = found.map((m) => m?.[2]);
  if (leftOut.length > 3 || kinds.length > 1 || names.includes(undefined)) {
    return `${leftOut.length} ${kind}`;
  }
  const last = names.pop();
  const list = names.length > 0 ? `${names.join(", ")} and ${last}` : last;
  return `the ${kind} ${list}`;
}

/** The definitions, each under what DuckDB said about it, ready to be
 *  repaired and run. */
export function leftOutScript(leftOut: readonly DuckDbLeftOut[]): string {
  return leftOut
    .map(({ statement, reason }) => {
      const why = reason.trim().split("\n")[0];
      return `-- ${why}\n${statement.trim().replace(/;*$/, "")};`;
    })
    .join("\n\n");
}
