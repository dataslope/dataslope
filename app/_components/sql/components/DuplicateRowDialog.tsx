"use client";

import { Fragment, useState } from "react";
import { Copy, X } from "lucide-react";
import { formatCellDisplay } from "../utils/cellUtils";
import {
  buildDuplicateRowPlan,
  defaultDuplicateStrategy,
  isDuplicatePlanComplete,
  newUuid,
  suggestDuplicateText,
  type DuplicateColumnChoice,
  type DuplicateRowPlan,
  type DuplicateStrategy,
} from "../utils/duplicateRow";
import { SideDrawer, useLastShown } from "./SideDrawer";

/** The row a duplicate was asked for, plus the columns that stop it being
 *  copied verbatim. `null` closes the dialog. */
export interface DuplicateRowRequest {
  tableName: string;
  /** Columns the INSERT will carry (auto-populated ones already dropped). */
  columns: string[];
  /** Values copied from the source row, aligned with `columns`. */
  values: unknown[];
  /** The subset of `columns` under a primary-key / UNIQUE constraint the
   *  database won't re-generate. Never empty: with no conflicts the grid
   *  duplicates the row outright and never opens this dialog. */
  choices: DuplicateColumnChoice[];
}

export interface DuplicateRowDialogProps {
  request: DuplicateRowRequest | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (request: DuplicateRowRequest, plan: DuplicateRowPlan) => void;
}

/** Label for the "Auto" option, which differs by what can be generated. */
function autoLabel(choice: DuplicateColumnChoice): string {
  return choice.autoKind === "uuid" ? "New UUID" : "Next available number";
}

function autoHint(choice: DuplicateColumnChoice): string {
  return choice.autoKind === "uuid"
    ? "Generated in the browser"
    : `MAX(${choice.name}) + 1`;
}

/**
 * "Duplicate row" for a table whose primary key or UNIQUE columns can't be
 * copied as they are. Each conflicting column gets its own answer: generate
 * one (a fresh UUID, the next number), type one, clear it to NULL where the
 * column allows it, or — for a composite key, where moving one member is
 * enough — keep the original.
 */
