"use client";

import { Search } from "lucide-react";

import { AdminSelect } from "@/components/ui/admin-select";
import { TextInput } from "@/components/ui/form-field";

export type ActiveFilterValue = "all" | "active" | "inactive";

const ACTIVE_FILTER_OPTIONS = [
  { value: "all", label: "All status" },
  { value: "active", label: "Active only" },
  { value: "inactive", label: "Hidden only" }
] as const;

export function AdminListToolbar({
  search,
  onSearchChange,
  searchPlaceholder,
  matchCount,
  activeFilter,
  onActiveFilterChange,
  showActiveFilter = true
}: {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  matchCount: number;
  activeFilter?: ActiveFilterValue;
  onActiveFilterChange?: (value: ActiveFilterValue) => void;
  showActiveFilter?: boolean;
}) {
  return (
    <div className="admin-list-toolbar">
      <div className="admin-list-toolbar-search">
        <Search className="admin-list-toolbar-search-icon size-[18px]" aria-hidden />
        <TextInput
          type="search"
          placeholder={searchPlaceholder}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search list"
        />
      </div>

      <div className="admin-list-toolbar-actions">
        {showActiveFilter && activeFilter !== undefined && onActiveFilterChange ? (
          <div className="w-[148px]">
            <AdminSelect
              size="sm"
              aria-label="Filter by status"
              value={activeFilter}
              options={ACTIVE_FILTER_OPTIONS.map((o) => ({ ...o }))}
              onChange={(v) => onActiveFilterChange(v as ActiveFilterValue)}
            />
          </div>
        ) : null}
        <p className="admin-list-toolbar-count">
          <span className="font-semibold text-[var(--foreground)]">{matchCount}</span>
          {search.trim() ? " matching" : " total"}
        </p>
      </div>
    </div>
  );
}
