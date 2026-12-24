"use client";

import { useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";

/** `value`, or the last one there was once it is `null`. A drawer whose form
 *  is `null` when closed keeps showing it while it slides away. */
export function useLastShown<T>(value: T | null): T | null {
  const [last, setLast] = useState(value);
  if (value !== null && value !== last) setLast(value);
  return value ?? last;
}

/** The panel every SQL playground form opens in: it slides in from the right
 *  so the table being changed stays in view beside it.
 *
 *  One shell for all of them (structure, new table, new row, new index, new
 *  view), so the header, spacing and buttons cannot drift apart again. The
 *  body is the only part that scrolls. */
export function SideDrawer({
  open,
  onOpenChange,
  eyebrow,
  title,
  size,
  footer,
  onSubmit,
  initialFocus,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What the drawer does ("Edit structure"). The dialog's accessible name. */
  eyebrow: string;
  /** What it does it to: a table name, or the field that sets one. */
  title: ReactNode;
  /** `table` is wide enough for the column table, `form` for one field. */
  size: "table" | "form";
  footer: ReactNode;
  /** Makes the drawer a form: Enter in a field submits it. */
  onSubmit?: () => void;
  initialFocus?: RefObject<HTMLElement | null> | (() => HTMLElement | boolean);
  children: ReactNode;
}) {
  const content = (
    <>
      <header className="sql-drawer-header">
        <div className="sql-drawer-heading">
          <Dialog.Title className="sql-drawer-eyebrow">{eyebrow}</Dialog.Title>
          {title}
        </div>
        <Dialog.Close className="sql-drawer-close" aria-label="Close">
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </Dialog.Close>
      </header>
      <div className="sql-drawer-body">{children}</div>
      <footer className="sql-drawer-footer">{footer}</footer>
    </>
  );
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="confirm-backdrop sql-drawer-backdrop" />
        <Dialog.Popup
          className={`sql-drawer sql-drawer-${size}`}
          initialFocus={initialFocus}
        >
          {onSubmit ? (
            <form
              className="sql-drawer-form"
              noValidate
              onSubmit={(event: FormEvent) => {
                event.preventDefault();
                onSubmit();
              }}
            >
              {content}
            </form>
          ) : (
            content
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