export function DuplicateRowDialog({
  request,
  onOpenChange,
  onConfirm,
}: DuplicateRowDialogProps) {
  const [seed, setSeed] = useState<DuplicateRowRequest | null>(null);
  const [strategies, setStrategies] = useState<
    Record<string, DuplicateStrategy>
  >({});
  const [customText, setCustomText] = useState<Record<string, string>>({});

  // Seed the form during the render that opens the dialog (the "adjust state
  // when a prop changes" pattern — in render, not an effect), so reopening on
  // another row never shows the previous row's answers.
  if (request !== null && request !== seed) {
    setSeed(request);
    // Null-prototype seeds: a column literally named "__proto__" would
    // otherwise vanish into the prototype setter here. The spreads in the
    // update paths use computed keys, which always define own properties.
    const nextStrategies: Record<string, DuplicateStrategy> =
      Object.create(null);
    const nextText: Record<string, string> = Object.create(null);
    for (const choice of request.choices) {
      nextStrategies[choice.name] = defaultDuplicateStrategy(choice);
      // No UUID is minted here: `newUuid()` is random, and render stays pure.
      // A UUID column that starts on "Auto" gets one when it is inserted;
      // switching it to "Custom value" fills the field in below.
      nextText[choice.name] = suggestDuplicateText(choice, "");
    }
    setStrategies(nextStrategies);
    setCustomText(nextText);
  }

  const shown = useLastShown(request);
  const choices = shown?.choices ?? [];
  const complete = isDuplicatePlanComplete(choices, strategies, customText);

  function selectStrategy(
    choice: DuplicateColumnChoice,
    strategy: DuplicateStrategy,
  ) {
    setStrategies((prev) => ({ ...prev, [choice.name]: strategy }));
    // Switching a UUID column to a typed value hands the user a fresh one to
    // start from rather than an empty box they have to invent a UUID for.
    if (strategy === "custom" && choice.autoKind === "uuid") {
      setCustomText((prev) =>
        prev[choice.name] ? prev : { ...prev, [choice.name]: newUuid() },
      );
    }
  }

  function handleConfirm() {
    if (!request || !complete) return;
    onConfirm(
      request,
      buildDuplicateRowPlan(choices, strategies, customText, newUuid),
    );
    onOpenChange(false);
  }

  /** The options a column has, with what each one does. */
  const optionsFor = (choice: DuplicateColumnChoice) =>
    [
      choice.autoKind !== null && {
        strategy: "auto" as const,
        label: autoLabel(choice),
        hint: autoHint(choice),
      },
      { strategy: "custom" as const, label: "Custom value", hint: "" },
      choice.canBeNull && {
        strategy: "null" as const,
        label: "Set to NULL",
        hint: "NULLs never collide",
      },
      choice.canKeep && {
        strategy: "keep" as const,
        label: "Keep original",
        hint: "if another key column changes",
      },
    ].filter((option) => option !== false);

  return (
    <SideDrawer
      open={request !== null}
      onOpenChange={onOpenChange}
      size="form"
      eyebrow="Duplicate row"
      title={<p className="sql-drawer-title">{shown?.tableName}</p>}
      onSubmit={handleConfirm}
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
            disabled={!complete}
          >
            <Copy size={15} aria-hidden="true" />
            Duplicate row
          </button>
        </>
      }
    >
      <div className="sql-duplicate-cols">
        <p className="sql-drawer-hint">
          {choices.length === 1
            ? "This column has to stay unique, so the copy needs its own value."
            : "These columns have to stay unique, so the copy needs its own values."}
        </p>
        {choices.map((choice) => {
          const strategy =
            strategies[choice.name] ?? defaultDuplicateStrategy(choice);
          return (
            <section key={choice.name} className="sql-duplicate-col">
              <div className="sql-duplicate-col-head">
                <span className="sql-duplicate-col-name">{choice.name}</span>
                <span>
                  {choice.isPrimaryKey ? "primary key" : "unique"}, now{" "}
                  <code>{formatCellDisplay(choice.originalValue)}</code>
                </span>
              </div>
              <div role="radiogroup" aria-label={`New value for ${choice.name}`}>
                {optionsFor(choice).map((option) => (
                  <Fragment key={option.strategy}>
                    <label className="sql-duplicate-option">
                      <input
                        type="radio"
                        name={`sql-duplicate-${choice.name}`}
                        checked={strategy === option.strategy}
                        onChange={() => selectStrategy(choice, option.strategy)}
                      />
                      <span>{option.label}</span>
                      {option.hint && (
                        <span className="sql-duplicate-option-hint">
                          {option.hint}
                        </span>
                      )}
                    </label>
                    {option.strategy === "custom" && strategy === "custom" && (
                      <input
                        className="sql-drawer-field sql-duplicate-input"
                        value={customText[choice.name] ?? ""}
                        onChange={(e) =>
                          setCustomText((prev) => ({
                            ...prev,
                            [choice.name]: e.target.value,
                          }))
                        }
                        spellCheck={false}
                        autoComplete="off"
                        placeholder={choice.type || `New ${choice.name}`}
                        aria-label={`Custom value for ${choice.name}`}
                      />
                    )}
                  </Fragment>
                ))}
              </div>
            </section>
          );
        })}
        {!complete && (
          <p className="sql-drawer-errors sql-duplicate-warning">
            {choices.some(
              (c) =>
                (strategies[c.name] ?? defaultDuplicateStrategy(c)) ===
                  "custom" && !(customText[c.name] ?? ""),
            )
              ? "Fill in every custom value, or pick another option for it."
              : "At least one key column has to change, or the copy collides with the row it came from."}
          </p>
        )}
      </div>
    </SideDrawer>
  );
}
