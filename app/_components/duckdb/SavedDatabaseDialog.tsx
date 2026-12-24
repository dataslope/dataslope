"use client";

import { useRef } from "react";
import { Dialog } from "@base-ui/react/dialog";

/** The workspace has a saved database and it will not open. What to do is the
 *  reader's call, so there is no closing this without choosing: until they
 *  do, nothing is saved and the file stays as it was. */
export function SavedDatabaseDialog({
  reason,
  sampleLabel,
  onStartOver,
}: {
  /** What DuckDB said, null when there is nothing to ask. */
  reason: string | null;
  sampleLabel: string;
  onStartOver: () => void;
}) {
  const tryAgainRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog.Root open={reason !== null}>
      <Dialog.Portal>
        <Dialog.Backdrop className="confirm-backdrop" />
        <Dialog.Popup
          className="confirm-popup"
          role="alertdialog"
          initialFocus={tryAgainRef}
        >
          <Dialog.Title className="confirm-title">
            Your saved database didn&rsquo;t open
          </Dialog.Title>
          <Dialog.Description className="confirm-desc">
            Nothing has been deleted, so it is worth trying again. Starting over
            opens a new copy of {sampleLabel} instead. The saved file is kept in
            this workspace, and is included when you download it as a ZIP.
          </Dialog.Description>
          <p className="confirm-desc">DuckDB said: {reason}</p>
          <div className="confirm-actions">
            <button
              type="button"
              className="confirm-btn confirm-btn-secondary"
              onClick={onStartOver}
            >
              Start over
            </button>
            <button
              ref={tryAgainRef}
              type="button"
              className="confirm-btn confirm-btn-primary"
              onClick={() => window.location.reload()}
            >
              Try again
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
