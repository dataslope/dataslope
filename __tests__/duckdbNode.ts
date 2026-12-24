/** DuckDB for the tests. The browser build is a worker fetched from a CDN;
 *  Node has a blocking one in the same package, wrapped here to look
 *  asynchronous. Use as
 *  `vi.mock(DUCKDB_URL, async () => (await import("./duckdbNode")).duckDbNode())`. */

import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, vi } from "vitest";

interface BlockingConnection {
  query: (sql: string) => unknown;
  prepare: (sql: string) => {
    query: (...params: unknown[]) => unknown;
    close: () => void;
  };
  close: () => void;
}
interface BlockingDuckDb {
  instantiate: (onProgress: () => void) => Promise<unknown>;
  connect: () => BlockingConnection;
  registerFileBuffer: (name: string, bytes: Uint8Array) => void;
  dropFile: (name: string) => void;
  globFiles: (pattern: string) => { fileName: string }[];
  copyFileToBuffer: (name: string) => Uint8Array;
}

export function duckDbNode() {
  const require = createRequire(import.meta.url);
  const entry = require.resolve("@duckdb/duckdb-wasm/dist/duckdb-node-blocking.cjs");
  const duckdb = require(entry);
  const bundle = {
    mainModule: path.join(path.dirname(entry), "duckdb-eh.wasm"),
    mainWorker: "",
  };
  class VoidLogger {
    log() {}
  }
  class AsyncDuckDB {
    private db!: BlockingDuckDb;
    async instantiate() {
      this.db = await duckdb.createDuckDB(
        { mvp: bundle, eh: bundle },
        new VoidLogger(),
        duckdb.NODE_RUNTIME,
      );
      await this.db.instantiate(() => {});
    }
    async connect() {
      const conn = this.db.connect();
      return {
        query: async (sql: string) => conn.query(sql),
        prepare: async (sql: string) => {
          const statement = conn.prepare(sql);
          return {
            query: async (...params: unknown[]) => statement.query(...params),
            close: async () => statement.close(),
          };
        },
        close: async () => conn.close(),
      };
    }
    async registerFileBuffer(name: string, bytes: Uint8Array) {
      this.db.registerFileBuffer(name, bytes);
    }
    async dropFile(name: string) {
      this.db.dropFile(name);
      rmSync(name, { force: true });
    }
    async globFiles(pattern: string) {
      return this.db.globFiles(pattern);
    }
    async copyFileToBuffer(name: string) {
      return this.db.copyFileToBuffer(name);
    }
    async terminate() {}
  }
  return {
    AsyncDuckDB,
    VoidLogger,
    getJsDelivrBundles: () => ({ mvp: bundle, eh: bundle }),
    selectBundle: async () => bundle,
  };
}

/** Call before importing the engine: the browser globals it touches while it
 *  boots, and somewhere to put its files. An export goes to the real disk
 *  here, relative to the working directory, where the browser's goes to
 *  memory. */
export function setUpDuckDbNode(): void {
  const before = process.cwd();
  const files = mkdtempSync(path.join(tmpdir(), "duckdb-test-"));
  process.chdir(files);
  afterAll(() => {
    process.chdir(before);
    rmSync(files, { recursive: true, force: true });
  });
  vi.stubGlobal("Worker", class {});
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test");
  vi.spyOn(URL, "revokeObjectURL").mockReturnValue();
}
