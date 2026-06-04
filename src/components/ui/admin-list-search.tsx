"use client";

import { Search } from "lucide-react";

import { TextInput } from "@/components/ui/form-field";

export function AdminListSearch({
  value,
  onChange,
  placeholder,
  matchCount,
  matchLabel = "matching"
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  matchCount: number;
  matchLabel?: string;
}) {
  return (
    <div className="admin-list-toolbar">
      <div className="admin-list-toolbar-search">
        <Search className="admin-list-toolbar-search-icon size-[18px]" aria-hidden />
        <TextInput
          type="search"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Search list"
        />
      </div>
      <p className="text-sm text-[var(--color-muted)]">
        <span className="font-semibold text-[var(--foreground)]">{matchCount}</span>
        {value.trim() ? ` ${matchLabel}` : " total"}
      </p>
    </div>
  );
}
