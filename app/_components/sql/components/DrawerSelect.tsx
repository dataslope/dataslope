"use client";

import { Select } from "@base-ui/react/select";
import { ChevronDown } from "lucide-react";

export interface DrawerSelectOption {
  value: string;
  label: string;
}

/** A dropdown field for the SQL drawers, in the same tinted box as their
 *  text inputs. */
export function DrawerSelect({
  id,
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  invalid,
  note,
  className = "",
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly DrawerSelectOption[];
  /** Shown while `value` is empty. */
  placeholder?: string;
  ariaLabel?: string;
  invalid?: boolean;
  /** A word at the right edge while `value` is empty, for what leaving it
   *  that way means. */
  note?: React.ReactNode;
  className?: string;
}) {
  return (
    <Select.Root value={value} onValueChange={(next) => onChange(next ?? "")}>
      <Select.Trigger
        id={id}
        className={`sql-drawer-field sql-drawer-select ${className}`}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
      >
        <Select.Value className="sql-drawer-select-value">
          {(current: string) =>
            options.find((o) => o.value === current && current !== "")?.label ??
            (current || (
              <span className="sql-drawer-select-placeholder">{placeholder}</span>
            ))
          }
        </Select.Value>
        {value === "" && note}
        <ChevronDown size={13} aria-hidden="true" />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          className="sql-drawer-select-positioner"
          sideOffset={4}
          alignItemWithTrigger={false}
        >
          <Select.Popup className="bui-select-popup sql-drawer-select-popup">
            {options.map((option) => (
              <Select.Item
                key={option.value}
                value={option.value}
                className="bui-select-item"
              >
                <Select.ItemText>{option.label}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
