"use client";

import { useEffect, useState } from "react";
import { ChevronRight, Trash2 } from "lucide-react";
import type { SqliteEngine } from "../../runtime/sqlite";

type LeafKind = "index" | "trigger";

/** The indexes and triggers on a SQLite table, under its columns. Each name
 *  opens to the statement that made it. Dropping one happens at once, after
 *  its own confirmation, and is not part of the drawer's Save. */
export function TableObjects({
  engine,
  table,
  refreshKey,
  onDrop,
}: {
  engine: SqliteEngine | null;
  table: string;
  /** Changes when an index or trigger was dropped. */
  refreshKey: number;
  onDrop: (name: string, kind: LeafKind) => void;
}) {
  const [names, setNames] = useState<Record<LeafKind, string[]>>({
    index: [],
    trigger: [],
  });
  useEffect(() => {
    if (!engine || !table) return;
    let cancelled = false;
    Promise.all([
      engine.listTableIndexes(table),
      engine.listTableTriggers(table),
    ]).then(
      ([index, trigger]) => {
        if (!cancelled) setNames({ index, trigger });
      },
      () => {
        if (!cancelled) setNames({ index: [], trigger: [] });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [engine, table, refreshKey]);

  return (["index", "trigger"] as const).map(
    (kind) =>
      names[kind].length > 0 && (
        <section key={kind} className="sql-structure-objects">
          <h3>{kind === "index" ? "Indexes" : "Triggers"}</h3>
          {names[kind].map((name) => (
            <TableObject
              key={name}
              name={name}
              kind={kind}
              engine={engine}
              onDrop={() => onDrop(name, kind)}
            />
          ))}
        </section>
      ),
  );
}

function TableObject({
  name,
  kind,
  engine,
  onDrop,
}: {
  name: string;
  kind: LeafKind;
  engine: SqliteEngine | null;
  onDrop: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [ddl, setDdl] = useState<string | null>(null);
  const toggle = () => {
    setOpen((prev) => !prev);
    if (ddl === null && engine) {
      engine.getDDL(name).then(setDdl, () => setDdl(""));
    }
  };
  return (
    <div className="sql-structure-object">
      <div className="sql-structure-object-head">
        <button type="button" aria-expanded={open} onClick={toggle}>
          <ChevronRight size={13} aria-hidden="true" />
          <span>{name}</span>
        </button>
        <button
          type="button"
          className="sql-structure-remove sql-structure-quiet"
          onClick={onDrop}
          aria-label={`Drop ${kind} ${name}`}
          title={`Drop ${kind}`}
        >
          <Trash2 size={14} aria-hidden="true" />
        </button>
      </div>
      {open && ddl !== null && (
        <pre className="sql-drawer-code">
          {ddl.trim() || `No statement is recorded for this ${kind}.`}
        </pre>
      )}
    </div>
  );
}
