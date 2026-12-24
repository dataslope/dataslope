"use client";

import type { CSSProperties } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS as DndCSS } from "@dnd-kit/utilities";
import { Popover } from "@base-ui/react/popover";
import { ArrowDown, ArrowUp, Check, GripVertical, Trash2 } from "lucide-react";
import type { ModifyColumnDraft } from "../types";
import {
  columnSummary,
  withPrimaryKey,
  withType,
  type StructureDialect,
  type StructureHeading,
} from "../utils/structureModel";
import { ColumnTypeCombobox } from "./ColumnTypeCombobox";
import { ReferenceField } from "./ReferenceField";

type Patch = Partial<ModifyColumnDraft>;

export interface StructureColumnsProps {
  dialect: StructureDialect;
  /** The ordinary columns; generated ones are shown apart, below. */
  columns: readonly ModifyColumnDraft[];
  onPatch: (id: string, patch: Patch) => void;
  onRemove: (id: string) => void;
  onReorder: (columns: ModifyColumnDraft[]) => void;
  onNameBlur: (id: string) => void;
  canReorder: boolean;
  changedIds: ReadonlySet<string>;
  invalidIds: ReadonlySet<string>;
  tables: readonly string[];
  getReferenceColumns: (table: string) => Promise<string[]>;
}

/** The four yes-or-no constraints, in the order they are shown. */
function flagsOf(dialect: StructureDialect, col: ModifyColumnDraft) {
  const identity = dialect.identity(col);
  return [
    {
      key: "primary",
      label: "Primary key",
      short: "Primary",
      checked: col.primaryKey,
      disabled: false,
      reason: undefined as string | undefined,
      patch: (next: boolean): Patch => withPrimaryKey(dialect, col, next),
    },
    {
      key: "notNull",
      label: "Not null",
      short: "Not null",
      checked: col.notNull,
      disabled: false,
      reason: undefined,
      patch: (next: boolean): Patch => ({ notNull: next }),
    },
    {
      key: "unique",
      label: "Unique",
      short: "Unique",
      checked: col.unique,
      disabled: false,
      reason: undefined,
      patch: (next: boolean): Patch => ({ unique: next }),
    },
    {
      key: "identity",
      label: dialect.identityLabel,
      short: dialect.identityLabel,
      checked: identity.checked,
      disabled: identity.disabled,
      reason: identity.reason,
      patch: (next: boolean): Patch => ({ autoIncrement: next }),
    },
  ];
}

const nameOf = (col: ModifyColumnDraft) => col.name.trim() || "new column";

// ─── Wide: one table ──────────────────────────────────────────────────

/** A column heading that explains itself on hover, focus or tap. The table
 *  used to carry a help icon beside every heading instead. */
function Heading({
  text,
  help,
  align,
}: {
  text: string;
  help: string;
  align?: "center";
}) {
  return (
    <th scope="col" className={align === "center" ? "is-center" : undefined}>
      <Popover.Root>
        <Popover.Trigger
          className="sql-structure-heading"
          openOnHover
          delay={350}
          closeDelay={80}
        >
          {text}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner
            className="sql-structure-help-positioner"
            sideOffset={4}
            align={align ?? "start"}
          >
            <Popover.Popup className="bui-popup sql-structure-help">
              {help}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </th>
  );
}

