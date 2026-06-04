"use client";

import { useMemo, useState } from "react";

import type { ActiveFilterValue } from "@/components/ui/admin-list-toolbar";
import { AdminListPagination } from "@/components/ui/admin-list-pagination";
import { AdminListToolbar } from "@/components/ui/admin-list-toolbar";
import { EmptyState } from "@/components/ui/empty-state";
import { ResourceTable, type ResourceTableRow } from "@/components/ui/resource-table";
import { usePaginatedList } from "@/lib/use-paginated-list";

export type AdminListStat = {
  label: string;
  value: string | number;
  highlight?: boolean;
};

type AdminManagedListProps<T> = {
  items: T[];
  filterFn: (item: T, query: string) => boolean;
  getIsActive?: (item: T) => boolean;
  stats?: AdminListStat[];
  searchPlaceholder: string;
  emptyMessage?: string;
  emptyHint?: string;
  columns: { key: string; label: string; className?: string }[];
  mapRow: (item: T) => ResourceTableRow;
  defaultPageSize?: number;
};

function applyActiveFilter<T>(
  items: T[],
  filter: ActiveFilterValue,
  getIsActive?: (item: T) => boolean
): T[] {
  if (!getIsActive || filter === "all") return items;
  return items.filter((item) =>
    filter === "active" ? getIsActive(item) : !getIsActive(item)
  );
}

export function AdminManagedList<T>({
  items,
  filterFn,
  getIsActive,
  stats,
  searchPlaceholder,
  emptyMessage = "No items yet",
  emptyHint,
  columns,
  mapRow,
  defaultPageSize = 10
}: AdminManagedListProps<T>) {
  const [activeFilter, setActiveFilter] = useState<ActiveFilterValue>("all");

  const statusFiltered = useMemo(
    () => applyActiveFilter(items, activeFilter, getIsActive),
    [items, activeFilter, getIsActive]
  );

  const {
    search,
    setSearch,
    page,
    pageSize,
    setPageSize,
    paginated,
    totalFiltered,
    totalPages,
    rangeStart,
    rangeEnd,
    canPrev,
    canNext,
    goPrev,
    goNext
  } = usePaginatedList(statusFiltered, filterFn, defaultPageSize);

  const rows = useMemo(() => paginated.map(mapRow), [paginated, mapRow]);

  if (items.length === 0) {
    return (
      <>
        {stats && stats.length > 0 ? <AdminListStats stats={stats} /> : null}
        <EmptyState hint={emptyHint ?? emptyMessage} />
      </>
    );
  }

  return (
    <>
      {stats && stats.length > 0 ? <AdminListStats stats={stats} /> : null}

      <div className="admin-card admin-card-list">
        <AdminListToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder={searchPlaceholder}
          matchCount={totalFiltered}
          activeFilter={activeFilter}
          onActiveFilterChange={setActiveFilter}
          showActiveFilter={Boolean(getIsActive)}
        />

        {totalFiltered === 0 ? (
          <p className="admin-data-table-empty">No items match your search or filters.</p>
        ) : (
          <>
            <ResourceTable columns={columns} rows={rows} emptyMessage={emptyMessage} embedded />
            <AdminListPagination
              page={page}
              totalPages={totalPages}
              pageSize={pageSize}
              rangeStart={rangeStart}
              rangeEnd={rangeEnd}
              totalFiltered={totalFiltered}
              canPrev={canPrev}
              canNext={canNext}
              onPageSizeChange={setPageSize}
              onPrev={goPrev}
              onNext={goNext}
            />
          </>
        )}
      </div>
    </>
  );
}

function AdminListStats({ stats }: { stats: AdminListStat[] }) {
  return (
    <div className="admin-inquiry-stats">
      {stats.map((stat) => (
        <div key={stat.label} className="admin-inquiry-stat">
          <p
            className={
              stat.highlight
                ? "admin-inquiry-stat-value text-[var(--color-primary)]"
                : "admin-inquiry-stat-value"
            }
          >
            {stat.value}
          </p>
          <p className="admin-inquiry-stat-label">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
