"use client";

import { useState } from "react";

export function ConfirmAction({
  title = "Confirm delete",
  description,
  confirmText = "Delete",
  cancelText = "Cancel",
  onConfirm,
  children
}: {
  title?: string;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void | Promise<void>;
  children: (open: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <>
      {children(() => setOpen(true))}
      {open ? (
        <div
          className="admin-modal-overlay fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="admin-card w-full max-w-md p-6">
            <p className="admin-display admin-heading text-lg font-semibold">
              {title}
            </p>
            <p className="mt-2 text-sm text-[var(--color-muted)]">{description}</p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" className="admin-btn-ghost" onClick={() => setOpen(false)}>
                {cancelText}
              </button>
              <button
                type="button"
                className="admin-btn-primary"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onConfirm();
                    setOpen(false);
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                {busy ? "Deleting…" : confirmText}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

