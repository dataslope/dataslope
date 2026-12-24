"use client";

import { useMemo, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import {
  buildCreateViewSql,
  looksLikeViewBody,
  type SqlDialectId,
} from "../utils/ddl";
import { SideDrawer } from "./SideDrawer";

/**
 * Shared "New view" drawer. The only dialect-aware bit is replacement
 * (CREATE OR REPLACE vs SQLite's DROP+CREATE emulation), which lives in the
 * pure `buildCreateViewSql` builder.
 */
export interface CreateViewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dialect: SqlDialectId;
  /** Editor text to seed the body with when it looks like a query. */
  defaultBody?: string;
  /** Run the built SQL; resolve `true` on success (closes the dialog). */
  onSubmit: (sql: string, successMessage: string) => Promise<boolean>;
}

export function CreateViewDialog({
  open,
  onOpenChange,
  dialect,
  defaultBody,
  onSubmit,
}: CreateViewDialogProps) {
  const [viewName, setViewName] = useState("");
  const [body, setBody] = useState("");
  const [orReplace, setOrReplace] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  // Reset the form during the render that flips `open` to true (the
  // "adjust state when a prop changes" pattern — in render, not an effect).
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setViewName("");
      setBody(
        defaultBody && looksLikeViewBody(defaultBody) ? defaultBody.trim() : "",
      );
      setOrReplace(false);
    }
  }

  const previewSql = useMemo(() => {
    try {
      return buildCreateViewSql({ viewName, selectBody: body, dialect, orReplace });
    } catch {
      return "";
    }
  }, [viewName, body, dialect, orReplace]);

  const canSubmit = !!viewName.trim() && !!body.trim() && !submitting;

  async function handleSubmit() {
    if (!previewSql || !canSubmit) return;
    setSubmitting(true);
    const ok = await onSubmit(
      previewSql,
      `Created view "${viewName.trim()}".`,
    );
    setSubmitting(false);
    if (ok) onOpenChange(false);
  }

  return (
    <SideDrawer
      open={open}
      onOpenChange={onOpenChange}
      size="form"
      eyebrow="New view"
      title={
        <input
          ref={nameRef}
          className="sql-drawer-title-input"
          value={viewName}
          onChange={(e) => setViewName(e.target.value)}
          placeholder="view_name"
          spellCheck={false}
          autoComplete="off"
          aria-label="View name"
        />
      }
      initialFocus={nameRef}
      onSubmit={() => void handleSubmit()}
      footer={
        <>
          <span className="sql-drawer-spacer" />
          <button
            type="button"
            className="sql-drawer-btn"
            onClick={() => onOpenChange(false)}
          >
            <X size={15} aria-hidden="true" />
            Cancel
          </button>
          <button
            type="submit"
            className="sql-drawer-btn is-primary"
            disabled={!canSubmit || !previewSql}
          >
            <Plus size={15} aria-hidden="true" />
            {submitting ? "Creating…" : "Create view"}
          </button>
        </>
      }
    >
      <div className="sql-drawer-rows">
        <div className="sql-drawer-stack">
          <label className="sql-drawer-hint" htmlFor="sql-create-view-body">
            The query it returns
          </label>
          <textarea
            id="sql-create-view-body"
            className="sql-drawer-field"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="SELECT * FROM users WHERE active"
            spellCheck={false}
            rows={6}
            aria-label="View SELECT statement"
          />
        </div>
        <div className="sql-drawer-stack">
          <label className="sql-drawer-check">
            <input
              type="checkbox"
              checked={orReplace}
              onChange={(e) => setOrReplace(e.target.checked)}
            />
            Replace a view of the same name
          </label>
          {orReplace && dialect === "sqlite" && (
            <p className="sql-drawer-hint">
              SQLite has no CREATE OR REPLACE VIEW, so this drops the old view
              first.
            </p>
          )}
        </div>
        <pre className={`sql-drawer-code${previewSql ? "" : " is-empty"}`}>
          {previewSql || "-- Name the view and write its query."}
        </pre>
      </div>
    </SideDrawer>
  );
}
