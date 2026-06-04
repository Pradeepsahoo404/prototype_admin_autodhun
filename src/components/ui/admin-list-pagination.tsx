"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { AdminSelect } from "@/components/ui/admin-select";
import { PAGE_SIZE_OPTIONS } from "@/lib/use-paginated-list";
import { cn } from "@/lib/utils";

export function AdminListPagination({
  page,
  totalPages,
  pageSize,
  rangeStart,
  rangeEnd,
  totalFiltered,
  canPrev,
  canNext,
  onPageSizeChange,
  onPrev,
  onNext,
  className
}: {
  page: number;
  totalPages: number;
  pageSize: number;
  rangeStart: number;
  rangeEnd: number;
  totalFiltered: number;
  canPrev: boolean;
  canNext: boolean;
  onPageSizeChange: (size: number) => void;
  onPrev: () => void;
  onNext: () => void;
  className?: string;
}) {
  if (totalFiltered === 0) return null;

  return (
    <div className={cn("admin-list-pagination", className)}>
      <p className="text-sm text-[var(--color-muted)]">
        {totalFiltered === 0 ? (
          "No results"
        ) : (
          <>
            Showing{" "}
            <span className="font-semibold text-[var(--foreground)]">
              {rangeStart}–{rangeEnd}
            </span>{" "}
            of <span className="font-semibold text-[var(--foreground)]">{totalFiltered}</span>
          </>
        )}
      </p>

      <div className="admin-list-pagination-controls">
        <div className="w-[140px]">
          <AdminSelect
            size="sm"
            aria-label="Items per page"
            value={String(pageSize)}
            options={PAGE_SIZE_OPTIONS.map((o) => ({ ...o }))}
            onChange={(v) => onPageSizeChange(Number(v))}
          />
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous page"
            disabled={!canPrev}
            className="admin-list-pagination-btn"
            onClick={onPrev}
          >
            <ChevronLeft className="size-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>
          <span className="admin-list-pagination-page">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            aria-label="Next page"
            disabled={!canNext}
            className="admin-list-pagination-btn"
            onClick={onNext}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