function StructureRow({
  col,
  dialect,
  onPatch,
  onRemove,
  onNameBlur,
  canReorder,
  changed,
  invalid,
  tables,
  getReferenceColumns,
}: Pick<
  StructureColumnsProps,
  "dialect" | "canReorder" | "tables" | "getReferenceColumns"
> & {
  col: ModifyColumnDraft;
  onPatch: (patch: Patch) => void;
  onRemove: () => void;
  onNameBlur: () => void;
  changed: boolean;
  invalid: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: col.id, disabled: !canReorder });
  const style: CSSProperties = {
    // Rows only move up and down, and never stretch to a neighbour's size.
    transform: DndCSS.Translate.toString(
      transform ? { ...transform, x: 0 } : null,
    ),
    transition,
  };
  const who = nameOf(col);
  const numbered = dialect.identity(col).checked;

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`sql-structure-row${isDragging ? " is-dragging" : ""}`}
    >
      <td>
        <span className="sql-structure-gutter">
          {canReorder && (
            <button
              type="button"
              ref={setActivatorNodeRef}
              className="sql-structure-grip sql-structure-quiet"
              {...attributes}
              {...listeners}
              aria-label={`Move ${who}`}
              title="Drag to reorder"
            >
              <GripVertical size={14} aria-hidden="true" />
            </button>
          )}
          {changed && (
            <span
              className={`sql-structure-dot${canReorder ? " yields" : ""}`}
              role="img"
              aria-label={col.originalName === null ? "Added" : "Changed"}
            />
          )}
        </span>
      </td>
      <td>
        <input
          className="sql-structure-input is-name"
          value={col.name}
          onChange={(e) => onPatch({ name: e.target.value })}
          onBlur={onNameBlur}
          placeholder="column_name"
          aria-label="Column name"
          aria-invalid={invalid || undefined}
          title={col.name}
          spellCheck={false}
          autoComplete="off"
          data-col-id={col.id}
        />
      </td>
      <td>
        <ColumnTypeCombobox
          value={col.type}
          onChange={(type) => onPatch(withType(dialect, col, type))}
          groups={dialect.typeGroups}
          isValidCustomType={dialect.isValidType}
          placeholder={dialect.typePlaceholder}
          ariaLabel={`Type of ${who}`}
        />
      </td>
      {flagsOf(dialect, col).map((flag) => (
        <td key={flag.key} className="is-center">
          <button
            type="button"
            role="checkbox"
            aria-checked={flag.checked}
            aria-label={`${flag.label}, ${who}`}
            className="sql-structure-flag"
            disabled={flag.disabled}
            title={flag.reason}
            onClick={() => onPatch(flag.patch(!flag.checked))}
          >
            <span aria-hidden="true">
              {flag.checked && <Check size={13} strokeWidth={2.5} />}
            </span>
          </button>
        </td>
      ))}
      <td>
        <input
          className="sql-structure-input"
          value={numbered ? "" : col.defaultValue}
          onChange={(e) => onPatch({ defaultValue: e.target.value })}
          aria-label={`Default for ${who}`}
          title={numbered ? "The column numbers itself." : col.defaultValue}
          disabled={numbered}
          spellCheck={false}
          autoComplete="off"
        />
      </td>
      <td>
        <ReferenceField
          col={col}
          tables={tables}
          getReferenceColumns={getReferenceColumns}
          onChange={onPatch}
        />
      </td>
      <td>
        <button
          type="button"
          className="sql-structure-remove sql-structure-quiet"
          onClick={onRemove}
          aria-label={`Remove ${who}`}
          title="Remove column"
        >
          <Trash2 size={14} aria-hidden="true" />
        </button>
      </td>
    </tr>
  );
}

const HEADINGS: { key: StructureHeading; text?: string; center?: boolean }[] = [
  { key: "type", text: "Type" },
  { key: "primary", text: "Primary", center: true },
  { key: "notNull", text: "Not null", center: true },
  { key: "unique", text: "Unique", center: true },
  { key: "identity", center: true },
  { key: "default", text: "Default" },
  { key: "references", text: "References" },
];

export function StructureTable(props: StructureColumnsProps) {
  const { columns, dialect } = props;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = columns.findIndex((c) => c.id === active.id);
    const to = columns.findIndex((c) => c.id === over.id);
    if (from === -1 || to === -1) return;
    props.onReorder(arrayMove([...columns], from, to));
  };

  return (
    // DndContext renders its live region beside its children, so both it and
    // SortableContext stay outside the <table>.
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={columns.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <table className={`sql-structure-table is-${dialect.id}`}>
          <colgroup>
            <col className="is-gutter" />
            <col className="is-name" />
            <col className="is-type" />
            <col className="is-flag" />
            <col className="is-flag" />
            <col className="is-flag" />
            <col className="is-identity" />
            <col className="is-default" />
            <col className="is-ref" />
            <col className="is-remove" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">Changed</span>
              </th>
              <th scope="col">Name</th>
              {HEADINGS.map((h) => (
                <Heading
                  key={h.key}
                  text={h.text ?? dialect.identityLabel}
                  help={dialect.help[h.key]}
                  align={h.center ? "center" : undefined}
                />
              ))}
              <th scope="col">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {columns.map((col) => (
              <StructureRow
                key={col.id}
                col={col}
                dialect={dialect}
                onPatch={(patch) => props.onPatch(col.id, patch)}
                onRemove={() => props.onRemove(col.id)}
                onNameBlur={() => props.onNameBlur(col.id)}
                canReorder={props.canReorder}
                changed={props.changedIds.has(col.id)}
                invalid={props.invalidIds.has(col.id)}
                tables={props.tables}
                getReferenceColumns={props.getReferenceColumns}
              />
            ))}
          </tbody>
        </table>
      </SortableContext>
    </DndContext>
  );
}

