"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";

export type ResourceTableRow = {
  id: string;
  cells: React.ReactNode[];
  editHref: string;
  deleteLabel?: string;
  onDelete?: () => void | Promise<void>;
};

export function ResourceTable({
  columns,
  rows,
  emptyMessage = "No data found",
  embedded = false
}: {
  columns: { key: string; label: string; className?: string }[];
  rows: ResourceTableRow[];
  emptyMessage?: string;
  /** When true, table is inside admin-card-list (no outer card wrapper). */
  embedded?: boolean;
}) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const pendingRow = useMemo(() => {
    if (!pendingDeleteId) return null;
    return rows.find((r) => r.id === pendingDeleteId) ?? null;
  }, [pendingDeleteId, rows]);

  if (rows.length === 0) {
    if (embedded) {
      return (
        <p className="admin-data-table-empty">{emptyMessage}</p>
      );
    }
    return (
      <div className="admin-card p-10 text-center text-sm text-[var(--color-muted)]">
        {emptyMessage}
      </div>
    );
  }

  const table = (
    <div className="admin-data-table-scroll">
      <table className="admin-data-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={cn("admin-data-table-th", c.className)}>
                {c.label}
              </th>
            ))}
            <th className="admin-data-table-th admin-data-table-th--actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="admin-data-table-row">
              {row.cells.map((cell, i) => (
                <td key={i} className="admin-data-table-td">
                  {cell}
                </td>
              ))}
              <td className="admin-data-table-td admin-data-table-td--actions">
                <div className="admin-data-table-actions">
                  <Link
                    href={row.editHref}
                    aria-label="Edit"
                    className="admin-icon-action size-9"
                  >
                    <Pencil className="size-4" />
                  </Link>
                  {row.onDelete ? (
                    <button
                      type="button"
                      aria-label="Delete"
                      className="admin-icon-action admin-icon-action--danger size-9"
                      onClick={() => setPendingDeleteId(row.id)}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <>
      {embedded ? table : <div className="admin-card admin-card-list overflow-hidden">{table}</div>}

      {pendingRow?.onDelete ? (
        <div
          className="admin-modal-overlay fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="admin-card w-full max-w-md p-6">
            <p className="admin-display admin-heading text-lg font-semibold">Confirm delete</p>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              Delete{" "}
              <span className="font-semibold text-[var(--text-body)]">
                {pendingRow.deleteLabel ?? pendingRow.id}
              </span>
              ? This action can&apos;t be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="admin-btn-ghost"
                onClick={() => setPendingDeleteId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn-primary"
                disabled={deleting}
                onClick={async () => {
                  const fn = pendingRow.onDelete;
                  if (!fn) {
                    setPendingDeleteId(null);
                    return;
                  }
                  setDeleting(true);
                  try {
                    await fn();
                    setPendingDeleteId(null);
                  } finally {
                    setDeleting(false);
                  }
                }}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
