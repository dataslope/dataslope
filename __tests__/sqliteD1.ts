/**
 * A D1 binding backed by an in-memory `node:sqlite` database with the real
 * `migrations/auth/` applied, for tests that need the production schema
 * rather than a mock that echoes statements back.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { D1Database } from "@cloudflare/workers-types";

const AUTH_MIGRATIONS = path.join(process.cwd(), "migrations", "auth");

/** An in-memory SQLite with every auth migration applied, in file order. */
export function migratedAuthDatabase(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  const files = readdirSync(AUTH_MIGRATIONS).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    db.exec(readFileSync(path.join(AUTH_MIGRATIONS, file), "utf8"));
  }
  return db;
}

/** The slice of the D1 API that kysely-d1 and the app's own queries call. */
export function asD1(db: DatabaseSync): D1Database {
  function statement(sql: string, binds: unknown[] = []) {
    const run = () => {
      const stmt = db.prepare(sql);
      const params = binds as never[];
      if (stmt.columns().length > 0) {
        return { success: true, results: stmt.all(...params), meta: { changes: 0 } };
      }
      const info = stmt.run(...params);
      return {
        success: true,
        results: [],
        meta: { changes: Number(info.changes), last_row_id: Number(info.lastInsertRowid) },
      };
    };
    return {
      bind: (...values: unknown[]) => statement(sql, values),
      all: async () => run(),
      run: async () => run(),
      first: async (column?: string) => {
        const row = run().results[0] as Record<string, unknown> | undefined;
        return row === undefined ? null : column ? row[column] : row;
      },
    };
  }
  return { prepare: (sql: string) => statement(sql) } as unknown as D1Database;
}