// ─── Narrow: one line per column ──────────────────────────────────────

/** The same columns on a phone. Nine table columns do not fit there, so each
 *  one is a line that says what is set, and opens to be edited. */
export function StructureList(
  props: StructureColumnsProps & {
    openId: string | null;
    onOpenChange: (id: string | null) => void;
  },
) {
  const { columns, dialect, openId } = props;
  const move = (index: number, by: 1 | -1) =>
    props.onReorder(arrayMove([...columns], index, index + by));

  return (
    <div className="sql-structure-list">
      {columns.map((col, index) => {
        const isOpen = openId === col.id;
        const summary = columnSummary(dialect, col);
        const numbered = dialect.identity(col).checked;
        const patch = (next: Patch) => props.onPatch(col.id, next);
        return (
          <div
            key={col.id}
            className={`sql-structure-item${isOpen ? " is-open" : ""}`}
          >
            <button
              type="button"
              className={`sql-structure-item-head${props.invalidIds.has(col.id) ? " is-invalid" : ""}`}
              aria-expanded={isOpen}
              onClick={() => props.onOpenChange(isOpen ? null : col.id)}
            >
              <span className="sql-structure-item-name">
                {props.changedIds.has(col.id) && (
                  <span
                    className="sql-structure-dot"
                    role="img"
                    aria-label={col.originalName === null ? "Added" : "Changed"}
                  />
                )}
                <span>{col.name.trim() || "New column"}</span>
              </span>
              <span className="sql-structure-item-type">{col.type}</span>
              {!isOpen && summary && (
                <span className="sql-structure-item-summary">{summary}</span>
              )}
            </button>
            {isOpen && (
              <div className="sql-structure-item-body">
                <label className="sql-structure-item-row">
                  <span>Name</span>
                  <input
                    className="sql-structure-input is-name"
                    value={col.name}
                    onChange={(e) => patch({ name: e.target.value })}
                    onBlur={() => props.onNameBlur(col.id)}
                    placeholder="column_name"
                    aria-label="Column name"
                    aria-invalid={props.invalidIds.has(col.id) || undefined}
                    spellCheck={false}
                    autoComplete="off"
                    autoCapitalize="off"
                    data-col-id={col.id}
                  />
                </label>
                <div className="sql-structure-item-row">
                  <span>Type</span>
                  <ColumnTypeCombobox
                    value={col.type}
                    onChange={(type) => patch(withType(dialect, col, type))}
                    groups={dialect.typeGroups}
                    isValidCustomType={dialect.isValidType}
                    placeholder={dialect.typePlaceholder}
                    ariaLabel={`Type of ${nameOf(col)}`}
                  />
                </div>
                <div className="sql-structure-item-flags">
                  {flagsOf(dialect, col).map((flag) => (
                    <button
                      key={flag.key}
                      type="button"
                      aria-pressed={flag.checked}
                      disabled={flag.disabled}
                      title={flag.reason}
                      onClick={() => patch(flag.patch(!flag.checked))}
                    >
                      {flag.short}
                    </button>
                  ))}
                </div>
                <label className="sql-structure-item-row">
                  <span>Default</span>
                  <input
                    className="sql-structure-input"
                    value={numbered ? "" : col.defaultValue}
                    onChange={(e) => patch({ defaultValue: e.target.value })}
                    placeholder={numbered ? "numbers itself" : "none"}
                    disabled={numbered}
                    spellCheck={false}
                    autoComplete="off"
                    autoCapitalize="off"
                  />
                </label>
                <div className="sql-structure-item-row">
                  <span>References</span>
                  <ReferenceField
                    col={col}
                    tables={props.tables}
                    getReferenceColumns={props.getReferenceColumns}
                    onChange={patch}
                  />
                </div>
                <div className="sql-structure-item-actions">
                  {props.canReorder && (
                    <>
                      <button
                        type="button"
                        className="sql-drawer-btn"
                        onClick={() => move(index, -1)}
                        disabled={index === 0}
                        aria-label={`Move ${nameOf(col)} up`}
                      >
                        <ArrowUp size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="sql-drawer-btn"
                        onClick={() => move(index, 1)}
                        disabled={index === columns.length - 1}
                        aria-label={`Move ${nameOf(col)} down`}
                      >
                        <ArrowDown size={16} aria-hidden="true" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="sql-drawer-btn is-danger"
                    onClick={() => props.onRemove(col.id)}
                  >
                    Remove column
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

